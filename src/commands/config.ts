import { Command } from "commander";
import { getDb } from "../db";
import { inspectionPoints } from "../db/schema";

export function registerConfigCommand(program: Command) {
  program
    .command("config")
    .description("查看巡检点位配置")
    .option("-l, --list", "列出所有巡检点位")
    .option("-c, --category <category>", "按类别筛选")
    .action(async (options) => {
      const db = getDb();
      let points = await db.select().from(inspectionPoints);

      if (options.category) {
        points = points.filter((p) => p.category === options.category);
      }

      if (options.list || !options.category) {
        if (points.length === 0) {
          console.log("暂无巡检点位配置，请先运行 `bun run src/index.ts init` 初始化。");
          return;
        }

        const categories = [...new Set(points.map((p) => p.category))];
        for (const cat of categories) {
          console.log(`\n【${cat}】`);
          const catPoints = points.filter((p) => p.category === cat);
          for (const pt of catPoints) {
            console.log(`  ${pt.id}. ${pt.name}`);
            if (pt.description) console.log(`     描述: ${pt.description}`);
            if (pt.checkMethod) console.log(`     检查方法: ${pt.checkMethod}`);
            if (pt.standard) console.log(`     标准: ${pt.standard}`);
          }
        }
      }
    });
}
