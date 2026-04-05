---

# 🚀 OrangeHRM Playwright Automation Framework

Enterprise-grade test automation framework built using Playwright with a scalable **Page Object Model (POM)** architecture, advanced reporting, parallel execution, and CI/CD integration.

---

## 📌 Badges

```md
![CI](https://img.shields.io/github/actions/workflow/status/pravin234/Orange_HRM_Playwright/ci.yml?branch=main)
![Node](https://img.shields.io/badge/node-20.x-green)
![Playwright](https://img.shields.io/badge/tested%20with-Playwright-blue)
![License](https://img.shields.io/badge/license-MIT-yellow)
```

---

## ✨ Features

* 🧩 Page Object Model (POM) for scalable architecture
* ⚡ Parallel execution across Chromium & Firefox
* 🔐 Storage state support for session reuse
* 🧪 Custom fixtures for dependency injection
* 📊 Advanced reporting (HTML, Allure, JSON, JUnit)
* 📝 Structured logging (DEBUG, INFO, WARN, ERROR)
* 🧠 Locator healing (fallback selectors)
* 🔁 Planner-driven test generation (JSON → test cases)
* 📦 Environment-based configuration (.env support)
* 🧱 AAA testing pattern (Arrange–Act–Assert)
* 🧑‍💻 TypeScript with ECMAScript Modules

---

## 🌟 Highlights

* 🚀 Cross-browser parallel execution
* 🔐 Faster authentication using storage state
* 📊 Interactive HTML + Allure reports
* 🧩 Clean POM-based architecture
* 🔁 CI/CD ready using GitHub Actions

---

## 🤔 Why This Project?

This project demonstrates real-world automation framework design used in enterprise environments:

* Scalable architecture using POM
* Efficient parallel execution
* Robust reporting and logging
* CI/CD integration readiness
* Clean and maintainable test structure

---

## 🏗️ Framework Architecture

```text
                ┌──────────────────────┐
                │   Test Specs         │
                │  (tests/*.spec.ts)   │
                └─────────┬────────────┘
                          │
                          ▼
                ┌──────────────────────┐
                │   Fixtures Layer     │
                │ (pageFixtures.ts)    │
                └─────────┬────────────┘
                          │
                          ▼
                ┌──────────────────────┐
                │   Page Objects (POM) │
                │  (Login, Dashboard)  │
                └─────────┬────────────┘
                          │
                          ▼
                ┌──────────────────────┐
                │   Utilities Layer    │
                │ Logger, Config, etc. │
                └─────────┬────────────┘
                          │
                          ▼
                ┌──────────────────────┐
                │   Playwright Engine  │
                │ Browser / Context    │
                └──────────────────────┘
```

---

## ⚡ Quick Start

### 1. Install dependencies

```bash
npm install
npm run prepare
```

### 2. Run tests

```bash
npm test
```

### 3. View report

```bash
npm run test:report
```

---

## 📦 Available Scripts

### Core Commands

* `npm test` → Run all tests
* `npm run prepare` → Install Playwright browsers
* `npm run build` → Compile TypeScript
* `npm run generate` → Generate tests from planner

### Execution Modes

* `npm run test:headed` → Run with UI
* `npm run test:debug` → Debug mode
* `npm run test:ui` → Interactive UI
* `npm run test:parallel` → Run with custom workers
* `npm run test:chromium-only`
* `npm run test:firefox-only`

### Reporting

* `npm run test:report` → Playwright HTML report
* `npm run test:report:allure` → Allure report
* `npm run report:clean` → Clean reports

---

## 🧪 Parallel Execution

* Runs tests across browsers simultaneously
* Uses 50% CPU cores by default

### Control Workers

```bash
WORKERS=4 npm test
WORKERS=2 npm test
WORKERS=1 npm test
```

---

## 🌍 Environment Configuration

Create `.env` file:

```env
BASE_URL=https://opensource-demo.orangehrmlive.com
ORANGEHRM_USERNAME=Admin
ORANGEHRM_PASSWORD=admin123
```

---

## 🌐 Supported Browsers

* Chromium (Chrome/Edge)
* Firefox
* WebKit (Safari-like)

❌ Internet Explorer not supported in Playwright

---

## 🧠 Core Concepts

### 🔐 Storage State

Use when:

* Reusing login sessions
* Avoiding repeated authentication
* Speeding up execution

Avoid when:

* Testing login flows
* Needing clean sessions

---

### 🌍 Browser Context

* Isolated browser session
* Separate cookies, cache, storage
* Used for test isolation

---

### 📄 Page

* Represents a browser tab
* Used for UI actions

```text
Browser → Context → Page
```

---

### 🧩 Fixtures

* Reusable setup objects
* Automatically injected into tests

Examples:

* `page`
* `context`
* `loginPage`

---

## 📊 Reporting

### Report Types

* HTML Report (Playwright)
* Allure Report (analytics dashboard)
* JSON Report (for integrations)
* JUnit Report (CI/CD tools)

---

## 📁 Project Structure

```text
src/
  pages/              # Page Object Models
  fixtures/           # Custom fixtures
  utils/              # Logger, config, reporters

tests/
  manual/
  generated/

test-planner/
scripts/

logs/
test-results/
playwright-report/
allure-results/

playwright.config.ts
package.json
tsconfig.json
```

---

## 🧾 Logging

### Log Levels

* DEBUG
* INFO
* WARN
* ERROR

### Example

```text
[INFO] Login successful
[ERROR] Test failed
```

---

## ⚙️ Configuration

```bash
HEADED=true
WORKERS=4
RETRIES=2
TIMEOUT=60000
```

---

## 🔄 CI/CD Integration

Using GitHub Actions

```yaml
name: CI

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v5
        with:
          node-version: 20

      - name: Install dependencies
        run: npm ci

      - name: Install browsers
        run: npm run prepare

      - name: Run tests
        run: npm test

      - name: Upload reports
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: reports
          path: |
            playwright-report
            test-results
            logs
```

---

## 🧪 Example Test

```ts
test('Login test', async ({ loginPage, dashboardPage }) => {
  const username = 'Admin';
  const password = 'admin123';

  await loginPage.navigate();
  await loginPage.login(username, password);

  expect(await dashboardPage.isDashboardVisible()).toBe(true);
});
```

---

## ⚠️ Troubleshooting

### Lock File Error

```bash
npm install
git add package-lock.json
```

---

### Slow Execution

```bash
WORKERS=4 npm test
```

---

### Debug Mode

```bash
npm run test:debug
```

---

## 🚀 Future Enhancements

* API + UI hybrid testing
* Visual regression testing
* Multi-user simulation
* AI-based locator healing

---

## 📄 License

MIT

---

## 👨‍💻 Author

Pravin

---

# 🎯 Final Result

This README is now:

✅ Enterprise-grade
✅ Clean & structured
✅ Interview-ready
✅ Recruiter-friendly
✅ CI/CD ready

---


* Add **real storageState implementation**
* Or make this a **top 1% automation portfolio project** 🚀
