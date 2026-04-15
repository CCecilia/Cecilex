[**cecilex v0.1.0**](../../../README.md)

***

[cecilex](../../../modules.md) / [core/src](../README.md) / RawBenchmarkResult

# Interface: RawBenchmarkResult

Defined in: [core/src/types.ts:82](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L82)

## Extended by

- [`ScoredResult`](ScoredResult.md)

## Properties

### compressedLength

> **compressedLength**: `number`

Defined in: [core/src/types.ts:86](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L86)

***

### corpusItemId

> **corpusItemId**: `string`

Defined in: [core/src/types.ts:84](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L84)

***

### decompressed

> **decompressed**: `string`

Defined in: [core/src/types.ts:90](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L90)

The decompressed output (used for integrity check).

***

### original

> **original**: `string`

Defined in: [core/src/types.ts:92](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L92)

The original content (used for integrity check).

***

### originalLength

> **originalLength**: `number`

Defined in: [core/src/types.ts:85](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L85)

***

### roundtripMs

> **roundtripMs**: `number`

Defined in: [core/src/types.ts:88](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L88)

Milliseconds for compress + decompress roundtrip.

***

### similarityScore?

> `optional` **similarityScore?**: `number`

Defined in: [core/src/types.ts:94](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L94)

Optional similarity score [0, 1] returned by external scorer.

***

### strategyId

> **strategyId**: `string`

Defined in: [core/src/types.ts:83](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L83)
