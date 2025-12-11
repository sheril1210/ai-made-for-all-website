# UX Consistency Patterns

### Button Hierarchy

**When to Use:** All user actions requiring explicit user interaction

**Visual Design:**
- **Primary:** Blue 600 background, white text, rounded-md, shadow-sm
- **Secondary:** White background, blue 600 border, blue 600 text, rounded-md
- **Tertiary:** Transparent background, blue 600 text, no border
- **Destructive:** Red 600 background, white text (for delete/remove actions)

**Behavior:**
- **Primary:** One per screen, most important action (e.g., "Continue Learning", "Submit Assessment")
- **Secondary:** Alternative actions (e.g., "Cancel", "Back")
- **Tertiary:** Less critical actions (e.g., "Learn More", "View Details")
- **Destructive:** Destructive actions (e.g., "Delete", "Remove")

**Accessibility:**
- Minimum touch target: 44x44px
- Keyboard focus: Visible focus ring (blue 500, 2px)
- ARIA labels for icon-only buttons
- Loading states: Disabled with spinner

**Mobile Considerations:**
- Larger touch targets on mobile (48x48px minimum)
- Full-width buttons on mobile for primary actions
- Stack vertically on small screens

**Variants:**
- **Size:** Small (sm), Medium (md - default), Large (lg)
- **State:** Default, Hover, Active, Disabled, Loading
- **Icon:** Icon-only, Icon + Text, Text-only

---

### Feedback Patterns

**When to Use:** Provide user feedback for actions, errors, warnings, and information

**Visual Design:**
- **Success:** Green background (emerald 50), green text (emerald 700), checkmark icon
- **Error:** Red background (red 50), red text (red 700), X icon
- **Warning:** Amber background (amber 50), amber text (amber 700), warning icon
- **Info:** Blue background (blue 50), blue text (blue 700), info icon

**Behavior:**
- **Toast notifications:** Auto-dismiss after 5 seconds (user can dismiss manually)
- **Inline feedback:** Appears next to form fields, persists until resolved
- **Banner feedback:** Appears at top of page for critical messages
- **Modal feedback:** For critical confirmations (delete, submit assessment)

**Accessibility:**
- Screen reader announcements for all feedback
- ARIA live regions for dynamic content
- High contrast for error states
- Focus management for modal feedback

**Mobile Considerations:**
- Toast notifications: Bottom of screen on mobile
- Inline feedback: Below form fields on mobile
- Banner feedback: Full-width on mobile

**Examples:**
- **Success:** "Module completed! Great job!"
- **Error:** "Please check your answer and try again"
- **Warning:** "Your progress will be saved automatically"
- **Info:** "New answer posted to your question"

---

### Form Patterns

**When to Use:** All data input scenarios (assessments, Q&A, course enrollment)

**Visual Design:**
- **Input fields:** White background, neutral 200 border, rounded-md, focus: blue 500 border
- **Labels:** Above input, neutral 900 text, required indicator (*) in red
- **Help text:** Below input, neutral 600 text, small size
- **Error states:** Red border, red text for error message

**Behavior:**
- **Autosave:** For assessments and long-form inputs (show "Saving..." → "Saved")
- **Validation:** Real-time for format (email, URL), on blur for required fields
- **Error display:** Inline below field, clear and actionable
- **Success state:** Green checkmark when valid

**Accessibility:**
- Labels associated with inputs (for/id)
- Error messages announced to screen readers
- Required fields indicated visually and in ARIA
- Keyboard navigation through all fields

**Mobile Considerations:**
- Full-width inputs on mobile
- Appropriate input types (email, tel, number)
- Large touch targets for checkboxes/radios
- Autosave indicator always visible

**Variants:**
- **Text input:** Single-line text
- **Textarea:** Multi-line text (with character count)
- **Select:** Dropdown selection
- **Radio group:** Single selection from options
- **Checkbox group:** Multiple selections
- **File upload:** Document/image upload

---

### Navigation Patterns

**When to Use:** All navigation scenarios (dashboard, course, module navigation)

**Visual Design:**
- **Primary navigation:** Horizontal top bar (desktop), hamburger menu (mobile)
- **Breadcrumbs:** Below primary nav, shows current location
- **Sidebar navigation:** For course modules (desktop), drawer (mobile)
- **Pagination:** For multi-page content

**Behavior:**
- **Dashboard-first:** All journeys start from role-specific dashboard
- **Continue Learning:** Primary CTA on student dashboard (one-click to content)
- **Breadcrumbs:** Clickable path back to parent pages
- **Module navigation:** Previous/Next buttons, module list sidebar

