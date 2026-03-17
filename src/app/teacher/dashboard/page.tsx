'use client'

/**
 * Teacher Dashboard Overview with Class Widgets
 * Epic 8: Teacher Resources & Class Management
 * Story 8.9: Teacher Dashboard Overview with Class Widgets
 */

// Prevent static generation - requires auth context
export const dynamic = 'force-dynamic'

import { useAuth } from '@/contexts/auth'
import { Navbar } from '@/components/layout/Navbar'
import Link from 'next/link'
import { 
  ArrowRight, 
  BookOpen, 
  Users, 
  AlertCircle, 
  MessageSquare, 
  TrendingUp, 
  Clock, 
  GraduationCap, 
  LayoutDashboard,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Plus,
  Award
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { useQuery } from '@tanstack/react-query'
import {
  getTeacherDashboardStats,
  getClassCardsForTeacher,
  getRecentStudentActivity,
  getLessonPlanRecommendations,
} from '@/lib/actions/teacher-dashboard'
import { formatDistanceToNow } from 'date-fns'

export default function TeacherDashboardPage() {
  const { user } = useAuth()

  // React Query for dashboard data
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['teacher-stats', user?.id],
    queryFn: () => getTeacherDashboardStats(user!.id),
    enabled: !!user?.id,
    refetchInterval: 60000,
  })

  const { data: classCards, isLoading: classesLoading } = useQuery({
    queryKey: ['teacher-classes', user?.id],
    queryFn: () => getClassCardsForTeacher(user!.id),
    enabled: !!user?.id,
    refetchInterval: 60000,
  })

  const { data: activityData, isLoading: activityLoading } = useQuery({
    queryKey: ['teacher-activity', user?.id],
    queryFn: () => getRecentStudentActivity(user!.id, 10),
    enabled: !!user?.id,
    refetchInterval: 60000,
  })

  const { data: recommendationData, isLoading: recommendationsLoading } = useQuery({
    queryKey: ['teacher-recommendations', user?.id],
    queryFn: () => getLessonPlanRecommendations(user!.id),
    enabled: !!user?.id,
    refetchInterval: 60000,
  })

  const isLoading = statsLoading || classesLoading || activityLoading || recommendationsLoading

  return (
    <div className="min-h-screen bg-slate-50/50">
      <Navbar />
      
      <main className="container mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-700">
        {/* Header Section */}
        <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200">
                <LayoutDashboard className="w-6 h-6 text-white" />
              </div>
              Teacher Dashboard
            </h1>
            <p className="text-slate-500 font-medium mt-2">
              Welcome back, {user?.user_metadata?.full_name?.split(' ')[0] || 'Teacher'}! Here&apos;s what&apos;s happening in your classes.
            </p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <Button className="flex-1 md:flex-none bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-100 font-bold rounded-xl h-11" asChild>
              <Link href="/teacher/classes">
                <Plus className="mr-2 h-5 w-5" /> Create Class
              </Link>
            </Button>
          </div>
        </section>

        {/* Quick Stats Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            title="Total Classes" 
            value={stats?.data?.total_classes} 
            icon={<TrendingUp className="w-5 h-5 text-indigo-600" />}
            isLoading={statsLoading}
            variant="indigo"
          />
          <StatCard 
            title="Total Students" 
            value={stats?.data?.total_students} 
            icon={<Users className="w-5 h-5 text-emerald-600" />}
            isLoading={statsLoading}
            variant="emerald"
          />
          <StatCard 
            title="Pending Grading" 
            value={stats?.data?.pending_grading} 
            icon={<AlertCircle className="w-5 h-5 text-orange-600" />}
            isLoading={statsLoading}
            variant="orange"
            href="/teacher/grading-queue"
          />
          <StatCard 
            title="Q&A Moderation" 
            value={stats?.data?.qa_pending_moderation} 
            icon={<MessageSquare className="w-5 h-5 text-amber-600" />}
            isLoading={statsLoading}
            variant="amber"
            href="/teacher/moderation"
          />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content Area (2/3) */}
          <div className="lg:col-span-2 space-y-8">
            {/* My Classes Overview */}
            <section className="space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                    <Users className="w-6 h-6 text-indigo-600" />
                    My Classes
                  </h2>
                  <p className="text-slate-500 text-sm font-medium">Monitor student progress and performance</p>
                </div>
                <Button variant="ghost" className="text-indigo-600 font-bold hover:bg-indigo-50" asChild>
                  <Link href="/teacher/classes">
                    View All Classes <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>

              {classesLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[1, 2].map(i => <Skeleton key={i} className="h-48 rounded-3xl" />)}
                </div>
              ) : classCards?.data?.length === 0 ? (
                <Card className="border-2 border-dashed border-slate-200 bg-slate-50/50 rounded-3xl py-12 text-center">
                  <CardContent className="space-y-4">
                    <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto border border-slate-100">
                      <Users className="w-8 h-8 text-slate-400" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-bold text-lg text-slate-900">No classes created yet</h3>
                      <p className="text-slate-500 max-w-xs mx-auto">Create your first class to start tracking student progress and sharing lessons.</p>
                    </div>
                    <Button className="bg-indigo-600 hover:bg-indigo-700 font-bold rounded-xl" asChild>
                      <Link href="/teacher/classes">Get Started</Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {classCards?.data?.map((classCard) => (
                    <ClassCardWidget key={classCard.id} classCard={classCard} />
                  ))}
                </div>
              )}
            </section>

            {/* Recent Student Activity */}
            <section className="space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                    <Clock className="w-6 h-6 text-indigo-600" />
                    Recent Activity
                  </h2>
                  <p className="text-slate-500 text-sm font-medium">Keep track of student milestones and submissions</p>
                </div>
                <Button variant="ghost" className="text-indigo-600 font-bold hover:bg-indigo-50" asChild>
                  <Link href="/teacher/analytics">
                    View Full Log <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <Card className="rounded-3xl border-none shadow-sm overflow-hidden bg-white">
                <CardContent className="p-0">
                  {activityLoading ? (
                    <div className="p-8 space-y-4">
                      {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 rounded-2xl" />)}
                    </div>
                  ) : activityData?.data?.length === 0 ? (
                    <div className="p-12 text-center text-slate-400 font-medium italic">
                      No activity recorded in the last 7 days
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {activityData?.data?.map((activity) => (
                        <ActivityItem key={activity.id} activity={activity} />
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>
          </div>

          {/* Sidebar Area (1/3) */}
          <div className="space-y-8">
            {/* Quick Actions */}
            <section className="space-y-4">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Plus className="w-6 h-6 text-indigo-600" />
                Quick Actions
              </h2>
              <div className="grid grid-cols-1 gap-3">
                <QuickActionButton 
                  href="/teacher/grading-queue"
                  label="Grade Assessments"
                  icon={<AlertCircle className="w-5 h-5" />}
                  variant="orange"
                />
                <QuickActionButton 
                  href="/teacher/moderation"
                  label="Moderate Q&A"
                  icon={<MessageSquare className="w-5 h-5" />}
                  variant="amber"
                />
                <QuickActionButton 
                  href="/teacher/analytics"
                  label="Class Analytics"
                  icon={<TrendingUp className="w-5 h-5" />}
                  variant="indigo"
                />
                <QuickActionButton 
                  href="/teacher/lesson-plans"
                  label="Browse Lessons"
                  icon={<BookOpen className="w-5 h-5" />}
                  variant="emerald"
                />
                <QuickActionButton 
                  href="/teacher/classes"
                  label="Share New Course"
                  icon={<ExternalLink className="w-5 h-5" />}
                  variant="rose"
                />
              </div>
            </section>

            {/* Lesson Plan Recommendations */}
            <section className="space-y-4">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <GraduationCap className="w-6 h-6 text-indigo-600" />
                For You
              </h2>
              <p className="text-slate-500 text-sm font-medium italic leading-relaxed">
                {recommendationData?.contextMessage || "Loading recommendations..."}
              </p>

              <div className="space-y-4">
                {recommendationsLoading ? (
                  [1, 2].map(i => <Skeleton key={i} className="h-32 rounded-3xl" />)
                ) : recommendationData?.data?.map((lesson) => (
                  <RecommendationCard key={lesson.id} lesson={lesson} />
                ))}
              </div>
              
              <Button variant="outline" className="w-full h-11 border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-white hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm" asChild>
                <Link href="/teacher/lesson-plans">
                  Explore Library <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </section>
          </div>
        </div>
      </main>

      <footer className="mt-20 py-12 border-t border-slate-100 bg-white">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">AI Made For All &copy; 2026</p>
        </div>
      </footer>
    </div>
  )
}

function StatCard({ 
  title, 
  value, 
  icon, 
  isLoading, 
  variant = 'indigo',
  href
}: { 
  title: string
  value?: number
  icon: React.ReactNode
  isLoading: boolean
  variant?: 'indigo' | 'emerald' | 'orange' | 'amber' | 'rose'
  href?: string
}) {
  const container = (
    <Card className={`relative overflow-hidden group border-none shadow-sm transition-all duration-300 ${href ? 'hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-50 cursor-pointer' : ''}`}>
      <div className={`absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 opacity-[0.03] transition-transform duration-700 group-hover:scale-150`}>
        {icon}
      </div>
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-2xl bg-${variant}-50 group-hover:bg-${variant}-100 transition-colors shadow-sm`}>
            {icon}
          </div>
          <div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{title}</p>
            {isLoading ? (
              <Skeleton className="h-8 w-16 mt-1" />
            ) : (
              <h3 className="text-3xl font-black text-slate-900 tracking-tight mt-1">{value || 0}</h3>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )

  if (href) return <Link href={href}>{container}</Link>
  return container
}

function ClassCardWidget({ classCard }: { classCard: any }) {
  const isAtRisk = classCard.students_at_risk > 0

  return (
    <Card className="group relative overflow-hidden bg-white border-2 border-transparent hover:border-indigo-100 rounded-[2rem] shadow-sm hover:shadow-xl transition-all duration-500">
      <div className={`absolute top-0 left-0 w-2 h-full ${isAtRisk ? 'bg-orange-500/20' : 'bg-indigo-500/20'} group-hover:w-3 transition-all`} />
      
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <h3 className="text-xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{classCard.class_name}</h3>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-slate-100 text-slate-600 font-bold px-2 py-0 h-5 rounded-md flex items-center gap-1">
                <Users className="w-3 h-3" />
                {classCard.student_count} Students
              </Badge>
            </div>
          </div>
          {isAtRisk && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 rounded-2xl border border-orange-100 animate-pulse">
              <AlertTriangle className="w-4 h-4 text-orange-600" />
              <span className="text-[10px] font-black text-orange-600 uppercase tracking-widest">{classCard.students_at_risk} At Risk</span>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6 pt-2">
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm">
            <span className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">Avg Class Progress</span>
            <span className="font-black text-slate-900">{classCard.average_progress}%</span>
          </div>
          <Progress value={classCard.average_progress} className="h-3 rounded-full bg-slate-100" />
        </div>

        <div className="flex gap-3">
          <Button className="flex-1 bg-white hover:bg-indigo-50 border-2 border-indigo-100 text-indigo-600 font-black rounded-2xl h-11 shadow-sm transition-all" asChild>
            <Link href={`/teacher/classes/${classCard.id}`}>
              View Class
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="h-11 w-11 rounded-2xl hover:bg-indigo-50 text-indigo-400 hover:text-indigo-600" asChild>
            <Link href={`/teacher/classes/${classCard.id}/analytics`}>
              <TrendingUp className="h-5 w-5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function ActivityItem({ activity }: { activity: any }) {
  const getIcon = () => {
    switch (activity.activity_type) {
      case 'course_completed': return <CheckCircle2 className="w-5 h-5 text-emerald-500" />
      case 'assessment_passed': return <TrendingUp className="w-5 h-5 text-indigo-500" />
      case 'certificate_earned': return <Award className="w-5 h-5 text-amber-500" />
      default: return <Clock className="w-5 h-5 text-slate-400" />
    }
  }

  const getBgColor = () => {
    switch (activity.activity_type) {
      case 'course_completed': return 'bg-emerald-50'
      case 'assessment_passed': return 'bg-indigo-50'
      case 'certificate_earned': return 'bg-amber-50'
      default: return 'bg-slate-50'
    }
  }

  return (
    <div className="p-4 flex items-start gap-4 hover:bg-slate-50/50 transition-colors group">
      <div className={`p-2.5 rounded-2xl ${getBgColor()} shadow-sm transition-transform group-hover:scale-90`}>
        {getIcon()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-slate-900 leading-snug">
          <span className="hover:text-indigo-600 cursor-pointer">{activity.student_name}</span>
          <span className="text-slate-500 font-medium ml-1">{activity.activity_description}</span>
        </p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <Clock className="w-2.5 h-2.5" />
            {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
          </span>
          {activity.course_title && (
            <>
              <span className="text-slate-200">|</span>
              <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">{activity.course_title}</span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function RecommendationCard({ lesson }: { lesson: any }) {
  return (
    <Card className="hover:shadow-md hover:border-indigo-100 transition-all cursor-pointer group rounded-2xl bg-slate-50/30 overflow-hidden border-slate-100" onClick={() => window.location.href = `/teacher/lesson-plans/${lesson.id}`}>
      <CardContent className="p-4 space-y-3">
        <h4 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-all leading-tight">{lesson.title}</h4>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="bg-white text-[9px] font-black uppercase tracking-tighter border-slate-200 px-1.5 h-5">{lesson.dreyfus_stage}</Badge>
          {lesson.duration_minutes && (
            <Badge variant="secondary" className="bg-white text-[9px] font-black uppercase tracking-tighter text-indigo-500 px-1.5 h-5 flex items-center gap-1">
              <Clock className="w-2.5 h-2.5" />
              {lesson.duration_minutes}m
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function QuickActionButton({ href, label, icon, variant }: { href: string, label: string, icon: React.ReactNode, variant: string }) {
  const colors: any = {
    indigo: 'from-indigo-500 to-indigo-600 shadow-indigo-100 text-white',
    emerald: 'from-emerald-500 to-emerald-600 shadow-emerald-100 text-white',
    orange: 'bg-white text-orange-600 border-2 border-orange-100 hover:bg-orange-50',
    amber: 'bg-white text-amber-600 border-2 border-amber-100 hover:bg-amber-50',
    rose: 'bg-white text-rose-500 border-2 border-rose-100 hover:bg-rose-50'
  }

  const isGradient = ['indigo', 'emerald'].includes(variant)

  return (
    <Button 
      className={`w-full justify-start h-12 rounded-2xl font-black transition-all hover:shadow-lg ${isGradient ? 'bg-gradient-to-br shadow-md hover:-translate-y-0.5' : ''} ${colors[variant]}`}
      asChild
    >
      <Link href={href} className="flex items-center gap-3">
        <span className={`${!isGradient ? `p-1.5 bg-slate-50 rounded-lg group-hover:bg-white` : ''}`}>{icon}</span>
        {label}
        <ArrowRight className="ml-auto h-4 w-4 opacity-30" />
      </Link>
    </Button>
  )
}
