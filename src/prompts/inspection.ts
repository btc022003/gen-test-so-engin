import { input, select } from "@inquirer/prompts";
import type { SelectInspectionPoint } from "../db/schema";
import { getDb } from "../db";
import { inspectionRecords, reports } from "../db/schema";
import { eq } from "drizzle-orm";
import chalk from "chalk";

type PointWithRecord = SelectInspectionPoint & {
  record?: {
    result: string;
    remark: string;
  };
};

export async function runInspection(
  points: SelectInspectionPoint[],
  defaultInspector?: string
) {
  const inspector =
    defaultInspector ??
    (await input({
      message: "请输入巡检人姓名：",
      validate: (v: string) => v.trim().length > 0 || "姓名不能为空",
    }));

  const location = await input({
    message: "请输入巡检位置：",
    validate: (v: string) => v.trim().length > 0 || "位置不能为空",
  });

  const title = await input({
    message: "请输入报告标题：",
    default: `设备巡检报告 - ${new Date().toLocaleDateString("zh-CN")}`,
  });

  const db = getDb();

  const reportResult = await db
    .insert(reports)
    .values({
      title,
      inspector,
      location,
      status: "in_progress",
    })
    .returning();

  const reportId = reportResult[0]!.id;

  const results: PointWithRecord[] = [];
  const categories = [...new Set(points.map((p) => p.category))];

  console.log(chalk.cyan("\n========== 开始巡检录入 ==========\n"));

  for (const category of categories) {
    console.log(chalk.bold.yellow(`\n【${category}】\n`));
    const categoryPoints = points.filter((p) => p.category === category);

    for (const point of categoryPoints) {
      console.log(chalk.white(`▶ ${point.name}`));
      if (point.description) console.log(chalk.gray(`  描述: ${point.description}`));
      if (point.checkMethod) console.log(chalk.gray(`  检查方法: ${point.checkMethod}`));
      if (point.standard) console.log(chalk.gray(`  标准: ${point.standard}`));
      console.log();

      const result = await select({
        message: `  ${point.name} 检查结果：`,
        choices: [
          { name: "✅ 正常", value: "正常" },
          { name: "⚠️ 异常", value: "异常" },
          { name: "⛔ 停用", value: "停用" },
          { name: "🔄 待观察", value: "待观察" },
        ],
      });

      const remark = await input({
        message: "  备注（可直接回车跳过）：",
        default: "",
      });

      await db.insert(inspectionRecords).values({
        pointId: point.id,
        inspector,
        result,
        remark: remark || null,
        reportId,
      });

      results.push({
        ...point,
        record: { result, remark },
      });

      console.log();
    }
  }

  await db.update(reports).set({ status: "completed" }).where(eq(reports.id, reportId));

  console.log(chalk.green("\n========== 巡检录入完成 =========="));
  console.log(chalk.white(`报告编号: ${reportId}`));
  console.log(chalk.white(`巡检人: ${inspector}`));
  console.log(chalk.white(`巡检位置: ${location}`));

  const total = results.length;
  const normal = results.filter((r) => r.record?.result === "正常").length;
  const abnormal = results.filter((r) => r.record?.result === "异常").length;

  console.log(chalk.white(`\n汇总: 共${total}项 | 正常${normal}项 | 异常${abnormal}项`));
  console.log(chalk.cyan(`\n使用 \`bun run src/index.ts report -r ${reportId}\` 生成报告`));
}
