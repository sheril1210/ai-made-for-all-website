# Service Role Access Boundary: RLS Bypass Prevention

**Version:** 1.0
**Last Updated:** 2025-01-11
**Owner:** Security & DevOps Team

---

## Purpose

This document defines **runtime + build-time enforcement** to prevent service role key usage in client-side code. Service role keys bypass **all RLS policies** and **all masked views**, creating catastrophic security vulnerabilities.

**Why This Is Critical:**
- Service role key = Root access to database
- One accidental usage = All RLS protections disabled
- Parents can see all student data (COPPA violation)
- Students can see each other's answers (FERPA violation)
- No audit trail (RLS logs bypassed)

---

## The Danger

**Example Violation:**
```typescript
// ❌ CATASTROPHIC: Bypasses ALL RLS
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!  // 🚨 SERVICE KEY
);

// This query bypasses RLS entirely
const { data } = await supabase
  .from("profiles")
  .select("*");  // Returns ALL profiles, including soft-deleted
```

**Result:**
- All students can see each other's emails
- Parents can see all children's data (not just linked children)
- Soft-deleted records exposed
- Field masking bypassed
- COPPA/FERPA compliance destroyed

---

## Enforcement Strategy

### **Three-Layer Protection:**

1. **Runtime Security Check** - Catch service key usage at runtime
2. **ESLint Rule** - Catch service key usage at build time
3. **CI Scan** - Catch service key leaks in source code

---

## Layer 1: Runtime Security Check

**File:** `src/lib/supabase/assertNoServiceKey.ts`

```typescript
/**
 * Runtime security check to prevent service role key usage on client side.
 *
 * Service role keys bypass ALL RLS policies and should NEVER be used in:
 * - Frontend components
 * - Client-side API calls
 * - Browser-executed code
 *
 * Allowed usage:
 * - Server-side API routes (Next.js API)
 * - Supabase Edge Functions
 * - Background jobs
 *
 * @param key - Supabase API key to validate
 * @throws Error if service role key detected
 */
export function assertNoServiceKey(key: string | undefined): void {
  if (!key) {
    throw new Error('🚨 SECURITY: Supabase API key is undefined');
  }

  // Service role keys are typically longer and contain "service" in metadata
  const isServiceKey =
    key.includes('service') ||
    key.length > 60 ||  // Service keys are longer than anon keys
    key.startsWith('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJvbGUiOiJzZXJ2aWNlX3JvbGUi');  // JWT service role prefix

  if (isServiceKey) {
    throw new Error(
      '🚨 SECURITY VIOLATION: Service role key detected on client side!\n' +
      'Service role keys bypass ALL RLS policies and MUST NOT be used in frontend code.\n' +
      'Use NEXT_PUBLIC_SUPABASE_ANON_KEY instead.\n' +
      'See: docs/architecture/enforcement/service-role-boundary.md'
    );
  }
}
```

**Integration:**

**File:** `src/lib/supabase/client.ts`

```typescript
import { createClient } from '@supabase/supabase-js';
import { assertNoServiceKey } from './assertNoServiceKey';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// 🔒 SECURITY: Runtime check to prevent service key usage
assertNoServiceKey(supabaseAnonKey);

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

**Effect:**
- If service key used → **App crashes immediately with error**
- Developer sees error in console: "Service role key detected"
- Cannot proceed until fixed

---

## Layer 2: ESLint Rule

**File:** `.eslintrc.js`

```javascript
module.exports = {
  rules: {
    // Prevent service role key usage
    "no-restricted-syntax": [
      "error",
      {
        selector: "CallExpression[callee.name='createClient'] Literal[value=/service/i]",
        message: "🚨 SERVICE ROLE KEY CANNOT be used in frontend. Use anon key only. See: docs/architecture/enforcement/service-role-boundary.md"
      },
      {
        selector: "MemberExpression[property.name='SUPABASE_SERVICE_ROLE_KEY']",
        message: "🚨 Service role key access forbidden in frontend code"
      },
      {
        selector: "Literal[value=/service_role/i]",
        message: "🚨 Service role string literal detected. Use anon key only."
      }
    ],

    // Prevent environment variable misuse
    "no-restricted-properties": [
      "error",
      {
        object: "process.env",
        property: "SUPABASE_SERVICE_ROLE_KEY",
        message: "🚨 Service role key MUST NOT be accessed in frontend. Use NEXT_PUBLIC_SUPABASE_ANON_KEY"
      }
    ]
  }
};
```

**Effect:**
```typescript
// ❌ BLOCKED BY ESLINT
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
// ESLint error: "Service role key MUST NOT be accessed in frontend"

// ❌ BLOCKED BY ESLINT
const supabase = createClient(url, "eyJ...service_role...");
// ESLint error: "SERVICE ROLE KEY CANNOT be used in frontend"

// ✅ CORRECT
const supabase = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
```

---

## Layer 3: CI Scan for Service Key Leaks

**File:** `.github/workflows/validate-service-key-boundary.yml`

```yaml
name: Validate Service Role Key Boundary

on:
  pull_request:
    paths:
      - 'src/**'
      - '.env*'

