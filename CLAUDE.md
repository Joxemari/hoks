# CLAUDE.md — hoks

Guía para sesiones futuras. Léela antes de tocar nada.

## Qué es

Web de arte generativo / algorítmico bajo el alias **hoks** (Joxemari Gallastegi,
Donostia / Stanford). Sistemas que producen imagen a partir de código y azar
controlado: cada pieza nace de una *seed* y un RNG determinista.

**HTML/JS vanilla. Sin framework, sin bundler, sin paso de build.** Lo que se
commitea es exactamente lo que se publica. Las obras **graduadas** (plls,
krrtk, dtk, dtkrt, eclps, trzs, evol, ptzd, hrrs) tienen su algoritmo en `sketches/<obra>/algo.js` (fuente única,
compartida entre laboratorio y producción); las páginas de las demás series aún
llevan su JS *inline*. No hay módulos ni dependencias instaladas salvo una
webfont: **League Spartan** (Google Fonts), cargada desde `nav.js`.

**Sistema de diseño (2026).** El sitio dejó atrás el "Courier New único" por un
lenguaje de dos voces: **League Spartan** (display — títulos, nombres de familia,
botones) + **la mono del sistema** (captions, datos, operativa: `--mono`, SF Mono /
Consolas / Menlo según el equipo; el laboratorio sigue en Courier New). Paleta en tokens `:root`
que inyecta `nav.js` en todas las páginas: `--paper #fbfbfa`, `--ink #0a0a0a`,
`--blue #000ef7`, `--acid #dcff32`, `--line #e7e5df`, `--mut #8a8983`,
`--body #26251f`, `--red #c0392b`. El nav es un **cajón azul** que entra desde la
derecha (el burger lo abre); la marca es la "o" cruzada pintada a mano
(`monogram.png` en la raíz, servida same-origin porque una `-webkit-mask`
cross-origin la bloquean algunos navegadores; `logo_tall.png` es la versión alta
para landing/About). El canvas de diseño de todas las pantallas vive en
`_preview/design/` (artboards `*.dc.html`). Ojo: **el laboratorio (`sketches/`)
no carga `nav.js`**, así que cada harness define sus propios tokens `:root`
(todos llevan ya `--paper`, `--blue` y `--acid` del sistema nuevo).

## Estructura

### Páginas

- **`index.html`** — Landing, página autónoma (no carga `nav.js`: trae su
  propio cajón, sin selector de idioma). **Se ejecuta con el scroll** (diciembre
  de 2026, antes prototipo en `_preview/landing-scroll.html`): la obra se pinta
  sola a sangre y se recoge sobre el papel con su sello (sin frase: la pregunta del About no va aquí); la tesis
  —code proposes, geometry translates, matter negotiates, con las frases del
  About— se escribe y se decodifica al bajar y se deshace al subir; luego la
  **sala** (hoja de contactos con obras dibujadas en vivo) y el pie: lo último que se ve es obra. Sin sección de paletas ni capítulos: o todas o ninguna, y las paletas
  ya tienen su página. El texto sale del About: no se escribe narrativa nueva aquí. El sonido
  (`hall-loop.wav` y el clic de teclado) arranca **apagado**: suena solo si el
  visitante pulsa *Sound*. No carga obra
  guardada: todo sale de los `sketches/<slug>/algo.js`. **El catálogo lo pone
  `works.json`**: una familia `active` sale aquí sin tocar código. TRZS se queda
  fuera del muro (tarda ~600 ms por render) y TRZS y ECLPS fuera del splash.
  Su `workHref` repite la regla de `HOKSNAV.workHref` porque no carga `nav.js`.
- **Páginas de obra** — **archivo, no herramienta**. Las graduadas
  (`plls.html`, `krrtk.html`, `dtk.html`, `dtkrt.html`) son cascarones de 20
  líneas que cargan `work-page.js`: nombre, narrativa (`description` de
  `works.json`), las piezas elegidas (`data/<obra>.json`, con lupa al clic) y un
  **lienzo vivo mudo** que se regenera al clic — sin panel, sin traits, sin
  rareza, sin guardar. La rareza es lenguaje de edición: describe la
  improbabilidad de una tirada que nadie posee, así que vive en el laboratorio.
  Una familia **sin cascarón propio** no se queda sin sección: cae a
  **`work.html?w=<slug>`**, la misma página genérica, que carga el algo.js por su
  slug. El campo `page` de `works.json` decide cuál usa cada una — las veteranas
  lo tienen porque sus URLs estuvieron publicadas; una familia nueva no lo lleva
  y por eso activarla basta. Las heredadas (`bzrs.html`) siguen con
  su generador inline **congelado**: son inactivas y su algoritmo aún no está
  graduado, así que ahí sí quedan Generate, formato/pliego, Save (que además
  apunta la paleta en `data/palette-usage.json`, ver `usage.js`) y Download.
  Publicar lo nuevo, en cambio, es cosa del lote.
