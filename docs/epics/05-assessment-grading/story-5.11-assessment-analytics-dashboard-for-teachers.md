# Story 5.11: Assessment Analytics Dashboard for Teachers

**Epic:** Epic 5 - Assessment System & Grading

As a **teacher**,
I want **analytics showing assessment performance trends**,
So that **I can identify struggling students and difficult topics**.

**Acceptance Criteria:**

**Given** I am logged in as a teacher
**When** I navigate to `/teacher/analytics/assessments`
**Then** I see course-level assessment analytics:

**Section 1: Overall Performance**
- Average score across all assessments (line chart over time)
- Pass rate (percentage)
- Total assessments graded vs. pending review
- Most recent 5 assessments with quick stats

**Section 2: Assessment Breakdown**
- Table showing each assessment with:
  - Assessment title
  - Average score
  - Pass rate
  - Number of attempts
  - Link to question-level analysis

**When** I click an assessment
**Then** I see question-level analytics:
- For each question:
  - Question text (truncated)
  - Average score
  - Percentage of students who got it correct
  - Common wrong answers (for MCQ)
- Sort by: Lowest success rate (identifies difficult questions)

**Section 3: Student Performance**
- Table of students with:
  - Student name
  - Average score across all assessments
  - Number of assessments completed
  - Number of failed attempts
  - "View Profile" link
- Filter: Show only struggling students (avg score < 70%)

**When** I identify a struggling student
**Then** I can click "Send Message" to reach out (integrates with messaging system in Epic 7)

**And** Analytics data is computed efficiently:
  - Use materialized views or scheduled aggregation
  - Refresh interval: 5 minutes (not real-time to reduce load)

