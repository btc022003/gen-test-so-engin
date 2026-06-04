import { Command } from "commander";
import chalk from "chalk";
import { generateQrCode } from "../generators/qrcode.ts";
import { generateCode128 } from "../generators/code128.ts";
import path from "path";

const SUPPORTED_TYPES = ["qrcode", "code128"] as const;
type BarcodeType = (typeof SUPPORTED_TYPES)[number];

function validateType(type: string): type is BarcodeType {
  return SUPPORTED_TYPES.includes(type as BarcodeType);
}

export function registerGenerateCommand(program: Command): void {
  program
    .command("generate")
    .description("生成条码图片")
    .requiredOption("-t, --type <type>", "条码类型（当前支持: qrcode, code128）")
    .requiredOption("-d, --data <data>", "要编码的数据内容")
    .option("-o, --output <path>", "输出文件路径", "./output/barcode.png")
    .option("-w, --width <width>", "图片宽度（像素，仅 QR Code 有效）", "300")
    .action(async (options) => {
      const { type, data, output, width } = options;

      if (!validateType(type)) {
        console.error(
          chalk.red(`不支持的条码类型: ${type}`)
        );
        console.error(
          chalk.yellow(`当前支持的类型: ${SUPPORTED_TYPES.join(", ")}`)
        );
        process.exit(1);
      }

      const outputDir = path.dirname(output);
      const resolvedOutput = path.resolve(output);
      const widthNum = parseInt(width, 10);

      if (isNaN(widthNum) || widthNum <= 0) {
        console.error(chalk.red(`无效的宽度值: ${width}，请输入正整数`));
        process.exit(1);
      }

      console.log(chalk.cyan(`条码类型: ${type}`));
      console.log(chalk.cyan(`编码数据: ${data}`));
      console.log(chalk.cyan(`输出路径: ${resolvedOutput}`));

      try {
        switch (type) {
          case "qrcode":
            await generateQrCode(data, resolvedOutput, {
              width: widthNum,
              outputDir,
            });
            break;
          case "code128":
            await generateCode128(data, resolvedOutput, {
              outputDir,
            });
            break;
        }

        console.log(chalk.green(`✔ 条码生成成功: ${resolvedOutput}`));
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(chalk.red(`✘ 生成失败: ${message}`));
        process.exit(1);
      }
    });
}
