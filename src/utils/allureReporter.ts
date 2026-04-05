import fs from "fs";
import path from "path";
import crypto from "crypto";

/**
 * Allure Reporter Integration for Playwright
 * Generates Allure-compatible JSON reports that can be viewed with
 * 'npm run test:report:allure'
 */

export interface AllureTestResult {
  uuid: string;
  historyId: string;
  name: string;
  status: "passed" | "failed" | "broken" | "skipped";
  statusDetails: {
    known?: boolean;
    muted?: boolean;
    flaky?: boolean;
  };
  stage: "scheduled" | "running" | "finished";
  start: number;
  stop: number;
  duration: number;
  description?: string;
  descriptionHtml?: string;
  steps: AllureStep[];
  attachments: AllureAttachment[];
  parameters: AllureParameter[];
  labels: AllureLabel[];
}

export interface AllureStep {
  name: string;
  status: "passed" | "failed" | "broken" | "skipped";
  stage: "scheduled" | "running" | "finished";
  start: number;
  stop: number;
  duration: number;
  steps?: AllureStep[];
  attachments?: AllureAttachment[];
  parameters?: AllureParameter[];
}

export interface AllureAttachment {
  name: string;
  source: string;
  type: string;
}

export interface AllureParameter {
  name: string;
  value: string;
}

export interface AllureLabel {
  name: string;
  value: string;
}

export class AllureReporter {
  private resultsDir: string;
  private results: AllureTestResult[] = [];

  constructor(resultsDir: string = "allure-results") {
    this.resultsDir = resultsDir;
    this.ensureDirectory();
  }

  private ensureDirectory(): void {
    if (!fs.existsSync(this.resultsDir)) {
      fs.mkdirSync(this.resultsDir, { recursive: true });
    }
  }

  private generateUuid(): string {
    return crypto.randomUUID();
  }

  private generateHistoryId(
    name: string,
    parameters?: AllureParameter[],
  ): string {
    const paramsStr = parameters
      ? parameters.map((p) => `${p.name}=${p.value}`).join("|")
      : "";
    return crypto.createHash("md5").update(`${name}${paramsStr}`).digest("hex");
  }

  addTestResult(
    name: string,
    status: "passed" | "failed" | "broken" | "skipped",
    duration: number,
    options?: {
      description?: string;
      browser?: string;
      steps?: AllureStep[];
      attachments?: AllureAttachment[];
      error?: string;
    },
  ): void {
    const now = Date.now();
    const labels: AllureLabel[] = [
      { name: "language", value: "typescript" },
      { name: "framework", value: "playwright" },
    ];

    if (options?.browser) {
      labels.push({ name: "browser", value: options.browser });
    }

    if (status === "failed") {
      labels.push({ name: "severity", value: "critical" });
    }

    const result: AllureTestResult = {
      uuid: this.generateUuid(),
      historyId: this.generateHistoryId(name),
      name,
      status,
      statusDetails: {
        known: false,
        muted: false,
        flaky: status === "passed" && duration > 5000,
      },
      stage: "finished",
      start: now - duration,
      stop: now,
      duration,
      description: options?.description,
      descriptionHtml: options?.description
        ? `<html><body><p>${options.description}</p></body></html>`
        : undefined,
      steps: options?.steps || [],
      attachments: options?.attachments || [],
      parameters: [{ name: "Environment", value: "Test" }],
      labels,
    };

    if (options?.error) {
      result.statusDetails.known = true;
      result.attachments.push({
        name: "Error Message",
        source: this.saveErrorAttachment(name, options.error),
        type: "text/plain",
      });
    }

    this.results.push(result);
  }

  private saveErrorAttachment(testName: string, error: string): string {
    const filename = `${crypto.randomUUID()}-attachment.txt`;
    const filepath = path.join(this.resultsDir, filename);
    fs.writeFileSync(filepath, error, { encoding: "utf-8" });
    return filename;
  }

  addScreenshotAttachment(testName: string, screenshotPath: string): string {
    if (!fs.existsSync(screenshotPath)) {
      return "";
    }

    const filename = `${crypto.randomUUID()}-attachment.png`;
    const targetPath = path.join(this.resultsDir, filename);
    fs.copyFileSync(screenshotPath, targetPath);
    return filename;
  }

  saveReports(): void {
    this.results.forEach((result) => {
      const filename = `${result.uuid}-result.json`;
      const filepath = path.join(this.resultsDir, filename);
      fs.writeFileSync(filepath, JSON.stringify(result, null, 2), {
        encoding: "utf-8",
      });
    });

    // Save categories
    const categoriesPath = path.join(this.resultsDir, "categories.json");
    const categories = [
      {
        name: "Failures",
        matchedStatuses: ["failed", "broken"],
      },
      {
        name: "Skipped",
        matchedStatuses: ["skipped"],
      },
      {
        name: "Flaky",
        matchedStatuses: ["passed"],
        flaky: true,
      },
    ];
    fs.writeFileSync(categoriesPath, JSON.stringify(categories, null, 2), {
      encoding: "utf-8",
    });

    console.log(`\n📊 Allure Report generated:`);
    console.log(`   📁 Results: ${this.resultsDir}/`);
    console.log(`   🔗 View with: npm run test:report:allure`);
  }
}
