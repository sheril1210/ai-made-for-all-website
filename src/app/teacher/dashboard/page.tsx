'use client'

/**
 * Teacher Dashboard Overview with Premium UI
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
  Award,
  Sparkles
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

  return (
    <div className="min-h-screen bg-[#F8FAFC] selection:bg-indigo-100 relative overflow-hidden">
      {/* Dynamic Background Mesh */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-br from-indigo-600/5 to-emerald-600/5 -z-10 opacity-70" />
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-200/20 rounded-full blur-3xl -z-10" />
      <div className="absolute top-1/2 -left-24 w-96 h-96 bg-emerald-100/20 rounded-full blur-3xl -z-10" />

      <Navbar />
      
      <main className="container mx-auto px-4 py-8 md:py-12 space-y-12 relative">
        {/* Hero Section */}
        <section className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/5 to-emerald-600/5 rounded-[2.5rem] -m-4 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 relative">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-full border border-indigo-100/50 animate-in slide-in-from-left duration-500">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">Teacher Workspace</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight leading-[1.1]">
                Teacher <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-emerald-600">Dashboard</span>
              </h1>
              <p className="text-slate-500 text-lg font-medium max-w-xl leading-relaxed">
                Welcome back, <span className="text-indigo-600 font-bold">{user?.user_metadata?.full_name?.split(' ')[0] || 'Teacher'}</span>! Your students are making great progress today.
              </p>
            </div>
            <div className="flex gap-4 w-full md:w-auto mt-4 md:mt-0">
              <Button className="flex-1 md:flex-none h-14 bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xl shadow-indigo-200 hover:shadow-indigo-300 transition-all duration-300 hover:-translate-y-1 font-bold rounded-2xl px-8 text-lg" asChild>
                <Link href="/teacher/classes">
                  <Plus className="mr-2 h-6 w-6" /> Create Class
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* High-Impact Insight Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="Active Classes" 
            value={stats?.data?.total_classes} 
            icon={<LayoutDashboard className="w-6 h-6 border-indigo-600" />}
            isLoading={statsLoading}
            variant="indigo"
            description="Across current semester"
          />
          <StatCard 
            title="Enrolled Students" 
            value={stats?.data?.total_students} 
            icon={<Users className="w-6 h-6" />}
            isLoading={statsLoading}
            variant="emerald"
            description="Total unique students"
          />
          <StatCard 
            title="Pending Actions" 
            value={stats?.data?.pending_grading} 
            icon={<AlertCircle className="w-6 h-6" />}
            isLoading={statsLoading}
            variant="orange"
            href="/teacher/grading-queue"
            description="Submissions needing review"
          />
          <StatCard 
            title="Community Q&A" 
            value={stats?.data?.qa_pending_moderation} 
            icon={<MessageSquare className="w-6 h-6" />}
            isLoading={statsLoading}
            variant="amber"
            href="/teacher/moderation"
            description="Pending moderation"
          />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Analytics Area (Column 1-8) */}
          <div className="lg:col-span-8 space-y-12">
            
            {/* My Classes Grid */}
            <section className="space-y-6">
              <div className="flex justify-between items-end px-2">
                <div className="space-y-1">
                  <h2 className="text-3xl font-black text-slate-900 flex items-center gap-3">
                    <Users className="w-8 h-8 text-indigo-600" />
                    My Classes
                  </h2>
                  <p className="text-slate-400 font-medium">Real-time performance tracking for your groups</p>
                </div>
                <Button variant="ghost" className="text-indigo-600 font-black hover:bg-indigo-50 rounded-2xl h-12 px-6 group" asChild>
                  <Link href="/teacher/classes">
                    See All <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              </div>

              {classesLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {[1, 2].map(i => <Skeleton key={i} className="h-64 rounded-[2.5rem] bg-indigo-50/50" />)}
                </div>
              ) : classCards?.data?.length === 0 ? (
                <Card className="border-2 border-dashed border-indigo-100 bg-white/40 backdrop-blur-xl rounded-[3rem] py-16 text-center shadow-sm relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-indigo-50/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                  <CardContent className="space-y-6 relative">
                    <div className="w-48 h-48 mx-auto relative mb-4">
                       <Users className="w-full h-full text-indigo-100/50" />
                       <div className="absolute inset-0 flex items-center justify-center">
                          <Plus className="w-12 h-12 text-indigo-400 animate-pulse" />
                       </div>
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-black text-slate-900 font-outfit">Start Your First Class</h3>
                      <p className="text-slate-500 max-w-sm mx-auto font-medium">Create a digital learning hub to track student progress, share lessons, and manage assignments effectively.</p>
                    </div>
                    <Button className="bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-200 h-14 px-10 rounded-[1.5rem] font-bold text-lg transition-all hover:scale-105" asChild>
                      <Link href="/teacher/classes">Launch First Class</Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {classCards?.data?.map((classCard: any) => (
                    <ClassCardWidget key={classCard.id} classCard={classCard} />
                  ))}
                </div>
              )}
            </section>

            {/* Student Pulse (Recent Activity) */}
            <section className="space-y-6">
              <div className="flex justify-between items-end px-2">
                <div className="space-y-1">
                  <h2 className="text-3xl font-black text-slate-900 flex items-center gap-3">
                    <TrendingUp className="w-8 h-8 text-indigo-600" />
                    Student Pulse
                  </h2>
                  <p className="text-slate-400 font-medium">Latest milestones and learning achievements</p>
                </div>
                <Button variant="ghost" className="text-indigo-600 font-black hover:bg-indigo-50 rounded-2xl h-12 px-6 group" asChild>
                  <Link href="/teacher/analytics">
                    Full Feed <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              </div>

              <Card className="rounded-[2.5rem] border-none shadow-xl shadow-slate-200/50 overflow-hidden bg-white/60 backdrop-blur-xl">
                <CardContent className="p-0">
                  {activityLoading ? (
                    <div className="p-8 space-y-6">
                      {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 rounded-3xl" />)}
                    </div>
                  ) : activityData?.data?.length === 0 ? (
                    <div className="p-20 text-center space-y-4">
                      <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto border border-slate-100 italic font-black text-slate-200 text-3xl">Zzz</div>
                      <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Waiting for student submissions...</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {activityData?.data?.map((activity: any) => (
                        <ActivityItem key={activity.id} activity={activity} />
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>
          </div>

          {/* Sidebar Area (Column 9-12) */}
          <div className="lg:col-span-4 space-y-12">
            {/* Command Center (Quick Actions) */}
            <section className="space-y-6">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3 px-2">
                <Button size="icon" className="h-10 w-10 bg-indigo-600 rounded-xl pointer-events-none">
                   <Plus className="w-5 h-5 text-white" />
                </Button>
                Command Center
              </h2>
              <div className="grid grid-cols-1 gap-4">
                <QuickActionItem 
                  href="/teacher/grading-queue"
                  label="Grade Queue"
                  description="Review student submissions"
                  icon={<AlertCircle className="w-6 h-6 font-bold" />}
                  variant="orange"
                />
                <QuickActionItem 
                  href="/teacher/moderation"
                  label="Community Q&A"
                  description="Moderate discussions"
                  icon={<MessageSquare className="w-6 h-6 font-bold" />}
                  variant="amber"
                />
                <QuickActionItem 
                  href="/teacher/analytics"
                  label="Growth Analytics"
                  description="View class metrics"
                  icon={<TrendingUp className="w-6 h-6 font-bold" />}
                  variant="indigo"
                />
                <QuickActionItem 
                  href="/teacher/lesson-plans"
                  label="Library"
                  description="Browse lesson archives"
                  icon={<BookOpen className="w-6 h-6 font-bold" />}
                  variant="emerald"
                />
              </div>
            </section>

            {/* Smart Library (Recommendations) */}
            <section className="space-y-6">
              <Card className="rounded-[2rem] bg-slate-900 border-none relative overflow-hidden group shadow-2xl shadow-indigo-100">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-1000" />
                 <CardContent className="p-8 space-y-6">
                    <div className="space-y-2">
                      <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full border border-white/5">
                        <GraduationCap className="w-3 h-3 text-indigo-300" />
                        <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Recommended Resources</span>
                      </div>
                      <h2 className="text-2xl font-black text-white leading-tight">Smart <span className="text-indigo-400">Library</span></h2>
                      <p className="text-slate-400 text-sm font-medium leading-relaxed italic">
                        {recommendationData?.contextMessage || "Curating content based on student focus..."}
                      </p>
                    </div>

                    <div className="space-y-4">
                      {recommendationsLoading ? (
                        [1, 2].map(i => <Skeleton key={i} className="h-28 rounded-3xl bg-white/5 border-none" />)
                      ) : recommendationData?.data?.map((lesson: any) => (
                        <RecommendationCard key={lesson.id} lesson={lesson} />
                      ))}
                    </div>
                    
                    <Button variant="outline" className="w-full h-12 bg-white/5 hover:bg-white/10 border-white/10 text-white font-bold rounded-2xl hover:border-indigo-400/50 transition-all group" asChild>
                      <Link href="/teacher/lesson-plans">
                        Explore Full Library <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </Button>
                 </CardContent>
              </Card>
            </section>
          </div>
        </div>
      </main>

      <footer className="mt-24 py-16 bg-white border-t border-slate-100">
        <div className="container mx-auto px-4 flex flex-col items-center gap-6">
          <div className="p-3 bg-indigo-50 rounded-2xl shadow-inner">
             <LayoutDashboard className="w-8 h-8 text-indigo-600" />
          </div>
          <p className="text-slate-400 text-sm font-black uppercase tracking-[0.3em]">AI Made For All &copy; 2026</p>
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
  href,
  description
}: { 
  title: string
  value?: number
  icon: React.ReactNode
  isLoading: boolean
  variant?: 'indigo' | 'emerald' | 'orange' | 'amber' | 'rose'
  href?: string
  description?: string
}) {
  const themes: Record<string, string> = {
    indigo: 'from-indigo-600 to-indigo-800 text-indigo-600 bg-indigo-50 border-indigo-100 shadow-indigo-100/50',
    emerald: 'from-emerald-600 to-emerald-800 text-emerald-600 bg-emerald-50 border-emerald-100 shadow-emerald-100/50',
    orange: 'from-orange-500 to-orange-700 text-orange-600 bg-orange-50 border-orange-100 shadow-orange-100/50',
    amber: 'from-amber-500 to-amber-700 text-amber-600 bg-amber-50 border-amber-100 shadow-amber-100/50',
    rose: 'from-rose-500 to-rose-700 text-rose-600 bg-rose-50 border-rose-100 shadow-rose-100/50',
  }

  const content = (
    <Card className={`group relative bg-white rounded-[2rem] border-none shadow-xl transition-all duration-500 hover:scale-[1.02] ${href ? 'cursor-pointer hover:shadow-2xl shadow-slate-200' : 'shadow-slate-100'}`}>
      <CardContent className="p-7 space-y-4">
        <div className="flex justify-between items-start">
          <div className={`p-4 rounded-2xl bg-white shadow-lg border border-slate-50 ${themes[variant].split(' ')[2]} group-hover:scale-110 transition-transform duration-500`}>
            {icon}
          </div>
          {href && (
            <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 transition-colors" />
          )}
        </div>
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{title}</p>
          {isLoading ? (
            <Skeleton className="h-10 w-24 rounded-lg" />
          ) : (
            <h3 className={`text-4xl font-black text-slate-900 tracking-tight transition-all duration-500`}>
              {value || 0}
            </h3>
          )}
          <p className="text-xs font-semibold text-slate-400 mt-2">{description || 'Total recorded'}</p>
        </div>
      </CardContent>
    </Card>
  )

  if (href) return <Link href={href}>{content}</Link>
  return content
}

function ClassCardWidget({ classCard }: { classCard: any }) {
  const isAtRisk = classCard.students_at_risk > 0

  return (
    <Card className="group relative overflow-hidden bg-white/70 backdrop-blur-md border-transparent rounded-[3rem] shadow-xl hover:shadow-2xl hover:shadow-indigo-100 transition-all duration-500">
      <div className={`absolute top-0 left-0 w-3 h-full ${isAtRisk ? 'bg-orange-500/10' : 'bg-indigo-500/10'} transition-all`} />
      
      <CardHeader className="pb-4 pt-10 px-8">
        <div className="flex justify-between items-start">
          <div className="space-y-4">
            <h3 className="text-3xl font-black text-slate-900 leading-tight group-hover:text-indigo-600 transition-colors">{classCard.class_name}</h3>
            <div className="flex items-center gap-3">
              <div className="flex -space-x-3 overflow-hidden">
                 {[1,2,3].map(i => (
                    <div key={i} className="inline-block h-8 w-8 rounded-full ring-4 ring-white bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                       <Users className="w-4 h-4" />
                    </div>
                 ))}
                 <div className="inline-block h-8 w-8 rounded-full ring-4 ring-white bg-indigo-50 flex items-center justify-center text-[10px] font-black text-indigo-600">
                    +{Math.max(0, classCard.student_count - 3)}
                 </div>
              </div>
              <Badge variant="secondary" className="bg-indigo-50 text-indigo-600 font-black px-3 py-1 rounded-xl border border-indigo-100">
                {classCard.student_count} Students
              </Badge>
            </div>
          </div>
          {isAtRisk ? (
            <div className="flex items-center gap-2 px-4 py-2 bg-orange-50 rounded-2xl border border-orange-100 animate-pulse">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              <span className="text-xs font-black text-orange-600 uppercase tracking-widest">{classCard.students_at_risk} At Risk</span>
            </div>
          ) : (
            <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100">
               <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-8 pt-4 pb-10 px-8">
        <div className="space-y-3">
          <div className="flex justify-between items-end text-sm">
            <span className="font-bold text-slate-400 uppercase tracking-widest text-[11px]">Class Mastery</span>
            <span className="font-black text-slate-900 text-lg">{classCard.average_progress}%</span>
          </div>
          <Progress value={classCard.average_progress} className="h-4 rounded-full bg-slate-100" />
        </div>

        <div className="flex gap-4">
          <Button className="flex-1 h-14 bg-slate-900 hover:bg-slate-800 text-white font-black rounded-2xl shadow-xl shadow-slate-200 transition-all hover:-translate-y-1" asChild>
            <Link href={`/teacher/classes/${classCard.id}`}>
              Manage Class
            </Link>
          </Button>
          <Button variant="outline" size="icon" className="h-14 w-14 rounded-2xl border-2 border-slate-100 hover:border-indigo-600 text-slate-400 hover:text-indigo-600 transition-all" asChild>
            <Link href={`/teacher/classes/${classCard.id}/analytics`}>
              <TrendingUp className="h-6 w-6" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function ActivityItem({ activity }: { activity: any }) {
  const icons = {
    course_completed: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50' },
    assessment_passed: { icon: TrendingUp, color: 'text-indigo-500', bg: 'bg-indigo-50' },
    certificate_earned: { icon: Award, color: 'text-amber-500', bg: 'bg-amber-50' }
  }

  const { icon: Icon, color, bg } = (icons as any)[activity.activity_type] || { icon: Clock, color: 'text-slate-400', bg: 'bg-slate-50' }

  return (
    <div className="p-6 flex items-start gap-5 hover:bg-slate-50/50 transition-all group relative">
      <div className={`p-4 rounded-2xl ${bg} shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <div className="flex-1 min-w-0 space-y-1">
        <div className="text-base font-bold text-slate-900 leading-tight">
          <span className="hover:text-indigo-600 transition-colors cursor-pointer">{activity.student_name}</span>
          <span className="text-slate-500 font-medium ml-2">{activity.activity_description}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 rounded-md">
            <Clock className="w-3 h-3 text-slate-400" />
            {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
          </span>
          {activity.course_title && (
            <Badge variant="outline" className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider border-indigo-100 px-2 leading-none py-1">
              {activity.course_title}
            </Badge>
          )}
        </div>
      </div>
    </div>
  )
}

function QuickActionItem({ href, label, description, icon, variant }: { href: string, label: string, description: string, icon: React.ReactNode, variant: string }) {
  const styles: Record<string, string> = {
    indigo: 'bg-indigo-600 text-white shadow-indigo-200 border-indigo-500',
    emerald: 'bg-white text-emerald-600 border-emerald-100 hover:bg-emerald-50',
    orange: 'bg-white text-orange-600 border-orange-100 hover:bg-orange-50',
    amber: 'bg-white text-amber-600 border-amber-100 hover:bg-amber-50'
  }

  return (
    <Link href={href}>
      <Card className={`group flex items-center gap-5 p-5 rounded-[1.5rem] border-2 transition-all duration-500 ${variant === 'indigo' ? styles.indigo : 'bg-white border-slate-50 hover:border-indigo-100 hover:-translate-y-1 shadow-sm hover:shadow-xl'}`}>
        <div className={`p-4 rounded-2xl ${variant === 'indigo' ? 'bg-indigo-500' : 'bg-slate-50 group-hover:bg-white'} transition-colors`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className={`text-lg font-black ${variant === 'indigo' ? 'text-white' : 'text-slate-900'} leading-none mb-1`}>{label}</h4>
          <p className={`text-xs ${variant === 'indigo' ? 'text-indigo-100' : 'text-slate-400'} font-semibold truncate`}>{description}</p>
        </div>
        <ArrowRight className={`w-5 h-5 ${variant === 'indigo' ? 'text-indigo-300' : 'text-slate-200'} group-hover:translate-x-1 transition-transform opacity-50`} />
      </Card>
    </Link>
  )
}

function RecommendationCard({ lesson }: { lesson: any }) {
  return (
    <div 
      className="group p-5 rounded-3xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer relative overflow-hidden" 
      onClick={() => window.location.href = `/teacher/lesson-plans/${lesson.id}`}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="space-y-4 relative">
        <h4 className="font-black text-white group-hover:text-indigo-300 transition-all leading-snug">{lesson.title}</h4>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="bg-white/5 text-white/50 text-[9px] font-black uppercase tracking-widest border-white/5 px-2 h-6">{lesson.dreyfus_stage}</Badge>
          {lesson.duration_minutes && (
            <Badge variant="secondary" className="bg-indigo-500/20 text-indigo-300 text-[9px] font-black uppercase tracking-widest px-2 h-6 flex items-center gap-1.5 border border-indigo-400/20">
              <Clock className="w-3 h-3" />
              {lesson.duration_minutes}m
            </Badge>
          )}
        </div>
      </div>
    </div>
  )
}
