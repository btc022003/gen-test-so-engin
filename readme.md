# 设备巡检报告生成 CLI 工具

## 项目简介

本工具是一个基于命令行的设备巡检报告生成系统，旨在帮助运维人员高效地完成设备巡检数据的录入、存储和报告生成工作。通过交互式问答的方式引导巡检人员逐项完成点检项目的录入，自动生成格式化的 HTML 巡检报告。

**核心功能**：

- **巡检点位管理**：支持按类别组织多个巡检点位，内置电气系统、机械系统、安全设施、环境监测四大类共 7 个默认点检项目
- **交互式录入**：通过清晰的命令行提示，逐项录入检查结果，支持正常/异常/停用/待观察四种状态
- **报告生成**：基于 EJS 模板自动生成美观的 HTML 格式巡检报告，包含汇总统计和明细表
- **数据持久化**：所有巡检数据存储在本地 SQLite 数据库中，支持历史报告追溯

## 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| **Bun** | 1.x | JavaScript/TypeScript 运行时，替代 Node.js，提供更快的启动速度和更好的性能 |
| **bun:sqlite** | 内置 | Bun 原生内置的 SQLite 驱动，零依赖、高性能，替代 better-sqlite3 |
| **Drizzle ORM** | 0.45.x | 类型安全的 TypeScript ORM，支持 bun-sqlite 驱动，提供流畅的查询构建 API |
| **EJS** | 6.x | 嵌入式 JavaScript 模板引擎，用于生成 HTML 格式的巡检报告 |
| **Commander.js** | 15.x | 命令行参数解析框架，用于构建 CLI 命令和子命令 |
| **@inquirer/prompts** | 8.x | 交互式命令行提示库，提供美观的问答式录入体验 |
| **Chalk** | 5.x | 终端字符串着色工具，增强命令行输出的可读性 |

## 目录结构说明

```
bin/cli/main.ts           # CLI 可执行入口（已添加 +x 权限）
src/index.ts              # 主入口文件（bun run src/index.ts）
src/commands/index.ts      # 命令汇总，创建 Commander Program 实例
src/commands/init.ts       # init 命令：数据库初始化 + 默认点位加载
src/commands/inspect.ts    # inspect 命令：交互式巡检录入
src/commands/report.ts     # report 命令：生成 HTML 报告
src/commands/config.ts     # config 命令：查看巡检点位配置
src/db/index.ts            # 数据库连接管理、表结构初始化
src/db/schema.ts           # Drizzle ORM 数据模型定义（3 张表）
src/db/seed.ts             # 默认巡检点位数据种子
src/prompts/inspection.ts  # 巡检录入问答流程控制
src/report/generator.ts    # EJS 模板渲染、报告输出
src/types/ejs.d.ts         # EJS 模块类型补充声明
config/inspection.json     # 默认巡检点位配置（可自定义）
templates/report.ejs       # HTML 报告模板（EJS 语法）
data/                      # SQLite 数据库文件（运行 init 后自动生成）
output/                    # 生成的报告输出目录（运行 report 后自动生成）
drizzle.config.ts          # Drizzle Kit 配置（用于数据库迁移）
tsconfig.json              # TypeScript 编译配置
package.json               # 项目依赖和脚本配置
```

## 初始化命令

### 1. 安装依赖

```bash
cd /path/to/project
bun install
```

Bun 会自动读取 package.json 并安装所有依赖，安装速度远快于 npm/yarn。

### 2. 初始化数据库

```bash
bun run src/index.ts init
```

执行效果：

1. 在 data/ 目录创建 inspection.db SQLite 数据库文件
2. 自动创建三张核心表：inspection_points、inspection_records、reports
3. 从 config/inspection.json 加载默认巡检点位（4 类 7 项）
4. 输出加载结果统计

### 3. 验证安装

```bash
bun run src/index.ts --version   # 查看版本，输出 0.1.0
bun run src/index.ts --help      # 查看帮助
bun run src/index.ts config      # 查看巡检点位
```

## 核心命令用法

### 1. inspect - 交互式巡检录入

```bash
bun run src/index.ts inspect
```

| 选项 | 说明 | 示例 |
|------|------|------|
| -c, --category | 按类别筛选巡检点位 | bun run src/index.ts inspect -c 电气系统 |
| -i, --inspector | 预先指定巡检人姓名 | bun run src/index.ts inspect -i 张三 |

录入流程：

