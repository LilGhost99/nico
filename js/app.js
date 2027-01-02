/* Nico: motor de lecciones, racha, repaso y casos. Sin dependencias. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t) => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const take = (a, n) => mix(a).slice(0, n);
const { ic, bot, flag } = D;
document.body.insertAdjacentHTML('afterbegin', D.defs);


/* ---------- datos ---------- */
const METAS_US = ['Presentarte y contestar a un comprador en inglés.', 'Hablar de precio, pago y descuentos.', 'Elegir el Incoterm y explicarlo.', 'Nombrar y revisar los documentos de un embarque.', 'Avisar de un retraso y hablar de demoras.', 'Entender qué pasa al cruzar el puente.', 'Saber quién declara y qué pide la aduana de Estados Unidos.', 'Describir un producto para clasificarlo allá.', 'Explicar si tu producto califica para el T-MEC.', 'Calcular cuánto cuesta poner el producto en Estados Unidos.', 'Saber qué agencia revisa tu producto.', 'Resolver reclamos y contestar cartas de la aduana.'];
const POR_US = ['Desde aquí le escribes tu primer correo a un cliente de Estados Unidos.', 'Uno de los puertos con más carga de Estados Unidos. Tu comprador está aquí y negocias el precio.', 'Por aquí los barcos pasan de un océano al otro. Acuerdas quién paga el flete y quién corre el riesgo.', 'Aquí están las oficinas de CBP, la aduana de Estados Unidos. Juntas los documentos que van a viajar con tu carga.', 'Uno de los puertos con más contenedores de Estados Unidos. Cuando se llena hay demoras, y aprendes a avisar.', 'La última ciudad mexicana antes del puente: toca cruzar.', 'Puerta de entrada de mucha mercancía de América Latina. Ahora mandan las reglas de allá.', 'Aquí trabajan los especialistas de CBP que responden qué código le toca a un producto.', 'Un puente la une con Canadá y por él cruzan muchas autopartes. Compruebas el origen para que tu cliente no pague arancel.', 'Cruce de trenes de carga de todo el país. Haces cuentas: cuánto cuesta de verdad.', 'Por el Misisipi sale mucho grano al mundo. Revisas etiquetas y permisos antes de entregar.', 'Uno de los aeropuertos de carga más activos del mundo. Tu envío se atora y lo resuelves.'];
const usUnits = window.CURSO.map((u, i) => ({ ...u, goal: METAS_US[i], por: POR_US[i] }));
const low = (t) => t[0].toLowerCase() + t.slice(1);
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const CURSOS = {
  mx: { n: 'México', c: 'México', sub: 'Clasificación arancelaria y aduanas', d: 'En español y desde cero. Aprendes a clasificar mercancía, calcular contribuciones y seguir un pedimento.', units: CURSO_MX, fin: 'Pachuca', fuentes: FUENTES_MX,
    stops: [['caja', 'Conceptos 1', '4 conceptos nuevos'], ['caja', 'Conceptos 2', '4 conceptos nuevos'], ['caja', 'Conceptos 3', '4 conceptos nuevos'], ['frase', 'Completa', 'Frases y procesos'], ['foco', 'Cómo funciona', 'Situaciones reales'], ['etiqueta', 'Clasifica', 'Productos de verdad'], ['sello', 'Examen', 'Pasa con 80%']] },
  ley: { n: 'Legislación Aduanera', corto: 'Legislación', c: 'México', sub: 'La ley, artículo por artículo', d: 'Desde cero, aunque nunca hayas leído una ley. Primero te explico y luego practicas, con casos y su artículo.', units: CURSO_LEY, fin: 'Pachuca', fuentes: FUENTES_LEY,
    stops: [['caja', 'Conceptos 1', '4 conceptos nuevos'], ['caja', 'Conceptos 2', '4 conceptos nuevos'], ['caja', 'Conceptos 3', '4 conceptos nuevos'], ['frase', 'Completa', 'Plazos y procesos'], ['foco', 'Cómo funciona', 'Situaciones reales'], ['chat', 'Resuelve el caso', 'Aplica la ley'], ['sello', 'Examen', 'Pasa con 80%']] },
  us: { n: 'Estados Unidos', corto: 'EE. UU.', c: 'EE. UU.', sub: 'Importar allá, en inglés', d: 'Aprendes cómo se vende y se importa en Estados Unidos, junto con el inglés que se usa.', units: usUnits, fin: 'Anchorage', fuentes: FUENTES,
    stops: [['caja', 'Palabras 1', '4 palabras nuevas'], ['caja', 'Palabras 2', '4 palabras nuevas'], ['caja', 'Palabras 3', '4 palabras nuevas'], ['frase', 'Frases', 'Arma y completa'], ['foco', 'Cómo funciona', 'Situaciones reales'], ['chat', 'Conversación', 'Contesta a un cliente'], ['sello', 'Examen', 'Pasa con 80%']] }
};
const espanol = (c, L) => L.flatMap((u, ui) => u.terms.map((t, i) => ({ c, id: u.id + ':' + i, ui, en: t[0], es: t[1], def: t[2], s: t[3].replace(/[[\]]/g, ''), gap: t[3].replace(/\[.+?\]/, '___'), x: t[4] })));
const wordsOf = {
  ley: espanol('ley', CURSO_LEY),
  us: usUnits.flatMap((u, ui) => u.terms.map((t, i) => ({ c: 'us', id: u.id + ':' + i, ui, en: t[0], es: t[1], def: t[2], s: t[3], ss: t[4] }))),
  mx: espanol('mx', CURSO_MX)
};
const CLAVES = Object.keys(CURSOS);
let CURSO, WORDS, byId, STOPS; // los del curso elegido
const mx = () => S.curso === 'mx', ley = () => S.curso === 'ley', es = () => S.curso !== 'us'; // es: cursos que se estudian en español
const usar = (c) => { S.curso = c; CURSO = CURSOS[c].units; STOPS = CURSOS[c].stops; WORDS = wordsOf[c]; byId = Object.fromEntries(WORDS.map(w => [w.id, w])); };
const RETOS = [
  ['Si el proveedor nos hubiera enviado los documentos a tiempo, no habríamos tenido que pagar las demoras.', "If the supplier had sent us the documents on time, we wouldn't have had to pay the demurrage."],
  ['El embarque está detenido porque falta un documento.', 'The shipment is on hold because a document is missing.'],
  ['¿Me podría confirmar el peso bruto antes del viernes?', 'Could you confirm the gross weight before Friday?'],
  ['Nuestro producto califica para el T-MEC, así que entra libre de arancel.', 'Our product qualifies for USMCA, so it enters duty-free.'],
  ['El precio no incluye el flete ni el seguro.', 'The price does not include freight or insurance.'],
  ['Si tuviéramos más días libres, no pagaríamos demoras.', "If we had more free time, we wouldn't pay demurrage."],
  ['El agente aduanal va a presentar la entrada mañana.', 'The customs broker will file the entry tomorrow.'],
  ['Me temo que no podemos aceptar esas condiciones de pago.', "I'm afraid we can't accept those payment terms."],
  ['El operador lleva tres horas esperando en la frontera.', 'The driver has been waiting at the border for three hours.'],
  ['La mercancía debe estar etiquetada en inglés.', 'The goods must be labeled in English.'],
  ['¿Quién es responsable del despacho de exportación?', 'Who is responsible for export clearance?'],
  ['A menos que paguen hoy, no podemos enviar el pedido.', "Unless you pay today, we can't ship the order."],
  ['Nos disculpamos por el retraso y vamos a cubrir el costo extra.', 'We apologize for the delay and we will cover the extra cost.'],
  ['El contenedor fue seleccionado para una inspección.', 'The container was selected for an inspection.']
];

