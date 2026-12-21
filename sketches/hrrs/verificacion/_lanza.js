/* Arranque comun de los detectores. No es un detector: solo abre Chromium, mete
 * _engine.js y el algo.js de prueba, y recorre N obras repartidas entre las
 * configuraciones que se le pasen.
 *
 * El grano va SIEMPRE a cero. Usa Math.random(), asi que con grano dos renders de
 * la misma seed no son comparables y cualquier medida sobre el pixel se vuelve
 * ruido. Es una de las trampas que TRZS ya pago.
 */
const path = require('path');
const { chromium } = require('/opt/node22/lib/node_modules/playwright');

const REPO = path.join(__dirname, '..', '..', '..');

// Las configuraciones de la bateria. La regla: una constante que nunca se varia
// esconde su rama entera, asi que aqui tiene que aparecer TODO lo que el
// algoritmo ramifica — los cuatro tipos, los dos formatos, los dos campos, y los
// extremos de la gubia y del canal.
const CONFIGS = [
  { n: 'defecto',    fmt: 'square',     p: {} },
  { n: 'bloque',     fmt: 'square',     p: { tipo: 'bloque' } },
  { n: 'recinto',    fmt: 'square',     p: { tipo: 'recinto' } },
  { n: 'haz',        fmt: 'square',     p: { tipo: 'haz' } },
  { n: 'travesia',   fmt: 'square',     p: { tipo: 'travesia' } },
  { n: 'apaisado',   fmt: 'horizontal', p: {} },
  { n: 'apais-haz',  fmt: 'horizontal', p: { tipo: 'haz' } },
  { n: 'cuadro',     fmt: 'horizontal', p: { field: 'square' } },
  { n: 'gubia-fina', fmt: 'square',     p: { ancho: 0.52, canal: 0.17 } },
  { n: 'gubia-ancha',fmt: 'square',     p: { ancho: 1.0, canal: 0.26 } },
  { n: 'vibrada',    fmt: 'square',     p: { vibra: 1 } },
  // Los dos extremos del sangrado. Tienen que estar: con la probabilidad sorteada
  // por obra, una tirada al azar casi nunca da el caso limite —todos los trazos
  // saliendose— que es justo donde el detector de margen se juega algo.
  { n: 'seca',       fmt: 'square',     p: { sangra: 0 } },
  { n: 'sangrada',   fmt: 'horizontal', p: { sangra: 1 } },
  { n: 'degradado',  fmt: 'square',     p: { bg: 'gradient' } },
  // SIN HALO. Faltaba, y es justo el caso que la cabecera de aqui arriba prohibe
  // olvidar: `params.halo` es publico -lo pone el laboratorio y lo lee `componer`-
  // y con halo la rama de `cabeDuro` que decide los cruces por geometria (bandaMala,
  // CRUCE_MIN, juntoAQuiebro) NO SE EJECUTA NUNCA. O sea que media docena de reglas
  // y su control (`rendija`) llevaban tiempo sin medirse: el control parcheaba codigo
  // muerto y salia identico al sano, byte por byte, sin que nadie se enterara.
  // SIN HALO solo promete el canal el modelo LIBRE (la regla geometrica exacta sobre
  // los ejes). El calco no la promete -el trazador deja pares a 0,8 D- y por eso
  // exige halo; aqui se mide la regla donde existe.
  { n: 'sin-halo',   fmt: 'square',     p: { halo: 0, modelo: 'libre' } },
  // EL PINTOR DE CAMPO. Produccion pinta con el halo, y el relleno de esquina con su
  // cuenta de holgura (`holguras`, `banda`) solo corre con el pintor de campo: el
  // control `holgura` lo parchea, asi que medido en las configuraciones de halo salia
  // 0 de 120 sin mirar nada. Se mide aqui, que es donde ese codigo existe.
  { n: 'campo',      fmt: 'square',     p: { pintor: 'campo' } },
  // EL MODELO DE HEBRA (vuelta 28): el meandro maestro y sus paralelas, para el
  // recinto y la travesía. Aún no es producción; se mide igual.
  { n: 'hebra-rec',  fmt: 'square',     p: { modelo: 'hebra', tipo: 'recinto' } },
  { n: 'hebra-tra',  fmt: 'square',     p: { modelo: 'hebra', tipo: 'travesia' } },
  { n: 'hebra-apais',fmt: 'horizontal', p: { modelo: 'hebra', tipo: 'recinto' } },
  { n: 'hebra-blo',  fmt: 'square',     p: { modelo: 'hebra', tipo: 'bloque' } },
  { n: 'hebra-blo-h',fmt: 'horizontal', p: { modelo: 'hebra', tipo: 'bloque' } },
  { n: 'hebra-tra-h',fmt: 'horizontal', p: { modelo: 'hebra', tipo: 'travesia' } },
  // EL MACIZO y LA LINEA (diciembre de 2026): variantes de laboratorio, prob 0. No son
  // produccion; se miden igual, porque la regla del pelo no distingue.
  { n: 'gesto',      fmt: 'square',     p: { tipo: 'gesto' } },
  { n: 'gesto-h',    fmt: 'horizontal', p: { tipo: 'gesto' } },
  { n: 'gesto-v',    fmt: 'vertical',   p: { tipo: 'gesto' } },
  { n: 'tejido',     fmt: 'square',     p: { tipo: 'tejido' } },
  { n: 'tejido-h',   fmt: 'horizontal', p: { tipo: 'tejido' } },
  { n: 'tejido-v',   fmt: 'vertical',   p: { tipo: 'tejido' } },
  { n: 'cadena',     fmt: 'square',     p: { tipo: 'cadena' } },
  { n: 'cadena-h',   fmt: 'horizontal', p: { tipo: 'cadena' } },
  { n: 'cadena-v',   fmt: 'vertical',   p: { tipo: 'cadena' } },
  { n: 'bucle',      fmt: 'square',     p: { tipo: 'bucle' } },
  { n: 'bucle-h',    fmt: 'horizontal', p: { tipo: 'bucle' } },
  { n: 'bucle-v',    fmt: 'vertical',   p: { tipo: 'bucle' } },
  { n: 'corte',      fmt: 'square',     p: { tipo: 'corte' } },
  { n: 'corte-h',    fmt: 'horizontal', p: { tipo: 'corte' } },
  { n: 'corte-v',    fmt: 'vertical',   p: { tipo: 'corte' } },
  { n: 'macizo',     fmt: 'square',     p: { tipo: 'macizo' } },
  { n: 'macizo-h',   fmt: 'horizontal', p: { tipo: 'macizo' } },
  { n: 'cercado',    fmt: 'square',     p: { tipo: 'cercado' } },
  { n: 'cercado-h',  fmt: 'horizontal', p: { tipo: 'cercado' } },
  { n: 'macizo-v',   fmt: 'vertical',   p: { tipo: 'macizo' } },
  { n: 'cercado-v',  fmt: 'vertical',   p: { tipo: 'cercado' } },
  { n: 'trav-v',     fmt: 'vertical',   p: { tipo: 'travesia' } },
  { n: 'peine',      fmt: 'square',     p: { tipo: 'peine' } },
  { n: 'peine-h',    fmt: 'horizontal', p: { tipo: 'peine' } },
  { n: 'peine-v',    fmt: 'vertical',   p: { tipo: 'peine' } },
  { n: 'portico',    fmt: 'square',     p: { tipo: 'portico' } },
  { n: 'portico-h',  fmt: 'horizontal', p: { tipo: 'portico' } },
  { n: 'portico-v',  fmt: 'vertical',   p: { tipo: 'portico' } },
  { n: 'colgado',    fmt: 'square',     p: { tipo: 'colgado' } },
  { n: 'colgado-h',  fmt: 'horizontal', p: { tipo: 'colgado' } },
  { n: 'colgado-v',  fmt: 'vertical',   p: { tipo: 'colgado' } },
  { n: 'lazos',      fmt: 'square',     p: { tipo: 'lazos' } },
  { n: 'lazos-h',    fmt: 'horizontal', p: { tipo: 'lazos' } },
  { n: 'lazos-v',    fmt: 'vertical',   p: { tipo: 'lazos' } },
  { n: 'detalle',    fmt: 'square',     p: { tipo: 'detalle' } },
  { n: 'detalle-h',  fmt: 'horizontal', p: { tipo: 'detalle' } },
  { n: 'detalle-v',  fmt: 'vertical',   p: { tipo: 'detalle' } },
  { n: 'masa',       fmt: 'square',     p: { tipo: 'masa' } },
  { n: 'masa-h',     fmt: 'horizontal', p: { tipo: 'masa' } },
  { n: 'masa-v',     fmt: 'vertical',   p: { tipo: 'masa' } },
  { n: 'trabado',    fmt: 'square',     p: { tipo: 'trabado' } },
  { n: 'trabado-h',  fmt: 'horizontal', p: { tipo: 'trabado' } },
  { n: 'trabado-v',  fmt: 'vertical',   p: { tipo: 'trabado' } },
  { n: 'cauce',      fmt: 'square',     p: { tipo: 'cauce' } },
  { n: 'cauce-h',    fmt: 'horizontal', p: { tipo: 'cauce' } },
  { n: 'cauce-v',    fmt: 'vertical',   p: { tipo: 'cauce' } },
  { n: 'nudo',       fmt: 'square',     p: { tipo: 'nudo' } },
  { n: 'nudo-h',     fmt: 'horizontal', p: { tipo: 'nudo' } },
  { n: 'nudo-v',     fmt: 'vertical',   p: { tipo: 'nudo' } },
  { n: 'linea',      fmt: 'square',     p: { tipo: 'linea' } },
  { n: 'linea-h',    fmt: 'horizontal', p: { tipo: 'linea' } },
];

