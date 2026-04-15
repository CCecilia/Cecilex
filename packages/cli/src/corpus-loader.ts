/**
 * @cecilex/cli — Corpus loader
 *
 * Scans a directory and loads all supported file types as CorpusItems.
 * Supported: .json, .ts, .md, .txt, .js
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
import type { CorpusItem } from '@cecilex/core';

const SUPPORTED_EXTENSIONS = new Set(['.json', '.ts', '.md', '.txt', '.js']);

/**
 * Estimate token count using the ~4 chars/token heuristic.
 * This is a standard baseline for LLM context estimation when a native
 * tokenizer is not available.
 *
 * @param content - Raw text content.
 * @returns Estimated token count.
 */
function estimateTokens(content: string): number {
  return Math.ceil(content.length / 4);
}

/**
 * Load all supported files from a directory as CorpusItems.
 *
 * Supported extensions: .json, .ts, .md, .txt, .js.
 * This function is non-recursive and only reads direct file children of the directory.
 *
 * @param dir - Absolute or relative path to the corpus directory.
 * @returns An array of CorpusItems ready for benchmarking.
 */
export function loadCorpus(dir: string): CorpusItem[] {
  const entries = readdirSync(dir);
  const items: CorpusItem[] = [];

  for (const entry of entries) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);

    if (!stat.isFile()) continue;
    if (!SUPPORTED_EXTENSIONS.has(extname(entry))) continue;

    const content = readFileSync(fullPath, 'utf-8');
    items.push({
      id: basename(entry),
      content,
      tokenCount: estimateTokens(content),
    });
  }

  return items;
}
