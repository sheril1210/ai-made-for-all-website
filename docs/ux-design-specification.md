---
stepsCompleted: [1]
inputDocuments:
  - docs/planning/prd.md
  - docs/analysis/product-brief-ai-made-for-all-2025-12-10.md
  - docs/planning/epics.md
workflowType: 'ux-design'
lastStep: 1
project_name: 'ai-made-for-all'
user_name: 'John'
date: '2025-12-12'
---

# UX Design Specification - AI Made for All

**Author:** John
**Date:** 2025-12-12
**Purpose:** v0-ready UI generation prompts for all user flows, organized by epic

---

## Design System Foundation

### Core Design Principles
- **Warm & Supportive:** Soft shadows, rounded corners, gentle animations
- **Confident Progress:** Strong progress indicators, visible achievements
- **Clean/Calm/Trustworthy:** Minimalist layout, no noisy backgrounds, consistent iconography

### Color System (Warm Blues + Supportive Greens)
```
Primary Blue: #3B82F6 (trust, learning)
Secondary Green: #10B981 (growth, progress)
Accent Orange: #F59E0B (positive energy)
Neutral Gray: #64748B (text, borders)
Background: #F8FAFC (soft, calming)
Success: #10B981
Warning: #F59E0B
Error: #EF4444
```

### Typography
- **Primary Font:** Inter (all users)
- **Accessibility Mode:** Atkinson Hyperlegible (dyslexia/visual comfort)
- **Base Size:** 16px body text (minimum)
- **Heading Scale:** H1: 2.5rem, H2: 2rem, H3: 1.5rem, H4: 1.25rem

### Spacing System
- 8px grid (Tailwind-compatible)
- Age-appropriate white space: more for 10-13, less for 18-22+

### Component Library
- **Framework:** ShadCN UI + Tailwind CSS
- **Icons:** Lucide Icons or Heroicons
- **Animations:** 150-250ms duration, ease-out easing, respect prefers-reduced-motion

---

## Epic-by-Epic UI Prompts for v0 Generation

### Epic 1: Project Initialization & Foundation
*No UI components - foundational setup only*

---

### Epic 2: Multi-Role Authentication System

#### Flow 2.1: Registration Page (Multi-Role)

**v0 Prompt:**
```
Create a modern registration page for an AI learning platform called "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui components.

LAYOUT:
- Split screen design: left side has a warm illustration or gradient (blue #3B82F6 to green #10B981), right side has the registration form
- Centered form container, max-width 480px
- Logo at top center
- Heading: "Start Your AI Learning Journey"
- Subheading: "Choose your role and create your account"

FORM COMPONENTS:
1. Role Selection (Step 1):
   - Four large card buttons in a 2x2 grid
   - Each card has an icon, role name, and brief description
   - Cards: Student (graduation cap icon), Teacher (apple icon), Parent (users icon), Professional (briefcase icon)
   - Hover effect: subtle scale up, shadow increase
   - Selected state: border color changes to primary blue

2. User Information Form (Step 2 - appears after role selection):
   - Full Name (text input)
   - Email (email input with validation)
   - Password (password input with strength indicator)
   - Confirm Password (password input)
   - Age/Date of Birth (date picker for students, optional for others)
   - For students under 13: Show COPPA compliance notice and "Parent email required" field

3. Parental Consent (Step 3 - conditional, only for students under 13):
   - Parent/Guardian Email (email input)
   - Consent checkbox: "I am the parent/guardian and provide consent for my child to use this platform"
   - Privacy policy link

INTERACTIONS:
- Progressive disclosure: Show steps one at a time
- Form validation: Real-time validation with clear error messages
- Submit button: Disabled until all required fields valid, shows loading spinner on submit
- Success: Redirect to email verification page

ACCESSIBILITY:
- All inputs have proper labels and ARIA attributes
- Keyboard navigation support
- Focus indicators visible
- Error messages announced to screen readers

DESIGN DETAILS:
- Use rounded corners (rounded-lg)
- Soft shadows for cards
- Primary blue for CTAs
- Green checkmarks for validation success
- Red error messages with icons
- Responsive: Stack cards vertically on mobile
```

#### Flow 2.2: Login Page

**v0 Prompt:**
```
Create a clean, modern login page for "AI Made for All" learning platform using Next.js, React, Tailwind CSS, and shadcn/ui.

LAYOUT:
- Centered card on soft blue gradient background (#F8FAFC to #EBF8FF)
- Logo and tagline at top
- Card container: max-width 400px, white background, rounded-xl, soft shadow

COMPONENTS:
1. Header:
   - Logo (centered)
   - Heading: "Welcome Back"
   - Subheading: "Continue your AI learning journey"

2. Login Form:
   - Email input (icon: envelope, placeholder: "your@email.com")
   - Password input (icon: lock, placeholder: "••••••••", show/hide toggle)
   - "Remember me" checkbox
   - "Forgot password?" link (right-aligned, text-primary)

3. Submit Button:
   - Full width, primary blue (#3B82F6)
   - Text: "Sign In"
   - Loading state: Spinner + "Signing in..."

4. Divider: "or"

5. Social Login (optional for future):
   - Google button (outline style)
   - Microsoft button (outline style)

6. Footer:
   - "Don't have an account?" → "Sign up" link

INTERACTIONS:
- Email validation on blur
- Password show/hide toggle
- Form validation before submit
- Error handling: Display error message below form (red background, white text)
- Success: Redirect to role-specific dashboard

ACCESSIBILITY:
- Proper form labels
- Keyboard navigation
- Focus indicators
- ARIA labels for icons

DESIGN:
- Use Inter font
- Rounded corners (rounded-lg)
- Soft shadows
- Hover states for buttons
- Smooth transitions (150ms)
```

#### Flow 2.3: Student Age Verification Modal

**v0 Prompt:**
```
Create an age verification modal component for "AI Made for All" using React, Tailwind CSS, and shadcn/ui Dialog component.

MODAL STRUCTURE:
- Overlay: Semi-transparent dark (#000000 20% opacity)
- Dialog: Centered, max-width 500px, white background, rounded-xl

CONTENT:
1. Icon: Calendar icon in blue circle

2. Heading: "Just one more thing..."
   Subheading: "To provide age-appropriate content, please confirm your age"

3. Date Picker Component:
   - Label: "Date of Birth"
   - Month dropdown
   - Day dropdown
   - Year dropdown (range: current year - 100 to current year - 7)

4. Information Notice (conditional - appears if age < 13):
   - Background: Light blue (#EBF5FF)
   - Icon: Info circle
   - Text: "You're under 13! We'll need your parent or guardian to give permission before you can start learning."
   - Additional field: Parent/Guardian Email

5. Buttons:
   - Cancel (outline, gray)
   - Continue (primary blue, full width on mobile)

LOGIC:
- Calculate age from date of birth
- If age < 13: Show COPPA compliance notice and parent email field
- If age >= 13: Proceed to dashboard
- Validate all fields before enabling Continue button

ACCESSIBILITY:
- Focus trap within modal
- Escape key closes modal
- Focus returns to trigger element on close
- Proper ARIA attributes

DESIGN:
- Soft shadows
- Rounded corners
- Smooth entrance animation (fade + scale)
- Mobile responsive
```

#### Flow 2.4: Parent-Child Account Linking

**v0 Prompt:**
```
Create a parent-child account linking interface for the parent dashboard using Next.js, React, Tailwind CSS, and shadcn/ui.

LAYOUT:
- Page within parent dashboard
- Heading: "Link Your Child's Account"
- Breadcrumb: Dashboard > Settings > Child Accounts

COMPONENTS:
1. Existing Linked Children (if any):
   - Card list showing each linked child
   - Each card displays:
     - Child avatar (initials or uploaded image)
     - Child name and age
     - Learning progress summary (circular progress indicator)
     - Current Dreyfus stage badge
     - "View Progress" button
     - "Unlink" button (destructive, requires confirmation)

2. Add New Child Section:
   - Button: "+ Link Child Account" (primary blue)
   - Opens modal with form:

     Form Fields:
     - Child's Full Name
     - Child's Email (used during registration)
     - Verification Code (6-digit code sent to child's email)
     - Alternative: "Send Link Request" button

     Process:
     1. Parent enters child's email
     2. System sends verification request to child's account
     3. Child approves from their dashboard
     4. Parent sees confirmation and child appears in linked list

3. Pending Link Requests:
   - Show pending requests awaiting child approval
   - Display child email and "Sent: X minutes ago"
   - Option to resend or cancel request

INTERACTIONS:
- Add child: Opens modal with linking form
- Verification code: Auto-formats as XXX-XXX
- Real-time status updates for pending requests
- Success toast: "Child account linked successfully!"
- Error handling: Invalid email, code expired, child already linked

ACCESSIBILITY:
- Keyboard navigation
- Focus management in modal
- Screen reader announcements for status changes
- Proper button labels

DESIGN:
- Card-based layout for linked children
- Soft shadows
- Green success indicators
- Blue primary actions
- Responsive grid (1 column mobile, 2 columns tablet, 3 columns desktop)
```

#### Flow 2.5: Password Reset Flow

**v0 Prompt:**
```
Create a complete password reset flow (3 screens) for "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui.

SCREEN 1: Request Reset
LAYOUT:
- Centered card on gradient background
- Max-width 400px
- Logo at top

COMPONENTS:
- Heading: "Forgot Password?"
- Subheading: "No worries, we'll send you reset instructions"
- Email input (with envelope icon)
- Submit button: "Send Reset Link"
- Back to login link

INTERACTIONS:
- Email validation
- Success state: Show confirmation message with email icon
- Error: Display error below form

---

SCREEN 2: Check Your Email
LAYOUT:
- Centered card
- Max-width 450px

COMPONENTS:
- Large email icon (blue, animated check)
- Heading: "Check Your Email"
- Message: "We sent a password reset link to [email]"
- Instructions: "Click the link in the email to reset your password"
- Resend link: "Didn't receive the email? Resend"
- Back to login link

---

SCREEN 3: Reset Password
LAYOUT:
- Centered card
- Max-width 400px

COMPONENTS:
- Heading: "Create New Password"
- Subheading: "Your new password must be different from previous passwords"
- New Password input (with show/hide toggle)
- Password strength indicator (weak/medium/strong with color-coded bar)
- Confirm Password input
- Requirements checklist:
  ✓ At least 8 characters
  ✓ Contains uppercase letter
  ✓ Contains lowercase letter
  ✓ Contains number
  ✓ Contains special character
- Submit button: "Reset Password"

INTERACTIONS:
- Real-time password strength calculation
- Checkmarks turn green as requirements met
- Passwords must match
- Success: Redirect to login with success toast
- Token expired: Show error and redirect to request reset

ACCESSIBILITY:
- Keyboard navigation
- Focus management
- ARIA live regions for status updates
- Password strength announced to screen readers

DESIGN:
- Consistent styling across all 3 screens
- Smooth transitions between states
- Success states use green
- Error states use red
- Loading states show spinner
```

---

### Epic 3: Course Content Management & Catalog

#### Flow 3.1: Public Course Catalog (SSR)

**v0 Prompt:**
```
Create a responsive course catalog landing page for "AI Made for All" using Next.js with Server-Side Rendering, React, Tailwind CSS, and shadcn/ui.

LAYOUT:
- Hero section with gradient background
- Filter sidebar (desktop) or collapsible filter (mobile)
- Course grid layout
- Pagination at bottom

HERO SECTION:
- Background: Gradient from blue (#3B82F6) to green (#10B981)
- Centered content:
  - Heading: "Discover AI Learning Paths"
  - Subheading: "Age-appropriate courses for students, teachers, parents, and professionals"
  - Search bar (prominent, white background, with search icon)

FILTER SIDEBAR (Desktop: left side, sticky):
Components:
1. Role Filter:
   - Checkboxes: Student, Teacher, Parent, Professional
2. Dreyfus Stage Filter:
   - Checkboxes: Beginner, Intermediate, Competent
3. Age Group Filter (for students):
   - Checkboxes: 10-13, 14-17, 18-22
4. Region Filter:
   - Checkboxes: UAE, India, Global
5. Clear Filters button

COURSE GRID:
- 3 columns desktop, 2 columns tablet, 1 column mobile
- Each course card:

  Card Structure:
  - Course thumbnail image (16:9 aspect ratio)
  - Badge overlay: Dreyfus stage (colored badge in top-right)
  - Card body:
    - Course title (bold, 1-2 lines, truncate)
    - Brief description (2-3 lines, text-gray-600)
    - Metadata row:
      - Age group icon + text
      - Duration icon + text (e.g., "8 hours")
      - Difficulty badge (Beginner/Intermediate/Competent)
    - Progress bar (if enrolled and logged in)
    - CTA button:
      - Not enrolled: "Preview Course" (outline)
      - Enrolled: "Continue Learning" (primary blue)
      - Completed: "Review Course" (green)

  Hover Effect:
  - Card lifts up (transform translateY -4px)
  - Shadow increases
  - Smooth transition (200ms)

PAGINATION:
- Page numbers
- Previous/Next buttons
- Show "X-Y of Z courses"

INTERACTIONS:
- Filter changes update URL params and trigger SSR re-fetch
- Search triggers debounced search (500ms)
- Course card click navigates to course detail page
- Responsive: Filters become a sliding drawer on mobile

ACCESSIBILITY:
- Keyboard navigation through cards
- Focus indicators
- ARIA labels for icons
- Alt text for course images

DESIGN:
- Clean, modern card design
- Ample white space
- Consistent spacing (gap-6)
- Rounded corners (rounded-lg)
- Soft shadows
```

#### Flow 3.2: Course Detail & Preview Page

