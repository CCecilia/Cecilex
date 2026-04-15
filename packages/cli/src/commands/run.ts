/**
 * @cecilex/cli — `cecilex run` command
 *
 * Executes benchmark strategies against a corpus directory.
 *
 * Usage:
 *   # Benchmark a JS driver file
 *   cecilex run --corpus ./corpus --driver ./my-strategy.js
 *
 *   # Benchmark ANY MCP stdio server (Docker, local binary, whatever)
 *   cecilex run --corpus ./corpus --mcp 'docker run --rm -i swarm-transpiler'
 *   cecilex run --corpus ./corpus --mcp 'bun run ./my-mcp-server.ts'
 *
 * The --mcp flag is the universal entry point: any process that speaks
 * the MCP compress/decompile tool protocol over stdio is benchmarkable.
 */

import type { Command } from 'commander';
import { resolve, isAbsolute } from 'node:path';
import { existsSync, writeFileSync, mkdirSync } from 'node:fs';
import chalk from 'chalk';
import ora from 'ora';
import { Benchmarker, simulateA2A } from '@cecilex/core';
import type { CompressionStrategy, LeaderboardEntry } from '@cecilex/core';
import { loadCorpus } from '../corpus-loader.js';
import { printCCSChart, printSavingsBar } from '../charts.js';

export interface RunOptions {
  corpus: string;
  driver?: string;
  /** MCP server command string, e.g. 'docker run --rm -i swarm-transpiler' */
  mcp?: string;
  /** Compression mode for --mcp driver. Default: LOSSLESS */
  mcpType: 'LOSSLESS' | 'SEMANTIC';
  output: string;
  a2a: boolean;
  threshold: string;
  maxLatency: string;
  watch: boolean;
  chart: boolean;
}

export function registerRunCommand(program: Command): void {
  program
    .command('run')
    .description('Execute benchmarks against a corpus directory')
    .option(
      '-c, --corpus <path>',
      'Path to corpus directory',
      './corpus',
    )
    .option(
      '-d, --driver <path>',
      'Path to a JS driver file exporting CompressionStrategy (or array)',
    )
    .option(
      '--mcp <command>',
      'Spawn an MCP stdio server and benchmark it. Accepts any shell command.\n' +
      '  Examples:\n' +
      '    --mcp \'docker run --rm -i swarm-transpiler\'\n' +
      '    --mcp \'bun run ./my-server.ts\'\n' +
      '  The server must expose compress + decompile MCP tools.',
    )
    .option(
      '--mcp-type <LOSSLESS|SEMANTIC>',
      'CCS integrity mode for --mcp driver',
      'LOSSLESS',
    )
    .option(
      '-o, --output <path>',
      'Directory to write results.json',
      './results',
    )
    .option('--a2a', 'Run Agent-to-Agent simulation after benchmark', false)
    .option(
      '--threshold <number>',
      'Semantic similarity threshold (0–1)',
      '0.85',
    )
    .option(
      '--max-latency <ms>',
      'Max latency cap for speed factor (ms)',
      '5000',
    )
    .option(
      '--watch',
      'Re-run benchmark automatically when corpus files change',
      false,
    )
    .option(
      '--chart',
      'Print terminal ASCII charts after the benchmark run',
      false,
    )
    .action(async (opts: RunOptions) => {
      if (opts.watch) {
        await watchMode(opts);
      } else {
        await runBenchmark(opts);
      }
    });
}

// ---------------------------------------------------------------------------
// Watch mode
// ---------------------------------------------------------------------------

async function watchMode(opts: RunOptions): Promise<void> {
  // Lazy-load chokidar to keep it out of the critical path
  const { default: chokidar } = await import('chokidar');
  const corpusDir = resolve(opts.corpus);

  console.log(chalk.bold.cyan(`\n  👁  Watch mode — observing ${corpusDir}\n`));
  console.log(chalk.dim('  Press Ctrl+C to stop.\n'));

  // Run once immediately
  await runBenchmark(opts);

  let debounceTimer: NodeJS.Timeout | null = null;

  const watcher = chokidar.watch(corpusDir, {
    ignoreInitial: true,
    awaitWriteFinish: { stabilityThreshold: 400, pollInterval: 100 },
  });

  const rerun = (event: string, path: string) => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(async () => {
      console.log(chalk.bold.yellow(`\n  ↻ [${event}] ${path} — re-running benchmark…\n`));
      await runBenchmark(opts);
    }, 500);
  };

  watcher.on('add', (p) => rerun('add', p));
  watcher.on('change', (p) => rerun('change', p));
  watcher.on('unlink', (p) => rerun('remove', p));

  // Keep process alive
  await new Promise<never>(() => {/* intentionally infinite */});
}

// ---------------------------------------------------------------------------
// Core benchmark run
// ---------------------------------------------------------------------------

