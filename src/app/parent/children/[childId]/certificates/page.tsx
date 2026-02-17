'use client'

import { Navbar } from '@/components/layout/Navbar'
import { ParentCertificateDashboard } from '@/components/certificates/ParentCertificateDashboard'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function ChildCertificatesPage() {
    const params = useParams()
    const childId = params.childId as string
    const [childName, setChildName] = useState<string>('Student')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchChildName() {
            if (!childId) return

            const supabase = createClient()
            const { data } = await supabase
                .from('profiles')
                .select('full_name')
                .eq('id', childId)
                .single()

            if (data?.full_name) {
                setChildName(data.full_name)
            }
            setLoading(false)
        }

        fetchChildName()
    }, [childId])

    if (!childId) return null

    return (
        <div className="min-h-screen bg-[#F8FAFF]">
            <Navbar />

            <main className="max-w-7xl mx-auto py-12 px-6">
                <div className="mb-8">
                    <Link
                        href="/dashboard/parent"
                        className="inline-flex items-center text-sm font-bold text-slate-400 hover:text-indigo-600 mb-4 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Parent Dashboard
                    </Link>
                    <h1 className="text-4xl font-black text-slate-900 mb-2">Child Certificates</h1>
                    <p className="text-slate-500 font-medium text-lg">
                        Viewing earned certificates for {childName}.
                    </p>
                </div>

                <ParentCertificateDashboard
                    childUserId={childId}
                    childName={childName}
                />
            </main>
        </div>
    )
}
