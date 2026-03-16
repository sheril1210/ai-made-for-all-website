"use client"

import { useParams, useSearchParams } from "next/navigation"
import { AssessmentAnalyticsDashboard } from "@/components/teacher/AssessmentAnalyticsDashboard"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function CourseAssessmentAnalyticsPage() {
    const params = useParams()
    const searchParams = useSearchParams()
    
    const courseId = params.id as string
    const classId = searchParams.get("classId")

    return (
        <div className="container mx-auto py-8 space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" asChild className="hover:bg-blue-50 dark:hover:bg-blue-900/20">
                    <Link href={classId ? `/teacher/classes/${classId}/analytics` : "/teacher/analytics"}>
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Class Analytics
                    </Link>
                </Button>
            </div>

            <AssessmentAnalyticsDashboard courseId={courseId} />
        </div>
    )
}
