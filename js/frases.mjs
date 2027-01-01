/* Textos de los avisos. Los usan .github/avisos.mjs, .github/timbres.mjs y el panel de prueba de la app.
   {q} es la carga de la persona, {n} su racha ("5 días"). El primer texto es el título y el segundo dice qué hacer.
   Cada día toca uno distinto; se repiten hasta que se acaba la lista. Agregar más: solo suma renglones. */
export const NOMBRES = { termo: 'Vapi', balon: 'Rolo', guitarra: 'Lira', paraguas: 'Pluvi',
  mochila: 'Chila', tenis: 'Trote', audifonos: 'Eco', oso: 'Pelu', lampara: 'Lumi', bicicleta: 'Rila', taza: 'Greta', licuadora: 'Zumi' };

const RACHA = [
  ['Semáforo rojo para tu racha 🚦', 'Tus {n} están en revisión. Una lección y te dan luz verde.'],
  ['{q} pregunta si ya mero', 'Le dije que sí. No me dejes mal: tu racha de {n} se acaba hoy.'],
  ['Zum, zum. Es Nico 🐝', 'Vengo por tu lección de hoy. Tu racha de {n} no se cuida sola.'],
  ['Se busca: estudiante de aduanas', 'Fue visto por última vez con una racha de {n}. Repórtate con una lección.'],
  ['Tu racha está en abandono', 'Todavía la puedes rescatar hoy. Son {n} y cinco minutos.'],
  ['Falta un documento 📄', 'Traes {n} de racha, pero no veo la lección de hoy.'],
  ['El barco ya pitó 🚢', '{q} está arriba y tú no. Sube con una lección antes de medianoche.'],
  ['Declaro que hoy no has practicado', 'Lo digo bajo protesta de decir verdad. Salva tu racha de {n}.'],
  ['Cinco minutos. Los conté 🐝', 'Es lo que cuesta salvar tu racha de {n}. Sin arancel.'],
  ['{q} ya se está poniendo intenso', 'Dice que sin lección no hay viaje. Tu racha de {n} opina igual.'],
  ['Tu racha pidió hablar contigo', 'Dice que después de {n} juntos merece una lección.'],
  ['Oferta: una lección por una racha', 'Tú pones cinco minutos y yo te guardo tus {n}. Buen trato.'],
  ['Hoy la mordida es de conocimiento', 'Una mordidita de cinco minutos y tu racha de {n} sigue.'],
  ['Nico llamando. Contesta 📞', 'Es sobre tu racha de {n}. No, no te vendo una tarjeta.'],
  ['Tengo alas, pero no hago milagros', 'Tu racha de {n} se acaba hoy. Ahí sí me tienes que ayudar.'],
  ['Clasifica esto: racha en peligro', 'Capítulo: hoy. Fracción: una lección. Son {n} en juego.'],
  ['El inspector preguntó por ti 🔍', 'Le dije que ibas llegando. Tu racha de {n} necesita una lección.'],
  ['¿Y si la hacemos en pijama?', 'Nadie te ve. Una lección corta y tu racha de {n} duerme tranquila.'],
  ['Me puse el casco por ti 👷', 'Ya nada más faltas tú. Tu racha de {n} termina hoy.'],
  ['Última llamada para {q} 📢', 'Sale hoy a medianoche. Tu boleto es una lección.'],
  ['Tus {n} mandan saludos', 'Y preguntan si mañana van a ser más o van a ser cero.'],
  ['No es drama, es logística', 'Tu racha de {n} sale hoy o se queda en el puerto.'],
  ['Abre la app. Es una orden', 'Bueno, un favor. Tu racha de {n} se acaba hoy.'],
  ['Una lección cabe en la fila de las tortillas 🌮', 'Aprovecha y salva tu racha de {n}.'],
  ['{q} hizo su maleta', 'Está en la puerta, muy digno. Una lección y lo convencemos de quedarse.'],
  ['Hoy toca. Lo dice la tarifa', 'Bueno, lo digo yo. Pero tu racha de {n} sí termina hoy.'],
  ['Paquete urgente para ti 📦', 'Contiene una lección. Ábrelo hoy o tu racha de {n} regresa al remitente.'],
  ['Mi lupa no encuentra tu lección 🔎', 'Ya busqué hasta abajo del contenedor. Tu racha de {n} te espera.'],
  ['Tu yo del examen te da las gracias', 'Por adelantado. Una lección hoy y tu racha de {n} sigue.'],
  ['Polinizando cerebros desde las 6 🐝', 'Nada más me falta el tuyo. Salva tu racha de {n}.'],
  ['Pasó algo en tu ruta', 'Hay un evento nuevo en el planeta. Se resuelve en un minuto y cuida tu racha de {n}.'],
  ['{q} vio algo raro en el camino', 'Abre Nico y resuélvelo. Con eso cuidas tus {n}.']
];
// Cuatro por producto, para que siempre haya la misma cantidad
const PROPIAS = {
  termo: [['{q} sigue caliente ♨️', 'Pero no va a durar toda la noche. Tu racha de {n} tampoco.'], ['{q} perdió el vacío', 'Se siente vacío sin tu lección. Tu racha de {n} se acaba hoy.'], ['Café, {q} y una lección ☕', 'El plan perfecto para salvar tus {n}.'], ['Aquí hay algo que se enfría', 'No es el café de {q}. Es tu racha de {n}.']],
  balon: [['Último minuto y {q} está en el área ⚽', 'Mete la lección y salva tu racha de {n}.'], ['{q} ya calentó en la banda', 'Falta que entres tú. Tu racha de {n} se juega hoy.'], ['Tarjeta amarilla 🟨', 'Hoy no has practicado. No dejes que tu racha de {n} salga expulsada.'], ['{q} anda botado', 'Dale un toque de cinco minutos y tu racha de {n} sigue rodando.']],
  guitarra: [['{q} se está desafinando 🎸', 'Una lección y vuelve a sonar bien. Tu racha de {n} también.'], ['{q} compuso una triste', 'Se llama "No hiciste tu lección". Cámbiale el final a tu racha de {n}.'], ['Se nos va a romper una cuerda', 'La de tu racha de {n}. Apriétala con una lección.'], ['Una más y nos vamos 🎶', 'Una lección, digo. Tus {n} piden otra, otra, otra.']],
  paraguas: [['Pronóstico: racha nublada ☔', '{q} te cubre, pero necesita una lección. Van {n}.'], ['{q} ya se abrió contigo', 'Te toca: una lección y tu racha de {n} no se moja.'], ['Está chispeando sobre tu racha', 'Abre a {q}, haz una lección y salva tus {n}.'], ['A {q} se lo lleva el viento', 'Agárralo con una lección. Tu racha de {n} va con él.']],
  mochila: [['{q} pesa más que ayer 🎒', 'Trae cargando tu lección pendiente. Sácala y salva tu racha de {n}.'], ['{q} tiene un cierre atorado', 'Se destraba con una lección. Adentro van tus {n} de racha.'], ['Revisé a {q} hasta el fondo', 'Encontré migajas, un recibo y cero lecciones de hoy. Tu racha de {n} espera.'], ['{q} ya se colgó sola', 'Está lista para irse. Falta tu lección y que no se caigan tus {n}.']],
  tenis: [['{q} ya se amarró las agujetas 👟', 'Una vuelta de cinco minutos y tu racha de {n} llega a la meta.'], ['{q} está trotando en su lugar', 'Lleva rato. Haz tu lección antes de que se canse tu racha de {n}.'], ['A {q} le salió una piedrita', 'Es tu lección pendiente. Quítasela y sigue tu racha de {n}.'], ['Carrera contra la medianoche 🏁', '{q} va adelante por poquito. Alcánzalo con una lección: llevas {n}.']],
  audifonos: [['{q} repite lo mismo: lección, lección 🎧', 'No se va a cansar. Hazle caso y salva tus {n}.'], ['Silencio sospechoso', '{q} no ha oído tu lección de hoy. Tu racha de {n} se apaga a medianoche.'], ['{q} se hizo nudo otra vez', 'Dice que se desenreda con una lección. Tu racha de {n} también.'], ['Súbele a tu racha', 'Va en {n}. {q} pone la música y tú la lección.']],
  oso: [['{q} no puede dormir 🧸', 'Le prometiste una lección. Cúmplele y tu racha de {n} descansa.'], ['{q} pide un abrazo o una lección', 'La lección salva tus {n}. El abrazo también cuenta, pero no suma.'], ['Se le salió el relleno a tu racha', 'Cósela con una lección. {q} presta el hilo. Van {n}.'], ['{q} te está viendo fijo', 'No parpadea. Tampoco tu racha de {n}, que se acaba hoy.']],
  lampara: [['{q} se quedó prendida esperándote 💡', 'Gasta poco, pero sufre mucho. Una lección y salvas tus {n}.'], ['Se está fundiendo tu racha', 'Lleva {n}. Una lección y {q} vuelve a brillar.'], ['{q} tuvo una idea', 'Que hagas tu lección hoy. Así de simple se salvan tus {n}.'], ['Apagón a la medianoche', 'Se va la luz de tu racha de {n}. {q} dice que con una lección se arregla.']],
  bicicleta: [['A {q} se le bajó el aire 🚲', 'Échale una lección y tu racha de {n} vuelve a rodar.'], ['{q} no se cae si no te detienes', 'Tu racha de {n} tampoco. Dale una pedaleada de cinco minutos.'], ['Se le zafó la cadena a tu racha', 'Iba muy bien con {n}. La pones en su lugar con una lección.'], ['{q} toca el timbre: rin, rin', 'Hazte a un lado o haz tu lección. Van {n} de racha.']],
  taza: [['{q} está al borde de la mesa ☕', 'Junto con tu racha de {n}. Una lección y las dos se salvan.'], ['Frágil: racha de {n}', 'Lo dice la caja de {q}. Manéjala con una lección hoy.'], ['{q} leyó el café', 'Ve una lección en tu futuro. Muy cercano, porque tus {n} vencen hoy.'], ['Ya se te enfrió el pretexto', '{q} sirve otro café y tú haces la lección. Salvas {n}.']],
  licuadora: [['{q} ya molió tus pretextos 🥤', 'Quedaron muy finos. Ahora una lección para tu racha de {n}.'], ['{q} hace ruido hasta que practiques', 'Los vecinos y tu racha de {n} te lo van a agradecer.'], ['Receta de {q}', 'Una lección, cinco minutos y una pizca de ganas. Rinde para {n} y uno más.'], ['Sin tapa no se prende', 'Y sin lección no hay racha. {q} sabe de accidentes. Van {n}.']]
};
const COMODIN = [
  ['Tienes un comodín. No lo gastes hoy 🃏', 'Una lección y lo guardas para un día de verdad pesado. Llevas {n}.'],
  ['Tu comodín me vio feo', 'Dice que él es para emergencias. Haz una lección y sigue tu racha de {n}.'],
  ['{q} y tu comodín están apostando', 'Uno dice que hoy practicas. Haz que gane {q}. Llevas {n}.'],
  ['Hay plan B, pero el A dura cinco minutos', 'Haz la lección y guarda el comodín. Tu racha va en {n}.'],
  ['Comodín en la banca', 'Todavía no hace falta que entre. Una lección y tus {n} siguen.'],
  ['¿Usar el comodín en un día normal?', 'Qué lujo. Mejor una lección corta: llevas {n}.'],
  ['El comodín pidió el día libre 🏖️', 'Cúbrelo con una lección y tu racha de {n} ni se entera.'],
  ['Guárdalo para cuando haya fiesta 🎉', 'El comodín, digo. Hoy con una lección basta. Van {n}.']
];
const TRES = [
  ['{q} ya hizo amigos en el puerto', 'Pero te sigue esperando. Una lección y retoman el viaje.'],
  ['Tres días. {q} los contó', 'Con una lección corta lo pones contento.'],
  ['¿Te secuestró un contenedor? 📦', 'Parpadea dos veces o haz una lección.'],
  ['Tu asiento en el barco sigue libre', '{q} puso su suéter para apartarlo.'],
  ['Nadie se ha comido tu avance', 'Lo revisé tres veces. Sigue donde lo dejaste.']
];
const SIETE = [
  ['Prometo no insistir', 'Es mi último aviso. Cuando quieras volver, {q} y yo estamos aquí. 🐝'],
  ['Me retiro volando, con estilo', 'Tu avance queda guardado. Con una lección regresas al viaje.'],
  ['{q} te dejó la luz prendida', 'Sin prisa. Cuando vuelvas, seguimos donde te quedaste.'],
  ['Te dejo en paz, pero te guardo miel 🍯', 'Tu avance no se va a ningún lado.']
];
// Días especiales: la racha que se cumple si hoy practica
const ESPECIAL = {
  3: ['Hoy cumples 3 días seguidos', 'Ya casi es costumbre. Falta tu lección de hoy.'],
  7: ['A una lección de la semana completa 🎉', 'Hoy llegas a 7 días. {q} ya infló los globos.'],
  15: ['Quincena de racha, sin descuentos 💸', 'Una lección y hoy cobras tus 15 días.'],
  30: ['Hoy cumples un mes de racha 🏆', 'Falta una lección para llegar a 30. No me hagas guardar el pastel.'],
  50: ['Hoy llegas a 50. Estoy temblando 🐝', 'De emoción. Una lección y es tuyo el medio centenar.'],
  100: ['Hoy son 100. No es simulacro 🚨', 'Haz tu lección, que {q} ya dio su discurso.'],
  365: ['Un año. UN AÑO 🏆', 'Una lección y hoy cumples 365 días. No tengo palabras, y eso que soy yo.']
};