jobs:
  scan-service-key:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Scan for service role key usage in frontend
        run: |
          echo "🔍 Scanning for service role key leaks in /src..."

          # Check for service_role string in frontend code
          if grep -r "service_role" src/ --exclude-dir=api; then
            echo "❌ VIOLATION: 'service_role' string found in frontend code"
            echo "📖 See: docs/architecture/enforcement/service-role-boundary.md"
            exit 1
          fi

          # Check for SUPABASE_SERVICE_ROLE_KEY in frontend code
          if grep -r "SUPABASE_SERVICE_ROLE_KEY" src/ --exclude-dir=api; then
            echo "❌ VIOLATION: Service role key accessed in frontend"
            exit 1
          fi

          # Check for service role JWT prefix (common leak)
          if grep -r "eyJpc3MiOiJzdXBhYmFzZSIsInJvbGUiOiJzZXJ2aWNlX3JvbGUi" src/ --exclude-dir=api; then
            echo "❌ VIOLATION: Service role JWT token found in code"
            exit 1
          fi

          echo "✅ No service role key leaks detected"

      - name: Validate .env files do not leak service key
        run: |
          echo "🔍 Checking .env files for service key exposure..."

          # Service key should NEVER be in NEXT_PUBLIC_ variables
          if grep -r "NEXT_PUBLIC.*SERVICE" .env* 2>/dev/null; then
            echo "❌ VIOLATION: Service key exposed via NEXT_PUBLIC_ variable"
            exit 1
          fi

          echo "✅ Environment variables secure"
```

**Effect:**
- Developer commits code with service key → **CI fails**
- Error message: "Service role key accessed in frontend"
- PR blocked until fixed

---

## Allowed Service Key Usage

Service role key **IS allowed** in:

1. **Next.js API Routes** (`src/app/api/**`)
2. **Supabase Edge Functions** (`supabase/functions/**`)
3. **Background Jobs** (`scripts/**`)
4. **Admin Utilities** (`src/lib/admin/**`)

**Pattern:**

```typescript
// src/app/api/admin/users/route.ts
// ✅ ALLOWED: Server-side API route

import { createClient } from '@supabase/supabase-js';

export async function GET(request: Request) {
  // Server-side only, never sent to browser
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!  // ✅ Safe here
  );

  // Admin can bypass RLS (intentional)
  const { data } = await supabase
    .from('profiles')
    .select('*');  // Returns all profiles (admin view)

  return Response.json(data);
}
```

**ESLint Exception:**

```javascript
// .eslintrc.js
{
  overrides: [
    {
      files: [
        "src/app/api/**",           // Server-side API routes
        "supabase/functions/**",     // Edge Functions
        "scripts/**",                // Background jobs
        "src/lib/admin/**"           // Admin utilities
      ],
      rules: {
        "no-restricted-properties": "off",  // Allow service key
        "no-restricted-syntax": "off"       // Allow service literals
      }
    }
  ]
}
```

---

## Testing Enforcement

### **Unit Test: Runtime Check**

```typescript
// tests/security/service-key-boundary.test.ts

import { assertNoServiceKey } from '@/lib/supabase/assertNoServiceKey';

describe('Service Key Boundary Enforcement', () => {
  it('should throw error on service key detection', () => {
    const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJvbGUiOiJzZXJ2aWNlX3JvbGUi...';

    expect(() => assertNoServiceKey(serviceKey)).toThrow('Service role key detected');
  });

  it('should NOT throw error on anon key', () => {
    const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJvbGUiOiJhbm9uIi...';

    expect(() => assertNoServiceKey(anonKey)).not.toThrow();
  });

  it('should throw error on undefined key', () => {
    expect(() => assertNoServiceKey(undefined)).toThrow('API key is undefined');
  });
});
```

### **ESLint Test**

```typescript
// tests/eslint/service-key-boundary.test.ts

import { ESLint } from 'eslint';

describe('ESLint: Service key boundary', () => {
  it('should error on service key access', async () => {
    const code = `
      const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    `;

    const eslint = new ESLint();
    const results = await eslint.lintText(code);

    expect(results[0].errorCount).toBeGreaterThan(0);
    expect(results[0].messages[0].message).toContain('Service role key MUST NOT be accessed');
  });

  it('should NOT error on anon key access', async () => {
    const code = `
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    `;

    const eslint = new ESLint();
    const results = await eslint.lintText(code);

    expect(results[0].errorCount).toBe(0);
  });
});
```

---

## Migration Checklist

- [ ] Add `assertNoServiceKey.ts` to `src/lib/supabase/`
- [ ] Update `src/lib/supabase/client.ts` to call `assertNoServiceKey()`
- [ ] Add ESLint rules to `.eslintrc.js`
- [ ] Create GitHub Actions workflow: `.github/workflows/validate-service-key-boundary.yml`
- [ ] Add ESLint exceptions for `src/app/api/**` and `supabase/functions/**`
- [ ] Test runtime check with unit tests
- [ ] Test ESLint enforcement with linter tests

---

## Version History

| Version | Date       | Changes                                      |
|---------|------------|----------------------------------------------|
| 1.0     | 2025-01-11 | Initial service role boundary enforcement    |

---

## References

- [RLS Compliance Model](../security/rls-compliance-model.md) - RLS policy patterns
- [Masked View Enforcement](./masked-view-enforcement.md) - API boundary protection
- Supabase Docs: [Service Role vs Anon Key](https://supabase.com/docs/guides/api/api-keys)
