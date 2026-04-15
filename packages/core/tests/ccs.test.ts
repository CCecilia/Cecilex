/**
 * @cecilex/core — Unit tests for CCS engine
 */

import { describe, it, expect } from 'vitest';
import {
  approximateSimilarity,
  computeIntegrityMultiplier,
  computeCCS,
} from '../src/ccs.js';
import type { RawBenchmarkResult } from '../src/types.js';

const BASE_CONFIG = {
  semanticThreshold: 0.85,
  referenceLatencyMs: 100,
  maxLatencyMs: 5000,
};

// ---------------------------------------------------------------------------
// approximateSimilarity
// ---------------------------------------------------------------------------
describe('approximateSimilarity', () => {
  it('returns 1.0 for identical strings', () => {
    expect(approximateSimilarity('hello world', 'hello world')).toBe(1.0);
  });

  it('returns 0.0 for completely different short strings', () => {
    expect(approximateSimilarity('ab', 'xy')).toBe(0.0);
  });

  it('returns a value between 0 and 1 for similar strings', () => {
    const sim = approximateSimilarity('hello world', 'hello earth');
    expect(sim).toBeGreaterThan(0);
    expect(sim).toBeLessThan(1);
  });
});

// ---------------------------------------------------------------------------
// computeIntegrityMultiplier
// ---------------------------------------------------------------------------
describe('computeIntegrityMultiplier', () => {
  describe('LOSSLESS mode', () => {
    it('returns 1.0 for exact match', () => {
      expect(computeIntegrityMultiplier('LOSSLESS', 'abc', 'abc', 0.85)).toBe(
        1.0,
      );
    });

    it('returns 0.0 for non-exact match', () => {
      expect(computeIntegrityMultiplier('LOSSLESS', 'abc', 'abx', 0.85)).toBe(
        0.0,
      );
    });
  });

  describe('SEMANTIC mode', () => {
    it('returns > 0 when similarity ≥ threshold', () => {
      const result = computeIntegrityMultiplier(
        'SEMANTIC',
        'hello world',
        'hello world',
        0.85,
      );
      expect(result).toBeGreaterThanOrEqual(0.85);
    });

    it('returns 0.0 when similarity < threshold', () => {
      const result = computeIntegrityMultiplier(
        'SEMANTIC',
        'hello world',
        'completely different text xyz',
        0.85,
      );
      expect(result).toBe(0.0);
    });

    it('uses provided similarityScore when given', () => {
      const result = computeIntegrityMultiplier(
        'SEMANTIC',
        'any',
        'any',
        0.85,
        0.9,
      );
      expect(result).toBe(0.9);
    });
  });
});

// ---------------------------------------------------------------------------
// computeCCS
// ---------------------------------------------------------------------------
describe('computeCCS', () => {
  const makeRaw = (
    overrides: Partial<RawBenchmarkResult> = {},
  ): RawBenchmarkResult => ({
    strategyId: 'test-strategy',
    corpusItemId: 'item-1',
    originalLength: 1000,
    compressedLength: 400,
    roundtripMs: 50,
    decompressed: 'original content',
    original: 'original content',
    ...overrides,
  });

  it('produces CCS in [0, 1]', () => {
    const result = computeCCS(makeRaw(), 'LOSSLESS', BASE_CONFIG);
    expect(result.ccs).toBeGreaterThanOrEqual(0);
    expect(result.ccs).toBeLessThanOrEqual(1);
  });

  it('CCS is 0 when integrity fails (LOSSLESS mismatch)', () => {
    const raw = makeRaw({ decompressed: 'wrong content' });
    const result = computeCCS(raw, 'LOSSLESS', BASE_CONFIG);
    expect(result.ccs).toBe(0);
  });

  it('CCS > 0 for good compression with integrity', () => {
    const raw = makeRaw({
      originalLength: 1000,
      compressedLength: 200,
      roundtripMs: 10,
      original: 'same exact content',
      decompressed: 'same exact content',
    });
    const result = computeCCS(raw, 'LOSSLESS', BASE_CONFIG);
    expect(result.ccs).toBeGreaterThan(0.5);
  });

  it('computes correct ratio', () => {
    const raw = makeRaw({ originalLength: 1000, compressedLength: 250 });
    const result = computeCCS(raw, 'LOSSLESS', BASE_CONFIG);
    expect(result.ratio).toBeCloseTo(4.0);
  });

  it('tokenSavings is 0 when no compression', () => {
    const raw = makeRaw({ originalLength: 500, compressedLength: 500 });
    const result = computeCCS(raw, 'LOSSLESS', BASE_CONFIG);
    expect(result.tokenSavings).toBe(0);
  });
});