// Examen con fecha (S.plan). El aviso puede llegar antes o después del examen, por eso HOY sirve para los dos casos
const MANANA = [
  ['Mañana es tu examen 📚', 'Hoy toca simulacro. Son unos minutos y te dice qué repasar.'],
  ['Tu examen zarpa mañana 🚢', '{q} ya subió. Falta tu repaso de hoy.'],
  ['Operativo examen: falta un día 🚨', 'Abre tu plan, haz lo de hoy y duerme. En ese orden.'],
  ['Mañana te revisan a ti 🔍', 'Semáforo rojo seguro: es tu examen. Hoy repasa y llega con todo en regla.'],
  ['Yo no puedo ir por ti mañana 🐝', 'No me dejan entrar con alas. Hoy te ayudo con lo que más te cuesta.'],
  ['Último día antes del examen 🌙', 'Un repaso corto y a la cama. {q} ya trae pijama.'],
  ['Mañana es examen. Respira', 'Ya te dejé lo importante en tu plan. Son unos minutos.'],
  ['{q} ya sacó punta a los lápices ✏️', 'Mañana es tu examen y hoy falta tu repaso. Te esperamos.']
];
const HOY = [
  ['Hoy es tu examen 🐝', 'Si todavía no entras, repasa cinco minutos. Si ya saliste, respira: ya pasó.'],
  ['Día de examen 🚢', 'Si te falta entrar, échale un ojo a tus apuntes. Si ya terminaste, te ganaste un descanso.'],
  ['{q} cruzó los dedos por ti 🤞', 'Y eso que no tiene. Si tu examen es más tarde, todavía cabe un repaso corto.'],
  ['Hoy te toca a ti pasar por la aduana', 'Es tu examen. ¿Aún no entras? Abre tu plan y dale una última leída.'],
  ['Examen hoy. Yo traigo los nervios', 'Tú trae lo que estudiaste. Si tienes un rato antes, repasa lo que más te cuesta.'],
  ['Nada que declarar, mucho que contestar 📄', 'Hoy es tu examen. Si falta, repasa un poco. Si ya fue, bien hecho por llegar.']
];

