---
stepsCompleted: [1]
inputDocuments:
  - docs/prd.md
  - docs/architecture/index.md
  - docs/ux-design-specification/index.md
---

# ai-made-for-all - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for ai-made-for-all, decomposing the requirements from the PRD, UX Design, and Architecture into implementable stories.

## Requirements Inventory

### Functional Requirements

**FR1:** Users can create accounts with role selection (Student, Teacher, Parent, Professional)

**FR2:** Users can authenticate securely using credentials

**FR3:** The system can verify user age and enforce age-appropriate access

**FR4:** The system can link parent accounts to child student accounts

**FR5:** The system can link teacher accounts to student class groups

**FR6:** Users can access role-specific dashboards based on their account type

**FR7:** The system can enforce role-based access control for all platform features

**FR8:** Users can reset forgotten passwords

**FR9:** The system can require parental consent for students under 13 years old (COPPA compliance)

**FR10:** The system can manage user account information (profile updates, account settings)

**FR11:** Administrators can manage user accounts (create, update, deactivate, reset passwords)

**FR12:** Users can browse available courses in a course catalog

**FR13:** Users can view course previews with objectives, prerequisites, and requirements

**FR14:** Students can enroll in courses appropriate for their Dreyfus stage

**FR15:** The system can deliver course content in multiple formats (video, text, examples, case studies)

**FR16:** Students can navigate through course modules in sequence

**FR17:** Students can access previously viewed course modules

**FR18:** The system can display course content appropriate for the learner's age group (10-13, 14-17, 18-22)

**FR19:** Teachers can access a lesson plan library with downloadable resources

**FR20:** Teachers can filter lesson plans by metadata (age group, subject, Dreyfus stage)

**FR21:** Teachers can download lesson plan resources for classroom use

**FR22:** The system can display regional content (UAE and India examples, case studies)

**FR23:** Students can preview course content before enrollment

**FR24:** The system can restrict course access based on Dreyfus stage prerequisites

**FR25:** Students can view personalized dashboards showing their course progress

**FR26:** The system can track and display student progress through course modules

**FR27:** The system can persist learning state (module completion, quiz scores, assessment status)

**FR28:** The system can calculate and display Dreyfus stage progression (Beginner → Intermediate)

**FR29:** Students can view their learning history (completed courses, certificates, achievements)

**FR30:** The system can enforce Dreyfus stage prerequisites (students must complete Beginner before Intermediate)

**FR31:** The system can visualize progression status on student dashboards

**FR32:** Students can resume courses from their last completed module

**FR33:** The system can track time spent on learning activities

**FR34:** Teachers can view aggregated class progress and individual student progress

**FR35:** Parents can view their child's learning progress and activity summary

**FR36:** Professionals can view their course progress and skill tracking

**FR37:** Students can complete multiple-choice question (MCQ) assessments

**FR38:** Students can complete short-answer text-based assessments

**FR39:** The system can automatically grade multiple-choice questions

**FR40:** The system can queue text-based assessments for manual review

**FR41:** The system can autosave text input as students type

**FR42:** Students can view immediate feedback for auto-graded assessments

**FR43:** Students can view assessment results after manual review completion

**FR44:** The system can support scenario-based assessments for practical application testing

**FR45:** Students can submit file uploads for project-based assessments (PDF, documents)

**FR46:** The system can confirm receipt of submitted assessments and provide estimated review time

**FR47:** Reviewers (teachers, admins) can review and grade text-based assessments

**FR48:** Reviewers can provide feedback on submitted assessments

**FR49:** The system can calculate overall course completion based on assessment results

**FR50:** Students can retake assessments (with platform-defined retry policies)

**FR51:** Students can post questions in course-level Q&A sections

**FR52:** Students can search existing Q&A content

**FR53:** Students can view threaded Q&A discussions with replies

**FR54:** Students can reply to existing Q&A threads

**FR55:** Students can upvote or mark Q&A responses as helpful

**FR56:** Teachers can answer student questions in Q&A sections

**FR57:** Teachers can moderate Q&A content (approve, remove, flag)

**FR58:** Administrators can moderate Q&A content (approve, remove, flag)

**FR59:** Users can flag inappropriate content for moderation

**FR60:** The system can filter Q&A content based on age-appropriateness

**FR61:** The system can display Q&A activity summaries to parents (without full content access)

**FR62:** The system can generate PDF certificates upon course completion

**FR63:** Students can download their earned certificates

**FR64:** Students can view all their earned certificates in their dashboard

**FR65:** Parents can view and download their child's certificates

**FR66:** The system can include course information, completion date, and Dreyfus stage on certificates

**FR67:** Professionals can view and download their professional course certificates

**FR68:** The system can verify certificate authenticity

**FR69:** Students can view their personal learning analytics (progress, completion rates, quiz scores)

**FR70:** Teachers can view class-wide analytics (enrollment, completion, average scores)

**FR71:** Teachers can view individual student analytics within their classes

**FR72:** Teachers can filter analytics by student, course, or time period

**FR73:** Parents can view their child's activity summaries and progress indicators

**FR74:** Parents can view their child's quiz scores and completion status

