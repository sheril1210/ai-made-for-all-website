# Component Strategy

### Design System Components

**Available from ShadCN UI:**
- **Form Components:** Button, Input, Textarea, Select, Checkbox, Radio Group, Switch, Label
- **Layout Components:** Card, Separator, Sheet, Dialog, Drawer, Tabs, Accordion
- **Feedback Components:** Toast, Alert, Alert Dialog, Progress, Skeleton, Badge
- **Navigation Components:** Breadcrumb, Navigation Menu, Dropdown Menu, Command (search)
- **Data Display:** Table, Avatar, Tooltip, Popover
- **Overlay Components:** Dialog, Sheet, Popover, Tooltip

**Components Needed for AI Made for All:**
Based on user journeys and design direction, we need:

1. **Dreyfus Progression Visualizer** - Custom component for Dreyfus stage visualization
2. **Module Progress Tracker** - Custom progress component for module completion
3. **Assessment Interface** - Custom assessment form with autosave
4. **Q&A Thread Component** - Custom threaded Q&A interface
5. **Certificate Display** - Custom certificate preview and download
6. **Role-Specific Dashboard Cards** - Custom dashboard widgets
7. **Course Module Viewer** - Custom content viewer with video/text/examples
8. **Parent Progress Visualization** - Custom simple progress displays
9. **Teacher Class Analytics** - Custom analytics widgets
10. **Autosave Indicator** - Custom autosave status component

**Gap Analysis:**
- **Dreyfus Visualization:** Not available in ShadCN (custom component required)
- **Assessment Autosave:** ShadCN forms don't include autosave UI (custom component required)
- **Module Content Viewer:** Needs custom video/text/examples layout (custom component required)
- **Q&A Threading:** ShadCN doesn't include threaded discussion components (custom component required)
- **Progress Visualizations:** ShadCN Progress is basic; need richer visualizations (custom component required)
- **Certificate Display:** Not available in ShadCN (custom component required)
- **Role-Specific Dashboards:** Need custom dashboard layouts (custom components required)

---

### Custom Components

#### 1. Dreyfus Progression Visualizer

**Purpose:** Visualize student progression through Dreyfus stages (Beginner → Intermediate → Competent → Proficient → Expert)

**Content:**
- Current Dreyfus stage indicator
- Progress toward next stage
- Visual stage tree/roadmap
- Stage descriptions

**Actions:**
- View current stage
- See progress to next stage
- View stage requirements
- Navigate to relevant courses

**States:**
- Default: Current stage highlighted
- Hover: Show stage details
- Active: Animated level-up state
- Completed: Stage unlocked with celebration

**Variants:**
- **Compact:** Dashboard widget (small)
- **Full:** Dedicated progression page (large)
- **Inline:** Embedded in course view (medium)

**Accessibility:**
- ARIA labels for each stage
- Keyboard navigation between stages
- Screen reader announcements for level-ups
- High contrast mode support

---

#### 2. Module Progress Tracker

**Purpose:** Show progress through a course module with clear completion indicators

**Content:**
- Module completion percentage
- Completed sections list
- Remaining sections list
- Time estimates

**Actions:**
- View module overview
- Jump to specific section
- Mark section complete
- Continue from last position

**States:**
- Not Started: Gray, 0%
- In Progress: Blue, partial fill
- Completed: Green, 100%
- Locked: Disabled (prerequisite not met)

**Variants:**
- **Linear:** Simple progress bar (dashboard)
- **Detailed:** Section-by-section breakdown (module view)
- **Compact:** Minimal progress indicator (navigation)

**Accessibility:**
- Progress announced to screen readers
- Keyboard navigation for section selection
- Clear visual and text indicators

---

#### 3. Assessment Interface

**Purpose:** Deliver assessments with autosave, multiple question types, and immediate feedback

**Content:**
- Question text and instructions
- Answer options (MCQ) or text input (short answer)
- Autosave indicator
- Question navigation
- Submit button

**Actions:**
- Answer questions
- Navigate between questions
- Review answers before submit
- Submit assessment
- Retry with hints (if failed)

