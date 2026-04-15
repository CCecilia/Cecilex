[**cecilex v0.1.0**](../../../README.md)

***

[cecilex](../../../modules.md) / [drivers/src](../README.md) / createMcpDriver

# Function: createMcpDriver()

> **createMcpDriver**(`opts`): `CompressionStrategy`

Defined in: [drivers/src/mcp-driver.ts:177](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/mcp-driver.ts#L177)

Create a CompressionStrategy that benchmarks an MCP server over stdio.

This is the universal driver for any compression implementation that adheres
to the MCP protocol. The server process is spawned once during setup() and
remains active until teardown(), allowing for stateful optimizations (like
dictionary warm-up or delta-header accumulation) to be benchmarked accurately.

## Parameters

### opts

[`McpDriverOptions`](../interfaces/McpDriverOptions.md)

Configuration options including spawn commands and tool names.

## Returns

`CompressionStrategy`

A CompressionStrategy compatible with the Cecilex Benchmarker.
