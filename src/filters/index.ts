import type { LogEntry, LogFilter } from "@/types";
import { LevelFilter } from "./LevelFilter";

export const FILTERS: LogFilter[] = [new LevelFilter()];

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

export { LevelFilter };
export type { LogFilter };
