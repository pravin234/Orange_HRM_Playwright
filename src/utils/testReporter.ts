import fs from "fs";
import path from "path";

export interface TestResult {
  name: string;
  status: "passed" | "failed" | "skipped";
  duration: number;
  browser: string;
  error?: string;
  timestamp: string;
}

export interface ReportData {
  title: string;
  generatedAt: string;
  totalTests: number;
  passed: number;
  failed: number;
  skipped: number;
  duration: number;
  browsers: string[];
  results: TestResult[];
}

export class TestReporter {
  private reportDir: string;
  private results: TestResult[] = [];
  private startTime: number = Date.now();

  constructor(reportDir: string = "test-reports") {
    this.reportDir = reportDir;
    this.ensureReportDir();
  }

  private ensureReportDir(): void {
    if (!fs.existsSync(this.reportDir)) {
      fs.mkdirSync(this.reportDir, { recursive: true });
    }
  }

  addResult(result: TestResult): void {
    this.results.push(result);
  }

  private generateReport(): ReportData {
    const duration = Date.now() - this.startTime;
    const passed = this.results.filter((r) => r.status === "passed").length;
    const failed = this.results.filter((r) => r.status === "failed").length;
    const skipped = this.results.filter((r) => r.status === "skipped").length;
    const browsers = [...new Set(this.results.map((r) => r.browser))];

    return {
      title: "OrangeHRM Playwright Test Report",
      generatedAt: new Date().toISOString(),
      totalTests: this.results.length,
      passed,
      failed,
      skipped,
      duration,
      browsers,
      results: this.results,
    };
  }

  generateHtmlReport(): string {
    const report = this.generateReport();
    const passRate =
      report.totalTests > 0
        ? ((report.passed / report.totalTests) * 100).toFixed(2)
        : 0;

    const resultRows = report.results
      .map(
        (result) => `
      <tr class="result-row ${result.status}">
        <td>${result.name}</td>
        <td>${result.browser}</td>
        <td><span class="status-badge ${result.status}">${result.status.toUpperCase()}</span></td>
        <td>${result.duration}ms</td>
        <td>${result.timestamp}</td>
      </tr>
    `,
      )
      .join("");

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${report.title}</title>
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
      max-width: 1200px;
      margin: 0 auto;
      background: white;
      border-radius: 10px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.3);
      overflow: hidden;
    }
    
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 40px;
      text-align: center;
    }
    
    .header h1 {
      font-size: 2.5em;
      margin-bottom: 10px;
    }
    
    .header p {
      font-size: 0.95em;
      opacity: 0.9;
    }
    
    .summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      padding: 40px;
      background: #f8f9fa;
      border-bottom: 1px solid #dee2e6;
    }
    
    .summary-card {
      text-align: center;
      padding: 20px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    
    .summary-card h3 {
      color: #495057;
      font-size: 0.9em;
      margin-bottom: 10px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    
    .summary-card .number {
      font-size: 2em;
      font-weight: bold;
      margin-bottom: 5px;
    }
    
    .summary-card.passed .number { color: #28a745; }
    .summary-card.failed .number { color: #dc3545; }
    .summary-card.skipped .number { color: #ffc107; }
    .summary-card.total .number { color: #667eea; }
    
    .summary-card .metric {
      font-size: 0.85em;
      color: #6c757d;
    }
    
    .results-section {
      padding: 40px;
    }
    
    .results-section h2 {
      margin-bottom: 20px;
      color: #333;
      border-bottom: 2px solid #667eea;
      padding-bottom: 10px;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
    }
    
    th {
      background: #f8f9fa;
      padding: 15px;
      text-align: left;
      font-weight: 600;
      color: #495057;
      border-bottom: 2px solid #dee2e6;
    }
    
    td {
      padding: 12px 15px;
      border-bottom: 1px solid #dee2e6;
    }
    
    .result-row.passed td:nth-child(3) {
      color: #28a745;
    }
    
    .result-row.failed td:nth-child(3) {
      color: #dc3545;
    }
    
    .result-row.skipped td:nth-child(3) {
      color: #ffc107;
    }
    
    .status-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.85em;
      font-weight: 600;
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
    
    .footer {
      background: #f8f9fa;
      padding: 20px 40px;
      text-align: center;
      color: #6c757d;
      font-size: 0.9em;
      border-top: 1px solid #dee2e6;
    }
    
    .pass-rate {
      display: inline-block;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 10px 20px;
      border-radius: 20px;
      margin-bottom: 20px;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${report.title}</h1>
      <p>Generated on ${new Date(report.generatedAt).toLocaleString()}</p>
    </div>
    
    <div class="summary">
      <div class="summary-card total">
        <h3>Total Tests</h3>
        <div class="number">${report.totalTests}</div>
        <div class="metric">Execution Time: ${(report.duration / 1000).toFixed(2)}s</div>
      </div>
      <div class="summary-card passed">
        <h3>Passed</h3>
        <div class="number">${report.passed}</div>
        <div class="metric">✓ Success</div>
      </div>
      <div class="summary-card failed">
        <h3>Failed</h3>
        <div class="number">${report.failed}</div>
        <div class="metric">✗ Issues</div>
      </div>
      <div class="summary-card skipped">
        <h3>Skipped</h3>
        <div class="number">${report.skipped}</div>
        <div class="metric">⊘ Inactive</div>
      </div>
    </div>
    
    <div class="results-section">
      <div class="pass-rate">Pass Rate: ${passRate}%</div>
      <h2>Test Results</h2>
      <table>
        <thead>
          <tr>
            <th>Test Name</th>
            <th>Browser</th>
            <th>Status</th>
            <th>Duration</th>
            <th>Timestamp</th>
          </tr>
        </thead>
        <tbody>
          ${resultRows}
        </tbody>
      </table>
    </div>
    
    <div class="footer">
      <p>OrangeHRM Playwright Test Suite | Browsers: ${report.browsers.join(", ")}</p>
    </div>
  </div>
</body>
</html>
    `;

    return html;
  }

  generateJsonReport(): string {
    const report = this.generateReport();
    return JSON.stringify(report, null, 2);
  }

  saveReports(baseName: string = "test-report"): void {
    const htmlContent = this.generateHtmlReport();
    const jsonContent = this.generateJsonReport();

    const htmlPath = path.join(this.reportDir, `${baseName}.html`);
    const jsonPath = path.join(this.reportDir, `${baseName}.json`);

    fs.writeFileSync(htmlPath, htmlContent, { encoding: "utf-8" });
    fs.writeFileSync(jsonPath, jsonContent, { encoding: "utf-8" });

    console.log(`\n📊 Test Report generated:`);
    console.log(`   📄 HTML: ${htmlPath}`);
    console.log(`   📋 JSON: ${jsonPath}`);
  }
}
