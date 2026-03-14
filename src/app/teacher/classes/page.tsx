/**
 * Teacher Class Management
 * Epic 8: Teacher Resources & Class Management
 * Story 8.4: Teacher Class Creation & Student Management
 */

'use client'

// Prevent static generation - requires auth context
export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/auth'
import { Plus, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { listTeacherClasses, createTeacherClass } from '@/lib/db/teacher'
import type { TeacherClass, CreateTeacherClassInput } from '@/types/teacher'

export default function ClassesPage() {
  const { user } = useAuth()
  const [classes, setClasses] = useState<TeacherClass[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [formData, setFormData] = useState<CreateTeacherClassInput>({
    class_name: '',
    description: '',
    school_year: '',
  })

  useEffect(() => {
    if (user?.id) {
      loadClasses()
    }
  }, [user?.id])

  async function loadClasses() {
    setLoading(true)
    try {
      const { data, error } = await listTeacherClasses(user!.id)
      if (error) {
        console.error('Error loading classes:', error)
        return
      }
      setClasses(data)
    } catch (err) {
      console.error('Error loading classes:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateClass(e: React.FormEvent) {
    e.preventDefault()
    try {
      const { data, error } = await createTeacherClass(user!.id, formData)
      if (error) {
        console.error('Error creating class:', error)
        return
      }
      if (data) {
        setClasses([data, ...classes])
        setFormData({ class_name: '', description: '', school_year: '' })
        setDialogOpen(false)
        setSuccessMessage('Class created successfully')
        setTimeout(() => setSuccessMessage(''), 3000)
      }
    } catch (err) {
      console.error('Error creating class:', err)
    }
  }

  return (
    <div className="container mx-auto p-6">
      {/* Success Message overlay */}
      {successMessage && (
        <div className="fixed top-4 right-4 z-50 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded shadow-lg flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">My Classes</h1>
          <p className="text-muted-foreground">Create and manage your teacher classes</p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Create New Class
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Class</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateClass} className="space-y-4">
              <div>
                <Label htmlFor="class_name">Class Name</Label>
                <Input
                  id="class_name"
                  placeholder="e.g., Grade 9 - AI Fundamentals"
                  value={formData.class_name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, class_name: e.target.value }))
                  }
                  required
                  maxLength={100}
                />
              </div>
              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your class"
                  value={formData.description || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  maxLength={500}
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="school_year">School Year (Optional)</Label>
                <Input
                  id="school_year"
                  placeholder="e.g., 2024-2025"
                  value={formData.school_year || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, school_year: e.target.value }))}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Create Class</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Classes List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-muted rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded"></div>
                  <div className="h-4 bg-muted rounded w-5/6"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : classes.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-lg font-medium mb-2">No classes created yet</p>
            <p className="text-muted-foreground mb-6">
              Create your first class to start managing students.
            </p>
            <Button onClick={() => setDialogOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Class
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {classes.map((cls) => (
            <Card
              key={cls.id}
              className="hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => (window.location.href = `/teacher/classes/${cls.id}`)}
            >
              <CardHeader>
                <CardTitle className="text-xl">{cls.class_name}</CardTitle>
              </CardHeader>
              <CardContent>
                {cls.school_year && (
                  <p className="text-sm text-muted-foreground mb-2">Year: {cls.school_year}</p>
                )}
                {cls.description && <p className="text-sm mb-4">{cls.description}</p>}
                <Button variant="outline" className="w-full">
                  View Class
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
