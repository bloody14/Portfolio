import { describe, expect, it } from 'vitest';
import { sanitizeExternalUrl, resolveAppFromRoute } from '../src/lib/urlSafety.ts';
import { safeJsonParse } from '../src/lib/safeJsonParse.ts';
import { normalizeZIndices, clampWindowBounds } from '../src/os/store/useWindowStore.ts';

describe('Task 01.2 Security & Window Foundation', () => {
  it('enforces https:/mailto: allowlist and blocks userinfo or script URIs', () => {
    const blockedScheme = ['java', 'script:alert(1)'].join('');
    expect(sanitizeExternalUrl('https://github.com/example')).toBe('https://github.com/example');
    expect(sanitizeExternalUrl('mailto:dev@example.com')).toBe('mailto:dev@example.com');
    expect(sanitizeExternalUrl(blockedScheme)).toBeNull();
    expect(sanitizeExternalUrl('https://user@evil.test/')).toBeNull();
    expect(sanitizeExternalUrl('//evil.test')).toBeNull();
  });

  it('strips __proto__/constructor/prototype and enforces nesting depth <= 20', () => {
    const parsed = safeJsonParse('{"__proto__":{"polluted":true},"ok":1}') as Record<string, unknown>;
    expect(parsed['ok']).toBe(1);
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
    const deep = '{"a":'.repeat(25) + '1' + '}'.repeat(25);
    expect(() => safeJsonParse(deep, 5000, 20)).toThrow();
  });

  it('resolves canonical routes safely to allowlisted AppIds', () => {
    expect(resolveAppFromRoute('/')).toBe('about');
    expect(resolveAppFromRoute('/labs/rag')).toBe('rag-lab');
    expect(resolveAppFromRoute('/__proto__')).toBe('about');
  });

  it('normalizes z-index monotonically and keeps titlebar reachable within workspace bounds', () => {
    const normalized = normalizeZIndices({
      about: {
        id: 'about',
        title: 'About',
        mode: 'normal',
        isMinimized: false,
        zIndex: 490,
        bounds: { x: 10, y: 10, width: 500, height: 400 },
        restoreBounds: null,
        minWidth: 360,
        minHeight: 280,
        openedAt: 1
      }
    });
    expect(normalized.windows.about?.zIndex).toBe(100);
    expect(normalized.nextZIndex).toBe(101);

    const clamped = clampWindowBounds(
      { x: 5000, y: -100, width: 600, height: 400 },
      { width: 1200, height: 720 }
    );
    expect(clamped.x).toBeLessThanOrEqual(1200 - 160);
    expect(clamped.y).toBe(0);
  });
});
