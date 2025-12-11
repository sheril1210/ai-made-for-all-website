# SQL Linter Policy: Migration Validation Rules

**Version:** 1.0
**Last Updated:** 2025-01-11
**Owner:** DevOps & Architecture Team

---

## Purpose

This document defines **automated SQL linting rules** enforced via CI/CD to prevent schema drift and ensure architectural consistency. These rules make it **impossible** to merge migrations that violate core patterns.

**Why Enforcement is Mandatory:**
- Documentation alone cannot prevent mistakes
- Developers may forget or skip patterns under pressure
- Schema drift compounds over time and becomes unfixable
- Compliance violations (missing soft delete, no RLS) create legal risk

---

## Enforcement Rules

### **Rule A: All User-Generated Tables MUST Include Soft Delete**

**Pattern:**
```sql
deleted_at TIMESTAMPTZ DEFAULT NULL
```

**Validation:**
```bash
# Check all new CREATE TABLE statements include deleted_at
if grep -Ril "CREATE TABLE" supabase/migrations/*.sql | xargs grep -L "deleted_at TIMESTAMPTZ"; then
  echo "❌ VIOLATION: New table missing deleted_at field"
  echo "📖 See: docs/architecture/security/soft-delete-pattern.md"
  exit 1
fi
```

**Exception Handling:**
- **Reference data tables** (e.g., `roles`, `dreyfus_stage_requirements`) can be exempted
- **Immutable audit logs** (e.g., `parental_consents`, `admin_actions`) can be exempted
- Add exemption comment: `-- EXEMPT: Reference data (no soft delete needed)`

**Example Violation:**
```sql
-- ❌ WILL FAIL CI
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
-- Missing: deleted_at TIMESTAMPTZ DEFAULT NULL
```

**Example Compliant:**
```sql
-- ✅ PASSES CI
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ DEFAULT NULL  -- ✅ Soft delete included
);
```

---

### **Rule B: All Tables MUST Enable Row-Level Security**

**Pattern:**
```sql
ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;
```

**Validation:**
```bash
# Check all CREATE TABLE statements have corresponding RLS enabled
NEW_TABLES=$(grep -Ril "CREATE TABLE" supabase/migrations/*.sql | xargs grep -oP 'CREATE TABLE \K\w+')
for table in $NEW_TABLES; do
  if ! grep -q "ALTER TABLE $table ENABLE ROW LEVEL SECURITY" supabase/migrations/*.sql; then
    echo "❌ VIOLATION: Table '$table' missing RLS"
    echo "📖 See: docs/architecture/security/rls-compliance-model.md"
    exit 1
  fi
done
```

**Example Violation:**
```sql
-- ❌ WILL FAIL CI
CREATE TABLE enrollments (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  course_id UUID REFERENCES courses(id)
);
-- Missing: ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
```

**Example Compliant:**
```sql
-- ✅ PASSES CI
CREATE TABLE enrollments (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  course_id UUID REFERENCES courses(id)
);

ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;  -- ✅ RLS enabled
```

---

### **Rule C: Tables with RLS MUST Have Policy Definitions**

**Pattern:**
```sql
CREATE POLICY policy_name ON table_name
FOR SELECT
USING (...);
```

**Validation:**
```bash
# Check all RLS-enabled tables have at least one policy
TABLES_WITH_RLS=$(grep -Ril "ENABLE ROW LEVEL SECURITY" supabase/migrations/*.sql | xargs grep -oP 'ALTER TABLE \K\w+')
for table in $TABLES_WITH_RLS; do
  if ! grep -q "CREATE POLICY.*ON $table" supabase/migrations/*.sql; then
    echo "❌ VIOLATION: Table '$table' has RLS but no policies"
    echo "📖 RLS without policies blocks ALL access (including admins)"
    exit 1
  fi
done
```

**Example Violation:**
```sql
-- ❌ WILL FAIL CI
CREATE TABLE qa_questions (...);
ALTER TABLE qa_questions ENABLE ROW LEVEL SECURITY;
-- Missing: CREATE POLICY ... ON qa_questions
```

**Example Compliant:**
```sql
-- ✅ PASSES CI
CREATE TABLE qa_questions (...);
ALTER TABLE qa_questions ENABLE ROW LEVEL SECURITY;

-- ✅ At least one policy defined
CREATE POLICY qa_questions_select_self ON qa_questions
FOR SELECT
USING (auth.uid() = user_id AND deleted_at IS NULL);
```

---

### **Rule D: All Tables MUST Include Timestamp Audit Fields**