/* ---------- guardado ---------- */
// Modo de prueba: usa una copia aparte y nunca toca la cuenta ni el avance de verdad
const DEV = (() => { try { return localStorage.getItem('nico:dev') === '1'; } catch { return false; } })(), FALLAS = [];
if (DEV) { const f = (m) => { FALLAS.push(String(m).slice(0, 300)); if (FALLAS.length > 20) FALLAS.shift(); }; addEventListener('error', e => f(`${e.message} (${(e.filename || '').split('/').pop()}:${e.lineno})`)); addEventListener('unhandledrejection', e => f(e.reason?.stack || e.reason?.code || e.reason)); }
const KEY = DEV ? 'nico:dev:v2' : 'nico:v2'; // aquí vive el avance; no cambiarlo. El 'cruce:v1' de antes se dejó intacto cuando todo empezó de cero
const fresh = () => ({ xp: 0, days: {}, streak: 0, best: 0, last: '', shields: 1, done: {}, skips: { mx: 0, ley: 0, us: 0 }, curso: 'mx', intro: 0, words: {}, miss: [], goal: 30, sfx: true, tap: true, modo: 'auto', mic: true, reto: '', casos: 0, sprint: 0, perfil: null, cons: {}, camion: {}, pas: {}, era: 2, sugM: 0, ev: null, tan: null });
let S = fresh();
const load = (o) => { S = { ...fresh(), ...o }; if (typeof S.skip === 'number') { S.skips = { mx: 0, us: S.skip }; delete S.skip; } S.skips = { ...fresh().skips, ...S.skips }; if (PRODUCTOS.cuenta(S.prod)) for (const [c, L] of [['ley', CURSO_LEY], ['mx', CURSO_MX]]) wordsOf[c] = espanol(c, L); usar(CURSOS[S.curso] ? S.curso : 'mx'); };
try { load(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { load({}); }
const real = () => R?.cursoReal ? { ...S, curso: R.cursoReal } : S; // en un reto el curso cambia solo mientras juegas
const guarda = () => { try { localStorage.setItem(KEY, JSON.stringify(real())); } catch {} };
const save = () => { S.t = Date.now(); guarda(); pronto(); };
const key = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const plus = (n, d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return key(x); };
const gap = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
// Si faltaste, los comodines cubren los días; si no alcanzan, la racha vuelve a cero.
const checkStreak = () => {
  if (!S.last) return;
  const lost = gap(S.last, key()) - 1;
  if (lost <= 0) return;
  if (lost <= S.shields) { S.shields -= lost; S.last = plus(-1); } else if (S.streak) S.streak = 0;
  save();
};
const earn = (xp) => {
  checkStreak();
  const t = key();
  S.xp += xp; S.days[t] = (S.days[t] || 0) + xp;
  if (S.last !== t) { S.streak++; S.last = t; S.best = Math.max(S.best, S.streak); if (S.streak % 7 === 0) S.shields = Math.min(2, S.shields + 1); }
  save();
};
const STEP = [0, 1, 3, 7, 14, 30];
const grade = (id, ok) => {
  const w = S.words[id] || { b: 0 };
  w.b = ok ? Math.min(5, w.b + 1) : Math.max(0, w.b - 2);
  w.d = plus(ok ? STEP[w.b] : 0);
  S.words[id] = w;
};
const due = () => Object.keys(S.words).filter(id => byId[id] && S.words[id].d <= key());

/* ---------- voz y sonido ---------- */
const voces = {};
let ultima = null;
const pickVoice = () => { const v = window.speechSynthesis?.getVoices() || [], f = (...t) => t.map(x => v.find(x)).find(Boolean) || null; voces.en = f(x => /en[-_]US/i.test(x.lang) && /Samantha|Ava|Allison|Google US|Aria|Jenny/i.test(x.name), x => /en[-_]US/i.test(x.lang), x => /^en/i.test(x.lang)); voces.es = f(x => /es[-_]MX/i.test(x.lang), x => /es[-_](US|419)/i.test(x.lang), x => /^es/i.test(x.lang)); };
pickVoice(); if (window.speechSynthesis) speechSynthesis.onvoiceschanged = pickVoice;
const say = (t, slow, lang = es() ? 'es' : 'en') => {
  if (!window.speechSynthesis) return;
  ultima = null; speechSynthesis.cancel();
  const U = (lang === 'mix' ? t.replace(/" \([^)]+\)/g, '"').split(/"([^"]+)"/).map((s, i) => [s, i % 2 ? 'en' : 'es']).filter(([s]) => /[a-z0-9]/i.test(s)) : [[t, lang]]).map(([t, l]) => { const u = new SpeechSynthesisUtterance(t); u.lang = l === 'es' ? 'es-MX' : 'en-US'; if (voces[l]) u.voice = voces[l]; u.rate = slow ? .55 : l === 'es' ? 1 : .92; return u; }), fin = U.at(-1); // 'mix': español, con lo que va entre comillas en inglés; la pronunciación (entre paréntesis) no se lee
  ultima = fin; voces.cola = U; fin.onend = fin.onerror = () => { if (ultima === fin) calla(); }; U.forEach(u => speechSynthesis.speak(u)); suena(t, slow, lang);
};
const canSay = () => 'speechSynthesis' in window;
const ding = (ok) => window.SONIDO?.ding(ok);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let micDead = false;
const canMic = () => SR && S.mic && !micDead;

/* ---------- comparar respuestas ---------- */
const FULL = [[/\bi'm\b/g, 'i am'], [/\bcan't\b/g, 'cannot'], [/\bcan not\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/n't\b/g, ' not'], [/\bit's\b/g, 'it is'], [/\b(we|you|they)'re\b/g, '$1 are'], [/\b(i|we|you|they|he|she|it)'ll\b/g, '$1 will'], [/\b(i|we|you|they)'ve\b/g, '$1 have']];
const norm = (t) => { t = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`´]/g, "'"); for (const [a, b] of FULL) t = t.replace(a, b); return t.replace(/-/g, ' ').replace(/[^a-z0-9%$. ]/g, '').replace(/\.(?!\d)/g, '').replace(/\s+/g, ' ').trim(); };
const dist = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };
const close = (got, want) => { const c = (t) => norm(t).replace(/^(to|the|a|an|el|la|los|las) /, ''); const a = c(got), b = c(want); if (a === b) return 2; return a && dist(a, b) <= (b.length > 24 ? 2 : b.length > 5 ? 1 : 0) ? 1 : 0; };
const heard = (got, want) => { const g = norm(got).split(' '), w = norm(want).split(' '); return w.filter(x => g.includes(x)).length / w.length; };

/* ---------- ejercicios ---------- */
const near = (w, f) => { const same = WORDS.filter(x => x.ui === w.ui && x.id !== w.id && x[f] !== w[f]); return take(same, 3).map(x => x[f]); };
const mk = {
  card: w => ({ k: 'card', w }),
  en2es: w => ({ k: 'pick', w: w.id, h: '¿Qué significa?', big: w.en, say: w.en, a: w.es, o: mix([w.es, ...near(w, 'es')]), why: `${w.s} = ${w.ss}` }),
  es2en: w => ({ k: 'pick', w: w.id, h: '¿Cómo se dice en inglés?', en: 1, big: w.es, a: w.en, o: mix([w.en, ...near(w, 'en')]), why: `${w.s} = ${w.ss}`, after: w.en }),
  def: w => ({ k: 'pick', w: w.id, h: '¿Qué palabra es?', en: 1, phrase: w.def, say: w.def, a: w.en, o: mix([w.en, ...near(w, 'en')]), why: `${w.en} = ${w.es}`, after: w.en }),
  listen: w => canSay() ? { k: 'pick', w: w.id, h: 'Escucha y elige', audio: w.en, a: w.es, o: mix([w.es, ...near(w, 'es')]), why: `${w.en} = ${w.es}` } : mk.en2es(w),
  type: w => ({ k: 'type', w: w.id, h: 'Escríbelo en inglés', big: w.es, a: w.en, why: `${w.s} = ${w.ss}` }),
  dict: w => canSay() ? { k: 'type', w: w.id, h: 'Escribe lo que escuchas', audio: w.s, a: w.s, why: w.ss } : mk.build(w),
  build: w => mk.order(w.ss, w.s, w.id),
  order: (es, en, id) => { const t = en.split(' '); const x = take([...new Set(WORDS.flatMap(q => q.s.toLowerCase().replace(/[.?]/g, '').split(' ')))].filter(q => !t.some(r => norm(r) === norm(q))), t.length > 10 ? 2 : 3); return { k: 'build', w: id, h: 'Arma la frase en inglés', phrase: es, a: en, t: mix([...t, ...x]) }; },
  speak: w => canMic() ? { k: 'speak', w: w.id, h: 'Dilo en voz alta', a: w.s, why: w.ss } : mk.build(w),
  pairs: ws => ({ k: 'pairs', h: 'Une las parejas', ws }),
  fix: (f) => ({ k: 'pick', h: 'Completa la frase', en: 1, phrase: f[0], a: f[1], o: mix([f[1], ...f[2]]), why: f[3], after: f[0].replace('___', f[1]) }),
  caso: (u, i) => { const q = u.caso[2][i]; return { k: 'pick', h: u.caso[0], nota: u.caso[1], phrase: q[0], a: q[1], o: mix([q[1], ...q[2]]), why: q[3] }; },
  arts: (t) => { const o = take(ARTS.filter(x => x !== t), 3); return Math.random() < .5 ? { k: 'pick', h: '¿Qué artículo es?', phrase: t[1], a: 'Art. ' + t[0], o: mix([t, ...o]).map(x => 'Art. ' + x[0]), why: `Artículo ${t[0]}: ${low(t[1])}.` } : { k: 'pick', h: '¿De qué trata?', big: 'Artículo ' + t[0], a: t[1], o: mix([t, ...o]).map(x => x[1]), why: `Artículo ${t[0]}: ${low(t[1])}.` }; },
  quiz: (q) => ({ k: 'pick', h: '¿Cómo funciona?', phrase: q[0], a: q[1], o: mix([q[1], ...q[2]]), why: q[3] }),
  talk: (u, i) => ({ k: 'talk', en: 1, h: u.talk.title, u, i, a: u.talk.lines[i][1], o: mix([u.talk.lines[i][1], ...u.talk.lines[i][2]]), why: u.talk.lines[i][3], after: u.talk.lines[i][1] })
};
const M = {
  t2d: w => ({ k: 'pick', w: w.id, h: '¿Qué es?', big: w.en, a: cap(w.es), o: mix([w.es, ...near(w, 'es')]).map(cap), why: w.def }),
  d2t: w => ({ k: 'pick', w: w.id, h: '¿A qué se refiere?', phrase: cap(w.es), a: w.en, o: mix([w.en, ...near(w, 'en')]), why: w.def }),
  gap: w => ({ k: 'pick', w: w.id, h: 'Completa la frase', phrase: w.gap, a: w.en, o: mix([w.en, ...near(w, 'en')]), why: cap(w.es) + '.' }),
  eng: w => ({ k: 'pick', w: w.id, h: '¿Cómo se dice en inglés?', big: w.en, en: 1, a: w.x, o: mix([w.x, ...near(w, 'x')]), why: `${w.en} = ${w.x}`, after: w.x, lang: 'en' }),
  type: w => /^[a-záéíóúñ]{3,14}$/i.test(w.en) ? { k: 'type', w: w.id, h: 'Escribe el concepto', phrase: cap(w.es), a: w.en, why: w.def } : M.gap(w),
  pasos: p => ({ k: 'build', h: 'Pon en orden, de arriba a abajo', phrase: p[0], parts: p[1], a: p[1].join(', '), t: (() => { let t; do t = mix(p[1]); while (t.join() === p[1].join()); return t; })() }),
  clas: (id, depth) => { const c = { ...CLAS[id], id }, N = ['capítulo', 'partida', 'subpartida']; return c.o.slice(0, depth).map((o, i) => ({ k: 'clas', c, i, n: Math.min(depth, c.o.length), h: `Paso ${i + 1} de ${Math.min(depth, c.o.length)}: elige ${i ? 'la' : 'el'} ${N[i]}`, a: `${o[0]} ${TXT[o[0]]}`, o: mix(o).map(x => `${x} ${TXT[x]}`), why: c.w[i] })); }
};
const lessonMx = (ui, n) => {
  const u = CURSO[ui], W = WORDS.filter(w => w.ui === ui), m = mix(W);
  if (n < 3) { const [a, b, c, d] = W.slice(n * 4, n * 4 + 4), z = mix([a, b, c, d]); return [mk.card(a), M.t2d(a), mk.card(b), M.d2t(b), M.gap(a), mk.card(c), M.t2d(c), M.gap(b), mk.card(d), M.d2t(d), mk.pairs([a, b, c, d]), M.gap(c), M.eng(z[0]), M.gap(d), M.type(z[1]), M.d2t(z[2])]; }
  if (n === 3) return mix([...u.fix.map(mk.fix), ...u.pasos.map(M.pasos), ...m.slice(0, 3).map(M.gap), M.type(m[3]), M.type(m[4]), M.eng(m[5])]);
  if (n === 4) return mix([...u.quiz.map(mk.quiz), ...m.slice(0, 3).map(M.d2t), M.t2d(m[3])]);
  if (n === 5 && u.caso) return u.caso[2].map((q, i) => mk.caso(u, i));
  if (n === 5) return u.clas.flatMap(c => M.clas(c, u.nivel));
  return examMx([ui], 14);
};
const examMx = (uis, n) => { const U = uis.map(i => CURSO[i]), W = take(WORDS.filter(w => uis.includes(w.ui)), 8); return mix([...take(U.flatMap(u => u.quiz), 4).map(mk.quiz), ...take(U.flatMap(u => u.fix), 2).map(mk.fix), M.pasos(take(U.flatMap(u => u.pasos), 1)[0]), M.gap(W[0]), M.gap(W[1]), M.gap(W[2]), M.d2t(W[3]), M.d2t(W[4]), M.t2d(W[5]), M.t2d(W[6]), M.type(W[7])]).slice(0, n); };
const enSay = (t) => { if (S.tap) say(t.replace(/[.,?]$/, '')); };
// Primero la clase, luego los ejercicios: una pantalla al empezar y otra a media lección.
const conClase = (ui, n, q) => {
  const C = CLASES[CURSO[ui].id]?.[n]; if (!C) return q;
  const base = CLASES[CURSO[ui].id].slice(0, n).flat().length, p = C.map((s, i) => ({ k: 'clase', s, i, de: C.length, id: `${CURSO[ui].id}:${n}:${i}`, otra: OTRA[CURSO[ui].id]?.[base + i] })), mitad = q.map((x, i) => x.k === 'card' ? i : -1).filter(i => i >= 0)[2];
  if (p[1] && mitad) q.splice(mitad, 0, p[1]); return [p[0], ...q];
};
const lesson = (ui, n) => conClase(ui, n, ejercicios(ui, n));
const ejercicios = (ui, n) => {
  if (es()) return lessonMx(ui, n);
  const u = CURSO[ui], W = WORDS.filter(w => w.ui === ui);
  if (n < 3) {
    const [a, b, c, d] = W.slice(n * 4, n * 4 + 4), m = mix([a, b, c, d]);
    return [mk.card(a), mk.en2es(a), mk.card(b), mk.es2en(b), mk.listen(a), mk.card(c), mk.en2es(c), mk.card(d), mk.es2en(d), mk.pairs([a, b, c, d]), mk.build(m[0]), mk.def(m[1]), mk.build(m[2]), mk.speak(m[3]), mk.type(m[0]), mk.dict(m[1])];
  }
  if (n === 3) { const m = mix(W); return mix([...u.fix.map(mk.fix), ...m.slice(0, 4).map(mk.build), ...m.slice(4, 6).map(mk.dict), ...m.slice(6, 8).map(mk.type), mk.speak(m[8])]); }
  if (n === 4) { const m = mix(W); return mix([...u.quiz.map(mk.quiz), ...m.slice(0, 4).map(mk.def), mk.build(m[5]), mk.build(m[6])]); }
  if (n === 5) { const q = u.talk.lines.map((l, i) => l[0] ? mk.talk(u, i) : 0).filter(Boolean); return [...q, ...u.talk.lines.filter(l => l[0]).map(l => mk.order(l[3], l[1]))]; }
  return exam([ui], 14);
};
const exam = (uis, n) => {
  if (es()) return examMx(uis, n);
  const U = uis.map(i => CURSO[i]), W = take(WORDS.filter(w => uis.includes(w.ui)), 9);
  return mix([...take(U.flatMap(u => u.quiz), 3).map(mk.quiz), ...take(U.flatMap(u => u.fix), 3).map(mk.fix), mk.es2en(W[0]), mk.es2en(W[1]), mk.def(W[2]), mk.listen(W[3]), mk.listen(W[4]), mk.build(W[5]), mk.build(W[6]), mk.type(W[7]), mk.dict(W[8])]).slice(0, n);
};
const review = (ids) => {
  const ws = ids.map(i => byId[i]);
  const q = ws.map(w => { const b = S.words[w.id]?.b || 0; if (es()) return M[take(b < 2 ? ['t2d', 'd2t'] : b < 4 ? ['gap', 'd2t', 'eng'] : ['type', 'gap', 'eng'], 1)[0]](w); return mk[b < 2 ? take(['en2es', 'es2en', 'listen'], 1)[0] : b < 4 ? take(['def', 'build', 'type', 'es2en'], 1)[0] : take(['type', 'dict', 'speak', 'build'], 1)[0]](w); });
  if (ws.length >= 4) q.splice(4, 0, mk.pairs(take(ws, Math.min(5, ws.length))));
  return q;
};

/* ---------- escenario ---------- */
const stage = $('#stage');
let stageY = 0, R = null; // sesión en curso
let velo = 0;
const start = (o) => { bajo = false; R = { i: 0, good: 0, bad: 0, combo: 0, total: 0, ...o, q: [...o.q] }; R.total = R.q.length; stage.hidden = false; document.body.dataset.modo = 'leccion'; stageY = scrollY; const tapa = () => { $('#view').hidden = $('#top').hidden = $('#tabs').hidden = true; }; document.body.style.overflow = 'hidden'; $$('body>header,body>main,body>nav').forEach(e => e.inert = true); stage.innerHTML = ''; next(); const a = A.crece(stage); clearTimeout(velo); a ? velo = setTimeout(tapa, 480) : tapa(); };
const quit = () => { const lec = !!R; clearTimeout(velo); calla(); R?.stop?.(); R = null; stage.hidden = true; stage.innerHTML = ''; document.body.style.overflow = ''; $$('body>header,body>main,body>nav').forEach(e => e.inert = false); $('#view').hidden = $('#top').hidden = $('#tabs').hidden = false; render(); if (lec) { ALBUM.mira(); CONSTANCIA.mira(); CAMION.mira(); if (S.intro && !lee('nico:tour')) setTimeout(() => { if (!R && stage.hidden && $('#sheet').hidden && !lee('nico:tour')) recorrido(); }, 450); } A.go($('#view'), [{ opacity: 0, transform: 'scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); window.scrollTo(0, stageY); };
const frame = (body, foot, pct = R.i / R.q.length) => {
  stage.onpointermove = stage.onpointerup = stage.onpointercancel = null; $$('.ghost', stage).forEach(e => e.remove());
  const val = R.clock ?? (R.combo > 2 ? 'x' + R.combo : ''), W = Math.round(pct * 100) + '%', viejo = $('.bar #close', stage);
  const cuerpo = `<div class="body"><div>${body}</div></div><div class="foot"><div>${foot}</div></div>`;
  if (viejo) { $$('.body,.foot', stage).forEach(e => e.remove()); stage.insertAdjacentHTML('beforeend', cuerpo); $('.bar .meter i').style.width = W; const c = $('.bar strong'); if (c.textContent !== String(val)) { c.textContent = val; c.className = ''; if (R.combo > 2) { void c.offsetWidth; c.className = 'racha'; } } }
  else stage.innerHTML = `<div class="bar"><button id="close" aria-label="Salir">${ic.x}</button><div class="meter"><i style="width:${W}"></i></div><strong>${val}</strong><button id="rep" aria-label="Algo está mal en esta pregunta">${ic.bandera}</button></div>` + cuerpo;
  $('#rep').hidden = !!R.over || !R.q[R.i]; $('#rep').onclick = REPORTE.actual;
  if (viejo && !R.sprint) A.go($('.body>div'), [{ transform: 'translateX(20px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 180 }); // se ve muchas veces: corto
  $('#close').onclick = () => {
    if (R.i < 2 || R.over) return quit();
    const f = $('.foot'); if ($('#leave')) return;
    const cls = f.className, old = f.firstChild, ask = document.createElement('div');
    ask.innerHTML = '<h3>¿Te sales?</h3><p>Pierdes lo que llevas de esta lección.</p><button class="btn" id="stay">Seguir</button><button class="link" id="leave">Salir</button>';
    old.replaceWith(ask); f.className = 'foot';
    $('#leave').onclick = quit; $('#stay').onclick = () => { ask.replaceWith(old); f.className = cls; };
  };
};
const sayBtn = (t, slow, lang) => `<button class="say" ${lang ? `data-lang="${lang}"` : ''} data-say="${esc(t)}" ${slow ? 'data-slow="1"' : ''} aria-label="${slow ? 'Escuchar lento' : 'Escuchar'}">${slow ? 'Lento' : ic.voz}</button>`;
// Audio: el botón que suena se vuelve "detener". Si no hay botón a la vista, sale una barra abajo con lo mismo.
let sonando = null, tocado = null;
const calla = () => { ultima = null; window.SONIDO?.habla(false); window.speechSynthesis?.cancel(); if (sonando) clearInterval(sonando.i); sonando = null; tocado = null; $('#voz')?.remove(); $$('.suena').forEach(b => marcaSay(b, false)); };
const marcaSay = (b, on) => { b.classList.toggle('suena', on); b.setAttribute('aria-label', on ? 'Detener audio' : b.dataset.slow ? 'Escuchar lento' : 'Escuchar'); if (b.dataset.slow) b.textContent = on ? 'Parar' : 'Lento'; };
const suena = (t, slow, lang) => {
  if (sonando) clearInterval(sonando.i); $$('.suena').forEach(b => b !== tocado && marcaSay(b, false));
  const s = sonando = { t, slow, lang, n: 0, b: tocado, toc: !!tocado }; window.SONIDO?.habla(true); const mira = () => {
    if (sonando !== s) return; if (++s.n > 4 && !speechSynthesis.speaking && !speechSynthesis.pending) return calla(); // iPhone a veces no avisa que terminó
    if (!s.b?.isConnected) s.b = $$('[data-say]').find(b => b.dataset.say === t && !b.dataset.slow === !slow && b.offsetWidth) || null; if (s.b) marcaSay(s.b, true);
    const q = s.b?.getBoundingClientRect(), enLec = !stage.hidden, hoja = !$('#sheet').hidden, basta = q && enLec && !hoja && !s.b.closest('.ing') && q.top > 60 && q.bottom < innerHeight - 90;
    let v = $('#voz'); if (basta) return v?.remove(); if (s.n < 3 && !s.toc) return; // lo que dura un instante no la muestra
    if (!v) { document.body.insertAdjacentHTML('beforeend', `<div id="voz" role="group" aria-label="Audio"><i class="barras"><b></b><b></b><b></b><b></b></i><span></span><button id="vl"></button><button id="vp" aria-label="Detener audio"><i></i></button></div>`); v = $('#voz'); A.go(v, [{ transform: 'translateY(24px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260 }); $('#vp').onclick = calla; }
    v.style.bottom = (hoja ? 16 : enLec ? ($('.foot', stage)?.offsetHeight || 80) + 8 : innerHeight - $('#tabs').getBoundingClientRect().top + 12) + 'px';
    $('span', v).textContent = t; $('#vl').textContent = slow ? 'Normal' : 'Más lento'; $('#vl').onclick = () => { const b = s.b; tocado = b && !b.dataset.slow ? b : null; say(t, !slow, lang); };
  }; tocado = null; s.i = setInterval(mira, 250); mira();
};
document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (!b) return; if (sonando && sonando.b === b) return calla(); tocado = b; say(b.dataset.say, b.dataset.slow, b.dataset.lang || undefined); });
document.addEventListener('visibilitychange', () => { if (document.hidden && sonando) calla(); });
const ask = (x) => `<h2>${esc(x.h)}</h2>` + (x.nota ? `<p class="nota">${esc(x.nota)}</p>` : '') + (x.audio ? `<div class="listen">${sayBtn(x.audio)}${sayBtn(x.audio, 1)}</div>` : '')
  + (x.big ? `<p class="big">${x.say && canSay() ? sayBtn(x.say) : ''}<span>${esc(x.big)}</span></p>` : '')
  + (x.phrase ? `<p class="phrase">${esc(x.phrase).replace('___', '<span aria-label="espacio">______</span>')}</p>` : '');

const next = () => {
  if (!R) return;
  if (R.i >= R.q.length) return finish();
  const x = R.q[R.i];
  R.lock = R.slip = false; R.reveal = null;
  views[x.k](x); if (x.k === 'intro' || x.k === 'clase' || x.k === 'pedfin') return;
  { if (x.audio) say(x.audio); else if (x.say && x.k === 'pick' && x.big && !es()) say(x.say); else if (x.k === 'card' && !es()) say(x.w.en); }
  $('.body').scrollTop = 0;
};
const count = (x) => { R.bad++; R.combo = 0; if (x.w) (R.fallas ||= new Set()).add(x.w); if (x.w && !x.retry) { grade(x.w, false); S.miss = [x.w, ...S.miss.filter(m => m !== x.w)].slice(0, 80); } };
const upd = () => { const c = $('#chk'); if (c) c.disabled = !R.ready(); };
const arm = (ready, check) => { R.ready = ready; R.check = () => { if (!R.lock && ready()) check(); }; if ($('#chk')) $('#chk').onclick = R.check; upd(); };
// Te equivocaste: todo se queda como lo dejaste para que lo corrijas. En examen y contrarreloj no hay segunda vuelta.
const miss = (x, html) => {
  PORQUE.mia(x);
  if (R.exam || R.sprint) { if (!R.mudo) R.reveal?.(); return settle(false, x); }
  if (!R.slip) { count(x); R.slip = true; save(); }
  ding(false);
  const f = $('.foot'); f.className = 'foot no';
  f.firstChild.innerHTML = `<div class="dice"><div><h3>Casi. Corrígelo aquí mismo</h3><p role="status">${html}</p></div>${D.cara('piensa')}</div><div class="two"><button class="btn sec" id="show">Ver respuesta</button><button class="btn" id="chk">Revisar</button></div>`;
  $('#chk').onclick = R.check; upd();
  $('#show').onclick = () => { R.reveal?.(); settle(false, x); };
  $$('.line .bad,.opts .opt.no,#ans').forEach(A.sacude);
  $('.line .bad,.opt.no:last-of-type,#ans')?.scrollIntoView({ block: 'nearest' });
};
// Qué palabras ya están en orden (subsecuencia común más larga)
const inOrder = (a, b) => { const T = [...Array(a.length + 1)].map(() => Array(b.length + 1).fill(0)); for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? 1 + T[i + 1][j + 1] : Math.max(T[i + 1][j], T[i][j + 1]); const k = new Set(); for (let i = 0, j = 0; i < a.length && j < b.length;) if (a[i] === b[j]) { k.add(i); i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; return k; };
const settle = (ok, x, note = '') => {
  if (R.lock) return; R.lock = true;
  SALON.cuenta(x, ok); REPORTE.cuenta(x, ok);
  if (R.mudo) { const mia = R.mia ?? ($('#ans')?.value || $$('.line .tile').map(e => e.textContent).join(x.parts ? ', ' : ' ')); R.mia = undefined; R.log.push({ x, ok: !!ok, mia }); if (x.w) { grade(x.w, !!ok); if (!ok) S.miss = [x.w, ...S.miss.filter(m => m !== x.w)].slice(0, 80); save(); } R.i++; return next(); }
  if (ok === null) { R.q.splice(R.i, 1); R.total--; return next(); }
  if (ok) { if (!R.slip) { R.good += !x.retry; R.combo++; } } else if (!R.slip) count(x);
  if (ok && !R.slip && x.w && !x.retry) grade(x.w, true);
  if (!ok && !R.exam && !x.una) R.q.push({ ...x, retry: true });
  if (ok && !R.slip && R.fixing && x.w) S.miss = S.miss.filter(m => m !== x.w);
  save(); ding(ok);
  if (ok && !R.sprint) { const m = $('.bar .meter'), p = (R.i + 1) / R.q.length, yo = R; m.dataset.a = p; A.premio(stage, $('.opt.ok,.line .good:last-child,#ans') || $('.foot'), m, () => { const i = $('.bar .meter i'); if (R === yo && i && parseFloat(i.style.width) < p * 100) i.style.width = Math.round(p * 100) + '%'; }); }
  if (R.sprint) { R.i++; if (R.i > R.q.length - 5) R.q.push(...R.more()); return setTimeout(() => R && !R.over && next(), ok ? 160 : 700); }
  const f = $('.foot');
  f.className = 'foot ' + (ok ? 'ok' : 'no');
  f.setAttribute('role', 'status');
  const show = x.k === 'type' || (x.k === 'build' && !x.parts) || x.k === 'speak' || !ok;
  f.firstChild.innerHTML = `<div class="dice"><div><h3>${ok && R.slip ? 'Ahora sí' : ok ? take(['¡Eso!', 'Muy bien', 'Correcto', 'Así es'], 1)[0] : x.una ? 'Así se llena' : 'La respuesta es:'}</h3>${show && x.a ? (x.parts ? `<ol>${x.parts.map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : `<p><b>${esc(x.a)}</b></p>`) : ''}${note ? `<p>${esc(note)}</p>` : ''}${x.why ? `<p>${esc(x.why)}</p>` : ''}</div>${D.cara(!ok ? 'triste' : R.combo > 0 && R.combo % 5 === 0 ? 'wow' : 'ok')}</div><button class="btn" id="go">Continuar</button>`;
  if (ok) { $$('.opt.ok').forEach(e => A.brinca(e)); $$('.line .good').forEach((e, i) => A.brinca(e, i * 40)); A.go($('.prod .ilus'), [{ transform: 'none' }, { transform: 'translateY(-18px) scale(1.12) rotate(6deg)' }, { transform: 'none' }], { duration: 460 }); } else $$('.opts .opt.no,#ans').forEach(A.sacude);
  PORQUE.boton(x, ok);
  $('#go').onclick = () => { R.i++; next(); };
  $('#go').focus({ preventScroll: true });
  // En los cursos en español solo se lee solo lo que se arma; lo demás, con su botón de audio
  if (x.k !== 'speak' && (!es() || x.k === 'build')) { const t = x.after || (x.k !== 'pick' ? x.a : ''); if (t && !x.audio && !x.parts) say(t, 0, x.lang); }
};

const calm = A.calm;
const optsHtml = (x) => `<div class="opts">${x.o.map(o => `<button class="opt" aria-pressed="false">${esc(o)}</button>`).join('')}</div>`;
const choose = (x) => {
  let sel = null; const B = $$('.opts .opt');
  R.reveal = () => { sel?.classList.add('no'); B.find(b => b.textContent === x.a).classList.add('ok'); };
  arm(() => sel, () => {
    if (R.mudo) { R.mia = sel.textContent; return settle(R.mia === x.a, x); }
    if (sel.textContent === x.a) { sel.classList.add('ok'); return settle(true, x); }
    if (R.exam || R.sprint) return miss(x, '');
    sel.classList.add('no'); sel.disabled = true; sel.setAttribute('aria-pressed', 'false'); sel = null;
    miss(x, 'Esa no es. Elige otra.');
  });
  B.forEach(b => b.onclick = () => { if (R.lock) return; sel = b; B.forEach(q => q.setAttribute('aria-pressed', q === b)); if (R.sprint) return R.check(); if (x.en && !es()) { if (x.lang) S.tap && say(b.textContent, 0, x.lang); else enSay(b.textContent); } upd(); });
};
const views = {
  // Antes de empezar: qué vas a aprender y cuánto tarda
  intro(x) {
    frame(`<div class="intro"><span class="ic big-ic">${ic[x.i]}</span><p class="mut">${esc(x.unit)}</p><h1>${esc(x.t)}</h1><p>${esc(x.d)}</p>${x.list?.length ? `<ul>${x.list.map((l, i) => x.ids ? `<li class="con">${D.prod[x.ids[i]]}<span>${esc(l)}</span></li>` : `<li>${esc(l)}</li>`).join('')}</ul>` : ''}<p class="mut">${x.n} ejercicios, unos ${Math.max(2, Math.round(x.n / 3))} minutos.${x.exam ? ' En el examen no hay segundo intento.' : ' Si te equivocas, lo corriges ahí mismo.'}</p></div>`, '<button class="btn" id="go">Empezar</button>');
    A.escalon($$('.intro>*,.intro li'), 36);
    $('#go').onclick = () => { R.i++; R.cards = (R.cards || 0) + 1; next(); };
  },
  clase(x) {
    const [h, t, ej] = x.s, lee1 = (s) => canSay() ? `<div class="oye">${sayBtn(s, 0, es() ? '' : 'mix')}<span>Escuchar la clase</span></div>` : '', sigue = () => { R.i++; R.cards = (R.cards || 0) + 1; next(); };
    frame(`<div class="clase"><div class="pizarra">${bot(x.i ? 'piensa' : 'saluda')}</div><p class="mut">${x.de > 1 ? `Clase, parte ${x.i + 1} de ${x.de}` : 'Clase'}</p><h1>${esc(h)}</h1><p>${esc(t)}</p><div class="ejem"><b>Ejemplo</b><p>${esc(ej)}</p></div>${lee1(`${h}. ${t} Ejemplo. ${ej}`)}</div>`, `<div class="${x.otra ? 'two' : ''}">${x.otra ? '<button class="btn sec" id="nole">No le entendí</button>' : ''}<button class="btn" id="go">Ya entendí</button></div>`);
    $('#go').onclick = () => { if (x.id) { S.dudas = (S.dudas || []).filter(d => d !== x.id); save(); } sigue(); };
    if ($('#nole')) $('#nole').onclick = () => {
      calla(); $('.body').scrollTop = 0;
      $('.clase').innerHTML = `<div class="pizarra">${bot('guino')}</div><p class="mut">Va de otra forma</p><h1>${esc(h)}</h1><p>${esc(x.otra)}</p><details class="relee"><summary>Ver la primera explicación</summary><p>${esc(t)}</p><p class="mut">Ejemplo: ${esc(ej)}</p></details>${lee1(`${h}. ${x.otra}`)}`;
      A.escalon($$('.clase>*'), 32); $('#nole').textContent = 'Todavía no';
      $('#nole').onclick = () => {
        S.dudas = [x.id, ...(S.dudas || []).filter(d => d !== x.id)].slice(0, 40); save();
        $('.foot').firstChild.innerHTML = '<h3>La guardé para después</h3><p role="status">La encuentras en Repaso, en "Clases por releer". Sigue con los ejercicios: muchas veces ahí queda claro.</p><button class="btn" id="go">Seguir</button>'; $('#go').onclick = sigue; $('#go').focus({ preventScroll: true });
      };
    };
  },
  ped(x) {
    const P = x.P, c = x.sec, V = P.V, campo = (k) => `<div class="cam" data-c="${k.id}"><label for="c-${k.id}"><span><b>${k.l}</b><small>${esc(k.que)}</small></span></label>${k.o ? `<select id="c-${k.id}"><option value="">Elige</option>${k.o.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select>` : `<input type="text" id="c-${k.id}" inputmode="decimal" autocomplete="off" placeholder="0">`}<em></em><button type="button" class="ayu" aria-expanded="false">¿Cómo lo saco?</button><p class="ayt" hidden>Búscalo en: <b>${k.donde}</b>. ${esc(COMO[k.id])}</p></div>`;
    const llenos = P.secs.slice(0, x.n).flatMap(s => s.f).filter(k => V[k.id] !== undefined);
    frame(`<div class="ped"><p class="mut">${x.taller ? 'Ahora tú. Usa los documentos de aquí abajo' : `Pedimento, sección ${x.n + 1} de ${P.secs.length}`}</p><h2 class="ph">${c.t}</h2><p>${c.d}</p>
      <div class="docs"><div role="group" aria-label="Documentos">${P.docs.map((d, i) => `<button data-d="${i}" aria-expanded="false">${esc(d[0])}</button>`).join('')}${x.n ? `<button data-d="ya" aria-expanded="false">Lo que ya llené</button>` : ''}</div><div class="doc" hidden></div></div>
      <div class="cams">${c.f.map(campo).join('')}</div></div>`, '<button class="btn" id="chk" disabled>Revisar</button>');
    const caja = $('.doc'), L = $$('.cam').map((e, i) => ({ e, k: c.f[i], i: $('select,input', e) })), val = (o) => o.k.o ? o.i.value : parseFloat(o.i.value.replace(/[^0-9.]/g, ''));
    $$('.docs [data-d]').forEach(b => b.onclick = () => {
      const ab = b.getAttribute('aria-expanded') === 'true'; $$('.docs [data-d]').forEach(q => q.setAttribute('aria-expanded', q === b && !ab)); caja.hidden = ab; if (ab) return;
      const F = b.dataset.d === 'ya' ? llenos.map(k => [k.l, k.o ? k.o.find(o => o[0] === k.a)[1] : k.a.toLocaleString('en-US', { maximumFractionDigits: 4 })]) : P.docs[b.dataset.d][1];
      caja.innerHTML = `<dl class="facts">${F.map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>`; A.go(caja, [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 180 });
    });
    $$('.ayu').forEach(b => b.onclick = () => { const p = b.nextElementSibling; p.hidden = !p.hidden; b.setAttribute('aria-expanded', !p.hidden); b.textContent = p.hidden ? '¿Cómo lo saco?' : 'Ocultar ayuda'; });
    const cierra = (o) => { o.e.className = 'cam bien'; $('em', o.e).textContent = ''; o.i.disabled = true; V[o.k.id] = o.k.a; };
    R.reveal = () => L.forEach(o => { if (!o.i.disabled) { o.i.value = o.k.o ? o.k.a : o.k.a.toLocaleString('en-US', { maximumFractionDigits: 4 }); cierra(o); } });
    arm(() => L.every(o => o.i.disabled || (o.k.o ? o.i.value : !isNaN(val(o)))), () => {
      const mal = L.filter(o => !o.i.disabled && !PEDIMENTO.bien(o.k, val(o)));
      L.filter(o => !mal.includes(o)).forEach(cierra);
      if (!mal.length) return settle(true, x);
      mal.forEach(o => { o.e.className = 'cam mal'; $('em', o.e).textContent = o.k.mal(val(o)); A.sacude(o.e); });
      miss(x, mal.length === 1 ? `Un dato no cuadra: ${esc(mal[0].k.l)}. Abajo del campo te digo por qué.` : `${mal.length} datos no cuadran. Abajo de cada uno te digo por qué.`);
      mal[0].e.scrollIntoView({ block: 'center', behavior: A.calm.matches ? 'auto' : 'smooth' });
    });
    L.forEach(o => o.i.oninput = o.i.onchange = () => { o.e.classList.remove('mal'); upd(); });
  },
  pedfin(x) {
    const P = x.P;
    frame(`<div class="ped"><p class="mut">Así quedó</p><h2 class="ph">Tu pedimento</h2><div class="hoja-ped">${P.secs.map(s => `<section><h3>${s.t}</h3><dl>${s.f.map(k => `<div><dt>${k.l}</dt><dd>${k.num ? k.a.toLocaleString('en-US', { maximumFractionDigits: 4 }) : esc(k.a)}</dd></div>`).join('')}</dl></section>`).join('')}</div><small class="mut">${PEDIMENTO.NOTA}</small></div>`, '<button class="btn" id="go">Terminar</button>');
    $('#go').onclick = () => { R.i++; R.cards = (R.cards || 0) + 1; next(); };
  },
  clas(x) {
    const d = x.c.o.slice(0, x.n).map(o => o[0]), prev = x.i ? d[x.i - 1] : '', part = [d[0], d[1]?.slice(2), d[2]?.slice(5)];
    frame(`<h2>${esc(x.h)}</h2><div class="prod">${D.prod[x.c.id]}<h3>${esc(x.c.n)}</h3><p>${esc(x.c.d)}</p></div>
      <div class="codigo" role="img" aria-label="Código hasta ahora: ${prev || 'vacío'}">${part.slice(0, x.n).map((p, j) => `<span class="${j < x.i ? 'on' : j === x.i ? 'hoy' : ''}"><b>${j < x.i ? p : '__'}</b><small>${['Capítulo', 'Partida', 'Subpartida'][j]}</small></span>`).join('')}</div>` + optsHtml(x), '<button class="btn" id="chk" disabled>Revisar</button>');
    choose(x);
  },
  card({ w }) {
    if (w.c !== 'us') {
      frame(`<h2>Concepto nuevo</h2><div class="new"><p class="big"><span>${esc(w.en)}</span></p><p class="es">${esc(cap(w.es))}</p><p>${esc(w.def)}</p></div>
        <div class="card"><b>Ejemplo</b><p>${esc(w.s)}</p></div><div class="ing">${sayBtn(w.x, 0, 'en')}<p><small class="mut">En inglés</small><br><b>${esc(w.x)}</b></p></div>`, '<button class="btn" id="go">Entendido</button>');
      $('#go').onclick = () => { S.words[w.id] ||= { b: 0, d: key() }; R.i++; R.cards = (R.cards || 0) + 1; next(); };
      return;
    }
    frame(`<h2>Palabra nueva</h2><div class="new"><p class="big">${sayBtn(w.en)}<span>${esc(w.en)}</span></p><p class="es">${esc(w.es)}</p><p>${esc(w.def)}</p></div>
      <div class="card"><p class="big mid">${sayBtn(w.s)}<span>${esc(w.s)}</span></p><p class="mut">${esc(w.ss)}</p></div>`, '<button class="btn" id="go">Ya la tengo</button>');
    $('#go').onclick = () => { S.words[w.id] ||= { b: 0, d: key() }; R.i++; R.cards = (R.cards || 0) + 1; next(); };
  },
  pick(x) {
    frame(ask(x) + optsHtml(x), R.sprint ? '<p class="mut">Toca la respuesta</p>' : '<button class="btn" id="chk" disabled>Revisar</button>');
    choose(x);
  },
  talk(x) {
    const L = x.u.talk.lines;
    frame(`<h2>${esc(x.h)}</h2><div class="chat">${L.slice(0, x.i).map((l, j) => `<div class="bub ${l[0] ? 'me' : ''}">${esc(l[1])}<small>${j === x.i - 1 && !l[0] ? '' : esc(l[0] ? l[3] : l[2])}</small></div>`).join('')}</div>
      ${sayBtn(L[x.i - 1][1])}<p class="mut">¿Qué contestas?</p>` + optsHtml(x), '<button class="btn" id="chk" disabled>Contestar</button>');
    say(L[x.i - 1][1]); choose(x);
  },
  type(x) {
    frame(ask(x) + `<input type="text" id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Tu respuesta" placeholder="${es() ? 'Escribe aquí' : 'Escribe en inglés'}">`, '<button class="btn" id="chk" disabled>Revisar</button>');
    const a = $('#ans');
    arm(() => a.value.trim(), () => {
      const c = close(a.value, x.a);
      if (c) { a.disabled = true; return settle(true, x, c === 1 ? 'Te la valgo, pero revisa cómo se escribe.' : ''); }
      const W = x.a.split(' '), G = a.value.trim().split(/\s+/);
      let tip;
      if (W.length > 3) { const k = inOrder(G.map(norm), W.map(norm)); tip = `<span class="diff">${G.map((g, i) => `<span class="${k.has(i) ? '' : 'bad'}">${esc(g)}</span>`).join(' ')}</span>${k.size === G.length ? `Vas bien. ${W.length - G.length === 1 ? 'Te falta 1 palabra.' : `Te faltan ${W.length - G.length} palabras.`}` : 'Revisa lo subrayado.'}`; }
      else tip = `${W.length > 1 ? `Son ${W.length} palabras. ` : ''}Empieza con "${esc(W[0] === 'to' && W[1] ? 'to ' + W[1][0] : x.a[0])}" y lleva ${x.a.replace(/[^a-záéíóúñ]/gi, '').length} letras.`;
      miss(x, tip); if (!R.lock) a.focus({ preventScroll: true });
    });
    a.oninput = upd;
    a.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); R.check(); } };
    a.focus({ preventScroll: true });
  },
  build(x) {
    frame(ask(x) + `<div class="line" role="group" aria-label="Tu frase"></div><div class="herr"><button class="undo" id="undo" disabled>${ic.deshacer}Deshacer</button></div><div class="bank">${x.t.map((t, i) => `<span class="slot"><button class="tile k${i % 5}" data-i="${i}">${esc(t)}</button></span>`).join('')}</div>${S.xp < 60 ? '<p class="mut tip">Toca o arrastra cada pieza a su lugar.</p>' : ''}`, '<button class="btn" id="chk" disabled>Revisar</button>');
    if (x.parts) $('.body>div').classList.add('pasos');
    if (x.t.length > 11) $('.body>div').classList.add('largo');
    const line = $('.line'), slots = $$('.slot'), tiles = $$('.tile'), ans = x.parts || x.a.split(' ');
    slots.forEach(s => { s.style.width = s.offsetWidth + 'px'; s.style.height = s.offsetHeight + 'px'; });
    const inLine = () => $$('.tile', line);
    const flip = (fn) => { const E = tiles.filter(t => !t.classList.contains('lift')), a = E.map(t => t.getBoundingClientRect()); fn(); if (calm.matches) return; E.forEach((t, i) => { const b = t.getBoundingClientRect(), dx = a[i].left - b.left, dy = a[i].top - b.top; if (Math.abs(dy) > 40) A.arco(t, dx, dy); else if (dx || dy) A.go(t, [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 280, easing: A.REBOTE }); }); };
    // Deshacer: guarda cómo estaba el renglón antes de cada cambio y regresa las piezas por el mismo camino
    const pasado = [], foto = () => { pasado.push(inLine()); $('#undo').disabled = false; };
    $('#undo').onclick = () => { if (R.lock || g || !pasado.length) return; const antes = pasado.pop(); flip(() => { tiles.forEach(t => { if (!antes.includes(t)) home(t); }); antes.forEach(t => line.append(t)); }); $('#undo').disabled = !pasado.length; A.go($('#undo svg'), [{ transform: 'none' }, { transform: 'rotate(-360deg)' }], { duration: 480 }); clean(); };
    const clean = () => { tiles.forEach(t => t.classList.remove('bad')); upd(); };
    const home = t => slots[t.dataset.i].append(t);
    arm(() => line.querySelector('.tile'), () => {
      const p = inLine(), got = p.map(t => norm(t.textContent));
      if (norm(p.map(t => t.textContent).join(' ')) === norm(ans.join(' '))) { p.forEach(t => t.classList.add('good')); if (!x.parts) line.classList.add('sale'); return settle(true, x); }
      const k = inOrder(got, ans.map(norm)), bad = p.length - k.size, left = ans.length - p.length;
      p.forEach((t, i) => t.classList.toggle('bad', !k.has(i)));
      const P = x.parts ? ['El paso marcado no va ahí. Muévelo.', 'Los pasos marcados no van ahí. Muévelos.', 'paso', 'pasos'] : ['La palabra marcada no va ahí. Muévela o cámbiala.', 'Las palabras marcadas no van ahí. Muévelas o cámbialas.', 'palabra', 'palabras'];
      miss(x, bad ? P[bad === 1 ? 0 : 1] : `Vas bien. ${left === 1 ? `Te falta 1 ${P[2]}.` : `Te faltan ${left} ${P[3]}.`}`);
    });
    // Arrastre: la original se queda quieta (invisible), "ghost" sigue al dedo y "hole" aparta el lugar.
    let g = null, dragged = false;
    const drop = (keep) => {
      const { t, ghost, hole } = g, g0 = g.rot || 0, from = ghost.getBoundingClientRect(); g = null; dragged = true; setTimeout(() => { dragged = false; }, 60);
      if (keep) foto();
      flip(() => { if (keep) hole.isConnected ? line.insertBefore(t, hole) : home(t); hole.remove(); });
      ghost.remove(); t.classList.remove('lift');
      const to = t.getBoundingClientRect();
      if (!calm.matches) t.animate([{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px) rotate(${g0}deg) scale(1.06)` }, { transform: 'none' }], { duration: 380, easing: A.REBOTE });
      clean();
    };
    // El toque se atiende al levantar el dedo; click queda para teclado y lectores de pantalla.
    let tapped = 0;
    const tap = t => { if (R.lock) return; foto(); flip(() => t.parentNode === line ? home(t) : line.append(t)); clean(); enSay(t.textContent); };
    tiles.forEach(t => {
      t.onpointerdown = e => { if (R.lock || e.button || g) return; const b = t.getBoundingClientRect(); g = { t, id: e.pointerId, x: e.clientX, y: e.clientY, dx: e.clientX - b.left, dy: e.clientY - b.top, w: b.width, h: b.height }; };
      t.onclick = () => { if (!dragged && !tapped) tap(t); };
      t.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || R.lock || t.parentNode !== line) return; e.preventDefault(); const p = inLine(), i = p.indexOf(t), o = p[i + d]; if (!o) return; foto(); flip(() => line.insertBefore(d < 0 ? t : o, d < 0 ? o : t)); t.focus(); clean(); };
    });
    stage.onpointermove = e => {
      if (!g || e.pointerId !== g.id) return;
      if (!g.ghost) {
        if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) return;
        g.ghost = g.t.cloneNode(true); g.ghost.className = 'tile ghost ' + [...g.t.classList].find(c => /^k\d/.test(c)); g.ghost.style.width = g.w + 'px'; stage.append(g.ghost);
        g.hole = document.createElement('i'); g.hole.className = 'hole'; g.hole.style.cssText = `width:${g.w}px;height:${g.h}px`;
        if (g.t.parentNode === line) line.insertBefore(g.hole, g.t);
        g.t.classList.add('lift'); g.t.classList.remove('bad');
      }
      g.rot = (g.rot || 0) * .8 + Math.max(-14, Math.min(14, (e.clientX - (g.lx ?? e.clientX)) * 1.4)) * .2; g.lx = e.clientX;
      g.ghost.style.transform = `translate(${e.clientX - g.dx}px,${e.clientY - g.dy}px) rotate(${g.rot.toFixed(1)}deg) scale(1.06)`;
      const L = line.getBoundingClientRect(), px = e.clientX - L.left, py = e.clientY - L.top;
      if (py < -32 || py > L.height + 24) { if (g.hole.isConnected) flip(() => g.hole.remove()); return; }
      const b = inLine().filter(t => t !== g.t).find(t => x.parts ? py < t.offsetTop + t.offsetHeight / 2 : py < t.offsetTop || (py <= t.offsetTop + t.offsetHeight + 4 && px < t.offsetLeft + t.offsetWidth / 2)) || null;
      if (g.hole.isConnected && g.before === b) return;
      g.before = b; flip(() => line.insertBefore(g.hole, b));
    };
    stage.onpointerup = e => { if (!g || e.pointerId !== g.id) return; if (!g.ghost) { const t = g.t; g = null; clearTimeout(tapped); tapped = setTimeout(() => { tapped = 0; }, 400); return tap(t); } const t = g.t, w = t.textContent; drop(true); if (t.parentNode === line) enSay(w); };
    stage.onpointercancel = e => { if (!g || e.pointerId !== g.id) return; g.ghost ? drop(false) : g = null; };
  },
  pairs(x) {
    frame(`<h2>${x.h}</h2><div class="pairs"></div>`, `<p class="mut">${es() ? 'Toca un concepto y luego su significado' : 'Toca una en inglés y su significado'}</p>`);
    const L = mix(x.ws), Q = mix(x.ws), box = $('.pairs'); let sel = null, left = x.ws.length, slip = 0;
    box.innerHTML = L.map((w, i) => `<button class="opt" data-l="en" data-i="${w.id}">${esc(w.en)}</button><button class="opt" data-l="es" data-i="${Q[i].id}">${esc(es() ? cap(Q[i].es) : Q[i].es)}</button>`).join('');
    $$('.opt', box).forEach(b => b.onclick = () => {
      if (b.classList.contains('gone')) return;
      if (b.dataset.l === 'en' && !es()) say(b.textContent);
      if (!sel || sel.dataset.l === b.dataset.l) { sel?.setAttribute('aria-pressed', 'false'); sel = b; b.setAttribute('aria-pressed', 'true'); return; }
      const a = sel; sel = null; a.setAttribute('aria-pressed', 'false');
      const ok = a.dataset.i === b.dataset.i;
      [a, b].forEach(e => { e.classList.add(ok ? 'ok' : 'no'); setTimeout(() => { e.classList.remove('ok', 'no'); if (ok) e.classList.add('gone'); }, 350); });
      if (ok) { [a, b].forEach(e => e.classList.add('gone')); if (!--left) settle(true, x, slip ? `Con ${slip} ${slip === 1 ? 'tropiezo' : 'tropiezos'}.` : 'Sin un solo error.'); } else { slip++; ding(false); PORQUE.par(x, a, b); }
    });
  },
  speak(x) {
    frame(`<h2>${x.h}</h2><p class="big">${sayBtn(x.a)}<span>${esc(x.a)}</span></p><p class="mut">${esc(x.why)}</p><p id="hear" class="phrase" role="status"></p>`, `<button class="btn" id="rec">Hablar</button><button class="link" id="skip">Ahorita no puedo hablar</button>`);
    let tries = 0, r;
    $('#skip').onclick = () => { r?.abort(); R.noMic = true; R.q = R.q.filter((q, j) => j <= R.i || q.k !== 'speak'); settle(null, x); };
    $('#rec').onclick = () => {
      try { r = new SR(); } catch { micDead = true; return settle(null, x); }
      calla(); window.SONIDO?.oye(true);
      r.lang = 'en-US'; r.maxAlternatives = 4; $('#rec').disabled = true; $('#rec').textContent = 'Te escucho…';
      let got = false;
      r.onresult = e => { got = true; const alt = [...e.results[0]].map(a => a.transcript), best = alt.sort((p, q) => heard(q, x.a) - heard(p, x.a))[0], sc = heard(best, x.a); tries++; if (sc >= .7) settle(true, x, `Te entendí: "${best}"`); else if (tries >= 3) settle(false, x, `Te entendí: "${best}"`); else { $('#hear').textContent = `Te entendí: "${best}". Va de nuez.`; } };
      r.onerror = e => { if (/not-allowed|service|audio-capture|language/.test(e.error)) { micDead = true; $('#hear').textContent = 'No pude usar el micrófono aquí. Toca "Ahorita no puedo hablar" para seguir.'; } else if (e.error !== 'aborted') $('#hear').textContent = 'No te escuché. Inténtalo otra vez.'; got = true; };
      r.onend = () => { window.SONIDO?.oye(false); if (!R || R.lock || !$('#rec')) return; $('#rec').disabled = micDead; $('#rec').textContent = 'Hablar'; if (!got) $('#hear').textContent = 'No te escuché. Inténtalo otra vez.'; };
      try { r.start(); } catch { r.onend(); }
    };
  },
  num(x) {
    frame(`<h2>${esc(x.h)}</h2>${x.html}<p class="phrase">${esc(x.phrase)}</p><label class="money">$<input type="text" id="ans" inputmode="decimal" autocomplete="off" aria-label="Tu respuesta en ${es() ? 'pesos' : 'dólares'}" placeholder="0.00"></label>`, '<button class="btn" id="chk" disabled>Revisar</button>');
    const a = $('#ans'), val = () => parseFloat(a.value.replace(/[^0-9.]/g, ''));
    arm(() => !isNaN(val()), () => { if (Math.abs(val() - x.n) <= Math.max(.02, x.tol || 0)) { a.disabled = true; return settle(true, x); } miss(x, esc(x.hint)); });
    a.oninput = upd;
    a.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); R.check(); } };
  }
};
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#sheet').hidden) return closeSheet();
  if (stage.hidden || !$('#sheet').hidden || e.target.matches('input')) return;
  const n = +e.key; if (n >= 1 && n <= 4 && $('.opts')) $$('.opts .opt')[n - 1]?.click();
  if (e.key === 'Enter' && !e.target.closest('button')) $('#go,#chk,#rec')?.click();
});

const finish = () => {
  R.over = true; PLAN.fin(R); if (R.final) { const f = R.final; if (R.stop && R.clock !== undefined) R.stop(); return f(); } R.stop?.();
  const n = R.total - (R.cards || 0), pct = Math.min(100, Math.round(100 * R.good / Math.max(1, R.sprint ? R.good + R.bad : n)));
  const pass = !R.exam || pct >= 80;
  const was = S.streak, day = S.days[key()] || 0;
  const xp = pass ? (R.sprint ? Math.min(30, R.good) : R.xp || 10) + (pct === 100 && !R.sprint ? 5 : 0) : 3;
  if (R.good || !R.sprint) earn(xp);
  const estrena = pass && R.exam && !!R.sube && !S.done[lid(R.ui, 6)]; // primera vez que pasa este examen: cierra y sube su contenedor
  const nuevaL = R.lec && !S.done[R.lec];
  if (pass) R.win?.(pct);
  const litro = nuevaL ? pass ? TANQUE.gasta(R.ui) : 0 : 0;
  save();
  const goal = day < S.goal && S.days[key()] >= S.goal;
  const llevas = pass ? (c => c.length ? c : [...new Set(R.q.filter(x => x.w && !x.retry).map(x => x.w))].filter(w => !R.fallas?.has(w)))([...new Set(R.q.filter(x => x.k === 'card').map(x => x.w))]).slice(0, 4) : [...(R.fallas || [])].slice(0, 4);
  const final = (foto) => {
  window.SONIDO?.fin(pass, R.exam, pct);
  frame('', '<button class="btn" id="go">Continuar</button>', 1);
  $('.body>div').className = 'fin';
  $('.fin').innerHTML = `${R.sube && pass ? `<div class="sube">${foto ? `<img class="slc-i" src="${foto}" alt="Tu barco con los contenedores a bordo">` : BARCO(CURSO.length, R.sube(), { baja: true })}<b>${R.sube().length} de ${CURSO.length} a bordo</b></div>` : bot(!pass ? 'triste' : R.exam ? 'trofeo' : S.streak > was ? 'llama' : pct === 100 ? 'wow' : 'ok')}<h2>${esc(pass ? R.title : 'Te faltó poquito')}</h2>
    <p>${pass ? (R.text || (S.streak > was ? `Racha de ${S.streak} ${S.streak === 1 ? 'día' : 'días'}. Mañana seguimos.` : goal ? 'Cumpliste tu meta de hoy.' : 'Listo, una lección más.')) : 'Necesitas 80% para pasar. Repasa y vuelve a intentarlo.'}</p>
    ${R.exam && pass ? '<span class="sello">Aprobado</span>' : ''}<div class="nums"><div><b>+${R.good || !R.sprint ? xp : 0}</b><span>puntos</span></div><div><b>${R.sprint ? R.good : pct + '%'}</b><span>${R.sprint ? 'aciertos' : 'a la primera'}</span></div><div><b>${S.streak}</b><span>${S.streak === 1 ? 'día' : 'días'} de racha</span></div></div>${TANQUE.fin(litro)}${llevas.length ? `<div class="llevas"><h3>${pass ? 'Hoy te llevas' : 'Repasa esto y lo pasas'}</h3><ul>${llevas.map(w => w?.en ? w : byId[w]).filter(Boolean).map(w => `<li>${esc(w.en)}</li>`).join('')}</ul></div>` : ''}`;
  $('#go').onclick = () => { const sigue = () => { quit(); if (pass) ofrece(); }; if (!estrena || !PASAPORTE.alFin(sigue)) sigue(); }; $('#go').focus({ preventScroll: true });
  if (pass) COMPARTIR.alFin({ n: R.sube ? R.sube().at(-1).n : 0, pct });
  const B = $$('.fin .nums b'); A.cuenta(B[0], 0, R.good || !R.sprint ? xp : 0, '', '+'); A.cuenta(B[1], 0, R.sprint ? R.good : pct, R.sprint ? '' : '%'); A.escalon($$('.fin>h2,.fin>p,.fin>.nums,.llevas>h3,.llevas li'), 60);
  A.go($('.fin .bot'), [{ transform: 'translateY(-120px) scale(.8)', opacity: 0 }, { transform: 'translateY(0) scale(1.06,.92)', opacity: 1, offset: .6 }, { transform: 'none' }], { duration: 500 });
  if (pass) { A.lluvia(stage, R.exam ? 60 : pct === 100 ? 44 : 16); if (R.exam || pct === 100) try { navigator.vibrate?.([14, 60, 24]); } catch {} }
  };
  if (!estrena) return final();
  SELLO.corre({ stage, n: R.ui, lugar: CURSO[R.ui].place, total: CURSO.length, carga: R.sube(), fin: final });
};

/* ---------- avance ---------- */
const parada = (ui, i) => i === 5 && mx() && CURSO[ui].caso ? ['chat', 'Resuelve el caso', 'Toma una decisión'] : STOPS[i];
const lid = (ui, n) => CURSO[ui].id + '-' + n;
const open = (ui) => ui === 0 || PLAN.abre(CURSO[ui].id) || CARRERA.abre(CURSO[ui].id) || SALON.abre(ui) || ui <= S.skips[S.curso] || [0, 1, 2, 3, 4, 5, 6].some(n => S.done[lid(ui, n)]) || !!S.done[lid(ui - 1, 6)];
const can = (ui, n) => open(ui) && (n === 0 || !!S.done[lid(ui, n - 1)] || !!S.done[lid(ui, n)]);
const here = () => { for (let u = Math.min(S.skips[S.curso], CURSO.length - 1); u < CURSO.length; u++) for (let n = 0; n < 7; n++) if (!S.done[lid(u, n)]) return [u, n]; for (let u = 0; u < CURSO.length; u++) for (let n = 0; n < 7; n++) if (!S.done[lid(u, n)]) return [u, n]; return null; };
let nueva = 0; // acaba de abrirse una lección
const intro = (ui, n, q) => { const u = CURSO[ui], [i, t, d] = parada(ui, n), conClas = n === 5 && mx() && !!u.clas; return { k: 'intro', i, ids: conClas ? u.clas : null, unit: `${u.title}, ${u.place}`, t, n: q.filter(x => x.k !== 'card' && x.k !== 'clase').length, exam: n === 6, d: n < 3 ? 'Primero te lo explico y luego practicas:' : n === 6 ? `Comprueba que ya puedes: ${u.goal[0].toLowerCase() + u.goal.slice(1)} Si pasas, subes el contenedor ${ui + 1} a tu barco.` : conClas ? 'Te doy un producto y tú encuentras su código, paso a paso. Lee bien la descripción.' : n === 5 && u.caso ? u.caso[1] : n === 5 ? 'Un cliente te escribe y tú eliges la mejor respuesta.' : n === 4 ? 'Situaciones que te van a pasar en el trabajo. Piensa antes de contestar.' : es() ? 'Completa frases y pon procesos en orden.' : 'Completa, arma y escribe frases.', list: n < 3 ? WORDS.filter(w => w.ui === ui).slice(n * 4, n * 4 + 4).map(w => es() ? w.en : `${w.en}: ${w.es}`) : conClas ? u.clas.map(c => CLAS[c].n) : [] }; };
const play = (ui, n) => { if (!TANQUE.deja(ui, n, !!S.done[lid(ui, n)])) return TANQUE.abre('seco'); if (n === 6 && !S.done[lid(ui, 6)]) SELLO.alista()?.catch(() => {}); const q = lesson(ui, n); q.unshift(intro(ui, n, q)); return start({ ui, q, lec: n < 6 ? lid(ui, n) : '', exam: n === 6, xp: n === 6 ? 25 : 10, title: n === 6 ? 'Examen aprobado' : 'Lección completa', sube: n === 6 && (() => { const L = cargaDe(S.curso); return [...L.filter(x => x.n !== ui + 1), ...L.filter(x => x.n === ui + 1)]; }), text: n === 6 ? (CURSO[ui + 1] ? `Tu carga avanza. Siguiente parada: ${CURSO[ui + 1].place}.` : 'Llegaste al final de tu viaje.') : '', win: p => { const ya = CONSTANCIA.completo(); if (n === 6) PASAPORTE.anota(CURSO[ui].id); S.done[lid(ui, n)] = Math.max(1, p, S.done[lid(ui, n)] || 0); CONSTANCIA.anota(ya); if (n === 6) abierta = null; nueva = 1; SALON.gana(); } }); };
const jump = (ui) => start({ q: exam([...Array(ui).keys()], 15), exam: true, xp: 25, title: `Saltaste a ${CURSO[ui].title}`, text: 'Lo anterior sigue abierto por si quieres repasarlo.', win: () => { S.skips[S.curso] = Math.max(S.skips[S.curso], ui); } });

/* ---------- cuenta: el avance también vive en la nube ---------- */
const SESION = 'nico:sesion2';
const INVITADO = 'nico:sin', sinCuenta = () => !yo && !DEV && lee(INVITADO) === '1' && !lee(SESION); // está probando sin cuenta: su avance vive solo en este teléfono
const DUENO = 'nico:uid'; // de qué cuenta es el avance de este teléfono
// Grupos, torneo y salones están escondidos (pedido de Josh, ene 2027). No se borró nada: para verlos, localStorage 'nico:grupos' = '1' o regresa true aquí
const GRUPOS = () => lee('nico:grupos') === '1';
const lee = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, pon = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };
let yo = null, nubeLista = null, reloj = 0, ocupada = null, estado = '', ultNube = 0;
// Junta dos avances sin perder nada: gana lo más avanzado de cada parte; los ajustes, los más recientes.
const unir = (a, b) => {
  if (!b) return a; if (!a) return b;
  const nuevo = !a.xp && b.xp ? b : !b.xp && a.xp ? a : (a.t || 0) >= (b.t || 0) ? a : b, viejo = nuevo === a ? b : a, o = { ...viejo, ...nuevo };
  const mayor = (x = {}, y = {}) => { const z = { ...x }; for (const k in y) z[k] = Math.max(z[k] || 0, y[k]); return z; };
  o.days = mayor(a.days, b.days); o.done = mayor(a.done, b.done); o.skips = mayor(a.skips, b.skips);
  o.words = { ...a.words }; for (const k in b.words) { const w = o.words[k], v = b.words[k]; if (!w || (v.d || '') > (w.d || '') || (v.d === w.d && v.b > w.b)) o.words[k] = v; }
  o.xp = Math.max(a.xp, b.xp, Object.values(o.days).reduce((s, n) => s + n, 0));
  for (const k of ['best', 'casos', 'sprint', 'clas', 'imp', 'arts', 'leyes', 'peds', 'intro', 'sugA', 'sugM']) o[k] = Math.max(a[k] || 0, b[k] || 0);
  const [p, q] = (a.last || '') >= (b.last || '') ? [a, b] : [b, a]; // p practicó más reciente
  if (a.retos || b.retos) o.retos = { ...viejo.retos, ...nuevo.retos };
  if (a.exs || b.exs) o.exs = [...new Map([...(a.exs || []), ...(b.exs || [])].map(x => [JSON.stringify(x), x])).values()].sort((x, y) => x.d < y.d ? 1 : -1).slice(0, 10);
  SALON.une(o, a, b, viejo, nuevo); if (a.riv || b.riv) o.riv = VECINOS.une(a.riv, b.riv); // carrera de la semana
  if (a.hist || b.hist) o.hist = mayor(a.hist, b.hist); // mejor final de cada historia
  if (a.insp || b.insp) o.insp = INSPECTOR.une(a.insp, b.insp, nuevo.insp); // juego de inspector
  if (a.car || b.car) o.car = CARRERA.une(a.car, b.car); // mi carrera
  if (a.busca || b.busca) o.busca = BUSCA.une(a.busca, b.busca, nuevo.busca); // búscala en la tarifa
  if (a.ev || b.ev) o.ev = EVENTO.une(a.ev, b.ev); // evento del día
  if (a.tan || b.tan) o.tan = TANQUE.une(a.tan, b.tan); // diésel de hoy
  if (a.preg || b.preg) o.preg = REPORTE.une(a.preg, b.preg);
  if (a.metas || b.metas) o.metas = { ...a.metas, ...b.metas };
  if (a.album || b.album) o.album = ALBUM.une(a.album, b.album);
  if (a.camion || b.camion) o.camion = CAMION.une(a.camion, b.camion);
  if (a.cons || b.cons) o.cons = CONSTANCIA.une(a.cons, b.cons);
  if (a.pas || b.pas) o.pas = PASAPORTE.une(a.pas, b.pas);
  if (a.ubic || b.ubic) o.ubic = { ...a.ubic, ...b.ubic };
  if (a.plan || b.plan) o.plan = PLAN.une(a.plan, b.plan); if (a.planes || b.planes) o.planes = PLAN.uneViejos(a.planes, b.planes);
  o.perfil = (a.perfil?.t || 0) >= (b.perfil?.t || 0) ? a.perfil || b.perfil : b.perfil;
  o.last = p.last; o.shields = p.last === q.last ? Math.max(p.shields, q.shields) : p.shields;
  let n = 0; for (let d = o.last; d && o.days[d]; n++) d = plus(-1, new Date(d + 'T12:00'));
  o.streak = p.last === q.last ? Math.max(p.streak, q.streak, p.streak || q.streak ? n : 0) : p.streak ? Math.max(p.streak, n) : 0;
  o.best = Math.max(o.best, o.streak); o.t = Math.max(a.t || 0, b.t || 0);
  return o;
};
const cargaNube = () => nubeLista ||= new Promise((ok, mal) => { if (window.Nube) return ok(window.Nube); const s = document.createElement('script'); s.src = 'js/nube.js?v=' + (document.querySelector('script[src*="app.js"]')?.src.split('v=')[1] || ''); s.onload = () => ok(window.Nube); s.onerror = () => { nubeLista = null; s.remove(); mal(Object.assign(new Error('red'), { code: 'auth/network-request-failed' })); }; document.head.append(s); });
const sinc = async () => {
  clearTimeout(reloj); if (!yo || DEV) return; if (ocupada) return ocupada.then(sinc);
  const uid = yo.uid, otra = lee(DUENO) && lee(DUENO) !== uid; // el avance de aquí es de otra cuenta: no se mezcla
  const mio = () => lee(DUENO) ? real() : { ...real(), t: 1, perfil: S.perfil && { ...S.perfil, t: -1 } }; // probó sin cuenta y ya tenía una: se suma lo que hizo, pero su apodo y ajustes de antes mandan
  const resto = () => { try { return JSON.parse(lee('nico:resto:' + uid) || 'null'); } catch { return null; } };
  estado = 'Guardando…'; pinta();
  ocupada = (async () => {
    try {
      const N = await cargaNube(), antes = JSON.stringify(S), j = await N.sincroniza(n => unir(unir(otra ? null : mio(), resto()), n) || fresh());
      if (!yo || yo.uid !== uid) return;
      const cambio = antes !== JSON.stringify(j);
      if (otra) { const k = 'nico:resto:' + lee(DUENO), v = JSON.stringify(real()); pon(k, v); if (lee(k) !== v) throw new Error('sin espacio'); } // lo que la otra cuenta no alcanzó a subir la espera aquí; si no cabe, no se cambia de cuenta
      load(otra ? j : unir(mio(), j)); guarda(); pon('nico:resto:' + uid); pon(DUENO, uid); pon(INVITADO); ultNube = Date.now(); estado = 'Guardado en tu cuenta.';
      if (cambio && stage.hidden && $('#sheet').hidden && !document.activeElement?.matches('input,textarea,select')) render(); else pinta();
    } catch (e) { estado = navigator.onLine ? 'No se pudo guardar en tu cuenta. Tu avance sigue en este teléfono.' : 'Sin internet. Se guardará en tu cuenta cuando vuelva.'; pinta(); throw e; }
  })();
  try { await ocupada; } catch { return false; } finally { ocupada = null; }
  if (GRUPOS()) { SALON.sinc(); TORNEO.sinc(); }
  publica(); pubPerfil(); cuidaAviso(); REPORTE.manda(); TANQUE.sinc(); setTimeout(invitado, 600); if (S.cod && Date.now() - AM.t > 3e5) traeAmigos().then(() => stage.hidden && $('#sheet').hidden && pintaAmigos());
  return true;
};
const pronto = () => { if (yo) { clearTimeout(reloj); reloj = setTimeout(() => R && !R.over && Date.now() - ultNube < 3e5 ? pronto() : sinc(), 5000); } }; // a media lección espera: guarda al terminar, al salir de la app o cada 5 minutos
const FALLA = { 'auth/popup-blocked': 'Tu navegador bloqueó la ventana de Google. Permítela e intenta otra vez.', 'auth/network-request-failed': 'No hay conexión con Google. Revisa tu internet.', 'auth/unauthorized-domain': 'Esta dirección no está autorizada en Firebase.', 'auth/operation-not-allowed': 'Falta activar Google en Firebase.', 'auth/user-mismatch': 'Elige la misma cuenta con la que entraste.' };
const falla = (e) => /popup-closed|cancelled-popup|user-cancelled/.test(e.code) ? '' : FALLA[e.code] || 'No se pudo entrar. Si abriste Nico desde la pantalla de inicio, prueba en Safari o Chrome.';
let trabada = false; // Google falló por algo técnico, no porque la persona cerró la ventana
const entrar = async (di) => {
  if (/Instagram|FBAN|FBAV|TikTok|musical_ly|Line\//.test(navigator.userAgent)) { di('Google no deja entrar desde esta app. Abre el enlace en Safari o Chrome.'); return false; }
  try { di('Abriendo Google…'); const N = window.Nube || await cargaNube(); yo = await N.entrar(); pon(SESION, '1'); di('Buscando tu avance…'); if (!await sinc()) { if (lee(DUENO) && lee(DUENO) !== yo.uid) { pon(SESION); yo = null; await N.salir().catch(() => {}); di('No se pudo bajar tu avance. Revisa tu internet e intenta otra vez.'); return false; } di(estado); return !!S.intro; } return true; }
  catch (e) { console.warn(e.code || e); trabada = !!falla(e) && navigator.onLine; di(falla(e)); return false; }
};
const cuenta = () => DEV ? '<h2>Modo de prueba</h2><p>Lo que hagas aquí no se guarda en tu cuenta. Para volver a tu avance real, toca "Prueba" y luego "Salir del modo de prueba".</p>' : yo ? `<h2>Tu cuenta</h2><p>${esc(yo.nombre || 'Hola')}<br><span class="mut">${esc(yo.correo)}</span></p><p class="mut" role="status" id="ce">${esc(estado)}</p>${lee('nico:recuperado') ? '' : '<button class="btn sec" id="cr">Recuperar mi avance de antes</button>'}<button class="btn sec" id="cs">Cerrar sesión</button><button class="liga" id="cb">Borrar mi cuenta</button>`
  : `<h2>Tu cuenta</h2><p>${lee(SESION) ? 'Conectando con tu cuenta. Tu avance se guarda en este teléfono mientras tanto.' : 'Entra con Google para no perder tu avance.'}</p>${lee(SESION) ? '' : '<button class="btn" id="cg">Entrar con Google</button>'}<p class="mut" role="status" id="ce"></p>`;
// Avance de antes del reinicio: el de este teléfono y el que estaba en la nube, sea cual sea la cuenta de ahora.
const deAntes = () => { try { const v = JSON.parse(lee('cruce:v1') || 'null'); return v?.xp ? v : null; } catch { return null; } };
const recuperar = async (di) => {
  di('Buscando…'); let nube = null; try { nube = yo && await Nube.anterior(); } catch {}
  const viejos = [deAntes(), nube].filter(v => v?.xp); if (!viejos.length) return di('No hay avance de antes en este teléfono ni en esta cuenta. Ábrelo donde usabas Nico: el mismo teléfono y el mismo navegador.');
  const antes = S.xp; for (const v of viejos) { const o = { ...fresh(), ...v, t: 1, era: 2, perfil: null, curso: S.curso }; if (typeof v.skip === 'number') { o.skips = { ...fresh().skips, us: v.skip }; delete o.skip; } const p = S.perfil, m = unir(S, o); load({ ...m, perfil: p, curso: S.curso, goal: S.goal, modo: S.modo, intro: 1 }); }
  pon('nico:recuperado', '1'); save(); render(); await sinc(); $('#ce') && ($('#ce').textContent = `Listo, recuperaste tu avance: de ${antes} a ${S.xp} puntos.`);
};
const pinta = () => {
  const c = $('#cuenta'); if (!c) return; c.innerHTML = cuenta(); const di = t => { if ($('#ce')) $('#ce').textContent = t; };
  if ($('#cg')) $('#cg').onclick = async () => { if (await entrar(di)) pinta(); };
  if ($('#cr')) $('#cr').onclick = () => recuperar(di);
  if ($('#cs')) $('#cs').onclick = async () => { if (!await sinc()) return di('Conéctate a internet antes de cerrar sesión, para no perder lo último.'); if (!await quitaAviso()) return di('No se pudieron quitar los avisos de este teléfono. Inténtalo otra vez.'); await Nube.salir(); TORNEO.olvida(); VECINOS.olvida(); TANQUE.olvida(); FOTO.olvida(); yo = null; AM = { L: null, t: 0, mal: '' }; pon(SESION); puerta(); };
  if ($('#cb')) $('#cb').onclick = () => { sheet(`<div><h2>¿Borrar tu cuenta?</h2><p>Se borran tu perfil, tu correo y todo tu avance, en la nube y en este teléfono. No se puede deshacer.</p><p class="mut">Google puede pedirte que elijas esta cuenta otra vez: ${esc(yo.correo)}. Si solo quieres usar otro correo, mejor toca "Cerrar sesión" y entra con el otro.</p></div><p role="status" id="bm" class="mut"></p><button class="btn" id="bs">Borrar mi cuenta</button><button class="btn sec" id="bn">Cancelar</button>`); Nube.alista?.().catch(() => {}); $('#bn').onclick = closeSheet; $('#bs').onclick = async () => { let ya = false; clearTimeout(reloj); $('#bs').disabled = true; $('#bm').textContent = 'Confirmando que eres tú…'; try { await Nube.confirma?.(); ya = true; await quitaAviso(); const miUid = yo.uid; $('#bm').textContent = 'Borrando…'; await Nube.borrar((S.grupos || []).map(g => g.c), S.cod, S.salones); TORNEO.olvida(); VECINOS.olvida(); TANQUE.olvida(); FOTO.olvida(); yo = null; pon('nico:resto:' + miUid); pon(DUENO); pon(SESION); pon('cruce:v1'); load(fresh()); guarda(); closeSheet(); puerta(); } catch (e) { $('#bs').disabled = false; console.error(e); const k = e?.code || e?.name || ''; $('#bm').textContent = /closed|cancelled/.test(k) ? 'No se borró nada: se cerró la ventana de Google.' : k === 'auth/requires-recent-login' ? 'Google pide que confirmes otra vez que eres tú. Vuelve a tocar el botón.' : FALLA[k] || (ya ? `No se terminó de borrar. Revisa tu internet y toca el botón otra vez. (${k})` : `Google no pudo confirmar que eres tú. Intenta otra vez. (${k})`); } }; };
};
// Si ya había sesión en este teléfono, la recupera sin estorbar el arranque (también sin internet).
const recupera = () => { if (lee(SESION)) cargaNube().then(N => N.alCambiar(u => { const era = yo?.uid; yo = u; if (!u) { if (lee(SESION)) { pon(SESION); if (!R) puerta(); } } else if (era !== u.uid && !ocupada) sinc(); })).catch(() => {}); };
// Entrada. En un teléfono nuevo se puede empezar sin cuenta; se pide al terminar la primera lección (pideCuenta). Si aquí ya hubo una cuenta, hay que entrar: el avance guardado es de alguien. Si Google falla por algo técnico se puede seguir por esta vez.
const puerta = () => {
  trabada = false; closeSheet(); tapa(); const nuevo = !lee(DUENO) && !S.xp;
  stage.innerHTML = `<div class="bar"></div><div class="body"><div class="hola"><div class="cielo">${bot('saluda')}</div><h1>Hola, soy Nico</h1><p>Te enseño comercio exterior desde cero, con lecciones cortas. ${nuevo ? 'La primera dura unos cinco minutos.' : 'Entra para guardar tu avance y hacer tu perfil.'}</p></div></div><div class="foot"><div>${nuevo ? '<button class="btn" id="pn">Empezar</button><button class="btn sec" id="pg">Ya tengo cuenta</button>' : '<button class="btn" id="pg">Entrar con Google</button>'}<p class="mut" id="pm" role="status"></p><a class="liga" href="aviso.html">Qué datos guardamos</a></div></div>`;
  const pasa = () => { if (S.intro) { abierta = null; tab = 'ruta'; quit(); window.scrollTo(0, 0); } else bienvenida(); };
  if ($('#pn')) $('#pn').onclick = () => { pon(INVITADO, '1'); pasa(); };
  $('#pg').onclick = async () => { const b = $('#pg'); b.disabled = true; const ok = await entrar(t => { if ($('#pm')) $('#pm').textContent = t; }); if (ok) return pasa(); b.disabled = false; if (trabada && !$('#pi') && !$('#pn')) { $('#pm').insertAdjacentHTML('afterend', '<button class="btn sec" id="pi">Seguir sin cuenta por ahora</button>'); $('#pi').onclick = pasa; } };
};
// lo que tapa toda la pantalla lleva el color del fondo también en la barra del teléfono, no el de la pestaña de atrás
const barra = () => { document.documentElement.style.backgroundColor = document.body.style.backgroundColor = ''; const m = document.querySelector('meta[name=theme-color]'); if (m) { const n = m.cloneNode(); n.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); m.replaceWith(n); } };
const tapa = () => { if (R) quit(); fueraChat?.(); barra(); stage.hidden = false; stageY = 0; document.body.dataset.modo = 'leccion'; $('#view').hidden = $('#top').hidden = $('#tabs').hidden = true; };
addEventListener('online', () => { if (yo) sinc(); else recupera(); });

/* ---------- hojas ---------- */
let opener;
const sheet = (html) => {
  const s = $('#sheet'); if (s.hidden || !opener) opener = document.activeElement;
  s._n = (s._n || 0) + 1; s.getAnimations?.().forEach(a => a.cancel()); s.inert = false;
  s.innerHTML = `<div role="dialog" aria-modal="true" tabindex="-1"><i class="asa" aria-hidden="true"></i>${html}</div>`; s.hidden = false; s.onclick = e => { if (e.target === s) closeSheet(); };
  const d = s.firstChild; A.hoja(d, true); A.jala(d, closeSheet); d.focus({ preventScroll: true });
};
const closeSheet = () => {
  const s = $('#sheet'), n = s._n; $('#cu')?.classList.remove('abierto'); calla(); if (s.hidden || s.inert) return;
  const a = s.firstChild && A.hoja(s.firstChild, false), fin = () => { if (s._n === n) { s.hidden = true; s.inert = false; s.getAnimations?.().forEach(x => x.cancel()); } };
  s.inert = true; a ? a.onfinish = fin : fin(); opener?.isConnected && opener.focus(); opener = null;
};
const toda = (u) => CLASES[u.id] ? `<details class="relee"><summary>Volver a leer la clase completa</summary>${CLASES[u.id].flat().map(s => `<section><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p><p class="mut">Ejemplo: ${esc(s[2])}</p></section>`).join('')}</details>` : '';
const guide = (ui) => { const u = CURSO[ui]; sheet(es() ? `<div><p class="mut">Apuntes</p><h2>${esc(u.title)}</h2></div>` + u.guide.map(g => `<section><h3>${esc(g[0])}</h3><p>${esc(g[1])}</p></section>`).join('') + toda(u) + '<button class="btn" id="ok">Listo</button>' : `<div><p class="mut">Apuntes. Primero léelo en inglés.</p><h2>${esc(u.en)}</h2></div>` + u.guide.map(g => `<section><h3>${esc(g[0])}</h3><p>${esc(g[1])}</p><div class="hear">${sayBtn(g[1])}<details><summary>Ver en español</summary><p>${esc(g[2])}</p></details></div></section>`).join('') + toda(u) + '<button class="btn" id="ok">Listo</button>'); $('#ok').onclick = closeSheet; PLAN.lee(ui); };
const PARTES = [['ruta', 'Ruta', 'Tus lecciones en orden. Cada unidad tiene siete y termina con un examen.'], ['repaso', 'Repaso', 'Lo que ya viste regresa antes de que se te olvide.'], ['casos', 'Casos', 'Práctica libre: clasifica productos y calcula lo que se paga.'], ['palabras', 'Consulta', 'Los conceptos del curso con buscador. En México, también la tarifa completa y el dólar del día.'], ['yo', 'Perfil', 'Tu cuarto: toca tus trofeos, tu camión o tu pasaporte. El engrane abre tus ajustes.']];
const partes = () => `<ul class="partes">${PARTES.map(p => `<li><span class="ic">${ic[p[0]]}</span><div><b>${p[1]}</b><p>${p[2]}</p></div></li>`).join('')}</ul>`;
const ayuda = () => { sheet(`<div><h2>Cómo se usa Nico</h2><p>Haz una lección al día. Con eso avanzas y mantienes tu racha.</p></div>${partes()}<section><h3>La ciudad y el planeta</h3><p>En la ciudad, arrastra con un dedo; con dos te acercas y la giras. El botón del mundo te lleva al planeta: gíralo, acércate con dos dedos y toca Entrar en la parada que quieras.</p></section><section><h3>Tu camión</h3><p>Avanza una estación con cada lección que terminas y viaja a otra ciudad cuando pasas el examen. Mantenlo presionado para abrir su taller, o tócalo en Perfil. Las piezas se ganan con lecciones, exámenes, racha y práctica en Casos.</p></section><section><h3>El tanque de diésel</h3><p>Tienes ${TANQUE.LLENO} litros al día y cada lección nueva gasta uno. Cada día amanece lleno. Repasar, practicar, los exámenes y la primera parada de cada curso no gastan.</p></section><section><h3>Si te equivocas</h3><p>Lo corriges ahí mismo y no pierdes nada. Ese tema regresa en Repaso. Solo el examen es de un intento por pregunta, y lo puedes repetir.</p></section><section><h3>Si ya sabes un tema</h3><p>Toca "Saltar aquí" en una unidad más adelante y haz su examen de entrada.</p></section><section><h3>Atajos</h3><p>Mantén presionado cualquier botón del menú de abajo para ir directo a lo que buscas.</p></section><button class="btn sec" id="to">Ver el recorrido</button><button class="btn sec" id="tn">Ver lo nuevo</button>${enInicio() ? '' : '<button class="btn sec" id="ti">Poner a Nico en mi inicio</button>'}<section><h3>¿Por qué Nico?</h3><p>Por el NICO, el Número de Identificación Comercial. Son los dos dígitos que van después de la fracción arancelaria.</p></section><button class="btn" id="ok">Entendido</button>`); $('#ok').onclick = closeSheet; $('#to').onclick = () => recorrido(); $('#tn').onclick = novedades; if ($('#ti')) $('#ti').onclick = instala; };
const hechas = (c) => { const L = CURSOS[c].units; return [L.reduce((n, u) => n + [0, 1, 2, 3, 4, 5, 6].filter(i => S.done[u.id + '-' + i]).length, 0), L.length * 7]; };
const cursoCard = (c, on, guia) => { const [a, b] = hechas(c); return `<button class="curso ${on ? 'on' : ''}" data-c="${c}" aria-pressed="${!!on}">${flag[c]}<span>${guia && c === 'mx' ? '<u>Empieza aquí</u>' : ''}<b>${CURSOS[c].n}</b><strong>${CURSOS[c].sub}</strong><small>${CURSOS[c].d}</small>${a ? `<em>${a} de ${b} lecciones</em>` : ''}</span></button>`; };
const elegir = () => { $('#cu').classList.add('abierto'); sheet(`<div><h2>Elige tu curso</h2><p>Puedes cambiar cuando quieras. Tu avance en cada uno se guarda aparte.</p></div><div class="opts">${CLAVES.map(c => cursoCard(c, S.curso === c)).join('')}</div>${CARRERA.entrada()}`); CARRERA.conecta(); $$('#sheet .curso').forEach(b => b.onclick = () => { usar(b.dataset.c); abierta = null; save(); closeSheet(); tab = 'ruta'; render(true); }); };

/* ---------- perfil ---------- */
const FOTOS = ['inicial', ...Object.keys(D.perfiles)], TONOS = ['lav', 'ama', 'ros', 'men', 'nar', 'cielo'];
const NOMBRES = { inicial: 'Tu inicial', barco: 'Barco', avion: 'Avión', trailer: 'Tráiler', tren: 'Tren', grua: 'Grúa', contenedor: 'Contenedor', montacargas: 'Montacargas', faro: 'Faro', globo: 'Globo terráqueo', brujula: 'Brújula', ancla: 'Ancla', lav: 'Lavanda', ama: 'Amarillo', ros: 'Rosa', men: 'Menta', nar: 'Naranja', cielo: 'Azul' };
const foto = (f, n) => D.perfiles[f] || `<b class="ini">${esc([...(n || '?')][0].toUpperCase())}</b>`;
const perfil = () => ({ apodo: (yo?.nombre || '').split(' ')[0].slice(0, 20), dice: '', foto: 'barco', color: 'cielo', ...S.perfil, img: FOTO.mia() });
const avatar = (p = perfil(), c = '') => `<span class="ava ${c} t-${TONOS.includes(p.color) ? p.color : 'cielo'}" aria-hidden="true">${FOTO.sirve(p.img) ? `<img src="${p.img}" alt="" draggable="false">` : foto(p.foto, p.apodo)}</span>`;
// conFoto: en la bienvenida no se ofrece, para no alargarla
const formPerfil = (conFoto = false) => { const p = perfil(); return `<div class="ficha"><div id="pv">${avatar(p, 'gde')}</div>${conFoto ? `<div class="pfx"><button class="btn sec chico" id="pfx">${p.img ? 'Cambiar mi foto' : 'Poner mi foto'}</button><button class="btn sec chico" id="pfq" ${p.img ? '' : 'hidden'}>Quitar foto</button></div><p class="mut pfn">Tu foto la ven solo tú y tus amigos. En grupos y salones sale tu dibujo.</p><p role="status" id="pfm"></p>` : ''}<label for="pa">¿Cómo te llamamos?</label><input id="pa" maxlength="20" autocomplete="nickname" value="${esc(p.apodo)}" placeholder="Tu nombre o apodo"><label for="pd">Sobre ti <span class="mut">(opcional)</span></label><input id="pd" maxlength="60" autocomplete="off" value="${esc(p.dice)}" placeholder="Estudio comercio internacional">
  <p class="eti" id="e1">Tu dibujo</p><div class="poses t-${p.color}" role="group" aria-labelledby="e1">${FOTOS.map(x => `<button data-p="${x}" aria-label="${NOMBRES[x]}" aria-pressed="${x === p.foto}">${foto(x, p.apodo)}</button>`).join('')}</div><p class="eti" id="e2">Color</p><div class="tonos" role="group" aria-labelledby="e2">${TONOS.map(x => `<button data-k="${x}" class="t-${x}" aria-label="${NOMBRES[x]}" aria-pressed="${x === p.color}"></button>`).join('')}</div></div>`; };
// conecta el formulario y devuelve una función que guarda
const usaPerfil = () => {
  const p = perfil(); let puse = null; // puse: null si no se tocó la foto, '' si se quitó, o la imagen nueva
  const ponF = (d) => { puse = p.img = d; $('#pfq').hidden = !d; $('#pfx').textContent = d ? 'Cambiar mi foto' : 'Poner mi foto'; ve(); };
  const marca = (s, k, v) => $$(s).forEach(b => b.setAttribute('aria-pressed', b.dataset[k] === v)), ve = () => { $('#pv').innerHTML = avatar(p, 'gde'); A.brinca($('#pv .ava')); };
  if ($('#pfx')) { $('#pfx').onclick = async () => { $('#pfm').textContent = ''; try { const d = await FOTO.elige(); if (d && $('#pfx')) ponF(d); } catch (e) { if ($('#pfm')) $('#pfm').textContent = e.message; } }; $('#pfq').onclick = () => ponF(''); }
  $$('.poses button').forEach(b => b.onclick = () => { p.foto = b.dataset.p; marca('.poses button', 'p', p.foto); ve(); });
  $('#pa').oninput = () => { p.apodo = $('#pa').value.trim(); $('.poses [data-p=inicial]').innerHTML = foto('inicial', p.apodo); if (p.foto === 'inicial') $('#pv').innerHTML = avatar(p, 'gde'); };
  $$('.tonos button').forEach(b => b.onclick = () => { p.color = b.dataset.k; marca('.tonos button', 'k', p.color); $('.poses').className = 'poses t-' + p.color; ve(); });
  return () => { const n = $('#pa').value.trim().replace(/\s+/g, ' '); if (!n) { A.sacude($('#pa')); $('#pa').focus(); return false; } S.perfil = { apodo: n, dice: $('#pd').value.trim(), foto: p.foto, color: p.color, desde: S.perfil?.desde || key(), ft: puse === null ? S.perfil?.ft || 0 : puse ? FOTO.pon(puse) : FOTO.borra(), t: Date.now() }; save(); return true; };
};
const editar = () => { sheet(`<h2>Tu perfil</h2>${formPerfil(true)}<button class="btn" id="pk">Guardar</button>`); const g = usaPerfil(); $('#pk').onclick = () => { if (g()) { closeSheet(); render(); } }; };
const NIVEL = [[0, 'Aprendiz'], [100, 'Auxiliar'], [300, 'Clasificador'], [700, 'Especialista'], [1500, 'Experto en tarifa'], [3000, 'Leyenda del puerto']];
const LOGROS = () => { const d = Object.keys(S.done), ex = d.filter(k => k.endsWith('-6')).length, firmes = Object.values(S.words).filter(w => w.b >= 3).length; return [['ruta', 'Primer paso', 'Haz 1 lección', d.length, 1], ['fuego', 'Constante', 'Racha de 7 días', S.best, 7], ['ok', 'Aprobado', 'Pasa 1 examen', ex, 1], ['etiqueta', 'Ojo de lupa', 'Clasifica 10 productos', S.clas || 0, 10], ['foco', 'Buena memoria', '30 conceptos firmes', firmes, 30], ['pesos', 'Buenas cuentas', 'Resuelve 5 cálculos', (S.imp || 0) + S.casos, 5], ['palabras', 'Con la ley en la mano', 'Practica artículos 5 veces', S.arts || 0, 5], ['chat', 'Buen criterio', 'Resuelve 5 casos', S.leyes || 0, 5], ['sello', 'Todo en orden', 'Llena 3 pedimentos', S.peds || 0, 3]]; };

/* ---------- bienvenida ---------- */
const bienvenida = () => {
  const VIAJE = () => ['', 'Siguiente']; // la escena animada: js/intro.js
  let ver = false, vj = null, sale = null, p = 0, c = S.intro ? S.curso : 'mx', g = S.goal, guardaP, pr = S.prod || 'termo', ub = 0; const nueva1 = !S.intro;
  const pag = [
    ...(S.intro ? [() => [`<div class="cielo">${bot('saluda')}</div><h1>Hola, soy Nico</h1><p>Te enseño comercio exterior desde cero, con lecciones cortas para entender cómo entra y sale la mercancía de un país: qué código le toca, cuánto paga y qué papeles lleva.</p>`, 'Siguiente']] : []),
    () => [`<h1>Haz tu perfil</h1><p>Lo puedes cambiar cuando quieras.</p>${formPerfil()}`, 'Siguiente'],
    () => [`<h1>¿Qué quieres aprender?</h1><p>Lo puedes cambiar cuando quieras.</p><div class="opts">${CLAVES.map(x => cursoCard(x, c === x, 1)).join('')}</div>`, 'Siguiente'],
    () => [`<h1>Elige tu primera carga</h1><p>Va a viajar contigo de la fábrica a tu tienda. Las clases se cuentan con ella.</p>${elenco(pr)}`, 'Me la llevo'],
    VIAJE,
    () => [`<h1>Una fácil para calentar</h1><p>${PRODUCTOS.llena('Compras {mil} {p} en China y {los} traes a México.', pr)} ¿Qué estás haciendo?</p><div class="opts"><button class="opt cal">Importar</button><button class="opt cal">Exportar</button></div><p id="cx" role="status"></p>`, 'Siguiente'],
    ...(nueva1 ? [() => [`<h1>¿Por dónde empiezas?</h1><p>Si ya llevaste la materia, te puedo ubicar más adelante.</p><div class="opts"><button class="opt meta ubi" data-ub="0" aria-pressed="${!ub}"><b>Desde cero</b><span>Te explico todo, paso a paso</span></button><button class="opt meta ubi" data-ub="1" aria-pressed="${!!ub}"><b>Ya sé algo</b><span>8 preguntas y te digo dónde empezar</span></button></div>`, 'Siguiente']] : []),
    () => [`<h1>¿Cuánto quieres practicar al día?</h1><p>Una lección da de 10 a 15 puntos y dura unos cinco minutos.</p><div class="opts">${[[15, 'Tranquilo', '1 lección al día'], [30, 'Constante', '2 lecciones al día'], [50, 'Intenso', '4 lecciones al día']].map(([v, t, d]) => `<button class="opt meta" data-g="${v}" aria-pressed="${g === v}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`, 'Empezar'],
    ...(nueva1 ? [() => { const u = CURSOS[c].units[0]; return [`${PLANETA.pinta({ curso: c, paradas: paradasDe(c, 1), act: 0, sig: 0, hechas: Array(7).fill(false), corto: 1, cria: PRODUCTOS.dibuja(pr, 0), hora: new Date().getHours() })}<h1>${ub ? 'Primero veo cuánto sabes' : `Tu primera parada: ${esc(u.place)}`}</h1><p>${ub ? 'Son 8 preguntas, de fácil a difícil. Si no sabes una, elige "No lo sé". Al final te digo en qué parada empezar.' : 'Cada ciudad tiene 7 lecciones. Haz las 7 y tu carga viaja a la siguiente. Gira el mundo con el dedo para ver tu ruta.'}</p>`, ub ? 'Hacer las 8 preguntas' : 'Empezar mi primera lección']; }] : [])
  ];
  const puntos = (i) => { const k = pag.indexOf(VIAJE), n = p < k ? p : p === k ? k + i : p + 4, T = pag.length + 4; return `<div class="puntos" role="img" aria-label="Paso ${n + 1} de ${T}">${Array.from({ length: T }, (_, x) => `<i class="${x <= n ? 'on' : ''}"></i>`).join('')}</div>`; };
  const pinta = (dir = 0) => {
    vj?.fin(); vj = null; const enV = pag[p] === VIAJE, [h, b] = pag[p]();
    // como en iPhone: la página que se va se queda atrás mientras la nueva llega encima
    const va = dir && !A.calm.matches && $('.body', stage), y = va && va.scrollTop, copia = va && va.cloneNode(true); if (copia) { copia.className = 'body seva'; copia.inert = true; copia.setAttribute('aria-hidden', 'true'); copia.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); }
    stage.innerHTML = `<div class="bar">${p ? `<button id="atras" aria-label="Atrás">${ic.volver}</button>` : '<i></i>'}${puntos(0)}${enV ? '<button id="salta">Saltar</button>' : '<i></i>'}</div><div class="body ${enV ? 'conv' : ''}"><div class="hola">${h}</div></div><div class="foot"><div><button class="btn" id="sig">${b}</button></div></div>`;
    guardaP = $('.ficha', stage) && usaPerfil();
    if ($('#atras')) $('#atras').onclick = () => { if (vj?.atras()) return; p--; pinta(-1); };
    if (enV) { const P = PRODUCTOS.P[pr]; vj = INTRO($('.hola', stage), { prod: pr, nombre: P.nombre, curso: c, unidades: CURSOS[c].units, codigo: [P.f, P.tasa], desde: sale, alMover: i => { const e = $('.puntos', stage); if (e) e.outerHTML = puntos(i); } }); $('#salta').onclick = () => { p++; pinta(1); }; } sale = null;
    A.escalon($$('.hola .opts>*,.hola .partes li'), 56);
    $$('.curso', stage).forEach(x => x.onclick = () => { c = x.dataset.c; $$('.curso', stage).forEach(y => { y.classList.toggle('on', y === x); y.setAttribute('aria-pressed', y === x); }); });
    $$('.cal', stage).forEach((x, i) => x.onclick = () => { if ($('.cal.ok', stage)) return; if (i) { x.classList.add('no'); A.sacude(x); $('#cx').textContent = 'Casi. Exportar es sacar. Aquí la mercancía entra: prueba la otra.'; } else { x.classList.add('ok'); A.brinca(x); ding(true); A.lluvia(stage, 14); $('#cx').textContent = '¡Eso! Entra al país, así que es importar. Ya sabes tu primer concepto.'; } });
    if ($('.elenco', stage)) usaElenco(pr, k => pr = k);
    $$('.ubi', stage).forEach(x => x.onclick = () => { ub = +x.dataset.ub; $$('.ubi', stage).forEach(y => y.setAttribute('aria-pressed', y === x)); });
    $$('.meta:not(.ubi)', stage).forEach(x => x.onclick = () => { g = +x.dataset.g; $$('.meta', stage).forEach(y => y.setAttribute('aria-pressed', y === x)); });
    $('#sig').onclick = () => { if (vj?.sig()) return; if (guardaP && !guardaP()) return; sale = $('.carta[aria-pressed=true] .cria', stage)?.getBoundingClientRect(); if (++p < pag.length) return pinta(1); vj?.fin(); S.intro = 1; S.goal = g; if (S.prod !== pr) ponProd(pr, ''); usar(c); save(); abierta = null; tab = 'ruta'; quit(); window.scrollTo(0, 0); const sigue = () => { if (lee('nico:tour')) { pista(); invitado(); } else recorrido(); }; if (ver) return sigue(); if (ub) return ubicacion(sigue); if (nueva1) return play(0, 0); sigue(); }; // el recorrido sale al terminar esa lección
    const ver0 = nueva1 && p === pag.length - 1; if (ver0) { PLANETA.usa(stage, { ir: () => $('#sig')?.click(), rotulo: (k, i) => k === 'parada' ? `<b>${esc(CURSOS[c].units[i].place)}</b><small>${esc(CURSOS[c].units[i].title)}</small>` : `<b>${CURSOS[c].stops[i][1]}</b><small>Lección ${i + 1} de 7</small>` }); $('#sig').insertAdjacentHTML('afterend', '<button class="btn sec" id="vapp">Primero ver la app</button>'); $('#vapp').onclick = () => { ver = true; $('#sig').click(); }; }
    if (copia) { stage.append(copia); copia.scrollTop = y; const o = { duration: 460, easing: 'cubic-bezier(.32,.72,0,1)' }; (A.go(copia, [{ transform: 'none', opacity: 1 }, { transform: `translateX(${dir * -30}%)`, opacity: 0 }], { ...o, fill: 'forwards' }) || {}).onfinish = () => copia.remove(); if (!enV) A.go($('.body', stage), [{ transform: `translateX(${dir * 100}%)` }, { transform: 'none' }], o); }
  };
  tapa(); pinta();
};

/* ---------- tu carga: el producto elegido, que crece con el viaje ---------- */
const prod = () => PRODUCTOS.P[S.prod] || PRODUCTOS.P.termo, mote = () => S.mote || prod().nombre;
const pasadas = (c = S.curso) => CURSOS[c].units.filter(u => S.done[u.id + '-6']).length;
const cria = (cls = '', e = PRODUCTOS.etapa(pasadas(), CURSO.length)) => PRODUCTOS.dibuja(S.prod || 'termo', e, cls);
const barras = (t, n) => `<div class="stat"><span>${t}</span><i role="img" aria-label="${n} de 5">${[1, 2, 3, 4, 5].map(i => `<b class="${i <= n ? 'on' : ''}"></b>`).join('')}</i></div>`;
const elenco = (id) => `<div class="elenco" role="group" aria-label="Productos">${ALBUM.elenco(id).map(([k, p]) => `<button class="carta t-${p.color}" data-prod="${k}" aria-pressed="${k === id}">${PRODUCTOS.dibuja(k)}<b>${p.nombre}</b><small>${p.n}</small></button>`).join('')}</div><div class="fichap" id="fichap"></div>`;
const usaElenco = (id, alElegir) => {
  const ve = (k, mueve) => { id = k; const p = PRODUCTOS.P[k]; $$('[data-prod]').forEach(b => b.setAttribute('aria-pressed', b.dataset.prod === k)); $('#fichap').innerHTML = `<div class="pie"><h3>${p.nombre}</h3><span class="t-${p.color}">${p.tipo}</span></div><p>${p.dato}</p>${barras('Reto al clasificar', p.reto)}${barras('Cuidado al moverlo', p.cuida)}<div class="stat"><span>Arancel general</span><strong>${p.tasa}%</strong></div>`; if (mueve) { A.brinca($(`[data-prod=${k}] .cria`)); A.go($('#fichap'), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 180 }); } alElegir?.(k); };
  $$('[data-prod]').forEach(b => b.onclick = () => ve(b.dataset.prod, 1)); ve(id); return () => id;
};
const ponProd = (id, m) => { S.prod = id; S.mote = (m || '').trim().slice(0, 12); save(); load(S); };
const elegirCarga = () => {
  sheet(`<div><h2>${S.prod ? 'Cambia tu carga' : 'Elige tu primera carga'}</h2><p>Va a viajar contigo: las clases, el mapa y los pedimentos se cuentan con ella. ${S.prod ? 'Tu avance no cambia.' : 'La puedes cambiar después.'}</p></div>${elenco(S.prod || 'termo')}<label for="mo">Ponle nombre <span class="mut">(opcional)</span></label><input type="text" id="mo" maxlength="12" autocomplete="off"><button class="btn" id="ek"></button>`);
  const pon2 = (k) => { const p = PRODUCTOS.P[k]; $('#ek').textContent = `Me llevo a ${p.nombre}`; $('#mo').placeholder = p.nombre; }, cual = usaElenco(S.prod || 'termo', pon2); $('#mo').value = S.mote || '';
  $('#ek').onclick = () => { ponProd(cual(), $('#mo').value); closeSheet(); render(); };
};
const cartaCarga = () => { const e = PRODUCTOS.etapa(pasadas(), CURSO.length); return `<section class="card micarga"><button class="esc t-${prod().color}" id="alb" aria-label="Abrir el álbum de cargas">${cria()}</button><div><h2>${esc(mote())}</h2><p>${prod().n}. ${PRODUCTOS.ETAPAS[e]}.</p><p class="mut">Álbum: ${ALBUM.cuantas()} de ${ALBUM.total}</p><button class="btn sec chico" id="camb">Cambiar</button></div></section>`; };
// El mapa: una parada por unidad. La carga está en la primera que no has terminado.
// paradas del planeta: cómo se llega a cada una. Sin dato: camión si está cerca, avión si está lejos
const VIA = { m5: 'barco', m6: 'barco', m7: 'barco', m9: 'barco', u3: 'barco' };
const paradasDe = (c, nueva) => CURSOS[c].units.map(u => ({ lugar: u.place, ok: !nueva && !!S.done[u.id + '-6'], via: VIA[u.id] || '' }));
const viaje = () => {
  const N = CURSO.length, W = 92, h = here(), act = h ? h[0] : N - 1, X = i => 46 + i * W, Y = i => i % 2 ? 112 : 82, tramo = (a, b) => { let d = `M${X(a)} ${Y(a)}`; for (let i = a + 1; i <= b; i++) d += `C${X(i) - W / 2} ${Y(i - 1)} ${X(i) - W / 2} ${Y(i)} ${X(i)} ${Y(i)}`; return d; };
  return `<section class="mapa"><div class="mcab"><h2>El viaje de ${esc(mote())}</h2><p><b>Parada ${act + 1} de ${N}: ${esc(CURSO[act].place)}.</b> ${esc(CURSO[act].por)}</p></div>
    <div class="via" id="via" role="region" tabindex="0" aria-label="Mapa del viaje, se desliza"><div style="width:${N * W}px"><svg width="${N * W}" height="184" aria-hidden="true"><path d="${tramo(0, N - 1)}" class="falta"/>${act ? `<path d="${tramo(0, act)}" class="hecho"/>` : ''}</svg>
    ${CURSO.map((u, i) => { const p = !!S.done[lid(i, 6)]; return `<button class="par ${p ? 'ya' : i === act ? 'aqui' : ''}" style="left:${X(i)}px;top:${Y(i)}px" data-par="${i}" aria-label="Parada ${i + 1}, ${esc(u.place)}${p ? ', lista' : i === act ? ', estás aquí' : ''}"><i>${p ? ic.ok : i + 1}</i><small>${esc(u.place)}</small></button>`; }).join('')}<div class="movil" style="left:${X(act)}px;top:${Y(act)}px">${cria('mini-c')}</div></div></div></section>`;
};
const verParada = (i) => { const u = CURSO[i], p = S.done[lid(i, 6)]; sheet(`<div><p class="mut">Parada ${i + 1} de ${CURSO.length}</p><h2>${esc(u.place)}</h2><p>${esc(u.por)}</p></div><div class="card"><h3>Aquí aprendes: ${esc(low(u.title))}</h3><p>${esc(u.goal)}</p><p class="mut">${p ? `Examen aprobado con ${p}%.` : open(i) ? 'Pasa su examen para que tu carga avance.' : 'Se abre cuando pases la parada anterior.'}</p></div>${VECINOS.enParada(i)}${PASAPORTE.boton(u.id)}${$('.hero .mq:not(.sin)') ? '<button class="btn" id="enp">Entrar a la ciudad</button>' : ''}<button class="btn ${$('.hero .mq:not(.sin)') ? 'sec' : ''}" id="irp">Ir a esta unidad</button>`); if ($('#enp')) $('#enp').onclick = () => { closeSheet(); window.scrollTo({ top: 0 }); PLANETA.entra(i); }; $('#irp').onclick = () => { closeSheet(); abierta = i; render(); $(`[data-u="${i}"]`)?.scrollIntoView({ block: 'start', behavior: A.calm.matches ? 'auto' : 'smooth' }); }; };

/* ---------- examen como en la escuela: sin pistas y con calificación al final ---------- */
const reloja = (seg) => { const fin = Date.now() + seg * 1000, pinta2 = () => { if (!R) return; const m = Math.max(0, seg); R.clock = `${m / 60 | 0}:${String(m % 60).padStart(2, '0')}`; const c = $('.bar strong'); if (c) c.textContent = R.clock; }; pinta2(); const t = setInterval(() => { if (!R || R.over) return clearInterval(t); seg = Math.ceil((fin - Date.now()) / 1000); pinta2(); if (seg <= 0) { clearInterval(t); R.tarde = true; finish(); } }, 1000); return () => clearInterval(t); };
const calif = () => { const U = {}; for (const x of R.q) if (x.ui !== undefined) (U[x.ui] ||= { n: 0, ok: 0 }).n++; for (const l of R.log || []) if (l.ok && l.x.ui !== undefined) U[l.x.ui].ok++; return U; };
const hojaRespuestas = (L) => { sheet(`<div><h2>Tus respuestas</h2></div><ol class="resp">${L.map(l => `<li class="${l.ok ? 'si' : ''}"><p>${esc(l.x.phrase || l.x.big || l.x.h)}</p>${l.ok ? `<b>${ic.ok}${esc(l.x.a)}</b>` : `${l.mia ? `<s>${esc(l.mia)}</s>` : '<small class="mut">Sin contestar</small>'}<b>${esc(l.x.a)}</b>${l.x.why ? `<small>${esc(l.x.why)}</small>` : ''}`}</li>`).join('')}</ol><button class="btn" id="ok">Listo</button>`); $('#ok').onclick = closeSheet; PORQUE.lista(L); };
const escuela = () => {
  if (!TANQUE.dejaExamen()) return TANQUE.vende('examen');
  const abiertas = CURSO.map((_, i) => i).filter(open), marca = new Set(abiertas.filter(i => STOPS.some((_, n) => S.done[lid(i, n)]))); if (!marca.size) marca.add(0); let n = 10, m = 10;
  const chips = (k, L, v) => `<div class="fichas" role="group" aria-label="${k === 'np' ? 'Preguntas' : 'Tiempo'}">${L.map(([x, t]) => `<button data-${k}="${x}" aria-pressed="${x === v}">${t}</button>`).join('')}</div>`;
  sheet(`<div><h2>Examen como en la escuela</h2><p>Sin pistas ni segunda oportunidad. Al final ves tu calificación, tus errores y qué estudiar.</p></div><div><h3>Temas</h3><div class="temas">${CURSO.map((u, i) => `<label><input type="checkbox" data-tema="${i}" ${marca.has(i) ? 'checked' : ''}><span>${i + 1}. ${esc(u.title)}</span></label>`).join('')}</div></div><div><h3>Preguntas</h3>${chips('np', [[10, '10'], [20, '20'], [30, '30']], n)}</div><div><h3>Tiempo</h3>${chips('nt', [[0, 'Sin límite'], [10, '10 min'], [20, '20 min'], [40, '40 min']], m)}</div><button class="btn" id="ee">Empezar examen</button>`);
  const grupo = (k, f) => $$(`[data-${k}]`).forEach(b => b.onclick = () => { $$(`[data-${k}]`).forEach(z => z.setAttribute('aria-pressed', z === b)); f(+b.dataset[k]); }); grupo('np', v => n = v); grupo('nt', v => m = v);
  $$('[data-tema]').forEach(c => c.onchange = () => { c.checked ? marca.add(+c.dataset.tema) : marca.delete(+c.dataset.tema); $('#ee').disabled = !marca.size; });
  $('#ee').onclick = () => { closeSheet(); hacerExamen([...marca].sort((x, y) => x - y), n, m); };
};
// Reparte las preguntas parejo entre los temas y no repite ninguna
const preguntas = (uis, n) => { const id = x => (x.phrase || x.big || x.h) + '|' + x.a, vistas = new Set(), pila = uis.map(ui => mix(Array.from({ length: 9 }, () => exam([ui], 14)).flat().filter(x => !['listen', 'speak'].includes(x.k) && !x.audio)).map(x => ({ ...x, ui }))), q = []; for (let v = 0; q.length < n && v < 60; v++) for (const p of pila) { let x; while ((x = p.shift()) && vistas.has(id(x))); if (x && q.length < n) { vistas.add(id(x)); q.push(x); } } return mix(q); };
const hacerExamen = (uis, n, min) => {
  const q = preguntas(uis, n);
  start({ q, exam: true, mudo: true, log: [], xp: 20, final: () => {
    const U = calif(), tot = R.q.length, ok = R.log.filter(l => l.ok).length, pct = Math.round(100 * ok / tot), pass = pct >= 80, mal = Object.entries(U).filter(([, v]) => v.ok / v.n < .8).sort((x, y) => x[1].ok / x[1].n - y[1].ok / y[1].n), L = [...R.log, ...R.q.slice(R.log.length).map(x => ({ x, ok: false }))], xp = Math.max(3, ok); earn(xp); S.exs = [{ c: S.curso, p: pct, n: tot, d: key() }, ...(S.exs || [])].slice(0, 10); const sal = SALON.examen(pct); save();
    frame(`<div class="fin">${bot(pass ? 'trofeo' : 'piensa')}<h2>Sacaste ${(pct / 10).toFixed(1).replace('.0', '')}</h2><p>${ok} de ${tot} correctas.${R.tarde ? ' Se acabó el tiempo.' : ''} +${xp} puntos.</p>${sal}<div class="card porT"><h3>Por tema</h3>${Object.entries(U).map(([i, v]) => `<div><span>${esc(CURSO[i].title)}</span><b>${v.ok}/${v.n}</b><div class="meter"><i style="width:${100 * v.ok / v.n}%"></i></div></div>`).join('')}</div>${mal.length ? `<div class="card porT"><h3>Qué estudiar primero</h3>${mal.slice(0, 3).map(([i]) => `<button class="btn sec chico" data-est="${i}">${esc(CURSO[i].title)}</button>`).join('')}</div>` : '<p>Dominas estos temas.</p>'}</div>`, '<div class="two"><button class="btn sec" id="vr">Ver respuestas</button><button class="btn" id="go">Terminar</button></div>', 1);
    $('#go').onclick = quit; $('#vr').onclick = () => hojaRespuestas(L); $$('[data-est]').forEach(b => b.onclick = () => { const i = +b.dataset.est; quit(); guide(i); }); if (pass) A.lluvia(stage, 44);
  } }); if (min) R.stop = reloja(min * 60);
};

/* ---------- examen de ubicación: dónde te conviene empezar ---------- */
const NOSE = 'No lo sé';
const ubicacion = (luego) => {
  const N = CURSO.length, nivel = i => Math.min(N - 1, Math.floor(i * N / 4)), q = [0, 1, 2, 3].flatMap(v => { const a = nivel(v), b = Math.max(a + 1, v === 3 ? N : nivel(v + 1)), uis = take([...Array(b - a)].map((_, i) => a + i), 2); return [0, 1].map(j => { const ui = uis[j] ?? uis[0], W = take(WORDS.filter(w => w.ui === ui), 1)[0], x = j ? (es() ? M.d2t(W) : mk.en2es(W)) : mk.quiz(take(CURSO[ui].quiz, 1)[0]); return { ...x, w: undefined, o: [...x.o, NOSE], v, h: x.h }; }); });
  start({ q, exam: true, mudo: true, log: [], stop: () => setTimeout(() => luego?.()), final: () => {
    const cae = [0, 1, 2, 3].find(v => R.log.some(l => l.x.v === v && !l.ok)), ui = nivel(cae ?? 3); S.skips[S.curso] = Math.max(S.skips[S.curso] || 0, ui); S.ubic = { ...S.ubic, [S.curso]: key() }; abierta = null; earn(5); save();
    frame(`<div class="fin">${bot(ui ? 'wow' : 'ok')}<h2>${ui ? `Empiezas en la parada ${ui + 1}` : 'Empiezas desde el principio'}</h2><p>${ui ? `${esc(CURSO[ui].place)}: ${esc(low(CURSO[ui].title))}. Lo anterior queda abierto por si quieres repasarlo.` : 'Es lo mejor: te explico todo paso a paso, desde cero.'}</p><p class="mut">Acertaste ${R.log.filter(l => l.ok).length} de 8.</p></div>`, '<button class="btn" id="go">Ver mi ruta</button>', 1); $('#go').onclick = () => { quit(); window.scrollTo(0, 0); };
  } });
};

/* ---------- reto: las mismas 10 preguntas para todos, mandadas por el chat ---------- */
// ::reto|id|curso|semilla|unidades|aciertos|segundos. La semilla arma las mismas preguntas en cada teléfono.
const conSemilla = (s, f) => { const r = Math.random; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; try { return f(); } finally { Math.random = r; } };
const leeReto = (x) => { const m = /^::reto\|([a-z0-9]{4,12})\|(\w+)\|(\d{1,9})\|(\d{1,2})\|(\d{1,2})\|(\d{1,5})$/.exec(x); return m && CLAVES.includes(m[2]) && +m[5] <= 10 && +m[4] >= 1 && +m[4] <= CURSOS[m[2]].units.length ? { id: m[1], c: m[2], s: +m[3], u: +m[4], ok: +m[5], t: +m[6] } : null; };
const jugarReto = (o, manda, luego) => {
  const mio = S.curso; usar(o.c);
  const q = conSemilla(o.s, () => { const L = []; for (let i = 0; i < 10; i++) { const ui = Math.floor(Math.random() * o.u), u = CURSO[ui], W = WORDS.filter(w => w.ui === ui); let x, v = 0; do { const k = v > 9 ? 1 : i % 3; x = k === 0 ? mk.quiz(take(u.quiz, 1)[0]) : k === 1 ? (es() ? M.d2t : mk.en2es)(take(W, 1)[0]) : es() ? M.t2d(take(W, 1)[0]) : mk.es2en(take(W, 1)[0]); } while (L.some(y => (y.phrase || y.big) === (x.phrase || x.big)) && v++ < 40); L.push({ ...x, w: undefined }); } return L; }), t0 = Date.now();
  start({ q, exam: true, mudo: true, log: [], cursoReal: mio, stop: () => { usar(mio); save(); }, final: () => {
    const ok = R.log.filter(l => l.ok).length, seg = Math.min(99999, Math.round((Date.now() - t0) / 1000)), L = R.log; earn(ok); S.retos = Object.fromEntries([...Object.entries(S.retos || {}), [o.id, { ok, t: seg }]].slice(-50)); save();
    frame(`<div class="fin">${bot(ok >= 8 ? 'trofeo' : 'ok')}<h2>${ok} de 10</h2><p>En ${seg} ${seg === 1 ? 'segundo' : 'segundos'}. Si empatan, gana quien tardó menos.</p><p role="status" id="rm" class="mut">Mandando tu resultado…</p></div>`, '<div class="two"><button class="btn sec" id="vr">Ver respuestas</button><button class="btn" id="go" disabled>Volver al chat</button></div>', 1);
    const envia = async () => { const b = await manda(`::reto|${o.id}|${o.c}|${o.s}|${o.u}|${ok}|${seg}`); if (!$('#rm')) return; $('#rm').textContent = b ? 'Resultado enviado.' : 'No se pudo enviar. Revisa tu internet.'; $('#go').disabled = false; $('#go').textContent = b ? 'Volver al chat' : 'Intentar otra vez'; $('#go').onclick = b ? () => { quit(); luego(); } : envia; }; $('#vr').onclick = () => hojaRespuestas(L); envia();
  } });
};

/* ---------- el barco: un contenedor por examen ---------- */
const cargaDe = (c, d = S.done) => CURSOS[c].units.map((u, i) => ({ n: i + 1, k: i % 5, u, p: d[u.id + '-6'] })).filter(x => x.p);
const barcoCard = () => {
  const L = cargaDe(S.curso), T = CURSO.length, sig = CURSO.findIndex((u, i) => !S.done[lid(i, 6)]);
  return `<section class="muelle"><h2>Tu barco</h2><p>Cada examen que pasas sube un contenedor con tus ${prod().T.p}. Con los ${T}, zarpa.</p>${BARCO(T, L, { sig: sig + 1 })}<div class="mpie"><p><b>${L.length} de ${T} a bordo</b><span>${sig < 0 ? `Va lleno, rumbo a ${esc(CURSOS[S.curso].fin)}.` : `En el gancho: el ${sig + 1}, ${esc(CURSO[sig].title)}.`}</span></p><button class="btn sec chico" id="mani">Ver la carga</button></div>${COMPARTIR.boton('viaje', 'Compartir mi viaje')}</section>`;
};
const manifiesto = () => { sheet(`<div><h2>Lo que lleva tu barco</h2><p>El número del contenedor es el de la unidad.</p></div><ol class="mani">${CURSO.map((u, i) => { const p = S.done[lid(i, 6)]; return `<li class="${p ? 'si' : ''}"><i class="k${i % 5}">${i + 1}</i><span><b>${esc(u.title)}</b><small>${p ? `Examen con ${p}%` : open(i) ? 'Falta su examen' : 'Todavía cerrada'}</small></span>${p ? ic.ok : ''}</li>`; }).join('')}</ol><button class="btn" id="ok">Listo</button>`); $('#ok').onclick = closeSheet; };

/* ---------- grupos: tabla de la semana y racha juntos ---------- */
const GR = {}; // lo último que se leyó de cada grupo
const lunes = () => plus(-((new Date().getDay() + 6) % 7));
const miRenglon = () => { const p = perfil(), l = lunes(); return { apodo: (p.apodo || 'Alguien').slice(0, 20), foto: p.foto, color: p.color, semana: l, puntos: Object.entries(S.days).reduce((s, [d, n]) => s + (d >= l ? n : 0), 0), racha: S.streak, dias: Object.keys(S.days).filter(d => S.days[d]).sort().slice(-35) }; };
const publica = async (fuerza) => { if (!yo || DEV || !GRUPOS()) return; const m = miRenglon(), j = JSON.stringify(m); for (const g of S.grupos || []) if (fuerza || GR[g.c]?.pub !== j) { try { await (await cargaNube()).grupo.publica(g.c, m); (GR[g.c] ||= {}).pub = j; } catch {} } };
const noGrupo = (e) => /permission/.test(e?.code || e?.message || '') ? 'Esta parte todavía no está activada. Ya casi.' : 'No se pudo. Revisa tu internet e intenta otra vez.';
const juntos = (L) => { if (L.length < 2) return 0; const D = L.map(m => new Set(m.dias)), todos = d => D.every(x => x.has(d)); let n = 0, i = todos(key()) ? 0 : -1; while (todos(plus(i))) { n++; i--; } return n; };
const tabla = (L) => L.map(m => ({ ...m, pts: m.semana === lunes() ? m.puntos : 0, hoy: (m.dias || []).includes(key()) })).sort((a, b) => b.pts - a.pts || (a.apodo > b.apodo ? 1 : -1));
const traeGrupo = async (g) => {
  const N = (await cargaNube()).grupo; await publica();
  try { const [v, L] = await Promise.all([N.ver(g.c), N.lista(g.c)]); Object.assign(GR[g.c] ||= {}, { L, dueno: v?.dueno, t: Date.now(), mal: '' }); TORNEO.tabla(g.c, GR[g.c]); } catch (e) { (GR[g.c] ||= {}).mal = noGrupo(e); }
};
const pintaGrupos = () => {
  const c = $('#grupos'); if (!c || !GRUPOS()) return; const mios = S.grupos || [];
  c.innerHTML = `<h2>Reto en grupo</h2>${mios.map((g, i) => { const d = GR[g.c] || {}, L = tabla(d.L || []), j = juntos(d.L || []); return `<div class="card grupo" data-i="${i}"><div><h3>${esc(g.n)}</h3><p>${d.mal ? esc(d.mal) : !d.L ? 'Buscando a tu grupo…' : L.length < 2 ? 'Invita a alguien para empezar.' : j ? `Llevan ${j} ${j === 1 ? 'día' : 'días'} practicando juntos.` : 'Racha juntos: cuenta los días en que todos practican.'}</p></div><div data-torneo="${g.c}"></div>
    ${L.length ? `<ol>${L.map((m, k) => `<li class="${m.uid === yo?.uid ? 'yo' : ''}"><b>${k + 1}</b>${m.uid === yo?.uid ? '<div class="quien">' : `<button class="quien" data-per="${esc(m.uid)}">`}${avatar(seguroP(m))}<span>${esc(seguroP(m).apodo)}<small>${m.hoy ? 'Ya practicó hoy' : 'Hoy todavía no'}</small></span>${m.uid === yo?.uid ? '</div>' : '</button>'}<em>${+m.pts || 0}</em>${d.dueno === yo?.uid && m.uid !== yo?.uid ? `<button data-saca="${esc(m.uid)}" aria-label="Quitar a ${esc(String(m.apodo))}">${ic.x}</button>` : ''}</li>`).join('')}</ol><small class="mut">Puntos de esta semana. El lunes empieza de cero.</small>` : ''}${L.length ? `<button class="btn chico ${sinLeer('grupos/' + g.c) ? 'pend' : ''}" data-gch>Chat del grupo</button>` : ''}<div class="two"><button class="btn sec chico" data-inv>Invitar</button><button class="btn sec chico" data-sal>Salir</button></div></div>`; }).join('')}
    ${mios.length ? '' : '<p>Compite con tus amigos o tu salón: tabla de puntos de la semana y una racha que se cuida entre todos.</p>'}${mios.length < 5 ? `<div class="two"><button class="btn ${mios.length ? 'sec' : ''} chico" id="gn">Crear grupo</button><button class="btn sec chico" id="gu">Tengo un código</button></div>` : ''}<p role="status" id="gm" class="mut"></p>`;
  const di = (t) => { if ($('#gm')) $('#gm').textContent = t; };
  $('#gn') && ($('#gn').onclick = () => yo ? nuevoGrupo() : di('Entra con Google para hacer un grupo.')); $('#gu') && ($('#gu').onclick = () => yo ? conCodigo() : di('Entra con Google para unirte.'));
  $$('.grupo').forEach(e => { const g = mios[e.dataset.i]; $('[data-inv]', e).onclick = () => invita(g, di); if ($('[data-gch]', e)) $('[data-gch]', e).onclick = () => chat('grupos/' + g.c, g.n, Object.fromEntries((GR[g.c].L || []).map(m => [m.uid, seguroP(m)]))); $$('[data-per]', e).forEach(b => b.onclick = () => { const a = (AM.L || []).find(x => x.uid === b.dataset.per); if (a?.ok) return verPerfil(a); const m = GR[g.c].L.find(x => x.uid === b.dataset.per); seguro(`¿Agregar a ${esc(seguroP(m).apodo)}?`, VEA, 'Mandar solicitud', async () => { const t = await pideA(m.uid, seguroP(m).apodo); if (t) di(t); pintaAmigos(); }); }); $('[data-sal]', e).onclick = () => salGrupo(g); $$('[data-saca]', e).forEach(b => b.onclick = () => quita(g, b.dataset.saca)); });
  TORNEO.pinta();
};
const grupos = async () => { pintaGrupos(); if (!yo || !GRUPOS()) return; for (const g of S.grupos || []) if (!GR[g.c]?.L) { const v = TORNEO.tabla(g.c); if (v) Object.assign(GR[g.c] ||= {}, v); } await Promise.all((S.grupos || []).filter(g => !(Date.now() - GR[g.c]?.t < TORNEO.rato(GR[g.c]))).map(traeGrupo)); pintaGrupos(); };
const enlace = (c) => location.origin + location.pathname.replace(/index\.html$/, '') + '?grupo=' + c;
const invita = async (g, di) => { const t = `Únete a mi grupo "${g.n}" en Nico, la app para aprender comercio exterior: ${enlace(g.c)} Si ya la tienes en tu pantalla de inicio, ve a Perfil, "Tengo un código" y pon ${g.c}`; try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); di('Invitación copiada. Pégala en un mensaje.'); } } catch (e) { if (e.name !== 'AbortError') di(`Comparte este código: ${g.c}`); } };
const VEN = 'En el grupo se ve tu apodo, tu dibujo, tus puntos, tu racha y qué días practicas. Tu correo no.';
const pregunta = (h, p, l, max, b, f, v = '') => { sheet(`<div><h2>${h}</h2><p>${p}</p></div><label for="gx">${l}</label><input type="text" id="gx" maxlength="${max}" autocomplete="off" value="${esc(v)}"><p role="status" id="gz" class="mut"></p><button class="btn" id="gb">${b}</button>`); $('#gb').onclick = async () => { const t = $('#gx').value.trim(); if (!t) { A.sacude($('#gx')); return; } $('#gb').disabled = true; $('#gz').textContent = 'Un momento…'; try { const m = await f(t); if (m) { $('#gz').textContent = m; $('#gb').disabled = false; } } catch (e) { if ($('#gz')) { $('#gz').textContent = noGrupo(e); $('#gb').disabled = false; } } }; };
const entraGrupo = async (c, n) => { const N = (await cargaNube()).grupo; await N.entra(c, miRenglon()); S.grupos = [...(S.grupos || []).filter(g => g.c !== c), { c, n }]; save(); sinc(); closeSheet(); tab = 'yo'; vistaYo = 'amigos'; render(true); $('#grupos').scrollIntoView({ block: 'start' }); };
const nuevoGrupo = () => pregunta('Crear un grupo', VEN, 'Nombre del grupo', 30, 'Crear', async (n) => { const N = (await cargaNube()).grupo; await entraGrupo(await N.crear(n), n); });
const conCodigo = (c = '') => pregunta('Unirte a un grupo', VEN, 'Código de 8 letras y números', 12, 'Unirme', async (t) => { const k = t.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (k.length !== 8) return 'El código tiene 8 letras y números.'; if ((S.grupos || []).length >= 5 && !S.grupos.some(g => g.c === k)) return 'Puedes estar en 5 grupos. Sal de uno para entrar a otro.'; const v = await (await cargaNube()).grupo.ver(k); if (!v) return 'No encontramos ese código. Revísalo con quien te invitó.'; await entraGrupo(k, String(v.nombre)); }, c);
const seguro = (h, p, b, f) => { sheet(`<div><h2>${h}</h2><p>${p}</p></div><p role="status" id="gz" class="mut"></p><button class="btn" id="gb">${b}</button><button class="btn sec" id="gc">Cancelar</button>`); $('#gc').onclick = closeSheet; $('#gb').onclick = async () => { $('#gb').disabled = true; try { await f(); closeSheet(); } catch (e) { $('#gz').textContent = noGrupo(e); $('#gb').disabled = false; } }; };
const salGrupo = (g) => seguro('¿Salir del grupo?', `Se borran tu renglón y tus mensajes de "${esc(g.n)}". Tu avance no cambia.`, 'Salir', async () => { await (await cargaNube()).grupo.saca(g.c); S.grupos = S.grupos.filter(x => x.c !== g.c); delete GR[g.c]; TORNEO.olvida(g.c); save(); sinc(); pintaGrupos(); });
const quita = (g, u) => seguro('¿Quitar a esta persona?', 'Sale de la tabla. Si todavía tiene el código, puede volver a entrar.', 'Quitar', async () => { await (await cargaNube()).grupo.saca(g.c, u); await traeGrupo(g); pintaGrupos(); });
// invitación por enlace: se guarda y se ofrece cuando ya entró
try { const u = new URL(location.href), c = u.searchParams.get('grupo'); if (c) { pon('nico:invita', c.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)); u.searchParams.delete('grupo'); history.replaceState(null, '', u); } const m = u.searchParams.get('amigo'); if (m) { pon('nico:amigo', m.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)); u.searchParams.delete('amigo'); history.replaceState(null, '', u); } } catch {}
const invitado = () => { if (GRUPOS() && (SALON.invita() || TORNEO.invita())) return; const c = GRUPOS() && lee('nico:invita'), am = lee('nico:amigo'); if (!(c || am) || !yo || !S.intro || !stage.hidden || !$('#sheet').hidden || $('#tour')) return; if (am) { pon('nico:amigo'); return am === S.cod ? 0 : agregar(am); } pon('nico:invita'); if (!(S.grupos || []).some(g => g.c === c)) conCodigo(c); };

/* ---------- amigos: código, solicitudes y perfiles ---------- */
let AM = { L: null, t: 0, mal: '' }, vistaYo = 'yo';
const mini = () => { const p = perfil(); return { apodo: (p.apodo || 'Alguien').slice(0, 20), foto: p.foto, color: p.color }; };
const miPerfil = () => { const m = miRenglon(); return { ...mini(), dice: (S.perfil?.dice || '').slice(0, 60), xp: S.xp, racha: S.streak, mejor: S.best, semana: m.semana, puntos: m.puntos, dias: m.dias, ft: FOTO.arriba(), carga: { ...Object.fromEntries(CLAVES.map(c => [c, cargaDe(c).map(x => x.n).join()])), prod: `${S.prod || ''}:${mote()}`, mas: VECINOS.mas() }, desde: String(S.perfil?.desde || '').slice(0, 10) }; };
// el perfil para amigos existe hasta que la persona entra a Amigos; desde ahí se mantiene al día
const pubPerfil = async () => { if (!yo || DEV) return; await FOTO.sinc(); if (!yo || !S.cod) return; const p = miPerfil(), j = JSON.stringify(p); if (AM.pub === j) return; try { await (await cargaNube()).amigos.publica(p); AM.pub = j; } catch {} };
const PF = {}; // perfiles leídos hace poco (js/vecinos.js los guarda y dice cuáles toca leer), para no gastar la cuota de Firebase
const traeAmigos = async (fuerza) => {
  if (!yo || (!fuerza && Date.now() - AM.t < 3e4)) return; const N = await cargaNube(), uid = yo.uid;
  try {
    const m = mini(), j = JSON.stringify(m); if (!S.cod || AM.cod !== j) { const c = await N.amigos.codigo(S.cod, m); AM.cod = j; if (S.cod !== c) { S.cod = c; save(); } }
    await pubPerfil(); const L = await N.amigos.lista(); VECINOS.llena(PF, uid); const toca = VECINOS.cuales(L, PF, vistaYo === 'amigos' && tab === 'yo');
    await Promise.all(L.filter(a => a.ok).map(async a => { a.p = PF[a.uid]?.p; if (toca.has(a.uid)) try { a.p = await N.amigos.perfil(a.uid); PF[a.uid] = { p: a.p, t: Date.now() }; } catch {} await ultimo('amistades/' + a.id); }));
    await FOTO.amigos(L, N, uid);
    if (yo?.uid === uid) { AM = { ...AM, L, t: Date.now(), mal: '' }; VECINOS.guarda(uid, L, PF); }
  } catch (e) { AM.mal = noGrupo(e); }
  await Promise.all((GRUPOS() ? S.grupos || [] : []).map(g => ultimo('grupos/' + g.c))); avisoChat();
};
// mensajes sin leer: se compara el último con la última vez que abriste ese chat
const UL = {};
const ultimo = async (ruta) => { try { UL[ruta] = (await (await cargaNube()).chat.trae(ruta, null, 1))[0]; } catch {} };
const sinLeer = (ruta) => { const u = UL[ruta]; return !!u && u.de !== yo?.uid && u.t > ((S.leido || {})[ruta] || 0); };
const avisoChat = () => { const n = yo ? [...(AM.L || []).map(a => a.ok ? sinLeer('amistades/' + a.id) : !a.mia), ...(GRUPOS() ? S.grupos || [] : []).map(g => sinLeer('grupos/' + g.c))].filter(Boolean).length : 0; const b = $('#tabs [data-t=yo]'); if (!b) return; b.classList.toggle('pend', n > 0); b.setAttribute('aria-label', n ? `Perfil, ${n} ${n === 1 ? 'novedad' : 'novedades'} de tus amigos` : 'Perfil'); $('#segam')?.classList.toggle('pend', n > 0); };
const pts7 = (p) => p?.semana === lunes() ? +p.puntos || 0 : 0;
const seguroP = (p) => ({ apodo: String(p?.apodo || 'Alguien').slice(0, 20), foto: String(p?.foto || ''), color: String(p?.color || '') });
const deA = (a) => ({ ...seguroP(a.p || a.quien), img: a.ok ? FOTO.de(a.uid) : '' }); // un amigo ya aceptado, con su foto si tiene
const pintaAmigos = () => {
  const c = $('#amigos'); if (!c) return; if (!yo) { c.innerHTML = '<p>Entra con Google para agregar amigos.</p>'; return; }
  const L = AM.L || [], pide = L.filter(a => !a.ok && !a.mia), esp = L.filter(a => !a.ok && a.mia), am = L.filter(a => a.ok).sort((x, y) => pts7(y.p) - pts7(x.p));
  c.innerHTML = `${AM.mal ? `<p role="status">${esc(AM.mal)}</p>` : ''}${pide.length ? `<div class="card"><h3>Quieren ser tus amigos</h3>${pide.map(a => `<div class="amigo">${avatar(seguroP(a.quien))}<span>${esc(seguroP(a.quien).apodo)}</span><button class="btn chico" data-si="${esc(a.id)}">Aceptar</button><button class="redon" data-no="${esc(a.id)}" aria-label="Rechazar a ${esc(seguroP(a.quien).apodo)}">${ic.x}</button></div>`).join('')}</div>` : ''}
    <div class="card"><h3>Tus amigos</h3>${am.map(a => { const p = deA(a), n = sinLeer('amistades/' + a.id), hoy = (a.p?.dias || []).includes(key()); return `<div class="amigo"><button class="quien" data-ver="${esc(a.uid)}">${avatar(p)}<span>${esc(p.apodo)}<small>${a.p ? `${hoy ? 'Ya practicó hoy' : 'Hoy todavía no'}. ${pts7(a.p)} puntos` : 'Sin datos todavía'}</small></span></button><button class="redon ${n ? 'pend' : ''}" data-chat="${esc(a.id)}" aria-label="${n ? 'Mensaje nuevo. ' : ''}Chatear con ${esc(p.apodo)}">${ic.chat}</button></div>`; }).join('') || `<p>${AM.L ? 'Todavía no agregas a nadie. Comparte tu código o escribe el de alguien.' : AM.mal ? '' : 'Buscando a tus amigos…'}</p>`}
      ${esp.map(a => `<div class="amigo"><span class="mut">Solicitud enviada${AM.n?.[a.uid] ? ' a ' + esc(AM.n[a.uid]) : ''}</span><button class="btn sec chico" data-no="${esc(a.id)}">Cancelar</button></div>`).join('')}
      ${S.cod && !AM.mal ? `<div class="codigo-am"><small>Tu código</small><b>${S.cod.slice(0, 4)} ${S.cod.slice(4)}</b></div><div class="two"><button class="btn chico" id="ac">Compartir</button><button class="btn sec chico" id="aa">Agregar</button></div>` : ''}<p role="status" id="am" class="mut"></p></div>`;
  const di = (t) => { if ($('#am')) $('#am').textContent = t; }, haz = async (f) => { try { await f((await cargaNube()).amigos); await traeAmigos(true); pintaAmigos(); } catch (e) { di(noGrupo(e)); } };
  $$('[data-si]', c).forEach(b => b.onclick = () => { b.disabled = true; haz(N => N.acepta(b.dataset.si)); }); $$('[data-no]', c).forEach(b => b.onclick = () => { b.disabled = true; haz(N => N.quita(b.dataset.no)); });
  $$('[data-ver]', c).forEach(b => b.onclick = () => verPerfil(L.find(a => a.uid === b.dataset.ver))); $$('[data-chat]', c).forEach(b => b.onclick = () => { const a = L.find(x => x.id === b.dataset.chat); chat('amistades/' + a.id, deA(a).apodo, { [a.uid]: deA(a) }); });
  if ($('#ac')) $('#ac').onclick = async () => { const t = `Agrégame en Nico, la app para aprender comercio exterior: ${enlace(S.cod).replace('grupo=', 'amigo=')} O pon mi código ${S.cod} en Perfil, Amigos.`; try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); di('Copiado. Pégalo en un mensaje.'); } } catch (e) { if (e.name !== 'AbortError') di(`Tu código es ${S.cod}`); } };
  if ($('#aa')) $('#aa').onclick = () => agregar();
};
const VEA = 'Tus amigos ven tu perfil: apodo, tu foto o tu dibujo, lo que escribiste sobre ti, puntos, racha, días de práctica y tu barco. Tu correo no.';
const pideA = async (uid, apodo) => { const N = (await cargaNube()).amigos; if (uid === yo.uid) return 'Ese es tu propio código.'; if ((AM.L || []).some(a => a.uid === uid && (a.ok || a.mia))) return 'Ya está en tu lista.'; const ya = (AM.L || []).find(a => a.uid === uid); try { ya ? await N.acepta(ya.id) : await N.pide(uid, mini()); } catch (e) { if (/permission/.test(e?.code || '')) return 'No se pudo mandar la solicitud. Puede que ya exista una entre ustedes.'; throw e; } (AM.n ||= {})[uid] = apodo; await traeAmigos(true); };
const agregar = (c = '') => pregunta('Agregar a un amigo', VEA, 'Su código', 12, 'Mandar solicitud', async (t) => { const k = t.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (k.length !== 8) return 'El código tiene 8 letras y números.'; await traeAmigos(true); const q = await (await cargaNube()).amigos.porCodigo(k); if (!q) return 'No encontramos ese código. Revísalo con tu amigo.'; const m = await pideA(q.uid, seguroP(q).apodo); if (m) return m; closeSheet(); tab = 'yo'; vistaYo = 'amigos'; render(true); }, c);
const verPerfil = (a) => {
  const p = a.p; if (!p) return sheet(`<div><h2>${esc(seguroP(a.quien).apodo)}</h2><p>Todavía no publica su perfil. Aparece cuando abra Amigos en su teléfono.</p></div>`);
  const q = deA(a), ni = NIVEL.filter(n => (+p.xp || 0) >= n[0]).length - 1, dias = Array.isArray(p.dias) ? p.dias : [], S7 = [...Array(7)].map((_, i) => plus(i - 6)), naves = CLAVES.map(c => [c, String(p.carga?.[c] || '').split(',').map(Number).filter(n => n > 0 && n <= CURSOS[c].units.length)]).filter(x => x[1].length);
  sheet(`<div class="pf">${avatar(q, 'gde')}<div><h2>${esc(q.apodo)}</h2><p>${esc(String(p.dice || 'Aprendiendo comercio exterior'))}</p>${VECINOS.enPerfil(p)}</div></div>${(([k, ...m]) => Object.keys(PRODUCTOS.P).includes(k) ? `<div class="suya t-${PRODUCTOS.P[k].color}">${PRODUCTOS.dibuja(k)}<p>Viaja con <b>${esc(m.join(':').slice(0, 12))}</b></p></div>` : '')(String(p.carga?.prod || '').split(':'))}
    <div class="nums"><div><b>${+p.racha || 0}</b><span>días de racha</span></div><div><b>${pts7(p)}</b><span>puntos esta semana</span></div><div><b>${+p.xp || 0}</b><span>${NIVEL[ni][1]}</span></div></div>
    <div><h3>Últimos 7 días</h3><div class="sem">${S7.map(d => `<i class="${dias.includes(d) ? 'on' : ''}">${dias.includes(d) ? ic.ok : 'DLMMJVS'[new Date(d + 'T12:00').getDay()]}</i>`).join('')}</div></div>
    ${naves.map(([c, L]) => `<div class="muelle"><h3>${CURSOS[c].n}: ${L.length} de ${CURSOS[c].units.length} exámenes</h3>${BARCO(CURSOS[c].units.length, L.map(n => ({ n, k: (n - 1) % 5 })))}</div>`).join('') || '<p class="mut">Todavía no aprueba exámenes.</p>'}
    <button class="btn" id="pm1">Mandar mensaje</button><div class="two"><button class="btn sec chico" id="pq">Quitar amigo</button><button class="btn sec chico" id="pb">Bloquear</button></div>${q.img ? '<button class="liga" id="prf">Reportar su foto</button>' : ''}`);
  if ($('#prf')) $('#prf').onclick = () => seguro('¿Reportar su foto?', `La revisa quien cuida Nico y desde ahora ya no la ves. ${esc(q.apodo)} no se entera de que fuiste tú.`, 'Reportar', async () => { await (await cargaNube()).foto.reporta(a.uid, q.apodo); FOTO.esconde(a.uid); pintaAmigos(); });
  $('#pm1').onclick = () => { closeSheet(); chat('amistades/' + a.id, q.apodo, { [a.uid]: q }); };
  const fuera = (h, t, b, blo) => seguro(h, t, b, async () => { const N = (await cargaNube()).amigos; if (blo) await N.bloquea(a.uid); await N.quita(a.id); await traeAmigos(true); pintaAmigos(); });
  $('#pq').onclick = () => fuera('¿Quitar de tus amigos?', `Ya no se verán los perfiles y se borra la conversación con ${esc(q.apodo)} para los dos.`, 'Quitar', 0); $('#pb').onclick = () => fuera('¿Bloquear?', `Se borra la conversación y ${esc(q.apodo)} ya no podrá mandarte solicitudes. Si lo agregas tú, se desbloquea.`, 'Bloquear', 1);
};

