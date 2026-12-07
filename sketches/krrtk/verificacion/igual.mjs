/* igual — con la regla de antes escrita en params, ¿pinta este algo.js lo
 * mismo que el de `main`? Es la prueba de que lo único que cambia es lo que se
 * decidió (medianos al 50 %, rescate por rebaja del umbral, cantos a píxel).
 *
 *   node sketches/krrtk/verificacion/igual.mjs [N=300] [ref=origin/main]
 *
 * Compara al píxel (con grano) N semillas × tres formatos, con la paleta
 * sorteada. Sale con error si alguna difiere.
 * Las piezas publicadas se comprueban aparte: node tools/rerender.mjs krrtk <seed> --check
 */
import { execFileSync } from 'child_process';
import { open, seedAt, FORMATS, ROOT } from './rig.mjs';
const N = parseInt(process.argv[2], 10) || 300, ref = process.argv[3] || 'origin/main';
const old = execFileSync('git', ['-C', ROOT, 'show', ref + ':sketches/krrtk/algo.js']).toString('utf8');
const a = await open({ algo: old }), b = await open();
const seeds = Array.from({ length: N }, (_, i) => seedAt(i));
const ANTES = { thresholdMid: 0.6, rescueStep: 0, snap: false, rectAlpha: 0.61, fieldProbs: [0.5, 0.5] };
let bad = 0, total = 0;
for (const fmt of Object.keys(FORMATS)) {
  const [W, H] = FORMATS[fmt];
  const run = (page, P) => page.evaluate(([W, H, seeds, P]) => seeds.map(s => kHash(s, W, H, P, 'auto')), [W, H, seeds, P]);
  const ref0 = await run(a.page, {}), n1 = await run(b.page, ANTES);
  for (let i = 0; i < N; i++) { total++; if (ref0[i] !== n1[i]) { bad++; console.log('DIFIERE', fmt, seeds[i]); } }
}
await a.close(); await b.close();
console.log(`${total - bad} de ${total} comparaciones idénticas al píxel contra ${ref}`);
process.exit(bad ? 1 : 0);
