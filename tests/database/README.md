# Database Tests

Comprehensive test suite for the database schema, RLS policies, and soft delete patterns.

## Test Coverage

### Story 1.5: Database Foundation

#### Profiles Table (`profiles.test.ts`)
- Schema validation (columns, types, constraints)
- RLS policies (read own profile, update own profile, service role access)
- Soft delete pattern
- Triggers (auto-update updated_at)
- CASCADE behavior (profile deletion when auth.user is deleted)

#### Roles Table (`roles.test.ts`)
- Schema validation (columns, types, constraints)
- Seeded data verification (student, teacher, parent, professional)
- RLS policies (read-only for authenticated users)
- Reference data pattern

#### Profile Roles Table (`profile-roles.test.ts`)
- Schema validation (columns, types, constraints)
- Many-to-many relationship support
- RLS policies (read own roles, service role access)
- Soft delete pattern
- Helper functions (has_role, get_primary_role)
- CASCADE behavior

#### Soft Delete Pattern (`soft-delete-pattern.test.ts`)
- Cross-table soft delete validation
- Query filtering (active vs deleted records)
- RLS integration with soft delete
- Compliance requirements (audit trail, relationship preservation)
- Documentation compliance

#### Hard Delete Prevention (`hard-delete-prevention.test.ts`)
- Layer 5 trigger validation
- DELETE to soft delete conversion
- Physical deletion prevention
- Edge cases and idempotency
- Compliance and security verification

## Running Tests

### Prerequisites

1. **Supabase Local Instance** (recommended):
   ```bash
   npx supabase start
   ```

2. **Environment Configuration**:
   - Copy `.env.test.example` to `.env.test`
   - Fill in your Supabase credentials

3. **Apply Migrations**:
   ```bash
   npx supabase db push
   ```

### Run All Database Tests

```bash
npm test -- tests/database
```

### Run Specific Test Suite

```bash
# Profiles tests
npm test -- tests/database/profiles.test.ts

# Roles tests
npm test -- tests/database/roles.test.ts

# Profile roles tests
npm test -- tests/database/profile-roles.test.ts

# Soft delete pattern tests
npm test -- tests/database/soft-delete-pattern.test.ts

# Hard delete prevention tests
npm test -- tests/database/hard-delete-prevention.test.ts
```

### Run Tests in Watch Mode

```bash
npm test -- tests/database --watch
```

## Test Structure

Each test suite follows the red-green-refactor pattern:

1. **Setup** (beforeEach): Create test data
2. **Test**: Execute operation and verify results
3. **Cleanup** (afterEach): Remove test data

### Test Organization

```
describe('Table Name - Feature', () => {
  describe('Schema Validation', () => {
    test('should have required columns', ...)
    test('should have correct types', ...)
    test('should enforce constraints', ...)
  })

  describe('RLS Policies', () => {
    test('should allow authorized access', ...)
    test('should deny unauthorized access', ...)
  })

  describe('Soft Delete Pattern', () => {
    test('should soft delete by setting deleted_at', ...)
    test('should restore by clearing deleted_at', ...)
  })
})
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon key for authenticated tests |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key for admin operations |
| `SKIP_DB_TESTS` | No | Set to 'true' to skip database tests |

## Common Issues

### Tests Fail with "Failed to create test user"

**Cause**: Supabase is not running or credentials are incorrect.

**Solution**:
1. Start Supabase local instance: `npx supabase start`
2. Verify `.env.test` credentials
3. Check Supabase status: `npx supabase status`

### Tests Fail with "Table does not exist"

**Cause**: Migrations have not been applied.

**Solution**:
```bash
npx supabase db push
```

### Tests Fail with "RLS policy violation"

**Cause**: RLS policies are too restrictive or test user authentication failed.

**Solution**:
1. Check RLS policies in migration files
2. Verify test user creation in beforeEach
3. Check authentication token in test setup

### Tests Timeout

**Cause**: Database is slow or network issues.

**Solution**:
1. Increase test timeout in jest.config.js
2. Check database performance
3. Use local Supabase instance for faster tests

## Best Practices

1. **Isolation**: Each test should be independent
2. **Cleanup**: Always clean up test data in afterEach
3. **Realistic Data**: Use realistic test data for better coverage
4. **Edge Cases**: Test edge cases and error conditions
5. **Documentation**: Document why tests exist and what they verify

## Compliance Testing

These tests verify compliance with:

- **COPPA**: Soft delete pattern prevents data destruction for minors
- **FERPA**: Educational records are retained via soft delete
- **RBAC**: Role-based access control is enforced at database level
- **Audit Trail**: All changes are tracked with timestamps
- **Data Retention**: Soft delete enables data retention policies

## Future Enhancements

- [ ] Performance benchmarking tests
- [ ] Load testing for RLS policies
- [ ] Migration rollback tests
- [ ] Data consistency validation tests
- [ ] Integration tests with application code
