# math-shape-wasm ![](https://img.shields.io/badge/Wasm-Rust+JS-blue)

[![Node.js](https://img.shields.io/badge/Node.js-20.x-green)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19.x-61dafb)](https://react.dev)
[![Tailwind](https://img.shields.io/badge/Tailwind-4.x-38bdf8)](https://tailwindcss.com)
[![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers-f38020)](https://workers.cloudflare.com)

[English](README.md) | **简体中文**

基于 Rust + WebAssembly 构建的数学曲线加载动画集合。WASM 模块实时计算 30 种不同的参数曲线，React 前端通过可调节的粒子数、尾迹长度、循环时长和呼吸效果渲染交互式动画。

## 曲线

画廊包含以下曲线族：

| ID | 曲线名称 | 公式类型 |
|----|----------|----------|
| 0-2 | 自定义玫瑰 | r = a·cos(nθ) + s·cos(nθ) |
| 3 | 玫瑰轨道 | r = a - s·cos(nθ) |
| 4-7 | 玫瑰曲线 | r = a·(b + s·c)·cos(kθ) |
| 8 | 李萨如 | x = A·sin(ax+φ), y = B·sin(by) |
| 9 | 伯努利双纽线 | r = a·cosθ / (1+sin²θ) |
| 10 | 次摆线 | 滚动圆上点的轨迹 |
| 11-14 | 螺旋花瓣 | 滚动圆螺旋变体 |
| 15 | 蝴蝶曲线 |超越型蝴蝶曲线 |
| 16-17 | 心形线 | 心形变体 |
| 18 | 心波 | 三次心形波调制 |
| 19 | 阿基米德螺旋 | 等差螺旋 |
| 20 | 傅里叶流 | 正弦/余弦谐波叠加 |
| 21 | 外摆线 | 外部滚动圆 |
| 22 | 星形线 | x = a·cos³t, y = a·sin³t |
| 23 | 三尖点内摆线 | 三尖点内摆线 |
| 24 | 肾形线 | 双尖点外摆线 |
| 25 | 蚌线 | r = a + b·cosθ |
| 26 | 超椭圆 | |x|ⁿ + |y|ⁿ = aⁿ |
| 27 | 卡西尼卵形线 | (x²+y²)² - a²(x²-y²) = b⁴ |
| 28 | 正弦玫瑰 | r = a·sin(kθ) |
| 29 | 阿尔忒弥斯 TLI | 非对称轨道 + 谐波扰动 |

## 快速开始

```bash
# 安装依赖
pnpm install

# 构建 WASM 模块（需要 Rust 工具链）
pnpm run build:wasm

# 启动开发服务器
pnpm run dev
```

开发服务器运行在 `http://localhost:5173`。

## 构建

```bash
# 完整构建（WASM + React 应用）
pnpm run build

# 预览生产构建
pnpm run preview

# 部署到 Cloudflare Workers
pnpm run deploy
```

## 项目结构

```
math-shape-wasm/
├── src/lib.rs          # Rust WASM 核心（30 种曲线）
├── app/
│   ├── data/
│   │   └── curves.ts   # 曲线配置
│   ├── components/     # React 组件
│   │   ├── CurveCard.tsx
│   │   └── ViewerModal.tsx
│   └── routes/home.tsx # 画廊主页
├── pkg/                # 编译后的 WASM 输出
└── workers/           # Cloudflare Workers 配置
```

## 控制参数

每条曲线支持以下可交互参数：

- **粒子数**：拖尾粒子数量（24-140）
- **尾迹**：尾迹长度进度占比（0.12-0.68）
- **循环**：动画循环时长（2400-12000ms）
- **呼吸**：呼吸/脉动周期（1800-10000ms）
- **旋转**：完整旋转时长（6000-60000ms）
- **轨迹**：路径线宽（2.5-7.5px）

## 技术栈

- **后端**：Rust 通过 wasm-pack 编译为 WebAssembly
- **前端**：React 19 + React Router 7 + Tailwind CSS 4
- **运行时**：Cloudflare Workers（边缘部署）
- **构建**：Vite + wrangler

## 原始项目

本项目是原始项目 [math-curve-loaders](https://github.com/Paidax01/math-curve-loaders) 的 WebAssembly 分支。

## 许可证

MIT