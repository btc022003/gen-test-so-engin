export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  source?: string;
  [key: string]: unknown;
}

export interface LogParser {
  name: string;
  detect(content: string): boolean;
  parse(content: string): LogEntry[];
}

export interface LogFilter {
  name: string;
  apply(entries: LogEntry[], options: Record<string, unknown>): LogEntry[];
}

export interface CliOptions {
  file?: string;
  level?: LogLevel;
  keyword?: string;
  ignoreCase?: boolean;
  startTime?: string;
  endTime?: string;
  help?: boolean;
  version?: boolean;
}
