# OrangeHRM Playwright Demo

Enterprise-grade test automation project for OrangeHRM using Playwright with professional Page Object Model (POM) architecture, comprehensive logging, dynamic report generation, and optimized parallel browser testing.

## ✨ Features

- **Page Object Model (POM)** - Clean, maintainable test structure with reusable page classes
- **Parallel Browser Testing** - Optimized execution across Chromium and Firefox simultaneously
- **Comprehensive Logging** - Structured logging with context tracking and file persistence
- **Dynamic Report Generation** - Beautiful HTML and JSON test reports with detailed metrics
- **Test Fixtures** - Custom Playwright fixtures for clean dependency injection
- **Locator Healing** - Robust selector handling with fallback chains
- **Planner-Driven Generation** - Build tests from declarative JSON specifications
- **AAA Pattern** - Arrange-Act-Assert structure in all tests
- **ECMAScript Modules** - Modern TypeScript with ESM support
- **Configuration Management** - Environment-based configuration with sensible defaults

## Quick Start

1. Install dependencies:

```bash
npm install
npm run prepare
```

2. Run tests:

```bash
npm test
```

3. View results:

```bash
npm run test:report
```

## Available Scripts

### Core Commands

- `npm test` - Run all tests with parallel execution
- `npm run prepare` - Install Playwright browsers
- `npm run generate` - Generate tests from planner JSON
- `npm run build` - Compile TypeScript

### Testing Modes

- `npm run test:headed` - Run tests in headed mode (browser visible)
- `npm run test:debug` - Run tests with debugger attached
- `npm run test:ui` - Interactive Playwright Test UI
- `npm run test:chromium-only` - Run only Chromium tests
- `npm run test:firefox-only` - Run only Firefox tests
- `npm run test:parallel` - Run with 4 parallel workers (custom concurrency)
- `npm run test:slow` - Run with 1000ms delay per action (headed mode)

### Reporting & Logging

- `npm run test:report` - Open Playwright HTML test report (traditional Playwright report)
- `npm run test:report:allure` - Generate and open **Allure Report** with advanced analytics
- `npm run report:clean` - Clean all generated reports and logs
- `npm test` - Run tests and auto-generate reports (Enhanced HTML, Allure, JSON, JUnit)
- `npm run logs` - View last 100 lines of test logs
- `npm run logs:open` - Open logs directory in Explorer
- `npm run mcp` - Generate tests + run all (MCP workflow)
- `npm run mcp:parallel` - Generate tests + run with 4 workers

## Parallel Testing Configuration

The project is optimized for parallel execution across multiple browsers:

```javascript
// Uses 50% of available CPU cores by default
// Configurable via environment: WORKERS=4 npm test

// Parallel Execution Benefits:
// - Faster test suite execution
// - Better resource utilization
// - Isolated test contexts per worker
// - Failure isolation (one worker's failure doesn't affect others)
```

### Control Parallel Execution

```bash
# Use 4 workers
WORKERS=4 npm test

# Use 2 workers
WORKERS=2 npm test

# Disable parallelization (sequential)
WORKERS=1 npm test

# Default: 50% of CPU cores
npm test
```

### Environment File Support

This project supports `.env`-style configuration for URL and test data.
Copy `.env.example` to `.env` and update values for your environment:

```bash
copy .env.example .env
```

Supported variables:

- `BASE_URL` - application URL used by page objects and config
- `ORANGEHRM_USERNAME` / `ORANGEHRM_PASSWORD` - login credentials
- `ORANGEHRM_INVALID_USERNAME` / `ORANGEHRM_INVALID_PASSWORD` - negative test credentials
- `ORANGEHRM_PERSONAL_DETAILS_HEADING` - expected page heading for assertions

### Supported Browsers

This framework is configured to run tests in parallel on **Chromium** and **Firefox** by default. Playwright also supports **WebKit** for Safari-like coverage. Internet Explorer is not supported natively by Playwright, so if IE-specific validation is required you should use:

