import { Command } from "commander";
import { generateReport } from "../report/generator";
import { getDb } from "../db";
import { reports } from "../db/schema";
import { desc } from "drizzle-orm";

export function registerReportCommand(program: Command) {
  program
    .command("report")
    .description("生成巡检报告")
    .option("-o, --output <path>", "输出文件路径", "./output/report.html")
    .option("-r, --report-id <id>", "指定报告ID")
    .action(async (options) => {
      const db = getDb();

      if (options.reportId) {
        await generateReport(Number(options.reportId), options.output);
        return;
      }

      const allReports = await db.select().from(reports).orderBy(desc(reports.id));

      if (allReports.length === 0) {
        console.log("暂无报告数据，请先执行巡检录入。");
        return;
      }

      const latest = allReports[0]!;
      await generateReport(latest.id, options.output);
    });
}
