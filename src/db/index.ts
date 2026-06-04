import { drizzle } from 'drizzle-orm/bun-sqlite';
import { Database } from 'bun:sqlite';
import { mkdirSync } from 'fs';
import { dirname } from 'path';
import * as schema from './schema';
import type { NewMachineStatus, NewDataPoint } from './schema';

export function initDatabase(dbPath: string) {
  const dbDir = dirname(dbPath);
  if (dbDir && dbDir !== '.') {
    mkdirSync(dbDir, { recursive: true });
  }

  const sqlite = new Database(dbPath);
  const db = drizzle(sqlite, { schema });

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS "machine_status" (
      "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
      "machine_id" text NOT NULL,
      "timestamp" integer NOT NULL,
      "running" integer NOT NULL,
      "spindle_speed" real,
      "feed_rate" real,
      "program_number" text,
      "tool_number" integer,
      "alarm_code" text,
      "alarm_message" text
    );
    CREATE TABLE IF NOT EXISTS "data_points" (
      "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
      "machine_id" text NOT NULL,
      "timestamp" integer NOT NULL,
      "key" text NOT NULL,
      "value" text NOT NULL,
      "unit" text
    );
  `);

  async function insertMachineStatus(data: NewMachineStatus) {
    return await db.transaction(async (tx) => {
      try {
        const result = await tx.insert(schema.machineStatus).values(data).returning();
        return result;
      } catch (error) {
        tx.rollback();
        throw error;
      }
    });
  }

  async function insertDataPoint(data: NewDataPoint) {
    return await db.transaction(async (tx) => {
      try {
        const result = await tx.insert(schema.dataPoints).values(data).returning();
        return result;
      } catch (error) {
        tx.rollback();
        throw error;
      }
    });
  }

  async function insertMachineStatusWithRollback(data: NewMachineStatus) {
    try {
      const result = await insertMachineStatus(data);
      return { success: true, data: result };
    } catch (error) {
      console.error('写入数据库失败，已回滚:', error instanceof Error ? error.message : String(error));
      return { success: false, error: error };
    }
  }

  const client = Object.assign(db, {
    insertMachineStatus,
    insertDataPoint,
    insertMachineStatusWithRollback,
  });

  return client;
}

export type DbClient = ReturnType<typeof initDatabase>;
