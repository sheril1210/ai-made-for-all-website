# Story 4.3: Video Player with Progress Tracking

**Epic:** Epic 4 - Learning Module Delivery & Navigation

As a **student**,
I want **to watch module videos with progress tracking**,
So that **I can learn from video content and resume where I left off**.

**Acceptance Criteria:**

**Given** A module has `content_type = 'video'` or `'mixed'`
**When** I view the module
**Then** I see an embedded video player with:

**Video Player Features:**
- Play/Pause button
- Volume control (with mute option)
- Playback speed control (0.5x, 1x, 1.25x, 1.5x, 2x)
- Full-screen toggle
- Progress bar (scrubbing)
- Current time / Total duration display
- Captions toggle (if captions available - Epic 10)
- Picture-in-picture (optional)

**Video Player Implementation:**
- Use HTML5 `<video>` element with custom controls (or library like video.js, Plyr)
- Video source from Supabase Storage (authenticated URL)
- Responsive (fills container width, maintains aspect ratio)
- Keyboard shortcuts:
  - Space: Play/Pause
  - Arrow keys: Skip forward/back 5 seconds
  - M: Mute/Unmute
  - F: Full-screen
  - 0-9: Jump to 0%-90% of video

**Progress Tracking:**
- As I watch the video, progress is tracked:
  - Every 5 seconds, the current playback position is recorded
  - `module_progress.progress_percentage` is updated:
    - `progress_percentage = (current_time / total_duration) * 100`
  - Updates are sent to backend via API endpoint or React Query mutation
  - Autosave with debouncing (don't spam backend)

**Resume Functionality:**
- When I return to a module with partial progress:
  - Video starts at my last watched position
  - "Resume from X:XX" message shown (optional dismissible notification)
  - If progress > 90%, video starts from beginning with "Rewatch" option

**Completion Detection:**
- When I watch >= 90% of the video:
  - Module is considered "viewed"
  - Combined with assessment completion (Epic 5), module can be marked complete
  - If no assessment exists, module auto-completes at 90% watch

**And** Video loading states:
- Loading spinner while video buffering
- Error handling if video fails to load:
  - "Unable to load video. Please try again."
  - Retry button
  - Contact support link

**And** Network resilience:
- If connection drops during playback: Pause and show "Connection lost" message
- Resume when connection restored
- Progress is saved even if session ends abruptly (periodic autosave)

**And** Performance:
- Video URLs use Supabase Storage signed URLs (expires after X hours)
- CDN delivery for fast loading
- Adaptive bitrate streaming (if supported, future enhancement)

**And** Accessibility:
- Video player controls are keyboard accessible
- ARIA labels for all buttons
- Captions available (Epic 10 - Story 10.3)
- Transcripts available (Epic 10)
- Screen reader announces play/pause state

**And** Analytics:
- Video watch events logged in `learning_sessions` table
- Watch percentage tracked
- Completion events logged

---

## UI Wireframe

```
┌──────────────────────────────────────────────────────────────────────┐
│  Module 3: Neural Networks - Introduction Video                     │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                                                                  │ │
│  │                                                                  │ │
│  │                     VIDEO DISPLAY AREA                          │ │
│  │                                                                  │ │
│  │                    (16:9 aspect ratio)                          │ │
│  │                                                                  │ │
│  │                                                                  │ │
│  │  ┌────────────────────────────────────────────────────────────┐ │ │
│  │  │ ▶  ⏸  [🔊 ▂▃▅▆] ⚙️  CC  [PiP] [⛶]          12:45 / 18:30 │ │ │
│  │  │ ━━━━━━━━━━━━━━━━━●───────────────────────────────────     │ │ │
│  │  └────────────────────────────────────────────────────────────┘ │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  ┌───────────────────────────────────────────────────────────┐      │
│  │ ℹ️  Resume from 12:45 where you left off                  [X] │   │
│  └───────────────────────────────────────────────────────────┘      │
│                                                                       │
│  Video Controls Legend:                                              │
│  ▶/⏸ Play/Pause  |  🔊 Volume  |  ⚙️ Speed (0.5x - 2x)              │
│  CC Captions     |  PiP Picture-in-Picture  |  ⛶ Fullscreen         │
│                                                                       │
│  Keyboard Shortcuts:                                                 │
│  SPACE: Play/Pause  |  ← → : Skip 5s  |  M: Mute  |  F: Fullscreen  │
│  0-9: Jump to 0%-90%                                                 │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │  Progress Tracking                                          │    │
│  │  ━━━━━━━━━━━━━●──────────  68% watched                     │    │
│  │  Autosaved 5 seconds ago                                    │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Large video player with 16:9 aspect ratio (responsive)
- Custom control bar with all standard controls
- Play/Pause, Volume slider with mute toggle
- Playback speed selector (0.5x, 1x, 1.25x, 1.5x, 2x)
- Captions toggle button (CC)
- Picture-in-Picture mode toggle
- Fullscreen toggle
- Scrubbing progress bar (click/drag to jump)
- Current time / Total duration display
- Resume notification (dismissible) showing last watched position
- Progress tracking indicator showing watch percentage
- Autosave status indicator
- Keyboard shortcuts reference
- Loading spinner (not shown - appears during buffering)
- Error state with retry button (not shown - appears on load failure)

---
