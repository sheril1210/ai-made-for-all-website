'use client'

import React from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Clock, BookOpen, GraduationCap, Users } from 'lucide-react'
import type { LessonPlan } from '@/types/teacher'
import Link from 'next/link'

interface LessonPlanCardProps {
  plan: LessonPlan
}

export function LessonPlanCard({ plan }: LessonPlanCardProps) {
  const truncateText = (text: string | null, maxLength: number): string => {
    if (!text) return ''
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
  }

  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-all duration-300 border-muted/50 group">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start mb-2">
          <Badge variant="outline" className="px-2 py-0 h-6 text-[10px] uppercase tracking-wider font-bold border-primary/20 bg-primary/5 text-primary">
            {plan.subject}
          </Badge>
          <div className="flex items-center text-muted-foreground text-xs">
            <Clock className="w-3 h-3 mr-1" />
            {plan.duration_minutes ? `${plan.duration_minutes} min` : 'N/A'}
          </div>
        </div>
        <CardTitle className="text-xl group-hover:text-primary transition-colors line-clamp-2">
          {plan.title}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 pb-4">
        <div className="flex flex-wrap gap-1.5 mb-4">
          <Badge variant="secondary" className="bg-secondary/50 hover:bg-secondary/70 transition-colors flex items-center gap-1 text-[11px]">
            <Users className="w-3 h-3" />
            Age: {plan.age_group.join(', ')}
          </Badge>
          <Badge className="flex items-center gap-1 text-[11px] capitalize">
            <GraduationCap className="w-3 h-3" />
            {plan.dreyfus_stage}
          </Badge>
        </div>
        
        <CardDescription className="text-sm leading-relaxed text-muted-foreground/90 line-clamp-3">
          {truncateText(plan.description, 140)}
        </CardDescription>
      </CardContent>
      
      <CardFooter className="pt-0 border-t border-muted/20 bg-muted/5 group-hover:bg-muted/10 transition-colors">
        <Button 
          variant="ghost" 
          className="w-full mt-4 group-hover:bg-primary group-hover:text-primary-foreground transition-all flex items-center justify-center gap-2"
          asChild
        >
          <Link href={`/teacher/lesson-plans/${plan.id}`}>
            <BookOpen className="w-4 h-4" />
            View Full Details
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
