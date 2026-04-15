/**
 * @cecilex/drivers — Semantic Fold Driver
 *
 * A SEMANTIC CompressionStrategy that uses a local LLM (Ollama) or the
 * Google Gemini API to produce a meaning-preserving summary of the input.
 *
 * Because summarisation is lossy-by-design, the strategy is typed 'SEMANTIC'
 * and the CCS IntegrityMultiplier uses Dice similarity instead of exact match.
 *
 * Backend priority (first available wins):
 *   1. Ollama  — local, free, zero-latency after model pull
 *   2. Gemini  — requires GEMINI_API_KEY env var
 *   3. None    — throws SemanticFoldUnavailableError
 */

import type { CompressionStrategy } from '@cecilex/core';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type SemanticFoldBackend = 'ollama' | 'gemini' | 'auto';

export interface SemanticFoldDriverOptions {
  /**
   * Which backend to use.
   * 'auto' tries Ollama first, then Gemini.
   * Default: 'auto'
   */
  backend?: SemanticFoldBackend;

  /** Ollama model name. Default: 'llama3' */
  ollamaModel?: string;

  /** Ollama base URL. Default: 'http://localhost:11434' */
  ollamaBaseUrl?: string;

  /** Gemini model. Default: 'gemini-2.0-flash' */
  geminiModel?: string;

  /**
   * Target compression ratio hint sent to the model (e.g. 0.5 = 50% of tokens).
   * This is instructional — actual ratio depends on model adherence.
   * Default: 0.5
   */
  targetRatio?: number;
}

class SemanticFoldUnavailableError extends Error {
  constructor(msg: string) {
    super(`[semantic-fold driver] ${msg}`);
    this.name = 'SemanticFoldUnavailableError';
  }
}

// ---------------------------------------------------------------------------
// System prompt
// ---------------------------------------------------------------------------

function buildSystemPrompt(targetRatio: number): string {
  const pct = Math.round(targetRatio * 100);
  return (
    `You are an elite AI compression engine. Your task is to compress the user's ` +
    `text to approximately ${pct}% of its original token length while preserving ALL ` +
    `factual content, intent, constraints, and semantic meaning. ` +
    `Rules:\n` +
    `1. Remove filler words, redundant phrasing, and verbose constructions.\n` +
    `2. Preserve ALL named entities, numbers, constraints, and instructions.\n` +
    `3. Output ONLY the compressed text — no meta-commentary, no labels.\n` +
    `4. Maintain the original language and register.`
  );
}

// ---------------------------------------------------------------------------
// Backends
// ---------------------------------------------------------------------------

async function compressWithOllama(
  input: string,
  model: string,
  baseUrl: string,
  targetRatio: number,
): Promise<string> {
  const url = `${baseUrl}/api/chat`;
  const body = {
    model,
    stream: false,
    messages: [
      { role: 'system', content: buildSystemPrompt(targetRatio) },
      { role: 'user', content: input },
    ],
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new SemanticFoldUnavailableError(
      `Ollama request failed: ${res.status} ${res.statusText}`,
    );
  }

  const data = await res.json() as {
    message?: { content?: string };
    error?: string;
  };

  if (data.error) {
    throw new SemanticFoldUnavailableError(`Ollama error: ${data.error}`);
  }

  return data.message?.content?.trim() ?? input;
}

async function compressWithGemini(
  input: string,
  model: string,
  targetRatio: number,
): Promise<string> {
  const apiKey = process.env['GEMINI_API_KEY'];
  if (!apiKey) {
    throw new SemanticFoldUnavailableError(
      'GEMINI_API_KEY env var is not set.',
    );
  }

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const body = {
    system_instruction: { parts: [{ text: buildSystemPrompt(targetRatio) }] },
    contents: [{ role: 'user', parts: [{ text: input }] }],
    generationConfig: { temperature: 0.1, maxOutputTokens: 8192 },
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new SemanticFoldUnavailableError(
      `Gemini API request failed: ${res.status} ${res.statusText}`,
    );
  }

  const data = await res.json() as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
    error?: { message?: string };
  };

  if (data.error) {
    throw new SemanticFoldUnavailableError(
      `Gemini API error: ${data.error.message ?? JSON.stringify(data.error)}`,
    );
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!text) {
    throw new SemanticFoldUnavailableError(
      'Gemini returned an empty response.',
    );
  }
  return text;
}

async function pingOllama(baseUrl: string): Promise<boolean> {
  try {
    const res = await fetch(`${baseUrl}/api/tags`, { signal: AbortSignal.timeout(1500) });
    return res.ok;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Driver factory
// ---------------------------------------------------------------------------

/**
 * Create a Semantic Fold compression strategy.
 *
 * @example
 * // Auto-detect backend (Ollama → Gemini)
 * const strategy = createSemanticFoldDriver();
 *
 * // Force Gemini with GEMINI_API_KEY in env
 * const strategy = createSemanticFoldDriver({ backend: 'gemini' });
 *
 * // Custom Ollama model
 * const strategy = createSemanticFoldDriver({
 *   backend: 'ollama',
 *   ollamaModel: 'mistral',
 * });
 */
export function createSemanticFoldDriver(
  opts: SemanticFoldDriverOptions = {},
): CompressionStrategy {
  const {
    backend = 'auto',
    ollamaModel = 'llama3',
    ollamaBaseUrl = 'http://localhost:11434',
    geminiModel = 'gemini-2.0-flash',
    targetRatio = 0.5,
  } = opts;

  // Resolved backend (set during setup)
  let resolvedBackend: 'ollama' | 'gemini' | null = null;

  return {
    id: 'semantic-fold',
    name: `Semantic Fold (${backend === 'auto' ? 'auto' : backend})`,
    type: 'SEMANTIC',

    async setup() {
      if (backend === 'ollama') {
        resolvedBackend = 'ollama';
        return;
      }
      if (backend === 'gemini') {
        resolvedBackend = 'gemini';
        return;
      }
      // auto: probe Ollama, fall back to Gemini
      const ollamaUp = await pingOllama(ollamaBaseUrl);
      if (ollamaUp) {
        resolvedBackend = 'ollama';
        console.log('[semantic-fold] Backend: Ollama ✓');
      } else if (process.env['GEMINI_API_KEY']) {
        resolvedBackend = 'gemini';
        console.log('[semantic-fold] Backend: Gemini API ✓');
      } else {
        throw new SemanticFoldUnavailableError(
          'No backend available. Start Ollama or set GEMINI_API_KEY.',
        );
      }
    },

    async compress(input: string): Promise<string> {
      if (!resolvedBackend) {
        // Setup was skipped — attempt auto-resolve inline
        const ollamaUp = await pingOllama(ollamaBaseUrl);
        resolvedBackend = ollamaUp ? 'ollama' : 'gemini';
      }

      if (resolvedBackend === 'ollama') {
        return compressWithOllama(input, ollamaModel, ollamaBaseUrl, targetRatio);
      }
      return compressWithGemini(input, geminiModel, targetRatio);
    },

    // Semantic fold is one-way — decompression returns the compressed text.
    // The CCS IntegrityMultiplier judges quality via similarity score, not
    // exact match, so this is intentional and correct.
    async decompress(compressed: string): Promise<string> {
      return compressed;
    },
  };
}

/** Convenience default export (auto backend, llama3, 50% target ratio) */
export default createSemanticFoldDriver();
