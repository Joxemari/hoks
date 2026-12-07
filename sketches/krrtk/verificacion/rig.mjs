/* rig — KRRTK pintada en Chromium sin interfaz, con el algo.js y el _engine.js
 * del repo tal cual. Lo comparten medir.mjs, hojas.mjs e igual.mjs.
 * Requiere Playwright (no es dependencia del repo): NODE_PATH=$(npm root -g).
 */
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
let chromium;
try { ({ chromium } = await import('playwright')); }
catch (e) { ({ chromium } = createRequire(import.meta.url)('playwright')); }

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const FORMATS = { square: [600, 600], vertical: [600, 849], horizontal: [849, 600] };

// Semillas bien mezcladas y repetibles: la i-ésima sale de un hash, no de sumar
// un paso (el LCG del motor correlaciona seeds vecinas).
export function seedAt(i) {
  let x = (i + 1) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x7FEB352D) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 0x846CA68B) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

export async function open(opts = {}) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text()); });
  await page.setContent('<!doctype html><meta charset="utf-8"><body></body>');
  await page.addScriptTag({ content: opts.engine || fs.readFileSync(path.join(ROOT, 'sketches/_engine.js'), 'utf8') });
  await page.addScriptTag({ content: opts.algo || fs.readFileSync(path.join(ROOT, 'sketches/krrtk/algo.js'), 'utf8') });
  const pals = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/palettes.json'), 'utf8')).filter(p => p.active !== false);
  await page.evaluate(inPage, pals);
  return { browser, page, close: () => browser.close() };
}

