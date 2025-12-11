# Masked View Enforcement: API Boundary Protection

**Version:** 1.0
**Last Updated:** 2025-01-11
**Owner:** Security & Backend Team

---

## Purpose

This document defines **API-level enforcement** of masked views to prevent COPPA/FERPA violations. Without enforcement, developers can accidentally bypass masked views and leak private student data to parents.

**Why Enforcement is Mandatory:**
- Parents must NEVER see child emails, demographics, Q&A content (FR96)
- Direct table queries bypass field masking
- Compliance violations create legal liability
- One leaked field = platform-wide audit failure

---

## The Problem

**Masked views exist:**
- `profiles_for_parents` (masks email, date_of_birth)
- `saa_for_parents` (masks exact scores, raw answers)
- `qa_questions_for_parents` (masks content, shows activity count only)

**But nothing prevents:**
```typescript
// ❌ VIOLATION: Direct table access bypasses masking
const { data } = await supabase
  .from("profiles")  // Direct table query
  .select("*")       // Includes email, date_of_birth
  .eq("id", childId);

// Parent now sees child's email (FR96 violation)
```

**Instead of:**
```typescript
// ✅ CORRECT: Masked view enforces field filtering
const { data } = await supabase
  .from("profiles_for_parents")  // Masked view
  .select("*")                    // Only exposes: full_name, avatar_url, was_deleted
  .eq("id", childId);
```

---

## Enforcement Strategy

### **Rule D: Forbid Direct Table Access Outside Admin/Service Layer**

**Enforcement Mechanism:** ESLint + TypeScript helper functions

---

## ESLint Configuration

**File:** `.eslintrc.js`

```javascript
module.exports = {
  rules: {
    // Prevent direct Supabase table access
    "no-restricted-imports": [
      "error",
      {
        paths: [
          {
            name: "@/lib/supabase/client",
            importNames: ["supabase"],
            message: "Use typed query helpers from @/lib/db/queries instead of direct supabase access"
          }
        ],
        patterns: [
          {
            group: ["**/supabase/client"],
            message: "Import supabase client only in API routes and query helpers, not in components"
          }
        ]
      }
    ],

    // Prevent raw .from() usage in components
    "no-restricted-syntax": [
      "error",
      {
        selector: "CallExpression[callee.property.name='from']",
        message: "Do not use supabase.from() directly. Use typed query helpers from @/lib/db/queries"
      }
    ]
  }
};
```

**Effect:**
- Components CANNOT import `supabase` directly
- Components CANNOT call `supabase.from("table_name")`
- Developers MUST use typed query helpers

---

## Typed Query Helper Layer

**File:** `src/lib/db/queries.ts`

All database queries go through this layer, which enforces masked views for parents.

```typescript
import { supabase } from '@/lib/supabase/client';
import { getCurrentUserRole } from '@/lib/auth/role';

// ========================================
// Profile Queries (with masked views)
// ========================================

export async function getProfileForParent(childId: string) {
  // Automatically uses masked view
  const { data, error } = await supabase
    .from("profiles_for_parents")  // ✅ Masked view (no email, no demographics)
    .select("*")
    .eq("id", childId)
    .single();

  if (error) throw new Error(`Failed to fetch child profile: ${error.message}`);
  return data;
}

export async function getProfileForSelf(userId: string) {
  // Self can see full profile
  const { data, error } = await supabase
    .from("profiles")  // ✅ Direct table (all fields visible)
    .select("*")
    .eq("id", userId)
    .single();

  if (error) throw new Error(`Failed to fetch profile: ${error.message}`);
  return data;
}

// ========================================
// Assessment Queries (with masked views)
// ========================================

export async function getAssessmentAttemptsForParent(childId: string) {
  // Automatically uses masked view
  const { data, error } = await supabase
    .from("saa_for_parents")  // ✅ Masked view (score_bucket, not exact score)
    .select("*")
    .eq("user_id", childId)
    .order("submitted_at", { ascending: false });

  if (error) throw new Error(`Failed to fetch child assessments: ${error.message}`);
  return data;
}

export async function getAssessmentAttemptsForSelf(userId: string) {
  // Self can see full assessment data
  const { data, error } = await supabase
    .from("student_assessment_attempts")  // ✅ Direct table (exact scores)
    .select("*")
    .eq("user_id", userId)
    .order("submitted_at", { ascending: false });

  if (error) throw new Error(`Failed to fetch assessments: ${error.message}`);
  return data;
}

// ========================================
// Q&A Queries (with masked views)
// ========================================

export async function getQAActivityCountForParent(childId: string) {
  // Automatically uses masked view
  const { data, error } = await supabase
    .from("qa_questions_for_parents")  // ✅ Masked view (activity count, no content)
    .select("id, created_at, reply_count, is_answered")
    .eq("user_id", childId);

  if (error) throw new Error(`Failed to fetch Q&A activity: ${error.message}`);
  return data;
}

export async function getQAQuestionsForSelf(userId: string) {
  // Self can see full Q&A content
  const { data, error } = await supabase
    .from("qa_questions")  // ✅ Direct table (full content)
    .select("*")
    .eq("user_id", userId);

  if (error) throw new Error(`Failed to fetch questions: ${error.message}`);
  return data;
}

// ========================================
// Admin/Service Layer (Unrestricted)
// ========================================

export async function getProfileForAdmin(userId: string) {
  // Admin can see all fields (including deleted)
  const { data, error } = await supabase
    .from("profiles")  // ✅ Direct table (admin override)
    .select("*")
    .eq("id", userId)
    .single();

  if (error) throw new Error(`Failed to fetch profile: ${error.message}`);
  return data;
}
```

---

## Component Usage Pattern