- **`about.html`** — Texto leído de `data/site.json` (con *fallback* embebido).
- **`palettes.html`** — Galería de paletas desde `data/palettes.json`; muestra
  activas/inactivas, **sin fechas, sin probabilidad y sin rareza**: la rareza de
  una paleta no es una regla de diseño sino un síntoma de la producción (cuántas
  obras la usan), y ese recuento es dato interno. **Solo con sesión admin** aparece
  arriba una **rejilla de uso** al estilo del grid de actividad de GitHub: una
  celda por paleta en orden de catálogo (12 por fila), tono en 5 niveles según
  cuántas obras guardadas la usan, celda con borde = paleta retirada. Click en
  una celda = filtrar por esa paleta; con sesión admin cada tarjeta lleva además
  su contador `×N`, hay orden *por uso* y un botón **Copy data** que copia el
  volcado en TSV (paleta, colores, prob, obras, cuota, familias) para trabajar la
  narrativa de escasez fuera de la web. Sin sesión no se pinta ni se llega a
  pedir `palette-usage.json`: el uso es dato interno, y por eso ese bloque va en
  inglés y fuera de i18n, como el resto de la operativa. Enlace desde el panel:
  pestaña *paletas* → **rejilla de uso**.
- **`admin.html`** — Panel. **Se entra con el token de GitHub**, que se
  comprueba contra GitHub (permiso de escritura en este repo); no hay
  contraseña: la que hubo estaba escrita en este archivo público y se
  comprobaba en el navegador, así que no protegía nada. Cerrar sesión borra el
  token del navegador. Gestiona paletas, familias (`works.json`), contenido
  (`site.json`), lotes y galerías. Escribe commiteando directamente a `main`
  por la Contents API, siempre a través de `gh-store.js`. Cuatro pestañas
  (familias · lotes · paletas · sitio y taller). Cada familia es un desplegable
  cerrado cuya cabecera dice si está en la web, cuántas obras tiene publicadas
  (del índice `palette-usage.json`, no de la galería) y su último lote; dentro,
  lo frecuente arriba (en la web, año, lab) y lo raro abajo (textos, formatos,
  zona de borrado). La galería de cada familia se carga solo al abrir su
  desplegable (entre todas pesan decenas de MB) y avisa si no cuadra con el
  índice. La descripción se edita por lengua y se guarda en la forma que tenía
  (cadena o `{eu,es,en}`); antes un objeto salía como «[object Object]» y
  guardarlo borraba los tres idiomas. Carga `sketches/_engine.js` solo por los
  interruptores de paleta (ver § Motor común);
  borrar una pieza quita también su fila de `palette-usage.json`. En cada familia
  graduada muestra un enlace **Lab** (`sketches/<slug>/`), solo visible desde el
  panel y presente también en las apagadas —el lab las abre igual—. El check
  *Active* de cada familia es el interruptor de la web entera: al marcarlo, la
  obra aparece en la landing, en el dropdown *Work* y con su sección, sin tocar
  código.

### Compartido

- **`nav.js`** — Se incluye en todas las páginas. Inyecta `<nav>` (logo "hoks",
  dropdown *Work*, About, Palettes), favicon SVG, footer (© hoks, contacto,
  Instagram si está en `site.json`) y badge ADMIN si hay sesión. **El dropdown
  se escribe desde `works.json`**, una entrada por familia activa en el orden del
  catálogo; la lista que hay en el archivo es solo el arranque, para que no
  parpadee y para sobrevivir sin red. Exporta `HOKSNAV.workHref(w)` —la regla de
  a dónde lleva una familia, `page` o la genérica— porque la landing enlaza a lo
  mismo y dos reglas darían dos destinos. Aloja también el i18n
  (`window.HOKSI18N`, diccionarios EU/ES/EN).
- **`palette-picker.js`** — Selector de paleta, **componente único** de toda la
  web y del laboratorio (`HOKSPAL.mount(host, {palettes, index, onChange})`).
  Cada opción muestra la paleta entera en una franja de color —elegir paleta es
  elegir color, no nombre— y se navega con teclado (↑↓, Home/End, tecleo para
  buscar, Esc). Trae su propio CSS inyectado; las páginas solo ponen un
  `<div id="palPicker">`. Antes esto estaba copiado en 8 páginas con 3 variantes
  distintas: si tocas el desplegable, tócalo aquí.
- **`work-page.js`** — La página de obra graduada, una sola vez: narrativa,
  piezas elegidas y lienzo vivo mudo. La usan los cascarones (`HOKSWORK.init`) y
  `work.html`, que es el mismo cascarón sin obra fija: lee el slug del `?w=`,
  pide su algo.js y llama a lo mismo.
- **`static-gen.js`** — El HTML que lee una máquina: cabecera, JSON-LD y el
  bloque `#hoks-static` de una página de familia, más `sitemap.xml`. Lo llama
  `admin.html` al guardar (y `tools/static.mjs` desde node). Ver § Buscadores y
  agentes: las páginas de familia son artefacto derivado de `works.json`, no se
  editan a mano.
- **`gh-store.js`** — **El único sitio que escribe en el repo** (panel, lab,
  índice de uso). `HOKSGH.commit` escribe varios archivos en un commit (las
  imágenes de una publicación con su índice). Escribe con el `sha` de lo que leyó, así que si el archivo
  cambió entretanto GitHub da conflicto en vez de ganar el último. Dos formas:
  `HOKSGH.update(path, fn, msg)` para operaciones (añadir piezas, borrar una,
  renombrar un lote: se reaplican sobre lo nuevo si hubo conflicto) y
  `HOKSGH.put(path, data, msg, sha)` para formularios ("este es el archivo";
  si cambió, el panel pide recargar). Lee con el tipo *raw* de la API, que
  sirve hasta 100 MB: el JSON normal deja el contenido vacío por encima de
  1 MB. Un archivo que existe y no es JSON válido **no** se sobrescribe.
  Si añades un `fetch(... PUT)` a la Contents API en otro sitio, estás
  reintroduciendo el bug que esto arregla.
