# Visual Design Foundation

### Color System

**Primary Palette: Warm Blues + Supportive Greens with Soft Orange Accents**

This palette supports all requirements:
- **Students (10-22):** Blue = trust, safety; Green = growth
- **Parents:** Calming, reassuring tones
- **Teachers:** Professional, clean
- **Professionals:** Credible, not childish
- **UAE & India culture:** Blue/green universally trusted, orange as positive energy
- **Emotion goal:** "Confident Progress + Warm Support" alignment

**Semantic Color Mapping:**

**Primary Colors:**
- **Primary:** Blue 600 (`blue-600`)
- **Primary Soft:** Blue 100-200 (`blue-100`, `blue-200`)
- **Primary Hover:** Blue 700 (`blue-700`)
- **Primary Active:** Blue 800 (`blue-800`)

**Secondary Colors:**
- **Secondary:** Green 600 (`green-600`)
- **Secondary Soft:** Green 100-200 (`green-100`, `green-200`)
- **Secondary Hover:** Green 700 (`green-700`)

**Accent Colors:**
- **Accent:** Orange 500 (`orange-500`)
- **Accent Soft:** Orange 100-200 (`orange-100`, `orange-200`)
- **Accent Hover:** Orange 600 (`orange-600`)

**Semantic Colors:**
- **Success:** Emerald 600 (`emerald-600`)
- **Success Soft:** Emerald 100 (`emerald-100`)
- **Warning:** Amber 500 (`amber-500`)
- **Warning Soft:** Amber 100 (`amber-100`)
- **Error:** Red 600 (`red-600`)
- **Error Soft:** Red 100 (`red-100`)

**Neutral Colors:**
- **Background:** Neutral 50 (`neutral-50`)
- **Surface:** White (`white`)
- **Border:** Neutral 200-300 (`neutral-200`, `neutral-300`)
- **Text Primary:** Neutral 900 (`neutral-900`)
- **Text Secondary:** Neutral 600 (`neutral-600`)
- **Text Muted:** Neutral 400 (`neutral-400`)

**Age Adaptation Strategy:**
- **10-13:** Slightly higher saturation on interactive elements
- **14-17:** Balanced saturation
- **18-22+:** Desaturated, more professional tone

**Implementation Note:** No separate themes. Adjust saturation on components likely seen by younger users. UX stays consistent.

**Accessibility Compliance:**
- All text meets WCAG AA contrast ratios (4.5:1 for normal text, 3:1 for large text)
- Color is never the only indicator (icons, labels accompany color)
- High contrast mode support via Tailwind dark mode tokens

### Typography System

**Primary Font Stack: Inter (All Users Except Accessibility Mode)**

**Why Inter:**
- Modern, friendly, highly readable
- Used widely in EdTech
- Works well with Tailwind + ShadCN
- Supports all necessary weights (Regular, Medium, SemiBold, Bold)
- Excellent for multilingual content (UAE/India)

**Accessibility Font Stack: Atkinson Hyperlegible (Dyslexia/Visual Comfort Mode)**

**Why Atkinson Hyperlegible:**
- Designed for maximum readability
- WCAG-friendly
- Tailwind presets easy to manage
- Toggle available in user settings

**Type Scale (Tailwind-Based):**

| Role | Size | Tailwind Class | Line Height | Use Case |
|------|------|----------------|-------------|----------|
| h1 | 32px | `text-2xl` | 1.2 | Page titles, course titles |
| h2 | 24px | `text-xl` | 1.3 | Section headers, module titles |
| h3 | 20px | `text-lg` | 1.3 | Subsection headers |
| Body | 16px | `text-base` | 1.5 | Main content, paragraphs |
| Small | 14px | `text-sm` | 1.4 | Secondary text, captions |
| Label | 12-14px | `text-xs` or `text-sm` | 1.3 | Form labels, metadata |

**Font Weights:**
- **Regular (400):** Body text, default
- **Medium (500):** Emphasis, buttons
- **SemiBold (600):** Headings, important labels
- **Bold (700):** Strong emphasis, CTAs

**Typography Rationale:**
- Professional for adults
- Friendly for younger users
- Meets WCAG requirements
- Supports multilingual content for UAE/India
- Consistent with ShadCN defaults

**Dyslexia-Friendly Options:**
- Toggle for increased letter spacing (`letter-spacing: 0.05em`)
- Toggle for Atkinson Hyperlegible font
- Toggle for larger font sizes (up to 200% scaling)
- High contrast text options

### Spacing & Layout Foundation

**Spacing System: 8px Grid (Industry Standard, Tailwind-Compatible)**

**Base Unit:** 8px

