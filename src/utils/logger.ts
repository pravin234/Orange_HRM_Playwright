import fs from "fs";
import path from "path";

// Ensure logs directory exists
const logsDir = path.join(process.cwd(), "logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

type LogLevel = "DEBUG" | "INFO" | "WARN" | "ERROR";

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: string;
  data?: unknown;
}

class Logger {
  private logFile: string;
  private logBuffer: LogEntry[] = [];
  private readonly bufferSize = 100;

  constructor() {
    const timestamp = new Date().toISOString().replace(/:/g, "-").split(".")[0];
    this.logFile = path.join(logsDir, `test-${timestamp}.log`);
    this.initializeLogFile();
  }

  private initializeLogFile(): void {
    const header = `
╔════════════════════════════════════════════════════════════╗
║         OrangeHRM Playwright Test Execution Log            ║
║         ${new Date().toISOString()}                    ║
╚════════════════════════════════════════════════════════════╝
`;
    fs.writeFileSync(this.logFile, header, { encoding: "utf-8" });
  }

  private formatLog(entry: LogEntry): string {
    const contextStr = entry.context ? ` [${entry.context}]` : "";
    const dataStr = entry.data ? ` ${JSON.stringify(entry.data)}` : "";
    return `[${entry.timestamp}] ${entry.level}${contextStr}: ${entry.message}${dataStr}`;
  }

  private flushBuffer(): void {
    if (this.logBuffer.length > 0) {
      const logs = this.logBuffer
        .map((entry) => this.formatLog(entry))
        .join("\n");
      fs.appendFileSync(this.logFile, logs + "\n", { encoding: "utf-8" });
      this.logBuffer = [];
    }
  }

  private addToBuffer(entry: LogEntry): void {
    this.logBuffer.push(entry);
    if (this.logBuffer.length >= this.bufferSize) {
      this.flushBuffer();
    }
  }

  debug(message: string, context?: string, data?: unknown): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level: "DEBUG",
      message,
      context,
      data,
    };
    console.log(this.formatLog(entry));
    this.addToBuffer(entry);
  }

  info(message: string, context?: string, data?: unknown): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level: "INFO",
      message,
      context,
      data,
    };
    console.log(this.formatLog(entry));
    this.addToBuffer(entry);
  }

  warn(message: string, context?: string, data?: unknown): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level: "WARN",
      message,
      context,
      data,
    };
    console.warn(this.formatLog(entry));
    this.addToBuffer(entry);
  }

  error(message: string, context?: string, error?: unknown): void {
    const errorData =
      error instanceof Error
        ? { message: error.message, stack: error.stack }
        : error;
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level: "ERROR",
      message,
      context,
      data: errorData,
    };
    console.error(this.formatLog(entry));
    this.addToBuffer(entry);
  }

  flush(): void {
    this.flushBuffer();
  }
}

// Global logger instance
export const logger = new Logger();

// Ensure logs are flushed on process exit
process.on("exit", () => {
  logger.flush();
});
