'use client'

import { useEffect, useState, useRef } from 'react'
import { Plus, Edit2, Trash2, Archive, X, Upload, ExternalLink, Eye, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase/client'
import { createLessonPlan, updateLessonPlan, archiveLessonPlan } from '@/lib/db/teacher'
import type { LessonPlan, CreateLessonPlanInput, LessonPlanStatus } from '@/types/teacher'
import type { DreyfusStage } from '@/types/course'

const AGE_GROUPS = ['10-13', '14-17', '18-22']

export default function AdminLessonPlansPage() {
  const [lessonPlans, setLessonPlans] = useState<LessonPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<LessonPlanStatus | 'all'>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false)
  const [planToArchive, setPlanToArchive] = useState<string | null>(null)
  const [editingPlan, setEditingPlan] = useState<LessonPlan | null>(null)
  const [saving, setSaving] = useState(false)
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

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
    status: 'draft'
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

      if (error) throw error
      setLessonPlans(data || [])
    } catch (err: any) {
      toast.error('Error loading lesson plans: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSavePlan(e: React.FormEvent) {
    e.preventDefault()
    
    // Manual Validation
    if (!formData.title.trim()) {
      toast.error('Title is required')
      return
    }
    if (!formData.subject.trim()) {
      toast.error('Subject is required')
      return
    }
    if (formData.age_group.length === 0) {
      toast.error('Please select at least one Age Group')
      return
    }
    if (formData.learning_objectives.length === 0) {
      toast.error('Please add at least one Learning Objective')
      return
    }
    if (!formData.procedure.trim()) {
      toast.error('Lesson Procedure is required')
      return
    }
    if (!formData.duration_minutes || formData.duration_minutes <= 0) {
      toast.error('Please specify a valid Duration')
      return
    }

    setSaving(true)
    try {
      const payload = {
        ...formData,
        file: selectedFile || undefined
      }

      const response = editingPlan 
        ? await updateLessonPlan({ id: editingPlan.id, ...payload })
        : await createLessonPlan(payload)

      if (response.error) throw response.error
      
      toast.success(editingPlan ? 'Lesson plan updated' : 'Lesson plan created')
      setDialogOpen(false)
      setEditingPlan(null)
      resetForm()
      await loadLessonPlans()
    } catch (err: any) {
      toast.error('Error: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  async function onConfirmArchive() {
    if (!planToArchive) return
    try {
      const { error } = await archiveLessonPlan(planToArchive)
      if (error) throw error
      toast.success('Lesson plan archived')
      await loadLessonPlans()
    } catch (err: any) {
      toast.error('Error archiving plan: ' + err.message)
    } finally {
      setArchiveDialogOpen(false)
      setPlanToArchive(null)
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
      status: 'draft'
    })
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function handleEditPlan(plan: LessonPlan) {
    setEditingPlan(plan)
    setFormData({
      title: plan.title,
      description: plan.description || '',
      subject: plan.subject,
      age_group: plan.age_group || [],
      dreyfus_stage: plan.dreyfus_stage,
      duration_minutes: plan.duration_minutes || 0,
      learning_objectives: plan.learning_objectives || [],
      materials_needed: plan.materials_needed || [],
      procedure: plan.procedure,
      assessment_ideas: plan.assessment_ideas || '',
      status: plan.status
    })
    setSelectedFile(null)
    setDialogOpen(true)
  }

  const handleAgeGroupToggle = (group: string) => {
    setFormData(prev => ({
      ...prev,
      age_group: prev.age_group.includes(group)
        ? prev.age_group.filter(g => g !== group)
        : [...prev.age_group, group]
    }))
  }

  const handleListAddItem = (field: 'learning_objectives' | 'materials_needed', value: string) => {
    if (!value.trim()) return
    setFormData(prev => ({
      ...prev,
      [field]: [...(prev[field] || []), value.trim()]
    }))
  }

  const handleListRemoveItem = (field: 'learning_objectives' | 'materials_needed', index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field] || []).filter((_, i) => i !== index)
    }))
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Lesson Plan Management</h1>
          <p className="text-muted-foreground mt-1">Create exhibit-quality teaching resources for your platform</p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            setEditingPlan(null)
            resetForm()
          }
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-sm">
              <Plus className="h-4 w-4" />
              Create Lesson Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">
                {editingPlan ? 'Edit Lesson Plan' : 'Create New Lesson Plan'}
              </DialogTitle>
              <CardDescription>
                Fill out the details below to define a structured lesson plan.
              </CardDescription>
            </DialogHeader>

            <form onSubmit={handleSavePlan} className="space-y-8 pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g. Introduction to AI Ethics"
                    className="h-11"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Subject *</Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData((prev) => ({ ...prev, subject: e.target.value }))}
                    placeholder="e.g. Computer Science"
                    className="h-11"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Provide a brief overview of what this lesson covers..."
                  rows={2}
                  className="resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-3">
                  <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Age Group *</Label>
                  <div className="flex flex-wrap gap-4 pt-1">
                    {AGE_GROUPS.map(group => (
                      <div key={group} className="flex items-center space-x-2 bg-muted/30 px-3 py-2 rounded-lg border border-transparent hover:border-primary/20 transition-colors">
                        <Checkbox 
                          id={`age-${group}`} 
                          checked={formData.age_group.includes(group)}
                          onCheckedChange={() => handleAgeGroupToggle(group)}
                        />
                        <label htmlFor={`age-${group}`} className="text-sm font-medium leading-none cursor-pointer">
                          {group}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dreyfus" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Dreyfus Stage *</Label>
                  <Select
                    value={formData.dreyfus_stage}
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, dreyfus_stage: value as DreyfusStage }))
                    }
                  >
                    <SelectTrigger id="dreyfus" className="h-11">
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

                <div className="space-y-2">
                  <Label htmlFor="duration" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Duration (minutes) *</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="1"
                    value={formData.duration_minutes || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        duration_minutes: parseInt(e.target.value) || 0,
                      }))
                    }
                    className="h-11"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Learning Objectives *</Label>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Add an objective and press Enter..." 
                      className="h-10"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleListAddItem('learning_objectives', (e.target as HTMLInputElement).value)
                          ;(e.target as HTMLInputElement).value = ''
                        }
                      }}
                    />
                  </div>
                  <div className="space-y-2 min-h-[50px]">
                    {(formData.learning_objectives || []).map((obj, i) => (
                      <div key={i} className="flex items-center justify-between bg-secondary/30 group px-4 py-2 rounded-lg border border-transparent hover:border-primary/10 transition-all">
                        <span className="text-sm font-medium">{obj}</span>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm" 
                          className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity" 
                          onClick={() => handleListRemoveItem('learning_objectives', i)}
                        >
                          <X className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                    {formData.learning_objectives.length === 0 && (
                      <p className="text-sm text-muted-foreground/60 italic px-2">No objectives added yet.</p>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Materials Needed</Label>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Add a material and press Enter..." 
                      className="h-10"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleListAddItem('materials_needed', (e.target as HTMLInputElement).value)
                          ;(e.target as HTMLInputElement).value = ''
                        }
                      }}
                    />
                  </div>
                  <div className="space-y-2 min-h-[50px]">
                    {(formData.materials_needed || []).map((mat, i) => (
                      <div key={i} className="flex items-center justify-between bg-secondary/30 group px-4 py-2 rounded-lg border border-transparent hover:border-primary/10 transition-all">
                        <span className="text-sm font-medium">{mat}</span>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm" 
                          className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity" 
                          onClick={() => handleListRemoveItem('materials_needed', i)}
                        >
                          <X className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="procedure" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Procedure *</Label>
                <Textarea
                  id="procedure"
                  value={formData.procedure}
                  onChange={(e) => setFormData((prev) => ({ ...prev, procedure: e.target.value }))}
                  rows={8}
                  className="font-mono text-sm leading-relaxed"
                  required
                  placeholder="Detailed lesson procedure. Supports Markdown formatting for structure."
                />
                <p className="text-[10px] text-muted-foreground">Use Markdown for headings, lists, and emphasis.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="assessment" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Assessment Ideas</Label>
                <Textarea
                  id="assessment"
                  value={formData.assessment_ideas || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, assessment_ideas: e.target.value }))}
                  rows={3}
                  placeholder="Recommendations for gauging student understanding..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end border-t pt-8">
                <div className="space-y-3">
                  <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Lesson Plan PDF</Label>
                  <div className="flex gap-3 items-center">
                    <Input 
                      type="file" 
                      accept=".pdf" 
                      className="hidden" 
                      ref={fileInputRef}
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="flex-1 h-11 gap-2 border-dashed border-2 hover:border-primary hover:bg-primary/5 shadow-sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="h-4 w-4 text-primary" />
                      {selectedFile ? selectedFile.name : 'Upload Lesson Document (PDF only)'}
                    </Button>
                    {selectedFile && (
                      <Button 
                        type="button" 
                        variant="secondary" 
                        size="icon"
                        className="h-11 w-11"
                        onClick={() => {
                          setSelectedFile(null)
                          if (fileInputRef.current) fileInputRef.current.value = ''
                        }}
                      >
                        <X className="h-5 w-5 text-destructive" />
                      </Button>
                    )}
                  </div>
                  {editingPlan?.file_url && !selectedFile && (
                    <p className="text-[11px] text-primary flex items-center gap-1">
                      <ExternalLink className="h-3 w-3" /> Existing document will be kept if no new file uploaded.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="form-status" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Publish Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, status: value as LessonPlanStatus }))
                    }
                  >
                    <SelectTrigger id="form-status" className="h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft (Admin Only)</SelectItem>
                      <SelectItem value="published">Published (Visible to Teachers)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <DialogFooter className="sticky bottom-0 bg-background pt-6 gap-3">
                <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)} className="px-8">
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={saving} 
                  className="px-8 shadow-md"
                >
                  {saving ? 'Processing...' : editingPlan ? 'Save Changes' : 'Create Lesson Plan'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats & Filters Row */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 bg-muted/20 p-4 rounded-xl border border-muted-foreground/10">
        <div className="flex items-center gap-6">
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Filter by Status</p>
            <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as any)}>
              <SelectTrigger className="w-48 bg-background border-none shadow-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Plans</SelectItem>
                <SelectItem value="draft">Drafts</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="h-10 w-[1px] bg-muted-foreground/20 hidden md:block" />

          <div className="space-y-1 hidden sm:block">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Library Stats</p>
            <div className="flex gap-4">
              <div className="flex flex-col">
                <span className="text-lg font-bold leading-none">{lessonPlans.length}</span>
                <span className="text-[10px] text-muted-foreground uppercase">Total</span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold leading-none text-blue-500">{lessonPlans.filter(p => p.status === 'draft').length}</span>
                <span className="text-[10px] text-muted-foreground uppercase">Draft</span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold leading-none text-emerald-500">{lessonPlans.filter(p => p.status === 'published').length}</span>
                <span className="text-[10px] text-muted-foreground uppercase">Live</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Plans Inventory */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-24 bg-muted/40 animate-pulse rounded-xl border border-muted/20"></div>
          ))}
        </div>
      ) : lessonPlans.length === 0 ? (
        <Card className="border-dashed border-2 bg-muted/10 py-20 flex flex-col items-center">
          <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-6">
            <Eye className="h-8 w-8 text-muted-foreground/40" />
          </div>
          <h3 className="text-xl font-semibold text-muted-foreground">Quiet in the library...</h3>
          <p className="text-muted-foreground max-w-sm text-center mt-2 px-6">
            {filterStatus === 'all'
              ? 'Start building your teaching resource library by creating your first lesson plan.'
              : `You don't have any lesson plans currently marked as "${filterStatus}".`}
          </p>
          <Button variant="link" className="mt-4" onClick={() => setFilterStatus('all')}>
            Clear filters
          </Button>
        </Card>
      ) : (
        <div className="rounded-xl border shadow-sm overflow-hidden bg-background">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-[40%] pl-6">Resource Title & Scope</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>Target Age</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right pr-6">Management</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lessonPlans.map((plan) => (
                <TableRow key={plan.id} className="group hover:bg-muted/30 transition-colors border-b last:border-0">
                  <TableCell className="py-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <span className="text-primary font-bold">{plan.subject.charAt(0).toUpperCase()}</span>
                      </div>
                      <div className="min-w-0">
                        <Link href={`/admin/lesson-plans/${plan.id}`} className="font-bold hover:text-primary hover:underline transition-all line-clamp-1 truncate block">
                          {plan.title}
                        </Link>
                        <span className="text-xs text-muted-foreground uppercase tracking-widest block mt-0.5">{plan.subject}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize font-medium border-primary/20 bg-primary/5 text-primary">
                      {plan.dreyfus_stage}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {plan.age_group?.map(g => (
                        <span key={g} className="text-[11px] font-semibold px-2 py-0.5 rounded bg-secondary text-secondary-foreground">{g}</span>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-sm">
                      <span className="font-medium">{plan.duration_minutes || '-'}</span>
                      <span className="text-[10px] text-muted-foreground uppercase">min</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                       <span className={`h-2 w-2 rounded-full ${
                        plan.status === 'published' ? 'bg-emerald-500' : 
                        plan.status === 'draft' ? 'bg-blue-500' : 'bg-slate-400'
                       }`} />
                       <span className={`text-xs font-bold uppercase tracking-tight ${
                        plan.status === 'published' ? 'text-emerald-700' : 
                        plan.status === 'draft' ? 'text-blue-700' : 'text-slate-500'
                       }`}>
                         {plan.status}
                       </span>
                    </div>
                  </TableCell>
                  <TableCell className="pr-6">
                    <div className="flex justify-end items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                      <Link href={`/admin/lesson-plans/${plan.id}`}>
                        <Button variant="ghost" size="icon" className="h-9 w-9" title="Manage Supplemental Resources">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9"
                        onClick={() => handleEditPlan(plan)}
                        title="Edit Plan"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      {plan.status !== 'archived' && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          onClick={() => {
                            setPlanToArchive(plan.id)
                            setArchiveDialogOpen(true)
                          }}
                          title="Archive Plan"
                        >
                          <Archive className="h-4 w-4" />
                        </Button>
                      )}
                      <ChevronRight className="h-4 w-4 text-muted-foreground/40 ml-1" />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Archive Confirmation Dialog */}
      <Dialog open={archiveDialogOpen} onOpenChange={setArchiveDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader className="pt-4 flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mb-4">
              <Archive className="h-6 w-6 text-destructive" />
            </div>
            <DialogTitle className="text-xl">Archive this Lesson Plan?</DialogTitle>
            <CardDescription className="text-balance leading-relaxed">
              Archiving will hide this resource from the teacher-facing library immediately. You can restore it later by changing its status to Published.
            </CardDescription>
          </DialogHeader>
          <DialogFooter className="mt-8 flex gap-3 sm:justify-center">
            <Button variant="outline" onClick={() => setArchiveDialogOpen(false)} className="flex-1 max-w-[120px]">
              Go Back
            </Button>
            <Button variant="destructive" onClick={onConfirmArchive} className="flex-1 max-w-[150px]">
              Yes, Archive 
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
