/**
 * Per-Item Drill-Down modal
 *
 * Clicking a strategy row in the leaderboard opens this panel showing
 * per-corpus-item CCS, ratio, token savings, and integrity for that strategy.
 *
 * Rendering is done by injecting a modal overlay into <body>.
 */

import type { LeaderboardEntry } from '@cecilex/core';

export function openDrillDown(entry: LeaderboardEntry): void {
  // Remove any existing modal
  document.getElementById('drilldown-modal')?.remove();

  const modal = document.createElement('div');
  modal.id = 'drilldown-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4';
  modal.innerHTML = `
    <!-- Backdrop -->
    <div id="drilldown-backdrop"
         class="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>

    <!-- Panel -->
    <div class="relative z-10 w-full max-w-3xl max-h-[80vh] overflow-y-auto
                bg-surface-800 border border-white/10 rounded-2xl shadow-2xl
                shadow-black/60 p-6 animate-in">

      <!-- Header -->
      <div class="flex items-start justify-between mb-6">
        <div>
          <h3 class="text-lg font-bold text-white">${entry.strategyName}</h3>
          <p class="text-xs text-white/40 mt-0.5 font-mono">${entry.strategyId}</p>
        </div>
        <button id="drilldown-close"
                class="text-white/40 hover:text-white transition-colors text-xl leading-none mt-0.5">
          ✕
        </button>
      </div>

      <!-- Summary row -->
      <div class="grid grid-cols-4 gap-3 mb-6">
        ${summaryCard('Avg CCS', entry.averageCCS.toFixed(4), ccsColor(entry.averageCCS))}
        ${summaryCard('Avg Ratio', entry.averageRatio.toFixed(2) + '×', 'text-brand-400')}
        ${summaryCard('Avg Tok Savings', (entry.averageTokenSavings * 100).toFixed(1) + '%', 'text-emerald-400')}
        ${summaryCard('Integrity', `${entry.integrityPassCount}/${entry.totalItems}`,
          entry.integrityPassCount === entry.totalItems ? 'text-emerald-400' : 'text-amber-400')}
      </div>

      <!-- Per-item table -->
      <div class="space-y-2">
        <div class="grid grid-cols-[1fr_80px_70px_70px_60px_70px] gap-x-3
                    text-xs text-white/35 font-medium uppercase tracking-wider px-2 mb-2">
          <div>Corpus Item</div>
          <div class="text-right">CCS</div>
          <div class="text-right">Ratio</div>
          <div class="text-right">TokSav</div>
          <div class="text-right">Speed</div>
          <div class="text-right">Integrity</div>
        </div>

        ${entry.results.map((r) => `
          <div class="grid grid-cols-[1fr_80px_70px_70px_60px_70px] gap-x-3 items-center
                      bg-white/[0.02] hover:bg-white/[0.04] transition-colors
                      rounded-xl px-2 py-2.5 border border-white/0 hover:border-white/5">
            <div class="text-sm text-white/80 font-mono truncate">${r.corpusItemId}</div>
            <div class="text-right text-sm font-bold font-mono ${ccsColor({ averageCCS: r.ccs } as LeaderboardEntry)}">${r.ccs.toFixed(4)}</div>
            <div class="text-right text-sm text-white/60 font-mono">${r.ratio.toFixed(2)}×</div>
            <div class="text-right text-sm text-white/60 font-mono">${(r.tokenSavings * 100).toFixed(1)}%</div>
            <div class="text-right text-sm text-white/60 font-mono">${(r.speedFactor * 100).toFixed(0)}%</div>
            <div class="text-right text-sm font-mono ${r.integrityMultiplier > 0 ? 'text-emerald-400' : 'text-rose-400'}">
              ${r.integrityMultiplier > 0 ? '✓' : '✗'} ${r.integrityMultiplier.toFixed(2)}
            </div>
          </div>
        `).join('')}
      </div>

      <!-- CCS bar per item -->
      <div class="mt-6 pt-5 border-t border-white/5 space-y-2">
        <p class="text-xs text-white/30 mb-3 uppercase tracking-wider">CCS per item</p>
        ${entry.results.map((r) => `
          <div class="flex items-center gap-3">
            <span class="text-xs font-mono text-white/40 w-36 truncate">${r.corpusItemId}</span>
            <div class="flex-1 bg-white/5 rounded-full h-1.5 overflow-hidden">
              <div class="h-full rounded-full transition-all duration-700"
                   style="width:${Math.round(r.ccs * 100)}%;background:linear-gradient(90deg,#6366f1,#8b5cf6)">
              </div>
            </div>
            <span class="text-xs font-mono text-white/50 w-12 text-right">${r.ccs.toFixed(3)}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Close handlers
  document.getElementById('drilldown-close')!.addEventListener('click', closeDrillDown);
  document.getElementById('drilldown-backdrop')!.addEventListener('click', closeDrillDown);
  document.addEventListener('keydown', handleEsc);
}

function closeDrillDown(): void {
  document.getElementById('drilldown-modal')?.remove();
  document.removeEventListener('keydown', handleEsc);
}

function handleEsc(e: KeyboardEvent): void {
  if (e.key === 'Escape') closeDrillDown();
}

function summaryCard(label: string, value: string, colorClass: string): string {
  return `
    <div class="bg-white/[0.03] border border-white/5 rounded-xl p-3 text-center">
      <div class="text-lg font-bold ${colorClass}">${value}</div>
      <div class="text-xs text-white/40 mt-0.5">${label}</div>
    </div>
  `;
}

function ccsColor(entry: Pick<LeaderboardEntry, 'averageCCS'>): string {
  if (entry.averageCCS >= 0.75) return 'text-emerald-400';
  if (entry.averageCCS >= 0.5) return 'text-amber-400';
  return 'text-rose-400';
}
