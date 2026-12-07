# DTK — verificación (6 de diciembre de 2026)

Diagnóstico de la familia DTK y, debajo, las **tres correcciones** que salieron
de él. **Retiradas el 7 de diciembre de 2026** (ver § Retiradas): lo que sigue
sobre ellas es el registro de lo medido, no código vigente. El
diagnóstico de esta primera parte se hizo sin tocar el algoritmo. DTK está graduada y
apagada (`active: false` en `works.json`). No confundir con DTKRT, que nació de
ella y tiene su propio diagnóstico.

## La regla, según el código

Una rejilla de n×n celdas (n sorteado de 1 a 7, todas con el mismo peso) donde
cada celda lleva un círculo si su número sale por debajo de 0,8; si no pasa
ninguna, pasa la que más cerca estuvo. Cada círculo saca su color de la paleta
por separado, sin más condición que no coincidir con el suelo, y el suelo es
plano (70 %) o un degradado de cuatro esquinas (30 %).

## Cómo se mide

`node sketches/dtk/verificacion/medir.mjs --auto 3000` (necesita playwright y,
para las hojas, sharp). Carga `_engine.js` y `algo.js` tal cual en Chromium,
parámetros de producción, cuadrado de 600 px, paleta fijada (Poet por defecto,
`--pal` para otra). Semillas: `E.seedMix(20261206 + i)`, i = 0…239. Escribe en
`/tmp/dtk-medida` las piezas, 20 hojas de 12 y `medidas.json`.

Contraste de cada círculo: distancia de color (`E.dcolor`, la de `pickInk`)
entre su tinta y la media del fondo que hay debajo **de verdad**, fotografiado
antes de pintar el primer círculo. Invisible ≤ 0,08 (el umbral del motor);
floja ≤ 0,15.

## Resultados — 240 semillas, Poet

| Defecto | Piezas | Ejemplos (pieza · semilla) |
|---|---|---|
| Una sola marca (n = 1, o rejilla rescatada) | 32 | 013 · 27446037, 153 · 758735859, 197 · 41682543 |
| Repetidas (misma rejilla y misma máscara) | 80 en 14 grupos | las 30 de 1×1 son la misma composición; 19 de 2×2 llena |
| …sin contar las de 1×1 | 50 en 13 grupos | 007 = 048 = 133 = 140 = 150; 026 = 066 (4×4) |
| Rejilla llena (saturada) | 21 | todas de 2×2 (19) o 3×3 (2) |
| Con algún círculo invisible | 34 (53 círculos) | 015 · 1296816652, 088 · 1049183880, 148 · 2693521911 |
| Casi vacía (menos de la mitad) | 2 | 053 · 2466299245, 162 · 335425774 |
| Cortada por el borde | 0 | — |
| Un solo color en todos los círculos | 4 | 002, 018, 123, 142 |

- **Todas las invisibles están sobre degradado** (34 de 85 piezas con
  degradado; 0 de 155 con fondo plano). `pickInk` solo protege contra un suelo
  liso; sobre un degradado de verdad no tiene contra qué medir y la tinta cae en
  el color de la esquina (148: amarillo sobre amarillo).
- **Flojas en fondo plano** (123 piezas con alguna): son los pares cercanos de
  Poet, crema/blanco (0,128) y marrón/negro (0,136). En pantalla se leen; no se
  han contado como defecto. No se ha comprobado en papel.
- **Sin ningún defecto medido**: 114 de 240 (sin contar flojas sobre plano ni
  monocolor).
- **Buenas a ojo**: 46. Todas son de 5×5, 6×6 o 7×7 y todas con fondo plano.
  Ninguna de 1×1 a 4×4.

## Producción — paleta automática, 3.000 semillas a 300 px

- Una sola marca 14,2 % · rejilla llena 8,9 % · degradado 29,3 %.
- Alguna marca invisible 10,9 % — todas sobre degradado.
- Peores paletas (piezas con marca invisible o floja): Itten V 72/82,
  Itten I 58/69, Daily 53/73, Optical 52/85.

---

