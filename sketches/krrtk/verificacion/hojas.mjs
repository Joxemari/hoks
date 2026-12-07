/* hojas — hojas de contactos de KRRTK, antes | ahora, lado a lado.
 *
 *   node sketches/krrtk/verificacion/hojas.mjs <dir de salida> [paleta=auto]
 *
 *   node sketches/krrtk/verificacion/hojas.mjs <dir> auto regla,azar   solo esas hojas
 *
 * Por cada formato saca, con grano y a 600 px de lado corto (reducidas a la mitad):
 *   <fmt>-<FIJAS>.png  las 12 primeras semillas de la serie mezclada, una opción | la otra
 *   <fmt>-<HOJAS>.png  las 12 primeras semillas a las que ESA variante cambia la imagen
 * Bajo cada pareja, la semilla; «=» si las dos imágenes son idénticas.
 */
import fs from 'fs'; import path from 'path';
import { open, seedAt, FORMATS } from './rig.mjs';

// nombre: [apagado, encendido, con qué variante se eligen las semillas (por defecto, la encendida)]
const ANTES = { thresholdMid: 0.6, rescueStep: 0, snap: false, rectAlpha: 0.61, fieldProbs: [0.5, 0.5] };
export const HOJAS = {
  'regla': [ANTES, {}],
};
// Hojas que no dependen de qué semillas cambian: las 12 primeras de la serie.
export const FIJAS = {
  'azar':        [ANTES, {}, 'antes | ahora (medianos 50 %, rescate por rebaja, cantos a píxel)'],
  'degradado':   [{ bg: 'solid' }, { bg: 'gradient' }, 'fondo plano | degradado'],
  'aire-1-2':    [{ fieldsShort: 1 }, { fieldsShort: 2 }, 'un campo en el lado corto | dos', ['horizontal', 'vertical']],
  'aire-1-3':    [{ fieldsShort: 1 }, { fieldsShort: 3 }, 'un campo en el lado corto | tres', ['horizontal']],
};
const dir = process.argv[2]; const pal = process.argv[3] || 'auto';
if (!dir) { console.error('uso: node hojas.mjs <dir> [paleta]'); process.exit(2); }
fs.mkdirSync(dir, { recursive: true });
const { page, close } = await open();

async function sheet(name, fmt, seeds, A, B, title) {
  const [W, H] = FORMATS[fmt];
  const url = await page.evaluate(async ([W, H, seeds, A, B, pal, title, perRow]) => {
    const load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; });
    const tw = W / 2, th = H / 2, gap = 6, pad = 26, lab = 22, head = 40;
    const cw = tw * 2 + gap + pad, chh = th + lab + 14;
    const rows = Math.ceil(seeds.length / perRow);
    const c = document.createElement('canvas'); c.width = cw * perRow + pad; c.height = head + chh * rows + 10;
    const x = c.getContext('2d'); x.fillStyle = '#d9d7d0'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#0a0a0a'; x.font = '15px monospace'; x.fillText(title, pad, 26);
    for (let i = 0; i < seeds.length; i++) {
      const px = pad + (i % perRow) * cw, py = head + Math.floor(i / perRow) * chh;
      const a = await load(kPng(seeds[i], W, H, A, pal)), b = await load(kPng(seeds[i], W, H, B, pal));
      x.imageSmoothingQuality = 'high';
      x.drawImage(a, px, py, tw, th); x.drawImage(b, px + tw + gap, py, tw, th);
      const same = kHash(seeds[i], W, H, A, pal) === kHash(seeds[i], W, H, B, pal);
      x.fillStyle = '#0a0a0a'; x.font = '12px monospace';
      x.fillText('#' + seeds[i] + (same ? '  =' : '') , px, py + th + 15);
    }
    return c.toDataURL('image/png');
  }, [W, H, seeds, A, B, pal, title, fmt === 'horizontal' ? 2 : 3]);
  fs.writeFileSync(path.join(dir, name + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  console.log(name, seeds.join(' '));
}

const solo = process.argv[4] ? process.argv[4].split(',') : null;
for (const fmt of Object.keys(FORMATS)) {
  const [W, H] = FORMATS[fmt];
  for (const [v, [A, B, txt, fmts]] of Object.entries(FIJAS)) {
    if ((fmts && !fmts.includes(fmt)) || (solo && !solo.includes(v))) continue;
    await sheet(`${fmt}-${v}`, fmt, Array.from({ length: 12 }, (_, i) => seedAt(i)), A, B,
      `KRRTK · ${fmt} · paleta ${pal} · las 12 primeras semillas de la serie · ${txt}`);
  }
  for (const [v, [A, B, C]] of Object.entries(HOJAS)) {
    if (solo && !solo.includes(v)) continue;
    const seeds = await page.evaluate(([W, H, A, B, pal, all]) => {
      const o = []; for (const s of all) { if (kMeasure(s, W, H, A, pal).hash !== kMeasure(s, W, H, B, pal).hash) o.push(s); if (o.length === 12) break; } return o;
    }, [W, H, A, C || B, pal, Array.from({ length: 400 }, (_, i) => seedAt(i))]);
    await sheet(`${fmt}-${v}`, fmt, seeds, A, B,
      `KRRTK · ${fmt} · paleta ${pal} · las 12 primeras semillas que cambian · antes | ahora`);
  }
}
await close();
