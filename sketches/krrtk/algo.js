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

  // Cada cuadrado tira un número y aparece si lo supera. El umbral depende del
  // tamaño: el grande y los pequeños aparecen el 40% de las veces, los medianos
  // el 50%. Con todos al 40% los «solo sueltos» —pequeños sin grande ni medianos,
  // donde la subdivisión no se lee— eran la voz normal de la obra (1 de cada 8);
  // con los medianos al 50%, 1 de cada 13. No se corrige nada después de tirar:
  // cambia la regla, y lo raro sigue saliendo, solo que más raro.
  const THRESHOLD     = 0.6;   // grande y pequeños: rng.next() > 0.6 dibuja (40%)
  const THRESHOLD_MID = 0.5;   // medianos: 50% (dic 2026; antes 0.6 como el resto)
  // Si no pasa ninguno, el umbral baja este paso y se vuelve a mirar, hasta que
  // algo pase; pasan TODOS los que lo superan. No se tira otro dado: cuántos
  // vuelven (casi siempre 1–4) depende de lo cerca que se quedaron. La cercanía
  // se mide contra el umbral de cada cuadrado, que ya no es el mismo para todos.
  const RESCUE_STEP   = 0.1;
  // Los cantos caen en píxeles enteros. En un pliego DIN el paso del retículo no
  // es entero y entre dos cuadrados vecinos quedaba una línea de un píxel: no la
  // decidía la regla, la decidía el redondeo. En cuadrado a 600/760 px y A3 el
  // paso ya es entero y no cambia nada.
  const SNAP          = true;
  const RECT_ALPHA = 0.6;   // opacidad de los cuadrados (dic 2026; antes 0.61, 155/255)
  const REF        = 600;   // lado corto de referencia (calibra el grano)
  const BG_GRADIENT = 30;   // % de degradado cuando el fondo va en 'auto' (el resto, plano)
  // En DIN, cuántos campos de alto: 1 (29% de aire), 2 (8,6%) o 3 (18,9%).
  // Dic 2026; antes 1 y 2 al 50% y el 3 solo forzándolo en el laboratorio.
  const FIELD_PROBS = [0.4, 0.4, 0.2];

  // ── Entrada principal ───────────────────────────────────────────────────────
  // opts: { palettes, locked, lockedIdx,
  //         params:{ grainScale, threshold, thresholdMid, rescueStep, snap, rectAlpha, fieldProbs } }
  // La regla de antes de diciembre de 2026, al píxel:
  //   { thresholdMid: 0.6, rescueStep: 0, snap: false, rectAlpha: 0.61, fieldProbs: [0.5, 0.5] }.
  function render(ctx, W, H, seed, opts) {
    opts = opts || {};
    const params = opts.params || {};
    const palettes = opts.palettes || E.normalizePalettes(E.DEFAULTS);
    const grainScale = params.grainScale == null ? 1 : params.grainScale;
    const threshold  = params.threshold  == null ? THRESHOLD  : params.threshold;
    const rectAlpha  = params.rectAlpha  == null ? RECT_ALPHA : params.rectAlpha;
    const thresholdMid = params.thresholdMid == null ? THRESHOLD_MID : params.thresholdMid;
    const rescueStep = params.rescueStep == null ? RESCUE_STEP : params.rescueStep;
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
    // Tres lecturas del mismo pliego, y las tres son la obra: UN campo de alto,
    // con mucho aire alrededor (40%); DOS, ceñidos al papel (40%); o TRES, una
    // rejilla menuda con aire medio (20%). Con la unidad cuadrada el margen no se
    // elige, se deduce —29%, 8,6% y 18,9%—, así que elegir cuántos campos ES
    // elegir cuánto aire. Lo decide UNA tirada, como antes la de uno o dos, así
    // que el resto del azar no se mueve; el laboratorio lo fuerza con fieldsShort.
    // Se sortea siempre, aunque en cuadrado no se use: así el stream no depende
    // del formato más de lo imprescindible.
    const fieldProbs = params.fieldProbs || FIELD_PROBS;
    const vAir = rng.next();
    let nDin = 1;
    for (let k = 0, acc = 0; k < fieldProbs.length; k++) { acc += fieldProbs[k]; if (vAir < acc) { nDin = k + 1; break; } nDin = k + 1; }
    const squareSheet = Math.abs(W - H) < 1 || E.fieldMode(params) === 'square';
    const n = params.fieldsShort ? Math.max(1, params.fieldsShort)
            : squareSheet ? 1 : nDin;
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
    const squares = [], toDraw = [], roll = [], thrOf = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
  // ⟨esaldia:eu⟩ Karratu bat lautan zatitua, eta berriro lautan; laugarrena, beti kanpoan.
  // ⟨esaldia:eu⟩ Zati bakoitzak bere agerpena jokatzen du: araua finkoa da, ikusten dena atalasea gainditu duena da.
  // ⟨esaldia:es⟩ Un cuadrado partido en cuatro, y otra vez en cuatro; el cuarto, siempre fuera.
  // ⟨esaldia:es⟩ Cada parte se juega su aparición: la regla es fija, lo que se ve es lo que pasó el umbral.
  // ⟨esaldia:en⟩ A square split in four, and again in four; the fourth, always left out.
  // ⟨esaldia:en⟩ Each part stakes its appearance: the rule is fixed, what is seen is what crossed the threshold.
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
        // Cada campo son 13 cuadrados en el mismo orden: 0 el grande, 1–3 los
        // medianos, 4–12 los pequeños. Cada uno tira y aparece si supera el
        // umbral de su tamaño.
        for (let i = 0; i < field.length; i++) {
          const v = rng.next(); roll.push(v);
          const thr = (i >= 1 && i <= 3) ? thresholdMid : threshold;
          thrOf.push(thr); toDraw.push(v > thr);
        }
        // ⟨/gramatika⟩
        for (const sq of field) squares.push(sq);
      }
    }

    // La obra siempre deja una marca. Que ningún cuadrado pase es raro —en
    // cuadrado, 1 de cada 1.300— pero no imposible, y entonces no hay
    // subdivisión que leer: hay papel. El umbral baja un paso y se vuelve a
    // mirar, hasta que algo pase; pasan todos los que lo superan. Vuelven uno o
    // varios según lo cerca que se quedaron: el rango lo da la tirada, no otro dado.
    if (!toDraw.some(Boolean) && roll.length) {
      if (rescueStep > 0) {
        for (let k = 1; !toDraw.some(Boolean); k++)
          for (let i = 0; i < roll.length; i++) toDraw[i] = roll[i] > thrOf[i] - k * rescueStep;
      } else {
        // La regla de antes: solo el de la tirada más alta.
        let m = 0;
        for (let i = 1; i < roll.length; i++) if (roll[i] > roll[m]) m = i;
        toDraw[m] = true;
      }
    }
    const drawCount = toDraw.filter(Boolean).length;
    const a0 = side;   // lado del campo: la profundidad se mide contra él
    const PER = 13;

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
    return { pal, squares: squares.length, drawCount, depthLevel, coveragePct, W, H,
             sizes: sizes.size, bg, grain: grainScale > 0,
             fields: cols * rows, air: cols * rows === 1 || n === 1 ? 'Wide' : n === 2 ? 'Tight' : 'Medium' };
  }

  // Traits a partir de un resultado de render(). La rareza de cada rasgo es su
  // frecuencia medida (E.measured): a mano, «Sparse» salía rare o common según
  // un corte que no era el de la etiqueta, y sale en casi una de cada tres.
  // FREQ la vuelve a medir `node tools/rasgos.mjs krrtk --tabla`.
  const FREQ = /*FREQ*/{  // 100000 semillas por formato, paleta sorteada, params de producción
    square: {"Air":{"Wide":100},"Coverage":{"Balanced":66.2,"Sparse":29.3,"Dense":4.5},"Depth":{"1":8.1,"2":57.5,"3":34.4},"Texture":{"Solid":70.8,"Gradient":29.2}},
    horizontal: {"Air":{"Wide":39.9,"Tight":39.7,"Medium":20.4},"Coverage":{"Balanced":84.1,"Sparse":15.7,"Dense":0.19},"Depth":{"1":0.23,"2":16.6,"3":83.2},"Texture":{"Solid":70.8,"Gradient":29.2}},
  }/*FREQ*/;
  function traits(res) {
    const prob = res.pal.prob != null ? res.pal.prob : 0.05;
    const T = E.freqTable(FREQ, res.W || 1, res.H || 1);
    const coverageLabel = res.coveragePct > 65 ? 'Dense' : res.coveragePct > 35 ? 'Balanced' : 'Sparse';
    const sizes = res.sizes || res.depthLevel;
    const air = res.air || 'Wide';
    const ground = res.bg === 'gradient' ? 'Gradient' : 'Solid';
    return {
      list: [
        { key: 'Palette',  val: res.pal.name, colors: res.pal.colors, rarity: E.palRarity(prob) },
        // Cuenta los tamaños que se ven (1–3), no la profundidad de la regla, que no varía.
        E.measured(T, 'Depth', String(sizes), sizes + (sizes === 1 ? ' size' : ' sizes') + ' painted'),
        E.measured(T, 'Air', air, air + (res.fields > 1 ? ' · ' + res.fields + ' fields' : '')),
        // El número es cuadrados pintados sobre posibles, no superficie: se dice así.
        E.measured(T, 'Coverage', coverageLabel, coverageLabel + ' · ' + res.drawCount + '/' + res.squares + ' squares'),
        // El grano es un ajuste, no una tirada: se dice, pero lo que se mide es el suelo.
        E.measured(T, 'Texture', ground, (res.grain === false ? 'No grain' : 'Grain') + ' + ' + ground),
      ],
      get overall() { return E.overallOf(this.list); },   // su rasgo más raro (ver _engine.js)
    };
  }

  (global.HOKS = global.HOKS || {}).KRRTK = { render, traits, FREQ, THRESHOLD, THRESHOLD_MID, RESCUE_STEP, SNAP, RECT_ALPHA, FIELD_PROBS, BG_GRADIENT };
})(typeof window !== 'undefined' ? window : globalThis);
