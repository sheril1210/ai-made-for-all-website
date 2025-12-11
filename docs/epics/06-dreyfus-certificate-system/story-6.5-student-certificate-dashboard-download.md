# Story 6.5: Student Certificate Dashboard & Download

**Epic:** Epic 6 - Dreyfus Progression & Certificate System

As a **student**,
I want **to view all my earned certificates in one place and download them**,
So that **I can showcase my accomplishments and share them with others**.

**Acceptance Criteria:**

**Given** I am logged in as a student
**When** I navigate to `/my-learning/certificates` or the "Certificates" section of my dashboard
**Then** I see a grid of all my earned certificates with:
- Course title
- Completion date
- Dreyfus stage badge
- Certificate thumbnail preview (first page of PDF or styled card)
- "View" and "Download" buttons

**When** I click "View" on a certificate
**Then** A modal opens displaying:
- Full certificate preview (embedded PDF viewer or high-res image)
- Certificate number
- Verification URL (clickable link)
- Social sharing buttons (LinkedIn, Twitter) with pre-filled text:
  - "I just completed {course_title} on AI Made For All! 🎓 #AIeducation #SkillBuilding"
- "Download PDF" button
- "Close" button

**When** I click "Download PDF"
**Then** The certificate PDF downloads with filename: `{course_slug}_certificate.pdf`
**And** Download is tracked in analytics (optional)

**When** I have no certificates yet
**Then** I see an empty state:
- Illustration (motivational graphic)
- Message: "You haven't earned any certificates yet. Complete a course to earn your first certificate!"
- "Browse Courses" button linking to course catalog

**And** Celebration moment when first certificate is earned (UXR19, UXR34, UXR40):
- Confetti animation appears on dashboard
- Success message: "🎉 Congratulations! You've earned your first certificate!"
- Certificate preview auto-opens in modal
- Notification is sent (Story 6.7)

---

## UI Wireframe

```
CERTIFICATE DASHBOARD (with certificates):
┌──────────────────────────────────────────────────────────────────────┐
│  My Certificates                                    🏆 3 Earned      │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  Your Achievements                                                   │
│  ─────────────────                                                   │
│                                                                       │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐  │
│  │ ┌──────────────┐ │  │ ┌──────────────┐ │  │ ┌──────────────┐ │  │
│  │ │              │ │  │ │              │ │  │ │              │ │  │
│  │ │ CERTIFICATE  │ │  │ │ CERTIFICATE  │ │  │ │ CERTIFICATE  │ │  │
│  │ │  PREVIEW     │ │  │ │  PREVIEW     │ │  │ │  PREVIEW     │ │  │
│  │ │  THUMBNAIL   │ │  │ │  THUMBNAIL   │ │  │ │  THUMBNAIL   │ │  │
│  │ │              │ │  │ │              │ │  │ │              │ │  │
│  │ └──────────────┘ │  │ └──────────────┘ │  │ └──────────────┘ │  │
│  │                  │  │                  │  │                  │  │
│  │ Intro to AI      │  │ Python Basics    │  │ Data Science     │  │
│  │ 🌿 Intermediate  │  │ 🌱 Beginner      │  │ 🌳 Competent     │  │
│  │ March 15, 2025   │  │ Feb 28, 2025     │  │ March 10, 2025   │  │
│  │                  │  │                  │  │                  │  │
│  │ [View] [Download]│  │ [View] [Download]│  │ [View] [Download]│  │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘  │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘

CERTIFICATE MODAL VIEW:
┌──────────────────────────────────────────────────────────────────────┐
│  Certificate Details                                          [✕]    │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │                                                               │   │
│  │                  AI MADE FOR ALL                             │   │
│  │                                                               │   │
│  │              Certificate of Completion                       │   │
│  │                                                               │   │
│  │                     Sarah Ahmed                              │   │
│  │                                                               │   │
│  │         has successfully completed the course:               │   │
│  │                                                               │   │
│  │         Introduction to Artificial Intelligence              │   │
│  │                                                               │   │
│  │         Dreyfus Stage: Intermediate 🌿                       │   │
│  │                                                               │   │
│  │         March 15, 2025                                       │   │
│  │                                                               │   │
│  │         Certificate #: AIFA-2025-A3F2B7C1                    │   │
│  │         Verify at: ai-made-for-all.com/verify/...            │   │
│  │                                                               │   │
│  │                     [QR Code]                                │   │
│  │                                                               │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  Share Your Achievement:                                             │
│  [LinkedIn] [Twitter] [Facebook]                                     │
│                                                                       │
│  [ Download PDF ]                  [ Close ]                         │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘

EMPTY STATE (no certificates):
┌──────────────────────────────────────────────────────────────────────┐
│  My Certificates                                                     │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                                                                  │ │
│  │                          🏆                                      │ │
│  │                                                                  │ │
│  │         You haven't earned any certificates yet.                │ │
│  │                                                                  │ │
│  │      Complete a course to earn your first certificate!          │ │
│  │                                                                  │ │
│  │                  [ Browse Courses ]                             │ │
│  │                                                                  │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Grid layout for certificate thumbnails (3 columns on desktop)
- Certificate preview thumbnails (first page of PDF or styled card)
- Course title displayed on each certificate card
- Dreyfus stage badge with emoji
- Completion date
- "View" button to open full certificate in modal
- "Download" button for PDF download
- Certificate count indicator (e.g., "3 Earned")
- Full certificate modal with:
  - High-resolution certificate preview
  - Certificate number
  - Verification URL (clickable)
  - QR code for mobile verification
  - Social sharing buttons (LinkedIn, Twitter, Facebook)
  - Pre-filled sharing text
  - "Download PDF" button
  - "Close" button to dismiss modal
- Empty state with:
  - Motivational illustration (trophy icon)
  - Encouraging message
  - "Browse Courses" CTA
- First certificate celebration (confetti animation, auto-open modal)
- Responsive grid (3 columns desktop, 2 tablet, 1 mobile)
- Accessible card design with clear hierarchy

---