- **`usage.js`** — Registro de uso de paletas (`data/palette-usage.json`).
  `HOKSUSAGE.load()` / `.counts()` los lee (palettes.html, solo con sesión
  admin); `.recordMany()` añade filas al **publicar un lote** desde el
  laboratorio (un commit por publicación, no uno por pieza) y `.record()` añade
  una al Guardar en las páginas heredadas. Sin token de admin no escribe.

- **`_social/kit.js`** — `HOKSPOST`, el sistema de diseño de las publicaciones
  (formatos, márgenes, cartela, pie, hashtags y el *assembling*). Componente
  único: lo usan `post.html` y el banco de vídeo de `_social/`. Hoja de
  especímenes en `_social/kit.html`; especificación en `BRAND.md` §9. Si algo va
  a redes, sale de aquí. `post.html` carga los `algo.js` reales: antes llevaba
  copias pegadas que se quedaron atrás y pintaban otra obra para la misma seed.

No hay otro CSS/JS global: cada página trae su propio `<style>`.

### Laboratorio (`sketches/`)

**El laboratorio es la mesa de estudio; la producción es el drop** (diciembre de
2026). Cada laboratorio tiene el mismo panel, que monta `_lab.js` sobre los ids
comunes sin tocar el HTML de cada harness: **1 · Obra** (familia, formato, campo),
**2 · Paleta y fondo** (paleta todas, una o varias; fondo los dos, liso o degradado: lo que se decide antes de tirar), **3 · La
regla** (todo mando que cambia la imagen —tipo, arquetipo, modo, fondo, grano,
afinado, pesos—, cada uno con su chip de auto y «Todo a auto»; el % de
degradado no es un mando, es `BG_GRADIENT` y se clava en su valor exacto) y
**4 · Sacar** (PNG de pantalla, copiar imagen, receta, muro). En el laboratorio
**no hay lote ni publicación**: `HOKSBATCH.mount` devuelve un lote mudo salvo que
se pida con `lots: true`. Lo que se estudia moviendo mandos no se publica; si
convence, se escribe en `algo.js`. «▶ Drop con esto», en la barra, lleva
familia, formato y paleta a **`sketches/_drop/`**: se elige cuántas (48–300 o
las que sean), se lanza —sin vista previa: no se ve ninguna pieza antes de lanzar, para no enamorarse de una suelta— (crea el lote con
`lote.drop`, la receta de la tirada), y se repasan todas en el grid —clic o
espacio elige, intro abre la lupa— para quedarse con las que valen. Lo elegido es
el lote: impresión, cartelas y publicar salen de ahí. **En el móvil**
(`sketches/_drop/movil.html`, diciembre de 2026) el mismo drop se lanza y se
repasa de una en una, **deslizando**: a la derecha se queda, a la izquierda
fuera; al acabar, lo elegido, una segunda pasada y publicar. Lo que no es
pantalla (paleta, seeds, receta) está en `sketches/_drop/core.js`, que usan las
dos páginas. **Lo publicado sale de
los lotes**: borrar un lote en el panel quita sus piezas de la web.

Motor compartido (`_engine.js`: Rng, mesh
gradient, grano, paletas) + `_lab.js` (selector de obra y de paleta) +
`_batch.js` (lotes) + `_wall/` (el muro) + `_firma.js` (el sitio de la firma) +
una carpeta por obra graduada con `algo.js` (el algoritmo, fuente única) y un
harness (scrub de seeds, hoja de contactos).

**El panel y el escenario.** La columna es para decidir *qué* se genera (obra,
tirada, afinado), el lote y sacar. Lo que se hace con los ojos en la obra
—pieza / grid / lote, la seed con ‹ › y nueva, y **+ Al lote**— va en una barra
fija encima de ella, y los rasgos debajo de la pieza. Lo monta
`HOKSLAB.mountStage()` al cargar, sobre los ids que comparten los diez
harnesses, sin tocar su HTML: si añades un harness, con esos ids basta. Cada
mando del afinado lleva un chip **auto**: *auto* es lo que hace la obra si
nadie la toca, y el chip dice cuál de las dos cosas es — **auto · seed** (lo
sortea cada seed: el mando arranca en 0, −1 o una opción vacía/`auto`) o
**auto · prod.** (la constante de producción, igual para todas, como el umbral
de KRRTK). El valor inicial del mando en el HTML **es** su auto, así que un
mando nuevo tiene que arrancar ahí. **Dos descargas que no son lo mismo:**
«PNG de pantalla» saca la vista de 760 px (para mirar o compartir); el archivo
de impresión sale del lote, «↓ Impresión», re-renderizado al pliego a 300 dpi.
Publicar va con texto y confirmación porque escribe en `main`. **Producir es elegir, no componer** (diciembre de 2026): lo que se publica
sale con la regla en auto. Antes de tirar, el autor decide la paleta (el
capítulo), el fondo (liso, degradado o los dos, como dice la regla), el formato y el campo; después solo elige entre lo que sale. Si al
apartar hay otro mando fuera de su auto (arquetipo, fondo, grano, afinado,
pesos), la pieza es un **estudio**: entra en el lote marcada en rojo y publicar
no la deja pasar (`HOKSLAB.offRule()`, `item.offRule`). Lo que un estudio
demuestre se vuelve regla en `algo.js`, y entonces sale en auto. **El afinado
no se pliega**: un mando fijado y escondido cambia todas las piezas sin que se
vea. Su cabecera dice cuántos hay fijados y trae «Todo a auto», y cada mando
fijado se marca en ácido; las explicaciones largas de cada mando van en un ⓘ. En el grid se aparta desde el pie de cada pieza.

