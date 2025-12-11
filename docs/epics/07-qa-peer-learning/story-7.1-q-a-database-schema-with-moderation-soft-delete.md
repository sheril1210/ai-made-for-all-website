# Story 7.1: Q&A Database Schema with Moderation & Soft Delete

**Epic:** Epic 7 - Course-Level Q&A & Peer Learning

As a **developer**,
I want **database tables for Q&A threads, replies, moderation, and flagging**,
So that **I can store course discussions with proper moderation controls**.

**Acceptance Criteria:**

**Given** Supabase is connected with existing course schema
**When** I create Q&A database migrations
**Then** The following structure exists:

**Table 1: `qa_questions`**
- `id` (UUID, primary key, default gen_random_uuid())
- `course_id` (UUID, foreign key → `courses(id)` ON DELETE CASCADE)
- `module_id` (UUID, nullable, foreign key → `modules(id)`) - optional: question tied to specific module
- `user_id` (UUID, foreign key → `profiles(id)` ON DELETE CASCADE)
- `title` (text, not null) - question title (max 200 chars)
- `body` (text, not null) - question details
- `status` (enum: 'pending_moderation', 'approved', 'rejected', 'flagged')
- `moderation_reason` (text, nullable) - reason for rejection/flagging
- `upvotes` (integer, default 0)
- `reply_count` (integer, default 0)
- `is_answered` (boolean, default FALSE) - TRUE if teacher/peer marked answer as helpful
- `created_at` (timestamp with time zone, default now())
- `updated_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete**

**Table 2: `qa_replies`**
- `id` (UUID, primary key, default gen_random_uuid())
- `question_id` (UUID, foreign key → `qa_questions(id)` ON DELETE CASCADE)
- `user_id` (UUID, foreign key → `profiles(id)` ON DELETE CASCADE)
- `body` (text, not null)
- `status` (enum: 'pending_moderation', 'approved', 'rejected', 'flagged')
- `moderation_reason` (text, nullable)
- `upvotes` (integer, default 0)
- `is_helpful` (boolean, default FALSE) - marked by question author or teacher
- `created_at` (timestamp with time zone, default now())
- `updated_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete**

**Table 3: `qa_votes`** (tracks upvotes to prevent duplicate votes)
- `id` (UUID, primary key, default gen_random_uuid())
- `user_id` (UUID, foreign key → `profiles(id)` ON DELETE CASCADE)
- `votable_type` (enum: 'question', 'reply')
- `votable_id` (UUID, not null) - references `qa_questions.id` or `qa_replies.id`
- `created_at` (timestamp with time zone, default now())
- Unique constraint on (`user_id`, `votable_type`, `votable_id`) - one vote per user per item

**Table 4: `qa_flags`** (user-reported inappropriate content)
- `id` (UUID, primary key, default gen_random_uuid())
- `user_id` (UUID, foreign key → `profiles(id)`) - user who flagged
- `flaggable_type` (enum: 'question', 'reply')
- `flaggable_id` (UUID, not null)
- `reason` (enum: 'spam', 'inappropriate', 'offensive', 'other')
- `details` (text, nullable) - optional explanation
- `status` (enum: 'pending', 'reviewed_approved', 'reviewed_removed')
- `reviewed_by` (UUID, nullable, foreign key → `profiles(id)`) - moderator
- `reviewed_at` (timestamp with time zone, nullable)
- `created_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete**

**Table 5: `moderation_log`** (immutable audit log - NO soft delete)
- `id` (UUID, primary key, default gen_random_uuid())
- `moderator_id` (UUID, foreign key → `profiles(id)`)
- `action` (enum: 'approved', 'rejected', 'flagged', 'removed', 'restored')
- `content_type` (enum: 'question', 'reply')
- `content_id` (UUID, not null)
- `reason` (text, nullable)
- `created_at` (timestamp with time zone, default now())
- **Note:** NO `deleted_at` field - this is an immutable audit log for compliance (FR102)

**And** RLS policies:
- Students can INSERT questions/replies (creates with `status = 'pending_moderation'`)
- Students can SELECT approved questions/replies only
- Students can UPDATE/DELETE their own pending content (within 5 minutes of posting)
- Teachers can SELECT all questions/replies for their courses
- Teachers can UPDATE status (moderate content)
- Admins can SELECT and moderate all content
- Service role has full access

**And** Database functions:

**1. Increment upvote count:**
```sql
CREATE OR REPLACE FUNCTION increment_upvote(p_votable_type TEXT, p_votable_id UUID)
RETURNS void AS $$
BEGIN
  IF p_votable_type = 'question' THEN
    UPDATE qa_questions SET upvotes = upvotes + 1 WHERE id = p_votable_id;
  ELSIF p_votable_type = 'reply' THEN
    UPDATE qa_replies SET upvotes = upvotes + 1 WHERE id = p_votable_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

**2. Update reply count when reply is added:**
```sql
CREATE OR REPLACE FUNCTION update_question_reply_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE qa_questions SET reply_count = reply_count + 1 WHERE id = NEW.question_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE qa_questions SET reply_count = reply_count - 1 WHERE id = OLD.question_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_reply_count
AFTER INSERT OR DELETE ON qa_replies
FOR EACH ROW EXECUTE FUNCTION update_question_reply_count();
```

---
