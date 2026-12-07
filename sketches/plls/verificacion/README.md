# PLLS — verificación (diciembre de 2026)

Instrumentos para mirar PLLS contando, no a ojo. No se publican: se ejecutan a
mano cuando alguien toca `algo.js`. Requieren Playwright (`NODE_PATH=$(npm root -g)`).

| archivo | qué hace |
| --- | --- |
| `rig.mjs` | PLLS en Chromium sin interfaz, con el `algo.js` y el `_engine.js` del repo. Carga además una copia instrumentada que se genera al vuelo y comprueba que pinta el mismo píxel |
| `medir.mjs` | errores por pieza en N semillas × cuadrado y horizontal, con paleta sorteada: cápsulas que no dejan marca (contra lo de debajo y contra el fondo solo), colocadas sin sitio, cortadas por el borde |
| `rarezas.mjs` | frecuencias de la regla en muchas semillas, sin dibujar (lienzo simulado) |
| `igual.mjs` | la regla de antes, escrita en parámetros, contra `origin/main`, al píxel; y cuántas semillas cambian con la nueva |
| `hojas.mjs` | hoja comparativa: una fila por semilla, una columna por opción, la actual marcada |

## La regla, decidida (7 de diciembre de 2026)

- **La píldora es la píldora.** Grosor fijo al 70 % del tamaño: largo/ancho 1,71,
  la proporción de la primera iteración (`pills.html`, abril de 2026). Desde junio
  cada pieza sorteaba su grosor entre el 62 y el 78 %. La tirada se sigue haciendo.
- **Monumental al 98 %, todas.** En horizontal se salía del papel 1 de cada 194
  piezas. Todas las Monumental bajan en la misma proporción, en cuadrado también.
- **Solo, como estaba.** 9 de cada 10 Solo no encuentran sitio y caen al azar. Se
  queda: el valor está en elegir, no en forzar el resultado. Dicho en el código.
- **La guarda de tinta, como estaba.** Sobre fondo plano el código elige tinta y
  fundido para que se vean; sobre degradado y con transparencia, no. Se queda.
  Con la guarda completa, las piezas con alguna cápsula invisible bajarían del 12 al 4 %;
  sin guarda, subirían al 42 %.

La regla de antes, al píxel: `params = { pillRatio: 0, monoScale: 1 }`.
`igual.mjs 300` → 1.200 de 1.200 comparaciones idénticas contra `origin/main`.

## Medido (600 semillas por formato, paleta sorteada)

| | antes · cuadrado | antes · horizontal | ahora · cuadrado | ahora · horizontal |
| --- | --- | --- | --- | --- |
| alguna cápsula que no deja marca | 118 | 119 | 115 | 118 |
| — de ellas, invisible contra el propio fondo | 72 | 72 | no medido | no medido |
| alguna colocada sin sitio | 198 | 209 | 202 | 205 |
| Solo colocadas sin sitio | 110 de 120 | 111 de 120 | 112 de 120 | 111 de 120 |
| Monumental cortada por el borde | 0 | 2 de 17 | 0 | 0 |

Con la regla nueva cambian 300 de 300 semillas en los dos formatos. En muchas solo
cambia el grosor, pero como la búsqueda de sitio gasta otro azar, en otras se
mueven también sitio, color y acabado.

Rarezas (horizontal, Poet fija; antes en un millón de semillas, ahora en 200.000):
Scattered 1 de 1,9 · alguna colocada sin sitio 1 de 3 · Dense 1 de 4 · Solo 1 de 5 ·
20 o más cápsulas 1 de 16 · todas del mismo color 1 de 18 · Monumental 1 de 33 ·
22 cápsulas 1 de 49 · Monumental en ajedrez 1 de 1.020. Lo que más cambia:
«ninguna cápsula toca a otra» pasa de 1 de 973 a 1 de 50.000.

## La herramienta de mirar

- El grid del laboratorio sumaba un paso fijo entre semillas, y una hoja de 12 enseñaba
  uno o dos arquetipos (8 de cada 20 hojas, 11 o 12 del mismo). Ahora mezcla las
  semillas, como KRRTK.
- El rasgo «Texture» decía «Grain + Gradient» en todas las piezas, y el 70 % lleva fondo plano.
- «Grosor» y los pesos explican ahora qué hacen. La forma y la escala de Monumental
  van escritas en la receta (`pillRatio`, `monoScale`).
