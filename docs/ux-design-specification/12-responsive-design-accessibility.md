# Responsive Design & Accessibility

### Responsive Strategy

**Desktop Strategy:**
- Use extra screen real estate for multi-column layouts, side navigation, and higher content density
- **Desktop-specific features:**
  - Sidebar navigation for course modules
  - Multi-column dashboard layouts
  - Hover states for interactive elements
  - Keyboard shortcuts (optional)
  - Larger touch targets (not critical, but comfortable)

**Tablet Strategy:**
- Touch-optimized interfaces with simplified layouts
- **Gestures and touch interactions:**
  - Swipe for module navigation (optional)
  - Tap targets: 48x48px minimum
  - Drawer navigation for sidebars
- **Information density:** Balanced - more than mobile, less than desktop
- **Tablet-specific:** Landscape/portrait orientation support

**Mobile Strategy:**
- Hamburger menu for primary navigation (not bottom nav for MVP)
- Layouts collapse to single column on small screens
- **Mobile-first critical information:**
  - "Continue Learning" CTA (primary action)
  - Current progress indicator
  - Next module/action
  - Dreyfus level indicator
- **Mobile-specific:** Simplified dashboards, stacked cards, full-width buttons

**Design Philosophy:**
- **Mobile-first approach:** Build for mobile, enhance for desktop
- **Progressive enhancement:** Core functionality works on all devices
- **Touch-first:** All interactions work with touch, mouse is secondary

---

### Breakpoint Strategy

**Breakpoints (Tailwind CSS Standard):**
- **Mobile:** 0px - 767px (sm: 640px, md: 768px)
- **Tablet:** 768px - 1023px (md: 768px, lg: 1024px)
- **Desktop:** 1024px+ (lg: 1024px, xl: 1280px, 2xl: 1536px)

**Breakpoint Usage:**
- **Mobile (0-767px):**
  - Single column layouts
  - Hamburger menu
  - Stacked cards
  - Full-width buttons
  - Bottom-aligned modals
- **Tablet (768-1023px):**
  - Two-column layouts (where appropriate)
  - Drawer navigation
  - Larger touch targets
  - Landscape/portrait adaptations
- **Desktop (1024px+):**
  - Multi-column layouts
  - Sidebar navigation
  - Hover states
  - Higher content density
  - Maximum container width: 1280px

**Custom Breakpoints:**
- No custom breakpoints needed for MVP
- Use Tailwind's standard breakpoints for consistency
- Consider orientation changes (landscape/portrait) on tablets

---

### Accessibility Strategy

**WCAG Compliance Level: WCAG 2.1 AA (Mandatory)**

**Rationale:**
- Legal compliance (COPPA, educational standards)
- Multi-audience platform (ages 10-22, diverse abilities)
- Educational platform (accessibility is essential)
- Industry standard for good UX
- Supports dyslexia-friendly features

**Key Accessibility Requirements:**

**1. Color Contrast:**
- **Normal text:** 4.5:1 contrast ratio (WCAG AA)
- **Large text:** 3:1 contrast ratio (WCAG AA)
- **Interactive elements:** 3:1 contrast ratio
- **Focus indicators:** 2px solid border, 3:1 contrast

**2. Keyboard Navigation:**
- All interactive elements keyboard accessible
- Logical tab order
- Skip links to main content
- Focus indicators visible (2px blue 500 border)
- Escape key closes modals/overlays

**3. Screen Reader Support:**
- Semantic HTML structure
- ARIA labels for all interactive elements
- ARIA live regions for dynamic content
- Alt text for all images
- Form labels associated with inputs
- Error messages announced

**4. Touch Targets:**
- **Minimum size:** 44x44px (WCAG AA)
- **Mobile:** 48x48px (recommended)
- **Spacing:** 8px minimum between touch targets

**5. Focus Management:**
- Visible focus indicators on all focusable elements
- Focus trap in modals
- Focus returns to trigger after modal closes
- Skip links for keyboard users

**6. Dyslexia-Friendly Features:**
- Toggle for increased letter spacing
- Toggle for Atkinson Hyperlegible font
- Toggle for larger font sizes
- High contrast text options
- Sans-serif font options (Inter is sans-serif)

**7. Motion & Animation:**
- Respect `prefers-reduced-motion` media query
- Disable animations when user requests
- No auto-playing animations that distract
- Animation duration: 150-250ms (short, crisp)

**8. Form Accessibility:**
- Labels associated with all inputs
- Required fields indicated visually and in ARIA
- Error messages clear and actionable
- Autosave status announced
- Validation feedback announced

**9. Content Accessibility:**
- Headings in logical order (h1 → h2 → h3)
- Descriptive link text (not "click here")
- Video captions (when video content added)
- Transcripts for audio content (when audio added)

**10. Age-Appropriate Accessibility:**
- **10-13:** Larger touch targets, simpler language, more visual cues
- **14-17:** Standard accessibility with clear feedback
- **18-22+:** Professional accessibility standards

---

### Testing Strategy

