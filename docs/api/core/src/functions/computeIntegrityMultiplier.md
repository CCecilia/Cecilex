[**cecilex v0.1.0**](../../../README.md)

***

[cecilex](../../../modules.md) / [core/src](../README.md) / computeIntegrityMultiplier

# Function: computeIntegrityMultiplier()

> **computeIntegrityMultiplier**(`mode`, `original`, `decompressed`, `threshold`, `similarity?`): `number`

Defined in: [core/src/ccs.ts:60](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/ccs.ts#L60)

Compute the IntegrityMultiplier for a benchmark result.

For LOSSLESS mode, returns 1.0 if the strings match perfectly, else 0.0.
For SEMANTIC mode, returns the similarity score if it is above the threshold,
otherwise returns 0.0.

## Parameters

### mode

[`CompressionMode`](../type-aliases/CompressionMode.md)

Compression mode (LOSSLESS or SEMANTIC).

### original

`string`

The original input text.

### decompressed

`string`

The reconstructed text.

### threshold

`number`

Similarity threshold for pass/fail.

### similarity?

`number`

Pre-computed similarity score if available.

## Returns

`number`

A multiplier in the [0, 1] range.
