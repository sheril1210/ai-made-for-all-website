'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/auth';
import {
  useAdminPlatformAnalytics,
  useAdminCourseAnalytics,
  useAdminUserGrowthTrends,
  useAdminEngagementMetrics,
  useAdminDreyfusDistribution,
  useAdminAssessmentMetrics,
  useAdminSystemHealth,
} from '@/hooks/analytics/useAdminAnalytics';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Shield, Users, TrendingUp, Award, AlertCircle, FileText, BarChart3, Activity, Server, Download, Loader2, Clock as ClockIcon } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useModerationAnalytics } from '@/hooks/analytics/useModerationAnalytics';
import Link from 'next/link';

type DateRange = '7' | '30' | '90' | '365';

export function AdminDashboard() {
  const { user } = useAuth();
  const [dateRange, setDateRange] = useState<DateRange>('30');

  const {
    data: analytics,
    isLoading: analyticsLoading,
    error: analyticsError,
  } = useAdminPlatformAnalytics();

  const {
    data: courseAnalytics,
    isLoading: courseLoading,
  } = useAdminCourseAnalytics();

  const {
    data: growthTrends,
    isLoading: growthLoading,
  } = useAdminUserGrowthTrends(parseInt(dateRange));

  const {
    data: engagement,
    isLoading: engagementLoading,
  } = useAdminEngagementMetrics();

  const {
    data: dreyfusDistribution,
    isLoading: dreyfusLoading,
  } = useAdminDreyfusDistribution();

  const {
    data: assessments,
    isLoading: assessmentLoading,
  } = useAdminAssessmentMetrics();

  const {
    data: moderationAnalytics,
    isLoading: moderationLoading,
  } = useModerationAnalytics();

  const {
    data: systemHealth,
    isLoading: healthLoading,
  } = useAdminSystemHealth();

  if (analyticsLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (analyticsError) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-700">Failed to load admin dashboard</p>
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
          <p className="text-slate-600">Monitor platform health, user engagement, and KPIs</p>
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
          </select>
          <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Section 1: Key Metrics Overview */}
      <KeyMetricsOverview analytics={analytics!} pendingModeration={pendingModerationCount} />

      {/* Section 2: User Growth Trends */}
      <UserGrowthSection growthTrends={growthTrends} isLoading={growthLoading} />

      {/* Section 3: Engagement Metrics */}
      <EngagementSection engagement={engagement} isLoading={engagementLoading} />

      {/* Section 4: Top Courses */}
      <TopCoursesSection courses={courseAnalytics} isLoading={courseLoading} />

      {/* Section 5: Dreyfus Progression */}
      <DreyfusSection distribution={dreyfusDistribution} isLoading={dreyfusLoading} />

      {/* Section 6: Assessment Performance */}
      <AssessmentSection metrics={assessments} isLoading={assessmentLoading} />

      {/* Section 7: System Health */}
      <SystemHealthSection health={systemHealth} isLoading={healthLoading} />
    </div>
  );
}

function KeyMetricsOverview({ analytics, pendingModeration }: { analytics: any; pendingModeration: number }) {
  return (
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
}: {
  growthTrends?: any[];
  isLoading: boolean;
}) {
  if (isLoading) {
    return <SkeletonCard />;
  }

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold text-slate-900 mb-6">User Growth Trends</h2>
      <div className="h-64 bg-slate-100 rounded flex items-center justify-center text-slate-500">
        [User Growth Chart - Requires Recharts Integration]
      </div>
      {growthTrends && growthTrends.length > 0 && (
        <div className="mt-4 text-sm text-slate-600">
          Showing data from {growthTrends.length} periods
        </div>
      )}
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

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="p-6">
        <h3 className="text-sm font-medium text-slate-600 mb-4">Daily Active Users</h3>
        <p className="text-3xl font-bold text-slate-900">{engagement?.daily_active_users || 0}</p>
        <div className="h-32 bg-slate-100 rounded mt-4 flex items-center justify-center text-slate-500 text-sm">
          [DAU Chart]
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-sm font-medium text-slate-600 mb-4">Avg Session Duration</h3>
        <p className="text-3xl font-bold text-slate-900">
          {engagement?.average_session_duration_minutes || 0}m
        </p>
        <div className="h-32 bg-slate-100 rounded mt-4 flex items-center justify-center text-slate-500 text-sm">
          [Duration Chart]
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-sm font-medium text-slate-600 mb-4">Peak Activity Hour</h3>
        <p className="text-3xl font-bold text-slate-900">{engagement?.peak_activity_hour || 0}:00</p>
        <div className="h-32 bg-slate-100 rounded mt-4 flex items-center justify-center text-slate-500 text-sm">
          [Activity Heatmap]
        </div>
      </Card>
    </div>
  );
}

