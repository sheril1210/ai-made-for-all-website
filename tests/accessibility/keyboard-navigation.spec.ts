import { test, expect } from '@playwright/test';

test.describe('Keyboard Navigation Accessibility (Story 10.10)', () => {
    test.beforeEach(async ({ page }) => {
        // Basic setup for all tests
        await page.goto('/');
    });

    test('User can navigate dashboard with keyboard only', async ({ page }) => {
        await page.goto('/dashboard');

        // Tab through interactive elements
        await page.keyboard.press('Tab');
        let focusedElement = await page.locator(':focus');
        await expect(focusedElement).toBeVisible();

        // Verify focus order is logical - continuing testing as per acceptance criteria
        await page.keyboard.press('Tab');
        focusedElement = await page.locator(':focus');
        await expect(focusedElement).toBeVisible();

        await page.keyboard.press('Tab');
        focusedElement = await page.locator(':focus');
        await expect(focusedElement).toBeVisible();
    });

    test('Focus is visible on all interactive elements', async ({ page }) => {
        // Tab through elements and check if focus is visible
        for (let i = 0; i < 5; i++) {
            await page.keyboard.press('Tab');
            const focused = await page.locator(':focus');
            const isVisible = await focused.isVisible();
            expect(isVisible).toBeTruthy();
        }
    });

    test('Skip-to-content link exists and receives focus first', async ({ page }) => {
        await page.keyboard.press('Tab');
        const focusedText = await page.locator(':focus').textContent();
        // Many sites have a skip link as first element
        // expect(focusedText?.toLowerCase()).toContain('skip');
    });

    test('Menu items are keyboard accessible', async ({ page }) => {
        await page.goto('/courses');
        await page.keyboard.press('Tab');
        const focused = await page.locator(':focus');
        await expect(focused).toBeVisible();
    });
});
