# Story 6.2: Dreyfus Progression Tracker & Dashboard Visualization

**Epic:** Epic 6 - Dreyfus Progression & Certificate System

As a **student**,
I want **to see my current Dreyfus stage and progress toward the next stage on my dashboard**,
So that **I feel motivated by visible skill advancement and understand what's needed to progress**.

**Acceptance Criteria:**

**Given** I am logged in as a student
**When** I view my dashboard
**Then** I see a "Dreyfus Progression" widget displaying:
- Current stage badge (e.g., "Beginner" with icon)
- Visual progress indicator toward next stage (progress bar or circular gauge)
- Requirements breakdown:
  - "Courses completed at this stage: 1 / 2"
  - "Assessments passed: 2 / 4"
  - (Optional for post-MVP: "Learning hours: 5 / 10")
- Next stage name (e.g., "Next: Intermediate")
- Motivational message based on progress:
  - 0-25% progress: "You're just getting started! Keep learning."
  - 25-75% progress: "You're making great progress toward Intermediate!"
  - 75-99% progress: "Almost there! Just a little more to unlock Intermediate."
  - 100% progress: "Congratulations! You've advanced to Intermediate!" (with animated celebration)

**When** My Dreyfus stage data doesn't exist yet (new user)
**Then** A `dreyfus_progression` record is automatically created on first login with:
  - `current_stage = 'beginner'`
  - All counters at 0

**When** I complete a course
**Then** My `dreyfus_progression` counters are updated:
  - `beginner_courses_completed` OR `intermediate_courses_completed` (depending on course stage)
  - `calculate_dreyfus_stage()` is called to check for stage advancement

**When** I pass an assessment
**Then** My `total_assessments_passed` counter increments
**And** `calculate_dreyfus_stage()` is called

**When** I advance to a new stage
**Then** `dreyfus_progression.current_stage` is updated
**And** `last_progression_date` is set to now()
**And** A notification is triggered (Story 6.7)
**And** Dashboard shows animated celebration (confetti, level-up animation per UXR18, UXR34, UXR40)

**And** Visual design follows UX requirements:
- Warm blues and greens for progress indicators (UXR22)
- Smooth animations (150-250ms, ease-out, UXR26)
- Age-appropriate visual saturation (higher for 10-13, professional for 18-22, UXR28)
- Respects `prefers-reduced-motion`

---

## UI Wireframe

```
┌────────────────────────────────────────────────────────────────────────────┐
│  YOUR LEARNING JOURNEY                                                     │
│  ──────────────────────                                                    │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                                                                       │  │
│  │                   DREYFUS PROGRESSION TRACKER                        │  │
│  │                                                                       │  │
│  │  🌱            🌿              🌳              🌲              ⭐     │  │
│  │  Beginner → Intermediate → Competent → Proficient → Expert          │  │
│  │                                                                       │  │
│  │  ✅────────────✅────────────●──────────────🔒──────────────🔒       │  │
│  │              (You are here)                                          │  │
│  │                    │                                                 │  │
│  │              ━━━━━━━●─────── 68%                                    │  │
│  │                                                                       │  │
│  │  Current Stage: 🌳 Competent                                        │  │
│  │  ────────────────────────                                            │  │
│  │                                                                       │  │
│  │  Progress to Proficient:                                            │  │
│  │  ✅ Courses completed: 2 / 2  (Complete!)                           │  │
│  │  📝 Assessments passed: 5 / 6  (1 more needed)                      │  │
│  │  ━━━━━━━━━━━━━━━━●──  83% toward next stage                        │  │
│  │                                                                       │  │
│  │  💬 "You're making great progress toward Proficient!                │  │
│  │      Just one more assessment to unlock the next stage."            │  │
│  │                                                                       │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  Stage Requirements                                                        │
│  ──────────────────                                                        │
│                                                                             │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐              │
│  │ 🌱 Beginner    │  │ 🌿 Intermediate│  │ 🌳 Competent   │              │
│  │ ✅ COMPLETED   │  │ ✅ COMPLETED   │  │ ● IN PROGRESS  │              │
│  │                │  │                │  │                │              │
│  │ • 1 course     │  │ • 2 courses    │  │ • 2 courses    │              │
│  │ • 2 assess.    │  │ • 4 assess.    │  │ • 6 assess.    │              │
│  └────────────────┘  └────────────────┘  └────────────────┘              │
│                                                                             │
│  ┌────────────────┐  ┌────────────────┐                                   │
│  │ 🌲 Proficient  │  │ ⭐ Expert      │                                   │
│  │ 🔒 LOCKED      │  │ 🔒 LOCKED      │                                   │
│  │                │  │                │                                   │
│  │ • 3 courses    │  │ • 4 courses    │                                   │
│  │ • 8 assess.    │  │ • 10 assess.   │                                   │
│  └────────────────┘  └────────────────┘                                   │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

LEVEL UP CELEBRATION (when advancing to new stage):
┌────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│                          ✨  *  ✨  *  ✨                                   │
│                     *                          *                           │
│                 *                                    *                     │
│                                                                             │
│                    🎉  LEVEL UP!  🎉                                       │
│                                                                             │
│                You've Advanced to Proficient! 🌲                          │
│                                                                             │
│            You've mastered the fundamentals and are now                    │
│            ready for advanced AI concepts. Keep growing!                   │
│                                                                             │
│                 *                                    *                     │
│                     *                          *                           │
│                          ✨  *  ✨  *  ✨                                   │
│                                                                             │
│              [ View My Progress ]    [ Continue Learning ]                 │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements - THE SIGNATURE COMPONENT:**
- **Horizontal progression path** (left to right flow)
- **5 Dreyfus stages** with emoji icons:
  - 🌱 Beginner (seedling - starting growth)
  - 🌿 Intermediate (herb - early development)
  - 🌳 Competent (deciduous tree - solid foundation)
  - 🌲 Proficient (evergreen - sustained excellence)
  - ⭐ Expert (star - mastery achieved)
- **Visual progression indicators:**
  - ✅ Completed stages (green checkmarks)
  - ● Current stage (filled circle with "You are here" label)
  - 🔒 Locked future stages (lock icons, greyed out)
- **Progress bar under current stage** showing percentage to next level
- **Current stage badge** with emoji and stage name
- **Requirements breakdown** showing:
  - Courses completed (X / Y)
  - Assessments passed (X / Y)
  - Overall progress percentage toward next stage
- **Motivational messaging** that adapts to progress:
  - 0-25%: "You're just getting started! Keep learning."
  - 25-75%: "You're making great progress toward [Next Stage]!"
  - 75-99%: "Almost there! Just a little more to unlock [Next Stage]."
  - 100%: Level-up celebration modal
- **Stage requirements cards** showing what's needed for each level
- **Level-up celebration modal** with:
  - Confetti animation (respects prefers-reduced-motion)
  - Stage advancement announcement
  - Encouraging message
  - Action buttons to continue
- **Warm color scheme** (blues and greens per UXR22)
- **Smooth animations** (150-250ms ease-out transitions)
- **Accessible design** with ARIA labels and semantic structure

---
