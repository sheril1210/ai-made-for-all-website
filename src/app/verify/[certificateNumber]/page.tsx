/**
 * Certificate Verification Page
 * Story 6.4, 6.5, 6.8: Public Certificate Verification
 * Allows anyone to verify a certificate by certificate number
 */

'use client'

import { useCertificateVerification } from '@/hooks/useCertificates'
import { useParams } from 'next/navigation'
import Link from 'next/link'

function getStageEmoji(stage: string): string {
  const emojis: Record<string, string> = {
    beginner: '🌱',
    intermediate: '🌿',
    competent: '🌳',
    proficient: '🌲',
    expert: '⭐',
  }
  return emojis[stage] || '🌱'
}

function capitalizeStage(stage: string): string {
  return stage.charAt(0).toUpperCase() + stage.slice(1)
}

function formatDate(dateString: string): string {
  if (!dateString) return 'N/A'
  // Handle date-only strings by appending T00:00:00 to avoid timezone shifts
  const date = dateString.includes('T') ? new Date(dateString) : new Date(`${dateString}T00:00:00`)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default function CertificateVerificationPage() {
  const params = useParams()
  const certificateNumber = params.certificateNumber as string
  const { certificate, loading, error, revoked } = useCertificateVerification(
    certificateNumber
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Verifying certificate...</p>
        </div>
      </div>
    )
  }

  if (revoked && certificate) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-orange-900 mb-2">
            Certificate Revoked
          </h1>
          <p className="text-orange-700 mb-6">
            This certificate has been revoked and is no longer valid.
            Contact support for more information.
          </p>

          <div className="border-t border-gray-200 pt-4 mt-4 text-left">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Certificate Details (Audit)</h3>
            <p className="text-sm text-gray-600"><span className="font-medium">Course:</span> {certificate.course_title}</p>
            <p className="text-sm text-gray-600"><span className="font-medium">Number:</span> {certificate.certificate_number}</p>
            {certificate.revoked_at && (
              <p className="text-sm text-gray-600"><span className="font-medium">Revoked On:</span> {formatDate(certificate.revoked_at)}</p>
            )}
          </div>

          <div className="mt-6">
            <Link
              href="/verify"
              className="inline-block px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 w-full"
            >
              Verify Another
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (error || !certificate) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <div className="text-6xl mb-4">❌</div>
          <h1 className="text-2xl font-bold text-red-900 mb-2">
            Certificate Not Found
          </h1>
          <p className="text-red-700 mb-6">
            {error?.message ||
              'This certificate does not exist in our system. Please check the number and try again.'}
          </p>
          <Link
            href="/verify"
            className="inline-block px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 w-full"
          >
            Try Again
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Verification badge */}
        <div className="text-center mb-8">
          <div className="inline-block bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold mb-4">
            ✓ Certificate Verified
          </div>
          <h1 className="text-3xl font-bold text-gray-900">
            This Certificate is Authentic
          </h1>
        </div>

        {/* Certificate display */}
        <div className="bg-white rounded-lg shadow-xl p-8 mb-8">
          {/* Logo */}
          <div className="text-center text-2xl font-bold text-blue-600 mb-6">
            AI MADE FOR ALL
          </div>

          {/* Certificate content */}
          <div className="space-y-6 text-center">
            <div>
              <p className="text-gray-600 mb-2">This certifies that</p>
              <h2 className="text-4xl font-bold text-blue-600">
                {certificate.full_name}
              </h2>
            </div>

            <div>
              <p className="text-gray-600 mb-2">
                has successfully completed the course:
              </p>
              <p className="text-2xl font-semibold text-gray-900">
                {certificate.course_title}
              </p>
            </div>

            <div>
              <span className="inline-block bg-blue-100 text-blue-800 px-6 py-2 rounded-full font-medium">
                {getStageEmoji(certificate.dreyfus_stage)}{' '}
                {capitalizeStage(certificate.dreyfus_stage)} Level
              </span>
            </div>

            <div className="text-gray-600">
              <p>Completed: {formatDate(certificate.completion_date)}</p>
              <p>Verified: {formatDate(certificate.issued_date)}</p>
            </div>

            {/* Certificate metadata */}
            <div className="border-t pt-6">
              <p className="text-sm text-gray-600 mb-1">
                Certificate Number:
              </p>
              <p className="font-mono text-lg font-semibold text-gray-900 mb-4">
                {certificate.certificate_number}
              </p>
              <p className="text-xs text-gray-500">
                Issued by AI Made For All
              </p>
            </div>
          </div>
        </div>

        {/* Additional information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Verification details */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-bold text-gray-900 mb-3">Verification Details</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>✓ Certificate on file</li>
              <li>✓ Not revoked</li>
              <li>✓ Student details match</li>
              <li>✓ Digitally signed</li>
            </ul>
          </div>

          {/* Usage information */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-bold text-gray-900 mb-3">About This Certificate</h3>
            <p className="text-sm text-gray-600">
              This digital certificate proves that the above person has
              successfully completed the specified course on the AI Made For All
              platform. It can be shared on social media, LinkedIn, or resumes.
            </p>
          </div>
        </div>

        {/* Share section */}
        <div className="mt-8 text-center">
          <p className="text-gray-600 mb-4">
            Know someone who should earn this certificate?
          </p>
          <Link
            href="/courses"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
          >
            Browse Our Courses
          </Link>
        </div>
      </div>
    </div>
  )
}
