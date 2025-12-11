# Tier 1 Critical Wireframes

This document contains ASCII wireframes for all Tier 1 Critical screens that need to be implemented.

---

## Story 2.10: Admin User Management Dashboard

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  Admin Panel                                [Admin] [Settings] [Logout]    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  User Management                                                            │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  Search Users                                                        │   │
│  │  ┌─────────────────────────────────────────────────────────┐        │   │
│  │  │  🔍 Search by name, email...                            │        │   │
│  │  └─────────────────────────────────────────────────────────┘        │   │
│  │                                                                      │   │
│  │  Filter by:  [ All Roles ▼]  [ All Status ▼]  [🔄 Refresh]        │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  Showing 245 users                                              Page 1 of 13│
│                                                                              │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ Name             Email              Role(s)    Status    Last Login   │  │
│  ├───────────────────────────────────────────────────────────────────────┤  │
│  │ Sarah Johnson    sarah@ex.com      Student    Active    2 hrs ago    │  │
│  │                                                [View] [Reset] [...]   │  │
│  ├───────────────────────────────────────────────────────────────────────┤  │
│  │ Michael Chen     michael@ex.com    Teacher    Active    1 day ago    │  │
│  │                                                [View] [Reset] [...]   │  │
│  ├───────────────────────────────────────────────────────────────────────┤  │
│  │ Emma Davis       emma@example.com  Parent     Active    3 days ago   │  │
│  │                                                [View] [Reset] [...]   │  │
│  ├───────────────────────────────────────────────────────────────────────┤  │
│  │ John Smith       john@ex.com       Prof.      Deact.    Dec 1, 2025  │  │
│  │                                                [View] [Reactivate]    │  │
│  ├───────────────────────────────────────────────────────────────────────┤  │
│  │ Lisa Anderson    lisa@ex.com       Student    Pending   Never        │  │
│  │                                                [View] [Reset] [...]   │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────┐                │
│  │  ← Previous    1  2  3 ... 11  12  13    Next →         │                │
│  └─────────────────────────────────────────────────────────┘                │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘

USER DETAIL MODAL (Clicking "View"):
┌──────────────────────────────────────────────────────────────┐
│  [×] Close                                                    │
│                                                               │
│  User Profile                                                │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━      │
│                                                               │
│  Full Name:        Sarah Johnson                             │
│  Email:            sarah@example.com                          │
│  Role(s):          Student                                    │
│  Status:           Active                                     │
│  Created:          Nov 15, 2025                               │
│  Last Login:       Dec 11, 2025 (2 hours ago)                │
│                                                               │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━      │
│                                                               │
│  Account Statistics                                          │
│  • Courses Enrolled: 3                                       │
│  • Courses Completed: 1                                      │
│  • Certificates Earned: 1                                    │
│  • Last Activity: 2 hours ago                                │
│                                                               │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━      │
│                                                               │
│  Admin Actions                                               │
│                                                               │
│  ┌──────────────────┐  ┌──────────────────┐                 │
│  │  Reset Password  │  │  Manage Roles    │                 │
│  └──────────────────┘  └──────────────────┘                 │
│                                                               │
│  ┌──────────────────────────────────────┐                    │
│  │  Deactivate Account (Soft Delete)    │                    │
│  └──────────────────────────────────────┘                    │
│                                                               │
└──────────────────────────────────────────────────────────────┘

