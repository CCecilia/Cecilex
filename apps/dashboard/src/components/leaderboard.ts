/**
 * Cecilia Leaderboard — table component (with drill-down)
 */

import type { LeaderboardEntry } from '@cecilex/core';
import { openDrillDown } from './drill-down.js';

const MEDALS = ['🥇', '🥈', '🥉'];

function ccsColor(ccs: number): string {
  if (ccs >= 0.75) return 'text-emerald-400';
  if (ccs >= 0.5) return 'text-amber-400';
  return 'text-rose-400';
}

function ccsBarWidth(ccs: number): number {
  return Math.round(ccs * 100);
}

function formatPct(v: number): string {
  return `${(v * 100).toFixed(1)}%`;
}

export function renderLeaderboard(
  container: HTMLElement,
  leaderboard: LeaderboardEntry[],
): void {
  container.innerHTML = `
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-bold text-white">🏆 Leaderboard</h2>
      <span class="text-xs text-white/30">${leaderboard.length} strategies · ${leaderboard[0]?.totalItems ?? 0} corpus items · <span class="text-brand-400">Click a row to drill down</span></span>
    </div>

    <!-- Column headers -->
    <div class="grid grid-cols-[40px_1fr_120px_90px_90px_80px] gap-x-4 text-xs text-white/40 font-medium uppercase tracking-wider px-2 mb-3">
      <div></div>
      <div>Strategy</div>
      <div class="text-right">CCS</div>
      <div class="text-right">Tok Savings</div>
      <div class="text-right">Ratio</div>
      <div class="text-right">Integrity</div>
    </div>

    <!-- Rows -->
    <div id="leaderboard-rows" class="space-y-2">
      ${leaderboard.map((entry, idx) => renderRow(entry, idx)).join('')}
    </div>

    <!-- CCS Formula legend -->
    <div class="mt-6 pt-5 border-t border-white/5 text-xs text-white/30 font-mono">
      CCS = (Ratio×0.4 + TokenSavings×0.4 + SpeedFactor×0.2) × IntegrityMultiplier
    </div>
  `;

  // Wire up drill-down clicks
  const rows = container.querySelectorAll<HTMLElement>('.leaderboard-row');
  rows.forEach((row, idx) => {
    const entry = leaderboard[idx];
    if (!entry) return;
    row.addEventListener('click', () => {
      if (entry.results.length === 0) {
        // No per-item data — show a notice
        alert(`No per-item breakdown available for "${entry.strategyName}".\nRun cecilex with --driver to get full results.`);
        return;
      }
      openDrillDown(entry);
    });
  });
}

function renderRow(entry: LeaderboardEntry, idx: number): string {
  const medal = MEDALS[idx] ?? `#${idx + 1}`;
  const color = ccsColor(entry.averageCCS);
  const barWidth = ccsBarWidth(entry.averageCCS);
  const integrityOk =
    entry.integrityPassCount === entry.totalItems
      ? 'text-emerald-400'
      : 'text-amber-400';
  const hasDrillDown = entry.results.length > 0;

  return `
    <div class="leaderboard-row grid grid-cols-[40px_1fr_120px_90px_90px_80px] gap-x-4 items-center
                bg-white/[0.02] hover:bg-white/[0.06] transition-all rounded-xl px-2 py-3
                border border-white/0 hover:border-brand-500/20
                ${hasDrillDown ? 'cursor-pointer' : 'cursor-default'} group">
      <!-- Rank -->
      <div class="text-center text-sm font-bold ${idx < 3 ? `rank-${idx + 1}` : 'text-white/40'}">
        ${medal}
      </div>

      <!-- Strategy name + bar -->
      <div class="min-w-0">
        <div class="flex items-center gap-2">
          <span class="text-sm font-medium text-white truncate">${entry.strategyName}</span>
          ${hasDrillDown ? '<span class="text-[10px] text-brand-400/60 group-hover:text-brand-400 transition-colors shrink-0">↗ details</span>' : ''}
        </div>
        <div class="mt-1.5 bg-white/5 rounded-full h-1.5 w-full overflow-hidden">
          <div class="ccs-bar" style="width:${barWidth}%"></div>
        </div>
      </div>

      <!-- CCS -->
      <div class="text-right">
        <span class="text-sm font-bold font-mono ${color}">${entry.averageCCS.toFixed(4)}</span>
      </div>

      <!-- Token savings -->
      <div class="text-right text-sm text-white/70 font-mono">
        ${formatPct(entry.averageTokenSavings)}
      </div>

      <!-- Ratio -->
      <div class="text-right text-sm text-white/70 font-mono">
        ${entry.averageRatio.toFixed(2)}×
      </div>

      <!-- Integrity -->
      <div class="text-right text-sm font-mono ${integrityOk}">
        ${entry.integrityPassCount}/${entry.totalItems}
      </div>
    </div>
  `;
}
