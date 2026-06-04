import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const machineStatus = sqliteTable('machine_status', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  machineId: text('machine_id').notNull(),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
  running: integer('running', { mode: 'boolean' }).notNull(),
  spindleSpeed: real('spindle_speed'),
  feedRate: real('feed_rate'),
  programNumber: text('program_number'),
  toolNumber: integer('tool_number'),
  alarmCode: text('alarm_code'),
  alarmMessage: text('alarm_message'),
});

export const dataPoints = sqliteTable('data_points', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  machineId: text('machine_id').notNull(),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
  key: text('key').notNull(),
  value: text('value').notNull(),
  unit: text('unit'),
});

export type MachineStatus = typeof machineStatus.$inferSelect;
export type NewMachineStatus = typeof machineStatus.$inferInsert;
export type DataPoint = typeof dataPoints.$inferSelect;
export type NewDataPoint = typeof dataPoints.$inferInsert;
