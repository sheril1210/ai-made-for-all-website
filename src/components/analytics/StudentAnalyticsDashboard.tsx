'use client';

import React from 'react';
import { useStudentAnalytics } from '@/hooks/analytics/useStudentAnalytics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import {
  BookOpen,
  CheckCircle,
  Award,
  Zap,
  TrendingUp,
  Clock,
  ChevronRight,
  FileText,
  Calendar,
  ArrowLeft
} from 'lucide-react';
import Link from 'next/link';

interface StudentAnalyticsDashboardProps {
  userId: string;
}

export function StudentAnalyticsDashboard({ userId }: StudentAnalyticsDashboardProps) {
  const { data, isLoading, error } = useStudentAnalytics(userId);

  if (isLoading) {
    return <StudentDashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="p-8 bg-red-50 border border-red-200 rounded-2xl text-red-800 text-center">
        <h2 className="text-xl font-bold mb-2">Oops! Something went wrong</h2>
        <p>{error.message}</p>
        <Button 
          variant="outline" 
          className="mt-4"
          onClick={() => window.location.reload()}
        >
          Try Again
        </Button>
      </div>
    );
  }

  if (!data || data.summary.totalCoursesEnrolled === 0) {
    return <EmptyState />;
  }

  const { summary, courseProgress, activityHistory, assessmentPerformance, recentActivity, dreyfus } = data;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <Link 
          href="/dashboard/student" 
          className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors font-semibold text-sm w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">My Learning Dashboard</h1>
          <p className="text-slate-500 mt-2 text-lg">Your progress toward AI mastery</p>
        </div>
      </div>

      {/* Section 1: Overview Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard 
          label="Courses Enrolled" 
          value={summary.totalCoursesEnrolled} 
          icon={<BookOpen className="w-5 h-5 text-blue-500" />}
        />
        <MetricCard 
          label="Courses Completed" 
          value={summary.totalCoursesCompleted} 
          icon={<CheckCircle className="w-5 h-5 text-green-500" />}
        />
        <MetricCard 
          label="Certificates" 
          value={summary.totalCertificates} 
          icon={<Award className="w-5 h-5 text-amber-500" />}
        />
        <MetricCard 
          label="Dreyfus Stage" 
          value={summary.currentStage} 
          icon={<Zap className="w-5 h-5 text-indigo-500" />}
          isBadge
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2/3 width) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Section 2: Progress Visualization */}
          <Card className="overflow-hidden border-none shadow-xl bg-white/50 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50/50">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                Progress Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-semibold">
                  <span>Course Completion</span>
                  <span>{Math.round((summary.totalCoursesCompleted / Math.max(1, summary.totalCoursesEnrolled)) * 100)}%</span>
                </div>
                <Progress 
                  value={(summary.totalCoursesCompleted / Math.max(1, summary.totalCoursesEnrolled)) * 100} 
                  className="h-3 bg-slate-100"
                />
                <p className="text-xs text-slate-500 font-medium">
                  {summary.totalCoursesCompleted} of {summary.totalCoursesEnrolled} courses completed
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Avg. Assessment Score</p>
                  <p className="text-2xl font-black text-slate-900">{summary.averageScore}%</p>
                </div>
                <div className="space-y-1 text-right">
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Total Learning Time</p>
                  <p className="text-2xl font-black text-slate-900">
                    {summary.totalLearningHours > 0 ? `${summary.totalLearningHours}h ` : ''}
                    {summary.totalLearningMinutes}m
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 3: Learning Activity Chart */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" />
                Learning Activity (Last 8 Weeks)
              </CardTitle>
              <CardDescription>
                {activityHistory.every(h => h.hours === 0) 
                  ? "No recent activity recorded. Start a lesson to see your progress here!" 
                  : "Stay consistent to master AI concepts effectively"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={activityHistory}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="week" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: '#64748b', fontSize: 12}}
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: '#64748b', fontSize: 12}}
                    />
                    <Tooltip 
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                      labelStyle={{fontWeight: 'bold', marginBottom: '4px'}}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="hours" 
                      stroke="#3b82f6" 
                      strokeWidth={4} 
                      dot={{r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff'}}
                      activeDot={{r: 8, strokeWidth: 0}}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Section 4: Assessment Performance */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                Assessment Performance
              </CardTitle>
              <CardDescription>Scores across your enrolled courses</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={assessmentPerformance}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="course" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: '#64748b', fontSize: 12}}
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: '#64748b', fontSize: 12}}
                      domain={[0, 100]}
                    />
                    <Tooltip 
                      cursor={{fill: '#f8fafc'}}
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                    />
                    <Bar dataKey="score" radius={[4, 4, 0, 0]} barSize={40}>
                      {assessmentPerformance.map((entry: any, index: number) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.status === 'passed' ? '#10b981' : (entry.status === 'failed' ? '#ef4444' : '#f59e0b')} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column (1/3 width) */}
        <div className="space-y-8">
          {/* Continue Learning CTA */}
          {courseProgress.length > 0 && (
            <Card className="border-none shadow-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white overflow-hidden">
              <CardContent className="p-6 space-y-4">
                {courseProgress[0].current_progress_percentage < 100 ? (
                  <>
                    <div className="space-y-1">
                      <p className="text-blue-100 text-sm font-bold uppercase tracking-wider">Ready to dive back in?</p>
                      <h3 className="text-2xl font-black truncate">{courseProgress[0].courses?.title || 'Your Course'}</h3>
                      <p className="text-blue-100/80 text-sm">{courseProgress[0].modules?.title || 'Continuing your journey'}</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span>Progress</span>
                        <span>{courseProgress[0].current_progress_percentage}%</span>
                      </div>
                      <Progress value={courseProgress[0].current_progress_percentage} className="h-1.5 bg-white/20" />
                    </div>
                    <Button asChild className="w-full bg-white text-blue-600 hover:bg-blue-50 font-bold py-6 group" variant="secondary">
                      <Link href={`/courses/${courseProgress[0].course_id}/learn`}>
                        Resume Learning
                        <ChevronRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="space-y-1">
                      <p className="text-blue-100 text-sm font-bold uppercase tracking-wider">Goal Reached!</p>
                      <h3 className="text-2xl font-black">All Caught Up</h3>
                      <p className="text-blue-100/80 text-sm">You've completed your latest course. Ready for a new challenge?</p>
                    </div>
                    <Button asChild className="w-full bg-white text-blue-600 hover:bg-blue-50 font-bold py-6 group" variant="secondary">
                      <Link href="/courses">
                        Explore New Courses
                        <ChevronRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Section 6: Dreyfus Progression Widget */}
          <Card className="border-none shadow-xl">
            <CardHeader className="pb-4">
              <CardTitle>Dreyfus Progression</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="text-4xl">🎯</div>
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase">Current Stage</p>
                  <p className="text-xl font-black text-slate-900">{dreyfus.currentStage}</p>
                </div>
              </div>

              {dreyfus.nextStage && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm font-bold">
                      <span className="text-slate-600">Progress to {dreyfus.nextStage}</span>
                      <span className="text-blue-600">{dreyfus.progressToNext}%</span>
                    </div>
                    <Progress value={dreyfus.progressToNext} className="h-2 bg-slate-100" />
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Requirements</p>
                    {dreyfus.requirements.map((req: any, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        {req.completed ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                        )}
                        <span className={req.completed ? 'text-slate-900' : 'text-slate-500'}>
                          {req.label} ({req.current}/{req.target})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Button asChild variant="outline" className="w-full border-2">
                <Link href="/my-learning/analytics/dreyfus">View Full Tracker</Link>
              </Button>
            </CardContent>
          </Card>

          {/* Section 5: Recent Activity Timeline */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {recentActivity.map((activity: any, i: number) => (
                  <div key={i} className="flex gap-4 group">
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-sm group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                        {getActivityIcon(activity.type)}
                      </div>
                      {i < recentActivity.length - 1 && <div className="w-0.5 grow bg-slate-100 my-1" />}
                    </div>
                    <div className="pb-2">
                      <p className="text-sm font-bold text-slate-900">{activity.title}</p>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {getRelativeTime(activity.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <Button asChild variant="ghost" className="w-full mt-4 text-blue-600 font-bold">
                <Link href="/my-learning/history">View Full History</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, icon, isBadge }: { label: string, value: string | number, icon: React.ReactNode, isBadge?: boolean }) {
  return (
    <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
      <CardContent className="p-4 flex flex-col items-center text-center space-y-2">
        <div className="p-2 bg-slate-50 rounded-xl">
          {icon}
        </div>
        <div className="space-y-0.5">
          <p className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-tight">{label}</p>
          {isBadge ? (
            <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 border-none font-bold">
              {value}
            </Badge>
          ) : (
            <p className="text-xl md:text-3xl font-black text-slate-900">{value}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function StudentDashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-12 w-64 bg-slate-200 rounded-lg" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => <div key={i} className="h-28 bg-slate-100 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="h-64 bg-slate-100 rounded-2xl" />
          <div className="h-[400px] bg-slate-100 rounded-2xl" />
        </div>
        <div className="space-y-8">
          <div className="h-48 bg-slate-100 rounded-2xl" />
          <div className="h-96 bg-slate-100 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center space-y-6 bg-white rounded-3xl border border-slate-100 shadow-xl">
      <div className="text-8xl">🎓</div>
      <div className="space-y-2">
        <h2 className="text-3xl font-black text-slate-900">Welcome to Your AI Journey!</h2>
        <p className="text-slate-500 max-w-md">You haven't enrolled in any courses yet. Start your journey today and track your progress here.</p>
      </div>
      <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700 px-8 py-6 font-bold text-lg rounded-2xl shadow-lg shadow-blue-200">
        <Link href="/courses">Browse AI Courses</Link>
      </Button>
    </div>
  );
}

function getActivityIcon(type: string) {
  switch (type) {
    case 'module': return '✓';
    case 'assessment': return '📝';
    case 'certificate': return '🎓';
    case 'course': return '📚';
    default: return '•';
  }
}

function getRelativeTime(timestamp: string) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) return 'Today';
  if (diffInDays === 1) return 'Yesterday';
  if (diffInDays < 7) return `${diffInDays} days ago`;
  if (diffInDays < 14) return '1 week ago';
  return `${Math.floor(diffInDays / 7)} weeks ago`;
}
