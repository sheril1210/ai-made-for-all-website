"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { OverallPerformance } from "@/components/teacher/analytics/OverallPerformance"
import { AssessmentBreakdown } from "@/components/teacher/analytics/AssessmentBreakdown"
import { QuestionLevelAnalysis } from "@/components/teacher/analytics/QuestionLevelAnalysis"
import { StudentPerformance } from "@/components/teacher/analytics/StudentPerformance"
import { BarChart3, Users, FileText, Settings, UserCircle, Loader2 } from "lucide-react"
import {
    getOverallPerformance,
    getAssessmentStats,
    getStudentPerformance,
    OverallPerformanceData,
    AssessmentStat,
    StudentPerformanceStat
} from "@/lib/db/analytics"
import { supabase } from "@/lib/supabase/client"

export default function TeacherAnalyticsDashboard() {
    const { user } = useAuth()
    const [selectedAssessmentId, setSelectedAssessmentId] = useState<string | null>(null)
    const [isAnalysisOpen, setIsAnalysisOpen] = useState(false)

    // Data states
    const [overallData, setOverallData] = useState<OverallPerformanceData[]>([])
    const [overallStats, setOverallStats] = useState({ passRate: 0, graded: 0, total: 0, pending: 0 })
    const [assessmentStats, setAssessmentStats] = useState<AssessmentStat[]>([])
    const [studentStats, setStudentStats] = useState<StudentPerformanceStat[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!user) return

        async function loadDashboardData() {
            setLoading(true)
            try {
                // Fetch all data in parallel
                const [overall, assessments, students] = await Promise.all([
                    getOverallPerformance(user!.id),
                    getAssessmentStats(user!.id),
                    getStudentPerformance(user!.id)
                ])

                if (overall.data) setOverallData(overall.data)
                if (overall.stats) setOverallStats(overall.stats)
                if (assessments.data) setAssessmentStats(assessments.data)

                if (students.data) setStudentStats(students.data)



            } catch (error) {
                console.error("Failed to load analytics data", error)
            } finally {
                setLoading(false)
            }
        }

        loadDashboardData()

        // Real-time subscription
        const channel = supabase
            .channel('analytics-dashboard')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'student_assessment_attempts'
                },
                (payload) => {
                    console.log('Real-time update received:', payload)
                    loadDashboardData()
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [user])

    const handleAssessmentSelect = (id: string) => {
        setSelectedAssessmentId(id)
        setIsAnalysisOpen(true)
    }

    if (loading) {
        return <div className="flex items-center justify-center min-h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>
    }

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <header className="border-b">
                <div className="flex h-16 items-center px-4 gap-4">
                    <BarChart3 className="h-6 w-6 text-primary" />
                    <h1 className="text-xl font-bold tracking-tight">Teacher: Assessment Analytics</h1>
                    <div className="ml-auto flex items-center gap-4">
                        <span className="text-sm text-muted-foreground mr-4">Analytics Overview</span>
                        <Button variant="ghost" size="sm">
                            <UserCircle className="mr-2 h-4 w-4" /> Profile
                        </Button>
                        <Button variant="ghost" size="sm">
                            <Settings className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </header>

            <main className="flex-1 p-6 space-y-6">
                <Tabs defaultValue="dashboard" className="space-y-6">
                    <div className="flex justify-between items-center">
                        <TabsList>
                            <TabsTrigger value="dashboard" className="flex items-center gap-2">
                                <BarChart3 className="h-4 w-4" /> Dashboard
                            </TabsTrigger>
                            <TabsTrigger value="assessments" className="flex items-center gap-2">
                                <FileText className="h-4 w-4" /> Assessment Details
                            </TabsTrigger>
                            <TabsTrigger value="students" className="flex items-center gap-2">
                                <Users className="h-4 w-4" /> Student Performance
                            </TabsTrigger>
                        </TabsList>

                    </div>

                    <TabsContent value="dashboard" className="space-y-6">
                        <OverallPerformance data={overallData} stats={overallStats} />
                    </TabsContent>

                    <TabsContent value="assessments" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Assessment Breakdown</CardTitle>
                                <CardDescription>Detailed statistics per assessment</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <AssessmentBreakdown data={assessmentStats} onSelectAssessment={handleAssessmentSelect} />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="students" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Student Performance Overview</CardTitle>
                                <CardDescription>Identify struggling students and view individual progress</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <StudentPerformance data={studentStats} />
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </main>

            <Dialog open={isAnalysisOpen} onOpenChange={setIsAnalysisOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogTitle className="sr-only">Question Level Analysis</DialogTitle>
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
