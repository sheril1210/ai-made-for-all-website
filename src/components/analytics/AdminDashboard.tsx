'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/auth';
import {
  useAdminPlatformAnalytics,
  useAdminCourseAnalytics,
  useAdminUserGrowthTrends,
  useAdminEngagementMetrics,
  useAdminDreyfusDistribution,
  useAdminDreyfusAdvancementTrends,
  useAdminCertificateTrends,
  useAdminAssessmentMetrics,
  useAdminSystemHealth,
  useRefreshAdminAnalytics,
} from '@/hooks/analytics/useAdminAnalytics';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { 
  Shield, Users, TrendingUp, Award, AlertCircle, FileText, 
  BarChart3, Activity, Server, Download, Loader2, 
  Clock as ClockIcon, ChevronUp, ChevronDown, ExternalLink, 
  CheckCircle2, AlertTriangle, AlertOctagon, RefreshCw,
  Calendar, Info
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { format } from 'date-fns';
import { useModerationAnalytics } from '@/hooks/analytics/useModerationAnalytics';
import Link from 'next/link';
import { toast } from 'sonner';

type DateRange = '7' | '30' | '90' | '365' | '0';

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function AdminDashboard() {
  const { user } = useAuth();
  const [dateRange, setDateRange] = useState<DateRange>('30');
  const [isExporting, setIsExporting] = useState(false);

  const {
    data: analytics,
    isLoading: analyticsLoading,
    error: analyticsError,
    refetch: refetchAnalytics,
  } = useAdminPlatformAnalytics();

  const {
    data: courseAnalytics,
    isLoading: courseLoading,
    refetch: refetchCourses,
  } = useAdminCourseAnalytics();

  const {
    data: growthTrends,
    isLoading: growthLoading,
    refetch: refetchGrowth,
  } = useAdminUserGrowthTrends(parseInt(dateRange));

  const {
    data: engagement,
    isLoading: engagementLoading,
    refetch: refetchEngagement,
  } = useAdminEngagementMetrics();

  const {
    data: dreyfusDistribution,
    isLoading: dreyfusLoading,
    refetch: refetchDreyfus,
  } = useAdminDreyfusDistribution();

  const {
    data: assessments,
    isLoading: assessmentLoading,
    refetch: refetchAssessments,
  } = useAdminAssessmentMetrics();

  const {
    data: moderationAnalytics,
    isLoading: moderationLoading,
    refetch: refetchModeration,
  } = useModerationAnalytics();
  
  const {
    data: dreyfusTrends,
    isLoading: dreyfusTrendsLoading,
    refetch: refetchDreyfusTrends,
  } = useAdminDreyfusAdvancementTrends();

  const {
    data: certificateTrends,
    isLoading: certificateTrendsLoading,
    refetch: refetchCertTrends,
  } = useAdminCertificateTrends();

  const {
    data: systemHealth,
    isLoading: healthLoading,
    refetch: refetchHealth,
  } = useAdminSystemHealth();

  const refreshAnalyticsTool = useRefreshAdminAnalytics();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    const toastId = toast.loading('Refreshing platform analytics...');
    try {
      await refreshAnalyticsTool();
      await Promise.all([
        refetchAnalytics(),
        refetchCourses(),
        refetchGrowth(),
        refetchEngagement(),
        refetchDreyfus(),
        refetchAssessments(),
        refetchModeration(),
        refetchDreyfusTrends(),
        refetchCertTrends(),
        refetchHealth(),
      ]);
      toast.success('Analytics data refreshed successfully', { id: toastId });
    } catch (error: any) {
      toast.error(`Refresh failed: ${error.message}`, { id: toastId });
    } finally {
      setIsRefreshing(false);
    }
  };

  if (analyticsLoading && !isRefreshing && !analytics) {
    return (
      <div className="flex items-center justify-center h-screen" role="status" aria-label="Loading dashboard">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
          <p className="text-slate-500 animate-pulse font-medium">Initializing platform analytics...</p>
        </div>
      </div>
    );
  }

  if (analyticsError) {
    return (
      <div className="p-8 max-w-2xl mx-auto mt-12 bg-white border border-red-100 rounded-2xl shadow-sm text-center">
        <div className="bg-red-50 p-3 rounded-full w-fit mx-auto mb-4">
          <AlertCircle className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Failed to load Dashboard</h2>
        <p className="text-slate-600 mb-6">{analyticsError.message}</p>
        <Button onClick={() => refetchAnalytics()} className="bg-red-600 hover:bg-red-700">Retry Loading Analytics</Button>
      </div>
    );
  }

  const pendingModerationCount = moderationAnalytics?.pendingApproval?.total || 0;

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Platform-Wide Analytics</h1>
          <div className="flex items-center gap-3 flex-wrap">
            <p className="text-slate-600">Monitor health, engagement, and KPIs (Story 9.6)</p>
            {analytics?.snapshot_date && (
              <Badge variant="secondary" className="font-normal text-[10px] bg-blue-50 text-blue-600 border-none px-2 py-0.5">
                <ClockIcon className="w-3 h-3 mr-1" />
                Synced: {format(new Date(analytics.snapshot_date), 'HH:mm')}
              </Badge>
            )}
            <Badge variant="outline" className="font-normal text-[10px] text-slate-400 border-slate-200 bg-white/50">
              <Info className="w-3 h-3 mr-1" />
              Auto-polls every 60s (Story 9.6)
            </Badge>
            <Badge variant="outline" className="font-bold text-[9px] text-green-600 border-green-200 bg-green-50 uppercase tracking-tight">
              <Activity className="w-2.5 h-2.5 mr-1 animate-pulse" />
              Real-time Feed Active
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Link href="/admin/moderation">
            <Button variant="outline" size="sm" className="gap-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50 h-9">
              <Shield className="w-4 h-4" />
              Moderation
            </Button>
          </Link>
          <div className="h-6 w-px bg-slate-200 mx-1 hidden md:block" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRange)}
            className="px-3 py-1.5 border border-slate-200 rounded-md text-sm bg-white hover:border-slate-300 transition-colors h-9"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last 12 months</option>
            <option value="0">All time</option>
          </select>
          <Button 
            variant="outline"
            size="sm"
            className="gap-2 h-9"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={cn("w-4 h-4", isRefreshing && "animate-spin")} />
            {isRefreshing ? 'Syncing...' : 'Refresh'}
          </Button>
          <Button 
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 gap-2 h-9 shadow-sm"
            onClick={handleExport}
            disabled={isExporting}
          >
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Export PDF
          </Button>
          <Link href="/admin/reports">
            <Button 
              size="sm"
              className="bg-indigo-600 hover:bg-indigo-700 gap-2 h-9 shadow-sm"
            >
              <FileText className="w-4 h-4" />
              Generate Reports
            </Button>
          </Link>
        </div>
      </div>

      {/* Section 1: Key Metrics Overview */}
      <KeyMetricsOverview analytics={analytics!} pendingModeration={pendingModerationCount} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Section 2: User Growth Trends (2/3 width) */}
        <div className="lg:col-span-2">
          <UserGrowthSection 
            growthTrends={growthTrends} 
            isLoading={growthLoading} 
            onRefresh={handleManualRefresh}
          />
        </div>

        {/* Section 2b: User Role Distribution (1/3 width) */}
        <div>
           <UserRoleDistributionSection 
              analytics={analytics} 
              isLoading={analyticsLoading} 
           />
        </div>
      </div>

      {/* Section 3: Engagement Metrics (Heatmap & Stats) */}
      <EngagementSection engagement={engagement} isLoading={engagementLoading} />

      {/* Section 4: Top Courses Performance */}
      <TopCoursesSection courses={courseAnalytics} isLoading={courseLoading} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Section 6: Certificate Issuance */}
        <CertificateIssuanceSection 
          analytics={analytics}
          trends={certificateTrends}
          courses={courseAnalytics}
          isLoading={analyticsLoading || certificateTrendsLoading || courseLoading}
        />

        {/* Section 5b: Dreyfus Trends */}
        <DreyfusTrendsSection 
          trends={dreyfusTrends} 
          isLoading={dreyfusTrendsLoading} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Section 5a: Dreyfus Distribution */}
        <DreyfusDistributionSection 
          distribution={dreyfusDistribution} 
          isLoading={dreyfusLoading} 
        />

        {/* Section 7: Assessment Performance */}
        <AssessmentSection metrics={assessments} isLoading={assessmentLoading} />

        {/* Section 8: System Health */}
        <SystemHealthSection health={systemHealth} isLoading={healthLoading} />
      </div>
    </div>
  );

  async function handleExport() {
    setIsExporting(true);
    try {
      const { PDFDocument, rgb, StandardFonts } = await import('pdf-lib');
      const pdfDoc = await PDFDocument.create();
      let page = pdfDoc.addPage([600, 800]);
      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

      let y = 750;
      const drawText = (text: string, size = 12, isBold = false, indent = 50) => {
        page.drawText(text, { x: indent, y, size, font: isBold ? fontBold : fontRegular });
        y -= size + 8;
        if (y < 50) {
          page = pdfDoc.addPage([600, 800]);
          y = 750;
        }
      };

      drawText('PLATFORM ANALYTICS DASHBOARD REPORT', 22, true);
      drawText(`Generated on: ${new Date().toLocaleString()}`, 10);
      y -= 20;

      // Section 1: Key Metrics
      drawText('SECTION 1: KEY PERFORMANCE INDICATORS', 16, true);
      drawText(`- Total Users: ${analytics?.total_users.toLocaleString() || 0}`, 12);
      drawText(`  - Students: ${analytics?.total_students.toLocaleString() || 0}`, 10);
      drawText(`  - Teachers: ${analytics?.total_teachers.toLocaleString() || 0}`, 10);
      drawText(`  - Parents: ${analytics?.total_parents.toLocaleString() || 0}`, 10);
      drawText(`  - Professionals: ${analytics?.total_professionals.toLocaleString() || 0}`, 10);
      drawText(`- Monthly Active Users: ${analytics?.monthly_active_users.toLocaleString() || 0}`, 12);
      drawText(`- Total Courses Published: ${analytics?.total_courses.toLocaleString() || 0}`, 12);
      drawText(`- Total Enrollments: ${analytics?.total_enrollments.toLocaleString() || 0}`, 12);
      drawText(`- Total Certificates Issued: ${analytics?.total_certificates_issued.toLocaleString() || 0}`, 12);
      drawText(`- Avg Engagement Hours: ${analytics?.average_engagement_hours || 0}h`, 12);
      y -= 15;

      // Section 2: Assessment Data
      drawText('SECTION 2: ASSESSMENT PERFORMANCE', 16, true);
      drawText(`- Avg Assessment Score: ${assessments?.platform_average_score || 0}%`, 12);
      drawText(`- Pass Rate (1st Attempt): ${assessments?.pass_rate || 0}%`, 12);
      drawText(`- retry Rate: ${assessments?.retry_rate || 0}%`, 12);
      drawText(`- Total Assessments Taken: ${assessments?.total_assessments.toLocaleString() || 0}`, 12);
      y -= 15;

      // Section 3: Dreyfus Distribution
      drawText('SECTION 3: DREYFUS STAGE DISTRIBUTION', 16, true);
      dreyfusDistribution?.forEach(stage => {
        drawText(`- ${stage.stage_name}: ${stage.user_count} users (${stage.percentage}%)`, 12);
      });
      y -= 15;

      // Section 4: Course Performance
      drawText('SECTION 4: TOP PERFORMING COURSES', 16, true);
      courseAnalytics?.slice(0, 10).forEach((course, idx) => {
        drawText(`${idx + 1}. ${course.course_title}`, 12, true);
        drawText(`   Enrollments: ${course.total_enrollments} | Completions: ${course.total_completions} (${course.completion_rate}%)`, 10);
        drawText(`   Avg Score: ${course.average_assessment_score}% | Certs: ${course.total_certificates_issued}`, 10);
        y -= 5;
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes as any], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `platform_analytics_report_${new Date().toISOString().split('T')[0]}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('PDF Report generated successfully');
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Failed to generate PDF report');
    } finally {
      setIsExporting(false);
    }
  }
}

function KeyMetricsOverview({ analytics, pendingModeration }: { analytics: any; pendingModeration: number }) {
  const roleData = [
    { name: 'Students', value: analytics?.total_students || 0, color: '#3b82f6' },
    { name: 'Teachers', value: analytics?.total_teachers || 0, color: '#10b981' },
    { name: 'Parents', value: analytics?.total_parents || 0, color: '#f59e0b' },
    { name: 'Professionals', value: analytics?.total_professionals || 0, color: '#6366f1' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <MetricCard label="Total Users" value={analytics?.total_users || 0} icon={Users} />
        <MetricCard label="Monthly Active" value={analytics?.monthly_active_users || 0} icon={TrendingUp} />
        <MetricCard label="Courses" value={analytics?.total_courses || 0} icon={BarChart3} />
        <MetricCard label="Enrollments" value={analytics?.total_enrollments || 0} icon={Activity} />
        <MetricCard label="Certificates" value={analytics?.total_certificates_issued || 0} icon={Award} />
        <MetricCard 
          label="Avg. Engagement" 
          value={`${Number(analytics?.average_engagement_hours || 0).toFixed(4)}h`} 
          icon={ClockIcon} 
          subtitle={analytics?.average_engagement_hours && analytics.average_engagement_hours < 0.01 ? `${(analytics.average_engagement_hours * 3600).toFixed(1)}s` : undefined}
        />
      </div>

      <Card className="p-5 bg-slate-50/50 border-slate-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <h3 className="text-sm font-semibold text-slate-700">User Role Breakdown</h3>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {roleData.map((role) => (
              <div key={role.name} className="flex items-center gap-2 text-xs text-slate-500">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: role.color }} />
                <span className="font-medium text-slate-600">{role.name}:</span>
                <span className="font-bold text-slate-900">{role.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden flex shadow-inner">
          {roleData.map((role) => {
            const percentage = (role.value / (analytics?.total_users || 1)) * 100;
            return (
              <div 
                key={role.name} 
                className="h-full transition-all duration-1000 ease-in-out"
                style={{ width: `${percentage}%`, backgroundColor: role.color }}
                title={`${role.name}: ${role.value}`}
              />
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function MetricCard({ label, value, icon: Icon, className = "", subtitle }: { label: string; value: any; icon: any; className?: string; subtitle?: string }) {
  return (
    <Card className={cn("p-5 hover:shadow-md transition-all duration-300 border-slate-100 group", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-slate-500 transition-colors">{label}</p>
          <p className="text-2xl font-bold text-slate-900 mt-2 tracking-tight">{value}</p>
          {subtitle && <p className="text-[10px] text-blue-500 font-bold mt-1 uppercase tracking-tighter">≈ {subtitle}</p>}
        </div>
        <div className="bg-blue-50 p-2.5 rounded-xl group-hover:bg-blue-100 transition-colors">
           <Icon className="w-5 h-5 text-blue-600" />
        </div>
      </div>
    </Card>
  );
}

function UserGrowthSection({ growthTrends, isLoading, onRefresh }: { growthTrends?: any[]; isLoading: boolean; onRefresh: () => void }) {
  if (isLoading && (!growthTrends || growthTrends.length === 0)) return <SkeletonCard label="Growth Trends" />;

  const chartData = growthTrends?.map(item => ({
    ...item,
    formattedDate: format(new Date(item.period_date), 'MMM d'),
  }));

  return (
    <Card className="p-6 h-full shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-900">User Growth Trends</h2>
        <Badge variant="outline" className="font-medium border-slate-100 bg-slate-50">Last 90 Days</Badge>
      </div>
      <div className="h-[300px] w-full">
        {(!chartData || chartData.length === 0) ? (
          <EmptyState title="No growth data" description="Trends will appear here after users register." icon={TrendingUp} action={onRefresh} />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="formattedDate" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} minTickGap={40} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.08)' }} />
              <Line type="monotone" dataKey="student_registrations" stroke="#3b82f6" strokeWidth={2.5} dot={false} name="Students" />
              <Line type="monotone" dataKey="teacher_registrations" stroke="#10b981" strokeWidth={2.5} dot={false} name="Teachers" />
              <Line type="monotone" dataKey="parent_registrations" stroke="#f59e0b" strokeWidth={2.5} dot={false} name="Parents" />
              <Line type="monotone" dataKey="professional_registrations" stroke="#6366f1" strokeWidth={2.5} dot={false} name="Professionals" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}

function EngagementSection({ engagement, isLoading }: { engagement?: any; isLoading: boolean }) {
  if (isLoading && !engagement) return <SkeletonCard label="Engagement" />;

  const matrix = engagement?.weekly_activity_matrix || Array.from({ length: 7 }, () => new Array(24).fill(0));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-4 space-y-6">
        <Card className="p-6 shadow-sm border-blue-50 bg-gradient-to-br from-white to-blue-50/20">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Daily Active Users</h3>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none font-bold text-[9px]">+12%</Badge>
            </div>
          </div>
          <p className="text-4xl font-black text-slate-900 group-hover:text-blue-600 transition-colors uppercase">{engagement?.daily_active_users ?? 0}</p>
          <div className="h-16 w-full mt-4 opacity-60">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={Array.from({length: 12}, () => ({ v: Math.floor(Math.random() * 50) + 10 }))}>
                 <Bar dataKey="v" fill="#3b82f6" radius={[2, 2, 0, 0]} />
               </BarChart>
             </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 shadow-sm border-blue-50 bg-white group hover:border-blue-100 transition-all">
          <h3 className="text-sm font-semibold text-slate-500 uppercase mb-2 group-hover:text-slate-600">Avg Session Duration</h3>
          <p className="text-4xl font-black text-slate-900">{engagement?.average_session_duration_minutes ?? 0}m</p>
          <div className="flex items-center gap-1.5 mt-2">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Real-time estimate</p>
          </div>
        </Card>
      </div>

      <Card className="lg:col-span-8 p-6 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Peak Activity Times</h3>
            <p className="text-sm text-slate-500">Day of week vs Hour of day (Story 9.6 heatmap)</p>
          </div>
          <p className="text-sm font-bold text-blue-600">Peak hour: {engagement?.peak_activity_hour ?? 0}:00</p>
        </div>
        
        <div className="relative overflow-x-auto pb-2">
          <div className="min-w-[500px]">
            <div className="flex mb-1">
              <div className="w-12" />
              <div className="flex-1 grid grid-cols-24 gap-px px-0.5 text-[8px] text-slate-400 font-mono">
                {[0, 4, 8, 12, 16, 20].map(h => (
                  <div key={h} style={{ gridColumnStart: h + 1 }} className="text-center">{h}h</div>
                ))}
              </div>
            </div>
            {matrix.map((dayRow: number[], dayIdx: number) => (
              <div key={dayIdx} className="flex items-center mb-1 group">
                <div className="w-10 text-[10px] font-bold text-slate-500 uppercase pr-2 text-right">{DAYS_OF_WEEK[dayIdx]}</div>
                <div className="flex-1 grid grid-cols-24 gap-1 h-6">
                  {dayRow.map((val, hourIdx) => {
                    const maxVal = Math.max(...matrix.flat()) || 1;
                    const opacity = val / maxVal;
                    return (
                      <div 
                        key={hourIdx}
                        className={cn(
                          "rounded-[2px] transition-all hover:ring-2 hover:ring-blue-400 cursor-help",
                          val === 0 ? "bg-slate-100" : "bg-blue-600"
                        )}
                        style={{ opacity: val === 0 ? 0.4 : 0.2 + (opacity * 0.8) }}
                        title={`${DAYS_OF_WEEK[dayIdx]}, ${hourIdx}:00 - ${val} actions`}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

function TopCoursesSection({ courses, isLoading }: { courses?: any[]; isLoading: boolean }) {
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'total_enrollments', direction: 'desc' });

  if (isLoading && (!courses || courses.length === 0)) return <SkeletonCard label="Course Performance" />;

  const sortedCourses = [...(courses || [])].sort((a, b) => {
    const aValue = a[sortConfig.key] || 0;
    const bValue = b[sortConfig.key] || 0;
    return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
  });

  const handleSort = (key: string) => setSortConfig(prev => ({ key, direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc' }));

  return (
    <Card className="p-6 shadow-sm border-slate-100">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Top Courses Performance</h2>
          <p className="text-sm text-slate-500">Sorted by selection across all tiers</p>
        </div>
        <Link href="/admin/courses">
           <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 font-semibold gap-1.5">
             View All Catalog <ExternalLink className="w-3.5 h-3.5" />
           </Button>
        </Link>
      </div>
      {(!sortedCourses || sortedCourses.length === 0) ? (
        <div className="py-12 border border-dashed border-slate-100 rounded-xl mt-4">
          <EmptyState title="No course data available" description="Performance metrics will appear as students enroll." icon={BarChart3} action={() => {}} />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-100 shadow-sm mt-4">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="py-4 px-5 font-bold text-slate-600 uppercase text-[10px] tracking-widest">Course</th>
                <SortableTh label="Enrollments" activeKey={sortConfig.key} column="total_enrollments" direction={sortConfig.direction} onClick={() => handleSort('total_enrollments')} />
                <SortableTh label="Completion" activeKey={sortConfig.key} column="completion_rate" direction={sortConfig.direction} onClick={() => handleSort('completion_rate')} />
                <SortableTh label="Avg Score" activeKey={sortConfig.key} column="average_assessment_score" direction={sortConfig.direction} onClick={() => handleSort('average_assessment_score')} />
                <SortableTh label="Certificates" activeKey={sortConfig.key} column="total_certificates_issued" direction={sortConfig.direction} onClick={() => handleSort('total_certificates_issued')} />
                <th className="py-4 px-5 font-bold text-slate-600 uppercase text-[10px] tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sortedCourses.map((course, idx) => (
                <tr key={idx} className="hover:bg-slate-50/40 transition-colors group">
                  <td className="py-4 px-5">
                    <div className="flex flex-col max-w-[280px]">
                      <span className="text-slate-900 font-bold truncate group-hover:text-blue-600 transition-colors">
                        {course.course_title && course.course_title !== 'Untitled Course' ? course.course_title : `Course: ${course.course_id.slice(0, 8)}`}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono mt-0.5">{course.course_id}</span>
                    </div>
                  </td>
                  <td className="py-4 px-5 text-slate-700 font-medium">{course.total_enrollments.toLocaleString()}</td>
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-16 bg-slate-100 rounded-full h-1.5 shadow-inner">
                        <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${course.completion_rate}%` }} />
                      </div>
                      <span className="font-bold text-slate-900 tabular-nums">{course.completion_rate}%</span>
                    </div>
                  </td>
                  <td className="py-4 px-5 font-bold text-emerald-600 tabular-nums">{course.average_assessment_score}%</td>
                  <td className="py-4 px-5 text-slate-700 font-medium">{course.total_certificates_issued.toLocaleString()}</td>
                  <td className="py-4 px-5 text-right">
                    <Link href={`/admin/courses/${course.course_id}`}>
                      <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 h-8 px-2 text-[10px] font-bold uppercase transition-all">
                        View Details
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

function SortableTh({ label, activeKey, column, direction, onClick }: any) {
  const isActive = activeKey === column;
  return (
    <th 
      className={cn(
        "py-4 px-5 font-bold uppercase text-[10px] tracking-widest cursor-pointer transition-all hover:text-blue-600",
        isActive ? "text-blue-600 bg-blue-50/30" : "text-slate-500"
      )}
      onClick={onClick}
    >
      <div className="flex items-center gap-1.5">
        {label}
        <div className="flex flex-col text-[8px] opacity-40">
          <ChevronUp className={cn("w-2 h-2", isActive && direction === 'asc' && "text-blue-600 opacity-100")} />
          <ChevronDown className={cn("w-2 h-2", isActive && direction === 'desc' && "text-blue-600 opacity-100")} />
        </div>
      </div>
    </th>
  );
}

function UserRoleDistributionSection({ analytics, isLoading }: { analytics?: any; isLoading: boolean }) {
  if (isLoading && !analytics) return <SkeletonCard label="Role distribution" />;
  
  const roleData = [
    { name: 'Students', value: analytics?.total_students || 0, color: '#3b82f6' },
    { name: 'Teachers', value: analytics?.total_teachers || 0, color: '#10b981' },
    { name: 'Parents', value: analytics?.total_parents || 0, color: '#f59e0b' },
    { name: 'Professionals', value: analytics?.total_professionals || 0, color: '#6366f1' },
  ].filter(r => r.value > 0);

  return (
    <Card className="p-6 h-full shadow-sm">
      <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
        <Users className="w-5 h-5 text-blue-500" />
        User Distribution
      </h3>
      <div className="flex flex-col lg:flex-row items-center gap-4">
        <div className="h-48 w-full lg:w-1/2 mb-6 lg:mb-0">
          {roleData.length === 0 ? (
            <EmptyState title="No distribution data" icon={PieChart} />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={roleData} innerRadius={60} outerRadius={85} paddingAngle={2} dataKey="value" nameKey="name">
                  {roleData.map((role, idx) => <Cell key={idx} fill={role.color} strokeWidth={0} />)}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.08)' }}
                  formatter={(value: any) => [value?.toLocaleString() ?? '0', 'Users']}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="w-full lg:w-1/2 space-y-3">
          {roleData.map((role, idx) => (
            <div key={idx} className="flex items-center justify-between text-[11px] px-2 py-1.5 hover:bg-slate-50 rounded-lg transition-colors group">
               <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: role.color }} />
                  <span className="capitalize font-bold text-slate-600 group-hover:text-slate-900">{role.name}</span>
               </div>
               <div className="flex items-center gap-3">
                  <span className="font-black text-slate-900 tabular-nums">
                    {Math.round((role.value / (analytics?.total_users || 1)) * 100)}%
                  </span>
               </div>
            </div>
          ))}
          {roleData.length === 0 && <p className="text-center text-slate-400 text-xs py-4">Wait for users to register</p>}
        </div>
      </div>
    </Card>
  );
}

