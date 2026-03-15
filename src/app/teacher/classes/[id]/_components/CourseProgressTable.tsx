'use client'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ChevronRight } from 'lucide-react'
import type { CourseProgressInClass } from '@/types/teacher'

interface CourseProgressTableProps {
  courses: CourseProgressInClass[]
  onViewDetails: (courseId: string) => void
}

export function CourseProgressTable({ courses, onViewDetails }: CourseProgressTableProps) {
  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/30">
            <TableHead className="font-semibold">Course Title</TableHead>
            <TableHead className="font-semibold">Students Enrolled</TableHead>
            <TableHead className="font-semibold">Avg Comp. Rate</TableHead>
            <TableHead className="font-semibold">Avg Score</TableHead>
            <TableHead className="text-right font-semibold">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {courses.length > 0 ? (
            courses.map((course) => (
              <TableRow key={course.course_id} className="hover:bg-muted/50 transition-colors">
                <TableCell className="font-medium">{course.course_title}</TableCell>
                <TableCell>{course.students_enrolled}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="w-full max-w-[100px] h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-500" 
                        style={{ width: `${course.average_completion_rate}%` }}
                      ></div>
                    </div>
                    <span className="text-sm">{course.average_completion_rate}%</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={course.average_assessment_score >= 80 ? 'default' : 'secondary'} className="font-normal">
                    {course.average_assessment_score}%
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="gap-1 text-primary hover:text-primary hover:bg-primary/10"
                    onClick={() => onViewDetails(course.course_id)}
                  >
                    View Details
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                No courses shared with this class yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
