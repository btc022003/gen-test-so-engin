import { parse } from 'smol-toml';

export interface MachineConfig {
  id: string;
  host: string;
  port: number;
  protocol: 'mtconnect' | 'focas' | 'modbus' | 'simulation';
  timeout: number;
  retryInterval: number;
}

export interface DatabaseConfig {
  path: string;
}

export interface Config {
  machine: MachineConfig;
  database: DatabaseConfig;
}

const defaultConfig: Config = {
  machine: {
    id: 'CNC-001',
    host: '127.0.0.1',
    port: 8080,
    protocol: 'simulation',
    timeout: 5000,
    retryInterval: 3000,
  },
  database: {
    path: './data/cnc_data.db',
  },
};

export async function loadConfig(configPath: string): Promise<Config> {
  try {
    const file = Bun.file(configPath);
    const exists = await file.exists();
    
    if (!exists) {
      console.warn(`配置文件 ${configPath} 不存在，使用默认配置`);
      return defaultConfig;
    }

    const content = await file.text();
    const parsed = parse(content) as Record<string, unknown>;

    const machine = {
      ...defaultConfig.machine,
      ...(parsed.machine as Partial<MachineConfig>),
    };

    const database = {
      ...defaultConfig.database,
      ...(parsed.database as Partial<DatabaseConfig>),
    };

    const config: Config = {
      machine,
      database,
    };

    validateConfig(config);
    return config;
  } catch (error) {
    if (error instanceof Error && error.name === 'SyntaxError') {
      throw new Error(`配置文件格式错误: ${error.message}`);
    }
    throw new Error(`加载配置文件失败: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function validateConfig(config: Config): void {
  const errors: string[] = [];

  if (!config.machine.id) {
    errors.push('machine.id 不能为空');
  }
  if (!config.machine.host) {
    errors.push('machine.host 不能为空');
  }
  if (config.machine.port <= 0 || config.machine.port > 65535) {
    errors.push('machine.port 必须在 1-65535 之间');
  }
  if (!['mtconnect', 'focas', 'modbus', 'simulation'].includes(config.machine.protocol)) {
    errors.push('machine.protocol 必须是 mtconnect、focas、modbus 或 simulation');
  }

  if (errors.length > 0) {
    throw new Error(`配置验证失败:\n  - ${errors.join('\n  - ')}`);
  }
}
