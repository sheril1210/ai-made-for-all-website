# Core User Experience

### Defining Experience

**The Core Loop: Module → Assessment → Progress Update → Next Module**

The platform's primary interaction loop centers on module completion. Everything else supports this flow. Users must be able to move through lessons smoothly, with assessment completion as the critical path that must be frictionless. The core interaction that defines platform stickiness is the module interaction UX: scroll → watch → read → quiz → progress. If this feels smooth and rewarding, students stay, teachers adopt, parents trust, and professionals complete.

**The Golden Path (First-Time User Success - 5-Minute Goal):**

1. **Onboarding** → Role selection → Dashboard (instant)
2. **Course Discovery** → Enrollment (one click)
3. **Module Delivery** → First module completion (smooth, guided)
4. **Assessment** → Immediate feedback → Progress animation
5. **Positive Reinforcement** → "You mastered this!" → Dreyfus progress visible

Every new user must complete their first module within 5 minutes and feel successful.

### Platform Strategy

**Primary Platform:** Web Application (Next.js App Router)
- **Architecture:** Hybrid SPA/SSR
- **Rendering:** SPA for authenticated experiences, SSR for public pages
- **Responsive:** Desktop primary, tablet secondary, mobile tertiary

**Input Model:**
- **Primary:** Mouse & Keyboard (desktop)
- **Secondary:** Touch (tablet/mobile)
- **Design Priority:** Desktop → Tablet → Mobile (support but don't optimize for MVP)

**Offline Functionality:**
- **MVP:** Not required
- **Future:** Consider for Phase 2+ (offline module viewing)

**Device-Specific Features (MVP Only):**
- Email notifications (Supabase)
- Local autosave (browser storage)
- File uploads (admin/teacher lesson resources)

### Effortless Interactions

**Must Feel Natural (Zero Thought Required):**
- Starting a course
- Continuing a course
- Submitting an assessment
- Navigating modules
- Viewing progress

**Automatic Behaviors (No User Intervention):**
- Progress autosave
- Assessment autosave
- Dreyfus stage updates
- Certificate generation after completion
- Module completion tracking

**Delight-Creating Interactions:**
- Instant feedback after assessments
- "You mastered this!" messages
- "Try again with a hint" guidance
- Immediate, encouraging, visual responses

**Anti-Frictions (What We Eliminate):**
- ❌ "Submit Module" buttons → Auto-progress
- ❌ Complex navigation menus → Simple, clear paths
- ❌ Manual progress logging → Automatic tracking
- ❌ Hidden course materials → Everything visible
- ❌ Multi-page assessment forms → Single-page, autosave
- ❌ Overwhelming dashboards → Clean, focused views
- ❌ Too many clicks to start → One-click learning
- ❌ Confusing module navigation → Linear, clear progression
- ❌ Slow assessment pages → Instant loading
- ❌ Poor progress visualization → Clear, animated indicators
- ❌ Help content buried → Contextual, accessible

**Design Rule:** If it requires thinking, clicking, or waiting unnecessarily, remove it.

### Critical Success Moments

**1. "This is Better" Moment:**
- User completes first module effortlessly
- Dreyfus progress bar animates
- Immediate positive reinforcement
- **This is the psychological hook**

**2. Success Moments:**
- Completing a module
- Passing an assessment
- Seeing Dreyfus progression
- Earning a certificate

**3. Never-Fail Interactions:**
- Module loading
- Assessment loading
- Assessment submission
- Progress updates
- Certificate generation

**4. Make-or-Break Flows:**
- Onboarding → Role selection → Dashboard
- Course discovery → Enrollment
- Module delivery → Assessment → Progression
- Certificate generation
- Parent dashboard (child progress)
- Teacher dashboard (classroom progress)

**5. First-Time User Success:**
- Complete first module within 5 minutes of signup
- Receive immediate positive reinforcement
- **This is the retention catalyst**

### Experience Principles

**The Core UX Laws:**

**1. Instant Loading Law**
- Module pages: <2 seconds
- Assessment pages: <1.5 seconds
- Dashboard: <2 seconds
- Any delay breaks trust

**2. Zero-Thought Navigation Law**
- Users should never think about:
  - Where they left off (always visible)
  - How to continue (one button)
  - How to submit (automatic or obvious)
  - How to see progress (always accessible)

**3. Autosave Everything Law**
- Progress autosave (continuous)
- Assessment answers autosave (as typing)
- Module completion autosave (automatic)
- No "Save" buttons required

**4. Immediate Feedback Law**
- Assessment results: instant
- Progress updates: immediate
- Dreyfus progression: animated and visible
- Certificate generation: automatic upon completion

**5. One-Click Continuation Law**
- Resume learning: one click from dashboard
- Continue module: one click from course
- Next module: automatic progression
- No hunting, no confusion

**Role-Specific UX Anchors:**

**Students (Primary Users):**
- **Anchor:** Module completion flow
- **Critical Path:** Module → Assessment → Progress → Certificate
- **Success Moment:** Dreyfus progression animation
- **Retention Hook:** "Continue Learning" button always visible

**Teachers:**
- **Anchor:** Lesson plan access + student progress visibility
- **Critical Path:** Dashboard → Lesson Plans OR Dashboard → Class Progress
- **Success Moment:** Downloading usable lesson plan in <30 seconds
- **Retention Hook:** Weekly progress insights

**Parents:**
- **Anchor:** Child progress dashboard (read-only, simple)
- **Critical Path:** Dashboard → Child Progress → Certificates
- **Success Moment:** Understanding child's learning at a glance
- **Retention Hook:** Weekly engagement notifications

**Professionals:**
- **Anchor:** Course completion + certificate achievement
- **Critical Path:** Course → Modules → Assessment → Certificate
- **Success Moment:** Earning recognizable certificate
- **Retention Hook:** Career-relevant skill tracking

**Accessibility-First Rules:**

**WCAG 2.1 AA Compliance (Non-Negotiable):**
- **Keyboard Navigation:** All interactions keyboard-accessible
- **Screen Reader Support:** All content properly labeled
- **Video Captions:** All videos have accurate captions
- **Dyslexia-Friendly:** Toggle for letter spacing, font options, high contrast
- **Color Contrast:** WCAG AA standards (4.5:1 normal, 3:1 large text)
- **Focus Indicators:** Clear, visible focus states
- **Touch Targets:** Minimum 44x44px for all interactive elements

**Design Rule:** Accessibility is not optional—it's the foundation of inclusive education.

**Dreyfus Visualization Principles:**

**1. Always Visible**
- Dreyfus stage displayed on dashboard
- Progress indicator shows current stage
- Next stage requirements clearly shown

**2. Animated Progression**
- Stage advancement triggers animation
- Visual celebration on progression
- Progress bar fills smoothly

**3. Clear Requirements**
- What's needed to advance is explicit
- Progress toward next stage is measurable
- Completion criteria are transparent

**4. Motivational Design**
- Progression feels rewarding
- Visual feedback is immediate
- Achievement is celebrated

**Design Rule:** Dreyfus progression must be tangible, motivating, and always visible.