/* ---------- chat: pregunta por mensajes nuevos mientras está abierto ---------- */
const CARAS = [['ok', 'Bien'], ['wow', 'Emocionado'], ['guino', 'Guiño'], ['piensa', 'Pensando'], ['triste', 'Triste']];
let fueraChat = null;
const chat = (ruta, nombre, gente) => {
  if (!yo) return; const regreso = scrollY; tapa(); window.scrollTo(0, 0);
  stage.innerHTML = `<div class="bar chatbar"><button id="atras" aria-label="Regresar">${ic.volver}</button><h1>${esc(nombre)}</h1></div><div class="body" id="hilo"><div class="chat" role="log" aria-live="polite"><p class="mut" id="cv">Cargando…</p></div></div><div class="foot chatpie"><div><div class="caras" role="group" aria-label="Mandar una cara de Nico">${CARAS.map(([k, t]) => `<button data-cara="${k}" aria-label="${t}">${D.cara(k)}</button>`).join('')}<button class="retar" id="retar">${ic.reloj}Retar</button></div><form id="cf"><input type="text" id="cm" maxlength="500" autocomplete="off" enterkeyhint="send" placeholder="Escribe un mensaje" aria-label="Mensaje"><button class="redon" aria-label="Enviar">${ic.ir}</button></form><p role="status" id="cs2" class="mut"></p></div></div>`;
  const hilo = $('#hilo'), caja = $('.chat', hilo), vistos = new Set(), mio = yo.uid, dueno = GR[ruta.split('/')[1]]?.dueno === mio; let desde = null, ult = 0, dia = '', vivo = true, reloj2 = 0, mov = Date.now(), van = 0, corre = false, escribi = false;
  const di = (t) => { if ($('#cs2')) $('#cs2').textContent = t; }, abajo = () => { hilo.scrollTop = hilo.scrollHeight; };
  // retos: el primer mensaje pone la tarjeta y los demás resultados la actualizan
  const RT = {}, otraVez = () => chat(ruta, nombre, gente), nom = (u) => u === mio ? 'Tú' : gente[u]?.apodo || 'Alguien';
  const juega = (o) => { cierra(); quit(); jugarReto(o, async x => { try { await (await cargaNube()).chat.manda(ruta, x, o.res ? 'resp' : undefined); return true; } catch { return false; } }, () => { otraVez(); if (ruta.startsWith('ami')) TIMBRE.ofrece(nombre, ruta); }); };
  const pintaReto = (o) => { const e = $(`[data-reto="${o.id}"]`, caja); if (!e) return; const L = Object.entries(o.res).sort((a, b) => b[1].ok - a[1].ok || a[1].t - b[1].t), ya = o.res[mio], g = L[0], emp = L[1] && L[1][1].ok === g[1].ok && L[1][1].t === g[1].t; if (ya && L[1] && !emp && g[0] === mio) ALBUM.gana('oso');
    e.innerHTML = `<h3>Reto: ${CURSOS[o.c].n}</h3>${ya ? `<ol>${L.map(([u, v]) => `<li><span>${esc(nom(u))}</span><b>${v.ok} de 10</b><small>${v.t} s</small></li>`).join('')}</ol><p>${L.length < 2 ? 'Falta que contesten.' : emp ? 'Empate exacto.' : g[0] === mio ? 'Ganaste.' : `Ganó ${esc(nom(g[0]))}.`}</p>` : `<p>10 preguntas iguales para todos. ${esc(L.map(([u]) => nom(u)).join(', '))} ${L.length > 1 ? 'ya contestaron. Sus resultados salen' : 'ya contestó. Su resultado sale'} cuando termines.</p><button class="btn chico">Jugar</button>`}`; const b = $('button', e); if (b) b.onclick = (z) => { z.stopPropagation(); juega(o); }; if (ya && L.length > 1 && !emp && g[0] === mio) COMPARTIR.alGanar(e, g[1].ok, L[1][1].ok); };
  const pon1 = (m) => {
    if (vistos.has(m.id)) return; const rt = leeReto(m.x); if (rt && RT[rt.id]) { vistos.add(m.id); const o = RT[rt.id]; if (o.s === rt.s && o.c === rt.c && o.u === rt.u) o.res[m.de] ||= rt; return pintaReto(o); }
    vistos.add(m.id); $('#cv')?.remove(); const f = new Date(m.t), d = key(f), yoM = m.de === mio, cara = /^::(\w+)$/.exec(m.x)?.[1], q = gente[m.de];
    if (d !== dia) { dia = d; caja.insertAdjacentHTML('beforeend', `<p class="dia">${d === key() ? 'Hoy' : d === plus(-1) ? 'Ayer' : f.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}</p>`); }
    const pega = hilo.scrollHeight - hilo.scrollTop - hilo.clientHeight < 120, puede = yoM || dueno || ruta.startsWith('ami');
    caja.insertAdjacentHTML('beforeend', `<div class="bub ${yoM ? 'me' : ''} ${cara ? 'solo' : ''}" data-id="${esc(m.id)}">${!yoM && ruta.startsWith('gru') ? `<small class="de">${esc(q?.apodo || 'Alguien que ya salió')}</small>` : ''}${rt ? `<div class="rt" data-reto="${rt.id}"></div>` : cara && CARAS.some(c => c[0] === cara) ? D.cara(cara) : `<span>${m.x.startsWith('::reto|') ? 'Actualiza Nico para ver este reto.' : esc(m.x)}</span>`}<small>${f.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })}</small></div>`);
    if (rt) { const y = S.retos?.[rt.id]; RT[rt.id] = { ...rt, res: { ...(y && { [mio]: y }), [m.de]: rt } }; pintaReto(RT[rt.id]); }
    const b = caja.lastElementChild; if (puede) b.onclick = () => { $$('.bub .bo', caja).forEach(x => x.remove()); b.insertAdjacentHTML('beforeend', '<button class="bo">Borrar mensaje</button>'); $('.bo', b).onclick = async (e) => { e.stopPropagation(); try { await (await cargaNube()).chat.borra(ruta, m.id); b.remove(); if (rt) delete RT[rt.id]; } catch (E) { di(noGrupo(E)); } }; };
    if (corre) A.go(b, [{ transform: 'translateY(12px) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200 }); if (pega || yoM || !corre) abajo();
  };
  const trae = async () => {
    clearTimeout(reloj2); if (!vivo) return;
    if (!document.hidden && !van) { van = 1; try { const L = await (await cargaNube()).chat.trae(ruta, desde); if (!vivo) return; const pega = !corre || hilo.scrollHeight - hilo.scrollTop - hilo.clientHeight < 120; L.forEach(pon1); if (pega) abajo(); if (L.length) { const z = L.at(-1); desde = z._t; ult = z.t; UL[ruta] = z; S.leido = { ...S.leido, [ruta]: Math.max(ult, S.leido?.[ruta] || 0) }; save(); mov = Date.now(); TIMBRE.leido(ruta); } if (!vistos.size && $('#cv')) $('#cv').textContent = 'Aquí empieza la conversación. Saluda.'; corre = true; di(''); } catch (e) { di(/permission/.test(e?.code || '') ? 'Ya no puedes ver este chat.' : 'Sin conexión. Reintentando…'); } van = 0; }
    if (vivo) reloj2 = setTimeout(trae, Date.now() - mov < 6e4 ? 3500 : 12000); // más lento si nadie escribe
  };
  const manda = async (x) => { mov = Date.now(); try { await (await cargaNube()).chat.manda(ruta, x); escribi = true; await trae(); return true; } catch (e) { di(/permission/.test(e?.code || '') ? 'No se pudo enviar. Puede que ya no sean amigos.' : 'No se envió. Revisa tu internet.'); return false; } };
  const cierra = () => { vivo = false; clearTimeout(reloj2); document.removeEventListener('visibilitychange', trae); fueraChat = null; };
  fueraChat = cierra; document.addEventListener('visibilitychange', trae);
  $('#atras').onclick = () => { cierra(); quit(); window.scrollTo(0, regreso); avisoChat(); if (escribi && ruta.startsWith('ami')) TIMBRE.ofrece(nombre); };
  $('#retar').onclick = () => { sheet(`<div><h2>Reta a ${esc(nombre)}</h2><p>Tú contestas primero 10 preguntas. Después les llegan las mismas y se comparan.</p></div><h3>¿De qué curso?</h3><div class="opts">${CLAVES.map(c => `<button class="opt" data-rc="${c}"><b>${CURSOS[c].n}</b></button>`).join('')}</div><button class="btn sec" id="ok">Cancelar</button>`); $('#ok').onclick = closeSheet; $$('[data-rc]').forEach(b => b.onclick = () => { const c = b.dataset.rc, U = CURSOS[c].units; let u = 1; U.forEach((x, i) => { if (i <= (S.skips[c] || 0) || STOPS.some((_, n) => S.done[x.id + '-' + n])) u = i + 1; }); closeSheet(); juega({ id: Math.random().toString(36).slice(2, 10).padEnd(4, 'x'), c, s: Math.floor(Math.random() * 1e9), u }); }); };
  $('#cf').onsubmit = async (e) => { e.preventDefault(); const i = $('#cm'), t = i.value.trim(); if (!t) return; i.value = ''; if (!await manda(t.startsWith('::') ? (' ' + t).slice(0, 500) : t) && i.isConnected && !i.value) i.value = t; };
  $$('[data-cara]').forEach(b => b.onclick = () => { A.brinca(b); manda('::' + b.dataset.cara); }); trae();
};
setInterval(() => { if (yo && S.cod && !document.hidden && stage.hidden) traeAmigos(true).then(() => { if (!$('#sheet').hidden) return; pintaAmigos(); }); }, 36e4);

/* ---------- avisos: la racha, una vez al día y solo si no has practicado, y los mensajes y retos (js/timbre.js) ---------- */
const AVISO = 'nico:aviso', avisoYa = () => { try { return JSON.parse(lee(AVISO)); } catch { return null; } }, horaT = (m) => `${(m / 60 | 0) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'a. m.' : 'p. m.'}`;
// Se ofrece solo dos veces: al terminar la primera lección y, si dijo que no, al llegar a 3 días de racha
// Lo que se ofrece al terminar una lección, una cosa a la vez: primero guardar el avance, luego ponerla en el inicio, luego los avisos
const enInicio = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, esIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let instalador = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalador = e; }); addEventListener('appinstalled', () => { instalador = null; });
const libreS = () => stage.hidden && $('#sheet').hidden && !$('#tour') && !$('#premio') && !R;
const totalL = () => CLAVES.reduce((n, c) => n + hechas(c)[0], 0);
const pideCuenta = () => {
  const n = totalL(), de = +(lee('nico:pideC') || 0); if (!n || !lee('nico:tour') || (de && n - de < 3)) return;
  setTimeout(() => {
    if (!libreS() || !sinCuenta()) return; pon('nico:pideC', String(n));
    sheet(`<div class="dice"><div><h2>Guarda tu avance</h2><p>Ya llevas ${n === 1 ? 'tu primera lección' : `${n} lecciones`} y ${S.xp} puntos, pero solo en este teléfono.</p></div>${D.cara('wow')}</div><ul class="tqb"><li><b>No lo pierdes</b><span>Aunque borres el navegador o cambies de teléfono.</span></li><li><b>Agregas amigos</b><span>Y compites con ellos cada semana.</span></li></ul><p class="mut" role="status" id="pcm"></p><button class="btn" id="pcs">Entrar con Google</button><button class="btn sec" id="pcn">Ahora no</button><a class="liga" href="aviso.html">Qué datos guardamos</a>`);
    $('#pcn').onclick = closeSheet; $('#pcs').onclick = async () => { const b = $('#pcs'); b.disabled = true; const ok = await entrar(t => { if ($('#pcm')) $('#pcm').textContent = t; }); if (!ok) { b.disabled = false; return; } closeSheet(); render(); setTimeout(ofrece, 900); };
  }, 500);
};
const COMPIOS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg>', MASIOS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.500" y="3.500" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
const instala = () => {
  const ios = esIOS(), dentroDe = /Instagram|FBAN|FBAV|TikTok|musical_ly|Line\//.test(navigator.userAgent), paso = (i, t) => `<li><span class="ic">${i}</span><div><p>${t}</p></div></li>`, num = (n) => `<b>${n}</b>`, icono = '<img src="icons/icon-192.png" alt="" width="48" height="48" style="border-radius:12px;display:block">';
  const pasos = dentroDe ? paso(num(1), 'Abre este enlace en Safari o Chrome. Desde aquí no se puede.') : ios ? paso(COMPIOS, 'Toca <b>Compartir</b>. Si no lo ves, toca primero los tres puntos.') + paso(MASIOS, 'Baja y toca <b>Agregar a inicio</b>.') + paso(icono, 'Abre Nico desde su ícono y entra con la misma cuenta. Ahí está tu avance.') : instalador ? '' : paso(num(1), 'Abre el menú del navegador, el de los tres puntos.') + paso(num(2), 'Toca <b>Instalar app</b> o <b>Agregar a pantalla principal</b>.') + paso(icono, 'Abre Nico desde su ícono.');
  sheet(`<div class="dice"><div><h2>Pon a Nico en tu inicio</h2><p>Se abre a pantalla completa, como cualquier app, y te puede avisar para cuidar tu racha.</p></div>${D.cara('ok')}</div>${pasos ? `<ul class="partes pasos">${pasos}</ul>` : ''}${instalador && !ios ? '<button class="btn" id="isi">Agregar a mi inicio</button><button class="btn sec" id="ino">Ahora no</button>' : '<button class="btn" id="ino">Entendido</button>'}`);
  $('#ino').onclick = closeSheet; if ($('#isi')) $('#isi').onclick = async () => { const p = instalador; instalador = null; closeSheet(); try { await p.prompt(); } catch {} };
};
const ofrece = () => {
  if (sinCuenta()) return pideCuenta();
  const nI = +(lee('nico:inst') || 0); if (yo && lee('nico:tour') && !enInicio() && nI < 2 && totalL() >= (nI ? 8 : 1) && (esIOS() || (instalador && (avisoYa() || S.sugA)))) return void setTimeout(() => { if (!libreS()) return; pon('nico:inst', String(nI + 1)); instala(); }, 500);
  if (esIOS() && !enInicio()) return; // en iPhone los avisos solo llegan desde el ícono
  if (!lee('nico:tour') || avisoYa() || !yo || (S.sugA || 0) >= (S.streak >= 3 ? 2 : 1)) return;
  const puede = 'Notification' in window && 'PushManager' in window, ios = /iP(hone|ad|od)/.test(navigator.userAgent);
  if (puede ? Notification.permission === 'denied' : !ios) return;
  setTimeout(() => { if (!stage.hidden || !$('#sheet').hidden || $('#tour')) return; S.sugA = (S.sugA || 0) + 1; save(); avisar(true); }, 500);
};
const avisar = (sug) => {
  // Guardado en el teléfono: h es la hora de la racha o null si no la quiere; m, los mensajes. Sin m todavía no se le ha preguntado
  const d0 = new Date(), hoyH = Math.max(420, Math.min(1320, Math.floor((d0.getHours() * 60 + d0.getMinutes()) / 30) * 30));
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), ya = avisoYa(), puede = 'Notification' in window && 'PushManager' in window && 'serviceWorker' in navigator, nego = puede && Notification.permission === 'denied';
  const traba = !yo ? 'Entra con tu cuenta para activar los avisos.' : !puede ? (ios ? 'En iPhone primero agrega Nico a tu inicio: toca Compartir, luego "Agregar a inicio", y ábrelo desde ese ícono. Necesitas iOS 16.4 o más nuevo.' : 'Este navegador no recibe avisos. Prueba con Chrome.') : nego ? 'Bloqueaste los avisos de Nico. Actívalos en los ajustes de tu teléfono, en las notificaciones de Nico o de tu navegador, y regresa.' : '';
  sheet(`${sug ? `<div class="dice"><div><h2>${S.streak >= 3 ? `Ya van ${S.streak} días. ¿Te ayudo a cuidarlos?` : '¿Te aviso mañana?'}</h2><p>Te escribo si se te olvida practicar, para que no pierdas tu racha. Máximo un aviso al día.</p></div>${D.cara('wow')}</div>` : '<div><h2>Avisos</h2><p>Tú eliges cuáles. Los puedes cambiar o quitar cuando quieras.</p></div>'}${traba ? `<p class="ejem">${traba}</p>` : `${sug ? '' : TIMBRE.racha(!ya || ya.h != null)}<div id="ahd" class="tbh"><label for="ah">¿A qué hora?</label><select id="ah">${[...Array(31)].map((_, i) => 420 + i * 30).map(m => `<option value="${m}" ${m === (ya?.h ?? (sug ? hoyH : 1200)) ? 'selected' : ''}>${horaT(m)}</option>`).join('')}</select></div>${sug ? '' : TIMBRE.mensajes(!ya || !!ya.m)}<button class="btn" id="aa">${ya ? 'Guardar' : 'Activar avisos'}</button>`}<p role="status" id="am2" class="mut"></p>${ya ? '<button class="btn sec" id="aq">Quitar avisos de este teléfono</button>' : ''}${sug ? '<button class="btn sec" id="an">Ahora no</button>' : '<button class="liga" id="ac">Prefiero un evento en mi calendario</button>'}`);
  const di = (t) => { if ($('#am2')) $('#am2').textContent = t; };
  TIMBRE.conecta();
  if ($('#ac')) $('#ac').onclick = () => { closeSheet(); recordar(); }; if ($('#an')) $('#an').onclick = closeSheet;
  if ($('#aa')) $('#aa').onclick = async () => {
    const h = $('#tbr')?.checked === false ? null : +$('#ah').value, m = sug ? ya?.m : $('#tbm').checked, b = $('#aa');
    if (h === null && !m) { if (!avisoYa()) return di('Prende al menos uno.'); b.disabled = true; if (await quitaAviso()) { closeSheet(); render(); } else { b.disabled = false; di('No se pudo quitar. Revisa tu internet.'); } return; }
    b.disabled = true;
    try {
      const p = await Notification.requestPermission(); // el permiso va primero: iPhone solo lo muestra justo al tocar
      if (p !== 'granted') { b.disabled = false; return di('Sin tu permiso no te puedo avisar.'); }
      di('Activando…'); const id = await (await cargaNube()).avisos.pone(h, ya?.id, !!m); pon(AVISO, JSON.stringify({ h, id, d: key(), v: 2, m }));
      if (!ya) (await navigator.serviceWorker.ready).showNotification('Así se ven los avisos de Nico', { body: h === null ? 'Te aviso cuando un amigo te escriba o te rete.' : `Te escribo a las ${horaT(h)} si ese día no has practicado.`, icon: 'icons/icon-192.png', tag: 'racha', lang: 'es' });
      if (tab === 'yo' && stage.hidden) render(); if ($('#aa')) { b.disabled = false; if (sug) { $('#an')?.remove(); b.textContent = 'Listo'; b.onclick = closeSheet; } di(h === null ? 'Listo. Solo te aviso de mensajes y retos.' : `Listo, tu aviso de racha es a las ${horaT(h)}${m ? ' y también te aviso de mensajes y retos' : ''}.`); }
    } catch (e) { b.disabled = false; di(navigator.onLine ? 'No se pudieron activar. Inténtalo otra vez en un momento.' : 'Necesitas internet para activarlos.'); }
  };
  if ($('#aq')) $('#aq').onclick = async () => { $('#aq').disabled = true; if (await quitaAviso()) { closeSheet(); render(); } else { $('#aq').disabled = false; di('No se pudo quitar. Revisa tu internet.'); } };
};
const quitaAviso = async () => { const ya = avisoYa(); if (!ya) return true; try { await (await cargaNube()).avisos.quita(ya.id); pon(AVISO); return true; } catch { return false; } };
// El identificador del teléfono puede cambiar: se renueva una vez al día
const cuidaAviso = async () => { const ya = avisoYa(); if (!ya || (ya.d === key() && ya.v === 2) || !yo || !('Notification' in window) || Notification.permission !== 'granted') return; try { const id = await (await cargaNube()).avisos.pone(ya.h, ya.id, !!ya.m); if (avisoYa()) pon(AVISO, JSON.stringify({ ...avisoYa(), id, d: key(), v: 2 })); } catch {} };

