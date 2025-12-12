/**
 * Lesson Plan Detail View & Download
 * Epic 8: Teacher Resources & Class Management
 * Story 8.3: Lesson Plan Detail View & Download
 */

'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Download, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { getLessonPlanById, logResourceDownload } from '@/lib/db/teacher'
import { supabase } from '@/lib/supabase/client'
import type { LessonPlanWithResources } from '@/types/teacher'

export default function LessonPlanDetailPage() {
  const params = useParams()
  const router = useRouter()
  const planId = params.id as string

  const [plan, setPlan] = useState<LessonPlanWithResources | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [downloadingPlan, setDownloadingPlan] = useState(false)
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
      link.download = `${plan.title.replace(/\s+/g, '_')}_lesson_plan.pdf`
      document.body.appendChild(link)
      link.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(link)

      // Log download (optional)
      await logResourceDownload(
        (await supabase.auth.getUser()).data.user?.id || '',
        'lesson_plan',
        planId
      )
    } catch (err) {
      setError('Failed to download lesson plan')
      console.error(err)
    } finally {
      setDownloadingPlan(false)
    }
  }

  async function downloadResource(resourceId: string, fileUrl: string, filename: string) {
    setDownloadingResource(resourceId)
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

      // Log download
      await logResourceDownload(
        (await supabase.auth.getUser()).data.user?.id || '',
        'lesson_resource',
        resourceId
      )
    } catch (err) {
      setError('Failed to download resource')
      console.error(err)
    } finally {
      setDownloadingResource(null)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <Button variant="ghost" onClick={() => router.back()} className="mb-6">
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
      <div className="container mx-auto p-6">
        <Button variant="ghost" onClick={() => router.back()} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Library
        </Button>
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive font-medium">{error || 'Lesson plan not found'}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6">
      {/* Back Button */}
      <Button variant="ghost" onClick={() => router.back()} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Library
      </Button>

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-4xl font-bold mb-4">{plan.title}</h1>

        <div className="flex flex-wrap gap-2 mb-4">
          {plan.age_group.map((age) => (
            <Badge key={age} variant="secondary">
              Age: {age}
            </Badge>
          ))}
          <Badge variant="default">{plan.subject}</Badge>
          <Badge variant="outline">{plan.dreyfus_stage}</Badge>
          {plan.duration_minutes && (
            <Badge variant="outline">{plan.duration_minutes} minutes</Badge>
          )}
        </div>

        <div className="flex justify-end gap-2">
          {plan.file_url && (
            <Button
              onClick={downloadLessonPlan}
              disabled={downloadingPlan}
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              {downloadingPlan ? 'Downloading...' : 'Download Lesson Plan PDF'}
            </Button>
          )}
        </div>
      </div>

      <Separator className="my-6" />

      {/* Overview */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Overview</h2>
        <p className="text-lg text-muted-foreground">{plan.description}</p>
      </div>

      {/* Learning Objectives */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Learning Objectives</h2>
        <ul className="space-y-2">
          {plan.learning_objectives.map((obj, idx) => (
            <li key={idx} className="flex gap-3">
              <span className="font-bold text-primary">•</span>
              <span>{obj}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Materials Needed */}
      {plan.materials_needed && plan.materials_needed.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Materials Needed</h2>
          <ul className="space-y-2">
            {plan.materials_needed.map((material, idx) => (
              <li key={idx} className="flex gap-3">
                <span className="font-bold text-primary">•</span>
                <span>{material}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Separator className="my-6" />

      {/* Procedure */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Procedure</h2>
        <div className="prose prose-sm max-w-none dark:prose-invert">
          <div dangerouslySetInnerHTML={{ __html: plan.procedure }} />
        </div>
      </div>

      <Separator className="my-6" />

      {/* Assessment Ideas */}
      {plan.assessment_ideas && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Assessment Ideas</h2>
          <p className="text-lg">{plan.assessment_ideas}</p>
        </div>
      )}

      {/* Downloadable Resources */}
      {plan.resources && plan.resources.length > 0 && (
        <>
          <Separator className="my-6" />
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Downloadable Resources</h2>
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {plan.resources.map((resource) => {
                    const sizeInMB = (resource.file_size_bytes / (1024 * 1024)).toFixed(2)
                    const icon = {
                      pdf: '📄',
                      pptx: '📊',
                      docx: '📝',
                      image: '🖼️',
                      other: '📁',
                    }[resource.resource_type] || '📁'

                    return (
                      <div
                        key={resource.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-2xl">{icon}</span>
                          <div>
                            <p className="font-medium">{resource.title}</p>
                            <p className="text-sm text-muted-foreground">{sizeInMB} MB</p>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            downloadResource(resource.id, resource.file_url, resource.title)
                          }
                          disabled={downloadingResource === resource.id}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          {downloadingResource === resource.id ? 'Downloading...' : 'Download'}
                        </Button>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* Error Message */}
      {error && (
        <Card className="border-destructive mt-6">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
