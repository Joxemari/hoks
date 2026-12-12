// El drop, sin pantalla: lo que comparten la página de escritorio (el grid,
// index.html) y la del móvil (una pieza cada vez, movil.html). Dos páginas que
// eligen sobre el mismo drop tienen que pintar la misma pieza para la misma
// seed, así que la paleta, la seed de cada posición y la receta que se aparta
// salen de aquí, una sola vez.
(function (global) {
  const E = () => global.HOKS;
  const FMT_LABEL = { square: '□ cuadrado', horizontal: '▭ apaisado', vertical: '▯ vertical', double: '▭▭ doble' };
  const FMT_WORD = { square: 'cuadrado', horizontal: 'apaisado', vertical: 'vertical', double: 'doble' };
  const BG_LABEL = { auto: 'los dos', solid: 'liso', gradient: 'degradado' };
  const QTY = [48, 96, 144, 300];
  const BASE = 1000;          // lo mismo que mandan los harnesses en la receta

  function newBase() { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] >>> 0; }
  const seedAt = (base, i) => global.HOKSLAB.sheetSeed(base, i);

  // La paleta del drop se guarda por NOMBRE, no por índice: la lista cambia (se
  // retiran paletas) y el drop tiene que poder abrirse otro día.
  function palOpts(meta, PALETTES) {
    if (meta.modo === 'una') {
      const i = PALETTES.findIndex(p => p.name === meta.name);
      return i >= 0 ? { palettes: PALETTES, locked: true, lockedIdx: i } : { palettes: PALETTES };
    }
    if (meta.modo === 'varias') {
      const sub = PALETTES.filter(p => (meta.names || []).includes(p.name));
      if (sub.length) return { palettes: sub.map(p => Object.assign({}, p, { prob: 1 / sub.length })) };
    }
    return { palettes: PALETTES };
  }
  function palSel(meta, PALETTES) {
    if (meta.modo !== 'una') return 'auto';
    const i = PALETTES.findIndex(p => p.name === meta.name);
    return i >= 0 ? i : 'auto';
  }
  const palText = m => m.modo === 'una' ? m.name : m.modo === 'varias' ? (m.names || []).length + ' paletas: ' + (m.names || []).join(', ') : 'todas, al azar';
  const palShort = m => m.modo === 'una' ? m.name : m.modo === 'varias' ? 'varias' : 'todas';

  // Una pieza del drop, pintada en un lienzo de lado corto `short`.
  function render(drop, seed, short, PALETTES, canvas) {
    const d = drop.drop, A = E()[d.work.toUpperCase()];
    if (!A) return null;
    const dims = E().fmtDims(d.format, short);
    const c = canvas || document.createElement('canvas'); c.width = dims.W; c.height = dims.H;
    let res = null;
    try { res = A.render(c.getContext('2d'), dims.W, dims.H, seed >>> 0, { ...palOpts(d.pal, PALETTES), params: d.params || {} }); }
    catch (e) { res = null; }
    return { canvas: c, res };
  }

  // La receta que se aparta: la regla en auto, la paleta del drop.
  function recipeFor(drop, seed, PALETTES) {
    if (!drop) return null;
    const d = drop.drop;
    const r = render(drop, seed, 8, PALETTES);
    const palName = r && r.res && r.res.pal ? r.res.pal.name : null;
    return { work: d.work, seed: seed >>> 0, format: d.format, base: BASE, params: { ...(d.params || {}) },
             palSel: palSel(d.pal, PALETTES), palName, drop: drop.id };
  }

  function defaultName(famName, pal, bg) {
    const d = new Date().toISOString().slice(0, 10);
    return `drop · ${famName} · ${palShort(pal)}${bg && bg !== 'auto' ? ' · ' + BG_LABEL[bg] : ''} · ${d}`;
  }

  // El fondo es decisión del drop, como la paleta: «los dos» es la regla tal cual.
  // Devuelve el % de degradado de la familia, o null si no lo declara.
  function bgRule(fam) { const A = E()[(fam || '').toUpperCase()]; return A && A.BG_GRADIENT != null ? A.BG_GRADIENT : null; }

  function getToken() { try { return localStorage.getItem('hoks-gh-token') || ''; } catch (e) { return ''; } }

  global.HOKSDROP = { FMT_LABEL, FMT_WORD, BG_LABEL, QTY, BASE, newBase, seedAt, palOpts, palSel, palText, palShort,
                      render, recipeFor, defaultName, bgRule, getToken };
})(typeof window !== 'undefined' ? window : this);