**v0 Prompt:**
```
Create a comprehensive course detail page with preview functionality for "AI Made for All" using Next.js (SSR), React, Tailwind CSS, and shadcn/ui.

LAYOUT:
- Hero section with course banner
- Sticky navigation tabs
- Main content area with sidebar

HERO SECTION:
- Full-width background: Course banner image with dark overlay gradient
- Content (centered, max-width 1200px):
  - Breadcrumb: Home > Courses > [Course Title]
  - Course title (large, white text, bold)
  - Course tagline/description (white text, lighter)
  - Metadata badges:
    - Dreyfus Stage badge (colored)
    - Age Group badge
    - Duration badge
    - Region badge (UAE/India/Global)
  - Enrollment CTA:
    - Not enrolled: "Enroll Now" (large primary button) + "Preview Free Module" (outline button)
    - Enrolled: "Continue Learning" (primary) + Progress percentage
    - Completed: "Review Course" (green) + "Download Certificate" (outline)

STICKY TAB NAVIGATION:
- Tabs: Overview | Curriculum | Instructor | Reviews | FAQs
- Sticky on scroll (below header)
- Active tab indicator (border-bottom blue)

MAIN CONTENT AREA (Left side, 2/3 width):

1. Overview Tab:
   - What You'll Learn section:
     - List with checkmark icons
     - Key learning objectives (6-8 bullet points)
   - Course Description:
     - Rich text content
     - Expandable "Read more" if too long
   - Prerequisites:
     - List of required knowledge
     - Links to prerequisite courses (if any)
   - Age-Appropriate Content Notice:
     - Info box explaining content is tailored for age group

2. Curriculum Tab:
   - Accordion list of modules
   - Each module shows:
     - Module title
     - Duration
     - Number of lessons
     - Lock icon (if not accessible yet)
     - Preview badge (for free preview modules)
   - Expand module to see:
     - List of lessons with duration
     - Lesson type icons (video, text, quiz)
     - "Preview" button for free lessons

3. Instructor Tab:
   - Instructor photo (circular)
   - Instructor name and title
   - Bio
   - Credentials
   - Other courses by instructor

4. Reviews Tab:
   - Overall rating (large stars + average)
   - Filter: All, 5 stars, 4 stars, etc.
   - Review list:
     - User avatar, name, date
     - Star rating
     - Review text
     - Helpful votes

5. FAQs Tab:
   - Accordion list of common questions
   - Each item expands to show answer

SIDEBAR (Right side, 1/3 width, sticky):
- Course preview card (white background, border, shadow):
  - Course thumbnail
  - Price (if applicable) or "Free"
  - Enrollment button (large, full-width)
  - "This course includes:" list
    - X hours of video
    - X modules
    - Certificate of completion
    - Lifetime access
  - Share buttons (social media icons)

PREVIEW MODAL (triggered by "Preview Free Module"):
- Full-screen modal
- Video player or lesson content
- Close button (X in top-right)
- "Enroll to Continue" CTA at bottom

INTERACTIONS:
- Enroll button: If not logged in, redirect to login/signup
- Preview module: Opens modal with lesson content
- Module accordion: Expand/collapse with smooth animation
- Tab navigation: Smooth scroll to section
- Share: Copy link to clipboard or open social share

ACCESSIBILITY:
- Keyboard navigation
- Focus management in modals
- ARIA labels
- Video player captions

DESIGN:
- Hero section creates visual impact
- Clean, organized content sections
- Consistent spacing
- Responsive design
- Sticky sidebar doesn't overlap footer
```

#### Flow 3.3: Admin Course Creation Interface

**v0 Prompt:**
```
Create a comprehensive admin course creation interface for "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui.

LAYOUT:
- Admin dashboard layout with sidebar navigation
- Multi-step form wizard
- Progress indicator at top
- Save draft & publish buttons in sticky header

PROGRESS INDICATOR:
- Horizontal step progress bar
- Steps: 1. Basic Info | 2. Curriculum | 3. Content | 4. Settings | 5. Review & Publish
- Completed steps: green checkmark
- Current step: blue circle
- Future steps: gray circle
- Click to navigate between steps

STEP 1: BASIC INFORMATION
Form Fields:
1. Course Title (text input, required)
2. Course Tagline (text input, 1 line)
3. Course Description (rich text editor - markdown supported)
4. Course Thumbnail:
   - Drag & drop upload area
   - Image preview
   - Recommended size: 1200x675px (16:9)
   - File type: JPG, PNG, WebP
5. Course Banner (optional):
   - Similar upload component
   - Recommended size: 1920x480px
6. Metadata:
   - Dreyfus Stage: Dropdown (Beginner, Intermediate, Competent)
   - Age Group: Checkboxes (10-13, 14-17, 18-22, 22+)
   - Region: Checkboxes (UAE, India, Global)
   - Duration: Number input + unit dropdown (hours/weeks)
   - Language: Dropdown (English, Arabic, Hindi)

Buttons:
- "Save Draft" (outline, left)
- "Next: Curriculum" (primary, right)

STEP 2: CURRICULUM BUILDER
Components:
1. Module List:
   - Drag-and-drop reorderable list
   - Each module card shows:
     - Module number (auto-generated)
     - Module title (editable inline)
     - Module description (expandable)
     - Number of lessons
     - Estimated duration
     - Edit, Delete, Duplicate icons

2. Add Module Button:
   - "+ Add Module" (primary, dashed border)
   - Opens module creation form:
     - Module title
     - Module description
     - Learning objectives (multi-input)

3. Module Detail Editor (expand module):
   - Lesson list (drag-and-drop reorderable)
   - Each lesson shows:
     - Lesson title
     - Lesson type: Video, Text, Interactive, Quiz
     - Duration
     - Edit, Delete icons
   - "+ Add Lesson" button

Buttons:
- "Back" (outline, left)
- "Save Draft" (outline, center)
- "Next: Content" (primary, right)

STEP 3: CONTENT UPLOAD
For each lesson (nested view):
1. Lesson Title & Type selector
2. Content upload based on type:

   Video Lesson:
   - Video file upload (drag & drop, up to 500MB)
   - Video thumbnail upload
   - Video duration (auto-detected or manual)
   - Transcript upload (VTT file for captions)
   - Description (rich text)

   Text Lesson:
   - Rich text editor (markdown)
   - Image uploads (inline)
   - Code blocks support
   - Callout boxes (info, warning, tip)

   Quiz Lesson:
   - Quiz builder interface:
     - Add question button
     - Question types: MCQ, Multiple Answer, Short Answer
     - For each question:
       - Question text
       - Answer options (for MCQ)
       - Correct answer(s)
       - Explanation (shown after answer)
     - Drag to reorder questions

3. Content Preview:
   - "Preview" button to see student view
   - Opens in modal or new tab

Buttons:
- "Back" (outline)
- "Save Draft" (outline)
- "Next: Settings" (primary)

STEP 4: COURSE SETTINGS
Form Fields:
1. Prerequisites:
   - Select courses from dropdown (multi-select)
   - "No prerequisites" checkbox
2. Enrollment Settings:
   - Enrollment open/closed toggle
   - Max students (number input, optional)
   - Self-enrollment allowed (toggle)
3. Dreyfus Progression:
   - Required completion percentage to progress: Slider (0-100%)
   - Assessment passing score: Slider (0-100%)
4. Regional Content:
   - Regional examples toggle (UAE, India)
   - Cultural context notes (textarea)
5. Access Settings:
   - Lifetime access (toggle)
   - Course expiry: Number input + unit (days/months)

Buttons:
- "Back" (outline)
- "Save Draft" (outline)
- "Next: Review" (primary)

STEP 5: REVIEW & PUBLISH
Layout:
- Summary view of all course details
- Sections: Basic Info, Curriculum, Content, Settings
- Each section expandable to edit
- Checklist of required items:
  ✓ Course title
  ✓ Course description
  ✓ Thumbnail uploaded
  ✓ At least 1 module created
  ✓ At least 1 lesson uploaded
  ✓ Dreyfus stage selected
  ✓ Age group selected

Publish Options:
- Publish Status: Draft, Published, Archived (dropdown)
- Visibility: Public, Unlisted, Private (radio buttons)
- Publish immediately or schedule (date-time picker)

Buttons:
- "Back" (outline, left)
- "Save as Draft" (outline, center-left)
- "Publish Course" (primary green, right) - only enabled if all checklist items complete

INTERACTIONS:
- Auto-save draft every 30 seconds
- Show "Draft saved" toast
- Validation errors prevent progression to next step
- Discard changes confirmation modal
- Image upload: Drag & drop or click to browse
- Rich text editor: Markdown toolbar
- Quiz builder: Add/remove questions dynamically

ACCESSIBILITY:
- Keyboard navigation through form
- Focus management
- Error messages announced
- Form labels properly associated

DESIGN:
- Clean, professional interface
- Ample white space
- Clear section headings
- Visual hierarchy
- Responsive (usable on tablets)
- Sticky header with save/publish buttons
- Progress indicator always visible
```

---

### Epic 4: Learning Module Delivery & Navigation

#### Flow 4.1: Module Content Viewer (Student Experience)

**v0 Prompt:**
```
Create an immersive module content viewer for students in "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui.

LAYOUT:
- Full-height layout (no wasted space)
- Left sidebar: Module navigation (collapsible on mobile)
- Main content area: Lesson content
- Right sidebar: Notes & resources (optional, toggleable)
- Bottom progress bar (sticky)

LEFT SIDEBAR (25% width, collapsible):
Components:
1. Course Title & Back Button:
   - Course name (truncated)
   - "← Back to Dashboard" link
2. Module List (accordion):
   - Each module shows:
     - Module number + title
     - Progress circle (percentage complete)
     - Expand/collapse icon
   - Expanded module shows lesson list:
     - Lesson number + title
     - Lesson type icon (video, text, quiz)
     - Completion checkmark (if completed)
     - Current lesson highlighted (blue background)
     - Locked lessons (lock icon, grayed out)
3. Progress Summary:
   - Overall course progress (circular progress)
   - "X of Y lessons complete"

MAIN CONTENT AREA (50% width, or 75% if right sidebar hidden):
Lesson Header:
- Lesson title (large, bold)
- Lesson type badge
- Estimated time (clock icon + minutes)

Content Types:

1. VIDEO LESSON:
   - Video player (custom or embedded)
   - Player controls: play/pause, timeline, volume, captions toggle, playback speed, fullscreen
   - Progress tracking (saves position every 5 seconds)
   - Captions displayed below video (if enabled)
   - Transcript tab below player (expandable)

2. TEXT LESSON:
   - Rich formatted content
   - Headings, paragraphs, lists
   - Inline images (with captions)
   - Code blocks (syntax highlighted)
   - Callout boxes (info, tip, warning - color-coded)
   - Reading progress indicator (as user scrolls)
   - Dyslexia-friendly mode toggle (changes to Atkinson Hyperlegible font, increases spacing)

3. INTERACTIVE LESSON:
   - Embedded interactive elements
   - Labs or simulations
   - Instructions at top
   - Interactive area in iframe or component

Lesson Footer:
- "Mark as Complete" button (checkbox + text)
- Navigation:
   - "← Previous Lesson" (outline button)
   - "Next Lesson →" (primary button)
- Auto-advance option: "Auto-play next lesson" toggle

RIGHT SIDEBAR (25% width, toggleable):
Tabs:
1. Notes Tab:
   - Student's personal notes
   - Rich text editor (simple)
   - Auto-save
   - Notes linked to lesson
2. Resources Tab:
   - Downloadable files
   - External links
   - Supplementary materials
3. Q&A Tab:
   - Quick access to lesson-specific Q&A
   - "Ask a Question" button
   - Recent questions preview

BOTTOM PROGRESS BAR (sticky):
- Thin progress bar showing course completion
- Current lesson indicator (dot on bar)
- Auto-fills as lessons completed
- Color: gradient blue to green

INTERACTIONS:
- Video progress saves automatically every 5 seconds
- Text lesson progress tracks scroll position
- "Mark as Complete" enables next lesson (if sequential)
- Clicking locked lesson shows tooltip: "Complete previous lessons first"
- Sidebar collapse: Hamburger menu icon
- Right sidebar toggle: "Notes" icon button
- Keyboard shortcuts:
  - Space: Play/pause video
  - ← →: Previous/next lesson
  - M: Toggle notes

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support
- Video captions required
- Focus indicators
- Skip to content link
- ARIA labels

RESPONSIVE:
- Mobile: Collapsible navigation, full-width content
- Tablet: Sidebar as drawer
- Desktop: Full sidebar layout

DESIGN:
- Clean, distraction-free reading experience
- Ample white space
- Age-appropriate font sizes
- Smooth animations
- Loading states for content
- Auto-save indicator (small icon in corner)
```

#### Flow 4.2: "Continue Learning" Dashboard Widget

**v0 Prompt:**
```
Create a "Continue Learning" dashboard widget for student/professional dashboards in "AI Made for All" using React, Tailwind CSS, and shadcn/ui.

WIDGET STRUCTURE:
- Prominent card on dashboard (hero position, top of page)
- Full-width or 2/3 width (responsive)
- Gradient background (soft blue to green)
- White text for contrast

CONTENT:
1. Header:
   - Small label: "Continue Learning" (uppercase, lighter opacity)
   - Course thumbnail (small, rounded corners, left side)

2. Main Content:
   - Course title (large, bold)
   - Current module title
   - Current lesson title
   - Progress indicator:
     - Linear progress bar (white background with opacity)
     - Percentage text: "X% complete"
   - Time estimate: "~Y minutes left in this lesson"

3. CTA Button:
   - Large button: "Continue" or "Resume Learning"
   - Icon: Play icon or right arrow
   - Hover effect: Slight scale up + shadow increase

4. Quick Stats (below main card or in separate row):
   - Mini stat cards (3 across):
     - Lessons completed today (number + icon)
     - Current streak (days + fire icon)
     - Total time this week (hours + clock icon)

INTERACTIONS:
- Click anywhere on card: Navigate to current lesson in module viewer
- Hover: Card lifts slightly (transform translateY -2px)
- Loading state: Skeleton loader with shimmer effect
- If no active course: Show "Browse Courses" CTA instead

STATES:
1. Active Learning:
   - Shows current course and lesson
   - "Continue" button

2. Just Completed Lesson:
   - Confetti animation (subtle)
   - "Great job! Start next lesson" button
   - Checkmark icon

3. Course Completed:
   - Green success background
   - "Course Complete! View Certificate" button
   - Trophy icon

4. No Active Course:
   - "Start your AI journey today"
   - "Browse Courses" button
   - Illustration or icon

ACCESSIBILITY:
- Keyboard accessible (tab to button)
- ARIA labels
- Focus indicators
- Screen reader friendly

DESIGN:
- Eye-catching gradient background
- High contrast text
- Large, tappable CTA
- Smooth transitions
- Responsive: Stacks vertically on mobile
```

