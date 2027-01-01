/* Eventos del día: el contenido. El motor está en js/evento.js y los dibujos 3D en ESC, ahí mismo.
   Son situaciones inventadas para practicar. Si una usa una ley, el dato se revisó en la fuente de `f` (31 de diciembre de 2026). Montos, días y nombres son de mentira.
   Un evento: { id, c: curso, l: parada (igual que `place`), u: unidad que enseña el tema (0 es la primera), e: escena 3D, i: ícono, av: aviso de hasta 19 letras, t: título, p: situación en dos o tres frases, r: [concepto, explicación desde cero], h: pregunta, k: tipo, ..., bien: qué pasa si sale bien, mal: qué pasa si no, q: por qué, f: fuente del dato }
   v: 1 cambia un detalle de la escena (candado cerrado, lupa sobre un camión, paquete en vez de contenedor).
   Tipos (k):
     elige    o: [[opción, qué pasa, calidad]]                     calidad: 2 la mejor (solo una), 1 se puede con otro costo, 0 mala
     ruta     o: [[nombre, detalle, qué pasa, calidad, puntos, vehículo]]   puntos: paradas o [latitud, longitud] dibujadas; cen: centro de la cámara
     orden    o: renglones ya en el orden correcto                 pi: pista si falla
     mueve    g: [grupo 0, grupo 1], o: [[cosa, grupo, por qué]]
     reparte  n: cuánto hay, un: [singular, plural], o: [[nombre, detalle, mínimo, máximo, pista]]
     dato     cab: [documento A, documento B], o: [[campo, a, b]]  lo que no coincide es la respuesta; pi: pista
     marca    o: [[cosa, 1 o 0, por qué]]                          hay que marcar todas las de 1
     ajusta   min, max, paso, de: inicio, un, ok: [desde, hasta], lee(v): qué pasa con ese valor, ve(v): cómo se escribe, bajo y alto: pistas
     dia      mes: [días, en qué día de la semana empieza (0 lunes)], marca: [[día, texto]], ok: [días buenos], bajo y alto: pistas
     frase    o: [pedazos], a: cuál es la respuesta, pi: pista
   En el curso us los textos en inglés llevan su ayuda en español después de "||". */
