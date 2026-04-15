# cecilex

> Universal benchmarking suite for AI prompt and MCP compression.

[![GitHub Actions](https://img.shields.io/github/actions/workflow/status/your-org/cecilex/bench.yml?label=CCS%20Bench&style=flat-square)](https://github.com/your-org/cecilex/actions)
[![pnpm](https://img.shields.io/badge/pnpm-workspace-orange?style=flat-square)](https://pnpm.io)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue?style=flat-square)](https://typescriptlang.org)

---

## What is it?

**cecilex** measures how well a compression strategy preserves the *functional meaning* of an AI prompt or MCP message while reducing token count and latency.

It introduces the **Cecilia Compression Score (CCS)**:

```
CCS = (Ratio×0.4 + TokenSavings×0.4 + SpeedFactor×0.2) × IntegrityMultiplier
```

| Component | Description |
|-----------|-------------|
| **Ratio** | `originalLength / compressedLength` (normalised to [0,1]) |
| **TokenSavings** | `(origLen − compLen) / origLen` |
| **SpeedFactor** | Inverse of normalised roundtrip latency |
| **IntegrityMultiplier** | `1.0` for LOSSLESS exact match; similarity score ≥ threshold for SEMANTIC; `0.0` otherwise |

A score of **1.0** is perfect. Any integrity failure zeroes the score.

---

## Monorepo Structure

```
cecilex/
├── apps/
│   └── dashboard/          ← Vite + Tailwind — Cecilia Leaderboard UI
├── packages/
│   ├── core/               ← CCS engine, Benchmarker, A2A simulation
│   └── cli/                ← cecilex CLI (Commander.js)
├── corpus/
│   ├── mcp-protocol.json   ← Deep-nested JSON-RPC MCP example
│   ├── logic-snippet.ts    ← Complex TypeScript (DI container)
│   └── long-prompt.md      ← ~2k token orchestrator system prompt
├── .github/
│   └── workflows/
│       └── bench.yml       ← CI/CD: run CCS, comment on PR
└── pnpm-workspace.yaml
```

---

## Quick Start

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm build

# Run benchmark against the sample corpus
pnpm cecilex -- run --corpus ./corpus

# Generate a report
pnpm cecilex -- report --input ./results/results.json

# Launch the leaderboard dashboard (dev mode)
pnpm --filter @cecilex/dashboard run dev
```

---

## CLI Reference

### `cecilex run`

```
Options:
  -c, --corpus <path>      Corpus directory          [default: ./corpus]
  -d, --driver <path>      JS/TS file exporting CompressionStrategy
  -o, --output <path>      Output directory           [default: ./results]
  --a2a                    Run Agent-to-Agent simulation
  --threshold <0-1>        Semantic similarity threshold [default: 0.85]
  --max-latency <ms>       Speed factor cap           [default: 5000]
```

### `cecilex report`

```
Options:
  -i, --input <path>       results.json path  [default: ./results/results.json]
  --dashboard              Trigger dashboard build
  --pr-comment             Output GitHub PR comment markdown to stdout
```

---

## Writing a Strategy Driver

```typescript
// my-strategy.js (ESM)
export default {
  id: 'my-compressor',
  name: 'My Compressor v1',
  type: 'LOSSLESS', // or 'SEMANTIC'

  async compress(input) {
    return myCompress(input);
  },

  async decompress(compressed) {
    return myDecompress(compressed);
  },

  // Optional lifecycle hooks:
  async setup() { /* load model, warm cache */ },
  async teardown() { /* release resources */ },
};
```

Then run:
```bash
cecilex run --driver ./my-strategy.js --corpus ./corpus
```

---

## Dashboard

The **Cecilia Leaderboard** dashboard shows:
- Ranked table of strategies by CCS
- Per-strategy token savings, compression ratio, and integrity pass rate
- **Cost Savings Calculator** — enter your monthly token spend to see projected savings

Build the dashboard:
```bash
pnpm --filter @cecilex/dashboard run build
```

---

## CI/CD

Every pull request automatically:
1. Installs pnpm and builds `@cecilex/core` + `@cecilex/cli`
2. Runs `cecilex run --corpus ./corpus --a2a`
3. Posts the CCS leaderboard table directly as a PR comment

---

## License

MIT © cecilex contributors
