import type { AppId } from '../data/verified/types.ts';

function hasControlChars(raw: string): boolean {
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    if (code <= 0x1f || (code >= 0x7f && code <= 0x9f)) {
      return true;
    }
  }
  return false;
}

export const ROUTE_TO_APP_MAP: ReadonlyMap<string, AppId> = new Map<string, AppId>([
  ['/', 'about'],
  ['/about', 'about'],
  ['/projects', 'projects'],
  ['/resume', 'resume'],
  ['/terminal', 'terminal'],
  ['/labs/backend', 'backend-studio'],
  ['/labs/system-design', 'backend-studio'],
  ['/labs/rag', 'rag-lab'],
  ['/labs/agents-mcp', 'agent-mcp-studio'],
  ['/labs/llm', 'llm-studio'],
  ['/personal', 'personal'],
  ['/404', 'about']
]);

export function normalizePathname(rawPathname: string): string {
  const cleaned = rawPathname.trim().split('?')[0]?.split('#')[0] ?? '/';
  if (cleaned === '' || cleaned === '/') {
    return '/';
  }
  const withoutTrailing = cleaned.endsWith('/') ? cleaned.slice(0, -1) : cleaned;
  return withoutTrailing === '/404.html' ? '/404' : withoutTrailing;
}

export function resolveAppFromRoute(rawPathname: string): AppId {
  const path = normalizePathname(rawPathname);
  const direct = ROUTE_TO_APP_MAP.get(path);
  if (direct !== undefined) {
    return direct;
  }
  if (path.startsWith('/projects/')) {
    return 'projects';
  }
  return 'about';
}

export function sanitizeExternalUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (trimmed.length === 0 || trimmed.length > 2048 || hasControlChars(trimmed)) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'mailto:') {
      return null;
    }
    if (parsed.username !== '' || parsed.password !== '') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}