DEACTIVATION CONFIRMATION MODAL:
┌─────────────────────────────────────────────────────┐
│  [×] Close                                           │
│                                                      │
│  ⚠️  Confirm Account Deactivation                   │
│                                                      │
│  You are about to deactivate:                       │
│  • Sarah Johnson (sarah@example.com)                │
│                                                      │
│  This will:                                          │
│  ✓ Prevent user from logging in                     │
│  ✓ Preserve all user data (COPPA/FERPA)            │
│  ✓ Allow reactivation later                         │
│  ✗ Not delete certificates or progress              │
│                                                      │
│  Reason for Deactivation (Required)                 │
│  ┌────────────────────────────────────────────┐     │
│  │ User request / Policy violation / Other... │     │
│  └────────────────────────────────────────────┘     │
│                                                      │
│  ┌──────────────┐  ┌────────────────────┐          │
│  │    Cancel    │  │  Deactivate Account│          │
│  └──────────────┘  └────────────────────┘          │
│                                                      │
└─────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Admin dashboard with search and filter controls
- User table with name, email, role, status, last login
- Action buttons per row: View, Reset Password, More options menu
- Pagination controls for large user lists
- User detail modal showing full profile and statistics
- Admin action buttons: Reset Password, Manage Roles, Deactivate
- Deactivation confirmation modal with reason field (required)
- Status indicators: Active (green), Deactivated (gray), Pending (yellow)
- Accessible: keyboard navigation, ARIA labels, focus management

---

## Story 3.8: Course Enrollment Confirmation Modal

