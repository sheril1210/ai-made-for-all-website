/**
 * CertificateDashboard Component
 * Story 6.5: Student Certificate Dashboard & Download
 * Displays user's earned certificates in grid layout with view/download options
 */

import { useCertificates } from '@/hooks/useCertificates'
import { CertificateCard } from './CertificateCard'
import { CertificateDetailModal } from './CertificateDetailModal'
import { useState, useEffect } from 'react'
import type { Certificate } from '@/types/dreyfus'
import { Trophy, BookOpen, Sparkles, LayoutGrid, Award } from 'lucide-react'
import confetti from 'canvas-confetti'
import Link from 'next/link'

interface CertificateDashboardProps {
  isProfessional?: boolean
}

export function CertificateDashboard({ isProfessional }: CertificateDashboardProps) {
  const { certificates, loading, error, refetch } = useCertificates()
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [celebrated, setCelebrated] = useState(false)

  // Celebration moment for first certificate
  useEffect(() => {
    if (!loading && certificates.length === 1 && !celebrated) {
      // Trigger confetti
      const duration = 3 * 1000
      const animationEnd = Date.now() + duration
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 }

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min

      const interval: any = setInterval(function () {
        const timeLeft = animationEnd - Date.now()

        if (timeLeft <= 0) {
          return clearInterval(interval)
        }

        const particleCount = 50 * (timeLeft / duration)
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } })
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } })
      }, 250)

      // Auto-open modal
      setSelectedCertificate(certificates[0])
      setShowDetailModal(true)
      setCelebrated(true)
    }
  }, [certificates, loading, celebrated])

  const handleViewCertificate = (cert: Certificate) => {
    setSelectedCertificate(cert)
    setShowDetailModal(true)
  }

  const handleCloseModal = () => {
    setShowDetailModal(false)
    setSelectedCertificate(null)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin" />
          <Award className="absolute inset-0 m-auto w-6 h-6 text-indigo-600 animate-pulse" />
        </div>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Curating your achievements...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white border-2 border-red-50 rounded-3xl p-12 text-center max-w-lg mx-auto shadow-xl shadow-red-50/50">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <Trophy className="w-10 h-10 text-red-500 opacity-50" />
        </div>
        <h3 className="text-xl font-black text-slate-900 mb-2">Achievement Retrieval Failed</h3>
        <p className="text-slate-500 font-medium mb-8">{error.message}</p>
        <button
          onClick={() => refetch()}
          className="px-8 py-3 bg-red-600 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-red-700 transition-all active:scale-95 shadow-lg shadow-red-200"
        >
          Try Again
        </button>
      </div>
    )
  }

  // Empty state
  if (certificates.length === 0) {
    return (
      <div className="bg-white rounded-[2rem] border-2 border-dashed border-slate-200 p-12 sm:p-20 text-center max-w-3xl mx-auto shadow-sm">
        <div className="relative w-32 h-32 mx-auto mb-8">
          <div className="absolute inset-0 bg-indigo-50 rounded-full animate-pulse" />
          <div className="relative flex items-center justify-center h-full">
            <Trophy className="w-16 h-16 text-indigo-400" />
          </div>
          <div className="absolute -top-2 -right-2 bg-amber-400 p-2 rounded-xl shadow-lg rotate-12">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
        </div>

        <h3 className="text-3xl font-black text-slate-900 mb-4 uppercase tracking-tight">
          No Certificates Yet
        </h3>
        <p className="text-lg text-slate-500 font-medium mb-10 max-w-md mx-auto leading-relaxed">
          You haven't earned any certificates yet. Complete a course to earn your first certificate!
        </p>

        <Link
          href="/courses"
          className="inline-flex items-center gap-3 px-10 py-5 bg-indigo-600 text-white font-black uppercase tracking-[0.15em] rounded-3xl hover:bg-indigo-700 transition-all active:scale-95 shadow-2xl shadow-indigo-200"
        >
          <BookOpen className="w-5 h-5" /> Browse Courses
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-10">
      {/* Header with count */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
            <LayoutGrid className="w-8 h-8 text-indigo-600" /> Your Achievements
          </h2>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-2">
            You have earned <span className="text-indigo-600">{certificates.length}</span> official credential{certificates.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Certificate grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {certificates.map((cert) => (
          <CertificateCard
            key={cert.id}
            certificate={cert}
            onView={() => handleViewCertificate(cert)}
            isProfessional={isProfessional}
          />
        ))}
      </div>

      {/* Certificate detail modal */}
      {showDetailModal && selectedCertificate && (
        <CertificateDetailModal
          certificate={selectedCertificate}
          onClose={handleCloseModal}
          isProfessional={isProfessional}
        />
      )}
    </div>
  )
}
