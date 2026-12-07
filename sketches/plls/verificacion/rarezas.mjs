/* rarezas — frecuencias de la regla en muchas semillas, SIN dibujar: el
 * algoritmo corre sobre un lienzo simulado y solo se mira lo que decide.
 * Paleta fijada (Poet por defecto) y formato horizontal.
 *   node sketches/plls/verificacion/rarezas.mjs [N=1000000] [params JSON] [paleta] [formato]
 */
import fs from 'fs'; import path from 'path'; import vm from 'vm';
import { ROOT, seedAt, instrument } from './rig.mjs';
const N = parseInt(process.argv[2], 10) || 1e6, params = JSON.parse(process.argv[3] || '{}'), palName = process.argv[4] || 'Poet', fmt = process.argv[5] || 'horizontal';
const g = { Math, console }; g.globalThis = g; vm.createContext(g);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'sketches/_engine.js'), 'utf8'), g);
vm.runInContext(instrument(fs.readFileSync(path.join(ROOT, 'sketches/plls/algo.js'), 'utf8')), g);
const E = g.HOKS; E.grain = () => {};
const grad = { addColorStop() {} };
const ctx = new Proxy({}, { get: (t, k) => k === 'createLinearGradient' || k === 'createRadialGradient' ? () => grad : (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
const pals = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/palettes.json'), 'utf8')).filter(p => p.active !== false);
const PALS = E.normalizePalettes(pals), li = PALS.findIndex(p => p.name === palName);
const [W, H] = fmt === 'square' ? [1000, 1000] : [1414, 1000];
const cases = {}, ex = {}, hit = (k, s) => { cases[k] = (cases[k] || 0) + 1; if (!ex[k]) ex[k] = s; };
for (let i = 0; i < N; i++) {
  const s = seedAt(i);
  const r = E.PLLSI.render(ctx, W, H, s, { palettes: PALS, locked: true, lockedIdx: li, params });
  const P = r.pills, st = Object.keys(r.styleCount), cols = new Set(P.map(p => p.col));
  hit('arq ' + r.arch.name, s);
  if (r.arch.name === 'Solo') hit('Solo de ' + r.num, s);
  if (r.num >= 20) hit('20 o más cápsulas', s);
  if (r.num === 22) hit('22 cápsulas (el máximo)', s);
  if (st.length === 1 && r.num > 1) hit('todas del mismo acabado (más de una)', s);
  if (cols.size === 1 && r.num > 1) hit('todas del mismo color (más de una)', s);
  if (r.styleCount.chess) hit('con alguna en ajedrez', s);
  if (r.styleCount.ribbed) hit('con alguna estriada', s);
  if (r.arch.name === 'Monumental' && st[0] !== 'solid' && st[0] !== 'blnd') hit('Monumental con acabado raro (' + st[0] + ')', s);
  if (r.__fb > 0) hit('alguna colocada sin sitio', s);
  if (r.__fb === r.num - 1 && r.num > 1) hit('todas sin sitio (salvo la primera)', s);
  const cut = P.some(p => Math.min(p.cx - Math.abs(Math.cos(p.angle)) * p.hl - r.thick / 2, r.FW - p.cx - Math.abs(Math.cos(p.angle)) * p.hl - r.thick / 2, p.cy - Math.abs(Math.sin(p.angle)) * p.hl - r.thick / 2, r.FH - p.cy - Math.abs(Math.sin(p.angle)) * p.hl - r.thick / 2) < -0.5);
  if (cut) hit('cápsula cortada por el borde', s);
  let sep = r.num > 1;
  for (let a = 0; a < P.length && sep; a++) for (let b = a + 1; b < P.length; b++) if (Math.hypot(P[a].cx - P[b].cx, P[a].cy - P[b].cy) < r.thick + P[a].hl * 2) { sep = false; break; }
  if (sep) hit('ninguna toca a otra (más de una)', s);
}
const rows = Object.entries(cases).sort((a, b) => b[1] - a[1]);
console.log(`${N} semillas · ${fmt} · paleta ${palName} fijada · params ${JSON.stringify(params)}`);
for (const [k, n] of rows) console.log(`${k.padEnd(44)} 1 de ${(N / n).toLocaleString('es-ES', { maximumFractionDigits: N / n < 10 ? 1 : 0 }).padEnd(9)} (${n})  p. ej. ${ex[k]}`);
