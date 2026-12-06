/* KRRTK — subdivisión recursiva de cuadrados sobre mesh gradient, con grano.
 *
 * FUENTE ÚNICA del algoritmo: este archivo lo consumen TANTO el laboratorio
 * (sketches/krrtk/index.html) COMO la página de producción (krrtk.html).
 * Si arreglas algo aquí, se arregla en todas partes.
 *
 * Porte FIEL del motor que vivía inline en krrtk.html — mismo orden de
 * consumo del RNG, mismos números. Con una corrección posterior: sobre suelo
 * plano la tinta ya no puede salir del color del suelo (E.pickInk). Misma cuenta
 * de tiradas, pero una seed en la que algún cuadrado caía en el suelo da ahora
 * otra imagen — y esa era la mayoría.
 * Nota: la subdivisión descarta el 4º hijo de cada división (el splice del
 * original). No es un bug a arreglar: es la firma visual de la serie.
 *
 * Canvas 2D puro. Depende de window.HOKS (_engine.js).
 *
 *   HOKS.KRRTK.render(ctx, W, H, seed, opts) → { pal, squares, drawCount, depthLevel, coveragePct }
 *   HOKS.KRRTK.traits(res)                   → { list:[…], overall }
 */
(function (global) {
  'use strict';
  const E = global.HOKS;

  const THRESHOLD  = 0.6;   // probabilidad de NO dibujar un cuadrado (rng.next() > threshold dibuja)
  const RECT_ALPHA = 0.61;  // 155/255 — cuadrados semitransparentes sobre el gradiente
  const REF        = 600;   // lado corto de referencia (calibra el grano)
  const BG_GRADIENT = 30;   // % de degradado cuando el fondo va en 'auto' (el resto, plano)
  const P_WIDE     = 0.5;   // en DIN: un campo con mucho aire vs dos ceñidos
  // Depuración (dic 2026), PENDIENTES DE APROBAR: apagadas, la obra es la de siempre.
  //   STRUCT_MIN — cada campo enseña su subdivisión: si no sale ni el cuadrado
  //                grande ni ningún mediano, pasa el mediano que más cerca estuvo.
  //   INK_OVER   — la tinta se mide contra lo que de verdad tiene debajo (suelo,
  //                degradado y cuadrados ya pintados), no solo contra el suelo plano.
  //   SNAP       — los cantos de los cuadrados caen en píxeles enteros. En un
  //                pliego DIN el paso del retículo no es entero y dos cuadrados
  //                vecinos dejaban entre los dos una línea de un píxel.
  // Evaluadas sobre 600 seeds y hojas de contactos (ver verificacion/README.md):
  //   STRUCT_MIN admite true (todos los campos) o 'pocos' (solo hojas de uno o
  //   dos campos: en un mosaico de seis la estructura ya la dan los vecinos y
  //   forzarla cambia cuatro de cada diez piezas sin que se note).
  //   INK_OVER admite true (el umbral del sistema, 0,08) o 'suave' (INK_SOFT):
  //   solo lo que de verdad no se ve. Con 0,08 se recolorea también el tono
  //   sobre tono que sí se lee —un cuadrado sobre su propio color—, que es de
  //   lo mejor que hace la transparencia en esta obra.
  const STRUCT_MIN = false;
  const INK_OVER   = false;
  const INK_SOFT   = 0.05;  // ×0,61 de opacidad = 0,03 de salto en el píxel: por debajo no hay borde
  const SNAP       = false;

  // ── Entrada principal ───────────────────────────────────────────────────────
  // opts: { palettes, locked, lockedIdx, params:{ grainScale, threshold, rectAlpha } }
  function render(ctx, W, H, seed, opts) {
    opts = opts || {};
    const params = opts.params || {};
    const palettes = opts.palettes || E.normalizePalettes(E.DEFAULTS);
    const grainScale = params.grainScale == null ? 1 : params.grainScale;
    const threshold  = params.threshold  == null ? THRESHOLD  : params.threshold;
    const rectAlpha  = params.rectAlpha  == null ? RECT_ALPHA : params.rectAlpha;
    const structMinP = params.structMin  == null ? STRUCT_MIN : params.structMin;
    const inkOverP   = params.inkOver    == null ? INK_OVER   : params.inkOver;
    const inkOver    = !!inkOverP && inkOverP !== 'off';
    const inkMin     = inkOverP === 'suave' ? INK_SOFT : E.INK_MIN;
    const snap       = params.snap == null ? SNAP : (!!params.snap && params.snap !== 'off');
    const rng = new E.Rng(seed);

    // Paleta: fijada manualmente o elegida por peso (consume 1 tirada del rng).
    const pal = (opts.locked && palettes[opts.lockedIdx]) ? palettes[opts.lockedIdx] : rng.weighted(palettes);
    const colors = pal.colors;

    // El campo de subdivisión es CUADRADO — la unidad de la serie es el cuadrado,
    // y partirlo en cuatro solo tiene sentido si lo es. Para llenar un pliego DIN
    // no se estira: se REPITE. Un campo en cuadrado; en vertical y horizontal,
    // una rejilla de campos, más numerosos a lo largo.
    //
    // El margen ha de ser el mismo en los cuatro lados, y eso fija el tamaño de
    // la unidad: con n campos en el lado corto y n+k en el largo, de S−2m=n·p y
    // L−2m=(n+k)·p sale p=(L−S)/k. Se toma el par (n,k) cuyo margen cae más
    // cerca del objetivo. La serialidad se hace explícita: el mismo sistema
    // dicho más veces, que es de lo que iba la serie.
    // n = campos en el lado corto. No se fija a mano: se elige el que deja el
    // margen más cerca del del sistema, porque con la unidad cuadrada el margen
    // no es un parámetro sino una consecuencia — y con UN campo el pliego DIN
    // obliga a un 29%, el doble que sus hermanas. Así KRRTK, DTK y DTKRT se
    // retiran del papel lo mismo y leen como una sola serie.
    // El laboratorio lo fuerza con fieldsShort cuando interesa mirar otra cosa.
    // Dos lecturas del mismo pliego, y las dos son la obra: UN campo grande con
    // mucho aire alrededor, o DOS campos más pequeños ceñidos al papel. Con la
    // unidad cuadrada el margen no se elige, se deduce —29% con uno, 8,6% con
    // dos—, así que elegir cuántos campos ES elegir cuánto aire. Lo decide la
    // tirada, como el resto de la obra; el laboratorio lo fuerza con fieldsShort.
    // Se sortea siempre, aunque en cuadrado no se use: así el stream no depende
    // del formato más de lo imprescindible.
    const wide = rng.bool(P_WIDE);
    const squareSheet = Math.abs(W - H) < 1 || E.fieldMode(params) === 'square';
    const n = params.fieldsShort ? Math.max(1, params.fieldsShort)
            : squareSheet ? 1 : (wide ? 1 : 2);
    const G = E.fieldGrid(W, H, n, params);
    const { pitch: side, cols, rows, ox, oy } = G;

    // 1. Mesh gradient de fondo (stream RNG independiente, como el original).
    // Fondo: mesh gradient (lo propio de la obra) o plano si el laboratorio pide
    // 'solid'. Se sortea en su propio stream, así la composición no se entera.
    const rngBg = new E.Rng(seed ^ 0xDEADBEEF);
    let ground = null;                               // el suelo, cuando es un color y no un degradado
    let corners = null;                              // las esquinas del degradado, si lo hay
    if (E.pickBg(seed, params, BG_GRADIENT) === 'solid') {
      ground = colors[rngBg.int(0, colors.length - 1)];
      ctx.fillStyle = ground;
      ctx.fillRect(0, 0, W, H);
    } else {
      corners = E.drawMeshGradient(ctx, W, H, colors, rngBg);
      ground = E.meshGround(corners);
    }

    // 2. Construir cuadrados (algoritmo KRRTK fiel, splice incluido). Cada campo
    //    de la rejilla se subdivide por su cuenta: el sistema no sabe que hay
    //    otros, y por eso ninguno repite al de al lado.
    const squares = [], toDraw = [], roll = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
  // ⟨esaldia:eu⟩ Karratu bat, behin eta berriz, zatitu ala ez erabakitzen.
  // ⟨esaldia:eu⟩ Lauetan zatitzen da, eta laugarrena beti botatzen: hutsune hori da serieak esaten duena.
  // ⟨esaldia:en⟩ A square deciding, again and again, whether to divide.
  // ⟨esaldia:en⟩ It splits in four and always discards the fourth: that missing quarter is what the series says.
        // ⟨gramatika⟩
        // Tinta que se vea: sobre suelo plano, un cuadrado del color del suelo no
        // es un cuadrado — y con pocos cuadrados dibujados se llevaba la obra
        // entera (1,5% de piezas invisibles en cuadrado). Consume la misma
        // tirada, así que la subdivisión no se entera.
        const anyColour = () => E.pickInk(rng, colors, ground);
        const field = [{ x: col * side, y: row * side, size: side, color: anyColour() }];
        let pending = 0;
        while (pending < field.length) {
          const square = field[pending];
          const bigEnoughToDivide = square.size > side / 4;
          if (bigEnoughToDivide) {
            const half = square.size / 2;
            field.push(
              { x: square.x,        y: square.y,        size: half, color: anyColour() },
              { x: square.x + half, y: square.y,        size: half, color: anyColour() },
              { x: square.x,        y: square.y + half, size: half, color: anyColour() },
              { x: square.x + half, y: square.y + half, size: half, color: anyColour() }
            );
            field.pop();                       // discard the fourth child
          }
          pending++;
        }
        // ⟨/gramatika⟩
        for (const sq of field) squares.push(sq);
        for (let i = 0; i < field.length; i++) { const v = rng.next(); roll.push(v); toDraw.push(v > threshold); }
      }
    }
    // Cada campo son 13 cuadrados en el mismo orden: 0 el grande, 1–3 los
    // medianos, 4–12 los pequeños (de tres en tres, hijos del mediano 1, 2 y 3).
    const PER = 13;
    const parentOf = j => j === 0 ? -1 : j <= 3 ? 0 : 1 + Math.floor((j - 4) / 3);

    // STRUCT_MIN — la subdivisión tiene que leerse. Sin el grande ni ningún
    // mediano quedan pequeños sueltos y la regla no se ve: pasa el mediano que más
    // cerca estuvo del umbral. No tira dados: usa las tiradas que ya había, así
    // que una seed que ya enseñaba su estructura sale idéntica al píxel.
    const structMin = structMinP === 'pocos' ? cols * rows <= 2 : (!!structMinP && structMinP !== 'off');
    if (structMin) {
      for (let f = 0; f * PER < toDraw.length; f++) {
        const b = f * PER;
        if (toDraw[b] || toDraw[b + 1] || toDraw[b + 2] || toDraw[b + 3]) continue;
        let m = b + 1;
        for (let k = b + 2; k <= b + 3; k++) if (roll[k] > roll[m]) m = k;
        toDraw[m] = true;
      }
    }

    // La obra siempre deja una marca. Que ningún cuadrado pase el umbral es raro
    // —una de cada tres mil— pero no imposible, y entonces no hay subdivisión que
    // leer: hay papel. Pasa el que más cerca estuvo.
    if (!toDraw.some(Boolean) && roll.length) {
      let m = 0;
      for (let i = 1; i < roll.length; i++) if (roll[i] > roll[m]) m = i;
      toDraw[m] = true;
    }
    const drawCount = toDraw.filter(Boolean).length;
    const a0 = side;   // lado del campo: la profundidad se mide contra él

    // INK_OVER — la tinta tiene que verse sobre lo que tiene DEBAJO, no solo
    // sobre el suelo plano. Es la regla de E.pickInk —el color de la tinta a más
    // de un borde (E.INK_MIN) de lo de debajo—, con lo de debajo de verdad: el
    // suelo o el degradado en ese punto, con los cuadrados mayores ya pintados
    // encima (los hermanos no se solapan). Mismo número que el resto del sistema;
    // con la transparencia del 61%, en el píxel queda un salto de ~0,05. Se mira en las cuatro esquinas y el centro, porque sobre un
    // degradado el fondo cambia dentro del propio cuadrado.
    // Como E.pickInk: no tira dados, avanza por la paleta desde el color que salió
    // hasta el primero que se vea. Si ninguno se ve en todo el cuadrado, el que
    // más se separe en su peor punto: el sistema cede antes que dejar de hablar.
    if (inkOver) {
      const rgb = h => E.hexToRgb(h);
      const over = (ink, below) => below.map((v, k) => rectAlpha * ink[k] + (1 - rectAlpha) * v);
      const dist = (a, b) => (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2])) / 765;
      const flat = ground && !Array.isArray(ground) ? rgb(ground) : null;
      const baseAt = (px, py) => flat ? flat.slice()
        : corners ? rgb(E.meshAt(corners, px / Math.max(1, W - 1), py / Math.max(1, H - 1)))
        : rgb(ground[0]);
      const below = new Array(squares.length);        // lo de debajo de cada cuadrado, en sus 5 puntos
      for (let i = 0; i < squares.length; i++) {
        const f = Math.floor(i / PER) * PER, j = i - f, p = parentOf(j);
        const sq = squares[i], x0 = ox + sq.x, y0 = oy + sq.y, e = sq.size * 0.02;
        const pts = [[x0 + e, y0 + e], [x0 + sq.size - e, y0 + e], [x0 + e, y0 + sq.size - e],
                     [x0 + sq.size - e, y0 + sq.size - e], [x0 + sq.size / 2, y0 + sq.size / 2]];
        // Debajo: el fondo, y encima la cadena de antepasados pintados, del mayor al menor.
        const chain = [];
        for (let q = p; q >= 0; q = parentOf(q)) if (toDraw[f + q]) chain.unshift(f + q);
        below[i] = pts.map(([px, py]) => chain.reduce((c, a) => over(rgb(squares[a].color), c), baseAt(px, py)));
        if (!toDraw[i]) continue;
        const worst = c => Math.min(...below[i].map(b => dist(rgb(c), b)));
        const start = colors.indexOf(sq.color);
        let pick = null, best = sq.color;
        for (let k = 0; k < colors.length && !pick; k++) {
          const c = colors[(start + k) % colors.length];
          if (worst(c) > inkMin) pick = c;
          else if (worst(c) > worst(best)) best = c;
        }
        sq.color = pick || best;                       // los descendientes ya miden contra este
      }
    }

    // 3. Dibujar cuadrados con alpha sobre el gradiente.
    for (let i = 0; i < squares.length; i++) {
      if (!toDraw[i]) continue;
      const [r, g, b] = E.hexToRgb(squares[i].color);
      ctx.fillStyle = `rgba(${r},${g},${b},${rectAlpha})`;
      const x0 = ox + squares[i].x, y0 = oy + squares[i].y, sz = squares[i].size;
      if (snap) {
        const X0 = Math.round(x0), Y0 = Math.round(y0);
        ctx.fillRect(X0, Y0, Math.round(x0 + sz) - X0, Math.round(y0 + sz) - Y0);
      } else ctx.fillRect(x0, y0, sz, sz);
    }

    // 4. Grano (los defaults del engine a escala 1 son los números del original).
    //    unit mantiene el tamaño del grano al subir a resolución de impresión.
    E.grain(ctx, W, H, colors, grainScale, E.unit(W, H, REF), seed);

    // Datos para traits.
    const minSize = squares.reduce((m, sq) => Math.min(m, sq.size), a0);
    const depthLevel = Math.max(1, Math.round(Math.log2(a0 / Math.max(minSize, 1))));
    const coveragePct = Math.round((drawCount / Math.max(1, squares.length)) * 100);
    // Lo que de verdad hay en el papel, para que los rasgos no lo supongan:
    // qué tamaños se han pintado (la subdivisión llega siempre a dos niveles,
    // pero lo que se VE depende de la tirada) y qué fondo y qué grano lleva.
    const sizes = new Set();
    for (let i = 0; i < squares.length; i++) if (toDraw[i]) sizes.add(i % PER === 0 ? 0 : i % PER <= 3 ? 1 : 2);
    const bg = corners && !E.meshGround(corners) ? 'gradient' : 'solid';
    return { pal, squares: squares.length, drawCount, depthLevel, coveragePct,
             sizes: sizes.size, bg, grain: grainScale > 0,
             fields: cols * rows, air: cols * rows > 1 ? 'Tight' : 'Wide' };
  }

  // Traits + rareza global a partir de un resultado de render().
  function traits(res) {
    const prob = res.pal.prob != null ? res.pal.prob : 0.05;
    const palR = E.palRarity(prob);
    const coverageLabel = res.coveragePct > 65 ? 'Dense' : res.coveragePct > 35 ? 'Balanced' : 'Sparse';
    const coverageR = res.coveragePct > 65 ? 'uncommon' : res.coveragePct < 20 ? 'rare' : 'common';
    const depthR = res.depthLevel >= 4 ? 'rare' : res.depthLevel >= 3 ? 'uncommon' : 'common';
    const score = prob
      * (depthR === 'rare' ? 0.3 : depthR === 'uncommon' ? 0.7 : 1)
      * (coverageR === 'rare' ? 0.3 : coverageR === 'uncommon' ? 0.7 : 1);
    const overall = score > 0.06 ? 'common' : score > 0.025 ? 'uncommon' : score > 0.008 ? 'rare' : score > 0.002 ? 'superrare' : 'legendary';
    return {
      list: [
        { key: 'Palette',  val: res.pal.name, colors: res.pal.colors, rarity: palR },
        // Antes decía siempre «2 levels»: la profundidad de la regla, que no varía.
        // Ahora cuenta los tamaños que se ven (1–3). La rareza no se toca.
        { key: 'Depth',    val: (res.sizes || res.depthLevel) + (res.sizes === 1 ? ' size' : ' sizes') + ' painted', rarity: depthR },
        { key: 'Air',      val: (res.air || 'Wide') + (res.fields > 1 ? ' · ' + res.fields + ' fields' : ''), rarity: 'common' },
        // El número es cuadrados pintados sobre posibles, no superficie: se dice así.
        { key: 'Coverage', val: coverageLabel + ' · ' + res.drawCount + '/' + res.squares + ' squares', rarity: coverageR },
        // Antes decía «Grain + Gradient · rare» también con fondo plano y sin grano.
        { key: 'Texture',  val: (res.grain === false ? 'No grain' : 'Grain') + ' + ' + (res.bg === 'gradient' ? 'Gradient' : 'Solid'),
          rarity: res.bg === 'gradient' ? 'uncommon' : 'common' },
      ],
      overall,
    };
  }

  (global.HOKS = global.HOKS || {}).KRRTK = { render, traits, THRESHOLD, RECT_ALPHA, BG_GRADIENT };
})(typeof window !== 'undefined' ? window : globalThis);
