import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { normalizeBasePath, resolveAppAssetUrl, withAppBasePath } from '../src/lib/urlSafety.ts';

const BASE_PATH = normalizeBasePath(process.env['PORTFOLIO_BASE_PATH']);

interface ManifestChunk {
  readonly file: string;
  readonly isEntry?: boolean;
  readonly src?: string;
  readonly css?: readonly string[];
  readonly imports?: readonly string[];
}

interface RouteMeta {
  readonly route: string;
  readonly outFile: string;
  readonly title: string;
  readonly description: string;
  readonly lazySuffixes?: readonly string[];
}

const ROUTES: readonly RouteMeta[] = [
  {
    route: '/',
    outFile: 'index.html',
    title: 'Personal Developer OS — Build. Explore. Innovate.',
    description: 'Interactive developer portfolio positioning an AI Engineer with Backend & SDE foundations.',
    lazySuffixes: [
      'src/apps/about/AboutApp.tsx',
      'src/apps/projects/ProjectsApp.tsx',
      'src/apps/terminal/TerminalApp.tsx'
    ]
  },
  {
    route: '/about',
    outFile: 'about/index.html',
    title: 'About Me — Personal Developer OS',
    description: 'Education, backend engineering foundations, and AI engineering focus.',
    lazySuffixes: [
      'src/apps/about/AboutApp.tsx',
      'src/apps/projects/ProjectsApp.tsx',
      'src/apps/terminal/TerminalApp.tsx'
    ]
  },
  {
    route: '/projects',
    outFile: 'projects/index.html',
    title: 'Project Studio — Personal Developer OS',
    description: 'Verified software and AI engineering case studies.',
    lazySuffixes: ['src/apps/projects/ProjectsApp.tsx']
  },
  {
    route: '/resume',
    outFile: 'resume/index.html',
    title: 'Resume & Achievements — Personal Developer OS',
    description: 'Accessible resume view and engineering qualifications.',
    lazySuffixes: ['src/apps/resume/ResumeApp.tsx']
  },
  {
    route: '/terminal',
    outFile: 'terminal/index.html',
    title: 'Developer Terminal — Personal Developer OS',
    description: 'Simulated allowlisted developer terminal interface.',
    lazySuffixes: ['src/apps/terminal/TerminalApp.tsx']
  },
  {
    route: '/labs/backend',
    outFile: 'labs/backend/index.html',
    title: 'Backend & System Design Studio — Personal Developer OS',
    description: 'Interactive API lifecycle, RBAC, Redis cache, queue, and rate-limiter explorations.',
    lazySuffixes: ['src/apps/labs/BackendStudioApp.tsx']
  },
  {
    route: '/labs/rag',
    outFile: 'labs/rag/index.html',
    title: 'RAG Studio — Personal Developer OS',
    description: 'Deterministic client-side chunking, hybrid BM25/vector RRF retrieval, and grounding explorer.',
    lazySuffixes: ['src/apps/labs/RagStudioApp.tsx']
  },
  {
    route: '/labs/agents-mcp',
    outFile: 'labs/agents-mcp/index.html',
    title: 'Agent Lab — Personal Developer OS',
    description: 'Interactive 7-stage agentic workflow explorer and Zod strict schema boundary sandbox.',
    lazySuffixes: ['src/apps/labs/AgentLabApp.tsx']
  },
  {
    route: '/labs/llm',
    outFile: 'labs/llm/index.html',
    title: 'LLM & Model Lab — Personal Developer OS',
    description: 'Tokenization, causal self-attention, quantization, and GQA VRAM estimation workbench.',
    lazySuffixes: ['src/apps/labs/LlmStudioApp.tsx']
  },
  {
    route: '/personal',
    outFile: 'personal/index.html',
    title: 'Personal Corner — Personal Developer OS',
    description: 'Personal interests, Spotify playlist slot, gallery, and offline Snake, Memory Match & 2048 games.',
    lazySuffixes: ['src/apps/personal/PersonalApp.tsx']
  },
  {
    route: '/404',
    outFile: '404.html',
    title: '404 Not Found — Personal Developer OS',
    description: 'Requested OS route could not be found.',
    lazySuffixes: ['src/apps/about/AboutApp.tsx']
  }
];

function computeSri(buffer: Buffer): string {
  return `sha384-${createHash('sha384').update(buffer).digest('base64')}`;
}

