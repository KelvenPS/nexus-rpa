import { appendFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname } from "node:path";

class FileLogger {
  private filePath: string | null = null;
  private initialized = false;

  init(filePath: string): void {
    this.filePath = filePath;
    const dir = dirname(filePath);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
    this.initialized = true;
  }

  append(level: string, context: string, message: string): void {
    if (!this.initialized || !this.filePath) return;
    const ts = new Date().toISOString();
    const line = `${ts} [${level}] [${context}] ${message}\n`;
    try {
      appendFileSync(this.filePath, line, "utf-8");
    } catch {
      // ignore file write errors — don't let logging crash the agent
    }
  }
}

export const fileLogger = new FileLogger();
