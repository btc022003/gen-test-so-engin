# 条码编码转换 CLI 工具

基于 Bun 运行时的命令行条码生成工具，支持常见的条码格式生成图片输出。

## 项目简介

本工具是一个条码编码转换 CLI 工具，旨在帮助用户快速生成各种格式的条码图片。支持一维条码（Code128）和二维码（QR Code），输出 PNG 图片格式。工具设计简洁，易于扩展，后续将逐步支持更多条码格式（EAN-13、DataMatrix 等）和更多输出方式（打印指令、SVG 等）。

**核心功能说明**：

- 支持多种条码格式生成（当前支持 QR Code、Code128）
- 可指定输出文件路径，支持绝对路径和相对路径
- 自动创建输出目录，无需手动创建文件夹
- 统一的命令行接口和错误处理机制
- 清晰的终端输出反馈（彩色提示、成功/失败状态）
- 类型安全的 TypeScript 实现，代码可维护性高

**设计理念**：

- 模块化架构：命令层与生成器层分离，便于新增条码类型
- 依赖最小化：使用成熟稳定的 npm 包，避免过度封装
- 扩展友好：每种条码类型独立为一个生成器文件，新增格式只需新增文件并注册
- 用户体验优先：错误信息清晰，帮助信息完整，示例丰富

## 当前支持的条码类型

| 类型标识 | 条码名称 | 说明 | 适用场景 |
|----------|----------|------|----------|
| **qrcode** | QR Code（二维码） | 支持大容量数据，纠错等级可选 | 网址、文本、名片、WiFi 配置等复杂信息 |
| **code128** | Code128（一维条码） | 高密度一维条码，支持完整 ASCII 字符集 | 物流标签、库存管理、产品编码、序列号 |

**计划支持格式**：

- EAN-13（商品条码，13 位数字）
- DataMatrix（数据矩阵码，常用于工业领域）
- UPC-A（商品条码，12 位数字）
- Code39（通用一维条码）

## 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| **Bun** | 1.x | JavaScript/TypeScript 运行时，替代 Node.js，提供更快的启动速度 |
| **TypeScript** | 5.7.x | 类型安全的 JavaScript 超集，提升代码可维护性 |
| **Commander.js** | 13.x | 命令行参数解析框架，用于构建 CLI 命令和子命令 |
| **qrcode** | 1.5.x | QR Code 生成库，支持 PNG/SVG 等多种输出格式 |
| **bwip-js** | 4.11.x | 通用条码生成库，支持 100+ 条码格式，输出 PNG buffer |
| **Chalk** | 5.x | 终端字符串着色工具，增强命令行输出的可读性 |

## 项目结构

```
├── bin/
│   └── cli/
│       └── main.ts              # CLI 可执行入口（可直接运行：./bin/cli/main.ts --help）
├── src/
│   ├── index.ts                 # 主入口文件（bun run src/index.ts）
│   ├── commands/                # 命令注册模块
│   │   ├── index.ts             #   命令汇总，创建 Commander Program 实例
│   │   └── generate.ts          #   generate 命令：条码生成核心逻辑，参数解析与错误处理
│   └── generators/              # 条码生成器模块
│       ├── qrcode.ts            #   QR Code 生成器，基于 qrcode 库，输出 PNG 图片
│       └── code128.ts           #   Code128 生成器，基于 bwip-js 库，输出 PNG 图片
├── output/                      # 生成的条码图片默认输出目录
├── data/                        # 历史遗留数据目录（巡检报告项目）
├── package.json                 # 项目依赖和脚本配置
├── tsconfig.json                # TypeScript 编译配置
├── bun.lock                     # Bun 依赖锁定文件
└── README.md                    # 项目说明文档（本文件）
```

**模块说明**：

