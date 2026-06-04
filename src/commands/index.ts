import { Command } from "commander";
import { registerGenerateCommand } from "./generate.ts";

export function createProgram(): Command {
  const program = new Command();

  program
    .name("barcode")
    .description("条码编码转换 CLI 工具 - 支持常见条码格式生成与输出")
    .version("0.1.0");

  registerGenerateCommand(program);

  return program;
}
