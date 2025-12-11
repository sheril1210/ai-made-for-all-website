# Story 5.8: Assessment Retry with Hints (FR45, FR46)

**Epic:** Epic 5 - Assessment System & Grading

As a **student**,
I want **to retry failed assessments with hints after first attempt**,
So that **I can learn from mistakes and improve my understanding**.

**Acceptance Criteria:**

**Given** I failed an assessment (score < passing_score)
**When** I view the results page
**Then** I see:
  - My score and "Failed" badge
  - "Retry Assessment" button (if attempts remaining > 0)
  - Message: "Review the feedback below and try again when ready."

**When** I click "Retry Assessment"
**Then** A new `student_assessment_attempts` record is created with incremented `attempt_number`
**And** I am taken to the assessment start page
**And** Previous answers are NOT shown (fresh attempt)

**When** I start the retry attempt
**Then** For questions I got wrong in previous attempt:
  - A hint is displayed (from question_metadata.hint if available)
  - Hint appears as an info box above the question
  - Example: "💡 Hint: Review the section on photosynthesis"

**And** For MCQ questions, wrong answers from previous attempt are marked with a subtle indicator (e.g., lightgray background with "❌") to guide learning

**When** I reach the maximum attempts (max_attempts reached)
**Then** "Retry Assessment" button is disabled
**And** Message shows: "Maximum attempts reached. Contact your teacher for help."

**When** I pass the assessment on a retry attempt
**Then** Module progress is updated
**And** Certificate progress considers the passing attempt (passing score achieved)
**And** All previous attempts remain visible in assessment history

---
