[**cecilex v0.1.0**](../../../README.md)

***

[cecilex](../../../modules.md) / [core/src](../README.md) / approximateSimilarity

# Function: approximateSimilarity()

> **approximateSimilarity**(`a`, `b`): `number`

Defined in: [core/src/ccs.ts:87](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/ccs.ts#L87)

Approximate string similarity using Sørensen–Dice on bigrams.

Used as a lightweight fallback when no external similarity scorer is provided.
Very effective for short prompts and structured data.

## Parameters

### a

`string`

First string.

### b

`string`

Second string.

## Returns

`number`

A score between 0.0 (no match) and 1.0 (perfect match).
