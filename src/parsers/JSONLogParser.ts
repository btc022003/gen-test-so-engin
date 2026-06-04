import type { LogEntry, LogParser, LogLevel } from "@/types";

const VALID_LEVELS: LogLevel[] = ["debug", "info", "warn", "error", "fatal"];

export class JSONLogParser implements LogParser {
  name = "json";

  detect(content: string): boolean {
    const trimmed = content.trim();
    if (!trimmed) return false;

    const firstLine = trimmed.split("\n")[0].trim();
    if (!firstLine) return false;

    try {
      const parsed = JSON.parse(firstLine);
      return (
        typeof parsed === "object" &&
        parsed !== null &&
        "message" in parsed &&
        "level" in parsed
      );
    } catch {
      return false;
    }
  }

  parse(content: string): LogEntry[] {
    const lines = content.split("\n").filter((line) => line.trim() !== "");
    const entries: LogEntry[] = [];

    for (const line of lines) {
      try {
        const parsed = JSON.parse(line.trim());
        const entry = this.normalizeEntry(parsed);
        if (entry) {
          entries.push(entry);
        }
      } catch (error) {
        console.warn(`[JSONLogParser] 跳过无效行: ${line.substring(0, 80)}...`);
      }
    }

    return entries;
  }

  private normalizeEntry(obj: Record<string, unknown>): LogEntry | null {
    const level = this.normalizeLevel(obj.level);
    if (!level) return null;

    const timestamp = this.normalizeTimestamp(obj.timestamp);
    const message = String(obj.message ?? "");

    if (!message) return null;

    const entry: LogEntry = {
      timestamp,
      level,
      message,
    };

    if (obj.source !== undefined) {
      entry.source = String(obj.source);
    }

    for (const [key, value] of Object.entries(obj)) {
      if (!["timestamp", "level", "message", "source"].includes(key)) {
        entry[key] = value;
      }
    }

    return entry;
  }

  private normalizeLevel(level: unknown): LogLevel | null {
    if (typeof level !== "string") return null;

    const normalized = level.toLowerCase() as LogLevel;
    if (VALID_LEVELS.includes(normalized)) {
      return normalized;
    }

    return null;
  }

  private normalizeTimestamp(ts: unknown): string {
    if (typeof ts === "string") {
      return ts;
    }
    if (typeof ts === "number") {
      return new Date(ts).toISOString();
    }
    return new Date().toISOString();
  }
}
