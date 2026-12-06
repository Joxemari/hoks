/* medir — lo que midió el diagnóstico del 6 de diciembre de 2026, repetible.
 *
 *   node sketches/krrtk/verificacion/medir.mjs [N=600] [salida.json]
 *
 * N semillas mezcladas × tres formatos × dos regímenes de paleta (la de
 * producción, sorteada por peso, y Poet fija, que es la del diagnóstico) ×
 * cada variante de VARIANTES. Sin grano: se mide la composición.
 *
 * Definiciones (por CAMPO; una pieza tiene el defecto si lo tiene algún campo):
 *   sueltos    ni el cuadrado grande ni ningún mediano: la subdivisión no se lee
 *   casi vacía una o dos marcas, sin el grande
 *   escasa     cuatro celdas o menos cubiertas de 16 (y no es «casi vacía»)
 *   plana      el grande y como mucho dos más
 * Por CUADRADO pintado:
 *   no se ve   al pintarlo el píxel cambia ≤ 0,03 (suma de canales / 765) en su peor punto
 *   flojo      ≤ 0,045
 *   sin borde  en la imagen terminada, menos de la mitad de su perímetro tiene
 *              salto > 0,03 contra lo de al lado (medida independiente de las propuestas)
 *   canto borroso / línea entre vecinos   cantos que no caen en píxel entero (ver rig.mjs)
 */
import fs from 'fs';
import { open, seedAt, FORMATS } from './rig.mjs';

export const VARIANTES = {
  'apagado':          {},
  'P1':               { structMin: true },
  'P1 pocos':         { structMin: 'pocos' },
  'P2':               { inkOver: true },
  'P2 suave':         { inkOver: 'suave' },
  'P1+P2':            { structMin: true, inkOver: true },
  'P1 pocos+P2 suave': { structMin: 'pocos', inkOver: 'suave' },
  'P5 (snap)':        { snap: true },
};
const N = parseInt(process.argv[2], 10) || 600;
const out = process.argv[3];
const { page, close } = await open();
const rows = [];
for (const pal of ['auto', 'Poet']) for (const fmt of Object.keys(FORMATS)) {
  const [W, H] = FORMATS[fmt];
  const res = await page.evaluate(([N, W, H, V, pal, seeds]) => {
    const o = {};
    for (const v of Object.keys(V)) o[v] = seeds.map(s => kMeasure(s, W, H, V[v], pal));
    return o;
  }, [N, W, H, VARIANTES, pal, Array.from({ length: N }, (_, i) => seedAt(i))]);
  const base = res['apagado'];
  for (const v of Object.keys(VARIANTES)) {
    const P = res[v];
    for (const bg of ['todas', 'solid', 'gradient']) {
      const S = P.map((p, i) => [p, base[i]]).filter(([p]) => bg === 'todas' || p.bg === bg);
      const cnt = f => S.filter(([p]) => f(p)).length;
      const fields = S.flatMap(([p]) => p.fields), rects = S.flatMap(([p]) => p.rects);
      rows.push({
        paleta: pal, formato: fmt, variante: v, fondo: bg, piezas: S.length, campos: fields.length,
        cambian: S.filter(([p, b]) => p.hash !== b.hash).length,
        sueltos: cnt(p => p.fields.some(f => !f.big && !f.med)),
        sueltosCampos: fields.filter(f => !f.big && !f.med).length,
        casiVacia: cnt(p => p.fields.some(f => f.drawn <= 2 && !f.big)),
        escasa: cnt(p => p.fields.some(f => f.cells <= 4 && !(f.drawn <= 2 && !f.big))),
        plana: cnt(p => p.fields.some(f => f.big && f.drawn <= 3)),
        cuadrados: rects.length,
        noSeVe: cnt(p => p.rects.some(r => r.jump <= 0.03)), noSeVeCuadrados: rects.filter(r => r.jump <= 0.03).length,
        flojo: cnt(p => p.rects.some(r => r.jump <= 0.045)),
        sinBorde: cnt(p => p.rects.some(r => r.perim < 0.5)), sinBordeCuadrados: rects.filter(r => r.perim < 0.5).length,
        perimMedio: +(rects.reduce((a, r) => a + r.perim, 0) / Math.max(1, rects.length)).toFixed(3),
        cantoBorroso: cnt(p => p.rects.some(r => r.soft)), lineaEntreVecinos: cnt(p => p.rects.some(r => r.seam)),
        conDefecto: cnt(p => p.fields.some(f => (!f.big && !f.med) || f.cells <= 4 || (f.big && f.drawn <= 3)) || p.rects.some(r => r.jump <= 0.03)),
        estructurasDistintas: fmt === 'square' ? new Set(S.map(([p]) => p.fields[0].mask)).size : null,
      });
    }
  }
  if (out) fs.writeFileSync(out.replace(/\.json$/, `.${pal}.${fmt}.json`), JSON.stringify(res));
}
await close();
const cols = ['paleta', 'formato', 'variante', 'fondo', 'piezas', 'cambian', 'sueltos', 'casiVacia', 'escasa', 'plana', 'noSeVe', 'flojo', 'sinBorde', 'sinBordeCuadrados', 'cuadrados', 'perimMedio', 'cantoBorroso', 'lineaEntreVecinos', 'conDefecto', 'estructurasDistintas'];
console.log(cols.join('\t'));
for (const r of rows) console.log(cols.map(c => r[c] == null ? '' : r[c]).join('\t'));
if (out) fs.writeFileSync(out, JSON.stringify(rows, null, 1));
