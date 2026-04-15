/**
 * @cecilex/core — Unit tests for A2A simulation
 *
 * @module
 */

import { describe, it, expect } from 'vitest';
import { simulateA2A } from '../src/a2a.js';
import type { CompressionStrategy } from '../src/types.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Perfect round-trip LOSSLESS strategy. */
const identityStrategy: CompressionStrategy = {
  id: 'identity',
  name: 'Identity',
  type: 'LOSSLESS',
  async compress(input: string) { return input; },
  async decompress(compressed: string) { return compressed; },
};

/** LOSSLESS strategy that corrupts on decompress — always fails integrity. */
const corruptingStrategy: CompressionStrategy = {
  id: 'corrupting',
  name: 'Corrupting',
  type: 'LOSSLESS',
  async compress(input: string) { return `[C]${input}`; },
  async decompress(_c: string) { return 'CORRUPTED_OUTPUT'; },
};

/** SEMANTIC strategy — one-way, returns compressed as-is from decompress. */
const semanticStrategy: CompressionStrategy = {
  id: 'semantic',
  name: 'Semantic',
  type: 'SEMANTIC',
  async compress(input: string) { return input.slice(0, Math.ceil(input.length * 0.8)); },
  async decompress(c: string) { return c; },
};

// ---------------------------------------------------------------------------
// simulateA2A — basic contract
// ---------------------------------------------------------------------------
describe('simulateA2A — basic contract', () => {
  it('returns one result per message', async () => {
    const messages = ['hello', 'world', 'test'];
    const results = await simulateA2A(identityStrategy, messages);
    expect(results).toHaveLength(3);
  });

  it('returns empty array for empty messages', async () => {
    const results = await simulateA2A(identityStrategy, []);
    expect(results).toHaveLength(0);
  });

  it('each result has the correct strategyId', async () => {
    const results = await simulateA2A(identityStrategy, ['hello']);
    expect(results[0]!.strategyId).toBe('identity');
  });

  it('has correct number of hops (agent count)', async () => {
    const results = await simulateA2A(identityStrategy, ['hello'], ['A', 'B', 'C']);
    // 1 sender hop + 2 receiver hops
    expect(results[0]!.hops).toHaveLength(3);
  });

  it('first hop has no functionallyValid field (sender role)', async () => {
    const results = await simulateA2A(identityStrategy, ['hello']);
    expect(results[0]!.hops[0]!.functionallyValid).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// LOSSLESS integrity
// ---------------------------------------------------------------------------
describe('simulateA2A — LOSSLESS integrity', () => {
  it('endToEndValid = true for perfect round-trip (identity)', async () => {
    const results = await simulateA2A(identityStrategy, ['the quick brown fox']);
    expect(results[0]!.endToEndValid).toBe(true);
  });

  it('endToEndValid = false when decompress corrupts output', async () => {
    const results = await simulateA2A(corruptingStrategy, ['hello world']);
    expect(results[0]!.endToEndValid).toBe(false);
  });

  it('receiving hop functionallyValid = true for identity strategy', async () => {
    const results = await simulateA2A(identityStrategy, ['hello'], ['A', 'B']);
    expect(results[0]!.hops[1]!.functionallyValid).toBe(true);
  });

  it('receiving hop functionallyValid = false for corrupting strategy', async () => {
    const results = await simulateA2A(corruptingStrategy, ['hello'], ['A', 'B']);
    expect(results[0]!.hops[1]!.functionallyValid).toBe(false);
  });

  it('handles multiple messages independently', async () => {
    const results = await simulateA2A(identityStrategy, ['msg1', 'msg2', 'msg3']);
    expect(results.every((r) => r.endToEndValid)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// SEMANTIC integrity
// ---------------------------------------------------------------------------
describe('simulateA2A — SEMANTIC integrity', () => {
  it('high similarity input passes at low threshold', async () => {
    const longMsg = 'a'.repeat(100) + ' some words here';
    const results = await simulateA2A(
      semanticStrategy,
      [longMsg],
      ['A', 'B'],
      { threshold: 0.5 },
    );
    expect(results[0]!.endToEndValid).toBe(true);
  });

  it('completely different decompressed output fails at high threshold', async () => {
    const badSemantic: CompressionStrategy = {
      ...semanticStrategy,
      async compress() { return 'xyz'; },
      async decompress(c: string) { return c; },
    };
    const results = await simulateA2A(
      badSemantic,
      ['the quick brown fox jumps over the lazy dog'],
      ['A', 'B'],
      { threshold: 0.85 },
    );
    expect(results[0]!.endToEndValid).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Multi-hop chains
// ---------------------------------------------------------------------------
describe('simulateA2A — multi-hop', () => {
  it('3-agent chain: all hops valid for identity', async () => {
    const results = await simulateA2A(
      identityStrategy,
      ['multi-hop test'],
      ['agent-A', 'agent-B', 'agent-C'],
    );
    const hops = results[0]!.hops;
    expect(hops[1]!.functionallyValid).toBe(true);
    expect(hops[2]!.functionallyValid).toBe(true);
    expect(results[0]!.endToEndValid).toBe(true);
  });

  it('3-agent chain fails end-to-end if any hop fails', async () => {
    const results = await simulateA2A(
      corruptingStrategy,
      ['test'],
      ['A', 'B', 'C'],
    );
    expect(results[0]!.endToEndValid).toBe(false);
  });

  it('uses default agents [agent-A, agent-B] when none specified', async () => {
    const results = await simulateA2A(identityStrategy, ['hello']);
    expect(results[0]!.hops[0]!.agentId).toBe('agent-A');
    expect(results[0]!.hops[1]!.agentId).toBe('agent-B');
  });

  it('uses custom agent IDs', async () => {
    const results = await simulateA2A(identityStrategy, ['hi'], ['sender', 'receiver']);
    expect(results[0]!.hops[0]!.agentId).toBe('sender');
    expect(results[0]!.hops[1]!.agentId).toBe('receiver');
  });
});
