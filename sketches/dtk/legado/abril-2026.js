/* DTK — la regla de abril de 2026, tal como estaba en la página antigua.
 *
 * NO es la obra de hoy: no la carga ni el laboratorio ni la web. Existe para
 * que las piezas de DTK que se publicaron en abril de 2026, cuando el código
 * vivía dentro de la página (drawCode de data/works.json), se puedan reimprimir
 * con tools/rerender.mjs: su receta apunta al hash git de este archivo.
 *
 * Es el drawCode de entonces, línea a línea, con la interfaz de un algo.js
 * (HOKS.DTK.render). Sin margen —los círculos llegan al borde—, suelo de un
 * color de la paleta y sin grano: la página antigua no lo tenía.
 * La paleta sale de la primera tirada, como entonces (getActivePalette).
 */
(function (global) {
  const E = global.HOKS;

  function render(ctx, W, H, seed, opts) {
    opts = opts || {};
    const palettes = opts.palettes || [];
    if (!palettes.length) return null;
    const rng = new E.Rng(seed);
    const pal = (opts.locked && palettes[opts.lockedIdx]) ? palettes[opts.lockedIdx] : rng.weighted(palettes);
    const colors = pal.colors;

    // Suelo: un color de la paleta.
    ctx.fillStyle = colors[rng.int(0, colors.length - 1)];
    ctx.fillRect(0, 0, W, H);

    // Rejilla n×n, n de 1 a 7, sin margen: los círculos tocan el borde.
    const n = rng.int(1, 7);
    const size = W / (n * 1.1);
    const threshold = 0.8;
    const gridW = n * size * 1.1;
    const offsetX = (W - gridW) / 2, offsetY = (H - gridW) / 2;

    const composition = [];
    for (let i = 0; i < n; i++) { composition.push([]); for (let j = 0; j < n; j++) composition[i].push(rng.next()); }

    ctx.save();
    ctx.translate(offsetX, offsetY);
    let drawn = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (composition[i][j] <= threshold) {
        ctx.fillStyle = colors[rng.int(0, colors.length - 1)];
        ctx.beginPath();
        ctx.arc((i + 0.5) * size * 1.1, (j + 0.5) * size * 1.1, size / 2, 0, Math.PI * 2);
        ctx.fill();
        drawn++;
      }
    }
    ctx.restore();
    return { pal, n, drawn };
  }

  (global.HOKS = global.HOKS || {}).DTK = { render };
})(typeof window !== 'undefined' ? window : globalThis);
