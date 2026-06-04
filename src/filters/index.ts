import type { LogEntry, LogFilter } from "@/types";
import { LevelFilter } from "./LevelFilter";
import { KeywordFilter } from "./KeywordFilter";

export const FILTERS: LogFilter[] = [new LevelFilter(), new KeywordFilter()];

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

export { LevelFilter, KeywordFilter };
export type { LogFilter };