- Microsoft Edge IE Mode (for compatibility testing) or
- a Selenium/WebDriver-based solution for real IE browser automation.

## Logging Framework

Comprehensive logging captures test execution details:

### Log Levels

- `DEBUG` - Detailed diagnostic information (selectors, waits)
- `INFO` - General information (navigation, actions)
- `WARN` - Warning messages (assertions, timeouts)
- `ERROR` - Error messages with stack traces

### Log Files

Logs are automatically saved to `logs/` directory:

```
logs/
  test-2024-04-05-T10-30-45.log  # Structured log file
  test-2024-04-05-T10-31-12.log  # New log for each test run
  ...
```

### Example Log Output

```
[2024-04-05T10:30:45.123Z] INFO [LoginPage]: Login attempt with username: Admin
[2024-04-05T10:30:45.456Z] DEBUG [LoginPage]: Using selector: input[name='username']
[2024-04-05T10:30:45.789Z] INFO [LoginPage]: Filling username: Admin
[2024-04-05T10:30:46.012Z] INFO [LoginPage]: Login successful
```

## Dynamic Report Generation

The test suite generates comprehensive reports in **4 different formats** with advanced analytics and visualizations:

### 📊 Enhanced HTML Report

Beautiful, interactive HTML report with Chart.js visualizations and live metrics:

**Features:**

- ✅ **Test Summary** - Total, passed, failed, skipped with visual percentage bar
- ✅ **Interactive Charts**:
  - **Status Distribution** - Doughnut chart showing passed vs failed test breakdown
  - **Browser Comparison** - Stacked bar chart comparing test results across Chromium & Firefox
  - **Duration Analysis** - Horizontal bar chart showing slowest tests by execution time
- ✅ **Pass Rate Visualization** - Animated percentage bar with color gradient
- ✅ **Browser Breakdown** - Statistics per browser (Chromium, Firefox)
- ✅ **Interactive Modals**:
  - Screenshot viewer for failed tests
  - Structured logs with timestamps and levels
  - Error stack traces and messages
- ✅ **Detailed Scenario Table** - Status badges, duration, timestamp for each test
- ✅ **Responsive Design** - Mobile-friendly with hover effects and animations

**Access:**

```bash
npm run test:report
# Opens: playwright-report/index.html
```

### Report Metadata & Email Format

The enhanced HTML report automatically includes a dynamic date/time stamp for every generated run. You can also add an optional contact email to the report header to indicate who owns the test report or who to contact for failures.

Example custom usage:

```typescript
import { EnhancedReporter } from "./src/utils/index.js";

const reporter = new EnhancedReporter("test-reports", "logs");
reporter.setReportContactEmail("qa@example.com");
```

The generated report will display both:

- the exact run timestamp
- the reporting contact email address

### 🔷 Allure Report

Professional test report with advanced features for CI/CD systems:

**Features:**

- ✅ **Allure Dashboard** - Executive summary with pass rate and trend analysis
- ✅ **Categories** - Automatic grouping of failures, skipped, and flaky tests
- ✅ **Test Results Details** - Full test history with status, duration, and stack traces
- ✅ **Attachments** - Screenshots and logs automatically captured and linked
- ✅ **Test Steps** - Hierarchical breakdown of test execution steps
- ✅ **Labels & Filters** - Browser, severity, and framework tags for filtering
- ✅ **Timeline View** - Chronological test execution visualization
- ✅ **History & Trends** - Track test reliability over multiple runs
- ✅ **Flakiness Detection** - Identify unreliable tests automatically

**Access:**

```bash
npm test                           # Generate allure-results/
npm run test:report:allure         # Generate & open Allure report in browser
# Opens: allure-results/report.html (via allure-commandline)
```

### 📄 JSON Report

Structured JSON output for programmatic analysis and CI/CD integration:

