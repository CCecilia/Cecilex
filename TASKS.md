# cecilex — Task Tracker

> Last updated: 2026-04-15

---

## ✅ Phase 1 — Completed

### 1. Monorepo Scaffolding
- [x] `pnpm-workspace.yaml` — declares `apps/*` and `packages/*` workspaces
- [x] Root `package.json` — workspace-level `dev`, `build`, `test`, `lint`, `cecilex`, `changeset`, `version`, `release` scripts
- [x] `tsconfig.base.json` — shared TypeScript compiler options extended by all packages
- [x] `.nvmrc` — pins project to Node v24.14.1 for nvm auto-switching

### 2. Package: `@cecilex/core`
- [x] `packages/core/package.json` + `tsconfig.json`
- [x] **`src/types.ts`** — all core interfaces and types:
  - `CompressionStrategy` interface (`id`, `name`, `type: 'LOSSLESS' | 'SEMANTIC'`, `compress`, `decompress`, optional `setup`/`teardown`)
  - `CorpusItem`, `RawBenchmarkResult`, `ScoredResult`
  - `A2AMessage`, `A2ASimulationResult`
  - `BenchmarkerConfig`
- [x] **`src/ccs.ts`** — Cecilia Compression Score engine:
  - `computeCCS()` implementing: `(Ratio×0.4 + TokenSavings×0.4 + SpeedFactor×0.2) × IntegrityMultiplier`
  - `computeIntegrityMultiplier()` — exact match for LOSSLESS; similarity threshold for SEMANTIC
  - `approximateSimilarity()` — Sørensen–Dice bigram similarity (lightweight fallback scorer)
- [x] **`src/benchmarker.ts`** — `Benchmarker` class — Setup → Execute → Tally → Teardown lifecycle; `run()` / `runAll()` / `LeaderboardEntry`
- [x] **`src/a2a.ts`** — `simulateA2A()` — multi-hop chain with per-hop `functionallyValid` integrity check
- [x] **`src/index.ts`** — public barrel export
- [x] **`tests/ccs.test.ts`** — 13 unit tests (all passing ✅)

### 3. Package: `@cecilex/cli`
- [x] Commander.js entry point (`src/cli.ts`)
- [x] Corpus loader — scans `.json/.ts/.md/.txt/.js` files with `~4 chars/token` estimation
- [x] **`cecilex run`** — `--corpus`, `--driver`, `--output`, `--a2a`, `--threshold`, `--max-latency`
- [x] **`cecilex report`** — terminal summary, `--pr-comment` GitHub Markdown, `--dashboard` build trigger

### 4. App: `@cecilex/dashboard` (Phase 1)
- [x] Vite + Tailwind CSS + PostCSS configured
- [x] Glassmorphism design system (glass-card, CCS bars, grid-pattern, animations)
- [x] Cecilia Leaderboard component
- [x] Cost Savings Calculator (hardcoded GPT-4o pricing)

### 5. CI/CD
- [x] `.github/workflows/bench.yml` — install → build → `cecilex run` → sticky PR comment → artifact upload

### 6. Corpus
- [x] `corpus/mcp-protocol.json` — deep-nested JSON-RPC 2.0 MCP request with tool schemas, routing, tracing
- [x] `corpus/logic-snippet.ts` — TypeScript DI container with circular dependency detection
- [x] `corpus/long-prompt.md` — ~2 048 token orchestrator system prompt

### 7. Environment
- [x] pnpm v10.33.0 (upgraded from 9.0.6) + Node v24.14.1
- [x] `nvm alias default 24.14.1` + `.nvmrc` in project root
- [x] pnpm PATH confirmed present in `~/.zshrc`
- [x] Live smoke test: `cecilex run --corpus ./corpus --a2a` ✅

---

## ✅ Phase 2 — Completed

### 8. Package: `@cecilex/drivers`
- [x] `packages/drivers/package.json` + `tsconfig.json` — new workspace package
- [x] **`src/alpha-bytecode.ts`** — `createAlphaBytecodeDriver()`:
  - Wraps `prompt-bytecode-transpiler` `Compressor` as a `LOSSLESS` strategy
  - Lazy-loads the transpiler via multi-candidate path resolution (env var → workspace sibling → installed package)
  - Calls `compress(input, sessionId, { level: 'lossless', strategy: 'lossless', isA2A })` → `CompileResult.output`
  - Calls `decompile(compressed)` for round-trip verification
  - Optional `isA2A` mode uses swarm-dense dictionary