/* ---------- modo de prueba: siete toques en la versión, al final de Perfil ---------- */
const VERSION = document.querySelector('script[src*="app.js"]')?.src.split('v=')[1] || '?';
let toques = 0, reloj3;
const tocaVersion = () => { clearTimeout(reloj3); reloj3 = setTimeout(() => { toques = 0; }, 2500); toques++; if (toques >= 7) { toques = 0; return DEV ? panel() : entraDev(); } if (toques >= 4) $('#ver').textContent = `Faltan ${7 - toques}`; };
const entraDev = () => { sheet('<div><h2>Modo de prueba</h2><p>Se abre una copia de tu avance para que pruebes lo que quieras. Tu racha, tus puntos y tu cuenta no cambian.</p></div><p class="ejem">Amigos, chat, grupos y avisos sí son de verdad: lo que mandes ahí le llega a la gente.</p><button class="btn" id="si">Entrar al modo de prueba</button><button class="btn sec" id="ok">Cancelar</button>'); $('#ok').onclick = closeSheet; $('#si').onclick = () => { pon('nico:dev:v2', JSON.stringify(S)); pon('nico:dev', '1'); location.reload(); }; };
const panel = () => {
  const x = !stage.hidden && R && !R.over && R.q[R.i], N = CURSO.length, B = (id, t) => `<button class="btn sec chico" id="${id}">${t}</button>`, lleva = () => { closeSheet(); if (!stage.hidden) quit(); };
  sheet(`<div><h2>Panel de prueba</h2><p>Versión ${VERSION}. Curso: ${CURSOS[S.curso].n}.</p></div>
    ${x ? `<div><h3>Esta lección</h3>${x.a ? `<p class="mut">Respuesta: <b>${esc(x.a)}</b></p>` : ''}<div class="fichas">${B('d1', 'Pasar esta')}${B('d2', 'Terminar con 100%')}${B('d3', 'Terminar reprobado')}</div></div>` : ''}
    <div><h3>Viaje</h3><label for="dp" class="oculta">Paradas terminadas</label><select id="dp">${[...Array(N + 1)].map((_, i) => `<option value="${i}" ${i === pasadas() ? 'selected' : ''}>${i === N ? 'Curso terminado' : `${i} paradas terminadas`}</option>`).join('')}</select><div class="fichas">${B('d4', 'Abrir todas las unidades')}</div></div>
    <div><h3>Racha y repaso</h3><div class="fichas">${B('d5', 'Racha de 5, hoy sin practicar')}${B('d6', 'Que pase un día')}${B('d7', 'Todo listo para repasar')}</div></div>
    <div><h3>Ver pantallas</h3><div class="fichas">${B('d8', 'Bienvenida')}${B('d9', 'Recorrido')}${B('d10', 'Examen de ubicación')}${B('d11', 'Un aviso')}${B('d16', 'Sugerir avisos')}${B('dtb', 'Sugerir avisos de mensajes')}${B('d17', 'Ganar una carga')}${B('dcam', 'Tu camión, todo abierto')}${B('dtan', 'Tanque vacío')}${B('dpre', 'Premium: poner o quitar')}${B('d18', 'Presentar una meta')}${B('dsel', 'Subir un contenedor')}${B('d19', 'Ver la constancia')}${B('dpas', 'Poner un sello')}${B('dtor', 'Torneo de ejemplo')}${B('dins', 'Inspector: primera vez')}${B('dvec', 'Amigos de ejemplo')}${B('dson', 'Oír los sonidos')}${B('deve', 'Eventos del día')}</div></div>
    <div><h3>Fallas</h3><p class="mut">${FALLAS.length ? esc(FALLAS.at(-1)) : 'Ninguna desde que abriste Nico.'}</p><div class="fichas">${B('d12', 'Copiar datos de la falla')}</div></div>
    <p role="status" id="dm" class="mut"></p><div class="fichas">${B('d13', 'Empezar de cero')}${B('d14', 'Volver a copiar mi avance')}</div><button class="btn" id="d15">Salir del modo de prueba</button>`);
  const di = (t) => { $('#dm').textContent = t; }, on = (id, f) => { if ($('#' + id)) $('#' + id).onclick = f; }, listo = () => { save(); lleva(); abierta = null; render(); };
  const acaba = (bien) => { closeSheet(); if (R.final) { while (R.i < R.q.length) { R.log.push({ x: R.q[R.i], ok: bien }); R.i++; } } else { R.q = R.q.slice(0, R.total); R.good = bien ? R.total - (R.cards || 0) : 0; R.i = R.q.length; } finish(); };
  on('d1', () => { closeSheet(); const g = $('#go', stage); if (g) return g.click(); if (R.lock) return; R.slip = false; R.reveal?.(); settle(true, x); });
  on('d2', () => acaba(true)); on('d3', () => acaba(false));
  $('#dp').onchange = () => { const n = +$('#dp').value; CURSO.forEach((_, i) => STOPS.forEach((_, j) => { if (i < n) S.done[lid(i, j)] ||= 100; else delete S.done[lid(i, j)]; })); S.skips[S.curso] = 0; listo(); };
  on('d4', () => { S.skips[S.curso] = N - 1; listo(); });
  on('d5', () => { delete S.days[key()]; for (let i = 1; i <= 5; i++) S.days[plus(-i)] = S.goal; S.streak = 5; S.last = plus(-1); S.shields = 0; listo(); });
  on('d6', () => { const atras = (d) => plus(-1, new Date(d + 'T12:00')); S.days = Object.fromEntries(Object.entries(S.days).map(([d, n]) => [atras(d), n])); if (S.last) S.last = atras(S.last); for (const w of Object.values(S.words)) w.d = atras(w.d); PLAN.atras(); checkStreak(); listo(); });
  on('d7', () => { for (const w of WORDS) S.words[w.id] = { b: S.words[w.id]?.b || 1, d: key() }; S.miss = take(WORDS, 12).map(w => w.id); listo(); });
  on('d8', () => { lleva(); bienvenida(); }); on('d9', () => { lleva(); recorrido(); }); on('d10', () => { lleva(); ubicacion(); });
  on('d11', async () => { try { if (await Notification.requestPermission() !== 'granted') return di('Falta tu permiso para mostrar avisos.'); const { mensaje } = await import('./frases.mjs?v=' + VERSION), m = mensaje({ ...S, streak: S.streak || 5, shields: 0, last: plus(-1) }, key(), String(Math.random())); (await navigator.serviceWorker.ready).showNotification(m.titulo, { body: m.cuerpo, icon: 'icons/icon-192.png', tag: 'racha', lang: 'es' }); di('Enviado. Esto prueba el permiso, no el envío de GitHub.'); } catch { di('Este navegador no muestra avisos. En iPhone abre Nico desde tu pantalla de inicio.'); } });
  on('d16', () => { lleva(); avisar(true); }); on('dtb', () => { lleva(); TIMBRE.hoja('tu amigo'); });
  on('dins', () => { lleva(); INSPECTOR.abre({ tut: 1 }); });
  on('deve', () => { lleva(); EVENTO.menu(); });
  on('d18', () => { lleva(); const L = ['tenis', 'oso', 'lampara', 'taza', 'audifonos'], v = S.metas || {}; ALBUM.presenta(L.find(k => !v[k]) || L[Math.random() * L.length | 0]); });
  on('d19', () => { lleva(); CONSTANCIA.abre(S.curso, { prueba: true }); });
  on('dvec', () => { VECINOS.ejemplo(); tab = 'ruta'; lleva(); render(true); });
  on('dson', () => { lleva(); window.SONIDO?.prueba(); });
  on('dpas', () => { lleva(); PASAPORTE.prueba(); });
  on('dtor', () => { lleva(); TORNEO.demo(); });
  on('dsel', () => { lleva(); const u = here()?.[0] ?? N - 1; for (let i = 0; i < 6; i++) S.done[lid(u, i)] ||= 100; delete S.done[lid(u, 6)]; play(u, 6); acaba(true); });
  on('d17', () => { lleva(); const L = Object.keys(ALBUM.META); ALBUM.festeja([L[Math.random() * L.length | 0]]); });
  on('dtan', () => { lleva(); TANQUE.prueba('seco'); save(); render(); TANQUE.abre('seco'); });
  on('dpre', () => { lleva(); TANQUE.prueba(); render(); TANQUE.premium() ? TANQUE.fiesta() : TANQUE.abre(); });
  on('dcam', () => { lleva(); CAMION.abre({ todo: true }); });
  on('d12', async () => { const t = JSON.stringify({ version: VERSION, curso: S.curso, pantalla: x ? 'lección' : tab, pregunta: x ? { k: x.k, h: x.h, t: x.phrase || x.big, a: x.a } : null, producto: S.prod, paradas: pasadas(), racha: S.streak, medida: `${innerWidth}x${innerHeight}`, tema: document.documentElement.dataset.theme, telefono: navigator.userAgent, fallas: FALLAS }, null, 1); try { await navigator.clipboard.writeText(t); di('Copiado. Pégaselo a Claude.'); } catch { di('No se pudo copiar. Mejor manda una captura.'); } });
  on('d13', () => { pon('nico:dev:v2', JSON.stringify({ era: 2, perfil: S.perfil, cod: S.cod, grupos: S.grupos, modo: S.modo })); location.reload(); });
  on('d14', () => { pon('nico:dev:v2', lee('nico:v2')); location.reload(); });
  on('d15', () => { pon('nico:dev'); pon('nico:dev:v2'); location.reload(); });
};
if (DEV) { document.body.insertAdjacentHTML('beforeend', '<button id="dev">Prueba</button>'); $('#dev').onclick = () => $('#sheet').hidden ? panel() : closeSheet(); }

