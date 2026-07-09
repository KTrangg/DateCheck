# DEMO GUIDE — Present đủ 7 topic testing

> Thứ tự trùng với slide. Mỗi topic có: **nói gì → chạy lệnh gì → kết quả mong đợi**.
> Đã verify trên máy: Unit 53 ✓ · E2E 5 ✓ · Visual 3 ✓ · Playwright mobile-emu 3 ✓.
> Mobile (iPhone 16 Pro Max thật) chạy qua BrowserStack → làm theo TOPIC 3, cần tài khoản của bạn nên không verify sẵn được.

---

## PHẦN 0 — Setup MỘT LẦN (làm ở nhà trước, cần mạng)

```bash
# 1. Cài đúng browser cho Playwright (bắt buộc — nếu không sẽ lỗi "Executable doesn't exist")
npx playwright install chromium

# 2. Cài k6 cho topic Performance
winget install k6            # nếu không thấy: winget install --id Grafana.k6 -e

# 3. Kiểm tra nhanh (không cần server)
./mvnw test                  # -> Tests run: 53, BUILD SUCCESS
npx playwright test --list   # -> Total: 11 tests in 3 files
k6 version                   # -> in ra version
```

Nếu 3 lệnh trên OK là chắc chắn present được.

---

## PHẦN 1 — Ngay trước khi lên present (mở 2 cửa sổ terminal)

**Terminal A — chạy app, để nguyên suốt buổi:**
```bash
./mvnw clean package -DskipTests      # build 1 lần
java -jar target/datetimechecker-0.0.1-SNAPSHOT.jar
# đợi tới dòng "Started ... on port 8080"
```

**Terminal B — nơi gõ các lệnh demo bên dưới.**
Mở sẵn trình duyệt tại `http://localhost:8080` để show UI.

---

## TOPIC 1 — Unit Test (Slide 3)  · JUnit 5
**Nói:** kiểm tra logic Java trực tiếp, không cần server, nhanh nhất.
```bash
./mvnw test
```
**Kết quả:** `Tests run: 53, Failures: 0 ... BUILD SUCCESS`

---

## TOPIC 2 — E2E Desktop (Slide 4)  · Playwright
**Nói:** giả lập người dùng thật trên Chrome — điền ngày, bấm nút, kiểm tra **màu** kết quả (xanh = valid, đỏ = invalid).
```bash
npx playwright test test.spec.js --project="Desktop Chrome"
```
Muốn cho thầy thấy trình duyệt tự chạy, thêm `--headed`:
```bash
npx playwright test test.spec.js --project="Desktop Chrome" --headed
```
**Kết quả:** `5 passed`

---

## TOPIC 3 — Mobile (Slide 5)  · iPhone 16 Pro Max THẬT trên BrowserStack
**Nói:** iOS chỉ tự động hoá được trên máy Mac (Xcode) → trên Windows ta chạy trên **iPhone 16 Pro Max thật đặt ở cloud BrowserStack**, điều khiển qua **WebDriver — đúng giao thức Appium dùng**. App đang ở `localhost` máy mình nên dùng **BrowserStack Local** (đường hầm) để iPhone cloud truy cập được.

### 3A. Setup MỘT LẦN (làm ở nhà, cần mạng)

```bash
# 1. Tạo tài khoản FREE: https://www.browserstack.com/users/sign_up
#    Vào Account > Settings, copy Username + Access Key

# 2. Cài thư viện (đã khai báo sẵn trong package.json)
npm install        # cài webdriverio + browserstack-local

# 3. Đặt credentials vào biến môi trường (PowerShell):
$env:BROWSERSTACK_USERNAME="username_cua_ban"
$env:BROWSERSTACK_ACCESS_KEY="accesskey_cua_ban"
#    (Git Bash:  export BROWSERSTACK_USERNAME=...  BROWSERSTACK_ACCESS_KEY=... )
```

> Credentials phải set lại mỗi khi mở terminal mới. Muốn cố định: đặt trong System Environment Variables của Windows.

### 3B. Chạy demo (mỗi lần present) — chỉ cần 2 terminal

```bash
# Terminal A: app Spring Boot đang chạy (:8080) — như PHẦN 1

# Terminal B: đặt credentials (nếu terminal mới) rồi chạy:
$env:BROWSERSTACK_USERNAME="..."; $env:BROWSERSTACK_ACCESS_KEY="..."
node mobile/browserstack-ios.test.js
```

Script tự: bật tunnel → mở Safari trên iPhone 16 Pro Max thật → chạy hết case trong `test-data.json`.

**Kết quả mong đợi:** in `PASS 1/1/2000 ...` từng dòng, cuối cùng `14/14 passed on iPhone 16 Pro Max (BrowserStack)`.
**Để lớp thấy trực quan:** mở https://automate.browserstack.com → session vừa chạy có **video quay lại Safari trên iPhone thật** tự điền ngày, bấm nút → chiếu lên.

