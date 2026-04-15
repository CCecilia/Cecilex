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
 */
function estimateTokens(content: string): number {
  return Math.ceil(content.length / 4);
}

/**
 * Load all supported files from a directory as CorpusItems.
 * Non-recursive — only reads direct children.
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
