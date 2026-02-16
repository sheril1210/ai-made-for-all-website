/**
 * Certificate Verification Form Component
 * Story 6.8: Public Certificate Verification System
 *
 * Public form for verifying certificate authenticity
 */

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

interface VerificationResult {
  status: 'valid' | 'invalid' | 'revoked';
  message: string;
  certificate?: {
    number: string;
    studentName: string;
    courseTitle: string;
    dreyfusStage: string;
    completionDate: string;
    issuedDate: string;
    verificationTimestamp: string;
    verifiedBy: string;
    revokedDate?: string;
  };
}

export function CertificateVerificationForm() {
  const [certificateNumber, setCertificateNumber] = useState('');
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(
        `/api/certificates/verify?number=${encodeURIComponent(certificateNumber)}`
      );

      if (!response.ok) {
        const data = await response.json();
        setResult({
          status: 'invalid',
          message: data.message || 'Certificate not found',
        });
        return;
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError('An error occurred while verifying the certificate. Please try again.');
      console.error('Verification error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTryAgain = () => {
    setCertificateNumber('');
    setResult(null);
    setError(null);
  };

  const downloadVerificationProof = async () => {
    if (!result?.certificate) return;

    try {
      // Dynamically import pdf-lib to avoid SSR issues
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');

      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([600, 800]);
      const { width, height } = page.getSize();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      // Helper to draw text centered
      const drawCenteredText = (text: string, y: number, size: number, fontToUse = font, color = rgb(0, 0, 0)) => {
        const textWidth = fontToUse.widthOfTextAtSize(text, size);
        page.drawText(text, {
          x: (width - textWidth) / 2,
          y,
          size,
          font: fontToUse,
          color,
        });
      };

      // Header
      drawCenteredText('AI Made For All', height - 100, 24, fontBold, rgb(0, 0.2, 0.4));
      drawCenteredText('Certificate Verification Report', height - 140, 18, fontBold);

      // Status
      const statusColor = result.status === 'valid' ? rgb(0, 0.5, 0) : rgb(0.8, 0, 0);
      drawCenteredText(
        result.status === 'valid' ? 'VALID CERTIFICATE' : 'INVALID/REVOKED',
        height - 180,
        20,
        fontBold,
        statusColor
      );

      // Certificate Details
      let y = height - 240;
      const lineHeight = 30;
      const leftMargin = 50;

      const drawDetail = (label: string, value: string) => {
        page.drawText(label, { x: leftMargin, y, size: 12, font: font, color: rgb(0.4, 0.4, 0.4) });
        page.drawText(value, { x: leftMargin + 150, y, size: 12, font: fontBold, color: rgb(0, 0, 0) });
        y -= lineHeight;
      };

      drawDetail('Certificate Number:', result.certificate.number);
      drawDetail('Student Name:', result.certificate.studentName);
      drawDetail('Course Title:', result.certificate.courseTitle);
      drawDetail('Dreyfus Stage:', result.certificate.dreyfusStage);
      drawDetail('Completion Date:', result.certificate.completionDate);
      drawDetail('Issued Date:', result.certificate.issuedDate);

      // Verification Metadata
      y -= 40;
      page.drawLine({
        start: { x: leftMargin, y: y + 20 },
        end: { x: width - leftMargin, y: y + 20 },
        thickness: 1,
        color: rgb(0.8, 0.8, 0.8),
      });

      page.drawText('Verification Details', { x: leftMargin, y, size: 14, font: fontBold });
      y -= 25;
      drawDetail('Verified On:', result.certificate.verificationTimestamp);
      drawDetail('Verified By:', result.certificate.verifiedBy);

      // Footer
      drawCenteredText('This document serves as proof of verification.', 50, 10, font, rgb(0.5, 0.5, 0.5));

      // Serialize the PDFDocument to bytes (a Uint8Array)
      const pdfBytes = await pdfDoc.save();

      // Trigger download
      const blob = new Blob([pdfBytes as any], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `verification-${result.certificate.number}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Error generating PDF:', err);
      // Fallback to alert if PDF generation fails
      alert('Failed to generate verification PDF. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        {!result && (
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              🔍 Verify Certificate
            </h1>
            <p className="text-xl text-gray-600">
              Enter the certificate number to verify its authenticity
            </p>
          </div>
        )}

        {/* Verification Form - Only show if no result yet */}
        {!result && (
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <form onSubmit={handleVerify} className="space-y-6">
              <div>
                <label htmlFor="certificate-number" className="block text-sm font-medium text-gray-700 mb-2">
                  Certificate Number
                </label>
                <Input
                  id="certificate-number"
                  type="text"
                  placeholder="AIFA-2025-A3F2B7C1"
                  value={certificateNumber}
                  onChange={(e) => setCertificateNumber(e.target.value.toUpperCase())}
                  className="text-lg"
                  required
                />
                <p className="mt-2 text-sm text-gray-500">
                  Format: AIFA-YYYY-XXXXXXXX
                </p>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-red-800">{error}</p>
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={loading || !certificateNumber}
              >
                {loading ? 'Verifying...' : 'Verify Certificate'}
              </Button>
            </form>

            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900">
                This verification system is publicly accessible. No login required.
              </p>
            </div>
          </div>
        )}

        {/* Valid Result */}
        {result?.status === 'valid' && result.certificate && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="flex items-center gap-3 mb-6">
                <CheckCircle2 className="w-12 h-12 text-green-600" />
                <div>
                  <h2 className="text-2xl font-bold text-green-900">VALID CERTIFICATE</h2>
                  <p className="text-green-700">{result.message}</p>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Certificate Details
                </h3>
                <dl className="space-y-3">
                  <div className="flex justify-between py-2">
                    <dt className="text-gray-600">Student Name:</dt>
                    <dd className="font-medium text-gray-900">{result.certificate.studentName}</dd>
                  </div>
                  <div className="flex justify-between py-2 border-t">
                    <dt className="text-gray-600">Course Title:</dt>
                    <dd className="font-medium text-gray-900">{result.certificate.courseTitle}</dd>
                  </div>
                  <div className="flex justify-between py-2 border-t">
                    <dt className="text-gray-600">Dreyfus Stage:</dt>
                    <dd className="font-medium text-gray-900">{result.certificate.dreyfusStage}</dd>
                  </div>
                  <div className="flex justify-between py-2 border-t">
                    <dt className="text-gray-600">Completion Date:</dt>
                    <dd className="font-medium text-gray-900">{result.certificate.completionDate}</dd>
                  </div>
                  <div className="flex justify-between py-2 border-t">
                    <dt className="text-gray-600">Issued Date:</dt>
                    <dd className="font-medium text-gray-900">{result.certificate.issuedDate}</dd>
                  </div>
                  <div className="flex justify-between py-2 border-t">
                    <dt className="text-gray-600">Certificate Number:</dt>
                    <dd className="font-mono text-gray-900">{result.certificate.number}</dd>
                  </div>
                </dl>
              </div>

              <div className="border-t border-gray-200 mt-6 pt-6 bg-gray-50 rounded p-4">
                <p className="text-sm text-gray-600">
                  Verification Timestamp: {new Date(result.certificate.verificationTimestamp).toLocaleString()}
                </p>
                <p className="text-sm text-gray-600">
                  Verified by: {result.certificate.verifiedBy}
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <Button onClick={downloadVerificationProof} variant="outline" className="flex-1">
                Download Verification Proof
              </Button>
              <Button onClick={handleTryAgain} variant="secondary" className="flex-1">
                Verify Another
              </Button>
            </div>
          </div>
        )}

        {/* Invalid Result */}
        {result?.status === 'invalid' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="flex items-center gap-3 mb-6">
                <XCircle className="w-12 h-12 text-red-600" />
                <div>
                  <h2 className="text-2xl font-bold text-red-900">CERTIFICATE NOT FOUND</h2>
                </div>
              </div>

              <p className="text-red-700 mb-6">
                {result.message}
              </p>

              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-900">
                  If you believe this is an error, please contact support at:{' '}
                  <a href="mailto:support@ai-made-for-all.com" className="font-semibold underline">
                    support@ai-made-for-all.com
                  </a>
                </p>
              </div>
            </div>

            <Button onClick={handleTryAgain} className="w-full">
              Try Again
            </Button>
          </div>
        )}

        {/* Revoked Result */}
        {result?.status === 'revoked' && result.certificate && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="flex items-center gap-3 mb-6">
                <AlertTriangle className="w-12 h-12 text-orange-600" />
                <div>
                  <h2 className="text-2xl font-bold text-orange-900">CERTIFICATE REVOKED</h2>
                </div>
              </div>

              <p className="text-orange-700 mb-6">
                {result.message}
              </p>

              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Certificate Details (for audit purposes)
                </h3>
                <dl className="space-y-3">
                  <div className="flex justify-between py-2">
                    <dt className="text-gray-600">Course Title:</dt>
                    <dd className="font-medium text-gray-900">{result.certificate.courseTitle}</dd>
                  </div>
                  <div className="flex justify-between py-2 border-t">
                    <dt className="text-gray-600">Certificate Number:</dt>
                    <dd className="font-mono text-gray-900">{result.certificate.number}</dd>
                  </div>
                  {result.certificate.revokedDate && (
                    <div className="flex justify-between py-2 border-t">
                      <dt className="text-gray-600">Revoked On:</dt>
                      <dd className="font-medium text-gray-900">
                        {new Date(result.certificate.revokedDate).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="mt-6 bg-orange-50 border border-orange-200 rounded-lg p-4">
                <p className="text-sm text-orange-900">
                  For questions, contact:{' '}
                  <a href="mailto:support@ai-made-for-all.com" className="font-semibold underline">
                    support@ai-made-for-all.com
                  </a>
                </p>
              </div>
            </div>

            <Button onClick={handleTryAgain} className="w-full">
              Verify Another
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default CertificateVerificationForm;
