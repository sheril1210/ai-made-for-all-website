'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { 
  ArrowLeft, 
  Upload, 
  Trash2, 
  FileText, 
  FileBox, 
  Image as ImageIcon, 
  Download, 
  Plus, 
  X, 
  Loader2,
  FileCode,
  FileQuestion,
  ExternalLink
} from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase/client'
import { getLessonPlanById, addLessonPlanResource, deleteLessonPlanResource } from '@/lib/db/teacher'
import type { LessonPlanWithResources, LessonPlanResource, ResourceType } from '@/types/teacher'
import { formatFileSize } from '@/lib/storage/upload'

export default function AdminLessonPlanDetailPage() {
  const params = useParams()
  const router = useRouter()
  const lessonPlanId = params.id as string

  const [lessonPlan, setLessonPlan] = useState<LessonPlanWithResources | null>(null)
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [resourceData, setResourceData] = useState({
    title: '',
    type: 'pdf' as ResourceType
  })

  useEffect(() => {
    loadLessonPlan()
  }, [lessonPlanId])

  async function loadLessonPlan() {
    setLoading(true)
    try {
      const { data, error } = await getLessonPlanById(lessonPlanId, true)
      if (error) throw error
      setLessonPlan(data)
    } catch (err: any) {
      toast.error('Error loading lesson plan: ' + err.message)
      router.push('/admin/lesson-plans')
    } finally {
      setLoading(false)
    }
  }

  async function handleAddResource(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedFile || !resourceData.title) return

    setUploading(true)
    try {
      const { data, error } = await addLessonPlanResource(
        lessonPlanId,
        resourceData.title,
        resourceData.type,
        selectedFile
      )

      if (error) throw error
      
      toast.success('Resource added successfully')
      setModalOpen(false)
      resetModal()
      await loadLessonPlan()
    } catch (err: any) {
      toast.error('Failed to upload resource: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  async function handleDeleteResource(resource: LessonPlanResource) {
    if (!confirm('Are you sure you want to delete this resource?')) return

    try {
      const { error } = await deleteLessonPlanResource(resource)
      if (error) throw error
      toast.success('Resource removed')
      await loadLessonPlan()
    } catch (err: any) {
      toast.error('Failed to delete resource: ' + err.message)
    }
  }

  function resetModal() {
    setResourceData({ title: '', type: 'pdf' })
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const getResourceIcon = (type: ResourceType) => {
    switch (type) {
      case 'pdf': return <FileText className="h-5 w-5 text-red-500" />
      case 'pptx': return <FileBox className="h-5 w-5 text-orange-500" />
      case 'docx': return <FileCode className="h-5 w-5 text-blue-500" />
      case 'image': return <ImageIcon className="h-5 w-5 text-emerald-500" />
      default: return <FileQuestion className="h-5 w-5 text-slate-500" />
    }
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!lessonPlan) return null

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      <div className="mb-8 flex items-center gap-4">
        <Link href="/admin/lesson-plans">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{lessonPlan.title}</h1>
          <p className="text-muted-foreground mt-1">Resource Management & Content Details</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Detail Sidebar */}
        <div className="space-y-6">
          <Card className="shadow-sm border-muted-foreground/10">
            <CardHeader className="bg-muted/30 pb-4 rounded-t-lg">
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">General Info</CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div>
                <Label className="text-[10px] font-bold uppercase text-muted-foreground">Subject</Label>
                <p className="text-sm font-semibold">{lessonPlan.subject}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">Stage</Label>
                  <div><Badge variant="outline" className="capitalize">{lessonPlan.dreyfus_stage}</Badge></div>
                </div>
                <div>
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">Duration</Label>
                  <p className="text-sm font-semibold">{lessonPlan.duration_minutes} min</p>
                </div>
              </div>
              <div>
                <Label className="text-[10px] font-bold uppercase text-muted-foreground">Age Groups</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {lessonPlan.age_group?.map(g => (
                    <Badge key={g} variant="secondary" className="text-[10px]">{g}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <Label className="text-[10px] font-bold uppercase text-muted-foreground">Status</Label>
                <div className="mt-1">
                  <Badge 
                    variant={lessonPlan.status === 'published' ? 'default' : 'secondary'}
                    className="h-5 text-[10px]"
                  >
                    {lessonPlan.status}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {lessonPlan.file_url && (
            <Card className="bg-primary/5 border-primary/20 shadow-none">
              <CardContent className="pt-6 pb-6 text-center">
                <FileText className="h-10 w-10 text-primary mx-auto mb-3" />
                <h4 className="font-bold text-sm">Main Lesson Plan</h4>
                <p className="text-xs text-muted-foreground mt-1 mb-4">Master PDF document for this lesson.</p>
                <Button variant="default" size="sm" className="w-full gap-2" asChild>
                  <a href={supabase.storage.from('lesson-plans').getPublicUrl(lessonPlan.file_url).data.publicUrl} target="_blank" rel="noreferrer">
                    <Download className="h-4 w-4" />
                    Download PDF
                  </a>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Resource Management */}
        <div className="md:col-span-2 space-y-6">
          <Card className="shadow-lg border-primary/10">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Supplemental Resources</CardTitle>
                <CardDescription>Extra materials for teachers (worksheets, slides, images)</CardDescription>
              </div>
              <Dialog open={modalOpen} onOpenChange={(open) => {
                setModalOpen(open)
                if(!open) resetModal()
              }}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Resource
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Upload Supplemental Resource</DialogTitle>
                    <DialogDescription>Add a file to this lesson plan for teachers to download.</DialogDescription>
                  </DialogHeader>

                  <form onSubmit={handleAddResource} className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label htmlFor="res-title">Resource Title *</Label>
                      <Input 
                        id="res-title"
                        value={resourceData.title}
                        onChange={(e) => setResourceData(prev => ({...prev, title: e.target.value}))}
                        placeholder="e.g. Workshop Activity Sheet"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="res-type">Type *</Label>
                      <Select 
                        value={resourceData.type}
                        onValueChange={(v) => setResourceData(prev => ({...prev, type: v as ResourceType}))}
                      >
                        <SelectTrigger id="res-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pdf">PDF Document</SelectItem>
                          <SelectItem value="pptx">PowerPoint Presentation</SelectItem>
                          <SelectItem value="docx">Word Document</SelectItem>
                          <SelectItem value="image">Image / Graphic</SelectItem>
                          <SelectItem value="other">Other Material</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>File *</Label>
                      <div className="flex gap-2">
                        <Input 
                          type="file" 
                          className="hidden" 
                          ref={fileInputRef}
                          onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                        />
                        <Button 
                          type="button" 
                          variant="outline" 
                          className="w-full h-10 border-dashed border-2"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          {selectedFile ? selectedFile.name : 'Select File'}
                        </Button>
                        {selectedFile && (
                          <Button 
                            type="button" 
                            variant="ghost" 
                            size="icon"
                            onClick={() => {
                              setSelectedFile(null)
                              if (fileInputRef.current) fileInputRef.current.value = ''
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>

                    <DialogFooter className="pt-4 gap-2">
                      <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
                      <Button type="submit" disabled={uploading || !selectedFile || !resourceData.title}>
                        {uploading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            Uploading...
                          </>
                        ) : 'Upload Resource'}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {lessonPlan.resources.length === 0 ? (
                  <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed">
                    <FileBox className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No supplemental resources added yet.</p>
                  </div>
                ) : (
                  lessonPlan.resources.map(res => (
                    <div key={res.id} className="flex items-center justify-between p-4 bg-background rounded-xl border group hover:border-primary/30 hover:shadow-sm transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                          {getResourceIcon(res.resource_type)}
                        </div>
                        <div>
                          <h5 className="font-bold text-sm">{res.title}</h5>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">{res.resource_type}</span>
                            <span className="text-muted-foreground/30">•</span>
                            <span className="text-[10px] text-muted-foreground uppercase">{formatFileSize(res.file_size_bytes)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8" 
                          title="Download"
                          asChild
                        >
                          <a href={supabase.storage.from('lesson-resources').getPublicUrl(res.file_url).data.publicUrl} target="_blank" rel="noreferrer">
                            <Download className="h-4 w-4" />
                          </a>
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-destructive hover:bg-destructive/10" 
                          title="Delete"
                          onClick={() => handleDeleteResource(res)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Procedural Overview */}
          <Card className="shadow-sm border-muted-foreground/10">
            <CardHeader>
              <CardTitle>Lesson Procedure Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/30 rounded-lg p-6 font-mono text-sm whitespace-pre-wrap leading-relaxed">
                {lessonPlan.procedure}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
