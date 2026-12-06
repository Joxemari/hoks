# DTKRT — verificación (diciembre de 2026)

Diagnóstico de la familia hecho sin interfaz, sobre el `algo.js` tal como está
publicado (hash `2c45b37`). **Aquí no se cambia el algoritmo**: esta carpeta solo
mide. No se publica; se ejecuta a mano, como `trzs/verificacion/`.

## La regla, según el código

Una sola malla de n×n celdas (n de 3 a 7) leída dos veces: cada celda tiene
círculo con probabilidad 0,8, y aparte una región crece celda a celda desde una
semilla y se pinta como bloque bajo los círculos. Tres colores fijos por pieza
—suelo, bloque y punto— elegidos por luminancia, fondo plano y margen.

## Qué se midió

240 semillas (`1 + i·0x9E3779B1`, la misma progresión que usa el grid del
laboratorio), paleta fija **Poet**, cuadrado de 600 px, parámetros de producción.

| | piezas de 240 |
|---|---|
| Fondo degradado (la regla dice plano) | 84 |
| …de ellas, con algún círculo o parte del bloque casi invisible | 42 |
| Ranura fina entre dos masas del mismo color que se tocan | 48 |
| Degradado o ranura (cualquiera de los dos) | 115 |
| Sin ninguno de los dos | 125 |
| Repetidas: misma malla y misma región que otra del lote | 25, en 11 grupos (10 de ellos en 3×3) |
| Sin círculos al 100 % / por debajo del 60 % | 3 / 1 |
| Bloque de 1–2 celdas en mallas de 5 o más | 6 |

Ejemplos (número de pieza en las hojas):
degradado con puntos perdidos 025, 166, 221, 208, 215; con el bloque perdido 123,
224, 056, 132, 210; ranura 135, 136, 153, 026, 102; repetidas 055 = 065 = 159,
002 = 147 = 198.

«Casi invisible» = distancia de color (la de `E.dcolor`) menor de 0,12 entre la
marca y el fondo que tiene debajo.

### Lo que no se ve en cuadrado

- **Costuras de 1 px dentro del bloque en horizontal**: 145 de 240 a 600 y a
  760 px, y 14 de 24 a tamaño A3. En cuadrado, 0. El desplazamiento de la malla
  sale con decimales en horizontal y los rectángulos, que se redondean para no
  dejar costura, dejan de caer en píxel entero.
- **El margen en horizontal no es constante**: 18,9 % con n=3, 8,5 % con n=4,
  15,4 % con n=5, 8,5 % con n=6, 13,7 % con n=7. En cuadrado es siempre 11 %.

### Con todas las paletas (3.000 semillas al azar, modo automático)

- Fondo degradado: 29,7 %. Con algo perdido en el degradado: 16,2 %.
- Ranura: 18,8 %.
- Bloque **mezclado** en vez de color de la paleta: 29,2 %. En 9 de las 38
  paletas activas sale mezclado siempre: las de dos colores (Science, Meta, Her,
  Hoks), Daily y las cinco Itten. En Meta y las Itten el bloque queda además muy
  cerca del suelo (distancia < 0,2 en el 100 % de las piezas).
- Círculo presente dentro del bloque 79,7 %, fuera 80,5 %: las dos lecturas de
  la malla son independientes; el bloque no cambia lo que hacen los círculos.
- Con Poet, el bloque es siempre el mismo rojo y el amarillo no aparece nunca
  salvo en los degradados.

### Tiempo de dibujo

| tamaño | media | mediana | peor |
|---|---|---|---|
| 600 px | 14,7 ms | 13,9 ms | 24,6 ms |
| 760 px | 23,7 ms | 22,1 ms | 37,7 ms |
| A3 cuadrado (3508 px), 12 piezas | 329 ms | 327 ms | 429 ms |

No es lenta. El 95 % o más del tiempo es el grano y, cuando lo hay, el
degradado; los dos están en `_engine.js`, compartido con todas las familias. Lo
propio de DTKRT (malla, bloque y círculos) son 0,1–0,2 ms. No se ha tocado nada.

### Las 11 publicadas

`node tools/rerender.mjs dtkrt <seed> --check` → las 11 salen idénticas al píxel.
Calculado sobre sus recetas: 4 llevan fondo degradado y 4 tienen ranura (una,
las dos cosas).

## Cómo repetirlo

Hace falta Playwright instalado global (`export NODE_PATH=$(npm root -g)`), igual
que para `tools/rerender.mjs`. Desde esta carpeta:

```bash
node hojas.js ../../.. salida 240 600 1     # 240 PNG + meta.json, y tiempos
python3 montar_hojas.py salida hojas        # 20 hojas de 12 (necesita Pillow)
node analiza.js ../../..                    # la tabla de defectos (sin navegador)
node paletas.js ../../..                    # todas las paletas y las publicadas
node costuras.js ../../..                   # costuras y márgenes por formato
node tiempos.js ../../..                    # tiempo por partes
```
