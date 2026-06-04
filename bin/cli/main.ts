#!/usr/bin/env bun

import { Command } from 'commander';
import { version } from '../../package.json';
import { loadConfig } from '../../src/config';
import { MachineConnector } from '../../src/machine/connector';
import { initDatabase } from '../../src/db';
import { machineStatus } from '../../src/db/schema';

const program = new Command();

program
  .name('cnc-collector')
  .description('数控机床数据采集CLI工具')
  .version(version, '-v, --version', '输出版本号')
  .helpOption('-h, --help', '显示帮助信息');

program
  .command('collect')
  .description('开始采集机床数据')
  .option('-c, --config <path>', '配置文件路径', 'config.toml')
  .action(async (options) => {
    try {
      console.log('正在加载配置文件...');
      const config = await loadConfig(options.config);
      console.log('配置文件加载成功');

      console.log('正在初始化数据库...');
      const db = initDatabase(config.database.path);
      console.log('数据库初始化成功');

      console.log('正在连接机床...');
      const connector = new MachineConnector(config.machine);
      await connector.connect();
      console.log('机床连接成功');

      const status = await connector.getStatus();
      console.log('\n机床状态:');
      console.log(`  机床ID: ${status.machineId}`);
      console.log(`  运行状态: ${status.running ? '运行中' : '已停止'}`);
      console.log(`  主轴转速: ${status.spindleSpeed} RPM`);
      console.log(`  进给速率: ${status.feedRate} mm/min`);
      console.log(`  程序号: ${status.programNumber}`);

      console.log('\n正在写入数据库...');
      try {
        const result = await db.insert(machineStatus).values({
          ...status,
          timestamp: new Date(),
        }).returning();
        console.log(`数据库写入成功，记录ID: ${result[0].id}`);
      } catch (dbError) {
        console.error('数据库写入失败，正在回滚...');
        try {
          await connector.disconnect();
        } catch (disconnectError) {
          console.error('断开机床连接失败:', disconnectError instanceof Error ? disconnectError.message : String(disconnectError));
        }
        throw new Error(`数据写入失败: ${dbError instanceof Error ? dbError.message : String(dbError)}`);
      }

      await connector.disconnect();
      console.log('\n采集完成');
    } catch (error) {
      console.error('错误:', error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

program
  .command('status')
  .description('检查机床连接状态')
  .option('-c, --config <path>', '配置文件路径', 'config.toml')
  .action(async (options) => {
    try {
      const config = await loadConfig(options.config);
      const connector = new MachineConnector(config.machine);
      
      console.log('正在检查机床连接...');
      const isConnected = await connector.testConnection();
      
      if (isConnected) {
        console.log('✓ 机床连接正常');
      } else {
        console.log('✗ 机床连接失败');
        process.exit(1);
      }
    } catch (error) {
      console.error('错误:', error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

program.parse();
