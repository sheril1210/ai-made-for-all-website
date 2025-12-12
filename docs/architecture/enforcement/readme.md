# Enforcement Architecture: Self-Repairing System Integrity

**Version:** 1.0
**Last Updated:** 2025-01-11
**Owner:** Architecture & DevOps Team

---

## Purpose

This directory contains **enforcement layer documentation** that makes architectural patterns **impossible to violate**. Without enforcement, documentation is wishful thinking—developers can accidentally or intentionally bypass patterns under pressure.

**The Problem:**
- ✅ Patterns documented → Architecture decisions written down
- ❌ Patterns unenforced → Developers bypass rules, system degrades
- ❌ Schema drift → Missing soft delete, no RLS, broken compliance
- ❌ COPPA violations → Direct table queries leak student data to parents
- ❌ Stale dashboards → Wrong data source, broken UX (violates UXR32)

**The Solution:**
Six enforcement layers that make the architecture **self-repairing**:

1. **SQL Linter Policy** (CI/CD) → Prevents schema drift
2. **Masked View Enforcement** (API boundary) → Prevents COPPA/FERPA violations
3. **Analytics Hook Enforcement** (Frontend) → Prevents stale dashboards
4. **Service Role Access Boundary** (Runtime + Build) → Prevents RLS bypass
5. **Soft Delete Trigger Enforcement** (Database) → Prevents irreversible data loss
6. **View-First Query Architecture** (Policy) → Prevents frontend table leaks

---

## Enforcement Layer Matrix

| Layer | Protects | Prevents | Mechanism | Failure Mode |
|-------|----------|----------|-----------|--------------|
| **1. SQL Linter** | Schema consistency | Missing `deleted_at`, no RLS, no policies | GitHub Actions + bash script | **Build fails** (cannot merge PR) |
| **2. Masked View** | COPPA/FERPA compliance | Leaking student content to parents | ESLint + TypeScript helpers | **Build fails** (ESLint error) |
| **3. Analytics Hook** | UX real-time correctness | Stale dashboards, broken UX patterns | ESLint + React Query hooks | **Build fails** (ESLint error) |
| **4. Service Role Boundary** | RLS integrity | Service key bypassing all RLS | Runtime check + ESLint + CI scan | **Runtime crash** or **Build fails** |
| **5. Soft Delete Trigger** | Data permanence | Hard deletes destroying records | PostgreSQL BEFORE DELETE triggers | **DELETE converted to UPDATE** |
| **6. View-First Architecture** | Security boundaries | Frontend reading raw tables | Documentation + ESLint (enforced by Layer 2) | **Build fails** (via Masked View enforcement) |

---

## Layer 1: SQL Linter Policy (CI/CD)

**File:** [sql-linter-policy.md](./sql-linter-policy.md)

**What It Does:**
- Validates all new database migrations before merge
- Checks for required patterns: `deleted_at`, RLS, policies, audit timestamps

**Rules Enforced:**
- **Rule A:** All user-generated tables MUST include `deleted_at TIMESTAMPTZ`
- **Rule B:** All tables MUST include `ENABLE ROW LEVEL SECURITY`
- **Rule C:** All RLS-enabled tables MUST have at least one policy
- **Rule D:** All tables MUST include `created_at` and `updated_at`

**How It Works:**
```bash
# GitHub Actions workflow runs on every PR
.github/workflows/validate-migrations.yml

# Bash script validates migration files
scripts/validate-migrations.sh

# If validation fails → PR blocked, cannot merge
```

**Example Violation:**
```sql
-- ❌ WILL FAIL CI
CREATE TABLE courses (
  id UUID PRIMARY KEY,
  title TEXT NOT NULL
);
-- Missing: deleted_at, RLS, policies
```

**Example Compliant:**
```sql
-- ✅ PASSES CI
CREATE TABLE courses (
  id UUID PRIMARY KEY,
  title TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY courses_select_self ON courses
FOR SELECT
USING (auth.uid() = user_id AND deleted_at IS NULL);
```

**When Developer Tries to Merge:**
- ✅ CI passes → PR can be merged
- ❌ CI fails → PR blocked with error message pointing to docs

---

## Layer 2: Masked View Enforcement (API Boundary)

**File:** [masked-view-enforcement.md](./masked-view-enforcement.md)

**What It Does:**
- Forces all database queries to go through typed helpers
- Automatically routes parent queries to masked views
- Blocks direct `supabase.from("profiles")` calls in components

**Rules Enforced:**
- **Rule D:** Components CANNOT import `supabase` directly
- **Rule D:** Parent queries MUST use masked views (no email, demographics, Q&A content)
- **Rule D:** Direct table access ONLY allowed in admin/service layer

**How It Works:**
```javascript
// .eslintrc.js
{
  "no-restricted-imports": [
    "error",
    {
      "paths": ["@/lib/supabase/client"],
      "message": "Use typed query helpers from @/lib/db/queries"
    }
  ]
}
```