**Accessibility:**
- Keyboard navigation: Tab through links, Enter to activate
- Skip links: Skip to main content
- ARIA labels: Clear labels for navigation items
- Focus indicators: Visible focus states

**Mobile Considerations:**
- Hamburger menu for primary navigation
- Bottom navigation bar for key actions (mobile)
- Swipe gestures for module navigation (optional)
- Drawer for sidebar content

**Variants:**
- **Top navigation:** Primary site navigation
- **Sidebar navigation:** Course/module navigation
- **Breadcrumbs:** Location indicator
- **Pagination:** Multi-page navigation
- **Tab navigation:** Section switching

---

### Modal and Overlay Patterns

**When to Use:** Confirmations, course previews, detailed views

**Visual Design:**
- **Modal:** Centered overlay, white background, rounded-lg, shadow-xl
- **Backdrop:** Semi-transparent black (50% opacity)
- **Close button:** Top-right corner, X icon
- **Header:** Title with optional description

**Behavior:**
- **Open:** Animate in (fade + slide)
- **Close:** Click backdrop, close button, or Escape key
- **Focus trap:** Keyboard focus stays within modal
- **Scroll:** Modal content scrolls if too tall

**Accessibility:**
- ARIA modal role
- Focus management: Focus moves to modal on open, returns on close
- Escape key: Closes modal
- Screen reader: Announces modal title on open

**Mobile Considerations:**
- Full-screen on mobile (not centered)
- Swipe down to close (optional)
- Bottom sheet for mobile actions (alternative pattern)

**Variants:**
- **Confirmation modal:** Yes/No actions
- **Information modal:** Display-only content
- **Form modal:** Input form in modal
- **Full-screen overlay:** Mobile pattern

---

### Empty States and Loading States

**When to Use:** No content available, content loading

**Visual Design:**
- **Empty state:** Illustration/icon, heading, description, CTA button
- **Loading state:** Skeleton screens matching content layout
- **Spinner:** For inline loading (assessments, submissions)

**Behavior:**
- **Empty state:** Helpful message, clear next action
- **Loading state:** Show immediately, prevent layout shift
- **Progressive loading:** Load critical content first

**Accessibility:**
- Empty state: Screen reader announces message and CTA
- Loading state: ARIA live region announces loading status
- Skeleton screens: Not announced (visual only)

**Mobile Considerations:**
- Simplified empty state illustrations on mobile
- Skeleton screens: Match mobile layout
- Loading spinners: Appropriate size for mobile

**Examples:**
- **Empty state:** "No courses enrolled yet. Browse courses to get started."
- **Loading state:** Skeleton cards for course list
- **Inline loading:** Spinner in button during submission

---

### Search and Filtering Patterns

**When to Use:** Q&A search, course catalog, lesson plan library

**Visual Design:**
- **Search input:** With search icon, rounded-md, clear button when active
- **Filter chips:** Selected state highlighted (blue background)
- **Results:** Clear result count, highlighted search terms

**Behavior:**
- **Search:** Real-time results (debounced), clear button appears when text entered
- **Filters:** Apply immediately, show active filter count
- **Results:** Highlight matching terms, show "No results" state

**Accessibility:**
- Search input: ARIA label "Search [content type]"
- Results: ARIA live region announces result count
- Keyboard: Tab to search, Enter to search, Escape to clear
- Screen reader: Announces result count and highlights

**Mobile Considerations:**
- Full-width search on mobile
- Filter drawer on mobile (instead of sidebar)
- Results: Stack vertically on mobile

**Variants:**
- **Simple search:** Single search input
- **Advanced search:** Multiple filters
- **Filter sidebar:** Desktop pattern
- **Filter drawer:** Mobile pattern

---

### Pattern Integration with ShadCN UI

**How Patterns Complement ShadCN:**
- Use ShadCN Button component with custom variants for hierarchy
- Use ShadCN Toast component for feedback patterns
- Use ShadCN Form components with custom validation patterns
- Use ShadCN Dialog component for modal patterns
- Use ShadCN Skeleton component for loading states
- Use ShadCN Command component for search patterns

**Custom Pattern Rules:**
- **Age-appropriate language:** Simpler for younger users, professional for adults
- **Progress-first:** Always show progress indicators
- **Autosave everywhere:** All user input autosaves
- **One-click continuation:** Primary action always visible
- **Clear feedback:** Immediate feedback for all actions

---
