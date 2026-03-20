import React, { useState, useMemo } from 'react';
import { useParentLinkedChildren, useParentChildSummary, useParentChildRecentActivity, useParentChildCourseModules } from '@/hooks/analytics/useParentAnalytics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Download, ExternalLink, GraduationCap, Award, BookOpen, Clock, ArrowRight, CheckCircle, MessageSquare, BarChart3, Info, AlertTriangle, PartyPopper, Lightbulb, PlayCircle, Trophy } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ParentChildQAActivity } from './ParentChildQAActivity';
import { CourseModuleProgress } from './CourseModuleProgress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { manualTriggerChildCertificateAction } from '@/lib/actions/certificates';
import { CertificateDetailModal } from '@/components/certificates/CertificateDetailModal';
import type { Certificate } from '@/types/dreyfus';
import { toast } from 'sonner';

interface ParentChildAnalyticsDashboardProps {
  parentId: string;
  initialChildId?: string;
}

/**
 * Parent Child Progress Dashboard (Story 9.3)
 *
 * Displays REAL child learning analytics:
 * - Child selector for multiple children
 * - Overview metrics (courses, certificates, Dreyfus stage)
 * - Recent activity timeline (7-day granular tracker)
 * - Course progress visualization with module drill-down
 * - Certificates earned (grid view with download)
 * - Parent guidance tips (dynamic insights)
 */
