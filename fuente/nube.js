/* Cuenta con Google y avance en la nube (Firebase). Se compila a js/nube.js:
   npm i firebase esbuild && npx esbuild fuente/nube.js --bundle --minify --format=iife --target=es2020 --outfile=js/nube.js
   Estos datos no son secretos: lo que protege la información son las reglas de Firestore. */
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, reauthenticateWithPopup, signOut, deleteUser } from 'firebase/auth';
import { getFirestore, doc, getDoc, getDocs, setDoc, collection, runTransaction, deleteDoc, serverTimestamp } from 'firebase/firestore/lite';

const app = initializeApp({
  apiKey: 'AIzaSyCQ7CwbDH6o8my8Cv2ktxPEYlpIodf36Pc', authDomain: 'nico-817dc.firebaseapp.com', projectId: 'nico-817dc',
  storageBucket: 'nico-817dc.firebasestorage.app', messagingSenderId: '167407429424', appId: '1:167407429424:web:4ed83cf5a2610685fb4af5'
});
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver });
auth.languageCode = 'es';
const db = getFirestore(app), google = new GoogleAuthProvider();
google.setCustomParameters({ prompt: 'select_account' });
const G = (c) => doc(db, 'grupos', c), MI = (c, u = auth.currentUser.uid) => doc(db, 'grupos', c, 'miembros', u);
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
    if (!s.exists() || s.data().avance !== avance) t.set(r, { nombre: u.displayName || '', correo: u.email || '', avance, ...(anterior && { anterior }), actualizado: serverTimestamp() });
    return junto;
  }),
  anterior: async () => { const s = await getDoc(doc(db, 'usuarios', auth.currentUser.uid)), a = s.exists() && s.data().anterior; return a ? JSON.parse(a) : null; },
  // Grupos: solo quien tiene el código los encuentra y solo sus miembros ven la tabla (fuente/firestore.rules)
  grupo: {
    crear: async (nombre) => { const L = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', c = [...crypto.getRandomValues(new Uint8Array(8))].map(n => L[n % L.length]).join(''); await setDoc(G(c), { nombre, dueno: auth.currentUser.uid, creado: serverTimestamp() }); return c; },
    ver: async (c) => { const s = await getDoc(G(c)); return s.exists() ? { nombre: s.data().nombre, dueno: s.data().dueno } : null; },
    publica: (c, m) => setDoc(MI(c), { ...m, t: serverTimestamp() }),
    lista: async (c) => (await getDocs(collection(db, 'grupos', c, 'miembros'))).docs.map(d => ({ ...d.data(), uid: d.id, t: 0 })),
    saca: (c, u) => deleteDoc(MI(c, u))
  },
  // Google pide confirmar la identidad antes de borrar
  borrar: async (grupos = []) => { const u = auth.currentUser; if (Date.now() - new Date(u.metadata.lastSignInTime) > 24e4) await reauthenticateWithPopup(u, google); for (const c of grupos) await deleteDoc(MI(c)); await deleteDoc(doc(db, 'usuarios', u.uid)); await deleteUser(u); }
};
