/**
 * Test Suite: Next.js Project Structure Validation
 * Story 1.1: Initialize Next.js Project with TypeScript and Tailwind
 *
 * This test validates that the Next.js project has been properly initialized with:
 * - TypeScript configuration
 * - Tailwind CSS
 * - App Router structure
 * - src/ directory
 * - ESLint configuration
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '../..');

describe('Story 1.1: Next.js Project Structure', () => {
  describe('Package Configuration', () => {
    test('package.json exists and contains required dependencies', () => {
      const packageJsonPath = path.join(PROJECT_ROOT, 'package.json');
      expect(fs.existsSync(packageJsonPath)).toBe(true);

      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

      // Verify Next.js
      expect(packageJson.dependencies).toHaveProperty('next');
      expect(packageJson.dependencies).toHaveProperty('react');
      expect(packageJson.dependencies).toHaveProperty('react-dom');

      // Verify scripts
      expect(packageJson.scripts).toHaveProperty('dev');
      expect(packageJson.scripts).toHaveProperty('build');
      expect(packageJson.scripts).toHaveProperty('start');
      expect(packageJson.scripts.dev).toContain('next dev');
    });

    test('package.json contains Tailwind CSS dependencies', () => {
      const packageJsonPath = path.join(PROJECT_ROOT, 'package.json');
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

      expect(packageJson.devDependencies).toHaveProperty('tailwindcss');
      expect(packageJson.devDependencies).toHaveProperty('postcss');
      expect(packageJson.devDependencies).toHaveProperty('autoprefixer');
    });
  });

  describe('TypeScript Configuration', () => {
    test('tsconfig.json exists and is properly configured', () => {
      const tsconfigPath = path.join(PROJECT_ROOT, 'tsconfig.json');
      expect(fs.existsSync(tsconfigPath)).toBe(true);

      const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf-8'));

      // Verify TypeScript is configured for Next.js
      expect(tsconfig.compilerOptions).toBeDefined();
      expect(tsconfig.compilerOptions.jsx).toBe('preserve');
      expect(tsconfig.compilerOptions.strict).toBe(true);

      // Verify paths include next types
      expect(tsconfig.include).toBeDefined();
      expect(Array.isArray(tsconfig.include)).toBe(true);
    });

    test('TypeScript dev dependency is present', () => {
      const packageJsonPath = path.join(PROJECT_ROOT, 'package.json');
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

      expect(packageJson.devDependencies).toHaveProperty('typescript');
      expect(packageJson.devDependencies).toHaveProperty('@types/node');
      expect(packageJson.devDependencies).toHaveProperty('@types/react');
      expect(packageJson.devDependencies).toHaveProperty('@types/react-dom');
    });
  });

  describe('Tailwind CSS Configuration', () => {
    test('tailwind.config.ts exists and is configured', () => {
      // Check for either .ts or .js extension
      const configPathTS = path.join(PROJECT_ROOT, 'tailwind.config.ts');
      const configPathJS = path.join(PROJECT_ROOT, 'tailwind.config.js');

      const configExists = fs.existsSync(configPathTS) || fs.existsSync(configPathJS);
      expect(configExists).toBe(true);

      const configPath = fs.existsSync(configPathTS) ? configPathTS : configPathJS;
      const configContent = fs.readFileSync(configPath, 'utf-8');

      // Verify it contains content paths for Next.js App Router
      expect(configContent).toContain('content');
    });

    test('postcss.config.js exists', () => {
      const postcssConfigPath = path.join(PROJECT_ROOT, 'postcss.config.js');
      const postcssConfigPathMjs = path.join(PROJECT_ROOT, 'postcss.config.mjs');

      const configExists = fs.existsSync(postcssConfigPath) || fs.existsSync(postcssConfigPathMjs);
      expect(configExists).toBe(true);
    });

    test('global CSS file includes Tailwind directives', () => {
      const globalCssPath = path.join(PROJECT_ROOT, 'src', 'app', 'globals.css');
      expect(fs.existsSync(globalCssPath)).toBe(true);

      const cssContent = fs.readFileSync(globalCssPath, 'utf-8');
      expect(cssContent).toContain('@tailwind base');
      expect(cssContent).toContain('@tailwind components');
      expect(cssContent).toContain('@tailwind utilities');
    });
  });

  describe('App Router Structure', () => {
    test('src/app directory exists', () => {
      const appDirPath = path.join(PROJECT_ROOT, 'src', 'app');
      expect(fs.existsSync(appDirPath)).toBe(true);
      expect(fs.statSync(appDirPath).isDirectory()).toBe(true);
    });

    test('src/app/layout.tsx exists (Root Layout)', () => {
      const layoutPath = path.join(PROJECT_ROOT, 'src', 'app', 'layout.tsx');
      expect(fs.existsSync(layoutPath)).toBe(true);

      const layoutContent = fs.readFileSync(layoutPath, 'utf-8');
      // Verify it's a valid React component
      expect(layoutContent).toContain('export default');
      expect(layoutContent).toContain('children');
    });

    test('src/app/page.tsx exists (Root Page)', () => {
      const pagePath = path.join(PROJECT_ROOT, 'src', 'app', 'page.tsx');
      expect(fs.existsSync(pagePath)).toBe(true);

      const pageContent = fs.readFileSync(pagePath, 'utf-8');
      // Verify it's a valid React component
      expect(pageContent).toContain('export default');
    });

    test('src directory structure is used (not root-level app)', () => {
      const rootAppPath = path.join(PROJECT_ROOT, 'app');
      const srcAppPath = path.join(PROJECT_ROOT, 'src', 'app');

      // src/app should exist, root-level app should not
      expect(fs.existsSync(srcAppPath)).toBe(true);
      expect(fs.existsSync(rootAppPath)).toBe(false);
    });
  });

  describe('ESLint Configuration', () => {
    test('ESLint configuration file exists', () => {
      const eslintrcPath = path.join(PROJECT_ROOT, '.eslintrc.json');
      const eslintConfigPath = path.join(PROJECT_ROOT, 'eslint.config.mjs');

      const configExists = fs.existsSync(eslintrcPath) || fs.existsSync(eslintConfigPath);
      expect(configExists).toBe(true);
    });

    test('ESLint dependency is present', () => {
      const packageJsonPath = path.join(PROJECT_ROOT, 'package.json');
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

      expect(packageJson.devDependencies).toHaveProperty('eslint');
      expect(packageJson.devDependencies).toHaveProperty('eslint-config-next');
    });

    test('lint script is available in package.json', () => {
      const packageJsonPath = path.join(PROJECT_ROOT, 'package.json');
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

      expect(packageJson.scripts).toHaveProperty('lint');
    });
  });

  describe('Next.js Configuration', () => {
    test('next.config.js or next.config.mjs exists', () => {
      const nextConfigPath = path.join(PROJECT_ROOT, 'next.config.js');
      const nextConfigMjsPath = path.join(PROJECT_ROOT, 'next.config.mjs');
      const nextConfigTsPath = path.join(PROJECT_ROOT, 'next.config.ts');

      const configExists = fs.existsSync(nextConfigPath) ||
                          fs.existsSync(nextConfigMjsPath) ||
                          fs.existsSync(nextConfigTsPath);
      expect(configExists).toBe(true);
    });
  });

  describe('Additional Required Files', () => {
    test('.gitignore exists and contains Next.js patterns', () => {
      const gitignorePath = path.join(PROJECT_ROOT, '.gitignore');
      expect(fs.existsSync(gitignorePath)).toBe(true);

      const gitignoreContent = fs.readFileSync(gitignorePath, 'utf-8');
      expect(gitignoreContent).toContain('.next');
      expect(gitignoreContent).toContain('node_modules');
    });

    test('README.md exists', () => {
      const readmePath = path.join(PROJECT_ROOT, 'README.md');
      expect(fs.existsSync(readmePath)).toBe(true);
    });
  });
});
