# Design System Foundation

### Design System Choice

**Selected System: ShadCN UI + Tailwind CSS**

This is the strategic choice for the AI Made for All platform, already aligned with the architecture and PRD.

### Rationale for Selection

**1. Architecture Alignment**
- The entire architecture and PRD already depend on Tailwind + ShadCN
- Introducing another system would fragment patterns and slow development
- This is a solved decision that maintains architectural consistency

**2. Multi-Audience Visual Flexibility**
- ShadCN provides Material-level usability without a corporate look
- Platform serves: kids (10-13), teens (14-17), early adults (18-22), teachers, parents, professionals
- Only a themeable, headless system can adapt across this range without looking childish or overly enterprise
- Material UI → too corporate
- Chakra → too soft + limited
- Custom system → too slow for 3-month MVP
- ShadCN is the optimal middle ground

**3. Warm, Supportive, Age-Flexible Brand**
- Enables soft edges, friendly typography, age-appropriate layouts
- High accessibility foundation
- Supports progress animations
- Consistent spacing/rhythm
- ShadCN provides design primitives, not pre-opinionated visuals—ideal for multi-audience needs

**4. WCAG 2.1 AA Accessibility**
- Components are fully headless, tested, ARIA-correct
- Easily inspectable and modifiable
- Material UI is accessible but visually rigid
- ShadCN provides accessible building blocks, not heavy pre-made UI

**5. Developer Experience**
- First-class TypeScript support
- Component-level control
- Easier variant styling
- Tailwind for speed
- Perfect fit for RSC (Server Components in Next.js App Router)
- MUI breaks easily in RSC; ShadCN doesn't

**6. Alignment with Core UX Goals**
- Zero-friction learning
- Gentle, supportive visuals
- Delightful assessment flow
- Motivating Dreyfus progression
- Clear, linear navigation
- Accessible for ages 10-22
- Professional for adults
- ShadCN enables all of these; Material UI constrains most

**7. Engineering Pipeline Benefits**
- Supabase + Next.js + Server Actions + Tailwind = ShadCN is the native choice
- Avoids styling conflicts, design inconsistencies, unnecessary wrapper components, heavy CSS overrides, brand mismatch
- Keeps the architecture clean

### Implementation Approach

**Foundation Stack:**
- **Design System:** ShadCN UI (headless components)
- **Styling:** Tailwind CSS (utility-first CSS framework)
- **Framework:** Next.js App Router with React Server Components
- **TypeScript:** Full type safety throughout

**Component Strategy:**
- Use ShadCN base components as building blocks
- Customize for age-appropriate variations (10-13, 14-17, 18-22)
- Create role-specific component variants (Student, Teacher, Parent, Professional)
- Maintain consistent design tokens across all variations

**Development Workflow:**
- Start with ShadCN components
- Customize with Tailwind utilities
- Create custom components where needed
- Ensure WCAG 2.1 AA compliance throughout
- Test across all age groups and user roles

### Customization Strategy

**Design Tokens to Establish:**
- **Color Palette:** Warm, supportive colors that adapt by age group
- **Typography:** Friendly, readable fonts with age-appropriate sizing
- **Spacing:** Consistent rhythm using Tailwind spacing scale
- **Border Radius:** Soft edges (age-appropriate rounded corners)
- **Shadows:** Subtle depth without harshness
- **Animations:** Gentle, supportive motion (Dreyfus progress, celebrations)

**Age-Appropriate Customization:**
- **10-13 (Elementary):** More playful colors, larger touch targets, simpler layouts
- **14-17 (High School):** Balanced playful/professional, engaging but credible
- **18-22+ (Adults):** Professional but warm, career-focused, credible

**Role-Specific Customization:**
- **Students:** Engaging, motivating, progress-focused
- **Teachers:** Efficient, clear, resource-focused
- **Parents:** Simple, reassuring, progress-visibility focused
- **Professionals:** Professional, credible, achievement-focused

**Accessibility Customization:**
- Enhance ShadCN components for WCAG 2.1 AA compliance
- Add dyslexia-friendly options (letter spacing, font choices)
- Ensure keyboard navigation throughout
- Implement proper ARIA labels and semantic HTML
- Test with screen readers (NVDA, JAWS, VoiceOver)

**Brand Customization:**
- Warm, supportive color palette (not corporate)
- Friendly typography (not cold or bureaucratic)
- Soft edges and gentle shadows (not harsh or angular)
- Encouraging micro-copy and feedback messages
- Celebratory animations for achievements