```json
{
  "title": "OrangeHRM Playwright Test Report",
  "generatedAt": "2024-04-05T10:35:20.123Z",
  "totalTests": 8,
  "passed": 7,
  "failed": 1,
  "skipped": 0,
  "duration": 65432,
  "passRate": 87.5,
  "browsers": ["chromium", "firefox"],
  "results": [
    {
      "name": "Login with default credentials",
      "status": "passed",
      "duration": 8234,
      "browser": "chromium",
      "timestamp": "2024-04-05T10:30:45.123Z",
      "steps": [
        {
          "title": "Navigate to login page",
          "duration": 2000,
          "status": "passed"
        }
      ]
    }
  ]
}
```

**Access:**

```
test-results/results.json
```

### 🛠️ JUnit Report

Standard JUnit XML format for integration with CI/CD systems (Jenkins, GitHub Actions):

```xml
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite name="OrangeHRM Tests" tests="8" failures="1" skipped="0" time="65.432">
    <testcase name="Login with default credentials" classname="LoginTests" time="8.234">
      <passed/>
    </testcase>
  </testsuite>
</testsuites>
```

**Access:**

```
test-results/junit.xml
```

### Generate Custom Reports Programmatically

```typescript
import { EnhancedReporter, AllureReporter } from "./src/utils/index.js";

// Enhanced HTML Report
const htmlReporter = new EnhancedReporter();
htmlReporter.addScenario({
  name: "My Test Scenario",
  status: "passed",
  duration: 1000,
  browser: "chromium",
  startTime: Date.now(),
});
htmlReporter.generateEnhancedHtmlReport();

// Allure Report
const allureReporter = new AllureReporter();
allureReporter.addTestResult({
  uuid: "test-uuid",
  name: "My Test",
  status: "passed",
  statusDetails: { known: false, muted: false, flaky: false },
  stage: "finished",
  steps: [
    {
      name: "Test step 1",
      status: "passed",
      start: Date.now(),
      stop: Date.now() + 1000,
    },
  ],
});
allureReporter.saveReports("allure-results");
```

## Reporting Architecture

### Report Generation Flow

1. **Test Execution** - Playwright runs all tests with configured reporters
2. **Metadata Collection** - Each reporter captures test results, logs, screenshots, and stack traces
3. **Report Generation** - Reporters transform collected data into their native formats:
   - **EnhancedReporter** → Enhanced HTML with Chart.js visualizations
   - **AllureReporter** → Allure-compatible JSON with categories and trend data
   - **Playwright Reporter** → Playwright HTML report
   - **JUnit Reporter** → JUnit XML for CI/CD systems

### Report Outputs

After `npm test`, the following reports are generated:

| Report Type           | Location                            | Format                       | Best For                                                |
| --------------------- | ----------------------------------- | ---------------------------- | ------------------------------------------------------- |
| **Enhanced HTML**     | `playwright-report/index.html`      | Interactive HTML with charts | Quick visual summary, team reviews                      |
| **Allure Report**     | `allure-results/report.html`        | Allure Dashboard UI          | Historical trends, CI/CD integration, detailed analysis |
| **JSON Report**       | `test-results/results.json`         | Structured JSON              | Programmatic analysis, custom dashboards                |
| **JUnit Report**      | `test-results/junit.xml`            | XML format                   | Jenkins, GitHub Actions, CI/CD systems                  |
| **Playwright Report** | `playwright-report/index.html`      | Playwright UI                | Debugging, trace viewing, detailed steps                |
| **Test Logs**         | `logs/test-YYYY-MM-DDTHH-MM-SS.log` | Structured text              | Troubleshooting, audit trails                           |

### Chart.js Visualizations in Enhanced Report

The Enhanced HTML Report includes **3 interactive charts**:

1. **Status Distribution (Doughnut Chart)**

   - Shows ratio of passed vs failed tests
   - Color-coded: Green (passed), Red (failed), Gray (skipped)
   - Hover for exact counts

2. **Browser Comparison (Stacked Bar Chart)**

   - Compares test results across Chromium and Firefox
   - Shows passed/failed breakdown per browser
   - Identifies browser-specific failures

