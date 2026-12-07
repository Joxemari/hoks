/* auto.js — un trazo que se pisa A SÍ MISMO.
 *
 *   node auto.js <algo.js> [n] [base] [configs]
 *
 * `solape.js` compara trazos de dos en dos y no mira dentro de uno: una banda que da la vuelta
 * sobre sí misma y vuelve pegada deja un borrón de tinta y la batería no lo veía (vuelta 132,
 * visto en una hoja de `lazos`). Aquí se recorre el eje de cada trazo y se mira, punto a punto,
 * si queda a menos de 0,95 anchuras de otro tramo del MISMO trazo que esté a más de 2,2 anchuras
 * de recorrido. Un cabo que muere a un pelo contra su propio costado (el cierre del lazo) da
 * una racha de menos de media anchura y no cuenta; se canta la racha de más de 1,7 (el cierre en T de un lazo da hasta 1,5 sobre el lado que recibe el cabo).
 * Mide el eje con la anchura nominal: un trazo adelgazado (`anchoVar`) se pisa algo menos de lo
 * que dice. SIN CONTROL todavía: léase como cuenta, no como garantía.
 */
const { recorrer } = require('./_lanza');
const algo = process.argv[2] || './hrrs_test.js';
const N = parseInt(process.argv[3] || '80', 10);
const BASE = parseInt(process.argv[4] || '760', 10);
const ONLY = process.argv[5] || null;

function medir({ seed, fmt, params, base }) {
  const d = HOKS.fmtDims(fmt, base);
  const cv = document.createElement('canvas'); cv.width = 8; cv.height = 8;
  const res = HOKS.HRRS.render(cv.getContext('2d'), d.W, d.H, seed, {
    palettes: HOKS.normalizePalettes(HOKS.DEFAULTS), params: Object.assign({}, params, { grainScale: 0 }) });
  const g = res.geo, W = g.W; let peor = 0;
  for (const pts of g.cintas) {
    const ac = [0]; for (let i = 1; i < pts.length; i++) ac.push(ac[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const paso = W / 8; let racha = 0;
    for (let i = 0; i + 1 < pts.length; i++) { const L = ac[i + 1] - ac[i], n = Math.max(1, Math.ceil(L / paso));
      for (let m = 0; m < n; m++) { const u = m / n, px = pts[i].x + (pts[i + 1].x - pts[i].x) * u, py = pts[i].y + (pts[i + 1].y - pts[i].y) * u, s = ac[i] + L * u; let pisa = false;
        for (let k = 0; k + 1 < pts.length && !pisa; k++) { const dx = pts[k + 1].x - pts[k].x, dy = pts[k + 1].y - pts[k].y, l2 = dx * dx + dy * dy || 1e-12, t = Math.max(0, Math.min(1, ((px - pts[k].x) * dx + (py - pts[k].y) * dy) / l2));
          if (Math.abs(ac[k] + Math.sqrt(l2) * t - s) < 2.2 * W) continue; if (Math.hypot(pts[k].x + dx * t - px, pts[k].y + dy * t - py) < 0.95 * W) pisa = true; }
        if (pisa) { racha += L / n; if (racha > peor) peor = racha; } else racha = 0; } } }
  return { seed, tipo: res.tipo, peor: peor / W };
}
(async () => {
  const rs = await recorrer(algo, N, BASE, ONLY, medir), ok = rs.filter(r => r && !r.err), mal = ok.filter(r => r.peor > 1.7);
  console.log(`auto · ${algo} · ${ok.length} obras (${rs.length - ok.length} errores)`);
  console.log(`  OBRAS CON UN TRAZO QUE SE PISA A SI MISMO (racha > 1,7 W): ${mal.length} de ${ok.length}`);
  const por = {}; for (const r of ok) { por[r.cfg || r.tipo] = por[r.cfg || r.tipo] || [0, 0]; por[r.cfg || r.tipo][1]++; if (r.peor > 1.7) por[r.cfg || r.tipo][0]++; }
  for (const k of Object.keys(por)) if (por[k][0]) console.log(`    ${k.padEnd(12)} ${por[k][0]}/${por[k][1]}`);
  console.log('  ' + mal.slice(0, 12).map(r => `${r.tipo}#${r.seed}:${r.peor.toFixed(1)}`).join(' '));
})();