# Correcciones (6 de diciembre de 2026, segunda pasada)

Tres parámetros nuevos en `algo.js`, **los tres apagados por defecto**. Sin
ellos el render es el de antes, píxel a píxel: 3.000 piezas comprobadas por
huella (500 con Poet y 500 con paleta automática, en cuadrado, vertical y
horizontal), 0 distintas. Ninguna de las tres mueve el stream del rng.

| Parámetro | Defecto que ataca | Qué hace | Mando en el lab |
|---|---|---|---|
| `inkMesh: true` | Círculo invisible sobre degradado | Mide la tinta contra el degradado que tiene debajo ese círculo (centro y cuatro puntos del disco). Misma tirada y mismo salto que `pickInk` | Tinta sobre degradado |
| `gridMin: 3` (1–7) | Una sola marca, 1×1 siempre igual, 2×2 repetida | Si la tirada de n cae por debajo del mínimo, n se vuelve a sortear entre el mínimo y 7 en un stream aparte. Las seeds que ya cumplían no cambian | Rejilla mínima |
| `gap: true` | Rejilla llena | Si pasan todas las celdas (y hay al menos cuatro), no pasa la que más lejos estuvo del umbral. Gasta su tirada de color, así el resto de la pieza no cambia | Rejilla llena |

## Cómo se comprueba

```
node sketches/dtk/verificacion/medir.mjs --n 500 --auto 500 --fmt square --sin-png --out /tmp/antes
node sketches/dtk/verificacion/medir.mjs --n 500 --auto 500 --fmt square --sin-png --out /tmp/despues \
     --params '{"gridMin":3,"inkMesh":true,"gap":true}'
node sketches/dtk/verificacion/comparar.mjs /tmp/antes /tmp/despues            # qué piezas cambian y qué tenían
node sketches/dtk/verificacion/comparar.mjs /tmp/antes /tmp/otra --iguales     # falla si cambia alguna
```

`--fmt` admite `square`, `vertical` y `horizontal`; `--pal auto` saca las hojas
con paleta automática.

## Antes y después — paleta automática, 500 semillas por formato, 300 px

«Todo, n ≥ 3» = `gridMin:3, inkMesh, gap`. «Todo, n ≥ 5» = lo mismo con `gridMin:5`.

| Cuadrado | Producción | Todo, n ≥ 3 | Todo, n ≥ 5 |
|---|---|---|---|
| Algún círculo invisible | 10,4 % | 0,0 % | 0,0 % |
| Una sola marca | 14,4 % | 0,0 % | 0,0 % |
| Rejilla llena | 8,6 % | 0,0 % | 0,0 % |
| Máscara repetida dentro de las 500 | 40,4 % | 16,8 % | 0,0 % |
| Casi vacía | 0,4 % | 0,4 % | 0,0 % |
| Todos los círculos de un color | 5,2 % | 4,0 % | 3,8 % |
| Cobertura media | 82,4 % | 79,2 % | 79,7 % |
| Rareza (uncommon / rare / superrare) | 12,8 / 71,6 / 15,6 | 14,6 / 84,0 / 1,4 | 6,6 / 92,0 / 1,4 |

| Vertical y horizontal | Producción | Todo, n ≥ 3 | Todo, n ≥ 5 |
|---|---|---|---|
| Algún círculo invisible (v / h) | 13,2 % / 12,6 % | 0,0 % | 0,0 % |
| Una sola marca | 5,4 % | 0,0 % | 0,0 % |
| Rejilla llena | 4,6 % | 0,0 % | 0,0 % |
| Máscara repetida | 30,6 % | 3,6 % | 0,0 % |
| Todos los círculos de un color | 7,2 % | 4,0 % | 3,8 % |
| Cobertura media | 79,8 % | 79,6 % | 79,7 % |

Reparto de n: producción 14,2 / 16,0 / 15,2 / 15,2 / 13,6 / 13,2 / 12,6 % (1 a 7);
con mínimo 3, 21,0 / 22,0 / 19,2 / 19,6 / 18,2 % (3 a 7); con mínimo 5,
34,2 / 32,0 / 33,8 %.

