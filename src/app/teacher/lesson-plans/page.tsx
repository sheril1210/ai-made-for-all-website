/**
 * Lesson Plan Library Interface for Teachers
 * Epic 8: Teacher Resources & Class Management
 * Story 8.2: Lesson Plan Library Interface for Teachers
 */

'use client'

import { useState, useEffect } from 'react'
import { Search } from 'lucide-react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { listLessonPlans } from '@/lib/db/teacher'
import type { LessonPlan, LessonPlanFilters } from '@/types/teacher'

export default function LessonPlanLibraryPage() {
  const [lessonPlans, setLessonPlans] = useState<LessonPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [filters, setFilters] = useState<LessonPlanFilters>({
    age_group: undefined,
    subject: undefined,
    dreyfus_stage: undefined,
    duration: 'all',
    search: '',
  })

  useEffect(() => {
    loadLessonPlans()
  }, [filters])

  async function loadLessonPlans() {
    setLoading(true)
    try {
      const { data, total: totalCount, error } = await listLessonPlans(filters, 1, 20)

      if (error) {
        console.error('Error loading lesson plans:', error)
        return
      }

      setLessonPlans(data)
      setTotal(totalCount)
    } catch (err) {
      console.error('Error loading lesson plans:', err)
    } finally {
      setLoading(false)
    }
  }

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters(prev => ({ ...prev, search: e.target.value }))
  }

  function handleAgeGroupChange(value: string) {
    setFilters(prev => ({
      ...prev,
      age_group: value === 'all' ? undefined : value
    }))
  }

  function handleDreyfusStageChange(value: string) {
    setFilters(prev => ({
      ...prev,
      dreyfus_stage: value === 'all' ? undefined : value as any
    }))
  }

  function handleDurationChange(value: string) {
    setFilters(prev => ({
      ...prev,
      duration: value as any
    }))
  }

  function clearFilters() {
    setFilters({
      age_group: undefined,
      subject: undefined,
      dreyfus_stage: undefined,
      duration: 'all',
      search: '',
    })
  }

  function truncateText(text: string | null, maxLength: number): string {
    if (!text) return ''
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Lesson Plan Library</h1>
        <p className="text-muted-foreground">
          Browse and search teaching materials relevant to your classroom needs
        </p>
      </div>

      {/* Search & Filters */}
      <div className="mb-6 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search lesson plans..."
            className="pl-10"
            value={filters.search || ''}
            onChange={handleSearchChange}
            aria-label="Search lesson plans"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Select value={filters.age_group || 'all'} onValueChange={handleAgeGroupChange}>
            <SelectTrigger aria-label="Filter by age group">
              <SelectValue placeholder="Age Group" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Ages</SelectItem>
              <SelectItem value="10-13">10-13</SelectItem>
              <SelectItem value="14-17">14-17</SelectItem>
              <SelectItem value="18-22">18-22</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.dreyfus_stage || 'all'} onValueChange={handleDreyfusStageChange}>
            <SelectTrigger aria-label="Filter by Dreyfus stage">
              <SelectValue placeholder="Dreyfus Stage" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stages</SelectItem>
              <SelectItem value="beginner">Beginner</SelectItem>
              <SelectItem value="intermediate">Intermediate</SelectItem>
              <SelectItem value="competent">Competent</SelectItem>
              <SelectItem value="proficient">Proficient</SelectItem>
              <SelectItem value="expert">Expert</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.duration || 'all'} onValueChange={handleDurationChange}>
            <SelectTrigger aria-label="Filter by duration">
              <SelectValue placeholder="Duration" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Durations</SelectItem>
              <SelectItem value="short">&lt; 30 min</SelectItem>
              <SelectItem value="medium">30-60 min</SelectItem>
              <SelectItem value="long">60+ min</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="ghost" onClick={clearFilters}>
            Clear Filters
          </Button>
        </div>
      </div>

      {/* Result Count */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {lessonPlans.length} of {total} lesson plans
        </p>
      </div>

      {/* Lesson Plan Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded"></div>
                  <div className="h-4 bg-muted rounded w-5/6"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : lessonPlans.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-lg font-medium mb-2">No lesson plans found</p>
            <p className="text-muted-foreground mb-4">
              No lesson plans match your current filters. Try adjusting your search criteria.
            </p>
            <Button onClick={clearFilters}>Clear Filters</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lessonPlans.map((plan) => (
            <Card key={plan.id} className="flex flex-col">
              <CardHeader>
                <CardTitle>{plan.title}</CardTitle>
                <CardDescription>{plan.subject}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="flex flex-wrap gap-2 mb-4">
                  {plan.age_group.map((age) => (
                    <Badge key={age} variant="secondary">
                      Age: {age}
                    </Badge>
                  ))}
                  <Badge variant="default">{plan.dreyfus_stage}</Badge>
                  {plan.duration_minutes && (
                    <Badge variant="outline">
                      {plan.duration_minutes} min
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {truncateText(plan.description, 100)}
                </p>
              </CardContent>
              <CardFooter>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => window.location.href = `/teacher/lesson-plans/${plan.id}`}
                >
                  View Details
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Load More */}
      {!loading && lessonPlans.length > 0 && lessonPlans.length < total && (
        <div className="mt-8 text-center">
          <Button variant="ghost">Load More Plans</Button>
        </div>
      )}
    </div>
  )
}
