/**
 * Lesson Plan Detail View & Download
 * Epic 8: Teacher Resources & Class Management
 * Story 8.3: Lesson Plan Detail View & Download
 */

'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Download, ArrowLeft, FileText, Presentation, FileCode, ImageIcon, File as FileIcon, CheckCircle2, AlertCircle, Clock, GraduationCap, Target, BookOpen, Layers } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { getLessonPlanById, logResourceDownload } from '@/lib/db/teacher'
import { supabase } from '@/lib/supabase/client'
import type { LessonPlanWithResources, ResourceType } from '@/types/teacher'
import { cn } from '@/lib/utils'

export default function LessonPlanDetailPage() {
  const params = useParams()
  const router = useRouter()
  const planId = params.id as string

  const [plan, setPlan] = useState<LessonPlanWithResources | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [downloadingPlan, setDownloadingPlan] = useState(false)
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null)
  const [downloadingResource, setDownloadingResource] = useState<string | null>(null)

  useEffect(() => {
    loadLessonPlan()
  }, [planId])

  async function loadLessonPlan() {
    setLoading(true)
    setError(null)
    try {
      const { data, error: err } = await getLessonPlanById(planId)
      if (err) {
        setError(err.message)
        return
      }
      setPlan(data)
    } catch (err) {
      setError('Failed to load lesson plan')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function downloadLessonPlan() {
    if (!plan?.file_url) return

    setDownloadingPlan(true)
    setDownloadSuccess(null)
    try {
      const { data, error } = await supabase.storage
        .from('lesson-plans')
        .download(plan.file_url.replace('lesson-plans/', ''))

      if (error) {
        setError('Download failed: ' + error.message)
        return
      }

      // Create download link
      const url = window.URL.createObjectURL(data)
      const link = document.createElement('a')
      link.href = url
      const safeTitle = plan.title.replace(/\s+/g, '_')
      link.download = `${safeTitle}_lesson_plan.pdf`
      document.body.appendChild(link)
      link.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(link)

      setDownloadSuccess(`Downloaded: ${plan.title}_lesson_plan.pdf`)
      setTimeout(() => setDownloadSuccess(null), 5000)

      // Log download
      const { data: userData } = await supabase.auth.getUser()
      if (userData.user) {
        await logResourceDownload(
          userData.user.id,
          'lesson_plan',
          planId
        )
      }
    } catch (err) {
      setError('Failed to download lesson plan')
      console.error(err)
    } finally {
      setDownloadingPlan(false)
    }
  }

  async function downloadResource(resourceId: string, fileUrl: string, filename: string) {
    setDownloadingResource(resourceId)
    setDownloadSuccess(null)
    try {
      const { data, error } = await supabase.storage
        .from('lesson-resources')
        .download(fileUrl.replace('lesson-resources/', ''))

      if (error) {
        setError('Resource download failed: ' + error.message)
        return
      }

      const url = window.URL.createObjectURL(data)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(link)

      setDownloadSuccess(`Downloaded: ${filename}`)
      setTimeout(() => setDownloadSuccess(null), 5000)

      // Log download
      const { data: userData } = await supabase.auth.getUser()
      if (userData.user) {
        await logResourceDownload(
          userData.user.id,
          'lesson_resource',
          resourceId
        )
      }
    } catch (err) {
      setError('Failed to download resource')
      console.error(err)
    } finally {
      setDownloadingResource(null)
    }
  }

  const getResourceIcon = (type: ResourceType) => {
    switch (type) {
      case 'pdf': return <FileText className="h-5 w-5 text-red-500" />
      case 'pptx': return <Presentation className="h-5 w-5 text-orange-500" />
      case 'docx': return <BookOpen className="h-5 w-5 text-blue-500" />
      case 'image': return <ImageIcon className="h-5 w-5 text-purple-500" />
      default: return <FileIcon className="h-5 w-5 text-slate-500" />
    }
  }

  const getDreyfusColor = (stage: string) => {
    switch (stage.toLowerCase()) {
      case 'beginner': return 'bg-emerald-100 text-emerald-700 border-emerald-200'
      case 'intermediate': return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'competent': return 'bg-indigo-100 text-indigo-700 border-indigo-200'
      case 'proficient': return 'bg-violet-100 text-violet-700 border-violet-200'
      case 'expert': return 'bg-amber-100 text-amber-700 border-amber-200'
      default: return 'bg-slate-100 text-slate-700 border-slate-200'
    }
  }

  if (loading) {
    return (
      <div className="container max-w-5xl mx-auto p-6 md:p-8 animate-in fade-in duration-500">
        <Button variant="ghost" onClick={() => router.back()} className="mb-6 hover:bg-slate-100">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Library
        </Button>
        <div className="space-y-4">
          <div className="h-12 bg-muted rounded w-3/4"></div>
          <div className="h-6 bg-muted rounded w-1/2"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    )
  }

  if (error || !plan) {
    return (
      <div className="container max-w-5xl mx-auto p-6 md:p-8">
        <Button variant="ghost" onClick={() => router.back()} className="mb-6 hover:bg-slate-100">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Library
        </Button>
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <p className="text-red-700 font-medium">{error || 'Lesson plan not found'}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container max-w-5xl mx-auto p-6 md:p-8 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Notifications */}
      {downloadSuccess && (
        <div role="alert" className="fixed top-6 right-6 z-50 animate-in slide-in-from-right-full">
          <div className="bg-emerald-600 text-white px-4 py-3 rounded-lg shadow-2xl flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5" />
            <span className="font-medium">{downloadSuccess}</span>
          </div>
        </div>
      )}

      {/* Back Button */}
      <Button 
        variant="ghost" 
        onClick={() => router.back()} 
        className="mb-8 hover:bg-slate-100 transition-all -ml-2"
        aria-label="Back to lesson plan library"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Library
      </Button>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-10">
        <div className="space-y-4 flex-1">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            {plan.title}
          </h1>

          <div className="flex flex-wrap gap-2 pt-2">
            <Badge variant="outline" className="px-3 py-1 bg-white border-slate-200 text-slate-600 font-medium flex items-center gap-1.5 shadow-sm">
              <Layers className="h-3.5 w-3.5" />
              {plan.subject}
            </Badge>
            {plan.age_group.map((age) => (
              <Badge key={age} variant="secondary" className="px-3 py-1 bg-slate-100 text-slate-700 border-none font-medium shadow-sm">
                Age: {age}
              </Badge>
            ))}
            <Badge className={cn("px-3 py-1 font-semibold shadow-sm border", getDreyfusColor(plan.dreyfus_stage))}>
              <GraduationCap className="h-3.5 w-3.5 mr-1.5" />
              {plan.dreyfus_stage}
            </Badge>
            {plan.duration_minutes && (
              <Badge variant="outline" className="px-3 py-1 bg-white border-slate-200 text-slate-600 font-medium flex items-center gap-1.5 shadow-sm">
                <Clock className="h-3.5 w-3.5" />
                {plan.duration_minutes} minutes
              </Badge>
            )}
          </div>
        </div>

        <div className="shrink-0">
          <Button
            onClick={downloadLessonPlan}
            disabled={downloadingPlan || !plan.file_url}
            size="lg"
            className="w-full md:w-auto gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg hover:shadow-indigo-500/30 transition-all duration-300"
            aria-label="Download lesson plan PDF"
          >
            <Download className={cn("h-5 w-5", downloadingPlan && "animate-bounce")} />
            {downloadingPlan ? 'Preparing PDF...' : 'Download Lesson Plan PDF'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-12">
        {/* Overview Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <BookOpen className="h-6 w-6 text-indigo-600" />
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight text-uppercase">Overview</h2>
          </div>
          <p className="text-xl leading-relaxed text-slate-600 font-normal max-w-4xl">
            {plan.description}
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Learning Objectives */}
          <section className="space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <Target className="h-6 w-6 text-indigo-600" />
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Learning Objectives</h2>
            </div>
            <ul className="space-y-4">
              {plan.learning_objectives.map((obj, idx) => (
                <li key={idx} className="flex gap-4 items-start group">
                  <div className="mt-1 flex-shrink-0 w-6 h-6 rounded-full bg-indigo-50 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                    <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                  </div>
                  <span className="text-lg text-slate-700 leading-snug">{obj}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Materials Needed */}
          <section className="space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <Layers className="h-6 w-6 text-indigo-600" />
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Materials Needed</h2>
            </div>
            {plan.materials_needed && plan.materials_needed.length > 0 ? (
              <ul className="space-y-4">
                {plan.materials_needed.map((material, idx) => (
                  <li key={idx} className="flex gap-4 items-start group">
                    <div className="mt-1 flex-shrink-0 w-6 h-6 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-slate-100 transition-colors">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                    </div>
                    <span className="text-lg text-slate-700 leading-snug">{material}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-500 italic">No specific materials listed.</p>
            )}
          </section>
        </div>

        {/* Procedure Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <Clock className="h-6 w-6 text-indigo-600" />
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Procedure</h2>
          </div>
          <Card className="border-slate-100 bg-slate-50 shadow-none">
            <CardContent className="p-6 md:p-8">
              <div 
                className="prose prose-slate prose-lg max-w-none 
                prose-headings:text-slate-900 prose-headings:font-bold
                prose-p:text-slate-700 prose-p:leading-relaxed
                prose-li:text-slate-700 prose-strong:text-slate-900
                dark:prose-invert"
              >
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {plan.procedure}
                </ReactMarkdown>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Assessment Ideas */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <GraduationCap className="h-6 w-6 text-indigo-600" />
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Assessment Ideas</h2>
          </div>
          {plan.assessment_ideas ? (
            <div className="bg-white border rounded-xl p-6 md:p-8 shadow-sm border-slate-100 text-lg leading-relaxed text-slate-700">
              {plan.assessment_ideas}
            </div>
          ) : (
            <p className="text-slate-500 italic">No assessment ideas provided.</p>
          )}
        </section>

        {/* Downloadable Resources */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <Download className="h-6 w-6 text-indigo-600" />
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Downloadable Resources</h2>
          </div>
          {plan.resources && plan.resources.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plan.resources.map((resource) => {
                const sizeInMB = (resource.file_size_bytes / (1024 * 1024)).toFixed(2)
                
                return (
                  <div
                    key={resource.id}
                    className="flex items-center justify-between p-5 bg-white border border-slate-100 rounded-xl hover:shadow-md hover:border-indigo-100 transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-slate-50 flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                        {getResourceIcon(resource.resource_type)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{resource.title}</p>
                        <p className="text-sm text-slate-500 font-medium uppercase tracking-wider">{resource.resource_type} • {sizeInMB} MB</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full h-10 w-10 transition-all"
                      onClick={() =>
                        downloadResource(resource.id, resource.file_url, resource.title)
                      }
                      disabled={downloadingResource === resource.id}
                      aria-label={`Download ${resource.title}`}
                    >
                      {downloadingResource === resource.id ? (
                        <Clock className="h-5 w-5 animate-spin" />
                      ) : (
                        <Download className="h-5 w-5" />
                      )}
                    </Button>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-slate-500 italic">No resources attached to this lesson plan.</p>
          )}
        </section>
      </div>

      {/* Footer message */}
      <div className="mt-16 text-center text-slate-400 font-medium print:hidden">
        <p>This lesson plan is part of the AI Made For All teacher resource library.</p>
      </div>

      <style jsx global>{`
        @media print {
          .container { max-width: 100% !important; padding: 0 !important; }
          button, .print-hide, .notifications { display: none !important; }
          .badge { border: 1px solid #ccc !important; }
          body { background: white !important; }
        }
      `}</style>
    </div>
  )
}
