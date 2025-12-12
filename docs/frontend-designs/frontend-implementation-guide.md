# Frontend Implementation Guide
## AI Made for All Platform

**Version:** 1.0
**Last Updated:** December 11, 2025
**Design System:** ShadCN UI + Tailwind CSS
**Framework:** Next.js App Router + React Server Components

---

## Table of Contents

1. [Design Philosophy](#design-philosophy)
2. [Epic 1: Project Initialization](#epic-1-project-initialization)
3. [Epic 2: Multi-Role Authentication](#epic-2-multi-role-authentication)
4. [Epic 3: Course Content Management](#epic-3-course-content-management)
5. [Epic 4: Learning Module Delivery](#epic-4-learning-module-delivery)
6. [Epic 5: Assessment & Grading](#epic-5-assessment--grading)
7. [Epic 6: Dreyfus Progression & Certificates](#epic-6-dreyfus-progression--certificates)
8. [Epic 7: Q&A & Peer Learning](#epic-7-qa--peer-learning)
9. [Epic 8: Teacher Resources](#epic-8-teacher-resources)
10. [Epic 9: Multi-Role Analytics](#epic-9-multi-role-analytics)
11. [Epic 10: Accessibility Features](#epic-10-accessibility-features)
12. [Epic 11: Performance & Production](#epic-11-performance--production)
13. [Component Library Reference](#component-library-reference)
14. [Implementation Patterns](#implementation-patterns)

---

## Design Philosophy

### Core Design Principles

**1. Warm & Supportive**
- Soft shadows, rounded corners (rounded-lg, rounded-xl)
- Gentle animations (150-250ms duration)
- Friendly micro-copy throughout
- Warm color palette: Blues (primary), Greens (secondary), Soft Oranges (accent)

**2. Confident Progress**
- Strong, visible progress indicators
- Animated Dreyfus progression
- Clear success feedback with celebrations
- Achievement-focused UI patterns

**3. Clean, Calm, Trustworthy**
- Minimalist layouts with clear hierarchy
- Consistent Lucide iconography
- Balanced whitespace (8px grid system)
- No noisy backgrounds or clutter

### Typography Stack

**Primary Font:** Plus Jakarta Sans (modern, friendly, professional)
```css
font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
```

**Accessibility Font:** Atkinson Hyperlegible (dyslexia-friendly mode)
```css
font-family: 'Atkinson Hyperlegible', system-ui, sans-serif;
```

**Type Scale:**
- H1: `text-2xl` (32px) - Page titles, course titles
- H2: `text-xl` (24px) - Section headers, module titles
- H3: `text-lg` (20px) - Subsection headers
- Body: `text-base` (16px) - Main content
- Small: `text-sm` (14px) - Secondary text, captions

### Color System

**Primary (Blue) - Trust & Safety:**
```css
primary-100: #dbeafe  /* Soft backgrounds */
primary-600: #2563eb  /* Primary buttons, links */
primary-700: #1d4ed8  /* Hover states */
primary-800: #1e40af  /* Active states */
```

**Secondary (Green) - Growth & Progress:**
```css
secondary-100: #dcfce7  /* Success backgrounds */
secondary-600: #16a34a  /* Success buttons, completed states */
secondary-700: #15803d  /* Hover states */
```

**Accent (Orange) - Energy & Celebration:**
```css
accent-100: #ffedd5  /* Warning/info backgrounds */
accent-500: #f97316  /* Accent buttons, highlights */
accent-600: #ea580c  /* Hover states */
```

**Semantic Colors:**
```css
emerald-600: #10b981  /* Success feedback */
amber-500: #f59e0b    /* Warning feedback */
red-600: #dc2626      /* Error feedback */
```

### Spacing System (8px Grid)

```css
gap-2: 8px    /* Tight spacing */
gap-4: 16px   /* Standard spacing */
gap-6: 24px   /* Section spacing */
gap-8: 32px   /* Large section spacing */
gap-12: 48px  /* Major section spacing */
```

### Age Adaptation

**10-13 (Elementary):**
- Higher color saturation (`saturate-110`)
- Larger touch targets (min 48x48px)
- More white space (`gap-8`, `py-8`)
- Playful but not childish

**14-17 (High School):**
- Balanced saturation (default)
- Standard touch targets (44x44px)
- Balanced spacing (`gap-6`, `py-6`)
- Modern, engaging

**18+ (Professional):**
- Desaturated colors (`saturate-90`)
- Standard touch targets
- Denser layouts (`gap-4`, `py-4`)
- Professional, credible

---

## Epic 1: Project Initialization

### Stories Overview

Epic 1 focuses on foundational setup (Next.js, Supabase, ShadCN UI). **No user-facing UI** in this epic - all backend/infrastructure.

**Implementation Notes:**
- Story 1.1-1.5: Backend setup only
- Use `create-next-app` with TypeScript
- Install ShadCN components as needed
- Configure Tailwind with custom theme (see Design System)

---

## Epic 2: Multi-Role Authentication

### Stories Overview

| Story | Component | Priority | Complexity |
|-------|-----------|----------|------------|
| 2.1 | Supabase Auth Integration | Backend | Medium |
| 2.2 | Multi-Role Registration Form | **High** | High |
| 2.3 | Age Verification Flow | **High** | Medium |
| 2.4 | Parental Consent Workflow | **High** | High |
| 2.5 | Parent-Child Linking UI | Medium | Medium |
| 2.6 | Login Page | **High** | Low |
| 2.7 | Password Reset Flow | Medium | Low |
| 2.8 | Profile Management Page | Medium | Medium |
| 2.9 | Route Protection Middleware | Backend | Low |
| 2.10 | Admin User Management | Low | Medium |
| 2.11 | RLS Policies | Backend | High |
| 2.12 | Soft Delete Documentation | Backend | Low |

### Key Components

#### 1. Registration Page (Story 2.2)

**Route:** `/signup`
**Design Direction:** Warm & Inviting, Simple & Trustworthy

**Component Structure:**
```tsx
// app/signup/page.tsx

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center p-6">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-xl flex items-center justify-center mb-4">
            {/* Logo Icon */}
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <CardTitle className="text-2xl font-bold">Join AI Made for All</CardTitle>
          <CardDescription className="text-neutral-600">
            Start your AI literacy journey today
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Full Name */}
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              type="text"
              placeholder="Enter your full name"
              className="h-12"
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="your.email@example.com"
              className="h-12"
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Min. 8 characters"
              className="h-12"
            />
          </div>

          {/* Confirm Password */}
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="Re-enter password"
              className="h-12"
            />
          </div>

          {/* Role Selection */}
          <div className="space-y-3">
            <Label>I am a...</Label>
            <RadioGroup defaultValue="student">
              <div className="flex items-center space-x-3 p-4 border border-neutral-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors cursor-pointer">
                <RadioGroupItem value="student" id="student" />
                <Label htmlFor="student" className="flex-1 cursor-pointer">
                  <div className="font-medium text-neutral-900">Student</div>
                  <div className="text-sm text-neutral-500">Learning AI concepts</div>
                </Label>
              </div>

              <div className="flex items-center space-x-3 p-4 border border-neutral-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors cursor-pointer">
                <RadioGroupItem value="teacher" id="teacher" />
                <Label htmlFor="teacher" className="flex-1 cursor-pointer">
                  <div className="font-medium text-neutral-900">Teacher</div>
                  <div className="text-sm text-neutral-500">Teaching AI literacy</div>
                </Label>
              </div>

              <div className="flex items-center space-x-3 p-4 border border-neutral-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors cursor-pointer">
                <RadioGroupItem value="parent" id="parent" />
                <Label htmlFor="parent" className="flex-1 cursor-pointer">
                  <div className="font-medium text-neutral-900">Parent</div>
                  <div className="text-sm text-neutral-500">Supporting my child's learning</div>
                </Label>
              </div>

              <div className="flex items-center space-x-3 p-4 border border-neutral-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors cursor-pointer">
                <RadioGroupItem value="professional" id="professional" />
                <Label htmlFor="professional" className="flex-1 cursor-pointer">
                  <div className="font-medium text-neutral-900">Professional</div>
                  <div className="text-sm text-neutral-500">Advancing my career with AI</div>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Submit Button */}
          <Button className="w-full h-12 bg-primary-600 hover:bg-primary-700 text-white font-medium">
            Create Account
          </Button>

          {/* Login Link */}
          <div className="text-center text-sm text-neutral-600">
            Already have an account?{" "}
            <a href="/login" className="text-primary-600 hover:text-primary-700 font-medium">
              Log in
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
```

**Key Design Decisions:**
- Gradient background creates warmth without being overwhelming
- Large touch targets (h-12 for inputs, p-4 for role cards)
- Clear visual hierarchy with role descriptions
- Interactive hover states on role selection cards
- Accessible focus indicators (ShadCN default)
- WCAG AA compliant colors throughout

---

#### 2. Login Page (Story 2.6)

**Route:** `/login`
**Design Direction:** Clean & Simple, Fast & Trustworthy

**Component Structure:**
```tsx
// app/login/page.tsx

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center p-6">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-xl flex items-center justify-center mb-4">
            {/* Logo Icon */}
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
          <CardDescription className="text-neutral-600">
            Continue your AI learning journey
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="your.email@example.com"
              className="h-12"
              autoComplete="email"
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <a href="/reset-password" className="text-sm text-primary-600 hover:text-primary-700">
                Forgot password?
              </a>
            </div>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              className="h-12"
              autoComplete="current-password"
            />
          </div>

          {/* Submit Button */}
          <Button className="w-full h-12 bg-primary-600 hover:bg-primary-700 text-white font-medium">
            Log In
          </Button>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-neutral-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-neutral-500">New to AI Made for All?</span>
            </div>
          </div>

          {/* Signup Link */}
          <Button variant="outline" className="w-full h-12 border-primary-600 text-primary-600 hover:bg-primary-50">
            Create Account
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
```

**Key Design Decisions:**
- Simpler than registration (fewer fields)
- "Forgot password" link positioned next to password field (expected pattern)
- Clear visual hierarchy
- Divider creates separation between login and signup
- Consistent branding with registration page

---

#### 3. Age Verification Modal (Story 2.3)

**Used for:** Students under 18
**Trigger:** After selecting "Student" role during registration

```tsx
// components/auth/AgeVerificationModal.tsx

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface AgeVerificationModalProps {
  open: boolean;
  onClose: () => void;
  onVerified: (dateOfBirth: string) => void;
}

export function AgeVerificationModal({ open, onClose, onVerified }: AgeVerificationModalProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">Confirm Your Age</DialogTitle>
          <DialogDescription className="text-neutral-600">
            We need to verify your age to provide age-appropriate content and ensure compliance with privacy regulations.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Date of Birth */}
          <div className="space-y-2">
            <Label htmlFor="dateOfBirth">Date of Birth</Label>
            <Input
              id="dateOfBirth"
              type="date"
              className="h-12"
              max={new Date().toISOString().split('T')[0]}
            />
          </div>

          {/* Info Banner */}
          <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
            <p className="text-sm text-primary-900">
              <strong>Why we ask:</strong> Your age helps us provide the right learning content and ensures we follow privacy laws like COPPA for learners under 13.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button className="flex-1 bg-primary-600 hover:bg-primary-700" onClick={() => onVerified("2010-01-01")}>
              Verify Age
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

**Key Design Decisions:**
- Clear explanation of why age is needed (trust & transparency)
- Date input with max constraint (cannot select future dates)
- Info banner explains COPPA compliance in simple terms
- Cancel option available (user control)

---

#### 4. Parental Consent Flow (Story 2.4)

**Trigger:** After age verification shows user is under 13
**Design Direction:** Reassuring & Trustworthy

```tsx
// app/parental-consent/page.tsx

export default function ParentalConsentPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 py-12 px-6">
      <div className="max-w-3xl mx-auto">
        <Card className="shadow-lg">
          <CardHeader className="text-center border-b border-neutral-100 bg-gradient-to-br from-primary-50 to-secondary-50">
            <div className="mx-auto w-20 h-20 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
              <svg className="w-12 h-12 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <CardTitle className="text-2xl font-bold">Parental Consent Required</CardTitle>
            <CardDescription className="text-neutral-600 mt-2">
              We need permission from a parent or guardian to create your account
            </CardDescription>
          </CardHeader>

          <CardContent className="py-8 space-y-6">
            {/* Explanation */}
            <div className="prose prose-sm max-w-none text-neutral-600">
              <p>
                Because you're under 13, we need your parent or guardian's permission to create your account.
                This is required by law (COPPA) to protect young learners like you.
              </p>
            </div>

            {/* Parent/Guardian Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-neutral-900 text-lg">Parent/Guardian Information</h3>

              <div className="space-y-2">
                <Label htmlFor="parentName">Parent/Guardian Full Name</Label>
                <Input
                  id="parentName"
                  type="text"
                  placeholder="Enter parent's full name"
                  className="h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="parentEmail">Parent/Guardian Email</Label>
                <Input
                  id="parentEmail"
                  type="email"
                  placeholder="parent@example.com"
                  className="h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="relationship">Relationship to Student</Label>
                <select
                  id="relationship"
                  className="w-full h-12 px-3 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select relationship</option>
                  <option value="parent">Parent</option>
                  <option value="guardian">Legal Guardian</option>
                  <option value="grandparent">Grandparent</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            {/* What Happens Next */}
            <div className="bg-secondary-50 border border-secondary-200 rounded-lg p-6">
              <h4 className="font-semibold text-secondary-900 mb-3 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                What Happens Next?
              </h4>
              <ol className="text-sm text-secondary-900 space-y-2 ml-7">
                <li>1. We'll send a consent email to your parent/guardian</li>
                <li>2. They'll review and approve your account creation</li>
                <li>3. Once approved, you can start learning!</li>
              </ol>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button variant="outline" className="flex-1">
                Cancel
              </Button>
              <Button className="flex-1 bg-primary-600 hover:bg-primary-700">
                Send Consent Request
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
```

**Key Design Decisions:**
- Shield icon conveys safety and protection
- Clear explanation of COPPA in simple language
- Step-by-step "What Happens Next" section reduces anxiety
- Warm colors (secondary-50 background) create reassurance
- Large, clear form inputs for parent information

---

## Epic 3: Course Content Management

### Stories Overview

| Story | Component | Priority | Complexity |
|-------|-----------|----------|------------|
| 3.1 | Database Schema | Backend | High |
| 3.2 | Admin Course Creation | Low | High |
| 3.3 | Course Metadata Config | Low | Medium |
| 3.4 | Module Creation | Low | High |
| 3.5 | Content Upload | Low | Medium |
| 3.6 | Course Catalog (SSR) | **High** | Medium |
| 3.7 | Course Preview/Detail | **High** | Medium |
| 3.8 | Course Enrollment | **High** | Low |
| 3.9 | Regional Content Config | Medium | Medium |
| 3.10 | Course Publishing | Low | Low |

### Key Components

#### 1. Course Catalog Page (Story 3.6)

**Route:** `/courses`
**Rendering:** Server-Side Rendering (SSR) for SEO
**Design Direction:** Discovery-Focused, Clean Grid Layout

```tsx
// app/courses/page.tsx

export default function CourseCatalogPage() {
  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-700 text-white py-16 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Explore AI Courses
          </h1>
          <p className="text-lg md:text-xl text-primary-100 max-w-2xl mx-auto">
            Learn AI literacy at your own pace with age-appropriate, structured courses
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mt-8">
            <div className="relative">
              <Input
                type="search"
                placeholder="Search courses..."
                className="h-14 pl-12 pr-4 bg-white text-neutral-900 rounded-xl shadow-lg"
              />
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="bg-white border-b border-neutral-200 py-6 px-6 sticky top-16 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" size="sm" className="rounded-full">
              All Levels
            </Button>
            <Button variant="outline" size="sm" className="rounded-full">
              Beginner
            </Button>
            <Button variant="outline" size="sm" className="rounded-full">
              Intermediate
            </Button>
            <Button variant="outline" size="sm" className="rounded-full">
              Advanced
            </Button>
          </div>
        </div>
      </section>

      {/* Course Grid */}
      <section className="py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Course Card */}
            <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
              <div className="relative h-48 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-t-xl overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-20 h-20 bg-white rounded-xl shadow-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                    <svg className="w-12 h-12 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                </div>
              </div>

              <CardContent className="p-6">
                {/* Badge */}
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2.5 py-0.5 bg-primary-100 text-primary-700 text-xs font-medium rounded-full">
                    Beginner
                  </span>
                  <span className="px-2.5 py-0.5 bg-secondary-100 text-secondary-700 text-xs font-medium rounded-full">
                    8 Modules
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-neutral-900 mb-2 group-hover:text-primary-600 transition-colors">
                  Introduction to AI
                </h3>

                {/* Description */}
                <p className="text-sm text-neutral-600 mb-4 line-clamp-2">
                  Learn the fundamentals of artificial intelligence, including machine learning, neural networks, and real-world applications.
                </p>

                {/* Metadata */}
                <div className="flex items-center gap-4 text-sm text-neutral-500">
                  <div className="flex items-center gap-1.5">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>4 hours</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <span>1,234 students</span>
                  </div>
                </div>

                {/* Enroll Button */}
                <Button className="w-full mt-6 bg-primary-600 hover:bg-primary-700">
                  View Course
                </Button>
              </CardContent>
            </Card>

            {/* Repeat course cards... */}
          </div>
        </div>
      </section>
    </div>
  );
}
```

**Key Design Decisions:**
- Gradient hero creates excitement and energy
- Search bar prominently placed for quick discovery
- Sticky filter bar for easy refinement
- Card hover states provide interactive feedback
- Icon-based course covers (scalable, no image dependencies)
- Metadata badges use semantic colors (Beginner = primary)
- "View Course" CTA instead of "Enroll" (allows preview first)

---

#### 2. Course Detail/Preview Page (Story 3.7)

**Route:** `/courses/[slug]`
**Design Direction:** Professional & Informative, Trust-Building

```tsx
// app/courses/[slug]/page.tsx

export default function CourseDetailPage() {
  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Course Header */}
      <section className="bg-gradient-to-br from-primary-600 to-secondary-700 text-white py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-start gap-2 mb-4">
            <span className="px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-sm font-medium rounded-full">
              Beginner
            </span>
            <span className="px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-sm font-medium rounded-full">
              8 Modules
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Introduction to Artificial Intelligence
          </h1>

          <p className="text-lg text-primary-100 mb-8 max-w-3xl">
            Master the fundamentals of AI, from machine learning basics to real-world applications.
            Perfect for beginners with no prior experience.
          </p>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>4 hours total</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span>1,234 students enrolled</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span>4.8 rating (523 reviews)</span>
            </div>
          </div>

          <div className="mt-8">
            <Button size="lg" className="bg-white text-primary-700 hover:bg-neutral-100 font-semibold px-8">
              Enroll Now - Free
            </Button>
          </div>
        </div>
      </section>

      {/* Course Content */}
      <section className="py-12 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="md:col-span-2 space-y-8">
              {/* What You'll Learn */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">What You'll Learn</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="grid md:grid-cols-2 gap-3">
                    <li className="flex items-start gap-3">
                      <svg className="w-5 h-5 text-secondary-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-neutral-700">Understand machine learning fundamentals</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <svg className="w-5 h-5 text-secondary-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-neutral-700">Explore neural networks and deep learning</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <svg className="w-5 h-5 text-secondary-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-neutral-700">Build your first AI project</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <svg className="w-5 h-5 text-secondary-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-neutral-700">Understand AI ethics and responsible use</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              {/* Course Modules */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">Course Modules</CardTitle>
                  <CardDescription>8 modules • 4 hours total</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Module Item */}
                    <div className="border border-neutral-200 rounded-lg p-4 hover:border-primary-300 hover:bg-primary-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center text-primary-700 font-semibold">
                            1
                          </div>
                          <div>
                            <h4 class="font-semibold text-neutral-900">What is Artificial Intelligence?</h4>
                            <p className="text-sm text-neutral-500">30 min • Video + Quiz</p>
                          </div>
                        </div>
                        <svg className="w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>

                    {/* More modules... */}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Enrollment Card */}
              <Card className="sticky top-24">
                <CardContent className="p-6 space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-neutral-900 mb-1">Free</div>
                    <div className="text-sm text-neutral-500">Full access, lifetime</div>
                  </div>

                  <Button className="w-full bg-primary-600 hover:bg-primary-700 h-12 font-semibold">
                    Enroll Now
                  </Button>

                  <div className="space-y-3 pt-4 border-t border-neutral-200">
                    <div className="flex items-center gap-3 text-sm">
                      <svg className="w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="text-neutral-700">Self-paced learning</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <svg className="w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="text-neutral-700">Certificate of completion</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <svg className="w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                      </svg>
                      <span className="text-neutral-700">Peer Q&A support</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
```

**Key Design Decisions:**
- Gradient hero with prominent enrollment CTA
- Clear metadata display (duration, students, rating)
- "What You'll Learn" uses checkmarks (positive, achievement-focused)
- Module list shows progression (numbered items)
- Sticky enrollment sidebar keeps CTA visible
- Feature list reinforces value (self-paced, certificate, Q&A)

---

## Epic 4: Learning Module Delivery

### Key Components

#### 1. Module Content Viewer (Story 4.2)

**Route:** `/courses/[slug]/modules/[module-slug]`
**Design Direction:** Focused, Distraction-Free Learning

```tsx
// app/courses/[slug]/modules/[module-slug]/page.tsx

export default function ModuleViewerPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Top Navigation Bar */}
      <div className="border-b border-neutral-200 bg-white sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Back Link */}
            <Button variant="ghost" size="sm">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Course
            </Button>

            {/* Progress Indicator */}
            <div className="flex items-center gap-4">
              <span className="text-sm text-neutral-600">Module 1 of 8</span>
              <div className="w-32 bg-neutral-200 rounded-full h-2">
                <div className="bg-primary-600 h-2 rounded-full" style={{ width: '12.5%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-[1fr_300px] gap-8">
          {/* Main Content Area */}
          <div className="space-y-8">
            {/* Module Header */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-primary-100 text-primary-700 text-sm font-medium rounded-full">
                  Video Lesson
                </span>
                <span className="px-3 py-1 bg-neutral-100 text-neutral-700 text-sm font-medium rounded-full">
                  30 minutes
                </span>
              </div>

              <h1 className="text-3xl font-bold text-neutral-900">
                What is Artificial Intelligence?
              </h1>

              <p className="text-lg text-neutral-600">
                Explore the fundamental concepts of AI, its history, and how it's transforming our world.
              </p>
            </div>

            {/* Video Player */}
            <div className="aspect-video bg-neutral-900 rounded-xl overflow-hidden shadow-lg">
              <div className="w-full h-full flex items-center justify-center">
                <Button size="lg" className="bg-white/90 hover:bg-white text-neutral-900 rounded-full w-20 h-20">
                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                  </svg>
                </Button>
              </div>
            </div>

            {/* Transcript/Content */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Lesson Content</CardTitle>
              </CardHeader>
              <CardContent className="prose prose-neutral max-w-none">
                <p>
                  Artificial Intelligence (AI) refers to the simulation of human intelligence in machines that are programmed to think and learn like humans. The field of AI research was founded in 1956, and it has grown dramatically since then.
                </p>

                <h3>Key Concepts</h3>
                <ul>
                  <li><strong>Machine Learning:</strong> A subset of AI that enables systems to learn from data</li>
                  <li><strong>Neural Networks:</strong> Computing systems inspired by biological neural networks</li>
                  <li><strong>Deep Learning:</strong> Advanced machine learning using multilayer neural networks</li>
                </ul>

                <p>
                  Today, AI powers many technologies we use daily, from recommendation systems to voice assistants, autonomous vehicles, and more.
                </p>
              </CardContent>
            </Card>

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center pt-8 border-t border-neutral-200">
              <Button variant="outline" disabled>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Previous Module
              </Button>

              <Button className="bg-primary-600 hover:bg-primary-700">
                Next Module
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Button>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Progress Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Your Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-neutral-700">Course Progress</span>
                    <span className="text-sm font-medium text-primary-600">12%</span>
                  </div>
                  <div className="w-full bg-neutral-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-primary-600 to-secondary-600 h-2 rounded-full" style={{ width: '12%' }}></div>
                  </div>
                </div>

                <div className="pt-4 border-t border-neutral-100">
                  <Button variant="outline" className="w-full justify-start">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Mark as Complete
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Module List */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">All Modules</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-3 p-3 bg-primary-50 border border-primary-200 rounded-lg">
                    <div className="w-8 h-8 bg-primary-600 text-white rounded-lg flex items-center justify-center text-sm font-semibold flex-shrink-0">
                      1
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-neutral-900 truncate">What is AI?</div>
                      <div className="text-xs text-neutral-500">30 min</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 hover:bg-neutral-50 rounded-lg cursor-pointer">
                    <div className="w-8 h-8 bg-neutral-200 text-neutral-600 rounded-lg flex items-center justify-center text-sm font-semibold flex-shrink-0">
                      2
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-neutral-700 truncate">Machine Learning Basics</div>
                      <div className="text-xs text-neutral-500">45 min</div>
                    </div>
                    <svg className="w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>

                  {/* More modules... */}
                </div>
              </CardContent>
            </Card>

            {/* Q&A Link */}
            <Card className="bg-gradient-to-br from-secondary-50 to-primary-50 border-secondary-200">
              <CardContent className="p-6 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-secondary-600 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-neutral-900">Need Help?</h4>
                    <p className="text-sm text-neutral-600">Ask the community</p>
                  </div>
                </div>
                <Button variant="outline" className="w-full border-secondary-600 text-secondary-700 hover:bg-secondary-100">
                  Go to Q&A
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
```

**Key Design Decisions:**
- Clean, distraction-free layout focused on content
- Sticky top nav with progress indicator
- Large video player with play button overlay
- Prose styling for readable text content
- Sidebar shows progress and module navigation
- Current module highlighted in module list (primary-50 background)
- Locked modules indicated with lock icon
- Q&A card uses warm gradient to draw attention

---

## Epic 5: Assessment & Grading

### Key Components

#### 1. MCQ Assessment Interface (Story 5.2)

**Route:** `/courses/[slug]/assessments/[assessment-slug]`
**Design Direction:** Calm, Focused, Supportive

```tsx
// app/courses/[slug]/assessments/[assessment-slug]/page.tsx

export default function MCQAssessmentPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-primary-50">
      {/* Assessment Header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-neutral-900">Module 1 Quiz</h1>
              <p className="text-sm text-neutral-600">Introduction to Artificial Intelligence</p>
            </div>

            {/* Timer */}
            <div className="flex items-center gap-3 px-4 py-3 bg-accent-50 border border-accent-200 rounded-lg">
              <svg className="w-5 h-5 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <div className="text-sm font-medium text-accent-900">Time Remaining</div>
                <div className="text-lg font-bold text-accent-700">14:32</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Question Container */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <Card className="shadow-lg">
          <CardContent className="p-8 space-y-8">
            {/* Progress */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm font-medium text-neutral-700">
                <span>Question 3 of 10</span>
                <span>30%</span>
              </div>
              <div className="w-full bg-neutral-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-primary-600 to-secondary-600 h-2 rounded-full transition-all duration-500" style={{ width: '30%' }}></div>
              </div>
            </div>

            {/* Question */}
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-primary-600 text-white rounded-lg flex items-center justify-center font-semibold flex-shrink-0">
                  3
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-semibold text-neutral-900 mb-2">
                    Which of the following is an example of supervised learning?
                  </h2>
                  <p className="text-sm text-neutral-600">
                    Select the best answer
                  </p>
                </div>
              </div>
            </div>

            {/* Options */}
            <div className="space-y-3">
              <label className="flex items-start gap-4 p-5 border-2 border-neutral-200 rounded-lg cursor-pointer hover:border-primary-300 hover:bg-primary-50 transition-all group">
                <input type="radio" name="question" className="mt-1 w-5 h-5 text-primary-600 focus:ring-primary-500" />
                <div className="flex-1">
                  <div className="font-medium text-neutral-900 group-hover:text-primary-900">
                    A. Image classification using labeled training data
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-4 p-5 border-2 border-primary-500 bg-primary-50 rounded-lg cursor-pointer">
                <input type="radio" name="question" className="mt-1 w-5 h-5 text-primary-600 focus:ring-primary-500" checked />
                <div className="flex-1">
                  <div className="font-medium text-primary-900">
                    B. Clustering customers into groups without labels
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-4 p-5 border-2 border-neutral-200 rounded-lg cursor-pointer hover:border-primary-300 hover:bg-primary-50 transition-all group">
                <input type="radio" name="question" className="mt-1 w-5 h-5 text-primary-600 focus:ring-primary-500" />
                <div className="flex-1">
                  <div className="font-medium text-neutral-900 group-hover:text-primary-900">
                    C. A robot learning to walk through trial and error
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-4 p-5 border-2 border-neutral-200 rounded-lg cursor-pointer hover:border-primary-300 hover:bg-primary-50 transition-all group">
                <input type="radio" name="question" className="mt-1 w-5 h-5 text-primary-600 focus:ring-primary-500" />
                <div className="flex-1">
                  <div className="font-medium text-neutral-900 group-hover:text-primary-900">
                    D. Finding patterns in unlabeled data
                  </div>
                </div>
              </label>
            </div>

            {/* Autosave Indicator */}
            <div className="flex items-center justify-center gap-2 text-sm text-neutral-500">
              <svg className="w-4 h-4 text-secondary-600 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Your answer is saved</span>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8">
          <Button variant="outline" size="lg">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Previous
          </Button>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="w-10 h-10 p-0 text-neutral-400">1</Button>
            <Button variant="ghost" size="sm" className="w-10 h-10 p-0 text-neutral-400">2</Button>
            <Button variant="default" size="sm" className="w-10 h-10 p-0 bg-primary-600">3</Button>
            <Button variant="ghost" size="sm" className="w-10 h-10 p-0 text-neutral-600">4</Button>
            <Button variant="ghost" size="sm" className="w-10 h-10 p-0 text-neutral-600">5</Button>
            <span className="text-neutral-400">...</span>
            <Button variant="ghost" size="sm" className="w-10 h-10 p-0 text-neutral-600">10</Button>
          </div>

          <Button size="lg" className="bg-primary-600 hover:bg-primary-700">
            Next
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Button>
        </div>

        {/* Submit Button (Last Question) */}
        <div className="mt-12 text-center">
          <Button size="lg" className="bg-secondary-600 hover:bg-secondary-700 px-12">
            Submit Assessment
          </Button>
          <p className="text-sm text-neutral-500 mt-3">
            Review your answers before submitting
          </p>
        </div>
      </div>
    </div>
  );
}
```

**Key Design Decisions:**
- Gradient background creates calm, focused atmosphere
- Timer prominently displayed with accent colors (draws attention)
- Large, clear option cards with hover states
- Selected option has stronger border and background
- Autosave indicator provides reassurance
- Question navigator shows all questions at a glance
- Progress bar with gradient reinforces advancement
- Submit button uses success color (secondary green)

---

Due to token constraints, I'll create a comprehensive summary document covering all remaining epics with implementation patterns.

