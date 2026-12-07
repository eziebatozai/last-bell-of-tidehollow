// Entrypoint for "The Last Bell of Tidehollow" (Node 22, standard library only).
// Copies game/ and screenshots/ deterministically into MAKEFUN_OUTPUT_DIR (or /output)
// and generates dossier.json via the vendored makefun-game.ts helper.

import {
  closeSync,
  copyFileSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const ROOT_DIR = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function byCodeUnit(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Recursively copy plain files and directories in deterministic sorted order. */
function copyTreeDeterministic(srcDir: string, dstDir: string): void {
  mkdirSync(dstDir, { recursive: true, mode: 0o755 });
  const entries = readdirSync(srcDir, { withFileTypes: true }).sort((a, b) => byCodeUnit(a.name, b.name));
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const srcPath = join(srcDir, entry.name);
    const dstPath = join(dstDir, entry.name);
    const st = lstatSync(srcPath);
    if (st.isDirectory()) {
      copyTreeDeterministic(srcPath, dstPath);
    } else if (st.isFile()) {
      mkdirSync(dirname(dstPath), { recursive: true, mode: 0o755 });
      copyFileSync(srcPath, dstPath);
    } else {
      throw new Error(`Unsupported non-regular file in entry tree: ${srcPath}`);
    }
  }
}

function listTreeFiles(dir: string): string[] {
  const out: string[] = [];
  if (!lstatSync(dir, { throwIfNoEntry: false })?.isDirectory()) return out;
  const walk = (rel: string): void => {
    const abs = rel ? join(dir, rel) : dir;
    const entries = readdirSync(abs, { withFileTypes: true }).sort((a, b) => byCodeUnit(a.name, b.name));
    for (const entry of entries) {
      const nextRel = rel ? `${rel}/${entry.name}` : entry.name;
      const st = lstatSync(join(dir, nextRel));
      if (st.isDirectory()) walk(nextRel);
      else if (st.isFile()) out.push(nextRel);
    }
  };
  walk('');
  return out;
}

function validateScreenshots(shotsDir: string): void {
  const files = listTreeFiles(shotsDir).filter((name) => !name.includes('/') && !name.startsWith('.'));
  if (files.length < 3 || files.length > DOSSIER_MAX_IMAGES) {
    throw new DossierError(`screenshots/ must contain 3 or 4 images (found ${files.length})`, 'screenshots.max');
  }
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const file of files) {
    const full = join(shotsDir, file);
    const size = lstatSync(full).size;
    if (size > (CAPS.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES)) {
      throw new DossierError(`screenshots/${file} exceeds 256 KiB (${size} bytes)`, 'screenshots.max_bytes');
    }
    const header = Buffer.alloc(8);
    const fd = openSync(full, 'r');
    try {
      readSync(fd, header, 0, 8, 0);
    } finally {
      closeSync(fd);
    }
    const isPng = header.equals(pngMagic);
    const isJpg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
    if (!isPng && !isJpg) {
      throw new DossierError(`screenshots/${file} is neither a PNG nor a JPEG`, null);
    }
  }
}

function main(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true, mode: 0o755 });
  copyTreeDeterministic(join(ROOT_DIR, 'game'), join(OUTPUT_DIR, 'game'));
  copyTreeDeterministic(join(ROOT_DIR, 'screenshots'), join(OUTPUT_DIR, 'screenshots'));

  validateScreenshots(join(OUTPUT_DIR, 'screenshots'));

  const indexStats = lstatSync(join(OUTPUT_DIR, 'game', 'index.html'), { throwIfNoEntry: false });
  if (!indexStats?.isFile() || indexStats.size > INDEX_HTML_MAX_BYTES) {
    throw new DossierError('game/index.html missing or exceeds 1 MiB');
  }
  const gameFiles = listTreeFiles(join(OUTPUT_DIR, 'game'));
  for (const rel of gameFiles) {
    if (Buffer.byteLength(rel, 'utf8') > GAME_PATH_MAX_BYTES) {
      throw new DossierError(`Path exceeds ${GAME_PATH_MAX_BYTES} bytes: ${rel}`, 'game_path_max_bytes');
    }
  }

  const dossierJson = buildDossier(OUTPUT_DIR, CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossierJson, { mode: 0o644 });
}

try {
  main();
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`main.ts failed: ${message}`);
  process.exitCode = 1;
}
