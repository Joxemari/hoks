#!/bin/bash
# mil.sh — la bateria larga: 1.000 obras por bloque, repartidas entre las doce
# configuraciones, y cada bloque con su control ROTO A PROPOSITO.
#
#   ./mil.sh            # todo
#   ./mil.sh toque      # un bloque suelto (tambien: distancia)
#
# NO EDITES ESTE FICHERO MIENTRAS CORRE: bash lo lee a trozos y revienta con un
# error de sintaxis que parece del codigo. Es una de las cuatro trampas que TRZS
# ya pago.
#
# La regla, y no tiene excepciones: UN CERO SIN CONTROL NO SIGNIFICA NADA. Un
# detector que solo ha dicho cero no puede distinguir "no hay defectos" de "no
# estoy mirando donde hay que mirar".
set -u
cd "$(dirname "$0")"

N=${N:-1000}
BLOQUE=${1:-todo}
FALLOS=0

linea() { printf '\n\033[1m── %s ──\033[0m\n' "$1"; }

# Construye una version de prueba y se PLANTA si no puede.
#
# El borrado de antes no es cosmetico. `mktest.py` parchea lineas literales de
# ../algo.js, asi que cuando el algoritmo se reescribe un parche puede dejar de
# encajar — y si el fichero viejo sigue en disco, el detector se lanza igual y mide
# el control de HACE DOS VERSIONES. Sale un numero, el numero dispara, y todo el
# bloque parece comprobado. Un control medido contra un artefacto viejo es peor que
# no tener control: no prueba nada y ademas convence.
build() {
  rm -f "$2"
  if ! python3 mktest.py "$1" "$2" > /dev/null; then
    printf '\n\033[1;31m  NO SE PUDO CONSTRUIR EL CONTROL «%s»\033[0m\n' "${1:-sano}"
    printf '  El parche ya no encaja en algo.js. NO se mide contra el fichero viejo.\n'
    printf '  Arregla mktest.py antes de creerte los ceros de este bloque.\n'
    FALLOS=$((FALLOS + 1))
    return 1
  fi
}

# El sano se construye siempre desde ../algo.js tal cual se publica. Si esto falla,
# no hay nada que medir.
build "" hrrs_test.js || exit 2

corre() {  # corre <detector> <algo> <n> <base> <configs> <etiqueta>
  local out
  out=$(node "$1" "$2" "$3" "$4" "$5" 2>/dev/null)
  echo "$out" | grep -vE '^\s*$'
  return 0
}

if [ "$BLOQUE" = todo ] || [ "$BLOQUE" = canal ]; then
  # LA REGLA GEOMETRICA VALE DONDE NO HAY HALO, y por eso los controles corren en la
  # configuracion `sin-halo` y no en todas. Corridos en todas median la rama que el
  # halo no ejecuta -o sea, nada- y salian identicos al sano byte por byte. Un control
  # que parchea codigo muerto es la peor clase de control: sale verde y no ha mirado.
  linea "canal · la regla 3 exacta sobre la geometria · $N obras"
  corre canal.js hrrs_test.js "$N" 760 ""
  # `duro`, `corta` y `rendija` rompen la colocacion de trazos sueltos y `reja` la
  # reticula; desde la decima vuelta se publica el modelo LIBRE y esos cuatro
  # parchean codigo que no corre: salian 0 de 120, verdes sin mirar. El control del
  # modelo libre es `junto`: la tolerancia de «cabe» bajada a 0,85.
  for r in junto; do
    build "$r" "t_$r.js" || continue
    printf '\n  CONTROL %s (tiene que disparar, sin-halo):\n' "$r"
    node canal.js "t_$r.js" 120 760 "sin-halo" 2>/dev/null | grep -E "RENDIJA|^  min"
  done
  # `holgura` rompe la cuenta de `holguras`, que corre en todos los modelos. Estuvo
  # saliendo 0 de 120 sin mirar: el algoritmo publicaba la holgura por vertice en
  # `geo.relleno` y el radio del campo, con el mismo nombre, la pisaba — el detector
  # leia un numero donde esperaba un array. Hoy va en `geo.holgura`.
  build holgura t_holgura.js && {
    printf '\n  CONTROL holgura (tiene que disparar):\n'
    node canal.js t_holgura.js 120 760 "" 2>/dev/null | grep -E "HOLGURA"
  }
