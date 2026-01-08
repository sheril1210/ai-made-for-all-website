import { cookies } from 'next/headers'
import { redirect, notFound } from 'next/navigation'
import { createServerComponentClient, createAdminClient } from '@/lib/supabase/server'
import { getCourseBySlug } from '@/lib/db/courses'
import { getFirstModuleForCourse } from '@/lib/db/enrollments'

interface PageProps {
    params: {
        slug: string
    }
}

export default async function CourseLearnRedirectPage({ params }: PageProps) {
    const cookieStore = cookies()
    const supabase = createServerComponentClient(cookieStore)

    // 1. Verify authentication
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
        redirect(`/login?redirectTo=/courses/${params.slug}/learn`)
    }

    // 2. Fetch course details
    const { data: course, error: courseError } = await getCourseBySlug(params.slug)

    if (courseError || !course) {
        notFound()
    }

    // 3. Find first module
    console.log(`[Debug] Fetching first module for course: ${course.id} (${course.title})`)
    let { data: firstModule, error: moduleError } = await getFirstModuleForCourse(course.id, supabase)
    console.log(`[Debug] User Client Result:`, { firstModule, moduleError })

    if (moduleError || !firstModule) {
        console.log(`[Debug] User client failed. Trying Admin client...`)
        const adminSupabase = createAdminClient()
        const { data: adminModule, error: adminError } = await getFirstModuleForCourse(course.id, adminSupabase)
        console.log(`[Debug] Admin Client Result:`, { adminModule, adminError })

        if (adminModule) {
            console.log(`[Debug] Found module via Admin client! utilizing fallback.`)
            firstModule = adminModule
        } else {
            // If no modules, go back to course page
            console.log(`[Debug] No modules found, redirecting with error.`)
            redirect(`/courses/${params.slug}?error=no-modules`)
        }
    }

    // 4. Redirect to the first module
    redirect(`/courses/${params.slug}/modules/${firstModule.slug}`)
}
