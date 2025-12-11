# Story 6.7: Certificate Notification & Celebration

**Epic:** Epic 6 - Dreyfus Progression & Certificate System

As a **student**,
I want **to be notified immediately when I earn a certificate**,
So that **I feel recognized for my accomplishment and am motivated to continue learning**.

**Acceptance Criteria:**

**Given** A certificate is generated for me upon course completion
**When** `certificates` record is created
**Then** A notification is triggered:
- `notifications` table entry:
  - `type = 'certificate_earned'`
  - `title = "Certificate Earned: {course_title}"`
  - `message = "Congratulations! You've completed {course_title} and earned your certificate."`
  - `link = "/my-learning/certificates/{certificate_id}"`
  - `read = FALSE`
- In-app notification bell shows unread badge
- If email notifications enabled, send celebratory email with certificate preview

**When** I log in after earning a certificate
**Then** Dashboard shows a celebration modal (full-screen overlay):
- Large "🎉 Congratulations!" heading
- Certificate preview
- Message: "You've earned your {course_title} certificate!"
- "View Certificate" button (opens certificate detail page)
- "Share" social media buttons
- "Continue Learning" button (closes modal, shows course catalog)

**And** Celebration animation includes:
- Confetti falling from top (3-second animation, UXR34, UXR40)
- Certificate preview fades in with smooth scale animation (150-250ms, UXR26)
- Subtle sparkle effects around certificate border
- Respects `prefers-reduced-motion` (shows simple fade-in if motion is disabled)

**And** Parent notification (FR106):
- If student is under 18 and has linked parent account:
  - Parent receives notification: "Your child {child_name} earned a certificate for {course_title}!"
  - Parent sees certificate in child progress view

---

## UI Wireframe

```
CELEBRATION MODAL (Full-screen overlay):
┌────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│                    ✨  *  *  ✨  *  *  ✨  *  *  ✨                         │
│                 *                                          *                │
│              *                                                  *           │
│          *                                                          *       │
│       *                                                                  *  │
│                                                                             │
│                          🎉 Congratulations! 🎉                            │
│                                                                             │
│                  You've earned your certificate for:                       │
│                                                                             │
│                  Introduction to Artificial Intelligence                   │
│                                                                             │
│                                                                             │
│     ┌────────────────────────────────────────────────────────────────┐    │
│     │                                                                 │    │
│     │                   AI MADE FOR ALL                              │    │
│     │                                                                 │    │
│     │               Certificate of Completion                        │    │
│     │                                                                 │    │
│     │                      Sarah Ahmed                               │    │
│     │                                                                 │    │
│     │          has successfully completed the course:                │    │
│     │                                                                 │    │
│     │          Introduction to Artificial Intelligence               │    │
│     │                                                                 │    │
│     │          Dreyfus Stage: Intermediate 🌿                        │    │
│     │                                                                 │    │
│     │          March 15, 2025                                        │    │
│     │                                                                 │    │
│     └────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│                                                                             │
│              Share Your Achievement:                                       │
│              [LinkedIn] [Twitter] [Facebook]                               │
│                                                                             │
│                                                                             │
│              [ View Certificate ]      [ Continue Learning ]               │
│                                                                             │
│       *                                                                  *  │
│          *                                                          *       │
│              *                                                  *           │
│                 *                                          *                │
│                    ✨  *  *  ✨  *  *  ✨  *  *  ✨                         │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

IN-APP NOTIFICATION BELL:
┌──────────────────────────────────────────────────────────────────────┐
│  Header:  AI Made For All              [User Menu]  [🔔 1]          │
└──────────────────────────────────────────────────────────────────────┘
                                                      │
                                                      ▼
                                         ┌───────────────────────────┐
                                         │ Notifications         [✕]│
                                         ├───────────────────────────┤
                                         │                           │
                                         │ ● Certificate Earned     │
                                         │   Intro to AI            │
                                         │   2 hours ago            │
                                         │   [View →]               │
                                         │                           │
                                         │ ○ Course Progress        │
                                         │   Python Basics - 50%    │
                                         │   1 day ago              │
                                         │                           │
                                         └───────────────────────────┘

EMAIL NOTIFICATION:
┌──────────────────────────────────────────────────────────────────────┐
│  From: AI Made For All <noreply@ai-made-for-all.com>                │
│  To: sarah.ahmed@email.com                                           │
│  Subject: Congratulations! You've earned a certificate              │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  🎉 Congratulations, Sarah!                                          │
│                                                                       │
│  You've successfully completed Introduction to Artificial            │
│  Intelligence and earned your certificate!                           │
│                                                                       │
│  ┌──────────────────────────────────────────────┐                   │
│  │ [Certificate Preview Image]                  │                   │
│  └──────────────────────────────────────────────┘                   │
│                                                                       │
│  Certificate #: AIFA-2025-A3F2B7C1                                   │
│  Completed: March 15, 2025                                           │
│  Dreyfus Stage: Intermediate 🌿                                      │
│                                                                       │
│  [ View Certificate ]    [ Download PDF ]                            │
│                                                                       │
│  Share your achievement on social media!                             │
│  [LinkedIn] [Twitter] [Facebook]                                     │
│                                                                       │
│  Keep learning and unlock more achievements!                         │
│                                                                       │
│  [ Continue to Next Course ]                                         │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- **Full-screen celebration modal:**
  - Confetti animation (falling from top, 3 seconds)
  - Sparkle effects around certificate border
  - Large "Congratulations!" heading
  - Course title
  - Certificate preview (high-quality rendering)
  - Social sharing buttons (LinkedIn, Twitter, Facebook)
  - "View Certificate" button (opens certificate detail page)
  - "Continue Learning" button (closes modal, shows course catalog)
  - Smooth fade-in animation (150-250ms scale effect)
  - Respects prefers-reduced-motion (simple fade if disabled)
- **In-app notification:**
  - Bell icon with unread badge count
  - Notification dropdown showing recent alerts
  - Unread notifications highlighted (filled circle ●)
  - Read notifications greyed out (empty circle ○)
  - "View" link to certificate page
  - Timestamp for each notification
- **Email notification:**
  - Celebratory subject line
  - Certificate preview image
  - Certificate number and completion details
  - "View Certificate" and "Download PDF" CTAs
  - Social sharing buttons
  - "Continue to Next Course" CTA
  - Warm, encouraging tone
- **Parent notification** (if applicable):
  - Similar format to student notification
  - Mentions child's name
  - Link to view certificate in parent dashboard
- Accessible design with semantic HTML and ARIA labels

---