fi

if [ "$BLOQUE" = todo ] || [ "$BLOQUE" = solape ]; then
  # LA REGLA DEL AUTOR: no hay solape si no es cruce claro. Sobre los ejes, con halo
  # o sin el, en todas las configuraciones. Control: `monta` (el desvio de vertices
  # del paseo a 0,6 W).
  linea "solape · dos tintas no se pisan si no se cruzan · $N obras"
  corre solape.js hrrs_test.js "$N" 760 ""
  build monta t_monta.js && {
    printf '\n  CONTROL monta (tiene que disparar):\n'
    node solape.js t_monta.js 120 760 "" 2>/dev/null | grep -E "SOLAPE"
  }
fi

if [ "$BLOQUE" = todo ] || [ "$BLOQUE" = pelo ]; then
  # DONDE VIVE HOY LA GARANTIA. Con halo el canal no se prohibe, se fabrica al pintar,
  # asi que la afirmacion -el blanco entre dos tintas nunca mide menos de g- ya no es
  # geometria de ejes: es pixel. `canal.js` mide la regla vieja y aqui se mide la que
  # rige. Sin este bloque la bateria comprobaba a fondo una regla retirada y no
  # comprobaba la vigente.
  linea "pelo · el canal VISIBLE, sobre el pixel · $((N / 4)) obras"
  corre pelo.js hrrs_test.js "$((N / 4))" 760 ""
  # `corta` estaba aqui y se ha quitado: desde que el corte es el offset exacto de la
  # tinta ya no produce ni un par por debajo de g, o sea que no ejercita nada. En su
  # sitio va `cuna`, que es la construccion de antes -la banda mas gorda, con su bisel-
  # y que es justo lo que este detector existe para cazar.
  # Desde el pintado por CAMPO (noviembre de 2026) el pelo no sale de un poligono
  # sino de d2 - d1 >= g en cada pixel; `duro` y `cuna` rompian la banda poligonal,
  # que ya no se publica, asi que no ejercitan nada. El control es `pelo0`: el campo
  # pintado con 0,4 g, y el detector tiene que cantar.
  # (`reja` parcheaba la reticula y `pelo0` el campo de distancia: ninguno se
  # publica ya y salian 0. El control del pintor de halo es `halo0`.)
  for r in halo0; do
    build "$r" "t_$r.js" || continue
    printf '\n  CONTROL %s (tiene que disparar):\n' "$r"
    node pelo.js "t_$r.js" 60 760 "" 2>/dev/null | grep -E "^  pelo|por debajo"
  done
fi

if [ "$BLOQUE" = toque ]; then
  # RETIRADO DEL «todo» con el pintado por campo: `toque` comprobaba que la tinta no
  # se pasara de la banda poligonal declarada, y en el campo la tinta ES la
  # geometria por construccion (d1 <= R). Lo que queda por vigilar del pixel es el
  # pelo, y eso lo mide `pelo`. Se puede lanzar suelto, pero mide el dibujo viejo.
  linea "toque · la tinta es la geometria · $((N / 4)) obras a 900 px · (dibujo poligonal, no el publicado)"
  corre toque.js hrrs_test.js "$((N / 4))" 900 ""
  for r in miter cabo; do
    build "$r" "t_$r.js" || continue
    printf '\n  CONTROL %s (tiene que disparar):\n' "$r"
    node toque.js "t_$r.js" 60 900 "" 2>/dev/null | grep -E "FUERA|CABO|^  p50"
  done
fi

