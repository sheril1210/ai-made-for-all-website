# Story 5.5: Automatic MCQ Grading Engine

**Epic:** Epic 5 - Assessment System & Grading

As a **system**,
I want **to automatically grade multiple-choice questions upon submission**,
So that **students receive instant results for objective assessments**.

**Acceptance Criteria:**

**Given** A student submits an assessment containing MCQ questions
**When** `student_assessment_attempts.status` is updated to 'submitted'
**Then** For each MCQ question:
  - Compare `student_answers.answer_metadata.selected_option` with `questions.question_metadata.correct_answer`
  - If match: Set `student_answers.is_correct = TRUE` and `points_awarded = questions.points`
  - If no match: Set `student_answers.is_correct = FALSE` and `points_awarded = 0`
  - Set `student_answers.graded_at = now()`

**And** After all MCQ questions are graded:
  - Call `calculate_attempt_score(attempt_id)` to compute total score
  - Update `student_assessment_attempts.score` with calculated percentage
  - Update `student_assessment_attempts.passed` based on `score >= assessments.passing_score`
  - If assessment has ONLY MCQ questions (no manual grading needed):
    - Update `student_assessment_attempts.status = 'graded'`
    - Trigger notification to student (Story 5.10)

**And** If assessment has mixed question types (MCQ + text/file):
  - Compute partial score from MCQ questions only
  - Keep `status = 'submitted'` (not 'graded') until teacher reviews manual questions
  - Display partial score to student with note: "Preliminary score (pending manual review)"

**And** Edge case handling:
  - If student leaves MCQ questions unanswered (answer_metadata is NULL), treat as incorrect
  - If question is soft-deleted after attempt starts, exclude from score calculation

---
