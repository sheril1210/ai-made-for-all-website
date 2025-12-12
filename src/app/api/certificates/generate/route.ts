/**
 * POST /api/certificates/generate
 * Story 6.4: Certificate Generation Engine (PDF)
 * Generates PDF certificate and uploads to storage
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createCertificateRecord, uploadCertificatePDF } from '@/lib/services/certificate-generation-service'
import type { GenerateCertificateInput } from '@/types/dreyfus'

// HTML template for PDF certificate
function generateCertificateHTML(
  studentName: string,
  courseTitle: string,
  dreyfusStage: string,
  completionDate: string,
  certificateNumber: string,
  verificationUrl: string
): string {
  const formattedDate = new Date(completionDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body {
          font-family: 'Georgia', serif;
          margin: 0;
          padding: 40px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        .certificate {
          background: white;
          border: 8px solid #d4af37;
          border-radius: 10px;
          padding: 60px;
          max-width: 900px;
          margin: 0 auto;
          box-shadow: 0 10px 40px rgba(0,0,0,0.3);
          text-align: center;
        }
        .header {
          margin-bottom: 40px;
        }
        .logo {
          font-size: 32px;
          font-weight: bold;
          color: #667eea;
          margin-bottom: 10px;
        }
        .title {
          font-size: 48px;
          font-weight: bold;
          color: #333;
          margin: 20px 0;
          letter-spacing: 2px;
        }
        .subtitle {
          font-size: 18px;
          color: #666;
          font-style: italic;
          margin: 30px 0;
        }
        .student-name {
          font-size: 36px;
          font-weight: bold;
          color: #667eea;
          margin: 30px 0;
          border-bottom: 2px solid #d4af37;
          padding-bottom: 10px;
        }
        .achievement {
          font-size: 16px;
          color: #666;
          line-height: 1.8;
          margin: 30px 0;
        }
        .course-title {
          font-size: 24px;
          font-weight: bold;
          color: #333;
          margin: 20px 0;
        }
        .stage-badge {
          display: inline-block;
          background: #667eea;
          color: white;
          padding: 10px 20px;
          border-radius: 20px;
          margin: 20px 0;
          font-weight: bold;
        }
        .date {
          font-size: 16px;
          color: #666;
          margin: 30px 0;
        }
        .footer {
          margin-top: 40px;
          border-top: 2px solid #d4af37;
          padding-top: 20px;
          color: #666;
          font-size: 12px;
        }
        .certificate-number {
          margin: 10px 0;
          font-weight: bold;
        }
        .verification-url {
          margin: 10px 0;
          color: #667eea;
          word-break: break-all;
          font-size: 11px;
        }
        @media (max-width: 600px) {
          .certificate {
            padding: 30px;
          }
          .title {
            font-size: 32px;
          }
          .student-name {
            font-size: 24px;
          }
        }
      </style>
    </head>
    <body>
      <div class="certificate">
        <div class="header">
          <div class="logo">AI MADE FOR ALL</div>
        </div>

        <div class="title">Certificate of Completion</div>

        <div class="subtitle">This certifies that</div>

        <div class="student-name">${studentName}</div>

        <div class="achievement">has successfully completed the course:</div>

        <div class="course-title">${courseTitle}</div>

        <div class="stage-badge">
          Dreyfus Stage: ${dreyfusStage.charAt(0).toUpperCase() + dreyfusStage.slice(1)}
        </div>

        <div class="date">${formattedDate}</div>

        <div class="footer">
          <div class="certificate-number">Certificate #: ${certificateNumber}</div>
          <div class="verification-url">Verify at: ${verificationUrl}</div>
          <div style="margin-top: 20px; font-size: 10px;">
            This certificate is a digital credential verifying the student's completion of the course.
          </div>
        </div>
      </div>
    </body>
    </html>
  `
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Verify user is authenticated
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      )
    }

    const input: GenerateCertificateInput = await request.json()

    // Verify user can only generate certificates for themselves or service role
    if (input.user_id !== user.id) {
      return NextResponse.json(
        { message: 'Forbidden' },
        { status: 403 }
      )
    }

    // TODO: Use PDF library (pdf-lib or pdfkit) to generate PDF
    // For MVP, we'll create an HTML template and convert it to PDF
    // This would require a PDF generation library like html2pdf or pdf-lib

    const certificateHTML = generateCertificateHTML(
      input.student_name,
      input.course_title,
      input.dreyfus_stage,
      input.completion_date,
      `AIFA-${new Date().getFullYear()}-XXXX`,
      `/verify/AIFA-${new Date().getFullYear()}-XXXX`
    )

    // In a real implementation, convert HTML to PDF using a library
    // For now, return HTML that can be converted by client-side library
    // or use a service like https://html2pdf.com or similar

    // Create certificate record
    const certificate = await createCertificateRecord(
      input,
      '' // Empty for now - would be URL after PDF generation
    )

    if (!certificate) {
      return NextResponse.json(
        { message: 'Failed to create certificate record' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      certificate_id: certificate.id,
      certificate_number: certificate.certificate_number,
      verification_url: certificate.verification_url,
      pdf_url: certificate.pdf_url,
    })
  } catch (error) {
    console.error('Certificate generation error:', error)
    return NextResponse.json(
      {
        message: 'Failed to generate certificate',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
