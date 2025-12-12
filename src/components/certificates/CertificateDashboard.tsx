/**
 * CertificateDashboard Component
 * Story 6.5: Student Certificate Dashboard & Download
 * Displays user's earned certificates in grid layout with view/download options
 */

'use client'

import { useCertificates } from '@/hooks/useCertificates'
import { CertificateCard } from './CertificateCard'
import { CertificateDetailModal } from './CertificateDetailModal'
import { useState } from 'react'
import type { Certificate } from '@/types/dreyfus'

export function CertificateDashboard() {
  const { certificates, loading, error, refetch } = useCertificates()
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)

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
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading your certificates...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <p className="text-red-700 font-semibold">Failed to load certificates</p>
        <p className="text-red-600 text-sm mt-2">{error.message}</p>
        <button
          onClick={refetch}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Try Again
        </button>
      </div>
    )
  }

  // Empty state
  if (certificates.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-12">
        <div className="text-center space-y-6 max-w-md mx-auto">
          <div className="text-6xl">🏆</div>
          <h3 className="text-xl font-semibold text-gray-900">
            You haven't earned any certificates yet.
          </h3>
          <p className="text-gray-600">
            Complete a course to earn your first certificate and start your collection!
          </p>
          <a
            href="/courses"
            className="inline-block px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            Browse Courses
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header with count */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">My Certificates</h2>
        <p className="text-gray-600">
          🏆 {certificates.length} Certificate{certificates.length !== 1 ? 's' : ''} Earned
        </p>
      </div>

      {/* Certificate grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {certificates.map((cert) => (
          <CertificateCard
            key={cert.id}
            certificate={cert}
            onView={() => handleViewCertificate(cert)}
          />
        ))}
      </div>

      {/* Certificate detail modal */}
      {showDetailModal && selectedCertificate && (
        <CertificateDetailModal
          certificate={selectedCertificate}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}
