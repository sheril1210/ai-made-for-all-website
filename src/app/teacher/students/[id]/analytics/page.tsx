'use client'

import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  BarChart, 
  ChevronLeft, 
  User, 
  GraduationCap, 
  BookOpen, 
  Clock,
  ExternalLink,
  Search,
  CheckCircle2,
  MessageSquare
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { getStudentDetailedAnalytics } from '@/lib/db/teacher'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { useState } from 'react'
import { SendMessageModal } from '@/components/teacher/SendMessageModal'

export default function StudentAnalyticsPage() {
  const params = useParams()
  const router = useRouter()
  const studentId = params.id as string
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false)

  const { data: analytics, isLoading, error } = useQuery({
    queryKey: ['student-detailed-analytics', studentId],
    queryFn: () => getStudentDetailedAnalytics(studentId),
    refetchInterval: 60000
  })

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 max-w-7xl animate-pulse">
        <div className="h-8 bg-muted rounded w-1/4 mb-8"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[1, 2, 3].map(i => <div key={i} className="h-32 bg-muted rounded"></div>)}
        </div>
        <div className="h-64 bg-muted rounded"></div>
      </div>
    )
  }

  if (error || !analytics?.data) {
    return (
      <div className="container mx-auto p-6 max-w-7xl text-center">
        <Card className="p-12">
          <p className="text-destructive font-medium">Error loading analytics data.</p>
          <Button onClick={() => router.back()} className="mt-4">Go Back</Button>
        </Card>
      </div>
    )
  }

  const { data } = analytics

  const formatLastActive = (dateStr: string | null) => {
    if (!dateStr) return 'Never'
    return new Date(dateStr).toLocaleDateString(undefined, { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl animate-in fade-in duration-500">
      {/* Header */}
      <div className="mb-8">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4 pl-0 hover:pl-2 transition-all">
          <ChevronLeft className="w-4 h-4 mr-2" />
          Back to Class
        </Button>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="bg-primary/10 p-4 rounded-2xl">
              <User className="w-10 h-10 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{data.student_name}</h1>
              <p className="text-muted-foreground flex items-center gap-1.5">
                {data.email}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
             <Button 
                variant="outline" 
                className="gap-2"
                onClick={() => setIsMessageModalOpen(true)}
             >
                <MessageSquare className="h-4 w-4" />
                Send Message
             </Button>
             <Button variant="outline" className="gap-2">
                <Search className="h-4 w-4" />
                View Full Profile
             </Button>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="border-2 border-primary/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Overall Progress</CardTitle>
            <BookOpen className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data.average_progress}%</div>
            <Progress value={data.average_progress} className="h-2 mt-3" />
          </CardContent>
        </Card>
        
        <Card className="border-2 border-primary/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Avg Assessment Score</CardTitle>
            <GraduationCap className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data.average_assessment_score}%</div>
            <p className="text-xs text-muted-foreground mt-2">
              Based on {data.course_breakdown.reduce((acc, c) => acc + parseInt(c.assessments_passed.split('/')[1] || '0'), 0)} total assessments
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 border-primary/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Last Activity</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold truncate">
              {data.last_activity_date ? formatLastActive(data.last_activity_date) : 'No Activity'}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Current status: <span className="capitalize">{data.course_breakdown[0]?.status || 'Active'}</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Course Breakdown Table */}
      <Card className="overflow-hidden border-2 border-primary/5">
        <CardHeader className="border-b bg-muted/30">
          <CardTitle className="text-xl">Course-by-Course Analytics</CardTitle>
          <CardDescription>Detailed breakdown of performance for each enrolled course</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-6 py-4 font-semibold">Course Title</TableHead>
                <TableHead className="font-semibold">Progress</TableHead>
                <TableHead className="font-semibold">Avg Score</TableHead>
                <TableHead className="font-semibold">Modules</TableHead>
                <TableHead className="font-semibold">Assessments</TableHead>
                <TableHead className="font-semibold">Status</TableHead>
                <TableHead className="pr-6 text-right font-semibold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.course_breakdown.length > 0 ? (
                data.course_breakdown.map((course) => (
                  <TableRow key={course.course_id} className="hover:bg-muted/50 transition-colors">
                    <TableCell className="pl-6 py-4 font-medium">
                      {course.course_title}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium w-9">{course.progress_percentage}%</span>
                        <Progress value={course.progress_percentage} className="h-1.5 w-24" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={course.assessment_score >= 80 ? 'default' : 'secondary'} className="font-normal">
                        {course.assessment_score}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {course.modules_completed}
                    </TableCell>
                    <TableCell className="text-sm">
                      {course.assessments_passed}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={cn(
                          "capitalize",
                          course.status === 'completed' ? "bg-green-50 text-green-700 border-green-200" :
                          course.status === 'active' ? "bg-blue-50 text-blue-700 border-blue-200" : ""
                        )}
                      >
                        {course.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="pr-6 text-right">
                      <Button variant="ghost" size="sm" asChild className="h-8 gap-1.5">
                         <a href={`/courses/${course.course_id}/curriculum`} target="_blank" rel="noopener noreferrer">
                            Course <ExternalLink className="h-3 w-3" />
                         </a>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                    This student is not yet enrolled in any shared courses.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detailed Insights Section Placeholder */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="border-dashed border-2 bg-slate-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
               <CheckCircle2 className="h-5 w-5 text-primary" />
               Recent Accomplishments
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-8 text-center">
             <div className="bg-white p-3 rounded-full shadow-sm mb-3">
                <GraduationCap className="h-6 w-6 text-muted-foreground" />
             </div>
             <p className="text-sm text-muted-foreground font-medium">Detailed achievement history coming soon.</p>
          </CardContent>
        </Card>

        <Card className="border-dashed border-2 bg-slate-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg text-orange-600">
               <Clock className="h-5 w-5" />
               Areas for Improvement
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-8 text-center">
             <div className="bg-white p-3 rounded-full shadow-sm mb-3">
                <Clock className="h-6 w-6 text-muted-foreground" />
             </div>
             <p className="text-sm text-muted-foreground font-medium">Topic-level performance insights coming soon.</p>
          </CardContent>
        </Card>
      </div>
      <div className="mt-12 text-center">
        <Button onClick={() => router.push('/teacher/dashboard')} variant="outline">
          Return to Teacher Dashboard
        </Button>
      </div>

      <SendMessageModal
        isOpen={isMessageModalOpen}
        onClose={() => setIsMessageModalOpen(false)}
        studentId={studentId}
        studentName={data.student_name}
      />
    </div>
  )
}
