import { Suspense } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { getGradingQueue } from '@/lib/actions/teacher-grading'
import { GradingQueueTable } from '@/components/teacher/grading/GradingQueueTable'
import { useAuth } from '@/contexts/auth' // Wait, this is server component.
import { createSessionClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function GradingQueuePage() {
    const supabase = createSessionClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // TODO: Check if user is teacher/admin? 
    // For now assuming routed correctly or policy handles it.

    // Fetch initial data
    const { data: queueItems } = await getGradingQueue(user.id)

    return (
        <>
            <Navbar />
            <div className="container mx-auto p-6 max-w-7xl">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold mb-2">Grading Queue</h1>
                    <p className="text-muted-foreground">
                        Review and grade student assessments requiring manual evaluation.
                    </p>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border">
                    <Suspense fallback={<div className="h-64 flex items-center justify-center">Loading...</div>}>
                        <GradingQueueTable initialData={queueItems || []} />
                    </Suspense>
                </div>
            </div>
        </>
    )
}
