/**
 * @cecilex/core — Types & Interfaces
 * Defines the foundational contracts for the benchmarking engine.
 */

// ---------------------------------------------------------------------------
// Strategy Types
// ---------------------------------------------------------------------------

/** Compression modality for a given strategy. */
export type CompressionMode = 'LOSSLESS' | 'SEMANTIC';

/**
 * A CompressionStrategy describes a single compression technique that can be
 * benchmarked by the Cecilex engine.
 *
 * @example
 * const myStrategy: CompressionStrategy = {
 *   id: 'alpha-bytecode-v1',
 *   name: 'Alpha Bytecode (v1)',
 *   type: 'LOSSLESS',
 *   compress: async (input) => myCompress(input),
 *   decompress: async (compressed) => myDecompress(compressed),
 * };
 */
export interface CompressionStrategy {
  /** Unique machine-readable identifier. */
  readonly id: string;

  /** Human-readable display name. */
  readonly name: string;

  /** Compression modality — affects CCS integrity scoring. */
  readonly type: CompressionMode;

  /**
   * Compresses the given payload.
   * @returns The compressed string representation.
   */
  compress(input: string): Promise<string>;

  /**
   * Decompresses a previously compressed payload.
   * @returns The reconstructed original string.
   */
  decompress(compressed: string): Promise<string>;

  /**
   * Optional pre-benchmark setup hook (e.g. load model, warm cache).
   */
  setup?(): Promise<void>;

  /**
   * Optional post-benchmark teardown hook (e.g. release resources).
   */
  teardown?(): Promise<void>;
}

// ---------------------------------------------------------------------------
// Benchmark Corpus Item
// ---------------------------------------------------------------------------

/** A single item in the benchmark corpus. */
export interface CorpusItem {
  /** Unique name for this corpus entry. */
  readonly id: string;

  /** Content to compress. */
  readonly content: string;

  /**
   * Expected token count of the original content.
   * Used to calculate TokenSavings. If omitted, it is estimated at ~4 chars/token.
   */
  readonly tokenCount?: number;
}

// ---------------------------------------------------------------------------
// Raw Benchmark Result (before CCS is applied)
// ---------------------------------------------------------------------------

export interface RawBenchmarkResult {
  strategyId: string;
  corpusItemId: string;
  originalLength: number;
  compressedLength: number;
  /** Milliseconds for compress + decompress roundtrip. */
  roundtripMs: number;
  /** The decompressed output (used for integrity check). */
  decompressed: string;
  /** The original content (used for integrity check). */
  original: string;
  /** Optional similarity score [0, 1] returned by external scorer. */
  similarityScore?: number;
}

// ---------------------------------------------------------------------------
// Scored Result
// ---------------------------------------------------------------------------

/** Final scored result after CCS is computed. */
export interface ScoredResult extends RawBenchmarkResult {
  /** Compression ratio: originalLength / compressedLength. Values > 1 = compression. */
  ratio: number;
  /** Token savings factor [0, 1]: (original − compressed) / original. */
  tokenSavings: number;
  /** Speed factor [0, 1]: normalised inverse latency. */
  speedFactor: number;
  /** Integrity multiplier applied to CCS. */
  integrityMultiplier: number;
  /** Final Cecilia Compression Score. */
  ccs: number;
}

// ---------------------------------------------------------------------------
// A2A Simulation
// ---------------------------------------------------------------------------

/** Represents a single hop in an agent-to-agent message simulation. */
export interface A2AMessage {
  agentId: string;
  compressed: string;
  /** Whether the receiving agent could parse and use this message. */
  functionallyValid?: boolean;
}

export interface A2ASimulationResult {
  strategyId: string;
  hops: A2AMessage[];
  /** True only if every hop was functionally valid. */
  endToEndValid: boolean;
}

// ---------------------------------------------------------------------------
// Benchmarker Configuration
// ---------------------------------------------------------------------------

export interface BenchmarkerConfig {
  /**
   * Semantic similarity threshold for 'SEMANTIC' strategies.
   * A decompressed output with similarity ≥ threshold is considered integral.
   * Default: 0.85
   */
  semanticThreshold?: number;

  /**
   * Reference latency (ms) used for speed normalisation.
   * A roundtrip at exactly this latency receives speedFactor = 1.0.
   * Default: 100
   */
  referenceLatencyMs?: number;

  /**
   * Maximum latency (ms) before speedFactor floors to 0.
   * Default: 5000
   */
  maxLatencyMs?: number;
}