3. **Duration Analysis (Horizontal Bar Chart)**
   - Lists slowest tests by execution time
   - Identifies performance bottlenecks
   - Helps optimize test suite

## Project Structure

```
src/
  pages/
    BasePage.ts                 - Base page object class with logging
    LoginPage.ts                - Login page object with integrated logs
    DashboardPage.ts            - Dashboard page with navigation logging
    PersonalDetailsPage.ts       - Personal details page object
    index.ts                    - Page object exports
  fixtures/
    pageFixtures.ts             - Playwright test fixtures
  utils/
    logger.ts                   - Structured logging system (DEBUG/INFO/WARN/ERROR)
    testReporter.ts             - Legacy test reporter
    enhancedReporter.ts         - Advanced HTML report with Chart.js visualizations
    allureReporter.ts           - Allure-compatible JSON report generator
    config.ts                   - Configuration management
    index.ts                    - Utility exports
tests/
  *.spec.ts                     - Test files using POM architecture
playwright.config.ts            - Playwright configuration (parallel, reporters, browsers)
package.json                    - Dependencies and npm scripts
tsconfig.json                   - TypeScript configuration (ESM, NodeNext)
README.md                       - This file
logs/                          - Generated test logs (auto-created)
  test-YYYY-MM-DDTHH-MM-SS.log - Structured log files
test-results/                  - Generated test results
  results.json                 - JSON test results
  junit.xml                    - JUnit format results
playwright-report/             - Playwright HTML report
  index.html                   - Interactive test report
allure-results/                - Allure report data
  report.html                  - Allure dashboard (generated by allure-commandline)
```

healer.ts - Locator healing utility

tests/
manual/
orangehrm-demo.spec.ts - Hand-written POM tests
generated/
orangehrm-generated.spec.ts - Auto-generated tests from planner

test-planner/
orangehrm-plan.json - JSON test specifications

scripts/
generate-tests.js - Planner-to-test code generator

logs/ - Test execution logs (auto-created)
test-results/ - Test artifacts and reports
playwright-report/ - HTML test report

playwright.config.ts - Playwright configuration
tsconfig.json - TypeScript configuration
package.json - Dependencies and scripts
README.md - This file

````

## Configuration Management

### Environment Variables

```bash
# Testing
HEADED=true              # Run in headed mode
SLOW_MO=1000            # Delay actions by N ms
WORKERS=4               # Parallel workers
RETRIES=2               # Retry failed tests
TIMEOUT=60000           # Test timeout in ms

# Example
HEADED=true WORKERS=2 npm test
````

### Configuration Class

Access configuration programmatically:

```typescript
import { Config } from "./src/utils/config.js";

const config = Config.getInstance();
const testConfig = config.get();
config.set("headless", false);
config.merge({ retries: 2, timeout: 60000 });
```

## Page Object Model Architecture

### Base Page Class

All page objects inherit from `BasePage` with built-in logging:

```typescript
export abstract class BasePage {
  readonly page: Page;
  readonly baseURL: string;
  protected pageName: string;

  async goto(path: string): Promise<void>;
  protected heal(selectorPaths: string[]): Locator;
  async waitForNavigation(): Promise<void>;
}
```

### Example Page Object

```typescript
export class LoginPage extends BasePage {
  protected pageName = "LoginPage";

  async login(username: string, password: string): Promise<void> {
    logger.info(`Login attempt with username: ${username}`, this.pageName);
    await this.fillUsername(username);
    await this.fillPassword(password);
    await this.clickLoginButton();
    logger.info("Login successful", this.pageName);
  }
}
```

### Using in Tests

```typescript
import { test, expect } from "../../src/fixtures/pageFixtures.js";

test("Login and verify dashboard", async ({ loginPage, dashboardPage }) => {
  // Arrange
  const username = "Admin";
  const password = "admin123";

  // Act
  await loginPage.navigate();
  await loginPage.login(username, password);

  // Assert
  expect(await dashboardPage.isDashboardVisible()).toBe(true);
});
```

## Logging in Tests

Logging is integrated throughout the framework:

```typescript
import { logger } from "./src/utils/logger.js";

