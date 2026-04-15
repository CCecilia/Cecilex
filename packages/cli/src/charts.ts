/**
 * @cecilex/cli — Terminal CCS histogram
 *
 * Renders an asciichart bar chart of per-strategy CCS scores
 * directly in the terminal after a benchmark run.
 */

// asciichart has no @types — use require-style dynamic import
// to keep the rest of the codebase clean ESM.
import { createRequire } from 'node:module';
import chalk from 'chalk';
import type { LeaderboardEntry } from '@cecilex/core';

const require = createRequire(import.meta.url);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const asciichart = require('asciichart') as {
  plot(series: number[], opts?: { height?: number; colors?: number[] }): string;
  blue: number; green: number; red: number; yellow: number;
};

// ---------------------------------------------------------------------------
// CCS Histogram
// ---------------------------------------------------------------------------

/**
 * Renders a compact terminal histogram of CCS scores.
 * Strategies are displayed in leaderboard order (highest CCS first).
 */
export function printCCSChart(leaderboard: LeaderboardEntry[]): void {
  if (leaderboard.length === 0) return;

  const scores = leaderboard.map((e) => e.averageCCS);

  console.log(chalk.bold('\n  ── CCS Distribution ──\n'));

  // asciichart works on a time-series model; for a bar chart we repeat
  // each value 3 times to give it visible width.
  const expanded: number[] = scores.flatMap((s) => [s, s, s]);

  const chart = asciichart.plot(expanded, {
    height: 8,
    colors: [asciichart.blue],
  });

  // Indent every line
  const indented = chart
    .split('\n')
    .map((l: string) => `  ${l}`)
    .join('\n');

  console.log(indented);

  // X-axis labels (strategy names, abbreviated)
  const labels = leaderboard.map((e) => e.strategyName.slice(0, 14).padEnd(14));
  console.log('\n  ' + labels.join('  '));
  console.log();
}

// ---------------------------------------------------------------------------
// Per-corpus-item breakdown chart
// ---------------------------------------------------------------------------

/**
 * Renders a per-corpus-item CCS breakdown for a single strategy.
 */
export function printItemBreakdown(entry: LeaderboardEntry): void {
  if (entry.results.length === 0) return;

  console.log(
    chalk.bold(`\n  ── ${entry.strategyName} — Per-Item CCS ──\n`),
  );

  const scores = entry.results.map((r) => r.ccs);
  const expanded = scores.flatMap((s) => [s, s, s]);

  const chart = asciichart.plot(expanded, {
    height: 6,
    colors: [asciichart.green],
  });

  const indented = chart
    .split('\n')
    .map((l: string) => `  ${l}`)
    .join('\n');

  console.log(indented);

  const labels = entry.results.map((r) =>
    r.corpusItemId.slice(0, 16).padEnd(16),
  );
  console.log('\n  ' + labels.join('  '));
  console.log();
}

// ---------------------------------------------------------------------------
// Token savings bar (simple sparkline using unicode blocks)
// ---------------------------------------------------------------------------

const BLOCKS = [' ', '▏', '▎', '▍', '▌', '▋', '▊', '▉', '█'];

function sparkBar(value: number, width = 20): string {
  const filled = value * width;
  const full = Math.floor(filled);
  const partial = Math.round((filled - full) * 8);
  return '█'.repeat(full) + (BLOCKS[partial] ?? '') + '░'.repeat(Math.max(0, width - full - 1));
}

export function printSavingsBar(leaderboard: LeaderboardEntry[]): void {
  if (leaderboard.length === 0) return;

  console.log(chalk.bold('  ── Token Savings Overview ──\n'));

  for (const entry of leaderboard) {
    const pct = entry.averageTokenSavings;
    const bar = sparkBar(pct);
    const label = entry.strategyName.padEnd(32);
    const pctStr = `${(pct * 100).toFixed(1)}%`.padStart(6);
    const color = pct >= 0.5 ? chalk.green : pct >= 0.3 ? chalk.yellow : chalk.dim;
    console.log(`  ${chalk.white(label)} ${color(bar)} ${chalk.bold(pctStr)}`);
  }

  console.log();
}