// Todo lo que corre dentro de la página.
function inPage(pals) {
  const E = window.HOKS, K = E.KRRTK;
  const PALS = E.normalizePalettes(pals);
  const realGrain = E.grain;
  const palOpts = name => {
    if (!name || name === 'auto') return { palettes: PALS };
    const i = PALS.findIndex(p => p.name === name);
    if (i < 0) throw new Error('no hay paleta ' + name);
    return { palettes: PALS, locked: true, lockedIdx: i };
  };
  const dist = (a, b) => (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2])) / 765;

  // PNG de una pieza (con o sin grano), como dataURL.
  window.kPng = (seed, W, H, params, pal) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    K.render(c.getContext('2d'), W, H, seed >>> 0, { ...palOpts(pal), params: params || {} });
    return c.toDataURL('image/png');
  };
  // Huella del píxel (FNV-1a sobre RGBA) — para «¿ha cambiado la imagen?».
  window.kHash = (seed, W, H, params, pal) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    K.render(ctx, W, H, seed >>> 0, { ...palOpts(pal), params: params || {} });
    const d = ctx.getImageData(0, 0, W, H).data; let h = 0x811C9DC5;
    for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 0x01000193);
    return h >>> 0;
  };

  // Medición de una pieza SIN grano, sobre el píxel:
  //  · qué cuadrados se pintan (se interceptan los fillRect con alpha) y cuánto
  //    cambia el píxel al pintar cada uno (`jump`: en sus cuatro esquinas y el
  //    centro, el peor punto) — es el «cuadrado que no se ve» del diagnóstico;
  //  · sobre la imagen terminada, cuánto perímetro de cada cuadrado tiene borde
  //    (`perim`): 16 puntos por cuadrado, dentro contra fuera. Esta no depende
  //    del criterio de ninguna propuesta: mide lo que queda en el papel.
  window.kMeasure = (seed, W, H, params, pal) => {
    params = params || {};
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const px = (x, y) => { const d = ctx.getImageData(Math.max(0, Math.min(W - 1, Math.floor(x))), Math.max(0, Math.min(H - 1, Math.floor(y))), 1, 1).data; return [d[0], d[1], d[2]]; };
    const rects = [], fr = ctx.fillRect.bind(ctx);
    ctx.fillRect = (x, y, w, h) => {
      if (!String(ctx.fillStyle).startsWith('rgba')) return fr(x, y, w, h);
      const e = w * 0.1, pts = [[x + e, y + e], [x + w - e, y + e], [x + e, y + h - e], [x + w - e, y + h - e], [x + w / 2, y + h / 2]];
      const before = pts.map(p => px(p[0], p[1])); fr(x, y, w, h);
      const after = pts.map(p => px(p[0], p[1]));
      rects.push({ x, y, s: w, jump: Math.min(...after.map((a, i) => dist(a, before[i]))) });
    };
    E.grain = () => {};
    let res; try { res = K.render(ctx, W, H, seed >>> 0, { ...palOpts(pal), params }); } finally { E.grain = realGrain; }
    // Retículo: n no se devuelve, se deduce del número de campos.
    let G = null;
    for (let n = 1; n <= 4 && !G; n++) { const g = E.fieldGrid(W, H, n, params); if (g.cols * g.rows === res.fields && rects.every(r => r.s <= g.pitch + 0.01)) G = g; }
    const nf = G.cols * G.rows;
    const fields = Array.from({ length: nf }, () => ({ mask: 0, cells: 0 }));
    const sample = [1 / 8, 3 / 8, 5 / 8, 7 / 8];
    for (const r of rects) {
      // Posición en cuartos de campo, redondeada: con SNAP los cantos se mueven medio píxel.
      const lvl = Math.round(Math.log2(G.pitch / r.s));
      const qx = Math.round((r.x - G.ox) / G.pitch * 4), qy = Math.round((r.y - G.oy) / G.pitch * 4);
      const col = Math.floor(qx / 4), row = Math.floor(qy / 4), c0 = qx % 4, r0 = qy % 4;
      let j = 0;
      if (lvl === 1) j = 1 + (c0 >> 1) + (r0 >> 1) * 2;
      else if (lvl === 2) j = 4 + 3 * ((c0 >> 1) + (r0 >> 1) * 2) + (c0 % 2) + (r0 % 2) * 2;
      r.j = j; r.lvl = lvl; r.f = row * G.cols + col;
      const F = fields[r.f]; F.mask |= 1 << j;
      const span = 4 >> lvl;
      for (let a = 0; a < span; a++) for (let b = 0; b < span; b++) F.cells |= 1 << ((r0 + b) * 4 + c0 + a);
      // Perímetro con borde en la imagen final.
      const d = Math.max(2, r.s * 0.03); let vis = 0;
      for (const t of sample) {
        const a = r.s * t;
        const pairs = [[[r.x + a, r.y + d], [r.x + a, r.y - d]], [[r.x + a, r.y + r.s - d], [r.x + a, r.y + r.s + d]],
                       [[r.x + d, r.y + a], [r.x - d, r.y + a]], [[r.x + r.s - d, r.y + a], [r.x + r.s + d, r.y + a]]];
        for (const [i, o] of pairs) if (dist(px(i[0], i[1]), px(o[0], o[1])) > 0.03) vis++;
      }
      r.perim = vis / 16;
      // Cantos a medio píxel: junto a cada canto, ¿hay un píxel que no es de un
      // lado ni del otro? `soft` = canto borroso; `seam` = además los dos lados
      // son iguales, o sea una línea entre dos cuadrados que deberían tocarse.
      const t = r.s * 3 / 8; r.soft = false; r.seam = false;
      for (const [ex, ey, dx, dy] of [[r.x, r.y + t, 1, 0], [r.x + r.s, r.y + t, 1, 0], [r.x + t, r.y, 0, 1], [r.x + t, r.y + r.s, 0, 1]]) {
        const q = k => px(Math.round(ex) + dx * k, Math.round(ey) + dy * k);
        const A = q(-3), B = q(2);
        for (const k of [-1, 0]) { const M = q(k); if (dist(M, A) > 0.01 && dist(M, B) > 0.01) { r.soft = true; if (dist(A, B) <= 0.01) r.seam = true; } }
      }
    }
    const all = ctx.getImageData(0, 0, W, H).data; let hash = 0x811C9DC5;
    for (let i = 0; i < all.length; i++) hash = Math.imul(hash ^ all[i], 0x01000193);
    const bits = m => { let k = 0; for (; m; m >>>= 1) k += m & 1; return k; };
    return {
      seed: seed >>> 0, hash: hash >>> 0, pal: res.pal.name, bg: E.pickBg(seed >>> 0, params, K.BG_GRADIENT), nf,
      fields: fields.map(F => ({ mask: F.mask, drawn: bits(F.mask), big: F.mask & 1, med: bits(F.mask & 14), cells: bits(F.cells) })),
      rects: rects.map(r => ({ f: r.f, j: r.j, lvl: r.lvl, jump: +r.jump.toFixed(4), perim: r.perim, soft: r.soft, seam: r.seam })),
      traits: K.traits(res).list.map(t => t.key + ': ' + t.val),
    };
  };
}
