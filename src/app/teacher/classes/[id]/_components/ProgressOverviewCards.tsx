'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BookOpen, GraduationCap, Users, AlertTriangle } from 'lucide-react'
import type { ClassProgress } from '@/types/teacher'

interface ProgressOverviewCardsProps {
  progress: ClassProgress | null
  loading?: boolean
}

export function ProgressOverviewCards({ progress, loading }: ProgressOverviewCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="h-20 pb-2"></CardHeader>
            <CardContent className="h-16"></CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const metrics = [
    {
      title: 'Avg Course Completion',
      value: `${progress?.average_completion_rate || 0}%`,
      icon: BookOpen,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Avg Assessment Score',
      value: `${progress?.average_assessment_score || 0}%`,
      icon: GraduationCap,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Total Courses Enrolled',
      value: progress?.total_courses_enrolled || 0,
      icon: Users,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      title: 'Students at Risk',
      value: progress?.students_at_risk || 0,
      icon: AlertTriangle,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
      warning: (progress?.students_at_risk || 0) > 0,
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((metric) => (
        <Card key={metric.title} className="border-2 border-primary/5 hover:border-primary/10 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {metric.title}
            </CardTitle>
            <div className={`${metric.bgColor} p-2 rounded-lg`}>
              <metric.icon className={`h-4 w-4 ${metric.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight">
              {metric.value}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
