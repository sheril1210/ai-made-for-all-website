'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { BarChart, FileJson } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface GradingCompleteModalProps {
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    summary: {
        totalStudents: number
        averageScore: number
        passRate: number
        passedCount: number
        distribution: {
            gt90: number
            gt80: number
            gt70: number
            gt60: number
            lt60: number
        }
    }
    courseId: string
    assessmentId: string
}

export function GradingCompleteModal({
    isOpen,
    onOpenChange,
    summary,
    courseId,
    assessmentId
}: GradingCompleteModalProps) {
    const router = useRouter()

    const distributionMax = Math.max(
        summary.distribution.gt90,
        summary.distribution.gt80,
        summary.distribution.gt70,
        summary.distribution.gt60,
        summary.distribution.lt60
    )

    const renderBar = (count: number, label: string, colorClass: string) => {
        const percentage = distributionMax > 0 ? (count / distributionMax) * 100 : 0
        return (
            <div className="flex items-center gap-2 text-sm">
                <span className="w-16 text-muted-foreground">{label}</span>
                <div className="flex-1 h-4 bg-slate-100 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full ${colorClass}`}
                        style={{ width: `${percentage}%` }}
                    />
                </div>
                <span className="w-8 text-right font-medium">{count}</span>
            </div>
        )
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl">
                        <span className="text-green-600">✓</span> Grading Complete!
                    </DialogTitle>
                    <DialogDescription>
                        All submissions for this assessment have been graded.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-6 py-4">
                    {/* Key Stats */}
                    <div className="grid grid-cols-3 gap-4">
                        <Card className="p-4 text-center bg-slate-50">
                            <div className="text-3xl font-bold text-slate-900">{summary.totalStudents}</div>
                            <div className="text-sm text-muted-foreground">Students Graded</div>
                        </Card>
                        <Card className="p-4 text-center bg-slate-50">
                            <div className="text-3xl font-bold text-slate-900">{summary.averageScore}%</div>
                            <div className="text-sm text-muted-foreground">Average Score</div>
                        </Card>
                        <Card className="p-4 text-center bg-slate-50">
                            <div className="text-3xl font-bold text-slate-900">{summary.passRate}%</div>
                            <div className="text-sm text-muted-foreground">Pass Rate ({summary.passedCount}/{summary.totalStudents})</div>
                        </Card>
                    </div>

                    {/* Distribution */}
                    <div className="space-y-3 border rounded-lg p-4">
                        <h4 className="font-semibold text-sm mb-4 flex items-center gap-2">
                            <BarChart className="w-4 h-4" /> Score Distribution
                        </h4>
                        {renderBar(summary.distribution.gt90, '90-100%', 'bg-green-500')}
                        {renderBar(summary.distribution.gt80, '80-89%', 'bg-green-400')}
                        {renderBar(summary.distribution.gt70, '70-79%', 'bg-yellow-400')}
                        {renderBar(summary.distribution.gt60, '60-69%', 'bg-orange-400')}
                        {renderBar(summary.distribution.lt60, '< 60%', 'bg-red-400')}
                    </div>

                    {/* Next Steps Info */}
                    <div className="bg-blue-50 text-blue-800 p-4 rounded-lg text-sm">
                        <p className="font-semibold mb-1">Next Steps:</p>
                        <ul className="list-disc list-inside space-y-1">
                            <li>Students have been notified of their grades automatically.</li>
                            <li>{summary.distribution.lt60} students scored below 60% and may need follow-up.</li>
                        </ul>
                    </div>
                </div>

                <DialogFooter className="flex justify-between sm:justify-between items-center w-full">
                    <Button variant="outline" onClick={async () => {
                        try {
                            // Import specifically here to avoid server-client boundary issues if possible, 
                            // but since it's a server action imported in a client component, Next.js handles it.
                            const { toast } = await import('sonner')
                            const { exportAssessmentGrades } = await import('@/lib/actions/teacher-grading')

                            toast.loading("Exporting grades...")

                            const { data, error } = await exportAssessmentGrades(assessmentId)

                            if (error || !data) {
                                toast.dismiss()
                                toast.error("Export failed", { description: error || "No data return" })
                                return
                            }

                            if (data.length === 0) {
                                toast.dismiss()
                                toast.warning("No graded submissions found to export.")
                                return
                            }

                            // Convert to CSV
                            const headers = Object.keys(data[0])
                            const csvContent = [
                                headers.join(','),
                                ...data.map((row: any) => headers.map(header => {
                                    const val = row[header]
                                    // Escape quotes and wrap in quotes if needed
                                    const escaped = String(val ?? '').replace(/"/g, '""')
                                    return `"${escaped}"`
                                }).join(','))
                            ].join('\n')

                            // Create Blob and Download
                            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
                            const url = URL.createObjectURL(blob)
                            const link = document.createElement('a')
                            link.href = url
                            link.setAttribute('download', `grades_export_${assessmentId}_${new Date().toISOString().split('T')[0]}.csv`) // simplified name
                            document.body.appendChild(link)
                            link.click()
                            document.body.removeChild(link)

                            toast.dismiss()
                            toast.success("Grades exported successfully!")

                        } catch (e: any) {
                            console.error("Export error:", e)
                            const { toast } = await import('sonner')
                            toast.dismiss()
                            toast.error("Export error", { description: e.message })
                        }
                    }}>
                        <FileJson className="w-4 h-4 mr-2" /> Export to CSV
                    </Button>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => router.push(`/teacher/analytics`)}>
                            View Analytics
                        </Button>
                        <Button onClick={() => router.push('/teacher/grading-queue')}>
                            Close & Return to Queue
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