## UI Wireframe

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Teacher: Assessment Analytics                        [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: Machine Learning Basics                                           │
│                                                                             │
│  [Dashboard] [Assessment Details] [Student Performance]                   │
│  ───────────                                                                │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  OVERALL PERFORMANCE                                                   ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │                                                                  │  ││
│  │  │  Average Score Over Time                                        │  ││
│  │  │  %                                                               │  ││
│  │  │  100 |                                                           │  ││
│  │  │   90 |            ●────●                                        │  ││
│  │  │   80 |      ●────●      ●────●                                  │  ││
│  │  │   70 |●────●                  ●                                 │  ││
│  │  │   60 |                                                           │  ││
│  │  │    0 |_________________________________________________         │  ││
│  │  │       Week1  Week2  Week3  Week4  Week5  Week6                  │  ││
│  │  │                                                                  │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐            ││
│  │  │ Pass Rate     │  │ Graded        │  │ Pending       │            ││
│  │  │     88%       │  │   154 / 180   │  │   26          │            ││
│  │  └───────────────┘  └───────────────┘  └───────────────┘            ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  RECENT ASSESSMENTS                                                    ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  Midterm Project  •  Avg: 84%  •  Pass: 92%  •  42 students    │  ││
│  │  │  Submitted: Dec 10, 2025                    [View Details]     │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  Quiz 3: Neural Networks  •  Avg: 78%  •  Pass: 85%  •  45     │  ││
│  │  │  Submitted: Dec 5, 2025                     [View Details]     │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  Assignment 2  •  Avg: 91%  •  Pass: 98%  •  43 students       │  ││
│  │  │  Submitted: Nov 28, 2025                    [View Details]     │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  ASSESSMENT BREAKDOWN                                                  ││
│  │                                                                         ││
│  │  Search: [                              ]  Sort by: [Avg Score ▼]     ││
│  │                                                                         ││
│  │  ╔═══════════════════════╦═══════╦═══════╦══════════╦═══════════════╗ ││
│  │  ║ Assessment            ║ Avg   ║ Pass  ║ Attempts ║ Actions       ║ ││
│  │  ╠═══════════════════════╬═══════╬═══════╬══════════╬═══════════════╣ ││
│  │  ║ Midterm Project       ║  84%  ║  92%  ║    42    ║ [Analysis]    ║ ││
│  │  ║ Quiz 3: Neural Nets   ║  78%  ║  85%  ║    45    ║ [Analysis]    ║ ││
│  │  ║ Assignment 2          ║  91%  ║  98%  ║    43    ║ [Analysis]    ║ ││
│  │  ║ Quiz 2: Algorithms    ║  72%  ║  80%  ║    44    ║ [Analysis]    ║ ││
│  │  ║ Assignment 1          ║  88%  ║  95%  ║    42    ║ [Analysis]    ║ ║ ││
│  │  ╚═══════════════════════╩═══════╩═══════╩══════════╩═══════════════╝ ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

QUESTION-LEVEL ANALYSIS (After clicking "Analysis"):
┌────────────────────────────────────────────────────────────────────────────┐
│  Assessment: Midterm Project                                           [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: Machine Learning Basics  •  42 students  •  Avg: 84%             │
│                                                                             │
│  [Overview] [Question Analysis] [Student Performance]                     │
│  ─────────── ─────────────────                                             │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  QUESTION-LEVEL PERFORMANCE                                            ││
│  │                                                                         ││
│  │  Sort by: [Lowest Success Rate ▼]  •  Showing most difficult first    ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  Question 3: Explain the difference between...                  │  ││
│  │  │  Type: Text  •  Points: 10                                      │  ││
│  │  │  ┌────────────────────────────────────────────────────────────┐ │  ││
│  │  │  │ Average Score: 62%                                          │ │  ││
│  │  │  │ Success Rate: 54% of students got >70%                      │ │  ││
│  │  │  │ Common Issues: Many students confused supervised/           │ │  ││
│  │  │  │                unsupervised learning definitions            │ │  ││
│  │  │  └────────────────────────────────────────────────────────────┘ │  ││
│  │  │  ⚠ This question was challenging for most students             │  ││
│  │  │  💡 Consider: Revisit this topic in next lecture               │  ││
│  │  │                                               [View Responses]  │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  Question 5: What is overfitting and how...                     │  ││
│  │  │  Type: Text  •  Points: 15                                      │  ││
│  │  │  ┌────────────────────────────────────────────────────────────┐ │  ││
│  │  │  │ Average Score: 78%                                          │ │  ││
│  │  │  │ Success Rate: 71% of students got >70%                      │ │  ││
│  │  │  │ Common Issues: Some students missed prevention techniques   │ │  ││
│  │  │  └────────────────────────────────────────────────────────────┘ │  ││
│  │  │                                               [View Responses]  │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  Question 1: Define supervised learning                         │  ││
│  │  │  Type: MCQ  •  Points: 10                                       │  ││
│  │  │  ┌────────────────────────────────────────────────────────────┐ │  ││
│  │  │  │ Average Score: 92%                                          │ │  ││
│  │  │  │ Success Rate: 95% of students got correct                   │ │  ││
│  │  │  │ Common Wrong Answer: Option C (3 students)                  │ │  ││
│  │  │  └────────────────────────────────────────────────────────────┘ │  ││
│  │  │  ✓ Most students answered correctly                            │  ││
│  │  │                                               [View Responses]  │  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  Export Report   │  │     Close        │                              │
│  └──────────────────┘  └──────────────────┘                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

STUDENT PERFORMANCE TAB:
┌────────────────────────────────────────────────────────────────────────────┐
│  Assessment: Midterm Project                                           [×] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [Overview] [Question Analysis] [Student Performance]                     │
│  ─────────── ─────────────────── ───────────────────                       │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  STUDENT PERFORMANCE                                                   ││
│  │                                                                         ││
│  │  Filter: [All Students ▼]  •  Sort by: [Avg Score ▼]                  ││
│  │                                                                         ││
│  │  ╔═══════════════════╦═══════╦═══════════╦═══════╦═══════════════════╗ ││
│  │  ║ Student           ║ Avg   ║ Completed ║ Failed║ Actions           ║ ││
│  │  ╠═══════════════════╬═══════╬═══════════╬═══════╬═══════════════════╣ ││
│  │  ║ Ahmed Hassan      ║  45%  ║     3     ║   2   ║ [Profile][Msg]    ║ ││
│  │  ║ Fatima Al-Rashid  ║  58%  ║     4     ║   1   ║ [Profile][Msg]    ║ ││
│  │  ║ Sarah Johnson     ║  68%  ║     5     ║   0   ║ [Profile][Msg]    ║ ││
│  │  ║ Michael Chen      ║  87%  ║     5     ║   0   ║ [Profile][Msg]    ║ ║ ││
│  │  ║ Priya Sharma      ║  94%  ║     5     ║   0   ║ [Profile][Msg]    ║ ║ ││
│  │  ╚═══════════════════╩═══════╩═══════════╩═══════╩═══════════════════╝ ││
│  │                                                                         ││
│  │  ⚠ STRUGGLING STUDENTS (< 70% average)                                 ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  Ahmed Hassan  •  45% average  •  2 failed assessments          │  ││
│  │  │  Last attempt: Midterm Project (52%)                            │  ││
│  │  │  💡 Recommend: One-on-one tutoring, review ML basics           │  ││
│  │  │                                     [View Profile] [Send Message]│  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  │  ┌─────────────────────────────────────────────────────────────────┐  ││
│  │  │  Fatima Al-Rashid  •  58% average  •  1 failed assessment       │  ││
│  │  │  Last attempt: Quiz 2 (48%)                                     │  ││
│  │  │  💡 Recommend: Additional practice problems, office hours       │  ││
│  │  │                                     [View Profile] [Send Message]│  ││
│  │  └─────────────────────────────────────────────────────────────────┘  ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  Export to CSV   │  │     Close        │                              │
│  └──────────────────┘  └──────────────────┘                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Assessment analytics dashboard with three main tabs:
  - Dashboard (overall performance overview)
  - Assessment Details (not shown, but referenced)
  - Student Performance (struggling student identification)
- Overall Performance section:
  - Line chart showing average score trends over time (last 6 weeks)
  - Three metric cards: Pass Rate (88%), Graded count (154/180), Pending count (26)
- Recent Assessments section:
  - List of last 5 assessments with quick stats
  - Each card shows: title, average score, pass rate, student count, submission date
  - "View Details" button links to question-level analysis
- Assessment Breakdown table:
  - Searchable and sortable table
  - Columns: Assessment title, Avg score, Pass rate, Attempt count
  - Sort options (by avg score, pass rate, date, etc.)
  - Analysis button for each assessment
- Question-Level Analysis modal showing:
  - Assessment metadata (course, student count, average)
  - Sort by Lowest Success Rate to identify difficult questions first
  - Per-question cards displaying:
    - Question text (truncated)
    - Question type and point value
    - Average score and success rate (% students scoring >70%)
    - Common issues or wrong answers
    - Warning flag for challenging questions
    - Recommendation suggestions
    - "View Responses" button to see all student answers
- Student Performance tab showing:
  - Filter dropdown (All Students, Struggling Only, High Performers)
  - Sort options (by avg score, completed count, failed count)
  - Student table with columns: Name, Avg score, Completed assessments, Failed attempts
  - Action buttons: View Profile, Send Message (integrates with Epic 7 messaging)
  - Struggling Students section (< 70% filter):
    - Expanded cards for each student
    - Average score and failed assessment count
    - Last attempt details
    - Personalized recommendations
    - Quick actions to view profile or send supportive message
- Export functionality:
  - Export Report button (question-level analysis)
  - Export to CSV button (student performance data)
- Data refresh: 5-minute cached refresh (materialized views for efficiency)
- Close modal button
- Accessible: keyboard navigation, ARIA live regions for data updates, clear focus states

---
