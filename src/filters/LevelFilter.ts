import type { LogEntry, LogFilter, LogLevel } from "@/types";

const LEVEL_ORDER: LogLevel[] = ["debug", "info", "warn", "error", "fatal"];

export class LevelFilter implements LogFilter {
  name = "level";

  apply(entries: LogEntry[], options: Record<string, unknown>): LogEntry[] {
    const minLevel = options.level as LogLevel | undefined;
    if (!minLevel) return entries;

    const minIndex = LEVEL_ORDER.indexOf(minLevel);
    if (minIndex === -1) return entries;

    return entries.filter((entry) => {
      const entryIndex = LEVEL_ORDER.indexOf(entry.level);
      return entryIndex >= minIndex;
    });
  }
}
