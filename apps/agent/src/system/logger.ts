import { fileLogger } from "./file-logger.js";

type LogLevel = "INFO" | "WARN" | "ERROR" | "DEBUG";

const colors: Record<LogLevel, string> = {
  INFO:  "\x1b[36m",  // cyan
  WARN:  "\x1b[33m",  // yellow
  ERROR: "\x1b[31m",  // red
  DEBUG: "\x1b[90m",  // gray
};
const reset = "\x1b[0m";

function timestamp(): string {
  return new Date().toLocaleTimeString("pt-BR", { hour12: false });
}

function log(level: LogLevel, context: string, message: string, data?: unknown): void {
  const color = colors[level];
  const prefix = `${color}[${timestamp()}] [${level}] [${context}]${reset}`;
  const dataStr = data !== undefined ? ` ${typeof data === "object" ? JSON.stringify(data) : data}` : "";
  console.log(`${prefix} ${message}${dataStr}`);
  fileLogger.append(level, context, `${message}${dataStr}`);
}

export const logger = {
  info:  (ctx: string, msg: string, data?: unknown) => log("INFO",  ctx, msg, data),
  warn:  (ctx: string, msg: string, data?: unknown) => log("WARN",  ctx, msg, data),
  error: (ctx: string, msg: string, data?: unknown) => log("ERROR", ctx, msg, data),
  debug: (ctx: string, msg: string, data?: unknown) => log("DEBUG", ctx, msg, data),
};