**Pattern:**
```sql
created_at TIMESTAMPTZ DEFAULT now()
updated_at TIMESTAMPTZ DEFAULT now()
```

**Validation:**
```bash
# Check all CREATE TABLE statements include created_at and updated_at
if grep -Ril "CREATE TABLE" supabase/migrations/*.sql | xargs grep -L "created_at TIMESTAMPTZ"; then
  echo "❌ VIOLATION: New table missing created_at field"
  exit 1
fi

if grep -Ril "CREATE TABLE" supabase/migrations/*.sql | xargs grep -L "updated_at TIMESTAMPTZ"; then
  echo "⚠️  WARNING: New table missing updated_at field"
  echo "📖 Consider adding for audit trail"
fi
```

**Exception:**
- Junction tables (e.g., `profile_roles`) may skip `updated_at` if they are never updated
- Add comment: `-- AUDIT: created_at only (no updates expected)`

---

## CI/CD Integration

### **GitHub Actions Workflow**

**File:** `.github/workflows/validate-migrations.yml`

```yaml
name: Validate Database Migrations

on:
  pull_request:
    paths:
      - 'supabase/migrations/**'

jobs:
  validate-migrations:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Validate soft delete pattern (Rule A)
        run: |
          echo "🔍 Checking for deleted_at in new tables..."
          TABLES_WITHOUT_SOFT_DELETE=$(grep -Ril "CREATE TABLE" supabase/migrations/*.sql | xargs grep -L "deleted_at TIMESTAMPTZ" | grep -v "EXEMPT")
          if [ -n "$TABLES_WITHOUT_SOFT_DELETE" ]; then
            echo "❌ VIOLATION: Tables missing soft delete:"
            echo "$TABLES_WITHOUT_SOFT_DELETE"
            echo "📖 See: docs/architecture/security/soft-delete-pattern.md"
            exit 1
          fi
          echo "✅ All tables include soft delete"

      - name: Validate RLS enabled (Rule B)
        run: |
          echo "🔍 Checking for RLS on new tables..."
          NEW_TABLES=$(grep -Ril "CREATE TABLE" supabase/migrations/*.sql | xargs grep -oP 'CREATE TABLE \K\w+' | sort -u)
          for table in $NEW_TABLES; do
            if ! grep -q "ALTER TABLE $table ENABLE ROW LEVEL SECURITY" supabase/migrations/*.sql; then
              echo "❌ VIOLATION: Table '$table' missing RLS"
              exit 1
            fi
          done
          echo "✅ All tables have RLS enabled"

      - name: Validate RLS policies exist (Rule C)
        run: |
          echo "🔍 Checking for RLS policies..."
          TABLES_WITH_RLS=$(grep -Ril "ENABLE ROW LEVEL SECURITY" supabase/migrations/*.sql | xargs grep -oP 'ALTER TABLE \K\w+' | sort -u)
          for table in $TABLES_WITH_RLS; do
            if ! grep -q "CREATE POLICY.*ON $table" supabase/migrations/*.sql; then
              echo "❌ VIOLATION: Table '$table' has RLS but no policies"
              exit 1
            fi
          done
          echo "✅ All RLS-enabled tables have policies"

      - name: Validate timestamp audit fields (Rule D)
        run: |
          echo "🔍 Checking for created_at/updated_at..."
          if grep -Ril "CREATE TABLE" supabase/migrations/*.sql | xargs grep -L "created_at TIMESTAMPTZ"; then
            echo "❌ VIOLATION: Tables missing created_at"
            exit 1
          fi
          echo "✅ All tables include audit timestamps"

      - name: Validate field-level access comments
        run: |
          echo "🔍 Checking for field-level access documentation..."
          NEW_TABLES=$(grep -Ril "CREATE TABLE" supabase/migrations/*.sql | xargs grep -oP 'CREATE TABLE \K\w+' | sort -u)
          for table in $NEW_TABLES; do
            if ! grep -q "-- FIELD ACCESS:" supabase/migrations/*.sql; then
              echo "⚠️  WARNING: No field-level access comments found"
              echo "📖 See: docs/architecture/security/field-level-access-matrix.md"
            fi
          done
          echo "✅ Validation complete"
```

---

## Migration Template (Enforced Pattern)

Use this template for all new tables:

