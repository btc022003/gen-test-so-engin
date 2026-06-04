import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import * as schema from "./schema";
import type { SelectReport } from "./schema";
import path from "path";
import fs from "fs";
import { desc, eq } from "drizzle-orm";

const DB_DIR = path.resolve(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "inspection.db");

let _db: ReturnType<typeof drizzle> | null = null;

export function getDb() {
  if (_db) return _db;

  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const sqlite = new Database(DB_PATH);
  sqlite.exec("PRAGMA journal_mode = WAL;");
  _db = drizzle(sqlite, { schema });
  return _db;
}

export function initDb() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const sqlite = new Database(DB_PATH);
  sqlite.exec("PRAGMA journal_mode = WAL;");
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS inspection_points (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      check_method TEXT,
      standard TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS inspection_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      point_id INTEGER NOT NULL REFERENCES inspection_points(id),
      inspector TEXT NOT NULL,
      result TEXT NOT NULL,
      remark TEXT,
      inspected_at TEXT NOT NULL,
      report_id INTEGER
    );

    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      inspector TEXT NOT NULL,
      location TEXT,
      created_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft'
    );
  `);
  sqlite.close();
}

export async function getOrCreateCurrentReport(reportId?: number): Promise<SelectReport | null> {
  const db = getDb();

  if (reportId) {
    const rows = await db.select().from(schema.reports).where(eq(schema.reports.id, reportId));
    return rows[0] ?? null;
  }

  const allReports = await db.select().from(schema.reports).orderBy(desc(schema.reports.id)).limit(1);

  if (allReports.length > 0) {
    return allReports[0]!;
  }

  const result = await db
    .insert(schema.reports)
    .values({
      title: `设备巡检报告 - ${new Date().toLocaleDateString("zh-CN")}`,
      inspector: "系统",
      location: "",
      status: "draft",
    })
    .returning();

  return result[0] ?? null;
}
