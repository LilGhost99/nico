/* Cuenta con Google y avance en la nube (Firebase). Se compila a js/nube.js:
   npm i firebase esbuild && npx esbuild fuente/nube.js --bundle --minify --format=iife --target=es2020 --outfile=js/nube.js
   Estos datos no son secretos: lo que protege la información son las reglas de Firestore. */
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, reauthenticateWithPopup, signOut, deleteUser } from 'firebase/auth';
import { getMessaging, isSupported, onRegistered, register, unregister } from 'firebase/messaging';
import { getFirestore, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, collection, query, where, orderBy, limit, limitToLast, runTransaction, deleteDoc, serverTimestamp, FieldPath, deleteField } from 'firebase/firestore/lite';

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
const par = (o) => [auth.currentUser.uid, o].sort(), yo = () => auth.currentUser.uid, MS = (ruta) => collection(db, ...ruta.split('/'), 'mensajes');
const todos = async (q) => (await getDocs(q)).docs, borraTodo = async (L) => { for (const d of L) await deleteDoc(d.ref); };
// Clave pública de Web Push. La privada se queda en Firebase.
const VAPID = 'BHXbay2orTvBBHQd6Ziqkp6Gjb7RMOv0dIFEUUxRhIKGZCIUInh30iHNFca6mcLN9S_nBfzH9qDobfIuzgYj86o';
let oyeId = null; // Firebase entrega el identificador del teléfono por este aviso, no como respuesta de register
const registra = async () => {
  if (!await isSupported()) throw { code: 'aviso/no' };
  const M = getMessaging(app), sw = await navigator.serviceWorker.ready;
  return new Promise((ok, mal) => { const t = setTimeout(() => mal({ code: 'aviso/tarde' }), 2e4), fin = (f) => (v) => { clearTimeout(t); f(v); }; oyeId?.(); oyeId = onRegistered(M, fin(ok)); register(M, { vapidKey: VAPID, serviceWorkerRegistration: sw }).catch(fin(mal)); });
};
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
    publica: (c, m) => setDoc(MI(c), { ...m, t: serverTimestamp() }),
    lista: async (c) => (await getDocs(collection(db, 'grupos', c, 'miembros'))).docs.map(d => ({ ...d.data(), uid: d.id, t: 0 })),
    // al salir se van también tus mensajes
    saca: async (c, u) => { if (!u || u === yo()) await borraTodo(await todos(query(MS('grupos/' + c), where('de', '==', yo())))); await deleteDoc(MI(c, u)); }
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
    pide: async (o, m) => { const u = par(o); await deleteDoc(doc(db, 'bloqueos', yo(), 'a', o)); await setDoc(doc(db, 'amistades', u.join('_')), { u, de: yo(), ok: false, quien: m, t: serverTimestamp() }); },
    acepta: (id) => updateDoc(doc(db, 'amistades', id), { ok: true }),
    // borra la conversación completa y luego la amistad
    quita: async (id) => { await borraTodo(await todos(MS('amistades/' + id))); await deleteDoc(doc(db, 'amistades', id)); },
    bloquea: (o) => setDoc(doc(db, 'bloqueos', yo(), 'a', o), { t: serverTimestamp() })
  },
  chat: { // ruta: amistades/ID o grupos/CODIGO
    manda: (ruta, x) => addDoc(MS(ruta), { de: yo(), x, t: serverTimestamp() }),
    trae: async (ruta, desde, n = 60) => (await todos(query(MS(ruta), ...(desde ? [where('t', '>', desde)] : []), orderBy('t'), limitToLast(n)))).map(d => ({ id: d.id, de: d.data().de, x: d.data().x, t: d.data().t.toMillis(), _t: d.data().t })),
    borra: (ruta, id) => deleteDoc(doc(db, ...ruta.split('/'), 'mensajes', id))
  },
  // proximo: cuándo toca revisar a esta persona. Así el envío lee solo a quien le toca, no a todos
  // Avisos de racha: { h: minutos desde medianoche, z: zona horaria } por teléfono. Los manda .github/avisos.mjs
  avisos: {
    pone: async (h, antes) => { const id = await registra(), r = doc(db, 'usuarios', yo()); await setDoc(r, { proximo: serverTimestamp(), avisos: { [id]: { h, z: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Mexico_City' } } }, { merge: true }); if (antes && antes !== id) await updateDoc(r, new FieldPath('avisos', antes), deleteField()); return id; },
    quita: async (id) => { if (id) await updateDoc(doc(db, 'usuarios', yo()), new FieldPath('avisos', id), deleteField()); try { await unregister(getMessaging(app)); } catch {} }
  },
  // Reportes de "Algo está mal". El día y el número van en el nombre: las reglas dejan diez diarios por persona
  reporte: { manda: (r, n) => setDoc(doc(db, 'reportes', `${yo()}_${Math.floor(Date.now() / 864e5)}_${n}`), { ...r, estado: '', nuevo: true, t: serverTimestamp() }) },
  // Lo usa panel/. Solo responde a quien tenga un documento con su uid en la colección duenos, que se crea a mano en la consola
  panel: {
    soy: async () => (await getDoc(doc(db, 'duenos', yo()))).exists(),
    resumen: async () => { const s = await getDoc(doc(db, 'panel', 'resumen')); return s.exists() ? JSON.parse(s.data().json) : null; },
    reportes: async (n = 60) => (await todos(query(collection(db, 'reportes'), orderBy('t', 'desc'), limit(n)))).map(d => ({ ...d.data(), id: d.id, t: d.data().t?.toMillis?.() || 0 })),
    estado: (id, estado) => updateDoc(doc(db, 'reportes', id), { estado }),
    borra: (id) => deleteDoc(doc(db, 'reportes', id))
  },
  // Google pide confirmar la identidad antes de borrar
  borrar: async (grupos = [], cod = '', salones = []) => { const u = auth.currentUser; if (Date.now() - new Date(u.metadata.lastSignInTime) > 24e4) await reauthenticateWithPopup(u, google); for (const c of grupos) await window.Nube.grupo.saca(c); for (const s of salones) await window.Nube.salon[s.mio ? 'borra' : 'saca'](s.c); if (cod) { for (const a of await window.Nube.amigos.lista()) await window.Nube.amigos.quita(a.id); await borraTodo(await todos(collection(db, 'bloqueos', u.uid, 'a'))); await deleteDoc(doc(db, 'codigos', cod)); await deleteDoc(doc(db, 'perfiles', u.uid)); } await deleteDoc(doc(db, 'usuarios', u.uid)); await deleteUser(u); }
};
