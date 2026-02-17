'use client'

import { Navbar } from '@/components/layout/Navbar'
import { CertificateDashboard } from '@/components/certificates/CertificateDashboard'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useUser } from '@/hooks/useUser'

export default function CertificatesPage() {
    const { profile, loading } = useUser()
    const isProfessional = profile?.roles?.includes('professional')

    return (
        <div className="min-h-screen bg-[#F8FAFF]">
            <Navbar />

            <main className="max-w-7xl mx-auto py-12 px-6">
                <div className="mb-8">
                    <Link
                        href={isProfessional ? "/my-learning/analytics" : "/dashboard/student"}
                        className="inline-flex items-center text-sm font-bold text-slate-400 hover:text-indigo-600 mb-4 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 mr-1" /> {isProfessional ? 'Back to Analytics' : 'Back to Dashboard'}
                    </Link>
                    <h1 className="text-4xl font-black text-slate-900 mb-2">
                        {isProfessional ? 'Professional Certificates' : 'My Certificates'}
                    </h1>
                    <p className="text-slate-500 font-medium text-lg">
                        {isProfessional
                            ? 'Manage and showcase your professional development achievements.'
                            : 'Celebrate and share your learning achievements.'}
                    </p>
                </div>

                <CertificateDashboard isProfessional={isProfessional} />
            </main>
        </div>
    )
}
