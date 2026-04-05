import fs from "fs";
import path from "path";

export interface TestScenario {
  id: string;
  name: string;
  status: "passed" | "failed" | "skipped";
  duration: number;
  browser: string;
  error?: string;
  screenshot?: string;
  logs: string[];
  timestamp: string;
  steps: TestStep[];
}

export interface TestStep {
  name: string;
  status: "passed" | "failed" | "skipped";
  duration: number;
  timestamp: string;
}

export interface ReportData {
  title: string;
  generatedAt: string;
  reportContactEmail?: string;
  totalTests: number;
  passed: number;
  failed: number;
  skipped: number;
  duration: number;
  browsers: string[];
  passRate: number;
  scenarios: TestScenario[];
  summary: {
    byBrowser: Record<
      string,
      { passed: number; failed: number; skipped: number }
    >;
    byStatus: Record<string, number>;
  };
}

export class EnhancedReporter {
  private reportDir: string;
  private logsDir: string;
  private reportContactEmail?: string;
  private scenarios: TestScenario[] = [];
  private startTime: number = Date.now();
  private logCache: Map<string, string[]> = new Map();

  constructor(
    reportDir: string = "test-reports",
    logsDir: string = "logs",
    reportContactEmail?: string,
  ) {
    this.reportDir = reportDir;
    this.logsDir = logsDir;
    this.reportContactEmail = reportContactEmail;
    this.ensureDirectories();
  }

  private ensureDirectories(): void {
    if (!fs.existsSync(this.reportDir)) {
      fs.mkdirSync(this.reportDir, { recursive: true });
    }
  }

  addScenario(scenario: TestScenario): void {
    this.scenarios.push(scenario);
  }

  setReportContactEmail(email: string): void {
    this.reportContactEmail = email;
  }

  addLogEntry(scenarioId: string, entry: string): void {
    if (!this.logCache.has(scenarioId)) {
      this.logCache.set(scenarioId, []);
    }
    const logs = this.logCache.get(scenarioId);
    if (logs) {
      logs.push(entry);
    }
  }

  private generateReport(): ReportData {
    const duration = Date.now() - this.startTime;
    const passed = this.scenarios.filter((s) => s.status === "passed").length;
    const failed = this.scenarios.filter((s) => s.status === "failed").length;
    const skipped = this.scenarios.filter((s) => s.status === "skipped").length;
    const browsers = [...new Set(this.scenarios.map((s) => s.browser))];
    const passRate =
      this.scenarios.length > 0 ? (passed / this.scenarios.length) * 100 : 0;

    // Populate logs from cache
    this.scenarios.forEach((scenario) => {
      const logs = this.logCache.get(scenario.id) || [];
      scenario.logs = logs;
    });

    const byBrowser: Record<
      string,
      { passed: number; failed: number; skipped: number }
    > = {};
    browsers.forEach((browser) => {
      const browserScenarios = this.scenarios.filter(
        (s) => s.browser === browser,
      );
      byBrowser[browser] = {
        passed: browserScenarios.filter((s) => s.status === "passed").length,
        failed: browserScenarios.filter((s) => s.status === "failed").length,
        skipped: browserScenarios.filter((s) => s.status === "skipped").length,
      };
    });

    return {
      title: "OrangeHRM Playwright Test Report (Enhanced)",
      generatedAt: new Date().toISOString(),
      reportContactEmail: this.reportContactEmail,
      totalTests: this.scenarios.length,
      passed,
      failed,
      skipped,
      duration,
      browsers,
      passRate,
      scenarios: this.scenarios,
      summary: {
        byBrowser,
        byStatus: {
          passed,
          failed,
          skipped,
        },
      },
    };
  }

