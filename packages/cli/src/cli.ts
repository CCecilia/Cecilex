#!/usr/bin/env node
/**
 * @cecilex/cli — Entry point
 *
 * Registers all sub-commands via Commander.js and dispatches accordingly.
 */

import { program } from 'commander';
import { registerRunCommand } from './commands/run.js';
import { registerReportCommand } from './commands/report.js';

program
  .name('cecilex')
  .version('0.1.0')
  .description(
    'Universal benchmarking suite for AI prompt and MCP compression',
  );

registerRunCommand(program);
registerReportCommand(program);

program.parse(process.argv);
