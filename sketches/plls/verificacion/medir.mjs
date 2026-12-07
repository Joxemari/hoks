/* medir — N semillas × formatos, con la paleta sorteada como en producción
 * (o fijada: 3er argumento). Comprueba primero que la copia instrumentada pinta
 * lo mismo que algo.js. Escribe medida-<pal>.json en el directorio actual.
 *   node sketches/plls/verificacion/medir.mjs [N=600] [params JSON] [paleta]
 */
import fs from 'fs';
import { open, seedAt, FORMATS } from './rig.mjs';
const N = parseInt(process.argv[2], 10) || 600, params = JSON.parse(process.argv[3] || '{}'), pal = process.argv[4] || 'auto';
const r = await open();
const seeds = Array.from({ length: N }, (_, i) => seedAt(i));
const same = await r.page.evaluate(([s, P, pal]) => s.slice(0, 40).every(x => pHash(x, 600, 424, P, pal) === pHash(x, 600, 424, P, pal, 'I')), [seeds, params, pal]);
if (!same) { console.error('la copia instrumentada NO pinta lo mismo que algo.js'); process.exit(1); }
const out = {};
for (const [f, [W, H]] of Object.entries(FORMATS)) out[f] = await r.page.evaluate(([s, W, H, P, pal]) => s.map(x => pMeasure(x, W, H, P, pal)), [seeds, W, H, params, pal]);
await r.close();
fs.writeFileSync(`medida-${pal}.json`, JSON.stringify(out));
for (const [f, rows] of Object.entries(out)) {
  const c = fn => rows.filter(fn).length, pct = k => `${k} (${(100 * k / rows.length).toFixed(1)} %)`;
  console.log(`\n${f}, ${rows.length} semillas, paleta ${pal}`);
  console.log(' cápsula que no deja marca (≥1):', pct(c(x => x.ghosts > 0)), '· ≥2:', c(x => x.ghosts > 1));
  console.log(' colocación sin sitio (≥1):', pct(c(x => x.forced > 0)), '· cortada por el borde:', pct(c(x => x.cut > 0)), '· a <1 % del borde:', pct(c(x => x.edge > 0)));
  for (const a of ['Scattered', 'Dense', 'Solo', 'Monumental']) { const R = rows.filter(x => x.arch === a); if (!R.length) continue;
    console.log(`  ${a.padEnd(10)} ${String(R.length).padStart(4)} · sin sitio ${R.filter(x => x.forced).length} · no se ve ${R.filter(x => x.ghosts).length} · cortada ${R.filter(x => x.cut).length}`); }
}
