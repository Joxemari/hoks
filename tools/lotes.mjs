/* lotes — ¿qué piezas apartadas en los lotes cambiarían con esta rama?
 *
 *   node tools/lotes.mjs [ref=origin/main] [familia…]
 *
 * Pinta cada receta de data/batches.json dos veces —con el algo.js de <ref>
 * (sacado de git) y con el del árbol de trabajo— con su paleta (palColors, o la
 * de su nombre), su formato y sus params, a 600 px de lado corto, y dice cuáles
 * no salen idénticas al píxel. Es la comprobación que pide una PR que toque un
 * algo.js: una pieza apartada que cambia sin querer es obra que se pierde.
 * El _engine.js es el del árbol de trabajo en los dos lados: si la rama toca el
 * motor, compáralo aparte. Requiere Playwright (NODE_PATH=$(npm root -g)).
 * Sale con 1 si alguna cambia. Generaliza sketches/dtkrt/verificacion/lotes.js.
 */
import { createRequire } from 'module'; import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
let chromium;
try { ({ chromium } = await import('playwright')); }
catch (e) { try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch (e2) { console.error('Falta Playwright: npm i -g playwright y NODE_PATH=$(npm root -g)'); process.exit(2); } }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [ref = 'origin/main', ...only] = process.argv.slice(2);
const B = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/batches.json'), 'utf8'));
const pals = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/palettes.json'), 'utf8'));
const items = [];
for (const b of B) for (const it of b.items || []) {
  const work = it.work; if (!work || (only.length && !only.includes(work))) continue;
  const pal = it.palColors ? { name: it.palName, colors: it.palColors } : (pals.find(p => p.name === it.palName) || (typeof it.palSel === 'number' ? pals[it.palSel] : null));
  items.push({ lote: b.name, work, seed: it.seed >>> 0, format: it.format || 'square', params: it.params || {}, auto: it.palSel === 'auto' || it.palSel == null, pal, published: !!it.published });
}
const works = [...new Set(items.map(i => i.work))];
const show = (spec) => { try { return execFileSync('git', ['-C', ROOT, 'show', spec], { maxBuffer: 1 << 26 }).toString(); } catch (e) { return null; } };
const browser = await chromium.launch(); const page = await browser.newPage(); await page.setContent('<body></body>');
await page.addScriptTag({ path: path.join(ROOT, 'sketches/_engine.js') });
const missing = [];
for (const w of works) {
  const NAME = w.toUpperCase(), old = show(`${ref}:sketches/${w}/algo.js`), file = path.join(ROOT, `sketches/${w}/algo.js`);
  if (!old || !fs.existsSync(file)) { missing.push(w); continue; }
  await page.addScriptTag({ content: old.split(`.${NAME} = {`).join(`.${NAME}_REF = {`) });
  await page.addScriptTag({ path: file });
}
const res = await page.evaluate(items => items.map(it => {
  const E = HOKS, A = E[it.work.toUpperCase() + '_REF'], N = E[it.work.toUpperCase()];
  if (!A || !N) return { ...it, out: 'sin algoritmo' };
  if (!it.pal) return { ...it, out: 'sin paleta' };
  const d = E.fmtDims(it.format, 600), one = [{ ...it.pal, prob: 1 }];
  const o = it.auto ? { palettes: one } : { palettes: one, locked: true, lockedIdx: 0 };
  const cv = () => { const c = document.createElement('canvas'); c.width = d.W; c.height = d.H; return c.getContext('2d', { willReadFrequently: true }); };
  const a = cv(), b = cv();
  try { A.render(a, d.W, d.H, it.seed, { ...o, params: it.params }); N.render(b, d.W, d.H, it.seed, { ...o, params: it.params }); } catch (e) { return { ...it, out: 'error: ' + e.message }; }
  const x = a.getImageData(0, 0, d.W, d.H).data, y = b.getImageData(0, 0, d.W, d.H).data; let n = 0;
  for (let k = 0; k < x.length; k += 4) if (x[k] !== y[k] || x[k + 1] !== y[k + 1] || x[k + 2] !== y[k + 2]) n++;
  return { ...it, out: n ? 'CAMBIA · ' + (100 * n / (d.W * d.H)).toFixed(1) + ' % de los píxeles' : 'igual' };
}), items);
await browser.close();
let bad = 0;
for (const r of res) { if (r.out !== 'igual') bad++; console.log([r.lote, r.work, r.seed, r.format, r.pal && r.pal.name, r.published ? 'publicada' : 'sin publicar', r.out].join(' · ')); }
if (missing.length) console.log('sin algo.js en una de las dos versiones (se saltan):', missing.join(', '));
console.log(`${res.length - bad} de ${res.length} recetas iguales frente a ${ref}`);
process.exit(bad ? 1 : 0);
