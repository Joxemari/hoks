/* DTKRT — el retículo con regiones. Borobilak (círculos) + karratuak (bloques).
 *
 * FUENTE ÚNICA del algoritmo: este archivo lo consume TANTO el laboratorio
 * (sketches/dtkrt/index.html) COMO la página de producción (dtkrt.html).
 *
 * Gramática: una sola malla n×n leída dos veces.
 *   · presencia  — ¿hay círculo en esta celda?      (máscara booleana, como DTK)
 *   · pertenencia — ¿esta celda es región?          (poliominó sobre la misma malla)
 * El círculo es constante; lo que varía es el suelo bajo él. Figura y fondo
 * comparten retículo: el bloque no decora, reencuadra.
 *
 * Divergencias deliberadas respecto a DTK (y por qué):
 *   · Fondo plano 7 de cada 10 veces; las otras 3, mesh gradient con la paleta
 *     entera (BG_GRADIENT). Los roles se eligen contra el suelo plano, así que
 *     sobre el degradado algún círculo o parte del bloque puede caer sobre su
 *     mismo color y no verse (lo medido: 12 % de las piezas). Es la regla, y
 *     está decidido así (diciembre de 2026): lo que no se ve lo descarta la
 *     selección, no se corrige después de tirar.
 *   · Margen: la malla se retira del borde para que el suelo sea visible.
 *   · Tres roles de color fijos (fondo / bloque / punto) elegidos por luma —
 *     si cada círculo sacara su color, la capa de región no se leería.
 *   · n ≥ 3: con menos celdas no hay región que leer.
 *
 * Canvas 2D puro. Depende de window.HOKS (_engine.js).
 *
 *   HOKS.DTKRT.render(ctx, W, H, seed, opts) → datos para traits
 *   HOKS.DTKRT.traits(res)                   → { list:[…], overall }
 */
