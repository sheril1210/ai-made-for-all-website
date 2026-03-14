'use client'

import React from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { LessonPlanFilters as Filters } from '@/types/teacher'

interface LessonPlanFiltersProps {
  filters: Filters
  setFilters: (filters: Filters | ((prev: Filters) => Filters)) => void
  onClear: () => void
}

export function LessonPlanFilters({ filters, setFilters, onClear }: LessonPlanFiltersProps) {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({ ...prev, search: e.target.value }))
  }

  const handleFilterChange = (key: keyof Filters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === 'all' ? undefined : value
    }))
  }

  return (
    <div className="space-y-6 bg-card border border-muted/50 rounded-xl p-6 shadow-sm mb-8 animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="relative group">
        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
        </div>
        <Input
          type="search"
          placeholder="Search lesson plans by title, description, or subject..."
          className="pl-10 h-12 bg-muted/30 border-muted-foreground/20 focus-visible:ring-primary focus-visible:border-primary transition-all rounded-lg text-base"
          value={filters.search || ''}
          onChange={handleSearchChange}
          aria-label="Search lesson plans"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">Age Group</label>
          <Select value={filters.age_group || 'all'} onValueChange={(v) => handleFilterChange('age_group', v)}>
            <SelectTrigger className="bg-muted/30 border-muted-foreground/20 h-10 rounded-lg focus:ring-primary">
              <SelectValue placeholder="All Ages" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Ages</SelectItem>
              <SelectItem value="10-13">10-13</SelectItem>
              <SelectItem value="14-17">14-17</SelectItem>
              <SelectItem value="18-22">18-22</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">Subject</label>
          <Select value={filters.subject || 'all'} onValueChange={(v) => handleFilterChange('subject', v)}>
            <SelectTrigger className="bg-muted/30 border-muted-foreground/20 h-10 rounded-lg focus:ring-primary">
              <SelectValue placeholder="All Subjects" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Subjects</SelectItem>
              <SelectItem value="AI Fundamentals">AI Fundamentals</SelectItem>
              <SelectItem value="Machine Learning">Machine Learning</SelectItem>
              <SelectItem value="Data Science">Data Science</SelectItem>
              <SelectItem value="AI Ethics">AI Ethics</SelectItem>
              <SelectItem value="Robotics">Robotics</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">Dreyfus Stage</label>
          <Select value={filters.dreyfus_stage || 'all'} onValueChange={(v) => handleFilterChange('dreyfus_stage', v)}>
            <SelectTrigger className="bg-muted/30 border-muted-foreground/20 h-10 rounded-lg focus:ring-primary">
              <SelectValue placeholder="All Stages" />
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
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">Duration</label>
          <Select value={filters.duration || 'all'} onValueChange={(v) => handleFilterChange('duration', v)}>
            <SelectTrigger className="bg-muted/30 border-muted-foreground/20 h-10 rounded-lg focus:ring-primary">
              <SelectValue placeholder="All Durations" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Durations</SelectItem>
              <SelectItem value="short">&lt; 30 min</SelectItem>
              <SelectItem value="medium">30-60 min</SelectItem>
              <SelectItem value="long">60+ min</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button 
          variant="ghost" 
          onClick={onClear} 
          className="h-10 hover:bg-destructive/10 hover:text-destructive flex items-center gap-2 font-medium"
        >
          <X className="h-4 w-4" />
          Clear Filters
        </Button>
      </div>
    </div>
  )
}
