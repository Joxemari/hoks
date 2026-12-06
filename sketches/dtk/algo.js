/* DTK — rejilla n×n de círculos (Borobilak) sobre mesh gradient, con grano.
 *
 * FUENTE ÚNICA del algoritmo: este archivo lo consumen TANTO el laboratorio
 * (sketches/dtk/index.html) COMO la página de producción (dtk.html).
 * Si arreglas algo aquí, se arregla en todas partes.
 *
 * Porte FIEL del motor que vivía inline en dtk.html — mismo orden de consumo
 * del RNG, mismos números. Con dos correcciones posteriores, y las dos se ven en
 * el papel: la tinta ya no puede salir del color del suelo (E.pickInk) y la
 * rejilla siempre deja una marca. El stream no se mueve —misma cuenta de
 * tiradas—, pero una seed de antes de esto puede dar otra imagen: justo las que
 * salían en blanco, que eran el 5,0% en cuadrado.
 *
 * Canvas 2D puro. Depende de window.HOKS (_engine.js).
 *
 *   HOKS.DTK.render(ctx, W, H, seed, opts) → { pal, n, drawn }
 *   HOKS.DTK.traits(res)                   → { list:[…], overall }
 */
(function (global) {
  'use strict';
  const E = global.HOKS;

  const THRESHOLD = 0.8;   // probabilidad de que un círculo exista (composition <= threshold dibuja)
  const REF = 600;          // lado corto de referencia (calibra el grano)
  const BG_GRADIENT = 30;   // % de degradado cuando el fondo va en 'auto' (el resto, plano)
  const GRID_STREAM = 0x6D1D0C7A;   // stream aparte del re-sorteo de n (params.gridMin)

  // ── Entrada principal ───────────────────────────────────────────────────────
  // opts: { palettes, locked, lockedIdx, params:{ grainScale, grid, threshold,
  //         gridMin, inkMesh, gap } }
  // grid (lab): fuerza n (1–7); 0/ausente = aleatorio como producción.
  //
  // Tres correcciones APAGADAS por defecto (diciembre de 2026, ver
  // verificacion/README.md). Sin ellas el render es el de siempre, píxel a píxel;
  // con ellas, la pieza que no tenía el defecto sale idéntica y solo cambia la que
  // lo tenía — el stream del rng no se mueve en ninguna de las tres.
  //   gridMin (1–7, defecto 1): la rejilla más pequeña que puede salir. Si la
  //     tirada cae por debajo, n se vuelve a sortear entre gridMin y 7 en un
  //     stream aparte; el reparto queda uniforme en ese tramo.
  //   inkMesh (bool): sobre degradado de verdad, la tinta de cada círculo se mide
  //     contra el suelo que tiene debajo ESE círculo (centro y cuatro puntos del
  //     disco), no contra nada. Misma tirada, mismo salto que pickInk.
  //   gap (bool): la rejilla llena deja un hueco — no pasa la celda que más lejos
  //     estuvo del umbral. Es el espejo de «siempre deja una marca»: sin ausencia
  //     no hay lectura, hay un patrón.
  function render(ctx, W, H, seed, opts) {
    opts = opts || {};
    const params = opts.params || {};
    const palettes = opts.palettes || E.normalizePalettes(E.DEFAULTS);
    const grainScale = params.grainScale == null ? 1 : params.grainScale;
    const threshold  = params.threshold  == null ? THRESHOLD : params.threshold;
    const rng = new E.Rng(seed);

    // Paleta: fijada manualmente o elegida por peso (consume 1 tirada del rng).
    const pal = (opts.locked && palettes[opts.lockedIdx]) ? palettes[opts.lockedIdx] : rng.weighted(palettes);
    const colors = pal.colors;

    // 1. Mesh gradient de fondo (stream RNG independiente, como el original).
    // Fondo: mesh gradient (lo propio de la obra) o plano si el laboratorio pide
    // 'solid'. Se sortea en su propio stream, así la composición no se entera.
    const rngBg = new E.Rng(seed ^ 0xDEADBEEF);
    let ground = null;                               // el suelo, cuando es un color y no un degradado
    let corners = null;                              // las cuatro esquinas, cuando es un degradado
    if (E.pickBg(seed, params, BG_GRADIENT) === 'solid') {
      ground = colors[rngBg.int(0, colors.length - 1)];
      ctx.fillStyle = ground;
      ctx.fillRect(0, 0, W, H);
    } else {
      corners = E.drawMeshGradient(ctx, W, H, colors, rngBg);
      ground = E.meshGround(corners);
    }
    // Degradado de verdad: no hay UN suelo, hay el que le toca a cada círculo.
    const meshInk = !!params.inkMesh && corners && !ground;

    // 2. Rejilla — n de 1 a 7, celda cuadrada, con el aire del sistema alrededor.
    //    Antes iba a hueso contra el borde: era la única de la casa sin margen,
    //    y con las demás retiradas del papel no leía como la misma serie.
    let n = params.grid ? params.grid : rng.int(1, 7);
    const gridMin = Math.max(1, Math.min(7, parseInt(params.gridMin, 10) || 1));
    if (!params.grid && n < gridMin) {
      n = gridMin + Math.floor(E.hash01((seed ^ GRID_STREAM) >>> 0) * (8 - gridMin));
    }
    const G = E.fieldGrid(W, H, n, params);
    const { pitch, cols, rows, ox: offsetX, oy: offsetY } = G;
    const size = pitch / 1.1;                        // 10% de aire entre círculos

    // Matriz de composición (una tirada por celda, como el original).
    // ⟨esaldia:eu⟩ Zenbaki bat gelaxka bakoitzeko, eta atalase bat. Ez dago beste erabakirik.
    // ⟨esaldia:eu⟩ Sareta ez da marrazten: irakurri egiten da.
    // ⟨esaldia:en⟩ One number per cell, and a threshold. There is no other decision.
    // ⟨esaldia:en⟩ The grid is not drawn: it is read.
    // ⟨gramatika⟩
    const chance = [];
    for (let col = 0; col < cols; col++) {
      chance.push([]);
      for (let row = 0; row < rows; row++) chance[col].push(rng.next());
    }
    // ⟨/gramatika⟩

    // La rejilla siempre dice algo. Si NINGUNA celda pasa el umbral no hay
    // lectura, hay una hoja en blanco — y con n=1 en cuadrado eso es una sola
    // moneda al aire: salía el 2,9% de las veces, no una vez entre mil. Pasa
    // entonces la celda que más cerca estuvo. El sistema cede antes que dejar de
    // hablar, igual que PLLS cede al colocar.
    let mi = 0, mj = 0, mv = Infinity, said = false;
    let xi = -1, xj = -1, xv = -Infinity, passed = 0;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      if (chance[i][j] <= threshold) { said = true; passed++; }
      if (chance[i][j] < mv) { mv = chance[i][j]; mi = i; mj = j; }
      if (chance[i][j] > xv) { xv = chance[i][j]; xi = i; xj = j; }
    }
    // Y lo contrario (params.gap): si pasan TODAS, calla la que más lejos estuvo.
    // Por debajo de cuatro celdas no hay hueco que dejar: sería quedarse en una marca.
    const gap = !!params.gap && passed === cols * rows && cols * rows >= 4;

    // 3. Círculos.
    ctx.save();
    ctx.translate(offsetX, offsetY);
    let drawn = 0;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        if (chance[i][j] <= threshold || (!said && i === mi && j === mj)) {
          const x = (i + 0.5) * pitch;
          const y = (j + 0.5) * pitch;
          // El hueco gasta su tirada de color igual: así los demás círculos
          // conservan el suyo y la pieza es la misma con un círculo menos.
          if (gap && i === xi && j === xj) { rng.next(); continue; }
          // Tinta que se vea: un círculo del color del suelo no es un círculo.
          let under = ground;
          if (meshInk) {
            const r = size * 0.3, X = offsetX + x, Y = offsetY + y;
            under = [[0, 0], [-r, -r], [r, -r], [-r, r], [r, r]].map(d =>
              E.meshAt(corners, (X + d[0]) / (W - 1), (Y + d[1]) / (H - 1)));
          }
          ctx.fillStyle = E.pickInk(rng, colors, under);
          ctx.beginPath();
          ctx.arc(x, y, size / 2, 0, Math.PI * 2);
          ctx.fill();
          drawn++;
        }
      }
    }
    ctx.restore();

    // 4. Grano (los defaults del engine a escala 1 son los números del original).
    //    unit mantiene el tamaño del grano al subir a resolución de impresión.
    E.grain(ctx, W, H, colors, grainScale, E.unit(W, H, REF), seed);

    return { pal, n, cols, rows, drawn };
  }

  // Traits + rareza global a partir de un resultado de render().
  function traits(res) {
    const cols = res.cols || res.n, rows = res.rows || res.n;
    const total = cols * rows;
    const coveragePct = Math.round((res.drawn / total) * 100);
    // Ya no hay 'Empty': la rejilla siempre deja una marca, así que la cobertura
    // cero no existe. Declararla legendaria mientras salía el 2,9% de las veces
    // era, además, describir como improbable lo que pasaba cada treinta piezas.
    const coverageLabel = coveragePct > 70 ? 'Full' : coveragePct > 40 ? 'Scattered' : 'Sparse';
    const coverageR = coveragePct > 70 ? 'uncommon' : 'common';
    const gridLabel = res.n === 1 ? 'Solo' : res.n <= 3 ? 'Small' : res.n <= 5 ? 'Medium' : 'Large';
    const gridR = res.n === 1 ? 'rare' : res.n === 7 ? 'uncommon' : 'common';
    const prob = res.pal.prob != null ? res.pal.prob : 0.05;
    const palR = E.palRarity(prob);
    // Fórmula del original: grid uncommon pesa 0.6 (no 0.7); coverage legendary no pondera.
    const score = prob
      * (gridR === 'rare' ? 0.3 : gridR === 'uncommon' ? 0.6 : 1)
      * (coverageR === 'rare' ? 0.3 : coverageR === 'uncommon' ? 0.7 : 1);
    const overall = score > 0.06 ? 'common' : score > 0.025 ? 'uncommon' : score > 0.008 ? 'rare' : score > 0.002 ? 'superrare' : 'legendary';
    return {
      list: [
        { key: 'Palette',  val: res.pal.name, colors: res.pal.colors, rarity: palR },
        { key: 'Grid',     val: cols + '×' + rows + ' · ' + gridLabel, rarity: gridR },
        { key: 'Coverage', val: coverageLabel + ' · ' + coveragePct + '%', rarity: coverageR },
      ],
      overall,
    };
  }

  (global.HOKS = global.HOKS || {}).DTK = { render, traits, THRESHOLD, BG_GRADIENT };
})(typeof window !== 'undefined' ? window : globalThis);