---

### Epic 5: Assessment System & Grading

#### Flow 5.1: Multiple-Choice Question (MCQ) Assessment Interface

**v0 Prompt:**
```
Create an MCQ assessment interface for "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui.

LAYOUT:
- Centered assessment container (max-width 800px)
- Clean, focused design (minimize distractions)
- Progress indicator at top
- Question area in center
- Navigation at bottom

TOP SECTION:
- Assessment title (bold, large)
- Progress indicator:
  - "Question X of Y"
  - Linear progress bar (blue, fills left to right)
  - Timer (if timed assessment): Clock icon + countdown
- Exit button (top-right, requires confirmation)

QUESTION AREA:
Components:
1. Question Number & Type Badge:
   - "Question X" (large number)
   - Badge: "Multiple Choice" (light blue background)

2. Question Text:
   - Clear, readable font (18px)
   - May include:
     - Rich text formatting
     - Images (if applicable)
     - Code blocks (if technical question)

3. Answer Options:
   - Radio button list (for single answer)
   - Checkbox list (for multiple answers)
   - Each option:
     - Letter label (A, B, C, D)
     - Option text (left-aligned)
     - Selectable card with border
     - Hover effect: Border color changes to blue
     - Selected state: Blue border, blue background (light), checkmark icon
     - Disabled state (after submission): Can't change selection

4. Answer State Indicators (after submission):
   - Correct answer: Green border, green background (light), checkmark icon
   - Incorrect answer: Red border, red background (light), X icon
   - Explanation box (if provided):
     - Light background (yellow tint)
     - Icon: Lightbulb
     - Text: Explanation of correct answer

BOTTOM NAVIGATION:
Buttons:
- "← Previous" (outline, left) - only if questions can be reviewed
- "Save & Next →" (primary blue, right)
- Last question: "Submit Assessment" (green, requires confirmation)

Optional Features:
- "Flag for Review" (star icon, toggleable)
- "Clear Selection" (if answer selected)

AUTOSAVE INDICATOR:
- Small text in corner: "Auto-saved" with checkmark icon
- Saves selection automatically every 2 seconds

SUBMISSION CONFIRMATION MODAL:
- Overlay with centered dialog
- Heading: "Ready to Submit?"
- Summary:
  - Total questions: X
  - Answered: Y
  - Unanswered: Z (highlighted if > 0)
  - Flagged for review: N
- Buttons:
  - "Review Answers" (outline)
  - "Submit Assessment" (primary green)

RESULTS PAGE (after submission):
Layout:
- Centered card
- Large score display:
  - Circular progress ring (percentage)
  - Score: "X/Y correct"
- Pass/Fail indicator:
  - Pass: Green checkmark + "You passed!"
  - Fail: Yellow warning + "Keep learning, you've got this!"
- Section breakdown (if multi-topic):
  - Topic name + score per topic
- Buttons:
  - "Review Answers" (see correct/incorrect)
  - "Retake Assessment" (if allowed)
  - "Continue Learning" (back to course)

REVIEW MODE (after submission):
- Same layout as assessment
- All questions shown
- Can't change answers
- Shows correct/incorrect indicators
- Shows explanations
- Navigation: "← Previous Question" and "Next Question →"

INTERACTIONS:
- Select answer: Click anywhere on option card
- Auto-save: Saves answer immediately
- Submit: Shows confirmation modal
- Results: Immediate feedback for auto-graded questions
- Keyboard shortcuts:
  - A, B, C, D: Select answer
  - Enter: Next question
  - Esc: Exit (with confirmation)

ACCESSIBILITY:
- Keyboard navigation (tab through options, space to select)
- Screen reader support
- Focus indicators
- ARIA labels
- High contrast mode support

DESIGN:
- Clean, minimal design
- Ample white space
- Clear visual hierarchy
- Option cards have clear selected state
- Correct/incorrect use color + icons (not color alone)
- Smooth transitions
- Loading states for submission

RESPONSIVE:
- Mobile: Full-width cards, stack buttons vertically
- Tablet: Comfortable spacing
- Desktop: Centered container with max-width
```

#### Flow 5.2: Short-Answer Text Assessment with Autosave

**v0 Prompt:**
```
Create a short-answer text assessment interface for "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui.

LAYOUT:
- Similar structure to MCQ assessment
- Progress indicator at top
- Question area in center
- Text input area (larger)
- Navigation at bottom

TOP SECTION:
- Assessment title
- Progress: "Question X of Y"
- Timer (if applicable)
- Auto-save status indicator (persistent)

QUESTION AREA:
1. Question Number & Type:
   - "Question X"
   - Badge: "Short Answer" (green background)

2. Question Text:
   - Clear, readable font
   - May include context, scenarios, or prompts
   - Code snippets (if applicable)
   - Images or diagrams

3. Answer Guidelines:
   - Expected length: "2-3 sentences" or "100-200 words"
   - Grading criteria (if provided):
     - Checklist or bullet points
     - e.g., "Include: definition, example, practical application"

4. Text Input Area:
   - Large textarea (min-height: 200px, auto-expanding)
   - Placeholder: "Type your answer here..."
   - Character/word counter (bottom-right of textarea)
   - Formatting toolbar (optional, for rich text):
     - Bold, Italic, Underline
     - Bullet list, Numbered list
     - Code block
   - Real-time character count: "X / max Y characters"

AUTOSAVE FEATURE:
- Auto-saves every 5 seconds while typing (debounced)
- Visual indicator:
  - "Saving..." (spinner icon)
  - "Saved" (green checkmark icon)
  - "Save failed - Retrying..." (red warning icon)
- Last saved timestamp: "Last saved: 2 minutes ago"

BOTTOM NAVIGATION:
Buttons:
- "← Previous" (outline)
- "Clear Answer" (outline, red text)
- "Save & Next →" (primary blue)
- Last question: "Submit Assessment" (green)

SUBMISSION FLOW:
1. Click Submit:
   - Confirmation modal:
     - "Submit for Grading?"
     - Warning: "Unanswered questions: X" (if any)
     - "You cannot edit answers after submission"
     - Buttons: "Review" | "Submit"

2. After Submission:
   - Confirmation page:
     - Large checkmark icon (green)
     - "Assessment Submitted Successfully!"
     - Message: "Your answers have been submitted for review. You'll be notified when grading is complete."
     - Estimated review time: "~2-3 business days"
   - Button: "Return to Course"

TEACHER REVIEW INDICATOR (for student):
- Pending review status:
  - Badge: "Pending Review" (yellow)
  - Icon: Clock
- Graded status:
  - Badge: "Graded" (green)
  - Score display
  - Link: "View Feedback"

FEEDBACK VIEW (after grading):
Layout:
- Question text (top)
- Student's answer (in gray box, read-only)
- Score: "X / Y points"
- Teacher feedback:
  - Rich text content
  - May include:
    - Comments
    - Suggested improvements
    - Example answers
- Overall grade for assessment

INTERACTIONS:
- Typing triggers autosave (debounced 5 seconds)
- Manual save button (if needed)
- Clear answer: Confirmation required
- Submit: Confirmation modal
- Keyboard shortcut: Ctrl+S to manually save

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support for autosave status
- Focus management
- ARIA labels
- Clear error messages

DESIGN:
- Clean, distraction-free writing environment
- Ample space for textarea
- Clear autosave indicators
- Soft colors for status messages
- High contrast for readability

RESPONSIVE:
- Mobile: Full-width textarea, vertical button stack
- Tablet: Comfortable text input area
- Desktop: Centered container, max-width 900px
```

#### Flow 5.3: Teacher Grading Queue & Review Interface

**v0 Prompt:**
```
Create a teacher grading queue and review interface for "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui.

LAYOUT:
- Teacher dashboard layout with sidebar
- Main area: Grading queue list + detail view (side-by-side or separate pages)
- Filters and search at top
- Bulk actions available

GRADING QUEUE PAGE:
Top Section:
- Page title: "Grading Queue"
- Filters:
  - Course dropdown (multi-select)
  - Status: All, Pending, Graded, Needs Revision
  - Date range picker
  - Student name search
- Stats cards (summary):
  - Pending submissions: X
  - Graded this week: Y
  - Average grading time: Z minutes

Submissions List:
- Table or card view (toggle)
- Each entry shows:
  - Student name & avatar
  - Assessment name
  - Course name
  - Submission date (relative time: "2 hours ago")
  - Status badge: Pending (yellow), Graded (green), Needs Revision (orange)
  - Priority indicator (if overdue or flagged)
  - "Review" button

Table Columns:
- Checkbox (for bulk actions)
- Student
- Assessment
- Course
- Submitted
- Status
- Actions (Review button)

Bulk Actions (if checkboxes selected):
- "Mark as Reviewed" (for quick approvals)
- "Send Reminder" (if overdue)
- "Export" (download submissions)

GRADING DETAIL VIEW (opens in side panel or separate page):
Layout:
- Student info header
- Assessment details
- Student's submission
- Grading form
- Submit feedback section

Student Info Header:
- Student avatar + name
- Assessment title
- Course name
- Submission timestamp
- Attempt number (if multiple attempts allowed)

Assessment Details:
- Question text
- Grading rubric (if provided):
  - Criteria list
  - Points per criterion
- Maximum points

Student's Submission:
- Display answer in read-only format
- If file upload: Download link + preview (if PDF/image)
- If text: Formatted text in bordered box
- Word/character count

Grading Form:
Components:
1. Score Input:
   - Number input: "__ / [max points]"
   - Quick score buttons (if applicable): 0%, 50%, 75%, 100%

2. Rubric Scoring (if rubric exists):
   - For each criterion:
     - Criterion name
     - Points slider or input (0 to max)
     - Quick comment (optional)
   - Total auto-calculated

3. Feedback Textarea:
   - Rich text editor
   - Formatting options: bold, italic, lists
   - Can include:
     - General comments
     - Specific feedback
     - Suggestions for improvement
     - Example answers
   - Character counter

4. Status Selection:
   - Radio buttons:
     - "Approve" (default)
     - "Needs Revision" (student can resubmit)
     - "Pending" (save but don't notify)

5. Attachments (optional):
   - Upload files (e.g., annotated submissions)
   - Link to resources

Buttons:
- "Save Draft" (outline) - saves without notifying student
- "Submit Feedback" (primary green) - finalizes grade and notifies student
- "Cancel" (outline, red text)
- "← Previous Submission" | "Next Submission →" (navigate queue)

CONFIRMATION MODAL (on Submit Feedback):
- "Finalize Grade?"
- Summary:
  - Score: X / Y
  - Status: Approved/Needs Revision
  - Feedback: (preview)
- Warning: "Student will be notified"
- Buttons: "Cancel" | "Confirm & Send"

BULK GRADING MODE (for simple assessments):
- Side-by-side view:
  - Left: List of submissions
  - Right: Quick grading form (simplified)
- Keyboard shortcuts:
  - Numbers 1-5: Quick score
  - Enter: Submit and move to next
  - Tab: Navigate fields

INTERACTIONS:
- Click review: Opens detail view
- Score updates auto-calculate total
- Rubric scoring helps consistency
- Submit feedback: Sends notification to student
- Navigate queue: Keyboard shortcuts
- Save draft: Auto-save every 30 seconds

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support
- Focus management
- ARIA labels

DESIGN:
- Efficient, productivity-focused layout
- Clear visual hierarchy
- Color-coded status badges
- Quick actions accessible
- Minimal clicks to grade
- Responsive: Usable on tablets

RESPONSIVE:
- Desktop: Side-by-side or tabbed layout
- Tablet: Stack vertically
- Mobile: Simplified list view
```

---

### Epic 6: Dreyfus Progression & Certificate System

#### Flow 6.1: Dreyfus Progression Tracker & Dashboard Visualization

**v0 Prompt:**
```
Create a Dreyfus progression tracker and dashboard visualization for "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui.

LAYOUT:
- Prominent widget on student/professional dashboard
- Hero position or top section
- Visually engaging, celebratory design

PROGRESSION VISUALIZER:
Main Component:
1. Stage Progression Path:
   - Horizontal progress path (desktop) or vertical (mobile)
   - 5 stages represented as nodes:
     - Beginner (Node 1)
     - Advanced Beginner (Node 2)
     - Competent (Node 3)
     - Proficient (Node 4)
     - Expert (Node 5)
   - Visual design:
     - Completed stages: Solid green circles with checkmarks
     - Current stage: Large blue circle with glow effect
     - Future stages: Gray outlined circles
     - Connecting lines between nodes (filled for completed, dashed for future)

2. Current Stage Card:
   - Large card highlighting current Dreyfus stage
   - Stage icon (custom for each stage)
   - Stage name (large, bold)
   - Stage description (1-2 sentences explaining what this stage means)
   - Progress to next stage:
     - Progress bar (percentage)
     - Text: "X% to [Next Stage]"
   - Requirements to advance:
     - Checklist:
       ✓ Complete 2 courses at current level
       ✓ Pass all assessments with 80%+
       ⏳ Submit 1 project (in progress)
     - Each item: checkmark (complete), clock (in progress), circle (not started)

3. Stats Summary (below main card):
   - 3 mini stat cards:
     - Courses Completed at Current Stage: X
     - Average Assessment Score: Y%
     - Days at Current Stage: Z

STAGE ADVANCEMENT MODAL (triggered when student advances):
- Full-screen overlay with confetti animation
- Centered card:
  - Large trophy or star icon (animated)
  - Congratulatory message: "Level Up!"
  - Old stage → New stage (with arrow)
  - New stage badge (large, animated entrance)
  - Message: "You've advanced to [New Stage]!"
  - What's unlocked:
    - New courses available
    - Advanced features
    - New challenges
  - CTA buttons:
    - "View New Courses" (primary)
    - "Continue Learning" (outline)

PROGRESSION HISTORY (collapsible section):
- Timeline of stage advancements:
  - Each entry:
    - Date
    - Stage reached
    - Badge earned
  - Visual timeline with connecting lines

INTERACTIONS:
- Hover over future stage: Shows tooltip with requirements
- Click on stage node: Expands details about that stage
- Stage advancement: Animated celebration (confetti, badge grows)
- Progress bar: Fills smoothly when updated

ACCESSIBILITY:
- Keyboard navigation
- Screen reader announces stage advancements
- Focus indicators
- ARIA labels

DESIGN:
- Inspiring, motivational design
- Use color gradients for stages:
  - Beginner: Light blue
  - Advanced Beginner: Blue
  - Competent: Blue-green
  - Proficient: Green
  - Expert: Gold
- Smooth animations (respects prefers-reduced-motion)
- Celebrate achievements visually

RESPONSIVE:
- Desktop: Horizontal progression path
- Mobile: Vertical progression path, cards stack
```

