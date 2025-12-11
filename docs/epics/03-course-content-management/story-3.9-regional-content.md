# Story 3.9: Regional Content Configuration

**Epic:** Epic 3 - Course Content Management & Catalog

**User Story:**
As an **administrator**, I want **to tag courses and modules with regional content**, So that **learners in UAE and India see culturally relevant examples and case studies**.

## Acceptance Criteria

**Given** I am editing a course or module
**When** I configure regional content
**Then** Course-level: can select target regions (UAE, India, Global) stored in `courses.region` array, displayed in catalog
**And** Module-level: can add region-specific examples via new `regional_content` table (id, module_id, region, content_type, title, content, sequence, created_at, deleted_at)
**And** Regional content display logic: student's region preference determines which examples shown first, global always shown
**And** Migration creates `regional_content` table with soft delete
**And** RLS policies: anyone reads for published courses, admins manage
**And** Admin UI: form to add examples, preview, reorder with drag-drop, soft delete

## Requirements Covered
- FR22: Display regional content (UAE, India)
- FR103-105: Regional examples, case studies, cultural context

## UI Wireframe

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Admin: Regional Content Manager                      [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: Introduction to AI • Module: Real-World AI Applications           │
│                                                                             │
│  [Content] [Regional Examples] [Settings]                                 │
│  ─────────  ─────────────────                                              │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  REGIONAL CONTENT CONFIGURATION                     [+ Add Example]   ││
│  │                                                                         ││
│  │  Target students will see examples relevant to their region first,     ││
│  │  followed by global examples.                                          ││
│  │                                                                         ││
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ││
│  │                                                                         ││
│  │  🇦🇪 UAE-SPECIFIC EXAMPLES                                             ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ ≡  1. AI in Dubai Smart City Initiative                        │  ││
│  │  │    Type: Case Study  •  Sequence: 1                            │  ││
│  │  │    Content: Dubai's implementation of AI for traffic...        │  ││
│  │  │                                    [Preview] [Edit] [Delete]   │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ ≡  2. Healthcare AI at Sheikh Khalifa Medical City             │  ││
│  │  │    Type: Real-World Example  •  Sequence: 2                    │  ││
│  │  │    Content: How SKMC uses AI for patient diagnosis...          │  ││
│  │  │                                    [Preview] [Edit] [Delete]   │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ││
│  │                                                                         ││
│  │  🇮🇳 INDIA-SPECIFIC EXAMPLES                                           ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ ≡  1. AI in Indian Agriculture (KisanAI)                       │  ││
│  │  │    Type: Case Study  •  Sequence: 1                            │  ││
│  │  │    Content: How AI helps Indian farmers predict crop...        │  ││
│  │  │                                    [Preview] [Edit] [Delete]   │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ ≡  2. Language Translation for Indian Languages                │  ││
│  │  │    Type: Real-World Example  •  Sequence: 2                    │  ││
│  │  │    Content: Google's AI translator for Hindi, Tamil...         │  ││
│  │  │                                    [Preview] [Edit] [Delete]   │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ││
│  │                                                                         ││
│  │  🌍 GLOBAL EXAMPLES (Shown to all students)                            ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │ ≡  1. Self-Driving Cars (Tesla Autopilot)                      │  ││
│  │  │    Type: Case Study  •  Sequence: 1                            │  ││
│  │  │    Content: Tesla's AI system for autonomous driving...        │  ││
│  │  │                                    [Preview] [Edit] [Delete]   │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  [i] Drag examples to reorder within each region                      ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

ADD REGIONAL EXAMPLE MODAL:
┌────────────────────────────────────────────────────────────────────────────┐
│  Add Regional Example                                                  [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Target Region *                                                           │
│  ┌──────────────────────────────────────┐                                 │
│  │ UAE                            [▼]   │                                 │
│  └──────────────────────────────────────┘                                 │
│  Options: UAE, India, Global                                               │
│                                                                             │
│  Content Type *                                                            │
│  ┌──────────────────────────────────────┐                                 │
│  │ Case Study                     [▼]   │                                 │
│  └──────────────────────────────────────┘                                 │
│  Options: Case Study, Real-World Example, Cultural Context                │
│                                                                             │
│  Title *                                                                   │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │ AI in Dubai Smart City Initiative                                  │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Content *                                                                 │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │  B  I  U  •  H1 H2 H3  •  [≡] [≣] [=]  •  🔗  📷                   │   │
│  ├────────────────────────────────────────────────────────────────────┤   │
│  │                                                                     │   │
│  │  Dubai has implemented AI across multiple smart city initiatives:  │   │
│  │                                                                     │   │
│  │  **Traffic Management:**                                            │   │
│  │  • Real-time traffic prediction using machine learning             │   │
│  │  • 30% reduction in congestion during peak hours                   │   │
│  │                                                                     │   │
│  │  **Public Safety:**                                                 │   │
│  │  • AI-powered surveillance for emergency detection                 │   │
│  │  • Faster response times for police and ambulances                 │   │
│  │                                                                     │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Sequence Position                                                         │
│  ┌──────────────────────────────────────┐                                 │
│  │ Auto (Next Available: #3)      [▼]   │                                 │
│  └──────────────────────────────────────┘                                 │
│  [i] Position within the selected region's examples                       │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  Add Example     │  │  Cancel          │                              │
│  └──────────────────┘  └──────────────────┘                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

PREVIEW MODAL:
┌────────────────────────────────────────────────────────────────────────────┐
│  Preview: AI in Dubai Smart City Initiative                           [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Region: 🇦🇪 UAE  •  Type: Case Study  •  Sequence: 1                     │
│                                                                             │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                                             │
│  Dubai has implemented AI across multiple smart city initiatives:          │
│                                                                             │
│  **Traffic Management:**                                                   │
│  • Real-time traffic prediction using machine learning                    │
│  • 30% reduction in congestion during peak hours                          │
│                                                                             │
│  **Public Safety:**                                                        │
│  • AI-powered surveillance for emergency detection                        │
│  • Faster response times for police and ambulances                        │
│                                                                             │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                                             │
│  This is how students from UAE will see this example in the module.        │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │      Edit        │  │     Close        │                              │
│  └──────────────────┘  └──────────────────┘                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

STUDENT VIEW LOGIC (For Reference):
┌────────────────────────────────────────────────────────────────────────────┐
│  HOW STUDENTS SEE REGIONAL CONTENT                                         │
│                                                                             │
│  Student Profile: Aisha (UAE, Age 15)                                     │
│                                                                             │
│  Module: Real-World AI Applications                                        │
│                                                                             │
│  📍 REGIONAL EXAMPLES (UAE)                                                │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │  1. AI in Dubai Smart City Initiative                              │   │
│  │  2. Healthcare AI at Sheikh Khalifa Medical City                   │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  🌍 GLOBAL EXAMPLES                                                        │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │  1. Self-Driving Cars (Tesla Autopilot)                            │   │
│  │  2. Medical Diagnosis AI (IBM Watson)                              │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  [i] Regional examples shown first for cultural relevance                 │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Regional content manager within module editor (tab navigation)
- Three distinct regional sections with flag emojis:
  - UAE-specific examples (🇦🇪)
  - India-specific examples (🇮🇳)
  - Global examples (🌍)
- Each regional section contains:
  - Drag handle (≡) for reordering within region
  - Example title and metadata (type, sequence)
  - Content preview (truncated)
  - Action buttons (Preview, Edit, Delete)
- Add Example button at top right
- Add Regional Example modal with:
  - Target Region dropdown (UAE, India, Global)
  - Content Type dropdown (Case Study, Real-World Example, Cultural Context)
  - Title input field
  - Rich text editor for content with formatting toolbar
  - Sequence Position dropdown (auto or manual)
  - Add Example and Cancel buttons
- Preview modal showing:
  - Region flag, type, and sequence metadata
  - Full rendered content as students will see it
  - Edit and Close action buttons
- Student view logic reference showing display order:
  - Student's regional examples shown first
  - Global examples shown after regional content
- Drag-and-drop reordering within each regional section
- Soft delete pattern (`deleted_at`) for removed examples
- RLS policies: anyone reads for published courses, admins manage
- Info messages explaining student display logic
- Accessible: keyboard navigation, ARIA labels for regions, clear focus states