Con Poet fijada (500 semillas, 600 px): piezas con algún círculo invisible
63 / 75 / 70 (cuadrado / vertical / horizontal) → 0 / 0 / 0.

## Cada corrección por separado (qué piezas mueve)

- **`inkMesh` sola**: invisibles a 0 en los tres formatos. Cambia 71–78 piezas de
  500; de ellas 52–66 tenían un círculo invisible y el resto, un círculo que se
  perdía en parte del disco (la medida nueva mira cinco puntos, no la media).
  Ninguna pieza de fondo plano cambia.
- **`gap` sola**: cambia exactamente las llenas (43 en cuadrado, 23 en vertical y
  horizontal) y ninguna más.
- **`gridMin: 3` sola**: cambia exactamente las 151 piezas con n < 3 y ninguna
  más. **Sola empeora los invisibles** (cuadrado 10,4 → 13,8 %; vertical
  13,2 → 17,2 %): más círculos por pieza son más ocasiones de caer en el color de
  debajo. No tiene sentido sin `inkMesh`.

## Lo que las correcciones NO arreglan (mirado en las hojas)

Hojas de 24 piezas por formato con paleta automática, producción y corregida.

- **El degradado sigue siendo el punto débil.** Con `inkMesh` ya no hay círculos
  por debajo del umbral (0,08), pero pasar el umbral no es verse bien: en
  931493742 (Itten rojo/verde sobre degradado rojo-verde) los círculos se leen a
  duras penas, y en 5343713 (7×7) los azules del cuadrante azul y los rojos del
  borde rojo se apagan. Una paleta de dos tonos no tiene con qué separarse de un
  suelo hecho con esos mismos dos tonos. Eso no lo arregla una regla de tinta:
  lo arregla el fondo plano (`bg: 'solid'`, que ya existe) o un umbral más alto.
- **El contraste flojo sobre fondo plano no se ha tocado**: 3540503183 (mostaza
  sobre amarillo) pasa el umbral del sistema y casi no se ve. El umbral es de
  `_engine.js` y lo comparten las demás familias.
- **Con mínimo 3 siguen saliendo repetidas en cuadrado** (16,8 % de máscaras
  repetidas: son las 3×3). Con mínimo 5 desaparecen.
- **El hueco es una regla nueva, no un arreglo neutro**: en 3×3 la rejilla llena
  salía el 13 % de las veces y ahora todas esas llevan exactamente un hueco.
- **La rareza no describe nada**: ni «common» ni «legendary» salen nunca en 500
  piezas, y con mínimo 5 el 92 % es «rare». La fórmula viene del original y no
  se ha tocado; «Solo» (n = 1, «rare») deja de existir con cualquier mínimo > 1.
- **La falta de una segunda decisión** (color al azar por círculo, sin roles) y
  el parecido con rejillas de puntos de colores ajenas siguen igual. No es un
  defecto medible: es la decisión de fondo del diagnóstico.

---

# Retiradas (7 de diciembre de 2026)

Criterio de Joxemari, el mismo que en KRRTK: se evita lo defectuoso, no lo raro,
y no se corrige el resultado después de tirar.

- **Rejilla mínima** y **hueco si llena** corregían lo raro, no lo fallido: la
  primera borraba el círculo solo (1×1, 1 de cada 7) y la segunda la rejilla
  llena, que en 7×7 sale 1 de cada 500.000.
- **Tinta sobre degradado** sí atacaba un fallo —círculos que la regla pone y en
  el papel no se ven: 11,2 % de las piezas en cuadrado y 13,9 % en horizontal,
  con Poet—, pero se decide como en KRRTK: lo descarta la selección, no el
  código.

Las tres salen de `algo.js` y del laboratorio. Sin ellas el render es idéntico al
píxel al de `main` (900 piezas por formato con paleta fijada y sorteada, en
cuadrado, vertical y horizontal). `medir.mjs --params` sigue aceptando
parámetros, pero `algo.js` ya no lee estos tres.