**`_firma.js` — dónde firma la mano.** La firma **no está en el archivo**: va a
mano sobre la tinta, porque el fondo va a sangre y no hay margen blanco donde
firmar (`impresion.html` §03). Una firma que sale del código no acredita nada
—mismo seed, misma firma, mil veces—, así que ningún `algo.js` la dibuja. Lo que
hace el módulo es medir el píxel ya renderizado y decir **dónde** cabe y **con
qué**: recorre la banda inferior, elige la caja quieta más a la derecha donde el
lápiz se vea, y devuelve los milímetros desde el canto. Lo que cambia con el
fondo es la mina —grafito en claro, lápiz blanco en oscuro—, no el gesto. La caja
mide 58 × 14 mm en cualquier pliego: la obra escala, la mano no.

**`_wall/` — el muro.** La pieza a escala sobre una pared: figura de 1,70 m, eje
de colgado a 1,45 m, regla en cm, y una segunda vista con los cinco pliegos en
la misma pared. Está en **su propia página a propósito**: el laboratorio decide
*qué* se genera y el muro solo dice *de qué tamaño* es el objeto, así que aquí
solo hay mandos que no cambian ni un píxel (pliego y referencias) — el muro
mide 3 m y el encuadre se corta arriba, que son supuestos, no ajustes. Todo lo
que mueve la imagen llega por URL y es de solo lectura: si hay que cambiar la
obra, se vuelve al lab. Lo que viaja es la **receta**, la
misma de los harnesses y `_batch.js`, serializada entera, así que un parámetro
nuevo llega al muro sin tocar nada. El enlace lo pone
`HOKSLAB.mountViewLinks()`, una línea por harness. No metas mandos de mirar en el panel de generar: esa separación es el
motivo de que existan estas páginas.

**Las fotos de la obra son fotos de verdad.** Hubo una página de maquetas
(`_objects/` + `_mockup.js`: la obra proyectada sobre paredes, camisetas o una foto
propia) y se retiró en noviembre de 2026: por buena que fuera la técnica, una
maqueta se lee como maqueta. La obra *in situ* sale de fotografiar la impresión
colgada.

El circuito completo: **lab → lote → publicar → galería**. Se mira la hoja de
contactos, se aparta con `+` o `a`, y el lote —una lista de *recetas*, no de
imágenes— se publica desde el propio laboratorio a `data/<obra>.json`, que es lo
que enseña la web. Publicar es también lo único que crea obra guardada, así que
es ahí donde `_batch.js` apunta la paleta de cada pieza en
`data/palette-usage.json` — con la paleta que ha salido en ese render, que es la
de la pieza apartada. **La pieza apartada va con su paleta** (diciembre de 2026):
el automático es para producir y mirar, y su sorteo cambia solo con la fecha
(el peso por antigüedad), así que al apartar el lote guarda la paleta entera
—`palName`, `palId`, `palColors`— y la tira, la impresión, las cartelas y la
publicación la pintan con ella, como `rerender` (la lista [esa paleta]: misma
tirada, misma composición). En rojo solo sale la pieza cuya paleta ya no se puede
recuperar. La regla de antes, volver a sortear, es `PAL_FROM = 'draw'` en
`_batch.js`; `tools/lote-paletas.mjs` completa las apartadas que solo llevan el
nombre. **El flujo creativo
vive en p5/OpenProcessing; el laboratorio es porte + QA y lo opera Claude.**
Ver `sketches/README.md` para el flujo completo de graduación.

### Datos (`data/`)

Los JSON **vivos** están en `data/` y se leen siempre desde
`raw.githubusercontent.com/Joxemari/hoks/main/data/…?t=<timestamp>` (cache-bust),
no por ruta relativa. Esto permite que un cambio de datos aparezca sin esperar el
redeploy de Pages.

- **`works.json`** — Registro de familias: `id, name, slug, active, description,
  page, canvas, formats`. **`active` es el único interruptor de la web**: decide
  qué familias salen en la landing, en el dropdown *Work* del nav y con sección
  propia. **No decide nada en el laboratorio**, que abre *todas* las graduadas
  —publicadas o no— y marca `· (fuera de la web)` las que no lo están: el lab es
  la mesa de trabajo, y esconder lo inactivo escondía justo el trabajo en curso.
  Activar una familia es, por tanto, un clic en el panel y nada más: ni tocar
  `nav.js`, ni la landing, ni escribir un `<slug>.html`. Hoy activas (12 de diciembre de 2026): **plls, krrtk y dtk**; DTKRT, TRZS
  y ECLPS están graduadas pero apagadas. Lo que sí hace falta antes es que la obra esté en
  el registro (**+ Add Family**) y graduada, o saldrá sin celdas demo.
- **`palettes.json`** — Paletas con `colors`, `active`, `tags`, `notes`. Mezcla
  sets de Roni Kaufman (color_pals) y series Itten (contraste complementario).
