/**
 * Lesson Plan Library Interface for Teachers
 * Epic 8: Teacher Resources & Class Management
 * Story 8.2: Lesson Plan Library Interface for Teachers
 */

'use client'

import { useState } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import { BookOpen, AlertCircle, Loader2, Sparkles, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { listLessonPlans } from '@/lib/db/teacher'
import type { LessonPlanFilters as Filters } from '@/types/teacher'
import { useDebounce } from '@/hooks/use-debounce'
import { LessonPlanCard } from '@/components/teacher/LessonPlanCard'
import { LessonPlanFilters } from '@/components/teacher/LessonPlanFilters'

export default function LessonPlanLibraryPage() {
  const [filters, setFilters] = useState<Filters>({
    age_group: undefined,
    subject: undefined,
    dreyfus_stage: undefined,
    duration: 'all',
    search: '',
  })

  const debouncedSearch = useDebounce(filters.search, 500)

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['lesson-plans', { ...filters, search: debouncedSearch }],
    queryFn: ({ pageParam = 1 }) => 
      listLessonPlans({ ...filters, search: debouncedSearch }, pageParam, 12),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loadedCount = allPages.length * 12
      return loadedCount < lastPage.total ? allPages.length + 1 : undefined
    },
    staleTime: 5 * 60 * 1000, // 5 minutes cache
  })

  function clearFilters() {
    setFilters({
      age_group: undefined,
      subject: undefined,
      dreyfus_stage: undefined,
      duration: 'all',
      search: '',
    })
  }

  const allPlans = data?.pages.flatMap(page => page.data) || []
  const totalCount = data?.pages[0]?.total || 0

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl animate-in fade-in duration-700">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="p-1.5 bg-primary/10 rounded-lg text-primary">
              <BookOpen className="w-5 h-5" />
            </span>
            <span className="text-sm font-semibold text-primary uppercase tracking-wider">Teacher Resources</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-3">
            Lesson Plan Library
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Empower your classroom with expert-curated AI teaching materials. Explore resources tailored for every age and skill level.
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-2 text-sm font-medium px-4 py-2 bg-muted/50 rounded-full border border-muted-foreground/10">
            <Sparkles className="w-4 h-4 text-primary" />
            <span>Showing <span className="text-primary font-bold">{allPlans.length}</span> of <span className="font-bold">{totalCount}</span> plans</span>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <LessonPlanFilters 
        filters={filters} 
        setFilters={setFilters} 
        onClear={clearFilters} 
      />

      {/* Main Content Grid */}
      {status === 'pending' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex flex-col h-[400px] bg-muted/20 animate-pulse rounded-xl border border-muted/50">
              <div className="p-6 space-y-4">
                <div className="flex justify-between">
                  <div className="h-6 bg-muted/40 rounded w-20"></div>
                  <div className="h-4 bg-muted/40 rounded w-16"></div>
                </div>
                <div className="h-8 bg-muted/40 rounded w-3/4"></div>
                <div className="flex gap-2">
                  <div className="h-6 bg-muted/40 rounded w-24"></div>
                  <div className="h-6 bg-muted/40 rounded w-24"></div>
                </div>
                <div className="space-y-2 pt-4">
                  <div className="h-4 bg-muted/40 rounded w-full"></div>
                  <div className="h-4 bg-muted/40 rounded w-full"></div>
                  <div className="h-4 bg-muted/40 rounded w-2/3"></div>
                </div>
              </div>
              <div className="mt-auto p-6 border-t border-muted/20">
                <div className="h-10 bg-muted/40 rounded w-full"></div>
              </div>
            </div>
          ))}
        </div>
      ) : status === 'error' ? (
        <Card className="border-destructive/20 bg-destructive/5 text-center py-12">
          <CardContent className="flex flex-col items-center">
            <AlertCircle className="w-12 h-12 text-destructive mb-4" />
            <h3 className="text-xl font-bold mb-2">Failed to load lesson plans</h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              There was an error communicating with the database. Please check your connection and try again.
            </p>
            <Button variant="default" onClick={() => refetch()}>Try Again</Button>
          </CardContent>
        </Card>
      ) : allPlans.length === 0 ? (
        <Card className="text-center py-20 border-dashed border-2 bg-muted/5">
          <CardContent className="flex flex-col items-center">
            <div className="p-4 bg-muted rounded-full mb-6 text-muted-foreground/50">
              <Search className="w-12 h-12" />
            </div>
            <h3 className="text-2xl font-bold mb-2">No lesson plans match your criteria</h3>
            <p className="text-muted-foreground mb-8 max-w-sm">
              We couldn&apos;t find any resources that match your current selection. Try adjusting your filters or clearing your search.
            </p>
            <Button variant="outline" size="lg" onClick={clearFilters} className="rounded-full px-8">
              Clear All Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {allPlans.map((plan) => (
              <LessonPlanCard key={plan.id} plan={plan} />
            ))}
          </div>

          {/* Load More Button */}
          {hasNextPage && (
            <div className="flex justify-center pt-8 pb-12">
              <Button
                variant="outline"
                size="lg"
                disabled={isFetchingNextPage}
                onClick={() => fetchNextPage()}
                className="rounded-full px-12 py-6 h-auto text-lg hover:bg-primary hover:text-primary-foreground transition-all shadow-md group"
              >
                {isFetchingNextPage ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Loading more...
                  </>
                ) : (
                  <>
                    Load More Lesson Plans
                    <Loader2 className="ml-2 h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </>
                )}
              </Button>
            </div>
          )}
          
          {/* End of results message */}
          {!hasNextPage && allPlans.length > 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <div className="h-px bg-gradient-to-r from-transparent via-muted-foreground/20 to-transparent mb-6"></div>
              <p className="text-sm font-medium">You&apos;ve reached the end of the library. Happy teaching!</p>
            </div>
          )}
        </div>
      )}

      {/* Background decoration */}
      <div className="fixed top-0 right-0 -z-10 w-1/3 h-1/3 bg-primary/2 rounded-full blur-3xl pointer-events-none"></div>
      <div className="fixed bottom-0 left-0 -z-10 w-1/4 h-1/4 bg-blue-500/2 rounded-full blur-3xl pointer-events-none"></div>
    </div>
  )
}