window.EVENTOS = [

/* ---------- México ---------- */
{ id: 'mx-inventario', c: 'mx', l: 'Pachuca', u: 0, e: 'cajas', i: 'caja', av: 'Pedido urgente', t: 'Se te acaban las lámparas',
  p: 'Tu tienda de Pachuca vende 4 lámparas al día y te quedan 80. El siguiente barco con más lámparas llega en 30 días.',
  r: ['Inventario', 'Lo que tienes guardado para vender. Importar tarda, así que se pide antes de que se acabe.'],
  h: '¿Cuántas lámparas compras aquí cerca para no quedarte sin nada?', k: 'ajusta', min: 0, max: 120, paso: 10, de: 10, un: 'lámparas', ok: [40, 60], lee: (v) => `Te alcanza para ${Math.floor((80 + v) / 4)} días`,
  bajo: 'Se te acaban antes de que llegue el barco. Necesitas llegar a 30 días.', alto: 'Alcanza, pero compras mucho más de lo que vas a vender antes del barco. Ese dinero se queda parado.',
  bien: 'Tus estantes aguantan hasta que llega el barco.', mal: 'Nico te ayuda con la cuenta y compras 40. Tus estantes aguantan hasta que llega el barco.',
  q: 'En 30 días vendes 4 × 30 = 120 lámparas. Ya tienes 80, así que faltan 40. Unas cuantas de más te cuidan si el barco se retrasa.' },

{ id: 'mx-oficinas', c: 'mx', l: 'Ciudad de México', u: 1, e: 'papel', i: 'papel', av: 'Papeles revueltos', t: 'Los permisos se revolvieron',
  p: 'Cuatro cajas esperan permiso para entrar a México. Alguien juntó los papeles y nadie sabe a qué oficina va cada uno.',
  r: ['Dos oficinas', 'COFEPRIS cuida lo que usas en tu cuerpo: medicinas, alimentos y cosméticos. SENASICA cuida el campo: plantas, animales y sus productos.'],
  h: '¿A qué oficina mandas cada caja?', k: 'mueve', g: ['COFEPRIS', 'SENASICA'],
  o: [['Crema para la cara', 0, 'Es un cosmético: va con COFEPRIS.'], ['Plantas vivas en maceta', 1, 'Una planta viva puede traer plagas: va con SENASICA.'], ['Jarabe para la tos', 0, 'Es una medicina: va con COFEPRIS.'], ['Semillas para sembrar', 1, 'Son para el campo: van con SENASICA.']],
  bien: 'Cada papel llega a su ventanilla y las cajas siguen su trámite.', mal: 'Las cajas se formaron donde no era y perdieron un día. Ya están donde deben.',
  q: 'Cada autoridad cuida una cosa distinta. Saber qué es tu producto te dice con quién ir, y el código arancelario te confirma si de verdad pide permiso.', f: 'mx-aut' },

{ id: 'mx-codigos', c: 'mx', l: 'Bruselas, Bélgica', u: 2, e: 'digitos', i: 'codigo', av: 'Códigos distintos', t: 'Su código no es igual al tuyo',
  p: 'Compras juguetes a una fábrica de Bélgica. Su código y el tuyo empiezan con los mismos seis números, pero los últimos no se parecen.',
  r: ['Código arancelario', 'Un número que dice qué es una mercancía. Los primeros seis dígitos son iguales en casi todo el mundo. Los que siguen los pone cada país.'],
  h: '¿Qué haces con el código de la fábrica?', k: 'elige',
  o: [['Uso los primeros seis y busco los demás en la tarifa de México', 'Encuentras tu código mexicano completo y tu agente lo confirma con la ficha del juguete.', 2], ['Lo copio completo', 'El sistema no lo reconoce: esos últimos números son de allá, no de México.', 0], ['Cancelo la compra, seguro es otro producto', 'La fábrica te explica que el juguete es el correcto. Casi pierdes un buen proveedor.', 0]],
  q: 'Seis dígitos son del Sistema Armonizado, que comparten casi todos los países. En México siguen dos más para la fracción y dos del NICO.', f: 'mx-sa' },

{ id: 'mx-factura', c: 'mx', l: 'Yiwu, China', u: 3, e: 'papel', i: 'papel', av: 'Factura con error', t: 'La factura no es lo que pediste',
  p: 'Pediste mochilas a una fábrica de Yiwu. Ya van a cargar el contenedor y te mandan la factura para que la apruebes.',
  r: ['Factura comercial', 'El papel donde quien vende dice qué te mandó, cuánto y a qué precio. Con ella se hace la declaración en la aduana.'],
  h: 'Compara los dos papeles y toca el dato que no coincide', k: 'dato', cab: ['Tu pedido', 'La factura'],
  o: [['Producto', 'Mochila', 'Mochila'], ['Material', 'Poliéster', 'Algodón'], ['Cantidad', '500', '500'], ['Precio', 'US$4', 'US$4'], ['Hecho en', 'China', 'China']],
  pi: 'Lee renglón por renglón, de arriba a abajo. Cuatro dicen lo mismo en los dos papeles y uno no.',
  bien: 'La fábrica corrige la factura antes de que salga el barco.', mal: 'Era el material. La fábrica corrige la factura antes de que salga el barco.',
  q: 'El material puede cambiar el código de una mercancía, y con él lo que pagas. Corregirlo antes de que salga cuesta un mensaje. Después cuesta días.', f: 'mx-mat' },

{ id: 'mx-niebla', c: 'mx', l: 'Busan, Corea', u: 4, e: 'niebla', i: 'nube', av: 'Niebla en Busan', t: 'Niebla en el puerto de Busan',
  p: 'Hay tanta niebla que las grúas pararon. Tu contenedor tenía que cambiar de barco hoy y ese barco ya se fue. Tu cliente lo espera en tres semanas.',
  r: ['Transbordo', 'Cuando tu contenedor baja de un barco y sube a otro a medio camino. Si el primero llega tarde, puedes perder el segundo.'],
  h: '¿Qué haces ahora?', k: 'elige',
  o: [['Aparto lugar en el siguiente barco y le aviso la fecha nueva a mi cliente', 'Hay un barco en cuatro días. Tu cliente cambia su fecha sin problema porque le avisaste a tiempo.', 2], ['Lo mando en avión', 'Llega a tiempo, pero el avión cuesta mucho más que el barco. Te quedas casi sin ganancia.', 1], ['Espero a que alguien me llame', 'Nadie aparta tu lugar. Pasan dos barcos y tu contenedor sigue ahí.', 0]],
  q: 'El clima no se puede cambiar. Lo que sí depende de ti es apartar pronto el siguiente lugar y avisar. El avión sirve cuando perder la venta cuesta más que el flete.' },

{ id: 'mx-tormenta', c: 'mx', l: 'Océano Pacífico', u: 5, e: 'tormenta', i: 'rayo', av: 'Tormenta en el mar', t: 'Tormenta en medio del Pacífico',
  p: 'Una tormenta grande se puso en el camino de tu barco, que viaja a Manzanillo. Tu cliente espera la carga en 20 días.',
  r: ['Desvío', 'Cambiar de camino para rodear un peligro. Gasta más días y combustible, y cuida el barco y la carga.'],
  h: '¿Qué camino prefieres?', k: 'ruta', cen: [16, -168],
  o: [['Derecho', '12 días, por la tormenta', 'Las olas mueven los contenedores y varios se dañan. Llega rápido, con cajas mojadas.', 0, ['Océano Pacífico', [24, 178], [18, -155], [10, -132], 'Puerto de Manzanillo'], 'barco'], ['Por el sur', '15 días, mar tranquilo', 'El barco rodea la tormenta. Tarda tres días más y todo llega seco.', 2, ['Océano Pacífico', [2, 172], [-6, -165], [-5, -135], 'Puerto de Manzanillo'], 'barco'], ['Regresar a Busan', '30 días en total', 'La carga está a salvo, pero llega diez días tarde.', 1, ['Océano Pacífico', [24, 138], 'Busan, Corea'], 'barco']],
  q: 'Tenías 20 días y el desvío tarda 15: alcanza. Un retraso corto casi siempre cuesta menos que una carga dañada. En la vida real la ruta la decide el capitán.' },

{ id: 'mx-patio', c: 'mx', l: 'Los Ángeles', u: 6, e: 'lleno', i: 'caja', av: 'Puerto lleno', t: 'No cabe un contenedor más',
  p: 'El puerto de Los Ángeles está lleno y solo te prestan un camión. Tienes tres contenedores y vas a sacar uno por día.',
  r: ['Días libres', 'Los días que el puerto guarda tu contenedor sin cobrarte. Cuando se acaban, cada día cuesta.'],
  h: '¿En qué orden los sacas?', k: 'orden',
  o: ['Fresas, que se echan a perder', 'Juguetes, su último día libre es mañana', 'Sillas, les quedan 6 días libres'], pi: 'Piensa qué se pierde si espera un día: la comida, el dinero o nada.',
  bien: 'Las fresas llegan frescas y los juguetes salen sin pagar de más.', mal: 'Nico acomoda la fila: primero las fresas, luego los juguetes y al final las sillas.',
  q: 'Primero sale lo que se echa a perder. Después, lo que está por empezar a pagar. Lo que aguanta puede esperar.' },

{ id: 'mx-valor', c: 'mx', l: 'Ginebra, Suiza', u: 7, e: 'balanza', i: 'balanza', av: 'Cuentas revueltas', t: 'La cuenta trae de más',
  p: 'Vas a declarar cuánto vale tu carga. En la misma lista alguien juntó gastos del viaje con gastos de tu negocio.',
  r: ['Valor en aduana', 'La cantidad sobre la que se calculan los impuestos. Es lo que pagaste por la mercancía más lo que costó traerla hasta México, como flete y seguro.'],
  h: 'Marca los tres gastos que sí suman al valor en aduana', k: 'marca',
  o: [['Lo que pagaste por la mercancía', 1, 'Es la base de todo.'], ['El flete del barco a Manzanillo', 1, 'Es traerla hasta México.'], ['El seguro del viaje en barco', 1, 'También es parte de traerla.'], ['El camión de Manzanillo a tu tienda', 0, 'Eso pasa cuando ya entró a México. Va aparte en la cuenta.'], ['La renta de tu tienda', 0, 'Es un gasto de tu negocio, no de la mercancía.']],
  bien: 'La balanza queda pareja: declaras lo justo.', mal: 'Nico separa los gastos y la cuenta queda justa.',
  q: 'Se suman el flete y el seguro hasta la entrada a México. El transporte que va después no se suma, siempre que esté separado en los papeles (arts. 65 y 66 de la Ley Aduanera).', f: 'ley-65' },

{ id: 'mx-grua', c: 'mx', l: 'Puerto de Manzanillo', u: 8, e: 'grua', i: 'grua', av: 'Grúa descompuesta', t: 'Solo queda una grúa',
  p: 'Una grúa de Manzanillo se descompuso. La otra puede trabajar 6 horas más hoy y hay tres barcos esperando.',
  r: ['Prioridad', 'Decidir qué va primero cuando no alcanza para todo. Ayuda preguntarte qué se pierde si espera.'],
  h: '¿Cómo repartes las 6 horas de grúa?', k: 'reparte', n: 6, un: ['hora', 'horas'],
  o: [['Medicinas en frío', 'Necesita 3 horas y hoy se le acaba la batería al refrigerador', 3, 3, 'Las medicinas necesitan 3 horas completas o se echan a perder.'], ['Mangos', 'Necesita 2 horas y ya están maduros', 2, 2, 'Los mangos necesitan 2 horas. Mañana ya no se venden.'], ['Muebles', 'Necesita 4 horas y puede terminar mañana', 1, 1, 'A los muebles les toca lo que sobre. Pueden terminar mañana.']],
  bien: 'Las medicinas y los mangos salen hoy. Los muebles empiezan y terminan mañana.', mal: 'Nico reparte las horas: 3 para medicinas, 2 para mangos y 1 para muebles.',
  q: 'Cuando no alcanza, primero va lo que se echa a perder. A los muebles no les pasa nada por esperar un día.' },

{ id: 'mx-rojo', c: 'mx', l: 'Aduana de Manzanillo', u: 9, e: 'semaforo', i: 'semaforo', av: 'Semáforo en rojo', t: 'A tu carga le tocó rojo',
  p: 'Tu contenedor iba a salir de la aduana y el semáforo marcó rojo. Una persona de la aduana va a comparar la carga con tus papeles.',
  r: ['Semáforo fiscal', 'Un sistema que decide si revisan tu carga. En verde sale sin revisión. En rojo la revisan, y no significa que hiciste algo mal.'],
  h: 'Marca los tres papeles que necesitas a la mano', k: 'marca',
  o: [['Pedimento', 1, 'Es lo que declaraste ante la aduana.'], ['Factura de la mercancía', 1, 'Dice qué es, cuánto es y cuánto costó.'], ['Documento de transporte del barco', 1, 'Dice de dónde salió y en qué contenedor viene.'], ['Lista de precios de tu tienda', 0, 'No dice nada de lo que viene en el contenedor.'], ['Fotos de tu bodega', 0, 'La revisión compara la carga, no tu bodega.']],
  bien: 'Todo coincide. La luz cambia y tu contenedor sale.', mal: 'Faltaba un papel. Tu agente lo manda, todo coincide y tu contenedor sale.',
  q: 'En la revisión comparan la mercancía con lo declarado. Si no hay diferencias, te la entregan de inmediato (art. 43 de la Ley Aduanera).', f: 'ley-43' },

{ id: 'mx-canal', c: 'mx', l: 'Canal de Suez', u: 10, e: 'atorado', i: 'barco', av: 'Barco atravesado', t: 'Un barco tapó el canal',
  p: 'Un barco enorme quedó atravesado y nadie puede pasar. El tuyo viene de la India con sillas. Tu cliente las necesita en 40 días y nadie sabe cuándo abrirán.',
  r: ['Plan B', 'Un segundo camino por si falla el primero. Se compara por tres cosas: cuánto tarda, cuánto cuesta y qué tan seguro es.'],
  h: '¿Por dónde sigue tu carga?', k: 'ruta', cen: [-6, 50],
  o: [['Esperar en la fila', 'Nadie sabe cuántos días', 'El canal abre dos semanas después y hay cientos de barcos formados. Tus sillas llegan tarde.', 0, [[6, 80], [2, 68], 'Canal de Suez'], 'barco'], ['Rodear África', '35 días, gasta más combustible', 'Es más largo, pero tiene fecha segura. Las sillas llegan con cinco días de sobra.', 2, [[6, 80], [-16, 62], [-34, 38], [-40, 16], [-22, 2]], 'barco'], ['Bajarlas y mandarlas en avión', '5 días, cuesta diez veces más', 'Llegan rapidísimo. El flete cuesta más que las sillas.', 1, [[6, 80], [18, 62], [30, 40], [34, 18]], 'avion']],
  q: 'Tenías 40 días y por África son 35: alcanza. Una ruta larga con fecha segura le gana a una corta que nadie sabe cuándo abre. El avión es para cosas chicas, caras o urgentes.' },

{ id: 'mx-fila', c: 'mx', l: 'Nuevo Laredo', u: 11, e: 'fila', i: 'camion', av: 'Fila en el puente', t: 'Seis horas de fila en el puente',
  p: 'Hoy hay una fila larguísima de camiones en Nuevo Laredo. Cruzar tarda 6 horas y la bodega del otro lado cierra a las 10 de la noche.',
  r: ['Hora límite', 'Se calcula al revés: empiezas por la hora en que tienes que llegar y le restas lo que tarda el camino.'],
  h: '¿A más tardar a qué hora se forma tu camión?', k: 'ajusta', min: 8, max: 22, paso: 1, de: 20, un: 'hora', ok: [13, 16], ve: (v) => `${v > 12 ? v - 12 : v} de la ${v < 12 ? 'mañana' : v < 19 ? 'tarde' : 'noche'}`.replace('12 de la tarde', '12 del día'), lee: (v) => `Llega a ${{ 18: 'las 6 de la tarde', 24: 'medianoche', 25: 'la 1 de la mañana' }[v + 6] || `las ${v + 6 > 24 ? `${v - 18} de la mañana` : `${v - 6} de la ${v + 6 < 19 ? 'tarde' : 'noche'}`}`}`,
  bajo: 'Sí llega, pero muchas horas antes. Te preguntan por la hora límite.', alto: 'A esa hora la bodega ya cerró. Fórmalo más temprano.',
  bien: 'El camión cruza y la bodega sigue abierta.', mal: 'Nico hace la resta y forma el camión a las 4 de la tarde. Alcanza a llegar.',
  q: 'La bodega cierra a las 10 de la noche. Menos 6 horas de fila, son las 4 de la tarde. Salir un poco antes te da un margen.' },

/* ---------- Legislación Aduanera ---------- */
{ id: 'ley-aviso', c: 'ley', l: 'Pachuca', u: 0, e: 'correo', i: 'papel', av: 'Carta con plazo', t: 'Llegó una carta con plazo',
  p: 'Te llega una carta de una oficina del gobierno. Está escrita como una ley y a la primera leída no se entiende.',
  r: ['Cómo leer una regla', 'Busca cuatro cosas: a quién le toca, qué tiene que hacer, en cuánto tiempo y qué pasa si no lo hace.'],
  h: 'Toca la parte que dice cuánto tiempo tienes', k: 'frase', o: ['La persona que importó la mercancía', 'deberá entregar copia de sus facturas', 'dentro de los 15 días siguientes a este aviso.', 'De lo contrario, pagará una multa.'], a: 2, pi: 'El plazo casi siempre trae un número de días.',
  bien: 'Apuntas la fecha en tu calendario y entregas todo con calma.', mal: 'La parte era "dentro de los 15 días". Nico la apunta en tu calendario.',
  q: 'Las cuatro partes, en orden: a quién le toca, qué debe hacer, en cuánto tiempo y qué pasa si no. El plazo es lo primero que se apunta, porque si se te pasa puedes perder aunque tengas la razón.' },

{ id: 'ley-orden', c: 'ley', l: 'Ciudad de México', u: 1, e: 'libros', i: 'libro', av: 'Leyes revueltas', t: 'Se cayó el librero de las leyes',
  p: 'En una oficina se cayeron los libros de las reglas. Hay que apilarlos otra vez, con el que más manda primero.',
  r: ['Jerarquía', 'Unas reglas mandan sobre otras. La Constitución está arriba de todas. Las leyes van debajo. Luego el Reglamento explica la ley y las Reglas Generales dan el detalle.'],
  h: 'Tócalas de la que más manda a la que menos', k: 'orden', o: ['Constitución', 'Ley Aduanera', 'Reglamento de la Ley Aduanera', 'Reglas Generales de Comercio Exterior'], pi: 'De lo más general a lo más detallado.',
  bien: 'El librero queda derecho, con la Constitución arriba.', mal: 'Nico acomoda los libros: Constitución, Ley, Reglamento y Reglas Generales.',
  q: 'Lo de abajo detalla lo de arriba y no lo puede contradecir. Si una regla te confunde, sube un nivel y lee qué dice la ley.', f: 'ley-1' },

{ id: 'ley-almacen', c: 'ley', l: 'Puerto de Manzanillo', u: 2, e: 'reloj', i: 'reloj', av: 'Corre el almacén', t: 'El almacén empieza a cobrar',
  p: 'Tu contenedor llegó por mar. El almacén te cobra $900 por cada día extra, un precio inventado para este caso. Tienes $1,800 para eso.',
  r: ['Días gratis', 'Si la carga llega por mar, la ley te da 7 días de almacenaje sin costo. Del octavo en adelante se paga (art. 15).'],
  h: '¿Cuántos días puede quedarse, como máximo, con ese dinero?', k: 'ajusta', min: 1, max: 15, paso: 1, de: 3, un: 'días', ok: [9, 9], lee: (v) => v > 7 ? `Pagas $${((v - 7) * 900).toLocaleString('en-US')}` : 'No pagas nada',
  bajo: 'Todavía te alcanza para más. Recuerda que los primeros 7 son gratis.', alto: 'Con esos días pagas más de $1,800.',
  bien: 'Lo sacas a tiempo y no te faltó dinero.', mal: 'Nico cuenta: 7 días gratis más 2 pagados son 9. Lo sacas a tiempo.',
  q: '7 días gratis. Con $1,800 pagas 2 días más, así que son 9. Aunque alcance, sacarlo dentro de los 7 es lo más barato.', f: 'ley-15' },

{ id: 'ley-frio', c: 'ley', l: 'Puerto de Manzanillo', u: 2, e: 'frio', i: 'frio', av: 'Se fue el frío', t: 'Se descompuso el cuarto frío',
  p: 'El almacén del puerto se quedó sin cuarto frío. Hoy entraron tres cargas y nadie las ha recogido.',
  r: ['Abandono', 'Si nadie retira una carga a tiempo, pasa a ser del gobierno. El plazo es de 3 días para lo que se echa a perder, 3 meses para lo que sale del país y 2 meses para lo demás (art. 29).'],
  h: '¿Cuál se vence primero? Ponlas en orden', k: 'orden', o: ['Uvas frescas que importas', 'Sillas que importas', 'Café tostado que exportas'], pi: 'Busca cuál se echa a perder y cuál va de salida.',
  bien: 'Las uvas salen hoy, y las otras dos tienen su fecha apuntada.', mal: 'Nico las ordena: uvas, sillas y café. Las uvas salen hoy.',
  q: 'Uvas: 3 días, porque se echan a perder y no hay dónde conservarlas. Sillas: 2 meses. Café que exportas: 3 meses. Al vencer, la autoridad todavía te avisa y te da unos días más (art. 32).', f: 'ley-29' },

{ id: 'ley-viento', c: 'ley', l: 'Veracruz', u: 3, e: 'olas', i: 'ola', av: 'Viento en Veracruz', t: 'El viento cerró el puerto',
  p: 'Hay mucho viento en Veracruz y hoy no se mueve ningún camión. Tu carga ya está en el almacén y mañana abren temprano.',
  r: ['Despacho', 'Todos los pasos para sacar tu carga de la aduana: declarar en el pedimento, pagar los impuestos y pasar por el semáforo.'],
  h: '¿Cómo aprovechas el día?', k: 'elige',
  o: [['Dejo listo el pedimento y el pago', 'Mañana tu carga es de las primeras en pasar por el semáforo.', 2], ['Descanso y mañana empiezo', 'No pasa nada grave. Mañana haces el papeleo mientras otros ya van saliendo.', 1], ['Mañana la saco y luego pago', 'No te dejan pasar. Sin pago no se puede activar el semáforo.', 0]],
  q: 'Los impuestos se pagan antes de activar el semáforo (art. 83). Casi todo ese trabajo es de papeles y se puede adelantar aunque el puerto esté cerrado.', f: 'ley-83' },

{ id: 'ley-sello', c: 'ley', l: 'Veracruz', u: 3, e: 'candado', i: 'candado', av: 'Sello roto', t: 'El sello llegó roto',
  p: 'Tu contenedor bajó del barco con el sello roto. Puede que no falte nada, o puede que alguien lo haya abierto en el camino.',
  r: ['Previo', 'Abrir y revisar la carga en el almacén antes de declararla. La ley lo permite mientras no la alteres (art. 25).'],
  h: '¿Qué haces primero?', k: 'elige',
  o: [['Pido un previo, cuento todo y tomo fotos', 'Faltan 12 cajas. Declaras lo que de verdad llegó y tienes pruebas para reclamar.', 2], ['Declaro lo que dice la factura', 'El papel dice 200 cajas y llegaron 188. Ahora tu declaración está mal.', 0], ['Le reclamo a la naviera sin abrirlo', 'Te piden pruebas de que falta algo y no tienes ninguna.', 0]],
  q: 'Lo que declaras debe ser lo que de verdad llegó, y se firma bajo protesta de decir verdad (art. 81). El previo sirve justo para saberlo antes.', f: 'ley-25' },

{ id: 'ley-pago', c: 'ley', l: 'Guadalajara', u: 4, e: 'papel', i: 'papel', av: 'Números distintos', t: 'Dos papeles, dos cantidades',
  p: 'Tu empresa de Guadalajara compró bocinas. Antes de declarar, comparas la factura con la transferencia que hiciste.',
  r: ['Valor de transacción', 'Lo que de verdad pagaste por la mercancía. De ahí sale la cantidad sobre la que se calculan los impuestos (art. 64).'],
  h: 'Toca el dato que no coincide', k: 'dato', cab: ['Factura', 'Transferencia'],
  o: [['Vende', 'Lumo Audio', 'Lumo Audio'], ['Compra', 'Tu empresa', 'Tu empresa'], ['Moneda', 'Dólares', 'Dólares'], ['Total', '$8,000', '$16,000'], ['Pedido', '214', '214']], pi: 'Los nombres están bien. Fíjate en los números.',
  bien: 'El proveedor corrige la factura y declaras lo que de verdad pagaste.', mal: 'Era el total. El proveedor corrige la factura y declaras lo que de verdad pagaste.',
  q: 'Si pagaste $16,000, eso se declara. Poner menos baja el impuesto en el papel, pero es una infracción, y la prueba del pago va en tu expediente (arts. 59 y 64).', f: 'ley-64' },

{ id: 'ley-regimen', c: 'ley', l: 'Tijuana', u: 5, e: 'caminos', i: 'flechas', av: 'Cajas sin destino', t: 'Cuatro cajas sin destino',
  p: 'En Tijuana llegaron cuatro cargas y a ninguna le pusieron para qué entra. Sin ese dato no se puede hacer el pedimento.',
  r: ['Régimen', 'Para qué entra una mercancía. Definitivo: se queda en México sin límite y paga. Temporal: entra por un tiempo y luego tiene que regresar.'],
  h: '¿Cómo entra cada una?', k: 'mueve', g: ['Se queda', 'Regresa'],
  o: [['Juguetes para vender en tu tienda', 0, 'Se venden aquí y ya no salen: definitivo.'], ['Tela para coser ropa que se exporta', 1, 'Sale convertida en ropa: temporal.'], ['Un refrigerador para tu oficina', 0, 'Se queda contigo sin límite: definitivo.'], ['Una máquina prestada por un tiempo', 1, 'Se regresa a su dueño: temporal.']],
  bien: 'Cada caja toma su camino y los pedimentos salen hoy.', mal: 'Nico acomoda las cajas y los pedimentos salen hoy.',
  q: 'Definitivo es para quedarse por tiempo ilimitado (art. 96). Lo temporal tiene fecha: si no regresa a tiempo, se considera que está ilegalmente en el país (art. 106).', f: 'ley-96' },

{ id: 'ley-regreso', c: 'ley', l: 'Tijuana', u: 5, e: 'reloj', i: 'reloj', av: 'Plazo por vencer', t: 'La máquina tiene que regresar',
  p: 'Hace meses entró una máquina prestada con permiso temporal. El permiso termina en 10 días y la fábrica todavía la está usando.',
  r: ['Importación temporal', 'La mercancía entra por un tiempo y casi siempre sin pagar el impuesto de importación. A cambio, tiene que regresar antes de su fecha.'],
  h: '¿Qué haces?', k: 'elige',
  o: [['Hoy reviso con mi agente si regresa o si cambia de régimen', 'Hay tiempo para preparar los papeles. La máquina sale tres días antes de la fecha.', 2], ['La uso hasta el último día y luego veo', 'El transporte tarda una semana en conseguirse. Ya no alcanzas.', 0], ['La dejo, nadie se va a acordar', 'El sistema de la aduana tiene la fecha. La máquina queda ilegalmente en el país.', 0]],
  q: 'Pasada la fecha, la mercancía se considera ilegalmente en el país (art. 106). Antes de eso sí hay salidas, y todas necesitan unos días de papeleo.', f: 'ley-106' },

{ id: 'ley-camino', c: 'ley', l: 'Nuevo Laredo', u: 6, e: 'lupa', v: 1, i: 'lupa', av: 'Revisión en camino', t: 'Paran a tu camión en la carretera',
  p: 'Tu camión salió de Nuevo Laredo con herramientas importadas. En la carretera lo paran para revisar que todo entró legal.',
  r: ['Amparar', 'Traer los papeles que prueban que una mercancía extranjera entró legal. Tienen que ir con ella todo el camino (art. 146).'],
  h: 'Marca los dos papeles que amparan la carga', k: 'marca',
  o: [['Pedimento de importación', 1, 'Prueba que entró legal.'], ['Factura con complemento carta porte', 1, 'Dice qué va en el camión, de dónde sale y a dónde va.'], ['Una foto de las herramientas', 0, 'Se ve bonita, pero no prueba cómo entraron.'], ['La tarjeta de tu empresa', 0, 'Dice quién eres, no cómo entró la carga.']],
  bien: 'Los papeles coinciden y el camión sigue su camino.', mal: 'Faltaba un papel. Lo mandas al teléfono del chofer y el camión sigue su camino.',
  q: 'La mercancía extranjera se ampara en todo momento con el pedimento o con la factura electrónica, y si va en camino la factura lleva carta porte (art. 146). Llevar los dos evita discusiones. Sin ellos la pueden embargar (art. 151).', f: 'ley-146' },

{ id: 'ley-diezdias', c: 'ley', l: 'Nuevo Laredo', u: 6, e: 'candado', i: 'candado', av: 'Carga detenida', t: 'Detuvieron tu carga',
  p: 'La aduana detuvo tu carga y te entregó un acta. Tienes 10 días hábiles para mandar tus pruebas. La notificación cuenta desde el lunes 1.',
  r: ['Día hábil', 'Un día de trabajo. Sábados y domingos no cuentan, y los festivos tampoco. Se empieza a contar al día siguiente de la notificación (art. 150).'],
  h: 'Toca el último día para entregar', v: 1, k: 'dia', mes: [30, 0], marca: [[1, 'Notificación']], ok: [15], bajo: 'Todavía te quedan días. Cuenta desde el martes 2 y brinca sábados y domingos.', alto: 'Ese día ya se venció. Empieza a contar el martes 2.',
  bien: 'Entregas a tiempo y tu carga sale.', mal: 'Nico cuenta contigo: el día 10 cae el lunes 15. Entregas a tiempo.',
  q: 'Del martes 2 al viernes 5 van 4. Del lunes 8 al viernes 12 van 9. El lunes 15 es el décimo. Lo mejor es entregar antes y no esperar al último día.', f: 'ley-150' },

{ id: 'ley-perdido', c: 'ley', l: 'Istmo de Tehuantepec', u: 7, e: 'perdido', i: 'duda', av: 'Contenedor perdido', t: 'Nadie encuentra tu contenedor',
  p: 'El tren ya llegó y tu contenedor no aparece en el sistema. Tu agente aduanal te pide comparar sus papeles con los del tren.',
  r: ['Agente aduanal', 'La persona con permiso del gobierno para declarar tu carga ante la aduana. Responde por que los datos que declara sean correctos (art. 54).'],
  h: 'Toca el dato que está mal escrito', k: 'dato', cab: ['Agente', 'Tren'],
  o: [['Contenedor', 'NICO 482 913', 'NICO 482 931'], ['Carga', 'Guitarras', 'Guitarras'], ['Cajas', '120', '120'], ['Peso', '900 kg', '900 kg']], pi: 'Lee los números de uno en uno, despacio.',
  bien: 'Corrigen el número y el contenedor aparece en el patio.', mal: 'Eran el 1 y el 3, volteados. Corrigen el número y el contenedor aparece.',
  q: 'Dos números volteados bastan para que un contenedor no aparezca. El agente responde por los datos que declara, y por eso te pide revisarlos con él antes.', f: 'ley-54' },

/* ---------- Estados Unidos, en inglés sencillo ---------- */
{ id: 'us-correo', c: 'us', l: 'Pachuca', u: 0, e: 'correo', i: 'correo', av: 'Cliente nuevo', t: 'You have a new customer||Tienes un cliente nuevo',
  p: 'Una tienda de Texas te escribió en inglés. Quiere comprar tus lámparas y pone una fecha límite. Antes de contestar tienes que encontrarla.',
  r: ['By + una fecha', '"By Friday" quiere decir el viernes a más tardar. Es como los clientes dicen su fecha límite.'],
  h: 'Tap the part with the deadline||Toca la parte con la fecha límite', k: 'frase', o: ['Hi! We have a store in Texas.||¡Hola! Tenemos una tienda en Texas.', 'We love your lamps.||Nos encantan tus lámparas.', 'We need 200 lamps by March 10.||Necesitamos 200 lámparas a más tardar el 10 de marzo.', 'How much do they cost?||¿Cuánto cuestan?'], a: 2, pi: 'Busca la palabra "by" y el nombre de un mes.',
  bien: 'Contestas con precio y fecha, y el cliente te manda su pedido.', mal: 'Era "by March 10". Contestas con precio y fecha, y el cliente te manda su pedido.',
  q: 'Un correo de compra trae tres datos: qué quiere, cuánto y para cuándo. Si contestas los tres, no tienen que volver a preguntarte.' },

{ id: 'us-precio', c: 'us', l: 'Houston', u: 1, e: 'papel', i: 'papel', av: 'Orden con error', t: 'The order has a mistake||La orden trae un error',
  p: 'Tu comprador de Houston mandó su orden de compra. Antes de fabricar, la comparas con la cotización que le diste.',
  r: ['Quote y purchase order', '"Quote" es tu cotización: el precio que ofreces. "Purchase order" es la orden de compra: lo que el cliente acepta pagar. Tienen que decir lo mismo.'],
  h: 'Tap the line that does not match||Toca el renglón que no coincide', k: 'dato', cab: ['Quote', 'Order'],
  o: [['Product||Producto', 'Belts', 'Belts'], ['Quantity||Cantidad', '1,000', '1,000'], ['Unit price||Precio por pieza', 'US$5.00', 'US$4.50'], ['Payment||Pago', '30 days', '30 days']], pi: 'Compara los números de cada renglón. Uno cambió por centavos.',
  bien: 'Le escribes "The unit price is $5.00" y te manda la orden corregida.', mal: 'Era "unit price". Le escribes y te manda la orden corregida.',
  q: 'Medio dólar por pieza, en 1,000 piezas, son 500 dólares. Preguntar antes de fabricar es normal y se ve profesional.' },

{ id: 'us-canal', c: 'us', l: 'Canal de Panamá', u: 2, e: 'sequia', i: 'gota', av: 'Canal sin agua', t: 'The canal is low on water||Al canal le falta agua',
  p: 'Llovió poco y por el canal pasan menos barcos al día. Tus cajas vienen de Asia y van a Miami. Tu cliente las espera en 20 días.',
  r: ['Low water', '"Low water" es poca agua. Un barco cargado se hunde más, así que con poca agua pasan menos barcos y llevan menos carga.'],
  h: 'Which route is best?||¿Qué ruta conviene más?', k: 'ruta', cen: [6, -84],
  o: [['Wait at the canal||Esperar en el canal', '25 days||25 días', 'La fila avanza lento y las cajas llegan cinco días tarde.', 1, [[-8, -112], [-6, -92], 'Canal de Panamá', [8, -66], 'Miami'], 'barco'], ['Ship, then train||Barco y luego tren', '16 days||16 días', 'Las cajas bajan en Los Ángeles y cruzan en tren. Llegan con cuatro días de sobra.', 2, [[-8, -112], [14, -128], 'Los Ángeles', [34, -104], [28, -82], 'Miami'], 'tren'], ['Around South America||Rodear Sudamérica', '40 days||40 días', 'El barco da toda la vuelta. Llega 20 días tarde y gasta muchísimo combustible.', 0, [[-8, -112], [-32, -98], [-52, -76], [-34, -42], [-4, -36], 'Miami'], 'barco']],
  q: 'Solo una ruta llega en menos de 20 días. Juntar barco y tren se llama "intermodal" y sirve mucho cuando un paso se pone lento.' },

{ id: 'us-documentos', c: 'us', l: 'Washington, D. C.', u: 3, e: 'papel', i: 'papel', av: 'Papeles mezclados', t: 'The papers are mixed up||Los papeles están mezclados',
  p: 'Se mezclaron los datos de dos documentos de tu embarque. Hay que regresar cada dato a su papel antes de mandarlos.',
  r: ['Invoice y packing list', '"Invoice" es la factura: habla de dinero. "Packing list" es la lista de empaque: habla de cajas, pesos y medidas.'],
  h: 'Where does it go?||¿En cuál va?', k: 'mueve', g: ['Invoice', 'Packing list'],
  o: [['Price per unit||Precio por pieza', 0, 'Es dinero: va en la factura.'], ['Number of boxes||Número de cajas', 1, 'Dice cómo va empacado: lista de empaque.'], ['Total to pay||Total a pagar', 0, 'Es dinero: va en la factura.'], ['Gross weight||Peso con todo y empaque', 1, 'Es un peso: lista de empaque.']],
  bien: 'Cada papel dice lo suyo y los dos coinciden.', mal: 'Nico acomoda los datos y los dos papeles coinciden.',
  q: 'Las dos hojas viajan juntas y se comparan. Un truco: si trae signo de pesos, es de "invoice". Si se puede pesar o contar, es de "packing list".' },

{ id: 'us-paro', c: 'us', l: 'Los Ángeles', u: 4, e: 'huelga', i: 'mano', av: 'Puerto detenido', t: 'The port stopped working||El puerto se detuvo',
  p: 'Quienes trabajan en el puerto pararon para pedir un acuerdo. Tu contenedor está adentro y tu cliente pregunta qué pasa.',
  r: ['On hold', '"On hold" quiere decir detenido. Una mala noticia se da en tres partes: qué pasó, qué estás haciendo y cuándo vuelves a escribir.'],
  h: 'What do you write?||¿Qué le escribes?', k: 'elige',
  o: [['The port is on hold. I am looking for another port. I will write again at 3 p.m.||El puerto está detenido. Estoy buscando otro puerto. Vuelvo a escribir a las 3.', 'El cliente contesta "Thank you". Sabe qué pasa y cuándo habrá noticias.', 2], ['Do not worry.||No te preocupes.', 'El cliente se preocupa más. No le dijiste qué pasa.', 0], ['The port is on hold.||El puerto está detenido.', 'Es cierto, pero el cliente te llama tres veces para saber qué vas a hacer.', 1]],
  q: 'El cliente no puede arreglar el puerto, pero sí puede planear si sabe qué haces y cuándo habrá noticias. Cumple con la hora que dijiste, aunque no haya novedades.' },

{ id: 'us-puente', c: 'us', l: 'Nuevo Laredo', u: 5, e: 'fila', i: 'camion', av: 'Fila de camiones', t: 'A long line of trucks||Una fila larga de camiones',
  p: 'Hay mucha fila y tu carga va de Monterrey a Dallas. Para cruzar participan tres camiones distintos y hoy nadie sabe a quién le toca.',
  r: ['Drayage', 'El viaje corto para cruzar el puente. Lo hace un camión que solo va y viene, al que en la frontera le dicen transfer.'],
  h: 'Put the trucks in order||Pon los camiones en orden', k: 'orden', o: ['A Mexican truck goes to Nuevo Laredo||Un camión mexicano llega a Nuevo Laredo', 'The transfer crosses the bridge||El transfer cruza el puente', 'A U.S. truck goes to Dallas||Un camión de Estados Unidos va a Dallas'], pi: 'Sigue el camino en el mapa: Monterrey, la frontera y Dallas.',
  bien: 'Cada camión sabe su turno y la fila avanza.', mal: 'Nico los ordena: camión mexicano, transfer y camión de Estados Unidos.',
  q: 'En Laredo es común ver a tres choferes. Por eso se confirma la hora con los tres: si uno llega tarde, los otros dos esperan.', f: 'us-laredo' },

{ id: 'us-isf', c: 'us', l: 'Miami', u: 6, e: 'reloj', i: 'reloj', av: 'El barco ya carga', t: 'The ship loads on Friday||El barco carga el viernes',
  p: 'Tu contenedor va en barco a Miami. Lo suben el viernes 12 a las 9 de la mañana y todavía no mandas los datos a la aduana de Estados Unidos. Tu oficina abre a las 8.',
  r: ['ISF', 'Los datos de una carga que viaja por mar a Estados Unidos. Se mandan a su aduana, CBP, por lo menos 24 horas antes de subirla al barco.'],
  h: 'What is the last day to send it?||¿Cuál es el último día para mandarlos?', k: 'dia', mes: [30, 0], marca: [[12, 'Sube al barco']], ok: [11], bajo: 'Ese día sirve, pero te preguntan por el último. Resta 24 horas al viernes a las 9.', alto: 'Ya no quedan 24 horas completas antes de que suba al barco.',
  bien: 'CBP recibe los datos a tiempo y el contenedor sube al barco.', mal: 'Era el jueves 11. Nico manda los datos a las 8 y alcanza por una hora.',
  q: '24 horas antes del viernes a las 9 es el jueves a las 9. Si abres a las 8, tienes una hora. El plazo se cuenta desde que suben la carga en el puerto de salida, no desde que llega.', f: 'us-isf' },

{ id: 'us-descripcion', c: 'us', l: 'Nueva York', u: 7, e: 'lupa', i: 'lupa', av: 'Descripción vaga', t: 'What is in this box?||¿Qué hay en esta caja?',
  p: 'En tus papeles la caja solo dice "parts". Nadie en Nueva York sabe qué es, así que no le pueden poner código y la apartaron.',
  r: ['A good description', 'Una buena descripción dice tres cosas: qué es, de qué está hecho y para qué sirve. "Parts" solo quiere decir "piezas".'],
  h: 'Pick the three words that help||Marca las tres que ayudan', k: 'marca',
  o: [['Hinges||Bisagras', 1, 'Dice qué es.'], ['Made of steel||Hechas de acero', 1, 'Dice de qué está hecho.'], ['For wooden doors||Para puertas de madera', 1, 'Dice para qué sirve.'], ['Very good quality||De muy buena calidad', 0, 'Es publicidad. No dice qué es.'], ['Many pieces||Muchas piezas', 0, 'No dice cuántas ni de qué.']],
  bien: 'Ahora dice "Steel hinges for wooden doors". Le encuentran su código y la caja sale.', mal: 'Nico escribe "Steel hinges for wooden doors". Le encuentran su código y la caja sale.',
  q: 'Con qué es, material y uso ya se puede buscar el código. Palabras como "parts" o "goods" provocan preguntas y retrasos.' },

{ id: 'us-detroit', c: 'us', l: 'Detroit', u: 8, e: 'puente', i: 'puente', av: 'Puente cerrado', t: 'The bridge is closed||El puente está cerrado',
  p: 'Cerraron el puente para repararlo. Tienes 6 camiones y una fábrica al otro lado se queda sin piezas si hoy no llegan por lo menos 5.',
  r: ['Capacity', '"Capacity" es cuánto cabe. Si una sola ruta no alcanza, repartes la carga entre varias.'],
  h: 'Where do you send the 6 trucks?||¿A dónde mandas los 6 camiones?', k: 'reparte', n: 6, un: ['camión', 'camiones'],
  o: [['Second bridge||Otro puente', 'Caben 4 camiones hoy', 3, 4, 'En el otro puente caben 4. Aprovéchalo: con menos de 3 no llegas a 5 camiones.'], ['Ferry||Barco que cruza el río', 'Caben 2 camiones hoy', 1, 2, 'En el ferry caben 2 camiones, ni uno más.'], ['Wait here||Esperar aquí', 'Cruza mañana', 0, 1, 'Si esperan más de uno, a la fábrica no le llegan 5.']],
  bien: 'Llegan piezas suficientes y la fábrica no se detiene.', mal: 'Nico manda 4 por el otro puente y 2 en ferry. La fábrica no se detiene.',
  q: 'Primero ves cuánto cabe en cada ruta y luego cuánto urge. Conocer una segunda ruta antes de necesitarla te ahorra un mal día.' },

{ id: 'us-chicago', c: 'us', l: 'Chicago', u: 9, e: 'nieve', i: 'nieve', av: 'Nieve en Chicago', t: 'Snow stopped the trains||La nieve paró los trenes',
  p: 'Nevó en Chicago y los trenes no salen, así que el flete subió. Cada pieza te cuesta $5 de fábrica, $2 de flete y $1 de entrega. Tu cliente paga hasta $12.',
  r: ['Landed cost', 'Lo que cuesta de verdad una pieza puesta en la bodega del cliente: producto, flete y todos los gastos del camino.'],
  h: 'Pick a price. Earn $2 or more||Pon un precio. Gana 2 dólares o más', k: 'ajusta', min: 5, max: 16, paso: 1, de: 6, un: 'dólares por pieza', ok: [10, 12], lee: (v) => v > 8 ? `Ganas $${v - 8} por pieza` : v === 8 ? 'No ganas ni pierdes' : `Pierdes $${8 - v} por pieza`,
  bajo: 'Suma todo: 5 + 2 + 1 = 8. Necesitas ganar por lo menos 2.', alto: 'Tu cliente solo paga hasta 12 dólares.',
  bien: 'El cliente acepta y ganas aunque el flete subió.', mal: 'Nico pone 10 dólares. El cliente acepta y ganas 2 por pieza.',
  q: 'El landed cost es 5 + 2 + 1 = 8 dólares. Con 2 de ganancia son 10. Si solo ves el precio de fábrica, puedes vender perdiendo sin darte cuenta.' },

{ id: 'us-tarimas', c: 'us', l: 'Nueva Orleans', u: 10, e: 'tarimas', i: 'sello', av: 'Tarimas sin sello', t: 'Pallets with no stamp||Tarimas sin sello',
  p: 'Tu carga sale para Nueva Orleans. Alguien juntó tarimas de todo tipo y hay que separar las que no pueden viajar.',
  r: ['IPPC stamp', 'El sello que se quema en la madera para decir que la trataron contra plagas. La madera de empaque lo necesita para entrar a Estados Unidos. El plástico no es madera y no lo lleva.'],
  h: 'Can it travel?||¿Puede viajar?', k: 'mueve', g: ['Can travel||Sí viaja', 'Not yet||Todavía no'],
  o: [['Wood pallet with stamp||Tarima de madera con sello', 0, 'Tiene su sello: puede viajar.'], ['Wood pallet, no stamp||Tarima de madera sin sello', 1, 'Madera sin sello: la pueden rechazar.'], ['Plastic pallet||Tarima de plástico', 0, 'El plástico no lleva plagas de la madera: no necesita sello.'], ['Wood crate, no stamp||Caja de madera sin sello', 1, 'Las cajas de madera también necesitan sello.']],
  bien: 'Solo viaja lo que puede entrar. Tu carga no se detiene.', mal: 'Nico separa las que no traen sello y tu carga no se detiene.',
  q: 'La regla se llama ISPM 15. Si la madera de empaque llega sin marca, no dejan entrar el embarque, aunque lo de adentro esté perfecto.', f: 'us-ispm' },

{ id: 'us-paquete', c: 'us', l: 'Anchorage, Alaska', u: 11, e: 'perdido', v: 1, i: 'duda', av: 'Paquete perdido', t: 'A box is missing||Falta una caja',
  p: 'Tu envío pasó por Anchorage y falta una caja de diez. Tienes que avisarle a tu cliente antes de que él lo note.',
  r: ['Bad news email', 'Un correo de malas noticias va en tres pasos: el problema, lo que estás haciendo y cuándo vuelves a escribir. Corto y sin rodeos.'],
  h: 'Put the email in order||Pon el correo en orden', k: 'orden', o: ['One box is missing.||Falta una caja.', 'We are looking for it now.||La estamos buscando.', 'I will write again today at 5 p.m.||Te vuelvo a escribir hoy a las 5.'], pi: 'Primero qué pasó, luego qué haces y al final cuándo escribes otra vez.',
  bien: 'El cliente agradece el aviso. La caja aparece en otra banda del aeropuerto.', mal: 'Nico ordena el correo y lo manda. La caja aparece en otra banda del aeropuerto.',
  q: 'Si tú das la mala noticia primero, el cliente confía más en ti. El orden ayuda a que la lea rápido y sepa qué esperar.' }
];

