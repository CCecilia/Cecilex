[**cecilex v0.1.0**](../../../README.md)

***

[cecilex](../../../modules.md) / [core/src](../README.md) / ScoredResult

# Interface: ScoredResult

Defined in: [core/src/types.ts:102](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L102)

Final scored result after CCS is computed.

## Extends

- [`RawBenchmarkResult`](RawBenchmarkResult.md)

## Properties

### ccs

> **ccs**: `number`

Defined in: [core/src/types.ts:112](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L112)

Final Cecilia Compression Score.

***

### compressedLength

> **compressedLength**: `number`

Defined in: [core/src/types.ts:86](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L86)

#### Inherited from

[`RawBenchmarkResult`](RawBenchmarkResult.md).[`compressedLength`](RawBenchmarkResult.md#compressedlength)

***

### corpusItemId

> **corpusItemId**: `string`

Defined in: [core/src/types.ts:84](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L84)

#### Inherited from

[`RawBenchmarkResult`](RawBenchmarkResult.md).[`corpusItemId`](RawBenchmarkResult.md#corpusitemid)

***

### decompressed

> **decompressed**: `string`

Defined in: [core/src/types.ts:90](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L90)

The decompressed output (used for integrity check).

#### Inherited from

[`RawBenchmarkResult`](RawBenchmarkResult.md).[`decompressed`](RawBenchmarkResult.md#decompressed)

***

### integrityMultiplier

> **integrityMultiplier**: `number`

Defined in: [core/src/types.ts:110](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L110)

Integrity multiplier applied to CCS.

***

### original

> **original**: `string`

Defined in: [core/src/types.ts:92](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L92)

The original content (used for integrity check).

#### Inherited from

[`RawBenchmarkResult`](RawBenchmarkResult.md).[`original`](RawBenchmarkResult.md#original)

***

### originalLength

> **originalLength**: `number`

Defined in: [core/src/types.ts:85](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L85)

#### Inherited from

[`RawBenchmarkResult`](RawBenchmarkResult.md).[`originalLength`](RawBenchmarkResult.md#originallength)

***

### ratio

> **ratio**: `number`

Defined in: [core/src/types.ts:104](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L104)

Compression ratio: originalLength / compressedLength. Values > 1 = compression.

***

### roundtripMs

> **roundtripMs**: `number`

Defined in: [core/src/types.ts:88](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L88)

Milliseconds for compress + decompress roundtrip.

#### Inherited from

[`RawBenchmarkResult`](RawBenchmarkResult.md).[`roundtripMs`](RawBenchmarkResult.md#roundtripms)

***

### similarityScore?

> `optional` **similarityScore?**: `number`

Defined in: [core/src/types.ts:94](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L94)

Optional similarity score [0, 1] returned by external scorer.

#### Inherited from

[`RawBenchmarkResult`](RawBenchmarkResult.md).[`similarityScore`](RawBenchmarkResult.md#similarityscore)

***

### speedFactor

> **speedFactor**: `number`

Defined in: [core/src/types.ts:108](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L108)

Speed factor [0, 1]: normalised inverse latency.

***

### strategyId

> **strategyId**: `string`

Defined in: [core/src/types.ts:83](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L83)

#### Inherited from

[`RawBenchmarkResult`](RawBenchmarkResult.md).[`strategyId`](RawBenchmarkResult.md#strategyid)

***

### tokenSavings

> **tokenSavings**: `number`

Defined in: [core/src/types.ts:106](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L106)

Token savings factor [0, 1]: (original − compressed) / original.
