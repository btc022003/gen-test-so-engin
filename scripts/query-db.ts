#!/usr/bin/env bun

import { initDatabase } from '../src/db';
import { machineStatus } from '../src/db/schema';
import { desc } from 'drizzle-orm';

const db = initDatabase('./data/cnc_data.db');

const records = await db.select().from(machineStatus).orderBy(desc(machineStatus.id)).limit(5);

console.log('最近5条机床状态记录:');
console.log('='.repeat(60));

for (const record of records) {
  console.log(`
ID: ${record.id}
机床ID: ${record.machineId}
时间: ${new Date(record.timestamp).toLocaleString()}
运行状态: ${record.running ? '运行中' : '已停止'}
主轴转速: ${record.spindleSpeed} RPM
进给速率: ${record.feedRate} mm/min
程序号: ${record.programNumber}
刀具号: ${record.toolNumber}
`.trim());
  console.log('-'.repeat(60));
}

console.log(`\n总计: ${records.length} 条记录`);
