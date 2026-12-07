#!/usr/bin/env node
/* lote-paletas — guarda la paleta en las piezas apartadas que aún no la llevan.
 *
 *   node tools/lote-paletas.mjs            rellena data/batches.json
 *   node tools/lote-paletas.mjs --check    dice qué piezas faltan, sin escribir
 *
 * Desde diciembre de 2026 una pieza apartada va con su paleta: el lote guarda
 * nombre, id y colores (ver PAL_FROM en sketches/_batch.js). Las apartadas
 * antes solo llevan el nombre de la paleta que se vio (palName), que es lo que
 * aquí se completa con el id y los colores de esa paleta en data/palettes.json.
 * Se busca por nombre, no por posición. No toca nada más: ni la seed, ni los
 * params, ni si está publicada. Una pieza cuyo nombre no esté en la lista se
 * deja como está y se avisa.
 *
 * Ojo: el laboratorio escribe data/batches.json en main cada vez que se aparta
 * algo. Ejecútalo sobre la versión más reciente y commitea enseguida.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const file = path.join(ROOT, 'data/batches.json');
const raw = fs.readFileSync(file, 'utf8');
const batches = JSON.parse(raw);
const palettes = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/palettes.json'), 'utf8'));
const byName = new Map(palettes.map(p => [p.name, p]));

let filled = 0, already = 0, missing = 0, noName = 0;
for (const b of batches) for (const it of b.items || []) {
  if (it.palColors && it.palColors.length) { already++; continue; }
  if (!it.palName) { noName++; console.log(`sin nombre de paleta: ${b.name} · ${it.work} #${it.seed}`); continue; }
  const p = byName.get(it.palName);
  if (!p) { missing++; console.log(`no está en palettes.json: «${it.palName}» · ${b.name} · ${it.work} #${it.seed}`); continue; }
  filled++;
  if (check) { console.log(`falta: ${b.name} · ${it.work} #${it.seed} · ${it.palName}`); continue; }
  it.palId = p.id;
  it.palColors = p.colors.slice();
}
console.log(`${filled} ${check ? 'por rellenar' : 'rellenadas'} · ${already} ya la llevaban · ${missing} con paleta que ya no existe · ${noName} sin nombre`);
if (!check && filled) fs.writeFileSync(file, JSON.stringify(batches, null, 2) + (raw.endsWith('\n') ? '\n' : ''));
if (check && filled) process.exit(1);