if [ "$BLOQUE" = todo ] || [ "$BLOQUE" = obra ]; then
  # OJO (vuelta 137): ESTE BLOQUE ES HOY DESCRIPTIVO. Sus tres controles se escribieron contra el modelo de trazos
  # sueltos, que el dado ya no sortea: `garabato` y `pizca` salen identicos al sano y `margen` da 11 de 232 contra 7.
  # Se dejan corriendo para que se VEA que no disparan; hasta rehacer el bloque por tipo, sus ceros no prueban nada.
  linea "obra · DESCRIPTIVO, sin control que dispare · margen, ojos, cadencia y ocupacion · $N obras"
  corre obra.js hrrs_test.js "$N" 760 ""
  for r in margen garabato pizca; do
    build "$r" "t_$r.js" || continue
    printf '\n  CONTROL %s (tiene que disparar):\n' "$r"
    node obra.js "t_$r.js" 120 760 "" 2>/dev/null | grep -E "ESCAPADO|GARABATO|PIZCAS"
  done
fi

if [ "$BLOQUE" = todo ] || [ "$BLOQUE" = auto ]; then
  # UN TRAZO NO SE PISA A SI MISMO. `solape` compara piezas de dos en dos y no mira dentro de una.
  # Control: `pisa` (la comprobacion de `pon` quitada); dispara en el portico y en los lazos.
  linea "auto · un trazo no se pisa a si mismo · $N obras"
  corre auto.js hrrs_test.js "$N" 760 ""
  build pisa t_pisa.js && {
    printf '\n  CONTROL pisa (tiene que disparar):\n'
    node auto.js t_pisa.js 600 760 "portico,portico-h,portico-v,lazos-v" 2>/dev/null | grep -E "PISA"
  }
fi

if [ "$BLOQUE" = todo ] || [ "$BLOQUE" = canto ]; then
  # TINTA EN EL CANTO SIN DECLARARLO, sobre el pixel (vuelta 139). Sustituye a «escapado» de `obra`, que mide la
  # geometria antes del centrado del pintado y cuyo control no dispara. Control: `mudo` (la hebra calla el sangrado).
  linea "canto · nadie llega al canto del papel sin declararlo · $N obras"
  corre canto.js hrrs_test.js "$N" 760 ""
  build mudo t_mudo.js && {
    printf '\n  CONTROL mudo (tiene que disparar):\n'
    node canto.js t_mudo.js 232 760 "" 2>/dev/null | grep -E "CANTO"
  }
fi

if [ "$BLOQUE" = todo ] || [ "$BLOQUE" = distancia ]; then
  # UNA DISTANCIA (vuelta 145, lo pidio el autor): en cada obra, los trazos que se relacionan quedan a un pelo, y casi
  # ninguno queda suelto. De momento solo `gesto` la cumple; el resto se mide para saber cuanto falta.
  # Control: `aire` (las paralelas del centro de gesto, un 30 % mas lejos).
  linea "distancia · una sola distancia entre trazos y nadie suelto · gesto"
  node distancia.js hrrs_test.js 300 760 "gesto,gesto-h,gesto-v" 2>/dev/null | grep -E "pelo \(|SUELTOS|OBRAS"
  node paralelo.js hrrs_test.js 90 760 "gesto,corte" 2>/dev/null | grep -E "DE LOS"
  build aire t_aire.js && {
    printf '\n  CONTROL aire (tiene que disparar):\n'
    node distancia.js t_aire.js 60 760 "gesto,gesto-h,gesto-v" 2>/dev/null | grep -E "OBRAS"
  }
fi

if [ "$BLOQUE" = todo ] || [ "$BLOQUE" = det ]; then
  # Menos obras: cada una son SEIS renders, dos de ellos a 2400 y 4200 de lado
  # corto. No tiene control porque no puede tenerlo — un control de determinismo
  # seria meter Math.random() en el algoritmo, y entonces no se estaria probando
  # el artefacto publicado sino otro.
  linea "det · determinismo y misma huella a tres resoluciones · 60 obras"
  node det.js hrrs_test.js 60 "" 2>&1 | grep -vE "^\\s*$"
fi

linea "hecho"
echo "Los ceros de arriba solo valen si su CONTROL disparo. Comprobalo."
exit $FALLOS
