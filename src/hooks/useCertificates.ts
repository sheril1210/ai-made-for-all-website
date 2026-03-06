/**
 * useCertificates Hook
 * Story 6.5: Student Certificate Dashboard & Download
 * Story 6.6: Parent & Professional Certificate Access
 */

'use client'

import { useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import { getUserCertificates, getCertificateByNumber } from '@/lib/services/dreyfus-service'
import type { Certificate } from '@/types/dreyfus'

export interface UseCertificatesState {
  certificates: Certificate[]
  loading: boolean
  error: Error | null
  refetch: () => Promise<void>
}

export function useCertificates(userId?: string): UseCertificatesState {
  const { user, loading: authLoading } = useAuth()
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchCertificates = async () => {
    const targetUserId = userId || user?.id
    if (!targetUserId) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const certs = await getUserCertificates(targetUserId)
      setCertificates(certs)
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch certificates'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!authLoading && (userId || user?.id)) {
      fetchCertificates()
    }
  }, [userId, user?.id, authLoading])

  const refetch = async () => {
    await fetchCertificates()
  }

  return {
    certificates,
    loading: loading || authLoading,
    error,
    refetch,
  }
}

/**
 * Hook to verify certificate by number
 */
export function useCertificateVerification(certificateNumber: string) {
  const [certificate, setCertificate] = useState<Certificate | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [revoked, setRevoked] = useState(false)

  useEffect(() => {
    if (!certificateNumber) {
      setLoading(false)
      return
    }

    const verifyCertificate = async () => {
      try {
        setLoading(true)
        setError(null)

        // Trim trailing dash if present (legacy generation issue)
        const cleanNumber = certificateNumber.endsWith('-')
          ? certificateNumber.slice(0, -1)
          : certificateNumber

        const cert = await getCertificateByNumber(cleanNumber)
        if (cert) {
          setCertificate(cert)
          setRevoked(cert.is_revoked)
        } else {
          setError(new Error('Certificate not found or has been revoked'))
          setRevoked(true)
        }
      } catch (err) {
        setError(
          err instanceof Error ? err : new Error('Failed to verify certificate')
        )
      } finally {
        setLoading(false)
      }
    }

    verifyCertificate()
  }, [certificateNumber])

  return {
    certificate,
    loading,
    error,
    revoked,
  }
}
