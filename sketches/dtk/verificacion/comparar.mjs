// DTK — ¿cambió algo? Compara las huellas de píxel de dos medidas.
//
//   node sketches/dtk/verificacion/comparar.mjs DIR_ANTES DIR_DESPUES
//
// Lee medidas.json (paleta fijada) y auto.json (paleta automática) de las dos
// carpetas que escribe medir.mjs y cuenta las piezas cuya huella difiere. Para
// las que difieren dice qué defecto tenían antes: una corrección bien hecha solo
// mueve piezas que tenían el defecto que corrige. Sale con error si se le pasa
// --iguales y hay alguna diferencia (la comprobación de «apagado no cambia nada»).
import fs from 'fs'; import path from 'path';
const [A, B] = process.argv.slice(2).filter(x => !x.startsWith('--'));
const exigir = process.argv.includes('--iguales');
let total = 0, dif = 0;
for (const f of ['medidas.json', 'auto.json']) {
  if (!fs.existsSync(path.join(A, f)) || !fs.existsSync(path.join(B, f))) continue;
  const a = JSON.parse(fs.readFileSync(path.join(A, f))), b = JSON.parse(fs.readFileSync(path.join(B, f)));
  const porSeed = new Map(b.map(p => [p.seed, p]));
  const cambiadas = a.filter(p => porSeed.get(p.seed).hash !== p.hash);
  total += a.length; dif += cambiadas.length;
  const con = k => cambiadas.filter(p => p.defectos[k]).length;
  const limpias = cambiadas.filter(p => !['una_marca', 'saturada', 'invisibles', 'parcialmente_perdidas'].some(k => p.defectos[k]) && p.n >= 3);
  console.log(`${f}: ${cambiadas.length} de ${a.length} distintas` + (cambiadas.length
    ? ` — antes: n<3 ${cambiadas.filter(p => p.n < 3).length} · una marca ${con('una_marca')} · llena ${con('saturada')} · con invisible ${con('invisibles')} · parcialmente perdida ${con('parcialmente_perdidas')} · sin nada de eso y n≥3: ${limpias.length}`
      + (limpias.length ? ' (' + limpias.slice(0, 5).map(p => p.seed).join(', ') + ')' : '') : ''));
}
if (exigir && dif) { console.error(`✗ ${dif} de ${total} piezas han cambiado`); process.exit(1); }
if (exigir) console.log(`✓ ${total} piezas idénticas al píxel`);
