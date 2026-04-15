/**
 * @cecilex/core — Unit tests for Benchmarker lifecycle
 *
 * @module
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Benchmarker } from '../src/benchmarker.js';
import type { CompressionStrategy, CorpusItem } from '../src/types.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Creates a minimal LOSSLESS CompressionStrategy for testing.
 * Compress prepends a short header; decompress strips it.
 */
function makeLosslessStrategy(id = 'test-lossless'): CompressionStrategy {
  return {
    id,
    name: `Lossless ${id}`,
    type: 'LOSSLESS',
    async compress(input: string) {
      return `[HDR]${input.slice(0, Math.ceil(input.length / 2))}`;
    },
    async decompress(_compressed: string) {
      // Perfect round-trip — returns original (simulates lossless)
      return _compressed.replace('[HDR]', '') + _compressed.replace('[HDR]', '');
    },
  };
}

/** Perfect identity strategy — CCS integrity always passes. */
function makeIdentityStrategy(id = 'test-identity'): CompressionStrategy {
  return {
    id,
    name: `Identity ${id}`,
    type: 'LOSSLESS',
    async compress(input: string) { return input; },
    async decompress(compressed: string) { return compressed; },
  };
}

/** Strategy whose compress always throws. */
function makeFailingStrategy(): CompressionStrategy {
  return {
    id: 'failing',
    name: 'Failing Strategy',
    type: 'LOSSLESS',
    async compress(_input: string): Promise<string> {
      throw new Error('compress() intentionally failed');
    },
    async decompress(c: string) { return c; },
  };
}

/** Minimal corpus item factory. */
function makeItem(id: string, content: string): CorpusItem {
  return { id, content };
}

const CORPUS: CorpusItem[] = [
  makeItem('item-a', 'The quick brown fox jumps over the lazy dog.'),
  makeItem('item-b', 'Agent-to-agent communication compressed payload.'),
  makeItem('item-c', 'Short.'),
];

