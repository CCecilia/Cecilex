[**cecilex v0.1.0**](../../../README.md)

***

[cecilex](../../../modules.md) / [drivers/src](../README.md) / createAlphaBytecodeDriver

# Function: createAlphaBytecodeDriver()

> **createAlphaBytecodeDriver**(`opts?`): `CompressionStrategy`

Defined in: [drivers/src/alpha-bytecode.ts:78](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/alpha-bytecode.ts#L78)

Create the Alpha-Bytecode compression strategy.

Docker mode (default — recommended):
  const strategy = createAlphaBytecodeDriver();
  // Requires: docker image 'swarm-transpiler' to be built
  // Build:    cd prompt-bytecode-transpiler && docker build -t swarm-transpiler .

Local mode (for transpiler development):
  const strategy = createAlphaBytecodeDriver({ mode: 'local' });
  // Requires: bun installed, transpiler checked out at default path

## Parameters

### opts?

[`AlphaBytecodeDriverOptions`](../interfaces/AlphaBytecodeDriverOptions.md) = `{}`

## Returns

`CompressionStrategy`
