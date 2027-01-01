/* Publica fuente/firestore.rules en Firebase y da permiso del panel al correo de LilGhost Studio. Se corre a mano: Actions > "Publicar reglas".
   Antes de publicar, el probador oficial de Firebase revisa los permisos; si uno falla, no se cambia nada.
   El registro es público: no imprimir correos, identificadores ni datos. */
import { readFileSync } from 'node:fs';
import { entra } from './avisos.mjs';

const c = JSON.parse(process.env.FIREBASE_CUENTA || 'null'); if (!c) { console.log('Falta el secreto FIREBASE_CUENTA.'); process.exit(1); }
const H = { Authorization: 'Bearer ' + await entra(c, 'https://www.googleapis.com/auth/cloud-platform'), 'Content-Type': 'application/json' }, P = 'projects/' + c.project_id, B = 'https://firebaserules.googleapis.com/v1/';
const pide = async (que, url, method = 'GET', body) => { const r = await fetch(url, { method, headers: H, body: body && JSON.stringify(body) }), j = await r.json().catch(() => ({})); if (!r.ok) { console.log(`No se pudo ${que}: ${r.status} ${j.error?.status || ''} ${String(j.error?.message || '').slice(0, 200)}`); process.exit(1); } return j; };
const source = { files: [{ name: 'firestore.rules', content: readFileSync('fuente/firestore.rules', 'utf8') }] };

const D = '/databases/(default)/documents', hoy = Math.floor(Date.now() / 864e5), si = (ruta) => ({ function: 'exists', args: [{ exactValue: D + ruta }], result: { value: true } }), no = { function: 'exists', args: [{ anyValue: {} }], result: { value: false } };
const T = [
  ['DENY', null, 'get', '/usuarios/ana'], ['ALLOW', 'ana', 'get', '/usuarios/ana'], ['DENY', 'beto', 'get', '/usuarios/ana'], ['DENY', 'beto', 'update', '/usuarios/ana'],
  ['DENY', 'beto', 'get', '/perfiles/ana', [no]], ['ALLOW', 'ana', 'get', '/perfiles/ana', [no]],
  ['DENY', 'beto', 'get', '/panel/resumen', [no]], ['ALLOW', 'jefe', 'get', '/panel/resumen', [si('/duenos/jefe')]], ['DENY', 'jefe', 'update', '/panel/resumen', [si('/duenos/jefe')]],
  ['DENY', 'beto', 'list', `/reportes/ana_${hoy}_0`, [no]], ['ALLOW', 'jefe', 'list', `/reportes/ana_${hoy}_0`, [si('/duenos/jefe')]], ['DENY', null, 'create', `/reportes/ana_${hoy}_0`],
  ['ALLOW', 'ana', 'get', '/duenos/ana'], ['DENY', 'ana', 'create', '/duenos/ana'], ['DENY', 'beto', 'get', '/duenos/ana'],
  ['DENY', null, 'get', '/salones/ABCD2345/alumnos/ana']
];
const caso = ([expectation, uid, method, ruta, functionMocks = []]) => ({ expectation, request: { auth: uid ? { uid, token: {} } : null, path: D + ruta, method, time: new Date().toISOString(), ...(/create|update/.test(method) && { resource: { data: { ok: 'si' } } }) }, resource: { data: { dueno: 'maestra' } }, functionMocks });
const q = await pide('probar las reglas', `${B}${P}:test`, 'POST', { source, testSuite: { testCases: T.map(caso) } });
const errores = (q.issues || []).filter(i => i.severity === 'ERROR'), mal = (q.testResults || []).map((r, i) => r.state === 'SUCCESS' ? null : `${T[i].slice(0, 4).join(' ')} ${JSON.stringify(r.errorPosition || r.debugMessages || '').slice(0, 160)}`).filter(Boolean);
console.log(`Probador de Firebase: ${(q.testResults || []).length - mal.length} de ${T.length} permisos bien, ${errores.length} errores.`); errores.forEach(e => console.log('  ', e.description, 'renglón', e.sourcePosition?.line)); mal.forEach(m => console.log('   Falla:', m));
if (errores.length || mal.length || (q.testResults || []).length !== T.length) { console.log('No se publicó nada.'); process.exit(1); }

const antes = await pide('leer las reglas actuales', `${B}${P}/releases/cloud.firestore`), vieja = await pide('leer las reglas actuales', B + antes.rulesetName), texto = (s) => s.files.map(f => f.content.trim()).join('\n');
if (texto(vieja.source) === texto(source)) console.log('Las reglas ya eran estas.');
else { const n = await pide('guardar las reglas', `${B}${P}/rulesets`, 'POST', { source }); await pide('publicar las reglas', `${B}${P}/releases/cloud.firestore`, 'PATCH', { release: { name: `${P}/releases/cloud.firestore`, rulesetName: n.name } }); console.log('Reglas publicadas. Las anteriores quedan en el historial de Firebase.'); }

// El correo sale de Firebase Authentication, no de los datos que cada quien puede escribir en su avance
const correo = /mailto:([^"]+)/.exec(readFileSync('aviso.html', 'utf8'))[1], u = (await pide('buscar la cuenta', `https://identitytoolkit.googleapis.com/v1/${P}/accounts:lookup`, 'POST', { email: [correo] })).users?.find(x => x.emailVerified && x.email === correo);
if (!u) console.log('La cuenta de LilGhost Studio todavía no ha entrado a Nico. No se dio permiso del panel.');
else { await pide('dar permiso del panel', `https://firestore.googleapis.com/v1/${P}/databases/(default)/documents/duenos/${u.localId}`, 'PATCH', { fields: { ok: { stringValue: 'si' } } }); console.log('La cuenta de LilGhost Studio ya puede abrir el panel.'); }
