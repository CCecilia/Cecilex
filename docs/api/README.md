**cecilex v0.1.0**

***

# Cecilex — Universal AI Compression Benchmark

> Measure, compare, and optimize the functional density of your AI prompts and MCP messages.

Cecilex is a production-grade benchmarking suite designed to evaluate LLM context compression strategies. It introduces the **Cecilia Compression Score (CCS)**, a composite metric that balances compression ratio, token savings, latency, and semantic integrity.

---

## 🚀 The Cecilia Compression Score (CCS)

The CCS provides a standardized way to compare lossless bytecode transpilers against lossy semantic summarizers.

$$CCS = (Ratio \times 0.4 + TokenSavings \times 0.4 + SpeedFactor \times 0.2) \times IntegrityMultiplier$$

| Metric | Weighing | Definition |
| :--- | :--- | :--- |
| **Ratio** | 40% | $originalLength / compressedLength$ (normalized) |
| **TokenSavings** | 40% | Tokens removed relative to original |
| **SpeedFactor** | 20% | Relative latency efficiency |
| **Integrity** | Multiplier | 1.0 for perfect match (LOSSLESS) or similarity score (SEMANTIC) |

---

## 📦 Monorepo Architecture

- **`@cecilex/core`**: The scoring engine and A2A simulation logic.
- **`@cecilex/cli`**: Command-line interface with watch mode and terminal charting.
- **`@cecilex/drivers`**: Reference implementations (Alpha-Bytecode, Semantic-Fold).
- **`@cecilex/dashboard`**: A Vite-powered visualization suite for drill-down analysis.

---

## 🛠️ Setup

### Prerequisites
- **Node.js**: v24.14.1 or later.
- **pnpm**: v10.0.0 or later.
- **Docker**: (Optional) For running the Alpha-Bytecode driver in isolation.
- **Ollama**: (Optional) For local semantic compression.

### Installation
```bash
# Clone the repository
git clone git@github.com:CCecilia/Cecilex.git
cd cecilex

# Install dependencies
pnpm install

# Build all packages
pnpm build
```

---

## 📖 Usage

### Running Benchmarks

#### 1. Basic Smoke Test
Run the built-in identity strategy against the default corpus:
```bash
pnpm cecilex run --corpus ./corpus --chart
```

#### 2. Benchmark any MCP Server (The Universal Entry Point)
Cecilex can benchmark **any** process that speaks the MCP protocol over stdio.
```bash
# Benchmark the Alpha-Bytecode transpiler (via Docker)
pnpm cecilex run --mcp 'docker run --rm -i swarm-transpiler' --a2a --chart

# Benchmark a local compression server
pnpm cecilex run --mcp 'bun run ./my-compressor.ts' --mcp-type SEMANTIC
```

#### 3. Watch Mode
Automatically re-run benchmarks whenever you edit files in your corpus:
```bash
pnpm cecilex run --corpus ./corpus --watch --chart
```

### Dashboard Visualization
To launch the interactive dashboard and review A2A traces:
```bash
pnpm dev
# Then open http://localhost:5173
```

---

## 🧪 Development

### Running Tests
```bash
pnpm test          # Run all unit tests
pnpm test:coverage # Check coverage (aiming for >80%)
```

### Documentation
Generate the searchable API documentation:
```bash
pnpm docs:generate
# Output is in ./docs/api
```

---

## 📄 License
MIT © [Cecilia](https://github.com/CCecilia)
