import type { CliOptions, LogLevel } from "@/types";

const VERSION = "0.1.0";

const HELP_TEXT = `
生产日志分析 CLI 工具 v${VERSION}

用法:
  bun run src/index.ts [选项] <日志文件>

选项:
  --level <级别>    按日志级别过滤 (debug|info|warn|error|fatal)
  --help, -h        显示帮助信息
  --version, -v     显示版本号

示例:
  bun run src/index.ts ./app.log
  bun run src/index.ts --level error ./app.log
  bun run src/index.ts --level warn ./sample.log
`.trim();

const VALID_LEVELS: LogLevel[] = ["debug", "info", "warn", "error", "fatal"];

export function parseArgs(args: string[]): CliOptions {
  const options: CliOptions = {};
  const positional: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--version" || arg === "-v") {
      options.version = true;
    } else if (arg === "--level") {
      const next = args[i + 1];
      if (next && VALID_LEVELS.includes(next as LogLevel)) {
        options.level = next as LogLevel;
        i++;
      } else {
        throw new Error(
          `无效的日志级别: ${next ?? "未提供"}。有效值: ${VALID_LEVELS.join(", ")}`
        );
      }
    } else if (!arg.startsWith("-")) {
      positional.push(arg);
    } else {
      throw new Error(`未知选项: ${arg}`);
    }
  }

  if (positional.length > 0) {
    options.file = positional[0];
  }

  return options;
}

export function printHelp(): void {
  console.log(HELP_TEXT);
}

export function printVersion(): void {
  console.log(`log-analyzer-cli v${VERSION}`);
}