  generateEnhancedHtmlReport(): string {
    const report = this.generateReport();
    const passRate = report.passRate.toFixed(2);
    const failRate = (100 - report.passRate).toFixed(2);

    const scenarioRows = report.scenarios
      .map(
        (scenario) => `
      <tr class="scenario-row ${scenario.status}">
        <td class="scenario-name">${scenario.name}</td>
        <td class="scenario-browser">${scenario.browser}</td>
        <td><span class="status-badge ${scenario.status}">${scenario.status.toUpperCase()}</span></td>
        <td class="scenario-duration">${scenario.duration}ms</td>
        <td class="scenario-timestamp">${new Date(scenario.timestamp).toLocaleString()}</td>
        <td class="scenario-actions">
          ${scenario.screenshot ? `<a href="javascript:void(0)" onclick="showScreenshot('${scenario.id}')" class="btn-small">📸</a>` : ""}
          <a href="javascript:void(0)" onclick="showLogs('${scenario.id}')" class="btn-small">📋</a>
          ${scenario.error ? `<a href="javascript:void(0)" onclick="showError('${scenario.id}')" class="btn-small">⚠️</a>` : ""}
        </td>
      </tr>
    `,
      )
      .join("");

    const screenshotModals = report.scenarios
      .filter((s) => s.screenshot)
      .map(
        (scenario) => `
      <div id="screenshot-modal-${scenario.id}" class="modal">
        <div class="modal-content">
          <span class="close" onclick="closeModal('screenshot-modal-${scenario.id}')">&times;</span>
          <h3>${scenario.name} - Screenshot</h3>
          <img src="${scenario.screenshot}" alt="${scenario.name}" style="max-width: 100%; max-height: 600px;">
        </div>
      </div>
    `,
      )
      .join("");

    const logsModals = report.scenarios
      .map(
        (scenario) => `
      <div id="logs-modal-${scenario.id}" class="modal">
        <div class="modal-content logs-modal">
          <span class="close" onclick="closeModal('logs-modal-${scenario.id}')">&times;</span>
          <h3>${scenario.name} - Logs</h3>
          <div class="logs-container">
            <pre>${scenario.logs.join("\n")}</pre>
          </div>
        </div>
      </div>
    `,
      )
      .join("");

    const errorModals = report.scenarios
      .filter((s) => s.error)
      .map(
        (scenario) => `
      <div id="error-modal-${scenario.id}" class="modal">
        <div class="modal-content error-modal">
          <span class="close" onclick="closeModal('error-modal-${scenario.id}')">&times;</span>
          <h3>${scenario.name} - Error</h3>
          <div class="error-container">
            <pre>${scenario.error || "No error details"}</pre>
          </div>
        </div>
      </div>
    `,
      )
      .join("");

    const browserBreakdown = report.browsers
      .map(
        (browser) =>
          `<div class="browser-stat">
            <div class="browser-name">${browser}</div>
            <div class="browser-results">
              <span class="passed">${report.summary.byBrowser[browser]?.passed || 0}✓</span>
              <span class="failed">${report.summary.byBrowser[browser]?.failed || 0}✗</span>
            </div>
          </div>`,
      )
      .join("");

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${report.title}</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.js"></script>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 20px;
    }
    
