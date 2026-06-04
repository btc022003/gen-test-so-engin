import ejs from "ejs";
import fs from "fs";
import path from "path";
import { getDb } from "../db";
import { reports, inspectionRecords, inspectionPoints } from "../db/schema";
import type { SelectInspectionRecord, SelectInspectionPoint, SelectReport } from "../db/schema";
import { eq } from "drizzle-orm";
import chalk from "chalk";

interface ReportData {
  report: {
    id: number;
    title: string;
    inspector: string;
    location: string | null;
    createdAt: string;
  };
  items: {
    pointName: string;
    category: string;
    description: string | null;
    checkMethod: string | null;
    standard: string | null;
    result: string;
    remark: string | null;
  }[];
  summary: {
    total: number;
    normal: number;
    abnormal: number;
    standby: number;
    pending: number;
  };
}

type JoinedRecord = {
  record: SelectInspectionRecord;
  point: SelectInspectionPoint;
};

export async function generateReport(
  reportId: number,
  outputPath: string,
  preloadedRecords?: JoinedRecord[]
) {
  const db = getDb();

  const reportRows = await db.select().from(reports).where(eq(reports.id, reportId));
  if (reportRows.length === 0) {
    console.log(chalk.red(`未找到报告 ID: ${reportId}`));
    return;
  }

  const report = reportRows[0]!;

  let records: JoinedRecord[] = preloadedRecords ?? [];

  if (records.length === 0) {
    records = await db
      .select({
        record: inspectionRecords,
        point: inspectionPoints,
      })
      .from(inspectionRecords)
      .innerJoin(inspectionPoints, eq(inspectionRecords.pointId, inspectionPoints.id))
      .where(eq(inspectionRecords.reportId, reportId));
  }

  if (records.length === 0) {
    console.log(chalk.yellow(`报告 ${reportId} 暂无巡检记录。`));
    return;
  }

  const items: ReportData["items"] = records.map((r) => ({
    pointName: r.point.name,
    category: r.point.category,
    description: r.point.description,
    checkMethod: r.point.checkMethod,
    standard: r.point.standard,
    result: r.record.result,
    remark: r.record.remark,
  }));

  const total = items.length;
  const normal = items.filter((i) => i.result === "正常").length;
  const abnormal = items.filter((i) => i.result === "异常").length;
  const standby = items.filter((i) => i.result === "停用").length;
  const pending = items.filter((i) => i.result === "待观察").length;

  const data: ReportData = {
    report: {
      id: report.id,
      title: report.title,
      inspector: report.inspector,
      location: report.location,
      createdAt: report.createdAt,
    },
    items,
    summary: { total, normal, abnormal, standby, pending },
  };

  const templatePath = path.resolve(process.cwd(), "templates/report.ejs");

  if (!fs.existsSync(templatePath)) {
    console.log(chalk.red("未找到报告模板 templates/report.ejs"));
    return;
  }

  const template = fs.readFileSync(templatePath, "utf-8");
  const html = ejs.render(template, { data });

  const outputDir = path.dirname(outputPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(outputPath, html, "utf-8");
  console.log(chalk.green(`报告已生成: ${path.resolve(outputPath)}`));
}
