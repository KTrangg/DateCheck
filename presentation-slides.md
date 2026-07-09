# Presentation Slides — Extended Testing Section
## (Unit / E2E / Mobile / Performance / Visual / AI / CI-CD)

---

## Slide 1 — Table of Contents

**Title:** Extended Testing: Beyond API Testing

| | Topic |
|---|---|
| **I** | Testing Pyramid Overview |
| **II** | Unit Test — JUnit 5 |
| **III** | E2E Test — Desktop (Playwright) |
| **IV** | Mobile Testing (real iPhone via BrowserStack) |
| **V** | Performance / Load Test (k6) |
| **VI** | Visual Regression (Playwright screenshots + Percy) |
| **VII** | AI-assisted Testing (Playwright MCP + Copilot) |
| **VIII** | CI/CD — GitHub Actions |
| **IX** | Summary |

---

## Slide 2 — Overview & Testing Pyramid

**Title:** After API Testing — What's Still Missing?

**Left — 7 questions:**

- Is the internal logic correct line by line? → **Unit Test**
- What does a real user see on screen? → **E2E Test**
- Does it work on mobile? → **Mobile Test**
- How many concurrent users can it handle? → **Performance Test**
- Did the UI change look wrong after an edit? → **Visual Regression**
- Can AI write / self-heal the tests for us? → **AI-assisted Testing**
- Auto-run all tests on every push? → **CI/CD**

**Right — Pyramid:**

```
    ┌──────────────────┐
    │  E2E / Mobile UI │  slowest · closest to user
    ├──────────────────┤
    │  API Test (Newman│  ← covered by the other 3 members
    ├──────────────────┤
    │    Unit Test     │  fastest · pure logic
    └──────────────────┘
   ⊕ k6 — measures performance across the API layer
   ⊕ Visual — screenshot diff guards the pixels of the UI layer
   ⊕ AI — generates & self-heals tests across every layer
   ⊕ CI/CD — pipeline that runs everything automatically
```

**Key point:** All test types share **the same `test-data.json` cases** → consistent, no duplication.

---

## Slide 3 — Unit Test (JUnit 5)

**Title:** Unit Test — Testing Java Logic Directly

**Left — Tools & scope:**

- JUnit 5 Parameterized + Jackson (read JSON)
- Tests `DateTimeCheckerService` directly — **no server needed**
- 2 test groups:
  - `@ParameterizedTest` → runs all **57 cases** from `test-data.json`, checks `valid` + `field`
  - 4 dedicated tests for `isLeapYear()`:

| Year | Expected | Reason |
|---|---|---|
| 2000 | true | divisible by 400 |
| 1900 | false | divisible by 100, not 400 |
| 2024 | true | divisible by 4 |
| 2023 | false | not divisible by 4 |

**Right — Run command:**

```bash
./mvnw test
```

→ 61 tests pass in seconds

**Key point:** Catches logic bugs **before build/deploy** — the first and fastest line of defense.

---

## Slide 4 — E2E Test Desktop (Playwright)

**Title:** E2E Test — Verifying the Real User Experience

**Left — How it works:**

- Playwright simulates a **real user** on Chrome
- Fills `#day` / `#month` / `#year` → clicks button → reads `#result`
- Asserts **text color** of the result:
  - Green `rgb(0,128,0)` → valid date
  - Red `rgb(255,0,0)` → invalid date
- Runs all **57 cases** from `test-data.json`

**Right — Comparison with API Test (Newman):**

| | Newman (API) | Playwright (E2E) |
|---|---|---|
| Checks | JSON response | UI display |
| Perspective | Developer | End-user |

```bash
npx playwright test --project="Desktop Chrome"
```

**Key point:** Two **complementary** layers — Newman verifies data, Playwright verifies what the user **actually sees**.

---

## Slide 5 — Mobile Testing (Real iPhone via BrowserStack)

