import type { LogEntry, LogFilter } from "@/types";

export class KeywordFilter implements LogFilter {
  name = "keyword";

  apply(entries: LogEntry[], options: Record<string, unknown>): LogEntry[] {
    const keyword = options.keyword as string | undefined;
    if (!keyword) return entries;

    const ignoreCase = options.ignoreCase === true;

    const searchTarget = ignoreCase ? keyword.toLowerCase() : keyword;

    return entries.filter((entry) => {
      const message = ignoreCase ? entry.message.toLowerCase() : entry.message;
      return message.includes(searchTarget);
    });
  }
}