- **bin/cli/main.ts**：CLI 可执行入口文件，第一行包含 shebang `#!/usr/bin/env bun`，可直接运行
- **src/index.ts**：主入口，与 bin/cli/main.ts 功能一致，通过 `bun run src/index.ts` 调用
- **src/commands/index.ts**：创建 Commander.js 的 Program 实例，注册所有子命令
- **src/commands/generate.ts**：实现 `generate` 子命令，负责参数解析、类型校验、分发到具体生成器
- **src/generators/qrcode.ts**：QR Code 生成器实现，导出 `generateQrCode()` 函数
- **src/generators/code128.ts**：Code128 生成器实现，导出 `generateCode128()` 函数

## 初始化命令

### 1. 安装依赖

进入项目根目录，执行 `bun install` 安装所有依赖：

```bash
cd /path/to/project
bun install
```

**说明**：Bun 会自动读取 `package.json` 并安装所有依赖。相较于 npm/yarn，Bun 的安装速度通常快 10-100 倍。

### 2. 验证安装

安装完成后，运行以下命令验证安装是否成功：

```bash
# 查看版本号
bun run src/index.ts --version
# 预期输出：0.1.0

# 查看全局帮助信息
bun run src/index.ts --help

# 查看 generate 命令的详细帮助
bun run src/index.ts generate --help
```

如果以上命令均能正常执行并输出预期内容，说明安装成功。

## 基础命令示例

### --version - 查看版本号

```bash
bun run src/index.ts --version
# 输出：
# 0.1.0
```

### --help - 查看全局帮助

```bash
bun run src/index.ts --help
```

**输出**：
```
Usage: barcode [options] [command]

条码编码转换 CLI 工具 - 支持常见条码格式生成与输出

Options:
  -V, --version       output the version number
  -h, --help          display help for command

Commands:
  generate [options]  生成条码图片
  help [command]      display help for command
```

### generate - 生成条码图片

**基本用法**：

```bash
bun run src/index.ts generate --type <type> --data <content> --output <path>
```

**命令选项**：

| 选项 | 简写 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| `--type` | `-t` | 是 | 条码类型（qrcode / code128） | `--type qrcode` |
| `--data` | `-d` | 是 | 要编码的数据内容 | `--data "hello"` |
| `--output` | `-o` | 否 | 输出文件路径（默认: ./output/barcode.png） | `--output result.png` |
| `--width` | `-w` | 否 | 图片宽度像素（默认: 300，仅 QR Code 有效） | `--width 500` |

**查看 generate 命令帮助**：

```bash
bun run src/index.ts generate --help
```

**输出**：
```
Usage: barcode generate [options]

生成条码图片

Options:
  -t, --type <type>    条码类型（当前支持: qrcode, code128）
  -d, --data <data>    要编码的数据内容
  -o, --output <path>  输出文件路径 (default: "./output/barcode.png")
  -w, --width <width>  图片宽度（像素，仅 QR Code 有效） (default: "300")
  -h, --help           display help for command
```

## 条码类型使用示例

### 1. QR Code 使用示例

QR Code 是一种二维条码，支持大容量数据存储，广泛应用于网址分享、支付、名片交换等场景。

**生成默认尺寸的二维码**：

```bash
bun run src/index.ts generate --type qrcode --data "https://example.com"
# 输出到默认路径：./output/barcode.png
```

**指定输出路径和宽度**：

```bash
bun run src/index.ts generate -t qrcode -d "hello world" -o ./my-qr.png -w 500
```

**编码中文内容**：

```bash
bun run src/index.ts generate -t qrcode -d "你好，世界" -o ./chinese-qr.png
```

**输出示例**：

```
条码类型: qrcode
编码数据: hello world
输出路径: /Users/yuluo/Desktop/tmp-project/trae-solo-coder-1/my-qr.png
✔ 条码生成成功: /Users/yuluo/Desktop/tmp-project/trae-solo-coder-1/my-qr.png
```

生成的 QR Code 为 500×500 像素 PNG 图片，纠错等级为 M（中等纠错，可恢复 15% 数据）。

### 2. Code128 使用示例

Code128 是一种高密度的一维条码，支持完整的 ASCII 字符集，广泛应用于物流、仓储、零售等领域。