**FR75:** Professionals can view their skill progress and course completion analytics

**FR76:** Administrators can view platform-wide analytics (user counts, course completion rates, engagement metrics)

**FR77:** The system can track and report on Dreyfus stage progression across users

**FR78:** The system can generate reports on learning outcomes and success metrics

**FR79:** Administrators can create and publish courses

**FR80:** Administrators can upload course content (videos, text, assessments)

**FR81:** Administrators can define course metadata (title, description, Dreyfus stage, age group, prerequisites)

**FR82:** Administrators can organize courses into modules with sequence

**FR83:** Administrators can create and configure assessments (MCQ, short-answer, file upload)

**FR84:** Administrators can manage lesson plan library content

**FR85:** Administrators can publish and unpublish courses

**FR86:** Administrators can manage course versions and updates

**FR87:** Teachers can share courses with their students

**FR88:** The system can track which students are enrolled in teacher-shared courses

**FR89:** Administrators can manage user accounts and permissions

**FR90:** Administrators can handle user escalations (password resets, enrollment issues, content updates)

**FR91:** The system can verify user age and enforce age-appropriate content access

**FR92:** The system can collect and manage parental consent for students under 13

**FR93:** The system can minimize data collection for students under 13 (COPPA compliance)

**FR94:** The system can protect educational records according to FERPA requirements

**FR95:** The system can enforce content moderation policies

**FR96:** The system can restrict parent access to age-inappropriate content details

**FR97:** The system can provide accessible interfaces meeting WCAG 2.1 AA standards

**FR98:** The system can support keyboard navigation for all interactive elements

**FR99:** The system can provide captions for all video content

**FR100:** The system can provide dyslexia-friendly formatting options (letter spacing, font choices)

**FR101:** The system can enforce safe content policies for peer interactions

**FR102:** The system can log moderation actions for audit purposes

**FR103:** The system can display content with regional examples (UAE, India)

**FR104:** The system can support regional case studies and cultural context

**FR105:** The system can adapt content for regional educational priorities

**FR106:** The system can notify parents of significant child activities (course completion, certificate earned)

**FR107:** The system can notify students of assessment results and feedback

**FR108:** The system can notify teachers of student questions requiring moderation

**FR109:** The system can provide parent-facing guidance and tips (non-interactive suggestions)

### NonFunctional Requirements

**NFR1:** Page Load Performance - Dashboard (SPA) must load in < 2 seconds (First Contentful Paint)

**NFR2:** Page Load Performance - Course Module must load in < 2 seconds (Time to Interactive)

**NFR3:** Page Load Performance - Assessment Page must load in < 1.5 seconds (Time to Interactive)

**NFR4:** Page Load Performance - Public Page (SSR) must load in < 2 seconds (Largest Contentful Paint)

**NFR5:** Page Load Performance - Course Catalog must load in < 2 seconds (First Contentful Paint)

**NFR6:** Core Web Vitals - LCP (Largest Contentful Paint) must be < 2.5 seconds

**NFR7:** Core Web Vitals - FID (First Input Delay) must be < 100 milliseconds

**NFR8:** Core Web Vitals - CLS (Cumulative Layout Shift) must be < 0.1

**NFR9:** Assessment submission response time must be < 1.5 seconds

**NFR10:** Autosave functionality must not impact typing performance

**NFR11:** Data must be encrypted at rest using AES-256 encryption

**NFR12:** Data in transit must use TLS 1.2 or higher

**NFR13:** Authentication credentials must be hashed using bcrypt or Argon2

**NFR14:** Session tokens must be securely generated and validated

**NFR15:** API endpoints must require authentication for all sensitive operations

**NFR16:** Role-based access control (RBAC) must be enforced at application and data layer

**NFR17:** Age verification must be performed for all student accounts

**NFR18:** Parental consent must be collected and verified for students under 13 years old

**NFR19:** Data minimization must be applied for students under 13 (COPPA compliance)

**NFR20:** Parent access to review and delete their child's data must be provided

**NFR21:** No behavioral advertising or data sharing with third parties for students under 13

**NFR22:** User-generated content must be sanitized to prevent XSS attacks

**NFR23:** File uploads must be validated and scanned for malicious content

**NFR24:** Security events must be logged and monitored

**NFR25:** System must support 1,000 concurrent authenticated users without performance degradation

**NFR26:** System must support 10,000 monthly active users

**NFR27:** Architecture must be horizontally scalable (add servers, not upgrade hardware)

**NFR28:** Database must support horizontal scaling or read replicas

**NFR29:** Static assets must be served via CDN to handle traffic spikes

**NFR30:** System must handle peak school hours (8 AM - 3 PM local time) without degradation

**NFR31:** Target uptime must be 99.5% during peak school hours (8 AM - 3 PM local time)

**NFR32:** Error rate must be < 0.5% of all requests

**NFR33:** Data loss must be zero incidents

**NFR34:** Recovery Time Objective (RTO) must be < 4 hours

**NFR35:** Recovery Point Objective (RPO) must be < 24 hours (maximum data loss in worst-case scenario)

**NFR36:** Daily automated backups of all user data and content required

**NFR37:** Backup retention minimum 30 days required

