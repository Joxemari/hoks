/* paralelo.js — la regla del autor, punto a punto (7 de diciembre).
 *
 *   node paralelo.js <algo.js> [n] [base] [configs]
 *
 * «Un trazo no es más que un conjunto de puntos unidos; algunos de sus puntos están paralelizados con los de otro
 * trazo, y entonces la distancia es común. Luego alguno se separa y ya es libre.» Así que se mira cada punto del eje
 * (cada W/4, sin la media banda de cada cabo): el blanco entre su sección de tinta y la tinta ajena más próxima (las
 * bandas como secciones de cabo plano, así que un cabo de frente cuenta bien). Cada punto cae en una de tres:
 *   - A PELO: 0,8–1,35 g. Está paralelizado y a la distancia común;
 *   - LIBRE: 1 banda o más de blanco. Se ha separado;
 *   - ENTRE MEDIAS: ni lo uno ni lo otro. Es lo que el autor ve mal: dos cuerpos que van juntos con un hueco que cambia.
 *   (y por debajo de 0,8 g, roce.)
 * La cifra que importa: de los puntos que NO son libres, qué parte está a pelo. Control: `mktest.py aire`.
 */
const { recorrer } = require('./_lanza');
const algo = process.argv[2] || './hrrs_test.js', N = parseInt(process.argv[3] || '30', 10), BASE = parseInt(process.argv[4] || '760', 10), ONLY = process.argv[5] || null;
function medir({ seed, fmt, params, base }) {
  const d = HOKS.fmtDims(fmt, base); const cv = document.createElement('canvas'); cv.width = 8; cv.height = 8;
  const res = HOKS.HRRS.render(cv.getContext('2d'), d.W, d.H, seed, { palettes: HOKS.normalizePalettes(HOKS.DEFAULTS), params: Object.assign({}, params, { grainScale: 0 }) });
  const geo = res.geo, W = geo.W, g = geo.g, T = geo.cintas, An = (geo.anchos || []).map(a => a || W), Pf = (geo.gubia || []).map(x => x && x.perfil ? x.perfil : null);
  // (el perfil de anchura de `corte`, vuelta 147: la anchura cambia a lo largo del trazo)
  const wEn = (j, u) => { const w = An[j] || W, P = Pf[j]; if (!P) return w; let i = 0; while (i + 2 < P.length && P[i + 1][0] <= u) i++; const a = P[i], b = P[i + 1] || a, t = Math.max(0, Math.min(1, (u - a[0]) / ((b[0] - a[0]) || 1e-9))); return w * (a[1] + (b[1] - a[1]) * t); };
  const psd = (px, py, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1e-12, t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / l2)); return Math.hypot(a.x + dx * t - px, a.y + dy * t - py); };
  let pelo = 0, entre = 0, libre = 0, roce = 0, cabos = 0; const H = new Array(12).fill(0), quien = {};
  // la tinta de cada banda = sus secciones (segmento perpendicular al eje, de su anchura, cada W/4): cabos planos
  const cruzan = (a, b, c, e) => { const o = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)); return o(a, b, c) * o(a, b, e) < 0 && o(c, e, a) * o(c, e, b) < 0; };
  const ss = (a, b, c, e) => cruzan(a, b, c, e) ? 0 : Math.min(psd(a.x, a.y, c, e), psd(b.x, b.y, c, e), psd(c.x, c.y, a, b), psd(e.x, e.y, a, b));
  const secc = (pl, j, paso, sin) => { const out = []; let L = 0; const acc = [0]; for (let k = 1; k < pl.length; k++) { L += Math.hypot(pl[k].x - pl[k - 1].x, pl[k].y - pl[k - 1].y); acc.push(L); }
    for (let s = sin; s <= L - sin + 1e-9; s += paso) { let k = 1; while (k < acc.length - 1 && acc[k] < s) k++; const a = pl[k - 1], b = pl[k], l = (acc[k] - acc[k - 1]) || 1e-9, t = (s - acc[k - 1]) / l, q = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l, w = wEn(j, L ? s / L : 0);
      const sc = [{ x: q.x - nx * w / 2, y: q.y - ny * w / 2 }, { x: q.x + nx * w / 2, y: q.y + ny * w / 2 }, q]; sc.cabo = s < W / 2 || s > L - W / 2; out.push(sc); }
    // y el INGLETE de cada esquina: el pintor rellena la cuña de fuera (tope miter); sin ella, junto a cada quiebro la tinta
    // ajena parecía más lejos de lo que está y el haz entero daba «entre medias»
    if (sin === 0) for (let k = 1; k + 1 < pl.length; k++) { const a = pl[k - 1], v = pl[k], c = pl[k + 1], l1 = Math.hypot(v.x - a.x, v.y - a.y) || 1e-9, l2 = Math.hypot(c.x - v.x, c.y - v.y) || 1e-9;
      const n1 = { x: -(v.y - a.y) / l1, y: (v.x - a.x) / l1 }, n2 = { x: -(c.y - v.y) / l2, y: (c.x - v.x) / l2 }, mx = n1.x + n2.x, my = n1.y + n2.y, ml = Math.hypot(mx, my) || 1e-9, cosh = Math.max(0.35, (mx * n1.x + my * n1.y) / ml), h = wEn(j, (acc[k] || 0) / (L || 1)) / 2 / cosh;
      out.push([{ x: v.x - mx / ml * h, y: v.y - my / ml * h }, { x: v.x + mx / ml * h, y: v.y + my / ml * h }, v]); }
    return out; };
  const SE = T.map((t, j) => secc(t, j, W / 8, 0));
  // cada punto toma lo más cercano de su VECINDAD (media banda antes y después): junto a un quiebro, la sección perpendicular
  // del punto no es la parte de su banda más cercana a la vecina —lo es la tinta de la esquina— y daba aire donde no lo hay
  for (let i = 0; i < T.length; i++) { const SA = secc(T[i], i, W / 4, W / 2);
    const bs = SA.map(A => { let best = Infinity, bj = -1, cb = false; for (let j = 0; j < T.length; j++) { if (j === i) continue; for (const B of SE[j]) { if (Math.hypot(A[2].x - B[2].x, A[2].y - B[2].y) > 2.5 * W) continue; const v = ss(A[0], A[1], B[0], B[1]); if (v < best) { best = v; bj = j; cb = !!B.cabo; } } } return [best, bj, cb]; });
    for (let n = 0; n < SA.length; n++) { let [best, bj, cb] = bs[n]; for (let m = Math.max(0, n - 2); m <= Math.min(SA.length - 1, n + 2); m++) if (bs[m][0] < best) [best, bj, cb] = bs[m];
      // (lo más cercano es el CABO del otro: es un contacto —el otro muere aquí—, no dos cuerpos que van juntos; no cuenta)
      if (cb && best / g > 1.35) { cabos++; continue; }
      if (best / g > 1.35 && best < W) { const kq = (T[i].length === 2 ? 'recto' : 'quebrado') + i + '→' + bj; quien[kq] = (quien[kq] || 0) + 1; }
      const v = best / g; if (best < W) H[Math.min(11, Math.max(0, Math.floor(v / 0.5)))]++; if (v < 0.8) roce++; else if (v <= 1.35) pelo++; else if (best >= W) libre++; else entre++; } }
  return { seed, pelo, entre, libre, roce, cabos, H, Wg: W / g, quien };
}
(async () => {
  const rs = await recorrer(algo, N, BASE, ONLY, medir), ok = rs.filter(r => r && !r.err), S = k => ok.reduce((a, r) => a + r[k], 0);
  const p = S('pelo'), e = S('entre'), l = S('libre'), r = S('roce'), junto = p + e + r;
  console.log(`paralelo · ${algo} · ${ok.length} obras (${rs.length - ok.length} errores) · puntos de eje: ${p + e + l + r}`);
  console.log(`  a pelo ${p} · ENTRE MEDIAS ${e} · roce ${r} · libres ${l}`);
  console.log(`  DE LOS PUNTOS QUE VAN JUNTO A OTRO, A PELO: ${(100 * p / Math.max(1, junto)).toFixed(1)} %   (entre medias ${(100 * e / Math.max(1, junto)).toFixed(1)} %)`);
  const HH = new Array(12).fill(0); for (const x of ok) x.H.forEach((v, i) => HH[i] += v); console.log('  blanco de los puntos juntos, por medios g (0–0,5, 0,5–1, …): ' + HH.join(' ') + `   · W/g medio ${(ok.reduce((a, x) => a + x.Wg, 0) / ok.length).toFixed(1)}`);
  if (process.env.QUIEN) { const Q = {}; for (const x of ok) for (const [k, v] of Object.entries(x.quien)) Q[k] = (Q[k] || 0) + v; console.log('  entre medias, por trazo→vecino: ' + Object.entries(Q).sort((a, b) => b[1] - a[1]).filter(([k], n) => k[0] === 'v' || n < 14).map(([k, v]) => k + ':' + v).join(' ')); }
  console.log(`  obras con más de un 10 % entre medias: ${ok.filter(x => x.entre > 0.1 * (x.pelo + x.entre + x.roce)).length} de ${ok.length}`);
})();
