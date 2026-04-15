[**cecilex v0.1.0**](../../../README.md)

***

[cecilex](../../../modules.md) / [drivers/src](../README.md) / McpDriverOptions

# Interface: McpDriverOptions

Defined in: [drivers/src/mcp-driver.ts:50](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/mcp-driver.ts#L50)

## Properties

### args?

> `optional` **args?**: `string`[]

Defined in: [drivers/src/mcp-driver.ts:62](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/mcp-driver.ts#L62)

Arguments passed to the command.

#### Examples

```ts
['run', '--rm', '-i', 'swarm-transpiler']
```

```ts
['run', 'src/server.ts']
```

***

### command

> **command**: `string`

Defined in: [drivers/src/mcp-driver.ts:55](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/mcp-driver.ts#L55)

The executable to spawn. For Docker: 'docker'.
For a local Node/Bun server: 'node' or 'bun'.

***

### compressTool?

> `optional` **compressTool?**: `string`

Defined in: [drivers/src/mcp-driver.ts:121](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/mcp-driver.ts#L121)

MCP tool name for compression.
Override if the server uses a different tool name.
Default: 'compress'

***

### decompileTool?

> `optional` **decompileTool?**: `string`

Defined in: [drivers/src/mcp-driver.ts:128](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/mcp-driver.ts#L128)

MCP tool name for decompression.
Override if the server uses a different tool name.
Default: 'decompile'

***

### env?

> `optional` **env?**: `Record`\<`string`, `string`\>

Defined in: [drivers/src/mcp-driver.ts:68](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/mcp-driver.ts#L68)

Environment variables for the spawned process.
Merged with the current process.env automatically.

***

### id?

> `optional` **id?**: `string`

Defined in: [drivers/src/mcp-driver.ts:80](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/mcp-driver.ts#L80)

Unique strategy ID.
Defaults to a slug derived from command + args.

***

### isA2A?

> `optional` **isA2A?**: `boolean`

Defined in: [drivers/src/mcp-driver.ts:114](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/mcp-driver.ts#L114)

Whether to use swarm/A2A mode (server-specific).
Default: false

***

### level?

> `optional` **level?**: `"lossless"` \| `"aggressive"`

Defined in: [drivers/src/mcp-driver.ts:102](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/mcp-driver.ts#L102)

Compression level passed to the server.
Default: 'lossless'

***

### name?

> `optional` **name?**: `string`

Defined in: [drivers/src/mcp-driver.ts:74](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/mcp-driver.ts#L74)

Human-readable name for the leaderboard.
Defaults to the command + first arg.

***

### sessionId?

> `optional` **sessionId?**: `string`

Defined in: [drivers/src/mcp-driver.ts:96](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/mcp-driver.ts#L96)

Session ID passed to the MCP server's `compress` tool.
Consistent across all calls so delta-headers accumulate correctly,
exactly as they would in a real agent session.
Default: 'cecilex-bench'

***

### startupTimeoutMs?

> `optional` **startupTimeoutMs?**: `number`

Defined in: [drivers/src/mcp-driver.ts:134](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/mcp-driver.ts#L134)

How long to wait (ms) for the server to be ready after spawn.
Default: 2000

***

### strategy?

> `optional` **strategy?**: `"lossless"` \| `"hybrid"`

Defined in: [drivers/src/mcp-driver.ts:108](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/mcp-driver.ts#L108)

Compression strategy passed to the server.
Default: 'lossless'

***

### type?

> `optional` **type?**: `CompressionMode`

Defined in: [drivers/src/mcp-driver.ts:88](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/mcp-driver.ts#L88)

Compression mode — determines CCS integrity scoring.
'LOSSLESS' → exact round-trip match required (multiplier = 0 or 1).
'SEMANTIC' → Dice similarity scored against threshold.
Default: 'LOSSLESS'