**NFR38:** Platform must meet WCAG 2.1 Level AA standards before launch

**NFR39:** All interactive elements must be accessible via keyboard navigation

**NFR40:** All video content must have accurate, synchronized captions

**NFR41:** Caption customization options must be available (size, color, position)

**NFR42:** Dyslexia-friendly interface options must be provided (letter spacing toggle, font options)

**NFR43:** All text must meet WCAG AA contrast ratios (4.5:1 for normal text, 3:1 for large text)

**NFR44:** Touch targets must meet minimum 44x44px size requirement

**NFR45:** Screen reader support required (NVDA, JAWS, VoiceOver)

**NFR46:** COPPA compliance required for students under 13 years old

**NFR47:** FERPA compliance required for educational records protection

**NFR48:** WCAG 2.1 AA compliance required before launch

**NFR49:** Browser support: Chrome ≥ 100, Edge ≥ 100, Safari ≥ 14, Firefox ≥ 100

**NFR50:** Internet Explorer (any version) explicitly NOT supported

### Additional Requirements

**Architecture Requirements:**

**AR1:** Framework - Next.js App Router (React-based) with Hybrid SPA + SSR architecture is specified

**AR2:** Starter Template - create-next-app must be used for project initialization

**AR3:** Backend - Supabase (PostgreSQL + Auth + Storage + Edge Functions) is the unified backend

**AR4:** Authentication - Supabase Auth (not NextAuth) for multi-role system and parent-child linking

**AR5:** API Style - REST API + Selective Server Actions (not tRPC)

**AR6:** Styling - Tailwind CSS + shadcn/ui component library

**AR7:** Validation - Zod for type-safe schema validation throughout

**AR8:** Deployment - Vercel for frontend deployment, Supabase for backend infrastructure

**AR9:** Data Modeling - Supabase Native Schema Design with Row Level Security (RLS) policies

**AR10:** Migration Strategy - Supabase Migrations for database schema evolution

**AR11:** Caching Strategy - Hybrid approach: Next.js caching for public content, React Query for authenticated dashboards

**AR12:** Authorization - Multi-Layer (RLS Policies + Middleware + API Route Guards)

**AR13:** State Management - React Server Components + React Query (TanStack Query)

**AR14:** Performance Optimization - Code splitting, lazy loading, image optimization, CDN delivery

**AR15:** CI/CD Pipeline - GitHub Actions for automated testing, building, and deployment

**AR16:** Environment Configuration - Environment variables (Vercel + Supabase)

**AR17:** Monitoring and Logging - Sentry (error tracking) + Supabase Logs + Vercel Analytics

**AR18:** API Documentation - OpenAPI/Swagger specification required

**AR19:** Error Handling - Structured error responses with error codes

**AR20:** Rate Limiting - Multi-layer (Vercel Edge + Supabase + API routes)

**AR21:** Database Naming - snake_case for all database objects (PostgreSQL standard)

**AR22:** API Naming - Plural REST resources with camelCase dynamic routes

**AR23:** Code Naming - TypeScript/React standard conventions (PascalCase components, camelCase functions)

**AR24:** Project Structure - Next.js App Router structure with domain separation

**AR25:** Testing - Co-located tests with source files

**AR26:** API Response Format - Consistent success/error response structure with metadata

**AR27:** HTTP Status Codes - RESTful status code usage (200, 201, 400, 401, 403, 404, 500, etc.)

**AR28:** Data Exchange Format - JSON with camelCase fields, ISO 8601 dates

**AR29:** State Update Pattern - Immutable updates only

**AR30:** Error Handling Pattern - Structured error codes with user-friendly mapping

**AR31:** Loading State Pattern - Consistent loading state management (isLoading, isSubmitting, etc.)

**AR32:** Validation Layers - Client-side (Zod) + API route (Zod) + Database (RLS policies)

**AR33:** RLS Access Patterns - Clear separation of read/write operations with RLS enforcement

**AR34:** Soft Deletes Pattern - Soft deletes for compliance audit trail

**AR35:** Audit Logging Pattern - Audit log table for compliance tracking

**AR36:** Client Data Fetching - Server Actions for form submissions, React Query for dashboard data

**AR37:** Polling Configuration - React Query with 30-60 second intervals for MVP near-real-time

**AR38:** Structured Logging - Consistent log format with Sentry integration

**AR39:** Browser Support Matrix - Must be published in public documentation

**UX Design Requirements:**

**UXR1:** Design System - ShadCN UI + Tailwind CSS is the strategic choice for all UI components

**UXR2:** Core Interaction Loop - Module → Assessment → Progress Update → Next Module must feel smooth and rewarding

**UXR3:** Golden Path - First-time users must complete their first module within 5 minutes and feel successful

**UXR4:** Effortless Interactions - Starting courses, continuing courses, submitting assessments, navigating modules must feel natural (zero thought required)

**UXR5:** Automatic Behaviors - Progress autosave, assessment autosave, Dreyfus stage updates, certificate generation must be automatic

**UXR6:** Delight-Creating Interactions - Instant feedback after assessments, "You mastered this!" messages, animated progress updates required

