/* Publica fuente/firestore.rules en Firebase y da permiso del panel al correo de LilGhost Studio. Se corre a mano: Actions > "Publicar reglas".
   Antes corre reglas-prueba.mjs en el emulador oficial; si un permiso falla, no se publica nada.
   El registro es público: no imprimir correos, identificadores ni datos. */
import { readFileSync } from 'node:fs';
import { entra } from './avisos.mjs';

const c = JSON.parse(process.env.FIREBASE_CUENTA || 'null'); if (!c) { console.log('Falta el secreto FIREBASE_CUENTA.'); process.exit(1); }
const H = { Authorization: 'Bearer ' + await entra(c, 'https://www.googleapis.com/auth/cloud-platform'), 'Content-Type': 'application/json' }, P = 'projects/' + c.project_id, B = 'https://firebaserules.googleapis.com/v1/';
const pide = async (que, url, method = 'GET', body) => { const r = await fetch(url, { method, headers: H, body: body && JSON.stringify(body) }), j = await r.json().catch(() => ({})); if (!r.ok) { console.log(`No se pudo ${que}: ${r.status} ${j.error?.status || ''} ${String(j.error?.message || '').slice(0, 200)}`); process.exit(1); } return j; };
const source = { files: [{ name: 'firestore.rules', content: readFileSync('fuente/firestore.rules', 'utf8') }] };

const antes = await pide('leer las reglas actuales', `${B}${P}/releases/cloud.firestore`), vieja = await pide('leer las reglas actuales', B + antes.rulesetName), texto = (s) => s.files.map(f => f.content.trim()).join('\n');
if (texto(vieja.source) === texto(source)) console.log('Las reglas ya eran estas.');
else { const n = await pide('guardar las reglas', `${B}${P}/rulesets`, 'POST', { source }); await pide('publicar las reglas', `${B}${P}/releases/cloud.firestore`, 'PATCH', { release: { name: `${P}/releases/cloud.firestore`, rulesetName: n.name } }); console.log('Reglas publicadas. Las anteriores quedan en el historial de Firebase.'); }

// El correo sale de Firebase Authentication, no de los datos que cada quien puede escribir en su avance
const correo = /mailto:([^"]+)/.exec(readFileSync('aviso.html', 'utf8'))[1], u = (await pide('buscar la cuenta', `https://identitytoolkit.googleapis.com/v1/${P}/accounts:lookup`, 'POST', { email: [correo] })).users?.find(x => x.emailVerified && x.email === correo);
if (!u) console.log('La cuenta de LilGhost Studio todavía no ha entrado a Nico. No se dio permiso del panel.');
else { await pide('dar permiso del panel', `https://firestore.googleapis.com/v1/${P}/databases/(default)/documents/duenos/${u.localId}`, 'PATCH', { fields: { ok: { stringValue: 'si' } } }); console.log('La cuenta de LilGhost Studio ya puede abrir el panel.'); }
