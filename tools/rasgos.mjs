/* rasgos — ¿cada etiqueta de rareza dice lo que sale de verdad?
 *
 *   node tools/rasgos.mjs <familia> [n=4000] [formato]          audita
 *   node tools/rasgos.mjs <familia> [n] [formato] --tabla       mide y escribe FREQ
 *
 * Pinta n semillas (E.seedMix) con la paleta sorteada y los params de
 * producción. Cada rasgo se agrupa por su `bucket` (el valor con el que la
 * familia busca su frecuencia, ver E.measured en _engine.js) o, si no lo trae,
 * por la primera palabra de su valor; los rasgos descriptivos (sin rareza) no
 * se miden. Compara la frecuencia con la etiqueta usando la escala común
 * (E.rarityOf) y marca con ✗ las que no cuadran. La fila Palette no se mide: su
 * rareza es del motor.
 *
 * Sin formato mide los de works.json de la familia. Con --tabla reescribe la
 * tabla FREQ del algo.js entre sus marcadores /*FREQ*\/ … /*FREQ*\/, un formato
 * por línea, con un decimal (dos por debajo del 1 %). Requiere Playwright.
 */
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
let chromium; try { ({ chromium } = await import('playwright')); } catch (e) { ({ chromium } = createRequire(import.meta.url)('playwright')); }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), TABLA = args.includes('--tabla');
const [fam, N = '4000', fmtArg] = args.filter(a => !a.startsWith('--'));
if (!fam) { console.error('uso: node tools/rasgos.mjs <familia> [n] [formato] [--tabla]'); process.exit(2); }
const pals = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/palettes.json'), 'utf8'));
const works = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/works.json'), 'utf8'));
const w = works.find(x => x.slug === fam);
const fmts = fmtArg ? [fmtArg] : (w && w.formats && w.formats.length ? w.formats : ['square']);
const ALGO = path.join(ROOT, `sketches/${fam}/algo.js`);

const b = await chromium.launch(); const p = await b.newPage(); await p.setContent('<body></body>');
await p.addScriptTag({ path: path.join(ROOT, 'sketches/_engine.js') }); await p.addScriptTag({ path: ALGO });
const out = {}; let bad = 0, total = 0;
for (const fmt of fmts) {
  const r = await p.evaluate(([fam, n, fmt, pals]) => {
    const E = HOKS, A = E[fam.toUpperCase()], a = E.normalizePalettes(pals.filter(x => x.active !== false));
    const d = E.fmtDims(fmt, 160), C = {}, L = {}, O = {};
    for (let i = 0; i < n; i++) {
      const c = document.createElement('canvas'); c.width = d.W; c.height = d.H;
      const res = A.render(c.getContext('2d'), d.W, d.H, E.seedMix(i * 7919 + 1), { palettes: a, params: {} });
      const t = A.traits(res); O[t.overall] = (O[t.overall] || 0) + 1;
      for (const x of t.list) {
        if (x.key === 'Palette' || !x.rarity) continue;
        const v = x.bucket != null ? String(x.bucket) : String(x.val).split(/[ ·]/)[0];
        const k = x.key + '\u0000' + v;
        C[k] = (C[k] || 0) + 1; (L[k] = L[k] || {})[x.rarity] = (L[k][x.rarity] || 0) + 1;
      }
    }
    const rows = Object.keys(C).sort().map(k => { const f = C[k] / n, should = E.rarityOf(f);
      const said = Object.entries(L[k]).sort((x, y) => y[1] - x[1]).map(([r, v]) => r + (Object.keys(L[k]).length > 1 ? ' ' + Math.round(100 * v / C[k]) + '%' : '')).join(', ');
      const [key, val] = k.split('\u0000');
      return { key, val, f: 100 * f, said, should, ok: Object.keys(L[k]).length === 1 && !!L[k][should] }; });
    return { rows, O, n };
  }, [fam, +N, fmt, pals]);
  console.log(`\n${fam} · ${fmt} · ${r.n} semillas`);
  const T = {};
  for (const x of r.rows) {
    total++; if (!x.ok) bad++;
    const pct = x.f >= 1 ? Math.round(x.f * 10) / 10 : Math.round(x.f * 100) / 100;
    (T[x.key] = T[x.key] || {})[x.val] = pct;
    console.log(`${x.ok ? ' ' : '✗'} ${(x.key + ' · ' + x.val).padEnd(30)} ${x.f.toFixed(2).padStart(6)} %   dice ${x.said.padEnd(22)} medido: ${x.should}`);
  }
  console.log('global: ' + ['common', 'uncommon', 'rare', 'superrare', 'legendary'].map(k => k + ' ' + (100 * (r.O[k] || 0) / r.n).toFixed(1) + '%').join(' · '));
  // Dentro de cada rasgo, de más a menos frecuente: así se lee la tabla.
  for (const k in T) T[k] = Object.fromEntries(Object.entries(T[k]).sort((x, y) => y[1] - x[1]));
  out[fmt] = T;
}
await b.close();
console.log(`\n${bad} de ${total} valores con etiqueta que no cuadra`);

if (TABLA) {
  const src = fs.readFileSync(ALGO, 'utf8'), M = '/*FREQ*/';
  const i = src.indexOf(M), j = src.indexOf(M, i + M.length);
  if (i < 0 || j < 0) { console.error(`sin marcadores ${M} en ${ALGO}`); process.exit(1); }
  const body = '{  // ' + N + ' semillas por formato, paleta sorteada, params de producción\n' +
    Object.entries(out).map(([f, T]) => '    ' + f + ': ' + JSON.stringify(T) + ',').join('\n') + '\n  }';
  fs.writeFileSync(ALGO, src.slice(0, i + M.length) + body + src.slice(j));
  console.log(`FREQ escrita en ${path.relative(ROOT, ALGO)} (${Object.keys(out).join(', ')})`);
}
