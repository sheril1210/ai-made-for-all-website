import { existsSync, readFileSync } from 'fs'
import path from 'path'

describe('Configuration Files', () => {
  const projectRoot = path.resolve(__dirname, '../..')

  describe('TypeScript Configuration', () => {
    test('should have valid tsconfig.json', () => {
      const tsconfigPath = path.join(projectRoot, 'tsconfig.json')
      expect(existsSync(tsconfigPath)).toBe(true)

      const content = readFileSync(tsconfigPath, 'utf-8')
      const tsconfig = JSON.parse(content)

      expect(tsconfig.compilerOptions).toBeDefined()
      expect(tsconfig.compilerOptions.strict).toBe(true)
      expect(tsconfig.compilerOptions.paths).toHaveProperty('@/*')
    })

    test('tsconfig should include Next.js specific settings', () => {
      const tsconfigPath = path.join(projectRoot, 'tsconfig.json')
      const content = readFileSync(tsconfigPath, 'utf-8')
      const tsconfig = JSON.parse(content)

      expect(tsconfig.compilerOptions.jsx).toBe('preserve')
      expect(tsconfig.compilerOptions.lib).toContain('dom')
      expect(tsconfig.compilerOptions.lib).toContain('esnext')
    })
  })

  describe('Prettier Configuration', () => {
    test('should have valid .prettierrc', () => {
      const prettierrcPath = path.join(projectRoot, '.prettierrc')
      expect(existsSync(prettierrcPath)).toBe(true)

      const content = readFileSync(prettierrcPath, 'utf-8')
      const prettierConfig = JSON.parse(content)

      expect(prettierConfig).toBeDefined()
      expect(prettierConfig).toHaveProperty('semi')
      expect(prettierConfig).toHaveProperty('singleQuote')
      expect(prettierConfig).toHaveProperty('printWidth')
    })
  })

  describe('ESLint Configuration', () => {
    test('should have valid .eslintrc.json', () => {
      const eslintrcPath = path.join(projectRoot, '.eslintrc.json')
      expect(existsSync(eslintrcPath)).toBe(true)

      const content = readFileSync(eslintrcPath, 'utf-8')
      const eslintConfig = JSON.parse(content)

      expect(eslintConfig).toBeDefined()
      expect(eslintConfig.extends).toBeDefined()
    })

    test('ESLint should extend Next.js config', () => {
      const eslintrcPath = path.join(projectRoot, '.eslintrc.json')
      const content = readFileSync(eslintrcPath, 'utf-8')
      const eslintConfig = JSON.parse(content)

      expect(eslintConfig.extends).toContain('next/core-web-vitals')
    })

    test('ESLint should extend Prettier config', () => {
      const eslintrcPath = path.join(projectRoot, '.eslintrc.json')
      const content = readFileSync(eslintrcPath, 'utf-8')
      const eslintConfig = JSON.parse(content)

      expect(eslintConfig.extends).toContain('prettier')
    })

    test('ESLint should have TypeScript parser', () => {
      const eslintrcPath = path.join(projectRoot, '.eslintrc.json')
      const content = readFileSync(eslintrcPath, 'utf-8')
      const eslintConfig = JSON.parse(content)

      expect(eslintConfig.parser).toBe('@typescript-eslint/parser')
      expect(eslintConfig.plugins).toContain('@typescript-eslint')
    })
  })

  describe('Next.js Configuration', () => {
    test('should have next.config.js', () => {
      const nextConfigPath = path.join(projectRoot, 'next.config.js')
      expect(existsSync(nextConfigPath)).toBe(true)
    })

    test('next.config.js should be valid JavaScript', () => {
      const nextConfigPath = path.join(projectRoot, 'next.config.js')
      const content = readFileSync(nextConfigPath, 'utf-8')

      // Should contain module.exports
      expect(content).toContain('module.exports')
    })
  })

  describe('Jest Configuration', () => {
    test('should have jest.config.js', () => {
      const jestConfigPath = path.join(projectRoot, 'jest.config.js')
      expect(existsSync(jestConfigPath)).toBe(true)
    })

    test('should have jest.setup.js', () => {
      const jestSetupPath = path.join(projectRoot, 'jest.setup.js')
      expect(existsSync(jestSetupPath)).toBe(true)
    })

    test('jest.config.js should configure path aliases', () => {
      const jestConfigPath = path.join(projectRoot, 'jest.config.js')
      const content = readFileSync(jestConfigPath, 'utf-8')

      expect(content).toContain('moduleNameMapper')
      expect(content).toContain('@/')
    })
  })

  describe('Git Configuration', () => {
    test('should have .gitignore', () => {
      const gitignorePath = path.join(projectRoot, '.gitignore')
      expect(existsSync(gitignorePath)).toBe(true)
    })

    test('.gitignore should ignore node_modules', () => {
      const gitignorePath = path.join(projectRoot, '.gitignore')
      const content = readFileSync(gitignorePath, 'utf-8')

      expect(content).toContain('node_modules')
    })

    test('.gitignore should ignore Next.js build artifacts', () => {
      const gitignorePath = path.join(projectRoot, '.gitignore')
      const content = readFileSync(gitignorePath, 'utf-8')

      expect(content).toContain('.next')
      expect(content).toContain('next-env.d.ts')
    })

    test('.gitignore should ignore environment files', () => {
      const gitignorePath = path.join(projectRoot, '.gitignore')
      const content = readFileSync(gitignorePath, 'utf-8')

      expect(content).toContain('.env')
    })
  })
})
