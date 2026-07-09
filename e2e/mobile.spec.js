const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://localhost:8080';

// Mobile testing: the SAME date-checker page, exercised under an
// iPhone 14 Pro Max viewport (430x932) with Chromium mobile emulation
// (see the "iPhone 14 Pro Max" project in playwright.config.js).
// Verifies the app is usable and correct on a phone-sized screen.

async function checkDate(page, day, month, year) {
  await page.fill('#day', day);
  await page.fill('#month', month);
  await page.fill('#year', year);
  await page.tap('button');
  return page.locator('#result');
}

test('mobile — valid date shows green', async ({ page }) => {
  await page.goto(BASE_URL);
  const result = await checkDate(page, '1', '1', '2000');
  await expect(result).toHaveCSS('color', 'rgb(0, 128, 0)');
  await expect(result).toContainText('valid');
});

test('mobile — 29/2/1900 is invalid (not leap year)', async ({ page }) => {
  await page.goto(BASE_URL);
  const result = await checkDate(page, '29', '2', '1900');
  await expect(result).toHaveCSS('color', 'rgb(255, 0, 0)');
});

test('mobile — inputs are reachable on a phone screen', async ({ page }) => {
  await page.goto(BASE_URL);
  // On a 430px-wide screen every field must be visible without desktop layout.
  await expect(page.locator('#day')).toBeVisible();
  await expect(page.locator('#month')).toBeVisible();
  await expect(page.locator('#year')).toBeVisible();
  await expect(page.locator('button')).toBeVisible();
});
