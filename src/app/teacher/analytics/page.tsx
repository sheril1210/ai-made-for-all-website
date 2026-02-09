'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { BarChart, ChevronLeft } from 'lucide-react'

export default function TeacherAnalyticsPage() {
    const router = useRouter()

    return (
        <div className="container mx-auto p-6 max-w-7xl">
            <div className="mb-6">
                <Button variant="ghost" onClick={() => router.back()} className="mb-4 pl-0 hover:pl-2 transition-all">
                    <ChevronLeft className="w-4 h-4 mr-2" />
                    Back
                </Button>
                <h1 className="text-3xl font-bold flex items-center gap-3">
                    <BarChart className="w-8 h-8 text-primary" />
                    Assessment Analytics
                </h1>
            </div>

            <Card className="p-12 text-center bg-slate-50 border-dashed">
                <div className="max-w-md mx-auto space-y-4">
                    <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto shadow-sm">
                        <BarChart className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h2 className="text-xl font-semibold">Analytics Dashboard Coming Soon</h2>
                    <p className="text-muted-foreground">
                        We are building comprehensive insights to help you track student performance across assessments.
                        Check back later!
                    </p>
                    <Button onClick={() => router.push('/teacher/dashboard')}>
                        Return to Dashboard
                    </Button>
                </div>
            </Card>
        </div>
    )
}
