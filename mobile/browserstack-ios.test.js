// Real iOS mobile testing on BrowserStack.
// Runs our date-checker app in Safari on a REAL iPhone 16 Pro Max hosted
// in BrowserStack's cloud, driven over W3C WebDriver (the same protocol
// Appium speaks). Because the app runs on localhost of THIS PC, a
// BrowserStack Local tunnel lets the cloud device reach it.
// Reuses the SAME test-data.json as every other test layer.
//
// Prerequisites (see DEMO-GUIDE.md -> "TOPIC 3 - Mobile"):
//   1. Free BrowserStack account -> Username + Access Key
//   2. Spring Boot app running on :8080
//   3. Set env vars before running:
//        PowerShell:  $env:BROWSERSTACK_USERNAME="..."; $env:BROWSERSTACK_ACCESS_KEY="..."
//        Git Bash:    export BROWSERSTACK_USERNAME=... BROWSERSTACK_ACCESS_KEY=...
//
// Run:  node mobile/browserstack-ios.test.js

const { remote } = require('webdriverio');
const browserstack = require('browserstack-local');
const fs = require('fs');
const path = require('path');

const USER = process.env.BROWSERSTACK_USERNAME;
const KEY = process.env.BROWSERSTACK_ACCESS_KEY;

if (!USER || !KEY) {
  console.error('Missing BROWSERSTACK_USERNAME / BROWSERSTACK_ACCESS_KEY env vars.');
  process.exit(1);
}

const cases = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'test-data.json'), 'utf8')
);

// bs-local.com is BrowserStack's alias for "localhost of the machine running
// the tunnel" — more reliable than plain localhost inside iOS Safari.
const APP_URL = 'http://bs-local.com:8080';

const wdOpts = {
  protocol: 'https',
  hostname: 'hub.browserstack.com',
  port: 443,
  path: '/wd/hub',
  logLevel: 'warn',
  capabilities: {
    browserName: 'safari',
    'bstack:options': {
      deviceName: 'iPhone 16 Pro Max',
      osVersion: '18',
      realMobile: 'true',
      local: 'true',                // route traffic through the tunnel
      userName: USER,
      accessKey: KEY,
      projectName: 'DateTimeChecker',
      buildName: 'mobile-ios',
      sessionName: 'iPhone 16 Pro Max - Safari',
    },
  },
};

function isGreen(colorProp) {
  const hex = (colorProp.parsed && colorProp.parsed.hex) || '';
  const raw = String(colorProp.value || '').replace(/\s/g, '');
  return hex === '#008000' || raw.includes('rgb(0,128,0)') || raw.includes('rgba(0,128,0');
}

function startTunnel() {
  const bsLocal = new browserstack.Local();
  return new Promise((resolve, reject) => {
    bsLocal.start({ key: KEY, force: 'true' }, (err) =>
      err ? reject(err) : resolve(bsLocal)
    );
  });
}

function stopTunnel(bsLocal) {
  return new Promise((resolve) => bsLocal.stop(resolve));
}

async function main() {
  console.log('Starting BrowserStack Local tunnel...');
  const bsLocal = await startTunnel();
  console.log('Tunnel up. Opening iPhone 16 Pro Max in the cloud...');

  const driver = await remote(wdOpts);
  let passed = 0;
  try {
    for (const c of cases) {
      await driver.url(APP_URL);
      await (await driver.$('#day')).setValue(String(c.day));
      await (await driver.$('#month')).setValue(String(c.month));
      await (await driver.$('#year')).setValue(String(c.year));
      await (await driver.$('button')).click();

      const result = await driver.$('#result');
      await result.waitForDisplayed({ timeout: 5000 });
      const color = await result.getCSSProperty('color');
      const ok = isGreen(color) === c.expectedValid;

      console.log(
        `${ok ? 'PASS' : 'FAIL'}  ${c.day}/${c.month}/${c.year}  ` +
        `expectedValid=${c.expectedValid}`
      );
      if (ok) passed++;
    }
  } finally {
    await driver.deleteSession();
    await stopTunnel(bsLocal);
  }
  console.log(`\n${passed}/${cases.length} passed on iPhone 16 Pro Max (BrowserStack)`);
  process.exit(passed === cases.length ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(1); });
