const FORBIDDEN_KEYS = new Set<string>(['__proto__', 'constructor', 'prototype']);

export interface SafeJsonParseOptions {
  readonly rejectForbiddenKeys?: boolean;
}

function sanitizeValue(
  value: unknown,
  depth: number,
  maxDepth: number,
  rejectForbiddenKeys: boolean
): unknown {
  if (depth > maxDepth) {
    throw new Error(`JSON nesting depth exceeds maximum of ${String(maxDepth)}`);
  }
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, depth + 1, maxDepth, rejectForbiddenKeys));
  }
  const output: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
  for (const [key, entryValue] of Object.entries(value)) {
    if (FORBIDDEN_KEYS.has(key)) {
      if (rejectForbiddenKeys) {
        throw new Error(`prototype-pollution key (${key}) rejected`);
      }
      continue;
    }
    Object.defineProperty(output, key, {
      value: sanitizeValue(entryValue, depth + 1, maxDepth, rejectForbiddenKeys),
      enumerable: true,
      writable: true,
      configurable: true
    });
  }
  return output;
}

export function safeJsonParse(
  raw: string,
  maxChars = 5000,
  maxDepth = 20,
  options?: SafeJsonParseOptions
): unknown {
  if (raw.length > maxChars) {
    throw new Error(`JSON payload exceeds maximum of ${String(maxChars)} chars`);
  }
  const parsed: unknown = JSON.parse(raw);
  return sanitizeValue(parsed, 0, maxDepth, options?.rejectForbiddenKeys === true);
}
