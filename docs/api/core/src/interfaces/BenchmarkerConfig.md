[**cecilex v0.1.0**](../../../README.md)

***

[cecilex](../../../modules.md) / [core/src](../README.md) / BenchmarkerConfig

# Interface: BenchmarkerConfig

Defined in: [core/src/types.ts:138](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L138)

## Properties

### maxLatencyMs?

> `optional` **maxLatencyMs?**: `number`

Defined in: [core/src/types.ts:157](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L157)

Maximum latency (ms) before speedFactor floors to 0.
Default: 5000

***

### referenceLatencyMs?

> `optional` **referenceLatencyMs?**: `number`

Defined in: [core/src/types.ts:151](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L151)

Reference latency (ms) used for speed normalisation.
A roundtrip at exactly this latency receives speedFactor = 1.0.
Default: 100

***

### semanticThreshold?

> `optional` **semanticThreshold?**: `number`

Defined in: [core/src/types.ts:144](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L144)

Semantic similarity threshold for 'SEMANTIC' strategies.
A decompressed output with similarity ≥ threshold is considered integral.
Default: 0.85
