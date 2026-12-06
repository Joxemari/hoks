const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const repo = process.argv[2];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); await p.setContent('<canvas id=c></canvas>');
  await p.addScriptTag({ path: path.join(repo, 'sketches/_engine.js') }); await p.addScriptTag({ path: path.join(repo, 'sketches/dtkrt/algo.js') });
  const pals = JSON.parse(fs.readFileSync(path.join(repo, 'data/palettes.json'), 'utf8'));
  const out = await p.evaluate(({ pals }) => {
    const E = HOKS, active = E.normalizePalettes(pals.filter(x => x.active !== false)), idx = active.findIndex(x => x.name === 'Poet');
    const cv = document.getElementById('c'); const res = {};
    const stat = a => { a = a.slice().sort((x, y) => x - y); return { media: +(a.reduce((x, y) => x + y) / a.length).toFixed(1), mediana: +a[a.length >> 1].toFixed(1), peor: +a[a.length - 1].toFixed(1), n: a.length }; };
    for (const [name, W, N] of [['600', 600, 240], ['760', 760, 240], ['A3 3508', 3508, 12]]) {
      cv.width = cv.height = W; const ctx = cv.getContext('2d', { willReadFrequently: true });
      const all = [], flat = [], grad = [], parts = { fondo: [], formas: [], grano: [] };
      for (let i = 0; i < N; i++) { const seed = (1 + i * 0x9E3779B1) >>> 0; const o = { palettes: active, locked: true, lockedIdx: idx, params: {} };
        let best = 1e9; for (let k = 0; k < 3; k++) { const t = performance.now(); E.DTKRT.render(ctx, W, W, seed, o); best = Math.min(best, performance.now() - t); }
        all.push(best); (E.pickBg(seed, {}, 30) === 'gradient' ? grad : flat).push(best);
        // por partes: se cronometra cada función del motor por separado
        const g = E.grain, m = E.drawMeshGradient; let tg = 0, tm = 0;
        E.grain = function () { const t = performance.now(); g.apply(this, arguments); tg += performance.now() - t; };
        E.drawMeshGradient = function () { const t = performance.now(); const r = m.apply(this, arguments); tm += performance.now() - t; return r; };
        const t = performance.now(); E.DTKRT.render(ctx, W, W, seed, o); const tot = performance.now() - t; E.grain = g; E.drawMeshGradient = m;
        parts.grano.push(tg); parts.fondo.push(tm); parts.formas.push(tot - tg - tm);
      }
      res[name] = { todas: stat(all), plano: stat(flat), degradado: stat(grad), grano: stat(parts.grano), mesh: stat(parts.fondo), formas: stat(parts.formas) };
    }
    return res;
  }, { pals });
  console.log(JSON.stringify(out, null, 1)); await b.close();
})();