    .container {
      max-width: 1400px;
      margin: 0 auto;
      background: white;
      border-radius: 12px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      overflow: hidden;
    }
    
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 50px 40px;
      text-align: center;
    }
    
    .header h1 {
      font-size: 2.8em;
      margin-bottom: 10px;
      font-weight: 700;
    }
    
    .header p {
      font-size: 1em;
      opacity: 0.95;
      margin-bottom: 20px;
    }
    
    .header-stats {
      display: flex;
      justify-content: center;
      gap: 40px;
      margin-top: 20px;
      font-size: 1.1em;
    }
    
    .header-stat {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    .header-stat-value {
      font-weight: 700;
      font-size: 1.3em;
    }
    
    .summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      padding: 40px;
      background: #f8f9fa;
      border-bottom: 2px solid #dee2e6;
    }
    
    .summary-card {
      padding: 25px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      text-align: center;
      border-left: 5px solid #667eea;
      transition: transform 0.3s ease;
    }
    
    .summary-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 20px rgba(0,0,0,0.15);
    }
    
    .summary-card h3 {
      color: #495057;
      font-size: 0.85em;
      margin-bottom: 15px;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-weight: 600;
    }
    
    .summary-card .number {
      font-size: 3em;
      font-weight: bold;
      margin-bottom: 10px;
    }
    
    .summary-card.passed { border-left-color: #28a745; }
    .summary-card.passed .number { color: #28a745; }
    
    .summary-card.failed { border-left-color: #dc3545; }
    .summary-card.failed .number { color: #dc3545; }
    
    .summary-card.skipped { border-left-color: #ffc107; }
    .summary-card.skipped .number { color: #ffc107; }
    
    .summary-card.total { border-left-color: #667eea; }
    .summary-card.total .number { color: #667eea; }
    
    .summary-card .metric {
      font-size: 0.9em;
      color: #6c757d;
      margin-top: 8px;
    }
    
    .charts-section {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 30px;
      padding: 40px;
      background: #ffffff;
    }
    
    .chart-wrapper {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    
    .chart-wrapper h3 {
      margin-bottom: 20px;
      color: #333;
      text-align: center;
      font-size: 1.1em;
    }
    
    .browser-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 15px;
      padding: 40px;
      background: #f8f9fa;
    }
    
    .browser-stat {
      background: white;
      padding: 20px;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      text-align: center;
    }
    
    .browser-name {
      font-weight: 600;
      color: #333;
      margin-bottom: 15px;
      font-size: 1.1em;
    }
    
    .browser-results {
      display: flex;
      justify-content: center;
      gap: 20px;
    }
    
    .browser-results span {
      font-size: 1.3em;
      font-weight: 600;
    }
    
    .browser-results .passed { color: #28a745; }
    .browser-results .failed { color: #dc3545; }
    
    .results-section {
      padding: 40px;
    }
    
    .results-section h2 {
      margin-bottom: 25px;
      color: #333;
      border-bottom: 3px solid #667eea;
      padding-bottom: 15px;
      font-size: 1.8em;
    }
    
    .pass-rate-bar {
      display: flex;
      height: 40px;
      background: #e9ecef;
      border-radius: 10px;
      overflow: hidden;
      margin-bottom: 30px;
    }
    
    .pass-rate-bar-fill {
      background: linear-gradient(90deg, #28a745 0%, #20c997 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
    }
    
    .fail-rate-bar-fill {
      background: linear-gradient(90deg, #dc3545 0%, #c82333 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }
    
    th {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 18px 15px;
      text-align: left;
      font-weight: 600;
      font-size: 0.95em;
    }
    
    td {
      padding: 16px 15px;
      border-bottom: 1px solid #dee2e6;
    }
    
    tr:hover {
      background: #f8f9fa;
    }
    
    .scenario-name {
      font-weight: 500;
      color: #333;
    }
    
    .scenario-browser {
      color: #666;
      font-size: 0.9em;
    }
    
    .scenario-duration {
      color: #667eea;
      font-weight: 500;
    }
    
    .scenario-timestamp {
      color: #888;
      font-size: 0.85em;
    }
    
    .scenario-actions {
      display: flex;
      gap: 8px;
    }
    
    .btn-small {
      padding: 6px 12px;
      background: #667eea;
      color: white;
      border-radius: 6px;
      text-decoration: none;
      cursor: pointer;
      font-size: 0.9em;
      transition: background 0.3s;
    }
    
    .btn-small:hover {
      background: #764ba2;
    }
    
    .status-badge {
      display: inline-block;
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 0.85em;
      font-weight: 600;
      text-transform: uppercase;
    }
    
    .status-badge.passed {
      background: #d4edda;
      color: #155724;
    }
    
    .status-badge.failed {
      background: #f8d7da;
      color: #721c24;
    }
    
    .status-badge.skipped {
      background: #fff3cd;
      color: #856404;
    }
    
    .scenario-row.passed {
      background: rgba(40, 167, 69, 0.05);
    }
    
    .scenario-row.failed {
      background: rgba(220, 53, 69, 0.05);
    }
    
    .scenario-row.skipped {
      background: rgba(255, 193, 7, 0.05);
    }
    
    .modal {
      display: none;
      position: fixed;
      z-index: 1000;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.7);
      animation: fadeIn 0.3s ease;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    
    .modal-content {
      background-color: white;
      margin: 5% auto;
      padding: 30px;
      border-radius: 12px;
      width: 90%;
      max-width: 900px;
      max-height: 85vh;
      overflow-y: auto;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      animation: slideIn 0.3s ease;
    }
    
    @keyframes slideIn {
      from {
        transform: translateY(-50px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
    
    .logs-modal {
      max-width: 1000px;
    }
    
    .error-modal {
      max-width: 1000px;
    }
    
    .logs-container,
    .error-container {
      background: #f8f9fa;
      padding: 15px;
      border-radius: 8px;
      overflow-x: auto;
      max-height: 500px;
      overflow-y: auto;
    }
    
    .logs-container pre,
    .error-container pre {
      font-family: 'Courier New', monospace;
      font-size: 0.85em;
      line-height: 1.6;
      color: #333;
    }
    
    .close {
      color: #aaa;
      float: right;
      font-size: 28px;
      font-weight: bold;
      cursor: pointer;
    }
    
    .close:hover {
      color: #000;
    }
    
    .footer {
      background: #f8f9fa;
      padding: 30px 40px;
      text-align: center;
      color: #6c757d;
      font-size: 0.9em;
      border-top: 2px solid #dee2e6;
    }
    
    .footer p {
      margin: 5px 0;
    }
    
    @media (max-width: 768px) {
      .header h1 { font-size: 1.8em; }
      .header-stats { flex-direction: column; gap: 15px; }
      .summary { grid-template-columns: 1fr; }
      .charts-section { grid-template-columns: 1fr; }
      .summary-card .number { font-size: 2em; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🧪 ${report.title}</h1>
      <p>Generated on ${new Date(report.generatedAt).toLocaleString()}</p>
      ${report.reportContactEmail ? `<p>Report contact: ${report.reportContactEmail}</p>` : ""}
      <div class="header-stats">
        <div class="header-stat">
          <span>Total Tests:</span>
          <span class="header-stat-value">${report.totalTests}</span>
        </div>
        <div class="header-stat">
          <span>Duration:</span>
          <span class="header-stat-value">${(report.duration / 1000).toFixed(2)}s</span>
        </div>
        <div class="header-stat">
          <span>Pass Rate:</span>
          <span class="header-stat-value">${passRate}%</span>
        </div>
      </div>
    </div>
    
    <div class="summary">
      <div class="summary-card total">
        <h3>Total Tests</h3>
        <div class="number">${report.totalTests}</div>
        <div class="metric">${(report.duration / 1000).toFixed(2)}s execution</div>
      </div>
      <div class="summary-card passed">
        <h3>Passed</h3>
        <div class="number">${report.passed}</div>
        <div class="metric">${((report.passed / report.totalTests) * 100).toFixed(1)}%</div>
      </div>
      <div class="summary-card failed">
        <h3>Failed</h3>
        <div class="number">${report.failed}</div>
        <div class="metric">${report.failed > 0 ? "⚠️ Review" : "✓ None"}</div>
      </div>
      <div class="summary-card skipped">
        <h3>Skipped</h3>
        <div class="number">${report.skipped}</div>
        <div class="metric">${report.skipped > 0 ? "○ Inactive" : "✓ None"}</div>
      </div>
    </div>
    
    <div class="pass-rate-bar">
      <div class="pass-rate-bar-fill" style="width: ${passRate}%">
        <span>${passRate}% Passed</span>
      </div>
      <div class="fail-rate-bar-fill" style="width: ${failRate}%">
        <span>${failRate}% Failed</span>
      </div>
    </div>
    
    <div class="charts-section">
      <div class="chart-wrapper">
        <h3>Test Results Distribution</h3>
        <canvas id="resultChart"></canvas>
      </div>
      <div class="chart-wrapper">
        <h3>Results by Browser</h3>
        <canvas id="browserChart"></canvas>
      </div>
      <div class="chart-wrapper">
        <h3>Test Duration Analysis</h3>
        <canvas id="durationChart"></canvas>
      </div>
    </div>
    
    <div class="browser-stats">
      ${browserBreakdown}
    </div>
    
    <div class="results-section">
      <h2>📋 Detailed Test Results</h2>
      <table>
        <thead>
          <tr>
            <th>Test Name</th>
            <th>Browser</th>
            <th>Status</th>
            <th>Duration</th>
            <th>Timestamp</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${scenarioRows}
        </tbody>
      </table>
    </div>
    
    <div class="footer">
      <p>🎯 OrangeHRM Playwright Test Suite | Browsers: ${report.browsers.join(", ")}</p>
      <p>📊 Report includes screenshots, logs, and detailed execution metrics</p>
    </div>
  </div>
  
  ${screenshotModals}
  ${logsModals}
  ${errorModals}
  
  <script>
    function showScreenshot(id) {
      document.getElementById('screenshot-modal-' + id).style.display = 'block';
    }
    
    function showLogs(id) {
      document.getElementById('logs-modal-' + id).style.display = 'block';
    }
    
    function showError(id) {
      document.getElementById('error-modal-' + id).style.display = 'block';
    }
    
    function closeModal(id) {
      document.getElementById(id).style.display = 'none';
    }
    
    window.onclick = function(event) {
      if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
      }
    }
    
    // Charts - Results Distribution
    const resultCtx = document.getElementById('resultChart');
    if (resultCtx) {
      new Chart(resultCtx, {
        type: 'doughnut',
        data: {
          labels: ['Passed', 'Failed', 'Skipped'],
          datasets: [{
            data: [${report.passed}, ${report.failed}, ${report.skipped}],
            backgroundColor: ['#28a745', '#dc3545', '#ffc107'],
            borderColor: ['#155724', '#721c24', '#856404'],
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: { position: 'bottom' }
          }
        }
      });
    }
    
    // Charts - Browser Comparison
    const browserCtx = document.getElementById('browserChart');
    if (browserCtx) {
      const browserLabels = ${JSON.stringify(report.browsers)};
      const browserPassed = browserLabels.map(b => ${JSON.stringify(
        report.summary.byBrowser,
      )}[b]?.passed || 0);
      const browserFailed = browserLabels.map(b => ${JSON.stringify(
        report.summary.byBrowser,
      )}[b]?.failed || 0);
      
      new Chart(browserCtx, {
        type: 'bar',
        data: {
          labels: browserLabels,
          datasets: [
            {
              label: 'Passed',
              data: browserPassed,
              backgroundColor: '#28a745',
              borderColor: '#155724',
              borderWidth: 1
            },
            {
              label: 'Failed',
              data: browserFailed,
              backgroundColor: '#dc3545',
              borderColor: '#721c24',
              borderWidth: 1
            }
          ]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: { position: 'bottom' }
          },
          scales: {
            x: { stacked: true },
            y: { stacked: true }
          }
        }
      });
    }
    
    // Charts - Duration Analysis
    const durationCtx = document.getElementById('durationChart');
    if (durationCtx) {
      const scenarios = ${JSON.stringify(
        report.scenarios.slice(0, 10).map((s) => ({
          name: s.name.substring(0, 20),
          duration: s.duration,
        })),
      )};
      
      new Chart(durationCtx, {
        type: 'bar',
        data: {
          labels: scenarios.map(s => s.name),
          datasets: [{
            label: 'Duration (ms)',
            data: scenarios.map(s => s.duration),
            backgroundColor: '#667eea',
            borderColor: '#764ba2',
            borderWidth: 1
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: { display: true, position: 'bottom' }
          }
        }
      });
    }
  </script>
</body>
</html>
    `;

    return html;
  }

  generateJsonReport(): string {
    const report = this.generateReport();
    return JSON.stringify(report, null, 2);
  }

  saveReports(baseName: string = "enhanced-test-report"): void {
    const htmlContent = this.generateEnhancedHtmlReport();
    const jsonContent = this.generateJsonReport();

    const htmlPath = path.join(this.reportDir, `${baseName}.html`);
    const jsonPath = path.join(this.reportDir, `${baseName}.json`);

    fs.writeFileSync(htmlPath, htmlContent, { encoding: "utf-8" });
    fs.writeFileSync(jsonPath, jsonContent, { encoding: "utf-8" });

    console.log(`\n📊 Enhanced Test Report generated:`);
    console.log(`   🌐 HTML: file://${path.resolve(htmlPath)}`);
    console.log(`   📋 JSON: ${jsonPath}`);
  }
}
