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

import { supabase } from '@/lib/supabase/client';

// ========================================
// Profile Queries (with masked views)
// ========================================

export async function getProfileForParent(childId: string) {
  // Automatically uses masked view
  const { data, error } = await supabase
    .from("profiles_for_parents")  // ✅ Masked view (no email, no demographics)
    .select("*")
    .eq("id", childId)
    .single();

  if (error) throw new Error(`Failed to fetch child profile: ${error.message}`);
  return data;
}

export async function getProfileForSelf(userId: string) {
  // Self can see full profile
  const { data, error } = await supabase
    .from("profiles")  // ✅ Direct table (all fields visible)
    .select("*")
    .eq("id", userId)
    .single();

  if (error) throw new Error(`Failed to fetch profile: ${error.message}`);
  return data;
}

// ========================================
// Assessment Queries (with masked views)
// ========================================

export async function getAssessmentAttemptsForParent(childId: string) {
  // Automatically uses masked view
  const { data, error } = await supabase
    .from("saa_for_parents")  // ✅ Masked view (score_bucket, not exact score)
    .select("*")
    .eq("user_id", childId)
    .order("submitted_at", { ascending: false });

  if (error) throw new Error(`Failed to fetch child assessments: ${error.message}`);
  return data;
}

export async function getAssessmentAttemptsForSelf(userId: string) {
  // Self can see full assessment data
  const { data, error } = await supabase
    .from("student_assessment_attempts")  // ✅ Direct table (exact scores)
    .select("*")
    .eq("user_id", userId)
    .order("submitted_at", { ascending: false });

  if (error) throw new Error(`Failed to fetch assessments: ${error.message}`);
  return data;
}

// ========================================
// Q&A Queries (with masked views)
// ========================================

export async function getQAActivityCountForParent(childId: string) {
  // Automatically uses masked view
  const { data, error } = await supabase
    .from("qa_questions_for_parents")  // ✅ Masked view (activity count, no content)
    .select("id, created_at, reply_count, is_answered")
    .eq("user_id", childId);

  if (error) throw new Error(`Failed to fetch Q&A activity: ${error.message}`);
  return data;
}

export async function getQAQuestionsForSelf(userId: string) {
  // Self can see full Q&A content
  const { data, error } = await supabase
    .from("qa_questions")  // ✅ Direct table (full content)
    .select("*")
    .eq("user_id", userId);

  if (error) throw new Error(`Failed to fetch questions: ${error.message}`);
  return data;
}

// ========================================
// Admin/Service Layer (Unrestricted)
// ========================================

export async function getProfileForAdmin(userId: string) {
  // Admin can see all fields (including deleted)
  const { data, error } = await supabase
    .from("profiles")  // ✅ Direct table (admin override)
    .select("*")
    .eq("id", userId)
    .single();

  if (error) throw new Error(`Failed to fetch profile: ${error.message}`);
  return data;
}

export async function getUserRole(userId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from("profile_roles")
    .select("role:roles(name)")
    .eq("user_id", userId)
    .single();

  if (error || !data) return null;
  return (data.role as any)?.name || null;
}