// In page objects (automatic context)
logger.info("Action performed", "PageName");

// In test files
logger.info("Test started", "LoginTest");
logger.debug("Checking element", "LoginTest", { selector: ".button" });
logger.error("Test failed", "LoginTest", error);
```

## Best Practices

1. **Page Object Encapsulation**

   - Hide implementation details (selectors)
   - Expose high-level business methods
   - Use consistent naming conventions

2. **Logging Strategy**

   - Log at page boundaries (navigation, major actions)
   - Include context in all logs
   - Leverage automatic context from page object `pageName`

3. **Test Structure (AAA Pattern)**

   ```typescript
   // Arrange - Set up test data
   const username = "Admin";

   // Act - Perform actions
   await loginPage.login(username, password);

   // Assert - Verify results
   expect(await dashboardPage.isDashboardVisible()).toBe(true);
   ```

4. **Parallel Execution**

   - Use fixtures for proper test isolation
   - Avoid shared state between tests
   - Configure workers based on machine resources

5. **Report Generation**
   - Review HTML reports for visual overview
   - Use JSON reports for CI/CD integration
   - Monitor logs for debugging failed tests

## Troubleshooting

### Report Issues

#### Allure Report Not Generating

```bash
# Check if allure-commandline is installed
npm list allure-commandline

# Reinstall if needed
npm install allure-commandline --save-dev

# Clean and regenerate
npm run report:clean
npm test
npm run test:report:allure
```

#### Enhanced HTML Report Not Showing Charts

```bash
# Ensure test ran successfully
npm test

# Check if report file exists
ls playwright-report/index.html

# Clear browser cache and reload
```

#### Missing Screenshots/Logs in Reports

- Ensure tests run to completion (don't interrupt with Ctrl+C)
- Check `logs/` directory exists and contains recent logs
- Verify `test-results/` contains results.json

#### JSON Report Fields Empty

- Run tests with `npm test` (not individual test)
- Wait for all reporters to complete (don't interrupt)
- Check `test-results/results.json` for complete data

### Tests Timing Out

```bash
# Increase timeout
TIMEOUT=60000 npm test

# Run in headed mode for debugging
HEADED=true npm test
```

### Slow Test Execution

```bash
# Increase parallel workers
WORKERS=4 npm test

# Or check system resources
npm run test:parallel
```

### Flaky Tests

```bash
# Increase retries
RETRIES=3 npm test

# Run specific test
npx playwright test LoginPage --grep "Login"
```

### View Detailed Logs

```bash
npm run logs
npm run logs:open
```

## CI/CD Integration

Example GitHub Actions workflow:

```yaml
- name: Run tests
  env:
    WORKERS: 4
    CI: true
  run: npm test

- name: Upload reports
  if: always()
  uses: actions/upload-artifact@v3
  with:
    name: test-reports
    path: |
      playwright-report/
      test-results/
      logs/
