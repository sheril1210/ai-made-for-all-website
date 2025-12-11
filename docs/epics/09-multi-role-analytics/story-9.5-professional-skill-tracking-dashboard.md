# Story 9.5: Professional Skill Tracking Dashboard

**Epic:** Epic 9 - Multi-Role Analytics & Reporting

As a **professional**,
I want **to track my skill development and course completion progress**,
So that **I can measure my professional growth and share achievements**.

**Acceptance Criteria:**

**Given** I am logged in as a professional
**When** I navigate to `/my-learning/analytics`
**Then** I see a dashboard similar to student analytics (Story 9.2) with professional-focused enhancements:

**Section 1: Professional Summary**
- Total courses completed
- Certificates earned (emphasis on professional credentialing)
- Current Dreyfus stage
- Total learning hours invested

**Section 2: Skill Progress (FR75)**
- Visual skill tree or tag cloud showing AI topics covered:
  - Example: "Machine Learning Basics", "Neural Networks", "Data Science", "AI Ethics"
- Each skill shows proficiency level based on courses completed
- Skills are extracted from course metadata (course tags or topics)

**Section 3: Certificate Showcase**
- Grid of professional certificates with "Share" buttons for LinkedIn
- Pre-filled LinkedIn post text:
  - "I'm proud to have completed {course_title} with AI Made For All! 🎓 #ProfessionalDevelopment #AI"

**Section 4: Learning Trajectory**
- Timeline showing professional learning journey
- Milestones: Course completions, stage advancements, certificate acquisitions

**Section 5: Recommended Next Steps**
- AI-powered recommendations for next courses based on:
  - Current Dreyfus stage
  - Completed courses
  - Popular professional paths
- Example: "Based on your progress, consider enrolling in 'Advanced AI Applications' to continue your journey."

**And** Professional dashboard has a more formal, desaturated design tone (UXR28)
**And** Charts and visualizations emphasize credibility and expertise

## UI Wireframe

```
+------------------------------------------------------------------+
|  PROFESSIONAL DEVELOPMENT DASHBOARD                              |
+------------------------------------------------------------------+
|                                                                  |
|  PROFESSIONAL SUMMARY                                            |
|                                                                  |
| +-------------+ +-------------+ +-------------+ +---------------+|
| | Courses     | | Certificates| | Dreyfus     | | Learning     ||
| | Completed   | | Earned      | | Stage       | | Hours        ||
| |             | |             | |             | |              ||
| |      8      | |      5      | | Competent   |     124        ||
| +-------------+ +-------------+ +-------------+ +---------------+|
|                                                                  |
+==================================================================+
|                                                                  |
|  SKILL PROGRESS                                                  |
|                                                                  |
|  +--------------------------------------------------------------+|
|  |         Machine Learning       Neural Networks              ||
|  |         ████████████████       ████████████                 ||
|  |         Competent (85%)        Intermediate (72%)           ||
|  |                                                             ||
|  |         Data Science            AI Ethics                   ||
|  |         ████████████            ████████████████████        ||
|  |         Intermediate (68%)      Proficient (94%)            ||
|  |                                                             ||
|  |         Computer Vision         NLP Fundamentals            ||
|  |         ████████                ████████████                ||
|  |         Beginner (45%)          Intermediate (65%)          ||
|  +--------------------------------------------------------------+|
|                                                                  |
+==================================================================+
|                                                                  |
|  CERTIFICATE SHOWCASE                                            |
|                                                                  |
| +-----------------------------+ +------------------------------+ |
| | AI Fundamentals             | | Machine Learning Advanced   | |
| | [Certificate Badge]         | | [Certificate Badge]         | |
| |                             | |                             | |
| | Earned: Jan 2024            | | Earned: Mar 2024            | |
| | [Share on LinkedIn]         | | [Share on LinkedIn]         | |
| +-----------------------------+ +------------------------------+ |
|                                                                  |
| +-----------------------------+ +------------------------------+ |
| | Neural Networks             | | Data Science Professional   | |
| | [Certificate Badge]         | | [Certificate Badge]         | |
| |                             | |                             | |
| | Earned: May 2024            | | Earned: Aug 2024            | |
| | [Share on LinkedIn]         | | [Share on LinkedIn]         | |
| +-----------------------------+ +------------------------------+ |
|                                                                  |
|  [View All Certificates (5)]                                     |
|                                                                  |
+==================================================================+
|                                                                  |
|  LEARNING TRAJECTORY                                             |
|                                                                  |
|  2024                                                            |
|  Dec  ●                                                          |
|  Nov  |                                                          |
|  Oct  |                                                          |
|  Sep  ●━━━━━━ Completed "Advanced AI Applications"              |
|  Aug  ●━━━━━━ Certificate: Data Science Professional            |
|  Jul  |                                                          |
|  Jun  ●━━━━━━ Advanced to Competent Stage                       |
|  May  ●━━━━━━ Certificate: Neural Networks                      |
|  Apr  |                                                          |
|  Mar  ●━━━━━━ Certificate: ML Advanced                          |
|  Feb  |                                                          |
|  Jan  ●━━━━━━ Certificate: AI Fundamentals                      |
|                                                                  |
+==================================================================+
|                                                                  |
|  RECOMMENDED NEXT STEPS                                          |
|                                                                  |
|  Based on your Competent stage and completed courses:           |
|                                                                  |
|  • Advanced Machine Learning Techniques                         |
|    Build on your ML expertise with advanced algorithms          |
|    [Enroll Now]                                                 |
|                                                                  |
|  • Deep Learning Specialization                                 |
|    Professional-level deep learning for real applications       |
|    [Enroll Now]                                                 |
|                                                                  |
|  • AI Project Management                                        |
|    Lead AI initiatives in your organization                     |
|    [Enroll Now]                                                 |
|                                                                  |
+------------------------------------------------------------------+
```

