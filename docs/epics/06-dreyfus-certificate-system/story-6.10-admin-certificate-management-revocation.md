# Story 6.10: Admin Certificate Management & Revocation

**Epic:** Epic 6 - Dreyfus Progression & Certificate System

As an **administrator**,
I want **to view all certificates and revoke certificates if necessary**,
So that **I can maintain certificate integrity and handle rare cases of misconduct**.

**Acceptance Criteria:**

**Given** I am logged in as an admin
**When** I navigate to `/admin/certificates`
**Then** I see a table of all certificates with columns:
- Certificate number
- Student name
- Course title
- Issued date
- Status (Active / Revoked)
- Actions: "View" | "Revoke" | "Restore"

**And** Table is searchable by:
- Student name
- Course title
- Certificate number
**And** Table is filterable by:
- Status (Active / Revoked / All)
- Date range (issued date)

**When** I click "View" on a certificate
**Then** I see full certificate details + PDF preview
**And** I can download the certificate PDF

**When** I click "Revoke" on an active certificate
**Then** A confirmation modal appears:
- Warning: "Are you sure you want to revoke this certificate? This action will make it invalid for verification."
- Reason input field (required): "Reason for revocation"
- "Confirm Revoke" and "Cancel" buttons

**When** I confirm revocation
**Then** `certificates.is_revoked` is set to TRUE
**And** Revocation is logged in `audit_log` table:
  - `action = 'certificate_revoked'`
  - `admin_id = current_user_id`
  - `reason = entered_reason`
**And** Student receives notification: "Your certificate for {course_title} has been revoked. Contact support if you believe this is an error."

**When** I click "Restore" on a revoked certificate
**Then** Confirmation modal appears
**When** I confirm restoration
**Then** `certificates.is_revoked` is set to FALSE
**And** Restoration is logged in audit_log
**And** Student receives notification: "Your certificate for {course_title} has been restored."

**And** Revoked certificates:
- Remain in database (not deleted)
- Show "REVOKED" status in verification system
- Are excluded from student certificate dashboard count
- Remain accessible in admin view for audit