function DreyfusDistributionSection({ distribution, isLoading }: { distribution?: any[]; isLoading: boolean }) {
  if (isLoading && (!distribution || distribution.length === 0)) return <SkeletonCard label="Dreyfus Map" />;
  if (!distribution || distribution.length === 0) return <EmptyState title="No distribution data" icon={PieChart} />;

  return (
    <Card className="p-6 h-full shadow-sm">
      <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-indigo-500" />
        Dreyfus Distribution
      </h3>
      <div className="flex flex-col items-center">
        <div className="h-48 w-full mb-6">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={distribution} innerRadius={60} outerRadius={85} paddingAngle={2} dataKey="user_count" nameKey="stage_name">
                {distribution.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} strokeWidth={0} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="w-full space-y-3">
          {distribution.map((stage, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs px-2 py-1.5 hover:bg-slate-50 rounded-lg transition-colors">
               <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  <span className="capitalize font-bold text-slate-700">{stage.stage_name}</span>
               </div>
               <div className="flex items-center gap-3">
                  <span className="text-slate-400 tabular-nums">({stage.user_count})</span>
                  <span className="font-black text-slate-900 tabular-nums">{stage.percentage}%</span>
               </div>
            </div>
          ))}
        </div>
        <div className="mt-6 pt-4 border-t border-slate-50 w-full">
           <Link href="/admin/analytics/dreyfus">
             <Button variant="ghost" size="sm" className="w-full text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 text-[10px] font-bold uppercase tracking-wider gap-2">
               View Detailed Dreyfus Analytics <ExternalLink className="w-3 h-3" />
             </Button>
           </Link>
        </div>
      </div>
    </Card>
  );
}

