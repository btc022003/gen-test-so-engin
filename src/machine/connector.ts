import type { MachineConfig } from '../config';

export interface MachineStatus {
  machineId: string;
  running: boolean;
  spindleSpeed: number;
  feedRate: number;
  programNumber: string;
  toolNumber: number;
  alarmCode?: string;
  alarmMessage?: string;
}

export class MachineConnector {
  private config: MachineConfig;
  private connected: boolean;

  constructor(config: MachineConfig) {
    this.config = config;
    this.connected = false;
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (this.config.protocol === 'simulation') {
          this.connected = true;
          resolve();
        } else {
          reject(new Error('协议 ' + this.config.protocol + ' 暂未实现，请使用 simulation 模式'));
        }
      }, 500);
    });
  }

  async disconnect(): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.connected = false;
        resolve();
      }, 200);
    });
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.connect();
      await this.disconnect();
      return true;
    } catch {
      return false;
    }
  }

  async getStatus(): Promise<MachineStatus> {
    if (!this.connected) {
      throw new Error('机床未连接');
    }

    return {
      machineId: this.config.id,
      running: Math.random() > 0.3,
      spindleSpeed: Math.floor(Math.random() * 8000),
      feedRate: Math.floor(Math.random() * 5000),
      programNumber: 'O' + String(Math.floor(Math.random() * 9000 + 1000)),
      toolNumber: Math.floor(Math.random() * 20 + 1),
    };
  }

  isConnected(): boolean {
    return this.connected;
  }
}