**UXR7:** Instant Loading Law - Module pages < 2s, Assessment pages < 1.5s, Dashboards < 2s (any delay breaks trust)

**UXR8:** Zero-Thought Navigation Law - Users should never think about where they left off, how to continue, how to submit, or how to see progress

**UXR9:** Autosave Everything Law - Progress, assessment answers, module completion must autosave continuously (no "Save" buttons)

**UXR10:** Immediate Feedback Law - Assessment results instant, progress updates immediate, Dreyfus progression animated and visible

**UXR11:** One-Click Continuation Law - Resume learning, continue module, next module must be one click (no hunting, no confusion)

**UXR12:** Accessibility-First Rules - WCAG 2.1 AA compliance non-negotiable: keyboard navigation, screen reader support, video captions, dyslexia-friendly options, color contrast, focus indicators, 44x44px touch targets

**UXR13:** Dreyfus Visualization - Always visible on dashboard, animated progression on stage advancement, clear requirements for next stage

**UXR14:** Primary Emotional State - "Confident Progress" - every user must feel "I can learn AI. This is actually doable."

**UXR15:** Emotional Differentiation - Platform must feel warm, supportive, progressive, personalized (not corporate, cold, boring, overwhelming like traditional LMS)

**UXR16:** First 30 Seconds - Should feel safe, simple, calming ("This looks easy enough") with clean UI, no clutter, large visuals, predictable navigation

**UXR17:** Assessment Moment - Should feel challenged but not scared, supported, confident that mistakes are okay with autosave, clear feedback, hints, soft error tone

**UXR18:** Dreyfus Progress Update - Should feel proud, motivated ("I'm improving") with animation, celebratory micro-reward, "Here's what you unlocked" message (this is the hook)

**UXR19:** Certificate Earned - Should feel accomplished, recognized ("I want to share this") with share preview, subtle confetti, strong job-well-done messaging

**UXR20:** Returning After Break - Should feel continuity, familiarity ("Picking up where I left off is easy") with giant "Continue Learning" button, visual bookmark of last module

**UXR21:** Avoid Negative Emotions - Never create confusion (kills learning), overwhelm (kills onboarding), anxiety (kills assessment completion), shame (kills retention), frustration (kills parents/teachers)

**UXR22:** Color System - Warm Blues + Supportive Greens with Soft Orange Accents for trust, growth, positive energy (UAE & India cultural alignment)

**UXR23:** Typography - Inter font for all users except accessibility mode; Atkinson Hyperlegible for dyslexia/visual comfort mode

**UXR24:** Spacing System - 8px grid (Tailwind-compatible) with age-appropriate white space (more for 10-13, less for 18-22+)

**UXR25:** Visual Personality - Three pillars: Warm & Supportive (soft shadows, rounded corners, gentle animations), Confident Progress (strong progress indicators, visible achievements), Clean/Calm/Trustworthy (minimalist layout, no noisy backgrounds, consistent iconography)

**UXR26:** Motion System - Micro-animations only where meaningful (progress bar fill, Dreyfus level-up, button hover, module completion) with 150-250ms duration and ease-out easing; respect prefers-reduced-motion

**UXR27:** Design Direction - Hybrid: Warm & Inviting (base) + Progress-Focused (progress layer) + Professional & Credible (structure layer)

**UXR28:** Age Adaptation - Visual tone adjusts by age: 10-13 higher saturation, 14-17 balanced, 18-22+ desaturated/professional (no separate themes)

**UXR29:** Dashboard-First Navigation - All journeys start with role-specific dashboard as central hub

**UXR30:** Progressive Disclosure - Information revealed as needed (module content → assessment → certificate)

**UXR31:** Breadcrumb Navigation - Clear path indicators for complex flows (Course → Module → Assessment)

**UXR32:** Immediate Feedback Pattern - MCQ auto-grading provides instant results, progress bars update real-time, Dreyfus levels animate

**UXR33:** Activity Notifications - Parents see child activity, teachers see student progress for engagement visibility

**UXR34:** Celebration Moments - Dreyfus level up, certificate earned, module complete create delight

**UXR35:** Q&A Search Recovery - Students search for help when confused (self-service support)

**UXR36:** Retry with Hints - Failed assessments offer retry with guidance (learning opportunity, not punishment)

**UXR37:** Module Content Layout - Clean, readable layout with age-appropriate font sizes, clear heading hierarchy, visual content integrated naturally, no overwhelming walls of text

**UXR38:** Assessment Interface - Autosave as user types, clear labels/instructions, keyboard-accessible, gentle highlight on selections, immediate feedback for MCQ, supportive error messages

**UXR39:** Encouragement Patterns - "Great job!" for correct, "You're on the right track!" for partial credit, "Let's try again with a hint" for incorrect, age-appropriate celebration messages

**UXR40:** Success Animation - Module completion triggers gentle animation, progress bar fills smoothly, Dreyfus progress updates, celebratory micro-reward, age-appropriate celebration

**UXR41:** Custom Components Required - Dreyfus Progression Visualizer, Module Progress Tracker, Assessment Interface, Q&A Thread Component, Certificate Display, Role-Specific Dashboard Cards, Course Module Viewer, Parent Progress Visualization, Teacher Class Analytics, Autosave Indicator

