/* Casos con decisiones: "Tú decides". Historias que se ramifican: cada decisión mueve dinero, días y confianza, y cambia lo que sigue.
   Leyes revisadas el 31 de diciembre de 2026 (Ley Aduanera con la reforma DOF 23-10-2026, RGCE 2027 y 19 CFR). Los montos son inventados para la historia.
   Una historia: {id, f: dibujo de portada, c: curso, u: unidad, t, p: premisa, cur: moneda, d: dinero inicial, lim: días de referencia, ini: primera escena, esc, fin}
   Una escena: {f: fondo, sem: color del semáforo al entrar, m: [[quién, texto]], r: [concepto, explicación], h: pregunta, o: opciones}
   Una opción: [texto, [dinero, días, confianza], qué pasó, la regla, a dónde sigue, calidad, marca]
     calidad: 2 la mejor, 1 defendible con otro costo, 0 mala. Solo hay una de 2 por escena: con ellas se arma el mejor camino.
     a dónde sigue: clave de otra escena o de un final, o una función que recibe las marcas que llevas ({marca: 1}).
   Un final: [nivel (3 excelente, 2 aceptable, 1 malo), título, texto]. En el curso us los textos en inglés llevan su ayuda después de "||". */
window.HISTORIAS = [
{ id: 'rojo', f: 'aduana', c: 'mx', u: 'm10', t: 'Semáforo en rojo', p: 'Tu contenedor con {N} {p} llegó a Manzanillo. Toño ya te dio un anticipo y quiere recibir su pedido pronto.', cur: '$', d: 120000, lim: 30, ini: 'a',
  esc: {
    a: { f: 'puerto', m: [['mar', 'Ya descargaron tu contenedor. La factura dice {N} {p}.'], ['mar', '¿Lo abrimos para contar antes de declarar, o declaro lo que dice la factura?']],
      r: ['Previo', 'Revisar la carga en el almacén antes de declararla. Sirve para que los papeles digan lo que de verdad llegó.'], h: '¿Qué le contestas?', o: [
      ['Haz el previo y cuenta todo', [-6000, 1, 5], 'Maribel abre las cajas y cuenta pieza por pieza. Pagas las maniobras y pierdes un día.', 'La ley te deja examinar la mercancía mientras espera en el almacén, sin alterarla (art. 25).', 'b', 2],
      ['Declara lo que dice la factura', [0, 0, -5], 'El pedimento sale hoy con los datos de la factura. Nadie ha visto la carga.', 'Quien importa debe declarar lo que de verdad trae. El agente aduanal también responde por los datos (art. 54).', 'd', 0],
      ['Primero pregúntale a la proveedora', [0, 1, 0], 'Le escribes a Lin y esperas su respuesta. El contenedor sigue cerrado.', 'Preguntar ayuda, pero la aduana compara el pedimento con la carga, no con un mensaje (art. 43).', 'c', 1]] },
    b: { f: 'revision', m: [['mar', 'Hay cajas que no vienen en la factura. Son 15% más piezas.'], ['mar', 'Traen una nota de Lin: "Regalo para mi cliente".']],
      r: ['Declarar', 'Decirle a la aduana qué traes, cuánto y cuánto vale. Se hace en el pedimento, bajo protesta de decir verdad.'], h: '¿Qué haces con el regalo?', o: [
      ['Declararlo también, con su valor', [-9000, 1, 10], 'Maribel agrega las piezas al pedimento y pagas lo que les toca. Los papeles ya coinciden.', 'Un regalo también es mercancía. Si no se vendió, su valor se calcula con otro método, por ejemplo el de mercancías idénticas (arts. 64, 71 y 72).', 'e', 2],
      ['Pedir otra factura y esperar', [-4000, 4, 5], 'Lin manda la factura corregida cuatro días después. Ya puedes declarar todo.', 'Es válido y deja mejores papeles. El costo son los días y el almacenaje.', 'e', 1],
      ['No decir nada, son de regalo', [0, 0, -20], 'Maribel te advierte que no conviene. El pedimento sale sin esas piezas.', 'Si lo no declarado pasa del 10% de lo declarado, la ley ordena el embargo (art. 151, fr. IV).', 'd', 0]] },
    c: { f: 'oficina', m: [['lin', 'Creo que puse unas cajas de regalo. No me acuerdo cuántas.'], ['mar', 'Necesito un número exacto para el pedimento.']],
      r: ['Pedimento', 'Es la declaración oficial de lo que entra. Se corrige con libertad antes de activar el semáforo.'], h: '¿Cómo lo resuelves?', o: [
      ['Haz el previo y cuéntalas', [-6000, 1, 5], 'Abren el contenedor y cuentan. Ya no hay que adivinar.', 'El previo es justo para esto: saber qué llegó antes de declararlo (art. 25).', 'b', 2],
      ['Pon una cantidad aproximada', [0, 0, -15], 'Maribel captura un número menor al real. El pedimento ya trae un error.', 'El pedimento se firma bajo protesta de decir verdad. Un cálculo al aire no cuenta como dato (art. 81).', 'd', 0]] },
    d: { f: 'aduana', sem: 'rojo', m: [['rey', 'Buenos días. Vamos a revisar la carga y los documentos.'], ['rey', 'Encontré piezas que no están declaradas. Son 15% más.']],
      r: ['Reconocimiento aduanero', 'La revisión que sigue al semáforo rojo. Comparan la mercancía con el pedimento.'], h: '¿Qué le respondes al oficial?', o: [
      ['Reconocerlo y entregar los papeles', [0, 2, 5], 'El oficial anota que cooperaste. De todos modos levanta un acta y embarga la carga.', 'Como pasa del 10%, procede el embargo. Las piezas no declaradas se separan y el resto queda como garantía (art. 151, fr. IV).', 'f', 2],
      ['Pedir corregir el pedimento ahí mismo', [0, 3, -5], 'El oficial te explica que ya no se puede. Levanta un acta y embarga la carga.', 'Con el reconocimiento en curso no se rectifica. Hay que esperar a que termine sin irregularidades (art. 89).', 'f', 1],
      ['Decir que son muestras sin valor', [0, 3, -15], 'Son cajas completas, iguales a las demás. El oficial no lo acepta y embarga la carga.', 'Lo que entra se declara, aunque sea gratis. Decir algo que no es cierto empeora tu caso.', 'f', 0]] },
    e: { f: 'aduana', sem: 'rojo', m: [['rey', 'Vamos a revisar la carga y los documentos.'], ['mar', 'Tranquilidad. Todo lo que trae está declarado.']],
      r: ['Semáforo rojo', 'Significa que revisan. Puede tocarle a cualquiera: el sistema elige por riesgo y al azar.'], h: '¿Qué haces mientras revisan?', o: [
      ['Tener a la mano factura, flete y fotos', [0, 1, 10], 'Cada duda del oficial se contesta con un papel. Termina el mismo día y todo coincide.', 'Si no hay irregularidades, la mercancía se entrega de inmediato (art. 43).', 'g', 2],
      ['Pedirle que se apure, ya pagaste', [0, 2, -5], 'El oficial sigue a su ritmo y pide un documento que no tenías listo. Sale un día después.', 'Pagar antes es obligatorio y no evita la revisión (arts. 43 y 83).', 'g', 0]] },
    f: { f: 'oficina', m: [['mar', 'Este es el acta de inicio. Abre un procedimiento que se llama PAMA.'], ['mar', 'Desde la notificación tienes 10 días hábiles para defenderte.']],
      r: ['PAMA', 'Procedimiento Administrativo en Materia Aduanera. Empieza con el embargo y sirve para decidir qué pasa con la carga.'], h: '¿Qué decides?', o: [
      ['Entregar pruebas dentro del plazo', [-38000, 22, 10], 'Recuperas lo que sí declaraste. Las piezas de regalo se pierden y pagas lo omitido con multa.', 'Hay 10 días hábiles para pruebas y alegatos (art. 150). Lo que no se ampara con documentos pasa al Fisco (arts. 176, fr. X, y 183-A, fr. III).', 'h', 2],
      ['Dejarlo pasar, total eran de regalo', [-60000, 60, -30], 'Se acaba el plazo y no hay nada a tu favor en el expediente. Toda la carga sigue detenida.', 'El embargo cubre también lo declarado, que queda como garantía. Sin pruebas, la autoridad resuelve con lo que tiene (art. 153).', 'mal', 0]] },
    g: { f: 'almacen', m: [['ton', '¡Ya supe que salió! ¿Cuándo llega?'], ['chu', 'Tengo camión hoy. ¿Ya está la carta porte?']],
      r: ['Carta porte', 'El complemento de la factura que acompaña a la mercancía en carretera. Junto con el pedimento prueba que todo es legal.'], h: '¿Cómo la mandas a Pachuca?', o: [
      ['Camión hoy, con carta porte y pedimento', [-12000, 1, 5], 'Chuy sale con los papeles completos y llega sin contratiempos.', 'La mercancía extranjera debe ir amparada todo el camino (art. 146).', 'gran', 2],
      ['Flete compartido, sale el lunes', [-6000, 4, 0], 'Ahorras la mitad del flete. Toño recibe unos días después y te lo hace notar.', 'Es una decisión de negocio. Mientras lleve sus documentos, cumple con la ley (art. 146).', 'tarde', 1],
      ['Camión hoy, los papeles luego', [-14000, 8, -25], 'Lo paran en una revisión. Chuy no puede comprobar nada y el camión se queda hasta que llegan los papeles.', 'Sin el documento que ampara la carga puede haber embargo (arts. 146 y 151, fr. III).', 'freno', 0]] },
    h: { f: 'tienda', m: [['ton', 'Llevo semanas esperando. ¿Qué pasó con mi pedido?']],
      r: ['Confianza', 'También se mide con tus clientes. Una mala noticia a tiempo cuesta menos que una promesa rota.'], h: '¿Qué le dices a Toño?', o: [
      ['La verdad y una fecha segura', [-5000, 3, 10], 'Se molesta, pero aprecia la claridad. Le haces un descuento y conservas al cliente.', 'Lo que pasó queda en tu expediente electrónico. Guárdalo: la autoridad puede revisarlo después (art. 59, fr. V).', 'caro', 2],
      ['"Llega mañana", aunque no sea cierto', [-15000, 3, -25], 'Mañana no llega. Toño cancela y te pide su anticipo.', 'Aquí no hay artículo: es la parte del trabajo que ninguna ley arregla.', 'mal', 0]] } },
  fin: { gran: [3, 'Rojo sin susto', 'Te revisaron y no encontraron nada raro, porque contaste antes de declarar. Toño abrió con todo en los anaqueles.'], tarde: [2, 'Llegó bien, llegó después', 'El despacho salió limpio y cuidaste el dinero. Solo te faltó avisarle a Toño de la fecha.'], freno: [2, 'Detenido a medio camino', 'El despacho salió bien, pero el viaje sin papeles te costó días y parte de la ganancia.'], caro: [2, 'Una lección cara', 'Perdiste el regalo, pagaste multa y tardaste un mes. Defenderte a tiempo salvó lo demás.'], mal: [1, 'Te quedaste sin cliente', 'Unas cajas sin declarar terminaron en embargo, multa y un pedido cancelado. Un previo lo habría evitado.'] } },

{ id: 'etiqueta', f: 'almacen', c: 'mx', u: 'm9', t: 'La etiqueta que faltaba', p: 'Lin terminó tus {p} en Ningbo. En esta historia, tu fracción pide la etiqueta en español desde la entrada al país.', cur: '$', d: 110000, lim: 45, ini: 'a',
  esc: {
    a: { f: 'fabrica', m: [['lin', 'Tu pedido ya está. Las cajas vienen solo en inglés.'], ['lin', '¿Las mando así o les pongo otra etiqueta?']],
      r: ['NOM', 'Norma Oficial Mexicana. Es obligatoria. La NOM-050 pide datos en español, como qué es, de dónde viene y quién lo importa.'], h: '¿Qué le pides?', o: [
      ['Que pegue una etiqueta en español', [-8000, 4, 10], 'Le mandas el diseño y Lin lo pega en la línea. El barco sale cuatro días después.', 'Etiquetar en la fábrica suele ser lo más barato. Qué NOM te toca se revisa por fracción, en el Anexo 2.4.1 de las reglas de Economía.', 'b', 2],
      ['Mándalas así, las etiqueto al llegar', [0, 0, 0], 'El barco sale hoy. Queda pendiente etiquetar antes de declarar.', 'Se puede: en el almacén de la aduana se permite etiquetar y marcar (art. 25). Cuesta más que en la fábrica.', 'c', 1],
      ['Mándalas así y a ver si pasa', [0, 0, -15], 'El barco sale hoy. Maribel no sabe que falta la etiqueta.', 'Desde 2026, no cumplir una NOM de información comercial también es causa de embargo (art. 151, fr. II).', 'c', 0]] },
    b: { f: 'puerto', m: [['mar', 'Ya llegó. Traen etiqueta en español, qué bien.'], ['mar', 'Solo que no dice el país de origen.']],
      r: ['Información comercial', 'Los datos que ve quien compra. Si falta uno de los obligatorios, la etiqueta no cumple aunque esté en español.'], h: '¿La dejas así?', o: [
      ['Corregirla aquí, antes de declarar', [-6000, 2, 5], 'Pegan una etiqueta nueva en el almacén. Ya trae todos los datos.', 'Antes del semáforo todavía puedes arreglar las cosas sin sanción.', 'e', 2],
      ['Así está bien, es un detalle', [0, 0, -10], 'Maribel presenta la carga con la etiqueta incompleta.', 'Omitir un dato de una NOM de información comercial es una infracción (art. 184, fr. XIV).', 'd', 0]] },
    c: { f: 'almacen', m: [['mar', 'Llegó tu carga. Ninguna caja trae etiqueta en español.'], ['mar', 'Todavía no declaramos. Aquí mismo se puede etiquetar.']],
      r: ['Unidad de inspección', 'Empresa acreditada que revisa si un producto cumple su NOM y lo deja por escrito.'], h: '¿Qué haces?', o: [
      ['Etiquetar todo y pedir la inspección', [-19000, 5, 10], 'Una cuadrilla etiqueta pieza por pieza y la unidad de inspección revisa. Tienes el documento que prueba que cumples.', 'Las normas que se exigen en la entrada se cumplen antes del despacho. El agente verifica que tengas las pruebas (art. 54).', 'e', 2],
      ['Etiquetar solo las cajas de afuera', [-4000, 1, -10], 'Por fuera se ven bien. Por dentro cada pieza sigue en inglés.', 'La etiqueta va en el producto o en su empaque de venta. Es lo que lee quien compra.', 'd', 0],
      ['Declarar ya y etiquetar en mi bodega', [0, 0, -15], 'Maribel presenta la carga sin etiqueta. En esta historia no tienes autorización para hacerlo después.', 'Si la norma se exige al entrar, no basta con prometer que la cumplirás (art. 151, fr. II).', 'd', 0]] },
    d: { f: 'aduana', sem: 'rojo', m: [['rey', 'A esta etiqueta le faltan datos obligatorios. Voy a levantar un acta.'], ['rey', 'Tiene 30 días para comprobar que ya cumple.']],
      r: ['Acta de inicio', 'El documento con el que arranca el procedimiento. Dice qué encontraron y cuánto tiempo tienes.'], h: '¿Qué haces con esos 30 días?', o: [
      ['Corregir la etiqueta y comprobarlo pronto', [-26000, 9, 10], 'Entregas la prueba antes del plazo y pagas una multa. Te devuelven la carga.', 'Si lo arreglas en 30 días, la multa va del 2% al 10% del valor comercial (regla 3.7.20 y art. 185, fr. XIII).', 'f', 2, 'acta'],
      ['Alegar que Toño las etiqueta', [0, 18, -15], 'Mandas un escrito. No cambia nada y ya se fueron 18 días.', 'La obligación es de quien importa. El plazo sigue corriendo mientras discutes.', 'g', 0, 'acta'],
      ['Dejarlas, salen caras', [-60000, 40, -30], 'El plazo vence. Pierdes la carga y además te llega la multa.', 'Sin comprobarlo, la multa sube a entre 250% y 300% del valor comercial y la carga pasa al Fisco (arts. 178, fr. IV, y 183-A, fr. IV).', 'mal', 0]] },
    e: { f: 'aduana', sem: 'verde', m: [['mar', 'Salió verde. Puedes llevarte la carga.'], ['mar', '¿Qué hago con los comprobantes de la etiqueta?']],
      r: ['Desaduanamiento libre', 'Es el verde: sale sin revisión. La autoridad puede revisar la operación más adelante.'], h: '¿Qué le contestas?', o: [
      ['Guárdalos en el expediente', [0, 1, 10], 'Quedan junto al pedimento, la factura y las fotos.', 'Cada pedimento lleva su expediente electrónico (art. 59, fr. V). Consérvalo por lo menos cinco años.', 'f', 2],
      ['Ya no hacen falta, salió verde', [0, 1, -15], 'Se quedan en un correo que nadie vuelve a encontrar.', 'El verde no quita las facultades de revisión (art. 43). Sin papeles, te toca demostrar todo de nuevo.', 'f', 0, 'sinexp']] },
    f: { f: 'tienda', m: [['ton', 'Recibí tus {p}. Profeco anda revisando etiquetas en la zona.'], ['ton', '¿Tienes algo que pruebe que cumplen?']],
      r: ['Profeco', 'La procuraduría que cuida a quien compra. Puede revisar etiquetas en las tiendas.'], h: '¿Cómo le ayudas?', o: [
      ['Mandarle copia de lo que tengas', [0, 1, 10], 'Le mandas lo que guardaste y le dices qué revisar en cada etiqueta.', 'La norma se cumple en la entrada y también en el punto de venta.', (m) => m.acta || m.sinexp ? 'justo' : 'gran', 2],
      ['Que le quite la etiqueta, se ve fea', [-9000, 3, -25], 'Quedan bonitas y fuera de norma. Toño tiene que retirarlas y te las regresa.', 'La etiqueta obligatoria acompaña al producto hasta quien lo compra.', 'justo', 0]] },
    g: { f: 'oficina', m: [['mar', 'Ya pasaron 18 días de los 30. Sigue faltando la etiqueta.'], ['mar', 'Si empezamos hoy, alcanza.']],
      r: ['Plazo', 'El tiempo para hacer algo. Si se te pasa, puedes perder aunque tengas la razón.'], h: '¿Qué decides?', o: [
      ['Corregir hoy mismo', [-32000, 7, 5], 'Pagas horas extra a la cuadrilla y entregas la prueba a cinco días del límite.', 'Cuenta el día en que lo compruebas, no el día en que empezaste (regla 3.7.20).', 'f', 2],
      ['Mandar otro escrito', [-60000, 30, -25], 'El plazo vence con la etiqueta igual. Pierdes la carga y te multan.', 'Sin cumplimiento comprobado en 30 días, la mercancía pasa al Fisco (art. 183-A, fr. IV).', 'mal', 0]] } },
  fin: { gran: [3, 'Con todo y etiqueta', 'Resolviste la norma antes de declarar, que es cuando cuesta poco. Toño vende con calma.'], justo: [2, 'Cumpliste a la segunda', 'La carga llegó a la tienda, con un gasto o un riesgo que se podía evitar. La etiqueta se arregla antes del semáforo.'], mal: [1, 'Perdiste la carga', 'El costo de una etiqueta terminó siendo el de todo el contenedor, más una multa.'] } },

{ id: 'otro', f: 'revision', c: 'mx', u: 'm7', t: 'Esto no fue lo que pedí', p: 'Pediste {N} {p} sencill{o}s. En el almacén de Manzanillo abren la primera caja y hay una sorpresa.', cur: '$', d: 150000, lim: 40, ini: 'a',
  esc: {
    a: { f: 'revision', m: [['mar', 'Hicimos el previo. {raro}'], ['mar', 'Así no venía en tu pedido. ¿Qué hacemos?']],
      r: ['Ficha técnica', 'El documento que dice de qué está hecho, qué hace y cómo funciona un producto. El anuncio no sirve para clasificar.'], h: 'Todavía no declaras. ¿Qué sigue?', o: [
      ['Pedirle a Lin la ficha técnica nueva', [0, 1, 10], 'La ficha llega en un día y explica la función nueva. Ya sabes qué tienes enfrente.', 'Primero conoces el producto y luego buscas su código. Una función extra puede cambiar la fracción.', 'c', 2],
      ['Declarar con la fracción de siempre', [0, 0, -10], 'El pedimento sale hoy, con el código del modelo que pediste.', 'Se clasifica lo que llegó. Tú y tu agente responden por la fracción (arts. 54 y 81).', 'd', 0],
      ['No mover nada y reclamarle a Lin', [-3000, 3, 0], 'Pasan tres días de correos. El almacén sigue contando.', 'Reclamar es tu derecho. Solo cuida los días gratis: por mar son 7 (art. 15, fr. V).', 'b', 1]] },
    b: { f: 'fabrica', m: [['lin', 'Perdón, mandamos el modelo equivocado.'], ['lin', '¿Te lo quedas con descuento o me lo regresas?']],
      r: ['Depósito ante la aduana', 'La etapa en que la carga espera en el puerto, antes de elegir su régimen. Todavía se puede regresar.'], h: '¿Qué te conviene?', o: [
      ['Me lo quedo, con descuento por escrito', [15000, 1, 5], 'Lin manda una factura corregida y te devuelve parte del pago. También te manda la ficha técnica.', 'Un descuento real y comprobable sí cuenta para el valor: es lo que de verdad pagaste (art. 64).', 'c', 2],
      ['Lo regreso a China', [-30000, 16, 5], 'Pagas maniobras y espera. La carga sale de regreso sin haber entrado a México.', 'Se puede antes de activar el semáforo, salvo mercancía prohibida, peligrosa o con adeudos (art. 92).', 'regreso', 1]] },
    c: { f: 'oficina', m: [['mar', 'Con esta ficha me quedan dos fracciones posibles.'], ['mar', 'Una paga más arancel que la otra.']],
      r: ['Regla General 3', 'Cuando caben dos partidas: gana la más específica. Si no, la que le da su carácter esencial. Si tampoco, la última en la tarifa.'], h: '¿Cómo lo resuelves?', o: [
      ['Consultar al SAT y pagar la tasa alta', [-26000, 3, 15], 'Presentas la consulta y declaras con la tasa más alta. La carga puede salir mientras contestan.', 'Así lo permite el artículo 47. Si te tocaba menos, recuperas la diferencia. Si debías más, ajustas sin sanción.', 'e', 2],
      ['Analizar las reglas y dejarlo por escrito', [-12000, 2, 5], 'Revisan notas y reglas, eligen una fracción y guardan el razonamiento con la ficha.', 'Es válido y muy común. El riesgo es que la autoridad lo vea distinto, y ahí tu análisis es tu defensa.', 'f', 1],
      ['Usar la que paga menos', [-6000, 0, -20], 'Ahorras hoy. Nadie anotó por qué se eligió esa.', 'La fracción sale de lo que el producto es. El arancel viene después.', 'd', 0]] },
    d: { f: 'aduana', sem: 'rojo', m: [['rey', 'La mercancía es la que declaró, pero no va en esta fracción.'], ['rey', 'A la que le toca paga más.']],
      r: ['Contribución omitida', 'Lo que debiste pagar y no pagaste. Sobre esa cantidad se calcula la multa.'], h: '¿Qué haces?', o: [
      ['Aceptarlo y pagar cuanto antes', [-32000, 6, 5], 'Pagas la diferencia, sus recargos y la multa con descuento. La carga sale.', 'La multa va de 130% a 150% de lo omitido (art. 178, fr. I). Baja 20% si la pagas en 30 días (art. 199, fr. II).', 'g', 2, 'multa'],
      ['Pedir que analicen una muestra', [-38000, 20, 0], 'El dictamen tarda y confirma lo que dijo el oficial. Pagas igual, tres semanas después.', 'Sirve cuando de verdad hay duda sobre qué es el producto. Aquí la ficha ya lo decía.', 'g', 1, 'multa'],
      ['Decir que fue culpa de Maribel', [-38000, 5, -15], 'El oficial anota tu dicho y cobra igual. Maribel también tiene que responder.', 'El agente responde por la clasificación (art. 54) y tú por las contribuciones. Una cosa no quita la otra.', 'g', 0, 'multa']] },
    e: { f: 'oficina', m: [['mar', 'Tu carga salió hace meses y hoy contestó el SAT.'], ['mar', 'Te tocaba la tasa más baja. Pagaste de más.']],
      r: ['Rectificar', 'Corregir un pedimento. Después del semáforo también se puede, con los límites del artículo 89.'], h: '¿Lo dejas así?', o: [
      ['Rectificar y recuperar la diferencia', [14000, 2, 5], 'Maribel corrige el pedimento y la diferencia queda a tu favor.', 'Puedes compensarla o pedir la devolución (art. 47).', 'g', 2],
      ['Dejarlo, es mucho trámite', [0, 0, 0], 'Te ahorras el papeleo y pierdes ese dinero. La respuesta te sirve para el próximo pedido.', 'Nadie te obliga a pedirlo. Compara lo que recuperas con lo que cuesta el trámite.', 'g', 1]] },
    f: { f: 'oficina', m: [['mar', 'La carga salió bien. Meses después llegó una carta del SAT.'], ['mar', 'Quieren saber por qué usaste esa fracción.']],
      r: ['Comprobación', 'La autoridad puede revisar una operación aunque haya salido en verde (art. 43).'], h: '¿Cómo contestas?', o: [
      ['Mandar ficha, notas y análisis', [0, 2, 10], 'Tu respuesta explica cada paso. Cierran la revisión sin diferencias.', 'Por eso se escribe el razonamiento el mismo día y se guarda en el expediente (art. 59, fr. V).', 'g', 2],
      ['"Así la usa todo el mundo"', [-28000, 8, -15], 'No les basta. Determinan otra fracción y te cobran la diferencia con multa.', 'Lo que hagan otros no prueba qué es tu producto. Cuentan el texto de la partida, las notas y las reglas.', 'g', 0, 'multa']] },
    g: { f: 'tienda', m: [['ton', 'Estos vienen distintos a los que te pedí.'], ['ton', '¿Los vendo igual o qué hago?']],
      r: ['Cliente informado', 'Si el producto cambió, también cambian el precio, el uso y a veces las normas que le tocan.'], h: '¿Qué le dices?', o: [
      ['Explicarle el cambio y darle opciones', [5000, 1, 10], 'Le das la ficha y un precio nuevo. Se queda con casi todo.', 'Un aparato con batería puede pedir otra norma. Revísala con la fracción correcta.', (m) => m.multa ? 'justo' : 'gran', 2],
      ['"Son los mismos, no te fijes"', [-20000, 4, -30], 'Sus clientes se quejan y Toño te regresa el pedido completo.', 'Vender algo distinto a lo acordado rompe el trato, aunque la aduana ya lo haya dejado pasar.', 'mal', 0]] } },
  fin: { gran: [3, 'Lo convertiste en oportunidad', 'Abriste la caja, entendiste el producto y lo declaraste como era. Ahora tienes un modelo nuevo que vender.'], justo: [2, 'Salió, con multa', 'El producto llegó a la tienda. Pagaste de más por no estudiar lo que había en la caja.'], regreso: [2, 'De vuelta a la fábrica', 'Regresarlo costó, pero no importaste algo que no querías. Toño tendrá que esperar el siguiente barco.'], mal: [1, 'Pedido devuelto', 'La carga entró, pero perdiste la confianza de quien la iba a vender.'] } },

{ id: 'tormenta', f: 'tormenta', c: 'mx', u: 'm11', t: 'Tormenta en el Pacífico', p: 'Vas a comprar otr{o}s {N} {p}. Lin te pide elegir el Incoterm, la regla que dice quién paga el barco y desde dónde el riesgo es tuyo.', cur: '$', d: 160000, lim: 45, ini: 'a',
  esc: {
    a: { f: 'fabrica', m: [['lin', 'Tu pedido está listo. ¿Te lo vendo FOB o CIF?'], ['lin', 'Con FOB tú contratas el barco. Con CIF lo pago yo y va en el precio.']],
      r: ['FOB y CIF', 'En los dos, el riesgo pasa a ti cuando la carga sube al barco en Ningbo. Cambia quién paga el flete y el seguro.'], h: '¿Cómo compras?', o: [
      ['FOB, con mi flete y un seguro amplio', [-38000, 1, 5], 'Contratas el barco y una póliza que cubre casi todo. Sale un poco más caro.', 'En FOB el seguro lo decides tú. Para contenedores, la ICC recomienda FCA, que funciona parecido y pasa el riesgo desde la terminal.', 'b', 2, 'amplio'],
      ['CIF Manzanillo, que Lin pague todo', [-34000, 0, 0], 'Es cómodo: un solo precio. Lin contrata el seguro más básico.', 'En CIF el vendedor solo está obligado a la cobertura mínima, las cláusulas C. Puedes pedirle una mejor y pagarla.', 'b', 1, 'basico'],
      ['FOB sin seguro, para ahorrar', [-30000, 0, -5], 'Ahorras unos miles de pesos. Si algo pasa en el mar, lo pagas tú.', 'FOB no obliga a nadie a asegurar. El riesgo del viaje es tuyo de todos modos.', 'b', 0]] },
    b: { f: 'muelle', m: [['lin', 'Ya están cargando el contenedor.'], ['lin', '¿Pago por reforzar el empaque? Cuesta un poco más.']],
      r: ['Empaque', 'Tiene que aguantar humedad, golpes y cajas encima. Muchas pólizas no pagan si el daño fue por mal empaque.'], h: '¿Qué le dices?', o: [
      ['Sí, y mándame fotos', [-5000, 1, 5], 'Ponen plástico, esquineros y bolsas contra la humedad. Te llegan fotos de todo.', 'El empaque suma al valor en aduana, igual que el flete y el seguro hasta la entrada (art. 65).', 'c', 2, 'fuerte'],
      ['Solo mándame fotos de la carga', [0, 1, 0], 'Las fotos muestran cajas de cartón, bien acomodadas y sin protección extra.', 'Las fotos no protegen la carga, pero prueban cómo salió de la fábrica.', 'c', 1],
      ['Así déjalo, la caja aguanta', [0, 0, -5], 'Cierran el contenedor y sube al barco.', 'Si el empaque no era suficiente, la aseguradora puede negarse a pagar.', 'c', 0]] },
    c: { f: 'tormenta', m: [['iva', 'Su barco pasó por una tormenta. Entró agua en varios contenedores.'], ['iva', 'El suyo es uno de ellos. Llegará tres días tarde.']],
      r: ['Quién corre el riesgo', 'Quien lo tenía en ese momento. En FOB y en CIF, desde que subió al barco eres tú.'], h: 'El barco sigue en el mar. ¿Qué haces?', o: [
      ['Avisar hoy al seguro y a Toño', [0, 21, 10], 'Dejas constancia desde el primer día. Toño mueve su fecha de apertura.', 'Las pólizas piden avisar pronto. Si no hay seguro, avisarle al cliente sigue siendo lo correcto.', 'd', 2],
      ['Esperar a que llegue y ver', [0, 21, -5], 'Pasan tres semanas sin que nadie sepa nada.', 'No es una falta, pero pierdes tiempo para conseguir reposición y te expones a que el seguro reclame el retraso.', 'd', 1],
      ['Exigirle a Lin que lo pague', [0, 22, -10], 'Lin contesta con el contrato: la carga ya estaba a bordo. La relación se enfría.', 'En FOB y CIF el riesgo pasó a ti a bordo, en Ningbo. En CIF el vendedor paga el barco, pero ya no responde por el viaje.', 'd', 0]] },
    d: { f: 'revision', m: [['mar', 'Abrimos el contenedor. Hay cajas mojadas.'], ['mar', 'Las demás están bien. ¿Cómo lo manejamos?']],
      r: ['Constancia de daño', 'Un documento con fecha, fotos y firma de quien entrega. Sin ella es difícil cobrar.'], h: 'Todavía no declaras. ¿Qué haces?', o: [
      ['Previo con fotos y constancia del daño', [-5000, 2, 10], 'Separan lo dañado, cuentan lo sano y la naviera firma cómo entregó.', 'El previo te deja revisar sin alterar la carga (art. 25). Declaras lo que de verdad llegó.', (m) => m.amplio ? 'e' : m.basico ? 'f' : 'g', 2, 'prueba'],
      ['Declarar como si nada', [0, 1, -10], 'La carga sale completa en el papel. Nadie anotó cómo venía.', 'Sin anotarlo al recibir, será tu palabra contra la de la naviera.', (m) => m.amplio ? 'e' : m.basico ? 'f' : 'g', 0],
      ['Abandonarlo todo', [-20000, 1, -20], 'Firmas un escrito y la carga pasa al Fisco. También lo que venía sano.', 'Es el abandono expreso (art. 29). Conviene solo cuando la carga vale menos que sacarla.', 'mal', 0]] },
    e: { f: 'oficina', m: [['pao', 'Su póliza amplia sí cubre daño por agua.'], ['pao', '¿Qué me puede mandar para revisar el caso?']],
      r: ['Cláusulas A', 'La cobertura más amplia. Paga casi cualquier daño accidental, salvo lo que la póliza excluye.'], h: '¿Qué le mandas?', o: [
      ['Todo lo que tenga y una lista de lo dañado', [32000, 6, 5], 'Paola revisa factura, conocimiento de embarque y fotos. Te pagan la mayor parte de lo que se mojó.', 'Se cobra con papeles: valor de la factura, documento de transporte y prueba del daño.', 'h', 2],
      ['Solo la factura y que ellos vean', [12000, 14, -5], 'Te piden más papeles dos veces. Pagan menos y tarde.', 'La aseguradora paga lo que puedas probar.', 'h', 0]] },
    f: { f: 'oficina', m: [['pao', 'Su seguro CIF es el básico, cláusulas C.'], ['pao', 'Cubre hundimiento, incendio o choque. Lo que se mojó con la tormenta no entra.']],
      r: ['Cláusulas C', 'La cobertura mínima. Paga una lista corta de desastres y deja fuera la mayoría de los daños por agua.'], h: '¿Cómo sigues?', o: [
      ['Vender lo sano y reponer lo demás', [-16000, 4, 5], 'Toño recibe una parte ya y el resto después. Absorbes la pérdida.', 'El seguro cubre lo que dice la póliza. Léela antes de que zarpe el barco.', 'h', 2],
      ['Pelear el reclamo de todos modos', [-10000, 15, 0], 'Guardas la negativa por escrito y pides una segunda revisión. Te dan muy poco.', 'Tienes derecho a pedirlo y a veces sale algo. Cuesta tiempo.', 'h', 1]] },
    g: { f: 'oficina', m: [['mar', 'Busqué tu póliza y no hay ninguna.'], ['mar', 'Lo que se mojó va por tu cuenta.']],
      r: ['Carga sin seguro', 'La naviera casi siempre tiene un límite de responsabilidad, y una tormenta suele dejarla fuera.'], h: '¿Qué haces con la pérdida?', o: [
      ['Vender lo sano y reponer lo demás', [-30000, 6, 5], 'Pagas de tu bolsa la reposición y el flete. Toño recibe en dos partes.', 'El ahorro del seguro salió más caro que la póliza.', 'h', 2],
      ['Mezclar lo mojado con lo sano', [-12000, 2, -35], 'Toño lo nota el primer día y te regresa todo.', 'Entregar mercancía dañada sin avisar te deja sin cliente y con una reclamación.', 'mal', 0]] },
    h: { f: 'tienda', m: [['ton', 'Ya abrí con lo que llegó. Quiero otro pedido.'], ['ton', '¿Qué vas a cambiar esta vez?']],
      r: ['CIP', 'El vendedor paga el transporte y un seguro amplio, cláusulas A. Sirve para contenedores y cualquier transporte.'], h: '¿Cómo compras la próxima?', o: [
      ['FCA o CIP, con seguro amplio', [-6000, 1, 10], 'Lo dejas escrito en el pedido, con el lugar exacto de entrega.', 'FCA y CIP son para cualquier transporte y van mejor con contenedores. FOB y CIF nacieron para carga que sube directo al barco.', (m) => m.amplio && m.fuerte && m.prueba ? 'gran' : 'justo', 2],
      ['Igual, no creo que se repita', [0, 1, -15], 'Pides lo mismo de la misma forma. Toño se queda pensando.', 'El clima no avisa. El Incoterm y la póliza sí se pueden elegir.', (m) => m.amplio ? 'justo' : 'mal', 0]] } },
  fin: { gran: [3, 'Tormenta bajo control', 'No pudiste evitar el mal tiempo, pero ya habías decidido quién pagaba. El seguro respondió y Toño abrió.'], justo: [2, 'Llegaste a puerto', 'Entregaste y aprendiste qué cubre tu compra. Parte de la pérdida salió de tu bolsa.'], mal: [1, 'El mar se llevó la ganancia', 'El daño fue por la tormenta, pero lo caro fue no decidir antes quién lo pagaba.'] } },

{ id: 'pama', f: 'carretera', c: 'ley', u: 'l6', t: 'Diez días hábiles', p: 'Tus {p} ya salieron de la aduana y van en camión a Pachuca. La autoridad lo detiene para revisar y el operador no trae el pedimento.', cur: '$', d: 145000, lim: 60, ini: 'a',
  esc: {
    a: { f: 'carretera', m: [['chu', 'Me pararon. Quieren ver que la carga entró legal.'], ['chu', 'Solo traigo la nota del flete. ¿Qué les digo?']],
      r: ['Legal estancia', 'Que la mercancía extranjera puede estar en México. Se prueba con el pedimento, una nota de venta o un CFDI con carta porte (art. 146).'], h: 'El contador que tiene el pedimento no contesta. ¿Qué haces?', o: [
      ['Que coopere y anoten que sí hay pedimento', [0, 0, 5], 'Chuy lo dice con calma y queda por escrito. Sin papeles a la vista, embargan la carga y el camión.', 'No traer la documentación es causa de embargo precautorio (art. 151, fr. III). Lo que pidas que conste te ayuda después.', 'b', 2],
      ['Mandarle una factura de otra compra', [0, 1, -30], 'Las cantidades no coinciden y se dan cuenta. Embargan y anotan el intento.', 'Presentar un papel que no corresponde puede tomarse como documento falso: es una agravante (art. 198) y puede tener consecuencias penales.', 'b', 0, 'falso'],
      ['Que arranque y se vaya', [-8000, 1, -25], 'Lo alcanzan kilómetros adelante. Ahora también hay un problema con el operador.', 'La autoridad puede verificar mercancía en transporte en todo el país (art. 144).', 'b', 0]] },
    b: { f: 'almacen', m: [['rey', 'Esta es el acta de inicio. Describe la carga y el motivo.'], ['rey', 'Nombre dos testigos y un domicilio para notificarle.']],
      r: ['Acta de inicio', 'El documento que abre el PAMA. Dice los hechos, la mercancía y que tienes 10 días hábiles para defenderte (art. 150).'], h: 'Llegaste a tiempo para firmar. ¿Qué haces?', o: [
      ['Leerla, nombrar testigos y dar domicilio', [0, 1, 5], 'Encuentras un error en el número de cajas y lo corrigen antes de firmar.', 'El acta es la base de todo el procedimiento. Si algo está mal, pide que conste ahí mismo (art. 150).', 'c', 2],
      ['Firmar rápido para terminar', [0, 0, -5], 'Te llevas tu copia. En la noche ves que dice más cajas de las que había.', 'Podrás aclararlo con pruebas, pero empiezas explicando un documento que ya firmaste.', 'c', 1],
      ['No firmar ni dar domicilio', [0, 0, -15], 'El acta se levanta igual. Los avisos se publican en lugar de llegarte, y te enteras tarde.', 'Negarte no detiene el procedimiento. Sin domicilio, te notifican como dice el Código Fiscal, por ejemplo por estrados: un tablero público (art. 150).', 'c', 0, 'tarde']] },
    c: { f: 'despacho', m: [['ort', 'Soy la licenciada Ortega. La notificación ya surtió efectos.'], ['ort', 'El plazo para pruebas y alegatos ya está corriendo.']],
      r: ['Día hábil', 'No cuentan sábados, domingos ni festivos. Diez días hábiles son unas dos semanas de calendario.'], h: '¿Cuándo entregamos la defensa?', o: [
      ['Esta semana, con calma y completa', [-15000, 9, 10], 'El contador aparece con el pedimento. Entregan el séptimo día hábil.', 'Son 10 días hábiles desde el día siguiente a que surte efectos la notificación (arts. 150 y 153).', 'd', 2],
      ['Entregarla y dejar una garantía', [-62000, 6, 5], 'Recuperas la carga en días, mientras sigue el procedimiento. Ese dinero queda detenido.', 'El embargo se puede sustituir por una garantía, salvo los casos del artículo 183-A (art. 154). Aquí se pagó antes de presentar la carga.', 'd', 1, 'garantia'],
      ['Hay tiempo, son cuatro meses', [-5000, 20, -20], 'El plazo vence sin que entregues nada.', 'Los cuatro meses son para que la autoridad resuelva (art. 153). Los tuyos son 10 días hábiles.', 'f', 0]] },
    d: { f: 'despacho', m: [['ort', 'Tenemos que probar que la carga entró legalmente.'], ['ort', '¿Qué metemos al expediente?']],
      r: ['Prueba', 'Un documento que demuestra un hecho. Sirve si conecta tu mercancía con su entrada legal.'], h: '¿Qué pruebas presentas?', o: [
      ['Pedimento, pago y CFDI con carta porte', [0, 10, 10], 'Cada caja del acta aparece en el pedimento. La autoridad resuelve a tu favor.', 'Si las pruebas acreditan la legal estancia, se resuelve de inmediato, sin sanción, y te devuelven la mercancía (art. 153).', (m) => m.garantia ? 'g' : 'e', 2],
      ['Una carta que explique que soy honesto', [0, 30, -15], 'La carta es sincera y no prueba nada.', 'Lo que se discute es si la mercancía entró legal. Eso se demuestra con documentos (art. 146).', 'f', 0]] },
    e: { f: 'almacen', m: [['rey', 'La resolución salió a su favor. Ya puede retirar su carga.'], ['chu', 'Tengo camión el jueves. ¿Voy por ella?']],
      r: ['Abandono', 'Cuando nadie recoge la mercancía a tiempo, pasa a ser del Fisco. También aplica a la que te devuelven (art. 29).'], h: '¿Cuándo la recoges?', o: [
      ['El jueves, con todos los papeles', [-9000, 3, 10], 'Chuy lleva el pedimento, la resolución y la carta porte. Llega sin problemas.', 'Desde que queda a tu disposición tienes dos meses. Retirarla pronto también ahorra almacenaje (art. 29).', (m) => m.falso || m.tarde ? 'justo' : 'gran', 2],
      ['Cuando termine de vender lo otro', [-22000, 45, -10], 'Pagas mes y medio de almacén y llegas a dos semanas del abandono.', 'El plazo es de dos meses desde que está a tu disposición (art. 29). Dejarlo correr sale caro.', 'justo', 0]] },
    f: { f: 'despacho', m: [['ort', 'La resolución salió en contra. No se probó la legal estancia.'], ['ort', 'Hay multa y la mercancía pasa al Fisco.']],
      r: ['Recurso de revocación', 'Le pides a la autoridad que corrija su resolución. Es opcional: también puedes ir directo al tribunal (art. 203).'], h: 'Todavía hay algo que hacer. ¿Qué eliges?', o: [
      ['Impugnarla, ahora con el pedimento', [-32000, 60, 10], 'La licenciada presenta el recurso con las pruebas que faltaron. La pelea sigue, con la carga detenida.', 'El recurso es optativo antes del tribunal (art. 203). Es más lento y caro que defenderte en los primeros 10 días.', 'pelea', 2],
      ['Pagar la multa pronto y cerrar', [-48000, 5, 0], 'La multa baja un poco. La carga no regresa.', 'Si pagas dentro de 30 días, la multa se reduce 20% (art. 199, fr. II).', 'mal', 1],
      ['Ignorarla', [-65000, 60, -30], 'La multa crece y el cobro llega de todos modos.', 'Una resolución que nadie impugna queda firme y se puede cobrar por la fuerza.', 'mal', 0]] },
    g: { f: 'tienda', m: [['ton', 'Gracias por conseguirla tan rápido.'], ['ort', 'Ya ganamos. Hay que pedir que liberen tu garantía.']],
      r: ['Garantía', 'El dinero o documento que dejas para asegurar lo que podrías deber. Si ganas, se libera.'], h: '¿Qué haces?', o: [
      ['Pedir la liberación esta semana', [42000, 8, 5], 'Recuperas casi todo. La diferencia fue el costo de tenerla.', 'Si las pruebas te dan la razón, se ordena liberar la garantía (art. 153).', (m) => m.falso || m.tarde ? 'justo' : 'gran', 2],
      ['Luego, ahorita estoy vendiendo', [10000, 60, -5], 'Pasan dos meses y tu dinero sigue detenido.', 'Nadie lo va a pedir por ti. Mientras tanto te falta para el siguiente pedido.', 'justo', 0]] } },
  fin: { gran: [3, 'Defensa en tiempo y forma', 'Leíste el acta, contaste los días hábiles y probaste lo que importaba. La carga regresó sin sanción.'], justo: [2, 'Ganaste con desgaste', 'La razón estaba de tu lado, pero un descuido del camino te costó días o dinero.'], pelea: [2, 'La pelea sigue', 'Tienes buenas pruebas y un recurso en marcha. Todo por haber dejado pasar el primer plazo.'], mal: [1, 'Perdiste por el reloj', 'La carga era legal y aun así la perdiste. En un PAMA, el plazo pesa tanto como la razón.'] } },

{ id: 'abandono', f: 'puerto', c: 'ley', u: 'l2', t: 'El reloj del abandono', p: 'Tus {p} llegaron por barco a Manzanillo. La descarga terminó el 1 de marzo y no tienes todo el dinero para pagar los impuestos.', cur: '$', d: 130000, lim: 75, ini: 'a',
  esc: {
    a: { f: 'puerto', m: [['mar', 'La descarga terminó ayer. El reloj ya corre desde hoy.'], ['mar', 'Tienes 7 días de almacenaje gratis. ¿Qué hacemos?']],
      r: ['Dos relojes', 'Uno es el almacenaje gratis: 7 días si llegó por mar (art. 15). El otro es el abandono: 2 meses en importación (art. 29).'], h: '¿Cómo empiezas?', o: [
      ['Pedir un crédito corto y despachar ya', [-46000, 5, 10], 'Pagas intereses por un mes, pero sacas la carga dentro de los días gratis.', 'El plazo se cuenta desde el día siguiente a terminar la descarga (art. 30). Salir en la primera semana evita el almacenaje.', 'd', 2],
      ['Esperar a que Toño pague', [-9000, 14, 0], 'Pasan dos semanas. Se acabaron los días gratis y el almacén ya cobra.', 'Esperar es legal mientras no llegues a los 2 meses (art. 29). Cada día después del séptimo cuesta.', 'b', 1],
      ['Dejarla ahí, es bodega barata', [-30000, 62, -10], 'Se te va el tiempo. Un día te llega un aviso de la aduana.', 'El recinto cobra después de los días gratis y a los 2 meses empieza el abandono (arts. 15 y 29).', 'c', 0]] },
    b: { f: 'oficina', m: [['ton', 'Solo te puedo pagar la mitad ahorita.'], ['ton', 'El resto, conforme vaya vendiendo.']],
      r: ['Depósito fiscal', 'Un régimen: guardas la mercancía en un almacén autorizado y pagas impuestos conforme la retiras (arts. 119 y 120).'], h: '¿Qué le propones?', o: [
      ['Depósito fiscal y retirar por partes', [-22000, 4, 5], 'La carga sale del puerto a un almacén autorizado. Pagas solo lo que vas sacando.', 'Puede quedarse hasta 24 meses (art. 119-A). Es distinto del depósito ante la aduana, que es la espera en el puerto.', 'f', 2],
      ['Poner yo lo que falta y sacarla toda', [-52000, 3, 5], 'Te quedas con poco efectivo, pero ya puedes vender todo.', 'Es válido. Pagas antes de activar el semáforo (art. 83) y asumes el riesgo de que Toño tarde.', 'd', 1],
      ['Esperar a que junte todo', [-25000, 48, -5], 'Pasa mes y medio. Te llega un aviso de la aduana.', 'Los acuerdos con tu cliente no detienen el plazo de abandono (art. 29).', 'c', 0]] },
    c: { f: 'almacen', m: [['mar', 'Pasaron los 2 meses y la aduana te notificó.'], ['mar', 'Tienes 15 días para retirarla o pasa al Fisco.']],
      r: ['Abandono tácito', 'Ocurre cuando se vence el plazo sin retirar la carga. Antes de perderla te notifican y te dan 15 días (art. 32).'], h: '¿Qué decides?', o: [
      ['Conseguir el dinero y sacarla esta semana', [-54000, 6, 10], 'Pagas impuestos, recargos y dos meses de almacén. La carga sigue siendo tuya.', 'En esos 15 días puedes retirarla si cumples los requisitos y pagas lo que se debe (art. 32).', 'd', 2, 'aviso'],
      ['Pedir otros dos meses', [-6000, 12, -5], 'Te contestan que no. Ya gastaste 12 de los 15 días.', 'El artículo 32 da 15 días y no habla de otra prórroga para una carga como esta.', 'e', 0, 'aviso'],
      ['Dejar que se la queden', [-20000, 15, -25], 'La carga pasa al Fisco. Toño te pide su anticipo de vuelta.', 'Vencidos los 15 días, la mercancía es propiedad del Fisco Federal (art. 32).', 'mal', 0]] },
    d: { f: 'aduana', sem: 'verde', m: [['mar', 'Pagaste y salió verde. Ya te la puedes llevar.'], ['chu', 'Puedo ir hoy. ¿O la dejo unos días más?']],
      r: ['Pagar primero', 'Las contribuciones se pagan antes de activar el semáforo (art. 83). Con verde, la entrega es inmediata (art. 43).'], h: '¿Qué le dices a Chuy?', o: [
      ['Ve hoy, con carta porte y pedimento', [-11000, 1, 5], 'El camión sale esa tarde y llega completo.', 'La mercancía extranjera viaja amparada con sus documentos (art. 146).', 'g', 2],
      ['Déjala mientras consigo bodega', [-14000, 7, -5], 'Pagas una semana más de almacén por no tener dónde ponerla.', 'Que ya esté despachada no hace gratis el espacio. El recinto cobra hasta que la retiras (art. 15).', 'g', 0]] },
    e: { f: 'almacen', m: [['mar', 'Quedan 3 días. Después ya no es tuya.'], ['mar', 'Si consigues el dinero hoy, la saco mañana.']],
      r: ['Propiedad del Fisco', 'El gobierno se queda con la mercancía y decide qué hacer con ella. Ya no puedes reclamarla.'], h: 'Última decisión con esta carga.', o: [
      ['Pedir prestado y sacarla mañana', [-66000, 2, 5], 'El préstamo es caro y el trámite, apretado. La salvas con un día de sobra.', 'Mientras no venza el plazo del aviso, todavía se puede retirar (art. 32).', 'd', 2],
      ['Ya ni modo', [-20000, 3, -30], 'Vence el plazo y la pierdes. El almacén todavía te cobra lo que debes.', 'Perder la mercancía no borra lo que ya le debes al recinto.', 'mal', 0]] },
    f: { f: 'almacen', m: [['mar', 'Tu carga ya está en depósito fiscal.'], ['mar', 'Toño pagó la mitad. ¿Cuánto retiramos?']],
      r: ['Retiro parcial', 'En depósito fiscal puedes sacar una parte y pagar los impuestos de esa parte (art. 120).'], h: '¿Cuánto sacas hoy?', o: [
      ['Lo que Toño ya pagó', [18000, 3, 10], 'Pagas impuestos de la mitad y entregas. El resto espera sin presión.', 'Pagas las contribuciones de lo que extraes, antes de sacarlo (art. 120).', 'g', 2],
      ['Todo, para no dar vueltas', [-34000, 3, 0], 'Pagas todos los impuestos hoy. La mitad se queda en tu bodega sin vender.', 'También es válido. Pierdes la ventaja de pagar conforme vendes.', 'g', 1]] },
    g: { f: 'tienda', m: [['ton', 'Se vendieron muy bien. Quiero repetir.'], ['ton', '¿Cómo le hacemos para no andar a las carreras?']],
      r: ['Planear el despacho', 'Impuestos, maniobras y flete se calculan antes de que zarpe el barco. El viaje te da semanas para juntarlos.'], h: '¿Qué cambias en el próximo pedido?', o: [
      ['Apartar los impuestos antes de zarpar', [-4000, 1, 10], 'Pides un anticipo que alcance para el despacho. El dinero espera al barco.', 'Así llegas con todo listo y aprovechas los 7 días gratis del artículo 15.', (m) => m.aviso ? 'justo' : 'gran', 2],
      ['Juntarlo cuando llegue, como ahora', [0, 1, -10], 'Toño acepta, con algo de duda.', 'Los plazos corren igual para todos: día siguiente a la descarga (art. 30).', 'justo', 0]] } },
  fin: { gran: [3, 'Le ganaste al reloj', 'Sacaste la carga con un plan de pago y sin acercarte al abandono. El próximo pedido ya tiene su dinero apartado.'], justo: [2, 'La salvaste, pero apretado', 'La mercancía es tuya. Almacenaje, recargos o falta de plan se llevaron parte de la ganancia.'], mal: [1, 'Ya es del Fisco', 'Te avisaron y se fue el plazo. Perdiste la carga y todavía debes el almacén.'] } },

{ id: 'valor', f: 'despacho', c: 'ley', u: 'l4', t: 'La factura a la mitad', p: 'Vas a importar {N} {p}. En el pedimento tú calculas lo que debes: se llama autodeterminación (art. 81). Lin te hace una propuesta.', cur: '$', d: 195000, lim: 45, ini: 'a',
  esc: {
    a: { f: 'fabrica', m: [['lin', 'Son 200 mil pesos. Si quieres, te hago una factura por 80 mil.'], ['lin', 'Así pagas menos impuestos. Muchos clientes me lo piden.']],
      r: ['Subvaluación', 'Declarar menos de lo que de verdad vale o pagaste. Baja el impuesto en el papel y es una infracción.'], h: '¿Qué le contestas?', o: [
      ['No. Factura lo que de verdad pagué', [0, 1, 15], 'Lin se encoge de hombros y manda la factura real.', 'El valor en aduana parte del precio que pagaste (art. 64). Lo declaras bajo protesta de decir verdad (art. 81).', 'b', 2],
      ['Mejor dame un descuento de verdad', [9000, 3, 10], 'Negocian varios días. Baja un poco el precio y queda por escrito.', 'Un descuento real y comprobable sí reduce el valor, porque pagaste menos (art. 64).', 'b', 1],
      ['Va, mándame la de 80 mil', [0, 0, -25], 'La factura llega en minutos. Tu transferencia sigue diciendo 200 mil.', 'El expediente debe incluir la prueba del pago (art. 59, fr. V). Ahí se ve la diferencia.', 'c', 0, 'baja']] },
    b: { f: 'oficina', m: [['mar', 'Voy a preparar la manifestación de valor.'], ['mar', 'Necesito todo lo que pagaste hasta que la carga llegó a México.']],
      r: ['Incrementables', 'Gastos que se suman al precio: flete y seguro hasta la entrada, embalaje, comisiones y otros (art. 65).'], h: '¿Qué le mandas?', o: [
      ['Factura, transferencia, flete y seguro', [-55000, 1, 10], 'Maribel suma todo y pagas los impuestos completos.', 'Valor en aduana: precio más incrementables (arts. 64 y 65). Los comprobantes van al expediente (art. 59).', 'd', 2],
      ['Solo la factura, el flete es aparte', [-48000, 0, -10], 'El pedimento sale con un valor menor al que toca. La carga pasa en verde.', 'Que el flete se pague aparte no lo saca del valor. Hasta la entrada a México, se suma (art. 65).', 'e', 0]] },
    c: { f: 'oficina', m: [['mar', 'Tu transferencia dice 200 mil y la factura 80 mil.'], ['mar', 'Yo no puedo declarar eso.']],
      r: ['Responsabilidad del agente', 'El agente aduanal responde por la veracidad de los datos que declara (art. 54). Le puede costar la patente (art. 165).'], h: '¿Qué haces?', o: [
      ['Darle la razón y usar el valor real', [-57000, 2, 10], 'Pides la factura correcta y pagas lo que toca. Maribel respira.', 'Antes de presentar el pedimento estás a tiempo de hacerlo bien, sin sanción.', 'd', 2],
      ['Buscar otro agente que no pregunte', [-32000, 5, -20], 'Alguien acepta y declara 80 mil. La carga va a la aduana.', 'Cambiar de agente no cambia los hechos. Quien importa sigue siendo responsable de lo que se debe.', 'f', 0]] },
    d: { f: 'oficina', m: [['mar', 'La carga salió en verde hace un año.'], ['mar', 'Hoy el SAT pide que expliques cómo calculaste el valor.']],
      r: ['Revisión posterior', 'El verde deja salir la carga. La autoridad conserva sus facultades para comprobar después (art. 43).'], h: '¿Qué le respondes al SAT?', o: [
      ['Entregar el expediente completo', [0, 2, 10], 'Factura, transferencia y flete cuadran con el pedimento. Cierran la revisión.', 'El expediente electrónico de cada pedimento debe incluir la prueba del pago y de los gastos (art. 59, fr. V).', 'h', 2],
      ['Contestar que ya salió en verde', [-9000, 10, -15], 'Insisten y te multan por no entregar los papeles a tiempo. Al final los mandas.', 'Que no objetaran el valor en el despacho no significa que lo aceptaron (art. 43).', 'h', 0, 'multa']] },
    e: { f: 'oficina', m: [['mar', 'Encontré el recibo del flete. No lo sumamos al valor.'], ['mar', 'La autoridad todavía no ha revisado nada.']],
      r: ['Espontáneo', 'Corregir por tu cuenta, antes de que la autoridad empiece a revisar o te notifique.'], h: '¿Qué hacemos?', o: [
      ['Rectificar y pagar la diferencia hoy', [-9000, 2, 15], 'Pagas lo que faltaba con actualización y recargos. Queda corregido.', 'Si la rectificación es espontánea, no hay multa (art. 89).', 'd', 2],
      ['Dejarlo, nadie se va a dar cuenta', [-34000, 90, -20], 'Meses después se dan cuenta. Pagas la diferencia, recargos y multa.', 'Ya con la revisión iniciada se pierde el beneficio. La multa va de 130% a 150% de lo omitido (art. 178, fr. I).', 'h', 0, 'multa']] },
    f: { f: 'aduana', sem: 'rojo', m: [['rey', 'Mercancía idéntica entra al país en más del doble de este valor.'], ['rey', 'Traigo la orden. Se embarga la carga.']],
      r: ['Nuevo desde 2027', 'Declarar menos que el valor de mercancías idénticas o similares puede causar embargo, con orden y según las reglas publicadas (art. 151, fr. VII).'], h: 'Tu valor está 60% abajo. ¿Qué haces?', o: [
      ['Depositar en efectivo antes de 10 días hábiles', [-46000, 9, 5], 'Recuperas la carga mientras sigue el procedimiento. El depósito cubre los impuestos de la diferencia.', 'Si la diferencia es de 20% o más, el embargo solo se sustituye con depósito en efectivo, en 10 días hábiles (art. 154).', 'g', 2],
      ['Insistir con la factura de 80 mil', [-20000, 14, -25], 'Comparan la factura con tu transferencia. Ya no hay duda de lo que pasó.', 'Para librarte debes probar que el valor se determinó conforme a la ley (art. 153). Con una factura falsa es imposible.', 'mal', 0],
      ['No contestar', [-25000, 15, -25], 'Se va el plazo. La autoridad dispone de la carga.', 'En estos casos, si no lo aclaras en 10 días, la autoridad puede venderla, donarla o destruirla (art. 157).', 'mal', 0]] },
    g: { f: 'despacho', m: [['ort', 'Ya tienes la carga, pero el caso sigue abierto.'], ['ort', '¿Cuál es la verdad sobre esa factura?']],
      r: ['Agravante', 'Algo que empeora la sanción. Usar documentos falsos es una (art. 198) y quita las reducciones de multa (art. 199).'], h: '¿Qué le dices?', o: [
      ['Todo. Hay que pagar lo que falta', [-38000, 12, 15], 'La licenciada presenta el valor real. Pagas lo omitido con multa y cierras el caso.', 'La multa va de 130% a 150% de lo omitido (art. 178, fr. I). Una factura falsa también puede traer un problema penal.', 'h', 2, 'multa'],
      ['Que fue idea del agente', [-62000, 30, -25], 'Tus mensajes con Lin dicen otra cosa. Pierdes el caso y la carga.', 'El agente responde por lo que declaró (art. 54). Eso no te quita a ti lo que debes ni lo que sabías.', 'mal', 0]] },
    h: { f: 'tienda', m: [['lin', 'Te preparo el segundo pedido. ¿Mismo precio?'], ['lin', 'La oferta de la otra factura sigue en pie.']],
      r: ['Historial', 'La autoridad compara tus valores con los de otros y con los tuyos de antes. Un precio limpio te defiende.'], h: '¿Cómo cierras el trato?', o: [
      ['Precio real y contrato por escrito', [-3000, 1, 10], 'Queda claro qué pagas, cuándo y qué incluye.', 'Contrato, factura y transferencia que coinciden son tu mejor prueba de valor (art. 59, fr. V).', (m) => m.multa ? 'justo' : 'gran', 2],
      ['Ahora sí, mándame la barata', [-70000, 20, -35], 'Esta vez la comparan con tu primer pedido. Embargan la carga.', 'Tu propia operación anterior sirve para comparar: mercancía idéntica, mismo país, más del doble de valor (arts. 72 y 151, fr. VII).', 'mal', 0]] } },
  fin: { gran: [3, 'Cuentas claras', 'Declaraste lo que pagaste y lo pudiste probar. Los impuestos dolieron, pero nadie te puede quitar la carga.'], justo: [2, 'Corregiste con multa', 'El caso se cerró y aprendiste qué entra en el valor. Hacerlo bien desde el pedimento salía más barato.'], mal: [1, 'El ahorro más caro', 'Quisiste pagar menos impuestos y perdiste la carga, el dinero y la confianza de tu agente.'] } },

{ id: 'isf', f: 'mar', c: 'us', u: 'u7', t: 'The ISF clock', p: 'Tu empresa en Houston importa cinturones de piel de León. El contenedor sale en barco desde Veracruz y tú eres el importer of record.', cur: 'US$', d: 20000, lim: 30, ini: 'a',
  esc: {
    a: { f: 'oficina', m: [['dan', 'Hi! Your belts load in Veracruz on Friday.||¡Hola! Tus cinturones se cargan en Veracruz el viernes.'], ['dan', 'I need the ISF data today.||Necesito los datos del ISF hoy.']],
      r: ['ISF, o "10+2"', 'Importer Security Filing: los datos que el importador manda a CBP por carga marítima. Va al menos 24 horas antes de que la suban al barco.'], h: 'What do you answer?', o: [
      ['I will send everything now.||Te mando todo ahora.', [-150, 1, 10], 'Dana lo transmite el miércoles. Van dos días de ventaja.', 'El plazo cuenta desde la carga en el puerto extranjero, no desde la llegada (19 CFR 149.2).', 'b', 2],
      ['Here is what I have. I will update the rest.||Esto es lo que tengo. Luego actualizo lo demás.', [-250, 1, 5], 'Dana manda el ISF a tiempo con los mejores datos que hay. Te toca completar dos.', 'Se permite para fabricante, ship-to, país de origen y código, si actualizas a más tardar 24 horas antes de llegar (19 CFR 149.2(f)).', 'b', 1],
      ['I will send it when the ship arrives.||Te lo mando cuando llegue el barco.', [0, 2, -15], 'El barco sale el viernes y CBP no tiene tus datos.', 'Es el error clásico. Para entonces ya pasó el plazo de las 24 horas antes de cargar.', 'c', 0, 'late']] },
    b: { f: 'leon', m: [['ros', 'We had too much work. Another workshop made half the belts.||Tuvimos mucho trabajo. Otro taller hizo la mitad de los cinturones.'], ['ros', 'Is that a problem?||¿Eso es un problema?']],
      r: ['To update', 'Actualizar. Si cambia un dato del ISF antes de llegar a Estados Unidos, hay que corregirlo.'], h: 'The ISF has only one manufacturer. What do you do?', o: [
      ['Tell Dana and update the ISF.||Avisarle a Dana y actualizar el ISF.', [-100, 1, 10], 'Dana agrega el segundo taller el mismo día.', 'El ISF se debe actualizar si la información cambia antes de entrar al puerto (19 CFR 149.2(d)).', 'd', 2],
      ['Say nothing. They are the same belts.||No decir nada. Son los mismos cinturones.', [0, 0, -15], 'El ISF se queda con un fabricante que solo hizo la mitad.', 'Un ISF incorrecto también es una violación, igual que uno tarde.', 'd', 0, 'late']] },
    c: { f: 'mar', m: [['dan', 'The ship left yesterday. We did not file the ISF.||El barco salió ayer. No presentamos el ISF.'], ['dan', 'We can still file it late.||Todavía lo podemos presentar tarde.']],
      r: ['To file', 'Presentar un documento oficial. Aquí, mandar el ISF por el sistema de CBP.'], h: 'What do you tell her?', o: [
      ['File it now. Late is better than never.||Preséntalo ya. Más vale tarde que nunca.', [-150, 1, 5], 'El ISF entra tarde. CBP ya tiene la información antes de que llegue el barco.', 'CBP recomienda presentarlo aunque sea tarde. La falta existe, pero es menor que no presentarlo.', 'd', 2],
      ['Do not file. Maybe nobody will notice.||No lo presentes. Quizá nadie se dé cuenta.', [-900, 4, -25], 'CBP detiene el contenedor al llegar. Dana lo presenta de urgencia.', 'Sin ISF puede haber retención, revisión y un cobro por cada violación.', 'd', 0]] },
    d: { f: 'usrev', m: [['hil', 'Your container was selected for an exam.||Su contenedor fue elegido para una revisión.'], ['dan', 'It can happen to anyone. The importer pays the cost.||Le puede pasar a cualquiera. El importador paga el costo.']],
      r: ['CBP exam', 'Revisión de la carga. Puede ser con rayos X o abriendo el contenedor. Las maniobras las paga el importador.'], h: 'What do you do?', o: [
      ['Send the documents and pay the exam.||Mandar los documentos y pagar la revisión.', [-900, 3, 5], 'Mandas factura y packing list el mismo día. Revisan y todo coincide.', 'CBP decide qué revisa. Contestar rápido acorta la espera y el almacenaje.', (m) => m.late ? 'e' : 'f', 2],
      ['Refuse to pay. I did nothing wrong.||Negarme a pagar. No hice nada malo.', [-2100, 8, -10], 'El contenedor se queda una semana. Ahora debes la revisión y el almacenaje.', 'El costo de la revisión va por cuenta del importador, aunque todo esté bien.', (m) => m.late ? 'e' : 'f', 0]] },
    e: { f: 'oficina', m: [['dan', 'CBP sent a claim for $5,000 because of the ISF.||CBP mandó un cobro de 5,000 dólares por el ISF.'], ['dan', 'This is your first time. We can file a petition.||Es tu primera vez. Podemos presentar una petición.']],
      r: ['Liquidated damages', 'Lo que CBP cobra contra tu fianza cuando no cumples. Por el ISF son 5,000 dólares por violación.'], h: 'How do you answer the claim?', o: [
      ['File a petition and fix the process.||Presentar una petición y corregir el proceso.', [-1900, 6, 10], 'Explicas qué falló y qué cambiaste. CBP reduce el cobro.', 'Por una primera vez, CBP puede bajar la cantidad si explicas el caso y muestras la corrección. Nunca está garantizado.', 'f', 2],
      ['Pay the full $5,000 and move on.||Pagar los 5,000 completos y seguir.', [-5000, 1, 0], 'Se cierra rápido. Te quedas con mucho menos margen.', 'Es válido. Solo renuncias a pedir una reducción que existe.', 'f', 1],
      ['Ignore the letter.||Ignorar la carta.', [-5400, 5, -30], 'CBP le cobra a la afianzadora y ella te cobra a ti, con gastos.', 'El customs bond garantiza ese pago. Ignorar la carta pone en riesgo tu fianza, y sin fianza no importas.', 'f', 0, 'bond']] },
    f: { f: 'bodega', m: [['dan', 'CBP released your goods!||¡CBP liberó tu mercancía!'], ['dan', 'The entry summary and the duty are due in 10 working days.||El entry summary y el pago vencen en 10 días hábiles.']],
      r: ['Entry summary', 'La forma 7501, con el detalle final y los impuestos. Vence 10 días hábiles después del entry.'], h: 'When do you pay?', o: [
      ['This week. File it and pay the duty.||Esta semana. Preséntalo y paga.', [-2400, 3, 5], 'Dana lo presenta con una semana de sobra.', 'El entry libera la carga. El entry summary y el pago cierran tu parte (19 CFR 142.12).', 'g', 2],
      ['After I sell the belts.||Cuando venda los cinturones.', [-3900, 20, -20], 'Se vence el plazo. Llega otro cobro contra tu fianza.', 'El plazo corre aunque no hayas vendido nada.', 'g', 0, 'bond']] },
    g: { f: 'bodega', m: [['mik', 'Hi, this is Mike. When will my belts arrive?||Hola, soy Mike. ¿Cuándo llegan mis cinturones?']],
      r: ['Specific date', 'Un cliente en Estados Unidos espera día, hora y número de guía. "Soon" suena a que no sabes.'], h: 'What do you write to him?', o: [
      ['Tomorrow at 10 a.m. Here is the tracking number.||Mañana a las 10. Aquí está el número de guía.', [-400, 1, 10], 'Mike recibe a tiempo y pregunta por el próximo pedido.', 'Dato concreto más una forma de comprobarlo: así se escribe en negocios.', (m) => m.bond ? 'mal' : m.late ? 'ok' : 'gran', 2],
      ['Soon, I think.||Pronto, creo.', [-400, 3, -15], 'Mike escribe dos veces más y le compra la mitad a otro proveedor.', 'Si no tienes la fecha, di cuándo la vas a tener: "I will confirm by 3 p.m."', (m) => m.bond ? 'mal' : 'ok', 0]] } },
  fin: { gran: [3, 'Right on time', 'Mandaste el ISF antes de la carga y lo corregiste cuando algo cambió. La revisión fue un trámite más.'], ok: [2, 'Delivered, with a lesson', 'Mike tiene sus cinturones. El margen que se perdió estaba en los avisos a tiempo.'], mal: [1, 'Your bond is at risk', 'La carga llegó, pero dejaste plazos y cobros sin atender. Sin fianza, el próximo contenedor no entra.'] } },

{ id: 'origen', f: 'frontera', c: 'us', u: 'u9', t: 'The missing certificate', p: 'Tu empresa en Dallas importa cinturones hechos en León y los cruza por Laredo. Con el T-MEC (USMCA) pueden entrar sin arancel, si compruebas el origen.', cur: 'US$', d: 15000, lim: 40, ini: 'a',
  esc: {
    a: { f: 'oficina', m: [['dan', 'The truck crosses next week. Do you want to claim USMCA?||El camión cruza la próxima semana. ¿Quieres pedir el T-MEC?'], ['dan', 'I do not have a certification of origin.||No tengo una certificación de origen.']],
      r: ['Certification of origin', 'Documento que dice que el producto cumple la regla del tratado. La firma el importador, el exportador o el productor. No tiene formato oficial.'], h: 'What do you tell Dana?', o: [
      ['Wait. I will ask the factory for it first.||Espera. Primero se lo pido a la fábrica.', [-200, 2, 10], 'Le escribes a Rosa esa misma tarde.', 'Debes tener la certificación en tu poder en el momento de pedir el beneficio (19 CFR 182.12).', 'b', 2],
      ['Pay the duty now. We can ask for a refund later.||Paga el arancel. Luego pedimos la devolución.', [-1900, 1, 5], 'La carga cruza sin esperar. Pagas un arancel que quizá no te tocaba.', 'Si el producto calificaba, tienes un año desde la importación para pedir lo que pagaste de más (19 CFR 182.31).', 'd', 1],
      ['Claim it. I will get the paper later.||Pídelo. Luego consigo el papel.', [0, 0, -20], 'La carga cruza sin pagar arancel. En tu archivo no hay certificación.', 'Pedir el beneficio sin tenerla es una declaración incorrecta (19 CFR 182.11 y 182.12).', 'e', 0, 'claim']] },
    b: { f: 'leon', m: [['ros', 'We make the belts here, but the leather is from Italy.||Hacemos los cinturones aquí, pero la piel es de Italia.'], ['ros', 'Can I sign the paper?||¿Puedo firmar el papel?']],
      r: ['Rule of origin', 'Con materiales de fuera, el producto debe cumplir la regla de su código. Muchas piden que cambie de clasificación al fabricarse: tariff shift.'], h: 'What do you answer?', o: [
      ['First, let us check the rule for our code.||Primero revisemos la regla de nuestro código.', [-400, 2, 10], 'Comparan la piel y las hebillas con la regla. En esta historia sí califica, y Rosa firma los nueve datos.', 'La certificación se basa en información que demuestra el origen. Quien la firma responde por ella (19 CFR 182.12).', 'c', 2],
      ['Yes. Made in Mexico is enough.||Sí. Con que sea hecho en México basta.', [0, 1, -15], 'Rosa firma sin revisar. El papel existe, pero nadie sabe si es cierto.', 'Hecho en México no siempre es originario. Si usas materiales de fuera, hay que cumplir la regla.', 'e', 0, 'claim']] },
    c: { f: 'frontera', m: [['dan', 'Great, I have the certification with nine data elements.||Muy bien, tengo la certificación con los nueve datos.'], ['dan', 'It is for one shipment only. Is that what you want?||Es solo para un embarque. ¿Así la quieres?']],
      r: ['Blanket period', 'Una sola certificación puede cubrir varios embarques del mismo producto, hasta por 12 meses.'], h: 'You plan to ship every month. What do you say?', o: [
      ['Make it a blanket certification for 12 months.||Hazla para 12 meses.', [-100, 1, 10], 'Rosa agrega las fechas. El primer camión cruza sin arancel.', 'Se permite para mercancía idéntica, hasta por 12 meses (19 CFR 182.12).', 'f', 2],
      ['One shipment is fine for now.||Por ahora, un embarque está bien.', [-300, 1, 0], 'El camión cruza sin arancel. El próximo mes hay que repetir el papel.', 'También es válida. Solo da más trabajo cada vez.', 'f', 1]] },
    d: { f: 'oficina', m: [['dan', 'It has been ten months since the import date.||Han pasado diez meses desde la importación.'], ['dan', 'Do you have the certification now?||¿Ya tienes la certificación?']],
      r: ['Refund', 'Devolución. Si pagaste arancel y el producto sí calificaba, lo puedes reclamar dentro de un año.'], h: 'What do you do?', o: [
      ['Yes. File the refund claim this week.||Sí. Pide la devolución esta semana.', [1700, 5, 10], 'Mandas la certificación y la declaración. CBP revisa y devuelve el arancel.', 'El límite es un año desde la fecha de importación. Lleva copia de la certificación (19 CFR 182.31 y 182.32).', 'f', 2],
      ['Let us wait until the summer.||Esperemos al verano.', [0, 5, -10], 'El año se cumple y el reclamo ya no procede.', 'Un reclamo fuera de tiempo se niega, aunque el producto calificara (19 CFR 182.33).', 'f', 0, 'lost']] },
    e: { f: 'oficina', m: [['hil', 'We need information about your USMCA claim.||Necesitamos información sobre su solicitud del T-MEC.'], ['hil', 'Please answer within 30 days.||Por favor conteste en 30 días.']],
      r: ['Request for information', 'Carta donde CBP pregunta por tu declaración. La más conocida es la CF-28. Hay 30 días para contestar en temas del T-MEC.'], h: 'You have no solid proof of origin. What do you do?', o: [
      ['Correct the claim and pay the duty.||Corregir la solicitud y pagar el arancel.', [-2300, 4, 10], 'Dana manda una explicación por escrito y pagas lo que faltaba. CBP cierra el tema.', 'Si crees que tu solicitud no es válida, debes corregirla pronto y pagar lo que toca (19 CFR 182.11(c)).', 'f', 2],
      ['Ask Rosa for proof now and send it.||Pedirle pruebas a Rosa y mandarlas.', [-2900, 15, 0], 'La certificación llega con fecha de hoy. CBP niega el beneficio y pagas de todos modos.', 'CBP puede negarlo si la solicitud no era válida cuando se hizo (19 CFR 182.75). Mandar la verdad siempre es mejor que callar.', 'f', 1],
      ['Put an old date on a new paper.||Ponerle fecha vieja a un papel nuevo.', [-9000, 20, -45], 'El correo de Rosa muestra la fecha real. Ahora investigan todas tus importaciones.', 'Entregar información falsa a la aduana trae multas fuertes (19 U.S.C. 1592) y puede ser un delito.', 'mal', 0]] },
    f: { f: 'bodega', m: [['dan', 'One more thing. Where do we keep the records?||Una cosa más. ¿Dónde guardamos los documentos?']],
      r: ['Records', 'Registros: entry, factura, pago y prueba de origen. En Estados Unidos se guardan cinco años.'], h: 'What is your answer?', o: [
      ['In one file, for five years.||En un solo archivo, por cinco años.', [-100, 1, 10], 'Dana arma una carpeta por cada entry.', 'El importador debe guardar lo que respalda su declaración por cinco años.', 'g', 2],
      ['The factory has everything.||La fábrica lo tiene todo.', [0, 1, -15], 'Meses después piden un papel y Rosa tarda semanas en encontrarlo.', 'La obligación es del importador. Si no entregas la prueba, CBP puede negar el beneficio (19 CFR 182.75).', 'g', 0, 'norec']] },
    g: { f: 'bodega', m: [['mik', 'I like the belts. Can you keep the same price next year?||Me gustan los cinturones. ¿Mantienes el precio el próximo año?']],
      r: ['To quote', 'Cotizar. Si tu precio depende de una regla que puede cambiar, dilo desde el principio.'], h: 'What do you write?', o: [
      ['Yes, while the product qualifies. I will check the rules before each order.||Sí, mientras el producto califique. Revisaré las reglas antes de cada pedido.', [-100, 1, 10], 'Mike agradece la claridad y firma por seis meses.', 'El tratado sigue vigente, con revisiones cada año. La certificación también se renueva.', (m) => m.claim || m.lost || m.norec ? 'ok' : 'gran', 2],
      ['Yes, always. It will be duty-free forever.||Sí, siempre. No pagará arancel nunca.', [-1500, 1, -15], 'En el siguiente pedido algo cambia y absorbes la diferencia.', 'Nadie puede prometer eso. Cambian los materiales, los aranceles y los tratados.', 'ok', 0]] } },
  fin: { gran: [3, 'Proof in hand', 'Revisaste la regla, pediste el beneficio como se debe y guardaste la prueba. Eso es "reasonable care".'], ok: [2, 'It worked, but it cost you', 'La mercancía llegó. Pagaste o arriesgaste dinero por no tener la prueba lista a tiempo.'], mal: [1, 'Under investigation', 'Un papel con fecha falsa convirtió una duda en un problema serio. CBP ya no confía en tus declaraciones.'] } }
];

