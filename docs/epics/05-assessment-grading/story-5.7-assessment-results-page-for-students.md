# Story 5.7: Assessment Results Page for Students

**Epic:** Epic 5 - Assessment System & Grading

As a **student**,
I want **to view my assessment results with detailed feedback**,
So that **I can understand my performance and learn from mistakes**.

**Acceptance Criteria:**

**Given** My assessment has been graded
**When** I navigate to `/assessments/{assessment_id}/results` or `/my-learning/results`
**Then** I see:
- Assessment title
- Overall score (percentage and points: "85% - 17/20 points")
- Pass/Fail status badge (green "Passed" if score >= passing_score, red "Failed" otherwise)
- Submission date and grading date

**And** For each question, I see:
  - Question text
  - My answer (text, selected MCQ option, or file download link)
  - Correctness indicator:
    - ✓ Correct (green checkmark)
    - ✗ Incorrect (red X)
    - ⊙ Partial credit (orange circle)
  - Points awarded (e.g., "3 / 5 points")
  - Teacher feedback (if provided)
  - For MCQ: Correct answer is shown if I got it wrong

**When** Assessment is partially graded (MCQ graded, text/file pending)
**Then** I see:
  - Partial score with disclaimer: "Preliminary Score - Awaiting manual review"
  - Graded questions show results
  - Ungraded questions show "Pending teacher review"

**When** I failed the assessment (score < passing_score)
**Then** I see:
  - Retry button (if max_attempts not reached)
  - Message: "You scored below the passing grade. Review the feedback and try again."
  - Attempts remaining indicator (e.g., "2 attempts remaining")

**When** I passed the assessment
**Then** I see:
  - Success message: "Congratulations! You passed this assessment."
  - "Continue to Next Module" button (if sequential progression)
  - Module progress is updated (marks current module complete if assessment is final)

**When** I click retry
**Then** A new attempt is created (`attempt_number` incremented)
**And** Previous answers are NOT pre-filled (fresh attempt)
**And** I start the assessment from the beginning

---

## UI Wireframe

```
PASSED ASSESSMENT RESULTS:
┌──────────────────────────────────────────────────────────────────────┐
│  Assessment Results: Module 3 Knowledge Check                        │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                                                                  │ │
│  │                      ✅ PASSED                                   │ │
│  │                                                                  │ │
│  │                      85% - 85/100 points                         │ │
│  │                                                                  │ │
│  │   Submitted: March 15, 2025 at 2:30 PM                          │ │
│  │   Graded: March 15, 2025 at 4:15 PM                             │ │
│  │   Passing Score: 70%                                            │ │
│  │                                                                  │ │
│  │   Congratulations! You passed this assessment.                  │ │
│  │                                                                  │ │
│  │   [ Continue to Next Module → ]                                 │ │
│  │                                                                  │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  Question Breakdown                                                  │
│  ──────────────────                                                  │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │ ✓ Question 1 (MCQ)                                 10/10 points │ │
│  │                                                                  │ │
│  │ What is supervised learning?                                    │ │
│  │                                                                  │ │
│  │ Your Answer: B) Learning with labeled data  ✓ Correct          │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │ ⊙ Question 5 (Short Answer)                       14/15 points │ │
│  │                                                                  │ │
│  │ Explain the difference between supervised and unsupervised      │ │
│  │ learning. Provide one example of each.                          │ │
│  │                                                                  │ │
│  │ Your Answer:                                                     │ │
│  │ [Student's answer text displayed here...]                       │ │
│  │                                                                  │ │
│  │ Teacher Feedback:                                               │ │
│  │ "Excellent explanation! Both examples are clear and accurate.   │ │
│  │ -1 for minor grammar issue."                                    │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │ ✗ Question 7 (MCQ)                                  0/10 points │ │
│  │                                                                  │ │
│  │ What is backpropagation?                                        │ │
│  │                                                                  │ │
│  │ Your Answer: A) Forward pass through network  ✗ Incorrect      │ │
│  │ Correct Answer: C) Algorithm for updating weights              │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘

FAILED ASSESSMENT RESULTS:
┌──────────────────────────────────────────────────────────────────────┐
│  Assessment Results: Module 3 Knowledge Check                        │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                                                                  │ │
│  │                      ❌ FAILED                                   │ │
│  │                                                                  │ │
│  │                      58% - 58/100 points                         │ │
│  │                                                                  │ │
│  │   Submitted: March 15, 2025 at 2:30 PM                          │ │
│  │   Graded: March 15, 2025 at 4:15 PM                             │ │
│  │   Passing Score: 70%                                            │ │
│  │                                                                  │ │
│  │   You scored below the passing grade.                           │ │
│  │   Review the feedback and try again.                            │ │
│  │                                                                  │ │
│  │   Attempts Remaining: 2 of 3                                    │ │
│  │                                                                  │ │
│  │   [ Retry Assessment ]                                          │ │
│  │                                                                  │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  [Question breakdown follows same format as above...]                │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Large pass/fail status badge at top (green for pass, red for fail)
- Overall score displayed prominently (percentage and points)
- Submission and grading timestamps
- Passing score threshold shown for context
- Success message for passed assessments
- Encouraging message and retry option for failed assessments
- Attempts remaining counter
- "Continue to Next Module" button for passed assessments
- "Retry Assessment" button for failed assessments
- Question-by-question breakdown with:
  - Correctness indicator (✓ correct, ✗ incorrect, ⊙ partial credit)
  - Points awarded out of total
  - Question text
  - Student's answer
  - Correct answer shown for incorrect MCQs
  - Teacher feedback (when provided)
- Color coding (green checkmark, red X, orange partial)
- Clear visual hierarchy separating each question
- Accessible design with text indicators (not just color)

---
