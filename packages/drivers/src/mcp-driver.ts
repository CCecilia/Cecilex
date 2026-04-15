/**
 * @cecilex/drivers — Generic MCP Compression Driver
 *
 * Benchmarks ANY MCP server that exposes `compress` + `decompile` tools
 * over stdio. The server is spawned once during setup(), kept alive for
 * the entire benchmark run (preserving session state + delta headers),
 * and killed during teardown().
 *
 * This is the canonical way cecilex integrates with external compression
 * implementations — no source-level coupling, no runtime mismatch, just
 * the MCP protocol as the contract.
 *
 * Protocol contract expected from the server:
 *
 *   tool: compress
 *     input:  { text: string, sessionId?: string, level?: string,
 *               strategy?: string, isA2A?: boolean }
 *     output: content[0].text  →  compressed string
 *
 *   tool: decompile
 *     input:  { text: string }
 *     output: content[0].text  →  decompressed string
 *
 * Any MCP-compliant compression server that honours this schema can be
 * dropped into cecilex as a driver with zero code changes.
 *
 * Usage:
 *   // Alpha-Bytecode (Docker)
 *   createMcpDriver({
 *     command: 'docker',
 *     args: ['run', '--rm', '-i', 'swarm-transpiler'],
 *     sessionId: 'cecilex-bench',
 *   })
 *
 *   // Any other MCP compression server
 *   createMcpDriver({
 *     command: 'node',
 *     args: ['./my-compressor-server.js'],
 *   })
 */

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import type { CompressionStrategy, CompressionMode } from '@cecilex/core';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface McpDriverOptions {
  /**
   * The executable to spawn. For Docker: 'docker'.
   * For a local Node/Bun server: 'node' or 'bun'.
   */
  command: string;

  /**
   * Arguments passed to the command.
   * @example ['run', '--rm', '-i', 'swarm-transpiler']
   * @example ['run', 'src/server.ts']
   */
  args?: string[];

  /**
   * Environment variables for the spawned process.
   * Merged with the current process.env automatically.
   */
  env?: Record<string, string>;

  /**
   * Human-readable name for the leaderboard.
   * Defaults to the command + first arg.
   */
  name?: string;

  /**
   * Unique strategy ID.
   * Defaults to a slug derived from command + args.
   */
  id?: string;

  /**
   * Compression mode — determines CCS integrity scoring.
   * 'LOSSLESS' → exact round-trip match required (multiplier = 0 or 1).
   * 'SEMANTIC' → Dice similarity scored against threshold.
   * Default: 'LOSSLESS'
   */
  type?: CompressionMode;

  /**
   * Session ID passed to the MCP server's `compress` tool.
   * Consistent across all calls so delta-headers accumulate correctly,
   * exactly as they would in a real agent session.
   * Default: 'cecilex-bench'
   */
  sessionId?: string;

  /**
   * Compression level passed to the server.
   * Default: 'lossless'
   */
  level?: 'lossless' | 'aggressive';

  /**
   * Compression strategy passed to the server.
   * Default: 'lossless'
   */
  strategy?: 'lossless' | 'hybrid';

  /**
   * Whether to use swarm/A2A mode (server-specific).
   * Default: false
   */
  isA2A?: boolean;

  /**
   * MCP tool name for compression.
   * Override if the server uses a different tool name.
   * Default: 'compress'
   */
  compressTool?: string;

  /**
   * MCP tool name for decompression.
   * Override if the server uses a different tool name.
   * Default: 'decompile'
   */
  decompileTool?: string;

  /**
   * How long to wait (ms) for the server to be ready after spawn.
   * Default: 2000
   */
  startupTimeoutMs?: number;
}

/**
 * Helper: Extracts text from an MCP tool result.
 * Supports standard content[0].text shape or a {result: string} fallback.
 *
 * @param result - The raw JSON object returned by callTool.
 * @returns The extracted string payload.
 * @throws Error if the shape is unrecognized.
 */