- **`site.json`** — `aboutText`, `footerEmail`, `footerInstagram`.
- **`plls.json`, `krrtk.json`, `dtk.json`, `bzrs.json`, `dtkrt.json`,
  `trzs.json`, `eclps.json`, `evol.json`, `gallery.json`** —
  Obras guardadas. **Desde el 8 de diciembre de 2026 cada pieza es su archivo**:
  `data/<obra>/<seed>-<savedAt>.jpg` (JPEG al 92 %, lado corto 760 px, 130–330 KB)
  y la galería es un índice `{seed, src, w, h, savedAt, recipe, code}`. Antes la
  imagen iba dentro, `{seed, dataUrl(base64), savedAt}`: con grano el PNG pesa
  ~2 MB, y el primer drop de PLLS (29 piezas) eran 68 MB en un archivo que GitHub
  rechazó. Las dos formas conviven (`HOKSGH.pieceSrc`). Publicar sube imágenes e
  índice **en un commit** (`HOKSGH.commit`, Git Data API), y borrar en el panel
  quita también la imagen.
  Ojo: las anteriores a noviembre de 2026 **no guardan la paleta**, y no se puede
  re-derivar del seed (la elección por peso depende de qué paletas estaban
  activas ese día). De ahí el índice aparte. **Desde entonces, publicar un lote
  guarda además `recipe` y `code`**: la receta completa —formato, params, la
  paleta con sus colores y si salió sola (`pal:'auto'`, consumió una tirada) o
  fijada (`'locked'`, ninguna)— y el hash git del `algo.js` y del `_engine.js`
  que la pintaron. Con eso, **`node tools/rerender.mjs <obra> <seed> [A2]`** saca
  de git el código exacto y reimprime la pieza aunque el algoritmo haya cambiado;
  `--check` comprueba que la composición coincide con lo publicado. **El grano
  va siempre escrito en `params.grainScale`** (`recipeOf` lo rellena con
  `E.GRAIN_DEFAULT` si el harness no lo manda): una receta no puede apoyarse en
  el defecto del código, porque el defecto cambia y la pieza publicada no. Las 8
  piezas de los capítulos de Instagram, publicadas a mano con `params: {}`, se
  rellenaron a `1` y pasan `--check` idénticas. **Desde
  noviembre de 2026 PLLS y KRRTK solo guardan obra con receta**: las anteriores
  existían como PNG de 760 px y no se podían imprimir, así que se retiraron (siguen
  en el historial de git). El modo de
  la paleta no es un detalle: con la misma paleta y la misma seed, `auto` y
  `locked` dan obras distintas, porque una tirada de menos corre todo el azar.
- **`palette-usage.json`** — Índice de uso: una fila por obra guardada con
  `{family, seed, savedAt, paletteId, paletteName, source}`. Lo escribe la página
  de obra al Guardar (`source:"save"`). Las filas `source:"backfill"` son las
  obras que ya existían (eran 26; quedan 6, de DTK y BZRS, tras retirar las
  de PLLS y KRRTK sin receta): se reconstruyeron re-renderizando cada seed con el
  algoritmo de su época (rescatado de git) y comparando píxel a píxel contra el
  PNG guardado — no por parecido de color, que en las familias con grano y mesh
  gradient se equivoca. Es un índice **derivado**: si se borran obras de una
  galería, sus filas quedan huérfanas y hay que quitarlas a mano.

> Los `*.json` que quedaban en la **raíz** (`bzrs.json`, `dtk.json`, …) eran
> restos heredados (`[]`) y se borraron en diciembre de 2026: nada los leía. La
> fuente real es `data/`.

## Motor común (cómo funcionan las obras)

- **RNG**: clase `Rng` (LCG, `Math.imul(1664525,s)+1013904223`). Mismo seed →
  mismo resultado. Helpers: `int, range, bool, pickFrom, weighted`.
- **Paletas** (hasta diciembre de 2026, ponderadas): `ageWeight()` da más probabilidad a las recientes;
  `getActivePalette(rng)` elige por peso (o fija una si el admin la bloquea).
  Ojo: solo Tango y Hoks tienen fecha real en `created`; las otras 36 llevan su
  id (1…99) y pesan 4 siempre, así que en la práctica la regla solo baja a las
  dos más nuevas, y cambia sola con la fecha (al cumplir 30/90/180/365 días se
  mueven todos los tramos y la misma seed saca otra paleta). **Dos
  interruptores en `_engine.js`**, encendidos desde el 7 de diciembre de 2026:
  `PAL_DRAW = 'uniform'` (a partes iguales entre las activas, sin fecha; la regla
  de antes es `'age'`) y `PAL_RARITY = 'count'` (el panel enseña obras
  publicadas y cuota en vez de la etiqueta; antes `'prob'`). Con el uniforme, la
  misma seed saca otra paleta en dos de cada tres casos; las piezas apartadas y
  las publicadas no cambian, porque van con la suya. Los lee
  el panel (`palettes.html` ya no enseña probabilidad ni rareza); `bzrs.html` (congelada) y `wall-studies.html`
  llevan sus copias y no los ven. La paleta sale siempre de la **primera
  tirada**, así que cambiar de regla no mueve la composición, solo el color;
  las obras publicadas no dependen de esto (`rerender` usa su paleta guardada).
- **Familias base**: PLLS (cápsulas/pills con arquetipos de densidad y *finishes*),
  KRRTK (subdivisión recursiva de cuadrados), DTK (rejilla de círculos), BZRS
  (cientos de curvas Bézier con degradado entre dos colores).
