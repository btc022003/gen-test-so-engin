import { Command } from "commander";
import { generateReport } from "../report/generator";
import { getDb, getOrCreateCurrentReport } from "../db";
import { inspectionRecords, inspectionPoints } from "../db/schema";
import { eq, desc } from "drizzle-orm";
import chalk from "chalk";

export function registerReportCommand(program: Command) {
  program
    .command("report")
    .description("生成巡检报告")
    .option("-o, --output <path>", "输出文件路径", "./output/report.html")
    .option("-r, --report-id <id>", "指定报告ID")
    .action(async (options) => {
      const db = getDb();

      const report = await getOrCreateCurrentReport(
        options.reportId ? Number(options.reportId) : undefined
      );

      if (!report) {
        console.log(chalk.red("暂无报告数据，请先执行巡检录入。"));
        return;
      }

      const records = await db
        .select({
          record: inspectionRecords,
          point: inspectionPoints,
        })
        .from(inspectionRecords)
        .innerJoin(
          inspectionPoints,
          eq(inspectionRecords.pointId, inspectionPoints.id)
        )
        .where(eq(inspectionRecords.reportId, report.id))
        .orderBy(desc(inspectionRecords.id));

      if (records.length === 0) {
        console.log(chalk.yellow(`报告 ${report.id} 暂无巡检记录，请先执行巡检录入。`));
        return;
      }

      console.log(chalk.cyan(`\n读取报告 ${report.id} 数据...`));
      console.log(chalk.white(`  标题: ${report.title}`));
      console.log(chalk.white(`  巡检人: ${report.inspector}`));
      console.log(chalk.white(`  位置: ${report.location || "-"}`));
      console.log(chalk.white(`  记录数: ${records.length}`));

      await generateReport(report.id, options.output, records);
    });
}
