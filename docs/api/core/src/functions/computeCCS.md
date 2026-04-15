[**cecilex v0.1.0**](../../../README.md)

***

[cecilex](../../../modules.md) / [core/src](../README.md) / computeCCS

# Function: computeCCS()

> **computeCCS**(`raw`, `mode`, `config`): [`ScoredResult`](../interfaces/ScoredResult.md)

Defined in: [core/src/ccs.ts:136](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/ccs.ts#L136)

Compute the full Cecilia Compression Score for a raw benchmark result.

This brings together ratio, token savings, speed, and integrity.
The final score is always clamped to [0, 1].

## Parameters

### raw

[`RawBenchmarkResult`](../interfaces/RawBenchmarkResult.md)

Raw metrics from the benchmark run.

### mode

[`CompressionMode`](../type-aliases/CompressionMode.md)

Strategy mode.

### config

`Required`\<[`BenchmarkerConfig`](../interfaces/BenchmarkerConfig.md)\>

Benchmarker configuration.

## Returns

[`ScoredResult`](../interfaces/ScoredResult.md)

A ScoredResult containing the final CCS.
