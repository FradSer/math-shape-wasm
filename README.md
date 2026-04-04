# math-shape-wasm ![](https://img.shields.io/badge/Wasm-Rust+JS-blue)

[![Node.js](https://img.shields.io/badge/Node.js-20.x-green)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19.x-61dafb)](https://react.dev)
[![Tailwind](https://img.shields.io/badge/Tailwind-4.x-38bdf8)](https://tailwindcss.com)
[![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers-f38020)](https://workers.cloudflare.com)

**English** | [简体中文](README.zh-CN.md)

A gallery of mathematical curve loading animations built with Rust + WebAssembly. The WASM module computes 30 different parametric curves in real-time, while the React frontend renders interactive animations with customizable particle counts, trail spans, loop durations, and breathing effects.

## Curves

The gallery includes these curve families:

| ID | Curve Name | Formula Type |
|----|-----------|--------------|
| 0-2 | Custom Rose | r = a·cos(nθ) + s·cos(nθ) |
| 3 | Rose Orbit | r = a - s·cos(nθ) |
| 4-7 | Rose Curve | r = a·(b + s·c)·cos(kθ) |
| 8 | Lissajous | x = A·sin(ax+φ), y = B·sin(by) |
| 9 | Lemniscate | r = a·cosθ / (1+sin²θ) |
| 10 | Hypotrochoid | Rolling circle traced by point |
| 11-14 | Spiral Petal | Rolling circle spiral variants |
| 15 | Butterfly | Transcendental butterfly curve |
| 16-17 | Cardioid | Heart-shaped variants |
| 18 | Heart Wave | Cubic heart with wave modulation |
| 19 | Spiral Search | Archimedean spiral |
| 20 | Fourier Flow | Sum of sine/cosine harmonics |
| 21 | Epitrochoid | External rolling circle |
| 22 | Astroid | x = a·cos³t, y = a·sin³t |
| 23 | Deltoid | Three-cusped hypocycloid |
| 24 | Nephroid | Two-cusped epicycloid |
| 25 | Limacon | r = a + b·cosθ |
| 26 | Superellipse | \|x\|ⁿ + \|y\|ⁿ = aⁿ |
| 27 | Cassini Oval | (x²+y²)² - a²(x²-y²) = b⁴ |
| 28 | Sin Rose | r = a·sin(kθ) |
| 29 | Artemis TLI | Asymmetric trajectory with harmonics |

## Quick Start

```bash
# Install dependencies
pnpm install

# Build WASM module (requires Rust toolchain)
pnpm run build:wasm

# Start development server
pnpm run dev
```

The dev server runs at `http://localhost:5173`.

## Building

```bash
# Full build (WASM + React app)
pnpm run build

# Preview production build
pnpm run preview

# Deploy to Cloudflare Workers
pnpm run deploy
```

## Project Structure

```
math-shape-wasm/
├── src/lib.rs          # Rust WASM core (30 curves)
├── app/
│   ├── data/
│   │   └── curves.ts   # Curve configurations
│   ├── components/     # React components
│   │   ├── CurveCard.tsx
│   │   └── ViewerModal.tsx
│   └── routes/home.tsx # Main gallery page
├── pkg/                # Built WASM output
└── workers/           # Cloudflare Workers config
```

## Controls

Each curve supports these interactive parameters:

- **Particles**: Number of trailing particles (24-140)
- **Trail**: Trail length as progress fraction (0.12-0.68)
- **Loop**: Animation loop duration (2400-12000ms)
- **Pulse**: Breathing/pulsing cycle (1800-10000ms)
- **Rotate**: Full rotation duration (6000-60000ms)
- **Stroke**: Path line width (2.5-7.5px)

## Technology Stack

- **Backend**: Rust compiled to WebAssembly via wasm-pack
- **Frontend**: React 19 + React Router 7 + Tailwind CSS 4
- **Runtime**: Cloudflare Workers (edge deployment)
- **Build**: Vite + wrangler

## Original

This project is a WebAssembly-powered fork of the original [math-curve-loaders](https://github.com/Paidax01/math-curve-loaders).

## License

MIT