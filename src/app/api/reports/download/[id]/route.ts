export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { NextRequest, NextResponse } from 'next/server';
import { createSessionClient } from '@/lib/supabase/server';
/**
 * GET /api/reports/download/[id]
 *
 * Download a previously generated report
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get and verify user
    const supabase = createSessionClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    // Fetch report from database
    const { data: report, error } = await supabase
      .from('generated_reports')
      .select('*')
      .eq('id', params.id)
      .single();
    if (error || !report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }
    // Check if user has permission to download this report
    if (report.user_id !== user.id) {
      // Check if user is admin
      const { data: roleData } = await supabase
        .from('profile_roles')
        .select('roles(name)')
        .eq('user_id', user.id)
        .is('deleted_at', null);
      const roles = roleData?.map((r: any) => r.roles?.name) || [];
      const isAdmin = roles.includes('admin') || user.email === 'sherilaimadeforall@gmail.com';
      if (!isAdmin) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    }
    // Return the report file from storage
    if (!report.storage_path) {
      return NextResponse.json({ error: 'Report file path not found' }, { status: 404 });
    }
    const { data: fileData, error: downloadError } = await supabase.storage
      .from('reports')
      .download(report.storage_path);
    if (downloadError || !fileData) {
      console.error('Error downloading from storage:', downloadError);
      return NextResponse.json(
        { error: 'Failed to retrieve report file from storage' },
        { status: 500 }
      );
    }
    const buffer = await fileData.arrayBuffer();
    return new Response(buffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${report.file_name}"`,
        'Content-Length': buffer.byteLength.toString(),
      },
    });
  } catch (error) {
    console.error('Download error:', error);
    return NextResponse.json(
      { error: 'Failed to download report' },
      { status: 500 }
    );
  }
}
