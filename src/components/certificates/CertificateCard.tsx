/**
 * CertificateCard Component
 * Individual certificate card for dashboard grid display
 */

'use client'

import type { Certificate } from '@/types/dreyfus'

interface CertificateCardProps {
  certificate: Certificate
  onView: () => void
}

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

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function CertificateCard({ certificate, onView }: CertificateCardProps) {
  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (certificate.pdf_url) {
      window.open(certificate.pdf_url, '_blank')
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm hover:shadow-lg transition-shadow">
      {/* Certificate preview placeholder */}
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 h-40 flex items-center justify-center border-b border-gray-200">
        <div className="text-center">
          <div className="text-4xl mb-2">{getStageEmoji(certificate.dreyfus_stage)}</div>
          <p className="text-xs text-gray-600">Certificate Preview</p>
        </div>
      </div>

      {/* Certificate details */}
      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-gray-900 text-sm line-clamp-2">
            {certificate.course_title}
          </h3>
        </div>

        {/* Dreyfus stage badge */}
        <div className="inline-block">
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
            {getStageEmoji(certificate.dreyfus_stage)}{' '}
            {certificate.dreyfus_stage.charAt(0).toUpperCase() +
              certificate.dreyfus_stage.slice(1)}
          </span>
        </div>

        {/* Completion date */}
        <p className="text-xs text-gray-600">
          Completed: {formatDate(certificate.completion_date)}
        </p>

        {/* Revoked notice */}
        {certificate.is_revoked && (
          <div className="p-2 bg-red-50 border border-red-200 rounded">
            <p className="text-xs font-semibold text-red-800">Certificate Revoked</p>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={onView}
            className="flex-1 px-3 py-2 bg-blue-500 text-white text-sm font-medium rounded hover:bg-blue-600 transition"
          >
            View
          </button>
          <button
            onClick={handleDownload}
            disabled={!certificate.pdf_url || certificate.is_revoked}
            className="flex-1 px-3 py-2 bg-gray-100 text-gray-900 text-sm font-medium rounded hover:bg-gray-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Download
          </button>
        </div>
      </div>
    </div>
  )
}