```
COURSE DETAIL PAGE (Before Enrollment):
┌────────────────────────────────────────────────────────────────────┐
│  AI Fundamentals                              [Dashboard] [Profile] │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  [Course Hero Image]                                               │
│                                                                     │
│  AI Fundamentals for Beginners                                     │
│  Learn the basics of artificial intelligence                       │
│                                                                     │
│  📚 8 modules  |  ⏱️ 4 hours  |  🎯 Beginner  |  👥 Ages 10-13    │
│                                                                     │
│  ┌──────────────────────┐                                          │
│  │  Enroll in Course    │                                          │
│  └──────────────────────┘                                          │
│                                                                     │
│  Course Description...                                             │
│                                                                     │
└────────────────────────────────────────────────────────────────────┘

ENROLLMENT CONFIRMATION MODAL (After clicking "Enroll"):
┌──────────────────────────────────────────────────────┐
│  [×] Close                                            │
│                                                       │
│  Enroll in AI Fundamentals?                          │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│                                                       │
│  You're about to enroll in:                          │
│  • Course: AI Fundamentals for Beginners             │
│  • Duration: 4 hours (8 modules)                     │
│  • Level: Beginner                                   │
│  • Age Group: 10-13 years                            │
│                                                       │
│  ✓ Prerequisites: None required                      │
│  ✓ Age Appropriate: Suitable for your age group     │
│  ✓ Dreyfus Stage: Matches your current level        │
│                                                       │
│  Once enrolled, you'll have access to:              │
│  • All 8 course modules                              │
│  • Assessments and quizzes                           │
│  • Course certificate upon completion                │
│  • Progress tracking                                 │
│                                                       │
│  ┌──────────────┐  ┌───────────────────────┐        │
│  │    Cancel    │  │  Enroll & Start Now   │        │
│  └──────────────┘  └───────────────────────┘        │
│                                                       │
└──────────────────────────────────────────────────────┘

SUCCESS MODAL (After Enrollment):
┌──────────────────────────────────────────────────────┐
│                                                       │
│  ✓  Successfully Enrolled!                           │
│                                                       │
│  You're now enrolled in AI Fundamentals              │
│  for Beginners.                                      │
│                                                       │
│  Ready to start learning?                            │
│                                                       │
│  ┌───────────────────────────────────────┐           │
│  │      Start First Module →            │           │
│  └───────────────────────────────────────┘           │
│                                                       │
│  or  [Go to My Dashboard]                            │
│                                                       │
└──────────────────────────────────────────────────────┘

PREREQUISITE BLOCKED MODAL (If prerequisites not met):
┌──────────────────────────────────────────────────────┐
│  [×] Close                                            │
│                                                       │
│  ⚠️  Prerequisites Required                          │
│                                                       │
│  You must complete these courses first:              │
│                                                       │
│  ┌────────────────────────────────────────────────┐  │
│  │  1. Introduction to AI Concepts                │  │
│  │     Status: Not Enrolled                       │  │
│  │     [View Course]                              │  │
│  └────────────────────────────────────────────────┘  │
│                                                       │
│  Once you complete the prerequisites, you'll be      │
│  able to enroll in this course.                      │
│                                                       │
│  ┌──────────────────────────────┐                    │
│  │  View Prerequisite Courses   │                    │
│  └──────────────────────────────┘                    │
│                                                       │
└──────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Course detail page with prominent "Enroll in Course" button
- Enrollment confirmation modal showing course details and benefits
- Prerequisite check indicators (✓ or ⚠️)
- Age appropriateness check
- Dreyfus stage compatibility check
- Success modal with "Start First Module" CTA
- Prerequisite blocked modal with clear requirements
- Error handling for age/stage mismatches
- Accessible: keyboard navigation, focus management, ARIA announcements

---

## Story 4.4: Sequential Module Navigation Controls

```
MODULE VIEWER PAGE WITH NAVIGATION:
┌─────────────────────────────────────────────────────────────────────────┐
│  AI Made For All               Course: Intro to AI    [User Menu] [≡]   │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────┐  ┌─────────────────────────────────┐  ┌────────────┐ │
│  │              │  │                                 │  │            │ │
│  │  MODULES     │  │   Module 3: Neural Networks     │  │  PROGRESS  │ │
│  │              │  │   ─────────────────             │  │            │ │
│  │  Course:     │  │                                 │  │   ●────    │ │
│  │  Intro to AI │  │   [Video Player]                │  │   30%      │ │
│  │              │  │                                 │  │            │ │
│  │  ✅ Module 1  │  │   ━━━━━━━━●──────────          │  │  Module 3  │ │
│  │  Basics      │  │   12:45 / 18:30                 │  │  of 10     │ │
│  │              │  │                                 │  │            │ │
│  │  ✅ Module 2  │  │   Neural networks are...        │  │  Est. 6    │ │
│  │  ML Intro    │  │                                 │  │  mins left │ │
│  │              │  │   ━━━━━━━━━━━━━━━━━━━━━━━━━   │  │            │ │
│  │  ▶️ Module 3  │  │                                 │  └────────────┘ │
│  │  Neural Net  │  │   NAVIGATION CONTROLS:          │                 │
│  │  (Current)   │  │                                 │                 │
│  │              │  │   ┌────────────────┐  ┌──────────────────┐       │ │
│  │  🔒 Module 4  │  │   │ ← Module 2:   │  │  Module 4: Deep →│       │ │
│  │  Deep Learn  │  │   │   ML Intro     │  │  Learning        │       │ │
│  │  (Locked)    │  │   └────────────────┘  └──────────────────┘       │ │
│  │              │  │                                 │                 │
│  │  🔒 Module 5  │  │   ⌨️ Keyboard: ← Previous  →  Next               │ │
│  │  NLP         │  │                                 │                 │
│  │  (Locked)    │  │   ━━━━━━━━━━━━━━━━━━━━━━━━━   │                 │
│  │              │  │                                 │                 │
│  │  [Collapse]  │  │   ┌──────────────────────────┐ │                 │
│  │              │  │   │  Mark Module as Complete │ │                 │
│  └──────────────┘  │   └──────────────────────────┘ │                 │
│                    │                                 │                 │
│                    └─────────────────────────────────┘                 │
│                                                                          │
│  Breadcrumb: Home > Courses > Intro to AI > Module 3                   │
└─────────────────────────────────────────────────────────────────────────┘

MODULE COMPLETION OVERLAY (When module finished):
┌───────────────────────────────────────────────────┐
│                                                    │
│  ✓  Module 3 Complete!                            │
│                                                    │
│  Great work on Neural Networks!                   │
│                                                    │
│  ━━━━━━━━●─────────  30% Course Complete         │
│                                                    │
│  Ready to continue?                               │
│                                                    │
│  ┌───────────────────────────────────────┐        │
│  │  Continue to Module 4: Deep Learning →│        │
│  └───────────────────────────────────────┘        │
│                                                    │
│  Auto-continuing in 3 seconds...  [Stay Here]     │
│                                                    │
└───────────────────────────────────────────────────┘

