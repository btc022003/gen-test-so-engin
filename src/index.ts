#!/usr/bin/env bun

import { parseArgs, printHelp, printVersion } from "@/cli/parseArgs";
import { detectParser } from "@/parsers";
import { applyFilters } from "@/filters";
import type { LogEntry } from "@/types";

async function main(): Promise<void> {
  try {
    const options = parseArgs(Bun.argv.slice(2));

    if (options.help) {
      printHelp();
      process.exit(0);
    }

    if (options.version) {
      printVersion();
      process.exit(0);
    }

    if (!options.file) {
      console.error("错误: 请指定日志文件路径");
      console.log();
      printHelp();
      process.exit(1);
    }

    const file = Bun.file(options.file);
    const exists = await file.exists();
    if (!exists) {
      console.error(`错误: 文件不存在: ${options.file}`);
      process.exit(1);
    }

    const content = await file.text();
    if (!content.trim()) {
      console.error("错误: 文件为空");
      process.exit(1);
    }

    const parser = detectParser(content);
    if (!parser) {
      console.error("错误: 无法识别日志格式，当前仅支持 JSON 格式");
      process.exit(1);
    }

    console.log(`[信息] 使用解析器: ${parser.name}`);

    let entries = parser.parse(content);
    console.log(`[信息] 解析到 ${entries.length} 条日志`);

    const filterOptions: Record<string, unknown> = {};
    if (options.level) {
      filterOptions.level = options.level;
      console.log(`[信息] 按级别过滤: >= ${options.level}`);
    }
    if (options.keyword) {
      filterOptions.keyword = options.keyword;
      filterOptions.ignoreCase = options.ignoreCase ?? false;
      const caseHint = options.ignoreCase ? " (忽略大小写)" : "";
      console.log(`[信息] 按关键词过滤: "${options.keyword}"${caseHint}`);
    }
    if (options.startTime || options.endTime) {
      filterOptions.startTime = options.startTime;
      filterOptions.endTime = options.endTime;
      const parts: string[] = [];
      if (options.startTime) parts.push(`从 ${options.startTime}`);
      if (options.endTime) parts.push(`至 ${options.endTime}`);
      console.log(`[信息] 按时间范围过滤: ${parts.join(" ")}`);
    }

    entries = applyFilters(entries, filterOptions);

    if (entries.length === 0) {
      console.log("[信息] 没有匹配的日志条目");
      return;
    }

    console.log(`[信息] 匹配 ${entries.length} 条日志:`);
    console.log();

    for (const entry of entries) {
      printEntry(entry);
    }
  } catch (error) {
    if (error instanceof Error) {
      console.error(`错误: ${error.message}`);
    } else {
      console.error("发生未知错误");
    }
    process.exit(1);
  }
}

function printEntry(entry: LogEntry): void {
  const levelColors: Record<string, string> = {
    debug: "\x1b[36m",
    info: "\x1b[32m",
    warn: "\x1b[33m",
    error: "\x1b[31m",
    fatal: "\x1b[35m",
  };

  const reset = "\x1b[0m";
  const color = levelColors[entry.level] ?? "";
  const level = entry.level.toUpperCase().padEnd(6);
  const source = entry.source ? ` [${entry.source}]` : "";

  console.log(
    `${entry.timestamp} ${color}${level}${reset}${source} ${entry.message}`
  );
}

main();
