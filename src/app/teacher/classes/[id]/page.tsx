/**
 * Class Detail Page - Student Management & Course Sharing
 * Epic 8: Teacher Resources & Class Management
 * Story 8.4: Teacher Class Creation & Student Management
 * Story 8.5: Share Courses with Classes
 * Story 8.6: Teacher Class Progress Dashboard
 */

'use client'

// Prevent static generation - requires teacher authentication
export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Plus, Trash2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  getTeacherClassById,
  addStudentsToClass,
  removeStudentFromClass,
  getSharedCoursesForClass,
  shareCourseWithClass,
} from '@/lib/db/teacher'
import { listCourses } from '@/lib/db/courses'
import type { TeacherClassWithStudents, SharedCourseWithDetails } from '@/types/teacher'
import type { Course } from '@/types/course'

export default function ClassDetailPage() {
  const params = useParams()
  const classId = params.id as string

  const [classData, setClassData] = useState<TeacherClassWithStudents | null>(null)
  const [sharedCourses, setSharedCourses] = useState<SharedCourseWithDetails[]>([])
  const [availableCourses, setAvailableCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [addStudentsOpen, setAddStudentsOpen] = useState(false)
  const [shareCoursesOpen, setShareCoursesOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStudents, setSelectedStudents] = useState<string[]>([])
  const [selectedCourse, setSelectedCourse] = useState<string>('')

  useEffect(() => {
    loadClassData()
  }, [classId])

  async function loadClassData() {
    setLoading(true)
    try {
      const { data: classDetail, error: classError } = await getTeacherClassById(classId)
      if (classError) {
        console.error('Error loading class:', classError)
        return
      }
      setClassData(classDetail)

      const { data: courses, error: coursesError } = await getSharedCoursesForClass(classId)
      if (!coursesError) {
        setSharedCourses(courses)
      }

      const { data: allCourses } = await listCourses({ status: 'published' })
      setAvailableCourses(allCourses)
    } catch (err) {
      console.error('Error loading class data:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleAddStudents() {
    if (selectedStudents.length === 0) return

    try {
      const { success, error } = await addStudentsToClass({
        class_id: classId,
        student_ids: selectedStudents,
      })

      if (error) {
        console.error('Error adding students:', error)
        return
      }

      if (success) {
        setSelectedStudents([])
        setAddStudentsOpen(false)
        await loadClassData()
      }
    } catch (err) {
      console.error('Error adding students:', err)
    }
  }

  async function handleRemoveStudent(studentId: string) {
    if (!confirm('Are you sure you want to remove this student from the class?')) return

    try {
      const { success, error } = await removeStudentFromClass(classId, studentId)
      if (error) {
        console.error('Error removing student:', error)
        return
      }

      if (success) {
        await loadClassData()
      }
    } catch (err) {
      console.error('Error removing student:', err)
    }
  }

  async function handleShareCourse() {
    if (!selectedCourse) return

    try {
      const { data, error } = await shareCourseWithClass(
        classData?.teacher_id || '',
        {
          class_id: classId,
          course_id: selectedCourse,
        }
      )

      if (error) {
        console.error('Error sharing course:', error)
        return
      }

      if (data) {
        setSelectedCourse('')
        setShareCoursesOpen(false)
        await loadClassData()
      }
    } catch (err) {
      console.error('Error sharing course:', err)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="space-y-4">
          <div className="h-12 bg-muted rounded w-3/4"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    )
  }

  if (!classData) {
    return (
      <div className="container mx-auto p-6">
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">Class not found</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6">
      {/* Class Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">{classData.class_name}</h1>
        {classData.school_year && (
          <p className="text-lg text-muted-foreground">School Year: {classData.school_year}</p>
        )}
        {classData.description && (
          <p className="text-lg mt-2">{classData.description}</p>
        )}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="students" className="w-full">
        <TabsList>
          <TabsTrigger value="students">Students ({classData.student_count})</TabsTrigger>
          <TabsTrigger value="courses">Shared Courses ({sharedCourses.length})</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
        </TabsList>

        {/* Students Tab */}
        <TabsContent value="students">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Class Roster</CardTitle>
                <CardDescription>Manage students in this class</CardDescription>
              </div>
              <Dialog open={addStudentsOpen} onOpenChange={setAddStudentsOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Students
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Students to Class</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Input
                      placeholder="Search students by name or email..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <div className="border rounded-lg p-4 max-h-96 overflow-y-auto">
                      {/* Placeholder - would need to fetch available students */}
                      <p className="text-muted-foreground text-sm">
                        Search functionality to be implemented with user directory
                      </p>
                    </div>
                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="outline"
                        onClick={() => setAddStudentsOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button onClick={handleAddStudents} disabled={selectedStudents.length === 0}>
                        Add Selected ({selectedStudents.length})
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>

            <CardContent>
              {classData.students && classData.students.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Last Active</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {classData.students.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell>{student.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{student.average_progress}%</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {student.last_activity || 'No activity'}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleRemoveStudent(student.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-medium mb-2">No students in this class</p>
                  <p className="text-muted-foreground mb-6">
                    Click "Add Students" to start building your class roster.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Courses Tab */}
        <TabsContent value="courses">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Shared Courses</CardTitle>
                <CardDescription>Courses assigned to this class</CardDescription>
              </div>
              <Dialog open={shareCoursesOpen} onOpenChange={setShareCoursesOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Share Course
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Share Course with Class</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Label htmlFor="course-select">Select Course</Label>
                    <select
                      id="course-select"
                      className="w-full p-2 border rounded-md"
                      value={selectedCourse}
                      onChange={(e) => setSelectedCourse(e.target.value)}
                    >
                      <option value="">Choose a course...</option>
                      {availableCourses.map((course) => (
                        <option key={course.id} value={course.id}>
                          {course.title}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-2 justify-end">
                      <Button variant="outline" onClick={() => setShareCoursesOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleShareCourse} disabled={!selectedCourse}>
                        Share Course
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>

            <CardContent>
              {sharedCourses.length > 0 ? (
                <div className="space-y-4">
                  {sharedCourses.map((course) => (
                    <Card key={course.id} className="bg-muted/50">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{course.course_title}</p>
                            <Badge variant="outline" className="mt-2">
                              {course.dreyfus_stage}
                            </Badge>
                          </div>
                          <Button variant="destructive" size="sm">
                            Unshare
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-lg font-medium mb-2">No courses shared yet</p>
                  <p className="text-muted-foreground">Share courses to make them available to your class.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Progress Tab */}
        <TabsContent value="progress">
          <Card>
            <CardHeader>
              <CardTitle>Class Progress</CardTitle>
              <CardDescription>Overview of student progress and engagement</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <Card>
                  <CardContent className="pt-6 text-center">
                    <p className="text-3xl font-bold">0%</p>
                    <p className="text-sm text-muted-foreground">Avg Completion</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6 text-center">
                    <p className="text-3xl font-bold">0%</p>
                    <p className="text-sm text-muted-foreground">Avg Score</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6 text-center">
                    <p className="text-3xl font-bold">0</p>
                    <p className="text-sm text-muted-foreground">Courses Enrolled</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6 text-center">
                    <p className="text-3xl font-bold text-orange-600">0</p>
                    <p className="text-sm text-muted-foreground">At Risk</p>
                  </CardContent>
                </Card>
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Progress data will be calculated from student enrollments and assessments
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
