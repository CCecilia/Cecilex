/**
 * @cecilex/core — Benchmarker
 *
 * Manages the full lifecycle of a benchmark run:
 *   1. Setup   — call strategy.setup() if provided
 *   2. Execute — compress each corpus item, record metrics
 *   3. Tally   — compute CCS for every result, aggregate leaderboard
 *   4. Teardown — call strategy.teardown() if provided
 */

import { computeCCS } from './ccs.js';
import type {
  BenchmarkerConfig,
  CompressionStrategy,
  CorpusItem,
  RawBenchmarkResult,
  ScoredResult,
} from './types.js';

// ---------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------

const DEFAULT_CONFIG: Required<BenchmarkerConfig> = {
  semanticThreshold: 0.85,
  referenceLatencyMs: 100,
  maxLatencyMs: 5000,
};

// ---------------------------------------------------------------------------
// Leaderboard entry (per-strategy aggregate)
// ---------------------------------------------------------------------------

export interface LeaderboardEntry {
  strategyId: string;
  strategyName: string;
  averageCCS: number;
  averageRatio: number;
  averageTokenSavings: number;
  averageSpeedFactor: number;
  /** Number of corpus items successfully compressed with integrity > 0. */
  integrityPassCount: number;
  totalItems: number;
  results: ScoredResult[];
}

// ---------------------------------------------------------------------------
// Benchmarker
// ---------------------------------------------------------------------------

export class Benchmarker {
  private readonly config: Required<BenchmarkerConfig>;

  constructor(config: BenchmarkerConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  // -------------------------------------------------------------------------
  // Public API
  // -------------------------------------------------------------------------

  /**
   * Run a full benchmark cycle against a set of corpus items.
   *
   * @param strategy - the compression strategy under test
   * @param corpus   - items to compress
   * @returns        - leaderboard entry for this strategy
   */
  async run(
    strategy: CompressionStrategy,
    corpus: CorpusItem[],
  ): Promise<LeaderboardEntry> {
    // 1. Setup
    await this.setup(strategy);

    // 2. Execute — collect raw results
    const rawResults: RawBenchmarkResult[] = [];
    for (const item of corpus) {
      const raw = await this.executeItem(strategy, item);
      rawResults.push(raw);
    }

    // 3. Tally — score every result
    const scored = this.tally(strategy, rawResults);

    // 4. Teardown
    await this.teardown(strategy);

    // 5. Aggregate into leaderboard entry
    return this.aggregate(strategy, scored);
  }

  /**
   * Run multiple strategies against the same corpus and return a sorted
   * leaderboard (highest CCS first).
   */
  async runAll(
    strategies: CompressionStrategy[],
    corpus: CorpusItem[],
  ): Promise<LeaderboardEntry[]> {
    const entries = await Promise.all(
      strategies.map((s) => this.run(s, corpus)),
    );
    return entries.sort((a, b) => b.averageCCS - a.averageCCS);
  }

  // -------------------------------------------------------------------------
  // Lifecycle steps
  // -------------------------------------------------------------------------

  /** Phase 1 — Setup */
  private async setup(strategy: CompressionStrategy): Promise<void> {
    if (typeof strategy.setup === 'function') {
      await strategy.setup();
    }
  }

  /** Phase 2 — Execute a single corpus item */
  private async executeItem(
    strategy: CompressionStrategy,
    item: CorpusItem,
  ): Promise<RawBenchmarkResult> {
    const original = item.content;
    const start = performance.now();

    let compressed = '';
    let decompressed = '';

    try {
      compressed = await strategy.compress(original);
      decompressed = await strategy.decompress(compressed);
    } catch (err) {
      // Execution failure → mark as failed with original as decompressed
      // so integrity check fails naturally
      compressed = compressed || original;
      decompressed = decompressed || '';
      console.error(
        `[cecilex] Strategy "${strategy.id}" failed on item "${item.id}":`,
        err,
      );
    }

    const roundtripMs = performance.now() - start;

    return {
      strategyId: strategy.id,
      corpusItemId: item.id,
      originalLength: original.length,
      compressedLength: compressed.length,
      roundtripMs,
      decompressed,
      original,
    };
  }

  /** Phase 3 — Tally: apply CCS to every raw result */
  private tally(
    strategy: CompressionStrategy,
    raws: RawBenchmarkResult[],
  ): ScoredResult[] {
    return raws.map((raw) => computeCCS(raw, strategy.type, this.config));
  }

  /** Phase 4 — Teardown */
  private async teardown(strategy: CompressionStrategy): Promise<void> {
    if (typeof strategy.teardown === 'function') {
      await strategy.teardown();
    }
  }

  // -------------------------------------------------------------------------
  // Aggregation
  // -------------------------------------------------------------------------

  private aggregate(
    strategy: CompressionStrategy,
    results: ScoredResult[],
  ): LeaderboardEntry {
    const n = results.length || 1;

    const sum = (key: keyof ScoredResult) =>
      results.reduce((acc, r) => acc + (r[key] as number), 0);

    return {
      strategyId: strategy.id,
      strategyName: strategy.name,
      averageCCS: sum('ccs') / n,
      averageRatio: sum('ratio') / n,
      averageTokenSavings: sum('tokenSavings') / n,
      averageSpeedFactor: sum('speedFactor') / n,
      integrityPassCount: results.filter((r) => r.integrityMultiplier > 0)
        .length,
      totalItems: results.length,
      results,
    };
  }
}