1. 输入巡检人姓名（如未通过 -i 指定）
2. 输入巡检位置（如：一号机房、A 车间）
3. 输入报告标题（默认为当前日期）
4. 按类别分组，逐项回答每个巡检点的检查结果：正常 / 异常 / 停用 / 待观察
5. 可选择性添加备注信息
6. 录入完成后显示汇总统计和报告编号

运行示例：

    $ bun run src/index.ts inspect
    ? 请输入巡检人姓名：张三
    ? 请输入巡检位置：一号机房
    ? 请输入报告标题：设备巡检报告 - 2026/06/04

    ========== 开始巡检录入 ==========

    【电气系统】
    ▶ 配电柜运行状态
      描述: 检查配电柜指示灯、仪表读数是否正常
      检查方法: 目视检查
      标准: 指示灯正常，仪表读数在额定范围内

    ?  配电柜运行状态 检查结果：正常
    ?  备注（可直接回车跳过）：一切正常

    ...（逐项录入）...

    ========== 巡检录入完成 ==========
    报告编号: 1
    巡检人: 张三
    巡检位置: 一号机房
    汇总: 共7项 | 正常5项 | 异常2项

### 2. report - 生成巡检报告

```bash
bun run src/index.ts report
```

默认生成最近一次巡检的报告，输出到 ./output/report.html

| 选项 | 说明 | 示例 |
|------|------|------|
| -r, --report-id | 指定报告 ID 生成 | bun run src/index.ts report -r 1 |
| -o, --output | 指定输出文件路径 | bun run src/index.ts report -o ./reports/20260604.html |

报告内容：

- 报告抬头：标题、巡检人、位置、日期、报告编号
- 汇总统计：正常/异常/停用/待观察各项数量
- 明细表格：按类别分组展示所有巡检项的检查结果和备注
- 页脚：生成时间、工具标识

查看报告：

    open ./output/report.html

### 3. config - 查看巡检点位配置

```bash
bun run src/index.ts config
```

| 选项 | 说明 | 示例 |
|------|------|------|
| -l, --list | 列出所有巡检点位（默认行为） | bun run src/index.ts config -l |
| -c, --category | 按类别筛选显示 | bun run src/index.ts config -c 安全设施 |

输出示例：

    【电气系统】
      1. 配电柜运行状态
         描述: 检查配电柜指示灯、仪表读数是否正常
         检查方法: 目视检查
         标准: 指示灯正常，仪表读数在额定范围内
      2. 电缆接头温度
         描述: 检查电缆接头是否有发热现象
         检查方法: 红外测温仪
         标准: 温度不超过70°C

### 4. 全局命令运行

bin/cli/main.ts 已添加可执行权限（+x），支持以下方式运行：

    ./bin/cli/main.ts --version

创建全局软链接（推荐）：

    cd /path/to/project
    bun link
    inspect --help
    inspect init
    inspect inspect
    inspect report

## 技术决策备注

### 1. 为什么使用 bun:sqlite 而非 better-sqlite3？

问题：项目初期使用 better-sqlite3，但在 Bun 运行时遇到原生绑定加载错误：

    error: Could not locate the bindings file...

原因：better-sqlite3 是为 Node.js 编译的原生模块，其原生绑定与 Bun 的 JavaScript 引擎不兼容。

解决方案：使用 Bun 原生内置的 bun:sqlite 模块，配合 Drizzle ORM 的 drizzle-orm/bun-sqlite 驱动。

优势：

- 零依赖、零编译，开箱即用
- 完全由 Bun 官方维护，兼容性有保障
- 性能与 better-sqlite3 相当甚至更优
- 支持完整的 SQLite 特性（WAL 模式、预处理语句等）

代码变更：

    // 原方案（不可用）
    import Database from "better-sqlite3";
    import { drizzle } from "drizzle-orm/better-sqlite3";

    // 新方案（推荐）
    import { Database } from "bun:sqlite";
    import { drizzle } from "drizzle-orm/bun-sqlite";

### 2. 为什么路径解析使用 process.cwd() 而非 import.meta.dir？

问题：Bun 的 import.meta.dir 在某些场景下（特别是通过软链接或全局命令调用时）返回的路径可能与预期不一致，导致资源文件（配置、模板）找不到。

解决方案：统一使用 process.cwd() 作为基准路径解析所有资源文件。

适用文件：

- src/db/index.ts - 数据库路径
- src/db/seed.ts - 配置文件路径
- src/report/generator.ts - 模板文件路径

### 3. 为什么选择 EJS 作为模板引擎？

考虑因素：