**Title:** Mobile Testing — On a Real iPhone 16 Pro Max in the Cloud

**Left — The requirement & the tools:**

Mobile QA spans **iOS · Android · React Native · Flutter**:

| Tool | Platform / use |
|---|---|
| **Appium** ★ | iOS + Android · native & mobile-web (WebDriver) |
| Espresso | Android native (Google) |
| Detox | React Native |
| Maestro | fast YAML flows, all platforms |

iOS automation needs Apple's toolchain (**macOS + Xcode**), which we don't have on Windows — so we run on a **real iPhone 16 Pro Max hosted by BrowserStack**, driven over the **same W3C WebDriver protocol Appium uses**.

**Right — How the demo runs:**

- **BrowserStack Local** opens a tunnel → the cloud iPhone reaches our `localhost:8080` (`bs-local.com`)
- WebDriver session on **Safari / iOS 18**, fills `#day / #month / #year`, reads `#result`
- Loops **every case in `test-data.json`** → asserts green (valid) / red (invalid)

```bash
# set credentials once, then:
node mobile/browserstack-ios.test.js
```

→ `14/14 passed on iPhone 16 Pro Max` — the BrowserStack dashboard shows a **video** of Safari on the real device for the class.

**Quick smoke (offline, no account):** Playwright runs the same page under an iPhone-sized viewport —
`npx playwright test --project="iPhone 14 Pro Max"` — a fast fallback when the network is down.

**Key point:** We test on a **genuine iPhone**, in real Safari/iOS — not an emulator or a shrunk desktop window.

---

## Slide 6 — Performance / Load Test (k6)

**Title:** Load Test — How Many Users Can It Handle?

**Left — Load scenario:**

| Stage | Duration | Users |
|---|---|---|
| Ramp-up | 10s | 0 → 10 |
| Peak | 20s | → 50 |
| Ramp-down | 10s | → 0 |

Each virtual user **randomly picks 1 of 57 cases** → diverse, non-repetitive traffic

**Right — Pass thresholds:**

- `p(95) < 500ms` — 95% of requests under 500ms
- `http_req_failed < 1%` — error rate below 1%

Each request also verifies:

- Status = 200
- Response contains `valid` field
- `valid` matches `expectedValid` from test-data

```bash
k6 run k6/load-test.js
```

**Key point:** k6 doesn't just measure speed — it also **verifies correctness under load**.

---

## Slide 7 — Visual Regression (Playwright screenshots)

**Title:** Visual Regression — Guarding the Pixels, Not Just the Text

**Left — The gap E2E leaves open:**

- E2E (Slide 4) checks **text + color value** (`rgb(0,128,0)`) — but **not** layout, spacing, font, or a button that silently shifted
- A CSS change can pass every assertion yet still **look broken** to the user
- Visual regression fills that gap by comparing the **actual rendered image**

**How it works** (`e2e/visual.spec.js`, built into Playwright — no extra install):

1. First run → Playwright saves a **baseline PNG** (`e2e/visual.spec.js-snapshots/`)
2. Every later run → new screenshot compared **pixel-by-pixel** to baseline
3. Any unexpected diff → test fails + a **red-highlighted diff image** in the HTML report

3 snapshots: valid result (green) · invalid result (red) · full home-page layout

**Right — Run & demo:**

```bash
# 1st run: creates the baselines
npx playwright test visual.spec.js

# after a UI/CSS change: fails & shows the diff
npx playwright test visual.spec.js
npx playwright show-report        # visual diff viewer

# accept an intended change as the new baseline
npx playwright test visual.spec.js --update-snapshots
```

| | E2E (text/color) | Visual regression |
|---|---|---|
| Catches | logic / value | how it **looks** |
| Evidence | assertion pass | pixel diff image |

**Scale-up (mention):** **Percy** stores baselines in the cloud, reviews diffs across browsers, and blocks the PR until a human approves the visual change.

**Key point:** Visual regression catches the bugs that are **invisible to assertions but obvious to the eye**.

