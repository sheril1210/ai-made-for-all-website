# Story 6.4: Certificate Generation Engine (PDF)

**Epic:** Epic 6 - Dreyfus Progression & Certificate System

As a **system**,
I want **to automatically generate PDF certificates when students complete courses**,
So that **students receive verifiable proof of accomplishment immediately upon completion**.

**Acceptance Criteria:**

**Given** A student completes a course (all modules and assessments passed)
**When** `enrollments.progress_percentage` reaches 100
**Then** A background job triggers certificate generation

**And** Certificate generation process:
1. Query student and course data (student name, course title, completion date, current Dreyfus stage)
2. Generate unique certificate number: `AIFA-{YYYY}-{8-char-hex}`
   - Example: `AIFA-2025-A3F2B7C1`
3. Create `certificates` record with metadata
4. Generate PDF using a certificate template library (e.g., `pdf-lib` or `pdfkit`)
5. Upload PDF to Supabase Storage bucket: `certificates/{user_id}/{certificate_id}.pdf`
6. Update `certificates.pdf_url` with storage path
7. Update `certificates.verification_url` with public verification link: `https://ai-made-for-all.com/verify/{certificate_number}`

**And** PDF certificate design includes:
- Platform logo (top center)
- Certificate title: "Certificate of Completion"
- "This certifies that" language
- Student full name (large, centered)
- "has successfully completed"
- Course title (bold)
- Dreyfus stage indicator (e.g., "at Beginner level")
- Completion date (formatted: "January 15, 2025")
- Certificate number (bottom, small font)
- Verification URL and QR code (bottom right)
- Decorative border (warm, professional design per UXR22)

**And** Accessibility requirements (NFR48, UXR12):
- PDF must be tagged for screen readers
- Text must have sufficient contrast (WCAG AA)
- Font size minimum 12pt for body text

**And** Storage RLS policy:
```sql
CREATE POLICY select_own_certificate ON storage.objects
FOR SELECT
USING (
  bucket_id = 'certificates' AND
  auth.uid()::text = (string_to_array(name, '/'))[1]
);
```

**When** Certificate generation fails (e.g., storage error, PDF generation error)
**Then** Error is logged to monitoring system (Sentry)
**And** Student sees message: "Your certificate is being generated. Check back in a few minutes."
**And** Retry logic attempts generation 3 times with exponential backoff

---