### FR Coverage Map

**Epic 1: Project Initialization & Foundation**
- No FRs (foundational setup enabling all future epics)

**Epic 2: Multi-Role Authentication System**
- FR1: Role-based account creation
- FR2: Secure authentication
- FR3: Age verification
- FR4: Parent-child account linking
- FR5: Teacher-class linking
- FR6: Role-specific dashboard access
- FR7: Role-based access control enforcement
- FR8: Password reset
- FR9: Parental consent for under-13 (COPPA)
- FR10: User profile management
- FR11: Admin user account management
- FR89: Admin manage user accounts and permissions
- FR90: Admin handle user escalations (password resets)
- FR91: Age verification and age-appropriate access
- FR92: Parental consent collection
- FR93: Data minimization for under-13 (COPPA)
- FR94: Educational records protection (FERPA)
- FR96: Parent access restrictions

**Epic 3: Course Content Management & Catalog**
- FR12: Browse course catalog
- FR13: View course previews
- FR14: Enroll in age/stage-appropriate courses
- FR15: Multi-format content delivery
- FR16: Sequential module navigation
- FR17: Access previously viewed modules
- FR18: Age-appropriate content display
- FR22: Regional content (UAE, India)
- FR23: Course preview before enrollment
- FR24: Dreyfus stage prerequisite enforcement
- FR79: Admin create and publish courses
- FR80: Admin upload course content
- FR81: Admin define course metadata
- FR82: Admin organize courses into modules
- FR83: Admin create and configure assessments
- FR84: Admin manage lesson plan library
- FR85: Admin publish/unpublish courses
- FR86: Admin manage course versions
- FR90: Admin handle enrollment issues and content updates
- FR103: Display regional examples (UAE, India)
- FR104: Regional case studies and cultural context
- FR105: Adapt content for regional priorities

**Epic 4: Learning Module Delivery & Navigation**
- FR15: Multi-format content delivery (video, text, examples)
- FR16: Sequential module navigation
- FR17: Access previously viewed modules
- FR25: View personalized progress dashboards
- FR26: Track and display module progress
- FR27: Persist learning state
- FR29: View learning history
- FR31: Visualize progression status
- FR32: Resume from last completed module
- FR33: Track time spent on learning

**Epic 5: Assessment System & Grading**
- FR37: Complete MCQ assessments
- FR38: Complete short-answer assessments
- FR39: Automatic MCQ grading
- FR40: Queue text assessments for manual review
- FR41: Autosave text input
- FR42: Immediate feedback for auto-graded
- FR43: View results after manual review
- FR44: Scenario-based assessments
- FR45: File upload for projects
- FR46: Confirm submission with review time
- FR47: Reviewers grade text assessments
- FR48: Reviewers provide feedback
- FR49: Calculate course completion
- FR50: Retake assessments
- FR107: Notify students of assessment results

**Epic 6: Dreyfus Progression & Certificate System**
- FR28: Calculate and display Dreyfus progression
- FR29: View learning history (certificates, achievements)
- FR30: Enforce Dreyfus prerequisites
- FR31: Visualize progression status
- FR62: Generate PDF certificates
- FR63: Download earned certificates
- FR64: View all certificates in dashboard
- FR65: Parents view/download child certificates
- FR66: Include course info and Dreyfus stage on certificate
- FR67: Professionals view/download certificates
- FR68: Verify certificate authenticity
- FR77: Track Dreyfus progression across users
- FR107: Notify students of certificate earned

**Epic 7: Course-Level Q&A & Peer Learning**
- FR51: Post questions in course Q&A
- FR52: Search existing Q&A content
- FR53: View threaded Q&A discussions
- FR54: Reply to Q&A threads
- FR55: Upvote/mark helpful responses
- FR56: Teachers answer student questions
- FR57: Teachers moderate Q&A
- FR58: Admins moderate Q&A
- FR59: Flag inappropriate content
- FR60: Filter Q&A by age-appropriateness
- FR61: Display Q&A activity to parents
- FR95: Enforce content moderation policies
- FR101: Enforce safe content policies
- FR102: Log moderation actions for audit
- FR108: Notify teachers of moderation needs

**Epic 8: Teacher Resources & Class Management**
- FR19: Access lesson plan library
- FR20: Filter lesson plans by metadata
- FR21: Download lesson plan resources
- FR34: View class progress (aggregated and individual)
- FR70: View class-wide analytics
- FR71: View individual student analytics
- FR72: Filter analytics by student/course/time
- FR87: Share courses with students
- FR88: Track student enrollment in shared courses

**Epic 9: Multi-Role Analytics & Reporting**
- FR35: Parents view child progress and activity
- FR36: Professionals view course progress and skill tracking
- FR69: Students view personal learning analytics
- FR73: Parents view child activity summaries
- FR74: Parents view child quiz scores
- FR75: Professionals view skill progress
- FR76: Admins view platform-wide analytics
- FR78: Generate learning outcomes reports
- FR106: Notify parents of significant activities
- FR109: Provide parent-facing guidance and tips