**生成 Code128 条码**：

```bash
bun run src/index.ts generate --type code128 --data "HELLO-123" --output code128.png
```

**商品编码示例**：

```bash
bun run src/index.ts generate -t code128 -d "SKU-A001-2024" -o ./sku-label.png
```

**长文本编码示例**：

```bash
bun run src/index.ts generate -t code128 -d "ORDER-2026-06-04-00001" -o ./order-label.png
```

**输出示例**：

```
条码类型: code128
编码数据: HELLO-123
输出路径: /Users/yuluo/Desktop/tmp-project/trae-solo-coder-1/code128.png
✔ 条码生成成功: /Users/yuluo/Desktop/tmp-project/trae-solo-coder-1/code128.png
```

生成的 Code128 条码包含底部可读文字，默认参数为 scale=2、height=10mm。默认输出的图片尺寸约为 268×74 像素（取决于编码内容长度）。

## 使用 bin 入口运行

`bin/cli/main.ts` 已配置 shebang，可直接执行：

```bash
# 查看帮助
./bin/cli/main.ts --help

# 生成 QR Code
./bin/cli/main.ts generate -t qrcode -d "test" -o ./output/test-qr.png

# 生成 Code128
./bin/cli/main.ts generate -t code128 -d "TEST-001" -o ./output/test-code128.png
```

如果希望在任何位置使用 `barcode` 命令，可以创建全局软链接：

```bash
cd /path/to/project
bun link
# 然后可以在任何位置使用：
barcode --help
barcode generate -t qrcode -d "hello" -o result.png
```

## 工作流程

```
bun install ──▶ bun run src/index.ts generate --type qrcode --data "hello" --output result.png
    │                                    │
    ▼                                    ▼
 安装依赖                           生成 PNG 图片
                                    输出到指定路径
```

**详细流程**：

1. **参数解析**：Commander.js 解析命令行参数，校验必填项
2. **类型校验**：验证 `--type` 是否为支持的条码类型
3. **路径解析**：将输出路径解析为绝对路径，提取输出目录
4. **目录创建**：如输出目录不存在，自动递归创建
5. **生成器调用**：根据条码类型调用对应的生成器函数
6. **文件写入**：生成器输出 PNG buffer 并写入文件
7. **结果反馈**：成功时输出生成路径，失败时输出错误信息并退出

## 脚本速查

`package.json` 中已配置以下便捷脚本：

| 脚本 | 对应命令 | 说明 |
|------|----------|------|
| `bun start` | `bun run src/index.ts` | 运行主入口（查看帮助） |
| `bun generate` | `bun run src/index.ts generate` | 生成条码（需补充参数） |

## 常见问题

**Q: Code128 支持哪些字符？**

A: Code128 支持完整 ASCII 字符集，包括字母、数字、符号等。建议使用大写字母和数字以获得最佳的条码密度。Code128 有三个子集（A、B、C），库会自动选择最优子集进行编码。

**Q: QR Code 最大数据容量是多少？**

A: 取决于纠错等级和数据类型。在默认的 M 级纠错下，数字约 7000 字符，字母数字约 4000 字符，二进制约 2900 字节，中文约 1800 字符。

**Q: 输出的 PNG 图片是透明背景吗？**

A: 不是，默认是白色背景、黑色条码，适合打印和扫描。如果需要透明背景或其他颜色，可以在生成器中调整参数。

**Q: 如何新增一种条码类型支持？**

A: 在 `src/generators/` 下新增对应的生成器文件（如 `ean13.ts`），实现 `generateEan13()` 函数，然后在 `src/commands/generate.ts` 中更新 `SUPPORTED_TYPES` 数组和 switch 分支即可。

**Q: 为什么使用两个不同的库（qrcode 和 bwip-js）？**

A: `qrcode` 库专门针对 QR Code 优化，API 简洁，配置灵活；`bwip-js` 是通用条码库，支持 100+ 格式。两者结合可以兼顾专业性和扩展性。后续所有一维条码都将基于 bwip-js 实现。