**Helper Functions:**
```typescript
// src/lib/db/queries.ts

// ✅ Enforced: Parent queries use masked view
export async function getProfileForParent(childId: string) {
  return await supabase
    .from("profiles_for_parents")  // Masked view (no email)
    .select("*");
}

// ✅ Enforced: Self queries use full table
export async function getProfileForSelf(userId: string) {
  return await supabase
    .from("profiles")  // Full table (all fields)
    .select("*");
}
```

**Example Violation:**
```typescript
// ❌ BLOCKED BY ESLINT
import { supabase } from '@/lib/supabase/client';

const { data } = await supabase
  .from("profiles")  // ESLint error: "Use typed query helpers"
  .select("*");
```

**Example Compliant:**
```typescript
// ✅ CORRECT
import { getProfileForParent } from '@/lib/db/queries';

const profile = await getProfileForParent(childId);
// Automatically uses profiles_for_parents (email masked)
```

**When Developer Tries to Build:**
- ✅ Uses helpers → Build succeeds
- ❌ Direct query → ESLint error, build fails

---

## Layer 3: Analytics Hook Enforcement (Frontend)

**File:** [analytics-hook-enforcement.md](./analytics-hook-enforcement.md)

**What It Does:**
- Forces all analytics queries to go through role-specific hooks
- Automatically uses correct data source (Layer 1 vs Layer 2)
- Enforces correct polling frequencies (15s/30s/60s)

**Rules Enforced:**
- **Rule E:** Dashboard components MUST use analytics hooks
- **Rule E:** Students query Layer 1 (`real_time_aggregates`, 15s polling)
- **Rule E:** Teachers/Admins query Layer 2 (materialized views, 30s/60s polling)

**How It Works:**
```javascript
// .eslintrc.js (for dashboard pages)
{
  "no-restricted-imports": [
    "error",
    {
      "patterns": ["**/lib/supabase/**"],
      "message": "Use analytics hooks instead of direct Supabase access"
    }
  ]
}
```

**Hook Functions:**
```typescript
// src/hooks/analytics/useStudentAnalytics.ts

export function useStudentAnalytics(userId: string) {
  return useQuery({
    queryKey: ['student-analytics', userId],
    queryFn: () => supabase
      .from('real_time_aggregates')  // ✅ Layer 1
      .select('*'),
    staleTime: 15 * 1000,            // ✅ 15s polling (UXR32)
    refetchInterval: 15 * 1000,
  });
}
```

**Example Violation:**
```typescript
// ❌ BLOCKED BY ESLINT
import { supabase } from '@/lib/supabase/client';

export function StudentDashboard() {
  const { data } = await supabase
    .from("user_analytics_snapshot")  // ESLint error: "Use analytics hooks"
    .select("*");
}
```

**Example Compliant:**
```typescript
// ✅ CORRECT
import { useStudentAnalytics } from '@/hooks/analytics/useStudentAnalytics';

export function StudentDashboard({ userId }: { userId: string }) {
  const { data } = useStudentAnalytics(userId);
  // Automatically uses Layer 1 (real_time_aggregates) with 15s polling
}
```

**When Developer Tries to Build:**
- ✅ Uses hooks → Build succeeds, correct data source, correct polling
- ❌ Direct query → ESLint error, build fails

---

## How the Three Layers Work Together

### **Scenario 1: Developer Creates New Table**

1. **Developer writes migration:**
   ```sql
   CREATE TABLE new_table (
     id UUID PRIMARY KEY,
     data TEXT
   );
   ```

2. **Developer pushes PR** → GitHub Actions runs

3. **SQL Linter validates:**
   - ❌ Missing `deleted_at`
   - ❌ Missing RLS
   - ❌ Missing policies
   - → **CI fails, PR blocked**

4. **Developer fixes migration:**
   ```sql
   CREATE TABLE new_table (
     id UUID PRIMARY KEY,
     data TEXT,
     created_at TIMESTAMPTZ DEFAULT now(),
     deleted_at TIMESTAMPTZ DEFAULT NULL
   );

   ALTER TABLE new_table ENABLE ROW LEVEL SECURITY;

   CREATE POLICY new_table_select_self ON new_table
   FOR SELECT
   USING (auth.uid() = user_id AND deleted_at IS NULL);
   ```

5. **Developer pushes again** → CI passes → **PR can be merged**

**Result:** Schema drift prevented at CI level

---

### **Scenario 2: Developer Queries Parent-Child Data**

1. **Developer writes component:**
   ```typescript
   import { supabase } from '@/lib/supabase/client';

   const { data } = await supabase
     .from("profiles")
     .select("*")
     .eq("id", childId);
   ```

2. **Developer runs build** → ESLint runs

3. **Masked View Enforcement detects:**
   - ❌ Direct `supabase` import in component
   - ❌ Direct `.from("profiles")` call
   - → **ESLint error, build fails**

4. **Developer fixes:**
   ```typescript
   import { getProfileForParent } from '@/lib/db/queries';

   const profile = await getProfileForParent(childId);
   // Automatically uses profiles_for_parents (email masked)
   ```

5. **Developer runs build** → ESLint passes → **Build succeeds**

**Result:** COPPA violation prevented at build time

---

### **Scenario 3: Developer Builds Student Dashboard**

