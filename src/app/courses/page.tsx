/**
 * Public Course Catalog
 * Story 3.6: Public Course Catalog with SSR
 */

import { Suspense } from 'react'
import { supabase } from '@/lib/supabase/server'
import Link from 'next/link'
import Image from 'next/image'

interface SearchParams {
  [key: string]: string | string[] | undefined
}

async function getCourses(searchParams: SearchParams) {
  const dreyfusStage = searchParams.dreyfus as string
  const ageGroup = searchParams.age as string
  const region = searchParams.region as string
  const search = searchParams.search as string
  const sort = (searchParams.sort as string) || 'recent'

  let query = supabase
    .from('courses')
    .select('*')
    .eq('status', 'published')
    .is('deleted_at', null)

  if (dreyfusStage) {
    query = query.eq('dreyfus_stage', dreyfusStage)
  }

  if (ageGroup) {
    query = query.contains('age_group', [ageGroup])
  }

  if (region) {
    query = query.contains('region', [region])
  }

  if (search) {
    query = query.ilike('title', `%${search}%`)
  }

  if (sort === 'popular') {
    query = query.order('created_at', { ascending: false })
  } else if (sort === 'title') {
    query = query.order('title', { ascending: true })
  } else {
    query = query.order('created_at', { ascending: false })
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching courses:', error)
    return { courses: [], error }
  }

  return { courses: data || [], error: null }
}

export const metadata = {
  title: 'Course Catalog | AI Made For All',
  description: 'Explore AI courses designed for your learning journey',
}

export default async function CourseCatalogPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const { courses } = await getCourses(searchParams)
  const dreyfusStage = searchParams.dreyfus as string
  const ageGroup = searchParams.age as string
  const region = searchParams.region as string
  const search = searchParams.search as string

  const dreyfusStages = ['beginner', 'intermediate', 'competent', 'proficient', 'expert']
  const ageGroups = ['10-13', '14-17', '18-22']
  const regions = ['UAE', 'India', 'Global']

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Explore AI Courses
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Discover courses designed for your learning journey
          </p>
        </div>

        <div className="mb-8">
          <form className="flex gap-2">
            <input
              type="text"
              name="search"
              placeholder="Search courses..."
              defaultValue={search || ''}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2"
            />
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700"
            >
              Search
            </button>
          </form>
        </div>

        <div className="mb-8 text-gray-600">
          {courses.length} courses found
        </div>

        {courses.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-12 text-center">
            <p className="text-gray-600">No courses found. Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course: any) => (
              <Link
                key={course.id}
                href={`/courses/${course.slug}`}
                className="flex flex-col overflow-hidden rounded-lg border border-gray-200 hover:shadow-lg transition-shadow"
              >
                <div className="relative h-48 w-full bg-gray-200">
                  {course.thumbnail_url && (
                    <Image
                      src={course.thumbnail_url}
                      alt={course.title}
                      fill
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="inline-block w-fit rounded bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                    {course.dreyfus_stage}
                  </div>
                  <h3 className="mt-2 font-semibold text-gray-900">
                    {course.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm text-gray-600">
                    {course.short_description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
