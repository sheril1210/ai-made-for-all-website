/**
 * Teacher Dashboard Overview with Class Widgets
 * Epic 8: Teacher Resources & Class Management
 * Story 8.9: Teacher Dashboard Overview with Class Widgets
 */

'use client'

// Prevent static generation - requires auth context
export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/auth'
import { Navbar } from '@/components/layout/Navbar'
import Link from 'next/link'
import { ArrowRight, BookOpen, Users, AlertCircle, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  getTeacherDashboardStats,
  getClassCardsForTeacher,
  listLessonPlans,
} from '@/lib/db/teacher'
import type { TeacherDashboardStats, ClassCard, LessonPlan } from '@/types/teacher'

export default function TeacherDashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState<TeacherDashboardStats | null>(null)
  const [classCards, setClassCards] = useState<ClassCard[]>([])
  const [recommendedLessons, setRecommendedLessons] = useState<LessonPlan[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.id) {
      loadDashboardData()
    }
  }, [user?.id])

  async function loadDashboardData() {
    setLoading(true)
    try {
      // Load stats
      const { data: statsData } = await getTeacherDashboardStats(user!.id)
      if (statsData) {
        setStats(statsData)
      }

      // Load class cards
      const { data: classes } = await getClassCardsForTeacher(user!.id)
      if (classes) {
        setClassCards(classes)
      }

      // Load recommended lesson plans
      const { data: lessons } = await listLessonPlans({}, 1, 3)
      if (lessons) {
        setRecommendedLessons(lessons)
      }
    } catch (err) {
      console.error('Error loading dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="space-y-4">
          <div className="h-12 bg-muted rounded w-1/2"></div>
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <Navbar />
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Teacher Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here&apos;s an overview of your classes and activity</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-primary">{stats?.total_classes || 0}</p>
                <p className="text-sm text-muted-foreground mt-1">Total Classes</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-primary">{stats?.total_students || 0}</p>
                <p className="text-sm text-muted-foreground mt-1">Total Students</p>
              </div>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => window.location.href = '/teacher/grading-queue'}
          >
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-orange-600">{stats?.pending_grading || 0}</p>
                <p className="text-sm text-muted-foreground mt-1">Grading Queue</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-orange-600">{stats?.qa_pending_moderation || 0}</p>
                <p className="text-sm text-muted-foreground mt-1">Q&A Moderation</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* My Classes */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">My Classes</h2>
            <Button variant="outline" size="sm" asChild>
              <Link href="/teacher/classes">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          {classCards.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium mb-2">No classes created yet</p>
                <p className="text-muted-foreground mb-6">
                  Create your first class to start managing students.
                </p>
                <Button asChild>
                  <Link href="/teacher/classes">Create Class</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {classCards.map((classCard) => (
                <Card
                  key={classCard.id}
                  className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => (window.location.href = `/teacher/classes/${classCard.id}`)}
                >
                  <CardHeader>
                    <CardTitle className="text-lg">{classCard.class_name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Students</span>
                        <Badge variant="secondary">{classCard.student_count}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Avg Progress</span>
                        <span className="font-semibold">{classCard.average_progress}%</span>
                      </div>
                      {classCard.students_at_risk > 0 && (
                        <div className="flex justify-between items-center text-orange-600">
                          <span className="text-sm">At Risk</span>
                          <Badge variant="destructive">{classCard.students_at_risk}</Badge>
                        </div>
                      )}
                    </div>
                    <Button variant="outline" className="w-full mt-4">
                      View Class
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Recommended Lesson Plans */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">Lesson Plan Recommendations</h2>
            <Button variant="outline" size="sm" asChild>
              <Link href="/teacher/lesson-plans">
                Browse All <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          {recommendedLessons.length === 0 ? (
            <Card className="text-center py-8">
              <CardContent>
                <BookOpen className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No lesson plans available yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recommendedLessons.map((lesson) => (
                <Card
                  key={lesson.id}
                  className="hover:shadow-lg transition-shadow"
                  onClick={() => (window.location.href = `/teacher/lesson-plans/${lesson.id}`)}
                >
                  <CardHeader>
                    <CardTitle className="text-lg line-clamp-2">{lesson.title}</CardTitle>
                    <CardDescription>{lesson.subject}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2 mb-4">
                      <Badge variant="outline">{lesson.dreyfus_stage}</Badge>
                      {lesson.duration_minutes && (
                        <Badge variant="secondary">{lesson.duration_minutes} min</Badge>
                      )}
                    </div>
                    <Button variant="outline" className="w-full">
                      View <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Button
              variant="outline"
              className="h-auto py-4 flex flex-col items-center gap-2"
              onClick={() => window.location.href = '/teacher/grading-queue'}
            >
              <AlertCircle className="h-5 w-5" />
              Grade Assessments
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex flex-col items-center gap-2"
              asChild
            >
              <Link href="/teacher/moderation">
                <MessageSquare className="h-5 w-5" />
                Moderate Q&A
              </Link>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex flex-col items-center gap-2"
              onClick={() => window.location.href = '/teacher/analytics/assessments/dashboard'}
            >
              <Users className="h-5 w-5" />
              Class Analytics
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex flex-col items-center gap-2"
              asChild
            >
              <Link href="/teacher/lesson-plans">
                <BookOpen className="h-5 w-5" />
                Browse Lessons
              </Link>
            </Button>
            <Button 
              className="h-auto py-4 flex flex-col items-center gap-2"
              asChild
            >
              <Link href="/teacher/classes">
                <Users className="h-5 w-5" />
                Manage Classes
              </Link>
            </Button>
          </div>
        </div>

        {/* Recent Activity - Placeholder */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Student Activity</CardTitle>
            <CardDescription>Latest updates from your students</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">
                Activity data will appear as students complete courses and assessments
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
