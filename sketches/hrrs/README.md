# HRRS — *itzulera*

**Estado: construida y verificada. Hay `algo.js` y harness (`../hrrs/`), está en
`GRADUATED`, y NO está en `data/works.json` ni tiene página** — es una propuesta
de sistema para mirar en el grid de obras y decidir si merece página, como lo
fueron `dtkrt/`, `eclps/` y `evol/` antes que ella. El nombre sigue siendo
provisional: *harresiak*, las murallas, porque el dibujo se lee como el plano de un
recinto. Alternativas si no convence: **BDK** (*bideak*, los caminos) o **MGK**
(*mugak*, los límites).

> Lo que sigue hasta «Lo construido» es el análisis y la gramática tal y como se
> escribieron **antes** del código, sin retocar. Lo que se decidió mirando, lo que
> costó y lo que se midió está al final, y en dos sitios se contradice con lo de
> arriba — dicho en su sitio y con el motivo.

---

## La idea, en una frase

**TRZS es el cruce. EVOL es la soldadura. HRRS es el acompañamiento.**

Las tres son la misma técnica —una cinta de anchura constante que recorre el
marco— con la misma pregunta y tres respuestas distintas: *¿qué pasa cuando la
cinta se encuentra consigo misma?*

- En **TRZS** se **cruza**: una por encima, otra por debajo, y entre las dos
  aparece el suelo como una **incisión**. La profundidad se decide cruce a cruce
  y toda la máquina de esa obra existe para que ese corte se vea.
- En **EVOL** se **funde**: un solo cuerpo, sin encima ni debajo, y el suelo
  queda atrapado en forma de ojo.
- En **HRRS** **no se encuentra**: llega hasta donde iba a tocarse y se pone al
  lado. No hay profundidad porque el dibujo nunca sale del plano; no hay
  soldadura porque nunca se tocan. Entre las dos vueltas queda el suelo, en una
  franja del mismo grosor en toda la obra.

Y de ahí sale lo que hace a esta distinta de las otras dos: **HRRS no necesita
decidir nada.** TRZS decide profundidades y las tiene que poder pintar en plano;
EVOL decide qué se funde con qué. HRRS sólo tiene que **no tocarse**. Es la más
simple de las tres de dibujar y la más difícil de componer, porque cuando quitas
la profundidad no queda nada detrás de lo que esconderse: o el recorrido es
bueno, o no hay obra.

## Por qué no cabe dentro de TRZS

Se intentó, se midió y funcionaba; y aun así el sitio era éste. La razón es de
estructura, no de gusto:

**TRZS prohíbe esta figura, y la prohibición es portante.** `relaxFolds` abre
cualquier giro de casi 180º —"una horquilla hace que la cinta se acueste sobre su
propio cuerpo: ilegible"— y `selfAvoid` exige 1,36 anchuras entre hebras que no
se cruzan y empuja hasta conseguirlo. El acompañamiento de HRRS es exactamente
las dos cosas que allí están vetadas: una horquilla, y a 1,05 anchuras.

Metido dentro de TRZS, el paralelo tenía que declararse aparte y pedir **tres
excepciones** —a la anchura (`holguraReal`), a la evitación (`selfAvoid`) y al
detector de solapes—, y cada excepción es un sitio donde un defecto de verdad
puede colarse disfrazado. Y sobre todo: en TRZS la figura **casi no se ve**,
porque la obra está llena de cruces y el ojo lee el nudo, no el acompañamiento.
En el dibujo de referencia no hay nudo que leer: **el acompañamiento es la obra
entera**.

El intento vive en el commit `36f0541` (revertido en `main`). No es código
muerto que reaprovechar tal cual —el planteamiento aquí es otro—, pero sí una
libreta de lo que costó, y lo de abajo sale de allí.

## Y qué la separa de EVOL y de PTZD

Tres familias de la casa se apoyan en Chillida y ninguna es pariente de las
otras. Conviene dejarlo escrito antes de que se parezcan sin querer:

- **EVOL** (*hutsunea*) toma **la doctrina del vacío**: la masa se funde y el
  suelo queda atrapado en forma de ojo. El suceso es la **soldadura**.
- **PTZD** (el bloque partido) toma **las xilografías y las Lurras**: un bloque
  entero que se rompe, y el corte mete espacio donde había materia. El suceso es
  la **grieta**, y lo que se lee es el orden en que dejó de ser uno.
- **HRRS** toma **los dibujos de recorrido**: no hay masa que romper ni que
  fundir, hay una cinta que va y vuelve. El suceso es el **pliegue**.

Dicho por la vía corta: en EVOL sobra materia, en PTZD falta, y en HRRS no hay
materia que discutir — hay un camino. Y por eso HRRS es la única de las tres que
no tiene nada que decidir sobre el vacío: el suelo aparece donde el recorrido lo
deja, y punto.

## Lo que se ve en la referencia

Medido a ojo sobre la reproducción, que para las proporciones basta:

1. **Una sola cinta, de anchura constante en toda la obra.** Filo de gubia: los
   bordes son rectos pero no perfectos, con temblor de corte, no de mano.
2. **El canal entre dos vueltas es del orden de un quinto de la anchura**, y es
   el mismo en toda la obra. La obra tiene **dos medidas y sólo dos**: la cinta y
   el canal.
3. **Hasta tres vueltas en paralelo** en la parte derecha. No es un
   acompañamiento suelto: es una regla que se puede repetir.
4. **Todo es plano.** Nada pasa por encima de nada. No hay una sola profundidad
   que decidir en el cuadro.
5. **Ángulos vivos, tramos rectos.** Ni una curva. Los giros son frecuentes,
   irregulares, y ninguno se repite.
6. **Cabos libres, cortados a escuadra**, que se acaban en el aire o contra otra
   vuelta. Media docena. No salen de la trama como en TRZS: simplemente se
   acaban.
7. **Ojos de tamaños muy distintos**: uno grande a la izquierda y varios
   pequeños. El ritmo de la obra está ahí.
8. **La masa deriva en diagonal**, densa arriba a la izquierda y abierta abajo a
   la derecha. No está centrada ni llena el marco.

## La gramática, en seis reglas

1. **UNA CINTA, DOS MEDIDAS.** Anchura `W` y canal `g`. Todo lo que se ve en el
   cuadro es una de las dos, o suelo. Nada más. `g ≈ W/5`.
2. **EL PLIEGUE ES EL SUCESO.** Donde TRZS pone un cruce, HRRS pone una
   horquilla: la cinta llega, gira 180º y vuelve al lado, con el eje desplazado
   exactamente `W + g`. Un pliegue no es un accidente del recorrido: es la
   decisión que hay que tomar bien, y de su reparto sale la obra.
3. **EL RECORRIDO NO SE TOCA NUNCA.** Distancia mínima entre dos tramos no
   contiguos: `W + g`, exacta y por abajo. Es la única restricción dura, y
   sustituye a todas las de TRZS.
4. **NO HAY HALO.** Si nada se solapa, no hay nada que cortar: la incisión de
   TRZS aquí es sencillamente el suelo entre dos vueltas. La obra se dibuja de
   **un solo trazo**. Esto se lleva por delante la mitad complicada de TRZS —el
   plan de secciones, el orden de pintado, el halo, los cabos— y hay que
   resistirse a portarlo "por si acaso".
5. **CABOS A ESCUADRA Y AL AIRE.** El recorrido empieza y acaba donde le toca. No
   se sacan de la trama; el remate es el corte de la gubia y nada más.
6. **LOS OJOS SON EL RITMO.** Un recinto que sólo produzca ojos del mismo tamaño
   es un laberinto, no un plano. La distribución de tamaños es un rasgo medible y
   probablemente el mejor criterio de selección automática que va a tener esta
   familia.

## Lo que hereda del laboratorio

Lo de siempre, y sin excepciones:

- `HOKS.<OBRA>.render(ctx, W, H, seed, opts)` → datos de traits;
  `HOKS.<OBRA>.traits(res)` → `{list, overall}`.
- Canvas 2D puro. Ni p5 ni DOM. Siempre `new HOKS.Rng(seed)`, nunca
  `Math.random()` (el grano del motor es la única excepción declarada).
- Ni proporción ni resolución supuestas: todo se mide contra `W`, `H` o
  `min(W,H)`, y las constantes en px se escalan con `E.unit(W,H,REF)`. Los tres
  formatos —cuadrado, vertical y horizontal— no son recortes: se le pasan otras
  `W`/`H` y el algoritmo recompone.
- Fondo y grano del motor, `params.bg` y el grano como ajuste del laboratorio.

## Cómo se construiría (propuesta, no receta)

El orden que parece natural, sabiendo lo que costó TRZS:

1. **El recorrido, primero y solo.** Una poligonal de ángulos vivos con pliegues
   declarados. Nada de dibujo todavía: hasta que el recorrido no sea bueno mirado
   en crudo, el dibujo sólo va a disimular.
2. **La restricción dura, con la máquina que ya existe.** `selfAvoid` de TRZS
   sabe empujar pares de segmentos hasta una distancia mínima y ya aprendió a no
   aplastar los cabos. Aquí hace falta lo mismo con el mínimo puesto en `W + g` y
   con la horquilla permitida — que es, literalmente, quitar `relaxFolds`.
3. **El pliegue como primitiva.** Elegir dónde y con qué longitud de brazo. Dos
   pliegues seguidos y muy juntos dan las tres vueltas en paralelo de la
   referencia.
4. **Dibujar es un `stroke`.** Sin capas, sin halo, sin orden. Si en algún
   momento hace falta algo más, es que el recorrido está mal.
5. **Medir los ojos** y usarlos para el triaje del lote.

## Preguntas abiertas, para decidir mirando

- **¿El pliegue se declara o emerge?** En TRZS hubo que declararlo porque el
  solver lo prohibía. Aquí, con `relaxFolds` fuera y el mínimo en `W+g`, podría
  emerger solo de un recorrido que quiere volver. Emergente es más bonito;
  declarado es más gobernable. **Es la primera decisión y condiciona todo lo
  demás.**
- **¿Cuántos cabos libres?** La referencia tiene media docena, o sea que el
  recorrido **no es uno solo**: son varios trozos que conviven sin tocarse. Eso
  se parece más a los saltos de TRZS que a una cinta única, y hay que decidirlo
  pronto porque cambia la estructura de datos.
- **¿Ángulo vivo siempre?** La referencia sí. Una versión curva sería otra obra;
  probablemente ni ofrecerla.
- **¿`g` fijo o proporcional?** En TRZS la incisión se mide sobre el cuadro
  (`gapAbs`) para que sea igual de fina pase lo que pase con la anchura. Aquí el
  canal es parte del dibujo, no una separación técnica, así que puede que deba ir
  atado a `W`.
- **El temblor de gubia** de la referencia (regla 1) no es el temblor de TRZS
  —allí es la anchura la que respira—. Aquí sería el filo. Puede esperar.

## Cómo se verificará

Mismo contrato que `trzs/verificacion/`: **un cero sin control no significa
nada**. Cada detector, con su versión rota a propósito generada desde el
`algo.js` publicado.

Los que se ven venir:

| detector | qué mide | su control |
|---|---|---|
| canal | que entre dos vueltas haya SIEMPRE suelo, y del grosor declarado | recorrido con el mínimo bajado |
| toque | ni un píxel de cinta tocando cinta | evitación desactivada |
| margen | ni un píxel pegado al borde del cuadro | margen negativo |
| ojos | reparto de tamaños; que no salgan todos iguales | recorrido en rejilla regular |
| determinismo | mismo seed → misma imagen en cuatro condiciones | — |

El de **toque** es el que importa y es el único sin umbrales, como `hueco.js` en
TRZS: si nada se solapa, cualquier píxel de cinta con cinta al lado sin suelo por
medio es un defecto, y no hay nada que interpretar.

## Lo construido

```
hrrs/
  algo.js              ← el algoritmo, fuente única
  index.html           ← el harness (mandos: tipo, cintas, pliegues, gubia, canal, reserva)
  verificacion/        ← los detectores y sus controles rotos. Ver su README
```

Registrada en `GRADUATED` (`_lab.js` y `admin.html`), así que un lote la puede
mezclar con otras obras. **No** está en `works.json`: se llega por URL, `../hrrs/`.

Y una cosa que no es de HRRS y sale de aquí: la política de color de dos tintas
—el par por distancia de color, la luminancia decidiendo el suelo, el papel crudo—
**subió a `_engine.js`** como `E.inkDice` / `E.inkRoles`. Era lo que `ptzd/README.md`
tenía escrito («no se copia: se sube; es la segunda familia que lo pide, la tercera
ya sería tarde») y HRRS es la tercera. EVOL se portó a llamarla y se comprobó
**idéntica al píxel**: 80 de 80, dos formatos × cinco tipos × ocho seeds.

## La primera pregunta, decidida mirando: **el pliegue se declara**

Se montó lo mínimo para ver doce obras a la vez y se compararon las dos versiones
sobre las mismas seeds: una con la primitiva del pliegue quitada del todo —el
acompañamiento sólo puede emerger de la restricción dura más la preferencia por
la cercanía— y otra con el pliegue declarado.

Y lo que dice el grid no es lo que este README suponía («emergente es más bonito;
declarado es más gobernable»). **Emergente no es más bonito: es otra familia.** La
cinta sale en lazos amplios que vuelven sobre sí mismos, y al volver caen a la
distancia que sea — de un canal a cinco. Eso incumple la regla 1, que dice que la
obra tiene **dos medidas y sólo dos**: un hueco que puede medir cualquier cosa no
es un canal, es un espacio. Y con lazos grandes y vacío dentro, la obra se va al
territorio de EVOL, que es exactamente lo que la tabla de más arriba dice que no
tiene que pasar.

Declarado, el canal mide `g` **allí donde importa**, y salen las vueltas paralelas
largas de la observación 3. Medido: mediana de 8 pasillos por obra y 18,6 anchuras
de acompañamiento; con el pliegue quitado, 5 pasillos y casi nada de recorrido en
paralelo.

Se quedan además los candidatos de pliegue con peso bajo (0,04) cuando la obra no
ha pedido plegarse: así el pliegue también aparece donde no se le llamó, que es lo
que el planteamiento emergente tenía de bueno.

## Y una segunda decisión, ésta contra lo que este README proponía

El paso 2 de «Cómo se construiría» decía reusar `selfAvoid` de TRZS. **No se
porta.** Un relajador *empuja* pares de segmentos hasta la distancia mínima, o sea
que trabaja sobre un recorrido que ya está mal y lo corrige — y corrigiendo mueve
todo lo demás, que en TRZS costó una tanda entera de cabos aplastados. Aquí la
restricción es **constructiva**: el recorrido no crece hacia donde no cabe, así que
nunca hay nada que arreglar. No hay solver, no hay pasadas, no hay convergencia.

Y tiene un premio que no se veía venir: **el cabo deja de ser una decisión.** La
cinta se acaba donde ya no cabe, y eso es la regla 4 saliendo gratis de la regla 3.

## Los ojos de HRRS no son los de EVOL, y hay un teorema por medio

Una cinta **abierta** de anchura constante no puede encerrar suelo: el complemento
de un arco engrosado es conexo por mucho que se pliegue, y con varias cintas que no
se tocan sigue siéndolo. Así que aquí **no hay ojos cerrados**, y no por falta de
ganas.

El ojo grande de la referencia no está cerrado: está **cerrado para la cinta**. Se
sale de él por el canal, y por el canal la cinta no cabe. De ahí la definición, que
no lleva ni un umbral inventado:

> **Un ojo es el suelo donde la cinta ya no cabe.**

Se calcula como alcance de un disco de radio `W/2` —el material— desde el borde del
cuadro: suelo a `W/2` o más de la tinta, inundado desde el borde, dilatado en `W/2`;
lo que queda sin alcanzar, por componentes. Es **la misma regla que acaba un cabo**,
así que el ojo y el cabo son el mismo suceso visto por los dos lados. Y el margen
de la regla del campo se gana el sueldo: garantiza que el anillo del borde está
libre, así que el agua siempre tiene por dónde entrar.

## Lo que costó, y por qué está escrito en el código

Seis pasadas mirando el grid. Cada número que parece arbitrario tiene detrás una
versión que se veía peor:

- **Glifo.** Cinta gorda y recorrido corto: la obra se lee como una letra gruesa.
  Lo que hace a esta familia no es la cinta, es cuánto recorrido cabe en ella. El
  techo de la gubia baja de 0,072 a 0,058 del lado corto.
- **Ahogo.** Con tramos de hasta cuatro décimas del campo, un recorrido que no se
  puede tocar se encierra en seis tramos y se muere: mediana de **14 vértices con
  un tope de 90**, o sea que el tope no existía y lo que decidía la obra era el
  ahogo. Tramos más cortos, y el recorrido vive.
- **Una constante que no se variaba.** `INTENTOS = 26` era código muerto: sólo se
  generaban 6 candidatos, uno por dirección de giro, así que `min(cands, INTENTOS)`
  valía siempre 6. Ahora de cada giro se prueban **tres longitudes**, que es lo que
  le deja colarse por un sitio estrecho en vez de darse por acabada.
- **El pliegue que mataba la cinta.** Cuando la obra quería plegarse se generaban
  *sólo* candidatos de pliegue, y un pliegue casi nunca cabe cuando la cinta va
  apretada — que es justo cuando más falta hace seguir. La voluntad de plegar
  **pesa**, no excluye.
- **Garabato.** El paseo se metía en su propia zona densa y se ahogaba, porque el
  sitio más cercano es siempre el que ya está ocupado. Con un peso por la **holgura**
  del sitio donde cae el tramo, la cinta viaja.
- **Esqueleto.** Pero sólo con holgura las hebras salen repartidas por la hoja con
  mucho suelo suelto entre ellas. En la referencia van **cerca** unas de otras casi
  en todas partes, y lo que hay entre ellas es canal, no campo. De ahí la **franja
  del acompañamiento**: el peso premia caer a entre uno y dos canales y medio. Es
  la regla 3 leída por el otro lado — no sólo «no te toques», también «no te vayas».
- **Nervioso.** Con dos modas de giro (recto y bies) la cinta gira fuerte en cada
  vértice. Faltaba la tercera: el **quiebro**, de cuatro a veinte grados. Es lo que
  da las tiradas largas de la referencia, lo que la hace parecer cortada a mano — y
  lo que deja **vivir** al acompañamiento, porque una vuelta que gira fuerte al
  primer vértice se despide del pasillo enseguida.
- **Ovillo en una diagonal.** El recorrido vagabundeaba alrededor de un punto y
  dejaba cuatro márgenes muertos que no eran la reserva (ocupación del 6 al 11% con
  un techo declarado del 24%), porque una deriva hacia un punto fijo deja de tirar
  en cuanto se llega a él. Ahora hay una **ruta**: hitos que se van dejando atrás.
- **La puerta equivocada.** Con muchas cintas, un arranque que cae en un rincón ya
  cerrado da una cinta de dos tramos. Se prueban cuatro arranques y se queda el más
  largo. Probar dónde entrar no es corregir el recorrido —el recorrido no se toca—,
  es elegir la puerta.

## El bisel: lo único que hace **suficiente** a la regla 3

Parecía un detalle de dibujo y es lo contrario. Con `lineJoin: miter`, el pico de
un giro sale `W/2/sen(α)` del vértice —0,707 W en un giro recto, más al bies— y la
regla 3 sólo garantiza `W/2 + g = 0,67 W` de aire alrededor de un vértice: **una
esquina puede cruzar el canal y soldar la obra por donde menos se mira.** Con
`bevel` toda la tinta cae dentro de `W/2` del eje, y entonces «los ejes a `W+g`»
equivale exactamente a «las tintas a `g`».

No es una creencia: es el control `miter` de la batería, que dispara **10 de 10**.
Y de paso el bisel es lo que hace el filo — una esquina cortada.

El cabo a escuadra, en cambio, resultó ser **sólo** gramática (regla 5): un cabo
redondo es un semidisco centrado en el vértice del eje, así que cae *dentro* de la
suma de Minkowski y no rompe el canal. Se mide aparte, con su propio control.

## Medido

Batería completa sobre el algoritmo publicado. Los detalles, las trampas y los
controles están en `verificacion/README.md`.

```
canal (regla 3)   996 obras · 2.008.529 pares no contiguos · 0 incumplen
                  separacion minima 1,000 exacta en las doce configuraciones
                  tintas solapadas: 0 de 996
toque             0 de 252 con tinta fuera de la geometria (exceso maximo 0,00)
                  0 de 252 con tinta mas alla del cabo
margen            0 de 996 fuera del cuadro · minimo 0,055 exacto
determinismo      60/60 identico al pixel · 60/60 con la paleta fijada
resolucion        60/60 misma huella a 760 / 2400 / 4200 de lado corto
```

Distribución de la familia, 400 tiradas con los pesos de los tipos (sin forzar):

```
tipos       plegado 37%  acompanado 28%  suelto 21%  trenza 15%
ojos        p50 6 · p90 10 · max 16
pasillos    p50 8 · acompanamiento p50 16,6 anchuras
ocupacion   p10 8,0%  p50 21,4%  max 33,5%
cadencia    CV de longitudes p50 0,59 (con la rejilla rota, 0,30)
falta = 0   400 de 400
```

Sobre las doce configuraciones juntas `falta = 0` en **993 de 996**: con seeds
difíciles ningún candidato cumple lo que su tipo declara y manda el que menos
incumple (máximo 0,26). Por eso `falta` es un número y no un sí/no.

---

# Segunda vuelta: seis referencias, y un error de modelo

Con la familia ya construida y medida, aparecieron **seis referencias más** y el
veredicto fue: *no se parece en nada*. Tenía razón, y no era cosa de afinar
números. Era el modelo.

## El diagnóstico, en una frase

**Mis hebras son independientes. Las suyas son UNA que se parte.**

Lo que construí genera N cintas que se esquivan y a las que se premia por caer
cerca; el acompañamiento sale de un peso, así que es **incidental**. Lo que hay en
las referencias es un **cuerpo conectado que se bifurca**: dos tramos van juntos
porque *eran el mismo tramo*, y por eso van juntos todo el rato y a la distancia
exacta. De ahí el «confeti» que se ve en mi grid — muchas hebras sueltas que no
acompañan a nada — y de ahí que las suyas se lean como un organismo.

## Las seis, una a una

1. **La original, firmada** (papel crudo, deckle). Una banda entra por el borde
   izquierdo y forma el **techo de un recinto grande**; dentro del recinto hay dos
   **muñones** cortos, uno diagonal. Por la esquina derecha el cuerpo **se abre en
   tres o cuatro tramos paralelos** con dos o tres canales de un pelo entre ellos,
   que bajan y se convierten en **patas** con el cabo a escuadra. Deriva diagonal:
   denso arriba-izquierda, se deshilacha abajo-derecha.
2. **La gris, misma gramática.** Recinto a la izquierda, una entrada que sangra por
   el borde, y a la derecha el haz paralelo que baja en **tres patas** claras, cada
   una con sus quiebros. Dos muñones cortos apuntando arriba.
3. **La enmarcada, fondo texturado.** *Sin recinto.* Siete tramos casi
   horizontales que **converge­n hacia la derecha y se abren en abanico a la
   izquierda**. Los canales sólo aparecen donde dos tramos se emparejan, cerca de
   la convergencia. Cabos libres a los dos lados. Y **trazo curvo, no quebrado**.
4. **La de trazo grueso y blando.** Como la 3 pero más rotunda: seis tramos que se
   **reúnen en un nudo** a la derecha, con canales de un pelo donde se aparean. Dos
   tramos **sangran** por arriba y por abajo. Curva otra vez.
5. **El cartel de Múnich 72.** Geométrica: dos bandas **atraviesan el cuadro de
   lado a lado** (arriba y abajo, sangrando por los dos bordes) y en el centro un
   **cruce** donde cuatro o cinco se juntan y corren en paralelo con sus canales.
   Ángulos casi rectos y tramos largos.
6. **La última, casi cuadrada.** Un **recinto rectangular** arriba y, colgando de
   él, un **haz denso de tramos paralelos que se engranan** —dos peines que se
   meten uno en otro— y bajan en patas. Todo dentro del cuadro, con margen
   generoso.

## La ley que las une, y es una sola

> **El canal y el ojo son lo mismo a dos escalas.**

Una bifurcación cuyos dos hijos **vuelven a juntarse enseguida** deja un canal de
un pelo. Una bifurcación cuyos dos hijos **se vuelven a juntar muy lejos** deja un
**recinto**. Es la misma operación —el material se abre— leída a dos distancias.

Y el canal aparece **siempre que dos tramos de material van juntos**, sea porque
uno se partió (referencias 1, 3, 4, 6) o porque dos se encontraron (la 5). Las dos
cosas son el mismo corte; lo que cambia es la topología: **horquilla** o **cruce**.

Eso convierte la regla 3 de restricción en consecuencia: no hay que *impedir* que
se toquen, porque el material **nace ya partido** y el corte es lo que lo separa.
La regla negativa («no se tocan nunca») describe el resultado; la regla positiva
que lo produce es **«el material se abre y el corte queda»**. Es, literalmente, la
doctrina del vacío de Chillida puesta en un algoritmo — y es la misma lectura que
`ptzd/README.md` ya tenía escrita para la grieta: *el corte mete espacio, no quita
materia*.

## La categorización, en seis ejes

Lo que pedías: poder contemplarlas todas. Ninguna referencia es un «tipo»; cada
una es una **combinación** de valores en estos ejes. Eso es lo que hay que poder
tirar.

Los nombres de los ejes son **los del autor**, no los míos: «algunos más separado,
otros vibran, algunos en paralelo, otros se alejan, algunos se salen del cuadro y
otros juntan sus extremos». Esa frase *es* la taxonomía; lo de abajo sólo la ordena.

| eje | valores | dónde se ve |
|---|---|---|
| **topología** | `horquilla` (uno se parte) · `cruce` (dos se encuentran) · `suelta` (se va y muere) | 1,3,4,6 · 5 · todas |
| **reencuentro** | `canal` (van *en paralelo*) · `recinto` (se juntan lejos) · `abanico` (*se alejan*) | todas · 1,2,6 · 3,4 |
| **nudo** | `sin nudo` · `un nudo` (varios cabos *juntan sus extremos*) · `dos nudos` | 1,6 · 3,4 · 5 |
| **separación** | `pegado` (un canal) · `holgado` (2–3 canales) · `suelto` (mucho suelo entre tramos) | 6 · 1,2 · 3,4 |
| **marco** | `contenido` (con margen) · `sangrado` (algún cabo *se sale del cuadro*) · `travesía` (de lado a lado) | 3,6 · 1,2,4 · 5 |
| **cabos** | `patas` (varios, paralelos, mismo sentido) · `abiertos` · `a ras` (mueren junto a otro) | 1,2,6 · 3,4 · 1,5 |
| **trazo** | `quebrado` (ángulo vivo) · `ortogonal` (rectos largos) · `liso` (curva suave) | 1,2,6 · 5 · **3,4** |
| **vibración** | `quieto` · `tembloroso` (*vibra*: quiebros pequeños a lo largo del tramo) | 5 · 1,2,3,4,6 |
| **haz** | `par` (2 juntos) · `terna` (3) · `peine` (4+ engranados) | todas · 1,2 · 6 |

**La vibración es la que más echo de menos en lo que hay hecho.** En cinco de las
seis, un tramo largo no es recto: tiembla. Y no es el temblor de TRZS —allí respira
la anchura— ni ruido por vértice: es el **filo**, quiebros pequeños y seguidos que
recorren el tramo entero manteniendo la dirección. Mi `quiebro` (4–20°) apunta ahí
pero es una moda entre tres, así que sale a rachas y no *a lo largo*. En la
referencia la vibración no es un suceso: es la **textura del trazo**, constante en
toda la obra, como la anchura y el canal. Probablemente sea una **tercera medida**
del material, junto a `W` y `g`.

Dos avisos sobre esa tabla:

- **`liso` contradice la observación 5 de arriba** («ni una curva»). Las referencias
  3 y 4 son curvas sin discusión. Tu README ya lo había anticipado y despachado
  —*«una versión curva sería otra obra; probablemente ni ofrecerla»*—, y sigo
  pensando que tienes razón: mezclarla diluye la familia. Queda en la tabla porque
  **existe en la fuente**, no porque proponga meterla.
- **`travesía` tampoco cabe hoy**: el margen en los cuatro lados (regla del campo)
  la prohíbe por construcción. Es la decisión que habría que reabrir si la 5 entra.

## Nueve patrones que no están nombrados, y son reglas

Lo de arriba ordena lo que el autor nombró. Esto es lo que además se ve en los
cuadros y sirve como **regla generativa**. Ordenadas por cuánto cambiarían el
resultado.

1. **EL ÁNGULO DE HORQUILLA ES PEQUEÑO: 15–40°, nunca 90°.** Es el más importante
   de la lista. Cuando el material se abre, el hijo sale **al bies suave** y los dos
   se separan despacio. Una horquilla a 90° es una **T** —el encuentro de PTZD, la
   grieta— y se lee como derivación; una a 20° se lee como un **delta**, como algo
   que se desdobla. Ahí está literalmente la palabra *acompañamiento*: los dos
   tramos salen del mismo sitio y tardan en despedirse.
2. **EL CANAL ES MÍNIMO EN LA HORQUILLA Y SÓLO SE ABRE.** Esto reconcilia «van en
   paralelo» con «se alejan», que parecían contradecirse: el canal vale `g` **en su
   origen** y de ahí crece, nunca al revés. Un canal no es una franja de anchura
   constante — es una **cuña que nace cerrada**. En las referencias 3 y 4 se ve
   entero: nacen pegados en el nudo y se abren hasta perderse.
3. **UN SOLO RECINTO GRANDE, no muchos ojos pequeños.** Las referencias 1, 2 y 6
   tienen **uno**, y grande (a ojo, del 15 al 25 % del cuadro). Mi versión produce
   seis o nueve ojos chicos, que es otra cosa: eso es una retícula, no un recinto.
   El recinto es el **suceso mayor** de la pieza y compite con el nudo por ser el
   sitio donde se entra a mirar.
4. **UN POLO DENSO, y la escala del tramo va con él.** La topología no se reparte:
   se **concentra** en una zona —el nudo, o el recinto— y el resto es viaje. Y los
   tramos son **cortos dentro del polo y largos fuera**. Hoy la escala de racha es
   global y ciega a eso; ahí se pierde la mitad del carácter.
5. **LOS CABOS COMPARTEN DIRECCIÓN Y TERMINAN ESCALONADOS.** En 1, 2 y 6 todos los
   cabos libres caen hacia el mismo lado —la obra tiene un «abajo»— pero **acaban a
   alturas distintas**. Alineados serían un rastrillo; escalonados son patas.
6. **W ES CONSTANTE Y EL HAZ NO ADELGAZA.** Toda «masa ancha» de las referencias es
   en realidad **N cintas adyacentes**, no una cinta gorda partida por una ranura.
   La horquilla, por tanto, **no reparte** material: emite una cinta nueva de la
   misma anchura. Parece un detalle y decide la implementación entera.
7. **LA OBRA TIENE SILUETA.** El conjunto se lee como una forma: cuadrada en la 6,
   rombo diagonal en la 1, abanico horizontal en la 3 y la 4. No es una nube de
   trazos con una densidad — tiene contorno. Mis piezas no tienen ninguna.
8. **EL CANAL MUERE EN PUNTA.** Donde un canal se acaba, se cierra **en cuña**
   porque las dos cintas convergen, no de golpe ni a escuadra. Es la firma visual
   de que aquello fue una sola cosa que se abrió.
9. **LA VIBRACIÓN TIENE LONGITUD DE ONDA PROPIA.** Y es del material, no del tramo:
   en la 6 son seis u ocho quiebros por tramo de viaje; en la 3 y la 4, dos o tres
   ondas largas. Constante dentro de una obra, distinta entre obras — o sea, un eje
   **serial**, como la gubia.

De las nueve, las tres primeras son las que explican por qué lo mío no se parece
aunque cumpla todas las reglas escritas: **horquilla suave, canal en cuña y un
recinto mayor.** Las otras seis afinan.

## Lo que esto rompe de lo que hay hecho

Honestamente, y por orden de gravedad:

1. **La estructura de datos.** Hoy `cintas` es una lista de poligonales
   independientes. Hace falta un **árbol**: cada tramo con su padre, y los
   hermanos de una bifurcación corriendo a `W + g` por construcción. Eso es
   rehacer `andar` y `tramar`, no ajustarlos.
2. **`arranqueAlLado` se cae entero.** Nacer «al lado de» era la manera de fingir
   una bifurcación sin tenerla. Con horquillas de verdad, sobra.
3. **La franja del acompañamiento (`CERCA`, `PESO_CERCA`) también sobra**, y con
   ella el peso que la sostiene. La adyacencia deja de ser un premio y pasa a ser
   estructural. Sospecho que ahí se va la mitad del `andar` actual.
4. **Los tipos hay que rehacerlos** sobre los seis ejes, no sobre «cuántas cintas».
5. **La medida del ojo aguanta** —«el suelo donde la cinta ya no cabe» sigue
   valiendo, y además ahora *explica* el recinto— y **el pliegue declarado
   aguanta** como caso particular de horquilla con reencuentro inmediato.
6. **La batería aguanta casi entera.** `canal.js`, `toque.js` y `det.js` miden el
   resultado, no el método, así que sirven igual. `obra.js` necesitaría medir la
   topología nueva (bifurcaciones, reencuentros, profundidad del árbol).

Lo que **no** cambia es la garantía: el bisel sigue siendo lo que hace suficiente
la distancia mínima, y el canal sigue midiendo `W/5`.

## Lo que propongo, y lo que no voy a decidir solo

El siguiente paso es una **tercera pasada** que cambie el modelo: un cuerpo que se
bifurca, con reencuentro a dos escalas, y los seis ejes como parámetros del
laboratorio para poder mirarlos todos en el grid. Es rehacer `algo.js`, no
parchearlo — unas 400 líneas de las 700 actuales.

Y dos cosas que son tuyas:

- **Si la curva entra.** Yo diría que no, por lo que ya dejaste escrito.
- **Si la travesía entra**, porque obliga a reabrir el margen en los cuatro lados.

---

# Tercera vuelta: trazos independientes, relacionados a propósito

La segunda lectura también era falsa. **No hay horquillas, ni nudos, ni
reencuentros, ni un cuerpo que se parte.** Corregido por el autor mirando sus
propias referencias: *«lo que veo son trazos independientes, que se relacionan
compositivamente pero nunca se juntan; como mucho podrían entrelazarse y ni
siquiera hacen eso»*.

## Los dos errores, escritos para no repetirlos

1. **La topología que no existe.** Leí bifurcaciones donde hay dos trazos
   distintos que se acercan. Ni una sola unión en ninguna de las seis referencias.
2. **El garabato.** Las dos primeras versiones hacían trazos de ocho a quince
   quiebros deambulando. Los de la referencia son **largos y simples**: de uno a
   cinco quiebros en todo el recorrido, con una dirección clara de principio a
   fin. Un trazo cruza media hoja y se quiebra tres veces. **Esto solo explicaba
   la mitad del no-parecido**, y era independiente de toda la discusión de
   topología — o sea que la segunda vuelta se equivocó dos veces a la vez.

Y de ahí, el **recinto tampoco es una figura**: el blanco grande de las
referencias 1 y 6 no está encerrado por un trazo cerrado, está rodeado por
**varios trazos que casi se cierran** y dejan aberturas. Es vecindad (`cerco`), no
lazo. Por eso el `lazo` de la segunda vuelta no salía nunca: no existe.

## El modelo, ahora

**Trazos independientes, y la relación se COMPONE.** Se declara y luego se
construye la geometría que la cumple; no se espera a que emerja de un paseo con
pesos, que es lo que daba confeti. Seis relaciones, con los nombres del autor:

| relación | qué es | cómo se construye |
|---|---|---|
| `paralelo` | comparten dirección a distancia casi constante | **desplazando** un trozo del otro — única forma de que el canal salga constante |
| `abanico` | arrancan cerca y se abren | mismo punto ±poco, dirección ±poco |
| `tangencia` | mínimo **puntual** y se separan; el pelo aparece en un punto | cruzan en ángulo, con el paso a la distancia del canal |
| `caboCabo` | dos extremos se buscan sin tocarse | extremo a `1…3,2 D` de su extremo |
| `caboCuerpo` | un extremo muere junto al costado de otro | extremo a `1…3,2 D` de su costado |
| `suelto` | lejos. La separación también es una relación | sitio con aire |

Un **tipo** es sólo un reparto de relaciones y un número de trazos (3–20). No hay
topología que declarar porque no hay topología: `tendido` (refs 3 y 4), `recinto`
(1 y 2), `haz` (6), `disperso` (el examen duro).

## Medido

Batería completa sobre el algoritmo publicado, doce configuraciones (los cuatro
tipos, apaisado, apaisado con haz, campo cuadrado sobre DIN, gubia fina y ancha,
vibrada, degradado):

```
canal (regla 3)   996 obras · 217.517 pares no contiguos · 0 incumplen
                  minimo 1,0001 en las doce · 0 con tintas solapadas
toque             0 de 120 con tinta fuera de la geometria
                  0 de 120 con tinta mas alla del cabo
margen            0 de 204 con un trazo escapado (1.089 sangrados declarados)
garabato          0 de 204 con mas de 6 quiebros de media (p50 2,3 · max 5)
pizcas            0 de 204 con un trazo mas corto de 0,20 del lado corto
determinismo      60/60 al pixel · 60/60 con la paleta fijada
resolucion        60/60 misma huella a 760 / 2400 / 4200
```

Y los controles, todos disparando: `duro` 63/120 · `corta` 36/120 · `miter` 47/48
· `cabo` 48/48 · `margen` 73/120 · `garabato` 15/120 · `pizca` 89/120.

Distribución sobre 996: tipos `haz` 34% · `tendido` 26% · `recinto` 23% ·
`disperso` 17%; ojos p50 2, pasillos p50 2 con 11,7 anchuras, ocupación p50 8,8%.

## El plan de longitudes: lo que le faltaba para tener interés

Primer juicio del autor sobre la tercera vuelta: *«a todas y cada una de las
iteraciones les falta un poco de interés, y creo que la solución global puede ser
la longitud»*. Medido antes de tocar el mando, y la medida dijo que sí y además
por qué:

```
declarado 0,44 … 1,15      colocado  min 0,20  p50 0,46  p90 0,76
reparto dentro de una obra (largo/mediano)    p50 1,36
obras con algun trazo que cruza la hoja       38 de 300
```

**La mediana colocada caía en el suelo de lo declarado.** No es que los trazos se
declararan cortos: es que los largos **no llegaban a colocarse**. Sesgo de
supervivencia — el filtro de la restricción rechaza al largo y acepta al corto, así
que la distribución la elegía el filtro y no la gramática. Y el reparto en 1,36
significa que todos median casi lo mismo: el «papel pintado» de EVOL, una hoja
donde todo pesa igual y no hay dónde mirar.

Se arregla con **tres cosas a la vez**, y ninguna sola habría bastado:

1. **Se planifica la jerarquía**: un protagonista que cruza la hoja (1,10–1,60 del
   lado corto) y una caída geométrica hasta el suelo.
2. **Se coloca de mayor a menor**: el protagonista entra con la hoja vacía, que es
   la única manera de que quepa.
3. **Un trazo que no cabe CEDE longitud antes de rendirse** (×0,88), así el largo
   declarado aterriza tan largo como pueda en vez de ser sustituido por otro corto
   cualquiera.

```
                          antes        después
mediana colocada          0,46         0,45
p90                       0,76         0,90   (máx 1,55)
reparto largo/mediano     1,36         1,59   (p90 2,59)
obras que cruzan la hoja  38/300       113/300
acompañamiento p50        11,7 W       27 W
ocupación p50             8,8%         13,2%
falta = 0                 55%          92%
```

Que `falta` suba del 55% al 92% es consecuencia del punto 3, no de haber aflojado
lo declarado: los trazos se colocan de verdad en vez de perderse.

## El marco era el techo

Con el plan de longitudes puesto, el autor mira la hoja y añade una frase que
parecía un consuelo y era el arreglo entero: *«pueden ser largos porque pueden
salir del límite del canvas, no está mal»*.

No es un permiso, es un diagnóstico. **El techo del trazo largo no lo ponía la
gramática: lo ponía el marco.** El sangrado existía —era uno de los seis ejes que
salieron del análisis de las referencias— pero estaba declarado en `0,09` del lado
corto, que no es salirse: es rozar el borde. Así que un trazo, sangrara o no, tenía
que caber **dentro**, y el protagonista se quedaba en lo que cupiera en diagonal.
Un trazo que en Chillida no termina —se va— aquí terminaba siempre.

Tres cosas, y otra vez ninguna sola basta:

1. **`SANGRE` de 0,09 a 0,22.** Ahora salirse es salirse, y el protagonista puede
   medir más que el pliego: `PROTA` sube de 1,10–1,60 a **1,45–2,40** del lado
   corto.
2. **Cuántos se salen es del CUADRO, no del trazo.** Antes había una probabilidad
   fija (0,16) por trazo, así que todas las obras salían iguales: dos sangrados y
   a otra cosa. Ahora la hoja sortea su propia tasa —**tres de cada diez no tocan
   el borde**, el resto entre 0,15 y 0,62— igual que la vibración, que también es
   del material y no del trazo.
3. **Un trazo que sangra puede ARRANCAR fuera.** Faltaba la mitad del eje: todos
   se iban y ninguno llegaba. Ahora un trazo entra desde detrás del marco.

Y con el sangrado de verdad puesto se vio lo que tapaba: **el cerco iba antes que
el protagonista**. Con tres o cinco trazos ya puestos en el centro, el largo
entraba cuarto y cedía longitud hasta quedarse en uno más del montón — por eso los
`recinto` salían de ocho trazos cortos donde ninguno manda. El cerco no pierde
nada por ir detrás: se organiza contra el trazo largo, que es lo que hace en las
referencias.

**Y la jerarquía pasa a ser criterio de triaje.** `falta` tenía tres reglas —los
trazos que se pidieron, que alguien acompañe a alguien, y que el trazo sea largo y
simple— y le faltaba la que el autor había dicho con la mano: una hoja donde todos
los trazos miden lo mismo no tiene dónde mirarse. Ahora `falta` penaliza el reparto
por debajo de 1,5, así que de los siete candidatos del seed se queda el que tiene
un trazo que manda. Va en `falta` y no en la colocación **a propósito**: es un
juicio sobre la obra terminada, no una regla de construcción.

## El trazo crece, y la hoja se mide desde él

Segundo comentario del autor, y es el que arregla lo que quedaba: *«eso de que se
cortan, creo que es porque los estás dibujando de manera simultánea. Si empiezas
por una línea y se va haciendo larga, el resto de la composición se adaptará a eso.
Sé que se tiene que componer, no ser adaptativo, pero se puede balancear»*.

Tenía razón en el diagnóstico y la cura estaba **ya escrita en este README**, tres
secciones más arriba, como consecuencia de la regla 3: *la cinta se acaba donde ya
no cabe*. No estaba implementada. Lo que había era un plan de longitudes decidido
antes de dibujar nada, y un trazo que no cabía **se tiraba entero** y se pedía otro
más corto. Así que la longitud volvía a elegirla el filtro.

1. **`recortar`: el trazo se pide ambicioso y se corta EXACTAMENTE donde deja de
   caber**, por búsqueda binaria sobre la longitud de arco, cortando por dentro del
   tramo y no por vértice — el sitio donde un trazo choca no tiene por qué ser una
   esquina. Esto obliga a partir `cabe` en dos: `cabeDuro` es **monótona** (si un
   trozo no cabe, ningún trazo que lo contenga cabe) y por eso se puede buscar; la
   regla de lo visible no lo es (un trazo más largo se ve más) y se comprueba
   aparte, una vez, al final.
2. **De los intentos se queda el MÁS LARGO, no el primero.** Con recorte, el primero
   siempre cabe: quedarse con él es volver a dejar que el azar del sitio elija la
   longitud.
3. **La caída se mide desde lo que el protagonista CONSIGUIÓ**, no desde lo que se
   le pidió. Ese es el balance que el autor pedía, y cae justo donde tiene que caer:
   las **relaciones** siguen declaradas y construidas —eso es componer— y lo que se
   adapta es la **escala**. Si el protagonista sale corto porque el pliego no daba
   para más, los demás bajan con él y la jerarquía se mantiene.

El `cerco` también crece: ahora va detrás del protagonista, así que casi siempre
tiene que ceder algo contra él, y rechazarlo entero dejaba recintos de dos cuerdas.

## No hay más líneas, y están más relacionadas

Tercer comentario, mirando las seis referencias otra vez: *«en los casos que te pasé
no hay más líneas y están más relacionadas»*. Las dos mitades son dos errores
distintos.

**Cuántas.** Contadas en el análisis de arriba, ninguna referencia pasa de ocho:
la 3 tiene siete tramos, la 4 seis, la 5 seis o siete, la 1 y la 2 rondan seis entre
techo, patas y muñones. Y aquí salían de ocho a catorce — por un **error de
contabilidad**: el `cerco` se sumaba a `n` en vez de salir de `n`, así que un
`recinto` que pedía 5–9 dibujaba 8–14. El tipo declaraba una cosa y la obra hacía
otra. Ahora `n` es el total, cerco incluido, y los rangos bajan a 3–5 / 5–8 / 5–8 /
3–5.

**Cómo.** Cada trazo se relacionaba con **uno cualquiera** de los ya puestos, así
que la hoja salía como una lista de parejas sueltas: mucha relación declarada y
ningún grupo. En las referencias los trazos van en grupo —tres o cuatro patas
paralelas, dos peines engranados— y un grupo se hace **acompañando al último**: el
tercero acompaña al segundo, que acompaña al primero. Dos de cada tres veces se
encadena; la otra abre grupo nuevo, que es lo que impide que la obra sea una sola
fila.

```
                        v3    + sangrado  + prota antes   + crece   + menos y
                                          que el cerco              encadenados
mediana colocada        0,45    0,54        0,60           —         0,65
p90                     0,90    1,11        1,19           —         1,49
máximo                  1,55    1,87        1,89           —         2,35
reparto largo/mediano   1,59    1,45        1,61           —         2,01  (p90 3,80)
obras que cruzan        113     170         229            —         287   de 300
trazos por obra         6,1     6,1         6,1            —         5,6
```

De **38% a 96% de obras con un trazo que cruza la hoja entera**, y con menos trazos
que antes. Sin tocar ni una regla de las que sostienen la familia: la distancia
mínima sigue siendo `W+g` y sigue comprobándose igual.

## Cuarta vuelta: volver a mirar las seis, con regla

El autor mandó tres de las referencias **en grande** y dijo que seguía sin
parecerse. Las imágenes originales se habían perdido del contexto por compactación,
así que las saqué del transcripto de la sesión y las volví a medir en vez de opinar
de memoria. Salieron dos errores de medida y cuatro reglas que faltaban.

### Lo que estaba mal medido

**El canal era casi el doble de ancho.** Con regla sobre las tres grandes: cartel de
Múnich, banda 55 px y blanco 4 → 0,07. Litografía de las siete bandas, 30 y 3 →
0,10. Las de papel hecho a mano, 14 y 2 → 0,14. Yo tenía **0,17–0,26**, el «1/5» que
había puesto de oído. Ahora `GAMMA = [0,08, 0,16]`.

**Y peor: `paralelo` sorteaba la separación entre 1 y 2,3 canales.** A 2,3·D el
blanco entre dos bandas es *casi dos anchuras*: eso ya no es acompañar, son dos rayas
que van en la misma dirección. En las seis no hay **ni un** sitio donde dos bandas se
acompañen a esa distancia — cuando van juntas, van al pelo. `SEP_PAR = [1,0, 1,15]`,
y las demás separaciones bajan por lo mismo. Sólo `suelto` sigue lejos, que es el
contraste que hace legible el resto.

### El pliegue, que lo había quitado yo

*«Los trazos se voltean entre sí.»* Es **el** movimiento de la referencia: la banda
se da la vuelta y vuelve pegada a sí misma con el pelo por medio. El cartel de Múnich
es casi sólo pliegues; las siete bandas se doblan en uve; el recinto los tiene
apilados.

Lo tenía en la primera versión y lo quité al corregir el error de las horquillas:
entendí «trazos independientes que nunca se juntan» como «un trazo tampoco se dobla».
**El pliegue pasa dentro de un trazo y no une nada.** Un trazo se pliega; dos trazos
no se juntan. Las dos cosas son verdad a la vez y yo las había fundido en una — está
escrito en la cabecera del `algo.js` para que no vuelva a pasar.

Y era *estructuralmente imposible*, no sólo improbable: un pliegue necesita dos giros
seguidos **del mismo lado**, y había una regla puesta a propósito para evitarlos
(«dos giros del mismo lado dan una espiral»). Se construye con la fórmula que este
README ya tenía escrita como consecuencia de la regla 3 —girar φ, recorrer `D/sen φ`,
girar `180−φ`— y por eso **cumple la distancia mínima sin comprobar nada**: los dos
brazos salen antiparalelos a exactamente `D`.

Efecto medido: los ojos pasan de mediana 3 a 5 (p90 10) y su dispersión de tamaños de
1,8 a 4,3. El pliegue **atrapa suelo**, que es la doctrina del vacío, y las
obras-laberinto caen del 30% al 13%.

### El que sale, no vuelve

*«Cuando una línea sale fuera, no vuelve. No es esa misma. Sale fuera y ya está. Eso
es intencional.»* Un trazo que asomaba por un borde y reaparecía dos palmos más allá
se leía como dos trazos con un puente invisible — contar algo que el papel no enseña.
Se corta en el punto exacto en que vuelve a entrar.

### La continuación, que es una relación nueva

*«Una línea y otra pueden llegar a buscarse en el inicio y el fin; sus dos sistemas
se buscan, y eso da una composición visual como continuación, pero realmente son los
trazos.»* Es la séptima relación: el cabo de uno nace a un pelo del cabo del otro y
**sigue su dirección**. El ojo lee una línea sola que cruza la hoja, y son dos trazos
que ni se tocan. Es lo contrario de `caboCabo`, que busca el cabo del otro para morir
a su lado, no para seguirlo.

### La zona: el dibujo no ocupa la hoja

En las seis el dibujo se **concentra**: el grabado del recinto vive en un tercio del
papel y el resto está vacío. Repartiendo los trazos por todo el pliego sale una
constelación; metiéndolos en una zona sale una **masa**, que es lo que hace que las
bandas se encuentren y el canal aparezca. Cada obra tiene ahora un encuadre
descentrado (52–88% del lado) y todo nace dentro; los trazos largos salen de él, que
es lo que hacen los brazos de la referencia.

### El filo hecho a mano, y el fin del `stroke()` único

*«Siempre tienen mucha más vibración, el trazo parece de lápiz, hecho a mano. Y el
ancho tiene pequeñas variaciones, muy sutiles.»* Dos cosas:

- **El temblor** pasa del 45% de las obras al 86%, con la onda más fina. El techo de
  amplitud se queda en 7,5° y **no es una decisión estética sino aritmética**: dos
  subdivisiones seguidas con desvío de signo contrario se separan hasta 2·amp, y
  `obra.js` cuenta como quiebro todo giro de más de 15°. A 7,5 el temblor cabe justo
  por debajo; subiéndolo, la obra limpia empieza a contarse de garabato y el detector
  deja de medir lo que dice medir. Lo que sube es el **suelo**.
- **La anchura variable obliga a dejar el `stroke()` único**, que era una seña de la
  familia. Un `stroke()` sólo tiene un `lineWidth`; no sabe adelgazar. La banda pasa a
  construirse como **contorno y relleno**. Lo que no cambia es la garantía: el
  contorno se levanta con la construcción del **bisel** hecha a mano —dos puntos por
  vértice unidos por su cuerda— así que ningún punto de tinta cae a más de `W/2` del
  eje. Y la gubia **sólo adelgaza, nunca engorda**: hacia arriba cerraría el canal,
  que se mide contra `W`. Lo comprueba `toque.js` píxel a píxel: 0 de 252.

Eso dejó los controles `miter` y `cabo` apuntando a `lineJoin` y `lineCap`, que ya no
existen — y ahí sirvió el arreglo del apartado siguiente: `mil.sh` **se plantó** en
vez de medir los ficheros viejos. Reescritos contra la construcción nueva, y el del
cabo tuvo que ser **redondo y no cuadrado**: la esquina de un cabo cuadrado sale a
`h·√2` del extremo, o sea *fuera* de la suma de Minkowski, y entonces disparaba
también la medida de la geometría y dejaba de probar lo suyo — que el cabo es
gramática y no seguridad. Ahora cada uno dispara en su medida y sólo en la suya.

### Medido, sobre el resultado de esta vuelta

```
canal   994 obras · 0 incumplen · mínimo 1,0001 canales   controles: duro 100/126 · corta 120/126
toque   252 obras · 0 fuera de la geometría · 0 más allá del cabo
                                                          controles: miter 56/56 · cabo 56/56
obra    994 obras · 0 escapados · 0 garabatos · 0 pizcas
                                          controles: margen 96/126 · garabato 19/126 · pizca 59/126
det      56 obras · determinismo 56/56 · misma huella a 760/2400/4200 56/56
```

`falta = 0` baja del 92% al 85% (máx 1,05): con el pliegue, más obras se quedan sin
pasillo declarado. No es un defecto —`falta` es el criterio de triaje, no una regla—
pero está anotado porque es el número que hay que vigilar si sigue bajando.

## Quinta vuelta: la relación es de una SECCIÓN, no del trazo

Última corrección del autor, y tiene una consecuencia estructural que no había
visto:

> *«Casi todas las líneas se paralelizan en algún momento, en alguna sección. A
> veces tienes una totalmente horizontal, pero que da contra otra que viene
> vertical; otra se paraleliza en algún tramo. No hay ningún trazo totalmente
> independiente. Esto lo que consigue es generar un cuerpo en la zona de mayor
> intersección.»*

Hasta aquí, un `paralelo` era **entero** el desplazamiento de otro: dos rayas
gemelas de punta a punta. Eso se lee como una pareja, nunca como un cuerpo — y
explica por qué la hoja seguía saliendo repartida por mucho que se concentrara la
zona. Ahora un trazo se compone de **tres partes**: viene libre, **acompaña un
tramo**, y sigue por su cuenta. Un mismo trazo entra en el nudo, lo recorre pegado a
otro y sale por el otro lado a hacer otra cosa, que es exactamente la horizontal que
da contra la vertical.

**Y `suelto` sale de la baraja.** Se reserva para el primer trazo, que no tiene con
quién relacionarse. Un trazo suelto no es una relación pobre: es un trazo que sobra.

**El cuerpo, por realimentación y no por declaración.** Hay un `nucleo` —el centro de
gravedad de lo ya puesto— y cuando un trazo va a acompañar no elige un trozo
cualquiera del otro sino **el que cae más cerca del bulto**. Cuanto más se acompaña
ahí, más ahí cae lo siguiente. La zona de mayor intersección no está escrita en
ningún sitio: sólo hay que dejar que se forme. Declararla habría sido poner el
resultado en la premisa, que es lo que esta familia lleva cuatro vueltas evitando.

**Y obligó a arreglar `recortar`.** Con el trazo compuesto de tres partes, cortar
siempre por delante mataba el trazo entero cuando lo que no cabía era su arranque
libre — y con él se perdía la sección acompañada, que es la que vale. Ahora prueba
por los dos extremos y se queda con el que salva más trazo.

## Sexta vuelta: el blanco es una incisión, no un hueco

El autor mandó un **detalle a resolución alta** del cartel de Múnich con una frase:
*«ojo a cómo rellena los huecos en las curvas, donde el constraint es mantener el
margen fijo y rellenar el resto».*

No es un ajuste: es otra manera de entender qué se está dibujando. En el original el
blanco entre dos bandas **no es el hueco que queda entre dos objetos** — es una
**incisión de anchura fija**, y el negro ocupa todo lo demás. Por eso la banda de
fuera de una curva sale más gorda. Lo constante es el **margen**, no la anchura.

Yo tenía la lógica al revés —anchura fija, margen variable— y por eso mis esquinas
salían *recortadas* justo donde la referencia las llena. Ahora es una cuenta por
vértice: si el eje ajeno más cercano está a `d`, mi tinta puede llegar a
`d − W/2 − g`. Con `d = D` sale exactamente `W/2` —el bisel de siempre, junto al
canal— y con la hoja vacía alrededor sale el inglete entero y la esquina se rellena.
**La regla no se afloja: se aplica donde de verdad está, que es entre tintas y no
entre ejes.**

### Y eso partió en dos una afirmación que era una

Antes, «la tinta es la geometría» era una sola cosa y se comprobaba en un sitio.
Ahora son dos, y necesitan **dos controles rotos distintos**:

1. **La tinta obedece al plan** — se comprueba sobre el píxel (`toque.js`), contra el
   relleno que el algoritmo **declara** en `geo.relleno`.
2. **El plan no se come el pelo de nadie** — se comprueba sobre la geometría
   (`canal.js`), vértice a vértice.

Y el primer intento de romperlo **no disparaba**: 1 de 28. Rompía la *cuenta*, así
que el plan roto salía declarado, la tinta lo obedecía y el detector daba el visto
bueno. Un control que mide el resultado contra una declaración tiene que romper el
resultado, no la declaración. Con la avería en el sitio correcto, `miter` dispara
38/56 y el control nuevo `holgura` —que rompe la cuenta— 126/126 en el otro detector.

### El canal es uno solo por obra

*«El margen entre trazos, cuando se paralelicen o terminen una contra otra, será
constante dentro de una misma obra.»* No es del grupo ni del trazo: es del material,
como la anchura. Un cuadro con dos blancos distintos tiene dos materiales, y eso no
pasa en ninguna de las seis.

### La deriva, que no es el temblor

*«El trazo tiene que ser más manual, nunca recto ni demasiado digital.»* Resultó que
el temblor no bastaba, y por una razón concreta: **el temblor es del filo** —zumba y
vuelve— así que a distancia se lee como textura *sobre una recta*. Lo que faltaba es
del recorrido: un tramo largo **se va yendo**. Es un paseo aleatorio lento con
memoria, y la dirección que gana se queda para el tramo siguiente.

Al meterla hubo que bajar el temblor de 7,5° a 6,0°, y **no es una decisión
estética**: las dos juntas no pueden pasar de 15° entre puntos consecutivos, o el
detector de garabatos empieza a marcar obra limpia. `2×6,0 + 2×1,4 = 14,8`. Lo que se
gana por un lado se paga por el otro.

### Medido

```
canal   994 obras · 0 incumplen · 0 holguras que se comen el pelo · mínimo 1,000
                       controles: duro 119/126 · corta 124/126 · holgura 126/126
toque   252 obras · 0 fuera del plan · 0 más allá del cabo
                       controles: miter 38/56 · cabo 56/56
obra    994 obras · 0 escapados · 0 garabatos · 0 pizcas
                       controles: margen 97/126 · garabato 19/126 · pizca 39/126
det      56 obras · determinismo 56/56 · misma huella a 760/2400/4200 56/56
```

### Lo que queda de esta vuelta, y no está hecho

*«A veces se superponen.»* Es cierto y se ve en el cartel: la banda vertical cruza la
horizontal y se funden en una sola mancha, sin pelo por medio. Eso **cambia la regla
dura**, que hoy es «nunca se tocan». La forma que le veo es: el blanco entre dos
bandas es **o el pelo, o nada** — lo prohibido es un blanco *más fino* que el pelo,
que es lo que se ve sucio. Queda sin hacer a propósito: es el cambio que más toca el
invariante y merece una vuelta entera con la batería en verde de partida, no ir
encima de otros cinco cambios.

## Séptima vuelta: la malla, y el blanco que es o el pelo o nada

*«Las composiciones me siguen pareciendo pobres, hay poca relación entre trazos.»*
La causa se dice en una frase: **el grafo de relaciones era un árbol y el de las
referencias es una malla.** Cada trazo se colocaba cumpliendo **una** relación con
**uno**, así que N trazos daban N−1 parejas. En las seis, cada banda toca a varias, y
eso es lo que hace el cuerpo. Dos cosas lo abren.

### Un trazo acompaña a dos

Acompaña a A en una sección, cruza la hoja por un **puente** con codo —que hereda el
temblor y la deriva, no es un segmento recto— y acompaña a B en otra. Eso deja ciclos
en el grafo, no ramas.

### La superposición, que SIMPLIFICA la regla

*«A veces se superponen.»* Entre dos ejes a distancia `d`, el blanco mide `d − W`:

```
d ≥ D      → queda el pelo entero            LEGAL
d ≤ W      → se funden, no hay blanco        LEGAL
W < d < D  → RENDIJA más fina que el pelo    PROHIBIDO
```

**Lo que se prohíbe no es tocarse: es la rendija.** Un blanco más fino que el canal no
es una incisión, es suciedad — y es lo único que en las seis no aparece nunca. La
regla pasa de «no se tocan» a «el blanco es o el pelo, o nada», que además es más
corta de enunciar y más fácil de comprobar.

La única salvedad es que al cruzar hay que pasar por fuerza por la franja prohibida en
el camino de `D` a `W`. Si el cruce es transversal dura un suspiro; si es casi
paralelo deja una cuña que se va afilando, que es justo lo feo. Por eso el cruce exige
**ángulo** (38°).

### La trampa: una propiedad del trazo sorteada en el intento

El primer intento daba **cruces en 42 obras de 42**, cuando en el cartel de Múnich hay
dos. La causa no era la probabilidad: era **dónde se sorteaba**. `cruza` se decidía
dentro del bucle de intentos, y como un intento que puede cruzar tiene menos
restricción, cabe mejor, y de todos los intentos se elige **el más largo** — así que
los que cruzaban ganaban casi siempre. La probabilidad declarada era 0,34 y la
efectiva casi 1.

Sacándolo del bucle —es una propiedad **del trazo**, no del intento— pasó a 17 de 42.
El sangrado tenía exactamente el mismo error y se arregló igual. Es una trampa nueva y
merece nombre: **un parámetro sorteado dentro de un bucle de selección no vale lo que
dice valer, vale lo que el criterio de selección prefiera.**

## Octava vuelta: cuatro ejes que estaban escritos y sin hacer

*«Hay muchas cosas que hemos comentado que estás pasando por alto.»* Fui a mi propio
análisis —la tabla de nueve ejes de la segunda vuelta— y **cuatro de los nueve no
estaban implementados**. Estaban escritos, con la referencia donde se ven anotada al
lado, y nadie los comprobaba contra la hoja.

- **`patas`** (refs 1, 2, 6). Varios trazos que cuelgan del cuerpo en la misma
  dirección y mueren al aire, **escalonados**. El análisis incluso decía por qué:
  *«alineados serían un rastrillo; escalonados son patas»*. El grabado del recinto
  tiene tres colgando y es lo que le da peso a la obra.
- **`travesía`** (ref 5). Mi análisis la había dado por **imposible**: *«el margen en
  los cuatro lados la prohíbe por construcción»*. Con el sangrado de verdad dejó de
  serlo cuatro vueltas antes, y no la reabrí. Un «no cabe» sin fecha de revisión se
  convierte en un hecho.
- **`ortogonal`** (ref 5). En el cartel de Múnich no hay **una sola diagonal**: todo
  son verticales y horizontales con esquinas a escuadra. Esa retícula es la mitad de
  su carácter, y yo sorteaba direcciones a 360°.
- **`peine`** (ref 6, cuatro o más engranados). **Sigue sin hacer**, y queda dicho.

Y una quinta que no está en la tabla porque sólo salta poniendo las imágenes juntas:
**la banda era la mitad de gruesa.** En el cartel mide 1/8 del ancho del pliego y en
el grabado 1/12 del dibujo; yo tenía entre 1/17 y 1/33. No es acabado: con la banda
fina el canal es un pelo invisible y la obra se lee como un **dibujo de líneas**; con
la banda gorda se lee como **materia cortada**, que es de lo que va.

### La lección, que es sobre el método y no sobre el dibujo

Un análisis escrito no vale nada si no hay un instrumento que lo confronte. La tabla
de ejes llevaba seis vueltas en este fichero mientras la obra incumplía cuatro de
ellos, y ninguna batería lo notaba **porque los detectores miden la regla dura, no la
gramática**. La regla dura se puede automatizar; la gramática hay que mirarla.

Por eso el ejercicio pasa a ser instrumento y no costumbre: `verificacion/hoja.js`
vive ya en el repo, y `referencias/` trae el método escrito. Las imágenes **no se
commitean** —son de terceros y este repo es público, Pages sirve la raíz— así que la
carpeta las deja fuera y explica qué poner.

De las ocho vueltas que lleva esto, **siete salieron de poner las dos imágenes juntas
y medir**: el canal, los quiebros, la anchura de banda, el número de trazos. Las
cuatro estaban mal, las cuatro eran medibles, y ninguna se veía razonando.

## Novena vuelta: el ritmo es del material, y quién sostiene «largo y simple»

Reauditando contra las dos imágenes en alta salieron dos cosas, y la segunda es la
más importante que ha aparecido en toda la familia.

### Los quiebros no son una cuenta, son un ritmo

Medido por trazo: el protagonista salía con 5–9 quiebros en **dos lados de hoja** —
demasiado recto para su largo— y los trazos cortos con 0–3 en un palmo — demasiado
rectos también. Mediana **2 quiebros por trazo** con `[2,7]` declarado, y la mitad de
los trazos con dos vértices: o sea, rectas.

La causa es que `nq` era una cuenta **por trazo**, y la frecuencia con que gira una
gubia no depende de lo largo que sea el corte. En las dos referencias la frecuencia
es la misma en las bandas largas y en las patas cortas: **una vuelta grande cada 3
anchuras** en el grabado y **cada 6,7** en el cartel. Es del material.

Al pasarlo a ritmo me pasé al otro lado —2,0–3,6 anchuras daba escaleras, la obra
zigzagueaba entera y perdía los tramos rectos largos— y hubo que recalibrar a
3,5–7,5. **Y hay dos escalas que no hay que confundir**: los quiebros grandes
(22–118°) son decisiones y van espaciados; el temblor y la deriva son la mano y van
seguidos. Al contar «muchos quiebros» en el grabado estaba contando la mano y
metiéndola en el sitio de las decisiones.

El detector cambia con ello: mide **quiebros por diez anchuras de trazo**, no por
trazo. Contar por trazo no medía lo que decía — un trazo de dos lados de hoja con
cinco quiebros es casi una recta y salía bien; uno de un palmo con cinco es un
garabato y salía igual.

### Y el hallazgo: «largo y simple» no lo sostiene el ritmo, lo sostiene el auto-corte

El control de garabatos **dejó de disparar** (0 de 126) y perseguirlo dio con algo
que no sabía. Rompiendo el ritmo a una vuelta cada media anchura, el ritmo *observado*
sube de 3,56 a sólo 4,24 y no dispara. La razón: **un trazo que gira cada media
anchura se choca consigo mismo, y `seCorta` lo corta**. El garabato no puede existir.

O sea: el parámetro del ritmo declara la intención; **la regla de auto-corte impone el
resultado**. Son dos mecanismos sosteniendo una misma afirmación, y por eso el control
de `garabato` lleva —única excepción— **dos averías**: rompiendo las dos sale 83 de 84
y el ritmo observado se va a 10,65. Está escrito en `mktest.py` con los números.

De paso apareció un **tope que mordía**: `QUIEBROS` limitaba a 16 y un protagonista de
2,4 con la gubia fina pide 25, así que estaba gobernando en silencio *y* dejando el
control sin poder disparar. Un tope que muerde es un parámetro escondido; ahora es una
red a 40.

### Y el mismo error de contabilidad, otra vez

Las patas se **sumaban** a `n` en vez de salir de `n`: un `recinto` que declaraba 8
dibujaba 11. Es exactamente lo que ya se pagó con el cerco, reintroducido por la
puerta de al lado en cuanto se añadió una figura nueva. Queda dicho como regla: **cada
vez que se añade una figura, hay que decidir de dónde sale su cuenta.**

### La relación depende del tamaño

Un trazo largo puede acompañar a otro un buen tramo; uno corto no da de sí, así que si
se le pide `paralelo` sale una piedrecita paralela a nada y la hoja se llena de
cascotes. En las referencias los elementos pequeños **mueren contra el cuerpo**: son
cabos, no acompañamientos. Por debajo de medio lado corto, la baraja cambia y manda
`caboCuerpo`.

## La réplica exacta como fuente de verdad

Lo pidió el autor en una frase que cambia el orden de todo: *«quiero replicarlos al
100% y validar eso como source de cualquier otra cosa»*. O sea: la técnica no se
juzga por si las obras generadas «se parecen», sino por si es capaz de **reconstruir
las referencias**. Lo primero es falsable y lo segundo no.

El circuito es de dos piezas:

1. **`referencias/traza.py`** saca del píxel la geometría real: umbral, esqueleto, y
   —lo importante— el esqueleto recorrido **como bandas y no como ramas**. Una rama va
   de suceso a suceso, así que una banda que pasa por debajo de otras sale troceada en
   cuatro; para replicar hay que atravesar cada nudo **siguiendo recto**. Devuelve, por
   banda, la poligonal y la **semianchura en cada vértice**.
2. **`componer({eje, anchos})`** en `algo.js` dibuja esas poligonales con la técnica de
   la casa: la banda con su bisel, el canal, el grano. Nada más.

Lo que quede distinto entre réplica y original **ya no es de composición: es de
técnica**. Por eso vale como fuente de verdad.

### Medido, por solape de píxel

```
ref01  83 %    ref02  78 %    ref03  53 %
ref04  90 %    ref05  32 %    ref06  76 %      mediana 76,7 %
```

### Y las dos decisiones de la reconstrucción salieron al revés de lo razonado

El autor miró la primera réplica y dijo lo que se veía: *«la unión de trazos, los
márgenes, las juntas, los solapes… está francamente mal»*. Tenía razón, y yo tenía
razonada la causa: en un cruce la semianchura medial se dispara, así que había que
sustituirla por la **anchura declarada** de la banda. Lo implementé, lo medí, y **bajó**
de 70,7 % a 67,7 %. La segunda idea —no alargar los extremos que mueren en un nudo—
lo dejó en 58,2 %.

Barrido de las cuatro combinaciones, que es lo que había que hacer desde el principio:

```
anchura medida  + alargar todos los cabos   76,7 %   ← la buena
anchura declarada + alargar todos           67,7 %
anchura medida  + alargar sólo cabos        65,1 %
anchura declarada + alargar sólo cabos      58,2 %
```

Las dos hipótesis eran falsas, y por el mismo motivo de fondo:

- **La anchura medida no es un artefacto.** Donde dos bandas se cruzan, la mancha de
  verdad **es** ancha, porque es la unión de las dos. Declarar la anchura QUITA tinta
  que el original tiene.
- **Los extremos que mueren en un nudo también hay que alargarlos.** El reagrupado de
  ramas en bandas no siempre atraviesa el nudo, así que muchos extremos etiquetados
  «nudo» son el final de una banda que sí sigue por debajo, y no alargarlos deja el
  hueco a la vista.

Lo que sí era cierto es la corrección del **cabo**: el eje medial de un rectángulo se
queda a media anchura de su lado corto, así que todas las bandas salían cortas por los
dos extremos. Eso solo vale +6 puntos.

### La métrica me llevó al sitio equivocado, y por cómo estaba muestreada

El autor miró la réplica en detalle: *«los márgenes entre trazos paralelizados no son
constantes, los trazos se rompen, a veces el final se arista/estrecha»*. Las tres
cosas son **un solo defecto** —reconstruir con la anchura medida en cada punto—: en un
cabo la distancia medial cae a cero y la banda acaba en punta; en un codo baja y la
banda se estrangula; y donde acompaña a otra, el canal hereda esa variación y deja de
ser constante.

Pero yo ya había probado la anchura constante y **la medida decía que era peor** (64 %
contra 81 %). Así que o el ojo se equivocaba o la medida estaba mal. Estaba mal la
medida, y el motivo da vergüenza de lo simple: **la anchura se muestreaba en los
vértices de la poligonal, que son exactamente las esquinas.** En una esquina el disco
máximo no cabe, así que la distancia medial siempre baja ahí. La anchura constante
salía sistemáticamente flaca, la réplica perdía tinta por todas partes, y el número
«demostraba» que la variable era mejor.

Midiendo sobre el **eje denso** en vez de sobre los vértices —y recortando media
anchura por cada punta, que también hunden la cola— se da la vuelta:

```
anchura CONSTANTE   68,1 %
anchura medida      63,0 %
```

Es la segunda vez en esta familia que una medida apunta al revés por **cómo está
muestreada**, no por lo que mide. La primera fue el canal, que se buscaba sólo en el
suelo atrapado. Conviene anotarlo como patrón: cuando el ojo y el número se
contradicen, sospechar del muestreo antes que del ojo.

### «Cada línea son trazos, no píxeles rellenados»

El autor puso el dedo en el modelo, no en el resultado: *«ten en cuenta que cada línea
son trazos, no píxeles rellenados; la línea continua horizontal no se dibuja»*.

Y es cierto: **reconstruir desde el esqueleto del ráster es pensar en píxeles.** El
esqueleto de dos bandas cruzadas no son sus dos ejes — en el cruce se parte, se
desplaza y saca ramas que no existen. De ahí los tres defectos que se fueron señalando
uno a uno (los trazos se rompen, los márgenes no se respetan, el solape está mal) y de
ahí que el cartel, que es casi todo cruces de bandas anchas, saliera una aberración.

El modelo correcto es el objeto: **una banda es un trazo de anchura constante, o sea
dos aristas paralelas a distancia W.** Se busca eso —`referencias/traza2.py`— y el
cruce deja de ser un problema: los dos costados **exteriores** de cada banda siguen
ahí, sin enterarse de que otra pasa por encima. El esqueleto no puede saber eso; las
aristas sí.

**Y todavía no funciona.** Sale peor que el esqueleto: las bandas se trocean. La causa
está localizada y escrita en el fichero — cada costado se parte en varios tramos al
simplificar el contorno, el emparejado los cruza todos con todos, y una sola banda
produce una nube de piezas de eje solapadas que el encadenado no sabe coser. El
arreglo va **antes** de emparejar: fundir los tramos colineales de cada costado en una
arista larga, y sólo entonces buscar parejas.

Así que el mejor resultado sigue siendo el del esqueleto con anchura constante, y
queda dicho: **traza2 está subido sin funcionar, a propósito, con el fallo escrito.**

### El eje no vale dentro de un cruce

El esqueleto es fiable donde hay **una** banda y mentiroso donde hay dos: en un cruce
el eje medial no es el eje de ninguna de las dos, es la bisectriz de la mancha que
forman juntas. Se desvía, hace codos que no existen y arrastra la banda fuera de su
recta — y **eso** es lo que rompe el margen con la vecina y ensucia el solape.

Se distingue por el grosor: donde el material mide más que `W`, no es banda, es cruce.
Esos vértices se tiran y el eje pasa **recto** por debajo, que es lo que la banda hace
de verdad. La conectividad la sigue dando el esqueleto, que para eso sí sirve; la
geometría la da sólo el tramo limpio.

A ojo es lo más limpio que ha salido: los trazos son continuos, la anchura no se
estrangula en los codos y el margen entre paralelas se mantiene. **Y el IoU baja** —
de 76,7 % a 60,8 %.

### Y por eso el IoU deja de ser el criterio

Tres veces seguidas el solape de píxel ha premiado lo que el ojo rechaza, y ya no es
casualidad: **el IoU mide cuánta tinta coincide, no si el objeto está bien hecho.** Una
réplica que engorda en los cruces cubre más área y puntúa mejor que una de bandas
limpias; una banda que se estrangula en cada codo pierde poca área y no se entera.

Lo que hay que medir son los tres defectos que el autor nombró, que además son
exactamente las tres constantes de la familia:

- **anchura**: coeficiente de variación del grosor a lo largo de cada banda — en el
  original es casi cero;
- **canal**: variación del blanco entre dos bandas que se acompañan — en el original es
  constante;
- **continuidad**: cuántas bandas por trazo, o cuánto se parte lo que debería ser uno.

Está sin hacer, y es lo siguiente. Hasta entonces el número de solape se queda como
está —informativo— y **no** como criterio.

### El bucle: replicar, medir la diferencia, minimizarla

Lo propuso el autor con una distincion que ordena todo lo anterior: *«la lógica de
escritura no es por píxel, pero la verificación para determinar la diferencia sí se
puede hacer por píxel»*. El algoritmo sigue escribiendo trazos; el píxel sólo dice
cuánto se parece el resultado.

`referencias/ajusta.py` cierra el bucle. La medida es
`diferencia = |A ⊻ B| / |A ∪ B|`, con las dos imágenes recortadas a la caja de su
tinta, escaladas a tamaño común **conservando la proporción** —deformar para cuadrar
era otra manera de mentirse— y con búsqueda de la mejor traslación. Y el trazador deja
de tener constantes razonadas: sus cuatro mandos se **barren** (54 ajustes) y se queda
el mejor por referencia.

```
            antes    ahora
r1           19 %     14,1 %
r2           22 %     16,9 %
r3           47 %     42,5 %
r4           10 %     12,4 %
r5 (cartel)  68 %     18,1 %
r6           24 %     21,5 %
mediana      23 %     17,5 %
```

**Y el barrido corrige dos decisiones mías, una de ellas de la vuelta anterior:**

- **Tirar los vértices que caen dentro de un cruce sale peor en las seis, sin una sola
  excepción.** El razonamiento era correcto sobre el eje y equivocado sobre el dibujo:
  el eje dentro del cruce está mal, sí, pero la banda que se dibuja con él cae dentro
  de la mancha del cruce —que es negra de todas formas, porque las dos bandas se funden
  ahí— así que el error no se ve. Y quitando esos vértices se pierde la curvatura con
  la que la banda **entra y sale** del cruce, que sí se ve.
- **La anchura leída sale corta un 12 %**, también en las seis. No es azar ni gusto: la
  transformada de distancia mide al centro del píxel de fondo más cercano, y con el
  umbral y el antialias el filo real cae medio píxel más allá — medio por cada lado. Es
  un sesgo del instrumento y se corrige como tal.

### Y dos fallos del propio instrumento, los dos por medir cosas distintas en cada lado

1. **El grosor de la obra lo fijaban las letras.** En el cartel, la moda del grosor daba
   **4 px** — el grosor del texto del pie— porque veintidós componentes de texto tienen
   mucho más esqueleto que siete bandas, aunque las bandas sean toda la tinta. La moda
   contaba **longitud de eje** y había que contar **materia**: ahora es la mediana
   ponderada por área. Y con eso se puede tirar lo que no está hecho con la misma
   gubia, que es la misma idea que sostiene la familia —una obra, un material— usada
   para leer en vez de para dibujar.
2. **Y al quitarle el texto sólo a la réplica, la diferencia se disparó de 13 % a 55 %.**
   Estaba midiendo el pie del cartel, no el dibujo. El filtro tiene que aplicarse a los
   dos lados.

### El evaluador independiente, y lo que desmiente

Con el bucle montado, un agente evaluador midió por su cuenta las seis réplicas —sin
tocar el repositorio— con instrucciones de decir si la métrica premiaba algo indebido.
Volvió con tres correcciones, y las tres van contra lo que yo venía diciendo.

**1. La réplica no trocea: SUELDA.** Llevo tres vueltas diciendo «los trazos se
rompen». Medido, es al revés: el original tiene **más** componentes de tinta que la
réplica, no menos —11 → 4, 7 → 2, y en la cuadrada **14 → 1**—. Lo que hace la réplica
es fundir en un bloque lo que el original tiene separado por la incisión. El defecto
era el contrario del que yo nombraba, y el número lo dice sin ambigüedad.

**2. La anchura ya está bien en las seis** (≤ 5 % de error, 4,3 % el peor). Donde falla
es en **canal** y en **topología**. O sea que el trabajo de las últimas vueltas sobre
el grosor está hecho, y seguir ahí no da nada.

**3. La métrica de área premia lo que no debe, y de tres maneras medidas.** La sospecha
era mía pero los números son suyos:

- **Engorde.** Dilatando la réplica, la cuadrada baja de 34,4 % a 27,8 % con bandas un
  48 % más gruesas: se pueden comprar 6,6 puntos de «parecido» empeorando la obra.
- **El área es ciega al canal, y esto es lo grave.** Soldar todas las incisiones de un
  original contra sí mismo cuesta entre **1,3 % y 9,9 %** de diferencia — sobre un
  recorrido útil de 65 puntos, la característica central de la obra vale entre uno y
  diez. Caso flagrante: la réplica **mejor puntuada** por área (13,0 %) es la que tiene
  **el peor canal de las seis** — 7× más ancho que el original.
- **Favorece las bandas gruesas.** `xor/union ≈ 2ε/W`, así que el mismo error de dibujo
  puntúa mejor cuanto más gorda sea la banda. En desplazamiento de borde real, la
  litografía (18,3 %) y la enmarcada (33,4 %) tienen prácticamente el mismo error.

Y dio una **escala**, que era lo que le faltaba al número para significar algo: dos
originales distintos entre sí dan 69–85 %; un original contra sí mismo **girado 2°** da
15–36 %. Así que **13 % es el suelo del método** y 34 % es del orden de girar la pieza
entera cinco grados.

**Y una cuarta cosa, que es sobre el barrido y no sobre la obra:** midió que las
réplicas dibujan con **menos vértices y tramos más largos** que el original (0,74·W
contra 1,95·W de longitud mediana de tramo). El eje se estaba simplificando de más — y
mi barrido eligió el valor más fino… **de los que yo le ofrecí**. Un barrido sólo puede
decirte cuál de los que le das es mejor, nunca que el rango estaba mal puesto. Es la
misma trampa de la constante que nadie varía, disfrazada de optimización.

### Dónde parar de afinar, y por qué no lo dice la diferencia

Con la rejilla reabierta, las seis volvieron a elegir el valor **más fino que les
ofrecí**. Bajar más era la tentación obvia, y es donde este ejercicio se rompe: **minimizar
área a secas empuja hacia el calco** — siempre se parece más si copias más puntos—, así
que el óptimo de área no puede decidir cuándo parar.

Lo que lo decide es una medida de **forma** al lado. El evaluador midió la cadencia del
original: longitud mediana de tramo, **0,74–0,91 anchuras**. Y la réplica, barrida:

```
simplificación   0,02    0,05    0,10    0,18    0,28
tramo / W        0,51–0,71  0,81–0,93  1,25–1,80  1,69–2,46  2,12–2,58
diferencia       igual o peor   la mejor   peor    peor      peor
```

A **0,05** la réplica tiene la cadencia del original y además la diferencia mínima. Que
coincidan **dos criterios independientes** es lo que convierte el valor en un hallazgo y
no en un ajuste: a 0,02 la diferencia ya no mejora y el tramo baja a 0,51 — la réplica
dibujaría **más fino que la obra**, que es exactamente el calco.

```
r1 12,6 %   r2 14,7 %   r3 34,2 %   r4 11,5 %   r5 17,0 %   r6 21,9 %
mediana 15,8 %   ·   suelo del método 13 %   ·   dos obras distintas 69–85 %
```

Tres de las seis están **en el suelo del método**, o sea que su diferencia ya es ruido de
binarizado y registro, no error de trazo. Las otras tres tienen nombre: la enmarcada
(34 %) es la de bandas **curvas** contra una banda poligonal; la cuadrada (22 %) es la
**ortogonal estricta** —60 % de su contorno a menos de 5° de un eje, contra 50 % de la
réplica— y además la que más suelda; y la litografía (17 %) es inestable según el ajuste,
que es un defecto del trazador y no de la obra.

### El cabo se alarga hasta donde hay tinta

El alargue fijo del cabo era lo que **soldaba** las bandas, y el área lo pagaba. En la
firmada, con alargue 0,5 la réplica tiene 7 componentes y con 0 tiene **8 — las 8 del
original**… y la diferencia de píxel **sube** de 11 % a 20 %. O sea que el número premia
con ocho puntos destruir la incisión, que es el asunto entero de la obra. Es la ceguera
al canal que midió el evaluador, en su forma más concreta y más cara.

Y la salida no es elegir entre las dos cosas, porque **el original dice dónde acaba la
banda**: se avanza mientras el punto siga siendo tinta y se para al salir. Reproduce el
cabo exacto y **no puede soldar**, porque al otro lado de la incisión hay fondo. Es,
literalmente, la regla que la familia ya tiene escrita —*el trazo se acaba donde ya no
cabe*— usada para leer en vez de para dibujar.

```
              antes    ahora
r1             12,6 %   10,5 %
r2             14,7 %   13,4 %
r3             34,2 %   16,5 %   ← era el peor con diferencia
r4             11,5 %   10,8 %
r5             17,0 %   14,5 %
r6             21,9 %   21,1 %
mediana        15,8 %   13,9 %   (suelo del método: 13 %)
```

**Cinco de las seis están ya en el suelo del método**, o cerca: su diferencia es ruido
de binarizado y registro, no error de trazo.

### Y la soldadura NO está arreglada. Cuatro causas descartadas, una en pie

La topología sigue mal —el original de la cuadrada tiene **14** componentes y la réplica
**1**— y eso es lo que hace que a ojo siga «lejísimo» aunque el número diga 14 %. Se han
descartado cuatro sospechosos, cada uno con su medida:

1. **El alargue del cabo** — era *una* causa (arreglada arriba), pero no la única: con el
   alargue limitado a la tinta, la cuadrada sigue en 14 → 1.
2. **La calibración de anchura** (+12 %) — sin efecto: 14 → 2 con calibre 1,00 y 14 → 2
   con 1,12.
3. **Dónde se lee la anchura** (excluyendo o no los cruces) — sin efecto ninguno en las
   seis.
4. **La resolución del render** — sin efecto: mismos recuentos a 700 y a 1600 px, así que
   no es que la incisión se cierre al rasterizar.

Queda **un sospechoso, y con nombre**: el recorrido de `bandas()`, que atraviesa cada
nudo siguiendo la dirección más parecida. Si en un nudo elige mal, el eje resultante
**corta de una banda a la vecina cruzando la incisión** — y entonces la banda dibujada la
tapa. Es la única de las cinco que no está medida, y es la siguiente.

### El ajuste iterativo: de 86 % a 97 % de acierto

*«Deberías replicar cada una con un éxito del +95 % para sacar conclusiones»*, y luego
*«me gustaría subirlo al 98 %»*. Tiene razón en las dos cosas: con réplicas al 86 % no
se puede concluir nada sobre la técnica, porque no se sabe si lo que falla es la
técnica o la lectura.

Trazar de una pasada tiene un techo: cada error de lectura se paga entero y no hay
manera de enterarse. `referencias/encaje.py` hace lo contrario, un **ajuste**: se parte
de los ejes leídos y se corrige por RESIDUO —lo que falta y lo que sobra— con cuatro
movimientos: añadir bandas donde queda tinta sin cubrir, quitar las que el trazador se
inventó, afinar la anchura de cada una, y bajar cada vértice por descenso. Para que sea
posible, el dibujo se rasteriza en numpy con la misma construcción de bisel que
`banda()`: sacar el navegador del bucle es lo que permite hacer miles de renders en vez
de veinte.

```
              acierto   comp o→r   suelo
r1             97,5 %     8 → 8     0,7 %
r2             97,3 %    11 → 11    0,3 %
r3             96,8 %     7 → 7     1,0 %
r4             97,7 %     2 → 2     0,4 %
r5             96,9 %     7 → 4     0,1 %
r6             95,9 %    14 → 13    0,3 %
mediana        97,1 %
```

**Y la soldadura se arregló sola.** Es lo que más dice de todo esto: la topología pasa
de 14 → 1 a **14 → 13**, y no la arreglé buscándola. Salió de dejar que el ajuste quitara
las bandas inventadas y añadiera las que el trazado no vio. Llevaba tres vueltas
persiguiendo esa soldadura causa por causa; lo que la deshizo fue cambiar de método,
no encontrar la causa.

Dos cosas fueron las que separaron el 96 % del 97,5 %:

- **Forzar la inserción de vértices.** El eje simplificado no puede seguir el temblor
  del original: entre dos vértices va recto y la obra no. Partiendo los tramos (196 →
  373 vértices) el descenso tiene por dónde doblar. Lo tenía condicionado a que no
  empeorase — y partir un tramo empeora unas centésimas ANTES de que el descenso lo
  recupere, así que el paso no se activaba nunca.
- **Anchura vértice a vértice, acotada a ±8 %.** Sin cota vuelve el defecto que el autor
  señaló —cabo en punta, codo estrangulado— porque el ajuste, si le dejas, adelgaza
  donde le conviene.

**Y el suelo real es 0,1–1,0 %**, medido comparando cada original contra sí mismo con el
umbral movido un 4 %. O sea que el 98 % que pide el autor es alcanzable y lo que queda
por cerrar es error de verdad, no grano de papel.

### Resuelto: eran dos cosas, y ninguna es error de dibujo

El 97,1 % del ajuste y el 94 % que salía al pasar por `componer` se separaban por dos
causas, las dos medidas y ninguna de forma:

**1. No era la misma medida (≈1,5 puntos).** La primera compara en sitio; la segunda
recortaba, re-umbralizaba, filtraba por material, reescalaba y re-registraba, y cada
paso pierde algo. Midiendo las dos **igual** —en sitio, al mismo tamaño de píxel— el
renderizador de la casa da **95,5 %** de mediana, no 94 %.

**2. Lo que queda entre los dos rasterizadores es UN PÍXEL DE BORDE (≈1,6 puntos).** Y
esto se comprueba, no se supone: de los píxeles en que discrepan, el **97–99 % está a
un píxel o menos del borde**, y el percentil 95 de esa distancia es **1,0 px**. O sea que
las dos dibujan **la misma figura** y difieren en el convenio del filo — el canvas
rellena con antialias y PIL no.

Así que el ajuste es válido: está afinando la técnica de la casa y no una aproximación
mía. Y el reparto del 3 % que falta para el 98 % queda desglosado: **~1 punto de suelo
de binarizado, ~1,6 de convenio de rasterizado, y el resto —menos de un punto— error de
dibujo de verdad.**

Dicho de otro modo: contra un original impreso, con filo de tinta sobre papel, un
modelo de banda poligonal está **a un píxel** de su techo. El 98 % es alcanzable pero
cae dentro del margen del convenio, no del dibujo.



### Las paralelas, las uniones y el margen: pesar el canal en el objetivo

El área es ciega al canal —una incisión de un pelo son cuatro píxeles de fondo— así que
cerrarla no cuesta casi nada y el ajuste la cerraba sin enterarse. Se arregla **en el
objetivo, no en el dibujo**: los píxeles que en el original son fondo ESTRECHO —el suelo
entre dos bandas, y sólo ése— pesan ocho veces más.

```
ref   acierto  comp o→r   canal o→r    constancia o→r
r1     97,1 %    8 → 8    0,30 → 0,30    0,77 → 0,74
r2     97,1 %   11 → 12   0,26 → 0,26    0,72 → 0,69
r3     95,8 %    7 → 7    0,62 → 0,66    0,32 → 0,31
r4     97,4 %    2 → 1    0,11 → 0,45    0,55 → 0,17
r5     95,9 %    7 → 3    0,06 → 0,17    0,57 → 0,29
r6     94,3 %   14 → 14   0,23 → 0,31    0,56 → 0,19
```

**En tres de las seis el canal sale exacto**, y en la cuadrada —que llegó a estar en
14 → 1— la topología queda **14 → 14**. El área baja 1,3 puntos al conseguirlo: el precio
que el evaluador había predicho, cobrado y verificado.

Un error propio por el camino, y de los instructivos: al ensanchar el peso hasta el filo
de las dos bandas —para que abrir de más costara igual que cerrar— dilataba
**proporcionalmente a la anchura**, y con bandas de 78 px eso son 27 px de dilatación.
Eso no marca el filo del canal: **inunda media obra y diluye el peso hasta dejarlo en
nada**. El canal empeoró (0,11 → 0,54) mientras el área subía. Va en píxeles absolutos y
pequeño, que es lo que la cosa es: un hilo y sus dos bordes.

### Y las dos que resisten: la incisión se cierra AL EXTRAER, no al ajustar

En la litografía y en el cartel el ajuste no puede defender el canal **porque cuando
llega ya no existe**: la litografía tiene 7 componentes y el trazado inicial da **1**,
antes de ajustar nada. Ningún peso en el objetivo arregla eso — no hay nada que pesar.

Descartadas, cada una con su medida:

- **El umbral de tapar agujeros** (`remove_small_holes` a `W²`, que con W=68 son 4.600 px
  y sí tapaba incisiones). Corregido a un valor absoluto pequeño; los recuentos no
  cambian.
- **La anchura inflada por los cruces** — leerla sólo fuera de ellos no mueve el
  recuento.
- **La resolución** — a 1.786 px en vez de 1.200 sale lo mismo (7 → 1).

Lo que queda medido y es el dato duro: en el cartel **la incisión mide 4 px sobre una
banda de 68**, o sea 0,06 anchuras. Reproducirla exige acertar el eje Y la anchura de
las dos bandas vecinas con menos de dos píxeles de error a la vez. Ahí es donde está el
techo hoy, y no en el objetivo.

### Aplicar la regla de la casa a la lectura: probado, y no sirve — que es el dato

Si la incisión se cierra al extraer, lo evidente es extraer con la regla puesta:
`respetaCanal()` en `encaje.py` recorta la anchura de dos ejes que **se acompañan**
hasta que el blanco entre ellos vuelva a medir el pelo, saltándose los pares cuyas
tangentes difieren más de 32° porque eso es un **cruce** y ahí la fusión es lo buscado.
Es la misma distinción de ángulo que usa el algoritmo para generar.

No abre ni una incisión:

```
trazado inicial, recorte GLOBAL          orig   sin    con
  ref04, la litografía                     2     1       2   (92,1 % → 72,0 %)
  ref05                                    7     1       1   (85,5 % → 77,4 %)
  ref06, la cuadrada                      14     3       3   (82,4 % =)
  ref01                                    8     7       7   (91,3 % =)

recorte POR VÉRTICE, g = 0,06 W / 0,12 W
  ref04  1 comp (88,4 % / 87,7 %)   ref05  1 comp (84,6 % / 84,4 %)
```

El recorte global además repite el error de la «anchura declarada» —un solo encuentro
apretado adelgaza media banda y hunde el acierto veinte puntos—; por vértice cuesta
cuatro y tampoco abre nada.

**Y que no sirva es lo informativo.** Si estrechar las bandas no abre el canal, es que
**los ejes ya pasan por donde va la incisión**: el fallo no es de anchura sino de
recorrido. `bandas()` cruza el pelo en un nudo y vuelve por el otro lado — que es
exactamente la figura que el análisis nombró hace tres vueltas y dejó sin implementar,
**«el pelo empieza y acaba dentro del negro»**: donde la incisión muere dentro de la
tinta sus dos costados se encuentran, el esqueleto hace una **Y**, y atravesarla de
largo produce un eje en horquilla que rellena la ranura.

La función se queda escrita y sin usar, con la medida en su docstring, porque
descartarla es lo que localiza el sitio. Lo siguiente no es pesar mejor: es **no
atravesar esa Y**.

### La soldadura, resuelta: la anchura era un número y tenía que ser un perfil

La horquilla era mentira. Medido sobre los píxeles de canal que la réplica cierra:
**el 0,0 % tiene un eje encima**. Lo que hay en el 80–94 % de ellos es que la banda
está dibujada más ancha que la tinta que hay ahí de verdad — el cartel pone 33 px
donde el original mide 14, la cuadrada 15 donde mide 5.

La causa es de un sitio concreto: a cada banda se le daba **un solo número** de
anchura, su moda. Donde el original adelgaza, la réplica no adelgazaba, y se comía la
incisión de al lado. Ahora cada vértice lleva la distancia medial de su sitio,
**capada por la moda** — la regla de la gubia de la casa, la que sólo resta, que de
paso devuelve los cruces a su anchura.

Y se lee **cruda**, sin suavizar, que salió al revés de lo que razoné. Había puesto un
máximo corrido de 0,35 W «para deshacer el hundimiento de la esquina», acordándome de
que medir la anchura en los vértices la sacaba fina. Pero aquel error era otro: era
sacar *un* número para toda la banda a base de muestras de esquina. Aquí el máximo
corrido lo único que hacía era **rellenar los estrechamientos con la anchura de al
lado**, o sea la avería que veníamos persiguiendo.

Y una segunda corrección del mismo sitio: el largo mínimo se medía **antes** de alargar
los cabos, así que descartaba trazos que dibujados miden anchura y media. En la
cuadrada eran siete bandas de veintinueve, y devolverlas vale 6,5 puntos. La
alternativa —bajar el umbral— volvía a pedir el extremo de la rejilla: a 0,0 seguía
subiendo, que es la trampa de siempre.

Resultado, ya con el ajuste completo:

| | antes | ahora | comp | canal o→r | constancia o→r |
|---|---|---|---|---|---|
| r1 | 97,1 % | 97,9 % | 8 → 8 | 0,30 → 0,30 | 0,77 → **0,77** |
| r2 | 97,1 % | 97,6 % | 11 → **11** | 0,26 → 0,26 | 0,72 → 0,70 |
| r3 | 95,8 % | 97,2 % | 7 → 7 | 0,62 → 0,63 | 0,32 → 0,31 |
| r4 | 97,4 % | **98,3 %** | 2 → 1 | 0,11 → 0,29 | 0,55 → 0,15 |
| r5 | 95,9 % | 95,3 % | 7 → 3 | 0,06 → 0,24 | 0,57 → 0,21 |
| r6 | 94,3 % | 96,9 % | 14 → **14** | 0,23 → 0,25 | 0,56 → **0,49** |

Mediana 96,5 % → **97,4 %**. Sin canje: suben a la vez el acierto, el número de
incisiones, la anchura del canal y su constancia.

### El 97,4 % era mentira: me estaba midiendo con mi propia regla

El autor no se lo tragó — *estoy seguro de que no estás al 98 %* — y tenía razón. El
número que venía dando salía de `pinta()`, el rasterizador de numpy que existe para
poder iterar. **La comprobación que cuenta es pasar la receta por `componer()` en el
navegador**, y esa no la había vuelto a hacer desde que se tocó `banda()`.

Hecha: mediana **95,9 %**, no 97,4 %. Punto por punto: 96,0 / 95,2 / 96,2 / 97,5 /
94,7 / 95,7.

Y las dos construcciones **sí son la misma forma**: el 97–100 % de la discrepancia
entre los dos rasterizadores está a un píxel del filo, p95 = 1,0 px. Lo que pasa es que
el canvas **antialiasa** y `pinta()` no, así que el canvas sale medio píxel más fino en
todo el contorno. Y como el ajuste optimiza contra `pinta()`, heredaba su convenio:
**un ajuste siempre se parece más a su propio patrón de medida**.

No se arregla desplazando el filo —corregirlo en +0,2/+0,4 px sólo devuelve 0,3 puntos,
95,9 → 96,2— así que se arregla el patrón: `pinta()` dibuja a 3× y baja con umbral de
media cobertura. Con eso los dos coinciden al 98,8–99,5 % (antes 96,7–98,8) y numpy
predice el canvas con medio punto de error. Reajustando la anchura contra ese patrón,
por `componer()`:

| | acierto | ≤1 px del filo | sin esa franja |
|---|---|---|---|
| r1 | 97,4 % | 97 % | **100,0 %** |
| r2 | 96,5 % | 90 % | 99,6 % |
| r3 | 97,1 % | 92 % | 99,8 % |
| r4 | **98,0 %** | 87 % | 99,8 % |
| r5 | 95,1 % | 46 % | 97,3 % |
| r6 | 96,6 % | 88 % | 99,6 % |

**Mediana 96,8 %.** Una llega al 98 % pedido y las demás no. El residuo sigue siendo
una piel de un píxel —87–97 % de la discrepancia en cinco de las seis— así que lo que
falta no es composición sino filo, y el suelo del método (el original contra sí mismo
con el umbral movido) está en 0,1–1,0 %: o sea que el 98 % es alcanzable en principio y
hay que ganarlo ahí, con pasos de anchura y posición más finos que los 0,25 px de este
pulido.

### Los rasgos, extraídos de las seis, y el marcador contra la familia

El mismo trazador por los dos lados, todo en unidades de la obra. No se mide lo que ya
se sabe que el motor tiene: se buscan los que le faltan.

Los números de abajo son los de **trazos enteros**. La tabla anterior se midió con el
trazador que partía un trazo en cuatro, y eso no movía un decimal: movía la mitad de la
tabla. Todo lo que se calcula *por trazo* —largo, giros, cierre, cuerda— salía
sistemáticamente corto, y en el caso del cierre salía **al revés**: partir un trazo le
destruye el giro neto. Un instrumento mal calibrado no da ruido, da un objetivo falso.

| | r1 | r2 | r3 | r4 | r5 | r6 | refs | familia |
|---|---|---|---|---|---|---|---|---|
| anchura / lado | 0,03 | 0,04 | 0,05 | 0,05 | 0,09 | 0,09 | 0,05 | 0,04 |
| **largo del trazo (lados)** | 0,74 | 0,54 | 0,85 | 1,46 | 1,04 | 0,61 | **0,79** | 0,43 |
| **el más largo (p90)** | 1,13 | 1,04 | 1,16 | 2,52 | 1,17 | 1,09 | **1,14** | 0,81 |
| vibración de grosor (cv) | 0,08 | 0,20 | 0,12 | 0,26 | 0,34 | 0,28 | 0,23 | 0,26 |
| quiebros por anchura | 0,31 | 0,34 | 0,26 | 0,28 | 0,43 | 0,39 | 0,32 | 0,21 |
| ángulo de quiebro | 39 | 45 | 49 | 46 | 48 | 78 | 47 | 56 |
| quiebros a escuadra | 0,08 | 0,19 | 0,07 | 0,15 | 0,14 | 0,49 | 0,14 | 0,25 |
| cierre del circuito (p90) | 0,72 | 0,23 | 0,63 | 0,59 | 0,41 | 0,40 | 0,50 | 0,46 |
| cuerda / largo | 0,60 | 0,80 | 0,68 | 0,23 | 0,90 | 0,72 | 0,70 | 0,74 |
| longitud en 4 rumbos | 0,46 | 0,55 | 0,67 | 0,64 | 0,70 | 0,82 | 0,66 | 0,59 |
| longitud en los ejes | 0,21 | 0,39 | 0,48 | 0,57 | 0,43 | 0,61 | 0,45 | 0,22 |
| canal (anchuras) | 0,30 | 0,26 | 0,62 | 0,11 | 0,06 | 0,23 | **0,24** | 0,49 |
| constancia del canal | 0,77 | 0,72 | 0,32 | 0,55 | 0,57 | 0,56 | **0,56** | 0,26 |
| cuánto se acompañan | 0,46 | 0,57 | 0,48 | 0,46 | 0,87 | 1,06 | 0,53 | 0,43 |
| **línea total (lados)** | 6,47 | 6,43 | 5,74 | 6,94 | 6,23 | 7,67 | **6,45** | 4,83 |
| piezas | 8 | 11 | 7 | 2 | 7 | 14 | 7,5 | 11 |
| suelo encerrado | 0 | 0 | 0 | 5 | 2 | 0 | 0 | 0 |
| margen al borde | 0,01 | 0,02 | 0,02 | 0,00 | 0,01 | 0,03 | 0,02 | 0,00 |
| **tinta** | 0,17 | 0,20 | 0,25 | 0,25 | 0,32 | 0,51 | **0,25** | 0,17 |

Y lo que la tabla nueva dice, que no es lo que decía la vieja:

- **El largo es el rasgo que falla, y falla el doble de lo que parecía.** 0,43 contra
  0,79 —y el más largo 0,81 contra 1,14—. Con la medida vieja el hueco era 0,21 contra
  0,30; ahora se ve entero. Es *el* problema abierto de la familia.
- **El cierre NO fallaba.** 0,46 contra 0,50, y con la misma dispersión (p10 0,25 / p90
  0,74 contra 0,23 / 0,72). El 0,19 de la tabla vieja era el trazador partiendo trazos.
- **La vibración de grosor ya está** (0,26 contra 0,23): la deriva lenta la arregló.
- Lo que sigue mal y ya se sabía: **el canal sale del doble de ancho y la mitad de
  constante** (0,49/0,26 contra 0,24/0,56), y **la tinta es dos tercios** de la que hay
  que poner.

Cuatro rasgos que el motor no tenía y ahora sí:

- **Los rumbos.** Entre el 48 % y el 81 % de la longitud cae en sólo 4 de 18 casillas de
  dirección. La obra tiene un **alfabeto corto de direcciones** y un trazo no gira lo
  que le apetece: vuelve a uno de los pocos rumbos que la obra tiene. Es lo que hace
  que un Chillida se lea *construido* y no garabateado. El motor sólo lo hacía en las
  obras `orto`, que son el 30 %; ahora lo hace siempre, y el número sale clavado a la
  primera (0,60 contra 0,61).
- **El ángulo de quiebro es de 34 a 47 grados, y sólo del 4 % al 35 % son a escuadra.**
  La escuadra es un TIPO —la cuadrada pequeña, con el 35 %— y no la norma. El motor
  tenía el 18 %, o sea el doble de la mediana.
- **La anchura llega de 0,032 a 0,091 del lado**, casi el triple entre la más fina y la
  más gorda. El motor iba de 0,048 a 0,086: no sabía dibujar las dos finas.
- **El margen es casi cero**: la tinta llega al filo del cuadro (0,00–0,03 del lado). El
  motor dejaba 0,055, más del doble de aire.

Y uno que se resistía, con su medida: **la anchura de un trazo varía un 15 % (cv)** y el
motor daba 0,05. No se arregla subiendo el temblor — `anchoEn` promedia dos senos, así
que la variación efectiva es la cuarta parte de lo pedido, y triplicando la amplitud el
coeficiente pasaba de 0,05 a 0,07 mientras la banda se deshilachaba. **La variación del
original no es de alta frecuencia**: el trazo tiene partes gordas y partes finas, una o
dos ondas en todo el recorrido. Añadida esa deriva sube a 0,09.

*(Con trazos enteros el objetivo era 0,23 y la deriva lo deja en 0,26: resuelto. La
medida vieja estaba corta por los dos lados —el objetivo y el resultado— porque un trozo
de trazo no tiene la variación de un trazo.)*

### El encargo, dicho por el autor, y lo que le falta al motor para cumplirlo

*«Producir en serie lo irrepetible.»* Y una aclaración que reencuadra las seis
referencias: **nunca fueron el objetivo**. Eran un banco de pruebas para dar con las
funciones — el algoritmo tiene que dar obras *como* esas, no esas. Cada una podría ser
una tirada suya, ninguna tiene que salir.

El orden de construcción, en sus palabras:

1. **Primero un trazo central**, un circuito. Un trazo es una línea de puntos unidos
   por rectas; eso es lo único que hay de partida.
2. A ese circuito se le dan las **variables: anchura —con una vibración, incluso de
   grosor— y longitud**, que ya está implícita en el trazo dibujado.
3. **Sobre él sale el número de trazos y la gravedad**, y se aplican. En r1–r4 los
   trazos tienden al centro.
4. **Márgenes constantes entre los trazos paralelizados.** Importantísimo.
5. **Cada punto del trazo tendrá un valor** que dice si tiende a solaparse. Si la
   paralelización es lo bastante fuerte, se da el solape; si no, el trazo **tiende a
   paralelizarse o a irse a otro lado**.
6. **La longitud manda**: en r6 los trazos son mucho más cortos que en r4.
7. El trazo es **casi cuadrado** —un rotulador de punta cuadrada con algo de
   organismo— y **también en el remate**: los que acaban en arista o en redondo no
   valen.
8. **Las juntas se rellenan**, porque el atributo principal es el halo: el margen entre
   trazos solapados.
9. **Todo son trazos, y un trazo tiene continuidad y longitud.** Los micro-trazos no.

De eso, lo que ya cumple el motor: la anchura con gubia, el margen fabricado por el
halo, las juntas rellenas (`holguras`), el remate a escuadra, la gravedad al núcleo, y
—desde esta vuelta— la incisión corriendo con el trazo.

**Lo que no cumple es el punto 9, y ahora se sabe por qué.** Medido: la línea total
sobre la hoja no depende de lo que se pida. Pidiendo protagonistas de 2,05 · 2,6 · 3,2 y
4,0 lados, sale 4,55 · 4,46 · 4,47 · 4,61. Plana. La escalera no es la que manda.

Lo que manda es que **un trazo que roza a otro sin poder cruzarlo se TRUNCA**:
`recortar()` devuelve el trozo más largo que cabe, y el resto se tira. Por eso todo sale
corto por mucho que se pida largo. Y el arreglo está en el punto 5 del encargo: cuando
el solape no sale, el trazo **no debe truncarse — debe desviarse**, paralelizarse o
irse. Truncar es la respuesta equivocada a un estorbo, y es la causa de que la hoja se
lea a base de palos en vez de a base de cintas.

### r5, y por qué es la última: su pelo es de 4 px y mi temblor de 0,97

El 100 % de la tinta que sobra, en las seis, es **canal del original que la réplica
tapa**. Ni un píxel de exceso es otra cosa. Y sin embargo:

- estrechar la banda que lo tapa **nunca** mejora — ni en una de las seis, ni con ningún
  paso, ni con el canal pesado a 8, 25 o 60. O sea que la banda **no está gorda**;
- **cortar** la incisión sí quita el exceso (0,8 % → 0,3 % de tinta) pero cuesta más en
  tinta que falta, y al estrechar el corte el resultado converge otra vez a no cortar.

Las dos cosas juntas dicen lo mismo: **el exceso y la falta son los mismos píxeles
vistos por los dos lados.** No es que sobre tinta en un sitio y falte en otro: es un
filo desplazado una fracción de píxel, y moverlo cambia de qué lado se cuenta.

Y de ahí sale por fin lo que separa a r5:

| | W (px) | canal (px) | canal/W | temblor del filo | temblor/canal |
|---|---|---|---|---|---|
| r1 | 24 | 7,2 | 0,30 | 0,26 px | 0,04 |
| r2 | 24 | 6,3 | 0,26 | 0,34 px | 0,05 |
| r3 | 30 | 18,7 | 0,62 | 0,41 px | 0,02 |
| r4 | 40 | 4,5 | 0,11 | 0,40 px | 0,09 |
| **r5** | **68** | **4,0** | **0,06** | **0,97 px** | **0,24** |
| r6 | 32 | 7,2 | 0,23 | 0,39 px | 0,05 |

**El canal es casi constante en píxeles —4 a 7 en cinco de las seis— mientras la banda
va de 24 a 68.** O sea que la incisión no es una fracción de la banda: es una anchura
física, la del gubia. Y el temblor del filo sí escala con la banda (0,013 W). En r5 la
banda es la más ancha, así que el temblor es el mayor (0,97 px), y el canal es el más
estrecho (4 px): el temblor vale el 24 % del canal, de tres a doce veces más que en
ninguna otra. Por eso se le cierran los pelos, y por eso no se arregla con nada de lo
anterior.

**La consecuencia para la técnica es directa y ya está implementada:** un canal dejado
como *hueco entre dos filos* hereda el temblor de los dos, así que no se puede sostener
por debajo de un cierto ancho. Un canal **cortado** —la incisión, sustractiva, con su
propia anchura— no hereda ninguno. Es exactamente lo que el halo hace en `render`, y se
añadió hoy por otro motivo; la réplica lo justifica por su cuenta.

Y llevarlo a la réplica **no se puede a esta resolución**, que también es un resultado.
`componer` acepta `receta.cortes` y se afinó la lectura de las incisiones en tres sitios
—comprobar que hay tinta a los dos lados por la normal del propio canal (con el
gradiente de la distancia no vale: en la cresta es cero, y el filtro rechazaba las 23 de
23), simplificar diez veces más fino porque una incisión no es un trazo y no tiene
cadencia que respetar, y darle a cada vértice la anchura **mínima** de su tramo y no la
del vértice—. Con eso el exceso baja de verdad: en el cartel de 1,2 % a 0,6 %.

Pero la tinta que falta sube más, y se midió por qué: **el corte pisa tinta del original
en el 7–12 % de su propia área**, que es exactamente la falta que añade. No es un fallo
de la lectura: un corte tan ancho como el canal apoya su filo antialiaseado sobre los
píxeles de tinta de al lado, y el canal mide 4–7 píxeles. Estrechándolo deja de morder y
deja de quitar exceso a la vez — el barrido converge a no cortar.

O sea: **a 1200 px la incisión no se puede reproducir como marca propia, porque su
anchura es del orden del error de rasterizado.** No es que la técnica no la tenga: es que
el patrón de medida no la resuelve. La predicción —que a doble resolución el corte sí
pague— queda sin comprobar: `recortar` usa un margen de 12 px absolutos, así que el
recorte a 2400 no es la misma región física y la receta no encaja. Arreglarlo es
alinear el recorte, no cambiar nada de la técnica.

### Dónde está el suelo, por fin con una cifra: el filo se desvía 0,013 anchuras

Siete hipótesis seguidas sobre el residuo, todas medidas y todas muertas — y las cinco
últimas **añadían tinta** en algún sitio, lo cual ya era el aviso. Por orden:

1. el relleno de codo (barrido de bisel puro a inglete entero: el bisel gana o empata
   en cuatro de las seis);
2. ensanchar la anchura en el vértice del codo (92,1 % → 92,3 %, y cuesta incisiones);
3. llevar el vértice del codo al cruce de las dos rectas, porque el eje medial
   redondea la esquina (91,0–92,1 %: peor o igual);
4. alargar más el cabo (tope 1,4 → 2,0 → 2,8: peor);
5. parar el cabo mirando los dos costados y no sólo el eje (peor);
6. rematar el cabo en oblicuo en vez de a escuadra (peor);
7. un desplazamiento global del filo, medido ya en el canvas (+0,08 px: igual).

Lo que la medida dice cuando se le pregunta bien: **la mediana del desvío entre el filo
de la réplica y el del original es 0,00 px en las seis**, sin sesgo y sin depender de la
orientación del borde (0°, 45° y 90° dan lo mismo). Entre el 92 % y el 99 % del contorno
está a un píxel o menos.

Y el desvío medio, escrito en anchuras de banda:

| | acierto | W (px) | desvío del filo | en anchuras |
|---|---|---|---|---|
| r1 | 97,9 % | 24 | 0,26 px | 0,011 |
| r2 | 97,0 % | 24 | 0,34 px | 0,014 |
| r3 | 97,4 % | 30 | 0,41 px | 0,014 |
| r4 | 98,2 % | 40 | 0,40 px | 0,010 |
| r5 | 96,8 % | 68 | 0,97 px | 0,014 |
| r6 | 97,1 % | 32 | 0,39 px | 0,012 |

**0,010 a 0,014 en las seis, con bandas de 24 a 68 píxeles.** Constante en anchuras y no
en píxeles: no es la rejilla, es la técnica — el temblor de una poligonal con un vértice
cada 0,85 anchuras contra un filo dibujado a mano. Bajarlo pide más vértices, y eso ya
está medido: hunde la cadencia del tramo de 0,88 a 0,36 anchuras, o sea calcar.

De ahí sale algo que conviene tener claro antes de perseguir un número: **con el desvío
fijo, el acierto lo decide cuánto perímetro tiene cada obra por unidad de tinta.** r1
tiene el doble de perímetro relativo que r4 y por eso saca 97,9 % en vez de 98,2 %
haciendo exactamente lo mismo de bien. Pedir «98 % en las seis» es pedir que las seis
tengan la misma filigrana.

### Un agujero cerrado que no es una incisión no parte un trazo

Lo que quedaba mal en el cartel se veía de un vistazo en la hoja de comparación: **un
bloque rojo entero en la barra de abajo**, casi cuatro de los cinco puntos que le
faltaban. La firma en blanco casi corta la barra en dos, el esqueleto se rompe ahí, los
trozos caen por cortos y la banda sale con un muñón.

Pero taparlos todos no vale: en la litografía los agujeros cerrados **sí** son
incisiones —de las que mueren dentro de la tinta por los dos lados— y taparlas las
borra (medido: 94,2 % → 93,5 %).

La diferencia se ve midiéndolos, y es la regla de la casa: **una incisión mide `g`**.

| | ancho de cada agujero, en canales |
|---|---|
| ref04, la litografía | 0,9 · 1,0 · 0,6 · 0,6 · 0,9 |
| ref05, el cartel | **1,8 · 3,0** |

Un hueco de verdad entre los dos grupos, así que el umbral —canal y medio— cae en el
vacío y no en una nube de puntos. Se tapan sólo los anchos, y para las dos cosas: el
esqueleto (para que no trocee) y la anchura (para que no pellizque). Los estrechos
siguen mandando en el filo.

Medido sobre el trazado inicial: el cartel pasa de **89,1 % a 92,5 %** y la litografía
**no pierde nada**.

### Cinco de las seis están en el suelo del método, y se puede decir con un número

Quitando una franja de píxel y medio a cada lado del filo, el acierto es **100,0 %** en
r1 y 99,4–99,8 % en r2, r3, r4 y r6. El 97 % de la discrepancia de r1 cae a un píxel del
borde. O sea que en cinco de las seis **no queda dibujo mal**: queda el convenio del
filo — mi banda tiene arista poligonal y el original tiene tinta sobre papel.

La única con error de verdad es **r5**: sólo el 45 % de su discrepancia está a un píxel
del filo, el p95 se va a 10,8 px, y quitando la franja se queda en 97,5 %.

Dos maneras de comprar ese 2 % restante, las dos medidas y las dos descartadas:

- **Leer a más resolución.** A 1.800 px el acierto sube entre 0,1 y 4,8 puntos… pero es
  aritmética, no dibujo: el residuo es una piel de un píxel, así que al escalar por *k*
  el error cae como 1/*k* solo. Predicho para r1: 92,2 % → 94,8 %; medido 93,4 %, o sea
  que en términos reales **empeora**. Sólo r5 gana algo de verdad (+0,6). El hallazgo de
  la vuelta anterior —«la resolución no cambia nada»— sigue en pie, y ahora con la
  cuenta al lado.
- **Simplificar menos el eje.** Bajar DP de 0,05 a 0,01 da entre 0,1 y 0,2 puntos en
  cinco de las seis. Sólo r5 gana un punto entero, y a cambio la cadencia del tramo
  cae de 0,88 a 0,36 anchuras contra 0,74–0,91 del original: eso ya no es trazar.

### La medida vuelve a la familia: el margen sale del doble de ancho y la mitad de constante

El instrumento que se construyó para las réplicas se pasó por sesenta obras generadas,
la misma medida en los dos lados:

| | referencias | familia (60 obras) |
|---|---|---|
| canal (en anchuras) | 0,24 | **0,46** |
| constancia | 0,56 | **0,26** |

Es la queja del autor con número: *los márgenes entre trazos paralelizados no son
constantes*. Y no es que esté mal declarado — la obra elige **un** canal
(`sep = D·[1,00–1,20]`, `g = W·[0,08–0,16]`), o sea de 0,08 a 0,39 anchuras, justo el
rango de las referencias. Lo que sale no es lo que se pide.

Los dos primeros sospechosos **no lo explican**: apagando la gubia la constancia va de
0,25 a 0,27, apagando la vibración a 0,35, y apagando las dos vuelve a 0,26 — con 40
obras por caso esas diferencias no se sostienen. Queda abierto y con instrumento.

### El solape es binario, y el número estaba escrito del revés

El autor lo dijo así: *el solape sólo tiene que ser como un quiebro completo, o sea que
lo pase por encima siempre; si no, se paralelizarán*. O los trazos se apartan y se
acompañan, o uno pasa por encima del otro entero. Lo de en medio —el roce, dos bandas
que se muerden un poco— no se lee como decisión sino como una paralelización fallida.

Y el fallo estaba en el código, literal: **`distTrazos` devuelve cero cuando dos ejes
se cruzan de verdad**, así que el suelo que yo había puesto —«que no se acerquen más de
0,55 W»— rechazaba *todos* los cruces y dejaba pasar sólo los roces. Exactamente al
revés de lo que hacía falta.

Ahora se mide cuánto se meten, en anchuras (0 rozarse, 1 coincidir): por debajo de 0,35
se rechaza, y por encima tiene que ser un **cruce entero**, que son tres condiciones
diciendo lo mismo — los ejes se cortan de verdad, el ángulo no es rasante, y ningún
cabo (ni el mío ni el suyo) muere enterrado dentro del otro trazo.

Medido con `pelo.js`: el canal visible mínimo pasa de **0,286 g a 0,892 g**, y de 14
obras por debajo de g a 6 — las seis por medio píxel de rejilla. Y la cuña que se
saltaba el canal era un roce: se fue con ellos, sin tocarla.

### La valoración contra las seis, con el mismo trazador por los dos lados

| | referencias | familia |
|---|---|---|
| bandas | 19 | 18 |
| W / lado | 0,05 | 0,05 |
| acompañamiento | 0,50 | 0,55 |
| **línea total (lados)** | **6,9** | 4,1 → 5,2 |
| **tinta** | **0,25** | 0,16 → 0,17 |

Lo que *no* falla, y yo habría jurado que sí: **el acompañamiento**. Mirando la hoja
diría que mis trazos van cada uno a lo suyo, y la medida dice 0,55 contra 0,50. El
número de trazos también está clavado, y la anchura de banda también.

Lo que falla es **densidad**: hay un tercio menos de línea sobre la hoja, y por eso se
lee vacía al lado de un Chillida. La escalera se subió a `PROTA [1,70 2,80]` y
`CAIDA [0,80 0,92]` —y el objetivo son las referencias, no un gusto— pero **satura**:
subiendo `PROTA` a [2,0 3,2] la línea *baja* a 5,41. O sea que el techo ya no está en lo
que se pide sino en lo que la composición admite, y ahí es donde sigue el trabajo.

Dos hipótesis mías, muertas por medida en esta vuelta:

- **Que `recortar` se comiera los trazos.** El 64 % de los cabos muere contra otro
  trazo, y parecía la explicación. Pero `caboCabo` y `caboCuerpo` son relaciones
  *declaradas*: ese test no distingue recorte de intención. Y al cambiar la búsqueda
  binaria por un barrido de fuera hacia dentro, el número se movió de 63,9 % a 65,4 %:
  nada. (El cambio se queda porque el predicado de verdad **no es monótono** con el
  solape binario —a medio cruzar no cabe y cruzado entero sí— y una binaria supone que
  lo es. Pero no compró línea, y eso hay que decirlo.)
- **Que fuera culpa del halo.** Sin halo la línea es 3,79 y con halo 3,72, con los
  mismos quiebros. El trazo ya salía corto antes.

### Y entonces se rompió. Dos cosas, y las dos mías

El autor lo vio de un vistazo: *se ha jodido; ni se aproximan a lo de antes, que
estaban cerca*. Tenía razón las dos veces.

**La primera: la incisión no va a lo largo del trazo, va en el cruce.** Cortando el
halo por todo el contorno se destroza justo lo que funcionaba. Dos trazos que se
acompañan están a `sep = D·[1,00–1,20]`, o sea que su canal **ya** mide g o más; el
segundo, al pintarse, le comía otro g al primero — el canal se duplicaba y la banda de
abajo salía adelgazada. Yo leía el canal ancho como «faltan contactos» y era esto.

Y la regla del solape ya cubre lo demás: o están a D o más —y el canal existe solo— o
se cruzan enteros, y ahí sí hace falta el corte. Así que la incisión se recorta a un
disco alrededor de cada cruce. De propina sale la figura que las referencias tienen y
que este README llevaba nombrada sin implementar: **el pelo empieza y acaba dentro del
negro**.

Eso destapó un agujero en mi propia regla: dos trazos que se cruzan **en un sitio**
quedaban autorizados a rozarse en cualquier otro, porque el mínimo global es cero por
el cruce y la comprobación pasaba entera. Ahí el corte no llega. Ahora cada
acercamiento tiene que estar en **su** cruce. Y el radio del disco es el mismo número
en el dibujo y en la regla —2,2 anchuras— porque si se separan, o la regla deja pasar
tinta que el corte no abre, o el corte muerde donde no hacía falta. 2,2 no es un ajuste:
con el ángulo mínimo de cruce el solape de dos bandas llega a 0,81 anchuras del corte,
y a 3,0 la medida ya no mejora.

**La segunda: la línea no se compra aplanando la escalera.** Persiguiendo los 6,9 lados
subí `CAIDA` a [0,80 0,92]. La línea subió, sí — y la hoja se rompió: con esa caída
todos los trazos miden casi lo mismo, no hay protagonista, y sin protagonista la obra
es confeti. Comprar el número aplanando la jerarquía es pagar con lo único que hacía
que la composición se leyera.

Se compra por `PROTA`, que alarga al que manda sin tocar la forma de la escalera:
[2,05 3,20] con `CAIDA` [0,62 0,82] da **la misma línea que la escalera plana** —4,1
lados— con la jerarquía intacta.

La lección, que es la de siempre y esta vez la pagué en la imagen y no en la medida:
**un número medido de las referencias es un objetivo, no una instrucción.** 6,9 lados
de línea es cierto; «sube CAIDA hasta que salgan» no se sigue de ahí.

### Y una regla que las referencias cumplen y la familia no: el suelo no se encierra

Las seis tienen **cero ojos** — cero suelo encerrado por la tinta (la enmarcada tiene
tres, y suman el 1 % de su tinta). El blanco siempre drena hacia fuera. Es coherente
con lo que la incisión es: un corte por donde se ve el suelo, no un ojal.

La familia llega a **9 ojos** en su p90. Es la diferencia estructural más limpia que ha
salido en toda la comparación, va en la dirección contraria a la que yo buscaba, y es
justo el rasgo que este README lleva desde el principio anotado como *medido pero sin
control que dispare*. Ahora tiene contra qué compararse.

### El circuito son ocho trazos, no dieciséis: contar como cuenta el autor

El autor lo dijo dos veces y a la segunda puso los números: *«te digo los trazos que veo
yo. r1‑8, r2‑10 (uno de ellos solapado, que parecen 11), r3‑7, r4‑5, r5‑6, r6‑14»*. Son
**50**. El trazador iba por **65**, así que la columna del circuito —lo único que el
algoritmo tiene que inventar— se leía un 30 % más complicada de lo que es. Eso no es un
detalle de instrumento: si el circuito se lee partido, el motor aprende a partir.

Calibrando contra esos números salen dos cosas, y ninguna es un ajuste fino:

- **La distancia entre cabos no gobierna nada.** Limitar la unión a 20 anchuras da
  exactamente el mismo resultado que no limitarla. Quien decide es la prueba de tinta:
  dos cabos solo se juntan si la recta entre ellos es toda tinta, y eso ya acota la
  separación sola —lo que hay entre dos cabos del mismo trazo es la masa por debajo de
  la cual pasa—. Un umbral que no corta nada es peor que no tenerlo, porque aparenta
  gobernar; queda apagado y dicho.
- **El ángulo no es un mando aparte: es `GIRO_NUDO`.** La pregunta —cuánto puede girar
  un trazo y seguir siendo el mismo— es la misma en un nudo y a media distancia, y dos
  umbrales para una pregunta dan dos respuestas. Además cae donde tiene que caer: 100°
  es la escuadra de la casa más holgura, así que una banda que dobla en ángulo recto
  sigue siendo una.

Resultado: **8 / 11 / 7 / 5 / 7 / 14** contra los 8 / 10 / 7 / 5 / 6 / 14 del autor
—error 2, desde 15— y el acierto de píxel ni se entera (91,9 % contra 92,0 % de mediana).

Las dos que sobran están explicadas y ninguna es del instrumento:

- **r2** lo canta el propio autor: *«uno de ellos solapado, que parecen 11»*. 11 es lo
  que se ve y 10 lo que hay. El trazador ve.
- **r5** es un muñón de 1,7 anchuras arriba a la izquierda. Mirado en el píxel, lo que
  lo separa de la banda de abajo es una **incisión de verdad** —la fila y=114 está
  blanca de lado a lado—, así que el trazador lee bien: es el trozo visible de un trazo
  que sigue por debajo.

Y la tentación evidente —subir el mínimo de longitud hasta que el muñón caiga— **está
medida y no se hace**: a 2,5 anchuras r5 sale 6, pero r6 baja de 14 a 11 y pierde 4,5
puntos. Eso no es un umbral mal puesto; es el **punto 6 del encargo** con un número al
lado: *los trazos de r6 son mucho más cortos*, y lo son de verdad. Donde el trazador y
el autor no coinciden es justo donde uno lee el píxel y el otro lee la intención, y el
desacuerdo cae siempre en un trazo que pasa por debajo y solo asoma. El instrumento no
tiene que resolver eso: tiene que decirlo.

**Y un subproducto que vale más que la cuenta: piezas = trazos.** Con los trazos
enteros, el número de componentes de tinta y el número de trazos coinciden **exactamente
en cinco de las seis** (8‑8, 11‑11, 7‑7, 7‑7, 14‑14). No es circular —un trazo no puede
saltar de una componente a otra, porque la unión exige tinta, y una componente sí puede
contener dos trazos—: lo que dice es que **en estas obras ningún trazo comparte tinta con
otro**. La incisión corta *todos* los cruces. La excepción es **r4**, 5 trazos en 2
componentes, que es justo la de las bandas que convergen y se funden a la derecha.

Es la formulación más limpia que ha salido del halo, y es comprobable en la familia sin
elegir umbral: si la incisión hace su trabajo, contar manchas es contar trazos.

### Y con la mitad de trazos replica MEJOR, que era lo contrario de lo que yo esperaba

Rehecho el ajuste entero con la descomposición nueva, contra el mismo patrón y con el
mismo rasterizador de la casa a 3×:

| ref | trazos | acierto | acierto (canal pesado ×8) |
|---|---|---|---|
| r1 | 16 → **8** | 97,3 → **97,6 %** | 90,5 → **91,7 %** |
| r2 | 20 → **11** | 96,5 → **96,9 %** | 88,7 → **90,1 %** |
| r3 | 17 → **8** | 96,2 → **97,1 %** | 85,6 → **89,1 %** |
| r4 | 24 → **5** | 98,0 → **98,1 %** | 91,1 → **91,8 %** |
| r5 | 10 → **7** | 96,2 → **96,8 %** | 83,2 → **87,2 %** |
| r6 | 29 → **14** | 96,3 → **96,4 %** | 87,0 → **88,2 %** |
| | 116 → **53** | 96,4 → **97,0 %** | 87,8 → **89,6 %** |

**Mejora en las seis, en las dos medidas, con menos de la mitad de trazos.** Yo contaba
con pagar algo: menos piezas es menos grados de libertad, y un ajuste con menos grados de
libertad ajusta peor. Pues no.

El motivo, y es de fondo: **un trazo tiene UNA anchura, la de su gubia.** Partido en
cuatro, cada trozo se lleva la suya, y eso parece más expresivo pero es peor —los trozos
cortos caen justo en los cruces, que es donde la medida de anchura miente, así que la
libertad de más se gasta en copiar el error—. Entero, la anchura sale del tramo limpio
más largo, que es de donde el artista la sacó.

Y lo confirma **cuál** de las dos medidas mejora más: la del canal pesado, +1,8 frente a
+0,6. O sea que donde los trazos enteros pagan es **en la incisión**, que es exactamente
lo que el autor lleva señalando desde el principio.

### El cierre, que sí era una variable y no era el número que yo decía

El autor lo declaró: *«cuánto tiende el trazo a cerrarse o a abrirse; r1 circula más, r3
es totalmente abierto»*, y añadió que **es de obra y no de trazo** — se aplica sobre todo
al primero y marca el carácter; la relación entre trazos la manda la gravedad, no el
cierre. Estaba sin implementar.

Se dibuja con una sola cosa, **la mano**: un trazo que alterna el lado en cada giro
zigzaguea y no cierra; uno que gira siempre del mismo lado da la vuelta. Así que el
cierre es la probabilidad de *no* alternar, y no hace falta ni un ángulo más. De paso
apareció un descuido: la rama que gobierna casi todos los giros —la de los rumbos—
tiraba una **moneda nueva** en cada giro en vez de llevar la mano, o sea un paseo
aleatorio gobernara lo que gobernara el resto.

Y entonces la medida dijo dos cosas que yo no esperaba:

**Una, que el número que este README traía era falso.** Decía que la familia cerraba 0,19
contra el 0,50 de las referencias. Era del trazador viejo: **partir un trazo le destruye
el giro neto**, así que medía trozos y los trozos no cierran. Con trazos enteros la
familia ya daba 0,46 contra 0,50, y con la misma dispersión (p10 0,25 / p90 0,74 contra
0,23 / 0,72). No había nada roto.

**Y dos, que el mando gobierna pero flojo.** Fijándolo y midiendo el giro neto que sale,
50 obras por punto:

| pedido | 0,00 | 0,10 | 0,20 | 0,35 | 0,50 | 0,65 | 0,80 | 1,00 |
|---|---|---|---|---|---|---|---|---|
| p50 | 0,37 | 0,44 | 0,46 | 0,49 | 0,48 | 0,49 | 0,50 | 0,54 |
| p90 | 0,50 | 0,54 | 0,62 | 0,66 | 0,65 | 0,69 | 0,75 | 0,84 |

Monótono, sí, pero de punta a punta mueve la mediana 0,17 mientras que **a mando fijo la
variación entre obras va de 0,23 a 0,84**. Manda más la tirada que el mando, y la causa
es concreta y no es el mando: **para cerrar hacen falta giros, y los giros salen de la
longitud**. Con tres quiebros de 45°, ni girando siempre del mismo lado se pasa de 0,38
de vuelta. El cierre está **topado por el largo**, que es justo el rasgo donde la familia
más lejos está. Arreglado el largo, el cierre recupera su rango solo; forzarlo aquí sería
tapar un síntoma.

Se queda, entonces, no porque arregle un número —no arreglaba ninguno— sino porque el
autor lo declaró como variable y **una variable de carácter tiene que poder pedirse**.

### El largo: primero medir QUÉ para el trazo, y luego tres hipótesis mías caídas

El largo es el rasgo que peor va —0,43 contra 0,79— y llevaba dos vueltas atacado a
ciegas. Antes de tocar nada, la pregunta: ¿los trazos se **piden** cortos o se **cortan**?

Instrumentado el bucle de colocación: se piden **1,74 lados** —más ambiciosos que el
trazo más largo de cualquier referencia— y se entrega el **35 %**. No se piden cortos: se
cortan. Y de las llamadas a `desviar`, **el 56 % moría sin devolver nada**.

**El primer agujero, y era de bulto.** `desviar` empieza llamando a `recortar`, y
`recortar` devuelve `null` cuando lo que salva no llega al mínimo de longitud. Así que el
trazo bloqueado **en su arranque** —justo el que más necesita desviarse— se rendía en esa
línea sin llegar a intentarlo nunca. El mínimo pasa al final, sobre el trazo ya
reencaminado.

**El segundo, el del encargo.** `desviar` giraba a un rumbo cualquiera de la obra medido
*desde donde iba*, y nunca miraba al que le corta el paso. El punto 5 dice otra cosa: *si
la paralelización es lo bastante fuerte se da el solape; si no, el trazo tiende a
paralelizarse o a irse a otro lado*. Ahora `quienEstorba` devuelve el trazo más cercano al
punto de parada y los dos primeros candidatos son los suyos: **su rumbo** (paralelizarse,
en los dos sentidos) y **su normal** (alejarse). Snapped al alfabeto, como todo.

| | largo p50 | p90 | línea |
|---|---|---|---|
| antes | 0,471 | 1,451 | 4,48 |
| + paralelizarse / alejarse | 0,486 | 1,456 | 4,72 |
| + el veto al final | **0,513** | **1,482** | **4,94** |

**Y tres hipótesis mías, muertas por medida en la misma vuelta:**

- **Que la colocación fuera el cuello.** El 34 % de las llamadas moría porque *ni el
  arranque cabía*: `caboCabo` y `caboCuerpo` salen en una dirección al azar de 0 a 360°
  alrededor de un punto del otro trazo, y media vuelta apunta a lo ya dibujado. Escribí
  un `sitioLibre` que mira antes de saltar. **4,94 → 4,92**: nada. `poner` se queda con el
  más largo de 26 intentos, y el máximo lo pone la geometría disponible, no cuántos
  intentos sobreviven.
- **Que el marco se arreglara girando hacia dentro.** Es el estorbo más frecuente (abajo),
  y ahí `quienEstorba` no devuelve nada. Añadido el candidato «al rumbo que mira al
  cuerpo»: **+0,00 en línea**.
- **Que se arreglara plegando.** Girar hacia dentro devuelve el trazo junto a su propio
  recorrido y lo mata `seCorta`; volver de verdad pide el pliegue, que la casa ya tiene.
  Ofrecido como salida del desvío: **4,94 → 4,92**. Tampoco.

**Y una trampa de método que casi me hace publicar ruido.** Cada candidato nuevo consume
tiradas del RNG, así que añadir uno **re-sortea el flujo entero**: a 60 obras el candidato
«hacia dentro» parecía *empeorar* la línea un 2 %, y a 200 obras da exactamente lo mismo.
Con un RNG determinista, cualquier cambio en el número de tiradas es un cambio de muestra.
**Nada por debajo de 200 obras dice nada aquí.**

#### Lo que de verdad para un trazo, con su cifra

| qué lo para | | |
|---|---|---|
| **el marco** | 35,0 % | se acabó el papel |
| **cruce malo** | 29,4 % | llega a otro pero el cruce no es entero (ángulo < 38°, cabo enterrado) |
| **roce** | 18,9 % | se acerca por debajo de `SOLAPE_MIN` y tiene que apartarse |
| **se corta** | 16,6 % | el trazo se echa encima de sí mismo |

Las dos del solape suman **48 %**, más que el marco. Y el marco no se recupera
desviando —las dos hipótesis de arriba lo demuestran—, así que el techo del largo está en
la regla de cruce, no en el tamaño del papel. Ahí es donde sigue el trabajo, y ahora con
una cifra al lado en vez de una intuición.

### La cuña, cerrada: el corte es el OFFSET de la tinta, no la misma banda más gorda

El largo se compró con esquinas, y cada esquina era una cuña: `pelo` pasó de **3 obras
por debajo de g a 8**. Esta vez, en vez de suponer, se miró — se pintó la obra peor con
cada trazo de su color y se recortó el píxel exacto donde dos tintas se tocan.

Dos hipótesis mías cayeron ahí mismo, y las dos en un minuto porque había número:

- **Que fuera un pincho de inglete pasándose de media anchura.** Medido en el punto del
  conflicto: la tinta está a **0,353 W** de un eje y a **0,424 W** del otro. Las dos
  dentro de su media anchura. No hay pincho.
- **Que la gubia pudiera ensanchar por encima del nominal.** `anchoEn` devuelve
  `W · (1 − …)` con los dos términos no negativos: **sólo estrecha**. Tampoco.

Lo que había era esto, y es de definición, no de ajuste. **Lo que hay que quitar no es
«la misma banda un canal más gorda»**: es el conjunto de puntos a menos de un canal de la
banda, o sea su **suma de Minkowski con un disco**. Y en una esquina convexa eso es un
**arco** de radio `h+g` alrededor del vértice. El bisel lo sustituía por su cuerda, y
entre la cuerda y el arco quedaba sin cortar una cuña por donde se colaba la tinta del
vecino. Cuarta puerta por la que entra el inglete en esta casa.

Primer intento: meter el arco a mano en `banda()`. Bajó de 9 a 7 obras y el mínimo subió
de 0,243 a 0,567 — mejor, pero no exacto, **y con un fallo mío dentro**: empujaba los
puntos del arco *antes* que la punta del inglete, así que el contorno se cruzaba consigo
mismo y dejaba una astilla. Los puntos de una esquina van en orden angular o no son un
contorno.

Y con eso a la vista salió la construcción que no necesita aritmética ninguna:

```js
ctx.beginPath(); banda(ctx, pts, W, gub, relleno, anchos); ctx.fill();
ctx.lineWidth = 2 * mas; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
```

Rellenar la banda **y además trazarla** con `lineWidth = 2·mas` y uniones redondas da
exactamente `{p : dist(p, banda) ≤ mas}`. Es la definición, dibujada. El cabo entra solo
por el remate redondo —ya no hace falta alargar el eje— y la punta del inglete deja de ser
un punto que haya que desplazar a mano: es parte del contorno que se traza.

**Resultado: 0 obras por debajo de g de 126, mínimo 1,063.** Sin un solo umbral nuevo.

Y una consecuencia en la batería que hay que decir: **`corta` dejó de disparar aquí**.
Antes cazaba 25 de 42; con el corte exacto, un trazo que se cruza consigo mismo ya no
deja ningún par por debajo de g —`pelo` mide entre etiquetas distintas y un trazo es una
etiqueta—. O sea que había dejado de ejercitar nada. Se retira del bloque y en su sitio
va **`cuna`**, que es la construcción de antes —la banda más gorda, con su bisel— y que
es justo lo que este detector existe para cazar: dispara 10 de 42, mínimo 0,365. El
control de un arreglo es el estado anterior al arreglo.

### «Las paralelizaciones no las veo y el trazo parece poco orgánico»

Dos juicios del autor mirando la familia al lado de las seis. Los dos ciertos, y los dos
con cifra — con **el mismo instrumento por los dos lados**, que es donde estuve a punto de
equivocarme otra vez: la primera medida de la familia salió de `geo.cintas` (la poligonal
generada) y la de las referencias de `ejesDe` (el eje trazado del píxel). Dos
instrumentos, ninguna comparación. Rehecho todo desde el píxel:

| | familia | referencias |
|---|---|---|
| **acompañado** (longitud a < 2 W de otro y a < 25°) | **21,8 %** | **37,7 %** |
| racha p50 / p90 (anchuras) | 1,8 / 4,5 | 1,3 / 3,7 |
| **orgánico** (eje fino ÷ eje grueso) | **1,006** | **1,013** |

Y lo que la tabla dice **no** es lo que yo habría dicho mirando: cuando la familia
acompaña, la sección es incluso **más larga** que en las referencias. Lo que falla es la
**frecuencia**. Las referencias tienen muchas rachas cortas por todas partes; la familia,
pocas y largas. No hay que alargar el acompañamiento: hay que repartirlo.

**Cuatro levas probadas para el acompañamiento, y ninguna paga:**

- **Subir el peso de `paralelo`.** Ya pesa 0,30–0,50 según el tipo: se declara mucho. El
  problema no es cuántas veces se pide.
- **La corrección de densidad.** El motor divide la cuenta de trazos por `escala^0,85`
  —banda ancha, menos trazos—. Las referencias **no la respaldan**: la correlación entre
  anchura y número de trazos es **+0,26**, débil y del signo contrario (r6 tiene la banda
  más ancha *y* catorce trazos). Bajado el exponente a 0,45 y a 0: **21,8 % → 19,4 % →
  21,3 %**. Nada. La regla estará mal fundada, pero no es la que aprieta aquí.
- **Forzar la cuenta.** Con `trazos: 7` sube a 30,9 %, pero eso salta el rango del tipo
  *y* la corrección a la vez, así que no dice cuál de las dos manda.
- **Subir el temblor.** A 8° la medida no se mueve; a 14° **la composición se cae** —tinta
  0,05, tres obras de catorce sobreviven— porque un trazo que zigzaguea se choca consigo
  mismo y `seCorta` se lo come. Misma lección que ya costó la vibración de grosor: lo que
  el original tiene no es alta frecuencia.

**Lo orgánico sí tenía leva, y no era el temblor: es la CURVATURA.** La deriva que había
es un paseo aleatorio de ±1,4° por paso, y con tramos de dos o tres subdivisiones no llega
a moverse; además una desviación *constante* da una recta inclinada, no una curva. Lo que
curva es un **sesgo sostenido**, sorteado una vez por tramo. Barrido sobre 28 obras:

| `CURVA` | 0 | 2,5 | 5 | 8 |
|---|---|---|---|---|
| orgánico | 1,007 | 1,005 | **1,010** | 1,006 |

A 5 se recorta el **40 % de lo que faltaba**, y de propina el acompañamiento sube de
18,4 % a 21,1 %: un trazo que curva roza más. **Y cuesta un 7 % de línea** (4,79 → 4,44),
que es justo el rasgo que peor va. Se queda porque el juicio era sobre lo orgánico, pero
el precio está aquí escrito y es discutible.

#### El acompañamiento, desmontado: siete levas y ninguna paga

Escribí aquí que a un trazo le faltaba «acompañar a varios a lo largo de su camino» y que
`colocar('paralelo')` le daba una sección contra un objetivo. **Falso, y basta con abrir
el fichero**: la segunda sección lleva tiempo implementada (`P_DOBLE = 0,45`, con su
puente y su tramo libre detrás). Un diagnóstico que no se comprueba contra el código es
una historia.

Comprobado, entonces. Primero: **el acompañamiento no se pierde al recortar, no se
construye** — medido en el motor, 12,4 % al colocar y 9,8 % tras `desviar`. Y segundo, el
desglose que lo decide, midiendo cada trazo contra todos los demás con la obra ya puesta:

| relación | trazos | acompaña |
|---|---|---|
| **paralelo** | 42 | **38,4 %** |
| cerco | 18 | 16,6 % |
| suelto | 41 | 15,4 % |
| abanico | 20 | 15,2 % |
| continua | 24 | 14,1 % |
| caboCuerpo · tangencia · pata · caboCabo | 69 | 9–11 % |
| | 214 | **18,6 %** |

**`paralelo` da 38,4 %, que es exactamente el 37,7 % de las referencias.** La relación
funciona. Lo que no llega es el resto, y con esa aritmética el objetivo **no se alcanza
cambiando la mezcla**: si `paralelo` da 38 y los demás 13, para que el conjunto dé 37,7
haría falta que el 99 % de la longitud fuera `paralelo`. No es un problema de pesos.

Las siete levas, con su cifra:

| leva | resultado |
|---|---|
| subir el peso de `paralelo` | ya pesa 0,30–0,50; no es cuántas veces se pide |
| bajar la corrección de densidad (0,85 → 0,45 → 0) | 21,8 → 19,4 → 21,3 % |
| forzar la cuenta de trazos | 30,9 %, pero salta dos reglas a la vez: no dice cuál |
| subir el temblor | a 8° nada; a 14° la composición se cae (tinta 0,05) |
| `paralelo` en la baraja de los cortos (0,10 → 0,60) | 18,6 → 18,3 %: los cortos aportan poca longitud |
| todas las relaciones al alfabeto de rumbos | 18,6 → 19,3 % |
| **la densidad, como causa** | **correlación acompañado ↔ línea: −0,05 y +0,08** |

La última mata mi propia explicación: yo había escrito que acompañar dependía de la
densidad, la densidad del largo y el largo de la regla de cruce. **La correlación es
cero.** Y las referencias dicen lo mismo por su lado: **r6 es la más densa y la que menos
acompaña** (25 %), porque sus rumbos son ortogonales entre sí; r1 y r5, más aireadas,
llegan a 51 % y 58 %.

Lo que queda en pie, y ya sin historia alrededor: **la paralelización no es una relación
declarada, es una tendencia punto a punto.** Es literalmente el punto 5 del encargo —«cada
punto del trazo lleva un valor que dice si tiende a solaparse; si la paralelización es lo
bastante fuerte se da el solape, si no el trazo tiende a paralelizarse o a alejarse»— y es
lo único que no se ha implementado nunca: todas las levas de arriba están *dentro* del
marco de relaciones. Hoy sólo `desviar` paraleliza, y sólo cuando algo le bloquea.

### El tirón: el punto 5, implementado — y es la primera leva que paga

`trazar` recibe ahora los trazos ya puestos, y **en cada subdivisión del recorrido** el
punto mira qué tiene cerca (`vecinoEn`: el trazo más próximo dentro de `TIRON_R = 3`
canales, su distancia y su rumbo local) y **se deja llevar**: gira hacia el rumbo del
vecino hasta `TIRON = 20°` por subdivisión — o se aparta, si ya está a menos de un canal.
No es un salto, es una tendencia: una vez alineados, siguen juntos solos, que es
exactamente lo que el punto 5 describe.

Barrido sobre la obra terminada (acompañamiento total, dentro del motor):

| tirón | 0 | 4 | 10 | 15 | **20** | 25 | 35 |
|---|---|---|---|---|---|---|---|
| total | 18,6 | 19,3 | 18,7 | 22,4 | **26,7 %** | 25,0 | 23,7 |

Por encima de 20 vuelve a bajar: el trazo se pega demasiado y empieza a chocar. El radio
igual: 2,2 D da 24,8, 5 D da 23,6, y 3 D es el punto.

Con el instrumento honesto —del píxel, el mismo que las referencias—: **acompañado
18,4 % → 26,2 %** (objetivo 37,7) y la **racha p90 pasa de 2,7 a 3,7 anchuras, clavada a
las referencias**. Cuesta un 2,5 % de línea. En la hoja se ve: por primera vez hay haces
que no nacieron de la relación `paralelo`, sino de dos trazos que pasaron cerca y se
fueron juntos.

La batería, verde con el tirón puesto: `canal` 0 rendijas sin halo y 0 holguras de 195,
`pelo` 0 por debajo de g, `obra` 0/195 en las cuatro, y todos los controles disparando.

### El séquito: acompañar como ESTADO, no como empujón

Un ojo de fuera miró la hoja y dijo lo que faltaba mirar: **`circuito.png` absuelve la
técnica** —los esqueletos reales vestidos con la banda de la casa son casi
indistinguibles del original— **y condena la coreografía**. Las referencias no son N
trazos cerca unos de otros: son *carriles* de 2–4 hebras al pelo que **doblan juntas**.
Y el tirón, siendo la leva correcta, es un controlador **de rumbo sin consigna de
distancia**: captura pero no sostiene, y su racha muere en la primera bisagra porque el
giro del guion dispara ignorando si el punto va acompañado.

Así que el acompañamiento pasa a ser **estado del trazador**. Capturado un vecino —cerca
y ya más o menos a su rumbo (`SEQ_ANG = 38°`)—, el trazo **suspende su guion privado** y
viaja por el carril: sigue el rumbo local del vecino con un **servo de distancia** a la
consigna del grupo (`SEQ_KP` grados por canal de error), y en cada subdivisión sortea
seguir (`P_SUELTA`) o soltarse. Las co-bisagras salen solas: cuando el vecino dobla, su
tangente local cambia y el servo dobla detrás.

| | tirón solo | **séquito** | referencias |
|---|---|---|---|
| acompañado, en el motor | 26,7 % | **32,0 %** | — |
| acompañado, del píxel | 26,2 % | **30,9 %** | 37,7 % |

**Y cuatro de las cinco predicciones del diagnóstico fallan, que es lo que hay que
decir.** Se predijo canal 0,49 → ≤0,35, constancia 0,26 → ≥0,45, racha p90 3,7 → ≥6 W y
tinta ≥0,20. Medido: **canal 0,48, constancia 0,27, racha 3,6, tinta 0,17** — o sea que
el servo **captura pero no sostiene el carril**. Sólo el acompañamiento se movió.

El sospechoso es concreto y no es el mecanismo: la consigna está en `D·1,08`, pegada al
muro que `cabeDuro` rechaza a `D`. Con el temblor encima, cada bajada cruza el muro y el
trazo se trunca ahí, así que el carril nunca llega a durar. Se prueba subiendo la consigna
por encima de la amplitud del temblor — y si el canal no se estrecha con eso, entonces sí
es el mecanismo y no el ajuste.

Al pasar la batería salió lo que el propio `mil.sh` está escrito para que salga —*«un
control medido contra un artefacto viejo es peor que no tener control: no prueba nada y
además convence»*— y salió por tres puertas a la vez.

**1. Tres parches que ya no encajaban.** `duro`, `miter` y `margen` parchean líneas
literales de `algo.js`, y las tres líneas se habían reescrito en refactores anteriores.
El guardia funcionó (se planta y no mide contra el fichero viejo), pero llevaban sin
comprobar nada desde entonces. Reparados. Y `margen` pasa a parchearse **por expresión y
no por literal**, con su motivo: `MARGEN` es una constante *medida*, así que se vuelve a
mover cada vez que se remide, y un control que se cae al remedir una constante es un
control que se acaba borrando. El código sí sigue por literal: si el código cambia, el
control hay que mirarlo.

**2. Una rama entera sin ejecutar, y su control parcheando código muerto.** Con halo, la
mitad de `cabeDuro` que decide los cruces por geometría —`bandaMala`, `CRUCE_MIN`,
`juntoAQuiebro`— **no se ejecuta nunca**, porque el camino del halo sale antes. Las
catorce configuraciones de la batería tienen halo. Así que el control `rendija` parcheaba
código muerto y salía **idéntico al sano, byte por byte**, sin que nadie se enterara. Es
exactamente lo que prohíbe la cabecera de `_lanza.js`: *una constante que nunca se varía
esconde su rama entera*. Añadida la configuración **`sin-halo`**, y los tres controles
geométricos (`duro`, `corta`, `rendija`) corren ahí: disparan 27/40, 33/40 y 7/40.

**3. Y el detector principal disparaba sobre obra sana.** `canal.js` seguía aplicando la
regla vieja —ningún par de ejes por debajo de `D = W+g`— a obras **con** halo, donde esa
regla no rige: el canal no se prohíbe, se fabrica al pintar, y dos ejes a 0,55 W son
composición. Cantaba **102 obras de 238**, más del 40 %, y con eso decidía el código de
salida de la batería. `pelo.js` documentaba la retirada desde hacía versiones; nadie la
había ejecutado.

La regla no estaba mal: estaba **sin acotar**. Ahora `canal.js` la afirma donde es cierta
—`geo.halo === 0`, y ahí sale 0 de 11 con mínimo 1,0016, exacta— y donde hay halo informa
de cuánto se meten los trazos sin dar veredicto. La garantía con halo la mide `pelo.js`,
**que además no estaba en `mil.sh`**: la batería comprobaba a fondo una regla retirada y
no comprobaba la vigente. Ya tiene su bloque, con `duro` y `corta` de control.

**Y el mismo error, en el otro sentido, en el detector nuevo.** Metida la configuración
`sin-halo`, `pelo.js` cantó `sin-halo` seed 1013885301 a **0,201 g**, el peor de los 45.
No es un defecto: sin halo el canal no se fabrica, se prohíbe sobre los ejes, y un cruce
**legal** —dos trazos que se funden— no deja blanco ninguno entre las dos tintas. Allí una
regla de geometría aplicada a obra con halo; aquí una regla de píxel aplicada a obra sin
él. **Cada detector afirma en su mitad y describe en la otra**, y `pelo.js` se planta con
código 2 si *ninguna* obra tiene halo — el caso en que un cero no significaría nada.

#### El marcador, a 160 obras por bloque

| bloque | sano | controles |
|---|---|---|
| canal | 0 rendijas sin halo (**min 1,0016**), 0 holguras de 165 | duro 84/120 · corta · rendija · holgura 120/120 |
| pelo | **0 de 126** por debajo de g (**min 1,063**) | duro 32/42 · cuña 10/42 |
| toque | 0 de 45 tinta fuera de la geometría | miter 57/60 · cabo 60/60 |
| obra | 0/165 escapado, garabato, pizcas, muestrario | margen 102/120 · garabato 120/120 · pizca 92/120 |
| det | 60/60 determinismo · 60/60 misma huella a 760/2400/4200 | *(no puede tenerlo, y está dicho)* |

**Verde entero, y `pelo` en cero por primera vez.** El rojo que había —el halo garantiza
el canal en el costado y no en el pico— está cerrado, y por construcción: ver la sección
de la cuña.

### Lo que queda mal, y ya con nombre

- **ref05, el cartel: 32 %, con 110 % de tinta de sobra.** Es la única de bandas anchas
  con muchos cruces, y ahí la reconstrucción por eje medial se dispara de verdad: el
  eje se desplaza dentro de la mancha del cruce y la banda sale al doble. **Una banda
  ancha no se puede describir por su eje cuando se cruza con otra** — y la solución no
  es declarar la anchura (medido: peor), sino separar las bandas ANTES de medir.
- **ref03, la enmarcada: 53 %.** Es la de bandas curvas. Mi banda es poligonal con
  bisel, así que en una curva larga sobra por fuera y falta por dentro a la vez. Es la
  primera vez que el «no hacemos curvas» tiene un número al lado.

Y las dos que fallan dicen exactamente qué falta, porque fallan de maneras opuestas:

- **ref05, el cartel: 78 % de tinta DE SOBRA.** Es la única con bandas de anchura
  grande y constante que **cruzan el pliego entero**. El trazado las recupera, pero al
  reconstruirlas con la semianchura del esqueleto los cruces se engordan: donde tres
  bandas anchas se superponen, el eje medial se desplaza y la distancia al fondo crece.
  La lección es sobre la técnica: **una banda ancha no se puede describir por su eje**
  cuando se cruza con otra. Hace falta llevar la anchura DECLARADA, no medida.
- **ref03, la enmarcada: 37 % de sobra y 36 % de falta a la vez.** Es la de bandas
  **curvas**. Mi banda es una poligonal con bisel, así que en una curva larga o sobra
  en la parte exterior o falta en la interior — y aquí pasan las dos. Es la primera vez
  que el «no hacemos curvas» sale con un número al lado.

Las cuatro que sí replican pasan de **68 % a 84 %**, y lo que les falta es casi todo
el mismo residuo: el borde. El original tiene filo de tinta sobre papel y la réplica
tiene una arista poligonal.

## Transcribir en vez de describir: el mismo instrumento en los dos lados

El primer intento de réplica fue por el mal camino y el autor lo dijo en tres
palabras: *«no se parecen en nada»*. Escribí recetas «parecidas» y comparé a ojo, que
es exactamente el vicio que este README lleva nueve vueltas documentando.

`referencias/traza.py` hace lo contrario: saca del **píxel** la geometría real —el
esqueleto, la anchura de banda, el canal, los cabos, los nudos— y la devuelve en
números. Y lo importante es que se le puede pasar **una obra mía**, así que por
primera vez la comparación es con la misma regla en las dos manos.

```
                        referencias   HRRS hoy   qué dice
anchura / lado corto       0,052       0,081     me pasé al ensanchar: 1,6× de más
canal / anchura            0,205       0,367     mi pelo es casi el doble de ancho
tinta                      24,4 %      33,6 %    pinto un tercio más
nudos                      42,5        33        menos encuentros
cabos                      30          19        LA MITAD: sus bandas terminan mucho más
largo mediano              0,341       0,282     mis tramos son más cortos
largo máximo               1,099       0,824     no tengo el brazo que cruza la hoja
giros por banda            2,08        0,915     mis tramos van demasiado rectos
un giro cada …             3,5 W       6,7 W     la mitad de ritmo
```

Tres cosas de esa tabla no las habría visto mirando, y una contradice lo que hice en
la vuelta anterior:

1. **La banda se me fue de ancho.** Medí «1/8 del pliego» en el cartel y subí el rango
   entero; pero el cartel es el caso extremo (0,114) y las otras cinco están en 0,032
   a 0,052. La mediana es **0,052** y yo estoy en 0,081. Corregir midiendo una sola
   referencia es cómo se llega aquí.
2. **Tengo la mitad de cabos que ellos.** No es que mis bandas sean largas: es que son
   **pocas y continuas**, y las suyas se cortan, mueren y vuelven a empezar. Un cabo
   es un suceso y ellos tienen el doble.
3. **El ritmo efectivo es la mitad del declarado.** Está puesto en un giro cada 3,4
   anchuras y sale uno cada 6,7. Entre nudo y nudo mis tramos van rectos, y el
   detector de garabatos —que cuenta por trazo, no por tramo— no lo ve.

## El ejercicio de réplica, y lo que delata

Lo propuso el autor y es el mejor instrumento que tiene esta familia, porque es
**falsable**: describir una referencia con palabras siempre sale bien; escribirla con
los movimientos propios sólo sale bien si los movimientos dan para ello.

`referencias/replica.js` escribe las seis referencias como **partituras en el
vocabulario de la casa** —`suelto`, `paralelo`, `continua`, `pata`, y los giros con
`pliega` para el pliegue— y las dibuja con el mismo `banda()`, el mismo canal y el
mismo grano que la obra generada. Para eso `algo.js` expone `componer()`, que
comparte el camino de dibujo entero con `render()`. **No es una puerta trasera para
los detectores**: siguen midiendo `geo`, lo mismo que siempre. Es al revés — la
réplica se somete a la regla dura igual que una obra.

### Lo primero que salió: las seis incumplen

```
firmada    6 rendijas · la peor a 0,902 canales
gris       3           ·           0,901
enmarcada  1           ·           0,899
gruesa     5           ·           0,916
múnich     2           ·           0,942
cuadrada   1           ·           0,911
```

Y hay que leerlo con cuidado antes de tocar nada. A 0,90·D con `g = 0,11·W` el blanco
que queda es **cero**: no son rendijas anchas, son bandas que casi se funden. Todas
salen en el mismo sitio — donde un cabo **muere a lo largo del costado de otra
banda**. O sea que no es que la regla esté mal: es que **no tengo un movimiento que
garantice el pelo en ese tramo**. `caboCuerpo` arranca a un pelo y luego el recorrido
se va, así que el pelo sale aproximado. El pliegue tuvo ese mismo problema y se
resolvió por construcción —girar φ, recorrer `D/sen φ`— y esto pide lo mismo.

### Lo segundo, y es más gordo: dónde empieza el pelo

Puestas las doce imágenes en dos columnas, la diferencia que salta no es de forma:
**en las referencias el pelo empieza y acaba DENTRO del negro.** No es una banda al
lado de otra con el blanco entre ellas de punta a punta; es una banda cuyo cabo
**muere metido en la silueta de la masa**, y entonces la incisión aparece, recorre un
trecho y se acaba en mitad de la tinta.

Eso explica de una vez dos cosas que llevaban vueltas resistiéndose:

- por qué las referencias se leen como **un cuerpo** y las mías como piezas juntas: el
  cabo enterrado no se ve, así que el ojo no encuentra dónde empieza cada banda;
- por qué mi `paralelo` se sigue leyendo como «dos rayas»: mis dos bandas empiezan y
  acaban a la vista, con sus cuatro cabos visibles.

Y ahora **es expresable**, que antes no lo era: con la regla vieja («nunca por debajo
de `D`») un cabo enterrado era ilegal por definición. Con la regla nueva —el blanco es
o el pelo o nada— superponerse es legal, así que el movimiento cabe. Está sin hacer y
es el siguiente.

### Lo tercero: dos referencias no se dejaron escribir

La **firmada** salió un anillo cerrado, y la referencia es un recinto ABIERTO con un
cuerpo colgando. Escribí un `suelto` de cinco giros donde había que usar `cercar` —
varias bandas que casi cierran—, y ese error de transcripción es en sí mismo el
hallazgo: **un recorrido largo con muchos giros da un anillo, no un recinto.** La
diferencia entre las dos cosas es de cuántos cuerpos, no de cuántos giros.

La **gruesa** se perdió del todo: seis bandas que convergen a un nudo con el pelo
donde se aparean, y salieron tres líneas cruzándose. Mi `abanico` abre desde un punto;
esto es lo contrario —**convergen** hacia uno— y no tengo el movimiento inverso.

## Tres trampas nuevas, pagadas en esta vuelta

1. **El sangrado leído como defecto.** El detector de margen marcaba 20 obras
   sanas de 60: un trazo puede salirse del cuadro **a propósito** (es uno de los
   ejes de la familia). Hay que distinguir sangrado declarado de escape — y de
   paso apareció que `SANGRE` medía el **eje** en el algoritmo y el **filo de la
   tinta** en el detector, así que una gubia ancha se pasaba media anchura de lo
   declarado. Ahora las dos miden el filo.
2. **La vibración contada como quiebros.** Contar vértices marcaba de garabato una
   obra limpia: con la vibración puesta, un tramo se subdivide en muchos puntos
   con desvíos de tres grados. Se cuentan **giros de más de 15°**, que es lo que
   la regla dice.
3. **Dos suelos de longitud distintos.** El `cerco` usaba `LARGO_MIN × 0,8` y el
   detector `LARGO_MIN`: 19 pizcas de 996 que eran de la definición, no del
   dibujo.
4. **Un control medido contra un artefacto viejo — y es la peor de todas.**
   `mktest.py` construye cada control parcheando **líneas literales** del `algo.js`
   publicado, así que cuando el algoritmo se reescribe un parche puede dejar de
   encajar. Pasó dos veces seguidas con `pizca`, y las dos fallaron distinto:

   - La primera, **en silencio**: de sus dos parches, uno apuntaba a una línea ya
     reescrita, y `str.replace` **no falla cuando no encuentra nada**. La avería se
     aplicaba a medias, el control seguía disparando por el otro parche, y no se
     enteró nadie. Ahora los dos llevan `assert`.
   - La segunda, **con `assert` puesto y aun así sin efecto**: al hacer que el trazo
     creciera, la línea del suelo de longitud volvió a cambiar y `mktest.py` reventó
     — pero `mil.sh` no comprobaba que la construcción hubiera ido bien, y en el
     directorio seguía el `t_pizca.js` de la ejecución anterior. Se midió ese. Salió
     94 de 126 y parecía perfecto.

   Un control medido contra un artefacto viejo **es peor que no tener control**: no
   prueba nada y además convence. Dos arreglos: `mil.sh` borra el fichero antes de
   construirlo y **se planta** si la construcción falla, y la avería de `pizca` ya no
   parchea el sitio donde se comprueba el suelo sino **la constante** `LARGO_MIN`,
   que es lo que no se mueve cuando se reescribe el algoritmo.

   Es la trampa 1 del encargo —una rama que nadie varía— pero dentro del instrumento
   de medida, que es donde más caro sale.
5. **Contar vértices para medir cuánto trazo se ve.** Con el sangrado hondo hay que
   exigir que quede obra dentro del cuadro, y la primera versión contaba qué
   fracción de los vértices caía dentro. No vale: sin vibración un tramo recto de
   media hoja son dos puntos y uno vibrado son treinta, así que la cuenta hablaba
   de la subdivisión y no del dibujo. Se mide **longitud vista**, muestreando cada
   tramo.
6. **Un tipo que declara `n` y dibuja `n + cerco`.** No es una trampa de medida sino
   de contabilidad, y es peor porque no la ve nadie: el número está escrito en el
   sitio correcto, sólo que se suma otro detrás. Se vio mirando, no midiendo — el
   autor contó las líneas de sus referencias y no salían.

## Décima vuelta: calcar los originales y sacar de ahí la lógica

El autor, viendo el modelo atascado, propuso otra cosa: *dibujar el trazo donde lo
sitúan los tres originales, ver si con eso la técnica llega a una exactitud alta, y
que las iteraciones salgan de la lógica de esos mismos cuadros*. Hecho, y en ese
orden.

1. **Calco automático.** Un trazador (`trace.py`, fuera del repo porque las
   referencias no se commitean) saca de cada original sus componentes, el esqueleto
   y los ejes simplificados. Pintados con el mismo campo de distancia que usa la
   obra, el solape con el original es del **88 %** en las referencias 1 y 3 y del
   70 % en la 2 (el grano de la xilografía ensucia el calco, no la técnica). La
   retícula ortogonal que había (`modelo: 'reja'`), encajada sobre los mismos ejes,
   cae al 61–67 %: la referencia no está en una reja, y la reja era el error.
2. **Lo que dicen los calcos**, medido sobre los tres (`stats.py`): quiebros por
   trazo 4 (2–6), ángulos de quiebro 27–55° con mediana en 40 y solo un 7 % a 80° o
   más, tramos de 0,8–2 anchuras, trazos de 5–12 anchuras de largo, el 89 % de los
   cabos **contra un cuerpo**, y la sección acompañada de un trazo entre 0,45 y 1,0
   de su largo.
3. **El modelo «libre»** (`tramarLibre`, el de producción desde esta vuelta) está
   escrito con esas distribuciones y nada más: el trazo es un paseo de tramos con
   quiebros que alternan de lado, el acompañante es el **desplazado exacto** de una
   sección del vecino, y el cabo cae donde ya no cabe.

Y las trampas que costó que midiera lo que dice:

- **El paseo moría en el primer sitio donde no cabía.** Un zigzag de 40° que
  alterna se choca consigo mismo a dos tramos, así que los trazos salían de 3
  anchuras. Ahora la mano prueba el giro que tocaba, y si no cabe sigue recta, o
  gira al otro lado, o gira menos; solo cuando ninguna de las cuatro cabe muere
  contra el cuerpo. La mediana pasó de 3 a 7 anchuras sin tocar un parámetro.
- **El acompañante se encogía en cascada**: cada uno era una fracción del anterior
  y el cuarto ya era un tocón. Ahora acompaña el 70–100 % del vecino y sobresale por
  los cabos, que es lo que hacen los de las referencias.
- **El pelo lo corta el halo, no la geometría.** El acompañante va a `W + g −
  0,12·W` de eje a eje, **solapado**, y el halo del de encima deja exactamente `g`:
  así el blanco mide lo mismo aunque la gubia adelgace el trazo. Sin halo no hay
  quien corte, y entonces va a `D` como todos — la batería `sin-halo` lo cantó a
  la primera, que es para lo que está.
- **Apretar.** Lo que hace compacta a la referencia 2 no es que los trazos se
  acompañen: es que entre dos que no se acompañan tampoco hay más blanco que un
  pelo. Al final, cada trazo se traslada —sin girar— hacia su vecino más cercano
  hasta quedar a `D`, y solo lo que cabe. No se aplica a la travesía, que es del
  papel entero.
- **Coherencia sin reja.** El trazo que no acompaña arranca paralelo o
  perpendicular al vecino junto al que nace (±10°). Es lo que hace que la
  referencia 2 parezca una reja sin serlo.
- **Cada tipo tiene su gramática en anchuras**, y es determinante (el autor lo dijo
  antes de que se midiera): el `recinto` (referencia 1, trazo fino) arranca con un
  **marco en U** de tres lados y los meandros cuelgan de la pared de enfrente hacia
  el lado abierto, con trazos de 15–40 anchuras; la `travesia` (referencia 3) entra
  por un borde y sale por el de enfrente, con cruces a 65° o más; el `bloque`
  (referencia 2) quiebra a 40–90°.

**Dónde está hoy, mirado en hoja:** `travesia` y `haz` leen como la referencia;
`bloque` tiene el canto, el pelo y los quiebros a escuadra pero sigue más suelto
que la 2 —quedan ríos de blanco entre grupos—; `recinto` tiene el marco y la
escala pero el interior sale a palos sueltos y no a meandros que corren juntos.
Lo de arriba es lo que falta, no un detalle: está escrito aquí para que la hoja
no se lea como acabada.

## Undécima vuelta: el calco como fuente

El modelo libre, con todo lo de arriba, seguía lejos: el autor lo dijo sin
rodeos («nada que ver con los originales aún») y tenía razón. Se probó la
alternativa de modelo —**una masa y sus cortes**, el blanco como incisión sobre un
cuerpo— y salió peor como imagen: compacta, pero un bloque tallado a rayas, sin el
tercio de papel abierto que tiene la referencia 2. Descartada en prototipo, sin
tocar el repo.

Lo que sí ha funcionado es la vía que el autor había apuntado al principio y que
yo había usado solo para medir: **el calco como fuente**. Los tres calcos (recinto
88 %, travesía 88 %, bloque 82 % tras limpiar el grano con un filtro de mediana)
están embebidos en `algo.js` (`CALCOS`: ejes y anchura de cada trazo, en unidades
del lado corto) y el modelo `calco` —el de producción desde esta vuelta— **muta el
calco dentro de su lógica**: simetrías y giro, quitar 1–4 trazos cortos, alargar o
acortar cabos hasta donde cabe, redoblar colas, mover medio trazo, temblar
vértices y añadir 1–3 acompañantes nuevos. Cada operación se comprueba contra el
canal con la anchura propia de cada trazo —`(Wi + Wj)/2 + g` de eje a eje, y un
cabo contra un cuerpo a `Wj/2 + g`— y se revierte si no cabe.

Lo que hubo que aprender por el camino:

- **El cabo se mide por el punto, no por el tramo.** Recortar los cabos del calco
  con la distancia de cuerpo a cuerpo los dejaba una anchura cortos y el bloque
  volvía a leerse suelto. Para un cabo contra un cuerpo la medida es la del punto.
- **Los cruces del calco solo valen en la travesía.** En las referencias 1 y 2 no
  hay cruces; los que el trazador encuentra son cabos metidos en el vecino, y
  pintados como cruce dejan esquirlas. Se anulan y el recorte de cabos los resuelve.
- **La anchura es de cada trazo**, no de la obra: `geo.anchos` la publica,
  `etiquetas()` la respeta y `canal.js` mide cada par con la suya.

**Dicho con todas las letras:** son obras derivadas de tres piezas concretas de
Chillida, en un proyecto que vende impresiones. Lo avisé como problema de autoría
y de derechos antes que de técnica, y el autor decidió seguir sabiéndolo. Queda
escrito aquí para que nadie lo descubra después.

**Lo que falta, mirado en hoja:** en los codos donde dos cabos se encuentran en
esquina aparece a veces una esquirla blanca (el corte del halo sobre una punta);
la travesía recorta trozos finos en el borde al pasar de vertical a cuadrado; y
las variaciones son todavía reconocibles como su original con pocas mutaciones.

## Duodécima vuelta: el margen se homogeneiza

El autor, sobre las hojas del calco: *«cuando trazos de Chillida se paralelizan,
me da igual si es la 1, 2 o 3, el margen entre trazos se homogeneiza prácticamente
en todo el cuadro. En tu caso hay distancias grandes y cortas»*. Y la regla que
propuso: el trazo es un conjunto de puntos, muchos, y cada punto está paralelizado
o no según la distancia a los trazos de alrededor.

Es `paralelizar()`, y corre después de componer en los modelos calco y libre: cada
trazo se muestrea a un cuarto de anchura; de cada muestra se busca el tramo de otro
trazo que corre casi paralelo (menos de 30°) más cercano, y si está a menos de una
anchura por encima del canal (`CAPTURA`), la muestra se lleva exactamente al canal
—a `(Wi + Wj)/2 + g` de eje a eje—; si no, queda libre. Los cabos que se encuentran
en ángulo no se tocan: la regla es de lo que corre junto, no de lo que se apoya.

Medido sobre 24 obras por tipo, con la distancia de cada muestra a su vecino
paralelo en unidades de su canal:

| | antes (p50 / p75) | después (p50 / p75) | hueco intermedio antes → después |
|---|---|---|---|
| bloque | 1,19 / 1,99 | 1,03 / 1,42 | 13,3 % → 7,9 % |
| recinto | 1,10 / 1,92 | 1,02 / 2,03 | 5,5 % → 2,7 % |
| travesía | 1,00 / 1,10 | 1,01 / 1,09 | 3,8 % → 3,2 % |

(«Hueco intermedio»: muestras a más de 1,3 canales pero a menos de un canal más
0,8 anchuras del vecino, o sea el blanco que no es ni pelo ni aire.)

Y la trampa, que costó una hoja entera: **el trazo se mueve como un cuerpo, no
punto a punto.** La primera versión llevaba cada muestra a su vecino por su
cuenta; dos muestras seguidas veían dos vecinos distintos, el eje salía como un
rosario y el campo pintaba esquirlas por toda la obra. Ahora el desplazamiento se
calcula por muestra, se descartan las rachas capturadas de menos de una anchura y
media, se suaviza a lo largo del eje con una ventana de tres anchuras, se limita a
0,3 anchuras por pasada y los cabos heredan el de su primer punto interior. Cuatro
pasadas. En bloque, donde los trazos son cortos y van rodeados, el borde sale aún
algo dentado en las zonas densas: queda.

## Decimotercera vuelta: progresivo, y hasta cubrir un porcentaje

El autor, sobre cómo lo haría Chillida: *«dibuja un trazo primero, y ese mismo ya
influye al resto en proporciones, direcciones, tamaño, paralelización»*, y
*«hacerlo progresivo: dibujar un trazo y el siguiente influenciado por el mismo, y
con eso se va completando hasta rellenar un % variable del canvas»*.

El modelo libre pasa a eso, con dos cambios y nada más:

- **El trazo nuevo nace del anterior**, siete de cada diez veces (`padre()`), no
  de uno cualquiera: lo acompaña a un canal exacto, o arranca a un pelo de él,
  paralelo o perpendicular. El primero decide la anchura, los rumbos y la escala,
  y la obra crece como una cadena.
- **La obra se detiene por cobertura**, no por cuenta de trazos: cada tipo declara
  un intervalo de tinta sobre el lienzo (`cobertura`: bloque 22–42 %, haz 15–32 %,
  recinto 7–14 %) y se añaden trazos hasta llegar; la zona sale de ahí (la masa de
  la familia tiene en torno a la mitad de tinta, así que su lado es la raíz del
  doble). La travesía, que va a sangre, sigue siendo 3–5 trazos que cruzan el
  pliego: ahí la cobertura la decide el formato.

La paralelización de la vuelta anterior corre después y es la que deja el margen
homogéneo en todo el cuadro. Mirado en hoja: bloque y haz ya se leen como de la
familia sin calco detrás; el recinto sale pequeño y a palos rectos (los
acompañantes del marco), y la travesía deja algún tocón. El calco sigue siendo el
modelo de producción; el libre es el que puede crecer sin deber nada a tres obras.

## Decimocuarta vuelta: el pintor de halo

El autor, sobre las hojas: «mala pinta, ¿qué nos falta?». Lo primero de la lista
era el pintor: el campo de distancia pinta el pelo exacto, pero su geometría de
ingletes y cortes dejaba esquirlas y dientes en cada unión complicada, y llevábamos
tres vueltas peleando con él en vez de con el dibujo.

`pintarHalo` es el mismo principio del halo con el lienzo nativo: sobre una capa
transparente, cada trazo en orden primero **borra** un halo de su anchura más dos
pelos (`destination-out`) y luego pinta su banda. Donde pasa por encima deja el pelo
exacto; donde dos corren a un canal el blanco mide g; donde se funden, se funden.
`etiquetas()` lo reproduce pintando cada trazo de su color, así que `pelo.js` mide
lo publicado. Es el pintor de producción; el campo queda en el harness para comparar.

Y lo que costó que la banda saliera limpia, por orden:

- **Desplazar el eje por su normal redondea toda esquina exterior con radio de
  media anchura**, aunque el eje sea vivo: gusanos. La esquina viva la da el
  inglete, no el eje.
- **Un solo polígono (ida por un costado, vuelta por el otro) se cruza a sí mismo
  en cada esquina interior** y la regla nonzero deja un triángulo vacío. Y el
  inglete escalado se dispara en los vértices agudos.
- Así que la banda es la construcción del campo hecha con polígonos: **un
  polígono por tramo** (los dos costados, con la anchura de la gubia en cada
  muestra; en un tramo recto no se cruza) y **una cuña por vértice** en el lado
  exterior, con el inglete a tope `MITER` y bisel más allá. Todas las piezas con
  la misma orientación, en un solo trazado.
- Dos bordes coincidentes con antialias dejan una costura clara: cada tramo se
  alarga 0,6 px por los cabos interiores. Pero alargar trapecios *por muestra*
  dejaba un diente en cada junta donde cambia la pendiente de la gubia (un peine
  por todo el costado): de ahí un polígono por tramo y no por muestra.

La gubia va a la mitad de amplitud: con el campo el temblor se leía como textura;
con el borde limpio la misma amplitud se leía como ondulación.

Y lo que cazó `pelo.js`, que es para lo que está:

- **Las etiquetas van en múltiplos de cuatro.** `etiquetas()` pinta cada trazo de
  su color y lee la capa; con alfa premultiplicada el antialias desplaza el valor
  en uno o dos y una etiqueta contigua se leía como otro trazo pegado (70 de 75).
- **El halo se alarga en los cabos** lo mismo que a los lados: un cabo apoyado
  contra un cuerpo lo tocaba.
- **La horquilla.** En un vértice con giro de casi 180° la banda hace punta y el
  halo, que solo ensancha a los lados, no la cubre por delante. Un disco de halo
  en cada vértice *interior* lo cierra; en los cabos no, que dejaba un mordisco
  redondo donde el original corta a escuadra.
- Y el control: `halo0` (el pelo del pintor a 0,4 g) dispara 56 de 60; `pelo0`
  parcheaba el campo, que ya no se publica, y se retira del bloque.

## Decimoquinta vuelta: la mano en el pintor, y las reglas del autor

Lo que el autor fijó mirando las hojas, y que manda sobre cualquier medida:

- **El grosor es homogéneo** en toda la obra, salvo la variación mínima natural de
  cada trazo (±4 %). Había metido piezas un tercio más gruesas: fuera.
- **Las esquinas son vivas, nunca curvas.** Probé achatar la punta del inglete y
  redondear el eje: fuera las dos cosas. `ESQUINA = 0`.
- **Nunca un giro en torno a sí mismo**: el trazo no vuelve sobre su propio
  cuerpo a un pelo. Las úes existen, pero abiertas.

Y la mano, en `pintarHalo`, con su propio `Rng` sembrado aparte (`manoSeed`) para
que la composición no cambie con ella:

- cada costado de cada pieza ondula despacio y por su cuenta (dos senos, amplitud
  `MANO_VIB` = 0,03 W, ondas de 2–4 anchuras). El halo lleva además el tope de esa
  ondulación, porque el vecino ondula por su cuenta y sin eso se metía en el pelo
  (`pelo.js` cantó 8 de 75).
- el **pelo fundido** —un tramo de una anchura donde el halo no corta— está escrito
  (`params.funde`) pero **apagado**: rompe a propósito la regla de la familia y
  `pelo.js` lo canta, que es lo que tiene que hacer. Si se enciende, la obra no
  promete la regla.
- el control `halo0` se reescribió para la firma nueva del pintor.

Fuera del repo sigue el prototipo del **paseo que rellena**: silueta sobre rejilla
de paso W + g, un paseo que no se cruza y crece por los dos cabos, con espina
(el primero, largo), úes (dos giros al mismo lado, nunca tres), una ventana grande
antes de pasear, y la anchura derivada del número de celdas. Es la base del bloque
que viene; lo siguiente es probar espesores y fijarlos por tipo.

## Decimosexta vuelta: el paseo que rellena, en producción para el bloque y el haz

Lo que el autor fue fijando sobre las hojas, y que el modelo cumple por
construcción (están en `tramarPaseo`):

- **Progresivo**: un trazo —la espina, larga— y los demás nacen alrededor y
  crecen por los dos cabos hasta cubrir el porcentaje de lienzo que pide el tipo.
- **El margen se homogeneiza en todo el cuadro**: es la rejilla de paso W + g.
- **Grosor homogéneo** (±4 %), **esquinas vivas**, y **nunca un giro de 180°**: el
  giro que repetiría el lado del anterior no existe como opción; si el otro lado
  no cabe, el trazo acaba ahí.
- **Ni rectas exactas ni 90° exactos**: un campo lento común curva todo a la vez
  (así las vecinas se mueven juntas y el margen no cambia), cada pieza gira ±3° y
  cada vértice se desvía ±0,08 W; los ángulos quedan en unos 82–98°.
- **Ramas**: una de cada dos piezas se abre en perpendicular, de la misma tinta,
  con una rama de 2–4 celdas. Salió del análisis de la referencia 2 (14 piezas,
  3–4 bifurcaciones, siempre perpendiculares desde el costado de un tronco, rama
  corta que acaba al aire). El esqueleto automático mete uniones falsas en cada
  esquina; el recuento se hizo a ojo sobre la máscara numerada.
- **Interés y asimetría**: un lado del cuerpo es el denso y el otro el abierto; la
  ventana grande se abre hacia el abierto y ahí se retiran más piezas. Dosificado:
  una primera versión tiraba la mitad de la obra. El cuerpo es uno (el grupo
  conexo mayor), salvo que quedarse con él tire más de un tercio.
- **Se traban**: el corte se elige para que cada pieza lleve un codo.

Lo que se probó y se quitó: una **dirección dominante** (rachas largas en un eje y
cortas en el otro) daba troncos apilados; el bloque es isótropo. Y el relleno por
celdas **no es el modelo del recinto**: con trazo fino sale laberinto, no meandros.
El recinto lleva marco en U y el interior en eses colgadas de la pared de enfrente,
que es lo que viene. La travesía no es relleno y sigue con su modelo.

Espesores, probados con el mismo motor: 0,10 del lado para el bloque (el que lee
como la referencia 2), 0,065–0,085 para el haz; a 0,045 ya es laberinto.

## Decimoséptima vuelta: el detector de solapes

El autor, con las hojas de los prototipos de travesía delante: «antes no había
solapes, ya habíamos dicho, creía que era algo que estaba superado». Tenía razón, y
el motivo de que volvieran es que el pintor de halo **convierte un solape en un
falso cruce**: fabrica un pelo entre dos tintas que se pisan, y a ojo parece que
una pasa por encima de la otra. La regla de la familia —no hay solape si no es cruce
claro— se cumplía por construcción en el paseo (rejilla) y había dejado de medirse.

`solape.js` la mide, **sobre la tinta**: cada trazo se pinta solo, sin halo, con la
mano publicada, y se cuentan los píxeles donde dos trazos distintos coinciden (más
de 0,15 W²; lo de menos es el filo). El ángulo entre los dos en el centroide del
solape dice si es cruce (≥ `CRUCE_MIN` − 8°, que la estimación en un trazo curvo
sale corta) o solape. Medir sobre los ejes cantaba el corte entre dos piezas de un
mismo camino, que tienen los ejes a un pelo cabo con cabo y no se pisan: por eso es
píxel. Control: `monta`, el desvío de vértices del paseo a 0,6 W.

Lo que cazó a la primera, en el estado que el autor había dado por bueno:

- en el **paseo**, 1 de 20: el giro de ±3° de la mano, en una espina de doce
  celdas, metía sus cabos en la vecina. Acotado a un cuarto de paso en los cabos.
- en el **calco**, 8 de 20 en el recinto: astillas del trazador tumbadas sobre otro
  trazo, un acompañante nuevo que se dobla sobre sí mismo en una esquina cóncava, y
  el cabo alargado que solo se comprobaba hasta el 80 %. Ahora, al cargar, de cada
  par que se pisa sin cruzarse se retira el más corto; se comprueba el alargamiento
  entero; y al final se vuelve a limpiar: fuera lo que se corta a sí mismo y, de cada
  par montado, el más corto. Queda un residuo de 2–3 de 60 por debajo de 0,45 W²,
  cabos que rozan al cuerpo que tienen delante.

Y lo que no entra: los prototipos de travesía y recinto de las dos vueltas
anteriores, que se construían a mano fuera de la rejilla y volvían a montar trazos.
Lo que venga sale del paseo, que es lo que cumple la regla por construcción.

## Decimoctava vuelta: núcleo, margen del pliego y el margen compartido

Tres reglas más del autor, mirando las hojas del paseo:

- **El margen del pliego**: a veces es salida (el trazo sigue y el borde lo corta) y
  a veces barrera (llega hasta él y gira en línea con el canto). Sobre la rejilla:
  en la mitad de las obras la silueta se empuja hasta uno o dos bordes; en una
  salida las celdas siguen un paso más allá del canto; en una barrera acaban en la
  fila a una anchura del canto, y el paseo, sin celda delante, gira y corre por esa
  fila. Si el borde se comiera más de un tercio del cuerpo, se cae. Una primera
  versión empujaba de más y dejaba obras de un trazo en una esquina.
- **Hay un centro.** «Hay como un núcleo muy marcado, y a partir de ahí empieza
  todo.» Una celda interior del lado denso; la espina pasa por ella, las tres
  piezas siguientes —el nudo— nacen pegadas con rachas cortas, y lo demás crece
  PROGRESIVO desde lo ya dibujado hacia fuera, con rachas largas, la ventana y las
  piezas retiradas lejos. Nacer lejos partía el cuerpo en dos.
- **Entre paralelos el margen es constante**: «la intención del margen es
  compartida; luego hay una pequeña vibración que es el signo manual». La
  ondulación del borde es un CAMPO del lienzo, el mismo para todos los bordes, así
  dos bordes enfrentados a un pelo reciben el mismo desplazamiento y el canal no
  cambia; encima, un temblor pequeño e independiente por costado (0,3 del campo,
  ondas de 1–2 anchuras), cuyo tope va al halo. Antes cada costado llevaba su fase
  y entre dos arcos de una misma pieza el pelo se abría y cerraba.

Y dos úes que el autor marcó en la hoja, con causa:

- una rama paralela a un brazo de su pieza cerraba una u. La rama solo sale hacia
  el lado del tramo recto donde el tronco NO tiene celdas.
- el primer paso de un paseo se contaba como giro, y al crecer por el otro cabo se
  espejaba ese codo fantasma: una de cada ocho piezas. `ues.js` cuenta sobre celdas y
  sobre ejes: 0 de 950 tras el arreglo.

El mismo motor, probado con el grosor de las referencias 1 y 3 (`PASEO.recinto`,
`PASEO.travesia`, solo con `modelo: 'paseo'` forzado): con trazo fino sale un
cuerpo denso sin marco ni flujo; con trazo gordo y borde siempre, salen barras que
giran en el canto pero sin la bifurcación ni la curva abierta del cartel. El
recinto y la travesía siguen con el calco en producción.

## Decimonovena vuelta: los ángulos vivos, la boca del cabo y el margen sin cuñas

Lo que decía Chillida de los ángulos, citado de memoria y sin fuente delante: que
el ángulo recto es un ángulo muerto, y que el de 89 o el de 91 es un ángulo vivo.
Medido en el calco de la referencia 2: las horizontales van a ±8°, las verticales
a 90 ± 12°, y los quiebros de 61 a 83° (mediana 77), abiertos en los dos sentidos
de giro. Se probó una rejilla de paralelogramos (todos los quiebros a 62–84°,
exactos) y se quitó: todo se inclinaba en el mismo sentido, como una cursiva, y
el cuerpo se volvía un haz. Lo que queda: la rejilla ortogonal deformada por un
campo lento de CIZALLA PURA (x según y, y según x: las paralelas se inclinan pero
no se separan), y en cada quiebro el paseo elige, cuando puede, el lado que el
campo abre (una zeta se abre entera si su brazo del medio se inclina hacia el lado
bueno). Con `ladeo` 0,28–0,42 W los quiebros quedan en 77–100 (mediana 89); más
cizalla abría más (55–105) pero volvían mordiscos y pelos cortos.

Y tres cosas que el autor vio en las hojas, cada una con su causa:

- **«Estos huecos no deberían ocurrir»**: cortes a mitad de un tramo recto, una raja
  entre dos celdas alineadas. En la referencia 2 no hay ninguno: cada pieza acaba
  donde el camino gira. El corte cae ahora justo antes de un codo (el más cercano
  al largo pedido, ±3 celdas), así el cabo da contra el costado de la siguiente.
- **«Ojo a los mordiscos»**: el halo del cabo, alargado un pelo por delante, con el
  eje inclinado por el campo entraba en cuña en el cuerpo de enfrente. Acortarlo
  dejaba cabos a menos de un pelo (`pelo.js`, 30 de 60): el campo inclina la boca y
  una esquina se acerca más que la otra. La solución es la del autor: **la boca
  del cabo se corta paralela al cuerpo que tiene delante** («casi rectangulares o
  con un poco de ángulo, nunca en inglete»). Cada cabo en te toma la dirección de
  ese costado como cara y se pone, por su eje, a W/2 + g del eje ajeno: el pelo mide
  g de esquina a esquina. `geo.caras` lo publica y `etiquetas()` lo respeta.
- **«Ese nivel de irregularidades en los márgenes no se ve en los originales»**:
  cuñas entre paralelas. Venían de la gubia (la deriva de anchura a lo largo de la
  pieza) y del temblor independiente por costado. En el paseo la gubia va fuera
  salvo que el panel la pida, el grosor por pieza es ±2 % y el temblor propio baja
  a 0,12 del campo.

Medido tras esto: pelo 1 de 60, solapes 0 de 60, úes 0 de 429, margen entre
paralelas mediana 1,01 canales.

## Vigésima vuelta: lo que dice la obra gráfica, y el espacio encerrado

Se buscó más obra y más pensamiento de Chillida (búsqueda web desde la sesión;
las páginas no se pudieron leer enteras, solo sus fragmentos: lo no verificado va
marcado). Lo que vale para el modelo:

- **El ángulo.** Lo que yo citaba de memoria («el recto es un ángulo muerto; el de
  89 o 91 está vivo») **no está documentado así**. Lo documentado: «tengo problemas
  con el ángulo recto; creo más en el gnomon de los griegos, el ángulo que hace el
  hombre con su sombra», y «no sabemos si ese ángulo tenía 90, 89 o 92 grados», con
  una geometría «orgánica, viva» (Sainsbury Centre, ficha de *Zeihartu IV*). Su
  nieto Mikel: el recto «no dialoga con ningún otro ángulo» (*Noticias de
  Navarra*, 2024).
- **El límite.** «El límite es el verdadero protagonista del espacio, como el
  presente, otro límite, es el protagonista del tiempo» (conferencia, 1988). «El
  espacio será anónimo mientras no lo limite» [sin fuente primaria].
- **La línea blanca no se dibuja**: «líneas gruesas en negro que, al ser colocadas
  unas cerca de las otras, dibujan entre sí líneas blancas» (Colección BBVA sobre
  *Inguru III*, 1968). Es el halo, dicho por otro.
- **El espacio encerrado es la figura**: los negros «encajan como piezas de un
  puzle, atrapan y encierran espacios» (BBVA sobre *Zeihartu II*, 1973); formas
  «casi laberínticas» (MGLC sobre *Gezna*, 1969).
- Las series de gráfica que importan: *Inguru* (1968), *Egokarri*, *Ikur* (1968),
  *Beltza I–V* (xilografías, 1969), *Gezna*, *Leku* (1969), *Aundi* (1970),
  *Zeihartu* (1973), *Euzkadi I–VII* (1975–76). *Gravitaciones* y *Lurra* no son
  grabados. Catálogo razonado: Van der Koelen, *Opus P.I–P.III*.
- Lo que el autor observó y está implementado (cruces solo en el borde, salida o
  barrera, núcleo denso y lado abierto) **no lo enuncia ninguna fuente**: es lectura
  nuestra. Del método en madera no hay nada accesible: que el pelo sea el surco de
  la gubia es hipótesis.

Y lo incorporado en esta vuelta:

- **La ventana tiene forma propia** (barra de 3–5 celdas, ele de dos brazos, o
  rectángulo de 2 × 3–4) y se apoya en el núcleo a 2–4 celdas, para que la espina y
  el nudo la bordeen y la cierren: el espacio atrapado como figura.
- **El cruce solo por encima de una pieza perpendicular**: pasar por encima de una
  paralela no es un cruce, es un trasvase (`solape.js` lo cantó a 1,38 W²).

## Vigesimoprimera vuelta: el límite como protagonista

«El límite es el verdadero protagonista del espacio» (Chillida, 1988). En el paseo
el contorno era un residuo del relleno: un blob. Ahora la silueta se decide antes
de rellenar y lleva una **bahía** (entrante rectangular de 1–2 anchuras de boca y
2–3 de fondo, nunca más del 35 % del cuerpo en ese eje, para no partirlo) y a veces
un **saliente** por el otro lado. Sin borde del pliego, el cuerpo se recentra tras
tallarlo.

Lo que se probó y se recogió: dos bahías profundas más la ventana más el relleno al
70 % dejaban cuerpos rotos en dos grupos y barras sueltas. Queda una bahía, el
relleno al 78 % y la retirada al 12 %: el contorno tiene entrantes y el cuerpo
sigue siendo uno.

## Vigesimosegunda vuelta: el borde recto, el contacto, y el recinto sobre el paseo

Tres reglas del autor más, y el recinto:

- **«Los que van por el borde son muy rectos, como si hubiese un límite.»** En las
  tres referencias. El campo que curva los tramos y la vibración se apagan junto al
  contorno del cuerpo (a una celda del exterior, nada; a dos, la mitad). El
  contorno es la regla y el interior, la mano.
- **Contacto**: en la referencia 2 casi todas las piezas tocan a dos o más vecinas.
  Una pieza que solo toca a una se funde con ella si son consecutivas del mismo
  camino (y la unión no hace una u), o se retira si es corta.
- **El grosor cambia la gramática** (probado con el mismo motor a 0,04, 0,065 y
  0,09 del lado): fino pide piezas de 8–20 anchuras colgando de un marco con una
  dirección dominante; medio es el bloque; grueso pide pocos trazos de borde a
  borde, que es la travesía y sigue con el calco.
- **Recinto sobre el paseo** (referencia 1), ya en producción: la rejilla no gira y
  la silueta es rectangular; el MARCO son las celdas del borde por tres lados, en
  orden, y solo si son contiguas (una celda que faltara partía el marco y la
  polilínea saltaba por dentro: los solapes de 6 W² que cantó `solape.js`). El
  cuarto lado es la abertura, y su fila y la siguiente quedan sin celdas: nadie
  cierra la caja. El anillo interior del marco está reservado: no se camina a lo
  largo de una pared, solo se entra o sale de él en perpendicular, y un paseo que
  nace en el anillo arranca hacia dentro. Los meandros nacen en la pared de
  enfrente y llevan rachas largas hacia la abertura y cortas en el otro eje: caen.
  Los cabos no se encaran contra el marco; los tocones junto al marco se retiran;
  el marco se pinta el último. `solape.js` 0 de 40, `pelo.js` 0 de 40.

Lo que le falta al recinto, en hoja: más meandros y más apretados en el nudo (la
referencia tiene unos diez colgando juntos), y algún trazo que se escape por un
costado del marco.

## Vigesimotercera vuelta: centros de gravedad, y el marco que no es una u

- **«El marco nunca es una u completa»**: en la referencia 1 es un trazo que nace
  dentro del cuerpo, sube por una pared, recorre el lado de enfrente de la
  abertura y baja por la otra pared una fracción; a veces solo hace un lado y el
  de enfrente. Las dos piernas arrancan entre el 30 y el 70 % de la altura y bajan
  entre el 15 y el 80 %. Los meandros nacen en un tramo contiguo de la pared de
  enfrente —el lado denso, elegido por obra— uno al lado de otro, y caen juntos:
  el haz. El otro lado queda vacío.
- **Centros de gravedad** (el autor: «hay un sitio donde se concentra la gravedad,
  uno, dos o tres; va dejando huecos y se aligera a medida que se aleja»). El
  núcleo es el centro mayor; con probabilidad hay un segundo y un tercero más
  flojos y lejos del primero. La densidad de una celda es la suma de campos que
  caen con la distancia (radio de 3–5 celdas), y decide dónde nacen los paseos
  (los más densos primero), hasta dónde se rellena (el paseo para cuando lo que
  queda libre es poco denso: los huecos quedan lejos de los centros) y qué se
  retira (más donde la densidad es baja). `params.centros` fija el número.
- Medido en los calcos, lo que distingue la referencia 3 de la 2: tramos rectos de
  5–14 anchuras (frente a 1–3) y quiebros de 25–55° encadenados sin rectas entre
  medias, más la bifurcación a mitad de camino. Gira menos de 90 y más seguido:
  una curva hecha de codos pequeños. El paseo sobre rejilla ortogonal no la
  produce; la travesía sigue con el calco hasta tener su gramática.

## Vigesimocuarta vuelta: la travesía sobre el paseo, oblicua

El autor: «la referencia 3 tiene como más cambios de dirección, o longitud de
trazo» y «ojo a la lógica de ángulos, muchos no son perpendiculares». Medido en su
calco: tramos de 5–14 anchuras y quiebros de 25–55° encadenados, sin rectas largas
entre medias, y la bifurcación a mitad de camino. Gira menos de 90 y más seguido.

La travesía es el paseo sobre una **rejilla de paralelogramos** de ángulo abierto
(`oblicua`: 52–70°), con giros solo hacia la diagonal abierta, así cada quiebro
mide ese ángulo. Esto mismo se probó para el bloque y se quitó porque allí todo se
inclinaba en cursiva; en la 3 es justo lo que hay: todos los brazos van en dos
direcciones oblicuas. La silueta es el pliego entero; dos bordes, el primero
siempre de salida; la espina nace en un borde de salida y cruza; 4–6 trazos de
9–20 celdas; la rama (la bifurcación) sale aunque el tronco tenga brazos hacia ese
lado —oblicua no es una u— y sigue 4–8 celdas. Los tres tipos corren ya sobre el
mismo motor; el calco queda en el harness solo para comparar.

Ángulos medidos en 30 obras: quiebros p10–p90 de 53 a 68°. `solape.js` 0 de 40,
`pelo.js` 1 de 40, úes 0 de 176.

Lo que le falta a la travesía, en hoja: a veces salen solo dos trazos y el cuerpo
se queda a un lado; el nudo donde los brazos se juntan no siempre existe; y la
barra que corre por el canto (la barrera) sale poco.

## Vigesimoquinta vuelta: referencia a referencia, la 1

El autor: «vamos referencia a referencia; analiza qué te falta de la 1, luego de
la 2 y luego de la 3». Medido en el calco de la 1 contra la hoja del recinto:

- **Los quiebros son de muchos ángulos**, 15–95° en los dos sentidos, y cambian
  dentro del mismo trazo; los nuestros eran todos de 90. La cizalla pasa a ser de
  REJILLA (cada fila se desplaza entera a lo largo de su dirección, con un
  desplazamiento que varía entre filas): dos vecinas de la misma fila se mueven
  juntas y la distancia perpendicular entre filas no cambia, así el margen sigue
  constante aunque los ángulos se abran. En el recinto no se apaga en el borde
  (el autor lo pidió para el borde del PLIEGO, y el marco se mantiene liso aparte).
  Se probó ondas de 2,5–4,5 anchuras y los meandros salían a garabato: quedan de
  6–10, y el ángulo se abre en pocos sitios por trazo, como en la referencia.
- **Jerarquía de largos**: en la 1 hay dos trazos de 24–31 anchuras, tres de 8–18 y
  el resto de 3–8. El recinto corta así: el marco y el meandro maestro enteros
  (18–30 celdas), tres medianos de 8–16 y el resto de 4–9.
- **Las rachas rectas son cortas** (1–4 anchuras entre quiebros, mediana 2,5): los
  meandros giran cada 2–5 celdas.
- **Más papel**: el cuerpo ocupa el 7–11 % del pliego, no el 10–16.
- El marco se mantiene **liso** (su eje no se deforma): es el límite.

`solape.js` 0 de 40, `pelo.js` 0 de 40, úes solo las del marco (una por obra, que
es una u por definición).

## Vigesimosexta vuelta: referencia a referencia, la 2 y la 3

**La 2**, medida en su calco contra la hoja del bloque: 14 piezas en un cuerpo de
14 × 10 anchuras; largos de 5–11 W; tramos rectos de 1–5 W; casi todas con 1–3
codos; quiebros de 60–97° en los dos sentidos; ninguna barra de 18 celdas. El
bloque pasa a rejilla más fina (W 0,062–0,075 del lado, 90–120 celdas), rachas de
1–4, espina de 9–12 celdas con codos, tres medianas de 7–9 y el resto de 4–7,
cuerpo más ancho que alto (1,3–1,55). Es lo más cerca de la 2 hasta ahora: piezas
con codo, encajadas, dos direcciones entrelazadas, un cuerpo. Falta aún más aire
dentro (la ventana grande y los pasillos de la referencia).

**La 3**, medida: tramos de 1–5 W, 4–5 quiebros por trazo de 25–90° en los dos
sentidos, rumbos que cambian a lo largo (no dos direcciones fijas), y la
bifurcación. Se probó volver a la rejilla ortogonal con cizalla fuerte de onda
larga y 3–4 trazos: sin oblicuidad se lee como tuberías, y se recoge. Queda la
rejilla de paralelogramos, que da codos de 53–68° y bifurcaciones. Lo que le
falta: que el rumbo cambie dentro del trazo (hoy todos los brazos van en las dos
mismas direcciones oblicuas), más aire, y el nudo donde los brazos se juntan.

**El aire del bloque, y lo que rompió.** Ventanas con forma y más grandes (barra
de 4–7, rectángulo de 2–3 × 3–5, ele de 4–6 + 3–4), `lleno` 0,74 y `retira` 0,12.
Al abrir la silueta hacia dos bordes opuestos el cuerpo se estiraba hasta
adelgazar la anchura a 0,046 del lado con 222 celdas, y el recentrado sólo
miraba si había borde, no en qué eje. Tres arreglos: suelo de anchura (0,9 del
mínimo del tipo), recentrado por eje —se centra en el eje que no toca borde— y
dos bordes opuestos se quedan en uno, al azar.

**Un control que no miraba.** `holgura`, el control de que el relleno de esquina
no se coma el pelo del vecino, llevaba saliendo 0 de 120 sin mirar nada: el
algoritmo publicaba la holgura por vértice en `geo.relleno` y dos líneas más
abajo el radio del campo, con el mismo nombre, la pisaba; `canal.js` y `toque.js`
leían un número donde esperaban un array y saltaban todas las cintas. Hoy va en
`geo.holgura`, el control dispara 128 de 128 y el sano sigue en 0. Es el caso
exacto que la cabecera de `mil.sh` avisa: un cero sin control no significa nada,
y este tenía control y seguía sin significar nada, porque el control tampoco
miraba. Se añade la configuración `campo` a la batería —el pintor que no es el de
producción— para que su código tampoco quede sin medir.

## Vigesimoséptima vuelta: la travesía que dobla, y lo que no aguanta la rejilla

**Lo que se probó.** La referencia 3 tiene rumbos que cambian dentro del trazo y
las bandas paralelas doblan juntas. Se intentó con lo que ya había: la cizalla
del campo lento, subida a 0,7–1,1 W con ondas de 14–22 anchuras. Las bandas
doblan juntas, sí, y se parece más — pero 26 de 80 obras con solape a 2°, y con la
cizalla pura (sin modulación a lo largo del eje) 41 de 80. El motivo es geometría,
no un ajuste: al doblar, las paralelas a una dirección se *trasladan*, y la
distancia entre dos trasladadas de una curva no es la de sus rectas. Un igualado
posterior del margen (cada vértice empujado hasta dejar D con su vecino paralelo)
bajó los solapes a 8 y luego, con tres celdas rectas mínimas entre giros, a 0 —
pero la composición se rompió por otro lado: cabos en cuña contra costados
oblicuos, trozos de dos celdas sueltos, hojas con una sola pieza. **Se retira**:
la rejilla no aguanta ese doblez en los contactos, y arreglar el margen a
empujones no arregla la composición. Si la 3 ha de tener ese doblez, no saldrá de
deformar la rejilla: saldrá de dibujar la curva maestra y sacar las demás como
*offsets* suyos, que es lo que hace la mano en el original. Eso es otro modelo,
y es decisión del autor si merece la pena.

**Lo que se queda, porque era error y no dirección:**

- **La boca iba al revés.** El cabo que da contra un costado se ponía a W/2 + g
  del eje ajeno… con el signo cambiado: `mueve = (dPerp − quiero)/cosA` doblaba
  el error del campo en vez de anularlo. En la rejilla ortogonal el error era
  casi cero y no se notaba; en la oblicua se notaba. Ahora anula, y la boca solo
  **avanza** si el camino está libre: entre el cabo y el costado puede haber el
  cabo de otra pieza casi colineal (recinto, 3°), y avanzar era pasarle por
  encima. Retroceder siempre se puede.
- **La esquina del cabo contra un costado oblicuo.** El cabo es cuadrado; contra
  un costado a 52–70° la esquina de dentro llega antes que el centro de la boca,
  (W/2)·sin del ángulo. Sin ese término, 8 de 80 travesías con solape a 50°. La
  boca retrocede y deja la cuña de aire de la referencia. El filtro de «a qué
  costado me encaro» baja de 60° a 37°.
- **La rama asomaba por detrás del tronco.** Su polilínea empieza en la celda del
  tronco y ese cabo se alargaba Pl/2 − g/2 como los demás: en la ortogonal, a ras
  del costado de enfrente, con el halo del cabo mordiendo medio pelo el canal del
  otro lado; en la oblicua, una V entera en el canal (seed 4260069136). Nace en
  el eje del tronco y el tronco la tapa.
- **Tres piezas al menos en la travesía**: `pedidos` pide tres, y `falta` elige
  otro intento si salen una o dos.

Medido tras retirar la cizalla fuerte, travesía sobre 80 obras: solape 0 de 80
(antes 1), pelo por debajo de g 2 de 40 (antes 3), y los tres tipos ortogonales
0 de 120. Batería entera: solape 0/208, pelo 0/50 por debajo, holgura 0/208 con
su control en 128/128, determinismo 64/64.

## Vigesimoctava vuelta: la hebra — un meandro maestro y sus paralelas

El autor, sobre la hoja anterior: «la referencia 3 está fatal; a la 1 le queda
mucho desde el punto de vista compositivo, quizá por ángulos». Mirada otra vez la
1 de cerca: lo que cuelga del marco no son escaleras a escuadra, son **meandros
con quiebros oblicuos** —35 a 60° respecto a la vertical— y cada vecino es una
**paralela exacta** del anterior, al mismo margen en todo su recorrido, con los
cabos escalonados. Eso no sale de una rejilla ni de deformarla (vuelta 27): sale
de dibujar un meandro y sacar los demás como paralelas suyas, que es lo que hace
la mano en el original. La 3 es el mismo gesto a otra escala.

**El modelo `hebra`** (`tramarHebra`, elegible en el laboratorio; producción
sigue en el paseo hasta que el autor lo vea):

- **El meandro maestro**: tramos verticales y quiebros oblicuos a uno y otro
  lado, con tramo horizontal a veces y barrido final hacia el lado que pesa.
  **Nunca un ángulo agudo**: el inglete de una paralela exterior crece con
  1/sin(θ/2) y a 45° una paralela a 4·D sacaba una púa de medio pliego. Tras un
  horizontal el quiebro sigue al mismo lado, entre dos quiebros hay siempre un
  vertical, y la deriva acumulada no pasa de 50°.
- **La paralela** (`paralela`): rectas desplazadas por tramo, vértices en sus
  intersecciones, esquinas vivas. Un tramo que se ha dado la vuelta es el bucle
  del lado de dentro y se quita su recta; dos rectas a menos de 12° no se cortan
  (se irían lejísimos) y se unen por el medio.
- **El recorte progresivo** (`recortar`): el marco va primero, luego cada haz; el
  trazo nuevo se corta donde su eje queda a menos de D de lo ya puesto y el cabo
  cortado avanza hasta dejar W/2 + g —la boca a un pelo—, **como mucho muestra y
  media**: sin tope, un cabo cortado por un vecino a 0,9 D seguía por papel libre
  un cuarto de pliego (25 de 50 obras con solape a 0°; con el tope, 0 de 150).
- **Recinto (1)**: marco de una sola tinta —pata izquierda, barra (partida a veces),
  pata derecha de largo distinto, nunca la U entera— y dos o tres haces de 2–5
  hebras colgando de la barra, el más denso al lado que pesa, cabos escalonados.
- **Travesía (3)**: una hebra maestra que cruza el pliego con tres a cinco quiebros
  abiertos, una paralela que la acompaña solo un tramo (40–75 %, cabos dentro),
  un afluente recto que entra por un costado y muere en ella a un pelo, y la barra
  del canto a veces. Vertical o transpuesta.

Medido: solape 0 de 150 (recinto, travesía, recinto apaisado), pelo 0 por debajo
de g en 60, determinismo 24/24. Configuraciones `hebra-rec`, `hebra-tra`,
`hebra-apais` en la batería.

**Lo que le falta, a ojo:** en la 1, los haces se quedan separados y en el original
se entrelazan abajo; en la 3, el nudo donde el afluente muere en la maestra es
una te limpia y en el original la hebra se abre (bifurca) — la rama sale del
mismo gesto. Y decidir si pasa a producción.

## Vigesimonovena vuelta: las tres referencias leídas a fondo, y la 3 rehecha

El autor: «analiza cada uno contra su referencia… especialmente la 3, creo que no
estamos acertando, para nada». Lectura a tamaño completo, trazo a trazo. Lo que
hay en cada original, lo que teníamos y lo que se ha hecho.

### Referencia 3 (Múnich 1972) — lo que hay

1. **Tres bandas verticales paralelas** bajan juntas desde la zona de la barra de
   arriba: una espina y dos compañeras a su izquierda, a un pelo entre sí. No son
   una hebra con un afluente: son un **haz** que luego se deshace.
2. **La bifurcación es una separación**: las dos compañeras giran a la izquierda
   y salen por el borde como **dos brazos paralelos** (pelo entre ellos); la
   espina sigue sola hasta abajo. Al otro lado, **uno o dos brazos paralelos**
   salen de la espina en diagonal ascendente y mueren en el borde derecho.
3. **Dos barras rectas por los cantos**, arriba y abajo, que **nacen a medio
   pliego** (no cruzan entero) y van hasta el borde derecho. La espina las
   **cruza por encima**: pelo a sus dos lados, la barra partida.
4. **Casi nada acaba en el aire**: todo sale por un borde o muere contra una
   barra. Los cabos libres son dos, y son cabos de barra.
5. **Las bandas ondulan**, no son poligonales: ±15–25° de deriva continua con
   un quiebro de ~45° por banda; los filos son irregulares (mano), las esquinas
   vivas.
6. **Grosor 0,10 del ancho, uniforme. Pelo de 0,03 W**: la mitad del que
   usábamos (0,06–0,09).
7. **Aire**: ocupación ~35–40 %, con cuatro grandes vacíos (arriba-izquierda,
   centro-izquierda, abajo-izquierda, abajo-derecha). El peso, arriba-derecha,
   donde el haz se abre.

**Lo que teníamos**: una hebra diagonal con quiebros, un afluente recto, una barra
entera. Nada de 1, 2, 3 ni 5. **Lo que hay ahora** (`tramarHebra`, travesía):
la espina entera con ondulación lenta de dos senos y un quiebro suavizado; una o
dos compañeras que son su paralela exacta en un tramo y giran hacia un costado
hasta el borde (la segunda, paralela de la primera entera, nace más abajo); cero,
uno o dos brazos al otro costado, en diagonal y hasta el borde, el segundo
paralela del primero; barras arriba (0,8) y abajo (0,5) que nacen junto a la
espina y van al borde contrario a los brazos. La espina va la **primera** y todo
se recorta contra ella: las barras quedan partidas con el pelo a sus dos lados
—eso es «cruzar por encima»— y los brazos nacen a un pelo de su costado (iba la
última y los brazos la pisaban: 13 de 50 con solape; primera, 0 de 150). Pelo
0,035–0,05 W.

**Lo que aún no está**: la segunda compañera a veces se queda en un muñón; los
brazos cortan a las barras formando cruces en te que el original no tiene (ahí
los brazos y las barras no coinciden en altura); y la ondulación es más
poligonal que la suya, que es de gubia.

### Referencia 1 (el recinto) — lo que hay

1. **Marco de una tinta**: barra arriba partida en dos (~45 %), pata izquierda
   corta con **gancho** hacia dentro, pata derecha más larga. Nunca cierra.
2. **Racimos de meandros paralelos** que cuelgan de la barra: tres racimos de
   3–5 hebras; cada hebra es la paralela exacta de su vecina. Quiebros oblicuos
   de 35–60° respecto a la vertical, tramos verticales de 1–3 W, horizontales
   cortos, y **barrido horizontal al final** hacia la izquierda.
3. **Los racimos se tocan y se entrelazan abajo**: el de la izquierda, el más
   denso, llega a la base y sus barridos pasan por debajo del central, que acaba
   más arriba. **La base es casi una línea**: los cabos de abajo se alinean.
4. Grosor ~0,035 del ancho del marco, el mismo en marco y hebras; pelo fino.
5. **Aire**: el rectángulo grande arriba-izquierda dentro del marco, y el hueco
   bajo la pata derecha. El peso, abajo-izquierda.

**Lo que teníamos** (paseo sobre rejilla): escaleras a escuadra, ningún quiebro
oblicuo, el marco en U, piezas sueltas. **Lo que hay ahora**: marco de una tinta
con gancho, racimos de paralelas exactas con quiebros de 35–60° (nunca agudos),
colocados **a una o dos D** unos de otros —no repartidos por la barra—, el
pesado hasta la base y los demás más arriba, las paralelas creciendo hacia
dentro del marco, cabos escalonados poco (0–2,5 W).

**Lo que aún no está**: los barridos del racimo pesado no pasan por debajo del
vecino con la claridad del original (el recorte los para antes); las hebras que
nacen de la pata, no de la barra; y las hebras del original son algo menos
regulares entre sí (dos de cada racimo cambian de quiebro).

### Referencia 2 (el bloque) — lo que hay

1. **Un cuerpo compacto** de 14 piezas, más ancho que alto, con el contorno
   exterior abombado: las piezas del borde **hacen** el contorno.
2. Piezas de 1–3 codos, largos de 5–11 W, tramos de 1–5 W; quiebros de 60–97°
   en los dos sentidos; algunas en **pi** (dos patas cortas). Cabos cuadrados,
   alguno oblicuo.
3. **Cada pieza sigue a su vecina**: contacto largo por el costado, pelo
   constante; dos direcciones entrelazadas.
4. **Una ventana grande** descentrada y dos o tres pasillos; ocupación ~60 %.
5. Pelo fino, ~0,04 W; grosor uniforme.

Es la que mejor está (el paseo sobre rejilla con cizalla moderada es casi esto).
**Lo que le falta**: el contorno abombado (hoy es la silueta del blob y queda
más recto), la pieza en pi, y el pelo más fino.

### Conclusión

Las tres obras son **haces**: bandas que corren juntas a un pelo y se separan, o
racimos de paralelas exactas. La rejilla sirve para la 2, donde las piezas son
cortas y el contacto es por costado; para la 1 y la 3, donde el gesto es la
**paralela que sigue a su maestra a lo largo de quiebros oblicuos**, hace falta
el modelo de hebra. Pendiente de que el autor decida si pasa a producción.

Medido: solape 0 de 150 en las tres configuraciones de hebra, pelo 0 por debajo
de g en 60, determinismo 24/24.

## Trigésima vuelta: dibujar las referencias, trazo a trazo, con atracción

El autor: «implementa el primer trazo de cada referencia y luego el resto, cada
trazo como una serie de puntos paralelizados o no, quizá con una gravedad entre
puntos; a ver qué conclusión sacas dibujándola». Hecho sobre los calcos
(`verificacion/gravedad.js`): el primer trazo se da; cada trazo siguiente es una
**cadena de puntos que solo conoce su inicio, su fin y lo ya dibujado** —avanza
hacia su meta y, si hay un trazo a menos de 1,5 D, sigue su tangente y un muelle
lo deja a D—. Se mide la distancia media de la cadena al trazo real, en D.

| referencia | trazos explicados (< 0,5 D) | los que no |
|---|---|---|
| 1 · recinto | 7 de 13 | la mitad derecha del marco (4,5 D), los maestros de cada racimo (1,2–1,7 D), dos cabos que giran solos |
| 2 · bloque | 9 de 13 | la pieza grande de abajo-derecha (1,4 D), la barra de arriba (0,8 D), la pieza interior que cambia de dirección (2,3 D) |
| 3 · travesía | 4 de 6 | la compañera exterior en su brazo (1,0 D) y el trazo que entra por la derecha y baja por la columna (1,0 D) |

Probado con alcance 1,5–3 D, seguimiento 0,6–0,95 y una gravedad de largo
alcance: los números se mueven poco y **los no explicados son siempre los
mismos**. Conclusiones, nuevas respecto a la vuelta 29:

1. **Dos clases de trazo, y nada más.** En las tres obras hay *maestros* —el
   gesto: el marco, el meandro que abre un racimo, la banda que cruza— y
   *seguidores*: trazos que, dado dónde empiezan y dónde acaban, **se explican
   enteros por seguir al vecino a D**. Son el 55–70 % de los trazos en cada obra.
   Los maestros hay que dibujarlos; los seguidores salen solos.
2. **Un seguidor se define por dos puntos.** No hace falta copiar la paralela
   entera: con el inicio (al lado del inicio del vecino, o en el marco, o en el
   borde) y el fin (el borde, la base común, o a la altura del fin del vecino) la
   cadena reproduce el trazo real a 0,1–0,4 D, quiebros incluidos. Eso es la
   «intención del margen compartida» del autor, hecha regla: la mano no copia la
   forma, sigue al vecino hasta donde quiere llegar.
3. **La bifurcación es un seguidor con otra meta.** En la 3, la compañera que
   baja con la espina y sale por la izquierda es una cadena que sigue mientras
   la meta queda delante y **se suelta cuando la meta tira hacia el lado**: la
   atracción local no la retiene. Sale a 0,4–0,6 D sin construirla a mano
   (vuelta 29 la construía tramo + brazo).
4. **Lo que la atracción no explica es exactamente lo que define cada obra**: en
   la 1 el marco y los arranques de racimo (cuántos, dónde, hacia dónde caen);
   en la 2 las tres piezas que hacen el contorno abombado y la ventana; en la 3
   el trazo que *entra* buscando la columna y la releva. La gravedad de largo
   alcance (tirar hacia el trazo más cercano estando lejos) **no** reproduce ese
   último: el trazo no va al vecino más próximo, va a la columna. Es una
   decisión, no una fuerza.
5. **El relevo.** El calco de la 3 lo deja claro: la «espina» no es un trazo,
   son dos que se turnan en la misma columna —uno entra por arriba y sale por la
   derecha, el otro entra por la derecha y sale por abajo— y corren juntos a D
   un tramo en medio. Es un patrón distinto de la bifurcación y no lo teníamos.

**Qué cambia en el generador.** La hebra construye los seguidores como
paralelas completas recortadas; la cadena con inicio y fin es más fiel —hace la
bifurcación y el escalonado solos— y es la siguiente pieza: `seguir(S, E, lo
puesto)` en `tramarHebra`, y los maestros como ahora. El relevo, como gramática
de la travesía. Y el bloque gana si sus piezas de contorno se dibujan como
maestros (tres) y el resto como seguidores: es lo que el calco dice que es.

## Trigésima primera vuelta: cuál es el primer trazo

El autor: «identificar el primer trazo es parte de la clave». Se mide
(`gravedad.js --primero`): se prueba **cada trazo del calco como primero** y los
demás se añaden uno a uno, siempre el que mejor se explica por lo ya dibujado.
El primero verdadero es el que deja más trazos explicados; el orden que sale es
un orden de dibujo posible.

**Referencia 1.** Primero: **el meandro de abajo a la izquierda** (t3 del calco),
el que baja con dos quiebros y barre en horizontal por la base hasta el límite
izquierdo del marco. Con él de primero salen 8 de 13 explicados y el error medio
baja de 0,78 (con el marco de primero) a 0,62. El orden: su paralela de arriba,
luego la siguiente, y así hacia arriba; **el marco llega el séptimo**, explicado
a 0,27 D por lo que tiene debajo. Es decir: el marco no engendra el cuerpo; el
cuerpo engendra el marco. Lo que fija el primer trazo son **la base y el límite
izquierdo**, y todo lo demás es seguirlo hacia arriba y hacia la derecha.

**Referencia 2.** **Da igual.** Cualquier pieza de primera explica 8 o 9 de 13,
y el error medio se mueve entre 0,35 y 0,61. El bloque es un sistema de
contacto mutuo: no tiene primer trazo, tiene regla. La mejor (t6, la ele de
arriba a la derecha) gana por poco.

**Referencia 3.** Primero: **el trazo que entra por el borde de arriba, baja por
la columna y sale por el borde derecho** (t3): una ele con el codo abierto en
dos quiebros, el único trazo que toca dos bordes. Con él: 4 de 6 explicados y
error 0,55; con la compañera de primera, 0,77–0,87. El orden: el trozo de barra
de arriba a la izquierda, **el relevo** (el que entra por la derecha y baja), la
barra de abajo, la barra de arriba a la derecha, y al final las dos compañeras
que salen por la izquierda, que son el segundo gesto (0,83 y 1,43 D).

**Lo común a 1 y 3.** El primer trazo **une dos límites** —la base con el canto
izquierdo del marco; el borde de arriba con el borde derecho— y tiene **forma de
ele**: un tramo largo, un codo oblicuo o en dos pasos, otro tramo largo. No es
el trazo más largo ni el más central: es el que **fija el sitio de la obra** en
el pliego. Después vienen sus paralelas (a un lado en la 1, a los dos en la 3) y
las barras, y lo último es el gesto que se separa.

**Para el generador.** El primer trazo de la 1 nace donde hoy acaba (la base):
el meandro pesado se dibuja de abajo arriba, con el barrido hasta el canto del
marco como arranque, y el marco se traza *después*, a D del cuerpo. En la 3 el
primer trazo es la ele que une dos bordes contiguos, con el codo abierto; las
compañeras y el relevo se le cuelgan. El bloque se queda como está: ahí el
orden no es la clave.

## Trigésima segunda vuelta: el primer trazo en el generador, y el seguidor exacto

Lo medido en las vueltas 30 y 31 pasa al modelo de hebra.

**Recinto, desde su primer trazo.** El meandro que baja hasta la base y **barre
por ella hasta el canto** del lado que pesa: nace a 0,35–0,5 del ancho del canto
para que el barrido sea largo, y no lleva tramos horizontales intermedios —uno
que se aleje del canto, la bajada y el barrido de vuelta hacen una U, la forma
que no existe, y las paralelas de dentro se colapsan en ella (7 de 50 con
solape)—. Sus seguidores nacen en la barra hacia el canto y apilan su barrido
encima, todos hasta el mismo canto. Los otros racimos, al lado contrario, bajan
menos. **El marco sale del cuerpo**: la pata del lado que pesa es corta y acaba
dos D por encima del barrido más alto, que es quien llega al canto; la del otro
lado, libre.

**Travesía, desde su primer trazo.** La **ele que une dos bordes contiguos**:
entra por un borde, baja por la columna ondulando, dobla con el codo abierto en
dos quiebros y sale por el borde de al lado (a veces con la subida en diagonal
del original). Después, en el orden que dio la medida: **el relevo** —la
paralela exacta de su brazo, por debajo, desde el borde hacia dentro, que donde
el brazo dobla sigue columna abajo hasta el borde de enfrente—, las **barras**
de los cantos, y las **compañeras**, una o dos, paralelas exactas de la columna
al otro costado, que nacen bajo la barra y giran justo antes del codo de la ele
para salir por su borde (la segunda, paralela entera de la primera).

**El seguidor, exacto.** Se probó la cadena de puntos con muelle tal como se
midió sobre los calcos. Decide bien *a quién* se sigue y *dónde* se suelta, pero
dibuja mal: redondea las esquinas, tiembla alrededor de D y el recorte la
trocea. Queda como instrumento de medida (`gravedad.js`); en el generador el
seguidor es **la paralela exacta del tramo que acompaña más una salida
explícita** (un quiebro de 40–55° y el camino a su meta). Es la misma
definición —inicio, a quién sigue, dónde se suelta, fin— con otra geometría.

**Dos arreglos del recorte.** El cabo cortado solo avanza si lo que lo cortó
está *delante*; si fue un vecino que pasaba a 0,9 D de lado no hay boca que
encarar, y los dos trozos avanzaban el uno hacia el otro hasta tocarse.

Medido: solape 0 de 150 en las tres configuraciones de hebra, pelo 0 por debajo
de g en 60, determinismo 24/24; solape y pelo en las diecinueve configuraciones,
0 con sus controles disparando.

## Trigésima tercera vuelta: la paralela es una racha, no un trazo; centros y ocupación

El autor: «las paralelizaciones son relaciones entre puntos de trazos
subsiguientes, pero pocas veces todos los puntos son paralelos. Si no, estás
dibujando trazos completamente paralelos en todo su recorrido, son repetidos, no
tiene sentido. Y revisa la lógica compositiva analizando centros de densidad que
generen gravedad; la atracción entre puntos es otro factor. Habría esas dos
variables, y quizá una adicional de % del canvas relleno».

**Medido** (`verificacion/paralelo.js`; una muestra va paralelizada si el tramo
ajeno más cercano corre a menos de 30° y a 0,75–1,4 D):

| | largo paralelizado | rachas (W) | vecinos por trazo | trazos > 90 % | ocupación |
|---|---|---|---|---|---|
| calco 1 · recinto | 65 % | 3,3 – 4,0 – 5,5 | 2 a 4 | 5 de 14 | 52 % de su caja · 9 % del pliego |
| calco 2 · bloque | 53 % | 1,5 – 2,0 – 2,5 | 2 a 6 | 3 de 14 | 55 % de su caja · 24 % |
| calco 3 · travesía | 70 % | 7,5 – 10 | 1 a 3 | 1 de 7 | 36 % del pliego |
| hebra recinto, vuelta 32 | 80 % | 5 – 11,8 – 20,5 | 1 | **77 %** | 13 % |
| **hebra recinto, ahora** | 55 % | 2,0 – 4,0 – 6,3 | 1 a 3 | 14 % | 12 % |
| **hebra travesía, ahora** | 59 % | 3,3 – 6,0 – 7,8 | 1 a 2 | 17 % | 36 % |
| paseo bloque | 67 % | 1,5 – 3,0 – 4,5 | 1 a 3 | 31 % | 20 % |

El autor tenía razón con número: en la vuelta 32 tres de cada cuatro trazos del
recinto eran copias enteras de su vecino. En el original un trazo va pegado a
otro unas cuatro anchuras y **cambia de vecino o se va solo**.

**Las tres variables, en el recinto** (`crecer`, en `tramarHebra`):

1. **El enganche** (atracción entre tramos). El trazo crece por tramos; si pasa
   junto a uno puesto que corre casi paralelo (< 40°, a menos de 2,5 D) entra en
   diagonal a su paralela exacta, la sigue una racha de 3,3–6 W y se suelta
   hacia fuera con un quiebro. El siguiente enganche es con otro.
2. **La gravedad** (centros de densidad). Suelto, elige entre bajar, quebrar en
   oblicuo o barrer el rumbo que más lo acerca a su centro; llegado a él barre
   hacia el canto. Un centro pesado abajo, del lado del canto (el calco: la
   densidad máxima está en la esquina de abajo del lado que pesa), y a veces otro
   a media altura; arriba, dentro del marco, el vacío.
3. **La ocupación**. Se añaden trazos —colgando de la barra sobre la vertical de
   su centro, naciendo de la pata, o al costado de uno puesto— hasta llenar el
   40–54 % de la caja.

Sin ángulos agudos ni U (dos giros seguidos al mismo lado no pasan de 135°), y
cada tramo se comprueba contra lo puesto antes de añadirse.

**En la travesía** las compañeras y el relevo ya eran rachas (acompañan y se
sueltan). Se añade la ocupación objetivo (30–40 % del pliego): si falta, entran
seguidores parciales de 4–7 W por el costado libre de un trazo, que salen hacia
el borde. El centro de densidad es el codo de la ele: ahí giran las compañeras y
por debajo pasa el relevo.

**Soltarse de un vecino que está a un pelo.** Una esquina viva que se aleja saca
su inglete *hacia* el vecino: 0,04 W a 45°, 0,2 W a 90°, y el pelo de la travesía
es 0,07 W. Regla: primero un quiebro leve (12–18°) de algo más de una anchura,
y luego el giro grande. Y un tramo paralelo no acaba en un vértice del vecino:
se corta 0,6 W antes.

**El bloque** está sobre-paralelizado (67 % frente a 53 %, rachas de 3 W frente
a 2): es lo siguiente.

Medido: solape 0 de 150 en hebra y 0 en las demás configuraciones con halo (la
`sin-halo`, modelo libre de laboratorio, da 1 de 10 y ya lo daba antes);
determinismo 57/57. **Abierto**: en una de cada diez travesías el canal visible
baja a 0,8–0,9 g en alguna esquina (el halo del pintor no cubre el inglete
entero); la travesía sobre rejilla tenía el mismo nivel. El pelo se queda en
0,065–0,085 W; el del original (0,03) pide una mano con menos temblor.

## Trigésima cuarta vuelta: el bloque con las tres variables

El mismo crecimiento (`crecer`) con los números del calco de la referencia 2:

- **Enganche**: rachas cortas, de 1,5–2,6 W (el calco: 1,5–2,5), y luego suelto.
- **Gravedad**: dos o tres centros repartidos a lo ancho de la caja; la pieza va
  a uno y, llegada, a otro. Entre centros quedan las ventanas.
- **Ocupación**: 50–58 % de una caja de 14,6 × 10 anchuras, que es la del calco.

Lo propio del bloque: cuatro rumbos de una escuadra algo girada (±6° la obra,
±3° cada tramo), codos de 20–95° sin U, piezas de 6–12 W. **Solo la primera
pieza nace suelta**; las demás nacen al costado de una puesta —en la 2 casi
todo borde es un pelo, el aire está en las ventanas— y, acabado su largo, la
pieza sigue recta hasta dar con tinta si la hay a menos de 2,5 W: la boca a un
pelo, no un cabo en el aire. No tiene primer trazo (vuelta 31: da igual cuál).

| | largo paralelizado | rachas (W) | vecinos por trazo | piezas | ocupación del pliego |
|---|---|---|---|---|---|
| calco 2 | 53 % | 1,5 – 2,0 – 2,5 | 2 a 6 | 14 | 24 % |
| paseo (rejilla) | 67 % | 1,5 – 3,0 – 4,5 | 1 a 3 | 8,4 | 20 % |
| **hebra** | 65 % | 1,3 – 2,3 – 3,8 | 1 a 3 | 10,9 | 26 % |

Lo que se probó y no: nacer suelto junto a un centro una de cada cuatro piezas
(daba piezas sueltas con huecos desiguales, que la 2 no tiene) y más inclinación
por tramo (±7°: el bloque se deshilachaba).

Medido: solape 0 de 200 en las cuatro configuraciones de hebra, pelo 0 por
debajo de g en 80, determinismo 24/24. Configuración `hebra-blo` en la batería.

**Lo que le falta**: las piezas del original son más largas y con menos muñones
(aquí salen algunas de un solo codo); sigue algo sobre-paralelizado; y el
contorno del cuerpo es la caja, no el abombado que hacen sus piezas de borde.

## Trigésima quinta vuelta: el escalón de la esquina, y el bloque afinado

**El canal fino de la travesía era del pintor.** Llevaba tres vueltas abierto
(«0,8–0,9 g en una esquina de una de cada diez travesías») y se le echó la culpa
al ancho del pelo, a la variación de anchura y al temblor. Medido a doble
resolución salía *peor* (0,62 g), así que era geometría; y ampliado se ve: **el
canal hace un escalón en cada vértice**. La mano desplaza los filos de cada
tramo (el campo común y el temblor propio), pero la **cuña** que rellena la
esquina y el **disco** de halo del vértice se pintaban con la anchura nominal,
sin ese desplazamiento: en el vértice el filo saltaba lo que mide la mano, y con
un pelo de 0,07 W eso es medio canal. Ahora la cuña toma el desplazamiento del
filo de su lado y el disco se centra donde la mano ha llevado la banda. Además
el halo corta el canal más 0,35 px, holgura de trama.

Es un arreglo del pintor, común a todos los modelos. `pelo.js` dice ahora
**dónde** está el mínimo (`en x,y`), que es lo que permitió encontrarlo.

| travesía (hebra) | antes | ahora |
|---|---|---|
| a 760 px, por debajo de g | 3–7 de 40 (mín. 0,72–0,92) | 0 de 40 (mín. 1,01) |
| a 1520 px, mínimo | 0,62 | 0,80 |

A doble resolución queda un escalón en una de cada diez (seed 1753514820, en
0,672 · 0,732, entre las dos compañeras): abierto.

**Otros arreglos por el camino**, todos del modelo de hebra: la paralela une dos
rectas casi paralelas por el inglete exacto cuando comparten vértice (el punto
medio se quedaba corto D·θ²/4); ningún tramo de menos de media anchura llega a
pintarse (`sinCortos`: un tramo cortísimo con otro rumbo es un escalón en el
filo); y la columna de la ele no deja un punto a una décima de anchura del codo.

**El bloque.** Piezas de 8–15 W (antes 6–12) y mínimo de 3,5 W; **contorno
abombado**: la caja es una superelipse de exponente 3,5 con el centro algo
corrido, no un rectángulo; y las **puntas de flecha** fuera: una cola de menos
de 1,2 W tras el último quiebro —el quiebro de entrada a un enganche que no tuvo
sitio— se quita.

**La travesía.** Un seguidor parcial solo entra si queda de una pieza y su cabo
sale del pliego o muere contra tinta: casi nada acaba en el aire.

Medido: solape 0 de 200 en las configuraciones con halo (la `sin-halo`, 1 de 10,
como antes); determinismo 60/60; pelo a 760 px, 0 por debajo en hebra. En el
modelo de rejilla queda un seed a 0,988 g; la versión anterior daba 0,964 en
otro seed del mismo tipo: es el mismo nivel, no una regresión.

## Trigésima sexta vuelta: el escalón, cerrado

Quedaba un escalón a doble resolución (0,80 g, seed 1753514820). Ampliado: un
filo recto, perpendicular al trazo, a media anchura del vértice. No era el disco
de halo (se probó quitándole el desplazamiento: seguía). Era **la cuña otra
vez**: la vuelta 35 le dio la mano del tramo que *llega*, pero la cuña empalma
por su otro lado con el tramo que *sale*, cuya mano en el vértice es distinta
—el campo se evalúa en b + n₂·h, no en b + n₁·h, y con ondas de 2–4 W media
anchura ya cambia—. Ahora cada lado de la cuña lleva el desplazamiento de su
tramo y la punta es el corte de los dos filos desplazados.

| pelo, mínimo sobre g | vuelta 34 | vuelta 35 | ahora |
|---|---|---|---|
| travesía hebra, 760 px | 0,72 | 1,01 | 1,11 |
| travesía hebra, 1520 px | 0,62 | 0,80 | 1,11 |
| las veinte configuraciones, 760 px | — | 0,988 | 1,107 |

Cero por debajo de g en todo, incluido el seed del modelo de rejilla que estaba
a 0,988: era el mismo defecto, más pequeño porque allí los giros son a escuadra
sobre puntos densos. A la escala de impresión (A2, 300 dpi) el escalón habría
medido unos 2,5 mm.

## Trigésima séptima vuelta: los tres formatos, y el trazo que no se anuda

**Los tres formatos.** El modelo de hebra solo se había mirado en cuadrado. En
apaisado y vertical la travesía recomponía (trabaja sobre el pliego), pero el
recinto y el bloque salían idénticos al cuadrado, centrados: su caja se medía
contra el lado corto. Ahora **la caja crece con el lado largo** (a la potencia
0,7: crece con el papel sin llenarlo): el bloque se ensancha en apaisado y se
alarga en vertical, y el recinto igual. Configuraciones `hebra-blo-h` y
`hebra-tra-h` en la batería.

**El trazo que no se anuda.** En un recinto vertical apareció una punta de
flecha: un trazo anudado sobre sí mismo. El crecimiento comprobaba cada tramo
contra los trazos puestos, pero el que crece aún no está entre ellos. Tres
reglas más en `crecer`: cada tramo queda a D **de su propio recorrido**; la
entrada a un enganche no puede ser un ángulo agudo ni cerrar una U; y si un
enganche —que copia al vecino— trae un giro de más de 100°, el trazo acaba en
ese vértice. En `pon`, el recorte ya no deja muñones de menos de 0,9 W en un
cabo. Medido sobre 540 obras (tres formatos × 60 × tres tipos): **0 trazos que
se crucen a sí mismos**; giros de más de 97°, 6 de 2.328 en el recinto y 0 en
bloque y travesía.

Eso quitó enganche al recinto (44 % paralelizado); se recupera viendo vecinos
hasta 3,5 D y naciendo más veces al costado de un trazo puesto: 52 %, rachas de
4,0 W de mediana (el calco: 65 % y 4,0).

Medido: solape 0 de 220 con halo, pelo 0 por debajo de g en las veintidós
configuraciones (mínimo 1,107), determinismo 44/44.

## Trigésima octava vuelta: el recinto, leído otra vez — un nudo y sus abanicos

El autor: «referente 2 y 3 bastante conseguidos, el 1 no tiene buena pinta».
Ampliada la referencia 1 hasta ver cada banda, la lectura que venía usando
estaba mal desde la base, y la vara de la paralelización no lo decía:

| | lo que hacía | lo que hay |
|---|---|---|
| del marco | ocho o diez hebras colgando de la barra, una cortina | **un solo trazo**: la barra dobla en el centro y baja al nudo |
| el cuerpo | meandros verticales | **un nudo** en la mitad de abajo, y abanicos que barren a los dos lados hasta los límites del cuadrado |
| el trazo | un meandro vertical y sus vecinos | **una ele**: baja con las demás verticales y dobla en chaflán para barrer; arriba corre con unas vecinas, al barrer con otras |
| lo que asoma | — | los cabos de arriba de las verticales, escalonados en el vacío |
| el peso | pelo de 0,16–0,24 W: alambre | pelo de 0,11 W y W = 0,063 del cuerpo: **masa** |

**La gramática nueva** (`tramarHebra`, recinto; en coordenadas canónicas, y
`lado` la espeja):

1. **Marco A**: (diagonal hacia el nudo) + pata + barra hasta el centro + **la
   bajada** en zigzag hasta 1,5 D por encima del nudo. Una sola tinta.
2. **Marco B**: el resto de la barra, la otra pata y, a veces, un gancho.
3. **Las eles**: una vertical maestra en zigzag; dos o tres doblan al lado
   grande y una o dos al otro, anidadas a D, con el cabo de arriba escalonado.
   Cada una es vertical + chaflán + barrido en zigzag hasta el límite.
4. **Bandas sueltas** bajo las eles del lado grande: acompañan al barrido una
   racha; la última, tras 4–6 W, se va por su cuenta bajando.
5. Una o dos sueltas al otro lado.

El recinto deja de usar el crecimiento por enganche (queda para el bloque).

**Lo que se probó por el camino**: verticales y abanicos como piezas separadas
(se leía la masa, pero el 68 % de los trazos eran paralelos enteros: otra vez
trazos repetidos); con las eles baja al 55 %. Y un fallo propio: separar el
barrido de la ele filtrando por altura lo troceaba, porque el zigzag sube y
baja.

Medido: 0 giros de más de 97° salvo 1 en 1.594 trazos, ningún trazo se cruza a
sí mismo, solape 0 de 220 con halo, pelo 0 por debajo de g a 760 y a 1520 px,
determinismo 44/44. Tres obras de 110 salen con el pelo por debajo de 3 px a
760 px (aviso de `pelo.js`: ahí manda la trama).

**Lo que le falta, a ojo**: los barridos son más largos y rectos que los del
original, que zigzaguea más y con bandas más cortas; el nudo es limpio y el
suyo se enreda (bandas que suben, bajan y se relevan); las verticales no
siguen por debajo del nudo hasta la base; y sigue habiendo más trazos
paralelos enteros (55 %) que en el calco (5 de 14).

## Trigésima novena vuelta: el recinto desde los catorce trazos del calco

El autor, sobre la 38: «aún lejos». En vez de mirar la foto, se leyeron los
catorce trazos del calco con sus coordenadas, en la caja de 17,5 × 16,2 W:

| trazo | largo | qué es |
|---|---|---|
| t0 | 32,6 W | **el marco A es un lazo**: baja de la barra al nudo en zigzag y, por el otro cabo, pata + diagonal + fondo + un gancho de 3,5 W que sube pegado a esa bajada. Casi cierra la ventana |
| t1 | 25,1 W | **el marco B entra**: barra, pata corta (0,25), gira hacia dentro y baja hasta el nudo |
| t8, t2, t10 | 4–18 W | **verticales entre las dos bajadas**, cabos de arriba a 0,33 · 0,38 · 0,44; t2 sigue hasta la base, las otras mueren en el nudo con un quiebro |
| t5, t13 | 8,6 · 3,1 W | **el nido bajo la pata de B**: una ele que baja a D de la bajada y sale al límite; una barra corta suelta |
| t3, t4 | 11,6 · 8,2 W | **eles que nacen EN el nudo**, bajan 2–4 W y barren al límite; anidadas, la de dentro más corta |
| t6, t11, t7 | 4,5–8 W | bandas que **entran desde el límite** hacia el nudo: una con un escalón, una corta en medio |
| t9, t12 | 4–5 W | **relleno bajo el nudo**: piezas cortas con un quiebro |

El error de la 38: hacía que las verticales de arriba fueran las que barrían.
En el original las verticales mueren en el nudo y las que barren nacen en él.

**La gramática** (`tramarHebra`, recinto) sigue esa tabla. Dos decisiones:

- **El centro es un haz a un pelo**: la bajada de A, tres o cuatro verticales y
  la bajada de B son paralelas entre sí (en el calco, seis verticales seguidas);
  cambia dónde empieza y dónde acaba cada una. Colocadas por coordenadas
  quedaban con aire entre ellas y se leía ralo.
- **Las eles de abajo se anidan hasta llenar**: tantas como quepan entre el
  barrido de fuera y la banda que entra desde el límite.

Medido: ningún trazo se cruza a sí mismo; 16 giros de más de 97° en 2.024
trazos (el empalme del brazo de B); solape 0 de 220 con halo; pelo 0 por debajo
de g; determinismo 44/44. Paralelizado 40 % (calco 65 %), rachas de 3,8 W
(calco 4,0), trazos > 90 %: 33 % (calco 36 %).

**Lo que falta, dicho claro.** La estructura ya es la del original, pero la
obra sale **rala**: va paralelizada al 40 % frente al 65 %, es decir, hay aire
donde el original tiene pelo. El nudo de abajo no se cierra —las bandas del
lado grande son cortas y sueltas—, las eles no siempre llegan al límite, y
falta la vuelta por abajo de t2 (baja, gira y sube antes de salir). Los seeds
2074, 3003 y 2259 son los que más se acercan.

## Cuadragésima vuelta: el nudo por columnas

La 39 salía rala. En vez de suponer por qué, se midió **cuánto de cada trazo
pedido llega a pintarse** (un `pon` instrumentado): el recorte se comía el 84 %
de las piezas sueltas y de relleno y el 44 % de las verticales, y en total se
pintaban unas 100 anchuras de trazo frente a las 147 del calco. No era un
ajuste: en el nudo se colocaban cosas a ciegas y chocaban.

El calco trae la regla que lo ordena: **abajo, cada trazo nace en la columna
donde arriba murió una vertical, a un pelo**. La ele de fuera (x = 0,45) está
bajo la primera vertical; la de dentro (0,39), bajo la bajada del marco.

`col(k)` es la columna k del haz central —la paralela de la bajada a (k+1)·D;
`col(-1)` es la bajada—. Arriba cada columna lleva su vertical, con el cabo
escalonado. Abajo:

- columnas −1 y 0: **las dos eles** que barren al lado grande;
- columna 1: **la vertical larga**, que no se interrumpe;
- columna 2: **una pieza de relleno** hasta cerca de la base;
- la **ele del nido** es la columna siguiente a la bajada de B (con zigzag
  propio chocaba con ella y se troceaba);
- los **barridos** que entran por debajo de B mueren contra el relleno;
- en el lado grande, tras las dos eles, **la banda que entra desde el límite**
  con su escalón, y luego más paralelas de la ele que `pon` recorta bajo ella
  (antes iban enteras y sus verticales troceaban la banda, que desaparecía).

| | vuelta 39 | ahora | calco |
|---|---|---|---|
| largo de trazo pintado, por obra | ~100 W | ~115 W | 147 W |
| trazos por obra | 9,8 | 12,5 | 14 |
| largo paralelizado | 40 % | 52 % | 65 % |
| racha mediana | 3,8 W | 3,8 W | 4,0 W |

Medido: solape 0 de 220 con halo, pelo 0 por debajo de g a 760 y 1520 px,
determinismo 44/44, ningún trazo se cruza a sí mismo; 20 giros de más de 97° en
2.369 trazos (el empalme del brazo de B).

**Lo que falta**: aún un cuarto menos de tinta que el original; el 54 % de los
trazos son paralelos casi enteros (calco: 36 %), porque las columnas son
paralelas exactas de una sola maestra; y la vuelta por abajo de t2.

## Cuadragésima primera vuelta: ningún trazo gemelo

El autor: «que sean paralelas en un tramo no importa, pero no quiere decir que
tengan que ser iguales. Haces muchas que son prácticamente gemelas, muchos
trazos que son gemelos, y en Chillida ninguno es gemelo, no hay dos trazos
iguales, y eso a nivel compositivo cambia muchísimo».

Es más preciso que la vara de la vuelta 33 (cuánto del largo va paralelizado):
lo que no existe es **dos trazos con la misma forma y el mismo tamaño, uno al
lado del otro**. `verificacion/gemelos.js` lo mide: dos trazos son gemelos si
*cada uno* corre paralelo *al otro* en el 70 % o más de su largo. Un trazo corto
pegado a uno largo no lo es, ni dos que comparten un tramo y se separan.

| | pares de gemelos por obra | trazos con gemelo | obras con algún par |
|---|---|---|---|
| calco 1 | 1 | 2 de 14 | — |
| calco 2 | 0 | 0 | — |
| calco 3 | 1 | 2 de 7 | — |
| recinto, vuelta 40 | 2,07 | 30 % | 54 de 60 |
| **recinto, ahora** | 0,27 | 4 % | 13 de 60 |
| travesía (hebra) | 0,20 | 9 % | 12 de 60 |
| bloque (hebra) | 0,52 | 11 % | 24 de 60 |

El recinto los fabricaba por construcción: las bandas de cada abanico eran
paralelas enteras de una maestra.

**Cómo los evita el original sin perder el pelo: el escalón.** En el calco, la
banda que entra desde el límite corre por un nivel, baja un escalón y sigue por
el de debajo; el hueco que deja arriba lo ocupa otra banda corta, y el de abajo,
otra que viene del otro lado. Todas a un pelo, ninguna igual.

**En el generador** (`carriles`, y el lado grande del recinto): los niveles de
un abanico son *carriles* —las paralelas de un barrido a j·D—; unas bandas
**cambian de carril** a medio camino (la ele de dentro sube del 1 al 2; la que
entra por arriba baja al de debajo; bajo el marco B, una baja del 0 al 1 y otra
sube del 3 al 2); y lo que queda libre de cada carril lo llena una banda que
`pon` recorta alrededor de los escalones. La regla: **nunca dos carriles
enteros seguidos**. En el haz central, las verticales alternan largo: una asoma
mucho y la siguiente poco.

Se probó partir cada carril en dos piezas enfrentadas: sin gemelos, pero las
piezas cortas se perdían en el recorte y la obra volvía a quedar rala.

Medido: solape 0 de 220 con halo, pelo 0 por debajo de g a 760 y 1520 px,
determinismo 44/44, ningún trazo se cruza a sí mismo. 12,8 trazos por obra,
48 % paralelizado.

**Pendiente**: el bloque tiene gemelos en 24 de 60 obras y su calco ninguno.

## Cuadragésima segunda vuelta: más largos e integrados

El autor: «sigue, más largos e integrados». Medido:

| | trazo mediano | cortos (< 4 W) | tinta por obra |
|---|---|---|---|
| calco 1 | 7,4 W | 14 % | 149 W |
| recinto, vuelta 41 | 6,1 W | 26 % | 113 W |
| **recinto, ahora** | 7,1 W | 24 % | 120 W |

El recinto estaba troceado: una vertical moría en el nudo y debajo, en la misma
columna y a un pelo, empezaba otro trazo. En el calco los trazos grandes del
cuerpo atraviesan dos zonas. Ahora:

- **la columna 0 es un solo trazo**: asoma arriba, cruza el nudo y barre hasta
  el límite del lado grande (unas 16 W);
- **la columna 1 es un solo trazo**: baja hasta la base y allí dobla en chaflán
  y barre al otro lado (sin la vuelta en U de t2: baja y sale);
- **la columna 2** baja de un tirón hasta un pelo por encima de ese barrido, y
  contra ella mueren los carriles que entran bajo el marco B;
- las demás columnas siguen muriendo en el nudo, cortas: el contraste.

El cuartil alto de largos pasa de 9,9 a 17,1 W. Los cortos apenas bajan: son
las piezas de carril, que el recorte deja pequeñas.

**El bloque, sin gemelos.** Su calco no tiene ninguno y él tenía 0,45 pares por
obra (21 de 60), siempre una pieza que nace pegada a otra y la copia. Ahora la
pieza nueva no entra si ella y una ya puesta corren paralelas la una a la otra
en el 65 % o más: **0 de 60**. De paso se acerca a su calco en paralelización
(59 % frente a 53 %; antes 65 %).

Medido: solape 0 de 220 con halo, pelo 0 por debajo de g a 760 y 1520 px,
determinismo 44/44, ningún trazo se cruza a sí mismo. Gemelos: recinto 0,23
pares por obra, bloque 0, travesía 0,20 (los calcos: 1, 0, 1).

## Cuadragésima tercera vuelta: zonas de densidad y zonas vacías

El autor: «queda definir mejor zonas de densidad y las que no».
`verificacion/densidad.js` rasteriza la tinta sobre la caja del cuerpo en una
rejilla de 8 × 8 y cuenta celdas **vacías** (< 10 %), **llenas** (> 70 %) y
**medias** (el gris: ni masa ni aire), el mayor vacío conexo y la ocupación.

| | vacías | llenas | medias | ocupación |
|---|---|---|---|---|
| calco 1 | 16 % | 30 % | 55 % | 47 % |
| recinto, vuelta 42 | 15 % | 17 % | 68 % | 45 % |
| **recinto, ahora** | 21 % | 17 % | 62 % | 43 % |
| calco 2 / bloque | 16 / 17 % | 27 / 30 % | 58 / 53 % | 50 / 49 % |
| calco 3 / travesía | 31 / 40 % | 19 / 26 % | 50 / 35 % | 36 / 37 % |

Bloque y travesía reparten masa y aire como sus calcos. El recinto tenía dos
problemas distintos:

**Una zona al revés.** En el calco la esquina de abajo del lado pequeño es
vacío puro (cuatro celdas a 0) y la vuelta 42 la llenaba: mandaba allí un
barrido por la base. En el original el trazo que sale a ese lado lo hace a
media altura, justo bajo la bajada del marco B.

**Las zonas, declaradas** en `tramarHebra`:

- *vacías*: la ventana del lazo; bajo la barra, entre las dos bajadas, por
  encima de los cabos; la esquina de abajo del lado pequeño. `vacios` es una
  lista de predicados y `recortar` no deja entrar a ningún trazo en ellas;
- *llenas*: el cinturón del nudo de lado a lado; todo el abajo del lado grande;
  el nido bajo la pata de B.

Y las columnas se reordenan: la 1 es la **quilla**, que baja recta casi hasta
la base; la 2 baja hasta el nivel del nido y **sale al lado pequeño** —ese
barrido es el cinturón de ese lado—; debajo queda medio carril pegado al nudo y
luego nada. En el lado grande, la banda que entra desde el límite lo hace **al
nivel del fondo del lazo**, por el triángulo entre el límite y su diagonal, baja
un escalón y sigue por el carril más alto (el t6 del calco): llena la fila que
quedaba en gris bajo el lazo.

**Le falta masa.** Mismas vacías, la mitad de llenas. Se buscó la causa
midiendo, y dos hipótesis resultaron falsas (se dejan dichas): que la paralela
lejana de un zigzag se deformara —los carriles se encadenan ahora, cada uno
paralelo del anterior, pero no era eso— y que la limpieza de vértices
desajustara carril y trazo —tampoco—. Lo que había: los carriles **sí** estaban
ocupados, por las bandas con escalón; lo que quedaba en blanco eran los restos
a cada lado del escalón, de unas dos anchuras, descartados por cortos. Se
conservan desde 1,4 W, salvo que sean gemelos de un trazo puesto. Aun así las
celdas llenas no suben: el cuerpo de abajo tiene cuatro o cinco niveles donde el
original tiene seis, y es la siguiente cosa a mirar.

Gemelos tras esta vuelta: 0,02 pares por obra (1 de 60). Solape 0 de 220 con
halo, pelo 0 por debajo de g a 760 y 1520 px, determinismo 44/44.

## Cuadragésima cuarta vuelta: núcleos sin aire, y salir en haz

El autor: «es raro que haya trazos inconexos; en la mayoría de los grabados hay
espacios sin aire donde se concentran muchos trazos (alta densidad, aunque puede
que con algún huequillo) y de ahí salen para fuera. En cada cuadro puede haber
uno o más de un espacio de alta densidad, y su superficie es variable».

`verificacion/conexion.js` mide tres cosas: si los trazos se tocan (ejes a menos
de 1,35 D), **cuánto del largo de cada trazo va a un pelo de otro** (contacto), y
los **núcleos**: manchas conexas de celdas llenas en rejilla de 12 × 12.

| | contacto mediano | núcleo mayor | núcleos | de una pieza |
|---|---|---|---|---|
| calco 1 | 100 % | 33 % de la caja | 3 | sí |
| calco 2 | 100 % | 53 % | 1 | sí |
| calco 3 | 96 % | 34 % | 1 | sí |
| recinto, vuelta 43 | 74 % | 16 % | 3,2 | 51 de 60 |
| **recinto, ahora** | 85 % | 17 % | 3,4 | 59 de 60 |
| bloque (hebra) | 72 % | 37 % | 2,4 | 60 de 60 |
| travesía (hebra) | 53 % | 23 % | 2,3 | 60 de 60 |

La lectura del autor es exacta y la medida la afina: los trazos generados casi
siempre se tocan en algún punto —no están sueltos del todo—, pero **solo una
parte de su largo va acompañada**. En el original un trazo va a un pelo de otro
prácticamente entero: cuando sale del núcleo hacia fuera, **sale en haz**, con
otro al lado. Aquí salían solos y cruzaban el blanco. Y el núcleo, que en el
original es una mancha grande, aquí son tres o cuatro pequeñas.

**En el recinto:**

- **Salir en haz.** Al lado pequeño salen ahora dos trazos juntos: la ele del
  nido y, un carril por debajo de su barrido, la columna 2, que dobla, pasa bajo
  el cabo del marco B y sigue pegada a ella hasta el límite.
- **Nada corre solo** (`podar`): los cabos que siguen por el blanco sin nadie a
  un pelo se recortan hasta dejar como mucho 2,5 anchuras libres —lo que asoma
  una vertical por encima de sus vecinas—; un trazo que no toca a nadie se
  quita. El marco no se toca.

Medido: solape 0 de 220 con halo, pelo 0 por debajo de g a 760 y 1520 px,
determinismo 44/44; gemelos 0,08 pares por obra.

**Lo que falta, y es lo principal.** El núcleo sigue siendo la mitad del del
original (17 % frente a 33 %): la masa está repartida en manchas pequeñas en vez
de concentrada. Y **la travesía y el bloque tienen el mismo problema de
contacto** (53 % y 72 %): en la travesía los brazos salen solos al borde. La
regla —núcleo denso, y lo que sale, sale acompañado— hay que llevarla a los
tres tipos como principio de construcción, no como recorte al final.

## Cuadragésima quinta vuelta: el contacto como regla, en la travesía y el bloque

El autor: «en el referente 1 hay dos zonas, en el 2 hay una marcada y otras dos
medias, y en el 3 hay una. Más o menos, a modo orientativo. Prácticamente no hay
trazos sueltos, inconexos. Los solapes deben suponer un % alto de cada trazo.
Será un rango».

Lo que el autor llama solape es lo que `conexion.js` mide como **contacto**: la
parte del largo de un trazo que va a un pelo de otro. Trazo a trazo, los calcos:

- calco 1: 23 · 49 (los dos marcos) y el resto 88–100;
- calco 2: 100 ×9 y cinco entre 39 y 88;
- calco 3: 98 · 96 · 86 · 100 (los cuatro trazos principales) y 19 · 39 · 100
  (las tres barras de canto).

La regla tiene excepciones que el original enseña: **el marco y las barras de
canto van solos**; todo lo demás va acompañado casi entero.

| contacto medio, por papel | antes | ahora | calco |
|---|---|---|---|
| travesía · primer trazo | 80 % | 90 % | 86–100 % |
| travesía · relevo | 70 % | 82 % | 86–100 % |
| travesía · compañeras | 77 % | 94 % | 86–100 % |
| travesía · barras | 16 % | 23 % | 19–39 % |
| bloque · mediana | 72 % | 79 % | 100 % |
| recinto · mediana | 85 % | 85 % | 100 % |

**Travesía: acompañar lo que va solo.** Antes de dar la obra por llena se busca
el tramo más largo de cualquier trazo principal que no tiene a nadie a un pelo y
se le pone un acompañante en ese tramo, por el costado que esté libre. Un
acompañante no pasa de la mitad del trazo al que sigue —serían gemelos— así que
un trazo largo y solo recibe dos, en tramos distintos. Las barras no se
acompañan. Gemelos: 0,20 pares por obra, como antes (el calco tiene uno).

**Bloque: un núcleo marcado y uno o dos medios.** Los centros de densidad dejan
de pesar igual: el primero atrae el 55 % de las piezas. El paso suelto de una
pieza prefiere el rumbo que acaba a un pelo de otro trazo antes que el que sale
al blanco, y `podar` recorta los cabos que se van solos más de anchura y media.
Celdas llenas 32 % (calco 27 %), gemelos 0,07 pares por obra.

Medido: solape 0 de 220 con halo, pelo 0 por debajo de g a 760 y 1520 px,
determinismo 44/44.

**Lo que falta.** El tamaño del núcleo: recinto 17 % de la caja frente a 33 %,
bloque 36 % frente a 53 %, travesía 24 % frente a 34 %. En los tres la masa
existe pero partida en dos o tres manchas; en el original es una mancha grande
por núcleo. Y el bloque sigue a 79 % de contacto.

## Cuadragésima sexta vuelta: el tamaño del núcleo del recinto — tres intentos que no

Objetivo: el núcleo mayor del recinto mide el 17 % de la caja y el del calco el
33 %. Un mapa de celdas llenas (12 × 12) del calco frente a la frecuencia en lo
generado enseña dónde: **en el calco la mitad de abajo es una sola mancha de
lado a lado** (del límite del lado grande hasta tres cuartos del ancho, del 55 %
de la altura hasta la base); aquí son dos —el haz central y la esquina de abajo
del lado grande— con un hueco entre ellas, bajo el lazo, y el fondo bajo el nudo
vacío.

Se probaron tres cosas, se midieron y **se retiraron las tres** (no mejoran el
núcleo y empeoran otra cosa):

1. **Sacar el barrido del lado pequeño desde la última columna** para que las
   de en medio bajen hasta la base. Núcleo 17 → 16 %; vuelven gemelos (0,08 →
   0,52 pares por obra): las piezas bajo el nudo se copian entre sí.
2. **Recortar el gemelo en vez de quitarlo** (pierde un tercio por un cabo), para
   no abrir huecos. Gemelos a 0, pero el núcleo no sube (15 %) y los trazos
   cortos pasan del 28 al 34 %.
3. **Subir el nudo** (del 60–66 % al 52–59 % de la altura) y poner cuatro o
   cinco columnas. Núcleo 14 %, tinta 113 → 108 W, y a la vista peor: menos
   verticales y más piezas rotas.

**Lo que se aprende.** El problema no es de parámetros. El recinto se construye
*trazo a trazo* —marco, columnas, eles, carriles— y la masa es lo que resulta de
que quepan; cada ajuste que llena un sitio rompe otro, porque el recorte y el
filtro de gemelos deciden al final. El original funciona al revés, y es lo que
el autor describió: **primero hay una zona sin aire, y los trazos son la manera
de partirla**. Para llegar al 33 % hay que construir así: fijar la zona densa
(su contorno y su superficie, variables), llenarla entera de bandas a un pelo, y
decidir después por dónde corre cada trazo dentro de ella —dónde dobla, dónde
hace el escalón, dónde acaba— y por dónde sale. Es una reescritura de la mitad
de abajo del recinto, no un ajuste, y queda para decidir con el autor.

Estado tras retirar: el de la vuelta 45 (contacto 85 %, núcleo 17 %, gemelos
0,08 pares por obra, solape 0 de 220, determinismo 44/44).

## Cuadragésima séptima vuelta: el núcleo primero

El autor: «sigue lejos, las zonas de densidad sin aire siguen sin existir de
manera evidente».

Primero se descartó lo fácil: **no es el ancho del pelo**. Con el canal a la
mitad (0,07 W) el núcleo mayor apenas sube en ninguno de los tres tipos (recinto
17 → 20 %, bloque 35 → 39 %, travesía 25 → 27 %).

Es estructural, y se hace lo que la vuelta 46 dejó propuesto, acotado a la zona
de abajo del lado grande del recinto: **la zona se define antes y se llena
entera; después se parte en trazos**.

- *La zona*: del límite del lado grande a la columna de la bajada, y del fondo
  del lazo a la base. Sus niveles son los carriles 1..n sobre el barrido de la
  ele de fuera, encadenados (cada uno paralelo del anterior).
- *Se llena*: todos los carriles, de punta a punta. Ninguna pieza se descarta
  por corta: el mínimo baja a 1,1 W, porque dentro de una masa una pieza corta
  no es una pizca suelta.
- *Se parte*: el carril 1 es la ele de dentro, con su vertical; entre el 2 y el
  3, un escalón y dos piezas que mueren contra él; el de arriba lo toma la banda
  que entra desde el límite al nivel del fondo del lazo y baja; los demás,
  enteros.

**Dos cosas que se probaron y no.** Partir *cada* carril en dos con los cortes
alternados: salen más gemelos (1,08 pares por obra), porque las piezas cortas se
parecen entre sí. Y desgemelar al final recortando un tercio: sumado a la poda,
vuelve a vaciar la zona. **En una zona sin aire, quitar o recortar por parecido
deshace la masa.** El calco tiene un par de gemelos con esta misma medida (sus
dos eles anidadas); aquí quedan 0,7 pares por obra y se aceptan.

| recinto | vuelta 45 | ahora | calco |
|---|---|---|---|
| contacto mediano | 85 % | 88 % | 100 % |
| trazos sueltos (obras) | 1 de 60 | 0 de 60 | 0 |
| núcleo mayor | 17 % | 18 % | 33 % |
| gemelos, pares por obra | 0,08 | 0,70 | 1 |

A la vista la zona ya es una masa cerrada con sus pelos. **La medida del núcleo
no sube** porque esa zona es pequeña (unas 6 × 5 anchuras) y no llega a unirse
en una sola mancha con el haz central y con el nido: en el calco las tres cosas
son una. Falta la masa bajo el nudo y a la altura del cinturón.

Medido: solape 0 de 220 con halo, pelo 0 por debajo de g a 760 y 1520 px,
determinismo 44/44, ningún trazo se cruza a sí mismo.

## Cuadragésima octava vuelta: en la zona densa los trazos se entrelazan

El autor: «en la zona densa, los trazos torsionan y entrelazan como pueden».

La vuelta 47 llenaba la zona con bandas paralelas: un rayado. En el original,
dentro de la zona los trazos doblan y se encajan unos en otros hasta que no
queda sitio. Eso es exactamente lo que hace el **modelo de rejilla** (el paseo
que llena y se corta en piezas con codo), que es además el de producción. Se
midió apretado al máximo en el bloque, y sale el calco casi número por número:

| bloque | hebra (v. 45) | rejilla, antes | **rejilla, ahora** | calco 2 |
|---|---|---|---|---|
| trazos | 9,3 | 8,4 | 12,7 | 14 |
| contacto mediano | 79 % | 87 % | 98 % | 100 % |
| núcleo mayor | 36 % | 36 % | 53 % | 53 % |
| núcleos | 2,3 | 1,6 | 1,3 | 1 |
| ocupación de la caja | 49 % | 41 % | 51 % | 50 % |
| de una pieza | 60 de 60 | 38 de 40 | 40 de 40 | sí |
| gemelos, pares por obra | 0,07 | — | 0,68 | 0 |

**Lo que cambia** (`PASEO.bloque`): `lleno` 0,74 → 0,97 y `retira` 0,12 → 0,02
—la zona se llena y no se le quitan piezas—; tramos rectos más cortos (`racha`
1–3) y piezas más largas (`trozo` 5–11); y las ventanas pasan a ser
**huequillos** de dos a cuatro celdas (`hueco`), de una a tres por obra.

**Los gemelos, sin abrir la masa.** Un camino que llena la rejilla hace idas y
vueltas y al cortarlo salen filas de barras iguales: 2,25 pares por obra. No se
quita ninguna pieza —eso abre un hueco—: **se mueve el corte** entre la pieza
gemela y su vecina de camino, un tercio de su largo, de modo que una crece y la
otra mengua. Quedan 0,68 pares por obra con la masa intacta.

Medido: solape 0 de 220 con halo, pelo 0 por debajo de g, determinismo 44/44,
ninguna forma en U en 839 piezas.

**Consecuencia.** El motor de la zona densa es la rejilla, no las paralelas. El
recinto y la travesía tienen que tomar de ahí su núcleo: una zona de rejilla
llena, con el contorno y la superficie de cada tipo, y los trazos que salen de
ella hacia el marco o hacia los bordes. Eso no está hecho.

## Cuadragésima novena vuelta: las tres referencias sobre el motor que les toca

El autor: «vamos mejorando, revisa las tres referencias».

Medido el modelo de rejilla (producción) contra los calcos, con la vara de
contacto y núcleo:

| | contacto | núcleo mayor | ocupación de la caja | de una pieza |
|---|---|---|---|---|
| calco 1 | 100 % | 33 % | 47 % | sí |
| recinto, rejilla antes | 65 % | 11 % | 38 % | 40 de 40 |
| **recinto, rejilla ahora** | 98 % | 36 % | 53 % | 40 de 40 |
| calco 2 / **bloque** | 100 / 98 % | 53 / 53 % | 50 / 51 % | sí |
| calco 3 | 96 % | 34 % | 36 % | sí |
| travesía, rejilla | 81 % | 31 % | 38 % | 39 de 40 |
| **travesía, hebra** | 77 % | 25 % | 39 % | 60 de 60 |

**Recinto.** Apretar la rejilla como en el bloque (lleno 0,93, sin retirar,
tramos rectos de 1–3, piezas de 5–11, huequillos) llenaba el marco entero: un
laberinto, 68 % de ocupación, ninguna ventana. Al recinto le hacen falta las dos
cosas. Se declaran las **zonas vacías antes de caminar la rejilla**: se quitan
dos ventanas —la grande de un lado y otra menor bajo la barra al otro— dejando
un corredor entre ellas por donde bajan las verticales; lo que queda es la zona
densa y se llena. Con zonas, el marco se abre por abajo. Pelo 0,13–0,17 W.

**Travesía.** La rejilla da paralelas en cursiva y un 43 % de trazos gemelos:
la travesía no es un cuerpo que se llena, es un haz que se deshace. Su
producción pasa al modelo de hebra (la ele que une dos bordes, el relevo, las
compañeras, las barras de canto, y los acompañantes de lo que va solo).

**Producción por tipo**: rejilla llena para bloque y recinto; hebra para la
travesía. El haz (el cuarto tipo) sigue en la rejilla sin tocar.

Medido: solape 0 con halo, pelo 0 por debajo de g, holgura 0 con su control en
110/110, determinismo 66/66.

**Lo que falta.** Recinto: las piezas salen pequeñas y muchas (16 a 25 trazos
frente a 14, con el pelo por debajo de 3 px a 760 en algunas obras); la zona
densa es más ortogonal que la del original, que barre en oblicuo; el marco hace
todavía una U en 21 de 1.696 piezas (ya lo hacía antes: 22 de 840); y 0,65
pares de gemelos por obra. Travesía: núcleo 25 % frente a 34 %.

## Quincuagésima vuelta: afinar el recinto

El autor: «falta un poco, afina». Tres cosas señaladas en la vuelta 49:

- **El marco ya no es una U.** Con las dos patas lo era (21 de 1.696 piezas). El
  calco lo resuelve partiendo la barra: una pieza es pata + media barra, la otra
  media barra + pata, a un pelo. Se parte entre el 35 y el 65 % de la barra.
  Úes: 0 de 1.233.
- **Piezas más grandes y menos.** Menos celdas y más gordas (150–200, anchura
  0,031–0,038) y piezas de 7–14 celdas.

| recinto | vuelta 49 | ahora | calco |
|---|---|---|---|
| trazos por obra | 16,1 | 11,2 | 14 |
| trazo mediano | — | 9,9 W | 7,4 W |
| cortos (< 4 W) | — | 9 % | 14 % |
| contacto | 98 % | 90 % | 100 % |
| núcleo mayor | 36 % | 42 % | 33 % |
| obras con pelo < 3 px a 760 | 8 de 50 | 1 de 50 | — |

Medido: solape 0 con halo, pelo 0 por debajo de g, determinismo 66/66.

Queda: ahora las piezas son algo más largas y pocas que las del calco; la zona
densa es a escuadra y la suya barre en oblicuo; 0,78 pares de gemelos por obra.

## Quincuagésima primera vuelta: el marco que nace de la zona densa, la bifurcación y los ángulos

Tres observaciones del autor, las tres medidas.

**1. «En la 1 no siempre hay arco ni empieza del extremo; nace de los trazos que
salen de la zona densa, pero no en el extremo necesariamente».** El marco del
recinto deja de ser un anillo trazado desde la esquina. Es la **prolongación de
un trazo que sube** de la zona densa por el corredor entre las ventanas, llega
arriba y dobla en barra hacia un lado —entera o solo un tramo—; si llega al
canto, a veces baja en pata. A veces otra pieza hace la barra del otro lado, a
un pelo. Sobre 200 obras: sin marco 63, una pieza 69, dos piezas 68. La orilla
de las ventanas que no es marco se quita de la rejilla: si se deja, los paseos
la llenan y vuelven a enmarcarlo todo.

**2. «No veo ningún trazo que bifurque en dos».** Cierto: 0,28 ramas por obra en
el bloque, 0,07 en el recinto, 0 en la travesía. La causa era la zona llena:
las ramas se colocaban en celdas libres junto al tronco y ya no queda ninguna.
En una zona sin aire la bifurcación **se funde**: el cabo recto (dos a cuatro
celdas) de una pieza que da en perpendicular contra un tramo recto de otra pasa
a ser rama de esta —una sola tinta, sin pelo—. Solo si el tronco no dobla hacia
ese lado a menos de dos celdas (ni U ni peine), y una por tronco. Ahora: bloque
1,05 por obra (en 71 de 100), recinto 0,54 (en 48 de 100). Úes en el bloque: 0.

**3. «Revisa los ángulos de las secciones, sigue todo horizontal o vertical».**
`verificacion/angulos.js` mide la desviación de cada tramo respecto a la
horizontal o la vertical y el giro de cada codo:

| | largo a escuadra (< 5°) | a más de 15° | codo mediano | codos a escuadra |
|---|---|---|---|---|
| calco 2 | 55 % | 6 % | 73° | 10 % |
| bloque, antes | 57 % | 5 % | 88° | 40 % |
| **bloque, ahora** | 39 % | 23 % | 79° | 4 % |
| calco 1 | 45 % | 31 % | 34° | 7 % |
| **recinto** | 75 % | 0 % | 89° | 56 % |
| calco 3 / travesía | 32 / 49 % | 35 / 30 % | 42 / 39° | 4 / 0 % |

En el bloque la rejilla pasa a ser de **paralelogramos** (`sesgo` 68–82°, hacia
un lado o el otro) y la cizalla baja (0,16–0,24): los ángulos salen del sesgo,
no de curvar. Queda algo pasado en inclinación de tramos.

**El recinto sigue a escuadra, y no se ha resuelto.** Se probó más cizalla
(0,3–0,8 W): apenas mueve los ángulos y trae solapes (8 de 30 con 0,55–0,8; 1
de 220 aún con 0,3–0,4); se retiró. Sus codos son de 34° en el original: no es
una rejilla girada, son quiebros oblicuos dentro del trazo, y eso pide que la
zona densa del recinto no sea una rejilla de cuadrados. Abierto.

Medido: solape 0 con halo, pelo 0 por debajo de g, holgura 0, determinismo 66/66.

## Quincuagésima segunda vuelta: cuántas secciones hay en cada ángulo

El autor: «saca el dato de cuántas secciones hay en cada ángulo y compara con tu
motor, veo mucho vertical y horizontal. Puede haber marco pero puede no llegar a
completarse entero».

`verificacion/secciones.js`: cada trazo se simplifica (quita la mano, deja el
dibujo) y cada tramo recto de más de 0,8 W es una sección; se cuenta por
orientación en doce franjas de 15° (0° horizontal, 90° vertical). «A eje» son las
cuatro franjas pegadas a 0° y a 90°. % de secciones:

| franja | 0–15 | 15–30 | 30–45 | 45–60 | 60–75 | 75–90 | 90–105 | 105–120 | 120–135 | 135–150 | 150–165 | 165–180 | a eje |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| calco 1 | 10 | 6 | 0 | 2 | 10 | 10 | 22 | 4 | 6 | 8 | 4 | 18 | **60 %** |
| recinto, antes | 28 | 0 | 0 | 0 | 0 | 20 | 26 | 0 | 0 | 0 | 0 | 25 | 100 % |
| **recinto, ahora** | 25 | 0 | 0 | 2 | 13 | 10 | 9 | 14 | 3 | 0 | 0 | 25 | 68 % |
| calco 2 | 13 | 6 | 0 | 0 | 3 | 23 | 26 | 3 | 0 | 0 | 0 | 26 | **87 %** |
| bloque, vuelta 51 | 27 | 0 | 0 | 0 | 11 | 9 | 13 | 14 | 0 | 0 | 0 | 25 | 74 % |
| **bloque, ahora** | 27 | 0 | 0 | 0 | 3 | 18 | 24 | 4 | 0 | 0 | 0 | 25 | 93 % |
| calco 3 | 4 | 4 | 12 | 0 | 0 | 19 | 8 | 8 | 4 | 15 | 4 | 23 | **54 %** |
| travesía | 15 | 1 | 7 | 9 | 1 | 15 | 15 | 2 | 8 | 9 | 2 | 17 | 62 % |

**Lo que dice.** El recinto no tenía ni una sección oblicua. Y la vuelta 51 se
pasó con el bloque: el calco 2 es casi todo a eje con desviaciones pequeñas
(sus codos miden 73° porque los tramos van a ±8°, no a 20°).

**Recinto: el zigzag de la zona densa.** La rejilla de la zona se cizalla por
bandas: cada dos a cuatro filas se inclina 20–30° a un lado, la siguiente al
otro, y alguna se queda recta. Las verticales pasan a ser zigzags; las
horizontales siguen horizontales. Para que dos oblicuas vecinas no se junten
—la distancia entre dos verticales cizalladas θ baja a cos θ— toda la rejilla se
ensancha 1/cos θ. Por encima de la zona el zigzag vale cero y el marco sigue
recto. Solapes: 0 (la cizalla continua de la vuelta 51 los traía; por bandas y
con el ensanche, no).

**Bloque.** El sesgo de la rejilla baja a 3–13° (antes 8–22°).

**Marco incompleto.** La barra llega al canto la mitad de las veces (antes dos
de cada tres); si no, se queda entre el 30 y el 80 % del camino. La pata, cuando
la hay, mide del 15 al 60 % del alto.

Medido: solape 0 con halo, pelo 0 por debajo de g, holgura 0, determinismo 66/66.

**Lo que falta.** En el recinto las horizontales siguen todas a eje (50 % en
0–15 y 165–180, frente al 28 % del calco) y no hay nada entre 120 y 165°; en el
bloque falta la franja de 15–30°; el contador de úes marca 5 piezas de 838 en el
recinto —la pieza de marco que es bajada + barra + pata, que es la forma del
marco A del calco— y hay que decidir con el autor si esa cuenta como U.

## Quincuagésima tercera vuelta: la rama de la travesía, el bloque en su sitio

- **Travesía: la bifurcación.** Iba a cero: todo a un pelo, nada en la misma
  tinta. De un trazo principal sale ahora una rama: nace en su eje, casi en
  perpendicular (±20°), por el costado libre, y sigue recta hasta salir del
  pliego o quedar a un pelo de otra tinta; tres anchuras como mínimo. 0,42 por
  obra (el bloque 1,05, el recinto 0,54).
- **Bloque: el sesgo.** De 3–13° a 3–18°: aparece la franja de 60–75° y
  105–120° y queda en 86 % de secciones a eje (calco 87 %); codo mediano 84°
  (calco 73°), codos a escuadra 16 % (calco 10 %).
- **Recinto: las horizontales, probado y retirado.** Inclinarlas en bandas de
  columnas (8–16°) trae solapes (13 de 200) y casi no mueve la medida, porque
  la franja de 0–15° las sigue contando a eje. `zigzag2` queda a cero.

Medido: solape 0 con halo, pelo 0 por debajo de g, holgura 0, determinismo 66/66.

## Quincuagésima cuarta vuelta: la ficha de patrones, y menos gemelos

El autor: «identifica patrones y compara contra los originales».

`verificacion/patrones.js` reúne en una tabla por referencia todo lo medido
hasta aquí, con las mismas definiciones, sobre el modelo de producción de cada
tipo (60 obras). Calco / motor:

| patrón | recinto | bloque | travesía |
|---|---|---|---|
| trazos por obra | 14 / 12 | 14 / 13 | 7 / 5 |
| largo mediano del trazo (W) | 7,7 / 7,8 | 6,4 / 5,9 | 11,8 / 8,7 |
| trazos cortos, < 4 W | 14 / 16 % | 29 / 27 % | 14 / 14 % |
| parte del trazo a un pelo de otro | 100 / 95 % | 100 / 99 % | 96 / **80 %** |
| pares de gemelos | 1 / 0,33 | 0 / 0,53 | 1 / 0,20 |
| secciones a eje | 60 / 70 % | 87 / 86 % | 54 / 61 % |
| codo mediano | 53 / **82°** | 77 / 88° | 53 / 43° |
| codos a escuadra | 14 / 16 % | 6 / 15 % | 5 / 0 % |
| ocupación de la caja | 49 / 43 % | 56 / 57 % | 37 / 40 % |
| celdas vacías | 26 / 37 % | 22 / 24 % | 48 / 43 % |
| núcleos densos | 3 / 2,0 | 1 / 1,2 | 1 / **2,1** |
| núcleo mayor (de la caja) | 33 / 34 % | 53 / 53 % | 34 / 26 % |
| **coinciden · cerca · lejos** | 5 · 6 · 1 | 10 · 2 · 0 | 2 · 8 · 2 |

(Bifurcaciones por obra: 0,52 · 1,08 · 0,45; no se comparan porque el calco
traza cada rama como trazo aparte.)

**Lectura.** El bloque es el calco en diez de doce patrones. Al recinto le
falta uno claro: sus codos son demasiado abiertos (82° frente a 53°: el original
quiebra en oblicuo dentro del trazo, y aquí casi todo quiebro es de rejilla).
**La travesía es ahora la más lejana**: va menos acompañada (80 % frente a
96 %), su masa está partida en dos núcleos donde el original tiene uno, y tiene
menos trazos y más cortos.

**Gemelos.** Los pares que quedaban en la rejilla eran casi todos de piezas
cortas (3–5 celdas), que no se pueden partir. Segunda pasada, sobre las piezas
ya hechas: si la más larga tiene seis celdas o más se parte por la mitad; si no,
una de las dos **se une** con la pieza que tiene cabo con cabo —se quita un
corte—, siempre que la unión no haga una U, no pase de 14 celdas y no vuelva a
ser gemela. Bloque 0,83 → 0,53 pares por obra, recinto 0,58 → 0,33, con la masa
intacta (contacto 98 y 94 %).

Medido: solape 0 con halo, pelo 0 por debajo de g, holgura 0, determinismo 66/66.

## Quincuagésima quinta vuelta: no todos se inclinan hacia el mismo sitio

El autor: «parece que todos tienden a inclinarse hacia el mismo sitio, cuando en
los originales no. Es como si todos estuviesen a 90 y de repente hayan girado un
poco hacia la izquierda y todos están paralelizados».

Exacto, y era consecuencia de la vuelta 51: el bloque iba sobre una rejilla
sesgada *entera*, así que todo trazo tenía una de dos direcciones.
`verificacion/inclinacion.js` lo mide dentro de cada obra, por separado para las
secciones casi verticales y casi horizontales: cuánto varía la inclinación
(dispersión) y qué parte se inclina hacia el lado mayoritario.

| | verticales: dispersión · mismo lado | horizontales: dispersión · mismo lado |
|---|---|---|
| calco 2 | 9,1° · 53 % | 5,5° · 54 % |
| bloque, antes | 2,7° · **99 %** | 1,7° · **95 %** |
| **bloque, ahora** | 7,9° · 70 % | 4,5° · 72 % |
| calco 1 | 13,4° · 66 % | 9,6° · 51 % |
| recinto | 16,9° · 66 % | 2,5° · 71 % |
| calco 3 | 10,0° · 52 % | 15,4° · 70 % |
| travesía | 7,6° · 80 % | 7,1° · 79 % |

**Bloque.** El sesgo global se quita. La inclinación va **por bandas**, como en
el recinto pero en los dos ejes: bandas de filas inclinan las verticales
(7–16°) a un lado, al otro o nada; bandas de columnas inclinan las horizontales
(4–10°). El giro del conjunto se queda en ±3°. Las dos escalas de la rejilla se
suben lo justo para que el margen entre dos oblicuas vecinas no baje.

Dos cosas que hubo que arreglar para que eso no trajera solapes:

- **La inclinación por bandas no se atenúa junto al contorno.** El campo de la
  mano sí se apaga en el borde del cuerpo (el borde es recto); las bandas, no:
  atenuadas a medias, el ensanche que conserva el margen quedaba a medias y las
  bandas se pisaban (45 de 50).
- **Los cabos de las ramas se encaran.** Y esto destapó un fallo anterior: **las
  versiones de las vueltas 51 a 54 tenían solapes que la batería no veía**. Con
  10 obras por configuración salía 0; con 300 por tipo, 14 recintos y 9 bloques
  (2–5 %). La causa: el cabo libre de una rama no se ajustaba contra el costado
  que tiene delante, ni los cabos de los demás veían las ramas ajenas; con la
  rejilla inclinada una rama daba contra un costado oblicuo sin retroceder.
  Arreglado: **1 de 900** (300 por tipo; un recinto, 0,16 W² entre las dos
  piezas del marco).

**Lección para la batería**: `mil.sh` reparte N entre veinte configuraciones;
un defecto del 2 % pasa. Los tres tipos de producción hay que medirlos además
con 300 obras cada uno (`node solape.js hrrs_test.js 900 760 "bloque,recinto,travesia"`).

Medido: solape 1 de 900 con halo, pelo 0 por debajo de g, determinismo 66/66,
0 úes en el bloque.

**Lo que falta**: el recinto (horizontales todas paralelas: 2,5° frente a 9,6°)
y la travesía (80 % al mismo lado frente a 52 %) tienen el mismo defecto, más
suave; en el bloque los codos a escuadra suben al 29 % (calco 6 %) por las
bandas sin inclinar.

## Quincuagésima sexta vuelta: la inclinación en la travesía; el recinto, no

- **Travesía.** La onda de la columna pasa de 7–11 W a 4,5–7 W: con una onda
  del tamaño del pliego la columna entera se inclinaba a un lado y con ella todo
  el haz. Dispersión de las verticales 7,6° → 10,6° (calco 10,0°), de las
  horizontales 7,1° → 8,6° (calco 15,4°). «Mismo lado» apenas baja (80 → 78 %,
  calco 52 %): con cinco trazos por obra la medida es ruidosa.
- **Recinto: las horizontales, segundo intento, retirado.** Inclinarlas por
  bandas de columnas da 4,8° de dispersión (calco 9,6°) pero 13 de 300 obras con
  solape. La causa, identificada: la rampa entre la zona inclinada y la barra
  recta del marco cambia la separación de las filas de en medio hasta un 45 %.
  Para hacerlo bien la barra tendría que inclinarse con la zona o la zona
  empezar lejos de ella. Queda a cero.

Medido con 300 obras por tipo: solape 1 de 900 (el mismo recinto de la vuelta
55, 0,16 W² entre las dos piezas del marco), pelo 0 por debajo de g,
determinismo 66/66.

## Quincuagésima séptima vuelta: bandas por tipo

El alto de las bandas inclinadas y cuántas quedan sin inclinar van ahora por
tipo (`zigAlto`, `zigCero`).

- **Bloque**: solo el 6 % de las bandas queda recta (antes 22–30 %). Dispersión
  de las verticales 8,9° (calco 9,1°), de las horizontales 4,8° (calco 5,5°);
  al mismo lado 66 y 74 % (calco 53 y 54 %).
- **Recinto**: bandas de dos o tres filas y el 10 % rectas. Con bandas de una
  fila los codos bajaban a 78° pero volvían solapes a 40° (2 de 300); con dos o
  tres, 0 de 300.

Medido con 300 obras por tipo: **solape 0 de 900**, pelo 0 por debajo de g en
240, determinismo 66/66. Ficha (60 obras): recinto 6 coinciden · 5 cerca · 1
lejos; bloque 8 · 3 · 1; travesía 3 · 7 · 2.

## Quincuagésima octava vuelta: la barra puede inclinarse

El autor: la barra del marco «puede ir inclinada, aunque si toca el borde del
cuadro o sale o paraleliza con el borde».

Eso quita la rampa que hacía falta para mantener la barra recta y que daba
solapes (vueltas 53 y 56). Las horizontales del recinto se inclinan por bandas
de columnas (5–12°) en todo el cuerpo, barra incluida.

| recinto | antes | ahora | calco 1 |
|---|---|---|---|
| horizontales: dispersión | 2,5° | 5,9° | 9,6° |
| horizontales: al mismo lado | 71 % | 65 % | 51 % |
| verticales: dispersión | 16,0° | 16,7° | 13,4° |
| codo mediano | 82° | 78° | 53° |

**Los cabos, contra costados más oblicuos.** Con bandas en los dos ejes hay
costados a menos de 37° de la dirección del cabo, y esos no se encaraban (1 de
300 con solape a 37°). El filtro pasa de 37° a 28°, y el ajuste del cabo se
acota a ±1,2 W.

Medido con 300 obras por tipo: **solape 0 de 900**, pelo 0 por debajo de g en
240, determinismo 66/66. Ficha: recinto 6 coinciden · 5 cerca · 1 lejos (el codo
mediano); bloque 8 · 3 · 1 (codos a escuadra); travesía 4 · 6 · 2 (contacto y
número de núcleos). En la ficha, tener menos gemelos que el calco ya no cuenta
como «lejos».

Pendiente de la regla del autor: el recinto no toca el borde del pliego (su
caja va centrada), así que «sale o paraleliza» no llega a aplicarse; si se le
deja tocar el borde, habrá que hacerlo.

## Quincuagésima novena vuelta: el filo, en facetas

El autor: «el de Chillida tiene curvas, pero no son curvas: son como pequeños
segmentos de recta, y no son paralelos dentro del trazo. La parte derecha e
izquierda del trazo no son exactamente paralelas. Por lo demás, está cogiendo
buena pinta».

Es del pintor. La mano tenía dos partes: un campo común a toda la obra (0,03 W,
ondas de 2–4 anchuras), que mueve los dos filos a la vez, y un temblor propio de
cada filo que era un seno de **0,004 W**. Resultado: filos curvos y paralelos.

Ahora el temblor propio es una **poligonal por filo**: nudos cada 0,8–2,4
anchuras (`FACETA_L`), cada uno desviado hasta ±0,045 W (`FACETA`), y recta
entre nudo y nudo. Los nudos de un filo no coinciden con los del otro, así que
la anchura del trazo respira (hasta ±0,09 W) y el filo se lee como una sucesión
de tramos rectos. El campo común sigue: es lo que hace que dos vecinos se
muevan juntos.

El pelo no cambia: el halo se corta con el mismo filo que se pinta. Medido:
pelo 0 por debajo de g a 760 px (240 obras) y a 1520 px (90), solape 0 de 300,
determinismo 66/66 — las facetas salen del mismo generador sembrado que la
mano, así que misma seed, mismo filo.

## Sexagésima vuelta: el cuarto tipo, y un barrido que no compensa

**El haz.** El sorteo de producción reparte entre cuatro tipos (bloque 32 %,
recinto 28 %, travesía 24 %, haz 16 %) y el cuarto no se había tocado desde la
vuelta 25: a escuadra, tiradas largas paralelas, gemelos. No tiene referencia
propia, pero las reglas del autor son generales. Recibe las mismas: rejilla
llena (0,93, casi sin retirar), inclinación por bandas en los dos ejes,
bifurcación por fusión, huequillos y la pasada de gemelos. Conserva lo suyo, las
tiradas largas (rachas de 3–7). Contacto 90 → 97 %, núcleo mayor 45 → 51 %,
0 úes en 637 piezas.

**Los codos a escuadra del bloque, barrido y dejado.** Sobran (28 % frente a
6 %) porque cuando las inclinaciones de verticales y horizontales van en sentido
contrario se anulan. Separar los rangos (verticales 11–18°, horizontales 2–5°)
los baja al 18 %, pero las horizontales vuelven a quedar casi paralelas (2,8° de
dispersión frente a 5,5° del calco), que es lo que el autor señaló. No compensa.

Medido con 300 obras por tipo: solape 0 de 1.200 (bloque, recinto, travesía,
haz) y 0 de 300 en el sorteo y los apaisados; pelo 0 por debajo de g;
determinismo 66/66.

## Sexagésima primera vuelta: la travesía, con la anchura del calco

La travesía era la más lejana en la ficha. Su anchura de trazo estaba por encima
de la del calco (0,10–0,125 del lado frente a 0,087–0,092), y con trazos tan
gordos no caben los del original.

- **Anchura 0,086–0,10**, la del calco.
- **Casi siempre dos compañeras** (80 %): el núcleo es el haz de tres o cuatro
  bandas a un pelo.
- **Sin trozos sueltos**: un acompañante solo entra si el tramo que acompaña
  mide tres anchuras o más.

| travesía | antes | ahora | calco 3 |
|---|---|---|---|
| trazos por obra | 5 | 6 | 7 |
| largo mediano (W) | 8,9 | 10,1 | 11,8 |
| parte del trazo a un pelo de otro | 81 % | 85 % | 96 % |
| ocupación | 40 % | 38 % | 37 % |
| ficha: coinciden · cerca · lejos | 4 · 6 · 2 | 5 · 5 · 2 | — |

Se probaron dos variantes más y se dejaron: una anchura intermedia con filtro
fuerte de trozos (menos de 4,5 W fuera) deja la obra en cinco trazos y el
contacto en 75 %; la anchura del calco sin filtro da 90 % de contacto pero con
trozos de 3,5 W sueltos por el pliego.

**Sigue lejos: el núcleo.** El calco tiene una sola masa (34 % del pliego) y
aquí salen 2,8 manchas, la mayor del 19 %. Las bandas del haz corren juntas
menos trecho que en el original, donde bajan pegadas casi medio pliego antes de
separarse.

Medido: solape 0 de 300 en travesía y 0 de 400 en sorteo y apaisados, pelo 0
por debajo de g, determinismo 66/66.

### Sexagésima segunda vuelta — la travesía: el nudo

Pedido: «sigue mejorando». La ficha señalaba el núcleo de la travesía como lo más lejano.

- **La ficha medía mal.** El original es un pliego vertical (1 : 1,352) y las obras se
  medían en cuadrado. `patrones.js` genera ahora la travesía en el formato de su calco.
  Con la medida corregida la distancia era mayor de lo que decía: núcleo mayor 17 % de la
  caja frente a 34 %.
- **Las barras de canto estaban sueltas.** Nacían a 1,5–3 W de la columna y el recorte
  solo acerca un cabo W/6: 351 de 419 barras tenían menos de un 35 % de su largo a un pelo
  de otra tinta, y a la vista flotaban en el blanco. Ahora se construyen desde el eje de
  la columna hacia fuera: la boca (centro y dos esquinas) queda a un pelo del filo, y se
  elige la altura donde la columna va más derecha para que el pelo no sea una cuña.
- **El quiebro de la columna.** En el original los tres trazos del haz bajan, dan un paso
  en diagonal (1,8 W de lado en 1 W de alto) y siguen bajando; es lo que hace ancho el
  nudo. La columna solo ondulaba. Tres de cada cuatro veces da ahora ese paso (1,2–2 W, a
  45–62° de la vertical) y las compañeras, que son su paralela, quiebran con ella.
- **Las compañeras nacen arriba** (a 0,7–1,6 W del borde, antes 2,3–3): el haz baja junto
  más tramo.
- **Codos más cerrados junto al nudo** (48–74°, antes 40–55°) en la ele y en la salida de
  las compañeras: un giro lento dejaba una cuña de blanco entre los que se separan.
- **La rama, de 3 a 6,5 W.** Una rama de nueve anchuras que cruzaba el blanco hasta el
  borde se leía como una regla.

Medido (60 obras, formato vertical): coinciden 6 · cerca 4 · lejos 2 (antes 5 · 5 · 2);
parte del trazo a un pelo de otro 91 % (calco 96); núcleo mayor **18 %** (calco 34) y
2,5 núcleos (calco 1). Solape 0 de 300, pelo 0 por debajo de g, batería N=220 limpia
(el único solape es el de la configuración sin halo, 1 de 10, que ya estaba).

**Lo que no ha salido.** El núcleo apenas se mueve en la medida (17 → 18 %) aunque a la
vista el nudo esté más apretado. La causa que queda: en el original las tres eses van
anidadas y los brazos salen de dos en dos pegados al nudo; aquí la masa se reparte entre
el haz de arriba, los brazos de un costado y los del otro, con celdas a medio llenar en
la junta. Cerrar los codos no bastó. Queda abierto.

### Sexagésima tercera vuelta — la travesía: cómo acaba cada trazo

El autor, sobre la referencia 3: «todas impactan contra la otra o acaban saliendo del
marco… En las que tú haces quedan muchas rotas y cuando se juntan no se juntan limpio,
línea contra línea: se juntan haciendo ingletes raros, quedando espacios muy extraños».

**La medida** (`verificacion/cabos.js`, nueva). Clasifica cada cabo: sale del pliego,
choca de frente contra otro trazo, acaba pegado al costado de otro (a media carrera) o
se queda en el blanco. De las juntas mide el hueco en las dos esquinas de la boca: si son
iguales la boca va paralela al filo; si no, hay cuña. Sobre 200 obras:

| | antes | ahora |
|---|---|---|
| salen del pliego | 66 % | 72 % |
| chocan de frente | 11 % | 26 % |
| acaban pegados de costado (rotos) | 21 % | 2 % |
| en el blanco | 2 % | 0 % |
| cuña mediana de la junta | 0,12 W | 0,01 W |
| juntas con cuña > 0,25 W | 21 % | 7 % |

**De dónde salían los rotos** (por papel del trazo): 355 de 372 arranques de compañera
(nacían en el aire junto a la columna), 94 de 95 arranques de seguidor y 24 de sus
finales (se cortaban a media carrera), y 22 de 29 ramas del primer trazo (paraban con el
eje a D de otra tinta: media anchura de blanco delante).

**Lo hecho.**

- **El remate** (`rematar`, `soltarCabo`): un cabo solo tiene dos finales. Marcha recto y
  o sale del pliego, o choca contra un costado — y entonces su último tramo se pone a
  escuadra con ese costado (corrige hasta 30°) y la boca queda a un pelo, entera sobre
  ese costado y no sobre su esquina. Si va acompañando a otro, antes se suelta de él (un
  quiebro leve y el giro). Si no puede, se retira hasta cuatro anchuras y lo intenta
  desde ahí. Lo que no se puede rematar no se pone.
- **El dintel.** En el original las compañeras nacen debajo de una barra corta que sale de
  la columna. Aquí: una barra por su costado, de la columna al borde, y cada compañera
  empieza con la boca a un pelo de su filo de abajo. Como el recorte retoca el primer
  punto después, ya puestas se encajan: el primer tramo se alarga o acorta sobre su línea
  y, si hace falta, gira hasta 25° para llegar en perpendicular. Si el dintel no cabe, la
  compañera entra desde fuera del pliego.
- **Las barras salen a escuadra de la columna** y evitan sus vértices: la boca cae sobre un
  tramo recto.
- **La segunda compañera** es la paralela de la primera tal como quedó puesta, no de su
  borrador: la del borrador caía a menos de D en el codo y el recorte la partía en dos,
  con dos cabos rotos junto al nudo.
- **Los seguidores entran por el borde** con el tramo que acompañan (como el relevo): un
  cabo sale y solo el otro se remata. Quedan 0,2 por obra (antes 0,5).
- **La rama** se remata igual: sale o choca a escuadra.
- Barras de canto: de 0,8 y 0,6 a 0,45 y 0,4 (con el dintel ya hay una casi siempre).

**Lo que ha costado.** La parte del trazo que va a un pelo de otro baja del 91 % al 73 %
(calco 96): hay menos seguidores y más barras, y una barra va sola por naturaleza. El
núcleo no mejora (16 % de la caja; calco 34). Ficha: 6 coinciden · 2 cerca · 4 lejos
(antes 6 · 4 · 2). Es una regresión en esas dos medidas a cambio de juntas limpias.

Solape 0 de 300, pelo 0 por debajo de g, batería N=220 igual que antes (el único solape
es el de la configuración sin halo).

### Sexagésima cuarta vuelta — la travesía: juntas limpias

El autor: «no limpias aún». Ampliadas (3040 px), las juntas de la vuelta 63 tenían tres
defectos: la boca no quedaba paralela al filo (cuña), el hueco era más ancho que el pelo
entre trazos paralelos, y las ramas salían pegadas a otro trazo dejando un pico y un
triángulo fino de blanco.

- **El primer tramo de la columna es recto**, de fuera del pliego hasta 3–3,4 W. Ahí
  nacen las barras y, bajo el dintel, las compañeras. Antes la columna quebraba en esa
  zona: la barra salía a escuadra de un tramo y la compañera bajaba paralela a otro.
- **Las barras de arriba son una sola recta a escuadra de ese tramo** (si la columna se
  inclina más de 11°, no hay barra). El quiebro en diagonal del haz empieza después.
- **El hueco de la junta es el pelo.** La marcha que busca la boca avanzaba a pasos de
  W/24 y W/32 y se quedaba hasta medio pelo corta; ahora afina a W/192 y W/256.
- **Sin rama en la travesía por defecto.** El calco tiene 0,00. Sigue en `bifurca`.
- **Se retira el codo cerrado de la vuelta 62** (48–74° → 40–55°). No había movido la
  medida del núcleo y el valor anterior es el probado. (Aquí se escribió que con el codo
  cerrado dos tintas se tocaban junto al nudo: **era falso**, ver la vuelta 65.)

`cabos.js`, 200 obras: salen 70 % · chocan de frente 30 % · pegados de costado **0 %** ·
en el blanco 0 % · juntas con cuña > 0,25 W **2 %** (cuña mediana 0,00 W).

Ficha: 5 coinciden · 3 cerca · 4 lejos. Lejos: parte del trazo a un pelo de otro 76 %
(calco 96), núcleos 2,8 (1), núcleo mayor 17 % (34), trazos cortos 0 % (14).
Solape 0 de 300, pelo 0 por debajo de g, batería N=220 como antes.

### Sexagésima quinta vuelta — la travesía: el espejo del relevo

**Una corrección primero.** En la vuelta 64 se anotó que, con el codo cerrado, dos tintas
se tocaban medio ancho junto al nudo (#3001) y que la batería no lo veía. Reampliado ese
punto a 3040 px con aquel mismo código, el canal es continuo: no se tocaban. Fue una mala
lectura de una ampliación con poco aumento. No hay hueco en la batería por ese lado: con
halo, el canal lo fabrica el pintado y `pelo.js` lo mide.

**El espejo del relevo.** El relevo entra bajo el brazo de la ele y baja por la columna;
por el costado de las compañeras nadie hacía lo mismo y la columna bajaba sola medio
pliego. El trazo nuevo (`segunda`) entra por el borde a un pelo bajo el brazo de la
compañera de dentro, sigue recto donde ella dobla hacia arriba, y al llegar a la columna
dobla y baja pegado a ella hasta salir por abajo. Sus dos cabos salen del pliego. Entre
él, la diagonal de la compañera y la columna queda un blanco cerrado, rodeado de tinta.
Solo se pone si sale entero (una pieza, los dos cabos fuera): 0,4 por obra.

Medido: el relevo va a un pelo de otro en el 84 % de su largo (antes 78); la mediana por
trazo, 79 % (antes 76; calco 96). `cabos.js`: pegados de costado 0 %, juntas con cuña
2 %. Ficha: 5 · 3 · 4. Núcleo mayor 18 % (calco 34): sin cambio.
Solape 0 de 300, pelo 0 por debajo de g, batería N=220 como antes.

### Sexagésima sexta vuelta — el macizo: el bloque, con el mapa de la obra entera delante

Diciembre de 2026. Con dieciséis referencias sobre la mesa y un mapa de la obra gráfica
completa, el diagnóstico de `bloque`, `haz` y `recinto` fue uno solo: salen como el
mismo aparejo de codos cortos (9–15 trazos, la masa ladeada unos 10°, el blanco
repartido en 10–19 rendijas, el contorno deshilachado). Lo que las xilografías macizas
tienen y el motor no: **pocas piezas grandes, contorno a eje, y un vacío envuelto que
manda**.

`macizo` es el `bloque` con eso, sobre el mismo `tramarPaseo`. **Solo laboratorio**
(`prob: 0`; va antes del último tipo para que el dado de producción quede exactamente
igual: 48 de 48 obras idénticas al píxel contra la vuelta 65).

- **Contorno a eje** (`caja`): la silueta es la caja y la rejilla gira lo que el pulso,
  ±1,5°, en vez de hasta 8°. Con una **muesca** (0,6) y a veces un **saliente** (0,45).
- **Menos piezas, más largas**: 40–56 celdas (el bloque, 90–120), trozo 8–14.
- **La ventana se talla antes de repartir**: un rectángulo de celdas con su anillo
  entero alrededor. Primero se intentó elegirla entre candidatos y solo salía en la
  mitad de las obras; construida, sale en todas.
- **El tope es criterio, no corte**: cortar el paseo al llegar a ocho dejaba la caja a
  medias y la masa arrinconada. Ahora la caja se reparte entera y `falta()` elige,
  entre 24 candidatos del mismo seed, el que cabe en ocho piezas. Lo pintado se recentra.

Medido: 12 de 12 con ocho trazos o menos y ventana. `solape.js` 0 de 160, `pelo.js`
0 por debajo de g (mínimo 1,12 g), en `macizo` y `macizo-h`.

`linea` (`tramarLinea`) es un boceto de la subfamilia abierta escrito aparte: un
recinto, seguidores a un pelo y bocas. Queda sin desarrollar; el trabajo va sobre la
base.

### Sexagésima séptima y octava vueltas — el macizo se cierra

- **El anillo se cierra.** El paseo ya no se para por densidad dentro de la caja, y las
  **celdas sueltas** —las que el paseo no alcanzó o quedaron solas al cortar— se las queda
  la pieza cuyo cabo las toca. Antes se retiraban y cada una era un boquete en el anillo
  de la ventana o en el contorno.
- **Sin zigzag.** Las bandas inclinadas que el macizo heredaba del bloque metían escalones
  en diagonal; en apaisado la caja dejaba de leerse a eje.
- **Sin ramas** (`rama: 0`) y `retira: 0`. La ventana ocupa como mucho un quinto de las celdas.
- `falta()` penaliza la ventana tallada que no queda envuelta y la masa por debajo del 20 %.

Hoja de 12 en cuadrado y en apaisado: caja entera, a eje, 5–10 trazos (22 de 24 con ocho
o menos). `solape.js` 0 de 200, `pelo.js` 0 por debajo de g (mínimo 1,12 g). Producción
idéntica al píxel, 48 de 48.

### Sexagésima novena vuelta — el cercado: el recinto, con las reglas del macizo

`cercado` es al `recinto` lo que `macizo` al `bloque`: mismo `tramarPaseo`, **solo
laboratorio** (`prob: 0`).

- Primer intento, con las `zonas` del recinto: banda más gruesa, sin zigzag ni celdas
  sueltas. Salía limpio y a eje, pero **sin recinto**: el marco quedaba en mástil sobre
  una losa y no había vacío envuelto. Retirado.
- Lo que queda: **sin `zonas`**. El marco rodea la caja (la rama del marco en U que ya
  existía) y dentro se talla la ventana del macizo, grande (`ventanaMax: 0,32` de las
  celdas, hasta 5×4). El recinto es lo que el marco encierra, y el resto de la caja es
  el haz.
- Banda 0,046–0,058 (el recinto, 0,031–0,038), 70–96 celdas (150–200), trozo 8–14.

Hoja de 12: marco, vacío y haz se leen en las doce. **El tope de nueve no se cumple**:
7–13 trazos (con banda más fina la caja pide más piezas). `solape.js` 0 de 200 y
`pelo.js` 0 por debajo de g (mínimo 1,11 g) entre `cercado`, `cercado-h`, `macizo` y
`macizo-h`. Producción idéntica, 48 de 48.

### Septuagésima vuelta — medido sobre cien, y la travesía mirada sin tocar

`render` devuelve ahora `ventana` (la fracción del pliego que ocupa la ventana tallada;
0 si el tipo no talla). Con eso y `ojos`, cien seeds por formato (una ventana cuenta como
cerrada si el ojo mayor mide al menos el 55 % de lo tallado):

| tipo | formato | ventana cerrada | trazos (p10 · mediana · p90 · máx) | con ocho o menos | ocupación |
|---|---|---|---|---|---|
| macizo | cuadrado | 99 de 100 | 6 · 8 · 9 · 9 | 90 | 0,38 |
| macizo | apaisado | 100 de 100 | 6 · 8 · 9 · 10 | 87 | 0,32 |
| cercado | cuadrado | 99 de 100 | 8 · 9 · 11 · 11 | 21 | 0,25 |
| cercado | apaisado | 99 de 100 | 8 · 9 · 11 · 12 | 19 | 0,19 |

Lo que dicen: la ventana está resuelta; el tope de ocho del macizo se cumple en nueve de
cada diez; **el de nueve del cercado no** (la mediana ya es nueve), y en apaisado el
cercado se queda pequeño en el pliego (0,19).

**La travesía, sin tocar.** Hoja de 12 de la de producción: más variada de lo que daban
seis seeds, pero con tres cosas que se repiten —la columna que baja de arriba con una o
dos barras a escuadra, el haz en diagonal, y un hueco en estrella en el nudo— y un trazo
suelto sin compañía en 3 de 12. No se ha cambiado nada: es el tipo más trabajado, es
producción, y es también el que más cerca queda de una obra concreta.

### Septuagésima primera vuelta — el cercado engorda, y los dos tipos entran en el harness

- **Cercado**: banda 0,058–0,068 (antes 0,046–0,058) y cobertura 0,24–0,32. `celdas` no
  manda en los tipos con marco —el número de celdas sale de la banda y del área—, así que
  bajar `celdas` no cambió nada (medido: idéntico). El tope pasa a diez, que es lo que
  da: mediana 9 en cuadrado y 10 en apaisado, p90 10–11, máximo 12; ocupación 0,31 y
  0,25; ventana cerrada 99 y 100 de 100.
- **El harness** ofrece `macizo` y `cercado` en el selector de tipo, marcados «lab».
- Vistos a color con las paletas reales: se sostienen como obra. **Un defecto a la
  vista**: dentro de algunas piezas gordas queda una rajita corta —el pliegue de una
  pieza que vuelve sobre sí misma una sola celda—, que a este grosor se lee como una
  muesca y no como un pelo. Sin tocar todavía.

`solape.js` 0 de 200, `pelo.js` 0 por debajo de g. Producción idéntica, 48 de 48.

### Septuagésima segunda vuelta — el gancho

A color se veía una rajita corta dentro de algunas piezas gordas. Es un **gancho**: la
pieza dobla sobre sí misma en una sola celda (cuatro celdas en cuadro). `render` devuelve
ahora `ganchos` y se cuenta en todos los tipos: **el bloque de producción tiene 0 en 200
obras**, así que los ganchos los metía la absorción de celdas sueltas del macizo.

- Al absorber, la celda va primero a la pieza donde **no** hace gancho.
- Si no hay, se lleva el cabo de una pieza larga y forman un **taco de dos celdas**
  (una pieza más, ningún gancho). Solo en último caso se engancha.
- `falta()` penaliza cada gancho.

Obras con gancho, de cien (cuadrado · apaisado): cercado 52 · 67 → **20 · 33**; macizo
23 · 33 → **25 · 21**. O sea: mejora clara en el cercado, y **en el macizo no** —lo que
queda no viene de la absorción a la fuerza y está sin localizar—. Ventana cerrada 99–100
de 100 en los cuatro. `solape.js` 0 de 200, `pelo.js` 0 por debajo de g. Producción
idéntica, 48 de 48.

**En vertical** (primera hoja): los dos tipos funcionan pero componen una caja casi
cuadrada en un pliego alto; no usan la altura.

### Septuagésima tercera vuelta — la caja sigue al pliego

Con `caja`, la proporción de la masa se multiplica por 0,68 en vertical y 1,25 en apaisado
(los demás tipos siguen con 0,9 y 1,1). En vertical las dos variantes componían una caja
casi cuadrada en un pliego alto; ahora salen cajas altas. La batería mide también
`macizo-v` y `cercado-v`: `solape.js` 0 de 240, `pelo.js` 0 por debajo de g. Producción
idéntica, 48 de 48.

### Septuagésima cuarta vuelta — el macizo, más gordo

Hipótesis: el negro tiene que pesar; menos piezas y más gordas. Banda 0,09–0,104 (antes
0,078–0,094; por encima de `W_MAX`, que es lo medido en las seis referencias: aquí es
decisión, no medida), cobertura 0,38–0,48, trozo 5–10, tope 7.

Cien seeds: trazos 6 · 7 · 7 · 8 en cuadrado (todas con ocho o menos) y 6 · 7 · 8 · 10 en
apaisado (94). Ventana cerrada 100 de 100. Ganchos 22 y 28 de cien, sin cambio. En la
hoja las piezas pasan a ser pocas y grandes y la ventana manda de verdad. `solape.js`
0 de 240, `pelo.js` 0 por debajo de g. Producción idéntica. **Se queda.**

### Septuagésima quinta vuelta — la boca y los cabos

Hipótesis: el macizo se leía como laberinto cerrado. El vacío envuelto manda, pero
también tiene que poder comunicarse con el papel, y la masa tiene que soltar algún cabo.

- **La boca** (`boca: 0,4`): tras tallar la ventana, en parte de las obras se abre un
  pasillo recto de una celda de ancho desde la ventana hasta el canto más cercano (a tres
  celdas como mucho). El recinto pasa de ojo cerrado a sitio con entrada. `render`
  devuelve `boca`; `falta()` no le pide ojo envuelto a la obra que la tiene.
- **Los cabos** (`cabos: 0,7`): uno o dos salientes, más largos (2,2–4,6 pasos).

Cien seeds: con boca 62 (cuadrado) y 51 (apaisado) —**más del 40 % pedido**: la selección
entre candidatos favorece al que tiene boca, porque no carga con la penalización de la
ventana; sin corregir—; de las que no, ventana cerrada todas menos una. Trazos 6 · 7 · 7
· 8. Ganchos 25 y 19 de cien. En la hoja dejan de ser cajas: salen formas en C, en E y en
te, con entrada. `solape.js` 0 de 240, `pelo.js` 0 por debajo de g. Producción idéntica.
**Se queda.**

### Septuagésima sexta vuelta — la mano por pieza

Hipótesis: el ángulo entre dos piezas no debe ser 90 exactos. Dos mandos:

- `mano: 2,5` — cada pieza gira sobre su centro hasta 2,5°, **acotado a que su cabo no se
  coma más de medio canal** (en una pieza larga el giro real queda por debajo de 1°).
  `rot` estaba fijado a 0 en todo el paseo; sigue en 0 para los demás tipos.
- `ladeo` del macizo de 0,08–0,16 a 0,16–0,26: es el campo que ya curvaba la rejilla y
  mueve a las vecinas juntas, así que no toca el canal.

En la hoja el cambio es **pequeño**: filos algo arqueados y canales que dejan de ser
paralelas exactas. No llega a 88–93°; con el pelo a 0,07–0,10 de la anchura no hay sitio
para más sin comerse el canal. Se queda porque no estropea nada. `solape.js` 0 de 159,
`pelo.js` 0 por debajo de g (mínimo 1,12 g). Producción idéntica.

### Septuagésima séptima vuelta — la deriva, y el dado que se tiraba de más

Hipótesis: la masa no puede pesar igual en toda la caja; por un lado tiene que deshacerse.

- **La deriva** (`deriva: 0,5`): por el lado abierto, en el último tercio de la caja, se
  quita una fila de cada dos. Quedan dedos de una celda con una celda de aire: denso a
  un lado, peine al otro.
- **El sesgo de la boca, corregido.** La boca y la deriva se sorteaban dentro de cada
  candidato, y `falta()` se quedaba con el que tenía boca porque no cargaba con la
  penalización de la ventana: pidiendo 0,4 salía en el 51–62 %, y con la deriva en el
  68–83 %. Ahora se sortean **una vez por obra** (un `Rng` propio sembrado con la seed)
  y los 24 candidatos compiten con la misma consigna. Con boca: 42 y 43 de cien.

Cien seeds: trazos 5 · 7 · 7 · 8 (cuadrado) y 6 · 7 · 8 · 9 (apaisado). Ganchos 33 y 16
de cien: **en cuadrado suben** (de 24), sin explicación todavía. En la hoja es donde más
cambia el carácter: aparecen patas, peines y formas abiertas junto a las cerradas.
`solape.js` 0 de 240, `pelo.js` 0 por debajo de g. Producción idéntica. **Se queda.**

### Septuagésima octava vuelta — el gancho, localizado

Instrumentando una copia del algoritmo (fuera del repo) sobre 300 candidatos de macizo:
**0 ganchos antes de absorber celdas sueltas, 78 después, y 82 enganches a la fuerza.**
Todos los ganchos salían de ahí: cuando la celda suelta no cabía en ninguna pieza sin
doblarla, y ninguna pieza llegaba a cinco celdas para cederle el cabo, se enganchaba de
todos modos. El umbral para ceder el cabo baja de cinco a tres celdas: con cuatro
quedaban 54 ganchos; con tres, ninguno.

Cien seeds: **0 obras con gancho** en macizo y en cercado, cuadrado y apaisado. Trazos
del macizo 5 · 7 · 7 · 8, sin subir. `solape.js` 0 de 240, `pelo.js` 0 por debajo de g.
Producción idéntica.

### Septuagésima novena vuelta — el umbral, retirado

Hipótesis: un tipo que use el papel como eje —bandas a eje que salen por los cantos, un
vacío enorme y un nudo pequeño— se puede sacar del macizo con `borde: 1`.

No. Lo que sale es el macizo desplazado hacia un canto: sigue siendo un bloque con
ventana, solo que descentrado, y en la mayoría de las obras ni siquiera llega al borde.
No es otra subfamilia. **Retirado sin commitear código.** El tipo «marco» sigue sin
existir; pide un modelo propio (bandas que atraviesan el pliego entero), no un ajuste
del paseo en caja.

### Octogésima vuelta — el haz del cercado

Hipótesis: el haz interior del cercado era un laberinto menudo que chocaba con el marco.
`racha` de 2–4 a 5–9 (las piezas del haz corren más antes de girar), `deriva: 0,45` (el
peine del macizo: el haz se suelta en patas por el lado abierto), `mano: 2` y algo más de
`ladeo`.

Cien seeds: trazos 7 · 9 · 10 · 11 (cuadrado) y 9 · 10 · 11 · 12 (apaisado), sin cambio;
ventana cerrada 63 y 66 de cien (el resto son las que la deriva abre, a propósito);
ganchos 0. En la hoja el haz pasa de greca a tramos largos, y un tercio de las obras
queda abierto, con patas. `solape.js` 0 de 240, `pelo.js` 0 por debajo de g. Producción
idéntica. **Se queda.**

### Octogésima primera y segunda vueltas — puestos al lado de producción, y el marco a salvo

Hoja comparativa a color: `bloque` y `recinto` de producción junto a `macizo` y `cercado`,
cinco seeds cada uno. Al lado, el macizo y el cercado pesan, van a eje y tienen un vacío
que manda; el bloque y el recinto se leen como aparejo menudo y ladeado.

Lo que la hoja enseñó de malo, y su arreglo: en el cercado **la deriva se comía el marco**
(una obra de cinco quedaba en barras sueltas, sin recinto). Ahora, con marco, la deriva
solo peina celdas interiores: ni el marco ni el anillo del vacío. Y como ya no abre la
ventana, tampoco exime de cerrarla en `falta()`.

Cien seeds de cercado: ventana cerrada 99 de 100 en los dos formatos (con la deriva de la
vuelta 80 había bajado a 63–66), trazos 7 · 9 · 10 · 11 y 9 · 10 · 11 · 12, ganchos 0.
`solape.js` 0 de 240, `pelo.js` 0 por debajo de g. Producción idéntica.

**Lo que seguía flojo** (ver la vuelta 83): obras de macizo sin vacío a la vista, tacos
de dos celdas, y el cercado pequeño en apaisado (0,24).

### Octogésima tercera vuelta — el taco se funde

`render` devuelve `tacos` (piezas de dos celdas). Medido antes: 89 de cien obras de
macizo en cuadrado tenían alguno (141 en total) y 73 en apaisado (115). Se leen como
ladrillos. Ahora un taco cuyo cabo toca el cabo de otra pieza se funde con ella si, al
unirse, no roza ninguna otra celda suya (ni gancho ni pliegue), y la pieza no pasa de
doce celdas.

Después: 69 obras (100 tacos) y 62 (87). **Baja un tercio, no desaparece**: lo que queda
son sobre todo los dedos de la deriva, que miden dos celdas a propósito. Obras de macizo
**sin vacío a la vista** (ni ventana cerrada ni boca): 20 y 22 de cien; son las que la
deriva abre, y se leen como peine, no como losa. Sin tocar. Trazos, ventana y ganchos,
igual. `solape.js` 0 de 240, `pelo.js` 0 por debajo de g. Producción idéntica.

### Octogésima cuarta vuelta — el cercado crece con el pliego apaisado

El cercado se dimensionaba contra el lado corto, así que en apaisado se quedaba del
tamaño del cuadrado inscrito: 0,24 del papel frente a 0,28 en cuadrado. Ahora
(`pliego: 0.6`) la caja y la banda crecen a la vez con el área del pliego: es la misma
obra más grande, no una con más piezas. Ocupación en apaisado **0,28**; ventana cerrada
100 de cien; trazos mediana 10 (igual); ganchos 0.

**Solo en apaisado.** Aplicado también en vertical, dos tintas llegaban a pisarse en
2 obras de 240 (antes 0): se quita ahí y el vertical queda como estaba. Con el cambio
acotado, `solape.js` 0 de 480 en cercado apaisado y vertical, 0 de 240 en la batería
completa; `pelo.js` 0 por debajo de g. Producción idéntica.

### Octogésima quinta vuelta — la materia se sortea

El autor: «algunos están muy rellenados; estaría bien un rango variable de relleno dentro
del azar». Todas las obras de macizo y cercado salían igual de llenas: la caja se repartía
entera menos una ventana de tamaño casi fijo.

Ahora cada obra sortea su **materia** una vez, de 0 (aireada) a 1 (densa), con el dado de
la obra y no el del candidato. Se llama `params.materia` y no `relleno`, que ya era el
relleno de esquina. Mueve tres cosas: el tamaño de la ventana, lo hondo de la deriva y
—solo en macizo— las muescas: con poca materia son una o dos y más hondas, con mucha casi
ninguna. Tras morder se queda **una sola masa**: las islas de celdas que quedaban lejos
del cuerpo salían como trazos sueltos flotando.

Medido como tinta sobre la caja que la envuelve, en cien obras: macizo de **0,36 a 0,60**
(p10–p90, mediana 0,46); con la materia fijada a 0, mediana 0,43 y ninguna hoja vacía.
En el **cercado el rango es corto** (0,47–0,59): su marco no se muerde y solo cambian la
ventana y la deriva. Trazos, ganchos y ventana cerrada, igual. `solape.js` 0 de 360,
`pelo.js` 0 por debajo de g (mínimo 1,112 g). Producción idéntica. El lab lleva un mando
«Materia» en el afinado (auto · seed).

### Octogésima sexta vuelta — la escuadra abierta

Los 88–93° no salían girando cada pieza: con el pelo que hay, una pieza de seis celdas
no gira ni un grado sin comerse el canal. El autor aceptó ensanchar el canal, pero **no
ha hecho falta**: en macizo (`escuadra: [-2, 3]`) la rejilla entera se cizalla con un
término lineal, el mismo para todas las piezas, y los dos ejes quedan a 88–93°. Es campo
común: las paralelas siguen paralelas y el margen igual, que es la regla del autor.

**En el cercado, retirado**: su marco va liso y el haz cizallado se le echaba encima
(solape en 4 de 360). Para llevarlo ahí habría que cizallar también el marco.
Con el cambio acotado a macizo: `solape.js` 0 de 360, `pelo.js` 0 por debajo de g
(mínimo 1,112 g). Producción idéntica.

### Octogésima séptima vuelta — el cauce, y entra en el dado

Revisadas otra vez las dieciséis referencias contra hojas de todos los tipos. Lo que más
falta no es otra caja: es **el quiebro oblicuo de bandas que corren juntas**, pocas piezas
y largas, y cabos que acaban en el blanco. Macizo y cercado no tienen una sola diagonal;
bloque y haz tienen quince o veinte trozos cortos; y la travesía, que es lo más cercano,
es el guion de una sola obra (su ele, su relevo, sus barras): doce seeds, doce veces la
misma composición.

**`cauce`** (en `tramarHebra`, con sus mismas herramientas) es una gramática, no un guion.
Una *espina* avanza recta, da un paso en diagonal de 28–56° y vuelve a su rumbo —o dobla a
escuadra, o cambia de rumbo y se queda—, de cuatro a ocho veces. El *haz* son sus paralelas
a un pelo, de dos a cuatro: quiebran todas a la vez. Cada banda entra y sale del haz a su
altura; la de fuera puede soltarse, a escuadra o en diagonal, y seguir sola. De uno a dos
cauces más nacen del costado de una banda ya puesta. El cuerpo no va centrado y la espina
puede entrar por un borde.

Tres arreglos sobre la marcha, los tres medidos:
- la espina moría en su primer quiebro (se comparaba con el tramo de dos antes, que tras
  un paso en diagonal está a un paso);
- los cabos que chocan quedaban a media anchura más el pelo: `rematar` los lleva al pelo
  y pone la boca a escuadra;
- un cabo que llega en diagonal metía una esquina de la boca en la vecina (1 de 180): se
  retira de octavo en octavo hasta que caben las dos.
Y se queda **un solo cuerpo**: lo que no está a un pelo de nadie se quita.

`solape.js` 0 de 480 y `pelo.js` 0 por debajo de g (mínimo 1,138 g), en los tres formatos.
Trazos por obra: mediana 5, p90 7. **Flojo:** 14 de cien obras se quedan en tres trazos y
se leen pobres; no hay vacíos encerrados; un solo grosor.

**El dado cambia** (el autor: «que no te importe modificar o romper lo que ya está»):
cauce 0,30, bloque 0,26, recinto 0,22, haz 0,12, travesía 0,10. De paso: con cauce a 0,30
y los demás sin tocar la suma era 1,18 y el haz, último de la lista, no salía nunca.
**La prueba de producción idéntica deja de valer desde aquí**, a propósito.

### Sesión del 6 de diciembre — los motores frente a las familias de las referencias

El autor: «falta muchísimo; idealmente los motores deberían poder dar las obras que
realmente ha dibujado Chillida». El criterio pasa a ser de **capacidad**: para cada
familia de referencias tiene que haber un motor cuya gramática la contenga. Sin calco.

| Familia | Qué es | Motor | Falta |
|---|---|---|---|
| A · bloque denso | piezas gruesas encajadas, casi a eje con pasos oblicuos, contorno irregular | bloque, macizo | oblicuas y contorno libre en macizo; menos trozos en bloque |
| B · pórtico | dos postes o marco abierto + nudo de bandas en medio | — | motor |
| C · peine | línea fina en L con dientes hacia dentro | — | motor |
| D · travesía | haz grueso que cruza el pliego y sale por los bordes | travesía (guion), cauce | cauce de borde a borde |
| E · masa y marco | marco que sangra + rectángulos gruesos partidos por hilos | — | motor; dos grosores |
| F · nudo de líneas | bandas finas, lazos que encierran vacíos, patas, cruces | cauce, a medias | banda fina, lazos, patas, cruces |
| G · haz grabado | tres bandas en zigzag que salen por un borde | cauce | casi |

**Vuelta 88 — cauce: ni pobre ni suelto.** `falta()` penaliza menos de cuatro trazos y la
obra de un solo cauce; el primero manda (más bandas que los que nacen de él); 24
candidatos por obra. Trazos en la hoja: 4–8.

**Vuelta 89 — `nudo` (familia F), laboratorio.** El cauce con banda fina (0,036–0,05), pelo
de un cuarto de banda, de tres a cinco cauces, cuerpo pequeño y subido en el papel, y
**patas**: bandas que nacen de un tramo tendido de la mitad de abajo y bajan casi a plomo
por blanco limpio. `solape.js` 0 de 240, `pelo.js` 0 por debajo de g. **A medias:** las
patas salen en pocas obras (piden blanco limpio debajo) y, sin lazos que encierren vacío,
el nudo se lee como haces sueltos más que como figura. Los lazos son la vuelta siguiente.

**Vuelta 90 — el lazo.** Una banda da la vuelta a un vacío —polígono irregular de cinco a
siete lados, no una caja— y muere a escuadra contra su propio primer lado, a un pelo; arranca
con una cola y puede llevar una o dos compañeras por fuera, a tramos. El interior queda
vedado (`vacios`): nadie entra. En `nudo` sale en tres de cada cuatro obras; en `cauce`, en
una de cada tres. `solape.js` 0 de 360, `pelo.js` 0 por debajo de g. **Flojo:** el lazo no
ordena el resto; los cauces siguen naciendo donde caen y la obra no gira alrededor de él.

**Tres ejes de revisión que pide el autor** (11:54) y lo que dicen las referencias:

*Relación entre trazos.* (a) acompañarse a un pelo un tramo y soltarse; (b) morir a escuadra
contra un costado; (c) eles y úes anidadas; (d) la **continuación**: una banda acaba y otra
sigue su misma línea tras un pelo —la banda partida por un corte—, que no tenemos; (e) el
**corte común**: los cabos de un haz acaban alineados sobre una misma línea, recta u oblicua,
y aquí acaban cada uno donde cae; (f) pasar por encima de otra, con su pelo alrededor.

*Composición.* Un nudo que manda y extensiones que salen de él; asimetría; un empuje (una
diagonal o un peso hacia un lado); denso en el centro y largo hacia fuera; de cuatro a
nueve piezas con longitudes muy desiguales.

*Relación con el papel.* Dos regímenes y casi nada en medio: **forma pequeña en mucho papel**
(del 3 al 10 % del pliego, centro óptico por encima de la mitad, a un 40–45 % de la altura)
o **forma que llena y sangra** (25–45 %, sale por dos a cuatro bordes con bandas a escuadra
con el canto, nunca rozándolo). Lo nuestro vive justo en medio: 28–35 %, centrado, márgenes
iguales. La forma suele ir a contrapelo del papel (apaisada en pliego vertical) y pesa
arriba, con las patas hacia abajo.

**Vuelta 91 — el papel.** Cada obra de `cauce` y `nudo` sortea su régimen una vez, con el dado
de la obra: **pequeña** (todo encoge con el cuerpo —la misma obra más lejos—, centro a un
40–46 % de la altura, a contrapelo del pliego), **llena** (el cauce entra por un borde y su
último tramo sigue recto hasta salir por otro; la zona es el pliego menos dos anchuras, para
que nada roce el canto) o **media**. Reparto: cauce 42 / 40 / 18; nudo 60 pequeña / 40 media.

Medido en cien obras (cuadrado · vertical): cauce pequeña ocupa **0,08 · 0,07** del pliego con
el centro a 0,43; llena **0,34 · 0,29**; nudo pequeña **0,05 · 0,045**. Es lo que piden las
referencias (3–10 % y 25–45 %). `solape.js` 0 de 360, `pelo.js` 0 por debajo de g.
Sin tocar: macizo, cercado y los tipos del paseo siguen en el régimen de en medio.

**Vuelta 92 — el corte común y la continuación.** Dos relaciones entre trazos que faltaban.
*Corte común:* los cabos de un haz ya no acaban cada uno donde cae; en seis de cada diez
extremos los corta una misma línea que pasa por la espina, a escuadra con el haz o en
diagonal (22–42°). *Continuación:* en algo menos de la mitad de las obras, una o dos bandas
largas se parten por un pelo a escuadra en mitad de un tramo recto: dos piezas en la misma
línea. `solape.js` 0 de 360; `pelo.js` 0 por debajo de g (mínimo 1,088 g).

**Vuelta 93 — la obra gira alrededor de su nudo.** Los cauces que vienen después del primero
nacen, cuatro de cada cinco veces, del haz que manda (o del lazo) y salen **hacia fuera** de
su centro de masas, no hacia donde caiga. La razón entre el trazo más largo y el mediano
apenas se mueve en cauce (1,75) y sube en nudo (de 1,89–2,04 a 2,02–2,31); lo que cambia es
la lectura: en la hoja de nudo hay una figura con ramas, no haces repartidos.
`pelo.js` 0 por debajo de g. **`solape.js` dio 1 de 360** al cerrar la vuelta (dos bandas casi
paralelas pisándose junto a un codo) y se commiteó así por error; corregido en el commit
siguiente con una **red** final: el trazo cuyo cuerpo —todo menos los 0,7 W de cada cabo—
queda a menos de un pelo de otro se quita entero. Con la red, 0 de 720.

**Vuelta 94 — la travesía pasa a ser gramática.** `travesia` deja el guion de una sola obra y
usa el cauce: un haz grueso de dos o tres bandas que entra por un borde, quiebra de cuatro a
siete veces y sale por otro, siempre en régimen «llena», más de una a tres **barras** a eje
del pliego que nacen del costado del haz y van derechas al canto. El guion anterior queda
como `travesiaGuion`, solo en el laboratorio. Doce seeds dan ya doce composiciones.
`solape.js` 0 de 360 (cuadrado, apaisado, vertical); `pelo.js` 0 por debajo de g.
**Flojo:** alguna barra queda como un muñón corto junto al canto; y el haz casi nunca dobla
a escuadra a media obra, que es lo que hace el cartel de la referencia.

**Vuelta 95 — `peine` (familia C), laboratorio.** Motor nuevo y corto, dentro de
`tramarHebra`: una sola línea fina que hace esquina —dintel y poste, tres de cada cuatro
veces con un tercer lado corto— y de dos a cuatro **dientes** por lado hacia dentro, cortos,
desiguales, alguno con codo. Es una sola tinta: los dientes son `ramas` del mismo trazo, no
piezas a un pelo. Cuatro orientaciones; el centro, por encima de la mitad del papel.
`solape.js` 0 de 240. `pelo.js` no aplica (una sola pieza: no hay pelo que medir).
**Aviso:** es la familia con menos margen entre «la gramática» y «la obra»: un dintel con
dientes es casi toda la referencia. Que se publique o no es decisión del autor.

**Vuelta 96 — `portico` (familia B), laboratorio.** Sobre la gramática del cauce, con espinas
*fijas* en vez de sorteadas: un dintel con sus dos jambas (o dos postes), un **nudo** que va
de jamba a jamba —haz de dos o tres bandas con dos o tres pasos en diagonal, que muere a un
pelo contra las dos— y uno o dos mástiles que suben o bajan del nudo. Las jambas se cortan
por debajo del nudo, a su medida. Papel: pequeña o media.
`solape.js` 0 de 360; `pelo.js` 0 por debajo de g (mínimo 1,173 g).
**Flojo:** la variante de dos postes sueltos casi no sale entera (uno de los dos se queda
sin nadie a un pelo y la regla de un solo cuerpo lo quita); el mástil a veces flota entre
el dintel y el nudo sin llegar a ninguno; y el nudo es siempre un haz paralelo, sin las
piezas trabadas de la referencia.

**Vuelta 97 — `masa` (familia E), laboratorio. Dos grosores.** Todo a eje y sin un quiebro:
dos postes que bajan hasta sangrar, medios dinteles (o el marco entero saliendo del pliego,
una de cada dos veces), un **travesaño** grueso que lo cruza y, en el centro, dos o tres
**bloques** verticales de anchura y media a casi dos y media, a distinta altura. Los bloques
parten el travesaño y el travesaño parte los postes: entre cada dos tintas, un pelo. Cada
trazo lleva su anchura (`wk`): es el primer tipo donde la banda y la masa conviven.
La geometría se calcula, no se recorta: aquí no hay `pon`.
`solape.js` 0 de 720; `pelo.js` 0 por debajo de g. Tres ajustes hasta llegar ahí, medidos:
los bloques se salían contra un poste cuando no cabían (18 de 360) y ahora se quitan o
estrechan; su ladeo se comía el pelo entre dos de ellos (7 de 720) y se quita.
**Aviso:** como el peine, esta familia tiene poco margen: marco, travesaño y bloques son la
referencia entera. La variedad está en cuántos bloques, a qué altura y si sangra.

**Vuelta 98 — el bloque denso (familia A): un intento fallido y `trabado`.**
*Fallido:* `denso`, el cauce con banda gruesa y muchos cauces cortos. No se traba: sus cauces
se guardan anchura y media unos de otros y la obra queda en piezas sueltas con blanco ancho
entre ellas (5–7 trazos, ninguna masa). Retirado. De ese intento queda una relación nueva,
**acompañar y soltarse**: un cauce puede nacer pegado al costado de otro, seguirlo a un pelo
un tramo y soltarse hacia fuera (cauce 0,3; nudo 0,35).
*Se queda:* **`trabado`**, sobre el paseo por celdas, que es el motor que garantiza el encaje.
Es el `bloque` —silueta libre, rejilla cizallada por bandas, de ahí sus oblicuas— con las
medidas del macizo: banda de 0,084–0,098, trozos de 6 a 12 celdas, tope de nueve piezas.
En la hoja, de 6 a 9 piezas gruesas y largas, encajadas, con contorno irregular: es lo que
`bloque` (quince o veinte trozos) y `macizo` (caja y a eje) no daban.
`solape.js` 0 de 540 (trabado, cauce, nudo, travesía, pórtico); `pelo.js` 0 por debajo de g.

**Vuelta 99 — el puente.** Una banda que pasa por encima de otras. No hizo falta tocar el
pintor: el de halo borra un pelo alrededor de cada trazo antes de pintarlo, así que el que
se pone el último corta a los de debajo. El puente nace sobre un tramo recto del haz que
manda, lo cruza a escuadra (±14°) y sigue recto de 3 a 7 anchuras por cada lado; donde se
acerca a otra banda lo hace a más de 65° de ella, y sus cabos acaban en blanco limpio.
Nudo 0,6 · travesía 0,4 · cauce 0,3. `solape.js` cuenta 619 cruces legales en 720 obras.
Dos versiones retiradas por el camino: a 55° dejaba astillas de la banda cortada, y con un
codo al final su segundo tramo acababa corriendo pegado a otra (1 de 540, 1,94 W²).
**Queda 1 de 720 con solape** (nudo apaisado, seed 3837834126, 0,25 W² entre dos bandas casi
paralelas que no son el puente): **sin localizar**. `pelo.js` 0 por debajo de g.

**Vuelta 99b — localizado.** No era el puente: eran las **compañeras del lazo**. Se sacaban
de la paralela de la polilínea entera —cola, vuelta y cabo que cierra—, y esa paralela se
cruza consigo misma justo en el cierre; `pon` recorta contra lo ya puesto pero no compara
dos trozos de una misma pieza. Ahora salen de la vuelta sola (v0…vn). De paso, dos reglas
más: en la red final un cabo solo puede acercarse a otra banda **de frente** (arrimarse de
lado, casi paralelo, cuenta como solape), y el puente no cruza a menos de 2,6 W del cabo
de la banda que corta (dejaba un muñón al otro lado). `solape.js` **0 de 960** (cauce, nudo,
travesía y pórtico, tres formatos); `pelo.js` 0 por debajo de g.

**Vuelta 100 — el papel, también en los tipos del paseo.** `trabado`, `macizo` y `cercado`
sortean ya su régimen (pequeña 0,35–0,4 / media). Su geometría no sabe encoger —banda, pelo
y caja van contra el lado corto—, así que la obra pequeña se hace **al pintar**: la figura
entera pasa por una semejanza (factor 0,50–0,64) y su centro sube a un 40–46 % de la altura.
Es la misma obra más lejos: el pelo encoge con ella, en proporción. No se aplica si algún
trazo sangra. Medido en cien obras: trabado pequeña ocupa **0,12 · 0,10** del pliego
(cuadrado · vertical) con el centro a 0,43; macizo **0,11 · 0,10**.
`solape.js` 0 de 540; `pelo.js` 0 por debajo de g. Ojo: la batería mide la geometría, no el
píxel encogido; en una pequeña a 760 px el pelo visible ronda los 3 px.
**Sin hacer:** `bloque`, `recinto` y `haz` siguen solo en el régimen de en medio; y ninguno
de los tipos del paseo tiene régimen «llena».

**Vuelta 101 — el dado, por familias.** Con un motor por familia, el sorteo se reparte según
lo que pesa cada una en las referencias, y los tipos que menos se les parecen bajan o salen:

| tipo | antes | ahora | familia |
|---|---|---|---|
| nudo | — | 0,22 | F |
| cauce | 0,30 | 0,16 | G, D |
| travesía (gramática) | 0,10 | 0,14 | D |
| trabado | — | 0,14 | A |
| pórtico | — | 0,10 | B |
| masa | — | 0,08 | E |
| recinto | 0,22 | 0,05 | — |
| peine | — | 0,04 | C |
| cercado | — | 0,04 | — |
| bloque | 0,26 | 0,03 | A, a medias |
| haz, macizo, línea, travesiaGuion | 0,12 / 0 / 0 / 0 | 0 (laboratorio) | — |

Con el dado nuevo, sin fijar tipo: `solape.js` 0 de 480 (cuadrado y apaisado), `pelo.js` 0
por debajo de g. El lab abre todos los tipos sin errores.
**Es una propuesta, no una decisión:** los pesos son del autor. En particular, peine, masa
y pórtico entran al sorteo siendo las tres familias más pegadas a su referencia.

**Hoja comparativa (13:25) y segunda tanda.** Referencias junto a cuatro salidas de su motor.
Juicio propio: peine y masa, bien; trabado, travesía y cauce, a medias; pórtico, flojo; y
**nudo, el más flojo siendo la familia más numerosa**: piezas cortas y sueltas donde la
referencia tiene líneas largas que cierran lazos y sueltan patas.

**Vuelta 102 — nudo, líneas largas y patas.** La espina principal da de 8 a 13 giros (eran
5–9); los cauces bajan a 3–4 y ninguna pieza de un cauce mide menos de 6,5 W; lazo en el
85 % de las obras; y las patas dejan de pedir lo imposible: tras veinte intentos aceptan
nacer de cualquier altura y bajar con menos blanco alrededor. Medido en cien obras
(cuadrado · vertical): con alguna pata **64 · 84** (antes salían en pocas); trazos de menos
de 5 W por obra 0,35; largo máximo sobre mediana 2,06 · 2,32.
`solape.js` 0 de 540; `pelo.js` 0 por debajo de g.
**Sigue lejos:** las líneas de la referencia se enredan —pasan unas entre otras y vuelven—;
aquí cada haz va a lo suyo y el conjunto se lee abierto, no anudado.

**Vuelta 103 — el nudo trabado del pórtico, y un fallo de la red.** Cada banda del nudo se
parte por un pelo y los cortes van alternados (una a un tercio, la siguiente a dos tercios):
ya no es un haz que cruza de jamba a jamba, son brazos de una jamba metidos entre brazos de
la otra. De dos a cuatro bandas y de uno a tres mástiles.
Al mirarlo salió un fallo de la **red** (vuelta 93b): quitaba al trazo que *recibe* un
choque —su cuerpo tiene cerca el cabo del otro— y con él la jamba derecha del pórtico de
dos postes, que por eso «casi no salía entera» (vuelta 96). Dos arreglos: la red acepta el
cabo ajeno que llega de frente, y un cabo solo cuenta como arrimado «de lado» si la otra
banda queda a más de media anchura de su eje (la otra mitad de una banda partida está
delante, no al lado). **Aun así en el pórtico seguía quitando piezas legítimas y no he
encontrado por qué**; como su geometría es construida, ahí la red se salta.
`solape.js` 0 de 720 en pórtico sin red, y 0 de 960 en cauce, nudo y travesía con ella;
`pelo.js` 0 por debajo de g. **Abierto:** si la red quita de más en el pórtico, puede estar
quitándolo en cauce y nudo sin que se note.

**Vuelta 104 — la red, medida y apagada.** Instrumentada (`redQ`) y contada en ochenta obras
por tipo: quitaba un trazo en 7 de 80 obras de cauce, 4 de 80 de nudo y 8 de 80 de travesía,
siempre por la regla del cuerpo. Y sin ella: **0 solapes en 900 obras** (300 por tipo). O sea,
no cazaba nada y se llevaba un trazo legítimo en una de cada diez o doce obras. Los solapes
que la motivaron (vuelta 93) los arreglaron después las esquinas de la boca y las compañeras
del lazo. Queda apagada tras `params.red`.
Batería completa sin red: `solape.js` **0 de 1.440** (cauce, nudo, travesía y pórtico en
sus formatos, más el dado por defecto); `pelo.js` 0 por debajo de g.
Lección para el registro: una red que no se mide tapa su propio daño.

**Vuelta 105 — la travesía dobla.** El haz da al menos un codo a escuadra: si a media obra
la espina aún no ha doblado, dobla (`codoMin: 1`), y los codos pesan más en su sorteo
(0,34, frente a 0,24 en cauce). En la hoja, el haz que solo ondulaba de un borde al de
enfrente pasa a entrar por un canto y salir por el de al lado.
**Flojo:** quedan barras sueltas —muñones que no llegan al haz o trozos que el puente dejó
al otro lado—; y sigue sin haber dos haces que se crucen, que es lo que hace la referencia.
**Lo que rompió y por qué:** al doblar dos veces, el cabo suelto de la banda de fuera —que
gira «hacia fuera» y sigue solo— caía sobre un tramo anterior de su propia banda; `pon` lo
mide contra las demás, no contra ella misma (1 solape en 720). Ahora el cabo se mide contra
su banda y, si la pisa, no se suelta. De paso, cada banda se comprueba contra su espina
antes de ponerla (un tramo corto tras un codo colapsa la paralela de dentro).
**Batería:** solape 0 de 1200 (travesía ×3 formatos, cauce, nudo); pelo 0 por debajo de g en
300. En el resto, 1 de 1560: un `trabado` (#909129824, 0,16 W² con el umbral en 0,15, a 10°)
que esta vuelta no toca —es del motor de celdas— y que se ve ahora porque la muestra es
mayor (260 por tipo). Queda apuntado para la vuelta del trabado.

**Vuelta 106 — el colgado (tipo de laboratorio).** Un solo haz de dos o tres bandas que entra
por un canto —el de arriba en dos de cada tres—, baja, sube y vuelve a salir; el resto del
pliego es blanco. Es la familia del haz grabado en su forma más corta. La espina se
construye (no se pasea): vértices alternos arriba y abajo, y cada vértice vivo se corta con
un chaflán, dos quiebros en vez de un pico.
**Lo que falló por el camino:** con el vértice en pico la paralela de fuera se bisela y la de
dentro pierde su vértice; con chaflán corto, a la banda de dentro le quedaba un tramo de menos
de media anchura, `sinCortos` le quitaba el vértice y `pon` la partía en muñones. Ahora el haz
se comprueba entero antes de ponerlo (banda con espina, banda con banda, banda consigo misma,
ningún tramo corto) y si no pasa se sortea otro.
**Flojo:** esas comprobaciones empujan hacia la forma fácil: sale una U en la mayoría de las
obras y la W —dos bajadas— en una de cada doce, y es la W la que tiene la referencia. El zigzag
es poco hondo (centro a 0,31–0,33 de la altura, ocupación 9–10 % del pliego). Y cuando sale la
W se parece mucho a la obra de referencia: no va al sorteo (prob 0) hasta que el autor lo vea.
**Batería:** solape 0 de 1800 (colgado ×3 formatos, travesía, cauce, nudo, pórtico, defecto);
pelo 0 por debajo de g en 300.

**Vuelta 107 — el trabado, más a eje.** Las referencias del bloque denso son casi ortogonales,
con algún paso oblicuo; el nuestro iba ladeado y en zigzag. Bajan el ladeo (0,06–0,16; era
0,2–0,3) y el zigzag (3–9°; era 7–16°), una de cada tres piezas va recta, suben los huecos
encerrados (1–3) y las piezas en T (`rama` 0,3). En la hoja se lee como bloque de piezas
encajadas y no como manojo torcido.
**Flojo:** sigue más abierto que las referencias, que casi no dejan blanco dentro del bloque;
y 4 piezas de cada 7–8 son cortas (menos de 5 anchuras), donde la referencia tiene dos o tres
largas que mandan.
**El solape que quedaba** (#909129824, 0,16 W²): con los parámetros nuevos esa semilla da otra
obra y no se repite, pero **no está explicado** — no se ha encontrado la causa, solo ha dejado
de salir. **Batería:** solape 0 de 1200 (trabado ×3 formatos, 400 por formato); pelo 0 en 300.

**Vuelta 108 — el colgado ya da la W.** Medido: los haces de dos y tres bajadas SÍ se
construían (en 60 obras, 691 y 229 candidatos buenos frente a 520 de una bajada); era la
selección entre candidatos la que se quedaba siempre con la U. El número de bajadas pasa a
ser un dado de la obra, no del candidato —como el régimen de papel—, y solo se rebaja si
ningún candidato lo consigue. En la hoja de doce: W, zigzags que mueren dentro cortados en
diagonal, y U, repartidos. **Flojo:** sigue poco hondo (ocupación 9–10 %, centro a 0,31–0,33).
**Batería:** solape 0 de 900 (colgado ×3 formatos); pelo 0 en 300. La nota de la vuelta 106
sobre «una W de cada doce» queda superada por esta.

**Vuelta 109 — el nudo se cruza.** Era el tipo más flojo frente a su familia: bandas que se
arriman y nunca se enredan. El puente —la banda que se pone la última y corta a las de
debajo— pasa de uno (o ninguno) a entre dos y cuatro por obra (`puentes: [2, 4]`), más largos
(`puenteL: [4, 10]` anchuras por lado); cada uno cruza de frente lo que haya, puentes
anteriores incluidos. En la hoja de doce hay cruces en casi todas.
**Flojo:** el puente es una recta: se lee como un palo atravesado, y en las referencias las
líneas que cruzan también quiebran. Con codo, la versión de la vuelta 99 acababa corriendo
pegada a otra banda; queda sin resolver.
**El verificador cambió, y hay que decirlo:** `solape.js` medía el ángulo de un solape en su
centroide; si un trazo cruza a otro DOS veces, el centroide cae entre los dos cruces y cantaba
0–3° en cruces limpios a 90° (4 de 1200). Ahora, si el centroide no está sobre la tinta
solapada, mide en cada mancha y vale el peor ángulo. Comprobado contra la versión rota de la
vuelta 105: sigue cantando sus 2 solapes de 720. **Batería:** solape 0 de 1200 (nudo ×3
formatos, cauce, travesía); pelo 0 en 300.

**Probado y revertido (travesía con cruce).** La referencia de la travesía son dos haces que
se cruzan. Se probó darle a la travesía los puentes del nudo (`puentes: [1, 2]`, más largos):
en la hoja de doce no aparece ni un cruce. Con bandas de esta anchura las condiciones del
puente (cruzar a más de 65°, cabos en blanco limpio, lejos del cabo de la banda cruzada) no se
cumplen casi nunca. No se ha dejado en el código. Lo que haría falta es otra cosa: un segundo
HAZ que cruce al primero, con el corte banda a banda — no una banda suelta.
**Batería de cierre de la sesión (vueltas 105–109):** `solape.js` 0 de 2972 en las 52
configuraciones; `pelo.js` 0 por debajo de g en 1500. `mil.sh` entero (los demás detectores,
con sus controles rotos) NO se ha corrido en esta sesión.

**Vuelta 110 — medir antes de tocar: longitud, ángulos y composición.** Encargo del autor
(«ojo a la longitud de los trazos también, ángulos y composición»). `mide.py` (fuera del repo,
lee `geo.cintas`) saca por tipo, sobre 120 obras: longitud de trazo en anchuras W, reparto de
direcciones (cuánto va a eje, a 15°, a 30°, a 45°), ángulo de los quiebros, y dónde cae la obra.
La columna «referencia» es lectura A OJO de las obras de la familia, no medida: vale el orden
de magnitud, no la cifra.

| Familia → motor | Longitud (W) ref / motor | Quiebros por trazo ref / motor | Ángulos ref / motor | Composición ref / motor |
| --- | --- | --- | --- | --- |
| Bloque → `trabado` | 8–20, casi ninguno corto / **mediana 4,5; 12 % < 3 W** | 2–4 a escuadra / 2,3 (la mitad son temblor < 20°) | a eje con ladeo de mano, algún paso a 30–40° / 85 % a eje | bloque compacto que NO toca el canto / **toca en el 73 %** |
| Pórtico → `portico` | jambas > 12, piezas del nudo 4–8 / mediana 6,8, p90 27 | 2–3 / 1,3 | nudo a ESCUADRA (o en cheurón a 40–50° en la otra) / **solo 16 % a escuadra, 82 % entre 20 y 80°** | H simétrica, nudo a media altura / centro a 0,46 |
| Peine → `peine` | una de ~30 con dientes de 1,5–2,5 / 34 | — | a eje / a eje | arriba y a un lado, mucho blanco / 13 % del pliego |
| Travesía → `travesia` | 10–20, todas llegan al canto / **mediana 6,9, p90 14** | 3–5 / 1,7 | pasos oblicuos de 30–50° que vuelven; casi ninguna escuadra / **40 % a escuadra** | dos haces que se cruzan en el centro, sangran por los cuatro lados / un haz, toca siempre |
| Masa → `masa` | marco largo, bloques cortos / 3,9 | 0 / 0,2 | a eje / a eje | — |
| Nudo → `nudo` | **15–40**, línea fina / mediana 10,9 | **5–10, un quiebro cada 3–5 W** / 2,1 | quiebros de 20–45° / 45 % entre 20 y 50° (bien) | masa centrada, patas a una línea de suelo, blanco alrededor / toca el canto en el 29 % |
| Haz → `cauce`, `colgado` | 10–20 / 8,8 y 20 | 3–4 / 1,7 y 3,8 | quiebros de 50–70° / colgado 74 % en 50–80° (bien) | colgado del canto de arriba, pequeño / colgado centro a 0,33 |

**Lo que dice la tabla, por orden de distancia:** (1) el `trabado` tiene los trazos a la mitad de
largo y se sale del pliego; (2) al `nudo` le faltan quiebros —la línea de la referencia no va
recta más de cuatro anchuras— y largo; (3) el `portico` no tiene el nudo a escuadra de su
referencia principal; (4) la `travesia` es corta, y la escuadra forzada de la vuelta 105 va
contra su referencia, que quiebra en oblicuo: se revisa. Ese es el orden de la noche.

**Vuelta 111 — el trabado, entero dentro del pliego y con la banda más fina.** Con las dos
referencias del bloque al lado de una hoja de doce, lo que separaba no era lo que decía la tabla
de la vuelta 110. **Dos correcciones a esa tabla:** la longitud de referencia del bloque estaba
sobrestimada (contando: bloque de ~10 × 9 anchuras, 9–10 piezas → 6–8 anchuras de media, no
8–20), y la columna «toca el canto» de `mide.py` no vale para los tipos de celdas, porque mide
antes de la semejanza del papel. Lo que sí separaba, mirando:
- **Composición:** el nuestro salía cortado por el canto en 4 de 12 (el motor de celdas nació
  para el bloque que sangra); el de la referencia está entero, con blanco alrededor, algo por
  encima del centro. Ahora `dentro: true` lleva la figura entera al pliego también en papel
  «media» (traslación, y semejanza solo si no cabe), centro a 0,44–0,49 de la altura.
- **Proporción banda/bloque:** el bloque de referencia mide 9–11 anchuras de lado; el nuestro
  6–7. Banda 0,070–0,084 (era 0,084–0,098) y 58–78 celdas (eran 44–60).
Medido después: 8,6 piezas, mediana 5,3 anchuras (era 4,5), 2,5 quiebros por pieza.
**Flojo:** donde el motor había cortado la figura contra el canto viejo queda un borde recto
(se ve en alguna obra como un lado «a regla»); el contorno sigue siendo más desflecado que el
de la referencia, que es casi un rectángulo con dientes; un 13 % de piezas de menos de 3 anchuras.
**Batería:** solape 0 de 1200 (trabado ×3 formatos); pelo 0 por debajo de g en 300.

**Vuelta 112 — orientación (medida) y el nudo que quiebra.** Segundo encargo del autor:
«ojo a la orientación y curvaturas». `mide.py` saca ahora el eje principal de la tinta de cada
obra (tumbada / en diagonal / de pie / redonda) y cuánto de alargada es. En pliego vertical:

| Motor | tumbada / diagonal / de pie / redonda | Referencia, a ojo |
| --- | --- | --- |
| `trabado` | 21 / 20 / 11 / 48 | redonda (bloque casi cuadrado) — bien, podría serlo más |
| `portico` | **75 / 1 / 0 / 24** | **de pie** (dos jambas altas, nudo a media altura) — al revés |
| `nudo` | 8 / 27 / 47 / 18 | tumbada o en diagonal, con patas que bajan — al revés, y es que las patas pesan en la medida |
| `travesia` | 4 / 25 / 63 / 8 | cruz: redonda |
| `colgado` | 43 / 33 / 11 / 13 | tumbada, arriba — bien |

**El nudo** (lo segundo más lejos en la tabla de la vuelta 110): tramos más cortos (1,8–4,4
anchuras, eran 3–7,5) y más giros (13–21), el primer haz tumbado cuatro de cada cinco veces
(`ejeH`), y las patas ya no son un palo: bajan en dos a cuatro tramos con un paso de lado, y
todas mueren en la misma línea de suelo (la primera la fija). Medido: 3,3 quiebros por trazo
(eran 2,1), el 67 % entre 20 y 50°.
**Flojo, medido:** la referencia quiebra 5–10 veces por trazo; estamos en 3,3. La mediana de
largo no se ha movido (11 anchuras; referencia 15–40): `pon` parte los trazos largos al chocar.
La orientación tampoco: 53 % de pie. Y los puentes siguen siendo rectas.
**Batería:** solape 0 de 900 (nudo ×3 formatos); pelo 0 por debajo de g en 150.

**Vuelta 113 — la comba.** Ampliadas tres referencias al lado de una obra nuestra (el autor,
al verlas: «esos tres ejemplos son muy buenas referencias» — el bloque denso, el recorte de la
travesía gruesa y el nudo de lazos; son las que mandan desde ahora), lo que separa en curvatura:
1. el canto no solo tiembla, se COMBA entero a lo largo de cinco u ocho anchuras;
2. la anchura cambia a lo largo del trazo y entre trazos (en el bloque, de 1 a 1,6);
3. en la travesía gruesa las esquinas de dentro van romas; en el bloque, vivas;
4. en el nudo las líneas doblan suave en unos vértices y en seco en otros.
Lo que ya había: temblor, facetas y gubia (anchura que varía, siempre hacia abajo), todo de
amplitud pequeña; la esquina es viva por decisión del autor (`ESQUINA = 0`) y **no se ha tocado**.
Lo nuevo es el punto 1: **un alabeo lento del plano** (`COMBA` 0,14 anchuras como tope, onda de
12–22 anchuras), el mismo campo para toda la obra, aplicado a lo ya construido —cada punto de
cada polígono, banda y halo—. La amplitud es un dado de la obra: muchas casi a regla, pocas
muy combadas. `params.comba` la escala (0 la apaga).
**Lo que falló antes de acertar:** sumarla al desplazamiento de cada canto rompía los encuentros
en T (el costado se movía y el cabo no). Y `solape.js` daba 48 falsos de 1537 porque pinta
trazo a trazo con otra semilla, así que cada trazo llevaba otra comba: ahora recibe la semilla
de la obra (`combaSeed`). El alabeo encoge el pelo lo que valga su gradiente (1 de 780 a
0,985 g): el halo lo compensa.
**Sin hacer de esta lista:** 2 (más anchura variable), 3 y 4 — las esquinas romas chocan con una
decisión anterior del autor y se le preguntan.
**Batería:** solape 0 de 2050 en las 52 configuraciones; pelo 0 por debajo de g en 780 (mínimo 1,05 g).

**Vuelta 114 — los lazos (tipo de laboratorio).** Contra la tercera de las referencias que
mandan, el nudo de lazos, el `nudo` no llega por construcción: tiene un lazo, patas y puentes;
la referencia tiene dos o tres lazos encadenados en diagonal, línea fina, y cada lazo lleva
su compañera paralela a un pelo ANCHO (el par de líneas), con cabos que no cierran. Tipo nuevo
`lazos`, sobre la misma gramática: `lazosN: [2, 3]` encadena los lazos a lo largo de una
diagonal sorteada —cada uno se arrima al anterior hasta donde quepa—, banda 0,022–0,030, pelo
de 0,5–0,8 anchuras, sin patas ni puentes, y uno o dos haces sueltos que salen del cuerpo.
Las compañeras esperan a que estén todos los lazos (si no, le quitaban el sitio al siguiente).
Medido (vertical): mediana de trazo 13 anchuras, 3,1 quiebros por trazo, orientación en
diagonal en el 48 % y tumbada en el 20 % (la referencia: diagonal).
**Flojo:** los lazos son todos del mismo corte (polígono de 5–7 lados con un cabo que cierra a
escuadra); en la referencia unos están abiertos y otros comparten pared. Falta la línea que
cruza por dentro de un lazo. Y como `colgado`, se parece a su referencia: **no entra en el sorteo**.
**Batería:** solape 0 de 1200 (lazos ×3 formatos, nudo, nudo-v); pelo 0 por debajo de g en 240.

**Vuelta 115 — la travesía con brazos.** Su referencia son dos haces que se cruzan; el puente
suelto ya falló (vuelta 109). Mirándola de cerca el «cruce» no es un haz encima de otro: el
segundo haz LLEGA al primero por un lado y SALE por el otro a distinta altura. Eso es lo que
hace ahora `brazos`: tras el haz que manda, dos brazos —haces de dos bandas— nacen de su banda
de fuera, uno por cada costado y en distinto punto de su largo, y van hasta el canto.
Y se deshace la escuadra forzada de la vuelta 105, que iba contra la referencia (tabla de la
vuelta 110): `pCodo` 0,1 y `pJog` 0,72 — el haz quiebra en oblicuo y vuelve.
Medido: quiebros a escuadra 23 % (eran 40 %), entre 20 y 50° el 60 %; 2,1 quiebros por trazo
(1,7); mediana de largo 7,1 anchuras (6,9; referencia 10–20: **no se ha movido**).
**Flojo:** en bastantes obras un brazo queda corto o se lee como pieza suelta y no como haz que
cruza; no hay ninguna obra en que las bandas de los dos haces se entretejan en el centro, que
es lo que da su nudo a la referencia. Y el recorte de la travesía gruesa (banda muy ancha,
esquina interior roma) sigue sin motor propio.
**Batería:** solape 0 de 1080 (travesía ×3 formatos); pelo 0 por debajo de g en 180.

**Vuelta 116 — el pórtico, de pie y con el nudo a escuadra.** Dos distancias medidas (vueltas
110 y 112): solo el 16 % de los quiebros a escuadra, cuando en su referencia principal el haz
entre jambas es un meandro de escalones a 90° que, partido, deja piezas en C y en S; y la obra
salía tumbada en el 75 %. Ahora la mitad de las obras llevan el nudo a escuadra (`escuadraP`
0,5; la otra mitad, el cheurón, que es el de la segunda referencia) y el marco es más alto que
ancho (`esbelto` 0,74–0,92). Medido en vertical: quiebros a escuadra 34 %; orientación 26 %
tumbada, 16 % de pie, 57 % redonda (era 75 / 0 / 24).
**Flojo:** el mástil sigue naciendo donde cae y a veces flota; con nudo a escuadra y dintel,
alguna obra queda muy cerca de la referencia principal. **Batería:** solape 0 de 1080
(pórtico ×3 formatos); pelo 0 por debajo de g en 180.

**Vuelta 117 — el trabado, con piezas de distinto ancho.** Punto 2 de la lista de curvaturas
(vuelta 113): en el bloque de referencia la anchura va de 1 a 1,6 entre piezas y cambia a lo
largo de cada una; las nuestras eran todas iguales (±2 %). `anchoVar: [0.62, 1]` da a cada
pieza su ancho —siempre hacia abajo: la fina deja MÁS blanco a sus lados, así que los canales
dejan de ser todos un pelo y aparecen los blancos anchos de la referencia— y `gubia` (ya
existía, apagada en este motor) lo hace variar dentro de la pieza.
**Flojo:** el contorno sigue sin ser el casi-rectángulo con dientes de la referencia; hay
obras donde dos o tres piezas quedan como barras sueltas alrededor del bloque.
**Batería:** solape 0 de 600 (trabado ×3 formatos; es más lento con más celdas y la muestra
es la mitad que otras vueltas); pelo 0 por debajo de g en 180 (mínimo 1,16 g).

**Vuelta 118 — el puente del nudo quiebra; y a quién cubre el cauce.** El puente era una
recta («un palo atravesado», vuelta 109). El tramo que cruza sigue recto —cruzar de frente es
lo que deja el corte limpio—, pero pasado el último cruce cada cabo puede doblar 20–45° y
seguir (`puenteQ` 0,75). La comprobación ya era por muestra: la cola que acabe pegada a otra
banda se rechaza. **Batería:** solape 0 de 900 (nudo ×3 formatos); pelo 0 en 150.
**El cauce, mirado contra las referencias (sin cambios de código):** el `cauce` en papel lleno
—haz grueso de tres bandas con su pelo, que entra por un canto y dobla— es en realidad el
motor del recorte de la travesía gruesa, una de las tres referencias que mandan, mejor que la
propia `travesia`. Lo que le falta de ella: banda aún más gruesa, la esquina interior roma
(pendiente de preguntar) y la barra corta a escuadra. Y las seis estampas pequeñas de la
referencia del haz no son haces: son nudos y bloques PEQUEÑOS en mucho papel, y eso lo dan
`nudo`, `lazos` y `trabado` en régimen de papel pequeño, no el `cauce`.

**Vuelta 119 — la batería larga, bloque a bloque, y lo que cantó.** `mil.sh` no se había
corrido desde antes de los motores nuevos. Corrido por bloques (con sus controles rotos), no
entero ni a 1000: la muestra va entre paréntesis.
- **canal** (270): 0 holguras que se coman el pelo; los dos controles disparan (19/31 y 102/108).
- **det** (54): píxel idéntico 54/54; misma huella a 760 / 2400 / 4200 px 54/54 — la comba
  escala con la anchura y no cambia con la resolución.
- **solape** y **pelo**: los ceros de las vueltas de esta noche (sin sus controles de `mil.sh`,
  pero `solape.js` se comprobó contra una versión rota en la vuelta 109).
- **obra** (487) — **aquí cantó: 98 obras con un trazo escapado.** Causa: los haces que salen
  del pliego seguían rectos lo que hiciera falta (algún cabo a media hoja del canto) y pasaban
  del sangrado declarado; además un trazo solo se declaraba sangrado si su EJE salía, no su
  tinta. Arreglado: los dos cabos se recortan contra el pliego ensanchado en el sangrado, y
  sangra quien toca el canto con la tinta. Quedan **22 de 487**, todos en tipos de celdas
  (`haz`, `bloque`, `apaisado`, `trabado`): en `haz` y `bloque` ya estaban antes de esta
  vuelta (medido sobre el commit anterior); en `trabado` es que el detector mide la geometría
  antes de llevar el bloque dentro del pliego. **No arreglado.**
- **obra, lo demás, que NO es veredicto:** «pizcas» 228 de 487 y «muestrario» 53 de 487. Sus
  umbrales se fijaron para el bloque y el recinto (ningún trazo de menos de 0,20 del lado
  corto; longitudes desiguales) y los tipos nuevos los incumplen por diseño: los bloques de la
  masa, las obras pequeñas en mucho papel, el haz de dos bandas iguales. Y **el control
  «garabato» ya no dispara** (0 de 108): ese detector está ciego. El bloque `obra` hay que
  rehacerlo por tipo; no se ha hecho.
**Batería tras el recorte de cabos:** solape 0 de 1500 (doce configuraciones de los tipos de
hebra); pelo 0 por debajo de g en 240.

**Vuelta 120 — el detalle (tipo de laboratorio).** El recorte de la travesía gruesa es una de
las tres referencias que mandan, y la vuelta 118 dejó dicho que su motor es el cauce. Lo que
le faltaba no era otra gramática sino otra DISTANCIA: es el cauce visto de cerca. `detalle`:
banda de 0,115–0,15 del lado corto, pelo de 0,035–0,055 anchuras, un haz de dos o tres bandas
que entra por un canto, un segundo haz, una o dos barras cortas que le llegan a escuadra, y
casi todo sangrando. De tres a siete tintas.
(La banda de 0,15–0,20 que pide el recorte medido tal cual no cabe: con tres bandas el haz
ocupa más de medio pliego y la espina no encuentra sitio — doce obras vacías de doce.)
Medido (vertical): 4,8 tintas, mediana 5,9 anchuras, 78 % a eje, 29 % de quiebros a escuadra.
**Flojo:** sin la esquina interior roma de la referencia (pendiente de preguntar al autor); la
orientación sale de pie en el 64 % en pliego vertical, y la referencia es un haz tumbado que
baja. Se parece a su referencia: **no entra en el sorteo**.
**Batería:** solape 0 de 1200 (detalle ×3 formatos, cauce); pelo 0 por debajo de g en 240.

**Vuelta 121 — el trabado, sobre la caja del macizo.** Hoja de comparación con las tres
referencias que mandan en primera fila: el `lazos` y el `detalle` se leen como familia de las
suyas; el `trabado` no — salía desparramado y abierto donde el bloque de referencia es un
rectángulo compacto, casi lleno, con dientes. Quien sí tiene ese contorno es un tipo anterior,
el `macizo` (la caja repartida entera), que fallaba por lo contrario: banda gruesa, pocas
piezas, todas iguales. El `trabado` pasa a construirse sobre la caja (`caja: true`, se reparte
entera, sin retirar piezas) conservando lo suyo: banda fina, 58–78 celdas, piezas de distinto
ancho, ramas en T, entero dentro del pliego. La ventana de la caja se achica (`ventanaMax`
0,055: con la del macizo se leía como un marco, no como un bloque).
Medido (vertical): 11 piezas (eran 8,6), mediana 6,3 anchuras (5,3), 69 % de quiebros a
escuadra, ocupación 55 % de su caja.
**Lo que se pierde, y hay que decirlo:** el paso oblicuo. La caja no admite zigzag (el macizo
lo documenta: metía escalones en diagonal), así que el 99 % va a eje; el bloque de referencia
tiene dos o tres pasos a 30–40°. Y en pliego vertical el bloque sale de pie en el 48 %, cuando
la referencia es más ancha que alta.
**Contradicción a resolver por el autor:** una nota antigua de este motor dice «grosor
homogéneo» como regla suya; las piezas de distinto ancho (vuelta 117) la contradicen, y se
hicieron porque la referencia que él señaló las tiene. Es un parámetro (`anchoVar`): si la
regla sigue en pie, se quita.
**Batería:** solape 0 de 540 (trabado ×3 formatos); pelo 0 por debajo de g en 150.

**Vuelta 122 — proporción del trabado y peso del detalle.** Dos ajustes tras mirar la hoja:
el bloque del `trabado` deja de seguir al pliego (`aspectoFijo`: en vertical ya no se estira
de pie; sale más ancho que alto y arriba, como la referencia — de pie baja del 48 % al 8 %), y
la banda del `detalle` baja a 0,098–0,132 (en cuadrado alguna obra era casi toda negra).
**Batería:** solape 0 de 300 (trabado ×3) y 0 de 900 (detalle ×3); pelo 0 por debajo de g en 180.

**Vuelta 123 — los lazos comparten pared.** Lo que la vuelta 114 dejó apuntado como flojo: en
la referencia dos lazos vecinos no están uno junto a otro, comparten un lado — el par de
líneas a un pelo ES la pared de los dos. Ahora (`pared` 0,75) el lazo siguiente toma el lado
del anterior que mira al eje de la cadena, lo copia a un pelo por fuera y abre el resto de su
polígono en abanico. Línea algo más fina (0,019–0,027).
**Flojo:** sigue faltando la línea que cruza por dentro de un lazo sin tocarlo, y algún lazo
abierto (todos cierran con su cabo a escuadra).
**Batería:** solape 0 de 900 (lazos ×3 formatos); pelo 0 por debajo de g en 180 (mínimo 1,04 g).

**Vuelta 124 — la línea de dentro del lazo (a medias).** `dentroL` pone, la última, una recta
dentro de un lazo, de un lado al de enfrente y sin tocar las paredes. **Sale poco y corta**
(una de ocho en la hoja, y de tres o cuatro anchuras): entre el margen a cada pared y la
cuerda entre dos lados, casi nunca queda sitio. En la referencia esa línea atraviesa el lazo
casi entero. No está resuelto; queda el mecanismo.
**Batería:** solape 0 de 900 (lazos ×3 formatos); pelo 0 por debajo de g en 150.

**Vuelta 125 — los escapes que quedaban.** De los 22 trazos escapados de la vuelta 119 (tipos
de celdas), la mayoría era la misma causa que en la hebra: el trazo solo se declaraba
sangrado si salía su EJE, y el detector mide la tinta. Ahora en los dos motores sangra quien
toca el canto con su tinta (media anchura y un poco más). `obra.js`: escapes **7 de 571**
(eran 98 al empezar la noche y 22 tras la vuelta 119). Los que quedan pasan del sangrado
declarado por centésimas del lado corto; no se han perseguido.
**Batería:** solape 0 de 420 en los siete tipos antiguos; pelo 0 por debajo de g en 140.

**Vuelta 126 — papel pequeño para los tipos antiguos, y el colgado más hondo.** `bloque`,
`recinto` y `haz` no tenían régimen de papel: siempre a su tamaño. Ahora tres de cada diez
obras salen pequeñas en mucho blanco (`papel: { pequena: 0.3, media: 0.7 }`), con la misma
semejanza al pintar que los demás tipos de celdas — solo cuando nada sangra; la que sangra
se queda como está. Medido en `haz`: la pequeña ocupa el 10–11 % del pliego, con el centro a
0,43 de la altura. (De paso estos tres tipos pasan a escoger entre 24 candidatos, como los
demás: sus obras cambian de semilla a semilla respecto a antes.)
El `colgado` baja más: fondo 0,30–0,62 de la altura (era 0,24–0,44); ocupa el 26 % (21 %).
**Batería:** solape 0 de 700 (defecto, bloque, recinto, haz, colgado ×3); pelo 0 por debajo
de g en 150.

**Vuelta 127 — una avería propia que la batería tapaba, y la batería completa.** Al pasar
`solape.js` por todas las configuraciones, una línea que hasta ahora se había leído por
encima: «45 obras con error» en `sin-halo`. Es el modelo libre antiguo (solo laboratorio y
batería), que no tiene receta para los tipos nuevos: desde que el sorteo los incluye, caía en
tres de cada cuatro obras. **Lo introdujeron los motores nuevos de esta rama y llevaba así
desde ayer**; en la batería de la tarde ya figuraba como «sin-halo 0/14» y no se miró. La
consecuencia no era solo esa configuración: `canal.js` avisaba «ninguna obra SIN halo — la
regla D no se ha comprobado», es decir, la regla del canal exacto llevaba sin veredicto todo
ese tiempo. Arreglado: en el modelo libre los tipos nuevos usan la receta del bloque.
Comprobado ahora: `sin-halo` 0 errores y 0 solapes en 120; `canal.js` SIN halo, **0 rendijas
en 100**, mínimo 1,000.
**Batería completa tras las vueltas 110–127:** `solape.js` 0 de 3.895 en las 58
configuraciones (por partes: 1.095 + 120 + 1.500 + 880 + 300); `pelo.js` 0 por debajo de g en
580 (mínimo 1,05 g).

**Vuelta 128 — el trabado nunca ralo; el detalle, de dos bandas.** En la hoja de comparación
nueva, dos de cuatro trabados salían como palos sueltos: el dado de materia de la obra (0–1)
vaciaba la caja. Su referencia es siempre densa, así que `materiaMin` 0,55 acota el dado para
este tipo. En doce obras, doce bloques. Y el `detalle` pasa a haz de dos bandas (con tres, en
cuadrado, alguna obra seguía casi negra).
**Aviso:** con esto el `trabado` da de forma estable bloques del mismo género que su
referencia. Está en el sorteo con peso 0,14 desde antes de esta noche; si el autor quiere
tratarlo como a `peine` y `masa` (los que salen muy cerca de su referencia), es su decisión.
**Batería:** solape 0 de 300 (trabado ×3) y 0 de 900 (detalle ×3); pelo 0 por debajo de g en 160.

**Vuelta 129 — el nudo, más denso y de dos en dos.** En la hoja de comparación el `nudo` se
leía ralo frente a su referencia, que es una maraña de PAREJAS de líneas. Un haz más por obra
(`cauces` 4–5) y los que nacen después del principal van de dos en dos seis de cada diez veces
(`pares`). Medido (vertical): 7,7 trazos (7,3), 3,3 quiebros por trazo; el largo no se mueve.
**Flojo:** sigue sin haber un centro donde las parejas se entretejan —se arriman, se cortan a
un pelo, alguna cruza—; la referencia concentra cuatro o cinco cruces en un punto.
**Batería:** solape 0 de 900 (nudo ×3 formatos); pelo 0 por debajo de g en 150.

**Vuelta 130 — la travesía, del pliego entero.** En la hoja salían travesías con medio papel vacío o
con tres trozos sin trazo que mandase. No se toca la construcción: se toca el JUICIO. De los 24
candidatos se queda el que pisa al menos siete de las nueve casillas del pliego (3×3), lleva un
trazo más largo que el lado corto y ocupa al menos el 20 %. En la hoja de doce cambian cuatro: las
dos medio vacías se llenan. **Flojo, y no resuelto:** dos de las cuatro nuevas siguen leyéndose
como piezas repartidas, no como un haz cruzado por otro; el juicio elige mejor, pero la gramática
sigue sin ENTRETEJER los brazos con el haz. Eso pide construcción, no selección.
**Batería:** solape 0 de 900 (travesía ×3 formatos + defecto); pelo 0 por debajo de g en 150.

**Vuelta 131 — una deuda de verificación, medida y NO saldada.** El control «garabato» de `mil.sh` rompe
el ritmo del modelo de trazos sueltos, que el dado ya no sortea: sale cero sin mirar. Se intentó su
equivalente para la hebra (`mktest.py rizo`: tramos de media anchura y cuatro veces más giros) y **no
dispara**: el ritmo sube de 1,91 a 2,34 quiebros por diez anchuras como mucho, lejos del umbral de 4,5,
porque los tramos cortos los tiran `sinCortos` y la paralela antes de llegar al papel. Conclusión
honesta: el «0 obras-garabato» de la batería no tiene hoy control que lo respalde en los motores que
se publican, y tampoco lo tienen «pizcas» ni «muestrario», cuyos umbrales (0,20 del lado; CV 0,10)
son del modelo viejo y marcan como defecto piezas que los tipos nuevos llevan a propósito (120 y 28
de 232 en obra sana). El bloque `obra` hay que rehacerlo por tipo.
**Corrección (vuelta 137, medido):** aquí decía que «escapado» seguía valiendo porque tenía control.
No es verdad. Corridos los tres controles del bloque: `garabato` y `pizca` salen IDÉNTICOS al sano
incluso en la configuración `sin-halo`, que es la suya (0 y 60 de 120 los dos); `margen` da 11 de 232
contra 7 de 232 del sano, que no es disparar. O sea: **ninguna de las cuatro cuentas de `obra.js`
tiene hoy un control que la respalde**. El bloque entero es descriptivo; no prueba nada y `mil.sh` lo
dice ahora en su cabecera. Lo que sí está controlado en la batería: `solape` (monta), `pelo` (halo0),
`canal` sin halo (junto, holgura), `auto` (pisa) y el determinismo, que no admite control.

**Vuelta 132 — un trazo que se pisaba a sí mismo, y la batería no lo veía.** Buscando por qué la
recta interior de los lazos casi no se ve, apareció en la hoja un borrón: una banda que da la vuelta
sobre sí misma y vuelve pegada, dos tramos de la MISMA pieza a menos de una anchura. `solape.js`
compara piezas de dos en dos y no mira dentro de una: llevaba toda la sesión diciendo cero con esto
dentro. Detector nuevo, `verificacion/auto.js` (recorre el eje de cada trazo). Medido antes del
arreglo: pórtico 5 de 150, lazos 1 de 150, 0 en los demás tipos del dado (2.900 obras; `linea` y
`sin-halo` cruzan o pliegan a propósito y no cuentan). El arreglo va en `pon`: la pieza que se pisa
no se pone (`sePisa`). Después: 0 de 1.500 en pórtico y lazos. **El control dispara** (`mktest.py
pisa`, la comprobación quitada: 13 de 600) y está en `mil.sh` como bloque `auto`.
De paso, la recta interior del lazo deja los dos cabos a 0,8–2,6 anchuras de la pared: a pelo y
medio se leía como un lado más. **Flojo:** sigue saliendo poco y corta; no resuelto.
**Batería:** solape 0 de 2.750 (55 configuraciones, todo menos `trabado`, que no pasa por `pon`);
pelo 0 por debajo de g en 420; determinismo 58 de 58.

**Vuelta 133 — los lazos, por fin en cadena.** Contra su referencia (una de las tres que mandan) los
`lazos` salían de DOS polígonos y un reguero de trozos sueltos; la referencia es una cadena de cuatro
o cinco que comparten pared. Medido por qué no salía el tercero: 2.068 de 2.256 intentos morían en la
misma condición —el cabo que cierra el lazo tenía que caer a escuadra entre el 18 y el 85 % del primer
lado, y en un lazo construido sobre la pared del anterior casi nunca cae ahí—. Del tercero en adelante
el cabo cae donde pueda de ese lado (`tu` acotado), aunque no sea a escuadra. Con eso: tres o cuatro
lazos (`lazosN` 3–4), casi siempre pared con pared (`pared` 0,95), banda algo más gruesa (0,023–0,03)
y menos haces sueltos (`cauces` 1–2). Es el cambio que más acerca un tipo a su referencia esta noche.
**Flojo:** los polígonos son todos de tamaño parecido (en la referencia hay uno grande y varios
menores que se meten en él) y ninguno queda DENTRO de otro; la recta interior sale más (`dentroL` 0,8)
pero sigue siendo tímida.
**Batería:** solape 0 de 900 (lazos ×3 formatos); auto-pisado 0 de 900; pelo 0 por debajo de g en 150;
escapados 0 de 300.

**Vuelta 134 — los lazos, con uno que manda.** El primer lazo sale grande (escala 0,98–1,05) y los que
nacen de su pared claramente menores (0,55–0,9 de lo que eran). La cadena deja de ser una fila de
iguales. **Flojo:** tres de doce se quedan en dos lazos; sigue sin haber uno DENTRO de otro.
**Batería:** solape 0 de 900; auto-pisado 0 de 900; pelo 0 por debajo de g en 150; escapados 0 de 300.

**Vuelta 135 — el colgado cuelga.** En la hoja de comparación dos de cuatro `colgado` nacían del canto
de abajo o de un costado; la única referencia de la familia cuelga del de arriba. El reparto pasa de
64 % arriba a 82 % (6 % cada uno de los otros tres cantos, que son extrapolación mía y no referencia).
**Batería:** solape 0 de 600; auto-pisado 0 de 150; pelo 0 por debajo de g en 120.
**Los «escapados», mirados (26 de 1.160):** en los tipos de hebra son cabos sangrados que siguen más
allá del sangrado declarado, FUERA del pliego: no se ven ni se imprimen; es contabilidad, no defecto.
Los cinco de `trabado`, explicados después: `obra.js` lee la geometría ANTES de que el pintado
centre y encoja el bloque en el pliego (`dentro` es una transformación del lienzo, con un margen del
7 % del lado corto); en esa geometría sin centrar una pieza roza el canto por un píxel, en el papel
no. Es el detector, que no ve la transformación: falso positivo, y otra razón para rehacer ese bloque.

**Vuelta 136 — en el nudo, nadie suelto.** El `nudo` es el tipo que más pesa en el dado (0,22) y el
más flojo contra su referencia: una dispersión de piezas, no una maraña. Juicio nuevo (`junto`): se
cuenta cuántos trazos no van a un pelo de ningún otro en al menos anchura y media de su recorrido, y
cada uno resta en la elección entre candidatos. En la hoja de doce cambian seis; en cuatro aparece lo
que la referencia tiene y faltaba: una recta que CRUZA el lazo. **Flojo, y es lo más flojo de la
familia:** sigue sin leerse como un nudo —no hay centro, la escala baila entre obras (régimen de
papel pequeña/media) y las patas a veces cuelgan de nada—. Es selección, no construcción; el motor
del nudo necesita una vuelta de construcción propia que esta noche no he sabido darle.
**Batería:** solape 0 de 1.000 (nudo ×3 formatos + mezcla del dado ×2); auto-pisado 0 de 600; pelo 0
por debajo de g en 150.

**Vuelta 138 — la travesía: el brazo va recto.** Lo que la vuelta 130 dejó sin resolver era de
construcción: los dos brazos que cruzan el haz se trazaban con los mismos giros que él (cuatro a
siete) y se leían como otra pieza que deambula. Ahora el brazo lleva de cero a dos quiebros
(`girosBrazo`): es una barra de dos bandas que llega al haz por un lado y sale por el otro. En la
hoja de doce el haz manda con claridad y en cinco se lee el cruce. **Flojo:** una de doce sigue
saliendo de piezas repartidas; los brazos no siempre llegan al canto.
**Probado y revertido esta vuelta (no está en el código):** en el `nudo`, la cadena de lazos de la
vuelta 133 (más cruces, pero pierde las patas y la vertical) y el puente de dos (la gemela casi nunca
pasa el examen de cruce). **Medido y dejado como está:** el nudo pone poca tinta (mediana 6,6 % del
pliego, mínimo 1,7 %); es el régimen «pequeña en mucho papel», pedido, no un defecto.
**Batería:** solape 0 de 1.000 (travesía ×3 formatos + mezcla del dado ×2); auto-pisado 0 de 600;
pelo 0 por debajo de g en 150.

**Vuelta 139 — «escapado» rehecho sobre el píxel, y ahora sí con control.** Detector nuevo,
`verificacion/canto.js`: pinta la obra de verdad y mira el anillo de un píxel del borde del lienzo; si
ningún trazo declara que sangra, ahí no puede haber tinta. No depende de la geometría sin centrar ni
de la anchura nominal, que eran las dos causas de los falsos positivos de `obra.js`. **Sano: 1 de
1.160**, y esa una es de la configuración `sin-halo` (el modelo de trazos sueltos, que no se
publica); en los motores del dado y del laboratorio, cero. **Control `mudo`** (la hebra deja de
declarar el sangrado): **63 de 232**. Está en `mil.sh` como bloque `canto`. No mide las obras con
fondo en degradado (20 de 1.160: no hay un color de fondo que restar) ni lo contrario —un trazo que
declara sangrar y no llega—, que no se ve. Del bloque `obra` quedan sin control garabatos, pizcas y
muestrario. No se toca el algoritmo.

**Vuelta 140 — el bloque por CORTE (`corte`, solo laboratorio).** Revisando las hojas de comparación con el
autor (7 de diciembre, mañana), el juicio de la noche era generoso: las familias estaban lejos de sus
referencias, y la causa no era de parámetros sino de construcción. Los motores ponen piezas una a una y
descartan las que chocan; eso da siempre un reparto de piezas con aire. El bloque denso de la
referencia está hecho al revés: es una masa que se CORTA, y la línea blanca es la incisión entre dos
piezas, no el hueco entre dos barras.
`corte` reutiliza la silueta y la rejilla de `trabado`, pero cambia el reparto: en vez de pasear y
trocear lo andado, reparte TODAS las celdas libres en caminos de 4–8 celdas vecinas que doblan tras
dos o tres en línea (40 repartos por candidato; se queda el que deja menos celdas sueltas, menos
piezas rectas y menos cortas). Dos reglas que salieron de mirar las hojas: **una pieza no se toca a sí
misma** (sin espirales ni us cerradas sobre su propio brazo: el hueco de una u lo llena otra pieza, que
es lo que la traba) y **el contorno se muerde** (la caja pierde 2–5 celdas de esquina). Banda más gruesa
que en `trabado` (0,10–0,122), canal de pelo.
**Juicio frente a la referencia (hoja `62_corte_compara`, no está en el repo):** mucho más cerca que
`trabado` —se lee masa cortada, piezas en ele, ese y u que se traban—. **Lejos todavía en:** el
contorno sigue siendo casi un rectángulo (la referencia tiene cabos que salen del bloque, como dientes,
y entrantes hondos); hay menos piezas y más gruesas que en la referencia; ninguna pieza va en oblicuo
ni con quiebros cortos.
**Batería** (`corte` ×3 formatos): solape 0 de 450; auto-pisado 0 de 210 (antes de las dos reglas,
2 de 150); pelo 0 por debajo de g en 60; canto 0 de 120; determinismo 9 de 9.
**`canto.js` corregido de paso:** tomaba como papel el color más frecuente de todo el lienzo; con un
bloque grueso en régimen «media» la tinta cubre más que el papel y daba falso positivo. Ahora el papel
es el color más frecuente del propio anillo del borde. Sano 0 de 610 en la mezcla; control `mudo`
sigue disparando (63 de 244).

**Vuelta 141 — `corte` mirado con los tres criterios del autor** (orientación, composición general,
relación entre trazos), contra la referencia del bloque:
- **Relación entre trazos: UNO MANDA.** En la referencia una ele larga recorre el costado entero; en
  `corte` todas las piezas medían lo mismo. La primera pieza del reparto es ahora larga (11–16
  celdas, `largoMayor`), sale de una esquina y va pegada al contorno (gira cada 4–8 celdas, no cada
  2–3).
- **Composición: el bloque tiene salas.** La referencia no es maciza: lleva dos o tres vacíos dentro,
  uno con salida. Con `ventanaMax` 0,05 no cabía ni una ventana de 2×2; ahora 0,15, y más celdas
  (42–58) con banda algo más fina (0,086–0,10).
- **Orientación: el escalón oblicuo.** Donde una pieza se desplaza de lado una sola celda y sigue en
  la misma dirección, la referencia da el paso en diagonal (45–60°). `jogC`: las dos esquinas del
  escalón se retiran 0,3–0,5 de celda. La diagonal solo se ALEJA de las celdas vecinas —nunca pisa—,
  pero abre una cuña de blanco contra la vecina; por eso se exige que al menos uno de sus dos lados dé
  a vacío (ventana, mordisco, fuera). Con los dos exigidos casi no salía; sin exigir, dos cuñas por
  escalón.
**Juicio:** se acerca en jerarquía y en salas; el escalón oblicuo sale en la mitad de las obras.
**Sigue lejos en:** el contorno (la referencia tiene dientes que salen y un costado con forma de E;
el nuestro es casi una caja), la composición en el pliego (siempre centrado; la referencia se apoya a
un lado) y el ancho de banda, que en la referencia varía de pieza a pieza más que aquí.
**Batería** (`corte` ×3): solape 0 de 450; auto-pisado 0 de 150; pelo 0 por debajo de g en 60; canto 0
de 90; determinismo 6 de 6.

**Vuelta 142 — el nudo de lazos por CORTE (`bucle`, solo laboratorio).** El mismo principio que `corte`,
llevado a la línea fina. Los `lazos` de anoche ponían polígonos sueltos en fila con bandas dobles que la
referencia no tiene. Mirada otra vez con los tres criterios, la referencia es:
- **composición:** una cadena que entra por el canto izquierdo casi horizontal, se dobla y baja en
  diagonal hacia la derecha; el tercio de abajo queda vacío;
- **relación entre trazos:** celdas vecinas con DOS paredes paralelas a un pelo (cada celda tiene la
  suya), contornos que se cierran muriendo a un pelo contra su propio arranque, un trazo dentro de la
  celda mayor que corre junto a su pared y se quiebra hacia el fondo (el «7»), y una pata que baja;
- **orientación:** casi todo oblicuo, ángulos obtusos, pocas escuadras.
`bucle` construye eso así: un eje curvo (bézier) que entra tendido y baja; tres o cuatro cortes
ladeados a lo largo del eje, cada uno con un quiebro; cada celda (el espacio entre dos cortes, con un
vértice sacado arriba y abajo) se dibuja con su contorno METIDO media distancia hacia dentro, así que
dos celdas vecinas quedan con la pared doble a un pelo sin buscarla. El contorno arranca en el vértice
más cercano a la escuadra y muere a un pelo contra su primer lado; la primera celda entra desde el canto
por la prolongación de su lado más tendido; la última sale en pata desde su vértice más bajo; la celda
mayor lleva el «7» a D de su lado de arriba más largo, con un giro de 110–130°.
Una prueba al final del motor quita el trazo que se arrime a otro a menos de D (o de un pelo, en un cabo)
o que se pise a sí mismo: `pon` no compara entre sí los trozos que salen de UNA misma polilínea, y la pata
que cruzaba su propia celda daba solapes (8 de 450) y el «7» cerrado en punta, auto-pisados (9 de 300).
**Juicio:** es el primer motor que se lee como la referencia en estructura —cola, cadena, pared doble,
«7», pata—. **Sigue lejos en:** las celdas parecen rebanadas (cortes casi paralelos entre sí; en la
referencia las celdas son más redondas y una envuelve a la siguiente), la pared doble no sigue por fuera
de la cadena como en la referencia, y la diagonal final baja menos.
**Batería** (`bucle` ×3): solape 0 de 450; auto-pisado 0 de 300; pelo 0 por debajo de g en 90; canto 0 de
90; determinismo 6 de 6.

**Vuelta 143 — el nudo de líneas por construcción (`tejido`, solo laboratorio).** El `nudo` del sorteo es
el tipo más flojo (piezas dispersas, sin centro). Mirada con los tres criterios, la referencia es:
- **composición:** una figura contenida en el centro del pliego, con tres patas que bajan hasta el 75 %
  como las de una mesa; entra por la izquierda y sale por la derecha SIN tocar los cantos;
- **orientación:** casi todo vertical u horizontal, con quiebros cortos y oblicuos; los haces de
  arriba arrancan todos cortados a la misma altura;
- **relación entre trazos:** un lazo a la izquierda (la vertical de ese lado dobla y se hace la
  horizontal de abajo), un haz de dos o tres que baja al centro, una pareja a la derecha que dobla
  hacia el canto, la línea que entra y se hace pata, y CRUCES donde uno de los dos se interrumpe a un pelo.
`tejido` construye esas piezas en ese orden de puesta; el orden decide quién se interrumpe en el cruce
(`pon` corta al que llega después): la horizontal va primero y las patas se cortan bajo ella; la entrada y
la barra de arriba van al final y se cortan contra lo que cruzan. Cada línea avanza con quiebros cortos
oblicuos y una deriva lateral (`onda`). La misma prueba final que `bucle`.
**Juicio:** se lee como figura con patas, lazo y haces —más cerca de la referencia que el `nudo`—,
**pero sigue lejos:** es rígido, casi un peine; en la referencia las líneas se cruzan unas sobre otras
en el centro (trama) y aquí solo se cruzan las patas con la horizontal; la entrada a menudo queda en
un muñón porque choca con la vertical del lazo; en cuadrado se aplasta.
**Batería** (`tejido` ×3): solape 0 de 450; auto-pisado 0 de 300; pelo 0 por debajo de g en 60; canto 0
de 90; determinismo 6 de 6.

**Vuelta 144 — la travesía como río (`gesto`, solo laboratorio).** La referencia (el cartel de 1972) no
es un haz que dobla: es un río. Con los tres criterios:
- **relación entre trazos:** un haz grueso de dos bandas a un pelo baja de arriba abajo; una tercera
  banda corre pegada a él y se SEPARA hacia un lado; otra LLEGA desde el otro y se le junta; un
  corchete fino enmarca a un lado. Lo grueso manda, lo fino enmarca;
- **orientación:** vertical dominante con quiebros grandes y oblicuos (35–60°); los brazos se van en
  diagonal y acaban tendidos;
- **composición:** el haz cerca del centro, el corchete al canto, mucho blanco.
La clave del brazo que se separa, y fue lo que falló en el primer intento (revertido): un brazo que
sale en un ángulo cualquiera choca con los quiebros de más abajo del propio haz y `pon` lo deja en
trozos paralelos. Aquí el brazo es la paralela del haz hasta un vértice donde el haz TUERCE, y desde ahí
SIGUE RECTO —como un brazo de río—, así que se aparta solo; se acepta si a esa distancia queda a más de
2,5 D del haz. La que llega es lo mismo al revés: la prolongación hacia arriba de un tramo de la
paralela. Los dos acaban tendidos hacia fuera.
**Juicio:** se lee como el gesto de la referencia —haz que manda, brazo que se va, brazo que llega—.
**Sigue lejos en:** el corchete no se cierra (barras y línea fina sueltas: en la referencia la línea
une las dos barras), el brazo que llega a veces corta la línea fina, y las bandas son de ancho
uniforme (en la referencia ensanchan en los quiebros).
**Batería** (`gesto` ×3): solape 0 de 450; auto-pisado 0 de 300; pelo 0 por debajo de g en 90; canto 0
de 90; determinismo 6 de 6.

**Vuelta 145 — una sola distancia entre trazos (`gesto`, solo laboratorio; `verificacion/distancia.js`).** Lo dijo el
autor mirando la travesía: en la obra hay UNA distancia entre los trazos que se relacionan y se mantiene en toda la
iteración; aquí las paralelas iban a un pelo pero el haz quedaba lejos de la barra de arriba. Y luego: casi nunca hay
un trazo que no se relacione con ningún otro. Las dos cosas se miden ahora sobre la geometría (`distancia.js`): para
cada par, el blanco entre sus secciones de tinta (cabos planos); un par se relaciona si ese blanco es menor de 0,85
bandas (el vecino del vecino queda a una banda y dos g y no cuenta); a pelo es 0,8–1,35 g; por encima, AIRE DE MÁS;
y un trazo SUELTO es el que no tiene ninguno a pelo.
Lo que lo rompía, por orden de peso:
- **el recorte común deja corto el cabo que va de frente.** Avanza el cabo cortado como mucho muestra y media (ese
  tope es para el vecino de costado) y, de frente contra una barra, se quedaba a 0,6 bandas. No se toca el motor
  común —lo usan las otras hebras—: en `gesto`, cada cabo mira hacia delante hasta 1,5 D y, si hay tinta, avanza
  hasta quedar exactamente a g (se mide con el cabo plano entero). Sin nada delante es un cabo libre y no se toca;
- **la prueba final era asimétrica:** mirando la barra, veía el cabo del haz a W/2 + g de su costado y lo trataba como
  dos paralelas demasiado juntas: borraba la barra (329 de 1329 trazos). Ahora, si lo más cercano del otro es SU
  cabo, basta media anchura más g (8 de 1329, los de antes);
- **las hebras del haz se ponían con `pon`**, que las cortaba a D de la barra; en la de dentro del primer quiebro el
  tramo recto que sobraba era una uña y se quitaba, y la hebra arrancaba en diagonal 0,8 bandas por debajo. Con
  corchete se ponen a mano (están construidas a un pelo); el haz sale de la barra en perpendicular, con un tramo
  recto de al menos 1,5 bandas antes del primer quiebro; la barra de arriba tapa todas las hebras que arrancan;
- la línea fina y el brazo que muere contra ella se ponían a mano ya en esta vuelta (la fina pesa 0,24).
**Medido** (`gesto` ×3, 60 obras): a pelo 449 de 450 pares que se relacionan; aire de más 0 (antes, contando igual,
148 en 60 de 60 obras); 1 par a 0,75 g (una barra de abajo contra un quiebro); trazos sueltos 0. **Control** `aire`
(la segunda hebra un 30 % más lejos): 58 de 60 obras con aire. Bloque `distancia` en `mil.sh`.
**Las otras tres, medidas igual (30 obras cada una), para saber cuánto falta:**

| tipo | pares a pelo | aire de más | por debajo de 0,8 g | trazos sueltos |
|---|---|---|---|---|
| `corte` | 354 | 118 (29 de 30 obras) | 41 | 6 de 317 |
| `bucle` | 101 | 22 (14 de 30) | 0 | 11 de 152 |
| `tejido` | 125 | 125 (29 de 30) | 0 | 90 de 290 (30 de 30 obras) |

**Batería** (`gesto` ×3): solape 0 de 150; auto-pisado 0 de 99; pelo 0 por debajo de g en 30 (mínimo 1,21 g); canto 0
de 30; determinismo 20 de 20 y misma huella a tres resoluciones 20 de 20.

**Vuelta 146 — `corte` deja de ser ortogonal (solo laboratorio).** El autor: en la obra de Chillida los ángulos y la
orientación de los trazos son mucho menos uniformes que aquí (casi todo a 90° con algún 45°). Girar cada pieza no sirve: rompe
la distancia con la vecina. En la referencia los vecinos comparten la línea de corte y se inclinan juntos. Eso ya existía en el
motor —la cizalla por bandas de la vuelta 52, con el ensanche 1/cos θ que no deja juntarse a las oblicuas— y `corte` no la
usaba: ahora sí, 6–14° entre filas y 5–12° entre columnas, una banda de cada siete sin inclinar.
**Medido** (30 obras ×3): solape 0 de 150; pelo 0 por debajo de g. **Coste:** pares con aire de más de 118 a 252 (el ensanche
se nota donde la banda va recta). Con ángulos menores (5–10°) baja solo a 227: el aire de `corte` viene sobre todo del corte, no
de la cizalla, y se trata aparte.

**Vuelta 147 — la distancia común, punto a punto (`corte`; `verificacion/paralelo.js`).** El autor lo precisó: un trazo es
un conjunto de puntos; los que están paralelizados con los de otro trazo quedan a la distancia COMÚN, la misma en toda la obra;
cuando un punto se separa, el trazo ya es libre. Lo que está mal es lo de en medio: dos cuerpos que van juntos con un hueco que
cambia. `paralelo.js` lo mide así: cada punto del eje (cada W/4), su blanco hasta la tinta ajena (secciones de cabo plano); a
pelo, libre (una banda o más) o ENTRE MEDIAS. La cifra: de los puntos que van junto a otro, qué parte está a la distancia común.
Antes de tocar nada: `corte` 8,8 %, `bloque` (el del dado) 30 %, `gesto` 67 %, `bucle` 88 %, `tejido` 92 %.
En `corte` el hueco se emborronaba por cuatro sitios, medidos quitándolos uno a uno: la anchura al azar por pieza (`anchoVar`),
la gubia, y sobre todo el ensanche 1/cos θ de la cizalla —que es para el peor caso y en la banda recta es aire—. Ahora:
- **la anchura la da el corte** (`anchoTilt`): la rejilla no se ensancha, y cada tramo toma la distancia a su vecina a eje,
  P·det J/|J·e| con J el jacobiano de la deformación, menos el hueco. La anchura respira con la inclinación; el hueco no. Llega
  al pintor como un perfil de anchura a lo largo del trazo (`gubia.perfil`, entero, sin la mitad que se aplica al temblor);
- sin anchura al azar ni gubia;
- **el hueco del bloque es el del bloque:** en las dos referencias el blanco entre bandas es cerca de un tercio de la banda, no un
  pelo (el pelo venía del cartel de la travesía). `gam` 0,28–0,38.
**Medido** (30 obras ×3): a la distancia común 68 % de los puntos juntos (entre medias 28 %, todo entre 1,35 y 3 huecos);
trazos sueltos 0; solape 0 de 90.
**Sigue mal:** alguna obra se deshace en bloques separados más que la distancia común (en la hoja, la sexta); queda un 28 % entre
medias que no he localizado aún.

**Vuelta 148 — el primer trazo de la travesía, protagonista (`gesto`); `paralelo.js` afinado.** El autor: le falta alma; quizá
el número de curvas y los ángulos; es importantísimo que el primer trazo sea de interés. El de antes quebraba dos o tres veces,
siempre 35–60°, alternando lado, y luego se estiraba en vertical. Ahora (`madre`): un tramo recto de salida bajo la barra y tres
a cinco QUIEBROS —el trazo sale de lado con su propio ángulo (la mayoría 15–30°, otros 35–55°, alguno 60–72°) y su propio largo,
y vuelve a bajar—; los tramos de bajada ladeados 3–10°; el lado lo decide la deriva, no la alternancia; se encaja escalando igual
en los dos ejes (los ángulos quedan). Un primer intento dejaba vagar el rumbo y los ángulos pequeños se sumaban en una curva hacia
un lado: descartado. Se rechaza el trazo si sus paralelas (a D y 2D, a los dos lados) pierden o invierten un tramo. Los brazos se
separan solo donde el haz tuerce 35° o más. Sin temblor de anchura por trazo en `gesto`, `bucle` y `tejido`.
**`paralelo.js`, tres arreglos de la propia medida** (comprobados a mano sobre la geometría, no supuestos): el inglete de cada
esquina entra como tinta; cada punto toma lo más cercano de su vecindad (±media banda: junto a un quiebro su sección no es la
parte más cercana de la banda); y lo que tiene delante el CABO de otro trazo es un contacto, no dos cuerpos que van juntos.
**Medido** (30 obras ×3, a la distancia común de los puntos que van junto a otro): `gesto` 91 %; `corte` 85 %; `bucle` 95 %;
`tejido` 94 %; `bloque` (el del dado) 55 %. Control `aire` en `gesto`: 37 %. `gesto`: solape 0 de 90, auto-pisado 0 de 60, pelo 0
por debajo de g, canto 0 de 30, determinismo 12 de 12 a tres resoluciones, trazos sueltos 0.
**Sigue mal:** el marco (barra de arriba a todo lo ancho, línea fina de arriba abajo, barra de abajo) hace una puerta; en el cartel
las barras salen del haz hacia el canto y no veo la línea fina. Pendiente de que lo confirme el autor.

**Vuelta 149 — la travesía, con la gramática del cartel (`gesto`).** El autor: todos los trazos salen del marco (el pliego) menos
uno, el del centro; todos se relacionan, también las barras, en perpendicular; hay un solo solape, la vertical que cruza la barra de
arriba; y «haz el trazo del centro, luego los puntos paralelizados, y a eso le salen puntos no paralelizados: con eso vas
construyendo todo». Antes de tocar el motor se comprobó con el propio cartel (estudio fuera del repo, la imagen es de terceros):
separado en sus siete bandas por los pelos blancos, medidas sus distancias al centro —el rojo va a 27–29 px del centro casi todo su
recorrido, con bandas de 25— y reconstruido desde el centro por paralelas a D y unos pocos puntos propios: ~20 puntos a mano y
todo lo demás derivado coincide en un 85 % de la tinta. El motor hace ahora eso mismo: el CENTRO (un quiebro decidido, o dos, y un
brazo que tuerce y ondula; libre por los dos cabos); FUERA (el centro a D, entero; arriba hasta morir contra la barra, abajo hasta
el canto); DENTRO (el centro a D por el otro lado, solo arriba; cruza la barra, que se parte a un pelo; abajo se separa: de lado,
arriba en oblicuo, al canto); el TERCERO (paralela del brazo de dentro que se encuentra con el centro a D y baja con él; luego se
separa hasta el canto); y las barras, que mueren de frente contra lo que encuentran. Proporciones del cartel; espejo la mitad de
las veces. Se van el corchete y la línea fina (el autor: «no es nada del cuadro»).
**Medido** (30 obras ×3): a la distancia común 86 % de los puntos juntos; trazos sueltos 6 de 204; solape 0 de 90; auto-pisado 0
de 60; pelo 0 por debajo de g; canto 0 de 30; determinismo 9 de 9 a tres resoluciones.
**Lo que separa aún la reconstrucción del cartel** (mirado ampliado, por orden de peso): (1) solo el filo que se relaciona es
paralelo; el filo libre va por su cuenta, y la anchura varía 21–28 px mientras el pelo no; (2) las esquinas de fuera son blandas y
las de dentro vivas; (3) los cortes de los cabos van sesgados; (4) los pelos tuercen en curva, no en quiebro; (5) el cruce con la
barra lleva pelo solo a un lado. Lo siguiente es la banda como DOS filos (el de la relación, derivado; el libre, suyo).

**Vuelta 150 — el cartel reconstruido al 98,9 % y lo que eso enseña (`gesto`).** El autor pidió iterar la reconstrucción hasta
el 99 %. Estudio fuera del repo; lo que se aprende, aquí. (1) **La medida.** A 458 px de alto, ni calcando el contorno con 490
puntos se pasa del 96,5 % de tinta común: el píxel del filo ya es un 3,5 %. Se puntúa perdonando 1,5 px de filo: el contorno
calcado da 100 % (116 puntos) y 99,6 % (94). (2) **La gramática basta.** Con el centro, las paralelas a D, unos pocos puntos por
separación, un ancho por banda (24,4–25,5 px) y el ángulo de corte de cada cabo libre (−8° a +4°), ajustados por búsqueda y todo lo
demás derivado: 98,9 %. Como papel cortado —los filos de relación derivados del vecino más el pelo, que en el cartel es constante:
3 px ± 0,5 entre verde y cian a lo largo de 287 px— llega al 99,8 %. (3) **Lo que no es regla, la mano:** virutas de 0,1 a 0,25
bandas en los filos libres y el corte de algún cabo (el error, repartido: cabos 3,7 %, codos 2,8 %, tramos 0,7 % antes del ajuste).
Esto entra en el motor como azar medido. Las «esquinas blandas» no pesan a esta resolución (redondear el eje empeoraba el ajuste).
**En el motor, esta vuelta:** los cabos libres se cortan sesgados 2–10° (la cara del cabo, `caras`, que el pintor ya sabía cortar);
el cierre de cabos ahora también RETROCEDE (las barras, puestas por distancia horizontal contra una hebra ladeada, quedaban dentro
del pelo y la prueba final las borraba: 29 de 48 borrados); el centro se simplifica ANTES de sacar sus paralelas, y los trazos
derivados ya no se vuelven a simplificar al ponerse (fundir tramos sacaba al tercero de su paralela, a 0,97 W del centro, y se
borraba en una obra de cada tres); el codo del centro se busca por posición. Control `aire` repuesto sobre las paralelas del centro.
**Medido** (`gesto` ×3): a la distancia común 92,6 %; siete trazos en todas las obras; sueltos 1 de 420; solape 0 de 90;
auto-pisado 0 de 60; pelo 0 por debajo de g; canto 0 de 30; determinismo 9 de 9 a tres resoluciones; control `aire` 41 %.

**Vuelta 151 — `gesto`: el centro arranca contra la barra; proporciones del cartel.** En el cartel el centro también muere
arriba, a un pelo bajo el trozo corto de la barra; lo que no toca el canto es su otro cabo. Y la bajada del cartel son 7 bandas
de un pliego de 18; en un pliego cuadrado de 13, el 30–36 % de antes dejaba 4–5 bandas y el brazo de dentro, que sube unas 2,
chocaba con la barra en todas las tiradas (7185 de 7186 intentos rechazados por eso: se contó antes de tocar). Ahora la barra a
un 10–15 % de la altura y la bajada un 40–46 %.
**Medido** (`gesto` ×3): a la distancia común 92,4 %; siete trazos en todas; sueltos 0 de 420; solape 0 de 90; auto-pisado 0 de
60; pelo 0 por debajo de g; canto 0 de 30; determinismo 9 de 9 a tres resoluciones; control `aire` 38,8 %.

**Vuelta 152 — la mano de `gesto`, medida en el cartel.** Lo que la gramática ajustada no explica del cartel (el 1,1 %) son
virutas de 0,1–0,25 bandas en los filos libres: la mano. El motor ya la tenía —cada filo su poligonal, nudos cada 0,8–2,4
anchuras, ±0,045 W— y `gesto` la usaba a 1. Un tipo puede traer ahora su propia mano (`vibra` en la configuración; el mando del
laboratorio manda si se toca): `gesto` 1,5. A 2,2 las barras salían como cintas y algún pelo ondeaba; en el cartel las barras son lo
más recto (su anchura varía ±1,4 px), así que **las barras van sin mano** (`recta`, también en la geometría que leen las
herramientas). El halo corta al vecino con el mismo filo: el pelo no cambia (pelo.js: mínimo 1,17 g, 0 por debajo).
**Medido** (`gesto` ×3): distancia común 92,4 %; solape 0 de 90; canto 0 de 30; determinismo 9 de 9 a tres resoluciones.

**Vuelta 153 — el bloque, medido contra su referencia (`corte`).** El mismo ejercicio que con el cartel (estudio fuera del repo).
(1) **Papel cortado:** la referencia es una silueta llena menos cortes de anchura constante —12 px, entre 10 y 14, con bandas
de 56 px que van de 43 a 69— menos 5 huecos; reconstruida así, 99,7–99,8 % (misma tolerancia relativa que el cartel). Es lo que
hace `corte` desde la vuelta 147: la anchura absorbe, el corte no. El blanco medido es 0,21 de la banda: `gam` 0,19–0,24 (era
0,28–0,38, a ojo). (2) **La orientación** (el autor: «los ángulos y la orientación de los trazos son mucho menos uniformes»),
medida por largo de filo (`orient.py`): la referencia tiene un tercio de los filos a menos de 2° del eje, un cuarto a 2–5°, un
quinto a 5–10° y un 15 % a 10–20° (mediana 3,5°); `corte` (vuelta 146) sacaba un solo ángulo por obra y tres cuartos de los filos
iban a 5–20° (mediana 8,4°): había cambiado una uniformidad por otra. Ahora cada banda de la cizalla saca su ángulo de esa mezcla
(`zigMezcla`): 31/24/25/17 % y mediana 4,2°. (3) **Piezas:** codos por pieza en la referencia 29 % rectas, 36 % un codo, 14 %
dos, 21 % tres o cuatro; `corte` 24/49/18/9 %. Faltan piezas en U y en E, y huecos; queda para otra vuelta.
**Medido** (`corte` ×3): distancia común 82,9 % de los puntos juntos (entre medias 2,3 %); sueltos 0; solape 0 de 90; pelo 0 por
debajo de g; canto 0 de 30.

**Vuelta 154 — `tejido` deja de ser ortogonal; los números de la gramática para bucle y tejido (`gramatica.py`, estudio).**
Sobre la referencia y la salida (hoja de 12): qué parte de cada trazo va JUNTO a otro, el pelo, el tramo recto, la orientación.
Nudo de lazos (bucle): junto 62–65 %, pelo 0,14–0,33 W, tramo 1,7–2,3 W; `bucle`: junto 35 %, pelo 0,47, tramo 4,3 —su problema es
la gramática, no el acabado—. Nudo de líneas (tejido): junto 64 %, tramo 1,6, y solo el 12 % del filo a menos de 2° del eje;
`tejido`: junto 63 %, tramo 1,8, pero el 71 % del filo sobre el eje. Arreglado como el bloque: cizalla por bandas con la mezcla
medida, aplicada a cada trazo ANTES de ponerlo (`ponT`; aplicada después, la prueba final borraba trazos y lo junto caía al 25 %), y
con tope de 7°: `pon` corta lo que se acerca a menos de 0,985 D, y a 12° dos paralelas quedan a 0,978 D —cortaba justo las parejas—.
Ahora: filo sobre el eje 25 % (2–5° 36 %, 5–10° 22 %); junto 54 %. Falta el 10–35° de la referencia, que son tramos que ya van
en oblicuo. **Sigue mal en `tejido`:** 100 de 315 trazos sueltos —la regla del autor, «todos se relacionan»—; era 90 de 290.
**Medido** (`tejido` ×3): distancia común 88,4 %; solape 0 de 90; auto-pisado 0 de 60; pelo 0 por debajo de g; canto 0 de 30;
determinismo 9 de 9 a tres resoluciones.

**Vuelta 155 — `bucle` crece por paralelos (solo laboratorio; NO está aún).** La referencia del nudo de lazos, separada en sus 8
trazos y medida (`ejes_ref.py`, estudio): trazos de 17–42 bandas (216 en total) que quiebran cada ~2; giros de 25–45° el 41 %, 10–25° el
24 %, 45–70° el 21 %, casi nunca más de 70°; el 59 % de los giros va del mismo lado que el anterior (rachas de 2,2, alguna de 9); cada
trazo corre en paralelo a 2–3 de los otros a tramos (15–47 % de su largo), a 1,15–1,4 bandas de eje a eje; como mucho tres juntos.
El motor ahora es la regla del autor tal cual: un primer trazo largo que viaja; cada trazo nuevo toma un tramo de uno puesto con un
lado libre, corre a D, se separa por los dos cabos ALEJÁNDOSE del anfitrión y vaga con esos giros; donde encuentra otro, muere a un
pelo; y el conjunto se centra en el pliego. Un intento intermedio (cascada de arcos encajados) se descartó sin subirlo.
**Medido** (`bucle` ×3): distancia común 93,5 %; junto (gramatica.py) 43–52 % contra 62 % de la referencia y 35 % de la versión
anterior; tramo recto 1,8 W (referencia 2,3; antes 4,3); sueltos 26 de 260; solape 0 de 90; auto-pisado 0 de 60; pelo 0 por debajo de
g; canto 0 de 30; determinismo 9 de 9 a tres resoluciones.
**Lo que falta, mirado al lado de la referencia:** la densidad —la referencia es un nudo prieto que se cierra en celdas: los trazos
mueren unos contra otros encerrando huecos; aquí hay pocos, separados, y casi nunca cierran— y el carácter del trazo —la referencia
es poligonal, tramos rectos y esquinas limpias; aquí, con los giros encadenados, ondula como una línea—.

**Vueltas 156–157 — `bucle` comparado contra el original, por estructura.** El autor: «sigue faltándole mucho; sigue aplicando la
lógica de comparativa contra el original». Se midió lo que hace al original lo que es, y lo mismo en el motor, obra a obra:
- **la forma del trazo** (simplificación ESTRUCTURAL de 0,4 bandas; a 0,15 el temblor de la mano contaba como vértice y daba tramos
  de 1,7 y giros suaves, y el motor ondulaba): tramos de 3 bandas (2 a 7), giros de 25–45° el 39 %, 45–70° el 29 %, 70–100° el 18 %,
  suaves solo el 14 %; el lado del giro apenas persiste (53 %). El motor vaga ahora con eso: poligonal, no ondulado;
- **como mucho tres juntos**, por proximidad (a menos de tres separaciones, un solo trazo además del anfitrión): con la regla por
  parentesco salía un haz de cinco;
- **los cabos** (`cabos.js`, sobre la geometría; en el original sobre sus 8 ejes, desde la punta del cabo —el esqueleto de la imagen
  hincha la cifra: sus espolones en cada esquina daban un 81 % falso—): el original, 56 % de los cabos muere contra otro trazo, 12 %
  casi, 31 % libres. El motor tenía 9 % / 74 % / 18 %: los cabos se paraban CERCA de otro, a una banda, ni libres ni muertos. Ahora el
  trazo busca dónde morir —desde su segundo tramo tuerce hacia el punto más cercano de otro, con un giro de la mezcla— y al final los
  cabos se cierran al pelo: el cierre de cabos de `gesto` es ahora compartido (`cierraCabos(alcance, sesgo)`; `gesto` 1,5 D y cabos
  libres sesgados, `bucle` 2,5 D). Ahora 39 % / 43 % / 19 %;
- **las celdas** (blancos encerrados, `estructura.py`): el original 5; el motor 0 en las 12 obras de la hoja; ahora 0–4 (media 1,1).
**Medido** (`bucle` ×3): distancia común 92,7 %; sueltos 17 de 250; solape 0 de 60; auto-pisado 0 de 60; pelo 0 por debajo de g;
canto 0 de 30; misma huella a tres resoluciones 9 de 9. `gesto`, tras sacar el cierre a función: las mismas cifras que antes.
**Falta:** más cabos que mueran (39 contra 56 %) y menos que se queden a una banda (43 contra 12 %); más celdas (1,1 contra 5); y la
cascada en diagonal del original.

**Vuelta 158 — los cabos de `bucle`, comparados como en el original.** `cabos.js` mide ahora desde el CORTE del cabo (centro y las dos
esquinas: el que llega sesgado toca con la esquina) y clasifica también el ángulo. El original, medido igual sobre sus 8 ejes: 56 %
mueren contra otro (ninguno de costado), 25 % se quedan cerca, 19 % libres. Lo que se corrigió, por orden:
- **ningún trazo acaba aún en paralelo** (el original: 0 de 16; aquí, una cuarta parte): un trazo que no se separa por los dos cabos no
  nace; el tramo paralelo no llega a los cabos del anfitrión; y al buscar dónde morir, solo valen blancos DELANTE (menos de 75° del
  rumbo) que se crucen a 35° o más —si no, se acercaba de refilón y acababa de costado—;
- **alguno se queda corto a propósito** (el autor, 13:40): al chocar, 4 de cada 10 veces el cabo se para antes, con 0,5–1,1 bandas
  de blanco, y el cierre de cabos lo respeta; el cierre cierra con probabilidad 0,55.
**Medido** (`bucle`, 30 obras): mueren contra otro 66 % —de ellos 14 % aún de costado: de frente, 52 %—, cerca 13 %, libres 21 %
(original 56 / 25 / 19, 0 de costado). Distancia común 91,8 %; sueltos 15 de 203; solape 0 de 60; auto-pisado 0; pelo 0 por
debajo de g; canto 0; misma huella a tres resoluciones 9 de 9.
**Cuesta:** las celdas bajan (8 de 12 obras sin ninguna; el original, 5). Es lo siguiente.

**Vuelta 159 — la composición de `bucle`, medida contra el original; y el acabado.** El autor: «compositivamente puede mejorar aún; …
incluso el acabado de la línea, el trazo». Medido (`composicion.py`): el original es un nudo alargado 2,1 veces a 32° —tumbado— que cruza
el 93 % del ancho; la otra estampa de la familia, tumbada en horizontal (1,6). `bucle` salía en cualquier dirección, a menudo de pie
(105–130°), llenando el 46–83 % del ancho, y con la mitad del largo de trazo (118 bandas contra 229, medidas igual, con el esqueleto).
Ahora: el crecimiento vive en una ELIPSE tumbada (0–35° o su espejo, alargada 1,6–2,3, que cruza casi todo el ancho; el trazo que se sale
más de un 15 % se para, como en el canto), el primer trazo arranca en un extremo y viaja por su eje, y la obra crece hasta el largo total
del original, no hasta un número de trazos. La regla de «como mucho tres juntos» solo cuenta lo que va AL LADO (la mitad del tramo a menos
de tres separaciones), no lo que cruza: en un nudo prieto siempre cruza algo, y rechazaba 37 000 intentos. Acabado: la mano medida del
cartel (`vibra` 1,5) y los cabos libres sesgados 2–10°, como `gesto`.
**Medido** (`bucle`): eje del conjunto 2–30° o 143–173°, alargamiento 1,3–2,5, 60–90 % del ancho; largo total 139 bandas (108–222);
celdas 0–4; cabos que mueren 59 % (original 56), libres 30 % (19); distancia común 91,9 %; sueltos 20 de 261; solape 0 de 60;
auto-pisado 0; pelo 0 por debajo de g; canto 0; misma huella a tres resoluciones 9 de 9.
**Falta:** largo (139 contra 229), celdas (media ~1,5 contra 5), los cabos que aún acaban de costado (75), y la cascada en diagonal.

**Vuelta 159b — el acabado de `bucle`, visto de cerca contra el original al mismo tamaño de banda.** Sus filos son rectos y tranquilos
(la irregularidad es la del grabado, no la del borde), la anchura casi constante y los cabos cortes limpios a escuadra; con la mano del
cartel (1,5) el filo temblaba cada banda. Ahora `vibra` 0,5 y cabos a escuadra. Sus codos grandes parecen romos por fuera; aquí son
ingletes vivos por la regla del autor (`ESQUINA = 0`, «las esquinas son vivas, nunca curvas»): no se toca sin preguntarle. (Redondear el
eje rompía además la distancia común: 91,9 → 88,3 %.)

**Vuelta 160 — el codo de `bucle`, el del original.** De cerca, en el original el lado de fuera de un codo grande es un bisel
(un corte recto, del orden de la anchura) y el de dentro es vivo. Lo medido manda sobre la regla general de esquinas vivas (el autor:
«prima la obra y el criterio de Chillida»): `bucle` trae `esquina: 1` —bisel entero por fuera, sin tocar el eje—, así que la distancia
común no se mueve (92,4 %). Las demás clases siguen con `ESQUINA = 0`.

**Vuelta 161 — `bucle` llega más cerca del largo del original.** Con contadores dentro del crecimiento se vio por qué el nudo se paraba en
124 bandas de las 229 del original. Cuatro cambios:
- **Tamaño en bandas.** El nudo del original mide 23 × 11 bandas de semieje; el nuestro, 18,5 × 9. Ahora se mide en bandas, y se encoge solo si no cabe en el pliego.
- **Solo la paralela que cabe.** De la paralela se queda el tramo seguido más largo que no choca. Antes se perdían 40 000 de 63 000 intentos.
- **Cauce.** El rumbo tiende al eje del nudo: 7 de cada 10 veces, cuando se aparta más de 35°.
- **Trazos largos, sin migas.** Un trazo nuevo nace con 12 bandas o más, y los restos de menos de 5 se quitan.

Resultado: unas 162 bandas de largo y la densidad del original (0,32 frente a 0,34). La distancia común se queda en 91,7 %. Sigue faltando
lo principal: **las celdas** (1 de media; el original tiene 5).

**Vuelta 162 — `bucle` cambia de arquitectura: cadena de lazos.** Al poner el original al lado al mismo tamaño se vio que no faltaba un ajuste:
el original es una cadena de 4–5 celdas convexas a lo largo de una banda que se comba, con las paredes repartidas en varios trazos que se
encuentran en T, costuras dobles donde dos lazos se tocan, un trazo que parte una celda (el «7») y dos colas. El motor hacía cintas que
ondulaban: 1 celda de media. Ahora `celdas: true`:
- **La escalera.** Hay borde de arriba, borde de abajo y paredes que la cruzan. Cada pared tiene su inclinación y su quiebro; las celdas son casi cuadradas y de tamaño distinto.
- **Reparto en trazos.** Las paredes se reparten andando por el grafo, siguiendo hacia el mismo lado del giro anterior. Un trazo no vuelve a un nudo suyo, y no hay codos de menos de 60° interiores.
- **Las T, a mano.** El cabo retrocede hasta que su corte queda a medio trazo más un pelo del otro. Con `pon` se perdía un cuarto del largo.
- **Prueba final.** En `bucle` también perdona el cabo ajeno: con nudos en ciclo no hay orden que valga.
- **Costura y colas.** La costura doble es una U calcada de las paredes reales; el «7» y las colas salen hacia fuera.
- **Corrección.** Los cabos cortos ahora se mueven con el conjunto al centrarlo. Antes el cierre no los reconocía.

Celdas: de 1,3 a 3,1 de media (original, 5). Distancia común: 91,9 %. Cabos: 81 % mueren contra otro y 10 % libres (original, 56 % y 19 %).
La batería sale limpia.

**Vuelta 163 — vuelta atrás en `bucle`, por medida.** El autor: «hubo iteraciones mucho mejores previamente». Se renderizaron las 12 mismas
seeds de cada versión (154 a 162) y se midieron con el mismo método que el original. La medida que separa es el **largo de cada trazo**.
El original son 8 trazos de mediana 25 bandas, todos de más de 17. La 154 daba trazos de 26 bandas de mediana, con un 80 % de más de 17.
De la 155 a la 162, crecer por paralelas los troceó en piezas de 10–14 bandas, y la obra se leyó como garabato (155–161) o como esquema
(162), aunque la media de medidas subiera. Se vuelve a la construcción de la 154 y se conserva el acabado: mano 0,5, cabos a escuadra y
codo biselado. Distancia común: 95,5 %. Queda por cerrar: el 49 % de los cabos queda libre (original, 19 %), porque cada celda se queda
con la boca abierta.

**Vueltas 164–165 — el autor elige la base: «157 o 159».** El bucle vuelve a la 160, que es la 159 con el acabado medido de cerca.
Encima, la 165:
- **Ningún tramo salta por encima de otro trazo.** Se para en el primer punto donde se arrima y ahí muere. Antes, la punta caía libre
  al otro lado y `pon` partía el trazo en trozos.
- **Largo mínimo.** Un trazo nuevo nace con 12 bandas o más, y los restos de menos de 5 se quitan.

Trazo mediano: de 13 a 16 bandas (original, 25). Distancia común: 90,9 %. Batería limpia.

**Vueltas 166–167 — con las notas del autor sobre la hoja A/B/C.** Bien: haces de 3, nudo más grande, lazos que se cierran, diagonal que cae.
Mal: ramas tipo araña y piezas sueltas.
- **166.** El nudo se mide en bandas: semiejes 21–24, como el original de 39 × 31. De la paralela se aprovecha el tramo seguido que cabe,
  y solo hacen de anfitrión los trazos con sitio.
- **167.** El cabo que sale vuelve casi siempre a buscar dónde morir: 8 y 7 de cada 10, antes 5,5 y 4,5. Se cierra más (0,85). La
  diagonal va de 18 a 42° (original, 32°). Se quita el trazo que no se arrima a ningún otro.

Trazo mediano: 17,8 bandas. Eje mediano: 39°. Distancia común: 90,2 %. Batería limpia. Sigue faltando largo total (129 frente a 229) y que
los lazos cierren del todo.

**Vuelta 168 — regla del autor: cada trazo, paralelo a otro en algún tramo.** «Todos los trazos tendrán al menos más de un punto
paralelizado con algún otro». Tocar de cabo (una T) o pasar cerca no basta. Cada trazo necesita un tramo seguido de 2 bandas o más, fuera de
sus cabos, a la distancia común de otro (D ± 8 %). El que no lo tiene se quita, hasta 4 pasadas. Trazos sueltos: de 12 de 241 a 0. Distancia
común: 91,5 %. Batería limpia.

**Vuelta 169 — un solo nudo.** El autor: «sigue habiendo trazos no relacionados con el resto». Tres cambios:
- **Pareja más larga.** El tramo paralelo exigido pasa de 2 a 3 bandas seguidas.
- **Un solo grupo.** Los trazos que se tocan (a menos de 1,15 D) forman un grupo, y se queda solo el grupo más largo. El original es una pieza.
- **Volver a crecer.** Si la limpieza deja el nudo por debajo del 90 % del largo buscado, vuelve a crecer sobre lo que queda (hasta 3 pasadas).

Además, los cabos cortos se mueven con el conjunto al centrarlo. Distancia común: 91,7 %. Sueltos: 0 de 238. Batería limpia.

**Vuelta 170 — el último tramo va a morir.** El 45 % de los cabos se quedaba en el aire (en el original, el 19 %): se les acababan los
tramos sin encontrar a nadie.
- **Último tramo recto.** Si un cabo que busca acaba libre, va recto al trazo más cercano que tenga delante, a menos de 70° de su rumbo y
  de 10 bandas, siempre que lo cruce a 35° o más.
- **Más cabos que buscan.** Ahora buscan 9 y 8,5 de cada 10.

Al morir contra otros, los cabos cierran lazos y el nudo crece. Cabos libres: del 45 al 36 %. Largo total: de 139 a 173 bandas. Trazos: de 7
a 8, como el original. Acierto medio: del 66,7 al 70,9 %. Distancia común: 92,4 %. Sueltos: 0. Batería limpia.

**Vuelta 171 — la relación entre cabos.** El autor: «la relación entre algunos extremos no me gusta». Visto de cerca, había tres defectos:
- **Cabo contra cabo o contra esquina.** Un cabo moría contra el cabo de otro o contra su esquina, porque los blancos eran vértices. Ahora
  son puntos del costado: a 2 bandas o más de los cabos y a 1 o más de las esquinas.
- **Línea rota.** Dos cabos frente a frente con un hueco. Si siguen casi la misma línea y el hueco está vacío, se unen; si no, retrocede
  el que no muere contra nada.
- **Garfios.** Último tramo de menos de 1,5 bandas que tuerce más de 30°: se quita.

Un cabo que queda en el aire prueba un último tramo recto hasta un costado. Coste medido: cabos libres del 36 al 48 %, porque muchos
«muertos» lo estaban contra el cabo de otro, que ya no vale. Acierto medio: del 70,9 al 67,6 %. Distancia común: 91,5 %. Batería limpia.

**Vuelta 172 — el cabo que va a morir llega a un pelo.** El último tramo se paraba a 1,1 D del otro trazo, a medio palmo; ahora avanza a
pasitos hasta quedar a medio trazo más un pelo de su eje. El tramo final busca más lejos: 14 bandas y 80°, antes 10 y 70°. Cabos libres:
del 48 al 37 %, sin volver a cabo contra cabo. Acierto medio: del 67,6 al 72,6 %, el más alto hasta ahora. Distancia común: 92,0 %. Batería
limpia.

**Vuelta 173 — el cabo que fue a buscar dónde morir, cierra.** Antes, 4 de cada 10 se quedaban cortos a propósito y la celda se abría por
ahí. Ahora llegan a un pelo; los cortos quedan solo para los que no buscaban. Cabos: del 47 al 52 % mueren contra otro, y los libres bajan del
37 al 33 % (original: 56 y 19 %). Celdas medidas: sin cambio (1,5–2; original, 5). Distancia común: 91,2 %. Batería limpia.

**Vuelta 174 — gesto: la familia, no el cartel.** En la hoja de progresión, las tres seeds del gesto salían casi iguales al cartel, y eso
es calcar, no una serie. El autor: «el sistema puede cambiar todo eso, pero el motor debería ser capaz de producir el original, y que se
puedan identificar las familias».
- **Opciones de la obra.** Cada pieza del cartel es ahora una opción que se sortea una vez por obra, con el dado de la obra y no con el
  de cada candidato. Si no, ganaba siempre el candidato con todo. Las opciones: barra de arriba (que cruza el de dentro) 3 de 4; barra
  de abajo 2 de 3; el tercero 4 de 5; el haz que sube en vez de bajar 3 de 10; espejo 1 de 2.
- **Rangos.** Las medidas van en rangos que contienen las del cartel: arranque del 7 al 22 % de la altura, alto del 34 al 52 %, centro
  del 40 al 64 % del ancho, de 1 a 3 quiebros, y el brazo llega al 6–30 % del ancho.
- **`params.cartel`.** Fija cada opción en la del cartel: es la prueba de que el motor llega al original.
- **Mínimos.** `minTrazos` baja a 3. `falta()` deja de pedir haces al gesto. Se quita lo que se ve dentro del pliego en menos de 3 bandas.

Distancia común: 93,7 %. Batería limpia, salvo 1 trazo suelto en 148.

**Vuelta 175 — revisión a fondo: ¿llega cada motor a su original?** Hasta aquí se decía a ojo. Ahora se mide: los ejes de 400 seeds contra
los del original, a la misma caja, con la mejor posición, escala (±20 %) y reflejo; acierto = F1 a menos de media banda (estudio fuera del
repo). **El listón es 82**: es lo que dan dos fotos distintas de la misma obra. Dos originales sin relación dan 33–67.
La mejor de 400, antes de tocar nada: gesto 84, corte 70, tejido 61, bucle 56. **Solo llegaba el gesto.**
De paso se corrigen dos fallos del gesto. La regla «sin migas» de la 174 borraba el trozo de barra que corona el haz en el cartel (mide dos
bandas), y el cierre de cabos lo encogía hasta hacerlo astilla. El modo `cartel` no era el cartel. Batería del gesto: 0 trazos sueltos.

**Vuelta 176 — `tejido`, reescrito por su gramática.** Era un peine de palos cortos, con un tercio de los trazos sueltos. Leído trazo a trazo, el
original se construye como el cartel: un CENTRO que baja y hace escalera; DENTRO y FUERA, sus paralelas a D; un BRAZO que muere contra él; un
LAZO con panza que sube a morir bajo la escalera; un SUELO a D de FUERA y del LAZO; la ENTRADA a D de la panza; una PATA, un TECHO y su
FORRO. Y un RECUADRO que los corta a todos. Las medidas van en bandas y en rangos; las piezas que no sostienen a otras son opciones de la
obra, y también el número de escalones, el espejo, el volteo, el giro y la proporción. `params.original` fija las opciones del original.
La mejor de 400: de 61 a **87** en sorteo libre, y 91 (mediana 81) con `original`. Sueltos: 0 de 285. Distancia común: 88,8 %. Batería
limpia. Una tirada que no cumple se repite entera; no se borran trazos. Nunca queda en blanco.

**Vuelta 177 — `cadena`: el nudo de lazos por su gramática (tipo nuevo, solo laboratorio; `bucle` no se toca).** Leído trazo a trazo, el
original son 8 trazos largos y tres celdas en cascada, y cada celda se apoya en una pared de la anterior: el CENTRO da la vuelta a la
celda grande; DENTRO es su paralela; el FORRO va bajo DENTRO y cae en oblicuo; la COLA entra por el borde y el ARCO salta por encima; FUERA es
la paralela exterior del centro, la VUELTA se apoya en FUERA, y la CAÍDA, en la VUELTA. Opciones de la obra: forro, arco, vuelta, caída, espejo,
volteo, giro, inclinación (±16°) y tamaño de cada celda. La mejor de 400: 80 en sorteo libre (`bucle`, 56) y 86 con `params.original`
(listón, 82). Cabos libres: 24 % (original, 19 %). Distancia común: 91,9 %. Sueltos: 0 de 219. Batería limpia.
**Variedad, medida igual** (parejas de seeds que pasan de 82, o sea, casi la misma obra): corte, bucle y cadena 0 %; tejido 3,7 %; **gesto
21,5 %**. El gesto llega al original, pero se repite: es lo siguiente.

**Sin decidir, y es del autor:** si el macizo debe poder llevar ramas (hoy no); y el modelo `calco`, que lleva ejes de obras ajenas en un
repositorio público.

## Lo que queda abierto

- **El reparto de tamaños de los ojos no está verificado.** Es el criterio de
  triaje que la regla 6 pide, y se mide — pero **no tiene control que dispare**: la
  rejilla daba 9 obras-laberinto de 120 contra 6 de 120 del sano. Así que esos
  números son descriptivos y la regla 6 sigue siendo una decisión del ojo en el
  grid. Dicho aquí para que el cero de al lado no se lea como si estuviera
  comprobado.
- **La cadencia tampoco lo está ya.** Tuvo control (`rejilla`) y se cayó de
  `mktest.py` al reescribirse el modelo; no se ha vuelto a poner. El número sigue
  saliendo y sigue sirviendo para el triaje, pero está en el mismo saco que los
  ojos: descriptivo. Escrito en `obra.js` y aquí, y no borrado, porque un número sin
  control que nadie marca acaba leyéndose como verificado.
- **El temblor de gubia** de la observación 1 no está. Sigue pudiendo esperar, y
  añadirlo ahora sería una constante más que nadie varía.
- **Las tres vueltas en paralelo** salen de dos pliegues seguidos y están medidas
  como pasillos, pero no hay un rasgo que cuente *cuántas vueltas* corren juntas.
  Sería el rasgo más propio de la familia.
- **El nombre**, que es tuyo.
- **Y la de verdad:** si esto merece página. Eso se decide viendo doce seeds a la
  vez, no leyendo esto.

## Lo que ya está medido, del intento dentro de TRZS

Por si sirve de punto de partida, todo sobre 250 obras por configuración:

- Un par de tramos declarado paralelo **llega a su sitio** si se le da una fuerza
  de dos sentidos —tira si está lejos, empuja si está cerca—: distancia final
  entre 1,08 y 1,34 anchuras, mediana 1,11.
- Con la regla de holgura general puesta, **no llega**: no cabe. Las dos reglas
  se contradicen y hay que elegir. Aquí la elegida es la del canal.
- La distancia del acompañamiento **no puede entrar en el cálculo de la
  anchura**: si entra, la cinta adelgaza a 0,72 de lo pedido y la figura se come
  la obra.
- Un acompañamiento **declarado y no conseguido** hay que retirarlo, porque su
  excepción ciega al detector para nada.
