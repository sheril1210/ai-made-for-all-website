/**
 * Typed Query Helpers - Masked View Enforcement
 *
 * This file enforces masked view usage for parent queries.
 * Components MUST use these helpers instead of direct supabase.from() calls.
 *
 * Enforcement: ESLint rules prevent direct supabase imports in components.
 *
 * @see docs/architecture/enforcement/masked-view-enforcement.md
 */

import { supabase as clientSupabase } from '@/lib/supabase/client';
import type { SupabaseClient } from '@supabase/supabase-js';

// Alias for compatibility with old consumers
export const getProfile = getProfileForSelf;


// ========================================
// Profile Queries (with masked views)
// ========================================

export async function getProfileForParent(childId: string, supabase: SupabaseClient = clientSupabase) {
  // Automatically uses masked view
  const { data, error } = await supabase
    .from("profiles_for_parents")  // ✅ Masked view (no email, no demographics)
    .select("*")
    .eq("id", childId)
    .single();

  if (error) {
    console.error(`Failed to fetch child profile: ${error.message}`);
    return null;
  }
  return data;
}

export async function getProfileForSelf(userId: string, supabase: SupabaseClient = clientSupabase) {
  // Self can see full profile
  const { data, error } = await supabase
    .from("profiles")  // ✅ Direct table (all fields visible)
    .select("*")
    .eq("id", userId)
    .single();

  if (error) {
    console.error(`Failed to fetch profile: ${error.message}`);
    return null;
  }
  return data;
}

// ========================================
// Assessment Queries (with masked views)
// ========================================

export async function getAssessmentAttemptsForParent(childId: string, supabase: SupabaseClient = clientSupabase) {
  // Automatically uses masked view
  const { data, error } = await supabase
    .from("saa_for_parents")  // ✅ Masked view (score_bucket, not exact score)
    .select("*")
    .eq("user_id", childId)
    .order("submitted_at", { ascending: false });

  if (error) {
    console.error(`Failed to fetch child assessments: ${error.message}`);
    return null;
  }
  return data;
}

export async function getAssessmentAttemptsForSelf(userId: string, supabase: SupabaseClient = clientSupabase) {
  // Self can see full assessment data
  const { data, error } = await supabase
    .from("student_assessment_attempts")  // ✅ Direct table (exact scores)
    .select("*")
    .eq("user_id", userId)
    .order("submitted_at", { ascending: false });

  if (error) {
    console.error(`Failed to fetch assessments: ${error.message}`);
    return null;
  }
  return data;
}

// ========================================
// Q&A Queries (with masked views)
// ========================================

export async function getQAActivityCountForParent(childId: string, supabase: SupabaseClient = clientSupabase) {
  // Automatically uses masked view
  const { data, error } = await supabase
    .from("qa_questions_for_parents")  // ✅ Masked view (activity count, no content)
    .select("id, created_at, reply_count, is_answered")
    .eq("user_id", childId);

  if (error) {
    console.error(`Failed to fetch Q&A activity: ${error.message}`);
    return null;
  }
  return data;
}

export async function getQAQuestionsForSelf(userId: string, supabase: SupabaseClient = clientSupabase) {
  // Self can see full Q&A content
  const { data, error } = await supabase
    .from("qa_questions")  // ✅ Direct table (full content)
    .select("*")
    .eq("user_id", userId);

  if (error) {
    console.error(`Failed to fetch questions: ${error.message}`);
    return null;
  }
  return data;
}

// ========================================
// Admin/Service Layer (Unrestricted)
// ========================================

export async function getProfileForAdmin(userId: string, supabase: SupabaseClient = clientSupabase) {
  // Admin can see all fields (including deleted)
  const { data, error } = await supabase
    .from("profiles")  // ✅ Direct table (admin override)
    .select("*")
    .eq("id", userId)
    .single();

  if (error) {
    console.error(`Failed to fetch profile: ${error.message}`);
    return null;
  }
  return data;
}

export async function getUserRole(userId: string, supabase: SupabaseClient = clientSupabase): Promise<string | null> {
  const { data, error } = await supabase
    .from("profile_roles")
    .select("roles(name)")
    .eq("user_id", userId)
    .is("deleted_at", null);

  if (error || !data || data.length === 0) return null;
  
  const roles = data.map((r: any) => r.roles?.name).filter(Boolean);
  
  // Prioritize admin role, then teacher
  if (roles.includes('admin')) return 'admin';
  if (roles.includes('teacher')) return 'teacher';
  return roles[0] || null;
}
