// DTK — medida de defectos sobre el píxel y hojas de contacto.
//
//   node sketches/dtk/verificacion/medir.mjs [--pal Poet|auto] [--n 240] [--out DIR] [--auto 3000]
//        [--fmt square|vertical|horizontal] [--params '{"gridMin":3}'] [--sin-png]
//
// No cambia nada del algoritmo: carga _engine.js y dtk/algo.js tal cual en
// Chromium (playwright) y llama a HOKS.DTK.render. Sin --params son los
// parámetros de producción; con --params se mide una corrección (ver README).
// Lado corto de 600 px, paleta fijada. Cada pieza lleva además la huella de su
// píxel final (`hash`), que es con lo que se comprueba que una corrección
// apagada no mueve nada: `comparar.mjs`.
//
// Las seeds salen de E.seedMix(20261206 + i), i = 0…n−1: fijas y repetibles,
// pero sin la racha de seeds vecinas que da el LCG.
//
// Por cada pieza se instrumenta el contexto: se apunta cada círculo (centro,
// radio, tinta) y se fotografía el fondo justo antes del primer círculo, así se
// mide el contraste contra lo que hay DEBAJO de verdad —también sobre el mesh—.
// La distancia es E.dcolor, la misma de E.pickInk; umbral de «invisible» 0,08
// (INK_MIN del motor) y de «flojo» 0,15.
//
// Salida en DIR: medidas.json, resumen.txt, piezas/NNN.png y hojas/hoja-NN.png
// (4×3, 12 por hoja). Con --auto N mide además N seeds con paleta automática
// (sin PNG) para ver el reparto de producción.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require(path.join(process.env.HOME, '.npm-global/lib/node_modules/playwright'))); }
let sharp = null;
try { sharp = require('sharp'); } catch { try { sharp = require(path.join(process.env.HOME, '.npm-global/lib/node_modules/sharp')); } catch {} }

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const PAL = arg('pal', 'Poet'), N = +arg('n', 240), OUT = path.resolve(arg('out', '/tmp/dtk-medida'));
const AUTO = +arg('auto', 0), SIDE = 600;
const FMT = arg('fmt', 'square'), PARAMS = JSON.parse(arg('params', '{}')), SINPNG = process.argv.includes('--sin-png');
fs.mkdirSync(path.join(OUT, 'piezas'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'hojas'), { recursive: true });

const palettes = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/palettes.json'), 'utf8')).filter(p => p.active !== false);

const browser = await chromium.launch();
// La página se rehace cada 200 piezas: el grano guarda cachés por render y una
// sola página con miles de renders acaba tumbando el proceso de Chromium.
let page = null, usos = 0;
async function pagina() {
  if (page && usos++ < 200) return page;
  if (page) await page.close();
  page = await browser.newPage(); usos = 0;
  await page.setContent('<canvas id="c"></canvas>');
  await page.addScriptTag({ path: path.join(ROOT, 'sketches/_engine.js') });
  await page.addScriptTag({ path: path.join(ROOT, 'sketches/dtk/algo.js') });
  return page;
}

