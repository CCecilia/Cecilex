[**cecilex v0.1.0**](../../../README.md)

***

[cecilex](../../../modules.md) / [drivers/src](../README.md) / createSemanticFoldDriver

# Function: createSemanticFoldDriver()

> **createSemanticFoldDriver**(`opts?`): `CompressionStrategy`

Defined in: [drivers/src/semantic-fold.ts:202](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/semantic-fold.ts#L202)

Create a Semantic Fold compression strategy.

## Parameters

### opts?

[`SemanticFoldDriverOptions`](../interfaces/SemanticFoldDriverOptions.md) = `{}`

## Returns

`CompressionStrategy`

## Example

```ts
// Auto-detect backend (Ollama → Gemini)
const strategy = createSemanticFoldDriver();

// Force Gemini with GEMINI_API_KEY in env
const strategy = createSemanticFoldDriver({ backend: 'gemini' });

// Custom Ollama model
const strategy = createSemanticFoldDriver({
  backend: 'ollama',
  ollamaModel: 'mistral',
});
```
