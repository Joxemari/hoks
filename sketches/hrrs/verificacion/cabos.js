/* cabos.js — cuántos cabos mueren contra otro trazo (blanco < 1,5 pelos desde el corte del cabo: centro o esquinas) y cuántos quedan libres (> 1,5 W). Sobre la
 * geometría exacta. Original del nudo de lazos, medido igual (desde el corte) sobre sus 8 ejes: 9 de 16 mueren (56 %), 4 casi (25 %), 3 libres (19 %). */
const { recorrer } = require('./_lanza');
const algo = process.argv[2] || './hrrs_test.js', N = parseInt(process.argv[3] || '30', 10), BASE = parseInt(process.argv[4] || '760', 10), ONLY = process.argv[5] || null;
function medir({ seed, fmt, params, base }) {
  const d = HOKS.fmtDims(fmt, base); const cv = document.createElement('canvas'); cv.width = 8; cv.height = 8;
  const res = HOKS.HRRS.render(cv.getContext('2d'), d.W, d.H, seed, { palettes: HOKS.normalizePalettes(HOKS.DEFAULTS), params: Object.assign({}, params, { grainScale: 0 }) });
  const geo = res.geo, W = geo.W, g = geo.g, T = geo.cintas, An = (geo.anchos || []).map(a => a || W);
  const psd = (px, py, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1e-12, t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / l2)); return Math.hypot(a.x + dx * t - px, a.y + dy * t - py); };
  let muere = 0, casi = 0, libre = 0, costado = 0; const angs = [];
  T.forEach((pl, i) => { for (const [e, a] of [[pl[0], pl[1]], [pl[pl.length - 1], pl[pl.length - 2]]]) { let dm = Infinity;
      // (desde el CORTE entero del cabo —el centro y las dos esquinas—: el que llega sesgado toca con la esquina, y medir desde el centro
      //  lo contaba como «casi» aunque muriera a un pelo)
      const ux0 = e.x - a.x, uy0 = e.y - a.y, ul = Math.hypot(ux0, uy0) || 1e-9, nx = -uy0 / ul, ny = ux0 / ul, wi = (An[i] || W) / 2, puntos = [e, { x: e.x + nx * wi, y: e.y + ny * wi }, { x: e.x - nx * wi, y: e.y - ny * wi }];
      let near = null; T.forEach((q, j) => { if (j === i) return; for (let k = 0; k + 1 < q.length; k++) for (const pq of puntos) { const v = psd(pq.x, pq.y, q[k], q[k + 1]) - (An[j] || W) / 2; if (v < dm) { dm = v; near = [q[k], q[k + 1]]; } } });
      const v = dm / W; const angN = near ? Math.acos(Math.abs((e.x - a.x) * (near[1].x - near[0].x) + (e.y - a.y) * (near[1].y - near[0].y)) / ((Math.hypot(e.x - a.x, e.y - a.y) * Math.hypot(near[1].x - near[0].x, near[1].y - near[0].y)) || 1e-9)) * 180 / Math.PI : 90;
      if (dm < 1.5 * g) { muere++; if (angN < 20) { costado++; (globalThis.__cI = globalThis.__cI || []).push(i + '/' + T.length + (pl.length <= 3 ? 'c' : '')); } } else if (v < 1.5) { casi++; if (near) { const ux = e.x - a.x, uy = e.y - a.y, vx = near[1].x - near[0].x, vy = near[1].y - near[0].y; angs.push(Math.abs(Math.acos(Math.abs(ux * vx + uy * vy) / ((Math.hypot(ux, uy) * Math.hypot(vx, vy)) || 1e-9))) * 180 / Math.PI); } } else libre++;   /* (muere: su corte, a menos de pelo y medio de la tinta del otro) */ } });
  return { seed, muere, casi, libre, n: T.length, angs, costado, cI: globalThis.__cI || [] };
}
(async () => { const rs = await recorrer(algo, N, BASE, ONLY, medir), ok = rs.filter(r => r && !r.err), S = k => ok.reduce((a, r) => a + r[k], 0), tot = S('muere') + S('casi') + S('libre');
  const A = ok.flatMap(r => r.angs); if (A.length) console.log(`  de los «casi», ángulo entre el cabo y el trazo vecino: <20° (corre en paralelo) ${A.filter(x => x < 20).length} · 20–60° ${A.filter(x => x >= 20 && x < 60).length} · >60° (le da de frente) ${A.filter(x => x >= 60).length}`);
  console.log('  costado, trazo/de: ' + ok.flatMap(r => r.cI).slice(0, 40).join(' '));
  console.log(`  de los que «mueren», acaban de COSTADO junto a otro (a menos de 20°, es decir, aún en paralelo): ${S('costado')}`);
  console.log(`cabos · ${ok.length} obras · ${tot} cabos: mueren contra otro ${S('muere')} (${(100 * S('muere') / tot).toFixed(0)} %) · casi ${S('casi')} · libres ${S('libre')} (${(100 * S('libre') / tot).toFixed(0)} %)   [original, medido igual: 56 % · 25 % · 19 %]`); })();
