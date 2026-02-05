# Story 5.4: File Upload Assessment with Storage Integration

**Epic:** Epic 5 - Assessment System & Grading

As a **student**,
I want **to upload files (PDF, DOCX, images) as assessment answers**,
So that **I can submit projects, essays, or diagrams for grading**.

**Acceptance Criteria:**

**Given** I am taking an assessment with file upload questions
**When** I view a file upload question
**Then** I see:
- Question text
- File upload area with drag-and-drop support
- Accepted file types listed (e.g., "PDF, DOCX, PNG, JPG - Max 10MB")
- "Previous" and "Next" navigation buttons

**When** I drag and drop a file or click to browse

**Then** File is validated:
  - File type must be in allowed list (per question_metadata.allowed_types or default: pdf, docx, png, jpg)
  - File size must be ≤ 10MB
**And** If validation fails, error message appears: "File type not allowed" or "File too large (max 10MB)"

**When** File validation passes
**Then** File uploads to Supabase Storage:
  - Bucket: `assessment-submissions`
  - Path: `{user_id}/{attempt_id}/{question_id}/{filename}`
**And** Upload progress indicator shows percentage
**And** After upload completes:
  - `student_answers.answer_file_url` is set to storage path
  - `is_correct = NULL` (requires manual grading)
  - File preview appears (thumbnail for images, file name for documents)

**When** I upload a replacement file
**Then** Old file is deleted from storage
**And** New file replaces it

**When** I submit the assessment
**Then** All uploaded files remain in storage
**And** RLS policy ensures only the student and assigned teacher can access files

**And** RLS policy for `assessment-submissions` bucket:
```sql
CREATE POLICY select_own_submissions ON storage.objects
FOR SELECT
USING (
  bucket_id = 'assessment-submissions' AND
  auth.uid()::text = (string_to_array(name, '/'))[1]
);

CREATE POLICY insert_own_submissions ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'assessment-submissions' AND
  auth.uid()::text = (string_to_array(name, '/'))[1]
);
```

---
