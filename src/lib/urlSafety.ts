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

export function normalizeBasePath(rawBase?: string | null): string {
  if (rawBase === undefined || rawBase === null) {
    return '/';
  }
  const trimmed = rawBase.trim().split('?')[0]?.split('#')[0] ?? '/';
  if (trimmed === '' || trimmed === '/') {
    return '/';
  }
  const stripped = trimmed.replace(/^\/+|\/+$/g, '');
  if (stripped === '' || stripped.includes('..') || hasControlChars(stripped)) {
    return '/';
  }
  return `/${stripped}/`;
}

export function getAppBasePath(): string {
  const envBase =
    typeof import.meta !== 'undefined' && typeof import.meta.env !== 'undefined'
      ? (import.meta.env['BASE_URL'] as string | undefined)
      : undefined;
  return normalizeBasePath(envBase);
}

export function stripAppBasePath(rawPathname: string, basePath: string = getAppBasePath()): string {
  const base = normalizeBasePath(basePath);
  const pathPart = rawPathname.trim().split('?')[0]?.split('#')[0] ?? '/';
  if (base === '/') {
    return pathPart === '' ? '/' : pathPart;
  }
  const baseWithoutTrailing = base.slice(0, -1); // e.g. '/Portfolio'
  if (pathPart === baseWithoutTrailing || pathPart === base) {
    return '/';
  }
  if (pathPart.startsWith(base)) {
    const rest = pathPart.slice(baseWithoutTrailing.length);
    return rest === '' ? '/' : rest;
  }
  return pathPart === '' ? '/' : pathPart;
}

export function withAppBasePath(routePath: string, basePath: string = getAppBasePath()): string {
  const base = normalizeBasePath(basePath);
  const cleanRoute = routePath.startsWith('/') ? routePath : `/${routePath}`;
  if (base === '/') {
    return cleanRoute;
  }
  const baseWithoutTrailing = base.slice(0, -1);
  if (cleanRoute === '/') {
    return base;
  }
  return `${baseWithoutTrailing}${cleanRoute}`;
}

export function resolveAppAssetUrl(rootRelativePath: string, basePath: string = getAppBasePath()): string {
  if (!rootRelativePath.startsWith('/') || rootRelativePath.startsWith('//')) {
    return rootRelativePath;
  }
  return withAppBasePath(rootRelativePath, basePath);
}

export function normalizePathname(rawPathname: string, basePath: string = getAppBasePath()): string {
  const cleaned = stripAppBasePath(rawPathname, basePath);
  if (cleaned === '' || cleaned === '/') {
    return '/';
  }
  const withoutTrailing = cleaned.endsWith('/') ? cleaned.slice(0, -1) : cleaned;
  return withoutTrailing === '/404.html' ? '/404' : withoutTrailing;
}

export function resolveAppFromRoute(rawPathname: string, basePath: string = getAppBasePath()): AppId {
  const path = normalizePathname(rawPathname, basePath);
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
    if (parsed.protocol === 'mailto:' && parsed.pathname.trim().length === 0) {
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

const LOCAL_PDF_PATH_RE = /^\/[a-zA-Z0-9._/-]+\.pdf$/;

/**
 * Validates root-relative local PDF asset paths, blocking traversal segments (`..`) and scheme-relative (`//`).
 */
export function sanitizeLocalPdfPath(rawPath: string): string | null {
  const trimmed = rawPath.trim();
  if (
    trimmed.length === 0 ||
    trimmed.length > 256 ||
    hasControlChars(trimmed) ||
    !LOCAL_PDF_PATH_RE.test(trimmed) ||
    trimmed.startsWith('//') ||
    trimmed.includes('..')
  ) {
    return null;
  }
  return trimmed;
}

const SPOTIFY_EMBED_PATH_RE = /^\/embed\/(playlist|track|album|episode|show|artist)\/([A-Za-z0-9]{22})$/;
const SPOTIFY_PUBLIC_PATH_RE = /^\/(?:intl-[a-z0-9-]+\/)?(playlist|track|album|episode|show|artist)\/([A-Za-z0-9]{22})$/;

/**
 * Strictly validates official Spotify Embed URLs (`https://open.spotify.com/embed/...`) per CSP `frame-src https://open.spotify.com`.
 */
export function sanitizeSpotifyEmbedUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (trimmed.length === 0 || trimmed.length > 512 || hasControlChars(trimmed)) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol !== 'https:' ||
      parsed.hostname !== 'open.spotify.com' ||
      parsed.port !== '' ||
      parsed.username !== '' ||
      parsed.password !== '' ||
      parsed.hash !== '' ||
      !SPOTIFY_EMBED_PATH_RE.test(parsed.pathname)
    ) {
      return null;
    }
    const allowedParams = new URLSearchParams();
    const theme = parsed.searchParams.get('theme');
    if (theme === '0' || theme === '1') {
      allowedParams.set('theme', theme);
    }
    const qs = allowedParams.toString();
    return `https://open.spotify.com${parsed.pathname}${qs ? `?${qs}` : ''}`;
  } catch {
    return null;
  }
}

/**
 * Accepts an official Spotify playlist/track share URL or embed URL and returns validated `{ embedUrl, externalUrl }`.
 */
export function resolveSpotifyPlaylistPair(
  rawUrl: string | null | undefined
): { readonly embedUrl: string; readonly externalUrl: string } | null {
  if (rawUrl === null || rawUrl === undefined) {
    return null;
  }
  const trimmed = rawUrl.trim();
  if (trimmed.length === 0 || trimmed.length > 512 || hasControlChars(trimmed)) {
    return null;
  }
  const directEmbed = sanitizeSpotifyEmbedUrl(trimmed);
  if (directEmbed !== null) {
    const externalPath = directEmbed.split('?')[0]!.replace('/embed/', '/');
    return {
      embedUrl: directEmbed,
      externalUrl: `https://open.spotify.com${externalPath}`
    };
  }
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol !== 'https:' ||
      parsed.hostname !== 'open.spotify.com' ||
      parsed.port !== '' ||
      parsed.username !== '' ||
      parsed.password !== '' ||
      parsed.hash !== ''
    ) {
      return null;
    }
    const match = SPOTIFY_PUBLIC_PATH_RE.exec(parsed.pathname);
    if (match === null) {
      return null;
    }
    const kind = match[1]!;
    const id = match[2]!;
    return {
      embedUrl: `https://open.spotify.com/embed/${kind}/${id}`,
      externalUrl: `https://open.spotify.com/${kind}/${id}`
    };
  } catch {
    return null;
  }
}