const dia = (s) => Math.round(Date.parse(s + 'T12:00Z') / 864e5);
const suma = (t) => [...String(t)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
// Avanza por la lista sin repetir. El salto 7 no comparte divisores con ningún tamaño, así pasa por todos.
const elige = (L, d, quien) => L[(d * (L.length % 7 ? 7 : 5) + suma(quien)) % L.length];

// Qué decirle hoy, o null si no hace falta molestar. id solo sirve para que no todos reciban lo mismo.
export const mensaje = (S, hoy, id = '') => {
  const ex = S?.plan && !S.plan.x && (S.last || '') < hoy ? dia(S.plan.e || '') - dia(hoy) : NaN; // mañana o hoy hay examen: importa más que la racha
  if (ex !== 0 && ex !== 1 && (!S?.last || S.last >= hoy)) return null;
  const d = dia(hoy), faltas = d - dia(S.last) - 1, quedan = (S.shields || 0) - faltas, n = S.streak || 0, q = String(S.mote || NOMBRES[S.prod] || 'Nico').slice(0, 12);
  let m = null;
  if (ex === 0 || ex === 1) m = elige(ex ? MANANA : HOY, d, id);
  else if (n > 0 && quedan >= 0) m = (!faltas && ESPECIAL[n + 1]) || elige(quedan > 0 ? COMODIN : [...RACHA, ...(PROPIAS[S.prod] || [])], d, id);
  else if (faltas === 2) m = elige(TRES, d, id);
  else if (faltas === 6) m = elige(SIETE, d, id);
  if (!m) return null;
  const [titulo, cuerpo] = m.map(t => t.replaceAll('{q}', q).replaceAll('{n}', `${n} ${n === 1 ? 'día' : 'días'}`));
  return { titulo, cuerpo };
};

/* Avisos de amigos. {a} es el apodo. Nunca dicen lo que trae el mensaje: eso se ve en la app. Los usa .github/timbres.mjs */
export const TIMBRES = {
  msj: [
    ['{a} te escribió 💬', 'Su mensaje ya pasó la aduana. Te espera en el chat.'],
    ['Llegó carta de {a} ✉️', 'Sin arancel y con entrega directa en tu chat.'],
    ['Paquete de {a} 📦', 'Contiene: un mensaje. Valor: incalculable.'],
    ['Mensaje de {a}', 'No lo leí. Pero el sobre se ve interesante.'],
    ['Zum, zum: te escribió {a} 🐝', 'Volé con su mensaje lo más rápido que pude.'],
    ['Semáforo verde para {a} 🚦', 'Su mensaje pasó sin revisión y ya está en tu chat.'],
    ['{a} te mandó un mensaje', 'Origen: su teléfono. Destino: el tuyo.'],
    ['Correo del puerto 🚢', '{a} te escribió. Lo dejé en tu chat.'],
    ['Toc, toc. Es {a}', 'Dejó un mensaje en tu chat.'],
    ['Tienes un mensaje de {a}', 'Lo cuidé todo el camino. Ni se dobló.']
  ],
  reto: [
    ['{a} te retó 🏁', 'Diez preguntas, las mismas para los dos.'],
    ['Reto de {a} ⚔️', 'Ya contestó sus diez preguntas. Ahora van las tuyas.'],
    ['{a} dice que te gana', 'Bueno, no lo dijo. Pero te mandó un reto.'],
    ['Carga de {a}: un reto 📦', 'Diez preguntas bien empacadas. Ábrelas en el chat.'],
    ['{a} quiere ver qué tanto sabes 🔍', 'Te mandó un reto de diez preguntas.'],
    ['Se armó: {a} te retó 🐝', 'Yo no tomo partido. Nada más llevo la cuenta.'],
    ['Duelo en el puerto 🚢', '{a} te mandó un reto. Cabe en lo que se enfría un café.'],
    ['{a} ya jugó. Sigues tú', 'Su resultado sale cuando termines el reto.'],
    ['Te llegó un reto de {a} 📄', 'Viene con diez preguntas y cero trámites.'],
    ['{a} te puso un reto', 'Si empatan, gana quien tardó menos.']
  ],
  resp: [
    ['{a} ya contestó tu reto 🏁', 'Entra al chat para ver quién ganó.'],
    ['Hay resultado con {a} 📄', 'Ya están los dos puntajes del reto. Yo ya los vi.'],
    ['{a} terminó el reto', '¿Ganaste? Me pidieron guardar el suspenso.'],
    ['El reto con {a} ya tiene final 🏆', 'Abre el chat y mira el marcador.'],
    ['{a} aceptó tu reto 🐝', 'Y ya lo terminó. El resultado está en el chat.'],
    ['Acta del reto con {a} 🔍', 'Dos puntajes, un ganador. Revísala en el chat.'],
    ['Redoble de tambores 🥁', '{a} ya contestó tu reto.'],
    ['{a} entregó sus respuestas', 'Ya puedes comparar resultados del reto.'],
    ['Llegó el marcador 📦', 'Lo manda {a}, que ya jugó tu reto.'],
    ['Reto cerrado con {a}', 'El resultado te espera en el chat.']
  ],
  sol: [
    ['{a} te quiere agregar 🐝', 'Mira su solicitud y decide tú.'],
    ['Solicitud de {a} 📄', 'Quiere estar en tu lista de amigos de Nico.'],
    ['{a} pide permiso de entrada 🚦', 'A tu lista de amigos. Tú eres la aduana.'],
    ['¿Conoces a {a}?', 'Te mandó una solicitud de amistad.'],
    ['{a} quiere subir a tu barco 🚢', 'Como parte de tus amigos. Tú decides.'],
    ['Trámite nuevo: amistad', 'Lo solicita {a}. Se resuelve con un toque.'],
    ['{a} te encontró 🔍', 'Y te mandó una solicitud de amistad.'],
    ['Alguien toca la puerta', 'Es {a}, con una solicitud de amistad.']
  ]
};
const VARIOS = [
  ['Tienes {n} novedades de tus amigos 🐝', 'Te las dejé ordenadas en Amigos.'],
  ['Llegó un contenedor de mensajes 📦', 'Son {n} novedades de tus amigos.'],
  ['Tus amigos andan con todo', '{n} novedades te esperan en Amigos.'],
  ['Hora pico en el puerto 🚢', 'Hay {n} novedades de tus amigos.'],
  ['{n} novedades en una sola entrega', 'Son de tus amigos. Las junté para no hacer ruido.']
];
// El apodo lo escribe cada quien: solo letras, números y signos sencillos, sin enlaces ni renglones escondidos
export const apodoLimpio = (t) => String(t ?? '').normalize('NFKC').replace(/\s+/g, ' ').replace(/[^\p{L}\p{N} .'_-]/gu, '').replace(/\.(?=\S)/g, '').replace(/ +/g, ' ').trim().slice(0, 20).trim() || 'Alguien';
// turno: número de diez minutos. Dos avisos seguidos nunca llevan el mismo texto
const llena = (m, a, n) => ({ titulo: m[0].replaceAll('{a}', () => a).replaceAll('{n}', n), cuerpo: m[1].replaceAll('{a}', () => a).replaceAll('{n}', n) });
export const deTimbre = (k, apodo, turno, de = '') => llena(elige(TIMBRES[k] || TIMBRES.msj, turno, de), apodoLimpio(apodo), '');
export const variosTimbres = (n, turno, para = '') => llena(elige(VARIOS, turno, para), '', String(n));
