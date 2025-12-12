/**
 * Admin Lesson Plan Management Interface
 * Epic 8: Teacher Resources & Class Management
 * Story 8.8: Admin Lesson Plan Management Interface
 */

'use client'

import { useEffect, useState } from 'react'
import { Plus, Edit2, Trash2, Archive } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { supabase } from '@/lib/supabase/client'
import { createLessonPlan, updateLessonPlan, archiveLessonPlan } from '@/lib/db/teacher'
import type { LessonPlan, CreateLessonPlanInput, LessonPlanStatus } from '@/types/teacher'
import type { DreyfusStage } from '@/types/course'

export default function AdminLessonPlansPage() {
  const [lessonPlans, setLessonPlans] = useState<LessonPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<LessonPlanStatus | 'all'>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingPlan, setEditingPlan] = useState<LessonPlan | null>(null)
  const [formData, setFormData] = useState<CreateLessonPlanInput>({
    title: '',
    description: '',
    subject: '',
    age_group: [],
    dreyfus_stage: 'beginner',
    duration_minutes: 0,
    learning_objectives: [],
    materials_needed: [],
    procedure: '',
    assessment_ideas: '',
  })

  useEffect(() => {
    loadLessonPlans()
  }, [filterStatus])

  async function loadLessonPlans() {
    setLoading(true)
    try {
      let query = supabase
        .from('lesson_plans')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false })

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus)
      }

      const { data, error } = await query

      if (error) {
        console.error('Error loading lesson plans:', error)
        return
      }

      setLessonPlans(data || [])
    } catch (err) {
      console.error('Error loading lesson plans:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSavePlan(e: React.FormEvent) {
    e.preventDefault()

    try {
      if (editingPlan) {
        const { error } = await updateLessonPlan({
          id: editingPlan.id,
          ...formData,
        })
        if (error) {
          console.error('Error updating plan:', error)
          return
        }
      } else {
        const { error } = await createLessonPlan(formData)
        if (error) {
          console.error('Error creating plan:', error)
          return
        }
      }

      setDialogOpen(false)
      setEditingPlan(null)
      resetForm()
      await loadLessonPlans()
    } catch (err) {
      console.error('Error saving plan:', err)
    }
  }

  async function handleArchivePlan(planId: string) {
    if (!confirm('Are you sure you want to archive this lesson plan?')) return

    try {
      const { error } = await archiveLessonPlan(planId)
      if (error) {
        console.error('Error archiving plan:', error)
        return
      }
      await loadLessonPlans()
    } catch (err) {
      console.error('Error archiving plan:', err)
    }
  }

  function resetForm() {
    setFormData({
      title: '',
      description: '',
      subject: '',
      age_group: [],
      dreyfus_stage: 'beginner',
      duration_minutes: 0,
      learning_objectives: [],
      materials_needed: [],
      procedure: '',
      assessment_ideas: '',
    })
  }

  function handleEditPlan(plan: LessonPlan) {
    setEditingPlan(plan)
    setFormData({
      title: plan.title,
      description: plan.description || '',
      subject: plan.subject,
      age_group: plan.age_group,
      dreyfus_stage: plan.dreyfus_stage,
      duration_minutes: plan.duration_minutes || 0,
      learning_objectives: plan.learning_objectives,
      materials_needed: plan.materials_needed || [],
      procedure: plan.procedure,
      assessment_ideas: plan.assessment_ideas || '',
    })
    setDialogOpen(true)
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Lesson Plans</h1>
          <p className="text-muted-foreground">Manage teaching resources for your platform</p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" onClick={() => {
              setEditingPlan(null)
              resetForm()
            }}>
              <Plus className="h-4 w-4" />
              Create Lesson Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-screen overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingPlan ? 'Edit Lesson Plan' : 'Create Lesson Plan'}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSavePlan} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="subject">Subject *</Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData((prev) => ({ ...prev, subject: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="dreyfus">Dreyfus Stage *</Label>
                  <Select
                    value={formData.dreyfus_stage}
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, dreyfus_stage: value as DreyfusStage }))
                    }
                  >
                    <SelectTrigger id="dreyfus">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="competent">Competent</SelectItem>
                      <SelectItem value="proficient">Proficient</SelectItem>
                      <SelectItem value="expert">Expert</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="duration">Duration (minutes)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={formData.duration_minutes || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        duration_minutes: parseInt(e.target.value) || 0,
                      }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select defaultValue="draft">
                    <SelectTrigger id="status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="procedure">Procedure *</Label>
                <Textarea
                  id="procedure"
                  value={formData.procedure}
                  onChange={(e) => setFormData((prev) => ({ ...prev, procedure: e.target.value }))}
                  rows={4}
                  required
                  placeholder="Enter lesson procedure (markdown supported)"
                />
              </div>

              <div>
                <Label htmlFor="assessment">Assessment Ideas</Label>
                <Textarea
                  id="assessment"
                  value={formData.assessment_ideas || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, assessment_ideas: e.target.value }))}
                  rows={2}
                />
              </div>

              <div className="flex gap-2 justify-end pt-4">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingPlan ? 'Update' : 'Create'} Lesson Plan
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filter */}
      <div className="mb-6">
        <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as any)}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Plans</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Lesson Plans Table */}
      {loading ? (
        <Card className="animate-pulse">
          <CardContent className="pt-6 space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-muted rounded"></div>
            ))}
          </CardContent>
        </Card>
      ) : lessonPlans.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-lg font-medium mb-2">No lesson plans found</p>
            <p className="text-muted-foreground">
              {filterStatus === 'all'
                ? 'Create your first lesson plan to get started.'
                : 'No lesson plans with this status.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lessonPlans.map((plan) => (
                  <TableRow key={plan.id}>
                    <TableCell className="font-medium">{plan.title}</TableCell>
                    <TableCell>{plan.subject}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{plan.dreyfus_stage}</Badge>
                    </TableCell>
                    <TableCell>
                      {plan.duration_minutes ? `${plan.duration_minutes} min` : '-'}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          plan.status === 'published'
                            ? 'default'
                            : plan.status === 'draft'
                            ? 'secondary'
                            : 'outline'
                        }
                      >
                        {plan.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditPlan(plan)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleArchivePlan(plan.id)}
                      >
                        <Archive className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
