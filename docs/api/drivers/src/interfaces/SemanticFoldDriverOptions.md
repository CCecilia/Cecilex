[**cecilex v0.1.0**](../../../README.md)

***

[cecilex](../../../modules.md) / [drivers/src](../README.md) / SemanticFoldDriverOptions

# Interface: SemanticFoldDriverOptions

Defined in: [drivers/src/semantic-fold.ts:24](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/semantic-fold.ts#L24)

## Properties

### backend?

> `optional` **backend?**: `SemanticFoldBackend`

Defined in: [drivers/src/semantic-fold.ts:30](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/semantic-fold.ts#L30)

Which backend to use.
'auto' tries Ollama first, then Gemini.
Default: 'auto'

***

### geminiModel?

> `optional` **geminiModel?**: `string`

Defined in: [drivers/src/semantic-fold.ts:39](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/semantic-fold.ts#L39)

Gemini model. Default: 'gemini-2.0-flash'

***

### ollamaBaseUrl?

> `optional` **ollamaBaseUrl?**: `string`

Defined in: [drivers/src/semantic-fold.ts:36](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/semantic-fold.ts#L36)

Ollama base URL. Default: 'http://localhost:11434'

***

### ollamaModel?

> `optional` **ollamaModel?**: `string`

Defined in: [drivers/src/semantic-fold.ts:33](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/semantic-fold.ts#L33)

Ollama model name. Default: 'llama3'

***

### targetRatio?

> `optional` **targetRatio?**: `number`

Defined in: [drivers/src/semantic-fold.ts:46](https://github.com/CCecilia/Cecilex/blob/9faf9087b5a324a955e8a3febf071d5af4a3cf7d/packages/drivers/src/semantic-fold.ts#L46)

Target compression ratio hint sent to the model (e.g. 0.5 = 50% of tokens).
This is instructional — actual ratio depends on model adherence.
Default: 0.5