async function runBenchmark(opts: RunOptions): Promise<void> {
  const corpusDir = resolve(opts.corpus);
  const outputDir = resolve(opts.output);
  const threshold = parseFloat(opts.threshold);
  const maxLatencyMs = parseInt(opts.maxLatency, 10);

  console.log(chalk.bold.cyan('\n  ╔═══════════════════════════════╗'));
  console.log(chalk.bold.cyan('  ║   cecilex benchmark engine   ║'));
  console.log(chalk.bold.cyan('  ╚═══════════════════════════════╝\n'));

  // --- Validate corpus directory ---
  if (!existsSync(corpusDir)) {
    console.error(chalk.red(`✗ Corpus directory not found: ${corpusDir}`));
    process.exit(1);
  }

  // --- Load corpus ---
  const spinner = ora('Loading corpus…').start();
  let corpus;
  try {
    corpus = loadCorpus(corpusDir);
    spinner.succeed(
      chalk.green(`Corpus loaded — ${corpus.length} item(s) from ${corpusDir}`),
    );
  } catch (err) {
    spinner.fail(chalk.red(`Failed to load corpus: ${String(err)}`));
    process.exit(1);
  }

  // --- Load driver(s) ---
  let strategies: CompressionStrategy[];

  if (opts.mcp) {
    // --mcp: spawn any MCP stdio server as a benchmark driver.
    // Parses the shell command string into [command, ...args].
    const argv = opts.mcp.trim().split(/\s+/);
    const command = argv[0]!;
    const args = argv.slice(1);

    const { createMcpDriver } = await import('@cecilex/drivers');
    const mcpStrategy = createMcpDriver({
      command,
      args,
      type: opts.mcpType,
      name: opts.mcp,
      id: `mcp-${command}-${args.join('-')}`.replace(/[^a-z0-9-]/gi, '-').slice(0, 48),
    });

    spinner.succeed(
      chalk.green(`MCP driver ready — spawning: ${chalk.bold(opts.mcp)}`),
    );
    strategies = [mcpStrategy];

  } else if (opts.driver) {
    const driverPath = isAbsolute(opts.driver)
      ? opts.driver
      : resolve(opts.driver);
    spinner.start(`Loading driver: ${driverPath}`);
    try {
      const mod = await import(driverPath) as { default: CompressionStrategy | CompressionStrategy[] };
      const exported = mod.default;
      strategies = Array.isArray(exported) ? exported : [exported];
      spinner.succeed(
        chalk.green(`Driver loaded — ${strategies.length} strategy(ies)`),
      );
    } catch (err) {
      spinner.fail(chalk.red(`Failed to load driver: ${String(err)}`));
      process.exit(1);
    }

  } else {
    spinner.warn(
      chalk.yellow(
        'No --driver or --mcp specified. Using built-in identity strategy (smoke test).',
      ),
    );
    strategies = [identityStrategy()];
  }

  // --- Run benchmark ---
  const benchmarker = new Benchmarker({
    semanticThreshold: threshold,
    maxLatencyMs,
  });

  spinner.start('Running benchmark…');
  let leaderboard: LeaderboardEntry[];
  try {
    leaderboard = await benchmarker.runAll(strategies, corpus);
    spinner.succeed(chalk.green('Benchmark complete!'));
  } catch (err) {
    spinner.fail(chalk.red(`Benchmark failed: ${String(err)}`));
    process.exit(1);
  }

  // --- A2A Simulation ---
  let a2aResults = null;
  if (opts.a2a) {
    spinner.start('Running A2A simulation…');
    try {
      const messages = corpus.map((c) => c.content.slice(0, 512));
      a2aResults = await Promise.all(
        strategies.map((s) =>
          simulateA2A(s, messages, ['agent-A', 'agent-B']),
        ),
      );
      spinner.succeed(chalk.green('A2A simulation complete!'));
    } catch (err) {
      spinner.fail(chalk.yellow(`A2A simulation failed: ${String(err)}`));
    }
  }

  // --- Print leaderboard ---
  printLeaderboard(leaderboard);

  // --- Terminal charts (opt-in) ---
  if (opts.chart) {
    printCCSChart(leaderboard);
    printSavingsBar(leaderboard);
  }

  // --- Write results.json ---
  mkdirSync(outputDir, { recursive: true });
  const outputPath = `${outputDir}/results.json`;
  const payload = {
    timestamp: new Date().toISOString(),
    corpusDir,
    leaderboard,
    a2aResults,
  };
  writeFileSync(outputPath, JSON.stringify(payload, null, 2), 'utf-8');
  console.log(chalk.bold.green(`\n  ✓ Results written → ${outputPath}\n`));
}

// ---------------------------------------------------------------------------
// Leaderboard Printer
// ---------------------------------------------------------------------------

function printLeaderboard(leaderboard: LeaderboardEntry[]): void {
  console.log(chalk.bold('\n  ── Cecilia Leaderboard ──\n'));

  const col = (s: string, w: number) => s.padEnd(w);
  const header = [
    col('Rank', 5),
    col('Strategy', 32),
    col('CCS', 8),
    col('Ratio', 8),
    col('TokSav', 8),
    col('Speed', 8),
    col('Integrity', 10),
  ].join('');
  console.log(chalk.dim('  ' + header));
  console.log(chalk.dim('  ' + '─'.repeat(82)));

  leaderboard.forEach((entry, idx) => {
    const rank = `#${idx + 1}`;
    const ccs = entry.averageCCS.toFixed(4);
    const ratio = entry.averageRatio.toFixed(2) + '×';
    const tokSav = (entry.averageTokenSavings * 100).toFixed(1) + '%';
    const speed = (entry.averageSpeedFactor * 100).toFixed(1) + '%';
    const integrity = `${entry.integrityPassCount}/${entry.totalItems}`;

    const ccsColor =
      entry.averageCCS >= 0.7
        ? chalk.green
        : entry.averageCCS >= 0.4
          ? chalk.yellow
          : chalk.red;

    const row = [
      col(rank, 5),
      col(entry.strategyName, 32),
      col(ccs, 8),
      col(ratio, 8),
      col(tokSav, 8),
      col(speed, 8),
      col(integrity, 10),
    ].join('');

    console.log(ccsColor('  ' + row));
  });

  console.log();
}

// ---------------------------------------------------------------------------
// Built-in identity strategy (smoke test)
// ---------------------------------------------------------------------------

function identityStrategy(): CompressionStrategy {
  return {
    id: 'identity',
    name: 'Identity (no-op)',
    type: 'LOSSLESS',
    async compress(input: string) {
      return input;
    },
    async decompress(compressed: string) {
      return compressed;
    },
  };
}