- [x] **`src/semantic-fold.ts`** — `createSemanticFoldDriver()`:
  - `SEMANTIC` strategy using Ollama or Gemini API
  - Auto-backend detection: probes Ollama (`/api/tags`), falls back to Gemini via `GEMINI_API_KEY`
  - Configurable `targetRatio` (default 50%), `ollamaModel` (default `llama3`), `geminiModel` (default `gemini-2.0-flash`)
  - One-way (compress only) — CCS scored via Dice similarity, not exact match

### 9. CLI — Quality of Life
- [x] **`--watch` mode** (`cecilex run --watch`):
  - Chokidar watches corpus directory for `add`/`change`/`unlink` events
  - 500ms debounce prevents rapid re-runs during saves
  - Runs benchmark immediately on start, then on every change
- [x] **`--chart` flag** (`cecilex run --chart`):
  - `src/charts.ts` — asciichart line plot of CCS scores across strategies
  - Unicode spark bar (`▏▎▍▌▋▊▉█`) for token savings overview
  - `printItemBreakdown()` for per-corpus-item charts (used in future drill-down)
- [x] `asciichart` + `chokidar` added as CLI dependencies

### 10. Dashboard — Phase 2 Maturity
- [x] **A2A Trace View** (`src/components/a2a-trace.ts`):
  - Show per-strategy hop-by-hop agent chain
  - Sender (Agent A compressed payload) vs Receiver (Agent B decompressed)
  - Green ✓ for valid hops, Red ✗ + "Semantic drift detected" badge for failures
  - Mock traces in `main.ts` for demo when no results.json present
- [x] **Per-Item Drill-Down** (`src/components/drill-down.ts`):
  - Click any leaderboard row → modal overlay with per-corpus-item breakdown
  - Shows CCS, ratio, token savings, speed factor, integrity per item
  - CCS mini bar chart within the modal
  - Keyboard (Esc) + backdrop click to dismiss
- [x] **Pricing Presets** (`src/components/calculator.ts`):
  - 5 model presets: GPT-4o, GPT-4o mini, Claude Sonnet 4, Gemini 2.0 Flash, Gemini 2.5 Pro
  - "Custom" preset reveals editable input/output rate fields
  - All rates updated to April 2026 values
- [x] Leaderboard updated with drill-down click handler + "↗ details" hover hint
- [x] `main.ts` updated: 4-section layout (stats, leaderboard, A2A, calculator)

### 11. Infrastructure
- [x] **`turbo.json`** — Turborepo pipeline: `build` (deps-first), `dev` (persistent, no cache), `test`, `lint`
- [x] **`.changeset/config.json`** — `@cecilex/core`, `@cecilex/cli`, `@cecilex/drivers` linked for synchronized versioning; dashboard excluded (private app)
- [x] `turbo` + `@changesets/cli` installed as root devDependencies
- [x] Root `pnpm dev` now runs `turbo run dev --parallel` (all packages + dashboard concurrently)
- [x] `changeset` / `version` / `release` scripts wired in root `package.json`

---

## 🟢 High Priority (Next)

- [ ] Wire alpha-bytecode driver end-to-end: add `prompt-bytecode-transpiler` to workspace via `pnpm-workspace.yaml` or symlink, then run `cecilex run --driver packages/drivers/dist/alpha-bytecode.js`
- [ ] Add `@cecilex/drivers` to workflow dependencies in `bench.yml` (build drivers before run)
- [ ] Vitest config with coverage (`--coverage`) for `@cecilex/core`
- [ ] Unit tests for `Benchmarker` lifecycle and `simulateA2A`

## 🟡 Dashboard Enhancements
- [ ] Drag-and-drop `results.json` uploader (for external analysis without a server)
- [ ] Chart.js CCS trend-over-time panel (for multi-run history)
- [ ] Dark/light theme toggle

## 🔵 Distribution
- [ ] Cut first changeset: `pnpm changeset` → `pnpm version` → publish `@cecilex/core` + `@cecilex/cli` + `@cecilex/drivers` to npm
- [ ] Add `publishConfig` to each package's `package.json`
- [ ] GitHub Release workflow triggered on changeset version tags
