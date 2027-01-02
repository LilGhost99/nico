/* Curso de Legislación Aduanera. Todo sale del texto de la Ley Aduanera con última reforma DOF 23-10-2026 (en vigor el 1 de enero de 2027).
   Mismo formato que curso-mx.js. En lugar de productos, cada unidad trae un caso:
   caso: [título, historia, [[pregunta, correcta, [incorrectas], por qué], ...]] */
window.CURSO_LEY = [
{ id:'l0', place:'Pachuca', por:'Antes de mover nada, aprendes a leer una ley.', title:'Desde cero: cómo leer una ley', level:'Básico', goal:'Encontrar una regla en la ley y decir a quién le toca, qué pide y en cuánto tiempo.',
  guide:[
    ['Qué es una ley','Una regla obligatoria que aprueba el Congreso y se publica en el Diario Oficial de la Federación.'],
    ['Cómo está organizada','En artículos con número. Los largos traen fracciones con número romano. "Artículo 151, fracción IV" es una dirección.'],
    ['Qué es la aduana','La oficina que revisa lo que entra y sale del país, cobra impuestos y cuida que no pase algo prohibido.'],
    ['Cómo leer cualquier artículo','Busca tres cosas: a quién le toca, qué tiene que hacer y qué pasa si no lo hace. Y fíjate en el plazo.']],
  terms:[
    ['Ley','regla obligatoria que aprueba el Congreso','Te toca cumplirla aunque no la conozcas.','La [ley] se publica en el Diario Oficial.','law'],
    ['Artículo','cada parte numerada de una ley','Es como la dirección donde vive una regla.','El [artículo] 29 habla del abandono.','article'],
    ['Fracción','punto con número romano dentro de un artículo','No la confundas con la fracción arancelaria, que es el código de un producto.','Busca la [fracción] IV de ese artículo.','section'],
    ['Vigencia','tiempo en que una ley se aplica','Una ley publicada hoy puede empezar a aplicarse meses después.','La reforma entra en [vigencia] el 1 de enero.','effective period'],
    ['Aduana','oficina que revisa lo que entra y sale del país','Hay en fronteras, puertos, aeropuertos y también en el interior.','Tus {p} pasan por la [aduana] de Manzanillo.','customs'],
    ['Importar','meter mercancía de otro país','Si la compras fuera y la traes a México, importas.','Vas a [importar] {mil} {p} de China.','to import'],
    ['Exportar','mandar mercancía a otro país','Lo que sale de México se exporta.','Una empresa de Jalisco quiere [exportar] tequila.','to export'],
    ['Arancel','impuesto por importar o exportar','Casi siempre es un porcentaje del valor.','El [arancel] depende de qué producto sea.','tariff'],
    ['Autoridad','oficina de gobierno que puede exigirte algo','Solo puede hacer lo que una ley le permite.','La [autoridad] revisó las cajas en el puerto.','authority'],
    ['Obligación','lo que la ley te pide hacer','Si no la cumples, hay una consecuencia.','Declarar lo que traes es una [obligación].','obligation'],
    ['Plazo','tiempo que tienes para hacer algo','Si se te pasa, puedes perder aunque tengas razón.','El [plazo] para defenderse es de diez días hábiles.','deadline'],
    ['Día hábil','día que sí cuenta para un trámite','No cuentan sábados, domingos ni festivos.','El lunes normal es un [día hábil] y el domingo no.','business day']],
  fix:[
    ['Las leyes se publican en el ___.','Diario Oficial de la Federación',['periódico de la escuela','recibo de luz','padrón'],'Se le dice DOF. Ahí se vuelven oficiales.'],
    ['Los puntos con número romano dentro de un artículo se llaman ___.','fracciones',['capítulos','facturas','aranceles'],'Por eso se dice "artículo 151, fracción IV".'],
    ['Comprar algo en China y traerlo a México es ___.','importar',['exportar','embargar','declarar'],'Entra al país: es importación.'],
    ['Un domingo no es día ___.','hábil',['natural','largo','fiscal'],'Sábados, domingos y festivos no cuentan.']],
  quiz:[
    ['No sabías que existía una ley. ¿Te aplica?','Sí, aunque no la conocieras',['No, porque no sabía','Solo si estudiaste derecho','Solo la segunda vez'],'No conocer la ley no te libra de cumplirla.'],
    ['Te dicen "artículo 9". ¿Qué haces?','Busco la parte de la ley con ese número',['Voy a la página 9','Cuento nueve renglones','Llamo al 9'],'El número es del artículo, no de la página.'],
    ['Sale una ley en el DOF que dice "en vigor el 1 de enero". Hoy es 15 de diciembre. ¿Ya aplica?','No, todavía no está vigente',['Sí, desde que se publicó','Sí, si es corta','Nunca'],'Publicada y vigente no son lo mismo.'],
    ['Tienes 5 días hábiles y el primero es un lunes. ¿Cuál es el último, sin festivos?','El viernes de esa semana',['El sábado','El domingo','El lunes siguiente'],'Lunes, martes, miércoles, jueves y viernes.']],
  pasos:[
    ['Ordena cómo buscas una respuesta en la ley',['Digo el tema con mis palabras','Busco el artículo','Leo a quién le toca','Reviso si hay excepción']],
    ['Ordena cómo nace una ley',['La aprueba el Congreso','Se publica en el DOF','Entra en vigor','Se tiene que cumplir']]],
  caso:['Tu primera compra','Vendes en el tianguis de Pachuca. Quieres comprar {mil} {p} en China, que llegan en barco a Manzanillo. Te dijeron que "nomás se pagan y ya".',[
    ['¿Vas a importar o a exportar?','Importar, porque entran a México',['Exportar, porque vienen de fuera','Ninguna','Las dos'],'Entran al país.'],
    ['¿Por qué oficina tienen que pasar tus {p}?','Por la aduana',['Por el banco','Por la escuela','Por ninguna'],'Todo lo que cruza se declara ahí.'],
    ['¿Es cierto que "nomás se pagan y ya"?','No, también hay trámites y reglas que cumplir',['Sí, es todo','Sí, si son poc{o}s','Sí, si pagas en efectivo'],'Hay que declarar, pagar contribuciones y cumplir los requisitos del producto.'],
    ['Te dicen "tienes hasta el viernes". ¿Cómo se llama eso?','Un plazo',['Un arancel','Una fracción','Un artículo'],'Anótalo siempre. Es lo que más se olvida.']]] },
{ id:'l1', place:'Ciudad de México', por:'Aquí se aprueban y se publican las leyes que te van a tocar.', title:'La ley y a quién le toca', level:'Básico', goal:'Decir qué leyes rigen la aduana y a quién obligan.',
  guide:[
    ['De arriba hacia abajo','Primero la Constitución, luego los tratados y las leyes, después el Reglamento y al final las Reglas Generales. Lo de abajo detalla lo de arriba, no lo contradice.'],
    ['Qué regula la Ley Aduanera','La entrada y salida de mercancías, los medios en que viajan, el despacho y lo que se derive de eso (art. 1).'],
    ['A quién obliga','A todos los que participan: dueños, importadores, exportadores, transportistas, agentes aduanales y quien tenga la mercancía (art. 1).'],
    ['Por dónde y cuándo','Solo por lugar autorizado y en día y hora hábil (art. 10). Todo se tramita en el sistema electrónico con firma electrónica (art. 6).']],
  terms:[
    ['Ley Aduanera','ley que regula la entrada y salida de mercancías','Junto con la ley de la tarifa forma la base del comercio exterior (art. 1).','La [Ley Aduanera] regula el despacho y sus consecuencias.','Customs Law'],
    ['Artículo 131','base constitucional del comercio exterior','La Constitución dice que gravar importaciones y exportaciones es facultad de la Federación, no de los estados.','El [artículo 131] de la Constitución reserva los aranceles a la Federación.','Article 131 of the Constitution'],
    ['Código Fiscal','ley que se aplica cuando la aduanera no dice algo','Se aplica de forma supletoria (art. 1).','Si la Ley Aduanera no lo prevé, se aplica el [Código Fiscal] de la Federación.','Federal Tax Code'],
    ['Reglamento','norma del Ejecutivo que detalla la ley','No puede ir más allá de lo que la ley permite.','El [reglamento] explica cómo cumplir lo que pide la ley.','regulations'],
    ['RGCE','reglas que publica el SAT para operar en la práctica','Son las Reglas Generales de Comercio Exterior. Cambian seguido, así que hay que revisar la versión vigente.','Las [RGCE] dicen cómo se hace cada trámite.','foreign trade general rules'],
    ['Autoridad aduanera','la que tiene facultades para aplicar la ley','Su competencia sale de sus reglamentos interiores (art. 2, fr. II).','La [autoridad aduanera] puede revisar y sancionar.','customs authority'],
    ['Pedimento','declaración electrónica de lo que entra o sale','Declara bajo protesta que se cumplen las disposiciones (art. 2, fr. XVI).','El [pedimento] se transmite antes de presentar la mercancía.','customs declaration'],
    ['Lugar autorizado','único sitio por donde puede entrar o salir mercancía','Cruzar por otro lado es causa de embargo (arts. 10 y 151).','La carga debe entrar por [lugar autorizado] y en hora hábil.','authorized place of entry'],
    ['Sistema electrónico aduanero','plataforma donde se hacen los trámites','El acuse de recibo prueba cuándo se recibió el documento (art. 6).','El pedimento se envía por el [Sistema electrónico aduanero].','customs electronic system'],
    ['Firma electrónica avanzada','firma digital que vale como la autógrafa','Se usa en pedimentos y demás documentos; las empresas también pueden usar sello digital (art. 6).','El pedimento lleva la [firma electrónica avanzada] de quien lo transmite.','advanced electronic signature'],
    ['Declaración de efectivo','aviso si llevas más de 10,000 dólares','Aplica al entrar o salir, en efectivo, cheques o documentos por cobrar. No es delito llevarlos: es infracción no declararlos (arts. 9 y 184).','Con 15,000 dólares necesitas hacer la [declaración de efectivo] en la aduana.','cash declaration'],
    ['Sujeto obligado','persona que debe cumplir la ley en una operación','Incluye a quien introduce, extrae, transporta, almacena o tiene la mercancía (art. 1).','El transportista también es [sujeto obligado] por la ley.','obligated party']],
  fix:[
    ['Si la Ley Aduanera no prevé algo, se aplica de forma supletoria el ___.','Código Fiscal',['Código Penal','Código de Comercio','Código Civil'],'Lo dice el artículo 1.'],
    ['Al cruzar con más de ___ dólares en efectivo hay que declararlo.','10,000',['1,000','5,000','50,000'],'Artículo 9. Vale también para cheques y documentos por cobrar.'],
    ['El reglamento no puede contradecir a la ___.','ley',['factura','aduana','naviera'],'Está debajo de ella en jerarquía.'],
    ['La mercancía entra por lugar autorizado, en día y hora ___.','hábil',['festiva','secreta','libre'],'Artículo 10.']],
  quiz:[
    ['¿Quién puede poner aranceles a las importaciones?','Solo la Federación',['Cada estado','Cada municipio','Cada aduana'],'Artículo 131 de la Constitución.'],
    ['El chofer dice que la ley solo obliga al importador. ¿Es cierto?','No, también obliga a quien transporta',['Sí, siempre','Solo si es extranjero','Solo en domingo'],'El artículo 1 incluye a transportistas, agentes y a quien tenga la mercancía.'],
    ['¿Qué prueba que enviaste un documento a tiempo?','El acuse de recibo electrónico',['Una captura de pantalla','La palabra del agente','El recibo del flete'],'Artículo 6: el acuse hace presumir la fecha, salvo prueba en contrario.'],
    ['Una regla del SAT dice lo contrario que la ley. ¿Qué pesa más?','La ley',['La regla, por ser más nueva','La que convenga','Ninguna'],'Las reglas generales detallan la ley; no pueden ir contra ella.']],
  pasos:[
    ['Ordena la jerarquía, de mayor a menor',['Constitución','Ley Aduanera','Reglamento','Reglas Generales']],
    ['Ordena cómo buscas el fundamento de un trámite',['Ubicas el artículo de la ley','Revisas el Reglamento','Consultas la regla vigente','Haces el trámite']]],
  caso:['El viajero con efectivo','Una persona llega en avión a Tijuana desde Los Ángeles con 14,000 dólares en billetes. Es dinero de la venta de su coche.',[
    ['¿Tiene que hacer algo en la aduana?','Declararlo, porque pasa de 10,000 dólares',['Nada, el dinero es suyo','Pagar IVA','Pedir permiso a Economía'],'Artículo 9.'],
    ['¿Está prohibido entrar con esa cantidad?','No, solo hay que declararla',['Sí, siempre','Sí, si es en billetes','Solo si es extranjero'],'La obligación es declarar. Llevar el dinero no es la infracción.'],
    ['No declara y lo revisan. ¿Qué cometió?','Una infracción con multa sobre lo que pasa de 10,000',['Nada','Una falta de tránsito','Un retraso'],'Artículos 184, fr. VIII, y 185: la multa va del 20% al 40% del excedente.'],
    ['¿Sobre qué cantidad se calcula esa multa?','Sobre los 4,000 dólares de excedente',['Sobre los 14,000','Sobre el boleto','Sobre 10,000'],'Se calcula solo sobre el excedente.']]] },

{ id:'l2', place:'Puerto de Manzanillo', por:'Tu contenedor ya llegó y espera en el almacén. El reloj empieza a correr.', title:'Entrada, almacén y abandono', level:'Básico', goal:'Contar los plazos de una mercancía desde que llega al recinto.',
  guide:[
    ['Al llegar, queda en depósito','Mientras decides su régimen, la mercancía queda en depósito ante la aduana, en un recinto fiscal o fiscalizado (art. 23).'],
    ['Días gratis','En importación tienes 2 días de almacenaje gratis, o 7 si llegó por mar. En exportación son 15, y 30 para minerales (art. 15).'],
    ['El reloj del abandono','Si nadie la retira, pasa al Fisco: 2 meses como regla general, 3 meses en exportación y 3 días si es perecedera, peligrosa o animal vivo (art. 29).'],
    ['Todavía te avisan','Al vencer el plazo, la autoridad te notifica y tienes 15 días para retirarla; 3 días en los casos urgentes (art. 32).']],
  terms:[
    ['Recinto fiscal','lugar donde la autoridad misma maneja la mercancía','Ahí la aduana la maneja, almacena y custodia (art. 14).','El camión pasó a revisión en el [recinto fiscal] de la aduana.','customs premises'],
    ['Recinto fiscalizado','almacén particular con concesión o autorización','Un privado guarda la mercancía bajo control de la aduana (arts. 14 y 14-A).','El contenedor espera en un [recinto fiscalizado] del puerto.','bonded facility'],
    ['Concesión','permiso para que un privado opere un recinto','Dura hasta 20 años y se puede prorrogar (art. 14).','La empresa tiene [concesión] para operar el almacén.','concession'],
    ['Depósito ante la aduana','etapa en que la mercancía espera régimen','No es lo mismo que depósito fiscal, que sí es un régimen (art. 23).','La carga está en [depósito ante la aduana] mientras llega el permiso.','temporary customs storage'],
    ['Almacenaje gratuito','días en que no se cobra por guardar','2 días en importación, 7 por mar, 15 en exportación (art. 15).','El [almacenaje gratuito] por mar dura siete días.','free storage period'],
    ['Previo','revisión de la mercancía antes de declararla','Se puede examinar y tomar muestras sin alterarla (art. 25).','En el [previo] encontraron dos cajas de más.','pre-clearance examination'],
    ['Abandono','cuando la mercancía pasa a ser del Fisco Federal','Puede ser expreso o tácito (art. 29).','Por no recogerla a tiempo, la carga cayó en [abandono].','abandonment'],
    ['Abandono expreso','cuando el dueño lo dice por escrito','A veces conviene más que pagar todo lo que debe la carga.','El importador firmó el [abandono expreso] de la mercancía dañada.','express abandonment'],
    ['Abandono tácito','cuando se vence el plazo sin retirarla','La regla general es de 2 meses (art. 29).','Pasaron dos meses y hubo [abandono tácito] de la carga.','tacit abandonment'],
    ['Mercancía perecedera','la que se echa a perder rápido','Causa abandono en 3 días; hasta 45 si el recinto puede conservarla (art. 29).','La [mercancía perecedera] tiene solo tres días.','perishable goods'],
    ['Transportista','quien lleva la mercancía y también responde','Debe transmitir la información antes de llegar y permitir la inspección (art. 20).','El [transportista] avisa electrónicamente antes del arribo.','carrier'],
    ['Transbordo','pasar la carga de un transporte a otro','Solo en lugar autorizado, día y hora hábil (art. 10).','El [transbordo] del buque se hizo en Manzanillo.','transshipment']],
  fix:[
    ['La regla general para el abandono es de ___ meses.','dos',['seis','doce','cinco'],'Artículo 29. En exportación son tres.'],
    ['Una carga de fruta causa abandono en ___ días si no hay dónde conservarla.','tres',['treinta','sesenta','quince'],'Es perecedera: artículo 29.'],
    ['Al vencer el plazo te notifican y tienes ___ días para retirarla.','quince',['dos','noventa','cien'],'Artículo 32. En casos urgentes son tres.'],
    ['En importación por mar el almacenaje gratis dura ___ días.','siete',['uno','treinta','quince'],'Artículo 15. Por otras vías son dos.']],
  quiz:[
    ['¿Desde cuándo corre el plazo en tráfico marítimo?','Desde el día siguiente a terminar la descarga',['Desde que zarpó','Desde la compra','Desde el pago'],'Artículo 30. En los demás casos, desde el día siguiente a entrar al almacén.'],
    ['¿Qué diferencia hay entre recinto fiscal y fiscalizado?','El primero lo maneja la autoridad; el segundo, un particular autorizado',['El tamaño','El color de la barda','Ninguna'],'Artículo 14.'],
    ['Se vence el plazo de dos meses. ¿Pierdes la carga ese mismo día?','No, primero te notifican y tienes 15 días',['Sí, de inmediato','Sí, si es lunes','No, nunca se pierde'],'Artículo 32.'],
    ['La mercancía se perdió en el recinto por culpa de la aduana. ¿Quién responde?','El Fisco Federal, si lo pides dentro de 2 años',['Nadie','El chofer','El banco'],'Artículo 28.']],
  pasos:[
    ['Ordena cómo se llega al abandono',['La mercancía entra al almacén','Corren los dos meses','La autoridad notifica','Pasan 15 días sin retirarla','Pasa al Fisco Federal']],
    ['Ordena los plazos de abandono, del más corto al más largo',['Perecederos','Importación en general','Exportación']]],
  caso:['Los juguetes olvidados','Un importador trae juguetes por barco a Manzanillo. La descarga terminó el 1 de marzo y no ha juntado el dinero para pagar.',[
    ['¿Cuántos días de almacenaje gratis tiene?','Siete',['Dos','Quince','Treinta'],'Es importación por mar: artículo 15.'],
    ['¿Desde qué día se cuenta el plazo de abandono?','Desde el 2 de marzo',['Desde que pagó al proveedor','Desde el 1 de enero','Desde que zarpó'],'Artículo 30: el día siguiente a terminar la descarga.'],
    ['¿En cuánto tiempo cae en abandono?','En dos meses',['En tres días','En un año','En una semana'],'No es exportación ni perecedero: aplica la regla general del artículo 29.'],
    ['Le llega la notificación. ¿Qué puede hacer?','Retirarla en 15 días, cumpliendo y pagando',['Nada','Pedir otro año','Venderla en el recinto'],'Artículo 32.']]] },

{ id:'l3', place:'Veracruz', por:'Otro contenedor tuyo entra por el Golfo, en uno de los puertos más antiguos de México. Aquí sigues su despacho.', title:'El despacho, paso por paso', level:'Básico', goal:'Seguir un despacho y citar el artículo de cada etapa.',
  guide:[
    ['Qué es el despacho','El conjunto de actos y formalidades para que una mercancía entre o salga (art. 35).'],
    ['Quién puede hacerlo','El importador o exportador por su cuenta, o por medio de un agente o agencia aduanal (art. 40).'],
    ['Pagar primero, revisión después','Las contribuciones se pagan antes de activar el mecanismo de selección (art. 83). Él decide si hay reconocimiento o no (art. 43).'],
    ['Que no te revisen no te libra','Aunque salga libre, la autoridad puede comprobar la operación después (art. 43).']],
  terms:[
    ['Despacho aduanero','actos y formalidades para que entre o salga la carga','Se hace en el sistema electrónico aduanero (art. 35).','El [despacho aduanero] terminó sin observaciones.','customs clearance'],
    ['Anexos del pedimento','documentos que se transmiten junto con él','Valor, transporte, regulaciones no arancelarias y origen, entre otros (art. 36-A).','Los [anexos del pedimento] incluyen la prueba de origen.','supporting documents'],
    ['Pedimento consolidado','uno solo que junta varias operaciones','Es para un mismo contribuyente, en los casos que marca la ley (arts. 37 y 37-A).','La maquiladora usa [pedimento consolidado] cada semana.','consolidated declaration'],
    ['Representante legal','persona que despacha por una empresa sin agente','Debe ser mexicana, con relación laboral, experiencia y al corriente en impuestos (art. 40).','La empresa despacha con su [representante legal] autorizado.','legal representative'],
    ['Mecanismo de selección','sistema que decide si se revisa la carga','Se activa después de pagar (arts. 2, fr. VIII, y 43).','El [mecanismo de selección] dio luz verde.','automated selection mechanism'],
    ['Reconocimiento aduanero','revisión de la mercancía y sus documentos','Si todo está bien, se entrega de inmediato (art. 43).','En el [reconocimiento aduanero] contaron las piezas.','customs inspection'],
    ['Toma de muestras','se separa una parte para analizarla','Se usa en mercancía difícil de identificar o peligrosa (art. 45).','Hicieron [toma de muestras] del polvo químico.','sampling'],
    ['Consulta de clasificación','pregunta a la autoridad si dudas de la fracción','Se hace antes de la operación; mientras, puedes despachar pagando la tasa más alta (art. 47).','Presentó una [consulta de clasificación] por el producto nuevo.','classification ruling request'],
    ['Manifestación de valor','declaración de cómo se llegó al valor','Se transmite antes del despacho y bajo protesta de decir verdad (arts. 59 y 59-A).','La [manifestación de valor] explica qué incluye el precio.','value declaration'],
    ['Expediente electrónico','archivo con todo lo de cada pedimento','Lo deben conservar el importador y el agente (arts. 59 y 162).','Guarda el [expediente electrónico] de cada operación.','electronic file'],
    ['Rectificación','corregir datos de un pedimento','Libre antes de activar el mecanismo; después tiene límites (art. 89).','Hicieron la [rectificación] del peso antes de pasar.','amendment'],
    ['Padrón','registro necesario para importar','Hay uno general y otros por sector (art. 59).','Lo suspendieron del [padrón] por no estar localizable.','importer registry']],
  fix:[
    ['Las contribuciones se pagan ___ de activar el mecanismo de selección.','antes',['después','al año','nunca'],'Artículo 83.'],
    ['Puedes corregir el pedimento libremente antes de activar el ___.','mecanismo de selección',['motor','seguro','contrato'],'Artículo 89.'],
    ['Si dudas de la fracción, haces una consulta ___ de importar.','antes',['después','un año después','en lugar'],'Artículo 47.'],
    ['Una empresa puede despachar sin agente por medio de un ___.','representante legal',['chofer','vendedor','testigo'],'Artículo 40.']],
  quiz:[
    ['Salió verde y te fuiste. ¿El SAT puede revisar después?','Sí, no pierde sus facultades de comprobación',['No, ya pasó','Solo el mismo día','Solo si tú lo pides'],'Artículo 43.'],
    ['Tu consulta de clasificación tarda. ¿Puedes importar mientras?','Sí, pagando la tasa más alta posible',['No, hasta que respondan','Sí, sin pagar','Solo por correo'],'Artículo 47. Si pagaste de menos, ajustas; no hay sanción.'],
    ['¿Qué documento explica cómo se formó el valor?','La manifestación de valor',['La carta porte','El padrón','El certificado de origen'],'Artículos 59 y 59-A.'],
    ['Ya te están haciendo el reconocimiento y ves un error. ¿Puedes rectificar en ese momento?','No, hay que esperar a que concluya sin irregularidades',['Sí, cuando quieras','Sí, de palabra','Sí, si es viernes'],'Artículo 89.']],
  pasos:[
    ['Ordena el despacho',['Reunir los documentos','Transmitir el pedimento','Pagar contribuciones','Activar la selección','Retirar la mercancía']],
    ['Ordena una consulta de clasificación',['Dudas de la fracción','Presentas la consulta','Despachas con la tasa más alta','Llega la respuesta','Ajustas la diferencia']]],
  caso:['La empresa sin agente','Una empresa de Nogales quiere importar herramienta sin contratar agente aduanal. Su contador, mexicano y con ocho años en comercio exterior, trabaja ahí.',[
    ['¿La ley lo permite?','Sí, por medio de un representante legal',['No, el agente es obligatorio','Solo si es el dueño','Solo en exportación'],'Artículo 40.'],
    ['¿El contador puede ser el representante?','Sí, si está al corriente en sus impuestos',['No, debe ser abogado','No, debe ser extranjero','Solo por un día'],'El artículo 40 pide nacionalidad, relación laboral, experiencia y estar al corriente.'],
    ['Antes de activar la selección ven mal el peso. ¿Qué hacen?','Rectifican el pedimento',['Lo dejan así','Cancelan la compra','Pagan multa'],'Artículo 89: antes de activar es libre.'],
    ['Sale reconocimiento y todo coincide. ¿Qué sigue?','Se entrega la mercancía de inmediato',['Se queda dos meses','Se paga otra vez','Se manda al SAT'],'Artículo 43.']]] },

{ id:'l4', place:'Guadalajara', por:'Muchas fábricas de electrónica importan sus piezas aquí. Revisas qué se paga y quién responde.', title:'Valor, impuestos y quién responde', level:'Intermedio', goal:'Explicar sobre qué se calcula el impuesto y quién lo debe.',
  guide:[
    ['Dos impuestos','El general de importación y el general de exportación (art. 51). Se calculan aplicando la cuota de la fracción a la base gravable (art. 80).'],
    ['La base','En importación es el valor en aduana, casi siempre el valor de transacción: lo que pagas por la mercancía, más los incrementables (arts. 64 y 65).'],
    ['Si no sirve el precio','Hay otros métodos y van en orden: idénticas, similares, precio unitario de venta, reconstruido y residual (art. 71).'],
    ['No solo paga el importador','Hay responsables solidarios: el agente, el transportista y otros pueden responder por lo que se debe (art. 53).']],
  terms:[
    ['Impuesto general de importación','lo que se paga por meter mercancía','Se le dice IGI y sale de la tarifa (art. 51).','El [impuesto general de importación] depende de la fracción.','general import duty'],
    ['Base gravable','cantidad sobre la que se calcula el impuesto','En importación es el valor en aduana (art. 64).','La [base gravable] fue de 200 mil pesos.','taxable base'],
    ['Valor de transacción','precio pagado por la mercancía más lo que se le suma','Es el primer método y el más usado (art. 64).','Usaron el [valor de transacción] porque no había vinculación.','transaction value'],
    ['Incrementables','gastos que se suman al precio','Flete y seguro hasta la entrada, embalaje, comisiones y regalías, entre otros (art. 65).','El flete marítimo es uno de los [incrementables] del valor.','additions to value'],
    ['No incrementables','gastos que no se suman si van separados','Instalación, flete después de entrar e impuestos en México (art. 66).','La instalación está entre los [no incrementables] si viene aparte.','non-dutiable charges'],
    ['Vinculación','relación entre comprador y vendedor','Si influye en el precio, no se puede usar el valor de transacción (art. 67).','Hay [vinculación] porque el proveedor es su filial.','relationship between parties'],
    ['Mercancías idénticas','iguales en todo y del mismo país','Se usan para comparar valor; si hay varios, se toma el más bajo (art. 72).','Compararon con [mercancías idénticas] del mismo país.','identical goods'],
    ['Métodos de valoración','caminos para fijar el valor, en orden','El importador solo puede invertir el precio unitario de venta y el reconstruido (art. 71).','Los [métodos de valoración] se aplican en orden.','valuation methods'],
    ['Responsable solidario','quien también debe pagar aunque no sea el dueño','Incluye agentes y transportistas. Responde por contribuciones y accesorios, no por multas (art. 53).','El agente aduanal es [responsable solidario] del pago.','jointly liable party'],
    ['Exención','caso en que la ley no cobra el impuesto','Equipaje, menaje y ciertas donaciones, entre otros (art. 61).','El equipaje del pasajero tiene [exención] de impuestos.','exemption'],
    ['Cuenta aduanera de garantía','depósito que asegura lo que podrías deber','Se usa, por ejemplo, si declaras menos que el precio estimado (arts. 84-A y 86-A).','Depositó en una [cuenta aduanera de garantía] por el precio estimado.','customs guarantee account'],
    ['Fecha aplicable','día que decide qué tasa te toca','En importación, el del arribo o cruce; en exportación, el de presentación (art. 56).','La [fecha aplicable] fue la del cruce, antes del aumento.','applicable date']],
  fix:[
    ['La base gravable de la importación es el ___ en aduana.','valor',['peso','color','volumen'],'Artículo 64.'],
    ['El flete hasta la entrada a México ___ al valor.','se suma',['se resta','no afecta','se divide'],'Es incrementable: artículo 65.'],
    ['La instalación de la máquina en México no se suma si viene ___ del precio.','separada',['junta','escondida','pagada'],'Artículo 66.'],
    ['El responsable solidario responde por contribuciones y accesorios, pero no por ___.','multas',['impuestos','recargos','cuotas'],'Artículo 53.']],
  quiz:[
    ['Compras a tu empresa hermana a mitad de precio. ¿Problema?','Sí, la vinculación pudo influir en el precio',['No, es negocio','Solo si es fruta','Solo en exportación'],'Artículo 67: habría que usar otro método.'],
    ['No se puede usar el valor de transacción. ¿Cuál sigue?','El de mercancías idénticas',['El residual','El que quieras','El reconstruido'],'Artículo 71: van en orden.'],
    ['El arancel subió un día después de que tu camión cruzó. ¿Qué tasa pagas?','La del día del cruce',['La nueva','El promedio','Ninguna'],'Artículo 56.'],
    ['¿Cuál es la base en exportación?','El valor comercial en el lugar de venta, sin flete ni seguro',['El valor en aduana con flete','El peso','El precio en el extranjero'],'Artículo 79.']],
  pasos:[
    ['Ordena los métodos de valoración',['Valor de transacción','Mercancías idénticas','Mercancías similares','Precio unitario de venta','Valor reconstruido','Residual']],
    ['Ordena el cálculo del impuesto',['Precio pagado','Sumar incrementables','Obtener el valor en aduana','Aplicar la cuota de la fracción']]],
  caso:['La máquina con instalación','Una fábrica compra una máquina por 100,000 pesos. Aparte paga 10,000 de flete hasta Ciudad Juárez y 8,000 de instalación en la planta. La factura separa cada cosa.',[
    ['¿Cuánto es el valor en aduana?','110,000 pesos',['100,000 pesos','118,000 pesos','108,000 pesos'],'Precio más flete hasta la entrada (art. 65). La instalación separada no entra (art. 66).'],
    ['Si la instalación viniera en el precio, sin separar, ¿qué pasaría?','Quedaría dentro del valor',['Se restaría igual','No se podría importar','Pagaría doble'],'El artículo 66 pide que esté separada.'],
    ['El importador no paga. ¿Quién más puede responder?','El agente aduanal, como responsable solidario',['El vendedor','El instalador','El banco'],'Artículo 53.'],
    ['¿Sobre qué se aplica la cuota de la fracción?','Sobre la base gravable',['Sobre el flete','Sobre la instalación','Sobre el IVA'],'Artículo 80.']]] },

{ id:'l5', place:'Tijuana', por:'Ciudad de maquiladoras. Aquí ves mercancía que entra solo por un tiempo.', title:'Regímenes aduaneros', level:'Intermedio', goal:'Elegir el régimen correcto y saber cuánto puede durar.',
  guide:[
    ['Qué es un régimen','Es el destino que le das a la mercancía. Se declara en el pedimento (arts. 90 y 91).'],
    ['Los seis','Definitivos, temporales, depósito fiscal, tránsito, elaboración en recinto fiscalizado y recinto fiscalizado estratégico (art. 90).'],
    ['Definitivo o temporal','Definitivo: se queda sin límite y paga (arts. 95 y 96). Temporal: por un tiempo y, en general, sin pagar impuestos al comercio exterior (art. 104).'],
    ['Pasarse del plazo sale caro','Si la mercancía temporal no regresa a tiempo, se considera ilegalmente en el país (art. 106).']],
  terms:[
    ['Régimen aduanero','destino que se le da a la mercancía','Hay seis y se elige en el pedimento (arts. 90 y 91).','El [régimen aduanero] se declara en el pedimento.','customs regime'],
    ['Importación definitiva','entra para quedarse sin límite de tiempo','Paga impuestos y cumple regulaciones (arts. 95 y 96).','La ropa entró en [importación definitiva] para venderse.','definitive import'],
    ['Exportación definitiva','sale para quedarse fuera sin límite de tiempo','Si regresa igual dentro de 1 año, no paga impuesto de importación (arts. 102 y 103).','El tequila salió en [exportación definitiva] a España.','definitive export'],
    ['Importación temporal','entra por un tiempo y con un fin específico','Sí cumple regulaciones no arancelarias (art. 104).','El equipo del concierto entró en [importación temporal].','temporary import'],
    ['Exportación temporal','sale para regresar igual o transformada','Hasta 2 años si va a transformarse o repararse (arts. 113 y 117).','La turbina salió en [exportación temporal] para repararse.','temporary export'],
    ['Depósito fiscal','almacén donde guardas sin pagar todavía','Pagas al retirarla; puede estar hasta 24 meses (arts. 119 y 119-A).','Guardaron los vinos en [depósito fiscal] y los sacan por partes.','bonded warehousing'],
    ['Tránsito interno','mover la carga de una aduana a otra en México','Por ejemplo, de la frontera a una aduana interior (arts. 124 a 129).','La carga va en [tránsito interno] de Matamoros a Toluca.','internal transit'],
    ['Tránsito internacional','cruza México con destino a otro país','Va por rutas y plazos que fija el SAT (arts. 130 a 132).','El contenedor cruza en [tránsito internacional] hacia Guatemala.','international transit'],
    ['Recinto fiscalizado estratégico','zona autorizada para guardar, transformar o distribuir','Sin pagar contribuciones al entrar, salvo excepciones; hasta 2 años (arts. 135-A a 135-C).','La fábrica opera en un [recinto fiscalizado estratégico].','strategic bonded zone'],
    ['Desistimiento','echarse para atrás en el régimen elegido','Procede antes de activar la selección automatizada (art. 93).','Pidió el [desistimiento] antes de activar la selección.','withdrawal'],
    ['Retorno','regresar la mercancía al extranjero o a México','Es lo que termina un régimen temporal.','El [retorno] del equipo se hizo antes de seis meses.','return'],
    ['Regularización','poner en orden mercancía que está sin cumplir','Se importa en definitiva y se paga, si la autoridad no ha empezado a revisar (art. 101).','Con la [regularización] pagó lo que debía por la máquina.','regularization']],
  fix:[
    ['La mercancía en depósito fiscal puede permanecer hasta ___ meses.','24',['3','6','60'],'Artículo 119-A.'],
    ['Las materias primas de una maquiladora pueden estar hasta ___ meses.','18',['3','6','48'],'Artículo 108, fracción I.'],
    ['Los contenedores en importación temporal pueden estar hasta ___ años.','10',['1','2','30'],'Artículo 106, fracción VI. Para maquiladoras, el artículo 108 da 2 años.'],
    ['Exportar algo para repararlo es una exportación ___.','temporal',['definitiva','prohibida','virtual'],'Artículo 117: hasta 2 años.']],
  quiz:[
    ['Un grupo trae sus instrumentos para tres conciertos. ¿Qué régimen usa?','Importación temporal',['Importación definitiva','Depósito fiscal','Tránsito internacional'],'Eventos culturales: hasta 1 año, artículo 106, fracción III.'],
    ['Quieres guardar vino y pagar conforme lo vendes. ¿Qué te sirve?','Depósito fiscal',['Exportación temporal','Tránsito interno','Regularización'],'Pagas al retirar: artículos 119 y 120.'],
    ['Importaste algo y salió defectuoso. ¿Cuánto tiempo tienes para regresarlo sin pagar impuesto de exportación?','3 meses, o 6 si es maquinaria',['1 semana','5 años','No se puede'],'Artículo 97.'],
    ['Se te venció la temporal y nadie te ha revisado. ¿Qué puedes hacer?','Regularizar: importar en definitiva y pagar',['Esconderla','Esperar','Venderla'],'Artículo 101. Ya con revisión iniciada no procede.']],
  pasos:[
    ['Ordena los plazos de importación temporal, de menor a mayor',['Remolques','Muestras','Eventos culturales','Casas rodantes','Aeronaves de línea']],
    ['Ordena un depósito fiscal',['Se elige el régimen','La carga llega al almacén','Se guarda hasta 24 meses','Se pagan contribuciones','Se retira']]],
  caso:['El festival','Un festival en Monterrey trae de Texas bocinas y luces para un evento de tres días. Los organizadores dudan si pagar impuestos.',[
    ['¿Qué régimen conviene?','Importación temporal',['Importación definitiva','Tránsito internacional','Depósito fiscal'],'Van a regresar en el mismo estado: artículos 104 y 106.'],
    ['¿Cuánto tiempo puede estar el equipo?','Hasta 1 año',['Hasta 3 días','Hasta 10 años','Sin límite'],'Eventos culturales: artículo 106, fracción III.'],
    ['¿Pagan impuestos al comercio exterior?','No, como regla general',['Sí, el doble','Sí, siempre','Solo el flete'],'Artículo 104. Sí deben cumplir las regulaciones no arancelarias.'],
    ['Al terminar quieren vender las luces a un bar. ¿Pueden, así como están?','No, lo temporal no se puede vender',['Sí, sin problema','Sí, si es barato','Sí, con recibo'],'Artículo 105. Primero tendrían que cambiar a definitiva y pagar.']]] },

{ id:'l6', place:'Nuevo Laredo', por:'Por sus puentes cruza muchísima carga. La autoridad te detiene para revisar: sabes qué enseñar y cómo defenderte.', title:'Revisión, embargo y multas', level:'Avanzado', goal:'Defender una mercancía embargada sin que se te pase un plazo.',
  guide:[
    ['Qué puede hacer la autoridad','Revisar pedimentos, pedir documentos, hacer visitas, verificar mercancía en transporte, embargar y sancionar (art. 144).'],
    ['El PAMA','Es el procedimiento que empieza cuando te embargan. Se levanta un acta y tienes 10 días hábiles para pruebas y alegatos (art. 150).'],
    ['Cómo termina','La autoridad resuelve en 4 meses desde que el expediente está completo. Si no lo hace, queda sin efectos lo que le dio inicio (art. 153).'],
    ['Nuevo en 2027','Desde el 1 de enero de 2027, declarar menos que el valor de mercancías idénticas o similares puede causar embargo, según las reglas que publique la autoridad (art. 151, fr. VII).']],
  terms:[
    ['Facultades de comprobación','poderes para revisar si cumpliste','Incluyen auditorías, visitas y revisión de pedimentos (art. 144).','El SAT ejerció sus [facultades de comprobación] dos años después.','audit powers'],
    ['Legal estancia','que la mercancía extranjera esté bien en México','Se prueba con pedimento, comprobante fiscal u otro documento de la ley (art. 146).','Con el pedimento probó la [legal estancia] del equipo.','lawful presence of goods'],
    ['PAMA','procedimiento que inicia con el embargo','Procedimiento Administrativo en Materia Aduanera (arts. 150 a 153).','El [PAMA] empezó con el acta de embargo.','customs administrative procedure'],
    ['Embargo precautorio','retener la mercancía mientras se aclara','La ley dice en qué casos procede (art. 151).','Hubo [embargo precautorio] porque no traían pedimento.','precautionary seizure'],
    ['Acta de inicio','documento con el que arranca el PAMA','Dice los hechos, describe la carga y da 10 días hábiles para defenderse (art. 150).','En el [acta de inicio] anotaron 40 cajas sin declarar.','initial record'],
    ['Alegatos','argumentos con los que te defiendes','Se presentan con las pruebas en 10 días hábiles (art. 150).','Presentó [alegatos] y la factura original.','arguments'],
    ['Sustitución del embargo','cambiar la mercancía por una garantía','No procede en todos los casos (art. 154).','Pidió la [sustitución del embargo] para recuperar su carga.','release under guarantee'],
    ['Subvaluación','declarar menos de lo que vale','Puede causar embargo si está debajo del valor de idénticas o similares (art. 151, fr. VII).','La [subvaluación] se nota al comparar con productos similares.','undervaluation'],
    ['Infracción','incumplir la ley, con sanción administrativa','Omitir impuestos o no tener permisos, por ejemplo (art. 176).','No acreditar el permiso es una [infracción] del artículo 176.','violation'],
    ['Multa','cantidad que se paga por la infracción','Por omitir impuestos va del 130% al 150% de lo omitido (art. 178, fr. I).','La [multa] fue de 140 por ciento de lo omitido.','fine'],
    ['Visita domiciliaria','revisión en el domicilio de la empresa','Si hallan mercancía sin comprobar, hay 10 días para acreditarla (art. 155).','En la [visita domiciliaria] pidieron los pedimentos.','on-site audit'],
    ['Recurso de revocación','defensa ante la misma autoridad','Es optativo antes de ir al tribunal (art. 203).','Interpuso [recurso de revocación] contra la multa.','administrative appeal']],
  fix:[
    ['En el PAMA tienes ___ días hábiles para pruebas y alegatos.','10',['3','30','90'],'Artículo 150.'],
    ['La resolución debe salir en ___ meses desde que se integra el expediente.','4',['1','12','24'],'Artículo 153.'],
    ['Por omitir impuestos la multa va del 130% al ___ de lo omitido.','150%',['10%','50%','500%'],'Artículo 178, fracción I.'],
    ['Mercancía no declarada de más del ___ del valor declarado causa embargo.','10%',['1%','50%','90%'],'Artículo 151, fracción IV.']],
  quiz:[
    ['La autoridad no resolvió en 4 meses con el expediente completo. ¿Qué pasa?','Queda sin efectos lo que inició el procedimiento',['Pierdes la carga','Empieza otra vez','Pagas el doble'],'Artículo 153.'],
    ['Te paran en carretera con mercancía extranjera. ¿Qué muestras?','El pedimento o un comprobante que pruebe su legal estancia',['Tu licencia','Una foto','Nada'],'Artículo 146. En traslado, el comprobante lleva complemento carta porte.'],
    ['Quieres pelear una multa. ¿Es obligatorio el recurso de revocación?','No, puedes ir directo al tribunal',['Sí, siempre','Solo los lunes','No hay defensa'],'Artículo 203: es optativo.'],
    ['¿Qué multa tiene importar mercancía prohibida?','Del 250% al 300% de su valor comercial',['Del 5%','Una advertencia','Del 20%'],'Artículo 178, fracción III.']],
  pasos:[
    ['Ordena un PAMA',['Detectan la irregularidad','Embargan la mercancía','Levantan el acta de inicio','Presentas pruebas y alegatos','Se dicta la resolución']],
    ['Ordena tu defensa contra una multa',['Te notifican la resolución','Revisas el fundamento','Presentas el recurso de revocación','Acudes al tribunal']]],
  caso:['Las cajas de más','En el reconocimiento encuentran que un importador declaró 100,000 pesos de playeras, pero vienen además 25,000 pesos en gorras que no aparecen en el pedimento.',[
    ['¿Procede el embargo?','Sí, lo no declarado pasa del 10%',['No, es poco','No, son gorras','Solo si es de noche'],'Es el 25% de lo declarado: artículo 151, fracción IV.'],
    ['¿Con qué documento empieza el procedimiento?','Con el acta de inicio',['Con una llamada','Con la factura','Con el recurso'],'Artículo 150.'],
    ['Le notificaron hoy. ¿Cuánto tiene para defenderse?','10 días hábiles',['24 horas','4 meses','Un año'],'Artículo 150.'],
    ['¿Qué error le habría evitado un previo?','Notar que venían gorras sin declarar',['Pagar flete','Tener padrón','Firmar'],'Con el artículo 25 podía revisar la carga antes de declararla.']]] },

{ id:'l7', place:'Istmo de Tehuantepec', por:'Un tren de carga une aquí los dos océanos. Tus {p} llegaron y ahora entiendes qué hace tu agente aduanal. Quizá quieras ser uno.', title:'El agente aduanal', level:'Avanzado', goal:'Explicar cómo se obtiene, se conserva y se pierde una patente.',
  guide:[
    ['Quién la da','La Secretaría de Hacienda otorga la patente; el Consejo Aduanero decide sobre su otorgamiento, suspensión y cancelación (arts. 159 y 159 bis).'],
    ['Qué se pide','Ser mexicano por nacimiento, título, más de 5 años de experiencia aduanera, estar al corriente en impuestos y pasar los exámenes (art. 159).'],
    ['Ya no es para siempre','Dura 20 años y se puede prorrogar. Además hay que certificarse cada 3 años (art. 159).'],
    ['Responde por lo que declara','Por la veracidad de los datos, el régimen, la clasificación y las contribuciones (art. 54).']],
  terms:[
    ['Patente','autorización personal para ser agente aduanal','No se transfiere ni se hereda. Dura 20 años (art. 159).','La [patente] es personal e intransferible.','customs broker license'],
    ['Consejo Aduanero','órgano que decide sobre patentes y agencias','Lo forman Hacienda, el SAT, la ANAM y la Secretaría Anticorrupción (art. 159 bis).','El [Consejo Aduanero] aprobó la nueva patente.','Customs Council'],
    ['Certificación','evaluación periódica para seguir siendo agente','Cada 3 años (art. 159).','Le toca su [certificación] este año.','certification'],
    ['Aduana de adscripción','aduana donde trabaja el agente','Puede pedir hasta 3 adicionales (art. 161).','Su [aduana de adscripción] es Tapachula.','assigned customs office'],
    ['Mandatario','persona que actúa en nombre del agente','Puede designar hasta 5 (art. 163).','El [mandatario] firmó el pedimento por el agente.','authorized agent'],
    ['Agencia aduanal','empresa integrada por agentes','Necesita al menos un agente y autorización (arts. 167 y 167-E).','La [agencia aduanal] tiene tres agentes.','customs brokerage firm'],
    ['Suspensión','pausa temporal de la patente','Hasta 90 días como regla; solo puede terminar lo ya iniciado (art. 164).','Durante la [suspensión] no tomó operaciones nuevas.','suspension'],
    ['Cancelación','pérdida de la patente por una falta grave','Por ejemplo, declarar datos falsos o prestar la patente (art. 165).','Prestar la patente causa su [cancelación].','revocation'],
    ['Extinción','fin de la patente sin que sea castigo','Por dejar de ejercerla más de 6 meses, entre otras causas (art. 166).','No despachó en siete meses y hubo [extinción] de la patente.','expiration'],
    ['Encargo','instrucción del cliente para que despachen por él','No se puede pasar a otro sin permiso por escrito (art. 162).','El cliente le dio el [encargo] por medios electrónicos.','engagement'],
    ['Representación','facultad de actuar por el importador','El agente es representante legal en los actos del despacho (art. 41).','La [representación] se puede revocar por escrito.','representation'],
    ['Prórroga','extender la vigencia de la patente','Se pide en el último año, antes de los últimos 4 meses (art. 159).','Pidió la [prórroga] diez meses antes de vencer.','extension']],
  fix:[
    ['La patente dura ___ años y se puede prorrogar.','20',['3','5','99'],'Artículo 159.'],
    ['El agente debe certificarse cada ___ años.','3',['1','10','20'],'Artículo 159.'],
    ['Para la patente se piden más de ___ años de experiencia aduanera.','5',['1','15','25'],'Artículo 159.'],
    ['La suspensión puede durar hasta ___ días, como regla general.','90',['5','365','700'],'Artículo 164.']],
  quiz:[
    ['Un agente muere. ¿Su hijo hereda la patente?','No, es personal e intransferible',['Sí, automáticamente','Sí, si estudia','Sí, por 20 años'],'Artículo 159. El mandatario solo termina lo ya pagado (art. 166).'],
    ['¿Qué pasa si le presta su patente a un amigo?','Se la cancelan',['Nada','Lo felicitan','Se divide'],'Artículo 165.'],
    ['El agente puso mal la clasificación. ¿Responde?','Sí, también responde por ella',['No, solo el cliente','No, nadie','Solo el chofer'],'Artículo 54.'],
    ['¿Quién desempata una votación en el Consejo Aduanero?','La Secretaría, que lo preside',['El agente','El más antiguo','Se tira una moneda'],'Artículo 159 bis.']],
  pasos:[
    ['Ordena el camino a la patente',['Juntar la experiencia','Presentar los exámenes','Resuelve el Consejo','Se otorga la patente','Certificarse a los 3 años']],
    ['Ordena de menos a más grave para el agente',['Certificación pendiente','Suspensión','Cancelación']]],
  caso:['La meta de Sofía','Sofía es mexicana por nacimiento, licenciada en comercio internacional y lleva 4 años trabajando en una agencia aduanal. Quiere su patente.',[
    ['¿Ya cumple la experiencia?','No, necesita más de 5 años',['Sí','Sí, con carta','No se pide experiencia'],'Artículo 159.'],
    ['Su tío es subadministrador de la aduana donde quiere trabajar. ¿Afecta?','Sí, la ley lo impide hasta el cuarto grado',['No','Le ayuda','Solo si viven juntos'],'Artículo 159: un tío es pariente de tercer grado.'],
    ['Si la obtiene, ¿cada cuánto se certifica?','Cada 3 años',['Cada mes','Cada 20 años','Nunca'],'Artículo 159.'],
    ['La obtiene y se va siete meses de viaje sin despachar. ¿Riesgo?','Que se extinga su patente',['Ninguno','Que suba de nivel','Que la multen por turismo'],'Artículo 166: más de 6 meses sin ejercerla.']]] },

{ id:'l8', place:'Progreso', por:'Un puerto de altura en la península de Yucatán, con un muelle larguísimo. Aquí te llega una multa y aprendes a revisarla y a defenderte.', title:'Sanciones y cómo defenderte', level:'Avanzado', goal:'Revisar si una multa está bien hecha y elegir la defensa que toca, a tiempo.',
  guide:[
    ['Faltas y delitos','La Ley Aduanera separa las faltas por tipo: no pagar completo (art. 176), entregar mal datos o documentos (art. 184) y fallar en control y seguridad (art. 186). El contrabando va aparte: es un delito (Código Fiscal, art. 102).'],
    ['Cuánto te cobran','La multa debe decir por qué es de esa cantidad (Código Fiscal, art. 75). Puede bajar 20%, 50% o 66%, según el caso (art. 199). No baja si usaste documentos falsos o eres reincidente (art. 198).'],
    ['Las tres puertas','Recurso de revocación: 30 días hábiles, por buzón tributario. Es opcional: puedes ir directo al juicio (Ley Aduanera, art. 203). Juicio ante el Tribunal Federal de Justicia Administrativa, el TFJA: 30 días hábiles. Amparo: 15 días hábiles, por regla general.'],
    ['Arreglarse sin pleito','En una revisión puedes pedir un acuerdo conclusivo ante PRODECON, que es gratis. Si ya se te pasaron los plazos, queda la reconsideración (Código Fiscal, art. 36). Esto es para estudiar, no es asesoría legal.']],
  terms:[
    ['Omisión de contribuciones','no pagar todo lo que tocaba por la mercancía','Es falta aunque solo hayas dejado de pagar una parte (art. 176, fr. I).','La fracción equivocada causó una [omisión de contribuciones] de 8,000 pesos.','unpaid duties and taxes'],
    ['Datos inexactos','información declarada que no coincide con la realidad','La ley sanciona transmitir o presentar documentos así (art. 184, fr. III).','Mandaron [datos inexactos]: la factura decía 500 piezas y el pedimento 300.','inaccurate data'],
    ['Cumplimiento espontáneo','corregir la falta antes de que la autoridad la descubra','Si te adelantas, no te ponen multa (Código Fiscal, art. 73).','Corrigió y pagó sin que nadie lo buscara: fue [cumplimiento espontáneo].','voluntary compliance'],
    ['Contrabando','delito de meter o sacar mercancía sin pagar, sin permiso o estando prohibida','Lo ve un juez penal y puede llevar a prisión (Código Fiscal, arts. 102 y 104).','Escondió relojes en un doble fondo y lo acusaron del delito de [contrabando].','smuggling'],
    ['Fundamentación','decir qué ley y qué artículo se aplican','Toda multa debe traerla por escrito (Constitución, art. 16; Código Fiscal, art. 38).','La multa no citaba ningún artículo: le faltaba la [fundamentación].','legal basis'],
    ['Motivación','explicar qué hechos hacen que ese artículo te toque','Une lo que pasó con lo que dice la ley (Código Fiscal, art. 38, fr. IV).','La multa citaba el artículo, pero no contaba los hechos: le faltaba la [motivación].','statement of reasons'],
    ['Notificación','aviso formal con el que te dan a conocer una resolución','Surte efectos, o sea que ya cuenta, al día hábil siguiente (Código Fiscal, art. 135).','La [notificación] llegó el martes por buzón tributario.','official notice'],
    ['Agravio','razón por la que dices que la resolución está mal y te afecta','Es lo más importante del recurso. Si falta, te lo piden; si no lo pones, lo desechan (Código Fiscal, art. 122).','Su primer [agravio] fue que calcularon mal el impuesto.','ground of appeal'],
    ['Juicio contencioso administrativo','pleito contra la autoridad ante un tribunal especializado','La demanda va al TFJA (Ley Federal de Procedimiento Contencioso Administrativo, art. 13).','Demandó al SAT ante el TFJA en un [juicio contencioso administrativo].','administrative litigation'],
    ['Garantía del interés fiscal','respaldo de que vas a pagar si pierdes','Puede ser fianza, hipoteca o depósito, entre otras (Código Fiscal, art. 141).','Dio una fianza como [garantía del interés fiscal] y el cobro se detuvo.','tax guarantee'],
    ['Juicio de amparo','defensa ante la justicia federal cuando una autoridad viola tus derechos','Contra una sentencia del TFJA lo resuelve un tribunal colegiado (Ley de Amparo, arts. 34 y 170).','Contra la sentencia del TFJA presentó un [juicio de amparo].','amparo proceeding'],
    ['Acuerdo conclusivo','arreglo con la autoridad durante una revisión, ante PRODECON','La primera vez que firmas uno te quitan toda la multa (Código Fiscal, arts. 69-C y 69-G).','En plena auditoría pidió un [acuerdo conclusivo] ante PRODECON.','conclusive agreement']],
  fix:[
    ['El recurso de revocación se presenta en ___ días hábiles.','30',['10','15','45'],'Código Fiscal, artículo 121. Los 10 días son para defenderte en el PAMA.'],
    ['Para demandar una multa ante el TFJA tienes ___ días hábiles.','30',['10','20','60'],'Ley Federal de Procedimiento Contencioso Administrativo, artículos 13 y 58-2. Es igual en la vía ordinaria y en la sumaria.'],
    ['Por regla general, el amparo se presenta en ___ días hábiles.','15',['30','45','60'],'Ley de Amparo, artículo 17.'],
    ['Si pagas la multa en los 30 días hábiles siguientes al aviso, baja ___.','20%',['5%','66%','90%'],'Artículo 199, fracción II.']],
  quiz:[
    ['Ves que pagaste de menos en un pedimento. Nadie te ha buscado. ¿Qué te conviene?','Corregir y pagar antes de que te revisen',['Esperar a ver si la autoridad lo nota','Corregir cuando te avisen de la visita','Cerrar la empresa y abrir otra nueva'],'Es cumplimiento espontáneo: pagas lo que faltó, pero sin multa (Código Fiscal, art. 73).'],
    ['Te llega una multa que solo dice "por irregularidades". ¿Qué le falta?','Citar el artículo y explicar los hechos',['Traer la firma de tu agente aduanal','Estar impresa en papel con holograma','Decir cuánto ganó tu empresa en el año'],'Son la fundamentación y la motivación (Código Fiscal, art. 38, fr. IV).'],
    ['Alguien escondió mercancía prohibida en un doble fondo. Si paga la multa, ¿ya terminó todo?','No, también puede haber un proceso penal',['Sí, la multa es el único castigo','Sí, si la paga en los primeros 30 días','No, pero solo pierde su padrón'],'Puede ser contrabando (Código Fiscal, art. 102). La multa va aparte de las penas de un juez (art. 70).'],
    ['Peleas ante el TFJA una sola multa, de monto bajo. ¿Qué vía toca?','La sumaria, hecha para montos menores',['La ordinaria, porque es la única que hay','La penal, porque una multa es un castigo','La conclusiva, porque la lleva PRODECON'],'Hasta 30 veces la UMA anual (Ley Federal de Procedimiento Contencioso Administrativo, art. 58-2). La UMA es una medida oficial que se actualiza cada año.']],
  pasos:[
    ['Ordena cómo corre tu plazo para impugnar',['Te entregan la notificación','Surte efectos al día hábil siguiente','Empieza a contar el día 1','Vence el día 30']],
    ['Ordena un acuerdo conclusivo',['La autoridad anota lo que encontró','Lo pides ante PRODECON','La autoridad contesta si acepta','Firman los tres']]],
  caso:['La multa que llegó en martes','Un importador trajo telas por Progreso con una fracción equivocada y pagó menos impuesto. Hoy, martes, le notifican en persona una resolución con multa. Ya no hay revisión abierta. Él cree que calcularon de más.',[
    ['Si no hay días inhábiles en la semana, ¿cuál es el día 1 de su plazo?','El jueves de esta semana',['Hoy mismo, el martes','El miércoles de esta semana','El lunes de la otra semana'],'Surte efectos el miércoles y se cuenta desde el día siguiente (Código Fiscal, arts. 121 y 135).'],
    ['Presenta recurso de revocación. ¿Qué no le puede faltar?','Sus agravios: qué está mal y cómo le afecta',['Una disculpa y la promesa de no repetirlo','Los nombres de otros importadores multados','El recibo que prueba que ya pagó la multa'],'También señala la resolución que impugna y sus pruebas (Código Fiscal, art. 122).'],
    ['¿Cómo detiene el cobro mientras se resuelve?','Con una garantía, como una fianza',['Con una carta donde no acepta la multa','Con una copia de su último pedimento','Con un cambio de domicilio fiscal'],'Código Fiscal, arts. 141 y 144. Si el recurso se presenta en 2027, hay hasta 6 meses para darla (Ley de Ingresos 2027, transitorio vigésimo sexto).'],
    ['El recurso sale en contra. ¿Qué puede hacer ahora?','Demandar ante el TFJA en 30 días hábiles',['Repetir el mismo recurso de revocación','Pedir un acuerdo conclusivo por esa multa','Pedir otro reconocimiento en la aduana'],'El acuerdo conclusivo ya no cabe: es para cuando la revisión sigue abierta o acaba de cerrar (Código Fiscal, art. 69-C).']]] }
];
// Artículos clave para practicar de memoria: [artículo, de qué trata]
window.ARTS = [
  ['1','A quién obliga la ley y qué se aplica de forma supletoria'],['2','Definiciones, como pedimento y mercancías'],['6','Sistema electrónico y firma electrónica avanzada'],['9','Declarar más de 10,000 dólares en efectivo'],['10','Lugar autorizado, día y hora hábil'],
  ['14','Recintos fiscales y fiscalizados'],['15','Días de almacenaje gratuito'],['20','Obligaciones de los transportistas'],['29','Plazos de abandono'],['32','Notificación antes del abandono'],
  ['35','Qué es el despacho aduanero'],['36-A','Anexos del pedimento'],['40','Quién puede promover el despacho'],['43','Selección automatizada y reconocimiento'],['47','Consulta de clasificación arancelaria'],['53','Responsables solidarios'],['54','Responsabilidad del agente aduanal'],['56','Fecha que decide la tasa aplicable'],['59','Obligaciones de quien importa'],
  ['61','Exenciones de impuestos'],['64','Base gravable: valor en aduana'],['65','Incrementables'],['66','Conceptos no incrementables'],['71','Otros métodos de valoración, en orden'],['83','Cuándo se pagan las contribuciones'],['89','Rectificación del pedimento'],
  ['90','Lista de regímenes aduaneros'],['96','Importación definitiva'],['102','Exportación definitiva'],['106','Plazos de importación temporal'],['108','Importación temporal para maquiladoras'],['119','Depósito fiscal'],['130','Tránsito internacional'],['135-B','Recinto fiscalizado estratégico'],
  ['144','Facultades de la autoridad'],['146','Cómo se prueba la legal estancia'],['150','Acta de inicio del PAMA'],['151','Causas de embargo precautorio'],['153','Pruebas y resolución del PAMA'],['154','Sustitución del embargo por garantía'],
  ['159','Requisitos y vigencia de la patente'],['159 bis','Consejo Aduanero'],['164','Suspensión de la patente'],['165','Cancelación de la patente'],['176','Infracciones de importación y exportación'],['178','Multas de importación y exportación'],['184','Infracciones por datos y documentos'],['186','Infracciones de control y seguridad'],['198','Agravantes de una infracción'],['199','Cuándo se reduce una multa'],['203','Recurso de revocación']
];
window.FUENTES_LEY = { fecha:'31 de diciembre de 2026', nota:'Basado en la Ley Aduanera con su última reforma (DOF 23 de octubre de 2026, en vigor el 1 de enero de 2027). Los artículos van resumidos: es material de estudio, no asesoría legal. Para un caso real, revisa el texto completo.', links:[
  ['Ley Aduanera, texto vigente (Cámara de Diputados)','https://www.diputados.gob.mx/LeyesBiblio/pdf/LAdua.pdf'],
  ['Código Fiscal de la Federación, texto vigente','https://www.diputados.gob.mx/LeyesBiblio/pdf/CFF.pdf'],
  ['Ley Federal de Procedimiento Contencioso Administrativo','https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPCA.pdf'],
  ['Ley de Amparo','https://www.diputados.gob.mx/LeyesBiblio/pdf/LAmp.pdf'],
  ['Ley Orgánica de PRODECON','https://www.diputados.gob.mx/LeyesBiblio/pdf/LOPDC.pdf'],
  ['Ley de Ingresos 2027: plazo para garantizar','https://www.diputados.gob.mx/LeyesBiblio/pdf/LIF_2027.pdf'],
  ['Qué cambia en 2027: valor y embargo','https://www.mijares.mx/noticias/comercio-exterior---reforma-a-la-ley-aduanera-valoracion-embargo-precautorio-y-sanciones'],
  ['Cambios de la reforma de 2026','https://www.ey.com/es_mx/technical/tax/boletines-fiscales/reformas-ley-aduanera-para-2026']] };
