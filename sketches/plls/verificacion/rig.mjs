/* rig — PLLS pintada en Chromium sin interfaz, con el algo.js y el _engine.js
 * del repo tal cual. Lo comparten medir.mjs, hojas.mjs e igual.mjs.
 * Requiere Playwright (no es dependencia del repo): NODE_PATH=$(npm root -g).
 *
 * Para medir, la página carga además una COPIA instrumentada de algo.js (se
 * genera al vuelo, no se guarda) que devuelve la geometría. Antes de medir se
 * comprueba que pinta el mismo píxel que el original: si no, se para.
 */
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
let chromium;
try { ({ chromium } = await import('playwright')); }
catch (e) { ({ chromium } = createRequire(import.meta.url)('playwright')); }

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const FORMATS = { square: [760, 760], horizontal: [1075, 760] };

// Semillas bien mezcladas y repetibles (el LCG del motor correlaciona vecinas).
export function seedAt(i) {
  let x = (i + 1) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x7FEB352D) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 0x846CA68B) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

// Copia instrumentada: mismos pasos, devuelve además la geometría y cuántas
// cápsulas se colocaron sin encontrar sitio. Falla si algún anclaje no casa.
export function instrument(src) {
  const rep = [
    ['const pills = [], placed = [];', 'let __fb = 0; const pills = [], placed = [];'],
    ['if (!roomFound) {', 'if (!roomFound) { __fb++; pills.__f = (pills.__f||[]); pills.__f[i] = 1;'],
    ['drawPill(ctx, p.cx - dx, p.cy - dy', 'const __b = globalThis.__pre ? globalThis.__pre(ctx, W, H) : null;\n      drawPill(ctx, p.cx - dx, p.cy - dy'],
    ['return { pal, arch, num, styleCount, bgColors', 'return { __fb, __forced: pills.__f || [], pills, thick, maxSize, tol, suelos, FW, FH, fx0, fy0, pal, arch, num, styleCount, bgColors'],
    [').PLLS = {', ').PLLSI = {'],
  ];
  let s = src;
  for (const [a, b] of rep) { if (!s.includes(a)) throw new Error('instrumentación: no encuentro «' + a + '»'); s = s.replace(a, b); }
  // la marca de cada cápsula, justo después de pintarla
  s = s.replace(/(drawPill\(ctx, p\.cx - dx[\s\S]*?\);)/, '$1\n      if (__b) p.mark = globalThis.__post(ctx, W, H, __b, p, fx0, fy0);');
  if (!s.includes('p.mark = globalThis.__post')) throw new Error('instrumentación: marca');
  return s;
}

export async function open(opts = {}) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text()); });
  await page.setContent('<!doctype html><meta charset="utf-8"><body></body>');
  const algo = opts.algo || fs.readFileSync(path.join(ROOT, 'sketches/plls/algo.js'), 'utf8');
  await page.addScriptTag({ content: opts.engine || fs.readFileSync(path.join(ROOT, 'sketches/_engine.js'), 'utf8') });
  await page.addScriptTag({ content: algo });
  if (!opts.plain) await page.addScriptTag({ content: instrument(algo) });
  const pals = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/palettes.json'), 'utf8')).filter(p => p.active !== false);
  await page.evaluate(inPage, pals);
  return { browser, page, close: () => browser.close() };
}