/* De dónde sale cada dato que no es inventado: [qué dice, fuente, enlace]. La prueba revisa que cada `f` exista aquí. */
{
  const LEY = ['Ley Aduanera, texto vigente (última reforma DOF 23-10-2026)', 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LAdua.pdf'];
  window.EVENTOS_FUENTES = {
    'mx-aut': ['COFEPRIS ve medicinas, alimentos y cosméticos; SENASICA ve plantas, animales y sus productos', 'Unidad m2 de este curso', 'js/curso-mx.js'],
    'mx-sa': ['Los primeros seis dígitos son del Sistema Armonizado; México agrega dos de la fracción y dos del NICO', 'Unidad m3 de este curso', 'js/curso-mx.js'],
    'mx-mat': ['El material puede cambiar el código de una mercancía', 'Unidad m4 de este curso', 'js/curso-mx.js'],
    'ley-1': ['Constitución, tratados y leyes, Reglamento y Reglas Generales, en ese orden', 'Unidad l1 de este curso', 'js/curso-ley.js'],
    'ley-15': ['Art. 15, fr. V: 7 días de almacenaje gratis en importación por aduana marítima', ...LEY],
    'ley-25': ['Arts. 25 y 81: examinar la mercancía en depósito sin alterarla; declarar bajo protesta de decir verdad', ...LEY],
    'ley-29': ['Arts. 29, fr. II, y 32: abandono en 3 días (perecederos sin instalaciones para conservarlos), 2 meses o 3 meses en exportación; luego avisan', ...LEY],
    'ley-43': ['Art. 43: reconocimiento aduanero y entrega inmediata si no hay irregularidades', ...LEY],
    'ley-54': ['Art. 54: el agente aduanal responde por la veracidad y exactitud de los datos', ...LEY],
    'ley-64': ['Arts. 59, fr. V, y 64: valor de transacción y prueba del pago en el expediente', ...LEY],
    'ley-65': ['Arts. 65 y 66: se suman flete y seguro hasta la entrada; lo posterior no, si va desglosado', ...LEY],
    'ley-83': ['Art. 83: las contribuciones se pagan antes de activar el mecanismo de selección', ...LEY],
    'ley-96': ['Arts. 96 y 106: definitivo es por tiempo ilimitado; lo temporal que no regresa queda ilegalmente en el país', ...LEY],
    'ley-106': ['Arts. 93 y 106: cambio de régimen y retorno en plazo', ...LEY],
    'ley-146': ['Arts. 146 y 151, fr. III: documentos que amparan mercancía extranjera en transporte', ...LEY],
    'ley-150': ['Arts. 150 y 153: 10 días hábiles desde el día siguiente a que surte efectos la notificación', ...LEY],
    'us-laredo': ['En Laredo es común que participen tres camiones y que un transfer cruce el puente', 'Unidad u6 de este curso', 'js/curso-1.js'],
    'us-isf': ['19 CFR 149.2: el ISF va al menos 24 horas antes de cargar en el puerto extranjero', 'Cornell LII, 19 CFR 149.2', 'https://www.law.cornell.edu/cfr/text/19/149.2'],
    'us-ispm': ['La madera de empaque entra tratada y con marca IPPC; las tarimas de plástico no están reguladas', 'USDA APHIS', 'https://www.aphis.usda.gov/plant-imports/wood-packaging-material/import']
  };
}
