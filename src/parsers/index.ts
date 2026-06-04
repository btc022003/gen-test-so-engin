import type { LogParser } from "@/types";
import { JSONLogParser } from "./JSONLogParser";

export const PARSERS: LogParser[] = [new JSONLogParser()];

export function detectParser(content: string): LogParser | null {
  for (const parser of PARSERS) {
    if (parser.detect(content)) {
      return parser;
    }
  }
  return null;
}

export { JSONLogParser };
export type { LogParser };
