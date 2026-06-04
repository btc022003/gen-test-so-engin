import { Command } from "commander";
import { initDb } from "../db";
import { seedDefaultPoints } from "../db/seed";
import chalk from "chalk";

export function registerInitCommand(program: Command) {
  program
    .command("init")
    .description("初始化数据库和默认巡检点位配置")
    .action(async () => {
      console.log("正在初始化数据库...");
      initDb();
      console.log("数据库初始化完成 ✓");

      console.log("正在加载默认巡检点位...");
      await seedDefaultPoints();
      console.log("默认巡检点位加载完成 ✓");

      console.log("\n初始化成功！运行 `bun run src/index.ts inspect` 开始巡检录入。");
    });
}
