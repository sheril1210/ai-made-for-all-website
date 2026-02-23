import { getModuleViewData } from '@/actions/modules'
import { ModuleContent } from '@/components/module-viewer/ModuleContent'
import { ModuleLayout } from '@/components/module-viewer/ModuleLayout'
import { ModuleNavigation } from '@/components/module-viewer/ModuleNavigation'
import { ModuleSidebar } from '@/components/module-viewer/ModuleSidebar'
import { SupplementalFilesList } from '@/components/module-viewer/SupplementalFilesList'
import { Button } from '@/components/ui/button'
import { ModuleRightSidebar } from '@/components/module-viewer/ModuleRightSidebar'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft, Lock } from 'lucide-react'

export const dynamic = 'force-dynamic'
export const revalidate = 0

interface PageProps {
    params: {
        slug: string
        moduleSlug: string
    }
}

export default async function ModulePage({ params }: PageProps) {
    const { data, error, redirect: redirectPath } = await getModuleViewData(params.slug, params.moduleSlug)

    if (redirectPath) {
        redirect(redirectPath)
    }

    if (error || !data) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-slate-50">
                <div className="text-center space-y-4 max-w-md mx-auto">
                    <div className="bg-white p-8 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100">
                        <h1 className="text-2xl font-bold text-slate-900">Unable to load module</h1>
                        <p className="text-slate-600">{error || 'An unexpected error occurred while loading this module.'}</p>
                        <div className="pt-6">
                            <Button asChild variant="outline" className="w-full">
                                <Link href={`/courses/${params.slug}`}>
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Return to Course
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    const {
        course,
        module,
        modules,
        assessments,
        progress,
        currentProgress,
        regionalContent,
        files,
        previousModule,
        nextModule,
        isLocked,
        userId,
        ageGroup
    } = data

    // Handle Locked State
    if (isLocked) {
        return (
            <ModuleLayout
                sidebar={
                    <ModuleSidebar
                        courseTitle={course.title}
                        courseSlug={course.slug}
                        modules={modules}
                        assessments={assessments}
                        progress={progress}
                        currentModuleId={module.id}
                    />
                }
            >
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 animate-in fade-in zoom-in duration-500">
                    <div className="h-24 w-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 ring-1 ring-slate-100 mb-2">
                        <Lock className="h-10 w-10" />
                    </div>
                    <div className="space-y-2 max-w-md mx-auto">
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Module Locked</h2>
                        <p className="text-slate-500 leading-relaxed font-medium">
                            This content is currently locked.
                            <br />
                            Please complete the previous module to unlock it.
                        </p>
                    </div>

                    {previousModule && (
                        <div className="pt-4">
                            <Button asChild size="lg" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-600/20 font-bold">
                                <Link href={`/courses/${course.slug}/modules/${previousModule.slug}`}>
                                    Go to Previous Module
                                </Link>
                            </Button>
                        </div>
                    )}
                </div>
            </ModuleLayout>
        )
    }



    return (
        <ModuleLayout
            sidebar={
                <ModuleSidebar
                    courseTitle={course.title}
                    courseSlug={course.slug}
                    modules={modules}
                    assessments={assessments}
                    progress={progress}
                    currentModuleId={module.id}
                />
            }
            rightSidebar={
                <ModuleRightSidebar
                    moduleId={module.id}
                    courseId={course.id}
                    userId={userId}
                    status={currentProgress?.status || 'not_started'}
                    progressPercentage={currentProgress?.progress_percentage || 0}
                    estimatedDuration={module.estimated_duration}
                    contentType={module.content_type}
                />
            }
        >
            <div className="max-w-4xl mx-auto pb-16">
                {/* Breadcrumbs */}
                <div className="mb-8 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <Link href="/courses" className="hover:text-indigo-600 transition-colors">
                        Courses
                    </Link>
                    <span>/</span>
                    <Link href={`/courses/${course.slug}`} className="hover:text-indigo-600 transition-colors">
                        {course.title}
                    </Link>
                    <span>/</span>
                    <span className="text-slate-900">{module.title}</span>
                </div>

                <ModuleContent
                    module={module}
                    regionalContent={regionalContent}
                    initialProgress={currentProgress}
                    userId={userId}
                    courseId={course.id}
                    files={files}
                    progressList={progress}
                    totalModules={modules.length}
                    ageGroup={ageGroup}
                    assessments={assessments.filter(a => a.module_id === module.id && a.status === 'published')}
                    courseSlug={course.slug}
                />

                <SupplementalFilesList
                    files={files}
                    moduleId={module.id}
                    courseId={course.id}
                />

                <ModuleNavigation
                    courseSlug={course.slug}
                    previousModule={previousModule}
                    nextModule={nextModule}
                    currentModuleId={module.id}
                    courseId={course.id}
                    isCompleted={currentProgress?.status === 'completed'}
                    userId={userId}
                />
            </div>
        </ModuleLayout >
    )
}
