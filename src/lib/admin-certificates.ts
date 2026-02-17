/**
 * Admin Certificate Management
 * Story 6.10: Admin Certificate Management & Revocation
 *
 * Functions for administrators to view, revoke, and restore certificates
 * Updated: Refactored to separate client/server logic
 */

import { supabaseClient } from './supabase/client';
import { Database } from '@/types/supabase/database.types';

type Certificate = Database['public']['Tables']['certificates']['Row'];
type AdminAction = Database['public']['Tables']['admin_actions']['Row'];

export interface CertificateManagementFilter {
  status?: 'active' | 'revoked' | 'all';
  searchTerm?: string;
  startDate?: Date;
  endDate?: Date;
}

// Removing server-side imports
// import { createNotification } from './services/notificationService';


/**
 * Get all certificates with admin filters
 * Story 6.10: Certificate management dashboard
 */
export async function getAdminCertificates(
  filters?: CertificateManagementFilter,
  page = 1,
  pageSize = 20
) {
  // 1. Fetch certificates (without join to avoid RLS/Foreign Key issues)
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

  // Search by course title, cert number, or student name (via manual filter if needed, but here we check fields on cert)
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
  const { data: certificates, error, count } = await query
    .order('issued_date', { ascending: false })
    .range(offset, offset + pageSize - 1);

  if (error) {
    console.error('Error fetching admin certificates:', error);
    return { certificates: [], total: 0 };
  }

  if (!certificates || certificates.length === 0) {
    return { certificates: [], total: 0 };
  }

  // 2. Fetch Profiles Manually
  const userIds = Array.from(new Set(certificates.map(c => c.user_id)));
  const { data: profiles } = await supabaseClient
    .from('profiles')
    .select('id, full_name, email')
    .in('id', userIds);

  const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

  // 3. Merge Data
  const enrichedCertificates = certificates.map(cert => ({
    ...cert,
    profiles: profileMap.get(cert.user_id) || { full_name: 'Unknown', email: 'N/A' },
    full_name: profileMap.get(cert.user_id)?.full_name || cert.full_name || 'Unknown',
  }));

  return {
    certificates: enrichedCertificates,
    total: count || 0,
  };
}

/**
 * Get single certificate with details
 */
export async function getAdminCertificateDetail(certificateId: string) {
  const { data: cert, error } = await supabaseClient
    .from('certificates')
    .select('*')
    .eq('id', certificateId)
    .is('deleted_at', null)
    .single();

  if (error) {
    console.error('Error fetching certificate detail:', error);
    throw new Error(`Failed to fetch certificate: ${error.message}`);
  }

  // Fetch profile
  const { data: profile } = await supabaseClient
    .from('profiles')
    .select('full_name, email')
    .eq('id', cert.user_id)
    .single();

  return {
    ...cert,
    profiles: profile || { full_name: 'Unknown', email: 'N/A' },
    full_name: profile?.full_name || cert.full_name || 'Unknown',
  };
}


// Server-side functions moved to src/app/admin/certificates/actions.ts
// to avoid importing server components in client files.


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

  const { data: certificates, error } = await query.order('issued_date', { ascending: false });

  if (error) {
    throw new Error(`Failed to export certificates: ${error.message}`);
  }

  if (!certificates || certificates.length === 0) {
    return '';
  }

  // Fetch Profiles Manually
  const userIds = Array.from(new Set(certificates.map(c => c.user_id)));
  const { data: profiles } = await supabaseClient
    .from('profiles')
    .select('id, full_name, email')
    .in('id', userIds);

  const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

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

  const rows = certificates.map((cert) => {
    const profile = profileMap.get(cert.user_id);
    return [
      cert.certificate_number,
      profile?.full_name || 'Unknown',
      cert.course_title,
      cert.dreyfus_stage,
      cert.completion_date,
      new Date(cert.issued_date).toLocaleDateString(),
      cert.is_revoked ? 'REVOKED' : 'ACTIVE',
    ];
  });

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
