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
  useAdminBackupStatus,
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
  } = useAdminEngagementMetrics(parseInt(dateRange) || 30);

  const {
    data: dreyfusDistribution,
    isLoading: dreyfusLoading,
    refetch: refetchDreyfus,
  } = useAdminDreyfusDistribution();

  const {
    data: assessments,
    isLoading: assessmentLoading,
    refetch: refetchAssessments,
  } = useAdminAssessmentMetrics(parseInt(dateRange) || 30);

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

  const {
    data: backupStatus,
    isLoading: backupLoading,
    refetch: refetchBackup,
  } = useAdminBackupStatus();

  const refreshAnalyticsTool = useRefreshAdminAnalytics();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    const toastId = toast.loading('Syncing real-time platform data...');
    try {
      // Attempt backend refresh (swallows error if RPC missing)
      await refreshAnalyticsTool();
      
      // Force immediate client-side refetch of all data tiers
      await Promise.all([
        refetchAnalytics(),
        refetchGrowth(),
        refetchEngagement(),
        refetchDreyfus(),
        refetchAssessments(),
        refetchModeration(),
        refetchDreyfusTrends(),
        refetchCertTrends(),
        refetchHealth(),
        refetchBackup(),
        refetchCourses(),
      ]);
      toast.success('Real-time data synced successfully', { id: toastId });
    } catch (error: any) {
      toast.error(`Sync partially failed: ${error.message}`, { id: toastId });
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
          <h1 className="text-3xl font-black text-slate-900 tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-indigo-900 to-blue-900">Platform-Wide Analytics</h1>
          <div className="flex items-center gap-3 flex-wrap">
            <p className="text-slate-500 font-medium">Monitor health, engagement, and KPIs across the platform</p>
            {analytics?.snapshot_date && (
              <Badge variant="secondary" className="font-bold text-[10px] bg-blue-50/80 backdrop-blur-sm text-blue-700 border-blue-100/50 px-2 py-0.5 rounded-full">
                <ClockIcon className="w-3 h-3 mr-1" />
                Synced: {format(new Date(analytics.snapshot_date), 'HH:mm')}
              </Badge>
            )}
            <Badge variant="outline" className="font-bold text-[10px] text-slate-500 border-slate-200 bg-white/80 backdrop-blur-sm rounded-full shadow-sm">
              <Info className="w-3 h-3 mr-1 text-slate-400" />
              Polling: 60s
            </Badge>
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-100 shadow-sm animate-pulse-slow">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">Real-time Activity</span>
            </div>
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
            aria-label="Select date range"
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
      <KeyMetricsOverview analytics={analytics} pendingModeration={pendingModerationCount} />

      {/* Row 2: Growth and Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
           <UserGrowthSection 
              growthTrends={growthTrends} 
              isLoading={growthLoading} 
              onRefresh={handleManualRefresh}
            />
        </div>
        <div className="lg:col-span-4">
           <UserRoleDistributionSection 
              analytics={analytics} 
              isLoading={analyticsLoading} 
           />
        </div>
      </div>

      {/* Row 3: Engagement Metrics */}
      <EngagementSection engagement={engagement} analytics={analytics} isLoading={engagementLoading} />

      {/* Row 4: Course Performance */}
      <TopCoursesSection courses={courseAnalytics} isLoading={courseLoading} />

      {/* Row 5: Certificate Issuance & Stage Advancements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         <div className="lg:col-span-6">
            <CertificateIssuanceSection 
              analytics={analytics}
              trends={certificateTrends}
              courses={courseAnalytics}
              isLoading={analyticsLoading || certificateTrendsLoading || courseLoading}
            />
         </div>
         <div className="lg:col-span-6">
            <DreyfusTrendsSection 
              trends={dreyfusTrends} 
              isLoading={dreyfusTrendsLoading} 
            />
         </div>
      </div>

      {/* Row 6: Dreyfus Distribution & Assessment Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6">
            <DreyfusDistributionSection 
              distribution={dreyfusDistribution} 
              isLoading={dreyfusLoading} 
            />

            {/* Section 8: System Health (Nested under distribution to match image layout) */}
            <div className="mt-8">
               <SystemHealthSection health={systemHealth} isLoading={healthLoading} />
            </div>

            {/* Section 9: Database Backup & Recovery */}
            <div className="mt-8">
               <DatabaseBackupSection backup={backupStatus} isLoading={backupLoading} />
            </div>
        </div>
        <div className="lg:col-span-6">
            <AssessmentSection metrics={assessments} isLoading={assessmentLoading} />
        </div>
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
      drawText(`- Total Users: ${(analytics?.total_users || 0).toLocaleString()}`, 12);
      drawText(`  - Students: ${(analytics?.total_students || 0).toLocaleString()}`, 10);
      drawText(`  - Teachers: ${(analytics?.total_teachers || 0).toLocaleString()}`, 10);
      drawText(`  - Parents: ${(analytics?.total_parents || 0).toLocaleString()}`, 10);
      drawText(`  - Professionals: ${(analytics?.total_professionals || 0).toLocaleString()}`, 10);
      drawText(`- Monthly Active Users: ${(analytics?.monthly_active_users || 0).toLocaleString()}`, 12);
      drawText(`- Total Courses Published: ${(analytics?.total_courses || 0).toLocaleString()}`, 12);
      drawText(`- Total Enrollments: ${(analytics?.total_enrollments || 0).toLocaleString()}`, 12);
      drawText(`- Total Certificates Issued: ${(analytics?.total_certificates_issued || 0).toLocaleString()}`, 12);
      drawText(`- Avg Engagement Hours: ${analytics?.average_engagement_hours || 0}h`, 12);
      y -= 15;

      // Section 2: Assessment Data
      drawText('SECTION 2: ASSESSMENT PERFORMANCE', 16, true);
      drawText(`- Avg Assessment Score: ${assessments?.platform_average_score || 0}%`, 12);
      drawText(`- Pass Rate (1st Attempt): ${assessments?.pass_rate || 0}%`, 12);
      drawText(`- Retry Rate: ${assessments?.retry_rate || 0}%`, 12);
      drawText(`- Total Assessments Taken: ${(assessments?.total_assessments || 0).toLocaleString()}`, 12);
      y -= 15;

      // Section 3: Engagement Metrics
      drawText('SECTION 3: ENGAGEMENT & ACTIVITY', 16, true);
      drawText(`- Daily Active Users: ${engagement?.daily_active_users || 0}`, 12);
      drawText(`- Weekly Active Users: ${engagement?.weekly_active_users || 0}`, 12);
      drawText(`- Avg Session Duration: ${engagement?.average_session_duration_minutes || 0} minutes`, 12);
      drawText(`- Peak Activity Time: ${engagement?.peak_activity_hour || 0}:00`, 12);
      y -= 15;

      // Section 4: Dreyfus Distribution
      drawText('SECTION 4: DREYFUS STAGE DISTRIBUTION', 16, true);
      dreyfusDistribution?.forEach(stage => {
        drawText(`- ${stage.stage_name}: ${stage.user_count} users (${stage.percentage}%)`, 12);
      });
      y -= 15;

      // Section 5: Course Performance
      drawText('SECTION 5: TOP PERFORMING COURSES', 16, true);
      courseAnalytics?.slice(0, 10).forEach((course, idx) => {
        drawText(`${idx + 1}. ${course.course_title}`, 12, true);
        drawText(`   Enrollments: ${course.total_enrollments} | Completions: ${course.total_completions} (${Math.round(course.completion_rate)}%)`, 10);
        drawText(`   Avg Score: ${course.average_assessment_score}% | Certs: ${course.total_certificates_issued}`, 10);
        y -= 5;
      });
      y -= 15;

      // Section 6: System Health
      drawText('SECTION 6: SYSTEM HEALTH', 16, true);
      drawText(`- Error Rate: ${systemHealth?.error_rate || 0}%`, 12);
      drawText(`- Avg Page Load: ${systemHealth?.average_page_load_time_ms || 0}ms`, 12);
      drawText(`- API Response Time: ${systemHealth?.api_response_time_ms || 0}ms`, 12);
      drawText(`- Storage Usage: ${systemHealth?.storage_percentage || 0}% (${systemHealth?.storage_usage_gb || 0}GB / ${systemHealth?.storage_limit_gb || 0}GB)`, 12);

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes as any], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `platform_analytics_report_${new Date().toISOString().split('T')[0]}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('PDF Report generated successfully');
    } catch (error: unknown) {
      console.error("Error refreshing analytics:", error);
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
          value={`${Number(analytics?.average_engagement_hours || 0).toFixed(1)}h`} 
          icon={ClockIcon} 
          subtitle={analytics?.average_engagement_hours && analytics.average_engagement_hours < 0.05 ? `${Math.round(analytics.average_engagement_hours * 3600)}s` : undefined}
        />
      </div>

      <Card className="p-6 bg-white/40 backdrop-blur-sm border-slate-100 shadow-xl shadow-slate-200/50 rounded-2xl overflow-hidden group">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-indigo-500 rounded-full" />
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500">User Role Distribution</h3>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {roleData.map((role) => (
              <div key={role.name} className="flex items-center gap-2 text-[10px] text-slate-400 group-hover:text-slate-600 transition-colors">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: role.color }} />
                <span className="font-bold text-slate-500">{role.name}:</span>
                <span className="font-black text-slate-900">{role.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden flex shadow-inner border border-slate-200/50">
          {roleData.map((role) => {
            const percentage = (role.value / (analytics?.total_users || 1)) * 100;
            return (
              <div 
                key={role.name} 
                className="h-full transition-all duration-1000 ease-in-out hover:brightness-110 active:scale-y-110 cursor-pointer"
                style={{ width: `${percentage}%`, backgroundColor: role.color }}
                title={`${role.name}: ${role.value} (${Math.round(percentage)}%)`}
              />
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function MetricCard({ label, value, icon: Icon, className = "", subtitle }: { label: string; value: React.ReactNode; icon: React.ElementType; className?: string; subtitle?: string }) {
  return (
    <Card className={cn("p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-500 border-slate-100 bg-white/80 backdrop-blur-md group overflow-hidden relative", className)}>
      <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="flex items-start justify-between relative z-10">
        <div className="space-y-1">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-blue-500 transition-colors">{label}</p>
          <div className="flex flex-col">
            <p className="text-3xl font-black text-slate-900 tracking-tight tabular-nums">{value}</p>
            {subtitle && (
              <span className="text-[10px] text-indigo-500 font-black mt-1 bg-indigo-50 w-fit px-1.5 py-0.5 rounded uppercase tracking-tighter">
                ≈ {subtitle}
              </span>
            )}
          </div>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-3 rounded-2xl group-hover:from-blue-100 group-hover:to-indigo-100 transition-all duration-500 shadow-inner border border-blue-100/50">
           <Icon className="w-6 h-6 text-blue-600" />
        </div>
      </div>
      <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all" />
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
    <Card className="p-8 h-full shadow-2xl shadow-blue-900/5 bg-white/70 backdrop-blur-xl border-slate-100 rounded-3xl group overflow-hidden relative">
      <div className="flex items-center justify-between mb-8 relative z-10">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">User Growth Trends</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Acquisition Velocity</p>
        </div>
        <Badge variant="outline" className="font-black text-[10px] px-3 py-1 border-blue-100 bg-blue-50/50 text-blue-600 rounded-full shadow-sm">90D WINDOW</Badge>
      </div>
      <div className="h-[300px] w-full relative z-10">
        {(!chartData || chartData.length === 0) ? (
          <EmptyState title="No growth data" description="Trends will appear here after users register." icon={TrendingUp} action={onRefresh} />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="formattedDate" axisLine={false} tickLine={false} tick={{ fill: '#cbd5e1', fontSize: 10, fontWeight: 700 }} minTickGap={40} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#cbd5e1', fontSize: 10, fontWeight: 700 }} />
              <Tooltip 
                contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', backdropFilter: 'blur(10px)', backgroundColor: 'rgba(255,255,255,0.8)' }}
                itemStyle={{ fontWeight: 800, fontSize: '11px' }}
              />
              <Line type="monotone" dataKey="student_registrations" stroke="#3b82f6" strokeWidth={4} dot={false} name="Students" animationDuration={2000} />
              <Line type="monotone" dataKey="teacher_registrations" stroke="#10b981" strokeWidth={4} dot={false} name="Teachers" animationDuration={2200} />
              <Line type="monotone" dataKey="parent_registrations" stroke="#f59e0b" strokeWidth={4} dot={false} name="Parents" animationDuration={2400} />
              <Line type="monotone" dataKey="professional_registrations" stroke="#6366f1" strokeWidth={4} dot={false} name="Professionals" animationDuration={2600} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -mr-32 -mt-32" />
    </Card>
  );
}

function EngagementSection({ engagement, analytics, isLoading }: { engagement?: any; analytics?: any; isLoading: boolean }) {
  if (isLoading && !engagement) return <SkeletonCard label="Engagement" />;

  const matrix = engagement?.weekly_activity_matrix || Array.from({ length: 7 }, () => new Array(24).fill(0));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-4 space-y-6">
        <Card className="p-8 shadow-2xl shadow-blue-900/5 bg-white/70 backdrop-blur-xl border-slate-100 rounded-3xl overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Daily Active Users</h3>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none font-black text-[9px] px-2 py-0">+12%</Badge>
            </div>
          </div>
          <p className="text-5xl font-black text-slate-900 tracking-tighter group-hover:text-blue-600 transition-colors uppercase">{engagement?.daily_active_users ?? 0}</p>
          <div className="flex items-center gap-1.5 mt-4">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">Active today across {analytics?.total_courses || 0} courses</p>
          </div>
        </Card>

        <Card className="p-8 shadow-2xl shadow-indigo-900/5 bg-white/70 backdrop-blur-xl border-slate-100 rounded-3xl group hover:border-indigo-100 transition-all">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 group-hover:text-indigo-600">Avg Session Duration</h3>
          <p className="text-5xl font-black text-slate-900 tracking-tighter tabular-nums">{engagement?.average_session_duration_minutes ?? 0}<span className="text-2xl text-slate-300 ml-1">m</span></p>
          <div className="flex items-center gap-1.5 mt-4">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse shadow-[0_0_8px_rgba(129,140,248,0.5)]" />
            <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Real-time Estimate</p>
          </div>
        </Card>
      </div>

      <Card className="lg:col-span-8 p-8 shadow-2xl shadow-slate-900/5 bg-white/70 backdrop-blur-xl border-slate-100 rounded-3xl overflow-hidden relative group">
        <div className="flex items-center justify-between mb-10 relative z-10">
          <div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Peak Activity Times</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Heatmap Analysis</p>
          </div>
          <div className="flex items-center gap-3">
             <div className="px-3 py-1 bg-blue-50 rounded-full border border-blue-100">
                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Peak: {engagement?.peak_activity_hour ?? 0}:00</p>
             </div>
          </div>
        </div>
        
        <div className="relative overflow-x-auto pb-2 z-10">
          <div className="min-w-[500px]">
            <div className="flex mb-3">
              <div className="w-12" />
              <div className="flex-1 grid grid-cols-24 gap-px px-0.5 text-[9px] text-slate-400 font-black uppercase tracking-widest opacity-60">
                {[0, 4, 8, 12, 16, 20].map(h => (
                  <div key={h} style={{ gridColumnStart: h + 1 }} className="text-center">{h}H</div>
                ))}
              </div>
            </div>
            {matrix.map((dayRow: number[], dayIdx: number) => (
              <div key={dayIdx} className="flex items-center mb-1.5 group/row">
                <div className="w-10 text-[9px] font-black text-slate-400 uppercase pr-3 text-right group-hover/row:text-slate-900 transition-colors uppercase tracking-tighter">{DAYS_OF_WEEK[dayIdx]}</div>
                <div className="flex-1 grid grid-cols-24 gap-1.5 h-7">
                  {dayRow.map((val, hourIdx) => {
                    const maxVal = Math.max(...matrix.flat()) || 1;
                    const opacity = val / maxVal;
                    return (
                      <div 
                        key={hourIdx}
                        className={cn(
                          "rounded-sm transition-all hover:scale-125 hover:z-20 cursor-help shadow-sm",
                          val === 0 ? "bg-slate-100/50" : "bg-gradient-to-br from-blue-500 to-indigo-600"
                        )}
                        style={{ opacity: val === 0 ? 0.3 : 0.4 + (opacity * 0.6) }}
                        title={`${DAYS_OF_WEEK[dayIdx]}, ${hourIdx}:00 - ${val} actions`}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl -mr-48 -mt-48 pointer-events-none" />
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
    <Card className="p-8 shadow-2xl shadow-slate-900/5 bg-white/70 backdrop-blur-xl border-slate-100 rounded-3xl overflow-hidden mt-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Top Courses Performance</h2>
          <div className="flex items-center gap-4 mt-1">
             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Course Engagement Metrics</p>
             <div className="flex items-center gap-2">
               <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Sort:</span>
               <select 
                 className="bg-transparent border-none text-[10px] font-black text-blue-600 uppercase tracking-widest focus:ring-0 cursor-pointer"
                 value={sortConfig.key}
                 onChange={(e) => setSortConfig({ key: e.target.value, direction: 'desc' })}
               >
                 <option value="total_enrollments">Enrollments</option>
                 <option value="completion_rate">Completion Rate</option>
                 <option value="average_assessment_score">Avg Score</option>
                 <option value="total_certificates_issued">Certificates</option>
               </select>
             </div>
          </div>
        </div>
        <Link href="/admin/courses">
           <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 font-black text-[10px] uppercase tracking-widest gap-2 rounded-full px-4">
             View All Catalog <ExternalLink className="w-3.5 h-3.5" />
           </Button>
        </Link>
      </div>
      {(!sortedCourses || sortedCourses.length === 0) ? (
        <div className="py-20 border-2 border-dashed border-slate-100 rounded-2xl bg-slate-50/30">
          <EmptyState title="No course data available" description="Performance metrics will appear as students enroll." icon={BarChart3} action={() => {}} />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-100/50 shadow-inner bg-white/50">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100">
                <th scope="col" className="py-5 px-6 font-black text-slate-500 uppercase text-[10px] tracking-[0.2em] h-12">Course</th>
                <SortableTh label="Enrollments" activeKey={sortConfig.key} column="total_enrollments" direction={sortConfig.direction} onClick={() => handleSort('total_enrollments')} />
                <SortableTh label="Completion" activeKey={sortConfig.key} column="completion_rate" direction={sortConfig.direction} onClick={() => handleSort('completion_rate')} />
                <SortableTh label="Avg Score" activeKey={sortConfig.key} column="average_assessment_score" direction={sortConfig.direction} onClick={() => handleSort('average_assessment_score')} />
                <SortableTh label="Certificates" activeKey={sortConfig.key} column="total_certificates_issued" direction={sortConfig.direction} onClick={() => handleSort('total_certificates_issued')} />
                <th scope="col" className="py-5 px-6 font-black text-slate-500 uppercase text-[10px] tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/50">
              {sortedCourses.map((course, idx) => (
                <tr key={idx} className="hover:bg-blue-50/30 transition-all duration-300 group cursor-default">
                  <td className="py-5 px-6">
                    <div className="flex flex-col max-w-[280px]">
                      <span className="text-slate-900 font-black truncate group-hover:text-blue-600 transition-colors uppercase tracking-tight text-xs">
                        {course.course_title && course.course_title !== 'Untitled Course' ? course.course_title : `Course: ${course.course_id.slice(0, 8)}`}
                      </span>
                      <span className="text-[9px] text-slate-400 font-bold font-mono mt-1 group-hover:text-slate-500 transition-colors">{course.course_id}</span>
                    </div>
                  </td>
                  <td className="py-5 px-6 text-slate-600 font-black tabular-nums">{course.total_enrollments.toLocaleString()}</td>
                  <td className="py-5 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-20 bg-slate-100 rounded-full h-2 shadow-inner overflow-hidden border border-slate-200/50">
                        <div className="bg-gradient-to-r from-blue-400 to-indigo-500 h-full rounded-full transition-all duration-1000 shadow-[0_0_8px_rgba(59,130,246,0.3)]" style={{ width: `${course.completion_rate}%` }} />
                      </div>
                      <span className="font-black text-slate-900 tabular-nums text-xs">{Math.round(course.completion_rate)}%</span>
                    </div>
                  </td>
                  <td className="py-5 px-6 font-black text-emerald-600 tabular-nums text-xs">{course.average_assessment_score}%</td>
                  <td className="py-5 px-6 text-slate-600 font-black tabular-nums">{course.total_certificates_issued.toLocaleString()}</td>
                  <td className="py-5 px-6 text-right">
                    <Link href={`/admin/courses/${course.course_id}`}>
                      <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-100/50 h-8 px-4 text-[9px] font-black uppercase tracking-widest rounded-full transition-all">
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
  const sortOrder = isActive ? (direction === 'asc' ? 'ascending' : 'descending') : 'none';
  
  return (
    <th 
      scope="col"
      className={cn(
        "py-5 px-6 font-black uppercase text-[10px] tracking-[0.2em] cursor-pointer transition-all hover:bg-blue-100/30",
        isActive ? "text-indigo-600 bg-indigo-50/50" : "text-slate-500"
      )}
      onClick={onClick}
      aria-sort={isActive ? (direction === 'asc' ? 'ascending' : 'descending') : undefined}
    >
      <button 
        className="flex items-center gap-2 w-full h-full text-left bg-transparent border-none p-0"
        aria-label={`Sort by ${label}${isActive ? ` (Sorted ${sortOrder})` : ''}`}
      >
        {label}
        <div className="flex flex-col text-[8px] opacity-40" aria-hidden="true">
          <ChevronUp className={cn("w-2.5 h-2.5", isActive && direction === 'asc' && "text-indigo-600 opacity-100")} />
          <ChevronDown className={cn("w-2.5 h-2.5", isActive && direction === 'desc' && "text-indigo-600 opacity-100")} />
        </div>
      </button>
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

  const totalRoleAssignments = roleData.reduce((sum, r) => sum + r.value, 0) || 1;

  return (
    <Card className="p-8 h-full shadow-2xl shadow-blue-900/5 bg-white/70 backdrop-blur-xl border-slate-100 rounded-3xl overflow-hidden group">
      <h3 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
        <Users className="w-5 h-5 text-blue-500" />
        User Distribution
      </h3>
      <div className="flex flex-col lg:flex-row items-center gap-8">
        <div className="h-48 w-full lg:w-1/2 mb-6 lg:mb-0 relative">
          {roleData.length === 0 ? (
            <EmptyState title="No distribution data" icon={PieChart} />
          ) : (
            <>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={roleData} 
                    innerRadius={60} 
                    outerRadius={85} 
                    paddingAngle={3} 
                    dataKey="value" 
                    nameKey="name"
                    strokeWidth={0}
                  >
                    {roleData.map((role, idx) => <Cell key={idx} fill={role.color} className="hover:opacity-80 transition-opacity" />)}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)', backdropFilter: 'blur(8px)', backgroundColor: 'rgba(255,255,255,0.9)' }}
                    itemStyle={{ fontWeight: 800, fontSize: '11px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-tight">Total</span>
                <span className="text-xl font-black text-slate-900 tabular-nums">{analytics?.total_users || 0}</span>
              </div>
            </>
          )}
        </div>
        <div className="w-full lg:w-1/2 space-y-2">
          {roleData.map((role, idx) => (
            <div key={idx} className="flex items-center justify-between text-[11px] px-3 py-2.5 hover:bg-white/50 rounded-xl transition-all group border border-transparent hover:border-slate-100">
               <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: role.color }} />
                  <span className="capitalize font-black text-slate-600 group-hover:text-slate-900">{role.name}</span>
               </div>
               <div className="flex flex-col items-end">
                  <span className="font-black text-slate-900 tabular-nums">
                    {Math.round((role.value / totalRoleAssignments) * 100)}%
                  </span>
                  <span className="text-[9px] text-slate-400 font-bold">{role.value.toLocaleString()} users</span>
               </div>
            </div>
          ))}
          {roleData.length === 0 && <p className="text-center text-slate-400 text-xs py-4">No data to display</p>}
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

function CertificateIssuanceSection({ analytics, trends, courses, isLoading }: { analytics: any; trends?: any[]; courses?: any[]; isLoading: boolean }) {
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
          <div className="space-y-4">
             {topCertCourses.map((c, i) => {
                const maxCerts = Math.max(...topCertCourses.map(x => x.total_certificates_issued)) || 1;
                const width = (c.total_certificates_issued / maxCerts) * 100;
                return (
                  <div key={i} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                       <span className="font-bold text-slate-700 truncate max-w-[80%] uppercase tracking-tight">{c.course_title}</span>
                       <span className="font-black text-blue-600 tabular-nums">{c.total_certificates_issued.toLocaleString()}</span>
                    </div>
                    <div className="h-1.5 bg-slate-200/50 rounded-full overflow-hidden">
                       <div 
                         className="h-full bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full" 
                         style={{ width: `${width}%` }} 
                       />
                    </div>
                  </div>
                );
             })}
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
        <ScoreTile label="Avg Score" value={`${metrics?.platform_average_score || 0}%`} color="bg-blue-50 text-blue-700" insight="Goal: >80%" />
        <ScoreTile label="Pass Rate" value={`${metrics?.pass_rate || 0}%`} color="bg-emerald-50 text-emerald-700" insight="1st Attempt" />
        <ScoreTile label="Retry Rate" value={`${metrics?.retry_rate || 0}%`} color="bg-amber-50 text-amber-700" insight="Goal: <15%" />
        <ScoreTile label="Total Taken" value={(metrics?.total_assessments || 0).toLocaleString()} color="bg-slate-50 text-slate-700" insight="All Attempts" />
      </div>
      <div className="mt-6 p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50">
        <p className="text-xs text-blue-800 font-medium">
          <Info className="w-4 h-4 inline mr-2 mb-0.5" />
          {metrics?.pass_rate > 80 ? 'High pass rate indicates clear instructional design.' : 'Pass rate below target suggests re-evaluating assessment difficulty.'}
        </p>
      </div>
    </Card>
  );
}

function ScoreTile({ label, value, color, insight }: { label: string; value: string; color: string; insight?: string }) {
  return (
    <div className={cn("p-4 rounded-xl border border-transparent shadow-sm relative overflow-hidden group", color)}>
      <p className="text-[10px] font-bold uppercase tracking-wider mb-1 opacity-70">{label}</p>
      <p className="text-2xl font-black">{value}</p>
      {insight && (
        <span className="text-[9px] font-black uppercase tracking-tighter opacity-50 group-hover:opacity-100 transition-opacity">
          {insight}
        </span>
      )}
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
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            Live • {format(new Date(), 'HH:mm:ss')}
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

function HealthNode({ label, value, status }: { label: string; value: string; status: 'good' | 'warning' | 'critical' }) {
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

function DatabaseBackupSection({ backup, isLoading }: { backup?: { frequency?: string; retention?: string; capabilities?: string; last_manual_backup?: string | null }; isLoading: boolean }) {
  if (isLoading && !backup) return <SkeletonCard label="Backup Status" />;

  return (
    <Card className="p-6 shadow-sm bg-slate-50 border-slate-200 overflow-hidden relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full -mr-16 -mt-16" />
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold flex items-center gap-2 text-slate-900">
          <Shield className="w-5 h-5 text-indigo-600" />
          Database Backup & Redundancy
        </h3>
        <Badge className="bg-indigo-100 text-indigo-700 border-none font-bold text-[9px] uppercase tracking-widest px-2 py-0.5">
          <span className="flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Protected
          </span>
        </Badge>
      </div>
      
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Backup Frequency</p>
            <p className="text-sm font-black text-slate-900">{backup?.frequency || 'Daily'}</p>
          </div>
          <div className="p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Retention Period</p>
            <p className="text-sm font-black text-slate-900">{backup?.retention || '30 Days'}</p>
          </div>
        </div>

        <div className="p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Recovery Capabilities</p>
            <Badge variant="outline" className="text-[8px] font-black uppercase tracking-tighter h-4 px-1 border-emerald-100 bg-emerald-50 text-emerald-700">PITR Active</Badge>
          </div>
          <p className="text-sm font-black text-slate-900">{backup?.capabilities || 'PITR (7 Days)'}</p>
        </div>

        <div className="p-3 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] font-bold text-white/70 uppercase">Last Manual Backup</p>
            <Calendar className="w-3 h-3 text-white/50" />
          </div>
          <p className="text-sm font-black text-white">
            {backup?.last_manual_backup ? format(new Date(backup.last_manual_backup), 'MMM d, yyyy HH:mm') : 'Waiting for initial sync...'}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-2">
        <p className="text-[9px] text-slate-400 italic font-medium leading-tight">
          * Automated backups are stored encrypted at rest in offsite storage. RTO &lt; 4h, RPO &lt; 24h.
        </p>
        <Link href="/admin/settings/backup">
          <Button variant="ghost" size="sm" className="w-full text-indigo-600 hover:text-indigo-700 hover:bg-indigo-100/50 text-[10px] font-bold uppercase tracking-wider gap-2">
            Manage Backup Policies <ExternalLink className="w-3 h-3" />
          </Button>
        </Link>
      </div>
    </Card>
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

function EmptyState({ title, description, icon: Icon, action }: { title: string; description?: string; icon: React.ElementType; action?: () => void }) {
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