#### Flow 6.2: Certificate Generation & Display

**v0 Prompt:**
```
Create a certificate display and download interface for "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui. Also design the certificate itself for PDF generation.

CERTIFICATE DISPLAY PAGE:
Layout:
- Student dashboard or separate certificate page
- Breadcrumb: Dashboard > Certificates > [Certificate Name]

Certificate Preview:
- Large certificate preview (center of page)
- Certificate dimensions: A4 landscape ratio (16:9 for web display)
- Professional design with the following elements:

CERTIFICATE DESIGN (PDF Generation Template):
```
-----------------------------------------------------------------------------------
|                                                                                 |
|           [Platform Logo]                                                       |
|                                                                                 |
|                         CERTIFICATE OF COMPLETION                               |
|                                                                                 |
|                         This certifies that                                     |
|                                                                                 |
|                         [STUDENT NAME]                                          |
|                         ═══════════════════════                                 |
|                                                                                 |
|                  has successfully completed the course                          |
|                                                                                 |
|                   "[COURSE TITLE]"                                              |
|                                                                                 |
|             demonstrating proficiency at the [DREYFUS STAGE] level             |
|                                                                                 |
|                                                                                 |
|   Course Duration: [X hours]              Date Completed: [DD Month YYYY]      |
|   Assessment Score: [Y%]                  Certificate ID: AIFA-YYYY-XXXXXXXX    |
|                                                                                 |
|                                                                                 |
|   [QR Code]          [Signature]                        [Platform Seal]        |
|   Verify at:         [Instructor Name]                                         |
|   [URL]/verify       [Title]                                                   |
|                                                                                 |
-----------------------------------------------------------------------------------
```

Design Details:
- Border: Decorative border (blue and green accents)
- Background: Subtle watermark of platform logo (very light opacity)
- Fonts:
  - Title: Serif font (elegant)
  - Student name: Large, bold (primary focus)
  - Body text: Sans-serif (Inter)
- Colors:
  - Primary: Blue (#3B82F6)
  - Accent: Green (#10B981)
  - Gold foil effect for borders (optional)
- QR Code: Links to public verification page

CERTIFICATE DISPLAY PAGE (Web Interface):
Components:
1. Certificate Preview:
   - Display certificate as image/PDF preview
   - Zoom controls (+ / - buttons)
   - Rotate button (if needed)

2. Certificate Details (sidebar or below preview):
   - Student name
   - Course title
   - Completion date
   - Dreyfus stage achieved
   - Certificate ID
   - Verification link (clickable)

3. Actions:
   - "Download PDF" button (primary blue, large)
   - "Share Certificate" button (outline)
     - Share options dropdown:
       - LinkedIn (direct share)
       - Twitter
       - Facebook
       - Copy link to clipboard
   - "Print Certificate" button (outline)
   - "Email Certificate" button (outline) - sends PDF to student email

4. Verification Badge:
   - "Verified" badge (green checkmark)
   - Text: "This certificate is verifiable on the blockchain" (if applicable)
   - Link to public verification page

PUBLIC CERTIFICATE VERIFICATION PAGE:
Layout:
- Public page (no auth required)
- URL: platform.com/verify/[certificate-id]

Components:
- Certificate ID input (or from URL)
- "Verify Certificate" button
- Results:
  - If valid:
    - Green checkmark icon
    - "This certificate is valid"
    - Certificate details:
      - Student name
      - Course title
      - Completion date
      - Dreyfus stage
      - Issued by: AI Made for All
    - Certificate preview (small)
  - If invalid:
    - Red X icon
    - "Certificate not found or invalid"
    - Suggestions: Check certificate ID, contact support

CERTIFICATE GALLERY (Student Dashboard):
Layout:
- Grid of earned certificates
- Each certificate card:
  - Certificate thumbnail (small preview)
  - Course title
  - Completion date
  - Dreyfus stage badge
  - "View" button
  - "Download" icon

Interactions:
- Click card: Opens certificate detail page
- Download icon: Directly downloads PDF
- Hover: Card lifts, shows quick actions

INTERACTIONS:
- Download PDF: Generates and downloads certificate PDF
- Share: Opens share modal with social media options
- LinkedIn share: Auto-populates post with certificate image and text
- Copy link: Copies verification URL to clipboard (toast confirmation)
- Print: Opens browser print dialog with print-optimized view

CELEBRATION MOMENT (when certificate earned):
- Modal or full-page overlay:
  - Confetti animation
  - Large trophy icon
  - Message: "Congratulations! You've earned a certificate!"
  - Certificate preview (animated entrance)
  - Buttons:
    - "Download Certificate" (primary)
    - "Share Achievement" (outline)
    - "Continue Learning" (link)

PARENT/PROFESSIONAL VIEW:
- Parents can view child's certificates in parent dashboard
- Professionals see certificates in their portfolio section
- Same download and share functionality

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support
- Alt text for certificate images
- Focus indicators
- High contrast certificate design

DESIGN:
- Professional, credible certificate design
- Platform branding consistent
- Clean, elegant typography
- Printable and digital-friendly
- Responsive preview (scales to fit screen)

RESPONSIVE:
- Desktop: Side-by-side preview and details
- Mobile: Stack vertically, full-width preview
```

---

### Epic 7: Course-Level Q&A & Peer Learning

#### Flow 7.1: Q&A Post Question Interface

**v0 Prompt:**
```
Create a Q&A post question interface for "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui.

LAYOUT:
- Modal or dedicated page
- Clean, focused interface
- Guidelines visible

POST QUESTION MODAL/PAGE:
Header:
- Title: "Ask a Question"
- Subtitle: "Get help from peers and instructors"

Form Components:
1. Context Selection:
   - Course (auto-filled if from course page)
   - Module dropdown (optional)
   - Lesson dropdown (optional)
   - This helps categorize the question

2. Question Title:
   - Text input
   - Placeholder: "What's your question? Be specific."
   - Character limit: 150 characters
   - Helper text: "Write a clear, concise title"

3. Question Details:
   - Rich text editor (textarea with markdown support)
   - Formatting options: bold, italic, code block, lists
   - Placeholder: "Provide details to help others understand your question..."
   - Minimum length: 50 characters
   - Character counter

4. Add Resources (optional):
   - Upload images (screenshots, diagrams)
   - Add code snippets (code block)
   - Link to external resources

5. Tags:
   - Multi-select or autocomplete input
   - Suggested tags based on course/module
   - Examples: "neural-networks", "beginner", "project-help"
   - Max 5 tags

6. Guidelines (sidebar or collapsible):
   - Tips for asking good questions:
     ✓ Be specific and clear
     ✓ Include context (what you've tried)
     ✓ Use proper formatting for code
     ✓ Be respectful and kind
   - Community guidelines link

Buttons:
- "Cancel" (outline)
- "Post Question" (primary blue, disabled until form valid)

CONTENT MODERATION WARNING:
- Info box (light blue background):
  - Icon: Info circle
  - Text: "Your question will be reviewed by moderators before being published. This helps keep our community safe and helpful."

INTERACTIONS:
- Auto-save draft every 30 seconds
- Character counters update in real-time
- Tag suggestions appear as user types
- Image upload: Drag & drop or click to browse
- Preview button: Shows how question will look
- Submit: Shows loading state, then success message

SUCCESS STATE:
- Modal/page replaces with success message:
  - Green checkmark icon
  - "Question Posted!"
  - Message: "Your question is being reviewed and will be published shortly. We'll notify you when someone answers."
  - Buttons:
    - "View All Questions" (primary)
    - "Ask Another Question" (outline)

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support
- Form validation announcements
- Focus management
- ARIA labels

DESIGN:
- Clean, distraction-free interface
- Clear visual hierarchy
- Helpful hints and tooltips
- Responsive form layout

RESPONSIVE:
- Mobile: Full-screen modal, vertical layout
- Desktop: Centered modal or side panel
```

#### Flow 7.2: Q&A Search & Browse Interface

**v0 Prompt:**
```
Create a Q&A search and browse interface for "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui.

LAYOUT:
- Course page or dedicated Q&A section
- Search & filters at top
- Question list below
- Sidebar with quick links (optional)

HEADER SECTION:
1. Page Title: "Community Q&A"
2. Search Bar:
   - Large, prominent search input
   - Placeholder: "Search for questions..."
   - Search icon
   - Debounced search (300ms)
   - Shows search results as you type (dropdown)

3. "Ask Question" Button:
   - Primary blue, large
   - Icon: Plus icon
   - Sticky on scroll

FILTERS & SORTING:
Row of filter controls:
1. Course Filter (if viewing all Q&A):
   - Dropdown: All Courses, [Course 1], [Course 2]...
2. Status Filter:
   - Tabs or buttons: All, Unanswered, Answered, Solved
3. Sort By:
   - Dropdown: Recent, Most Upvoted, Most Replied
4. Tags Filter:
   - Multi-select dropdown with popular tags

QUESTION LIST:
Layout: List or card view (toggle)

Each Question Card:
Structure:
- Left side (narrow): Vote count & status
- Main content area: Question details
- Right side (narrow): Metadata

Left Side:
- Upvote count (large number)
- Upvote button (arrow up icon)
- Status badge:
  - Unanswered (gray)
  - Answered (blue)
  - Solved (green checkmark)

Main Content:
- Question title (large, bold, clickable link)
- Question excerpt (2-3 lines, gray text)
- Tags (small colored badges)
- Posted by: User avatar + name + timestamp ("2 hours ago")

Right Side:
- Reply count (icon + number)
- View count (icon + number)
- Last activity (relative time)

Hover State:
- Card lifts slightly
- Background lightens
- Shadow increases

Empty State (no questions):
- Illustration or icon
- Message: "No questions yet. Be the first to ask!"
- "Ask Question" button

SEARCH RESULTS:
- Highlighted matching text
- Same card layout as question list
- "X results for '[search query]'"
- Clear search button

INTERACTIONS:
- Click question: Navigate to Q&A detail page
- Upvote: Increase vote count (toggleable)
- Filter/sort: Updates list dynamically
- Load more: Pagination or infinite scroll
- Search: Real-time results dropdown + full results page

SIDEBAR (optional, desktop only):
Components:
- Top Questions (this week)
- Popular Tags (clickable)
- Ask a Question CTA
- Community Guidelines link

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support
- Focus indicators
- ARIA labels

DESIGN:
- Clean, readable list
- Clear visual hierarchy
- Color-coded status badges
- Responsive grid/list

RESPONSIVE:
- Desktop: Sidebar + main list
- Mobile: Hide sidebar, stack filters, vertical cards
```

#### Flow 7.3: Q&A Thread & Discussion View

**v0 Prompt:**
```
Create a threaded Q&A discussion view for "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui.

LAYOUT:
- Single question detail page
- Breadcrumb: Course > Q&A > [Question Title]
- Question at top
- Answers/replies below
- Reply form at bottom

QUESTION SECTION:
Header:
- Question title (large, bold)
- Status badge: Unanswered, Answered, Solved (green checkmark)
- Posted by: Avatar + name + role badge (Student, Teacher, etc.) + timestamp
- Actions:
  - Upvote button (with count)
  - Flag button (report inappropriate content)
  - Share button (copy link)
  - Edit button (if author)
  - Delete button (if author/moderator)

Question Body:
- Rich formatted text
- Images (if attached)
- Code blocks (syntax highlighted)
- External links
- Tags (clickable, links to filtered Q&A)

Engagement Stats:
- Views: X
- Upvotes: Y
- Replies: Z

ANSWER/REPLY SECTION:
Heading: "X Answers"

Sort Options:
- Tabs: Most Helpful, Most Recent, Teacher Answers

Each Reply Card:
Layout:
- Left side: Voting
- Main content: Reply text
- Right side: User info & actions

Left Side:
- Upvote button (arrow up)
- Vote count
- Downvote button (arrow down) - optional
- "Mark as Helpful" button (checkmark icon) - for question author only

Main Content:
- Reply text (rich formatted)
- Attachments (if any)
- Reactions (optional): Thumbs up, helpful, thank you (emoji reactions)

Right Side:
- User avatar + name + role badge
- Timestamp
- Actions:
  - Edit (if author)
  - Delete (if author/moderator)
  - Flag (report)

Threaded Replies (nested):
- Show nested replies indented
- "Reply" button on each answer
- Nested replies have simpler layout (no voting)
- Max nesting depth: 2 levels

Teacher/Admin Reply Highlight:
- Background color: Light blue
- Badge: "Teacher" or "Verified Expert" (with icon)
- Border accent (blue left border)

REPLY FORM (bottom of page):
Components:
- Avatar of current user
- Text editor (rich text, markdown)
- Formatting toolbar: Bold, Italic, Code, Link, Image
- Attachments: Upload images or files
- Character counter
- Preview button (toggle preview mode)

Buttons:
- "Cancel" (outline)
- "Post Reply" (primary blue)

Guidelines (collapsible):
- "Be respectful and helpful"
- "Provide specific, actionable advice"
- "Cite sources if applicable"

MODERATION TOOLS (for teachers/admins):
- "Approve" / "Remove" buttons on pending content
- "Pin Reply" (makes reply appear first)
- "Mark as Solution" (for Q&A marked as solved)
- "Close Thread" (no more replies allowed)

INTERACTIONS:
- Upvote: Toggle on/off, count updates
- Mark as helpful: Highlights reply with badge
- Reply: Opens nested reply form
- Edit: Switches to edit mode (inline)
- Flag: Opens report modal (reason dropdown)
- Share: Copies link to clipboard
- Reactions: Click emoji to react

SOLVED QUESTION (if marked):
- Green banner at top: "✓ Solved"
- Accepted answer highlighted (green left border, "Solution" badge)
- Other replies still visible below

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support
- Focus indicators
- ARIA labels
- Nested threading announced properly

DESIGN:
- Clean, readable threading
- Clear visual hierarchy
- Teacher replies stand out
- Helpful replies highlighted
- Smooth animations
- Responsive layout

RESPONSIVE:
- Mobile: Single column, collapse nested threads
- Desktop: Voting left-aligned, content center, user info right
```

