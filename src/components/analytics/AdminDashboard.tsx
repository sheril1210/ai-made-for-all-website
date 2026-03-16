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
import { Shield, Users, TrendingUp, Award, AlertCircle, FileText, BarChart3, Activity, Server, Download, Loader2, Clock as ClockIcon, ChevronUp, ChevronDown, ExternalLink, CheckCircle2, AlertTriangle, AlertOctagon, RefreshCw } from 'lucide-react';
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
  Legend,
  ResponsiveContainer
} from 'recharts';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useModerationAnalytics } from '@/hooks/analytics/useModerationAnalytics';
import Link from 'next/link';
import { toast } from 'sonner';

type DateRange = '7' | '30' | '90' | '365' | '0';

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

  const refreshAnalytics = useRefreshAdminAnalytics();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    const toastId = toast.loading('Refreshing platform analytics...');
    try {
      await refreshAnalytics();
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

  if (analyticsLoading && !isRefreshing) {
    return (
      <div className="flex items-center justify-center h-screen" role="status" aria-label="Loading dashboard">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (analyticsError) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-700">Failed to load admin dashboard: {analyticsError.message}</p>
        <Button onClick={() => refetchAnalytics()} className="mt-4">Retry</Button>
      </div>
    );
  }

  const pendingModerationCount = moderationAnalytics?.pendingApproval?.total || 0;

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-900">Platform Analytics Dashboard</h1>
          <div className="flex items-center gap-3">
            <p className="text-slate-600">Monitor platform health, user engagement, and KPIs</p>
            {analytics?.snapshot_date && (
              <Badge variant="secondary" className="font-normal text-[10px] bg-slate-100 text-slate-500 border-none">
                Last updated: {format(new Date(analytics.snapshot_date), 'MMM d, HH:mm')}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/admin/moderation">
            <Button variant="outline" className="gap-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50">
              <Shield className="w-4 h-4" />
              Moderation Dashboard
            </Button>
          </Link>
          <Link href="/admin/analytics/dreyfus">
            <Button variant="outline" className="gap-2 border-blue-200 text-blue-700 hover:bg-blue-50">
              <TrendingUp className="w-4 h-4" />
              Dreyfus Analytics
            </Button>
          </Link>
          <Link href="/admin/lesson-plans">
            <Button variant="outline" className="gap-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50">
              <FileText className="w-4 h-4" />
              Lesson Plans
            </Button>
          </Link>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRange)}
            className="px-3 py-2 border border-slate-300 rounded-md text-sm"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last 12 months</option>
            <option value="0">All time</option>
          </select>
          <Button 
            variant="outline"
            className="gap-2"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={cn("w-4 h-4", isRefreshing && "animate-spin")} />
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Button 
            className="bg-blue-600 hover:bg-blue-700 gap-2"
            onClick={handleExport}
            disabled={isExporting}
          >
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {isExporting ? 'Generating...' : 'Export Report'}
          </Button>
        </div>
      </div>

      {/* Section 1: Key Metrics Overview */}
      <KeyMetricsOverview analytics={analytics!} pendingModeration={pendingModerationCount} />

      {/* Section 2: User Growth Trends */}
      <UserGrowthSection 
        growthTrends={growthTrends} 
        isLoading={growthLoading} 
        onRefresh={handleManualRefresh}
      />

      {/* Section 3: Engagement Metrics */}
      <EngagementSection engagement={engagement} isLoading={engagementLoading} />

      {/* Section 4: Top Courses */}
      <TopCoursesSection courses={courseAnalytics} isLoading={courseLoading} />

      {/* Section 5: Dreyfus Progression */}
      <DreyfusSection 
        distribution={dreyfusDistribution} 
        advancementTrend={dreyfusTrends}
        isLoading={dreyfusLoading || dreyfusTrendsLoading} 
      />

      {/* Section 6: Certificate Issuance */}
      <CertificateIssuanceSection 
        analytics={analytics}
        trends={certificateTrends}
        courses={courseAnalytics}
        isLoading={analyticsLoading || certificateTrendsLoading || courseLoading}
      />

      {/* Section 7: Assessment Performance */}
      <AssessmentSection metrics={assessments} isLoading={assessmentLoading} />

      {/* Section 8: System Health */}
      <SystemHealthSection health={systemHealth} isLoading={healthLoading} />
    </div>
  );

  async function handleExport() {
    setIsExporting(true);
    try {
      // Import pdf-lib dynamically
      const { PDFDocument, rgb, StandardFonts } = await import('pdf-lib');
      
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([600, 800]);
      const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

      page.drawText('PLATFORM ANALYTICS REPORT', { x: 50, y: 750, size: 24, font, color: rgb(0.1, 0.2, 0.4) });
      page.drawText(`Generated on: ${new Date().toLocaleString()}`, { x: 50, y: 720, size: 10, font: regularFont });
      
      page.drawText('KEY METRICS OVERVIEW', { x: 50, y: 680, size: 16, font });
      page.drawText(`Total Users: ${analytics?.total_users || 0}`, { x: 50, y: 650, size: 12, font: regularFont });
      page.drawText(`Monthly Active Users: ${analytics?.monthly_active_users || 0}`, { x: 50, y: 630, size: 12, font: regularFont });
      page.drawText(`Total Courses: ${analytics?.total_courses || 0}`, { x: 50, y: 610, size: 12, font: regularFont });
      page.drawText(`Total Enrollments: ${analytics?.total_enrollments || 0}`, { x: 300, y: 650, size: 12, font: regularFont });
      page.drawText(`Certificates Issued: ${analytics?.total_certificates_issued || 0}`, { x: 300, y: 630, size: 12, font: regularFont });
      page.drawText(`Avg Engagement: ${analytics?.average_engagement_hours || 0}h`, { x: 300, y: 610, size: 12, font: regularFont });

      page.drawText('SYSTEM HEALTH', { x: 50, y: 550, size: 16, font });
      page.drawText(`Error Rate: ${systemHealth?.error_rate || 0}%`, { x: 50, y: 520, size: 11, font: regularFont });
      page.drawText(`Avg Page Load: ${systemHealth?.average_page_load_time_ms || 0}ms`, { x: 50, y: 500, size: 11, font: regularFont });
      
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes as any], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `platform-analytics-${new Date().toISOString().split('T')[0]}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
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
      <div className="grid grid-cols-2 md:grid-cols-7 gap-4">
        <MetricCard
          label="Total Users"
          value={analytics?.total_users || 0}
          icon={Users}
        />
        <MetricCard
          label="Monthly Active"
          value={analytics?.monthly_active_users || 0}
          icon={TrendingUp}
        />
        <MetricCard
          label="Courses"
          value={analytics?.total_courses || 0}
          icon={BarChart3}
        />
        <MetricCard
          label="Enrollments"
          value={analytics?.total_enrollments || 0}
          icon={Activity}
        />
        <MetricCard
          label="Certificates"
          value={analytics?.total_certificates_issued || 0}
          icon={Award}
        />
        <MetricCard
          label="Avg Engagement"
          value={`${analytics?.average_engagement_hours || 0}h`}
          icon={ClockIcon}
        />
        <Link href="/admin/moderation" className="block">
          <MetricCard
            label="Pending Mod."
            value={pendingModeration}
            icon={Shield}
            className={pendingModeration > 0 ? "border-amber-200 bg-amber-50/50" : ""}
            valueClassName={pendingModeration > 0 ? "text-amber-600" : ""}
          />
        </Link>
      </div>

      <Card className="p-4 bg-slate-50/50 border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-slate-700">User Role Breakdown</h3>
          <div className="flex gap-4">
            {roleData.map((role) => (
              <div key={role.name} className="flex items-center gap-1.5 text-xs text-slate-500">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: role.color }} />
                {role.name}: <span className="font-bold text-slate-900">{role.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="h-2 bg-slate-200 rounded-full overflow-hidden flex">
          {roleData.map((role) => {
            const percentage = (role.value / (analytics?.total_users || 1)) * 100;
            return (
              <div 
                key={role.name} 
                className="h-full transition-all duration-1000"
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

function MetricCard({
  label,
  value,
  icon: Icon,
  className = "",
  valueClassName = "",
}: {
  label: string;
  value: number | string;
  icon: React.ComponentType<{ className?: string }>;
  className?: string;
  valueClassName?: string;
}) {
  return (
    <Card className={cn("p-4", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-600">{label}</p>
          <p className={cn("text-2xl font-bold text-slate-900 mt-2", valueClassName)}>{value}</p>
        </div>
        <Icon className="w-6 h-6 text-blue-500" />
      </div>
    </Card>
  );
}

function UserGrowthSection({
  growthTrends,
  isLoading,
  onRefresh,
}: {
  growthTrends?: any[];
  isLoading: boolean;
  onRefresh: () => Promise<void>;
}) {
  if (isLoading) {
    return <SkeletonCard />;
  }

  const chartData = growthTrends?.map(item => ({
    ...item,
    formattedDate: format(new Date(item.period_date), 'MMM d'),
  }));

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-slate-900">User Growth Trends</h2>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="gap-1.5 font-normal">
            <div className="w-2 h-2 rounded-full bg-blue-500" /> Students
          </Badge>
          <Badge variant="outline" className="gap-1.5 font-normal">
            <div className="w-2 h-2 rounded-full bg-emerald-500" /> Teachers
          </Badge>
          <Badge variant="outline" className="gap-1.5 font-normal">
            <div className="w-2 h-2 rounded-full bg-amber-500" /> Parents
          </Badge>
          <Badge variant="outline" className="gap-1.5 font-normal">
            <div className="w-2 h-2 rounded-full bg-indigo-500" /> Professionals
          </Badge>
        </div>
      </div>
      <div className="h-80 w-full relative">
        {(!chartData || chartData.length === 0) ? (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-50/50 rounded-lg border-2 border-dashed border-slate-200">
            <div className="text-center p-6">
              <div className="bg-white p-3 rounded-full shadow-sm w-fit mx-auto mb-4">
                <BarChart3 className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-600 font-semibold">No growth data available yet</p>
              <p className="text-slate-400 text-sm max-w-[280px] mx-auto mt-1">
                Trends are calculated daily. New registrations will appear here after the next scheduled update.
              </p>
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-4 text-xs h-8"
                onClick={onRefresh}
              >
                Trigger Manual Refresh
              </Button>
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="formattedDate" 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 12 }}
                minTickGap={30}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 12 }}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Line type="monotone" dataKey="student_registrations" stroke="#3b82f6" strokeWidth={2} dot={false} name="Students" />
              <Line type="monotone" dataKey="teacher_registrations" stroke="#10b981" strokeWidth={2} dot={false} name="Teachers" />
              <Line type="monotone" dataKey="parent_registrations" stroke="#f59e0b" strokeWidth={2} dot={false} name="Parents" />
              <Line type="monotone" dataKey="professional_registrations" stroke="#6366f1" strokeWidth={2} dot={false} name="Professionals" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}

function EngagementSection({
  engagement,
  isLoading,
}: {
  engagement?: any;
  isLoading: boolean;
}) {
  if (isLoading) {
    return <SkeletonCard />;
  }

  // Mock data for sparklines
  const sparkData = [
    { value: 400 }, { value: 600 }, { value: 550 }, { value: 700 }, { value: 800 }, { value: 750 }, { value: 900 }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-slate-600">Daily Active Users</h3>
          <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none">+12%</Badge>
        </div>
        <p className="text-3xl font-bold text-slate-900">{engagement?.daily_active_users || 0}</p>
        <div className="h-24 w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sparkData}>
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-slate-600">Avg Session Duration</h3>
          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none">Steady</Badge>
        </div>
        <p className="text-3xl font-bold text-slate-900">
          {engagement?.average_session_duration_minutes || 0}m
        </p>
        <div className="h-24 w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparkData}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="value" stroke="#3b82f6" fillOpacity={1} fill="url(#colorValue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-sm font-medium text-slate-600 mb-4">Peak Activity Hour</h3>
        <p className="text-3xl font-bold text-slate-900">{engagement?.peak_activity_hour || 0}:00</p>
        <div className="mt-4">
          <div className="grid grid-cols-12 gap-1">
            {new Array(24).fill(0).map((_, i) => (
              <div 
                key={i} 
                className={cn(
                  "h-8 rounded-sm transition-all",
                  i === engagement?.peak_activity_hour ? "bg-blue-600 scale-110 shadow-lg" : "bg-blue-100/50"
                )}
                title={`${i}:00`}
              />
            ))}
          </div>
          <div className="flex justify-between mt-2 text-[10px] text-slate-400">
            <span>00h</span>
            <span>12h</span>
            <span>23h</span>
          </div>
        </div>
      </Card>
    </div>
  );
}

function TopCoursesSection({ courses, isLoading }: { courses?: any[]; isLoading: boolean }) {
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({
    key: 'total_enrollments',
    direction: 'desc',
  });

  if (isLoading) {
    return <SkeletonCard />;
  }

  if (!courses || courses.length === 0) {
    return <Card className="p-6"><p className="text-slate-600">No course data available</p></Card>;
  }

  const sortedCourses = [...courses].sort((a, b) => {
    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];
    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const handleSort = (key: string) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc',
    }));
  };

  const SortIcon = ({ column }: { column: string }) => {
    if (sortConfig.key !== column) return <Activity className="w-3 h-3 opacity-20" />;
    return sortConfig.direction === 'desc' ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />;
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-slate-900">Top Courses Performance</h2>
        <Button variant="ghost" size="sm" className="text-blue-600 gap-1">
          View All Courses <ExternalLink className="w-4 h-4" />
        </Button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-100">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="py-4 px-4 font-semibold text-slate-900">Course Title</th>
              <th 
                className="py-4 px-4 font-semibold text-slate-900 cursor-pointer hover:bg-slate-100 transition-colors"
                onClick={() => handleSort('total_enrollments')}
              >
                <div className="flex items-center gap-1">Enrollments <SortIcon column="total_enrollments" /></div>
              </th>
              <th 
                className="py-4 px-4 font-semibold text-slate-900 cursor-pointer hover:bg-slate-100 transition-colors"
                onClick={() => handleSort('completion_rate')}
              >
                <div className="flex items-center gap-1">Completion <SortIcon column="completion_rate" /></div>
              </th>
              <th 
                className="py-4 px-4 font-semibold text-slate-900 cursor-pointer hover:bg-slate-100 transition-colors"
                onClick={() => handleSort('average_assessment_score')}
              >
                <div className="flex items-center gap-1">Avg Score <SortIcon column="average_assessment_score" /></div>
              </th>
              <th 
                className="py-4 px-4 font-semibold text-slate-900 cursor-pointer hover:bg-slate-100 transition-colors"
                onClick={() => handleSort('total_certificates_issued')}
              >
                <div className="flex items-center gap-1">Certificates <SortIcon column="total_certificates_issued" /></div>
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedCourses.map((course, index) => (
              <tr key={index} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                <td className="py-4 px-4">
                  <div className="flex flex-col">
                    <span className="text-slate-900 font-medium">{course.course_title || 'Untitled Course'}</span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-slate-400 font-mono">{course.course_id}</span>
                      <Link 
                        href={`/admin/courses/${course.course_id}`}
                        className="text-[10px] text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4 text-slate-600">{course.total_enrollments.toLocaleString()}</td>
                <td className="py-4 px-4 text-slate-600">
                  <div className="flex items-center gap-2">
                    <div className="w-16 bg-slate-100 rounded-full h-1.5">
                      <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${course.completion_rate}%` }} />
                    </div>
                    {course.completion_rate}%
                  </div>
                </td>
                <td className="py-4 px-4 text-slate-600">
                  <Badge variant="outline" className="font-normal bg-emerald-50 text-emerald-700 border-emerald-100">
                    {course.average_assessment_score}%
                  </Badge>
                </td>
                <td className="py-4 px-4 text-slate-600">{course.total_certificates_issued.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

function DreyfusSection({
  distribution,
  advancementTrend,
  isLoading,
}: {
  distribution?: any[];
  advancementTrend?: any[];
  isLoading: boolean;
}) {
  if (isLoading) {
    return <SkeletonCard />;
  }

  // If no data, show empty state
  if (!distribution || distribution.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 flex flex-col items-center justify-center text-slate-500 min-h-[300px] border-dashed border-2">
          <TrendingUp className="w-12 h-12 text-slate-200 mb-3" />
          <p className="font-semibold">No Dreyfus distribution data</p>
          <p className="text-sm text-slate-400">User stage data will appear as they progress</p>
        </Card>
        <Card className="p-6 flex flex-col items-center justify-center text-slate-500 min-h-[300px] border-dashed border-2">
          <Activity className="w-12 h-12 text-slate-200 mb-3" />
          <p className="font-semibold">No advancement trends available</p>
          <p className="text-sm text-slate-400">Trends will be calculated daily</p>
        </Card>
      </div>
    )
  }

  // Use real advancement data
  const chartData = advancementTrend?.map(item => ({
    name: format(new Date(item.period_date), 'MMM d'),
    advancements: item.advancements,
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-6">User Distribution by Stage</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="user_count"
                  nameKey="stage_name"
                >
                  {distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 self-center">
            {distribution.map((stage, index) => (
              <div key={index} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-slate-600 capitalize">{stage.stage_name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400">({stage.user_count})</span>
                  <span className="font-bold text-slate-900">{stage.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-slate-900">Stage Advancements (30d)</h3>
          <Badge className="bg-blue-50 text-blue-700 border-blue-100">+12% this month</Badge>
        </div>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 10 }}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 10 }}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Area 
                type="monotone" 
                dataKey="advancements" 
                stroke="#3b82f6" 
                fillOpacity={0.1}
                fill="#3b82f6" 
                strokeWidth={2} 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 flex justify-center">
          <Link href="/admin/analytics/dreyfus">
            <Button variant="outline" size="sm" className="gap-2">
              View Detailed Dreyfus Analytics <TrendingUp className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

function AssessmentSection({ metrics, isLoading }: { metrics?: any; isLoading: boolean }) {
  if (isLoading) {
    return <SkeletonCard />;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <Card className="p-6">
        <p className="text-sm text-slate-600 mb-2">Platform Avg Score</p>
        <p className="text-3xl font-bold text-slate-900">{metrics?.platform_average_score || 0}%</p>
      </Card>
      <Card className="p-6">
        <p className="text-sm text-slate-600 mb-2">Pass Rate</p>
        <p className="text-3xl font-bold text-slate-900">{metrics?.pass_rate || 0}%</p>
      </Card>
      <Card className="p-6">
        <p className="text-sm text-slate-600 mb-2">Retry Rate</p>
        <p className="text-3xl font-bold text-slate-900">{metrics?.retry_rate || 0}%</p>
      </Card>
      <Card className="p-6">
        <p className="text-sm text-slate-600 mb-2">Total Assessments</p>
        <p className="text-3xl font-bold text-slate-900">{metrics?.total_assessments || 0}</p>
      </Card>
    </div>
  );
}

function SystemHealthSection({ health, isLoading }: { health?: any; isLoading: boolean }) {
  if (isLoading) {
    return <SkeletonCard />;
  }

  const getStatus = (value: number, thresholds: { good: number; warning: number }) => {
    if (value <= thresholds.good) return 'good';
    if (value <= thresholds.warning) return 'warning';
    return 'critical';
  };

  const errorStatus = getStatus(health?.error_rate || 0, { good: 0.5, warning: 2 });
  const loadStatus = getStatus(health?.average_page_load_time_ms || 0, { good: 1500, warning: 3000 });
  const apiStatus = getStatus(health?.api_response_time_ms || 0, { good: 200, warning: 500 });
  const storageStatus = getStatus(health?.storage_percentage || 0, { good: 70, warning: 85 });

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold text-slate-900 mb-6">System Health Indicators</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <HealthIndicator
          label="Error Rate"
          value={`${health?.error_rate || 0}%`}
          status={errorStatus}
        />
        <HealthIndicator
          label="Page Load Time"
          value={`${health?.average_page_load_time_ms || 0}ms`}
          status={loadStatus}
        />
        <HealthIndicator
          label="API Response"
          value={`${health?.api_response_time_ms || 0}ms`}
          status={apiStatus}
        />
        <HealthIndicator
          label="Storage Usage"
          value={`${health?.storage_percentage || 0}%`}
          status={storageStatus}
        />
      </div>
    </Card>
  );
}

function HealthIndicator({
  label,
  value,
  status,
}: {
  label: string;
  value: string;
  status: 'good' | 'warning' | 'critical';
}) {
  const statusConfig = {
    good: { color: 'text-green-600', bg: 'bg-green-50', badge: 'Good', icon: CheckCircle2 },
    warning: { color: 'text-amber-600', bg: 'bg-amber-50', badge: 'Warning', icon: AlertTriangle },
    critical: { color: 'text-red-600', bg: 'bg-red-50', badge: 'Critical', icon: AlertOctagon },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className={`p-4 rounded-xl border border-transparent transition-all hover:shadow-md ${config.bg}`}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
        <Icon className={cn("w-4 h-4", config.color)} />
      </div>
      <p className={`text-2xl font-bold ${config.color} mb-3`}>{value}</p>
      <div className="flex items-center gap-1.5">
        <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", config.color.replace('text', 'bg'))} />
        <span className={cn("text-[10px] font-bold uppercase", config.color)}>{config.badge}</span>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return <Card className="p-6"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></Card>;
}

function CertificateIssuanceSection({ 
  analytics, 
  trends, 
  courses, 
  isLoading 
}: { 
  analytics: any; 
  trends?: any[]; 
  courses?: any[]; 
  isLoading: boolean 
}) {
  if (isLoading) {
    return <SkeletonCard />;
  }

  const chartData = trends?.map(item => ({
    name: format(new Date(item.period_month), 'MMM yy'),
    count: item.certificates_issued,
  }));

  const topCoursesByCert = courses?.slice(0, 5).sort((a, b) => b.total_certificates_issued - a.total_certificates_issued) || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="p-6 col-span-1 lg:col-span-2">
        <div className="flex items-center justify-between mb-6">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-slate-900">Certificate Issuance Trends</h3>
            <p className="text-sm text-slate-500">Total: {analytics?.total_certificates_issued || 0}</p>
          </div>
          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-100 font-normal">
            Last 12 Months
          </Badge>
        </div>
        <div className="h-64 w-full relative">
          {(!chartData || chartData.length === 0) ? (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-50/50 rounded-lg border-2 border-dashed border-slate-200">
              <div className="text-center">
                <Award className="w-12 h-12 text-slate-200 mx-auto mb-2" />
                <p className="text-slate-500 font-medium">No certificate trends yet</p>
                <p className="text-slate-400 text-sm">Monthly data will appear here</p>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} name="Certificates" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      <Card className="p-6 col-span-1">
        <h3 className="text-lg font-semibold text-slate-900 mb-6">Top Courses by Certificates</h3>
        <div className="space-y-4">
          {topCoursesByCert.map((course, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex flex-col max-w-[70%]">
                <span className="text-sm font-medium text-slate-900 truncate">{course.course_title}</span>
                <span className="text-[10px] text-slate-400">ID: {course.course_id.slice(0, 8)}...</span>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-sm font-bold text-slate-900">{course.total_certificates_issued}</span>
                <span className="text-[10px] text-slate-400">Issued</span>
              </div>
            </div>
          ))}
          {topCoursesByCert.length === 0 && (
            <p className="text-sm text-slate-500 text-center py-8">No certificate data yet</p>
          )}
        </div>
      </Card>
    </div>
  );
}