export function ParentChildAnalyticsDashboard({ parentId, initialChildId }: ParentChildAnalyticsDashboardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultTab = searchParams.get('tab') || 'overview';

  const { data: linkedChildren, isLoading: childrenLoading } = useParentLinkedChildren(parentId);
  const [selectedChildId, setSelectedChildId] = useState<string>(initialChildId || '');
  const [activeTab, setActiveTab] = useState<string>(defaultTab);
  const [drilldownCourseId, setDrilldownCourseId] = useState<string | null>(null);
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);

  const handleViewCertificate = (cert: any) => {
    if (cert.is_pending) return;
    setSelectedCertificate(cert as Certificate);
  };

  // Sync active tab with search params
  React.useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && (tab === 'overview' || tab === 'qa')) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  // Set first child as default or use initialChildId
  React.useEffect(() => {
    if (linkedChildren && linkedChildren.length > 0) {
      if (initialChildId && linkedChildren.some(c => c.id === initialChildId)) {
        setSelectedChildId(initialChildId);
      } else if (!selectedChildId) {
        setSelectedChildId(linkedChildren[0].id);
      }
    }
  }, [linkedChildren, initialChildId, selectedChildId]);

  const { data, isLoading: analyticsLoading } = useParentChildSummary(
    parentId,
    selectedChildId,
  );

  const { data: recentActivity, isLoading: activityLoading } = useParentChildRecentActivity(
    parentId,
    selectedChildId
  );

  const isLoading = childrenLoading || analyticsLoading;

  const metrics = useMemo(() => {
    if (!data) {
      return {
        totalCoursesEnrolled: 0,
        totalCoursesCompleted: 0,
        totalCertificates: 0,
        currentDreyfusStage: 'Novice',
        lastActivityTime: 'Never',
        isInactive: false,
        hasFailedAssessment: false,
      };
    }

    const { aggregates, progression, certificates } = data;

    // Find latest activity across all courses
    const latestTimestamp = aggregates.length > 0
      ? Math.max(...aggregates.map(a => new Date(a.last_activity_at).getTime()))
      : null;

    const isInactive = latestTimestamp ? (Date.now() - latestTimestamp) > (7 * 24 * 60 * 60 * 1000) : false;
    const hasFailedAssessment = recentActivity?.some(a => a.type === 'assessment_taken' && a.passed === false) || false;

    const totalCoursesCompleted = aggregates.filter((a) => a.current_progress_percentage === 100).length;
    const pendingCertificatesCount = aggregates.filter(a => a.current_progress_percentage === 100 && !certificates.some(c => c.course_id === a.course_id)).length;

    return {
      totalCoursesEnrolled: aggregates.length,
      totalCoursesCompleted,
      totalCertificates: certificates.length + pendingCertificatesCount,
      currentDreyfusStage: progression?.current_stage || 'Novice',
      lastActivityTime: latestTimestamp ? formatRelativeTime(new Date(latestTimestamp)) : 'Never',
      isInactive,
      hasFailedAssessment,
    };
  }, [data, recentActivity]);

  const parentGuidanceTips = useMemo(() => {
    const tips = [];
    const name = data?.childName || 'Your child';

    if (metrics.isInactive) {
      tips.push({
        icon: <Lightbulb className="w-6 h-6 text-amber-500" />,
        message: `Encourage ${name} to continue!`,
        description: `It's been over a week since ${name}'s last session. A gentle nudge might help them stay on track!`,
        variant: 'warning' as const
      });
    }

    if (metrics.hasFailedAssessment) {
      tips.push({
        icon: <Info className="w-6 h-6 text-blue-500" />,
        message: `${name} might need a review`,
        description: `${name} recently found an assessment challenging. Encouraging them to review the module material could boost their confidence before retrying.`,
        variant: 'info' as const
      });
    }

    if (metrics.totalCertificates > 0) {
      tips.push({
         icon: <Trophy className="w-6 h-6 text-emerald-500" />,
         message: `Celebrate Achievements!`,
         description: `${name} has earned ${metrics.totalCertificates} certificate(s). Recognition boosts motivation and reinforces a love for learning.`,
         variant: 'success' as const
      });
    }

    if (metrics.totalCoursesEnrolled > 0 && !metrics.isInactive) {
      tips.push({
        icon: <CheckCircle className="w-6 h-6 text-indigo-500" />,
        message: `${name} is doing great!`,
        description: `Consistent activity is showing. Keep supporting their curiosity and passion for AI.`,
        variant: 'success' as const
      });
    }

    return tips.slice(0, 2); // Show top 2 relevant tips
  }, [metrics, data]);

  // No children linked
  if (!childrenLoading && (!linkedChildren || linkedChildren.length === 0)) {
    return (
      <div className="p-6 md:p-12 max-w-4xl mx-auto">
        <div className="text-center space-y-8 bg-white p-12 rounded-[3rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
           <div className="text-7xl mb-6">👨‍👩‍👧‍👦</div>
           <div className="space-y-2">
             <h1 className="text-3xl font-black text-slate-900 tracking-tight">No children linked to your account</h1>
             <p className="text-slate-500 font-medium text-lg">
               Link your child's account to monitor their learning journey and celebrate their achievements.
             </p>
           </div>
           <Button
             size="lg"
             className="rounded-2xl h-14 px-8 font-black text-lg shadow-xl shadow-indigo-200 bg-indigo-600 hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95"
             onClick={() => router.push('/dashboard/parent')}
           >
             Link Child Account
           </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-8">
      {/* Page Title & Select Child */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-100 border-none px-3 py-1 font-black text-[10px] uppercase tracking-[0.2em] mb-2">
            Parent Dashboard
          </Badge>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            {isLoading ? 'Learning Journey' : `${data?.childName}'s Journey`}
          </h1>
          <p className="text-slate-500 font-medium text-lg">Monitor progress, celebrate big wins, and guide their AI adventure.</p>
        </div>

        {/* Child Selector - Visible if multiple children exist (AC Section 1) */}
        {linkedChildren && linkedChildren.length > 1 && (
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Switch Child</span>
            <div className="flex flex-wrap items-center gap-2 bg-slate-100/50 p-1.5 rounded-3xl border border-slate-200/60 backdrop-blur-sm shadow-sm">
              {linkedChildren.map((child) => (
                <button
                  key={child.id}
                  onClick={() => setSelectedChildId(child.id)}
                  className={`px-6 py-2.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all duration-300 ${
                    selectedChildId === child.id
                      ? 'bg-white text-slate-900 shadow-lg border-none scale-105'
                      : 'text-slate-400 hover:text-slate-600 hover:bg-white/50'
                  }`}
                >
                  {child.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={(v) => {
        setActiveTab(v);
        const url = new URL(window.location.href);
        url.searchParams.set('tab', v);
        window.history.pushState({}, '', url);
      }} className="space-y-10">
        <TabsList className="bg-white p-2 rounded-[2rem] border border-slate-200/60 shadow-xl shadow-slate-100/50 h-16 w-full md:w-auto">
          <TabsTrigger value="overview" className="rounded-2xl px-12 font-black text-xs uppercase tracking-[0.15em] data-[state=active]:bg-slate-900 data-[state=active]:text-white h-12 transition-all">
            <BarChart3 className="w-4 h-4 mr-2" /> Overview
          </TabsTrigger>
          <TabsTrigger value="qa" className="rounded-2xl px-12 font-black text-xs uppercase tracking-[0.15em] data-[state=active]:bg-slate-900 data-[state=active]:text-white h-12 transition-all">
            <MessageSquare className="w-4 h-4 mr-2" /> Discussions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          {/* Section 2: Overview Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard
              label="Enrolled"
              value={metrics.totalCoursesEnrolled}
              secondary={`${metrics.totalCoursesCompleted} Completed`}
              icon={<BookOpen className="w-6 h-6" />}
              color="indigo"
              loading={isLoading}
            />
            <MetricCard
              label="Completed"
              value={metrics.totalCoursesCompleted}
              secondary="Finalized courses"
              icon={<CheckCircle className="w-6 h-6" />}
              color="emerald"
              loading={isLoading}
            />
            <MetricCard
              label="Certificates"
              value={metrics.totalCertificates}
              secondary="Global recognition"
              icon={<GraduationCap className="w-6 h-6" />}
              color="blue"
              loading={isLoading}
            />
            <MetricCard
              label="Dreyfus Stage"
              value={metrics.currentDreyfusStage}
              secondary="Skill level"
              icon={<Trophy className="w-6 h-6" />}
              color="amber"
              loading={isLoading}
              isBadge
            />
          </div>

          <div className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm w-fit">
            <div className={`w-3 h-3 rounded-full ${metrics.isInactive ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
            <span className="text-sm font-bold text-slate-500">
              Last activity recorded <span className="text-slate-900 font-black">{metrics.lastActivityTime}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
            {/* Section 3: Recent Activity Summary (7-day timeline) */}
            <Card className="xl:col-span-1 border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] overflow-hidden bg-white">
              <CardHeader className="p-8 pb-4">
                <CardTitle className="text-2xl font-black text-slate-900 flex items-center justify-between">
                  Activity Timeline
                  <Badge variant="outline" className="rounded-full border-slate-100 text-slate-400 font-bold uppercase tracking-widest text-[10px]">Last 7 Days</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 pt-4">
                {activityLoading ? (
                  <div className="space-y-6">
                    {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-16 w-full rounded-2xl" />)}
                  </div>
                ) : recentActivity && recentActivity.length > 0 ? (
                  <div className="space-y-8 relative">
                    <div className="absolute left-[19px] top-2 bottom-6 w-0.5 bg-slate-100" />
                    {recentActivity.slice(0, 6).map((activity, idx) => (
                      <div key={idx} className="flex gap-6 relative group">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 z-10 transition-transform group-hover:scale-110 ${
                          getActivityColor(activity.type).bg
                        }`}>
                          {getActivityIcon(activity.type)}
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{formatRelativeTime(new Date(activity.date))}</p>
                          <h4 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight">{activity.title}</h4>
                          <div className="flex items-center gap-2">
                            {activity.type === 'assessment_taken' && (
                              <Badge className={`px-2 py-0.5 rounded-lg font-black text-[10px] border-none ${
                                activity.passed ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-700'
                              }`}>
                                {activity.score}% {activity.passed ? '✓' : '✗'}
                              </Badge>
                            )}
                            <p className="text-sm text-slate-500 font-medium">{activity.detail || getActivityLabel(activity.type)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16 bg-slate-50/50 rounded-3xl border border-dashed border-slate-200">
                    <div className="text-5xl mb-4">💤</div>
                    <p className="text-slate-400 font-bold">No activity in the last 7 days.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Section 4: Progress Visualization */}
            <Card className="xl:col-span-2 border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] overflow-hidden bg-white">
              <CardHeader className="p-8">
                <CardTitle className="text-2xl font-black text-slate-900">Course Progress</CardTitle>
                <CardDescription className="text-slate-500 font-medium">Tracking completion and engagement for each enrolled course.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-4">
                {isLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full rounded-[2rem]" />)}
                  </div>
                ) : data && data.aggregates.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {data.aggregates.map((course, idx) => (
                      <div key={idx} className="group p-6 rounded-[2rem] border border-slate-100 bg-slate-50/30 hover:bg-white hover:shadow-2xl hover:shadow-indigo-100/30 transition-all duration-300">
                        <div className="flex justify-between items-start mb-4">
                          <h4 className="font-black text-slate-900 text-lg leading-tight group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{course.courses?.title || 'Unknown Course'}</h4>
                          <span className={`text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-widest ${
                            course.current_progress_percentage === 100 ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-indigo-600 shadow-sm'
                          }`}>
                            {course.current_progress_percentage}%
                          </span>
                        </div>
                        <Progress value={course.current_progress_percentage} className={`h-3 rounded-full mb-6 ${
                          course.current_progress_percentage === 100 ? 'bg-emerald-100' : 'bg-slate-200/50'
                        }`}>
                          <div className={`h-full transition-all duration-500 ${
                            course.current_progress_percentage === 100 ? 'bg-emerald-500' : 'bg-indigo-600'
                          }`} />
                        </Progress>
                        <div className="flex items-center justify-between">
                           <div className="flex flex-col">
                             <span className="text-xs text-slate-400 font-black uppercase tracking-[0.1em]">{course.modules_completed} Modules completed</span>
                             {course.current_progress_percentage === 100 ? (
                               <Badge variant="success" className="w-fit mt-1 rounded-md text-[10px] h-5">Certificate Ready</Badge>
                             ) : (
                               <span className="text-[10px] text-slate-400 font-bold mt-1">Last accessed {formatRelativeTime(new Date(course.last_activity_at))}</span>
                             )}
                           </div>

                           <Dialog>
                             <DialogTrigger asChild>
                               <Button
                                 variant="outline"
                                 size="sm"
                                 className="rounded-xl border-2 border-slate-100 font-bold hover:bg-indigo-600 hover:text-white hover:border-indigo-600 text-indigo-600 px-4 transition-all"
                                 onClick={() => setDrilldownCourseId(course.course_id)}
                               >
                                 View Details
                               </Button>
                             </DialogTrigger>
                             <DialogContent className="max-w-2xl rounded-[3rem] p-10 gap-8">
                               <DialogHeader className="mb-4">
                                 <DialogTitle className="text-3xl font-black text-slate-900 leading-tight">
                                   Detailed Progress: {course.courses?.title}
                                 </DialogTitle>
                                 <DialogDescription className="text-slate-500 font-medium text-lg">
                                   Monitoring every step for {data.childName}.
                                 </DialogDescription>
                               </DialogHeader>
                               <div className="overflow-y-auto max-h-[60vh] pr-4 custom-scrollbar">
                                 <DrilldownContent
                                   parentId={parentId}
                                   childId={selectedChildId}
                                   courseId={course.course_id}
                                   childName={data.childName}
                                 />
                               </div>
                             </DialogContent>
                           </Dialog>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-slate-50/50 rounded-[3rem] border border-dashed border-slate-200">
                    <div className="text-6xl mb-6">📖</div>
                    <p className="text-slate-400 font-black text-xl">No courses started yet.</p>
                    <p className="text-slate-500 font-medium mt-2">The learning journey begins with the first module!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Section 5: Certificates Earned */}
          <section className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                  <GraduationCap className="w-6 h-6" />
                </div>
                Certificates Earned
              </h2>
              {data && data.certificates.length > 0 && (
                <Button
                  variant="ghost"
                  className="font-black text-indigo-600 uppercase tracking-widest text-xs h-12 px-6 rounded-2xl hover:bg-indigo-50"
                  onClick={() => router.push(`/parent/children/${selectedChildId}/certificates`)}
                >
                  Gallery <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-64 rounded-[3rem]" />)}
              </div>
            ) : (data && data.certificates.length > 0) || (data && data.aggregates.some(a => a.current_progress_percentage === 100)) ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {/* Real Certificates */}
                {data.certificates.map((cert) => (
                  <CertificateCard 
                    key={cert.id} 
                    cert={cert} 
                    childName={data.childName} 
                    childId={selectedChildId} 
                    onView={() => handleViewCertificate(cert)}
                  />
                ))}
                
                {/* Ghost Certificates (when course is 100% but record hasn't appeared yet) */}
                {data.aggregates
                  .filter(a => a.current_progress_percentage === 100 && !data.certificates.some(c => c.course_id === a.course_id))
                  .map((course, idx) => (
                    <CertificateCard 
                      key={`ghost-${idx}`} 
                      cert={{
                        id: `pending-${idx}`,
                        course_id: course.course_id,
                        course_title: course.courses?.title || 'Course Completion',
                        issued_date: course.updated_at || new Date().toISOString(),
                        is_pending: true
                      }} 
                      childName={data.childName} 
                      childId={selectedChildId}
                    />
                  ))
                }
              </div>
            ) : (
              <div className="text-center py-24 bg-white rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-100/50">
                <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border-2 border-dashed border-slate-200 opacity-60">
                  <Award className="w-12 h-12 text-slate-300" />
                </div>
                <h4 className="text-slate-400 font-black text-2xl">No certificates earned yet</h4>
                <p className="text-slate-500 font-medium text-lg mt-2 max-w-sm mx-auto">
                    Certificates will appear here once {data?.childName || 'your child'} completes a full course.
                </p>
              </div>
            )}
          </section>

          {/* Section 6: Parent Guidance Tips */}
          {parentGuidanceTips.length > 0 && (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
               {parentGuidanceTips.map((tip, idx) => (
                 <Alert
                   key={idx}
                   className={`rounded-[3rem] p-10 border-none relative overflow-hidden group shadow-2xl hover:-translate-y-2 transition-all duration-500 ${
                     tip.variant === 'warning' ? 'bg-amber-100/50 shadow-amber-100' :
                     tip.variant === 'success' ? 'bg-emerald-100/50 shadow-emerald-100' :
                     'bg-blue-100/50 shadow-blue-100'
                   }`}
                 >
                   <div className="flex gap-8 items-start relative z-10">
                     <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center flex-shrink-0 bg-white shadow-xl transition-all duration-500 group-hover:rotate-12 group-hover:scale-110`}>
                       {tip.icon}
                     </div>
                     <div className="space-y-2">
                       <AlertTitle className={`text-2xl font-black transition-colors ${
                         tip.variant === 'warning' ? 'text-amber-900' :
                         tip.variant === 'success' ? 'text-emerald-900' :
                         'text-blue-900'
                       }`}>
                         {tip.message}
                       </AlertTitle>
                       <AlertDescription className={`text-lg font-medium leading-relaxed opacity-90 ${
                         tip.variant === 'warning' ? 'text-amber-700' :
                         tip.variant === 'success' ? 'text-emerald-700' :
                         'text-blue-700'
                       }`}>
                         {tip.description}
                       </AlertDescription>
                     </div>
                   </div>
                 </Alert>
               ))}
             </div>
          )}
        </TabsContent>

        <TabsContent value="qa" className="animate-in slide-in-from-bottom-4 duration-700">
          <ParentChildQAActivity
            parentId={parentId}
            childId={selectedChildId}
            childName={data?.childName || 'Student'}
          />
        </TabsContent>
      </Tabs>

      {/* Certificate detail modal */}
      {selectedCertificate && (
        <CertificateDetailModal
          certificate={selectedCertificate}
          onClose={() => setSelectedCertificate(null)}
        />
      )}
    </div>
  );
}

// --- Subcomponents ---

function MetricCard({ label, value, secondary, icon, color, loading, isBadge }: any) {
  const colorMap: any = {
    indigo: 'from-indigo-500 to-indigo-600 text-indigo-100 shadow-indigo-200 bg-indigo-100/10',
    emerald: 'from-emerald-500 to-emerald-600 text-emerald-100 shadow-emerald-200 bg-emerald-100/10',
    blue: 'from-blue-500 to-blue-600 text-blue-100 shadow-blue-200 bg-blue-100/10',
    amber: 'from-amber-500 to-amber-600 text-amber-100 shadow-amber-200 bg-amber-100/10',
  };

  if (loading) return <Skeleton className="h-36 rounded-[2.5rem]" />;

  return (
    <Card className="border-none shadow-2xl shadow-slate-200/40 rounded-[2.5rem] overflow-hidden group hover:-translate-y-2 transition-all duration-500 bg-white">
      <div className={`h-2.5 w-full bg-gradient-to-r ${colorMap[color].split(' shadow')[0]}`} />
      <CardContent className="p-8">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-4 rounded-[1.25rem] transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 bg-slate-50 group-hover:bg-white group-hover:shadow-lg`}>
             {React.cloneElement(icon, { className: `w-6 h-6 ${color === 'indigo' ? 'text-indigo-600' : color === 'emerald' ? 'text-emerald-600' : color === 'blue' ? 'text-blue-600' : 'text-amber-600'}` })}
          </div>
        </div>
        <div className="flex items-baseline gap-2">
            <div className={`text-4xl font-black text-slate-900 tracking-tight transition-transform group-hover:scale-105 ${isBadge ? 'capitalize text-3xl' : ''}`}>{value}</div>
            {isBadge && <span className="text-2xl">🌱</span>}
        </div>
        <div className="flex flex-col mt-2">
           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-normal mb-0.5">{label}</span>
           <p className="text-sm text-slate-500 font-bold whitespace-nowrap">{secondary}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function CertificateCard({ cert, childName, childId, onView }: any) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleManualTrigger = async () => {
    if (!childId || !cert.course_id) return;
    
    setIsGenerating(true);
    try {
      const result = await manualTriggerChildCertificateAction(childId, cert.course_id);
      if (result.success) {
        toast.success('Certificate generated successfully!');
      } else {
        toast.error(result.error || 'Failed to generate certificate');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div 
      className={`group relative border-none rounded-[3rem] p-8 bg-white shadow-2xl shadow-slate-200/50 hover:shadow-indigo-200/50 hover:-translate-y-3 transition-all duration-700 overflow-hidden ring-1 ring-slate-100 ${!cert.is_pending ? 'cursor-pointer' : ''}`}
      onClick={() => !cert.is_pending && onView?.()}
    >
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-50/50 rounded-full -translate-y-12 translate-x-12 group-hover:scale-150 transition-transform duration-700" />

      <div className="relative z-10 h-full flex flex-col">
        <div className="w-16 h-16 bg-slate-50 rounded-[1.5rem] flex items-center justify-center mb-6 group-hover:rotate-12 group-hover:scale-110 transition-all duration-500 bg-white shadow-lg shadow-indigo-50">
          <Trophy className="text-indigo-600 w-8 h-8" />
        </div>

        <h4 className="font-black text-slate-900 text-xl mb-1 leading-tight uppercase tracking-tight line-clamp-2 min-h-[3.5rem] group-hover:text-indigo-600 transition-colors">
          {cert.course_title}
        </h4>
        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-8">
           Earned {new Date(cert.issued_date).toLocaleDateString()}
        </p>

        <div className="flex gap-2.5 mt-auto">
          {cert.is_pending ? (
            <div className="w-full space-y-3">
              <Button
                className="w-full rounded-2xl h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-indigo-100"
                onClick={handleManualTrigger}
                disabled={isGenerating}
              >
                {isGenerating ? (
                   <span className="flex items-center gap-2">
                     <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                     Generating...
                   </span>
                ) : (
                  <>
                    <GraduationCap className="w-4 h-4 mr-2" />
                    Generate Certificate
                  </>
                )}
              </Button>
              <div className="w-full p-2 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Awaiting record...</span>
              </div>
            </div>
          ) : (
            <>
              <Button
                variant="outline"
                className="flex-1 rounded-2xl h-12 border-2 border-slate-50 font-black text-xs uppercase tracking-widest hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all shadow-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onView?.();
                }}
              >
                <ExternalLink className="w-4 h-4 mr-2" /> View
              </Button>
              {cert.pdf_url && (
                <Button
                  className="w-12 h-12 rounded-2xl p-0 flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex-shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.open(cert.pdf_url, '_blank');
                  }}
                >
                  <Download className="w-5 h-5 text-white" />
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function DrilldownContent({ parentId, childId, courseId, childName }: any) {
  const { data: modules, isLoading, error } = useParentChildCourseModules(parentId, childId, courseId);

  if (isLoading) return <div className="space-y-4">{[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}</div>;
  if (error) return <div className="text-rose-500 font-bold p-6 bg-rose-50 rounded-2xl border border-rose-100">Failed to load module details.</div>;

  return <CourseModuleProgress modules={modules || []} childName={childName} />;
}

// --- Helpers ---

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'hr' : 'hrs'} ago`;
  if (diffDays < 7) return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getActivityIcon(type: string) {
  switch (type) {
    case 'module_completed': return <CheckCircle className="w-5 h-5 text-emerald-600" />;
    case 'course_accessed': return <PlayCircle className="w-5 h-5 text-indigo-600" />;
    case 'assessment_taken': return <GraduationCap className="w-5 h-5 text-amber-600" />;
    case 'certificate_earned': return <Trophy className="w-5 h-5 text-blue-600" />;
    default: return <Clock className="w-5 h-5 text-slate-400" />;
  }
}

function getActivityColor(type: string) {
    switch (type) {
      case 'module_completed': return { bg: 'bg-emerald-100', text: 'text-emerald-700' };
      case 'course_accessed': return { bg: 'bg-indigo-100', text: 'text-indigo-700' };
      case 'assessment_taken': return { bg: 'bg-amber-100', text: 'text-amber-700' };
      case 'certificate_earned': return { bg: 'bg-blue-100', text: 'text-blue-700' };
      default: return { bg: 'bg-slate-100', text: 'text-slate-700' };
    }
}

function getActivityLabel(type: string) {
  switch (type) {
    case 'module_completed': return 'Module Completed';
    case 'course_accessed': return 'Activity Recorded';
    case 'assessment_taken': return 'Assessment Attempt';
    case 'certificate_earned': return 'High Achievement';
    default: return 'Learning Session';
  }
}