---

### Epic 8: Teacher Resources & Class Management

#### Flow 8.1: Lesson Plan Library Interface

**v0 Prompt:**
```
Create a lesson plan library interface for teachers in "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui.

LAYOUT:
- Teacher dashboard section
- Header with search and filters
- Grid of lesson plan cards
- Sidebar with categories (optional)

HEADER SECTION:
1. Page Title: "Lesson Plan Library"
2. Subtitle: "Ready-to-use AI lesson plans for your classroom"
3. Search Bar:
   - Large input with search icon
   - Placeholder: "Search lesson plans..."
   - Debounced search

FILTERS & SORTING:
Filter Controls (horizontal row or sidebar):
1. Age Group:
   - Checkboxes: 10-13, 14-17, 18-22, 22+
2. Dreyfus Stage:
   - Checkboxes: Beginner, Intermediate, Competent
3. Subject Area:
   - Checkboxes: Computer Science, Math, Science, Social Studies, General
4. Duration:
   - Checkboxes: 30 min, 45 min, 1 hour, 1.5 hours, 2+ hours
5. Format:
   - Checkboxes: Classroom, Lab, Hybrid, Remote
6. Sort By:
   - Dropdown: Most Popular, Recently Added, Duration, A-Z

LESSON PLAN CARDS:
Grid Layout: 3 columns desktop, 2 columns tablet, 1 column mobile

Each Card:
Structure:
- Thumbnail image (if available)
- Badge overlay: Age group + Dreyfus stage
- Card body:
  - Title (bold, 2 lines max)
  - Short description (3 lines max, gray text)
  - Metadata icons + text:
    - Clock: Duration (e.g., "45 minutes")
    - Users: Group size (e.g., "20-30 students")
    - Book: Subject area
    - Calendar: Format (Classroom/Lab/Hybrid)
  - Tags (small colored badges)
  - Downloads count (icon + number)
- Card footer:
  - "Preview" button (outline)
  - "Download" button (primary blue)

Hover Effect:
- Card lifts
- Shadow increases
- Thumbnail scales slightly

LESSON PLAN DETAIL PAGE (click Preview):
Layout:
- Full-page view or modal
- Header with lesson plan title
- Main content with lesson details
- Sidebar with quick info

Header:
- Title (large, bold)
- Badges: Age group, Dreyfus stage, subject
- Actions:
  - "Download PDF" (primary blue, large)
  - "Add to Favorites" (star icon)
  - "Share" (share icon)

Quick Info Sidebar:
- Thumbnail
- Metadata list:
  - Duration
  - Group size
  - Format
  - Materials needed
  - Difficulty
- Related lesson plans

Main Content Sections:
1. Overview:
   - Learning objectives (bulleted list)
   - Standards alignment (if applicable)
   - Prerequisites

2. Lesson Plan:
   - Introduction (5 min)
   - Main activity (30 min)
   - Discussion (10 min)
   - Wrap-up (5 min)
   - Each section:
     - Time allocation
     - Teacher instructions
     - Student activities
     - Talking points

3. Materials Needed:
   - List of required materials
   - Downloadable resources (handouts, slides)
   - Links to tools/software

4. Assessment:
   - Formative assessment ideas
   - Exit ticket suggestions
   - Rubric (if applicable)

5. Extension Activities:
   - Optional enrichment
   - Homework suggestions
   - Further reading

6. Downloads:
   - PDF lesson plan (full)
   - Presentation slides (PowerPoint/PDF)
   - Student handouts
   - Assessment templates

FAVORITES & COLLECTIONS (optional):
- Teachers can save favorites
- Create collections (folders)
- Quick access from dashboard

INTERACTIONS:
- Search: Real-time filtering
- Filters: Update grid dynamically
- Download: Tracks download count
- Add to favorites: Saves to teacher profile
- Share: Copy link or email

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support
- Focus indicators
- Alt text for images

DESIGN:
- Professional, classroom-ready aesthetic
- Clear visual hierarchy
- Print-friendly detail pages
- Consistent icon usage

RESPONSIVE:
- Desktop: 3-column grid
- Tablet: 2-column grid
- Mobile: 1-column, stacked layout
```

#### Flow 8.2: Teacher Class Progress Dashboard

**v0 Prompt:**
```
Create a teacher class progress dashboard for "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui.

LAYOUT:
- Teacher dashboard section
- Class selector at top
- Summary stats
- Student list with progress
- Course enrollment table
- Filters and export options

HEADER SECTION:
1. Class Selector:
   - Dropdown: Select class (if teacher has multiple)
   - Shows: Class name, number of students
   - "Create New Class" button (+ icon)

2. Summary Stats Cards (4 across):
   - Total Students: X
   - Active Learners (last 7 days): Y
   - Average Course Progress: Z%
   - Certificates Earned: N

Each stat card:
- Large number (primary focus)
- Icon
- Label
- Trend indicator (up/down arrow + percentage)

FILTERS & ACTIONS:
Filter Row:
- Course filter: Dropdown (All Courses, [Course 1], [Course 2])
- Progress filter: Dropdown (All, Not Started, In Progress, Completed)
- Date range: Date picker (Last 7 days, Last 30 days, Custom)
- Search: Student name search

Actions:
- "Export Report" button (download icon)
- "Share Course" button (share icon)
- "Message Students" button (message icon)

STUDENT PROGRESS TABLE:
Columns:
1. Student:
   - Avatar
   - Name (clickable)
   - Email (smaller, gray)

2. Enrolled Courses:
   - Number of courses enrolled
   - List on hover (tooltip)

3. Overall Progress:
   - Progress bar (percentage)
   - Color-coded:
     - 0-25%: Red
     - 26-75%: Yellow
     - 76-100%: Green

4. Last Active:
   - Relative time ("2 hours ago")
   - Icon: clock

5. Certificates Earned:
   - Number
   - Icon: badge

6. Actions:
   - "View Details" button (opens student detail)
   - "Send Message" icon
   - "More" dropdown (remove from class, etc.)

Row Interactions:
- Click student name: Opens detailed student view
- Hover: Highlight row
- Select checkbox: Enable bulk actions

DETAILED STUDENT VIEW (modal or side panel):
Header:
- Student avatar + name
- Overall progress (circular progress ring)
- Last active timestamp

Tabs:
1. Course Progress:
   - List of enrolled courses
   - For each course:
     - Course name
     - Progress bar (%)
     - Modules completed: X/Y
     - Last activity
     - View course details link

2. Assessment Performance:
   - Table of completed assessments
   - Columns: Assessment name, Score, Date, Status
   - Filter by course
   - Average score displayed

3. Activity Timeline:
   - Chronological list of student activities:
     - Enrolled in course
     - Completed module
     - Submitted assessment
     - Earned certificate
   - Icons + timestamps

4. Certificates:
   - Grid of earned certificates
   - Thumbnail + title
   - Date earned

COURSE ENROLLMENT TABLE (below student table):
Shows which students are enrolled in which courses

Columns:
- Course name
- Enrolled students count
- Average progress (%)
- Completion rate (%)
- Actions (view course, share with class)

BULK ACTIONS (when students selected):
- "Send Message" (to selected students)
- "Export Selected" (download report)
- "Share Course" (with selected students)

INTERACTIONS:
- Filter/search: Updates table dynamically
- Sort: Click column headers to sort
- Export: Generates CSV or PDF report
- Student detail: Opens in modal
- Message: Opens messaging interface

VISUALIZATIONS:
1. Class Progress Chart:
   - Line chart showing class progress over time
   - X-axis: Date
   - Y-axis: Average progress percentage

2. Engagement Heatmap:
   - Calendar heatmap showing active days
   - Color intensity: Number of active students

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support
- Focus indicators
- ARIA labels for tables

DESIGN:
- Data-dense but readable
- Clear visual hierarchy
- Color-coded progress indicators
- Responsive table (scrollable on mobile)

RESPONSIVE:
- Desktop: Full table layout
- Tablet: Horizontal scroll for table
- Mobile: Card view instead of table
```

---

### Epic 9: Multi-Role Analytics & Reporting

#### Flow 9.1: Student Personal Analytics Dashboard

**v0 Prompt:**
```
Create a comprehensive student personal analytics dashboard for "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui with Chart.js or Recharts for visualizations.

LAYOUT:
- Full dashboard view
- Grid layout with cards and widgets
- Responsive, mobile-friendly
- Data visualizations and stats

HEADER SECTION:
1. Welcome Message:
   - "Welcome back, [Student Name]!"
   - Current Dreyfus stage badge (prominent)
   - Motivational message: "You're doing great! Keep learning."

2. Quick Stats (4 cards across):
   - Courses Enrolled: X
   - Courses Completed: Y
   - Learning Streak: Z days 🔥
   - Total Learning Time: N hours

Each stat card:
- Large number
- Icon
- Label
- Trend (compared to last week)

MAIN CONTENT GRID:

1. LEARNING PROGRESS OVERVIEW (large card, top):
Components:
- Circular progress chart (Dreyfus progression)
- Progress to next stage: X%
- Requirements checklist:
  ✓ Complete 2 courses (2/2)
  ⏳ Pass assessments with 80%+ (1/2)
  ○ Submit project (0/1)
- "View Details" link

2. COURSE PROGRESS (medium card):
- List of enrolled courses
- Each course:
  - Course thumbnail
  - Course title
  - Progress bar (%)
  - "Continue" button
- Scroll if more than 3 courses

3. LEARNING ACTIVITY CHART (large card):
- Line chart: Learning time over last 30 days
- X-axis: Dates
- Y-axis: Minutes spent
- Tooltip on hover: Date + exact time
- Filter: Last 7 days, Last 30 days, Last 90 days

4. ASSESSMENT PERFORMANCE (medium card):
- Bar chart: Average scores by course
- X-axis: Course names
- Y-axis: Percentage scores
- Color-coded: Green (80%+), Yellow (60-79%), Red (<60%)
- Overall average displayed

5. CERTIFICATES EARNED (small card):
- Number of certificates earned
- Most recent certificate thumbnail
- "View All Certificates" link

6. LEARNING STREAK CALENDAR (medium card):
- Calendar heatmap (last 90 days)
- Color intensity: Minutes spent per day
- Hover tooltip: Date + time spent
- Streak count: "X days in a row!"

7. UPCOMING ASSESSMENTS (small card):
- List of upcoming assessments
- Each item:
  - Assessment name
  - Course name
  - Due date (if applicable)
  - "Start" button
- Empty state: "No upcoming assessments"

8. RECENT ACTIVITY (medium card):
- Timeline of recent activities:
  - Completed module: "[Module Name]" (timestamp)
  - Passed assessment: "[Assessment Name]" (score + timestamp)
  - Earned certificate: "[Course Name]" (timestamp)
- Scroll for more
- Icons for each activity type

9. LEARNING GOALS (small card):
- Set personal goals (optional feature):
  - "Complete 1 course this month"
  - "Study 30 minutes daily"
  - Progress bar for each goal
- "Set New Goal" button

10. ACHIEVEMENTS & BADGES (small card):
- Recently earned badges:
  - "First Course Complete"
  - "Assessment Master"
  - "Week Streak"
- Badge icons with tooltips
- "View All" link

INSIGHTS & RECOMMENDATIONS (bottom section):
1. Personalized Insights:
   - AI-generated or rule-based insights:
     - "You learn best in the mornings!"
     - "You're 20% faster than last week"
     - "One more course to advance to Intermediate!"
   - Icon: Lightbulb

2. Recommended Courses:
   - Based on current stage and interests
   - Course cards (horizontal scroll)
   - "Enroll Now" button on each

INTERACTIONS:
- Chart tooltips: Show exact values on hover
- Course cards: Click to navigate to course
- Filters: Update charts dynamically
- Export report: Download PDF summary (button in header)

DATA REFRESH:
- Auto-refresh every 60 seconds (polling)
- Manual refresh button (top-right)
- "Last updated: X minutes ago"

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support for charts
- ARIA labels
- Focus indicators
- Alt text for visualizations

DESIGN:
- Clean, modern dashboard aesthetic
- Color-coded progress indicators
- Smooth animations for charts
- Consistent spacing (8px grid)
- Responsive grid layout

RESPONSIVE:
- Desktop: 4-column grid
- Tablet: 2-column grid
- Mobile: 1-column, stacked cards
```

#### Flow 9.2: Parent Child Progress Dashboard

