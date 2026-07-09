const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './e2e',
  use: {
    headless: true,
    baseURL: 'http://localhost:8080',
  },
  projects: [
    {
      // Desktop web: runs the E2E + visual-regression specs on Chromium.
      name: 'Desktop Chrome',
      testMatch: /(test|visual)\.spec\.js/,
      use: { browserName: 'chromium' },
    },
    {
      // Mobile: same app under an iPhone-sized viewport (430x932),
      // Chromium mobile emulation (touch + mobile user-agent).
      name: 'iPhone 14 Pro Max',
      testMatch: /mobile\.spec\.js/,
      use: {
        browserName: 'chromium',
        viewport: { width: 430, height: 932 },
        isMobile: true,
        hasTouch: true,
        userAgent:
          'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) ' +
          'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      },
    },
  ],
});
