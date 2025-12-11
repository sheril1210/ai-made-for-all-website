# Story 3.5: Content Upload to Supabase Storage

**Epic:** Epic 3 - Course Content Management & Catalog

**User Story:**
As an **administrator**, I want **to upload course content (videos, images, documents) to Supabase Storage**, So that **content is securely stored and accessible to learners**.

## Acceptance Criteria

**Given** I am editing a module
**When** I upload content
**Then** I can upload: Videos (MP4/MOV/AVI, max 500MB), Text content (rich text editor), Supplementary files (PDFs/docs, max 50MB)
**And** Supabase Storage buckets configured: `course-videos` (private), `course-documents` (private), `course-thumbnails` (public), `module-images` (public)
**And** Videos upload with progress bar and update `modules.content_url`
**And** Documents create records in `module_files` table with soft delete
**And** RLS on Storage: enrolled users access videos/docs, admins full access
**And** File validation client and server-side with clear error messages
**And** UX includes drag-drop, progress indicators, cancel, retry

## Requirements Covered
- FR15: Multi-format content delivery
- FR80: Upload course content

## UI Wireframe

```
┌────────────────────────────────────────────────────────────────────────────┐
│  Admin: Module Content Editor                         [Profile] [Settings] │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Course: Introduction to AI • Module: Understanding ML Basics              │
│                                                                             │
│  [Content] [Files] [Settings]                                             │
│  ─────────                                                                  │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  PRIMARY VIDEO CONTENT                                                 ││
│  │                                                                         ││
│  │  ┌────────────────────────────────────────────────────────────────┐   ││
│  │  │                                                                 │   ││
│  │  │               📹 DRAG VIDEO FILE HERE                          │   ││
│  │  │                 or click to browse                             │   ││
│  │  │                                                                 │   ││
│  │  │        Supported: MP4, MOV, AVI  •  Max: 500 MB                │   ││
│  │  │                                                                 │   ││
│  │  └────────────────────────────────────────────────────────────────┘   ││
│  │                                                                         ││
│  │  [i] Video will be stored in Supabase bucket: course-videos (private) ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  TEXT CONTENT (Optional)                                               ││
│  │                                                                         ││
│  │  ┌────────────────────────────────────────────────────────────────┐   ││
│  │  │  B  I  U  •  H1 H2 H3  •  [≡] [≣] [=]  •  🔗  📷                │   ││
│  │  ├────────────────────────────────────────────────────────────────┤   ││
│  │  │                                                                 │   ││
│  │  │  Machine learning is a subset of artificial intelligence...    │   ││
│  │  │                                                                 │   ││
│  │  │  Key Concepts:                                                  │   ││
│  │  │  • Supervised Learning                                          │   ││
│  │  │  • Unsupervised Learning                                        │   ││
│  │  │  • Training Data                                                │   ││
│  │  │                                                                 │   ││
│  │  └────────────────────────────────────────────────────────────────┘   ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  SUPPLEMENTARY FILES                                                   ││
│  │                                                                         ││
│  │  ┌────────────────────────────────────────────────────────────────┐   ││
│  │  │  📄 Drag PDF or document files here  •  Max: 50 MB each        │   ││
│  │  └────────────────────────────────────────────────────────────────┘   ││
│  │                                                                         ││
│  │  Uploaded Files:                                                       ││
│  │  (None yet)                                                            ││
│  │                                                                         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │  Save Content    │  │  Cancel          │                              │
│  └──────────────────┘  └──────────────────┘                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘

VIDEO UPLOAD IN PROGRESS:
┌────────────────────────────────────────────────────────────────────────────┐
│  PRIMARY VIDEO CONTENT                                                     │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │  📹 ml-basics-intro.mp4                                   [×] Cancel│   │
│  │  145 MB / 320 MB  (45%)                                            │   │
│  │                                                                     │   │
│  │  ████████████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │   │
│  │                                                                     │   │
│  │  ⏱ 2 minutes remaining  •  Upload speed: 1.2 MB/s                 │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  [i] You can continue editing other parts while the video uploads         │
└────────────────────────────────────────────────────────────────────────────┘

VIDEO UPLOAD COMPLETE:
┌────────────────────────────────────────────────────────────────────────────┐
│  PRIMARY VIDEO CONTENT                                                     │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │  ┌──────────────────────────────────────────────────────────────┐ │   │
│  │  │                                                               │ │   │
│  │  │                       VIDEO PREVIEW                           │ │   │
│  │  │                     [▶ Play Preview]                          │ │   │
│  │  │                                                               │ │   │
│  │  │                   ml-basics-intro.mp4                         │ │   │
│  │  │                   Duration: 12:45  •  320 MB                  │ │   │
│  │  │                                                               │ │   │
│  │  └──────────────────────────────────────────────────────────────┘ │   │
│  │                                                                     │   │
│  │  ✓ Upload complete                                   [Replace]    │   │
│  │                                                                     │   │
│  │  Storage: course-videos/ml-basics-intro-a8f3e2b1.mp4              │   │
│  └────────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────────┘

SUPPLEMENTARY FILES UPLOADED:
┌────────────────────────────────────────────────────────────────────────────┐
│  SUPPLEMENTARY FILES                                        [+ Add File]   │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │  📄 ML_Fundamentals_Slides.pdf                                     │   │
│  │     2.4 MB  •  Uploaded: Dec 11, 2025                              │   │
│  │     course-documents/ml-slides-d3a9f1c2.pdf       [Delete]        │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │  📄 Practice_Exercises.pdf                                         │   │
│  │     1.8 MB  •  Uploaded: Dec 11, 2025                              │   │
│  │     course-documents/practice-ex-b7e4d8f3.pdf     [Delete]        │   │
│  └────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  [i] Files are stored in Supabase bucket: course-documents (private)      │
│  [i] Enrolled students can download these files                            │
└────────────────────────────────────────────────────────────────────────────┘

UPLOAD ERROR STATE:
┌────────────────────────────────────────────────────────────────────────────┐
│  ⚠ Upload Failed                                                           │
│                                                                             │
│  File: large-video-course.mp4                                              │
│                                                                             │
│  Error: File size exceeds maximum allowed (650 MB / 500 MB max)           │
│                                                                             │
│  Please compress your video or split into smaller parts before uploading.  │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                              │
│  │   Try Again      │  │     Cancel       │                              │
│  └──────────────────┘  └──────────────────┘                              │
└────────────────────────────────────────────────────────────────────────────┘

FILE TYPE VALIDATION ERROR:
┌────────────────────────────────────────────────────────────────────────────┐
│  ⚠ Invalid File Type                                                       │
│                                                                             │
│  File: presentation.pptx                                                   │
│                                                                             │
│  This file type is not supported for supplementary documents.              │
│                                                                             │
│  Supported formats:                                                        │
│  • PDF (.pdf)                                                              │
│  • Word Documents (.doc, .docx)                                            │
│  • Text Files (.txt)                                                       │
│                                                                             │
│  Please convert your file to a supported format and try again.             │
│                                                                             │
│  ┌──────────────────┐                                                      │
│  │       OK         │                                                      │
│  └──────────────────┘                                                      │
└────────────────────────────────────────────────────────────────────────────┘
```