/* ---------- recordatorio: un evento diario en el calendario del teléfono ---------- */
const recordar = () => {
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), H = [...Array(36)].map((_, i) => [6 + (i >> 1), i % 2 * 30]), n2 = n => String(n).padStart(2, '0');
  sheet(`<div><h2>Recordatorio diario</h2><p>Te avisa tu calendario, no Nico: agrega un evento que se repite todos los días. Revisa que tu calendario tenga permiso de mandar notificaciones.</p></div><label for="rh">¿A qué hora?</label><select id="rh">${H.map(([h, m]) => `<option value="${n2(h)}${n2(m)}" ${h === 20 && !m ? 'selected' : ''}>${h % 12 || 12}:${n2(m)} ${h < 12 ? 'a. m.' : 'p. m.'}</option>`).join('')}</select><a class="btn" id="ra">Agregar a mi calendario</a>${ios ? '' : '<a class="liga" id="rb">Uso otro calendario, no el de Google</a>'}<p class="mut">Avisa aunque ya hayas practicado. Para cambiar la hora o quitarlo, borra el evento "Practica con Nico" en tu calendario.</p>`);
  const pone = () => { const v = $('#rh').value, d = key().replace(/-/g, ''), f = `avisos/${v}.ics`, fin = v.slice(0, 2) + n2(+v.slice(2) + 10); $('#ra').href = ios ? f : 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: 'Practica con Nico', dates: `${d}T${v}00/${d}T${fin}00`, recur: 'RRULE:FREQ=DAILY', details: 'Una lección dura unos cinco minutos. https://lilghost99.github.io/nico/' }); if (!ios) { $('#ra').target = '_blank'; $('#ra').rel = 'noopener'; $('#rb').href = f; } };
  pone(); $('#rh').onchange = pone;
};

