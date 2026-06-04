# 生产日志分析 CLI 工具

基于 Bun 运行时开发的生产日志分析命令行工具，支持多格式日志解析、过滤和数据存储。

## 技术栈

- **运行时**: Bun
- **数据库**: SQLite + Drizzle ORM
- **日志格式**: JSON (第一轮), CSV / 正则 (后续扩展)

## 快速开始

### 环境要求

- Bun >= 1.3.0

### 安装依赖

```bash
bun install
```

### 基础命令

```bash
# 查看帮助
bun run src/index.ts --help
bun run src/index.ts -h

# 查看版本
bun run src/index.ts --version
bun run src/index.ts -v

# 解析日志文件
bun run src/index.ts ./sample.log

# 按级别过滤 (显示 >= 指定级别的日志)
bun run src/index.ts --level error ./sample.log
bun run src/index.ts --level warn ./sample.log

# 按关键词搜索 (匹配 message 字段)
bun run src/index.ts --keyword "Database" ./sample.log
bun run src/index.ts --keyword "database" --ignore-case ./sample.log

# 按时间范围过滤 (ISO 格式)
bun run src/index.ts --start-time 2025-06-04T08:00:10Z ./sample.log
bun run src/index.ts --end-time 2025-06-04T08:00:30Z ./sample.log
bun run src/index.ts --start-time 2025-06-04T08:00:10Z --end-time 2025-06-04T08:00:20Z ./sample.log

# 组合过滤 (AND 逻辑)
bun run src/index.ts --level error --keyword "connection" --ignore-case ./sample.log
bun run src/index.ts --start-time 2025-06-04T08:00:15Z --level error --keyword "failed" ./sample.log
```

## 项目结构

```
.
├── bin/
│   └── cli/
│       └── main.ts          # CLI 可执行入口
├── src/
│   ├── cli/
│   │   └── parseArgs.ts     # 命令行参数解析
│   ├── filters/
│   │   ├── index.ts             # 过滤器注册与调度
│   │   ├── LevelFilter.ts       # 按日志级别过滤
│   │   ├── KeywordFilter.ts     # 按关键词搜索过滤
│   │   └── TimeRangeFilter.ts   # 按时间范围过滤
│   ├── parsers/
│   │   ├── index.ts         # 解析器注册与自动检测
│   │   └── JSONLogParser.ts # JSON 格式日志解析器
│   ├── types/
│   │   └── index.ts         # 类型定义与接口
│   └── index.ts             # 主入口文件
├── sample.log               # 示例日志文件
├── package.json
├── tsconfig.json
└── README.md
```

## 核心架构

### 解析器接口

所有日志解析器实现 `LogParser` 接口，便于后续扩展更多格式：

```typescript
interface LogParser {
  name: string;                     // 解析器名称
  detect(content: string): boolean; // 自动检测格式
  parse(content: string): LogEntry[]; // 解析内容
}
```

### 过滤器接口

所有过滤器实现 `LogFilter` 接口：

```typescript
interface LogFilter {
  name: string;
  apply(entries: LogEntry[], options: Record<string, unknown>): LogEntry[];
}
```

### 日志条目结构

```typescript
interface LogEntry {
  timestamp: string;
  level: "debug" | "info" | "warn" | "error" | "fatal";
  message: string;
  source?: string;
  [key: string]: unknown; // 支持额外自定义字段
}
```

## 第一轮完成功能

- [x] CLI 入口与基础命令 (`--help`, `--version`)
- [x] JSON 格式日志解析器 (`JSONLogParser`)
- [x] 自动检测日志格式
- [x] 按日志级别过滤 (`--level`)
- [x] 彩色终端输出
- [x] 解析器与过滤器接口设计，便于扩展

## 后续规划

- [ ] CSV 格式解析器
- [ ] 正则表达式解析器
- [ ] SQLite 数据存储 (Drizzle ORM)
- [ ] 管道输入支持
- [ ] HTML / Markdown 报表生成
- [ ] 异常模式识别