**States:**
- Default: Question displayed, ready for answer
- Answered: Answer selected/entered, autosaved
- Reviewing: Review mode before submit
- Submitting: Loading state
- Submitted: Results displayed
- Failed: Retry option with hints

**Variants:**
- **MCQ:** Multiple choice with radio buttons
- **Short Answer:** Text input with character count
- **File Upload:** Document submission interface
- **Scenario-Based:** Context-rich questions for professionals

**Accessibility:**
- Clear question labels
- Keyboard navigation between questions
- Autosave status announced
- Error messages for invalid submissions
- Screen reader support for all question types

---

#### 4. Q&A Thread Component

**Purpose:** Module-level Q&A with threading, search, and moderation

**Content:**
- Question text and author
- Threaded replies
- Search functionality
- Moderation controls (teachers/admins)

**Actions:**
- Post new question
- Reply to question/answer
- Search existing questions
- Upvote helpful answers
- Flag inappropriate content (moderation)

**States:**
- Default: Question list displayed
- Expanded: Question with replies visible
- Searching: Search results displayed
- Posting: New question form
- Moderating: Moderation queue (teachers)

**Variants:**
- **Student View:** Post and view questions/answers
- **Teacher View:** Includes moderation controls
- **Parent View:** Read-only, child's questions highlighted

**Accessibility:**
- Clear thread hierarchy
- Keyboard navigation
- Screen reader announcements for new answers
- Focus management for modals

---

#### 5. Certificate Display

**Purpose:** Display and download earned certificates with celebration

**Content:**
- Certificate preview
- Student name
- Course name
- Completion date
- Dreyfus level achieved
- Download button

**Actions:**
- View certificate preview
- Download PDF
- Share certificate (future)

**States:**
- Default: Certificate preview displayed
- Downloading: Loading state
- Downloaded: Success confirmation
- Celebrating: Initial display animation

**Variants:**
- **Preview:** Small preview card (dashboard)
- **Full View:** Full certificate display (dedicated page)
- **Download Ready:** Certificate available notification

**Accessibility:**
- Alt text for certificate image
- Download link clearly labeled
- Success message announced

---

#### 6. Role-Specific Dashboard Cards

**Purpose:** Custom dashboard widgets for each user role

**Content (varies by role):**
- **Student:** Current course, progress, next module, Dreyfus level
- **Teacher:** Class progress, lesson plans, moderation queue
- **Parent:** Child progress, certificates, activity summary
- **Professional:** Course catalog, enrolled courses, certificates

**Actions:**
- Navigate to relevant content
- Quick actions (Continue Learning, View Progress, etc.)
- View summaries and statistics

**States:**
- Default: Card displayed with content
- Hover: Highlighted, show actions
- Loading: Skeleton state
- Empty: Empty state with CTA

**Variants:**
- **Student Card:** Progress-focused, motivational
- **Teacher Card:** Analytics-focused, efficient
- **Parent Card:** Simple, reassuring
- **Professional Card:** Professional, achievement-focused

**Accessibility:**
- Clear card labels
- Keyboard navigation
- Screen reader summaries
- High contrast support

---

#### 7. Course Module Viewer

**Purpose:** Display course module content (video, text, examples) with navigation

**Content:**
- Video player (if video content)
- Text content with formatting
- Code examples (if applicable)
- Navigation to next/previous sections

**Actions:**
- Play/pause video
- Navigate between sections
- Mark section complete
- Continue to next section

**States:**
- Loading: Content loading
- Playing: Video playing
- Paused: Video paused
- Completed: Section marked complete
- Locked: Section not yet accessible

**Variants:**
- **Video Module:** Video player with transcript
- **Text Module:** Formatted text with images
- **Example Module:** Code examples with explanations
- **Mixed Module:** Combination of content types

**Accessibility:**
- Video captions
- Keyboard controls for video
- Screen reader support for text content
- Focus management for navigation

---

#### 8. Parent Progress Visualization

**Purpose:** Simple, non-technical progress displays for parents

**Content:**
- Progress bars (simple visualizations)
- Completion indicators (icons: ✓/✗)
- Dreyfus level badge
- Activity summary

**Actions:**
- View detailed progress (expandable)
- Download certificates
- Access support tips