const saltar = (ui) => { sheet(`<h2>¿Ya te sabes lo anterior?</h2><p>Haz un examen de 15 preguntas sobre todo lo que va antes de "${esc(CURSO[ui].title)}". Con 80% te abro el paso.</p><button class="btn" id="jy">Hacer el examen</button><button class="link" id="jn">Mejor voy en orden</button>`); $('#jy').onclick = () => { closeSheet(); jump(ui); }; $('#jn').onclick = closeSheet; };
/* De visita en otra ciudad, la tarjeta de Ruta habla de esa parada. Lo tuyo no se borra: queda escondido abajo y vuelve al salir */
const tarjetaVisita = () => {
  const t = $('.hero .ht'); if (!t) return; const i = PLANETA.visita, v = $('.htv', t); if ((v ? +v.dataset.i : -1) === i) return; v?.remove(); t.classList.toggle('vis', i >= 0); if (i < 0) return A.go(t, [{ opacity: .3 }, { opacity: 1 }], { duration: 260 });
  const u = CURSO[i], ab = open(i), n = STOPS.findIndex((_, k) => !S.done[lid(i, k)]), hay = STOPS.filter((_, k) => S.done[lid(i, k)]).length, ant = CURSO[i - 1];
  t.insertAdjacentHTML('beforeend', `<div class="htv" data-i="${i}"><p>De visita. Parada ${i + 1} de ${CURSO.length}, ${esc(u.place)}</p><h2>${esc(u.title)}</h2>${ab ? `<div class="hpas" role="img" aria-label="${hay} de 7 lecciones hechas">${STOPS.map((_, k) => `<i class="${S.done[lid(i, k)] ? 'on' : k === n ? 'va' : ''}"></i>`).join('')}</div>` : `<p class="htl">${ic.candado}<span>Se abre al pasar el examen de ${esc(ant.place)}.</span></p>`}<button class="btn hbtn" id="cv"><span>${ab ? n < 0 ? 'Repetir' : hay ? 'Continuar' : 'Empezar' : 'Ya me lo sé'}: <b>${ab ? parada(i, n < 0 ? 6 : n)[1] : 'Saltar aquí'}</b></span>${ic.ir}</button></div>`);
  $('#cv').onclick = () => ab ? play(i, n < 0 ? 6 : n) : saltar(i); A.go(t, [{ opacity: .3 }, { opacity: 1 }], { duration: 260 });
};
for (const e of ['dentro', 'lejos', 'arma']) PLANETA.al(e, tarjetaVisita);