**v0 Prompt:**
```
Create a parent child progress dashboard for "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui.

LAYOUT:
- Parent dashboard section
- Child selector at top (if multiple children linked)
- Summary overview
- Age-appropriate progress visualization
- Activity feed
- Privacy-respecting design (no detailed content access)

HEADER SECTION:
1. Child Selector:
   - Dropdown: Select child (if parent has multiple linked accounts)
   - Shows: Child name, age, avatar
   - Switch between children seamlessly

2. Quick Summary Card (hero section):
   - Child avatar (large)
   - Child name + age
   - Current Dreyfus stage badge
   - Motivational message: "[Child] is making great progress!"
   - Last active: "Active 2 hours ago"

SUMMARY STATS (4 cards across):
1. Courses Enrolled: X
2. Courses Completed: Y
3. Certificates Earned: Z
4. Learning Streak: N days

MAIN CONTENT GRID:

1. LEARNING PROGRESS OVERVIEW (large card):
Components:
- Dreyfus progression visualizer (simplified for parents)
- Current stage highlighted
- Progress to next stage
- Simple explanation: "Working toward Intermediate level"
- Next milestone: "Complete 1 more course"

2. COURSE PROGRESS (medium card):
- List of child's enrolled courses
- Each course:
  - Course thumbnail
  - Course title
  - Age group badge
  - Progress bar (%)
  - Last activity: "2 days ago"
- No direct course content access (privacy)

3. RECENT ACTIVITY TIMELINE (large card):
- Chronological activity feed:
  - Enrolled in course (date)
  - Completed module (course name, date)
  - Passed assessment (course name, score, date)
  - Earned certificate (course name, date)
  - Asked question in Q&A (course name, date) - no content details
- Icons for each activity type
- Scroll for more activities
- Privacy note: "Detailed content is private to your child"

4. ASSESSMENT PERFORMANCE (medium card):
- Simple bar chart: Average scores by course
- X-axis: Course names
- Y-axis: Percentage scores
- Overall average displayed
- Note: Individual assessment details not shown (privacy)

5. LEARNING TIME (small card):
- Total time spent learning this week
- Comparison to last week (trend indicator)
- Simple line chart: Time over last 7 days

6. CERTIFICATES EARNED (medium card):
- Grid of earned certificates
- Each certificate:
  - Thumbnail
  - Course title
  - Date earned
  - "View Certificate" button (allows download)

7. Q&A ACTIVITY SUMMARY (small card):
- Number of questions asked this week
- Number of answers provided to peers
- No content details (privacy)
- Insight: "Your child is actively participating!"

8. LEARNING GOALS & MILESTONES (medium card):
- Upcoming milestones:
  - "1 more course to advance to Intermediate"
  - "2 more assessments to earn certificate"
- Progress bars for each
- Encouragement text

PARENT GUIDANCE SECTION (bottom):
1. Tips for Supporting Learning:
   - Age-appropriate suggestions:
     - "Discuss AI ethics at dinner"
     - "Encourage your child to explain concepts"
     - "Celebrate certificate achievements"
   - Refresh weekly with new tips

2. Recommended Resources:
   - Articles for parents
   - Guides on AI literacy
   - External links

NOTIFICATIONS SECTION (sidebar or card):
- Recent notifications about child's activities:
  - "Sarah completed Introduction to AI"
  - "Sarah earned a certificate!"
  - "Sarah asked a question in Q&A"
- Mark as read functionality

PRIVACY INDICATORS:
- Clear messaging about what parents can/cannot see:
  - ✓ Can see: Progress, scores, certificates, activity summary
  - ✗ Cannot see: Q&A content, lesson details, peer interactions
- "Why we protect your child's privacy" link

INTERACTIONS:
- Switch child: Updates entire dashboard
- View certificate: Opens in modal, allows download
- Activity item click: Shows more details (where appropriate)
- Notifications: Mark as read, view all

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support
- Focus indicators
- ARIA labels

DESIGN:
- Warm, supportive visual tone
- Parent-friendly language (no jargon)
- Clear, simple visualizations
- Privacy-respecting design
- Encouraging, positive messaging

RESPONSIVE:
- Desktop: 3-column grid
- Tablet: 2-column grid
- Mobile: 1-column, stacked cards
```

---

### Epic 10: Accessibility & Compliance Features

#### Flow 10.1: Accessibility Settings Panel

**v0 Prompt:**
```
Create a comprehensive accessibility settings panel for "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui.

LOCATION:
- User settings page (Account > Accessibility)
- Accessible from all dashboards via top nav icon
- Keyboard shortcut: Alt+A

LAYOUT:
- Settings page with sidebar navigation
- Main content area with accessibility options
- Live preview pane (optional)

ACCESSIBILITY SETTINGS SECTIONS:

1. VISUAL PREFERENCES:
Components:
a) Font Settings:
   - Font family selector:
     - Radio buttons: Inter (default), Atkinson Hyperlegible (dyslexia-friendly)
     - Preview text below each option
   - Font size:
     - Slider: Small (14px) to Extra Large (24px)
     - Presets: Default, Large, Extra Large
     - Live preview text
   - Line height:
     - Slider: Normal (1.5) to Extra Spacious (2.5)
     - Recommended for dyslexia: 2.0
   - Letter spacing:
     - Slider: Normal (0) to Extra Wide (0.2em)
     - Toggle: "Dyslexia-friendly spacing" (sets optimal spacing automatically)

b) Color & Contrast:
   - Color scheme:
     - Radio buttons: Light, Dark, Auto (follows system)
   - High contrast mode:
     - Toggle: On/Off
     - Increases contrast to meet WCAG AAA standards
   - Color-blind friendly:
     - Checkbox: Enable color-blind mode
     - Affects charts, graphs, and UI elements
     - Uses patterns in addition to colors

c) Visual Effects:
   - Reduce motion:
     - Toggle: On/Off
     - Respects prefers-reduced-motion
     - Disables all animations and transitions
   - Reduce transparency:
     - Toggle: On/Off
     - Removes blur and transparency effects

2. KEYBOARD & NAVIGATION:
Components:
a) Keyboard Navigation:
   - Enhanced focus indicators:
     - Toggle: On/Off
     - Makes focus outlines thicker and more visible
   - Skip links:
     - Toggle: Show "Skip to content" links (enabled by default)
   - Keyboard shortcuts:
     - Toggle: Enable/disable keyboard shortcuts
     - "View all shortcuts" link (opens modal with list)

b) Navigation Preferences:
   - Simplified navigation:
     - Toggle: Show simplified menu (fewer items, clearer labels)
   - Breadcrumbs:
     - Toggle: Always show breadcrumbs
   - Reading mode:
     - Toggle: Enable distraction-free reading mode
     - Hides sidebars and extra UI elements

3. AUDIO & VIDEO:
Components:
a) Video Player:
   - Captions:
     - Toggle: Always show captions (enabled by default)
     - Caption style:
       - Dropdown: Default, Large, Extra Large
       - Color: White on black, Yellow on black, Custom
     - Caption position:
       - Radio buttons: Bottom, Top
   - Audio descriptions:
     - Toggle: Enable audio descriptions (if available)
   - Autoplay:
     - Toggle: Disable video autoplay

b) Audio Preferences:
   - Volume normalization:
     - Toggle: Normalize audio levels across videos
   - Transcripts:
     - Toggle: Always show video transcripts

4. CONTENT PREFERENCES:
Components:
a) Reading Preferences:
   - Text alignment:
     - Radio buttons: Left (default), Justified, Ragged right (dyslexia-friendly)
   - Paragraph spacing:
     - Slider: Normal to Extra Wide
   - Text width:
     - Slider: Narrow (60ch) to Wide (100ch)
     - Recommended for readability: 65-75 characters per line

b) Language & Comprehension:
   - Simplified language:
     - Toggle: Use simpler explanations (where available)
   - Tooltips:
     - Toggle: Show helpful tooltips for complex terms
   - Reading assistance:
     - Toggle: Highlight text as it's read by screen reader

5. SCREEN READER:
Components:
a) Screen Reader Support:
   - Enhanced announcements:
     - Toggle: Provide detailed ARIA descriptions
   - Live region verbosity:
     - Radio buttons: Minimal, Moderate, Verbose
   - Form hints:
     - Toggle: Always announce form labels and hints
   - Navigation announcements:
     - Toggle: Announce page navigation and route changes

b) Semantic Navigation:
   - Landmark regions:
     - Toggle: Enhanced semantic HTML regions (nav, main, aside, etc.)
   - Heading navigation:
     - Toggle: Ensure logical heading hierarchy (always enabled)

6. INPUT & INTERACTION:
Components:
a) Touch & Click:
   - Touch target size:
     - Radio buttons: Default (44px), Large (56px), Extra Large (72px)
   - Click tolerance:
     - Slider: Standard to Generous (increases clickable area)

b) Timeouts & Delays:
   - Extended timeouts:
     - Toggle: Give me more time for assessments and interactions
     - Multiplier: 1.5x, 2x, No limit
   - Auto-save frequency:
     - Slider: 5 seconds to 60 seconds
     - Recommended: 10 seconds

PRESETS SECTION (top of page):
Quick Presets:
- Buttons for common combinations:
  - "Dyslexia-Friendly" (Atkinson font, increased spacing, left-aligned)
  - "Low Vision" (large font, high contrast, simplified navigation)
  - "Motor Difficulty" (large touch targets, extended timeouts, enhanced focus)
  - "Screen Reader Optimized" (enhanced announcements, semantic navigation)
- Click preset to apply all related settings at once

PREVIEW PANE (sidebar or modal):
- Live preview of how content will look with current settings
- Sample text, module content, and UI elements
- Updates in real-time as settings change

BOTTOM ACTIONS:
Buttons:
- "Reset to Defaults" (outline, left)
- "Save Preferences" (primary blue, right)
- Auto-save: Settings save automatically (with "Saved" indicator)

HELP & RESOURCES:
- Link: "Accessibility Help Center"
- Link: "Request Accommodation"
- Link: "Report Accessibility Issue"

INTERACTIONS:
- All settings apply immediately (live preview)
- Settings persist across sessions (saved to user profile)
- Keyboard shortcuts work throughout settings
- Toast notification on save: "Accessibility preferences saved"

ACCESSIBILITY (meta):
- This settings page itself must be fully accessible
- Keyboard navigation through all controls
- Screen reader announcements for setting changes
- Focus management
- ARIA labels

DESIGN:
- Clean, organized layout
- Clear section headings
- Visual previews for each setting
- Helpful descriptions for each option
- Toggle switches for binary options
- Sliders for ranges

RESPONSIVE:
- Desktop: Sidebar + main content
- Mobile: Stack sections vertically, collapsible sections
```

---

### Epic 11: Performance & Production Readiness

*No specific UI components - focuses on backend optimization, monitoring, and deployment. Implementation involves technical configuration rather than user-facing interfaces.*

---

---

## Public-Facing Website (Marketing & SEO Pages)

### Public 1: Homepage / Landing Page

**v0 Prompt:**
```
Create a modern, engaging homepage for "AI Made for All" - an AI learning platform using Next.js (SSR for SEO), React, Tailwind CSS, and shadcn/ui.

NAVIGATION (sticky header):
- Logo (left): "AI Made for All" with icon
- Menu items (center):
  - Courses (dropdown with categories)
  - For Students
  - For Teachers
  - For Parents
  - For Professionals
  - About
  - Resources
- CTA buttons (right):
  - "Sign In" (outline)
  - "Get Started Free" (primary blue)
- Mobile: Hamburger menu

HERO SECTION:
Layout:
- Full-height section with gradient background (blue #3B82F6 to green #10B981)
- Two-column layout (desktop): 60% content, 40% illustration
- Mobile: Stack vertically

Content (left):
- Eyebrow text: "AI Education for Everyone" (small, uppercase, white)
- Heading (large, bold, white):
  "Learn AI at Your Own Pace,
  No Matter Your Age or Experience"
- Subheading (white, lighter):
  "Age-appropriate AI courses for students, teachers, parents, and professionals. Start your AI journey today with progressive learning paths."
- CTA buttons (stacked on mobile):
  - "Start Learning Free" (large, white background, blue text)
  - "Explore Courses" (outline, white border)
- Trust indicators:
  - "500+ Active Learners"
  - "50+ Courses"
  - "10+ School Partners"

Visual (right):
- Hero illustration or video:
  - Students learning with AI
  - Diverse ages and backgrounds
  - Modern, friendly style
  - Animated elements (optional)

FEATURED AUDIENCES SECTION:
Layout:
- 4 large cards (2x2 grid desktop, stack mobile)
- Gradient backgrounds for each audience

Cards:
1. Students (Ages 10-22):
   - Icon: Graduation cap
   - Heading: "For Students"
   - Description: "Age-appropriate courses from beginner to expert"
   - Features:
     ✓ Progressive learning paths
     ✓ Hands-on projects
     ✓ Earn certificates
   - Button: "Explore Student Courses →"
   - Hover: Card lifts, glow effect

2. Teachers:
   - Icon: Apple/chalkboard
   - Heading: "For Teachers"
   - Description: "Ready-to-use lesson plans and classroom resources"
   - Features:
     ✓ Classroom-tested materials
     ✓ Track student progress
     ✓ Professional development
   - Button: "Get Teaching Resources →"

3. Parents:
   - Icon: Users/family
   - Heading: "For Parents"
   - Description: "Understand and support your child's AI learning journey"
   - Features:
     ✓ Monitor child progress
     ✓ Safety & privacy first
     ✓ Parent guidance
   - Button: "Learn More →"

4. Professionals:
   - Icon: Briefcase
   - Heading: "For Professionals"
   - Description: "Transform your career with AI skills"
   - Features:
     ✓ Business-focused courses
     ✓ Career advancement
     ✓ Industry certifications
   - Button: "Advance Your Career →"

HOW IT WORKS SECTION:
Layout:
- White background
- Centered content, max-width 1200px
- 3-step process

Steps (horizontal on desktop, vertical on mobile):
1. Choose Your Path:
   - Icon: Compass (large, blue circle)
   - Heading: "1. Choose Your Path"
   - Description: "Select your role and we'll recommend the perfect starting course for your age and experience level"
   - Number badge: "1"

2. Learn & Practice:
   - Icon: Book + code (large, green circle)
   - Heading: "2. Learn & Practice"
   - Description: "Watch videos, complete interactive lessons, and work on hands-on projects"
   - Number badge: "2"

3. Earn Credentials:
   - Icon: Badge/certificate (large, gold circle)
   - Heading: "3. Earn Credentials"
   - Description: "Get verified certificates to showcase your AI knowledge"
   - Number badge: "3"

FEATURED COURSES SECTION:
Layout:
- Light blue background (#F0F9FF)
- Heading: "Popular Courses"
- Subheading: "Start with these beginner-friendly courses"

Course Cards (3 across desktop, horizontal scroll mobile):
Each card:
- Course thumbnail (16:9 ratio)
- Badge overlay: "Beginner" or "Intermediate"
- Title: Course name
- Description: 2-3 lines
- Metadata:
  - Age group: "Ages 10-13"
  - Duration: "8 hours"
  - Students: "500+ enrolled"
- Rating: 4.8 ★★★★★ (238 reviews)
- Price: "Free" or "$XX"
- CTA: "Enroll Now" button

Hover effect:
- Card lifts
- Shadow increases
- Thumbnail zooms slightly

"View All Courses →" button at bottom

UNIQUE VALUE PROPOSITION SECTION:
Layout:
- White background
- Two-column alternating layout

Features:
1. Age-Appropriate Learning (image left, content right):
   - Icon: Layers
   - Heading: "Designed for Every Age Group"
   - Description: "Content tailored for developmental stages (10-13, 14-17, 18-22+). No one-size-fits-all approach."
   - Bullet points with checkmarks
   - Image: Students of different ages learning

2. Dreyfus Progression Model (content left, image right):
   - Icon: Steps/stairs
   - Heading: "Progressive Skill Building"
   - Description: "Advance through 5 Dreyfus stages from Beginner to Expert with structured learning paths."
   - Visual: Progression diagram
   - Image: Skill progression chart

3. Safe Peer Learning (image left, content right):
   - Icon: Users
   - Heading: "Learn from Your Peers"
   - Description: "Students teaching students, teachers sharing strategies, moderated for safety."
   - Image: Q&A community screenshot

4. Verified Certificates (content left, image right):
   - Icon: Award
   - Heading: "Earn Verified Credentials"
   - Description: "Get certificates you can share with schools and employers."
   - Image: Sample certificate

TESTIMONIALS SECTION:
Layout:
- Gradient background (soft blue-green)
- Centered heading: "What Our Learners Say"

Testimonial Cards (3 across, carousel mobile):
Each card:
- Quote (large, italic)
- Student/Teacher photo (circular)
- Name + role (e.g., "Sarah, Age 17, Student")
- Rating: ★★★★★
- Background: White card with shadow

Quotes examples:
- "This platform made AI easy to understand. I went from confused to confident!"
- "The lesson plans saved me hours of prep time. My students love it!"
- "I can finally track my child's progress and feel involved in their learning."

STATS SECTION (parallax or animated):
Layout:
- Dark blue background
- 4 stats centered (horizontal row)

Stats:
- "10,000+ Learners" (icon: users)
- "50+ Courses" (icon: books)
- "5,000+ Certificates Issued" (icon: awards)
- "99% Satisfaction Rate" (icon: heart)

Each stat animates when scrolled into view (counting up)

CALL-TO-ACTION SECTION:
Layout:
- Full-width gradient background (blue to green)
- Centered content

Content:
- Heading (white, large): "Ready to Start Your AI Journey?"
- Subheading (white): "Join thousands of learners building their AI skills today"
- CTA button (large): "Get Started Free" (white background, blue text)
- Note below button: "No credit card required • Start learning in 2 minutes"

FOOTER:
Layout:
- Dark background (#1F2937)
- 4 columns (stack on mobile)

Columns:
1. About:
   - Logo
   - Tagline
   - Social media icons (LinkedIn, Twitter, Facebook)

2. Learn:
   - Browse Courses
   - For Students
   - For Teachers
   - For Parents
   - For Professionals

3. Resources:
   - Blog
   - Help Center
   - FAQs
   - Community Guidelines

4. Company:
   - About Us
   - Contact
   - Privacy Policy
   - Terms of Service
   - Accessibility Statement

Bottom footer:
- Copyright: "© 2025 AI Made for All. All rights reserved."
- Region selector: "UAE | India | Global"

INTERACTIONS:
- Smooth scroll to sections (anchor links)
- Sticky header (becomes white with shadow on scroll)
- Animated number counters in stats section
- Course card hover effects
- Mobile menu smooth slide-in
- CTA buttons: Scale on hover

PERFORMANCE:
- Hero section above fold loads first
- Lazy load images below fold
- Optimize for Core Web Vitals
- SSR for SEO (Next.js)

ACCESSIBILITY:
- Keyboard navigation
- Focus indicators
- ARIA labels
- Alt text for all images
- Color contrast WCAG AA
- Skip to content link

RESPONSIVE:
- Desktop: Multi-column layouts
- Tablet: 2-column layouts
- Mobile: Stack vertically, horizontal scrolls for cards
```

