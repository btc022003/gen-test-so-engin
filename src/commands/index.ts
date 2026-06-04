import { Command } from "commander";
import { registerInspectCommand } from "./inspect";
import { registerReportCommand } from "./report";
import { registerConfigCommand } from "./config";
import { registerInitCommand } from "./init";

const VERSION = "0.1.0";

export function createProgram(): Command {
  const program = new Command();

  program
    .name("inspect")
    .description("设备巡检报告生成 CLI 工具")
    .version(VERSION, "-v, --version", "显示版本号")
    .helpOption("-h, --help", "显示帮助信息");

  registerInitCommand(program);
  registerInspectCommand(program);
  registerReportCommand(program);
  registerConfigCommand(program);

  return program;
}