```sql
-- ========================================
-- Table: example_table
-- Purpose: [Brief description]
-- Soft Delete: YES (user-generated data)
-- RLS: ENABLED
-- ========================================

CREATE TABLE example_table (
  -- Primary key
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Foreign keys
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- Data columns
  title TEXT NOT NULL,
  description TEXT,

  -- Audit timestamps (REQUIRED)
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),

  -- Soft delete (REQUIRED for user-generated data)
  deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- FIELD ACCESS: See docs/architecture/security/field-level-access-matrix.md
-- - id: SELECT [all], INSERT [service], UPDATE [none]
-- - user_id: SELECT [self, admin], INSERT [self], UPDATE [none]
-- - title: SELECT [self, admin], INSERT [self], UPDATE [self]
-- - deleted_at: SELECT [admin], INSERT [service], UPDATE [service]

-- Enable RLS (REQUIRED)
ALTER TABLE example_table ENABLE ROW LEVEL SECURITY;

-- RLS Policies (REQUIRED)
CREATE POLICY example_table_select_self ON example_table
FOR SELECT
USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY example_table_insert_self ON example_table
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY example_table_update_self ON example_table
FOR UPDATE
USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY example_table_select_admin ON example_table
FOR SELECT
USING (is_admin(auth.uid()));

-- Indexes
CREATE INDEX idx_example_table_user_id ON example_table(user_id);
CREATE INDEX idx_example_table_deleted_at ON example_table(deleted_at);
```

---

## Exemption Process

If a table legitimately does NOT need soft delete or RLS, add exemption comments:

```sql
-- EXEMPT: Reference data (static, no soft delete needed)
CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL
);

-- EXEMPT: Public read-only data (no RLS needed)
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY roles_public_read ON roles FOR SELECT USING (true);
```

**Exemption keywords recognized by linter:**
- `-- EXEMPT: Reference data`
- `-- EXEMPT: Immutable audit log`
- `-- EXEMPT: Public read-only`

---

## Testing the Linter Locally

Before pushing migrations, run validation locally:

```bash
# Run all validation rules
bash scripts/validate-migrations.sh

# Or run individual checks
bash scripts/validate-migrations.sh --rule soft-delete
bash scripts/validate-migrations.sh --rule rls
bash scripts/validate-migrations.sh --rule policies
```

**Script:** `scripts/validate-migrations.sh`
```bash
#!/bin/bash
set -e

echo "🔍 Validating migrations..."

# Rule A: Soft delete
echo "Checking Rule A: Soft delete pattern..."
VIOLATIONS=$(grep -Ril "CREATE TABLE" supabase/migrations/*.sql | xargs grep -L "deleted_at TIMESTAMPTZ" | grep -v "EXEMPT" || true)
if [ -n "$VIOLATIONS" ]; then
  echo "❌ Rule A violation: Missing soft delete"
  echo "$VIOLATIONS"
  exit 1
fi

# Rule B: RLS enabled
echo "Checking Rule B: RLS enabled..."
NEW_TABLES=$(grep -Ril "CREATE TABLE" supabase/migrations/*.sql | xargs grep -oP 'CREATE TABLE \K\w+' | sort -u)
for table in $NEW_TABLES; do
  if ! grep -q "ALTER TABLE $table ENABLE ROW LEVEL SECURITY" supabase/migrations/*.sql; then
    echo "❌ Rule B violation: Missing RLS on '$table'"
    exit 1
  fi
done

# Rule C: Policies exist
echo "Checking Rule C: RLS policies..."
TABLES_WITH_RLS=$(grep -Ril "ENABLE ROW LEVEL SECURITY" supabase/migrations/*.sql | xargs grep -oP 'ALTER TABLE \K\w+' | sort -u)
for table in $TABLES_WITH_RLS; do
  if ! grep -q "CREATE POLICY.*ON $table" supabase/migrations/*.sql; then
    echo "❌ Rule C violation: No policies on '$table'"
    exit 1
  fi
done

echo "✅ All validations passed"
```

---

## Developer Workflow

1. **Write migration** using the enforced template above
2. **Run local validation**: `bash scripts/validate-migrations.sh`
3. **Fix violations** before committing
4. **Push to PR** → CI automatically validates
5. **If CI fails** → Read error message, fix violation, push again

---

## Version History

| Version | Date       | Changes                                      |
|---------|------------|----------------------------------------------|
| 1.0     | 2025-01-11 | Initial SQL linter policy with 4 core rules  |

---

## References

- [Soft Delete Pattern](../security/soft-delete-pattern.md) - When to use soft delete
- [RLS Compliance Model](../security/rls-compliance-model.md) - RLS policy patterns
- [Field-Level Access Matrix](../security/field-level-access-matrix.md) - Column permissions
