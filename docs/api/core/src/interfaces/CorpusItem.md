[**cecilex v0.1.0**](../../../README.md)

***

[cecilex](../../../modules.md) / [core/src](../README.md) / CorpusItem

# Interface: CorpusItem

Defined in: [core/src/types.ts:64](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L64)

A single item in the benchmark corpus.

## Properties

### content

> `readonly` **content**: `string`

Defined in: [core/src/types.ts:69](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L69)

Content to compress.

***

### id

> `readonly` **id**: `string`

Defined in: [core/src/types.ts:66](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L66)

Unique name for this corpus entry.

***

### tokenCount?

> `readonly` `optional` **tokenCount?**: `number`

Defined in: [core/src/types.ts:75](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L75)

Expected token count of the original content.
Used to calculate TokenSavings. If omitted, it is estimated at ~4 chars/token.