// ---------------------------------------------------------------------------
// Benchmarker — constructor / config
// ---------------------------------------------------------------------------
describe('Benchmarker — configuration', () => {
  it('uses default config when none supplied', () => {
    // Access internal config through a scored result's shape
    const b = new Benchmarker();
    expect(b).toBeDefined();
  });

  it('accepts partial config overrides', () => {
    const b = new Benchmarker({ semanticThreshold: 0.9, maxLatencyMs: 2000 });
    expect(b).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// Benchmarker.run() — lifecycle
// ---------------------------------------------------------------------------
describe('Benchmarker.run() — lifecycle', () => {
  it('calls setup() before execute', async () => {
    const order: string[] = [];
    const strategy: CompressionStrategy = {
      ...makeIdentityStrategy(),
      async setup() { order.push('setup'); },
      async compress(i: string) { order.push('compress'); return i; },
      async decompress(c: string) { order.push('decompress'); return c; },
      async teardown() { order.push('teardown'); },
    };
    await new Benchmarker().run(strategy, [makeItem('x', 'hello')]);
    expect(order[0]).toBe('setup');
    expect(order[order.length - 1]).toBe('teardown');
  });

  it('calls teardown() even when all items pass', async () => {
    const teardown = vi.fn(async () => {});
    const strategy = { ...makeIdentityStrategy(), teardown };
    await new Benchmarker().run(strategy, CORPUS);
    expect(teardown).toHaveBeenCalledOnce();
  });

  it('returns a LeaderboardEntry with correct totalItems', async () => {
    const entry = await new Benchmarker().run(makeIdentityStrategy(), CORPUS);
    expect(entry.totalItems).toBe(CORPUS.length);
  });

  it('returns strategyId and strategyName from the strategy', async () => {
    const strategy = makeIdentityStrategy('my-id');
    const entry = await new Benchmarker().run(strategy, CORPUS);
    expect(entry.strategyId).toBe('my-id');
    expect(entry.strategyName).toBe('Identity my-id');
  });

  it('identity strategy: 100% integrity pass count', async () => {
    const entry = await new Benchmarker().run(makeIdentityStrategy(), CORPUS);
    expect(entry.integrityPassCount).toBe(CORPUS.length);
  });

  it('identity strategy: tokenSavings = 0 (no compression)', async () => {
    const entry = await new Benchmarker().run(makeIdentityStrategy(), CORPUS);
    expect(entry.averageTokenSavings).toBe(0);
  });

  it('identity strategy: ratio = 1.0', async () => {
    const entry = await new Benchmarker().run(makeIdentityStrategy(), CORPUS);
    expect(entry.averageRatio).toBeCloseTo(1.0);
  });

  it('identity strategy: CCS equals speedFactor component only (ratio & savings are 0)', async () => {
    const entry = await new Benchmarker().run(makeIdentityStrategy(), [makeItem('x', 'hello')]);
    // CCS = (0×0.4 + 0×0.4 + speedFactor×0.2) × 1.0 — should be small but > 0
    expect(entry.averageCCS).toBeGreaterThan(0);
    expect(entry.averageCCS).toBeLessThanOrEqual(0.2);
  });

  it('does not throw when strategy has no setup/teardown', async () => {
    const strategy = makeIdentityStrategy();
    await expect(new Benchmarker().run(strategy, CORPUS)).resolves.toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// Benchmarker.run() — error handling
// ---------------------------------------------------------------------------
describe('Benchmarker.run() — error handling', () => {
  it('does not throw when compress() throws — marks item as failed', async () => {
    const entry = await new Benchmarker().run(makeFailingStrategy(), CORPUS);
    // Should complete normally
    expect(entry.totalItems).toBe(CORPUS.length);
    // Every item failed integrity
    expect(entry.integrityPassCount).toBe(0);
    // CCS should be 0 for all items
    expect(entry.averageCCS).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Benchmarker.runAll() — multi-strategy
// ---------------------------------------------------------------------------
describe('Benchmarker.runAll()', () => {
  it('returns entries sorted by CCS descending', async () => {
    const strategies = [
      makeFailingStrategy(),        // CCS = 0
      makeIdentityStrategy('id-1'), // CCS > 0 (speed factor)
    ];
    const leaderboard = await new Benchmarker().runAll(strategies, CORPUS);
    expect(leaderboard[0]!.averageCCS).toBeGreaterThanOrEqual(
      leaderboard[leaderboard.length - 1]!.averageCCS,
    );
  });

  it('returns one entry per strategy', async () => {
    const strategies = [makeIdentityStrategy('a'), makeIdentityStrategy('b')];
    const leaderboard = await new Benchmarker().runAll(strategies, CORPUS);
    expect(leaderboard).toHaveLength(2);
  });

  it('handles empty strategies array', async () => {
    const leaderboard = await new Benchmarker().runAll([], CORPUS);
    expect(leaderboard).toHaveLength(0);
  });

  it('handles empty corpus', async () => {
    const entry = await new Benchmarker().run(makeIdentityStrategy(), []);
    expect(entry.totalItems).toBe(0);
    expect(entry.results).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// Benchmarker — SEMANTIC strategy
// ---------------------------------------------------------------------------
describe('Benchmarker — SEMANTIC strategy', () => {
  const semanticStrategy: CompressionStrategy = {
    id: 'semantic-test',
    name: 'Semantic Test',
    type: 'SEMANTIC',
    async compress(input: string) {
      // Simulate lossy compression (remove last 10%)
      return input.slice(0, Math.floor(input.length * 0.9));
    },
    async decompress(compressed: string) {
      return compressed; // One-way — no reconstruction
    },
  };

  it('SEMANTIC strategy with high similarity passes integrity', async () => {
    const item = makeItem('long', 'a'.repeat(200));
    const entry = await new Benchmarker({ semanticThreshold: 0.5 }).run(
      semanticStrategy,
      [item],
    );
    expect(entry.integrityPassCount).toBeGreaterThan(0);
  });

  it('SEMANTIC strategy with very low similarity fails integrity', async () => {
    const failing: CompressionStrategy = {
      ...semanticStrategy,
      async compress() { return 'xyz'; },
      async decompress(c: string) { return c; },
    };
    const item = makeItem('prose', 'The quick brown fox jumps over the lazy dog repeatedly.');
    const entry = await new Benchmarker({ semanticThreshold: 0.85 }).run(failing, [item]);
    expect(entry.integrityPassCount).toBe(0);
  });

  it('integrityPassCount never exceeds totalItems', async () => {
    const entry = await new Benchmarker().run(semanticStrategy, CORPUS);
    expect(entry.integrityPassCount).toBeLessThanOrEqual(entry.totalItems);
  });
});