---

### Public 2: About Us Page

**v0 Prompt:**
```
Create an engaging About Us page for "AI Made for All" using Next.js (SSR), React, Tailwind CSS, and shadcn/ui.

HERO SECTION:
Layout:
- Full-width image or video background (with overlay)
- Centered content

Content:
- Eyebrow: "About AI Made for All"
- Heading (large, white): "Making AI Education Accessible for Everyone"
- Subheading: "Our mission is to democratize AI literacy across all ages and backgrounds"
- Scroll indicator (arrow down)

MISSION SECTION:
Layout:
- White background
- Centered content, max-width 900px

Content:
- Heading: "Our Mission"
- Description (2-3 paragraphs):
  "AI Made for All exists to make AI education accessible, inclusive, and effective for learners of all ages..."
  "We believe AI literacy is essential for the future, and no one should be left behind..."
- Highlighted stats:
  - Target: 100,000 learners by 2026
  - Serving UAE, India, and expanding globally

VISION SECTION:
Layout:
- Light blue background
- Two-column layout

Content (left):
- Heading: "Our Vision"
- Description: "A world where everyone can understand, use, and create with AI responsibly and ethically."

Visual (right):
- Illustration or infographic showing global AI education

VALUES SECTION:
Layout:
- White background
- 3-column grid (stack mobile)

Values Cards:
1. Inclusive:
   - Icon: Heart + users
   - Title: "Inclusive by Design"
   - Description: "We create content for every age, background, and skill level."

2. Ethical:
   - Icon: Shield
   - Title: "Ethics-First"
   - Description: "Responsible AI use is at the heart of everything we teach."

3. Progressive:
   - Icon: Stairs/arrow up
   - Title: "Progressive Learning"
   - Description: "Structured paths that build skills systematically using the Dreyfus Model."

OUR STORY SECTION:
Layout:
- Timeline design (vertical line with milestones)

Milestones:
- 2023: Platform founded with vision to democratize AI education
- 2024: First 500 learners, launched MVP with 2 courses
- 2024: Partnered with 2 schools in UAE and India
- 2025: Expanded to 10,000 learners, 50+ courses
- 2026 (goal): 100,000 learners, global expansion

TEAM SECTION (optional):
Layout:
- White background
- Grid of team members (3-4 across)

Team Cards:
- Photo (circular)
- Name
- Title/Role
- Short bio (2-3 sentences)
- LinkedIn icon (link)

PARTNERS SECTION:
Layout:
- Light gray background
- Heading: "Our Partners & Supporters"

Partner Logos:
- Grid of partner logos (schools, organizations, sponsors)
- Grayscale logos, color on hover

CALL-TO-ACTION:
Layout:
- Gradient background
- Centered content

Content:
- Heading: "Join Our Community"
- Subheading: "Be part of the AI education revolution"
- CTA button: "Get Started Free"

FOOTER:
- Same as homepage footer

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support
- Alt text for all images
- WCAG AA compliance

RESPONSIVE:
- Desktop: Multi-column layouts
- Mobile: Stack vertically
```

---

### Public 3: Public Course Catalog (Enhanced Marketing View)

**v0 Prompt:**
```
Create an enhanced public course catalog page for "AI Made for All" using Next.js (SSR for SEO), React, Tailwind CSS, and shadcn/ui.

HERO SECTION:
Layout:
- Gradient background (blue to green)
- Centered content

Content:
- Heading (white): "Explore AI Courses"
- Subheading: "Age-appropriate courses for every skill level"
- Search bar (large, white, with icon):
  - Placeholder: "Search courses, topics, or skills..."
  - Auto-suggest dropdown
- Popular searches: "Neural Networks", "AI Ethics", "Beginner AI"

FEATURED COURSES CAROUSEL:
Layout:
- Full-width carousel
- Heading: "Featured Courses"

Carousel Cards:
- Large course cards (3 visible at once)
- Autoplay + manual navigation
- Each card:
  - Large thumbnail
  - "Featured" badge
  - Course title
  - Short description
  - Metadata: Duration, age group, level
  - CTA: "Learn More"

AUDIENCE FILTER TABS:
Layout:
- Tab navigation (horizontal)

Tabs:
- All Courses
- For Students
- For Teachers
- For Parents
- For Professionals

FILTERS (sidebar on desktop, drawer on mobile):
Sections:
1. Dreyfus Stage:
   - Checkboxes: Beginner, Intermediate, Competent, Proficient, Expert
2. Age Group:
   - Checkboxes: 10-13, 14-17, 18-22, 22+
3. Duration:
   - Checkboxes: < 5 hours, 5-10 hours, 10-20 hours, 20+ hours
4. Region:
   - Checkboxes: UAE, India, Global
5. Price:
   - Radio buttons: Free, Paid, All
6. Rating:
   - Checkboxes: 4+ stars, 3+ stars
7. Clear Filters button

COURSE GRID:
Layout:
- 3 columns desktop, 2 tablet, 1 mobile
- Responsive card grid

Course Cards (public view):
Structure:
- Thumbnail (16:9 ratio)
- Badge overlays: "Beginner", "Free", "New"
- Title (bold, 2 lines max)
- Description (3 lines, truncated)
- Instructor: Avatar + name
- Metadata row:
  - Age group icon + text
  - Duration: Clock icon + hours
  - Difficulty badge
- Rating: Stars + review count
- Price: "Free" or "$XX"
- Enrollment count: "X students enrolled"
- CTA button:
  - "Enroll Now" (primary blue)
  - "Preview Free" (outline) - if preview available

Hover State:
- Card lifts
- Shadow increases
- Thumbnail scales

SORTING & RESULTS:
Top row:
- Results count: "Showing X of Y courses"
- Sort dropdown: Most Popular, Newest, Highest Rated, Price (Low to High)
- View toggle: Grid | List

PAGINATION:
- Page numbers
- Previous/Next buttons
- "Showing 1-12 of 48 courses"

CALL-TO-ACTION BANNER:
Layout:
- Between course rows (after ~12 courses)
- Full-width colored banner

Content:
- "Can't find what you're looking for?"
- "Request a course topic" button
- Or: "Join thousands of learners" + "Sign Up Free" button

EMPTY STATE (if no results):
- Illustration
- Message: "No courses found matching your filters"
- "Clear filters" button
- "Explore all courses" link

INTERACTIONS:
- Filter changes: Update URL params, trigger SSR re-fetch
- Sort: Client-side or SSR
- Search: Debounced, autocomplete dropdown
- Card click: Navigate to course detail page

SEO OPTIMIZATION:
- Meta tags for each filter/category page
- Structured data (Course schema)
- Breadcrumbs for SEO

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support
- Focus indicators
- ARIA labels

RESPONSIVE:
- Desktop: Sidebar + grid
- Mobile: Filter drawer, 1-column cards
```

---

### Public 4: Course Detail Page (Public Preview)

**v0 Prompt:**
```
Create a comprehensive public course detail page for "AI Made for All" using Next.js (SSR for SEO), React, Tailwind CSS, and shadcn/ui.

HERO SECTION:
Layout:
- Full-width banner image (course-specific)
- Dark overlay gradient
- Breadcrumb at top

Content:
- Breadcrumb: Home > Courses > [Course Title]
- Course title (large, white, bold)
- Course tagline (white, lighter)
- Badges: Dreyfus stage, Age group, Region
- Instructor: Avatar + name + "By [Instructor]"
- Rating: Stars + "(X reviews)" + "Y students"
- Last updated: Date

STICKY SIDEBAR (right, desktop):
Components:
- Course thumbnail
- Price: "Free" or "$XX" (large, highlighted)
- CTA: "Enroll Now" button (primary blue, large)
- Or: "Preview Free Module" (outline)
- Course includes:
  - X hours of video
  - Y modules
  - Z assessments
  - Certificate of completion
  - Lifetime access
- Share buttons (social icons)
- "Add to Wishlist" (heart icon)

MAIN CONTENT (left, 2/3 width):

Tab Navigation (sticky below hero):
- Overview
- Curriculum
- Instructor
- Reviews
- FAQs

TAB 1: OVERVIEW
Sections:
1. What You'll Learn:
   - Grid of learning outcomes (checkmarks)
   - 6-8 specific skills/concepts
   - E.g., "✓ Understand neural networks fundamentals"

2. Course Description:
   - Rich text content
   - May include:
     - Introduction
     - Why this matters
     - Who it's for
   - Expandable "Read more" if long

3. Prerequisites:
   - List of required knowledge
   - Links to prerequisite courses
   - Or: "No prerequisites required"

4. Age-Appropriate Content:
   - Info box: "This course is designed for ages X-Y"
   - Explanation of age-appropriate adjustments

5. Regional Content:
   - "Includes examples from UAE and India"
   - Cultural context highlighted

TAB 2: CURRICULUM
Layout:
- Accordion list of modules

Each Module:
- Module title
- Duration
- Number of lessons
- Preview badge (if free preview available)
- Expand to show lesson list

Each Lesson (in expanded module):
- Lesson title
- Lesson type icon (video, text, quiz)
- Duration
- "Preview" button (if free)
- Lock icon (if not accessible without enrollment)

Total stats at top:
- "X modules • Y lessons • Z hours"

TAB 3: INSTRUCTOR
Content:
- Instructor photo (large, circular)
- Name + title
- Bio (3-5 paragraphs)
- Credentials & experience
- Social links (LinkedIn, Twitter)
- Stats:
  - Courses taught: X
  - Students: Y
  - Reviews: Z stars
- Other courses by instructor (carousel)

TAB 4: REVIEWS
Layout:
- Overall rating (large):
  - Star average (e.g., 4.8)
  - "Based on X reviews"
- Rating breakdown (bar chart):
  - 5 stars: XX%
  - 4 stars: YY%
  - etc.

Review List:
Each review:
- User avatar + name + date
- Star rating
- Review title (optional)
- Review text
- Helpful votes: "X people found this helpful"
- "Helpful?" buttons (thumbs up/down)

Filter:
- Dropdown: All ratings, 5 stars, 4 stars, etc.

Pagination:
- "Load more reviews" button

TAB 5: FAQs
Layout:
- Accordion list

FAQ Items:
- Common questions:
  - "Is this course suitable for beginners?"
  - "Do I get a certificate?"
  - "Can I access on mobile?"
  - "What if I need help?"
  - "What's the refund policy?"

PREVIEW MODAL (triggered by "Preview Free Module"):
Layout:
- Full-screen modal
- Video player or lesson content viewer

Components:
- Module content (video, text, or interactive)
- Close button (X, top-right)
- Progress indicator (if multiple preview lessons)
- Bottom CTA:
  - "Enjoying this? Enroll Now to Continue"
  - "Enroll Now" button (primary)

ENROLLMENT FLOW (click "Enroll Now"):
If not logged in:
- Redirect to login/signup with course ID in URL
- After login: Auto-enroll or show enrollment confirmation

If logged in:
- Enrollment confirmation modal:
  - "Enroll in [Course Title]?"
  - Price summary (if paid)
  - "Confirm Enrollment" button
- Success: Redirect to course learning page

RELATED COURSES (bottom of page):
Layout:
- Heading: "Students Also Enrolled In"
- Carousel of related course cards
- Same card style as catalog

CALL-TO-ACTION BANNER:
Layout:
- Gradient background
- Centered content

Content:
- "Ready to start learning?"
- "Enroll in [Course Title]" button
- "Or preview free module" link

SCHEMA MARKUP:
- Add Course schema (schema.org/Course)
- Include: name, description, provider, instructor, aggregateRating

INTERACTIONS:
- Tab navigation: Smooth scroll to section
- Enroll: Modal or redirect
- Preview: Full-screen modal
- Share: Copy link or social share
- Wishlist: Toggle heart icon

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support
- Focus indicators
- ARIA labels

RESPONSIVE:
- Desktop: Sidebar + main content (2/3 + 1/3)
- Mobile: Stack vertically, sticky CTA bar at bottom
```

