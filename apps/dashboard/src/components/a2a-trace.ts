/**
 * A2A Trace View component
 *
 * Shows a hop-by-hop trace of how a message traveled through the
 * agent-to-agent compression chain. Diffs are highlighted:
 *   - Green  = functionally valid (similarity ≥ threshold)
 *   - Red    = integrity failure / drift detected
 */

import type { A2ASimulationResult } from '@cecilex/core';

export function renderA2APanel(
  container: HTMLElement,
  a2aResults: A2ASimulationResult[][] | null,
): void {
  if (!a2aResults || a2aResults.length === 0) {
    container.innerHTML = `
      <div class="text-center py-10 text-white/30">
        <p class="text-4xl mb-3">📡</p>
        <p class="text-sm">No A2A simulation data available.</p>
        <p class="text-xs mt-1">Run <code class="font-mono text-brand-400">cecilex run --a2a</code> to generate traces.</p>
      </div>`;
    return;
  }

  // Flatten: for each strategy, show the first message trace (most illustrative)
  const traces = a2aResults.map((strategyRuns) => strategyRuns[0]).filter(Boolean);

  container.innerHTML = `
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-bold text-white">📡 A2A Trace View</h2>
      <span class="text-xs text-white/30">${traces.length} strategy trace(s)</span>
    </div>

    <div class="space-y-6">
      ${traces.map((t) => renderTrace(t!)).join('')}
    </div>
  `;
}

function renderTrace(result: A2ASimulationResult): string {
  const statusBadge = result.endToEndValid
    ? `<span class="badge badge-lossless">✓ Valid End-to-End</span>`
    : `<span class="badge" style="background:rgba(239,68,68,0.15);color:#f87171;border-color:rgba(239,68,68,0.2)">✗ Integrity Drift</span>`;

  const hops = result.hops.map((hop, i) => renderHop(hop, i, result.hops.length)).join(
    `<div class="flex justify-center text-white/20 text-lg my-1">↓</div>`,
  );

  return `
    <div class="bg-white/[0.02] border border-white/5 rounded-xl p-4">
      <div class="flex items-center justify-between mb-3">
        <span class="text-sm font-mono text-brand-400">${result.strategyId}</span>
        ${statusBadge}
      </div>
      <div class="space-y-1">${hops}</div>
    </div>
  `;
}

function renderHop(
  hop: { agentId: string; compressed: string; functionallyValid?: boolean },
  idx: number,
  total: number,
): string {
  const isFirst = idx === 0;
  const isValid = hop.functionallyValid !== false; // treat undefined (sender) as valid

  const borderColor = isFirst
    ? 'border-brand-500/30'
    : isValid
      ? 'border-emerald-500/30'
      : 'border-rose-500/30';

  const labelColor = isFirst
    ? 'text-brand-400'
    : isValid
      ? 'text-emerald-400'
      : 'text-rose-400';

  const role = isFirst ? 'SENDER (compressed)' : idx === total - 1 ? 'RECEIVER (decompressed)' : `HOP ${idx}`;
  const preview = hop.compressed.slice(0, 220).replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const truncated = hop.compressed.length > 220;

  const driftBadge =
    !isFirst && !isValid
      ? `<div class="mt-2 px-2 py-1 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
           ⚠ Semantic drift detected — similarity below threshold
         </div>`
      : '';

  return `
    <div class="rounded-lg border ${borderColor} bg-white/[0.015] p-3">
      <div class="flex items-center gap-2 mb-2">
        <span class="text-xs font-mono font-bold ${labelColor}">${hop.agentId}</span>
        <span class="text-xs text-white/30">${role}</span>
        ${!isFirst && isValid ? '<span class="ml-auto text-emerald-400 text-xs">✓</span>' : ''}
        ${!isFirst && !isValid ? '<span class="ml-auto text-rose-400 text-xs">✗</span>' : ''}
      </div>
      <pre class="text-xs font-mono text-white/50 whitespace-pre-wrap break-all leading-relaxed">${preview}${truncated ? '<span class="text-white/20">…</span>' : ''}</pre>
      ${driftBadge}
    </div>
  `;
}
