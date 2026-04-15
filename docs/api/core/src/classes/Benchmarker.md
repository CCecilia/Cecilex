[**cecilex v0.1.0**](../../../README.md)

***

[cecilex](../../../modules.md) / [core/src](../README.md) / Benchmarker

# Class: Benchmarker

Defined in: [core/src/benchmarker.ts:63](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/benchmarker.ts#L63)

The Benchmarker orchestration engine.

This class manages the end-to-end lifecycle of a benchmark run, including
setup, individual item execution, score calculation (tallying), and teardown.

## Example

```typescript
const benchmarker = new Benchmarker({ semanticThreshold: 0.9 });
const leaderboard = await benchmarker.runAll(myStrategies, myCorpus);
```

## Constructors

### Constructor

> **new Benchmarker**(`config?`): `Benchmarker`

Defined in: [core/src/benchmarker.ts:71](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/benchmarker.ts#L71)

Initialises a new Benchmarker instance.

#### Parameters

##### config?

[`BenchmarkerConfig`](../interfaces/BenchmarkerConfig.md) = `{}`

Optional configuration overrides for scoring and latency caps.

#### Returns

`Benchmarker`

## Methods

### run()

> **run**(`strategy`, `corpus`): `Promise`\<[`LeaderboardEntry`](../interfaces/LeaderboardEntry.md)\>

Defined in: [core/src/benchmarker.ts:87](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/benchmarker.ts#L87)

Runs a full benchmark cycle for a single strategy against a corpus.

#### Parameters

##### strategy

[`CompressionStrategy`](../interfaces/CompressionStrategy.md)

The compression strategy to benchmark.

##### corpus

[`CorpusItem`](../interfaces/CorpusItem.md)[]

The set of corpus items to compress and decompress.

#### Returns

`Promise`\<[`LeaderboardEntry`](../interfaces/LeaderboardEntry.md)\>

A Promise resolving to the aggregated leaderboard entry for this strategy.

#### Throws

Will throw if strategy.setup() or core execution fails critically.

***

### runAll()

> **runAll**(`strategies`, `corpus`): `Promise`\<[`LeaderboardEntry`](../interfaces/LeaderboardEntry.md)[]\>

Defined in: [core/src/benchmarker.ts:119](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/benchmarker.ts#L119)

Runs multiple strategies against the same corpus in parallel and returns
a sorted leaderboard.

#### Parameters

##### strategies

[`CompressionStrategy`](../interfaces/CompressionStrategy.md)[]

Array of compression strategies to benchmark.

##### corpus

[`CorpusItem`](../interfaces/CorpusItem.md)[]

The set of corpus items to use as test cases.

#### Returns

`Promise`\<[`LeaderboardEntry`](../interfaces/LeaderboardEntry.md)[]\>

A sorted array of leaderboard entries (highest average CCS first).
