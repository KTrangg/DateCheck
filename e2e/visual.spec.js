const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://localhost:8080';

// Visual regression: on the first run Playwright saves a baseline PNG.
// On every later run it compares the new screenshot pixel-by-pixel against
// that baseline and fails if the UI changed unexpectedly (color, layout,
// font, shifted button, ...). Baselines live in e2e/visual.spec.js-snapshots/

test('valid date — result area looks correct (green)', async ({ page }) => {
  await page.goto(BASE_URL);
  await page.fill('#day', '1');
  await page.fill('#month', '1');
  await page.fill('#year', '2000');
  await page.click('button');
  await expect(page.locator('#result')).toHaveScreenshot('valid-result.png');
});

test('invalid date — result area looks correct (red)', async ({ page }) => {
  await page.goto(BASE_URL);
  await page.fill('#day', '31');
  await page.fill('#month', '4');
  await page.fill('#year', '2023');
  await page.click('button');
  await expect(page.locator('#result')).toHaveScreenshot('invalid-result.png');
});

test('full home page layout is stable', async ({ page }) => {
  await page.goto(BASE_URL);
  await expect(page).toHaveScreenshot('home-page.png', { fullPage: true });
});