1. **Developer writes component:**
   ```typescript
   import { supabase } from '@/lib/supabase/client';

   const { data } = await supabase
     .from("user_analytics_snapshot")  // Materialized view (5-min stale)
     .select("*");
   ```

2. **Developer runs build** → ESLint runs

3. **Analytics Hook Enforcement detects:**
   - ❌ Direct `supabase` import in dashboard
   - ❌ Wrong data source (Layer 2 instead of Layer 1)
   - → **ESLint error, build fails**

4. **Developer fixes:**
   ```typescript
   import { useStudentAnalytics } from '@/hooks/analytics/useStudentAnalytics';

   const { data } = useStudentAnalytics(userId);
   // Automatically uses real_time_aggregates (Layer 1) with 15s polling
   ```

5. **Developer runs build** → ESLint passes → **Build succeeds**

**Result:** UXR32 violation (stale dashboard) prevented at build time

---

## Testing Enforcement

### **Unit Tests for Enforcement**

```typescript
// tests/enforcement/sql-linter.test.ts
describe('SQL Linter Enforcement', () => {
  it('should reject migrations without deleted_at', async () => {
    const migration = 'CREATE TABLE foo (id UUID);';
    const result = await validateMigration(migration);
    expect(result.passed).toBe(false);
    expect(result.errors).toContain('Missing deleted_at');
  });
});

// tests/enforcement/masked-views.test.ts
describe('Masked View Enforcement', () => {
  it('should error on direct supabase import', async () => {
    const code = `import { supabase } from '@/lib/supabase/client';`;
    const eslintResult = await lintCode(code);
    expect(eslintResult.errorCount).toBeGreaterThan(0);
  });
});

// tests/enforcement/analytics-hooks.test.ts
describe('Analytics Hook Enforcement', () => {
  it('should error on direct table query in dashboard', async () => {
    const code = `const { data } = await supabase.from("real_time_aggregates").select("*");`;
    const eslintResult = await lintCode(code, 'src/app/(dashboard)/page.tsx');
    expect(eslintResult.errorCount).toBeGreaterThan(0);
  });
});
```

---

## Migration Checklist

### **For New Developers:**
- [ ] Read all three enforcement docs (SQL linter, masked views, analytics hooks)
- [ ] Run `bash scripts/validate-migrations.sh` locally before pushing
- [ ] Use migration template from `sql-linter-policy.md`
- [ ] Use typed query helpers from `src/lib/db/queries.ts`
- [ ] Use analytics hooks from `src/hooks/analytics/*`

### **For Code Reviews:**
- [ ] Verify migration includes `deleted_at`, RLS, policies
- [ ] Verify no direct `supabase` imports in components
- [ ] Verify dashboard components use analytics hooks
- [ ] Check CI passed all enforcement checks

### **For CI/CD Setup:**
- [ ] GitHub Actions workflow configured (`.github/workflows/validate-migrations.yml`)
- [ ] Validation script executable (`chmod +x scripts/validate-migrations.sh`)
- [ ] ESLint rules added to `.eslintrc.js`
- [ ] Pre-commit hook optional but recommended

---

## Why This Matters

### **Without Enforcement:**
- Developer creates table → forgets `deleted_at` → COPPA violation
- Developer queries profiles → parent sees email → FR96 violation
- Developer uses materialized view → student dashboard stale → UXR32 violation
- → **System degrades over time, compliance breaks, UX suffers**

### **With Enforcement:**
- Developer creates table → CI blocks → must add `deleted_at` → compliance preserved
- Developer queries profiles → ESLint blocks → must use masked view → FR96 preserved
- Developer builds dashboard → ESLint blocks → must use hooks → UXR32 preserved
- → **System self-repairs, compliance guaranteed, UX consistent**

---

## References

### **Enforcement Layers:**
- [SQL Linter Policy](./sql-linter-policy.md) - Layer 1: Migration validation rules
- [Masked View Enforcement](./masked-view-enforcement.md) - Layer 2: API boundary protection
- [Analytics Hook Enforcement](./analytics-hook-enforcement.md) - Layer 3: Frontend data layer correctness
- [Service Role Access Boundary](./service-role-boundary.md) - Layer 4: RLS bypass prevention
- [Soft Delete Trigger Enforcement](./soft-delete-trigger-enforcement.md) - Layer 5: Physical hard delete prevention
- [View-First Query Architecture](./view-first-architecture.md) - Layer 6: Frontend table access prevention

### **Supporting Documentation:**
- [Soft Delete Pattern](../security/soft-delete-pattern.md) - When to use soft delete
- [RLS Compliance Model](../security/rls-compliance-model.md) - Parent-child visibility
- [Field-Level Access Matrix](../security/field-level-access-matrix.md) - Column permissions
- [Real-Time Analytics Architecture](../analytics/realtime-architecture.md) - Dual-layer design

---

## Version History

| Version | Date       | Changes                                      |
|---------|------------|----------------------------------------------|
| 1.0     | 2025-01-11 | Initial enforcement architecture overview (3 layers) |
| 2.0     | 2025-01-11 | Added 3 additional layers (service boundary, triggers, view-first) - **Level 5 Architecture** |
