import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

interface ManifestChunk {
  readonly file: string;
  readonly isEntry?: boolean;
  readonly src?: string;
  readonly css?: readonly string[];
}

interface RouteMeta {
  readonly route: string;
  readonly outFile: string;
  readonly title: string;
  readonly description: string;
  readonly lazySuffix?: string;
}

const ROUTES: readonly RouteMeta[] = [
  {
    route: '/',
    outFile: 'index.html',
    title: 'Personal Developer OS — Build. Explore. Innovate.',
    description: 'Interactive developer portfolio positioning an AI Engineer with Backend & SDE foundations.'
  },
  {
    route: '/projects',
    outFile: 'projects/index.html',
    title: 'Project Studio — Personal Developer OS',
    description: 'Verified software and AI engineering case studies.'
  },
  {
    route: '/resume',
    outFile: 'resume/index.html',
    title: 'Resume & Achievements — Personal Developer OS',
    description: 'Accessible resume view and engineering qualifications.',
    lazySuffix: 'src/apps/resume/ResumeApp.tsx'
  },
  {
    route: '/terminal',
    outFile: 'terminal/index.html',
    title: 'Developer Terminal — Personal Developer OS',
    description: 'Simulated allowlisted developer terminal interface.'
  },
  {
    route: '/labs/backend',
    outFile: 'labs/backend/index.html',
    title: 'Backend & System Design Studio — Personal Developer OS',
    description: 'Interactive API lifecycle, RBAC, Redis cache, queue, and rate-limiter explorations.',
    lazySuffix: 'src/apps/labs/BackendStudioApp.tsx'
  },
  {
    route: '/labs/rag',
    outFile: 'labs/rag/index.html',
    title: 'RAG Studio — Personal Developer OS',
    description: 'Deterministic client-side chunking, hybrid BM25/vector RRF retrieval, and grounding explorer.',
    lazySuffix: 'src/apps/labs/RagStudioApp.tsx'
  },
  {
    route: '/labs/agents-mcp',
    outFile: 'labs/agents-mcp/index.html',
    title: 'Agent Lab — Personal Developer OS',
    description: 'Interactive 7-stage agentic workflow explorer and Zod strict schema boundary sandbox.',
    lazySuffix: 'src/apps/labs/AgentLabApp.tsx'
  },
  {
    route: '/labs/llm',
    outFile: 'labs/llm/index.html',
    title: 'LLM & Model Lab — Personal Developer OS',
    description: 'Tokenization, causal self-attention, quantization, and GQA VRAM estimation workbench.',
    lazySuffix: 'src/apps/labs/LlmStudioApp.tsx'
  },
  {
    route: '/personal',
    outFile: 'personal/index.html',
    title: 'Personal Corner — Personal Developer OS',
    description: 'Personal interests, Spotify playlist slot, gallery, and offline Snake, Memory Match & 2048 games.',
    lazySuffix: 'src/apps/personal/PersonalApp.tsx'
  },
  {
    route: '/404',
    outFile: '404.html',
    title: '404 Not Found — Personal Developer OS',
    description: 'Requested OS route could not be found.'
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
    cssTags.push(`<link rel="stylesheet" href="/${cssFile}" integrity="${cssSri}" crossorigin="anonymous" />`);
  }

  const rawTemplate = await fs.readFile(path.join(distDir, 'index.html'), 'utf8');
  const cleanTemplate = rawTemplate
    .replace(/<script\b[^>]*type="module"[^>]*><\/script>\s*/gi, '')
    .replace(/<link\b[^>]*rel="(stylesheet|modulepreload)"[^>]*>\s*/gi, '');

  for (const item of ROUTES) {
    const appHtml = ssrMod.renderRoute(item.route);
    const extraPreloads: string[] = [];
    if (item.lazySuffix !== undefined) {
      const routeChunk = manifest[item.lazySuffix] ?? Object.values(manifest).find((c) => c.src === item.lazySuffix);
      if (routeChunk !== undefined) {
        const routeSri = computeSri(await fs.readFile(path.join(distDir, routeChunk.file)));
        extraPreloads.push(
          `<link rel="modulepreload" href="/${routeChunk.file}" integrity="${routeSri}" crossorigin="anonymous" />`
        );
      }
    }

    const headInject = [
      `<title>${escapeHtmlText(item.title)}</title>`,
      `<meta name="description" content="${escapeHtmlAttr(item.description)}" />`,
      `<link rel="canonical" href="${escapeHtmlAttr(item.route === '/404' ? '/404.html' : item.route)}" />`,
      ...cssTags,
      `<link rel="modulepreload" href="/${escapeHtmlAttr(jsFile)}" integrity="${escapeHtmlAttr(jsSri)}" crossorigin="anonymous" />`,
      ...extraPreloads,
      `<script type="module" src="/${escapeHtmlAttr(jsFile)}" integrity="${escapeHtmlAttr(jsSri)}" crossorigin="anonymous"></script>`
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
