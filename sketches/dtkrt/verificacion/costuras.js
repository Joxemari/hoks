const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const repo = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.setContent('<canvas id=c></canvas>');
  await p.addScriptTag({ path: path.join(repo, 'sketches/_engine.js') }); await p.addScriptTag({ path: path.join(repo, 'sketches/dtkrt/algo.js') });
  const pals = JSON.parse(fs.readFileSync(path.join(repo, 'data/palettes.json'), 'utf8'));
  const out = await p.evaluate(({ pals }) => { const E = HOKS, a = E.normalizePalettes(pals.filter(x => x.active !== false)), idx = a.findIndex(x => x.name === 'Poet');
    E.grain = () => {}; const res = {};
    for (const [name, fmt, S, N] of [['cuadrado 600', 'square', 600, 240], ['cuadrado 760', 'square', 760, 240], ['horizontal 600', 'horizontal', 600, 240], ['horizontal 760', 'horizontal', 760, 240], ['horizontal A3', 'horizontal', 3508, 24], ['cuadrado A3', 'square', 3508, 24]]) {
      const d = E.fmtDims(fmt, S); if (name === 'horizontal A3') { d.W = 4961; d.H = 3508; }
      const c = document.getElementById('c'); c.width = d.W; c.height = d.H; const ctx = c.getContext('2d', { willReadFrequently: true });
      let bad = 0, withBlock = 0; const ex = []; const margins = {};
      for (let i = 0; i < N; i++) { const seed = (1 + i * 0x9E3779B1) >>> 0;
        const r = E.DTKRT.render(ctx, d.W, d.H, seed, { palettes: a, locked: true, lockedIdx: idx, params: { bg: 'solid', threshold: -1 } });   // sin círculos: solo suelo y bloque
        const G = E.fieldGrid(d.W, d.H, r.n, {}); margins[r.n] = (G.margin / Math.min(d.W, d.H) * 100).toFixed(1) + '% ' + G.cols + 'x' + G.rows;
        const img = ctx.getImageData(0, 0, d.W, d.H).data; const [br, bg, bb] = E.hexToRgb(r.roles.block), [gr, gg, gb] = E.hexToRgb(r.roles.ground);
        // costura = píxel que no es ni bloque ni suelo, con bloque puro a izquierda y derecha (o arriba y abajo) a 2 px
        const isB = k => img[k] === br && img[k + 1] === bg && img[k + 2] === bb, isG = k => img[k] === gr && img[k + 1] === gg && img[k + 2] === gb;
        let seam = 0; const step = S > 1000 ? 3 : 1;
        for (let y = 2; y < d.H - 2; y += step) for (let x = 2; x < d.W - 2; x++) { const k = (y * d.W + x) * 4; if (isB(k) || isG(k)) continue;
          if ((isB(k - 8) && isB(k + 8)) || (isB(k - 8 * d.W) && isB(k + 8 * d.W))) seam++; }
        if (seam > 20) { bad++; if (ex.length < 8) ex.push(i + 1); } }
      res[name] = { piezas: N, conCostura: bad, ejemplos: ex, margenPorN: margins };
    } return res; }, { pals });
  console.log(JSON.stringify(out, null, 1)); await b.close(); })();
