/**
 * @cecilex/drivers — Alpha-Bytecode Driver
 *
 * A pre-configured McpDriver for the prompt-bytecode-transpiler.
 * Supports two spawn modes:
 *
 *   'docker'  (default) — spawns the pre-built Docker image.
 *                         Zero host dependencies, full isolation.
 *
 *   'local'             — spawns the server directly via bun/node.
 *                         Useful during transpiler development.
 *
 * Because this is built on createMcpDriver(), any other MCP-compliant
 * compressor can be benchmarked the same way — this is just a
 * convenient factory for the specific transpiler defaults.
 */

import { createMcpDriver } from './mcp-driver.js';
import type { CompressionStrategy } from '@cecilex/core';

// ---------------------------------------------------------------------------
// Options
// ---------------------------------------------------------------------------

export interface AlphaBytecodeDriverOptions {
  /**
   * How to spawn the transpiler server.
   * 'docker'  — docker run --rm -i <image>   (default)
   * 'local'   — bun run <entrypoint>
   */
  mode?: 'docker' | 'local';

  /**
   * Docker image name/tag.
   * Default: 'swarm-transpiler'
   */
  dockerImage?: string;

  /**
   * Path to the server entrypoint when mode === 'local'.
   * Default: '/home/doughboy/Projects/AIProjects/prompt-bytecode-transpiler/src/server.ts'
   */
  localEntrypoint?: string;

  /**
   * Runtime to use when mode === 'local'. Default: 'bun'
   */
  localRuntime?: 'bun' | 'node';

  /**
   * Session ID for delta-header accumulation. Default: 'cecilex-bench'
   */
  sessionId?: string;

  /** Use swarm-dense / A2A dictionary. Default: false */
  isA2A?: boolean;

  /** Override compression level. Default: 'lossless' */
  level?: 'lossless' | 'aggressive';
}

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

/**
 * Create the Alpha-Bytecode compression strategy.
 *
 * Docker mode (default — recommended):
 *   const strategy = createAlphaBytecodeDriver();
 *   // Requires: docker image 'swarm-transpiler' to be built
 *   // Build:    cd prompt-bytecode-transpiler && docker build -t swarm-transpiler .
 *
 * Local mode (for transpiler development):
 *   const strategy = createAlphaBytecodeDriver({ mode: 'local' });
 *   // Requires: bun installed, transpiler checked out at default path
 */
export function createAlphaBytecodeDriver(
  opts: AlphaBytecodeDriverOptions = {},
): CompressionStrategy {
  const {
    mode = 'docker',
    dockerImage = 'swarm-transpiler',
    localEntrypoint = '/home/doughboy/Projects/AIProjects/prompt-bytecode-transpiler/src/server.ts',
    localRuntime = 'bun',
    sessionId = 'cecilex-bench',
    isA2A = false,
    level = 'lossless',
  } = opts;

  const isDockerMode = mode === 'docker';

  const command = isDockerMode ? 'docker' : localRuntime;
  const args = isDockerMode
    ? ['run', '--rm', '-i', dockerImage]
    : ['run', localEntrypoint];

  const name = isDockerMode
    ? `Alpha Bytecode (Docker: ${dockerImage})`
    : `Alpha Bytecode (Local: ${localRuntime})`;

  const id = isDockerMode
    ? `alpha-bytecode-docker${isA2A ? '-a2a' : ''}`
    : `alpha-bytecode-local${isA2A ? '-a2a' : ''}`;

  return createMcpDriver({
    command,
    args,
    name,
    id,
    type: 'LOSSLESS',
    sessionId,
    level,
    strategy: 'lossless',
    isA2A,
    compressTool: 'compress',
    decompileTool: 'decompile',
    // Give the Bun server a moment to initialise (dict loading + regex builds)
    startupTimeoutMs: isDockerMode ? 5000 : 3000,
  });
}

/** Convenience default — Docker mode */
export default createAlphaBytecodeDriver();