**Epic 10: Accessibility & Compliance Features**
- FR97: WCAG 2.1 AA accessible interfaces
- FR98: Keyboard navigation support
- FR99: Video captions
- FR100: Dyslexia-friendly formatting options
- FR101: Safe content policies (reinforced)
- FR102: Moderation audit logging (reinforced)

**Epic 11: Performance & Production Readiness**
- No specific FRs (implements NFRs and Architecture Requirements for performance, monitoring, deployment)

---

**Total FR Coverage: 109 Functional Requirements**
- All FRs mapped to specific epics
- Some FRs span multiple epics (content delivery, notifications, moderation)
- No FRs left unmapped

## Epic List

> **Note:** Detailed stories for each epic are in separate files in `docs/epics/` folder.

### 🚀 Tier 1: Core Value Delivery (MVP Foundation)

### Epic 1: Project Initialization & Foundation
📄 **[View detailed stories →](./epics/epic-01-project-initialization.md)**

**Goal:** Development team has a working Next.js + Supabase foundation to build the platform

**Stories:** 5 stories
- Story 1.1: Initialize Next.js Project
- Story 1.2: Configure Supabase Connection
- Story 1.3: Set Up shadcn/ui
- Story 1.4: Configure Project Structure
- Story 1.5: Database Foundation with RBAC + Soft Delete

**Key Decisions:**
- ✅ RBAC with separate tables (profiles + roles + profile_roles)
- ✅ Soft delete pattern (`deleted_at TIMESTAMPTZ`) for compliance

---

### Epic 2: Multi-Role Authentication System
📄 **[View detailed stories →](./epics/epic-02-multi-role-authentication.md)**

**Goal:** Users can register, login, and access role-specific dashboards with proper security and compliance

**Stories:** 12 stories
- Story 2.1: Supabase Auth Integration & Session Management
- Story 2.2: Multi-Role Registration Flow
- Story 2.3: Student Age Verification
- Story 2.4: Parental Consent Workflow (COPPA)
- Story 2.5: Parent-Child Account Linking
- Story 2.6: User Login Flow
- Story 2.7: Password Reset Flow
- Story 2.8: User Profile Management with Soft Delete
- Story 2.9: Route Protection Middleware
- Story 2.10: Admin User Management with Soft Delete
- Story 2.11: RLS Policies with Soft Delete Enforcement
- Story 2.12: Universal Soft Delete Pattern & Documentation

**Key Decisions:**
- ✅ Soft delete (`deleted_at TIMESTAMPTZ`) mandatory for compliance
- ✅ COPPA compliance for users under 13
- ✅ Parent-child linking for progress monitoring
- ✅ RLS policies enforce `deleted_at IS NULL`

---

### Epic 3: Course Content Management & Catalog
📄 **[View detailed stories →](./epics/epic-03-course-content-management.md)**

**Goal:** Admins can create courses and users can discover, preview, and enroll in courses

**Stories:** 10 stories
- Story 3.1: Database Schema for Courses, Modules & Enrollments
- Story 3.2: Admin Course Creation Interface
- Story 3.3: Course Metadata & Configuration
- Story 3.4: Module Creation & Organization
- Story 3.5: Content Upload to Supabase Storage
- Story 3.6: Public Course Catalog with SSR
- Story 3.7: Course Preview & Detail Pages
- Story 3.8: Course Enrollment with Prerequisites
- Story 3.9: Regional Content Configuration
- Story 3.10: Course Publishing & Versioning

**Key Decisions:**
- ✅ Soft delete on all content tables
- ✅ SSR for catalog and course pages (SEO + performance)
- ✅ Regional content support (UAE, India)
- ✅ Draft → Published → Archived workflow

---

### Epic 4: Learning Module Delivery & Navigation
📄 **[View detailed stories →](./epics/epic-04-module-delivery-navigation.md)**

**Goal:** Students can view modules, watch videos, navigate content, and track progress with autosave

**Stories:** 10 stories
- Story 4.1: Database Schema for Progress Tracking
- Story 4.2: Module Content Viewer
- Story 4.3: Video Player with Progress Tracking
- Story 4.4: Sequential Module Navigation
- Story 4.5: Progress Tracking & Autosave
- Story 4.6: "Continue Learning" Dashboard Widget
- Story 4.7: Module Completion Logic
- Story 4.8: Learning History & Timeline
- Story 4.9: Age-Appropriate Content Rendering
- Story 4.10: Module Progress Visualization

**Key Decisions:**
- ✅ Soft delete on `module_progress`, NOT on `learning_sessions` (analytics data)
- ✅ Autosave progress every 5 seconds (debounced)
- ✅ Sequential access (must complete previous modules)
- ✅ Age-appropriate rendering (10-13, 14-17, 18-22)

---

### Epic 5: Assessment System & Grading
📄 **[View detailed stories →](./epics/epic-05-assessment-grading.md)**

**Goal:** Students can complete assessments and receive feedback; teachers can grade and provide meaningful feedback