- **TRZS** (trazos): una cinta continua recorre el marco varias veces y al volver
  a entrar se cruza con lo que ya dejó escrito. La profundidad **no** es el orden
  del dibujo: se decide cruce a cruce, alternando encima y debajo como un diagrama
  de nudo, y el dibujo se parte en secciones ordenadas para que ese orden se pueda
  pintar en plano. Lo que separa las hebras no es un contorno: es una **incisión**,
  el corte por donde se ve el suelo — y **el final de la cinta también es un
  filo**: lleva su incisión aunque el remate sea a escuadra, porque si no se
  suelda a lo que tenga delante. Cinco tipos declarados (suelto, anudado,
  trama, —raro— dos cintas entrelazadas y tres cintas, este último sólo en el
  laboratorio) que se comprueban sobre el resultado. La esquina puede salir viva
  o curva —una de cada cuatro—, y hay un **temblor** opcional del recorrido, que
  entra antes de analizar el nudo para que la incisión siga cayendo donde el
  análisis dice. Graduada desde p5 (`sketches/iterations2/`), con el porte
  verificado idéntico al píxel y una batería propia en `sketches/trzs/verificacion/`
  (`mil.sh`: mil obras por bloque, cada bloque con su control roto a propósito).
- **Mesh gradient y grano** (lo que fueron las variantes "G", hoy ajustes del
  laboratorio, ver más abajo): **mesh gradient** de fondo (interpolación
  bilineal de 4 esquinas, `drawMeshGradient`) y **grano de film** por
  soft-light (`bakeGrain`/`applyGrain`).
- **DTKRT**: la misma malla de DTK leída dos veces — *presencia* (¿hay círculo?) y
  *pertenencia* (región crecida celda a celda). Margen para que el suelo se vea,
  y tres roles de color fijos por luma (suelo/bloque/punto) en vez de un color
  por forma. El fondo es plano 7 de cada 10 veces y degradado de toda la paleta
  las otras 3; los roles se eligen contra el suelo plano, así que sobre el
  degradado algún círculo puede no verse, y eso lo descarta la selección
  (decidido en diciembre de 2026, como en KRRTK y DTK). Desde entonces la segunda
  región y la celda suelta nacen apartadas de la región (`params.slit`) y la
  malla va en píxel entero (`params.snap`); `{ slit:'touch', snap:false }` es la
  regla de antes, al píxel. Los rasgos del laboratorio dicen su frecuencia
  medida. Conserva el grano. Ver `sketches/dtkrt/verificacion/`.
- **La tinta tiene que verse sobre el suelo** (`E.pickInk`, `E.inkOn`,
  `E.blendFor`): las paletas son listas planas y el suelo sale de la misma lista,
  así que la tirada del color podía caer justo en el color de debajo — la marca se
  dibujaba, contaba en los traits y en el papel no había nada. Medido sobre el
  píxel: DTK 5,0% de piezas invisibles en cuadrado, ECLPS 14,0%, KRRTK 1,5%,
  PLLS 0,5%. La distancia es de **color**, no de luminancia (las Itten son
  contrastes de tono). `pickInk` consume la misma tirada de siempre y solo salta
  si cae en el suelo; `blendFor` es lo mismo para lo que se funde en vez de
  superponerse — multiply con tinta blanca no es un fundido flojo, es no pintar.
  Y la obra **siempre deja una marca**: si ninguna celda de DTK pasa el umbral
  pasa la que más cerca estuvo, y si ninguna nota de ECLPS suena, suena la del
  medio. Una hoja en blanco no es una tirada rara: es la obra que no está.
- **Traits/rareza**: cada draw calcula traits (paleta, arquetipo, cobertura…).
  Desde diciembre de 2026 hay **una sola escala** (`E.rarityOf`, los cortes de
  las paletas: >8 % common, >3 % uncommon, >1 % rare, >0,3 % superrare) y la
  rareza de la pieza es la de **su rasgo más raro** (`E.overallOf`), **sin la
  paleta**: su probabilidad es del motor, no de la obra. **Cada etiqueta es una
  frecuencia medida, no una opinión**: DTK y DTKRT con sus tablas propias, y
  PLLS, KRRTK, ECLPS y EVOL con `E.measured` — una tabla
  `FREQ = /*FREQ*/{…}/*FREQ*/` por formato en su `algo.js`, que escribe
  `node tools/rasgos.mjs <familia> [n] --tabla` (sin `--tabla`, audita). Si
  cambia la regla de una familia, se vuelve a medir: la tabla no se sigue sola.
  Un rasgo sin rareza es descriptivo (el filo de EVOL, sus hebras) y no cuenta.
  Pendientes: TRZS (su sesión) y HRRS, que conserva su fórmula hasta que su
  sesión la cambie.
- **Familias, sin variantes "G"**: la familia es la **matriz** (PLLS, KRRTK, DTK,
  BZRS, DTKRT). Lo que antes era una serie aparte —el mesh gradient de fondo y el
  grano de film— es hoy un **ajuste del laboratorio**: `params.bg`
  (`auto | solid | gradient`) y el slider de grano. Las galerías de las G se
  fundieron en su matriz y las URLs viejas (`krrtkg.html`, `dtkg.html`,
  `pllsg.html`, `pills.html`) quedan como redirecciones: estuvieron publicadas.
