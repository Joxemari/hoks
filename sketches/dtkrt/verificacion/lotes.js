/* ¿Qué piezas apartadas en los lotes cambian con la regla nueva?
 *   node lotes.js <repo> [ref=origin/main]
 * Pinta cada receta de DTKRT de data/batches.json con el algo.js de <ref> y con
 * el de la rama, tal como está escrita (sin añadirle nada), con su paleta. */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const { execFileSync } = require('child_process');
const [repo, ref = 'origin/main'] = process.argv.slice(2);
const old = execFileSync('git', ['-C', repo, 'show', ref + ':sketches/dtkrt/algo.js']).toString().replace('.DTKRT = {', '.DTKRT_REF = {');
const B = JSON.parse(fs.readFileSync(path.join(repo, 'data/batches.json'), 'utf8')); const L = Array.isArray(B) ? B : (B.batches || []);
const pals = JSON.parse(fs.readFileSync(path.join(repo, 'data/palettes.json'), 'utf8'));
const items = []; for (const bt of L) for (const it of bt.items || []) if ((it.work || it.obra) === 'dtkrt') {
  const pal = it.palColors ? { name: it.palName, colors: it.palColors } : (typeof it.palSel === 'number' ? pals[it.palSel] : pals.find(p => p.name === it.palName));
  items.push({ lote: bt.name, seed: it.seed >>> 0, format: it.format || 'square', params: it.params || {}, auto: it.palSel === 'auto', pal, publicada: !!it.published }); }
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.setContent('<canvas id=a></canvas><canvas id=b></canvas>');
  await p.addScriptTag({ path: path.join(repo, 'sketches/_engine.js') }); await p.addScriptTag({ content: old }); await p.addScriptTag({ path: path.join(repo, 'sketches/dtkrt/algo.js') });
  const r = await p.evaluate(items => { const E = HOKS; return items.map(it => { if (!it.pal) return { ...it, res: 'sin paleta' };
    const d = E.fmtDims(it.format, 600); const one = [{ ...it.pal, prob: 1 }]; const o = it.auto ? { palettes: one } : { palettes: one, locked: true, lockedIdx: 0 };
    const A = document.getElementById('a'), Bc = document.getElementById('b'); A.width = Bc.width = d.W; A.height = Bc.height = d.H;
    const ca = A.getContext('2d', { willReadFrequently: true }), cb = Bc.getContext('2d', { willReadFrequently: true });
    E.DTKRT_REF.render(ca, d.W, d.H, it.seed, { ...o, params: it.params }); E.DTKRT.render(cb, d.W, d.H, it.seed, { ...o, params: it.params });
    const x = ca.getImageData(0, 0, d.W, d.H).data, y = cb.getImageData(0, 0, d.W, d.H).data; let n = 0; for (let k = 0; k < x.length; k += 4) if (x[k] !== y[k] || x[k + 1] !== y[k + 1] || x[k + 2] !== y[k + 2]) n++;
    return { lote: it.lote, seed: it.seed, format: it.format, pal: it.pal.name, publicada: it.publicada, cambia: n ? (100 * n / (d.W * d.H)).toFixed(1) + ' % de los píxeles' : 'igual' }; }); }, items);
  for (const x of r) console.log([x.lote, x.seed, x.format, x.pal, x.publicada ? 'publicada' : 'sin publicar', x.cambia].join(' · ')); await b.close(); })();
