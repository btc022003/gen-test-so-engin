import QRCode from "qrcode";
import { mkdir } from "node:fs/promises";
import path from "path";

export interface QrCodeOptions {
  width?: number;
  outputDir?: string;
}

export async function generateQrCode(
  data: string,
  outputPath: string,
  options: QrCodeOptions = {}
): Promise<void> {
  const { width = 300, outputDir } = options;

  if (outputDir) {
    await mkdir(outputDir, { recursive: true });
  }

  await QRCode.toFile(outputPath, data, {
    type: "png",
    width,
    margin: 2,
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
    errorCorrectionLevel: "M",
  });
}
