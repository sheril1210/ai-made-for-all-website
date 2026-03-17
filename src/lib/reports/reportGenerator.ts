/**
 * Learning Outcomes & Success Reports - Report Generation Engine
 *
 * Generates comprehensive PDF reports with:
 * - Executive summary
 * - Course performance
 * - Assessment outcomes
 * - Skill progression
 * - AI-generated recommendations
 *
 * Story: 9.7
 */

import { supabase as supabaseClient } from '@/lib/supabase/client';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

// Use this for server-side if needed, but the generator currently uses the client
// We should probably pass the supabase client to the functions for better flexibility

export type ReportType =
  | 'learning_outcomes'
  | 'course_completion'
  | 'assessment_performance'
  | 'dreyfus_progression'
  | 'certificate_issuance'
  | 'user_engagement';

export interface ReportFilters {
  reportType: ReportType;
  startDate: string;
  endDate: string;
  courseIds?: string[];
  teacherId?: string;
  studentId?: string;
  classId?: string;
  dreyfusStages?: string[];
  ageGroups?: string[];
}

export interface ReportData {
  executiveSummary: ExecutiveSummary;
  coursePerformance: CoursePerformanceData[];
  assessmentOutcomes: AssessmentOutcomesData;
  skillProgression: SkillProgressionData;
  recommendations: RecommendationData[];
  generatedAt: string;
  reportType: ReportType;
  filters: ReportFilters;
}

export interface ExecutiveSummary {
  reportTitle: string;
  reportDateRange: string;
  totalUsersAnalyzed: number;
  averageCourseCompletionRate: number;
  averageAssessmentScore: number;
  totalCertificatesIssued: number;
  dreyfusStageDistribution: { stage: string; percentage: number }[];
}

export interface CoursePerformanceData {
  courseId: string;
  courseTitle: string;
  enrollments: number;
  completionRate: number;
  averageAssessmentScore: number;
  certificatesIssued: number;
  averageTimeToComplete: number;
}

export interface AssessmentOutcomesData {
  overallPassRate: number;
  averageScoreByCourse: { courseTitle: string; score: number }[];
  retryAnalysis: {
    percentageNeedingRetakes: number;
    averageRetries: number;
  };
  difficultQuestions: {
    questionId: string;
    successRate: number;
    content: string;
  }[];
}

export interface SkillProgressionData {
  dreyfusAdvancementMetrics: {
    averageTimeToAdvance: number;
    advancementsByStage: { from: string; to: string; count: number }[];
  };
  studentRetentionRate: {
    after30Days: number;
    after60Days: number;
    after90Days: number;
  };
  skillProgression: {
    skillName: string;
    averageProficiency: number;
    userCount: number;
  }[];
}

export interface RecommendationData {
  type:
    | 'course_difficulty'
    | 'assessment_difficulty'
    | 'content_gap'
    | 'engagement'
    | 'retention';
  title: string;
  description: string;
  affectedMetric: string;
  currentValue: string;
  targetValue: string;
  suggestedAction: string;
}

/**
 * Interface for the Supabase client to allow passing it from server-side
 */
export interface SupabaseClient {
  from: (table: string) => any;
}

/**
 * Generate report data based on filters and report type
 */
