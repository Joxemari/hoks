/* ¿La regla de antes sigue saliendo igual al píxel?
 *
 *   node igual.js <repo> [n=300] [ref=origin/main]
 *
 * Pinta n semillas en cuadrado, vertical y horizontal, con Poet fija y con la
 * paleta sorteada, dos veces: con el algo.js de <ref> (sacado de git) y con el
 * de la rama pasando la regla de antes { slit:'touch', snap:false }. Cuenta las
 * idénticas al píxel, grano incluido. Requiere Playwright (NODE_PATH=$(npm root -g)).
 * Con --nueva compara la regla nueva contra <ref> y cuenta cuántas cambian. */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const { execFileSync } = require('child_process');
const args = process.argv.slice(2).filter(a => !a.startsWith('--')), nueva = process.argv.includes('--nueva');
const [repo, N = '300', ref = 'origin/main'] = args;
const old = execFileSync('git', ['-C', repo, 'show', ref + ':sketches/dtkrt/algo.js']).toString().replace('.DTKRT = {', '.DTKRT_REF = {');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); await p.setContent('<canvas id=a></canvas><canvas id=b></canvas>');
  await p.addScriptTag({ content: execFileSync('git', ['-C', repo, 'show', ref + ':sketches/_engine.js']).toString() });
  await p.addScriptTag({ content: old }); await p.addScriptTag({ path: path.join(repo, 'sketches/dtkrt/algo.js') });
  const pals = JSON.parse(fs.readFileSync(path.join(repo, 'data/palettes.json'), 'utf8'));
  const r = await p.evaluate(({ pals, N, nueva }) => {
    const E = HOKS, a = E.normalizePalettes(pals.filter(x => x.active !== false)), poet = a.findIndex(x => x.name === 'Poet'); const out = {};
    for (const fmt of ['square', 'vertical', 'horizontal']) for (const pal of ['Poet', 'sorteada']) {
      const d = E.fmtDims(fmt, 600); let same = 0; const diff = [];
      for (let i = 0; i < N; i++) {
        const s = E.seedMix(i * 2654435761 + 977);
        const o = pal === 'Poet' ? { palettes: a, locked: true, lockedIdx: poet } : { palettes: a };
        const A = document.getElementById('a'), B = document.getElementById('b'); A.width = B.width = d.W; A.height = B.height = d.H;
        const ca = A.getContext('2d', { willReadFrequently: true }), cb = B.getContext('2d', { willReadFrequently: true });
        E.DTKRT_REF.render(ca, d.W, d.H, s, { ...o, params: {} });
        E.DTKRT.render(cb, d.W, d.H, s, { ...o, params: nueva ? {} : { slit: 'touch', snap: false } });
        const x = ca.getImageData(0, 0, d.W, d.H).data, y = cb.getImageData(0, 0, d.W, d.H).data;
        let ok = true; for (let k = 0; k < x.length; k++) if (x[k] !== y[k]) { ok = false; break; }
        ok ? same++ : diff.push(s);
      }
      out[fmt + ' · ' + pal] = { iguales: same, de: N, distintas: diff.slice(0, 5) };
    }
    return out;
  }, { pals, N: +N, nueva });
  let tot = 0, eq = 0; for (const k in r) { tot += r[k].de; eq += r[k].iguales; console.log(k.padEnd(24), r[k].iguales + ' de ' + r[k].de, r[k].distintas.length ? 'p.ej. ' + r[k].distintas.join(' ') : ''); }
  console.log((nueva ? 'regla nueva frente a ' : 'regla de antes frente a ') + ref + ': ' + eq + ' de ' + tot + ' idénticas al píxel');
  await b.close();
})();
