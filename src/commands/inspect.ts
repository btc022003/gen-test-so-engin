import { Command } from "commander";
import { runInspection } from "../prompts/inspection";
import { getDb } from "../db";
import { inspectionPoints } from "../db/schema";
import { eq } from "drizzle-orm";

export function registerInspectCommand(program: Command) {
  program
    .command("inspect")
    .description("开始交互式巡检录入")
    .option("-c, --category <category>", "指定巡检类别")
    .option("-i, --inspector <name>", "指定巡检人姓名")
    .action(async (options) => {
      const db = getDb();

      let points = await db.select().from(inspectionPoints);

      if (options.category) {
        points = points.filter((p) => p.category === options.category);
      }

      if (points.length === 0) {
        console.log("未找到巡检点位，请先运行 `bun run src/index.ts init` 初始化。");
        return;
      }

      await runInspection(points, options.inspector);
    });
}
