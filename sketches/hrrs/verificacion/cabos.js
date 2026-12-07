/* cabos.js — cuántos cabos mueren contra otro trazo (blanco < 0,5 W o 1,5 pelos desde la punta) y cuántos quedan libres (> 1,5 W). Sobre la
 * geometría exacta. Original del nudo de lazos, medido igual sobre sus 8 ejes: 9 de 16 mueren (56 %), 2 casi, 5 libres. */
const { recorrer } = require('./_lanza');
const algo = process.argv[2] || './hrrs_test.js', N = parseInt(process.argv[3] || '30', 10), BASE = parseInt(process.argv[4] || '760', 10), ONLY = process.argv[5] || null;
function medir({ seed, fmt, params, base }) {
  const d = HOKS.fmtDims(fmt, base); const cv = document.createElement('canvas'); cv.width = 8; cv.height = 8;
  const res = HOKS.HRRS.render(cv.getContext('2d'), d.W, d.H, seed, { palettes: HOKS.normalizePalettes(HOKS.DEFAULTS), params: Object.assign({}, params, { grainScale: 0 }) });
  const geo = res.geo, W = geo.W, g = geo.g, T = geo.cintas, An = (geo.anchos || []).map(a => a || W);
  const psd = (px, py, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1e-12, t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / l2)); return Math.hypot(a.x + dx * t - px, a.y + dy * t - py); };
  let muere = 0, casi = 0, libre = 0;
  T.forEach((pl, i) => { for (const [e, a] of [[pl[0], pl[1]], [pl[pl.length - 1], pl[pl.length - 2]]]) { let dm = Infinity;
      T.forEach((q, j) => { if (j === i) return; for (let k = 0; k + 1 < q.length; k++) dm = Math.min(dm, psd(e.x, e.y, q[k], q[k + 1]) - (An[j] || W) / 2); });
      const v = dm / W; if (dm < Math.max(0.5 * W, 1.5 * g)) muere++; else if (v < 1.5) casi++; else libre++;   /* (muere: a menos de 0,5 W o de pelo y medio, lo que sea mayor) */ } });
  return { seed, muere, casi, libre, n: T.length };
}
(async () => { const rs = await recorrer(algo, N, BASE, ONLY, medir), ok = rs.filter(r => r && !r.err), S = k => ok.reduce((a, r) => a + r[k], 0), tot = S('muere') + S('casi') + S('libre');
  console.log(`cabos · ${ok.length} obras · ${tot} cabos: mueren contra otro ${S('muere')} (${(100 * S('muere') / tot).toFixed(0)} %) · casi ${S('casi')} · libres ${S('libre')} (${(100 * S('libre') / tot).toFixed(0)} %)   [original: 56 % · 12 % · 31 %]`); })();