// Una pieza: render instrumentado + medidas. Corre en la página.
const medirEnPagina = ({ seed, palsRaw, palName, side, png, fmt, params }) => {
  const E = window.HOKS;
  const pals = E.normalizePalettes(palsRaw);
  const lockedIdx = palName ? pals.findIndex(p => p.name === palName) : -1;
  const { W, H } = E.fmtDims(fmt, side);
  const cv = document.getElementById('c'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const circles = []; let bg = null; let tx = 0, ty = 0;
  const arc0 = ctx.arc.bind(ctx), tr0 = ctx.translate.bind(ctx), save0 = ctx.save.bind(ctx), rest0 = ctx.restore.bind(ctx);
  ctx.save = () => { save0(); }; ctx.restore = () => { rest0(); tx = 0; ty = 0; };
  ctx.translate = (x, y) => { tx += x; ty += y; tr0(x, y); };
  ctx.arc = (x, y, r, a, b) => {
    if (!bg) bg = ctx.getImageData(0, 0, W, H).data;
    circles.push({ x: x + tx, y: y + ty, r, ink: ctx.fillStyle });
    arc0(x, y, r, a, b);
  };
  const res = E.DTK.render(ctx, W, H, seed, { palettes: pals, locked: lockedIdx >= 0, lockedIdx, params });
  const hex = c => c.startsWith('#') ? c.slice(0, 7) : c;
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  // Contraste de cada círculo: media y peor punto del fondo bajo el disco.
  const marks = circles.map(c => {
    const I = rgb(hex(c.ink)); let sum = 0, cnt = 0, worst = 1;
    const st = Math.max(1, Math.floor(c.r / 6));
    for (let y = Math.ceil(c.y - c.r); y <= c.y + c.r; y += st) for (let x = Math.ceil(c.x - c.r); x <= c.x + c.r; x += st) {
      if ((x - c.x) ** 2 + (y - c.y) ** 2 > c.r * c.r || x < 0 || y < 0 || x >= W || y >= H) continue;
      const k = (y * W + x) * 4;
      const d = (Math.abs(I[0] - bg[k]) + Math.abs(I[1] - bg[k + 1]) + Math.abs(I[2] - bg[k + 2])) / 765;
      sum += d; cnt++; if (d < worst) worst = d;
    }
    const edge = Math.min(c.x - c.r, c.y - c.r, W - c.x - c.r, H - c.y - c.r);
    return { ink: hex(c.ink), dmean: cnt ? sum / cnt : 0, dworst: worst, edge };
  });
  // Máscara de presencia (para repetidas): recalculada de los centros.
  const cols = res.cols, rows = res.rows;
  const G = E.fieldGrid(W, H, res.n, params);
  const mask = Array.from({ length: cols * rows }, () => 0);
  for (const c of circles) { const i = Math.floor((c.x - G.ox) / G.pitch), j = Math.floor((c.y - G.oy) / G.pitch); mask[j * cols + i] = 1; }
  const out = {
    seed, pal: res.pal.name, n: res.n, cols, rows, drawn: res.drawn, total: cols * rows,
    bg: E.pickBg(seed, params, E.DTK.BG_GRADIENT), mask: mask.join(''),
    inks: [...new Set(marks.map(m => m.ink))].length,
    marks, overall: E.DTK.traits(res).overall,
  };
  // Huella del píxel final (FNV-1a sobre RGBA): misma huella = misma imagen.
  const fin = ctx.getImageData(0, 0, W, H).data; let h = 0x811c9dc5;
  for (let q = 0; q < fin.length; q++) { h ^= fin[q]; h = Math.imul(h, 16777619); }
  out.hash = (h >>> 0).toString(16);
  if (png) out.png = cv.toDataURL('image/png');
  return out;
};

const seeds = await (await pagina()).evaluate(n => Array.from({ length: n }, (_, i) => window.HOKS.seedMix(20261206 + i)), N);
const piezas = [];
for (let i = 0; i < seeds.length; i++) {
  const r = await (await pagina()).evaluate(medirEnPagina, { seed: seeds[i], palsRaw: palettes, palName: PAL === 'auto' ? null : PAL, side: SIDE, png: !SINPNG, fmt: FMT, params: PARAMS });
  const id = String(i + 1).padStart(3, '0');
  if (r.png) fs.writeFileSync(path.join(OUT, 'piezas', id + '.png'), Buffer.from(r.png.split(',')[1], 'base64'));
  delete r.png; r.id = id; piezas.push(r);
}

// ── Clasificación ───────────────────────────────────────────────────────────
const INVIS = 0.08, FLOJO = 0.15;
function clasifica(p) {
  const d = {};
  const inv = p.marks.filter(m => m.dmean <= INVIS).length;
  const flo = p.marks.filter(m => m.dmean > INVIS && m.dmean <= FLOJO).length;
  const parcial = p.marks.filter(m => m.dmean > FLOJO && m.dworst <= INVIS).length;
  if (p.drawn === 1) d.una_marca = true;                         // n=1, o rejilla rescatada
  else if (p.drawn / p.total < 0.5) d.casi_vacia = true;
  if (p.drawn === p.total && p.total >= 4) d.saturada = true;
  if (inv) d.invisibles = inv;
  if (flo) d.flojas = flo;
  if (parcial) d.parcialmente_perdidas = parcial;
  if (p.marks.some(m => m.edge < 0)) d.cortada_borde = true;
  if (p.inks === 1 && p.drawn > 1) d.monocolor = true;
  return d;
}
const grupos = {};
for (const p of piezas) { const k = p.cols + 'x' + p.rows + ':' + p.mask; (grupos[k] = grupos[k] || []).push(p.id); }
for (const p of piezas) {
  p.defectos = clasifica(p);
  const g = grupos[p.cols + 'x' + p.rows + ':' + p.mask];
  if (g.length > 1) p.defectos.repetida = g.filter(x => x !== p.id);
}
const cuenta = k => piezas.filter(p => p.defectos[k]);
const ej = k => cuenta(k).slice(0, 4).map(p => p.id + ' · ' + p.seed).join(', ');
const L = [];
L.push(`DTK · ${N} seeds · paleta ${PAL} · ${FMT}, lado corto ${SIDE} · ${Object.keys(PARAMS).length ? 'params ' + JSON.stringify(PARAMS) : 'parámetros de producción'}`);
const porN = {}; piezas.forEach(p => porN[p.n] = (porN[p.n] || 0) + 1);
L.push('Reparto de n: ' + Object.entries(porN).map(([k, v]) => `${k}×${k}: ${v}`).join(' · '));
L.push(`Fondo degradado: ${piezas.filter(p => p.bg === 'gradient').length}`);
for (const k of ['una_marca', 'casi_vacia', 'saturada', 'invisibles', 'flojas', 'parcialmente_perdidas', 'cortada_borde', 'monocolor', 'repetida'])
  L.push(`${k}: ${cuenta(k).length}${cuenta(k).length ? '  (' + ej(k) + ')' : ''}`);
const gruposRep = Object.entries(grupos).filter(([, v]) => v.length > 1);
L.push(`Grupos de repetidas: ${gruposRep.length}; piezas en grupo: ${gruposRep.reduce((a, [, v]) => a + v.length, 0)}; mayor grupo: ${Math.max(0, ...gruposRep.map(([, v]) => v.length))}`);
L.push(`Sin ningún defecto medido: ${piezas.filter(p => !Object.keys(p.defectos).length).length}`);

// ── Producción: paleta automática ───────────────────────────────────────────
if (AUTO) {
  const auto = [];
  for (let i = 0; i < AUTO; i++) {
    const pg = await pagina();
    const r = await pg.evaluate(medirEnPagina, { seed: await pg.evaluate(i => window.HOKS.seedMix(900000 + i), i), palsRaw: palettes, palName: null, side: 300, png: false, fmt: FMT, params: PARAMS });
    r.defectos = clasifica(r); auto.push(r);
  }
  const pc = f => (100 * auto.filter(f).length / AUTO).toFixed(1) + ' %';
  const nA = {}; auto.forEach(p => nA[p.n] = (nA[p.n] || 0) + 1);
  const cob = auto.reduce((a, p) => a + p.drawn / p.total, 0) / AUTO;
  const rar = {}; auto.forEach(p => rar[p.overall] = (rar[p.overall] || 0) + 1);
  const gr = {}; for (const p of auto) { const k = p.cols + 'x' + p.rows + ':' + p.mask; gr[k] = (gr[k] || 0) + 1; }
  const rep = Object.values(gr).filter(v => v > 1).reduce((a, v) => a + v, 0);
  L.push('', `Paleta automática, ${AUTO} seeds a 300 px:`);
  L.push('  reparto de n: ' + Object.entries(nA).map(([k, v]) => `${k}: ${(100 * v / AUTO).toFixed(1)} %`).join(' · '));
  L.push(`  cobertura media ${(100 * cob).toFixed(1)} % · monocolor ${pc(p => p.defectos.monocolor)} · máscara repetida ${(100 * rep / AUTO).toFixed(1)} % · parcialmente perdidas ${pc(p => p.defectos.parcialmente_perdidas)}`);
  L.push('  rareza: ' + ['common', 'uncommon', 'rare', 'superrare', 'legendary'].map(k => `${k} ${(100 * (rar[k] || 0) / AUTO).toFixed(1)} %`).join(' · '));
  fs.writeFileSync(path.join(OUT, 'auto.json'), JSON.stringify(auto.map(p => ({ seed: p.seed, n: p.n, hash: p.hash, defectos: p.defectos }))));
  L.push(`  una sola marca ${pc(p => p.defectos.una_marca)} · casi vacía ${pc(p => p.defectos.casi_vacia)} · saturada ${pc(p => p.defectos.saturada)}`);
  L.push(`  con alguna invisible ${pc(p => p.defectos.invisibles)} · con alguna floja ${pc(p => p.defectos.flojas)} · degradado ${pc(p => p.bg === 'gradient')}`);
  L.push(`  invisibles sobre fondo plano ${pc(p => p.defectos.invisibles && p.bg === 'solid')} · sobre degradado ${pc(p => p.defectos.invisibles && p.bg === 'gradient')}`);
  const porPal = {}; auto.forEach(p => { const o = porPal[p.pal] = porPal[p.pal] || [0, 0]; o[0]++; if (p.defectos.invisibles || p.defectos.flojas) o[1]++; });
  L.push('  piezas con marca invisible o floja, por paleta (peores): ' + Object.entries(porPal).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]).slice(0, 8).map(([k, v]) => `${k} ${v[1]}/${v[0]}`).join(' · '));
}
fs.writeFileSync(path.join(OUT, 'medidas.json'), JSON.stringify(piezas, null, 1));
fs.writeFileSync(path.join(OUT, 'resumen.txt'), L.join('\n') + '\n');
console.log(L.join('\n'));