1. 简单易学：EJS 使用纯 JavaScript 语法，学习成本低
2. 功能完整：支持循环、条件判断、变量输出等所有模板需要的功能
3. 性能优秀：EJS 编译速度快，运行时性能好
4. 社区活跃：长期维护，文档完善

替代方案：Handlebars 也是可选方案，但 EJS 的语法更灵活，适合复杂的报告模板。

### 4. 数据模型设计说明

三张核心表的关系：

    reports (1) ────> inspection_records (N) ────> inspection_points (1)

- inspection_points：静态配置表，存储所有巡检点位的元数据
- reports：每次巡检生成一条报告记录，作为巡检记录的分组依据
- inspection_records：动态数据表，存储每个巡检点的具体检查结果

设计优势：

- 点位配置与巡检记录分离，支持点位配置的独立维护
- 通过报告 ID 关联一次完整的巡检任务，便于历史追溯
- 支持同一巡检点位在不同报告中的多次记录

## 数据模型

### inspection_points（巡检点位表）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT | 点位唯一标识 |
| name | TEXT | NOT NULL | 点位名称 |
| category | TEXT | NOT NULL | 所属类别（如：电气系统） |
| description | TEXT | NULLABLE | 点位详细描述 |
| check_method | TEXT | NULLABLE | 检查方法说明 |
| standard | TEXT | NULLABLE | 合格标准说明 |
| created_at | TEXT | NOT NULL | 创建时间（ISO 格式） |

### inspection_records（巡检记录表）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT | 记录唯一标识 |
| point_id | INTEGER | NOT NULL, FOREIGN KEY | 关联的巡检点位 ID |
| inspector | TEXT | NOT NULL | 巡检人姓名 |
| result | TEXT | NOT NULL | 检查结果（正常/异常/停用/待观察） |
| remark | TEXT | NULLABLE | 备注信息 |
| inspected_at | TEXT | NOT NULL | 巡检时间（ISO 格式） |
| report_id | INTEGER | NULLABLE | 关联的报告 ID |

### reports（报告表）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT | 报告唯一标识 |
| title | TEXT | NOT NULL | 报告标题 |
| inspector | TEXT | NOT NULL | 巡检人姓名 |
| location | TEXT | NULLABLE | 巡检位置 |
| created_at | TEXT | NOT NULL | 创建时间（ISO 格式） |
| status | TEXT | NOT NULL DEFAULT 'draft' | 报告状态（draft/in_progress/completed） |

## 默认巡检点位

项目内置以下巡检点位（定义在 config/inspection.json）：

| 类别 | 点位 | 检查方法 | 标准 |
|------|------|----------|------|
| 电气系统 | 配电柜运行状态 | 目视检查 | 指示灯正常，仪表读数在额定范围内 |
| 电气系统 | 电缆接头温度 | 红外测温仪 | 温度不超过70°C |
| 机械系统 | 轴承温度及振动 | 测温仪+振动检测仪 | 温度≤65°C，振动值在允许范围内 |
| 机械系统 | 润滑系统 | 目视检查+油标读数 | 油位正常、油质清洁、无泄漏 |
| 安全设施 | 消防器材 | 目视检查 | 压力在绿区、在有效期内、位置正确 |
| 安全设施 | 安全标识 | 目视检查 | 标识完好、内容清晰、位置正确 |
| 环境监测 | 温湿度 | 温湿度计读数 | 温度18-28°C，湿度40%-70% |

修改 config/inspection.json 后重新运行 init 命令即可加载新的点位配置（需先清空 data/ 目录）。

## 工作流程

    bun install ──▶ bun run src/index.ts init ──▶ bun run src/index.ts inspect ──▶ bun run src/index.ts report
        │                      │                           │                              │
        ▼                      ▼                           ▼                              ▼
     安装依赖             创建数据库                   交互式录入                    生成 HTML
                        加载默认点位                  巡检数据                      报告文件

## 脚本速查

package.json 中已配置以下便捷脚本：

| 脚本 | 对应命令 | 说明 |
|------|----------|------|
| bun start | bun run src/index.ts | 运行主入口 |
| bun init | bun run src/index.ts init | 初始化数据库 |
| bun inspect | bun run src/index.ts inspect | 开始巡检录入 |
| bun report | bun run src/index.ts report | 生成报告 |
| bun config | bun run src/index.ts config | 查看点位配置 |
| bun db:generate | drizzle-kit generate | 生成数据库迁移 |
| bun db:migrate | drizzle-kit migrate | 执行数据库迁移 |
