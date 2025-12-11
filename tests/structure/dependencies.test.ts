import packageJson from '../../package.json'

describe('Package Dependencies', () => {
  describe('Required Dependencies', () => {
    test('should have Next.js installed', () => {
      expect(packageJson.dependencies).toHaveProperty('next')
    })

    test('should have React installed', () => {
      expect(packageJson.dependencies).toHaveProperty('react')
      expect(packageJson.dependencies).toHaveProperty('react-dom')
    })

    test('should have Zod installed for schema validation', () => {
      expect(packageJson.dependencies).toHaveProperty('zod')
      const zodVersion = packageJson.dependencies.zod
      expect(zodVersion).toBeDefined()
    })

    test('should have Supabase clients installed', () => {
      expect(packageJson.dependencies).toHaveProperty('@supabase/supabase-js')
      expect(packageJson.dependencies).toHaveProperty('@supabase/auth-helpers-nextjs')
    })
  })

  describe('Development Dependencies', () => {
    test('should have TypeScript installed', () => {
      expect(packageJson.devDependencies).toHaveProperty('typescript')
      expect(packageJson.devDependencies).toHaveProperty('@types/node')
      expect(packageJson.devDependencies).toHaveProperty('@types/react')
      expect(packageJson.devDependencies).toHaveProperty('@types/react-dom')
    })

    test('should have ESLint configured', () => {
      expect(packageJson.devDependencies).toHaveProperty('eslint')
      expect(packageJson.devDependencies).toHaveProperty('eslint-config-next')
      expect(packageJson.devDependencies).toHaveProperty('eslint-config-prettier')
      expect(packageJson.devDependencies).toHaveProperty('@typescript-eslint/eslint-plugin')
      expect(packageJson.devDependencies).toHaveProperty('@typescript-eslint/parser')
    })

    test('should have Prettier installed', () => {
      expect(packageJson.devDependencies).toHaveProperty('prettier')
    })

    test('should have Jest and testing libraries installed', () => {
      expect(packageJson.devDependencies).toHaveProperty('jest')
      expect(packageJson.devDependencies).toHaveProperty('jest-environment-jsdom')
      expect(packageJson.devDependencies).toHaveProperty('@testing-library/react')
      expect(packageJson.devDependencies).toHaveProperty('@testing-library/jest-dom')
    })
  })

  describe('Scripts', () => {
    test('should have dev script', () => {
      expect(packageJson.scripts).toHaveProperty('dev')
      expect(packageJson.scripts.dev).toContain('next dev')
    })

    test('should have build script', () => {
      expect(packageJson.scripts).toHaveProperty('build')
      expect(packageJson.scripts.build).toContain('next build')
    })

    test('should have start script', () => {
      expect(packageJson.scripts).toHaveProperty('start')
      expect(packageJson.scripts.start).toContain('next start')
    })

    test('should have lint script', () => {
      expect(packageJson.scripts).toHaveProperty('lint')
      expect(packageJson.scripts.lint).toContain('next lint')
    })

    test('should have test script', () => {
      expect(packageJson.scripts).toHaveProperty('test')
      expect(packageJson.scripts.test).toContain('jest')
    })
  })
})