// ── Hojas de contacto: 4×3, rótulo con nº de pieza y seed ──────────────────
if (sharp && !SINPNG) {
  const TW = FMT === 'horizontal' ? 424 : 300, TH = FMT === 'vertical' ? 424 : 300, T = TW, PAD = 10, LAB = 22, C = 4, R = 3;
  for (let h = 0; h * 12 < piezas.length; h++) {
    const comp = [];
    piezas.slice(h * 12, h * 12 + 12).forEach((p, k) => {
      const x = PAD + (k % C) * (T + PAD), y = PAD + Math.floor(k / C) * (TH + LAB + PAD);
      comp.push({ input: path.join(OUT, 'piezas', p.id + '.png'), left: x, top: y, resize: true });
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${T}" height="${LAB}"><text x="0" y="16" font-family="Courier New, monospace" font-size="14" fill="#26251f">${p.id} · ${p.seed}</text></svg>`;
      comp.push({ input: Buffer.from(svg), left: x, top: y + TH + 2 });
    });
    const items = await Promise.all(comp.map(async c => c.resize ? { input: await sharp(c.input).resize(TW, TH).toBuffer(), left: c.left, top: c.top } : c));
    await sharp({ create: { width: PAD + C * (T + PAD), height: PAD + R * (TH + LAB + PAD), channels: 3, background: '#fbfbfa' } })
      .composite(items).png().toFile(path.join(OUT, 'hojas', `hoja-${String(h + 1).padStart(2, '0')}.png`));
  }
}
await browser.close();
