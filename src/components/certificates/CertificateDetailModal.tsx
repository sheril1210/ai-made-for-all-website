/**
 * CertificateDetailModal Component
 * Modal showing full certificate details with viewing, sharing, and download options
 */

'use client'

import type { Certificate } from '@/types/dreyfus'
import { useState } from 'react'
import { X, Copy, Download, Share2, Linkedin, Twitter, Check, ExternalLink } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { getDeploymentUrl } from '@/lib/env'

interface CertificateDetailModalProps {
  certificate: Certificate
  onClose: () => void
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

export function CertificateDetailModal({
  certificate,
  onClose,
  isProfessional,
}: CertificateDetailModalProps) {
  const [copied, setCopied] = useState(false)
  const stage = getStageInfo(certificate.dreyfus_stage)

  const getFullVerificationUrl = (url: string) => {
    if (!url) return ''

    const cleanBaseUrl = getDeploymentUrl()

    // Clean URL: trim whitespace and possible trailing dash from legacy generation
    let cleanUrl = url.trim();
    if (cleanUrl.endsWith('-')) {
      cleanUrl = cleanUrl.slice(0, -1);
    }

    if (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://')) {
      try {
        const urlObj = new URL(cleanUrl)
        // If it's the hardcoded domain that fails, convert to current deployment URL
        if (urlObj.hostname === 'ai-made-for-all.com' || urlObj.hostname === 'www.ai-made-for-all.com') {
          return `${cleanBaseUrl}${urlObj.pathname}`
        }
        return cleanUrl
      } catch (e) {
        return cleanUrl
      }
    }
    // If it's a relative path
    return `${cleanBaseUrl}${cleanUrl.startsWith('/') ? '' : '/'}${cleanUrl}`
  }

  const handleCopyVerificationUrl = async () => {
    const fullUrl = getFullVerificationUrl(certificate.verification_url)
    await navigator.clipboard.writeText(fullUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleShareLinkedIn = () => {
    const text = `I just completed ${certificate.course_title} on AI Made For All! 🎓 #AIeducation #SkillBuilding`
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
      getFullVerificationUrl(certificate.verification_url)
    )}&summary=${encodeURIComponent(text)}`
    window.open(url, '_blank')
  }

  const handleShareTwitter = () => {
    const text = `I just completed ${certificate.course_title} on AI Made For All! 🎓 #AIeducation #SkillBuilding`
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      text
    )}&url=${encodeURIComponent(
      getFullVerificationUrl(certificate.verification_url)
    )}`
    window.open(url, '_blank')
  }

  const handleDownloadPDF = () => {
    if (certificate.pdf_url) {
      const link = document.createElement('a')
      link.href = certificate.pdf_url
      // Using slugified title for filename as per requirement
      const slug = certificate.course_title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
      link.download = `${slug}_certificate.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl shadow-2xl max-w-6xl w-full max-h-[98vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
        {/* Header content */}
        <div className="relative border-b border-slate-100 px-8 py-4 flex items-center justify-between bg-white shrink-0">
          <div>
            <h2 className="text-xl font-black text-slate-900">Certificate Details</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Official Achievement Record</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800 rounded-xl transition-all active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal body - 2 column layout */}
        <div className="flex-1 overflow-y-auto lg:overflow-hidden p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">

            {/* Left Column: Certificate Visual (Large) */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="relative group">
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
              </div>
            </div>

            {/* Right Column: Interaction Details (Sharing, Verification, Actions) */}
            <div className="lg:col-span-5 flex flex-col gap-5 overflow-y-auto lg:overflow-visible pr-1">
              {/* Verification & ID */}
              <div className="bg-slate-50/50 rounded-2xl p-5 border border-slate-200/60 shadow-inner">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="flex items-center gap-2 text-xs font-black text-slate-900 uppercase tracking-widest">
                    <ExternalLink className="w-3.5 h-3.5 text-indigo-600" /> Verification
                  </h4>
                  <span className="text-[9px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase">{certificate.certificate_number}</span>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Verification Link</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={getFullVerificationUrl(certificate.verification_url)}
                        readOnly
                        className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white font-medium text-slate-600 focus:outline-none"
                      />
                      <button
                        onClick={handleCopyVerificationUrl}
                        className={`px-4 py-2 rounded-xl text-[10px] font-bold transition-all active:scale-95 flex items-center gap-2 shrink-0 ${copied
                          ? 'bg-emerald-500 text-white'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100'
                          }`}
                      >
                        {copied ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>

                  {/* Added Larger Scanable QR Code */}
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-4">
                    <div className="p-2 bg-white rounded-2xl border border-slate-200 shadow-sm shrink-0">
                      <QRCodeSVG
                        value={getFullVerificationUrl(certificate.verification_url)}
                        size={80}
                        level="Q"
                        includeMargin={true}
                      />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest mb-1">Scan to Verify</p>
                      <p className="text-[9px] font-medium text-slate-500 leading-tight">
                        Point your camera at the QR code to verify this certificate instantly on our official platform.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sharing */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <h4 className="flex items-center gap-2 text-xs font-black text-slate-900 uppercase tracking-widest mb-3">
                  <Share2 className="w-3.5 h-3.5 text-indigo-600" /> Share Achievement
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleShareLinkedIn}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-indigo-50 hover:border-indigo-200 transition-all font-bold text-xs"
                  >
                    <Linkedin className="w-4 h-4 text-[#0A66C2]" /> LinkedIn
                  </button>
                  <button
                    onClick={handleShareTwitter}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-sky-50 hover:border-sky-200 transition-all font-bold text-xs"
                  >
                    <Twitter className="w-4 h-4 text-[#1DA1F2]" /> Twitter
                  </button>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="flex flex-col gap-3 mt-auto">
                <button
                  onClick={handleDownloadPDF}
                  disabled={!certificate.pdf_url || certificate.is_revoked}
                  className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all font-black uppercase tracking-widest shadow-xl shadow-indigo-100 disabled:bg-slate-300 disabled:shadow-none active:scale-95"
                >
                  <Download className="w-4 h-4" />
                  {certificate.is_revoked ? 'Revoked' : 'Download PDF'}
                </button>
                <button
                  onClick={onClose}
                  className="w-full px-6 py-3 bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-all font-bold text-sm active:scale-95"
                >
                  Close View
                </button>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl">
                <p className="text-[9px] font-black text-amber-700 uppercase tracking-widest leading-relaxed text-center">
                  Verified by AI Made For All Blockchain Integration
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