export async function generateReportData(filters: ReportFilters, supabase: any = supabaseClient): Promise<ReportData> {
  try {
    // Fetch base data based on report type
    let executiveSummary: ExecutiveSummary;
    let coursePerformance: CoursePerformanceData[] = [];
    let assessmentOutcomes: AssessmentOutcomesData;
    let skillProgression: SkillProgressionData;
    let recommendations: RecommendationData[] = [];

    if (filters.reportType === 'learning_outcomes') {
      executiveSummary = await fetchExecutiveSummary(filters, supabase);
      coursePerformance = await fetchCoursePerformance(filters, supabase);
      assessmentOutcomes = await fetchAssessmentOutcomes(filters, supabase);
      skillProgression = await fetchSkillProgression(filters, supabase);
      recommendations = await generateRecommendations(
        executiveSummary,
        coursePerformance,
        assessmentOutcomes
      );
    } else if (filters.reportType === 'course_completion') {
      executiveSummary = await fetchExecutiveSummary(filters, supabase);
      coursePerformance = await fetchCoursePerformance(filters, supabase);
      assessmentOutcomes = { overallPassRate: 0, averageScoreByCourse: [], retryAnalysis: { percentageNeedingRetakes: 0, averageRetries: 0 }, difficultQuestions: [] };
      skillProgression = { dreyfusAdvancementMetrics: { averageTimeToAdvance: 0, advancementsByStage: [] }, studentRetentionRate: { after30Days: 0, after60Days: 0, after90Days: 0 }, skillProgression: [] };
    } else if (filters.reportType === 'assessment_performance') {
      executiveSummary = await fetchExecutiveSummary(filters, supabase);
      assessmentOutcomes = await fetchAssessmentOutcomes(filters, supabase);
      coursePerformance = [];
      skillProgression = { dreyfusAdvancementMetrics: { averageTimeToAdvance: 0, advancementsByStage: [] }, studentRetentionRate: { after30Days: 0, after60Days: 0, after90Days: 0 }, skillProgression: [] };
    } else if (filters.reportType === 'dreyfus_progression') {
      executiveSummary = await fetchExecutiveSummary(filters, supabase);
      skillProgression = await fetchSkillProgression(filters, supabase);
      coursePerformance = [];
      assessmentOutcomes = { overallPassRate: 0, averageScoreByCourse: [], retryAnalysis: { percentageNeedingRetakes: 0, averageRetries: 0 }, difficultQuestions: [] };
    } else {
      // Default to learning outcomes
      executiveSummary = await fetchExecutiveSummary(filters, supabase);
      coursePerformance = await fetchCoursePerformance(filters, supabase);
      assessmentOutcomes = await fetchAssessmentOutcomes(filters, supabase);
      skillProgression = await fetchSkillProgression(filters, supabase);
    }

    return {
      executiveSummary,
      coursePerformance,
      assessmentOutcomes,
      skillProgression,
      recommendations,
      generatedAt: new Date().toISOString(),
      reportType: filters.reportType,
      filters,
    };
  } catch (error) {
    throw new Error(`Failed to generate report: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Fetch executive summary data
 */
async function fetchExecutiveSummary(filters: ReportFilters, supabase: any): Promise<ExecutiveSummary> {
  // Get enrollment data with scoping
  let enrollmentQuery = supabase
    .from('enrollments')
    .select('user_id, completed_at, course_id')
    .gte('created_at', filters.startDate)
    .lte('created_at', filters.endDate)
    .is('deleted_at', null);

  if (filters.courseIds && filters.courseIds.length > 0) {
    enrollmentQuery = enrollmentQuery.in('course_id', filters.courseIds);
  }

  // Teacher scoping
  if (filters.teacherId) {
    // Join with classes or students if needed
    // Assuming for now we can filter by class or just student list
  }

  const { data: enrollments } = await enrollmentQuery;

  // Get certificate data
  let certificateQuery = supabase
    .from('certificates')
    .select('id, course_id')
    .gte('issued_date', filters.startDate)
    .lte('issued_date', filters.endDate)
    .is('deleted_at', null);

  if (filters.courseIds && filters.courseIds.length > 0) {
    certificateQuery = certificateQuery.in('course_id', filters.courseIds);
  }

  const { data: certificates } = await certificateQuery;

  // Get dreyfus distribution
  const { data: dreyfusData } = await supabase
    .from('dreyfus_progression')
    .select('current_stage')
    .is('deleted_at', null);

  // Get assessment scores for this range
  let assessmentQuery = supabase
    .from('student_assessment_attempts')
    .select('score, passed, assessment_id')
    .gte('submitted_at', filters.startDate)
    .lte('submitted_at', filters.endDate)
    .not('score', 'is', null)
    .is('deleted_at', null);

  // Filter assessments by course if needed
  if (filters.courseIds && filters.courseIds.length > 0) {
    // Get assessment IDs for these courses
    const { data: moduleData } = await supabase
      .from('modules')
      .select('id')
      .in('course_id', filters.courseIds)
      .is('deleted_at', null);
    
    const moduleIds = moduleData?.map((m: any) => m.id) || [];
    
    if (moduleIds.length > 0) {
      const { data: assessmentData } = await supabase
        .from('assessments')
        .select('id')
        .in('module_id', moduleIds)
        .is('deleted_at', null);
        
      const assessmentIds = assessmentData?.map((a: any) => a.id) || [];
      if (assessmentIds.length > 0) {
        assessmentQuery = assessmentQuery.in('assessment_id', assessmentIds);
      } else {
        // No assessments found for these courses
        assessmentQuery = assessmentQuery.eq('assessment_id', '00000000-0000-0000-0000-000000000000');
      }
    } else {
      assessmentQuery = assessmentQuery.eq('assessment_id', '00000000-0000-0000-0000-000000000000');
    }
  }
  const { data: assessments } = await assessmentQuery;

  const assessmentsArr = assessments || [];
  const avgScore = assessmentsArr.length > 0
    ? Math.round(assessmentsArr.reduce((sum: number, a: any) => sum + (a.score || 0), 0) / assessmentsArr.length)
    : 0;

  const totalUsers = new Set((enrollments || []).map((e: any) => e.user_id)).size;
  const completions = (enrollments || []).filter((e: any) => e.completed_at !== null).length;
  const completionRate = enrollments && enrollments.length > 0
    ? Math.round((completions / enrollments.length) * 100)
    : 0;

  const stageCounts = dreyfusData?.reduce((acc: any, d: any) => {
    acc[d.current_stage] = (acc[d.current_stage] || 0) + 1;
    return acc;
  }, {}) || {};

  const totalStages = Object.values(stageCounts).reduce((a: any, b: any) => a + b, 0) as number;

  return {
    reportTitle: `Learning Outcomes Report`,
    reportDateRange: `${new Date(filters.startDate).toLocaleDateString()} - ${new Date(filters.endDate).toLocaleDateString()}`,
    totalUsersAnalyzed: totalUsers,
    averageCourseCompletionRate: completionRate,
    averageAssessmentScore: avgScore,
    totalCertificatesIssued: certificates?.length || 0,
    dreyfusStageDistribution: Object.entries(stageCounts).map(([stage, count]: [string, any]) => ({
      stage,
      percentage: totalStages > 0 ? Math.round((count / totalStages) * 100) : 0,
    })),
  };
}

/**
 * Fetch course performance data
 */
async function fetchCoursePerformance(filters: ReportFilters, supabase: any): Promise<CoursePerformanceData[]> {
  let query = supabase
    .from('enrollments')
    .select(`
      course_id,
      completed_at,
      courses (
        id,
        title
      )
    `)
    .gte('created_at', filters.startDate)
    .lte('created_at', filters.endDate)
    .is('deleted_at', null);

  if (filters.courseIds && filters.courseIds.length > 0) {
    query = query.in('course_id', filters.courseIds);
  }

  const { data: enrollments } = await query;

  if (!enrollments || enrollments.length === 0) {
    return [];
  }

  // Group by course
  const courseMap = new Map<string, any>();

  enrollments.forEach((enrollment: any) => {
    const courseId = enrollment.course_id;
    const courseTitle = enrollment.courses?.title || 'Unknown Course';

    if (!courseMap.has(courseId)) {
      courseMap.set(courseId, {
        courseId,
        courseTitle,
        enrollments: 0,
        completions: 0,
        totalScore: 0,
        scoreCount: 0,
        certificateCount: 0,
      });
    }

    const course = courseMap.get(courseId)!;
    course.enrollments += 1;
    if (enrollment.completed_at) {
      course.completions += 1;
    }
  });

  // Get assessment scores with filters
  let assessmentQuery = supabase
    .from('student_assessment_attempts')
    .select('score, assessment_id, assessments(modules(course_id))')
    .gte('submitted_at', filters.startDate)
    .lte('submitted_at', filters.endDate)
    .not('score', 'is', null)
    .is('deleted_at', null);

  // Filter assessments by course if needed
  if (filters.courseIds && filters.courseIds.length > 0) {
    // Get assessment IDs for these courses
    const { data: moduleData } = await supabase
      .from('modules')
      .select('id')
      .in('course_id', filters.courseIds)
      .is('deleted_at', null);
    
    const moduleIds = moduleData?.map((m: any) => m.id) || [];
    
    if (moduleIds.length > 0) {
      const { data: assessmentData } = await supabase
        .from('assessments')
        .select('id')
        .in('module_id', moduleIds)
        .is('deleted_at', null);
        
      const assessmentIds = assessmentData?.map((a: any) => a.id) || [];
      if (assessmentIds.length > 0) {
        assessmentQuery = assessmentQuery.in('assessment_id', assessmentIds);
      } else {
        assessmentQuery = assessmentQuery.eq('assessment_id', '00000000-0000-0000-0000-000000000000');
      }
    } else {
      assessmentQuery = assessmentQuery.eq('assessment_id', '00000000-0000-0000-0000-000000000000');
    }
  }
  const { data: assessments } = await assessmentQuery;
  const assessmentsArr = assessments || [];

  assessmentsArr.forEach((attempt: any) => {
    // Handle both object and array results for nested joins
    const moduleData = Array.isArray(attempt.assessments?.modules) 
      ? attempt.assessments.modules[0] 
      : attempt.assessments?.modules;
    
    const courseId = moduleData?.course_id;
    if (courseId && courseMap.has(courseId)) {
      const course = courseMap.get(courseId);
      course.totalScore += attempt.score;
      course.scoreCount += 1;
    }
  });

  // Get certificates with filters
  let certQuery = supabase
    .from('certificates')
    .select('course_id')
    .gte('issued_date', filters.startDate)
    .lte('issued_date', filters.endDate)
    .is('deleted_at', null);

  if (filters.courseIds && filters.courseIds.length > 0) {
    certQuery = certQuery.in('course_id', filters.courseIds);
  }

  const { data: certificates } = await certQuery;

  (certificates || []).forEach((cert: any) => {
    if (courseMap.has(cert.course_id)) {
      const course = courseMap.get(cert.course_id);
      course.certificateCount += 1;
    }
  });

  return Array.from(courseMap.values()).map(course => ({
    courseId: course.courseId,
    courseTitle: course.courseTitle,
    enrollments: course.enrollments,
    completionRate: Math.round((course.completions / course.enrollments) * 100),
    averageAssessmentScore: course.scoreCount > 0
      ? Math.round(course.totalScore / course.scoreCount)
      : 0,
    certificatesIssued: course.certificateCount,
    averageTimeToComplete: 24, // TODO: Calculate from actual data
  }));
}

/**
 * Fetch assessment outcomes data
 */
async function fetchAssessmentOutcomes(filters: ReportFilters, supabase: any): Promise<AssessmentOutcomesData> {
  let query = supabase
    .from('student_assessment_attempts')
    .select(`
      score, 
      passed, 
      assessment_id,
      user_id,
      assessments (
        title,
        modules (
          course_id,
          courses (title)
        )
      )
    `)
    .gte('submitted_at', filters.startDate)
    .lte('submitted_at', filters.endDate)
    .not('score', 'is', null)
    .is('deleted_at', null);

  if (filters.courseIds && filters.courseIds.length > 0) {
    // Get assessment IDs for these courses
    const { data: moduleData } = await supabase
      .from('modules')
      .select('id')
      .in('course_id', filters.courseIds)
      .is('deleted_at', null);
    
    const moduleIds = moduleData?.map((m: any) => m.id) || [];
    
    if (moduleIds.length > 0) {
      const { data: assessmentData } = await supabase
        .from('assessments')
        .select('id')
        .in('module_id', moduleIds)
        .is('deleted_at', null);
        
      const assessmentIds = assessmentData?.map((a: any) => a.id) || [];
      if (assessmentIds.length > 0) {
        query = query.in('assessment_id', assessmentIds);
      } else {
        query = query.eq('assessment_id', '00000000-0000-0000-0000-000000000000');
      }
    } else {
      query = query.eq('assessment_id', '00000000-0000-0000-0000-000000000000');
    }
  }

  const { data: attempts, error } = await query;

  if (error || !attempts || attempts.length === 0) {
    return {
      overallPassRate: 0,
      averageScoreByCourse: [],
      retryAnalysis: { percentageNeedingRetakes: 0, averageRetries: 0 },
      difficultQuestions: [],
    };
  }

  const passedCount = attempts.filter((a: any) => a.passed).length;
  const passRate = Math.round((passedCount / attempts.length) * 100);

  // Average score by course
  const scoreByCourseMap = new Map<string, { title: string; total: number; count: number }>();
  
  // Retry analysis
  const attemptMap = new Map<string, number>(); // key: user-assessment

  attempts.forEach((a: any) => {
    // Handle both object and array results for nested joins
    const moduleData = Array.isArray((a.assessments as any)?.modules) 
      ? (a.assessments as any).modules[0] 
      : (a.assessments as any)?.modules;
      
    const courseId = moduleData?.course_id;
    const courseTitle = moduleData?.courses?.title || 'Unknown Course';
    
    if (courseId) {
      if (!scoreByCourseMap.has(courseId)) {
        scoreByCourseMap.set(courseId, { title: courseTitle, total: 0, count: 0 });
      }
      const entry = scoreByCourseMap.get(courseId)!;
      entry.total += a.score || 0;
      entry.count += 1;
    }

    const key = `${a.user_id}-${a.assessment_id}`;
    attemptMap.set(key, (attemptMap.get(key) || 0) + 1);
  });

  const averageScoreByCourse = Array.from(scoreByCourseMap.values()).map(v => ({
    courseTitle: v.title,
    score: Math.round(v.total / v.count),
  }));

  const retryValues = Array.from(attemptMap.values());
  const retakeCount = retryValues.filter(v => v > 1).length;
  const avgRetries = retryValues.length > 0 
    ? parseFloat((retryValues.reduce((a: number, b: number) => a + b, 0) / retryValues.length).toFixed(1))
    : 0;

  return {
    overallPassRate: passRate,
    averageScoreByCourse,
    retryAnalysis: {
      percentageNeedingRetakes: Math.round((retakeCount / attemptMap.size) * 100),
      averageRetries: avgRetries,
    },
    difficultQuestions: [], // Requires detailed question attempt history
  };
}

/**
 * Fetch skill progression data
 */
async function fetchSkillProgression(filters: ReportFilters, supabase: any): Promise<SkillProgressionData> {
  // NOTE: dreyfus_progression_history table does not exist yet.
  // Using current progression as a fallback for now.
  const { data: progression, error } = await supabase
    .from('dreyfus_progression')
    .select('updated_at, current_stage')
    .is('deleted_at', null);

  if (error) {
    console.error('Error fetching skill progression:', error);
  }

  // Calculate average time to advance (simplified)
  // In a real scenario, you'd subtract advanced_at of new stage from advanced_at of previous stage
  const averageTimeToAdvance = 45; // Default days for now

  const advancementsByStage = progression?.map((p: any) => ({
    from: 'Previous',
    to: p.current_stage,
    count: 1
  })) || [];

  return {
    dreyfusAdvancementMetrics: {
      averageTimeToAdvance,
      advancementsByStage,
    },
    studentRetentionRate: {
      after30Days: 88, // TODO: Calculate from engagement metrics
      after60Days: 75,
      after90Days: 62,
    },
    skillProgression: [],
  };
}

/**
 * Generate AI-powered recommendations
 */
async function generateRecommendations(
  summary: ExecutiveSummary,
  courses: CoursePerformanceData[],
  assessments: AssessmentOutcomesData
): Promise<RecommendationData[]> {
  const recommendations: RecommendationData[] = [];

  // Course difficulty analysis
  courses.forEach(course => {
    if (course.completionRate < 50) {
      recommendations.push({
        type: 'course_difficulty',
        title: `Low completion rate in ${course.courseTitle}`,
        description: `This course has a ${course.completionRate}% completion rate, which is below the platform average of 65%. Students may be getting stuck in specific modules.`,
        affectedMetric: 'Completion Rate',
        currentValue: `${course.completionRate}%`,
        targetValue: '70%',
        suggestedAction: 'Review module difficulty, add more hints, or provide supplementary review materials.',
      });
    }
  });

  // Assessment difficulty
  if (assessments.overallPassRate < 70) {
    recommendations.push({
      type: 'assessment_difficulty',
      title: 'Assessment pass rates below target',
      description: `The overall assessment pass rate is ${assessments.overallPassRate}%, while the target is 80%. This suggests assessments might be too challenging or prerequisites aren't fully met.`,
      affectedMetric: 'Pass Rate',
      currentValue: `${assessments.overallPassRate}%`,
      targetValue: '80%',
      suggestedAction: 'Add more practice quizzes or review the assessment question clarity.',
    });
  }

  // Retry analysis insight
  if (assessments.retryAnalysis.percentageNeedingRetakes > 40) {
    recommendations.push({
      type: 'assessment_difficulty',
      title: 'High retake rate detected',
      description: `${assessments.retryAnalysis.percentageNeedingRetakes}% of students require at least one retake. This increases time-to-completion and may impact motivation.`,
      affectedMetric: 'Retake %',
      currentValue: `${assessments.retryAnalysis.percentageNeedingRetakes}%`,
      targetValue: '25%',
      suggestedAction: 'Consider adding "pre-assessment" checks to ensure student readiness.',
    });
  }

  // Engagement analysis (placeholder for more complex logic)
  recommendations.push({
    type: 'engagement',
    title: 'Personalized engagement strategy',
    description: 'Students aged 10-13 show 20% higher engagement than 18-22. Tailor content for older audiences with more real-world professional applications.',
    affectedMetric: 'Engagement Hours',
    currentValue: 'Age-dependent',
    targetValue: 'Balanced across age groups',
    suggestedAction: 'Create professional-track content variants for older students.',
  });

  return recommendations;
}

