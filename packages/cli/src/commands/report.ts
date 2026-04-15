/**
 * @cecilex/cli — `cecilex report` command
 *
 * Reads results.json (produced by `cecilex run`) and generates a summary.
 * Also triggers the dashboard build if --dashboard flag is present.
 *
 * Usage:
 *   cecilex report [--input ./results/results.json] [--dashboard]
 */

import type { Command } from 'commander';
import { resolve } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import chalk from 'chalk';
import type { LeaderboardEntry } from '@cecilex/core';

export interface ReportOptions {
  input: string;
  dashboard: boolean;
  prComment: string;
}

interface ResultsFile {
  timestamp: string;
  corpusDir: string;
  leaderboard: LeaderboardEntry[];
}

export function registerReportCommand(program: Command): void {
  program
    .command('report')
    .description('Generate a report from benchmark results and optionally build the dashboard')
    .option(
      '-i, --input <path>',
      'Path to results.json',
      './results/results.json',
    )
    .option('--dashboard', 'Trigger Vite dashboard build', false)
    .option(
      '--pr-comment',
      'Output a GitHub PR comment-formatted summary (to stdout)',
      false,
    )
    .action(async (opts: ReportOptions) => {
      await generateReport(opts);
    });
}

async function generateReport(opts: ReportOptions): Promise<void> {
  const inputPath = resolve(opts.input);

  if (!existsSync(inputPath)) {
    console.error(chalk.red(`✗ results.json not found at: ${inputPath}`));
    process.exit(1);
  }

  const raw = readFileSync(inputPath, 'utf-8');
  let data: ResultsFile;
  try {
    data = JSON.parse(raw) as ResultsFile;
  } catch {
    console.error(chalk.red('✗ Failed to parse results.json'));
    process.exit(1);
  }

  const { leaderboard, timestamp } = data;

  if (opts.prComment) {
    // GitHub PR comment output — printed to stdout so it can be piped
    console.log(formatPRComment(leaderboard, timestamp));
    return;
  }

  // Terminal summary
  console.log(chalk.bold.cyan('\n  cecilex — Benchmark Report\n'));
  console.log(chalk.dim(`  Run: ${timestamp}`));
  console.log(chalk.dim(`  Input: ${inputPath}\n`));

  const top = leaderboard[0];
  if (top) {
    console.log(
      chalk.bold.green(
        `  🏆 Top strategy: "${top.strategyName}" — CCS ${top.averageCCS.toFixed(4)}`,
      ),
    );
    console.log(
      chalk.green(
        `     Token savings: ${(top.averageTokenSavings * 100).toFixed(1)}% | ` +
          `Ratio: ${top.averageRatio.toFixed(2)}× | ` +
          `Integrity: ${top.integrityPassCount}/${top.totalItems}`,
      ),
    );
  }

  leaderboard.forEach((entry, idx) => {
    const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '  ';
    console.log(
      chalk.white(
        `  ${medal} #${idx + 1} ${entry.strategyName.padEnd(30)} CCS: ${entry.averageCCS.toFixed(4)}`,
      ),
    );
  });

  console.log();

  // Dashboard build
  if (opts.dashboard) {
    console.log(chalk.bold.blue('  ⚙ Building dashboard…'));
    try {
      execSync('pnpm --filter @cecilex/dashboard run build', {
        stdio: 'inherit',
      });
      console.log(chalk.green('  ✓ Dashboard built successfully.'));
    } catch (err) {
      console.error(chalk.red('  ✗ Dashboard build failed:'), err);
    }
  }
}

// ---------------------------------------------------------------------------
// PR Comment Formatter
// ---------------------------------------------------------------------------

function formatPRComment(leaderboard: LeaderboardEntry[], timestamp: string): string {
  const rows = leaderboard
    .map(
      (e, idx) =>
        `| #${idx + 1} | ${e.strategyName} | ${e.averageCCS.toFixed(4)} | ${(
          e.averageTokenSavings * 100
        ).toFixed(1)}% | ${e.averageRatio.toFixed(2)}× | ${e.integrityPassCount}/${e.totalItems} |`,
    )
    .join('\n');

  return `## 🎯 Cecilia Compression Score — Benchmark Results

> Run at: \`${timestamp}\`

| Rank | Strategy | CCS ↓ | Token Savings | Ratio | Integrity |
|------|----------|--------|---------------|-------|-----------|
${rows}

<details>
<summary>What is CCS?</summary>

**Cecilia Compression Score (CCS)** = \`(Ratio×0.4 + TokenSavings×0.4 + SpeedFactor×0.2) × IntegrityMultiplier\`

A score of 1.0 is perfect. Any integrity failure (LOSSLESS mismatch or SEMANTIC similarity below threshold) results in a 0.

</details>
`;
}