- **Pliego y campo son dos decisiones**: el pliego da la proporción del papel y
  `params.field` (`sheet | square`) dice si la obra lo llena o se compone
  cuadrada y se centra en él. Un cuadrado sobre un DIN es una imagen buscada, no
  un resto de no haber adaptado el algoritmo.
- **Formato**: toda obra existe en tres proporciones — **cuadrado** (1:1),
  **vertical** y **horizontal** (1:√2, la proporción DIN). No es un recorte: se
  le pasan otras `W`/`H` al algoritmo y él recompone. El algoritmo no puede
  suponer ni proporción ni resolución — todo se mide contra `W`, `H` o
  `min(W,H)`, y las constantes en px se escalan por `HOKS.unit(W,H,REF)`.
- **Impresión**: "Download PNG" **vuelve a renderizar** fuera de pantalla al
  tamaño del pliego (A4 / **A3** / A2 / A1, 300 dpi); el lienzo de la página es
  solo vista previa (lado corto 760 px). Mismo seed + mismo formato = la misma
  **composición** a cualquier tamaño, así que lo que se ve es lo que se imprime.
  **El grano es parte de la obra** (desde noviembre de 2026): `E.grain(…, seed)`
  lo saca de su propio `Rng` sembrado con la seed, aparte del azar de la
  composición, así que misma seed + mismo tamaño = mismo píxel, grano incluido.
  Antes salía de `Math.random()` y cambiaba en cada render; sin seed lo sigue
  haciendo, por eso toda llamada a `E.grain` en un `algo.js` pasa la suya.
  **A0 está en `SHEETS` pero no en `SHEET_IDS`**: solo lo enseña el muro
  (`WALL_SHEET_IDS`), porque a 300 dpi son 139,5 Mpx y 532 MB de lienzo —
  exportarlo pide antes decidir su dpi (a 150 son 34,9 Mpx y a ese tamaño no se
  nota). Ojo: `printDims` con un pliego que no esté en la tabla no falla, cae al
  de por defecto; ahora al menos avisa por consola.

## Despliegue

**GitHub Pages servido desde la rama `main`, raíz del repo.** No hay workflow de
Actions, ni `_config.yml`, ni compilación: cada push a `main` redespliega
`https://hoks.design/` automáticamente. Lo commiteado = lo publicado.

Doble canal de "publicación":
1. **Código/páginas** → GitHub Pages (rama `main`).
2. **Datos JSON** → leídos en vivo desde `raw.githubusercontent.com/.../main/data/`.
   admin.html escribe esos JSON commiteando a `main` por la Contents API (token
   PAT en `localStorage`), así que se actualizan sin tocar el código.

## Buscadores y agentes

El sitio se lee de dos maneras: con navegador y sin él. Un buscador puede
renderizar JavaScript —a veces—; los *fetchers* de agente (`GPTBot`,
`ClaudeBot`, `PerplexityBot`, `ChatGPT-User`…) **no lo ejecutan**: piden el
documento y leen lo que llega. Como aquí todo lo pinta el JS con datos traídos
de `raw.githubusercontent.com`, un cascarón de familia era, para ellos, un
`<title>` y nada más.

**La regla, una sola:** lo que tiene que leer una máquina va **estático en el
HTML**. Si un dato solo existe después de un `fetch` o de que corra `nav.js`,
para ese lector no existe.

Pero la narrativa vive en `data/works.json`, que es su fuente única, así que la
salida no es duplicarla: **el HTML de una página de familia es un artefacto
derivado**. Lo escribe el panel al guardar la familia, entre marcadores, y nadie
lo edita a mano.

- **`static-gen.js`** — el generador, **compartido a propósito**. `admin.html` es
  un panel autónomo y no carga scripts del sitio; esta es la excepción, y tiene
  motivo: si el panel generase por un lado y las herramientas por otro, dos
  implementaciones darían dos HTML y la deriva no se vería hasta leer el archivo
  publicado. Produce la cabecera, el bloque estático y el sitemap. Vale en
  navegador (`window.HOKSGEN`) y en node (`module.exports`).
- **`tools/static.mjs`** — el mismo generador sin pasar por el panel:
  `node tools/static.mjs` rellena, `--check` dice si lo commiteado es lo que el
  generador produce hoy. Útil cuando lo único que cambia es el HTML derivado y
  no hace falta token.
- **Marcadores** — `<!-- HOKS:AUTO-HEAD -->` en el `<head>` y
  `<!-- HOKS:AUTO-BODY -->` en el `<body>`. **Solo se toca lo que hay entre
  ellos.** Un cascarón sin marcadores es un cascarón escrito a mano y se deja en
  paz (`bzrs.html`, que es la heredada congelada).
- **El bloque estático** — `#hoks-static`: nombre, año, pliegos, la imagen con
  su `alt`, la descripción **en los tres idiomas**, la cartela y —esto es lo que
  faltaba— **enlaces**. `nav.js` construye el nav entero, así que sin JS una
  página de familia no tenía *ni un enlace*: era un callejón sin salida para un
  lector y para un rastreador. `work-page.js` lo retira al arrancar, así que
  nadie lo ve dos veces.