function configs(only) {
  if (!only) return CONFIGS;
  const list = only.split(',').map(s => s.trim());
  const out = CONFIGS.filter(c => list.indexOf(c.n) >= 0);
  if (!out.length) throw new Error('configuracion desconocida: ' + only);
  return out;
}

// Reparte N obras entre las configuraciones y llama a `fn` en la pagina por cada
// una. `fn` recibe ({seed, fmt, params, base}) y devuelve lo que quiera medir.
async function recorrer(algo, N, base, only, fn, extra) {
  const cfgs = configs(only);
  const porCfg = Math.max(1, Math.round(N / cfgs.length));
  const b = await chromium.launch();
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.setContent('<body></body>');
  await p.addScriptTag({ path: path.join(REPO, 'sketches/_engine.js') });
  await p.addScriptTag({ path: path.resolve(algo) });
  await p.evaluate(fn.toString().startsWith('function') ? `window.__fn = ${fn.toString()}`
                                                       : `window.__fn = (${fn.toString()})`);
  const out = [];
  for (const c of cfgs) {
    const res = await p.evaluate(({ c, porCfg, base, extra }) => {
      const rs = [];
      for (let i = 0; i < porCfg; i++) {
        // Seeds bien repartidas: el LCG con seeds contiguas da primeras tiradas
        // casi iguales, asi que un barrido de 1..N no es una muestra.
        const seed = ((i + 1) * 0x9E3779B1 ^ 0x5A17) >>> 0;
        try {
          rs.push(window.__fn({ seed, fmt: c.fmt, params: c.p, base, extra }));
        } catch (e) { rs.push({ err: String(e && e.message || e) }); }
      }
      return rs;
    }, { c, porCfg, base, extra });
    res.forEach(r => { if (r) { r.cfg = c.n; out.push(r); } });
    process.stderr.write(`  ${c.n} ${res.length}\n`);
  }
  await b.close();
  if (errs.length) console.error('ERRORES DE PAGINA:', errs.slice(0, 3).join(' | '));
  return out;
}

// Estadistica minima, que es la que se lee en la tabla del README.
function stats(v) {
  if (!v.length) return null;
  const s = v.slice().sort((a, b) => a - b);
  const q = f => s[Math.min(s.length - 1, Math.floor(f * s.length))];
  return { n: s.length, min: s[0], p50: q(0.5), p90: q(0.9), max: s[s.length - 1] };
}

module.exports = { recorrer, stats, configs, CONFIGS, REPO };
