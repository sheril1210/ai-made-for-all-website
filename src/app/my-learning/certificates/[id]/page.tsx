'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { getCertificateById } from '@/lib/services/dreyfus-service'
import type { Certificate } from '@/types/dreyfus'
import { ArrowLeft, Download, Share2, Copy, Check, Globe } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function CertificatePage() {
    const { id } = useParams()
    const router = useRouter()
    const [certificate, setCertificate] = useState<Certificate | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [copied, setCopied] = useState(false)

    useEffect(() => {
        if (!id) return

        const fetchCertificate = async () => {
            try {
                setLoading(true)
                const data = await getCertificateById(id as string)
                if (data) {
                    setCertificate(data)
                } else {
                    setError('Certificate not found')
                }
            } catch (err) {
                setError('Failed to load certificate')
            } finally {
                setLoading(false)
            }
        }

        fetchCertificate()
    }, [id])

    const getFullVerificationUrl = (url: string) => {
        if (!url) return ''

        const { getDeploymentUrl } = require('@/lib/env')
        const cleanBaseUrl = getDeploymentUrl()

        if (url.startsWith('http://') || url.startsWith('https://')) {
            try {
                const urlObj = new URL(url)
                // If it's the hardcoded domain that fails, convert to current deployment URL
                if (urlObj.hostname === 'ai-made-for-all.com' || urlObj.hostname === 'www.ai-made-for-all.com') {
                    return `${cleanBaseUrl}${urlObj.pathname}`
                }
                return url
            } catch (e) {
                return url
            }
        }
        return `${cleanBaseUrl}${url.startsWith('/') ? '' : '/'}${url}`
    }

    const handleCopyVerificationUrl = async () => {
        if (!certificate) return
        const fullUrl = getFullVerificationUrl(certificate.verification_url)
        await navigator.clipboard.writeText(fullUrl)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const handleDownloadPDF = () => {
        if (certificate?.pdf_url) {
            window.open(certificate.pdf_url, '_blank')
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F8FAFF]">
                <Navbar />
                <div className="flex items-center justify-center py-24">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
                </div>
            </div>
        )
    }

    if (error || !certificate) {
        return (
            <div className="min-h-screen bg-[#F8FAFF]">
                <Navbar />
                <main className="max-w-3xl mx-auto py-24 px-6 text-center">
                    <h1 className="text-2xl font-bold text-slate-900 mb-4">{error || 'Something went wrong'}</h1>
                    <Button asChild variant="outline">
                        <Link href="/my-learning/certificates">Back to My Certificates</Link>
                    </Button>
                </main>
            </div>
        )
    }

    const getStageEmoji = (stage: string): string => {
        const emojis: Record<string, string> = {
            beginner: '🌱',
            intermediate: '🌿',
            competent: '🌳',
            proficient: '🌲',
            expert: '⭐',
        }
        return emojis[stage] || '🌱'
    }

    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        })
    }

    return (
        <div className="min-h-screen bg-[#F8FAFF]">
            <Navbar />

            <main className="max-w-4xl mx-auto py-12 px-6">
                <div className="mb-8">
                    <Link
                        href="/my-learning/certificates"
                        className="inline-flex items-center text-sm font-bold text-slate-400 hover:text-indigo-600 mb-4 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 mr-1" /> Back to My Certificates
                    </Link>
                    <h1 className="text-4xl font-black text-slate-900 mb-2">Certificate Details</h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Certificate Preview */}
                    <div className="lg:col-span-2">
                        <div className="bg-white border-4 border-amber-400 rounded-2xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
                            {/* Decorative background element */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-bl-full -mr-16 -mt-16 opacity-50" />

                            <div className="relative z-10 text-center">
                                <div className="text-2xl font-black text-indigo-600 mb-8 tracking-tighter uppercase italic">
                                    AI Made For All
                                </div>

                                <div className="mb-8">
                                    <h2 className="text-sm font-black uppercase tracking-[0.3em] text-slate-400 mb-2">
                                        Certificate of Completion
                                    </h2>
                                    <div className="h-0.5 w-12 bg-amber-400 mx-auto" />
                                </div>

                                <p className="text-4xl font-black text-slate-900 mb-6 px-4">
                                    {certificate.full_name}
                                </p>

                                <p className="text-slate-500 font-medium mb-2">
                                    has successfully completed the course
                                </p>

                                <h3 className="text-2xl font-black text-slate-900 mb-8 max-w-md mx-auto leading-tight">
                                    {certificate.course_title}
                                </h3>

                                <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-6 py-2.5 rounded-full font-black uppercase tracking-widest text-xs mb-8">
                                    <span>{getStageEmoji(certificate.dreyfus_stage)}</span>
                                    <span>{certificate.dreyfus_stage} Level</span>
                                </div>

                                <div className="mt-4">
                                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-1">Date of Completion</p>
                                    <p className="text-slate-900 font-black">{formatDate(certificate.completion_date)}</p>
                                </div>

                                <div className="mt-12 pt-12 border-t border-slate-100 flex flex-col items-center gap-2">
                                    <p className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">
                                        Verification Number: {certificate.certificate_number}
                                    </p>
                                    <Link
                                        href={getFullVerificationUrl(certificate.verification_url)}
                                        className="text-[10px] font-bold text-indigo-600 hover:underline"
                                    >
                                        Verify Authenticity Online
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actions Sidebar */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 border border-slate-100">
                            <h3 className="text-lg font-black text-slate-900 mb-6">Actions</h3>

                            <div className="space-y-3">
                                <Button
                                    className="w-full justify-start h-12 rounded-xl font-bold gap-3 shadow-lg shadow-indigo-100"
                                    onClick={handleDownloadPDF}
                                    disabled={!certificate.pdf_url}
                                >
                                    <Download size={18} />
                                    Download PDF
                                </Button>

                                <Button
                                    variant="outline"
                                    className="w-full justify-start h-12 rounded-xl font-bold gap-3 border-2 border-slate-100 hover:border-indigo-100 hover:bg-indigo-50"
                                    onClick={handleCopyVerificationUrl}
                                >
                                    {copied ? <Check size={18} className="text-green-600" /> : <Copy size={18} />}
                                    {copied ? 'Copied URL' : 'Copy Verification Link'}
                                </Button>

                                <div className="pt-4 border-t border-slate-50 mt-4">
                                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Share Accomplishment</p>
                                    <div className="grid grid-cols-2 gap-3">
                                        <Button
                                            variant="ghost"
                                            className="rounded-xl font-bold bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600"
                                            onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(getFullVerificationUrl(certificate.verification_url))}`, '_blank')}
                                        >
                                            <Share2 size={16} className="mr-2" />
                                            LinkedIn
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            className="rounded-xl font-bold bg-slate-50 hover:bg-sky-50 text-slate-600 hover:text-sky-600"
                                            onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(getFullVerificationUrl(certificate.verification_url))}&text=I just earned my certificate for ${certificate.course_title}!`, '_blank')}
                                        >
                                            <Globe size={16} className="mr-2" />
                                            Twitter
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-indigo-600 rounded-3xl p-6 shadow-xl shadow-indigo-200 text-white">
                            <h3 className="text-lg font-black mb-2">Next Steps?</h3>
                            <p className="text-indigo-100 text-sm font-medium mb-6">
                                You've mastered this! Share your certificate and keep climbing the Dreyfus ladder.
                            </p>
                            <Button
                                asChild
                                className="w-full bg-white text-indigo-600 hover:bg-indigo-50 font-black uppercase tracking-widest rounded-xl"
                            >
                                <Link href="/courses">Explore More Courses</Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
