// uso: node render.js <repo> <outdir> [n=240] [size=600] [savePng=1]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [repo, out, N = '240', SIZE = '600', SAVE = '1'] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setContent('<canvas id=c></canvas>');
  await p.addScriptTag({ path: path.join(repo, 'sketches/_engine.js') });
  await p.addScriptTag({ path: path.join(repo, 'sketches/dtkrt/algo.js') });
  const pals = JSON.parse(fs.readFileSync(path.join(repo, 'data/palettes.json'), 'utf8'));
  const res = [];
  for (let i = 0; i < +N; i++) {
    const seed = (1 + i * 0x9E3779B1) >>> 0;
    const r = await p.evaluate(({ seed, pals, size, save }) => {
      const E = HOKS, active = E.normalizePalettes(pals.filter(x => x.active !== false));
      const idx = active.findIndex(x => x.name === 'Poet');
      const cv = document.getElementById('c'); cv.width = cv.height = size;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      const opts = { palettes: active, locked: true, lockedIdx: idx, params: {} };
      const ts = [];
      let o;
      for (let k = 0; k < 5; k++) { const t = performance.now(); o = E.DTKRT.render(ctx, size, size, seed, opts); ts.push(performance.now() - t); }
      ts.sort((a, b) => a - b);
      const bg = E.pickBg(seed, {}, E.DTKRT.BG_GRADIENT);
      return { seed, ms: ts[2], msFirst: ts[4], n: o.n, cols: o.cols, rows: o.rows, drawn: o.drawn, bg,
        region: [...o.region], twin: [...o.twin], accent: [...o.accent], roles: o.roles, traits: E.DTKRT.traits(o).list.map(t => t.key + ':' + t.val),
        url: cv.toDataURL('image/png') };
    }, { seed, pals, size: +SIZE, save: SAVE });
    const buf = Buffer.from(r.url.split(',')[1], 'base64'); delete r.url;
    r.i = i; r.sha = crypto.createHash('sha1').update(buf).digest('hex');
    if (SAVE === '1') fs.writeFileSync(path.join(out, String(i).padStart(3, '0') + '_' + seed + '.png'), buf);
    res.push(r);
  }
  fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify(res));
  await b.close();
  const ms = res.map(r => r.ms).sort((a, b) => a - b);
  console.log('n', res.length, 'media', (ms.reduce((a, b) => a + b) / ms.length).toFixed(2), 'mediana', ms[ms.length >> 1].toFixed(2), 'peor', ms[ms.length - 1].toFixed(2));
})();