LOCKED MODULE SCREEN (Trying to access Module 5):
┌─────────────────────────────────────────────────────────────────────────┐
│  AI Made For All               Course: Intro to AI    [User Menu] [≡]   │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────┐  ┌─────────────────────────────────┐  ┌────────────┐ │
│  │              │  │                                 │  │            │ │
│  │  MODULES     │  │   🔒 Module 5: NLP Basics       │  │  PROGRESS  │ │
│  │              │  │                                 │  │            │ │
│  │  ✅ Module 3  │  │   This module is locked        │  │   ●────    │ │
│  │  Neural Net  │  │                                 │  │   30%      │ │
│  │              │  │   You need to complete Module 4 │  │            │ │
│  │  ▶️ Module 4  │  │   (Deep Learning) before       │  │  Module 3  │ │
│  │  Deep Learn  │  │   accessing this module.        │  │  of 10     │ │
│  │  (Next)      │  │                                 │  │            │ │
│  │              │  │   ━━━━━━━━━━━━━━━━━━━━━━━━━   │  └────────────┘ │
│  │  🔒 Module 5  │  │                                 │                 │
│  │  NLP         │  │   ┌────────────────────────────┐│                 │
│  │  (Locked)    │  │   │  Go to Module 4 →          ││                 │
│  │              │  │   └────────────────────────────┘│                 │
│  │  🔒 Module 6  │  │                                 │                 │
│  │  (Locked)    │  │   or  [Back to Course Overview] │                 │
│  │              │  │                                 │                 │
│  └──────────────┘  └─────────────────────────────────┘                 │
│                                                                          │
│  Breadcrumb: Home > Courses > Intro to AI > Module 5 (Locked)          │
└─────────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Left sidebar with full module list showing completion status
- Status icons: ✅ Completed, ▶️ Current, 🔒 Locked, ⭕ Available
- Navigation buttons: Previous Module / Next Module with tooltips
- Keyboard shortcuts displayed (← and → arrow keys)
- Module titles shown in navigation buttons (e.g., "← Module 2: ML Intro")
- Progress indicator showing X of Y modules and percentage
- "Mark Module as Complete" button for manual completion
- Module completion overlay with auto-advance option (3-second countdown)
- Locked module screen with clear explanation and "Go to Next" CTA
- Breadcrumb navigation for context
- Responsive: Collapsible sidebar on mobile
- Accessible: keyboard navigation, focus management, ARIA announcements

---

## Story 5.4: File Upload Assessment Interface

