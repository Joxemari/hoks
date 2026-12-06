/* igual — con todo apagado, ¿pinta este algo.js lo mismo que el de `main`?
 *
 *   node sketches/krrtk/verificacion/igual.mjs [N=300] [ref=origin/main]
 *
 * Compara al píxel (con grano) N semillas × tres formatos, con la paleta
 * sorteada y con los parámetros nuevos sin escribir y escritos en `false`
 * (que es como los manda el laboratorio). Sale con error si alguna difiere.
 * Las piezas publicadas se comprueban aparte: node tools/rerender.mjs krrtk <seed> --check
 */
import { execFileSync } from 'child_process';
import { open, seedAt, FORMATS, ROOT } from './rig.mjs';
const N = parseInt(process.argv[2], 10) || 300, ref = process.argv[3] || 'origin/main';
const old = execFileSync('git', ['-C', ROOT, 'show', ref + ':sketches/krrtk/algo.js']).toString('utf8');
const a = await open({ algo: old }), b = await open();
const seeds = Array.from({ length: N }, (_, i) => seedAt(i));
const OFF = { structMin: false, inkOver: false, snap: false };
let bad = 0, total = 0;
for (const fmt of Object.keys(FORMATS)) {
  const [W, H] = FORMATS[fmt];
  const run = (page, P) => page.evaluate(([W, H, seeds, P]) => seeds.map(s => kHash(s, W, H, P, 'auto')), [W, H, seeds, P]);
  const ref0 = await run(a.page, {}), n0 = await run(b.page, {}), n1 = await run(b.page, OFF);
  for (let i = 0; i < N; i++) { total += 2; if (ref0[i] !== n0[i]) { bad++; console.log('DIFIERE', fmt, seeds[i], 'sin parámetros'); } if (ref0[i] !== n1[i]) { bad++; console.log('DIFIERE', fmt, seeds[i], 'con false'); } }
}
await a.close(); await b.close();
console.log(`${total - bad} de ${total} comparaciones idénticas al píxel contra ${ref}`);
process.exit(bad ? 1 : 0);
