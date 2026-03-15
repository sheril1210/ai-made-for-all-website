'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  getClassProgress, 
  getCourseProgressForClass, 
  getStudentProgressInClass,
  getSharedCoursesForClass
} from '@/lib/db/teacher'
import { ProgressOverviewCards } from './ProgressOverviewCards'
import { CourseProgressTable } from './CourseProgressTable'
import { StudentProgressTable } from './StudentProgressTable'
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Download, Users, BookOpen, RefreshCw } from 'lucide-react'
import { useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import type { ClassProgressFilters } from '@/types/teacher'

interface ProgressDashboardProps {
  classId: string
}

export function ProgressDashboard({ classId }: ProgressDashboardProps) {
  const studentTableRef = useRef<HTMLElement>(null)
  const [filters, setFilters] = useState<ClassProgressFilters>({
    course_id: 'all',
    status: 'all'
  })

  // Queries
  const { data: progressOverview, isLoading: loadingOverview, refetch: refetchOverview } = useQuery({
    queryKey: ['class-progress-overview', classId],
    queryFn: () => getClassProgress(classId),
    refetchInterval: 60000 // 60s polling
  })

  const { data: courseProgress, isLoading: loadingCourses, refetch: refetchCourses } = useQuery({
    queryKey: ['class-course-progress', classId],
    queryFn: () => getCourseProgressForClass(classId),
    refetchInterval: 60000
  })

  const { data: studentProgress, isLoading: loadingStudents, isFetching: fetchingStudents, refetch: refetchStudents } = useQuery({
    queryKey: ['class-student-progress', classId, filters],
    queryFn: () => getStudentProgressInClass(classId, filters),
    refetchInterval: 60000
  })

  const { data: sharedCourses } = useQuery({
    queryKey: ['class-shared-courses-list', classId],
    queryFn: () => getSharedCoursesForClass(classId)
  })

  const handleExportCSV = () => {
    if (!studentProgress?.data) return

    const selectedCourseTitle = filters.course_id !== 'all' 
      ? sharedCourses?.data?.find(c => c.course_id === filters.course_id)?.course_title || 'Selected Course'
      : 'All Courses'

    const headers = [
      'Student Name', 
      'Courses Enrolled', 
      'Avg Progress (%)', 
      'Avg Assessment Score (%)', 
      'Modules Completed',
      'Assessments Passed',
      'Last Activity', 
      'Status'
    ]

    const rows = studentProgress.data.map(s => [
      s.student_name,
      s.courses_enrolled,
      s.average_progress,
      s.average_assessment_score,
      s.modules_completed || 'N/A',
      s.assessments_passed || 'N/A',
      s.last_activity_date ? new Date(s.last_activity_date).toLocaleString() : 'Never',
      s.status
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `class_progress_${classId}_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleRefresh = () => {
    refetchOverview()
    refetchCourses()
    refetchStudents()
  }

  const handleViewCourseDetails = (courseId: string) => {
    setFilters(prev => ({ ...prev, course_id: courseId }))
    studentTableRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-500">
      {/* Overview Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Class Overview
          </h2>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="gap-1.5 py-1 px-3 bg-green-50 text-green-700 border-green-200 font-normal">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              Live: 60s
            </Badge>
            <Button variant="ghost" size="sm" onClick={handleRefresh} className="gap-2 text-muted-foreground hover:text-primary transition-colors">
              <RefreshCw className={`h-4 w-4 ${loadingOverview || loadingCourses || loadingStudents ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
        <ProgressOverviewCards 
          progress={progressOverview?.data || null} 
          loading={loadingOverview} 
        />
      </section>

      {/* Course Progress Section */}
      <section>
        <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
          <BookOpen className="h-5 w-5 text-primary" />
          Course Progress
        </h2>
        <CourseProgressTable 
          courses={courseProgress?.data || []} 
          onViewDetails={handleViewCourseDetails}
        />
      </section>

      {/* Student Progress Section */}
      <section ref={studentTableRef}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <h2 className="text-xl font-bold">Individual Student Progress</h2>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground">Course:</span>
              <Select 
                value={filters.course_id} 
                onValueChange={(val) => setFilters(prev => ({ ...prev, course_id: val }))}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All Courses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Courses</SelectItem>
                  {sharedCourses?.data?.map(course => (
                    <SelectItem key={course.course_id} value={course.course_id}>
                      {course.course_title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground">Status:</span>
              <Select 
                value={filters.status} 
                onValueChange={(val: any) => setFilters(prev => ({ ...prev, status: val }))}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="on_track">On Track</SelectItem>
                  <SelectItem value="at_risk">At Risk</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <StudentProgressTable 
          students={studentProgress?.data || []} 
          isCourseSpecific={filters.course_id !== 'all'}
        />

        <div className="mt-6 flex justify-center">
          <Button 
            onClick={handleExportCSV} 
            disabled={!studentProgress?.data || studentProgress.data.length === 0}
            className="gap-2"
          >
            <Download className="h-4 w-4" />
            Export Class Progress CSV
          </Button>
        </div>
      </section>
    </div>
  )
}
