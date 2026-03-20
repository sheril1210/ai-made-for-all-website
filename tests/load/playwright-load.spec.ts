import { test, expect } from '@playwright/test';

/**
 * Playwright Browser Load Testing Spec
 * Story 11.8: Scalability & Load Testing
 * 
 * Note: Playwright tests are typically used for smoke testing or UI validation 
 * during a load test, rather than generating the load itself.
 * 
 * This test verifies the platform remains responsive under load (NFR25-NFR30).
 */

test.describe('Browser Performance & UI Responsiveness under Load', () => {
  const BASE_URL = process.env.BASE_URL || 'https://ai-made-for-all.com';

  test('student dashboard loads quickly and is responsive', async ({ page }) => {
    // 1. Visit Login Page
    await page.goto(`${BASE_URL}/login`);
    
    // 2. Perform Login
    await page.fill('input[type="email"]', 'student1@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    // 3. Measure Dashboard Load Time
    const startTime = Date.now();
    await page.waitForSelector('.dashboard-content', { timeout: 5000 });
    const loadTime = Date.now() - startTime;
    
    // Performance Requirement: Dashboard should load within 1.5s (NFR9)
    console.log(`Dashboard load time: ${loadTime}ms`);
    expect(loadTime).toBeLessThan(1500);

    // 4. Verify Analytics Component Responsiveness
    await page.click('text=View Analytics');
    const analyticsVisible = await page.isVisible('.analytics-chart');
    expect(analyticsVisible).toBe(true);
  });

  test('assessment interaction remains smooth during peak usage', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'student2@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    // Navigate to active assessment
    await page.click('text=View My Courses');
    await page.click('text=Introduction to AI');
    await page.click('text=Take Assessment');

    // Measure time for assessment to become interactive
    const startTime = Date.now();
    await page.waitForSelector('.assessment-question', { timeout: 5000 });
    const interactiveTime = Date.now() - startTime;
    
    console.log(`Assessment interactive time: ${interactiveTime}ms`);
    expect(interactiveTime).toBeLessThan(1500);

    // Simulate answering a question
    await page.click('text=Option B');
    await page.click('text=Next Question');

    // Verify progress update is responsive
    await expect(page.locator('.assessment-progress')).toContainText('2/10');
  });

  test('teacher dashboard handles large class data gracefully', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'teacher1@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    // Verify dashboard stats load quickly
    await page.waitForSelector('.teacher-stats-grid', { timeout: 3000 });
    
    // Measure navigation to Class Analytics
    const startTime = Date.now();
    await page.click('text=Class Management');
    await page.waitForSelector('.student-list-container', { timeout: 5000 });
    const classLoadTime = Date.now() - startTime;

    console.log(`Class data load time: ${classLoadTime}ms`);
    expect(classLoadTime).toBeLessThan(2000);
  });
});
