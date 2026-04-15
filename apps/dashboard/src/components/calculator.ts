/**
 * Cost Savings Calculator — with pricing presets
 *
 * Pricing presets updated for April 2026 rates.
 * Users can select a model preset or enter custom rates.
 */

import type { LeaderboardEntry } from '@cecilex/core';

// ---------------------------------------------------------------------------
// Pricing presets (per million tokens, April 2026)
// ---------------------------------------------------------------------------
interface ModelPreset {
  label: string;
  inputCostPerMTk: number;
  outputCostPerMTk: number;
}

const PRESETS: ModelPreset[] = [
  { label: 'GPT-4o (Apr 2026)',        inputCostPerMTk: 5.00,  outputCostPerMTk: 15.00 },
  { label: 'GPT-4o mini (Apr 2026)',   inputCostPerMTk: 0.15,  outputCostPerMTk: 0.60  },
  { label: 'Claude Sonnet 4',          inputCostPerMTk: 3.00,  outputCostPerMTk: 15.00 },
  { label: 'Gemini 2.0 Flash',         inputCostPerMTk: 0.10,  outputCostPerMTk: 0.40  },
  { label: 'Gemini 2.5 Pro',           inputCostPerMTk: 1.25,  outputCostPerMTk: 10.00 },
  { label: 'Custom',                   inputCostPerMTk: 5.00,  outputCostPerMTk: 15.00 },
];