**Key UI Elements:**
- Professional Summary section with 4 metric cards:
  - Courses Completed count
  - Certificates Earned count
  - Current Dreyfus Stage (professional badge design)
  - Total Learning Hours invested
- Skill Progress section showing:
  - Visual skill grid/tag cloud
  - Each skill with progress bar and proficiency level
  - Skills extracted from course metadata
  - Percentage completion indicators
  - Professional color scheme (blues, grays)
- Certificate Showcase section with:
  - Certificate cards with professional badge design
  - Earned date
  - "Share on LinkedIn" button with pre-filled post text
  - Grid layout (2 columns on desktop)
  - "View All Certificates" link
- Learning Trajectory timeline:
  - Vertical timeline showing milestones
  - Course completions, certificate acquisitions, stage advancements
  - Dates and descriptions
  - Visual line connecting events
  - Professional, formal presentation
- Recommended Next Steps section:
  - AI-powered course recommendations
  - Based on current stage and completed courses
  - Course title, description, and "Enroll Now" CTA
  - Contextual messaging ("Based on your Competent stage...")
- Formal, desaturated design tone (UXR28)
- Professional typography and spacing
- Credibility-focused visualizations
- Mobile-responsive with collapsible sections
- LinkedIn integration for social proof

### Mobile Layout (375px)

```
+----------------------------------+
| Professional Development         |
+----------------------------------+
| Completed: 8  Certificates: 5    |
| Stage: 💼 Competent              |
| Learning Hours: 124              |
+==================================+
| SKILL PROGRESS                   |
|                                  |
| Machine Learning                 |
| ███████████████85%   Competent   |
|                                  |
| Neural Networks                  |
| ████████████72%   Intermediate   |
|                                  |
| AI Ethics                        |
| ████████████████████94% Proficient|
|                                  |
| [View All Skills]                |
+==================================+
| CERTIFICATES                     |
|                                  |
| +------------------------------+ |
| | AI Fundamentals              | |
| | [Certificate Badge]          | |
| | Earned: Jan 2024             | |
| | [Share on LinkedIn]          | |
| +------------------------------+ |
|                                  |
| +------------------------------+ |
| | ML Advanced                  | |
| | [Certificate Badge]          | |
| | Earned: Mar 2024             | |
| | [Share on LinkedIn]          | |
| +------------------------------+ |
|                                  |
| [View All (5)]                   |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Container:** `<div className="container mx-auto p-4">`
- **Summary Cards:** `<Card className="grid grid-cols-2 md:grid-cols-4">`
- **Dreyfus Badge:** `<Badge variant="default" className="bg-blue-600">` with briefcase icon
- **Skill Progress:** `<div className="space-y-4">` with `<Progress>` bars
- **Proficiency Label:** `<Badge variant="secondary">` for skill levels
- **Certificate Cards:** `<Card>` with professional styling
- **Certificate Badge:** Custom SVG or image with credibility design
- **Share Button:** `<Button variant="default">` with LinkedIn logo
- **Learning Trajectory:** Custom timeline component with vertical line
- **Recommended Courses:** `<Card>` with "Enroll Now" `<Button>`

### State Variants

**New Professional (No Progress):**
```
+------------------------------------------------------------------+
|  PROFESSIONAL DEVELOPMENT DASHBOARD                              |
+------------------------------------------------------------------+
|  +-------------+ +-------------+ +-------------+ +---------------+|
|  | Completed:0 | | Certs: 0    | | Stage       | | Hours: 0     ||
|  |             | |             | | 🌱 Beginner |              ||
|  +-------------+ +-------------+ +-------------+ +---------------+|
|                                                                  |
+==================================================================+
|                                                                  |
|         💼 Welcome to Your Professional Development Journey!     |
|                                                                  |
|    Start learning AI to advance your career and build expertise.|
|                                                                  |
|                   [Browse Courses]                               |
|                                                                  |
+------------------------------------------------------------------+
```

**Loading State:**
```
+------------------------------------------------------------------+
|  PROFESSIONAL DEVELOPMENT DASHBOARD - Loading...                 |
+------------------------------------------------------------------+
|  ████████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░           |
|  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░           |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Professional login → Dashboard (landing page)
  - Top navigation → "My Development" link
  - Profile dropdown → "My Dashboard"

- **Exit Points:**
  - "Share on LinkedIn" → LinkedIn share dialog
  - "Enroll Now" on recommendations → Course enrollment
  - "View All Skills" → Detailed skill breakdown
  - Certificate view → Story 6.5 (Certificate Dashboard)
  - "Browse Courses" → Story 3.6 (Course Catalog)

- **Related Screens:**
  - Story 6.5: Certificate Dashboard
  - Story 3.6: Course Catalog
  - Story 6.2: Dreyfus Progression Tracker

### Accessibility Notes

- Professional tone maintained throughout interface
- LinkedIn share includes pre-filled accessible post text
- Skill progress bars have `aria-valuenow` and proficiency labels
- Certificate cards keyboard navigable with clear focus states
- Learning trajectory timeline uses semantic `<ol>` with proper structure
- Dreyfus stage badge has `aria-label="Current professional stage: Competent"`
- Recommendations have clear "Enroll" calls-to-action
- Color palette optimized for professional credibility (blues, grays)
- All interactive elements meet WCAG AA contrast requirements

---
