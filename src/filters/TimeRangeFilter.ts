import type { LogEntry, LogFilter } from "@/types";

export class TimeRangeFilter implements LogFilter {
  name = "timeRange";

  apply(entries: LogEntry[], options: Record<string, unknown>): LogEntry[] {
    const startTime = options.startTime as string | undefined;
    const endTime = options.endTime as string | undefined;

    if (!startTime && !endTime) return entries;

    const startMs = startTime ? this.parseToMs(startTime) : null;
    const endMs = endTime ? this.parseToMs(endTime) : null;

    if (startMs !== null && isNaN(startMs)) {
      console.warn(`[TimeRangeFilter] 无效的起始时间: ${startTime}`);
      return entries;
    }
    if (endMs !== null && isNaN(endMs)) {
      console.warn(`[TimeRangeFilter] 无效的结束时间: ${endTime}`);
      return entries;
    }

    return entries.filter((entry) => {
      const entryMs = this.parseToMs(entry.timestamp);
      if (isNaN(entryMs)) return false;

      if (startMs !== null && entryMs < startMs) return false;
      if (endMs !== null && entryMs > endMs) return false;

      return true;
    });
  }

  private parseToMs(timeStr: string): number {
    const date = new Date(timeStr);
    if (!isNaN(date.getTime())) {
      return date.getTime();
    }
    return NaN;
  }
}