> ⚠️ Đây là topic tôi KHÔNG verify sẵn được (cần tài khoản BrowserStack của bạn). **Chạy thử ở nhà trước** ít nhất 1 lần cho chắc.
> ⚠️ Phụ thuộc mạng: nếu wifi lớp yếu, dùng ngay phương án 3C.
> ⚠️ Free trial giới hạn phút — đừng chạy nhiều lần phí quota, để dành cho lúc present.

### 3C. Phương án dự phòng (mạng hỏng / hết quota)
Playwright chạy đúng app đó dưới khung hình iPhone (đã verify 3 pass) — vẫn thể hiện được ý "mobile", chạy offline:
```bash
npx playwright test --project="iPhone 14 Pro Max" --headed
```

---

## TOPIC 4 — Performance / Load (Slide 6)  · k6
**Nói:** mô phỏng nhiều user đồng thời (0→10→50→0), đo p95 < 500ms và tỉ lệ lỗi < 1%.
```bash
k6 run k6/load-test.js
```
**Kết quả:** bảng metrics; dòng `✓ status is 200`, `http_req_duration ... p(95)` màu xanh nếu đạt ngưỡng.
> Chạy ~40s. Cần Terminal A (app) đang bật.

---

## TOPIC 5 — Visual Regression (Slide 7)  · Playwright screenshot
**Nói:** E2E chỉ check chữ/màu, KHÔNG bắt được layout/font lệch. Visual so ảnh **pixel-by-pixel** với baseline.

1) Chạy bình thường (baseline đã có sẵn trong repo) → pass:
```bash
npx playwright test visual.spec.js
```
→ `3 passed`

2) **Demo bắt lỗi UI:** sửa 1 chỗ trong `src/main/resources/static/index.html`
   (ví dụ dòng 20 đổi `color: red` → `color: orange`), chạy lại:
```bash
npx playwright test visual.spec.js
npx playwright show-report          # mở trình xem ảnh diff (vùng đổi tô đỏ)
```
→ test **FAIL** + ảnh so sánh. Nói: "assertion vẫn pass nhưng mắt thấy sai — visual bắt được".

3) Trả lại file như cũ (hoặc chấp nhận thay đổi làm baseline mới):
```bash
npx playwright test visual.spec.js --update-snapshots
```
> Nâng cao (chỉ nói, không cần chạy): **Percy** lưu baseline trên cloud, review diff qua nhiều trình duyệt, chặn PR tới khi người duyệt.

---

## TOPIC 6 — AI-assisted Testing (Slide 8)  · codegen / MCP / Copilot
**Nói:** AI giúp (1) sinh test từ mô tả, (2) tự "chữa lành" selector khi UI đổi, (3) agent tự điều khiển trình duyệt.

**Demo sống (không cần tài khoản AI):** Playwright tự sinh code test từ thao tác của bạn:
```bash
npx playwright codegen http://localhost:8080
```
→ gõ 1 ngày, bấm Check → cửa sổ Playwright Inspector **tự viết** `fill()/click()/expect()` → copy vào `e2e/`.
Nói thêm: **Playwright MCP** cho AI (Claude/Copilot) tự mở trang, điền field, đọc `#result` và viết cả file test — tự sửa khi selector đổi.

---

## TOPIC 7 — CI/CD (Slide 9)  · GitHub Actions
**Nói:** mỗi lần `git push`, pipeline tự chạy tất cả tầng test.
- Mở file `.github/workflows/api-test.yml` chiếu lên: job `unit-test` chạy trước (fail fast), rồi `api / e2e / mobile / visual / k6` chạy song song.
- Mở tab **Actions** trên GitHub repo để show các lần chạy (dấu ✓ xanh).
> CI/CD không demo local — trình bày bằng file YAML + trang Actions.

---

## Checklist nhanh khi present
- [ ] Terminal A: app đang chạy ở :8080
- [ ] **Unit** — `./mvnw test` → 53 pass
- [ ] **E2E** — `npx playwright test test.spec.js --project="Desktop Chrome"` → 5 pass
- [ ] **Mobile** — set BROWSERSTACK env → `node mobile/browserstack-ios.test.js` → 14/14 trên iPhone 16 Pro Max
      (dự phòng offline: `npx playwright test --project="iPhone 14 Pro Max"` → 3 pass)
- [ ] **Performance** — `k6 run k6/load-test.js` → ngưỡng xanh
- [ ] **Visual** — `npx playwright test visual.spec.js` → 3 pass (+ demo sửa CSS)
- [ ] **AI** — `npx playwright codegen http://localhost:8080` → tự sinh code
- [ ] **CI/CD** — mở `.github/workflows/api-test.yml` + tab Actions