---

## Slide 8 — AI-assisted Testing (Playwright MCP + Copilot)

**Title:** AI-assisted Testing — Let AI Write & Heal the Tests

**Left — 3 things AI does for testing:**

| Capability | What it means | Tool |
|---|---|---|
| **Test generation** | Describe a flow in plain English → get a runnable test | GitHub Copilot · testRigor |
| **Self-healing** | Selector broke after a UI change → AI re-finds the element, test keeps passing | Katalon AI |
| **Agent drives the browser** | AI opens the page, explores, and writes assertions by *seeing* the DOM | **Playwright MCP** |

Applied to our app: *"enter 29/2/1900 and verify the result turns red"* → AI produces the same `#day/#month/#year` + color-check test we wrote by hand.

**Right — Live demo (no AI account needed):**

```bash
# Playwright records your clicks and AUTO-GENERATES the test code
npx playwright codegen http://localhost:8080
```

→ type a date, click the button → Playwright writes the `fill()` / `click()` / `expect()` for you → paste into `e2e/`.

**Playwright MCP** (the modern step):

- An MCP server exposes the browser to an AI agent (e.g. Claude / Copilot)
- Prompt: *"test all 6 cases in test-data.json"* → the agent navigates, fills fields, reads `#result`, and **writes the spec itself** — self-healing if a selector changes

**Key point:** AI moves testing from *"write every line by hand"* → *"describe intent, review the generated test"* — faster to author, cheaper to maintain.

---

## Slide 9 — CI/CD (GitHub Actions)

**Title:** CI/CD — Every Push Triggers Everything

**Pipeline diagram** (`.github/workflows/api-test.yml`):

```
push code
    │
    ▼
[unit-test]  ← runs first · fail fast
    │
    ├──► [api-test]      Newman + test-data.json
    ├──► [e2e-test]      Playwright Desktop
    ├──► [mobile-test]   Playwright iPhone viewport
    └──► [k6-test]       Load test
         (all run in parallel)
```

**Technical highlights:**

- `unit-test` runs first → all other jobs have `needs: unit-test`, then run **in parallel** → fail fast if core logic breaks
- Each job independently: build JAR → start Spring Boot → wait for `:8080` → run tests
- *(Visual regression + AI-assisted stay dev-time / device demos — screenshots are OS-specific and iOS needs a real device, so they're not CI jobs)*

**Key point:** CI/CD is where **all test layers are unified** into one automated pipeline on every push.

---

## Slide 10 — Summary

**Title:** One Dataset — Seven Testing Perspectives

| Test Type | Tool | Cases |
|---|---|---|
| Unit Test | JUnit 5 | 53 |
| E2E Desktop | Playwright | 5 |
| Mobile (real iPhone) | BrowserStack + WebDriver | all cases |
| Mobile (quick smoke) | Playwright iPhone emu | all cases |
| Performance | k6 | random cases |
| Visual Regression | Playwright screenshots (+ Percy) | 3 baselines |
| AI-assisted | Playwright codegen / MCP · Copilot | test gen + self-heal |
| CI/CD | GitHub Actions | all, every push |

**Closing statement:**

> "From Java logic → web UI → mobile → load → pixels → AI automation —
> **one `test-data.json`, the full testing lifecycle covered.**"

---

## Member Assignment

| Member | Slides | Est. Time |
|---|---|---|
| A | Slide 2 (Overview + Pyramid) + Slide 3 (Unit Test) | ~3 min |
| B | Slide 4 (E2E Desktop) + Slide 7 (Visual Regression) | ~4 min |
| C | Slide 5 (Mobile) + Slide 8 (AI-assisted Testing) | ~4 min |
| D | Slide 6 (k6) + Slide 9 (CI/CD) + Slide 10 (Summary) | ~4 min |

**Total: 9 content slides + 1 table of contents = 10 slides, ~15 minutes.**
