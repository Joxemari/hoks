/* igual — con la regla de antes escrita en parámetros, ¿pinta este algo.js lo
 * mismo que el de `main`? Y con la regla nueva, ¿cuántas semillas cambian?
 *
 *   node sketches/plls/verificacion/igual.mjs [N=300] [ref=origin/main]
 *
 * Compara al píxel (con grano) N semillas × formatos, con la paleta sorteada y
 * con params vacíos y con la forma que manda el laboratorio. Sale con error si
 * la regla de antes no da exactamente lo mismo.
 * Las piezas publicadas se comprueban aparte: node tools/rerender.mjs plls <seed> --check
 */
import { execFileSync } from 'child_process';
import { open, seedAt, FORMATS, ROOT } from './rig.mjs';
const N = parseInt(process.argv[2], 10) || 300, ref = process.argv[3] || 'origin/main';
const old = execFileSync('git', ['-C', ROOT, 'show', ref + ':sketches/plls/algo.js']).toString('utf8');
const a = await open({ algo: old, plain: true }), b = await open({ plain: true });
const seeds = Array.from({ length: N }, (_, i) => seedAt(i));
const ANTES = { pillRatio: 0, monoScale: 1 };
const LAB = { field: 'sheet', grainScale: 1, archetype: 'auto', bg: 'auto', bgProbs: { gradient: 30 }, count: 0, thickness: 1 };
let bad = 0, total = 0;
for (const [fmt, [W, H]] of Object.entries(FORMATS)) {
  const run = (page, P) => page.evaluate(([W, H, s, P]) => s.map(x => pHash(x, W, H, P, 'auto')), [W, H, seeds, P]);
  const r0 = await run(a.page, {}), r1 = await run(a.page, LAB);
  const n0 = await run(b.page, ANTES), n1 = await run(b.page, { ...LAB, ...ANTES }), now = await run(b.page, {});
  for (let i = 0; i < N; i++) {
    total += 2;
    if (r0[i] !== n0[i]) { bad++; console.log('DIFIERE', fmt, seeds[i], 'params vacíos'); }
    if (r1[i] !== n1[i]) { bad++; console.log('DIFIERE', fmt, seeds[i], 'forma del laboratorio'); }
  }
  console.log(`${fmt}: con la regla nueva cambian ${now.filter((x, i) => x !== r0[i]).length} de ${N}`);
}
await a.close(); await b.close();
console.log(`${total - bad} de ${total} comparaciones idénticas al píxel contra ${ref} con ${JSON.stringify(ANTES)}`);
process.exit(bad ? 1 : 0);
