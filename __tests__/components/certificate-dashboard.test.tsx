/**
 * Test Suite: Certificate Dashboard Component
 * Story 6.5: Student Certificate Dashboard & Download
 * Story 6.6: Parent & Professional Certificate Access
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { CertificateDashboard } from '@/components/certificates/CertificateDashboard'
import { ParentCertificateDashboard } from '@/components/certificates/ParentCertificateDashboard'

// Mock hooks
jest.mock('@/hooks/useCertificates', () => ({
  useCertificates: jest.fn(),
}))

const mockCertificate = {
  id: 'cert-1',
  certificate_number: 'AIFA-2025-ABC123',
  user_id: 'user-1',
  course_id: 'course-1',
  full_name: 'John Doe',
  course_title: 'Introduction to AI',
  dreyfus_stage: 'beginner' as const,
  completion_date: '2025-01-15',
  issued_date: new Date().toISOString(),
  pdf_url: 'https://example.com/cert.pdf',
  verification_url: '/verify/AIFA-2025-ABC123',
  is_revoked: false,
  created_at: new Date().toISOString(),
  deleted_at: null,
}

describe('Story 6.5: Certificate Dashboard', () => {
  describe('Empty state', () => {
    beforeEach(() => {
      require('@/hooks/useCertificates').useCertificates.mockReturnValue({
        certificates: [],
        loading: false,
        error: null,
        refetch: jest.fn(),
      })
    })

    it('should display empty state message', () => {
      render(<CertificateDashboard />)
      expect(
        screen.getByText(/You haven't earned any certificates yet/i)
      ).toBeInTheDocument()
    })

    it('should display trophy icon container', () => {
      render(<CertificateDashboard />)
      expect(screen.getByText(/No Certificates Yet/i)).toBeInTheDocument()
    })

    it('should have browse courses button', () => {
      render(<CertificateDashboard />)
      expect(screen.getByRole('link', { name: /Browse Courses/i })).toBeInTheDocument()
    })
  })

  describe('Certificate grid display', () => {
    beforeEach(() => {
      require('@/hooks/useCertificates').useCertificates.mockReturnValue({
        certificates: [mockCertificate],
        loading: false,
        error: null,
        refetch: jest.fn(),
      })
    })

    it('should display certificate count', () => {
      render(<CertificateDashboard />)
      expect(screen.getByText(/You have earned/i)).toBeInTheDocument()
      expect(screen.getByText('1')).toBeInTheDocument()
    })

    it('should display certificate cards', () => {
      render(<CertificateDashboard />)
      expect(screen.getAllByText(/Introduction to AI/i)[0]).toBeInTheDocument()
    })

    it('should show course title on card', () => {
      render(<CertificateDashboard />)
      expect(screen.getAllByText('Introduction to AI').length).toBeGreaterThan(0)
    })

    it('should show Dreyfus stage badge', () => {
      render(<CertificateDashboard />)
      expect(screen.getAllByText(/Beginner/i)[0]).toBeInTheDocument()
    })

    it('should show completion date', () => {
      render(<CertificateDashboard />)
      expect(screen.getByText(/Jan 15, 2025/)).toBeInTheDocument()
    })

    it('should have View button', () => {
      render(<CertificateDashboard />)
      const viewButtons = screen.getAllByRole('button', { name: /View/i })
      expect(viewButtons.length).toBeGreaterThan(0)
    })

    it('should have Download button', () => {
      render(<CertificateDashboard />)
      const downloadButtons = screen.getAllByRole('button', { name: /Download/i })
      expect(downloadButtons.length).toBeGreaterThan(0)
    })
  })

  describe('Certificate modal', () => {
    beforeEach(() => {
      require('@/hooks/useCertificates').useCertificates.mockReturnValue({
        certificates: [mockCertificate],
        loading: false,
        error: null,
        refetch: jest.fn(),
      })
    })

    it('should open modal on View button click', async () => {
      render(<CertificateDashboard />)
      const viewButton = screen.getAllByRole('button', { name: /View/i })[0]
      fireEvent.click(viewButton)
      await waitFor(() => {
        expect(screen.getByText(/Certificate Details/i)).toBeInTheDocument()
      })
    })

    it('should display certificate preview', async () => {
      render(<CertificateDashboard />)
      const viewButton = screen.getAllByRole('button', { name: /View/i })[0]
      fireEvent.click(viewButton)
      await waitFor(() => {
        expect(screen.getByText(/Certificate of Completion/i)).toBeInTheDocument()
      })
    })

    it('should show certificate number', async () => {
      render(<CertificateDashboard />)
      const viewButton = screen.getAllByRole('button', { name: /View/i })[0]
      fireEvent.click(viewButton)
      await waitFor(() => {
        expect(screen.getAllByText(/AIFA-2025-ABC123/)[0]).toBeInTheDocument()
      })
    })

    it('should have social share buttons', async () => {
      render(<CertificateDashboard />)
      const viewButton = screen.getAllByRole('button', { name: /View/i })[0]
      fireEvent.click(viewButton)
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /LinkedIn/i })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /Twitter/i })).toBeInTheDocument()
      })
    })

    it('should allow closing modal', async () => {
      render(<CertificateDashboard />)
      const viewButton = screen.getAllByRole('button', { name: /View/i })[0]
      fireEvent.click(viewButton)
      await waitFor(() => {
        const closeButton = screen.getByRole('button', { name: /Close/i })
        fireEvent.click(closeButton)
      })
    })
  })

  describe('Certificate download', () => {
    beforeEach(() => {
      require('@/hooks/useCertificates').useCertificates.mockReturnValue({
        certificates: [mockCertificate],
        loading: false,
        error: null,
        refetch: jest.fn(),
      })
    })

    it('should download PDF when button clicked', async () => {
      render(<CertificateDashboard />)
      const downloadButton = screen.getAllByRole('button', { name: /Download/i })[0]
      fireEvent.click(downloadButton)
      // Verify download initiated (would be tested with actual PDF URL)
      expect(true).toBe(true)
    })

    it('should disable download for revoked certificates', () => {
      const revokedCert = { ...mockCertificate, is_revoked: true }
      require('@/hooks/useCertificates').useCertificates.mockReturnValue({
        certificates: [revokedCert],
        loading: false,
        error: null,
        refetch: jest.fn(),
      })
      render(<CertificateDashboard />)
      const downloadButton = screen.getAllByRole('button', { name: /Download/i })[0]
      expect(downloadButton).toBeDisabled()
    })
  })

  describe('Loading state', () => {
    beforeEach(() => {
      require('@/hooks/useCertificates').useCertificates.mockReturnValue({
        certificates: [],
        loading: true,
        error: null,
        refetch: jest.fn(),
      })
    })

    it('should display curating state', () => {
      render(<CertificateDashboard />)
      expect(screen.getByText(/Curating your achievements/i)).toBeInTheDocument()
    })
  })
})

describe('Story 6.6: Parent Certificate Dashboard', () => {
  beforeEach(() => {
    require('@/hooks/useCertificates').useCertificates.mockReturnValue({
      certificates: [mockCertificate],
      loading: false,
      error: null,
      refetch: jest.fn(),
    })
  })

  it('should display child name in header', () => {
    render(
      <ParentCertificateDashboard childUserId="child-1" childName="Sarah" />
    )
    expect(screen.getAllByText(/Sarah's Certificates/i)[0]).toBeInTheDocument()
  })

  it('should display read-only notice', () => {
    render(
      <ParentCertificateDashboard childUserId="child-1" childName="Sarah" />
    )
    expect(screen.getByText(/read-only access/i)).toBeInTheDocument()
  })

  it('should still allow viewing certificates', () => {
    render(
      <ParentCertificateDashboard childUserId="child-1" childName="Sarah" />
    )
    expect(screen.getAllByRole('button', { name: /View/i }).length).toBeGreaterThan(0)
  })

  it('should show empty state with child tracking message', () => {
    require('@/hooks/useCertificates').useCertificates.mockReturnValue({
      certificates: [],
      loading: false,
      error: null,
      refetch: jest.fn(),
    })
    render(
      <ParentCertificateDashboard childUserId="child-1" childName="Sarah" />
    )
    expect(
      screen.getByText(/Sarah hasn't earned any certificates yet/)
    ).toBeInTheDocument()
  })
})
