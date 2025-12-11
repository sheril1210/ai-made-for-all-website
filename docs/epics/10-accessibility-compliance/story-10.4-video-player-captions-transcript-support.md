# Story 10.4: Video Player Captions & Transcript Support

**Epic:** Epic 10 - Accessibility & Compliance Features

As a **user who is deaf or hard of hearing**,
I want **all video content to have synchronized captions and transcripts**,
So that **I can access course content without relying on audio**.

**Acceptance Criteria:**

**Given** A course module contains video content
**When** The video player loads
**Then** Captions are available:
- Captions file format: WebVTT (`.vtt`)
- Stored in Supabase Storage alongside video: `course-videos/{course_id}/{module_id}/captions.vtt`
- Video player (e.g., React Player or custom HTML5 player) loads captions via `<track>` element:
```html
<video controls>
  <source src="video.mp4" type="video/mp4">
  <track kind="captions" src="captions.vtt" srclang="en" label="English" default>
</video>
```

**When** I click the "CC" (closed captions) button on the video player
**Then** Captions toggle on/off

**When** Captions are enabled
**Then** Captions are:
- Synchronized with audio (accurate timing)
- Readable (white text on black background with transparency, or user-customizable)
- Positioned at bottom center of video (default)

**And** Caption customization options (NFR41):
- Settings menu in video player:
  - Font size: Small / Medium / Large
  - Text color: White / Yellow / Black
  - Background color: Black / Gray / Transparent
  - Position: Bottom / Top
- User preferences saved in `user_settings` table
- Settings persist across sessions

**When** Video content has no captions available (admin hasn't uploaded yet)
**Then** Video player shows warning: "⚠️ Captions not available for this video."
**And** Admin is notified to upload captions (part of content management workflow)

**And** Transcript availability:
- Each video has a transcript available as plain text or HTML
- Transcript accessible via "View Transcript" link below video player
- Transcript opens in expandable panel or separate page
- Transcript is searchable (Ctrl+F)

**And** Admin content upload workflow (Epic 3) includes caption upload:
- When admin uploads video, caption upload field is available
- Caption format validation (must be .vtt or .srt)
- Option to auto-generate captions via third-party service (e.g., AWS Transcribe, Rev.com integration)

**And** Accessibility compliance:
- WCAG 2.1 AA Level 1.2.2 (Captions for prerecorded audio-video)
- NFR40: All video content must have accurate, synchronized captions

## UI Wireframe

**Note:** This story implements technical accessibility enhancements that apply across all existing UI components rather than introducing new screens. See the frontend design system documentation for how these patterns are integrated into each component.

**Technical Implementation:**
- WebVTT caption file format (.vtt) stored in Supabase Storage alongside video files
- Video player integration using HTML5 `<track>` element for caption loading (kind="captions", srclang="en", label="English")
- CC button on video player for toggling captions on/off
- Caption customization options (font size, text color, background color, position) saved in user_settings table
- Transcript availability as plain text or HTML with "View Transcript" link below video player
- Transcript panel that is searchable (Ctrl+F)
- Admin content upload workflow includes caption upload field with format validation (.vtt or .srt)
- Option for auto-generated captions via third-party service integration (AWS Transcribe, Rev.com)
- Warning message displayed when captions are not available for a video
- WCAG 2.1 AA Level 1.2.2 compliance for all prerecorded audio-video content

---