```

## Development Workflow

1. **Create new page object**

   ```typescript
   // src/pages/MyPage.ts
   export class MyPage extends BasePage {
     protected pageName = "MyPage";
     // ...
   }
   ```

2. **Add fixture**

   ```typescript
   // src/fixtures/pageFixtures.ts
   myPage: async ({ page }, use) => {
     const myPage = new MyPage(page);
     await use(myPage);
   },
   ```

3. **Write test**

   ```typescript
   test("My test", async ({ myPage }) => {
     await myPage.someAction();
   });
   ```

4. **Run and verify**
   ```bash
   npm test
   npm run test:report
   ```

## Report Analysis Guide

### Using Enhanced HTML Report

1. **Open Report:**

   ```bash
   npm run test:report
   ```

2. **Analyze Charts:**

   - **Status Distribution**: Look for high failure rates (red sections)
   - **Browser Comparison**: Identify browser-specific issues
   - **Duration Analysis**: Find bottleneck tests to optimize

3. **Investigate Failures:**

   - Click on failed test in the table
   - View screenshot modal to see exact state
   - Check error details in the error modal
   - Review step logs with DEBUG level information

4. **Share Results:**
   - Screenshots and charts are great for team communication
   - JSON report can be programmatically parsed for metrics
   - Pass rate percentage helps track improvement over time

### Using Allure Report for CI/CD

1. **Generate Report:**

   ```bash
   npm test
   npm run test:report:allure
   ```

2. **View Trends:**

   - Dashboard shows historical pass rates
   - Automatically detects flaky tests
   - Tracks test result categories (failures, skipped, flaky)

3. **Investigate Test Failures:**

   - View full test history with all runs
   - See detailed stack traces and error messages
   - Check attached screenshots and logs
   - Review test steps and their durations

4. **Use Labels for Filtering:**
   - By browser (Chromium, Firefox)
   - By severity (Critical, Normal, Minor)
   - By framework
   - By language

### Integrating with CI/CD

**GitHub Actions Example:**

This project includes a CI workflow at `.github/workflows/ci.yml` that:

- checks out the repository
- installs dependencies
- installs Playwright browsers
- builds TypeScript
- runs tests
- uploads reports and logs as artifacts

```yaml
name: CI

on:
  push:
    branches:
      - main
  pull_request:
    branches:
      - main

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v5
        with:
          node-version: 20
      - uses: actions/cache@v4
        with:
          path: ~/.npm
          key: ${{ runner.os }}-node-${{ hashFiles('**/package-lock.json') }}
          restore-keys: |
            ${{ runner.os }}-node-
      - name: Install dependencies
        run: npm install
      - name: Install Playwright browsers
        run: npm run prepare
      - name: Build TypeScript
        run: npm run build
      - name: Run tests
        run: npm test
      - name: Upload report artifacts
        uses: actions/upload-artifact@v4
        with:
          name: test-reports
          path: |
            playwright-report
            test-results
            allure-results
            logs
```

Use `npm run ci` locally or in another CI environment to match the GitHub Actions setup.

## Storage State, Browser Context, Page Context, and Fixtures

### When to use storage state

Use storage state when you need to persist browser session data between test runs or when you want to reuse a logged-in session across multiple tests without repeating the sign-in flow.

Recommended scenarios:

- save a pre-authenticated session once and reuse it for later tests
- avoid running login steps in every test case
- share cookies, local storage, and session storage across worker processes

Example pattern:

- run a setup step that logs into the app
- save `storageState` to a file
- load that file in later tests to start from a pre-authenticated state

### What is a browser context?

A browser context is an isolated browser profile inside a single browser instance.
Each context has its own:

- cookies
- local storage
- session storage
- cache
- permissions

Use browser contexts for parallel, isolated test sessions without launching a full new browser process for each test.

### What is a page context?

A page represents a single tab or window inside a browser context.
It is the unit you interact with when you navigate, click, type, or capture screenshots.

In Playwright:

- one browser can host many contexts
- one context can host many pages
- each page inherits the isolation of its context

### What are fixtures?

Fixtures are reusable setup objects provided by Playwright for each test run.
They simplify test setup/teardown and let you share common resources like browser contexts, pages, or page objects.

Common fixtures in this project include:

- `page` - the browser tab used by the test
- `context` - the browser context that isolates storage and cookies
- `loginPage`, `dashboardPage`, `personalDetailsPage` - page object fixtures for POM reuse

Fixtures help keep tests clean, isolated, and easy to maintain.

## Performance Tips

- Use 50% CPU cores for optimal balance (default)
- Enable headless mode for CI environments
- Run parallel tests locally while developing
- Monitor logs for performance bottlenecks
- Use selectors that are stable and specific

## Contributing

1. Follow the POM pattern for page objects
2. Add logging to high-level actions
3. Structure tests with AAA pattern
4. Update README for new features
5. Ensure all tests pass: `npm test`

## License

MIT
#   O r a n g e _ H R M _ P l a y w r i g h t  
 