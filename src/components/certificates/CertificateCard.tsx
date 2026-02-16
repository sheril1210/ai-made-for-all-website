/**
 * CertificateCard Component
 * Individual certificate card for dashboard grid display
 */

'use client'

import type { Certificate } from '@/types/dreyfus'
import { Eye, Download } from 'lucide-react'

interface CertificateCardProps {
  certificate: Certificate
  onView: () => void
  isProfessional?: boolean
}

function getStageInfo(stage: string) {
  const info: Record<string, { emoji: string; label: string; color: string }> = {
    beginner: { emoji: '🌱', label: 'Beginner', color: 'bg-emerald-100 text-emerald-800' },
    intermediate: { emoji: '🌿', label: 'Intermediate', color: 'bg-blue-100 text-blue-800' },
    competent: { emoji: '🌳', label: 'Competent', color: 'bg-indigo-100 text-indigo-800' },
    proficient: { emoji: '🌲', label: 'Proficient', color: 'bg-purple-100 text-purple-800' },
    expert: { emoji: '⭐', label: 'Expert', color: 'bg-amber-100 text-amber-800' },
  }
  return info[stage] || info.beginner
}

function formatDate(dateString: string): string {
  if (!dateString) return 'N/A'
  const date = dateString.includes('T') ? new Date(dateString) : new Date(`${dateString}T00:00:00`)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function CertificateCard({ certificate, onView, isProfessional }: CertificateCardProps) {
  const stage = getStageInfo(certificate.dreyfus_stage)

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (certificate.pdf_url) {
      window.open(certificate.pdf_url, '_blank')
    }
  }

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      {/* Certificate preview thumbnail */}
      <div className="relative bg-gradient-to-br from-indigo-50 to-blue-50 h-48 flex items-center justify-center border-b border-slate-100 overflow-hidden">
        {/* Decorative background patterns */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-24 h-24 border-4 border-indigo-400 rounded-full -translate-x-12 -translate-y-12" />
          <div className="absolute bottom-0 right-0 w-32 h-32 border-4 border-blue-400 rounded-full translate-x-16 translate-y-16" />
        </div>

        {/* Thumbnail Content */}
        <div className="relative flex flex-col items-center">
          <div className="w-32 h-24 bg-white rounded shadow-md border border-slate-200 p-2 flex flex-col items-center justify-center space-y-2 transform group-hover:scale-110 transition-transform duration-300">
            <div className="text-3xl">{stage.emoji}</div>
            <div className="w-16 h-1 bg-slate-100 rounded" />
            <div className="w-12 h-1 bg-slate-50 rounded" />
          </div>
          <div className="absolute -top-2 -right-4 bg-white p-1.5 rounded-full shadow-sm border border-slate-100">
            <div className={`w-3 h-3 rounded-full ${stage.color.split(' ')[0]}`} />
          </div>
        </div>

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-indigo-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          <button
            onClick={onView}
            className="p-3 bg-white text-indigo-600 rounded-full shadow-lg hover:bg-indigo-50 transition-colors"
            title="View Certificate"
          >
            <Eye className="w-5 h-5" />
          </button>
          <button
            onClick={handleDownload}
            disabled={!certificate.pdf_url || certificate.is_revoked}
            className="p-3 bg-white text-indigo-600 rounded-full shadow-lg hover:bg-indigo-50 transition-colors disabled:opacity-50"
            title="Download PDF"
          >
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Certificate details */}
      <div className="p-5 space-y-4">
        <div>
          <div className="flex items-center flex-wrap gap-2 mb-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${stage.color}`}>
              {stage.emoji} {stage.label}
            </span>
            {isProfessional && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-white shadow-sm">
                ⭐ Professional Development
              </span>
            )}
          </div>
          <h3 className="font-bold text-slate-900 text-lg leading-tight line-clamp-1 group-hover:text-indigo-600 transition-colors">
            {certificate.course_title}
          </h3>
          <p className="text-xs font-semibold text-slate-400 mt-1 uppercase tracking-widest">
            {formatDate(certificate.completion_date)}
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={onView}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 shadow-md shadow-indigo-200 active:scale-95 transition-all"
          >
            <Eye className="w-4 h-4" /> View
          </button>
          <button
            onClick={handleDownload}
            disabled={!certificate.pdf_url || certificate.is_revoked}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 text-slate-600 text-sm font-bold rounded-xl hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition-all"
          >
            <Download className="w-4 h-4" /> Download
          </button>
        </div>

        {/* Revoked notice */}
        {certificate.is_revoked && (
          <div className="mt-3 p-2 bg-red-50 border border-red-100 rounded-lg text-center">
            <p className="text-[10px] font-black text-red-600 uppercase tracking-widest">Certificate Revoked</p>
          </div>
        )}
      </div>
    </div>
  )
}