**Stories:** 12 stories
- Story 5.1: Database Schema for Assessment & Grading
- Story 5.2: Multiple-Choice Question (MCQ) Assessment Interface
- Story 5.3: Short-Answer Text Assessment with Autosave
- Story 5.4: File Upload Assessment with Storage Integration
- Story 5.5: Automatic MCQ Grading Engine
- Story 5.6: Teacher Grading Queue & Review Interface
- Story 5.7: Assessment Results Page for Students
- Story 5.8: Assessment Retry with Hints
- Story 5.9: Teacher Bulk Feedback & Grading Efficiency
- Story 5.10: Assessment Result Notifications
- Story 5.11: Assessment Analytics Dashboard for Teachers
- Story 5.12: Assessment Soft Delete & Archive Pattern

**Key Decisions:**
- ✅ Mixed assessment types (MCQ, short-answer, file upload)
- ✅ Auto-grading for MCQ, manual grading for text/file
- ✅ Partial scores shown while waiting for manual grading
- ✅ Soft delete on all assessment tables (compliance)
- ✅ Student attempts NEVER hard-deleted (FERPA)
- ✅ Retry mechanism with hints after first failed attempt
- ✅ File uploads use Supabase Storage with RLS policies

---

### 🎯 Tier 2: Product Differentiation (Strategic Features)

### Epic 6: Dreyfus Progression & Certificate System
📄 **[View detailed stories →](./epics/epic-06-dreyfus-certificate-system.md)**

**Goal:** Students can track their skill progression through Dreyfus stages and earn verifiable certificates upon course completion

**Stories:** 11 stories
- Story 6.1: Dreyfus Progression Database Schema & Calculation Logic
- Story 6.2: Dreyfus Progression Tracker & Dashboard Visualization
- Story 6.3: Dreyfus Stage Prerequisite Enforcement
- Story 6.4: Certificate Generation Engine (PDF)
- Story 6.5: Student Certificate Dashboard & Download
- Story 6.6: Parent & Professional Certificate Access
- Story 6.7: Certificate Notification & Celebration
- Story 6.8: Public Certificate Verification System
- Story 6.9: Dreyfus Progression History & Timeline
- Story 6.10: Admin Certificate Management & Revocation
- Story 6.11: Dreyfus Progression Analytics for Admins

**Key Decisions:**
- ✅ MVP supports Beginner → Intermediate only (schema future-proofs higher stages)
- ✅ Certificate verification is public (no auth required)
- ✅ Unique certificate numbers: `AIFA-{YYYY}-{8-char-hex}`
- ✅ Soft delete on `dreyfus_progression` and `certificates`
- ✅ `is_revoked` flag for explicit certificate revocation
- ✅ Helper function `calculate_dreyfus_stage()` automates stage advancement

---

### Epic 9: Multi-Role Analytics & Reporting
📄 **[View detailed stories →](./epics/epic-09-multi-role-analytics.md)**

**Goal:** Each role (Student, Parent, Teacher, Professional, Admin) can access relevant analytics dashboards tailored to their needs

**Stories:** 10 stories
- Story 9.1: Database Schema for Analytics & Aggregated Metrics
- Story 9.2: Student Personal Analytics Dashboard
- Story 9.3: Parent Child Progress Dashboard
- Story 9.4: Teacher Class Analytics Dashboard
- Story 9.5: Professional Skill Tracking Dashboard
- Story 9.6: Admin Platform-Wide Analytics Dashboard
- Story 9.7: Learning Outcomes & Success Reports
- Story 9.8: Notification System for Activity Alerts
- Story 9.9: User Settings for Notification Preferences
- Story 9.10: Analytics Performance Optimization & Caching

**Key Decisions:**
- ✅ Materialized views for analytics (refresh every 5 minutes)
- ✅ React Query polling at 60-second intervals (AR37)
- ✅ Soft delete on `notifications` table, NOT on analytics snapshots (immutable)
- ✅ Parent access restrictions (no detailed content, FR96)
- ✅ Email notifications opt-in by default (privacy-first)
- ✅ Reports generated asynchronously (PDF export)

---

### 🌟 Tier 3: Ecosystem & Polish (Quality & Community)

### Epic 10: Accessibility & Compliance Features
📄 **[View detailed stories →](./epics/epic-10-accessibility-compliance.md)**

**Goal:** Platform meets WCAG 2.1 AA standards, supports assistive technologies, and provides inclusive learning experiences for all users

**Stories:** 11 stories
- Story 10.1: WCAG 2.1 AA Compliance Audit & Remediation Framework
- Story 10.2: Keyboard Navigation & Focus Management
- Story 10.3: Screen Reader Support & ARIA Attributes
- Story 10.4: Video Player Captions & Transcript Support
- Story 10.5: Dyslexia-Friendly Formatting & Reading Modes
- Story 10.6: Color Contrast Compliance & High Contrast Mode
- Story 10.7: Touch Target Size & Mobile Accessibility
- Story 10.8: Reduced Motion & Animation Preferences
- Story 10.9: Form Accessibility & Error Handling
- Story 10.10: Accessibility Testing & Continuous Monitoring
- Story 10.11: Accessibility Statement & User Support

**Key Decisions:**
- ✅ WCAG 2.1 AA compliance is non-negotiable (NFR38, NFR48)
- ✅ Automated testing in CI/CD (Pa11y, Lighthouse, axe)
- ✅ Atkinson Hyperlegible font for dyslexia mode (UXR23)
- ✅ All videos must have WebVTT captions (FR99, NFR40)
- ✅ Touch targets ≥ 44x44px (NFR44)
- ✅ Positioned FIRST in Tier 3 for build efficiency (audit all screens before new features)

