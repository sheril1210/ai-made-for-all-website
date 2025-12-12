/**
 * Certificate Management System
 * Handles certificate generation, verification, and management
 * Stories: 6.4, 6.5, 6.8 - Certificate generation and verification
 */

import { supabaseClient } from './supabase/client';
import { Database } from '@/types/supabase/database.types';

type Certificate = Database['public']['Tables']['certificates']['Row'];

export interface CertificateVerificationResult {
  status: 'valid' | 'invalid' | 'revoked';
  certificate?: Certificate;
  message: string;
}

/**
 * Verify a certificate by certificate number
 * Public endpoint (no authentication required)
 * Story 6.8: Public Certificate Verification System
 */
export async function verifyCertificate(
  certificateNumber: string
): Promise<CertificateVerificationResult> {
  try {
    // Check if certificate exists and is not deleted
    const { data, error } = await supabaseClient
      .from('certificates')
      .select('*')
      .eq('certificate_number', certificateNumber)
      .is('deleted_at', null)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // Not found
        return {
          status: 'invalid',
          message: 'This certificate number does not exist in our system. Please check the number and try again.',
        };
      }
      throw error;
    }

    // Check if revoked
    if (data.is_revoked) {
      return {
        status: 'revoked',
        certificate: data,
        message: 'This certificate has been revoked and is no longer valid. Contact support for more information.',
      };
    }

    return {
      status: 'valid',
      certificate: data,
      message: 'This certificate was issued by AI Made For All and is valid.',
    };
  } catch (error) {
    console.error('Error verifying certificate:', error);
    return {
      status: 'invalid',
      message: 'An error occurred while verifying the certificate. Please try again.',
    };
  }
}

/**
 * Get certificate by ID (authenticated endpoint)
 * Students can access their own certificates
 * Parents can access their children's certificates
 */
export async function getCertificate(certificateId: string) {
  const { data, error } = await supabaseClient
    .from('certificates')
    .select('*')
    .eq('id', certificateId)
    .is('deleted_at', null)
    .single();

  if (error) {
    console.error('Error fetching certificate:', error);
    throw new Error(`Failed to fetch certificate: ${error.message}`);
  }

  return data as Certificate;
}

/**
 * Get all certificates for a user (student view)
 * Only returns non-revoked, non-deleted certificates
 */
export async function getUserCertificates(userId: string) {
  const { data, error } = await supabaseClient
    .from('certificates')
    .select('*')
    .eq('user_id', userId)
    .eq('is_revoked', false)
    .is('deleted_at', null)
    .order('issued_date', { ascending: false });

  if (error) {
    console.error('Error fetching user certificates:', error);
    return [];
  }

  return data as Certificate[];
}

/**
 * Generate certificate number in format: AIFA-YYYY-XXXXXXXX
 * Example: AIFA-2025-A3F2B7C1
 */
function generateCertificateNumber(): string {
  const year = new Date().getFullYear();
  const random = Array.from({ length: 8 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('').toUpperCase();

  return `AIFA-${year}-${random}`;
}

/**
 * Create a certificate when a student completes a course
 * Story 6.4: Certificate Generation Engine
 */
export async function createCertificate(input: {
  userId: string;
  courseId: string;
  fullName: string;
  courseTitle: string;
  dreyfusStage: string;
  completionDate: Date;
}) {
  const certificateNumber = generateCertificateNumber();
  const verificationUrl = `/verify/${certificateNumber}`;

  const { data, error } = await supabaseClient
    .from('certificates')
    .insert({
      user_id: input.userId,
      course_id: input.courseId,
      certificate_number: certificateNumber,
      full_name: input.fullName,
      course_title: input.courseTitle,
      dreyfus_stage: input.dreyfusStage,
      completion_date: input.completionDate.toISOString().split('T')[0],
      verification_url: verificationUrl,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating certificate:', error);
    throw new Error(`Failed to create certificate: ${error.message}`);
  }

  return data as Certificate;
}

/**
 * Revoke a certificate (admin function)
 * Story 6.10: Admin Certificate Management & Revocation
 */
export async function revokeCertificate(
  certificateId: string,
  reason: string
) {
  const { data, error } = await supabaseClient
    .from('certificates')
    .update({ is_revoked: true })
    .eq('id', certificateId)
    .select()
    .single();

  if (error) {
    console.error('Error revoking certificate:', error);
    throw new Error(`Failed to revoke certificate: ${error.message}`);
  }

  return data as Certificate;
}

/**
 * Restore a revoked certificate (admin function)
 * Story 6.10: Admin Certificate Management & Revocation
 */
export async function restoreCertificate(certificateId: string) {
  const { data, error } = await supabaseClient
    .from('certificates')
    .update({ is_revoked: false })
    .eq('id', certificateId)
    .select()
    .single();

  if (error) {
    console.error('Error restoring certificate:', error);
    throw new Error(`Failed to restore certificate: ${error.message}`);
  }

  return data as Certificate;
}

/**
 * Get all certificates for admin management
 * Includes revoked certificates for audit purposes
 */
export async function getAllCertificatesForAdmin(
  filters?: {
    status?: 'active' | 'revoked' | 'all';
    searchTerm?: string;
    startDate?: Date;
    endDate?: Date;
  },
  page = 1,
  pageSize = 20
) {
  let query = supabaseClient
    .from('certificates')
    .select('*', { count: 'exact' })
    .is('deleted_at', null);

  // Filter by status
  if (filters?.status === 'active') {
    query = query.eq('is_revoked', false);
  } else if (filters?.status === 'revoked') {
    query = query.eq('is_revoked', true);
  }

  // Search by student name, course title, or certificate number
  if (filters?.searchTerm) {
    const searchTerm = `%${filters.searchTerm}%`;
    query = query.or(
      `full_name.ilike.${searchTerm},course_title.ilike.${searchTerm},certificate_number.ilike.${searchTerm}`
    );
  }

  // Filter by date range
  if (filters?.startDate) {
    query = query.gte('issued_date', filters.startDate.toISOString());
  }
  if (filters?.endDate) {
    query = query.lte('issued_date', filters.endDate.toISOString());
  }

  const offset = (page - 1) * pageSize;
  const { data, error, count } = await query
    .order('issued_date', { ascending: false })
    .range(offset, offset + pageSize - 1);

  if (error) {
    console.error('Error fetching certificates:', error);
    return { certificates: [], total: 0 };
  }

  return {
    certificates: data as Certificate[],
    total: count || 0,
  };
}

/**
 * Validate certificate number format
 * Format: AIFA-YYYY-XXXXXXXX
 */
export function isValidCertificateNumberFormat(certificateNumber: string): boolean {
  const regex = /^AIFA-\d{4}-[A-F0-9]{8}$/i;
  return regex.test(certificateNumber);
}
