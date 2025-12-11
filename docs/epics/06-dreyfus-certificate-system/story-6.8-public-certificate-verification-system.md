# Story 6.8: Public Certificate Verification System

**Epic:** Epic 6 - Dreyfus Progression & Certificate System

As a **public user (employer, school, verifier)**,
I want **to verify the authenticity of certificates using a certificate number**,
So that **I can trust the validity of student accomplishments**.

**Acceptance Criteria:**

**Given** I have a certificate number (e.g., `AIFA-2025-A3F2B7C1`)
**When** I navigate to `/verify` or `/verify/{certificate_number}`
**Then** I see a verification form with:
- Input field: "Enter Certificate Number"
- "Verify" button
- Example format shown: "AIFA-YYYY-XXXXXXXX"

**When** I enter a valid certificate number and click "Verify"
**Then** I see certificate details:
- ✅ "Valid Certificate" badge (green)
- Student name (full_name from certificate record)
- Course title
- Dreyfus stage
- Completion date
- Issued date
- Certificate number
- Message: "This certificate was issued by AI Made For All and is valid."
- Option to download a verification PDF (proof of verification)

**When** I enter an invalid certificate number (not found in database)
**Then** I see:
- ❌ "Certificate Not Found" message (red)
- "This certificate number does not exist in our system. Please check the number and try again."

**When** I enter a revoked certificate number (`is_revoked = TRUE`)
**Then** I see:
- ⚠️ "Certificate Revoked" badge (orange)
- Message: "This certificate has been revoked and is no longer valid. Contact support for more information."
- Certificate details are still shown (for audit purposes)

**When** I enter a soft-deleted certificate number (`deleted_at IS NOT NULL`)
**Then** I see:
- ❌ "Certificate Not Found" (same as invalid - deleted certificates are not publicly verifiable)

**And** Verification page is public (no authentication required)
**And** Verification API endpoint: `GET /api/certificates/verify?number={certificate_number}`
**And** Rate limiting applied (max 10 verifications per IP per minute to prevent scraping)

**And** QR code on certificate PDF links directly to: `https://ai-made-for-all.com/verify/{certificate_number}`
**When** QR code is scanned, verification page auto-populates and shows results

---

## UI Wireframe

```
VERIFICATION FORM (initial state):
┌──────────────────────────────────────────────────────────────────────┐
│  AI Made For All - Certificate Verification                         │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                                                                  │ │
│  │                    🔍 Verify Certificate                        │ │
│  │                                                                  │ │
│  │  Enter the certificate number to verify its authenticity        │ │
│  │                                                                  │ │
│  │  Certificate Number:                                            │ │
│  │  ┌────────────────────────────────────────────────────────────┐ │ │
│  │  │ AIFA-2025-A3F2B7C1                                         │ │ │
│  │  └────────────────────────────────────────────────────────────┘ │ │
│  │                                                                  │ │
│  │  Format: AIFA-YYYY-XXXXXXXX                                     │ │
│  │                                                                  │ │
│  │                   [ Verify Certificate ]                        │ │
│  │                                                                  │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  This verification system is publicly accessible. No login required. │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘

VALID CERTIFICATE RESULT:
┌──────────────────────────────────────────────────────────────────────┐
│  Certificate Verification Result                                     │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                                                                  │ │
│  │                     ✅ VALID CERTIFICATE                        │ │
│  │                                                                  │ │
│  │  This certificate was issued by AI Made For All and is valid.  │ │
│  │                                                                  │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  Certificate Details                                                 │
│  ──────────────────                                                  │
│                                                                       │
│  Student Name:        Sarah Ahmed                                    │
│  Course Title:        Introduction to Artificial Intelligence        │
│  Dreyfus Stage:       🌿 Intermediate                                │
│  Completion Date:     March 15, 2025                                 │
│  Issued Date:         March 15, 2025                                 │
│  Certificate Number:  AIFA-2025-A3F2B7C1                             │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                                                                  │ │
│  │  Verification Timestamp: March 20, 2025 at 10:30 AM             │ │
│  │  Verified by: verification.ai-made-for-all.com                  │ │
│  │                                                                  │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  [ Download Verification Proof ]         [ Verify Another ]         │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘

INVALID CERTIFICATE RESULT:
┌──────────────────────────────────────────────────────────────────────┐
│  Certificate Verification Result                                     │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                                                                  │ │
│  │                  ❌ CERTIFICATE NOT FOUND                       │ │
│  │                                                                  │ │
│  │  This certificate number does not exist in our system.          │ │
│  │  Please check the number and try again.                         │ │
│  │                                                                  │ │
│  │  Entered: AIFA-2025-INVALID1                                    │ │
│  │                                                                  │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  If you believe this is an error, please contact support at:        │
│  support@ai-made-for-all.com                                         │
│                                                                       │
│  [ Try Again ]                                                       │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘

REVOKED CERTIFICATE RESULT:
┌──────────────────────────────────────────────────────────────────────┐
│  Certificate Verification Result                                     │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                                                                  │ │
│  │                  ⚠️ CERTIFICATE REVOKED                         │ │
│  │                                                                  │ │
│  │  This certificate has been revoked and is no longer valid.      │ │
│  │  Contact support for more information.                          │ │
│  │                                                                  │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  Certificate Details (for audit purposes)                            │
│  ────────────────────────────────────                                │
│                                                                       │
│  Student Name:        [Redacted for privacy]                         │
│  Course Title:        Introduction to Artificial Intelligence        │
│  Certificate Number:  AIFA-2025-A3F2B7C1                             │
│  Revoked Date:        March 18, 2025                                 │
│                                                                       │
│  For questions, contact: support@ai-made-for-all.com                 │
│                                                                       │
│  [ Verify Another ]                                                  │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- **Verification form:**
  - Clear heading "Verify Certificate"
  - Text input field for certificate number
  - Placeholder showing format (AIFA-YYYY-XXXXXXXX)
  - "Verify Certificate" button
  - Format example for guidance
  - Note that verification is public (no login required)
- **Valid certificate result:**
  - Large green checkmark with "VALID CERTIFICATE" badge
  - Success message confirming authenticity
  - Complete certificate details:
    - Student name
    - Course title
    - Dreyfus stage with emoji
    - Completion date
    - Issued date
    - Certificate number
  - Verification timestamp and system reference
  - "Download Verification Proof" button (PDF report)
  - "Verify Another" button to reset form
- **Invalid certificate result:**
  - Red X with "CERTIFICATE NOT FOUND" message
  - Clear error message
  - Shows entered certificate number
  - Support contact information
  - "Try Again" button to retry
- **Revoked certificate result:**
  - Orange warning icon with "CERTIFICATE REVOKED" badge
  - Warning message
  - Limited details shown (audit purposes)
  - Student name redacted for privacy
  - Revocation date displayed
  - Support contact for inquiries
  - "Verify Another" button
- **QR code integration:**
  - QR code on certificate links to /verify/{certificate_number}
  - Auto-populates verification form and shows results
- **Security features:**
  - Rate limiting (max 10 verifications per IP per minute)
  - Public access (no authentication needed)
  - Audit trail of verifications
- Accessible design with clear status indicators
- Responsive layout for mobile verification

---
