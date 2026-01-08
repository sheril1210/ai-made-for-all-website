/**
 * Public Course Catalog
 * Story 3.6: Public Course Catalog with SSR
 */

import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { createServerComponentClient } from '@/lib/supabase/server'
import { listCourses } from '@/lib/db/courses'
import { getUserEnrollments } from '@/lib/db/enrollments'
import { CourseCard } from '@/components/courses/CourseCard'
import { CourseFilters } from '@/components/courses/CourseFilters'
import { CourseSearch } from '@/components/courses/CourseSearch'
import { CoursePagination } from '@/components/courses/CoursePagination'
import { DreyfusStage } from '@/types/course'
import { getCoursePrerequisites } from '@/lib/db/course-prerequisites'
import { ChevronLeft, Search } from 'lucide-react'
import Link from 'next/link'
import './courses.css'

export const revalidate = 60 // ISR: Revalidate every 60 seconds

export const metadata = {
  title: 'Course Catalog | AI Made For All',
  description: 'Explore AI courses designed for your learning journey',
}

interface PageProps {
  searchParams: {
    search?: string
    dreyfus?: string
    age?: string
    region?: string
    sort?: string
    page?: string
  }
}

export default async function CourseCatalogPage({ searchParams }: PageProps) {
  const cookieStore = cookies()
  const supabase = createServerComponentClient(cookieStore)

  // Get current user and session
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user

  // Parse filters
  const page = parseInt(searchParams.page || '1', 10)
  const pageSize = 20

  const filters = {
    search: searchParams.search,
    dreyfus_stage: searchParams.dreyfus as DreyfusStage,
    age_group: searchParams.age,
    region: searchParams.region,
    sort: (searchParams.sort || 'recent') as 'recent' | 'popular' | 'title',
    page,
    pageSize,
    status: 'published' as const,
  }

  // Fetch data in parallel
  const [coursesData, enrollmentsData] = await Promise.all([
    listCourses(filters),
    user ? getUserEnrollments(user.id) : Promise.resolve({ data: [] }),
  ])

  const courses = coursesData.data || []
  const totalCount = coursesData.count || 0
  const userEnrollments = enrollmentsData.data || []

  const completedCourseIds = new Set(
    userEnrollments.filter(e => e.status === 'completed').map(e => e.course_id)
  )
  const enrolledCourseIds = new Set(userEnrollments.map((e) => e.course_id))

  // Fetch all prerequisites for the listed courses to determine locking
  const allPrerequisites = await Promise.all(
    courses.map(course => getCoursePrerequisites(course.id, supabase))
  )

  const courseLockMap = new Map<string, boolean>()
  courses.forEach((course, index) => {
    const coursePrereqs = allPrerequisites[index]
    const isLocked = coursePrereqs.length > 0 &&
      !coursePrereqs.every(prereq => completedCourseIds.has(prereq.prerequisite_course_id))
    courseLockMap.set(course.id, isLocked)
  })

  return (
    <div className="catalog-container min-h-screen">
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8 relative z-10">
        <Link
          href="/dashboard/student"
          className="inline-flex items-center gap-3 text-xs font-black uppercase tracking-widest text-slate-500 hover:text-indigo-600 transition-all group"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-sm border border-slate-100 group-hover:border-indigo-200 group-hover:bg-indigo-50 transition-all">
            <ChevronLeft size={18} />
          </div>
          Back to Dashboard
        </Link>
      </div>

      <header className="catalog-hero -mt-10">
        <div className="mx-auto max-w-4xl px-4 text-center animate-fade-up">
          <div className="inline-block px-4 py-1.5 mb-6 rounded-full bg-indigo-50 border border-indigo-100/50">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600">Premium Learning Path</span>
          </div>
          <h1 className="text-5xl font-black tracking-tighter text-slate-900 sm:text-7xl mb-6">
            Explore AI <span className="italic text-indigo-600">Courses</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-slate-500 font-medium leading-relaxed">
            Discover cutting-edge courses designed to elevate your AI knowledge.
            From fundamental concepts to professional expertise, master the future today.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-32 sm:px-6 lg:px-8">
        <div className="catalog-sticky-bar sticky top-0 z-30 -mx-4 px-4 py-6 rounded-3xl sm:-mx-8 sm:px-8 mb-12">
          <div className="space-y-8">
            <CourseSearch />
            <CourseFilters />
          </div>
        </div>

        <div className="flex items-center justify-between mb-8 px-2">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            {totalCount} premium courses found
            {searchParams.search && (
              <span className="text-indigo-600 ml-1">for "{searchParams.search}"</span>
            )}
          </h2>
          <div className="h-px flex-1 mx-6 bg-slate-100 hidden sm:block"></div>
        </div>

        <Suspense fallback={<CatalogSkeleton />}>
          {courses.length === 0 ? (
            <div className="mt-12 rounded-[2rem] border-4 border-dashed border-slate-100 bg-white/50 p-20 text-center animate-fade-up">
              <div className="w-20 h-20 bg-slate-100 rounded-3xl mx-auto mb-6 flex items-center justify-center">
                <Search size={32} className="text-slate-300" />
              </div>
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">No courses found</h3>
              <p className="mt-4 text-slate-500 font-medium max-w-xs mx-auto italic">
                Try adjusting your filters or search terms to find what you're looking for.
              </p>
            </div>
          ) : (
            <div className="catalog-grid">
              {courses.map((course, index) => (
                <div key={course.id} className={`animate-fade-up stagger-${(index % 3) + 1}`}>
                  <CourseCard
                    course={course}
                    isEnrolled={enrolledCourseIds.has(course.id)}
                    isAuthenticated={!!user}
                    isLocked={courseLockMap.get(course.id)}
                  />
                </div>
              ))}
            </div>
          )}
        </Suspense>

        <CoursePagination
          totalCount={totalCount}
          pageSize={pageSize}
          currentPage={page}
        />
      </main>
    </div>
  )
}

function CatalogSkeleton() {
  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="h-96 animate-pulse rounded-lg bg-muted" />
      ))}
    </div>
  )
}
