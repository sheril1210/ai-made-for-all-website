# Story 4.5: Progress Tracking & Autosave

**Epic:** Epic 4 - Learning Module Delivery & Navigation

As a **student**,
I want **my learning progress to be automatically saved**,
So that **I never lose my place and can resume seamlessly**.

**Acceptance Criteria:**

**Given** I am viewing a module
**When** I interact with the content
**Then** My progress is automatically tracked and saved:

**Session Tracking:**
- When I open a module:
  - A `learning_session` record is created with `session_start = now()`
  - Session ID is stored in client state (React context or local storage)
- While viewing the module:
  - Session is active (session_end = NULL)
  - Periodic heartbeat (every 30 seconds) confirms I'm still active
- When I leave the module (close tab, navigate away):
  - Session is closed: `session_end = now()`
  - `duration_seconds` is calculated: `session_end - session_start`
  - Total time is added to `module_progress.time_spent_seconds`

**Progress Autosave (Video Modules):**
- As video plays, progress is tracked:
  - Every 5 seconds, `module_progress.progress_percentage` is updated
  - API call to backend with current watch percentage
  - Debounced to prevent excessive requests (batch updates)
- Progress is persisted to database:
  - `progress_percentage = (current_time / duration) * 100`
  - `last_accessed_at = now()`
  - `updated_at = now()`

**Progress Autosave (Text Modules):**
- As I scroll through text content:
  - Scroll position is tracked
  - When I reach bottom (or 90% of content): progress_percentage = 100
  - API call updates `module_progress.progress_percentage`
- Alternative: Manual "Mark as Complete" button
  - Sets `progress_percentage = 100`
  - Sets `status = 'completed'`

**Module Status Updates:**
- `status = 'not_started'`: No progress record exists
- `status = 'in_progress'`: Progress exists, progress_percentage < 100 OR not completed
- `status = 'completed'`: progress_percentage = 100 AND completed_at IS NOT NULL

**And** Autosave indicator:
- Subtle "Saving..." / "Saved" indicator (similar to Epic 2, Story 2.8)
- Shown near progress bar or in header
- Updates in real-time as autosave occurs
- Error state if autosave fails: "Failed to save progress. Retrying..."

**And** Offline resilience (Optional for MVP):
- If network connection is lost:
  - Progress is cached in local storage
  - "Offline mode" indicator shown
  - When connection restores, cached progress is synced
- For MVP: Show "Connection lost" warning, pause autosave

**And** Enrollment progress calculation:
- Overall course progress is calculated from `module_progress`:
  - `enrollments.progress_percentage = (completed_modules / total_modules) * 100`
  - Updated whenever a module is completed
  - Triggered by database trigger or backend logic

**And** React Query implementation:
- Use React Query mutations for progress updates
- Optimistic updates (UI updates immediately, syncs in background)
- Retry logic if mutation fails
- Invalidate queries when progress changes (refresh dashboard, module list)

**And** Performance:
- Autosave doesn't impact user experience (no UI blocking)
- Debounced updates (max 1 request per 5 seconds)
- Batch multiple progress updates if possible
- Lightweight API payloads (only changed fields)

**And** Data consistency:
- If multiple tabs/devices are open:
  - Latest progress wins (last-write-wins strategy)
  - Optional: Warn user if progress conflict detected
  - For MVP: Accept race conditions (unlikely scenario)

---