export function renderCalculator(
  container: HTMLElement,
  leaderboard: LeaderboardEntry[],
): void {
  const top = leaderboard[0];
  const defaultSavings = top?.averageTokenSavings ?? 0.7;

  container.innerHTML = `
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-bold text-white">💰 Cost Savings Calculator</h2>
      <span class="text-xs text-white/30">Pricing as of Apr 2026</span>
    </div>

    <div class="grid md:grid-cols-2 gap-8">
      <!-- Inputs -->
      <div class="space-y-4">

        <!-- Model preset selector -->
        <div>
          <label class="block text-sm text-white/60 mb-1.5">Model / Pricing Preset</label>
          <select id="calc-preset" class="input-field">
            ${PRESETS.map((p, i) => `<option value="${i}">${p.label} — $${p.inputCostPerMTk}/M in · $${p.outputCostPerMTk}/M out</option>`).join('')}
          </select>
        </div>

        <!-- Custom pricing (hidden unless "Custom" preset selected) -->
        <div id="calc-custom-pricing" class="hidden space-y-3 pl-3 border-l border-brand-500/30">
          <div>
            <label class="block text-xs text-white/50 mb-1">Input cost ($/M tokens)</label>
            <input id="calc-custom-input" type="number" min="0" step="0.01" value="5.00" class="input-field text-sm" />
          </div>
          <div>
            <label class="block text-xs text-white/50 mb-1">Output cost ($/M tokens)</label>
            <input id="calc-custom-output" type="number" min="0" step="0.01" value="15.00" class="input-field text-sm" />
          </div>
        </div>

        <div>
          <label class="block text-sm text-white/60 mb-1.5">Monthly Input Tokens (millions)</label>
          <input id="calc-input-tokens" type="number" min="0" step="0.1" value="10"
                 class="input-field" placeholder="e.g. 10" />
        </div>

        <div>
          <label class="block text-sm text-white/60 mb-1.5">Monthly Output Tokens (millions)</label>
          <input id="calc-output-tokens" type="number" min="0" step="0.1" value="3"
                 class="input-field" placeholder="e.g. 3" />
        </div>

        <div>
          <label class="block text-sm text-white/60 mb-1.5">
            Token Savings Rate
            <span class="text-brand-400 ml-1">(leaderboard top: ${(defaultSavings * 100).toFixed(1)}%)</span>
          </label>
          <div class="flex items-center gap-3">
            <input id="calc-savings-rate" type="range" min="0" max="100"
                   value="${Math.round(defaultSavings * 100)}" class="w-full accent-brand-500" />
            <span id="calc-savings-label" class="text-sm font-mono text-brand-400 w-12 text-right">
              ${Math.round(defaultSavings * 100)}%
            </span>
          </div>
        </div>

        <button id="calc-btn" class="btn-primary w-full justify-center">
          Calculate Savings
        </button>
      </div>

      <!-- Results -->
      <div id="calc-results" class="space-y-4">
        <!-- Populated by JS -->
      </div>
    </div>
  `;

  // --- Element refs ---
  const presetEl    = document.getElementById('calc-preset') as HTMLSelectElement;
  const customBox   = document.getElementById('calc-custom-pricing')!;
  const customIn    = document.getElementById('calc-custom-input') as HTMLInputElement;
  const customOut   = document.getElementById('calc-custom-output') as HTMLInputElement;
  const inputEl     = document.getElementById('calc-input-tokens') as HTMLInputElement;
  const outputEl    = document.getElementById('calc-output-tokens') as HTMLInputElement;
  const rateEl      = document.getElementById('calc-savings-rate') as HTMLInputElement;
  const rateLabel   = document.getElementById('calc-savings-label')!;
  const btn         = document.getElementById('calc-btn')!;
  const resultsEl   = document.getElementById('calc-results')!;

  // --- Preset selector ---
  presetEl.addEventListener('change', () => {
    const idx = parseInt(presetEl.value, 10);
    const isCustom = idx === PRESETS.length - 1;
    customBox.classList.toggle('hidden', !isCustom);
    calculate();
  });

  // --- Savings range ---
  rateEl.addEventListener('input', () => {
    rateLabel.textContent = `${rateEl.value}%`;
  });

  // --- Helpers ---
  function getPreset(): ModelPreset {
    const idx = parseInt(presetEl.value, 10);
    const preset = PRESETS[idx]!;
    if (idx === PRESETS.length - 1) {
      return {
        label: 'Custom',
        inputCostPerMTk: parseFloat(customIn.value) || preset.inputCostPerMTk,
        outputCostPerMTk: parseFloat(customOut.value) || preset.outputCostPerMTk,
      };
    }
    return preset;
  }

  const calculate = () => {
    const preset = getPreset();
    const inputMTk = parseFloat(inputEl.value) || 0;
    const outputMTk = parseFloat(outputEl.value) || 0;
    const savings = parseFloat(rateEl.value) / 100;

    const baseCost = inputMTk * preset.inputCostPerMTk + outputMTk * preset.outputCostPerMTk;
    const compressedInputMTk = inputMTk * (1 - savings);
    const newCost = compressedInputMTk * preset.inputCostPerMTk + outputMTk * preset.outputCostPerMTk;
    const saved = baseCost - newCost;
    const savedPct = baseCost > 0 ? (saved / baseCost) * 100 : 0;

    resultsEl.innerHTML = `
      <div class="space-y-3">
        <div class="text-xs text-white/30 mb-1 font-mono">${preset.label}</div>

        <div class="bg-white/[0.03] rounded-xl p-4 border border-white/5">
          <div class="text-xs text-white/40 uppercase tracking-wider mb-1">Before Compression</div>
          <div class="text-2xl font-bold text-white">$${baseCost.toFixed(2)}<span class="text-sm text-white/40">/mo</span></div>
          <div class="text-xs text-white/30 mt-1">${inputMTk}M in · ${outputMTk}M out · $${preset.inputCostPerMTk}/$${preset.outputCostPerMTk} per M</div>
        </div>

        <div class="bg-emerald-500/10 rounded-xl p-4 border border-emerald-500/20">
          <div class="text-xs text-emerald-400/70 uppercase tracking-wider mb-1">After Compression</div>
          <div class="text-2xl font-bold text-emerald-400">$${newCost.toFixed(2)}<span class="text-sm text-emerald-400/60">/mo</span></div>
          <div class="text-xs text-emerald-400/50 mt-1">${(compressedInputMTk).toFixed(2)}M effective input tokens</div>
        </div>

        <div class="bg-brand-500/10 rounded-xl p-4 border border-brand-500/20">
          <div class="text-xs text-brand-400/70 uppercase tracking-wider mb-1">Projected Savings</div>
          <div class="text-3xl font-extrabold text-brand-300">$${saved.toFixed(2)}<span class="text-base text-brand-400/60">/mo</span></div>
          <div class="text-sm text-brand-400 mt-1">${savedPct.toFixed(1)}% reduction · $${(saved * 12).toFixed(0)}/yr</div>
        </div>
      </div>
    `;
  };

  btn.addEventListener('click', calculate);
  customIn.addEventListener('input', calculate);
  customOut.addEventListener('input', calculate);
  calculate();
}