```
ASSESSMENT PAGE WITH FILE UPLOAD:
┌────────────────────────────────────────────────────────────────────┐
│  Assessment: AI Ethics Essay              Time: 25:14    [Exit]    │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Question 3 of 5                                          ●●●○○    │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Project Submission: AI Ethics Case Study                   │  │
│  │                                                              │  │
│  │  Write a 500-word essay analyzing the ethical implications  │  │
│  │  of AI in healthcare. Submit your essay as a PDF or Word    │  │
│  │  document.                                                   │  │
│  │                                                              │  │
│  │  Requirements:                                               │  │
│  │  • 500-1000 words                                            │  │
│  │  • Include at least 2 real-world examples                    │  │
│  │  • Cite sources (APA format)                                 │  │
│  │  • Professional formatting                                   │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  📎 File Upload                                              │  │
│  │                                                              │  │
│  │  ┌────────────────────────────────────────────────────────┐ │  │
│  │  │                                                        │ │  │
│  │  │              Drag and drop your file here              │ │  │
│  │  │                        or                              │ │  │
│  │  │              ┌──────────────────┐                      │ │  │
│  │  │              │  Browse Files    │                      │ │  │
│  │  │              └──────────────────┘                      │ │  │
│  │  │                                                        │ │  │
│  │  │  Accepted: PDF, DOCX, PNG, JPG • Max size: 10MB       │ │  │
│  │  │                                                        │ │  │
│  │  └────────────────────────────────────────────────────────┘ │  │
│  │                                                              │  │
│  │  [i] Your file will be automatically saved when uploaded    │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌────────────────┐                    ┌──────────────────┐        │
│  │  ← Previous    │                    │  Next Question → │        │
│  └────────────────┘                    └──────────────────┘        │
│                                                                     │
└────────────────────────────────────────────────────────────────────┘

UPLOADING STATE:
┌────────────────────────────────────────────────────────────────────┐
│  Assessment: AI Ethics Essay              Time: 25:14    [Exit]    │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Question 3 of 5                                          ●●●○○    │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  📎 File Upload                                              │  │
│  │                                                              │  │
│  │  ┌────────────────────────────────────────────────────────┐ │  │
│  │  │  📄 ai-ethics-essay.pdf                                │ │  │
│  │  │                                                        │ │  │
│  │  │  Uploading... 67%                                      │ │  │
│  │  │  ████████████████████████░░░░░░░░░                     │ │  │
│  │  │                                                        │ │  │
│  │  │  2.3 MB of 3.4 MB • Estimated: 3 seconds               │ │  │
│  │  │                                                        │ │  │
│  │  └────────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
└────────────────────────────────────────────────────────────────────┘

UPLOAD COMPLETE STATE:
┌────────────────────────────────────────────────────────────────────┐
│  Assessment: AI Ethics Essay              Time: 25:14    [Exit]    │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Question 3 of 5                                          ●●●○○    │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  📎 File Upload                                              │  │
│  │                                                              │  │
│  │  ┌────────────────────────────────────────────────────────┐ │  │
│  │  │  ✅ File Uploaded Successfully                          │ │  │
│  │  │                                                        │ │  │
│  │  │  📄 ai-ethics-essay.pdf                                │ │  │
│  │  │  3.4 MB • Uploaded Dec 11, 2025 at 2:45 PM            │ │  │
│  │  │                                                        │ │  │
│  │  │  [Preview] [Replace File] [Remove]                    │ │  │
│  │  │                                                        │ │  │
│  │  └────────────────────────────────────────────────────────┘ │  │
│  │                                                              │  │
│  │  ✓ Autosaved                                                 │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌────────────────┐                    ┌──────────────────┐        │
│  │  ← Previous    │                    │  Next Question → │        │
│  └────────────────┘                    └──────────────────┘        │
│                                                                     │
└────────────────────────────────────────────────────────────────────┘

ERROR STATE (File Too Large):
┌────────────────────────────────────────────────────────────────────┐
│  Assessment: AI Ethics Essay              Time: 25:14    [Exit]    │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Question 3 of 5                                          ●●●○○    │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  📎 File Upload                                              │  │
│  │                                                              │  │
│  │  ┌────────────────────────────────────────────────────────┐ │  │
│  │  │  ❌ Upload Failed                                       │ │  │
│  │  │                                                        │ │  │
│  │  │  Error: File size exceeds 10MB limit                   │ │  │
│  │  │  (large-document.pdf is 15.2 MB)                       │ │  │
│  │  │                                                        │ │  │
│  │  │  Please reduce file size or use a different file.     │ │  │
│  │  │                                                        │ │  │
│  │  │  ┌──────────────────┐                                 │ │  │
│  │  │  │  Try Again       │                                 │ │  │
│  │  │  └──────────────────┘                                 │ │  │
│  │  │                                                        │ │  │
│  │  └────────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌────────────────┐                    ┌──────────────────┐        │
│  │  ← Previous    │                    │  Next Question → │        │
│  └────────────────┘                    └──────────────────┘        │
│                                                                     │
└────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Assessment header with question number, progress dots, timer
- Question text with requirements clearly listed
- Drag-and-drop upload area with visual feedback
- "Browse Files" button for traditional file selection
- Accepted file types and size limit displayed prominently
- Upload progress bar with percentage and estimated time
- Success state with file preview, metadata, and action buttons
- Replace File / Remove buttons for changing submission
- Error states with clear messages and retry option
- Autosave indicator confirming upload
- Previous / Next navigation buttons
- Accessible: keyboard navigation, ARIA labels, screen reader announcements
- Mobile-friendly: Touch-friendly buttons, responsive layout

---

