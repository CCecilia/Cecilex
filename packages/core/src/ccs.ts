/**
 * @cecilex/core — Cecilia Compression Score (CCS) engine
 *
 * CCS formula:
 *   CCS = (Ratio×0.4 + TokenSavings×0.4 + SpeedFactor×0.2) × IntegrityMultiplier
 *
 * Component definitions:
 *   Ratio          = originalLength / compressedLength          [normalised to [0,1] cap]
 *   TokenSavings   = (origLen − compLen) / origLen              [0, 1]
 *   SpeedFactor    = 1 − clamp(roundtripMs / maxLatencyMs, 0, 1)
 *   IntegrityMultiplier:
 *     LOSSLESS  → 1.0 if exact match, else 0.0
 *     SEMANTIC  → similarity score if ≥ threshold, else 0.0
 */

import type {
  RawBenchmarkResult,
  ScoredResult,
  BenchmarkerConfig,
  CompressionMode,
} from './types.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Normalise a raw compression ratio to the [0, 1] range.
 * A ratio of 1 (no compression) → 0.0; ratio of 10× → ~0.9 (asymptotic cap).
 * We use: normalisedRatio = 1 − 1/ratio  (which equals tokenSavings, kept for symmetry)
 */
function normaliseRatio(ratio: number): number {
  if (ratio <= 1) return 0;
  // Cap at ratio of 100× → 0.99
  return clamp(1 - 1 / ratio, 0, 1);
}

// ---------------------------------------------------------------------------
// Integrity multiplier
// ---------------------------------------------------------------------------

/**
 * Compute the IntegrityMultiplier for a benchmark result.
 *
 * For LOSSLESS mode, returns 1.0 if the strings match perfectly, else 0.0.
 * For SEMANTIC mode, returns the similarity score if it is above the threshold,
 * otherwise returns 0.0.
 *
 * @param mode         - Compression mode (LOSSLESS or SEMANTIC).
 * @param original     - The original input text.
 * @param decompressed - The reconstructed text.
 * @param threshold    - Similarity threshold for pass/fail.
 * @param similarity   - Pre-computed similarity score if available.
 * @returns A multiplier in the [0, 1] range.
 */
export function computeIntegrityMultiplier(
  mode: CompressionMode,
  original: string,
  decompressed: string,
  threshold: number,
  similarity?: number,
): number {
  if (mode === 'LOSSLESS') {
    // Perfect byte-for-byte match required
    return original === decompressed ? 1.0 : 0.0;
  }

  // SEMANTIC — use provided similarity or fall back to a coarse approximation
  const sim = similarity ?? approximateSimilarity(original, decompressed);
  return sim >= threshold ? sim : 0.0;
}

/**
 * Approximate string similarity using Sørensen–Dice on bigrams.
 *
 * Used as a lightweight fallback when no external similarity scorer is provided.
 * Very effective for short prompts and structured data.
 *
 * @param a - First string.
 * @param b - Second string.
 * @returns A score between 0.0 (no match) and 1.0 (perfect match).
 */
export function approximateSimilarity(a: string, b: string): number {
  if (a === b) return 1.0;
  if (a.length < 2 || b.length < 2) return 0.0;

  const getBigrams = (str: string): Map<string, number> => {
    const map = new Map<string, number>();
    for (let i = 0; i < str.length - 1; i++) {
      const bigram = str.substring(i, i + 2);
      map.set(bigram, (map.get(bigram) ?? 0) + 1);
    }
    return map;
  };

  const bigramsA = getBigrams(a);
  const bigramsB = getBigrams(b);

  let intersectionCount = 0;
  for (const [bigram, countA] of bigramsA) {
    const countB = bigramsB.get(bigram) ?? 0;
    intersectionCount += Math.min(countA, countB);
  }

  return (2 * intersectionCount) / (a.length - 1 + (b.length - 1));
}

// ---------------------------------------------------------------------------
// CCS Computation
// ---------------------------------------------------------------------------

export interface CCSComponents {
  ratio: number;
  normalisedRatio: number;
  tokenSavings: number;
  speedFactor: number;
  integrityMultiplier: number;
  ccs: number;
}

/**
 * Compute the full Cecilia Compression Score for a raw benchmark result.
 *
 * This brings together ratio, token savings, speed, and integrity.
 * The final score is always clamped to [0, 1].
 *
 * @param raw    - Raw metrics from the benchmark run.
 * @param mode   - Strategy mode.
 * @param config - Benchmarker configuration.
 * @returns A ScoredResult containing the final CCS.
 */
export function computeCCS(
  raw: RawBenchmarkResult,
  mode: CompressionMode,
  config: Required<BenchmarkerConfig>,
): ScoredResult {
  const { originalLength, compressedLength, roundtripMs } = raw;

  // Guard against division-by-zero
  const safeOriginal = Math.max(originalLength, 1);
  const safeCompressed = Math.max(compressedLength, 1);

  // --- Ratio ---
  const ratio = safeOriginal / safeCompressed;
  const normRatio = normaliseRatio(ratio);

  // --- Token Savings ---
  const tokenSavings = clamp(
    (safeOriginal - safeCompressed) / safeOriginal,
    0,
    1,
  );

  // --- Speed Factor ---
  const speedFactor = clamp(
    1 - roundtripMs / config.maxLatencyMs,
    0,
    1,
  );

  // --- Integrity Multiplier ---
  const integrityMultiplier = computeIntegrityMultiplier(
    mode,
    raw.original,
    raw.decompressed,
    config.semanticThreshold,
    raw.similarityScore,
  );

  // --- CCS ---
  const rawCCS =
    (normRatio * 0.4 + tokenSavings * 0.4 + speedFactor * 0.2) *
    integrityMultiplier;

  const ccs = clamp(rawCCS, 0, 1);

  return {
    ...raw,
    ratio,
    tokenSavings,
    speedFactor,
    integrityMultiplier,
    ccs,
  };
}
