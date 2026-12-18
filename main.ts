// Ember & Ebb hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and
// writes dossier.json there with the vendored make.fun library.
// The copy is sorted and timestamp-free, so two runs write identical bytes.

import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function listFilesSorted(dir: string): string[] {
  const found: string[] = [];
  const walk = (current: string): void => {
    const entries = readdirSync(current, { withFileTypes: true })
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const entry of entries) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) found.push(path);
    }
  };
  if (existsSync(dir)) walk(dir);
  return found;
}

function copyTreeSorted(sourceDir: string, targetDir: string): number {
  let copied = 0;
  for (const sourcePath of listFilesSorted(sourceDir)) {
    const targetPath = join(targetDir, relative(sourceDir, sourcePath));
    mkdirSync(dirname(targetPath), { recursive: true });
    copyFileSync(sourcePath, targetPath);
    copied += 1;
  }
  return copied;
}

mkdirSync(outputDir, { recursive: true });
const gameFiles = copyTreeSorted(join(repoRoot, 'game'), join(outputDir, 'game'));
const screenshotFiles = copyTreeSorted(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Ember & Ebb: copied ${gameFiles} game files and ${screenshotFiles} screenshots; dossier.json is ${dossier.length} bytes.`);
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`Ember & Ebb: dossier refused — ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
