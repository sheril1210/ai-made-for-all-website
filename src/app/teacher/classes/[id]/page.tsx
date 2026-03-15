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
import { Plus, Trash2, AlertCircle, Edit, Search, CheckCircle2 } from 'lucide-react'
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
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  getTeacherClassById,
  addStudentsToClass,
  removeStudentFromClass,
  updateTeacherClass,
  getSharedCoursesForClass,
  shareCourseWithClass,
  searchAvailableStudents,
  unshareCourseFromClass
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
  
  // Dialog states
  const [addStudentsOpen, setAddStudentsOpen] = useState(false)
  const [shareCoursesOpen, setShareCoursesOpen] = useState(false)
  const [editClassOpen, setEditClassOpen] = useState(false)
  const [removeStudentOpen, setRemoveStudentOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  
  // Form states
  const [searchQuery, setSearchQuery] = useState('')
  const [availableStudents, setAvailableStudents] = useState<any[]>([])
  const [searching, setSearching] = useState(false)
  
  // Selection states
  const [selectedStudentsForAdd, setSelectedStudentsForAdd] = useState<string[]>([])
  const [selectedStudentsToRemove, setSelectedStudentsToRemove] = useState<string[]>([])
  const [studentToRemove, setStudentToRemove] = useState<{id: string, name: string} | null>(null)
  const [selectedCourse, setSelectedCourse] = useState<string>('')
  
  // Share course filters
  const [courseSearchQuery, setCourseSearchQuery] = useState('')
  const [stageFilter, setStageFilter] = useState<string>('all')
  
  // Edit class state
  const [editFormData, setEditFormData] = useState({
    class_name: '',
    description: '',
    school_year: '',
  })

  useEffect(() => {
    loadClassData()
  }, [classId])

  useEffect(() => {
    if (classData) {
      setEditFormData({
        class_name: classData.class_name,
        description: classData.description || '',
        school_year: classData.school_year || '',
      })
    }
  }, [classData])

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.length >= 2) {
        setSearching(true)
        const { data } = await searchAvailableStudents(classId, searchQuery)
        setAvailableStudents(data || [])
        setSearching(false)
      } else {
        setAvailableStudents([])
      }
    }, 300)
    
    return () => clearTimeout(timer)
  }, [searchQuery, classId])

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

  function showSuccess(msg: string) {
    setSuccessMessage(msg)
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  async function handleAddStudents() {
    if (selectedStudentsForAdd.length === 0) return

    try {
      const count = selectedStudentsForAdd.length
      const { success, error } = await addStudentsToClass({
        class_id: classId,
        student_ids: selectedStudentsForAdd,
      })

      if (error) {
        console.error('Error adding students:', error)
        return
      }

      if (success) {
        setSelectedStudentsForAdd([])
        setSearchQuery('')
        setAddStudentsOpen(false)
        await loadClassData()
        showSuccess(`${count} students added to class successfully`)
      }
    } catch (err) {
      console.error('Error adding students:', err)
    }
  }

  async function confirmRemoveStudent() {
    if (!studentToRemove) return

    try {
      const { success, error } = await removeStudentFromClass(classId, studentToRemove.id)
      if (error) {
        console.error('Error removing student:', error)
        return
      }

      if (success) {
        setStudentToRemove(null)
        setRemoveStudentOpen(false)
        
        // Remove from selection if they were selected
        setSelectedStudentsToRemove(prev => prev.filter(id => id !== studentToRemove.id))
        
        await loadClassData()
        showSuccess('Student removed successfully')
      }
    } catch (err) {
      console.error('Error removing student:', err)
    }
  }

  async function handleBulkRemove() {
    if (selectedStudentsToRemove.length === 0) return
    if (!confirm(`Are you sure you want to remove ${selectedStudentsToRemove.length} students from this class?`)) return

    try {
      for (const studentId of selectedStudentsToRemove) {
        await removeStudentFromClass(classId, studentId)
      }
      
      setSelectedStudentsToRemove([])
      await loadClassData()
      showSuccess(`${selectedStudentsToRemove.length} students removed successfully`)
    } catch (err) {
      console.error('Error in bulk removal:', err)
    }
  }

  async function handleEditClass(e: React.FormEvent) {
    e.preventDefault()
    try {
      const { data, error } = await updateTeacherClass({
        id: classId,
        ...editFormData
      })

      if (error) {
        console.error('Error updating class:', error)
        return
      }

      if (data) {
        setEditClassOpen(false)
        setClassData({ ...classData!, ...editFormData })
        showSuccess('Class updated successfully')
      }
    } catch (err) {
      console.error('Error editing class:', err)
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
        showSuccess('Course shared successfully')
      }
    } catch (err) {
      console.error('Error sharing course:', err)
    }
  }

  async function handleUnshareCourse(courseId: string) {
    if (!confirm('Are you sure you want to stop sharing this course with the class?')) return
    
    try {
      const { success, error } = await unshareCourseFromClass(classId, courseId)
      if (error) throw error
      
      if (success) {
        await loadClassData()
        showSuccess('Course unshared successfully')
      }
    } catch (err) {
      console.error('Error unsharing course:', err)
    }
  }

  function toggleStudentAddSelection(studentId: string) {
    setSelectedStudentsForAdd(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    )
  }

  function toggleStudentRemoveSelection(studentId: string) {
    setSelectedStudentsToRemove(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    )
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6 max-w-6xl">
        <div className="space-y-4">
          <div className="h-12 bg-muted animate-pulse rounded w-3/4"></div>
          <div className="h-64 bg-muted animate-pulse rounded"></div>
        </div>
      </div>
    )
  }

  if (!classData) {
    return (
      <div className="container mx-auto p-6 max-w-6xl">
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive font-medium text-center">Class not found</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      {/* Success Message overlay */}
      {successMessage && (
        <div className="fixed top-4 right-4 z-50 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded shadow-lg flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {/* Class Header */}
      <Card className="mb-8 overflow-hidden border-2 border-primary/10">
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">{classData.class_name}</h1>
              {classData.school_year && (
                <p className="text-muted-foreground flex items-center gap-2 font-medium">
                  <span className="bg-secondary/50 px-2 py-0.5 rounded-md text-sm">Year: {classData.school_year}</span>
                </p>
              )}
              {classData.description && (
                <p className="mt-4 text-sm max-w-2xl">{classData.description}</p>
              )}
            </div>
            
            <Dialog open={editClassOpen} onOpenChange={setEditClassOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2 shrink-0">
                  <Edit className="h-4 w-4" />
                  Edit Class
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit Class Details</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleEditClass} className="space-y-4">
                  <div>
                    <Label htmlFor="class_name">Class Name</Label>
                    <Input
                      id="class_name"
                      value={editFormData.class_name}
                      onChange={(e) => setEditFormData({ ...editFormData, class_name: e.target.value })}
                      required
                      maxLength={100}
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description (Optional)</Label>
                    <Textarea
                      id="description"
                      value={editFormData.description}
                      onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                      maxLength={500}
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label htmlFor="school_year">School Year (Optional)</Label>
                    <Input
                      id="school_year"
                      placeholder="e.g., 2024-2025"
                      value={editFormData.school_year}
                      onChange={(e) => setEditFormData({ ...editFormData, school_year: e.target.value })}
                    />
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setEditClassOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">Save Changes</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Remove Student Confirmation Modal */}
      <Dialog open={removeStudentOpen} onOpenChange={setRemoveStudentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Student From Class</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p>
              Are you sure you want to remove <span className="font-semibold">{studentToRemove?.name}</span> from this class?
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              The student will no longer appear in your class roster, but will retain access to any courses you've previously shared.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoveStudentOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmRemoveStudent}>Remove Student</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Tabs */}
      <Tabs defaultValue="students" className="w-full">
        <TabsList className="mb-6 grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="students">Students ({classData.student_count})</TabsTrigger>
          <TabsTrigger value="courses">Shared Courses ({sharedCourses.length})</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
        </TabsList>

        {/* Students Tab */}
        <TabsContent value="students" className="animate-in fade-in-50">
          <Card>
            <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b pb-6">
              <div>
                <CardTitle>Class Roster</CardTitle>
                <CardDescription>Manage students enrolled in this class</CardDescription>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                {selectedStudentsToRemove.length > 0 && (
                  <Button variant="destructive" onClick={handleBulkRemove} className="gap-2">
                    <Trash2 className="h-4 w-4" />
                    Remove Selected ({selectedStudentsToRemove.length})
                  </Button>
                )}
                
                <Dialog open={addStudentsOpen} onOpenChange={(open) => {
                  setAddStudentsOpen(open)
                  if (!open) {
                    setSearchQuery('')
                    setAvailableStudents([])
                    setSelectedStudentsForAdd([])
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button className="gap-2">
                      <Plus className="h-4 w-4" />
                      Add Students
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Add Students to Class</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Search students by name or email..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-9"
                        />
                      </div>
                      
                      <div className="border rounded-lg max-h-[300px] overflow-y-auto">
                        {!searchQuery ? (
                          <div className="p-8 text-center text-muted-foreground text-sm">
                            Type at least 2 characters to search for students
                          </div>
                        ) : searching ? (
                          <div className="p-8 text-center text-muted-foreground text-sm">
                            Searching students...
                          </div>
                        ) : availableStudents.length > 0 ? (
                          <div className="divide-y">
                            {availableStudents.map(student => (
                              <div key={student.id} className="p-3 flex items-center gap-3 hover:bg-muted/50 cursor-pointer" onClick={() => toggleStudentAddSelection(student.id)}>
                                <Checkbox 
                                  checked={selectedStudentsForAdd.includes(student.id)}
                                  onCheckedChange={() => toggleStudentAddSelection(student.id)}
                                />
                                <div>
                                  <p className="font-medium text-sm">{student.name}</p>
                                  <p className="text-xs text-muted-foreground">{student.email}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-8 text-center text-muted-foreground text-sm">
                            No students found matching "{searchQuery}"
                          </div>
                        )}
                      </div>
                      
                      <DialogFooter className="pt-2">
                        <Button
                          variant="outline"
                          onClick={() => setAddStudentsOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button 
                          onClick={handleAddStudents} 
                          disabled={selectedStudentsForAdd.length === 0}
                        >
                          Add Selected ({selectedStudentsForAdd.length})
                        </Button>
                      </DialogFooter>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              {classData.students && classData.students.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead className="w-[50px] text-center">
                          <Checkbox 
                            checked={
                              classData.students.length > 0 && 
                              selectedStudentsToRemove.length === classData.students.length
                            }
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedStudentsToRemove(classData.students!.map(s => s.id))
                              } else {
                                setSelectedStudentsToRemove([])
                              }
                            }}
                            aria-label="Select all students"
                          />
                        </TableHead>
                        <TableHead>Student</TableHead>
                        <TableHead>Enrolled Courses</TableHead>
                        <TableHead>Avg Progress</TableHead>
                        <TableHead>Last Active</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {classData.students.map((student) => (
                        <TableRow key={student.id}>
                          <TableCell className="text-center">
                            <Checkbox 
                              checked={selectedStudentsToRemove.includes(student.id)}
                              onCheckedChange={() => toggleStudentRemoveSelection(student.id)}
                            />
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{student.name}</p>
                              <p className="text-sm text-muted-foreground">{student.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>{student.enrolled_courses}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="font-normal">{student.average_progress}%</Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {student.last_activity ? new Date(student.last_activity).toLocaleDateString() : 'No activity'}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={() => {
                                setStudentToRemove({id: student.id, name: student.name});
                                setRemoveStudentOpen(true);
                              }}
                            >
                              Remove
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-16 px-4">
                  <AlertCircle className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                  <p className="text-lg font-medium mb-2">No students in this class</p>
                  <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                    Click "Add Students" to start building your class roster and assigning courses to them.
                  </p>
                  <Button onClick={() => setAddStudentsOpen(true)} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add First Student
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Courses Tab */}
        <TabsContent value="courses" className="animate-in fade-in-50">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b pb-6">
              <div>
                <CardTitle>Shared Courses</CardTitle>
                <CardDescription>Courses assigned to all students in this class</CardDescription>
              </div>
              <Dialog open={shareCoursesOpen} onOpenChange={(open) => {
                setShareCoursesOpen(open)
                if (!open) setSelectedCourse('')
              }}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Share Course
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Share Course with Class</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-6 py-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                      <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Search courses..."
                          value={courseSearchQuery}
                          onChange={(e) => setCourseSearchQuery(e.target.value)}
                          className="pl-9"
                        />
                      </div>
                      <div className="w-full sm:w-[180px]">
                        <select
                          className="w-full p-2 border rounded-md text-sm"
                          value={stageFilter}
                          onChange={(e) => setStageFilter(e.target.value)}
                        >
                          <option value="all">All Stages</option>
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                          <option value="competent">Competent</option>
                          <option value="proficient">Proficient</option>
                          <option value="expert">Expert</option>
                        </select>
                      </div>
                    </div>

                    <div className="border rounded-lg max-h-[400px] overflow-y-auto bg-muted/5">
                      {availableCourses
                        .filter(c => !sharedCourses.find(sc => sc.course_id === c.id))
                        .filter(c => {
                          const matchesSearch = c.title.toLowerCase().includes(courseSearchQuery.toLowerCase())
                          const matchesStage = stageFilter === 'all' || c.dreyfus_stage.toLowerCase() === stageFilter.toLowerCase()
                          return matchesSearch && matchesStage
                        })
                        .length > 0 ? (
                        <div className="divide-y">
                          {availableCourses
                            .filter(c => !sharedCourses.find(sc => sc.course_id === c.id))
                            .filter(c => {
                              const matchesSearch = c.title.toLowerCase().includes(courseSearchQuery.toLowerCase())
                              const matchesStage = stageFilter === 'all' || c.dreyfus_stage.toLowerCase() === stageFilter.toLowerCase()
                              return matchesSearch && matchesStage
                            })
                            .map((course) => (
                              <div key={course.id} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-semibold text-sm">{course.title}</h4>
                                    <Badge variant="outline" className="text-[10px] h-4 px-1.5 font-medium uppercase tracking-wider">
                                      {course.dreyfus_stage}
                                    </Badge>
                                  </div>
                                  <p className="text-xs text-muted-foreground line-clamp-1">{course.short_description || 'No description available'}</p>
                                </div>
                                <Button 
                                  size="sm" 
                                  className="shrink-0 ml-4"
                                  onClick={async () => {
                                    try {
                                      const { data, error } = await shareCourseWithClass(
                                        classData?.teacher_id || '',
                                        {
                                          class_id: classId,
                                          course_id: course.id,
                                        }
                                      )
                                      if (error) throw error
                                      if (data) {
                                        setShareCoursesOpen(false)
                                        await loadClassData()
                                        showSuccess('Course shared successfully')
                                      }
                                    } catch (err) {
                                      console.error('Error sharing course:', err)
                                    }
                                  }}
                                >
                                  Share
                                </Button>
                              </div>
                            ))}
                        </div>
                      ) : (
                        <div className="p-12 text-center text-muted-foreground bg-muted/20">
                          <p className="text-sm">No courses found matching your criteria.</p>
                        </div>
                      )}
                    </div>
                  </div>
                  <DialogFooter className="bg-muted/30 p-4 -mx-6 -mb-6 rounded-b-lg border-t">
                    <Button variant="ghost" onClick={() => setShareCoursesOpen(false)}>
                      Close
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>

            <CardContent className="p-6">
              {sharedCourses.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {sharedCourses.map((course) => (
                    <Card key={course.id} className="flex flex-col h-full bg-muted/20 border-border/50 hover:border-border transition-colors">
                      <CardContent className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <Badge variant="outline" className="bg-background">
                              {course.dreyfus_stage}
                            </Badge>
                          </div>
                          <h3 className="font-semibold text-lg line-clamp-2 mb-1">{course.course_title}</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            ({classData.student_count} students enrolled)
                          </p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="w-full mt-4 text-destructive hover:bg-destructive/10"
                          onClick={() => handleUnshareCourse(course.course_id)}
                        >
                          Unshare Course
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-muted mb-4">
                    <Plus className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="text-lg font-medium mb-2">No courses shared yet</p>
                  <p className="text-muted-foreground max-w-sm mx-auto mb-6">
                    Share courses to automatically give access to all students in this class.
                  </p>
                  <Button onClick={() => setShareCoursesOpen(true)} variant="outline">
                    Share a Course
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Progress Tab */}
        <TabsContent value="progress" className="animate-in fade-in-50">
          <Card>
            <CardHeader className="border-b mb-6">
              <CardTitle>Class Progress Dashboard</CardTitle>
              <CardDescription>Overview of student progress and engagement (Coming Soon)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <Card className="bg-primary/5 border-none">
                  <CardContent className="p-6 text-center">
                    <p className="text-4xl font-bold tracking-tight text-primary">0%</p>
                    <p className="text-sm font-medium text-muted-foreground mt-2">Avg Completion</p>
                  </CardContent>
                </Card>
                <Card className="bg-primary/5 border-none">
                  <CardContent className="p-6 text-center">
                    <p className="text-4xl font-bold tracking-tight text-primary">0%</p>
                    <p className="text-sm font-medium text-muted-foreground mt-2">Avg Score</p>
                  </CardContent>
                </Card>
                <Card className="bg-primary/5 border-none">
                  <CardContent className="p-6 text-center">
                    <p className="text-4xl font-bold tracking-tight text-primary">{sharedCourses.length}</p>
                    <p className="text-sm font-medium text-muted-foreground mt-2">Courses Enrolled</p>
                  </CardContent>
                </Card>
                <Card className="bg-orange-50 border-none dark:bg-orange-950/20">
                  <CardContent className="p-6 text-center">
                    <p className="text-4xl font-bold tracking-tight text-orange-600 dark:text-orange-500">0</p>
                    <p className="text-sm font-medium text-orange-600/80 dark:text-orange-400 mt-2">At Risk</p>
                  </CardContent>
                </Card>
              </div>
              <div className="bg-muted px-6 py-8 rounded-lg text-center border border-dashed border-border">
                <p className="text-lg font-medium">Detailed Analytics Coming Soon</p>
                <p className="text-muted-foreground mt-2">
                  Progress data will be calculated dynamically from student enrollments and assessments.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