function TopCoursesSection({ courses, isLoading }: { courses?: any[]; isLoading: boolean }) {
  if (isLoading) {
    return <SkeletonCard />;
  }

  if (!courses || courses.length === 0) {
    return <Card className="p-6"><p className="text-slate-600">No course data available</p></Card>;
  }

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold text-slate-900 mb-4">Top Courses</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-left py-3 px-4 font-semibold text-slate-900">Course Title</th>
              <th className="text-right py-3 px-4 font-semibold text-slate-900">Enrollments</th>
              <th className="text-right py-3 px-4 font-semibold text-slate-900">Completion</th>
              <th className="text-right py-3 px-4 font-semibold text-slate-900">Avg Score</th>
              <th className="text-right py-3 px-4 font-semibold text-slate-900">Certificates</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((course, index) => (
              <tr key={index} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="py-3 px-4 text-slate-900">{course.course_id}</td>
                <td className="text-right py-3 px-4 text-slate-600">{course.total_enrollments}</td>
                <td className="text-right py-3 px-4 text-slate-600">{course.completion_rate}%</td>
                <td className="text-right py-3 px-4 text-slate-600">{course.average_assessment_score}%</td>
                <td className="text-right py-3 px-4 text-slate-600">{course.total_certificates_issued}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

function DreyfusSection({
  distribution,
  isLoading,
}: {
  distribution?: any[];
  isLoading: boolean;
}) {
  if (isLoading) {
    return <SkeletonCard />;
  }

  // If no data, show empty state
  if (!distribution || distribution.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 flex items-center justify-center text-slate-500">
          No progression data available
        </Card>
        <Card className="p-6 flex items-center justify-center text-slate-500">
          No stage data available
        </Card>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">User Distribution by Stage</h3>
        <div className="h-64 w-full">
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
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Stage Distribution</h3>
        <div className="space-y-3">
          {distribution?.map((stage, index) => (
            <div key={index}>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-slate-900">{stage.stage_name}</span>
                <span className="text-sm text-slate-600">{stage.percentage}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div
                  className="h-2 rounded-full"
                  style={{ width: `${stage.percentage}%`, backgroundColor: COLORS[index % COLORS.length] }}
                />
              </div>
            </div>
          ))}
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
    good: { color: 'text-green-600', bg: 'bg-green-50', badge: 'Good' },
    warning: { color: 'text-amber-600', bg: 'bg-amber-50', badge: 'Warning' },
    critical: { color: 'text-red-600', bg: 'bg-red-50', badge: 'Critical' },
  };

  const config = statusConfig[status];

  return (
    <div className={`p-4 rounded-lg ${config.bg}`}>
      <p className="text-xs font-medium text-slate-600 mb-2">{label}</p>
      <p className={`text-2xl font-bold ${config.color} mb-2`}>{value}</p>
      <Badge className={config.color}>{config.badge}</Badge>
    </div>
  );
}

function SkeletonCard() {
  return <Card className="p-6"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></Card>;
}

