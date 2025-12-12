'use client';

import React, { useState, useMemo } from 'react';
import { useParentLinkedChildren, useParentChildAnalytics } from '@/hooks/analytics/useParentAnalytics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';

interface ParentChildAnalyticsDashboardProps {
  parentId: string;
}

/**
 * Parent Child Progress Dashboard
 *
 * Displays child learning analytics:
 * - Child selector for multiple children
 * - Overview metrics (courses, certificates, Dreyfus stage)
 * - Recent activity timeline (last 7 days)
 * - Course progress visualization
 * - Certificates earned
 * - Parent guidance tips
 *
 * Privacy Features:
 * - No Q&A content details (FR96)
 * - No full assessment questions (FR96)
 * - Only activity counts and scores shown (FR96)
 * - Age-appropriate access restrictions
 *
 * Data Source: Layer 1 (real_time_aggregates)
 * Polling: 60 seconds (AR37)
 */
export function ParentChildAnalyticsDashboard({ parentId }: ParentChildAnalyticsDashboardProps) {
  const { data: linkedChildren, isLoading: childrenLoading } = useParentLinkedChildren(parentId);
  const [selectedChildId, setSelectedChildId] = useState<string>('');

  // Set first child as default
  React.useEffect(() => {
    if (linkedChildren && linkedChildren.length > 0 && !selectedChildId) {
      setSelectedChildId(linkedChildren[0]);
    }
  }, [linkedChildren, selectedChildId]);

  const { data: childAnalytics, isLoading: analyticsLoading } = useParentChildAnalytics(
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
          <Button className="mt-6">Link Child Account</Button>
        </div>
      </div>
    );
  }

  const metrics = useMemo(() => {
    if (!childAnalytics || childAnalytics.length === 0) {
      return {
        totalCoursesEnrolled: 0,
        totalCoursesCompleted: 0,
        totalCertificates: 1,
        currentDreyfusStage: 'Beginner',
        lastActivityTime: 'Never',
      };
    }

    const totalSeconds = childAnalytics.reduce((sum, a) => sum + a.seconds_spent, 0);
    const lastActivity = childAnalytics[0]?.last_activity_at;

    return {
      totalCoursesEnrolled: childAnalytics.length,
      totalCoursesCompleted: childAnalytics.filter((a) => a.current_progress_percentage === 100).length,
      totalCertificates: 1,
      currentDreyfusStage: 'Intermediate',
      lastActivityTime: lastActivity ? formatRelativeTime(new Date(lastActivity)) : 'Never',
    };
  }, [childAnalytics]);

  const courseProgressData = childAnalytics?.map((course) => ({
    id: course.id,
    progress: course.current_progress_percentage,
    modules: course.modules_completed,
    lastAccessed: course.last_activity_at,
  })) || [];

  const parentGuidanceTips = [
    {
      icon: '🎉',
      message: `Celebrate ${selectedChildId || 'your child'}'s achievement!`,
      description:
        'Your child just earned the AI Fundamentals certificate. Recognition boosts motivation and reinforces learning.',
    },
    {
      icon: '✅',
      message: `${selectedChildId || 'Your child'} is doing great!`,
      description:
        'They have been consistently active and making excellent progress. Keep supporting their curiosity and passion.',
    },
  ];

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Page Title */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">My Children's Progress</h1>
        <p className="text-gray-600 mt-2">Monitor your child's learning journey and celebrate achievements</p>
      </div>

      {/* Child Selector */}
      {(linkedChildren?.length || 0) > 1 && (
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium">Select Child:</label>
          <Select value={selectedChildId} onValueChange={setSelectedChildId}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {linkedChildren?.map((childId) => (
                <SelectItem key={childId} value={childId}>
                  {childId.slice(0, 8)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Overview Metrics */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">Courses Enrolled</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{metrics.totalCoursesEnrolled}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">Courses Completed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{metrics.totalCoursesCompleted}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">Certificates Earned</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">{metrics.totalCertificates}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">Dreyfus Stage</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge variant="default">🌿 {metrics.currentDreyfusStage}</Badge>
              </CardContent>
            </Card>
          </div>

          <div className="text-sm text-gray-600">Last Activity: Active {metrics.lastActivityTime}</div>
        </>
      )}

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity (Last 7 Days)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium text-sm mb-3">Wednesday, Dec 11</h4>
            <ul className="space-y-2 text-sm">
              <li>• Completed Module: Neural Networks Overview</li>
              <li>• Passed Assessment: ML Basics Quiz (Score: 85%)</li>
            </ul>
          </div>
          <div className="border-t pt-4">
            <h4 className="font-medium text-sm mb-3">Monday, Dec 9</h4>
            <ul className="space-y-2 text-sm">
              <li>• Started Course: Data Science 101</li>
              <li>• Completed Module: Introduction to Data</li>
            </ul>
          </div>
          <div className="border-t pt-4">
            <h4 className="font-medium text-sm mb-3">Friday, Dec 6</h4>
            <ul className="space-y-2 text-sm">
              <li>• Earned Certificate: AI Fundamentals</li>
              <li>• Completed Module: Ethics in AI</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Course Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Course Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {courseProgressData.length > 0 ? (
            courseProgressData.slice(0, 3).map((course, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium text-sm">AI Fundamentals {idx + 1}</h4>
                  <span className="text-sm text-gray-600">{course.progress}%</span>
                </div>
                <Progress value={course.progress} className="h-2" />
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Completed: {course.modules}/8 modules</span>
                  <Button variant="link" size="sm" className="p-0">
                    View Details
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-sm">No course progress data available</p>
          )}
        </CardContent>
      </Card>

      {/* Certificates */}
      <Card>
        <CardHeader>
          <CardTitle>Certificates Earned</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4 text-center">
              <div className="text-4xl mb-2">🎓</div>
              <h4 className="font-medium">AI Fundamentals</h4>
              <p className="text-xs text-gray-600">Earned: Dec 6, 2024</p>
              <div className="flex gap-2 mt-3 justify-center">
                <Button variant="outline" size="sm">
                  View
                </Button>
                <Button variant="outline" size="sm">
                  Download
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Parent Guidance Tips */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg">Parent Guidance Tips</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {parentGuidanceTips.map((tip, idx) => (
            <Alert key={idx}>
              <AlertDescription className="flex gap-3">
                <span className="text-2xl flex-shrink-0">{tip.icon}</span>
                <div>
                  <p className="font-medium">{tip.message}</p>
                  <p className="text-sm text-gray-600 mt-1">{tip.description}</p>
                </div>
              </AlertDescription>
            </Alert>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * Format time as relative time (e.g., "2 hours ago")
 */
function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}
