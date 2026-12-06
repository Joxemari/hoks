# KRRTK · verificación

Lo que se midió y se miró para decidir las propuestas de la depuración de
diciembre de 2026. No se publica: se ejecuta a mano cuando alguien toca
`../algo.js`. Requiere Playwright (`NODE_PATH=$(npm root -g)`).

| Guion | Qué hace |
| --- | --- |
| `igual.mjs [N] [ref]` | Con todo apagado, ¿pinta este `algo.js` lo mismo que el de `main`? Al píxel, con grano, N semillas × tres formatos. Sale con error si no. |
| `medir.mjs [N] [salida.json]` | Los defectos del diagnóstico, contados sobre N semillas × tres formatos × dos paletas (sorteada y Poet fija) × cada variante. |
| `hojas.mjs <dir> [paleta] [hojas]` | Hojas de contactos, una opción al lado de la otra, 12 piezas por formato. |
| `rig.mjs` | Lo común: Chromium sin interfaz con el `_engine.js` y el `algo.js` del repo, y la medición sobre el píxel. |

Las semillas salen de un hash del índice (`seedAt`), no de sumar un paso: el LCG
del motor correlaciona semillas vecinas, y con el paso del grid del laboratorio
el cuadrado grande salía en rachas de 5 cada 13.

## Qué se cuenta

Por **campo** (una pieza tiene el defecto si lo tiene alguno de sus campos):
*sueltos* (ni el grande ni ningún mediano), *casi vacía* (una o dos marcas, sin
el grande), *escasa* (cuatro celdas o menos de 16), *plana* (el grande y como
mucho dos más).

Por **cuadrado pintado**: *no se ve* (al pintarlo el píxel cambia ≤ 0,03 en su
peor punto), *sin borde* (en la imagen terminada, menos de la mitad de su
perímetro tiene salto contra lo de al lado). La segunda no usa el criterio de
ninguna propuesta: mide lo que queda en el papel, y es la que vale para juzgar
la propuesta 2, que por construcción deja a cero la primera.

## Resultado del 6 de diciembre de 2026

600 semillas, paleta sorteada como en producción, sin grano.

**Cuadrado** (un campo):

| Variante | Piezas que cambian | Sueltos | Casi vacías | No se ve | Sin borde | Con algún defecto |
| --- | --- | --- | --- | --- | --- | --- |
| apagado | — | 73 | 25 | 57 | 19 | 152 |
| P1 (`structMin`) | 73 | 0 | 16 | 61 | 20 | 92 |
| P2 (`inkOver: true`, umbral 0,08) | 132 | 73 | 25 | 0 | 5 | 102 |
| P2 suave (`inkOver: 'suave'`, 0,05) | 69 | 73 | 25 | 0 | 4 | 102 |
| P1 + P2 suave | 134 | 0 | 16 | 0 | 4 | 31 |

**Horizontal** (dos o seis campos):

| Variante | Piezas que cambian | Con algún campo de sueltos | No se ve | Sin borde | Línea entre vecinos |
| --- | --- | --- | --- | --- | --- |
| apagado | — | 240 | 126 | 61 | 375 |
| P1 en todos los campos | 240 | 0 | 130 | 62 | 374 |
| P1 `'pocos'` (solo hojas de 1–2 campos) | 72 | 168 | 129 | 63 | 373 |
| P2 (0,08) | 262 | 240 | 0 | 24 | 401 |
| P2 suave (0,05) | 143 | 240 | 0 | 24 | 387 |
| P5 (`snap`) | 600 (medio píxel) | 240 | 126 | 61 | 0 |

Vertical da lo mismo que horizontal (es el mismo sorteo en otra disposición).
«No se ve» por fondo, en cuadrado y apagado: 15 de 418 con fondo plano, 42 de
182 con degradado.

Lo que dicen los números y las hojas, en corto:

- **P1** hace lo que promete en cuadrado. En el mosaico de seis campos cambia
  cuatro de cada diez piezas y no se nota: de ahí `'pocos'`.
- **P2 con el umbral del sistema se pasa**: toca 132 piezas para arreglar 19
  cuadrados sin borde, y por el camino recolorea el tono sobre tono que sí se
  veía. Con 0,05 arregla lo mismo tocando la mitad.
- Los cuadrados sin borde que quedan tras P2 son vecinos del mismo color que se
  funden en un rectángulo. No es un fallo de tinta y ninguna propuesta lo toca.
- **P5** quita la línea entre vecinos de todas las horizontales y no cambia
  ninguna pieza cuadrada a 600 ni a 760 px.
