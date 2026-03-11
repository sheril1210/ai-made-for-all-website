import React, { useState, useMemo } from 'react';
import { useParentLinkedChildren, useParentChildSummary } from '@/hooks/analytics/useParentAnalytics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Download, ExternalLink, GraduationCap, Award, BookOpen, Clock, ArrowRight, CheckCircle, MessageSquare, BarChart3 } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ParentChildQAActivity } from './ParentChildQAActivity';

interface ParentChildAnalyticsDashboardProps {
  parentId: string;
  initialChildId?: string;
}

/**
 * Parent Child Progress Dashboard
 *
 * Displays REAL child learning analytics:
 * - Child selector for multiple children
 * - Overview metrics (courses, certificates, Dreyfus stage)
 * - Recent activity timeline (real-time aggregates & certificates)
 * - Course progress visualization with actual titles
 * - Certificates earned (real records)
 * - Parent guidance tips
 */
export function ParentChildAnalyticsDashboard({ parentId, initialChildId }: ParentChildAnalyticsDashboardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultTab = searchParams.get('tab') || 'overview';

  const { data: linkedChildren, isLoading: childrenLoading } = useParentLinkedChildren(parentId);
  const [selectedChildId, setSelectedChildId] = useState<string>(initialChildId || '');
  const [activeTab, setActiveTab] = useState<string>(defaultTab);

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

  const isLoading = childrenLoading || analyticsLoading;

  // No children linked
  if (!childrenLoading && (!linkedChildren || linkedChildren.length === 0)) {
    return (
      <div className="p-6 md:p-8">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">My Children's Progress</h1>
          <div className="text-4xl mt-8">👨‍👩‍👧‍👦</div>
          <p className="text-gray-600">No children linked to your account</p>
          <p className="text-sm text-gray-500">
            Link your child's account to monitor their learning journey.
          </p>
          <Button className="mt-6" onClick={() => router.push('/dashboard/parent')}>
            Link Child Account
          </Button>
        </div>
      </div>
    );
  }

  const metrics = useMemo(() => {
    if (!data) {
      return {
        totalCoursesEnrolled: 0,
        totalCoursesCompleted: 0,
        totalCertificates: 0,
        currentDreyfusStage: 'Novice',
        lastActivityTime: 'Never',
      };
    }

    const { aggregates, progression, certificates } = data;

    // Find latest activity across all courses
    const latestTimestamp = aggregates.length > 0
      ? Math.max(...aggregates.map(a => new Date(a.last_activity_at).getTime()))
      : null;

    return {
      totalCoursesEnrolled: aggregates.length,
      totalCoursesCompleted: aggregates.filter((a) => a.current_progress_percentage === 100).length,
      totalCertificates: certificates.length,
      currentDreyfusStage: progression?.current_stage || 'Novice',
      lastActivityTime: latestTimestamp ? formatRelativeTime(new Date(latestTimestamp)) : 'Never',
    };
  }, [data]);

  // Derive recent activity from aggregates and certificates
  const recentActivities = useMemo(() => {
    if (!data) return [];

    const activities: { date: Date; type: string; title: string; detail?: string }[] = [];

    // Add course progress updates
    data.aggregates.forEach(agg => {
      activities.push({
        date: new Date(agg.last_activity_at),
        type: 'course',
        title: agg.courses?.title || 'Unknown Course',
        detail: `Progress: ${agg.current_progress_percentage}% (${agg.modules_completed} modules completed)`
      });
    });

    // Add certificate issuances
    data.certificates.forEach(cert => {
      activities.push({
        date: new Date(cert.issued_date),
        type: 'certificate',
        title: cert.course_title,
        detail: 'Earned Certificate'
      });
    });

    // Sort by date descending and take top 5
    return activities
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 5);
  }, [data]);

  const parentGuidanceTips = [
    {
      icon: '🎉',
      message: `Celebrate Your Child's Achievement!`,
      description: metrics.totalCertificates > 0
        ? `Your child has earned ${metrics.totalCertificates} certificate(s). Recognition boosts motivation and reinforces learning.`
        : 'Encourage your child to complete their first course and earn a certificate!',
    },
    {
      icon: '✅',
      message: `Keeping Consistent`,
      description: metrics.lastActivityTime !== 'Never'
        ? `Recent activity shows they were active ${metrics.lastActivityTime}. Consistency is key to mastering new AI skills.`
        : 'It looks like there hasn\'t been much activity lately. Maybe a quick learning session together would help?',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Title & Select Child */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            {isLoading ? 'Learning Journey' : `${data?.childName}'s Journey`}
          </h1>
          <p className="text-slate-500 font-medium">Monitor progress and celebrate achievements</p>
        </div>

        {/* Child Selector */}
        {(linkedChildren?.length || 0) > 1 && (
          <div className="flex items-center gap-3 bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
            <Select value={selectedChildId} onValueChange={setSelectedChildId}>
              <SelectTrigger className="w-48 border-none shadow-none font-bold text-slate-700 h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                {linkedChildren?.map((child) => (
                  <SelectItem key={child.id} value={child.id} className="font-bold">
                    {child.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={(v) => {
        setActiveTab(v);
        // Optional: Update URL without refresh
        const url = new URL(window.location.href);
        url.searchParams.set('tab', v);
        window.history.pushState({}, '', url);
      }} className="space-y-8">
        <TabsList className="bg-white p-1 rounded-2xl border border-slate-200 shadow-sm h-14">
          <TabsTrigger value="overview" className="rounded-xl px-8 font-black text-sm uppercase tracking-widest data-[state=active]:bg-slate-900 data-[state=active]:text-white h-12">
            <BarChart3 className="w-4 h-4 mr-2" /> Overview
          </TabsTrigger>
          <TabsTrigger value="qa" className="rounded-xl px-8 font-black text-sm uppercase tracking-widest data-[state=active]:bg-slate-900 data-[state=active]:text-white h-12">
            <MessageSquare className="w-4 h-4 mr-2" /> Q&A Activity
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8 animate-in fade-in duration-500">
          {/* Overview Metrics */}
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-28 rounded-2xl" />
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
                  <div className="h-2 bg-indigo-500 w-full" />
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <BookOpen className="w-4 h-4" /> Courses
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black text-slate-900">{metrics.totalCoursesEnrolled}</div>
                    <p className="text-xs text-slate-400 font-bold mt-1">{metrics.totalCoursesCompleted} Completed</p>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
                  <div className="h-2 bg-green-500 w-full" />
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" /> Completed
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black text-green-600">{metrics.totalCoursesCompleted}</div>
                    <p className="text-xs text-slate-400 font-bold mt-1">Courses finished</p>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
                  <div className="h-2 bg-blue-500 w-full" />
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <GraduationCap className="w-4 h-4" /> Certificates
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black text-blue-600">{metrics.totalCertificates}</div>
                    <p className="text-xs text-slate-400 font-bold mt-1">Earned so far</p>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
                  <div className="h-2 bg-amber-500 w-full" />
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Award className="w-4 h-4" /> Current Stage
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🌱</span>
                      <div className="text-xl font-black text-slate-900 capitalize">{metrics.currentDreyfusStage}</div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="flex items-center gap-2 text-sm font-bold text-slate-400">
                <Clock className="w-4 h-4" /> Last Activity: {metrics.lastActivityTime}
              </div>
            </>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Activity */}
            <Card className="border-none shadow-xl shadow-slate-200/50">
              <CardHeader>
                <CardTitle className="text-xl font-black text-slate-900">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}
                  </div>
                ) : recentActivities.length > 0 ? (
                  <div className="space-y-6">
                    {recentActivities.map((activity, idx) => (
                      <div key={idx} className="flex gap-4 group">
                        <div className="flex flex-col items-center">
                          <div className={`w-3 h-3 rounded-full mt-2 ${activity.type === 'certificate' ? 'bg-blue-600 shadow-lg shadow-blue-200' : 'bg-indigo-600'}`} />
                          {idx !== recentActivities.length - 1 && <div className="w-0.5 h-full bg-slate-100 mt-2" />}
                        </div>
                        <div className="pb-4">
                          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-1">{formatRelativeTime(activity.date)}</p>
                          <h4 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{activity.title}</h4>
                          <p className="text-sm text-slate-500 font-medium mt-1">{activity.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-4xl mb-4">💤</div>
                    <p className="text-slate-400 font-bold">No recent learning activity.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Course Progress */}
            <Card className="border-none shadow-xl shadow-slate-200/50">
              <CardHeader>
                <CardTitle className="text-xl font-black text-slate-900">Current Courses</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-6">
                    {[1, 2].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
                  </div>
                ) : data && data.aggregates.length > 0 ? (
                  <div className="space-y-8">
                    {data.aggregates.slice(0, 4).map((course, idx) => (
                      <div key={idx} className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="font-bold text-slate-900">{course.courses?.title || 'Unknown Course'}</h4>
                          <span className="text-xs font-black bg-slate-50 text-slate-400 px-2 py-1 rounded-lg">{course.current_progress_percentage}%</span>
                        </div>
                        <Progress value={course.current_progress_percentage} className="h-3 bg-slate-100" />
                        <div className="flex justify-between text-xs text-slate-400 font-bold">
                          <span>{course.modules_completed} Modules completed</span>
                          <span className="text-indigo-600 hover:underline cursor-pointer">Details</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-4xl mb-4">📖</div>
                    <p className="text-slate-400 font-bold">No courses started yet.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Certificates */}
          <Card className="border-none shadow-xl shadow-slate-200/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-xl font-black text-slate-900">Earned Certificates</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                className="text-indigo-600 font-bold"
                onClick={() => router.push(`/parent/children/${selectedChildId}/certificates`)}
              >
                View Gallery <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2].map(i => <Skeleton key={i} className="h-48 rounded-2xl" />)}
                </div>
              ) : data && data.certificates.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {data.certificates.map((cert, idx) => (
                    <div key={idx} className="group border border-slate-100 rounded-2xl p-6 bg-slate-50/50 hover:bg-white hover:shadow-xl hover:shadow-indigo-100 transition-all duration-300">
                      <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <GraduationCap className="text-indigo-600 w-6 h-6" />
                      </div>
                      <h4 className="font-black text-slate-900 mb-1 leading-tight">{cert.course_title}</h4>
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-4">Earned {new Date(cert.issued_date).toLocaleDateString()}</p>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 rounded-xl border-slate-200 font-bold hover:bg-white hover:text-indigo-600"
                          onClick={() => {
                            const url = cert.verification_url;
                            if (url.startsWith('http')) {
                              try {
                                const urlObj = new URL(url);
                                if (urlObj.hostname === 'ai-made-for-all.com' || urlObj.hostname === 'www.ai-made-for-all.com') {
                                  window.open(urlObj.pathname, '_blank');
                                  return;
                                }
                              } catch (e) {
                                // fallback
                              }
                            }
                            window.open(url, '_blank');
                          }}
                        >
                          <ExternalLink className="w-4 h-4 mr-2" /> Verify
                        </Button>
                        {cert.pdf_url && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 rounded-xl border-slate-200 font-bold hover:bg-white hover:text-green-600"
                            onClick={() => window.open(cert.pdf_url!, '_blank')}
                          >
                            <Download className="w-4 h-4 mr-2" /> PDF
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                  <GraduationCap className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                  <h4 className="text-slate-400 font-black">No certificates earned yet</h4>
                  <p className="text-slate-500 font-medium text-sm mt-1">Keep learning to unlock official certificates!</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Parent Guidance Tips */}
          <Card className="border-none bg-indigo-600 shadow-xl shadow-indigo-200 text-white mt-8">
            <CardHeader>
              <CardTitle className="text-xl font-black">Supportive Parenting Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {parentGuidanceTips.map((tip, idx) => (
                <div key={idx} className="flex gap-4 bg-indigo-500/50 p-4 rounded-xl backdrop-blur-sm">
                  <span className="text-3xl flex-shrink-0">{tip.icon}</span>
                  <div>
                    <p className="font-black text-lg">{tip.message}</p>
                    <p className="text-indigo-100 font-medium mt-1">{tip.description}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="qa" className="animate-in slide-in-from-bottom-2 duration-500">
          <ParentChildQAActivity
            parentId={parentId}
            childId={selectedChildId}
            childName={data?.childName || 'Student'}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}
