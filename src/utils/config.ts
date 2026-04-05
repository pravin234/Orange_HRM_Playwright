import fs from "fs";
import path from "path";

export interface TestConfig {
  baseURL: string;
  timeout: number;
  expectTimeout: number;
  actionTimeout: number;
  headless: boolean;
  slowerMo?: number;
  screenshot: "off" | "on" | "only-on-failure";
  video: "off" | "on" | "retain-on-failure";
  trace: "off" | "on" | "retain-on-failure";
  retries: number;
  workers: number | null;
  fullyParallel: boolean;
  browsers: string[];
}

const defaultConfig: TestConfig = {
  baseURL: "https://opensource-demo.orangehrmlive.com",
  timeout: 30000,
  expectTimeout: 5000,
  actionTimeout: 10000,
  headless: true,
  screenshot: "only-on-failure",
  video: "retain-on-failure",
  trace: "retain-on-failure",
  retries: 1,
  workers: null, // Auto-detect
  fullyParallel: true,
  browsers: ["chromium", "firefox"],
};

export class Config {
  private static instance: Config;
  private config: TestConfig;

  private constructor() {
    this.config = { ...defaultConfig };
    this.loadFromEnvFile();
    this.loadFromEnv();
  }

  static getInstance(): Config {
    if (!Config.instance) {
      Config.instance = new Config();
    }
    return Config.instance;
  }

  private loadFromEnvFile(): void {
    const envPath = path.resolve(process.cwd(), ".env");
    if (!fs.existsSync(envPath)) {
      return;
    }

    const content = fs.readFileSync(envPath, "utf-8");
    const lines = content.split(/\r?\n/);

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) {
        return;
      }

      const [key, ...rest] = trimmed.split("=");
      if (!key) {
        return;
      }

      const value = rest.join("=").trim();
      if (process.env[key] === undefined) {
        process.env[key] = value;
      }
    });
  }

  private loadFromEnv(): void {
    if (process.env.BASE_URL) {
      this.config.baseURL = process.env.BASE_URL;
    }
    if (process.env.HEADED === "true") {
      this.config.headless = false;
    }
    if (process.env.SLOW_MO) {
      this.config.slowerMo = parseInt(process.env.SLOW_MO);
    }
    if (process.env.WORKERS) {
      this.config.workers = parseInt(process.env.WORKERS);
    }
    if (process.env.RETRIES) {
      this.config.retries = parseInt(process.env.RETRIES);
    }
    if (process.env.TIMEOUT) {
      this.config.timeout = parseInt(process.env.TIMEOUT);
    }
    if (process.env.BROWSERS) {
      this.config.browsers = process.env.BROWSERS.split(",").map((browser) =>
        browser.trim(),
      );
    }
  }

  get(): TestConfig {
    return { ...this.config };
  }

  set<K extends keyof TestConfig>(key: K, value: TestConfig[K]): void {
    this.config[key] = value;
  }

  merge(partial: Partial<TestConfig>): void {
    this.config = { ...this.config, ...partial };
  }
}
