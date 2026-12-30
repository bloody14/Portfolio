import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { build as viteBuild } from 'vite';

/**
 * Deterministic CRC-32 table (IEEE 802.3) for reproducible ZIP builds without external binaries.
 */
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = (CRC32_TABLE[(crc ^ (buf[i] ?? 0)) & 0xff] ?? 0) ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export interface ZipEntryInput {
  readonly name: string;
  readonly data: Buffer;
}

/**
 * Builds a deterministic ZIP archive buffer using fixed DOS timestamp (1980-01-01 00:00:00)
 * so repeated invocations produce identical SHA-256 hashes for Terraform source_code_hash.
 */
export function buildDeterministicZipBuffer(entries: readonly ZipEntryInput[]): Buffer {
  const sorted = [...entries].sort((a, b) => a.name.localeCompare(b.name));
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  // Fixed MS-DOS time/date: 1980-01-01 00:00:00
  const dosTime = 0;
  const dosDate = 0x0021;

  for (const entry of sorted) {
    const fileNameBuf = Buffer.from(entry.name.replaceAll('\\', '/'), 'utf8');
    const uncompressedSize = entry.data.length;
    const compressedData = zlib.deflateRawSync(entry.data, { level: 9 });
    const crc = crc32(entry.data);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4); // version needed: 2.0
    localHeader.writeUInt16LE(0, 6); // general flags
    localHeader.writeUInt16LE(8, 8); // compression method: deflate
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressedData.length, 18);
    localHeader.writeUInt32LE(uncompressedSize, 22);
    localHeader.writeUInt16LE(fileNameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(0x031e, 4); // version made by: Unix
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(8, 10); // deflate
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressedData.length, 20);
    centralHeader.writeUInt32LE(uncompressedSize, 24);
    centralHeader.writeUInt16LE(fileNameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE((0o100644 << 16) >>> 0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    localParts.push(localHeader, fileNameBuf, compressedData);
    centralParts.push(centralHeader, fileNameBuf);
    offset += localHeader.length + fileNameBuf.length + compressedData.length;
  }

  const centralSize = centralParts.reduce((acc, part) => acc + part.length, 0);
  const endOfCentral = Buffer.alloc(22);
  endOfCentral.writeUInt32LE(0x06054b50, 0);
  endOfCentral.writeUInt16LE(0, 4);
  endOfCentral.writeUInt16LE(0, 6);
  endOfCentral.writeUInt16LE(sorted.length, 8);
  endOfCentral.writeUInt16LE(sorted.length, 10);
  endOfCentral.writeUInt32LE(centralSize, 12);
  endOfCentral.writeUInt32LE(offset, 16);
  endOfCentral.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, endOfCentral]);
}

async function collectFiles(rootDir: string, baseDir: string = rootDir): Promise<ZipEntryInput[]> {
  const entries = await fs.readdir(rootDir, { withFileTypes: true });
  const collected: ZipEntryInput[] = [];
  for (const entry of entries) {
    const fullPath = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      collected.push(...(await collectFiles(fullPath, baseDir)));
    } else if (entry.isFile()) {
      const relName = path.relative(baseDir, fullPath).replaceAll('\\', '/');
      collected.push({
        name: relName,
        data: await fs.readFile(fullPath)
      });
    }
  }
  return collected;
}

export async function packageAssistantLambda(): Promise<string> {
  const stageDir = path.resolve('backend/dist/stage');
  const outZip = path.resolve('backend/dist/assistant-lambda.zip');

  await fs.rm(stageDir, { recursive: true, force: true });
  await fs.mkdir(stageDir, { recursive: true });

  await viteBuild({
    configFile: false,
    logLevel: 'silent',
    ssr: {
      // Bundle server handler + TS workspace modules; AWS Lambda nodejs22.x runtime provides SDK v3 or @aws-sdk can be bundled cleanly
      noExternal: true
    },
    build: {
      ssr: path.resolve('backend/src/assistantHandler.ts'),
      outDir: stageDir,
      emptyOutDir: true,
      target: 'node22',
      minify: true,
      sourcemap: false,
      rolldownOptions: {
        output: {
          format: 'es',
          entryFileNames: 'assistantHandler.mjs'
        }
      }
    }
  });

  const zipInputs = await collectFiles(stageDir);
  if (zipInputs.length === 0) {
    throw new Error('Lambda bundle stage produced zero files.');
  }

  const zipBuffer = buildDeterministicZipBuffer(zipInputs);
  await fs.mkdir(path.dirname(outZip), { recursive: true });
  await fs.writeFile(outZip, zipBuffer);
  return outZip;
}

if (import.meta.url === `file://${process.argv[1]?.replaceAll('\\', '/')}`) {
  void packageAssistantLambda().then((zipPath) => {
    console.log(`build:lambda -> packaged ${zipPath}`);
  });
}