/* ---------- dibujos: el mismo mundo de la intro, en escenas de 390 por 210 con el piso en y=170 ---------- */
window.ESCENARIO = (() => {
  const cont = (x, y, c, w = 64, h = 30) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/><path d="${[...Array(Math.floor((w - 8) / 9))].map((_, i) => `M${x + 9 + i * 9} ${y + 6}v${h - 12}`).join('')}" stroke="#0A1B4D" stroke-opacity=".22" stroke-width="3"/>`;
  const caja = (x, y, w, h) => `<path d="M${x} ${y}h${w}v${h}H${x}z" fill="#DBA064"/><path d="M${x + w * .38} ${y}h${w * .24}v${h}H${x + w * .38}z" fill="#B97838"/>`;
  const nube = (x, y, s, o = .9) => `<g class="nb"><path transform="translate(${x} ${y}) scale(${s})" d="M10 40a18 18 0 0 1 4-35 26 26 0 0 1 48-3 20 20 0 0 1 14 38z" fill="#fff" opacity="${o}"/></g>`;
  const cielo = (id, a, b) => `<defs><linearGradient id="hc-${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".8" stop-color="${b}"/></linearGradient></defs><path d="M-200-60H590V210H-200z" fill="url(#hc-${id})"/>`;
  const piso = (a = '#FBE3B6', b = '#EFC98F') => `<path d="M-200 170H590v50H-200z" fill="${b}"/><path d="M-200 170H590v8H-200z" fill="${a}"/>`;
  const cartel = (x, y, w, t, f = '#1E2B66', c = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="24" rx="8" fill="${f}"/><text x="${x + w / 2}" y="${y + 17}" text-anchor="middle" font-size="13" font-weight="800" fill="${c}">${t}</text>`;
  const sierra = (c, o = .2) => `<path d="M-200 170V120q70-50 140-16 60-60 140-14 70-54 150-4 70-60 150-8 60-40 110-2 50-20 100 6v88z" fill="${c}" opacity="${o}"/>`;
  const grua = (x, c, d) => `<path d="M${x} 60h12v110h-12zM${x + 50} 60h12v110h-12z" fill="${c}"/><path d="M${x} 112h62v8H${x}zM${x - 26} 48h190v13H${x - 26}z" fill="${c}"/><path d="M${x + 4} 114l54-52M${x + 4} 62l54 50M${x + 31} 18l-54 32M${x + 31} 18l124 32M${x + 31} 18v32" stroke="${d}" stroke-width="4" fill="none"/>`;
  const barco = (x, y) => `<g class="nv"><g transform="translate(${x} ${y})"><path d="M20 18h30v44H20z" fill="#fff"/><path d="M14 14h42v8H14z" fill="#E4E7EE"/><path d="M26 28h7v8h-7zM38 28h7v8h-7z" fill="#4C8DF0"/><path d="M30 0h10v14H30z" fill="#FF93A4"/>${cont(64, 35, '#A9ABFF', 54, 27)}${cont(120, 35, '#FFCF66', 54, 27)}${cont(176, 35, '#83D2B6', 54, 27)}${cont(92, 8, '#FFA568', 54, 27)}${cont(148, 8, '#FF93A4', 54, 27)}<path d="M4 62h252q-4 38-30 60H36Q8 104 4 62z" fill="#1E2B66"/><path d="M4 62h252l-2 10H6z" fill="#33459B"/><path d="M22 104h216q-6 10-14 18H38q-10-8-16-18z" fill="#D9455F"/></g></g>`;
  const olas = (a, b) => `<path class="ho1" d="M-240 160q15-9 30 0${'t30 0'.repeat(30)}V230H-240z" fill="${a}"/><path class="ho2" d="M-240 176q20-10 40 0${'t40 0'.repeat(22)}V230H-240z" fill="${b}"/>`;
  const cuarto = (a, b, c) => `<path d="M-200-60H590V170H-200z" fill="${a}"/><path d="M-200 170H590v50H-200z" fill="${c}"/><path d="M-200 164H590v8H-200z" fill="${b}"/>`;
  const ventana = (x) => `<rect x="${x}" y="26" width="108" height="78" rx="10" fill="#fff"/><rect x="${x + 7}" y="33" width="94" height="64" rx="5" fill="#9FD0FF"/><path d="M${x + 7} 97V80q20-18 42-4 22-22 52 0v21z" fill="#5FB88F"/><path d="M${x + 51} 33h6v64h-6z" fill="#fff"/>`;
  const semaf = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M13 56h6v62h-6z" fill="#1E2026"/><rect width="32" height="60" rx="11" fill="#1E2026"/><circle class="lr" cx="16" cy="17" r="10"/><circle class="lv" cx="16" cy="43" r="10"/></g>`;
  const camion = (x, c) => `<g class="cm"><path d="M${x} 108h104v50H${x}z" fill="${c}"/><path d="M${x + 12} 116v34m14-34v34m14-34v34m14-34v34m14-34v34m14-34v34" stroke="#0A1B4D" stroke-opacity=".18" stroke-width="4"/><path d="M${x + 108} 122h26l16 20v16h-42z" fill="#F0567A"/><path d="M${x + 116} 128h15l11 14h-26z" fill="#BFE0FF"/><path d="M${x - 4} 158h156v6H${x - 4}z" fill="#1E2026"/><g fill="#1E2026"><circle cx="${x + 20}" cy="166" r="10"/><circle cx="${x + 46}" cy="166" r="10"/><circle cx="${x + 128}" cy="166" r="10"/></g><g fill="#C9CCD6"><circle cx="${x + 20}" cy="166" r="4"/><circle cx="${x + 46}" cy="166" r="4"/><circle cx="${x + 128}" cy="166" r="4"/></g></g>`;
  const mesa = (x, w) => `<path d="M${x} 128h${w}v9H${x}z" fill="#B4703A"/><path d="M${x + 10} 137h9v40h-9zM${x + w - 19} 137h9v40h-9z" fill="#8A4B2A"/>`;
  const F = {
    fabrica: (n = 'NINGBO') => cielo('fa', '#7CC4FF', '#E3F1FF') + nube(20, 14, .6) + sierra('#2B4FA8', .16) + `<path d="M330 40h22v60h-22z" fill="#D9693A"/><path d="M330 50h22v10h-22z" fill="#fff"/><g class="hu" fill="#fff"><circle cx="341" cy="30" r="9"/><circle cx="350" cy="14" r="12"/></g><path d="M136 170V74l52 30V74l52 30V74l52 30V74l66 30v66z" fill="#FF9A62"/><path d="M136 104h222v8H136z" fill="#E67F48"/><path d="M150 118h34v18h-34zM300 118h40v18h-40z" fill="#FFE9C7"/><path d="M206 122h74v48h-74z" fill="#B4532A"/>` + cartel(146, 142, 52, n) + caja(296, 144, 30, 26) + caja(328, 150, 24, 20) + piso(),
    puerto: (n = 'MANZANILLO') => cielo('pu', '#3F92F5', '#CFE5FF') + nube(30, 10, .7) + sierra('#2B4FA8', .16) + cont(272, 140, '#83D2B6') + cont(338, 140, '#FFCF66') + cont(300, 110, '#A9ABFF') + grua(150, '#F0567A', '#C93A5E') + `<g class="cg"><path d="M284 60v30m-22 12 22-12 22 12" stroke="#1E2026" stroke-width="3" fill="none"/>${cont(252, 102, '#FFA568')}</g>` + piso() + cartel(226, 181, n.length * 10, n, '#1E2026'),
    leon: () => F.fabrica('LEÓN'),
    muelle: () => F.puerto('NINGBO '),
    mar: () => cielo('ma', '#FF8E6B', '#FFD6A3') + '<circle cx="330" cy="60" r="26" fill="#FFE38A"/>' + nube(40, 20, .7) + barco(112, 62) + olas('#5A9BF2', '#2F6FD0'),
    tormenta: () => cielo('to', '#1B2450', '#5A64A0') + `<path d="M-200-60H590V44q-30 20-60 2-34 26-72 2-30 22-66 0-36 26-74 2-32 20-66 0-40 24-76 0-34 20-70-2-40 22-80 0-30 14-60 2z" fill="#39427A"/><path class="ry" d="M300 44l-22 36h16l-12 30 34-42h-17l15-24z" fill="#FFD95E"/>` + barco(112, 66) + `<path class="ll" d="${[...Array(34)].map((_, i) => `M${i * 19 - 110} ${(i * 37) % 150 - 20}l-9 20`).join('')}" stroke="#BFD0FF" stroke-opacity=".6" stroke-width="2.500" stroke-linecap="round"/>` + olas('#41599E', '#2A3A78'),
    aduana: () => cielo('ad', '#6E63D9', '#FFB3BD') + nube(10, 16, .6, .6) + `<path d="M150 62l92-40 92 40z" fill="#fff"/><path d="M150 62h184v26H150z" fill="#E4E7F5"/><path d="M158 88h168v82H158z" fill="#F7F5FF"/><text x="242" y="81" text-anchor="middle" font-size="17" font-weight="800" letter-spacing="4" fill="#1E2B66">ADUANA</text><circle cx="242" cy="46" r="7" fill="#A9ABFF"/><path d="M166 88h14v82h-14zM204 88h14v82h-14zM242 88h14v82h-14zM280 88h14v82h-14zM306 88h14v82h-14z" fill="#CFCBF2"/><path d="M146 164h192v6H146z" fill="#B7B2E4"/>` + semaf(346, 62, .92) + piso(),
    almacen: () => cuarto('#FFE3C2', '#E9B37E', '#D9A36A') + `<path d="M150 20h8v150h-8zM254 20h8v150h-8zM358 20h8v150h-8z" fill="#4C5AA8"/><path d="M150 66h216v7H150zM150 118h216v7H150z" fill="#33459B"/>` + caja(166, 34, 36, 32) + caja(206, 42, 30, 24) + caja(272, 30, 42, 36) + caja(318, 40, 32, 26) + caja(168, 88, 30, 30) + caja(204, 82, 42, 36) + caja(274, 90, 34, 28) + caja(312, 84, 38, 34) + caja(164, 134, 44, 36) + caja(214, 142, 30, 28) + caja(274, 136, 40, 34) + caja(320, 144, 30, 26) + cartel(20, 24, 90, 'ALMACÉN'),
    revision: () => cuarto('#DDE3FF', '#A9ABFF', '#B9BEEA') + `<path d="M40 0h6v34h-6zM20 34h46l8 16H12z" fill="#33459B"/><path d="M12 50h62l40 120H-28z" fill="#FFF6CF" opacity=".5"/>` + mesa(146, 224) + `<path d="M196 84h74v44h-74z" fill="#DBA064"/><path d="M196 84l-22-20h72l24 20zM270 84l22-20h-46z" fill="#C98A4B"/><path d="M224 84h18v44h-18z" fill="#B97838"/>` + caja(292, 96, 38, 32) + `<path d="M336 94h26v34h-26z" fill="#fff"/><path d="M341 102h16m-16 7h16m-16 7h10" stroke="#8C93B8" stroke-width="2.500"/><g fill="none" stroke="#1E2026" stroke-width="6"><circle cx="176" cy="102" r="15" fill="#BFE0FF" fill-opacity=".7"/><path d="M166 113l-12 13" stroke-linecap="round"/></g>`,
    oficina: () => cuarto('#FFEBD2', '#F2C692', '#D9A36A') + ventana(146) + `<circle cx="316" cy="52" r="20" fill="#fff"/><circle cx="316" cy="52" r="20" fill="none" stroke="#1E2026" stroke-width="4"/><path d="M316 41v11l8 5" stroke="#1E2026" stroke-width="3.500" fill="none" stroke-linecap="round"/>` + mesa(146, 226) + `<path d="M206 82h74v46h-74z" rx="6" fill="#33459B"/><path d="M212 88h62v34h-62z" fill="#BFE0FF"/><path d="M220 97h30m-30 8h44m-44 8h22" stroke="#4C8DF0" stroke-width="3.500" stroke-linecap="round"/><path d="M194 126h98v5h-98z" fill="#1E2B66"/><path d="M308 112l6-3 30 12-6 7h-32z" fill="#fff"/><path d="M160 104h20v24h-20z" fill="#F0567A"/><path d="M180 110q9 0 9 6t-9 6" fill="none" stroke="#F0567A" stroke-width="4"/>`,
    despacho: () => cuarto('#E3EFE9', '#83D2B6', '#B08A5E') + `<path d="M146 12h224v92H146z" fill="#8A4B2A"/><path d="M152 18h212v36H152zM152 60h212v38H152z" fill="#6B3820"/>` + [...Array(19)].map((_, i) => `<path d="M${156 + i * 11} ${24 + i % 3 * 3}h9v${30 - i % 3 * 3}h-9z" fill="${['#F0567A', '#FFCF66', '#83D2B6', '#A9ABFF', '#FFA568'][i % 5]}"/>${i % 6 === 5 ? '' : `<path d="M${156 + i * 11} ${67 + i % 2 * 4}h9v${31 - i % 2 * 4}h-9z" fill="${['#A9ABFF', '#FFA568', '#F0567A', '#FFCF66', '#83D2B6'][i % 5]}"/>`}`).join('') + mesa(146, 226) + `<path d="M186 118h56v10h-56zM192 109h46v9h-46z" fill="#33459B"/><path d="M270 84h6v42h-6zM248 90h50v5h-50zM258 126h30v4h-30z" fill="#C98A00"/><path d="M240 110q10 10 20 0zM286 110q10 10 20 0z" fill="#FFC51F"/><path d="M250 94l-9 16m9-16l9 16M296 94l-9 16m9-16l9 16" stroke="#C98A00" stroke-width="2"/><path d="M322 106h36v22h-36z" fill="#fff"/><path d="M328 112h24m-24 6h24" stroke="#8C93B8" stroke-width="2.500"/>`,
    carretera: () => cielo('ca', '#5AA9F8', '#FFE7C4') + '<circle cx="334" cy="36" r="20" fill="#FFE38A"/>' + nube(24, 12, .6) + sierra('#2F8A66', .5) + `<g fill="#3F9E74"><path d="M60 170v-34q0-12 7-12t7 12v34zM350 170v-30q0-10 6-10t6 10v30z"/></g>` + camion(176, '#FFA568') + `<path d="M-200 170H590v50H-200z" fill="#4A4F63"/><path d="M-200 192H590" stroke="#FFCF66" stroke-width="4" stroke-dasharray="26 18"/><path d="M140 148l12 26h-24zM128 172h24v4h-24z" fill="#FF7A3D"/><path d="M135 158h10l3 7h-16z" fill="#fff"/>`,
    tienda: () => cielo('ti', '#FFB36B', '#FFE9C7') + nube(10, 18, .6, .7) + `<path d="M150 66h206v104H150z" fill="#FFF1D6"/><path d="M150 58h206v14H150z" fill="#D9455F"/><path d="M214 110h78v60h-78z" fill="#8A4B2A"/><path d="M160 112h44v40h-44zM302 112h44v40h-44z" fill="#9CC9F5"/><path d="M154 152h56v7h-56zM296 152h56v7h-56z" fill="#D9A35C"/>${[...Array(7)].map((_, i) => `<path d="M${146 + i * 31} 72h31v20a15.500 13 0 0 1-31 0z" fill="${i % 2 ? '#fff' : '#F0567A'}"/>`).join('')}` + caja(168, 130, 20, 22) + caja(312, 126, 24, 26) + cartel(200, 30, 106, 'TIENDA TOÑO', '#1E2B66', '#FFCF66') + piso(),
    usrev: () => cielo('ur', '#4C9DF6', '#DCEBFF') + nube(20, 12, .6) + grua(262, '#4C5AA8', '#33459B') + cont(150, 140, '#FFA568', 84) + cont(150, 108, '#83D2B6', 84) + `<path d="M150 140h12v30h-12zM222 140h12v30h-12z" fill="#D2713A"/><path d="M252 104h92v66h-92z" fill="#F7F5FF"/><path d="M246 96h104v12H246z" fill="#1E2B66"/><path d="M262 118h30v22h-30z" fill="#9CC9F5"/><path d="M304 118h28v52h-28z" fill="#CFCBF2"/>` + piso('#E4E7EE', '#B9BEC9') + cartel(252, 180, 124, 'PORT OF HOUSTON'),
    frontera: () => cielo('fr', '#5AA9F8', '#FFE7C4') + nube(30, 12, .6) + sierra('#C98A4B', .3) + `<path d="M140 52h240v14H140z" fill="#1E2B66"/><path d="M150 66h10v104h-10zM360 66h10v104h-10zM338 110h22v60h-22z" fill="#CFCBF2"/><path d="M342 116h14v18h-14z" fill="#9CC9F5"/>` + cartel(206, 26, 108, 'LAREDO, TEXAS', '#17694F') + camion(174, '#83D2B6') + `<path d="M-200 170H590v50H-200z" fill="#4A4F63"/><path d="M-200 192H590" stroke="#fff" stroke-width="4" stroke-dasharray="26 18"/>`,
    bodega: () => cielo('bo', '#7CC4FF', '#FFF0D9') + nube(20, 14, .6) + `<path d="M140 44h236v126H140z" fill="#C9D2F5"/><path d="M140 36h236v14H140z" fill="#4C5AA8"/><path d="M158 88h62v82h-62zM232 88h62v82h-62z" fill="#F4F6FF"/><path d="M158 100h62m-62 12h62m-62 12h62M232 100h62m-62 12h62m-62 12h62" stroke="#C3C9E6" stroke-width="3"/><path d="M308 112h34v58h-34z" fill="#33459B"/><path d="M314 118h22v20h-22z" fill="#9CC9F5"/>` + caja(166, 140, 34, 30) + caja(240, 134, 42, 36) + cartel(188, 56, 130, 'WAREHOUSE') + piso('#E4E7EE', '#B9BEC9')
  };
  const pinta = (f) => `<svg viewBox="0 0 390 210" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${(F[f] || F.oficina)()}</svg>`;
  // Quién habla: cabezas sencillas. [nombre, oficio, color de fondo, piel, pelo, tipo de pelo, ropa, detalle]
  const G = {
    mar: ['Maribel', 'agente aduanal', '#A9ABFF', '#E0A67E', '#3B2117', 'chongo', '#1E2B66', 'lentes'], lin: ['Lin', 'proveedora en Ningbo', '#FFCF66', '#F3C9A2', '#1E2026', 'fleco', '#D9455F'],
    ton: ['Toño', 'tu cliente', '#FF93A4', '#C98A5E', '#2B1A12', 'corto', '#F7F5FF', 'bigote'], rey: ['Oficial Reyes', 'aduana', '#83D2B6', '#B9774C', '#1E2026', 'gorra', '#1E4D3E'],
    chu: ['Chuy', 'operador del camión', '#FFA568', '#D39A6C', '#4A2C1A', 'cachucha', '#4C8DF0'], ort: ['Lic. Ortega', 'abogada', '#83D2B6', '#EBB98F', '#8A4B2A', 'largo', '#33459B'],
    iva: ['Iván', 'de la naviera', '#9CC9F5', '#C98A5E', '#1E2026', 'corto', '#1E2B66', 'barba'], pao: ['Paola', 'aseguradora', '#FFCF66', '#D9A076', '#5A2E1A', 'rizo', '#17694F'],
    dan: ['Dana', 'customs broker', '#A9ABFF', '#8A5636', '#1E2026', 'rizo', '#F0567A', 'lentes'], ros: ['Rosa', 'fábrica en León', '#FF93A4', '#D39A6C', '#3B2117', 'chongo', '#FFF1D6'],
    hil: ['Officer Hill', 'CBP', '#9CC9F5', '#F3C9A2', '#8A5A2B', 'gorra', '#1E2B66'], mik: ['Mike', 'buyer', '#FFA568', '#F3C9A2', '#D98A3A', 'corto', '#4C5AA8', 'barba']
  };
  const cara = (q) => {
    const [, , , p, h, t, r, x] = G[q], atras = { largo: `<path d="M12 22q0-14 12-14t12 14v16H12z" fill="${h}"/>`, chongo: `<circle cx="24" cy="6" r="5" fill="${h}"/>`, rizo: `<g fill="${h}"><circle cx="13" cy="19" r="6"/><circle cx="35" cy="19" r="6"/><circle cx="17" cy="11" r="6"/><circle cx="31" cy="11" r="6"/><circle cx="24" cy="9" r="6"/></g>` }[t] || '';
    const pelo = { largo: 'M14 20q0-11 10-11t10 11q-4-5-9-5-3 3-11 5z', chongo: 'M14 20q0-11 10-11t10 11q-3-6-10-6t-10 6z', fleco: 'M13 27V20q0-11 11-11t11 11v7h-3v-8H16v8z', rizo: 'M15 18q2-7 9-7t9 7q-4-3-9-3t-9 3z', corto: 'M14 20q-1-11 10-11t10 11q-2-5-5-6-6 2-11 0-3 1-4 6z', gorra: 'M14 24v-5h20v5l-2-3H16z', cachucha: 'M14 24v-5h20v5l-2-3H16z' }[t];
    const sobre = { gorra: `<path d="M12 17q0-10 12-10t12 10z" fill="${r}"/><path d="M11 16h26v3.500q-13 3-26 0z" fill="#1E2026"/><path d="m24 9 1.300 2.600 2.700.3-2 1.900.5 2.700-2.500-1.300-2.500 1.300.5-2.700-2-1.900 2.700-.3z" fill="#FFC51F"/>`, cachucha: `<path d="M13 18q0-10 11-10t11 10z" fill="#D9455F"/><path d="M23 15h17q0 4-5 4H23z" fill="#B3243C"/>` }[t] || '';
    const de = { lentes: '<g fill="none" stroke="#1E2026" stroke-width="1.500"><circle cx="20" cy="23" r="3.800"/><circle cx="28" cy="23" r="3.800"/></g>', bigote: `<path d="M19 28.500q5-3 10 0-2 1.500-5 .6-3 .9-5-.6z" fill="${h}"/>`, barba: `<path d="M14.500 25q1 9 9.500 9t9.500-9q-2 4-5 3-4.500-1.500-9 0-3 1-5-3z" fill="${h}"/>` }[x] || '';
    return `<svg class="hcara" viewBox="0 0 48 48" aria-hidden="true" style="background:${G[q][2]}">${atras}<path d="M6 48q1-12 12-13h12q11 1 12 13z" fill="${r}"/><path d="M20 30h8v7q-4 4-8 0z" fill="${p}"/><path d="M14 19q0-9 10-9t10 9v4q0 10-10 10t-10-10z" fill="${p}"/><path d="${pelo}" fill="${h}"/>${sobre}<g fill="#1E2026"><circle cx="20" cy="23" r="1.400"/><circle cx="28" cy="23" r="1.400"/></g>${de}<path d="M21.500 ${x === 'bigote' ? 30.5 : 28.5}q2.500 2 5 0" fill="none" stroke="#7A2E22" stroke-width="1.500" stroke-linecap="round"/></svg>`;
  };
  return { pinta, cara, G, semaf };
})();

/* ---------- motor ---------- */
// app.js vive dentro de un bloque y desde aquí no se ve: él presta lo que hace falta con HISTORIA.app({...}). S, R y CURSO cambian, por eso van con X.
window.HISTORIA = (() => {
  let X, $, $$, ic, esc, mix, calm, views, start, quit, sheet, closeSheet, guide, say, sayBtn, calla, canSay, earn;
  const app = (o) => { X = o; ({ $, $$, ic, esc, mix, calm, views, start, quit, sheet, closeSheet, guide, say, sayBtn, calla, canSay, earn } = o); };
  const H = window.HISTORIAS, E = window.ESCENARIO, lim = (x, a, b) => Math.max(a, Math.min(b, x)), deMi = () => H.filter(h => h.c === X.S.curso);
  const ll = (t) => X.S.curso === 'us' ? t : PRODUCTOS.llena(t, X.S.prod || 'termo'), dos = (t) => ll(t).split('||');
  const dinero = (h, n) => (n < 0 ? '-' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');
  const NIV = ['', 'Final difícil', 'Buen final', 'El mejor final'], PTS = [0, 8, 12, 20], MED = ['', 'nar', 'lav', 'men'];
  const unidad = (h) => X.CURSO.findIndex(u => u.id === h.u);
  // Las reglas, sin pantalla: las usa también la prueba que recorre todos los caminos
  const nuevo = (h) => ({ en: h.ini, d: h.d, t: 0, c: 70, m: {}, log: [] });
  const paso = (h, e, i) => { const o = h.esc[e.en].o[i], m = o[6] ? { ...e.m, [o[6]]: 1 } : e.m; return { en: typeof o[4] === 'function' ? o[4](m) : o[4], d: e.d + o[1][0], t: e.t + o[1][1], c: lim(e.c + o[1][2], 0, 100), m, log: [...e.log, [e.en, i]] }; };
  const ideal = (h) => { let e = nuevo(h); while (h.esc[e.en]) e = paso(h, e, h.esc[e.en].o.findIndex(o => o[5] === 2)); return e; };

  const entrada = () => { const L = deMi(), n = L.filter(h => X.S.hist?.[h.id]).length; return `<button class="caso" id="hi"><span class="ic">${ic.ruta}</span><span><b>Tú decides</b><small>Llevas una ${X.S.curso === 'us' ? 'importación en inglés sencillo' : 'importación'} y ves qué pasa con cada decisión.</small></span><em>${n}/${L.length}</em></button>`; };
  const menu = () => {
    sheet(`<div><h2>Tú decides</h2><p>Cada historia dura unos cinco minutos. Puedes repetirla y buscar otro final.</p></div><div class="opts">${deMi().map(h => { const n = X.S.hist?.[h.id] || 0, u = unidad(h); return `<button class="hi-fila" data-hi="${h.id}"><span class="hi-min">${E.pinta(h.f)}</span><span><b>${esc(h.t)}</b><small>Unidad ${u + 1}: ${esc(X.CURSO[u].title)}</small>${n ? `<i class="hi-med t-${MED[n]}">${NIV[n]}</i>` : ''}</span></button>`; }).join('')}</div>`);
    $$('[data-hi]').forEach(b => b.onclick = () => { closeSheet(); abre(b.dataset.hi); });
  };

  let h, e, reloj = [], atras = 0;
  const luego = (ms, f) => calm.matches ? f() : reloj.push(setTimeout(f, ms)), para = () => { reloj.forEach(clearTimeout); reloj = []; };
  const barra = () => `<div class="bar hi-bar"><button id="close" aria-label="Salir">${ic.x}</button><div class="hi-mets">${[['d', 'Dinero'], ['t', 'Días'], ['c', 'Confianza']].map(([k, n]) => `<div class="hi-met" data-m="${k}"><small>${n}</small><b></b><i><u></u></i></div>`).join('')}</div></div>`;
  const pinta = (de) => { // mueve los tres medidores desde donde estaban
    const val = { d: [e.d, dinero, e.d / h.d], t: [e.t, (_, n) => String(Math.round(n)), e.t / h.lim], c: [e.c, (_, n) => Math.round(n) + '%', e.c / 100] };
    for (const k in val) { const [v, f, p] = val[k], M = $(`[data-m=${k}]`, stage); if (!M) return; const b = $('b', M), de0 = de ? de[k] : v;
      $('u', M).style.transform = `scaleX(${lim(p, .02, 1).toFixed(3)})`; M.classList.toggle('mal', k === 't' ? p > .8 : p < .3);
      if (de0 === v || calm.matches) { b.textContent = f(h, v); continue; }
      const t0 = performance.now(), q = M._n = {}, cu = () => { if (M._n !== q || !M.isConnected) return; const x = Math.min(1, (performance.now() - t0) / 500); b.textContent = f(h, de0 + (v - de0) * (1 - (1 - x) ** 3)); if (x < 1) requestAnimationFrame(cu); }; cu(); A.brinca(M); }
  };
  const pon = (cuerpo, pie, cls = '') => { $$('.body,.foot', stage).forEach(x => x.remove()); stage.insertAdjacentHTML('beforeend', `<div class="body ${cls}"><div>${cuerpo}</div></div><div class="foot"><div>${pie}</div></div>`); $('.body', stage).scrollTop = 0; };
  const etapa = () => { const s = h.esc[e.en]?.f; return ['tienda', 'bodega'].includes(s) ? 3 : e.log.some(([k]) => h.esc[k].sem || ['usrev', 'frontera'].includes(h.esc[k].f)) ? 2 : 1; };
  const lamina = (f, cls = '') => `<div class="hi-esc ${f} ${cls}">${E.pinta(f)}<div class="hi-yo">${PRODUCTOS.dibuja(X.S.prod || 'termo', etapa())}</div></div>`;
  const texto = (t, voz) => { const [a, b] = dos(t); return `${b ? `<span lang="en">${esc(a)}</span>` : esc(a)}${b ? `<small>${esc(b)}</small>` : ''}`; };
  const burbuja = ([q, t], i, L) => { const g = E.G[q], nuevo = !i || L[i - 1][0] !== q, [en, ayuda] = dos(t); return `<div class="hi-msj ${nuevo ? '' : 'sigue'}">${nuevo ? E.cara(q) : '<span></span>'}<div>${nuevo ? `<small class="mut"><b>${g[0]}</b>, ${g[1]}</small>` : ''}<div class="hi-bub"><p>${texto(t)}</p>${ayuda && canSay() ? sayBtn(en, 0, 'en') : ''}</div></div></div>`; };
  const ve = (x) => { const b = $('.body', stage), r = x.getBoundingClientRect(), c = b.getBoundingClientRect(); if (r.bottom > c.bottom - 8) b.scrollTo({ top: b.scrollTop + Math.min(r.bottom - c.bottom + 20, r.top - c.top - 12), behavior: calm.matches ? 'auto' : 'smooth' }); };

  const portada = () => {
    const u = unidad(h);
    pon(`${lamina(h.f)}<h1 class="hi-t">${esc(h.t)}</h1><p class="hi-p">${esc(ll(h.p))}</p>
      <dl class="hi-ley"><div><dt>Dinero</dt><dd>Empiezas con ${dinero(h, h.d)}${h.cur === 'US$' ? ' dólares' : ''} para impuestos y gastos.</dd></div><div><dt>Días</dt><dd>Lo que te tarda cada decisión.</dd></div><div><dt>Confianza</dt><dd>La de tu cliente, tu agente y la aduana.</dd></div></dl>
      <p class="mut hi-nota">Es de la unidad ${u + 1}, ${esc(X.CURSO[u].title)}. Si un tema es nuevo, toca "Recuerda" y te lo explico. Los costos y los días son aproximados, para la historia.</p>`, '<button class="btn" id="go">Empezar</button>', 'hi-port');
    $('#go').onclick = escena; $('#go').focus({ preventScroll: true });
  };
  const semaforo = (s, luegoDe) => {
    const rojo = s === 'rojo';
    pon(`<div class="hi-sem"><svg class="hi-luz" viewBox="0 0 120 196" aria-hidden="true"><path d="M52 176h16v20H52z" fill="#3A3D48"/><rect x="18" width="84" height="180" rx="32" fill="#1E2026"/><circle class="lr" cx="60" cy="50" r="31"/><circle class="lv" cx="60" cy="129" r="31"/></svg><div class="hi-yo">${PRODUCTOS.dibuja(X.S.prod || 'termo', 1)}</div></div><div role="status" class="hi-dice"><h1 class="hi-t">El semáforo decide</h1><p>El sistema elige si revisan tu carga.</p></div>`, '<button class="btn" id="go" disabled>Espera</button>', 'hi-mom');
    const L = $('.hi-luz', stage), yo = $('.hi-yo', stage); let lista = false;
    const fin = () => { if (lista || !L.isConnected) return; lista = true; para(); L.setAttribute('class', 'hi-luz ' + s); A.brinca(L); rojo ? A.sacude(yo) : A.brinca(yo); try { navigator.vibrate?.(rojo ? [40, 60, 40] : 20); } catch {}
      $('.hi-dice', stage).innerHTML = `<h1 class="hi-t">${rojo ? 'Rojo' : 'Verde'}</h1><p>${rojo ? 'Te toca reconocimiento aduanero: revisan la carga y los papeles.' : 'Desaduanamiento libre: la carga puede salir sin revisión.'}</p>`; const g = $('#go'); g.disabled = false; g.textContent = 'Continuar'; g.onclick = luegoDe; g.focus({ preventScroll: true }); };
    if (calm.matches) return fin();
    A.go(yo, [0, -3, 3, -3, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 420, iterations: 4, easing: 'linear' });
    [0, 260, 540, 860, 1240, 1680].forEach((t, i) => luego(t, () => { L.setAttribute('class', 'hi-luz ' + (i % 2 ? 'verde' : 'rojo')); })); luego(2050, () => L.setAttribute('class', 'hi-luz')); luego(2500, fin); stage.querySelector('.body').onclick = fin;
  };
  const escena = () => {
    para(); calla(); const x = h.esc[e.en];
    if (x.sem && X.R.semVisto !== e.log.length) { X.R.semVisto = e.log.length; return semaforo(x.sem, escena); }
    const orden = mix(x.o.map((_, i) => i));
    pon(`${lamina(x.f, x.sem || '')}<div class="hi-chat" tabindex="-1">${x.m.map(burbuja).join('')}</div>
      <button class="hi-rec" aria-expanded="false" aria-controls="hir">${ic.foco}<span><b>Recuerda: ${esc(x.r[0])}</b><span id="hir" hidden>${esc(ll(x.r[1]))}</span></span></button>
      <h2 class="hi-h" ${X.S.curso === 'us' ? 'lang="en"' : ''}>${esc(ll(x.h))}</h2><div class="opts hi-ops">${orden.map(i => `<button class="opt" data-o="${i}"><span>${texto(x.o[i][0])}</span></button>`).join('')}</div><div class="hi-res" role="status"></div>`, '');
    $('.foot', stage).hidden = true;
    $('.hi-rec', stage).onclick = (ev) => { const b = ev.currentTarget, q = $('#hir'), o = q.hidden; q.hidden = !o; b.setAttribute('aria-expanded', o); if (o) { A.go(q, [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 220 }); ve(b); } };
    $$('.hi-ops .opt', stage).forEach(b => b.onclick = () => elige(+b.dataset.o));
    A.go($('.hi-esc', stage), [{ opacity: 0, transform: 'scale(1.04)' }, { opacity: 1, transform: 'none' }], { duration: 300 });
    $$('.hi-msj', stage).forEach((m, i) => A.go(m, [{ opacity: 0, transform: 'translateY(14px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 140 + i * 260, fill: 'backwards' }));
    $('.hi-chat', stage).focus({ preventScroll: true });
    if (X.S.curso === 'us') luego(300, () => say(dos(x.m[0][1])[0]));
  };
  const SIG = { d: (n) => (n > 0 ? '+' : '-') + '$' + Math.abs(n).toLocaleString('en-US'), t: (n) => `+${n} ${n === 1 ? 'día' : 'días'}`, c: (n) => `${n > 0 ? '+' : ''}${n} confianza` };
  const elige = (i) => {
    para(); calla(); const x = h.esc[e.en], o = x.o[i], de = { d: e.d, t: e.t, c: e.c }; e = paso(h, e, i);
    const ops = $('.hi-ops', stage), sano = o[5] > 0 || o[1][2] >= 0, yo = $('.hi-esc .hi-yo', stage), chips = ['d', 't', 'c'].map((k, j) => o[1][j] ? `<span class="${(k === 't' ? -1 : 1) * o[1][j] > 0 ? 'si' : k === 'c' || k === 'd' ? 'no' : ''}">${SIG[k](o[1][j])}</span>` : '').join('');
    ops.outerHTML = `<p class="hi-mia"><small>Tú</small>${texto(o[0])}</p>`; $('.hi-h', stage).remove(); $('.hi-rec', stage).remove();
    const r = $('.hi-res', stage); r.innerHTML = `<div class="hi-pasa"><p>${esc(ll(o[2]))}</p>${chips ? `<div class="hi-chips">${chips}</div>` : ''}</div><div class="hi-regla"><b>Por qué</b><p>${esc(ll(o[3]))}</p></div><button class="liga" data-donde="${h.id}" data-reporta="${esc(`${h.t}. ${ll(o[0])} ${ll(o[2])} ${ll(o[3])}`)}">Algo está mal aquí</button>`;
    A.escalon([$('.hi-mia', stage), ...r.children], 90); pinta(de); sano ? A.brinca(yo) : A.sacude(yo); $('.hi-esc', stage).classList.add(sano ? 'bien' : 'uy');
    const f = $('.foot', stage); f.hidden = false; f.firstChild.innerHTML = '<button class="btn" id="go">Continuar</button>'; $('#go').onclick = () => h.esc[e.en] ? escena() : final(); $('#go').focus({ preventScroll: true }); luego(60, () => ve(r));
  };
  const guardaFin = (n) => { const a = X.S.hist?.[h.id] || 0, xp = a ? 5 + Math.max(0, PTS[n] - PTS[a]) : PTS[n]; X.S.hist = { ...X.S.hist, [h.id]: Math.max(a, n) }; earn(xp); return xp; };
  const final = () => {
    para(); calla(); X.R.over = true; const [n, t, p] = h.fin[e.en], xp = guardaFin(n), u = unidad(h), id = ideal(h), fue = e.log.every(([k, i]) => h.esc[k].o[i][5] === 2);
    pon(`<div class="hi-fin t-${MED[n]}"><div class="hi-yo ${n === 1 ? 'triste' : ''}">${PRODUCTOS.dibuja(X.S.prod || 'termo', n === 1 ? 1 : 3)}</div><i class="hi-med">${NIV[n]}</i></div><h1 class="hi-t">${esc(t)}</h1><p class="hi-p">${esc(ll(p))}</p>
      <div class="nums hi-nums"><div><b class="sm">+${xp}</b><span>puntos</span></div><div><b class="sm">${dinero(h, e.d)}</b><span>te quedan</span></div><div><b class="sm">${e.t}</b><span>días en total</span></div></div>
      <section class="card"><h3>Lo que decidiste</h3><ol class="hi-linea">${e.log.map(([k, i]) => { const x = h.esc[k], o = x.o[i], b = x.o.find(y => y[5] === 2); return `<li class="q${o[5]}"><b>${esc(dos(o[0])[0])}</b><small>${o[5] === 2 ? 'La mejor opción' : o[5] === 1 ? 'Se puede, con otro costo' : 'Aquí se complicó'}</small>${o[5] === 2 ? '' : `<p>${o[5] ? 'También podías' : 'Mejor'}: ${esc(dos(b[0])[0])}</p>`}</li>`; }).join('')}</ol></section>
      ${fue ? '' : `<details class="card hi-mejor"><summary>Ver el mejor camino</summary><ol>${id.log.map(([k, i]) => `<li>${esc(dos(h.esc[k].o[i][0])[0])}</li>`).join('')}</ol><p class="mut">Termina en "${esc(h.fin[id.en][1])}", con ${dinero(h, id.d)} y ${id.t} días.</p></details>`}
      <button class="btn sec" id="hg">Estudiar: ${esc(X.CURSO[u].title)}</button>`, '<div class="two"><button class="btn sec" id="hr">Otra vez</button><button class="btn" id="go">Listo</button></div>', 'hi-ult');
    const be = $('.hi-bar', stage); be.classList.add('ya');
    $('#hg').onclick = () => guide(u); $('#hr').onclick = () => { X.R.over = false; be.classList.remove('ya'); inicia(); }; $('#go').onclick = quit;
    const yo = $('.hi-fin .hi-yo', stage); n === 1 ? A.sacude(yo) : A.brinca(yo, 200); if (n > 1) A.lluvia(stage, n === 3 ? 44 : 16);
  };
  const salir = () => {
    if ($('#leave')) return; if (!X.R || X.R.over || !e.log.length) return quit();
    const f = $('.foot', stage), old = f.firstElementChild, oc = f.hidden, q = document.createElement('div');
    q.innerHTML = '<h3>¿Sales de la historia?</h3><p>Lo que llevas no se guarda. La próxima vez empiezas desde el principio.</p><button class="btn" id="stay">Seguir aquí</button><button class="link" id="leave">Salir</button>';
    old.replaceWith(q); f.hidden = false; f.classList.add('hi-sale'); $('#stay').focus({ preventScroll: true }); $('#leave').onclick = quit; $('#stay').onclick = () => { q.replaceWith(old); f.hidden = oc; f.classList.remove('hi-sale'); };
  };
  // Gesto de regresar: una entrada en el historial mientras hay historia abierta
  const pop = () => { if (!X.R?.hist) return; if (!$('#sheet').hidden) closeSheet(); else salir(); if (X.R?.hist) history.pushState({ hi: 1 }, ''); };
  const inicia = () => { e = nuevo(h); X.R.semVisto = -1; pinta(); portada(); };
  const abre = (id) => {
    h = H.find(x => x.id === id); if (!h) return; e = nuevo(h); clearTimeout(atras);
    views.historia = () => { stage.onpointermove = stage.onpointerup = stage.onpointercancel = null; stage.innerHTML = barra(); X.R.lock = true; X.R.hist = id; $('#close').onclick = salir; inicia(); };
    start({ q: [{ k: 'historia' }], log: [], mudo: true, final: () => { while (h.esc[e.en]) e = paso(h, e, h.esc[e.en].o.findIndex(o => o[5] === 2)); final(); }, stop: () => { para(); removeEventListener('popstate', pop); if (history.state?.hi) history.back(); } });
    history.pushState({ hi: 1 }, ''); addEventListener('popstate', pop);
  };
  return { app, entrada, usa: () => { const b = $('#hi'); if (b) b.onclick = menu; }, menu, abre, nuevo, paso, ideal, lista: H, get estado() { return e; } };
})();