function inPage(pals) {
  const E = window.HOKS;
  const PALS = E.normalizePalettes(pals);
  const palOpts = name => {
    if (!name || name === 'auto') return { palettes: PALS };
    const i = PALS.findIndex(p => p.name === name);
    if (i < 0) throw new Error('no hay paleta ' + name);
    return { palettes: PALS, locked: true, lockedIdx: i };
  };
  const mk = (W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const hash = d => { let h = 0x811C9DC5; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 0x01000193); return (h >>> 0).toString(16); };

  window.pJpg = (seed, W, H, params, pal, q) => {
    const c = mk(W, H); E.PLLS.render(c.getContext('2d'), W, H, seed >>> 0, { ...palOpts(pal), params: params || {} });
    return c.toDataURL('image/jpeg', q || 0.9);
  };
  window.pHash = (seed, W, H, params, pal, which) => {
    const c = mk(W, H), x = c.getContext('2d');
    (which === 'I' ? E.PLLSI : E.PLLS).render(x, W, H, seed >>> 0, { ...palOpts(pal), params: params || {} });
    return hash(x.getImageData(0, 0, W, H).data);
  };

  // Medida de una pieza, sin grano, a la mitad de tamaño.
  window.pMeasure = (seed, W, H, params, pal) => {
    const w = Math.round(W / 2), h = Math.round(H / 2), c = mk(w, h), x = c.getContext('2d', { willReadFrequently: true });
    let __bg0 = null;
    window.__pre = (ctx, cw, ch) => { const d = ctx.getImageData(0, 0, cw, ch).data; if (!__bg0) __bg0 = d; return d; };
    window.__post = (ctx, cw, ch, b, p, fx0, fy0) => {
      // fracción del ÁREA de la cápsula donde el píxel cambió más que el umbral
      // de tinta del propio sistema (E.INK_MIN = 0,08 de distancia de color).
      const a = ctx.getImageData(0, 0, cw, ch).data, lim = E.INK_MIN * 765;
      const dx = Math.cos(p.angle) * p.hl, dy = Math.sin(p.angle) * p.hl;
      const x1 = p.cx - dx + fx0, y1 = p.cy - dy + fy0, x2 = p.cx + dx + fx0, y2 = p.cy + dy + fy0, r = p.thick / 2;
      const vx = x2 - x1, vy = y2 - y1, L = vx * vx + vy * vy || 1;
      let inside = 0, marked = 0, onGround = 0;
      const X0 = Math.max(0, Math.floor(Math.min(x1, x2) - r)), X1 = Math.min(cw - 1, Math.ceil(Math.max(x1, x2) + r));
      const Y0 = Math.max(0, Math.floor(Math.min(y1, y2) - r)), Y1 = Math.min(ch - 1, Math.ceil(Math.max(y1, y2) + r));
      for (let py = Y0; py <= Y1; py++) for (let px = X0; px <= X1; px++) {
        const qx = px + 0.5, qy = py + 0.5, t = Math.max(0, Math.min(1, ((qx - x1) * vx + (qy - y1) * vy) / L));
        if (Math.hypot(qx - x1 - t * vx, qy - y1 - t * vy) > r - 1) continue;
        inside++; const i = (py * cw + px) * 4;
        if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > lim) marked++;
        if (Math.abs(a[i] - __bg0[i]) + Math.abs(a[i + 1] - __bg0[i + 1]) + Math.abs(a[i + 2] - __bg0[i + 2]) > lim) onGround++;
      }
      p.markGround = inside ? onGround / inside : 1;   // contra el suelo solo: ¿se separa del fondo?
      return inside ? marked / inside : 1;            // contra lo que tenía debajo: ¿deja marca?
    };
    const res = E.PLLSI.render(x, w, h, seed >>> 0, { ...palOpts(pal), params: { ...(params || {}), grainScale: 0 } });
    window.__pre = window.__post = null;
    const P = res.pills, t = res.thick, FW = res.FW, FH = res.FH;
    // geometría a la escala de la pieza
    const seg = p => { const dx = Math.cos(p.angle) * p.hl, dy = Math.sin(p.angle) * p.hl; return [p.cx - dx, p.cy - dy, p.cx + dx, p.cy + dy]; };
    const segDist = (A, B) => { let m = 1e9; for (let k = 0; k <= 20; k++) { const u = k / 20, ax = A[0] + (A[2] - A[0]) * u, ay = A[1] + (A[3] - A[1]) * u;
      for (let j = 0; j <= 20; j++) { const v = j / 20; m = Math.min(m, Math.hypot(ax - B[0] - (B[2] - B[0]) * v, ay - B[1] - (B[3] - B[1]) * v)); } } return m; };
    let cut = 0, edge = 0, maxPen = 0;
    for (const p of P) {
      const ex = Math.abs(Math.cos(p.angle)) * p.hl + t / 2, ey = Math.abs(Math.sin(p.angle)) * p.hl + t / 2;
      const g = Math.min(p.cx - ex, FW - p.cx - ex, p.cy - ey, FH - p.cy - ey);
      if (g < -0.5) cut++; else if (g < Math.min(FW, FH) * 0.01) edge++;
    }
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) maxPen = Math.max(maxPen, (t - segDist(seg(P[i]), seg(P[j]))) / t);
    return {
      seed, arch: res.arch.name, num: res.num, pal: res.pal.name, flat: res.suelos.length === 1, paper: res.suelos[0] === '#f5f0ea',
      forced: res.__fb, cut, edge, maxPen: Math.round(maxPen * 100) / 100,
      ghosts: P.filter(p => p.mark < 0.5).length, ghostStyles: P.filter(p => p.mark < 0.5).map(p => p.style),
      // de esas, las que tampoco se separan del FONDO (no es que caigan sobre otra cápsula del mismo tono)
      ghostsGround: P.filter(p => p.mark < 0.5 && p.markGround < 0.5).length, ghostGroundStyles: P.filter(p => p.mark < 0.5 && p.markGround < 0.5).map(p => p.style),
      styles: res.styleCount, thickRel: t / Math.min(FW, FH),
    };
  };
}
