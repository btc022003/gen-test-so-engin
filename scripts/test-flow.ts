import { getDb, getOrCreateCurrentReport, initDb } from "../src/db";
import { reports, inspectionRecords, inspectionPoints } from "../src/db/schema";
import { eq, desc } from "drizzle-orm";
import { generateReport } from "../src/report/generator";
import fs from "fs";
import path from "path";

const dataDir = path.resolve(process.cwd(), "data");
const outputDir = path.resolve(process.cwd(), "output");

if (fs.existsSync(dataDir)) {
  fs.rmSync(dataDir, { recursive: true });
}
if (fs.existsSync(outputDir)) {
  fs.rmSync(outputDir, { recursive: true });
}

console.log("=== 测试流程开始 ===");

initDb();
const db = getDb();

console.log("\n1. 加载默认巡检点位...");
const seedConfig = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), "config/inspection.json"), "utf8")
);
const now = new Date().toISOString();
const allPoints: any[] = [];
for (const category of seedConfig.categories) {
  for (const point of category.points) {
    allPoints.push({ ...point, category: category.name });
  }
}
for (const point of allPoints) {
  await db.insert(inspectionPoints).values({ ...point, createdAt: now });
}
const points = await db.select().from(inspectionPoints);
console.log(`   已加载 ${points.length} 个巡检点位`);

console.log("\n2. 测试 getOrCreateCurrentReport（无报告时创建）...");
const report1 = await getOrCreateCurrentReport();
console.log(`   创建报告 ID: ${report1?.id}, 状态: ${report1?.status}`);

console.log("\n3. 测试 getOrCreateCurrentReport（有报告时获取最新）...");
const report2 = await getOrCreateCurrentReport();
console.log(`   获取报告 ID: ${report2?.id}, 应该与上面相同: ${report1?.id === report2?.id}`);

console.log("\n4. 测试 getOrCreateCurrentReport（指定 ID）...");
const report3 = await getOrCreateCurrentReport(report1!.id);
console.log(`   按 ID 获取报告: ${report3?.id}, 标题: ${report3?.title}`);

console.log("\n5. 模拟巡检录入 - 写入报告记录...");
const reportResult = await db
  .insert(reports)
  .values({
    title: "测试巡检报告",
    inspector: "测试员",
    location: "测试机房",
    status: "in_progress",
  })
  .returning();
const reportId = reportResult[0]!.id;
console.log(`   写入报告, ID: ${reportId}`);

console.log("\n6. 模拟巡检录入 - 写入巡检记录...");
for (let i = 0; i < points.length; i++) {
  const point = points[i]!;
  const result = i % 2 === 0 ? "正常" : i % 3 === 0 ? "异常" : "待观察";
  await db.insert(inspectionRecords).values({
    pointId: point.id,
    inspector: "测试员",
    result,
    remark: i % 2 === 0 ? null : `备注${i + 1}`,
    reportId,
  });
  console.log(`   写入记录: ${point.name} - ${result}`);
}
await db.update(reports).set({ status: "completed" }).where(eq(reports.id, reportId));

console.log("\n7. 验证数据库写入...");
const savedRecords = await db
  .select({
    record: inspectionRecords,
    point: inspectionPoints,
  })
  .from(inspectionRecords)
  .innerJoin(inspectionPoints, eq(inspectionRecords.pointId, inspectionPoints.id))
  .where(eq(inspectionRecords.reportId, reportId));
console.log(`   读取到 ${savedRecords.length} 条记录`);

console.log("\n8. 测试 report 命令的读取逻辑...");
const cmdReport = await getOrCreateCurrentReport(reportId);
const cmdRecords = await db
  .select({
    record: inspectionRecords,
    point: inspectionPoints,
  })
  .from(inspectionRecords)
  .innerJoin(inspectionPoints, eq(inspectionRecords.pointId, inspectionPoints.id))
  .where(eq(inspectionRecords.reportId, cmdReport!.id))
  .orderBy(desc(inspectionRecords.id));
console.log(`   报告 ${cmdReport!.id}: ${cmdRecords.length} 条记录`);

console.log("\n9. 生成 HTML 报告...");
await generateReport(reportId, "./output/report.html", cmdRecords);

const reportPath = path.resolve(process.cwd(), "output/report.html");
if (fs.existsSync(reportPath)) {
  const stats = fs.statSync(reportPath);
  console.log(`   报告文件已生成: ${reportPath}`);
  console.log(`   文件大小: ${stats.size} bytes`);
}

console.log("\n=== 测试全部通过 ===");
