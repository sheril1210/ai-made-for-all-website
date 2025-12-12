/**
 * Admin Certificate Management
 * Story 6.10: Admin Certificate Management & Revocation
 *
 * Functions for administrators to view, revoke, and restore certificates
 */

import { supabaseClient } from './supabase/client';
import { Database } from '@/types/supabase/database.types';
import { createNotification } from './notifications';

type Certificate = Database['public']['Tables']['certificates']['Row'];
type AdminAction = Database['public']['Tables']['admin_actions']['Row'];

export interface CertificateManagementFilter {
  status?: 'active' | 'revoked' | 'all';
  searchTerm?: string;
  startDate?: Date;
  endDate?: Date;
}

/**
 * Get all certificates with admin filters
 * Story 6.10: Certificate management dashboard
 */
export async function getAdminCertificates(
  filters?: CertificateManagementFilter,
  page = 1,
  pageSize = 20
) {
  let query = supabaseClient
    .from('certificates')
    .select('*, profiles:user_id(full_name, email)', { count: 'exact' })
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
    console.error('Error fetching admin certificates:', error);
    return { certificates: [], total: 0 };
  }

  return {
    certificates: (data || []) as any[],
    total: count || 0,
  };
}

/**
 * Get single certificate with details
 */
export async function getAdminCertificateDetail(certificateId: string) {
  const { data, error } = await supabaseClient
    .from('certificates')
    .select('*, profiles:user_id(full_name, email)')
    .eq('id', certificateId)
    .is('deleted_at', null)
    .single();

  if (error) {
    console.error('Error fetching certificate detail:', error);
    throw new Error(`Failed to fetch certificate: ${error.message}`);
  }

  return data;
}

/**
 * Revoke a certificate with reason
 * Story 6.10: Admin revocation workflow
 */
export async function revokeCertificateWithReason(
  certificateId: string,
  reason: string,
  adminId: string
) {
  try {
    // Update certificate
    const { data: certificate, error: updateError } = await supabaseClient
      .from('certificates')
      .update({ is_revoked: true })
      .eq('id', certificateId)
      .select()
      .single();

    if (updateError) {
      throw new Error(`Failed to revoke certificate: ${updateError.message}`);
    }

    // Log to audit log
    const { error: auditError } = await supabaseClient
      .from('admin_actions')
      .insert({
        admin_id: adminId,
        action: 'certificate_revoked',
        resource_type: 'certificate',
        resource_id: certificateId,
        reason,
        details: {
          certificate_number: certificate.certificate_number,
          student_id: certificate.user_id,
          course_title: certificate.course_title,
        },
      });

    if (auditError) {
      console.error('Error logging revocation:', auditError);
      // Don't fail if audit fails, but log it
    }

    // Notify student
    try {
      await notifyStudentCertificateRevoked(
        certificate.user_id,
        certificate.course_title,
        reason
      );
    } catch (notificationError) {
      console.error('Error notifying student:', notificationError);
    }

    return certificate as Certificate;
  } catch (error) {
    console.error('Error in revoke process:', error);
    throw error;
  }
}

/**
 * Restore a revoked certificate
 * Story 6.10: Certificate restoration workflow
 */
export async function restoreCertificateWithReason(
  certificateId: string,
  reason: string,
  adminId: string
) {
  try {
    // Get certificate details first
    const cert = await getAdminCertificateDetail(certificateId);

    // Update certificate
    const { data: certificate, error: updateError } = await supabaseClient
      .from('certificates')
      .update({ is_revoked: false })
      .eq('id', certificateId)
      .select()
      .single();

    if (updateError) {
      throw new Error(`Failed to restore certificate: ${updateError.message}`);
    }

    // Log to audit log
    const { error: auditError } = await supabaseClient
      .from('admin_actions')
      .insert({
        admin_id: adminId,
        action: 'certificate_restored',
        resource_type: 'certificate',
        resource_id: certificateId,
        reason,
        details: {
          certificate_number: certificate.certificate_number,
          student_id: certificate.user_id,
          course_title: certificate.course_title,
          was_revoked_reason: cert.details?.original_revocation_reason,
        },
      });

    if (auditError) {
      console.error('Error logging restoration:', auditError);
    }

    // Notify student
    try {
      await notifyStudentCertificateRestored(
        certificate.user_id,
        certificate.course_title
      );
    } catch (notificationError) {
      console.error('Error notifying student:', notificationError);
    }

    return certificate as Certificate;
  } catch (error) {
    console.error('Error in restore process:', error);
    throw error;
  }
}

