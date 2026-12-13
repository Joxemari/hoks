/* hoks · lotes — la selección vive en el laboratorio.
 *
 * Un lote es una lista de RECETAS, no de imágenes: { work, seed, params, palSel,
 * palName, palId, palColors } — la pieza va con la paleta con que se apartó.
 * Como el algoritmo es determinista, la receta *es* la pieza — pesa bytes, se
 * reabre tal cual estaba y se regenera a cualquier resolución, incluida la de
 * impresión. Los píxeles se fabrican al exportar, no al guardar.
 *
 * Se guarda en data/batches.json, commiteado con el token de admin: un lote
 * sobrevive al navegador y se puede retomar meses después.
 *
 *   HOKSBATCH.mount(host, { work, getRecipe, getPalettes, getSeed, toast })
 *     .add(seed)        → mete esa seed del harness actual en el lote abierto
 *     .renderFull(host) → pinta el lote entero (la vista de decidir)
 *
 * Depende de _lab.js (para cargar los algos de todas las obras graduadas), de
 * los algoritmos ya cargados en window.HOKS y de gh-store.js para escribir.
 *
 * Quién manda en cada campo de un lote: el laboratorio manda en sus piezas
 * (`items`, y si están publicadas); el panel manda en el nombre y el estado
 * (abierto/cerrado). Por eso el lab no sube su copia entera: sube solo los
 * lotes que ha tocado, sobre lo que haya en main en ese momento, conservando
 * el nombre y el estado de allí. Antes subía el array entero y deshacía lo que
 * se hubiera renombrado o cerrado en el panel mientras tanto.
 */
