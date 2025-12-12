# Assessment & Grading Implementation Guide
## Quick Reference for Integration

---

## Table of Contents
1. [Type Definitions](#type-definitions)
2. [API Usage Examples](#api-usage-examples)
3. [Component Integration](#component-integration)
4. [Helper Functions](#helper-functions)
5. [Database Setup](#database-setup)
6. [Testing Guide](#testing-guide)

---

## Type Definitions

**File:** `src/types/assessment.ts`

### Core Types

```typescript
// Enums
type AssessmentType = 'mcq' | 'short_answer' | 'file_upload' | 'mixed'
type QuestionType = 'mcq' | 'short_answer' | 'file_upload'
type AssessmentStatus = 'draft' | 'published' | 'archived'
type AttemptStatus = 'in_progress' | 'submitted' | 'graded'

// Main entities
interface Assessment { ... }
interface Question { ... }
interface StudentAssessmentAttempt { ... }
interface StudentAnswer { ... }
interface TeacherFeedbackTemplate { ... }

// Analysis
interface AssessmentAnalytics { ... }
interface AssessmentResult { ... }
interface QuestionAnalytics { ... }
```

---

## API Usage Examples

### 1. Get Assessment Results (Story 5.7)

**Endpoint:** `GET /api/assessments/results`

```typescript
const response = await fetch(
  `/api/assessments/results?assessmentId=${id}&attemptId=${attemptId}`,
  {
    headers: {
      'authorization': `Bearer ${token}`
    }
  }
)
const result: AssessmentResult = await response.json()

// Result structure:
// {
//   attempt: StudentAssessmentAttempt,
//   assessment: Assessment,
//   questions: QuestionWithAnswers[],
//   totalPoints: number,
//   isPartiallyGraded: boolean,
//   attemptsRemaining: number | null
// }
```

**Usage in Component:**
```typescript
<AssessmentResultsPage
  assessmentId={assessmentId}
  attemptId={attemptId}
/>
```

---

### 2. Create Retry Attempt (Story 5.8)

**Endpoint:** `POST /api/assessments/retry`

```typescript
const response = await fetch('/api/assessments/retry', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    assessmentId: id,
    previousAttemptId: attemptId
  })
})

const { newAttempt, hints, attemptsRemaining } = await response.json()

// hints: {
//   'q1': { hint: 'Review section X', wrongOptions: ['A'] },
//   'q2': { hint: 'Think about...', wrongOptions: ['B'] }
// }
```

---

### 3. Feedback Templates (Story 5.9)

**Get Templates:**
```typescript
const templates = await fetch('/api/teacher/feedback-templates', {
  headers: { 'x-user-id': userId }
})
const data = await templates.json() // TeacherFeedbackTemplate[]
```

**Create Template:**
```typescript
await fetch('/api/teacher/feedback-templates', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-user-id': userId
  },
  body: JSON.stringify({
    templateName: 'Good explanation',
    templateText: 'Excellent work!'
  })
})
```

---

### 4. Grade Answer (Story 5.9, 5.10)

**Endpoint:** `POST /api/teacher/grade-answer`

```typescript
await fetch('/api/teacher/grade-answer', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-user-id': userId
  },
  body: JSON.stringify({
    answerId: 'ans1',
    pointsAwarded: 8,
    feedback: 'Great work!',
    saveAsTemplate: true,
    templateName: 'Great work template'
  })
})

// Automatically:
// - Grades the answer
// - Updates attempt status if all graded
// - Creates notification (Story 5.10)
// - Saves template if requested
```

---

### 5. Get Grading Queue (Story 5.9)

**Endpoint:** `GET /api/teacher/grading-queue`

```typescript
const queue = await fetch(
  `/api/teacher/grading-queue?assessmentId=${assessmentId}`,
  { headers: { 'x-user-id': userId } }
)
const { assessment_title, pending_count, graded_count, queue } = await queue.json()

// queue: [
//   {
//     attempt_id: 'att1',
//     student_name: 'John',
//     student_age_group: '14-17',
//     student_dreyfus_stage: 'intermediate',
//     submitted_at: '2025-12-12T10:00:00Z',
//     total_questions: 10,
//     graded_count: 5
//   }
// ]
```

---

### 6. Assessment Analytics (Story 5.11)

**Endpoint:** `GET /api/teacher/assessment-analytics`

```typescript
const analytics = await fetch(
  `/api/teacher/assessment-analytics?courseId=${courseId}`,
  { headers: { 'x-user-id': userId } }
)

const {
  overallPerformance,
  studentPerformance,
  strugglingStudents
} = await analytics.json()

// overallPerformance:
// {
//   assessmentBreakdown: [
//     {
//       assessment_id: 'a1',
//       title: 'Quiz 1',
//       averageScore: 84,
//       passRate: 92,
//       attemptCount: 42,
//       questionAnalytics: [...]
//     }
//   ],
//   averagePassRate: 88,
//   totalAssessmentsTaken: 154,
//   pendingGradingCount: 26
// }
```

---

### 7. Soft Delete & Archive (Story 5.12)

**Archive Assessment:**
```typescript
await fetch(`/api/assessments/archive?assessmentId=${id}`, {
  method: 'DELETE'
})
```

**Restore Assessment:**
```typescript
await fetch('/api/assessments/archive', {
  method: 'PATCH',
  body: JSON.stringify({ assessmentId: id })
})
```

**Get Archived Assessments:**
```typescript
const archived = await fetch(
  `/api/assessments/archived?courseId=${courseId}`
)
const { archivedAssessments, count } = await archived.json()
```

---

## Component Integration

### Assessment Results Page

**Location:** `src/components/assessment/AssessmentResultsPage.tsx`

```typescript
import { AssessmentResultsPage } from '@/components/assessment/AssessmentResultsPage'

// Usage
<AssessmentResultsPage
  assessmentId="a1"
  attemptId="att1"
/>
```

**Features:**
- Displays full assessment results
- Shows question breakdown
- Handles partial grades
- Provides retry button
- Shows success/fail messaging

### Grading Queue Interface

**Location:** `src/components/teacher/GradingQueue.tsx`

```typescript
import { GradingQueueComponent } from '@/components/teacher/GradingQueue'

// Usage
<GradingQueueComponent
  assessmentId="a1"
  courseId="c1"
/>
```

**Features:**
- Student context display
- Feedback templates
- Quick grade mode
- Keyboard shortcuts
- Summary statistics

### Analytics Dashboard

**Location:** `src/components/teacher/AssessmentAnalyticsDashboard.tsx`

```typescript
import { AssessmentAnalyticsDashboard } from '@/components/teacher/AssessmentAnalyticsDashboard'

// Usage
<AssessmentAnalyticsDashboard courseId="c1" />
```

**Features:**
- Three tabs: Dashboard, Questions, Students
- Charts and metrics
- Struggling student identification
- Question difficulty analysis

---

## Helper Functions

**File:** `src/lib/assessment-helpers.ts`

### Essential Functions

```typescript
import {
  calculateAssessmentScore,
  getCorrectnessIndicator,
  calculateAttemptsRemaining,
  generateHintsForRetry,
  calculateGradingSummary,
  getPassFailBadge,
  formatScoreDisplay,
  canRetry,
  getStudentRecommendation
} from '@/lib/assessment-helpers'

// Calculate score
const { score, passed, percentage } = calculateAssessmentScore(answers, questions)

// Check correctness
const indicator = getCorrectnessIndicator(answer, questionPoints)
// Returns: 'correct' | 'incorrect' | 'partial' | 'pending'

// Remaining attempts
const remaining = calculateAttemptsRemaining(currentAttempt, maxAttempts)

// Generate hints for retry
const hints = generateHintsForRetry(previousAnswers, questions)

// Grading summary
const summary = calculateGradingSummary(attempts)
// { totalGraded, averageScore, passRate, distribution }

// Can retry?
const allowed = canRetry(attempt, assessment)

// Badge styling
const { text, color, icon } = getPassFailBadge(passed)
```

---

## Database Setup

### Prerequisites
1. Supabase project created
2. Tables already exist (from earlier migrations):
   - `assessments`
   - `questions`
   - `student_assessment_attempts`
   - `student_answers`
   - `notifications`

### New Table to Create

**Run Migration:**
```bash
supabase db push
```

This creates the `teacher_feedback_templates` table with:
- `id` (UUID PK)
- `teacher_id` (foreign key to profiles)
- `template_name` (TEXT)
- `template_text` (TEXT)
- `created_at` (TIMESTAMPTZ)
- `deleted_at` (soft delete)

### RLS Policies Automatically Applied:
- Teachers read/create/update/delete their own templates
- Admins manage all templates
- Service role full access

---

## Testing Guide

### Run All Tests
```bash
npm test  # or: vitest
```

### Run Specific Test Suite
```bash
vitest story-5.7-results-page.test.ts
vitest story-5.8-retry-hints.test.ts
vitest story-5.9-5.10-5.11-5.12.test.ts
```

### Test Structure
```typescript
import { describe, it, expect } from 'vitest'

describe('Story X.X: Feature Name', () => {
  describe('Acceptance Criteria 1', () => {
    it('should do something', () => {
      expect(result).toBe(expected)
    })
  })
})
```

### Test Coverage Areas
1. **API Tests** - Endpoint validation, error handling
2. **Component Tests** - Rendering, user interactions
3. **Business Logic** - Score calculation, hint generation
4. **Edge Cases** - Null values, empty data, limits

---

## Common Workflows

### Student Takes Assessment

```typescript
// 1. Start assessment
const { data: attempt } = await supabase
  .from('student_assessment_attempts')
  .insert({
    user_id: userId,
    assessment_id: assessmentId,
    attempt_number: 1,
    status: 'in_progress'
  })
  .select()
  .single()

// 2. Save answers while working
await supabase
  .from('student_answers')
  .insert({
    attempt_id: attempt.id,
    question_id: questionId,
    answer_text: studentAnswer
  })

// 3. Submit assessment
await supabase
  .from('student_assessment_attempts')
  .update({ status: 'submitted', submitted_at: new Date() })
  .eq('id', attempt.id)
```

### Teacher Grades Assessment

```typescript
// 1. Get grading queue
const queue = await fetch(
  `/api/teacher/grading-queue?assessmentId=${id}`
)

// 2. For each answer, grade it
for (const answer of answers) {
  await fetch('/api/teacher/grade-answer', {
    method: 'POST',
    body: JSON.stringify({
      answerId: answer.id,
      pointsAwarded: 8,
      feedback: 'Good work!',
      saveAsTemplate: false
    })
  })
}

// 3. Automatically on completion:
//    - Attempt status → 'graded'
//    - Score calculated
//    - Notification created
//    - Student notified
```

### Student Views Results

```typescript
// 1. Navigate to results page
<AssessmentResultsPage
  assessmentId={id}
  attemptId={attemptId}
/>

// 2. Component fetches results
const result = await fetch(
  `/api/assessments/results?assessmentId=${id}&attemptId=${attemptId}`
)

// 3. Display with:
//    - Overall score & badge
//    - Question breakdown
//    - Teacher feedback
//    - Retry button (if applicable)
```

### Student Retries Failed Assessment

```typescript
// 1. Click "Retry Assessment" button
const { newAttempt, hints } = await fetch('/api/assessments/retry', {
  method: 'POST',
  body: JSON.stringify({
    assessmentId: id,
    previousAttemptId: attemptId
  })
})

// 2. Display hints for previously wrong questions
// 3. Student answers fresh attempt
// 4. Submit and repeat grading workflow
```

### Teacher Views Analytics

```typescript
<AssessmentAnalyticsDashboard courseId={courseId} />

// Displays:
// - Overall performance trends
// - Assessment breakdown with stats
// - Question difficulty analysis
// - Struggling student identification
// - Recommendations for intervention
```

---

## Environment Setup

### Required Environment Variables
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyxxx...
NEXT_PUBLIC_SUPABASE_SERVICE_KEY=eyxxx...  # For server-side operations
```

### Install Dependencies
```bash
npm install supabase @supabase/supabase-js
```

---

## Troubleshooting

### Issue: "Assessment not found"
- Check assessment hasn't been soft-deleted (deleted_at IS NULL)
- Verify assessment status is 'published'
- Confirm assessment exists in correct module

### Issue: "Attempt not found"
- User must own the attempt (student_assessment_attempts.user_id)
- Check attempt hasn't been soft-deleted
- Verify attempt_id is correct

### Issue: "Max attempts exceeded"
- Check assessment.max_attempts setting
- Count previous attempt_numbers
- Consider if unlimited retries intended

### Issue: Notification not created
- Verify notification preferences are enabled
- Check attempt is transitioning to 'graded' status
- Confirm all answers are graded

### Issue: Templates not showing
- Verify templates belong to current teacher
- Check deleted_at IS NULL in query
- Confirm RLS policies applied

---

## Performance Tips

1. **Analytics Dashboard**
   - Uses 5-minute materialized view refresh
   - Don't query real-time for high-traffic courses
   - Cache results client-side when possible

2. **Grading Queue**
   - Paginate results for large classes
   - Fetch in batches of 10-20 students
   - Pre-fetch feedback templates

3. **Results Page**
   - Parallel fetch: attempt + assessment + questions + answers
   - Use React Query for caching
   - Implement virtual scrolling for many questions

4. **Soft Delete**
   - Always include `WHERE deleted_at IS NULL` in queries
   - Create indexes on (module_id, deleted_at) for better performance
   - Archive old assessments quarterly

---

## Security Reminders

✅ Always validate user_id from auth context
✅ Use parameterized queries (Supabase handles this)
✅ Check RLS policies are enabled on tables
✅ Never return sensitive data not owned by user
✅ Validate file uploads
✅ Rate limit feedback template creation
✅ Audit soft deletes for compliance

---

## Next Steps

1. **Integration**
   - Import components into your page routes
   - Connect API routes to your app
   - Update navigation/routing

2. **Customization**
   - Tailor styling with your Tailwind classes
   - Adjust keyboard shortcuts if needed
   - Customize notification messages

3. **Testing**
   - Run full test suite
   - Test with sample data
   - Verify all workflows

4. **Deployment**
   - Apply database migrations
   - Set environment variables
   - Deploy Next.js app
   - Monitor logs for errors

---

**Documentation Version:** 1.0
**Last Updated:** December 12, 2025
**Status:** Production Ready ✅
