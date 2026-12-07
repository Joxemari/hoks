// Análisis sin navegador: un contexto falso apunta lo que el algoritmo dibuja.
const fs = require('fs'), path = require('path');
const repo = process.argv[2];
require(path.join(repo, 'sketches/_engine.js')); require(path.join(repo, 'sketches/dtkrt/algo.js'));
const E = globalThis.HOKS;
const pals = E.normalizePalettes(JSON.parse(fs.readFileSync(path.join(repo, 'data/palettes.json'), 'utf8')).filter(p => p.active !== false));
function fake(W, H) {
  const log = { rects: [], arcs: [], grad: false, tx: 0, ty: 0, fill: null };
  return { log,
    set fillStyle(v) { log.fill = v; }, get fillStyle() { return log.fill; },
    fillRect(x, y, w, h) { log.rects.push([x + log.tx, y + log.ty, w, h, log.fill]); },
    save() {}, restore() { log.tx = log.ty = 0; }, translate(x, y) { log.tx = x; log.ty = y; },
    beginPath() {}, fill() {}, arc(x, y, r) { log.arcs.push([x + log.tx, y + log.ty, r]); },
    createImageData(w, h) { log.grad = true; return { data: new Uint8ClampedArray(4) }; },   // mesh: no hace falta el píxel
    putImageData() {}, getImageData(x, y, w, h) { return { data: new Uint8ClampedArray(0) }; },
  };
}
// grano y mesh no se ejecutan de verdad: se anulan para ir rápido (no tocan el azar de la composición)
const realGrain = E.grain, realMesh = E.drawMeshGradient;
function run(seed, opts, W = 600, H = 600) {
  const ctx = fake(W, H); let corners = null;
  E.grain = () => {}; E.drawMeshGradient = (c, w, h, colors, rng) => { const n = colors.length; corners = [0, 0, 0, 0].map(() => colors[rng.int(0, n - 1)]); return corners; };
  const r = E.DTKRT.render(ctx, W, H, seed, opts);
  E.grain = realGrain; E.drawMeshGradient = realMesh;
  return { r, log: ctx.log, corners, W, H };
}
const hex = c => c.startsWith('#') ? c : '#' + c.slice(4, -1).split(',').map(v => (+v).toString(16).padStart(2, '0')).join('');
function measure(seed, opts) {
  const { r, log, corners, W, H } = run(seed, opts);
  const R = r.roles, block = hex(R.block), tot = r.cols * r.rows;
  const all = new Set([...r.region, ...r.twin, ...r.accent]);
  const pitch = log.arcs.length ? log.arcs[0][2] * 2 * 1.1 : 0;
  const ox = (W - r.cols * pitch) / 2, oy = (H - r.rows * pitch) / 2;
  const o = { seed, n: r.n, tot, drawn: r.drawn, cells: all.size, grad: !!corners, inverted: R.inverted, derived: R.derived,
    dBD: E.dcolor(block, R.dot), dBG: E.dcolor(block, R.ground), dDG: E.dcolor(R.dot, R.ground) };
  // círculos dentro / fuera de región
  let inC = 0; const lost = { dot: 0, dotOut: 0, block: 0 };
  for (const [x, y] of log.arcs) {
    const i = Math.floor((x - ox) / pitch), j = Math.floor((y - oy) / pitch), inside = all.has(i + ',' + j);
    if (inside) inC++;
    if (corners && !inside) { o.dotOutN = (o.dotOutN || 0) + 1; if (E.dcolor(R.dot, E.meshAt(corners, x / W, y / H)) < 0.12) lost.dotOut++; }
  }
  if (corners) for (const k of all) { const [i, j] = k.split(',').map(Number);
    if (E.dcolor(block, E.meshAt(corners, (ox + (i + .5) * pitch) / W, (oy + (j + .5) * pitch) / H)) < 0.12) lost.block++; }
  o.inC = inC; o.lostDot = lost.dotOut; o.lostBlock = lost.block;
  const adj = (A, B) => { for (const k of A) { const [i, j] = k.split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (B.has((i + a) + ',' + (j + b))) return true; } return false; };
  o.slit = (r.twin.size && adj(r.twin, r.region)) || (r.accent.size && adj(r.accent, new Set([...r.region, ...r.twin])));
  o.sig = r.n + '|' + [...all].sort().join(' ');
  o.roles = [R.ground, block, R.dot].join(' ');
  return o;
}
module.exports = { E, pals, measure, run };
if (require.main === module) {
  const idx = pals.findIndex(p => p.name === 'Poet');
  const M = []; for (let i = 0; i < 240; i++) M.push(Object.assign(measure((1 + i * 0x9E3779B1) >>> 0, { palettes: pals, locked: true, lockedIdx: idx, params: {} }), { i: i + 1 }));
  fs.writeFileSync('medidas240.json', JSON.stringify(M));
  const list = f => M.filter(f).map(m => m.i);
  const show = (t, a) => console.log(t.padEnd(58), String(a.length).padStart(3), a.slice(0, 40).join(','));
  show('fondo degradado', list(m => m.grad));
  show('  degradado: >=1 circulo fuera de bloque casi invisible', list(m => m.grad && m.lostDot > 0));
  show('  degradado: >=25% circulos de fuera casi invisibles', list(m => m.grad && m.lostDot / Math.max(1, m.dotOutN) >= .25));
  show('  degradado: >=1 celda de bloque casi invisible', list(m => m.grad && m.lostBlock > 0));
  show('  degradado: >=50% del bloque casi invisible', list(m => m.grad && m.lostBlock / m.cells >= .5));
  show('  degradado con algo perdido (circulo o bloque)', list(m => m.grad && (m.lostDot > 0 || m.lostBlock > 0)));
  show('ranura entre masas del mismo color', list(m => m.slit));
  show('ranura y fondo plano', list(m => m.slit && !m.grad));
  const g = {}; M.forEach(m => (g[m.sig] = g[m.sig] || []).push(m.i)); const dup = Object.values(g).filter(v => v.length > 1);
  console.log('grupos misma malla+misma region:', dup.length, 'piezas:', dup.flat().length, JSON.stringify(dup));
  show('3x3', list(m => m.n === 3));
  show('100% circulos', list(m => m.drawn === m.tot)); show('<60% circulos', list(m => m.drawn / m.tot < .6));
  show('bloque <=2 celdas en malla >=5', list(m => m.cells <= 2 && m.n >= 5));
  show('bloque >=45% de la malla', list(m => m.cells / m.tot >= .45));
  show('bloque sin ningun circulo dentro', list(m => m.inC === 0));
  const inR = M.reduce((a, m) => a + m.inC, 0) / M.reduce((a, m) => a + m.cells, 0), outR = M.reduce((a, m) => a + m.drawn - m.inC, 0) / M.reduce((a, m) => a + m.tot - m.cells, 0);
  console.log('presencia de circulo dentro de bloque', inR.toFixed(3), 'fuera', outR.toFixed(3));
  const clean = list(m => !m.grad && !m.slit); show('sin degradado ni ranura', clean);
  const firstOf = new Set(dup.map(v => v.slice(1)).flat()); show('...y sin ser repeticion', clean.filter(i => !firstOf.has(i)));
  const rc = {}; M.forEach(m => rc[m.roles] = (rc[m.roles] || 0) + 1); console.log(rc);
}