- **`assets/og/<slug>.jpg`** — una tarjeta 1200×630 por familia activa, la obra
  centrada sobre papel. Es lo que hace que la obra **exista** para quien no puede
  mirar un `<canvas>`: agente o lector de pantalla. Todas las
  de las familias activas son la primera pieza publicada, tal cual: DTKRT y TRZS
  la de su lote de noviembre de 2026, PLLS y KRRTK la del capítulo 01 (Poet). La de ECLPS y la de DTK siguen siendo un
  render con seed fijo, **provisional** (DTK: 3362833432, Poet, cuadrado —sus
  cuatro piezas publicadas son de la regla antigua, sin margen; desde diciembre de 2026 llevan
  receta reconstruida y se reimprimen con `rerender`, en composición: las tres de degradado con el
  `algo.js` de agosto, la de fondo plano con `sketches/dtk/legado/abril-2026.js`—): en cuanto haya lote se cambia por obra
  publicada. El campo `ogImage` de `works.json` dice quién tiene la suya; sin él
  se cae a `preview.png`, que es mejor que un 404.
- **`assets/static.css`** — el estilo de ese bloque, en archivo y no repetido en
  cada cascarón: el CSS sí lo pide un navegador con el JS apagado, y a un agente
  le da igual.
- **`robots.txt`** — **se lee**: con `CNAME` (hoks.design) esta es la raíz
  del origen. Cierra solo `sketches/` y `_preview/`, que no llevan `noindex`
  página a página. Las páginas sueltas del taller (admin, impresion, post,
  wall-studies) llevan `noindex` y **no** se bloquean aquí: un rastreador
  bloqueado no lee el `noindex`. `work.html?w=` añade `noindex` cuando la
  familia está apagada y dice "no work" si el slug no es familia.
- **`sitemap.xml`** — generado, **sin `lastmod` a propósito**: la única fecha que
  el panel conoce es "hoy", y ponerla en cada URL cada vez que se guarda es
  justo el `lastmod` que los buscadores aprenden a ignorar. Hace falta porque
  `making.html?w=…` no se descubre sola: nadie enlaza a una query desde HTML.
- **`llms.txt`** — la gramática en prosa: qué es una familia, un *seed*, una
  paleta, un pliego, y dónde están los JSON. Es una **convención propuesta, no
  un estándar**: nadie garantiza que se lea. Está por coherencia y porque cuesta
  cero, no porque vaya a traer visitas. Se escribe a mano.
- **`lang`** — `nav.js` abre en inglés (`DEFAULT_LANG`), así que el `lang="eu"`
  estático de los cascarones mentía a quien no ejecuta JS. Las públicas dicen
  `en`; `nav.js` lo reescribe al cambiar de idioma.

**Activar una familia sigue siendo un clic.** El panel guarda `works.json` y
acto seguido reescribe los cascarones y el sitemap: el `noindex` se cae solo
—lo pone el generador cuando `active` es falso—, la URL entra en el sitemap y la
narrativa aparece en el HTML. Un commit por archivo que de verdad cambie.

**Al añadir una familia nueva con cascarón propio**, lo único que hay que hacer
a mano es pegar los dos pares de marcadores; a partir de ahí lo llena el panel.
Sin `page`, cae a `work.html?w=<slug>` y no hay nada que pegar — pero tampoco hay
bloque estático: esa página es genérica y el slug llega por URL, así que su
cabecera no puede ser por familia sin paso de build.

**Lo que queda pendiente:**

1. **URLs por idioma + `hreflang`.** El statement existe en euskara, castellano e
   inglés, pero en una sola URL con el idioma en `localStorage`: solo se puede
   indexar uno. El bloque estático ya trae los tres marcados con `lang`, que es
   un parche honesto, no la solución. Arreglarlo de verdad es cambio de
   estructura.
2. **`making.html` y `work.html`.** Las dos reciben el slug por `?w=`, así que su
   cabecera y su texto no pueden ser por pieza sin build. Los ensayos están en el
   sitemap y se indexarán por lo que renderice el buscador, no por lo que diga el
   documento.
3. **Obra publicada por familia.** DTKRT y TRZS ya tienen lote (noviembre de
   2026) y su tarjeta `og` es obra publicada; falta ECLPS. Y una imagen por
   *pieza* —no por familia— sigue sin existir.

## Workflow

`main` es producción. Claude, Codex y cualquier otro agente trabajan siempre en
una rama o *worktree* propios, abren una PR y **no hacen merge**. Una tarea no
comparte rama con otra: GitHub es el punto de coordinación y el propietario
decide qué llega a producción. Commits pequeños y descriptivos.

La relación entre GitHub, Notion y los distintos agentes está documentada en
[`docs/OPERATING_MODEL.md`](docs/OPERATING_MODEL.md). La memoria personal del
propietario no vive en este repo público.

## Estética y tono

Para cualquier obra, copy o texto que generes:

- Sobrio, poético, con confianza en lo mínimo; base conceptual/filosófica.
- El código y las reglas **son** el motor conceptual, no un medio: el código como
  gramática, las reglas como forma, lo visible como **residuo del pensamiento**.
- Continuidad con la obra existente (paleta sobria, mono, blanco y negro,
  geometría + azar controlado). No romper el lenguaje visual ya establecido.
- Influencia de referencia: **Elena Asins** (estructura, serialidad, sistema).

## Stack técnico

- Desarrollo y prototipado: **p5.js / OpenProcessing**. Producción en la web:
  **canvas 2D nativo** (sin p5 en runtime; el código se porta a 2D puro).
- Para documentación de librerías usa **Context7** cuando haga falta.
- **No inventes APIs**: contrasta firmas y comportamiento antes de usarlos.
</content>
