/* canto.js — tinta en el canto del papel sin haberlo declarado. Sobre el PÍXEL.
 *
 *   node canto.js <algo.js> [n] [base] [configs]
 *
 * Sustituye a «escapado» de `obra.js`, que mide la geometría ANTES de que el pintado centre y encoja
 * el bloque (`dentro`), y contra la anchura nominal: daba falsos positivos y su control no disparaba
 * (vuelta 137). Aquí se pinta la obra de verdad y se mira el anillo de un píxel del borde del lienzo:
 * si ningún trazo declara que sangra (`geo.sangra`), en ese anillo no puede haber tinta.
 * El fondo es el color más frecuente del anillo del borde (el grano va a cero y el suelo es plano); tinta es lo
 * que se aparta de él más de 40 en algún canal. Se cantan más de 3 píxeles (el antialias de un filo
 * que pasa a medio píxel del canto no cuenta).
 * No mide lo contrario (un trazo que declara sangrar y no llega): eso es contabilidad, no se ve.
 * Control: `mudo` (la hebra deja de declarar el sangrado).
 */
const { recorrer } = require('./_lanza');
const algo = process.argv[2] || './hrrs_test.js';
const N = parseInt(process.argv[3] || '80', 10);
const BASE = parseInt(process.argv[4] || '760', 10);
const ONLY = process.argv[5] || null;

function medir({ seed, fmt, params, base }) {
  const d = HOKS.fmtDims(fmt, base);
  const cv = document.createElement('canvas'); cv.width = d.W; cv.height = d.H;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const res = HOKS.HRRS.render(ctx, d.W, d.H, seed, {
    palettes: HOKS.normalizePalettes(HOKS.DEFAULTS), params: Object.assign({}, params, { grainScale: 0 }) });
  const im = ctx.getImageData(0, 0, d.W, d.H).data, cnt = new Map();
  // el papel es el color que más sale EN EL PROPIO ANILLO del borde, no en todo el lienzo: con un bloque grueso en
  // régimen «media» la tinta cubre más lienzo que el papel y el modo global era la tinta (falso positivo, vuelta 140).
  // Un anillo entero de tinta solo lo da una obra que sangra por los cuatro cantos, y esa lo declara.
  const anillo = []; for (let x = 0; x < d.W; x++) anillo.push([x, 0], [x, d.H - 1]); for (let y = 1; y < d.H - 1; y++) anillo.push([0, y], [d.W - 1, y]);
  for (const [x, y] of anillo) { const i = (y * d.W + x) * 4, k = (im[i] << 16) | (im[i + 1] << 8) | im[i + 2]; cnt.set(k, (cnt.get(k) || 0) + 1); }
  let bg = 0, mx = -1; for (const [k, v] of cnt) if (v > mx) { mx = v; bg = k; }
  const br = bg >> 16, bgG = (bg >> 8) & 255, bb = bg & 255;
  const tinta = (x, y) => { const i = (y * d.W + x) * 4; return Math.abs(im[i] - br) > 40 || Math.abs(im[i + 1] - bgG) > 40 || Math.abs(im[i + 2] - bb) > 40; };
  let borde = 0; for (let x = 0; x < d.W; x++) { if (tinta(x, 0)) borde++; if (tinta(x, d.H - 1)) borde++; }
  for (let y = 1; y < d.H - 1; y++) { if (tinta(0, y)) borde++; if (tinta(d.W - 1, y)) borde++; }
  // (con el fondo en degradado no hay «color de fondo» que restar: esas obras no se miden)
  if (res.bg === 'gradient' || params.bg === 'gradient') return { seed, tipo: res.tipo, borde: 0, declara: true, salta: true };
  const declara = (res.geo.sangra || []).some(Boolean);
  return { seed, tipo: res.tipo, borde, declara };
}
(async () => {
  const rs = await recorrer(algo, N, BASE, ONLY, medir), ok = rs.filter(r => r && !r.err), mal = ok.filter(r => !r.declara && r.borde > 3);
  console.log(`canto · ${algo} · ${ok.length} obras (${rs.length - ok.length} errores) · declaran sangrado ${ok.filter(r => r.declara && !r.salta).length} · sin medir (fondo en degradado) ${ok.filter(r => r.salta).length}`);
  console.log(`  OBRAS CON TINTA EN EL CANTO SIN DECLARARLO: ${mal.length} de ${ok.length}`);
  const por = {}; for (const r of mal) por[r.tipo] = (por[r.tipo] || 0) + 1;
  if (mal.length) console.log('    ' + Object.entries(por).map(([k, v]) => k + ' ' + v).join('  ') + '\n    ' + mal.slice(0, 10).map(r => `${r.tipo}/${r.cfg || ''}#${r.seed}:${r.borde}px`).join(' '));
})();
