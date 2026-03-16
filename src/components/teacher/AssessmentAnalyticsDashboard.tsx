"use client"

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { 
    BarChart3, 
    Users, 
    FileText, 
    TrendingUp, 
    CheckCircle, 
    AlertCircle,
    ChevronRight,
    Loader2,
    Search
} from "lucide-react"
import { QuestionLevelAnalysis } from "./analytics/QuestionLevelAnalysis"

interface AnalyticsData {
  overallPerformance: {
    assessmentBreakdown: any[]
    averagePassRate: number
    totalAssessmentsTaken: number
    pendingGradingCount: number
  }
  studentPerformance: any[]
  strugglingStudents: any[]
}

interface AssessmentAnalyticsDashboardProps {
  courseId: string
}

export const AssessmentAnalyticsDashboard: React.FC<AssessmentAnalyticsDashboardProps> = ({
  courseId,
}) => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string | null>(null)
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false)

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        setLoading(true)
        const response = await fetch(
          `/api/teacher/assessment-analytics?courseId=${courseId}`
        )

        if (!response.ok) {
          throw new Error('Failed to load analytics')
        }

        const data = await response.json()
        setAnalytics(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    loadAnalytics()
  }, [courseId])

  if (loading) {
    return (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <p className="text-muted-foreground animate-pulse">Gathering insights...</p>
        </div>
    )
  }

  if (error) {
    return (
        <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="flex flex-col items-center py-10 gap-2">
                <AlertCircle className="h-10 w-10 text-destructive" />
                <p className="text-destructive font-medium">{error}</p>
                <Button variant="outline" onClick={() => window.location.reload()} className="mt-4">
                    Try Again
                </Button>
            </CardContent>
        </Card>
    )
  }

  if (!analytics) {
    return (
        <div className="text-center py-20 text-muted-foreground">
            No analytics data available for this course yet.
        </div>
    )
  }

  const { overallPerformance, studentPerformance, strugglingStudents } = analytics

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Assessment Analytics
        </h1>
        <p className="text-muted-foreground">
            Detailed performance breakdown for all assessments in this course.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-md bg-white/50 dark:bg-slate-900/50 backdrop-blur-md relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="pb-2 relative z-10">
                <CardDescription className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-emerald-500" />
                    Overall Pass Rate
                </CardDescription>
                <CardTitle className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                    {overallPerformance.averagePassRate}%
                </CardTitle>
            </CardHeader>
        </Card>

        <Card className="border-none shadow-md bg-white/50 dark:bg-slate-900/50 backdrop-blur-md relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="pb-2 relative z-10">
                <CardDescription className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-blue-500" />
                    Total Attempts
                </CardDescription>
                <CardTitle className="text-4xl font-bold text-emerald-600 dark:text-emerald-400">
                    {overallPerformance.totalAssessmentsTaken}
                </CardTitle>
            </CardHeader>
        </Card>

        <Card className="border-none shadow-md bg-white/50 dark:bg-slate-900/50 backdrop-blur-md relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="pb-2 relative z-10">
                <CardDescription className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-orange-500" />
                    Struggling Students
                </CardDescription>
                <CardTitle className="text-4xl font-bold text-orange-600 dark:text-orange-400">
                    {strugglingStudents.length}
                </CardTitle>
            </CardHeader>
        </Card>
      </div>

      <Tabs defaultValue="assessments" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px] mb-6">
          <TabsTrigger value="assessments" className="flex items-center gap-2">
            <FileText className="h-4 w-4" /> Assessments
          </TabsTrigger>
          <TabsTrigger value="students" className="flex items-center gap-2">
            <Users className="h-4 w-4" /> Students
          </TabsTrigger>
        </TabsList>

        <TabsContent value="assessments" className="space-y-6">
          <Card className="border-none shadow-lg bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-blue-600" />
                Assessment Breakdown
              </CardTitle>
              <CardDescription>Performance metrics across all assessments in this course</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/50 dark:bg-slate-800/50">
                      <TableHead>Assessment</TableHead>
                      <TableHead className="text-center">Avg. Score</TableHead>
                      <TableHead className="text-center">Pass Rate</TableHead>
                      <TableHead className="text-center">Attempts</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {overallPerformance.assessmentBreakdown.map((assessment: any) => (
                      <TableRow key={assessment.assessment_id} className="hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors">
                        <TableCell className="font-medium">{assessment.title}</TableCell>
                        <TableCell className="text-center">
                            <div className="flex flex-col items-center gap-1">
                                <span className={`font-semibold ${assessment.averageScore >= 70 ? 'text-emerald-600' : 'text-orange-600'}`}>
                                    {assessment.averageScore}%
                                </span>
                                <Progress value={assessment.averageScore} className="h-1 w-16" />
                            </div>
                        </TableCell>
                        <TableCell className="text-center font-medium">
                            {assessment.passRate}%
                        </TableCell>
                        <TableCell className="text-center">{assessment.attemptCount}</TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-100/50 gap-1"
                            onClick={() => {
                                setSelectedAssessmentId(assessment.assessment_id)
                                setIsAnalysisOpen(true)
                            }}
                          >
                            Analysis <ChevronRight className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students" className="space-y-6">
          <Card className="border-none shadow-lg bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-indigo-600" />
                Student Performance
              </CardTitle>
              <CardDescription>Individual summary of student efforts in this course</CardDescription>
            </CardHeader>
            <CardContent>
                {strugglingStudents.length > 0 && (
                    <div className="mb-8 p-4 rounded-lg bg-orange-50 border border-orange-100 dark:bg-orange-950/20 dark:border-orange-900/30">
                        <h4 className="text-sm font-semibold text-orange-800 dark:text-orange-400 flex items-center gap-2 mb-3">
                            <AlertCircle className="h-4 w-4" />
                            Attention Needed ({strugglingStudents.length})
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {strugglingStudents.map((student: any) => (
                                <div key={student.user_id} className="bg-white/80 dark:bg-slate-900/80 p-3 rounded-md shadow-sm flex items-center justify-between border border-orange-100 dark:border-orange-900/20">
                                    <div className="text-sm font-medium truncate pr-2">{student.student_name}</div>
                                    <div className="text-sm font-bold text-orange-600">{student.averageScore}%</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/50 dark:bg-slate-800/50">
                      <TableHead>Student</TableHead>
                      <TableHead className="text-center">Avg Score</TableHead>
                      <TableHead className="text-center">Completed</TableHead>
                      <TableHead className="text-center">Failed</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentPerformance.map((student: any) => (
                      <TableRow key={student.user_id} className="hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 transition-colors">
                        <TableCell className="font-medium">
                            <div className="flex flex-col">
                                <span>{student.student_name}</span>
                                <span className="text-[10px] text-muted-foreground font-mono">{student.user_id}</span>
                            </div>
                        </TableCell>
                        <TableCell className="text-center font-bold text-blue-600">
                            {student.averageScore}%
                        </TableCell>
                        <TableCell className="text-center">{student.assessmentsCompleted}</TableCell>
                        <TableCell className="text-center font-semibold text-red-500">
                            {student.failedAttempts}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isAnalysisOpen} onOpenChange={setIsAnalysisOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto border-none shadow-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl">
            <DialogTitle className="sr-only">Detailed Question Analysis</DialogTitle>
            {selectedAssessmentId && (
                <QuestionLevelAnalysis 
                    assessmentId={selectedAssessmentId} 
                    onClose={() => setIsAnalysisOpen(false)} 
                />
            )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