---

### Public 5: Pricing Page (if applicable)

**v0 Prompt:**
```
Create a clear, conversion-focused pricing page for "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui.

HERO SECTION:
Layout:
- Gradient background
- Centered content

Content:
- Heading: "Choose Your Learning Plan"
- Subheading: "Flexible plans for students, teachers, and professionals"
- Toggle (if multiple billing options):
  - Monthly / Yearly (with "Save 20%" badge)

PRICING TIERS:
Layout:
- 3 pricing cards (horizontal row desktop, stack mobile)
- Center card elevated (recommended plan)

Card 1: FREE
- Title: "Free"
- Price: "$0 / forever"
- Description: "Perfect for trying out AI Made for All"
- Features (checkmarks):
  ✓ Access to 10 free courses
  ✓ Basic progress tracking
  ✓ Community Q&A access
  ✓ Certificates for free courses
  ✗ Full course library
  ✗ Advanced analytics
  ✗ Priority support
- CTA: "Get Started Free" (outline button)
- Note: "No credit card required"

Card 2: PRO (recommended):
- Badge: "Most Popular"
- Title: "Pro"
- Price: "$9.99 / month" (or "$99 / year" if yearly selected)
- Savings: "Save $20/year" (if yearly)
- Description: "For serious learners"
- Features (checkmarks):
  ✓ Everything in Free
  ✓ Full access to 50+ courses
  ✓ Advanced analytics dashboard
  ✓ Downloadable resources
  ✓ Priority Q&A responses
  ✓ Ad-free experience
  ✓ Early access to new courses
- CTA: "Start Free Trial" (primary blue, large)
- Note: "14-day free trial • Cancel anytime"

Card 3: SCHOOL / ENTERPRISE
- Title: "Schools & Teams"
- Price: "Custom Pricing"
- Description: "For schools and organizations"
- Features (checkmarks):
  ✓ Everything in Pro
  ✓ Bulk student licenses
  ✓ Admin dashboard
  ✓ Class management tools
  ✓ Custom branding (optional)
  ✓ Dedicated support
  ✓ LMS integration
  ✓ Custom content (optional)
- CTA: "Contact Sales" (outline button)

Design:
- Recommended plan: Larger, colored border, shadow
- Feature checkmarks: Green for included, gray X for not included
- Hover: Card lifts slightly

COMPARISON TABLE (below cards):
Layout:
- Full-width table
- Sticky header on scroll

Columns:
- Feature (left)
- Free
- Pro
- School/Enterprise

Rows (categories):
1. Courses:
   - Number of courses
   - Course types
   - New course access
2. Learning:
   - Progress tracking
   - Certificates
   - Offline access
3. Community:
   - Q&A access
   - Peer learning
   - Priority responses
4. Analytics:
   - Basic analytics
   - Advanced analytics
   - Reporting
5. Support:
   - Email support
   - Priority support
   - Dedicated account manager

Mobile: Horizontal scroll or accordion

FAQs SECTION:
Layout:
- White background
- Centered, max-width 900px

Heading: "Frequently Asked Questions"

Accordion Items:
- "Can I switch plans later?" → Yes, upgrade or downgrade anytime
- "What payment methods do you accept?" → Credit cards, PayPal, etc.
- "Is there a free trial for Pro?" → Yes, 14 days, no credit card required
- "What's your refund policy?" → 30-day money-back guarantee
- "Do you offer student discounts?" → Yes, 50% off Pro with valid student ID
- "Can I cancel anytime?" → Yes, cancel anytime with no fees
- "Do unused courses roll over?" → Yes, lifetime access to enrolled courses

TRUST INDICATORS:
Layout:
- Light blue background
- Centered content

Elements:
- "Trusted by 10,000+ learners"
- Security badges: SSL, PCI-DSS compliant, COPPA compliant
- Logos: Payment providers (Visa, Mastercard, PayPal)
- Guarantee: "30-day money-back guarantee"

CALL-TO-ACTION:
Layout:
- Gradient background
- Centered content

Content:
- Heading: "Ready to Start Learning?"
- Subheading: "Join thousands of learners building AI skills"
- CTA: "Start Free Trial" (large button)
- Note: "No credit card required for free plan"

INTERACTIONS:
- Toggle billing: Updates prices dynamically
- Plan selection: Scroll to signup or open modal
- FAQ accordion: Expand/collapse

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support
- Focus indicators
- ARIA labels

RESPONSIVE:
- Desktop: 3-column pricing cards
- Mobile: Stack cards vertically
```

---

### Public 6: Blog / Resources Page

**v0 Prompt:**
```
Create a blog/resources page for "AI Made for All" using Next.js (SSR/SSG for SEO), React, Tailwind CSS, and shadcn/ui.

HERO SECTION:
Layout:
- Light gradient background
- Centered content

Content:
- Heading: "AI Learning Resources"
- Subheading: "Guides, articles, and insights to support your AI education journey"
- Search bar (with icon):
  - Placeholder: "Search articles..."

FEATURED ARTICLE:
Layout:
- Large card (full-width or 2/3 width)
- Horizontal layout (image left, content right on desktop)

Content:
- "Featured" badge
- Large thumbnail image
- Category badge (e.g., "AI Ethics", "Beginner Guide")
- Article title (large, bold)
- Excerpt (3-4 lines)
- Author: Avatar + name + date
- Read time: "5 min read"
- CTA: "Read More" button

CATEGORIES / FILTERS:
Layout:
- Horizontal tabs or pills

Categories:
- All
- Beginner Guides
- AI Ethics
- Teaching Tips
- Parent Resources
- Career Advice
- Industry Insights

ARTICLE GRID:
Layout:
- 3 columns desktop, 2 tablet, 1 mobile
- Card-based layout

Article Cards:
- Thumbnail (16:9 ratio)
- Category badge (colored)
- Title (bold, 2 lines max)
- Excerpt (3 lines, gray)
- Author: Small avatar + name
- Date + read time
- CTA: "Read More →"

Hover:
- Card lifts
- Shadow increases

SIDEBAR (desktop only, right side):
Sections:
1. Popular Articles:
   - List of top 5 articles
   - Title + read count
2. Categories:
   - List with post counts
3. Newsletter Signup:
   - Heading: "Stay Updated"
   - Email input
   - "Subscribe" button
   - Privacy note

PAGINATION:
- Page numbers
- Previous/Next buttons
- "Load More" button (alternative)

ARTICLE DETAIL PAGE:
Layout:
- Hero image (full-width)
- Article content (centered, max-width 800px)
- Sidebar with related articles

Content:
- Breadcrumb: Home > Blog > [Category] > [Title]
- Title (large, bold)
- Byline: Author avatar + name + date + read time
- Share buttons (social icons)
- Rich text content:
  - Headings (H2, H3)
  - Paragraphs
  - Images (with captions)
  - Quotes (blockquote style)
  - Lists (bulleted, numbered)
  - Code blocks (if applicable)
  - Callouts (info, tip, warning boxes)
- Table of contents (sticky sidebar, auto-generated from H2s)

Bottom of Article:
- Author bio card:
  - Photo + name + title
  - Short bio
  - Social links
- Tags: Clickable tags
- Related articles (3 cards)
- Comments section (optional)
- Newsletter signup CTA

INTERACTIONS:
- Search: Debounced, autocomplete
- Filter by category: Updates grid
- Share: Copy link or social share
- Table of contents: Smooth scroll to section

SEO:
- Meta tags (title, description, OG image)
- Structured data (Article schema)
- Canonical URLs

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support
- Alt text for images
- Focus indicators

RESPONSIVE:
- Desktop: Sidebar + content
- Mobile: Stack vertically, hide sidebar
```

---

### Public 7: Contact / Support Page

**v0 Prompt:**
```
Create a contact/support page for "AI Made for All" using Next.js, React, Tailwind CSS, and shadcn/ui.

HERO SECTION:
Layout:
- Light background
- Centered content

Content:
- Heading: "We're Here to Help"
- Subheading: "Get in touch with our team or find answers in our help center"

CONTACT OPTIONS:
Layout:
- 3 large cards (row desktop, stack mobile)

Cards:
1. Help Center:
   - Icon: Book/question mark
   - Heading: "Visit Help Center"
   - Description: "Browse FAQs and guides"
   - CTA: "Browse Articles" button
   - Popular topics preview

2. Email Support:
   - Icon: Envelope
   - Heading: "Email Us"
   - Description: "We typically respond within 24 hours"
   - Email: support@aimadeforall.com (clickable)
   - CTA: "Send Email" button

3. Live Chat (if available):
   - Icon: Message bubble
   - Heading: "Live Chat"
   - Description: "Chat with our team"
   - Status: "Online now" (green dot)
   - CTA: "Start Chat" button

CONTACT FORM SECTION:
Layout:
- White background
- Two-column layout (form left, info right)

Form (left):
- Heading: "Send Us a Message"
- Fields:
  1. Name (text input, required)
  2. Email (email input, required)
  3. Role: Dropdown (Student, Teacher, Parent, Professional, Other)
  4. Subject: Dropdown (General Inquiry, Technical Support, Billing, Course Content, Partnership)
  5. Message: Textarea (required, min 50 characters)
  6. Attachments: File upload (optional, max 5MB)
  7. Checkbox: "I agree to the Privacy Policy"
- CTA: "Send Message" button (primary blue)
- Note: "We'll respond within 1-2 business days"

Success State:
- Form replaced with:
  - Green checkmark icon
  - "Message Sent!"
  - "We'll get back to you soon at [email]"
  - "Return to Home" button

Contact Info (right):
- Office address (if applicable)
- Email: support@aimadeforall.com
- Phone (if applicable)
- Business hours
- Social media links

FAQs SECTION:
Layout:
- Light background
- Centered content

Heading: "Frequently Asked Questions"

Categories (tabs):
- General
- Technical
- Billing
- Courses

Accordion items (5-7 per category):
- Question → Answer
- "Still have questions? Contact us" link

ACCESSIBILITY & SUPPORT:
Layout:
- White background card

Content:
- Heading: "Accessibility Support"
- Description: "We're committed to making our platform accessible to everyone"
- Links:
  - Report Accessibility Issue
  - Request Accommodation
  - View Accessibility Statement

FEEDBACK SECTION:
Layout:
- Gradient background
- Centered content

Content:
- Heading: "Help Us Improve"
- Description: "Share your feedback to make AI Made for All better"
- CTA: "Give Feedback" button (opens feedback form or survey)

INTERACTIONS:
- Form validation: Real-time validation
- Submit: Shows loading state, then success
- Email click: Opens default email client
- Chat: Opens chat widget
- FAQ search: Filter questions

ACCESSIBILITY:
- Keyboard navigation
- Screen reader support
- Form labels properly associated
- Focus indicators

RESPONSIVE:
- Desktop: Two-column layouts
- Mobile: Stack vertically
```

---

## Summary: Complete UI Prompt Library

**Total Flows Created:** 32+ detailed UI prompts

**Public-Facing Pages (NEW):**
- ✅ Homepage / Landing Page
- ✅ About Us Page
- ✅ Public Course Catalog (Enhanced)
- ✅ Course Detail Page (Public Preview)
- ✅ Pricing Page
- ✅ Blog / Resources Page
- ✅ Contact / Support Page

**Authenticated User Flows:**
- ✅ Epic 2: Authentication (5 flows)
- ✅ Epic 3: Course Content (3 flows)
- ✅ Epic 4: Module Delivery (2 flows)
- ✅ Epic 5: Assessments (3 flows)
- ✅ Epic 6: Dreyfus & Certificates (2 flows)
- ✅ Epic 7: Q&A (3 flows)
- ✅ Epic 8: Teacher Resources (2 flows)
- ✅ Epic 9: Analytics (2 flows)
- ✅ Epic 10: Accessibility (1 flow)

**Next Steps:**
1. **Public website first:** Start with Homepage, About, Course Catalog for SEO
2. **Copy prompts to v0.dev:** Generate components for each flow
3. **Maintain design consistency:** Apply design system (colors, fonts, spacing)
4. **Integrate into Next.js:** Use SSR for public pages, SPA for authenticated flows
5. **Test across devices:** Ensure responsive design works

Each prompt includes:
- Complete layout specifications
- Component details
- Interaction patterns
- SEO considerations (for public pages)
- Accessibility requirements
- Responsive behavior
- Design system alignment

---
