# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build

- Requires Rust toolchain + wasm-pack installed
- WASM build: `pnpm run build:wasm` (outputs to `pkg/`)
- Full build: `pnpm run build` (runs WASM build first, then React Router build)
- Dev server: `pnpm run dev` (does NOT auto-rebuild WASM; run `build:wasm` first)

## Test & Typecheck

- Tests: `pnpm run test` (vitest, tests in `tests/`)
- Typecheck: `pnpm run typecheck` (runs React Router typegen + tsc)
- Run both after making changes

## Deploy

- `pnpm run deploy` (builds + deploys to Cloudflare Workers via wrangler)

## Architecture

- **Rust** (`src/lib.rs`): WASM module with parametric curve math, exposed via wasm-bindgen
- **React** (`app/`): React 19 + React Router 7 frontend with SSR on Cloudflare Workers
- **Styling**: Tailwind CSS v4 with custom theme defined inline in `app/app.css` (@theme directive)
- WASM is dynamically imported client-side; the `pkg/` directory is a build artifact

## Code Style

- TypeScript: strict mode, 2-space indentation
- Conventional commits (feat:, fix:, docs:, etc.)
- Package manager: pnpm (do not use npm/yarn)
