[**cecilex v0.1.0**](../../../README.md)

***

[cecilex](../../../modules.md) / [drivers/src](../README.md) / AlphaBytecodeDriverOptions

# Interface: AlphaBytecodeDriverOptions

Defined in: [drivers/src/alpha-bytecode.ts:25](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/alpha-bytecode.ts#L25)

## Properties

### dockerImage?

> `optional` **dockerImage?**: `string`

Defined in: [drivers/src/alpha-bytecode.ts:37](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/alpha-bytecode.ts#L37)

Docker image name/tag.
Default: 'swarm-transpiler'

***

### isA2A?

> `optional` **isA2A?**: `boolean`

Defined in: [drivers/src/alpha-bytecode.ts:56](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/alpha-bytecode.ts#L56)

Use swarm-dense / A2A dictionary. Default: false

***

### level?

> `optional` **level?**: `"lossless"` \| `"aggressive"`

Defined in: [drivers/src/alpha-bytecode.ts:59](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/alpha-bytecode.ts#L59)

Override compression level. Default: 'lossless'

***

### localEntrypoint?

> `optional` **localEntrypoint?**: `string`

Defined in: [drivers/src/alpha-bytecode.ts:43](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/alpha-bytecode.ts#L43)

Path to the server entrypoint when mode === 'local'.
Default: '/home/doughboy/Projects/AIProjects/prompt-bytecode-transpiler/src/server.ts'

***

### localRuntime?

> `optional` **localRuntime?**: `"bun"` \| `"node"`

Defined in: [drivers/src/alpha-bytecode.ts:48](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/alpha-bytecode.ts#L48)

Runtime to use when mode === 'local'. Default: 'bun'

***

### mode?

> `optional` **mode?**: `"docker"` \| `"local"`

Defined in: [drivers/src/alpha-bytecode.ts:31](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/alpha-bytecode.ts#L31)

How to spawn the transpiler server.
'docker'  — docker run --rm -i <image>   (default)
'local'   — bun run <entrypoint>

***

### sessionId?

> `optional` **sessionId?**: `string`

Defined in: [drivers/src/alpha-bytecode.ts:53](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/alpha-bytecode.ts#L53)

Session ID for delta-header accumulation. Default: 'cecilex-bench'
