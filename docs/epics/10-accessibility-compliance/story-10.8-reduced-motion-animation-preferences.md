# Story 10.8: Reduced Motion & Animation Preferences

**Epic:** Epic 10 - Accessibility & Compliance Features

As a **user sensitive to motion (vestibular disorders)**,
I want **animations to be disabled or reduced when I enable reduced motion preferences**,
So that **I can use the platform without discomfort or nausea**.

**Acceptance Criteria:**

**Given** The platform uses animations (progress bars, transitions, confetti)
**When** I enable "Reduce Motion" in my operating system settings
**Then** The platform respects `prefers-reduced-motion` CSS media query (UXR26)

**CSS Implementation:**
```css
/* Standard animations (150-250ms, ease-out) */
.progress-bar {
  transition: width 200ms ease-out;
}

.modal {
  animation: fadeIn 200ms ease-out;
}

/* Reduced motion: Instant or subtle transitions */
@media (prefers-reduced-motion: reduce) {
  .progress-bar {
    transition: none; /* Instant update */
  }

  .modal {
    animation: none; /* No fade-in */
  }

  /* If animation is essential, use minimal version */
  .confetti {
    animation: fadeIn 50ms linear; /* Very quick fade instead of particles */
  }
}
```

**Animations to Adjust:**
- ✅ Progress bar fills (smooth animation → instant update)
- ✅ Confetti (celebration) → Minimal or removed
- ✅ Page transitions (fade-in) → Instant
- ✅ Modal dialogs (slide-up) → Instant
- ✅ Hover effects (scale, lift) → Subtle or removed
- ✅ Dreyfus level-up animation → Static message instead
- ✅ Certificate celebration → Simple static display
- ✅ Loading spinners → Static message or simple pulse

**When** User has reduced motion enabled
**Then** UX still conveys information without animation:
- Progress bar updates instantly (no smooth fill)
- Certificate earned shows message without confetti
- Modals appear instantly (no slide or fade)

**And** Platform-level preference (optional):
- User can toggle "Reduce Motion" in `/settings/accessibility`
- Overrides OS setting if user prefers platform-specific control
- Saved in `user_settings.reduce_motion`

**And** JavaScript check:
```javascript
// Check if user prefers reduced motion
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReducedMotion) {
  // Disable animations in JS libraries (e.g., chart animations, confetti)
}
```

## UI Wireframe

**Note:** This story implements technical accessibility enhancements that apply across all existing UI components rather than introducing new screens. See the frontend design system documentation for how these patterns are integrated into each component.

**Technical Implementation:**
- CSS media query `@media (prefers-reduced-motion: reduce)` to respect OS-level motion preferences
- Standard animations (150-250ms, ease-out) for smooth transitions on progress bars, modals, page transitions
- Reduced motion mode: instant updates (transition: none) or minimal animations (50ms linear) instead of full animations
- Animations adjusted: progress bars (instant update), confetti (minimal/removed), page transitions (instant), modal dialogs (instant), hover effects (subtle/removed), level-up animations (static message), certificate celebrations (simple display), loading spinners (static or simple pulse)
- JavaScript check using `window.matchMedia('(prefers-reduced-motion: reduce)')` to disable JS library animations
- Optional platform-level preference toggle in `/settings/accessibility` that overrides OS setting
- UX still conveys information without animation (progress bars update instantly, certificates show without confetti, modals appear without transitions)

---
