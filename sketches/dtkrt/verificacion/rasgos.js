/* Las tablas FREQ de algo.js, medidas otra vez.
 *
 *   node rasgos.js <repo> [n=100000] [age|uniform]
 *
 * Pinta n semillas (E.seedMix(i)) con el lienzo que solo apunta (analiza.js),
 * paleta sorteada entre las ACTIVAS de data/palettes.json con la regla de sorteo
 * pedida (por defecto la de _engine.js, E.PAL_DRAW), en cuadrado y en
 * horizontal, y cuenta los valores de cada rasgo. Imprime la tabla y la compara
 * con la que lleva algo.js.
 *
 * Grid, Region, Coverage y si el suelo es Gradient no dependen de la paleta.
 * Dark/Light y Contrast sí: cambian con la regla de sorteo y con el catálogo. */
const fs = require('fs'), path = require('path');
const { E, run } = require('./analiza.js');
const [repo, N = '100000', modeArg] = process.argv.slice(2);
const mode = modeArg || E.PAL_DRAW;
const raw = JSON.parse(fs.readFileSync(path.join(repo, 'data/palettes.json'), 'utf8')).filter(p => p.active !== false);
const pals = E.normalizePalettes(raw, mode);
const out = {};
for (const [fmt, key] of [['square', 'square'], ['horizontal', 'long']]) {
  const d = E.fmtDims(fmt, 600), C = {}, over = {};
  for (let i = 0; i < +N; i++) {
    const { r } = run(E.seedMix(i), { palettes: pals, params: {} }, d.W, d.H);
    const t = E.DTKRT.traits(r);
    for (const x of t.list) if (x.key !== 'Palette') {
      const name = x.key === 'Region' ? x.val.split(' · ')[0] : x.key === 'Grid' ? x.val.split(' · ')[1] : x.val.split(' · ')[0];
      ((C[x.key] = C[x.key] || {})[name] = (C[x.key][name] || 0) + 1);
    }
    over[t.overall] = (over[t.overall] || 0) + 1;
  }
  const pct = v => +(100 * v / +N).toFixed(v / +N < 0.01 ? 2 : 1);
  out[key] = {};
  for (const k in C) out[key][k] = Object.fromEntries(Object.entries(C[k]).sort((a, b) => b[1] - a[1]).map(([n, v]) => [n, pct(v)]));
  out[key].Overall = Object.fromEntries(Object.entries(over).map(([n, v]) => [n, pct(v)]));
}
console.log('regla de sorteo de paleta:', mode, '·', raw.length, 'paletas activas ·', N, 'semillas');
for (const key in out) {
  console.log('\n' + key);
  for (const k in out[key]) {
    const ref = (E.DTKRT.FREQ[key] || {})[k] || {};
    const row = Object.entries(out[key][k]).map(([n, v]) => {
      const was = ref[n]; const d = was == null ? '' : Math.abs(v - was) >= 1 ? ` (algo.js ${was})` : '';
      return `${n} ${v}${d}`;
    });
    console.log('  ' + k.padEnd(9), row.join(', '));
  }
}
