import { test, expect } from '@playwright/test';

test('navbar renders logo', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.navbar-logo a')).toHaveText('ShopEasy');
});

test('desktop: links visible, hamburger hidden', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.locator('.navbar-links')).toBeVisible();
  await expect(page.locator('.navbar-hamburger')).toBeHidden();
});

test('mobile: hamburger visible, links hidden until toggle', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/');
  await expect(page.locator('.navbar-hamburger')).toBeVisible();
  await expect(page.locator('.navbar-links')).toBeHidden();
  await page.locator('.navbar-hamburger').click();
  await expect(page.locator('.navbar-links.active')).toBeVisible();
});
