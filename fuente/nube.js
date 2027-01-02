/* Cuenta con Google y avance en la nube (Firebase). Se compila a js/nube.js:
   npm i firebase esbuild && npx esbuild fuente/nube.js --bundle --minify --format=iife --target=es2020 --outfile=js/nube.js
   Estos datos no son secretos: lo que protege la información son las reglas de Firestore. */
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, reauthenticateWithPopup, signOut, deleteUser } from 'firebase/auth';
import { getMessaging, isSupported, onRegistered, register, unregister } from 'firebase/messaging';
import { getFirestore, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, collection, query, where, orderBy, limit, limitToLast, getCount, runTransaction, deleteDoc, serverTimestamp, FieldPath, deleteField } from 'firebase/firestore/lite';

const app = initializeApp({
  apiKey: 'AIzaSyCQ7CwbDH6o8my8Cv2ktxPEYlpIodf36Pc', authDomain: 'nico-817dc.firebaseapp.com', projectId: 'nico-817dc',
  storageBucket: 'nico-817dc.firebasestorage.app', messagingSenderId: '167407429424', appId: '1:167407429424:web:4ed83cf5a2610685fb4af5'
});
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver });
auth.languageCode = 'es';
const db = getFirestore(app), google = new GoogleAuthProvider();
google.setCustomParameters({ prompt: 'select_account' });
const G = (c) => doc(db, 'grupos', c), MI = (c, u = auth.currentUser.uid) => doc(db, 'grupos', c, 'miembros', u);
const codigo = () => { const L = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; return [...crypto.getRandomValues(new Uint8Array(8))].map(n => L[n % L.length]).join(''); };
const SA = (c) => doc(db, 'salones', c), AL = (c, u = auth.currentUser.uid) => doc(db, 'salones', c, 'alumnos', u), ALS = (c) => collection(db, 'salones', c, 'alumnos');
const BA = (g, s) => doc(db, 'grupos', g, 'barco', String(s)), LA = (c, l) => doc(db, 'torneos', c, 'lados', l), barco0 = (s) => ({ s, t: 0, z: 3, m: {}, r: '', l: '', u: '' });
// si alguien más cargó al mismo tiempo, el total ya no cuadra y las reglas lo rechazan: se lee otra vez y se repite
const terca = async (f) => { for (let i = 0; ; i++) try { return await runTransaction(db, f); } catch (e) { if (i > 2 || !/permission|aborted|precondition/.test(e.code)) throw e; await new Promise(r => setTimeout(r, 150 + Math.random() * 400 * (i + 1))); } };
const par = (o) => [auth.currentUser.uid, o].sort(), yo = () => auth.currentUser.uid, MS = (ruta) => collection(db, ...ruta.split('/'), 'mensajes');
let vieja = true;
const todos = async (q) => (await getDocs(q)).docs, borraTodo = async (L) => { for (const d of L) await deleteDoc(d.ref); };
// Clave pública de Web Push. La privada se queda en Firebase.
const VAPID = 'BHXbay2orTvBBHQd6Ziqkp6Gjb7RMOv0dIFEUUxRhIKGZCIUInh30iHNFca6mcLN9S_nBfzH9qDobfIuzgYj86o';
let oyeId = null; // Firebase entrega el identificador del teléfono por este aviso, no como respuesta de register
const registra = async () => {
  if (!await isSupported()) throw { code: 'aviso/no' };
  const M = getMessaging(app), sw = await navigator.serviceWorker.ready;
  return new Promise((ok, mal) => { const t = setTimeout(() => mal({ code: 'aviso/tarde' }), 2e4), fin = (f) => (v) => { clearTimeout(t); f(v); }; oyeId?.(); oyeId = onRegistered(M, fin(ok)); register(M, { vapidKey: VAPID, serviceWorkerRegistration: sw }).catch(fin(mal)); });
};
// Timbres: avisan de un mensaje, reto o solicitud a la otra persona, sin el texto. Uno por par y sentido, se sobrescribe. Los manda y borra .github/timbres.mjs
const TI = (de, para) => doc(db, 'timbres', de + '_' + para), timbre = (para, k) => ({ de: yo(), para, k, t: serverTimestamp(), cuando: serverTimestamp() });
const ultReto = {}; let sinTimbre = false; // las reglas todavía no los aceptan: no insistir en esta visita
const quien = (u) => u && { uid: u.uid, nombre: u.displayName || '', correo: u.email || '' };