**States:**
- Default: Summary view
- Expanded: Detailed view
- Empty: No progress yet

**Variants:**
- **Weekly Summary:** Weekly progress overview
- **Course Progress:** Per-course progress
- **Activity Feed:** Recent activity timeline

**Accessibility:**
- Simple, clear visualizations
- Text alternatives for icons
- Screen reader summaries
- Non-technical language

---

#### 9. Teacher Class Analytics

**Purpose:** Analytics widgets for teachers to track class progress

**Content:**
- Class-wide statistics
- Individual student progress
- Completion rates
- Average scores
- Students needing support

**Actions:**
- Filter by student
- View individual student details
- Export reports (future)
- Identify support needs

**States:**
- Default: Class overview
- Filtered: Individual student view
- Loading: Data loading
- Empty: No data available

**Variants:**
- **Class Overview:** Aggregated statistics
- **Student Detail:** Individual student view
- **Comparison View:** Compare students (future)

**Accessibility:**
- Clear data labels
- Keyboard navigation
- Screen reader summaries
- High contrast charts

---

#### 10. Autosave Indicator

**Purpose:** Show autosave status for assessments and text inputs

**Content:**
- Autosave status (Saving... / Saved / Error)
- Last saved timestamp (optional)

**Actions:**
- Display status only (no user action)

**States:**
- Saving: "Saving..." (animated)
- Saved: "Saved" (checkmark)
- Error: "Save failed" (retry option)

**Variants:**
- **Inline:** Small indicator next to input
- **Toast:** Toast notification for save status
- **Status Bar:** Persistent status bar (assessment view)

**Accessibility:**
- Status announced to screen readers
- Clear visual indicators
- Error recovery options

---

### Component Implementation Strategy

**Foundation Components (from ShadCN):**
- **Buttons:** All CTA buttons, navigation buttons
- **Cards:** Dashboard cards, course cards, certificate cards
- **Inputs:** Form inputs, text areas, file uploads
- **Dialogs:** Modals, confirmations, course previews
- **Progress:** Base progress bars (enhanced for custom use)
- **Tabs:** Course module navigation, dashboard sections
- **Toast:** Notifications, autosave confirmations
- **Skeleton:** Loading states for all content

**Custom Components (designed above):**
- **Dreyfus Progression Visualizer:** Core differentiator, motivational
- **Module Progress Tracker:** Essential for core learning loop
- **Assessment Interface:** Critical for assessment flow
- **Q&A Thread Component:** Peer learning support
- **Certificate Display:** Achievement recognition
- **Role-Specific Dashboard Cards:** Multi-audience support
- **Course Module Viewer:** Content delivery
- **Parent Progress Visualization:** Parent engagement
- **Teacher Class Analytics:** Teacher efficiency
- **Autosave Indicator:** Reduces anxiety, builds trust

**Implementation Approach:**
- Build custom components using ShadCN design tokens
- Ensure consistency with established patterns
- Follow accessibility best practices (WCAG 2.1 AA)
- Create reusable patterns for common use cases
- Use Tailwind utilities for styling
- TypeScript for type safety

---

### Implementation Roadmap

**Phase 1 - Core Components (MVP Critical):**
- **Module Progress Tracker** - Needed for core learning loop
- **Assessment Interface** - Critical for assessment flow
- **Course Module Viewer** - Essential for content delivery
- **Autosave Indicator** - Reduces friction, builds trust
- **Role-Specific Dashboard Cards** - Foundation for all dashboards

**Phase 2 - Supporting Components (MVP Important):**
- **Dreyfus Progression Visualizer** - Core differentiator, motivational
- **Q&A Thread Component** - Peer learning support
- **Certificate Display** - Achievement recognition
- **Parent Progress Visualization** - Parent engagement

**Phase 3 - Enhancement Components (Post-MVP):**
- **Teacher Class Analytics** - Advanced analytics (can start with basic ShadCN components)
- **Enhanced Progress Visualizations** - Richer progress displays
- **Advanced Certificate Features** - Sharing, verification

This roadmap prioritizes development based on user journey criticality and MVP requirements.

---