---

### Epic 7: Course-Level Q&A & Peer Learning
📄 **[View detailed stories →](./epics/epic-07-qa-peer-learning.md)**

**Goal:** Students can ask questions, search for answers, and engage in safe, moderated peer discussions within course contexts

**Stories:** 10 stories
- Story 7.1: Q&A Database Schema with Moderation & Soft Delete
- Story 7.2: Post Question Interface with Content Sanitization
- Story 7.3: Q&A Search & Browse Interface
- Story 7.4: Threaded Q&A Discussion View
- Story 7.5: Teacher Q&A Moderation Interface
- Story 7.6: Student Content Flagging for Moderation
- Story 7.7: Parent Q&A Activity Summary
- Story 7.8: Admin Moderation Dashboard & Analytics
- Story 7.9: Q&A Notification System for Engagement
- Story 7.10: Q&A Performance & Content Sanitization

**Key Decisions:**
- ✅ Soft delete on `qa_questions`, `qa_replies`, `qa_flags`
- ✅ Immutable audit log (`moderation_log`) with NO soft delete (FR102 compliance)
- ✅ All content requires moderation before display (pending → approved)
- ✅ Content sanitization with DOMPurify (XSS prevention, NFR22)
- ✅ Upvoting system with duplicate vote prevention
- ✅ Flagging system with threshold (3+ flags → moderator alert)

---

### Epic 8: Teacher Resources & Class Management
📄 **[View detailed stories →](./epics/epic-08-teacher-resources.md)**

**Goal:** Teachers can access lesson plans, manage classes, share courses, and track student progress

**Stories:** 10 stories
- Story 8.1: Lesson Plan Database Schema & Resource Management
- Story 8.2: Lesson Plan Library Interface for Teachers
- Story 8.3: Lesson Plan Detail View & Download
- Story 8.4: Teacher Class Creation & Student Management
- Story 8.5: Share Courses with Classes
- Story 8.6: Teacher Class Progress Dashboard
- Story 8.7: Teacher Messaging Students
- Story 8.8: Admin Lesson Plan Management Interface
- Story 8.9: Teacher Dashboard Overview with Class Widgets
- Story 8.10: Teacher Resource Download Analytics

**Key Decisions:**
- ✅ Soft delete on all teacher resource tables
- ✅ Lesson plans stored in Supabase Storage with RLS policies
- ✅ Classes are teacher-created (not admin-managed) for flexibility
- ✅ Sharing courses with classes creates visibility, not forced enrollment
- ✅ Lesson plans have rich metadata (age group, Dreyfus stage, subject, duration)

---

### Epic 11: Performance & Production Readiness
📄 **[View detailed stories →](./epics/epic-11-performance-production.md)**

**Goal:** Platform meets performance targets, is production-ready with monitoring, and follows deployment best practices

**Stories:** 12 stories
- Story 11.1: Performance Optimization & Core Web Vitals
- Story 11.2: CDN Configuration & Static Asset Optimization
- Story 11.3: Rate Limiting & API Protection
- Story 11.4: Security Hardening & Best Practices
- Story 11.5: Monitoring, Logging & Error Tracking
- Story 11.6: CI/CD Pipeline & Automated Testing
- Story 11.7: Database Backup & Disaster Recovery
- Story 11.8: Scalability & Load Testing
- Story 11.9: Browser Compatibility & Polyfills
- Story 11.10: Deployment Configuration & Environment Management
- Story 11.11: Uptime Monitoring & Incident Response
- Story 11.12: Documentation & Production Readiness Checklist

**Key Decisions:**
- ✅ Vercel Edge Network for CDN (auto-configured)
- ✅ Upstash Redis for rate limiting (IP-based + user-based)
- ✅ Sentry for error tracking and performance monitoring
- ✅ GitHub Actions for CI/CD with automated testing
- ✅ Supabase automated daily backups with 30-day retention
- ✅ Load testing with Artillery or k6 (target: 1,000 concurrent users)
- ✅ Browser support: Chrome, Edge, Safari, Firefox (≥ v100/v14)
- ✅ NO Internet Explorer support (explicit exclusion)
- ✅ Production readiness checklist with 10 categories

---

## 🎉 All Epics Complete

**Total Epics:** 11
**Total Stories:** 107

**Epic Breakdown by Tier:**
- **Tier 1 (Core Value):** 5 epics, 49 stories
- **Tier 2 (Differentiation):** 2 epics, 21 stories
- **Tier 3 (Ecosystem & Polish):** 4 epics, 37 stories

**Next Steps:**
1. Review all epic files for completeness and alignment
2. Prioritize stories within each epic for sprint planning
3. Begin implementation starting with Epic 1 (Project Initialization)
4. Follow dependency order: Epic 1 → Epic 2 → Epic 3 → Epic 4 → Epic 5 → Epic 6 → Epic 9 → Epic 10 → Epic 7 → Epic 8 → Epic 11
