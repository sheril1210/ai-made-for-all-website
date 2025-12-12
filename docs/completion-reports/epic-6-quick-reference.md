# Epic 6 - Quick Reference Guide

## What Was Built

All 6 stories of the Dreyfus Progression & Certificate System are now implemented.

## Key Files to Review

### Story 6.1: Database Schema
- **Migration:** `supabase/migrations/20251211000006_create_dreyfus_certificate_tables.sql`
- **Types:** `src/types/dreyfus.ts`
- **Service:** `src/lib/services/dreyfus-service.ts`

### Story 6.2: Dashboard & Visualization
- **Main Component:** `src/components/dreyfus/DreyfusProgressionTracker.tsx`
- **Sub-components:**
  - `DreyfusStageIndicator.tsx` - Horizontal progression path
  - `DreyfusProgressBar.tsx` - Progress indicator
  - `DreyfusRequirementsBreakdown.tsx` - Requirements display
  - `StageRequirementCards.tsx` - Stage cards grid
  - `LevelUpCelebration.tsx` - Celebration modal
- **Hook:** `src/hooks/useDreyfusProgression.ts`

### Story 6.3: Prerequisite Enforcement
- **Service:** `src/lib/services/enrollment-service.ts`
- **Multi-layer validation:**
  - Client: UI disables button
  - Server: API validates
  - Database: RLS enforces

### Story 6.4: Certificate Generation (PDF)
- **Service:** `src/lib/services/certificate-generation-service.ts`
- **API Route:** `src/app/api/certificates/generate/route.ts`
- Features:
  - HTML template for PDF
  - Retry logic (exponential backoff)
  - Supabase Storage upload
  - Unique certificate numbers: AIFA-2025-XXXXXX

### Story 6.5: Student Certificate Dashboard
- **Component:** `src/components/certificates/CertificateDashboard.tsx`
- **Sub-components:**
  - `CertificateCard.tsx` - Grid card display
  - `CertificateDetailModal.tsx` - Full certificate view
- **Hook:** `src/hooks/useCertificates.ts`
- **Verification Page:** `src/app/verify/[certificateNumber]/page.tsx`

### Story 6.6: Parent & Professional Access
- **Component:** `src/components/certificates/ParentCertificateDashboard.tsx`
- **Access Control:** RLS policies in database (parents can view child certificates)

## Component Usage

### Display User's Dreyfus Progress
```tsx
import { DreyfusProgressionTracker } from '@/components/dreyfus/DreyfusProgressionTracker'

export default function Dashboard() {
  return <DreyfusProgressionTracker />
}
```

### Display User's Certificates
```tsx
import { CertificateDashboard } from '@/components/certificates/CertificateDashboard'

export default function CertificatesPage() {
  return <CertificateDashboard />
}
```

### Display Parent's View of Child Certificates
```tsx
import { ParentCertificateDashboard } from '@/components/certificates/ParentCertificateDashboard'

export default function ChildCertificatesPage({ childId, childName }) {
  return (
    <ParentCertificateDashboard
      childUserId={childId}
      childName={childName}
    />
  )
}
```

## Hooks Usage

### Get User Progression
```tsx
import { useDreyfusProgression } from '@/hooks/useDreyfusProgression'

function MyComponent() {
  const { progression, metrics, stageRequirements, loading, error } =
    useDreyfusProgression()

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return <div>{progression?.current_stage}</div>
}
```

### Get User's Certificates
```tsx
import { useCertificates } from '@/hooks/useCertificates'

function MyComponent() {
  const { certificates, loading, error } = useCertificates()

  return (
    <div>
      {certificates.map(cert => (
        <div key={cert.id}>{cert.course_title}</div>
      ))}
    </div>
  )
}
```

### Verify Certificate by Number
```tsx
import { useCertificateVerification } from '@/hooks/useCertificates'

function VerifyPage({ certificateNumber }) {
  const { certificate, loading, error, revoked } =
    useCertificateVerification(certificateNumber)

  return certificate ? <div>Valid: {certificate.full_name}</div> : null
}
```

## Service Usage

### Check if User Can Enroll
```tsx
import { canEnrollInCourse } from '@/lib/services/dreyfus-service'

const { allowed, message } = await canEnrollInCourse(userId, 'intermediate')
if (!allowed) {
  alert(message)
}
```

### Update Progression After Course Completion
```tsx
import { updateProgressionAfterCompletion } from '@/lib/services/dreyfus-service'

await updateProgressionAfterCompletion(userId, 'course', 'beginner')
```

### Generate Certificate
```tsx
import { triggerCertificateGeneration } from '@/lib/services/certificate-generation-service'

const result = await triggerCertificateGeneration(
  userId,
  courseId,
  completionDate
)
```

## Database Schema Summary

### dreyfus_progression
Stores user's current stage and completion counts.

### dreyfus_stage_requirements
Reference table with stage advancement rules (pre-seeded).

### certificates
Immutable records of completed certificates.

## Dreyfus Stages
- 🌱 **Beginner** (0 courses, 0 assessments)
- 🌿 **Intermediate** (2 courses, 4 assessments)
- 🌳 **Competent** (3 courses, 6 assessments)
- 🌲 **Proficient** (4 courses, 8 assessments)
- ⭐ **Expert** (5 courses, 10 assessments)

**MVP:** Only Beginner → Intermediate progression enforced.

## Testing

All test files follow TDD structure:
```
__tests__/
├── services/dreyfus-service.test.ts
├── components/
│   ├── dreyfus-progression-tracker.test.tsx
│   └── certificate-dashboard.test.tsx
└── api/
    ├── enrollment-validation.test.ts
    └── certificate-generation.test.ts
```

Run tests:
```bash
npm test
```

## Configuration

### Environment Variables
(None added for MVP - uses existing Supabase setup)

### Dependencies
(No new production dependencies needed)

## Important Notes

1. **PDF Generation:** Template is HTML-based. Integrate pdf-lib or pdfkit for actual PDF output.

2. **Notifications:** Story 6.7 not included. Add notification service separately.

3. **Analytics:** Ready for tracking but not implemented. Wire up to analytics service.

4. **RLS Policies:** Ensure database RLS is enabled and policies are applied.

5. **Storage Bucket:** Create `certificates` bucket in Supabase Storage with appropriate policies.

## Common Tasks

### To add a new dashboard page:
1. Create page component in `src/app/dashboard/`
2. Import `DreyfusProgressionTracker`
3. It will fetch and display data automatically

### To add certificate verification:
1. Use existing page: `src/app/verify/[certificateNumber]/page.tsx`
2. It's already implemented and public

### To add parent access:
1. Create a parent-specific page
2. Use `ParentCertificateDashboard` with child IDs
3. RLS will enforce access control

### To trigger certificate generation:
1. After course completion (when `progress_percentage === 100`)
2. Call `triggerCertificateGeneration(userId, courseId, completionDate)`
3. It will queue background job with retries

## Support

See full documentation in:
- `docs/EPIC-6-IMPLEMENTATION-SUMMARY.md`
- Story files in `docs/epics/06-dreyfus-certificate-system/`
