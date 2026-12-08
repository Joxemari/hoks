/* DTK — rejilla de círculos. El lado se sortea (1–7 celdas; en DIN, con las
 * columnas que caben de más), cada celda se juega su círculo contra un umbral y
 * cada círculo su color. Suelo plano (70 %) o degradado de cuatro esquinas
 * (30 %), con grano encima.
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

  // ── Entrada principal ───────────────────────────────────────────────────────
  // opts: { palettes, locked, lockedIdx, params:{ grainScale, grid, threshold } }
  // grid (lab): fuerza n (1–7); 0/ausente = aleatorio como producción.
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
    if (E.pickBg(seed, params, BG_GRADIENT) === 'solid') {
      ground = colors[rngBg.int(0, colors.length - 1)];
      ctx.fillStyle = ground;
      ctx.fillRect(0, 0, W, H);
    } else {
      ground = E.meshGround(E.drawMeshGradient(ctx, W, H, colors, rngBg));
    }

    // 2. Rejilla — n de 1 a 7, celda cuadrada, con el aire del sistema alrededor.
    //    Antes iba a hueso contra el borde: era la única de la casa sin margen,
    //    y con las demás retiradas del papel no leía como la misma serie.
    const n = params.grid ? params.grid : rng.int(1, 7);
    const G = E.fieldGrid(W, H, n, params);
    const { pitch, cols, rows, ox: offsetX, oy: offsetY } = G;
    const size = pitch / 1.1;                        // 10% de aire entre círculos

    // Matriz de composición (una tirada por celda, como el original).
    // ⟨esaldia:eu⟩ Zenbaki bat gelaxka bakoitzeko, atalase baten aurka; bat ere ez bada igarotzen, gertuen egon dena igarotzen da.
    // ⟨esaldia:eu⟩ Sareta ez da marrazten: irakurri egiten da.
    // ⟨esaldia:es⟩ Un número por celda contra un umbral; si ninguna lo pasa, pasa la que más cerca estuvo.
    // ⟨esaldia:es⟩ La rejilla no se dibuja: se lee.
    // ⟨esaldia:en⟩ One number per cell against a threshold; if none passes, the closest one does.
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
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      if (chance[i][j] <= threshold) said = true;
      if (chance[i][j] < mv) { mv = chance[i][j]; mi = i; mj = j; }
    }

    // 3. Círculos.
    ctx.save();
    ctx.translate(offsetX, offsetY);
    let drawn = 0;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        if (chance[i][j] <= threshold || (!said && i === mi && j === mj)) {
          const x = (i + 0.5) * pitch;
          const y = (j + 0.5) * pitch;
          // Tinta que se vea: un círculo del color del suelo no es un círculo.
          ctx.fillStyle = E.pickInk(rng, colors, ground);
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
  //
  // La rareza dice cuánto sale de verdad, medido con la regla de producción
  // (diciembre de 2026, un millón de semillas por formato, Poet fija). Antes
  // mentía: «Full · uncommon» salía en el 87 % de las piezas, 1×1 se llamaba
  // «rare» y 7×7 «uncommon» aunque los siete tamaños salen igual (1 de cada 7),
  // en horizontal «Solo» llevaba dos círculos y la global nunca decía «common».
  //
  // La escala es la común de todas las familias (E.rarityOf en _engine.js):
  // más de 1 de cada 12,5 common; de 1 de cada 33 uncommon; de 1 de cada 100
  // rare; de 1 de cada 333 superrare; por debajo, legendary. DTK tuvo unos días
  // cortes propios (1/5, 1/20, 1/100, 1/1.000). Describe la tirada de
  // producción: si en el laboratorio se fija la rejilla o el umbral, la
  // etiqueta sigue diciendo cuánto saldría eso solo.
  const rarityOf = f => E.rarityOf(f);
  const RANK = { common: 0, uncommon: 1, rare: 2, superrare: 3, legendary: 4 };
  function traits(res) {
    const cols = res.cols || res.n, rows = res.rows || res.n;
    const cells = cols * rows, pct = res.drawn / cells;
    // El tamaño: los siete salen igual. Solo es Solo si hay una celda; en un
    // pliego DIN n = 1 son dos.
    const gridLabel = cells === 1 ? 'Solo' : res.n <= 3 ? 'Small' : res.n <= 5 ? 'Medium' : 'Large';
    // Solo: 1/7 (solo en cuadrado). Small: n 2–3, 2/7; en DIN se le suma n = 1, 3/7.
    // Medium (4–5) y Large (6–7): 2/7.
    const gridR = rarityOf(cells === 1 ? 1 / 7 : (gridLabel === 'Small' && cols !== rows) ? 3 / 7 : 2 / 7);
    // La cobertura: círculos sobre celdas. La rejilla completa es lo que la
    // regla hace remoto: cada celda pasa con 0,8, así que salen todas con
    // 1/7 · 0,8^celdas — una 2×2 llena, 1 de cada 17; una 7×7, 1 de cada 390.000.
    // El resto, medido: Full 65–71 %, Scattered 12–15 %, Sparse 0,3–0,4 %.
    let coverageLabel, coverageF;
    if (cells === 1) { coverageLabel = 'Single'; coverageF = 1 / 7; }
    else if (res.drawn === cells) { coverageLabel = 'Complete'; coverageF = (1 / 7) * Math.pow(THRESHOLD, cells); }
    else if (pct > 0.7) { coverageLabel = 'Full'; coverageF = 0.65; }
    else if (pct > 0.4) { coverageLabel = 'Scattered'; coverageF = 0.12; }
    else { coverageLabel = 'Sparse'; coverageF = 0.0035; }   // medido 0,3–0,4 %
    const coverageR = rarityOf(coverageF);
    const prob = res.pal.prob != null ? res.pal.prob : 0.05;
    const palR = E.palRarity(prob);
    // La global es la de la composición —la más rara de rejilla y cobertura—.
    // La paleta lleva su propia fila: su probabilidad depende de la fecha y de
    // cuántas paletas haya activas, y eso es del motor, no de DTK.
    const overall = RANK[coverageR] >= RANK[gridR] ? coverageR : gridR;
    return {
      list: [
        { key: 'Palette',  val: res.pal.name, colors: res.pal.colors, rarity: palR },
        { key: 'Grid',     val: cols + '×' + rows + ' · ' + gridLabel, rarity: gridR },
        { key: 'Coverage', val: coverageLabel + ' · ' + res.drawn + '/' + cells + ' circles', rarity: coverageR },
      ],
      overall,
    };
  }

  (global.HOKS = global.HOKS || {}).DTK = { render, traits, THRESHOLD, BG_GRADIENT };
})(typeof window !== 'undefined' ? window : globalThis);