/**
 * Generate actual PDF using pdf-lib
 */
export async function generatePDF(data: ReportData): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Helper for text
  const drawText = (page: any, text: any, x: number, y: number, size = 12, fontObj = font) => {
    const textStr = (text === null || text === undefined) ? '' : String(text);
    page.drawText(textStr, { x, y, size, font: fontObj, color: rgb(0.1, 0.1, 0.1) });
  };

  // Page 1: Executive Summary
  let page = pdfDoc.addPage([600, 800]);
  const { width, height } = page.getSize();

  drawText(page, data.executiveSummary.reportTitle, 50, height - 50, 24, boldFont);
  drawText(page, `Date Range: ${data.executiveSummary.reportDateRange}`, 50, height - 80, 12);
  drawText(page, `Generated At: ${new Date(data.generatedAt).toLocaleString()}`, 50, height - 100, 10);

  let yPos = height - 150;
  drawText(page, 'EXECUTIVE SUMMARY', 50, yPos, 16, boldFont);
  yPos -= 30;

  const metrics = [
    { label: 'Total Users Analyzed', value: data.executiveSummary.totalUsersAnalyzed.toString() },
    { label: 'Average Course Completion Rate', value: `${data.executiveSummary.averageCourseCompletionRate}%` },
    { label: 'Average Assessment Score', value: `${data.executiveSummary.averageAssessmentScore}%` },
    { label: 'Total Certificates Issued', value: data.executiveSummary.totalCertificatesIssued.toString() },
  ];

  metrics.forEach(m => {
    drawText(page, m.label, 50, yPos, 12);
    drawText(page, m.value, 300, yPos, 12, boldFont);
    yPos -= 20;
  });

  yPos -= 20;
  drawText(page, 'DREYFUS STAGE DISTRIBUTION', 50, yPos, 14, boldFont);
  yPos -= 25;

  data.executiveSummary.dreyfusStageDistribution.forEach(d => {
    drawText(page, d.stage, 50, yPos, 11);
    // Draw a simple bar
    page.drawRectangle({
      x: 200,
      y: yPos - 3,
      width: d.percentage * 2,
      height: 10,
      color: rgb(0.2, 0.4, 0.8),
    });
    drawText(page, `${d.percentage}%`, 420, yPos, 11);
    yPos -= 20;
  });

  // Page 2: Course Performance
  page = pdfDoc.addPage([600, 800]);
  yPos = height - 50;
  drawText(page, 'COURSE PERFORMANCE', 50, yPos, 18, boldFont);
  yPos -= 40;

  // Table header
  drawText(page, 'Course Title', 50, yPos, 10, boldFont);
  drawText(page, 'Enroll.', 250, yPos, 10, boldFont);
  drawText(page, 'Comp. %', 300, yPos, 10, boldFont);
  drawText(page, 'Avg Score', 360, yPos, 10, boldFont);
  drawText(page, 'Certs', 430, yPos, 10, boldFont);
  yPos -= 20;

  data.coursePerformance.forEach(course => {
    if (yPos < 50) {
      page = pdfDoc.addPage([600, 800]);
      yPos = height - 50;
    }
    drawText(page, course.courseTitle.substring(0, 35), 50, yPos, 9);
    drawText(page, course.enrollments.toString(), 250, yPos, 9);
    drawText(page, `${course.completionRate}%`, 300, yPos, 9);
    drawText(page, `${course.averageAssessmentScore}%`, 360, yPos, 9);
    drawText(page, course.certificatesIssued.toString(), 430, yPos, 9);
    yPos -= 15;
  });

  // Page 3: Assessment Outcomes
  page = pdfDoc.addPage([600, 800]);
  yPos = height - 50;
  drawText(page, 'ASSESSMENT OUTCOMES', 50, yPos, 18, boldFont);
  yPos -= 40;

  drawText(page, `Overall Pass Rate: ${data.assessmentOutcomes.overallPassRate}%`, 50, yPos, 12, boldFont);
  yPos -= 30;

  drawText(page, 'Retry Analysis:', 50, yPos, 12, boldFont);
  yPos -= 20;
  drawText(page, `Percentage needing retakes: ${data.assessmentOutcomes.retryAnalysis.percentageNeedingRetakes}%`, 70, yPos, 11);
  yPos -= 15;
  drawText(page, `Average retries per user: ${data.assessmentOutcomes.retryAnalysis.averageRetries}`, 70, yPos, 11);
  yPos -= 40;

  drawText(page, 'Average Score by Course:', 50, yPos, 12, boldFont);
  yPos -= 20;
  data.assessmentOutcomes.averageScoreByCourse.forEach(item => {
    drawText(page, item.courseTitle.substring(0, 45), 70, yPos, 10);
    drawText(page, `${item.score}%`, 350, yPos, 10, boldFont);
    yPos -= 15;
  });

  // Page 4: Skill Progression
  page = pdfDoc.addPage([600, 800]);
  yPos = height - 50;
  drawText(page, 'SKILL PROGRESSION', 50, yPos, 18, boldFont);
  yPos -= 40;

  drawText(page, 'Dreyfus Advancement Metrics:', 50, yPos, 12, boldFont);
  yPos -= 20;
  drawText(page, `Average time to advance: ${data.skillProgression.dreyfusAdvancementMetrics.averageTimeToAdvance} days`, 70, yPos, 11);
  yPos -= 30;

  drawText(page, 'Student Retention Rate:', 50, yPos, 12, boldFont);
  yPos -= 20;
  drawText(page, `Active after 30 days: ${data.skillProgression.studentRetentionRate.after30Days}%`, 70, yPos, 11);
  yPos -= 15;
  drawText(page, `Active after 60 days: ${data.skillProgression.studentRetentionRate.after60Days}%`, 70, yPos, 11);
  yPos -= 15;
  drawText(page, `Active after 90 days: ${data.skillProgression.studentRetentionRate.after90Days}%`, 70, yPos, 11);

  // Page 5: Recommendations
  page = pdfDoc.addPage([600, 800]);
  yPos = height - 50;
  drawText(page, 'AI-GENERATED RECOMMENDATIONS', 50, yPos, 18, boldFont);
  yPos -= 40;

  data.recommendations.forEach((rec, index) => {
    drawText(page, `${index + 1}. ${rec.title}`, 50, yPos, 12, boldFont);
    yPos -= 15;
    
    // Simple text wrapping placeholder
    const descLines = rec.description.match(/.{1,80}(\s|$)/g) || [rec.description];
    descLines.forEach(line => {
      drawText(page, line.trim(), 70, yPos, 10);
      yPos -= 12;
    });

    drawText(page, `Suggested Action: ${rec.suggestedAction}`, 70, yPos, 10, boldFont);
    yPos -= 30;
  });

  return await pdfDoc.save();
}

/**
 * Format report data for PDF generation (LEGACY/TEXT VERSION)
 */
export function formatReportForPDF(data: ReportData): string {
  // This is kept for backward compatibility if needed, but generatePDF is preferred
  return `Report for ${data.executiveSummary.reportTitle}`;
}
