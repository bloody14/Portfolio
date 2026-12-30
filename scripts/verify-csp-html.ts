import fs from 'node:fs/promises';
import path from 'node:path';
import { parse, type DefaultTreeAdapterTypes } from 'parse5';
import { normalizeBasePath, sanitizeSpotifyEmbedUrl } from '../src/lib/urlSafety.ts';

type Node = DefaultTreeAdapterTypes.Node;
type Element = DefaultTreeAdapterTypes.Element;

const SRI_RE = /^sha384-[A-Za-z0-9+/=]{64}$/;
const UNSAFE_URI_RE = /^\s*(javascript:|vbscript:|data:)/i;

async function collectHtmlFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectHtmlFiles(full)));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

function getAttr(el: Element, name: string): string | undefined {
  return el.attrs.find((attr) => attr.name.toLowerCase() === name.toLowerCase())?.value;
}

function visit(node: Node, filePath: string, errors: string[], allowedAssetPrefix: string): void {
  if ('tagName' in node) {
    const tag = node.tagName.toLowerCase();
    for (const attr of node.attrs) {
      if (/^on/i.test(attr.name)) {
        errors.push(`${filePath}: forbidden inline event handler "${attr.name}" on <${tag}>`);
      }
      const attrLower = attr.name.toLowerCase();
      if (
        (attrLower === 'src' ||
          attrLower === 'href' ||
          attrLower === 'xlink:href' ||
          attrLower === 'action' ||
          attrLower === 'formaction' ||
          attrLower === 'poster') &&
        UNSAFE_URI_RE.test(attr.value)
      ) {
        errors.push(`${filePath}: forbidden URI scheme "${attr.value}" on <${tag}> (${attr.name})`);
      }
      if (attrLower === 'srcset') {
        const candidates = attr.value.split(',').map((part) => part.trim().split(/\s+/)[0] ?? '');
        for (const candidate of candidates) {
          if (UNSAFE_URI_RE.test(candidate)) {
            errors.push(`${filePath}: forbidden srcset URI scheme "${candidate}" on <${tag}>`);
          }
        }
      }
    }

    if (tag === 'style' || tag === 'base' || tag === 'object' || tag === 'embed' || tag === 'foreignobject') {
      errors.push(`${filePath}: forbidden <${tag}> tag`);
    }

    if (tag === 'meta' && getAttr(node, 'http-equiv')?.toLowerCase() === 'refresh') {
      errors.push(`${filePath}: forbidden <meta http-equiv="refresh"> tag`);
    }

    if (tag === 'iframe') {
      if (getAttr(node, 'srcdoc') !== undefined) {
        errors.push(`${filePath}: forbidden iframe srcdoc attribute`);
      }
      const iframeSrc = getAttr(node, 'src') ?? '';
      if (sanitizeSpotifyEmbedUrl(iframeSrc) === null) {
        errors.push(`${filePath}: iframe src "${iframeSrc}" is not an allowlisted official Spotify embed URL`);
      }
    }

    if (tag === 'script') {
      const src = getAttr(node, 'src');
      const integrity = getAttr(node, 'integrity');
      const hasInlineCode = node.childNodes.some(
        (child) => child.nodeName === '#text' && 'value' in child && child.value.trim().length > 0
      );
      if (src === undefined || src.trim() === '' || hasInlineCode) {
        errors.push(`${filePath}: forbidden inline <script> detected`);
      } else if (!src.startsWith(allowedAssetPrefix) || !src.endsWith('.js')) {
        errors.push(`${filePath}: external script "${src}" must live under ${allowedAssetPrefix}*.js`);
      }
      if (integrity === undefined || !SRI_RE.test(integrity)) {
        errors.push(`${filePath}: <script src="${src ?? ''}"> missing valid sha384 integrity hash`);
      }
    }

    if (tag === 'link') {
      const rel = getAttr(node, 'rel')?.toLowerCase();
      if (rel === 'stylesheet' || rel === 'modulepreload') {
        const href = getAttr(node, 'href') ?? '';
        const integrity = getAttr(node, 'integrity');
        if (!href.startsWith(allowedAssetPrefix)) {
          errors.push(`${filePath}: <link rel="${rel}"> href "${href}" must resolve under ${allowedAssetPrefix}`);
        }
        if (integrity === undefined || !SRI_RE.test(integrity)) {
          errors.push(`${filePath}: <link rel="${rel}" href="${href}"> missing valid sha384 integrity hash`);
        }
      }
    }
  }

  if ('childNodes' in node) {
    for (const child of node.childNodes) {
      visit(child, filePath, errors, allowedAssetPrefix);
    }
  }
}

export function validateHtmlCspDocument(
  html: string,
  fileLabel = '<inline>',
  allowedAssetPrefix?: string
): string[] {
  const base = normalizeBasePath(process.env['PORTFOLIO_BASE_PATH']);
  const prefix = allowedAssetPrefix ?? `${base}assets/`;
  const doc = parse(html);
  const errors: string[] = [];
  visit(doc, fileLabel, errors, prefix);
  return errors;
}

async function main(): Promise<void> {
  const distDir = path.resolve('dist');
  const htmlFiles = await collectHtmlFiles(distDir);
  if (htmlFiles.length === 0) {
    throw new Error('No HTML files found under dist/ for CSP verification');
  }

  const errors: string[] = [];
  for (const filePath of htmlFiles) {
    const html = await fs.readFile(filePath, 'utf8');
    errors.push(...validateHtmlCspDocument(html, path.relative(distDir, filePath)));
  }

  if (errors.length > 0) {
    throw new Error(`CSP HTML AST violations:\n${errors.join('\n')}`);
  }
  console.log(`verify-csp-html (parse5 AST): PASSED across ${String(htmlFiles.length)} HTML files`);
}

if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  void main();
}
