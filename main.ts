// Saltmere Courier hand-in: verify the game carries its open-world
// landmarks, copy game/ and the real screenshots to the grader output,
// and let the vendored make.fun library write the dossier.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const html = readFileSync(join(here, 'game', 'index.html'), 'utf8');

const requiredSignals = [
  'Saltmere Courier',
  'Harbor',
  'Market',
  'Windmill',
  'Shrine',
  'Lighthouse',
  'Observatory',
  'THE MORNING ROUTE',
  'SALTMERE VALLEY',
];
const missing = requiredSignals.filter((signal) => !html.includes(signal));
if (missing.length) {
  throw new Error(`Saltmere Courier is missing: ${missing.join(', ')}`);
}
if (/https?:\/\//i.test(html)) {
  throw new Error('The playable game must contain no network URLs.');
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('Saltmere Courier dossier written.');
