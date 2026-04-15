/**
 * Dashboard main entry — bootstraps the Cecilia Leaderboard UI
 */

import './style.css';
import { renderLeaderboard } from './components/leaderboard.js';
import { renderCalculator } from './components/calculator.js';
import { renderA2APanel } from './components/a2a-trace.js';
import type { LeaderboardEntry, A2ASimulationResult } from '@cecilex/core';

// ---------------------------------------------------------------------------
// Mock data — replaced by real results.json in production
// ---------------------------------------------------------------------------
const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  {
    strategyId: 'alpha-bytecode-v2',
    strategyName: 'Alpha Bytecode v2',
    averageCCS: 0.8741,
    averageRatio: 4.28,
    averageTokenSavings: 0.766,
    averageSpeedFactor: 0.921,
    integrityPassCount: 12,
    totalItems: 12,
    results: [],
  },
  {
    strategyId: 'swarm-dense-v1',
    strategyName: 'Swarm Dense v1',
    averageCCS: 0.7913,
    averageRatio: 3.61,
    averageTokenSavings: 0.723,
    averageSpeedFactor: 0.885,
    integrityPassCount: 11,
    totalItems: 12,
    results: [],
  },
  {
    strategyId: 'semantic-fold-v1',
    strategyName: 'Semantic Fold (Ollama/Gemini)',
    averageCCS: 0.6340,
    averageRatio: 2.94,
    averageTokenSavings: 0.660,
    averageSpeedFactor: 0.812,
    integrityPassCount: 12,
    totalItems: 12,
    results: [],
  },
  {
    strategyId: 'identity',
    strategyName: 'Identity (no-op)',
    averageCCS: 0.1954,
    averageRatio: 1.0,
    averageTokenSavings: 0.0,
    averageSpeedFactor: 0.998,
    integrityPassCount: 12,
    totalItems: 12,
    results: [],
  },
];

const MOCK_A2A: A2ASimulationResult[][] = [
  [
    {
      strategyId: 'alpha-bytecode-v2',
      endToEndValid: true,
      hops: [
        { agentId: 'agent-A', compressed: '[NS:α=you|β=the|γ=and|δ=is] α r ν α orchestrator responsible for planning, delegation γ synthesis.' },
        { agentId: 'agent-B', compressed: 'you are the orchestrator responsible for planning, delegation and synthesis.', functionallyValid: true },
      ],
    },
  ],
  [
    {
      strategyId: 'semantic-fold-v1',
      endToEndValid: false,
      hops: [
        { agentId: 'agent-A', compressed: 'Orchestrate: plan, delegate, synthesize tasks across agents.' },
        { agentId: 'agent-B', compressed: 'Orchestrate: plan, delegate, synthesize.', functionallyValid: false },
      ],
    },
  ],
];

// ---------------------------------------------------------------------------
// Bootstrap
// ---------------------------------------------------------------------------

interface ResultsFile {
  leaderboard: LeaderboardEntry[];
  a2aResults: A2ASimulationResult[][] | null;
}

async function boot() {
  const app = document.getElementById('app')!;

  // Try loading real results first
  let leaderboard = MOCK_LEADERBOARD;
  let a2aResults: A2ASimulationResult[][] | null = MOCK_A2A;

  try {
    const res = await fetch('/results/results.json');
    if (res.ok) {
      const data = await res.json() as ResultsFile;
      leaderboard = data.leaderboard;
      a2aResults = data.a2aResults;
    }
  } catch {
    // Fall through to mock data
  }

  app.innerHTML = `
    <div class="max-w-6xl mx-auto px-4 py-12 space-y-12">
      <!-- Header -->
      <header class="text-center space-y-4 animate-in">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-medium mb-2">
          <span class="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse"></span>
          BENCHMARK SUITE v0.1
        </div>
        <h1 class="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-brand-300 via-violet-300 to-purple-400 bg-clip-text text-transparent">
          Cecilia Leaderboard
        </h1>
        <p class="text-white/50 text-lg max-w-xl mx-auto">
          Universal rankings for AI prompt and MCP compression strategies,
          powered by the <span class="text-brand-400 font-medium">CCS formula</span>.
        </p>
      </header>

      <!-- Stats row -->
      <div id="stats-row" class="grid grid-cols-2 md:grid-cols-4 gap-4 animate-in animate-in-delay-1"></div>

      <!-- Leaderboard table -->
      <section id="leaderboard-section" class="glass-card p-6 animate-in animate-in-delay-2"></section>

      <!-- A2A Trace View -->
      <section id="a2a-section" class="glass-card p-6 animate-in animate-in-delay-3"></section>

      <!-- Calculator -->
      <section id="calculator-section" class="glass-card p-6 animate-in animate-in-delay-4"></section>

      <!-- Footer -->
      <footer class="text-center text-white/20 text-xs pb-4">
        cecilex © ${new Date().getFullYear()} — Cecilia Compression Score engine
      </footer>
    </div>
  `;

  renderStats(leaderboard);

  const leaderboardSection = document.getElementById('leaderboard-section')!;
  renderLeaderboard(leaderboardSection, leaderboard);

  const a2aSection = document.getElementById('a2a-section')!;
  renderA2APanel(a2aSection, a2aResults);

  const calcSection = document.getElementById('calculator-section')!;
  renderCalculator(calcSection, leaderboard);
}

function renderStats(leaderboard: LeaderboardEntry[]): void {
  const statsRow = document.getElementById('stats-row')!;
  const top = leaderboard[0];
  if (!top) return;

  const avgSavings = top.averageTokenSavings;
  const topRatio = top.averageRatio;
  const strategies = leaderboard.length;

  const stats = [
    { label: 'Top CCS', value: top.averageCCS.toFixed(4), sub: top.strategyName },
    { label: 'Avg Token Savings', value: `${(avgSavings * 100).toFixed(1)}%`, sub: 'top strategy' },
    { label: 'Best Ratio', value: `${topRatio.toFixed(2)}×`, sub: 'compression' },
    { label: 'Strategies', value: String(strategies), sub: 'benchmarked' },
  ];

  statsRow.innerHTML = stats
    .map(
      (s) => `
    <div class="stat-card">
      <div class="text-2xl font-bold text-white">${s.value}</div>
      <div class="text-sm font-medium text-white/70">${s.label}</div>
      <div class="text-xs text-white/30">${s.sub}</div>
    </div>
  `,
    )
    .join('');
}

boot();
