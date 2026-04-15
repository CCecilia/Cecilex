/**
 * @cecilex/core — Agent-to-Agent (A2A) Simulation
 *
 * Verifies that a message compressed by Agent A remains functionally valid
 * when received and decompressed by Agent B (using the same strategy).
 *
 * In a real deployment, Agent A and Agent B may be separate processes or
 * even different model instances. This simulator models that boundary by
 * calling compress/decompress without shared in-memory state.
 */

import { approximateSimilarity } from './ccs.js';
import type {
  A2AMessage,
  A2ASimulationResult,
  CompressionStrategy,
} from './types.js';

export interface A2AOptions {
  /**
   * Similarity threshold to consider a hop "functionally valid" for SEMANTIC
   * strategies. For LOSSLESS, an exact match is required.
   * Default: 0.85
   */
  threshold?: number;
}

/**
 * Simulate a multi-hop agent chain:
 *   original → compress (A) → transmit → decompress (B) → validate
 *
 * @param strategy - must implement both compress and decompress
 * @param messages - original payloads to send through the chain
 * @param agents   - agent IDs (A, B, …); must have ≥ 2 entries
 */
export async function simulateA2A(
  strategy: CompressionStrategy,
  messages: string[],
  agents: string[] = ['agent-A', 'agent-B'],
  options: A2AOptions = {},
): Promise<A2ASimulationResult[]> {
  const threshold = options.threshold ?? 0.85;
  const results: A2ASimulationResult[] = [];

  for (const original of messages) {
    const hops: A2AMessage[] = [];
    let endToEndValid = true;

    // Compress at Agent A
    const agentA = agents[0] ?? 'agent-A';
    const compressed = await strategy.compress(original);
    hops.push({ agentId: agentA, compressed });

    // Each subsequent agent receives and decompresses
    for (let i = 1; i < agents.length; i++) {
      const agentId = agents[i] ?? `agent-${i}`;
      const decompressed = await strategy.decompress(compressed);

      let functionallyValid: boolean;
      if (strategy.type === 'LOSSLESS') {
        functionallyValid = decompressed === original;
      } else {
        const sim = approximateSimilarity(original, decompressed);
        functionallyValid = sim >= threshold;
      }

      hops.push({ agentId, compressed: decompressed, functionallyValid });

      if (!functionallyValid) {
        endToEndValid = false;
      }
    }

    results.push({
      strategyId: strategy.id,
      hops,
      endToEndValid,
    });
  }

  return results;
}
