const { E, pals, measure } = require('./analiza.js');
const fs = require('fs');
// semillas al azar (reproducibles) — como el botón "nueva seed"
const R = new E.Rng(20261206); const seeds = []; for (let i = 0; i < 3000; i++) seeds.push(Math.floor(E.hash01(i * 7919 + 13) * 4294967296) >>> 0);
console.log('paletas activas', pals.length);
// 1) modo auto, 3000 semillas al azar
let A = seeds.map(s => measure(s, { palettes: pals, params: {} }));
const pct = f => (100 * A.filter(f).length / A.length).toFixed(1) + '%';
console.log('AUTO 3000 al azar: degradado', pct(m => m.grad), '| degradado con algo perdido', pct(m => m.grad && (m.lostDot || m.lostBlock)), '| ranura', pct(m => m.slit),
  '| bloque derivado', pct(m => m.derived), '| bloque~punto <0.12', pct(m => m.dBD < .12), '| bloque~suelo <0.12', pct(m => m.dBG < .12), '| bloque~suelo <0.2', pct(m => m.dBG < .2), '| punto~suelo<0.3', pct(m => m.dDG < .3),
  '| limpia (sin degradado ni ranura)', pct(m => !m.grad && !m.slit), '| n:', [3, 4, 5, 6, 7].map(n => pct(m => m.n === n)).join(' '), '| invertida', pct(m => m.inverted));
// 2) por paleta, bloqueada, 400 semillas
console.log('paleta | colores | ternas distintas | bloques distintos | derivado% | bloque~suelo<0.2 % | bloque~punto<0.2 % | colores nunca usados');
for (let k = 0; k < pals.length; k++) {
  const M = seeds.slice(0, 400).map(s => measure(s, { palettes: pals, locked: true, lockedIdx: k, params: { bg: 'solid' } }));
  const t = new Set(M.map(m => m.roles)), b = new Set(M.map(m => m.roles.split(' ')[1]));
  const used = new Set(M.flatMap(m => m.roles.split(' ')));
  const p = f => Math.round(100 * M.filter(f).length / M.length);
  console.log(pals[k].name.padEnd(12), pals[k].colors.length, String(t.size).padStart(3), String(b.size).padStart(3), String(p(m => m.derived)).padStart(4), String(p(m => m.dBG < .2)).padStart(4), String(p(m => m.dBD < .2)).padStart(4), ' ', pals[k].colors.filter(c => !used.has(c)).length);
}
// 3) las 11 publicadas
const pub = JSON.parse(fs.readFileSync(process.argv[2] + '/data/dtkrt.json', 'utf8'));
for (const p of pub) { const r = p.recipe; const all = E.normalizePalettes(JSON.parse(fs.readFileSync(process.argv[2] + '/data/palettes.json', 'utf8')).filter(x => x.active !== false));
  const li = all.findIndex(x => x.id === r.palette.id);
  const m = measure(p.seed, { palettes: all, locked: true, lockedIdx: li, params: r.params });
  console.log('publicada', p.seed, r.palette.name, r.pal, 'n', m.n, 'degradado', m.grad, 'perdido', m.lostDot, m.lostBlock, 'ranura', !!m.slit, 'derivado', m.derived, '(aprox: paleta fijada)'); }
// 4) el paso de semilla del grid del laboratorio
const st = 0x9E3779B1; const d = (Math.imul(1664525, st) >>> 0) / 4294967296; console.log('avance de la 1ª tirada por pieza del grid del lab:', d.toFixed(5), '→ ciclo de', (1 / Math.min(d, 1 - d)).toFixed(1), 'piezas');