window.Nube = {
  alCambiar: (f) => onAuthStateChanged(auth, (u) => f(quien(u))),
  entrar: async () => quien((await signInWithPopup(auth, google)).user),
  salir: () => signOut(auth),
  // lee lo guardado, lo une con lo de este teléfono y escribe el resultado, todo en un solo paso
  sincroniza: (unir) => runTransaction(db, async (t) => {
    const u = auth.currentUser, r = doc(db, 'usuarios', u.uid), s = await t.get(r);
    let nube = null; try { nube = s.exists() ? JSON.parse(s.data().avance) : null; } catch {}
    // era 2: todos empezaron de cero. Lo de antes se guarda aparte por si alguien lo quiere de vuelta.
    let anterior = s.exists() ? s.data().anterior || '' : ''; if (nube && nube.era !== 2) { anterior = s.data().avance; nube = null; }
    const junto = unir(nube), avance = JSON.stringify(junto);
    if (!s.exists() || s.data().avance !== avance) t.set(r, { nombre: u.displayName || '', correo: u.email || '', avance, ...(anterior && { anterior }), actualizado: serverTimestamp() }, { merge: true }); // merge: no borra los avisos
    return junto;
  }),
  anterior: async () => { const s = await getDoc(doc(db, 'usuarios', auth.currentUser.uid)), a = s.exists() && s.data().anterior; return a ? JSON.parse(a) : null; },
  // Grupos: solo quien tiene el código los encuentra y solo sus miembros ven la tabla (fuente/firestore.rules)
  grupo: {
    crear: async (nombre) => { const c = codigo(); await setDoc(G(c), { nombre, dueno: auth.currentUser.uid, creado: serverTimestamp() }); return c; },
    ver: async (c) => { const s = await getDoc(G(c)); return s.exists() ? { nombre: s.data().nombre, dueno: s.data().dueno } : null; },
    entra: (c, m) => setDoc(MI(c), { ...m, t: serverTimestamp() }),
    publica: (c, m) => updateDoc(MI(c), { ...m, t: serverTimestamp() }), // update: si ya te sacaron, no te vuelve a meter
    lista: async (c) => (await getDocs(collection(db, 'grupos', c, 'miembros'))).docs.map(d => ({ ...d.data(), uid: d.id, t: 0 })),
    // al salir se van también tus mensajes y tu renglón del barco
    saca: async (c, u) => { await window.Nube.torneo.baja(c, u || yo()); if (!u || u === yo()) await borraTodo(await todos(query(MS('grupos/' + c), where('de', '==', yo())))); await deleteDoc(MI(c, u)); }
  },
  // Torneo semanal: el barco del grupo es un solo documento, así todo el grupo se lee de un jalón. El rival solo ve torneos/C/lados (fuente/firestore.rules)
  torneo: {
    ver: async (g, s) => { const d = await getDoc(BA(g, s)); return d.exists() ? d.data() : null; },
    rival: async (c, l) => { const d = await getDoc(LA(c, l === 'a' ? 'b' : 'a')); return d.exists() ? d.data() : null; },
    mira: async (c) => { const d = await getDoc(doc(db, 'torneos', c)); return d.exists() ? { s: d.data().s, n: d.data().n } : null; },
    // f: {n, a, f, k}. z: cuántas personas cuentan para la meta; nunca baja. Devuelve cómo quedó el barco
    carga: (g, s, nombre, f, z) => terca(async (t) => {
      const d = await t.get(BA(g, s)), v = d.exists() ? d.data() : barco0(s), antes = v.m[yo()]?.n || 0, m = { ...v.m, [yo()]: { ...f, n: Math.max(antes, f.n) } };
      const b = { ...v, m, u: '', t: v.t + m[yo()].n - antes, z: Math.min(100, Math.max(v.z, z, Object.keys(m).length)) };
      t.set(BA(g, s), b); if (v.r) t.set(LA(v.r, v.l), { n: nombre, t: b.t, z: b.z }); return b;
    }),
    // quien reta es el lado a y quien acepta es el b
    entra: (g, s, nombre, z, c) => terca(async (t) => {
      const k = c || codigo(), l = c ? 'b' : 'a', d = await t.get(BA(g, s)), b = { ...(d.exists() ? d.data() : { ...barco0(s), z: Math.min(100, Math.max(3, z)) }), r: k, l };
      if (!c) t.set(doc(db, 'torneos', k), { s, n: nombre, creado: serverTimestamp() });
      t.set(doc(db, 'torneos', k, 'llaves', l), { g }); t.set(BA(g, s), b); t.set(LA(k, l), { n: nombre, t: b.t, z: b.z }); return b;
    }),
    cancela: (g, s, c) => terca(async (t) => { const d = await t.get(BA(g, s)), b = { ...d.data(), r: '', l: '' }; t.set(BA(g, s), b); t.delete(LA(c, 'a')); t.delete(doc(db, 'torneos', c, 'llaves', 'a')); t.delete(doc(db, 'torneos', c)); return b; }),
    // quita a una persona de todos los barcos del grupo. Si la semana ya cerró, sus cajas se quedan sin nombre
    baja: async (g, u) => {
      let L = []; try { L = (await todos(collection(db, 'grupos', g, 'barco'))).filter(d => d.data().m[u]); } catch (e) { if (!/permission/.test(e.code)) throw e; }
      for (const x of L) await terca(async (t) => {
        const d = await t.get(x.ref), v = d.exists() && d.data(); if (!v?.m?.[u]) return; const m = { ...v.m }, abierta = Date.now() < v.s * 864e5 + 7344e5, n = v.r && abierta && (await t.get(G(g))).data().nombre; delete m[u];
        const b = { ...v, m, u: u === yo() ? '' : u, t: v.t - (abierta ? v.m[u].n : 0), z: abierta ? Math.max(3, Object.keys(m).length, v.z - 1) : v.z };
        t.set(x.ref, b); if (n) t.set(LA(v.r, v.l), { n, t: b.t, z: b.z });
      });
    },
    // cuántas personas practicaron desde ese lunes: la cuenta la hace Firebase y cuesta una lectura, no una por persona
    cuantos: async (g, desde) => (await getCount(query(collection(db, 'grupos', g, 'miembros'), where('semana', '>=', desde)))).data().count,
    // los barcos de hace más de tres semanas se borran
    limpia: async (g, s) => { for (const d of await todos(query(collection(db, 'grupos', g, 'barco'), where('s', '<', s - 21)))) await deleteDoc(d.ref); }
  },
  // Salones: quien lo crea lee a todos; cada alumno solo su renglón. avance, temas y entregas van en texto corto para que las reglas revisen su forma
  salon: {
    crear: async (nombre) => { const c = codigo(); await setDoc(SA(c), { nombre, dueno: yo(), creado: serverTimestamp(), cerrado: false, tareas: [] }); return c; },
    ver: async (c) => { const s = await getDoc(SA(c)); return s.exists() ? { nombre: s.data().nombre, dueno: s.data().dueno, cerrado: s.data().cerrado, tareas: s.data().tareas } : null; },
    cambia: (c, d) => updateDoc(SA(c), d),
    entra: (c, m) => setDoc(AL(c), { ...m, t: serverTimestamp() }),
    publica: (c, m) => updateDoc(AL(c), { ...m, t: serverTimestamp() }), // update: si ya te sacaron, no te vuelve a meter
    sigo: async (c) => (await getDoc(AL(c))).exists(),
    lista: async (c) => (await todos(query(ALS(c), limit(60)))).map(d => ({ ...d.data(), uid: d.id, t: d.data().t?.toMillis?.() || 0 })),
    saca: (c, u) => deleteDoc(AL(c, u)),
    borra: async (c) => { await borraTodo(await todos(ALS(c))); await deleteDoc(SA(c)); }
  },
  amigos: {
    // el código se crea una vez y se guarda en el avance
    codigo: async (c, m) => { const k = c || codigo(); await setDoc(doc(db, 'codigos', k), { uid: yo(), ...m }); return k; },
    porCodigo: async (c) => { const s = await getDoc(doc(db, 'codigos', c)); return s.exists() ? s.data() : null; },
    publica: (p) => setDoc(doc(db, 'perfiles', yo()), { ...p, t: serverTimestamp() }),
    perfil: async (u) => { const s = await getDoc(doc(db, 'perfiles', u)); return s.exists() ? { ...s.data(), t: 0 } : null; },
    lista: async () => (await todos(query(collection(db, 'amistades'), where('u', 'array-contains', yo())))).map(d => ({ id: d.id, uid: d.data().u.find(x => x !== yo()), mia: d.data().de === yo(), ok: d.data().ok, quien: d.data().quien })),
    pide: async (o, m) => { const u = par(o); await deleteDoc(doc(db, 'bloqueos', yo(), 'a', o)); await setDoc(doc(db, 'amistades', u.join('_')), { u, de: yo(), ok: false, quien: m, t: serverTimestamp() }); setDoc(TI(yo(), o), timbre(o, 'sol')).catch(() => {}); },
    acepta: (id) => updateDoc(doc(db, 'amistades', id), { ok: true }),
    // borra la conversación completa y luego la amistad
    quita: async (id) => { await borraTodo(await todos(MS('amistades/' + id))); await deleteDoc(doc(db, 'amistades', id)); const [a, b] = id.split('_'); await Promise.allSettled([deleteDoc(TI(a, b)), deleteDoc(TI(b, a))]); },
    bloquea: (o) => setDoc(doc(db, 'bloqueos', yo(), 'a', o), { t: serverTimestamp() })
  },
  // Foto de perfil: { d: imagen chica en texto, ft: cuándo se puso }. La ven la persona, sus amigos y quien cuida Nico
  foto: {
    sube: (d, ft) => setDoc(doc(db, 'fotos', yo()), { d, ft, t: serverTimestamp() }),
    de: async (u) => { const s = await getDoc(doc(db, 'fotos', u || yo())); return s.exists() ? { d: s.data().d, ft: s.data().ft } : null; },
    quita: () => deleteDoc(doc(db, 'fotos', yo())),
    vetada: async () => (await getDoc(doc(db, 'fotosno', yo()))).exists(),
    reporta: (de, apodo) => setDoc(doc(db, 'fotorep', yo() + '_' + de), { por: yo(), de, apodo, t: serverTimestamp() })
  },
  chat: { // ruta: amistades/ID o grupos/CODIGO
    // Entre amigos el mensaje y su timbre van en un solo paso, con la misma hora: así el envío sabe si ya lo leíste. k: 'resp' si contestas un reto
    manda: async (ruta, x, k = x.startsWith('::reto|') ? 'reto' : 'msj') => {
      const m = { de: yo(), x, t: serverTimestamp() }, [tipo, id] = ruta.split('/');
      if (tipo === 'amistades' && !sinTimbre) {
        if (k === 'reto') ultReto[id] = Date.now(); else if (k === 'msj' && Date.now() - ultReto[id] < 6e5) k = 'reto'; // un "ándale" después no tapa el reto
        try { const o = id.split('_').find(u => u !== yo()); return await runTransaction(db, (t) => Promise.all([t.set(doc(db, tipo, id, 'mensajes', codigo() + codigo()), m), t.set(TI(yo(), o), timbre(o, k))])); }
        catch (e) { if (!/permission/.test(e?.code || '')) throw e; }
        await addDoc(MS(ruta), m); sinTimbre = true; return;
      }
      await addDoc(MS(ruta), m);
    },
    trae: async (ruta, desde, n = 60) => (await todos(query(MS(ruta), ...(desde ? [where('t', '>', desde)] : []), orderBy('t'), limitToLast(n)))).map(d => ({ id: d.id, de: d.data().de, x: d.data().x, t: d.data().t.toMillis(), _t: d.data().t })),
    borra: (ruta, id) => deleteDoc(doc(db, ...ruta.split('/'), 'mensajes', id))
  },
  // proximo: cuándo toca revisar a esta persona. Así el envío lee solo a quien le toca, no a todos
  // Avisos por teléfono: { h: minutos desde medianoche para la racha o null, z: zona horaria, m: avisar de mensajes y retos }. Los mandan .github/avisos.mjs y timbres.mjs
  avisos: {
    pone: async (h, antes, m = false) => { const id = await registra(), r = doc(db, 'usuarios', yo()); await setDoc(r, { ...(h != null && { proximo: serverTimestamp() }), avisos: { [id]: { h, m, z: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Mexico_City' } } }, { merge: true }); if (antes && antes !== id) await updateDoc(r, new FieldPath('avisos', antes), deleteField()); return id; },
    quita: async (id) => { if (id) await updateDoc(doc(db, 'usuarios', yo()), new FieldPath('avisos', id), deleteField()); try { await unregister(getMessaging(app)); } catch {} }
  },
  // Reportes de "Algo está mal". El día y el número van en el nombre: las reglas dejan diez diarios por persona
  reporte: { manda: (r, n) => setDoc(doc(db, 'reportes', `${yo()}_${Math.floor(Date.now() / 864e5)}_${n}`), { ...r, estado: '', nuevo: true, t: serverTimestamp() }) },
  // Nico Premium: la persona lo pide; solo quien cuida Nico lo activa desde el panel
  premium: {
    ver: async () => { const s = await getDoc(doc(db, 'premium', yo())); return s.exists() ? s.data() : null; },
    ajustes: async () => { const s = await getDoc(doc(db, 'ajustes', 'premium')); return s.exists() ? s.data() : {}; },
    pedido: async () => { const s = await getDoc(doc(db, 'pedidos', yo())); return s.exists() ? s.data() : null; },
    pide: (d) => setDoc(doc(db, 'pedidos', yo()), { ...d, correo: auth.currentUser.email || '', t: serverTimestamp() }),
    cancela: () => deleteDoc(doc(db, 'pedidos', yo()))
  },
  // Lo usa panel/. Solo responde a quien tenga un documento con su uid en la colección duenos, que se crea a mano en la consola
  panel: {
    soy: async () => (await getDoc(doc(db, 'duenos', yo()))).exists(),
    resumen: async () => { const s = await getDoc(doc(db, 'panel', 'resumen')); return s.exists() ? JSON.parse(s.data().json) : null; },
    reportes: async (n = 60) => (await todos(query(collection(db, 'reportes'), orderBy('t', 'desc'), limit(n)))).map(d => ({ ...d.data(), id: d.id, t: d.data().t?.toMillis?.() || 0 })),
    estado: (id, estado) => updateDoc(doc(db, 'reportes', id), { estado }),
    borra: (id) => deleteDoc(doc(db, 'reportes', id)),
    pedidos: async () => (await todos(query(collection(db, 'pedidos'), orderBy('t', 'desc'), limit(100)))).map(d => ({ ...d.data(), uid: d.id, t: d.data().t?.toMillis?.() || 0 })),
    premiums: async () => (await todos(query(collection(db, 'premium'), orderBy('hasta', 'desc'), limit(200)))).map(d => ({ ...d.data(), uid: d.id })),
    busca: async (cod) => { const s = await getDoc(doc(db, 'codigos', cod)); return s.exists() ? s.data() : null; },
    // suma días a lo que le quede y quita el pedido, todo junto
    activa: (uid, dias, d) => terca(async (t) => { const r = doc(db, 'premium', uid), s = await t.get(r), h = Math.max(Date.now(), s.exists() ? s.data().hasta : 0) + dias * 864e5; t.set(r, { hasta: Math.round(h), plan: d.plan, apodo: d.apodo || '', correo: d.correo || s.data()?.correo || '', t: serverTimestamp() }); t.delete(doc(db, 'pedidos', uid)); return h; }),
    quitaPremium: (uid) => deleteDoc(doc(db, 'premium', uid)),
    quitaPedido: (uid) => deleteDoc(doc(db, 'pedidos', uid)),
    precios: (d) => setDoc(doc(db, 'ajustes', 'premium'), d),
    // fotos reportadas, juntas por persona, y a quién ya no se le deja subir
    fotos: async () => { const L = (await todos(query(collection(db, 'fotorep'), limit(200)))).map(d => ({ id: d.id, ...d.data() })), P = {}; for (const r of L) (P[r.de] ||= { uid: r.de, apodo: r.apodo, ids: [] }).ids.push(r.id); return { rep: await Promise.all(Object.values(P).map(async p => ({ ...p, d: (await window.Nube.foto.de(p.uid))?.d || '' }))), no: (await todos(query(collection(db, 'fotosno'), limit(200)))).map(d => ({ uid: d.id, apodo: d.data().apodo })) }; },
    quitaFoto: async (p) => { await setDoc(doc(db, 'fotosno', p.uid), { apodo: p.apodo, t: serverTimestamp() }); await deleteDoc(doc(db, 'fotos', p.uid)); for (const i of p.ids) await deleteDoc(doc(db, 'fotorep', i)); },
    dejaFoto: async (p) => { for (const i of p.ids) await deleteDoc(doc(db, 'fotorep', i)); },
    permiteFoto: (uid) => deleteDoc(doc(db, 'fotosno', uid))
  },
  // Google pide confirmar la identidad antes de borrar
  // `alista` corre al abrir la hoja: así `confirma` abre la ventana de Google en el mismo toque (Safari la bloquea si hay espera antes).
  // Se usa la hora de esta sesión (authTime); lastSignInTime cambia al entrar en otro teléfono
  alista: async () => { vieja = true; const t = await auth.currentUser.getIdTokenResult(); vieja = Date.now() - Date.parse(t.claims.auth_time ? t.authTime : 0) > 18e4; },
  confirma: async () => { if (vieja) { await reauthenticateWithPopup(auth.currentUser, google); vieja = false; } },
  // Se puede repetir si se cortó a la mitad: lo que ya no está o no es tuyo se salta
  borrar: async (grupos = [], cod = '', salones = []) => {
    const u = auth.currentUser, N = window.Nube, salta = async (f, luego) => { try { await f(); } catch (e) { if (!/permission|not-found/.test(e?.code || '')) throw e; await luego?.(); } };
    for (const c of grupos || []) await salta(() => N.grupo.saca(c), () => salta(() => deleteDoc(MI(c))));
    for (const s of salones || []) await salta(() => N.salon[s.mio ? 'borra' : 'saca'](s.c));
    for (const a of await N.amigos.lista()) await N.amigos.quita(a.id);
    await borraTodo(await todos(collection(db, 'bloqueos', u.uid, 'a')));
    if (cod) await salta(() => deleteDoc(doc(db, 'codigos', cod)));
    await salta(() => deleteDoc(doc(db, 'pedidos', u.uid))); await salta(() => deleteDoc(doc(db, 'premium', u.uid)));
    await salta(() => deleteDoc(doc(db, 'fotos', u.uid)));
    await deleteDoc(doc(db, 'perfiles', u.uid)); await deleteDoc(doc(db, 'usuarios', u.uid));
    try { await deleteUser(u); } catch (e) { vieja = true; throw e; }
  }
};