**Spacing Scale:**
- **Tight Elements:** 4px, 8px, 12px, 16px (4px multipliers)
- **Standard Spacing:** 16px, 24px, 32px, 40px (8px multipliers)
- **Large Section Spacing:** 48px, 64px, 80px, 96px (16px/24px/32px multipliers)

**Why 8px Grid:**
- Works with Tailwind spacing scale
- Supports dense teacher dashboards
- Supports airy student interfaces
- Consistency scales across devices
- Industry standard for web design

**Layout Guidelines:**

**White Space Priority:** Medium-to-High
- **Children's Content (10-13):** More spacing, less density
- **Teen Content (14-17):** Balanced spacing
- **Professional Dashboards (18-22+):** Higher density (without clutter)

**Grid System:**
- **Desktop:** 12-column grid
- **Tablet:** 8-column grid
- **Mobile:** 4-column grid
- **Gutter:** 24px (desktop), 16px (tablet), 12px (mobile)

**Container Max Widths:**
- **Desktop:** 1280px (with padding)
- **Tablet:** 100% (with padding)
- **Mobile:** 100% (with padding)

**Component Spacing Relationships:**
- **Between related elements:** 8px-16px
- **Between sections:** 32px-48px
- **Between major page sections:** 64px-80px
- **Padding inside components:** 16px-24px
- **Padding inside cards/containers:** 24px-32px

### Visual Personality

**Three Design Pillars:**

**1. Warm & Supportive**
- Soft shadows (subtle depth, not harsh)
- Rounded corners (md to lg - `rounded-md` to `rounded-lg`)
- Gentle animations (150-250ms easing)
- Friendly micro-copy throughout
- Warm color palette (blues, greens, soft oranges)

**2. Confident Progress**
- Strong progress indicators (visible, clear, motivating)
- Visible achievements (certificates, badges, milestones)
- Dreyfus progression always present (dashboard, modules, assessments)
- Clear success feedback (immediate, encouraging)

**3. Clean, Calm, Trustworthy**
- Minimalist layout (no clutter, clear hierarchy)
- No noisy backgrounds (clean, simple surfaces)
- Consistent iconography (Lucide icons throughout)
- Balanced whitespace (breathing room, not cramped)

**Design Balance:**
This ensures teenagers don't feel it's childish and professionals don't feel it's too playful. The design adapts through saturation and spacing, not through theme switching.

### Motion System

**Micro-Animations: Small but Meaningful**

Use micro-animations only where they reinforce learning and create delight:

**Animation Types:**
1. **Progress bar fill animation** - Smooth, encouraging progress visualization
2. **Dreyfus stage "level-up" animation** - Celebratory progression moment
3. **Button hover/press micro easing** - Subtle feedback on interactions
4. **Module completion confetti** - Subtle, optional celebration (age-appropriate)

**Timing Principles:**
- **Duration:** 150-250ms (fast, crisp, non-distracting)
- **Easing:** `ease-out` for entrances, `ease-in-out` for transitions
- **Purpose:** Reinforce learning, create delight, provide feedback

**Animation Guidelines:**
- Never animate for animation's sake
- Always serve a functional or emotional purpose
- Respect `prefers-reduced-motion` (disable animations when requested)
- Keep animations subtle and professional
- Age-appropriate: more playful for 10-13, more subtle for 18-22+

**Motion Tokens (Tailwind-Compatible):**
- **Fast:** 150ms (`duration-150`)
- **Normal:** 200ms (`duration-200`)
- **Slow:** 300ms (`duration-300`)
- **Easing:** `ease-out` (default), `ease-in-out` (transitions)

### Accessibility Considerations

**WCAG 2.1 AA Compliance:**

**Color Contrast:**
- All text meets minimum 4.5:1 contrast ratio (normal text)
- Large text (18px+) meets minimum 3:1 contrast ratio
- Interactive elements meet 3:1 contrast ratio
- Focus indicators meet 3:1 contrast ratio

**Typography Accessibility:**
- Minimum 16px body text (WCAG requirement)
- Line height minimum 1.5 for body text
- Letter spacing adjustable (dyslexia-friendly toggle)
- Font size scalable up to 200% without loss of functionality

**Visual Accessibility:**
- Color never the only indicator (icons, labels accompany color)
- Focus indicators clearly visible (2px solid outline, 3:1 contrast)
- Touch targets minimum 44x44px
- Sufficient whitespace for readability

**Dyslexia-Friendly Features:**
- Toggle for increased letter spacing
- Toggle for Atkinson Hyperlegible font
- Toggle for larger font sizes
- High contrast text options
- Sans-serif font options (Inter is sans-serif)

**Motion Accessibility:**
- Respect `prefers-reduced-motion` media query
- Disable animations when user requests
- No auto-playing animations that distract
- Animation duration kept short (150-250ms)

---