/**
 * Notify student of certificate revocation
 */
async function notifyStudentCertificateRevoked(
  userId: string,
  courseTitle: string,
  reason: string
) {
  return createNotification({
    userId,
    type: 'system',
    title: `Certificate Revoked: ${courseTitle}`,
    body: `Your certificate for ${courseTitle} has been revoked. Reason: ${reason}. Contact support if you believe this is an error.`,
    linkUrl: '/support',
  });
}

/**
 * Notify student of certificate restoration
 */
async function notifyStudentCertificateRestored(
  userId: string,
  courseTitle: string
) {
  return createNotification({
    userId,
    type: 'system',
    title: `Certificate Restored: ${courseTitle}`,
    body: `Your certificate for ${courseTitle} has been restored and is now valid again.`,
    linkUrl: `/my-learning/certificates`,
  });
}

/**
 * Get revocation audit trail
 */
export async function getCertificateAuditTrail(certificateId: string) {
  const { data, error } = await supabaseClient
    .from('admin_actions')
    .select('*')
    .eq('resource_id', certificateId)
    .eq('resource_type', 'certificate')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching audit trail:', error);
    return [];
  }

  return data as AdminAction[];
}

/**
 * Export certificates to CSV
 * For compliance and record-keeping
 */
export async function exportCertificatesToCSV(
  filters?: CertificateManagementFilter
) {
  // Fetch all certificates (no pagination)
  let query = supabaseClient
    .from('certificates')
    .select('*')
    .is('deleted_at', null);

  if (filters?.status === 'active') {
    query = query.eq('is_revoked', false);
  } else if (filters?.status === 'revoked') {
    query = query.eq('is_revoked', true);
  }

  if (filters?.searchTerm) {
    const searchTerm = `%${filters.searchTerm}%`;
    query = query.or(
      `full_name.ilike.${searchTerm},course_title.ilike.${searchTerm},certificate_number.ilike.${searchTerm}`
    );
  }

  const { data, error } = await query.order('issued_date', { ascending: false });

  if (error) {
    throw new Error(`Failed to export certificates: ${error.message}`);
  }

  // Convert to CSV
  const headers = [
    'Certificate Number',
    'Student Name',
    'Course Title',
    'Dreyfus Stage',
    'Completion Date',
    'Issued Date',
    'Status',
  ];

  const rows = (data || []).map((cert) => [
    cert.certificate_number,
    cert.full_name,
    cert.course_title,
    cert.dreyfus_stage,
    cert.completion_date,
    new Date(cert.issued_date).toLocaleDateString(),
    cert.is_revoked ? 'REVOKED' : 'ACTIVE',
  ]);

  const csv = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
  ].join('\n');

  return csv;
}

/**
 * Get certificate statistics for admin dashboard
 */
export async function getCertificateStatistics() {
  const { data: all } = await supabaseClient
    .from('certificates')
    .select('is_revoked', { count: 'exact' })
    .is('deleted_at', null);

  const { data: active } = await supabaseClient
    .from('certificates')
    .select('id', { count: 'exact' })
    .eq('is_revoked', false)
    .is('deleted_at', null);

  const { data: revoked } = await supabaseClient
    .from('certificates')
    .select('id', { count: 'exact' })
    .eq('is_revoked', true)
    .is('deleted_at', null);

  const totalCount = all?.length || 0;

  return {
    total: totalCount,
    active: active?.length || 0,
    revoked: revoked?.length || 0,
  };
}
