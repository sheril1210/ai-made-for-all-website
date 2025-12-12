/**
 * ParentCertificateDashboard Component
 * Story 6.6: Parent & Professional Certificate Access
 * Displays certificates for parent-linked child accounts (read-only)
 */

'use client'

import { useCertificates } from '@/hooks/useCertificates'
import { CertificateCard } from './CertificateCard'
import { CertificateDetailModal } from './CertificateDetailModal'
import { useState } from 'react'
import type { Certificate } from '@/types/dreyfus'

interface ParentCertificateDashboardProps {
  childUserId: string
  childName: string
}

export function ParentCertificateDashboard({
  childUserId,
  childName,
}: ParentCertificateDashboardProps) {
  const { certificates, loading, error, refetch } = useCertificates(childUserId)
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
          <p className="text-gray-600">Loading {childName}'s certificates...</p>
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

  return (
    <div className="space-y-8">
      {/* Header with child name */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          {childName}'s Certificates
        </h2>
        <p className="text-gray-600">
          Tracking {childName}'s learning achievements
        </p>
      </div>

      {/* Certificate grid or empty state */}
      {certificates.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12">
          <div className="text-center space-y-6 max-w-md mx-auto">
            <div className="text-6xl">📚</div>
            <h3 className="text-xl font-semibold text-gray-900">
              {childName} hasn't earned any certificates yet.
            </h3>
            <p className="text-gray-600">
              Certificates will appear here when {childName} completes courses.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((cert) => (
            <CertificateCard
              key={cert.id}
              certificate={cert}
              onView={() => handleViewCertificate(cert)}
            />
          ))}
        </div>
      )}

      {/* Certificate detail modal */}
      {showDetailModal && selectedCertificate && (
        <CertificateDetailModal
          certificate={selectedCertificate}
          onClose={handleCloseModal}
        />
      )}

      {/* Info box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-blue-900 text-sm">
          <strong>Note:</strong> You have read-only access to{' '}
          {childName}'s certificates. You can view and download, but cannot
          modify or delete certificates.
        </p>
      </div>
    </div>
  )
}