(function (global) {
  'use strict';

  const RAW = 'https://raw.githubusercontent.com/Joxemari/hoks/main/data/';
  const OPEN_KEY = 'hoks-batch-open';     // qué lote recibe, compartido entre labs
  const OUTBOX_KEY = 'hoks-batches-outbox'; // copia recuperable hasta que GitHub confirma
  const PUSH_DELAY = 1500;                // agrupa varios clics en un commit

  const CSS = `
.hb-row { display:flex; gap:4px; align-items:center; }
.hb-row select { flex:1 1 auto; width:auto; min-width:60px; }
.hb-row .hb-btn { flex:0 0 auto; width:auto; }
.hb-btn { font-family:inherit; font-size:10px; font-weight:700; letter-spacing:0.08em;
  text-transform:uppercase; border:1px solid var(--border,#e8e8e8); background:transparent;
  color:var(--ink,#111); border-radius:2px; padding:6px 8px; cursor:pointer; }
.hb-btn:hover { background:var(--surface,#f7f7f7); }
.hb-btn[disabled] { opacity:0.4; cursor:default; }
.hb-exprow select { flex:0 0 58px; min-width:0; }
.hb-exprow .hb-btn { flex:1 1 0; min-width:0; padding:6px 3px; font-size:9px; letter-spacing:0.02em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.hb-pubbtn { width:100%; padding:8px; margin-top:4px; border-color:var(--ink,#111); }
.hb-pubbtn:not([disabled]):hover { background:var(--ink,#111); color:#fff; }
.hb-export { display:flex; flex-direction:column; gap:6px; }
.hb-take { width:100%; padding:8px; background:var(--ink,#111); color:#fff; border-color:var(--ink,#111); }
.hb-take:hover { background:var(--ink,#111); opacity:0.78; }
.hb-take[disabled] { background:transparent; color:var(--ink3,#bbb); border-color:var(--border,#e8e8e8); opacity:1; }
.hb-strip { display:flex; gap:4px; overflow-x:auto; min-height:46px; padding:2px 0; }
.hb-item { position:relative; flex-shrink:0; }
.hb-item canvas { display:block; height:46px; width:auto; outline:1px solid rgba(0,0,0,0.12); cursor:pointer; }
.hb-item .hb-x { position:absolute; top:-5px; right:-5px; width:14px; height:14px; line-height:12px;
  text-align:center; font-size:10px; border-radius:50%; border:1px solid var(--border-dark,#d0d0d0);
  background:var(--paper,#fff); color:var(--ink3,#bbb); cursor:pointer; }
.hb-item .hb-x:hover { color:#c0392b; }
.hb-item.drift canvas { outline:2px solid #c0392b; }
.hb-item.pub canvas { outline:2px solid var(--ink,#111); }
.hb-empty { font-size:9px; color:var(--ink3,#bbb); letter-spacing:0.06em; padding:14px 0; }
.hb-note { font-size:9px; color:var(--ink3,#bbb); letter-spacing:0.04em; }
/* apartar desde el grid: un botón con texto en el pie de cada pieza, junto a
   su seed. Antes era un "+" blanco de 22 px que solo salía al pasar el ratón,
   pegado a la esquina de la obra: no se veía ni se entendía. */
.hb-cap { display:flex; align-items:center; justify-content:space-between; gap:6px; }
.hb-add { flex:0 0 auto; width:auto; font-family:inherit; font-size:9px; font-weight:700;
  letter-spacing:0.1em; text-transform:uppercase; padding:3px 8px; border-radius:2px; cursor:pointer;
  border:1px solid var(--border,#e7e5df); background:transparent; color:var(--ink3,#8a8983); }
figure:hover .hb-add, .hb-add:focus-visible { border-color:var(--ink,#111); color:var(--ink,#111); }
.hb-add:hover { opacity:1; background:var(--paper,#fff); }
.hb-add.done, .hb-add.done:hover { background:var(--ink,#111); border-color:var(--ink,#111); color:#fff; }
/* el menú del botón derecho sobre una miniatura */
.hb-menu { position:fixed; z-index:400; background:var(--paper,#fff); border:1px solid var(--border-dark,#d0d0d0);
  border-radius:2px; box-shadow:0 3px 14px rgba(0,0,0,0.13); padding:3px; min-width:150px; }
/* text-transform:none a propósito: el nombre del lote lo escribes tú, no es una
   etiqueta de interfaz, y en versalitas deja de ser el que pusiste. */
.hb-mi { display:block; width:100%; text-align:left; font-family:inherit; font-size:10px;
  letter-spacing:0.04em; text-transform:none; border:none; background:none; color:var(--ink,#111);
  padding:6px 9px; cursor:pointer; white-space:nowrap; }
.hb-mi:hover { background:var(--surface,#f7f7f7); }
.hb-mi-new { border-top:1px solid var(--border,#e8e8e8); margin-top:3px; padding-top:7px; }
.hb-mi-off { color:var(--ink3,#bbb); cursor:default; }
.hb-mi-off:hover { background:none; }
`;

  let cssDone = false;
  function injectCss() {
    if (cssDone) return; cssDone = true;
    const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
  }

  const escHtml = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ── Persistencia ───────────────────────────────────────────────────────────
  const GH = () => {
    if (!global.HOKSGH) throw new Error('falta gh-store.js en esta página');
    if (!global.HOKSGH.token()) throw new Error('sin token de GitHub — guárdalo en admin');
    return global.HOKSGH;
  };

  // La cola guarda los lotes tocados y cuáles son. Formato viejo (array a
  // secas): se da por tocado todo, que es lo que hacía antes.
  function readOutbox() {
    try {
      const d = JSON.parse(localStorage.getItem(OUTBOX_KEY) || 'null');
      if (Array.isArray(d)) return { batches: d, touched: d.map(b => b.id) };
      if (d && Array.isArray(d.batches) && Array.isArray(d.touched)) return d;
      return null;
    } catch (e) { return null; }
  }

  function writeOutbox(batches, touched) {
    localStorage.setItem(OUTBOX_KEY, JSON.stringify({ batches, touched: [...touched] }));
  }

  function clearOutbox() { localStorage.removeItem(OUTBOX_KEY); }

  async function pull() {
    try {
      const r = await fetch(RAW + 'batches.json?t=' + Date.now());
      const d = r.ok ? await r.json() : [];
      return Array.isArray(d) ? d : [];
    } catch (e) { return []; }
  }

  // Sube los lotes `local` sobre lo que haya en main. Un lote que el panel
  // borró mientras el lab lo tocaba vuelve a aparecer: se prefiere recuperar
  // piezas apartadas a perderlas en silencio.
  async function pushBatches(local, msg) {
    const res = await GH().update('data/batches.json', cur => {
      if (cur !== undefined && !Array.isArray(cur)) throw new Error('batches.json no es una lista: no se escribe encima');
      const remote = cur || [];
      const byId = new Map(local.map(b => [b.id, b]));
      const out = remote.map(rb => {
        const lb = byId.get(rb.id);
        return lb ? { ...lb, name: rb.name, status: rb.status } : rb;
      });
      const fresh = local.filter(lb => !remote.some(rb => rb.id === lb.id));
      return fresh.concat(out);
    }, msg || 'update data/batches.json');
    return res.data;
  }

  // ── Receta → imagen ────────────────────────────────────────────────────────
  // La pieza apartada va con su paleta. El automático es para producir y mirar:
  // la seed sortea la paleta entre las que hay HOY, y ese sorteo cambia solo con
  // la fecha (el peso por antigüedad, ver _engine.js) o con la lista. Al apartar,
  // lo que se elige es lo que se vio, así que el lote guarda la paleta entera
  // —nombre, id y colores— y desde entonces la pieza se pinta con ella: en la
  // tira, en la vista del lote, en la impresión, en las cartelas y al publicar.
  // Es lo mismo que hace tools/rerender.mjs con una obra publicada: la lista
  // [esa paleta]. Si salió sola, el sorteo gasta la misma tirada que entonces y
  // devuelve la misma; si estaba fijada, no gasta ninguna. El resto del azar no
  // se mueve, así que la composición es la de siempre.
  // Medido el 7 de diciembre de 2026: de 20 piezas apartadas en automático y sin
  // publicar, 7 ya salían con otra paleta. Repetido el sorteo con la fecha en que
  // se apartaron, las 20 recuperaban la suya: no era la receta, era el reloj.
  // PAL_FROM = 'draw' es la regla de antes, al píxel: se vuelve a sortear cada vez
  // y solo se avisa de la deriva.
  const PAL_FROM = 'seen';
  // La paleta con la que se apartó: la guardada en la pieza o, en las apartadas
  // antes de que se guardara, la de ese nombre en la lista (por nombre, no por
  // posición: la posición cambia si se reordena palettes.json).
  function seenPalette(r, palettes) {
    if (r.palColors && r.palColors.length) return { id: r.palId, name: r.palName, colors: r.palColors };
    if (r.palName) { const p = (palettes || []).find(p => p.name === r.palName); if (p) return { id: p.id, name: p.name, colors: p.colors }; }
    return null;
  }
  // ¿Se apartó con una paleta que ya no se puede recuperar? Entonces se pinta con
  // el sorteo de hoy (o la posición fijada) y la miniatura sale en rojo.
  function lostPalette(r, palettes, from) {
    return (from || PAL_FROM) === 'seen' && !!r.palName && !seenPalette(r, palettes);
  }
  function palOptsFor(r, palettes, from) {
    const auto = r.palSel === 'auto' || r.palSel == null;
    const seen = (from || PAL_FROM) === 'seen' ? seenPalette(r, palettes) : null;
    if (seen) return { palettes: [{ ...seen, prob: 1 }], locked: !auto, lockedIdx: 0 };
    return auto ? { palettes } : { palettes, locked: true, lockedIdx: r.palSel };
  }
  // Al apartar: la pieza se lleva su paleta. Los harnesses ya mandan el nombre
  // de la que salió (palName); aquí se le añaden id y colores desde la misma
  // lista con que se pintó. Vale para todas las familias sin tocar su harness.
  function withPalette(r, palettes) {
    if (!r || !r.palName || (r.palColors && r.palColors.length)) return r;
    const p = (palettes || []).find(p => p.name === r.palName);
    return p ? { ...r, palId: p.id, palColors: p.colors.slice() } : r;
  }
  // El aviso en rojo de la tira y de la vista del lote. Con 'seen' solo hay
  // problema si la paleta con que se apartó ya no se puede recuperar; con 'draw'
  // (la regla de antes) avisa de la deriva del sorteo.
  function palWarning(it, res, palettes) {
    if (!res || !res.pal || !it.palName) return '';
    if (PAL_FROM === 'seen') return lostPalette(it, palettes) ? `se apartó con ${it.palName}, que ya no está: sale ${res.pal.name}` : '';
    return res.pal.name !== it.palName ? `deriva: era ${it.palName}, ahora ${res.pal.name}` : '';
  }
  // El código con que se apartó (diciembre de 2026). Publicar ya guardaba el
  // hash git del algo.js y del _engine.js; apartar no, y cuando el algoritmo
  // cambiaba, la pieza apartada salía distinta en la tira sin que nada lo
  // dijera. Ahora se guarda al apartar (it.code, como en la galería) y la tira
  // avisa si el algo.js cargado hoy no es el de entonces: la receta puede no
  // bastar. El hash del de hoy se calcula una vez por familia y página.
  const codeNow = {};   // work → hash del algo.js cargado, o '' si no está
  function codeWarning(it) {
    const then = it && it.code && it.code.algo, now = it && codeNow[it.work];
    return then && now && then !== now
      ? `se apartó con otro algo.js (${then.slice(0, 7)}; hoy ${now.slice(0, 7)}): puede no salir igual` : '';
  }
  function ruleWarning(it) {
    return it && it.offRule && it.offRule.length ? 'estudio, fuera de regla (' + it.offRule.join(', ') + '): no se publica' : '';
  }
  function learnCode(items, then) {
    const works = [...new Set((items || []).filter(it => it.code && it.code.algo).map(it => it.work))]
      .filter(w => !(w in codeNow));
    if (!works.length) return;
    works.forEach(w => { codeNow[w] = ''; });
    Promise.all(works.map(w => codeOf(w).then(c => { codeNow[w] = c.algo || ''; }).catch(() => {})))
      .then(() => { if (works.some(w => codeNow[w])) then(); });
  }
  // La proporción es parte de la receta: la misma seed en vertical no es un
  // recorte de la cuadrada, es otra composición. Todo render parte de aquí.
  // Un lote puede mezclar familias —un capítulo de Instagram es eso: una pieza de
  // cada una— y cada laboratorio carga SOLO su algo.js. Sin esto, las piezas de
  // las otras familias salían en blanco en la tira y, peor, en blanco al pliego.
  // El algoritmo que falte se pide a su carpeta, una vez, como hace la landing.
  const algoLoads = {};   // work → Promise<bool>
  const hasAlgo = w => !!(global.HOKS && global.HOKS[String(w || '').toUpperCase()]);
  function ensureWork(work) {
    if (hasAlgo(work)) return Promise.resolve(true);
    if (!algoLoads[work]) algoLoads[work] = new Promise(res => {
      const s = document.createElement('script');
      s.src = '../' + work + '/algo.js';
      s.onload = () => res(hasAlgo(work)); s.onerror = () => res(false);
      document.head.appendChild(s);
    });
    return algoLoads[work];
  }
  function ensureWorks(items) {
    return Promise.all([...new Set(items.map(it => it.work))].map(ensureWork)).then(() => items.filter(it => !hasAlgo(it.work)));
  }
  // ¿Hay piezas cuyo algoritmo aún no se ha pedido? (Las que ya fallaron no
  // cuentan: si no, la tira se repintaría sin fin esperando lo que no llega.)
  const pendingAlgo = items => items.some(it => !hasAlgo(it.work) && !algoLoads[it.work]);

  function dimsFor(r, shortSide) {
    return global.HOKS.fmtDims(r.format || 'square', shortSide);
  }
  // from: 'seen' | 'draw' — solo para comprobar la regla de antes; sin él, PAL_FROM.
  function renderRecipe(ctx, w, h, r, palettes, from) {
    const W = global.HOKS && global.HOKS[String(r.work || '').toUpperCase()];
    if (!W) return null;
    const o = palOptsFor(r, palettes, from);
    try { return W.render(ctx, w, h, r.seed >>> 0, { ...o, params: r.params || {} }); }
    catch (e) { return null; }
  }

  // ── Lo que se publica tiene que poder reimprimirse ─────────────────────────
  // Una pieza publicada guarda su receta COMPLETA y con qué código se pintó.
  // Antes solo quedaban seed y PNG: la paleta 'auto' depende de qué paletas
  // había ese día y el algo.js cambia, así que una pieza vieja ya no salía igual
  // y no se podía llevar a A2. Ahora:
  //   recipe — formato, params, la paleta con sus colores y si salió sola
  //            ('auto': consumió una tirada) o fijada ('locked': ninguna).
  //   code   — el hash git (blob SHA-1) del algo.js y del _engine.js que
  //            corrían: `git cat-file -p <hash>` devuelve el archivo exacto
  //            aunque después cambie. tools/rerender.mjs lo usa para reimprimir.
  //   El grano va SIEMPRE escrito en params: los harnesses lo mandan, pero una
  //   pieza publicada por otro camino (los capítulos de Instagram lo fueron)
  //   llegaba con params vacíos y heredaba el defecto del código. Si ese defecto
  //   cambia, la pieza cambia con él y `rerender --check` deja de pasar. La
  //   receta tiene que bastar sola.
  function recipeOf(it, pal) {
    const params = { ...(it.params || {}) };
    if (params.grainScale == null) params.grainScale = global.HOKS.GRAIN_DEFAULT;
    return {
      work: it.work, seed: it.seed >>> 0, format: it.format || 'square', base: it.base,
      params,
      pal: (it.palSel === 'auto' || it.palSel == null) ? 'auto' : 'locked',
      palette: pal ? { id: pal.id, name: pal.name, colors: pal.colors } : null,
    };
  }
  async function gitBlob(url) {
    // force-cache: el archivo que ya cargó la página, no uno desplegado después.
    const bytes = new Uint8Array(await (await fetch(url, { cache: 'force-cache' })).arrayBuffer());
    const head = new TextEncoder().encode('blob ' + bytes.length + '\0');
    const all = new Uint8Array(head.length + bytes.length); all.set(head); all.set(bytes, head.length);
    const h = new Uint8Array(await crypto.subtle.digest('SHA-1', all));
    return Array.from(h, b => b.toString(16).padStart(2, '0')).join('');
  }
  async function codeOf(work) {
    const code = {};
    const find = re => { const s = [...document.scripts].find(s => re.test(s.src.split('?')[0])); return s && s.src; };
    const src = { algo: find(new RegExp('/' + work + '/algo\\.js$')), engine: find(/\/_engine\.js$/) };
    for (const k in src) if (src[k]) { try { code[k] = await gitBlob(src[k]); } catch (e) {} }
    return code;
  }
  // La entrada de galería de una receta: la imagen a la resolución del sitio,
  // su receta y su código. Es lo que hace publicar, pieza a pieza.
  // La imagen va en su propio archivo, data/<obra>/<seed>-<savedAt>.jpg, y la
  // entrada solo la nombra (`src`): con el PNG dentro del JSON, 29 piezas de
  // PLLS con grano eran 68 MB en un archivo y GitHub no lo aceptó. JPEG al 92 %:
  // medido sobre ese drop, 140–320 KB por pieza (el PNG, 1,5–2 MB), y es lo que
  // raw.githubusercontent sirve con su tipo (image/jpeg); webp pesaba parecido.
  // La impresión no sale de aquí: sale de la receta, a 300 dpi.
  const PUB_TYPE = 'image/jpeg', PUB_Q = 0.92, PUB_EXT = 'jpg';
  function entryFor(it, palettes, code) {
    const c = document.createElement('canvas');
    const d = dimsFor(it, global.HOKS.PREVIEW_SHORT); c.width = d.W; c.height = d.H;
    const res = renderRecipe(c.getContext('2d'), d.W, d.H, it, palettes);
    if (!res) return null;
    const savedAt = Date.now();
    const path = 'data/' + it.work + '/' + (it.seed >>> 0) + '-' + savedAt + '.' + PUB_EXT;
    const bin = atob(c.toDataURL(PUB_TYPE, PUB_Q).split(',')[1]);
    const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const thumb = path.replace(/\.jpg$/, '-t.jpg');
    return { res, path, bytes, thumb, thumbBytes: GH().thumbBytes(c, d.W, d.H),
             entry: { seed: it.seed, src: path, thumb, w: d.W, h: d.H, savedAt,
                                        recipe: recipeOf(it, res.pal), code: code || {} } };
  }

  function mount(host, opts) {
    // El laboratorio es mesa de estudio (diciembre de 2026): ahí no hay lote.
    // Producir —apartar, sacar, publicar— es del drop (sketches/_drop/), que
    // monta el lote con lots:true. A los harnesses se les da un lote mudo con
    // la misma forma, para no tocar los diez.
    if (!opts.lots && global.HOKSLAB && global.HOKSLAB.STUDY) {
      host.innerHTML = '';
      const none = () => false;
      return { add: none, addTo: none, attach: () => {}, refresh: () => {}, toggle: none, has: none, openLot: () => {}, createDrop: () => null,
               renderFull: h => { h.innerHTML = '<span class="hb-empty">El lote vive en el drop: <a href="../_drop/">▶ drop</a></span>'; return 'sin lote'; },
               sheet: () => global.HOKS.DEFAULT_SHEET, get all() { return []; }, get open() { return null; } };
    }
    injectCss();
    const toast = opts.toast || (m => console.log(m));
    let batches = [];
    let openId = (() => { const v = localStorage.getItem(OPEN_KEY); return v ? parseInt(v, 10) : null; })();
    let pushTimer = null, dirty = false;
    // Lotes tocados aquí y aún no confirmados por GitHub, con un contador para
    // no dar por subido un lote que se volvió a tocar mientras se subía.
    const touched = new Map();
    const touch = id => touched.set(id, (touched.get(id) || 0) + 1);

    host.innerHTML =
      `<div class="hb-row"><select id="hb-sel"></select>` +
      `<button class="hb-btn" id="hb-new" title="Lote nuevo">+</button></div>` +
      // En vista única no había forma de meter la pieza en el lote salvo la
      // tecla `a`: el + solo existía sobre las miniaturas de la hoja de
      // contactos, y encima al pasar el ratón. El botón es la acción principal
      // del panel, así que va en el panel.
      `<button class="hb-btn hb-take" id="hb-add">+ Al lote<kbd>a</kbd></button>` +
      `<div class="hb-strip" id="hb-strip"></div>` +
      // El grano de la impresión. La obra lleva el suyo (su receta), pero cómo
      // sale en papel no se sabe hasta imprimirlo: a 300 dpi cada grano es un
      // bloque de varios píxeles (conserva su tamaño respecto a la obra), y la
      // tinta y el papel lo pueden empastar o perder. Esto solo cambia el
      // archivo que se descarga: ni la pieza, ni su receta, ni lo publicado.
      // El nombre del archivo lo dice, para no confundir pruebas con la obra.
      `<div class="hb-row"><select id="hb-grain" title="Solo el archivo de impresión: la obra publicada no cambia">` +
      `<option value="">grano · el de la obra</option><option value="0.5">grano · suave</option><option value="0">sin grano</option>` +
      `</select></div>` +
      `<div class="hb-row hb-exprow"><select id="hb-res">` +
      global.HOKS.SHEET_IDS.map(id => `<option value="${id}"${id === global.HOKS.DEFAULT_SHEET ? ' selected' : ''} title="${id} a 300 dpi">${id}</option>`).join('') +
      `</select><button class="hb-btn" id="hb-dl" title="El archivo de impresión: cada pieza re-renderizada al pliego elegido, a 300 dpi">↓ Impresión</button>` +
      // La obra y su cartela se imprimen juntas, así que se descargan juntas y
      // al mismo pliego: el selector de arriba manda sobre las dos.
      `<button class="hb-btn" id="hb-cart" title="Una cartela A5 por pieza">↓ Cartelas</button></div>` +
      // Publicar escribe en main, que es la web: es la acción más seria del
      // laboratorio y era un triángulo sin texto. Va sola y dice lo que hace.
      `<button class="hb-btn hb-pubbtn" id="hb-pub">▲ Publicar en la web</button>` +
      `<span class="hb-note" id="hb-note"></span>`;

    const $ = id => host.querySelector('#' + id);
    // El botón de añadir se guarda por referencia: el laboratorio lo saca del
    // panel y lo pone en la barra de encima de la obra, donde se mira.
    const addBtn = $('hb-add');
    const openBatch = () => batches.find(b => b.id === openId && b.status !== 'closed') || null;

    async function syncNow(msg) {
      clearTimeout(pushTimer);
      if (!touched.size) return;
      const sent = new Map(touched);
      const merged = await pushBatches(batches.filter(b => sent.has(b.id)), msg);
      sent.forEach((v, id) => { if (touched.get(id) === v) touched.delete(id); });
      // Se adopta lo de main (trae lo que haya cambiado el panel), salvo los
      // lotes que se han vuelto a tocar mientras tanto.
      const keep = new Map(batches.filter(b => touched.has(b.id)).map(b => [b.id, b]));
      batches = merged.map(b => keep.get(b.id) || b)
        .concat([...keep.values()].filter(b => !merged.some(m => m.id === b.id)));
      if (touched.size) writeOutbox(batches, touched.keys()); else { clearOutbox(); dirty = false; }
    }

    function schedulePush(id) {
      if (id != null) touch(id);
      dirty = true;
      // La selección se escribe primero en una cola recuperable. Si el token
      // falla o se cierra la pestaña durante el debounce, el siguiente arranque
      // retoma exactamente estas recetas en vez de fingir que se guardaron.
      writeOutbox(batches, touched.keys());
      clearTimeout(pushTimer);
      pushTimer = setTimeout(async () => {
        try {
          await syncNow();
          render();
          note('✓ guardado en GitHub');
          autoPublish();
          setTimeout(() => { if (!dirty) note(''); }, 1800);
        }
        catch (e) { note('⚠ pendiente de GitHub: ' + e.message); }
      }, PUSH_DELAY);
      note('guardado local · sincronizando con GitHub…');
    }
    function note(m) { $('hb-note').textContent = m; }

    function renderSelect() {
      const open = batches.filter(b => b.status !== 'closed');
      $('hb-sel').innerHTML = '<option value="">— sin lote —</option>' +
        open.map(b => `<option value="${Number(b.id)}"${b.id === openId ? ' selected' : ''}>${escHtml(b.name)} (${b.items.length})</option>`).join('');
    }
    function renderStrip() {
      const b = openBatch(), strip = $('hb-strip');
      // Sin lote no se deshabilita: añadir sin lote abre uno (pide nombre) con
      // la pieza ya dentro, que es lo que hace también la tecla a.
      addBtn.title = b ? 'Añade la pieza en pantalla al lote «' + b.name + '» (a)' : 'Crea un lote con esta pieza (a)';
      // Sin piezas no hay nada que sacar ni publicar: se esconde, en vez de
      // enseñar cuatro botones apagados.
      const exportRow = $('hb-res').parentNode, pub = $('hb-pub');
      const showExport = on => { exportRow.style.display = on ? '' : 'none'; pub.style.display = on ? '' : 'none'; };
      if (!b) { strip.innerHTML = '<span class="hb-empty">sin lote abierto · «+ al lote» crea uno con la pieza dentro</span>'; showExport(false); return; }
      if (!b.items.length) { strip.innerHTML = '<span class="hb-empty">vacío · «+ al lote» sobre la obra, o la tecla <b>a</b></span>'; showExport(false); return; }
      showExport(true);
      $('hb-dl').disabled = $('hb-cart').disabled = false;
      const faltan = b.items.filter(it => !it.published).length;
      pub.disabled = !faltan;
      pub.textContent = faltan ? `▲ Publicar en la web · ${faltan}` : '✓ Todo publicado';
      pub.title = faltan ? `Escribe ${faltan} pieza${faltan > 1 ? 's' : ''} en main: salen en hoks.design` : 'Todas las piezas de este lote ya están en la web';
      strip.innerHTML = '';
      if (pendingAlgo(b.items)) ensureWorks(b.items).then(() => renderStrip());
      learnCode(b.items, () => renderStrip());
      const palettes = opts.getPalettes ? opts.getPalettes() : [];
      b.items.forEach((it, i) => {
        const wrap = document.createElement('div'); wrap.className = 'hb-item';
        const c = document.createElement('canvas');
        const d = dimsFor(it, 64); c.width = d.W; c.height = d.H;
        const res = renderRecipe(c.getContext('2d'), d.W, d.H, it, palettes);
        const warn = palWarning(it, res, palettes) || codeWarning(it) || ruleWarning(it);
        if (warn) {
          wrap.classList.add('drift');
          wrap.title = `#${it.seed} · ${it.work.toUpperCase()} · ${warn}`;
        } else {
          wrap.title = `#${it.seed} · ${it.work.toUpperCase()}` + (res && res.pal ? ' · ' + res.pal.name : '') + (it.published ? ' · publicada' : '');
        }
        if (it.published) wrap.classList.add('pub');
        c.onclick = () => { location.href = '../' + it.work + '/?seed=' + (it.seed >>> 0); };
        const x = document.createElement('span'); x.className = 'hb-x'; x.textContent = '×';
        x.onclick = e => { e.stopPropagation(); b.items.splice(i, 1); schedulePush(b.id); render(); };
        wrap.appendChild(c); wrap.appendChild(x); strip.appendChild(wrap);
      });
    }
    function render() { renderSelect(); renderStrip(); if (opts.onChange) { try { opts.onChange(); } catch (e) {} } }

    // ── Acciones ─────────────────────────────────────────────────────────────
    // Apartar una pieza no tiene por qué ir al lote que esté abierto: mirando
    // doce a la vez uno separa a la vez para dos sitios distintos. addTo deja
    // elegir el destino sin cambiar de lote y sin perder el hilo de lo que se
    // está mirando.
    function addTo(id, seed) {
      const b = batches.find(v => v.id === id && v.status !== 'closed');
      if (!b) { toast('Sin lote abierto'); return false; }
      const r = withPalette(opts.getRecipe(seed), opts.getPalettes ? opts.getPalettes() : []);
      if (!r) return false;
      if (b.items.some(it => it.work === r.work && it.seed === r.seed)) { toast('Ya estaba en ' + b.name); return false; }
      const item = { ...r, addedAt: Date.now() };
      // Producir es elegir: con algún mando de la regla fijado, la pieza es un
      // estudio. Se aparta igual, marcada, y publicar no la deja pasar.
      const off = global.HOKSLAB && global.HOKSLAB.offRule ? global.HOKSLAB.offRule() : [];
      if (off.length) item.offRule = off;
      b.items.push(item);
      schedulePush(b.id); render();
      // El código con que se aparta, en cuanto se sabe (es asíncrono). Si no se
      // puede calcular, la pieza queda como antes, sin code: no se inventa.
      codeOf(r.work).then(code => {
        if (!code || !code.algo || !b.items.includes(item)) return;
        item.code = code; codeNow[r.work] = codeNow[r.work] || code.algo; schedulePush(b.id);
      }).catch(() => {});
      toast(`→ ${b.name} (${b.items.length}) · sincronizando` + (item.offRule ? ' · estudio, no se publica (' + item.offRule.join(', ') + ')' : ''));
      return true;
    }
    function add(seed) {
      const b = openBatch();
      // Sin lote abierto, apartar no debe morir en silencio: se crea uno
      // (pide nombre) y la pieza entra ya dentro. El primer "+" abre lote.
      if (!b) { return !!create(seed); }
      return addTo(b.id, seed);
    }
    function create(seed) {
      const name = prompt('Nombre del lote:');
      if (!name) return null;
      const b = { id: Date.now(), name: name.trim(), status: 'open', created: Date.now(), items: [] };
      batches.unshift(b); openId = b.id; localStorage.setItem(OPEN_KEY, String(openId));
      schedulePush(b.id); render();
      if (seed != null) addTo(b.id, seed);
      return b;
    }

    // ── Apartar desde la hoja de contactos ──────────────────────────────────
    // El ojo decide mirando las doce, así que apartar tiene que ser un gesto de
    // ahí y no un viaje al panel. Dos caminos al mismo sitio: el "+" para la
    // mano rápida, y el botón derecho para cuando el destino importa —abre el
    // menú de lotes abiertos, y desde ahí también se crea uno nuevo con la
    // pieza ya dentro.
    function closeMenu() { const m = document.getElementById('hb-menu'); if (m) m.remove(); }
    function openMenu(ev, seed, onAdd) {
      closeMenu();
      const m = document.createElement('div');
      m.id = 'hb-menu'; m.className = 'hb-menu';
      const open = batches.filter(b => b.status !== 'closed');
      const item = (label, fn, cls) => {
        const el = document.createElement('button');
        el.className = 'hb-mi' + (cls ? ' ' + cls : ''); el.textContent = label;
        el.onclick = () => { closeMenu(); fn(); };
        m.appendChild(el);
      };
      if (open.length) {
        open.forEach(b => item(
          (b.id === openId ? '● ' : '○ ') + b.name + '  (' + b.items.length + ')',
          () => { if (addTo(b.id, seed) && onAdd) onAdd(); }));
      } else item('sin lotes abiertos', () => {}, 'hb-mi-off');
      item('+ Lote nuevo…', () => { if (create(seed) && onAdd) onAdd(); }, 'hb-mi-new');
      document.body.appendChild(m);
      // Anclado al cursor, pero sin salirse: un menú medio fuera de la ventana
      // no es un menú.
      const r = m.getBoundingClientRect();
      m.style.left = Math.min(ev.clientX, innerWidth  - r.width  - 8) + 'px';
      m.style.top  = Math.min(ev.clientY, innerHeight - r.height - 8) + 'px';
      setTimeout(() => {
        document.addEventListener('click', closeMenu, { once: true });
        document.addEventListener('contextmenu', closeMenu, { once: true });
      }, 0);
    }

    // Deja una miniatura lista para apartarse. Lo llaman los cinco laboratorios:
    // el gesto es el mismo en todos, así que el código también.
    function attach(fig, seed) {
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.className = 'hb-add'; plus.textContent = '+ lote';
      plus.title = 'Añadir al lote — botón derecho para elegir a cuál';
      plus.addEventListener('mousedown', e => e.preventDefault());
      const done = () => { const b = openBatch(); plus.classList.add('done'); plus.textContent = '✓ ' + (b ? b.name : 'en lote'); };
      // La pieza ya apartada se ve apartada: volver al grid no la "olvida".
      const b0 = openBatch();
      if (b0 && b0.items.some(it => it.work === opts.work && (it.seed >>> 0) === (seed >>> 0))) done();
      plus.onclick = ev => { ev.stopPropagation(); if (plus.classList.contains('done')) return; if (add(seed)) done(); };
      plus.oncontextmenu = ev => { ev.preventDefault(); ev.stopPropagation(); openMenu(ev, seed, done); };
      fig.oncontextmenu = ev => { ev.preventDefault(); openMenu(ev, seed, done); };
      // Va en el pie, junto a la seed; si la miniatura no tiene pie, se le pone.
      let cap = fig.querySelector('figcaption');
      if (!cap) { cap = document.createElement('figcaption'); fig.appendChild(cap); }
      const wrap = document.createElement('div'); wrap.className = 'hb-cap';
      const label = document.createElement('span');
      while (cap.firstChild) label.appendChild(cap.firstChild);
      wrap.appendChild(label); wrap.appendChild(plus); cap.appendChild(wrap);
      return plus;
    }
    // Exportar: se regenera desde la receta, así que la resolución la eliges ahora
    // y no cuando guardaste. Es la ventaja de haber guardado reglas y no píxeles.
    async function download() {
      const b = openBatch(); if (!b || !b.items.length) return;
      const sheet = $('hb-res').value;
      const palettes = opts.getPalettes ? opts.getPalettes() : [];
      // Nunca un pliego en blanco: si el algoritmo de una pieza no carga, se dice.
      const sin = await ensureWorks(b.items);
      if (sin.length) { note('⚠ no carga el algoritmo de ' + [...new Set(sin.map(it => it.work))].join(', ') + ': no se exporta nada'); return; }
      const gv = $('hb-grain').value, gTag = gv === '' ? '' : gv === '0' ? '_sin-grano' : '_grano-suave';
      const forPrint = it => gv === '' ? it : { ...it, params: { ...(it.params || {}), grainScale: Number(gv) } };
      note(`generando ${b.items.length} PNG a ${sheet} · 300 dpi${gv === '' ? '' : gv === '0' ? ' · sin grano' : ' · grano suave'}…`);
      // exportPrint re-renderiza a tamaño de papel (no reescala) y avisa si el
      // navegador no puede con ese lienzo.
      b.items.forEach((it, i) => setTimeout(() => {
        try {
          global.HOKS.exportPrint({
            name: `${b.name.replace(/\s+/g, '_')}_${i + 1}_${it.work}_${it.seed}${gTag}`,
            fmt: it.format || 'square', sheet,
            render: (ctx, W, H) => renderRecipe(ctx, W, H, forPrint(it), palettes),
          });
        } catch (e) { note('⚠ ' + e.message); }
        if (i === b.items.length - 1) note('');
      }, i * 400));
    }

    // Las cartelas del lote. Una obra sin su hoja no está lista para colgar, y
    // hacerlas de una en una desde la vista única es contar las piezas dos
    // veces. La miniatura se pinta aquí desde la misma receta, y la paleta es la
    // que SALIÓ en ese render: la de la pieza apartada, la misma que se publica.
    async function downloadCartelas() {
      const b = openBatch(); if (!b || !b.items.length) return;
      const sheet = $('hb-res').value;
      const palettes = opts.getPalettes ? opts.getPalettes() : [];
      const sin = await ensureWorks(b.items);
      if (sin.length) { note('⚠ no carga el algoritmo de ' + [...new Set(sin.map(it => it.work))].join(', ')); return; }
      note(`generando ${b.items.length} cartela(s) A5…`);
      for (let i = 0; i < b.items.length; i++) {
        const it = b.items[i];
        try {
          const d = dimsFor(it, 420);
          const thumb = document.createElement('canvas'); thumb.width = d.W; thumb.height = d.H;
          const res = renderRecipe(thumb.getContext('2d'), d.W, d.H, it, palettes);
          await global.HOKSCARTELA.download({
            work: it.work, seed: it.seed >>> 0,
            format: it.format || 'square', field: (it.params && it.params.field) || 'sheet',
            sheet, palette: (res && res.pal && res.pal.name) || it.palName || '—',
            palColors: (res && res.pal && res.pal.colors) || [],
            thumb, year: new Date().getFullYear(),
          });
          thumb.width = thumb.height = 0;
        } catch (e) { note('⚠ ' + e.message); return; }
      }
      note('');
      toast(`${b.items.length} cartela(s) A5 · 148×210 mm · 300 dpi`);
    }

    // Publicar: el lote es la curaduría, así que la galería pública se alimenta
    // de aquí y no de un botón suelto en la página de obra. La imagen se fabrica
    // ahora, desde la receta, a la resolución del sitio.
    // Mientras se publica, salir de la página (atrás, cerrar, recargar) corta
    // la publicación: las imágenes se pintan aquí y el commit va al final, así
    // que en GitHub no queda nada a medias, pero tampoco nada hecho. Se avisa.
    let publishing = false;
    global.addEventListener && global.addEventListener('beforeunload', e => { if (publishing) { e.preventDefault(); e.returnValue = ''; } });
    async function publish(o) {
      if (publishing) return;
      publishing = true;
      let done = 0;
      try { done = await publishNow(o || {}); return done; }
      finally { publishing = false; if (o && o.auto && done) autoPublish(); }   // si se eligió más mientras publicaba; si falla, no reintenta en bucle
    }
    // En un drop, lo elegido ES lo publicado (12 de diciembre de 2026): no hay
    // un segundo paso. Cuando la elección ya está guardada en GitHub, lo que
    // falte por publicar del drop abierto se publica solo, sin preguntar. Así
    // un drop con piezas elegidas siempre está en la web, y la familia tiene
    // drop publicado si y solo si tiene piezas elegidas en un drop.
    let autoTimer = null;
    function autoPublish() {
      clearTimeout(autoTimer);
      autoTimer = setTimeout(() => {
        const b = openBatch();
        if (!b || !b.drop || publishing || dirty) return;
        if (!b.items.some(it => !it.published)) return;
        publish({ auto: true });
      }, 600);
    }
    async function publishNow(o) {
      const b = openBatch(); if (!b || !b.items.length) return;
      const pending = b.items.filter(it => !it.published);
      if (!pending.length) { toast('Todo el lote ya está publicado'); return; }
      // La regla es la obra: un estudio (algún mando fijado al apartar) no sale.
      const studies = pending.filter(it => ruleWarning(it));
      if (studies.length) {
        note('⚠ ' + studies.length + ' pieza' + (studies.length > 1 ? 's son estudios' : ' es un estudio') +
             ' (mandos fijados al apartar): quítala' + (studies.length > 1 ? 's' : '') + ' del lote o vuelve a apartarla' +
             (studies.length > 1 ? 's' : '') + ' con todo en auto. No se publica nada.');
        return;
      }
      const fams = [...new Set(pending.map(it => it.work.toUpperCase()))].join(', ');
      const ya = b.items.length - pending.length;
      if (!o.auto && !confirm(`¿Publicar en la web ${pending.length} pieza${pending.length > 1 ? 's' : ''} de «${b.name}» (${fams})?\n\n` +
        `Se escribe directamente en main: salen en hoks.design en cuanto GitHub lo sirva, y quedan en la galería de su familia.` +
        (ya ? `\n${ya} ya estaba${ya > 1 ? 'n' : ''} publicada${ya > 1 ? 's' : ''} y no se repite${ya > 1 ? 'n' : ''}.` : ''))) return;
      const palettes = opts.getPalettes ? opts.getPalettes() : [];
      const sin = await ensureWorks(pending);
      if (sin.length) { note('⚠ no carga el algoritmo de ' + [...new Set(sin.map(it => it.work))].join(', ') + ': no se publica nada'); return; }
      const byWork = {};
      pending.forEach(it => { (byWork[it.work] = byWork[it.work] || []).push(it); });
      note('');
      let done = 0, warned = false;
      for (const work of Object.keys(byWork)) {
        note('publicando ' + work.toUpperCase() + '…');
        const code = await codeOf(work);
        const made = [], usage = [];
        for (const it of byWork[work]) {
          const m = entryFor(it, palettes, code);
          if (!m) continue;
          made.push({ it, m });
          // La paleta que va al índice es la que ha salido en ESTE render: con
          // PAL_FROM 'seen', la de la pieza apartada. Manda el píxel publicado.
          if (m.res.pal) usage.push({ family: work, seed: it.seed >>> 0, savedAt: m.entry.savedAt,
                                      paletteId: m.res.pal.id, paletteName: m.res.pal.name });
        }
        if (!made.length) continue;
        // TODO en un commit (12 de diciembre de 2026): las imágenes, la galería,
        // la marca de publicada en el lote y el índice de uso de paletas. Antes
        // eran tres escrituras seguidas, y si la página se cerraba o una fallaba
        // entre medias quedaban piezas en la web sin su fila de paleta (pasó con
        // el primer drop de DTK: 11 publicadas, 0 en el índice). Si main avanza
        // mientras tanto, las tres se rehacen sobre lo nuevo.
        const seeds = new Set(made.map(x => x.it.seed >>> 0));
        try {
          const files = {}; made.forEach(x => { files[x.m.path] = x.m.bytes; files[x.m.thumb] = x.m.thumbBytes; });
          await GH().commit({ files, json: {
            ['data/' + work + '.json']: cur => {
              if (cur !== undefined && !Array.isArray(cur)) throw new Error(work + '.json no es una lista: no se escribe encima');
              return made.map(x => x.m.entry).concat(cur || []);
            },
            'data/batches.json': cur => {
              if (!Array.isArray(cur)) return undefined;
              const lot = cur.find(x => x && x.id === b.id); if (!lot) return undefined;
              (lot.items || []).forEach(it => { if (it.work === work && seeds.has(it.seed >>> 0)) it.published = true; });
              return cur;
            },
            'data/palette-usage.json': cur => {
              if (!usage.length) return undefined;
              if (cur !== undefined && !(cur && Array.isArray(cur.works))) throw new Error('palette-usage.json no tiene la forma esperada: no se escribe encima');
              const data = cur || { works: [] };
              data.works.unshift(...usage.filter(r => r.paletteId != null).map(r => ({ family: r.family, seed: Number(r.seed), savedAt: r.savedAt,
                paletteId: r.paletteId, paletteName: r.paletteName, source: 'save' })));
              data.generated = Date.now();
              return data;
            },
          } }, 'publish ' + made.length + ' ' + work + ' from ' + b.name);
        } catch (e) { warned = true; note('⚠ ' + work + ': ' + e.message + ' · no se ha publicado nada de ' + work.toUpperCase()); break; }
        // Publicada ya en main (lote incluido): se marca también la copia local.
        const cur = batches.find(x => x.id === b.id) || b;
        cur.items.forEach(it => { if (it.work === work && seeds.has(it.seed >>> 0)) it.published = true; });
        done += made.length;
        render();
      }
      if (!warned) note('');
      render();
      if (done) toast('Publicado · ' + done + ' pieza(s)');
      return done;
    }


    // ── Vista completa ───────────────────────────────────────────────────────
    // La tira del panel dice QUÉ hay; para decidir qué se queda hace falta ver
    // el lote entero y del tamaño en que se mira una obra. Se pinta en el mismo
    // contenedor que la hoja de contactos: es el otro modo de mirar del lab.
    function renderFull(host) {
      const b = openBatch();
      host.innerHTML = '';
      if (!b) { host.innerHTML = '<span class="hb-empty">sin lote abierto</span>'; return 'sin lote'; }
      if (!b.items.length) { host.innerHTML = '<span class="hb-empty">lote vacío</span>'; return b.name + ' · vacío'; }
      if (pendingAlgo(b.items)) ensureWorks(b.items).then(() => { if (host.isConnected) renderFull(host); });
      learnCode(b.items, () => { if (host.isConnected) renderFull(host); });
      const palettes = opts.getPalettes ? opts.getPalettes() : [];
      b.items.forEach((it, i) => {
        const fig = document.createElement('figure');
        const d = dimsFor(it, 300);
        const c = document.createElement('canvas'); c.width = d.W; c.height = d.H;
        const res = renderRecipe(c.getContext('2d'), d.W, d.H, it, palettes);
        const warn = palWarning(it, res, palettes) || codeWarning(it) || ruleWarning(it);
        const cap = document.createElement('figcaption');
        cap.textContent = `${it.work.toUpperCase()} #${it.seed}` + (res && res.pal ? ' · ' + res.pal.name : '') +
          (it.published ? ' · publicada' : '') + (warn ? ' · ⚠ ' + warn : '');
        if (warn) cap.style.color = '#c0392b';
        c.style.cursor = 'pointer';
        c.title = 'Abrir esta receta en su laboratorio';
        c.onclick = () => { location.href = '../' + it.work + '/?seed=' + (it.seed >>> 0); };
        const x = document.createElement('button');
        x.className = 'hb-btn'; x.textContent = '× quitar';
        x.style.cssText = 'margin-top:4px;padding:3px 6px;font-size:9px';
        x.onclick = () => { b.items.splice(i, 1); schedulePush(b.id); render(); renderFull(host); };
        fig.appendChild(c); fig.appendChild(cap); fig.appendChild(x);
        host.appendChild(fig);
      });
      return `${b.name} · ${b.items.length} pieza(s) · el pliego, la descarga y las cartelas, en el panel`;
    }

    $('hb-pub').onclick = publish;
    $('hb-sel').onchange = () => {
      const v = $('hb-sel').value;
      openId = v ? parseInt(v, 10) : null;
      if (openId) localStorage.setItem(OPEN_KEY, String(openId)); else localStorage.removeItem(OPEN_KEY);
      render();
    };
    // Sin flecha, onclick le pasaba el evento como seed: cada lote nuevo nacía
    // con una pieza de seed 0 dentro (el evento >>> 0 es 0).
    $('hb-new').onclick = () => create();
    $('hb-dl').onclick = download;
    $('hb-cart').onclick = downloadCartelas;
    addBtn.onclick = () => {
      if (!opts.getSeed) { toast('El harness no expone la seed actual'); return; }
      if (add(opts.getSeed())) { addBtn.textContent = '✓ En el lote';
        setTimeout(() => { addBtn.innerHTML = '+ Al lote<kbd>a</kbd>'; }, 1100); }
    };

    // Avisa si te vas con cambios sin commitear.
    window.addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

    render();
    pull().then(d => {
      const pending = readOutbox();
      batches = d;
      if (pending) {
        // Lo pendiente se pone encima de lo de main, lote a lote.
        const mine = new Map(pending.batches.filter(b => pending.touched.includes(b.id)).map(b => [b.id, b]));
        batches = d.map(b => mine.get(b.id) || b)
          .concat([...mine.values()].filter(b => !d.some(x => x.id === b.id)));
        mine.forEach((b, id) => touch(id));
      }
      render();
      if (pending && touched.size) {
        note('recuperado · sincronizando con GitHub…');
        schedulePush();
      }
    });

    // El pliego se elige una sola vez y aquí: la descarga de la obra y la de su
    // cartela tienen que hablar del mismo papel.
    // ── Drops (diciembre de 2026) ───────────────────────────────────────────
    // Un drop es un lote con su receta de tirada: familia, formato, paleta,
    // cuántas y desde qué seed. Las piezas se eligen en sketches/_drop/; lo
    // elegido son los items del lote, así que apartar, sacar y publicar son
    // los de siempre.
    function createDrop(name, drop) {
      const b = { id: Date.now(), name: String(name || '').trim() || 'drop', status: 'open', created: Date.now(), items: [], drop };
      batches.unshift(b); openId = b.id; localStorage.setItem(OPEN_KEY, String(openId));
      schedulePush(b.id); render();
      return b;
    }
    function openLot(id) {
      openId = id; if (id) localStorage.setItem(OPEN_KEY, String(id)); else localStorage.removeItem(OPEN_KEY);
      render();
      autoPublish();   // un drop con elegidas sin publicar (los de antes de esta regla) se pone al día al abrirlo
    }
    function has(work, seed) {
      const b = openBatch();
      return !!(b && b.items.some(it => it.work === work && (it.seed >>> 0) === (seed >>> 0)));
    }
    // Renombrar y borrar un drop desde su página. Borrar solo si no ha
    // publicado nada: despublicar toca las galerías y eso lo hace el panel.
    // (El nombre y el estado los manda main al sincronizar, así que se
    // escriben directamente, como hace el panel.)
    async function renameLot(id, name) {
      const b = batches.find(v => v.id === id); const n = String(name || '').trim();
      if (!b || !n || n === b.name) return false;
      try {
        await GH().update('data/batches.json', cur => {
          if (cur !== undefined && !Array.isArray(cur)) throw new Error('batches.json no es una lista');
          const x = (cur || []).find(v => v.id === id); if (!x) return undefined; x.name = n; return cur;
        }, 'rename drop ' + n);
      } catch (e) { note('⚠ no se pudo renombrar: ' + e.message); return false; }
      b.name = n; render(); return true;
    }
    async function removeLot(id) {
      const b = batches.find(v => v.id === id); if (!b) return false;
      if (b.items.some(it => it.published)) { toast('Tiene piezas publicadas: bórralo en el panel'); return false; }
      try {
        await GH().update('data/batches.json', cur => {
          if (cur !== undefined && !Array.isArray(cur)) throw new Error('batches.json no es una lista');
          const list = (cur || []).filter(v => v.id !== id); return list.length === (cur || []).length ? undefined : list;
        }, 'delete drop ' + b.name);
      } catch (e) { note('⚠ no se pudo borrar: ' + e.message); return false; }
      batches = batches.filter(v => v.id !== id); touched.delete(id);
      if (openId === id) { openId = null; localStorage.removeItem(OPEN_KEY); }
      writeOutbox(batches, touched.keys());
      render(); return true;
    }
    // Elegir y deselegir con el mismo gesto. Lo publicado no se quita desde aquí:
    // despublicar es otra decisión.
    function toggle(work, seed) {
      const b = openBatch(); if (!b) return false;
      const i = b.items.findIndex(it => it.work === work && (it.seed >>> 0) === (seed >>> 0));
      if (i < 0) return addTo(b.id, seed);
      if (b.items[i].published) { toast('Publicada: no se quita desde aquí'); return true; }
      b.items.splice(i, 1); schedulePush(b.id); render();
      return false;
    }

    return { add, addTo, attach, refresh: render, renderFull, sheet: () => $('hb-res').value,
             createDrop, openLot, has, toggle, renameLot, removeLot, publish,
             get all() { return batches; },
             get open() { return openBatch(); } };
  }

  global.HOKSBATCH = { mount, renderRecipe, entryFor, codeOf, withPalette, seenPalette, PAL_FROM, codeWarning };
})(typeof window !== 'undefined' ? window : globalThis);
