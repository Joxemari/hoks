/* rasgos — ¿cada etiqueta de rareza dice lo que sale de verdad?
 *
 *   node tools/rasgos.mjs <familia> [n=4000] [formato=square]
 *
 * Pinta n semillas (E.seedMix) con la paleta sorteada y los params de
 * producción, agrupa cada rasgo por su valor (la primera palabra) y compara su
 * frecuencia medida con la etiqueta que le pone traits(), usando la escala
 * común (E.rarityOf, _engine.js). Marca con ✗ las que no cuadran. La fila
 * Palette no se mide: su rareza es del motor. Requiere Playwright.
 */
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
let chromium; try { ({ chromium } = await import('playwright')); } catch (e) { ({ chromium } = createRequire(import.meta.url)('playwright')); }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [fam, N = '4000', fmt = 'square'] = process.argv.slice(2);
if (!fam) { console.error('uso: node tools/rasgos.mjs <familia> [n] [formato]'); process.exit(2); }
const pals = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/palettes.json'), 'utf8'));
const b = await chromium.launch(); const p = await b.newPage(); await p.setContent('<body></body>');
await p.addScriptTag({ path: path.join(ROOT, 'sketches/_engine.js') }); await p.addScriptTag({ path: path.join(ROOT, `sketches/${fam}/algo.js`) });
const r = await p.evaluate(([fam, n, fmt, pals]) => {
  const E = HOKS, A = E[fam.toUpperCase()], a = E.normalizePalettes(pals.filter(x => x.active !== false));
  const d = E.fmtDims(fmt, 160), C = {}, L = {}, O = {};
  for (let i = 0; i < n; i++) {
    const c = document.createElement('canvas'); c.width = d.W; c.height = d.H;
    const res = A.render(c.getContext('2d'), d.W, d.H, E.seedMix(i * 7919 + 1), { palettes: a, params: {} });
    const t = A.traits(res); O[t.overall] = (O[t.overall] || 0) + 1;
    for (const x of t.list) { if (x.key === 'Palette') continue; const k = x.key + ' · ' + String(x.val).split(/[ ·]/)[0];
      C[k] = (C[k] || 0) + 1; (L[k] = L[k] || {})[x.rarity] = (L[k][x.rarity] || 0) + 1; }
  }
  return Object.keys(C).sort().map(k => { const f = C[k] / n, should = E.rarityOf(f), said = Object.entries(L[k]).sort((x, y) => y[1] - x[1]).map(([r, v]) => r + (Object.keys(L[k]).length > 1 ? ' ' + Math.round(100 * v / C[k]) + '%' : '')).join(', ');
    const ok = Object.keys(L[k]).length === 1 && L[k][should]; return { k, f: (100 * f).toFixed(1), said, should, ok }; }).concat([{ overall: O, n }]);
}, [fam, +N, fmt, pals]);
await b.close();
const o = r.pop(); let bad = 0;
for (const x of r) { if (!x.ok) bad++; console.log(`${x.ok ? ' ' : '✗'} ${x.k.padEnd(28)} ${String(x.f).padStart(5)} %   dice ${x.said.padEnd(22)} medido: ${x.should}`); }
console.log(`${fam} · ${o.n} semillas · ${fmt} · global: ` + ['common', 'uncommon', 'rare', 'superrare', 'legendary'].map(k => k + ' ' + (100 * (o.overall[k] || 0) / o.n).toFixed(1) + '%').join(' · '));
console.log(`${bad} de ${r.length} valores con etiqueta que no cuadra`);
