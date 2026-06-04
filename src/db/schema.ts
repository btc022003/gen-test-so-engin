import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const inspectionPoints = sqliteTable("inspection_points", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description"),
  checkMethod: text("check_method"),
  standard: text("standard"),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const inspectionRecords = sqliteTable("inspection_records", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  pointId: integer("point_id").notNull().references(() => inspectionPoints.id),
  inspector: text("inspector").notNull(),
  result: text("result").notNull(),
  remark: text("remark"),
  inspectedAt: text("inspected_at").notNull().$defaultFn(() => new Date().toISOString()),
  reportId: integer("report_id"),
});

export const reports = sqliteTable("reports", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  inspector: text("inspector").notNull(),
  location: text("location"),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
  status: text("status").notNull().$defaultFn(() => "draft"),
});

export type InsertInspectionPoint = typeof inspectionPoints.$inferInsert;
export type SelectInspectionPoint = typeof inspectionPoints.$inferSelect;
export type InsertInspectionRecord = typeof inspectionRecords.$inferInsert;
export type SelectInspectionRecord = typeof inspectionRecords.$inferSelect;
export type InsertReport = typeof reports.$inferInsert;
export type SelectReport = typeof reports.$inferSelect;