**Key UI Elements:**
- Module content editor with tabs (Content, Files, Settings)
- Primary video upload area:
  - Large drag-and-drop zone with visual affordance
  - Click to browse alternative
  - Supported formats and size limits clearly displayed
  - Storage bucket information shown
- Video upload progress indicator:
  - Filename with cancel button
  - File size progress (current / total)
  - Visual progress bar with percentage
  - Estimated time remaining and upload speed
  - Cancel upload option
- Video upload complete state:
  - Video preview thumbnail with play button
  - Filename, duration, and size displayed
  - Storage path shown
  - Replace video button for updates
- Rich text editor for supplementary text content:
  - Formatting toolbar (bold, italic, underline, headings, lists)
  - Link and image insertion options
  - Clean editing interface
- Supplementary files section:
  - Drag-and-drop zone for PDFs and documents
  - Max file size displayed (50 MB)
  - Uploaded files list with:
    - File icon, name, size, upload date
    - Storage path reference
    - Delete action button
  - Add File button for additional uploads
  - Storage bucket and access info
- Error handling:
  - File size exceeded error with clear message and retry option
  - File type validation error with supported formats list
  - Network error recovery with retry button
- Client-side and server-side validation
- Clear visual feedback for all states (empty, uploading, complete, error)
- Save Content and Cancel buttons
- Accessible: keyboard navigation, ARIA live regions for upload progress, clear focus states
- RLS enforcement noted: enrolled users can access videos/docs, admins have full access
