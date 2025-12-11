# Story 4.7: Module Completion Logic

**Epic:** Epic 4 - Learning Module Delivery & Navigation

As a **student**,
I want **modules to be automatically marked as complete when I finish them**,
So that **my progress is accurately tracked without manual effort**.

**Acceptance Criteria:**

**Given** I am viewing a module
**When** I complete the module content
**Then** The module is marked as complete based on the following logic:

**Completion Criteria (by content type):**

**Video Modules:**
- Automatic completion when `progress_percentage >= 90`
- Video watch progress tracked in Story 4.3
- When threshold reached:
  - `module_progress.status = 'completed'`
  - `module_progress.completed_at = now()`
  - `module_progress.progress_percentage = 100` (set to 100 for consistency)

**Text Modules:**
- Automatic completion when user scrolls to bottom (90% of content height)
- Scroll tracking with JavaScript (IntersectionObserver or scroll event)
- When threshold reached:
  - `module_progress.status = 'completed'`
  - `module_progress.completed_at = now()`
  - `module_progress.progress_percentage = 100`

**Mixed Modules (video + text):**
- Requires both:
  - Video watched >= 90%
  - Text content scrolled to bottom
- When both conditions met: mark complete

**Modules with Assessments (Epic 5):**
- Completion requires passing the assessment (score >= passing_threshold)
- Content viewing is necessary but not sufficient
- Assessment completion overrides content-only completion logic
- Note: Implemented fully in Epic 5, Story 5.X

**And** Manual "Mark as Complete" option:
- "Mark as Complete" button visible if:
  - Module has no assessment
  - User has viewed most of the content (e.g., > 50%)
- Clicking button:
  - Sets `status = 'completed'`, `completed_at = now()`, `progress_percentage = 100`
  - Shows confirmation: "Module marked complete!"
  - Unlock next module

**And** Completion animation:
- When module is marked complete:
  - Checkmark animation (gentle, 150-250ms per UXR26)
  - Success message: "Module completed!" (encouraging tone per UXR39)
  - Confetti or celebration effect (optional, age-appropriate, subtle)
  - "Continue to Next Module" button appears prominently

**And** Course completion check:
- After each module completion:
  - Check if all modules in the course are completed
  - If yes:
    - Update `enrollments.status = 'completed'`
    - Update `enrollments.completed_at = now()`
    - Update `enrollments.progress_percentage = 100`
    - Trigger course completion flow (Epic 6 - certificate generation)

**And** Database trigger (optional) or backend logic:
```sql
-- Trigger to update enrollment progress when module is completed
CREATE OR REPLACE FUNCTION update_enrollment_progress()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    UPDATE enrollments
    SET progress_percentage = (
      SELECT ROUND((COUNT(CASE WHEN status = 'completed' THEN 1 END)::DECIMAL / COUNT(*)::DECIMAL) * 100)
      FROM module_progress
      WHERE user_id = NEW.user_id
      AND course_id = NEW.course_id
      AND deleted_at IS NULL
    ),
    updated_at = now()
    WHERE user_id = NEW.user_id
    AND course_id = NEW.course_id
    AND deleted_at IS NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER module_completion_trigger
AFTER UPDATE OF status ON module_progress
FOR EACH ROW
EXECUTE FUNCTION update_enrollment_progress();
```

**And** Completion notifications:
- User sees in-app notification: "Module completed!"
- Parents receive notification (if linked): "Your child completed Module X"
- Teachers receive notification (if linked): "Student completed Module X"
- Notifications are non-intrusive (toast, not modal)

**And** Un-completion (edge case):
- If admin resets module progress: `status` reverts to `'in_progress'`, `completed_at = NULL`
- User can re-complete module
- Course completion is recalculated

**And** Accessibility:
- Completion status announced to screen readers
- Success message has proper ARIA role (alert or status)
- Focus management (focus moves to "Next Module" button)

---
