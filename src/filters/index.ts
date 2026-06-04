import type { LogEntry, LogFilter } from "@/types";
import { LevelFilter } from "./LevelFilter";
import { KeywordFilter } from "./KeywordFilter";
import { TimeRangeFilter } from "./TimeRangeFilter";

export const FILTERS: LogFilter[] = [new LevelFilter(), new KeywordFilter(), new TimeRangeFilter()];

export function applyFilters(
  entries: LogEntry[],
  options: Record<string, unknown>
): LogEntry[] {
  let result = entries;
  for (const filter of FILTERS) {
    result = filter.apply(result, options);
  }
  return result;
}

export { LevelFilter, KeywordFilter, TimeRangeFilter };
export type { LogFilter };