function extractText(result: unknown): string {
  // MCP CallToolResult: { content: Array<{ type: 'text', text: string }> }
  const r = result as {
    content?: Array<{ type?: string; text?: string }>;
  };
  const first = r?.content?.[0];
  if (first?.type === 'text' && typeof first.text === 'string') {
    return first.text;
  }
  // Fallback: some servers return { result: string }
  const fallback = result as { result?: string };
  if (typeof fallback?.result === 'string') return fallback.result;
  throw new Error(
    `[mcp-driver] Unexpected tool result shape: ${JSON.stringify(result)}`,
  );
}

// ---------------------------------------------------------------------------
// Driver factory
// ---------------------------------------------------------------------------

/**
 * Create a CompressionStrategy that benchmarks an MCP server over stdio.
 *
 * This is the universal driver for any compression implementation that adheres
 * to the MCP protocol. The server process is spawned once during setup() and
 * remains active until teardown(), allowing for stateful optimizations (like
 * dictionary warm-up or delta-header accumulation) to be benchmarked accurately.
 *
 * @param opts - Configuration options including spawn commands and tool names.
 * @returns A CompressionStrategy compatible with the Cecilex Benchmarker.
 */
export function createMcpDriver(opts: McpDriverOptions): CompressionStrategy {
  const {
    command,
    args = [],
    env,
    type = 'LOSSLESS',
    sessionId = 'cecilex-bench',
    level = 'lossless',
    strategy = 'lossless',
    isA2A = false,
    compressTool = 'compress',
    decompileTool = 'decompile',
    startupTimeoutMs = 2000,
  } = opts;

  const driverId =
    opts.id ?? [command, ...args].join('-').replace(/[^a-z0-9-]/gi, '-').toLowerCase().slice(0, 48);

  const driverName =
    opts.name ?? `${command} ${args.slice(0, 2).join(' ')}`.trim();

  // Stateful across setup/compress/decompress/teardown
  let client: Client | null = null;
  let transport: StdioClientTransport | null = null;

  return {
    id: driverId,
    name: driverName,
    type,

    // -----------------------------------------------------------------------
    // Phase 1: Setup — spawn the MCP server, perform handshake
    // -----------------------------------------------------------------------
    async setup(): Promise<void> {
      // Merge env: filter out undefined values (StdioClientTransport requires Record<string,string>)
      const mergedEnv: Record<string, string> = {};
      for (const [k, v] of Object.entries(process.env)) {
        if (v !== undefined) mergedEnv[k] = v;
      }
      if (env) Object.assign(mergedEnv, env);

      transport = new StdioClientTransport({ command, args, env: mergedEnv });
      client = new Client({ name: 'cecilex', version: '0.1.0' }, { capabilities: {} });

      // Connect with a startup timeout
      await Promise.race([
        client.connect(transport),
        new Promise<never>((_, reject) =>
          setTimeout(
            () => reject(new Error(`[mcp-driver] Server did not respond within ${startupTimeoutMs}ms`)),
            startupTimeoutMs,
          ),
        ),
      ]);

      console.log(`  [mcp-driver] Connected to "${driverName}" — server ready`);
    },

    // -----------------------------------------------------------------------
    // Phase 2a: Compress — call the compress tool
    // -----------------------------------------------------------------------
    async compress(input: string): Promise<string> {
      if (!client) {
        throw new Error('[mcp-driver] compress() called before setup()');
      }

      const result = await client.callTool({
        name: compressTool,
        arguments: {
          text: input,
          sessionId,
          level,
          strategy,
          isA2A,
        },
      });

      return extractText(result);
    },

    // -----------------------------------------------------------------------
    // Phase 2b: Decompress — call the decompile tool
    // -----------------------------------------------------------------------
    async decompress(compressed: string): Promise<string> {
      if (!client) {
        throw new Error('[mcp-driver] decompress() called before setup()');
      }

      const result = await client.callTool({
        name: decompileTool,
        arguments: { text: compressed },
      });

      return extractText(result);
    },

    // -----------------------------------------------------------------------
    // Phase 4: Teardown — close client, the transport kills the child process
    // -----------------------------------------------------------------------
    async teardown(): Promise<void> {
      if (client) {
        try {
          await client.close();
        } catch {
          // Suppress close errors — process may already be exiting
        }
        client = null;
        transport = null;
      }
    },
  };
}
