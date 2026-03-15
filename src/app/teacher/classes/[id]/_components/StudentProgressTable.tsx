'use client'

import { useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { MoreHorizontal, MessageSquare, ExternalLink } from 'lucide-react'
import Link from 'next/link'
import type { StudentProgressInClass } from '@/types/teacher'
import { cn } from '@/lib/utils'
import { SendMessageModal } from '@/components/teacher/SendMessageModal'

interface StudentProgressTableProps {
  students: StudentProgressInClass[]
  isCourseSpecific?: boolean
}

export function StudentProgressTable({ students, isCourseSpecific }: StudentProgressTableProps) {
  const [messagingStudent, setMessagingStudent] = useState<{ id: string, name: string } | null>(null)

  const getStatusBadge = (status: StudentProgressInClass['status']) => {
    switch (status) {
      case 'on_track':
        return <Badge className="bg-green-500 hover:bg-green-600">On Track</Badge>
      case 'at_risk':
        return <Badge variant="destructive" className="bg-orange-500 hover:bg-orange-600 border-none">At Risk</Badge>
      case 'completed':
        return <Badge variant="secondary" className="bg-blue-500 text-white hover:bg-blue-600 border-none">Completed</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const formatLastActive = (dateStr: string | null) => {
    if (!dateStr) return 'Never'
    const date = new Date(dateStr)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) {
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
      if (diffHours === 0) return 'Just now'
      return `${diffHours}h ago`
    }
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/30">
            <TableHead className="font-semibold">Student Name</TableHead>
            {!isCourseSpecific && <TableHead className="font-semibold">Courses</TableHead>}
            <TableHead className="font-semibold">Progress</TableHead>
            {isCourseSpecific ? (
              <>
                <TableHead className="font-semibold">Modules</TableHead>
                <TableHead className="font-semibold">Assessments</TableHead>
              </>
            ) : (
              <TableHead className="font-semibold">Avg Score</TableHead>
            )}
            <TableHead className="font-semibold">Last Active</TableHead>
            <TableHead className="font-semibold">Status</TableHead>
            <TableHead className="text-right font-semibold">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.length > 0 ? (
            students.map((student) => (
              <TableRow key={student.student_id} className="hover:bg-muted/50 transition-colors">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {student.student_name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{student.student_name}</span>
                  </div>
                </TableCell>
                {!isCourseSpecific && <TableCell>{student.courses_enrolled}</TableCell>}
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-muted rounded-full overflow-hidden hidden sm:block">
                      <div 
                        className={cn(
                          "h-full transition-all",
                          student.average_progress === 100 ? "bg-blue-500" : 
                          student.average_progress < 50 ? "bg-orange-500" : "bg-green-500"
                        )}
                        style={{ width: `${student.average_progress}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{student.average_progress}%</span>
                  </div>
                </TableCell>
                {isCourseSpecific ? (
                  <>
                    <TableCell className="text-sm">{student.modules_completed}</TableCell>
                    <TableCell className="text-sm">{student.assessments_passed}</TableCell>
                  </>
                ) : (
                  <TableCell>
                    <span className={cn(
                      "text-sm font-medium",
                      student.average_assessment_score >= 80 ? "text-green-600" : 
                      student.average_assessment_score < 60 ? "text-orange-600" : "text-foreground"
                    )}>
                      {student.average_assessment_score}%
                    </span>
                  </TableCell>
                )}
                <TableCell className="text-sm text-muted-foreground">
                  {formatLastActive(student.last_activity_date)}
                </TableCell>
                <TableCell>
                  {getStatusBadge(student.status)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-8 gap-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                      onClick={() => setMessagingStudent({ id: student.student_id, name: student.student_name })}
                    >
                      <MessageSquare className="h-4 w-4" />
                      Send Message
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      asChild 
                      className="h-8 gap-1.5"
                    >
                      <Link href={`/teacher/students/${student.student_id}/analytics`}>
                        <ExternalLink className="h-4 w-4" />
                        View Profile
                      </Link>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={isCourseSpecific ? 7 : 7} className="h-32 text-center text-muted-foreground">
                No students found matching the criteria.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {messagingStudent && (
        <SendMessageModal 
          isOpen={!!messagingStudent} 
          onClose={() => setMessagingStudent(null)} 
          studentId={messagingStudent.id} 
          studentName={messagingStudent.name} 
        />
      )}
    </div>
  )
}
