# Story 4.9: Age-Appropriate Content Rendering

**Epic:** Epic 4 - Learning Module Delivery & Navigation

As a **student**,
I want **content presented in an age-appropriate way**,
So that **the learning experience matches my developmental stage**.

**Acceptance Criteria:**

**Given** I am a student with an `age_group` (from Epic 2, Story 2.3)
**When** I view module content
**Then** The content is adapted to my age group:

**Age Group Determination:**
- My age group is retrieved from `students.age_group` (enum: '10-13', '14-17', '18-22')
- If age group not set (shouldn't happen): default to '14-17'

**Visual Adaptation by Age Group:**

**10-13 (Elementary):**
- Larger font sizes (18px body text vs 16px default)
- More playful colors (higher saturation per UXR28)
- Simplified language in UI elements
- More visual aids (icons, illustrations)
- Shorter paragraphs (max 3-4 sentences)
- Encouraging micro-copy: "Great job!", "You're doing awesome!"
- Larger touch targets (48x48px minimum)

**14-17 (High School):**
- Standard font sizes (16px body text)
- Balanced visual design (medium saturation)
- Age-appropriate language (conversational but not overly simple)
- Mix of text and visuals
- Standard paragraph lengths
- Encouraging but not childish: "Nice work!", "Keep going!"

**18-22+ (Adults/Professionals):**
- Professional typography (16px, tighter line height)
- Desaturated colors (more professional tone per UXR28)
- Professional language (technical terms welcome)
- More text-heavy content acceptable
- Longer paragraphs (5-7 sentences)
- Professional tone: "Module completed", "Continue to next module"

**And** Content filtering (if applicable):
- If module has age-gated content:
  - Content marked for specific age groups is shown/hidden
  - E.g., advanced concepts hidden for 10-13, shown for 18-22
  - Placeholder: "This section is designed for older students"
- For MVP: All content visible to all enrolled users (no filtering)

**And** Language complexity adaptation:
- Module descriptions and instructions adapt tone
- Vocabulary level matches age group (future: AI-assisted rephrasing)
- For MVP: Admins manually create age-appropriate content per course `age_group`

**And** Regional content adaptation (combined with Epic 3, Story 3.9):
- Regional examples are prioritized based on user's region preference
- Age-appropriate regional content shown:
  - 10-13: Simpler UAE/India examples
  - 18-22: Complex case studies and business examples

**And** UI component styling:
- CSS classes applied based on age group: `age-group-10-13`, `age-group-14-17`, `age-group-18-22`
- Tailwind utility classes adapt font sizes, colors, spacing
- React components receive `ageGroup` prop and render accordingly

**And** Implementation approach:
```tsx
// Example: Age-appropriate module viewer
const ModuleContent = ({ module, ageGroup }) => {
  const styles = {
    '10-13': 'text-lg leading-relaxed text-blue-600',
    '14-17': 'text-base leading-normal text-blue-500',
    '18-22': 'text-base leading-snug text-blue-700',
  };

  const encouragement = {
    '10-13': 'Great job!',
    '14-17': 'Nice work!',
    '18-22': 'Module completed',
  };

  return (
    <div className={styles[ageGroup]}>
      {/* Content rendering */}
      <p>{encouragement[ageGroup]}</p>
    </div>
  );
};
```

**And** Accessibility is maintained across all age groups:
- WCAG 2.1 AA compliance regardless of age
- Keyboard navigation
- Screen reader support
- Sufficient color contrast (adjusted saturation doesn't break contrast ratios)

**And** Testing:
- Test module rendering for all 3 age groups
- Verify visual differences are appropriate
- Ensure no age group has degraded UX

---
