[**cecilex v0.1.0**](../../../README.md)

***

[cecilex](../../../modules.md) / [core/src](../README.md) / CompressionStrategy

# Interface: CompressionStrategy

Defined in: [core/src/types.ts:26](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L26)

A CompressionStrategy describes a single compression technique that can be
benchmarked by the Cecilex engine.

## Example

```ts
const myStrategy: CompressionStrategy = {
  id: 'alpha-bytecode-v1',
  name: 'Alpha Bytecode (v1)',
  type: 'LOSSLESS',
  compress: async (input) => myCompress(input),
  decompress: async (compressed) => myDecompress(compressed),
};
```

## Properties

### id

> `readonly` **id**: `string`

Defined in: [core/src/types.ts:28](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L28)

Unique machine-readable identifier.

***

### name

> `readonly` **name**: `string`

Defined in: [core/src/types.ts:31](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L31)

Human-readable display name.

***

### type

> `readonly` **type**: [`CompressionMode`](../type-aliases/CompressionMode.md)

Defined in: [core/src/types.ts:34](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L34)

Compression modality — affects CCS integrity scoring.

## Methods

### compress()

> **compress**(`input`): `Promise`\<`string`\>

Defined in: [core/src/types.ts:40](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L40)

Compresses the given payload.

#### Parameters

##### input

`string`

#### Returns

`Promise`\<`string`\>

The compressed string representation.

***

### decompress()

> **decompress**(`compressed`): `Promise`\<`string`\>

Defined in: [core/src/types.ts:46](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L46)

Decompresses a previously compressed payload.

#### Parameters

##### compressed

`string`

#### Returns

`Promise`\<`string`\>

The reconstructed original string.

***

### setup()?

> `optional` **setup**(): `Promise`\<`void`\>

Defined in: [core/src/types.ts:51](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L51)

Optional pre-benchmark setup hook (e.g. load model, warm cache).

#### Returns

`Promise`\<`void`\>

***

### teardown()?

> `optional` **teardown**(): `Promise`\<`void`\>

Defined in: [core/src/types.ts:56](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/types.ts#L56)

Optional post-benchmark teardown hook (e.g. release resources).

#### Returns

`Promise`\<`void`\>
