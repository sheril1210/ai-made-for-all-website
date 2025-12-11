#!/bin/bash
set -e

echo "🔍 Validating database migrations..."

# Rule A: Soft delete
echo "Checking Rule A: Soft delete pattern..."
VIOLATIONS=$(grep -Ril "CREATE TABLE" supabase/migrations/*.sql 2>/dev/null | xargs grep -L "deleted_at TIMESTAMPTZ" 2>/dev/null | grep -v "EXEMPT" || true)
if [ -n "$VIOLATIONS" ]; then
  echo "❌ Rule A violation: Missing soft delete"
  echo "$VIOLATIONS"
  echo "📖 See: docs/architecture/security/soft-delete-pattern.md"
  exit 1
fi
echo "✅ Rule A passed: All tables include soft delete"

# Rule B: RLS enabled
echo "Checking Rule B: RLS enabled..."
NEW_TABLES=$(grep -h "CREATE TABLE" supabase/migrations/*.sql 2>/dev/null | sed 's/CREATE TABLE IF NOT EXISTS //' | sed 's/CREATE TABLE //' | sed 's/ (//' | sort -u || true)
for table in $NEW_TABLES; do
  if ! grep -q "ALTER TABLE $table ENABLE ROW LEVEL SECURITY" supabase/migrations/*.sql 2>/dev/null; then
    echo "❌ Rule B violation: Missing RLS on '$table'"
    echo "📖 See: docs/architecture/security/rls-compliance-model.md"
    exit 1
  fi
done
echo "✅ Rule B passed: All tables have RLS enabled"

# Rule C: Policies exist
echo "Checking Rule C: RLS policies..."
TABLES_WITH_RLS=$(grep -h "ALTER TABLE.*ENABLE ROW LEVEL SECURITY" supabase/migrations/*.sql 2>/dev/null | sed 's/ALTER TABLE //' | sed 's/ ENABLE ROW LEVEL SECURITY.*//' | sort -u || true)
for table in $TABLES_WITH_RLS; do
  if ! grep -q "CREATE POLICY.*ON $table" supabase/migrations/*.sql 2>/dev/null; then
    echo "❌ Rule C violation: No policies on '$table'"
    echo "📖 RLS without policies blocks ALL access (including admins)"
    exit 1
  fi
done
echo "✅ Rule C passed: All RLS-enabled tables have policies"

# Rule D: Audit timestamps
echo "Checking Rule D: Audit timestamps..."
VIOLATIONS=$(grep -Ril "CREATE TABLE" supabase/migrations/*.sql 2>/dev/null | xargs grep -L "created_at TIMESTAMPTZ" 2>/dev/null || true)
if [ -n "$VIOLATIONS" ]; then
  echo "❌ Rule D violation: Missing created_at"
  echo "$VIOLATIONS"
  exit 1
fi
echo "✅ Rule D passed: All tables include audit timestamps"

echo "✅ All validations passed!"