**Responsive Testing:**
- **Device Testing:**
  - Real devices: iPhone (Safari), Android (Chrome), iPad (Safari), Desktop (Chrome, Firefox, Edge)
  - Screen sizes: 320px, 375px, 768px, 1024px, 1280px, 1920px
  - Orientation: Portrait and landscape on tablets
- **Browser Testing:**
  - Chrome (desktop & mobile)
  - Firefox (desktop)
  - Safari (desktop & mobile)
  - Edge (desktop)
- **Network Performance:**
  - Test on slow 3G networks
  - Test loading states and skeleton screens
  - Optimize images for different devices

**Accessibility Testing:**
- **Automated Testing:**
  - axe DevTools (browser extension)
  - WAVE (Web Accessibility Evaluation Tool)
  - Lighthouse accessibility audit
  - Pa11y (command-line tool)
- **Screen Reader Testing:**
  - VoiceOver (macOS/iOS)
  - NVDA (Windows)
  - JAWS (Windows, if available)
  - Test all critical user journeys
- **Keyboard-Only Navigation:**
  - Tab through all interactive elements
  - Test skip links
  - Test focus management in modals
  - Test form navigation
- **Color Blindness Simulation:**
  - Use browser dev tools color blindness simulators
  - Test color contrast ratios
  - Ensure information not conveyed by color alone

**User Testing:**
- **Include Users with Disabilities:**
  - Test with screen reader users
  - Test with keyboard-only users
  - Test with users with motor disabilities
  - Test with users with cognitive disabilities
- **Diverse Assistive Technologies:**
  - Test with different screen readers
  - Test with different browsers
  - Test with different devices
- **Target Device Testing:**
  - Test on actual devices used by target audience
  - Test on older devices (if applicable)
  - Test on different operating systems

**Testing Checklist:**
- [ ] All interactive elements keyboard accessible
- [ ] All images have alt text
- [ ] All forms have labels
- [ ] Color contrast meets WCAG AA standards
- [ ] Focus indicators visible on all focusable elements
- [ ] Screen reader announces all dynamic content
- [ ] Touch targets meet minimum size requirements
- [ ] Animations respect reduced motion preferences
- [ ] All error messages are clear and actionable
- [ ] Skip links work correctly

---

### Implementation Guidelines

**Responsive Development:**
- **Use Relative Units:**
  - Use `rem` for font sizes (based on root font size)
  - Use `%` for widths and heights where appropriate
  - Use `vw`/`vh` for viewport-relative sizing (sparingly)
  - Avoid fixed `px` values except for borders and shadows
- **Mobile-First Media Queries:**
  - Start with mobile styles (base)
  - Use `min-width` media queries for larger screens
  - Example: `@media (min-width: 768px) { ... }`
- **Touch Targets:**
  - Minimum 44x44px (WCAG AA)
  - Recommended 48x48px on mobile
  - 8px minimum spacing between touch targets
  - Test on actual touch devices
- **Image Optimization:**
  - Use responsive images (`srcset`, `sizes`)
  - Optimize images for different screen densities
  - Use appropriate image formats (WebP, AVIF when supported)
  - Lazy load images below the fold
- **Layout Techniques:**
  - Use CSS Grid for complex layouts
  - Use Flexbox for component layouts
  - Use Tailwind's responsive utilities
  - Test layout at all breakpoints

**Accessibility Development:**
- **Semantic HTML:**
  - Use proper heading hierarchy (h1 → h2 → h3)
  - Use semantic elements (`<nav>`, `<main>`, `<article>`, `<section>`)
  - Use proper form elements (`<input>`, `<label>`, `<button>`)
  - Use lists for lists (`<ul>`, `<ol>`)
- **ARIA Labels and Roles:**
  - Use ARIA labels for icon-only buttons
  - Use ARIA roles when semantic HTML isn't sufficient
  - Use ARIA live regions for dynamic content
  - Use ARIA attributes for form validation
- **Keyboard Navigation:**
  - Ensure all interactive elements are keyboard accessible
  - Implement logical tab order
  - Add skip links to main content
  - Implement focus management in modals
- **Focus Management:**
  - Visible focus indicators (2px solid border, blue 500)
  - Focus trap in modals
  - Focus returns to trigger after modal closes
  - Skip links for keyboard users
- **High Contrast Mode:**
  - Test in Windows High Contrast Mode
  - Ensure all content is readable
  - Test with browser high contrast extensions
- **Form Accessibility:**
  - Associate labels with inputs (`<label for="id">`)
  - Indicate required fields visually and in ARIA
  - Provide clear error messages
  - Announce validation feedback to screen readers
- **Color and Contrast:**
  - Test color contrast ratios (4.5:1 for normal text)
  - Don't rely on color alone to convey information
  - Use icons or text in addition to color
  - Test with color blindness simulators

**ShadCN UI Integration:**
- ShadCN components are accessible by default
- Enhance with custom ARIA labels where needed
- Test all custom components for accessibility
- Ensure custom components follow ShadCN patterns

**Testing During Development:**
- Test with keyboard-only navigation regularly
- Test with screen reader during development
- Run automated accessibility tests in CI/CD
- Test on actual devices, not just browser dev tools
- Test with users with disabilities before launch

