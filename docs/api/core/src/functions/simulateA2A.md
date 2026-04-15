[**cecilex v0.1.0**](../../../README.md)

***

[cecilex](../../../modules.md) / [core/src](../README.md) / simulateA2A

# Function: simulateA2A()

> **simulateA2A**(`strategy`, `messages`, `agents?`, `options?`): `Promise`\<[`A2ASimulationResult`](../interfaces/A2ASimulationResult.md)[]\>

Defined in: [core/src/a2a.ts:36](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/core/src/a2a.ts#L36)

Simulate a multi-hop agent chain:
  original → compress (A) → transmit → decompress (B) → validate

## Parameters

### strategy

[`CompressionStrategy`](../interfaces/CompressionStrategy.md)

must implement both compress and decompress

### messages

`string`[]

original payloads to send through the chain

### agents?

`string`[] = `...`

agent IDs (A, B, …); must have ≥ 2 entries

### options?

[`A2AOptions`](../interfaces/A2AOptions.md) = `{}`

## Returns

`Promise`\<[`A2ASimulationResult`](../interfaces/A2ASimulationResult.md)[]\>