/* ---------- novedades ---------- */
const NOV = '65'; let pideNov = false;
const novedades = () => {
  pon('nico:noved', NOV); const L = [['ruta', 'Tres paradas nuevas', 'En México: Monterrey, cómo se paga y se financia, y Querétaro, los sistemas de la aduana. En Legislación: Progreso, multas y cómo defenderte.'], ['palabras', 'La tarifa completa', 'Busca cualquier producto en Consulta: su arancel, qué permisos pide, sus notas legales y cuánto se paga con el dólar de hoy.'], ['etiqueta', 'Búscala en la tarifa', 'En Casos: 90 productos para encontrar su fracción, como en el trabajo.'], ['ruta', 'Nueva parada: Ciudad Juárez', 'Aprende a pagar menos, legalmente: PROSEC, IMMEX, frontera y decretos.'], ['yo', 'Tu cuarto', 'Perfil es un cuarto en 3D. Toca algo y acércate: gíralo con un dedo y pégate con dos. También puedes poner tu foto.'], ['ruta', 'Ciudades y planeta', 'Recorre cada ciudad con el dedo y viaja a otra desde el planeta.'], ['camion', 'Tu camión', 'Ármalo a tu gusto. Ganas piezas al estudiar.'], ['sello', 'Tu pasaporte', 'Pasa el examen de una ciudad y estampa su sello.'], ['reloj', 'Evento del día', 'Un caso corto y distinto cada día.'], ['fuego', 'Tu tanque de diésel', `${TANQUE.LLENO} litros al día: uno por lección nueva.`]];
  sheet(`<div class="dice"><div><h2>Hay cosas nuevas en Nico</h2><p>Te las enseño en un minuto.</p></div>${D.cara('wow')}</div><ul class="partes">${L.map(p => `<li><span class="ic">${p[0] === 'camion' ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6h12v10H2zM14 9h4l4 4v3h-8"/><circle cx="7" cy="18" r="2"/><circle cx="17.500" cy="18" r="2"/></svg>' : ic[p[0]]}</span><div><b>${p[1]}</b><p>${p[2]}</p></div></li>`).join('')}</ul><button class="btn" id="nv">Enséñame</button><button class="btn sec" id="ok">Ahora no</button><p class="mut">Las encuentras cuando quieras en Perfil, Ajustes, Ayuda.</p>`);
  $('#nv').onclick = () => recorrido(true); $('#ok').onclick = closeSheet;
};

/* ---------- recorrido: lo principal, señalado en la app de verdad ----------
   Cada paso es [qué señala, título, texto, qué hacer antes]. Lo que se señala es un selector o una función que devuelve un rectángulo. solo: nada más lo nuevo.
   Espera a que termine la apertura del planeta, porque mientras dura no hay botones que señalar. */
const recorrido = async (solo = false) => {
  $('#tour')?.remove(); closeSheet(); solo = solo === true; if (tab !== 'ruta' || !solo) { tab = 'ruta'; render(true); } pon('nico:tour', '1'); pon('nico:noved', NOV);
  const mq = () => $('.hero .mq'), con3d = () => mq() && !mq().classList.contains('sin'), esperaA = async (f, ms) => { const t = Date.now(); while (!f() && Date.now() - t < ms) await new Promise(r => setTimeout(r, 120)); return f(); };
  await esperaA(() => !document.body.classList.contains('apertura') && (!con3d() || $('.hero .mq-c.lista')), 30000); if (tab !== 'ruta' || R || !stage.hidden || $('#tour')) return;
  const zona = () => { const a = $('#top').getBoundingClientRect().bottom + 8, b = $('.hero .ht').getBoundingClientRect().top - 30; return new DOMRect(18, a, innerWidth - 36, Math.max(120, b - a)); }, camion = () => { const p = PLANETA.donde(); return p ? new DOMRect(p.x - 46, p.y - 46, 92, 92) : zona(); };
  const ciudad = () => esperaA(() => { if (PLANETA.dentro) return true; PLANETA.entra(); return false; }, 6000), mundo = () => esperaA(() => { if (!PLANETA.dentro) return true; PLANETA.sal(); return false; }, 6000);
  const MAPA = con3d() && PLANETA.dentro ? [[zona, 'Muévete por tu ciudad', 'Arrastra con un dedo. Con dos te acercas y la giras. Cada número es una lección de esta parada.', ciudad], [camion, 'Este es tu camión', 'Avanza contigo en cada lección. Mantenlo presionado para abrir su taller y cambiarle color, caja y rines. Al estudiar ganas piezas nuevas.', ciudad], [zona, 'Viaja por el planeta', 'El botón del mundo te saca de la ciudad. Gira con un dedo y acércate con dos. Para entrar a la parada que marca la mira, toca Entrar.', mundo]] : [];
  const NUEVO = [...MAPA, ['#evb', 'Evento del día', 'Cada día llega un caso corto. Tócalo, resuélvelo y suma puntos.', ciudad], ...(TANQUE.premium() ? [] : [['#ta0', 'Tu tanque de diésel', `Tienes ${TANQUE.LLENO} litros al día y cada lección nueva gasta uno. Mañana amanece lleno otra vez. Repasar no gasta.`]]), ['.repisa', 'Tu colección', 'Aquí están tu camión, tu pasaporte y tus cargas. Cada examen que pasas te da un sello para el pasaporte.'], ['#tabs [data-t=palabras]', 'La tarifa completa', 'En el curso México, entra a Consulta y toca Tarifa. Busca un producto, como tenis o café, y ve su arancel, sus permisos y sus notas. Ahí también están el dólar del día, las seis reglas y las claves del pedimento.'], ['#tabs [data-t=yo]', 'Tu cuarto', 'Aquí están tus trofeos, tu barco, tu racha y todo lo que ganas. Toca cualquier cosa para abrirla. También puedes poner tu foto.']].filter(p => typeof p[0] === 'function' || $(p[0]));
  const P = solo ? NUEVO : [['#cont', 'Tu siguiente lección', 'Este botón siempre te lleva a lo que sigue. Si solo haces una cosa al día, que sea esta.'], ...MAPA, ['.mapa .via', 'El mapa de tu viaje', 'Cada parada es una unidad. Tócala para saber qué pasa ahí. Al pasar su examen, tu carga avanza.', ciudad], ['#tabs [data-t=repaso]', 'Repaso', 'Lo que aprendes regresa aquí justo antes de que se te olvide.'], ['#tabs [data-t=casos]', 'Casos', 'Práctica libre: aprende a llenar un pedimento, clasifica o resuelve un caso.'], ['#tabs [data-t=yo]', 'Tu cuarto', 'Aquí se junta lo que ganas: trofeos, sellos y piezas. El engrane abre tus ajustes.'], ['#cu', 'Tus cursos', 'Aquí cambias entre México, Legislación Aduanera y Estados Unidos.']];
  document.body.insertAdjacentHTML('beforeend', '<div id="tour" role="dialog" aria-modal="true" aria-label="Recorrido"><button class="foco" aria-hidden="true" tabindex="-1"></button><div class="globo"></div></div>');
  if (!P.length) return $('#tour').remove(); if (solo && $('.hero .mq-g')) $('.hero .mq-g').hidden = true;
  const T = $('#tour'), F = $('.foco', T), g = $('.globo', T), sitio = () => { const d = P[i]?.[0]; return typeof d === 'function' ? d() : $(d)?.getBoundingClientRect(); }; let i = 0;
  const reloj = setInterval(() => marca(), 90); // el camión y el planeta se mueven: el círculo los sigue
  const fin = () => { clearInterval(reloj); if (MAPA.length && !PLANETA.dentro) ciudad(); T.remove(); removeEventListener('resize', pone); removeEventListener('scroll', marca); abreBajo(false); window.scrollTo(0, 0); pista(); setTimeout(invitado, 400); if (hechas(S.curso)[0]) ofrece(); };
  const marca = () => { const r = P[i] && sitio(); if (!r) return; const m = 6; Object.assign(F.style, { left: r.left - m + 'px', top: r.top - m + 'px', width: r.width + m * 2 + 'px', height: r.height + m * 2 + 'px' }); const abajo = r.top > innerHeight / 2; g.style.top = abajo ? '' : r.bottom + 24 + 'px'; g.style.bottom = abajo ? innerHeight - r.top + 24 + 'px' : ''; };
  const pone = () => { const d = P[i][0], e = typeof d === 'function' ? mq() : $(d); if (!e) return fin(); const v = !!e.closest('#bajo'); abreBajo(v); if (v) { const b = $('#bajo'); b.style.transition = 'none'; b.scrollTop += Math.max(0, e.getBoundingClientRect().bottom - $('#tabs').getBoundingClientRect().top + 16); } marca(); };
  const ve = () => { if (i >= P.length) return fin(); P[i][3]?.(); g.innerHTML = `<div class="dice"><div><small>${i + 1} de ${P.length}</small><h3>${P[i][1]}</h3><p>${P[i][2]}</p></div>${D.cara(i ? 'ok' : 'wow')}</div><div class="two"><button class="btn sec chico" id="tx">Saltar</button><button class="btn chico" id="ts">${i === P.length - 1 ? 'Listo' : 'Siguiente'}</button></div>`; $('#tx').onclick = fin; $('#ts').onclick = F.onclick = () => { i++; ve(); }; pone(); A.go(g, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 220 }); $('#ts').focus({ preventScroll: true }); };
  T.onkeydown = e => { if (e.key === 'Escape') fin(); }; addEventListener('resize', pone);
  // la página no se mueve durante el recorrido; si iPhone la desliza por inercia, el círculo la sigue
  for (const t of ['touchmove', 'wheel']) T.addEventListener(t, e => e.preventDefault(), { passive: false }); addEventListener('scroll', marca, { passive: true }); ve();
};

/* ---------- pantallas ---------- */
let tab = 'ruta';
const TABS = [['ruta', 'Ruta'], ['repaso', 'Repaso'], ['casos', 'Casos'], ['palabras', 'Consulta'], ['yo', 'Perfil']];
let abierta = null, vista = mx() ? 'mapa' : 'conceptos';
const mapaHoy = () => { const h = here(); return { curso: S.curso, paradas: paradasDe(S.curso), act: h ? h[0] : CURSO.length - 1, sig: h ? h[1] : -1, hechas: STOPS.map((_, k) => h ? !!S.done[lid(h[0], k)] : true), cria: cria(), hora: new Date().getHours() }; }; // lo que pide PLANETA.pinta
/* Lo tuyo: todo lo de Ruta que no es el mapa va en un panel que sube. La página no se desliza */
let bajo = false, bajoY = 0;
const abreBajo = (si) => { const b = $('#bajo'), antes = bajo; bajo = si; if (!b) return; b.classList.toggle('ab', si); b.style.transform = ''; b.inert = !si; $('#lt').setAttribute('aria-expanded', si); if (si && !antes) { b.scrollTop = bajoY = 0; $('#bjx').focus({ preventScroll: true }); } if (!si && b.contains(document.activeElement)) $('#lt').focus({ preventScroll: true }); };
const conectaBajo = () => {
  const b = $('#bajo'), c = $('.bj-a', b); $('#lt').onclick = () => abreBajo(true); $('#bjx').onclick = $('#bjv').onclick = () => abreBajo(false); b.scrollTop = bajoY; b.onscroll = () => { bajoY = b.scrollTop; }; b.onkeydown = (e) => { if (e.key === 'Escape') abreBajo(false); };
  // se cierra jalándolo de arriba
  let y0 = null, t = 0; c.onpointerdown = (e) => { if (e.target.closest('button')) return; y0 = e.clientY; t = e.timeStamp; b.style.transition = 'none'; try { c.setPointerCapture(e.pointerId); } catch { /* igual sirve */ } };
  c.onpointermove = (e) => { if (y0 !== null) b.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; };
  c.onpointerup = c.onpointercancel = (e) => { if (y0 === null) return; const d = e.clientY - y0; y0 = null; b.style.transition = ''; b.style.transform = ''; if (d > 110 || (d > 24 && d / (e.timeStamp - t) > .5)) abreBajo(false); };
};
/* ---------- tu cuarto: los datos que dibuja y las hojas que abre ---------- */
const subYo = (t, html) => `<div class="yo-sub"><div class="yo-at"><button id="yov" aria-label="Volver a tu perfil">${ic.volver}</button><h1>${t}</h1></div>${html}</div>`;
const miSemana = () => [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return [d, S.days[key(d)] || 0]; });
const firmes = () => Object.entries(S.words).filter(([i, w]) => byId[i] && w.b >= 3).length;
const miNivel = () => { const n = NIVEL.filter(x => S.xp >= x[0]).length - 1, sig = NIVEL[n + 1]; return { nombre: NIVEL[n][1], sig, pc: sig ? 100 * (S.xp - NIVEL[n][0]) / (sig[0] - NIVEL[n][0]) : 100 }; };
const miCuarto = () => {
  const p = perfil(), n = miNivel(), W = miSemana(), [a, b] = hechas(S.curso);
  return { apodo: p.apodo, img: p.img, foto: p.foto, color: p.color, ini: [...(p.apodo || '?')][0].toUpperCase(), nivel: n.nombre, sig: n.sig ? n.sig[0] - S.xp : 0, pc: n.pc, racha: S.streak, firmes: firmes(), xp: S.xp, meta: S.goal, sem: W.map(w => w[1]), dias: W.map(w => 'dlmmjvs'[w[0].getDay()].toUpperCase()),
    logros: LOGROS().map(l => l[3] >= l[4]), iconos: LOGROS().map(l => ic[l[0]]), pct: Math.round(100 * a / b), curso: CURSOS[S.curso].corto || CURSOS[S.curso].n, carga: cargaDe(S.curso).map(x => x.k), T: CURSO.length, cria: cria(), cargas: ALBUM.cuantas(), cargasT: ALBUM.total, camion: CAMION.codigo(), placa: CAMION.placa(), piezas: CAMION.cuantas(), sellos: PASAPORTE.llevas(), pend: PASAPORTE.pend().length, litros: TANQUE.quedan(), pre: TANQUE.premium() };
};
const hojaYo = (html) => { sheet(`${html}<button class="btn" id="ok">Listo</button>`); $('#ok').onclick = closeSheet; };
const HOJAS = {
  barco: () => { hojaYo(barcoCard()); $('#mani').onclick = manifiesto; },
  logros: () => { const L = LOGROS(); hojaYo(`<div><h2>Tus logros</h2><p>Llevas ${L.filter(l => l[3] >= l[4]).length} de ${L.length}. Cada uno es un trofeo en tu repisa.</p></div><ul class="logros">${L.map(([i, t, d, v, m]) => `<li class="${v >= m ? 'si' : ''}"><i>${ic[i]}</i><b>${t}</b><span>${v >= m ? 'Conseguido' : `${d}. ${Math.min(v, m)} de ${m}`}</span></li>`).join('')}</ul>`); },
  semana: () => { const W = miSemana(), max = Math.max(S.goal, ...W.map(w => w[1])); hojaYo(`<div class="semana"><h2>Esta semana</h2><div class="week">${W.map(([d, v]) => `<div class="${v ? 'si' : ''}"><u><p style="height:${v ? Math.max(24, 100 * v / max) : 0}%"><span>${v || ''}</span></p></u><span>${'dlmmjvs'[d.getDay()].toUpperCase()}</span></div>`).join('')}</div></div><div class="tres"><div><i>${ic.fuego}</i><b>${S.streak}</b><span>racha de hoy</span></div><div><i>${ic.bandera}</i><b>${S.best}</b><span>mejor racha</span></div><div><i>${ic.ok}</i><b>${S.shields}</b><span>${S.shields === 1 ? 'comodín' : 'comodines'}</span></div></div><p class="mut">Cada comodín salva un día que faltes. Ganas otro cada 7 días seguidos.</p>`); },
  curso: () => { const n = miNivel(), [a, b] = hechas(S.curso); hojaYo(`<h2>Tu curso</h2><div class="pct"><b>${Math.round(100 * a / b)}<small>%</small></b><p>del curso ${CURSOS[S.curso].n}<br><span class="mut">${a} de ${b} lecciones</span></p></div><section class="nivel"><div><b>${n.nombre}</b><span>${n.sig ? `Faltan ${n.sig[0] - S.xp} puntos para ${n.sig[1]}` : 'Nivel más alto'}</span></div><div class="meter gorda"><i style="width:${n.pc}%"></i></div></section>${CONSTANCIA.perfil()}${CARRERA.entrada()}<button class="btn sec" id="cuc">Cambiar de curso</button>`); CARRERA.conecta(); $('#cuc').onclick = elegir; }
};
const screens = {
  ruta() {
    const h = here(), t = S.days[key()] || 0, n = Math.floor(new Date(key() + 'T12:00') / 864e5), first = Math.floor(new Date('2026-12-30T12:00') / 864e5);
    const r = RETOS[((n - first) % RETOS.length + RETOS.length) % RETOS.length], did = S.reto === key() + S.curso || (S.curso === 'us' && S.reto === key());
    const mon = (new Date().getDay() + 6) % 7, wk = [...'LMMJVSD'].map((l, i) => { const k = plus(i - mon); return { l, k, on: !!S.days[k] }; });
    const artHoy = ARTS[((n - first) % ARTS.length + ARTS.length) % ARTS.length], reto = mx() ? CLAS[Object.keys(CLAS)[((n - first) % 28 + 28) % 28]] : null;
    if (abierta === null) abierta = h ? h[0] : -1;
    const u0 = h && CURSO[h[0]], listas = h ? STOPS.filter((_, i) => S.done[lid(h[0], i)]).length : 7;
    const [hl, ht] = hechas(S.curso), hora = new Date().getHours();
    // Nico: duerme de noche si ya cumpliste, se asusta si la racha está por perderse
    const pose = t >= S.goal ? (hora >= 21 || hora < 5 ? 'duerme' : 'ok') : S.streak && !t && hora >= 20 ? 'susto' : hl ? 'vuela' : 'caja';
    return `<div class="wrap hoja"><section class="hero ${h ? '' : 'hfin'}">${PLANETA.pinta(mapaHoy())}${EVENTO.aviso()}
        <div class="ht"><div class="hnico">${bot(pose === 'caja' ? 'vuela' : pose)}</div><p>${h ? `${hl ? '' : 'Empieza aquí. '}Parada ${h[0] + 1} de ${CURSO.length}, ${esc(u0.place)}` : 'Curso completo'}</p><h1>${h ? esc(u0.title) : 'Llegaste a tu tienda'}</h1><p class="meta-u">${h ? esc(u0.goal) : 'Ya hiciste todas las lecciones. Sigue con Repaso y Casos.'}</p>
        ${h ? `<div class="hpas" role="img" aria-label="${listas} de 7 lecciones hechas">${STOPS.map((_, k) => `<i class="${S.done[lid(h[0], k)] ? 'on' : k === h[1] ? 'va' : ''}"></i>`).join('')}</div>` : ''}
        <button class="btn hbtn" id="cont"><span>${h ? (S.done[lid(0, 0)] ? 'Continuar' : 'Empezar') : 'Ir a'}: <b>${h ? parada(...h)[1] : 'Repaso'}</b></span>${ic.ir}</button>${h ? '' : CONSTANCIA.boton()}</div><button class="lt" id="lt" aria-expanded="${bajo}" aria-controls="bajo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>Lo tuyo</button></section>
      <button class="bj-v" id="bjv" tabindex="-1" aria-hidden="true"></button><section class="bajo ${bajo ? 'ab' : ''}" id="bajo" aria-label="Lo tuyo" ${bajo ? '' : 'inert'}><div class="bj-a"><h2>Lo tuyo</h2><button id="bjx" aria-label="Cerrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="bj-c hoja">
      ${PLAN.carta()}${VECINOS.carta()}
      <section id="tareas" hidden></section>
      ${S.prod ? '' : `<button class="elige" id="eli"><span>${Object.keys(PRODUCTOS.P).slice(0, 3).map(k => PRODUCTOS.dibuja(k)).join('')}</span><span><b>Elige tu primera carga</b><small>Un producto que viaja contigo. Las clases se cuentan con él.</small></span>${ic.ir}</button>`}${viaje()}
      ${hl ? `<section class="repisa"><h2>Tu colección</h2><div>${CAMION.teja()}${PASAPORTE.teja()}${ALBUM.teja()}</div></section>` : ''}<div class="duo"><section class="dato d1"><i>${ic.palabras}</i><span>Lecciones</span><b>${hl}<small> de ${ht}</small></b></section><section class="dato d2"><i>${ic.fuego}</i><span>Racha</span><b>${S.streak}<small> ${S.streak === 1 ? 'día' : 'días'}</small></b></section></div>
      <section class="hoy"><div><b>${t >= S.goal ? 'Meta cumplida' : 'Tu meta de hoy'}</b><span>${t} de ${S.goal} puntos</span></div><div class="meter gorda"><i style="width:${Math.min(100, 100 * t / S.goal)}%"></i></div>
        <div class="sem" role="img" aria-label="Días practicados esta semana: ${wk.filter(w => w.on).length}">${wk.map(w => `<i class="${w.on ? 'on' : ''} ${w.k === key() ? 'hoy' : ''}">${w.on ? ic.ok : w.l}</i>`).join('')}</div></section>
      <section class="reto ${reto ? 'conilus' : 'alto'}">${reto ? `<span class="plato">${D.prod[Object.keys(CLAS).find(k => CLAS[k] === reto)]}</span>` : ''}<div><h3>Reto del día</h3><p>${reto ? `Clasifica: ${esc(low(reto.n))}` : ley() ? `¿Qué artículo es? ${esc(artHoy[1])}` : esc(r[0])}</p></div>${did ? `<span class="redondo hecho" role="img" aria-label="Hecho. Mañana hay otro.">${ic.ok}</span>` : `<button class="redondo" id="reto" aria-label="${mx() ? 'Clasificar' : ley() ? 'Contestar' : 'Traducir'}">${ic.ir}</button>`}</section>
      <div class="rcab"><h2>Tu ruta</h2><p>Cada unidad es una parada. Pasa su examen y tu carga avanza.</p>${!S.skips[S.curso] && !S.ubic?.[S.curso] && hl < 7 ? '<button class="liga" id="ubi">¿Ya sabes algo? Haz 8 preguntas y te ubico</button>' : ''}</div><div class="ruta">`
      + CURSO.map((u, ui) => {
        const ok = open(ui), dn = STOPS.filter((_, i) => S.done[lid(ui, i)]).length;
        return `<details class="uni ${abierta === ui ? 'abre' : ''} ${ok ? '' : 'locked'} ${dn === 7 ? 'fin7' : ''} c${ui % 5}" data-u="${ui}" ${abierta === ui ? 'open' : ''}><summary><span class="num">${dn === 7 ? ic.ok : ui + 1}</span><span><b>${esc(u.title)}</b><small>${esc(u.place)}, nivel ${esc(u.level.toLowerCase ? (es() ? u.level.toLowerCase() : u.level) : u.level)}. ${dn} de 7</small></span>${ok ? ic.abajo : ic.candado}</summary>
        <div class="den"><div class="aro" aria-label="${dn} de 7">${STOPS.map((_, i) => `<i class="${S.done[lid(ui, i)] ? 'on' : ''}"></i>`).join('')}</div><p>${esc(u.goal)}</p><p class="por"><b>${esc(u.place)}.</b> ${esc(u.por)}</p><div class="two">${ok ? `<button class="btn sec chico" data-guide="${ui}">Leer apuntes</button>` : `<button class="btn sec chico" data-jump="${ui}">Saltar aquí</button>`}</div>
        <div class="lecs">${STOPS.map((_, i) => { const [k, name, sub] = parada(ui, i), done = S.done[lid(ui, i)], c = can(ui, i), now = h && h[0] === ui && h[1] === i;
          return `<button class="lec ${done ? 'done' : c ? '' : 'off'} ${now ? 'now' + (nueva ? ' nueva' : '') : ''}" data-play="${ui},${i}" ${c ? '' : 'disabled'} aria-label="${name}, ${esc(u.title)}${done ? ', hecha' : c ? '' : ', bloqueada'}"><span class="lat">${ic[k]}</span><span><b>${name}</b><small>${sub}</small></span>${done ? `<em>${done}%</em>` : now ? '<em>Sigue</em>' : c ? '' : ic.candado}</button>`; }).join('')}</div></div></details>`;
      }).join('') + '</div></div></section></div>';
  },
  repaso() {
    const d = due().length, seen = Object.keys(S.words).filter(i => byId[i]).length, mal = S.miss.filter(i => byId[i]).length, row = (id, i, b, s, n, off) => `<button class="row ${id === 'r1' ? 'main' : ''}" id="${id}" ${off ? 'disabled style="opacity:.55"' : ''}><span class="ic">${ic[i]}</span><span><b>${b}</b><small class="mut">${s}</small></span><em>${n}</em></button>`;
    return `<div class="cap">${bot('guino', 'asoma-cap')}<h1>${d ? `Te ${d === 1 ? 'toca' : 'tocan'} ${d} hoy` : seen ? 'Vas al corriente' : 'Aquí vas a repasar'}</h1>
      <p>${seen ? 'Aquí regresa lo que ya aprendiste, justo cuando se te está por olvidar: al día siguiente, a los 3, 7, 14 y 30 días.' : 'Haz tu primera lección en Ruta. Lo que aprendas aparece aquí para que no se te olvide.'}</p></div><div class="pane"><div class="stack">
      ${PLAN.fila()}
      ${row('r1', 'repaso', 'Repaso del día', 'Lo que ya casi se te olvida', d || '', !seen)}${row('r2', 'error', 'Mis errores', 'Hasta que salgan bien', mal || '', !mal)}${dudas().length ? row('r6', 'palabras', 'Clases por releer', 'Las que marcaste con "No le entendí"', dudas().length) : ''}
      ${row('r7', 'sello', 'Examen como en la escuela', 'Escoges temas, preguntas y tiempo', S.exs?.[0]?.c === S.curso ? (S.exs[0].p / 10).toFixed(1).replace('.0', '') : '')}${row('r3', 'reloj', 'Contrarreloj', 'Todas las que puedas en 60 segundos', S.sprint || '', seen < 4)}${es() ? '' : row('r4', 'voz', 'Puro oído', 'Escucha y escribe', '', seen < 4 || !canSay())}
      ${SR && !es() ? row('r5', 'mic', 'Pronunciación', 'Di frases y revisa si se te entiende', '', seen < 4 || !canMic()) : ''}</div></div>`;
  },
  casos() {
    if (mx()) return `<div class="cap">${bot('lupa', 'asoma-cap')}<h1>Casos prácticos</h1><p>Práctica libre con productos y números. No necesitas ir en orden y puedes repetir las veces que quieras.</p></div><div class="pane">
      ${HISTORIA.entrada()}
      ${INSPECTOR.entrada()}
      <button class="caso" id="pd"><span class="ic">${ic.sello}</span><span><b>Pedimento desde cero</b><small>${pasoTaller() < 0 ? 'Llena uno completo, con documentos distintos cada vez.' : 'Te enseño a llenarlo parte por parte y luego practicas.'}</small></span><em>${pasoTaller() < 0 ? S.peds || 0 : `${TALLER.filter((_, n) => S.done['ped-' + n]).length}/${TALLER.length}`}</em></button>
      ${BUSCA.entrada()}
      <button class="caso" id="cl"><span class="ic">${ic.etiqueta}</span><span><b>Clasifica un producto</b><small>Encuentra capítulo, partida y subpartida de un producto real.</small></span><em>${S.clas || 0}</em></button>
      <button class="caso" id="imp"><span class="ic">${ic.pesos}</span><span><b>Calcula lo que se paga</b><small>Valor en aduana, IGI, DTA e IVA de una importación.</small></span><em>${S.imp || 0}</em></button>
      <div class="card"><h3>Cómo clasificar</h3><ol><li>Conoce el producto: qué es, de qué está hecho, para qué sirve.</li><li>Elige el capítulo y revisa sus notas.</li><li>Elige la partida que mejor lo describe.</li><li>Elige la subpartida comparando el mismo nivel.</li><li>En la vida real, sigues con la fracción y el NICO en la tarifa.</li></ol></div>
      <div class="card"><h3>Cómo calcular</h3><dl class="facts"><div><dt>Valor en aduana</dt><dd>precio + flete + seguro</dd></div><div><dt>IGI</dt><dd>valor × tasa</dd></div><div><dt>DTA</dt><dd>valor × 0.008</dd></div><div><dt>IVA</dt><dd>(valor + IGI + DTA) × 16%</dd></div></dl><small class="mut">Simplificado: no incluye prevalidación, cuotas compensatorias ni otros gastos. El DTA tiene un mínimo fijo.</small></div></div>`;
    if (ley()) return `<div class="cap">${bot('lupa', 'asoma-cap')}<h1>Practica la ley</h1><p>Memoriza artículos y resuelve casos de cualquier unidad, en el orden que quieras.</p></div><div class="pane">
      ${HISTORIA.entrada()}
      ${INSPECTOR.entrada()}
      <button class="caso" id="pd"><span class="ic">${ic.sello}</span><span><b>Pedimento desde cero</b><small>${pasoTaller() < 0 ? 'Llena uno completo, con documentos distintos cada vez.' : 'Te enseño a llenarlo parte por parte y luego practicas.'}</small></span><em>${pasoTaller() < 0 ? S.peds || 0 : `${TALLER.filter((_, n) => S.done['ped-' + n]).length}/${TALLER.length}`}</em></button>
      <button class="caso" id="ar"><span class="ic">${ic.palabras}</span><span><b>¿Qué artículo es?</b><small>Diez preguntas para aprenderte los artículos clave.</small></span><em>${S.arts || 0}</em></button>
      <button class="caso" id="cs1"><span class="ic">${ic.chat}</span><span><b>Resuelve un caso</b><small>Una situación real y cuatro preguntas.</small></span><em>${S.leyes || 0}</em></button>
      <div class="card"><h3>Cómo resolver un caso</h3><ol><li>Separa los hechos: quién, qué mercancía, cuánto y cuándo.</li><li>Ubica el tema: despacho, valor, régimen o revisión.</li><li>Busca el artículo y su plazo.</li><li>Aplica la regla y revisa si hay excepción.</li></ol></div>
      <div class="card"><h3>Plazos que más preguntan</h3><dl class="facts"><div><dt>Abandono, regla general</dt><dd>2 meses, art. 29</dd></div><div><dt>Defensa en el PAMA</dt><dd>10 días hábiles, art. 150</dd></div><div><dt>Resolución del PAMA</dt><dd>4 meses, art. 153</dd></div><div><dt>Depósito fiscal</dt><dd>24 meses, art. 119-A</dd></div><div><dt>Patente aduanal</dt><dd>20 años, art. 159</dd></div></dl></div></div>`;
    return `<div class="cap">${bot('calc', 'asoma-cap')}<h1>Cuánto cuesta de verdad</h1><p>Cada caso es un embarque distinto. Lees los datos en inglés y calculas arancel, cuotas y costo final, como lo haría un importador.</p></div><div class="pane">
      ${HISTORIA.entrada()}
      ${INSPECTOR.entrada()}
      <button class="btn" id="caso">Nuevo caso</button>
      <div class="nums"><div><b>${S.casos}</b><span>resueltos</span></div><div><b class="sm">0.3464%</b><span>MPF</span></div><div><b class="sm">0.125%</b><span>HMF, solo barco</span></div></div>
      <div class="card"><h2>La receta</h2><dl class="facts"><div><dt>Customs value</dt><dd>piezas × precio</dd></div><div><dt>Duty</dt><dd>valor × tasa</dd></div><div><dt>MPF</dt><dd>mín. $34.58, máx. $670.86</dd></div><div><dt>HMF</dt><dd>solo si va por barco</dd></div><div><dt>Landed cost</dt><dd>todo sumado</dd></div></dl>
      <small class="mut">Mínimo y máximo del MPF vigentes del 1 de octubre de 2026 al 30 de septiembre de 2027. Los productos y sus tasas son inventados para practicar.</small></div></div>`;
  },
  palabras() {
    const mapa = es() && vista === 'mapa';
    return `<div class="cap">${bot('piensa', 'asoma-cap')}<h1>Consulta</h1><p>${ley() ? 'Los conceptos del curso y los artículos que más se usan.' : mx() ? 'La tarifa completa, el dólar del día y tu diccionario de conceptos.' : `Las ${WORDS.length} palabras del curso con su significado y audio.`}</p></div><div class="pane">${es() ? `<div class="seg ${mapa ? 'der' : ''}"><button data-v="conceptos" aria-pressed="${!mapa}">Conceptos</button><button data-v="mapa" aria-pressed="${mapa}">${ley() ? 'Artículos' : 'Tarifa'}</button></div>` : ''}
      ${mapa && ley() ? `<p>Los ${ARTS.length} artículos clave. Practícalos en Casos.</p><ul class="secc arts">${ARTS.map(x => `<li><b>${x[0]}</b><span>${esc(x[1])}</span></li>`).join('')}</ul><small class="mut">Resumidos. El texto completo está en Perfil, Ajustes, en Datos y fuentes.</small>` : mapa ? TARIFA.pinta() : `<div class="filters"><input type="search" id="q" placeholder="Buscar" aria-label="Buscar"><select id="fu" aria-label="Unidad"><option value="">Unidades</option>${CURSO.map((u, i) => `<option value="${i}">${esc(u.title)}</option>`).join('')}</select><select id="fs" aria-label="Estado"><option value="">Estado</option><option value="1">Lo que ya vi</option><option value="2">Lo que me cuesta</option></select><select id="fo" class="todo" aria-label="Orden"><option value="u">Ordenar: por unidad</option><option value="a">Ordenar: de la A a la Z</option><option value="z">Ordenar: de la Z a la A</option><option value="d">Ordenar: lo que menos domino</option></select></div><ul class="words" id="list"></ul>`}</div>`;
  },
  // Perfil tiene tres pantallas: tu cuarto (js/cuarto.js), Amigos y Ajustes
  yo() {
    if (vistaYo === 'amigos') return subYo('Amigos', `<section id="amigos"></section><section id="grupos"></section><section id="salon"></section>`);
    if (vistaYo === 'ajustes') return subYo('Ajustes', `${TANQUE.fila()}
      <div class="card" id="aj"><h2>A tu gusto</h2>
        <div class="set"><label for="goal">Meta diaria</label><select id="goal">${[[15, 'Leve, 15'], [30, 'Normal, 30'], [50, 'Fuerte, 50'], [80, 'Con todo, 80']].map(([v, n]) => `<option value="${v}" ${S.goal === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div class="set"><span>Avisos</span><button class="btn sec chico" id="rc">${!avisoYa() ? 'Activar' : avisoYa().h == null ? 'Mensajes' : horaT(avisoYa().h)}</button></div><div class="set"><label for="modo">Tema</label><select id="modo">${[['auto', 'Como el teléfono'], ['claro', 'Claro'], ['oscuro', 'Oscuro']].map(([v, n]) => `<option value="${v}" ${S.modo === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div class="set"><label for="tap">${es() ? 'Leer las piezas al armar oraciones' : 'Decir la palabra al tocarla'}</label><input type="checkbox" id="tap" ${S.tap ? 'checked' : ''}></div>
        ${window.SONIDO?.ajuste() || ''}
        ${SR ? `<div class="set"><label for="mic">Ejercicios de hablar</label><input type="checkbox" id="mic" ${S.mic ? 'checked' : ''}></div>` : ''}</div>
      <div class="card"><h2>Ayuda</h2><button class="btn sec" id="ay">Cómo se usa Nico</button><button class="btn sec" id="ot">Ver la bienvenida otra vez</button></div>
      <div class="card" id="cuenta"></div>
      <div class="card"><h2>Datos y fuentes</h2><p>Curso de ${CURSOS[S.curso].n}, revisado el ${CURSOS[S.curso].fuentes.fecha}. ${esc(CURSOS[S.curso].fuentes.nota)}</p>${CURSOS[S.curso].fuentes.links.map(l => `<a href="${l[1]}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join('')}</div><button id="ver">Nico, versión ${VERSION}</button>`);
    return CUARTO.pinta(miCuarto());
  }
};

/* ---------- casos de costo ---------- */
const $m = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const PROD = [['ceramic mugs', 'tazas de cerámica', 3, 9], ['cotton T-shirts', 'playeras de algodón', 4, 12], ['wooden chairs', 'sillas de madera', 22, 60], ['leather belts', 'cinturones de piel', 8, 20], ['glass jars', 'frascos de vidrio', 1, 4], ['plastic toys', 'juguetes de plástico', 2, 9], ['bottles of hot sauce', 'botellas de salsa picante', 2, 5], ['kitchen knives', 'cuchillos de cocina', 6, 18]];
const newCase = () => {
  const p = take(PROD, 1)[0], units = (2 + Math.random() * 38 | 0) * 50, price = r2(p[2] + Math.random() * (p[3] - p[2]) | 0) + take([0, .25, .5], 1)[0];
  if (units * price <= 2500) return newCase();
  const ship = Math.random() < .4, tm = Math.random() < .45, rate = take([2.5, 3, 4, 5, 6, 8], 1)[0], freight = (6 + Math.random() * 20 | 0) * 100, broker = take([125, 150, 175, 200], 1)[0];
  const v = r2(units * price), duty = tm ? 0 : r2(v * rate / 100), extra = tm ? 0 : r2(v * .1), mpf = tm ? 0 : Math.min(670.86, Math.max(34.58, r2(v * .003464))), hmf = ship ? r2(v * .00125) : 0;
  const total = r2(v + duty + extra + mpf + hmf + freight + broker), unit = r2(total / units);
  const from = ship ? ['Veracruz', 'Houston', 'by ship'] : take([['Puebla', 'Dallas', 'by truck'], ['Monterrey', 'San Antonio', 'by truck'], ['Querétaro', 'Chicago', 'by truck']], 1)[0];
  const facts = [['Product', p[0]], ['Quantity', units.toLocaleString('en-US') + ' units'], ['Price, FOB', $m(price) + ' per unit'], ['Route', `${from[0]} to ${from[1]}, ${from[2]}`], ['Qualifies for USMCA', tm ? 'Yes, and it is claimed' : 'No'], ['Duty rate', tm ? 'Free under USMCA' : rate + '%'], ...(tm ? [] : [['Section 301 duty', '10%']]), ['International freight', $m(freight)], ['Customs broker', $m(broker)]];
  const html = `<div class="card"><dl class="facts">${facts.map(f => `<div><dt>${f[0]}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl></div>`;
  const q = (phrase, n, why, hint, tol) => ({ k: 'num', h: `Caso: ${p[1]}`, html, phrase, n, a: $m(n), why, hint, tol });
  const L = [q('What is the customs value?', v, `${units} × ${$m(price)}. El flete internacional no entra en el valor de aduana de EE. UU.`, 'Multiplica las piezas por el precio. El flete no entra aquí.')];
  if (tm) L.push({ k: 'pick', en: 1, h: 'T-MEC', phrase: 'The goods qualify and USMCA is claimed. Which costs disappear?', a: 'The duty and the MPF', o: mix(['The duty and the MPF', 'Only the freight', 'All the costs', 'Only the broker fee']), why: 'Con T-MEC bien reclamado no se paga el arancel ni el MPF. Flete, broker y HMF siguen.' });
  else L.push(q('What is the total duty, including Section 301?', r2(duty + extra), `${$m(v)} × ${rate}% = ${$m(duty)}, más 10% de Section 301 = ${$m(extra)}.`, 'Saca la tasa normal y el 10% de Section 301, los dos sobre el valor en aduana, y súmalos.', .03), q('What is the MPF?', mpf, `${$m(v)} × 0.3464% = ${$m(r2(v * .003464))}.${mpf === 34.58 ? ' Queda debajo del mínimo, así que se paga $34.58.' : mpf === 670.86 ? ' Pasa del máximo, así que se paga $670.86.' : ''}`, 'Es 0.3464% del valor. Luego revisa el mínimo de $34.58 y el máximo de $670.86.'));
  L.push(ship ? q('What is the HMF?', hmf, `Va por barco: ${$m(v)} × 0.125%.`, 'Es 0.125% del valor en aduana.') : { k: 'pick', en: 1, h: 'HMF', phrase: 'Do you pay the harbor maintenance fee?', a: 'No, the goods travel by truck', o: mix(['No, the goods travel by truck', 'Yes, 0.125% of the value', 'Yes, 0.3464% of the value']), why: 'El HMF es solo para carga marítima.' });
  L.push(q('What is the total landed cost?', total, [$m(v), !tm && $m(r2(duty + extra)), !tm && $m(mpf), ship && $m(hmf), $m(freight), $m(broker)].filter(Boolean).join(' + '), 'Suma el valor, los impuestos y cuotas que apliquen, el flete y el broker.', .1), q('What is the landed cost per unit?', unit, `${$m(total)} ÷ ${units}. Lo compraste a ${$m(price)}.`, 'Divide el costo total entre las piezas.', .02));
  start({ q: L, xp: 15, title: 'Caso resuelto', text: `Cada pieza cuesta ${$m(unit)} puesta en ${from[1]}, no ${$m(price)}.`, win: () => { S.casos++; } });
};

const clasificar = () => { const ids = Object.keys(CLAS), v = S.vistos || [], id = take(ids.filter(i => !v.includes(i)), 1)[0] || take(ids, 1)[0]; S.vistos = [id, ...v.filter(i => i !== id)].slice(0, 20); const c = CLAS[id], q = M.clas(id, 3), last = c.o.at(-1)[0]; start({ q, xp: 10, title: 'Producto clasificado', text: `${c.n}: ${c.o.length === 2 ? last + '.00' : last}. En inglés: ${c.en}.`, win: () => { S.clas = (S.clas || 0) + 1; } }); };
const importar = () => {
  const [prod, a, b] = take([['Tazas de porcelana', 40, 160], ['Sillas de comedor', 90, 380], ['Audífonos con cable', 60, 240], ['Cuchillos de cocina', 50, 190], ['Lentes de sol', 30, 150], ['Bolsas de mano', 80, 420], ['Bicicletas', 200, 700]], 1)[0];
  const pre = (a + Math.random() * (b - a) | 0) * 1000, fle = (4 + Math.random() * 20 | 0) * 1000, seg = (1 + Math.random() * 5 | 0) * 500, tm = Math.random() < .35, tasa = take([5, 10, 15, 20, 25, 35], 1)[0];
  const v = pre + fle + seg, igi = tm ? 0 : r2(v * tasa / 100), dta = tm ? 0 : r2(v * .008), iva = r2((v + igi + dta) * .16), tot = r2(igi + dta + iva);
  const html = `<div class="card"><dl class="facts">${[['Producto', prod], ['Precio pagado', $m(pre)], ['Flete hasta México', $m(fle)], ['Seguro', $m(seg)], ['Origen', tm ? 'Estados Unidos, con certificación T-MEC' : 'País sin tratado'], ['Tasa de IGI', tm ? 'Exenta por T-MEC' : tasa + '%'], ['Régimen', 'Importación definitiva']].map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl></div>`;
  const q = (phrase, n, why, hint) => ({ k: 'num', h: 'Montos en pesos', html, phrase, n, a: $m(n), why, hint, tol: 1 });
  start({ q: [q('¿Cuál es el valor en aduana?', v, `${$m(pre)} + ${$m(fle)} + ${$m(seg)}.`, 'Suma el precio pagado, el flete y el seguro.'),
    ...(tm ? [{ k: 'pick', h: 'T-MEC', phrase: 'La mercancía es originaria y lo compruebas. ¿Qué dejas de pagar?', a: 'IGI y DTA', o: mix(['IGI y DTA', 'Solo el IVA', 'Todo', 'Nada']), why: 'El IVA sí se paga.' }] : [q('¿Cuánto es el IGI?', igi, `${$m(v)} × ${tasa}%.`, 'Multiplica el valor en aduana por la tasa.'), q('¿Cuánto es el DTA, a 8 al millar?', dta, `${$m(v)} × 0.008.`, '8 al millar es 0.008. Se aplica al valor en aduana.')]),
    q('¿Cuánto es el IVA?', iva, `(${[v, igi, dta].filter(Boolean).map($m).join(' + ')}) × 16%.`, 'Suma valor en aduana, IGI y DTA. A eso sácale 16%.'), q('¿Cuánto se paga en total de contribuciones?', tot, [igi, dta, iva].filter(Boolean).map($m).join(' + ') + '.', 'Suma solo IGI, DTA e IVA. El precio no es contribución.')],
    xp: 15, title: 'Cálculo resuelto', text: `Por ${$m(v)} de mercancía se pagan ${$m(tot)} de contribuciones.`, win: () => { S.imp = (S.imp || 0) + 1; } });
};

// Dudas del curso actual: se relee la clase y se contesta algo de ese tema
const dudas = () => (S.dudas || []).filter(d => es() && d.startsWith('ped:') || CURSO.some(u => u.id === d.split(':')[0]));
const releer = () => start({ q: dudas().slice(0, 4).flatMap(d => { const [id, n, i] = d.split(':'); if (id === 'ped') return [{ ...claseTaller(+n, +i), de: 1 }, mk.quiz(take(TALLER[n].quiz, 1)[0])]; const ui = CURSO.findIndex(u => u.id === id), u = CURSO[ui], c = lesson(ui, +n).find(x => x.id === d); return c ? [{ ...c, de: 1 }, +n < 3 ? (es() ? M.t2d : mk.en2es)(byId[`${id}:${+n * 4 + i * 2}`]) : mk.quiz(take(u.quiz, 1)[0])] : []; }), title: 'Dudas repasadas' });
// Taller: clase, preguntas y la sección de verdad
const claseTaller = (n, i) => { const s = TALLER[n].clases[i]; return { k: 'clase', s, i, de: TALLER[n].clases.length, id: `ped:${n}:${i}`, otra: s[3] }; };
const taller = (n) => {
  const T = TALLER[n], C = T.clases.map((_, i) => claseTaller(n, i)), Q = T.quiz.map(mk.quiz), q = [], sig = n + 1;
  C.forEach((c, i) => { q.push(c); if (i % 2 && Q.length > 1) q.push(Q.shift()); }); q.push(...Q);
  if (T.sec !== undefined) { const P = PEDIMENTO.nueva('', S.prod, perfil().apodo); P.V = {}; P.secs.slice(0, T.sec).forEach(s => s.f.forEach(k => P.V[k.id] = k.a)); q.push({ k: 'ped', una: 1, taller: 1, P, sec: P.secs[T.sec], n: T.sec, why: 'Ya sabes llenar esta parte.' }); }
  start({ q, xp: 15, title: 'Taller: ' + low(T.t), text: sig < TALLER.length ? `Sigue: ${low(TALLER[sig].t)}.` : 'Ya viste las cuatro secciones. Ahora llena uno completo.', win: p => { S.done['ped-' + n] = Math.max(1, p, S.done['ped-' + n] || 0); } });
};
const pasoTaller = () => TALLER.findIndex((_, n) => !S.done['ped-' + n]);
const menuPed = () => {
  const s = pasoTaller();
  sheet(`<div><h2>Pedimento desde cero</h2><p>${s < 0 ? 'Terminaste el taller. Practica las veces que quieras: cada pedimento es distinto.' : 'Primero te enseño cada parte y luego llenas uno completo.'}</p></div><div class="lecs">${TALLER.map((T, n) => `<button class="lec ${S.done['ped-' + n] ? 'done' : ''} ${n === s ? 'now' : ''}" data-n="${n}"><span class="lat">${ic[['palabras', 'caja', 'pesos', 'etiqueta', 'xp'][n]]}</span><span><b>${T.t}</b><small>${T.d}</small></span>${S.done['ped-' + n] ? `<em>${S.done['ped-' + n]}%</em>` : n === s ? '<em>Sigue</em>' : ''}</button>`).join('')}</div><button class="btn ${s < 0 ? '' : 'sec'}" id="ps">Llenar uno completo</button>`);
  const va2 = (f) => () => { closeSheet(); f(); }; $$('#sheet [data-n]').forEach(b => b.onclick = va2(() => taller(+b.dataset.n))); $('#ps').onclick = va2(pedimento);
};
const pedimento = () => {
  const P = PEDIMENTO.nueva(S.ultPed, S.prod, perfil().apodo); P.V = {}; S.ultPed = P.id;
  start({ q: [{ k: 'clase', s: ['Vas a llenar un pedimento', S.peds ? `Hoy importas: ${low(P.prod)}. Lee los documentos y llena las cuatro secciones.` : 'Es la declaración de una importación. Arriba tienes los documentos, como en la vida real. Abajo, los campos. Tócalos, busca el dato y llénalo. Si algo está mal, te digo por qué.', S.peds ? 'Ojo: los documentos traen datos que se parecen, pero no son los que van.' : `Hoy importas: ${low(P.prod)}. Ten a la mano una calculadora.`], i: 0, de: 1 }, ...P.secs.map((sec, n) => ({ k: 'ped', una: 1, P, sec, n, why: `Sección "${sec.t}" completa.` })), { k: 'pedfin', P }],
    xp: 20, title: 'Pedimento completo', text: P.tmec ? 'Con T-MEC comprobado solo se pagó IVA.' : P.triang ? 'Notaste que te lo vende un país y se hizo en otro.' : 'Ya sabes de dónde sale cada dato.', win: () => { S.peds = (S.peds || 0) + 1; } });
};
const articulos = () => start({ q: take(ARTS, 10).map(mk.arts), xp: 15, title: 'Artículos practicados', win: () => { S.arts = (S.arts || 0) + 1; } });
const unCaso = () => { const u = take(CURSO_LEY.filter(x => x.id !== S.ultCaso), 1)[0]; S.ultCaso = u.id; start({ q: u.caso[2].map((q, i) => mk.caso(u, i)), xp: 15, title: 'Caso resuelto', win: () => { S.leyes = (S.leyes || 0) + 1; } }); };

/* ---------- eventos ---------- */
const wire = {
  ruta() {
    const h = here();
    conectaBajo(); $('#cont').onclick = () => h ? play(...h) : (tab = 'repaso', render());
    PLANETA.usa($('.hero'), { ir: () => $('#cont')?.click(), toca: (k, i) => k === 'parada' ? verParada(i) : S.done[lid(h ? h[0] : CURSO.length - 1, i)] ? play(h ? h[0] : CURSO.length - 1, i) : 0, rotulo: (k, i) => { if (k === 'parada') return `<b>${esc(CURSO[i].place)}</b><small>${S.done[lid(i, 6)] ? 'Lista' : `Parada ${i + 1}`}: ${esc(CURSO[i].title)}</small>${VECINOS.aqui(i)}`; const ui = h ? h[0] : CURSO.length - 1, ya = S.done[lid(ui, i)]; return `<b>${parada(ui, i)[1]}</b><small>${ya ? 'Lista. Toca aquí para repetirla' : `Lección ${i + 1} de 7`}</small>`; } });
    if ($('#reto')) $('#reto').onclick = () => { if (ley()) { const t = ARTS.find(x => $('.reto p').textContent.endsWith(x[1])), o = take(ARTS.filter(x => x !== t), 3); return start({ q: [{ k: 'pick', h: '¿Qué artículo es?', phrase: t[1], a: 'Art. ' + t[0], o: mix([t, ...o]).map(x => 'Art. ' + x[0]), why: `Artículo ${t[0]}: ${low(t[1])}.` }], xp: 15, title: 'Reto del día resuelto', win: () => { S.reto = key() + S.curso; } }); } if (mx()) { const id = Object.keys(CLAS).find(k => $('.reto p').textContent === `Clasifica: ${low(CLAS[k].n)}`); return start({ q: M.clas(id, 3), xp: 15, title: 'Reto del día resuelto', win: () => { S.reto = key() + S.curso; } }); } const p = $('.reto p').textContent, r = RETOS.find(x => x[0] === p); start({ q: [mk.order(r[0], r[1])], xp: 15, title: 'Reto del día resuelto', win: () => { S.reto = key() + S.curso; } }); };
    nueva = 0; VECINOS.conecta(); ALBUM.conecta(); CAMION.conecta(); PLAN.conecta(); EVENTO.conecta(); if (GRUPOS()) SALON.tareas();
    if ($('#eli')) $('#eli').onclick = elegirCarga; if ($('#ubi')) $('#ubi').onclick = () => { sheet(`<div><h2>¿Dónde te conviene empezar?</h2><p>Son 8 preguntas, de fácil a difícil. Si no sabes una, elige "No lo sé". Así no te mando a un tema que todavía no viste.</p></div><button class="btn" id="uy">Empezar</button><button class="link" id="un">Mejor desde cero</button>`); $('#uy').onclick = () => { closeSheet(); ubicacion(); }; $('#un').onclick = () => { S.ubic = { ...S.ubic, [S.curso]: key() }; save(); closeSheet(); render(); }; };
    $$('[data-par]').forEach(b => b.onclick = () => verParada(+b.dataset.par)); $('#via').scrollLeft = (h ? h[0] : CURSO.length - 1) * 92 + 46 - $('#via').clientWidth / 2;
    $$('.uni').forEach(d => $('summary', d).onclick = e => { e.preventDefault(); const o = !d.classList.contains('abre'); $$('.uni.abre').forEach(x => { if (x !== d) A.pliega(x, false); }); A.pliega(d, o); abierta = o ? +d.dataset.u : -1; });
    $$('[data-play]').forEach(b => b.onclick = () => play(...b.dataset.play.split(',').map(Number)));
    $$('[data-guide]').forEach(b => b.onclick = () => guide(+b.dataset.guide));
    $$('[data-jump]').forEach(b => b.onclick = () => saltar(+b.dataset.jump));
  },
  repaso() {
    const seen = Object.keys(S.words).filter(i => byId[i]);
    const on = (id, f) => { const b = $(id); if (b) b.onclick = f; };
    on('#r1', () => { let ids = due(); if (!ids.length) ids = seen.sort((a, b) => S.words[a].b - S.words[b].b); start({ q: review(take(ids.slice(0, 20), 12)), title: 'Repaso hecho' }); });
    on('#r2', () => start({ q: review(S.miss.filter(i => byId[i]).slice(0, 10)), fixing: true, title: 'Errores corregidos' }));
    on('#r6', releer); on('#r7', escuela); PLAN.conectaFila();
    on('#r4', () => start({ q: take(seen, 10).map((i, n) => n % 2 ? mk.dict(byId[i]) : mk.listen(byId[i])), title: 'Buen oído' }));
    on('#r5', () => start({ q: take(seen, 6).map(i => mk.speak(byId[i])), title: 'Se te entiende' }));
    on('#r3', () => {
      const more = () => take(seen, 12).map(i => (es() ? M : mk)[Math.random() < .5 ? (es() ? 't2d' : 'en2es') : (es() ? 'd2t' : 'es2en')](byId[i])).map(x => ({ ...x, say: '' }));
      const end = Date.now() + 60000;
      const t = setInterval(() => { if (!R?.sprint) return clearInterval(t); const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); R.clock = s; const c = $('.bar strong'); if (c) c.textContent = s; if (!s && !R.over) finish(); }, 250);
      start({ q: more(), more, sprint: true, clock: 60, stop: () => clearInterval(t), title: 'Se acabó el tiempo', text: 'Tu marca queda guardada en Repaso.', win: () => { S.sprint = Math.max(S.sprint, R.good); } });
    });
  },
  casos() { HISTORIA.usa(); INSPECTOR.liga(); if ($('#pd')) $('#pd').onclick = menuPed; if (ley()) { $('#ar').onclick = articulos; $('#cs1').onclick = unCaso; } else if (mx()) { BUSCA.conecta(); $('#cl').onclick = clasificar; $('#imp').onclick = importar; } else $('#caso').onclick = newCase; },
  palabras() {
    $$('[data-v]').forEach(b => b.onclick = () => { if (vista === b.dataset.v) return; const d = b.dataset.v === 'mapa' ? 1 : -1; vista = b.dataset.v; render(); const g = $('.seg'); if (!A.calm.matches) { g.classList.toggle('der', d < 0); void g.offsetWidth; g.classList.toggle('der', d > 0); } $$('.pane>:not(.seg)').forEach(e => A.desliza(e, d)); });
    if ($('#tfq')) return TARIFA.conecta();
    if (!$('#q')) return;
    const filas = new Map(), fila = w => { if (!filas.has(w.id)) { const t = document.createElement('template'); t.innerHTML = `<li>${es() ? sayBtn(w.x, 0, 'en') : sayBtn(w.en)}<div><b>${esc(w.en)}</b><p>${esc(es() ? cap(w.es) + '. ' + w.def : w.es)}</p><small class="mut">${esc(es() ? 'En inglés: ' + w.x : w.s)}</small></div><span class="lv" role="img" aria-label="Dominio ${S.words[w.id]?.b || 0} de 5">${[1, 2, 3, 4, 5].map(n => `<i class="${(S.words[w.id]?.b || 0) >= n ? 'on' : ''}"></i>`).join('')}</span></li>`; filas.set(w.id, t.content.firstChild); } return filas.get(w.id); };
    const draw = () => {
      const f = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), q = f($('#q').value.trim()), u = $('#fu').value, s = $('#fs').value;
      const L = WORDS.filter(w => (!q || f(w.en + ' ' + w.es).includes(q)) && (u === '' || w.ui === +u) && (!s || (s === '1' ? S.words[w.id] : S.miss.includes(w.id))));
      const o = $('#fo').value, lv = w => S.words[w.id]?.b ?? -1;
      if (o === 'a' || o === 'z') L.sort((x, y) => x.en.localeCompare(y.en, 'es') * (o === 'a' ? 1 : -1)); if (o === 'd') L.sort((x, y) => lv(x) - lv(y));
      const list = $('#list'), alto = innerHeight, ve = r => r.bottom > -80 && r.top < alto + 80, antes = new Map([...list.children].map(e => [e, e.getBoundingClientRect()]));
      list.replaceChildren(...L.map(fila)); if (!L.length) list.innerHTML = '<li style="display:block">No hay nada con ese filtro.</li>';
      if (!antes.size) return;
      let n = 0; [...list.children].forEach(e => { const b = e.getBoundingClientRect(), a = antes.get(e); if (!ve(b)) return; const dy = a ? Math.max(-alto, Math.min(alto, a.top - b.top)) : 0; if (dy) A.go(e, [{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 460, delay: n++ * 14, fill: 'backwards' }); else if (!a) A.go(e, [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); });
    };
    $('#q').oninput = $('#fu').onchange = $('#fs').onchange = $('#fo').onchange = draw; draw();
  },
  yo() {
    avisoChat(); const a = (v) => { vistaYo = v; render(true); if (!A.calm.matches) A.go($('#view'), [{ opacity: 0, transform: `translateX(${v === 'yo' ? -20 : 20}px)` }, { opacity: 1, transform: 'none' }], { duration: 220 }); };
    if ($('#yov')) $('#yov').onclick = () => a('yo');
    if (vistaYo === 'yo') { $('#ed').onclick = $('#edn').onclick = editar; $('#segam').onclick = () => a('amigos'); $('#cuaj').onclick = () => a('ajustes'); return CUARTO.conecta(miCuarto()); }
    if (vistaYo === 'amigos') { pintaAmigos(); grupos(); if (GRUPOS()) SALON.pinta(); return void traeAmigos().then(() => { pintaAmigos(); pintaGrupos(); }); }
    $('#ver').onclick = tocaVersion; pinta(); $('#rc').onclick = () => avisar(); $('#ay').onclick = ayuda; $('#ot').onclick = bienvenida; TANQUE.conecta();
    $('#goal').onchange = e => { S.goal = +e.target.value; save(); top(); };
    $('#tap').onchange = e => { S.tap = e.target.checked; save(); };
    $('#modo').onchange = e => { S.modo = e.target.value; save(); luz(); };
    window.SONIDO?.conecta();
    if ($('#mic')) $('#mic').onchange = e => { S.mic = e.target.checked; micDead = false; save(); };
  }
};
let visto = null; // lo último que mostró la barra, para contar desde ahí
const top = () => {
  const ruta = tab === 'ruta';
  $('#top').innerHTML = ruta ? `<div class="tdos"><button id="cu" class="pil" aria-label="Cambiar de curso. Ahora: ${CURSOS[S.curso].n}">${flag[S.curso]}<b>${CURSOS[S.curso].corto || CURSOS[S.curso].n}</b>${ic.abajo}</button><strong id="tit" aria-hidden="true"></strong><div class="pil2">${TANQUE.boton()}<button id="ra0" class="pil" aria-label="Racha de ${S.streak} ${S.streak === 1 ? 'día' : 'días'}. Ver tu perfil"><span title="Racha">${ic.fuego}<b></b></span></button></div></div>`
    : `<div><button id="yo0" aria-label="Tu perfil">${avatar()}</button><strong id="tit" aria-hidden="true"></strong><button id="cu" aria-label="Cambiar de curso. Ahora: ${CURSOS[S.curso].n}"><b>${flag[S.curso]}${CURSOS[S.curso].n}${ic.abajo}</b><small>${CURSOS[S.curso].sub}</small></button><span title="Racha">${ic.fuego}<b></b></span><span title="Puntos">${ic.xp}<b></b></span><button id="ay0" aria-label="Ayuda">${ic.ayuda}</button></div>`;
  $('#cu').onclick = elegir; const aPerfil = () => { if (tab !== 'yo' || vistaYo !== 'yo') { tab = 'yo'; vistaYo = 'yo'; render(true); } else window.scrollTo({ top: 0, behavior: 'smooth' }); }; if (ruta) { $('#ra0').onclick = aPerfil; $('#ta0').onclick = () => TANQUE.abre(); } else { $('#ay0').onclick = ayuda; $('#yo0').onclick = aPerfil; }
  const v = visto || [S.streak, S.xp]; $$('#top span[title]').forEach((e, i) => { const n = [S.streak, S.xp][i]; A.cuenta($('b', e), v[i], n); if (n > v[i]) e.classList.add('sube'); }); visto = [S.streak, S.xp];
};
const indica = () => { const n = $('#tabs'), i = $('.ind', n), k = TABS.findIndex(t => t[0] === tab); if (!i) return; const w = n.clientWidth - 16, act = Math.max(112, w * .34), rest = (w - act) / (TABS.length - 1); $$('button', n).forEach((b, x) => { b.style.width = (x === k ? act : rest) + 'px'; }); i.style.width = act + 'px'; i.style.transform = `translateX(${k * rest}px)`; };
addEventListener('resize', indica);
const pestanas = () => {
  const n = $('#tabs');
  if (!n.children.length) { n.innerHTML = '<i class="ind"></i>' + TABS.map(([k, t]) => `<button data-t="${k}" aria-label="${t}"><span>${ic[k]}</span><em>${t}</em></button>`).join(''); $$('button', n).forEach(b => b.onclick = () => { if (soltado) return soltado = false; const a = TABS.findIndex(t => t[0] === tab), z = TABS.findIndex(t => t[0] === b.dataset.t); if (b.dataset.t === 'yo' && vistaYo !== 'yo') { vistaYo = 'yo'; if (a === z) return render(true); } if (a === z) return tab === 'ruta' ? abreBajo(false) : window.scrollTo({ top: 0, behavior: A.calm.matches ? 'auto' : 'smooth' }); bajo = false; tab = b.dataset.t; render(true); /* sin animar la pantalla: se usa todo el tiempo */ }); sosten(n); }
  $$('button', n).forEach(b => b.dataset.t === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); indica();
};
/* ---------- atajos: mantener presionado un botón del menú ---------- */
let soltado = false;
const va = (t, f) => () => { tab = t; render(true); f && f(); };
const clic = (s) => () => $(s)?.click();
const ATAJOS = {
  ruta: () => { const h = here(); return [['ir', h ? `Continuar: ${STOPS[h[1]][1]}` : 'Repasar', va('ruta', clic('#cont'))], S.reto !== key() + S.curso && ['foco', 'Reto del día', va('ruta', clic('#reto'))], h && ['palabras', 'Apuntes de la unidad', va('ruta', () => guide(h[0]))]]; },
  repaso: () => { const v = Object.keys(S.words).filter(i => byId[i]).length, m = S.miss.filter(i => byId[i]).length; return [v && ['repaso', 'Repaso del día', va('repaso', clic('#r1'))], m && ['error', `Mis errores (${m})`, va('repaso', clic('#r2'))], v > 3 && ['reloj', 'Contrarreloj', va('repaso', clic('#r3'))], !v && ['ir', 'Haz tu primera lección', va('ruta', clic('#cont'))]]; },
  casos: () => ley() ? [['sello', 'Pedimento desde cero', va('casos', clic('#pd'))], ['palabras', '¿Qué artículo es?', va('casos', clic('#ar'))], ['chat', 'Resolver un caso', va('casos', clic('#cs1'))]] : mx() ? [['sello', 'Pedimento desde cero', va('casos', clic('#pd'))], ['etiqueta', 'Clasificar un producto', va('casos', clic('#cl'))], ['pesos', 'Calcular lo que se paga', va('casos', clic('#imp'))]] : [['pesos', 'Nuevo caso', va('casos', clic('#caso'))]],
  palabras: () => [['palabras', es() ? 'Buscar un concepto' : 'Buscar una palabra', () => { vista = 'conceptos'; va('palabras', () => $('#q')?.focus())(); }], es() && ['ruta', ley() ? 'Artículos clave' : 'Buscar en la tarifa', () => { vista = 'mapa'; va('palabras', () => $('#tfq')?.focus())(); }], mx() && ['pesos', 'Dólar del día', () => { vista = 'mapa'; va('palabras', () => TARIFA.dolar())(); }]],
  yo: () => [['yo', 'Editar perfil', va('yo', editar)], ['chat', 'Amigos y chat', () => { vistaYo = 'amigos'; va('yo')(); }], ['repaso', 'Cambiar de curso', elegir], ['foco', 'Ajustes', () => { vistaYo = 'ajustes'; va('yo')(); }]]
};
const cierraAtajos = () => { const m = $('#ataj'); if (!m || m.classList.contains('va')) return; m.classList.add('va'); $$('#tabs .soy').forEach(b => b.classList.remove('soy')); setTimeout(() => m.remove(), A.calm.matches ? 0 : 180); };
const abreAtajos = (b, foco) => {
  $('#ataj')?.remove(); $('#pista')?.remove(); const L = ATAJOS[b.dataset.t]().filter(Boolean), n = $('#tabs').getBoundingClientRect(), x = b.getBoundingClientRect();
  document.body.insertAdjacentHTML('beforeend', `<div id="ataj"><div role="menu" aria-label="Atajos de ${b.getAttribute('aria-label')}" style="left:${n.left}px;width:${n.width}px;bottom:${innerHeight - n.top + 12}px;transform-origin:${x.left - n.left + x.width / 2}px 100%">${L.map(([i, t]) => `<button role="menuitem"><i>${ic[i]}</i>${esc(t)}</button>`).join('')}</div></div>`);
  b.classList.add('soy'); try { navigator.vibrate?.(12); } catch {}
  const m = $('#ataj'), B = $$('button', m), usa = i => { cierraAtajos(); L[i][2](); };
  B.forEach((o, i) => o.onclick = () => usa(i));
  m.onkeydown = e => { const k = B.indexOf(document.activeElement); if (e.key === 'Escape') { cierraAtajos(); b.focus(); } if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); B[(k + (e.key === 'ArrowDown' ? 1 : -1) + B.length) % B.length].focus(); } };
  if (foco) B[0]?.focus();
  return { marca: (X, Y) => { const o = document.elementFromPoint(X, Y)?.closest?.('#ataj button'); B.forEach(q => { if (q === o && !q.classList.contains('en')) try { navigator.vibrate?.(6); } catch {} q.classList.toggle('en', q === o); }); return B.indexOf(o); }, usa };
};
const sosten = (n) => {
  let t = 0, x0 = 0, y0 = 0, menu = null;
  n.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || e.button || $('#ataj')) return; soltado = false; menu = null; x0 = e.clientX; y0 = e.clientY; clearTimeout(t); t = setTimeout(() => { menu = abreAtajos(b); soltado = true; }, 420); });
  addEventListener('pointermove', e => { if (menu) menu.marca(e.clientX, e.clientY); else if (Math.hypot(e.clientX - x0, e.clientY - y0) > 12) clearTimeout(t); }, { passive: true });
  addEventListener('pointerup', e => { clearTimeout(t); if (menu) { const i = menu.marca(e.clientX, e.clientY), m = menu; menu = null; if (i >= 0) m.usa(i); else if (Math.hypot(e.clientX - x0, e.clientY - y0) > 40) cierraAtajos(); setTimeout(() => { soltado = false; }, 60); } });
  addEventListener('pointercancel', () => { clearTimeout(t); if (menu) { menu = null; soltado = false; } });
  n.addEventListener('contextmenu', e => { e.preventDefault(); const b = e.target.closest('button'); if (b && !$('#ataj') && !(e.pointerType === 'touch')) abreAtajos(b, true); });
};
// Con el menú abierto, cualquier toque afuera solo lo cierra: no llega a lo que está atrás ni a la barra.
for (const ev of ['pointerdown', 'click']) document.addEventListener(ev, e => {
  if (!e.isTrusted || !$('#ataj') || e.target.closest?.('#ataj button')) return; // solo dedos de verdad, no los clics que hacen los atajos
  e.preventDefault(); e.stopPropagation(); if (ev === 'click') { if (soltado) soltado = false; else cierraAtajos(); }
}, true);
// Aviso único para que descubran los atajos
const pista = () => { if (lee('nico:pista')) return; pon('nico:pista', '1'); document.body.insertAdjacentHTML('beforeend', '<p id="pista" role="status">Mantén presionado el menú para ver atajos</p>'); setTimeout(() => $('#pista')?.remove(), 7000); };

/* ---------- título que se encoge al bajar ---------- */
const titulo = () => {
  const h = $('#view .ht h1,#view .cap h1'), t = $('#tit'); if (!h || !t || $('#top').hidden) return;
  if (!t.textContent) t.textContent = tab === 'ruta' ? h.textContent : tab === 'yo' ? h.textContent : TABS.find(x => x[0] === tab)[1];
  const r = h.getBoundingClientRect(), b = $('#top').getBoundingClientRect().bottom, c = Math.max(0, Math.min(1, (b + 8 - r.top) / Math.min(48, r.height)));
  document.documentElement.style.setProperty('--enc', c.toFixed(3)); $('#top').classList.toggle('mini', c > .6);
};
// Arriba de Ruta no va el velo del menú, y la franja de la hora toma el color del cielo si la letra del teléfono se alcanza a leer
const cima = () => { const h = new Date().getHours(), noche = h >= 19 || h < 6, si = tab === 'ruta' && scrollY < innerHeight * .3, c = si && document.body.classList.contains('espacio') ? '#0B1230' : si && noche === matchMedia('(prefers-color-scheme: dark)').matches ? noche ? '#0B1230' : h >= 16 ? '#FFB79A' : '#A9D6FF' : ''; document.body.classList.toggle('cima', si); document.documentElement.style.backgroundColor = document.body.style.backgroundColor = c; const m = document.querySelector('meta[name=theme-color]'), f = c || getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); document.documentElement.style.setProperty('--franja', f); if (m && m.content !== f) { const n = m.cloneNode(); n.content = f; m.replaceWith(n); } };
// El iPhone copia el color de lo que esté fijo hasta arriba y, si eso se vuelve transparente, se queda con el anterior (el rosa de Repaso). Por eso Ruta lleva #franja: una tira delgada del color del cielo
let cuadro = 0;
addEventListener('scroll', () => { cuadro ||= requestAnimationFrame(() => { cuadro = 0; titulo(); cima(); }); }, { passive: true });

// Tema y luz del puerto según la hora
const night = matchMedia('(prefers-color-scheme: dark)');
const luz = () => { const h = new Date().getHours(), d = document.documentElement.dataset; d.theme = S.modo === 'auto' ? (night.matches ? 'oscuro' : 'claro') : S.modo; d.luz = h >= 5 && h < 8 ? 'amanecer' : h >= 8 && h < 17 ? 'dia' : h >= 17 && h < 20 ? 'tarde' : 'noche'; };
night.addEventListener('change', luz);
const animada = {}; // las gráficas solo crecen la primera vez o cuando ganaste puntos
const render = (jumpTop) => {
  luz(); document.body.dataset.modo = tab; cima();
  checkStreak(); top();
  pestanas();
  $('#view').innerHTML = screens[tab](); document.body.classList.toggle('cuarto', tab === 'yo' && vistaYo === 'yo'); wire[tab](); PASAPORTE.marca(); CUARTO.fuera();
  if (!(tab in animada) || animada[tab] !== S.xp) $$('.week p,.hoy .meter i').forEach((e, i) => A.go(e, [{ transform: e.matches('.week p') ? 'scaleY(0)' : 'scaleX(0)', transformOrigin: 'left bottom' }, { transform: 'none', transformOrigin: 'left bottom' }], { duration: 440, delay: i * 32, fill: 'backwards' }));
  animada[tab] = S.xp;
  if (jumpTop) window.scrollTo(0, 0);
  titulo();
};
document.addEventListener('visibilitychange', () => { if (yo && (document.hidden ? S.t > ultNube : Date.now() - ultNube > 6e4)) sinc(); if (!document.hidden && stage.hidden && $('#sheet').hidden && tab === 'ruta') render(); });
window.SONIDO?.usa({ get S() { return S; }, get R() { return R; }, get CURSO() { return CURSO; }, sheet, closeSheet });
PLAN.usa({ get S() { return S; }, get R() { return R; }, CURSOS, $, $$, esc, ic, mix, key, guarda, save, sheet, closeSheet, guide, play, start, review, hacerExamen, cara: D.cara, render: (...x) => render(...x), cambia: (c) => { usar(c); abierta = null; save(); }, esp: (c) => c !== 'us', parada: (c, ui, n) => n === 5 && c === 'mx' && CURSOS.mx.units[ui].caso ? 'Resuelve el caso' : CURSOS[c].stops[n][1] });
SALON.usa({ $, $$, esc, cap, ic, lee, pon, save, perfil, avatar, seguroP, sheet, closeSheet, pregunta, seguro, noGrupo, cargaNube, stage, quit, tapa, render, key, plus, gap, CURSOS, CLAVES, play, hacerExamen, lid, usar, DEV, get S() { return S; }, get R() { return R; }, get CURSO() { return CURSO; }, get byId() { return byId; }, get yo() { return yo; }, get tab() { return tab; }, set tab(v) { tab = v; }, get abierta() { return abierta; }, set abierta(v) { abierta = v; }, get fueraChat() { return fueraChat; }, set fueraChat(v) { fueraChat = v; } });
HISTORIA.app({ get S() { return S; }, get R() { return R; }, get CURSO() { return CURSO; }, $, $$, ic, esc, mix, calm, views, start, quit, sheet, closeSheet, guide, say, sayBtn, calla, canSay, earn });
TANQUE.usa({ $, $$, esc, A, lee, pon, key, save, sheet, closeSheet, stage, KEY, DEV, cargaNube, duena: () => lee(DUENO), repasa: () => { tab = 'repaso'; render(true); window.scrollTo(0, 0); }, render: () => render(), get S() { return S; }, get R() { return R; }, get yo() { return yo; } });
EVENTO.usa({ get S() { return S; }, get R() { return R; }, get CURSO() { return CURSO; }, $, $$, ic, esc, mix, views, start, quit, stage, sheet, closeSheet, sayBtn, calla, canSay, earn, save, key, plus, ding, render: () => render(), mapa: mapaHoy });
INSPECTOR.usa({ get S() { return S; }, get R() { return R; }, $, $$, ic, esc, views, start, quit, stage, closeSheet, sayBtn, calla, canSay, earn, save });
BUSCA.usa({ get S() { return S; }, get R() { return R; }, $, $$, ic, esc, views, start, quit, stage, closeSheet, calla, earn, save });
const irMeta = (d) => { if (d === 'cont') { const h = here(); return h ? play(...h) : (tab = 'repaso', render(true)); } if (d === 'amigos') { tab = 'yo'; vistaYo = 'amigos'; } else tab = d === 'casos' ? 'casos' : 'repaso'; render(true); window.scrollTo(0, 0); if (d === 'escuela') escuela(); };
ALBUM.usa({ ic, D, ir: irMeta, get S() { return S; }, get R() { return R; }, get CURSO() { return CURSO; }, $, $$, esc, stage, CURSOS, CLAVES, KEY, lee, pon, key, save, sheet, closeSheet, tapa, quit, render, ofrece, pasadas, mote, barras, ponProd });
CARRERA.usa({ get S() { return S; }, DEV, $, $$, esc, ic, CURSOS, save, sheet, ir: (u) => { usar(u.c); abierta = null; save(); closeSheet(); tab = 'ruta'; render(true); const n = [0, 1, 2, 3, 4, 5, 6].find(i => !S.done[u.id + '-' + i]); n === undefined ? guide(u.i) : open(u.i) ? play(u.i, n) : jump(u.i); } });
TARIFA.usa({ $, $$, esc, ic, A, sheet, closeSheet, unidad: (id) => { const i = CURSO.findIndex(u => u.id === id); return mx() && i >= 0 ? () => guide(i) : null; } });
GUIA.usa({ $, $$, esc, ic, A, sheet, closeSheet });
CUARTO.usa({ $, $$, esc, ic, lee, pon, avatar: () => avatar(), editar, render: () => render(), hojas: HOJAS, tanque: () => TANQUE.abre(), pasaporte: () => PASAPORTE.abre({}), cargas: () => ALBUM.abre(), dibujo: (f) => D.perfiles[f] || '', libre: () => !R && stage.hidden && $('#sheet').hidden && !$('#tour') && !$('#premio') });
CAMION.usa({ get S() { return S; }, get R() { return R; }, $, $$, esc, stage, KEY, lee, pon, key, save, tapa, quit, perfil, cria: () => cria() });
FOTO.usa({ get S() { return S; }, get yo() { return yo; }, get R() { return R; }, DEV, KEY, $, lee, pon, save, guarda, cargaNube, sheet, closeSheet, stage, render: () => render(), get tab() { return tab; } });
PASAPORTE.usa({ get S() { return S; }, get R() { return R; }, CURSOS, KEY, D, ic, esc, stage, key, lee, save, quit, tapa, closeSheet, perfil });
CONSTANCIA.usa({ get S() { return S; }, get R() { return R; }, get yo() { return yo; }, CURSOS, DEV, KEY, ic, stage, key, lee, save, quit, tapa });
TORNEO.usa({ $, $$, esc, ic, D, A, lee, pon, perfil, avatar, seguroP, sheet, closeSheet, pregunta, seguro, cargaNube, stage, quit, tapa, key, plus, lunes, ir: irMeta, DEV, hora: () => new Date().getHours(), tabla: (c) => GR[c], get S() { return S; }, get yo() { return yo; }, get fueraChat() { return fueraChat; }, set fueraChat(v) { fueraChat = v; } });
VECINOS.usa({ bajo: abreBajo, $, esc, ic, D, A, lee, pon, key, plus, lunes, save, perfil, avatar, seguroP, sheet, closeSheet, ir: irMeta, CURSOS, CLAVES, verPerfil: (a) => verPerfil(a), get S() { return S; }, get R() { return R; }, get yo() { return yo; }, get AM() { return AM; }, get tab() { return tab; } });
pideNov = new URLSearchParams(location.search).get('abre') === 'novedades';
TIMBRE.usa({ $, esc, D, lee, pon, key, save, sheet, closeSheet, cargaNube, stage, render, quit, AVISO, avisoYa, traeAmigos, chat, seguroP, get S() { return S; }, get R() { return R; }, get yo() { return yo; }, get AM() { return AM; }, get enChat() { return !!fueraChat; }, amigos: () => { tab = 'yo'; vistaYo = 'amigos'; render(true); } });
/* Novedades: se abre sola una vez a quien ya usaba la app, o con la dirección ?abre=novedades. Espera su turno si hay otra cosa abierta. Cuando agregues algo nuevo, cambia la lista en novedades() y sube NOV */
PLANETA.al('arma', () => { let n = 0; const ya = () => {
  if ((lee('nico:noved') === NOV && !pideNov) || !lee('nico:tour') || n++ > 90) return;
  if (!yo || R || !stage.hidden || !$('#sheet').hidden || $('#tour') || $('#premio') || document.hidden || !PLANETA.dentro || PLANETA.estado.entra < 1) return setTimeout(ya, 900);
  pideNov = false; novedades();
}; setTimeout(ya, 1500); });
render();
if (!lee(SESION) && !sinCuenta()) puerta(); else if (!S.intro) bienvenida();
recupera();
/* ---------- precarga: se quita el loader cuando ya está todo listo ---------- */
(async () => {
  const listas = window.__nico = D.archivos.map(f => { const i = new Image(); i.src = f; return i; });
  const todo = Promise.all([...listas.map(i => i.decode().catch(() => {})), ...[500, 700, 800].map(w => document.fonts.load(w + ' 16px Urbanist').catch(() => {})), cargaNube().catch(() => {}), ...($('.hero .mq-c') ? [PLANETA.listo()] : [])]);
  const espera = (ms) => new Promise(r => setTimeout(r, ms));
  await Promise.race([todo, espera(6000)]); await espera(Math.max(0, 900 - performance.now()));
  PLANETA.abreYa(); CAMION.mira(); const c = $('#carga'); if (!c) return; c.classList.add('fuera'); setTimeout(() => c.remove(), A.calm.matches ? 0 : 420);
})();
try { sessionStorage.removeItem('cruce:rescate'); } catch {}
COMPARTIR.con({ get S() { return S; }, get CURSO() { return CURSO; }, CURSOS, perfil, cargaDe, here, sheet });
REPORTE.usa({ $, $$, esc, D, lee, pon, sheet, closeSheet, calla, cargaNube, DEV, VERSION, get S() { return S; }, get R() { return R; }, get CURSO() { return CURSO; }, get yo() { return yo; } });
PORQUE.liga({ get curso() { return S.curso; }, get WORDS() { return WORDS; }, get byId() { return byId; }, palabras: wordsOf, cursos: Object.fromEntries(CLAVES.map(c => [c, CURSOS[c].units])), esc, sheet, closeSheet, say, sayBtn, canSay, calla, prod, hojaRespuestas });
window.__cruce = { get S() { return S; }, get R() { return R; }, get WORDS() { return WORDS; }, get CURSO() { return CURSO; }, lesson, unir, sinc, puerta };
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
}
