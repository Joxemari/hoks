# DTK — verificación (6 de diciembre de 2026)

Diagnóstico de la familia DTK **sin tocar `algo.js`**. DTK está graduada y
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
