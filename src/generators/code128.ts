import bwipjs from "bwip-js";
import { mkdir, writeFile } from "node:fs/promises";
import path from "path";

export interface Code128Options {
  scale?: number;
  height?: number;
  includetext?: boolean;
  outputDir?: string;
}

export async function generateCode128(
  data: string,
  outputPath: string,
  options: Code128Options = {}
): Promise<void> {
  const {
    scale = 2,
    height = 10,
    includetext = true,
    outputDir,
  } = options;

  if (outputDir) {
    await mkdir(outputDir, { recursive: true });
  }

  const pngBuffer = await bwipjs.toBuffer({
    bcid: "code128",
    text: data,
    scale,
    height,
    includetext,
    barcolor: "000000",
    backgroundcolor: "FFFFFF",
  });

  await writeFile(outputPath, pngBuffer);
}
