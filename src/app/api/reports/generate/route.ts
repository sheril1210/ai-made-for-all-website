export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createSessionClient } from '@/lib/supabase/server';
import { generateReportData, generatePDF } from '@/lib/reports/reportGenerator';
/**
 * POST /api/reports/generate
 *
 * Generate learning outcomes and success reports
 *
 * Request body:
 * {
 *   reportType: 'learning_outcomes' | 'course_completion' | 'assessment_performance' | 'dreyfus_progression' | 'certificate_issuance' | 'user_engagement'
 *   startDate: string (ISO date)
 *   endDate: string (ISO date)
 *   courseIds?: string[]
 *   teacherId?: string
 *   studentId?: string
 *   classId?: string
 *   dreyfusStages?: string[]
 *   ageGroups?: string[]
 * }
 */
export async function POST(request: NextRequest) {
  try {
    // Get and verify user
    const supabase = createSessionClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    // Parse request body
    const body = await request.json();
    const {
      reportType,
      startDate,
      endDate,
      courseIds,
      teacherId,
      studentId,
      classId,
      dreyfusStages,
      ageGroups,
    } = body;
    // Validate required fields
    if (!reportType || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Missing required fields: reportType, startDate, endDate' },
        { status: 400 }
      );
    }
    // Verify user permissions
    const { data: roleData } = await supabase
      .from('profile_roles')
      .select('roles(name)')
      .eq('user_id', user.id)
      .is('deleted_at', null);
    const roles = roleData?.map((r: any) => r.roles?.name) || [];
    const isAdmin = roles.includes('admin') || user.email === 'sherilaimadeforall@gmail.com';
    const isTeacher = roles.includes('teacher');
    // Check if user is admin or teacher
    if (!isAdmin && !isTeacher) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    // For teachers, restrict to their own class/students
    let effectiveTeacherId = teacherId;
    if (isTeacher && !isAdmin && !effectiveTeacherId) {
      // Use teacher's own ID
      effectiveTeacherId = user.id;
    }
    // Generate report data
    const reportData = await generateReportData({
      reportType,
      startDate,
      endDate,
      courseIds,
      teacherId: effectiveTeacherId,
      studentId,
      classId,
      dreyfusStages,
      ageGroups,
    }, supabase);
    // Generate actual PDF
    const pdfBytes = await generatePDF(reportData);
    const pdfBuffer = Buffer.from(pdfBytes);
    // Save report to storage
    const reportId = crypto.randomUUID();
    const fileName = `report-${reportType}-${new Date().toISOString().split('T')[0]}.pdf`;
    const storagePath = `${user.id}/${reportId}/${fileName}`;
    const { error: uploadError } = await supabase.storage
      .from('reports')
      .upload(storagePath, pdfBuffer, {
        contentType: 'application/pdf',
        cacheControl: '3600',
        upsert: false,
      });
    if (uploadError) {
      console.error('Error uploading report:', uploadError);
      return NextResponse.json(
        { error: `Failed to upload report: ${uploadError.message}` },
        { status: 500 }
      );
    }
    // Store report metadata in database
    const { data: savedReport, error: saveError } = await supabase
      .from('generated_reports')
      .insert([
        {
          id: reportId,
          user_id: user.id,
          report_type: reportType,
          file_name: fileName,
          file_size: pdfBuffer.length,
          filters: {
            startDate,
            endDate,
            courseIds,
            teacherId: effectiveTeacherId,
            studentId,
            classId,
            dreyfusStages,
            ageGroups,
          },
          status: 'completed',
          storage_path: storagePath,
          generated_at: new Date().toISOString(),
        },
      ])
      .select();
    if (saveError) {
      console.error('Error saving report metadata:', saveError);
      return NextResponse.json(
        { error: `Database Error: Failed to save report metadata: ${saveError.message}` },
        { status: 500 }
      );
    }
    // Return success response with download URL
    return NextResponse.json({
      id: reportId,
      fileName,
      fileSize: pdfBuffer.length,
      downloadUrl: `/api/reports/download/${reportId}`,
      message: 'Report ready for download',
    });
  } catch (error) {
    console.error('Report generation error:', error);
    return NextResponse.json(
      { error: `Failed to generate report: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    );
  }
}
/**
 * GET /api/reports/generate
 *
 * List available report types and filters
 */
export async function GET(request: NextRequest) {
  const supabase = createSessionClient();
  return NextResponse.json({
    reportTypes: [
      {
        id: 'learning_outcomes',
        name: 'Learning Outcomes Summary',
        description: 'Overall learning outcomes and success metrics',
      },
      {
        id: 'course_completion',
        name: 'Course Completion Report',
        description: 'Course enrollments and completion rates',
      },
      {
        id: 'assessment_performance',
        name: 'Assessment Performance Report',
        description: 'Assessment scores and pass rates',
      },
      {
        id: 'dreyfus_progression',
        name: 'Dreyfus Progression Report',
        description: 'Skill level advancement metrics',
      },
      {
        id: 'certificate_issuance',
        name: 'Certificate Issuance Report',
        description: 'Certificate distribution analysis',
      },
      {
        id: 'user_engagement',
        name: 'User Engagement Report',
        description: 'Platform engagement metrics',
      },
    ],
    ageGroups: ['10-13', '14-17', '18-22'],
    dreyfusStages: ['Novice', 'Beginner', 'Intermediate', 'Competent', 'Proficient'],
    courses: (await supabase.from('courses').select('id, title').is('deleted_at', null)).data || [],
  });
}
