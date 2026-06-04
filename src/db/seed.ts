import { getDb } from "../db";
import { inspectionPoints } from "../db/schema";
import { eq } from "drizzle-orm";
import fs from "fs";
import path from "path";

interface ConfigCategory {
  name: string;
  points: {
    name: string;
    description?: string;
    checkMethod?: string;
    standard?: string;
  }[];
}

interface InspectionConfig {
  categories: ConfigCategory[];
}

export async function seedDefaultPoints() {
  const db = getDb();

  const existing = await db.select().from(inspectionPoints);
  if (existing.length > 0) {
    console.log("巡检点位已存在，跳过默认数据加载。");
    return;
  }

  const configPath = path.resolve(process.cwd(), "config/inspection.json");

  if (!fs.existsSync(configPath)) {
    console.log("未找到默认配置文件 config/inspection.json");
    return;
  }

  const config: InspectionConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));

  for (const category of config.categories) {
    for (const point of category.points) {
      await db.insert(inspectionPoints).values({
        name: point.name,
        category: category.name,
        description: point.description ?? null,
        checkMethod: point.checkMethod ?? null,
        standard: point.standard ?? null,
      });
    }
  }

  const total = config.categories.reduce((sum, c) => sum + c.points.length, 0);
  console.log(`已加载 ${total} 个默认巡检点位。`);
}
