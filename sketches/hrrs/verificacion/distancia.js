/* distancia.js — UNA distancia entre trazos en cada obra (lo pidió el autor, 7 de diciembre).
 *
 *   node distancia.js <algo.js> [n] [base] [configs]
 *
 * En la obra de referencia, dos trazos que se relacionan (corren juntos, o uno muere contra el
 * costado de otro) quedan siempre a la MISMA distancia: el pelo. Que alguno se quede corto y
 * deje más aire es la excepción. Aquí, sobre la geometría: para cada par de trazos, el blanco
 * visible en su punto más próximo, medido entre las secciones de tinta de las dos bandas (cada banda es
 * su eje barrido por un segmento perpendicular de su anchura: cabos planos). Un par «se relaciona» si ese blanco es menor de 4 g. Se cuenta:
 *   - a pelo: blanco entre 0,8 g y 1,35 g;
 *   - AIRE DE MÁS: entre 1,35 g y 0,85 W — dos trazos que se acercan sin llegar a quedar a pelo.
 *   - TRAZOS SUELTOS: los que no tienen ningún otro a un pelo. El autor: «pocas veces hay trazos que al menos no se
 *     relacionen con algún otro trazo».
 * Control: `mktest.py aire` (la segunda hebra del haz de `gesto` se aparta un 30 % más).
 * Mide el eje sin la comba del pintado; la comba es lenta y no cambia distancias de un pelo.
 */
const { recorrer } = require('./_lanza');
const algo = process.argv[2] || './hrrs_test.js';
const N = parseInt(process.argv[3] || '60', 10);
const BASE = parseInt(process.argv[4] || '760', 10);
const ONLY = process.argv[5] || null;

function medir({ seed, fmt, params, base }) {
  const d = HOKS.fmtDims(fmt, base);
  const cv = document.createElement('canvas'); cv.width = 8; cv.height = 8;
  const res = HOKS.HRRS.render(cv.getContext('2d'), d.W, d.H, seed, {
    palettes: HOKS.normalizePalettes(HOKS.DEFAULTS), params: Object.assign({}, params, { grainScale: 0 }) });
  const geo = res.geo, W = geo.W, g = geo.g, T = geo.cintas, An = (geo.anchos || []).map(a => a || W);
  const segD = (px, py, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1e-12, t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / l2)); return Math.hypot(a.x + dx * t - px, a.y + dy * t - py); };
  const cruzan = (a, b, c, e) => { const o = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)); return o(a, b, c) * o(a, b, e) < 0 && o(c, e, a) * o(c, e, b) < 0; };
  const ss = (a, b, c, e) => cruzan(a, b, c, e) ? 0 : Math.min(segD(a.x, a.y, c, e), segD(b.x, b.y, c, e), segD(c.x, c.y, a, b), segD(e.x, e.y, a, b));
  // la tinta de una banda de cabos planos = sus secciones: un segmento perpendicular al eje, de su anchura, cada W/4 de eje
  const secciones = (pl, w) => { const out = []; for (let k = 0; k + 1 < pl.length; k++) { const a = pl[k], b = pl[k + 1], l = Math.hypot(b.x - a.x, b.y - a.y) || 1e-12, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l, n = Math.max(1, Math.ceil(l / (W / 4)));
      for (let m = 0; m <= n; m++) { const q = { x: a.x + (b.x - a.x) * m / n, y: a.y + (b.y - a.y) * m / n }; out.push([{ x: q.x - nx * w / 2, y: q.y - ny * w / 2 }, { x: q.x + nx * w / 2, y: q.y + ny * w / 2 }, q]); } } return out; };
  const SE = T.map((t, i) => secciones(t, An[i] || W)), par = new Map();
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { let best = Infinity;
    for (const A of SE[i]) for (const B of SE[j]) { if (Math.hypot(A[2].x - B[2].x, A[2].y - B[2].y) > 2 * W + 4 * g) continue; const d = ss(A[0], A[1], B[0], B[1]); if (d < best) best = d; }
    par.set(i + ',' + j, best / g); }
  const gs = [...par.values()].filter(v => v * g < W * 0.85);   // se relacionan: menos de 0,85 bandas de blanco (el vecino del vecino queda a una banda y dos g)
  const r1 = p => ({ x: +(p.x / W).toFixed(1), y: +(p.y / W).toFixed(1) });
  const diag = [...par.entries()].filter(([k, v]) => (v > 1.35 || v < 0.8) && v * g < W * 0.85).map(([k, v]) => { const [i, j] = k.split(',').map(Number);
    return `${k} blanco ${v.toFixed(2)} g · [${T[i].map(p => JSON.stringify(r1(p))).join(" ")}] · [${T[j].map(p => JSON.stringify(r1(p))).join(" ")}] ·· ${k} blanco ${v.toFixed(2)} g · ${i}: ${T[i].length}v w${(An[i] / W).toFixed(2)} ${JSON.stringify(r1(T[i][0]))}→${JSON.stringify(r1(T[i][T[i].length - 1]))} · ${j}: ${T[j].length}v w${(An[j] / W).toFixed(2)} ${JSON.stringify(r1(T[j][0]))}→${JSON.stringify(r1(T[j][T[j].length - 1]))}`; }) ;
    // TRAZO SUELTO: el que no se relaciona con ninguno (ningún otro a menos de 1,35 g de blanco). En la referencia es raro.
  const conPar = new Set(); for (const [k, v] of par) if (v <= 1.35) { const [i, j] = k.split(',').map(Number); conPar.add(i); conPar.add(j); }
  const sueltos = T.length - conPar.size;
  return { seed, tipo: res.tipo, gs, diag, Wg: W / g, nT: T.length, sueltos };
}
(async () => {
  const rs = await recorrer(algo, N, BASE, ONLY, medir), ok = rs.filter(r => r && !r.err);
  const all = [].concat(...ok.map(r => r.gs)), aPelo = all.filter(v => v >= 0.8 && v <= 1.35).length, aire = all.filter(v => v > 1.35).length, cruce = all.filter(v => v < 0.8).length;
  const obrasAire = ok.filter(r => r.gs.some(v => v > 1.35)).length;
  console.log(`distancia · ${algo} · ${ok.length} obras (${rs.length - ok.length} errores) · ${all.length} pares que se relacionan`);
  console.log(`  a pelo (0,8–1,35 g): ${aPelo}   AIRE DE MAS (1,35 g – 0,85 W): ${aire}   por debajo de 0,8 g (cruce o roce): ${cruce}`);
  const nS = ok.reduce((a, r) => a + r.sueltos, 0), nTt = ok.reduce((a, r) => a + r.nT, 0);
  console.log(`  TRAZOS SUELTOS (sin ningún otro a un pelo): ${nS} de ${nTt} · obras con alguno: ${ok.filter(r => r.sueltos).length} de ${ok.length}`);
  console.log(`  trazos por obra (media): ${(ok.reduce((a, r) => a + r.nT, 0) / ok.length).toFixed(2)}`);
  console.log(`  OBRAS CON AL MENOS UN PAR CON AIRE DE MAS: ${obrasAire} de ${ok.length}`);
  if (process.env.DUMP) for (const r of ok.filter(r => r.diag.length).slice(0, +process.env.DUMP)) { console.log(`seed ${r.seed} W/g ${r.Wg.toFixed(1)}`); for (const l of r.diag) console.log('   ' + l); }
  const h = [0, 0, 0, 0, 0, 0]; for (const v of all) h[Math.min(5, Math.floor(v / 0.75))]++; console.log('  histograma (×0,75 g; el último, 3,75 g o más): ' + h.join(' '));
})();