**Before (Violates Enforcement):**
```typescript
// ❌ BLOCKED BY ESLINT
import { supabase } from '@/lib/supabase/client';

export function ParentChildProfile({ childId }: { childId: string }) {
  const { data } = await supabase
    .from("profiles")  // ESLint error: "Use typed query helpers"
    .select("*")
    .eq("id", childId);

  // Parent now sees child's email (FR96 violation)
  return <div>{data.email}</div>;
}
```

**After (Enforced via Helpers):**
```typescript
// ✅ CORRECT
import { getProfileForParent } from '@/lib/db/queries';

export function ParentChildProfile({ childId }: { childId: string }) {
  const profile = await getProfileForParent(childId);

  // Only sees: full_name, avatar_url, was_deleted
  // Email is automatically masked by view
  return <div>{profile.full_name}</div>;
}
```

---

## Role-Based Query Routing

**Pattern:** Auto-detect role and route to correct helper

```typescript
// src/lib/db/role-aware-queries.ts

import { getCurrentUserRole, getCurrentUserId } from '@/lib/auth/role';
import {
  getProfileForSelf,
  getProfileForParent,
  getProfileForAdmin
} from './queries';

export async function getProfile(targetUserId: string) {
  const currentUserId = await getCurrentUserId();
  const role = await getCurrentUserRole();

  // Route based on relationship
  if (targetUserId === currentUserId) {
    // Self access (full profile)
    return getProfileForSelf(targetUserId);
  }

  if (role === 'parent') {
    // Parent accessing child (masked view)
    return getProfileForParent(targetUserId);
  }

  if (role === 'admin') {
    // Admin override (full profile)
    return getProfileForAdmin(targetUserId);
  }

  throw new Error('Unauthorized profile access');
}
```

**Usage:**
```typescript
// Component doesn't need to know about roles
const profile = await getProfile(userId);  // Auto-routed to correct helper
```

---

## Testing Enforcement

### **Unit Tests for Masked Views**

```typescript
// tests/db/masked-views.test.ts

import { getProfileForParent, getProfileForSelf } from '@/lib/db/queries';

describe('Masked View Enforcement', () => {
  it('parent query should NOT include email', async () => {
    const profile = await getProfileForParent('child-id');

    expect(profile).toHaveProperty('full_name');
    expect(profile).toHaveProperty('avatar_url');
    expect(profile).not.toHaveProperty('email');  // ✅ Masked
    expect(profile).not.toHaveProperty('date_of_birth');  // ✅ Masked
  });

  it('self query SHOULD include email', async () => {
    const profile = await getProfileForSelf('self-id');

    expect(profile).toHaveProperty('full_name');
    expect(profile).toHaveProperty('email');  // ✅ Visible for self
    expect(profile).toHaveProperty('date_of_birth');  // ✅ Visible for self
  });

  it('parent assessment query should mask exact scores', async () => {
    const attempts = await getAssessmentAttemptsForParent('child-id');

    expect(attempts[0]).toHaveProperty('score_bucket');  // ✅ "High" / "Medium" / "Low"
    expect(attempts[0]).not.toHaveProperty('score');  // ✅ Exact score masked
  });
});
```

### **ESLint Enforcement Test**

```typescript
// tests/eslint/no-direct-supabase.test.ts

import { ESLint } from 'eslint';

describe('ESLint: No direct Supabase access', () => {
  it('should error on direct supabase.from() usage', async () => {
    const code = `
      import { supabase } from '@/lib/supabase/client';
      const { data } = await supabase.from("profiles").select("*");
    `;

    const eslint = new ESLint();
    const results = await eslint.lintText(code);

    expect(results[0].errorCount).toBeGreaterThan(0);  // ✅ Should have errors
    expect(results[0].messages[0].message).toContain('Use typed query helpers');
  });

  it('should NOT error on helper usage', async () => {
    const code = `
      import { getProfileForParent } from '@/lib/db/queries';
      const profile = await getProfileForParent(childId);
    `;

    const eslint = new ESLint();
    const results = await eslint.lintText(code);

    expect(results[0].errorCount).toBe(0);  // ✅ No errors
  });
});
```

---

## Admin/Service Layer Exception

Admins and service roles CAN bypass masked views, but ONLY in designated files.

**Allowed Locations:**
- `src/app/api/admin/**` (admin API routes)
- `src/lib/db/admin-queries.ts` (admin-specific helpers)
- `supabase/functions/**` (Edge Functions with service role)

**ESLint Exception:**
```javascript
// .eslintrc.js
{
  overrides: [
    {
      files: [
        "src/app/api/admin/**",
        "src/lib/db/admin-queries.ts",
        "supabase/functions/**"
      ],
      rules: {
        "no-restricted-imports": "off",  // Allow direct supabase access
        "no-restricted-syntax": "off"     // Allow .from() usage
      }
    }
  ]
}
```

---

## Migration Checklist

- [ ] All components import helpers from `@/lib/db/queries`, NOT `supabase` directly
- [ ] ESLint rules added to `.eslintrc.js`
- [ ] Typed query helpers created for all masked views
- [ ] Unit tests verify field masking
- [ ] ESLint tests verify enforcement
- [ ] Admin exceptions configured for `/api/admin` routes

---

## Version History

| Version | Date       | Changes                                      |
|---------|------------|----------------------------------------------|
| 1.0     | 2025-01-11 | Initial masked view enforcement via ESLint + helpers |

---

## References

- [RLS Compliance Model](../security/rls-compliance-model.md) - Masked view definitions
- [Field-Level Access Matrix](../security/field-level-access-matrix.md) - Column permissions
- FR96: Parent access restrictions (activity summary, not content)
