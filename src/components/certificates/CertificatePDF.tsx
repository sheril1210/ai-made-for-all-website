'use client'

import type { Certificate } from '@/types/dreyfus'
import { QRCodeSVG } from 'qrcode.react'

interface CertificatePDFProps {
  certificate: Certificate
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
    month: 'long',
    day: 'numeric',
  })
}

/**
 * Story 11.1: Performance Optimization
 * This component is extracted to be lazy-loaded since it uses heavy libraries like qrcode.react
 * and renders a complex UI that is only needed when viewing a certificate.
 */
export default function CertificatePDF({ certificate, isProfessional }: CertificatePDFProps) {
  const stage = getStageInfo(certificate.dreyfus_stage)
  
  const getFullVerificationUrl = (url: string) => {
    if (!url) return ''
    // Simplified for the component, actual URL handling is in the modal
    return url
  }

  return (
    <div className="aspect-[1.414/1] w-full border-[6px] sm:border-[8px] border-slate-900 bg-white shadow-2xl rounded-sm p-4 sm:p-6 flex flex-col items-center justify-between text-center relative">
      {/* Certificate Background Elements */}
      <div className="absolute inset-0 border-[1px] border-slate-200 m-2 pointer-events-none" />

      <div className="relative z-10 w-full flex flex-col items-center h-full justify-between py-2 sm:py-4">
        {/* Decorative corner accents */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-amber-400" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-amber-400" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-amber-400" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-amber-400" />

        {/* Logo/Issuer */}
        <div className="space-y-0.5">
          <p className="text-[8px] font-black tracking-[0.3em] text-amber-600 uppercase">Premium Certification</p>
          <h4 className="text-lg font-black text-slate-900 tracking-tighter">AI MADE FOR ALL</h4>
        </div>

        {/* Main Title */}
        <div className="space-y-1">
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none uppercase">Certificate of Completion</h3>
          <div className="w-12 h-1 bg-amber-400 mx-auto rounded-full" />
        </div>

        {/* Recipient */}
        <div className="w-full">
          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-0.5">This is to certify that</p>
          <p className="text-2xl sm:text-3xl font-serif font-black text-indigo-900 truncate leading-tight tracking-tight px-2">
            {certificate.full_name}
          </p>
        </div>

        {/* Achievement details */}
        <div className="space-y-1">
          <p className="text-[10px] font-medium text-slate-600 italic">has successfully completed</p>
          <p className="text-md sm:text-lg font-black text-slate-800 max-w-[90%] mx-auto leading-tight">{certificate.course_title}</p>
          <div className="flex items-center justify-center flex-wrap gap-2 mt-1">
            <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm ${stage.color} border border-white/50`}>
              {stage.emoji} {stage.label}
            </span>
            {isProfessional && (
              <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm bg-amber-500 text-white border border-white/50">
                ⭐ Professional Development
              </span>
            )}
          </div>
        </div>

        {/* Footer metadata */}
        <div className="w-full flex items-end justify-between pt-4 border-t border-slate-100 mt-2 px-2 sm:px-4">
          <div className="text-left">
            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Completed</p>
            <p className="text-[10px] font-bold text-slate-900">{formatDate(certificate.completion_date)}</p>
          </div>

          <div className="flex flex-col items-center transform hover:scale-105 transition-transform">
            <div className="p-1 px-1.5 bg-white border border-slate-900/10 rounded overflow-hidden shadow-sm">
              <QRCodeSVG
                value={getFullVerificationUrl(certificate.verification_url)}
                size={48}
                level="M"
                includeMargin={false}
              />
            </div>
          </div>

          <div className="text-right">
            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Certificate ID</p>
            <p className="text-[9px] font-mono font-black text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100 italic">
              {certificate.certificate_number}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
