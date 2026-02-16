import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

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
    const supabase = createClient();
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

    // Return the report file
    // TODO: Retrieve actual PDF from storage
    const pdfContent = `Sample PDF Report: ${report.report_type}`;

    return new Response(pdfContent, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${report.file_name}"`,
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
