# 数控机床数据采集 CLI 工具

基于 Bun 运行时开发的数控机床数据采集命令行工具，支持多种 CNC 协议数据采集。

## 技术栈

- **运行时**: Bun
- **数据库**: SQLite + Drizzle ORM
- **配置文件**: TOML 格式
- **CLI 框架**: Commander.js

## 项目结构

```
├── bin/cli/
│   └── main.ts              # CLI 入口文件
├── src/
│   ├── index.ts             # 主入口文件
│   ├── config.ts            # 配置文件解析
│   ├── db/
│   │   ├── index.ts         # 数据库初始化
│   │   └── schema.ts        # 数据库 Schema 定义
│   └── machine/
│       └── connector.ts     # 机床连接模块
├── config.toml              # 配置文件示例
├── drizzle.config.ts        # Drizzle ORM 配置
├── package.json
└── readme.md
```

## 安装

### 环境要求

- Bun 1.0 或更高版本

### 安装依赖

```bash
bun install
```

## 快速开始

### 1. 配置文件

复制并修改 `config.toml`：

```toml
[machine]
id = "CNC-001"              # 机床ID
host = "127.0.0.1"          # 机床IP地址
port = 8080                 # 端口号
protocol = "simulation"     # 协议类型: simulation | mtconnect | focas | modbus
timeout = 5000              # 连接超时(毫秒)
retryInterval = 3000        # 重连间隔(毫秒)

[database]
path = "./data/cnc_data.db" # SQLite数据库路径
```

### 2. 初始化数据库

```bash
bun run db:generate
bun run db:migrate
```

### 3. 运行命令

#### 查看帮助

```bash
bun run src/index.ts --help
```

#### 查看版本

```bash
bun run src/index.ts --version
```

#### 采集数据

```bash
bun run src/index.ts collect
```

指定配置文件路径：

```bash
bun run src/index.ts collect --config ./custom-config.toml
```

#### 检查连接状态

```bash
bun run src/index.ts status
```

#### 查询历史数据

```bash
bun run src/index.ts query
```

限制返回条数：

```bash
bun run src/index.ts query --limit 20
```

## 命令说明

### `collect`

开始采集机床数据并存储到数据库。

**选项：**
- `-c, --config <path>` - 配置文件路径，默认 `config.toml`

### `status`

检查机床连接状态。

**选项：**
- `-c, --config <path>` - 配置文件路径，默认 `config.toml`

## 数据库 Schema

### machine_status 表

机床状态数据表：

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 主键 |
| machine_id | TEXT | 机床ID |
| timestamp | TIMESTAMP | 采集时间 |
| running | BOOLEAN | 是否运行中 |
| spindle_speed | REAL | 主轴转速 |
| feed_rate | REAL | 进给速率 |
| program_number | TEXT | 程序号 |
| tool_number | INTEGER | 刀具号 |
| alarm_code | TEXT | 报警代码 |
| alarm_message | TEXT | 报警信息 |

### data_points 表

通用数据点表：

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 主键 |
| machine_id | TEXT | 机床ID |
| timestamp | TIMESTAMP | 采集时间 |
| key | TEXT | 数据键名 |
| value | TEXT | 数据值 |
| unit | TEXT | 单位 |

## 开发

### 开发模式

```bash
bun run dev
```

### 数据库操作

生成迁移文件：

```bash
bun run db:generate
```

执行迁移：

```bash
bun run db:migrate
```

## 协议支持

当前版本支持的协议：

- [x] **Simulation** - 模拟模式（用于开发测试）
- [ ] MTConnect
- [ ] FOCAS (Fanuc)
- [ ] Modbus TCP

## 本轮完成功能

- ✅ 项目骨架搭建
- ✅ CLI 基础命令（--help、--version）
- ✅ TOML 配置文件解析
- ✅ SQLite + Drizzle ORM 基础配置
- ✅ 模拟机床连接和状态获取
- ✅ 基础错误处理

## 后续计划

- 真实机床通信协议实现
- 多线程/并发采集
- CSV/Excel 数据导出
- 报警逻辑处理
- 数据可视化

## License

MIT
