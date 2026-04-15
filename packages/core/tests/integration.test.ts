/**
 * @cecilex/core — Integration Tests
 *
 * Verifies the full benchmark lifecycle: Setup → Execution → Tallying → Teardown.
 */

import { describe, it, expect, vi } from 'vitest';
import { Benchmarker } from '../src/benchmarker.js';
import type { CompressionStrategy, CorpusItem } from '../src/types.js';

describe('Benchmarker Integration', () => {
  const mockCorpus: CorpusItem[] = [
    { id: 'small', content: 'hello' },
    { id: 'medium', content: 'the quick brown fox' },
  ];

  const mockStrategy: CompressionStrategy = {
    id: 'mock-strategy',
    name: 'Mock Strategy',
    type: 'LOSSLESS',
    setup: vi.fn(async () => {}),
    teardown: vi.fn(async () => {}),
    compress: vi.fn(async (input: string) => `COMPRESSED:${input}`),
    decompress: vi.fn(async (input: string) => input.replace('COMPRESSED:', '')),
  };

  it('executes a full benchmark run correctly', async () => {
    const benchmarker = new Benchmarker();
    const result = await benchmarker.run(mockStrategy, mockCorpus);

    // Verify lifecycle calls
    expect(mockStrategy.setup).toHaveBeenCalledOnce();
    expect(mockStrategy.compress).toHaveBeenCalledTimes(mockCorpus.length);
    expect(mockStrategy.decompress).toHaveBeenCalledTimes(mockCorpus.length);
    expect(mockStrategy.teardown).toHaveBeenCalledOnce();

    // Verify scoring
    expect(result.strategyId).toBe('mock-strategy');
    expect(result.totalItems).toBe(mockCorpus.length);
    expect(result.integrityPassCount).toBe(mockCorpus.length);
    expect(result.averageCCS).toBeGreaterThan(0);
    expect(result.averageCCS).toBeLessThanOrEqual(1);

    // Verify individual results
    expect(result.results).toHaveLength(mockCorpus.length);
    // "COMPRESSED:hello" is longer than "hello". Ratio will be < 1.
    expect(result.results[0]!.ratio).toBeLessThan(1);
    expect(result.results[0]!.integrityMultiplier).toBe(1.0);
  });

  it('handles strategy failures gracefully in a multi-strategy run', async () => {
    const brokenStrategy: CompressionStrategy = {
      id: 'broken',
      name: 'Broken',
      type: 'LOSSLESS',
      compress: async () => { throw new Error('Boom'); },
      decompress: async () => '',
    };

    const benchmarker = new Benchmarker();
    const leaderboard = await benchmarker.runAll([mockStrategy, brokenStrategy], mockCorpus);

    expect(leaderboard).toHaveLength(2);
    expect(leaderboard[0]!.strategyId).toBe('mock-strategy');
    expect(leaderboard[1]!.strategyId).toBe('broken');
    expect(leaderboard[1]!.averageCCS).toBe(0);
  });
});
