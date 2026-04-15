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

/**
 * The Benchmarker orchestration engine.
 *
 * This class manages the end-to-end lifecycle of a benchmark run, including
 * setup, individual item execution, score calculation (tallying), and teardown.
 *
 * @example
 * ```typescript
 * const benchmarker = new Benchmarker({ semanticThreshold: 0.9 });
 * const leaderboard = await benchmarker.runAll(myStrategies, myCorpus);
 * ```
 */
export class Benchmarker {
  private readonly config: Required<BenchmarkerConfig>;

  /**
   * Initialises a new Benchmarker instance.
   *
   * @param config - Optional configuration overrides for scoring and latency caps.
   */
  constructor(config: BenchmarkerConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  // -------------------------------------------------------------------------
  // Public API
  // -------------------------------------------------------------------------

  /**
   * Runs a full benchmark cycle for a single strategy against a corpus.
   *
   * @param strategy - The compression strategy to benchmark.
   * @param corpus   - The set of corpus items to compress and decompress.
   * @returns A Promise resolving to the aggregated leaderboard entry for this strategy.
   * @throws Will throw if strategy.setup() or core execution fails critically.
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
   * Runs multiple strategies against the same corpus in parallel and returns
   * a sorted leaderboard.
   *
   * @param strategies - Array of compression strategies to benchmark.
   * @param corpus     - The set of corpus items to use as test cases.
   * @returns A sorted array of leaderboard entries (highest average CCS first).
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

  /**
   * Phase 1: Setup — calls strategy-specific initialization.
   */
  private async setup(strategy: CompressionStrategy): Promise<void> {
    if (typeof strategy.setup === 'function') {
      await strategy.setup();
    }
  }

  /**
   * Phase 2: Execution — performs the actual compress/decompress roundtrip for an item.
   * Measures latency and captures outputs for integrity verification.
   */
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

  /**
   * Phase 3: Tally — applies the Cecilia Compression Score (CCS) formula to raw results.
   */
  private tally(
    strategy: CompressionStrategy,
    raws: RawBenchmarkResult[],
  ): ScoredResult[] {
    return raws.map((raw) => computeCCS(raw, strategy.type, this.config));
  }

  /**
   * Phase 4: Teardown — calls strategy-specific cleanup.
   */
  private async teardown(strategy: CompressionStrategy): Promise<void> {
    if (typeof strategy.teardown === 'function') {
      await strategy.teardown();
    }
  }

  // -------------------------------------------------------------------------
  // Aggregation
  // -------------------------------------------------------------------------

  /**
   * Aggregates individual item scores into a high-level leaderboard entry.
   */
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