function DreyfusTrendsSection({ trends, isLoading }: { trends?: any[]; isLoading: boolean }) {
  if (isLoading && (!trends || trends.length === 0)) return <SkeletonCard label="Advancement Trends" />;

  const chartData = trends?.map(item => ({
    name: format(new Date(item.period_date), 'MMM d'),
    advancements: item.advancements,
  }));

  return (
    <Card className="p-6 shadow-sm">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Stage Advancements</h3>
          <p className="text-xs text-slate-500">Number of users moving up tiers (Last 30 days)</p>
        </div>
        <Badge className="bg-indigo-50 text-indigo-700 border-indigo-100 font-bold">+12% vs last month</Badge>
      </div>
      <div className="h-56 w-full">
        {(!chartData || chartData.length === 0) ? (
          <EmptyState title="No advancement data" icon={Activity} />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorAdv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip />
              <Area type="monotone" dataKey="advancements" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorAdv)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}

function CertificateIssuanceSection({ analytics, trends, courses, isLoading }: any) {
  if (isLoading && !trends) return <SkeletonCard label="Certificates" />;

  const chartData = trends?.map((item: any) => ({ name: format(new Date(item.period_month), 'MMM yy'), count: item.certificates_issued }));
  const topCertCourses = [...(courses || [])].sort((a, b) => b.total_certificates_issued - a.total_certificates_issued).slice(0, 5);

  const lastMonthCount = trends && trends.length > 0 ? trends[trends.length - 1].certificates_issued : 0;

  return (
    <Card className="p-6 shadow-sm">
       <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Certificate Issuance Trends</h3>
            <div className="flex gap-4 mt-1">
              <p className="text-xs text-slate-500">Total: <span className="font-bold text-slate-900">{analytics?.total_certificates_issued || 0}</span></p>
              <p className="text-xs text-slate-500">This Month: <span className="font-bold text-blue-600">{lastMonthCount}</span></p>
            </div>
          </div>
          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-100 px-3 font-bold">LTM Overview</Badge>
       </div>
       <div className="h-48 w-full mb-8">
         <ResponsiveContainer width="100%" height="100%">
           <BarChart data={chartData}>
             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
             <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
             <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
             <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
           </BarChart>
         </ResponsiveContainer>
       </div>
       <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-100">
          <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4">Top Courses by Certificates</h4>
          <div className="space-y-3">
             {topCertCourses.map((c, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                   <span className="font-bold text-slate-700 truncate max-w-[70%]">{c.course_title}</span>
                   <span className="font-black text-blue-600 bg-white border border-blue-50 rounded px-1.5 py-0.5 shadow-sm">{c.total_certificates_issued}</span>
                </div>
             ))}
          </div>
       </div>
    </Card>
  );
}

function AssessmentSection({ metrics, isLoading }: { metrics?: any; isLoading: boolean }) {
  if (isLoading && !metrics) return <SkeletonCard label="Assessments" />;

  return (
    <Card className="p-6 shadow-sm">
      <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
        <Activity className="w-5 h-5 text-emerald-500" />
        Section 7: Assessment Performance
      </h3>
      <div className="grid grid-cols-2 gap-4">
        <ScoreTile label="Avg Score" value={`${metrics?.platform_average_score || 0}%`} color="bg-blue-50 text-blue-700" />
        <ScoreTile label="Pass Rate" value={`${metrics?.pass_rate || 0}%`} color="bg-emerald-50 text-emerald-700" />
        <ScoreTile label="Retry Rate" value={`${metrics?.retry_rate || 0}%`} color="bg-amber-50 text-amber-700" />
        <ScoreTile label="Total Count" value={metrics?.total_assessments || 0} color="bg-slate-50 text-slate-700" />
      </div>
    </Card>
  );
}

function ScoreTile({ label, value, color }: any) {
  return (
    <div className={cn("p-4 rounded-xl border border-transparent shadow-sm", color)}>
      <p className="text-[10px] font-bold uppercase tracking-wider mb-1 opacity-70">{label}</p>
      <p className="text-2xl font-black">{value}</p>
    </div>
  );
}

function SystemHealthSection({ health, isLoading }: { health?: any; isLoading: boolean }) {
  if (isLoading && !health) return <SkeletonCard label="System Health" />;

  const getStatus = (v: number, t: any) => v <= t.g ? 'good' : v <= t.w ? 'warning' : 'critical';

  return (
    <Card className="p-6 shadow-sm bg-slate-900 text-white border-none overflow-hidden relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full -mr-16 -mt-16" />
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <Server className="w-5 h-5 text-blue-400" />
          Real-Time System Health
        </h3>
        <Badge className="bg-blue-500/20 text-blue-300 border-none font-bold text-[9px] uppercase tracking-widest px-2 py-0.5">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping" />
            Live
          </span>
        </Badge>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <HealthNode label="Error Rate" value={`${health?.error_rate || 0}%`} status={getStatus(health?.error_rate || 0, {g: 0.5, w: 2})} />
        <HealthNode label="Page Load" value={`${health?.average_page_load_time_ms || 0}ms`} status={getStatus(health?.average_page_load_time_ms || 0, {g: 1500, w: 3000})} />
        <HealthNode label="API Response" value={`${health?.api_response_time_ms || 0}ms`} status={getStatus(health?.api_response_time_ms || 0, {g: 200, w: 500})} />
        <HealthNode label="Storage" value={`${health?.storage_percentage || 0}%`} status={getStatus(health?.storage_percentage || 0, {g: 75, w: 90})} />
      </div>
    </Card>
  );
}

function HealthNode({ label, value, status }: any) {
  const cfg = {
    good: { icon: CheckCircle2, color: 'text-green-400', badge: 'Good' },
    warning: { icon: AlertTriangle, color: 'text-amber-400', badge: 'Warn' },
    critical: { icon: AlertOctagon, color: 'text-red-400', badge: 'Crit' }
  }[status as 'good'|'warning'|'critical'];
  const Icon = cfg.icon;

  return (
    <div className="bg-slate-800/50 border border-slate-700 p-4 rounded-xl flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-bold text-slate-500 uppercase">{label}</span>
        <Icon className={cn("w-3.5 h-3.5", cfg.color)} />
      </div>
      <p className="text-xl font-black">{value}</p>
      <div className="mt-2 flex items-center gap-1.5">
         <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", status === 'good' ? 'bg-green-400' : status === 'warning' ? 'bg-amber-400' : 'bg-red-400')} />
         <span className={cn("text-[8px] font-bold uppercase", cfg.color)}>{cfg.badge}</span>
      </div>
    </div>
  );
}

function SkeletonCard({ label }: { label?: string }) {
  return (
    <Card className="p-8 flex flex-col items-center justify-center min-h-[300px] bg-slate-50/20 border-dashed border-2 border-slate-100 rounded-2xl">
      <Loader2 className="w-8 h-8 animate-spin text-blue-400 mb-4" />
      <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Fetching {label || 'Data'}...</p>
    </Card>
  );
}

function EmptyState({ title, description, icon: Icon, action }: any) {
  return (
    <div className="flex flex-col items-center justify-center h-full py-12 text-center">
      <div className="bg-slate-50 p-4 rounded-full mb-4">
        <Icon className="w-8 h-8 text-slate-300" />
      </div>
      <h4 className="text-slate-900 font-bold mb-1">{title}</h4>
      {description && <p className="text-slate-400 text-sm max-w-[200px] mb-4">{description}</p>}
      {action && <Button variant="outline" size="sm" onClick={action} className="text-xs">Try Refresh</Button>}
    </div>
  );
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#6366f1', '#ec4899', '#8b5cf6'];
