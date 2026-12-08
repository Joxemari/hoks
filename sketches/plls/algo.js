/* PLLS — cápsulas (pills) sobre fondo plano o degradado, con grano de film.
 *
 * FUENTE ÚNICA del algoritmo: este archivo lo consumen TANTO el laboratorio
 * (sketches/plls/index.html) COMO, cuando se gradúe, la página de producción
 * (plls.html). Si arreglas algo aquí, se arregla en todas partes.
 *
 * Canvas 2D puro. Depende de window.HOKS (_engine.js).
 *
 *   HOKS.PLLS.render(ctx, W, H, seed, opts) → { pal, arch, num, styleCount }
 *   HOKS.PLLS.traits(res)                   → { list:[…], overall }
 *
 * Nota: respecto al plls.html actual, esta versión SÍ dibuja los acabados
 * 'blnd', 'chess' y 'ribbed' (en la web viva quedaban invisibles por una
 * definición de drawPill duplicada). Es el comportamiento que el diseño busca.
 */
(function (global) {
  'use strict';
  const E = global.HOKS;

  const OFF_WHITE = '#f5f0ea';
  const GRAIN_TILE = 14;     // tesela del acabado ajedrez, a resolución de referencia
  const PLACE_ATT  = 24;     // intentos de colocación antes de rendirse
  const SPREAD     = 0.85 / Math.pow(2, 0.25);   // ver maxSize en render()
  const BG_GRADIENT = 30;   // % de degradado cuando el fondo va en 'auto' (el resto, plano)
  // La píldora es la píldora (dic 2026): una sola forma, solo cambia el tamaño.
  // El grosor es el 70 % del tamaño, así que el largo total mide 1,71 veces el
  // ancho — la proporción de la primera iteración (pills.html, abril de 2026).
  // Desde junio cada pieza sorteaba su grosor entre el 62 y el 78 %.
  const PILL_RATIO = 0.70;
  // Monumental, a escala (dic 2026). Su cápsula sale de la media geométrica del
  // pliego y en horizontal se salía del papel (1 de cada 194 piezas, entre un
  // 0,3 y un 3 % del lado corto). Todas las Monumental bajan en la MISMA
  // proporción —no solo las que se salían, para que entre ellas sigan midiendo
  // lo mismo—, y 0,98 es el tamaño en que caben justas en horizontal con la
  // forma de PILL_RATIO (alcance 0,85·(¼ + 0,70/2) = 0,51 del lado corto).
  // Igual en cuadrado, donde no se salía: el formato no cambia la obra. Largo y
  // grosor bajan a la vez, así que la cápsula no cambia de forma.
  //
  // La regla de antes de diciembre de 2026, al píxel:
  //   params = { pillRatio: 0, monoScale: 1 }   (0 = grosor sorteado, 62–78 %)
  const MONO_SCALE = 0.98;
  const REF        = 1000;   // lado corto de referencia: las medidas en px se
                             // escalan por unit = min(W,H)/REF, así el dibujo es
                             // el mismo en pantalla y a resolución de impresión.

  // Arquetipos de densidad: cuántas pills y cuánto pueden solaparse.
  const ARCHETYPES = [
    { name: 'Scattered',  prob: 0.52, pillMin: 5,  pillMax: 8  },
    { name: 'Dense',      prob: 0.25, pillMin: 11, pillMax: 22 },
    { name: 'Solo',       prob: 0.20, pillMin: 2,  pillMax: 3  },
    { name: 'Monumental', prob: 0.03, pillMin: 1,  pillMax: 1  },
  ];
  const OL_TOL = { Scattered: 0.32, Dense: 0.58, Solo: 0.12, Monumental: 0.05 };
  // Distribución de acabados (común a todos los arquetipos).
  const FINISH_PROBS = { solid: 0.34, blnd: 0.34, translucent: 0.15, outline: 0.05, chess: 0.03, gradient: 0.05, ribbed: 0.04 };

  function pickWeighted(rng, items, weights) {
    const total = weights.reduce((a, b) => a + b, 0) || 1;
    let v = rng.next(), acc = 0;
    for (let i = 0; i < items.length; i++) { acc += weights[i] / total; if (v < acc) return items[i]; }
    return items[items.length - 1];
  }
  // probs (opcional): pesos override del lab; si faltan, los de FINISH_PROBS. Se normalizan.
  function pickFinish(rng, probs) {
    const keys = Object.keys(FINISH_PROBS);
    return pickWeighted(rng, keys, keys.map(k => (probs && probs[k] != null) ? probs[k] : FINISH_PROBS[k]));
  }
  function pickBlendOp(colors) { return colors.reduce((s, c) => s + E.luma(c), 0) / colors.length < 0.45 ? 'screen' : 'multiply'; }

  function pillsOverlap(ax, ay, aL, at, bx, by, bL, bt, tol) {
    return Math.max(0, (at + bt) / 2 + Math.min(aL, bL) * 0.5 - Math.hypot(ax - bx, ay - by)) / ((at / 2 + bt / 2)) > tol;
  }
  // ⟨esaldia:eu⟩ Kapsula bat ez da forma: bi punturen arteko distantzia bat da, lodiera batekin.
  // ⟨esaldia:en⟩ A capsule is not a shape: it is a distance between two points, given a thickness.
  // ⟨gramatika⟩
  function capsuleOutline(ctx, fromX, fromY, toX, toY, thickness) {
    const radius = thickness / 2, along = Math.atan2(toY - fromY, toX - fromX);
    ctx.beginPath();
    ctx.arc(fromX, fromY, radius, along + Math.PI / 2, along + Math.PI * 1.5);
    ctx.arc(toX,   toY,   radius, along - Math.PI / 2, along + Math.PI / 2);
    ctx.closePath();
  }
  // ⟨/gramatika⟩

  // Acabado "ajedrez": teselas alternas recortadas a la silueta de la pill.
  function drawChessPill(ctx, x1, y1, x2, y2, t, col, rng, tile) {
    const [r, g, b] = E.hexToRgb(col), alt = rng.bool(0.5) ? '#0a0a0a' : '#f5f0ea';
    const ang = Math.atan2(y2 - y1, x2 - x1), cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
    const hL = Math.hypot(x2 - x1, y2 - y1) / 2 + t / 2, hw = t / 2;
    const pts = [
      [cx + Math.cos(ang) * hL - Math.sin(ang) * hw, cy + Math.sin(ang) * hL + Math.cos(ang) * hw],
      [cx + Math.cos(ang) * hL + Math.sin(ang) * hw, cy + Math.sin(ang) * hL - Math.cos(ang) * hw],
      [cx - Math.cos(ang) * hL - Math.sin(ang) * hw, cy - Math.sin(ang) * hL + Math.cos(ang) * hw],
      [cx - Math.cos(ang) * hL + Math.sin(ang) * hw, cy - Math.sin(ang) * hL - Math.cos(ang) * hw],
    ];
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.floor(Math.min(...xs) / tile) * tile, x1e = Math.ceil(Math.max(...xs) / tile) * tile;
    const y0 = Math.floor(Math.min(...ys) / tile) * tile, y1e = Math.ceil(Math.max(...ys) / tile) * tile;
    ctx.save(); capsuleOutline(ctx, x1, y1, x2, y2, t); ctx.clip();
    // SIN COSTURAS (diciembre de 2026). La tesela mide 14·u px, casi nunca un
    // entero, y cada casilla se pintaba suelta con su borde suavizado: entre dos
    // casillas quedaba una raya de un píxel a medio cubrir por la que se veía el
    // suelo — una rejilla clara sobre toda la cápsula. Ahora la cápsula se llena
    // entera con su color y encima van solo las casillas alternas, con los
    // bordes en píxel entero: no queda nada a medio cubrir.
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(x0, y0, x1e - x0, y1e - y0);
    ctx.fillStyle = alt;
    for (let tx = x0; tx < x1e; tx += tile) for (let ty = y0; ty < y1e; ty += tile) {
      if ((Math.round(tx / tile) + Math.round(ty / tile)) % 2 === 0) continue;
      const ax = Math.round(tx), ay = Math.round(ty);
      ctx.fillRect(ax, ay, Math.round(tx + tile) - ax, Math.round(ty + tile) - ay);
    }
    ctx.restore();
  }

  // Acabado "estriado": esferas solapadas que dan volumen tubular.
  function drawRibbedPill(ctx, x1, y1, x2, y2, t, col) {
    const [r, g, b] = E.hexToRgb(col), outerR = t / 2, innerR = outerR * 0.55;
    ctx.save(); capsuleOutline(ctx, x1, y1, x2, y2, t); ctx.clip();
    const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / (outerR * 0.45)) + 2;
    for (let i = 0; i <= steps; i++) {
      const fx = x1 + (x2 - x1) * (i / steps), fy = y1 + (y2 - y1) * (i / steps);
      const gr = ctx.createRadialGradient(fx, fy, innerR, fx, fy, outerR);
      gr.addColorStop(0, `rgba(${r},${g},${b},0)`);
      gr.addColorStop(0.6, `rgba(${r},${g},${b},0.7)`);
      gr.addColorStop(1, `rgba(${r},${g},${b},1)`);
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(fx, fy, outerR, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawPill(ctx, x1, y1, x2, y2, t, col, style, rng, colors, blndOp, u) {
    // Sin clamping de extremos: la colocación ya garantiza que la cápsula cabe.
    // (Clampar movía los extremos → cambiaba la longitud → proporciones distintas.)
    const [r, g, b] = E.hexToRgb(col);
    ctx.save();
    if (style === 'solid') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = `rgb(${r},${g},${b})`; ctx.lineWidth = t; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    } else if (style === 'blnd') {
      ctx.globalCompositeOperation = blndOp;
      ctx.strokeStyle = `rgb(${r},${g},${b})`; ctx.lineWidth = t; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    } else if (style === 'translucent') {
      ctx.globalCompositeOperation = blndOp;
      ctx.strokeStyle = `rgba(${r},${g},${b},${rng.range(0.30, 0.65)})`; ctx.lineWidth = t; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    } else if (style === 'outline') {
      const bw = Math.max(6 * u, t * 0.07), oc = E.luma(col) > 0.5 ? '#0a0a0a' : '#f5f0ea';
      ctx.globalCompositeOperation = 'source-over';
      capsuleOutline(ctx, x1, y1, x2, y2, t); ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.fill();
      capsuleOutline(ctx, x1, y1, x2, y2, t); ctx.strokeStyle = oc; ctx.lineWidth = bw; ctx.stroke();
    } else if (style === 'chess') {
      drawChessPill(ctx, x1, y1, x2, y2, t, col, rng, GRAIN_TILE * u);
    } else if (style === 'gradient') {
      ctx.globalCompositeOperation = 'source-over';
      const a = Math.atan2(y2 - y1, x2 - x1), px = -Math.sin(a), py = Math.cos(a), h = t / 2;
      const [r2, g2, b2] = E.hexToRgb(rng.pickFrom(colors));
      const gr = ctx.createLinearGradient((x1 + x2) / 2 + px * h, (y1 + y2) / 2 + py * h, (x1 + x2) / 2 - px * h, (y1 + y2) / 2 - py * h);
      gr.addColorStop(0, `rgb(${r},${g},${b})`); gr.addColorStop(1, `rgb(${r2},${g2},${b2})`);
      capsuleOutline(ctx, x1, y1, x2, y2, t); ctx.fillStyle = gr; ctx.fill();
    } else if (style === 'ribbed') {
      drawRibbedPill(ctx, x1, y1, x2, y2, t, col);
    }
    ctx.restore();
  }

  // Fondo: plano o degradado. Devuelve DOS cosas distintas que antes eran una:
  //   · pair   — los dos colores sorteados. Es lo que mira la preferencia de tono
  //              de las cápsulas, y se deja intacto: cambiarlo recolorea PLLS
  //              entera para arreglar el medio por ciento que salía en blanco.
  //   · suelos — los que de verdad están en pantalla: los dos si es degradado, y
  //              UNO si es plano, que además puede ser el PAPEL —el off-white de
  //              la casa— y no un color de la paleta. Ahí estaba el cabo suelto:
  //              se devolvía el par, así que la cápsula se guardaba de un suelo
  //              que no estaba y no del que sí, y salía casi blanca sobre papel
  //              casi blanco.
  // forceMode (opcional): 'solid' | 'diagonal' para fijarlo desde el lab.
  // pGrad: % de fondo con degradado cuando va en 'auto'. El resto es plano, así
  // que los dos suman 100 sin poder no hacerlo.
  function drawBg(ctx, W, H, colors, rng, forceMode, pGrad) {
    const g = (pGrad == null ? BG_GRADIENT : pGrad) / 100;
    const mode = (forceMode && forceMode !== 'auto') ? forceMode
      : rng.weighted([{ prob: g, v: 'diagonal' }, { prob: 1 - g, v: 'solid' }]).v;
    const c1 = rng.pickFrom(colors), rest = colors.filter(x => x !== c1), c2 = rng.pickFrom(rest.length ? rest : colors);
    const [r1, g1, b1] = E.hexToRgb(c1), [r2, g2, b2] = E.hexToRgb(c2);
    ctx.save(); ctx.globalCompositeOperation = 'source-over';
    let suelos;
    if (mode === 'diagonal') {
      const flip = rng.bool(0.5), gr = ctx.createLinearGradient(flip ? W : 0, 0, flip ? 0 : W, H);
      gr.addColorStop(0, `rgb(${r1},${g1},${b1})`);
      gr.addColorStop(0.5, `rgb(${Math.round((r1 + r2) / 2)},${Math.round((g1 + g2) / 2)},${Math.round((b1 + b2) / 2)})`);
      gr.addColorStop(1, `rgb(${r2},${g2},${b2})`);
      ctx.fillStyle = gr;
      suelos = [c1, c2];
    } else {
      const flat = rng.bool(0.286) ? OFF_WHITE : c1;
      ctx.fillStyle = flat;
      suelos = [flat];
    }
    ctx.fillRect(0, 0, W, H); ctx.restore();
    return { pair: [c1, c2], suelos };
  }

  // ── Entrada principal ───────────────────────────────────────────────────────
  // opts: { palettes, locked, lockedIdx, params:{ grainScale, archetype, count, thickness, pillRatio, monoScale } }
  function render(ctx, W, H, seed, opts) {
    opts = opts || {};
    const params = opts.params || {};
    const palettes = opts.palettes || E.normalizePalettes(E.DEFAULTS);
    const grainScale = params.grainScale == null ? 1 : params.grainScale;
    const u = E.unit(W, H, REF);   // escala de las medidas en px absolutos
    const rng = new E.Rng(seed);

    // Paleta: fijada manualmente o elegida por peso.
    const pal = (opts.locked && palettes[opts.lockedIdx]) ? palettes[opts.lockedIdx] : rng.weighted(palettes);
    const colors = pal.colors, blndOp = pickBlendOp(colors);

    // Arquetipo + número de pills (los params pueden forzarlos).
    const arch = (params.archetype && params.archetype !== 'auto')
      ? (ARCHETYPES.find(a => a.name === params.archetype) || ARCHETYPES[0])
      : pickWeighted(rng, ARCHETYPES, ARCHETYPES.map(a => (params.archProbs && params.archProbs[a.name] != null) ? params.archProbs[a.name] : a.prob));
    const num = params.count ? params.count : rng.int(arch.pillMin, arch.pillMax);
    // La cápsula se mide contra la MEDIA GEOMÉTRICA del pliego, no contra el
    // lado corto: la cobertura es entonces la misma en los tres formatos. Con
    // el lado corto, el DIN salía un 41% más vacío que el cuadrado — el
    // formato cambiaba la densidad de la obra, que no es lo que decide el
    // arquetipo. SPREAD está calibrado (0.85/2^¼) para que el horizontal siga
    // siendo exactamente el publicado.
    // El CAMPO puede ser el pliego entero o un cuadrado centrado en él: son dos
    // imágenes distintas y las dos tienen que poder existir. Las cápsulas se
    // componen contra FW/FH; el fondo y el grano siguen siendo de toda la hoja.
    const Sm = Math.min(W, H), square = E.fieldMode(params) === 'square';
    const FW = square ? Sm : W, FH = square ? Sm : H;
    const fx0 = (W - FW) / 2, fy0 = (H - FH) / 2;
    const monoScale = params.monoScale == null ? MONO_SCALE : params.monoScale;
    let maxSize = Math.sqrt(FW * FH) * SPREAD / Math.sqrt(num) * (arch.name === 'Monumental' ? monoScale : 1);
    // La tirada del grosor se sigue haciendo aunque la proporción vaya fija, para
    // que la regla de antes siga siendo reproducible con un parámetro. Ojo: no
    // basta para dejar quietos colores y acabados, porque la búsqueda de sitio
    // gasta más o menos azar según el grosor.
    const thickRoll = rng.range(0.62, 0.78);
    const ratio = params.pillRatio == null ? PILL_RATIO : params.pillRatio;
    let thick = maxSize * (ratio > 0 ? ratio : thickRoll) * (params.thickness || 1);
    const tol = OL_TOL[arch.name] * Math.min(1.0, num / 8);

    // La opción transversal manda sobre el modo propio de la obra.
    const bgT = E.bgMode(params);
    const bgForce = bgT === 'solid' ? 'solid'
      : bgT === 'gradient' ? 'diagonal'
      : params.bgMode;
    const pGrad = (params.bgProbs && params.bgProbs.gradient != null) ? params.bgProbs.gradient : BG_GRADIENT;
    const { pair: bgColors, suelos } = drawBg(ctx, W, H, colors, rng, bgForce, pGrad);

    // Margen = extensión máxima de la cápsula desde su centro (hl + radio del cap).
    // Así todas caben sin recortes → todas conservan la MISMA proporción.
    // NINGUNA cápsula se sale del papel, ni con su trazo. `reach` es su extensión
    // máxima desde el centro en cualquier giro (media longitud + radio) y `sw`, lo
    // que el contorno pinta por fuera. Si no cabe en el lado corto del campo, la
    // pieza entera se reduce —todas sus cápsulas igual, la proporción se queda—
    // en vez de recortar el margen: con una sola cápsula pasaba en 1 de cada 4
    // verticales. Las que ya cabían no cambian: no se gasta ni una tirada más.
    // `aa`: 1,5 px como mínimo, porque el antialias ya pinta el píxel del canto y
    // una cápsula que lo roza se lee como cortada.
    const aa = Math.max(1.5, 2 * u), sw = Math.max(3 * u, thick * 0.035) + aa;
    let reach = maxSize / 4 + thick / 2;
    const lim = Math.min(FW, FH) / 2 - sw;
    if (reach > lim) { const k = lim / reach; maxSize *= k; thick *= k; reach = lim; }
    const mx = Math.min(reach, FW / 2), my = Math.min(reach, FH / 2);
    const inX = (x, m) => Math.min(Math.max(x, reach + m), FW - reach - m);
    const inY = (y, m) => Math.min(Math.max(y, reach + m), FH - reach - m);
    // ⟨esaldia:eu⟩ Arauak toki bat bilatzen dio bakoitzari; aurkitzen ez badu, berdin kokatzen du.
    // ⟨esaldia:es⟩ La regla busca sitio a cada una; si no lo encuentra, la coloca igual.
    // ⟨esaldia:en⟩ The rule looks for a place for each; if it finds none, it places it anyway.
    // ⟨gramatika⟩
    const pills = [], placed = [];
    for (let i = 0; i < num; i++) {
      const halfLength = maxSize / 4;
      let cx, cy, angle, roomFound = false;
      for (let attempt = 0; attempt < PLACE_ATT; attempt++) {
        angle = rng.range(0, Math.PI * 2);
        cx = rng.range(mx, FW - mx); cy = rng.range(my, FH - my);
        let tooClose = false;
        const keepApart = (thick + halfLength * 1.5) * (1.0 - tol);
        for (const other of placed) {
          if (Math.hypot(cx - other.cx, cy - other.cy) < keepApart) { tooClose = true; break; }
          if (pillsOverlap(cx, cy, halfLength, thick, other.cx, other.cy, other.hl, other.t, tol)) { tooClose = true; break; }
        }
        if (!tooClose) { roomFound = true; break; }
      }
      // Sin sitio tras PLACE_ATT intentos, se coloca igual —en cualquier punto,
      // sin mirar a las demás—: el sistema cede antes que dejar de hablar. No es
      // un caso raro. Medido en un millón de seeds (horizontal), 1 de cada 3
      // piezas tiene alguna cápsula colocada así, y en Solo casi todas: sus
      // cápsulas son tan grandes que la tolerancia de Solo no se cumple nunca, y
      // 9 de cada 10 caen al azar, muchas una casi encima de otra. Es la regla,
      // no un fallo: se miró en dic 2026 y se decidió dejarla, porque el valor
      // está en elegir lo que sale, no en forzar el resultado.
      if (!roomFound) { angle = rng.range(0, Math.PI * 2); cx = rng.range(mx, FW - mx); cy = rng.range(my, FH - my); }
      placed.push({ cx, cy, hl: halfLength, t: thick });
      // Evitar pills del mismo tono que el fondo. La preferencia se queda EXACTA
      // —mide luminancia contra el par sorteado— porque tocarla recolorea la obra
      // entera. Lo que deja de ser es la última palabra: cuando la paleta tiene
      // dos colores descarta los dos y se rinde a `colors`, que incluye el suelo,
      // y la cápsula salía justo del color de debajo. E.pickInk hace de guarda
      // contra el suelo DE VERDAD: la tirada es la misma y solo salta si cae en un
      // color que ahí no se vería.
      const bgL = bgColors.map(c => E.luma(c)), cOk = c => bgL.every(bl => Math.abs(E.luma(c) - bl) > 0.12);
      const pc = colors.filter(cOk).length ? colors.filter(cOk)
        : (colors.filter(c => !bgColors.includes(c)).length ? colors.filter(c => !bgColors.includes(c)) : colors);
      const col = E.pickInk(rng, pc, suelos), style = pickFinish(rng, params.finishProbs);
      // Solo se mueven las que tocarían el canto: el contorno pinta por fuera de la
      // cápsula y se aparta lo que mide su trazo; las demás, el píxel del antialias.
      const m = style === 'outline' ? sw : aa;
      cx = inX(cx, m); cy = inY(cy, m);
      pills.push({ cx, cy, hl: halfLength, angle, col, style, thick });
    }
    // ⟨/gramatika⟩

    const styleCount = {};
    ctx.save();
    ctx.translate(fx0, fy0);          // el campo, centrado en el pliego
    for (const p of pills) {
      styleCount[p.style] = (styleCount[p.style] || 0) + 1;
      const dx = Math.cos(p.angle) * p.hl, dy = Math.sin(p.angle) * p.hl;
      // El fundido también tiene que dejar marca, y esa regla está en el motor
      // (E.blendFor) porque ECLPS funde igual y con el mismo desajuste: el
      // operador salía de la MEDIA de luma de la paleta, así que Her (rojo + casi
      // blanco) daba multiply con tinta blanca — que es no pintar. 'blnd' es un
      // tercio de los acabados de PLLS, no era un caso de esquina.
      //
      // Contra el suelo solo se mide si el suelo es UNO: en un degradado no hay un
      // color contra el que medir y forzar el operador movería piezas que se ven
      // perfectamente. Lo que sí se mira siempre es el NEUTRO —multiply con tinta
      // blanca no pinta, haya lo que haya debajo—, y eso lo comprueba E.blendFor
      // aunque no se le dé suelo.
      drawPill(ctx, p.cx - dx, p.cy - dy, p.cx + dx, p.cy + dy, p.thick, p.col, p.style, rng, colors,
               E.blendFor(blndOp, p.col, suelos.length === 1 ? suelos : []), u);
    }
    ctx.restore();
    E.grain(ctx, W, H, colors, grainScale, u, seed);

    return { pal, arch, num, styleCount, bgColors, bgFlat: suelos.length === 1, W, H };
  }

  // Traits a partir de un resultado de render(). La rareza de cada rasgo es su
  // frecuencia medida (E.measured): a mano, «Dense» era uncommon y sale en una
  // de cada cuatro, «Monumental» superrare y sale en el 3 %, «Solo» rare y sale
  // en el 19 %. FREQ la vuelve a medir `node tools/rasgos.mjs plls --tabla`.
  const FREQ = /*FREQ*/{  // 100000 semillas por formato, paleta sorteada, params de producción
    square: {"Archetype":{"Scattered":51.7,"Dense":24.8,"Solo":20.3,"Monumental":3.1},"Finish":{"solid":42.4,"blnd":42.1,"translucent":9.5,"gradient":1.8,"outline":1.8,"ribbed":1.3,"chess":0.98},"Texture":{"Flat":70.1,"Gradient":29.9}},
    horizontal: {"Archetype":{"Scattered":51.7,"Dense":24.8,"Solo":20.3,"Monumental":3.1},"Finish":{"blnd":42.4,"solid":42.3,"translucent":9.5,"outline":1.8,"gradient":1.7,"ribbed":1.3,"chess":0.98},"Texture":{"Flat":70.1,"Gradient":29.9}},
  }/*FREQ*/;
  function traits(res) {
    const { pal, arch, num, styleCount } = res;
    const prob = pal.prob != null ? pal.prob : 0.05;
    const T = E.freqTable(FREQ, res.W || 1, res.H || 1);
    const dominant = Object.entries(styleCount).sort((a, b) => b[1] - a[1])[0]?.[0] || 'solid';
    const ground = res.bgFlat === false ? 'Gradient' : 'Flat';
    return {
      list: [
        { key: 'Palette',   val: pal.name, colors: pal.colors, rarity: E.palRarity(prob) },
        E.measured(T, 'Archetype', arch.name, arch.name + ' · ' + num + ' pills'),
        E.measured(T, 'Finish', dominant, dominant),
        // El grano va siempre; lo que sale en la tirada es el suelo.
        E.measured(T, 'Texture', ground, ground === 'Gradient' ? 'Grain + Gradient' : 'Grain'),
      ],
      get overall() { return E.overallOf(this.list); },   // su rasgo más raro (ver _engine.js)
    };
  }

  (global.HOKS = global.HOKS || {}).PLLS = { render, traits, FREQ, ARCHETYPES, FINISH_PROBS, BG_GRADIENT, PILL_RATIO, MONO_SCALE };
})(typeof window !== 'undefined' ? window : globalThis);
