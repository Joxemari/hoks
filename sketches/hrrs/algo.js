/* HRRS — itzulera. Trazos independientes, relacionados a propósito.
 *
 * ── Lo que esta familia ES, después de dos lecturas equivocadas ──────────────
 *
 * Son TRAZOS INDEPENDIENTES. Ni se tocan, ni se funden, ni se bifurcan, ni se
 * entrelazan. Cada uno empieza, viaja y muere por su cuenta. Lo que hace la obra
 * no está DENTRO de un trazo: está en cómo se colocan unos respecto a otros.
 *
 * La composición es el asunto. Y es INTENCIONAL: las relaciones se declaran y
 * luego se construye el trazo que las cumple. No emergen de un paseo con pesos —
 * eso ya se probó y da confeti.
 *
 * Los dos errores que costaron dos versiones, escritos para no repetirlos:
 *
 *   1. LA TOPOLOGÍA QUE NO EXISTE. La segunda versión leyó horquillas: un cuerpo
 *      que se parte en dos y cada mitad sigue por su lado. No hay tal cosa. Lo que
 *      parece una bifurcación son dos trazos distintos que se acercan. Ni una sola
 *      unión en ninguna de las seis referencias.
 *      OJO CON EL REBOTE: de esto NO se sigue que un trazo no pueda doblarse sobre
 *      sí mismo. El PLIEGUE —la banda se da la vuelta y vuelve pegada, con el pelo
 *      por medio— pasa dentro de un trazo, no une nada, y es el movimiento más
 *      frecuente de las referencias. Al corregir el error 1 lo quité también, y con
 *      él se fue medio parecido. Un trazo se pliega; dos trazos no se juntan.
 *   2. EL GARABATO. Las dos versiones hacían trazos de ocho a quince quiebros
 *      deambulando. Los de la referencia son LARGOS Y SIMPLES: de uno a cinco
 *      quiebros en todo el recorrido, con una dirección clara de principio a fin.
 *      Un trazo cruza media hoja y se quiebra tres veces. Eso solo explicaba la
 *      mitad del no-parecido, y es independiente de todo lo demás.
 *
 * Y de ahí, el RECINTO tampoco es una figura: el blanco grande de las referencias
 * no está encerrado por un trazo cerrado, está rodeado por VARIOS trazos que casi
 * se cierran y dejan aberturas. Es un efecto de vecindad (`cerco`), no un lazo.
 *
 * ── Las dos medidas, que siguen ─────────────────────────────────────────────
 * Anchura W y canal g ≈ W/5. Y la única restricción dura: dos tramos que no son
 * vecinos están a W+g o más. Nunca se tocan.
 *
 * Canvas 2D puro, un solo stroke(), cabos a escuadra, bisel en los codos — el
 * bisel es lo que hace SUFICIENTE la distancia mínima (ver la nota del dibujo).
 *
 *   HOKS.HRRS.render(ctx, W, H, seed, opts) → { pal, tipo, ojos, ocupacion, … }
 *   HOKS.HRRS.traits(res)                   → { list:[…], overall }
 */
(function (global) {
  'use strict';
  const E = global.HOKS;

  const REF = 1000;
  const BG_GRADIENT = 0;          // el suelo es PLANO: figura/fondo lo necesita

  // ── El material ─────────────────────────────────────────────────────────────
  // MEDIDO en los dos detalles en alta, y me habia quedado corto otra vez: en el
  // cartel la banda vertical mide 1/8 del ancho del pliego y en el grabado del
  // recinto 1/12 del dibujo. Yo tenia entre 1/17 y 1/33 — bandas de la mitad de
  // gruesas. Y no es un detalle: con la banda fina el canal es un pelo invisible y
  // la obra se lee como un dibujo de lineas; con la banda gorda se lee como MATERIA
  // cortada, que es de lo que va.
  const W_MIN = 0.032, W_MAX = 0.092;      // × lado corto. Medido en las seis: 0,03-0,09
  // El canal, medido con regla sobre las seis: banda 55 px y blanco 4 en el cartel
  // de Múnich (0,07), banda 30 y blanco 3 en la litografía de las siete bandas
  // (0,10), banda 14 y blanco 2 en las dos de papel hecho a mano (0,14). Es un PELO,
  // más fino de lo que decía el «1/5» de oído. Y es la medida que hace que el
  // acompañamiento se lea como material partido y no como dos rayas paralelas.
  const GAMMA = [0.08, 0.16];              // canal = W × gamma
  const SOLAPE = 0.12;                     // el acompañante se solapa esto (× W): el pelo lo corta el halo

  // ── El trazo: LARGO Y SIMPLE ────────────────────────────────────────────────
  // De uno a cinco quiebros en todo el recorrido. No es una preferencia: es lo
  // que separa un trazo de un garabato, y era la mitad del no-parecido.
  // RECONTADO sobre los dos detalles en alta que mando el autor, y me habia quedado
  // corto: las bandas del grabado del recinto tienen OCHO cambios de direccion
  // largos, no tres, y ademas se pliegan. El «de uno a cinco» salio de mirar las
  // referencias pequenas, donde los quiebros chicos no se ven. Subir esto obliga a
  // subir el umbral del detector de garabatos (de 6 a 9 de media), y eso hay que
  // decirlo claro: el umbral se mueve porque la FUENTE dice otra cosa, no porque
  // estorbara. Un detector que se afloja para que pase la obra ya no mide nada.
  // Y NO ES UNA CUENTA POR TRAZO, ES UN RITMO. Medido en las dos imágenes en alta:
  // en el cartel las bandas largas giran cada dos anchuras y pico; en el grabado, las
  // patas —que miden ocho anchuras— llevan tres quiebros, o sea uno cada 2,7. La
  // frecuencia es la misma en los trazos largos y en los cortos, porque es una
  // propiedad DEL MATERIAL: la gubia gira cada tanto, mida lo que mida el corte.
  //
  // Con una cuenta fija por trazo pasaba lo contrario de lo que hace falta: el
  // protagonista salía con 5-9 quiebros en dos lados de hoja (demasiado simple para
  // su largo) y los trazos cortos con 0-3 en un palmo (demasiado rectos). Medido:
  // mediana 2 quiebros por trazo con [2,7] declarado, y la mitad de los trazos con
  // dos vértices — o sea, rectas.
  // RECALIBRADO, y con la cuenta hecha en las dos imagenes en alta: la banda que
  // entra por la izquierda en el cartel recorre unas cuarenta anchuras y gira seis
  // veces —una cada 6,7—; el contorno del recinto en el grabado recorre unas treinta
  // y gira diez —una cada 3—. A 2,0-3,6 salian escaleras: la obra zigzagueaba entera
  // y perdia los tramos rectos largos, que son la mitad del caracter.
  //
  // Y hay DOS ESCALAS que no hay que confundir: los quiebros grandes (22-118 grados)
  // son decisiones y van espaciados; el temblor y la deriva son la mano y van
  // seguidos. Al contar «muchos quiebros» en el grabado estaba contando la mano y
  // metiendola en el sitio de las decisiones.
  const PASO = [3.5, 7.5];                 // una vuelta grande cada tantas anchuras
  // El tope es UNA RED, no un mando: a 16 estaba mordiendo en obra sana —un
  // protagonista de 2,4 con la gubia fina pide 25— y de paso dejaba el control de
  // garabatos sin poder disparar, porque por mucho que se rompiera el ritmo el
  // recuento chocaba con el tope. Un tope que muerde es un parámetro escondido.
  const QUIEBROS = [1, 40];                // la red, no el reparto
  // EL PLAN DE LONGITUDES, y es lo que le faltaba a la obra para tener interés.
  //
  // Declarar un rango y tirar de él da trazos TODOS IGUALES, y una hoja donde todo
  // pesa lo mismo no tiene dónde mirarse — es el «papel pintado» de EVOL. En las
  // referencias hay un trazo que cruza la hoja entera y otros cortos al lado.
  //
  // Y medido, el rango ni siquiera se cumplía: declarado 0,44…1,15, la mediana
  // COLOCADA salía 0,46 —el suelo— porque los trazos largos no caben y los cortos
  // sí, así que el filtro de la restricción escogía por mí. Sesgo de supervivencia.
  //
  // Se arregla con tres cosas juntas: el protagonista se coloca con la hoja vacía,
  // CRECE hasta donde cabe en vez de ser rechazado entero (`recortar`), y la caída
  // de los demás se mide desde LO QUE CONSIGUIÓ, no desde lo que se le pidió.
  //
  // Esto último es del autor y es el equilibrio de la familia: «si empiezas por una
  // línea y se va haciendo larga, el resto de la composición se adaptará a eso; sé
  // que se tiene que componer, no ser adaptativo, pero se puede balancear». Las
  // RELACIONES siguen declaradas y construidas —eso es componer—; lo que se adapta
  // es la ESCALA.
  //
  // Y el techo del protagonista lo ponía el marco, no la gramática: un trazo sólo
  // podía medir lo que cupiera DENTRO, así que la hoja recortaba la jerarquía
  // antes de que se viera. Desde que el sangrado es de verdad (ver más abajo) el
  // trazo puede medir más que el pliego y salirse — que es lo que hace en las
  // referencias: el brazo largo no termina, se va.
  const PROTA = [2.05, 3.20];               // lo que se le PIDE, × lado corto
  // La caída era demasiado suave: con 0,76-0,91 el segundo trazo mide casi lo que el
  // primero y la hoja sale de piezas medianas. En las referencias hay UNO que cruza y
  // los demás son claramente menores — el salto es franco.
  const CAIDA = [0.62, 0.82];               // cada trazo respecto al anterior
  // LA ESCALERA, MEDIDA CONTRA LAS REFERENCIAS Y NO ELEGIDA. Con el mismo trazador
  // por los dos lados, las seis ponen 6,9 lados de linea y 0,25 de tinta sobre la
  // hoja; la familia ponia 4,0 y 0,16. No es que se acompañen menos —eso esta clavado,
  // 0,52 contra 0,50— ni que haya menos trazos —18 bandas contra 19—: es que hay
  // MENOS LINEA, y por eso la hoja se lee vacia al lado de un Chillida.
  //
  // PERO LA LINEA NO SE COMPRA APLANANDO LA ESCALERA, y esto me costo una vuelta.
  // Persiguiendo esos 6,9 subi CAIDA a [0,80 0,92] y la linea subio, si — y la hoja se
  // rompio. Con esa caida todos los trazos miden casi lo mismo: no hay protagonista,
  // y sin protagonista la obra es confeti. El autor lo vio de un vistazo y tenia razon.
  //
  // La linea se compra por PROTA, que alarga al que manda sin tocar la forma de la
  // escalera. [2,05 3,20] con CAIDA [0,62 0,82] da la misma linea que la escalera plana
  // —4,1 lados— con la jerarquia intacta.
  //
  // Y queda dicho para que 4,1 no se lea como el objetivo: el objetivo son los 6,9 de
  // las referencias, y la diferencia no se cierra con esta constante.
  // Y un SUELO de longitud: un trazo más corto que esto no es un trazo, es una
  // pizca. Salían al desplazar un trozo muy corto para el `paralelo`, y una hoja
  // con pizcas se lee como confeti — que es justo el defecto que costó la primera
  // versión entera.
  const LARGO_MIN = 0.20;
  // El reparto entre tramos es desigual —un tramo largo y dos cortos, no tres
  // iguales— porque tres tramos iguales leen como una grapa.
  const PESO_TRAMO = [0.35, 1.65];
  // Los giros son VIVOS: ni curvas ni quiebros de dos grados. Bimodal, como en
  // EVOL: el codo abierto (lo corriente) y el cerrado (el acento).
  const P_ABIERTO = 0.68;
  const GIRO_ABIERTO = [22, 62], GIRO_CERRADO = [70, 118];
  // LOS RUMBOS: la obra tiene un ALFABETO CORTO DE DIRECCIONES, no ángulos libres.
  //
  // Medido en las seis con el mismo trazador: entre el 48 % y el 81 % de la longitud
  // cae en sólo 4 de 18 casillas de dirección, y entre el 19 % y el 60 % sobre los
  // ejes. O sea que un trazo no gira lo que le apetece: vuelve a uno de los pocos
  // rumbos que la obra tiene. Es lo que hace que un Chillida se lea CONSTRUIDO y no
  // garabateado, y es el rasgo que más le faltaba al motor — sólo lo tenían las obras
  // `orto`, que son el 30 %.
  //
  // El paso entre rumbos sale de la misma medida: el ángulo de quiebro mediano de las
  // seis es 34–47°, y sólo del 4 % al 35 % son a escuadra. O sea que la escuadra es un
  // TIPO —la cuadrada pequeña, con el 35 %— y no la norma.
  const RUMBOS = [3, 5];                   // cuántas direcciones tiene la obra
  const RUMBO_PASO = [30, 52];             // cuánto se separan, en grados
  const RUMBO_ERR = 5;                     // cuánto se le permite salirse
  // EL CIERRE: cuánto tiende el trazo a cerrarse o a abrirse. Es del autor, y es una
  // variable de OBRA y no de trazo — «se aplica sobre todo al primer trazo y marca el
  // carácter; la relación entre trazos depende de la gravedad, no del cierre».
  //
  // Medido en las seis como el giro NETO de un trazo partido por 360, p90 de la obra:
  // r1 0,72 (la que más circula), r2 0,23 (la más abierta), r3 0,63, r4 0,59, r5 0,41,
  // r6 0,40. De un cuarto de vuelta a tres cuartos: rango ancho, y de obra.
  //
  // Y se dibuja con UNA SOLA COSA, la mano: un trazo que alterna el lado en cada giro
  // zigzaguea y no cierra; uno que gira siempre del mismo lado da la vuelta. Así que el
  // cierre es la probabilidad de NO alternar y no hace falta ni un ángulo más.
  //
  // De paso se arregla un descuido: la rama que hoy gobierna casi todos los giros —la
  // de los rumbos— tiraba una moneda NUEVA cada vez en vez de llevar la mano, así que
  // ahí el recorrido era un paseo aleatorio gobernara lo que gobernara el resto.
  //
  // ── Y AHORA LO QUE MIDE, que no es lo que yo esperaba ─────────────────────────
  //
  // Fijando el mando y midiendo el giro neto que sale (50 obras por punto):
  //
  //     pedido   0,00  0,10  0,20  0,35  0,50  0,65  0,80  1,00
  //     p50      0,37  0,44  0,46  0,49  0,48  0,49  0,50  0,54
  //     p90      0,50  0,54  0,62  0,66  0,65  0,69  0,75  0,84
  //
  // Gobierna, y es monótono — pero flojo: de punta a punta mueve la mediana 0,17,
  // mientras que a mando FIJO la variación entre obras va de 0,23 a 0,84. O sea que
  // manda más la tirada que el mando, y eso tiene una causa concreta y no es el mando:
  // PARA CERRAR HACEN FALTA GIROS, y los giros salen de la longitud (`quiebrosPara`).
  // Con tres quiebros de 45°, ni girando siempre del mismo lado se pasa de 0,38 de
  // vuelta. El cierre está TOPADO POR EL LARGO, que es justo el rasgo donde la familia
  // más lejos está (0,43 contra 0,79 de las referencias). Arreglado el largo, el cierre
  // recupera su rango solo; forzarlo aquí sería tapar un síntoma.
  //
  // Y una corrección de lo que este README llegó a afirmar: que la familia cerraba 0,19
  // contra 0,50. Era del trazador VIEJO, el que partía un trazo en cuatro — partir un
  // trazo le destruye el giro neto. Medido con trazos enteros la familia ya daba 0,46.
  // El mando no llegó para arreglar un número: llegó porque el autor lo declaró como
  // variable y una variable de carácter tiene que poder pedirse.
  const CIERRE = [0.05, 0.95];
  const CIERRE_POR = 0.27;                 // el valor de siempre, para quien no lo pase
  // El PLIEGUE: cuántas veces, de los sucesos de un trazo, la banda se vuelve sobre
  // sí misma. `phi` es el ángulo de entrada al pliegue: a 90° sale una uve cuadrada
  // (el cartel de Múnich), a 55° una uve tumbada (las siete bandas).
  // LA ORTOGONAL. En el cartel de Múnich no hay una sola diagonal: todo son tramos
  // verticales y horizontales con esquinas a escuadra, y esa retícula es la mitad de
  // su carácter. Estaba en mi propia tabla de ejes («trazo: quebrado · ORTOGONAL ·
  // liso») y no la había implementado. Es de la OBRA, no del trazo: una hoja es
  // ortogonal entera o no lo es.
  const P_ORTO = 0.50;                     // la retícula del cartel y del grabado del haz: la mitad
  const ORTO_ERR = 7;                      // cuánto se permite desviarse del eje
  const P_VOLTEA = 0.52;
  const VOLTEA_PHI = [52, 90];
  // La VIBRACIÓN es del filo y es del MATERIAL: constante dentro de una obra,
  // distinta entre obras. Es uno de los ejes que nombró el autor («otros vibran»),
  // y va por subdivisión del tramo, no por giro — un tramo vibrado sigue yendo
  // recto en conjunto.
  // Y va casi siempre: en las seis referencias no hay un solo tramo largo que vaya
  // recto. Era una moda entre dos —45% de las obras— y el autor lo dijo mirando:
  // «siempre tienen mucha más vibración, el trazo parece de lápiz, hecho a mano».
  //
  // El TECHO de 7,5° no es estético, es aritmético y hay que dejarlo donde está: dos
  // subdivisiones seguidas con desvío de signo contrario se separan hasta 2·amp, y
  // `obra.js` cuenta como quiebro todo giro de más de 15°. A 7,5 el temblor cabe
  // justo por debajo; subiéndolo, la obra limpia empieza a contarse de garabato y el
  // detector deja de medir lo que dice medir. Lo que sí sube es el SUELO.
  const P_VIBRA = 0.86;
  const VIB_AMP = [3.5, 6.0];              // grados por subdivisión
  const VIB_ONDA = [1.1, 2.6];             // × W · más fino: el filo, no la onda
  // Y LA DERIVA, que es otra cosa. El temblor es del filo —zumba y vuelve—; la
  // deriva es del recorrido: un tramo largo no va recto, se va yendo. «Nunca recto
  // ni demasiado digital» es esto y no el temblor, porque el temblor a distancia se
  // lee como textura y el tramo sigue siendo una recta. Es un paseo aleatorio lento
  // de la dirección, con memoria.
  //
  // El techo de las dos juntas es ARITMÉTICO: dos subdivisiones seguidas con desvío
  // contrario se separan hasta 2·VIB_AMP, y `obra.js` cuenta como quiebro todo giro
  // de más de 15°. 2×6,0 + 2×1,4 = 14,8. Por eso VIB_AMP baja de 7,5 a 6,0 al entrar
  // la deriva: lo que se gana por un lado se paga por el otro, y el detector tiene
  // que seguir midiendo lo que dice.
  const DERIVA = 1.4;                      // grados por subdivisión, acumulativos
  // Grados por subdivisión, SOSTENIDOS: el sesgo que convierte la deriva en una curva.
  // Barrido sobre 28 obras con el mismo instrumento que las referencias (eje fino ÷ eje
  // grueso, del píxel): 0 → 1,007 · 2,5 → 1,005 · 5 → 1,010 · 8 → 1,006, contra 1,013 de
  // las referencias. A 5 se recorta el 40 % de lo que faltaba, y de propina el
  // acompañamiento sube de 18,4 % a 21,1 % —un trazo que curva roza más—. Cuesta un 7 %
  // de línea (4,79 → 4,44), y eso hay que decirlo.
  const CURVA = 5;
  const DERIVA_MAX = 60;                   // cuánto se puede ir en total

  // LA GUBIA no tiene una anchura sola. Varía poco y despacio a lo largo del corte,
  // y esa variación es la mitad de que parezca hecho a mano. Es del material, así
  // que la amplitud es de la OBRA y la fase de cada trazo.
  // Sólo adelgaza: engordar cerraría el canal, que se mide contra W.
  const P_GUBIA = 0.82;
  // Medido con el mismo trazador por los dos lados: la anchura de un trazo de las seis
  // varía con un coeficiente de variación de 0,15 (0,08 en las finas, 0,28 en el
  // cartel) y la familia daba 0,05. Tres veces menos temblor del que tiene el original.
  const GUB_AMP = [0.07, 0.18];            // cuánto adelgaza el temblor, × W
  const GUB_FREQ = [3.0, 7.0];             // ondas por trazo, el temblor
  const GUB_DERIVA = [0.8, 2.2];           // la deriva, × la amplitud del temblor

  // ── El campo ────────────────────────────────────────────────────────────────
  const MARGEN = 0.022;                    // medido en las seis: 0,00-0,03 del lado
  const ZONA = [0.52, 0.88];               // el lado de la zona de trabajo, × el del pliego
  // Sangrado: un trazo que se sale del cuadro. Es uno de los ejes nombrados, y
  // aquí es una decisión por trazo — pero CUÁNTOS se salen es del conjunto: hay
  // hojas enteras que no tocan el borde y hojas donde casi todo se va. Con una
  // probabilidad fija salían todas iguales, un par de sangrados por obra.
  //
  // Y era, además, lo que estaba limitando la longitud: con 0,09 el sangrado era
  // un roce del borde, así que el trazo largo seguía teniendo que caber. Ahora se
  // va de verdad, y el trazo puede ser más largo que la hoja.
  const P_SANGRA_OBRA = [0.10, 0.40];      // cuántos se salen, por obra
  const P_SECA = 0.55;                     // obras que no tocan el borde: en los grabados, la mayoría
  const SANGRE = 0.22;                     // cuánto se pasa, × lado corto

  // ── Las relaciones ──────────────────────────────────────────────────────────
  // Esto es la familia. Cada trazo nuevo (salvo el primero) se coloca CUMPLIENDO
  // una relación declarada con uno ya puesto. Los nombres son los que el autor
  // usó al mirar las referencias.
  //
  //   paralelo   dos trazos comparten dirección a distancia casi constante. Se
  //              construye por DESPLAZAMIENTO de un trozo del otro, que es la
  //              única manera de que el canal salga constante de verdad.
  //   abanico    arrancan cerca y se abren: misma dirección ±poco, y divergen.
  //   tangencia  se acercan a un mínimo PUNTUAL y se separan. El pelo blanco
  //              aparece en un punto, no a lo largo. Es lo contrario de paralelo.
  //   continua   el cabo de uno nace a un pelo del cabo del otro y SIGUE su
  //              dirección: el ojo lee una línea sola, y son dos.
  //   caboCabo   dos extremos se buscan sin tocarse.
  //   caboCuerpo un extremo muere junto al costado de otro.
  //   suelto     lejos de todo. YA NO SE SORTEA: se reserva para el primer trazo,
  //              que no tiene con quién relacionarse. Lo dijo el autor mirando las
  //              seis: «no hay ningún trazo totalmente independiente». Un trazo
  //              suelto no es una relación pobre, es un trazo que sobra.
  const RELS = ['paralelo', 'abanico', 'tangencia', 'continua', 'caboCabo', 'caboCuerpo', 'suelto'];
  // A qué distancia se considera cumplida cada relación, en canales D.
  //
  // MEDIDO SOBRE LAS SEIS REFERENCIAS, y esto era el error grande: cuando dos
  // bandas van juntas, lo blanco que queda entre ellas es SIEMPRE el pelo, y es el
  // mismo pelo de punta a punta. No hay ni un solo sitio en las seis donde dos
  // bandas se acompañen a dos canales de distancia. Con `paralelo` sorteando entre
  // 1 y 2,3 canales, una separación de 2,3·D deja un blanco de casi DOS anchuras:
  // eso ya no es acompañar, son dos rayas que van en la misma dirección. Por eso
  // salían tiras y no salía masa.
  //
  // El resto baja por lo mismo: un cabo que muere junto a otra banda muere PEGADO
  // —a un pelo— y no a tres canales. Lo único que sigue lejos es `suelto`, que es
  // la separación buscada y el contraste que hace legible lo demás.
  // Y ES UNA SOLA MEDIDA POR OBRA. Lo dijo el autor mirando el cartel de Múnich: «el
  // margen entre trazos, cuando se paralelicen o terminen una contra otra, será
  // constante dentro de una misma obra». No es del grupo ni del trazo: es del
  // material, como la anchura. Un cuadro con dos blancos distintos tiene dos
  // materiales, y eso no pasa en ninguna de las seis.
  const SEP_OBRA = [1.0, 1.20];            // el pelo de ESTA obra, en canales D
  // EL SOLAPE NO ES UN CONTINUO: SON DOS LECTURAS. O los trazos se apartan y se
  // paralelizan, o uno pasa por encima del otro ENTERO. Lo de en medio —el roce, dos
  // bandas que se muerden un poco— no se lee como decisión: se lee como una
  // paralelización que salió mal, y es lo que el autor venía viendo.
  //
  // Así que se mide cuánto se meten, en anchuras: 0 es rozarse y 1 es coincidir. Por
  // debajo de este número no hay solape que valga y el candidato se rechaza —el
  // reintento lo aparta y sale paralelo—; por encima, tiene que ser un cruce entero.
  const SOLAPE_MIN = 0.35;
  // El radio del disco de la incision, en anchuras. Lo usa el dibujo Y la regla, y tiene
  // que ser EL MISMO numero: la regla autoriza el acercamiento exactamente donde el
  // corte llega. Si se separan, o la regla deja pasar tinta que el corte no abre, o el
  // corte muerde donde no hacia falta.
  //
  // 2,2 y no menos: a 1,6 quedaban pares de tinta a 0,20 g. Y no mas, porque a 3,0 la
  // medida no mejora — o sea que 2,2 no es un ajuste, es la cuenta: con el angulo
  // minimo de cruce (38°) el solape de dos bandas llega a 0,81 anchuras del corte, y
  // el corte tiene que pasar de ahi.
  const RCRUCE_G = 2.2;
  const SEP_SUELTO = [4.5, 11];            // el primer trazo no tiene con quién
  const RELLENO_MAX = 2.2;                 // techo del relleno de esquina, × W
  // El cruce: cuántos trazos de una obra pueden atravesar a otro, y con qué ángulo
  // mínimo. Pocos —en el cartel de Múnich hay dos— porque un cruce es un suceso.
  const P_CRUZA = 0.12;
  const P_DOBLE = 0.45;                    // acompañar a DOS, no a uno: la malla
  const ATRAE = 0.9;                       // la gravedad hacia el núcleo
  // Las patas: cuántas cuelgan y cuánto miden respecto al protagonista. El rango es
  // ancho A PROPÓSITO — patas iguales son un rastrillo.
  const P_PATAS = 0.42;
  const PATAS = [2, 4];
  const PATA_LARGO = [0.22, 0.62];
  // La TRAVESÍA: un trazo que cruza el pliego de lado a lado y se sale por los dos.
  // Es la referencia 5 entera, y mi propio análisis la había dado por imposible
  // («el margen en los cuatro lados la prohíbe por construcción»). Con el sangrado
  // de verdad ya no lo es: sólo hay que pedirla.
  const P_TRAVESIA = 0.28;
  const P_OUTLIER = 0.20;                  // los que se le escapan
  // DEL AUTOR, mirando los grabados: «no hay solapes si no son cruces claros;
  // si dos trazos se acercan de manera no perpendicular (o casi), lo que hacen es
  // paralelizarse». Un cruce es un suceso a escuadra; todo lo demás es carril.
  const CRUCE_MIN = 65;                    // grados: por debajo no hay cruce, hay acompañamiento
  // Y NO EN CUALQUIER SITIO. Lo dijo el autor: «el cruce tiene que ser muy, muy raro,
  // y normalmente debería darse sólo cuando hay un cambio de dirección en un trazo —
  // que parta en ángulo y cubra al trazo que tiene paralelo». O sea: no es que dos
  // trazos se atraviesen porque sí, es que uno DEJA a su acompañado, gira, y al
  // girar le pasa por encima. Así que el cruce tiene que caer junto a un quiebro mío
  // de verdad, no en mitad de un tramo recto.
  const CRUCE_GIRO = 40;                   // el quiebro que justifica el cruce
  const CRUCE_CERCA = 3.0;                 // cómo de cerca del quiebro, × W

  // ── La masa ─────────────────────────────────────────────────────────────────
  // MEDIDO SOBRE LAS REFERENCIAS con una sola regla (umbral de tinta, caja de la
  // figura, longitudes de las rachas): dentro de la caja de la figura hay un 23–56 %
  // de tinta, y del blanco que queda entre trazos, un 46–68 % son pelos (más
  // estrechos que media anchura). Lo nuestro, sobre 24 obras por configuración:
  // 21–30 % de tinta y 13–44 % de pelos — y NINGÚN MANDO LO MOVÍA: con 14 trazos
  // pedidos la tinta se quedaba en el 27 %. Más trazos no daban más masa porque
  // cada trazo nuevo se coloca buscando sitio, y el sitio que queda está siempre
  // lejos: la adyacencia era un premio del sorteo, no una pieza de la obra.
  //
  // Así que la densidad se DECLARA por obra, como la anchura o el pelo, y se
  // cumple pegando: un trazo de masa es un trozo de otro desplazado exactamente
  // un canal, que es la única manera de que el pelo salga constante. Es la regla 6
  // del análisis, literal: «toda masa ancha es N cintas adyacentes de la misma
  // anchura». La masa se mide sobre la geometría (tinta ≈ largo × anchura, caja =
  // la de los ejes más media anchura), sin pintar: es la misma cuenta que la regla
  // de arriba, a falta del bisel.
  const MASA = [0.25, 0.42];               // el rango que pide la referencia (hoy no se sortea)
  const MASA_MAX = 11;                     // techo de trazos, masa incluida
  const MASA_LARGO = 0.55;                 // un trazo de masa que no acompaña al menos esto, sobra

  // ── Los ejes de la obra ─────────────────────────────────────────────────────
  // Del autor, mirando las referencias: «debería haber una especie de variables
  // que determinen cómo van a ser: si son más rectos o menos rectos, si tienen
  // más vibración o menos, si están más concentrados o más separados. Y muy
  // importante: la paralelización cuando dos trazos pasan cerca». Cuatro ejes,
  // de OBRA (se sortean una vez por hoja, como la anchura), y cada uno con su
  // mando en el laboratorio para poder mirarlos de uno en uno.
  // Los rangos de `auto` miran a los grabados, no al centro del mando: trazos
  // largos y firmes, pegados cuando pasan cerca, apiñados en una parte del papel,
  // con poco temblor. Lo demás sigue ahí para el laboratorio.
  const PEGA  = [0.60, 1.00];              // cuánto se deja llevar un trazo por el que pasa cerca
  const RECTO = [0.55, 0.95];              // 1 = pocos quiebros y largos; 0 = muchos
  const VIBF  = [0.20, 0.60];              // factor sobre la amplitud del temblor
  const CONC  = [0.60, 0.95];              // 1 = la obra apiñada en poco papel; 0 = repartida
  const MASA_FALLOS = 10;                  // intentos seguidos sin colocar: se para
  const MASA_FR = [0.35, 0.95];            // qué parte del otro se acompaña
  const P_MASA_COLA = 0.35;                // y a veces sigue por su cuenta un poco

  // ── Los tipos ───────────────────────────────────────────────────────────────
  // Un tipo es un REPARTO DE RELACIONES y un número de trazos. Nada más: no hay
  // topología que declarar porque no hay topología.
  //   n     — el TOTAL de trazos de la obra, cerco incluido. Que el cerco sumara
  //           aparte era un error de contabilidad con consecuencia visible: un
  //           `recinto` pedía 5–9 y salía con 8–14, y un `haz` 7–11 salía con
  //           7–14. Contadas las referencias, ninguna pasa de ocho: la 3 tiene
  //           siete tramos, la 4 seis, la 5 seis o siete, la 1 y la 2 rondan seis
  //           entre techo, patas y muñones. La obra no es un montón de rayas.
  //   cerco — cuántos de esos n se colocan rodeando un blanco sin cerrarlo. Es el
  //           «recinto» de las referencias 1 y 6, y es vecindad, no figura.
  // LOS TIPOS SON LAS LECTURAS DEL AUTOR SOBRE LOS GRABADOS (noviembre de 2026),
  // y cada uno fija sus EJES —no solo el reparto de relaciones—, porque en cada
  // grabado todas las decisiones van juntas:
  //   bloque    (ref. 2) «no hay cruces ni solapes»: una masa, retícula, banda
  //             gorda, sin salirse del papel, muchos paralelos, cabos al contorno.
  //   travesia  (ref. 3) «mucha paralelización, algunos cruces y terminaciones en
  //             perpendicular»: pocos trazos largos que atraviesan el pliego, a
  //             escuadra, un cruce claro, cabos que mueren contra un cuerpo.
  //   recinto   (ref. 1) «mucha concentración en un lado, amplitud en otro, trazo
  //             fino y muchísima paralelización»: banda fina, cerco arriba y las
  //             hebras colgando, apiñado en una parte del papel.
  //   haz       (ref. 6) los paralelos cortos engranados, dos peines.
  // `ejes` manda sobre los rangos globales de auto; un mando del laboratorio manda
  // sobre los dos.
  const TIPOS = {
    bloque:  { prob: 0.03, n: [6, 9], cerco: [0, 2],
               w: { paralelo: 0.46, abanico: 0.06, tangencia: 0.04, continua: 0.18, caboCabo: 0.10, caboCuerpo: 0.16 },
               ejes: { ancho: [0.70, 1.00], cruza: 0, orto: 0.9, conc: [0.70, 0.95], seca: 0.9, sangra: [0.1, 0.25],
                       relleno: [2.0, 2.6], pega: [0.8, 1.0], recto: [0.7, 0.95], travesia: 0, patas: 0.2 },
               reja: { n: [5, 8], ancho: [0.085, 0.11], zona: [0.70, 0.85], pega: 0.9, recto: 0.85, cruza: 0, largo: [0.8, 1.8], giros: 3, giro: 4, sangra: false, mano: [0.3, 0.8], ventanas: [0, 2] },
               libre: { n: [6, 9], ancho: [0.07, 0.10], zona: [0.6, 0.8], pega: 0.85, largo: [5, 12], ang: [40, 90], paso: [1.2, 3.0], alterna: 0.55, cruza: 0, sangra: false, coherente: 0.85, cobertura: [0.22, 0.42], companias: [0.7, 1.0] } },
    travesia:{ prob: 0.14, n: [4, 6], cerco: [0, 0],
               w: { paralelo: 0.50, abanico: 0.08, tangencia: 0.04, continua: 0.10, caboCabo: 0.04, caboCuerpo: 0.24 },
               ejes: { ancho: [0.80, 1.00], cruza: 0.45, orto: 0.85, conc: [0.30, 0.60], seca: 0.05, sangra: [0.5, 0.9],
                       relleno: [1.6, 2.2], pega: [0.8, 1.0], recto: [0.8, 1.0], travesia: 1, patas: 0.1 },
               reja: { n: [3, 4], ancho: [0.085, 0.11], zona: [1.0, 1.1], pega: 0.4, recto: 0.95, cruza: 0.7, largo: [1.0, 1.6], giros: 2, giro: 3, sangra: true, borde: true, mano: [0.3, 0.7], ventanas: [0, 1] },
               libre: { n: [3, 5], ancho: [0.08, 0.11], zona: [1.0, 1.0], pega: 0.8, largo: [10, 22], ang: [25, 50], paso: [1.5, 3.0], alterna: 0.8, cruza: 0.6, sangra: true, coherente: 0.5, cobertura: [0.2, 0.38], companias: [0.7, 1.0] } },
    recinto: { prob: 0.05, n: [7, 10], cerco: [3, 4],
               w: { paralelo: 0.52, abanico: 0.08, tangencia: 0.04, continua: 0.14, caboCabo: 0.08, caboCuerpo: 0.14 },
               ejes: { ancho: [0.35, 0.55], cruza: 0, orto: 0.7, conc: [0.80, 0.95], seca: 0.8, sangra: [0.1, 0.3],
                       relleno: [1.6, 2.2], pega: [0.9, 1.0], recto: [0.5, 0.8], travesia: 0, patas: 0.9 },
               reja: { n: [6, 9], ancho: [0.038, 0.052], zona: [0.55, 0.70], pega: 0.95, recto: 0.8, cruza: 0, largo: [0.6, 1.5], giros: 3, giro: 6, sangra: false, lado: 0.3, marco: true, mano: [0.4, 0.9], ventanas: [0, 1] },
               libre: { n: [12, 18], ancho: [0.025, 0.035], zona: [0.42, 0.55], pega: 0.92, largo: [15, 40], ang: [60, 100], paso: [2.0, 5.0], alterna: 0.6, cruza: 0, sangra: false, lado: 0.3, marco: true, cobertura: [0.07, 0.14], companias: [0.7, 1.0] } },
    cercado: { prob: 0.04, n: [7, 9], cerco: [3, 4], w: {}, ejes: {}, reja: {}, libre: {} },
    macizo:  { prob: 0, n: [6, 8], cerco: [0, 0], w: {}, ejes: {}, reja: {}, libre: {} },
    corte:   { prob: 0, n: [7, 10], cerco: [0, 1], w: {}, ejes: {}, reja: {}, libre: {} },   // (solo laboratorio: el bloque por CORTE, vuelta 140)
    // LÍNEA: solo en el laboratorio (prob 0: no entra en el dado de producción; y va
    // antes del último para que el resto del dado quede exactamente como estaba)
    cauce:   { prob: 0.16, n: [4, 9], cerco: [0, 0], w: {}, ejes: {}, reja: {}, libre: {} },
    travesiaGuion: { prob: 0, n: [4, 6], cerco: [0, 0], w: {}, ejes: {}, reja: {}, libre: {} },
    portico: { prob: 0.10, n: [4, 9], cerco: [0, 0], w: {}, ejes: {}, reja: {}, libre: {} },
    masa:    { prob: 0.08, n: [7, 10], cerco: [0, 0], w: {}, ejes: {}, reja: {}, libre: {} },
    trabado: { prob: 0.14, n: [7, 10], cerco: [0, 1], w: {}, ejes: {}, reja: {}, libre: {} },
    peine:   { prob: 0.04, n: [1, 1], cerco: [0, 0], w: {}, ejes: {}, reja: {}, libre: {} },
    colgado: { prob: 0, n: [2, 4], cerco: [0, 0], w: {}, ejes: {}, reja: {}, libre: {} },
    lazos:   { prob: 0, n: [5, 12], cerco: [0, 0], w: {}, ejes: {}, reja: {}, libre: {} },
    cadena:  { prob: 0, n: [3, 14], cerco: [0, 0], w: {}, ejes: {}, reja: {}, libre: {} },
    bucle:   { prob: 0, n: [3, 14], cerco: [0, 0], w: {}, ejes: {}, reja: {}, libre: {} },
    tejido:  { prob: 0, n: [7, 20], cerco: [0, 0], w: {}, ejes: {}, reja: {}, libre: {} },
    gesto:   { prob: 0, n: [5, 12], cerco: [0, 0], w: {}, ejes: {}, reja: {}, libre: {} },   // (solo laboratorio: la travesía como río, vuelta 144)   // (solo laboratorio: el nudo de líneas por construcción, vuelta 143)   // (solo laboratorio: el nudo de lazos por corte, vuelta 142)
    detalle: { prob: 0, n: [3, 7], cerco: [0, 0], w: {}, ejes: {}, reja: {}, libre: {} },
    nudo:    { prob: 0.22, n: [6, 13], cerco: [0, 0], w: {}, ejes: {}, reja: {}, libre: {} },
    linea:   { prob: 0, n: [5, 7], cerco: [1, 1], w: {}, ejes: {}, reja: {}, libre: {} },
    haz:     { prob: 0, n: [5, 8], cerco: [0, 3],
               w: { paralelo: 0.50, abanico: 0.18, tangencia: 0.05, continua: 0.14, caboCabo: 0.06, caboCuerpo: 0.07 },
               ejes: { ancho: [0.6, 1.0], cruza: 0.05, orto: 0.6, conc: [0.6, 0.9], seca: 0.6, sangra: [0.1, 0.4],
                       relleno: [1.8, 2.6], pega: [0.7, 1.0], recto: [0.55, 0.9], travesia: 0.1, patas: 0.4 },
               reja: { n: [6, 9], ancho: [0.06, 0.09], zona: [0.6, 0.8], pega: 0.95, recto: 0.85, cruza: 0.05, largo: [0.5, 1.2], giros: 2, giro: 4, sangra: false, mano: [0.3, 0.8], ventanas: [0, 1] },
               libre: { n: [6, 10], ancho: [0.05, 0.08], zona: [0.55, 0.75], pega: 0.95, largo: [6, 12], ang: [15, 40], paso: [1.2, 2.6], alterna: 0.8, cruza: 0.05, sangra: false, coherente: 0.9, cobertura: [0.15, 0.32], companias: [0.75, 1.0] } },
  };
  const TIPO_NAMES = Object.keys(TIPOS);

  const REINTENTOS = 7;           // candidatos de obra con el mismo seed
  const COLOCA = 26;              // intentos de colocar un trazo cumpliendo su relación
  const GRID = 170;
  const OJO_MIN = 0.0004;

  const hypot = Math.hypot, min = Math.min, max = Math.max, abs = Math.abs;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const RAD = Math.PI / 180;

  function pointSegDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    if (l2 < 1e-18) return hypot(px - ax, py - ay);
    let t = ((px - ax) * dx + (py - ay) * dy) / l2;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return hypot(px - (ax + t * dx), py - (ay + t * dy));
  }
  function cruzan(ax, ay, bx, by, cx, cy, dx, dy) {
    const o = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px);
    const d1 = o(ax, ay, bx, by, cx, cy), d2 = o(ax, ay, bx, by, dx, dy);
    const d3 = o(cx, cy, dx, dy, ax, ay), d4 = o(cx, cy, dx, dy, bx, by);
    return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0));
  }
  function corteDe(a, b) {
    if (!cruzan(a[0], a[1], a[2], a[3], b[0], b[1], b[2], b[3])) return null;
    const r1 = a[2] - a[0], r2 = a[3] - a[1], s1 = b[2] - b[0], s2 = b[3] - b[1];
    const den = r1 * s2 - r2 * s1;
    if (abs(den) < 1e-12) return null;
    const t = ((b[0] - a[0]) * s2 - (b[1] - a[1]) * s1) / den;
    return { x: a[0] + t * r1, y: a[1] + t * r2 };
  }
  function segSegDist(a, b) {
    if (cruzan(a[0], a[1], a[2], a[3], b[0], b[1], b[2], b[3])) return 0;
    return min(pointSegDist(a[0], a[1], b[0], b[1], b[2], b[3]),
               pointSegDist(a[2], a[3], b[0], b[1], b[2], b[3]),
               pointSegDist(b[0], b[1], a[0], a[1], a[2], a[3]),
               pointSegDist(b[2], b[3], a[0], a[1], a[2], a[3]));
  }
  // El par de puntos más cercano entre dos tramos (el de a y el de b), para saber
  // hacia dónde acercarse. Si se cruzan, el punto de corte dos veces.
  function segSegPuntos(a, b) {
    const c = corteDe(a, b); if (c) return [c.x, c.y, c.x, c.y];
    const proy = (px, py, x1, y1, x2, y2) => {
      const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy || 1e-12;
      const t = clamp(((px - x1) * dx + (py - y1) * dy) / L2, 0, 1);
      return [x1 + t * dx, y1 + t * dy];
    };
    let best = null, dm = Infinity;
    const prueba = (p, q) => { const d = hypot(p[0] - q[0], p[1] - q[1]); if (d < dm) { dm = d; best = [p[0], p[1], q[0], q[1]]; } };
    prueba([a[0], a[1]], proy(a[0], a[1], b[0], b[1], b[2], b[3]));
    prueba([a[2], a[3]], proy(a[2], a[3], b[0], b[1], b[2], b[3]));
    const p3 = proy(b[0], b[1], a[0], a[1], a[2], a[3]); prueba(p3, [b[0], b[1]]);
    const p4 = proy(b[2], b[3], a[0], a[1], a[2], a[3]); prueba(p4, [b[2], b[3]]);
    return best;
  }
  function segsDe(pts) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) out.push([pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y]);
    return out;
  }
  function largoDe(pts) {
    let L = 0;
    for (let i = 0; i < pts.length - 1; i++) L += hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    return L;
  }
  // Distancia mínima entre dos trazos. Como son independientes, TODOS los pares
  // de tramos cuentan: no hay vecindad que eximir entre trazos distintos.
  function distTrazos(A, B) {
    let d = Infinity;
    for (const a of A) for (const b of B) { const t = segSegDist(a, b); if (t < d) d = t; }
    return d;
  }
  // Y dentro de un mismo trazo se miden los tramos NO adyacentes: un trazo que se
  // cierra sobre sí mismo también se tocaría, y eso tampoco vale.
  function seCorta(segs, D) {
    for (let i = 0; i < segs.length; i++)
      for (let j = i + 2; j < segs.length; j++)
        if (segSegDist(segs[i], segs[j]) < D) return true;
    return false;
  }

  // ── Construir un trazo ──────────────────────────────────────────────────────
  // Largo y simple: `nq` sucesos, tramos de longitud desigual, giros vivos. La
  // vibración subdivide cada tramo sin cambiar su dirección de conjunto.
  //
  // Y un suceso puede ser un GIRO o un PLIEGUE, que es el movimiento más propio de
  // la referencia y el que faltaba: la banda se da la vuelta y vuelve pegada a sí
  // misma, con el pelo por medio. Está en las tres que el autor mandó en grande —el
  // cartel de Múnich es casi sólo pliegues, y las siete bandas se doblan en uve—.
  //
  // Lo había quitado yo, y por una lectura mal hecha: al corregirme «trazos
  // independientes que nunca se juntan» entendí que tampoco podían doblarse. Pero
  // el pliegue pasa DENTRO de un trazo y no toca nada; es la horquilla, y sigue
  // cumpliendo la regla — porque los dos brazos se separan por CONSTRUCCIÓN:
  // girando φ, recorriendo D/sen(φ) y girando 180−φ del mismo lado, se sale
  // antiparalelo a exactamente D. Esa fórmula ya estaba escrita en este README como
  // consecuencia de la regla 3; lo que faltaba era usarla.
  // `guion` es la partitura escrita a mano: `{ pesos:[…], giros:[{mag, lado, pliega}] }`.
  // Cuando viene, manda sobre el sorteo — y sólo sobre el sorteo: el pliegue se sigue
  // construyendo con la misma fórmula, el temblor y la deriva siguen siendo los
  // mismos, y la banda se dibuja igual. Es lo que permite REPLICAR una referencia con
  // esta gramática en vez de describirla con palabras (ver `referencias/`).
  function alRumbo(rng, cd, rumbos) {
    // el rumbo más cercano al que se pretendía, con su pizca de error
    if (!rumbos || !rumbos.length) return cd;
    let mejor = cd, dm = Infinity;
    for (const r of rumbos) for (const q of (r, [r, r + 180])) {
      const d = abs(((cd - q + 540) % 360) - 180);
      if (d < dm) { dm = d; mejor = q; }
    }
    return mejor + rng.range(-RUMBO_ERR, RUMBO_ERR);
  }

  // QUE HAY CERCA DE ESTE PUNTO, y hacia donde va. Es el campo que lee la tendencia
  // a paralelizarse: el trazo mas proximo dentro de un radio, su distancia y su rumbo
  // local. Barato a proposito -distancia punto-tramo- porque se consulta en cada
  // subdivision del recorrido.
  function vecinoEn(x, y, vecinos, R) {
    let dm = R, dir = 0, hx = 0, hy = 0, hay = false;
    for (const t of vecinos) {
      const p = t.pts;
      for (let i = 0; i < p.length - 1; i++) {
        const ax = p[i].x, ay = p[i].y;
        const ex = p[i + 1].x - ax, ey = p[i + 1].y - ay, l2 = ex * ex + ey * ey;
        let u = l2 > 1e-18 ? ((x - ax) * ex + (y - ay) * ey) / l2 : 0;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const qx = ax + ex * u, qy = ay + ey * u;
        const d = hypot(x - qx, y - qy);
        if (d < dm) { dm = d; dir = Math.atan2(ey, ex) / RAD; hx = qx; hy = qy; hay = true; }
      }
    }
    return hay ? { d: dm, dir, qx: hx, qy: hy } : null;
  }

  // EL TIRON: cuanto se deja llevar el trazo por lo que tiene al lado, en grados por
  // subdivision. Es el punto 5 del encargo, y es lo unico que no estaba implementado:
  // «cada punto del trazo lleva un valor que dice si tiende a solaparse; si la
  // paralelizacion es lo bastante fuerte se da el solape, si no el trazo tiende a
  // paralelizarse o a alejarse».
  //
  // Hasta aqui la paralelizacion era una RELACION DECLARADA -`colocar('paralelo')`- y
  // eso tiene un techo aritmetico: medido, un trazo `paralelo` acompana el 38,4 % de su
  // longitud, que es clavado el 37,7 % de las referencias, pero solo el 20 % de los
  // trazos son `paralelo` y los demas acompanan el 13 %. Para que el conjunto diera
  // 37,7 haria falta que el 99 % de la longitud fuera `paralelo`. Siete levas dentro del
  // marco de relaciones -pesos, densidad, cuenta, temblor, la baraja de los cortos, el
  // alfabeto- y ninguna movio el total de 18,6 %. No era un problema de pesos: la
  // paralelizacion no es una relacion, es una TENDENCIA PUNTO A PUNTO.
  // Barrido, midiendo el acompanamiento sobre la obra terminada (cada trazo contra
  // todos los demas, dentro del motor):
  //
  //     tiron    0     4    10    15    20    25    35
  //     total  18,6  19,3  18,7  22,4  26,7  25,0  23,7 %
  //
  // y el radio: 2,2 D da 24,8 y 5,0 D da 23,6, asi que 3 D. Por encima de 20 el trazo se
  // pega demasiado y empieza a chocar, que es por lo que vuelve a bajar.
  //
  // Comprobado luego con el instrumento honesto -del pixel, el mismo que las
  // referencias-: acompanado 18,4 % -> 26,2 % (referencias 37,7) y la RACHA p90 pasa de
  // 2,7 a 3,7 anchuras, que es clavada la de las referencias. Cuesta un 2,5 % de linea.
  //
  // Es la primera leva que mueve esto de verdad. Las siete anteriores -pesos, densidad,
  // cuenta, temblor, la baraja de los cortos, el alfabeto, la densidad como causa- no
  // movieron nada, y todas estaban DENTRO del marco de relaciones.
  // EL PASO 4 DEL AUTOR: «viendo el dibujo en general, se rellena hasta el margen».
  // No es una anchura mayor: es una PASADA POSTERIOR. La composición se hace con la
  // anchura base -por eso el trazo no se acorta por engordar- y al pintar la banda
  // crece hasta que el hueco con el vecino vale g. El reparto sale asimétrico solo, que
  // es por lo que el eje marcado a mano no cae en el centro visual de la banda.
  // El factor sale de dos sitios independientes y coinciden:
  //   · ajustando los cuatro pasos sobre los ejes que el autor marcó A MANO, la anchura
  //     base sale ~60 % de la final (r1 1,63× · r2 1,39 · r3 1,82 · r4 1,11 · r5 1,25 ·
  //     r6 1,68 — mediana 1,63);
  //   · y midiendo la tinta de la familia contra la de las referencias: a 1,6 sale 0,25,
  //     que es EXACTAMENTE el 0,25 de las seis, desde el 0,17 que daba sin rellenar.
  //
  // Lo demás que mueve, medido sobre el píxel con el mismo instrumento que las seis:
  //   acompañado 31,4 % → 41,4 % (referencias 37,7)   canal 0,51 → 0,36 W (0,24)
  // y la línea no se mueve (4,73 → 4,82), que es la prueba de que el relleno es una
  // pasada POSTERIOR: si engordara la banda antes de componer, el trazo se acortaría.
  //
  // Lo que NO arregla, y hay que decirlo: la constancia del canal baja de 0,25 a 0,20
  // contra 0,56 de las referencias.
  // APAGADO, y con su motivo. El número es correcto y la IMAGEN es peor: a 1,6 las
  // bandas se hinchan en bloques y se comen las incisiones -r5 y r6 quedan como papel
  // rasgado-. La causa es mía y es de bulto: esto engorda UNIFORME, y «rellenar hasta el
  // margen» sólo tiene sentido DONDE HAY MARGEN. Donde no hay vecino no hay nada hasta
  // lo que rellenar, y es justo donde más engorda. El 0,25 de tinta es el correcto y
  // está puesto en el sitio equivocado.
  //
  // La corrección es una condición más —que el vecino esté al alcance, `d2 <= alcance`—
  // y está a medio medir sobre los ejes que el autor marcó a mano. Queda el mecanismo
  // puesto y a 1,0 hasta que la medida diga con qué crece.
  const RELLENO_W = 1.0;
  // EL RELLENO HASTA EL MARGEN, por lados. Del autor: «el margen entre trazos
  // debería tender a ser homogéneo, para lo que hay que completar los espacios
  // entre los trazos, que realmente son líneas que luego se rellenan». O sea: la
  // composición son ejes; la tinta crece desde cada eje hacia el vecino hasta
  // dejar entre los dos EXACTAMENTE el pelo. Crece por cada lado lo que ese lado
  // tiene de sitio —(d − g)/2, la mitad del hueco menos el canal, así las dos
  // bandas se encuentran en el medio— y nunca más de `relleno` medias anchuras.
  // Donde no hay vecino al alcance la banda se queda en su anchura base: el
  // intento de engordar UNIFORME (1,6×) ya se midió y se tiró — engordaba justo
  // donde no había nada que rellenar. Es un eje de obra, con mando en el lab:
  // a 1,0 es la banda de siempre; a 2,4 la masa de la referencia 6.
  const RELLENO = [1.8, 2.6];
  const TIRON = 20;                        // grados por subdivisión
  const TIRON_R = 3.0;                     // radio de influencia, en canales D
  // EL SEQUITO: el acompanamiento como ESTADO, no como empujon. Capturado un vecino
  // -cerca y mas o menos al rumbo-, el trazo suspende su guion y viaja por su carril:
  // sigue el rumbo local del vecino con CONSIGNA DE DISTANCIA (el canal del grupo) y en
  // cada paso sortea seguir o soltarse. Es el punto 5 del encargo leido entero: la
  // tendencia tiene memoria.
  const SEQ_ANG = 65;      // capturable si no viene a escuadra: lo que no cruza, acompaña
  const P_CAPTA = 0.45;    // por subdivision: cuanto tarda en dejarse llevar
  const P_SUELTA = 0.12;   // por subdivision: cuanto dura el carril
  const SEQ_KP = 30;     // grados de correccion por canal de error de distancia
  const SEQ_MAX = 40;      // techo de la correccion
  function trazar(rng, x, y, dir, largo, nq, vib, D, orto, guion, rumbos, cierre, vecinos, sepV) {
    const n = (guion && guion.giros ? guion.giros.length + 1 : nq + 1);
    // LA MANO. Probabilidad de cambiar de lado en cada giro; es el cierre, del revés.
    // A 0,95 el trazo zigzaguea y no cierra nunca; a 0,10 gira siempre igual y da la
    // vuelta. El valor de siempre —0,72 de alternancia— es CIERRE_POR.
    const pAlt = 0.95 - 0.85 * clamp(cierre == null ? CIERRE_POR : cierre, 0, 1);
    const pesos = [];
    let tot = 0;
    if (guion && guion.pesos) { for (const w of guion.pesos) { pesos.push(w); tot += w; } }
    else for (let i = 0; i < n; i++) { const w = rng.range(PESO_TRAMO[0], PESO_TRAMO[1]); pesos.push(w); tot += w; }
    const pts = [{ x, y }];
    let cx = x, cy = y, cd = dir, lado = rng.bool(0.5) ? 1 : -1;
    let der = 0;                            // la deriva acumulada del tramo en curso
    let seq = false;                        // ¿va por el carril de un vecino?
    const avanza = (L, ang) => { cx += Math.cos(ang * RAD) * L; cy += Math.sin(ang * RAD) * L; pts.push({ x: cx, y: cy }); };
    for (let i = 0; i < n; i++) {
      const L = largo * pesos[i] / tot;
      if (vib) {
        // el filo TIEMBLA (zumba y vuelve) y el recorrido DERIVA (se va yendo). Son
        // dos cosas distintas y hacen falta las dos: sin la segunda, un tramo largo
        // es una recta con textura.
        const k = max(1, Math.round(L / vib.onda));
        // LA CURVATURA DEL TRAMO, y es lo que faltaba para que el trazo no parezca de
        // regla. El autor: «el trazo parece poco orgánico».
        //
        // La deriva sola es un paseo aleatorio de ±1,4° por paso, y con tramos de dos o
        // tres subdivisiones no llega a moverse; además una desviación CONSTANTE da una
        // recta inclinada, no una curva. Lo que curva es un sesgo sostenido, y es lo que
        // hacen las bandas de las referencias: arcos largos y suaves. Se sortea una vez
        // por tramo y se aplica en cada paso.
        //
        // Y no se arregla subiendo el TEMBLOR, que fue lo primero que probé: a 8° la
        // medida no se mueve y a 14° la composición se cae —tinta 0,05, tres obras de
        // catorce sobreviven— porque un trazo que zigzaguea se choca consigo mismo y
        // `seCorta` se lo come. Es la misma lección que ya costó la vibración de grosor:
        // lo que el original tiene no es alta frecuencia, es una onda larga.
        const curv = rng.range(-CURVA, CURVA);
        for (let j = 0; j < k; j++) {
          der = clamp(der + curv + rng.range(-DERIVA, DERIVA), -DERIVA_MAX, DERIVA_MAX);
          // EL SEQUITO primero, y el tiron para el que va suelto. El tiron solo
          // -un controlador de rumbo sin consigna de distancia- se estanco en 26 %:
          // dejaba el canal ancho (0,49 W) e inconstante (0,26), y la racha moria en
          // la primera bisagra porque el giro del guion dispara ignorando si el punto
          // va acompanado. El estado arregla las tres cosas a la vez.
          if (vecinos && vecinos.length) {
            const v = vecinoEn(cx, cy, vecinos, D * (vib.radio || TIRON_R));
            if (seq && (!v || rng.bool(vib.suelta != null ? vib.suelta : P_SUELTA))) seq = false;   // se suelta
            if (!seq && v && rng.bool(vib.capta != null ? vib.capta : P_CAPTA)) {
              let dif = ((v.dir - cd) % 180 + 180) % 180;
              if (dif > 90) dif = 180 - dif;
              if (dif < SEQ_ANG) seq = true;                      // se deja llevar
            }
            if (seq && v) {
              // EL CARRIL: el rumbo del vecino en mi sentido, corregido hacia la
              // consigna. Las co-bisagras salen solas: cuando el vecino dobla, su
              // tangente local cambia y el servo dobla detras.
              let base = v.dir;
              const dcd = ((base - cd) % 360 + 540) % 360 - 180;
              if (abs(dcd) > 90) base += 180;
              const nx2 = (cx - v.qx) / max(1e-9, v.d), ny2 = (cy - v.qy) / max(1e-9, v.d);
              const cruz2 = Math.cos(base * RAD) * ny2 - Math.sin(base * RAD) * nx2;
              const err = (v.d - (sepV || D * 1.08)) / D;
              cd = base + clamp(err * SEQ_KP, -SEQ_MAX, SEQ_MAX) * (cruz2 > 0 ? -1 : 1);
              der = 0;
            } else if (v && TIRON > 0) {
              let dif = ((v.dir - (cd + der)) % 180 + 180) % 180;
              if (dif > 90) dif -= 180;
              if (v.d < D) {
                const fuera = Math.atan2(cy - v.qy, cx - v.qx) / RAD;
                dif = ((fuera - (cd + der)) % 360 + 540) % 360 - 180;
              }
              der += clamp(dif, -TIRON, TIRON);
            }
          }
          avanza(L / k, cd + der + (rng.bool(0.5) ? 1 : -1) * rng.range(vib.amp * 0.35, vib.amp));
        }
        cd += der; der = 0;   // la deriva se queda: el tramo siguiente sale de donde llegó
      } else {
        avanza(L, cd);
      }
      // ACOMPANANDO, EL GIRO LO PONE EL CARRIL, no el guion privado: era lo que
      // mataba la racha en la primera bisagra. El giro perdido no se difiere -el
      // vecino ya esta doblando por los dos-.
      if (i < n - 1 && !seq) {
        const gi = guion && guion.giros && guion.giros[i];
        if (gi) {
          if (gi.pliega) {
            const phi = gi.mag;
            cd += gi.lado * phi;
            avanza(D * 1.02 / Math.sin(phi * RAD), cd);
            cd += gi.lado * (180 - phi);
          } else {
            cd += gi.lado * gi.mag;
          }
        } else if (orto) {
          // a escuadra, y de vez en cuando media vuelta: la retícula del cartel
          if (rng.bool(pAlt)) lado = -lado;
          cd += lado * (rng.bool(0.16) ? 180 - rng.range(0, ORTO_ERR) : 90 + rng.range(-ORTO_ERR, ORTO_ERR));
        } else if (rumbos && rumbos.length && !(D && rng.bool(P_VOLTEA))) {
          // gira a OTRO rumbo de la obra, prefiriendo el de al lado — y DEL LADO QUE
          // MANDA LA MANO. Aquí había una moneda nueva en cada giro, y con moneda
          // nueva el recorrido es un paseo aleatorio: nunca cierra, gire lo que gire.
          if (rng.bool(pAlt)) lado = -lado;
          const salto = rng.bool(0.72) ? 1 : rng.int(2, max(2, rumbos.length - 1));
          cd = alRumbo(rng, cd + lado * salto * RUMBO_PASO[0], rumbos);
        } else if (D && rng.bool(P_VOLTEA)) {
          // EL PLIEGUE. Dos giros del mismo lado con el brazo justo por medio. El
          // 1,02 es holgura de coma flotante, no un umbral: a exactamente D la
          // comprobación de auto-corte cae en el filo y a veces sale 0,9999999·D.
          const phi = rng.range(VOLTEA_PHI[0], VOLTEA_PHI[1]);
          const brazo = D * 1.02 / Math.sin(phi * RAD);
          if (rng.bool(0.5)) lado = -lado;
          cd += lado * phi;
          avanza(brazo, cd);
          cd += lado * (180 - phi);
        } else {
          // los giros alternan de lado según la mano: alternando sale un zigzag y
          // sin alternar sale una vuelta, que es de lo que trata el cierre
          if (rng.bool(pAlt)) lado = -lado;
          const mag = rng.bool(P_ABIERTO) ? rng.range(GIRO_ABIERTO[0], GIRO_ABIERTO[1])
                                          : rng.range(GIRO_CERRADO[0], GIRO_CERRADO[1]);
          cd += lado * mag;
        }
      }
    }
    return pts;
  }

  // ── La banda ────────────────────────────────────────────────────────────────
  // El contorno de un trazo, listo para rellenar. Es la construcción del BISEL
  // hecha a mano: por cada tramo, sus dos aristas paralelas; en cada vértice, los
  // dos puntos —uno de cada tramo— unidos por la cuerda. Ni un punto pasa de w/2
  // del eje, que es lo que hace suficiente la distancia mínima.
  //
  // `gubia` es la variación de anchura: sutil, lenta, y SIEMPRE HACIA ABAJO. Hacia
  // arriba cerraría el canal —la regla se mide contra W— así que la banda adelgaza
  // y nunca engorda. Dos senos de periodos primos entre sí para que no se lea la
  // onda; el filo de una gubia no es periódico.
  function anchoEn(u, W, gub) {
    if (!gub) return W;
    // EL PERFIL (vuelta 147, `corte`): la anchura la da la rejilla deformada, tramo a tramo. No es temblor: es lo que queda
    // entre dos líneas de corte inclinadas menos el pelo. Se interpola el factor [u, f] a lo largo del trazo.
    if (gub.perfil) { const P = gub.perfil; let i = 0; while (i + 2 < P.length && P[i + 1][0] <= u) i++; const a = P[i], b = P[i + 1] || a, t = clamp((u - a[0]) / ((b[0] - a[0]) || 1e-9), 0, 1); return W * (a[1] + (b[1] - a[1]) * t); }
    // DOS COSAS Y NO UNA: el temblor rápido de la gubia, y la DERIVA — que el trazo
    // engorde y adelgace a lo largo de su recorrido.
    //
    // Medido con el mismo trazador por los dos lados: la anchura de un trazo de las
    // seis varía con un coeficiente de variación de 0,15 (0,08 en las finas, 0,28 en
    // el cartel) y la familia daba 0,05. Y no se arregla subiendo el temblor: `anchoEn`
    // promedia dos senos, así que la variación efectiva es la cuarta parte de lo que se
    // le pide — triplicando la amplitud el coeficiente pasaba de 0,05 a 0,07 y la banda
    // se deshilachaba. La variación del original no es de alta frecuencia: es que el
    // trazo tiene partes más gordas y partes más finas, una o dos ondas en todo el
    // recorrido. Eso es la deriva, y va con la amplitud entera.
    const a = Math.sin(u * gub.f1 + gub.p1), b = Math.sin(u * gub.f2 + gub.p2);
    const d = Math.sin(u * gub.fd + gub.pd);
    return W * (1 - gub.amp * (0.5 + 0.25 * (a + b)) - gub.der * 0.5 * (1 + d));
  }
  // CUÁNTO PUEDE RELLENAR CADA VÉRTICE. Es la lectura del detalle que mandó el
  // autor: en el original, el blanco entre dos bandas es una INCISIÓN de anchura
  // fija y el negro rellena todo lo demás. Por eso la banda de fuera de una curva
  // sale más gorda: lo que se mantiene constante es el MARGEN, no la anchura.
  //
  // Aquí eso se traduce en una cuenta por vértice: si el eje ajeno más cercano está
  // a `d`, mi tinta puede llegar a `d − W/2 − g` sin comerse el pelo de nadie. Con
  // `d = D = W+g` sale exactamente W/2, que es el bisel de siempre; con la hoja
  // vacía alrededor, sale el inglete entero y la esquina se rellena. La regla no se
  // afloja: se aplica donde de verdad está, que es entre TINTAS y no entre ejes.
  // ── EL CAMPO: la tinta se calcula, no se dibuja ──────────────────────────────
  // Decisión del autor (noviembre de 2026), y es de arquitectura: HRRS se pinta
  // por CAMPO DE DISTANCIA, píxel a píxel, y no como polígonos. Es la lectura
  // literal de lo que dijo mirando los grabados: «el margen entre trazos debería
  // tender a ser homogéneo: los trazos son líneas que luego se rellenan».
  //
  // Para cada píxel: d1 = distancia al eje más cercano, d2 = al segundo (otro
  // trazo, o un tramo lejano del mismo: el pliegue). Hay tinta si d1 ≤ R —el radio
  // de relleno de ese trazo en ese punto— y d2 − d1 ≥ g: el pelo es la franja donde
  // los dos ejes están casi a la misma distancia, y mide g de verdad, en todas
  // partes, sin un solo escalón. Donde los ejes se separan, el pelo muere en punta
  // solo. Donde se CRUZAN (dos ejes que se cortan), manda el orden: el de arriba
  // va entero y al de abajo lo corta el halo del de arriba, que es lo que se ve en
  // el cartel de Múnich.
  //
  // Lo que cuesta: es píxel. Una A1 a 300 dpi son 70 Mpx; con la rejilla de
  // candidatos salen ~12 tramos por píxel y unos segundos de exportación. Y lo que
  // da: bordes lisos, el pelo exacto, y los cabos a escuadra —más allá del cabo la
  // distancia salta por encima de R, así que la banda acaba donde acaba el eje—.
  // Los codos salen redondos por fuera (es la distancia a una poligonal) y vivos
  // por dentro.
  const MITER = 2.0;                       // tope del pico del inglete, en radios
  // `etiquetas` (opcional): un Int32Array de Wpx×Hpx donde se apunta, para cada
  // píxel de tinta llena, el trazo (k+1) al que pertenece. Es para los detectores:
  // el pelo visible se mide sobre ESTE campo, que es lo publicado.
  function pintarCampo(ctx, trazos, Wf, gf, relleno, S, ox, tinta, Wpx, Hpx, cruza, etiquetas) {
    const n = trazos.length; if (!n) return;
    // sonda de depuración: global.__CAMPO_DBG = { pts: [[x, y], …], out: [] }
    const DBG = (global.__CAMPO_DBG && global.__CAMPO_DBG.pts) ? global.__CAMPO_DBG : null;
    const segs = [];
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, Rmax = 0;
    trazos.forEach((tr, k) => {
      const p = tr.pts, Ls = []; let tot = 0;
      for (let i = 0; i < p.length - 1; i++) { const L = hypot(p[i + 1].x - p[i].x, p[i + 1].y - p[i].y); Ls.push(L); tot += L; }
      let acc = 0;
      for (let i = 0; i < p.length - 1; i++) {
        const L = Ls[i]; if (L < 1e-9) { continue; }
        const ax = ox + p[i].x * S, ay = p[i].y * S, bx = ox + p[i + 1].x * S, by = p[i + 1].y * S;
        const f0 = tot > 0 ? acc / tot : 0, f1 = tot > 0 ? (acc + L) / tot : 0;
        // `tr.W`: anchura propia del trazo, si la tiene (el calco de un original y, en
        // su día, el marco grueso con hebras finas); si no, la de la obra
        const Wt = tr.W || Wf;
        const R0 = anchoEn(f0, Wt, tr.gubia) * relleno / 2 * S, R1 = anchoEn(f1, Wt, tr.gubia) * relleno / 2 * S;
        Rmax = max(Rmax, R0, R1);
        segs.push({ k, i, ax, ay, bx, by, ux: (bx - ax) / (L * S), uy: (by - ay) / (L * S), len: L * S,
                    R0, R1, end0: i === 0, end1: i === p.length - 2, prev: null, next: null });
        x0 = min(x0, ax, bx); x1 = max(x1, ax, bx); y0 = min(y0, ay, by); y1 = max(y1, ay, by);
        acc += L;
      }
    });
    if (!segs.length) return;
    // cada tramo conoce a sus vecinos del mismo trazo: el inglete los necesita
    for (let q = 1; q < segs.length; q++)
      if (segs[q].k === segs[q - 1].k && segs[q].i === segs[q - 1].i + 1) { segs[q].prev = segs[q - 1]; segs[q - 1].next = segs[q]; }
    // el alcance de un tramo: su radio, el pico del inglete y el pelo. Con solo
    // R + g, la punta del codo (que llega a MITER·R del vértice) se quedaba fuera
    // de la lista de candidatos de su celda y el pelo se cerraba justo ahí.
    const gpx = gf * S, reach = MITER * Rmax + gpx + 2;
    const px0 = max(0, Math.floor(x0 - reach)), py0 = max(0, Math.floor(y0 - reach));
    const px1 = min(Wpx, Math.ceil(x1 + reach)), py1 = min(Hpx, Math.ceil(y1 + reach));
    const RW = px1 - px0, RH = py1 - py0; if (RW <= 0 || RH <= 0) return;
    // la rejilla de candidatos: cada tramo apuntado en las celdas que alcanza
    const CELL = 48, cols = Math.ceil(RW / CELL), rows = Math.ceil(RH / CELL);
    const cells = new Array(cols * rows); for (let c = 0; c < cells.length; c++) cells[c] = [];
    segs.forEach((sg, idx) => {
      const bx = sg.ax + sg.ux * sg.len, by = sg.ay + sg.uy * sg.len;
      const c0 = max(0, Math.floor((min(sg.ax, bx) - reach - px0) / CELL)), c1 = min(cols - 1, Math.floor((max(sg.ax, bx) + reach - px0) / CELL));
      const r0 = max(0, Math.floor((min(sg.ay, by) - reach - py0) / CELL)), r1 = min(rows - 1, Math.floor((max(sg.ay, by) + reach - py0) / CELL));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) cells[r * cols + c].push(idx);
    });
    const col = E.hexToRgb ? E.hexToRgb(tinta) : [0, 0, 0];
    let cx2 = null, img = null, data = null, capa = null;
    if (ctx) {
      const doc = ctx.canvas.ownerDocument || document;
      capa = doc.createElement('canvas'); capa.width = RW; capa.height = RH;
      cx2 = capa.getContext('2d');
      img = cx2.createImageData(RW, RH); data = img.data;
    }
    const cerca = (a, b) => a.k === b.k && abs(a.i - b.i) <= 2;   // el mismo trazo, tramos contiguos: el codo
    for (let gy = 0; gy < RH; gy++) {
      const py = py0 + gy + 0.5, row = Math.floor(gy / CELL) * cols;
      for (let gx = 0; gx < RW; gx++) {
        const px = px0 + gx + 0.5;
        const lista = cells[row + Math.floor(gx / CELL)];
        // Un candidato por trazo —su tramo más cercano— y, si el mismo trazo pasa
        // otra vez por aquí lejos de ese tramo (el pliegue), un segundo. Luego cada
        // candidato se juzga contra TODOS los demás, no solo contra el segundo más
        // cercano: con dos, un tramo lejano del propio trazo tapaba al que cruza y
        // el cruce se pintaba de una manera en un píxel y de otra en el de al lado.
        const ents = [];
        for (let q = 0; q < lista.length; q++) {
          const sg = segs[lista[q]];
          const vx = px - sg.ax, vy = py - sg.ay;
          const u = (vx * sg.ux + vy * sg.uy) / sg.len;
          const perp = abs(vx * sg.uy - vy * sg.ux);
          const uc = u < 0 ? 0 : u > 1 ? 1 : u;
          // LA BANDA SON PIEZAS, y la distancia es la mínima a cualquiera de ellas:
          //   · la FRANJA de cada tramo: el rectángulo de media anchura R entre sus
          //     dos extremos. Fuera de los extremos la distancia salta por encima de
          //     R (R + lo que se pasa), así que la franja acaba a escuadra;
          //   · el INGLETE de cada vértice interior: el cruce de las dos franjas
          //     prolongadas, limado a MITER radios del vértice, y cortado por el
          //     plano del cabo si uno de los dos tramos es el primero o el último.
          // Cada pieza da una distancia con pendiente 1 (es un máximo de distancias
          // a rectas y a planos), que es lo que el reparto del pelo necesita.
          const R = sg.R0 + (sg.R1 - sg.R0) * uc;
          const dxOut = u < 0 ? -u * sg.len : u > 1 ? (u - 1) * sg.len : 0;
          // dentro del tramo es la perpendicular a secas: max(perp, R + 0) daba R
          // en toda la franja —tinta a medias, un gris— en vez de la distancia.
          let d = dxOut > 0 ? max(perp, R + dxOut) : perp, sd = Infinity;
          // sd: la distancia de verdad al rectángulo del CABO, para que el vecino
          // que pase por delante se quede a g de ese borde y no del eje
          if (dxOut > 0 && ((u < 0 && sg.end0) || (u > 1 && sg.end1))) sd = hypot(max(0, perp - R), dxOut);
          if (sg.next) {
            const vec = sg.next, Rv = sg.R1;
            const wx = px - vec.ax, wy = py - vec.ay;
            const perp2 = abs(wx * vec.uy - wy * vec.ux);
            let dj = max(perp, perp2, hypot(wx, wy) - (MITER - 1) * Rv);
            if (sg.end0) { const u0 = (vx * sg.ux + vy * sg.uy) / sg.len; if (u0 < 0) dj = max(dj, Rv - u0 * sg.len); }
            if (vec.end1) { const u2 = (wx * vec.ux + wy * vec.uy) / vec.len; if (u2 > 1) dj = max(dj, Rv + (u2 - 1) * vec.len); }
            if (dj < d) d = dj;
          }
          if (d > reach && sd > reach) continue;
          // El candidato de un trazo es el tramo que lo deja MÁS DENTRO (R − d), no
          // el de eje más cercano: la gubia hace que R cambie a lo largo del trazo,
          // y con el eje más cercano un tramo fino ganaba a uno gordo y la banda
          // se quedaba sin tinta justo donde otro la cruzaba.
          const sc = R - d;
          let e0 = null, e1 = null, i0 = -1, i1 = -1;
          for (let t = 0; t < ents.length; t++) { const e = ents[t]; if (e.k !== sg.k) continue; if (e.far) { e1 = e; i1 = t; } else { e0 = e; i0 = t; } }
          if (!e0) ents.push({ k: sg.k, i: sg.i, d, R, sd, sc, far: false });
          else if (abs(sg.i - e0.i) <= 2) { if (sc > e0.sc) { e0.i = sg.i; e0.d = d; e0.R = R; e0.sc = sc; } if (sd < e0.sd) e0.sd = sd; }
          else if (sc > e0.sc) { ents[i0] = { k: sg.k, i: sg.i, d, R, sd, sc, far: false }; if (e1) { ents[i1] = e0; e0.far = true; } else { e0.far = true; ents.push(e0); } }
          else if (!e1) ents.push({ k: sg.k, i: sg.i, d, R, sd, sc, far: true });
          else if (sc > e1.sc) { e1.i = sg.i; e1.d = d; e1.R = R; e1.sd = sd; e1.sc = sc; }
        }
        if (!ents.length) continue;
        if (DBG && DBG.pts.some(q => q[0] === Math.floor(px) && q[1] === Math.floor(py)))
          DBG.out.push({ x: Math.floor(px), y: Math.floor(py), e: ents.map(e => e.k + ':' + e.i + (e.far ? 'f' : '') + ' d' + e.d.toFixed(1) + ' R' + e.R.toFixed(1) + (e.sd < Infinity ? ' sd' + e.sd.toFixed(1) : '')) });
        // cada candidato, contra todos los demás
        let a = -Infinity, de = -1;
        for (let t = 0; t < ents.length; t++) {
          const e = ents[t];
          let ae = e.R - e.d;                       // su propia banda
          if (ae + 0.5 <= 0) continue;
          for (let r = 0; r < ents.length && ae + 0.5 > 0; r++) {
            if (r === t) continue;
            const f = ents[r];
            // EL PELO SE REPARTE POR PROFUNDIDAD (R − d), no por distancia al eje:
            // la gubia hace que R cambie a lo largo del trazo, y comparando ejes el
            // representante de un trazo saltaba de un tramo a otro entre dos píxeles
            // vecinos (misma profundidad, distinta d) y el pelo se cerraba en el
            // salto. La profundidad es continua por construcción (es un máximo).
            if (f.k !== e.k && cruza.has(e.k < f.k ? e.k * 4096 + f.k : f.k * 4096 + e.k)) {
              // se cruzan: el de arriba (puesto después) va entero; al de abajo lo
              // corta el halo del de arriba
              if (f.k > e.k) ae = min(ae, -f.sc - gpx);
            } else {
              ae = min(ae, (e.sc - f.sc - gpx) / 2);   // el pelo, repartido a medias
              if (f.sd < Infinity) ae = min(ae, f.sd - gpx);   // y a g de su cabo
            }
          }
          if (ae > a) { a = ae; de = e.k; }
        }
        if (DBG && DBG.out.length && DBG.out[DBG.out.length - 1].x === Math.floor(px) && DBG.out[DBG.out.length - 1].y === Math.floor(py)) Object.assign(DBG.out[DBG.out.length - 1], { a: +a.toFixed(2), de });
        a = a + 0.5; if (a <= 0) continue; if (a > 1) a = 1;
        if (etiquetas && a >= 0.98) etiquetas[(py0 + gy) * Wpx + px0 + gx] = de + 1;
        if (!ctx) continue;
        const o = (gy * RW + gx) * 4;
        data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = Math.round(a * 255);
      }
    }
    if (!ctx) return;
    cx2.putImageData(img, 0, 0);
    ctx.drawImage(capa, px0, py0);
  }
  // El campo de una obra ya hecha, desde su `geo` publicada: las etiquetas por
  // píxel. Lo usa `verificacion/pelo.js`; no pinta nada.
  // ── El pintor de HALO: el lienzo nativo, en orden ───────────────────────────
  //
  // El campo de distancia (`pintarCampo`) pinta el pelo exacto, pero su geometría
  // de ingletes y cortes deja esquirlas y dientes en cada unión complicada, y
  // llevábamos tres vueltas peleando con el pintor en vez de con el dibujo. Esto
  // es el mismo principio del halo con el lienzo del navegador: cada trazo, en
  // orden, primero BORRA un halo de su anchura más dos pelos (destination-out,
  // sobre una capa transparente, así vale con cualquier fondo) y luego pinta su
  // banda. Donde pasa por encima deja el pelo exacto; donde dos corren a un canal
  // el blanco mide g; donde se funden, se funden. Sin ingletes que calcular.
  //
  // Y de paso la mano: el eje se SUAVIZA en las esquinas (radio `esquina` × W) y
  // la banda se construye muestra a muestra con la anchura de la gubia, así que el
  // trazo engorda y adelgaza a lo largo y el borde no es una regla. Los cabos van
  // a escuadra.
  const ESQUINA = 0;                       // la punta del inglete, entera: las esquinas son vivas, nunca curvas (el autor)
  // LA MANO. La recta no es recta: cada costado de cada pieza ondula despacio y por
  // su cuenta (dos senos, amplitud MANO_VIB × W, ondas de 2–4 anchuras), y el pelo
  // no es perfecto: en una de cada tres piezas hay un tramo de una anchura donde el
  // halo no corta y las dos tintas se funden. Es lo que delata la mano aunque el
  // dibujo esté bien, y lo que delataba al ordenador cuando el pelo era perfecto.
  const MANO_VIB = 0.03;                   // × W
  const COMBA = 0.14;                      // × W · tope de la comba (vuelta 113): un alabeo LENTO del plano, de 12–22 anchuras de onda
  const FACETA = 0.045;                    // × W · cuánto se desvía cada nudo del filo (cada filo por su cuenta)
  const FACETA_L = [0.8, 2.4];             // × W · distancia entre nudos
  const MANO_ONDA = [2.0, 4.0];            // × W
  // APAGADO por defecto: el pelo fundido rompe a propósito la regla de la familia
  // (el blanco mide g) y pelo.js lo canta, que es lo que tiene que hacer. Se enciende
  // con params.funde (probabilidad por pieza), y entonces la obra no promete la regla.
  const P_FUNDE = 0;                       // piezas con un tramo fundido
  const FUNDE_L = [0.6, 1.4];              // largo del tramo fundido, × W
  function suavizarEje(pts, r) {
    if (pts.length < 3 || r <= 0) return pts.slice();
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], p = pts[i], b = pts[i + 1];
      const la = hypot(p.x - a.x, p.y - a.y), lb = hypot(b.x - p.x, b.y - p.y);
      const ra = min(r, la * 0.45), rb = min(r, lb * 0.45);
      const p0 = { x: p.x + (a.x - p.x) / la * ra, y: p.y + (a.y - p.y) / la * ra };
      const p1 = { x: p.x + (b.x - p.x) / lb * rb, y: p.y + (b.y - p.y) / lb * rb };
      // bezier cuadrático p0 → p → p1, en 6 pasos
      for (let t = 0; t <= 1.0001; t += 1 / 6) {
        const u = 1 - t;
        out.push({ x: u * u * p0.x + 2 * u * t * p.x + t * t * p1.x, y: u * u * p0.y + 2 * u * t * p.y + t * t * p1.y });
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  function bandaHalo(pts, Wt, gub, paso, mas, mano, esq, masCabo, caras) {
    // la banda como piezas que no se cruzan: RECTÁNGULOS por muestra a lo largo de
    // cada tramo (con la normal del tramo, así la gubia varía la anchura) y una CUÑA
    // en cada vértice por el lado exterior —vértice, esquina del tramo que llega, el
    // inglete (tope MITER; más allá, bisel) y esquina del tramo que sale—. Es la
    // construcción del campo, hecha con polígonos. Desplazar un eje por su normal
    // redondeaba toda esquina con radio de media anchura (gusanos) y un solo
    // polígono se cruzaba a sí mismo por dentro (triángulos vacíos).
    const n = pts.length; if (n < 2) return null;
    let tot = 0; const Ls = [];
    for (let i = 0; i + 1 < n; i++) { const L = hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y); Ls.push(L); tot += L; }
    if (tot < 1e-9) return null;
    const out = []; let acc = 0;
    const normal = i => { const L = Ls[i] || 1e-9; return { x: -(pts[i + 1].y - pts[i].y) / L, y: (pts[i + 1].x - pts[i].x) / L }; };
    // `mano`: { vib, o1, o2, f1..f4, funde: [s0, s1] o null } — la ondulación de cada
    // costado y el tramo (en longitud de arco) donde el halo no corta
    // el halo lleva además el tope de la ondulación: el vecino ondula por su cuenta y
    // sin esto se metía en el pelo (pelo.js: 8 de 75 por debajo de g)
    const masV = mas > 0 && mano && mano.p ? mas + mano.p.amp * 2 : mas;   // el campo es compartido; el temblor propio, no: su tope va al halo
    const masEn = s => (mas > 0 && mano && mano.funde && s >= mano.funde[0] && s <= mano.funde[1]) ? 0 : masV;
    // VARIABLE, no uniforme (el autor: «a veces es recta, otras veces no»): la
    // amplitud de cada pieza sale de un cuadrado —muchas casi rectas, pocas más
    // movidas— y a lo largo del trazo una envolvente lenta la hace ir y venir
    // UN CAMPO, NO UNA FASE POR COSTADO (el autor: «el margen en paralelo es
    // constante»): la ondulación es una función del PUNTO del lienzo, la misma para
    // todos los bordes de la obra. Dos bordes enfrentados a un pelo reciben casi el
    // mismo desplazamiento, así que el canal entre ellos no cambia; y el halo, que
    // usa el mismo campo, corta un pelo constante. La amplitud la modula un segundo
    // campo lento (hay zonas rectas y zonas movidas, no todo igual).
    const campo = (x, y) => { if (!mano) return 0; const m = mano;
      const env = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(x * m.ke1 + y * m.ke2 + m.fe));
      return env * m.vib * (Math.sin(x * m.k1 + y * m.k2 + m.f1) + 0.6 * Math.sin(x * m.k3 - y * m.k4 + m.f2)); };
    // y encima, el signo manual (el autor): una vibración pequeña e independiente por
    // costado, que no comparte nadie. La INTENCIÓN del margen es compartida (el campo);
    // la mano tiembla un poco por su cuenta.
    // EL FILO, EN FACETAS (vuelta 59; el autor: «tiene curvas, pero no son curvas: son como
    // pequeños segmentos de recta, y no son paralelos dentro del trazo; la parte derecha e
    // izquierda no son exactamente paralelas»). El temblor propio de cada filo era un seno de
    // 0,004 W: curvo y tan pequeño que los dos filos iban paralelos. Ahora cada filo lleva
    // su propia poligonal: nudos cada 0,8–2,4 anchuras, cada uno con su desviación, y RECTA
    // entre nudo y nudo. Los nudos de un filo no coinciden con los del otro, así que la
    // anchura del trazo respira. El pelo no cambia: el halo se corta con el mismo filo.
    const propio = (s, lado) => { if (!mano || !mano.p) return 0; const K = lado > 0 ? mano.p.ka : mano.p.kb; if (!K) return mano.p.amp * Math.sin(s / mano.p.o + (lado > 0 ? mano.p.fa : mano.p.fb));
      let i = 0; while (i + 2 < K.length && K[i + 1][0] <= s) i++; const a = K[i], b = K[i + 1], t = clamp((s - a[0]) / ((b[0] - a[0]) || 1e-9), 0, 1); return a[1] + (b[1] - a[1]) * t; };
    // y el factor de borde del eje (1 dentro, 0 en el contorno): la vibración se apaga ahí
    const fb = (i, t) => { const a = pts[i].borde, b = pts[i + 1].borde; if (a == null && b == null) return 1; return (a == null ? 1 : a) * (1 - t) + (b == null ? 1 : b) * t; };
    const hEn = f => gub && gub.perfil ? anchoEn(f, Wt, gub) / 2 : (Wt + (anchoEn(f, Wt, gub) - Wt) * 0.5) / 2;   // (el perfil entero: es geometría, no temblor)
    for (let i = 0; i + 1 < n; i++) {
      const L = Ls[i]; if (L < 1e-9) continue;
      const a = pts[i], b = pts[i + 1], nn = normal(i);
      const m = max(1, Math.ceil(L / paso));
      // UN polígono por tramo: el costado izquierdo de ida y el derecho de vuelta,
      // con la anchura de la gubia en cada muestra. En un tramo recto no se cruza.
      // Se alarga 0,6 px por los dos cabos interiores para que la junta con el
      // vecino no deje costura de antialias (trapecios sueltos dejaban dientes).
      // y en los cabos, el halo se alarga `mas`: un cabo apoyado contra un cuerpo
      // también deja su pelo (sin esto, pelo.js cantaba el cabo pegado al cuerpo)
      // el halo del cabo: `masCabo` (por defecto, el pelo entero). En el paseo el cabo
      // ya queda a un pelo del cuerpo por construcción, y un halo largo por delante,
      // con el eje algo inclinado, entraba en CUÑA en el cuerpo de enfrente: mordiscos.
      const mc = masCabo != null ? masCabo : mas;
      const ux = (b.x - a.x) / L, uy = (b.y - a.y) / L, e0 = i === 0 ? mc : 0.6, e1 = i + 2 >= n ? mc : 0.6;
      const izq = [], der = [];
      for (let k = 0; k <= m; k++) {
        const t = k / m, sArc = acc + L * t, h = hEn(sArc / tot), ext = k === 0 ? -e0 : k === m ? e1 : 0, ms = masEn(sArc);
        const px = a.x + (b.x - a.x) * t + ux * ext, py = a.y + (b.y - a.y) * t + uy * ext;
        // el desplazamiento del campo se aplica POR LA NORMAL en el punto del borde
        const fbt = fb(i, t);
        const hI = h + ms + (campo(px + nn.x * h, py + nn.y * h) + propio(sArc, 1)) * fbt, hD = h + ms + (-campo(px - nn.x * h, py - nn.y * h) + propio(sArc, -1)) * fbt;
        // LA BOCA DEL CABO (el autor): casi rectangular, con un ángulo ligero, nunca en
        // inglete. Se corta PARALELA al cuerpo que tiene delante: `caras` trae la
        // dirección de esa cara en cada cabo y la sección del cabo va por ella.
        const cara = (i === 0 && k === 0 && caras && caras[0]) ? caras[0] : (i + 2 >= n && k === m && caras && caras[1]) ? caras[1] : null;
        if (cara) { const dot = cara.x * nn.x + cara.y * nn.y, f = dot >= 0 ? cara : { x: -cara.x, y: -cara.y }, esc = 1 / max(0.6, abs(dot));
          izq.push({ x: px + f.x * hI * esc, y: py + f.y * hI * esc }); der.push({ x: px - f.x * hD * esc, y: py - f.y * hD * esc }); }
        else { izq.push({ x: px + nn.x * hI, y: py + nn.y * hI }); der.push({ x: px - nn.x * hD, y: py - nn.y * hD }); }
      }
      out.push(izq.concat(der.reverse()));
      if (i + 2 < n && Ls[i + 1] > 1e-9) {
        // la cuña del vértice b, por el lado exterior del giro
        const n2 = normal(i + 1), h0 = hEn((acc + L) / tot), hm = h0 + masEn(acc + L);
        const cruz = (b.x - a.x) * (pts[i + 2].y - b.y) - (b.y - a.y) * (pts[i + 2].x - b.x);
        const sg = cruz > 0 ? -1 : 1;   // exterior: el lado contrario al giro
        // LA CUÑA LLEVA LA MANO DEL FILO. Los filos de cada tramo se desplazan con el
        // campo y el temblor; la cuña se pintaba con la anchura nominal y en el vértice
        // el filo hacía un ESCALÓN del tamaño de la mano —en la travesía, medio pelo:
        // pelo.js a doble resolución, 0,62 g, siempre en una esquina—. Toma el mismo
        // desplazamiento que el filo de su lado en el vértice.
        const fbv = fb(i, 1), h = hm + (sg > 0 ? (campo(b.x + nn.x * h0, b.y + nn.y * h0) + propio(acc + L, 1)) : (-campo(b.x - nn.x * h0, b.y - nn.y * h0) + propio(acc + L, -1))) * fbv;
        // ...y por el otro lado, el del tramo que SALE: su mano en el vértice es otra
        // (el campo se evalúa en b + n2·h0, no en b + nn·h0, y con ondas de 2–4 W media
        // anchura de distancia ya cambia), así que la cuña empalmaba con el tramo
        // siguiente en un escalón recto —visto a doble resolución, 0,8 g—. La punta es
        // el corte de los dos filos desplazados, cada uno con su mano.
        const h2 = hm + (sg > 0 ? (campo(b.x + n2.x * h0, b.y + n2.y * h0) + propio(acc + L, 1)) : (-campo(b.x - n2.x * h0, b.y - n2.y * h0) + propio(acc + L, -1))) * fb(i + 1, 0);
        const e1 = { x: b.x + nn.x * h * sg, y: b.y + nn.y * h * sg }, e2 = { x: b.x + n2.x * h2 * sg, y: b.y + n2.y * h2 * sg };
        const bx = (nn.x + n2.x) * sg, by = (nn.y + n2.y) * sg, bm = hypot(bx, by);
        if (bm > 1e-6) {
          const cosH = (bx * nn.x * sg + by * nn.y * sg) / bm, esc = 1 / max(1e-6, cosH);
          if (esc <= MITER) {
            // los dos filos: por e1 con el rumbo del tramo que llega, por e2 con el del que sale
            const u1x = -nn.y, u1y = nn.x, u2x = -n2.y, u2y = n2.x, den = u1x * u2y - u1y * u2x;
            let mx, my; if (abs(den) > 1e-6) { const t = ((e2.x - e1.x) * u2y - (e2.y - e1.y) * u2x) / den; mx = e1.x + u1x * t; my = e1.y + u1y * t; }
            else { mx = (e1.x + e2.x) / 2; my = (e1.y + e2.y) / 2; }
            // (dos filos casi paralelos se cortan lejos: si la punta se va a más de lo que
            // daría el inglete nominal más media anchura, vale el inglete nominal —salía
            // una púa suelta en un recinto vertical—)
            { const hx = (h + h2) / 2 * esc; if (hypot(mx - b.x, my - b.y) > hx + (h + h2) / 4) { mx = b.x + bx / bm * hx; my = b.y + by / bm * hx; } }
            // la punta achatada: dos puntos a `esq` de camino hacia el inglete
            if (esq > 0) out.push([b, e1, { x: e1.x + (mx - e1.x) * (1 - esq), y: e1.y + (my - e1.y) * (1 - esq) }, { x: e2.x + (mx - e2.x) * (1 - esq), y: e2.y + (my - e2.y) * (1 - esq) }, e2]);
            else out.push([b, e1, { x: mx, y: my }, e2]);
          }
          else out.push([b, e1, e2]);   // bisel
        }
      }
      acc += L;
    }
    // EL HALO LLEVA UN DISCO EN CADA VÉRTICE. En una horquilla (giro de casi 180°)
    // la banda hace punta y el halo, que solo ensancha a los lados, no la cubre por
    // delante: un cuerpo que pase por ahí la toca (pelo.js lo cantó, 20 de 30). El
    // disco de radio h + g alrededor de cada vértice INTERIOR lo cierra. En los
    // cabos no: ahí el halo ya se alarga `mas` a escuadra, y un disco dejaba un
    // mordisco redondo en el cuerpo donde el cabo se apoya, que en los originales
    // es un corte recto.
    if (mas > 0) {
      let acc2 = 0;
      for (let i = 0; i < n - 1; i++) {
        acc2 += Ls[i];
        if (i + 1 >= n - 1) break;
        // (el disco se centra donde la mano ha llevado la banda en ese vértice: el eje
        // desplazado por el campo, no el nominal; si no, por un lado se queda corto)
        const v = pts[i + 1], nv = normal(i), hv = hEn(acc2 / tot), cv = campo(v.x, v.y) * fb(i, 1);
        const h = hv + masEn(acc2) + abs(propio(acc2, 1)) + abs(propio(acc2, -1)), q = [];
        for (let k = 0; k < 16; k++) q.push({ x: v.x + nv.x * cv + Math.cos(k * Math.PI / 8) * h, y: v.y + nv.y * cv + Math.sin(k * Math.PI / 8) * h });
        out.push(q);
      }
    }
    // todas con la misma orientación: nonzero suma, no resta
    for (let q of out) { let area = 0; for (let k = 0; k < q.length; k++) { const a2 = q[k], b2 = q[(k + 1) % q.length]; area += a2.x * b2.y - b2.x * a2.y; } if (area < 0) q.reverse(); }
    return out;
  }
  function pintarHalo(ctx, trazos, Wf, gf, S, ox, tinta, Wpx, Hpx, esquina, etiquetas, manoSeed, manoAmp, pFunde, combaAmp, combaSeed) {
    const capa = document.createElement('canvas'); capa.width = Wpx; capa.height = Hpx;
    const c = capa.getContext('2d');
    // LA COMBA (vuelta 113; el autor: «ojo a la orientación y curvaturas»). En las referencias el canto de una banda no
    // solo tiembla: se COMBA, entero, a lo largo de cinco u ocho anchuras, y con él el trazo. Es un alabeo del PLANO —un
    // campo vectorial lento, el mismo para toda la obra— que se aplica a lo ya construido: a cada punto de cada polígono,
    // banda y halo por igual. Así se mueven juntos el canto, el cabo, la esquina y el pelo; lo único que cambia entre dos
    // tintas vecinas es el gradiente del campo (≤ 7 %), no su amplitud. (El primer intento, sumarla al desplazamiento de
    // cada canto, rompía los encuentros en T —el costado se movía y el cabo no—: 98 solapes de 2050.)
    // La amplitud es un dado de la obra (muchas casi a regla, pocas muy combadas); su Rng es aparte: no mueve la mano.
    let cb = null;
    if (manoSeed != null && (combaAmp != null ? combaAmp : 1) > 0) { const Wp = Wf * S, rc = new E.Rng(((combaSeed != null ? combaSeed : manoSeed) ^ 0xC0B4) >>> 0)   /* (`combaSeed`: quien pinta trazo a trazo con otra mano —solape.js— pasa aquí la semilla de la OBRA, para que la comba sea la misma) */, kc = () => 6.2832 / (rc.range(12, 22) * Wp) * (rc.bool(0.5) ? 1 : -1), u = rc.range(0, 1), a0 = (combaAmp != null ? combaAmp : 1) * COMBA * Wp * (0.15 + 0.85 * u * u);
      cb = { ax: a0 * rc.range(0.6, 1), ay: a0 * rc.range(0.6, 1), k1: kc(), k2: kc(), k3: kc(), k4: kc(), f1: rc.range(0, 6.2832), f2: rc.range(0, 6.2832) }; }
    // (el alabeo encoge el pelo lo que valga su gradiente: el halo lo compensa — pelo.js: 1 de 780 a 0,985 g sin esto)
    const cbSl = cb ? Math.max(cb.ax, cb.ay) * Math.max(Math.abs(cb.k1), Math.abs(cb.k2), Math.abs(cb.k3), Math.abs(cb.k4)) * 1.5 : 0;
    const wx = (x, y) => cb ? x + cb.ax * Math.sin(x * cb.k1 + y * cb.k2 + cb.f1) : x, wy = (x, y) => cb ? y + cb.ay * Math.sin(x * cb.k3 + y * cb.k4 + cb.f2) : y;
    const poly = (quads) => { c.beginPath(); for (const q of quads) { c.moveTo(wx(q[0].x, q[0].y), wy(q[0].x, q[0].y)); for (let i = 1; i < q.length; i++) c.lineTo(wx(q[i].x, q[i].y), wy(q[i].x, q[i].y)); c.closePath(); } c.fill(); };
    const esq = esquina != null ? esquina : ESQUINA, paso = Wf * S / 6, gpx = gf * S;
    // la mano sale de su propio Rng, sembrado aparte: la composición no cambia con ella
    const rm = manoSeed != null ? new E.Rng(manoSeed >>> 0) : null;
    const amp = (manoAmp != null ? manoAmp : 1) * MANO_VIB;
    // el campo de la obra, sembrado una vez: ondas de 2–4 anchuras, envolvente de 6–12
    let manoObra = null;
    if (rm && amp > 0) { const Wp = Wf * S, k = () => 6.2832 / (rm.range(MANO_ONDA[0], MANO_ONDA[1]) * Wp), ke = () => 6.2832 / (rm.range(6, 12) * Wp);
      manoObra = { vib: amp * Wp, k1: k(), k2: k(), k3: k(), k4: k(), ke1: ke(), ke2: ke(), f1: rm.range(0, 6.2832), f2: rm.range(0, 6.2832), fe: rm.range(0, 6.2832) }; }
    trazos.forEach((tr, k) => {
      const Wt = (tr.W || Wf) * S;
      // LA PIEZA ES UN ÁRBOL: el tronco (`pts`) y sus ramas (`ramas`, polilíneas que
      // nacen de su costado, en perpendicular). Una sola tinta: el halo se borra para
      // todas y la banda se pinta para todas, así entre tronco y rama no hay pelo.
      // Es lo que el autor vio en la referencia 2: una de cada cuatro piezas se abre.
      const ejes = [tr.pts].concat(tr.ramas || []).map(pl => pl.map(p => ({ x: ox + p.x * S, y: p.y * S, borde: p.borde })));
      const halos = [], bandas = [];
      ejes.forEach((eje, ri) => {
        let mano = null;
        if (manoObra && !tr.recta) { mano = Object.assign({ funde: null, p: { amp: manoObra.vib * 0.12, o: rm.range(1.2, 2.5) * Wt / 6.2832, fa: rm.range(0, 6.2832), fb: rm.range(0, 6.2832) } }, manoObra);
          const Lt = largoDe(eje), fl = rm.range(FUNDE_L[0], FUNDE_L[1]) * Wt, pf = rm.bool(pFunde != null ? pFunde : P_FUNDE);
          { const fam = FACETA * Wt * (manoAmp != null ? manoAmp : 1), nudos = () => { const K = [[-Wt, rm.range(-1, 1) * fam]]; let sv = -Wt; while (sv < Lt + Wt) { sv += rm.range(FACETA_L[0], FACETA_L[1]) * Wt; K.push([sv, rm.range(-1, 1) * fam]); } return K; }; mano.p.ka = nudos(); mano.p.kb = nudos(); }
          if (ri === 0 && pf && Lt > fl + Wt) { const s0 = rm.range(Wt * 0.3, Lt - fl - Wt * 0.3); mano.funde = [s0, s0 + fl]; } }
        const caras = ri === 0 && tr.caras ? tr.caras : null;
        // (el halo corta el canal MÁS 0,35 px: es holgura de trama —el antialias y la
        // cuña con mano pueden asomar décimas de píxel— para que «el pelo nunca mide
        // menos de g» se cumpla también sobre el píxel y no solo sobre el polígono)
        const h = bandaHalo(eje, Wt, tr.gubia, paso, gpx * (1 + cbSl) + 0.35, mano, 0, tr.caboHalo != null ? tr.caboHalo * gpx * (1 + cbSl) + 0.35 : null, caras), b = bandaHalo(eje, Wt, tr.gubia, paso, 0, mano, esq, 0, caras);
        if (h && b) { halos.push(...h); bandas.push(...b); }
      });
      if (!halos.length) return;
      const halo = halos, banda = bandas;
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; poly(halo);
      c.globalCompositeOperation = 'source-over';
      // con etiquetas: cada trazo con su color, en MÚLTIPLOS DE CUATRO: con alfa
      // premultiplicada el antialias desplaza el valor en uno o dos, y una etiqueta
      // contigua se leía como otro trazo pegado (pelo.js cantaba 70 de 75)
      const lab = (k + 1) * 4;
      c.fillStyle = etiquetas ? `rgb(${lab & 255},${(lab >> 8) & 255},0)` : tinta; poly(banda);
    });
    if (etiquetas) {
      const d = c.getImageData(0, 0, Wpx, Hpx).data;
      for (let i = 0; i < Wpx * Hpx; i++) etiquetas[i] = d[i * 4 + 3] > 200 ? Math.round((d[i * 4] + (d[i * 4 + 1] << 8)) / 4) : 0;
      return;
    }
    ctx.drawImage(capa, 0, 0);
  }

  function etiquetas(geo, Wpx, Hpx) {
    if (geo.pintor === 'halo') {
      const trazos = geo.cintas.map((pts, k) => ({ pts, gubia: geo.gubia ? geo.gubia[k] : null, W: geo.anchos ? geo.anchos[k] || undefined : undefined, ramas: geo.ramas ? geo.ramas[k] : null, recta: geo.rectas ? geo.rectas[k] : false, caboHalo: geo.caboHalo ? geo.caboHalo[k] : null, caras: geo.caras ? geo.caras[k] : null }));
      const et = new Int32Array(Wpx * Hpx);
      pintarHalo(null, trazos, geo.W, geo.g, geo.S, geo.ox, '#000', Wpx, Hpx, geo.esquina, et, geo.manoSeed, geo.manoAmp, geo.funde, geo.combaAmp);
      return et;
    }
    const trazos = geo.cintas.map((pts, k) => ({ pts, gubia: geo.gubia ? geo.gubia[k] : null, W: geo.anchos ? geo.anchos[k] || undefined : undefined }));
    const cruza = new Set();
    if (geo.debajo) geo.debajo.forEach((lst, k) => lst.forEach(j => cruza.add(j * 4096 + k)));
    const et = new Int32Array(Wpx * Hpx);
    pintarCampo(null, trazos, geo.W, geo.g, geo.relleno || 1, geo.S, geo.ox, '#000000', Wpx, Hpx, cruza, et);
    return et;
  }

  function holguras(ctx) {
    const h0 = ctx.W / 2, techo = ctx.W * RELLENO_MAX;
    const techoLado = h0 * (ctx.relleno || 1);
    for (let k = 0; k < ctx.trazos.length; k++) {
      const tr = ctx.trazos[k], out = [], izq = [], der = [];
      for (let i = 0; i < tr.pts.length; i++) {
        const p = tr.pts[i];
        // la normal "izquierda" del vértice, la misma que usa `banda`
        const a = tr.pts[max(0, i - 1)], b = tr.pts[min(tr.pts.length - 1, i + 1)];
        const tx = b.x - a.x, ty = b.y - a.y, tm = hypot(tx, ty) || 1e-9;
        const nx = -ty / tm, ny = tx / tm;
        let d = Infinity, dI = Infinity, dD = Infinity;
        for (let j = 0; j < ctx.trazos.length; j++) {
          const o = ctx.trazos[j];
          for (let m = 0; m < o.segs.length; m++) {
            // los tramos vecinos del propio trazo no cuentan: son el codo
            if (j === k && m >= i - 2 && m <= i + 1) continue;
            const q = o.segs[m];
            const t2 = pointSegDist(p.x, p.y, q[0], q[1], q[2], q[3]);
            if (t2 < d) d = t2;
            // de qué lado cae ese tramo: por su punto medio
            const lado = ((q[0] + q[2]) / 2 - p.x) * nx + ((q[1] + q[3]) / 2 - p.y) * ny;
            if (lado >= 0) { if (t2 < dI) dI = t2; } else { if (t2 < dD) dD = t2; }
          }
        }
        out.push(clamp(d - h0 - ctx.g, h0, techo));
        // el relleno de cada lado: hasta el medio del hueco menos el pelo, y
        // nunca por debajo de la banda base ni por encima del techo de la obra
        izq.push(clamp((dI - ctx.g) / 2, h0, techoLado));
        der.push(clamp((dD - ctx.g) / 2, h0, techoLado));
      }
      tr.relleno = out;
      // EN CUÑA, no a escalones. El sitio de cada vértice sale de un vecino distinto
      // y la anchura saltaba de golpe donde cambia el vecino: dientes de sierra en el
      // costado. La tinta no puede ensancharse más deprisa de lo que avanza —una
      // pendiente de 1 : 1,15—, en los dos sentidos, así el relleno nace y muere en
      // punta, que es como muere el canal en la referencia (regla 8 del análisis).
      const PEND = 1 / 1.15;
      const cuna = v => {
        for (let i = 1; i < v.length; i++) {
          const L = hypot(tr.pts[i].x - tr.pts[i - 1].x, tr.pts[i].y - tr.pts[i - 1].y);
          if (v[i] > v[i - 1] + L * PEND) v[i] = v[i - 1] + L * PEND;
        }
        for (let i = v.length - 2; i >= 0; i--) {
          const L = hypot(tr.pts[i + 1].x - tr.pts[i].x, tr.pts[i + 1].y - tr.pts[i].y);
          if (v[i] > v[i + 1] + L * PEND) v[i] = v[i + 1] + L * PEND;
        }
        return v;
      };
      tr.lados = techoLado > h0 * 1.001 ? { izq: cuna(izq), der: cuna(der) } : null;
    }
  }

  // `anchos` (opcional) son las SEMIANCHURAS por vértice, en unidades de campo.
  // Sólo las usa la réplica: el original no tiene una anchura sola, y reconstruirlo
  // con la modal suelda las bandas que van a un pelo.
  function banda(ctx, pts, W, gub, relleno, anchos, mas, lados) {
    // `mas` ensancha la banda: es el CORTE del halo, la misma banda un canal mas
    // gorda y un canal mas larga. Va por los dos sitios porque el cabo también es
    // un filo — si sólo se ensancharan los costados, el remate se soldaría a lo que
    // tuviera delante, que es la lección que TRZS ya tenía escrita.
    mas = mas || 0;
    const n = pts.length;
    if (n < 2) return;
    // LA ANCHURA SE MIDE ANTES DE ALARGAR. La gubia es funcion de la fraccion de arco
    // recorrida, asi que si se alarga el cabo primero, la fraccion se desplaza y el
    // perfil del CORTE deja de caer donde cae el de la TINTA. Con la gubia al maximo
    // eso son 0,015 anchuras de descuadre, que con canales de 0,12 son la cuarta parte
    // del canal — medido, dejaba pares de trazos a 0,29 g, y salia en las vibradas
    // porque son las que mas arco tienen. El corte tiene que ser LA MISMA forma.
    let hBase = null;
    if (mas > 0 && !anchos) {
      let t0 = 0; const Ls = [];
      for (let i = 0; i < n - 1; i++) {
        const dx = pts[i + 1].x - pts[i].x, dy = pts[i + 1].y - pts[i].y;
        const m = hypot(dx, dy) || 1e-9; Ls.push(m); t0 += m;
      }
      hBase = []; let acc = 0;
      for (let i = 0; i < n; i++) { hBase.push(anchoEn(t0 > 0 ? acc / t0 : 0, W, gub) / 2); if (i < n - 1) acc += Ls[i]; }
    }
    if (mas > 0) {
      const alarga = (a, b) => {
        const dx = a.x - b.x, dy = a.y - b.y, m = hypot(dx, dy) || 1e-9;
        return { x: a.x + dx / m * mas, y: a.y + dy / m * mas };
      };
      pts = [alarga(pts[0], pts[1])].concat(pts.slice(1, n - 1), [alarga(pts[n - 1], pts[n - 2])]);
    }
    const nx = [], ny = [], L = [];
    let tot = 0;
    for (let i = 0; i < n - 1; i++) {
      const dx = pts[i + 1].x - pts[i].x, dy = pts[i + 1].y - pts[i].y;
      const m = hypot(dx, dy) || 1e-9;
      nx.push(-dy / m); ny.push(dx / m); L.push(m); tot += m;
    }
    // media anchura en cada vértice, por longitud de arco recorrida
    const h = [];
    if (anchos && anchos.length === n) { for (const a2 of anchos) h.push(a2 + mas); }
    else if (hBase) { for (const a2 of hBase) h.push(a2 + mas); }
    else { let acc = 0;
      for (let i = 0; i < n; i++) { h.push(anchoEn(tot > 0 ? acc / tot : 0, W, gub) / 2 + mas); if (i < n - 1) acc += L[i]; } }
    // el relleno hasta el margen va por LADOS: cada costado crece lo que su lado
    // tiene de sitio. Con `mas` (el corte) crece lo mismo que la tinta: el corte es
    // el offset de la tinta ya rellena, no de la base.
    const hI = h.slice(), hD = h.slice();
    if (lados && lados.izq.length === n) {
      for (let i = 0; i < n; i++) { hI[i] = max(h[i], lados.izq[i] + mas); hD[i] = max(h[i], lados.der[i] + mas); }
    }
    const izq = [], der = [];
    for (let i = 0; i < n - 1; i++) {
      izq.push({ x: pts[i].x + nx[i] * hI[i],         y: pts[i].y + ny[i] * hI[i] });
      izq.push({ x: pts[i + 1].x + nx[i] * hI[i + 1], y: pts[i + 1].y + ny[i] * hI[i + 1] });
      der.push({ x: pts[i].x - nx[i] * hD[i],         y: pts[i].y - ny[i] * hD[i] });
      der.push({ x: pts[i + 1].x - nx[i] * hD[i + 1], y: pts[i + 1].y - ny[i] * hD[i + 1] });
      // EL RELLENO DE LA ESQUINA, en el vértice i+1 y sólo por FUERA del giro: se
      // mete el punto del inglete si cabe en la holgura que se calculó. Si no cabe,
      // no se mete y queda el bisel — que es el caso de siempre, junto al canal.
      //
      // El corte del halo YA NO PASA POR AQUI: se dibuja como el offset de la tinta
      // (ver `corte`), asi que esta esquina es solo la de la TINTA y `mas` vale cero.
      if (i < n - 2 && relleno) {
        const sx = nx[i] + nx[i + 1], sy = ny[i] + ny[i + 1], mm = hypot(sx, sy);
        if (mm > 1e-6) {
          const mx = sx / mm, my = sy / mm;
          const cos = max(mx * nx[i] + my * ny[i], 1e-3);
          const hIn = h[i + 1] - mas;
          const lim = relleno[i + 1] || hIn;
          // el inglete sale por el lado CONVEXO; el otro lado es el interior del
          // codo y ahí no hay nada que rellenar
          const cruz = nx[i] * ny[i + 1] - ny[i] * nx[i + 1];
          if (hIn / cos <= lim + 1e-9 && hIn / cos > hIn * 1.02) {
            const r = h[i + 1] / cos;
            if (cruz < 0) izq.push({ x: pts[i + 1].x + mx * r, y: pts[i + 1].y + my * r });
            else          der.push({ x: pts[i + 1].x - mx * r, y: pts[i + 1].y - my * r });
          }
        }
      }
    }
    ctx.moveTo(izq[0].x, izq[0].y);
    for (let i = 1; i < izq.length; i++) ctx.lineTo(izq[i].x, izq[i].y);
    for (let i = der.length - 1; i >= 0; i--) ctx.lineTo(der[i].x, der[i].y);
    ctx.closePath();
  }

  // EL CORTE ES EL OFFSET DE LA TINTA, y el canvas lo dibuja exacto sin aritmética.
  //
  // Rellenar la banda y además TRAZARLA con `lineWidth = 2·mas` y las uniones redondas
  // da exactamente {p : dist(p, banda) ≤ mas} — la suma de Minkowski con un disco, que
  // es la definición misma de «a menos de un canal». El cabo entra solo, por el remate
  // redondo, así que tampoco hace falta alargar el eje.
  //
  // Antes el corte se dibujaba como «la misma banda un canal más gorda», y eso NO es lo
  // mismo: en una esquina convexa el bisel sustituye el arco por su cuerda, y entre la
  // cuerda y el arco queda una cuña SIN CORTAR por donde se cuela la tinta del vecino a
  // menos de g. Es la cuarta puerta por la que entra el inglete en esta casa, y con esta
  // construcción se cierra sin un solo umbral: la punta del inglete ya no es un punto
  // que haya que desplazar a mano, es parte del contorno que se traza.
  function corte(ctx, pts, W, gub, relleno, anchos, mas, lados) {
    ctx.beginPath();
    banda(ctx, pts, W, gub, relleno, anchos, 0, lados);
    ctx.fill();
    if (mas > 0) {
      ctx.save();
      ctx.lineWidth = 2 * mas; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }
  }

  // Desplazar un trazo en paralelo: cada vértice por su bisectriz, así el canal
  // sale CONSTANTE de verdad. Es lo que hace la relación `paralelo`; con dos
  // trazos generados aparte, la distancia varía y el canal deja de ser una medida.
  function desplazar(pts, sep, lado) {
    const n = pts.length, out = [];
    const nx = [], ny = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = pts[i + 1].x - pts[i].x, dy = pts[i + 1].y - pts[i].y;
      const m = hypot(dx, dy) || 1e-9;
      nx.push(-dy / m * lado); ny.push(dx / m * lado);
    }
    for (let i = 0; i < n; i++) {
      let mx, my, esc = 1;
      if (i === 0) { mx = nx[0]; my = ny[0]; }
      else if (i === n - 1) { mx = nx[n - 2]; my = ny[n - 2]; }
      else {
        const sx = nx[i - 1] + nx[i], sy = ny[i - 1] + ny[i], m = hypot(sx, sy);
        if (m < 1e-6) { mx = nx[i]; my = ny[i]; }
        else { mx = sx / m; my = sy / m; esc = min(3.2, 1 / max(mx * nx[i] + my * ny[i], 1e-3)); }
      }
      out.push({ x: pts[i].x + mx * sep * esc, y: pts[i].y + my * sep * esc });
    }
    return out;
  }
  // Un trozo del trazo, de `a` a `b` en fracción de su longitud.
  function trozo(pts, a, b) {
    const L = largoDe(pts), s0 = L * min(a, b), s1 = L * max(a, b);
    const out = []; let acc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const seg = hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      const t0 = acc, t1 = acc + seg;
      const en = t => ({ x: pts[i].x + (pts[i + 1].x - pts[i].x) * ((t - t0) / (seg || 1)),
                         y: pts[i].y + (pts[i + 1].y - pts[i].y) * ((t - t0) / (seg || 1)) });
      if (t1 >= s0 && t0 <= s1) {
        if (!out.length) out.push(en(max(s0, t0)));
        out.push(en(min(s1, t1)));
      }
      acc = t1;
    }
    return out.length >= 2 ? out : pts.slice(0, 2);
  }
  function dirEn(pts, i) {
    const a = pts[clamp(i, 0, pts.length - 2)], b = pts[clamp(i + 1, 1, pts.length - 1)];
    return Math.atan2(b.y - a.y, b.x - a.x) / RAD;
  }
  function puntoEn(pts, f) {
    const L = largoDe(pts) * clamp(f, 0, 1);
    let acc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const seg = hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      if (acc + seg >= L) {
        const t = seg < 1e-12 ? 0 : (L - acc) / seg;
        return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * t,
                 y: pts[i].y + (pts[i + 1].y - pts[i].y) * t, dir: dirEn(pts, i) };
      }
      acc += seg;
    }
    const n = pts.length;
    return { x: pts[n - 1].x, y: pts[n - 1].y, dir: dirEn(pts, n - 2) };
  }

  // EL PUENTE: el tramo libre que lleva de una sección acompañada a la siguiente.
  // Sale por donde venía y entra por donde toca, con un codo en medio — no es un
  // segmento recto, que se leería como una grapa.
  function puente(rng, a, dirA, b, dirB, vib, D) {
    const d = hypot(b.x - a.x, b.y - a.y);
    if (d < 1e-9) return [a];
    const s = d * rng.range(0.24, 0.44);
    const p1 = { x: a.x + Math.cos(dirA * RAD) * s, y: a.y + Math.sin(dirA * RAD) * s };
    const p2 = { x: b.x - Math.cos(dirB * RAD) * s, y: b.y - Math.sin(dirB * RAD) * s };
    // se recorre el codo con `trazar` por tramos, para que herede temblor y deriva
    const out = [a];
    const tramo = (de, a2) => {
      const L = hypot(a2.x - de.x, a2.y - de.y);
      if (L < 1e-9) return;
      const dir = Math.atan2(a2.y - de.y, a2.x - de.x) / RAD;
      const q = trazar(rng, de.x, de.y, dir, L, 0, vib, D);
      // el temblor desvía el final: se reengancha al punto pedido
      q[q.length - 1] = a2;
      for (let i = 1; i < q.length; i++) out.push(q[i]);
    };
    tramo(a, p1); tramo(p1, p2); tramo(p2, b);
    return out;
  }

  // Cuántas vueltas da un corte de este largo. El ritmo es del material.
  function quiebrosPara(rng, largo, W, recto) {
    // cuanto más recto, más larga la vuelta: es el eje `recto` de la obra
    const paso = W * rng.range(PASO[0], PASO[1]) * (recto == null ? 1 : 0.55 + 1.6 * recto);
    return clamp(Math.round(largo / paso), QUIEBROS[0], QUIEBROS[1]);
  }

  // ── Colocar un trazo cumpliendo una relación ────────────────────────────────
  // Devuelve los puntos, o null si no cabe. La relación se DECLARA y aquí se
  // construye la geometría que la cumple — no se espera a que salga sola.
  function colocar(rng, ctx, rel, obj, largoRel, sangra, sep) {
    const { D, W } = ctx;
    const S = min(ctx.fw, ctx.fh);
    const largo = S * largoRel;
    const nq = quiebrosPara(rng, largo, ctx.W, ctx.recto);

    if (rel === 'paralelo' && obj) {
      // EL ACOMPAÑAMIENTO ES DE UNA SECCIÓN, NO DEL TRAZO. Es lo que el autor vio
      // al final y explica por qué la hoja seguía sin ser un cuerpo: «casi todas
      // las líneas se paralelizan en algún momento, en alguna sección; a veces una
      // horizontal que da contra otra vertical; no hay ningún trazo totalmente
      // independiente, y eso genera un cuerpo en la zona de mayor intersección».
      //
      // Hasta aquí, un trazo `paralelo` era ENTERO el desplazamiento de otro: dos
      // rayas gemelas de punta a punta. Se lee como una pareja, no como un cuerpo.
      // Ahora el trazo se compone de tres partes —viene libre, ACOMPAÑA un tramo, y
      // sigue libre por su cuenta— así que un mismo trazo puede entrar en el nudo,
      // recorrerlo pegado a otro y salir por el otro lado a hacer otra cosa.
      const Lo = largoDe(obj);
      // el tramo acompañado es una PARTE del largo pedido, no todo
      const acomp = largo * rng.range(0.30, 0.72);
      const fr = clamp(acomp / (Lo || 1), 0.16, 1);
      // y se busca donde está el CUERPO: el trozo del otro más cercano al núcleo,
      // que es como se amontonan los acompañamientos en vez de repartirse.
      const c = ctx.nucleo, aMax = max(0, 1 - fr);
      let a = rng.range(0, aMax);
      if (c && aMax > 0) {
        let mejor = a, dMin = Infinity;
        for (let k = 0; k <= 6; k++) {
          const t = aMax * k / 6, p = puntoEn(obj, t + fr / 2);
          const d = hypot(p.x - c.x, p.y - c.y);
          if (d < dMin) { dMin = d; mejor = t; }
        }
        a = clamp(mejor + rng.range(-0.08, 0.08), 0, aMax);
      }
      const sub = trozo(obj, a, min(a + fr, 1));
      if (sub.length < 2) return null;
      // LA SEPARACIÓN ES DEL GRUPO, no del trazo. La pone `poner` y aquí sólo se
      // usa: dentro de un haz, los tres o cuatro canales son EL MISMO, y es lo que
      // hace que el haz se lea como una cosa y no como tres parejas.
      const medio = desplazar(sub, sep, rng.bool(0.5) ? 1 : -1);
      if (medio.length < 2) return null;
      // LA SEGUNDA SECCIÓN. Un trazo que acompaña a UNO deja el grafo de relaciones
      // en árbol: N trazos, N−1 parejas, y la hoja se lee pobre por mucho que cada
      // pareja esté bien resuelta. En las referencias el grafo es una MALLA — cada
      // banda toca a varias— y eso es lo que hace el cuerpo. Así que un trazo puede
      // acompañar a uno, cruzar la hoja por un puente, y acompañar a OTRO.
      let pts2 = null;
      if (ctx.trazos.length >= 2 && rng.bool(P_DOBLE)) {
        const otros = ctx.trazos.filter(t => t.pts !== obj);
        const o2 = otros[rng.int(0, otros.length - 1)];
        const Lo2 = largoDe(o2.pts);
        const fr2 = clamp(largo * rng.range(0.22, 0.45) / (Lo2 || 1), 0.14, 1);
        const a2 = rng.range(0, max(0, 1 - fr2));
        const sub2 = trozo(o2.pts, a2, min(a2 + fr2, 1));
        if (sub2.length >= 2) {
          const m2 = desplazar(sub2, sep, rng.bool(0.5) ? 1 : -1);
          if (m2.length >= 2) pts2 = m2;
        }
      }
      const sobra = max(0, largo - largoDe(medio) - (pts2 ? largoDe(pts2) : 0));
      if (!pts2 && sobra < ctx.S * 0.04) return medio;
      // lo que sobra se reparte entre lo que viene ANTES y lo que sigue DESPUÉS
      const fPre = rng.range(0, 1);
      const dIn = dirEn(medio, 0), dOut = dirEn(medio, medio.length - 2);
      let pts = medio, dOut2 = null;
      // si hay segunda sección, el puente la engancha — y DESPUÉS sigue habiendo
      // tramo libre. Que aquí se devolviera el trazo ya cerrado era la causa de que
      // los trazos salieran simples: casi la mitad de ellos eran copia + puente +
      // copia, sin un solo metro andado por su cuenta. El detector lo cantaba y yo
      // no lo estaba leyendo — mediana 2,4 quiebros por trazo con [2,7] declarado.
      if (pts2) {
        // se engancha por el extremo que caiga más cerca, y si hace falta al revés
        const fin = pts[pts.length - 1];
        const d0 = hypot(pts2[0].x - fin.x, pts2[0].y - fin.y);
        const d1 = hypot(pts2[pts2.length - 1].x - fin.x, pts2[pts2.length - 1].y - fin.y);
        if (d1 < d0) pts2.reverse();
        const pu = puente(rng, fin, dOut, pts2[0], dirEn(pts2, 0), ctx.vib, D, ctx.orto);
        pts = pts.concat(pu.slice(1), pts2.slice(1));
        dOut2 = dirEn(pts2, pts2.length - 2);
      }
      const Lpost = (pts2 ? largo * rng.range(0.12, 0.34) : sobra * (1 - fPre));
      if (Lpost > ctx.S * 0.03) {
        const p = pts[pts.length - 1];
        const post = trazar(rng, p.x, p.y, (dOut2 != null ? dOut2 : dOut) + rng.range(-14, 14), Lpost,
                            quiebrosPara(rng, Lpost, ctx.W, ctx.recto), ctx.vib, D, ctx.orto, null, null, ctx.cierre, ctx.trazos, ctx.sep);
        pts = pts.concat(post.slice(1));
      }
      const Lpre = pts2 ? largo * rng.range(0.10, 0.30) : sobra * fPre;
      if (Lpre > ctx.S * 0.03) {
        // se traza hacia atrás desde el arranque y se le da la vuelta
        const p = medio[0];
        const pre = trazar(rng, p.x, p.y, dIn + 180 + rng.range(-14, 14), Lpre,
                           quiebrosPara(rng, Lpre, ctx.W, ctx.recto), ctx.vib, D, ctx.orto, null, null, ctx.cierre, ctx.trazos, ctx.sep);
        pre.reverse();
        pts = pre.slice(0, -1).concat(pts);
      }
      return pts;
    }
    if (rel === 'abanico' && obj) {
      // Arrancan cerca y se abren: mismo punto de partida ±poco, dirección ±poco.
      // Arrancan al pelo, como el paralelo — en las referencias las bandas que se
      // abren SALEN DE UN NUDO, no de dos canales de distancia.
      const f = rng.bool(0.5) ? rng.range(0, 0.18) : rng.range(0.82, 1);
      const p = puntoEn(obj, f);
      const lado = rng.bool(0.5) ? 1 : -1;
      const nrm = p.dir + 90 * lado;
      return trazar(rng, p.x + Math.cos(nrm * RAD) * sep, p.y + Math.sin(nrm * RAD) * sep,
                    p.dir + lado * rng.range(7, 26), largo, nq, ctx.vib, D, ctx.orto,
                    null, null, ctx.cierre, ctx.trazos, ctx.sep);
    }
    if (rel === 'tangencia' && obj) {
      // Se acercan a un mínimo PUNTUAL y se separan: cruzan en ángulo, y el punto
      // de paso se pone a la distancia del canal. Lo contrario de paralelo.
      const p = puntoEn(obj, rng.range(0.15, 0.85));
      const lado = rng.bool(0.5) ? 1 : -1;
      const sep = ctx.sep;
      const nrm = p.dir + 90 * lado;
      const cx = p.x + Math.cos(nrm * RAD) * sep, cy = p.y + Math.sin(nrm * RAD) * sep;
      const ang = p.dir + rng.range(22, 58) * (rng.bool(0.5) ? 1 : -1);
      // el punto de tangencia cae DENTRO del trazo, no en su cabo
      const atras = largo * rng.range(0.25, 0.6);
      return trazar(rng, cx - Math.cos(ang * RAD) * atras, cy - Math.sin(ang * RAD) * atras,
                    ang, largo, nq, ctx.vib, D, ctx.orto, null, null, ctx.cierre, ctx.trazos, ctx.sep);
    }
    if (rel === 'continua' && obj) {
      // LA CONTINUACIÓN. Es del autor, y es la que faltaba: «una línea y otra pueden
      // llegar a buscarse en el inicio y el fin; sus dos sistemas se buscan, y eso da
      // una composición visual como continuación, pero realmente son los trazos».
      //
      // El cabo del nuevo nace a un pelo del cabo del otro y SIGUE SU DIRECCIÓN, con
      // el quiebro que quiera. El ojo lee una sola línea que atraviesa la hoja; lo
      // que hay son dos trazos que ni se tocan. Es la diferencia con `caboCabo`, que
      // busca el cabo del otro para MORIR a su lado, no para seguirlo.
      const alFinal = rng.bool(0.5);
      const p = puntoEn(obj, alFinal ? 1 : 0);
      // hacia donde apunta el otro EN ESE CABO, no una dirección cualquiera
      const sigue = alFinal ? p.dir : p.dir + 180;
      const sep = ctx.sep;
      const x0 = p.x + Math.cos(sigue * RAD) * sep, y0 = p.y + Math.sin(sigue * RAD) * sep;
      return trazar(rng, x0, y0, sigue + rng.range(-34, 34), largo, nq, ctx.vib, D, ctx.orto,
                    null, ctx.rumbos, ctx.cierre, ctx.trazos, ctx.sep);
    }
    if ((rel === 'caboCabo' || rel === 'caboCuerpo') && obj) {
      // Un extremo mío muere cerca de un extremo suyo (o de su costado), sin
      // tocarlo. El cabo es un suceso de la composición, no un resto.
      const f = rel === 'caboCabo' ? (rng.bool(0.5) ? 0 : 1) : rng.range(0.2, 0.8);
      const p = puntoEn(obj, f);
      const sep = ctx.sep;
      const hacia = rng.range(0, 360);
      const x0 = p.x + Math.cos(hacia * RAD) * sep, y0 = p.y + Math.sin(hacia * RAD) * sep;
      // sale ALEJÁNDOSE, si no se echa encima
      return trazar(rng, x0, y0, hacia + rng.range(-52, 52), largo, nq, ctx.vib, D, ctx.orto,
                    null, ctx.rumbos, ctx.cierre, ctx.trazos, ctx.sep);
    }
    // suelto, o primer trazo: en cualquier sitio con aire DENTRO DE LA ZONA. Si
    // sangra, puede ARRANCAR fuera — el trazo entra desde detrás del marco en vez
    // de nacer dentro y morir en el borde. Es la mitad que faltaba del sangrado:
    // hasta ahora todos se iban, ninguno llegaba.
    const h = sangra ? -ctx.S * SANGRE + W / 2 : ctx.mg + W / 2 + 1e-4;
    const z = ctx.zona;
    // y el trazo nace YA en uno de los rumbos de la obra
    const dir0 = ctx.orto ? ctx.ejeBase + 90 * rng.int(0, 3) + rng.range(-ORTO_ERR, ORTO_ERR)
               : (ctx.rumbos && ctx.rumbos.length
                  ? rng.pickFrom(ctx.rumbos) + (rng.bool(0.5) ? 0 : 180) + rng.range(-RUMBO_ERR, RUMBO_ERR)
                  : rng.range(0, 360));
    return trazar(rng, rng.range(max(h, z.x0), min(ctx.fw - h, z.x1)),
                       rng.range(max(h, z.y0), min(ctx.fh - h, z.y1)),
                  dir0, largo, nq, ctx.vib, D, ctx.orto, null, ctx.rumbos, ctx.cierre, ctx.trazos, ctx.sep);
  }

  // ¿Cabe? Nunca se tocan: W+g contra todos los demás, y sin cortarse a sí mismo.
  // El sangrado es la excepción declarada — un trazo puede salirse del cuadro,
  // pero entonces se recorta contra el sangrado y sigue midiendo igual.
  //
  // Va partida en dos, y la partición es lo que hace posible que el trazo CREZCA
  // en vez de ser aceptado o rechazado entero (ver `recortar`): `cabeDuro` es
  // MONÓTONA —si un tramo de trazo no cabe, ningún trazo más largo que lo contenga
  // cabe tampoco— y por eso se puede buscar el punto exacto donde deja de caber.
  // La regla de lo visible NO es monótona (un trazo más largo se ve más), así que
  // se comprueba aparte, una vez, al final.
  // ¿Cuánto se acercan dos tramos, y es legal? La regla vieja era «nunca por debajo
  // de D». La nueva la dijo el autor mirando el cartel: «a veces se superponen».
  //
  // Y reformulada es MÁS SIMPLE que la vieja, no más laxa. Entre dos ejes a
  // distancia `d`, el blanco que queda mide `d − W`. O sea:
  //
  //     d ≥ D  →  queda el pelo entero (g o más).      LEGAL
  //     d ≤ W  →  no queda blanco: se funden en negro.  LEGAL
  //     W < d < D  →  queda una RENDIJA más fina que el pelo.  PROHIBIDO
  //
  // Lo que se prohíbe no es tocarse: es la rendija. Un blanco más fino que el canal
  // no es una incisión, es suciedad — y es lo único que en las seis no aparece
  // nunca. La regla pasa de «no se tocan» a «el blanco es o el pelo, o nada».
  //
  // Con una salvedad: al cruzar, dos ejes pasan por fuerza por la franja prohibida
  // en el camino de D a W. Si el cruce es transversal eso dura un suspiro; si es casi
  // paralelo, deja una cuña blanca larga que se va afilando, que es justo lo feo. Por
  // eso el cruce exige ángulo.
  function bandaMala(A, B, ctx) {
    const d = segSegDist(A, B);
    if (d >= ctx.D - 1e-9) return false;          // el pelo entero
    if (d <= ctx.W) return false;                 // fundidos: no hay blanco
    return true;                                  // rendija
  }
  function anguloEntre(A, B) {
    const a1 = Math.atan2(A[3] - A[1], A[2] - A[0]), a2 = Math.atan2(B[3] - B[1], B[2] - B[0]);
    let d = abs((a1 - a2) / RAD) % 180;
    return d > 90 ? 180 - d : d;
  }

  // ¿Cae este tramo junto a un cambio de dirección de su propio trazo? Se mira el
  // giro en los vértices que lo abrazan, y en los de al lado por si el cruce ocurre
  // una pizca antes o después del codo.
  function juntoAQuiebro(pts, i, ctx) {
    const R = ctx.W * CRUCE_CERCA;
    for (let k = max(1, i - 2); k <= min(pts.length - 2, i + 3); k++) {
      const a1 = Math.atan2(pts[k].y - pts[k - 1].y, pts[k].x - pts[k - 1].x);
      const a2 = Math.atan2(pts[k + 1].y - pts[k].y, pts[k + 1].x - pts[k].x);
      let d = abs((a2 - a1) / RAD) % 360; if (d > 180) d = 360 - d;
      if (d < CRUCE_GIRO) continue;
      // el quiebro tiene que estar CERCA del tramo que cruza
      const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
      if (hypot(pts[k].x - mx, pts[k].y - my) <= R) return true;
    }
    return false;
  }

  // ¿Es esto un CRUCE ENTERO, o dos trazos arrimándose? Tres condiciones, y las tres
  // dicen lo mismo con distintas palabras: que uno pase por encima del otro y salga
  // por el otro lado.
  //
  //   · los ejes se cortan de verdad (no se rozan las bandas: se cortan las líneas);
  //   · el ángulo no es rasante, o sea que se lee como cruce y no como paralelo;
  //   · y ningún cabo se queda ENTERRADO dentro del otro trazo — ni los míos ni los
  //     suyos. Un remate que muere dentro de otra banda no es un cruce, es un trazo
  //     que se acabó donde no se le veía.
  function cruceEntero(pts, segs, otro, ctx) {
    const P = [];
    for (const a of segs) for (const b of otro.segs) {
      const c = corteDe(a, b);
      if (!c) continue;
      if (anguloEntre(a, b) < CRUCE_MIN) return false;   // rasante: eso es arrimarse
      P.push(c);
    }
    if (!P.length) return false;                         // se meten pero no se cruzan
    // Y NO BASTA CON QUE SE CRUCEN EN ALGUN SITIO. Sin esto, dos trazos que se cruzan
    // una vez quedaban autorizados a rozarse en cualquier otro punto de su recorrido
    // —el minimo global es cero por el cruce, asi que la comprobacion pasaba entera— y
    // ahi la incision no llega: se pinta en un disco alrededor del cruce, no por todo
    // el trazo. Medido: dejaba pares de tinta a 0,14 g. Cada acercamiento tiene que
    // estar en SU cruce o no valer.
    const R = ctx.W * RCRUCE_G;
    for (const a of segs) for (const b of otro.segs) {
      if (segSegDist(a, b) >= ctx.D - 1e-9) continue;
      const mx = (a[0] + a[2] + b[0] + b[2]) / 4, my = (a[1] + a[3] + b[1] + b[3]) / 4;
      let cerca = false;
      for (const c of P) if (hypot(c.x - mx, c.y - my) <= R) { cerca = true; break; }
      if (!cerca) return false;
    }
    const enterrado = (p, sg) => {
      let d = Infinity;
      for (const b of sg) d = min(d, pointSegDist(p.x, p.y, b[0], b[1], b[2], b[3]));
      return d < ctx.W;
    };
    if (enterrado(pts[0], otro.segs) || enterrado(pts[pts.length - 1], otro.segs)) return false;
    const q = otro.pts;
    if (q && (enterrado(q[0], segs) || enterrado(q[q.length - 1], segs))) return false;
    return true;
  }

  function cabeDuro(pts, ctx, sangra, cruza) {
    const h = ctx.W / 2, m = ctx.mg + h;
    // SANGRE mide el FILO DE LA TINTA, no el eje: si no, un trazo de gubia ancha
    // se pasa media anchura mas de lo declarado y el detector lo canta.
    const lim = sangra ? -ctx.S * SANGRE + h : m;
    for (const p of pts) {
      if (p.x < lim || p.x > ctx.fw - lim || p.y < lim || p.y > ctx.fh - lim) return false;
    }
    const segs = segsDe(pts);
    if (seCorta(segs, ctx.D)) return false;
    for (const t of ctx.trazos) {
      const dd = distTrazos(segs, t.segs);
      if (dd >= ctx.D - 1e-9) continue;                         // el caso corriente
      // CON HALO no hay rendija que temer: el canal se fabrica al pintar, así que un
      // acercamiento deja de ser un defecto y pasa a ser composición. Pero tiene que
      // ser una de las DOS lecturas, no un término medio.
      //
      // Ojo con el número: `distTrazos` devuelve CERO cuando dos ejes se cruzan de
      // verdad, así que un umbral del tipo «que no se acerquen más de 0,55 W»
      // rechaza TODOS los cruces y deja pasar sólo los roces. Es exactamente al
      // revés de lo que hace falta, y era lo que estaba escrito.
      if (ctx.halo > 0) {
        const met = 1 - dd / ctx.W;               // cuánto se meten: 0 rozarse, 1 coincidir
        if (met < SOLAPE_MIN) return false;       // roce o rendija: que se aparte
        if (!cruceEntero(pts, segs, t, ctx)) return false;
        continue;
      }
      // hay acercamiento: o es un cruce declarado y legal, o no cabe
      if (!cruza) return false;
      for (let ia = 0; ia < segs.length; ia++) for (const B of t.segs) {
        const A = segs[ia];
        if (!bandaMala(A, B, ctx)) continue;
        if (anguloEntre(A, B) < CRUCE_MIN) return false;
        // y tiene que pasar EN UN QUIEBRO MIO: si no, es un cruce cualquiera
        if (!juntoAQuiebro(pts, ia, ctx)) return false;
      }
    }
    return true;
  }

  // Con sangrado, lo que tiene que quedar dentro es TRAZO VISIBLE, medido en
  // longitud. Contando vértices no valía: sin vibración un tramo recto de media
  // hoja son dos puntos y uno vibrado son treinta, así que la cuenta hablaba de la
  // subdivisión y no del dibujo. Lo que no se puede es que sólo asome una punta por
  // la esquina — eso es suciedad, no sangrado.
  function bastaVisto(pts, ctx, sangra) {
    if (!sangra) return true;
    const m = ctx.mg + ctx.W / 2;
    let dentro = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const dx = pts[i + 1].x - pts[i].x, dy = pts[i + 1].y - pts[i].y;
      const L = hypot(dx, dy); if (L <= 0) continue;
      const ns = max(2, Math.ceil(L / (ctx.S * 0.01)));
      let visto = 0;
      for (let s = 0; s < ns; s++) {
        const u = (s + 0.5) / ns, x = pts[i].x + dx * u, y = pts[i].y + dy * u;
        if (x > m && x < ctx.fw - m && y > m && y < ctx.fh - m) visto++;
      }
      dentro += L * visto / ns;
    }
    return dentro >= ctx.S * LARGO_MIN;
  }

  function cabe(pts, ctx, sangra, cruza) {
    return cabeDuro(pts, ctx, sangra, cruza) && bastaVisto(pts, ctx, sangra);
  }

  // EL QUE SALE, NO VUELVE. Es del autor y es una decisión, no una consecuencia:
  // «cuando una línea sale fuera, no vuelve. No es esa misma. Sale fuera y ya está».
  // Un trazo que asomaba por un borde y reaparecía dos palmos más allá se leía como
  // dos trazos con un puente invisible, y eso es contar una historia que el papel no
  // enseña. Se corta en el punto exacto en que vuelve a entrar.
  function cortarAlVolver(pts, ctx) {
    const m = ctx.mg + ctx.W / 2;
    const dentro = p => p.x > m && p.x < ctx.fw - m && p.y > m && p.y < ctx.fh - m;
    let fuera = false, acc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const L = hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      if (!dentro(pts[i + 1])) fuera = true;
      else if (fuera) return prefijo(pts, acc + L * 0.5);   // ya volvía: se corta aquí
      acc += L;
    }
    return pts;
  }

  // El trazo hasta una longitud dada. Corta por dentro del tramo, no por vértice:
  // el sitio donde el trazo deja de caber no tiene por qué ser una esquina.
  function prefijo(pts, t) {
    const out = [{ x: pts[0].x, y: pts[0].y }];
    let acc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const dx = pts[i + 1].x - pts[i].x, dy = pts[i + 1].y - pts[i].y;
      const L = hypot(dx, dy);
      if (acc + L >= t) {
        const u = L > 0 ? (t - acc) / L : 0;
        out.push({ x: pts[i].x + dx * u, y: pts[i].y + dy * u });
        return out;
      }
      acc += L; out.push({ x: pts[i + 1].x, y: pts[i + 1].y });
    }
    return out;
  }

  // EL TRAZO CRECE, NO SE RECHAZA. Era el juicio del autor: «si empiezas por una
  // línea y se va haciendo larga, el resto de la composición se adaptará a eso».
  // Antes un trazo que no cabía se tiraba entero y se pedía otro más corto, así
  // que la longitud la elegía el filtro y no el dibujo — y el trazo largo, que es
  // el que más veces choca, era el que más veces se perdía. Ahora se pide un trazo
  // ambicioso y se recorta EXACTAMENTE donde deja de caber, que es la regla que la
  // familia ya tenía escrita: el trazo se acaba donde ya no cabe.
  //
  // Y se prueba POR LOS DOS EXTREMOS, quedándose con el que salva más trazo. Desde
  // que un `paralelo` se compone de tres partes —viene libre, acompaña, sigue
  // libre—, cortar siempre por delante mataba el trazo entero cuando lo que no
  // cabía era su arranque, y con él se perdía la sección acompañada, que es la que
  // vale.
  // ANTE UN ESTORBO EL TRAZO SE DESVÍA, NO SE ACORTA.
  //
  // Lo dijo el autor y la medida lo respalda: «si la paralelización es lo bastante
  // fuerte se da el solape; si no, el trazo tiende a paralelizarse o a irse a otro
  // lado». Hasta aquí la única salida ante un estorbo era `recortar` — quedarse con el
  // trozo más largo que cabe y tirar el resto— y eso explicaba cuatro rasgos a la vez:
  // medido con el mismo trazador por los dos lados, el largo del trazo salía 0,21
  // lados contra 0,30 de las referencias, el más largo 0,45 contra 0,77, los quiebros
  // por anchura 0,01 contra 0,20, y la línea total 4,3 contra 6,5. No eran cuatro
  // problemas: era uno. Un trazo truncado nunca llega a ser largo ni a dar sus
  // quiebros, y por eso la hoja se leía a base de palos en vez de a base de cintas.
  //
  // Y se veía en el número: pidiendo protagonistas de 2,05 · 2,6 · 3,2 y 4,0 lados
  // salían 4,55 · 4,46 · 4,47 · 4,61 de línea. Plano. La longitud pedida no mandaba
  // nada porque se tiraba entera.
  //
  // Así que el trozo que no cabe no se tira: se reencamina. Desde donde se paró, el
  // trazo sale por OTRO RUMBO DE LA OBRA con la longitud que le quedaba. Se prueba de
  // fuera hacia dentro y se queda el que cabe entero; si ninguno cabe, se recorta y se
  // vuelve a intentar. El desvío no inventa direcciones: usa el mismo alfabeto, así
  // que un trazo que esquiva sigue perteneciendo a la obra.
  // UNO, y satura ahí: medido sobre la geometría declarada, la línea total pasa de
  // 4,65 a 5,56 lados con el primer desvío y no se mueve con el segundo, el cuarto ni
  // el séptimo (5,56 los tres). El largo del trazo, de 0,65 a 0,81. Después del primer
  // desvío o cabe o lo que queda ya no da para otro.
  const DESVIOS = 1;
  // QUIÉN ESTORBA. Ante un bloqueo el trazo no gira a un rumbo cualquiera: gira al DEL
  // QUE LE CORTA EL PASO —para paralelizarse— o al que le ALEJA de él. Los dos los da
  // el estorbo, no la obra, así que hay que saber cuál es. Es, literalmente, el punto 5
  // del encargo: «si la paralelización es lo bastante fuerte se da el solape; si no, el
  // trazo tiende a paralelizarse o a irse a otro lado».
  function quienEstorba(p, ctx) {
    let mejor = null, dm = Infinity;
    for (const t of ctx.trazos) {
      for (let i = 0; i < t.pts.length - 1; i++) {
        const a2 = t.pts[i], b2 = t.pts[i + 1];
        const dx = b2.x - a2.x, dy = b2.y - a2.y, l2 = dx * dx + dy * dy;
        let u = l2 > 1e-18 ? ((p.x - a2.x) * dx + (p.y - a2.y) * dy) / l2 : 0;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const qx = a2.x + dx * u, qy = a2.y + dy * u;
        const d = hypot(p.x - qx, p.y - qy);
        if (d < dm) { dm = d; mejor = { d, dir: Math.atan2(dy, dx) / RAD, qx, qy }; }
      }
    }
    return mejor && mejor.d < ctx.D * 3 ? mejor : null;
  }
  function desviar(rng, pts, ctx, sangra, cruza) {
    const meta = largoDe(pts);
    // SIN EL VETO DE LONGITUD AQUÍ, y era el agujero grande. `recortar` devolvía null
    // cuando lo que salvaba no llegaba al mínimo, y `desviar` se rendía en esta línea:
    // o sea que el trazo bloqueado EN SU ARRANQUE —justo el que más necesita
    // desviarse— no llegaba nunca a intentarlo. Medido, el 34 % de las llamadas moría
    // ahí. El mínimo se comprueba al final, sobre el trazo ya reencaminado.
    let cur = recortar(pts, ctx, sangra, cruza, 0);
    if (!cur) return null;
    for (let v = 0; v < DESVIOS; v++) {
      const hecho = largoDe(cur);
      const falta = meta - hecho;
      if (falta < ctx.S * LARGO_MIN * 0.6) break;
      const n = cur.length;
      const p = cur[n - 1], q = cur[n - 2];
      const cd = Math.atan2(p.y - q.y, p.x - q.x) / RAD;
      let mejor = null, mejorL = hecho;
      // Los rumbos que el autor nombra, primero: paralelizarse con el que estorba, o
      // alejarse de él. Los de antes —girar un paso o dos desde donde iba— se quedan
      // detrás como salida general.
      const est = quienEstorba(p, ctx);
      const cand = [];
      if (est) {
        cand.push(alRumbo(rng, est.dir, ctx.rumbos));
        cand.push(alRumbo(rng, est.dir + 180, ctx.rumbos));
        cand.push(alRumbo(rng, Math.atan2(p.y - est.qy, p.x - est.qx) / RAD, ctx.rumbos));
      }
      for (const lado of [1, -1]) for (const salto of [1, 2])
        cand.push(alRumbo(rng, cd + lado * salto * RUMBO_PASO[0], ctx.rumbos));
      for (const nd of cand) {
        const cola = trazar(rng, p.x, p.y, nd, falta, quiebrosPara(rng, falta, ctx.W, ctx.recto),
                            ctx.vib, ctx.D, ctx.orto, null, ctx.rumbos, ctx.cierre, ctx.trazos, ctx.sep);
        if (!cola || cola.length < 2) continue;
        const junto = cur.concat(cola.slice(1));
        if (cabeDuro(junto, ctx, sangra, cruza)) {
          const L = largoDe(junto);
          if (L > mejorL) { mejorL = L; mejor = junto; }
        }
      }
      if (!mejor) break;
      cur = mejor;
    }
    return largoDe(cur) < ctx.S * LARGO_MIN ? null : cur;
  }

  // `minimo` es el suelo de longitud por debajo del cual no vale la pena devolver nada.
  // `desviar` pasa 0 a propósito: allí el recorte es un paso intermedio y el suelo se
  // comprueba al final, sobre el trazo ya reencaminado. Los demás no lo pasan y se
  // quedan con el de siempre.
  function recortar(pts, ctx, sangra, cruza, minimo) {
    if (cabeDuro(pts, ctx, sangra, cruza)) return pts;
    // NO ES MONOTONO, y por eso esto no puede ser una busqueda binaria.
    //
    // Con el solape binario, un trazo A MEDIO CRUZAR no cabe y el mismo trazo cruzado
    // ENTERO si. O sea que «lo que cabe» ya no es un intervalo desde cero: la binaria
    // asume que si cabe un trozo cabe cualquiera mas corto, y con esa suposicion se
    // para SIEMPRE justo antes del primer cruce, amputandole al trazo todo lo que
    // venia detras.
    //
    // Medido: el 64 % de los cabos moria contra otro trazo —recortado— y solo el 28 %
    // llegaba al aire; la hoja se quedaba en 4,1 lados de linea contra los 6,9 de las
    // referencias. La mitad del dibujo se perdia en esta suposicion.
    //
    // Se busca de fuera hacia dentro y se coge la primera que cabe, que es la mas
    // larga. Sin halo el predicado si es monotono y esto da exactamente lo mismo, asi
    // que no hay dos comportamientos: hay uno que ya no supone de mas.
    const PASOS = 24;
    const busca = (p) => {
      const L = largoDe(p);
      for (let k = PASOS; k >= 1; k--) {
        const t = L * k / PASOS;
        if (cabeDuro(prefijo(p, t), ctx, sangra, cruza)) return t;
      }
      return 0;
    };
    const aDelante = busca(pts);
    const rev = pts.slice().reverse();
    const aDetras = busca(rev);
    const L = max(aDelante, aDetras);
    if (L <= 0 || L < (minimo == null ? ctx.S * LARGO_MIN : minimo)) return null;
    return aDelante >= aDetras ? prefijo(pts, aDelante)
                               : prefijo(rev, aDetras).reverse();
  }

  // EL NÚCLEO: dónde está el cuerpo ahora mismo. Es el centro de gravedad de lo ya
  // puesto, y sirve para elegir CONTRA QUÉ TROZO se acompaña — no contra uno al
  // azar, sino contra el que cae más cerca del bulto. Es realimentación: cuanto más
  // se acompaña ahí, más ahí cae lo siguiente, y de eso sale «la zona de mayor
  // intersección» sin declararla en ningún sitio. Sólo hay que dejar que se forme.
  function recentrar(ctx) {
    let sx = 0, sy = 0, n = 0;
    for (const t of ctx.trazos) for (const p of t.pts) { sx += p.x; sy += p.y; n++; }
    ctx.nucleo = n ? { x: sx / n, y: sy / n } : null;
  }

  // La gubia de UN trazo: misma amplitud que el resto de la obra (es la misma
  // herramienta) y fase propia (es otro corte).
  function gubiaDe(rng, ctx) {
    if (!ctx.gubAmp) return null;
    return { amp: ctx.gubAmp,
             f1: rng.range(GUB_FREQ[0], GUB_FREQ[1]) * 6.2832,
             f2: rng.range(GUB_FREQ[0], GUB_FREQ[1]) * 6.2832 * 1.618,
             p1: rng.range(0, 6.2832), p2: rng.range(0, 6.2832),
             der: ctx.gubAmp * rng.range(GUB_DERIVA[0], GUB_DERIVA[1]),
             fd: rng.range(0.6, 1.7) * 6.2832, pd: rng.range(0, 6.2832) };
  }

  // ── Las patas ───────────────────────────────────────────────────────────────
  // Varios trazos que CUELGAN del cuerpo en la misma dirección y mueren al aire, con
  // los cabos a ALTURAS DISTINTAS. Está en las referencias 1, 2 y 6 —el grabado del
  // recinto tiene tres colgando— y estaba en mi tabla de ejes desde el análisis, sin
  // implementar. Es lo que le da peso a la obra: el cuerpo arriba y las patas
  // bajando.
  //
  // Escalonadas, no alineadas: si acaban a la misma altura es un rastrillo. Ese
  // detalle está escrito en el análisis y es la diferencia entre una figura y un
  // objeto.
  function colgar(rng, ctx, n, largoRef) {
    if (!ctx.trazos.length) return 0;
    // la dirección de caída, una para todas: perpendicular al eje del cuerpo
    let sx = 0, sy = 0;
    for (const t of ctx.trazos)
      for (let i = 0; i < t.pts.length - 1; i++) { sx += abs(t.pts[i+1].x - t.pts[i].x); sy += abs(t.pts[i+1].y - t.pts[i].y); }
    const caida = (sx >= sy ? 90 : 0) + (rng.bool(0.5) ? 0 : 180) + rng.range(-12, 12);
    let puestas = 0;
    for (let k = 0; k < n; k++) {
      for (let t2 = 0; t2 < COLOCA; t2++) {
        const o = ctx.trazos[rng.int(0, ctx.trazos.length - 1)];
        const p = puntoEn(o.pts, rng.range(0.1, 0.9));
        // nace a un pelo del cuerpo, por el lado hacia el que se cae
        const x0 = p.x + Math.cos(caida * RAD) * ctx.sep, y0 = p.y + Math.sin(caida * RAD) * ctx.sep;
        // ESCALONADAS: cada pata mide distinto, y bastante
        const L = largoRef * rng.range(PATA_LARGO[0], PATA_LARGO[1]);
        let pts = trazar(rng, x0, y0, caida + rng.range(-14, 14), ctx.S * L,
                         quiebrosPara(rng, ctx.S * L, ctx.W, ctx.recto), ctx.vib, ctx.D, ctx.orto,
                         null, ctx.rumbos, ctx.cierre, ctx.trazos, ctx.sep);
        pts = cortarAlVolver(pts, ctx);
        pts = recortar(pts, ctx, false, false);
        if (!pts || largoDe(pts) < ctx.S * LARGO_MIN) continue;
        ctx.trazos.push({ pts, segs: segsDe(pts), rel: 'pata', gubia: gubiaDe(rng, ctx) });
        recentrar(ctx); puestas++; break;
      }
    }
    return puestas;
  }

  // ── El cerco ────────────────────────────────────────────────────────────────
  // Varios trazos rodeando un blanco SIN cerrarlo. El «recinto» de las referencias
  // no es un trazo cerrado: es vecindad. Se colocan como cuerdas alrededor de un
  // centro, con hueco entre una y la siguiente.
  function cercar(rng, ctx, n) {
    const S = min(ctx.fw, ctx.fh);
    const R = S * rng.range(0.15, 0.27);
    // el cerco se centra DENTRO DE LA ZONA, como todo lo demás
    const z = ctx.zona;
    const cx = rng.range(z.x0, z.x1), cy = rng.range(z.y0, z.y1);
    const a0 = rng.range(0, 360);
    let puestos = 0;
    for (let k = 0; k < n; k++) {
      const a = a0 + (360 / n) * k + rng.range(-16, 16);
      const px = cx + Math.cos(a * RAD) * R, py = cy + Math.sin(a * RAD) * R;
      // la cuerda va perpendicular al radio: así rodea en vez de apuntar al centro
      const dir = a + 90 + rng.range(-24, 24);
      const largo = R * rng.range(1.15, 2.1);
      for (let t = 0; t < COLOCA; t++) {
        const nq = quiebrosPara(rng, largo, ctx.W, ctx.recto);
        let pts = trazar(rng, px - Math.cos(dir * RAD) * largo * 0.5,
                         py - Math.sin(dir * RAD) * largo * 0.5, dir, largo, nq, ctx.vib,
                         ctx.D, ctx.orto, null, ctx.rumbos, ctx.cierre, ctx.trazos, ctx.sep);
        // el cerco también CRECE hasta donde cabe: ahora se pone después del
        // protagonista, así que casi siempre tiene que ceder algo contra él, y
        // rechazarlo entero dejaba recintos de dos cuerdas.
        pts = recortar(pts, ctx, false, false);
        if (pts && largoDe(pts) >= ctx.S * LARGO_MIN) {
          ctx.trazos.push({ pts, segs: segsDe(pts), rel: 'cerco', gubia: gubiaDe(rng, ctx) });
          recentrar(ctx);
          puestos++; break;
        }
      }
    }
    return puestos;
  }

  // ── La masa ─────────────────────────────────────────────────────────────────
  // Cuánta tinta hay dentro de la caja de la figura, por la geometría.
  function masaDe(ctx) {
    if (!ctx.trazos.length) return 0;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, L = 0;
    const m = ctx.mg + ctx.W / 2;
    const dentro = (x, y) => x > m && x < ctx.fw - m && y > m && y < ctx.fh - m;
    for (const t of ctx.trazos) {
      const p = t.pts;
      for (let i = 0; i < p.length - 1; i++) {
        // sólo cuenta lo que está en la hoja: lo que sangra no es tinta de la caja
        const dx = p[i + 1].x - p[i].x, dy = p[i + 1].y - p[i].y, seg = hypot(dx, dy);
        const ns = max(1, Math.ceil(seg / (ctx.W * 0.5)));
        for (let k = 0; k < ns; k++) {
          const u = (k + 0.5) / ns, x = p[i].x + dx * u, y = p[i].y + dy * u;
          if (!dentro(x, y)) continue;
          L += seg / ns;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (!(x1 >= x0)) return 0;
    const area = (x1 - x0 + ctx.W) * (y1 - y0 + ctx.W);
    return area > 0 ? min(1, L * ctx.W / area) : 0;
  }

  // La PARALELA de un trazo: su desplazado a `sep`, con las esquinas interiores
  // quitadas. `desplazar` mueve los vértices y en un codo cerrado el desplazado por
  // dentro se cruza consigo mismo y queda a menos de D del original — y `cabeDuro`
  // lo tiraba entero. Aquí se muestrea el trazo fino, se desplaza cada muestra por
  // su normal, se descartan las que caen a menos de `sep` del original (las del
  // codo interior) y se devuelve la racha más larga que queda.
  // `minimo` es lo que `cabeDuro` exige entre ejes (D): se filtra contra ESO y no
  // contra `sep`, porque entre dos muestras la cuerda cae un pelo por dentro en
  // los codos y a 0,985·D la regla tiraba la paralela entera.
  function paralela(pts, sep, lado, paso, minimo) {
    const segs = segsDe(pts);
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const dx = pts[i + 1].x - pts[i].x, dy = pts[i + 1].y - pts[i].y, L = hypot(dx, dy);
      if (L < 1e-9) continue;
      const nx = -dy / L * lado, ny = dx / L * lado;
      const ns = max(1, Math.ceil(L / paso));
      for (let k = (i === 0 ? 0 : 1); k <= ns; k++) {
        const u = k / ns;
        out.push({ x: pts[i].x + dx * u + nx * sep, y: pts[i].y + dy * u + ny * sep });
      }
    }
    // fuera las muestras del codo interior; la racha más larga es la paralela
    let mejor = [], cur = [];
    for (const q of out) {
      let d = Infinity;
      for (const sg of segs) { const t = pointSegDist(q.x, q.y, sg[0], sg[1], sg[2], sg[3]); if (t < d) d = t; }
      if (d >= minimo) cur.push(q);
      else { if (largoDe(cur) > largoDe(mejor)) mejor = cur; cur = []; }
    }
    if (largoDe(cur) > largoDe(mejor)) mejor = cur;
    // y se SIMPLIFICA: `seCorta` mide tramos no adyacentes del mismo trazo, así
    // que un trazo muestreado más fino que D se "corta" consigo mismo a cada paso.
    // Con los vértices sobrantes fuera, los tramos vuelven a ser largos, como en
    // el trazo del que sale.
    return simplificar(mejor, paso * 0.18);
  }
  // Douglas–Peucker: quita los vértices que no apartan el trazo más de `tol`.
  function simplificar(pts, tol) {
    if (pts.length < 3) return pts;
    const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
    const pila = [[0, pts.length - 1]];
    while (pila.length) {
      const [a, b] = pila.pop();
      let dm = -1, im = -1;
      for (let i = a + 1; i < b; i++) {
        const d = pointSegDist(pts[i].x, pts[i].y, pts[a].x, pts[a].y, pts[b].x, pts[b].y);
        if (d > dm) { dm = d; im = i; }
      }
      if (dm > tol) { keep[im] = 1; pila.push([a, im], [im, b]); }
    }
    const out = [];
    for (let i = 0; i < pts.length; i++) if (keep[i]) out.push(pts[i]);
    return out;
  }

  // Trazos de masa hasta llegar al objetivo: cada uno, un trozo de otro desplazado
  // un pelo. Se escoge a quién acompañar cerca del núcleo —como `paralelo`— para
  // que la masa crezca donde ya hay cuerpo y no se reparta. Devuelve cuántos puso.
  function engrosar(rng, ctx, objetivo) {
    let puestos = 0, fallos = 0;
    while (ctx.trazos.length < MASA_MAX && fallos < MASA_FALLOS && masaDe(ctx) < objetivo) {
      // a quién: el último dos de cada tres veces (así sale el haz), si no uno
      // cualquiera; y de él, el trozo que cae más cerca del núcleo
      const o = rng.bool(0.66) ? ctx.trazos[ctx.trazos.length - 1]
                               : ctx.trazos[rng.int(0, ctx.trazos.length - 1)];
      const fr = rng.range(MASA_FR[0], MASA_FR[1]);
      const aMax = max(0, 1 - fr);
      let a = rng.range(0, aMax);
      if (ctx.nucleo && aMax > 0) {
        let mejor = a, dMin = Infinity;
        for (let k = 0; k <= 6; k++) {
          const t = aMax * k / 6, p = puntoEn(o.pts, t + fr / 2);
          const d = hypot(p.x - ctx.nucleo.x, p.y - ctx.nucleo.y);
          if (d < dMin) { dMin = d; mejor = t; }
        }
        a = clamp(mejor + rng.range(-0.1, 0.1), 0, aMax);
      }
      const sub = trozo(o.pts, a, min(a + fr, 1));
      if (sub.length < 2) { fallos++; continue; }
      const sangra = !!o.sangra && rng.bool(0.7);
      const cola = rng.bool(P_MASA_COLA), Lc = ctx.S * rng.range(0.08, 0.22), giro = rng.range(-30, 30);
      // por los dos lados, y se queda el que más trazo deja
      let pts = null;
      for (const lado of (rng.bool(0.5) ? [1, -1] : [-1, 1])) {
        let q = paralela(sub, max(ctx.sep, ctx.D * 1.03), lado, ctx.W * 0.35, ctx.D * 1.005);
        if (q.length < 2) continue;
        // y a veces, al acabar de acompañar, sigue un poco por su cuenta
        if (cola) {
          const p = q[q.length - 1];
          const c = trazar(new E.Rng((rng.int(0, 1e9)) >>> 0), p.x, p.y, dirEn(q, q.length - 2) + giro, Lc,
                           quiebrosPara(rng, Lc, ctx.W, ctx.recto), ctx.vib, ctx.D, ctx.orto,
                           null, ctx.rumbos, ctx.cierre, ctx.trazos, ctx.sep);
          q = q.concat(c.slice(1));
        }
        q = cortarAlVolver(q, ctx);
        q = recortar(q, ctx, sangra, false, ctx.S * LARGO_MIN * 0.6);
        if (!q || (sangra && !bastaVisto(q, ctx, sangra))) continue;
        // un acompañamiento corto no es masa, es un diente: se tira
        if (largoDe(q) < largoDe(sub) * MASA_LARGO) continue;
        if (!pts || largoDe(q) > largoDe(pts)) pts = q;
      }
      if (!pts) { fallos++; continue; }
      ctx.trazos.push({ pts, segs: segsDe(pts), rel: 'masa', sangra, gubia: gubiaDe(rng, ctx) });
      recentrar(ctx); puestos++; fallos = 0;
    }
    return puestos;
  }

  // ── Medir ───────────────────────────────────────────────────────────────────
  // El OJO: el suelo donde la cinta ya no cabe. Alcance de un disco de radio W/2
  // desde el borde — y aquí mide exactamente lo que el `cerco` produce: un blanco
  // rodeado por trazos que no llegan a cerrarse. Si las aberturas son más
  // estrechas que el material, el disco no entra y el blanco cuenta como ojo.
  function edt(bin, NX, NY) {
    const INF = 1e20, f = new Float64Array(max(NX, NY));
    const d2 = new Float64Array(NX * NY);
    const v = new Int32Array(max(NX, NY) + 1), z = new Float64Array(max(NX, NY) + 2);
    const dt1d = (f, n) => {
      let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
      for (let q = 1; q < n; q++) {
        let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
        while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
        k++; v[k] = q; z[k] = s; z[k + 1] = INF;
      }
      const src = f.slice(0, n); k = 0;
      for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; f[q] = (q - v[k]) * (q - v[k]) + src[v[k]]; }
    };
    for (let x = 0; x < NX; x++) {
      for (let y = 0; y < NY; y++) f[y] = bin[y * NX + x] ? 0 : INF;
      dt1d(f, NY);
      for (let y = 0; y < NY; y++) d2[y * NX + x] = f[y];
    }
    for (let y = 0; y < NY; y++) {
      for (let x = 0; x < NX; x++) f[x] = d2[y * NX + x];
      dt1d(f, NX);
      for (let x = 0; x < NX; x++) d2[y * NX + x] = f[x];
    }
    return d2;
  }

  function medir(trazos, W, fw, fh) {
    const paso = 1 / GRID;
    const q = E.nominalAspect(max(fw, fh), min(fw, fh));
    const NL = max(4, Math.round(q * GRID));
    const NX = fw >= fh ? NL : GRID, NY = fw >= fh ? GRID : NL;
    const total = NX * NY, tinta = new Uint8Array(total), h = W / 2;
    for (const t of trazos) {
      for (const s of t.segs) {
        const x0 = max(0, Math.floor((min(s[0], s[2]) - h) / paso));
        const x1 = min(NX - 1, Math.ceil((max(s[0], s[2]) + h) / paso));
        const y0 = max(0, Math.floor((min(s[1], s[3]) - h) / paso));
        const y1 = min(NY - 1, Math.ceil((max(s[1], s[3]) + h) / paso));
        for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
          const c = gy * NX + gx;
          if (tinta[c]) continue;
          if (pointSegDist((gx + 0.5) * paso, (gy + 0.5) * paso, s[0], s[1], s[2], s[3]) <= h) tinta[c] = 1;
        }
      }
    }
    let nT = 0;
    for (let i = 0; i < total; i++) if (tinta[i]) nT++;

    const rC = h / paso, r2 = rC * rC;
    const dTinta = edt(tinta, NX, NY);
    const libre = new Uint8Array(total);
    for (let i = 0; i < total; i++) if (!tinta[i] && dTinta[i] >= r2) libre[i] = 1;
    const agua = new Uint8Array(total), pila = [];
    for (let gx = 0; gx < NX; gx++) pila.push(gx, (NY - 1) * NX + gx);
    for (let gy = 0; gy < NY; gy++) pila.push(gy * NX, gy * NX + NX - 1);
    while (pila.length) {
      const k = pila.pop();
      if (agua[k] || !libre[k]) continue;
      agua[k] = 1;
      const gx = k % NX, gy = (k - gx) / NX;
      if (gx > 0) pila.push(k - 1);
      if (gx < NX - 1) pila.push(k + 1);
      if (gy > 0) pila.push(k - NX);
      if (gy < NY - 1) pila.push(k + NX);
    }
    const dAgua = edt(agua, NX, NY);
    const visto = new Uint8Array(total), ojos = [];
    for (let k0 = 0; k0 < total; k0++) {
      if (tinta[k0] || visto[k0] || dAgua[k0] <= r2) continue;
      let area = 0; const p = [k0]; visto[k0] = 1;
      while (p.length) {
        const k = p.pop(); area++;
        const gx = k % NX, gy = (k - gx) / NX;
        const vec = [gx > 0 ? k - 1 : -1, gx < NX - 1 ? k + 1 : -1,
                     gy > 0 ? k - NX : -1, gy < NY - 1 ? k + NX : -1];
        for (const w of vec) { if (w < 0 || visto[w] || tinta[w] || dAgua[w] <= r2) continue; visto[w] = 1; p.push(w); }
      }
      const frac = area / total;
      if (frac >= OJO_MIN) ojos.push(frac);
    }
    ojos.sort((a, b) => b - a);
    return { ojos, ocupacion: nT / total };
  }

  // El ACOMPAÑAMIENTO medido: pares de trazos que corren casi paralelos a
  // distancia de canal, y cuánto. Es el rasgo de la familia y se mide exacto
  // sobre la geometría, no sobre la rejilla.
  const PAR_ANG = 14, PAR_D = 2.6, PAR_L = 1.5;
  function pasillos(trazos, W, D) {
    let n = 0, largo = 0;
    for (let i = 0; i < trazos.length; i++) {
      for (let j = i + 1; j < trazos.length; j++) {
        let L = 0;
        for (const a of trazos[i].segs) for (const b of trazos[j].segs) {
          const ux = a[2] - a[0], uy = a[3] - a[1], um = hypot(ux, uy) || 1e-9;
          const vx = b[2] - b[0], vy = b[3] - b[1], vm = hypot(vx, vy) || 1e-9;
          if (abs((ux * vx + uy * vy) / (um * vm)) < Math.cos(PAR_ANG * RAD)) continue;
          const sep = pointSegDist((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, a[0], a[1], a[2], a[3]);
          if (sep > D * PAR_D) continue;
          const t = (px, py) => ((px - a[0]) * ux + (py - a[1]) * uy) / (um * um);
          const t0 = t(b[0], b[1]), t1 = t(b[2], b[3]);
          const lo = max(0, min(t0, t1)), hi = min(1, max(t0, t1));
          L += (hi - lo) * um;
        }
        if (L >= W * PAR_L) { n++; largo += L; }
      }
    }
    return { n, largo };
  }

  // ── Un candidato ────────────────────────────────────────────────────────────
  function tramar(rng, fw, fh, tipo, params) {
    const t = TIPOS[tipo], ej = t.ejes || {};
    const S = min(fw, fh);
    const rr = (v, def) => rng.range((v || def)[0], (v || def)[1]);
    const W = params.ancho ? S * W_MAX * params.ancho : (ej.ancho ? S * W_MAX * rr(ej.ancho) : S * rng.range(W_MIN, W_MAX));
    const gam = params.canal ? params.canal : rng.range(GAMMA[0], GAMMA[1]);
    const g = W * gam, D = W + g;
    const vibra = params.vibra != null ? !!params.vibra : rng.bool(P_VIBRA);
    const pega  = params.pega  != null ? params.pega  : rr(ej.pega, PEGA);
    const recto = params.recto != null ? params.recto : rr(ej.recto, RECTO);
    const vibF  = params.vibAmp != null ? params.vibAmp : rng.range(VIBF[0], VIBF[1]);
    const conc  = params.concentra != null ? params.concentra : rr(ej.conc, CONC);
    const relleno = params.relleno != null ? params.relleno : rr(ej.relleno, RELLENO);
    // Cuánto sangra ESTA obra: o nada, o entre poco y mucho. Es constante dentro
    // de la hoja, como la vibración — que unas se salgan y otras no es del cuadro,
    // no del trazo.
    const pSangra = params.sangra != null ? params.sangra
                  : (rng.bool(ej.seca != null ? ej.seca : P_SECA) ? 0 : rr(ej.sangra, P_SANGRA_OBRA));
    // LA ZONA: el dibujo no ocupa la hoja, ocupa una parte de la hoja. Es lo último
    // que separaba esto de las referencias, y se ve de un vistazo en las seis — el
    // grabado del recinto vive en un tercio del papel y el resto está vacío; en las
    // otras el dibujo se apiña a un lado. Repartiendo los trazos por todo el pliego
    // sale una constelación; metiéndolos en una zona sale una MASA, que es lo que
    // hace que las bandas se encuentren y el canal aparezca.
    //
    // No es un margen más grande: es un encuadre descentrado, y el vacío que deja
    // no es simétrico. El blanco que sobra es material, igual que el canal.
    // la zona también: banda gorda pide más papel para el mismo dibujo
    const zEsc = clamp(0.86 + 0.30 * ((W / S) / 0.065 - 1), 0.8, 1.25);
    // la concentración manda sobre la zona: apiñada, los trazos se encuentran
    const zCon = 1.35 - 0.8 * conc;
    const zw = clamp(rng.range(ZONA[0], ZONA[1]) * zEsc * zCon, 0.3, 1),
          zh = clamp(rng.range(ZONA[0], ZONA[1]) * zEsc * zCon, 0.3, 1);
    const zx = rng.range(0, 1 - zw), zy = rng.range(0, 1 - zh);
    const gubAmp = params.gubia != null ? params.gubia
                 : (rng.bool(P_GUBIA) ? rng.range(GUB_AMP[0], GUB_AMP[1]) : 0);
    const ctx = {
      fw, fh, S, W, g, D, mg: S * MARGEN, trazos: [], pSangra, gubAmp,
      halo: params.halo != null ? params.halo * W : g,
      // el pelo de ESTA obra: uno solo, para paralelos y para cabos
      sep: D * rng.range(SEP_OBRA[0], SEP_OBRA[1]),
      // la retícula, si la hay: es de la obra, y con su propio giro para que no
      // salgan todas alineadas con el pliego
      orto: params.orto != null ? !!params.orto : rng.bool(ej.orto != null ? ej.orto : P_ORTO),
      pCruza: ej.cruza != null ? ej.cruza : P_CRUZA,
      ejeBase: rng.range(0, 90),
      // el alfabeto de direcciones de ESTA obra
      rumbos: (() => {
        const base = rng.range(0, 180);
        if (params.orto != null ? params.orto : false) return [base, base + 90];
        const k = rng.int(RUMBOS[0], RUMBOS[1]);
        const out = [base];
        let a = base;
        for (let i = 1; i < k; i++) { a += rng.range(RUMBO_PASO[0], RUMBO_PASO[1]); out.push(a); }
        return out;
      })(),
      // cuánto cierra el circuito ESTA obra. Del autor, y de obra: marca el carácter.
      cierre: params.cierre != null ? params.cierre : rng.range(CIERRE[0], CIERRE[1]),
      zona: { x0: zx * fw, y0: zy * fh, x1: (zx + zw) * fw, y1: (zy + zh) * fh },
      // el temblor lleva dentro la PEGA: cuánto se captura, cuánto dura el carril
      // y desde qué distancia se nota el vecino. Van juntos porque `trazar` sólo
      // sigue a nadie cuando recorre el trazo paso a paso, que es lo que hace vibrado.
      vib: vibra ? { amp: rng.range(VIB_AMP[0], VIB_AMP[1]) * vibF, onda: W * rng.range(VIB_ONDA[0], VIB_ONDA[1]),
                     capta: 0.15 + 0.75 * pega, suelta: 0.02 + 0.30 * (1 - pega), radio: 1.5 + 3.0 * pega } : null,
      recto, pega, conc, relleno,
    };

    // LA ANCHURA MANDA SOBRE LO DEMÁS, y esto faltaba. Al subir la banda al doble, la
    // misma cuenta de trazos no cabe: cada uno ocupa 1,7 veces más suelo, el canal
    // `D = W+g` crece con ella, y `recortar` empieza a comerse los trazos por detrás
    // — medido, mediana de 2 quiebros por trazo con [2,7] pedido. Los trazos no
    // salían simples por falta de quiebros declarados: salían simples porque se
    // quedaban a medias.
    //
    // Y en la fuente la relación está: la referencia de banda más gorda (el cartel)
    // tiene SEIS bandas y mucho aire; la de banda más fina (el grabado del recinto)
    // tiene nueve apretadas. La anchura y la cuenta no son dos decisiones, son una.
    const escala = (W / S) / 0.065;
    let N = params.trazos ? params.trazos : rng.int(t.n[0], t.n[1]);
    if (!params.trazos) N = clamp(Math.round(N / Math.pow(escala, 0.85)), 3, 10);
    const relCount = {};
    for (const r of RELS) relCount[r] = 0;
    const pesos = RELS.filter(r => t.w[r] > 0).map(r => ({ n: r, prob: t.w[r] }));
    // la baraja de los cortos: el cabo manda y el acompañamiento casi desaparece
    const CORTOS = { paralelo: 0.10, abanico: 0.10, tangencia: 0.14,
                     continua: 0.20, caboCabo: 0.20, caboCuerpo: 0.26 };
    const pesosCortos = RELS.filter(r => CORTOS[r] > 0).map(r => ({ n: r, prob: CORTOS[r] }));
    // Cada trazo se pide AMBICIOSO y se recorta donde deja de caber, en vez de
    // rechazarse entero. Los reintentos son de SITIO —dónde y contra quién— y ya no
    // de longitud: la longitud sale del dibujo.
    const poner = (L, forzarSangre) => {
      // LA RELACIÓN DEPENDE DEL TAMAÑO. Un trazo largo puede acompañar a otro un buen
      // tramo; uno corto no —no da de sí— así que si se le pide `paralelo` sale una
      // piedrecita paralela a nada, y la hoja se llena de cascotes sueltos. En las
      // referencias los elementos pequeños MUEREN CONTRA el cuerpo: son cabos, no
      // acompañamientos. Así que por debajo de medio lado corto la baraja cambia.
      const corto = L < 0.5;
      const baraja = ctx.trazos.length === 0 ? null : (corto ? pesosCortos : pesos);
      const rel = baraja ? rng.weighted(baraja).n : 'suelto';
      // SANGRAR y CRUZAR son propiedades DEL TRAZO, así que se deciden una vez y no
      // en cada intento. Sorteándolas dentro del bucle, los intentos que cruzan
      // caben mejor —tienen menos restricción— y como se elige el más largo, ganaban
      // casi siempre: salían obras con cruces por todas partes. En la referencia un
      // cruce es un suceso, no la norma.
      const sangra = forzarSangre || rng.bool(ctx.pSangra), cruza = rng.bool(ctx.pCruza);
      // LA GRAVEDAD, y los que se le escapan. Lo dijo el autor: «hay un primer trazo
      // que marca algo, y en torno a eso se generan los demás; a veces tienden a
      // alejarse, pero hay como una fuerza gravitacional que los lleva al centro. Y
      // hay otros que son outliers, que dan complejidad».
      //
      // Hasta aquí, de los 26 intentos se quedaba EL MÁS LARGO, y el más largo es
      // casi siempre el que se va lejos — por eso la hoja se abría en vez de hacer
      // cuerpo. Ahora se puntúa largo MENOS distancia al núcleo, así que entre dos
      // igual de largos gana el que se arrima. Y un trazo de cada cinco es OUTLIER:
      // se le quita la gravedad y se va donde quiera. Sin ellos la obra se cierra
      // sobre sí misma y se vuelve un ovillo; son los que dan el aire.
      const fuga = rng.bool(P_OUTLIER);
      const atrae = fuga ? 0 : ATRAE;
      let mejor = null, mejorP = -Infinity, mejorL = 0;
      for (let k = 0; k < COLOCA; k++) {
        // CONTRA QUIÉN: encadenado, no al azar. Eligiendo un trazo cualquiera de
        // los ya puestos, cada uno se relacionaba con otro distinto y la hoja salía
        // como una lista de parejas sueltas. En las referencias los trazos van en
        // GRUPO —tres o cuatro patas paralelas, dos peines engranados—, y un grupo
        // se hace acompañando al ÚLTIMO: así el tercero acompaña al segundo, que
        // acompaña al primero, y sale el haz. Dos de cada tres veces se encadena;
        // la otra abre grupo nuevo, que es lo que impide que la obra sea una sola
        // fila.
        const obj = !ctx.trazos.length ? null
          : (rng.bool(0.68) ? ctx.trazos[ctx.trazos.length - 1]
                            : ctx.trazos[rng.int(0, ctx.trazos.length - 1)]).pts;
        // LA SEPARACIÓN ES DEL GRUPO. Si este trazo se engancha al último y el
        // último ya iba acompañando, es el MISMO haz: se hereda su canal. Si abre
        // grupo, se sortea uno nuevo. Sorteándolo por trazo, un peine de cuatro
        // salía con cuatro blancos distintos y se leía como cuatro parejas sueltas
        // en vez de como un cuerpo abierto — que es justo lo que da la cohesión.
        let pts = colocar(rng, ctx, rel, obj, L, sangra, ctx.sep);
        if (!pts || pts.length < 2) continue;
        pts = cortarAlVolver(pts, ctx);
        pts = desviar(rng, pts, ctx, sangra, cruza);
        if (!pts || pts.length < 2) continue;
        if (!bastaVisto(pts, ctx, sangra)) continue;
        const Lr = largoDe(pts);
        if (Lr < ctx.S * LARGO_MIN) continue;
        // se queda el intento MÁS LARGO, no el primero que cabe: con el recorte,
        // el primero que cabe cabe siempre, y quedarse con él es volver a dejar
        // que el azar del sitio elija la longitud.
        let punt = Lr;
        if (atrae && ctx.nucleo) {
          const m = puntoEn(pts, 0.5);
          punt -= atrae * hypot(m.x - ctx.nucleo.x, m.y - ctx.nucleo.y);
        }
        if (punt > mejorP) { mejor = pts; mejorP = punt; mejorL = Lr; }
        if (!atrae && Lr > L * ctx.S * 0.92) break;   // el que huye no busca más
      }
      if (!mejor) return 0;
      ctx.trazos.push({ pts: mejor, segs: segsDe(mejor), rel, sangra, cruza, fuga, gubia: gubiaDe(rng, ctx) });
      recentrar(ctx);
      relCount[rel]++;
      return mejorL / ctx.S;
    };

    // EL PROTAGONISTA PRIMERO, Y ANTES QUE EL CERCO. Con el cerco puesto primero,
    // el trazo largo entraba cuarto o sexto, con el centro de la hoja ya ocupado, y
    // se quedaba en uno más del montón: por eso los `recinto` salían de ocho trazos
    // cortos y ninguno mandaba. El cerco no pierde nada por ir detrás — se organiza
    // contra el trazo largo, que es lo que hace en las referencias.
    // Si la obra es de TRAVESÍA, al protagonista se le pide más que la diagonal y se
    // le deja sangrar por los dos cabos: entra por un borde y sale por otro.
    ctx.travesia = params.travesia != null ? !!params.travesia : rng.bool(ej.travesia != null ? ej.travesia : P_TRAVESIA);
    const real = poner(ctx.travesia ? hypot(fw, fh) / S * rng.range(1.15, 1.5)
                                    : rng.range(PROTA[0], PROTA[1]), ctx.travesia);
    // El cerco SALE DE N, no se suma a N: son trazos de la obra, no un extra.
    let nC = params.cerco != null ? params.cerco : rng.int(t.cerco[0], t.cerco[1]);
    nC = min(nC, N - 2);              // siempre queda sitio para el protagonista y uno más
    let cerco = 0;
    if (nC >= 3) cerco = cercar(rng, ctx, nC);

    // LA CAÍDA SE MIDE DESDE LO QUE EL PROTAGONISTA CONSIGUIÓ, no desde lo que se
    // le pidió. Es el equilibrio que pedía el autor entre componer y adaptarse: las
    // RELACIONES siguen declaradas —cada trazo se construye cumpliendo una— pero la
    // ESCALA de la hoja la fija el primer trazo. Si el protagonista sale corto
    // porque el pliego no daba para más, los demás bajan con él y la jerarquía se
    // mantiene; con el plan declarado de antemano, salían todos pegados a él.
    const c0 = rng.range(CAIDA[0], CAIDA[1]);
    let L = (real || PROTA[0]) * c0;
    const hayPatas = rng.bool(ej.patas != null ? ej.patas : P_PATAS);
    const tope = hayPatas ? max(2 + cerco, N - rng.int(PATAS[0], PATAS[1])) : N;
    for (let idx = 1 + cerco; idx < tope; idx++) {
      poner(max(L, LARGO_MIN * 1.2));
      L *= c0 * rng.range(0.92, 1.14);
    }

    // LAS PATAS, al final: cuelgan del cuerpo ya hecho. Y SALEN DE N, no se suman —
    // es el mismo error de contabilidad que ya se pago con el cerco, reintroducido
    // por la puerta de al lado: un `recinto` que declaraba 8 dibujaba 11. Cada vez
    // que se anade una figura nueva hay que decidir de donde sale su cuenta.
    let patas = 0;
    if (hayPatas) {
      const hueco = max(0, N - ctx.trazos.length);
      const nP = min(rng.int(PATAS[0], PATAS[1]), hueco);
      if (nP > 0) patas = colgar(rng, ctx, nP, real || 0.7);
    }

    // LA MASA, la última: sobre la obra ya compuesta, se pega trazo a trazo hasta la
    // densidad declarada. Va después de las patas porque acompaña a lo que haya.
    // APAGADA POR DEFECTO, y con su motivo, medido: con la masa puesta la tinta en
    // la caja sube del 24 al 30 % y los pelos del 22 al 35 % —hacia las referencias,
    // 23–56 y 46–68— pero LA IMAGEN es peor: los trazos de masa salen cortos
    // (`recortar` los come contra el tercero) y se leen como dientes de peine, no
    // como cuerpo. Queda como mando del laboratorio para mirarla; `auto` no la sortea.
    const objMasa = params.masa != null ? params.masa : 0;
    const masaN = objMasa > 0 ? engrosar(rng, ctx, objMasa) : 0;
    const masa = masaDe(ctx);

    holguras(ctx);
    const med = ctx.trazos.length ? medir(ctx.trazos, W, fw, fh) : { ojos: [], ocupacion: 0 };
    const pas = pasillos(ctx.trazos, W, D);
    let vert = 0, quiebros = 0;
    for (const tr of ctx.trazos) { vert += tr.pts.length; quiebros += tr.pts.length - 2; }
    // El REPARTO: cuánto mide el trazo mayor comparado con el mediano. Es la
    // jerarquía, en un número, y por eso se devuelve — se juzga en `falta`.
    const Ls = ctx.trazos.map(tr => largoDe(tr.pts) / S).sort((a, b) => a - b);
    const lMed = Ls.length ? Ls[Ls.length >> 1] : 0;
    const reparto = lMed > 0 ? Ls[Ls.length - 1] / lMed : 0;
    return { trazos: ctx.trazos, W, g, D, cerco, patas, masaN, masa, objMasa, pega, recto, vibF, conc, relleno, relCount, vibra, orto: ctx.orto, travesia: ctx.travesia,
             // los dos de OBRA que los detectores necesitan y `ctx` no cruza sola:
             // el halo -para saber que regla toca- y el cierre -el carácter-
             halo: ctx.halo, cierre: ctx.cierre,
             ojos: med.ojos, ocupacion: med.ocupacion,
             pasillos: pas.n, largoPas: pas.largo / W, vert, quiebros,
             largoMax: Ls.length ? Ls[Ls.length - 1] : 0, reparto,
             sangrados: ctx.trazos.filter(x => x.sangra).length };
  }

  // ── LA RETÍCULA: la composición de los grabados ─────────────────────────────
  // Del autor, viendo la tercera vuelta del modelo de trazos sueltos: «muchísimo
  // mordisco, poca coherencia estructural, sin clara relación entre trazos». La
  // relación no sale de premiar vecindades en un paseo libre; sale de una
  // RETÍCULA: bandas de la misma anchura W separadas por el pelo g, y cada trazo
  // es un recorrido por celdas de paso W + g. Gira a escuadra, prefiere correr
  // pegado a lo que ya hay (pega), y muere contra un cuerpo cuando no cabe (el
  // cabo a ras). Un cruce es un suceso: solo recto, solo sobre un tramo
  // perpendicular, uno por trazo, y lo declara el tipo. El pliegue son dos giros
  // seguidos del mismo lado. La retícula gira unos grados: no es un plóter.
  //
  // Dos cosas que la celda da gratis y el modelo anterior no conseguía: la
  // distancia entre ejes vecinos es EXACTAMENTE D = W + g, así que el pelo es
  // constante por construcción; y no hay solapes salvo el cruce declarado.
  function tramarReja(rng, fw, fh, tipo, params) {
    const t = TIPOS[tipo], rj = t.reja, ej = t.ejes || {};
    const S = min(fw, fh);
    const rr = (v, def) => rng.range((v || def)[0], (v || def)[1]);
    const W = params.ancho ? S * W_MAX * params.ancho : S * rr(rj.ancho);
    const gam = params.canal ? params.canal : rng.range(GAMMA[0], GAMMA[1]);
    const g = W * gam, D = W + g, P = D;
    const pega  = params.pega  != null ? params.pega  : rj.pega;
    const recto = params.recto != null ? params.recto : rj.recto;
    const conc  = params.concentra != null ? params.concentra : rr(ej.conc, CONC);
    const sangra = params.sangra != null ? params.sangra > 0 : rj.sangra;
    // TODO MANDO TIENE «AUTO» (lo que sortee el tipo) O UN VALOR, y la receta
    // guarda lo que se fijó: así un lote puede llevar un mando común a todas sus
    // piezas o distinto en cada una, según se tocara al apartarla.
    const pCruza = params.cruza != null ? params.cruza : rj.cruza;
    const maxGiros = params.giros != null ? params.giros : (rj.giros != null ? rj.giros : 99);
    const inclina = params.inclina != null ? params.inclina : rj.giro;
    // LA MANO: la retícula es de regla, el grabado no. Una deformación suave de
    // toda la hoja —dos ondas largas, de amplitud pequeña— curva un poco los
    // tramos largos y mueve juntos a los vecinos, así que el pelo no se resiente;
    // y el filo tiembla con la gubia. Es un eje: a 0 es un plóter.
    const mano = params.mano != null ? params.mano : rr(rj.mano, [0.3, 0.8]);
    const gubAmp = params.gubia != null ? params.gubia
                 : (rng.bool(P_GUBIA) ? rng.range(GUB_AMP[0], GUB_AMP[1]) * (0.5 + mano) : 0);
    // LAS VENTANAS: blancos cerrados dentro de la masa (ref. 2). Se declaran: un
    // rectángulo de celdas reservado, y dos eles de trazo alrededor que se
    // encuentran a un pelo. Lo demás crece pegado a ellas.
    const nVent = params.ventanas != null ? params.ventanas : rng.int((rj.ventanas || [0, 0])[0], (rj.ventanas || [0, 0])[1]);
    // LA ZONA: cuánto papel ocupa la retícula (concentración) y dónde. Si sangra,
    // la retícula es más grande que el pliego y los trazos salen por los bordes.
    const zf = sangra ? rr(rj.zona) : clamp(rr(rj.zona) * (1.25 - 0.5 * conc), 0.3, 1 - 2 * MARGEN);
    const zw = zf * fw, zh = zf * fh;
    const NX = max(4, Math.round(zw / P)), NY = max(4, Math.round(zh / P));
    let ox, oy;
    if (sangra) { ox = (fw - NX * P) / 2; oy = (fh - NY * P) / 2; }
    else {
      const m = MARGEN * S + W / 2;
      const lado = rj.lado != null ? rj.lado : 1;   // recinto: a un lado del papel
      ox = m + rng.range(0, max(0, fw - 2 * m - NX * P)) * lado;
      oy = m + rng.range(0, max(0, fh - 2 * m - NY * P));
    }
    const occ = new Int16Array(NX * NY).fill(-1), dirc = new Int8Array(NX * NY).fill(-1);
    const at = (r, c) => (r < 0 || c < 0 || r >= NY || c >= NX) ? -2 : occ[r * NX + c];
    const DIR = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    const vecinos = (r, c, k) => { let n = 0; for (const [dr, dc] of DIR) { const v = at(r + dr, c + dc); if (v >= 0 && v !== k) n++; } return n; };
    const ctx = { fw, fh, S, W, g, D, mg: S * MARGEN, trazos: [], gubAmp, relleno: 1,
                  halo: params.halo != null ? params.halo * W : g };
    const pedidos = params.trazos ? params.trazos : rng.int(rj.n[0], rj.n[1]);
    const caminos = [];
    // cuántas celdas libres hay por delante desde (r,c) en la dirección d
    const libres = (r, c, d) => { let n = 0; while (at(r + DIR[d][0] * (n + 1), c + DIR[d][1] * (n + 1)) === -1) n++; return n; };
    // EL MARCO (ref. 1): el primer trazo es una U que cuelga del techo de la zona
    // —sube, cruza, baja—, y lo demás son hebras que cuelgan de ese techo.
    let marco = null;
    if (rj.marco) {
      const top = rng.int(0, max(0, Math.floor(NY * 0.25))), c0 = rng.int(0, max(0, Math.floor(NX * 0.2)));
      const c1 = min(NX - 1, c0 + rng.int(Math.floor(NX * 0.5), NX - 1 - c0 + 0));
      const h0 = rng.int(Math.floor(NY * 0.3), NY - 1), h1 = rng.int(Math.floor(NY * 0.3), NY - 1);
      marco = []; for (let r = h0; r >= top; r--) marco.push([r, c0]); for (let c = c0 + 1; c <= c1; c++) marco.push([top, c]); for (let r = top + 1; r <= h1; r++) marco.push([r, c1]);
    }
    let kBase = 0, ventanas = 0;
    for (let v = 0; v < nVent; v++) {
      const vw = rng.int(1, max(1, Math.floor(NX / 4))), vh = rng.int(1, max(1, Math.floor(NY / 4)));
      let puesto = false;
      for (let t2 = 0; t2 < 40 && !puesto; t2++) {
        const r0 = rng.int(1, NY - vh - 2), c0 = rng.int(1, NX - vw - 2);
        if (r0 < 1 || c0 < 1) break;
        let libre = true;
        for (let r = r0 - 1; r <= r0 + vh && libre; r++) for (let c = c0 - 1; c <= c0 + vw; c++) if (at(r, c) !== -1) { libre = false; break; }
        if (!libre) continue;
        for (let r = r0; r < r0 + vh; r++) for (let c = c0; c < c0 + vw; c++) occ[r * NX + c] = -3;   // blanco reservado
        // dos eles: techo + lado derecho, y suelo + lado izquierdo
        const L1 = [], L2 = [];
        for (let c = c0 - 1; c <= c0 + vw; c++) L1.push([r0 - 1, c]);
        for (let r = r0; r <= r0 + vh; r++) L1.push([r, c0 + vw]);
        for (let c = c0 + vw - 1; c >= c0 - 1; c--) L2.push([r0 + vh, c]);
        for (let r = r0 + vh - 1; r >= r0; r--) L2.push([r, c0 - 1]);
        for (const [cam, k] of [[L1, kBase], [L2, kBase + 1]]) {
          cam.forEach(([pr, pc], i) => { occ[pr * NX + pc] = k; const nx = cam[min(i + 1, cam.length - 1)]; dirc[pr * NX + pc] = nx[0] !== pr ? (nx[0] > pr ? 1 : 3) : (nx[1] > pc ? 0 : 2); });
          caminos.push({ k, path: cam, cruzado: false, cruceCon: -1 });
        }
        kBase += 2; ventanas++; puesto = true;
      }
    }
    for (let k = kBase; k < kBase + pedidos; k++) {
      let r = 0, c = 0, d = rng.int(0, 3), ok = false;
      if (k === kBase && marco) {
        if (marco.every(([pr, pc]) => at(pr, pc) === -1)) {
          marco.forEach(([pr, pc], i) => { occ[pr * NX + pc] = k; dirc[pr * NX + pc] = i < marco.length - 1 ? (marco[i + 1][0] !== pr ? (marco[i + 1][0] > pr ? 1 : 3) : (marco[i + 1][1] > pc ? 0 : 2)) : 1; });
          caminos.push({ k, path: marco, cruzado: false, cruceCon: -1 });
        }
        continue;
      }
      if (rj.borde) {
        // travesía: arranca en un borde, mirando hacia dentro
        for (let tr2 = 0; tr2 < 80 && !ok; tr2++) {
          const side = rng.int(0, 3);
          if (side === 0) { r = 0; c = rng.int(0, NX - 1); d = 1; } else if (side === 1) { r = NY - 1; c = rng.int(0, NX - 1); d = 3; }
          else if (side === 2) { c = 0; r = rng.int(0, NY - 1); d = 0; } else { c = NX - 1; r = rng.int(0, NY - 1); d = 2; }
          ok = at(r, c) === -1 && libres(r, c, d) >= 3;
        }
      } else if (marco && caminos.length) {
        // hebras que cuelgan del techo: nacen bajo el marco, pegadas a la anterior
        for (let tr2 = 0; tr2 < 80 && !ok; tr2++) {
          r = marco[0] ? min(NY - 1, Math.min(...marco.map(x => x[0])) + 1) : 0; c = rng.int(0, NX - 1); d = 1;
          ok = at(r, c) === -1 && libres(r, c, d) >= 2 && (rng.bool(pega) ? vecinos(r, c, k) > 0 : true);
        }
      } else {
        for (let tr2 = 0; tr2 < 80 && !ok; tr2++) {
          r = rng.int(0, NY - 1); c = rng.int(0, NX - 1); d = rng.int(0, 3);
          if (at(r, c) !== -1) continue;
          // un arranque con sitio por delante: los trazos nacen largos, no a trozos
          ok = libres(r, c, d) >= 3 && (caminos.length === 0 || (rng.bool(pega) ? vecinos(r, c, k) > 0 : true));
        }
      }
      if (!ok) continue;
      const largo = Math.round(max(NX, NY) * rr(rj.largo));
      const path = [[r, c]]; occ[r * NX + c] = k; dirc[r * NX + c] = d;
      let cruzado = false; const mano = rng.bool(0.5) ? 1 : 3;
      let cruceCon = -1, giros = 0;
      for (let i = 0; i < largo; i++) {
        const cands = [];
        for (const dd of (giros >= maxGiros ? [d] : [d, (d + 1) % 4, (d + 3) % 4])) {
          const nr = r + DIR[dd][0], nc = c + DIR[dd][1], v = at(nr, nc);
          if (v === -1) {
            let sc = dd === d ? recto * 3 : 1;
            sc += vecinos(nr, nc, k) * pega * 2;
            if (dd !== d && dd === (d + mano) % 4) sc += 0.3;
            cands.push({ dd, nr, nc, sc, cruce: -1 });
          } else if (v >= 0 && v !== k && dd === d && !cruzado && rng.bool(pCruza)) {
            const dj = dirc[nr * NX + nc];
            const nr2 = nr + DIR[dd][0], nc2 = nc + DIR[dd][1];
            if (dj >= 0 && (dj % 2) !== (d % 2) && at(nr2, nc2) === -1) cands.push({ dd, nr, nc, sc: 2, cruce: v });
          }
        }
        if (!cands.length) break;
        let pick;
        if (cands.length > 1 && rng.bool((1 - recto) * 0.25)) {
          const turns = cands.filter(x => x.dd !== d); pick = turns.length ? turns[rng.int(0, turns.length - 1)] : cands[0];
        } else {
          const tot = cands.reduce((a, x) => a + x.sc, 0); let v = rng.range(0, tot); pick = cands[cands.length - 1];
          for (const x of cands) { v -= x.sc; if (v <= 0) { pick = x; break; } }
        }
        if (pick.cruce >= 0) {
          cruzado = true; cruceCon = pick.cruce;
          r = pick.nr; c = pick.nc; path.push([r, c]);
          r += DIR[d][0]; c += DIR[d][1]; occ[r * NX + c] = k; dirc[r * NX + c] = d; path.push([r, c]);
          continue;
        }
        if (pick.dd !== d) giros++;
        d = pick.dd; r = pick.nr; c = pick.nc; occ[r * NX + c] = k; dirc[r * NX + c] = d; path.push([r, c]);
      }
      if (path.length < 3) { for (const [pr, pc] of path) if (occ[pr * NX + pc] === k) occ[pr * NX + pc] = -1; continue; }
      caminos.push({ k, path, cruzado, cruceCon });
    }
    // celdas → polilínea sin puntos colineales; la retícula girada unos grados; y
    // LA MANO: los tramos se vuelven a muestrear cada media celda para que la
    // deformación suave los curve, no solo los mueva
    const th = rng.range(-inclina, inclina) * RAD, cx = fw / 2, cy = fh / 2;
    const A = mano * 0.06 * P, l1 = P * rng.range(5, 8), l2 = P * rng.range(5, 8), f1 = rng.range(0, 6.2832), f2 = rng.range(0, 6.2832);
    const warp = p => ({ x: p.x + A * Math.sin(6.2832 * p.y / l1 + f1), y: p.y + A * Math.sin(6.2832 * p.x / l2 + f2) });
    let quiebrosReja = 0;
    for (const cam of caminos) {
      const pts0 = cam.path.map(([pr, pc]) => ({ x: ox + (pc + 0.5) * P, y: oy + (pr + 0.5) * P }));
      const esq = [pts0[0]];
      for (let i = 1; i < pts0.length - 1; i++) {
        const a = esq[esq.length - 1], b = pts0[i], q = pts0[i + 1];
        if (abs((b.x - a.x) * (q.y - b.y) - (b.y - a.y) * (q.x - b.x)) > 1e-9) esq.push(b);
      }
      esq.push(pts0[pts0.length - 1]);
      quiebrosReja += esq.length - 2;
      let pts = esq;
      if (A > 0) {
        pts = [esq[0]];
        for (let i = 0; i < esq.length - 1; i++) {
          const a = esq[i], b = esq[i + 1], n = max(1, Math.round(hypot(b.x - a.x, b.y - a.y) / (P * 0.5)));
          for (let j = 1; j <= n; j++) pts.push({ x: a.x + (b.x - a.x) * j / n, y: a.y + (b.y - a.y) * j / n });
        }
        pts = pts.map(warp);
      }
      for (const p of pts) { const x = p.x - cx, y = p.y - cy; p.x = cx + x * Math.cos(th) - y * Math.sin(th); p.y = cy + x * Math.sin(th) + y * Math.cos(th); }
      const fuera = pts.some(p => p.x < 0 || p.y < 0 || p.x > fw || p.y > fh);
      ctx.trazos.push({ pts, segs: segsDe(pts), rel: 'reja', sangra: fuera, cruza: cam.cruzado, gubia: gubiaDe(rng, ctx) });
    }
    holguras(ctx);
    const med = ctx.trazos.length ? medir(ctx.trazos, W, fw, fh) : { ojos: [], ocupacion: 0 };
    const pas = pasillos(ctx.trazos, W, D);
    let vert = 0;
    const quiebros = quiebrosReja;   // los giros de verdad, no los puntos de la mano
    for (const tr of ctx.trazos) vert += tr.pts.length;
    const Ls = ctx.trazos.map(tr => largoDe(tr.pts) / S).sort((a, b) => a - b);
    const lMed = Ls.length ? Ls[Ls.length >> 1] : 0;
    const base = rng.range(0, 180);
    return { trazos: ctx.trazos, W, g, D, cerco: ventanas, patas: 0, masaN: 0, masa: med.ocupacion, objMasa: 0, mano, ventanas,
             pega, recto, vibF: 0, conc, relleno: 1, relCount: { reja: ctx.trazos.length }, vibra: false,
             orto: true, travesia: !!sangra, halo: ctx.halo, cierre: CIERRE_POR, rumbos: [base, base + 90],
             modelo: 'reja', pedidos,
             ojos: med.ojos, ocupacion: med.ocupacion, pasillos: pas.n, largoPas: pas.largo / W, vert, quiebros,
             largoMax: Ls.length ? Ls[Ls.length - 1] : 0, reparto: lMed > 0 ? Ls[Ls.length - 1] / lMed : 0,
             sangrados: ctx.trazos.filter(x => x.sangra).length };
  }

  // ── EL MODELO LIBRE: la lógica de los calcos ─────────────────────────────────
  // Medido sobre el calco automático de tres grabados (noviembre de 2026): un
  // trazo quiebra 2–6 veces, a 27–55° (casi nunca a escuadra), en tramos de 0,8–2
  // anchuras, mide 5–12 anchuras, va PEGADO a otro trazo la mitad o la totalidad
  // de su recorrido, y 9 de cada 10 cabos mueren contra un cuerpo. Pintados con
  // nuestro campo, esos calcos dan el 88 % del original; forzados a una retícula
  // a escuadra, el 64 %. Así que la gramática es esta: polilíneas libres que
  // nacen como DESPLAZADO de un tramo de otra, a un pelo, y siguen por su cuenta.
  // APRETAR. Lo que hace compacta a la referencia 2 no es que los trazos sean
  // vecinos: es que entre dos trazos que no se acompañan tampoco hay más blanco
  // que un pelo. El paseo deja ríos —cada trazo arranca a un pelo pero se aleja—,
  // así que al final cada trazo (menos el primero) se traslada, sin girar, hacia
  // su vecino más cercano hasta que su hueco mínimo mide exactamente D de eje a
  // eje. Si al acercarse chocara con otro, se acerca solo lo que cabe. Dos
  // pasadas: la segunda recoge lo que la primera dejó libre.
  function apretar(ctx, D, DC) {
    const T = ctx.trazos; if (T.length < 2) return;
    const minA = (k, pts) => {
      // el hueco mínimo del trazo k (con ejes pts) al resto, y el par más cercano
      let dm = Infinity, px = 0, py = 0, qx = 0, qy = 0;
      for (let j = 0; j < T.length; j++) {
        if (j === k) continue;
        for (let i = 0; i + 1 < pts.length; i++) for (const q of T[j].segs) {
          const d = segSegDist([pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y], q);
          if (d < dm) { dm = d; const c = segSegPuntos([pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y], q); px = c[0]; py = c[1]; qx = c[2]; qy = c[3]; }
        }
      }
      return { dm, px, py, qx, qy };
    };
    const mueve = (pts, dx, dy) => pts.map(p => ({ x: p.x + dx, y: p.y + dy }));
    for (let pasada = 0; pasada < 2; pasada++) {
      for (let k = 1; k < T.length; k++) {
        const tr = T[k], m0 = minA(k, tr.pts);
        if (!(m0.dm > D * 1.02) || !isFinite(m0.dm)) continue;
        const vx = m0.qx - m0.px, vy = m0.qy - m0.py, vm = hypot(vx, vy) || 1e-9;
        const ux = vx / vm, uy = vy / vm;
        // cuánto: hasta que el hueco mida D; por bisección, porque al moverse
        // puede acercarse a otro antes
        let lo = 0, hi = m0.dm - D;
        for (let it = 0; it < 12; it++) {
          const mid = (lo + hi) / 2, p2 = mueve(tr.pts, ux * mid, uy * mid);
          if (minA(k, p2).dm >= DC) lo = mid; else hi = mid;
        }
        if (lo > 1e-6) { tr.pts = mueve(tr.pts, ux * lo, uy * lo); tr.segs = segsDe(tr.pts); }
      }
    }
  }

  // ── PARALELIZAR: el margen se homogeneiza en todo el cuadro ─────────────────
  //
  // El autor, mirando las hojas: «cuando trazos de Chillida se paralelizan, me da
  // igual si es la 1, 2 o 3, el margen entre trazos se homogeneiza prácticamente en
  // todo el cuadro. En tu caso hay distancias grandes y cortas». Y la regla que
  // propuso: el trazo es un conjunto de puntos, muchos, y cada punto está
  // paralelizado o no según la distancia a los trazos de alrededor.
  //
  // Eso es esto. Cada trazo se muestrea a un cuarto de anchura; de cada punto se
  // busca el tramo de otro trazo que corre casi paralelo (menos de 30°) más
  // cercano; si está a menos de `captura` por encima del canal, el punto se lleva
  // EXACTAMENTE al canal —a (Wi + Wj)/2 + g de eje a eje— y si no, queda libre.
  // Un punto no se mueve si al moverse se metería en el canal de un tercero. Tres
  // pasadas, porque al mover uno cambia lo que ve el siguiente; y al final el eje se
  // simplifica para que el campo pinte tramos y no un rosario de puntos.
  //
  // Los cabos que se encuentran en ángulo no se tocan: la regla es de lo que corre
  // paralelo, no de lo que se cruza o se apoya.
  const CAPTURA = 1.0;                     // × W: hasta aquí por encima del canal, el punto se pega
  const PARALELO_ANG = 30;                 // grados: por debajo, dos tramos «corren juntos»
  function paralelizar(ctx, g, captura) {
    const T = ctx.trazos; if (T.length < 2) return;
    const anchoDe = t => t.W || ctx.W;
    const paso = ctx.W / 4;
    const remuestrea = pts => { const out = [pts[0]];
      for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1]; const L = hypot(b.x - a.x, b.y - a.y); const n = max(1, Math.round(L / paso));
        for (let m = 1; m <= n; m++) out.push({ x: a.x + (b.x - a.x) * m / n, y: a.y + (b.y - a.y) * m / n, esq: m === n }); }
      out[0].esq = true; return out; };
    // EL TRAZO SE MUEVE COMO UN CUERPO, no punto a punto. La primera versión llevaba
    // cada muestra al vecino más cercano por su cuenta y el eje salía como un
    // rosario: dos muestras seguidas veían dos vecinos distintos y el campo pintaba
    // esquirlas. Ahora el desplazamiento de cada muestra se calcula, se descartan las
    // rachas capturadas de menos de una anchura, se suaviza a lo largo del eje y se
    // limita a un tercio de anchura por pasada. Cuatro pasadas convergen.
    const TOPE = ctx.W * 0.3, RADIO = 6, MIN_RACHA = 6;
    for (let pasada = 0; pasada < 4; pasada++) {
      for (let k = 0; k < T.length; k++) {
        const tr = T[k], Wk = anchoDe(tr), dense = remuestrea(tr.pts);
        const n = dense.length, delta = new Float64Array(n), nxs = new Float64Array(n), nys = new Float64Array(n);
        for (let i = 0; i < n; i++) {
          const p = dense[i];
          const a = dense[max(0, i - 1)], b = dense[min(n - 1, i + 1)];
          const tx = b.x - a.x, ty = b.y - a.y, tm = hypot(tx, ty) || 1e-9;
          const ta = Math.atan2(ty, tx);
          nxs[i] = -ty / tm; nys[i] = tx / tm;
          let best = Infinity, bq = null, bj = -1;
          for (let j = 0; j < T.length; j++) { if (j === k) continue;
            for (const sg of T[j].segs) {
              const tb = Math.atan2(sg[3] - sg[1], sg[2] - sg[0]);
              let da = abs(((ta - tb) % Math.PI + Math.PI) % Math.PI); da = min(da, Math.PI - da);
              if (da > PARALELO_ANG * RAD) continue;
              const dx = sg[2] - sg[0], dy = sg[3] - sg[1], L2 = dx * dx + dy * dy || 1e-12;
              const u = clamp(((p.x - sg[0]) * dx + (p.y - sg[1]) * dy) / L2, 0, 1);
              const qx = sg[0] + u * dx, qy = sg[1] + u * dy, d = hypot(p.x - qx, p.y - qy);
              if (d < best) { best = d; bq = { x: qx, y: qy }; bj = j; } } }
          if (bj < 0 || best < 1e-9) continue;
          const D = (Wk + anchoDe(T[bj])) / 2 + g;
          if (best >= D + captura) continue;
          // de qué lado está el vecino, por la normal propia; el desplazamiento es
          // hacia él si hay hueco de más, y lejos si se mete en su canal
          const lado = ((p.x - bq.x) * nxs[i] + (p.y - bq.y) * nys[i]) >= 0 ? 1 : -1;
          delta[i] = lado * (D - best);
        }
        // rachas cortas fuera
        for (let i = 0; i < n;) { if (delta[i] === 0) { i++; continue; } let j = i; while (j < n && delta[j] !== 0) j++; if (j - i < MIN_RACHA) for (let m = i; m < j; m++) delta[m] = 0; i = j; }
        // los cabos no se doblan: heredan el desplazamiento del primer punto interior
        if (n > 3) { const c0 = delta[2], c1 = delta[n - 3]; delta[0] = delta[1] = c0; delta[n - 1] = delta[n - 2] = c1; }
        // suavizado triangular (ventana de ~3 anchuras) y tope
        const suave = new Float64Array(n);
        for (let i = 0; i < n; i++) { let acc = 0, wsum = 0; for (let r = -RADIO; r <= RADIO; r++) { const m = i + r; if (m < 0 || m >= n) continue; const w = RADIO + 1 - abs(r); acc += delta[m] * w; wsum += w; } suave[i] = clamp(acc / wsum, -TOPE, TOPE); }
        let movido = false;
        for (let i = 0; i < n; i++) {
          if (abs(suave[i]) < g * 0.05) continue;
          const p = dense[i], p2 = { x: p.x + nxs[i] * suave[i], y: p.y + nys[i] * suave[i] };
          // ¿se mete en el canal de un tercero? entonces se queda
          let libre = true;
          for (let j = 0; j < T.length && libre; j++) { if (j === k) continue; const Dj = (Wk + anchoDe(T[j])) / 2 + g;
            for (const sg of T[j].segs) if (pointSegDist(p2.x, p2.y, sg[0], sg[1], sg[2], sg[3]) < Dj * 0.97) { libre = false; break; } }
          if (!libre) continue;
          p.x = p2.x; p.y = p2.y; movido = true;
        }
        if (movido) { tr.pts = simplificar(dense, g * 0.6); tr.segs = segsDe(tr.pts); }
      }
    }
  }

  // ── El modelo CALCO: variaciones sobre los tres originales ──────────────────
  //
  // El autor, con el modelo libre todavía lejos de las referencias, pidió la vía
  // directa: calcar los tres originales y que las obras salgan de mutar ese calco
  // dentro de su misma lógica. Estos son los ejes y anchuras de cada trazo, sacados
  // con el trazador automático (esqueleto + transformada de distancia) de las tres
  // referencias, en unidades del lado corto. Pintados con el campo reproducen el
  // original al 88 % (recinto, travesía) y al 82 % (bloque).
  //
  // Lo que se muta, y nada más: simetrías y giro de la obra entera, quitar 1–4
  // trazos de entre los cortos, alargar o acortar cabos (hasta donde cabe), redoblar
  // una cola alrededor de un codo, mover un trazo media anchura, temblar los
  // vértices, y añadir 1–3 acompañantes nuevos (desplazados de una sección de un
  // trazo, a un pelo). Cada operación se comprueba contra el canal —a (Wi+Wj)/2 + g
  // de eje a eje, y un cabo contra un cuerpo a Wj/2 + g— y se revierte si no cabe.
  // Los cruces del original (solo la travesía los tiene) se respetan.
  //
  // Dicho con todas las letras: son obras derivadas de tres piezas concretas de
  // Chillida. El autor lo decidió sabiéndolo.
  const CALCOS = {
    recinto: { w: 1.000, h: 1.153, trazos: [
      { W: 0.027, pts: [[0.445,0.59],[0.418,0.575],[0.415,0.55],[0.433,0.515],[0.44,0.48],[0.438,0.448],[0.43,0.428],[0.43,0.412],[0.44,0.383],[0.437,0.33],[0.313,0.328],[0.285,0.333],[0.283,0.488],[0.303,0.498],[0.328,0.555],[0.35,0.585],[0.37,0.585],[0.385,0.578],[0.383,0.54],[0.418,0.493]] },
      { W: 0.027, pts: [[0.457,0.33],[0.7,0.33],[0.713,0.335],[0.713,0.433],[0.71,0.437],[0.647,0.43],[0.603,0.438],[0.593,0.445],[0.598,0.495],[0.597,0.555],[0.62,0.612]] },
      { W: 0.023, pts: [[0.536,0.487],[0.527,0.502],[0.52,0.593],[0.543,0.628],[0.547,0.64],[0.535,0.702],[0.54,0.707],[0.585,0.717],[0.603,0.662],[0.605,0.645],[0.633,0.623],[0.645,0.618],[0.67,0.617],[0.723,0.621]] },
      { W: 0.024, pts: [[0.474,0.625],[0.468,0.692],[0.452,0.735],[0.402,0.733],[0.37,0.742],[0.337,0.737],[0.32,0.747],[0.268,0.749]] },
      { W: 0.027, pts: [[0.447,0.633],[0.438,0.69],[0.432,0.7],[0.375,0.71],[0.325,0.703],[0.296,0.725]] },
      { W: 0.027, pts: [[0.629,0.447],[0.625,0.548],[0.638,0.58],[0.648,0.588],[0.723,0.59]] },
      { W: 0.027, pts: [[0.268,0.571],[0.3,0.573],[0.313,0.585],[0.343,0.642],[0.437,0.638]] },
      { W: 0.027, pts: [[0.277,0.732],[0.28,0.693],[0.312,0.672],[0.333,0.67],[0.375,0.677],[0.421,0.667]] },
      { W: 0.023, pts: [[0.498,0.465],[0.498,0.53],[0.492,0.572],[0.487,0.577],[0.47,0.577],[0.444,0.605]] },
      { W: 0.026, pts: [[0.466,0.621],[0.483,0.608],[0.493,0.61],[0.513,0.637],[0.513,0.66],[0.5,0.707]] },
      { W: 0.027, pts: [[0.567,0.515],[0.573,0.592],[0.55,0.612]] },
      { W: 0.024, pts: [[0.351,0.615],[0.41,0.608],[0.443,0.62],[0.465,0.613]] },
      { W: 0.023, pts: [[0.601,0.605],[0.578,0.63],[0.575,0.657],[0.561,0.698]] },
      { W: 0.027, pts: [[0.642,0.461],[0.723,0.468]] } ] },
    bloque: { w: 1.000, h: 1.333, trazos: [
      { W: 0.067, pts: [[0.656,0.849],[0.677,0.76],[0.67,0.638],[0.562,0.625],[0.375,0.653]] },
      { W: 0.070, pts: [[0.182,0.546],[0.322,0.562],[0.323,0.722],[0.377,0.738],[0.396,0.901]] },
      { W: 0.057, pts: [[0.5,0.334],[0.143,0.345],[0.133,0.367],[0.142,0.535],[0.133,0.543],[0.067,0.545],[0.035,0.628]] },
      { W: 0.070, pts: [[0.759,0.73],[0.748,0.892],[0.725,0.903],[0.587,0.907],[0.493,0.893],[0.48,0.883],[0.466,0.752]] },
      { W: 0.066, pts: [[0.724,0.69],[0.905,0.702],[0.933,0.817],[0.931,0.921]] },
      { W: 0.053, pts: [[0.927,0.329],[0.685,0.342],[0.584,0.33]] },
      { W: 0.050, pts: [[0.657,0.472],[0.91,0.482],[0.936,0.643]] },
      { W: 0.060, pts: [[0.542,0.313],[0.54,0.412],[0.525,0.445],[0.428,0.457],[0.41,0.468],[0.406,0.597]] },
      { W: 0.077, pts: [[0.191,0.71],[0.228,0.793],[0.302,0.82],[0.302,0.947]] },
      { W: 0.063, pts: [[0.615,0.37],[0.595,0.55],[0.459,0.565]] },
      { W: 0.053, pts: [[0.252,0.597],[0.238,0.665],[0.017,0.676]] },
      { W: 0.073, pts: [[0.831,0.729],[0.845,0.868]] },
      { W: 0.047, pts: [[0.205,0.605],[0.098,0.611]] },
      { W: 0.064, pts: [[0.898,0.365],[0.915,0.443]] } ] },
    travesia: { w: 1.000, h: 1.352, trazos: [
      { W: 0.087, pts: [[0.451,0.225],[0.405,0.287],[0.415,0.395],[0.575,0.493],[0.585,0.793],[0.507,0.843],[0.187,0.878],[0.107,0.863],[0.041,0.896]] },
      { W: 0.090, pts: [[0.302,0.2],[0.325,0.442],[0.343,0.467],[0.455,0.52],[0.477,0.56],[0.475,0.743],[0.18,0.785],[0.007,0.734]] },
      { W: 0.092, pts: [[0.998,0.417],[0.91,0.485],[0.842,0.667],[0.69,0.688],[0.688,0.817],[0.63,0.905],[0.638,1.013],[0.607,1.185],[0.523,1.257]] },
      { W: 0.088, pts: [[0.472,0.065],[0.497,0.32],[0.522,0.35],[0.657,0.417],[0.673,0.583],[0.782,0.575],[0.85,0.413],[0.987,0.357]] },
      { W: 0.087, pts: [[0.535,0.153],[0.985,0.153]] },
      { W: 0.087, pts: [[0.987,1.175],[0.71,1.177],[0.623,1.238]] },
      { W: 0.087, pts: [[0.257,0.156],[0.425,0.152]] } ] }
  };

  // ── El modelo PASEO: un camino que rellena, cortado en piezas con codo ───────
  //
  // El bloque (referencia 2), construido como lo haría la mano según el autor: un
  // trazo primero, y el siguiente nace de él. Una silueta sobre una rejilla de paso
  // W + g; un paseo que no se cruza recorre las celdas —la ESPINA, larga, primero;
  // los demás crecen por los dos cabos—, y se corta en piezas de 3–6 celdas (una de
  // cada cuatro de 7–10) elegidas para que cada pieza lleve un codo y se trabe con
  // la vecina. Una de cada dos piezas saca una RAMA perpendicular de 2–4 celdas,
  // fundida con el tronco (lo que el autor vio en la referencia 2). Una ventana
  // grande se abre antes de pasear, descentrada hacia el lado ABIERTO del cuerpo,
  // donde además se retiran más piezas: un lado denso y otro con aire. Al final la
  // mano: un campo lento común curva todo a la vez, cada pieza gira ±3° y cada
  // vértice se desvía ±0,08 W (ángulos de unos 82–98°, y ninguna recta exacta).
  //
  // Las reglas del autor que esto cumple por construcción: grosor homogéneo,
  // esquinas vivas, NUNCA un giro de 180° (el giro que repetiría el lado del
  // anterior no existe como opción), y el margen entre vecinas igual en todo el
  // cuadro, que es la rejilla.
  const DESVIO = 0;                        // × W, desvío por vértice: 0 (abría los márgenes en cuña)
  const PASEO = {
    bloque: { ancho: [0.062, 0.075], gam: [0.09, 0.13], celdas: [90, 120], cobertura: [0.3, 0.42], aspect: [1.3, 1.55],
              racha: [1, 3], rachaE: [2, 4], trozo: [5, 11], lleno: 0.97, retira: 0.02, rama: 0.4, ventanas: [1, 3], hueco: true, bifurca: [2, 4], zigzag: [7, 16], zigzag2: [4, 10], zigCero: 0.06, cruza: 0.4, ladeo: [0.2, 0.3], papel: { pequena: 0.3, media: 0.7 } },
    // TRABADO (vuelta 98; familia A de las referencias). El bloque denso de piezas gruesas no sale del cauce —se probó
    // (`denso`): sus cauces se guardan anchura y media unos de otros y nunca llegan a trabarse—; sale del paseo por celdas,
    // que es el que garantiza el encaje. Es el `bloque` de siempre (silueta libre, rejilla cizallada por bandas: de ahí sus
    // oblicuas) con las medidas del macizo: banda gruesa, pocas piezas y largas, tope de nueve.
    trabado: { ancho: [0.07, 0.084], gam: [0.08, 0.11], celdas: [58, 78], cobertura: [0.36, 0.46], aspect: [0.95, 1.3],
               racha: [2, 4], rachaE: [3, 6], trozo: [6, 12], lleno: 0.985, retira: 0, rama: 0.3, ventanas: [1, 3], hueco: true, bifurca: [1, 2], cruza: 0, ladeo: [0.06, 0.16], caja: true, aspectoFijo: true, materiaMin: 0.55, ventanaMax: 0.055, borde: 0, boca: 0.5, cabos: 0.8, mano: 2.5, deriva: 0.5, escuadra: [-2, 3], tope: 11, dentro: true, anchoVar: [0.62, 1], gubia: true, papel: { pequena: 0.4, media: 0.6 } },
    // CORTE (7 de diciembre de 2026, solo laboratorio). El bloque denso NO es un reparto de barras: es una masa que se
    // CORTA. El paseo de siempre camina la silueta y luego trocea lo andado, y de ahí salen barras rectas con aire entre
    // ellas. Aquí la silueta se reparte entera en pocas piezas LARGAS Y DOBLADAS (`cortar`): cada pieza es una ele, una
    // ese o una u; la línea blanca es la incisión entre dos piezas, no un hueco. Banda gruesa, canal de pelo, pocas celdas.
    corte: { ancho: [0.086, 0.1], gam: [0.19, 0.24],   /* (vuelta 153: el blanco entre piezas medido en la referencia, 12 px de 56: 0,21) */ celdas: [42, 58], cobertura: [0.36, 0.46], aspect: [0.9, 1.25],
             racha: [2, 4], rachaE: [3, 6], trozo: [6, 12], lleno: 0.985, retira: 0, rama: 0, ventanas: [0, 2], hueco: true, bifurca: [1, 2], cruza: 0, ladeo: [0.06, 0.16], caja: true, aspectoFijo: true, materiaMin: 0.55, ventanaMax: 0.15, borde: 0, boca: 0.6, cabos: 0.9, mano: 2.5, deriva: 0, escuadra: [-2, 3], tope: 12, dentro: true, anchoVar: [1, 1], gubia: false, corte: true, largoC: [4, 8], largoMayor: [11, 16], muerde: [2, 5], jogC: 0.85, jogF: [0.3, 0.5], zigzag: [10, 18], zigzag2: [10, 18], zigCero: 0.1, zigAlto: [2, 4], anchoTilt: true, zigMezcla: true, papel: { pequena: 0.4, media: 0.6 } },
    // MACIZO (diciembre de 2026, solo laboratorio): el bloque con tres reglas más —
    // tope de trazos, una ventana que manda y contorno a eje—. Mismo paseo, mismos mandos.
    macizo: { ancho: [0.09, 0.104], gam: [0.07, 0.10], celdas: [40, 56], cobertura: [0.38, 0.48], aspect: [0.8, 1.5],
              racha: [2, 4], rachaE: [3, 5], trozo: [5, 10], lleno: 0.985, retira: 0, rama: 0, ventanas: [0, 1], hueco: true, bifurca: [1, 2],
              cruza: 0, ladeo: [0.16, 0.26], caja: true, tope: 7, borde: 0, boca: 0.4, cabos: 0.7, mano: 2.5, deriva: 0.5, escuadra: [-2, 3], papel: { pequena: 0.35, media: 0.65 } },   /* (sin zigzag: las bandas inclinadas del bloque metían escalones en diagonal y la caja dejaba de leerse a eje) */
    haz:    { ancho: [0.065, 0.085], gam: [0.1, 0.14], celdas: [60, 80], cobertura: [0.28, 0.38], aspect: [0.95, 1.25],
              // (vuelta 60: el haz no tiene referencia propia, pero salía en una de cada seis obras del
              // sorteo con todo lo que se ha ido corrigiendo en los demás —a escuadra, tiradas largas
              // paralelas, gemelos—. Recibe las mismas reglas: lleno, inclinación por bandas en los dos
              // ejes, bifurcación por fusión y la pasada de gemelos. Conserva lo suyo: tiradas largas.)
              racha: [3, 7], rachaE: [6, 12], trozo: [5, 10], lleno: 0.93, retira: 0.04, rama: 0.35, ventanas: [0, 2], hueco: true, bifurca: [1, 3],
              zigzag: [7, 16], zigzag2: [4, 10], zigCero: 0.06, papel: { pequena: 0.3, media: 0.7 } },
    // las otras dos referencias con el mismo motor, para probar: trazo fino y muchas
    // celdas (recinto), trazo gordo, pocas celdas y siempre borde (travesía)
    // RECINTO (referencia 1): trazo fino, un MARCO en u de tres lados como espina y
    // dentro meandros largos (8–20 celdas) que cuelgan de la pared de enfrente y
    // fluyen hacia el lado abierto. Sin ventanas ni bahía: el aire es lo que el marco
    // no llena. La silueta es rectangular.
    // (vuelta 50: menos celdas y más gordas, piezas más largas: el calco tiene 14 trazos de 7,4 W de mediana)
    recinto:  { ancho: [0.031, 0.038], gam: [0.13, 0.17], celdas: [150, 200], cobertura: [0.07, 0.11], aspect: [0.85, 1.1],
                racha: [1, 3], rachaE: [10, 18], trozo: [7, 14], lleno: 0.93, retira: 0.02, rama: 0.15, ventanas: [0, 1], hueco: true, zonas: true, zigzag: [20, 30], zigAlto: [2, 3], zigCero: 0.1, zigzag2: [5, 12],   /* (vuelta 58; el autor: la barra «puede ir inclinada, aunque si toca el borde del cuadro o sale o paraleliza con el borde». Las horizontales se inclinan por bandas en todo el recinto, barra incluida, sin la rampa que comprimía las filas y daba solapes.) */
                bifurca: [1, 3], borde: 0, marco: true, ladeo: [0.22, 0.34], papel: { pequena: 0.3, media: 0.7 } },
    // CERCADO (diciembre de 2026, solo laboratorio): el recinto con las reglas del macizo —
    // banda más gruesa, menos piezas y más largas, sin zigzag ni celdas sueltas—. Mismo
    // marco y un vacío tallado dentro, grande: el marco rodea la caja y el recinto es lo que encierra.
    // (Con las `zonas` del recinto el marco quedaba en mástil sobre una losa: sin vacío envuelto.)
    cercado:  { ancho: [0.058, 0.068], gam: [0.10, 0.14], celdas: [46, 64], cobertura: [0.24, 0.32], aspect: [0.9, 1.3],
                racha: [5, 9], rachaE: [10, 18], trozo: [10, 16], lleno: 0.97, retira: 0, rama: 0, ventanas: [0, 0], hueco: true,
                bifurca: [1, 2], borde: 0, marco: true, caja: true, tope: 10, pliego: 0.6, ladeo: [0.14, 0.22], ventanaMax: 0.32, deriva: 0.45, mano: 2, papel: { pequena: 0.35, media: 0.65 } },   /* (sin `escuadra`: el marco va liso y el haz cizallado se le echaba encima: solape en 4 de 360) */
    // TRAVESÍA (referencia 3), medida en su calco: tramos rectos de 5–14 anchuras y
    // quiebros de 25–55° encadenados, bifurcación a mitad de camino, y el margen del
    // pliego como salida o barrera. No es una rejilla ortogonal: es una rejilla de
    // PARALELOGRAMOS de ángulo abierto (`oblicua`), con giros solo hacia la diagonal
    // abierta, así cada quiebro mide ese ángulo. Pocos trazos, largos, y el cuerpo
    // pasado de dos bordes.
    // Medido otra vez en su calco (referencia a referencia): tramos de 1–5 W, 4–5
    // quiebros por trazo de 25–90° EN LOS DOS SENTIDOS (dos del mismo lado seguidos
    // hacen una curva de 90 en dos pasos), y rumbos que cambian: no son dos
    // direcciones fijas. La rejilla de paralelogramos daba bandas paralelas en
    // cursiva; vuelve la ortogonal con cizalla FUERTE y de onda larga (un codo de 90
    // de la rejilla se abre en dos quiebros suaves), rachas de 1–4 celdas, trazos de
    // 10–18 celdas, 4–6 por obra, bifurcaciones largas.
    // (Se probó volver a la rejilla ortogonal con cizalla fuerte y pocos trazos: sin
    // oblicuidad la travesía vuelve a leerse como tuberías. Queda la oblicua.)
    travesia: { ancho: [0.1, 0.125], gam: [0.06, 0.09], celdas: [40, 60], cobertura: [0.3, 0.42], aspect: [0.9, 1.2],
                racha: [3, 7], rachaE: [6, 12], trozo: [9, 20], lleno: 0.55, retira: 0.05, rama: 0.8, ventanas: [0, 0], borde: 1, oblicua: [52, 70], cruza: 0.6 },
  };
  function tramarPaseo(rng, fw, fh, tipo, params) {
    const O = PASEO[tipo] || PASEO.bloque;
    const TRAV = !!(O.travesia || O.oblicua);   // la gramática de la travesía (pliego entero, bordes, pocos trazos largos)
    const S = min(fw, fh), rr = v => rng.range(v[0], v[1]);
    let W = params.ancho ? S * W_MAX * params.ancho : S * rr(O.ancho);
    // el cercado crece con el pliego: en apaisado se quedaba del tamaño del cuadrado inscrito (0,24 del papel).
    // Solo en apaisado: en vertical, con la banda más ancha, dos tintas llegaban a pisarse (2 de 240).
    // Crecen a la vez la caja y la banda, para que sea la misma obra más grande y no una con más piezas.
    const kPliego = O.pliego && fw > fh ? Math.pow(fw * fh / (S * S), O.pliego) : 1; W *= Math.sqrt(kPliego);
    const gam = params.canal ? params.canal : rr(O.gam);
    let g = W * gam, P = W + g;
    const nCel = params.trazos ? params.trazos * 6 : rng.int(O.celdas[0], O.celdas[1]);
    const cob = params.cobertura != null ? params.cobertura : rr(O.cobertura);
    const recto = params.recto != null ? params.recto : 0.62;
    // 1. la silueta: un blob de radios suavizados, más ancho que alto, que cabe en el pliego
    const nR = rng.int(9, 12), base = []; for (let i = 0; i < nR; i++) base.push(rng.range(0.55, 1.45));
    const sm = base.map((v, i) => (base[(i + nR - 1) % nR] + 2 * v + base[(i + 1) % nR]) / 4);
    const aspect = rr(O.aspect) * (O.aspectoFijo ? 1 : O.caja ? (fw > fh ? 1.25 : fw < fh ? 0.68 : 1) : (fw > fh ? 1.1 : fw < fh ? 0.9 : 1)), areaObj   /* (la caja sigue al pliego: en vertical se componía casi cuadrada y no usaba la altura) */ = cob * S * S * kPliego / 0.62;
    let a0 = 0; for (let i = 0; i < nR; i++) a0 += 0.5 * sm[i] * sm[(i + 1) % nR] * Math.sin(2 * Math.PI / nR) * aspect;
    const R0 = Math.sqrt(areaObj / a0);
    const cx = fw / 2 + rng.range(-0.04, 0.04) * S, cy = fh / 2 + rng.range(-0.04, 0.04) * S, rot0 = rng.range(-0.25, 0.25);
    let Rf = R0; { let ext = 0; for (let i = 0; i < nR; i++) { const th = rot0 + i * 2 * Math.PI / nR;
      ext = max(ext, abs(Math.cos(th) * sm[i] * aspect) / max(0.05, min(cx, fw - cx) / S - MARGEN - 0.01), abs(Math.sin(th) * sm[i]) / max(0.05, min(cy, fh - cy) / S - MARGEN - 0.01)); } Rf = min(R0, S / ext); }
    Rf *= 1.08;   // lo que se llevan las bahías
    const sil = []; for (let i = 0; i < nR; i++) { const th = rot0 + i * 2 * Math.PI / nR; sil.push({ x: cx + Math.cos(th) * Rf * sm[i] * aspect, y: cy + Math.sin(th) * Rf * sm[i] }); }
    // EL LÍMITE ES EL PROTAGONISTA (Chillida, 1988). La silueta se decide antes de
    // rellenar, y no es un blob: lleva ENTRANTES profundos —bahías rectangulares de
    // 1–2 anchuras de boca y 2–4 de fondo— por el lado abierto, y un saliente por el
    // denso. Es lo que hace que la referencia 2 tenga el contorno «a mordiscos» y no
    // redondo. Se guardan como rectángulos que `inside` descuenta o añade.
    const bahias = [], salientes = [];
    if (TRAV) { sil.length = 0; const m2 = -P * 1.5; sil.push({ x: m2, y: m2 }, { x: fw - m2, y: m2 }, { x: fw - m2, y: fh - m2 }, { x: m2, y: fh - m2 }); }
    else if (O.marco || O.caja) { const bx0 = min(...sil.map(q => q.x)), bx1 = max(...sil.map(q => q.x)), by0 = min(...sil.map(q => q.y)), by1 = max(...sil.map(q => q.y)); sil.length = 0; sil.push({ x: bx0, y: by0 }, { x: bx1, y: by0 }, { x: bx1, y: by1 }, { x: bx0, y: by1 }); }
    else { const nB = 1, bx0 = min(...sil.map(q => q.x)), bx1 = max(...sil.map(q => q.x)), by0 = min(...sil.map(q => q.y)), by1 = max(...sil.map(q => q.y));
      // la bahía nunca parte el cuerpo: su fondo no pasa del 40 % del cuerpo en ese eje
      for (let b = 0; b < nB; b++) { const lado = rng.int(0, 3), boca = P * rng.range(1.2, 2.2), fondo = min(P * rng.range(1.8, 2.8), 0.35 * (lado % 2 === 0 ? by1 - by0 : bx1 - bx0)), u = rng.range(0.25, 0.75);
        if (lado === 0) bahias.push({ x0: bx0 + (bx1 - bx0) * u - boca / 2, x1: bx0 + (bx1 - bx0) * u + boca / 2, y0: by0 - P, y1: by0 + fondo });
        else if (lado === 2) bahias.push({ x0: bx0 + (bx1 - bx0) * u - boca / 2, x1: bx0 + (bx1 - bx0) * u + boca / 2, y0: by1 - fondo, y1: by1 + P });
        else if (lado === 1) bahias.push({ x0: bx1 - fondo, x1: bx1 + P, y0: by0 + (by1 - by0) * u - boca / 2, y1: by0 + (by1 - by0) * u + boca / 2 });
        else bahias.push({ x0: bx0 - P, x1: bx0 + fondo, y0: by0 + (by1 - by0) * u - boca / 2, y1: by0 + (by1 - by0) * u + boca / 2 }); }
      if (rng.bool(0.6)) { const lado = rng.int(0, 3), ancho = P * rng.range(1.2, 2.2), largo = P * rng.range(1.5, 3), u = rng.range(0.25, 0.75);
        if (lado === 0) salientes.push({ x0: bx0 + (bx1 - bx0) * u - ancho / 2, x1: bx0 + (bx1 - bx0) * u + ancho / 2, y0: by0 - largo, y1: by0 + P });
        else if (lado === 2) salientes.push({ x0: bx0 + (bx1 - bx0) * u - ancho / 2, x1: bx0 + (bx1 - bx0) * u + ancho / 2, y0: by1 - P, y1: by1 + largo });
        else if (lado === 1) salientes.push({ x0: bx1 - P, x1: bx1 + largo, y0: by0 + (by1 - by0) * u - ancho / 2, y1: by0 + (by1 - by0) * u + ancho / 2 });
        else salientes.push({ x0: bx0 - largo, x1: bx0 + P, y0: by0 + (by1 - by0) * u - ancho / 2, y1: by0 + (by1 - by0) * u + ancho / 2 }); } }
    if (O.caja) { const bx0 = sil[0].x, bx1 = sil[1].x, by0 = sil[0].y, by1 = sil[2].y;
      const rectLado = (lado, ancho, largo, u, fuera) => { const a = fuera ? -largo : -P, b = fuera ? P : largo;
        return lado === 0 ? { x0: bx0 + (bx1 - bx0) * u - ancho / 2, x1: bx0 + (bx1 - bx0) * u + ancho / 2, y0: by0 + a, y1: by0 + b }
             : lado === 2 ? { x0: bx0 + (bx1 - bx0) * u - ancho / 2, x1: bx0 + (bx1 - bx0) * u + ancho / 2, y0: by1 - b, y1: by1 - a }
             : lado === 1 ? { x0: bx1 - b, x1: bx1 - a, y0: by0 + (by1 - by0) * u - ancho / 2, y1: by0 + (by1 - by0) * u + ancho / 2 }
             : { x0: bx0 + a, x1: bx0 + b, y0: by0 + (by1 - by0) * u - ancho / 2, y1: by0 + (by1 - by0) * u + ancho / 2 }; };
      const lm = rng.int(0, 3);
      // la muesca: en una esquina o en mitad del lado. Con poca MATERIA (vuelta 85) son más y más hondas —mordiscos
      // por lados distintos—; con mucha, casi ninguna. El cercado no entra: su marco no se muerde.
      const mat = O.marco || params._relleno == null ? 0.6 : params._relleno;
      const nBah = mat > 0.75 ? (rng.bool(0.25) ? 1 : 0) : mat > 0.45 ? (rng.bool(0.6) ? 1 : 0) : mat > 0.25 ? 1 : 2, kB = 1 + max(0, 0.6 - mat) * 0.9;   /* (tres mordiscos a 1,7 dejaban trozos sueltos y alguna hoja vacía) */
      for (let k = 0; k < nBah; k++) bahias.push(rectLado((lm + k) % 4, P * rng.range(1.1, 2.6) * kB, P * rng.range(1.2, 2.4) * kB, rng.bool(0.5) ? rng.range(0.05, 0.25) : rng.range(0.3, 0.7), false));
      const nSal = O.cabos ? (rng.bool(O.cabos) ? (rng.bool(0.4) ? 2 : 1) : 0) : (rng.bool(0.45) ? 1 : 0), l0 = rng.int(1, 3);
      for (let k = 0; k < nSal; k++) salientes.push(rectLado((lm + l0 + k * 2) % 4, P * rng.range(1.0, 1.2), P * rng.range(O.cabos ? 2.2 : 1.6, O.cabos ? 4.6 : 3.2), k ? rng.range(0.05, 0.3) : rng.range(0.55, 0.95), true)); }          // la pieza que sale
    const enRect = (r, x, y) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1;
    { let A = 0; for (let i = 0; i < sil.length; i++) { const a = sil[i], b = sil[(i + 1) % sil.length]; A += a.x * b.y - b.x * a.y; } A = abs(A) / 2;
      // si en la silueta caben menos celdas de las pedidas, la anchura baja hasta que quepan
      const Pmax = Math.sqrt(A * 0.92 / nCel), Wmin = S * O.ancho[0] * 0.9; if (P > Pmax) { P = max(Pmax, Wmin * (1 + gam)); W = P / (1 + gam); g = W * gam; } }
    // EL MARGEN DEL PLIEGO (el autor): a veces es SALIDA —el trazo sigue y el borde lo
    // corta— y a veces BARRERA —el trazo llega hasta él y gira en línea con el canto—.
    // No siempre, pero que exista. Sobre la rejilla: la silueta se empuja hasta
    // pasarse de uno a tres bordes; en un borde de salida las celdas siguen un paso
    // más allá del canto, y en uno barrera acaban en la fila a una anchura del canto,
    // así que el paseo, sin celda delante, gira y corre por esa fila.
    const pBorde = params.borde != null ? params.borde : (O.borde != null ? O.borde : 0.45);
    const bordes = {};   // 'arriba' | 'abajo' | 'izq' | 'der' → 'sale' | 'barrera'
    const mB0 = W * 1.15;
    if (rng.bool(pBorde)) {
      const lados = ['arriba', 'der', 'abajo', 'izq'], nB = TRAV ? 2 : rng.bool(0.65) ? 1 : 2;
      for (let k = 0; k < nB; k++) { const l = lados.splice(rng.int(0, lados.length - 1), 1)[0]; bordes[l] = TRAV ? (k === 0 ? 'sale' : rng.bool(0.6) ? 'sale' : 'barrera') : rng.bool(0.5) ? 'sale' : 'barrera'; }
      // dos salidas a la vez empujan el cuerpo a una esquina: la segunda es barrera
      const ks = Object.keys(bordes); if (!TRAV && ks.length === 2 && bordes[ks[0]] === 'sale' && bordes[ks[1]] === 'sale') bordes[ks[1]] = 'barrera';
      // empujar la silueta hasta pasarse de esos bordes
      let x0s = 1e9, y0s = 1e9, x1s = -1e9, y1s = -1e9; for (const q of sil) { x0s = min(x0s, q.x); y0s = min(y0s, q.y); x1s = max(x1s, q.x); y1s = max(y1s, q.y); }
      // hasta dónde llega la silueta por ese borde: una SALIDA se pasa del canto (y la
      // tinta se corta); una BARRERA llega justo a la fila barrera, no más allá, porque
      // lo que se pasa se pierde y el cuerpo se quedaba en la mitad de celdas
      const mas = m => m === 'sale' ? P * rng.range(0.9, 1.7) : -(mB0 - 0.4 * P);
      let dx = 0, dy = 0;
      if (bordes.izq) dx = -(x0s + mas(bordes.izq)); if (bordes.der) dx = fw - x1s + mas(bordes.der); if (bordes.arriba) dy = -(y0s + mas(bordes.arriba)); if (bordes.abajo) dy = fh - y1s + mas(bordes.abajo);
      // dos bordes opuestos estiraban la silueta al pliego entero (222 celdas finas): se queda uno
      if (bordes.izq && bordes.der) { delete bordes[rng.bool(0.5) ? 'izq' : 'der']; dx = bordes.izq ? -(x0s + mas(bordes.izq)) : fw - x1s + mas(bordes.der); }
      if (bordes.arriba && bordes.abajo) { delete bordes[rng.bool(0.5) ? 'arriba' : 'abajo']; dy = bordes.arriba ? -(y0s + mas(bordes.arriba)) : fh - y1s + mas(bordes.abajo); }
      if (!TRAV) for (const q of sil) { q.x += dx; q.y += dy; }
    }
    const insideSil = (x, y) => { let c = false; for (let i = 0, j = sil.length - 1; i < sil.length; j = i++) { const a = sil[i], b = sil[j]; if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
    const inside = (x, y) => (insideSil(x, y) && !bahias.some(r => enRect(r, x, y))) || salientes.some(r => enRect(r, x, y));
    // y lo que cada borde permite al centro de una celda
    const mB = mB0, mM = MARGEN * S + W / 2;
    const cabeBorde = (x, y) => {
      const lim = (modo, dist, fueraDist) => modo === 'sale' ? fueraDist > -1.2 * P : modo === 'barrera' ? dist >= mB : dist >= mM;
      return lim(bordes.izq, x, x) && lim(bordes.der, fw - x, fw - x) && lim(bordes.arriba, y, y) && lim(bordes.abajo, fh - y, fh - y); };
    // 2. la rejilla, girada unos grados (menos si hay borde: la fila barrera tiene que leerse paralela al canto)
    // LOS ÁNGULOS NO SON DE 90° (el autor). Medido en el calco de la referencia 2: las
    // horizontales van a ±8° y las verticales a 90 ± 12°, y los quiebros de 61 a 83°
    // (mediana 77), ABIERTOS en los dos sentidos de giro. No es una rejilla de
    // paralelogramos (se probó: todo se inclinaba como una cursiva y el cuerpo se
    // volvía un haz): es la rejilla ortogonal deformada por el campo lento, y en cada
    // quiebro el paseo elige, cuando puede, el lado que ese campo ABRE (una zeta se
    // abre entera si su brazo del medio se inclina hacia el lado bueno).
    // (con bandas, el giro del conjunto se queda en ±3°: más, y vuelven a inclinarse todos al mismo lado)
    const th = O.marco ? 0 : O.caja ? rng.range(-1, 1) * 1.5 * RAD : rng.range(-1, 1) * (Object.keys(bordes).length ? 2.5 : O.zigzag ? 3 : 8) * RAD;
    // EL SESGO (vuelta 51; el autor: «sigue todo horizontal o vertical»). Medido: en el calco 2
    // el codo típico mide 73° y solo el 10 % son a escuadra; aquí 88° y el 40 %. La rejilla deja
    // de ser de cuadrados: es de PARALELOGRAMOS de ángulo `sesgo`, hacia un lado o hacia el
    // otro, sin la gramática de la travesía que lleva `oblicua`.
    const ang = O.oblicua ? rng.range(O.oblicua[0], O.oblicua[1]) * RAD : O.sesgo ? (rng.bool(0.5) ? 1 : -1) * rng.range(90 - O.sesgo[1], 90 - O.sesgo[0]) * RAD + Math.PI / 2 : Math.PI / 2;
    const ux = Math.cos(th), uy = Math.sin(th), vx = Math.cos(th + ang), vy = Math.sin(th + ang), Pl = P / Math.sin(ang);
    let ox = rng.range(0, P), oy = rng.range(0, P);
    const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const N = Math.ceil(max(fw, fh) * 1.5 / P), cells = new Map(), key = (i, j) => i + ',' + j;
    const centro = (i, j) => ({ x: cx + ox + ux * (i * Pl) + vx * (j * Pl), y: cy + oy + uy * (i * Pl) + vy * (j * Pl) });
    let total = 0, enPliego = 0;
    for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) { const c = centro(i, j); if (!inside(c.x, c.y)) continue; total++; if (cabeBorde(c.x, c.y)) { cells.set(key(i, j), { i, j, used: false }); if (c.x >= 0 && c.y >= 0 && c.x <= fw && c.y <= fh) enPliego++; } }
    if (cells.size) {
      // el cuerpo va centrado en el pliego; con un borde, solo en el eje paralelo a ese
      // borde (en el otro, el borde manda)
      let sx = 0, sy = 0; for (const c of cells.values()) { const q = centro(c.i, c.j); sx += q.x; sy += q.y; }
      const bx = bordes.izq || bordes.der, by = bordes.arriba || bordes.abajo;
      if (!bx) ox += fw / 2 - sx / cells.size; if (!by) oy += fh / 2 - sy / cells.size; }
    if (Object.keys(bordes).length && enPliego < total * 0.7) {
      // el borde se comía más de un tercio del cuerpo (la silueta cayó en la esquina): sin borde
      for (const k of Object.keys(bordes)) delete bordes[k];
      cells.clear(); for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) { const c = centro(i, j); if (inside(c.x, c.y) && cabeBorde(c.x, c.y)) cells.set(key(i, j), { i, j, used: false }); } }
    const vacio = () => ({ trazos: [], W, g, D: P, cerco: 0, patas: 0, masaN: 0, masa: 0, objMasa: 0, mano: 0, ventanas: 0, pega: 1, recto, vibF: 0, conc: 0, relleno: 1,
      relCount: { paseo: 0 }, vibra: false, orto: true, travesia: false, halo: g, cierre: CIERRE_POR, rumbos: [0], modelo: 'paseo', pedidos: 0, ojos: [], ocupacion: 0,
      pasillos: 0, largoPas: 0, vert: 0, quiebros: 0, largoMax: 0, reparto: 0, sangrados: 0 });
    if (cells.size < 6) return vacio();
    // 2a. LAS ZONAS VACÍAS DEL RECINTO (vuelta 49). Apretar la rejilla como en el bloque llena
    // el marco entero: un laberinto, 68 % de ocupación y ninguna ventana. Al recinto le hacen
    // falta las dos cosas: la masa abajo y, arriba, el aire. Se quitan de la rejilla, antes de
    // caminarla, dos ventanas —la grande del lado que pesa y otra menor bajo la barra al otro
    // lado— dejando entre ellas un corredor por donde bajan las verticales, y una fila de
    // celdas junto al marco. Lo que queda es la zona densa, y se llena.
    let zon = null;
    if (O.zonas && cells.size) { let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; for (const c of cells.values()) { const q = centro(c.i, c.j); bx0 = min(bx0, q.x); bx1 = max(bx1, q.x); by0 = min(by0, q.y); by1 = max(by1, q.y); }
      const esp = rng.bool(0.5), m = 1.5 * P / (bx1 - bx0), mv = 1.5 * P / (by1 - by0);
      const u1 = rng.range(0.36, 0.46), v1 = rng.range(0.42, 0.55), u2 = u1 + rng.range(0.18, 0.28), v2 = rng.range(0.24, 0.38);
      for (const [k, c] of [...cells.entries()]) { const q = centro(c.i, c.j); let u = (q.x - bx0) / (bx1 - bx0); const v = (q.y - by0) / (by1 - by0); if (esp) u = 1 - u;
        if ((u > m && u < u1 && v > mv && v < v1) || (u > u2 && u < 1 - m && v > mv && v < v2)) cells.delete(k); }
      zon = { u1, u2, v1, v2, esp, bx0, bx1, by0, by1 }; }
    // 2b. el aire tiene forma: una ventana grande (a veces dos), descentrada hacia el lado abierto
    const interior = c => DIRS.every(([a, b]) => cells.has(key(c.i + a, c.j + b)));
    const nV = params.ventanas != null ? params.ventanas : rng.int(O.ventanas[0], O.ventanas[1]);
    const ladoAb = { ax: rng.bool(0.5) ? 'i' : 'j', sg: rng.bool(0.5) ? 1 : -1 };
    const coord = c => ladoAb.ax === 'i' ? c.i * ladoAb.sg : c.j * ladoAb.sg;
    const cs = [...cells.values()].map(coord).sort((a, b) => a - b), cmin = cs[0], cmax = cs[cs.length - 1];
    const abierto01 = c => (coord(c) - cmin) / max(1, cmax - cmin);
    // EL NÚCLEO (el autor: «hay un centro, y a partir de ahí empieza todo»): una celda
    // interior del lado denso. La espina pasa por él, las dos o tres piezas siguientes
    // nacen pegadas a él con rachas cortas —el nudo—, y lo demás se abre lejos, con
    // rachas largas, la ventana y las piezas retiradas. La densidad baja del centro
    // hacia fuera, que es lo que hace que se lea un centro.
    const dCheb = (a, b) => max(abs(a.i - b.i), abs(a.j - b.j));
    let nucleo = null; { let ints = [...cells.values()].filter(c => interior(c) && abierto01(c) < 0.5); if (!ints.length) ints = [...cells.values()];
      nucleo = ints[rng.int(0, ints.length - 1)]; }
    const dN = c => dCheb(c, nucleo);
    // CENTROS DE GRAVEDAD (el autor: «hay un sitio donde se concentra la gravedad, uno,
    // dos o tres; va dejando huecos y se aligera a medida que se aleja»). El núcleo
    // es el centro mayor; con probabilidad hay un segundo y un tercero, más flojos,
    // lejos del primero. La densidad de una celda es la suma de los campos, que caen
    // con la distancia (radio de 3–5 celdas). Decide dónde nacen los paseos, hasta
    // dónde se rellena y qué se retira.
    const centros = [{ c: nucleo, w: 1, r: TRAV ? 12 : rng.range(3, 5) }];
    { const nC = params.centros != null ? params.centros : (rng.bool(0.55) ? 1 : rng.bool(0.6) ? 2 : 3);
      const lejos = [...cells.values()].filter(c => dN(c) >= 5);
      for (let k = 1; k < nC && lejos.length; k++) { const c = lejos[rng.int(0, lejos.length - 1)]; centros.push({ c, w: rng.range(0.4, 0.75), r: rng.range(2.5, 4) }); } }
    const densidad = c => { let d = 0; for (const z of centros) { const q = dCheb(c, z.c) / z.r; d += z.w * max(0, 1 - q * q * 0.5); } return min(1, d); };
    // EL ESPACIO ENCERRADO ES LA FIGURA (Chillida en Zeihartu, según la Colección BBVA:
    // los negros «encajan como piezas de un puzle, atrapan y encierran espacios»). La
    // ventana no es un cuadrado de celdas que sobra: tiene forma propia —un rectángulo
    // largo de 1×3 a 2×5, o una ele de dos brazos— y se apoya en el núcleo por un
    // lado, para que la espina y el nudo la bordeen y la cierren.
    // LA VENTANA DEL MACIZO se talla antes de repartir las piezas, y es un vacío ENVUELTO:
    // un rectángulo de celdas con su anillo entero alrededor, para que lo cierre la tinta
    // y no quede en bahía. Elegirla entre candidatos (primer intento) solo la daba en la
    // mitad de las obras.
    let ventanaCaja = 0, bocaCaja = false;
    if (O.caja && !O.zonas && params.ventanas !== 0) { const cand = [];
      const rel = params._relleno != null ? params._relleno : 0.6, vMax = (O.ventanaMax || 0.2) * (1.9 - 1.5 * rel), tams = [[6, 5], [5, 6], [5, 5], [6, 4], [4, 6], [5, 4], [4, 5], [4, 4], [3, 5], [5, 3], [3, 4], [4, 3], [3, 3], [2, 4], [4, 2], [2, 3], [3, 2], [2, 2]].filter(([w, h]) => w * h <= cells.size * vMax);
      for (const [w, h] of tams) { for (const c of cells.values()) { let ok = true;
          for (let a = -1; a <= w && ok; a++) for (let b = -1; b <= h && ok; b++) if (!cells.has(key(c.i + a, c.j + b))) ok = false;
          if (ok) cand.push([c, w, h]); }
        if (cand.length >= 2) break; }
      if (cand.length) { const [c, w, h] = cand[rng.int(0, cand.length - 1)];
        for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) cells.delete(key(c.i + a, c.j + b)); ventanaCaja = w * h;
        // LA BOCA (vuelta 75): en parte de las obras el vacío de dentro sale al papel por un
        // pasillo de una celda, recto, hasta el canto más cercano. El recinto deja de ser un
        // ojo cerrado y pasa a ser un sitio con entrada. Solo sin marco (el cercado tiene el suyo).
        if (!O.marco && (params._boca != null ? params._boca : rng.bool(O.boca || 0))) { const lados = [];
          for (const [di, dj] of DIRS) { const i0 = di > 0 ? c.i + w : di < 0 ? c.i - 1 : c.i + rng.int(0, w - 1), j0 = dj > 0 ? c.j + h : dj < 0 ? c.j - 1 : c.j + rng.int(0, h - 1);
            let n = 0; while (cells.has(key(i0 + di * n, j0 + dj * n)) && n < 12) n++; if (n >= 1 && n <= 3) lados.push([i0, j0, di, dj, n]); }
          if (lados.length) { lados.sort((a, b) => a[4] - b[4]); const [i0, j0, di, dj, n] = lados[rng.int(0, min(1, lados.length - 1))];
            for (let k = 0; k < n; k++) cells.delete(key(i0 + di * k, j0 + dj * k)); bocaCaja = true; } } } }
    // LA DERIVA (vuelta 77): la masa no pesa igual en toda la caja. Por el lado abierto se
    // deshace en dedos: de cada dos filas se quita una, en el último tercio, y lo que queda
    // son patas de una celda con una celda de aire entre ellas. Denso a un lado, peine al otro.
    let derivaCaja = 0;
    if (O.caja && O.deriva && (params._deriva != null ? params._deriva : rng.bool(O.deriva))) { const hondo = rng.range(0.6, 0.74) - 0.16 * (0.6 - (params._relleno != null ? params._relleno : 0.6)), par = rng.int(0, 1);
      for (const [k, c] of [...cells.entries()]) { const t = ladoAb.ax === 'i' ? c.j : c.i;
        if (O.marco && !interior(c)) continue;   // con marco, la deriva no se come ni el marco ni el anillo del vacío: peina solo el haz
        if (abierto01(c) > hondo && ((t % 2) + 2) % 2 === par) { cells.delete(k); derivaCaja++; } } }
    // UNA SOLA MASA (vuelta 85): con poca materia los mordiscos podían dejar islas de celdas lejos del cuerpo,
    // que salían como trazos sueltos flotando en el papel. Se queda la componente mayor.
    if (O.caja && params._relleno != null) { const vistos = new Set(); let mayor = null;
      for (const k0 of cells.keys()) { if (vistos.has(k0)) continue; const comp = [k0], cola = [k0]; vistos.add(k0);
        while (cola.length) { const c = cells.get(cola.pop()); for (const [di, dj] of DIRS) { const k = key(c.i + di, c.j + dj); if (cells.has(k) && !vistos.has(k)) { vistos.add(k); comp.push(k); cola.push(k); } } }
        if (!mayor || comp.length > mayor.length) mayor = comp; }
      if (mayor && mayor.length < cells.size) { const q = new Set(mayor); for (const k of [...cells.keys()]) if (!q.has(k)) cells.delete(k); } }
    const formas = ['barra', 'ele', 'barra', 'rect'];
    for (let v = 0; v < nV; v++) { let ints = [...cells.values()].filter(interior); if (ints.length < 4) break;
      ints = ints.filter(c => abierto01(c) > 0.4 && dN(c) >= 2 && dN(c) <= 4); if (ints.length < 2) ints = [...cells.values()].filter(c => interior(c) && dN(c) >= 2); if (ints.length < 2) break;
      const c0 = ints[rng.int(0, ints.length - 1)], forma = formas[rng.int(0, formas.length - 1)], sw = rng.bool(0.5);
      const celdas = [];
      // (en una zona sin aire el hueco es un HUEQUILLO: `O.hueco` lo deja en dos a cuatro celdas)
      if (forma === 'barra') { const L = O.hueco ? rng.int(2, 3) : rng.int(4, 7); for (let m = 0; m < L; m++) celdas.push(sw ? [c0.i + m - (L >> 1), c0.j] : [c0.i, c0.j + m - (L >> 1)]); }
      else if (forma === 'rect') { const w = O.hueco ? rng.int(1, 2) : rng.int(2, 3), h = O.hueco ? 2 : rng.int(3, 5); for (let a2 = 0; a2 < (sw ? h : w); a2++) for (let b2 = 0; b2 < (sw ? w : h); b2++) celdas.push([c0.i + a2 - ((sw ? h : w) >> 1), c0.j + b2 - ((sw ? w : h) >> 1)]); }
      else { const L1 = O.hueco ? rng.int(2, 3) : rng.int(4, 6), L2 = O.hueco ? 2 : rng.int(3, 4), s1 = rng.bool(0.5) ? 1 : -1, s2 = rng.bool(0.5) ? 1 : -1;
        for (let m = 0; m < L1; m++) celdas.push(sw ? [c0.i + s1 * m, c0.j] : [c0.i, c0.j + s1 * m]);
        for (let m = 1; m < L2; m++) celdas.push(sw ? [c0.i, c0.j + s2 * m] : [c0.i + s2 * m, c0.j]); }
      for (const [i2, j2] of celdas) cells.delete(key(i2, j2)); }
    if (cells.size < 6) return vacio();
    // EL CAMPO LENTO: deforma la rejilla entera (ondas de 9–16 anchuras, amplitud
    // `ladeo` × W); el cizallamiento local abre los ángulos hasta unos 20° y las
    // paralelas siguen paralelas. Su jacobiano decide hacia qué lado gira el paseo.
    // (el autor: con el campo fuerte «parece que todo se hubiese deformado hacia la
    // izquierda, una curvatura de conjunto». Queda poco, y de onda corta: no es una
    // curvatura de la obra sino de cada tramo.)
    const ladeo = params.ladeo != null ? params.ladeo : rng.range(O.ladeo ? O.ladeo[0] : 0.2, O.ladeo ? O.ladeo[1] : 0.3);
    // (en el recinto las ondas son más cortas aún: el quiebro cambia de ángulo dentro del mismo trazo)
    const onda = O.marco ? [6, 10] : TRAV ? [8, 14] : [4, 7];
    const amp = ladeo * W, k1 = 2 * Math.PI / (rng.range(onda[0], onda[1]) * W), k2 = 2 * Math.PI / (rng.range(onda[0] + 1, onda[1] + 1) * W), f1 = rng.range(0, 6.28), f2 = rng.range(0, 6.28), f3 = rng.range(0, 6.28);
    // LA ESCUADRA ABIERTA (vuelta 86, solo con `escuadra`): la rejilla entera deja de ser ortogonal. Un cizallamiento
    // LINEAL —el mismo para todas las piezas— pone los dos ejes a 88–93° en vez de a 90. Es campo común: las
    // paralelas siguen paralelas y el margen igual, que es la regla del autor; por eso no hace falta más canal.
    // (El giro por pieza no llegaba: con el pelo que hay, una pieza de seis celdas no gira ni un grado sin comerse el canal.)
    const escD = O.escuadra ? rng.range(O.escuadra[0], O.escuadra[1]) * RAD : 0, escT = O.escuadra ? rng.range(0.2, 0.8) : 0, sA = Math.tan(escD * escT), sB = Math.tan(escD * (1 - escT));
    // CIZALLA PURA, no estiramiento: x se desplaza según y, e y según x. Así las
    // paralelas no se separan ni se juntan (el margen queda), solo se inclinan.
    const desp = q => {
      // coordenadas de rejilla (a lo largo de u, a lo largo de v)
      const a = (q.x - cx) * ux + (q.y - cy) * uy, b = (q.x - cx) * vx + (q.y - cy) * vy;
      // desplazamiento A a lo largo de u, que depende sobre todo de b (entre filas) y poco de a
      const dA = amp * Math.sin(k1 * b + f1) * (0.6 + 0.4 * Math.cos(k2 * 0.35 * a + f3)) + sA * b;
      const dB = amp * 0.7 * Math.sin(k2 * a + f2) * (0.6 + 0.4 * Math.cos(k1 * 0.35 * b + f1)) + sB * a;
      // EL ZIGZAG DE LA ZONA DENSA (vuelta 52; el autor: «veo mucho vertical y horizontal»). En
      // el calco 1 el 40 % de las secciones son oblicuas y aquí ninguna. La rejilla de la zona
      // se CIZALLA POR BANDAS: cada dos a cuatro filas se inclina a un lado, a la siguiente al
      // otro, y alguna se queda recta; las verticales pasan a ser zigzags y las horizontales
      // siguen siéndolo. Para que las oblicuas no se junten (la distancia entre dos verticales
      // cizalladas un ángulo θ baja a cos θ), toda la rejilla se ensancha 1/cos θ.
      return { x: q.x + ux * dA + vx * dB, y: q.y + uy * dA + vy * dB }; };

    let zig = null;
    // (vuelta 55; el autor: «todos tienden a inclinarse hacia el mismo sitio… como si todos
    // estuviesen a 90 y de repente hayan girado un poco hacia la izquierda». Medido con
    // `inclinacion.js`: en el calco 2 la mitad de los trazos se inclina a cada lado y varían
    // 9° entre sí; con la rejilla sesgada entera, el 99 % al mismo lado y 2,7°. El sesgo
    // global se quita: la inclinación va POR BANDAS, a un lado, al otro o ninguna, también
    // fuera del recinto, y en los dos ejes.)
    if (O.zigzag) { let aMin = 1e9, bMin = 1e9; for (const c of cells.values()) { const q = centro(c.i, c.j); aMin = min(aMin, (q.x - cx) * ux + (q.y - cy) * uy); bMin = min(bMin, (q.x - cx) * vx + (q.y - cy) * vy); }
      const th = rng.range(O.zigzag[0], O.zigzag[1]) * RAD, t = Math.tan(th), bz = zon ? zon.by0 + min(zon.v1, zon.v2) * (zon.by1 - zon.by0) - cy : bMin - P * rng.range(0.5, 2.5);
      zig = { b: [bz], z: [0], s: [], esc: 1 / Math.cos(th) }; let sg = rng.bool(0.5) ? 1 : -1, zc = 0;
      // (vuelta 57: el alto de las bandas y cuántas quedan sin inclinar van por tipo)
      const zA = O.zigAlto || [2, 4], zC = O.zigCero != null ? O.zigCero : 0.22;
      // LA MEZCLA DE LA REFERENCIA (vuelta 153, `zigMezcla`). Medido en los dos bloques de referencia (orient.py, por largo de filo):
      // un tercio de los filos a menos de 2° del eje, un cuarto a 2–5°, un quinto a 5–10° y un 15 % a 10–20° (mediana 3,6°). Con un
      // solo ángulo por obra, todas las bandas inclinadas iban igual de inclinadas (mediana 8,4°, tres cuartos a 5–20°): era otra
      // uniformidad. Con la mezcla, cada banda saca el suyo.
      const angM = () => { const r = rng.range(0, 1), a = r < 0.35 ? rng.range(0, 2) : r < 0.6 ? rng.range(2, 5) : r < 0.82 ? rng.range(5, 10) : rng.range(10, 18); return Math.tan(a * RAD); };
      for (let bb = bz, n = 0; n < 16; n++) { const h = P * rng.int(zA[0], zA[1]), sl = rng.bool(zC) ? 0 : (abs(zc) > 1.2 * P ? -Math.sign(zc) : sg) * (O.zigMezcla ? angM() : t); zig.s.push(sl); zc += sl * h; bb += h; zig.b.push(bb); zig.z.push(zc); if (sl) sg = -Math.sign(sl); }
      zig.s.push(0);
      const th2 = rng.range(O.zigzag2[0], O.zigzag2[1]) * RAD, t2 = Math.tan(th2), a0 = zon ? zon.bx0 - cx - 2 * P : aMin - P * rng.range(0.5, 2.5); zig.conRampa = false;
      zig.a = [a0]; zig.za = [0]; zig.sa = []; let sg2 = rng.bool(0.5) ? 1 : -1, zc2 = 0;
      for (let aa = a0, n = 0; n < 14; n++) { const w = P * rng.int(2, 5), sl = rng.bool(O.zigCero != null ? O.zigCero : 0.3) ? 0 : (abs(zc2) > 0.9 * P ? -Math.sign(zc2) : sg2) * (O.zigMezcla ? angM() : t2); zig.sa.push(sl); zc2 += sl * w; aa += w; zig.a.push(aa); zig.za.push(zc2); if (sl) sg2 = -Math.sign(sl); }
      zig.sa.push(0);
      // con las dos cizallas a la vez el margen ya no se conserva solo con 1/cos de cada una: las
      // dos escalas se suben juntas hasta que la distancia entre dos oblicuas vecinas, en el peor
      // caso (las dos inclinaciones del mismo signo), vuelve a ser la de la rejilla
      let e1 = 1 / Math.cos(th), e2 = 1 / Math.cos(th2); for (let n = 0; n < 60 && (e1 * e2 - t * t2 < hypot(t, e2) || e1 * e2 - t * t2 < hypot(t2, e1)); n++) { e1 *= 1.004; e2 *= 1.004; }
      zig.esc = e1; zig.escB = e2; if (O.anchoTilt) { zig.esc = 1; zig.escB = 1; } }   // (con `anchoTilt` la rejilla no se ensancha: la inclinación la absorbe la anchura)
    // la inclinación por bandas, aparte del campo: NO se atenúa junto al contorno (el campo sí).
    // Atenuada a medias, el ensanche que conserva el margen quedaba a medias y las bandas se
    // pisaban (45 de 50 bloques con solape).
    const zigDe = q => { const a = (q.x - cx) * ux + (q.y - cy) * uy, b = (q.x - cx) * vx + (q.y - cy) * vy;
      let zx = 0, zy = 0; if (zig) { let k = 0; while (k + 1 < zig.b.length && zig.b[k + 1] <= b) k++; zx = zig.z[k] + (b > zig.b[k] ? (b - zig.b[k]) * zig.s[k] : 0) + a * (zig.esc - 1);
        // (vuelta 53) y las HORIZONTALES también: bandas de columnas inclinadas 8–16° a un lado y
        // a otro, solo dentro de la zona (por encima se apaga en dos filas, y la barra del marco
        // sigue recta). En el calco 1 la mitad de las horizontales no van a eje.
        let k2 = 0; while (k2 + 1 < zig.a.length && zig.a[k2 + 1] <= a) k2++; const rampa = zig.conRampa ? clamp((b - zig.b[0]) / (2 * P), 0, 1) : 1;
        zy = (zig.za[k2] + (a > zig.a[k2] ? (a - zig.a[k2]) * zig.sa[k2] : 0)) * rampa + b * (zig.escB - 1); }
      return { x: ux * zx + vx * zy, y: uy * zx + vy * zy }; };
    const despT = q => { const r = desp(q), z = zigDe(q); return { x: r.x + z.x, y: r.y + z.y }; };   // el campo y las bandas juntos: lo que decide hacia dónde abre un giro
    const jac = (x, y) => { const e = W * 0.1, a = despT({ x: x + e, y }), b = despT({ x: x - e, y }), c2 = despT({ x, y: y + e }), d2 = despT({ x, y: y - e });
      return [(a.x - b.x) / (2 * e), (c2.x - d2.x) / (2 * e), (a.y - b.y) / (2 * e), (c2.y - d2.y) / (2 * e)]; };
    // 3. los paseos
    const libre = (i, j) => { const c = cells.get(key(i, j)); return c && !c.used; };
    const grados = c => DIRS.reduce((n, [di, dj]) => n + (libre(c.i + di, c.j + dj) ? 1 : 0), 0);
    const paseos = []; let guard = 0;
    // EL CORTE (vuelta 140). Reparte TODAS las celdas libres en caminos de celdas vecinas, sin trocear después.
    // Cada camino empieza en la celda con menos salidas (una esquina, un fondo de saco) y avanza a la vecina con menos
    // salidas —así no deja celdas huérfanas detrás—, con un sesgo: tras dos o tres celdas en línea, DOBLA si puede.
    // Se hacen 40 repartos y se queda el que deja menos celdas sueltas, menos piezas rectas y menos piezas cortas.
    if (O.corte) {
      // EL CONTORNO A MORDISCOS: antes de repartir, la caja pierde de dos a cinco celdas de esquina (una celda con dos
      // salidas o menos). La referencia no es un rectángulo: le faltan esquinas y le sobran cabos.
      if (O.muerde) { let nM = rng.int(O.muerde[0], O.muerde[1]); for (let m = 0; m < 40 && nM > 0; m++) { const esq = [...cells.values()].filter(c => !c.used && grados(c) <= 2); if (!esq.length) break;
          const c = esq[rng.int(0, esq.length - 1)]; c.used = true; c.mordida = true; nM--; } }
      const todas = [...cells.values()].filter(c => !c.used); let mejor = null, mejorF = Infinity;
      for (let intento = 0; intento < 40; intento++) { const usada = new Set(), k2 = c => key(c.i, c.j), lib = (i, j) => { const c = cells.get(key(i, j)); return c && !c.used && !usada.has(key(i, j)) ? c : null; };
        const gr = c => DIRS.reduce((n, [di, dj]) => n + (lib(c.i + di, c.j + dj) ? 1 : 0), 0), caminos = [];
        for (;;) { const rest = todas.filter(c => !usada.has(k2(c))); if (!rest.length) break;
          let gmin = 9; for (const c of rest) gmin = min(gmin, gr(c)); const ini = rest.filter(c => gr(c) === gmin), c0 = ini[rng.int(0, ini.length - 1)];
          const cam = [c0]; usada.add(k2(c0)); const mayor = !caminos.length && O.largoMayor, obj = mayor ? rng.int(O.largoMayor[0], O.largoMayor[1]) : rng.int(O.largoC[0], O.largoC[1]);   /* (UNO MANDA, vuelta 141: la primera pieza es larga —la ele del costado en la referencia— y va pegada al contorno) */ let dir = null, racha = 1, giro = mayor ? rng.int(5, 8) : rng.int(2, 3);
          while (cam.length < obj) { const u = cam[cam.length - 1], ops = DIRS.map(([di, dj]) => ({ di, dj, c: lib(u.i + di, u.j + dj) })).filter(o => o.c && !cam.slice(0, -1).some(q => abs(q.i - o.c.i) + abs(q.j - o.c.j) === 1)); if (!ops.length) break;   /* (una pieza no se toca a sí misma: sin espirales ni us cerradas sobre su propio brazo; el hueco de una u lo llena OTRA pieza, que es lo que la traba) */
            let best = null, bs = Infinity; for (const o of ops) { usada.add(k2(o.c)); const g2 = gr(o.c); usada.delete(k2(o.c)); const sigue = dir && o.di === dir[0] && o.dj === dir[1];
              const sc = g2 + (sigue ? (racha >= giro ? 1.6 : -0.4) : (dir && racha < 2 ? 1.2 : 0)) + rng.range(0, 0.9); if (sc < bs) { bs = sc; best = o; } }
            const sigue = dir && best.di === dir[0] && best.dj === dir[1]; if (sigue) racha++; else { racha = 1; giro = mayor ? rng.int(4, 7) : rng.int(2, 3); } dir = [best.di, best.dj]; cam.push(best.c); usada.add(k2(best.c)); }
          caminos.push(cam); }
        // las celdas sueltas se cuelgan del cabo de una pieza vecina si lo hay
        for (let n = caminos.length - 1; n >= 0; n--) { const cam = caminos[n]; if (cam.length > 1) continue; const c = cam[0];
          for (const o of caminos) { if (o === cam || o.length < 2 || o.length >= O.largoC[1] + 2) continue; const a0 = o[0], a1 = o[o.length - 1];
            const toca = (q0, ex) => o.some(q => q !== ex && abs(q.i - q0.i) + abs(q.j - q0.j) === 1);   /* (la celda colgada tampoco puede tocar la pieza más que por su cabo) */
            if (abs(a1.i - c.i) + abs(a1.j - c.j) === 1 && !toca(c, a1)) { o.push(c); caminos.splice(n, 1); break; } if (abs(a0.i - c.i) + abs(a0.j - c.j) === 1 && !toca(c, a0)) { o.unshift(c); caminos.splice(n, 1); break; } } }
        const codos = cam => { let n = 0; for (let k = 1; k + 1 < cam.length; k++) if (cam[k - 1].i !== cam[k + 1].i && cam[k - 1].j !== cam[k + 1].j) n++; return n; };
        let f = 0; for (const cam of caminos) { if (cam.length === 1) f += 3; else if (cam.length === 2) f += 1.6; else if (cam.length === 3) f += 0.5; if (cam.length >= 4 && codos(cam) === 0) f += 1.2; }
        f += abs(caminos.length - todas.length / 5.2) * 0.25;
        if (f < mejorF) { mejorF = f; mejor = caminos.map(cam => cam.slice()); } }
      for (const cam of mejor || []) { if (cam.length < 2) continue; for (const c of cam) c.used = true; cam.corte = true; paseos.push(cam); } }
    let abierto = null, hazLado = rng.bool(0.5) ? 1 : -1, ultimoHaz = null;
    if (O.marco) {
      // EL MARCO: las celdas del borde de la rejilla por tres lados, en orden, como un
      // paseo; el cuarto queda abierto (abajo, o un lado al azar)
      abierto = rng.int(0, 3);   // 0: +j (abajo) · 1: +i · 2: −j · 3: −i
      if (O.zonas) abierto = 0;   // con zonas, el marco se abre por abajo: las ventanas van arriba, bajo la barra
      const is = [...cells.values()].map(c => c.i), js = [...cells.values()].map(c => c.j), i0 = min(...is), i1 = max(...is), j0 = min(...js), j1 = max(...js);
      // EL MARCO NUNCA ES UNA U COMPLETA (el autor): es un trazo que nace DENTRO del
      // cuerpo, sube por una pared, recorre el lado de enfrente de la abertura entero
      // y baja por la otra pared una fracción; a veces solo hace un lado y el de
      // enfrente. Las dos piernas: la primera arranca entre el 30 y el 70 % de la
      // altura, la segunda baja entre el 15 y el 80 %.
      // EL MARCO NACE DE LA ZONA DENSA (vuelta 51; el autor: «no siempre hay arco ni empieza del
      // extremo; nace de los trazos que salen de la zona densa, pero no en el extremo
      // necesariamente»). Con zonas, el marco deja de ser un anillo que se traza desde la
      // esquina: es LA PROLONGACIÓN DE UN TRAZO QUE SUBE de la zona densa por el corredor,
      // llega arriba y dobla en barra hacia un lado —entera o solo un tramo—, y si llega al
      // canto, a veces baja en pata. A veces otra pieza hace la barra del otro lado, a un
      // pelo. Y una de cada cuatro obras no tiene marco: solo la zona densa y lo que sale.
      if (O.zonas && zon) { const uDe = i => { const q = centro(i, j0), u = (q.x - zon.bx0) / (zon.bx1 - zon.bx0); return zon.esp ? 1 - u : u; }, vDe = j => (centro(i0, j).y - zon.by0) / (zon.by1 - zon.by0);
        const corr = []; for (let i = i0; i <= i1; i++) { const u = uDe(i); if (u >= zon.u1 && u <= zon.u2) corr.push(i); }
        const sB = corr.length && uDe(corr[0]) < uDe(corr[corr.length - 1]) ? -1 : 1;   // hacia dónde cae la ventana grande, en i
        const nuevo = () => { const a = []; a.mete = (i, j) => { const c = cells.get(key(i, j)); if (c && !c.used) { c.used = true; a.push(c); return true; } return false; }; return a; };
        const cierra = a => { let ok2 = a.length >= 5; for (let k = 1; k < a.length && ok2; k++) if (abs(a[k].i - a[k - 1].i) + abs(a[k].j - a[k - 1].j) !== 1) ok2 = false;
          if (ok2) { a.marco = true; paseos.push(a); } else for (const c of a) c.used = false; return ok2; };
        if (corr.length && rng.bool(0.75)) { const H = j1 - j0;
          // la columna por la que sube: la del corredor pegada a la ventana grande, o la siguiente
          const ic = sB < 0 ? corr[0] + (corr.length > 2 && rng.bool(0.4) ? 1 : 0) : corr[corr.length - 1] - (corr.length > 2 && rng.bool(0.4) ? 1 : 0);
          let jd = j0; while (jd < j1 && vDe(jd + 1) < max(zon.v1, zon.v2) + rng.range(0, 0.12)) jd++;   // hasta dónde baja: dentro de la zona densa
          const A = nuevo(); let bien = true; for (let j = jd; j >= j0 && bien; j--) bien = A.mete(ic, j);
          // la barra hacia la ventana grande: hasta el canto (y entonces, quizá, pata) o solo un tramo
          // (vuelta 52; el autor: «puede haber marco pero puede no llegar a completarse entero»: la barra llega al canto la mitad de las veces)
          const iCanto = sB < 0 ? i0 : i1, entera = rng.bool(0.5), iFin = entera ? iCanto : ic + sB * max(2, Math.round(abs(iCanto - ic) * rng.range(0.3, 0.8)));
          for (let i = ic + sB; bien && (sB < 0 ? i >= iFin : i <= iFin); i += sB) bien = A.mete(i, j0);
          if (bien && entera && rng.bool(0.65)) { const p = Math.round(H * rng.range(0.15, 0.6)); for (let j = j0 + 1; j <= j0 + p; j++) if (!A.mete(iCanto, j)) break; }
          cierra(A);
          // la otra pieza: la barra del otro lado, a un pelo de la primera, y a veces su pata
          if (rng.bool(0.6)) { const B = nuevo(), iC2 = sB < 0 ? i1 : i0, ent2 = rng.bool(0.5), iF2 = ent2 ? iC2 : ic - sB * max(2, Math.round(abs(iC2 - ic) * rng.range(0.3, 0.8))); let b2 = true;
            for (let i = ic - sB; b2 && (sB < 0 ? i <= iF2 : i >= iF2); i -= sB) b2 = B.mete(i, j0);
            if (b2 && ent2 && rng.bool(0.7)) { const p = Math.round(H * rng.range(0.2, 0.55)); for (let j = j0 + 1; j <= j0 + p; j++) if (!B.mete(iC2, j)) break; }
            cierra(B); } }
        // la orilla de las ventanas que no es marco es AIRE: si se deja, los paseos la llenan y
        // vuelven a enmarcar la obra entera, con marco o sin él
        for (const [k, c] of [...cells.entries()]) { if (c.used) continue; const q = centro(c.i, c.j); let u = (q.x - zon.bx0) / (zon.bx1 - zon.bx0); const v = (q.y - zon.by0) / (zon.by1 - zon.by0); if (zon.esp) u = 1 - u;
          if ((u < zon.u1 && v < zon.v1) || (u > zon.u2 && v < zon.v2)) cells.delete(k); }
      } else {
      const marco = [], mete = (i, j) => { const c = cells.get(key(i, j)); if (c && !c.used) { c.used = true; marco.push(c); } };
      const H = (abierto % 2 === 0) ? j1 - j0 : i1 - i0, p1 = Math.round(H * rng.range(0.3, 0.7)), p2 = Math.round(H * rng.range(0.15, 0.8)), solo = rng.bool(0.3);
      if (abierto === 0) { for (let j = j0 + p1; j >= j0; j--) mete(i0, j); for (let i = i0 + 1; i <= i1; i++) mete(i, j0); if (!solo) for (let j = j0 + 1; j <= j0 + p2; j++) mete(i1, j); }
      else if (abierto === 2) { for (let j = j1 - p1; j <= j1; j++) mete(i0, j); for (let i = i0 + 1; i <= i1; i++) mete(i, j1); if (!solo) for (let j = j1 - 1; j >= j1 - p2; j--) mete(i1, j); }
      else if (abierto === 1) { for (let i = i0 + p1; i >= i0; i--) mete(i, j0); for (let j = j0 + 1; j <= j1; j++) mete(i0, j); if (!solo) for (let i = i0 + 1; i <= i0 + p2; i++) mete(i, j1); }
      else { for (let i = i1 - p1; i <= i1; i++) mete(i, j0); for (let j = j0 + 1; j <= j1; j++) mete(i1, j); if (!solo) for (let i = i1 - 1; i >= i1 - p2; i--) mete(i, j1); }
      // contiguo o nada: una celda que falte (silueta que no cae en celdas enteras)
      // partía el marco y la polilínea saltaba por dentro del cuerpo
      let ok = marco.length >= 6; for (let k = 1; k < marco.length && ok; k++) if (abs(marco[k].i - marco[k - 1].i) + abs(marco[k].j - marco[k - 1].j) !== 1) ok = false;
      // EL MARCO, EN DOS PIEZAS (vuelta 50). Con las dos patas era una U entera, que el autor
      // dijo que no existe; el calco lo resuelve partiendo la barra: una pieza es pata + media
      // barra y la otra media barra + pata, a un pelo. Se parte entre el 35 y el 65 % de la barra.
      if (ok && !solo && marco.length >= 10) { const bar0 = p1 + 1, barN = marco.length - p2 - bar0, k = bar0 + Math.round(barN * rng.range(0.35, 0.65));
        if (k > 2 && k < marco.length - 2) { const A = marco.slice(0, k), B = marco.slice(k); A.marco = B.marco = true; paseos.push(A, B); ok = null; } }
      if (ok) { marco.marco = true; paseos.push(marco); } else if (ok === false) { for (const c of marco) c.used = false; marco.length = 0; } }
      // la ABERTURA es aire: el borde abierto y la fila siguiente no se ocupan, así nadie
      // cierra la caja y los meandros acaban antes de llegar
      for (const c of [...cells.values()]) { if (c.used) continue; const enAb = abierto === 0 ? c.j >= j1 - 1 : abierto === 2 ? c.j <= j0 + 1 : abierto === 1 ? c.i >= i1 - 1 : c.i <= i0 + 1; if (enAb) cells.delete(key(c.i, c.j)); }
      // el anillo interior del marco: reservado. Solo se entra desde él en perpendicular
      // a la pared (el meandro que nace de la pared de enfrente)
      for (const c of cells.values()) { if (c.used) continue; const toca = DIRS.filter(([a, b]) => { const n = cells.get(key(c.i + a, c.j + b)); return n && n.marcoCel; }); if (toca.length) c.anillo = true; }
      for (const pm of paseos) if (pm.marco) for (const c of pm) c.marcoCel = true;
      for (const c of cells.values()) { if (c.used) continue; const w = DIRS.find(([a, b]) => { const n = cells.get(key(c.i + a, c.j + b)); return n && n.marcoCel; }); c.anillo = !!w; c.pared = w ? (w[0] ? 'i' : 'j') : null; } }
    while (guard++ < 500) {
      let cand = [...cells.values()].filter(c => !c.used); if (!cand.length) break;
      if (1 - cand.length / cells.size >= O.lleno) break;
      // y se para antes si lo que queda libre es poco denso: los huecos se dejan lejos de los centros
      if (!O.marco && !O.caja && paseos.length >= 4 && max(...cand.map(densidad)) < 0.25) break;   // (el macizo reparte la caja entera: el anillo de la ventana tiene que cerrarse)
      if (TRAV && paseos.length >= (params.trazos || rng.int(4, 6))) break;
      const espina = paseos.length === 0, nudo = !espina && paseos.length <= 3 && !O.marco;
      if (espina && TRAV) { const sal = Object.keys(bordes).filter(b => bordes[b] === 'sale');
        const enB = c => { const q = centro(c.i, c.j); return (sal.includes('izq') && q.x < P) || (sal.includes('der') && q.x > fw - P) || (sal.includes('arriba') && q.y < P) || (sal.includes('abajo') && q.y > fh - P); };
        const b = cand.filter(enB); if (b.length) cand = b; }
      else if (espina && !nucleo.used) cand = [nucleo];
      else if (O.marco) { const lejos = c => abierto === 0 ? -c.j : abierto === 2 ? c.j : abierto === 1 ? -c.i : c.i;
        // el haz: solo la mitad densa de la pared de enfrente (hazLado decide cuál),
        // y de ahí la celda más cercana al último meandro, para que caigan juntos
        const trans = c => abierto % 2 === 0 ? c.i : c.j;   // coordenada a lo largo de la pared
        let pared = cand.filter(c => c.anillo && lejos(c) <= min(...cand.filter(q => q.anillo).map(lejos)) + 1);
        if (pared.length) { const ts = pared.map(trans), t0 = min(...ts), t1 = max(...ts), mid = (t0 + t1) / 2;
          const denso = pared.filter(c => hazLado > 0 ? trans(c) >= mid - 1 : trans(c) <= mid + 1); if (denso.length) pared = denso;
          if (ultimoHaz != null) { pared.sort((a, b) => abs(trans(a) - ultimoHaz) - abs(trans(b) - ultimoHaz)); pared = pared.slice(0, 2); }
          cand = pared; }
        else { cand.sort((a, b) => lejos(a) - lejos(b)); cand = cand.slice(0, max(2, Math.ceil(cand.length * 0.3))); }
        }
      else {
        // PROGRESIVO: cada paseo nace PEGADO a lo ya dibujado (una celda libre con un
        // vecino usado), del centro hacia fuera: el nudo entre los más cercanos al
        // núcleo, los demás entre los siguientes. Nacer lejos partía el cuerpo en dos.
        const tocando = cand.filter(c => DIRS.some(([a, b]) => { const n = cells.get(key(c.i + a, c.j + b)); return n && n.used; }));
        if (tocando.length) cand = tocando;
        cand.sort((a, b) => densidad(b) - densidad(a) || grados(a) - grados(b));
        cand = cand.slice(0, nudo ? max(1, Math.ceil(cand.length * 0.3)) : max(2, Math.ceil(cand.length * 0.5))); }
      let c = cand[rng.int(0, cand.length - 1)]; c.used = true;
      if (O.marco && c.anillo) ultimoHaz = abierto % 2 === 0 ? c.i : c.j;
      const RA = espina ? O.rachaE : nudo ? [2, 4] : O.marco ? O.racha : [4, 9];
      const haciaAb = O.marco && abierto != null ? [1, 0, 3, 2][abierto] : -1;   // dirección de rejilla hacia la abertura
      const maxGirosRecto = O.marco ? 1 : 99;
      // `ultimo` = el lado del último giro REAL (−1: ninguno). El primer paso no es un
      // giro: no hay tramo anterior. Contarlo como giro dejaba pasar úes al crecer por
      // el otro cabo, porque se espejaba un codo fantasma en vez del primero de verdad.
      let d = O.marco && abierto != null ? [1, 0, 3, 2][abierto] : rng.int(0, 3), path = [c], racha = 0, maxR = rng.int(RA[0], RA[1]), ultimo = -1, primerGiro = 0, vuelta = false;
      if (O.marco && c.anillo) { // nace en el anillo: perpendicular a su pared, hacia dentro
        const w = DIRS.find(([a, b]) => { const n = cells.get(key(c.i + a, c.j + b)); return n && n.marcoCel; }); if (w) d = DIRS.findIndex(([a, b]) => a === -w[0] && b === -w[1]); }
      while (true) {
        // NUNCA 180°: el giro que repetiría el lado del anterior no existe
        // solo hacia la diagonal abierta: de +i a +j, de +j a +i, de −i a −j, de −j a −i
        let ks = [0, 1, 3].filter(k => k !== ultimo).filter(k => !O.oblicua || k === 0 || (d % 2 === 0 ? k === 1 : k === 3)).filter(k => { const [di, dj] = DIRS[(d + k) % 4]; const n = cells.get(key(c.i + di, c.j + dj)); if (!n || n.used) return false;
          // anillo: no se camina a lo largo de la pared; se entra o sale de él en perpendicular
          if (O.marco && n.anillo && c.anillo && n.pared === c.pared) return false; return true; });
        if (!ks.length) { if (vuelta || path.length < 2) break;
          // por el otro cabo: se invierte el camino y se sigue desde el arranque
          vuelta = true; path = path.slice().reverse(); c = path[path.length - 1]; const p2 = path[path.length - 2];
          d = DIRS.findIndex(([a, b]) => a === c.i - p2.i && b === c.j - p2.j); racha = 0; ultimo = primerGiro === 1 ? 3 : primerGiro === 3 ? 1 : -1; continue; }
        const sal = k => { const [di, dj] = DIRS[(d + k) % 4]; const n = cells.get(key(c.i + di, c.j + dj)); return DIRS.reduce((m, [a, b]) => m + (libre(n.i + a, n.j + b) ? 1 : 0), 0); };
        let k; const giros = ks.filter(x => x !== 0);
        if (ks.includes(0) && racha < maxR && rng.bool(espina ? 0.92 : recto)) k = 0;
        else if (giros.length > 1 && rng.bool(0.85)) {
          // el lado que el campo abre: el giro cuyo ángulo, tras deformar, baja de 90
          const p0 = centro(c.i, c.j), J = jac(p0.x, p0.y), tw = v => ({ x: J[0] * v[0] + J[1] * v[1], y: J[2] * v[0] + J[3] * v[1] });
          const dv = DIRS[d], a0 = tw([dv[0] * ux + dv[1] * vx, dv[0] * uy + dv[1] * vy]);
          const abre = kk => { const nv = DIRS[(d + kk) % 4], a1 = tw([nv[0] * ux + nv[1] * vx, nv[0] * uy + nv[1] * vy]); return (a0.x * a1.x + a0.y * a1.y) / (hypot(a0.x, a0.y) * hypot(a1.x, a1.y)); };
          k = abre(giros[0]) >= abre(giros[1]) ? giros[0] : giros[1]; }
        else if (giros.length) k = giros[0]; else k = 0;
        if (sal(k) === 0) { const mejor = ks.filter(x => sal(x) > 0); if (mejor.length) k = mejor[rng.int(0, mejor.length - 1)]; }
        const d2 = (d + k) % 4, [di, dj] = DIRS[d2], n = cells.get(key(c.i + di, c.j + dj)); n.used = true; path.push(n); c = n;
        if (k === 0 || path.length < 3) racha++; else { racha = 0; ultimo = k; if (!primerGiro) primerGiro = k; const haciaA = haciaAb >= 0 && (d2 === haciaAb); maxR = haciaAb >= 0 ? (haciaA ? rng.int(RA[0], RA[1]) : rng.int(1, 3)) : rng.int(RA[0], RA[1]); } d = d2; }
      paseos.push(path); }
    // 4. cortar en piezas, cada una con su codo
    const piezas = [], t0 = O.trozo[0], t1 = O.trozo[1];
    const esCodo = (path, k) => k > 0 && k < path.length - 1 && path[k - 1].i !== path[k + 1].i && path[k - 1].j !== path[k + 1].j;
    let medianas = 0;
    paseos.forEach((path, pi) => { if (path.marco) { piezas.push(path); return; } if (path.corte) { path.pi = pi; piezas.push(path); return; } let i = 0; while (i < path.length) {
      const dMed = path.reduce((a, c) => a + dN(c), 0) / path.length;
      // TAMAÑOS DESIGUALES (el autor: «las piezas son parecidas de tamaño»): la espina
      // entera (hasta 18 celdas), una o dos medianas de 7–10, y el resto cortas de 2–4
      // recinto: dos largos (el marco y el meandro maestro, 18–30), tres medianos (8–16), el resto cortos (3–8)
      let n = O.marco ? (pi === paseos.filter(q => q.marco).length ? rng.int(18, 30) : (medianas < 3 && path.length - i >= 8 && rng.bool(0.6)) ? (medianas++, rng.int(8, 16)) : rng.int(t0, t1)) : pi === 0 ? rng.int(9, 12) : (medianas < 3 && path.length - i >= 7 && rng.bool(0.5)) ? (medianas++, rng.int(7, 9)) : rng.int(t0, t1);
      // EL CORTE CAE JUSTO ANTES DE UN CODO (el autor: «estos huecos no deberían
      // ocurrir»): cortar a mitad de un tramo recto deja una raja entre dos celdas
      // alineadas; cortando antes del codo, el cabo da contra el costado de la pieza
      // siguiente, en te. Se busca el codo más cercano al largo pedido (±3 celdas);
      // si no hay ninguno por delante, la pieza llega hasta el final.
      { let mejor = -1, dm = 1e9; for (let k = max(i + t0, i + n - 3); k <= min(path.length - 1, i + n + 3); k++) if (esCodo(path, k) && abs(k - (i + n)) < dm) { dm = abs(k - (i + n)); mejor = k; }
        if (mejor < 0) { for (let k = i + t0; k < path.length - 1; k++) if (esCodo(path, k)) { mejor = k; break; } }
        n = mejor < 0 ? path.length - i : mejor - i; }
      if (path.length - i - n < t0) n = path.length - i; { const pz = path.slice(i, i + n); pz.pi = pi; piezas.push(pz); } i += n; } });
    // 4·0. NINGÚN GEMELO, SIN ABRIR LA MASA (vuelta 48). Un camino que llena la rejilla hace
    // idas y vueltas, y al cortarlo salen filas de barras iguales una junto a otra. No se
    // quita ninguna —en una zona sin aire eso abre un hueco—: SE MUEVE EL CORTE entre la
    // pieza gemela y su vecina de camino, un tercio de su largo, de modo que una crece y la
    // otra mengua. Dos piezas son gemelas si el 70 % o más de las celdas de cada una tiene
    // al lado una celda de la otra.
    { const junto = (A, B) => { const set = new Set(B.map(c => key(c.i, c.j))); let n = 0; for (const c of A) if (DIRS.some(([a, b]) => set.has(key(c.i + a, c.j + b)))) n++; return n / A.length; };
      const gemelas = (A, B) => A.length > 1 && B.length > 1 && junto(A, B) >= 0.55 && junto(B, A) >= 0.55;
      const sinArreglo = new Set();   // pares que no tienen vecina de camino a la que mover el corte: se dejan y se sigue
      for (let vuelta = 0; vuelta < 200; vuelta++) { let par = null;
        for (let a = 0; a < piezas.length && !par; a++) for (let b = a + 1; b < piezas.length; b++) if (!sinArreglo.has(a + ',' + b) && !piezas[a].marco && !piezas[b].marco && gemelas(piezas[a], piezas[b])) { par = [a, b]; break; }
        if (!par) break; let hecho = false;
        for (const a of rng.bool(0.5) ? par : [par[1], par[0]]) { const A = piezas[a], m = max(1, Math.round(A.length * rng.range(0.3, 0.45)));
          for (const v of rng.bool(0.5) ? [a + 1, a - 1] : [a - 1, a + 1]) { const B = piezas[v]; if (!B || B.marco || B.pi !== A.pi) continue; const tras = v > a;
            if (B.length - m >= 2) { const mov = tras ? B.splice(0, m) : B.splice(B.length - m, m); if (tras) A.push(...mov); else A.unshift(...mov); hecho = true; }        // A crece a costa de su vecina
            else if (A.length - m >= 2) { const mov = tras ? A.splice(A.length - m, m) : A.splice(0, m); if (tras) B.unshift(...mov); else B.push(...mov); hecho = true; }   // o mengua
            if (hecho) break; }
          if (hecho) break; }
        // (vuelta 54) si no hay vecina de camino a la que mover el corte, la más larga de las dos
        // SE PARTE POR LA MITAD: no se abre ningún hueco —solo aparece un pelo más dentro de la
        // masa— y cada mitad ya solo acompaña a media gemela
        if (!hecho) { const a = piezas[par[0]].length >= piezas[par[1]].length ? par[0] : par[1], A = piezas[a];
          if (A.length >= 6) { const h = A.length >> 1, B = A.splice(h); B.pi = A.pi; piezas.splice(a + 1, 0, B); sinArreglo.clear(); hecho = true; } }
        if (!hecho) sinArreglo.add(min(par[0], par[1]) + ',' + max(par[0], par[1])); } }
    // EL MACIZO NO DEJA CELDAS SUELTAS: la celda que el paseo no alcanzó, o que quedó sola
    // al cortar, se la queda la pieza cuyo cabo la toca. Sueltas se retiraban, y cada una
    // era un boquete en el anillo de la ventana o en el contorno.
    if (O.caja) { const en = new Set(); for (const pz of piezas) if (pz.length > 1) for (const c of pz) en.add(key(c.i, c.j));
      let sueltas = [...cells.values()].filter(c => !en.has(key(c.i, c.j)));
      for (let pasada = 0; pasada < 6 && sueltas.length; pasada++) { const resto = [];
        for (const c of sueltas) { let puesto = false;
          // dos pasadas por celda: primero solo a la pieza donde no hace gancho (no toca a
          // ninguna otra celda suya salvo el cabo); si no hay, a la que sea antes que dejar el boquete
          const toca = (pz, sal) => pz.some(q => q !== sal && abs(q.i - c.i) + abs(q.j - c.j) === 1);
          for (const estricto of [true, false]) { if (puesto) break;
          // antes de enganchar a la fuerza: la celda se lleva el cabo de una pieza larga y
          // hacen entre las dos un taco de dos celdas. Una pieza más, ningún gancho.
          if (!estricto) for (const pz of piezas) { if (pz.length < 3 || pz.marco) continue;   /* (umbral 3 y no 5: medido sobre 300 candidatos, con 5 quedaban 82 enganches a la fuerza y 78 ganchos; con 4, 54; con 3, ninguno) */ const a = pz[0], z = pz[pz.length - 1];
            const fin = abs(z.i - c.i) + abs(z.j - c.j) === 1 ? pz.pop() : abs(a.i - c.i) + abs(a.j - c.j) === 1 ? pz.shift() : null;
            if (fin) { const nu = [fin, c]; nu.pi = pz.pi; piezas.push(nu); puesto = true; break; } }
          if (puesto) break;
          for (const pz of piezas) { if (pz.length < 2 || pz.marco) continue; const a = pz[0], z = pz[pz.length - 1];
            if (abs(z.i - c.i) + abs(z.j - c.j) === 1 && !(estricto && toca(pz, z))) { pz.push(c); puesto = true; break; }
            if (abs(a.i - c.i) + abs(a.j - c.j) === 1 && !(estricto && toca(pz, a))) { pz.unshift(c); puesto = true; break; } } }
          if (puesto) { c.used = true; en.add(key(c.i, c.j)); } else resto.push(c); }
        if (resto.length === sueltas.length) break; sueltas = resto; }
      for (let k = piezas.length - 1; k >= 0; k--) if (piezas[k].length <= 1) piezas.splice(k, 1); }
    // EL TACO SE FUNDE (vuelta 83): una pieza de dos celdas se lee como ladrillo. Si uno de
    // sus cabos toca el cabo de otra pieza y, unidas, la segunda celda no roza a ninguna otra
    // de esa pieza (no hace gancho ni pliegue), pasan a ser una sola. Medido antes: 89 de
    // cien obras de macizo tenían algún taco, 1,4 de media.
    if (O.caja) { const ady = (p, q) => abs(p.i - q.i) + abs(p.j - q.j) === 1;
      for (let vuelta = 0; vuelta < 12; vuelta++) { let hecho = false;
        for (let a = 0; a < piezas.length && !hecho; a++) { const T = piezas[a]; if (T.length !== 2 || T.marco) continue;
          for (let b = 0; b < piezas.length && !hecho; b++) { const B = piezas[b]; if (b === a || B.marco || B.length < 2 || B.length > 10) continue;
            for (const [t0, t1] of [[T[0], T[1]], [T[1], T[0]]]) { if (hecho) break;
              for (const fin of [true, false]) { const cabo = fin ? B[B.length - 1] : B[0];
                if (!ady(t0, cabo)) continue;
                if (B.some(q => q !== cabo && (ady(q, t0) || ady(q, t1))) || ady(t1, cabo)) continue;
                if (fin) B.push(t0, t1); else B.unshift(t1, t0); piezas.splice(a, 1); hecho = true; break; } } } }
        if (!hecho) break; } }
    // EL GANCHO: una pieza que dobla sobre sí misma en una sola celda (cuatro celdas en
    // cuadro). En banda gorda la rajita que deja se lee como muesca, no como pelo. Se cuenta
    // siempre; el macizo además lo evita al absorber (ver `engancha`).
    let ganchos = 0; for (const pz of piezas) { let g = false; for (let k = 3; k < pz.length && !g; k++) if (abs(pz[k].i - pz[k - 3].i) + abs(pz[k].j - pz[k - 3].j) === 1) g = true; if (g) ganchos++; }
    const dbg = { paseos: paseos.map(p => p.map(c => [c.i, c.j])), piezas: piezas.map(p => p.map(c => [c.i, c.j])) };
    // retirar: poco, y más en el lado abierto (dosificado: el cuerpo no se rompe)
    let vivas = piezas.filter(pz => { if (pz.length <= 1) return false; const ab = pz.reduce((a, c) => a + abierto01(c), 0) / pz.length, dm = pz.reduce((a, c) => a + dN(c), 0) / pz.length;
      if (pz.marco || dm <= 2.5) return true; const de = pz.reduce((a, c) => a + densidad(c), 0) / pz.length; return !rng.bool(O.retira * (ab > 0.6 ? 2.5 : 1) * (1.6 - de)); });
    // 4a. un solo cuerpo: se queda el grupo conexo mayor, salvo que eso tire más de un tercio
    { const idx = new Map(); vivas.forEach((pz, n) => pz.forEach(c => idx.set(key(c.i, c.j), n)));
      const par = vivas.map((_, n) => n), find = x => par[x] === x ? x : (par[x] = find(par[x]));
      vivas.forEach((pz, n) => pz.forEach(c => { for (const [a, b] of DIRS) { const m = idx.get(key(c.i + a, c.j + b)); if (m != null && m !== n) par[find(m)] = find(n); } }));
      const cnt = {}; let tot = 0; vivas.forEach((pz, n) => { const r = find(n); cnt[r] = (cnt[r] || 0) + pz.length; tot += pz.length; });
      const best = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
      if (cnt[best] >= tot * 0.66) vivas = vivas.filter((_, n) => find(n) === best); }
    // 4a'. CONTACTO (lo que se ve en la referencia 2: casi todas las piezas tocan a
    //      dos o más vecinas). Una pieza que solo toca a una se FUNDE con esa vecina si
    //      son consecutivas del mismo camino (el corte vuelve a unirse); si no, y es
    //      corta, se retira. Dos pasadas, porque fundir cambia los vecinos.
    for (let pasada = 0; pasada < 2; pasada++) {
      const idx = new Map(); vivas.forEach((pz, n) => pz.forEach(c => idx.set(key(c.i, c.j), n)));
      const vecinos = n => { const v = new Set(); for (const c of vivas[n]) for (const [a, b] of DIRS) { const m = idx.get(key(c.i + a, c.j + b)); if (m != null && m !== n) v.add(m); } return v; };
      const fuera = new Set();
      for (let n = 0; n < vivas.length; n++) { if (fuera.has(n)) continue; const v = [...vecinos(n)].filter(m => !fuera.has(m)); if (v.length !== 1) continue;
        const m = v[0], a = vivas[n], b = vivas[m];
        const cabo = (p, q) => DIRS.some(([di, dj]) => (p.i + di === q.i && p.j + dj === q.j));
        // consecutivas del mismo camino: un cabo de una toca un cabo de la otra
        let unida = null;
        if (cabo(a[a.length - 1], b[0])) unida = a.concat(b); else if (cabo(b[b.length - 1], a[0])) unida = b.concat(a);
        else if (cabo(a[a.length - 1], b[b.length - 1])) unida = a.concat(b.slice().reverse()); else if (cabo(a[0], b[0])) unida = a.slice().reverse().concat(b);
        // y la unión no puede hacer una u (dos giros seguidos al mismo lado): cabos de
        // caminos distintos que se tocan pueden cerrarla
        const haceU = cs => { const sg = []; for (let k = 1; k + 1 < cs.length; k++) { const ax = cs[k].i - cs[k - 1].i, ay = cs[k].j - cs[k - 1].j, bx = cs[k + 1].i - cs[k].i, by = cs[k + 1].j - cs[k].j; const cr = ax * by - ay * bx; if (cr) sg.push(Math.sign(cr)); } for (let k = 1; k < sg.length; k++) if (sg[k] === sg[k - 1]) return true; return false; };
        if (a.marco || b.marco) continue;
        if (unida && unida.length <= 14 && !haceU(unida)) { vivas[m] = unida; vivas[m].ramas = []; fuera.add(n); for (const c of unida) idx.set(key(c.i, c.j), m); }
        else if (a.length <= 3 && vivas.length > 4) fuera.add(n); }
      vivas = vivas.filter((_, n) => !fuera.has(n)); }
    // 4b. ramas perpendiculares, fundidas con el tronco
    const ocup = new Set(), dueno = new Map(); for (const pz of vivas) for (const c of pz) { ocup.add(key(c.i, c.j)); dueno.set(key(c.i, c.j), pz); }
    const libreR = (i, j, yo) => { const k = key(i, j); if (!cells.has(k)) return false; if (!ocup.has(k)) return true;
      const o = dueno.get(k); if (!o || o === yo || o.length < 4) return false; const c = o[0], d = o[o.length - 1]; return (c.i === i && c.j === j) || (d.i === i && d.j === j); };
    const toma = (i, j, yo) => { const k = key(i, j); if (ocup.has(k)) { const o = dueno.get(k); const c = o[0]; if (c.i === i && c.j === j) o.shift(); else o.pop(); } ocup.add(k); dueno.set(k, yo); };
    for (const pz of vivas) { pz.ramas = []; if (pz.marco || pz.length < 4 || !rng.bool(O.rama)) continue;
      const cands = [];
      // EN U NUNCA (el autor, dos veces): la rama solo sale hacia el lado del tramo
      // recto donde el tronco NO tiene celdas. Si el tronco ya dobla hacia ese lado
      // (un brazo, aunque sea lejos), rama y brazo cierran una u o un peine.
      for (let k = 1; k < pz.length - 1; k++) { const c = pz[k], a = pz[k - 1], b = pz[k + 1]; if (a.i !== b.i && a.j !== b.j) continue;
        const di = a.i === b.i ? 1 : 0, dj = a.i === b.i ? 0 : 1;
        for (const sg of [1, -1]) { if (!TRAV && pz.some(t => ((t.i - c.i) * di + (t.j - c.j) * dj) * sg > 0)) continue; const rama = []; for (let m = 1; m <= (TRAV ? 8 : 4); m++) { const ii = c.i + di * sg * m, jj = c.j + dj * sg * m; if (!libreR(ii, jj, pz)) break; rama.push({ i: ii, j: jj }); }
          if (rama.length >= (TRAV ? 3 : 2)) cands.push({ c, rama }); } }
      if (!cands.length) continue;
      const el = cands[rng.int(0, cands.length - 1)], rama = el.rama.slice(0, min(el.rama.length, TRAV ? rng.int(4, 8) : rng.int(2, 4)));
      for (const r of rama) toma(r.i, r.j, pz); pz.ramas.push([el.c].concat(rama)); }
    // 4b'. LA BIFURCACIÓN POR FUSIÓN (vuelta 51; el autor: «no veo ningún trazo que bifurque en
    // dos»). Las ramas de arriba piden celdas libres junto al tronco, y en la zona llena no
    // queda ninguna: salían 0,07–0,28 por obra. En una zona sin aire la bifurcación no se
    // añade, SE FUNDE: una pieza corta y recta cuyo cabo da en perpendicular contra un tramo
    // recto de otra pasa a ser su rama —una sola tinta, sin pelo entre las dos—. Solo hacia el
    // lado donde el tronco no tiene celdas (ni U ni peine), y una rama por tronco.
    if (O.bifurca) { const objetivo = rng.int(O.bifurca[0], O.bifurca[1]); let hechas = vivas.reduce((a, p2) => a + p2.ramas.length, 0);
      const orden = vivas.slice(); for (let i = orden.length - 1; i > 0; i--) { const j = rng.int(0, i), t = orden[i]; orden[i] = orden[j]; orden[j] = t; }
      // (la pieza no tiene que ser corta y recta entera —de esas casi no hay—: basta con que su
      // CABO dé en perpendicular. Se le toman las dos a cuatro celdas rectas del cabo, que pasan
      // a ser la rama del tronco, y el resto sigue siendo su pieza si le quedan tres o más.)
      for (const B of orden) { if (hechas >= objetivo) break; if (B.marco || B.ramas.length || B.length < 2 || !vivas.includes(B)) continue;
        for (const inv of [false, true]) { const seq = inv ? B.slice().reverse() : B, e = seq[0], n = seq[1], di = e.i - n.i, dj = e.j - n.j, A = dueno.get(key(e.i + di, e.j + dj));
          if (!A || A === B || A.marco || A.ramas.length || A.length < 4 || !vivas.includes(A)) continue;
          const k = A.findIndex(c => c.i === e.i + di && c.j === e.j + dj); if (k <= 0 || k >= A.length - 1) continue; const a = A[k - 1], b = A[k + 1];
          if (di !== 0 ? a.i !== b.i : a.j !== b.j) continue;                                         // el tronco pasa recto y en perpendicular a la rama
          // el tronco no dobla hacia ese lado CERCA (a menos de cuatro celdas a lo largo): eso sería una U o un peine. Más lejos no se lee como tal.
          if (A.some((t, q) => abs(q - k) <= 2 && ((t.i - A[k].i) * -di + (t.j - A[k].j) * -dj) > 0)) continue;
          let r = 1; while (r < seq.length && seq[r].i - seq[r - 1].i === -di && seq[r].j - seq[r - 1].j === -dj) r++;   // el tramo recto del cabo
          let m = min(r, rng.int(2, 4)); if (seq.length - m < 2) { if (seq.length <= 5 && r === seq.length) m = seq.length; else continue; } if (m < 2) continue;
          const rama = seq.slice(0, m); A.ramas.push([A[k]].concat(rama)); for (const c of rama) dueno.set(key(c.i, c.j), A);
          if (m === seq.length) vivas.splice(vivas.indexOf(B), 1); else { if (inv) B.splice(B.length - m, m); else B.splice(0, m); }
          hechas++; break; } } }
    // 4b''. LOS GEMELOS QUE NACEN DESPUÉS (vuelta 54). El paso 4·0 los rompe al cortar, pero la
    // fusión por contacto y las ramas vuelven a hacer piezas iguales una junto a otra: medido,
    // 0,6–0,8 pares por obra. Segunda pasada sobre las piezas ya hechas: de cada par, la más
    // larga se parte por la mitad (si tiene seis celdas o más y no lleva rama).
    if (O.hueco) { const junto2 = (A, B) => { const set = new Set(B.map(c => key(c.i, c.j))); let n = 0; for (const c of A) if (DIRS.some(([x, y]) => set.has(key(c.i + x, c.j + y)))) n++; return n / A.length; };
      // Medido: casi todos los pares que quedan son de piezas CORTAS (3–5 celdas), que no se
      // pueden partir. A esas se les hace lo contrario: una de las dos SE UNE con la pieza que
      // tiene cabo con cabo (se quita un corte), si la unión no hace una U, no pasa de 14
      // celdas y no vuelve a ser gemela de la otra.
      const cabo2 = (p, q) => DIRS.some(([di, dj]) => p.i + di === q.i && p.j + dj === q.j);
      const haceU2 = cs => { const sg = []; for (let k = 1; k + 1 < cs.length; k++) { const cr = (cs[k].i - cs[k - 1].i) * (cs[k + 1].j - cs[k].j) - (cs[k].j - cs[k - 1].j) * (cs[k + 1].i - cs[k].i); if (cr) sg.push(Math.sign(cr)); } for (let k = 1; k < sg.length; k++) if (sg[k] === sg[k - 1]) return true; return false; };
      const sinRama = z => !(z.ramas && z.ramas.length), gem2 = (A, B) => junto2(A, B) >= 0.6 && junto2(B, A) >= 0.6, vistos = new Set();
      for (let vuelta = 0; vuelta < 60; vuelta++) { let hecho = false;
        for (let x = 0; x < vivas.length && !hecho; x++) for (let y = x + 1; y < vivas.length && !hecho; y++) { const A = vivas[x], B = vivas[y]; if (A.marco || B.marco || A.length < 2 || B.length < 2 || vistos.has(A) && vistos.has(B)) continue;
          if (!gem2(A, B)) continue; const G = A.length >= B.length ? A : B;
          if (G.length >= 6 && sinRama(G)) { const N = G.splice(G.length >> 1); N.ramas = []; N.pi = G.pi; vivas.push(N); hecho = true; continue; }
          for (const [S, O2] of A.length <= B.length ? [[A, B], [B, A]] : [[B, A], [A, B]]) { if (!sinRama(S)) continue;
            for (const C of vivas) { if (C === S || C === O2 || C.marco || !sinRama(C)) continue; let u = null;
              if (cabo2(S[S.length - 1], C[0])) u = S.concat(C); else if (cabo2(C[C.length - 1], S[0])) u = C.concat(S); else if (cabo2(S[S.length - 1], C[C.length - 1])) u = S.concat(C.slice().reverse()); else if (cabo2(S[0], C[0])) u = S.slice().reverse().concat(C);
              if (!u || u.length > 14 || haceU2(u) || gem2(u, O2)) continue;
              u.ramas = []; u.pi = S.pi; vivas.splice(vivas.indexOf(C), 1); vivas[vivas.indexOf(S)] = u; hecho = true; break; }
            if (hecho) break; }
          if (!hecho) { vistos.add(A); vistos.add(B); } }
        if (!hecho) break; } }
    // en el recinto, los tocones junto al marco (≤ 3 celdas tocando el anillo) se retiran: eran cuñas
    if (O.marco) vivas = vivas.filter(pz => pz.marco || pz.length > 3 || !pz.some(c => c.anillo));
    vivas = vivas.filter(pz => pz.length >= 2);
    // 4c. EL CRUCE, solo en el borde (el autor: «trasvases completos solo al final, en el
    //     borde del canvas; si no, no se dan»). Si el cuerpo toca un borde de salida,
    //     una pieza que apunta hacia él sigue recta POR ENCIMA de lo que haya en medio
    //     hasta salir del pliego. Se pinta la última: su halo corta el pelo sobre la
    //     de debajo, como en el cartel de Múnich.
    const pCruce = params.cruza != null ? params.cruza : (O.cruza != null ? O.cruza : 0.4);
    const salidas = Object.keys(bordes).filter(b => bordes[b] === 'sale');
    if (!O.marco && salidas.length && rng.bool(pCruce)) {
      const haciaBorde = (c, dir) => { const q = centro(c.i + dir[0] * 3, c.j + dir[1] * 3); return (salidas.includes('izq') && q.x < 0) || (salidas.includes('der') && q.x > fw) || (salidas.includes('arriba') && q.y < 0) || (salidas.includes('abajo') && q.y > fh); };
      const cands = [];
      for (const pz of vivas) for (const lado of [0, 1]) { const c = lado ? pz[pz.length - 1] : pz[0], a = lado ? pz[pz.length - 2] : pz[1]; const dir = [c.i - a.i, c.j - a.j];
        const n1 = key(c.i + dir[0], c.j + dir[1]); if (!ocup.has(n1) || dueno.get(n1) === pz) continue;   // tiene que haber alguien delante
        if (!haciaBorde(c, dir)) continue;
        // y lo que haya delante tiene que ir PERPENDICULAR: por encima de una pieza
        // paralela no es un cruce, es un trasvase (solape.js lo cantó, 1,38 W²)
        let bien = true;
        for (let m = 1; m <= 6 && bien; m++) { const q = key(c.i + dir[0] * m, c.j + dir[1] * m); if (!ocup.has(q)) continue; const o = dueno.get(q); if (o === pz) { bien = false; break; }
          const idx = o.findIndex(t => key(t.i, t.j) === q); const a2 = o[max(0, idx - 1)], b2 = o[min(o.length - 1, idx + 1)];
          const od = [b2.i - a2.i, b2.j - a2.j]; if (abs(od[0] * dir[0] + od[1] * dir[1]) > 0) bien = false; }
        if (!bien) continue; cands.push({ pz, lado, dir }); }
      if (cands.length) { const el = cands[rng.int(0, cands.length - 1)]; const c0 = el.lado ? el.pz[el.pz.length - 1] : el.pz[0];
        const extra = []; for (let m = 1; m <= 6; m++) { const q = { i: c0.i + el.dir[0] * m, j: c0.j + el.dir[1] * m }; extra.push(q); const cc = centro(q.i, q.j); if (cc.x < -W || cc.y < -W || cc.x > fw + W || cc.y > fh + W) break; }
        if (el.lado) el.pz.push(...extra); else el.pz.unshift(...extra.reverse()); el.pz.cruza = true;
        vivas.splice(vivas.indexOf(el.pz), 1); vivas.push(el.pz); } }
    // 5. de celdas a eje: centros, cabos alargados media celda menos medio pelo, colineales fuera
    // `rama`: la polilínea empieza en la celda del TRONCO y ese cabo no se alarga: se
    // alargaba Pl/2 − g/2 como los demás y asomaba por el costado de enfrente del
    // tronco —en la rejilla ortogonal, a ras del borde, y su halo de cabo mordía el
    // canal del otro lado medio pelo; en la oblicua de la travesía, Pl/2 > W/2 y
    // salía una V entera en el canal (seed 4260069136)—. Nace en el eje del tronco.
    const ejeDe = (pz, rama) => { const pts = pz.map(c => centro(c.i, c.j));
      const ext = (a, b) => { const dx = a.x - b.x, dy = a.y - b.y, m = hypot(dx, dy) || 1e-9, e = Pl / 2 - g / 2; return { x: a.x + dx / m * e, y: a.y + dy / m * e }; };
      const out = pts.slice(); if (!rama) out[0] = ext(pts[0], pts[1]); out[out.length - 1] = ext(pts[pts.length - 1], pts[pts.length - 2]);
      const simp = [out[0]]; for (let k = 1; k < out.length - 1; k++) { const a = simp[simp.length - 1], b = out[k], c = out[k + 1]; if (abs((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x)) > 1e-6) simp.push(b); } simp.push(out[out.length - 1]); return simp; };
    // 6. la mano sobre el eje: campo lento común, giro por pieza, desvío por vértice
    // LOS ÁNGULOS NO SON DE 90° (el autor): medidos en el calco de la referencia 2 van
    // de 61 a 83° (mediana 77). El campo lento que deforma la rejilla ENTERA es lo que
    // los abre: con ondas de 9–16 anchuras y amplitud `ladeo` × W, el cizallamiento
    // local llega a unos 20° y las paralelas siguen paralelas (el margen no cambia).
    // (el campo `desp` y su jacobiano `jac` están definidos antes del paseo)
    const giraYdesvia = (pl, rot, cx0, cy0) => pl.map((q, i) => { const x = q.x - cx0, y = q.y - cy0; const p = { x: cx0 + x * Math.cos(rot) - y * Math.sin(rot), y: cy0 + x * Math.sin(rot) + y * Math.cos(rot) };
      const a = pl[max(0, i - 1)], b = pl[min(pl.length - 1, i + 1)]; const tx = b.x - a.x, ty = b.y - a.y, tm = hypot(tx, ty) || 1e-9, dd = rng.range(-1, 1) * DESVIO * W;
      return { x: p.x - ty / tm * dd, y: p.y + tx / tm * dd }; });
    // EL BORDE ES RECTO (el autor, sobre las tres referencias: «los que van por el
    // borde son muy rectos, como si hubiese un límite»). El campo que curva los tramos
    // se apaga cerca del contorno del cuerpo: un punto a menos de una celda del
    // exterior no se deforma; a dos celdas, a medias; dentro, entero. Es el límite
    // como protagonista, otra vez: el contorno es la regla y el interior, la mano.
    const bordeDe = (x, y) => { let d = 0; for (; d <= 2; d++) { let fuera = false; for (const [a, b] of DIRS) { const q = { x: x + a * P * (d + 1), y: y + b * P * (d + 1) }; if (!inside(q.x, q.y) || !cabeBorde(q.x, q.y)) { fuera = true; break; } } if (fuera) break; } return d; };
    const despB = (q, liso) => { const f = min(1, bordeDe(q.x, q.y) / 2), fw2 = liso ? 0 : (O.marco ? 1 : f); const r = desp(q), z = liso ? { x: 0, y: 0 } : zigDe(q); return { x: q.x + (r.x - q.x) * fw2 + z.x, y: q.y + (r.y - q.y) * fw2 + z.y, borde: liso ? 0 : f }; };
    // LA ANCHURA LA DA EL CORTE (vuelta 147, `anchoTilt`). El autor: entre dos cuerpos paralelizados la distancia es SIEMPRE la
    // misma, y lo que cambia es la anchura. Con la cizalla, dos vecinas a eje quedan a P·det J/|J·e| la una de la otra (e, la
    // dirección del tramo en la rejilla): la banda es eso menos el pelo. Antes se ensanchaba la rejilla entera 1/cos θ para el
    // peor caso y, donde la banda iba recta, ese ensanche era aire (paralelo.js: 8 % de los puntos juntos a un pelo).
    const factorTramo = (a, b) => { if (!O.anchoTilt) return 1; const l = hypot(b.x - a.x, b.y - a.y) || 1e-9, ex = (b.x - a.x) / l, ey = (b.y - a.y) / l;
      if (abs(ex * ux + ey * uy) < 0.95 && abs(ex * vx + ey * vy) < 0.95) return 1;   // (el escalón oblicuo no tiene vecina a eje)
      const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, J = jac(m.x, m.y), det = J[0] * J[3] - J[1] * J[2], jx = J[0] * ex + J[1] * ey, jy = J[2] * ex + J[3] * ey;
      return clamp((P * det / (hypot(jx, jy) || 1e-9) - g) / W, 0.6, 1.1); };
    const densaF = (pl, liso) => { const out = [despB(pl[0], liso)], fac = [factorTramo(pl[0], pl[1] || pl[0])]; for (let i = 1; i < pl.length; i++) { const a = pl[i - 1], b = pl[i], f = factorTramo(a, b), n = max(1, Math.round(hypot(b.x - a.x, b.y - a.y) / (W * 0.8))); for (let m = 1; m <= n; m++) { out.push(despB({ x: a.x + (b.x - a.x) * m / n, y: a.y + (b.y - a.y) * m / n }, liso)); fac.push(f); } }
      if (fac.length > 1) fac[0] = fac[1]; return { out, fac }; };
    const densa = (pl, liso) => { const out = [despB(pl[0], liso)]; for (let i = 1; i < pl.length; i++) { const a = pl[i - 1], b = pl[i], n = max(1, Math.round(hypot(b.x - a.x, b.y - a.y) / (W * 0.8))); for (let m = 1; m <= n; m++) out.push(despB({ x: a.x + (b.x - a.x) * m / n, y: a.y + (b.y - a.y) * m / n }, liso)); } return out; };
    const ctx = { fw, fh, S, W, g, D: P, mg: S * MARGEN, trazos: [], gubAmp: params.gubia != null ? params.gubia : (rng.bool(P_GUBIA) ? rng.range(GUB_AMP[0], GUB_AMP[1]) : 0), relleno: 1,
                  halo: max(g, params.halo != null ? params.halo * W : g) };
    for (const pz of vivas) {
      // el giro de la pieza, acotado para que sus cabos no se desplacen más de un
      // cuarto de paso: en una espina de doce celdas, 3° la metían en la vecina
      // (solape.js lo cantó)
      // MÁRGENES IGUALES (el autor): entre dos trazos paralelizados el margen nunca es
      // desigual. El giro por pieza y el desvío por vértice abrían las vecinas en cuña,
      // así que se van: la mano es solo el campo común, que curva a las dos juntas.
      let pts = ejeDe(pz);
      // EL ESCALÓN OBLICUO (vuelta 141, `corte`). En la referencia una pieza que se desplaza de lado una sola anchura no
      // lo hace a escuadra: da un paso en diagonal, a 45–60°. Aquí: un tramo de una celda entre dos tramos que siguen la
      // misma dirección es un escalón, y sus dos esquinas se retiran una fracción de celda —el tramo corto queda oblicuo—.
      // Solo donde la diagonal sale a VACÍO (ventana, mordisco, fuera) por al menos uno de sus dos lados. Donde hay vecina, el
      // escalón abre una cuña de blanco contra ella y la incisión deja de ser de pelo; con una cuña por escalón se lee como la referencia.
      const vacia = (i, j) => { const c = cells.get(key(i, j)); return !c || c.mordida; };
      const escalones = new Set(); if (O.jogC && pz.corte) for (let k = 1; k + 2 < pz.length; k++) { const A = pz[k - 1], B = pz[k], C = pz[k + 1], D = pz[k + 2], Xi = B.i - A.i, Xj = B.j - A.j;
        if (C.i - B.i === Xi && C.j - B.j === Xj) continue; if (D.i - C.i !== Xi || D.j - C.j !== Xj) continue;
        if (vacia(C.i - Xi, C.j - Xj) || vacia(B.i + Xi, B.j + Xj)) {   /* (una basta: la diagonal solo se ALEJA de las celdas vecinas —nunca pisa—; con las dos exigidas casi no salía, con ninguna abría dos cuñas) */ const cb = centro(B.i, B.j); escalones.add(Math.round(cb.x) + ',' + Math.round(cb.y)); } }
      if (escalones.size && pts.length >= 4) { const q = pts.map(v => ({ x: v.x, y: v.y }));
        for (let k = 1; k + 2 < q.length; k++) { const a0 = q[k - 1], b = q[k], c = q[k + 1], d = q[k + 2], ab = hypot(b.x - a0.x, b.y - a0.y), bc = hypot(c.x - b.x, c.y - b.y), cd = hypot(d.x - c.x, d.y - c.y);
          if (!escalones.has(Math.round(b.x) + ',' + Math.round(b.y))) continue;
          if (bc > P * 1.25 || ab < P * 1.4 || cd < P * 1.4 || !rng.bool(O.jogC)) continue; const ux = (b.x - a0.x) / ab, uy = (b.y - a0.y) / ab, vx = (d.x - c.x) / cd, vy = (d.y - c.y) / cd; if (ux * vx + uy * vy < 0.9) continue;
          const f = P * rng.range(O.jogF[0], O.jogF[1]); q[k] = { x: b.x - ux * f, y: b.y - uy * f }; q[k + 1] = { x: c.x + vx * f, y: c.y + vy * f }; k++; }
        pts = q; }
      // LA MANO POR PIEZA (vuelta 76, solo con `mano`): cada pieza gira un pelo sobre su centro,
      // lo justo para que su cabo no se coma más de medio canal. Dos piezas vecinas dejan de
      // ser paralelas exactas: el ángulo entre ellas ya no es 90, es 88–93.
      const rot = O.mano ? rng.range(-1, 1) * min(O.mano * RAD, 0.5 * g / max(P, pz.length * P / 2)) : 0;
      const cen = pts.reduce((a, q) => ({ x: a.x + q.x / pts.length, y: a.y + q.y / pts.length }), { x: 0, y: 0 });
      const dF = densaF(giraYdesvia(pts, rot, cen.x, cen.y), !!pz.marco && !zig); pts = dF.out;
      let perfil = null; if (O.anchoTilt) { let L = 0; const acc = [0]; for (let k = 1; k < pts.length; k++) { L += hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y); acc.push(L); } perfil = pts.map((q, k) => [L ? acc[k] / L : 0, dF.fac[k]]); }   // (con zigzag el marco se deforma con la rejilla: por encima de la zona sigue recto, porque ahí el zigzag vale cero)
      const ramas = (pz.ramas || []).map(rc => densa(giraYdesvia(ejeDe(rc, true), rot, cen.x, cen.y)));
      const hWp = W * 0.6, fuera = pts.some(q => q.x < hWp || q.y < hWp || q.x > fw - hWp || q.y > fh - hWp);   // (vuelta 125: sangra quien toca el canto con su tinta, como en la hebra)
      // GROSOR HOMOGÉNEO (el autor): sin gubia —la deriva de anchura abría cuñas entre
      // paralelas— y ±2 % por pieza
      ctx.trazos.push({ pts, segs: segsDe(pts), ramas, W: W * (O.anchoVar ? O.anchoVar[0] + (O.anchoVar[1] - O.anchoVar[0]) * Math.sqrt(rng.range(0, 1)) : rng.range(0.98, 1.02)),   /* (`anchoVar`, vuelta 117: piezas de distinto ancho, SIEMPRE hacia abajo — la pieza fina deja más blanco a sus lados, nunca menos) */ rel: pz === vivas[0] ? 'espina' : 'paseo', sangra: fuera, gubia: perfil ? { perfil } : params.gubia || O.gubia ? gubiaDe(rng, ctx) : null, fin: 'paseo', celdas: pz.length, cruza: !!pz.cruza, marco: !!pz.marco });
    }
    // EL MACIZO SE RECENTRA: lo pintado, no la caja prevista, es lo que se pone en el centro
    // del pliego (las ventanas y las celdas que no se llenan lo descentraban).
    if (O.caja && !Object.keys(bordes).length && ctx.trazos.length) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const t of ctx.trazos) for (const q of t.pts) { x0 = min(x0, q.x); y0 = min(y0, q.y); x1 = max(x1, q.x); y1 = max(y1, q.y); }
      const dx = fw / 2 - (x0 + x1) / 2, dy = fh / 2 - (y0 + y1) / 2, mv = pl => pl.map(q => Object.assign({}, q, { x: q.x + dx, y: q.y + dy }));
      for (const t of ctx.trazos) { t.pts = mv(t.pts); t.segs = segsDe(t.pts); t.ramas = (t.ramas || []).map(mv); } }
    // (Se probó IGUALAR el margen sobre la geometría ya curvada —cada vértice
    // empujado hasta dejar el hueco con su vecino paralelo en D— para sostener una
    // cizalla fuerte en la travesía. Con la cizalla fuerte no bastaba y con la
    // moderada no hacía falta: sin él, 0 de 80 solapes; con él, 1. Ver README, vuelta 27.)
    // LOS CABOS SE ENCARAN: cada cabo que da contra el costado de otra pieza (en te)
    // toma la dirección de ese costado como boca y se pone, a lo largo de su eje, a
    // W/2 + g del eje ajeno: el pelo mide g de esquina a esquina. Sin esto, el campo
    // inclinaba la boca y una esquina quedaba a menos de un pelo (pelo.js, 30 de 60).
    // el marco se pinta el último: su halo corta a quien se le arrime
    { const im = ctx.trazos.findIndex(t => t.marco); if (im >= 0) { const [m] = ctx.trazos.splice(im, 1); ctx.trazos.push(m); } }
    // (vuelta 55) LAS RAMAS TAMBIÉN: su cabo libre se encara igual que los demás, y los cabos de
    // los otros ven las ramas ajenas como costado. No lo hacían, y con la rejilla inclinada
    // por bandas una rama daba contra un costado oblicuo sin retroceder: con 300 obras por
    // tipo, 14 recintos y 9 bloques con solape (la batería, con 10 por configuración, no los veía).
    const segsCon = t => (t.ramas && t.ramas.length) ? t.segs.concat(...t.ramas.map(r => segsDe(r))) : t.segs;
    for (let k = 0; k < ctx.trazos.length; k++) { const tr = ctx.trazos[k]; tr.caras = [null, null]; if (tr.marco) continue;
      for (const [pts, lado, esRama] of [[tr.pts, 0, false], [tr.pts, 1, false]].concat((tr.ramas || []).map(r => [r, 1, true]))) { const e = lado ? pts[pts.length - 1] : pts[0], a = lado ? pts[pts.length - 2] : pts[1];
        const ux2 = e.x - a.x, uy2 = e.y - a.y, um = hypot(ux2, uy2) || 1e-9, u = { x: ux2 / um, y: uy2 / um };
        let best = null, dm = P * 1.3;
        for (let j = 0; j < ctx.trazos.length; j++) { if (j === k || ctx.trazos[j].marco) continue; for (const sg of segsCon(ctx.trazos[j])) {
          const d = pointSegDist(e.x, e.y, sg[0], sg[1], sg[2], sg[3]); if (d < dm) { const dx = sg[2] - sg[0], dy = sg[3] - sg[1], L = hypot(dx, dy) || 1e-9;
            const t = { x: dx / L, y: dy / L }; if (abs(t.x * u.x + t.y * u.y) < 0.88) { dm = d; best = { sg, t, W: ctx.trazos[j].W || W }; } } } }   /* (0,88: costados hasta a 28° del cabo; con las bandas en los dos ejes los hay a menos de 37° y quedaban sin encarar) */
        if (!best) continue;
        const nb0 = { x: -best.t.y, y: best.t.x }, sgn = ((e.x - best.sg[0]) * nb0.x + (e.y - best.sg[1]) * nb0.y) >= 0 ? 1 : -1, nb = { x: nb0.x * sgn, y: nb0.y * sgn };
        const cosA = u.x * nb.x + u.y * nb.y, sinA = Math.sqrt(max(0, 1 - cosA * cosA));
        // el cabo es cuadrado, así que contra un costado OBLICUO (la rejilla de la
        // travesía, 52–70°) la esquina de dentro llega antes que el centro de la boca:
        // (W/2)·sin del ángulo más cerca. Sin ese término, 8 de 80 travesías con solape
        // a 50° (solape.js). La boca retrocede y deja la cuña de aire de la referencia.
        const dPerp = (e.x - best.sg[0]) * nb.x + (e.y - best.sg[1]) * nb.y, quiero = best.W / 2 + g + (tr.W || W) / 2 * sinA;
        // (iba con el signo cambiado: doblaba el error en vez de anularlo.) Y la boca
        // solo AVANZA si el camino está libre: entre el cabo y el costado al que se
        // encara puede haber el cabo de otra pieza casi colineal (recinto, 3°), y
        // avanzar hasta el costado era pasarle por encima. Retroceder siempre se puede.
        if (abs(cosA) > 0.42) { const mueve = clamp((quiero - dPerp) / cosA, -1.2 * W, 1.2 * W); const e2 = { x: e.x + u.x * mueve, y: e.y + u.y * mueve };
          let libreE = true; if (mueve > 0) for (let j = 0; j < ctx.trazos.length && libreE; j++) { if (j === k) continue; for (const sg of segsCon(ctx.trazos[j])) if (pointSegDist(e2.x, e2.y, sg[0], sg[1], sg[2], sg[3]) < quiero - 1e-6) { libreE = false; break; } }
          if (libreE) { if (lado) pts[pts.length - 1] = e2; else pts[0] = e2; } }
        // la boca se encara solo si el giro es ligero (≤ 12°); más, sería un inglete
        if (!esRama && abs(cosA) > 0.978) tr.caras[lado] = best.t; }
      tr.segs = segsDe(tr.pts); }
    holguras(ctx);
    const med = ctx.trazos.length ? medir(ctx.trazos, W, fw, fh) : { ojos: [], ocupacion: 0 };
    const pas = pasillos(ctx.trazos, W, P);
    let vert = 0, quiebros = 0; for (const t of ctx.trazos) { vert += t.pts.length; quiebros += max(0, t.pts.length - 2); }
    const Ls = ctx.trazos.map(t => largoDe(t.pts) / S).sort((a, b) => a - b), lMed = Ls.length ? Ls[Ls.length >> 1] : 0;
    return { trazos: ctx.trazos, W, g, D: P, cerco: 0, patas: 0, masaN: 0, masa: med.ocupacion, objMasa: 0, mano: 1, ventanas: nV,
             pega: 1, recto, vibF: 0, conc: 0, relleno: 1, relCount: { paseo: ctx.trazos.length, ramas: ctx.trazos.filter(t => t.ramas.length).length }, vibra: false,
             orto: true, travesia: false, halo: ctx.halo, cierre: CIERRE_POR, rumbos: [th / RAD],
             // la travesía pide tres piezas al menos: con una o dos la hoja está vacía, y
             // `falta` elige otro intento
             ganchos, deriva: O.marco ? 0 : derivaCaja, boca: bocaCaja,   /* (con marco la deriva no abre la ventana, así que no exime de cerrarla) */ tope: O.tope || 0, ventanaFr: ventanaCaja * P * P / (fw * fh),
             modelo: 'paseo', pedidos: TRAV ? max(3, ctx.trazos.length) : ctx.trazos.length, celdas: cells.size, cobertura: cob, dbg, bordes, ladeo, centros: centros.length,
             ojos: med.ojos, ocupacion: med.ocupacion, pasillos: pas.n, largoPas: pas.largo / W, vert, quiebros,
             largoMax: Ls.length ? Ls[Ls.length - 1] : 0, reparto: lMed > 0 ? Ls[Ls.length - 1] / lMed : 0,
             sangrados: ctx.trazos.filter(x => x.sangra).length };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // EL MODELO DE HEBRA: un meandro maestro y sus paralelas (referencias 1 y 3)
  // ═══════════════════════════════════════════════════════════════════════════
  // Mirada otra vez la referencia 1 (vuelta 28): lo que cuelga del marco no son
  // escaleras a escuadra, son meandros con quiebros OBLICUOS —35 a 60° respecto a la
  // vertical— y cada vecino es una PARALELA EXACTA del anterior, al mismo margen en
  // todo su recorrido, con el cabo escalonado. Eso no sale de una rejilla ni de
  // deformarla (vuelta 27): sale de dibujar un meandro y sacar los demás como
  // paralelas suyas (offsets a k·D), que es lo que hace la mano en el original. La
  // referencia 3 es el mismo gesto a otra escala: una curva maestra que cruza el
  // pliego, una o dos paralelas, y una barra recta por el canto.
  //
  // La regla progresiva (el autor: «el primer trazo influye en el resto») se cumple
  // literalmente: el marco va primero, luego cada haz en orden, y cada trazo nuevo
  // se RECORTA contra lo que ya hay —donde su eje se acerca a otro a menos de D
  // se corta, y el cabo que queda avanza hasta dejar exactamente el pelo—. Nada se
  // solapa porque nada se pinta donde ya hay tinta.
  const HEBRA = {
    // recinto (referencia 1): marco fino de dos o tres lados, dos o tres haces de
    // meandros colgando de la barra, el más denso a un lado (centro de gravedad)
    // (vuelta 38: masa, no alambre. En el original W es 0,063 del ancho del cuerpo y el pelo 0,11 W)
    recinto: { ancho: [0.029, 0.035], gam: [0.12, 0.16], cuerpo: [0.48, 0.56], alto: [0.46, 0.54],
               haces: [2, 3], hebras: [2, 5], jog: [35, 60], recto: [2, 6], quiebro: [1.2, 3], marco: true, barrido: [3, 7],
               // el crecimiento: rachas enganchadas (medidas: 3,3–5,5 W), tramos sueltos, largo del trazo y
               // fracción de la caja que se llena (el calco: 52 %)
               racha: [3.5, 7], libre: [1.2, 2.8], largo: [10, 22], lleno: [0.42, 0.54] },
    // bloque (referencia 2), con las tres variables de la vuelta 33 y lo medido en su
    // calco: piezas gruesas de 5–11 W con 1–3 codos casi a escuadra (60–97°), pegadas
    // al vecino en rachas CORTAS (1,5–2,5 W) y a 2–6 vecinos distintos; un cuerpo más
    // ancho que alto que llena el 55 % de su caja; dos o tres centros de densidad y,
    // entre ellos, las ventanas. No tiene primer trazo (vuelta 31: da igual cuál).
    // (la caja del calco mide 14,6 × 10 anchuras)
    bloque: { ancho: [0.056, 0.066], gam: [0.065, 0.09], cuerpo: [0.8, 0.9], alto: [0.54, 0.64],
              haces: [1, 1], hebras: [1, 1], jog: [35, 55], recto: [1.5, 4], quiebro: [1, 2], marco: false, bloque: true,
              racha: [1.5, 2.6], libre: [1.5, 3.2], largo: [10, 19], lleno: [0.52, 0.6] },
    // travesía (referencia 3): dos o tres hebras anchas que cruzan el pliego y salen
    // por los bordes, con uno o dos quiebros abiertos; una barra recta por un canto
    // (el pelo del original es 0,03 W; a 760 px eso son 2,5 px y el temblor de la mano se lo
    // come: el temblor propio de cada trazo es independiente y mueve cada filo ~0,7 px. Medido con
    // pelo.js: 4 de 40 por debajo con 0,035–0,05, con 0,045–0,06 y con 0,055–0,07. Se queda en
    // 0,065–0,085, que es lo que aguanta la mano; el pelo del original pide otra mano, no otro número.)
    // (vuelta 61: la anchura del calco, 0,087–0,092 del ancho: antes 0,10–0,125. Con ella caben los
    // trazos del original —seis o siete— y la parte acompañada sube del 81 al 90 %.)
    // TRAVESÍA (vuelta 94): pasa a la gramática del cauce. Un haz grueso que entra por un borde, quiebra y sale por
    // otro, con BARRAS a eje del pliego que van del haz al canto. El guion anterior (la ele, el relevo, las barras de
    // una obra concreta) queda en `travesiaGuion`, solo para el laboratorio.
    travesia: { ancho: [0.086, 0.112], gam: [0.06, 0.09], cuerpo: [1, 1], alto: [1, 1], haces: [1, 1], hebras: [1, 1], cauce: true,
                bandas: [2, 3], tramo: [2.1, 4.4], paso: [1.4, 2.8], jog: [28, 55], giros: [4, 7], cauces: [3, 3], brazos: true, girosBrazo: [0, 2], zona: [1, 1], lazo: 0, companeras: [0, 0],
                papel: { llena: 1 }, barras: [0, 1], corte: 0.35, parte: 0.2, puente: 0, pJog: 0.72, pCodo: 0.1, minTrazos: 4, maxTrazos: 8, minHaces: 1 },
    travesiaGuion: { ancho: [0.086, 0.1], gam: [0.065, 0.085], cuerpo: [1, 1], alto: [1, 1],
                haces: [1, 2], hebras: [1, 3], jog: [25, 55], recto: [1, 3], quiebro: [1, 2.2], marco: false, travesia: true, barra: 0.7,
                racha: [4, 7], lleno: [0.30, 0.40] },
    // CAUCE (vuelta 87, laboratorio). La revisión de las referencias: lo que más falta no es otra caja, es el
    // QUIEBRO OBLICUO de bandas que corren juntas. Un cauce es una espina —recta, quiebra en diagonal, vuelve a
    // su rumbo— y un haz de dos a cuatro bandas que son sus paralelas a un pelo: quiebran todas a la vez. Pocas
    // piezas y largas, con cabos que se sueltan del haz y acaban en el blanco o salen del pliego. No es un guion
    // de una obra (la travesía lo es: su ele, su relevo, sus barras): es una gramática.
    // EL DETALLE (vuelta 120, lab): el recorte de la travesía gruesa, una de las tres referencias que mandan. No es otra
    // gramática: es el cauce visto DE CERCA — banda de un sexto del pliego, pelo fino, un haz de tres que entra por un canto
    // y dobla casi a escuadra, un segundo haz, y una barra corta que le llega a escuadra. Tres a seis tintas y mucho canto.
    detalle: { ancho: [0.098, 0.132], gam: [0.035, 0.055], margenZ: 0.4, cuerpo: [1, 1], alto: [1, 1], haces: [1, 1], hebras: [1, 1], cauce: true,
               bandas: [2, 2], tramo: [1.2, 2.6], paso: [0.7, 1.4], jog: [30, 55], giros: [2, 4], cauces: [2, 2], zona: [1, 1], lazo: 0, companeras: [0, 0], acompana: 0, puente: 0,
               barras: [1, 2], corte: 0.25, parte: 0.15, pJog: 0.45, pCodo: 0.4, papel: { llena: 1 }, minTrazos: 3, maxTrazos: 7, minHaces: 1 },
    cauce: { ancho: [0.062, 0.092], gam: [0.07, 0.11], cuerpo: [1, 1], alto: [1, 1], haces: [1, 1], hebras: [1, 1], cauce: true,
             bandas: [2, 4], tramo: [2.4, 6], paso: [1.3, 2.8], jog: [28, 56], giros: [4, 8], cauces: [2, 3], zona: [0.72, 0.95], lazo: 0.3, companeras: [0, 1], acompana: 0.3, puente: 0.3, papel: { pequena: 0.42, llena: 0.40, media: 0.18 } },
    portico: { ancho: [0.046, 0.06], gam: [0.1, 0.16], cuerpo: [1, 1], alto: [1, 1], haces: [1, 1], hebras: [1, 1], cauce: true, portico: true, escuadraP: 0.5, esbelto: [0.74, 0.92],
               bandas: [2, 4], tramo: [2, 4], paso: [1.3, 2.6], jog: [35, 60], giros: [0, 0], cauces: [1, 1], zona: [0.5, 0.7], mastiles: [1, 3], lazo: 0, parte: 0,
               papel: { pequena: 0.55, media: 0.45 }, minTrazos: 4, maxTrazos: 9, minHaces: 1 },
    masa: { ancho: [0.07, 0.092], gam: [0.07, 0.11], cuerpo: [1, 1], alto: [1, 1], haces: [1, 1], hebras: [1, 1], masa: true },
    // EL COLGADO (vuelta 106, lab): un solo haz de dos o tres bandas que entra por un canto —casi siempre el de arriba—,
    // baja y sube en zigzag de quiebro vivo y vuelve a salir por el mismo canto (o muere dentro, cortado en diagonal).
    // Nada más: el resto del pliego es blanco. Es la familia del haz grabado en su forma más corta.
    colgado: { ancho: [0.046, 0.066], gam: [0.08, 0.12], cuerpo: [1, 1], alto: [1, 1], haces: [1, 1], hebras: [1, 1], cauce: true, colgado: true,
               bandas: [2, 3], tramo: [2, 4], paso: [1.3, 2.6], jog: [35, 60], giros: [0, 0], cauces: [1, 1], zona: [0.5, 0.7], lazo: 0, parte: 0, puente: 0,
               bajos: [1, 3], fondo: [0.3, 0.62], vano: [0.6, 0.9], muere: 0.3, papel: { media: 1 }, minTrazos: 2, maxTrazos: 5, minHaces: 1 },
    peine: { ancho: [0.03, 0.042], gam: [0.2, 0.3], cuerpo: [1, 1], alto: [1, 1], haces: [1, 1], hebras: [1, 1], peine: true, caja: [0.5, 0.74], dientes: [2, 4] },
    // NUDO (vuelta 89; familia F de las referencias): el cauce con banda FINA. Más cauces, más quiebros, el pelo ancho
    // (un tercio de la banda), el cuerpo pequeño en el papel y PATAS: bandas que bajan del nudo y acaban en el blanco.
    nudo:  { ancho: [0.036, 0.05], gam: [0.2, 0.3], cuerpo: [1, 1], alto: [1, 1], haces: [1, 1], hebras: [1, 1], cauce: true,
             bandas: [2, 3], tramo: [1.8, 4.4], paso: [1.2, 2.6], jog: [22, 50], giros: [13, 21], cauces: [4, 5], pares: 0.6, junto: true, zona: [0.6, 0.78], patas: [2, 3], ejeH: 0.8, arriba: 0.1, minTrazos: 6, maxTrazos: 12, minHaces: 3, minL: 6.5, lazo: 0.85, companeras: [1, 2], acompana: 0.35, puente: 0.6, puentes: [2, 4], puenteL: [3, 7], puenteQ: 0.75, papel: { pequena: 0.6, media: 0.4 } },
    // LOS LAZOS (vuelta 114, lab): el nudo de lazos de la referencia. Línea fina, dos o tres lazos encadenados en diagonal,
    // cada uno con su compañera paralela a un pelo ancho (el par de líneas), cabos sueltos, sin patas ni puentes.
    lazos: { ancho: [0.023, 0.03], gam: [0.5, 0.8], cuerpo: [1, 1], alto: [1, 1], haces: [1, 1], hebras: [1, 1], cauce: true,
             bandas: [2, 2], tramo: [2.2, 5], paso: [1.2, 2.6], jog: [22, 50], giros: [6, 11], cauces: [1, 2], zona: [0.78, 0.92], arriba: 0.07, minTrazos: 5, maxTrazos: 12, minHaces: 1, minL: 5, lazo: 1, lazosN: [3, 4], pared: 0.95, dentroL: 0.8, companeras: [1, 2], acompana: 0.5, puente: 0, papel: { media: 1 } },
    // EL BUCLE (vuelta 142, solo laboratorio): el nudo de lazos por CONSTRUCCIÓN. La referencia no son polígonos puestos uno
    // al lado de otro: es una cadena que se CORTA. Se traza un cuerpo largo en diagonal, se parte con tres o cuatro cortes
    // casi perpendiculares a su eje, y cada celda se dibuja con su contorno metido media distancia hacia dentro: dos celdas
    // vecinas quedan así con DOS paredes paralelas a un pelo (la pared doble de la referencia), y cada contorno se cierra
    // muriendo a un pelo contra su propio arranque. La línea entra por el canto en la primera celda y sale en pata de la
    // última; la celda mayor lleva dentro un trazo que corre a D de su pared y se quiebra hacia el fondo (el «7»).
    // vibra 0,5 (vuelta 159; el autor: «incluso el acabado de la línea, el trazo»). Visto de cerca contra el original al mismo tamaño de banda:
    // sus filos son RECTOS y tranquilos —la irregularidad es la del grabado, no la del borde—, la anchura casi constante y los cabos limpios;
    // con la mano del cartel (1,5) el filo temblaba cada banda. La del lazo es mucho menor.
    bucle: { vibra: 0.5, esquina: 1, ancho: [0.02, 0.026], gam: [0.32, 0.5], cuerpo: [1, 1], alto: [1, 1], haces: [1, 1], hebras: [1, 1], cauce: true,
             bandas: [1, 1], tramo: [2, 4], paso: [1.2, 2.6], jog: [22, 50], giros: [4, 6], cauces: [0, 0], zona: [0.7, 0.9], arriba: 0.07, minTrazos: 5, maxTrazos: 14, minHaces: 0, minL: 3,   /* (minTrazos 5: de los 24 candidatos gana uno con todas sus celdas y el «7»; con 3 ganaban cadenas de dos celdas) */
             lazo: 0, companeras: [0, 0], acompana: 0, puente: 0, bucle: true, celdasB: [3, 4], papel: { media: 1 } },
    // LA CADENA (vuelta 177, solo laboratorio): el mismo original que `bucle`, por su gramática —celdas que se apoyan en la pared de la anterior—.
    cadena: { vibra: 0.5, esquina: 1, ancho: [0.0192, 0.0225], gam: [0.24, 0.34], cuerpo: [1, 1], alto: [1, 1], haces: [1, 1], hebras: [1, 1], cauce: true,
              bandas: [1, 1], tramo: [2, 4], paso: [1.2, 2.6], jog: [22, 50], giros: [4, 6], cauces: [0, 0], zona: [0.7, 0.9], arriba: 0.07, minTrazos: 4, maxTrazos: 14, minHaces: 0, minL: 3,
              lazo: 0, companeras: [0, 0], acompana: 0, puente: 0, cadena: true, papel: { media: 1 } },
    // EL TEJIDO (vuelta 143, solo laboratorio): el nudo de líneas por construcción. La referencia es una TRAMA, no un reparto:
    // haces verticales que bajan del borde de arriba de la figura (cortados todos a la misma altura), se ondulan a quiebros
    // cortos y siguen en patas; dos horizontales que entran por la izquierda y salen por la derecha; y un lazo a la izquierda
    // que es la vertical de ese lado doblando hacia la derecha para hacerse la horizontal de abajo. Donde dos se cruzan, el
    // que se pone después se interrumpe a un pelo (`pon`): el orden de puesta decide quién pasa por encima.
    tejido: { vibra: 0.6, ancho: [0.026, 0.0295], gam: [0.32, 0.4], cuerpo: [1, 1], alto: [1, 1], haces: [1, 1], hebras: [1, 1], cauce: true,
              bandas: [1, 1], tramo: [2, 4], paso: [1.2, 2.6], jog: [22, 50], giros: [4, 6], cauces: [0, 0], zona: [0.7, 0.9], arriba: 0.07, minTrazos: 5, maxTrazos: 20, minHaces: 0, minL: 3,
              lazo: 0, companeras: [0, 0], acompana: 0, puente: 0, tejido: true, papel: { media: 1 } },
    // EL GESTO (vuelta 144, solo laboratorio): la travesía de la referencia (el cartel de 1972) por construcción. No es un haz
    // que dobla: es un RÍO. Un haz grueso de dos bandas baja de arriba abajo a grandes quiebros oblicuos; por la izquierda una
    // tercera banda corre pegada a él y, donde el haz tuerce, ella SIGUE RECTA —así se separa, como un brazo de río— y acaba
    // tendida y cortada; por la derecha otra llega desde lejos en la prolongación de un tramo del haz y se le junta a un pelo
    // (confluencia). Y a la derecha, un corchete: barra gruesa arriba, línea FINA que baja, barra gruesa abajo.
    // vibra 2,2 (vuelta 152): la mano medida en el cartel —virutas de 0,1–0,25 bandas en los filos libres tras ajustar la gramática al
    // 98,9 %— es mayor que la de por defecto (nudos de ±0,045 W); a 2,2 las barras salían onduladas y algún pelo ondeaba: 1,5, y las barras sin mano (en el cartel son lo más recto: su anchura varía ±1,4 px). El halo corta al vecino con el mismo filo, así que el pelo no cambia.
    gesto: { vibra: 1.5, ancho: [0.068, 0.082], gam: [0.07, 0.1], cuerpo: [1, 1], alto: [1, 1], haces: [1, 1], hebras: [1, 1], cauce: true,
             bandas: [1, 1], tramo: [2, 4], paso: [1.2, 2.6], jog: [22, 50], giros: [4, 6], cauces: [0, 0], zona: [0.7, 0.9], arriba: 0.07, minTrazos: 3, maxTrazos: 12, minHaces: 0, minL: 2,   /* (vuelta 174: 3, no 6 —sin barras ni tercero, la obra tiene 3 o 4 trazos y es de la familia—) */
             lazo: 0, companeras: [0, 0], acompana: 0, puente: 0, gesto: true, papel: { media: 1 } },
  };
  // la paralela de una polilínea a distancia d (positiva: a la izquierda del avance),
  // con las esquinas VIVAS (inglete) y sin los bucles que deja el lado de dentro
  // cuando el tramo es más corto que lo que el inglete se come
  function paralela(pts, d) {
    if (pts.length < 2) return pts.slice();
    // una recta desplazada por tramo; los vértices son las intersecciones de rectas
    // consecutivas. Un tramo cuyo vértice siguiente queda DETRÁS del anterior se ha
    // dado la vuelta —es el bucle del lado de dentro— y se quita su recta; las dos
    // de al lado se cortan entre sí. Hasta que no se dé la vuelta ninguno.
    let L = [];
    for (let i = 0; i + 1 < pts.length; i++) { const dx = pts[i + 1].x - pts[i].x, dy = pts[i + 1].y - pts[i].y, m = hypot(dx, dy); if (m < 1e-9) continue;
      const ux = dx / m, uy = dy / m; L.push({ px: pts[i].x - uy * d, py: pts[i].y + ux * d, ux, uy, len: m }); }
    // dos rectas a menos de ~12° se cortan lejísimos sin darse la vuelta (salían
    // triángulos de medio pliego): ahí no hay inglete, se unen por el punto medio
    const corte = (A, B) => { const den = A.ux * B.uy - A.uy * B.ux; if (abs(den) < 0.2) return null;
      const t = ((B.px - A.px) * B.uy - (B.py - A.py) * B.ux) / den; return { x: A.px + A.ux * t, y: A.py + A.uy * t }; };
    const vertices = () => { const v = []; for (let i = 0; i < L.length; i++) {
        // dos rectas casi paralelas: si comparten vértice (son tramos seguidos del
        // original) el inglete se saca por la bisectriz, exacto —el punto medio se queda
        // corto D·θ²/4, medio píxel con bandas de 90 px, y era el canal a 0,92 g de la ele
        // y su relevo—; si no lo comparten (se quitó una recta entre medias), el medio
        const casi = (A, B) => { const ex = A.px + A.ux * A.len, ey = A.py + A.uy * A.len;
          const vx = ex + A.uy * d, vy = ey - A.ux * d, wx = B.px + B.uy * d, wy = B.py - B.ux * d;   // el vértice original visto desde cada recta
          if (hypot(vx - wx, vy - wy) < 1e-6 * (1 + abs(d))) { const nx = -A.uy - B.uy, ny = A.ux + B.ux, nm = hypot(nx, ny) || 1e-9, c2 = nm / 2; return { x: vx + nx / nm * d / c2, y: vy + ny / nm * d / c2 }; }
          return { x: (ex + B.px) / 2, y: (ey + B.py) / 2 }; };
        const a = i === 0 ? { x: L[0].px, y: L[0].py } : (corte(L[i - 1], L[i]) || casi(L[i - 1], L[i]));
        v.push(a); }
      const u = L[L.length - 1]; v.push({ x: u.px + u.ux * u.len, y: u.py + u.uy * u.len }); return v; };
    for (let guard = 0; guard < pts.length && L.length > 1; guard++) {
      const v = vertices(); let k = -1, peor = 0;
      for (let i = 0; i < L.length; i++) { const s2 = (v[i + 1].x - v[i].x) * L[i].ux + (v[i + 1].y - v[i].y) * L[i].uy; if (s2 < peor) { peor = s2; k = i; }
        // y un tramo que ha crecido más de tres veces el desplazamiento tampoco es
        // una paralela: se quita la recta más corta de las dos que lo flanquean
        if (k < 0 && s2 > L[i].len + 3 * abs(d) + 1e-9) { k = i > 0 && L[i - 1].len < L[i].len ? i - 1 : i; peor = -1e-9; } }
      if (k < 0) break; L.splice(k, 1);
    }
    return vertices();
  }
  // los puntos de una polilínea a lo largo, cada `paso`
  function muestrear(pts, paso) {
    const out = []; if (!pts.length) return out;
    for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], L = hypot(b.x - a.x, b.y - a.y), n = max(1, Math.ceil(L / paso));
      for (let m = 0; m < n; m++) out.push({ x: a.x + (b.x - a.x) * m / n, y: a.y + (b.y - a.y) * m / n, i }); }
    const u = pts[pts.length - 1]; out.push({ x: u.x, y: u.y, i: pts.length - 2 }); return out;
  }
  // quitar los vértices colineales y los tramos de menos de un pelo
  function simplificar(pts) {
    if (pts.length < 3) return pts;
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) { const a = out[out.length - 1], b = pts[i], c = pts[i + 1];
      if (hypot(b.x - a.x, b.y - a.y) < 1e-6) continue;
      if (abs((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x)) > 1e-7 * (1 + hypot(c.x - a.x, c.y - a.y))) out.push(b); }
    out.push(pts[pts.length - 1]); return out;
  }
  function tramarHebra(rng, fw, fh, tipo, params) {
    const O = HEBRA[tipo] || HEBRA.recinto, TRAV = !!O.travesia, BL = !!O.bloque;
    const S = min(fw, fh), rr = v => rng.range(v[0], v[1]);
    const papel = O.cauce ? (params._papel || 'media') : null, pU = params._papelU != null ? params._papelU : 0.5, pV = params._papelV != null ? params._papelV : 0.5;
    const kPapel = papel === 'pequena' ? 0.46 + 0.16 * pU : papel === 'llena' ? 1.08 : 1;   // en la pequeña todo encoge con el cuerpo: es la misma obra más lejos
    const W = (params.ancho ? S * W_MAX * params.ancho : S * rr(O.ancho)) * kPapel;
    const g = W * (params.canal ? params.canal : rr(O.gam)), D = W + g, quiero = W / 2 + g;
    const trazos = [];   // lo ya puesto: { pts, segs, rel }
    // LAS ZONAS VACÍAS (vuelta 43): predicados sobre un punto; `recortar` no deja que ningún
    // trazo entre en ellas. Cada tipo declara las suyas.
    const vacios = [];
    const distA = (x, y, salvo) => { let d = Infinity; for (const t of trazos) { if (t === salvo) continue; for (const sg of t.segs) { const v = pointSegDist(x, y, sg[0], sg[1], sg[2], sg[3]); if (v < d) d = v; } if (t.rsegs) for (const sg of t.rsegs) { const v = pointSegDist(x, y, sg[0], sg[1], sg[2], sg[3]); if (v < d) d = v; } } return d; };
    // EL RECORTE: un trazo nuevo se corta donde su eje queda a menos de D de lo ya
    // puesto; cada trozo que sobrevive (≥ minL) avanza su cabo cortado hasta quedar
    // a W/2 + g del eje ajeno —la boca a un pelo—, y lo que no cabe no se pinta.
    const recortar = (pts, minL) => {
      const ms = muestrear(pts, W / 8), ok = ms.map(q => distA(q.x, q.y) >= D * 0.985 && !vacios.some(f => f(q))), piezas = []; let i = 0;
      while (i < ms.length) { if (!ok[i]) { i++; continue; } let j = i; while (j + 1 < ms.length && ok[j + 1]) j++;
        // el trozo: muestras i..j, con sus vértices originales de en medio
        const seg = [ms[i]]; for (let v = ms[i].i + 1; v <= ms[j].i; v++) seg.push(pts[v]); seg.push(ms[j]);
        let pz = simplificar(seg.map(q => ({ x: q.x, y: q.y })));
        // el cabo cortado avanza hasta el pelo
        const avanza = (lado) => { const e = lado ? pz[pz.length - 1] : pz[0], a = lado ? pz[pz.length - 2] : pz[1]; if (!a) return;
          // el corte está a menos de una muestra del último punto bueno: el cabo avanza
          // como mucho muestra y media. Sin tope, un cabo cortado por un vecino a 0,9 D
          // —que no es cruce y no para el avance— seguía por papel libre hasta 0,25 del
          // lado y volvía a pisar lo cortado (solape.js: 25 de 50, a 0°).
          const ux = e.x - a.x, uy = e.y - a.y, um = hypot(ux, uy) || 1e-9, dx = ux / um, dy = uy / um; let x = e.x, y = e.y, paso = W / 24, n = 0;
          while (n++ < 4 && distA(x + dx * paso, y + dy * paso) >= quiero) { x += dx * paso; y += dy * paso; }
          if (lado) pz[pz.length - 1] = { x, y }; else pz[0] = { x, y }; };
        // el cabo avanza solo si lo que lo cortó está DELANTE (la muestra mala queda a
        // menos de W/2 + g + W/4 de algo): si lo cortó un vecino que pasaba a 0,9 D de
        // lado, no hay boca que encarar, y los dos trozos avanzaban el uno hacia el
        // otro hasta tocarse (seed 2084325969)
        const delante = q => distA(q.x, q.y) < quiero + W / 4;
        if (i > 0 && delante(ms[i - 1])) avanza(0); if (j < ms.length - 1 && delante(ms[j + 1])) avanza(1);
        if (pz.length >= 2 && largoDe(pz) >= minL) piezas.push(pz);
        i = j + 1; }
      return piezas; };
    // EL SEGUIDOR (vueltas 30–32). Sobre los calcos, el 55–70 % de los trazos se
    // explica con inicio, fin y «sigue al vecino a D» (`verificacion/gravedad.js`).
    // Aquí se probó tal cual, como cadena de puntos con muelle: decide bien A QUIÉN
    // se sigue y DÓNDE se suelta, pero dibuja mal —redondea las esquinas, tiembla
    // alrededor de D y el recorte la trocea—. Así que el seguidor se construye con
    // la geometría exacta: la PARALELA del tramo que acompaña, entre dos puntos, y
    // una salida explícita (un quiebro y el camino a su meta).
    // NINGÚN TRAMO DE MENOS DE MEDIA ANCHURA. Un tramo cortísimo con otro rumbo —el cabo
    // de un trozo de paralela que cae junto a un vértice, dos muestras casi juntas— se
    // pinta como un escalón en el filo, y en la travesía un escalón es medio pelo. Se
    // funde con su vecino quitando el vértice de en medio. Todo trazo pasa por aquí.
    const sinCortos = pl => { const o = pl.slice(); for (let guard = 0; guard < 40 && o.length > 2; guard++) { let k = -1;
        for (let i = 0; i + 1 < o.length; i++) if (hypot(o[i + 1].x - o[i].x, o[i + 1].y - o[i].y) < W * 0.5) { k = i; break; }
        if (k < 0) break; o.splice(k + 1 < o.length - 1 ? k + 1 : k, 1); } return o; };
    // el recorte puede dejar en un cabo un muñón de menos de 0,9 W antes del primer
    // quiebro: es una uña, y se quita (el trazo empieza en el quiebro)
    const sinMunon = pz => { while (pz.length > 2 && hypot(pz[1].x - pz[0].x, pz[1].y - pz[0].y) < W * 0.9) pz.shift(); while (pz.length > 2 && hypot(pz[pz.length - 1].x - pz[pz.length - 2].x, pz[pz.length - 1].y - pz[pz.length - 2].y) < W * 0.9) pz.pop(); return pz; };
    // UN TRAZO NO SE PISA A SÍ MISMO (vuelta 132). La paralela de un giro cerrado puede volver sobre sí misma a menos de una
    // anchura: dos tramos de la misma pieza pegados, un borrón de tinta que `solape.js` no veía porque compara piezas de dos
    // en dos. Se mira el eje: un punto a menos de una anchura de otro tramo del mismo trazo que esté a más de 2,2 de recorrido.
    const sePisa = pl => { const ac = arco(pl); for (let i = 0; i + 1 < pl.length; i++) { const L = ac[i + 1] - ac[i], n = max(1, Math.ceil(L / (W / 3)));
        for (let m = 0; m <= n; m++) { const u = m / n, px = pl[i].x + (pl[i + 1].x - pl[i].x) * u, py = pl[i].y + (pl[i + 1].y - pl[i].y) * u, sp = ac[i] + L * u;
          for (let k = 0; k + 1 < pl.length; k++) { if (k === i) continue; const dx = pl[k + 1].x - pl[k].x, dy = pl[k + 1].y - pl[k].y, l2 = dx * dx + dy * dy || 1e-12, t = max(0, min(1, ((px - pl[k].x) * dx + (py - pl[k].y) * dy) / l2));
            if (abs(ac[k] + Math.sqrt(l2) * t - sp) < 2.2 * W) continue; if (hypot(pl[k].x + dx * t - px, pl[k].y + dy * t - py) < W) return true; } } } return false; };
    const pon = (pts0, rel, minL) => { const pts = sinCortos(pts0); for (const pz0 of recortar(pts, minL != null ? minL : W * 2.5)) { const pz = sinMunon(pz0); if (largoDe(pz) < (minL != null ? minL : W * 2.5)) continue; if (pz.length > 3 && sePisa(pz)) continue; trazos.push({ pts: pz, segs: segsDe(pz), rel }); } };
    // gemelo: una polilínea y un trazo puesto que corren paralelos el uno al otro en el 65 % o más
    const fracPar = (A, B) => { const ms = muestrear(A, W / 3); let n = 0; for (const q of ms) { let ok = false; for (let i = 0; i + 1 < B.length && !ok; i++) { const d = pointSegDist(q.x, q.y, B[i].x, B[i].y, B[i + 1].x, B[i + 1].y); if (d > 0.75 * D && d < 1.4 * D) ok = true; } if (ok) n++; } return n / (ms.length || 1); };
    const esGemelo = pts => trazos.some(t => fracPar(pts, t.pts) >= 0.62 && fracPar(t.pts, pts) >= 0.62);
    // EL REMATE (vuelta 63; el autor: «todas impactan contra la otra o acaban saliendo del
    // marco… las tuyas quedan muchas rotas, y cuando se juntan no se juntan limpio, línea
    // contra línea»). `cabos.js` lo midió: 21 % de los cabos acababan pegados al costado de
    // otro trazo, a media carrera. Un cabo solo tiene dos finales: SALE del pliego, o CHOCA
    // contra el costado de otro —y entonces su último tramo va a escuadra con ese costado,
    // para que la boca quede paralela al filo y entre los dos solo haya un pelo, no una cuña—.
    // `cercaDe` separa lo que el cabo lleva DE LADO (casi paralelo a su rumbo) de lo que
    // tiene DELANTE; `rematar` marcha recto desde un punto y devuelve el final, o null.
    const cercaDe = (x, y, ux, uy, salvo) => { let lat = Infinity, fr = Infinity, sf = null; for (const t of trazos) { if (t === salvo) continue; for (const Ls of [t.segs, t.rsegs || []]) for (const sg of Ls) { const d = pointSegDist(x, y, sg[0], sg[1], sg[2], sg[3]); if (d > D * 1.7) continue;
          const lx = sg[2] - sg[0], ly = sg[3] - sg[1], c = abs(ux * lx + uy * ly) / (hypot(lx, ly) || 1e-9); if (c > 0.5) { if (d < lat) lat = d; } else if (d < fr) { fr = d; sf = sg; } } } return { lat, fr, sf }; };
    const dentroH = (x, y, m) => x > -m && y > -m && x < fw + m && y < fh + m;
    const marcha = (p0, ux, uy, salvo) => { for (let s = W / 8; s < W * 14; s += W / 8) { const x = p0.x + ux * s, y = p0.y + uy * s; if (!dentroH(x, y, W * 1.2)) return { tipo: 'sale', x, y, L: s };
        if (vacios.some(f => f({ x, y }))) return null; const c = cercaDe(x, y, ux, uy, salvo); if (s > W * 0.6 && c.lat < D * 0.985) return null; if (c.fr < D * 0.985) return { tipo: 'frente', sg: c.sf, L: s }; } return null; };
    const rematar = (p0, ux, uy, salvo, cMin) => { const r = marcha(p0, ux, uy, salvo); if (!r) return null; if (r.tipo === 'sale') return { x: r.x, y: r.y, tipo: 'sale' };
      const sg = r.sg, lx0 = sg[2] - sg[0], ly0 = sg[3] - sg[1], lm = hypot(lx0, ly0) || 1e-9, lx = lx0 / lm, ly = ly0 / lm; let nx = -ly, ny = lx; if (nx * ux + ny * uy < 0) { nx = -nx; ny = -ny; }
      if (nx * ux + ny * uy < (cMin || 0.866)) return null;                                  // más de 30° de corrección: no es un choque, es un roce
      const dl = (sg[0] - p0.x) * nx + (sg[1] - p0.y) * ny, L = dl - (W / 2 + g * 1.05); if (L < W * 0.9) return null;
      const E = { x: p0.x + nx * L, y: p0.y + ny * L, tipo: 'junta' };
      for (const k of [-1, 1]) { const u = ((E.x + k * lx * W / 2 - sg[0]) * lx + (E.y + k * ly * W / 2 - sg[1]) * ly) / lm; if (u < 0.02 || u > 0.98) return null; }   // la boca entera cae sobre ese costado, no en su esquina
      for (let s = W / 8; s < L; s += W / 8) { const x = p0.x + nx * s, y = p0.y + ny * s; if (vacios.some(f => f({ x, y }))) return null; const c = cercaDe(x, y, nx, ny, salvo); if (s > W * 0.6 && c.lat < D * 0.985) return null; if (c.fr < W / 2 + g && c.sf !== sg) return null; }
      const cE = cercaDe(E.x, E.y, nx, ny, salvo); if (cE.lat < D * 0.985 || cE.fr < W / 2 + g) return null; return E; };
    // el cabo de un trazo que acompaña a otro: se suelta de él —un quiebro leve y luego el
    // giro, como las compañeras— y sigue recto hasta salir o chocar. Si ya tiene tinta
    // delante (lo cortó un trazo de frente) o ya está fuera, se deja.
    const soltarCabo = (pl, sinRetiro) => { const e = pl[pl.length - 1], a = pl[pl.length - 2], m = hypot(e.x - a.x, e.y - a.y) || 1e-9, ux = (e.x - a.x) / m, uy = (e.y - a.y) / m;
      if (!dentroH(e.x, e.y, -W * 0.3)) return pl;
      { const c = cercaDe(e.x, e.y, ux, uy); if (c.sf && c.fr < (W / 2 + g) * 1.3) { const lx = c.sf[2] - c.sf[0], ly = c.sf[3] - c.sf[1]; if (abs(ux * lx + uy * ly) / (hypot(lx, ly) || 1e-9) < 0.2) return pl; } }   /* ya choca de frente y a escuadra: se deja */
      let nx = -uy, ny = ux; if (distA(e.x + nx * W * 0.3, e.y + ny * W * 0.3) < distA(e.x - nx * W * 0.3, e.y - ny * W * 0.3)) { nx = -nx; ny = -ny; }
      { const r0 = rematar(e, ux, uy); if (r0) return pl.concat([{ x: r0.x, y: r0.y }]); }   /* primero, recto: si delante hay un costado donde chocar limpio o el borde, no hace falta soltarse */
      const sg = ux * ny - uy * nx >= 0 ? 1 : -1, rot = q => ({ x: ux * Math.cos(q) - uy * Math.sin(q), y: ux * Math.sin(q) + uy * Math.cos(q) });
      for (let k = 0; k < 5; k++) { const d1 = rot(sg * rng.range(12, 18) * RAD), L1 = W * rng.range(1.1, 1.5), d2 = rot(sg * rng.range(38, 64) * RAD), p1 = { x: e.x + d1.x * L1, y: e.y + d1.y * L1 };
        let ok = true; for (let s = W / 4; s <= L1 && ok; s += W / 8) if (distA(e.x + d1.x * s, e.y + d1.y * s) < D * 0.985) ok = false; if (!ok) continue;
        const r = rematar(p1, d2.x, d2.y); if (r) return pl.concat([p1, { x: r.x, y: r.y }]); }
      // el cabo metido en una horquilla (lo cortó un trazo que le viene en diagonal): se
      // retira una anchura o dos y desde ahí dobla —hasta 50°— para chocar a escuadra
      { const tot = largoDe(pl); for (const rec of [1, 1.6, 2.2]) { if (tot - W * rec < W * 2) break; const p2 = subPoli(pl, 0, tot - W * rec); if (p2.length < 2) continue; const e2 = p2[p2.length - 1], a2 = p2[p2.length - 2], m2 = hypot(e2.x - a2.x, e2.y - a2.y) || 1e-9;
          const r = rematar(e2, (e2.x - a2.x) / m2, (e2.y - a2.y) / m2, null, 0.64); if (r && r.tipo === 'junta') return p2.concat([{ x: r.x, y: r.y }]); } }
      // y si tampoco: se retira más —hasta cuatro anchuras— y desde ahí se suelta hacia fuera
      if (!sinRetiro) { const tot = largoDe(pl); for (const rec of [1.5, 2.5, 3.5, 4.5]) { if (tot - W * rec < W * 2.5) break; const p2 = subPoli(pl, 0, tot - W * rec); if (p2.length < 2) continue; const r = soltarCabo(p2, true); if (r && r !== p2) return r; } }
      return null; };
    const soltarCabos = pl => { const a = soltarCabo(pl); if (!a) return null; const b = soltarCabo(a.slice().reverse()); return b ? b.reverse() : null; };
    // ── el cuerpo ────────────────────────────────────────────────────────────
    // LA CAJA RECOMPONE CON EL PLIEGO: en apaisado se ensancha y en vertical se alarga
    // (el lado largo a la potencia 0,7: crece con el papel sin llenarlo). Antes medía
    // lo mismo en los tres formatos y la obra era la del cuadrado, centrada.
    const ancho = S * rr(O.cuerpo) * Math.pow(fw / S, 0.7), alto = S * rr(O.alto) * Math.pow(fh / S, 0.7);
    const x0 = TRAV ? -W : (fw - ancho) / 2 + rng.range(-0.03, 0.03) * S, y0 = TRAV ? -W : (fh - alto) / 2 - 0.03 * S + rng.range(-0.02, 0.02) * S;
    const x1 = TRAV ? fw + W : x0 + ancho, y1 = TRAV ? fh + W : y0 + alto;
    const lado = rng.bool(0.5) ? -1 : 1;   // hacia dónde pesa la obra (centro de gravedad)
    // (el plan del cuerpo va antes que el marco: cuántas hebras lleva cada racimo)
    let pataEnfrente = false;   // si existe la pata del lado contrario al canto (de ella pueden nacer trazos)
    const nH = rng.int(O.haces[0], O.haces[1]);
    const ns = []; for (let h = 0; h < nH; h++) ns.push(h === 0 ? rng.int(O.hebras[1] - 1, O.hebras[1]) : rng.int(O.hebras[0], O.hebras[0] + 1));
    // ── los haces ────────────────────────────────────────────────────────────
    // el meandro maestro: baja desde la barra con tramos verticales y quiebros
    // oblicuos (jog) a uno y otro lado —nunca dos seguidos al mismo lado más de
    // 90° acumulados: eso sería la U—, y acaba en un barrido horizontal hacia el
    // lado que pesa
    // (`ult` recuerda el lado del último quiebro: el siguiente va al otro lado casi
    // siempre —un meandro, no una deriva—, y la deriva acumulada nunca pasa de 60°)
    const meandro = (xs, ys, yFin, haciaLado, conBarrido, xMin, xMax, sinH) => {
      // NUNCA UN ÁNGULO AGUDO: el inglete de una paralela exterior crece con 1/sin(θ/2)
      // y a 45° una paralela a 4·D saca una púa de medio pliego. Así que: tras un
      // tramo horizontal el quiebro sigue hacia el mismo lado; entre dos quiebros
      // hay siempre un tramo vertical; y la deriva acumulada no pasa de 50°.
      const pts = [{ x: xs, y: ys }]; let x = xs, y = ys, acum = 0, ult = 0, ultimoH = 0;
      y += W * rr(O.recto) * 0.7; pts.push({ x, y });
      let guard = 0;
      while (y < yFin - W * 2.5 && guard++ < 24) {
        const th = rr(O.jog) * RAD;
        let sgn = ultimoH ? ultimoH : acum > 50 * RAD ? -1 : acum < -50 * RAD ? 1 : ult === 0 ? (rng.bool(0.5) ? 1 : -1) : (rng.bool(0.72) ? -ult : ult);
        const L = W * rr(O.quiebro);
        // dentro del recinto: si el quiebro se saldría del marco, va al otro lado (y si
        // venía de un horizontal hacia fuera, acaba aquí: no hay ángulo agudo que valga)
        if (xMin != null && (x + Math.sin(th) * (L + 3 * W) * sgn < xMin || x + Math.sin(th) * (L + 3 * W) * sgn > xMax)) { if (ultimoH) break; sgn = -sgn; }
        x += Math.sin(th) * L * sgn; y += Math.cos(th) * L; pts.push({ x, y }); acum += th * sgn; ult = sgn; ultimoH = 0;
        if (!sinH && rng.bool(0.3)) { const Lh = W * rng.range(1.5, 3.5); x += Lh * sgn; pts.push({ x, y }); ultimoH = sgn; }
        const Lv = W * rr(O.recto); y += Lv; pts.push({ x, y }); acum *= 0.4;
      }
      // el barrido final, horizontal, hacia el lado que pesa (nunca contra el último quiebro)
      if (conBarrido) { const Lb = W * rr(O.barrido || [3, 7]); x += Lb * (ultimoH ? ultimoH : haciaLado); pts.push({ x, y }); }
      return pts; };
    const arco = pl => { const a = [0]; for (let i = 1; i < pl.length; i++) a.push(a[i - 1] + hypot(pl[i].x - pl[i - 1].x, pl[i].y - pl[i - 1].y)); return a; };
    const subPoli = (pl, s0, s1) => { const ac = arco(pl), en = sv => { let i = 0; while (i + 2 < pl.length && ac[i + 1] < sv) i++; const L = ac[i + 1] - ac[i] || 1e-9, u = clamp((sv - ac[i]) / L, 0, 1); return { x: pl[i].x + (pl[i + 1].x - pl[i].x) * u, y: pl[i].y + (pl[i + 1].y - pl[i].y) * u }; };
      const out = [en(s0)]; for (let i = 1; i < pl.length - 1; i++) if (ac[i] > s0 + 1e-6 && ac[i] < s1 - 1e-6) out.push({ x: pl[i].x, y: pl[i].y }); out.push(en(s1)); return out; };
    let haces = 0, patasN = 0; const puestos = new Set(), redQ = [0, 0];
    if (O.masa) {
      // MASA Y MARCO (vuelta 97; familia E de las referencias). Todo a eje y sin un solo quiebro: un marco del tamaño del
      // pliego —dos postes que bajan hasta sangrar y dos medios dinteles—, un TRAVESAÑO grueso que lo cruza, y en el centro
      // dos o tres BLOQUES verticales, más anchos que nada, a distinta altura. Los bloques parten el travesaño: entre cada
      // dos tintas, un pelo. Es el único tipo con DOS GROSORES: la banda del marco y la masa de los bloques.
      const sangra = rng.bool(0.5), mx = sangra ? -W * 0.2 : fw * rng.range(0.06, 0.1), yT = sangra ? W * 0.3 : fh * rng.range(0.07, 0.11), yB = fh + W * 2;
      const xL = mx + W / 2, xR = fw - mx - W / 2, kB = rng.range(1.35, 1.9), Wb = W * kB, yBar = fh * rng.range(0.3, 0.42);
      let nBl = rng.int(2, 3); const ks = [], xs = []; for (let k = 0; k < nBl; k++) ks.push(rng.range(1.5, 2.4));
      const gB = g * 1.35, anchoDe = () => ks.reduce((a, k) => a + W * k, 0) + (ks.length - 1) * gB, cabe = (xR - xL) - W * 6.6;   // los bloques y, a cada lado, poste, pelo y al menos anchura y media de travesaño
      while (anchoDe() > cabe && ks.length > 2) ks.pop(); if (anchoDe() > cabe) { const f = cabe / anchoDe(); for (let k = 0; k < ks.length; k++) ks[k] = max(1.15, ks[k] * f); } nBl = ks.length; const ancho = anchoDe();
      let x = clamp((xL + xR) / 2 - ancho / 2 + rng.range(-0.08, 0.08) * fw, xL + W * 2.2, xR - W * 2.2 - ancho); const x0 = x;   // los bloques, siempre con travesaño a los dos lados
      const rect = (pts, wk, rel) => trazos.push({ pts, segs: segsDe(pts), rel: rel || 'hebra', wk });
      const tops = [], bots = [];
      for (let k = 0; k < nBl; k++) { const wk = ks[k], xc = x + W * wk / 2; xs.push(xc); x += W * wk + gB;
        const top = max(yT + (k === (nBl >> 1) && rng.bool(0.6) ? 0 : W * rng.range(1.6, 4)), yBar - Wb / 2 - W * rng.range(1.2, 5)), bot = yBar + Wb / 2 + W * rng.range(0.6, 4.2); tops.push(top); bots.push(bot);
        rect([{ x: xc, y: top }, { x: xc, y: bot }], wk); }   /* (sin ladeo: con el pelo a 0,07 W, seis centésimas de inclinación se lo comían entre dos bloques) */
      const x1 = x - gB;
      // el travesaño, partido por los bloques; y los postes, partidos por el travesaño
      const izq = sangra ? -W * 2 : xL - W / 2, der = sangra ? fw + W * 2 : xR + W / 2;
      rect([{ x: izq, y: yBar }, { x: x0 - g, y: yBar + rng.range(-0.05, 0.05) * W }], kB);
      rect([{ x: x1 + g, y: yBar + rng.range(-0.05, 0.05) * W }, { x: der, y: yBar }], kB);
      const xa = x0 - g - W * rng.range(0.2, 1.6), xb = x1 + g + W * rng.range(0.2, 1.6), yUp = yBar - Wb / 2 - g, yDn = yBar + Wb / 2 + g;
      if (!sangra) { rect([{ x: xL, y: yUp }, { x: xL, y: yT + W / 2 }, { x: min(xa, xs[0] - W * ks[0] / 2 - g), y: yT + W / 2 }], 1); rect([{ x: xR, y: yUp }, { x: xR, y: yT + W / 2 }, { x: max(xb, xs[nBl - 1] + W * ks[nBl - 1] / 2 + g), y: yT + W / 2 }], 1); }
      else { rect([{ x: xL, y: yUp }, { x: xL, y: -W * 2 }], 1); rect([{ x: xR, y: yUp }, { x: xR, y: -W * 2 }], 1); }
      rect([{ x: xL, y: yDn }, { x: xL + rng.range(-0.1, 0.1) * W, y: yB }], 1); rect([{ x: xR, y: yDn }, { x: xR + rng.range(-0.1, 0.1) * W, y: yB }], 1);
      // los medios dinteles no pueden pisar un bloque que suba hasta arriba: se recortan a un pelo de él
      for (const t of trazos) if (t.pts.length === 3) { const e = t.pts[2]; for (let k = 0; k < nBl; k++) if (tops[k] < yT + W + g) { const a = xs[k] - W * ks[k] / 2 - g, b = xs[k] + W * ks[k] / 2 + g; if (t.pts[0].x < xs[k]) e.x = min(e.x, a); else e.x = max(e.x, b); } t.segs = segsDe(t.pts); }
    } else if (O.peine) {
      // EL PEINE (vuelta 95; familia C de las referencias). Una sola línea fina que hace esquina —un dintel y un poste, a
      // veces con un tercer lado corto— y DIENTES hacia dentro: cortos, desiguales, a escuadra, alguno con codo. Es una
      // sola tinta: los dientes son ramas del mismo trazo, no piezas a un pelo. Casi todo es papel.
      const bw = S * rr(O.caja) * Math.pow(fw / S, 0.7), bh = S * rng.range(O.caja[0] * 0.75, O.caja[1] * 0.9) * Math.pow(fh / S, 0.7);
      const ox = fw / 2 - bw / 2 + rng.range(-0.06, 0.06) * fw, oy = fh * rng.range(0.4, 0.47) - bh / 2;
      const sim = rng.int(0, 3), T = q => { const u = sim & 1 ? bw - q.x : q.x, v = sim & 2 ? bh - q.y : q.y; return { x: ox + u, y: oy + v }; };   // las cuatro esquinas posibles
      const j = () => rng.range(-0.012, 0.012) * S, hA = bh * rng.range(0.14, 0.38), tercero = rng.bool(0.75);
      const B = { x: j(), y: j() }, C = { x: bw + j(), y: j() }, Dp = { x: bw + j(), y: bh + j() }, A = { x: j(), y: hA };
      const eje = (tercero ? [A, B] : [B]).concat([{ x: bw * 0.5, y: j() * 0.6 }, C, { x: bw + j() * 0.6, y: bh * 0.5 }, Dp]);
      const ramas = [], n1 = rng.int(O.dientes[0], O.dientes[1]), n2 = rng.int(O.dientes[0], O.dientes[1]); let hMax = 0;
      const reparte = (n, a, b) => { const xs = []; for (let k = 0; k < 60 && xs.length < n; k++) { const x = rng.range(a, b); if (xs.every(y => abs(y - x) > W * 2.6)) xs.push(x); } return xs.sort((p, q) => p - q); };
      for (const x of reparte(n1, W * 3, bw - W * 6)) { const L = W * rng.range(1.2, 3.8); hMax = max(hMax, L); ramas.push([{ x, y: 0 }, { x: x + j() * 0.3, y: L }]); }
      for (const y of reparte(n2, hMax + W * 2.8, bh - W * 2.5)) { const L = W * rng.range(1.5, 4.8), pl = [{ x: bw, y }, { x: bw - L, y: y + j() * 0.3 }]; if (rng.bool(0.35)) pl.push({ x: bw - L + j() * 0.2, y: y + W * rng.range(1.3, 2.4) }); ramas.push(pl); }
      if (tercero && rng.bool(0.6)) ramas.push([{ x: 0, y: hA }, { x: W * rng.range(1.2, 2.6), y: hA + j() * 0.3 }]);                                                                     // el pie del lado corto
      const pts = eje.map(T), rs = ramas.map(r => r.map(T));
      trazos.push({ pts, segs: segsDe(pts), rel: 'hebra', ramas: rs, rsegs: [].concat(...rs.map(r => segsDe(r))) });
    } else if (O.cauce) {
      const zona0 = rr(O.zona), zona = papel === 'pequena' ? 0.34 + 0.14 * pU : zona0;
      let zw = S * zona * Math.pow(fw / S, 0.75) / 2, zh = S * zona * Math.pow(fh / S, 0.75) / 2;
      if (papel === 'pequena') { const k = rng.range(1.05, 1.35); if (fh > fw) { zw *= k; zh /= k; } else if (fw > fh) { zh *= 1.1; zw /= 1.1; } }   // a contrapelo del papel
      if (papel === 'llena') { const mz = O.margenZ != null ? O.margenZ : 2.2; zw = fw / 2 - W * mz; zh = fh / 2 - W * mz; }
      const zx0 = fw / 2 + rng.range(-1, 1) * (fw / 2 - zw) * 0.5, zy0 = fh / 2 + rng.range(-1, 1) * (fh / 2 - zh) * 0.5 - (O.arriba || 0) * fh;
      const zx = papel === 'pequena' ? fw * (0.5 + (pV - 0.5) * 0.16) : papel === 'llena' ? fw / 2 : zx0, zy = papel === 'pequena' ? fh * (0.40 + 0.06 * pV) : papel === 'llena' ? fh / 2 : zy0;   // la pequeña, con el centro por encima de la mitad   // el cuerpo no va centrado
      const enZona = (x, y, m) => abs(x - zx) < zw + m && abs(y - zy) < zh + m;
      const lejos = (x, y, r) => distA(x, y) >= r;
      // la espina: desde p0 con rumbo h (grados), tramos rectos y quiebros; `media` es media anchura del haz
      const espina = (p0, h0, media, sale, girosB) => { const pts = [p0]; let h = h0, x = p0.x, y = p0.y, codos = 0; const nG = girosB ? rng.int(girosB[0], girosB[1]) : rng.int(O.giros[0], O.giros[1]);
        const libre = (ax, ay, bx, by, desde) => { const n = max(2, Math.ceil(hypot(bx - ax, by - ay) / (W / 3)));
          for (let m = 1; m <= n; m++) { const qx = ax + (bx - ax) * m / n, qy = ay + (by - ay) * m / n;
            if (!enZona(qx, qy, 0) && !(sale && pts.length === 1)) return false; if (vacios.length && vacios.some(f => f({ x: qx, y: qy }))) return false;   /* (solo el primer tramo viene de fuera: con el pliego entero por zona la espina se iba a rozar los bordes) */
            if (hypot(qx - p0.x, qy - p0.y) > desde && !lejos(qx, qy, media + D * 1.6)) return false;
            for (let i = 0; i + 3 < pts.length; i++) if (pointSegDist(qx, qy, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y) < 2 * media + D * 1.5) return false; }   /* (los dos tramos anteriores no cuentan: tras un paso en diagonal el de antes queda a un paso, y la espina moría en su primer quiebro) */
          return true; };
        const avanza = (L, desde) => { const bx = x + Math.cos(h * RAD) * L, by = y + Math.sin(h * RAD) * L; if (!libre(x, y, bx, by, desde)) return false; x = bx; y = by; pts.push({ x, y }); return true; };
        if (!avanza(W * rr(O.tramo), media + D * 2.2)) { if (!avanza(W * 2.2, media + D * 2.2)) return null; }
        for (let k = 0; k < nG; k++) { let hecho = false;
          for (let prueba = 0; prueba < 6 && !hecho; prueba++) { const hA = h, xA = x, yA = y, nA = pts.length, sg = rng.bool(0.5) ? 1 : -1, r0 = rng.range(0, 1), pJ = O.pJog != null ? O.pJog : 0.62,
              r = O.codoMin && codos < O.codoMin && k >= (nG >> 1) - 1 && prueba < 4 ? pJ + 0.001 : r0;   // (travesía: si a media obra el haz aún no ha doblado a escuadra, dobla)
            if (r < (O.pJog != null ? O.pJog : 0.62)) { const a = sg * rr(O.jog); h = hA + a; if (avanza(W * rr(O.paso), 0)) { h = hA + (rng.bool(0.8) ? 0 : sg * rng.range(84, 96)); if (avanza(W * rr(O.tramo), 0)) hecho = true; } }   // el paso en diagonal y de vuelta al rumbo
            else if (r < (O.pJog != null ? O.pJog : 0.62) + (O.pCodo != null ? O.pCodo : 0.24)) { h = hA + sg * rng.range(84, 96); if (avanza(W * rr(O.tramo), 0)) { hecho = true; codos++; } }                                                           // el codo
            else { h = hA + sg * rr(O.jog); if (avanza(W * rr(O.tramo), 0)) hecho = true; }                                                                                             // cambia de rumbo y se queda
            if (!hecho) { h = hA; x = xA; y = yA; pts.length = nA; } }
          if (!hecho) break; }
        return pts.length >= 3 ? pts : null; };
      // EL LAZO (vuelta 90): una banda que da la vuelta a un vacío y vuelve a morir contra su propio arranque, a un pelo.
      // Es un polígono irregular de cinco a siete lados —no una caja—: el vacío encerrado tiene la forma que le deja la
      // mano. Arranca con una cola que viene de fuera y puede llevar compañeras por fuera, a tramos. Nadie entra en él.
      let lazos = 0;
      // LAZOS ENCADENADOS (vuelta 114, tipo `lazos`): la referencia del nudo de lazos no tiene un lazo sino dos o tres,
      // polígonos irregulares puestos uno junto a otro a lo largo de una diagonal. `lazosN` dice cuántos; cada uno nace
      // pegado al anterior (se arrima hasta donde quepa) y es algo menor. Sin `lazosN` todo sigue como estaba.
      const nLz = O.lazosN ? rng.int(O.lazosN[0], O.lazosN[1]) : 1, ejeLz = O.lazosN ? (rng.bool(0.5) ? 1 : -1) * rng.range(22, 48) * RAD : 0, sLz = O.lazosN && rng.bool(0.5) ? -1 : 1; let prevLz = null; const compLz = [], lzs = [];
      if (O.lazo && rng.bool(O.lazo)) for (let li = 0; li < nLz; li++) { let hechoLz = false, nLejos = 0; for (let intento = 0; intento < (O.lazosN ? 160 : 12) && !hechoLz; intento++) {
        const nV = rng.int(5, 7), escLz = O.lazosN ? (li ? (nLz > 2 ? 0.74 : 0.9) * rng.range(0.55, 0.9) : (nLz > 2 ? 0.98 : 1.05)) : 1   /* (vuelta 134: el primero manda —grande— y los que nacen de su pared son claramente menores) */, rx = zw * rng.range(0.36, 0.6) * escLz, ry = zh * rng.range(0.32, 0.56) * escLz, cx0 = zx + rng.range(-0.3, 0.3) * zw, cy0 = zy + rng.range(-0.3, 0.3) * zh, a0 = rng.range(0, 360), sent = rng.bool(0.5) ? 1 : -1, vs = [];
        let cxL = cx0, cyL = cy0;
        if (O.lazosN) { const ux0 = Math.cos(ejeLz) * sLz, uy0 = Math.sin(ejeLz); if (!prevLz) { cxL = zx - ux0 * zw * 0.55 + rng.range(-0.08, 0.08) * zw; cyL = zy - uy0 * zh * 0.55 + rng.range(-0.08, 0.08) * zh; }
          else { const sep = (prevLz.r + (rx + ry) / 2) * (0.8 + 0.05 * nLejos), des = rng.range(-0.25, 0.25); cxL = prevLz.x + (ux0 - uy0 * des) * sep; cyL = prevLz.y + (uy0 + ux0 * des) * sep; } }
        for (let k = 0; k < nV; k++) { const an = (a0 + sent * (k + rng.range(-0.28, 0.28)) * 360 / nV) * RAD, rad = rng.range(0.74, 1.16); vs.push({ x: cxL + Math.cos(an) * rx * rad, y: cyL + Math.sin(an) * ry * rad }); }
        // LA PARED COMÚN (vuelta 123): en la referencia dos lazos vecinos comparten un lado —el par de líneas a un pelo es la
        // pared de los dos—. El lazo siguiente toma el lado del anterior que mira al eje de la cadena, lo copia a un pelo
        // por fuera, y abre el resto de su polígono hacia fuera en abanico.
        let pared = false;
        if (O.pared && prevLz && prevLz.vs && rng.bool(O.pared)) { const pv = prevLz.vs, ux0 = Math.cos(ejeLz) * sLz, uy0 = Math.sin(ejeLz); let mk = -1, mv = -Infinity;
          for (let k = 0; k + 1 < pv.length; k++) { const mx = (pv[k].x + pv[k + 1].x) / 2 - prevLz.x, my = (pv[k].y + pv[k + 1].y) / 2 - prevLz.y, l = hypot(pv[k + 1].x - pv[k].x, pv[k + 1].y - pv[k].y), sc = (mx * ux0 + my * uy0) / (hypot(mx, my) || 1e-9) + rng.range(-0.25, 0.25); if (l > W * 4 && sc > mv) { mv = sc; mk = k; } }
          if (mk >= 0) { const A0 = pv[mk], B0 = pv[mk + 1], l = hypot(B0.x - A0.x, B0.y - A0.y), tx = (B0.x - A0.x) / l, ty = (B0.y - A0.y) / l; let nx = -ty, ny = tx; if ((A0.x + B0.x) / 2 * nx + (A0.y + B0.y) / 2 * ny - (prevLz.x * nx + prevLz.y * ny) < 0) { nx = -nx; ny = -ny; }
            const e0 = l * rng.range(0.02, 0.18), e1 = l * rng.range(0.02, 0.18), A1 = { x: A0.x + tx * e0 + nx * D, y: A0.y + ty * e0 + ny * D }, B1 = { x: B0.x - tx * e1 + nx * D, y: B0.y - ty * e1 + ny * D }, r = (rx + ry) / 2, cx2 = (A1.x + B1.x) / 2 + nx * r * rng.range(0.7, 1.05), cy2 = (A1.y + B1.y) / 2 + ny * r * rng.range(0.7, 1.05);
            let aB = Math.atan2(B1.y - cy2, B1.x - cx2), aA = Math.atan2(A1.y - cy2, A1.x - cx2), giro = (tx * (cy2 - A1.y) - ty * (cx2 - A1.x)) > 0 ? 1 : -1, barr = ((aA - aB) * giro + 12.566) % 6.2832; if (barr < 2.2) barr += 6.2832;
            const nM = nV - 2; vs.length = 0; vs.push(A1, B1); for (let k = 1; k <= nM; k++) { const an = aB + giro * barr * (k + rng.range(-0.25, 0.25)) / (nM + 1.6), rad = r * rng.range(0.78, 1.15); vs.push({ x: cx2 + Math.cos(an) * rad, y: cy2 + Math.sin(an) * rad }); }
            cxL = cx2; cyL = cy2; pared = true; } }
        let corto = false; for (let k = 0; k + 1 < nV; k++) if (hypot(vs[k + 1].x - vs[k].x, vs[k + 1].y - vs[k].y) < W * 2.6) corto = true; if (corto) continue;
        const v0 = vs[0], v1 = vs[1], vn = vs[nV - 1], m01 = hypot(v1.x - v0.x, v1.y - v0.y), ux = (v1.x - v0.x) / m01, uy = (v1.y - v0.y) / m01;
        let tu = ((vn.x - v0.x) * ux + (vn.y - v0.y) * uy) / m01; if (pared && li >= 2) tu = max(0.2, min(0.82, tu));   /* (vuelta 133: del tercer lazo en adelante el cabo cae donde pueda del primer lado, aunque no sea a escuadra; con la escuadra exigida el tercero no salía nunca: 2.068 rechazos de 2.256 intentos) */ if (tu < 0.18 || tu > 0.85) continue;                       // el cabo cae a escuadra sobre el primer lado
        const T = { x: v0.x + ux * m01 * tu, y: v0.y + uy * m01 * tu }, dT = hypot(T.x - vn.x, T.y - vn.y); if (dT < W * 2.6) continue;
        const fin = { x: T.x - (T.x - vn.x) / dT * (W / 2 + g * 1.05), y: T.y - (T.y - vn.y) / dT * (W / 2 + g * 1.05) }, Lc = W * rng.range(1.5, 6), cola = { x: v0.x - ux * Lc, y: v0.y - uy * Lc };
        const pl = [cola, ...vs, fin], poli = [...vs, T];
        if (pl.some(q => !dentroH(q.x, q.y, -W))) continue;
        const dentro = q => { let c = false; for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) { const a = poli[i], b = poli[j]; if ((a.y > q.y) !== (b.y > q.y) && q.x < (b.x - a.x) * (q.y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
        if (li > 0 && muestrear(pl, W / 2).some(q => distA(q.x, q.y) < D * (pared ? 0.985 : 1.05))) { nLejos++; continue; }   // el lazo siguiente, en blanco limpio (se arrima intento a intento)
        trazos.push({ pts: pl, segs: segsDe(pl), rel: 'hebra', lazo: true, principal: true }); lazos++; hechoLz = true; prevLz = { x: cxL, y: cyL, r: (rx + ry) / 2, vs: vs.slice() }; lzs.push(vs.slice()); puestos.add('lazo');
        // las compañeras, por fuera: la paralela del lado que no mira al centro, a tramos
        const cen = { x: cxL, y: cyL }, pA = paralela(vs, D), pB = paralela(vs, -D),   /* (las compañeras siguen la vuelta v0…vn, sin la cola ni el cabo que cierra: la paralela de la polilínea entera se cruzaba consigo misma en el cierre y `pon` no compara dos trozos de una misma pieza) */ fuera = pA && pA.length > 2 && hypot(pA[2].x - cen.x, pA[2].y - cen.y) > hypot(pB[2].x - cen.x, pB[2].y - cen.y) ? 1 : -1;
        const nComp = rng.int(O.companeras ? O.companeras[0] : 0, O.companeras ? O.companeras[1] : 2);
        { const haz = () => { for (let k = 1; k <= nComp; k++) { const pk = paralela(vs, fuera * D * k); if (!pk || pk.length < 3) continue; const ac = arco(pk), L = ac[ac.length - 1], largo = L * rng.range(0.3, 0.62), s0 = rng.range(0, L - largo); pon(subPoli(pk, s0, s0 + largo), 'hebra', W * 4); } };
          if (O.lazosN) compLz.push(haz); else haz(); }   // (con varios lazos las compañeras esperan a que estén todos: si no, le quitan el sitio al siguiente)
        vacios.push(dentro); } if (!hechoLz) break; }
      for (const f of compLz) f();
      // LA LÍNEA DE DENTRO (vuelta 124): en la referencia un lazo lleva una recta que lo cruza por dentro sin tocarlo, de un
      // lado al de enfrente. Se pone la última, en el lazo que la admita, a pelo y medio de las paredes.
      if (O.dentroL && lzs.length && rng.bool(O.dentroL)) for (let intento = 0; intento < 30; intento++) { const v = lzs[rng.int(0, lzs.length - 1)], n = v.length, i = rng.int(0, n - 2), j = (i + rng.int(2, max(2, n - 3))) % (n - 1); if (abs(i - j) < 2) continue;
        const pa = { x: (v[i].x + v[i + 1].x) / 2, y: (v[i].y + v[i + 1].y) / 2 }, pb = { x: (v[j].x + v[j + 1].x) / 2, y: (v[j].y + v[j + 1].y) / 2 }, l = hypot(pb.x - pa.x, pb.y - pa.y); if (l < W * 7) continue;
        const m = D * 1.9 + W / 2, eA = m + W * rng.range(0.8, 2.6), eB = m + W * rng.range(0.8, 2.6),   /* (vuelta 132: los dos cabos se quedan lejos de la pared; a un pelo y medio la recta se leía como un lado más del lazo) */ a2 = { x: pa.x + (pb.x - pa.x) * eA / l, y: pa.y + (pb.y - pa.y) * eA / l }, b2 = { x: pb.x - (pb.x - pa.x) * eB / l, y: pb.y - (pb.y - pa.y) * eB / l }, pl = [a2, b2];
        if (hypot(b2.x - a2.x, b2.y - a2.y) < W * 4 || muestrear(pl, W / 2).some(q => distA(q.x, q.y) < D * 1.12)) continue;
        trazos.push({ pts: pl, segs: segsDe(pl), rel: 'hebra' }); break; }
      // EL PÓRTICO (vuelta 96; familia B de las referencias): dos postes —o un dintel con sus dos jambas— y, entre ellos, un
      // NUDO: un haz que va de poste a poste quebrando en diagonal y muere a un pelo contra los dos. Del nudo sube (o baja)
      // algún mástil hasta el canto de la plancha. Todo lo demás es vacío: el de arriba y el de abajo, que el nudo separa.
      const fijas = [];
      if (O.portico) { const esb = O.esbelto ? rr(O.esbelto) : 1, xL = zx - zw * esb, xR = zx + zw * esb, yT = zy - min(zh / esb, fh / 2 - W * 1.5 - abs(zy - fh / 2)), yB = zy + min(zh / esb, fh / 2 - W * 1.5 - abs(zy - fh / 2)),   /* (`esbelto`: el pórtico de pie, más alto que ancho) */ dintel = rng.bool(O.dintel != null ? O.dintel : 0.5);
        const nBk = rng.int(O.bandas[0], O.bandas[1]), yk = zy + zh * rng.range(-0.25, 0.3), nJ = rng.int(2, 3), sp = [{ x: xL, y: yk }]; let y = yk;
        // EL NUDO A ESCUADRA (vuelta 116): en la referencia principal del pórtico el haz entre jambas no baja en oblicuo: hace
        // un meandro de escalones a 90°, y al partirlo quedan piezas en C y en S trabadas. La mitad de las obras lo llevan así
        // (`escuadraP`); la otra mitad, el cheurón de siempre, que es el de la segunda referencia.
        const aEsc = rng.bool(O.escuadraP || 0);
        for (let k = 1; k <= nJ; k++) { const xm = xL + (xR - xL) * (k + rng.range(-0.22, 0.22)) / (nJ + 1), dy = (rng.bool(0.5) ? 1 : -1) * (aEsc ? (nBk - 1) * D + W * rng.range(1.3, 2.4) : W * rng.range(1.3, 2.8)), dx = aEsc ? W * rng.range(-0.25, 0.25) : abs(dy) / Math.tan(rr(O.jog) * RAD);
          if (abs(y + dy - zy) > zh * 0.55) continue; sp.push({ x: xm - dx / 2, y }, { x: xm + dx / 2, y: y + dy }); y += dy; }
        sp.push({ x: xR, y });
        { const yMax = max(...sp.map(q => q.y)) + (nBk - 1) * D / 2 + W * 0.5, bajo = () => min(yB, yMax + W * rng.range(1.6, 5));
          if (dintel) { const pl = [{ x: xL, y: bajo() }, { x: xL, y: yT }, { x: xR, y: yT }, { x: xR, y: bajo() }]; trazos.push({ pts: pl, segs: segsDe(pl), rel: 'hebra' }); }
          else for (const x of [xL, xR]) { const pl = [{ x, y: yT }, { x: x + rng.range(-0.3, 0.3) * W, y: zy }, { x, y: yB }]; trazos.push({ pts: pl, segs: segsDe(pl), rel: 'hebra' }); } }
        fijas.push({ sp, n: nBk, trabado: rng.bool(O.trabado != null ? O.trabado : 0.7) });
        const nM = rng.int(O.mastiles[0], O.mastiles[1]);
        for (let k = 0; k < nM; k++) { const i = 2 * rng.int(0, (sp.length - 2) >> 1), a = sp[i], b = sp[i + 1]; if (!b || abs(b.x - a.x) < W * 3) continue;
          const x = a.x + (b.x - a.x) * rng.range(0.3, 0.7), sube = k === 0 || rng.bool(0.6), yFin = sube ? yT : yB, sgy = sube ? -1 : 1, alto = abs(yFin - a.y), dxm = (rng.bool(0.5) ? 1 : -1) * W * rng.range(0.9, 2), hm = abs(dxm) / Math.tan(rr(O.jog) * RAD), y1 = a.y + sgy * alto * rng.range(0.3, 0.6);
          fijas.push({ sp: [{ x, y: a.y }, { x, y: y1 }, { x: x + dxm, y: y1 + sgy * hm }, { x: x + dxm, y: yFin }], n: rng.bool(0.3) ? 2 : 1 }); } }
      if (O.colgado) { const r = rng.range(0, 1), lado = r < 0.82 ? 0 : r < 0.88 ? 1 : r < 0.94 ? 2 : 3, horiz = lado === 0 || lado === 3, A = horiz ? fw : fh, P = horiz ? fh : fw;   // 0 arriba · 1 izquierda · 2 derecha · 3 abajo
        const aXY = (u, v) => lado === 0 ? { x: u, y: v } : lado === 3 ? { x: u, y: fh - v } : lado === 1 ? { x: v, y: u } : { x: fw - v, y: u };
        const nLowR = rng.int(O.bajos[0], O.bajos[1]), nLow0 = pU != null ? min(O.bajos[1], O.bajos[0] + Math.floor(pU * (O.bajos[1] - O.bajos[0] + 1))) : nLowR,   /* (cuántas bajadas: dado de la OBRA, no del candidato; si no, la selección se quedaba siempre con la U) */ nBk0 = rng.bool(0.65) ? O.bandas[0] : rng.int(O.bandas[0], O.bandas[1]);
        for (let intento = 0; intento < 48 && !fijas.length; intento++) { const nBk = intento < 36 ? nBk0 : O.bandas[0], nLow = max(1, nLow0 - (intento < 30 ? 0 : ((intento - 18) / 12) | 0)), muere = rng.bool(O.muere), nV = 2 * nLow + (muere ? 0 : 1);
          const span = min(A * rr(O.vano), A * 0.9), u0 = rng.range(0.05 * A, 0.95 * A - span), paso = span / max(1, nV - 1), fuera = -(W * 1.2 + nBk * D), sp = [];
          if (paso < nBk * D * 1.25) continue;
          for (let i = 0; i < nV; i++) { const cabo = i === 0 || (!muere && i === nV - 1), u = u0 + paso * (i + (cabo ? 0 : rng.range(-0.15, 0.15))), v = i % 2 ? P * rr(O.fondo) : cabo || rng.bool(0.5) ? fuera : P * rng.range(0.03, 0.1);
            // (la pierna no baja recta: a media altura da un paso de lado, como las del grabado)
            if (i > 0 && rng.bool(0.5) && hypot(u - sp[sp.length - 1].u, v - sp[sp.length - 1].v) > W * 9) { const q = sp[sp.length - 1], tA = rng.range(0.35, 0.6), dl = (rng.bool(0.5) ? 1 : -1) * W * rng.range(0.5, 1.1); sp.push({ u: q.u + (u - q.u) * tA + dl, v: q.v + (v - q.v) * tA }); }
            sp.push({ u, v }); }
          // EL QUIEBRO, NO LA PUNTA: un vértice vivo de más de 80° no se dibuja en pico —la paralela de fuera se bisela y la de
          // dentro pierde su vértice—: se corta con un chaflán corto, dos quiebros en vez de uno, como los dobla la mano.
          const pl0 = sp.map(q => aXY(q.u, q.v)), pl = [pl0[0]];
          for (let i = 1; i + 1 < pl0.length; i++) { const a = pl0[i - 1], b = pl0[i], c = pl0[i + 1], l1 = hypot(b.x - a.x, b.y - a.y), l2 = hypot(c.x - b.x, c.y - b.y), cs = ((b.x - a.x) * (c.x - b.x) + (b.y - a.y) * (c.y - b.y)) / (l1 * l2 || 1e-9);
            if (cs > 0.17) { pl.push(b); continue; } const ch = min(l1 * 0.42, l2 * 0.42, ((nBk - 1) * D * 0.95 + W * rng.range(0.9, 1.6)) / (2 * Math.sqrt(max(0.05, (1 + cs) / 2))));   /* (el chaflán, medido en la espina, tiene que dejarle tramo a la banda de dentro) */
            pl.push({ x: b.x - (b.x - a.x) / l1 * ch, y: b.y - (b.y - a.y) / l1 * ch }, { x: b.x + (c.x - b.x) / l2 * ch, y: b.y + (c.y - b.y) / l2 * ch }); }
          pl.push(pl0[pl0.length - 1]); let sano = true;
          for (let k = 0; k < nBk && sano; k++) { const d = (k - (nBk - 1) / 2) * D; if (abs(d) < 1e-9) continue; const pk = paralela(pl, d); if (!pk || pk.length < 2) { sano = false; break; }
            for (const q of muestrear(pk, W / 4)) { let dmin = Infinity; for (let j = 0; j + 1 < pl.length; j++) dmin = min(dmin, pointSegDist(q.x, q.y, pl[j].x, pl[j].y, pl[j + 1].x, pl[j + 1].y)); if (dmin < abs(d) * 0.97) { sano = false; break; } } }
          // y banda con banda: dos vecinas del haz no pueden arrimarse en ningún punto (si no, `pon` parte la de dentro en muñones)
          if (sano) { const ps = []; for (let k = 0; k < nBk; k++) { const d = (k - (nBk - 1) / 2) * D; ps.push(abs(d) < 1e-9 ? pl : paralela(pl, d)); }
            for (let k = 0; k + 1 < nBk && sano; k++) for (const [A2, B2] of [[ps[k], ps[k + 1]], [ps[k + 1], ps[k]]]) { if (!sano) break; for (const q of muestrear(A2, W / 4)) { let dmin = Infinity; for (let j = 0; j + 1 < B2.length; j++) dmin = min(dmin, pointSegDist(q.x, q.y, B2[j].x, B2[j].y, B2[j + 1].x, B2[j + 1].y)); if (dmin < D * 0.985) { sano = false; break; } } }
            // (y ningún tramo de ninguna banda por debajo de 0,55 W: `sinCortos` le quitaría el vértice y la banda atajaría el quiebro)
            for (let k = 0; k < nBk && sano; k++) for (let j = 0; j + 1 < ps[k].length; j++) if (hypot(ps[k][j + 1].x - ps[k][j].x, ps[k][j + 1].y - ps[k][j].y) < W * 0.55) { sano = false; break; }
            // ni una banda consigo misma: dos piernas vecinas del zigzag guardan al menos un pelo ancho entre sus tintas
            for (let k = 0; k < nBk && sano; k++) { const P2 = ps[k], ms = muestrear(P2, W / 3), ac = []; let acc = 0; for (let j = 0; j < ms.length; j++) { if (j) acc += hypot(ms[j].x - ms[j - 1].x, ms[j].y - ms[j - 1].y); ac.push(acc); }
              for (let i = 0; i < ms.length && sano; i++) for (let j = i + 1; j < ms.length; j++) if (ac[j] - ac[i] > D * 3.2 && hypot(ms[i].x - ms[j].x, ms[i].y - ms[j].y) < D * 1.06) { sano = false; break; } } }
          if (sano) fijas.push({ sp: pl, n: nBk, corte1: muere }); } }
      const ladoBr = O.brazos ? (rng.bool(0.5) ? 1 : -1) : 1;
      const nC = O.portico || O.colgado ? fijas.length : rng.int(O.cauces[0], O.cauces[1]) - lazos;
      for (let c = 0; c < nC; c++) { let brazoAqui = false; const fija = fijas[c] || null; const nB = fija ? fija.n : c === 0 ? rng.int(max(2, O.bandas[1] - 1), O.bandas[1]) : O.brazos && c <= 2 ? 2 : O.pares && rng.bool(O.pares) ? 2 : rng.int(O.bandas[0] > 2 ? 2 : 1, max(1, O.bandas[1] - 2)),   /* (`pares`, vuelta 129: los haces que nacen después también van de dos en dos) */   /* (el primero manda: lleva más bandas que los que nacen de él) */ media = (nB - 1) * D / 2 + W / 2;
        let sp = fija ? fija.sp : null;
        for (let intento = 0; intento < 30 && !sp; intento++) { let p0, h0, sale = false;
          if (!trazos.length) { const eje = O.ejeH != null ? (rng.bool(O.ejeH) ? (rng.bool(0.5) ? 0 : 2) : (rng.bool(0.5) ? 1 : 3)) : rng.int(0, 3);   /* (`ejeH`: cuánto tira la obra a tumbada — vuelta 112) */
            if (papel === 'llena' || (papel !== 'pequena' && rng.bool(0.4))) { sale = true; const u = rng.range(0.25, 0.75); p0 = eje === 0 ? { x: -W * 1.5, y: fh * u } : eje === 1 ? { x: fw * u, y: -W * 1.5 } : eje === 2 ? { x: fw + W * 1.5, y: fh * u } : { x: fw * u, y: fh + W * 1.5 }; }   // entra por un borde
            else { const u = rng.range(-0.6, 0.6); p0 = eje === 0 ? { x: zx - zw, y: zy + zh * u } : eje === 1 ? { x: zx + zw * u, y: zy - zh } : eje === 2 ? { x: zx + zw, y: zy + zh * u } : { x: zx + zw * u, y: zy + zh }; }
            h0 = eje * 90 + rng.range(-5, 5); }
          else { // nace del costado de una banda ya puesta, a escuadra: `pon` le recorta la boca a un pelo
            // LA OBRA GIRA ALREDEDOR DE SU NUDO (vuelta 93): los cauces que vienen después nacen del haz que manda (o del
            // lazo), cuatro de cada cinco veces, y salen HACIA FUERA de él, no hacia donde caiga.
            const prin = trazos.filter(q => q.principal), de = prin.length && rng.bool(0.8) ? prin : trazos;
            const t = de[rng.int(0, de.length - 1)], ac = arco(t.pts), L = ac[ac.length - 1], sv = L * rng.range(0.2, 0.8); let i = 0; while (i + 2 < t.pts.length && ac[i + 1] < sv) i++;
            const a = t.pts[i], b = t.pts[i + 1], m = hypot(b.x - a.x, b.y - a.y) || 1e-9, u = (sv - ac[i]) / m;
            p0 = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
            let gx = 0, gy = 0, gn = 0; for (const q of (prin.length ? prin : trazos)) for (const v of q.pts) { gx += v.x; gy += v.y; gn++; } gx /= gn; gy /= gn;
            const nx = -(b.y - a.y) / m, ny = (b.x - a.x) / m, sg = (p0.x - gx) * nx + (p0.y - gy) * ny >= 0 ? 1 : -1;
            h0 = Math.atan2(b.y - a.y, b.x - a.x) / RAD + sg * rng.range(86, 94); sale = papel !== 'pequena' && rng.bool(0.35);
            // LOS BRAZOS (vuelta 115, travesía): en la referencia el segundo haz no nace donde caiga: son DOS brazos que llegan
            // al haz que manda uno por cada lado y a distinta altura —se lee como un haz que lo cruza, partido y corrido—, y
            // los dos van hasta el canto. El brazo nace de la banda de FUERA de ese lado (si no, cortaría el haz por dentro).
            if (O.brazos && prin.length && c <= 2) { const r0 = prin[0], ar = arco(r0.pts), Lr = ar[ar.length - 1], svb = Lr * (c === 1 ? rng.range(0.28, 0.48) : rng.range(0.52, 0.72)); let ib = 0; while (ib + 2 < r0.pts.length && ar[ib + 1] < svb) ib++;
              const a2 = r0.pts[ib], b2 = r0.pts[ib + 1], m2 = hypot(b2.x - a2.x, b2.y - a2.y) || 1e-9, u2 = (svb - ar[ib]) / m2, pr = { x: a2.x + (b2.x - a2.x) * u2, y: a2.y + (b2.y - a2.y) * u2 }, lado = (c === 1 ? 1 : -1) * ladoBr, nbx = -(b2.y - a2.y) / m2 * lado, nby = (b2.x - a2.x) / m2 * lado;
              let mejor = -Infinity, pm = pr; for (const q of prin) for (const sgm of q.segs) { const dx = sgm[2] - sgm[0], dy = sgm[3] - sgm[1], l2 = dx * dx + dy * dy || 1e-9, tt = max(0, min(1, ((pr.x - sgm[0]) * dx + (pr.y - sgm[1]) * dy) / l2)), qx = sgm[0] + dx * tt, qy = sgm[1] + dy * tt, dd = hypot(qx - pr.x, qy - pr.y); if (dd > D * 4) continue; const pj = (qx - pr.x) * nbx + (qy - pr.y) * nby; if (pj > mejor) { mejor = pj; pm = { x: qx, y: qy }; } }
              p0 = pm; h0 = Math.atan2(nby, nbx) / RAD + rng.range(-8, 8); sale = true; brazoAqui = !!O.girosBrazo; }
            // ACOMPAÑAR Y SOLTARSE (vuelta 98): en vez de nacer a escuadra, el cauce nace PEGADO al costado de otro: lo sigue a un
            // pelo un tramo —es su paralela— y luego se suelta hacia fuera y sigue por su cuenta. Es la relación que más se repite
            // en el bloque denso: eles anidadas, piezas trabadas.
            if (rng.bool(O.acompana || 0)) { const lado = rng.bool(0.5) ? 1 : -1, pk = paralela(t.pts, lado * (D + (nB - 1) * D / 2)); if (pk && pk.length >= 2) { const ak = arco(pk), Lk = ak[ak.length - 1], largo = min(Lk * 0.8, W * rng.range(2.5, 6)), s0 = rng.range(0, Lk - largo), tramo = subPoli(pk, s0, s0 + largo), inv = rng.bool(0.5);
                if (inv) tramo.reverse(); const e = tramo[tramo.length - 1], d = tramo[tramo.length - 2], hE = Math.atan2(e.y - d.y, e.x - d.x) / RAD, fuera = (inv ? -lado : lado) * (rng.bool(0.6) ? rng.range(84, 96) : rr(O.jog));
                const cont = espina(e, hE + fuera, media, false); if (cont) { sp = tramo.concat(cont.slice(1)); continue; } } } }
          sp = espina(p0, h0, media, sale, brazoAqui ? O.girosBrazo : null);   /* (vuelta 138, travesía: el brazo va casi recto —uno o dos quiebros—: con los giros del haz se leía como otra pieza que deambula, no como lo que lo cruza) */
          // LLENA: el cauce no acaba dentro; su último tramo sigue recto hasta salir del pliego, si va hacia un canto de frente
          if (sp && papel === 'llena' && c === 0) { const a = sp[sp.length - 2], b = sp[sp.length - 1], m = hypot(b.x - a.x, b.y - a.y) || 1e-9, ux = (b.x - a.x) / m, uy = (b.y - a.y) / m;
            if (max(abs(ux), abs(uy)) > 0.82) { let s2 = 0, ok = true; while (dentroH(b.x + ux * s2, b.y + uy * s2, W * 1.6) && s2 < S * 1.6) { s2 += W / 3; if (s2 > W * 2 && distA(b.x + ux * s2, b.y + uy * s2) < media + D * 1.6) { ok = false; break; } }
              if (ok) sp[sp.length - 1] = { x: b.x + ux * s2, y: b.y + uy * s2 }; else sp = null; } else sp = null; } }
        // EL HAZ SANO (vuelta 105): tras un codo, si el tramo siguiente es corto para el ancho del haz, la paralela de dentro
        // se colapsa y `paralela` devuelve un último tramo sin sentido, que acaba metido en otra banda del mismo haz (1 de 720
        // en travesía). Se mide cada banda contra su espina antes de poner ninguna: ni más cerca que su distancia, ni más lejos
        // que la punta de un inglete a escuadra. Si no, el haz no se pone.
        if (sp && !fija && nB > 1) { let sano = true;
          for (let k = 0; k < nB && sano; k++) { const d = abs((k - (nB - 1) / 2) * D); if (d < 1e-9) continue; const pl = paralela(sp, (k - (nB - 1) / 2) * D); if (!pl || pl.length < 2) { sano = false; break; }
            for (const q of muestrear(pl, W / 4)) { let dmin = Infinity; for (let j = 0; j + 1 < sp.length; j++) dmin = min(dmin, pointSegDist(q.x, q.y, sp[j].x, sp[j].y, sp[j + 1].x, sp[j + 1].y)); if (dmin < d * 0.97 || dmin > d * 1.55 + W * 0.05) { sano = false; break; } } }
          if (!sano) sp = null; }
        if (!sp) continue;
        const orden = []; for (let k = 0; k < nB; k++) orden.push(k);
        // EL CORTE COMÚN (vuelta 92): los cabos de un haz no acaban cada uno donde cae: los corta una misma línea, a
        // escuadra con el haz o en diagonal. Se sortea por cada extremo; si no hay corte, van escalonados como antes.
        const acS = arco(sp), LS = acS[acS.length - 1];
        const lineaEn = sv => { let i = 0; while (i + 2 < sp.length && acS[i + 1] < sv) i++; const a = sp[i], b = sp[i + 1], m = hypot(b.x - a.x, b.y - a.y) || 1e-9, u = clamp((sv - acS[i]) / m, 0, 1), th = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2 + (rng.bool(0.5) ? 0 : (rng.bool(0.5) ? 1 : -1) * rng.range(22, 42) * RAD);
          return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, dx: Math.cos(th), dy: Math.sin(th) }; };
        const cruceCon = (pl, ln) => { let mejor = null; const ac = arco(pl); for (let i = 0; i + 1 < pl.length; i++) { const a = pl[i], b = pl[i + 1], rx = b.x - a.x, ry = b.y - a.y, den = rx * ln.dy - ry * ln.dx; if (abs(den) < 1e-9) continue;
            const t = ((ln.x - a.x) * ln.dy - (ln.y - a.y) * ln.dx) / den; if (t < 0 || t > 1) continue; const px = a.x + rx * t, py = a.y + ry * t, d = hypot(px - ln.x, py - ln.y); if (d > media * 2 + D) continue; if (!mejor || d < mejor.d) mejor = { d, s: ac[i] + hypot(rx, ry) * t }; } return mejor ? mejor.s : null; };
        const corte0 = !fija && nB > 1 && !(papel === 'llena' && c === 0) && rng.bool(O.corte != null ? O.corte : 0.6) ? lineaEn(LS * rng.range(0.02, 0.2)) : null;
        const corte1 = fija && fija.corte1 ? lineaEn(LS * rng.range(0.9, 0.97)) : !fija && nB > 1 && rng.bool(O.corte != null ? O.corte : 0.6) ? lineaEn(LS * rng.range(0.8, 0.98)) : null;
        for (const k of orden) { const d = (k - (nB - 1) / 2) * D; let pl = d === 0 ? sp.map(q => ({ x: q.x, y: q.y })) : paralela(sp, d); if (!pl || pl.length < 2) continue;
          const ac = arco(pl), L = ac[ac.length - 1], borde = k === 0 || k === nB - 1;
          const s0 = fija || (papel === 'llena' && c === 0) || (c === 0 && rng.bool(0.55)) ? 0 : L * rng.range(0, 0.22), s1 = fija || (papel === 'llena' && c === 0 && rng.bool(0.75)) || rng.bool(0.5) ? L : L * rng.range(0.7, 1);
          const c0 = corte0 ? cruceCon(pl, corte0) : null, c1 = corte1 ? cruceCon(pl, corte1) : null, cortado1 = c1 != null && c1 > (c0 != null ? c0 : s0) + W * 3;
          pl = subPoli(pl, c0 != null ? c0 : s0, cortado1 ? c1 : s1); if (pl.length < 2) continue;
          // el cabo: la banda de fuera se suelta del haz —a escuadra o en diagonal— y sigue sola; las de dentro alargan una pata
          if (s1 === L && !cortado1 && !fija) { const nPl = pl.length, a = pl[pl.length - 2], b = pl[pl.length - 1], hf = Math.atan2(b.y - a.y, b.x - a.x) / RAD;
            if (borde && nB > 1 && rng.bool(0.6)) { const lado = k === 0 ? -1 : 1, hh = hf + lado * (rng.bool(0.5) ? rng.range(84, 96) : rr(O.jog)), Lc = W * rng.range(2.5, 6.5); pl.push({ x: b.x + Math.cos(hh * RAD) * Lc, y: b.y + Math.sin(hh * RAD) * Lc }); }
            else if (rng.bool(0.5)) { const Lc = W * rng.range(0.8, 3.5); pl[pl.length - 1] = { x: b.x + Math.cos(hf * RAD) * Lc, y: b.y + Math.sin(hf * RAD) * Lc }; }
            // (vuelta 105) el cabo suelto no puede volver sobre su propia banda: `pon` lo mide contra las demás, no contra
            // ella misma, y con un haz que ha doblado dos veces el "hacia fuera" del cabo cae sobre un tramo anterior.
            { const e = pl[pl.length - 1], Le = hypot(e.x - b.x, e.y - b.y) || 1e-9; let pisa = false;
              for (let sv = D * 1.2; sv <= Le && !pisa; sv += W / 4) { const qx = b.x + (e.x - b.x) * sv / Le, qy = b.y + (e.y - b.y) * sv / Le; for (let j = 0; j + 1 < nPl - 1; j++) if (pointSegDist(qx, qy, pl[j].x, pl[j].y, pl[j + 1].x, pl[j + 1].y) < D * 1.05) { pisa = true; break; } }
              if (pisa) { pl.length = nPl; pl[nPl - 1] = b; } } }
          const antes = trazos.length;
          // EL NUDO TRABADO (vuelta 103, pórtico): cada banda del nudo se parte por un pelo, y los cortes van ALTERNADOS —una
          // a un tercio, la siguiente a dos tercios—. Deja de ser un haz que cruza de jamba a jamba: son brazos que salen de
          // una jamba y brazos que salen de la otra, metidos unos entre otros.
          if (fija && fija.trabado && nB > 1) { const acp = arco(pl), Lp = acp[acp.length - 1], sc = Lp * ((k % 2 ? 0.64 : 0.36) + rng.range(-0.07, 0.07));
            pon(subPoli(pl, 0, sc - g / 2), 'hebra', W * 2); pon(subPoli(pl, sc + g / 2, Lp), 'hebra', W * 2); }
          else pon(pl, 'hebra', W * (O.minL || (c === 0 ? 3 : 4))); if (trazos.length > antes) { puestos.add(c); if (c === 0 && !lazos) for (let q = antes; q < trazos.length; q++) trazos[q].principal = true; } } }
      haces = puestos.size;
      // LAS BARRAS (travesía): bandas a eje del pliego —horizontales o verticales, sin quiebro— que nacen del costado del
      // haz y van derechas hasta salir por el canto. Son lo único de la obra que no quiebra, y por eso la atan al papel.
      if (O.barras && trazos.length) { const nBr = rng.int(O.barras[0], O.barras[1]); let hechas = 0;
        for (let intento = 0; intento < 40 && hechas < nBr; intento++) { const t = trazos[rng.int(0, trazos.length - 1)], i = rng.int(0, t.pts.length - 2), a = t.pts[i], b = t.pts[i + 1], u = rng.range(0.15, 0.85);
          const p0 = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }; if (!dentroH(p0.x, p0.y, -W * 2)) continue;
          const horizontal = abs(b.y - a.y) > abs(b.x - a.x), sg = rng.bool(0.5) ? 1 : -1, ux = horizontal ? sg : 0, uy = horizontal ? 0 : sg;   // a escuadra con el tramo del que nace, redondeado al eje
          const tilt = rng.range(-2.5, 2.5) * RAD, vx = ux * Math.cos(tilt) - uy * Math.sin(tilt), vy = ux * Math.sin(tilt) + uy * Math.cos(tilt);
          let s2 = D * 1.9, ok = true; while (dentroH(p0.x + vx * s2, p0.y + vy * s2, W * 1.6)) { if (distA(p0.x + vx * s2, p0.y + vy * s2) < D * 1.6) { ok = false; break; } s2 += W / 3; }
          if (!ok || s2 < W * 4) continue;
          const antes = trazos.length; pon([p0, { x: p0.x + vx * s2, y: p0.y + vy * s2 }], 'hebra', W * 3.5); if (trazos.length > antes) hechas++; } }
      // LAS PATAS: del nudo bajan bandas que acaban en el blanco. Nacen del costado de una banda de la mitad de abajo, bajan
      // casi a plomo con un paso en diagonal a media altura, y `pon` les recorta la boca. Solo cuenta el trozo que nace arriba.
      if (O.patas && trazos.length) { const nP = rng.int(O.patas[0], O.patas[1]); let hechas = 0, ySuelo = null;
        for (let intento = 0; intento < 40 && hechas < nP; intento++) { const t = trazos[rng.int(0, trazos.length - 1)], i = rng.int(0, t.pts.length - 2), a = t.pts[i], b = t.pts[i + 1], u = rng.range(0.15, 0.85);
          const p0 = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }; if (p0.y < zy - zh * (intento > 20 ? 1 : 0.2)) continue; if (abs(b.y - a.y) > abs(b.x - a.x) * 1.2) continue;   // de un tramo tendido, no de uno que ya baja (y de la mitad de abajo, mientras se pueda)
          // (vuelta 112) LAS PATAS LLEGAN A UN MISMO SUELO y bajan quebrando, como las de la referencia: la primera fija la línea,
          // las demás ajustan su largo para morir en ella; cada pata son dos a cuatro tramos con un paso de lado entre ellos.
          const L0 = W * rng.range(8, 16), L = ySuelo != null && ySuelo - p0.y > W * 5 ? (ySuelo - p0.y) + W * rng.range(-0.4, 0.4) : L0, h1 = 90 + rng.range(-7, 7), sg = rng.bool(0.5) ? 1 : -1, pl = [p0]; let x = p0.x, y = p0.y;
          const va = (h, l) => { x += Math.cos(h * RAD) * l; y += Math.sin(h * RAD) * l; pl.push({ x, y }); };
          { const nTr = rng.int(2, 4), yFin = p0.y + L; let sgk = sg; for (let k = 0; k < nTr; k++) { const queda = yFin - y, lk = k === nTr - 1 ? queda : queda * rng.range(0.8, 1.2) / (nTr - k); if (lk < W * 1.2) break; va(h1 + rng.range(-6, 6), lk / Math.cos(7 * RAD));
            if (k < nTr - 1 && rng.bool(0.8)) { va(h1 + sgk * rng.range(28, 48), W * rng.range(1.2, 2.4)); sgk = rng.bool(0.7) ? -sgk : sgk; } } }
          if (y > fh - W * 2) continue;
          const ms = muestrear(pl, W / 3); if (ms.some(q => hypot(q.x - p0.x, q.y - p0.y) > D * 1.8 && distA(q.x, q.y) < D * (intento > 20 ? 1.3 : 2.2))) continue;   // baja por blanco limpio
          const antes = trazos.length; pon(pl, 'hebra', W * 5); if (trazos.length > antes) { hechas++; if (ySuelo == null) ySuelo = y; } } patasN = hechas; }
      // LA BOCA A UN PELO: `pon` recorta por el eje, así que un cabo que choca contra el costado de otro se quedaba a
      // media anchura más el pelo. `rematar` lo lleva hasta el pelo y pone su último tramo a escuadra con ese costado.
      for (const t of trazos) for (const fin of [1, 0]) { const n = t.pts.length, a = fin ? t.pts[n - 1] : t.pts[0], b = fin ? t.pts[n - 2] : t.pts[1];
        if (!dentroH(a.x, a.y, 0) || distA(a.x, a.y, t) > D * 1.15) continue;
        const m = hypot(a.x - b.x, a.y - b.y) || 1e-9, ux = (a.x - b.x) / m, uy = (a.y - b.y) / m, atras = min(m * 0.6, W * 1.5), p0 = { x: a.x - ux * atras, y: a.y - uy * atras };
        const r = rematar(p0, ux, uy, t); if (!r || r.tipo !== 'junta' || hypot(r.x - a.x, r.y - a.y) > W * 1.3) continue;
        const E = { x: r.x, y: r.y }; { const Lr = hypot(E.x - p0.x, E.y - p0.y); let roza = false; for (let sv = 0; sv < Lr - W * 0.7 && !roza; sv += W / 6) if (distA(p0.x + (E.x - p0.x) * sv / Lr, p0.y + (E.y - p0.y) * sv / Lr, t) < D * 0.985) roza = true; if (roza) continue; }   /* (el tramo girado no puede arrimarse a un tercero) */
        if (fin) t.pts.splice(n - 1, 1, p0, E); else t.pts.splice(0, 1, E, p0); t.segs = segsDe(t.pts); }
      // LAS ESQUINAS DE LA BOCA: `pon` mide por el eje; un cabo que llega en diagonal tiene el eje a su distancia y una
      // esquina de la boca metida en la vecina. Se retira el cabo, de octavo en octavo, hasta que las dos esquinas caben.
      for (const t of trazos) for (const fin of [1, 0]) { for (let paso = 0; paso < 20; paso++) { const n = t.pts.length, a = fin ? t.pts[n - 1] : t.pts[0], b = fin ? t.pts[n - 2] : t.pts[1];
          const m = hypot(a.x - b.x, a.y - b.y) || 1e-9, ux = (a.x - b.x) / m, uy = (a.y - b.y) / m, lim = W / 2 + g * 0.98;
          if (distA(a.x - uy * W / 2, a.y + ux * W / 2, t) >= lim && distA(a.x + uy * W / 2, a.y - ux * W / 2, t) >= lim) break;
          if (m > W * 0.3) { const q = { x: a.x - ux * W / 8, y: a.y - uy * W / 8 }; if (fin) t.pts[n - 1] = q; else t.pts[0] = q; } else if (n > 2) { if (fin) t.pts.pop(); else t.pts.shift(); } else break; }
        t.segs = segsDe(t.pts); }
      // (APAGADA desde la vuelta 104, queda tras `params.red`: medida, no cazaba nada —0 solapes en 900 obras sin ella— y
      // quitaba un trazo legítimo en una de cada diez o doce obras. Los fallos que la motivaron los arreglaron después las
      // esquinas de la boca y las compañeras del lazo.)
      // LA RED: tras rematar bocas y retirar esquinas, ningún trazo puede tener su CUERPO (todo menos los últimos 0,7 W de
      // cada cabo, que son los que chocan) a menos de un pelo de otro. El que lo tenga, y llegó después, se quita entero.
      if (params.red) for (let k = trazos.length - 1; k >= 1; k--) { const t = trazos[k], ms = muestrear(t.pts, W / 6), n = ms.length, m0 = Math.ceil(0.7 * 6);
        // (El cuerpo de un trazo SÍ puede tener cerca el CABO de otro que choca contra él de frente: es la junta. Sin esta
        // salvedad la red quitaba al que recibe el choque —la jamba del pórtico, el haz del que nace otro—.)
        const junta = (p, ux, uy) => { for (const t2 of trazos) { if (t2 === t) continue; const m2 = t2.pts.length; for (let j = 0; j + 1 < m2; j++) { const a = t2.pts[j], b = t2.pts[j + 1], d = pointSegDist(p.x, p.y, a.x, a.y, b.x, b.y); if (d >= D * 0.96) continue;
              const lx = b.x - a.x, ly = b.y - a.y, lm = hypot(lx, ly) || 1e-9, deFrente = abs(ux * lx + uy * ly) / lm < 0.72, A0 = t2.pts[0], B0 = t2.pts[m2 - 1], e0 = hypot(p.x - A0.x, p.y - A0.y) < W * 0.5 + g * 1.4 + W * 0.3, e1 = hypot(p.x - B0.x, p.y - B0.y) < W * 0.5 + g * 1.4 + W * 0.3;   /* (cerca de un CABO del otro, sea cual sea su último tramo: `rematar` le añade uno corto) */
              if (!(deFrente && (e0 || e1))) return true; } } return false; };
        let mal = false, porCuerpo = false; for (let i = m0; i < n - m0 && !mal; i++) { const dx = ms[i + 1].x - ms[i - 1].x, dy = ms[i + 1].y - ms[i - 1].y, dm = hypot(dx, dy) || 1e-9; if (junta(ms[i], dx / dm, dy / dm)) { mal = true; porCuerpo = true; } }
        // …y en los cabos solo vale acercarse DE FRENTE: un cabo que llega casi paralelo a otra banda y se le arrima de lado
        // no es un choque, es un solape pequeño (1 de 720, 0,25 W², a 4°).
        // (Y «de lado» es de lado: la otra mitad de una banda partida está casi paralela y a un pelo, pero DELANTE, en la misma
        // línea; contarla borraba las continuaciones y los nudos trabados. Solo cuenta lo que queda a más de media anchura del eje.)
        for (const i of [1, 2, 3, n - 4, n - 3, n - 2]) { if (mal || i < 1 || i > n - 2) continue; const p = ms[i], dx = ms[i + 1].x - ms[i - 1].x, dy = ms[i + 1].y - ms[i - 1].y, dm = hypot(dx, dy) || 1e-9, ux = dx / dm, uy = dy / dm;
          for (const t2 of trazos) { if (t2 === t || mal) continue; for (const sg of t2.segs) { const lx = sg[2] - sg[0], ly = sg[3] - sg[1], lm = hypot(lx, ly) || 1e-9; if (abs(ux * lx + uy * ly) / lm < 0.7) continue;
              const tt = clamp(((p.x - sg[0]) * lx + (p.y - sg[1]) * ly) / (lm * lm), 0, 1), cx = sg[0] + lx * tt, cy = sg[1] + ly * tt, vx = cx - p.x, vy = cy - p.y;
              if (hypot(vx, vy) < D * 0.96 && abs(vx * uy - vy * ux) > W * 0.5) { mal = true; break; } } } }
        if (mal) { trazos.splice(k, 1); if (porCuerpo) redQ[0]++; else redQ[1]++; } }
      // UN SOLO CUERPO: lo que no queda a un pelo de nadie se quita (trozos que el recorte dejó sueltos, o un cauce
      // que no llegó a nacer del costado de otro). Se queda el grupo que más tinta lleva.
      { const n = trazos.length, grupo = new Array(n).fill(-1); let ng = 0;
        const junto = (a, b) => { for (const q of muestrear(a.pts, W / 2)) for (const sg of b.segs) if (pointSegDist(q.x, q.y, sg[0], sg[1], sg[2], sg[3]) < D * 1.45) return true; return false; };
        for (let i = 0; i < n; i++) { if (grupo[i] >= 0) continue; grupo[i] = ng; const cola = [i]; while (cola.length) { const a = cola.pop(); for (let b = 0; b < n; b++) if (grupo[b] < 0 && (junto(trazos[a], trazos[b]) || junto(trazos[b], trazos[a]))) { grupo[b] = ng; cola.push(b); } } ng++; }
        const peso = new Array(ng).fill(0); trazos.forEach((t, i) => { peso[grupo[i]] += largoDe(t.pts); }); const gM = peso.indexOf(max(...peso));
        for (let i = n - 1; i >= 0; i--) if (grupo[i] !== gM) trazos.splice(i, 1); }
      // EL PUENTE (vuelta 99): una banda que pasa POR ENCIMA de otras. Se pone la última —el pintor borra un pelo a su
      // alrededor y la pinta entera, así que corta a las de debajo— y cruza de frente: donde toca a otra, lo hace a más de
      // 55° de ella; nunca corre pegada a nadie. Sus dos cabos acaban en blanco limpio o fuera del pliego.
      // (vuelta 109, nudo) `puentes: [a, b]` pone varios: cada uno cruza de frente lo que haya, puentes anteriores incluidos.
      for (let nPu = O.puentes ? rng.int(O.puentes[0], O.puentes[1]) : (O.puente && trazos.length >= 2 && rng.bool(O.puente) ? 1 : 0); nPu > 0 && trazos.length >= 2; nPu--) { let hecho = false; const pL = O.puenteL || [3, 7];
        for (let intento = 0; intento < 40 && !hecho; intento++) { const prin = trazos.filter(q => q.principal), de = prin.length ? prin : trazos, t = de[rng.int(0, de.length - 1)], i = rng.int(0, t.pts.length - 2), a = t.pts[i], b = t.pts[i + 1], m = hypot(b.x - a.x, b.y - a.y); if (m < W * 2.4) continue;
          const u = rng.range(0.3, 0.7), P0 = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }, th = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2 + rng.range(-14, 14) * RAD, ux = Math.cos(th), uy = Math.sin(th);
          const A = { x: P0.x - ux * W * rng.range(pL[0], pL[1]), y: P0.y - uy * W * rng.range(pL[0], pL[1]) }, B = { x: P0.x + ux * W * rng.range(pL[0], pL[1]), y: P0.y + uy * W * rng.range(pL[0], pL[1]) }, pl = [A, B];
          // (vuelta 118) EL PUENTE QUIEBRA EN LAS COLAS: el tramo que cruza sigue recto, pero pasado el último cruce cada cabo
          // puede doblar 20–45° y seguir un trecho. La comprobación de abajo es por muestra, así que una cola que acabe
          // corriendo pegada a otra banda se rechaza igual que antes.
          if (O.puenteQ) for (const [P, s] of [[A, -1], [B, 1]]) if (rng.bool(O.puenteQ)) { const an = th + (rng.bool(0.5) ? 1 : -1) * rng.range(20, 45) * RAD, l = W * rng.range(2, 5.5), E2 = { x: P.x + s * Math.cos(an) * l, y: P.y + s * Math.sin(an) * l }; if (s < 0) pl.unshift(E2); else pl.push(E2); }
          let ok = true, cruces = 0; const ms = muestrear(pl, W / 6), n = ms.length;
          for (let q = 0; q < n && ok; q++) { const p = ms[q], dx = q + 1 < n ? ms[q + 1].x - p.x : p.x - ms[q - 1].x, dy = q + 1 < n ? ms[q + 1].y - p.y : p.y - ms[q - 1].y, dm = hypot(dx, dy) || 1e-9, cabo = q < 5 || q >= n - 5;
            for (const t2 of trazos) for (const sg of t2.segs) { const d = pointSegDist(p.x, p.y, sg[0], sg[1], sg[2], sg[3]); if (d > D * (cabo ? 1.5 : 1.3)) continue;   /* (recto y sin codo: con codo, su segundo tramo acababa corriendo pegado a otro) */
              const lx = sg[2] - sg[0], ly = sg[3] - sg[1], c = abs(dx * lx + dy * ly) / (dm * (hypot(lx, ly) || 1e-9)); if (cabo || c > 0.42) { ok = false; break; } } }   /* (a 55° dejaba astillas de la banda cortada junto al puente: se pide 65°) */
          if (!ok) continue; for (const t2 of trazos) if (t2.segs.some(sg => segsDe(pl).some(s2 => !!corteDe(sg, s2)))) { cruces++; for (const e of [t2.pts[0], t2.pts[t2.pts.length - 1]]) for (let j = 0; j + 1 < pl.length; j++) if (pointSegDist(e.x, e.y, pl[j].x, pl[j].y, pl[j + 1].x, pl[j + 1].y) < W * 2.6) ok = false; }   // no junto al cabo de la que cruza: dejaba un muñón al otro lado
          if (!ok) continue;
          if (cruces < 1 || cruces > 4) continue; trazos.push({ pts: pl, segs: segsDe(pl), rel: 'hebra', puente: true }); hecho = true; } }
      // LA CONTINUACIÓN (vuelta 92): una banda larga partida por un pelo a escuadra. Son dos piezas en la misma línea: una
      // acaba y la otra sigue. Se quita del eje un tramo del tamaño del pelo, en mitad de un tramo recto y lejos de los codos.
      if (rng.bool(O.parte != null ? O.parte : 0.45)) { let cortes = rng.int(1, 2);
        for (let k = trazos.length - 1; k >= 0 && cortes > 0; k--) { const t = trazos[k]; if (t.puente || largoDe(t.pts) < W * 9 || !rng.bool(0.6)) continue;
          const ac = arco(t.pts), cand = []; for (let i = 0; i + 1 < t.pts.length; i++) { const m = ac[i + 1] - ac[i]; if (m > W * 3.4 && ac[i] + m / 2 > W * 3.5 && ac[ac.length - 1] - ac[i] - m / 2 > W * 3.5) cand.push(i); }
          if (!cand.length) continue; const i = cand[rng.int(0, cand.length - 1)], m = ac[i + 1] - ac[i], sc = ac[i] + m * rng.range(0.4, 0.6), L = ac[ac.length - 1];
          const A = subPoli(t.pts, 0, sc - g / 2), B = subPoli(t.pts, sc + g / 2, L); if (A.length < 2 || B.length < 2) continue;
          trazos.splice(k, 1, { pts: A, segs: segsDe(A), rel: t.rel }, { pts: B, segs: segsDe(B), rel: t.rel }); cortes--; } }
    } else if (!TRAV) {
      // EL PRIMER TRAZO (vuelta 31, medido en el calco): el meandro que baja hasta la
      // base y BARRE POR ELLA HASTA EL CANTO del lado que pesa. Fija la base y ese
      // límite, y todo lo demás lo sigue. Nace lejos del canto (0,35–0,5 del ancho)
      // para que el barrido sea largo, como en el original.
      const xCanto = lado < 0 ? x0 : x1; let primero = null;
      if (O.marco) {
      // ── EL RECINTO, LEÍDO OTRA VEZ (vuelta 38) ──────────────────────────────
      // El autor: «el 1 no tiene buena pinta». Ampliada la referencia, lo que hay no
      // es una cortina de hebras colgando de la barra: es UN NUDO en la mitad de abajo
      // del que salen ABANICOS —cuatro bandas en zigzag que barren a un lado hasta el
      // límite del cuadrado, dos o tres al otro, y tres verticales cuyos cabos de
      // arriba asoman escalonados en el vacío—, y del marco baja UN solo trazo: la
      // barra, que dobla en el centro y entra en el nudo. Y es masa, no alambre: el
      // pelo mide 0,11 W. Se dibuja en coordenadas canónicas (el abanico grande a la
      // izquierda) y `lado` lo espeja.
      const M = pl => lado < 0 ? pl : pl.map(q => ({ x: x0 + x1 - q.x, y: q.y }));
      const U = u => x0 + u * ancho, V = v => y0 + v * alto;
      // un zigzag: tramos rectos en el rumbo `a` y quiebros oblicuos a uno y otro lado
      const zig = (p0, a, L, jr, sr) => { const pts = [{ x: p0.x, y: p0.y }]; let x = p0.x, y = p0.y, d = 0, sg = rng.bool(0.5) ? 1 : -1;
        while (d < L) { const st = min(W * rr(sr), L - d); x += Math.cos(a) * st; y += Math.sin(a) * st; d += st; pts.push({ x, y }); if (L - d < W * 2.5) break;
          const th = rr(jr) * RAD * sg, jl = W * rng.range(1.1, 2); x += Math.cos(a + th) * jl; y += Math.sin(a + th) * jl; d += Math.cos(th) * jl; pts.push({ x, y }); sg = rng.bool(0.8) ? -sg : sg; }
        return pts; };
      const xEn = (pl, y) => { for (let i = 0; i + 1 < pl.length; i++) { const a = pl[i], b = pl[i + 1]; if ((a.y - y) * (b.y - y) <= 0 && abs(b.y - a.y) > 1e-9) return a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y); } return pl[y < pl[0].y ? 0 : pl.length - 1].x; };
      const acorta = (pl, ini, fin) => { const Lt = largoDe(pl); return Lt > ini + fin + W * 3 ? subPoli(pl, ini, Lt - fin) : pl; };
      // ── VUELTA 39: LOS CATORCE TRAZOS DEL CALCO, LEÍDOS UNO A UNO ───────────────
      // (el autor, sobre la 38: «aún lejos»). En la caja del calco, de 17,5 × 16,2 W:
      //  · el marco A es un LAZO de 33 W: baja de la barra al nudo en zigzag y, por el otro
      //    cabo, pata + diagonal + fondo + un GANCHO que sube pegado a esa bajada;
      //  · el marco B ENTRA: barra, pata corta, gira hacia dentro y baja hasta el nudo;
      //  · entre las dos bajadas, VERTICALES con el cabo de arriba a distinta altura: una
      //    sigue hasta la base, las otras mueren en el nudo con un quiebro;
      //  · bajo la pata de B, anidada, una ELE que baja y sale al límite, y una barra suelta;
      //  · abajo, al lado grande, ELES que nacen EN el nudo, bajan y barren al límite;
      //    encima una banda que entra desde el límite con un escalón, y otra corta;
      //  · bajo el nudo, piezas cortas de relleno.
      // Las verticales de arriba NO son las que barren (eso hacía la vuelta 38).
      const P = (u, v) => ({ x: U(u), y: V(v) }), jt = () => rng.range(-0.012, 0.012);
      const cortaY = (pl, ya, yb) => { const ms = muestrear(pl, W / 8).filter(q => q.y >= ya && q.y <= yb); return ms.length > 2 ? simplificar(ms.map(q => ({ x: q.x, y: q.y }))) : null; };
      const ch = W * rng.range(1.1, 1.6);
      // una ele: la vertical `vert` hasta el nivel y, el chaflán, y el barrido en zigzag hasta el límite
      const ele = (vert, y, sgn) => { const v = cortaY(vert, -1e9, y - ch); if (!v) return null; const e = v[v.length - 1], p1 = { x: e.x + sgn * ch, y };
        const lim = sgn < 0 ? x0 : x1, sw = zig(p1, sgn < 0 ? Math.PI : 0, abs(lim - p1.x) - W, [28, 45], [1, 2.4]); sw.push({ x: lim, y: sw[sw.length - 1].y });
        // (el barrido se limpia AQUÍ con la misma regla que aplica `pon`: los carriles se sacan de
        // él, y si `pon` le quitaba luego un vértice, el carril quedaba a menos de un pelo del
        // trazo colocado y el recorte lo troceaba — se pintaba el 29 % de cada carril)
        const sw2 = sinCortos(sw), pl = v.concat(sw2); pl.sw = sw2; return pl; };
      const c = rng.range(0.34, 0.4), kv = rng.range(0.6, 0.66), yK = V(kv), lb = rng.range(0.22, 0.28);
      // EL CENTRO ES UN HAZ A UN PELO: la bajada de A, tres o cuatro verticales y la bajada de B
      // son paralelas entre sí (en el calco, seis verticales seguidas); lo que cambia es dónde
      // empieza y dónde acaba cada una
      const nC = rng.int(3, 4), uB = c + (nC + 1) * D / ancho;
      // NINGÚN TRAZO GEMELO (vuelta 41; el autor: «que sean paralelas en un tramo no importa,
      // pero no tienen que ser iguales; en Chillida no hay dos trazos iguales»). Medido con
      // `gemelos.js`: los calcos, 0–1 pares; el recinto, 2,1 por obra. Las bandas de un
      // abanico eran paralelas enteras de una maestra: gemelas por construcción. El original
      // lo evita con EL ESCALÓN: una banda corre por un carril, sube o baja al de al lado
      // y sigue; el hueco que deja lo ocupa otra que entra desde el otro lado. Todas a un
      // pelo, ninguna igual. `carriles` hace eso: los carriles son las paralelas de `base` a
      // j·D (j ≥ 1; el 0 es la propia base, ya puesta); `pasos` dice qué bandas cambian de
      // carril ([de, a]); y lo que queda libre de cada carril lo llena `pon`, que recorta.
      // Un carril se llena entero y `pon` lo recorta alrededor de los escalones. Lo que no
      // puede haber es DOS CARRILES ENTEROS SEGUIDOS (serían gemelos): por eso los escalones
      // se reparten de modo que de cada dos carriles vecinos al menos uno esté interrumpido.
      // (Se probó partir cada carril en dos piezas: sin gemelos, pero las piezas cortas se
      // perdían en el recorte y la obra volvía a quedar rala.)
      // (mínimo 1,4 W: lo que queda de un carril a cada lado de un escalón mide unas dos
      // anchuras, y descartarlo dejaba medio carril en blanco)
      const llena = (pl, j) => { const n0 = trazos.length; pon(M(pl), 'carril', W * 1.4);
        // ...pero un resto no entra si es gemelo de un trazo ya puesto
        const frac = (A, B) => { const ms = muestrear(A, W / 3); let n = 0; for (const q of ms) { let ok = false; for (let i = 0; i + 1 < B.length && !ok; i++) { const d = pointSegDist(q.x, q.y, B[i].x, B[i].y, B[i + 1].x, B[i + 1].y); if (d > 0.75 * D && d < 1.4 * D) ok = true; } if (ok) n++; } return n / (ms.length || 1); };
        for (let i = trazos.length - 1; i >= n0; i--) if (trazos.some((t, k) => k !== i && frac(trazos[i].pts, t.pts) >= 0.65 && frac(t.pts, trazos[i].pts) >= 0.65)) trazos.splice(i, 1); };
      // (cada carril es la paralela DEL ANTERIOR, no de la base: la paralela lejana de un
      // zigzag de tramos cortos se deforma y deja de ir a un pelo de su vecina; encadenadas,
      // dos carriles seguidos distan D por construcción)
      const cadena = (base, sg) => { const L = [sinCortos(base)]; return j => { while (L.length <= j) L.push(sinCortos(paralela(L[L.length - 1], sg * D * 1.01))); return L[j]; }; };
      const carriles = (base, sg, n, pasos, cabeza) => { const lane = cadena(base, sg), hs = D * 0.7;
        for (const [a, b] of pasos) { if (max(a, b) > n) continue; const la = lane(a), lb2 = lane(b), La = largoDe(la), Lb = largoDe(lb2), f = rng.range(0.32, 0.62);
          if (La * f < W * 1.6 || Lb * (1 - f) < W * 1.6) continue;
          const pl = subPoli(la, 0, La * f - hs).concat(subPoli(lb2, Lb * f + hs, Lb));
          pon(M(pl), 'escalon', W * 2.5); }
        for (let j = cabeza === 0 ? 0 : 1; j <= n; j++) llena(lane(j), j); };   // (cabeza === 0: la base no está puesta aún y también se llena)
      const bajaL = zig(P(c, 0), Math.PI / 2, alto * 1.05, [18, 32], [1.5, 3.5]), baja = cortaY(bajaL, -1e9, V(kv - rng.range(0.02, 0.05))) || bajaL;
      { const la = rng.range(0.34, 0.42), yg = V(kv - rng.range(0.03, 0.06)), xg = U(rng.range(0.15, 0.2)), A = [];
        const xb = xEn(baja, yg) - 2 * D - W * rng.range(0, 0.5), yt = yg - W * rng.range(3, 4);
        if (xb - xg > W * 1.2) A.push({ x: xEn(baja, yt) - D * 1.15, y: yt }, { x: xb + W * rng.range(0, 0.3), y: yg - W * rng.range(1.3, 1.8) }, { x: xb, y: yg });   // el gancho, de arriba abajo
        A.push({ x: xg, y: yg }, P(0, la), P(0, 0), P(c, 0));
        pon(M(A.concat(baja.slice(1))), 'marco', W * 3);
        // 5a. LA BANDA QUE ENTRA DESDE EL LÍMITE con un escalón, bajo el fondo del lazo, y la corta de en medio
        var ygA = yg, xgA = xg; }
      // 2. EL MARCO B, que entra y baja al nudo
      const vBfin = kv + rng.range(0, 0.04);
      { const bj = cortaY(paralela(bajaL, -(nC + 1) * D), V(lb + rng.range(0.015, 0.035)), V(vBfin)) || [P(uB, lb + 0.03), P(uB, vBfin)];
        // (si la bajada arranca en un quiebro que vuelve hacia la pata, el empalme con el
        // brazo sería un ángulo agudo: se quitan sus primeros puntos hasta que no lo sea)
        const leg = P(1, lb), agudo = () => { if (bj.length < 2) return false; const ux = bj[0].x - leg.x, uy = bj[0].y - leg.y, vx = bj[1].x - bj[0].x, vy = bj[1].y - bj[0].y; return (ux * vx + uy * vy) / ((hypot(ux, uy) * hypot(vx, vy)) || 1e-9) < Math.cos(93 * RAD); };
        while (bj.length > 2 && agudo()) bj.shift();
        pon(M([{ x: U(c) + D, y: V(0) }, P(1, 0), leg].concat(bj)), 'marco', W * 3); }
      // 3. LAS VERTICALES entre las dos bajadas: cabos de arriba escalonados; una sigue hasta la base
      // EL NUDO SE ORDENA POR COLUMNAS (vuelta 40). `col(k)` es la columna k del haz: la
      // paralela de la bajada a (k+1)·D; col(-1) es la bajada misma. Arriba, cada columna
      // lleva una vertical que muere en el nudo; abajo, en la MISMA columna y a un pelo,
      // nace otro trazo: en las dos primeras, las eles que barren al lado grande; en la
      // tercera sigue la vertical larga; en la cuarta, una pieza de relleno. Colocadas a
      // ciegas chocaban y el recorte se comía la mitad (se midió: 56 % de las verticales,
      // 16 % de las sueltas).
      const col = k => k < 0 ? bajaL : paralela(bajaL, -(k + 1) * D), larga = 1;
      // MÁS LARGOS E INTEGRADOS (vuelta 42; el autor). Medido: el trazo mediano del calco
      // mide 7,4 W y solo el 14 % baja de 4 W; aquí, 6,1 W y el 26 %, porque una vertical
      // moría en el nudo y debajo, en la misma columna, empezaba otro trazo. Ahora:
      //  · la columna 0 es UN trazo: asoma arriba, cruza el nudo y barre al lado grande;
      //  · la columna 1 es UN trazo: baja hasta la base y allí dobla y barre al otro lado;
      //  · la columna 2 baja de un tirón hasta un pelo por encima de ese barrido;
      //  · las demás siguen muriendo en el nudo, cortas: el contraste.
      // Los cabos de arriba alternan (una asoma mucho, la siguiente poco) para que dos
      // vecinas no sean gemelas.
      const alt = rng.int(0, 1), topDe = k => (k + alt) % 2 ? rng.range(0.18, 0.25) : rng.range(0.36, 0.44), vt0 = topDe(0), yS = V(vBfin) + D * 1.2;
      // ── ZONAS (vuelta 43; el autor: «queda definir mejor zonas de densidad y las que no»).
      // Medido con `densidad.js` sobre el calco, en rejilla de 8 × 8 de la caja:
      //   VACÍAS  · la ventana del lazo (arriba, lado grande) · bajo la barra, entre las dos
      //             bajadas, por encima de los cabos · LA ESQUINA DE ABAJO DEL LADO PEQUEÑO
      //   LLENAS  · el cinturón del nudo, de lado a lado · todo el abajo del lado grande
      //             (cinco niveles a un pelo) · el nido bajo la pata de B
      // El calco tiene 16 % de celdas vacías y 30 % de llenas; la vuelta 42 tenía las
      // mismas vacías y la mitad de llenas, y llenaba la esquina que debe quedar vacía:
      // mandaba allí un barrido por la base. En el original el trazo que sale a ese lado
      // lo hace a media altura, justo bajo la bajada de B.
      vacios.push(q => { const u = lado < 0 ? (q.x - x0) / ancho : (x1 - q.x) / ancho; return u > uB + 0.01 && q.y > yS + D * 1.7; });
      //  · columna 1: la quilla, baja recta casi hasta la base;
      //  · columna 2: baja hasta el nivel del nido y SALE al lado pequeño (ese barrido es el
      //    cinturón de ese lado); debajo sigue, en su columna, una pieza corta;
      //  · las demás mueren en el nudo.
      { const q1 = cortaY(col(1), V(topDe(1)), V(rng.range(0.86, 0.94))); if (q1) pon(M(q1), 'primero', W * 3); }
      // SALIR EN HAZ (vuelta 44; el autor: «hay espacios sin aire donde se concentran muchos
      // trazos, y de ahí salen para fuera»). Medido con `conexion.js`: en los calcos un trazo
      // va a un pelo de otro en el 96–100 % de su largo; aquí, en el 74 %: los que salían del
      // nudo lo hacían SOLOS, cruzando el blanco. Al lado pequeño salen ahora dos juntos: la
      // ele del nido y, un carril por debajo, la columna 2.
      // 4. EL NIDO bajo la pata de B: una ele que baja a D de la bajada de B y sale al límite, y una barra suelta
      const vertN = cortaY(paralela(bajaL, -(nC + 2) * D), V(lb) + D * 1.25, 1e9) || [P(uB, lb + 0.1), P(uB, 1)], e5 = ele(vertN, yS - D, 1);
      if (e5) pon(M(e5), 'ele', W * 3);
      if (rng.bool(0.8)) { const ys = V(lb) + D * 1.25 + alto * rng.range(0, 0.02); pon(M([{ x: x1, y: ys }, { x: xEn(vertN, ys) + D * 0.5, y: ys + alto * jt() }]), 'suelta', W * 1.8); }
      // la columna 2: baja, dobla, pasa bajo el cabo de B y bajo el codo de la ele del nido, y sigue POR EL CARRIL de debajo de su barrido
      let e2 = null;
      { const v = cortaY(col(2), V(topDe(2)), yS - ch); if (v && e5) { const e = v[v.length - 1], p1 = { x: e.x + ch, y: yS }, l1 = paralela(e5.sw, D).filter(q => q.x > p1.x + W * 0.6); if (l1.length > 1) { e2 = v.concat([p1], l1); e2.sw = [p1].concat(l1); pon(M(e2), 'ele', W * 3); } } }
      { const r2 = cortaY(col(2), yS + D * 1.3, V(rng.range(0.9, 0.97))); if (r2) pon(M(r2), 'relleno', W * 1.8); }
      for (let k = 3; k < nC; k++) { const pl = cortaY(col(k), V(topDe(k)), V(kv - rng.range(0, 0.04))); if (pl) pon(M(pl), 'vertical', W * 2.5); }
      // bajo ese barrido, medio carril más pegado al nudo; lo demás es la esquina vacía
      if (e2 && rng.bool(0.6)) { const l1 = paralela(e2.sw, D), L1 = largoDe(l1); pon(M(subPoli(l1, 0, L1 * rng.range(0.35, 0.55))), 'carril', W * 2); }
      // 5. EL LADO GRANDE, abajo: las eles que nacen EN el nudo, bajan y barren hasta el límite (anidadas, la de dentro más corta)
      { const vert = cortaY(col(0), V(vt0), 1e9) || [P(c + D / ancho, vt0), P(c + D / ancho, 1)], eo = ele(vert, V(rng.range(0.94, 0.99)), -1);
        if (eo) { pon(M(eo), 'ele', W * 3);
          // los carriles sobre el barrido de la ele de fuera, hasta el fondo del lazo. La de
          // dentro baja por la columna de la bajada, entra al carril 1 y a medio camino
          // SUBE al 2; por arriba, la banda que entra desde el límite por el carril más
          // alto BAJA al de debajo (el escalón del calco). Lo demás lo llena lo que quepa.
          // ── EL NÚCLEO PRIMERO (vuelta 47; el autor: «las zonas de densidad sin aire siguen sin
          // existir de manera evidente»). Hasta aquí la masa era lo que quedaba después de
          // colocar trazos y de que el recorte decidiera; salía partida y con huecos. Ahora la
          // zona se define ANTES y se llena ENTERA: todos sus niveles, de punta a punta, a un
          // pelo; y solo después se decide por dónde se parte en trazos.
          //   la zona   · del límite del lado grande a la columna de la bajada, y del fondo
          //               del lazo a la base: los carriles 1..n sobre el barrido de la ele;
          //   se parte  · carril 1: la ele de dentro, entera, con su vertical;
          //             · carriles 2 y 3 (si los hay): UN escalón entre los dos y dos piezas
          //               que mueren contra él; así ninguno de los dos va de punta a punta;
          //             · carril de arriba: la banda que entra desde el límite al nivel del
          //               fondo del lazo y baja a él, y una pieza al otro lado del escalón;
          //             · un carril que quede entero entre dos partidos se deja entero.
          // Ninguna pieza se descarta por corta ni por gemela: no las hay iguales por construcción.
          const sw0 = eo.sw, lane = cadena(sw0, 1), nLan = clamp(Math.floor((sw0[0].y - (ygA + D * 1.05)) / D), 1, 6), hs = D * 0.7, gB = g * 0.6 + W * 0.05;
          const pieza = (pl, rel) => { if (pl && pl.length > 1 && largoDe(pl) > W * 1.1) pon(M(pl), rel, W * 1.1); };
          // el cabo este de un carril: a un pelo de la columna de la bajada (por donde baja la ele de dentro)
          const desdeEste = (pl, y) => { const xl = xEn(col(-1), y) - D * 1.05, ms = muestrear(pl, W / 6); let k = 0; while (k < ms.length && ms[k].x > xl) k++; return k < ms.length - 2 ? simplificar(ms.slice(k).map(q => ({ x: q.x, y: q.y }))) : null; };
          const y1l = lane(1)[0].y, vI = cortaY(col(-1), V(kv + rng.range(0.07, 0.1)), y1l - ch);
          pieza((vI || []).concat(vI ? subPoli(lane(1), W, largoDe(lane(1))) : lane(1)), 'ele');
          const top = nLan >= 2 ? nLan : 0, usados = new Set([1]);
          if (nLan >= 4) { // el escalón entre el 2 y el 3
            const l2 = desdeEste(lane(2), lane(2)[0].y), l3 = desdeEste(lane(3), lane(3)[0].y);
            if (l2 && l3) { const L2 = largoDe(l2), L3 = largoDe(l3), f = rng.range(0.4, 0.6), sube = rng.bool(0.5), A = sube ? l2 : l3, B = sube ? l3 : l2, LA = sube ? L2 : L3, LB = sube ? L3 : L2;
              pieza(subPoli(A, 0, LA * f - hs).concat(subPoli(B, LB * f + hs, LB)), 'escalon');      // entra por un carril, sale por el otro
              pieza(subPoli(B, 0, LB * f - hs - gB), 'carril'); pieza(subPoli(A, LA * f + hs + gB, LA), 'carril'); usados.add(2); usados.add(3); } }
          if (top) { // la banda que entra desde el límite, por el triángulo bajo la diagonal del lazo, y baja al carril de arriba
            const lt = desdeEste(lane(top), lane(top)[0].y); if (lt) { const ms = muestrear(lt, W / 6), xa = xgA - D * 1.9, yT = ygA, xj = xa + (lt[0].y - yT) / Math.tan(50 * RAD);
              let k = 0; while (k < ms.length && ms[k].x > xj) k++; const este = simplificar(ms.slice(0, max(2, k)).map(q => ({ x: q.x, y: q.y })));
              if (k > 3 && xa - x0 > W) { pieza([{ x: x0, y: yT }, { x: xa, y: yT }].concat(este.reverse()), 'escalon'); const oeste = ms.slice(k + Math.round((hs + gB) / (W / 6))).map(q => ({ x: q.x, y: q.y })); if (oeste.length > 2) pieza(simplificar(oeste), 'carril'); usados.add(top); } } }
          for (let j = 2; j <= nLan; j++) if (!usados.has(j)) pieza(desdeEste(lane(j), lane(j)[0].y), 'carril'); }
      }
      }
      // ── EL CRECIMIENTO (vuelta 33) ─────────────────────────────────────────
      // Medido en los calcos: un trazo va paralelizado el 65 % de su largo, pero en
      // RACHAS de 3,3–5,5 W y con 2 a 4 vecinos distintos; solo 5 de 14 lo van en más
      // del 90 %. La paralelización es una relación entre tramos de trazos vecinos,
      // no una copia del trazo entero (el autor: «son repetidos, no tiene sentido»).
      // Así que el trazo CRECE por tramos, y en cada paso manda una de dos cosas:
      //   · EL ENGANCHE: si pasa junto a un trazo puesto que corre casi paralelo
      //     (< 40°, a menos de 2,5 D), entra en diagonal a su paralela exacta y la
      //     sigue una racha medida; luego se suelta hacia el lado de fuera;
      //   · LA GRAVEDAD: suelto, elige entre bajar, quebrar en oblicuo o barrer, el
      //     rumbo que más lo acerca a su centro de densidad; llegado a él, barre
      //     hacia el canto.
      // Y una tercera variable para la obra entera: se añaden trazos hasta llenar la
      // fracción de la caja que se pide (en el calco, el 52 %).
      const ALC = BL ? 2.5 : 3.5;   // hasta dónde ve un vecino al que engancharse, en D (el recinto, más lejos: 3,5)
      const vecino = (q, hx, hy, salvo) => { let best = null; for (const t of trazos) { if (t === salvo) continue; const ac = arco(t.pts);
          for (let i = 0; i + 1 < t.pts.length; i++) { const a = t.pts[i], b = t.pts[i + 1], dx = b.x - a.x, dy = b.y - a.y, L = hypot(dx, dy) || 1e-9, ux = dx / L, uy = dy / L, c = ux * hx + uy * hy;
            if (abs(c) < 0.766) continue; const u = (q.x - a.x) * ux + (q.y - a.y) * uy; if (u < -0.5 * W || u > L + 0.5 * W) continue; const uc = clamp(u, 0, L), d = hypot(q.x - a.x - ux * uc, q.y - a.y - uy * uc);
            if (d < 0.5 * D || d > ALC * D) continue; if (!best || d < best.d) best = { t, s: ac[i] + uc, sentido: c > 0 ? 1 : -1, d, total: ac[ac.length - 1] }; } } return best; };
      // un tramo cabe si su eje queda a D de todo lo puesto (salvo cerca de su propio arranque, que nace del marco)
      // ...y a D de SÍ MISMO: el trazo que crece no está aún entre los puestos, y sin esta
      // cuenta se anudaba sobre su propio recorrido (una punta de flecha en un recinto
      // vertical, seed 3003). `propio` son sus puntos hasta ahora; el último tramo no cuenta.
      const cabeTramo = (a, b, p0, propio) => { const L = hypot(b.x - a.x, b.y - a.y), n = max(1, Math.ceil(L / (W / 4))); for (let m = 1; m <= n; m++) { const x = a.x + (b.x - a.x) * m / n, y = a.y + (b.y - a.y) * m / n;
          if (propio) for (let j = 0; j + 2 < propio.length; j++) if (pointSegDist(x, y, propio[j].x, propio[j].y, propio[j + 1].x, propio[j + 1].y) < D * 0.985) return false;
          if (hypot(x - p0.x, y - p0.y) < D * 1.1) continue; if (distA(x, y) < D * 0.985) return false; } return true; };
      // (el cuerpo del bloque no es un rectángulo: su contorno se abomba. La caja es una
      // superelipse de exponente 3,5, con el centro algo corrido en cada obra)
      const bcx = (x0 + x1) / 2 + rng.range(-0.04, 0.04) * ancho * (BL ? 1 : 0), bcy = (y0 + y1) / 2 + rng.range(-0.04, 0.04) * alto * (BL ? 1 : 0);
      const dentro = q => BL ? Math.pow(abs(q.x - bcx) / (ancho / 2), 3.5) + Math.pow(abs(q.y - bcy) / (alto / 2), 3.5) < 1
                             : q.x > x0 + W && q.x < x1 - W && q.y < y1 + W * 0.5 && q.y > y0;
      // el bloque no cuelga ni barre: sus rumbos son los cuatro de una escuadra algo girada
      const giroObra = BL ? rng.range(-6, 6) * RAD : 0;
      const crecer = (p0, ang0, centro, Lmax) => {
        const pts = [{ x: p0.x, y: p0.y }]; let q = pts[0], ang = ang0, L = 0, socio = null, ultGiro = 0, barre = false, guard = 0, centroAct = centro;
        while (L < Lmax && guard++ < 22) {
          const hx = Math.cos(ang), hy = Math.sin(ang);
          // 1. el enganche
          const nb = vecino(q, hx, hy, socio);
          if (nb && rng.bool(0.96)) {
            const run = W * rr(O.racha), t = nb.t;
            let sub = nb.sentido > 0 ? subPoli(t.pts, nb.s, min(nb.total, nb.s + run)) : subPoli(t.pts, max(0, nb.s - run), nb.s).reverse();
            if (largoDe(sub) >= W * 1.5) {
              const ux = sub[1].x - sub[0].x, uy = sub[1].y - sub[0].y, um = hypot(ux, uy) || 1e-9, lado2 = ((q.x - sub[0].x) * (-uy / um) + (q.y - sub[0].y) * (ux / um)) >= 0 ? 1 : -1;
              let off = paralela(sub, lado2 * D); const gap = abs(nb.d - D);
              // la entrada: en diagonal (35–55°) hasta la paralela; si ya está en ella, sigue
              if (gap > W * 0.2) { const a2 = gap / Math.tan(rng.range(35, 55) * RAD), Lo = largoDe(off); off = a2 < Lo - W * 1.2 ? subPoli(off, a2, Lo) : null; } else if (off.length) off = off.slice(1);
              // la entrada al enganche tampoco puede ser un ángulo agudo ni una U
              if (off && off.length) { let g0 = Math.atan2(off[0].y - q.y, off[0].x - q.x) - ang; while (g0 > Math.PI) g0 -= 2 * Math.PI; while (g0 < -Math.PI) g0 += 2 * Math.PI;
                if (pts.length > 1 && (abs(g0) > 95 * RAD || (ultGiro && g0 * ultGiro > 0 && abs(g0) + abs(ultGiro) > 135 * RAD))) off = null; }
              if (off && off.length) { let ok = 0; for (const o of off) { if (!dentro(o) || !cabeTramo(q, o, p0, pts)) break; L += hypot(o.x - q.x, o.y - q.y); pts.push(o); q = o; ok++; }
                if (ok) { const a = pts[pts.length - 2]; ang = Math.atan2(q.y - a.y, q.x - a.x); socio = t; ultGiro = 0;
                  // se suelta hacia fuera del vecino: un quiebro de 35–55° al lado contrario
                  const th = rng.range(35, 55) * RAD * lado2, Ls = W * rng.range(1.2, 2.5), o2 = { x: q.x + Math.cos(ang + th) * Ls, y: q.y + Math.sin(ang + th) * Ls };
                  if (!BL && ok === off.length && dentro(o2) && cabeTramo(q, o2, p0, pts) && rng.bool(0.6)) { pts.push(o2); L += Ls; q = o2; ang += th; ultGiro = th; }
                  continue; } } } }
          // 2. la gravedad: rumbos posibles —bajar, quebrar en oblicuo, barrer— y el que más acerca al centro
          const th = rr(O.jog) * RAD, obj = barre ? { x: xCanto, y: q.y } : centroAct;
          // llegado a su centro: en el recinto barre hacia el canto; en el bloque se va a otro centro
          if (!barre && hypot(q.x - centroAct.x, q.y - centroAct.y) < W * 2.5) { if (BL) { const otros = centros.filter(c2 => c2 !== centroAct); if (otros.length) centroAct = otros[rng.int(0, otros.length - 1)]; } else barre = true; }
          const rumbos = BL ? [0, 1, 2, 3].map(k => giroObra + k * Math.PI / 2 + rng.range(-3, 3) * RAD) : [Math.PI / 2, Math.PI / 2 + th, Math.PI / 2 - th, lado > 0 ? 0 : Math.PI, lado > 0 ? Math.PI : 0];
          let mejor = null;
          for (const r of rumbos) { let g2 = r - ang; while (g2 > Math.PI) g2 -= 2 * Math.PI; while (g2 < -Math.PI) g2 += 2 * Math.PI;
            if (abs(g2) < 20 * RAD || abs(g2) > 95 * RAD) continue;                                   // ni seguir recto ni ángulo agudo
            if (ultGiro && g2 * ultGiro > 0 && abs(g2) + abs(ultGiro) > 135 * RAD) continue;          // ni U
            for (const f of [1, 0.6]) { const Ls = W * rr(O.libre) * f, o = { x: q.x + Math.cos(r) * Ls, y: q.y + Math.sin(r) * Ls };
              if (!dentro(o) || !cabeTramo(q, o, p0, pts)) continue; const sc = hypot(o.x - obj.x, o.y - obj.y) + rng.range(0, 2.5) * W - (BL && distA(o.x, o.y) < 1.4 * D ? W * 3.5 : 0)   /* (bloque: el rumbo que acaba a un pelo de otro trazo, antes que el que sale al blanco) */; if (!mejor || sc < mejor.sc) mejor = { o, r, g2, Ls, sc }; break; } }
          if (!mejor) break;
          pts.push(mejor.o); L += mejor.Ls; q = mejor.o; ang = mejor.r; ultGiro = mejor.g2; socio = null;
          if (barre && abs(q.x - xCanto) < W * 1.5) break;
        }
        // una cola de menos de 1,2 W tras el último quiebro es una punta de flecha (el quiebro
        // de entrada a un enganche que no tuvo sitio): se quita
        while (pts.length > 2 && hypot(pts[pts.length - 1].x - pts[pts.length - 2].x, pts[pts.length - 1].y - pts[pts.length - 2].y) < W * 1.2) pts.pop();
        // y ningún giro de más de 100°: si lo hay (dentro de un enganche, que copia al
        // vecino), el trazo acaba en ese vértice
        for (let i = 1; i + 1 < pts.length; i++) { const ux = pts[i].x - pts[i - 1].x, uy = pts[i].y - pts[i - 1].y, vx = pts[i + 1].x - pts[i].x, vy = pts[i + 1].y - pts[i].y;
          if ((ux * vx + uy * vy) / ((hypot(ux, uy) * hypot(vx, vy)) || 1e-9) < Math.cos(100 * RAD)) { pts.length = i + 1; break; } }
        q = pts[pts.length - 1];
        if (BL && pts.length > 1) { // acabar contra algo: si a menos de 2,5 W por delante hay tinta, se llega hasta ella (recortar deja el pelo)
          const a = pts[pts.length - 2], hx = (q.x - a.x) / (hypot(q.x - a.x, q.y - a.y) || 1e-9), hy = (q.y - a.y) / (hypot(q.x - a.x, q.y - a.y) || 1e-9);
          for (let st = W * 0.25; st <= W * 2.5; st += W * 0.25) { const o = { x: q.x + hx * st, y: q.y + hy * st }; if (!dentro(o)) break; if (distA(o.x, o.y) < D * 0.985) { pts[pts.length - 1] = o; break; } } }
        return pts; };
      // LOS CENTROS DE DENSIDAD: el pesado, abajo y del lado del canto; a veces otro a
      // media altura. Arriba, dentro del marco, queda el vacío.
      const centros = BL ? [] : [{ x: xCanto - lado * ancho * rng.range(0.2, 0.35), y: y1 - alto * rng.range(0.12, 0.25), w: 0.65 }];
      if (!BL && rng.bool(0.65)) centros.push({ x: x0 + ancho * rng.range(0.35, 0.65), y: y0 + alto * rng.range(0.45, 0.65), w: 0.35 });
      // el bloque: dos o tres centros repartidos a lo ancho (uno, dos o tres centros de gravedad, dijo el autor)
      if (BL) { const nc = rng.int(2, 3); for (let k = 0; k < nc; k++) centros.push({ x: x0 + ancho * ((k + 0.5) / nc + rng.range(-0.1, 0.1)), y: y0 + alto * rng.range(0.3, 0.7), w: 1 / nc }); }
      const tinta = () => trazos.reduce((a, t) => a + largoDe(t.pts) * W, 0) / (ancho * alto);
      const lleno = params.cobertura != null ? params.cobertura : rr(O.lleno);
      const cuelgues = primero ? [primero[0].x] : [];
      for (let intento = 0; BL && intento < 500 && tinta() < lleno; intento++) {   // (el recinto ya no crece: tiene su gramática)
        const c = BL ? (rng.bool(0.55) ? centros[0] : centros[rng.int(1, centros.length - 1)]) :   /* (un núcleo marcado y uno o dos medios) */ centros.length > 1 && !rng.bool(centros[0].w) ? centros[1] : centros[0];
        let p0, a0; const modo = BL ? (trazos.length ? 0.9 : -1) : rng.range(0, 1);
        if (modo < 0) { // (bloque) nace suelto, junto a un centro, en uno de los cuatro rumbos
          p0 = { x: c.x + rng.range(-2.5, 2.5) * W, y: c.y + rng.range(-2.5, 2.5) * W }; if (!dentro(p0) || distA(p0.x, p0.y) < D * 0.985) continue; a0 = giroObra + rng.int(0, 3) * Math.PI / 2; }
        else if (modo < 0.34) { // cuelga de la barra: cerca de la vertical de su centro, o a D de otro cuelgue
          let x = c.x + rng.range(-3.5, 3.5) * W; const cerca = cuelgues.find(v => abs(v - x) < D * 2.2); if (cerca != null) x = cerca + (x >= cerca ? 1 : -1) * D;
          x = clamp(x, x0 + W * 2, x1 - W * 2); if (cuelgues.some(v => abs(v - x) < D * 0.98)) continue; p0 = { x, y: y0 }; a0 = Math.PI / 2; }
        else if (modo < 0.42) { if (!pataEnfrente) continue; p0 = { x: lado > 0 ? x0 : x1, y: y0 + alto * rng.range(0.15, 0.3) }; a0 = lado > 0 ? 0 : Math.PI; }   // nace de la pata de enfrente, si la hay
        else { // nace junto a un trazo puesto, a D de su costado, y arranca enganchado a él
          const cand = trazos.filter(t => t.rel !== 'marco'); if (!cand.length) continue; const t = cand[rng.int(0, cand.length - 1)], ac = arco(t.pts), sv = rng.range(0.1, 0.8) * ac[ac.length - 1];
          const sp = subPoli(t.pts, sv, min(ac[ac.length - 1], sv + W)); if (sp.length < 2) continue; const ux = sp[1].x - sp[0].x, uy = sp[1].y - sp[0].y, um = hypot(ux, uy) || 1e-9, sd = rng.bool(0.5) ? 1 : -1;
          p0 = { x: sp[0].x - uy / um * D * sd, y: sp[0].y + ux / um * D * sd }; if (!dentro(p0) || distA(p0.x, p0.y) < D * 0.985) continue; a0 = Math.atan2(uy, ux); if (BL ? rng.bool(0.5) : Math.sin(a0) < -0.3) a0 += Math.PI; }
        const pts = crecer(p0, a0, c, W * rr(O.largo)), minP = W * (BL ? 3.5 : 4);
        if (pts.length < 2 || largoDe(pts) < minP) continue;
        // NINGÚN GEMELO (vuelta 41): si la pieza nueva y una ya puesta corren paralelas la
        // una a la otra en el 65 % o más de su largo, la nueva no entra
        { const frac = (A, B) => { const ms = muestrear(A, W / 3); let n = 0; for (const q of ms) { let ok = false; for (let i = 0; i + 1 < B.length && !ok; i++) { const d = pointSegDist(q.x, q.y, B[i].x, B[i].y, B[i + 1].x, B[i + 1].y); if (d > 0.75 * D && d < 1.4 * D) ok = true; } if (ok) n++; } return n / (ms.length || 1); };
          if (trazos.some(t => frac(pts, t.pts) >= 0.65 && frac(t.pts, pts) >= 0.65)) continue; }
        const antes = trazos.length; pon(pts, 'hebra', minP); if (trazos.length > antes && modo >= 0 && modo < 0.34) cuelgues.push(p0.x);
      }
    } else {
      // LA TRAVESÍA DESDE SU PRIMER TRAZO (vuelta 31, medido en el calco): LA ELE QUE
      // UNE DOS BORDES CONTIGUOS. Entra por un borde, baja por la columna ondulando,
      // dobla con el codo abierto en dos quiebros y sale por el borde de al lado. Es el
      // único trazo que toca dos bordes y fija el sitio de la obra. Después, en el
      // orden que dio la medida: EL RELEVO (entra por el mismo costado, a D por debajo
      // del brazo, lo acompaña hasta la columna y la continúa hasta el borde de
      // enfrente), las BARRAS de los cantos, y al final las COMPAÑERAS, que bajan con
      // la columna y se sueltan hacia el otro costado. Relevo y compañeras son
      // seguidores: solo llevan inicio y fin.
      const vertical = rng.bool(0.6);
      const largo = vertical ? fh : fw, ancho2 = vertical ? fw : fh;
      const T = q => vertical ? q : { x: q.y, y: q.x };
      const ponT = (pts, rel, minL) => pon(pts.map(T), rel, minL);
      const sR = rng.bool(0.5) ? 1 : -1, sL = -sR;          // sR: el costado por donde sale la ele
      const xs = ancho2 * (0.5 - sR * rng.range(-0.02, 0.12));
      const edge = s2 => s2 < 0 ? -W * 1.5 : ancho2 + W * 1.5;
      /* (vuelta 56: la onda de la columna, más corta —4,5 a 7 W en vez de 7 a 11—: con una onda del tamaño del pliego la columna entera se inclinaba hacia un lado, y con ella el haz) */ const A1 = W * rng.range(0.3, 0.55), l1 = W * rng.range(4.5, 7), f1 = rng.range(0, 6.28), A2 = W * rng.range(0.1, 0.2), l2 = W * rng.range(3, 5), f2 = rng.range(0, 6.28);
      const lateral = y => A1 * Math.sin(6.2832 * y / l1 + f1) + A2 * Math.sin(6.2832 * y / l2 + f2);
      const yCodo = largo * rng.range(0.46, 0.62);
      // EL QUIEBRO DE LA COLUMNA (vuelta 62). En el original los tres trazos del haz no bajan
      // derechos: bajan, dan un paso en diagonal hacia un costado —1,8 W de lado en 1 W de
      // alto— y siguen bajando. Ese paso es lo que hace ancho el nudo: el haz ocupa cinco
      // anchuras de pliego con tres trazos, y todo lo que lo acompaña quiebra con él. Aquí
      // la columna solo ondulaba (media anchura) y el haz medía lo que sus trazos.
      const qJ = rng.bool(O.quiebro != null ? O.quiebro : 0.75), aJ = (rng.bool(0.5) ? 1 : -1) * W * rng.range(1.2, 2), hJ = abs(aJ) / Math.tan(rng.range(45, 62) * RAD), yTop = W * rng.range(3, 3.4), yJ0 = yTop + W * 0.8, yJ1 = yCodo - W * 2.4 - hJ,
            yJ = qJ && yJ1 > yJ0 ? rng.range(yJ0, yJ1) : null, jog = y => yJ == null || y <= yJ ? 0 : y >= yJ + hJ ? aJ : aJ * (y - yJ) / hJ, col = y => xs + lateral(y) + jog(y);
      // (vuelta 64: el PRIMER TRAMO de la columna es recto, desde fuera del pliego hasta 3–3,4 W: ahí nacen las barras y, bajo el
      // dintel, las compañeras. Con la columna quebrando en esa zona, la barra salía a escuadra de un tramo y la compañera bajaba
      // paralela a otro: la boca no quedaba paralela al filo y la junta era una cuña.)
      let hechoJ = false; const ele = [{ x: col(-W * 1.5), y: -W * 1.5 }]; for (let y = min(yTop, yCodo - W); y < yCodo; y += W * rng.range(1.2, 2.2)) { if (yJ != null && !hechoJ && y > yJ - W * 0.9) { hechoJ = true; ele.push({ x: col(yJ), y: yJ }, { x: col(yJ + hJ), y: yJ + hJ }); y = yJ + hJ; continue; } ele.push({ x: col(y), y }); }
      // (si el último punto de la columna cae a menos de 0,8 W del codo se quita: dejaba
      // un tramo de una décima de anchura con otro rumbo, un escalón que las paralelas
      // copiaban —pelo.js a doble resolución, 0,83 g—)
      if (ele.length > 2 && yCodo - ele[ele.length - 1].y < W * 0.8) ele.pop();
      ele.push({ x: col(yCodo), y: yCodo }); const iCodo = ele.length - 1; let iBrazo = iCodo;
      { // el codo en dos quiebros y el brazo: un paso en diagonal, un tramo casi horizontal, a
        // veces una subida en diagonal (como el original), y hasta el borde
        let x = col(yCodo), y = yCodo; const th = rng.range(40, 55) * RAD, Lq = W * rng.range(1, 1.8);   /* (vuelta 64: se retira el codo cerrado de la vuelta 62 —48–74°—: a 74° el inglete de la esquina saca 0,13 W hacia el relevo y el pelo mide 0,075 W; las dos tintas se tocaban medio ancho junto al nudo) */
        x += sR * Math.sin(th) * Lq; y += Math.cos(th) * Lq; ele.push({ x, y }); iBrazo = ele.length - 1;
        const Lh = W * rng.range(0.8, 2); x += sR * Lh; y += Lh * rng.range(-0.1, 0.1); ele.push({ x, y });
        if (rng.bool(0.6)) { const a = rng.range(40, 55) * RAD, Ls = W * rng.range(2, 3.5); x += sR * Math.cos(a) * Ls; y -= Math.sin(a) * Ls; ele.push({ x, y }); }
        const pend = rng.range(-0.12, 0.08); while (sR < 0 ? x > edge(sR) : x < edge(sR)) { const st = W * rng.range(1.5, 2.5); x += sR * st; y += st * (pend + rng.range(-0.05, 0.05)); ele.push({ x, y }); } }
      ponT(ele, 'primero', W * 3);
      // EL RELEVO: entra por el borde por donde salió la ele, a D por DEBAJO de su brazo
      // (la paralela exacta del brazo, recorrido hacia dentro), y donde el brazo dobla
      // hacia la columna él sigue hacia abajo, con la misma ondulación, hasta el borde
      // de enfrente. Releva a la ele en la columna.
      // SOLTARSE DE UN VECINO QUE ESTÁ A UN PELO: una esquina viva que se aleja saca su
      // inglete HACIA el vecino —(W/2)(1/cos(θ/2) − 1): 0,04 W a 45°, 0,2 W a 90°— y en la
      // travesía el pelo mide 0,05 W (pelo.js: 0,76 g en la ele y su relevo). Así que
      // primero un quiebro LEVE (12–18°, inglete 0,005 W) de algo más de una anchura,
      // que ya separa un cuarto de W, y luego el giro grande, en uno o dos pasos.
      const suelta = (pl, giro) => { const e = pl[pl.length - 1], a = pl[pl.length - 2], a0 = Math.atan2(e.y - a.y, e.x - a.x), sg = giro >= 0 ? 1 : -1, leve = sg * rng.range(12, 18) * RAD, L1 = W * rng.range(1.1, 1.5);
        let x = e.x + Math.cos(a0 + leve) * L1, y = e.y + Math.sin(a0 + leve) * L1; pl.push({ x, y });
        if (abs(giro) > 60 * RAD) { const med = leve + (giro - leve) / 2, L2 = W * rng.range(0.9, 1.3); x += Math.cos(a0 + med) * L2; y += Math.sin(a0 + med) * L2; pl.push({ x, y }); }
        return a0 + giro; };   // el rumbo con el que sigue
      const brazoIn = ele.slice(iBrazo).reverse();
      let relevo = paralela(brazoIn, -sR * D);
      // (deja de acompañar 0,6 W ANTES del vértice donde el brazo dobla: si acaba justo
      // en él, la esquina viva de la ele saca su inglete —0,003 del lado, medio pelo—
      // contra un costado que no lo tiene contado: pelo.js, 0,72 g)
      { const Lr = largoDe(relevo); if (Lr > W * 2.5) relevo = subPoli(relevo, 0, Lr - W * 0.6); }
      { const u0 = relevo[relevo.length - 1], a1 = relevo[relevo.length - 2], h0 = Math.atan2(u0.y - a1.y, u0.x - a1.x); let g2 = Math.PI / 2 - h0; while (g2 > Math.PI) g2 -= 2 * Math.PI; while (g2 < -Math.PI) g2 += 2 * Math.PI;
        suelta(relevo, g2);
        const u = relevo[relevo.length - 1]; let y = u.y; const xb = u.x - lateral(u.y) * 0.6;
        for (y += W * rng.range(1.2, 2); y < largo + W * 1.5; y += W * rng.range(1.2, 2.2)) relevo.push({ x: xb + lateral(y) * 0.6, y });
        relevo.push({ x: xb + lateral(largo + W * 2) * 0.6, y: largo + W * 2 }); }
      ponT(relevo, 'relevo', W * 3);
      const xFinCol = relevo[relevo.length - 1].x;
      // LAS BARRAS de los cantos: nacen junto a la columna y van al borde de la ele; la
      // columna las parte con el pelo a sus dos lados
      // (vuelta 62: la barra nacía a 1,5–3 W de la columna y `recortar` solo acerca un cabo
      // W/6: quedaba suelta en el blanco, sin tocar nada —351 de 419 barras con menos de un
      // 35 % a un pelo de otra tinta—. En el original la barra LLEGA a la columna y es la
      // columna la que la corta. Ahora se construye desde el eje de la columna hacia fuera:
      // empieza donde su boca —centro y dos esquinas— queda a un pelo del filo, y se elige
      // la altura donde la columna va más derecha, para que el pelo no sea una cuña.)
      const xEn = (pl, y) => { for (let i = 0; i + 1 < pl.length; i++) { const a = pl[i], b = pl[i + 1]; if ((a.y - y) * (b.y - y) <= 0 && a.y !== b.y) { const sl = (b.x - a.x) / (b.y - a.y); return { x: a.x + sl * (y - a.y), m: abs(sl) + (min(abs(y - a.y), abs(b.y - y)) < W * 0.75 ? 9 : 0), sl }; } } return null; };   /* (a menos de 0,75 W de un vértice de la columna la boca cae sobre un quiebro: se penaliza) */
      // (vuelta 63: la barra sale A ESCUADRA de la columna —su boca paralela al filo: un
      // pelo, no una cuña—. Si la columna va casi derecha, la barra entera lleva esa
      // inclinación hasta el borde; si no, da un primer paso a escuadra y luego endereza.
      // `geo`: solo devuelve la geometría; `holg`: lo que exige al resto de su recorrido.)
      const barraGeo = (pl, ya, yb, s2, recta) => { let mejor = null; for (let k = 0; k < 7; k++) { const y = ya + (yb - ya) * (k + rng.range(0, 1)) / 7, r = xEn(pl, y); if (r && (!mejor || r.m < mejor.m)) mejor = { y, x: r.x, m: r.m, sl: r.sl }; }
        if (!mejor) return null; const nn = hypot(mejor.sl, 1), cx = mejor.sl / nn, cy = 1 / nn, px = s2 / nn, py = -s2 * mejor.sl / nn;
        const boca = s => [-W / 2, 0, W / 2].every(k => { const q = T({ x: mejor.x + px * s + cx * k, y: mejor.y + py * s + cy * k }); return distA(q.x, q.y) >= W / 2 + g * 1.05; });
        let s = 0, n = 0; while (!boca(s) && n++ < 240) s += W / 24; if (n >= 240) return null; { let k = 0; while (k++ < 12 && s > W / 192 && boca(s - W / 192)) s -= W / 192; }   /* afina: el hueco de la junta es el pelo, no pelo y medio */
        if (recta && (mejor.m > 0.2 || mejor.m >= 9)) return null;
        const p0 = { x: mejor.x + px * s, y: mejor.y + py * s }, xe = edge(s2); if (abs(xe - p0.x) < W * 2) return null;
        if (recta || Math.atan(abs(mejor.sl)) <= 10 * RAD) { const L = (xe - p0.x) / px; return [p0, { x: xe, y: p0.y + py * L }]; }
        const L1 = W * rng.range(1.3, 2), p1 = { x: p0.x + px * L1, y: p0.y + py * L1 }; return [p0, p1, { x: xe, y: p1.y + rng.range(-0.02, 0.02) * S }]; };
      const barraCabe = (pz, holg) => { if (!pz) return false; let ac = 0; const ms = muestrear(pz, W / 4);
        for (let i = 0; i < ms.length; i++) { if (i) ac += hypot(ms[i].x - ms[i - 1].x, ms[i].y - ms[i - 1].y); if (ac < W * 0.75) continue; const u = T(ms[i]); if (distA(u.x, u.y) < holg || vacios.some(f => f(u))) return false; } return true; };
      const barraPon = (pz, holg) => { if (!barraCabe(pz, holg)) return false;
        const pt = pz.map(T); trazos.push({ pts: pt, segs: segsDe(pt), rel: 'barra' }); return true; };
      /* (vuelta 63: con el dintel ya hay una barra casi siempre; las de canto bajan de 0,8 y 0,6 a 0,45 y 0,4 para que las barras —que van solas— no pasen de dos por obra) */
      if (rng.bool(0.45)) barraPon(barraGeo(ele, W * 0.8, W * 1.5, sR, true), D * 0.985);
      if (rng.bool(0.4)) barraPon(barraGeo(relevo, largo - W * 2.2, largo - W * 0.8, sR), D * 0.985);
      // LAS COMPAÑERAS: 1 o 2, al otro costado de la columna. La de dentro nace más
      // arriba y sale más abajo; la de fuera, a D de ella, nace más abajo y sale a D
      // por encima. Bajan con la columna y se sueltan cuando la meta tira hacia el borde.
      const columna = ele.slice(0, iCodo + 1);
      const tramo = (pl, ya, yb) => { const ms = muestrear(pl, W / 8).filter(q => q.y >= ya && q.y <= yb); return ms.length > 2 ? simplificar(ms.map(q => ({ x: q.x, y: q.y }))) : null; };
      // (con W ≈ 0,11 del lado el pliego es corto: nacen justo bajo la barra y giran justo antes del codo de la ele)
      // (vuelta 61: casi siempre dos compañeras: el núcleo de la travesía es el haz de tres o cuatro bandas a un pelo)
      const nC = rng.bool(0.8) ? 2 : 1, yIni = W * rng.range(0.7, 1.6), yGiro = yCodo - W * rng.range(0.2, 0.9);   /* (vuelta 62: nacen arriba, a una anchura del borde, no a tres: así el haz baja junto casi medio pliego, como en el calco) */
      // EL DINTEL (vuelta 63). Las compañeras nacían en el aire, con la boca al blanco, al
      // costado de la columna: 355 de 372 cabos. En el original nacen DEBAJO de una barra
      // corta que sale de la columna: la barra las tapa y su boca queda a un pelo de ella.
      // Aquí: una barra por su costado, de la columna al borde; cada compañera empieza donde
      // su boca —centro y dos esquinas— queda a un pelo del filo de abajo de esa barra. La
      // barra se pone DESPUÉS de ellas. Si no cabe, la compañera entra desde fuera del pliego.
      let dintel = barraGeo(ele, W * 0.8, W * 1.2, sL, true); if (!barraCabe(dintel, D * 0.985)) dintel = null;
      const bajoDintel = pl => { if (!dintel) return pl; const ms = muestrear(pl, W / 16); for (let i = 1; i < ms.length; i++) { const q = ms[i], a = ms[i - 1], m = hypot(q.x - a.x, q.y - a.y) || 1e-9, fx = -(q.y - a.y) / m, fy = (q.x - a.x) / m;
          let dm = Infinity, yb = -Infinity; for (const k of [-W / 2, 0, W / 2]) for (let j = 0; j + 1 < dintel.length; j++) { dm = min(dm, pointSegDist(q.x + fx * k, q.y + fy * k, dintel[j].x, dintel[j].y, dintel[j + 1].x, dintel[j + 1].y)); yb = max(yb, dintel[j].y, dintel[j + 1].y); }
          if (dm >= W / 2 + g * 1.05 && q.y > yb - W) { if (dm > W / 2 + g * 1.6) continue; const rest = ms.slice(i).map(p => ({ x: p.x, y: p.y })); return rest.length > 2 ? simplificar(rest) : null; } } return null; };
      let P1 = yGiro > yIni + W * 1.2 ? tramo(paralela(columna, -sL * D), dintel ? -W * 1.5 : -W * 1.5, yGiro) : null;
      if (P1 && dintel) P1 = bajoDintel(P1);
      if (P1) {
        // la salida: un quiebro de 40–55° hacia el costado y casi horizontal hasta el borde
        const th = rng.range(40, 55) * RAD, Lq = W * rng.range(1.5, 2.5), pend = rng.range(-0.05, 0.14);
        suelta(P1, -sL * th);   // (bajando, girar hacia sL es girar −sL en ángulo: y hacia abajo)
        let xq = P1[P1.length - 1].x + sL * Math.sin(th) * Lq, yq = P1[P1.length - 1].y + Math.cos(th) * Lq; P1.push({ x: xq, y: yq });
        while (sL < 0 ? xq > edge(sL) : xq < edge(sL)) { const st = W * rng.range(1.5, 2.5); xq += sL * st; yq += st * (pend + rng.range(-0.05, 0.05)); P1.push({ x: xq, y: yq }); }
        const nAntes = trazos.length; ponT(P1, 'compañera', W * 3);
        // (la segunda: la paralela de la primera TAL COMO QUEDÓ PUESTA —el recorte y la limpieza la retocan, y la paralela del borrador
        // caía a menos de D en el codo: `recortar` la partía en dos y dejaba dos cabos rotos junto al nudo—, alargada hacia arriba para
        // que también nazca bajo el dintel; sin dintel no se pone —nacería en el aire—. Si sale partida, no se pone.)
        if (nC === 2 && dintel && trazos.length === nAntes + 1) { const Q = trazos[nAntes].pts.map(T), a0 = Q[0], a1 = Q[1], m0 = hypot(a1.x - a0.x, a1.y - a0.y) || 1e-9, P2 = bajoDintel(paralela([{ x: a0.x - (a1.x - a0.x) / m0 * W * 3, y: a0.y - (a1.y - a0.y) / m0 * W * 3 }].concat(Q), -sL * D));
          if (P2) { const n2 = trazos.length; ponT(P2, 'compañera', W * 3); if (trazos.length > n2 + 1) trazos.length = n2; } }
      }
      // (el recorte y la limpieza de muñones mueven el primer punto de una compañera después
      // de calculado; así que, ya puestas, se ENCAJAN: el primer tramo se alarga o se acorta
      // sobre su propia línea hasta que la boca queda a un pelo del dintel)
      if (dintel) { const dT = dintel.map(T), aD = (x, y) => { let d = Infinity; for (let j = 0; j + 1 < dT.length; j++) d = min(d, pointSegDist(x, y, dT[j].x, dT[j].y, dT[j + 1].x, dT[j + 1].y)); return d; };
        for (const t of trazos) { if (t.rel !== 'compañera') continue; let pts = t.pts.slice(); const u = pts[pts.length - 1]; if (aD(u.x, u.y) < aD(pts[0].x, pts[0].y)) pts.reverse();
          for (let guard = 0; guard < 4 && pts.length >= 2; guard++) { const a = pts[1], m = hypot(pts[0].x - a.x, pts[0].y - a.y) || 1e-9, dx = (pts[0].x - a.x) / m, dy = (pts[0].y - a.y) / m;
            const libre = s => [-W / 2, 0, W / 2].every(k => aD(a.x + dx * s - dy * k, a.y + dy * s + dx * k) >= W / 2 + g * 1.05);
            let s = 0, tope = false; while (s < m + W * 3) { if (!libre(s + W / 32)) { tope = true; break; } s += W / 32; }
            if (!tope) break;                                   // el dintel no le queda delante: se deja como está
            { let k = 0; while (k++ < 10 && libre(s + W / 256)) s += W / 256; }
            if (s < W * 0.6 && pts.length > 2) { pts.shift(); continue; }
            let ok = true; for (let q = m; q <= s && ok; q += W / 8) if (distA(a.x + dx * q, a.y + dy * q, t) < D * 0.985) ok = false;   // lo que se alarga no pisa a nadie
            if (ok) { pts[0] = { x: a.x + dx * s, y: a.y + dy * s }; t.pts = pts; t.segs = segsDe(pts);
              // A ESCUADRA: si la boca no queda paralela al dintel, el primer tramo gira (hasta 25°) para llegarle en perpendicular
              let jb = 0, db = Infinity; for (let j = 0; j + 1 < dT.length; j++) { const d = pointSegDist(pts[0].x, pts[0].y, dT[j].x, dT[j].y, dT[j + 1].x, dT[j + 1].y); if (d < db) { db = d; jb = j; } }
              const A = dT[jb], B = dT[jb + 1], lm = hypot(B.x - A.x, B.y - A.y) || 1e-9, lx = (B.x - A.x) / lm, ly = (B.y - A.y) / lm; let nx = -ly, ny = lx; if ((a.x - A.x) * nx + (a.y - A.y) * ny < 0) { nx = -nx; ny = -ny; }
              const h = (a.x - A.x) * nx + (a.y - A.y) * ny, Ls = h - (W / 2 + g * 1.05), E = { x: a.x - nx * Ls, y: a.y - ny * Ls };
              if (Ls >= W * 0.6 && -(nx * dx + ny * dy) >= 0.906 && -(nx * dx + ny * dy) < 0.9985 && [-1, 1].every(k => { const u = ((E.x + k * lx * W / 2 - A.x) * lx + (E.y + k * ly * W / 2 - A.y) * ly) / lm; return u > 0.01 && u < 0.99; })) {
                let ok2 = true; for (let q = W / 8; q <= Ls && ok2; q += W / 8) if (distA(a.x - nx * q, a.y - ny * q, t) < D * 0.985) ok2 = false;
                if (ok2) { pts[0] = E; t.pts = pts; t.segs = segsDe(pts); } } } break; } } }
      // (si al final el dintel no cabe, las compañeras que nacían bajo él se alargan hasta salir del pliego; la que no puede, se quita)
      if (dintel && !barraPon(dintel, W / 2 + g)) { for (let k = trazos.length - 1; k >= 0; k--) { const t = trazos[k]; if (t.rel !== 'compañera') continue; const a = t.pts[1], e = t.pts[0], m = hypot(e.x - a.x, e.y - a.y) || 1e-9, r = marcha(e, (e.x - a.x) / m, (e.y - a.y) / m, t);
          if (r && r.tipo === 'sale') { t.pts[0] = { x: r.x, y: r.y }; t.segs = segsDe(t.pts); } else trazos.splice(k, 1); } }
      // LA SEGUNDA DEL OTRO COSTADO (vuelta 65). El relevo entra bajo el brazo de la ele y baja por la columna; por el costado
      // de las compañeras no había nadie que hiciera lo mismo, y la columna bajaba sola la mitad del pliego (el relevo iba a un
      // pelo de otro solo en el 79 % de su largo). Este trazo es su espejo: entra por el borde A UN PELO BAJO EL BRAZO de la
      // compañera de dentro, llega al nudo y dobla hacia abajo pegado a la columna hasta salir por el borde de abajo. Sus dos
      // cabos salen del pliego: no hay nada que rematar. Se construye con las dos paralelas exactas —la del brazo y la de la
      // columna— cortadas donde se cruzan.
      if (rng.bool(O.segunda != null ? O.segunda : 0.7)) { const cs = trazos.filter(t => t.rel === 'compañera'), rl = trazos.filter(t => t.rel === 'relevo');
        if (cs.length && rl.length === 1) { const Q = cs[0].pts.map(T), R = rl[0].pts.map(T); if (Q[0].y > Q[Q.length - 1].y) Q.reverse(); if (R[0].y > R[R.length - 1].y) R.reverse();
          // (las paralelas por dentro de un codo se pliegan sobre sí mismas: se muestrean y se tira lo que queda a menos de D de su guía)
          const dP = (q, pl) => { let d = Infinity; for (let k = 0; k + 1 < pl.length; k++) d = min(d, pointSegDist(q.x, q.y, pl[k].x, pl[k].y, pl[k + 1].x, pl[k + 1].y)); return d; };
          const yArm = Q[Q.length - 1].y, As = muestrear(paralela(Q, sL * D).reverse(), W / 8).filter(q => dP(q, Q) >= D * 0.985), Bs = muestrear(paralela(R, -sL * D), W / 8).filter(q => dP(q, R) >= D * 0.985);
          // el brazo, del borde hacia dentro, hasta quedar a un pelo de la columna de abajo; si se acaba antes, sigue recto hasta tres anchuras
          // (la compañera dobla antes de llegar a la columna de abajo —su diagonal la separa una o dos anchuras—: el brazo se sigue
          // mientras va hacia dentro y, donde su guía dobla hacia arriba, este trazo sigue RECTO hasta quedar a un pelo de la columna.
          // Entre él, la diagonal de la compañera y la columna queda un blanco cerrado, rodeado de tinta.)
          let arm = null, n = 0; { const h0 = Math.atan2(As[4].y - As[0].y, As[4].x - As[0].x); while (n + 5 < As.length) { let dh = Math.atan2(As[n + 5].y - As[n + 1].y, As[n + 5].x - As[n + 1].x) - h0; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; if (abs(dh) > 25 * RAD || dP(As[n], R) <= D * 1.02) break; n++; } }
          if (n > 8) { if (dP(As[n], R) <= D * 1.02) arm = As.slice(0, n + 1); else { const e = As[n], a = As[n - 6], m = hypot(e.x - a.x, e.y - a.y) || 1e-9, ux = (e.x - a.x) / m, uy = (e.y - a.y) / m;
              for (let s = W / 8; s <= W * 3.5; s += W / 16) { const q = { x: e.x + ux * s, y: e.y + uy * s }; if (dP(q, R) <= D * 1.15) { arm = As.slice(0, n + 1).concat([q]); break; } } } }
          if (arm) { const X = arm[arm.length - 1]; let kb = -1, db = Infinity; for (let k = 0; k < Bs.length; k++) { const d = hypot(Bs[k].x - X.x, Bs[k].y - X.y); if (d < db) { db = d; kb = k; } }
            // (la esquina: se baja a la paralela de la columna por una cuerda que no entra en el pelo del codo del relevo)
            let baja = Bs.slice(kb).filter(q => q.y > X.y + W * 0.9); { let k = 0; const libre = q => { for (let s = 1; s < 8; s++) if (dP({ x: X.x + (q.x - X.x) * s / 8, y: X.y + (q.y - X.y) * s / 8 }, R) < D * 0.995) return false; return true; }; while (k < baja.length && k < 24 && !libre(baja[k])) k++; baja = k < baja.length && k < 24 ? baja.slice(k) : []; }
            if (db < W * 0.9 && baja.length > 8) { const S2 = sinCortos(simplificar(arm.map(q => ({ x: q.x, y: q.y }))).concat(simplificar(baja.map(q => ({ x: q.x, y: q.y }))))); const n0 = trazos.length; ponT(S2, 'segunda', W * 3);
              // solo vale entera: una pieza, con los dos cabos fuera del pliego
              if (trazos.length !== n0 + 1 || [trazos[n0].pts[0], trazos[n0].pts[trazos[n0].pts.length - 1]].some(q => dentroH(q.x, q.y, -W * 0.3))) trazos.length = n0; } } } }
      // LA OCUPACIÓN (vuelta 33): la tercera variable. El calco llena el 36 % del pliego;
      // si la obra se queda por debajo de su objetivo, se añaden SEGUIDORES PARCIALES:
      // acompañan a un trazo puesto una racha (medida: 5–9 W), a D, por el costado que
      // esté libre, y se sueltan con un quiebro hacia el borde. Nunca el trazo entero.
      const tintaT = () => trazos.reduce((a2, t) => a2 + muestrear(t.pts, W / 4).filter(q => q.x >= 0 && q.y >= 0 && q.x <= fw && q.y <= fh).length * (W / 4) * W, 0) / (fw * fh),   // solo lo que cae dentro del pliego
             llenoT = params.cobertura != null ? params.cobertura : rr(O.lleno);
      // EL TRAMO A UN PELO DE OTRO DEBE SER UNA PARTE ALTA DE CADA TRAZO (vuelta 45; el autor).
      // En el calco, el 96 %; aquí era el 53 %: los brazos salían solos al borde. Antes de
      // llenar al azar, se ACOMPAÑA LO QUE VA SOLO: se busca el tramo más largo de cualquier
      // trazo que no tiene a nadie a un pelo y se le pone al lado un acompañante de ese
      // tramo (o de sus dos tercios, si el tramo es casi el trazo entero: no gemelos). Hasta
      // que no queden tramos solos de más de 3 W o no quepa.
      const soloDe = t => { const ms = muestrear(t.pts, W / 4), ac = [0]; for (let i = 1; i < ms.length; i++) ac.push(ac[i - 1] + hypot(ms[i].x - ms[i - 1].x, ms[i].y - ms[i - 1].y));
        let best = null, a = -1; for (let i = 0; i <= ms.length; i++) { const q = ms[i], libre = i < ms.length && q.x > 0 && q.y > 0 && q.x < fw && q.y < fh && distA(q.x, q.y, t) >= 1.35 * D;
          if (libre) { if (a < 0) a = i; } else if (a >= 0) { const len = ac[i - 1] - ac[a]; if (!best || len > best.len) best = { s0: ac[a], s1: ac[i - 1], len, tot: ac[ac.length - 1] }; a = -1; } } return best; };
      const hechos = new Set();
      // (un acompañante no pasa de la mitad del trazo al que acompaña —si no, serían gemelos—,
      // así que un trazo largo y solo recibe dos, en tramos distintos)
      for (let intento = 0; intento < 18 && tintaT() < llenoT + 0.1; intento++) {
        // (las barras de canto no: en el calco van solas —19 y 39 % de contacto— y es lo suyo)
        let t = null, sl = null; for (const u of trazos) { if (hechos.has(u) || u.rel === 'barra') continue; const r = soloDe(u); if (r && r.len >= W * 3 && (!sl || r.len > sl.len)) { t = u; sl = r; } }   /* (un acompañante de menos de tres anchuras es un trozo suelto, no un trazo: no se pone) */
        if (!t) break; hechos.add(t);
        let s0 = sl.s0, s1 = sl.s1; if (sl.len > sl.tot * 0.55) { const k = min(sl.len, sl.tot * rng.range(0.42, 0.55)), o = rng.range(0, sl.len - k); s0 += o; s1 = s0 + k; }
        // (vuelta 63: el acompañante ENTRA POR EL BORDE con el tramo que va solo —como el relevo—: así un cabo sale del pliego y solo
        // el otro hay que rematarlo. Un acompañante con los dos cabos dentro casi nunca se podía rematar limpio.)
        if (TRAV) { const sp = subPoli(t.pts, sl.s0, sl.s1), pA = sp[0], pB = sp[sp.length - 1], bA = !dentroH(pA.x, pA.y, -W * 0.9), bB = !dentroH(pB.x, pB.y, -W * 0.9); if (!bA && !bB) continue;
          const k = min(sl.len, sl.tot * rng.range(0.42, 0.6)); if (bB) { s1 = sl.tot; s0 = max(0, sl.s1 - k); } else { s0 = 0; s1 = min(sl.tot, sl.s0 + k); } }
        for (const sd of rng.bool(0.5) ? [1, -1] : [-1, 1]) { const off = sinCortos(paralela(subPoli(t.pts, s0, s1), sd * D)); if (off.length < 2) continue;
          const pzs = recortar(off, W * 2.8).filter(pz => largoDe(pz) >= (s1 - s0) * 0.5); if (pzs.length !== 1 || esGemelo(pzs[0])) continue;
          const pzR = soltarCabos(pzs[0]); if (!pzR || esGemelo(pzR)) continue;   /* (vuelta 63: sus dos cabos se rematan —salen o chocan—; el que no puede, no se pone) */
          trazos.push({ pts: pzR, segs: segsDe(pzR), rel: 'seguidor' }); hechos.delete(t); break; }
      }
      // LA BIFURCACIÓN (vuelta 53; el autor: «no veo ningún trazo que bifurque en dos»). En la
      // travesía todo iba a un pelo y nada en la misma tinta. De un trazo principal sale una
      // RAMA: nace en su eje, casi en perpendicular (±20°), por el costado que esté libre, y
      // sigue recta hasta salir del pliego o hasta quedar a un pelo de otra tinta. Tres
      // anchuras como mínimo. Se pinta con su tronco, sin pelo entre los dos.
      // (vuelta 64: en la travesía, sin rama por defecto. El calco no tiene ninguna —0,00— y aquí salía pegada a otro trazo, dejando
      // un pico y un triángulo fino de blanco. Sigue disponible con `bifurca` para el laboratorio.)
      if (rng.bool(O.bifurca != null ? O.bifurca : 0)) { const cand = trazos.filter(t => t.rel === 'primero' || t.rel === 'relevo' || t.rel === 'compañera');
        for (let it = 0; it < 16 && cand.length; it++) { const t = cand[rng.int(0, cand.length - 1)], ac = arco(t.pts), tot = ac[ac.length - 1], sv = rng.range(0.15, 0.85) * tot, sp = subPoli(t.pts, sv, min(tot, sv + W * 0.5)); if (sp.length < 2) continue;
          const p0 = sp[0]; if (p0.x < W || p0.y < W || p0.x > fw - W || p0.y > fh - W) continue;
          const ang = Math.atan2(sp[1].y - p0.y, sp[1].x - p0.x) + (rng.bool(0.5) ? 1 : -1) * (90 + rng.range(-20, 20)) * RAD;
          // (vuelta 63: la rama paraba al quedar su EJE a D de otra tinta —media anchura de blanco delante: un cabo roto—. Ahora se remata: sale, o choca a escuadra y a un pelo)
          const rr2 = rematar(p0, Math.cos(ang), Math.sin(ang), t); if (!rr2) continue; const x = rr2.x, y = rr2.y, L = hypot(x - p0.x, y - p0.y), rx = (x - p0.x) / L, ry = (y - p0.y) / L;
          if (L < W * 3 || L > W * 6.5) continue;
          { let mal = false; for (let s = D * 1.05; s < L && !mal; s += W / 4) for (const sg of t.segs) if (pointSegDist(p0.x + rx * s, p0.y + ry * s, sg[0], sg[1], sg[2], sg[3]) < D * 0.985) { mal = true; break; } if (mal) continue; }   /* no vuelve sobre su propio tronco */
          const pl = [{ x: p0.x, y: p0.y }, { x, y }]; t.ramas = [pl]; t.rsegs = segsDe(pl); break; } }
    }
    // NADA CORRE SOLO (vuelta 44). Los cabos que se alejan de todo —un trazo que sigue por el
    // blanco sin nadie a un pelo— se recortan hasta dejar como mucho `maxLibre` anchuras
    // libres; un trazo que no toca a nadie, se quita. El marco no se toca.
    const podar = maxLibre => { for (let pasada = 0; pasada < 2; pasada++) for (let k = trazos.length - 1; k >= 0; k--) { const t = trazos[k]; if (t.rel === 'marco') continue;
        const ms = muestrear(t.pts, W / 4), ac = ms.map(q => distA(q.x, q.y, t) < 1.35 * D); let a = 0, b = ms.length - 1; while (a < ms.length && !ac[a]) a++; while (b >= 0 && !ac[b]) b--;
        if (a > b) { trazos.splice(k, 1); continue; }
        const ka = max(0, a - Math.round(maxLibre * 4)), kb = min(ms.length - 1, b + Math.round(maxLibre * 4)); if (ka === 0 && kb === ms.length - 1) continue;
        const pl = simplificar(ms.slice(ka, kb + 1).map(q => ({ x: q.x, y: q.y }))); if (pl.length < 2 || largoDe(pl) < W * 1.4) { trazos.splice(k, 1); continue; } t.pts = pl; t.segs = segsDe(pl); } };
    // (Vuelta 47: se probó desgemelar al final —recortar un tercio del trazo que tuviera un
    // gemelo— y, sumado a la poda, volvía a vaciar la zona llena. En una zona sin aire, quitar
    // o recortar por parecido deshace la masa. El calco tiene un par de gemelos con esta misma
    // medida (sus dos eles anidadas); aquí quedan 0,7 pares por obra y se aceptan.)
    if (O.marco) podar(2.5); else if (BL) podar(1.5);   // (bloque: una pieza no se va sola al blanco más de anchura y media)
    // EL CIERRE DE CABOS, compartido (vuelta 157: era de `gesto`; `bucle` lo necesita —sus cabos se paraban CERCA de otro trazo, a una
    // banda, ni libres ni muertos—). `alcance` en separaciones; `sesgo`: cortar sesgado el cabo que queda libre.
    const cierraCabos = (alcance, sesgo, prob = 1, respeta = []) => { const wDe = t => W * (t.wk || 1);
      // EL CABO LLEGA AL PELO (vuelta 145). Un cabo que va de frente contra otro trazo tiene que morir a g de su tinta, como
      // todo lo que se relaciona en la obra. El recorte común lo deja corto: avanza el cabo cortado como mucho muestra y media
      // (ese tope es para el vecino de costado), y de frente contra una barra se quedaba a 0,6 bandas —el haz «colgando»
      // por debajo del corchete que vio el autor—. Aquí cada cabo mira hacia delante hasta 1,5 D: si hay tinta delante, avanza
      // recto hasta quedar exactamente a g; si no hay nada, es un cabo libre y no se toca. Se mide con el cabo plano entero
      // (las dos esquinas), un poco estrechado para que el vecino de costado, que ya está a g, no cuente como delante.
      { const segSeg = (a, b, c, e) => { const o = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)); if (o(a, b, c) * o(a, b, e) < 0 && o(c, e, a) * o(c, e, b) < 0) return 0;
          return min(pointSegDist(a.x, a.y, c.x, c.y, e.x, e.y), pointSegDist(b.x, b.y, c.x, c.y, e.x, e.y), pointSegDist(c.x, c.y, a.x, a.y, b.x, b.y), pointSegDist(e.x, e.y, a.x, a.y, b.x, b.y)); };
        const hueco = (t, p, nx, ny) => { const h = wDe(t) / 2 - g * 0.3, A = { x: p.x - nx * h, y: p.y - ny * h }, B = { x: p.x + nx * h, y: p.y + ny * h }; let d = Infinity;
          for (const u of trazos) { if (u === t) continue; for (let k = 0; k + 1 < u.pts.length; k++) d = min(d, segSeg(A, B, u.pts[k], u.pts[k + 1]) - wDe(u) / 2); } return d; };
        for (const t of trazos) { if (t.fina) continue; for (const lado of [0, 1]) { if (t.nom === 'barraI' && lado === 0) continue;   /* (vuelta 175: el cabo libre de la barra que corona el haz va por encima de él, no de frente: retrocedía hasta dejar una astilla) */
            const P = t.pts, e = lado ? P[P.length - 1] : P[0], a = lado ? P[P.length - 2] : P[1];
            const um = hypot(e.x - a.x, e.y - a.y) || 1e-9, dx = (e.x - a.x) / um, dy = (e.y - a.y) / um, nx = -dy, ny = dx, en = s => ({ x: e.x + dx * s, y: e.y + dy * s });
            const h0 = hueco(t, e, nx, ny);
            if (h0 < g * 0.97) {   // DEMASIADO CERCA (vuelta 150): una barra puesta a mano por distancia horizontal contra una hebra ladeada
              // queda más cerca en perpendicular; el cierre solo avanzaba. Ahora retrocede hasta el pelo.
              let lo = -D, hi = 0; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (hueco(t, en(m), nx, ny) >= g) lo = m; else hi = m; }
              P[lado ? P.length - 1 : 0] = en(lo); continue; }
            if (h0 <= g * 1.02) continue;   // ya está a un pelo
            const lim = D * alcance; let hi = -1; for (let s = W / 16; s <= lim; s += W / 16) if (hueco(t, en(s), nx, ny) <= g) { hi = s; break; }
            if (hi < 0) {   // nada delante: cabo libre. EL CORTE VA SESGADO (vuelta 150): en el cartel los cabos libres no se cortan a
              // escuadra (ajustados contra él: −8° a +4°; a ojo, alguno más). Se le da a la boca una cara girada 2–10° respecto a la
              // perpendicular; el pintor ya sabe cortar por una cara (`caras`, lo que usa el cabo que muere contra un cuerpo).
              if (sesgo && e.x > W && e.y > W && e.x < fw - W && e.y < fh - W) { const al = rng.range(2, 10) * RAD * (rng.bool(0.5) ? 1 : -1); (t.carasL = t.carasL || [null, null])[lado] = { x: nx * Math.cos(al) - ny * Math.sin(al), y: nx * Math.sin(al) + ny * Math.cos(al) }; }
              continue; }
            if (prob < 1 && !rng.bool(prob)) continue;
            if (respeta.some(r => hypot(r.x - e.x, r.y - e.y) < W * 0.3)) continue;   // (el que se quedó corto a propósito)   // (alguno se queda corto a propósito: «puede que alguna se quede corta y la distancia sea mayor»)
            let lo = hi - W / 16; for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; if (hueco(t, en(m), nx, ny) > g) lo = m; else hi = m; }
            P[lado ? P.length - 1 : 0] = en(lo); }
          t.segs = segsDe(t.pts); } }
    };
    // (VUELTA 164 — el autor elige: «157 o 159». La 163 volvía a la 154 por medida —trazos largos—, pero a ojo del autor las mejores son
    //  las de crecer por paralelas. Se vuelve a la 160 = 159 con el acabado medido de cerca —mano 0,5, cabos a escuadra, codo biselado—.
    //  Lo que la medida sí deja: el trazo del original mide 25 bandas de mediana y aquí 14; ése es el hueco a cerrar sin perder el carácter.)
    if (O.bucle) { trazos.length = 0;
      // CRECER POR PARALELOS (vuelta 155). La referencia del nudo de lazos, separada en sus 8 trazos y medida (ejes_ref.py): trazos
      // largos (17–42 bandas) que quiebran cada ~2; cada uno corre en paralelo a 2–3 de los otros a TRAMOS (15–47 % de su largo), a
      // 1,15–1,4 bandas de eje a eje; ninguno solo. Es la regla del autor tal cual: «un trazo; algunos de sus puntos se paralelizan con
      // los de otro; luego se separan y siguen libres». Así se construye: un primer trazo que vaga; cada trazo nuevo toma un tramo de
      // uno ya puesto con un lado libre, corre a D por ese lado y por los dos cabos se separa decidido (25° o más) y sigue vagando;
      // donde encuentra otro, muere contra él a un pelo (`pon`). La de antes (celdas en una curva) iba junto el 35 % (referencia 62 %).
      const dPl = (q, pl) => { let d = Infinity; for (let i = 0; i + 1 < pl.length; i++) d = min(d, pointSegDist(q.x, q.y, pl[i].x, pl[i].y, pl[i + 1].x, pl[i + 1].y)); return d; };
      // los giros, medidos en los ejes de la referencia: <10° 10 %, 10–25° 24 %, 25–45° 41 %, 45–70° 21 %, 70–90° 4 %; y el 59 % de las
      // veces el giro va del MISMO lado que el anterior (rachas de 2,2, alguna de hasta 9): por eso se cierra en lazos y no zigzaguea
      // (vuelta 156: medidos de nuevo con simplificación ESTRUCTURAL —0,4 bandas—; a 0,15 el temblor de la mano contaba como vértice y
      //  salían tramos de 1,7 y giros suaves: el motor ondulaba. La referencia es un polígono: tramos de 3 bandas —2 a 7— y giros fuertes)
      const giroM = () => { const r = rng.range(0, 1); return (r < 0.14 ? rng.range(10, 25) : r < 0.53 ? rng.range(25, 45) : r < 0.82 ? rng.range(45, 70) : rng.range(70, 100)) * RAD; };
      const cx0 = fw / 2, cy0 = fh / 2, mg = min(fw, fh) * 0.08;
      // vagar: n tramos de 1,5–2,8 bandas desde p con rumbo a; gira con la mezcla, hacia el lado que lo devuelve al centro si se acerca al borde
      const libreQ = q => { for (const t of trazos) if (dPl(q, t.pts) < D * 1.1) return false; return true; };
      // (vuelta 165: el tramo entero, no solo su punta. Con tramos de hasta 6 bandas, la punta caía libre al otro lado de un trazo y el
      //  tramo lo cruzaba; `pon` partía entonces el trazo en trozos —medido: trazo mediano 13 bandas; el original, 25—. Ahora el tramo
      //  se para en el primer punto donde se arrima a otro, y ahí muere.)
      // (vuelta 172: un cabo que va a morir llega a un pelo, no se queda a un palmo. `tope` se para donde algo queda a menos de 1,1 D —a
      //  media banda del otro—; desde ahí se avanza en pasitos hasta que el corte queda a medio trazo más un pelo del eje ajeno)
      const aPelo = (q, ang, yo) => { let r = q; for (let i = 0; i < 24; i++) { const n = { x: r.x + Math.cos(ang) * W / 16, y: r.y + Math.sin(ang) * W / 16 }; let dm = Infinity; for (const t of trazos) if (t !== yo) dm = min(dm, dPl(n, t.pts)); if (dm < W / 2 + g * 1.15) break; r = n; } return r; };
      const tope = (a, q, salta) => { const L = hypot(q.x - a.x, q.y - a.y), n = max(1, Math.ceil(L / (W / 3)));
        for (let i = 1; i <= n; i++) { const u = i / n; if (u * L < salta) continue; const r = { x: a.x + (q.x - a.x) * u, y: a.y + (q.y - a.y) * u }; if (!libreQ(r)) return { q: r, choca: true }; } return { q, choca: false }; };
      // SE QUEDA CORTO (vuelta 158; el autor a las 13:40: «puede que alguna se quede corta y la distancia sea mayor»). Medido en el original
      // desde el corte del cabo: 56 % mueren contra otro, 25 % se quedan cerca, 19 % libres; aquí morían el 76 %. Al chocar, 4 de cada 10
      // veces el cabo se para ANTES, con 0,5–1,1 bandas de blanco, y se marca para que el cierre de cabos no lo termine.
      let cortoN = 0; const corta = out => { if (out.length < 2 || !rng.bool(0.4)) return; const a = out[out.length - 2], b = out[out.length - 1], quiere = W / 2 + W / 2 + W * rng.range(0.5, 1.1);
        const dOt = q => { let d = Infinity; for (const t of trazos) d = min(d, dPl(q, t.pts)); return d; };
        let lo = 0, hi = 1; if (dOt(a) < quiere) return; for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2, q = { x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m }; if (dOt(q) > quiere) lo = m; else hi = m; }
        out[out.length - 1] = { x: a.x + (b.x - a.x) * lo, y: a.y + (b.y - a.y) * lo, corto: true }; cortoN++; };
      // (vuelta 171, el autor: «la relación entre algunos extremos no me gusta». Los blancos eran los VÉRTICES de los otros trazos: un cabo
      //  iba a morir contra el cabo de otro o contra su esquina. En el original muere contra el COSTADO. Ahora los blancos son puntos del
      //  cuerpo: a 2 bandas o más de sus cabos y a 1 banda o más de sus esquinas.)
      const blancos = t => { const P = t.pts, ac = arco(P), tot = ac[ac.length - 1], out = []; for (let i = 0; i + 1 < P.length; i++) { const L = ac[i + 1] - ac[i]; for (let s0 = W; s0 <= L - W; s0 += W / 2) { const sp = ac[i] + s0; if (sp < W * 2 || sp > tot - W * 2) continue; const u = s0 / L; out.push({ x: P[i].x + (P[i + 1].x - P[i].x) * u, y: P[i].y + (P[i + 1].y - P[i].y) * u, tx: P[i + 1].x - P[i].x, ty: P[i + 1].y - P[i].y }); } } return out; };
      const vaga = (p, a, n, primero, viaja, lejosDe, busca) => { const out = [], cierra = rng.bool(0.85); let q = p, ang = a, sgP = rng.bool(0.5) ? 1 : -1, murio = false; for (let k = 0; k < n; k++) {
          if (k > 0 || primero) { let sg = rng.bool(viaja ? 0.45 : (cierra && lejosDe ? 0.7 : 0.53)) ? sgP : -sgP;
            // (la primera separación se aleja del anfitrión: al azar, la mitad de las veces torcía hacia él, lo tocaba y el trazo se quedaba en nada)
            if (k === 0 && primero && lejosDe) { const L1 = W * 1.5, t1 = { x: q.x + Math.cos(ang + 0.6) * L1, y: q.y + Math.sin(ang + 0.6) * L1 }, t2 = { x: q.x + Math.cos(ang - 0.6) * L1, y: q.y + Math.sin(ang - 0.6) * L1 }; sg = dPl(t1, lejosDe) > dPl(t2, lejosDe) ? 1 : -1; }
            // EL LAZO SE CIERRA (vuelta 156): tras separarse, la mayoría de las veces vuelve a girar hacia el otro lado —hacia el anfitrión—
            // y acaba muriendo contra él o contra otro: así se encierran las celdas de la referencia. Si no, se queda vagando lejos.
            if (k === 1 && lejosDe && cierra) sg = -sgP;
            // BUSCA DÓNDE MORIR (vuelta 157; medido contra el original con estructura.py: el 81 % de sus cabos muere contra otro trazo y
            // encierra 5 celdas; aquí morían el 25–49 % y no se cerraba ni una). A partir del segundo tramo, el cabo tuerce hacia el
            // punto más cercano de otro trazo —que no sea el tramo del que acaba de separarse— con un giro de la mezcla medida, hasta tocarlo.
            // (solo blancos a los que se llega DE FRENTE: delante —a menos de 75° del rumbo— y cruzando el trazo a 35° o más; si no, se acercaba
            //  de refilón y acababa de costado, aún en paralelo, cosa que en el original no pasa nunca)
            if (k >= 2 && busca) { let best = null, bd = Infinity; for (const t of trazos) for (const r of blancos(t)) { const dd = hypot(r.x - q.x, r.y - q.y); if (dd < W * 2 || dd > W * 14) continue; if (lejosDe && hypot(r.x - p.x, r.y - p.y) < W * 5 && dPl(r, lejosDe) < W * 0.5) continue;
                const at = Math.atan2(r.y - q.y, r.x - q.x), dA = abs(Math.atan2(Math.sin(at - ang), Math.cos(at - ang))); if (dA > 75 * RAD) continue;
                { const cosc = abs(r.tx * Math.cos(at) + r.ty * Math.sin(at)) / (hypot(r.tx, r.ty) || 1e-9); if (cosc > Math.cos(35 * RAD)) continue; }
                if (dd < bd) { bd = dd; best = r; } }
              if (best) { const at = Math.atan2(best.y - q.y, best.x - q.x), dA = Math.atan2(Math.sin(at - ang), Math.cos(at - ang)); ang += Math.sign(dA) * min(abs(dA), giroM()); sgP = Math.sign(dA) || sgP; const L = W * Math.exp(rng.range(Math.log(1.8), Math.log(6))); const qa = q; q = { x: q.x + Math.cos(ang) * L, y: q.y + Math.sin(ang) * L }; if (q.x < mg * 0.5 || q.x > fw - mg * 0.5 || q.y < mg * 0.5 || q.y > fh - mg * 0.5 || (nudo && enNudo(q) > 1.32)) break; { const tp = tope(qa, q, k === 0 ? W * 1.5 : 0); q = tp.choca ? aPelo(tp.q, ang, null) : tp.q; out.push(q); if (tp.choca || !libreQ(q)) { murio = true; break; } }   /* (vuelta 173: el que fue a buscar dónde morir, cierra: llega a un pelo y no se queda corto. Un corto aquí abría la celda —medido, 2 celdas de media; el original, 5—) */ continue; } } const fuera = q.x < mg * 1.5 || q.x > fw - mg * 1.5 || q.y < mg * 1.5 || q.y > fh - mg * 1.5 || (nudo && fueraNudo(q));   // (y el NUDO: una elipse tumbada, vuelta 159)
            if (fuera) { const hc = Math.atan2(cy0 - q.y, cx0 - q.x), dA = Math.atan2(Math.sin(hc - ang), Math.cos(hc - ang)); sg = dA > 0 ? 1 : -1; }
            ang += sg * (k === 0 && primero ? rng.range(25, 60) * RAD : giroM() * (viaja ? 0.7 : 1)); sgP = sg; }
          const L = W * Math.exp(rng.range(Math.log(1.8), Math.log(6))), qa = q; q = { x: q.x + Math.cos(ang) * L, y: q.y + Math.sin(ang) * L }; if (q.x < mg * 0.5 || q.x > fw - mg * 0.5 || q.y < mg * 0.5 || q.y > fh - mg * 0.5 || (nudo && enNudo(q) > 1.32)) break;
          { const tp = tope(qa, q, k === 0 ? W * 1.5 : 0); q = tp.q; out.push(q); if (tp.choca || !libreQ(q)) { murio = true; corta(out); break; } } }   // (encuentra otro: ahí acaba; `pon` lo deja muerto a un pelo en vez de partirlo en trozos)
        // EL ÚLTIMO TRAMO VA A MORIR (vuelta 170). Medido: el 45 % de los cabos se quedaba en el aire —se acababan los tramos sin encontrar a
        // nadie—; en el original, el 19 %. Si el que busca acaba libre, mira delante —a menos de 70° de su rumbo y de 10 bandas— el trazo más
        // cercano al que llegue de frente (cruzándolo a 35° o más), y va recto hasta él.
        if (busca && !murio && out.length >= 2) { let best = null, bd = Infinity; const q0 = out[out.length - 1], a0 = Math.atan2(q0.y - out[out.length - 2].y, q0.x - out[out.length - 2].x);
          for (const t of trazos) for (const r of blancos(t)) { const dd = hypot(r.x - q0.x, r.y - q0.y); if (dd < W * 1.5 || dd > W * 14) continue; const at = Math.atan2(r.y - q0.y, r.x - q0.x); if (abs(Math.atan2(Math.sin(at - a0), Math.cos(at - a0))) > 80 * RAD) continue;
            { const cosc = abs(r.tx * Math.cos(at) + r.ty * Math.sin(at)) / (hypot(r.tx, r.ty) || 1e-9); if (cosc > Math.cos(35 * RAD)) continue; }
            if (dd < bd) { bd = dd; best = r; } }
          if (best) { const qf = { x: q0.x + (best.x - q0.x) * (1 + W / bd), y: q0.y + (best.y - q0.y) * (1 + W / bd) }, tp = tope(q0, qf, 0); if (tp.choca) out.push(aPelo(tp.q, Math.atan2(qf.y - q0.y, qf.x - q0.x), null)); } }
        return out; };
      // EL NUDO TUMBADO (vuelta 159). Medido en el original (composicion.py): el conjunto es un nudo alargado 2,1 veces a 32° —más
      // tumbado que de pie— que cruza el 93 % del ancho y el 74 % del alto; la otra estampa de la familia, tumbada en horizontal (1,6).
      // Aquí salía en cualquier dirección, a menudo de pie, y llenando la mitad del ancho. El crecimiento vive ahora en una ELIPSE tumbada
      // (0–35° o su espejo), alargada 1,6–2,3, que cruza casi todo el ancho; el primer trazo arranca en un extremo y viaja por su eje.
      // (vuelta 166: el tamaño del nudo, en BANDAS. El original mide 39 × 31 bandas: a 32° y 2,1 de alargue, una elipse de semiejes 23 y 11.
      //  Aquí salía de 18,5 × 9 —un 30 % menos de sitio— y el crecimiento se paraba por falta de hueco. Si no cabe en el pliego, se encoge.)
      let thN = rng.range(18, 42) * RAD * (rng.bool(0.5) ? 1 : -1),   /* (vuelta 167: «diagonal que cae: bien». El original va a 32°; antes 0–35°, a menudo tumbado del todo) */ aN = W * rng.range(21, 24), bN = aN / rng.range(1.8, 2.3);
      { const ex = Math.sqrt((aN * Math.cos(thN)) ** 2 + (bN * Math.sin(thN)) ** 2), ey = Math.sqrt((aN * Math.sin(thN)) ** 2 + (bN * Math.cos(thN)) ** 2), f = min(1, fw * 0.47 / ex, fh * 0.44 / ey); aN *= f; bN *= f; }
      let nudo = { x: fw / 2, y: fh / 2, a: aN, b: bN, th: thN };
      const enNudo = q => { const dx = q.x - nudo.x, dy = q.y - nudo.y, u = (dx * Math.cos(nudo.th) + dy * Math.sin(nudo.th)) / nudo.a, v = (-dx * Math.sin(nudo.th) + dy * Math.cos(nudo.th)) / nudo.b; return u * u + v * v; };
      const fueraNudo = q => enNudo(q) > 1;
      const puestos = [];
      const cortos = []; const pone = pl => { for (const q of [pl[0], pl[pl.length - 1]]) if (q.corto) cortos.push(q); const antes = trazos.length; pon(pl, 'hebra', W * 3); for (let k = antes; k < trazos.length; k++) puestos.push(trazos[k]); return trazos.length > antes; };
      // 1. el primero
      // (el primero es el más largo —42 bandas en la referencia— y cruza el pliego antes de enroscarse: gira menos y alterna más)
      { const lado0 = rng.bool(0.5) ? 1 : -1, p0 = { x: nudo.x - lado0 * Math.cos(thN) * aN * 0.88 + Math.sin(thN) * bN * rng.range(-0.3, 0.3), y: nudo.y - lado0 * Math.sin(thN) * aN * 0.88 - Math.cos(thN) * bN * rng.range(-0.3, 0.3) };
        const c0 = [p0].concat(vaga(p0, thN + (lado0 < 0 ? Math.PI : 0) + rng.range(-0.25, 0.25), rng.int(12, 18), false, true)); if (c0.length > 4) pone(c0);
      }
      // 2. los que crecen de otro
      // (crece hasta el LARGO TOTAL del original —229 bandas medidas, con su esqueleto—, no hasta un número de trazos: contando trazos
      //  se quedaba en 118 y salía ralo)
      const largoObj = W * rng.range(200, 240), largoTot = () => trazos.reduce((a, t) => { let L = 0; for (let i = 1; i < t.pts.length; i++) L += hypot(t.pts[i].x - t.pts[i - 1].x, t.pts[i].y - t.pts[i - 1].y); return a + L; }, 0);
      // (vuelta 169: crecer, limpiar y, si la limpieza dejó el nudo corto —menos del 90 % del largo buscado—, volver a crecer sobre lo que
      //  queda; hasta 3 pasadas. Las reglas del autor quitan trazos —sin pareja, sueltos, otro grupo— y el nudo se quedaba en 136 bandas.)
      for (let pasada = 0; pasada < 3 && (pasada === 0 || largoTot() < largoObj * 0.9); pasada++) { if (pasada) { for (let k = puestos.length - 1; k >= 0; k--) if (!trazos.includes(puestos[k])) puestos.splice(k, 1); }
      for (let k = 1, guard = 0; largoTot() < largoObj && guard < 500; guard++) {
        if (!puestos.length) break;
        // (vuelta 166: solo anfitriones con sitio —5 vértices o más—; elegir un trozo corto gastaba la mitad de los intentos en nada)
        const aptos = puestos.filter(t => t.pts.length >= 5); if (!aptos.length) break;
        const host = aptos[aptos.length - 1 - (rng.bool(0.6) ? 0 : rng.int(0, aptos.length - 1))], hp = host.pts;
        const nv = hp.length; if (nv < 5) continue; const lt = max(2, Math.round(nv * rng.range(0.25, 0.5))), i0 = rng.int(1, max(1, nv - lt - 2)), tramo = hp.slice(i0, i0 + lt + 1); if (tramo.length < 2 || i0 + lt > nv - 2) continue;   // (el tramo no llega a los cabos del anfitrión: si no, era el anfitrión el que acababa de costado)
        let par = null; for (const sg of rng.bool(0.5) ? [1, -1] : [-1, 1]) { const pr0 = paralela(tramo, sg * D); if (!pr0 || pr0.length < 2) continue;
          // (vuelta 166: de la paralela, el tramo seguido más largo que cabe. Antes, si un solo punto chocaba con un tercero se perdía entera:
          //  dos de cada tres intentos, y el nudo se paraba en 130 bandas de las 229 del original. Es la regla del autor: unos puntos se
          //  paralelizan y otros no)
          const lejos = q => { for (const t of trazos) if (t !== host && dPl(q, t.pts) < D * 0.98) return false; return true; };
          const okV = pr0.map(lejos), okS = pr0.slice(0, -1).map((q, i) => lejos({ x: (q.x + pr0[i + 1].x) / 2, y: (q.y + pr0[i + 1].y) / 2 }));
          let bi = -1, bj = -1, bl = 0; for (let i = 0; i < pr0.length; i++) { if (!okV[i]) continue; let j = i, L = 0; while (j + 1 < pr0.length && okS[j] && okV[j + 1]) { L += hypot(pr0[j + 1].x - pr0[j].x, pr0[j + 1].y - pr0[j].y); j++; } if (j > i && L > bl) { bl = L; bi = i; bj = j; } }
          if (bi < 0 || bl < W * 2.5) continue;
          const pr = pr0.slice(bi, bj + 1);
          // (como mucho TRES juntos, como en la referencia: fuera del anfitrión y de su madre, nadie a menos de dos separaciones)
          // (regla que no depende del parentesco: con la madre, una cadena de paralelas de paralelas no paraba —salió un haz de cinco—.
          //  Ahora: nadie a menos de D salvo el anfitrión, y a menos de tres separaciones como mucho UN trazo más —el del otro lado del
          //  anfitrión—: tres juntos sí, cuatro no)
          // (vuelta 159: «cerca» solo cuenta lo que va AL LADO —la mitad o más del tramo a menos de tres separaciones—, no lo que cruza: en un nudo
          //  prieto siempre cruza algo, y la regla rechazaba 37 000 intentos y la obra se quedaba en la mitad del largo del original)
          let libre = true, cerca = 0; for (const t of trazos) { if (t === host) continue; let dm = Infinity, junto = 0; for (const q of pr) { const dq = dPl(q, t.pts); dm = min(dm, dq); if (dq < D * 3.1) junto++; } if (dm < D * 0.98) { libre = false; break; } if (junto >= pr.length * 0.5) cerca++; }
          if (cerca > 1) libre = false;
          if (libre && pr.every(q => q.x > mg && q.x < fw - mg && q.y > mg && q.y < fh - mg)) { par = pr; break; } }
        if (!par) continue;
        const a1 = Math.atan2(par[par.length - 1].y - par[par.length - 2].y, par[par.length - 1].x - par[par.length - 2].x), a0 = Math.atan2(par[0].y - par[1].y, par[0].x - par[1].x);
        const cola = vaga(par[par.length - 1], a1, rng.int(3, 8), true, false, hp, rng.bool(0.9)), cabeza = vaga(par[0], a0, rng.int(2, 6), true, false, hp, rng.bool(0.85));   // (vuelta 167: el autor, «ramas tipo araña: mal; lazos que se cierran: bien». El cabo que sale casi siempre vuelve a buscar dónde morir: 8 y 7 de cada 10, antes 5,5 y 4,5)   // (menos tramos: ahora son el doble de largos)
        // (en el original NINGÚN cabo acaba aún en paralelo —0 de 16—: todo tramo paralelo se separa antes de acabar. Aquí acababan así una
        //  cuarta parte, cuando la separación chocaba al primer paso y el trazo se quedaba en su paralela pelada. Si no se separa por los
        //  dos cabos, no nace)
        if (!cola.length || !cabeza.length || dPl(cola[0], hp) < D * 1.4 || dPl(cabeza[0], hp) < D * 1.4) continue;
        const pl = cabeza.reverse().concat(par, cola); if (pl.length < 4 || sePisa(pl)) continue;
        if (largoDe(pl) < W * 12) continue;   // (vuelta 165: largo, como los del original —17 a 42 bandas—: un trazo de menos de 12 no nace)
        const n0 = trazos.length; if (pone(pl)) { for (let j = n0; j < trazos.length; j++) trazos[j].madre = host; k++; } }
      // el conjunto, al centro del pliego (se traslada entero: ninguna distancia cambia). Arrancaba arriba a la izquierda y ahí se quedaba.
      if (trazos.length) { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const t of trazos) for (const q of t.pts) { x0 = min(x0, q.x); x1 = max(x1, q.x); y0 = min(y0, q.y); y1 = max(y1, q.y); }
        const dx = fw / 2 - (x0 + x1) / 2, dy = fh / 2 - (y0 + y1) / 2; for (const t of trazos) { t.pts = t.pts.map(q => ({ x: q.x + dx, y: q.y + dy })); t.segs = segsDe(t.pts); }
        for (const q of cortos) { q.x += dx; q.y += dy; } }   // (los cabos cortos se mueven con el conjunto, o el cierre no los reconoce)
      // 6b. LOS CABOS SUELTOS SE ALARGAN HASTA MORIR (vuelta 157). Medido contra el original: el 81 % de sus cabos muere contra otro trazo
      //     y por eso encierra celdas. Cada cabo que acaba en el aire avanza recto hasta 8 bandas; si por el camino encuentra un trazo de
      //     frente, muere contra él a un pelo (de eje a eje: la media banda del otro más g más nada, cabo plano); si no encuentra nada, o
      //     rozaría de costado a un tercero, se queda como estaba.
      for (const t of trazos) for (const lado of [0, 1]) { const P = t.pts; if (P.length < 2) continue; const e = lado ? P[P.length - 1] : P[0], a0 = lado ? P[P.length - 2] : P[1];
        const lx = e.x - a0.x, ly = e.y - a0.y, ll = hypot(lx, ly) || 1e-9, ux = lx / ll, uy = ly / ll;
        const otro = q => { let d = Infinity; for (const u of trazos) if (u !== t) d = min(d, dPl(q, u.pts)); return d; };
        if (otro(e) < D * 1.05) continue;   // ya muere contra algo
        let fin = null; for (let sd = W / 4; sd <= W * 8; sd += W / 4) { const q = { x: e.x + ux * sd, y: e.y + uy * sd }; if (q.x < mg * 0.5 || q.x > fw - mg * 0.5 || q.y < mg * 0.5 || q.y > fh - mg * 0.5 || (nudo && enNudo(q) > 1.32)) break;
          const dq = otro(q); if (dq <= W / 2 + g) { fin = { x: e.x + ux * (sd - W / 4), y: e.y + uy * (sd - W / 4) }; break; } }
        if (!fin || !rng.bool(0.55) || cortos.some(r => hypot(r.x - e.x, r.y - e.y) < W * 0.3)) continue;
        // de costado no puede rozar a un tercero: a lo largo del alargue, el blanco con cualquier otro no baja de g salvo en la punta
        let ok = true; const L2 = hypot(fin.x - e.x, fin.y - e.y); for (let sd = 0; sd < L2 - W * 0.75; sd += W / 4) { const q = { x: e.x + ux * sd, y: e.y + uy * sd }; if (otro(q) < D * 0.98) { ok = false; break; } }
        if (!ok) continue; P[lado ? P.length - 1 : 0] = fin; t.segs = segsDe(P); }
      // (el original, medido desde el corte del cabo: 56 % mueren contra otro, 25 % se quedan cerca a propósito, 19 % libres)
      cierraCabos(2.5, false, 0.55, cortos);   // (cabos a escuadra: de cerca, los del original son cortes limpios)
      // CABO CONTRA CABO (vuelta 171; el autor: «la relación entre algunos extremos no me gusta»). Visto de cerca: dos cabos frente a frente
      // con un hueco entre medias se leen como una línea rota, y un cabo pegado al cabo de otro, como un error. En el original no pasa:
      // un cabo muere contra un costado o queda libre. Si dos cabos quedan a menos de 2,5 bandas y siguen casi la misma línea (menos de
      // 50° entre rumbos) y el hueco está vacío, se unen en un solo trazo; si no, el más corto de los dos retrocede hasta 2,5 bandas.
      for (let pas = 0; pas < 3; pas++) { let cambio = false;
        const cabos = []; trazos.forEach((t, it) => { const P = t.pts; if (P.length < 2) return; cabos.push({ it, fin: false, p: P[0], d: Math.atan2(P[0].y - P[1].y, P[0].x - P[1].x) }, { it, fin: true, p: P[P.length - 1], d: Math.atan2(P[P.length - 1].y - P[P.length - 2].y, P[P.length - 1].x - P[P.length - 2].x) }); });
        busca: for (let i = 0; i < cabos.length; i++) for (let j = i + 1; j < cabos.length; j++) { const A = cabos[i], B = cabos[j]; if (A.it === B.it) continue; const dd = hypot(A.p.x - B.p.x, A.p.y - B.p.y); if (dd >= W * 2.5) continue;
          const tA = trazos[A.it], tB = trazos[B.it], rumbo = Math.atan2(B.p.y - A.p.y, B.p.x - A.p.x), dAB = abs(Math.atan2(Math.sin(A.d - rumbo), Math.cos(A.d - rumbo))), dBA = abs(Math.atan2(Math.sin(B.d - rumbo - Math.PI), Math.cos(B.d - rumbo - Math.PI)));
          let libre = dAB < 50 * RAD && dBA < 50 * RAD; if (libre) for (const q of muestrear([A.p, B.p], W / 4)) for (const t of trazos) if (t !== tA && t !== tB && dPl(q, t.pts) < D * 0.99) { libre = false; break; }
          if (libre) { const PA = A.fin ? tA.pts : tA.pts.slice().reverse(), PB = B.fin ? tB.pts.slice().reverse() : tB.pts, pl = PA.concat(PB); if (!sePisa(pl)) { tA.pts = pl; tA.segs = segsDe(pl); trazos.splice(B.it, 1); cambio = true; break busca; } }
          // (retrocede el cabo que NO muere contra un costado; si los dos mueren contra algo, se quedan: retirar uno de ellos lo dejaba en el
          //  aire —medido, los cabos libres subían del 36 al 51 %—)
          const muere = E => trazos.some(t => t !== trazos[E.it] && dPl(E.p, t.pts) < D * 0.8), mA = muere(A), mB = muere(B); if (mA && mB) continue;
          const C = mA ? B : mB ? A : (largoDe(tA.pts) < largoDe(tB.pts) ? A : B), tC = trazos[C.it], P = C.fin ? tC.pts.slice().reverse() : tC.pts.slice(), Lc = largoDe(P), quita = W * 2.5 - dd + W * 0.3;
          if (Lc - quita > W * 5) { const nv = subPoli(P, quita, Lc); tC.pts = C.fin ? nv.reverse() : nv; tC.segs = segsDe(tC.pts); cambio = true; break busca; } }
        if (!cambio) break; }
      // (y todo cabo que haya quedado en el aire —por la vuelta anterior o porque se le acabaron los tramos— prueba un último tramo recto
      //  hasta el costado de otro: delante, a menos de 60° y de 8 bandas, cruzándolo a 35° o más. Así los cabos libres bajan sin juntarse
      //  dos cabos)
      for (const t of trazos) for (const fin of [false, true]) { const P = t.pts; if (P.length < 2) continue; const e = fin ? P[P.length - 1] : P[0], e2 = fin ? P[P.length - 2] : P[1];
        if (trazos.some(o => o !== t && dPl(e, o.pts) < D * 1.6)) continue; const a0 = Math.atan2(e.y - e2.y, e.x - e2.x); let best = null, bd = Infinity;
        for (const o of trazos) { if (o === t) continue; for (const r of blancos(o)) { const dd = hypot(r.x - e.x, r.y - e.y); if (dd < W * 1.2 || dd > W * 12) continue; const at = Math.atan2(r.y - e.y, r.x - e.x); if (abs(Math.atan2(Math.sin(at - a0), Math.cos(at - a0))) > 80 * RAD) continue;
          if (abs(r.tx * Math.cos(at) + r.ty * Math.sin(at)) / (hypot(r.tx, r.ty) || 1e-9) > Math.cos(35 * RAD)) continue; if (dd < bd) { bd = dd; best = r; } } }
        if (!best) continue; const qf = { x: e.x + (best.x - e.x) * (1 + W / bd), y: e.y + (best.y - e.y) * (1 + W / bd) }, tp = tope(e, qf, 0); if (!tp.choca) continue;
        const qq = aPelo(tp.q, Math.atan2(qf.y - e.y, qf.x - e.x), t), pl = fin ? P.concat([qq]) : [qq].concat(P); if (!sePisa(pl)) { t.pts = pl; t.segs = segsDe(pl); } }
      // (sin garfios: un último tramo de menos de 1,5 bandas que tuerce más de 30° se lee como un gancho en la punta —de cerca, ninguno de
      //  los cabos del original lo tiene—. Se quita ese tramo; si el cabo deja de tocar, queda libre, que es mejor que un gancho)
      for (const t of trazos) for (let rep = 0; rep < 2; rep++) for (const fin of [false, true]) { const P = t.pts; if (P.length < 3) continue; const a = fin ? P[P.length - 1] : P[0], b = fin ? P[P.length - 2] : P[1], c = fin ? P[P.length - 3] : P[2];
        const L = hypot(a.x - b.x, a.y - b.y), g1 = Math.atan2(b.y - c.y, b.x - c.x), g2 = Math.atan2(a.y - b.y, a.x - b.x), tw = abs(Math.atan2(Math.sin(g2 - g1), Math.cos(g2 - g1)));
        if (L < W * 1.5 && tw > 30 * RAD) { t.pts = fin ? P.slice(0, -1) : P.slice(1); t.segs = segsDe(t.pts); } }
      // 7. la prueba: `pon` no compara entre sí los trozos que salen de UNA misma polilínea. Aquí ningún par de trazos queda a
      //    menos de D (salvo cabo contra costado, que `recortar` deja a un pelo) y ningún trazo se pisa a sí mismo; el que falla, se quita.
      for (let k = trazos.length - 1; k >= 0; k--) { const t = trazos[k]; if (t.pts.length > 2 && sePisa(t.pts)) { trazos.splice(k, 1); continue; }
        const ms = muestrear(t.pts, W / 4), nE = 5; let mal = false; for (let j = 0; j < k && !mal; j++) for (let n = 0; n < ms.length; n++) { const q = ms[n], cabo = n < nE || n >= ms.length - nE; let d = Infinity; for (const sg of trazos[j].segs) d = min(d, pointSegDist(q.x, q.y, sg[0], sg[1], sg[2], sg[3])); if (d < (cabo ? W / 2 + g : D) * 0.97) { mal = true; break; } }
        if (mal) trazos.splice(k, 1); }
      for (let k = trazos.length - 1; k >= 0; k--) if (largoDe(trazos[k].pts) < W * 5) trazos.splice(k, 1);
      // (vuelta 167: «piezas sueltas: mal». Un trazo que no se arrima a ningún otro —ningún punto suyo a menos de 1,5 D de otro— se quita;
      //  en el original todos se relacionan. Se repite porque quitar uno puede dejar suelto a otro.)
      // (vuelta 168, el autor: «todos los trazos tendrán al menos más de un punto paralelizado con algún otro». No basta tocar de cabo —una
      //  T— ni pasar cerca: cada trazo necesita un tramo seguido de 2 bandas o más, fuera de sus cabos, a la distancia común de otro (a D,
      //  con un 8 % de holgura). El que no lo tiene se quita, y se repite, porque quitar uno puede dejar sin pareja a otro.)
      const tienePareja = t => { const ms = muestrear(t.pts, W / 4), nE = 5; let racha = 0;
        for (let n = nE; n < ms.length - nE; n++) { let pega = false; for (const o of trazos) { if (o === t) continue; const d = dPl(ms[n], o.pts); if (d > D * 0.92 && d < D * 1.08) { pega = true; break; } } racha = pega ? racha + 1 : 0; if (racha >= 12) return true; } return false; };   // (vuelta 169: 3 bandas seguidas; con 2 aún se veían trazos que parecían no ir con nadie)
      for (let r = 0; r < 4; r++) { let quita = false; for (let k = trazos.length - 1; k >= 0; k--) if (trazos.length > 2 && !tienePareja(trazos[k])) { trazos.splice(k, 1); quita = true; } if (!quita) break; }
      // (vuelta 169: UN SOLO NUDO. El original es un conjunto: todo trazo toca a otro y todos forman una pieza. Aquí, a veces, dos grupos
      //  sin contacto. Se agrupan los trazos que se tocan —algún punto a menos de 1,15 D— y se queda el grupo más largo.)
      { const n = trazos.length, gr = trazos.map((t, i) => i), raiz = i => gr[i] === i ? i : (gr[i] = raiz(gr[i]));
        const toca = (a, b) => { for (const q of muestrear(a.pts, W / 2)) if (dPl(q, b.pts) < D * 1.15) return true; return false; };
        for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (raiz(a) !== raiz(b) && toca(trazos[a], trazos[b])) gr[raiz(a)] = raiz(b);
        const L2 = {}; trazos.forEach((t, i) => { const r = raiz(i); L2[r] = (L2[r] || 0) + largoDe(t.pts); }); let mejor = -1, mL = -1; for (const r in L2) if (L2[r] > mL) { mL = L2[r]; mejor = +r; }
        for (let k = n - 1; k >= 0; k--) if (raiz(k) !== mejor) trazos.splice(k, 1); }
      } }   // (vuelta 165: sin migas; el original no tiene un trazo de menos de 17 bandas)
    if (O.cadena) { trazos.length = 0;
      // LA CADENA (vuelta 177): el nudo de lazos por su gramática. `bucle` crece por paralelas al azar y, de 400 seeds, la que más se
      // acerca al original se queda en 56 sobre 100. Leído trazo a trazo, el original son 8 trazos largos (20–50 bandas) y tres celdas en
      // cascada, y CADA CELDA SE APOYA EN UNA PARED DE LA ANTERIOR:
      //   1. el CENTRO da la vuelta casi entera a la celda grande: techo, codo, bajada con un escalón, suelo, y sube a morir bajo la COLA;
      //   2. DENTRO: su paralela a D por dentro, techo y escalón; por el otro lado sigue recta y ondula, hasta la COLA;
      //   3. el FORRO: a D bajo DENTRO; un gancho corto a un lado, y al otro se suelta y cae en oblicuo, libre, partiendo la celda;
      //   4. la COLA entra por el borde, hace codo y vuelve a entrar, corta; 5. el ARCO va a D por fuera de ese codo, salta por encima y
      //      cae a morir contra DENTRO: es la segunda celda, la de arriba;
      //   6. FUERA: a D del CENTRO por fuera, de abajo a arriba; arriba dobla y cae libre; abajo hace codo y muere contra la VUELTA;
      //   7. la VUELTA: a D del doblez de FUERA; en su esquina regresa, baja, y sale en una cola libre: es la tercera celda;
      //   8. la CAÍDA: a D de esa esquina, y de ahí baja hasta el borde.
      const dO = new E.Rng((Math.floor((params._papelV != null ? params._papelV : rng.range(0, 1)) * 4294967295) ^ 0x8F3) >>> 0);
      const orig = !!params.original, op = q => dO.bool(q) || orig, d = D / W, h = 0.5 + g / W * 1.12;
      const con = { forro: op(0.82), arco: op(0.82), vuelta: op(0.9), caida: op(0.8) };
      const espX = !orig && dO.bool(0.5), espY = !orig && dO.bool(0.4), giraC = !orig && dO.bool(0.3), aC = orig ? 1 : dO.range(0.62, 1.12), bC = orig ? 1 : dO.range(0.68, 1.25), cC = orig ? 1 : dO.range(0.75, 1.5), incl = orig ? 0 : dO.range(-16, 16) * RAD;   // (la celda grande, más o menos ancha y alta; las otras, más o menos grandes)
      const V = (x, y) => ({ x, y }), dPl = (q, pl) => { let m = Infinity; for (let i = 0; i + 1 < pl.length; i++) m = min(m, pointSegDist(q.x, q.y, pl[i].x, pl[i].y, pl[i + 1].x, pl[i + 1].y)); return m; };
      const lado = (pl, vale) => { for (const s1 of [1, -1]) { const q = paralela(pl, s1 * d); if (q && q.length >= 2 && vale(q)) return q; } return null; };
      const entre = (A, B, t) => V(A.x + (B.x - A.x) * t, A.y + (B.y - A.y) * t);
      let hecho = null, hY = '';
      for (let intento = 0; intento < 300 && !hecho; intento++) { const z = {}, r = (lo, hi) => rng.range(lo, hi); let mal = false;
        if (intento === 140) con.forro = con.forro && orig; if (intento === 200) con.arco = con.arco && orig; if (intento === 240) con.caida = con.caida && orig;
        // 1. el centro (el origen es su codo de arriba)
        const K = V(0, 0), P1 = V(-r(3, 4.2), -r(0.5, 1.2)), P0 = V(P1.x - r(1.8, 2.8), P1.y + r(0.1, 0.5)), S1 = V(-r(0.2, 0.9), r(3.1, 4.3)), S2 = V(S1.x - r(1.8, 3), S1.y + r(0.9, 1.7)), Q = V(S2.x - r(1.4, 2.8), S2.y + r(7.4, 9.6) * bC), Q2 = V(Q.x - r(0.9, 1.5), Q.y + r(-0.1, 0.2));
        const L1 = V(Q2.x - r(11.2, 13.8) * aC, Q2.y - r(3.2, 5) * bC), Rm = entre(Q2, L1, r(0.6, 0.78)); Rm.y += r(0.3, 0.8); const L2 = V(L1.x - r(1, 1.9), L1.y - r(3, 4.1) * bC);
        // 2. dentro, y su prolongación; 4. la cola, que lo cierra
        const xO = L2.x + r(1.8, 3), yO = r(-0.2, 1), din = lado([P0, P1, K, S1, S2, entre(S2, Q, r(0.2, 0.42))], q => q[0].y > P0.y); if (!din) continue;
        const o2 = V(din[0].x - r(1.4, 2.8) * aC, din[0].y + r(0.1, 0.9)), o3 = V(o2.x - r(3.2, 4.6) * aC, o2.y - r(1.1, 2)); if (o3.x < xO + 2.5) continue;
        const cola = [V(-60, yO + r(2, 3.2)), V(xO - r(5.8, 7.6), yO + r(2.2, 3)), V(xO - r(4.4, 5.4), yO + r(1.2, 1.9)), V(xO, yO)], k1 = V(xO - r(0.3, 0.8), yO - r(1.9, 2.6)), k2 = V(k1.x + r(0.3, 0.6), k1.y - r(0.4, 0.7)), k3 = V(k2.x + r(3.4, 5.4), k2.y - r(0.3, 0.8)); z.cola = cola.concat([k1, k2, k3]);
        z.dentro = [V(xO + h + r(0.02, 0.15), yO - r(0.1, 0.3)), o3, o2].concat(din);
        { const xe = L2.x - r(0.5, 1.1), a0 = cola[2], a1 = cola[3], ye = a0.y + (a1.y - a0.y) * clamp((xe - a0.x) / (a1.x - a0.x), 0, 1); z.centro = [P0, P1, K, S1, S2, Q, Q2, Rm, L1, L2, V(xe, ye + h + r(0.02, 0.12))]; if (L2.y < ye + 2) continue; }
        // 3. el forro
        if (con.forro) { const f = lado(z.dentro.slice(0, 3), q => q[1].y > o3.y), l = lado([L1, L2, z.centro[z.centro.length - 1]], q => q[1].x > L2.x); if (!f || !l) continue; const gx = l[2].x, yCo = x => cola[2].y + (cola[3].y - cola[2].y) * clamp((x - cola[2].x) / (cola[3].x - cola[2].x), 0, 1), gy = max(yCo(gx) + d * 1.08, f[0].y + (f[1].y - f[0].y) * clamp((gx - f[0].x) / (f[1].x - f[0].x), -0.6, 0.6)), fx = xO + 0.15, fy = max(yO + d * 1.06, f[0].y + (f[1].y - f[0].y) * clamp((fx - f[0].x) / (f[1].x - f[0].x), -0.6, 0.6));   /* (por debajo de la cola y de dentro, a D de las dos) */
          const cr = entre(f[1], f[2], r(0.18, 0.34)), bajo = min(L1.y, Rm.y), Lc = (bajo - cr.y) * r(0.62, 0.86); z.forro = [entre(V(gx, gy), V(l[1].x, l[1].y), r(0.45, 0.75)), V(gx, gy)].concat(fx > gx + 0.8 && fx < f[1].x - 1.5 ? [V(fx, fy)] : [], [f[1], cr, V(cr.x - Lc * r(0.28, 0.5), cr.y + Lc)]); }
        // 5. el arco
        if (con.arco) { const a = lado([cola[2], V(xO, yO), k1, k2, k3].slice(2), q => q[0].x < k1.x); if (!a) continue; const xd = P0.x - h - r(0.05, 0.2), ax = a[0].x, A = V(ax - r(3.6, 5), a[0].y + r(0.9, 1.7)), B = V(A.x - r(0.1, 0.5), A.y + r(0.4, 0.7)), xc0 = B.x + r(0.3, 0.8), yc = cola[2].y + (cola[3].y - cola[2].y) * clamp((xc0 - cola[2].x) / (cola[3].x - cola[2].x), 0, 1) - h;
          if (yc - B.y < 1.2 || xc0 < cola[1].x) continue; const cu = V((a[2].x + xd) / 2 + r(0, 1.2), min(a[2].y, P1.y) - r(0.9, 1.9)), hb = V(xd - r(0.9, 1.4), cu.y + r(0.7, 1.4)), yd = (() => { const u = z.dentro; for (let i = 0; i + 1 < u.length; i++) if ((u[i].x - xd) * (u[i + 1].x - xd) <= 0) return u[i].y + (u[i + 1].y - u[i].y) * (xd - u[i].x) / (u[i + 1].x - u[i].x); return 1; })();
          if (cu.x < a[2].x + 0.8 || hb.x < cu.x + 0.8) continue; z.arco = [V(xc0, yc), B, A, V(ax - r(0.3, 0.7), a[0].y + r(0.1, 0.5)), a[1], V(a[2].x - r(0, 0.6), a[2].y), cu, hb, V(xd, yd - h - r(0, 0.06))]; }
        // 6. fuera
        const fu = lado([entre(K, S1, 0.8), S1, S2, Q, Q2], q => q[2].x > S2.x); if (!fu) continue; const w2 = r(2.6, 3.6) * cC, u1 = V(fu[1].x + r(0, 0.3), fu[1].y - r(0.8, 1.1)), u2 = V(u1.x + r(1.7, 2.6) * cC, u1.y + r(0.05, 0.4)), u3 = V(u2.x + r(0.6, 1.1), u2.y + r(0.8, 1.5)), u4 = V(u3.x + r(1.7, 2.7) * cC, u3.y + r(4.4, 6) * cC);
        const q1 = V(fu[4].x - r(0.4, 1), fu[4].y + r(2.2, 3.4)), q2 = V(q1.x + r(0.3, 0.8), q1.y + r(0.8, 1.4)); z.fuera = [u4, u3, u2, u1].concat(fu.slice(1), [q1, q2]);
        // 7. la vuelta
        const vu = lado([u1, u2, u3, u4], q => q[2].x > u3.x); let fin = V(q2.x + r(3, 4.4), q2.y + r(1.1, 1.9)); if (!vu) continue;
        if (con.vuelta) { const e3 = entre(vu[2], vu[3], 1 + d / hypot(vu[3].x - vu[2].x, vu[3].y - vu[2].y) * r(1.0, 1.5)), e4 = V(e3.x - r(2.2, 3), e3.y + r(1, 1.6)), e5 = V(e4.x - r(1.8, 2.7), e4.y + r(0.1, 0.5)), e6 = V(e5.x - r(0.5, 1.2), e5.y + r(3.2, 4.4) * cC), e7 = V(e6.x - r(0.9, 1.7), e6.y + r(2.4, 3.4) * cC), e8 = V(e7.x - r(1.6, 2.5), e7.y + r(1.8, 2.7)), e9 = V(e8.x + r(1.4, 2.2), e8.y + r(1.2, 1.9)), e10 = V(e9.x + r(1.4, 2.1), e9.y + r(0.4, 0.8)), e11 = V(e10.x + r(2.4, 4), e10.y + r(0.2, 0.6));
          z.vuelta = [V(vu[0].x + r(0.2, 0.5), vu[0].y - r(1.3, 2)), V(vu[0].x + 0.02, vu[0].y), vu[1], vu[2], e3, e4, e5, e6, e7, e8, e9, e10, e11];
          const ti = r(0.55, 0.9), obj = entre(e7, e8, ti), nx = -(e8.y - e7.y), ny = e8.x - e7.x, nn = hypot(nx, ny), s0 = Math.sign((q2.x - obj.x) * nx + (q2.y - obj.y) * ny) || 1; fin = V(obj.x + nx / nn * s0 * (h + 0.04), obj.y + ny / nn * s0 * (h + 0.04)); if (fin.x < q2.x + 1.5 || fin.y < q2.y - 0.3) continue;
          // 8. la caída
          if (con.caida) { const c = lado([vu[2], e3, e4, e5, entre(e5, e6, r(0.75, 1.1))], q => q[2].y > e4.y); if (!c) continue; const g1 = V(c[1].x + r(-0.1, 0.4), c[1].y + r(-0.1, 0.3)), g2 = V(g1.x + r(1.2, 2), g1.y + r(1.7, 2.5)), g3 = V(g2.x + r(-0.2, 0.15), g2.y + r(1.8, 2.7)), g4 = V(g3.x + r(2.4, 3.8), g3.y + r(2.2, 3.2)), g5 = V(g4.x + r(-0.1, 0.4), g4.y + r(0.7, 1.4)), g6 = V(g5.x - r(0.4, 1), g5.y + r(1.7, 2.6)), g7 = V(g6.x + r(-0.4, 0.4), g6.y + r(3.4, 5.4)); z.caida = [c[4], c[3], c[2], c[1], g2, g3, g4, g5, g6, g7]; } }
        z.fuera.push(fin); if (z.fuera[z.fuera.length - 2].y > fin.y + 0.4) continue;
        // la cola llega hasta donde llega el arco, o un poco más (en el original sale por el canto del papel)
        const xA = min(con.arco ? z.arco[1].x : 99, cola[1].x) - r(1.6, 3.4); z.cola[0] = V(xA, cola[1].y + (cola[0].y - cola[1].y) * 0.15);
        const giro = u => { let x = espX ? -u.x : u.x, y = espY ? -u.y : u.y; if (giraC) { const q = x; x = y; y = -q; } return V(x * Math.cos(incl) - y * Math.sin(incl), x * Math.sin(incl) + y * Math.cos(incl)); };
        const nom = Object.keys(z), pls = nom.map(n => z[n].filter((u, i, a) => !i || hypot(u.x - a[i - 1].x, u.y - a[i - 1].y) > 0.06));
        const ms = pls.map(q => muestrear(q, 0.25)); for (let i = 0; i < pls.length && !mal; i++) { if (sePisa(pls[i].map(q => V(q.x * W, q.y * W)))) { mal = true; hY = 'pisa ' + nom[i]; break; }
          for (let j = 0; j < pls.length && !mal; j++) { if (i === j) continue; const Pj = pls[j], a0 = Pj[0], a9 = Pj[Pj.length - 1]; for (let n = 0; n < ms[i].length; n++) { const q = ms[i][n], v = dPl(q, Pj); if (v >= d * 0.975) continue; const cab = n < 5 || n >= ms[i].length - 5, cj = min(hypot(q.x - a0.x, q.y - a0.y), hypot(q.x - a9.x, q.y - a9.y)) < v + 0.6; if (v < h * 0.95 || !(cab || cj)) { mal = true; hY = nom[i] + '-' + nom[j]; break; } } } }
        { const T = pls.flat().map(giro), xs = T.map(u => u.x), ys = T.map(u => u.y); if ((max(...xs) - min(...xs)) * W > fw * 0.93 || (max(...ys) - min(...ys)) * W > fh * 0.93) { mal = true; hY = 'papel'; } }   // (cabe en el papel, con aire)
        if (globalThis.__r) globalThis.__r[mal ? hY : 'bien'] = (globalThis.__r[mal ? hY : 'bien'] || 0) + 1;
        if (!mal) hecho = { pls: pls.map(q => q.map(giro)), nom }; }
      if (hecho) { const P = hecho.pls;
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of P) for (const u of q) { x0 = min(x0, u.x); x1 = max(x1, u.x); y0 = min(y0, u.y); y1 = max(y1, u.y); }
        const cx = fw / 2 - (x0 + x1) / 2 * W, cy = fh * rng.range(0.45, 0.5) - (y0 + y1) / 2 * W; P.forEach((q, i) => { const pts = q.map(u => V(u.x * W + cx, u.y * W + cy)); trazos.push({ pts, segs: segsDe(pts), rel: 'hebra', nom: hecho.nom[i] }); }); } }
    if (O.tejido) { trazos.length = 0;
      // EL TEJIDO POR SU GRAMÁTICA (vuelta 176). El de antes era un peine: una horizontal, verticales colgando, palos cortos y uno de cada
      // tres sueltos; de 400 seeds, la que más se acercaba al original se quedaba en 61 sobre 100 (dos fotos de la misma obra dan 82; dos
      // obras sin relación, 33–60). Leído trazo a trazo, el original se construye como el cartel —el método del autor—:
      //   1. el CENTRO baja desde arriba, hace codo y sigue en ESCALERA hacia un lado, y acaba en una cola corta, libre, dentro;
      //   2. DENTRO: su paralela a D por el lado de dentro de la escalera; arriba se separa en diagonal y sube al borde;
      //   3. FUERA: su paralela a D por el otro lado, partida en dos por el brazo (4) que muere contra el centro; sin brazo, es una sola;
      //   4. el BRAZO nace a un pelo del centro, va de lado, baja, y sale por el borde en paralelo con el SUELO;
      //   5. el LAZO baja por el otro lado, saca una panza, corre por debajo y sube a morir bajo la escalera;
      //   6. el SUELO entra por el borde a D bajo FUERA, dobla a D del final del LAZO, corre a D por debajo de él y baja en pata;
      //   7. la ENTRADA viene del borde, se pega a la panza del LAZO a D y baja en pata; 8. otra PATA nace a D bajo el SUELO;
      //   9. el TECHO va del LAZO hacia DENTRO y muere contra su escalón; 10. el FORRO es la paralela de TECHO a D por dentro.
      // Y a todos los corta el mismo RECUADRO: en el original los cabos de arriba acaban a la misma altura, y los de la derecha, en la misma
      // vertical. Medidas en bandas, en rangos que contienen las del original; las piezas que no sostienen a otras son opciones de la obra.
      const dO = new E.Rng((Math.floor((params._papelV != null ? params._papelV : rng.range(0, 1)) * 4294967295) ^ 0x7E1) >>> 0);
      const orig = !!params.original, op = q => dO.bool(q) || orig, d = D / W, h = 0.5 + g / W * 1.12;
      const con = { dentro: op(0.88), fuera: op(0.9), brazo: op(0.8), entrada: op(0.85), pata: op(0.8), techo: op(0.75), forro: op(0.75) };
      let nEsc = orig ? 1 : dO.weighted([{ v: 0, prob: 0.2 }, { v: 1, prob: 0.5 }, { v: 2, prob: 0.3 }]).v, espX = !orig && dO.bool(0.5), espY = !orig && dO.bool(0.35), giraT = !orig && dO.bool(0.2);
      const anchoL = orig ? 1 : dO.range(0.72, 1.12), altoL = orig ? 1 : dO.range(0.8, 1.2);   // (proporción de la obra: el lazo, más o menos ancho; la caída, más o menos larga)
      const T = -30, B = 30, V = (x, y) => ({ x, y }), menor = (pl, c) => { const ac = arco(pl); return subPoli(pl, 0, ac[ac.length - 1] * c); };
      const lado = (pl, sep, vale) => { for (const s1 of [1, -1]) { const q = paralela(pl, s1 * sep); if (q && q.length >= 2 && vale(q)) return q; } return null; };
      const yEn = (pl, x) => { for (let i = 0; i + 1 < pl.length; i++) { const a = pl[i], b = pl[i + 1]; if ((a.x - x) * (b.x - x) <= 0 && a.x !== b.x) return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x); } return null; };
      const xEnY = (pl, y) => { for (let i = 0; i + 1 < pl.length; i++) { const a = pl[i], b = pl[i + 1]; if ((a.y - y) * (b.y - y) <= 0 && a.y !== b.y) return a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y); } return null; };
      const trozo = (pl, y0, y1) => { const o = []; for (let i = 0; i < pl.length; i++) { const p1 = pl[i], p0 = pl[i - 1]; if (p0) for (const y of (p1.y > p0.y ? [y0, y1] : [y1, y0])) if ((p0.y - y) * (p1.y - y) < 0) o.push(V(p0.x + (p1.x - p0.x) * (y - p0.y) / (p1.y - p0.y), y)); if (p1.y >= y0 && p1.y <= y1) o.push(p1); } return o; };
      const pataDe = (x, y, der) => { const o = []; let cx = x, cy = y, sg = rng.bool(0.5) ? 1 : -1; for (let i = 0; i < 3; i++) { cy += rng.range(1.9, 3.6) * altoL; cx += sg * rng.range(0.15, 1.05) + (der || 0); o.push(V(cx, cy)); sg = -sg; } o.push(V(cx + rng.range(-0.3, 0.3), B)); return o; };
      const dPl = (q, pl) => { let m = Infinity; for (let i = 0; i + 1 < pl.length; i++) m = min(m, pointSegDist(q.x, q.y, pl[i].x, pl[i].y, pl[i + 1].x, pl[i + 1].y)); return m; };
      let hecho = null, hY = 0;
      for (let intento = 0; intento < 240 && !hecho; intento++) { const z = {};
        // (nunca en blanco: si con estas opciones no cabe, se sueltan por orden las que no sostienen nada, y al final la escalera vuelve a un escalón)
        if (intento === 90) con.forro = con.forro && orig; if (intento === 130) con.techo = con.techo && orig; if (intento === 170) nEsc = 1; if (intento === 200) con.brazo = con.brazo && orig;
        const r = (lo, hi) => rng.range(lo, hi); let mal = false;
        // 1. centro
        const c1 = r(-0.6, 0.5), c2 = r(0.1, 0.9) * (rng.bool(0.8) ? 1 : -1), yq = -r(6.6, 8.6) * altoL, ym = -r(3.6, 5) * altoL;
        const cen = [V(c1 - (T - yq) * 0 - r(0.2, 1.1), T), V(c1 - r(0.4, 1.1), yq - r(2.4, 3.4)), V(c2, yq), V(r(-0.35, 0.05), ym), V(0, 0)]; let ex = 0, ey = 0;
        for (let i = 0; i < nEsc; i++) { ex -= r(1.9, 2.8); cen.push(V(ex, ey - r(0, 0.25))); ex -= r(0.35, 0.7); ey += r(1, 1.45); cen.push(V(ex, ey)); }
        const run = r(4.1, 5.6), yF = ey - r(0.1, 0.8); ex -= run; const cola0 = V(ex, yF); cen.push(cola0, V(ex + r(-0.1, 0.5), yF + r(1.4, 1.9)), V(ex + r(-0.3, 0.3), yF + r(2.6, 3.3)));
        z.centro = cen; const iK = 4, iF = cen.indexOf(cola0);
        // 2. dentro: la escalera del centro, por dentro
        const cuerpo = cen.slice(3, iF + 1), din = lado(cuerpo, d, q => q[0].x < cuerpo[0].x); let dinE = null; if (!din) continue;
        { const fin = din[din.length - 1], pen = din[din.length - 2], tr = r(0.3, 0.5), q = din.slice(0, -1).concat([V(pen.x + (fin.x - pen.x) * tr, pen.y + (fin.y - pen.y) * tr)]), y0 = q[0].y - r(0.6, 1.6), x0 = min(q[0].x + r(-0.1, 0.35), (xEnY(cen, y0) || 0) - d * 1.03), dx = r(2, 3.4), yd = y0 - dx * r(0.85, 1.25);
          dinE = [V(x0 - dx - r(1, 1.9), T), V(x0 - dx - r(1, 1.6), yd - r(1.5, 2)), V(x0 - dx, yd - r(1.4, 1.7)), V(x0 - dx - r(-0.1, 0.1), yd), V(x0, y0)].concat(q); if (con.dentro) z.dentro = dinE; }
        // 3–4. fuera y brazo
        const fue = lado(cen.slice(0, iK + 2), d, q => q[q.length - 2].x > 0); if (!fue) continue; const yB = ym + r(-0.2, 0.9), finF = fue[fue.length - 1], penF = fue[fue.length - 2];
        const xE = max(nEsc ? cen[iK + 2].x + h + 0.12 : -99, penF.x + (finF.x - penF.x) * r(0.72, 0.98)), tE = clamp((xE - penF.x) / ((finF.x - penF.x) || 1e-9), 0.3, 1), fueE = fue.slice(0, -1).concat([V(penF.x + (finF.x - penF.x) * tE, penF.y + (finF.y - penF.y) * tE)]);   /* (acaba antes del escalón: su cabo no llega a D de la bajada) */ let bajoF = max(...fueE.map(q => q.y).filter(y => y < 20));
        // 6 (primera parte). el suelo: a D bajo fuera y bajo la escalera
        const yS = max((con.fuera ? bajoF : 0) + d, ey + d) + 0.02, xL = nEsc ? cen[iF - 1].x - r(0.6, 1.3) : -r(2.6, 3.6), xS = xL + d;
        const s1 = r(5.4, 7) + (con.brazo ? 0 : r(-1, 1)), s2 = s1 + r(3.2, 4.8), dS = r(1.4, 2.5); const der = [V(40, yS + dS + r(0.1, 0.3)), V(s2, yS + dS + r(0.1, 0.35)), V(s1 - 1.2, yS + r(0.1, 0.3)), V(xS + r(1.8, 2.6), yS + r(0, 0.1)), V(xS, yS)];
        // 5. el lazo
        const yFin = (yEn(cen.slice(iK, iF + 1), xL) || yF) + h, yH = yS + r(1.7, 2.6), xq = xL - r(7.4, 9.4) * anchoL, xp = xq - r(3, 4.6), yp = yFin - r(1.3, 2.6), xa = xp + r(1.8, 3.1), xt = xa + r(-0.6, 0.7);
        const laz = [V(xt + r(-0.3, 0.3), T), V(xt, yq + r(-0.8, 0.6)), V(xt - r(0.3, 1), yq + r(1.2, 2.3)), V(xa, yp - r(1.3, 2.2)), V(xp, yp), V(xp + r(0.4, 0.9), yp + r(1.7, 2.3)), V(xp + r(1.3, 1.9), yp + r(2.3, 3)), V(xq, yH + r(0, 0.1)), V(xL - r(0.3, 0.6), yH), V(xL + r(0, 0.15), yH - r(0.4, 0.7)), V(xL, yFin)];
        if (laz[3].y < laz[2].y + 1.2 || laz[7].y < laz[6].y + 0.8) continue; z.lazo = laz;
        // 6. el suelo, segunda parte: a D del final del lazo, por fuera y por debajo; y la pata
        const sue2 = lado([V(xL, yS - 1)].concat(laz.slice(7, 10).reverse()), d, q => q[0].x > xL); if (!sue2) continue; const xP = max(xL - r(2.4, 4.4), xq + 3), yP = yEn(sue2.slice(1), xP); if (yP == null) continue;
        const patS = pataDe(xP, yP); z.suelo = der.slice(0, -1).concat([V(sue2[0].x, yS)], sue2.slice(1).filter(q => q.x > xP + 0.4), [V(xP, yP)], patS);
        if (con.brazo) { const arr = lado(der.slice(0, 4), d, q => q[1].y < der[1].y); if (!arr) continue; const xb = r(4.3, 5.6), xc = xb + r(0.3, 1.1), yj = yEn(arr, xc); if (yj == null) continue;
          z.brazo = [V((xEnY(cen.slice(0, iK + 1), yB) || 0) + h, yB), V(r(1.9, 2.6), yB - r(0, 0.4)), V(xb, yB + r(-0.1, 0.4)), V(xb + r(-0.3, 0.2), yB + (yj - yB) * r(0.55, 0.72)), V(xc, yj)].concat(arr.filter(q => q.x > xc + 0.5).reverse()); }
        if (con.fuera) { if (con.brazo) { const a1 = trozo(fueE, -99, yB - h - r(0.02, 0.12)), b1 = trozo(fueE, yB + h + r(0.02, 0.15), 99); if (a1.length > 1) z.fuera1 = a1; if (b1.length > 1) z.fuera2 = b1; } else z.fuera1 = fueE; }
        // 7. la entrada: a D de la panza
        if (con.entrada) { const pz = laz.slice(4, 8), e = lado([pz[0], pz[1], pz[2], V(pz[2].x + (pz[3].x - pz[2].x) * r(0.35, 0.6), pz[2].y + (pz[3].y - pz[2].y) * r(0.35, 0.6))], d, q => q[1].x < pz[1].x); if (!e) continue;
          const e0 = e[1], xe = e0.x - r(0.9, 1.6), ye = e0.y - r(3.2, 4.4), l = e[e.length - 1]; z.entrada = [V(-60, ye - r(0, 0.4)), V(xe - r(0, 0.4), ye)].concat(e.slice(1), pataDe(l.x + r(-0.1, 0.4), l.y, 0)); }
        // 8. la pata: a D bajo el suelo
        if (con.pata) { const x0 = xS + h + r(0.05, 0.4), x1 = x0 + r(2, 3.2), y0 = max(yEn(der, x0), yEn(der, x1)) + d; z.pata = [V(x0, y0), V(x1, y0 + r(0, 0.1))].concat(pataDe(x1 + r(-0.2, 0.1), y0 + 0.2, r(-0.35, 0.1))); }
        // 9–10. el techo y su forro
        if (con.techo && con.dentro) { const es = din[1 + 0], yo = (nEsc ? din[1].y : din[1].y) - h, xo = nEsc ? din[1].x - r(1, 1.6) : din[1].x - r(1.2, 2.2), xD = dinE[3].x, xv = xD - r(1, 1.8), yT = dinE[3].y - r(0.1, 1), x0 = (xEnY(laz, yT) || xt) + h;
          if (xv - x0 < 2.5) continue; const yo2 = nEsc ? yEn(din.slice(1), xo) : null, yf = (yo2 != null ? yo2 : din[1].y) - h; if (yf - yT < 4) continue;
          const te = [V(x0, yT - r(0, 0.4)), V(x0 + (xv - x0) * r(0.25, 0.4), yT - r(0.1, 0.7)), V(x0 + (xv - x0) * r(0.55, 0.7), yT + r(-0.1, 0.1)), V(xv, yT), V(xv + r(0.1, 0.5), yT + (yf - yT) * r(0.4, 0.5)), V(xv + (xo - xv) * r(0.45, 0.65), yT + (yf - yT) * r(0.66, 0.74)), V(xo - r(0, 0.3), yT + (yf - yT) * r(0.8, 0.86)), V(xo, yf)]; z.techo = te;
          if (con.forro) { const fo = lado(te.slice(3), d, q => q[1].x < te[4].x); if (!fo) continue; const q = trozo(fo, yT + r(0.8, 1.6), yf - r(-0.6, 0.6)); if (q.length > 1) z.forro = q; } }
        // el recuadro: corta por arriba, por abajo y por los dos lados
        const yA = yq - r(2.2, 3.6), yZ = max(yP, yH) + r(7.5, 10.5) * altoL * 0.95, xZ = s2 + r(0.8, 2.2), xA = (con.entrada ? z.entrada[1].x : xp) - r(2, 3.8);
        const nom = Object.keys(z), pls = []; for (const n of nom) { let q = z[n].slice(); const f = (P, Q) => { let t = 1; if (Q.y < yA) t = min(t, (yA - P.y) / (Q.y - P.y)); if (Q.y > yZ) t = min(t, (yZ - P.y) / (Q.y - P.y)); if (Q.x > xZ) t = min(t, (xZ - P.x) / (Q.x - P.x)); if (Q.x < xA) t = min(t, (xA - P.x) / (Q.x - P.x)); return V(P.x + (Q.x - P.x) * t, P.y + (Q.y - P.y) * t); }, den = P => P.y >= yA - 1e-6 && P.y <= yZ + 1e-6 && P.x >= xA - 1e-6 && P.x <= xZ + 1e-6;
          while (q.length > 1 && !den(q[0]) && !den(q[1])) q.shift(); while (q.length > 1 && !den(q[q.length - 1]) && !den(q[q.length - 2])) q.pop(); if (q.length < 2) { mal = true; break; } if (!den(q[0])) q[0] = f(q[1], q[0]); if (!den(q[q.length - 1])) q[q.length - 1] = f(q[q.length - 2], q[q.length - 1]);
          q = q.filter((u, i) => !i || hypot(u.x - q[i - 1].x, u.y - q[i - 1].y) > 0.06); if (largoDe(q) < 2.4 || q.some(u => !den(u))) { mal = true; break; } pls.push(q); }
        if (mal) continue;
        // la prueba, entera: ningún par a menos de D salvo un cabo que muere de frente, y nadie se pisa; si algo falla, otra tirada (no se borra nada)
        const ms = pls.map(q => muestrear(q, 0.25)); for (let i = 0; i < pls.length && !mal; i++) { if (sePisa(pls[i].map(q => V(q.x * W, q.y * W)))) { mal = true; hY = 'pisa ' + nom[i]; break; }
          for (let j = 0; j < pls.length && !mal; j++) { if (i === j) continue; const Pj = pls[j], a0 = Pj[0], a9 = Pj[Pj.length - 1]; for (let n = 0; n < ms[i].length; n++) { const q = ms[i][n], v = dPl(q, Pj); if (v >= d * 0.975) continue; const cab = n < 5 || n >= ms[i].length - 5, cj = min(hypot(q.x - a0.x, q.y - a0.y), hypot(q.x - a9.x, q.y - a9.y)) < v + 0.6; if (v < h * 0.95 || !(cab || cj)) { mal = true; hY = nom[i] + '-' + nom[j]; break; } } } }
        if (globalThis.__r) globalThis.__r[mal ? hY : 'bien'] = (globalThis.__r[mal ? hY : 'bien'] || 0) + 1;
        if (!mal) hecho = { pls, nom }; }
      if (hecho) { let P = hecho.pls; if (espX) P = P.map(q => q.map(u => V(-u.x, u.y))); if (espY) P = P.map(q => q.map(u => V(u.x, -u.y))); if (giraT) P = P.map(q => q.map(u => V(u.y, -u.x)));
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of P) for (const u of q) { x0 = min(x0, u.x); x1 = max(x1, u.x); y0 = min(y0, u.y); y1 = max(y1, u.y); }
        const cx = fw / 2 - (x0 + x1) / 2 * W, cy = fh * rng.range(0.44, 0.5) - (y0 + y1) / 2 * W; P.forEach((q, i) => { const pts = q.map(u => V(u.x * W + cx, u.y * W + cy)); trazos.push({ pts, segs: segsDe(pts), rel: 'hebra', nom: hecho.nom[i] }); }); } }
    if (O.gesto) { trazos.length = 0;
      const sg0 = rng.bool(0.5) ? 1 : -1;   // (los quiebros alternan de lado: el haz se mece, no deriva hasta salirse del pliego)
      const rio = (p0, dir, largo, nQ) => { const pts = [p0]; let x = p0.x, y = p0.y; const paso = largo / (nQ + 1);
        for (let i = 0; i <= nQ; i++) { const L = paso * rng.range(0.75, 1.25); x += Math.cos(dir) * L; y += Math.sin(dir) * L; pts.push({ x, y });
          if (i < nQ) { const giro = (i % 2 ? -1 : 1) * sg0 * rng.range(35, 60) * RAD, Lj = W * rng.range(1.4, 2.6); x += Math.cos(dir + giro) * Lj; y += Math.sin(dir + giro) * Lj; pts.push({ x, y }); } }
        return pts; };
      const distPl = (q, pl) => { let d = Infinity; for (let i = 0; i + 1 < pl.length; i++) d = min(d, pointSegDist(q.x, q.y, pl[i].x, pl[i].y, pl[i + 1].x, pl[i + 1].y)); return d; };
      // LA GRAMÁTICA DEL CARTEL (vuelta 149). El autor: «haz el trazo del centro; luego los puntos paralelizados, y con eso el trazo en
      // paralelo; y a eso le salen puntos no paralelizados, y con eso vas construyendo todo». Y: todos los trazos salen del marco (el
      // pliego) menos uno, el del centro; y todos se relacionan, también las barras, en perpendicular. Comprobado reconstruyendo el
      // cartel de 1972 así (estudio fuera del repo): ~20 puntos propios y todo lo demás derivado coincide en un 85 % de la tinta. El
      // rojo del cartel va a 27–29 px del centro casi todo su recorrido, con bandas de 25.
      //   1. el CENTRO: baja quebrando (`madre`) y tuerce hacia un lado en un brazo que ondula; empieza y acaba libre, dentro;
      //   2. FUERA: el centro a D por fuera, entero; arriba sigue recto hasta morir contra la barra, abajo sigue hasta el canto;
      //   3. DENTRO: el centro a D por dentro, solo la parte de arriba; arriba sigue recto y CRUZA la barra (el único solape: la barra
      //      se parte a un pelo a cada lado); abajo se separa con sus pocos puntos: de lado, sube en oblicuo y sale por el canto;
      //   4. el TERCERO: la paralela del brazo de DENTRO se encuentra con el centro a D por dentro y baja con él hasta su codo; ahí se
      //      separa y baja hasta el canto;
      //   5. las BARRAS mueren de frente, a g, contra el trazo que encuentran.
      // Se construye siempre torciendo a la izquierda y se refleja al final la mitad de las veces.
      const mB = W / 2 + g, fuera = W * 1.5;
      const madre = (p0, alto, nMin = 3, nMax = 5) => { for (let intento = 0; intento < 40; intento++) {
          // tramos casi verticales (ladeados 3–10°, cada uno a su lado) unidos por QUIEBROS: el trazo sale de lado con un ángulo
          // propio (15–70°, la mayoría suaves, alguno fuerte) y una longitud propia, y vuelve a bajar. Así quiebra y no se curva.
          const nJ = rng.int(nMin, nMax), pts = [{ x: 0, y: 0 }]; let x = 0, y = 0, deriva = 0;
          for (let i = 0; i <= nJ; i++) { const lad = i === 0 ? 0 : rng.range(3, 10) * RAD * (rng.bool(0.5) ? 1 : -1), L = i === 0 ? W * rng.range(1.7, 3) : W * Math.exp(rng.range(Math.log(1.3), Math.log(3.6)));   /* (el primer tramo, recto y vertical: sale de la barra en perpendicular, y así nada lo retoca después) */
            x += Math.sin(lad) * L; y += Math.cos(lad) * L; pts.push({ x, y }); if (i === nJ) break;
            const r = rng.range(0, 1), ang = (r < 0.45 ? rng.range(15, 30) : r < 0.85 ? rng.range(35, 55) : rng.range(60, 72)) * RAD;
            const lado = abs(deriva) > W * 2.2 ? -Math.sign(deriva) : (rng.bool(0.5) ? 1 : -1), Lj = W * rng.range(1.2, 2.8);
            x += lado * Math.sin(ang) * Lj; y += Math.cos(ang) * Lj; deriva += lado * Math.sin(ang) * Lj; pts.push({ x, y }); }
          const yl = pts[pts.length - 1].y; if (yl < W) continue; const k = alto / yl; if (k < 0.7 || k > 1.6) continue; let ok = true; const q = pts.map(v => ({ x: p0.x + v.x * k, y: p0.y + v.y * k }));
          for (let i = 1; i < q.length; i++) if (hypot(q[i].x - q[i - 1].x, q[i].y - q[i - 1].y) < W * 1.15) ok = false;
          let lo = Infinity, hi = -Infinity; for (const v of q) { lo = min(lo, v.x); hi = max(hi, v.x); } if (hi - lo > fw * 0.34) ok = false;
          // y sus paralelas (a D y a 2D, a los dos lados) tienen que seguir siendo el mismo trazo: en un quiebro cerrado el lado de
          // dentro se acorta D·tan(θ/2) por esquina, y un quiebro corto se quedaba en nada o se daba la vuelta; se fundía y la
          // paralela dejaba de serlo (paralelo.js: la mitad del «entre medias» era el propio haz)
          if (ok) for (const dd of [D, -D, 2 * D, -2 * D]) { const pq = paralela(q, dd); if (!pq || pq.length !== q.length) { ok = false; break; }
            for (let i = 1; i < q.length; i++) { const ax = q[i].x - q[i - 1].x, ay = q[i].y - q[i - 1].y, bx = pq[i].x - pq[i - 1].x, by = pq[i].y - pq[i - 1].y; if (ax * bx + ay * by <= 0 || hypot(bx, by) < W * 0.9) { ok = false; break; } } if (!ok) break; }
          if (ok) return q; }
        return rio(p0, Math.PI / 2, alto, rng.int(2, 3)); };
      const giroEn = (pl, k) => { const a = pl[k - 1], b = pl[k], c = pl[k + 1], ux = b.x - a.x, uy = b.y - a.y, vx = c.x - b.x, vy = c.y - b.y; return Math.acos(clamp((ux * vx + uy * vy) / ((hypot(ux, uy) * hypot(vx, vy)) || 1e-9), -1, 1)); };
      const cortaY = (pl, y) => { const out = [pl[0]]; for (let i = 1; i < pl.length; i++) { const a = pl[i - 1], b = pl[i];
          if ((a.y - y) * (b.y - y) <= 0 && a.y !== b.y && b.y > a.y) { const t = (y - a.y) / (b.y - a.y); out.push({ x: a.x + (b.x - a.x) * t, y }); return out; } out.push(b); } return out; };
      const alarga = (a, b, L) => { const d = hypot(b.x - a.x, b.y - a.y) || 1e-9; return { x: b.x + (b.x - a.x) / d * L, y: b.y + (b.y - a.y) / d * L }; };
      const xEn = (pl, y) => { const xs = []; for (let i = 0; i + 1 < pl.length; i++) { const a = pl[i], b = pl[i + 1]; if ((a.y - y) * (b.y - y) <= 0 && a.y !== b.y) xs.push(a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y)); } return xs; };
      const cruceDe = (P, Q) => { for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j + 1 < Q.length; j++) { const a = P[i], b = P[i + 1], c = Q[j], d = Q[j + 1], r = { x: b.x - a.x, y: b.y - a.y }, s2 = { x: d.x - c.x, y: d.y - c.y }, den = r.x * s2.y - r.y * s2.x;
          if (abs(den) < 1e-9) continue; const t = ((c.x - a.x) * s2.y - (c.y - a.y) * s2.x) / den, u = ((c.x - a.x) * r.y - (c.y - a.y) * r.x) / den; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return { i, j, p: { x: a.x + r.x * t, y: a.y + r.y * t } }; } return null; };
      // LA FAMILIA, NO EL CARTEL (vuelta 174). El autor: «el sistema puede cambiar todo eso, pero el motor debería ser capaz de producir el
      // original —con eso sabemos que ha absorbido su esencia— y que se puedan identificar las familias». Las tres seeds de la hoja de
      // progresión salían casi iguales al cartel: eso es calcar, no una serie. Ahora cada pieza del cartel es una OPCIÓN del sorteo y el
      // cartel es una de sus tiradas: barra de arriba (la cruza el de dentro) 3 de 4; barra de abajo 2 de 3; el tercero 4 de 5; el haz que
      // sube en vez de bajar 3 de 10; y las medidas en rangos que contienen las del cartel. `params.cartel` fija cada opción en la del
      // cartel: es la prueba de que el motor llega al original.
      // (las opciones se sortean UNA vez por obra —con el dado de la obra, no con el de cada candidato—: si no, de los 24 candidatos ganaba
      //  casi siempre el que lo llevaba todo, porque puntúa un poco mejor, y la obra volvía a ser el cartel 11 veces de 12)
      const dO = new E.Rng((Math.floor((params._papelV != null ? params._papelV : rng.range(0, 1)) * 4294967295) ^ 0x6E5) >>> 0);
      const cartel = !!params.cartel, barraA = cartel || dO.bool(0.75), barraB = cartel || dO.bool(0.65), conTer = cartel || dO.bool(0.8), voltea = !cartel && dO.bool(0.3), espejoO = !cartel && dO.bool(0.5);
      let hecho = null;
      for (let intento = 0; intento < 25 && !hecho; intento++) {
        // 1. el centro
        // (proporciones del cartel: el centro baja del 17 % al 50 % de la altura con UN quiebro decidido, o dos; los brazos a media altura y
        //  debajo mucho vacío. Con tres a cinco quiebros —lo que se pidió al trazo principal de antes— aquí se amontonaba)
        const yA = fh * (cartel ? rng.range(0.1, 0.15) : rng.range(0.07, 0.22)), yT = yA + mB, alto = fh * (cartel ? rng.range(0.4, 0.46) : rng.range(0.34, 0.52));   // (el centro arranca a un pelo bajo la barra, como en el cartel: lo que no toca el canto es su otro cabo)
        const V = madre({ x: fw * (cartel ? rng.range(0.48, 0.6) : rng.range(0.4, 0.64)), y: yT }, alto, 1, cartel ? 2 : 3); if (!V || V.length < 3) continue;
        const P = V[V.length - 1], c1 = { x: P.x - W * rng.range(0.7, 1.3), y: P.y + W * rng.range(0.6, 1) }, xFin = fw * (cartel ? rng.range(0.1, 0.16) : rng.range(0.06, 0.3)), nOl = rng.int(2, 3), brazoC = [c1];
        for (let k = 1; k <= nOl; k++) brazoC.push({ x: c1.x + (xFin - c1.x) * k / nOl, y: c1.y + W * rng.range(-0.45, 0.45) });
        const C = sinCortos(V.concat(brazoC)); if (sePisa(C)) continue;   // (se simplifica ANTES de sacar sus paralelas: después, el centro y su paralela se simplificaban distinto y dejaban de serlo)
        // lados: FUERA es la paralela que arranca a la izquierda (por fuera del giro a la izquierda)
        const pa = paralela(C, D), pb = paralela(C, -D); if (!pa || !pb) continue;
        const sF = pa[0].x < C[0].x ? 1 : -1, Fz = sF > 0 ? pa : pb, Dn = sF > 0 ? pb : pa;
        // 2. FUERA
        const fuer = (!barraA ? [{ x: Fz[0].x, y: -fuera }] : Fz[0].y > yA + mB + W * 0.05 ? [{ x: Fz[0].x, y: yA + mB }] : []).concat(Fz.slice(0));   /* (sin barra arriba, sube hasta el canto) */   /* (si ya arranca a un pelo de la barra, como el centro, no se alarga: el tramo nulo hacía que `sePisa` tirase la obra) */ fuer.push(alarga(Fz[Fz.length - 2], Fz[Fz.length - 1], Fz[Fz.length - 1].x + fuera));
        // 3. DENTRO: hasta yV en la bajada; luego de lado, arriba en oblicuo, y al canto derecho
        const yV = yT + alto * rng.range(0.58, 0.7), Dv = cortaY(Dn, yV), Q = Dv[Dv.length - 1];
        const q1 = { x: Q.x + W * rng.range(1, 1.5), y: Q.y }, an = rng.range(55, 72) * RAD, h = W * rng.range(1.6, 2.4), q2 = { x: q1.x + h / Math.tan(an), y: q1.y - h }, q3 = { x: fw + fuera, y: q2.y - W * rng.range(0, 0.5) };
        const armD = [Q, q1, q2, q3], dent = [{ x: Dv[0].x, y: barraA ? yA - W * rng.range(1, 1.8) : -fuera }].concat(Dv, armD.slice(1));
        if (q2.y < yA + W * 2.2) continue;
        // 4. el TERCERO: la paralela del brazo, por debajo, hasta encontrar al centro a D por dentro; baja con él hasta el codo del centro
        const oa = paralela(armD, D), ob = paralela(armD, -D); if (!oa || !ob) continue;
        const bajo = (oa[0].y + oa[1].y) > (ob[0].y + ob[1].y) ? oa : ob, iP = C.reduce((bi, q, i) => hypot(q.x - P.x, q.y - P.y) < hypot(C[bi].x - P.x, C[bi].y - P.y) ? i : bi, 0), DnL = [{ x: Dn[0].x, y: yT - D * 2 }].concat(Dn.slice(0, iP + 1)), cr = cruceDe(bajo, DnL); if (!cr) continue;   /* (el codo del centro, por posición: tras simplificarlo, V.length ya no lo señala) */
        const ter = [{ x: fw + fuera, y: bajo[bajo.length - 1].y }].concat(bajo.slice(cr.i + 1).reverse(), [cr.p], DnL.slice(cr.j + 1));
        const K = ter[ter.length - 1]; ter.push({ x: K.x - W * rng.range(0.3, 0.6), y: K.y + W * rng.range(0.9, 1.3) }); const K2 = ter[ter.length - 1];
        ter.push({ x: K2.x + W * rng.range(-0.2, 0.2), y: K2.y + W * rng.range(1.4, 2) }); ter.push({ x: ter[ter.length - 1].x - W * rng.range(0, 0.5), y: fh + fuera });
        // la bajada del tercero no se acerca al centro por debajo de D (en el cartel se abre: el brazo del centro cae más empinado
        // que ella); si su primer paso va hacia el codo del centro, se empuja hacia fuera lo que falte
        for (let k = ter.length - 3; k < ter.length; k++) { const dd = distPl(ter[k], C); if (dd < D * 1.03) ter[k] = { x: ter[k].x + (D * 1.03 - dd) * 1.1, y: ter[k].y }; }
        if (sePisa(ter) || sePisa(dent) || sePisa(fuer)) continue;
        // 5. barras: la de arriba, partida a un pelo por DENTRO (que la cruza); la de abajo, del canto al tercero
        const xd = xEn(dent, yA)[0], xf = xEn(fuer, yA + mB + W * 0.05)[0]; if (xd == null || xf == null) continue;
        const barI = [{ x: xf - W * rng.range(0.4, 1.2), y: yA }, { x: xd - mB, y: yA }], barD = [{ x: xd + mB, y: yA }, { x: fw + fuera, y: yA }];
        const yG = fh * rng.range(0.8, 0.88), xt = xEn(ter, yG); if (!xt.length) continue; const barB = [{ x: fw + fuera, y: yG }, { x: max(...xt) + mB, y: yG }];
        hecho = [[C, 'centro'], [fuer, 'fuera'], [dent, 'dentro']]; if (conTer) hecho.push([ter, 'tercero']); if (barraA) hecho.push([barI, 'barraI'], [barD, 'barraD']); if (barraB && conTer) hecho.push([barB, 'barraB']); }
      if (hecho) { const espejo = espejoO;
        // (sin `sinCortos` aquí: fundir tramos cortos de un trazo DERIVADO lo sacaba de su paralela —el tercero quedaba a 0,97 W del centro
        //  en vez de a D, y la prueba final lo borraba en una obra de cada tres—; solo se quitan los puntos repetidos)
        const sinRep = pl => pl.filter((q, i) => i === 0 || hypot(q.x - pl[i - 1].x, q.y - pl[i - 1].y) > W * 0.05);
        hecho.forEach(([pl, nom]) => { if (espejo) pl = pl.map(q => ({ x: fw - q.x, y: q.y })); if (voltea) pl = pl.map(q => ({ x: q.x, y: fh - q.y })); const q = sinRep(pl); trazos.push({ pts: q, segs: segsDe(q), rel: 'hebra', nom, recta: nom.startsWith('barra') }); }); }
      // la prueba final: distancia según el ancho de CADA trazo (la fina pesa menos)
      const wDe = t => W * (t.wk || 1);
      cierraCabos(1.5, true);
      // (vuelta 174: sin migas. Con el haz volteado o reflejado, una barra entre el canto y el tercero podía quedarse en un taco de una banda.
      //  Lo que se ve en menos de 3 bandas, fuera. SALVO el trozo izquierdo de la barra de arriba —vuelta 175—: mide dos bandas y corona el
      //  haz EN EL CARTEL; la 174 lo borraba, y con él el modo `cartel` dejaba de ser el cartel.)
      for (let k = trazos.length - 1; k >= 0; k--) { const vis = muestrear(trazos[k].pts, W / 4).filter(q => q.x > 0 && q.y > 0 && q.x < fw && q.y < fh).length * W / 4; if (vis < W * 3 && trazos[k].nom !== 'barraI') trazos.splice(k, 1); }   // (lo que se VE dentro del pliego)
      for (let k = trazos.length - 1; k >= 0; k--) { const t = trazos[k]; if (t.pts.length > 2 && sePisa(t.pts)) { trazos.splice(k, 1); continue; }
        const ms = muestrear(t.pts, W / 4), nE = 5; let mal = false; for (let j = 0; j < trazos.length && !mal; j++) { if (j === k) continue; const u = trazos[j], dPar = wDe(t) / 2 + g + wDe(u) / 2; if (t.fina && u.contraFina || u.fina && t.contraFina) continue;   /* (ese par está construido a un pelo: mF) */
          // (cuando lo más cercano del otro es SU cabo, es él quien muere contra este: basta media anchura de este más g —el
          //  cabo que llega al pelo, de frente—. Sin esto, el costado de la barra veía el cabo del haz a W/2 + g y la borraba)
          const uA = u.pts[0], uZ = u.pts[u.pts.length - 1], cerca = (q, p) => hypot(q.x - p.x, q.y - p.y);
          for (let n = 0; n < ms.length; n++) { const q = ms[n], cabo = n < nE || n >= ms.length - nE; let d = Infinity; for (const sg of u.segs) d = min(d, pointSegDist(q.x, q.y, sg[0], sg[1], sg[2], sg[3]));
            const suCabo = min(cerca(q, uA), cerca(q, uZ)) < d + W * 0.6;
            if (d < (cabo ? W / 2 + g : dPar) * 0.97 && !(cabo && d >= (wDe(u) / 2 + g) * 0.97) && !(suCabo && d >= (wDe(t) / 2 + g) * 0.97)) { mal = true; break; } } }
        if (mal) trazos.splice(k, 1); } }
    // ── salida, con la forma del paseo ───────────────────────────────────────
    const ctx = { fw, fh, S, W, g, D, mg: S * MARGEN, trazos: [], gubAmp: 0, relleno: 1, halo: max(g, params.halo != null ? params.halo * W : g) };
    // EL CABO NO SE VA MÁS ALLÁ DEL SANGRADO (vuelta 119). Los haces que salen del pliego seguían rectos lo que hiciera falta
    // —algún cabo acababa a media hoja de distancia del canto—: no se ve, pero la regla de la familia es que un trazo se
    // sale solo hasta el sangrado declarado, y `obra.js` lo cantaba (98 de 487). Se recortan los DOS cabos contra el pliego
    // ensanchado en el sangrado; lo de en medio no se toca.
    { const mS = SANGRE * min(fw, fh) * 0.94 - W * 0.56, den = q => q.x >= -mS && q.y >= -mS && q.x <= fw + mS && q.y <= fh + mS;
      const corta = (a, b) => { let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (den({ x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m })) lo = m; else hi = m; } return { x: a.x + (b.x - a.x) * lo, y: a.y + (b.y - a.y) * lo }; };   // a dentro, b fuera
      for (const t of trazos) { if (t.ramas && t.ramas.length) continue; let p = t.pts, toca = false;
        while (p.length > 2 && !den(p[0]) && !den(p[1])) { p = p.slice(1); toca = true; } if (!den(p[0]) && den(p[1])) { p = [corta(p[1], p[0])].concat(p.slice(1)); toca = true; }
        while (p.length > 2 && !den(p[p.length - 1]) && !den(p[p.length - 2])) { p = p.slice(0, -1); toca = true; } if (!den(p[p.length - 1]) && den(p[p.length - 2])) { p = p.slice(0, -1).concat([corta(p[p.length - 2], p[p.length - 1])]); toca = true; }
        if (toca && p.length >= 2) { t.pts = p; t.segs = segsDe(p); } } }
    for (const t of trazos) { const hW = W * (t.wk || 1) * 0.6, fuera = t.pts.some(q => q.x < hW || q.y < hW || q.x > fw - hW || q.y > fh - hW);   /* (sangra quien toca el canto con su TINTA, no solo con su eje) */
      // (la anchura varía ±2 % por trazo; en la travesía, con el pelo a 0,04 W, eso se
      // comía medio canal, y aun ±0,5 % de una banda de 82 px es medio píxel por filo:
      // ahí la anchura es la misma en todos los trazos)
      ctx.trazos.push({ pts: t.pts, segs: t.segs, ramas: t.ramas || [], W: W * (t.wk || 1) * (TRAV || t.wk || O.gesto || O.bucle || O.tejido || O.cadena ? 1 : rng.range(0.98, 1.02)),   /* (sin temblor de anchura en los tipos de distancia común: ±2 % por trazo movía el hueco medio g) */ rel: t.rel, sangra: fuera, gubia: null, fin: 'hebra', celdas: 0, cruza: false, marco: t.rel === 'marco', caras: t.carasL || [null, null], recta: !!t.recta }); }
    holguras(ctx);
    const med = ctx.trazos.length ? medir(ctx.trazos, W, fw, fh) : { ojos: [], ocupacion: 0 };
    const pas = pasillos(ctx.trazos, W, D);
    let vert = 0, quiebros = 0; for (const t of ctx.trazos) { vert += t.pts.length; quiebros += max(0, t.pts.length - 2); }
    const Ls = ctx.trazos.map(t => largoDe(t.pts) / S).sort((a, b) => a - b), lMed = Ls.length ? Ls[Ls.length >> 1] : 0;
    // NADIE SUELTO (vuelta 136, nudo): cuántos trazos no van a un pelo de ningún otro en al menos anchura y media de su recorrido.
    let sueltos = 0; if (O.junto) for (const t of ctx.trazos) { let c = 0; for (const q of muestrear(t.pts, W / 2)) { let d = Infinity; for (const u of ctx.trazos) { if (u === t) continue; for (const sg of u.segs) { const v = pointSegDist(q.x, q.y, sg[0], sg[1], sg[2], sg[3]); if (v < d) d = v; } } if (d < D * 1.5) c++; } if (c * W / 2 < W * 1.5) sueltos++; }
    // EL PLIEGO ENTERO (vuelta 130, travesía): cuántas de las nueve casillas del pliego (3×3) pisa la tinta, y cuánto mide el trazo que manda.
    let pisa = 0, manda = Ls.length ? Ls[Ls.length - 1] : 0; if (O.brazos) { const cs = new Set(); for (const t of ctx.trazos) for (const q of muestrear(t.pts, W / 2)) if (q.x >= 0 && q.y >= 0 && q.x < fw && q.y < fh) cs.add(Math.floor(q.x / fw * 3) + 3 * Math.floor(q.y / fh * 3)); pisa = cs.size; }
    return { trazos: ctx.trazos, W, g, D, cerco: 0, patas: 0, masaN: 0, masa: med.ocupacion, objMasa: 0, mano: 1, ventanas: 0,
             pega: 1, recto: 0.6, vibF: 0, conc: 0, relleno: 1, relCount: { hebra: ctx.trazos.length }, vibra: false,
             pliego: O.brazos ? { pisa, manda, masa: med.ocupacion } : null, sueltos: O.junto ? sueltos : 0, cauce: !!O.cauce, papel, redQ, patasN, haces: O.cauce ? haces : 0, minTrazos: O.minTrazos || 0, maxTrazos: O.maxTrazos || 0, minHaces: O.minHaces || 0, gestoT: !!O.gesto || !!O.tejido || !!O.cadena, orto: false, travesia: TRAV, halo: ctx.halo, cierre: CIERRE_POR, rumbos: [0],
             modelo: 'hebra', pedidos: max(3, ctx.trazos.length), celdas: 0, cobertura: med.ocupacion, dbg: null, bordes: null, ladeo: 0, centros: 1,
             ojos: med.ojos, ocupacion: med.ocupacion, pasillos: pas.n, largoPas: pas.largo / W, vert, quiebros,
             largoMax: Ls.length ? Ls[Ls.length - 1] : 0, reparto: lMed > 0 ? Ls[Ls.length - 1] / lMed : 0,
             sangrados: ctx.trazos.filter(x => x.sangra).length };
  }

  function tramarCalco(rng, fw, fh, tipo, params) {
    const base = CALCOS[tipo] ? tipo : 'bloque';
    const calco = CALCOS[base];
    const S = min(fw, fh);
    const rr = (v) => rng.range(v[0], v[1]);
    const gam = params.canal ? params.canal : rng.range(GAMMA[0], GAMMA[1]);
    const conCruces = base === 'travesia';
    const sangra = base === 'travesia';
    // 1. los trazos del calco en unidades del calco
    let tr = calco.trazos.map(t => ({ pts: t.pts.map(q => ({ x: q[0], y: q[1] })), W: t.W }));
    const Ws = tr.map(t => t.W).sort((a, b) => a - b), Wmed = Ws[Ws.length >> 1], g = Wmed * gam;
    const crucesDe = T => { const cz = new Set(); const SS = T.map(t => segsDe(t.pts));
      for (let j = 0; j < T.length; j++) for (let k = j + 1; k < T.length; k++) if (SS[j].some(a => SS[k].some(b => !!corteDe(a, b)))) cz.add(j * 4096 + k); return cz; };
    const cruces0 = conCruces ? crucesDe(tr) : new Set();
    // 2. simetrías y giro de la obra entera
    const bb = () => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const t of tr) for (const q of t.pts) { x0 = min(x0, q.x); y0 = min(y0, q.y); x1 = max(x1, q.x); y1 = max(y1, q.y); } return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; };
    const b0 = bb();
    if (rng.bool(0.5)) for (const t of tr) for (const q of t.pts) q.x = 2 * b0.cx - q.x;
    if (rng.bool(0.3)) for (const t of tr) for (const q of t.pts) q.y = 2 * b0.cy - q.y;
    const pGiro = sangra ? 0 : (fw > fh * 1.1 ? 0.7 : fw * 1.1 < fh ? 0.1 : 0.3);
    if (rng.bool(pGiro)) for (const t of tr) for (const q of t.pts) { const x = q.x - b0.cx, y = q.y - b0.cy; q.x = b0.cx - y; q.y = b0.cy + x; }
    const th = rng.range(-5, 5) * RAD, sx = rng.range(0.92, 1.08);
    for (const t of tr) for (const q of t.pts) { const x = (q.x - b0.cx) * sx, y = q.y - b0.cy; q.x = b0.cx + x * Math.cos(th) - y * Math.sin(th); q.y = b0.cy + x * Math.sin(th) + y * Math.cos(th); }
    // 3. quitar trazos, entre el 70 % más corto
    const quitados = new Set();
    const nq = params.trazos ? max(0, tr.length - params.trazos) : rng.int(1, base === 'travesia' ? 2 : 4);
    const porLargo = tr.map((t, i) => [largoDe(t.pts), i]).sort((a, b) => a[0] - b[0]).slice(0, max(1, Math.round(tr.length * 0.7))).map(x => x[1]);
    for (let k = 0; k < nq && porLargo.length; k++) quitados.add(porLargo.splice(rng.int(0, porLargo.length - 1), 1)[0]);
    const idx = tr.map((t, i) => i);
    for (const t of tr) t.segs = segsDe(t.pts);
    // LO QUE EL TRAZADOR DEJÓ MONTADO, FUERA: el calco trae algún fragmento corto
    // tumbado sobre otro trazo (una astilla del esqueleto). De cada par que se pisa
    // sin cruzarse, se retira el más corto (solape.js lo cantó, 17 de 60).
    for (let i = 0; i < tr.length; i++) for (let j = 0; j < tr.length; j++) { if (i === j || quitados.has(i) || quitados.has(j)) continue;
      const a = min(i, j), c = max(i, j); if (cruces0.has(a * 4096 + c)) continue;
      const Wij = (tr[i].W + tr[j].W) / 2; let toca = false;
      for (const s1 of tr[i].segs) { for (const s2 of tr[j].segs) if (segSegDist(s1, s2) < Wij * 0.6 && anguloEntre(s1, s2) < CRUCE_MIN) { toca = true; break; } if (toca) break; }
      if (toca) quitados.add(largoDe(tr[i].pts) < largoDe(tr[j].pts) ? i : j); }
    const cabe = (i, pts) => { const sg = segsDe(pts);
      for (const j of idx) { if (j === i || quitados.has(j)) continue; const a = min(i, j), c = max(i, j); if (cruces0.has(a * 4096 + c)) continue;
        const D = (tr[i].W + tr[j].W) / 2 + g; for (const s1 of sg) for (const s2 of tr[j].segs) if (segSegDist(s1, s2) < D * 0.97) return false; }
      return true; };
    const puntoCabe = (i, q) => { for (const j of idx) { if (j === i || quitados.has(j)) continue; const a = min(i, j), c = max(i, j); if (cruces0.has(a * 4096 + c)) continue;
        const Dp = tr[j].W / 2 + g; for (const s2 of tr[j].segs) if (pointSegDist(q.x, q.y, s2[0], s2[1], s2[2], s2[3]) < Dp * 0.97) return false; } return true; };
    // 3b. los cabos del calco, recortados al canal (el trazador alarga cada cabo media anchura)
    for (const i of idx) { if (quitados.has(i)) continue; const t = tr[i];
      for (const lado of [0, 1]) { const pts = lado ? t.pts : t.pts.slice().reverse(); const a = pts[pts.length - 2], e = pts[pts.length - 1];
        if (puntoCabe(i, e)) continue;
        let lo = 0, hi = 1; for (let k = 0; k < 10; k++) { const m = (lo + hi) / 2; const q = { x: e.x + (a.x - e.x) * m, y: e.y + (a.y - e.y) * m }; if (puntoCabe(i, q)) hi = m; else lo = m; }
        const L = hypot(e.x - a.x, e.y - a.y); const m = min(hi, t.W / L);
        pts[pts.length - 1] = { x: e.x + (a.x - e.x) * m, y: e.y + (a.y - e.y) * m }; t.pts = lado ? pts : pts.reverse(); t.segs = segsDe(t.pts); } }
    // 4. cabos: alargar o acortar el último tramo; si al alargar no cabe, hasta donde cabe
    for (const i of idx) { if (quitados.has(i)) continue; const t = tr[i];
      for (const lado of [0, 1]) { if (!rng.bool(0.5)) continue;
        const pts = lado ? t.pts : t.pts.slice().reverse(); const a = pts[pts.length - 2], e = pts[pts.length - 1];
        const u = rng.range(0.6, 1.6); const e2 = { x: a.x + (e.x - a.x) * u, y: a.y + (e.y - a.y) * u };
        const prueba = q => puntoCabe(i, q) && cabe(i, pts.slice(0, -1).concat([q]))
                            && (sangra || (q.x > -0.02 && q.y > -0.02 && q.x < calco.w + 0.02 && q.y < calco.h + 0.02));
        let fin = e2; if (u > 1 && !prueba(e2)) { let lo = 1, hi = u; for (let k = 0; k < 10; k++) { const m = (lo + hi) / 2; const q = { x: a.x + (e.x - a.x) * m, y: a.y + (e.y - a.y) * m }; if (prueba(q)) lo = m; else hi = m; } fin = { x: a.x + (e.x - a.x) * lo, y: a.y + (e.y - a.y) * lo }; }
        pts[pts.length - 1] = fin; t.pts = lado ? pts : pts.reverse(); t.segs = segsDe(t.pts); } }
    // 4b. redoblar: la cola gira alrededor de un codo (±18°) si cabe
    for (const i of idx) { if (quitados.has(i)) continue; const t = tr[i]; if (t.pts.length < 3 || !rng.bool(0.6)) continue;
      const k = rng.int(1, t.pts.length - 2); const ang = rng.range(-18, 18) * RAD; const piv = t.pts[k]; const cola = rng.bool(0.5);
      const old = t.pts.map(q => ({ x: q.x, y: q.y }));
      for (let m = 0; m < t.pts.length; m++) { if (cola ? m <= k : m >= k) continue; const q = t.pts[m]; const x = q.x - piv.x, y = q.y - piv.y; q.x = piv.x + x * Math.cos(ang) - y * Math.sin(ang); q.y = piv.y + x * Math.sin(ang) + y * Math.cos(ang); }
      t.segs = segsDe(t.pts); if (!cabe(i, t.pts)) { t.pts = old; t.segs = segsDe(t.pts); } }
    // 4c. mover el trazo entero hasta 0,6 W, si cabe
    for (const i of idx) { if (quitados.has(i)) continue; const t = tr[i]; if (!rng.bool(0.5)) continue;
      const a = rng.range(0, 360) * RAD, d = rng.range(0.2, 0.6) * t.W; const old = t.pts.map(q => ({ x: q.x, y: q.y }));
      for (const q of t.pts) { q.x += Math.cos(a) * d; q.y += Math.sin(a) * d; } t.segs = segsDe(t.pts); if (!cabe(i, t.pts)) { t.pts = old; t.segs = segsDe(t.pts); } }
    // 5. temblor de vértices (±0,12 W por la normal), revertido si rompe el canal
    for (const i of idx) { if (quitados.has(i)) continue; const t = tr[i];
      for (let k = 0; k < t.pts.length; k++) { const q = t.pts[k]; const a = t.pts[max(0, k - 1)], c = t.pts[min(t.pts.length - 1, k + 1)]; const tx = c.x - a.x, ty = c.y - a.y, tm = hypot(tx, ty) || 1e-9;
        const d = rng.range(-0.12, 0.12) * t.W; const old = { x: q.x, y: q.y }; q.x -= ty / tm * d; q.y += tx / tm * d; t.segs = segsDe(t.pts);
        if (!cabe(i, t.pts)) { q.x = old.x; q.y = old.y; t.segs = segsDe(t.pts); } } }
    // 6. acompañantes nuevos (1–3): el desplazado de una sección, por el lado libre
    const nuevos = rng.int(1, 3);
    for (let n = 0; n < nuevos; n++) {
      for (let t2 = 0; t2 < 20; t2++) { const i = rng.int(0, tr.length - 1); if (quitados.has(i)) continue; const t = tr[i];
        const Wn = t.W * rng.range(0.85, 1.1); const Dn = (t.W + Wn) / 2 + g; const lado = rng.bool(0.5) ? 1 : -1;
        const fr = rng.range(0.4, 1), a0 = rng.range(0, 1 - fr); const L = largoDe(t.pts);
        const sub = []; let acc = 0;
        for (let k = 0; k < t.pts.length - 1; k++) { const a = t.pts[k], c = t.pts[k + 1]; const l = hypot(c.x - a.x, c.y - a.y);
          const s0 = max(0, (a0 * L - acc) / l), s1 = min(1, ((a0 + fr) * L - acc) / l); if (s1 > s0) { if (!sub.length) sub.push({ x: a.x + (c.x - a.x) * s0, y: a.y + (c.y - a.y) * s0 }); sub.push({ x: a.x + (c.x - a.x) * s1, y: a.y + (c.y - a.y) * s1 }); } acc += l; }
        if (sub.length < 2) continue;
        const q = sub.map((pt, k) => { const a = sub[max(0, k - 1)], c = sub[min(sub.length - 1, k + 1)]; const tx = c.x - a.x, ty = c.y - a.y, tm = hypot(tx, ty) || 1e-9; return { x: pt.x - ty / tm * Dn * lado, y: pt.y + tx / tm * Dn * lado }; });
        const ni = tr.length; const cand = { pts: q, W: Wn, segs: segsDe(q) }; tr.push(cand); idx.push(ni);
        const ok = [];
        for (let k = 0; k < q.length - 1; k++) { const sg = [q[k].x, q[k].y, q[k + 1].x, q[k + 1].y]; let bien = true;
          for (const j of idx) { if (j === ni || j === i || quitados.has(j)) continue; const Dj = (Wn + tr[j].W) / 2 + g; for (const s2 of tr[j].segs) if (segSegDist(sg, s2) < Dj * 0.97) { bien = false; break; } if (!bien) break; }
          if (bien) { if (!ok.length) ok.push(q[k]); ok.push(q[k + 1]); } else if (ok.length >= 2) break; else ok.length = 0; }
        if (ok.length >= 2 && largoDe(ok) >= Wn * 2.5) { cand.pts = ok; cand.segs = segsDe(ok); break; }
        tr.pop(); idx.pop(); } }
    // LIMPIEZA FINAL, por la regla del autor: ningún par se pisa sin cruzarse. Lo que
    // las mutaciones hayan dejado montado (un acompañante que se dobla sobre sí
    // mismo en una esquina cóncava, un cabo alargado de más), se retira: de cada par
    // que se pisa sin cruce, el más corto; y todo trazo que se corta a sí mismo.
    for (let i = 0; i < tr.length; i++) { if (quitados.has(i)) continue; const sg = tr[i].segs;
      let corta = false; for (let a2 = 0; a2 < sg.length && !corta; a2++) for (let b2 = a2 + 2; b2 < sg.length; b2++) if (corteDe(sg[a2], sg[b2])) { corta = true; break; }
      if (corta) quitados.add(i); }
    for (let i = 0; i < tr.length; i++) for (let j = i + 1; j < tr.length; j++) { if (quitados.has(i) || quitados.has(j)) continue;
      if (cruces0.has(i * 4096 + j)) continue; const Wij = (tr[i].W + tr[j].W) / 2; let toca = false;
      for (const s1 of tr[i].segs) { for (const s2 of tr[j].segs) if (segSegDist(s1, s2) < Wij * 0.6 && anguloEntre(s1, s2) < CRUCE_MIN) { toca = true; break; } if (toca) break; }
      if (toca) quitados.add(largoDe(tr[i].pts) < largoDe(tr[j].pts) ? i : j); }
    const vivos = tr.filter((t, i) => !quitados.has(i));
    // 7. encuadre: dentro del pliego con margen (recinto, bloque) o a sangre (travesía)
    const m = MARGEN * S;
    let Sc, ox, oy;
    if (sangra) { Sc = max(fw / calco.w, fh / calco.h) * 0.94; ox = (fw - calco.w * Sc) / 2 + rng.range(-0.03, 0.03) * S; oy = (fh - calco.h * Sc) / 2 + rng.range(-0.03, 0.03) * S; }
    else { const b = bb.call(null); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const t of vivos) for (const q of t.pts) { x0 = min(x0, q.x); y0 = min(y0, q.y); x1 = max(x1, q.x); y1 = max(y1, q.y); }
      x0 -= Wmed / 2; y0 -= Wmed / 2; x1 += Wmed / 2; y1 += Wmed / 2;
      const conc = params.concentra != null ? params.concentra : rng.range(0.55, 0.8);
      const lleno = 1 - 0.2 * conc;    // 1 = toda la caja útil; con conc alta, algo menos
      Sc = min((fw - 2 * m) / (x1 - x0), (fh - 2 * m) / (y1 - y0)) * lleno;
      const libreX = fw - (x1 - x0) * Sc, libreY = fh - (y1 - y0) * Sc;
      ox = (libreX / 2) + rng.range(-0.25, 0.25) * libreX - x0 * Sc; oy = (libreY / 2) + rng.range(-0.25, 0.25) * libreY - y0 * Sc; }
    const W = Wmed * Sc, gS = g * Sc, D = W + gS;
    // EL CALCO EXIGE HALO. El trazador deja pares de ejes a 0,8 D —no promete la
    // regla geométrica— y el canal lo fabrica el halo al pintar; sin él las tintas
    // se fundirían. Así que aquí el halo nunca baja de g, pida lo que pida el panel.
    const ctx = { fw, fh, S, W, g: gS, D, mg: m, trazos: [], gubAmp: params.gubia != null ? params.gubia : (rng.bool(P_GUBIA) ? rng.range(GUB_AMP[0], GUB_AMP[1]) : 0), relleno: 1,
                  halo: max(gS, params.halo != null ? params.halo * W : gS) };
    for (const t of vivos) {
      const pts = t.pts.map(q => ({ x: ox + q.x * Sc, y: oy + q.y * Sc }));
      const fuera = pts.some(q => q.x < 0 || q.y < 0 || q.x > fw || q.y > fh);
      ctx.trazos.push({ pts, segs: segsDe(pts), W: t.W * Sc, rel: 'calco', sangra: fuera, cruza: false, gubia: gubiaDe(rng, ctx), fin: 'calco' });
    }
    paralelizar(ctx, gS, (params.captura != null ? params.captura : CAPTURA) * W);
    holguras(ctx);
    const med = ctx.trazos.length ? medir(ctx.trazos, W, fw, fh) : { ojos: [], ocupacion: 0 };
    const pas = pasillos(ctx.trazos, W, D);
    let vert = 0, quiebros = 0;
    for (const t of ctx.trazos) { vert += t.pts.length; quiebros += max(0, t.pts.length - 2); }
    const Ls = ctx.trazos.map(t => largoDe(t.pts) / S).sort((a, b) => a - b);
    const lMed = Ls.length ? Ls[Ls.length >> 1] : 0;
    return { trazos: ctx.trazos, W, g: gS, D, cerco: 0, patas: 0, masaN: 0, masa: med.ocupacion, objMasa: 0, mano: 0, ventanas: 0,
             pega: 1, recto: 0.5, vibF: 0, conc: 0, relleno: 1, relCount: { calco: ctx.trazos.length }, vibra: false,
             orto: false, travesia: sangra, halo: ctx.halo, cierre: CIERRE_POR, rumbos: [0],
             modelo: 'calco', calco: base, pedidos: ctx.trazos.length,
             ojos: med.ojos, ocupacion: med.ocupacion, pasillos: pas.n, largoPas: pas.largo / W, vert, quiebros,
             largoMax: Ls.length ? Ls[Ls.length - 1] : 0, reparto: lMed > 0 ? Ls[Ls.length - 1] / lMed : 0,
             sangrados: ctx.trazos.filter(x => x.sangra).length };
  }

  // ── EL MODELO LÍNEA (diciembre de 2026): la subfamilia abierta ───────────────
  // No sale de ningún calco. Es una gramática propia, escrita con reglas y no con
  // ejes ajenos: banda fina, mucho aire, y como mucho ocho trazos largos.
  //   1. EL RECINTO: un trazo que entra, rodea un vacío grande y vuelve a morir
  //      con la boca a un pelo de su propio arranque. El vacío manda.
  //   2. LOS SEGUIDORES: nacen a un pelo de un tramo ya puesto, lo acompañan una
  //      parte del recorrido y luego se sueltan en una pata con el cabo al aire.
  //   3. LAS BOCAS: trazos que nacen a escuadra contra un cuerpo —por fuera, una
  //      pata; por dentro, un muñón— y se van.
  // Todo a eje con la hoja, con el desvío del pulso y nada más. La regla es la de
  // siempre y es la única: entre dos tintas el blanco mide g, nunca menos.
  function tramarLinea(rng, fw, fh, tipo, params) {
    const S = min(fw, fh), rr = (a, b) => rng.range(a, b), PI = Math.PI;
    const W = S * (params.ancho ? W_MAX * params.ancho : rr(0.034, 0.046));
    const g = W * (params.canal ? params.canal : rr(0.10, 0.15)), D = W + g, quiero = W / 2 + g;
    const mg = S * 0.07, trazos = [];
    const dSegs = (x, y, segs) => { let d = Infinity; for (const s of segs) { const v = pointSegDist(x, y, s[0], s[1], s[2], s[3]); if (v < d) d = v; } return d; };
    // la validez de un trazo nuevo: a D de todos, salvo la boca contra su anfitrión
    // (que va a W/2 + g: el pelo), dentro del margen, y sin rozarse a sí mismo
    const vale = (pts, boca, selfBoca) => {
      const ms = muestrear(pts, W / 5); let s = 0; const ac = [0];
      for (let i = 1; i < ms.length; i++) { s += hypot(ms[i].x - ms[i - 1].x, ms[i].y - ms[i - 1].y); ac.push(s); }
      for (let i = 0; i < ms.length; i++) { const q = ms[i];
        if (q.x < mg || q.y < mg || q.x > fw - mg || q.y > fh - mg) return false;
        for (let j = 0; j < trazos.length; j++) { const d = dSegs(q.x, q.y, trazos[j].segs);
          if (boca && boca.host === j && (boca.fin ? s - ac[i] : ac[i]) < W * 0.75) { if (d < quiero * 0.97) return false; }
          else if (d < D * 0.99) return false; }
        for (let k = 0; k < i; k++) { if (ac[i] - ac[k] < D * 2.6) break;
          const d = hypot(q.x - ms[k].x, q.y - ms[k].y);
          if (selfBoca && s - ac[i] < W * 0.75) { if (d < quiero * 0.97) return false; } else if (d < D * 0.99) return false; } }
      return true; };
    const pon = (pts, rel) => { trazos.push({ pts, segs: segsDe(pts), rel }); return trazos.length - 1; };
    const dentroPoli = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { if ((P[i].y > y) !== (P[j].y > y) && x < (P[j].x - P[i].x) * (y - P[i].y) / (P[j].y - P[i].y) + P[i].x) c = !c; } return c; };
    // el desplazado de una polilínea, a distancia d (signo = lado)
    const desplaza = (pl, d) => { const out = [];
      for (let i = 0; i < pl.length; i++) { const a = pl[max(0, i - 1)], b = pl[i], c = pl[min(pl.length - 1, i + 1)];
        let u1x = b.x - a.x, u1y = b.y - a.y, u2x = c.x - b.x, u2y = c.y - b.y; let l1 = hypot(u1x, u1y), l2 = hypot(u2x, u2y);
        if (l1 < 1e-9) { u1x = u2x; u1y = u2y; l1 = l2; } if (l2 < 1e-9) { u2x = u1x; u2y = u1y; l2 = l1; }
        const n1x = -u1y / l1, n1y = u1x / l1, n2x = -u2y / l2, n2y = u2x / l2, cs = n1x * n2x + n1y * n2y;
        const fuera = (u1x * u2y - u1y * u2x) * d < 0;                       // el desplazado va por el lado de fuera del codo
        if (cs < 0.6 && fuera) { out.push({ x: b.x + n1x * d + u1x / l1 * abs(d) * 0.35, y: b.y + n1y * d + u1y / l1 * abs(d) * 0.35 }, { x: b.x + n2x * d - u2x / l2 * abs(d) * 0.35, y: b.y + n2y * d - u2y / l2 * abs(d) * 0.35 }); continue; }
        let mx = n1x + n2x, my = n1y + n2y; const ml = hypot(mx, my) || 1e-9; mx /= ml; my /= ml;
        const k = min(1.8, 1 / max(0.3, mx * n1x + my * n1y)); out.push({ x: b.x + mx * d * k, y: b.y + my * d * k }); }
      return out; };
    const sub = (pl, s0, s1) => { const ms = muestrear(pl, W / 4); let s = 0; const r = [];
      for (let i = 0; i < ms.length; i++) { if (i) s += hypot(ms[i].x - ms[i - 1].x, ms[i].y - ms[i - 1].y); if (s >= s0 && s <= s1) r.push({ x: ms[i].x, y: ms[i].y }); }
      return r.length >= 2 ? simplificar(r) : null; };
    // la pata: desde p, con rumbo a, de uno a tres tramos que derivan hacia `meta`
    const pata = (p, a, meta, n, lmin, lmax) => { const pts = []; let x = p.x, y = p.y, h = a;
      for (let i = 0; i < n; i++) { const L = W * rr(lmin, lmax); x += Math.cos(h) * L; y += Math.sin(h) * L; pts.push({ x, y });
        let dif = meta - h; while (dif > PI) dif -= 2 * PI; while (dif < -PI) dif += 2 * PI;
        h += dif * rr(0.45, 0.9) + (i % 2 ? -1 : 1) * rr(0.15, 0.5); }
      return pts; };

    // 1 · EL RECINTO
    const lado = rng.bool(0.5) ? -1 : 1;                       // a qué lado cae el vacío
    const zw = fw * rr(0.60, 0.76), zh = fh * rr(0.52, 0.70);
    const zx = fw / 2 + rr(-0.05, 0.05) * fw, zy = fh / 2 + rr(-0.06, 0.03) * fh;
    const rw = zw * rr(0.40, 0.62), rh = zh * rr(0.42, 0.74);
    const rcx = zx + lado * (zw - rw) * rr(0.30, 0.5), rcy = zy - (zh - rh) * rr(0.1, 0.5);
    let poli = null;
    for (let it = 0; it < 60 && !poli; it++) {
      // la caja, a eje, con cada esquina movida por el pulso, y en uno a tres lados un
      // vértice de más que mete o saca el lado: de cinco a siete lados, ninguno igual.
      const j = () => rr(-0.13, 0.13), X0 = rcx - rw / 2, X1 = rcx + rw / 2, Y0 = rcy - rh / 2, Y1 = rcy + rh / 2;
      const C = [{ x: X0 + j() * rw, y: Y0 + j() * rh }, { x: X1 + j() * rw, y: Y0 + j() * rh }, { x: X1 + j() * rw, y: Y1 + j() * rh }, { x: X0 + j() * rw, y: Y1 + j() * rh }];
      if (lado > 0) { const t = C[0]; C[0] = C[1]; C[1] = t; const u = C[2]; C[2] = C[3]; C[3] = u; }
      const lazo = []; let extra = rng.int(1, 3);
      for (let i = 0; i < 4; i++) { const a = C[i], b = C[(i + 1) % 4]; lazo.push(a);
        if (i < 3 && extra > 0 && rng.bool(0.7)) { extra--; const t = rr(0.25, 0.75), nx = -(b.y - a.y), ny = b.x - a.x, k = (rng.bool(0.5) ? 1 : -1) * rr(0.08, 0.2);
          lazo.push({ x: a.x + (b.x - a.x) * t + nx * k, y: a.y + (b.y - a.y) * t + ny * k }); } }
      // la entrada: el primer tramo viene de fuera y pasa por la primera esquina
      const a = lazo[0], b = lazo[1], ux = (b.x - a.x), uy = (b.y - a.y), ul = hypot(ux, uy), ex = rr(2.5, 7) * W;
      const ent = { x: a.x - ux / ul * ex + rr(-0.5, 0.5) * W, y: a.y - uy / ul * ex + rr(-1.2, 1.2) * W };
      // el cierre: el último tramo vuelve hacia el arranque y se para a un pelo
      const z = lazo[lazo.length - 1], vx = a.x - z.x, vy = a.y - z.y, vl = hypot(vx, vy);
      const fin = { x: a.x - vx / vl * quiero * 1.02, y: a.y - vy / vl * quiero * 1.02 };
      const pts = [ent, ...lazo, fin];
      if (vale(pts, null, true)) { pon(pts, 'recinto'); poli = lazo; }
    }
    if (!poli) return null;
    const cen = { x: rcx, y: rcy };

    // 2 · LOS SEGUIDORES: de dos a cuatro, encadenados
    const nSeg = params.trazos ? max(1, params.trazos - 3) : rng.int(2, 4);
    for (let k = 0, puestos = 0; k < 90 && puestos < nSeg; k++) {
      const hi = puestos === 0 ? 0 : (rng.bool(0.65) ? trazos.length - 1 : rng.int(0, trazos.length - 1)), host = trazos[hi];
      if (host.rel === 'boca') continue;
      const L = largoDe(host.pts), fr = rr(0.22, 0.5), s0 = rr(0.05, 0.9 - fr) * L, tramo = sub(host.pts, s0, s0 + fr * L);
      if (!tramo) continue;
      for (const sg of rng.bool(0.5) ? [1, -1] : [-1, 1]) {
        let cuerpo = desplaza(tramo, sg * D * 1.01);
        if (hi === 0 && dentroPoli(cuerpo[cuerpo.length >> 1].x, cuerpo[cuerpo.length >> 1].y, poli)) continue;   // por fuera del vacío
        if (rng.bool(0.5)) cuerpo = cuerpo.slice().reverse();
        const e = cuerpo[cuerpo.length - 1], p = cuerpo[cuerpo.length - 2], h = Math.atan2(e.y - p.y, e.x - p.x);
        // la pata deriva hacia abajo y hacia fuera del recinto
        const fuera = Math.atan2(e.y - cen.y, e.x - cen.x), meta = rng.bool(0.6) ? PI / 2 + rr(-0.35, 0.35) : fuera + rr(-0.4, 0.4);
        const pts = simplificar([...cuerpo, ...pata(e, h + rr(-0.5, 0.5), meta, rng.int(2, 3), 3.5, 8)]);
        if (largoDe(pts) < W * 7 || !vale(pts, null, false)) continue;
        pon(pts, 'seguidor'); puestos++; break; }
    }

    // 3 · LAS BOCAS: una o dos patas por fuera, y a veces un muñón por dentro
    const boca = (dentro) => { for (let k = 0; k < 60; k++) {
        const hi = dentro ? 0 : rng.int(0, trazos.length - 1), host = trazos[hi]; if (host.rel === 'boca') continue;
        const ms = muestrear(host.pts, W / 2); if (ms.length < 8) continue; const i = rng.int(3, ms.length - 4), q = ms[i], r = ms[i + 1];
        const tx = r.x - q.x, ty = r.y - q.y, tl = hypot(tx, ty) || 1e-9; let nx = -ty / tl, ny = tx / tl;
        const ins = dentroPoli(q.x + nx * D, q.y + ny * D, poli); if (ins !== dentro) { nx = -nx; ny = -ny; }
        if (dentroPoli(q.x + nx * D, q.y + ny * D, poli) !== dentro) continue;
        const p0 = { x: q.x + nx * quiero * 1.02, y: q.y + ny * quiero * 1.02 }, h = Math.atan2(ny, nx);
        const pts = dentro ? [p0, ...pata(p0, h, h + rr(-0.5, 0.5), rng.int(1, 2), 1.6, 3.2)]
                           : [p0, ...pata(p0, h, rng.bool(0.6) ? PI / 2 : h, rng.int(2, 3), 3.5, 8)];
        if (!vale(pts, { host: hi, fin: false }, false)) continue;
        pon(pts, 'boca'); return true; } return false; };
    const nBoc = rng.int(1, 2); for (let i = 0; i < nBoc && trazos.length < 8; i++) boca(false);
    if (rng.bool(0.6) && trazos.length < 8) boca(true);

    // ── salida, con la forma de la hebra ─────────────────────────────────────
    const ctx = { fw, fh, S, W, g, D, mg: S * MARGEN, trazos: [], gubAmp: 0, relleno: 1, halo: max(g, params.halo != null ? params.halo * W : g) };
    for (const t of trazos) ctx.trazos.push({ pts: t.pts, segs: t.segs, ramas: [], W, rel: t.rel, sangra: false, gubia: null, fin: 'linea', celdas: 0, cruza: false, marco: false, caras: [null, null] });
    holguras(ctx);
    const med = medir(ctx.trazos, W, fw, fh), pas = pasillos(ctx.trazos, W, D);
    let vert = 0, quiebros = 0; for (const t of ctx.trazos) { vert += t.pts.length; quiebros += max(0, t.pts.length - 2); }
    const Ls = ctx.trazos.map(t => largoDe(t.pts) / S).sort((a, b) => a - b), lMed = Ls[Ls.length >> 1];
    return { trazos: ctx.trazos, W, g, D, cerco: 1, patas: 0, masaN: 0, masa: med.ocupacion, objMasa: 0, mano: 1, ventanas: 1,
             pega: 1, recto: 0.6, vibF: 0, conc: 0, relleno: 1, relCount: { linea: ctx.trazos.length }, vibra: false,
             orto: true, travesia: false, halo: ctx.halo, cierre: CIERRE_POR, rumbos: [0],
             modelo: 'linea', pedidos: 4, celdas: 0, cobertura: med.ocupacion, dbg: null, bordes: null, ladeo: 0, centros: 1,
             ojos: med.ojos, ocupacion: med.ocupacion, pasillos: pas.n, largoPas: pas.largo / W, vert, quiebros,
             largoMax: Ls[Ls.length - 1], reparto: lMed > 0 ? Ls[Ls.length - 1] / lMed : 0, sangrados: 0 };
  }

  function tramarLibre(rng, fw, fh, tipo, params) {
    // (vuelta 127) los tipos nuevos no traen receta para el modelo libre —es el antiguo, solo de laboratorio y de la batería
    // `sin-halo`—: caía con un error en tres de cada cuatro obras desde que el sorteo los incluye. Usan la del bloque.
    const t0 = TIPOS[tipo], t = t0.libre && t0.libre.ancho ? t0 : Object.assign({}, t0, { libre: TIPOS.bloque.libre, ejes: TIPOS.bloque.ejes, w: TIPOS.bloque.w, reja: TIPOS.bloque.reja, n: TIPOS.bloque.n, cerco: TIPOS.bloque.cerco }), lb = t.libre, ej = t.ejes || {};
    const S = min(fw, fh);
    const rr = (v, def) => rng.range((v || def)[0], (v || def)[1]);
    const W = params.ancho ? S * W_MAX * params.ancho : S * rr(lb.ancho);
    const gam = params.canal ? params.canal : rng.range(GAMMA[0], GAMMA[1]);
    const g = W * gam, D = W + g;
    const pega  = params.pega  != null ? params.pega  : lb.pega;
    const recto = params.recto != null ? params.recto : 0.5;
    const conc  = params.concentra != null ? params.concentra : rr(ej.conc, CONC);
    const sangra = params.sangra != null ? params.sangra > 0 : lb.sangra;
    const pCruza = params.cruza != null ? params.cruza : lb.cruza;
    const maxGiros = params.giros != null ? params.giros : 99;
    const mano = params.mano != null ? params.mano : rr(lb.mano, [0.3, 0.8]);
    const gubAmp = params.gubia != null ? params.gubia
                 : (rng.bool(P_GUBIA) ? rng.range(GUB_AMP[0], GUB_AMP[1]) * (0.5 + mano) : 0);
    // LA OBRA SE DETIENE POR COBERTURA, no por cuenta de trazos: un porcentaje
    // variable del lienzo en tinta (el autor: «se va completando hasta rellenar un %
    // variable del canvas»). La zona sale de ahí: la masa de la familia tiene en
    // torno a la mitad de tinta, así que el lado de la zona es la raíz del doble.
    const cobertura = params.cobertura != null ? params.cobertura : rr(lb.cobertura || [0.18, 0.4]);
    const zf = sangra ? rr(lb.zona) : clamp(Math.sqrt(cobertura / 0.5) * (1.15 - 0.3 * conc), 0.3, 1 - 2 * MARGEN);
    const zw = zf * fw, zh = zf * fh;
    const m = MARGEN * S + W / 2, lado = lb.lado != null ? lb.lado : 1;
    const zx0 = sangra ? (fw - zw) / 2 : m + rng.range(0, max(0, fw - 2 * m - zw)) * lado;
    const zy0 = sangra ? (fh - zh) / 2 : m + rng.range(0, max(0, fh - 2 * m - zh));
    const zona = { x0: zx0, y0: zy0, x1: zx0 + zw, y1: zy0 + zh };
    // la zona es blanda: el trazo puede asomar media anchura, no es una pared
    const hz = W * 0.5;
    const dentro = p => p.x >= zona.x0 - hz && p.x <= zona.x1 + hz && p.y >= zona.y0 - hz && p.y <= zona.y1 + hz;
    // en la travesía el papel es la zona, y el trazo lo atraviesa: ha salido cuando
    // está a más de una anchura fuera del pliego
    const salido = p => p.x < -W || p.y < -W || p.x > fw + W || p.y > fh + W;
    const ctx = { fw, fh, S, W, g, D, mg: S * MARGEN, trazos: [], gubAmp, relleno: 1,
                  halo: params.halo != null ? params.halo * W : g };
    const tope = params.trazos ? params.trazos : (sangra ? rng.int(lb.n[0], lb.n[1]) : 40);
    const tinta = () => ctx.trazos.reduce((a, t) => a + largoDe(t.pts) * W, 0) / (fw * fh);
    // EL COMPAÑERO SE SOLAPA. El canal no se prohíbe, se fabrica: el acompañante va
    // a W + g − SOLAPE·W de eje a eje, y el halo del de encima corta el pelo exacto.
    // Así el blanco mide g aunque la gubia adelgace el trazo: lo que separa es el
    // corte, no la suma de dos anchuras.
    // (sin halo no hay quien corte el pelo: entonces el acompañante va a D, como todos)
    const DC = ctx.halo > 0 ? D - W * SOLAPE : D;
    // y la tolerancia de «cabe»: con halo un 2 % de holgura (el pelo lo corta él);
    // sin halo la regla es exacta sobre los ejes, que es lo que mide canal.js
    const TOL = ctx.halo > 0 ? 0.98 : 1 - 1e-6;
    // ¿cabe un tramo nuevo? A D de todo lo que no sea su compañero ni su cruce,
    // y a D de los tramos no contiguos del propio trazo.
    const cabeSeg = (a, b, propios, companero, cruceCon) => {
      const sg = [a.x, a.y, b.x, b.y];
      for (let i = 0; i + 2 < propios.length; i++) {   // los contiguos son el codo
        const q = propios[i];
        if (segSegDist(sg, [q.x, q.y, propios[i + 1].x, propios[i + 1].y]) < D * TOL) return false;
      }
      for (let k = 0; k < ctx.trazos.length; k++) {
        if (k === cruceCon) continue;
        const o = ctx.trazos[k];
        const tol = (k === companero ? DC : D) * TOL;
        for (const q of o.segs) if (segSegDist(sg, q) < tol) return false;
      }
      return true;
    };
    // hasta dónde cabe un tramo que no cabe entero: se acorta hasta que cabe (cabo
    // contra un cuerpo), por bisección
    const hastaDonde = (a, b, propios, companero, cruceCon) => {
      let lo = 0, hi = 1;
      for (let i = 0; i < 10; i++) { const mid = (lo + hi) / 2; const q = { x: a.x + (b.x - a.x) * mid, y: a.y + (b.y - a.y) * mid }; if (cabeSeg(a, q, propios, companero, cruceCon)) lo = mid; else hi = mid; }
      return lo;
    };
    // EL PASEO: tramos de 0,8–2 anchuras, quiebros de 27–55° que alternan de lado
    // (y por eso avanzan), hasta el largo pedido o hasta que no cabe
    const pasear = (pts, dir, largo, companero, cruzaOk, fin) => {
      let acc = 0, lado2 = rng.bool(0.5) ? 1 : -1, giros = 0, cruceCon = -1;
      const paso = () => W * rr(lb.paso);
      let primero = true;
      const punto = (a, d, L) => ({ x: a.x + Math.cos(d * RAD) * L, y: a.y + Math.sin(d * RAD) * L });
      while (acc < largo) {
        const L = min(paso(), largo - acc);
        const a = pts[pts.length - 1];
        if (sangra && pts.length > 1 && salido(a)) { if (fin) fin.por = 'sangra'; break; }
        // EL QUIEBRO SE ELIGE DONDE HAY SITIO. La mano que graba no muere en el
        // primer sitio donde no cabe: prueba el giro que tocaba, y si no cabe
        // sigue recta, o gira al otro lado, o gira menos. Solo cuando ninguna
        // de las cuatro cabe, el trazo muere contra un cuerpo —que es lo que
        // hacen el 89% de los cabos de las referencias.
        const quiere = !primero && giros < maxGiros && rng.bool(0.5 + 0.5 * (1 - recto));
        const alt = rng.bool(lb.alterna) ? -lado2 : lado2;
        const ang = rr(lb.ang);
        const cand = quiere ? [[alt * ang, alt], [0, 0], [-alt * ang, -alt], [alt * ang * 0.5, alt]]
                            : [[0, 0], [lado2 * ang, lado2], [-lado2 * ang, -lado2]];
        primero = false;
        let b = null, dirB = dir;
        for (const [giro, ld] of cand) {
          let d2 = dir + giro, b2 = punto(a, d2, L);
          if (!sangra && !dentro(b2)) {
            // el borde de la zona: se gira hacia dentro y se prueba otra vez
            const cx = (zona.x0 + zona.x1) / 2, cy = (zona.y0 + zona.y1) / 2;
            const hacia = Math.atan2(cy - a.y, cx - a.x) / RAD;
            const dd = ((hacia - d2) % 360 + 540) % 360 - 180; d2 += clamp(dd, -70, 70);
            b2 = punto(a, d2, L);
            if (!dentro(b2)) continue;
          }
          if (cabeSeg(a, b2, pts, companero, cruceCon)) {
            b = b2; dirB = d2;
            if (Math.abs(d2 - dir) > 1) { giros++; if (ld) lado2 = ld; }
            break;
          }
        }
        if (!b) {
          // ninguna cabe. ¿cruce? solo recto, solo si el otro va a ≥ CRUCE_MIN, uno por trazo
          const bR = punto(a, dir, L);
          if (cruzaOk && cruceCon < 0 && rng.bool(pCruza)) {
            let cruzo = false;
            for (let k = 0; k < ctx.trazos.length && !cruzo; k++) {
              for (const q of ctx.trazos[k].segs) {
                if (segSegDist([a.x, a.y, bR.x, bR.y], q) < D) {
                  if (anguloEntre([a.x, a.y, bR.x, bR.y], q) >= CRUCE_MIN) { cruceCon = k; cruzo = true; }
                  break;
                }
              }
            }
            if (cruzo) {
              // atraviesa: el tramo sigue recto hasta salir al otro lado
              const b3 = punto(a, dir, L + D * 2.2);
              if (cabeSeg(a, b3, pts, companero, cruceCon) && (sangra || dentro(b3))) { pts.push(b3); acc += L + D * 2.2; continue; }
              cruceCon = -1;
            }
          }
          const u = hastaDonde(a, bR, pts, companero, cruceCon);
          if (u * L > W * 0.15) pts.push({ x: a.x + (bR.x - a.x) * u, y: a.y + (bR.y - a.y) * u });
          if (fin) fin.por = (sangra || dentro(bR)) ? 'cuerpo' : 'zona';
          break;   // muere contra un cuerpo
        }
        pts.push(b); dir = dirB; acc += L;
      }
      if (fin && !fin.por) fin.por = 'largo';
      return cruceCon;
    };
    // PROGRESIVO: el trazo nuevo nace del ANTERIOR (siete de cada diez veces) y
    // no de uno cualquiera: lo acompaña, o se apoya en él. Así el primero decide
    // proporciones y rumbos y la obra crece como una cadena, que es como el autor
    // lee los originales.
    const padre = () => rng.bool(0.7) ? ctx.trazos[ctx.trazos.length - 1] : ctx.trazos[rng.int(0, ctx.trazos.length - 1)];
    for (let k = 0; k < tope; k++) {
      if (!params.trazos && !sangra && ctx.trazos.length >= 2 && tinta() >= cobertura) break;
      let pts = null, companero = -1, cruceCon = -1;
      const largo = W * rr(lb.largo), fin = { por: null };
      // los primeros trazos después del marco van libres: del marco se cuelgan
      // meandros, y los acompañantes acompañan a los meandros, no a la pared
      const pegaK = lb.marco ? pega * min(1, (ctx.trazos.length - 1) / 3) : pega;
      if (ctx.trazos.length && rng.bool(pegaK)) {
        // COMPAÑÍA: un desplazado, a un pelo, de un tramo de otro trazo. Por el
        // lado que quepa, y lo que quepa; luego sigue por su cuenta.
        for (let t2 = 0; t2 < 30 && !pts; t2++) {
          const o = padre();
          const fr = rr(o.fin === 'marco' ? [0.25, 0.5] : lb.companias), a0 = rng.range(0, max(0, 1 - fr));
          const sub = trozo(o.pts, a0, min(1, a0 + fr));
          if (sub.length < 2 || largoDe(sub) < W * 2) continue;
          let ladoC = rng.bool(0.5) ? 1 : -1;
          if (o.fin === 'marco') {
            // del marco se cuelga hacia DENTRO: el lado cuyo desplazado queda más
            // cerca del centro del marco
            const cx = o.pts.reduce((a2, q2) => a2 + q2.x, 0) / o.pts.length, cy = o.pts.reduce((a2, q2) => a2 + q2.y, 0) / o.pts.length;
            const q1 = paralela(sub, DC, 1, W * 0.35, DC * TOL), q2 = paralela(sub, DC, -1, W * 0.35, DC * TOL);
            const dc = qq => qq.length ? hypot(qq[qq.length >> 1].x - cx, qq[qq.length >> 1].y - cy) : Infinity;
            ladoC = dc(q1) <= dc(q2) ? 1 : -1;
          }
          const q = paralela(sub, DC, ladoC, W * 0.35, DC * TOL);
          if (q.length < 2) continue;
          // recortado a lo que cabe contra los demás (no contra su compañero)
          const ok = []; const kidx = ctx.trazos.indexOf(o);
          for (let i = 0; i < q.length - 1; i++) {
            const cabe = (sangra || (dentro(q[i]) && dentro(q[i + 1]))) && cabeSeg(q[i], q[i + 1], ok, kidx, -1);
            if (cabe) { if (!ok.length) ok.push(q[i]); ok.push(q[i + 1]); }
            else if (ok.length >= 2) break; else ok.length = 0;
          }
          // un acompañante de menos de tres anchuras es un tocón, no un trazo
          if (ok.length >= 2 && largoDe(ok) >= W * 3) { pts = ok; companero = kidx; }
        }
        if (pts) {
          // y sigue por su cuenta por uno de los cabos (o los dos): en las
          // referencias el acompañante casi nunca se queda corto, sobresale
          const ext = () => sangra ? fw + fh : W * rr([2, 7]);
          if (sangra || rng.bool(0.75)) { const d0 = dirEn(pts, pts.length - 2); cruceCon = pasear(pts, d0, ext(), companero, true, fin); }
          if (sangra || rng.bool(0.55)) { const rev = pts.slice().reverse(); const d1 = dirEn(rev, rev.length - 2); pasear(rev, d1, ext(), companero, false, null); pts = rev.reverse(); }
        }
      }
      if (!pts && lb.marco && !ctx.trazos.length) {
        // EL MARCO del recinto: tres lados de la zona, en U, abierto por uno de los
        // cuatro. Es el primer trazo y el que da la escala; los demás cuelgan de él.
        const j = () => rng.range(-W * 0.3, W * 0.3);
        const esq = [{ x: zona.x0, y: zona.y0 }, { x: zona.x1, y: zona.y0 }, { x: zona.x1, y: zona.y1 }, { x: zona.x0, y: zona.y1 }];
        const abierto = rng.int(0, 3);   // el lado que falta: 0 arriba, 1 derecha, 2 abajo, 3 izquierda
        ctx.abierto = abierto;
        const orden = [0, 1, 2, 3].map(i => esq[(abierto + 1 + i) % 4]);
        pts = orden.map(q => ({ x: q.x + j(), y: q.y + j() }));
        fin.por = 'marco';
        // y por el lado abierto la obra sigue: en la referencia los meandros cuelgan
        // del marco y bajan por donde no hay pared
        const ext = 0.45;
        if (abierto === 0) zona.y0 = max(m, zona.y0 - zh * ext);
        else if (abierto === 1) zona.x1 = min(fw - m, zona.x1 + zw * ext);
        else if (abierto === 2) zona.y1 = min(fh - m, zona.y1 + zh * ext);
        else zona.x0 = max(m, zona.x0 - zw * ext);
      }
      if (!pts && sangra) {
        // TRAVESÍA: entra por un borde del pliego y sale por el de enfrente (±35°)
        const lado0 = rng.int(0, 3), u = rng.range(0.15, 0.85);
        const a = lado0 === 0 ? { x: fw * u, y: -W } : lado0 === 1 ? { x: fw + W, y: fh * u } : lado0 === 2 ? { x: fw * u, y: fh + W } : { x: -W, y: fh * u };
        const d0 = [90, 180, 270, 0][lado0] + rng.range(-35, 35);
        if (!cabeSeg(a, a, [], -1, -1)) continue;
        pts = [a];
        cruceCon = pasear(pts, d0, fw + fh, -1, true, fin);
      }
      if (!pts) {
        // LIBRE: arranca pegado a la masa, a un pelo (o donde sea, si es el primero)
        let a = null, dirV = null;
        for (let t2 = 0; t2 < 30 && !a; t2++) {
          let c;
          if (ctx.trazos.length) {
            const o = padre(), u = rng.range(0, 1);
            const pq = puntoEn(o.pts, u); const ang = rng.range(0, 360);
            c = { x: pq.x + Math.cos(ang * RAD) * D * rng.range(1.0, 1.6), y: pq.y + Math.sin(ang * RAD) * D * rng.range(1.0, 1.6) };
            dirV = dirEn(o.pts, min(o.pts.length - 2, Math.floor(u * (o.pts.length - 1))));
          }
          else c = { x: rng.range(zona.x0, zona.x1), y: rng.range(zona.y0, zona.y1) };
          if (dentro(c) && cabeSeg(c, c, [], -1, -1)) a = c;
        }
        if (!a) continue;
        pts = [a];
        let d0 = rng.range(0, 360);
        // COHERENCIA: el trazo que no acompaña tampoco va a su aire. Arranca
        // paralelo o perpendicular al vecino junto al que nace (± 10°), que es lo
        // que hace que la referencia 2 parezca una reja sin serlo.
        if (dirV != null && lb.coherente != null && rng.bool(lb.coherente)) d0 = dirV + 90 * rng.int(0, 3) + rng.range(-10, 10);
        if (ctx.abierto != null) {
          // EN EL RECINTO LA OBRA FLUYE: los meandros cuelgan de la pared de enfrente
          // y bajan hacia el lado abierto, todos en la misma dirección general
          const hacia = [270, 0, 90, 180][ctx.abierto];
          d0 = hacia + rng.range(-30, 30);
          const mk = ctx.trazos[0];
          const op = [{ x: zona.x0, y: zona.y1 }, { x: zona.x0, y: zona.y0 }, { x: zona.x0, y: zona.y0 }, { x: zona.x1, y: zona.y0 }][ctx.abierto];
          const lenB = ctx.abierto % 2 === 0 ? zona.x1 - zona.x0 : zona.y1 - zona.y0;
          for (let t2 = 0; t2 < 30; t2++) {
            const u = rng.range(0.1, 0.9), r = DC * rng.range(1.0, 1.6);
            const c = ctx.abierto % 2 === 0 ? { x: op.x + lenB * u, y: op.y + (ctx.abierto === 0 ? -r : r) }
                                            : { x: op.x + (ctx.abierto === 1 ? r : -r), y: op.y + lenB * u };
            if (dentro(c) && cabeSeg(c, c, [], -1, -1)) { pts = [c]; break; }
          }
          if (mk && pts.length === 1 && !dentro(pts[0])) continue;
        }
        cruceCon = pasear(pts, d0, largo, -1, true, fin);
      }
      if (!pts || pts.length < 2 || largoDe(pts) < W * 1.5) continue;
      const fuera = pts.some(p2 => p2.x < 0 || p2.y < 0 || p2.x > fw || p2.y > fh);
      ctx.trazos.push({ pts, segs: segsDe(pts), rel: companero >= 0 ? 'compania' : 'libre', sangra: fuera, cruza: cruceCon >= 0, gubia: gubiaDe(rng, ctx), fin: fin.por || 'compania' });
    }
    if (!sangra) apretar(ctx, D, DC * TOL);
    // sin halo la regla es exacta sobre los ejes y nadie fabrica el canal: ahí no se paraleliza
    if (ctx.halo > 0) paralelizar(ctx, g, (params.captura != null ? params.captura : CAPTURA) * W);
    holguras(ctx);
    const med = ctx.trazos.length ? medir(ctx.trazos, W, fw, fh) : { ojos: [], ocupacion: 0 };
    const pas = pasillos(ctx.trazos, W, D);
    let vert = 0, quiebros = 0;
    for (const tr of ctx.trazos) { vert += tr.pts.length; quiebros += max(0, tr.pts.length - 2); }
    const Ls = ctx.trazos.map(tr => largoDe(tr.pts) / S).sort((a, b) => a - b);
    const lMed = Ls.length ? Ls[Ls.length >> 1] : 0;
    const relCount = { compania: ctx.trazos.filter(x => x.rel === 'compania').length, libre: ctx.trazos.filter(x => x.rel === 'libre').length };
    return { trazos: ctx.trazos, W, g, D, cerco: 0, patas: 0, masaN: 0, masa: med.ocupacion, objMasa: 0, mano, ventanas: 0,
             pega, recto, vibF: 0, conc, relleno: 1, relCount, vibra: false,
             orto: false, travesia: !!sangra, halo: ctx.halo, cierre: CIERRE_POR, rumbos: [rng.range(0, 180)],
             modelo: 'libre', pedidos: ctx.trazos.length, cobertura, tinta: tinta(),
             ojos: med.ojos, ocupacion: med.ocupacion, pasillos: pas.n, largoPas: pas.largo / W, vert, quiebros,
             largoMax: Ls.length ? Ls[Ls.length - 1] : 0, reparto: lMed > 0 ? Ls[Ls.length - 1] / lMed : 0,
             sangrados: ctx.trazos.filter(x => x.sangra).length };
  }

  // Cuánto se sale un candidato de lo que su tipo declara. Cero es cumplir.
  function falta(c, t, N) {
    let f = 0;
    // 1. los trazos que se pidieron. Si no caben, la obra no es la que se declaró.
    if (c.trazos.length < N) f += (N - c.trazos.length) * 0.35;
    // 2. la familia exige RELACIÓN: una obra donde nadie acompaña a nadie es un
    //    montón de rayas. Es la regla que sustituye a la vieja «franja».
    if (c.pasillos === 0 && c.trazos.length >= 3) f += 1.2;
    // 3. y exige que el trazo sea LARGO Y SIMPLE: más de seis quiebros de media
    //    es un garabato, que es el error que costó dos versiones.
    const qm = c.trazos.length ? c.quiebros / c.trazos.length : 0;
    if (!c.vibra && qm > 6) f += (qm - 6) * 0.3;
    // 4. y exige JERARQUÍA. Es, literalmente, el juicio del autor sobre la tercera
    //    vuelta —«a todas les falta un poco de interés»— y la medida decía lo
    //    mismo: reparto 1,36, o sea todos los trazos midiendo igual. Una hoja donde
    //    todo pesa lo mismo no tiene dónde mirarse. Va aquí y no en la colocación
    //    porque es un juicio sobre la obra terminada: de los siete candidatos se
    //    queda el que tiene un trazo que manda.
    if (c.trazos.length >= 3 && c.reparto < 1.5) f += (1.5 - c.reparto) * 0.9;
    // 4b. (cauce) con menos de cuatro trazos la obra se lee pobre; y que haya más de un cauce (alguien que nazca de alguien)
    if (c.cauce) { const mn = c.minTrazos || 4; if (c.trazos.length < mn) f += (mn - c.trazos.length) * 1.5; if (!c.gestoT && c.haces < (c.minHaces || 2)) f += 0.8;   /* (vuelta 174: el gesto no pide haces: sin barras ni tercero también es de la familia, y este castigo hacía ganar siempre la tirada con todo) */ if (c.trazos.length > (c.maxTrazos || 9)) f += (c.trazos.length - (c.maxTrazos || 9)) * 0.5; }
    // 4d. (nudo, vuelta 136) un nudo no lleva piezas sueltas: cada trazo va a un pelo de otro en algún tramo.
    if (c.sueltos) f += c.sueltos * 0.6;
    // 4c. (travesía, vuelta 130) la obra es del PLIEGO ENTERO: de los candidatos se queda el que pisa al menos siete de sus
    //     nueve casillas, lleva un trazo que manda (más largo que el lado corto) y no se queda en los huesos.
    if (c.pliego) { if (c.pliego.pisa < 7) f += (7 - c.pliego.pisa) * 0.5; if (c.pliego.manda < 1) f += (1 - c.pliego.manda) * 1.5; if (c.pliego.masa < 0.2) f += (0.2 - c.pliego.masa) * 8; }
    // 5. (macizo) el tope de trazos y la ventana que manda: de los candidatos se queda
    //    el que cabe en ocho piezas y tiene un vacío envuelto grande.
    if (c.tope) { if (c.trazos.length > c.tope) f += (c.trazos.length - c.tope) * 0.6; if (c.trazos.length < 5) f += (5 - c.trazos.length) * 0.8;
      const oj = (c.ojos || []).map(o => typeof o === 'number' ? o : (o.area || o.a || 0)), mayor = oj.length ? max(...oj) : 0, suma = oj.reduce((a, b) => a + b, 0);
      if (!c.ventanaFr || c.boca || c.deriva) { /* el vacío lo trae el tipo (cercado): no se pide ojo */ } else if (!oj.length) f += 1.5; else if (mayor < suma * 0.5) f += (0.5 - mayor / suma) * 2;
      // la ventana tallada tiene que haber quedado ENVUELTA: si el anillo no se cerró, el
      // vacío sale al papel y deja de ser ojo. Y la masa no puede quedarse en los huesos.
      if (c.ventanaFr && !c.boca && !c.deriva && mayor < c.ventanaFr * 0.55) f += 1.4;
      if (c.ocupacion < 0.2) f += (0.2 - c.ocupacion) * 12;
      f += (c.ganchos || 0) * 0.35; }
    return f;
  }

  // ── Entrada principal ───────────────────────────────────────────────────────
  function render(ctx, W, H, seed, opts) {
    opts = opts || {};
    const params = opts.params || {};
    const palettes = opts.palettes || E.normalizePalettes(E.DEFAULTS);
    const grainScale = params.grainScale == null ? 1 : params.grainScale;
    const rng = new E.Rng(seed);

    const pal = (opts.locked && palettes[opts.lockedIdx]) ? palettes[opts.lockedIdx] : rng.weighted(palettes);
    const colors = pal.colors;
    const dd = E.inkDice(rng, P_INV);
    const rol = E.inkRoles(colors, dd);

    const S = min(W, H);
    const cuad = E.fieldMode(params) === 'square';
    const AW = cuad ? S : W, ox = (W - AW) / 2;
    const q = E.nominalAspect(max(AW, H), min(AW, H));
    const fw = AW >= H ? q : 1, fh = AW >= H ? 1 : q;

    const tipo = params.tipo || rng.weighted(TIPO_NAMES.map(n => ({ n, prob: TIPOS[n].prob }))).n;
    const t = TIPOS[tipo];
    let best = null, bestF = Infinity;
    // LA BOCA Y LA DERIVA SE SORTEAN UNA VEZ POR OBRA, no por candidato: sorteadas dentro
    // de cada candidato, la selección se quedaba con el que tenía boca (no cargaba con la
    // penalización de la ventana) y salía en el 51–83 % pidiendo el 40.
    const OH = HEBRA[tipo] && HEBRA[tipo].cauce ? HEBRA[tipo] : null, OP = PASEO[tipo] || OH || {}, dadoObra = (PASEO[tipo] && (PASEO[tipo].tope || PASEO[tipo].papel)) || OH ? new E.Rng((seed ^ 0xB0CA5) >>> 0) : null;
    const paramsObra = dadoObra ? Object.assign({}, params, { _boca: dadoObra.bool(OP.boca || 0), _deriva: dadoObra.bool(OP.deriva || 0),
      // LA MATERIA (vuelta 85; `params.materia`, no `relleno`, que ya es el de esquina): cuánta materia lleva la caja se sortea una vez por obra, de aireada (0) a densa (1).
      // Antes todas salían igual de llenas: la caja se repartía entera menos una ventana de tamaño casi fijo.
      _relleno: params.materia != null && params.materia >= 0 ? +params.materia : (OP.materiaMin || 0) + (1 - (OP.materiaMin || 0)) * dadoObra.range(0, 1),   /* (`materiaMin`, vuelta 128: el trabado nunca sale ralo — su referencia es siempre densa) */
      // EL PAPEL (vuelta 91): la obra es PEQUEÑA en mucho papel, o LLENA el pliego y sangra, y casi nunca lo de en medio.
      // Se sortea una vez por obra (si no, la selección se quedaba siempre con el mismo régimen).
      _papel: params.papel || (OP.papel ? dadoObra.weighted(Object.keys(OP.papel).map(n => ({ n, prob: OP.papel[n] }))).n : null),
      _papelU: dadoObra.range(0, 1), _papelV: dadoObra.range(0, 1) }) : params;
    for (let i = 0; i < ((PASEO[tipo] && PASEO[tipo].tope) || (HEBRA[tipo] && HEBRA[tipo].cauce) ? 24 : REINTENTOS); i++) {
      const r2 = new E.Rng((seed ^ (0x51E7 * (i + 1))) >>> 0);
      const N = params.trazos ? params.trazos : r2.int(t.n[0], t.n[1]);
      // EL MODELO: la retícula es la de los grabados y la de producción; el de
      // trazos sueltos se queda en el laboratorio para comparar.
      // el modelo de producción por tipo: el PASEO para el bloque y el haz (referencia 2);
      // el calco para el recinto y la travesía, hasta que tengan el suyo
      // PRODUCCIÓN POR TIPO (vuelta 49): la rejilla llena para el bloque y el recinto, que es
      // quien da la zona densa entrelazada; la hebra para la travesía, que es un haz que
      // se deshace y no un cuerpo que se llena.
      const modelo = params.modelo || (tipo === 'linea' ? 'linea' : tipo === 'travesia' || tipo === 'travesiaGuion' || (HEBRA[tipo] && (HEBRA[tipo].cauce || HEBRA[tipo].peine || HEBRA[tipo].masa)) ? 'hebra' : 'paseo');
      const r3 = new E.Rng((seed ^ (0x51E7 * (i + 1))) >>> 0);
      const c0 = modelo === 'linea' ? tramarLinea(r3, fw, fh, tipo, params) : null;
      if (modelo === 'linea' && !c0) continue;
      const c = c0 ? c0 : modelo === 'paseo' ? tramarPaseo(r3, fw, fh, tipo, paramsObra)
              : modelo === 'hebra' ? tramarHebra(r3, fw, fh, tipo, paramsObra)
              : modelo === 'calco' ? tramarCalco(r3, fw, fh, tipo, params)
              : modelo === 'libre' ? tramarLibre(r3, fw, fh, tipo, params)
              : modelo === 'reja' ? tramarReja(r3, fw, fh, tipo, params)
              : tramar(r3, fw, fh, tipo, params);
      const f = falta(c, t, c.pedidos != null ? c.pedidos : N);
      if (f < bestF) { bestF = f; best = c; }
      if (f === 0) break;
    }

    const bg = E.pickBg(seed, params, BG_GRADIENT);
    if (bg === 'gradient') E.drawMeshGradient(ctx, W, H, colors, new E.Rng(seed ^ 0xDEADBEEF));
    else { ctx.fillStyle = rol.suelo; ctx.fillRect(0, 0, W, H); }

    // UN SOLO stroke(). Nada se solapa, así que nada tiene que ir antes que nada:
    // ni capas, ni halo, ni orden de pintado. Y por eso tampoco hay costura.
    //
    // `butt`: el cabo es el corte de la gubia, no un remate.
    // `bevel`: NO es preferencia de dibujo, es lo que hace SUFICIENTE la distancia
    // mínima. Con `miter` el pico de un codo sale W/2/sen(α) del vértice —0,707 W
    // en uno recto— y la regla sólo deja W/2 + g = 0,67 W de aire: una esquina
    // cruzaría el canal y soldaría la obra. Con `bevel` toda la tinta cae dentro
    // de W/2 del eje, y «los ejes a W+g» equivale a «las tintas a g». Lo comprueba
    // el control `miter` de la batería, que dispara 10 de 10.
    //
    // Y va por RELLENO y no por `stroke()`, porque la gubia no tiene una anchura
    // sola: la tiene con variaciones muy pequeñas a lo largo del recorrido, que es
    // lo que hace que la banda parezca cortada a mano y no extruida. Un `stroke()`
    // no sabe hacer eso — sólo tiene un `lineWidth`—, así que la banda se construye
    // como contorno y se rellena de una vez.
    //
    // Lo que NO cambia es la garantía, y es lo único que aquí importa: el contorno
    // se levanta con la construcción del BISEL —dos puntos por vértice, uno por
    // cada tramo, unidos por su cuerda— así que ningún punto de tinta cae a más de
    // W/2 del eje. Con la anchura variando sólo HACIA ABAJO, sigue siendo cierto.
    // Lo comprueba `toque.js` píxel a píxel, y el control `miter` sigue disparando.
    // EL HALO. Dos trazos no se solapan nunca sin dejar suelo entre ellos, y la
    // manera de garantizarlo no es prohibir la rendija: es FABRICAR el canal. Cada
    // trazo, antes de pintarse, corta a su alrededor una franja del ancho del canal
    // de la obra. Así el margen no depende de acertar dos anchuras a la vez —que es
    // exactamente donde la réplica se rompía, y donde el autor lo venía viendo— sino
    // que sale constante por construcción. Es la incisión de TRZS: lo que separa dos
    // hebras no es un contorno, es el corte por donde se ve el suelo.
    //
    // Va en una capa aparte y se corta con `destination-out` en vez de pintar el
    // color del suelo, porque con fondo de degradado el suelo no es un color.
    //
    // El corte se extiende UN CANAL ENTERO más allá del filo, no medio. Con medio, dos
    // trazos solapados quedaban a g/2 y el invariante se caía justo donde tenía que
    // valer. Con uno entero queda garantizado por los dos lados: si se solapan, el
    // blanco mide g; si no llegan a tocarse, mide su hueco MÁS g. Nunca menos de g, y
    // eso es lo que hay que poder medir sobre el píxel.
    const halo = params.halo != null ? params.halo * best.W : best.g;
    // DÓNDE va la incisión: sólo en los CRUCES, no a lo largo de todo el trazo.
    //
    // Cortando el halo por todo el contorno se estropea justo lo que funcionaba. Dos
    // trazos que se acompañan están a `sep = D·[1,00–1,20]`, o sea que su canal YA mide
    // g o más; el segundo, al pintarse, le comía otro g al primero — el canal se
    // duplicaba y la banda de abajo salía adelgazada. La medida decía que el canal
    // seguía ancho y yo lo leía como «faltan contactos»; era esto.
    //
    // Y la regla del solape ya garantiza lo demás: o están a D o más —y entonces el
    // canal existe solo— o se cruzan enteros, y ahí sí hace falta el corte. Así que la
    // incisión se recorta a un disco alrededor de cada cruce. De paso sale la figura
    // que las referencias tienen y que el análisis llevaba nombrada sin implementar:
    // el pelo empieza y acaba DENTRO del negro.
    // LA INCISION CORRE CON EL TRAZO, no es un disco.
    //
    // Recortando el corte a un disco centrado en el cruce, la incision sale como una
    // mancha redonda y en un nudo apretado se astilla en esquirlas — se vio pasando por
    // aqui los ejes de la referencia del haz, que tiene DOS pelos largos y limpios y
    // salia con veinte trocitos. Un corte de gubia no es una mancha: es la raya que
    // deja el trazo que pasa por encima, y por tanto tiene la forma del que pasa y la
    // extension del que esta debajo.
    //
    // Asi que el recorte deja de ser un disco y pasa a ser LA BANDA DEL DE ABAJO: el
    // corte de k existe solo donde k esta encima de j, y ahi son las dos rayas de los
    // costados de k cruzando la banda de j. Que es exactamente lo que se ve en las
    // referencias. De paso desaparece el radio del disco, que era un numero que
    // elegir.
    // Los pares que SE CRUZAN (ejes que se cortan): ahí manda el orden de pintado,
    // y `debajo` sigue diciendo quién está debajo de quién para los detectores.
    const debajo = best.trazos.map(() => []);
    const cruza = new Set();
    for (let k = 0; k < best.trazos.length; k++)
      for (let j = 0; j < k; j++) {
        let toca = false;
        for (const a of best.trazos[k].segs) {
          for (const b of best.trazos[j].segs) { if (corteDe(a, b)) { toca = true; break; } }
          if (toca) break;
        }
        if (toca) { debajo[k].push(j); cruza.add(j * 4096 + k); }
      }
    const pintor = params.pintor || 'halo';
    const esquina = params.esquina != null ? params.esquina : (OP && OP.esquina != null ? OP.esquina : ESQUINA);   // (un tipo puede traer su codo: `bucle`, medido en el original)
    const manoSeed = (seed ^ 0x3A7D1) >>> 0, manoAmp = params.vibra != null ? params.vibra : (OP && OP.vibra != null ? OP.vibra : 1),   /* (un tipo puede traer su propia mano: `gesto`, la medida en el cartel) */ combaAmp = params.comba != null ? params.comba : 1, funde = params.funde != null ? params.funde : P_FUNDE;
    // EL PAPEL EN LOS TIPOS DEL PASEO (vuelta 100). Su geometría no sabe encoger —la banda, el pelo y la caja van contra el
    // lado corto—, así que la obra PEQUEÑA se hace al pintar: la figura entera, una semejanza (misma obra, más lejos),
    // con el centro por encima de la mitad del papel. Solo si nada sangra: una obra que sale del pliego no se encoge.
    let kPapelP = 1, cyPapel = null;
    const dentroP = !OH && PASEO[tipo] && PASEO[tipo].dentro;   // (vuelta 111) el bloque ENTERO dentro del pliego, también en papel «media»
    if (!OH && (paramsObra._papel === 'pequena' || dentroP) && best.trazos.length && (dentroP || !best.trazos.some(x => x.sangra))) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const t of best.trazos) for (const pl of [t.pts].concat(t.ramas || [])) for (const q of pl) { x0 = min(x0, q.x); y0 = min(y0, q.y); x1 = max(x1, q.x); y1 = max(y1, q.y); }
      const pu = paramsObra._papelU, pv = paramsObra._papelV; kPapelP = 0.5 + 0.14 * pu; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; let nx = fw * (0.5 + (pv - 0.5) * 0.14), ny = fh * (0.40 + 0.06 * pv);
      if (paramsObra._papel !== 'pequena') { const mg = min(fw, fh) * 0.07 + best.W / 2, bw = x1 - x0, bh = y1 - y0; kPapelP = min(1, (fw - 2 * mg) / bw, (fh - 2 * mg) / bh); ny = fh * (0.44 + 0.05 * pv);
        nx = max(mg + bw * kPapelP / 2, min(fw - mg - bw * kPapelP / 2, nx)); ny = max(mg + bh * kPapelP / 2, min(fh - mg - bh * kPapelP / 2, ny)); }
      cyPapel = ny / fh;
      ctx.save(); ctx.translate(ox + nx * S - kPapelP * (ox + cx * S), ny * S - kPapelP * cy * S); ctx.scale(kPapelP, kPapelP); }
    if (pintor === 'halo') pintarHalo(ctx, best.trazos, best.W, best.g, S, ox, rol.tinta, W, H, esquina, null, manoSeed, manoAmp, funde, combaAmp);
    else pintarCampo(ctx, best.trazos, best.W, best.g, best.relleno || 1, S, ox, rol.tinta, W, H, cruza);
    if (kPapelP !== 1) ctx.restore();

    E.grain(ctx, W, H, colors, grainScale, E.unit(W, H, REF), seed);

    return { pal, rol, tipo, bg, falta: bestF,
             field: cuad ? 'square' : 'sheet',
             cintas: best.trazos.length, pliegues: best.cerco,
             masa: best.masa, masaN: best.masaN, objMasa: best.objMasa,
             pega: best.pega, recto: best.recto, vibF: best.vibF, conc: best.conc, relleno: best.relleno,
             pasillos: best.pasillos, largoPas: best.largoPas,
             cabos: best.trazos.length * 2, vert: best.vert,
             quiebros: best.quiebros, vibra: best.vibra, sangrados: best.sangrados,
             rel: best.relCount,
             anchoRel: best.W / min(fw, fh), gam: best.g / best.W,
             ojos: best.ojos, ocupacion: best.ocupacion * kPapelP * kPapelP, esq: 0, redQ: best.redQ || null, patasN: best.patasN || 0, cortos: best.trazos.filter(x => largoDe(x.pts) < best.W * 5).length, reparto: best.reparto || 0, papel: best.papel || (kPapelP !== 1 ? 'pequena' : paramsObra._papel ? 'media' : null), centroY: cyPapel != null ? cyPapel : (() => { let y0 = 1e9, y1 = -1e9; for (const t of best.trazos) for (const q of t.pts) { y0 = min(y0, q.y); y1 = max(y1, q.y); } return (max(0, y0) + min(fh, y1)) / 2 / fh; })(), densidad: (() => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const t of best.trazos) for (const q of t.pts) { x0 = min(x0, q.x); y0 = min(y0, q.y); x1 = max(x1, q.x); y1 = max(y1, q.y); } const a = (x1 - x0 + best.W) * (y1 - y0 + best.W); return a > 0 ? best.ocupacion * fw * fh / a : 0; })(), materia: paramsObra._relleno != null ? paramsObra._relleno : null, tacos: best.trazos.filter(x => x.celdas === 2).length, boca: !!best.boca, ventana: best.ventanaFr || 0, ganchos: best.ganchos || 0,
             cierre: best.cierre,
             geo: { cintas: best.trazos.map(x => x.pts), sangra: best.trazos.map(x => !!x.sangra),
                    // la holgura POR VERTICE de cada trazo (lo que `holguras` le permite
                    // rellenar). Iba en `relleno` y la pisaba el radio del campo de dos
                    // lineas mas abajo: `canal.js` y `toque.js` leian un numero, no un
                    // array, y su control `holgura` salia 0 de 120 sin mirar nada.
                    holgura: best.trazos.map(x => x.relleno || null),
                    lados: best.trazos.map(x => x.lados || null),
                    // el radio de relleno del campo, × media anchura: con esto y los ejes,
                    // `etiquetas()` reconstruye exactamente lo pintado
                    relleno: best.relleno || 1,
                    cruza: best.trazos.map(x => !!x.cruza), CRUCE_MIN,
                    gubia: best.trazos.map(x => x.gubia || 0), fin: best.trazos.map(x => x.fin || null), debajo,
                    // la anchura propia de cada trazo (el calco las tiene distintas); null = la de la obra
                    anchos: best.trazos.map(x => x.W || null),
                    pintor, esquina, manoSeed, manoAmp, combaAmp, funde, dbg: best.dbg || null, celdas: best.celdas, bordes: best.bordes || null,
                    ramas: best.trazos.map(x => x.ramas || null), caboHalo: best.trazos.map(x => x.caboHalo != null ? x.caboHalo : null), caras: best.trazos.map(x => x.caras || null), rectas: best.trazos.map(x => !!x.recta),
                    cierre: best.cierre, rumbos: best.rumbos,
                    // el halo de ESTA obra. Lo mira `canal.js`: la regla vieja -ningun
                    // par por debajo de D- vale donde NO hay halo, y donde lo hay no,
                    // porque ahi el canal se fabrica al pintar. Sin este dato el
                    // detector no puede saber cual de las dos reglas le toca.
                    halo: best.halo,
                    SANGRE, MARGEN, W: best.W, Wtinta: best.W * RELLENO_W, g: best.g, D: best.D,
                    S, ox, fw, fh, veto: null } };
  }

  // ── Componer a mano ─────────────────────────────────────────────────────────
  // La misma familia con la partitura escrita en vez de sorteada. NO es una puerta
  // trasera para los detectores —siguen midiendo `geo`, lo mismo que siempre— sino
  // la manera de hacer el ejercicio que pidió el autor: replicar cada referencia
  // CON ESTA GRAMÁTICA. Si una referencia no se deja escribir con estos movimientos,
  // el hallazgo es sobre la gramática, no sobre la referencia.
  //
  // La receta habla el vocabulario de la familia y nada más:
  //   { suelto:[x,y,dir], largo, giros:[…] }      un recorrido libre
  //   { paralelo:k, a, b, lado }                  desplazamiento de un trozo del k
  //   { continua:k, cabo, giro, largo, giros:[…] } el cabo nace del cabo del k
  //   { pata:k, f, dir, largo, giros:[…] }        cuelga del costado del k
  // Coordenadas en el CAMPO NORMALIZADO (lado corto = 1), como todo lo demás.
  function componer(ctx, W, H, receta, opts) {
    opts = opts || {};
    const palettes = opts.palettes || E.normalizePalettes(E.DEFAULTS);
    const seed = receta.seed || 1;
    const rng = new E.Rng(seed);
    const pal = opts.locked && palettes[opts.lockedIdx] ? palettes[opts.lockedIdx] : rng.weighted(palettes);
    const colors = pal.colors;
    const rol = E.inkRoles(colors, E.inkDice(rng, P_INV));

    const S = min(W, H), cuad = E.fieldMode(opts.params || {}) === 'square';
    const AW = cuad ? S : W, ox = (W - AW) / 2;
    // LA PROPORCIÓN, TAL CUAL, cuando la receta la trae. `nominalAspect` redondea a
    // la proporción del pliego (la DIN), que es lo correcto para GENERAR —una obra
    // nace para un papel— y es un error para REPLICAR: la obra original no tiene la
    // proporción de un DIN, tiene la suya. Ajustada una réplica al 97 % contra un
    // rasterizador propio, al pasarla por aquí bajaba a 94 %, y no era el dibujo:
    // era que el campo estaba estirado. Se descartaron antes la gubia, la escala y
    // el relleno de esquina, cada uno con su medida.
    const q = receta.alto ? max(receta.alto, receta.anchoLienzo || 1)
                          : E.nominalAspect(max(AW, H), min(AW, H));
    const fw = AW >= H ? q : 1, fh = AW >= H ? 1 : q;

    const Wb = min(fw, fh) * (receta.ancho || 0.065);
    void fw; void fh;
    const gam = receta.canal || 0.11, g = Wb * gam, D = Wb + g;
    const vib = receta.vibra === 0 ? null
              : { amp: receta.vibAmp || 4.2, onda: Wb * (receta.vibOnda || 1.8) };
    const cx2 = { fw, fh, S: min(fw, fh), W: Wb, g, D, mg: 0, trazos: [], sep: D * (receta.sep || 1.0), vib };

    for (const r of receta.trazos) {
      let pts = null;
      const gu = { giros: r.giros || [], pesos: r.pesos };
      if (r.eje) {
        // EL EJE DADO. Es la réplica exacta: la poligonal viene trazada del píxel de
        // una referencia (`referencias/traza.py`) y aquí sólo se le pone encima la
        // técnica de la casa — la banda con su bisel, la gubia y el canal. Lo que
        // quede distinto entre la réplica y el original ya no es de composición: es
        // de TÉCNICA, y por eso esto vale como fuente de verdad.
        pts = r.eje.map(q => ({ x: q[0], y: q[1] }));
      } else if (r.paralelo != null) {
        const o = cx2.trazos[r.paralelo].pts;
        const sub = trozo(o, r.a, r.b);
        pts = desplazar(sub, cx2.sep * (r.canales || 1), r.lado);
      } else if (r.continua != null) {
        const o = cx2.trazos[r.continua].pts;
        const p = puntoEn(o, r.cabo ? 1 : 0);
        const sigue = (r.cabo ? p.dir : p.dir + 180) + (r.giro || 0);
        pts = trazar(rng, p.x + Math.cos(sigue * RAD) * cx2.sep, p.y + Math.sin(sigue * RAD) * cx2.sep,
                     sigue, cx2.S * r.largo, 0, vib, D, false, gu);
      } else if (r.pata != null) {
        const o = cx2.trazos[r.pata].pts;
        const p = puntoEn(o, r.f);
        pts = trazar(rng, p.x + Math.cos(r.dir * RAD) * cx2.sep, p.y + Math.sin(r.dir * RAD) * cx2.sep,
                     r.dir, cx2.S * r.largo, 0, vib, D, false, gu);
      } else {
        pts = trazar(rng, r.suelto[0] * fw, r.suelto[1] * fh, r.suelto[2],
                     cx2.S * r.largo, 0, vib, D, false, gu);
      }
      cx2.trazos.push({ pts, segs: segsDe(pts), rel: 'receta', anchos: r.anchos,
                        // la holgura del codo, si la receta la trae: es cuanto se deja
                        // llenar la esquina, y con el inglete recortado ya es una
                        // magnitud continua en vez de un si o un no
                        relleno: r.holgura || null,
                        gubia: receta.gubia === 0 ? null : gubiaDe(rng, { gubAmp: receta.gubia || 0.09 }) });
    }
    // `relleno: 0` apaga el relleno de esquina. Lo pide la REPLICA, y por un motivo
    // que es en si un hallazgo: ajustada la replica hasta el 97 % contra un
    // rasterizador propio, al pasarla por `componer` bajaba a 94 %. La diferencia no
    // era la gubia ni la escala: es que la casa RELLENA LOS CODOS hacia el hueco y el
    // original no los rellena igual. Tres puntos de los seis que quedan estan ahi.
    if (receta.relleno !== 0 && !receta.trazos.some(r => r.holgura)) holguras(cx2);

    ctx.fillStyle = rol.suelo; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(ox, 0); ctx.scale(S, S);
    // EL HALO TAMBIEN AQUI. Lo pide el laboratorio: poder ver una composicion dada
    // —la de una referencia, por ejemplo— dibujada con la mano entera de la casa y no
    // solo con su banda. Es el mismo corte que `render`, con los mismos discos en los
    // cruces, asi que no hay dos incisiones distintas segun por donde se entre.
    // Aqui va APAGADO por defecto, al reves que en `render`: una receta es una
    // transcripcion y no debe cambiar sola. Se pide con `halo: <fraccion de W>`.
    const halo2 = receta.halo ? receta.halo * Wb : 0;
    if (halo2 > 0) {
      // LA INCISION ES UNA DECISION, NO UNA CONSECUENCIA de que dos ejes se corten.
      //
      // Sin esta puerta, pasando por aqui los ejes transcritos de las seis referencias
      // el corte disparaba en CADA interseccion y convertia la masa en confeti: la
      // enmarcada, la litografia y la cuadrada quedaban hechas trizas, y el nudo
      // central de la litografia se llenaba de rectangulos blancos. El original de esa
      // litografia tiene un nudo enorme con DOS pelos, no veinte.
      //
      // La puerta es la MISMA que usa `render` para autorizar el solape —los ejes se
      // cortan de verdad, el angulo no es rasante, y ningun cabo muere enterrado dentro
      // del otro— asi que no hay dos incisiones distintas segun por donde se entre. En
      // `render` no cambia nada, porque alli los trazos ya nacen cumpliendola.
      const deb2 = cx2.trazos.map(() => []);
      for (let k = 0; k < cx2.trazos.length; k++)
        for (let j = 0; j < k; j++)
          if (cruceEntero(cx2.trazos[k].pts, cx2.trazos[k].segs, cx2.trazos[j], cx2))
            deb2[k].push(j);
      const capa2 = ctx.canvas.ownerDocument.createElement('canvas');
      capa2.width = W; capa2.height = H;
      const c2 = capa2.getContext('2d');
      c2.translate(ox, 0); c2.scale(S, S);
      c2.fillStyle = rol.tinta;
      for (let k = 0; k < cx2.trazos.length; k++) {
        const tr = cx2.trazos[k];
        if (deb2[k].length) {
          c2.save();
          c2.beginPath();
          for (const j of deb2[k]) {
            const t2 = cx2.trazos[j];
            banda(c2, t2.pts, Wb, t2.gubia, t2.relleno, t2.anchos, halo2);
          }
          c2.clip();
          c2.globalCompositeOperation = 'destination-out';
          corte(c2, tr.pts, Wb, tr.gubia, tr.relleno, tr.anchos, halo2);
          c2.restore();
        }
        c2.globalCompositeOperation = 'source-over';
        c2.beginPath(); banda(c2, tr.pts, Wb, tr.gubia, tr.relleno, tr.anchos);
        c2.fill();
      }
      ctx.restore();
      ctx.drawImage(capa2, 0, 0);
      ctx.save(); ctx.translate(ox, 0); ctx.scale(S, S);
    } else {
      ctx.beginPath();
      for (const tr of cx2.trazos) banda(ctx, tr.pts, Wb, tr.gubia, tr.relleno, tr.anchos);
      ctx.fillStyle = rol.tinta; ctx.fill();
    }
    // LAS INCISIONES. El pelo blanco de un original NO es un hueco entre dos bandas:
    // es un CORTE hecho encima. Se vio midiendo: el 100 % de la tinta que le sobra a
    // la replica, en las seis referencias, es canal del original que la replica tapa —
    // y estrechar la banda que lo tapa NUNCA mejora, en ninguna de las seis y con
    // ningun paso, o sea que la banda no esta gorda. Estan bien las dos y el blanco de
    // en medio se quita despues.
    //
    // Es la incision de la casa, la misma que `render` fabrica con el halo, aqui
    // llegando por receta porque la replica sabe donde estan: se leen del original.
    if (receta.cortes && receta.cortes.length) {
      ctx.beginPath();
      for (const c of receta.cortes) {
        const pts = c.eje.map(q => ({ x: q[0], y: q[1] }));
        banda(ctx, pts, Wb, null, null, c.anchos);
      }
      ctx.fillStyle = rol.suelo; ctx.fill();
    }
    ctx.restore();
    if (receta.grano !== 0) E.grain(ctx, W, H, colors, receta.grano == null ? 1 : receta.grano, E.unit(W, H, REF), seed);

    const med = medir(cx2.trazos, Wb, fw, fh);
    return { pal, rol, cintas: cx2.trazos.length, ojos: med.ojos, ocupacion: med.ocupacion,
             geo: { cintas: cx2.trazos.map(x => x.pts), sangra: cx2.trazos.map(() => true),
                    relleno: cx2.trazos.map(x => x.relleno || null),
                    lados: cx2.trazos.map(x => x.lados || null),
                    cruza: cx2.trazos.map(() => true), CRUCE_MIN,
                    // igual que en `render`: el halo se publica para que un detector
                    // sepa cual de las dos reglas le toca en vez de suponerla
                    halo: receta.halo != null ? receta.halo * Wb : g,
                    gubia: cx2.trazos.map(x => x.gubia || 0),
                    SANGRE, MARGEN, W: Wb, g, D, S, ox, fw, fh, veto: null } };
  }

  const P_INV = 0.08;                      // tinta oscura sobre papel claro casi siempre: es grabado

  // ── Traits ──────────────────────────────────────────────────────────────────
  function traits(res) {
    const prob = res.pal.prob != null ? res.pal.prob : 0.05;
    const palR = E.palRarity(prob);
    const n = res.ojos.length;
    const ojosLbl = n === 0 ? 'Abierto' : n === 1 ? 'Un ojo' : n + ' ojos';
    const ojosR = n === 0 ? 'common' : n <= 3 ? 'common' : n <= 7 ? 'uncommon' : 'rare';
    const areaOjos = res.ojos.reduce((a, b) => a + b, 0);
    const o = res.ocupacion;
    const ocLbl = o < 0.07 ? 'Leve' : o < 0.15 ? 'Justa' : o < 0.24 ? 'Cargada' : 'Trenzada';
    const ocR = o < 0.05 ? 'uncommon' : o >= 0.24 ? 'rare' : 'common';
    const qm = res.cintas ? res.quiebros / res.cintas : 0;
    const trazoLbl = qm < 1.6 ? 'Recto' : qm < 3.2 ? 'Quebrado' : 'Roto';
    const tipoR = res.tipo === 'haz' ? 'uncommon' : 'common';
    const vibR = res.vibra ? 'uncommon' : 'common';
    const f = r => r === 'superrare' ? 0.18 : r === 'rare' ? 0.3 : r === 'uncommon' ? 0.7 : 1;
    const s = prob * f(ojosR) * f(ocR) * f(tipoR) * f(vibR);
    const overall = s > 0.06 ? 'common' : s > 0.025 ? 'uncommon' : s > 0.008 ? 'rare' : s > 0.002 ? 'superrare' : 'legendary';
    const rel = res.rel || {};
    const relTop = Object.keys(rel).filter(k => rel[k] > 0).sort((a, b) => rel[b] - rel[a]).slice(0, 2).join(' · ') || '—';
    return {
      list: [
        { key: 'Palette', val: res.pal.name, colors: res.pal.colors, rarity: palR },
        { key: 'Type',    val: res.tipo, rarity: tipoR },
        { key: 'Strokes', val: res.cintas + ' · ' + qm.toFixed(1) + ' bends', rarity: 'common' },
        { key: 'Line',    val: trazoLbl + (res.vibra ? ' · vibrada' : ''), rarity: vibR },
        { key: 'Relation',val: relTop, rarity: 'common' },
        { key: 'Along',   val: res.pasillos + ' × ' + res.largoPas.toFixed(1) + 'W', rarity: 'common' },
        { key: 'Ring',    val: res.pliegues ? res.pliegues + ' cerco' : '—', rarity: res.pliegues ? 'uncommon' : 'common' },
        { key: 'Eyes',    val: ojosLbl + (n ? ' · ' + (areaOjos * 100).toFixed(1) + '%' : ''), rarity: ojosR },
        { key: 'Ink',     val: ocLbl + ' · ' + Math.round(o * 100) + '%', rarity: ocR },
        { key: 'Bleed',   val: res.sangrados ? res.sangrados + ' fuera' : 'dentro', rarity: res.sangrados ? 'uncommon' : 'common' },
        { key: 'Paper',   val: res.rol.inv ? 'Oscuro' : res.rol.papel === 'crudo' ? 'Crudo' : 'Blanco',
          rarity: res.rol.papel === 'crudo' ? 'uncommon' : 'common' },
      ],
      overall,
    };
  }

  const FORMATS = ['square', 'horizontal'];
  // `banda` sale fuera para el DETECTOR, no para dibujar. `pelo.js` tiene que pintar
  // cada trazo con su etiqueta y con los mismos cortes que la obra publicada, y un
  // detector que reimplementa el dibujo mide su copia, no el dibujo.
  (global.HOKS = global.HOKS || {}).HRRS = { render, componer, traits, TIPOS, RELS, BG_GRADIENT, FORMATS, banda, corte, etiquetas, pintarCampo, pintarHalo,
    // los tramados, para medirlos sin pintar (verificacion/paralelo.js)
    tramarHebra, tramarPaseo, CALCOS };
})(typeof window !== 'undefined' ? window : globalThis);