function escapeHtmlAttr(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeHtmlText(raw: string): string {
  return raw.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

async function main(): Promise<void> {
  const distDir = path.resolve('dist');
  const ssrEntryUrl = pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href;
  const ssrMod = (await import(ssrEntryUrl)) as { renderRoute: (route: string) => string };

  const manifestRaw = await fs.readFile(path.join(distDir, '.vite/manifest.json'), 'utf8');
  const manifest = JSON.parse(manifestRaw) as Record<string, ManifestChunk>;
  const entryChunk = Object.values(manifest).find((chunk) => chunk.isEntry === true);
  if (entryChunk === undefined) {
    throw new Error('Missing entry chunk (isEntry: true) in dist/.vite/manifest.json');
  }

  const jsFile = entryChunk.file;
  const jsSri = computeSri(await fs.readFile(path.join(distDir, jsFile)));
    const cssTags: string[] = [];
  for (const cssFile of entryChunk.css ?? []) {
    const cssSri = computeSri(await fs.readFile(path.join(distDir, cssFile)));
    const cssHref = resolveAppAssetUrl(`/${cssFile}`, BASE_PATH);
    cssTags.push(`<link rel="stylesheet" href="${escapeHtmlAttr(cssHref)}" integrity="${cssSri}" crossorigin="anonymous" />`);
  }

  const rawTemplate = await fs.readFile(path.join(distDir, 'index.html'), 'utf8');
  const cleanTemplate = rawTemplate
    .replace(/<script\b[^>]*type="module"[^>]*><\/script>\s*/gi, '')
    .replace(/<link\b[^>]*rel="(stylesheet|modulepreload)"[^>]*>\s*/gi, '');

  const preloadChunks = async (chunkKeys: readonly string[], seenFiles: Set<string>, outTags: string[]) => {
    for (const key of chunkKeys) {
      const chunk = manifest[key] ?? Object.values(manifest).find((c) => c.src === key);
      if (chunk === undefined || seenFiles.has(chunk.file)) {
        continue;
      }
      seenFiles.add(chunk.file);
      const sri = computeSri(await fs.readFile(path.join(distDir, chunk.file)));
      const chunkHref = resolveAppAssetUrl(`/${chunk.file}`, BASE_PATH);
      outTags.push(`<link rel="modulepreload" href="${escapeHtmlAttr(chunkHref)}" integrity="${sri}" crossorigin="anonymous" />`);
    }
  };

  for (const item of ROUTES) {
    const appHtml = ssrMod.renderRoute(item.route);
    const extraPreloads: string[] = [];
    const seenPreloadFiles = new Set<string>([jsFile]);
    await preloadChunks(entryChunk.imports ?? [], seenPreloadFiles, extraPreloads);
    await preloadChunks(item.lazySuffixes ?? [], seenPreloadFiles, extraPreloads);

    const canonicalHref =
      item.route === '/404'
        ? resolveAppAssetUrl('/404.html', BASE_PATH)
        : withAppBasePath(item.route, BASE_PATH);
    const fontHref = resolveAppAssetUrl('/fonts/plus-jakarta-sans-latin-wght-normal.woff2', BASE_PATH);
    const entryHref = resolveAppAssetUrl(`/${jsFile}`, BASE_PATH);

    const headInject = [
      `<title>${escapeHtmlText(item.title)}</title>`,
      `<meta name="description" content="${escapeHtmlAttr(item.description)}" />`,
      `<link rel="canonical" href="${escapeHtmlAttr(canonicalHref)}" />`,
      `<link rel="preload" as="font" type="font/woff2" href="${escapeHtmlAttr(fontHref)}" crossorigin="anonymous" />`,
      ...cssTags,
      `<link rel="modulepreload" href="${escapeHtmlAttr(entryHref)}" integrity="${escapeHtmlAttr(jsSri)}" crossorigin="anonymous" />`,
      ...extraPreloads,
      `<script type="module" src="${escapeHtmlAttr(entryHref)}" integrity="${escapeHtmlAttr(jsSri)}" crossorigin="anonymous"></script>`
    ].join('\n    ');

    const html = cleanTemplate
      .replace('<!--app-head-->', headInject)
      .replace(
        '<div id="root"><!--app-html--></div>',
        `<div id="root" data-ssg-route="${escapeHtmlAttr(item.route)}">${appHtml}</div>`
      );

    const targetPath = path.join(distDir, item.outFile);
    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, html, 'utf8');
  }

  console.log(`prerender-ssg: generated ${String(ROUTES.length)} verified SRI HTML routes`);
}

void main();