## UI Wireframe

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Admin: Certificate Management                        [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [All Certificates] [Active] [Revoked]                                     │
│  ──────────────────                                                         │
│                                                                             │
│  Search: [                                      ]  [🔍]                    │
│  Filter by: [Status: All ▼] [Date Range: All ▼]                           │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  CERTIFICATES                                         Export: [CSV]    ││
│  │                                                                         ││
│  │  ╔══════════╦═════════════╦═══════════════╦════════════╦═══════╦══════╗││
│  │  ║ Cert #   ║ Student     ║ Course        ║ Issued     ║Status ║Action║││
│  │  ╠══════════╬═════════════╬═══════════════╬════════════╬═══════╬══════╣││
│  │  ║ AI-24-   ║ Sarah       ║ AI            ║ Dec 1,     ║[ACTIVE]║[View║││
│  │  ║ 00123    ║ Johnson     ║ Fundamentals  ║ 2025       ║       ║Revok]║││
│  │  ╠══════════╬═════════════╬═══════════════╬════════════╬═══════╬══════╣││
│  │  ║ ML-24-   ║ Ahmed       ║ Machine       ║ Nov 28,    ║[ACTIVE]║[View║││
│  │  ║ 00089    ║ Hassan      ║ Learning      ║ 2025       ║       ║Revok]║││
│  │  ╠══════════╬═════════════╬═══════════════╬════════════╬═══════╬══════╣││
│  │  ║ AI-24-   ║ Michael     ║ AI Ethics     ║ Nov 15,    ║ [REV- ║[View║││
│  │  ║ 00078    ║ Chen        ║               ║ 2025       ║ OKED] ║Resto]║││
│  │  ╠══════════╬═════════════╬═══════════════╬════════════╬═══════╬══════╣││
│  │  ║ NN-24-   ║ Priya       ║ Neural        ║ Nov 10,    ║[ACTIVE]║[View║││
│  │  ║ 00065    ║ Sharma      ║ Networks      ║ 2025       ║       ║Revok]║││
│  │  ╠══════════╬═════════════╬═══════════════╬════════════╬═══════╬══════╣││
│  │  ║ ML-24-   ║ Fatima      ║ Machine       ║ Oct 22,    ║[ACTIVE]║[View║││
│  │  ║ 00051    ║ Al-Rashid   ║ Learning      ║ 2025       ║       ║Revok]║││
│  │  ╚══════════╩═════════════╩═══════════════╩════════════╩═══════╩══════╝││
│  │                                                                         ││
│  │  Showing 5 of 284 certificates  •  Page: [1] 2 3 ... 57               ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

CERTIFICATE DETAIL VIEW MODAL:
┌────────────────────────────────────────────────────────────────────────────┐
│  Certificate Details                                                   [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │                                                                         ││
│  │  ┌──────────────────────────────────────────────────────────────────┐ ││
│  │  │                                                                   │ ││
│  │  │              🎓 CERTIFICATE OF ACHIEVEMENT                        │ ││
│  │  │                                                                   │ ││
│  │  │                     Sarah Johnson                                │ ││
│  │  │                                                                   │ ││
│  │  │        Has successfully completed the course:                    │ ││
│  │  │           AI Fundamentals for Beginners                          │ ││
│  │  │                                                                   │ ││
│  │  │            Issued: December 1, 2025                              │ ││
│  │  │          Certificate #: AI-24-00123                              │ ││
│  │  │                                                                   │ ││
│  │  └──────────────────────────────────────────────────────────────────┘ ││
│  │                        [PDF PREVIEW]                                  ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  Certificate Information:                                                  │
│  • Student: Sarah Johnson (student@example.com)                           │
│  • Course: AI Fundamentals for Beginners                                  │
│  • Completion Date: Nov 30, 2025                                          │
│  • Issued Date: Dec 1, 2025                                               │
│  • Certificate Number: AI-24-00123                                        │
│  • Status: ACTIVE                                                         │
│  • Verification URL: https://platform.com/verify/AI-24-00123             │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐       │
│  │  Download PDF    │  │  Revoke Cert     │  │     Close        │       │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘       │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

REVOKE CERTIFICATE CONFIRMATION MODAL:
┌────────────────────────────────────────────────────────────────────────────┐
│  ⚠ Revoke Certificate?                                                 [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Are you sure you want to revoke this certificate?                        │
│                                                                             │
│  Certificate: AI-24-00123                                                  │
│  Student: Sarah Johnson                                                    │
│  Course: AI Fundamentals for Beginners                                    │
│  Issued: Dec 1, 2025                                                      │
│                                                                             │
│  ⚠ WARNING: This action will:                                             │
│  • Make the certificate invalid for verification                          │
│  • Mark the certificate as "REVOKED" in the system                        │
│  • Send notification to student                                           │
│  • Log this action in the audit trail                                     │
│  • Certificate cannot be reinstated (use Restore to reverse)              │
│                                                                             │
│  Reason for Revocation * (required):                                      │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │ Plagiarism detected in final assessment                            │   │
│  │                                                                     │   │
│  │                                                                     │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  [i] This reason will be logged in the audit trail for compliance         │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  Revoke Certificate│  │     Cancel       │                              │
│  └──────────────────┘  └──────────────────┘                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

REVOCATION SUCCESS NOTIFICATION:
┌────────────────────────────────────────────────────────────────────────────┐
│  ✓ Certificate Revoked                                                 [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Certificate AI-24-00123 has been successfully revoked.                   │
│                                                                             │
│  Actions completed:                                                        │
│  ✓ Certificate marked as REVOKED                                          │
│  ✓ Student (Sarah Johnson) notified via email                             │
│  ✓ Revocation logged in audit_log:                                        │
│    • Action: certificate_revoked                                           │
│    • Admin: John Doe (admin@platform.com)                                 │
│    • Reason: Plagiarism detected in final assessment                      │
│    • Timestamp: Dec 11, 2025 at 4:15 PM                                   │
│  ✓ Verification system updated (certificate shows REVOKED status)         │
│                                                                             │
│  Student notification sent:                                                │
│  "Your certificate for AI Fundamentals has been revoked. Contact support  │
│  if you believe this is an error."                                        │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  View Audit Log  │  │     Close        │                              │
│  └──────────────────┘  └──────────────────┘                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

RESTORE CERTIFICATE CONFIRMATION MODAL:
┌────────────────────────────────────────────────────────────────────────────┐
│  ✓ Restore Certificate?                                                [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Are you sure you want to restore this certificate?                       │
│                                                                             │
│  Certificate: AI-24-00078                                                  │
│  Student: Michael Chen                                                     │
│  Course: AI Ethics                                                         │
│  Issued: Nov 15, 2025                                                     │
│  Revoked: Nov 20, 2025                                                    │
│  Revocation Reason: Academic misconduct investigation                     │
│                                                                             │
│  Restoring this certificate will:                                         │
│  • Set status back to ACTIVE                                              │
│  • Make certificate valid for verification again                          │
│  • Send notification to student                                           │
│  • Log restoration in audit trail                                         │
│                                                                             │
│  Reason for Restoration * (required):                                     │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │ Investigation cleared student of misconduct allegations             │   │
│  │                                                                     │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  Restore Certificate│  │     Cancel       │                              │
│  └──────────────────┘  └──────────────────┘                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

REVOKED CERTIFICATES VIEW (Revoked Tab):
┌────────────────────────────────────────────────────────────────────────────┐
│  Admin: Certificate Management                        [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [All Certificates] [Active] [Revoked]                                     │
│  ──────────────────          ────────                                      │
│                                                                             │
│  Search: [                                      ]  [🔍]                    │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  REVOKED CERTIFICATES (5 total)                                        ││
│  │                                                                         ││
│  │  ╔══════════╦═════════════╦═══════════════╦════════════╦═══════╦══════╗││
│  │  ║ Cert #   ║ Student     ║ Course        ║ Revoked    ║Reason ║Action║││
│  │  ╠══════════╬═════════════╬═══════════════╬════════════╬═══════╬══════╣││
│  │  ║ AI-24-   ║ Michael     ║ AI Ethics     ║ Nov 20,    ║Acad.  ║[View║││
│  │  ║ 00078    ║ Chen        ║               ║ 2025       ║Miscon.║Resto]║││
│  │  ╠══════════╬═════════════╬═══════════════╬════════════╬═══════╬══════╣││
│  │  ║ ML-24-   ║ David Lee   ║ ML Basics     ║ Oct 15,    ║Fraud  ║[View║││
│  │  ║ 00042    ║             ║               ║ 2025       ║       ║Resto]║││
│  │  ╚══════════╩═════════════╩═══════════════╩════════════╩═══════╩══════╝││
│  │                                                                         ││
│  │  [i] Revoked certificates remain in database for audit purposes       ││
│  │  [i] Verification URLs show "REVOKED" status to external verifiers    ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Certificate management dashboard with status filter tabs:
  - All Certificates (default view showing all)
  - Active (valid certificates)
  - Revoked (revoked certificates for audit)
- Search bar for finding certificates by:
  - Student name
  - Course title
  - Certificate number
- Filter controls:
  - Status dropdown (All, Active, Revoked)
  - Date range dropdown (All, Last Month, Last Year, Custom)
- Certificate table displaying:
  - Certificate number (truncated with prefix like AI-24-00123)
  - Student name
  - Course title
  - Issued date
  - Status badge ([ACTIVE] or [REVOKED])
  - Action buttons (View, Revoke for active / View, Restore for revoked)
- Pagination controls showing current page and total certificates
- Export to CSV button for compliance reporting
- Certificate Detail View modal showing:
  - PDF preview of certificate with visual design
  - Certificate information (student, course, dates, number, status, verification URL)
  - Download PDF button
  - Revoke Certificate button
  - Close button
- Revoke Certificate confirmation modal with:
  - Warning about consequences
  - Certificate details summary
  - Required reason input field (for audit trail)
  - Compliance note about audit logging
  - Revoke Certificate and Cancel buttons
- Revocation success notification showing:
  - Confirmation message
  - Actions completed checklist (marked REVOKED, student notified, audit logged, verification updated)
  - Audit log details (action, admin, reason, timestamp)
  - Student notification preview
  - View Audit Log and Close buttons
- Restore Certificate confirmation modal with:
  - Previous revocation details (date, reason)
  - Impact explanation (status to ACTIVE, verification valid again)
  - Required reason for restoration input
  - Restore Certificate and Cancel buttons
- Revoked Certificates view (Revoked tab) showing:
  - Filtered list of only revoked certificates
  - Revoked date and reason columns
  - Restore action buttons
  - Info notes about audit retention and verification status
- Database persistence: revoked certificates remain in database (not deleted)
- Audit trail: all revocations and restorations logged in `audit_log` table with admin ID and reason
- Student notifications: automatic emails sent on revocation and restoration
- Verification system integration: revoked certificates show "REVOKED" status on public verification URLs
- Accessible: keyboard navigation, ARIA labels for status badges, clear focus states

---
