import { existsSync, statSync } from 'fs'
import path from 'path'

describe('Project Structure', () => {
  const projectRoot = path.resolve(__dirname, '../..')

  describe('Required Directories', () => {
    test('should have src/app directory', () => {
      const appDir = path.join(projectRoot, 'src', 'app')
      expect(existsSync(appDir)).toBe(true)
      expect(statSync(appDir).isDirectory()).toBe(true)
    })

    test('should have src/components directory', () => {
      const componentsDir = path.join(projectRoot, 'src', 'components')
      expect(existsSync(componentsDir)).toBe(true)
      expect(statSync(componentsDir).isDirectory()).toBe(true)
    })

    test('should have src/lib directory', () => {
      const libDir = path.join(projectRoot, 'src', 'lib')
      expect(existsSync(libDir)).toBe(true)
      expect(statSync(libDir).isDirectory()).toBe(true)
    })

    test('should have src/types directory', () => {
      const typesDir = path.join(projectRoot, 'src', 'types')
      expect(existsSync(typesDir)).toBe(true)
      expect(statSync(typesDir).isDirectory()).toBe(true)
    })
  })

  describe('Configuration Files', () => {
    test('should have package.json', () => {
      const packageJsonPath = path.join(projectRoot, 'package.json')
      expect(existsSync(packageJsonPath)).toBe(true)
    })

    test('should have tsconfig.json', () => {
      const tsconfigPath = path.join(projectRoot, 'tsconfig.json')
      expect(existsSync(tsconfigPath)).toBe(true)
    })

    test('should have next.config.js', () => {
      const nextConfigPath = path.join(projectRoot, 'next.config.js')
      expect(existsSync(nextConfigPath)).toBe(true)
    })

    test('should have .prettierrc', () => {
      const prettierrcPath = path.join(projectRoot, '.prettierrc')
      expect(existsSync(prettierrcPath)).toBe(true)
    })

    test('should have .eslintrc.json', () => {
      const eslintrcPath = path.join(projectRoot, '.eslintrc.json')
      expect(existsSync(eslintrcPath)).toBe(true)
    })

    test('should have .gitignore', () => {
      const gitignorePath = path.join(projectRoot, '.gitignore')
      expect(existsSync(gitignorePath)).toBe(true)
    })

    test('should have jest.config.js', () => {
      const jestConfigPath = path.join(projectRoot, 'jest.config.js')
      expect(existsSync(jestConfigPath)).toBe(true)
    })

    test('should have jest.setup.js', () => {
      const jestSetupPath = path.join(projectRoot, 'jest.setup.js')
      expect(existsSync(jestSetupPath)).toBe(true)
    })
  })

  describe('README.md', () => {
    test('should have README.md', () => {
      const readmePath = path.join(projectRoot, 'README.md')
      expect(existsSync(readmePath)).toBe(true)
    })

    test('README.md should contain project description', () => {
      const readmePath = path.join(projectRoot, 'README.md')
      const fs = require('fs')
      const readmeContent = fs.readFileSync(readmePath, 'utf-8')
      expect(readmeContent).toContain('AI Made For All')
      expect(readmeContent).toContain('Project Description')
    })

    test('README.md should contain setup instructions', () => {
      const readmePath = path.join(projectRoot, 'README.md')
      const fs = require('fs')
      const readmeContent = fs.readFileSync(readmePath, 'utf-8')
      expect(readmeContent).toContain('Setup Instructions')
      expect(readmeContent).toContain('Installation')
    })

    test('README.md should contain environment variable documentation', () => {
      const readmePath = path.join(projectRoot, 'README.md')
      const fs = require('fs')
      const readmeContent = fs.readFileSync(readmePath, 'utf-8')
      expect(readmeContent).toContain('Environment Variables')
      expect(readmeContent).toContain('NEXT_PUBLIC_SUPABASE_URL')
      expect(readmeContent).toContain('NEXT_PUBLIC_SUPABASE_ANON_KEY')
    })

    test('README.md should contain development commands', () => {
      const readmePath = path.join(projectRoot, 'README.md')
      const fs = require('fs')
      const readmeContent = fs.readFileSync(readmePath, 'utf-8')
      expect(readmeContent).toContain('Development Commands')
      expect(readmeContent).toContain('npm run dev')
      expect(readmeContent).toContain('npm run build')
      expect(readmeContent).toContain('npm run lint')
    })

    test('README.md should document naming conventions', () => {
      const readmePath = path.join(projectRoot, 'README.md')
      const fs = require('fs')
      const readmeContent = fs.readFileSync(readmePath, 'utf-8')
      expect(readmeContent).toContain('Naming Conventions')
      expect(readmeContent).toContain('snake_case')
      expect(readmeContent).toContain('camelCase')
    })
  })

  describe('Next.js App Router Structure', () => {
    test('should have src/app/layout.tsx', () => {
      const layoutPath = path.join(projectRoot, 'src', 'app', 'layout.tsx')
      expect(existsSync(layoutPath)).toBe(true)
    })

    test('should have src/app/page.tsx', () => {
      const pagePath = path.join(projectRoot, 'src', 'app', 'page.tsx')
      expect(existsSync(pagePath)).toBe(true)
    })

    test('should have src/app/globals.css', () => {
      const globalsPath = path.join(projectRoot, 'src', 'app', 'globals.css')
      expect(existsSync(globalsPath)).toBe(true)
    })
  })
})