(function (global) {
  'use strict';
  const E = global.HOKS;

  const THRESHOLD = 0.8;    // probabilidad de que un círculo exista
  const MARGIN    = 0.11;   // retiro de la malla respecto al lienzo (fracción)
  const GUTTER    = 1.1;    // paso de celda = diámetro × 1.1 (10% de aire)
  const P_INVERT  = 0.25;   // 1 de cada 4: suelo claro, punto oscuro
  const P_ACCENT  = 0.4;    // acento suelto de 1 celda
  const P_TWIN    = 0.18;   // segunda región
  const REF       = 600;    // lado corto de referencia (calibra el grano)
  const BG_GRADIENT = 30;   // % de degradado cuando el fondo va en 'auto' (el resto, plano)

  // ── La regla de diciembre de 2026 ──────────────────────────────────────────
  // Dos decisiones de Joxemari tras la depuración (sketches/dtkrt/verificacion/).
  // Las dos van a la receta por params, así que la regla de antes se repite al
  // píxel con { slit: 'touch', snap: false }.
  //
  // SLIT — si la segunda región y la celda suelta pueden nacer pegadas a la
  // región. 'touch' (antes): pueden, y entre dos masas del mismo color queda el
  // aire de la retícula, una ranura (19 % de las piezas). 'apart' (ahora): nacen
  // al menos a una celda; si su semilla cae junto a la región, no nacen. Por eso
  // salen menos: la segunda región pasa del 13 % al 8 %, la celda suelta del
  // 28 % al 17 %. No es un arreglo después de tirar: es dónde pueden nacer.
  const SLIT = 'apart';
  // SNAP — la malla en píxel entero. En horizontal el desplazamiento de la malla
  // caía a medio píxel y el bloque, que se pinta por trozos con los cantos
  // redondeados, dejaba líneas de 1 px entre trozo y trozo (188 de 300 piezas,
  // mediana 27 niveles de 255). Con la malla en píxel entero: 0. En cuadrado el
  // desplazamiento ya era entero y no cambia nada.
  const SNAP = true;

  // ── Roles de color ─────────────────────────────────────────────────────────
  // Tres papeles de la paleta ordenada por luma: suelo, bloque, punto. El bloque
  // vive entre los otros dos; si la paleta no tiene un tono intermedio con aire
  // suficiente, se deriva mezclando (una paleta de 2 colores sigue funcionando).
  function roles(rng, colors) {
    const sorted = colors.slice().sort((a, b) => E.luma(a) - E.luma(b));
    const k = sorted.length;
    const dark  = sorted.slice(0, Math.max(1, Math.ceil(k / 3)));
    const light = sorted.slice(Math.min(k - 1, Math.floor((k * 2) / 3)));

    const inverted = rng.bool(P_INVERT);
    const ground = rng.pickFrom(inverted ? light : dark);
    const dot    = rng.pickFrom(inverted ? dark  : light);

    // El bloque quiere ser un PIGMENTO de la paleta, no una mezcla: una mezcla
    // lee como veladura sucia, un color propio lee como plano. Preferimos el
    // tono intermedio con aire suficiente; si ninguno lo tiene, el que más aire
    // deje; solo se deriva cuando no queda ningún color libre (paletas de dos).
    // El aire con el PUNTO manda: el círculo se apoya en el bloque, y si ambos
    // comparten luma el círculo desaparece. El aire con el suelo es secundario
    // (si falta, la región se pierde). Sin candidato que cumpla las dos, se
    // deriva mezclando suelo y punto, a un tercio del camino desde el suelo.
    //
    // Se mide por LUMA, no por color. En las paletas de contraste de tono (Itten
    // III y IV: dos rojos y dos azules casi iguales) eso puede poner rojo sobre
    // rojo: con fondo plano, en el 2,7 % de todas las piezas los círculos o el
    // bloque casi no se ven. Decidido (diciembre de 2026): se queda; la
    // selección lo descarta.
    const lg = E.luma(ground), ld = E.luma(dot), mid = (lg + ld) / 2;
    const fit = colors.filter(c => c !== ground && c !== dot
      && Math.abs(E.luma(c) - ld) >= 0.18 && Math.abs(E.luma(c) - lg) >= 0.12);
    let block = fit.length
      ? fit.reduce((a, b) => (Math.abs(E.luma(a) - mid) <= Math.abs(E.luma(b) - mid) ? a : b))
      : null;
    const derived = !block;
    if (derived) block = E.lerpColor(ground, dot, 0.34);

    return { ground, block, dot, inverted, derived, contrast: Math.abs(ld - lg) };
  }

  // ── Región: poliominó por crecimiento ortogonal ────────────────────────────
  // Semilla + expansión a vecinos: salen barras, eles, escaleras y campos, sin
  // catálogo de formas. La forma es consecuencia de la regla, no un dibujo.
  // ⟨esaldia:eu⟩ Hazi bat, eta ondokoetara hedatzea. Ez dago forma-katalogorik.
  // ⟨esaldia:eu⟩ Barrak, eleak eta eskailerak arauaren ondorio dira, ez marrazki bat.
  // ⟨esaldia:en⟩ A seed cell, then spread to its neighbours. There is no catalogue of shapes.
  // ⟨esaldia:en⟩ Bars, ells and staircases are consequences of the rule, not a drawing.
  // ⟨gramatika⟩
  function growRegion(rng, cols, rows, howMany, occupied) {
    const region = new Set(), reached = [];
    const seedCol = rng.int(0, cols - 1), seedRow = rng.int(0, rows - 1);
    if (occupied && occupied.has(seedCol + ',' + seedRow)) return region;
    region.add(seedCol + ',' + seedRow); reached.push([seedCol, seedRow]);
    let patience = howMany * 12;
    while (region.size < howMany && patience-- > 0) {
      const [fromCol, fromRow] = reached[rng.int(0, reached.length - 1)];
      const towards = rng.int(0, 3);
      const col = fromCol + (towards === 0 ? 1 : towards === 1 ? -1 : 0);
      const row = fromRow + (towards === 2 ? 1 : towards === 3 ? -1 : 0);
      const outsideTheLattice = col < 0 || row < 0 || col >= cols || row >= rows;
      if (outsideTheLattice) continue;
      const cell = col + ',' + row;
      if (region.has(cell) || (occupied && occupied.has(cell))) continue;
      region.add(cell); reached.push([col, row]);
    }
    return region;
  }
  // ⟨/gramatika⟩

  // El bloque ocupa lo mismo que ocuparía su círculo: la celda menos el aire del
  // GUTTER. Entre dos celdas de la región ese aire se rellena —puente—, así que
  // la masa sigue siendo una, pero su contorno cae siempre a `air` de la arista
  // de la celda, igual que el del punto. Si el bloque llenara la celda entera, su
  // filo interior quedaría pegado a la retícula y el exterior recortado: el
  // bloque saldría partido de forma distinta por cada lado.
  // Cada rectángulo redondea sus dos aristas al entero, y las contiguas
  // comparten arista exacta: sin costuras.
  function paintCells(ctx, cells, pitch, air) {
    const has = (i, j) => cells.has(i + ',' + j);
    const R = (x0, y0, x1, y1) => {
      const a = Math.round(x0), b = Math.round(y0);
      ctx.fillRect(a, b, Math.round(x1) - a, Math.round(y1) - b);
    };
    for (const key of cells) {
      const [i, j] = key.split(',').map(Number);
      const x0 = i * pitch, y0 = j * pitch, x1 = x0 + pitch, y1 = y0 + pitch;
      R(x0 + air, y0 + air, x1 - air, y1 - air);                              // la celda
      if (has(i + 1, j)) R(x1 - air, y0 + air, x1 + air, y1 - air);           // puente →
      if (has(i, j + 1)) R(x0 + air, y1 - air, x1 - air, y1 + air);           // puente ↓
      if (has(i + 1, j) && has(i, j + 1) && has(i + 1, j + 1))
        R(x1 - air, y1 - air, x1 + air, y1 + air);                            // cruce
    }
  }

  // ── Entrada principal ──────────────────────────────────────────────────────
  // opts: { palettes, locked, lockedIdx, params:{ grainScale, grid, threshold } }
  function render(ctx, W, H, seed, opts) {
    opts = opts || {};
    const params = opts.params || {};
    const palettes = opts.palettes || E.normalizePalettes(E.DEFAULTS);
    const grainScale = params.grainScale == null ? 1 : params.grainScale;
    const threshold  = params.threshold  == null ? THRESHOLD : params.threshold;
    const slit = params.slit === 'touch' || params.slit === 'apart' ? params.slit : SLIT;
    const snap = params.snap == null ? SNAP : !!params.snap;
    const rng = new E.Rng(seed);

    const pal = (opts.locked && palettes[opts.lockedIdx]) ? palettes[opts.lockedIdx] : rng.weighted(palettes);
    const R = roles(rng, pal.colors);

    // 1. Suelo. Plano por diseño —figura/fondo necesita un plano estable— salvo
    //    que el laboratorio pida 'gradient'. Stream propio: la composición igual.
    const bg = E.pickBg(seed, params, BG_GRADIENT);
    if (bg === 'gradient') {
      E.drawMeshGradient(ctx, W, H, pal.colors, new E.Rng(seed ^ 0xDEADBEEF));
    } else {
      ctx.fillStyle = R.ground;
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Malla retirada del borde. La CELDA es siempre cuadrada: n celdas en el
    //    lado corto, y el lado largo se lleva las que le caben. Así el formato
    //    no añade aire, añade retículo: en vertical la misma seed no es la
    //    misma obra estirada, es la obra pensada de pie.
    //
    //    El margen ha de ser el MISMO en los cuatro lados, y eso, con la celda
    //    cuadrada, deja de ser gratis: si el retículo es n×(n+k), de S−2m=n·p y
    //    L−2m=(n+k)·p sale p=(L−S)/k. El paso lo fija k, y el margen es
    //    consecuencia — no un parámetro. Se toma la k cuyo margen cae más cerca
    //    del objetivo; con la proporción DIN eso da 4×6, 5×8, 7×11…
    //    Con el campo en 'square' no crece: se compone cuadrado y se centra en
    //    el pliego, que es otra imagen — la obra cuadrada puesta sobre un DIN.
    const n = params.grid ? params.grid : rng.int(3, 7);
    const G = E.fieldGrid(W, H, n, params);          // retículo del sistema
    const { pitch, cols, rows, ox: offX, oy: offY } = G;
    const size = pitch / GUTTER;                     // diámetro: la celda menos su aire

    // 3. Máscara de presencia (una tirada por celda).
    const composition = [];
    for (let i = 0; i < cols; i++) {
      composition.push([]);
      for (let j = 0; j < rows; j++) composition[i].push(rng.next());
    }

    // 4. Capa de pertenencia.
    const total = cols * rows;
    const target = rng.int(2, Math.max(2, Math.round(total * 0.45)));
    const region = growRegion(rng, cols, rows, target, null);
    // Con 'apart', lo que nace después no puede ocupar ni tocar lo que ya hay:
    // se le veda la celda y sus cuatro vecinas. Mismas tiradas que con 'touch'.
    const keepOff = cells => {
      if (slit !== 'apart') return cells;
      const off = new Set(cells);
      for (const k of cells) {
        const [i, j] = k.split(',').map(Number);
        off.add((i + 1) + ',' + j); off.add((i - 1) + ',' + j); off.add(i + ',' + (j + 1)); off.add(i + ',' + (j - 1));
      }
      return off;
    };
    const twin = rng.bool(P_TWIN) ? growRegion(rng, cols, rows, rng.int(2, Math.max(2, Math.round(total * 0.2))), keepOff(region)) : new Set();
    const accent = new Set();
    if (rng.bool(P_ACCENT)) {
      const ai = rng.int(0, cols - 1), aj = rng.int(0, rows - 1), key = ai + ',' + aj;
      if (!keepOff(region).has(key) && !keepOff(twin).has(key)) accent.add(key);
    }

    ctx.save();
    ctx.translate(snap ? Math.round(offX) : offX, snap ? Math.round(offY) : offY);
    ctx.fillStyle = R.block;
    // El bloque se retira de la arista de la celda el mismo aire que el
    // círculo (paintCells): la tinta —bloque o punto— arranca a la misma
    // distancia del papel y de la retícula por los cuatro lados.
    const air = (pitch - size) / 2;
    paintCells(ctx, region, pitch, air);
    paintCells(ctx, twin, pitch, air);
    paintCells(ctx, accent, pitch, air);

    // 5. Círculos — color constante: el punto no compite con la región.
    ctx.fillStyle = R.dot;
    let drawn = 0;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        if (composition[i][j] <= threshold) {
          ctx.beginPath();
          ctx.arc((i + 0.5) * pitch, (j + 0.5) * pitch, size / 2, 0, Math.PI * 2);
          ctx.fill();
          drawn++;
        }
      }
    }
    ctx.restore();

    // 6. Grano — unit mantiene su tamaño al subir a resolución de impresión.
    E.grain(ctx, W, H, pal.colors, grainScale, E.unit(W, H, REF), seed);

    return { pal, n, cols, rows, drawn, region, twin, accent, roles: R, bg };
  }

  // ── Traits ─────────────────────────────────────────────────────────────────
  // Forma de la región deducida de sus celdas: caja contenedora vs. población.
  function shapeOf(cells) {
    if (!cells.size) return 'None';
    let i0 = Infinity, i1 = -Infinity, j0 = Infinity, j1 = -Infinity;
    for (const key of cells) {
      const [i, j] = key.split(',').map(Number);
      if (i < i0) i0 = i; if (i > i1) i1 = i;
      if (j < j0) j0 = j; if (j > j1) j1 = j;
    }
    const w = i1 - i0 + 1, h = j1 - j0 + 1, c = cells.size;
    if (c === 1) return 'Solo';
    if (w === 1 || h === 1) return 'Bar';
    if (c === w * h) return 'Field';
    if (c === w + h - 1) return 'Ell';
    return 'Cluster';
  }

  // La etiqueta de rareza es la FRECUENCIA MEDIDA, no una opinión. Hasta
  // diciembre de 2026 las etiquetas se pusieron a mano y mentían: «Full» se
  // llamaba uncommon y sale en el 86 % de las piezas, 3×3 y 7×7 eran uncommon y
  // salen lo mismo que 5×5, ninguna pieza era nunca «common», y el suelo decía
  // «Dark» con un degradado debajo. Estas tablas salen de 100.000 semillas con
  // la paleta sorteada y la regla de producción (verificacion/rasgos.js las
  // vuelve a medir). En horizontal la región cabe en más celdas y cambia de
  // forma, así que tiene su propia tabla. Un valor que no está en la tabla no
  // salió ni una vez en las 100.000.
  const FREQ = {
    square: {
      Grid: { Small: 19.9, Medium: 40.2, Large: 39.9 },
      Region: { Cluster: 46.2, Ell: 22.7, Bar: 17.7, Field: 5.4, 'Twin Cluster': 3.9, 'Twin Bar': 1.9, 'Twin Ell': 1.8, 'Twin Field': 0.41 },
      Coverage: { Full: 85.7, Scattered: 14.3, Sparse: 0.06 },
      Ground: { Dark: 52.6, Gradient: 30.1, Light: 17.3 },
      Contrast: { High: 39.9, Mid: 34.6, Low: 25.5 },
    },
    long: {
      Grid: { Small: 19.9, Medium: 40.2, Large: 39.9 },
      Region: { Cluster: 62.9, Ell: 14.0, Bar: 9.9, 'Twin Cluster': 6.0, Field: 3.7, 'Twin Ell': 1.6, 'Twin Bar': 1.4, 'Twin Field': 0.38 },
      Coverage: { Full: 91.4, Scattered: 8.6, Sparse: 0.02 },
      Ground: { Dark: 52.6, Gradient: 30.1, Light: 17.3 },
      Contrast: { High: 39.9, Mid: 34.6, Low: 25.5 },
    },
  };
  // Los mismos cortes que las paletas (E.palRarity), en porcentaje.
  const rarityOf = pct => pct > 8 ? 'common' : pct > 3 ? 'uncommon' : pct > 1 ? 'rare' : pct > 0.3 ? 'superrare' : 'legendary';
  const ORDER = ['common', 'uncommon', 'rare', 'superrare', 'legendary'];
  const pctText = pct => pct == null ? 'nunca en 100.000' : pct >= 10 ? Math.round(pct) + ' %' : pct >= 1 ? pct.toFixed(1).replace('.', ',') + ' %' : String(pct).replace('.', ',') + ' %';

  function traits(res) {
    const cols = res.cols || res.n, rows = res.rows || res.n;
    const total = cols * rows;
    const T = FREQ[cols === rows ? 'square' : 'long'];
    const coveragePct = Math.round((res.drawn / total) * 100);
    const coverage = coveragePct > 70 ? 'Full' : coveragePct > 40 ? 'Scattered' : coveragePct > 0 ? 'Sparse' : 'Empty';
    // n es la decisión; las celdas del lado largo son consecuencia del formato.
    const size = res.n <= 3 ? 'Small' : res.n <= 5 ? 'Medium' : 'Large';
    const shape = (res.twin.size ? 'Twin ' : '') + shapeOf(res.region);
    const cells = res.region.size + res.twin.size + res.accent.size;
    const k = res.roles.contrast;
    const contrast = k > 0.6 ? 'High' : k > 0.3 ? 'Mid' : 'Low';
    const ground = res.bg === 'gradient' ? 'Gradient' : res.roles.inverted ? 'Light' : 'Dark';

    const t = (key, name, val) => {
      const pct = T[key][name];
      return { key, val, freq: pct == null ? null : pct, freqText: pctText(pct), rarity: rarityOf(pct == null ? 0 : pct) };
    };
    const list = [
      t('Grid', size, cols + '×' + rows + ' · ' + size),
      t('Region', shape, shape + ' · ' + cells + '/' + total),
      t('Coverage', coverage, coverage + ' · ' + coveragePct + '%'),
      t('Ground', ground, ground),
      t('Contrast', contrast, contrast),
    ];
    // La pieza es tan rara como su rasgo más raro. La paleta va aparte, con su
    // propia etiqueta: su peso depende de la fecha y del catálogo, no de DTKRT.
    const overall = list.reduce((a, x) => (ORDER.indexOf(x.rarity) > ORDER.indexOf(a) ? x.rarity : a), 'common');
    const prob = res.pal.prob != null ? res.pal.prob : 0.05;
    list.unshift({ key: 'Palette', val: res.pal.name, colors: res.pal.colors, rarity: E.palRarity(prob) });
    return { list, overall };
  }

  (global.HOKS = global.HOKS || {}).DTKRT = { render, traits, THRESHOLD, MARGIN, BG_GRADIENT, SLIT, SNAP, FREQ };
})(typeof window !== 'undefined' ? window : globalThis);
