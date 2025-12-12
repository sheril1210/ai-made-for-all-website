/**
 * CertificateDetailModal Component
 * Modal showing full certificate details with viewing, sharing, and download options
 */

'use client'

import type { Certificate } from '@/types/dreyfus'
import { useState } from 'react'

interface CertificateDetailModalProps {
  certificate: Certificate
  onClose: () => void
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

function capitalizeStage(stage: string): string {
  return stage.charAt(0).toUpperCase() + stage.slice(1)
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function CertificateDetailModal({
  certificate,
  onClose,
}: CertificateDetailModalProps) {
  const [copied, setCopied] = useState(false)

  const handleCopyVerificationUrl = async () => {
    const fullUrl = `${window.location.origin}${certificate.verification_url}`
    await navigator.clipboard.writeText(fullUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleShareLinkedIn = () => {
    const text = `I just completed ${certificate.course_title} on AI Made For All! 🎓 #AIeducation #SkillBuilding`
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
      `${window.location.origin}${certificate.verification_url}`
    )}`
    window.open(url, '_blank')
  }

  const handleShareTwitter = () => {
    const text = `I just completed ${certificate.course_title} on AI Made For All! 🎓 #AIeducation #SkillBuilding`
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      text
    )}&url=${encodeURIComponent(
      `${window.location.origin}${certificate.verification_url}`
    )}`
    window.open(url, '_blank')
  }

  const handleDownloadPDF = () => {
    if (certificate.pdf_url) {
      const link = document.createElement('a')
      link.href = certificate.pdf_url
      link.download = `${certificate.course_title.toLowerCase().replace(/\s+/g, '-')}_certificate.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-in fade-in">
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in zoom-in">
        {/* Header with close button */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-2xl font-bold text-gray-900">Certificate Details</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Certificate preview */}
        <div className="p-8 bg-gradient-to-b from-blue-50 to-white">
          <div className="max-w-xl mx-auto border-4 border-amber-400 bg-white rounded-lg p-8 shadow-lg">
            {/* Logo */}
            <div className="text-center text-2xl font-bold text-blue-600 mb-4">
              AI MADE FOR ALL
            </div>

            {/* Title */}
            <h3 className="text-center text-2xl font-bold text-gray-900 mb-4">
              Certificate of Completion
            </h3>

            {/* Student name */}
            <p className="text-center text-3xl font-bold text-blue-600 my-6">
              {certificate.full_name}
            </p>

            {/* Achievement text */}
            <p className="text-center text-gray-700 mb-2">
              has successfully completed the course:
            </p>

            {/* Course title */}
            <p className="text-center text-xl font-semibold text-gray-900 my-4">
              {certificate.course_title}
            </p>

            {/* Dreyfus stage */}
            <div className="text-center my-6">
              <span className="inline-block bg-blue-100 text-blue-800 px-4 py-2 rounded-full">
                {getStageEmoji(certificate.dreyfus_stage)}{' '}
                {capitalizeStage(certificate.dreyfus_stage)} Level
              </span>
            </div>

            {/* Completion date */}
            <p className="text-center text-gray-700 mb-8">
              {formatDate(certificate.completion_date)}
            </p>

            {/* Footer info */}
            <div className="border-t border-amber-200 pt-4 text-center text-sm text-gray-600">
              <p className="mb-1">
                Certificate #: <span className="font-mono">{certificate.certificate_number}</span>
              </p>
              <p>
                Verify at:{' '}
                <span className="text-blue-600 cursor-pointer hover:underline">
                  {certificate.verification_url}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Actions section */}
        <div className="p-6 space-y-6 border-t border-gray-200">
          {/* Verification URL */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-2">
              Verification URL
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                value={`${window.location.origin}${certificate.verification_url}`}
                readOnly
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50"
              />
              <button
                onClick={handleCopyVerificationUrl}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  copied
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                }`}
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Share section */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-3">
              Share Your Achievement
            </h4>
            <div className="flex gap-3">
              <button
                onClick={handleShareLinkedIn}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
              >
                LinkedIn
              </button>
              <button
                onClick={handleShareTwitter}
                className="flex-1 px-4 py-2 bg-blue-400 text-white rounded-lg hover:bg-blue-500 transition text-sm font-medium"
              >
                Twitter
              </button>
            </div>
          </div>

          {/* Download button */}
          <button
            onClick={handleDownloadPDF}
            disabled={!certificate.pdf_url || certificate.is_revoked}
            className="w-full px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-semibold disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {certificate.is_revoked ? 'Certificate Revoked' : 'Download PDF'}
          </button>

          {/* Close button */}
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
