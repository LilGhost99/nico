/* Manda el aviso de racha a quien lo activó y hoy no ha practicado. Lo corre .github/workflows/avisos.yml.
   La llave vive en el secreto FIREBASE_CUENTA de GitHub, nunca en el código.
   El registro es público: aquí solo se imprimen cantidades, nunca nombres, correos ni identificadores. */
import { createSign } from 'node:crypto';

const NOMBRES = { termo: 'Vapi', balon: 'Rolo', guitarra: 'Lira', paraguas: 'Pluvi' };
const dia = (s) => Date.parse(s + 'T12:00Z') / 864e5;

// Hora local de cada persona: { hoy: '2026-12-31', min: minutos desde medianoche }
export const local = (zona, d = new Date()) => {
  let p; const f = (z) => Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: z, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value]));
  try { p = f(zona); } catch { p = f('America/Mexico_City'); }
  return { hoy: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
};

// GitHub puede atrasarse, por eso hay cinco horas de margen. Después ya no se manda.
export const toca = (a, { hoy, min }) => Number.isInteger(a?.h) && a.u !== hoy && min >= a.h && min < a.h + 300;

// Qué decirle, o null si no hace falta molestar
export const mensaje = (S, hoy) => {
  if (!S?.last || S.last >= hoy) return null;
  const faltas = dia(hoy) - dia(S.last) - 1, quedan = (S.shields || 0) - faltas, n = S.streak || 0, quien = String(S.mote || NOMBRES[S.prod] || 'Nico').slice(0, 12);
  if (n > 0 && quedan >= 0) return quedan > 0
    ? { titulo: `Llevas ${n} ${n === 1 ? 'día' : 'días'} de racha`, cuerpo: `Haz una lección y guarda tu comodín para otro día. ${quien} te espera.` }
    : { titulo: `Tu racha de ${n} ${n === 1 ? 'día' : 'días'} termina hoy`, cuerpo: 'Con una lección de cinco minutos la salvas.' };
  if (faltas === 2 || faltas === 6) return { titulo: `${quien} sigue en el camino`, cuerpo: 'Una lección corta y retomas tu viaje.' };
  return null;
};

const b64 = (x) => Buffer.from(x).toString('base64url');
const entra = async (c) => {
  const t = Math.floor(Date.now() / 1000), x = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64(JSON.stringify({ iss: c.client_email, scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: t, exp: t + 3600 }));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: x + '.' + createSign('RSA-SHA256').update(x).sign(c.private_key, 'base64url') }) });
  if (!r.ok) throw new Error('Google no aceptó la llave: ' + r.status); return (await r.json()).access_token;
};
const lee = (v) => v.mapValue ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, lee(x)])) : v.integerValue !== undefined ? +v.integerValue : v.stringValue ?? v.booleanValue ?? v.doubleValue ?? null;

export const corre = async (c, ahora = new Date()) => {
  const H = { Authorization: 'Bearer ' + await entra(c), 'Content-Type': 'application/json' }, base = `https://firestore.googleapis.com/v1/projects/${c.project_id}/databases/(default)/documents`;
  const r = await fetch(base + ':runQuery', { method: 'POST', headers: H, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'usuarios' }], where: { fieldFilter: { field: { fieldPath: 'avisa' }, op: 'EQUAL', value: { booleanValue: true } } }, select: { fields: [{ fieldPath: 'avance' }, { fieldPath: 'avisos' }] } } }) });
  if (!r.ok) throw new Error('No se pudo leer Firestore: ' + r.status);
  const n = { telefonos: 0, enviados: 0, quitados: 0, fallas: 0 };
  // mascara: solo se toca ese dato, nunca el avance
  const marca = async (doc, id, dato) => { const ruta = 'avisos.`' + id + '`', m = new URLSearchParams({ 'updateMask.fieldPaths': dato ? ruta + '.u' : ruta, 'currentDocument.exists': 'true' }); const q = await fetch(`https://firestore.googleapis.com/v1/${doc}?${m}`, { method: 'PATCH', headers: H, body: JSON.stringify({ fields: dato ? { avisos: { mapValue: { fields: { [id]: { mapValue: { fields: { u: { stringValue: dato } } } } } } } } : {} }) }); if (!q.ok) n.fallas++; };
  for (const { document: d } of await r.json()) {
    if (!d) continue; let S; try { S = JSON.parse(d.fields.avance.stringValue); } catch { continue; }
    for (const [id, a] of Object.entries(d.fields.avisos ? lee(d.fields.avisos) : {})) {
      if (!/^[\w-]{10,60}$/.test(id)) continue; n.telefonos++;
      const L = local(a?.z, ahora), m = toca(a, L) && mensaje(S, L.hoy); if (!m) continue;
      try {
        const q = await fetch(`https://fcm.googleapis.com/v1/projects/${c.project_id}/messages:send`, { method: 'POST', headers: H, body: JSON.stringify({ message: { fid: id, webpush: { headers: { TTL: '10800', Urgency: 'high' }, data: m } } }) });
        if (q.ok) { n.enviados++; await marca(d.name, id, L.hoy); }
        else if (q.status === 404) { n.quitados++; await marca(d.name, id); } // desinstaló Nico o quitó el permiso
        else { n.fallas++; console.log('Falla al enviar:', q.status, (await q.json().catch(() => ({}))).error?.status || ''); }
      } catch { n.fallas++; }
    }
  }
  return n;
};

if (process.argv[1]?.endsWith('avisos.mjs')) {
  if (!process.env.FIREBASE_CUENTA) console.log('Falta el secreto FIREBASE_CUENTA. No se mandó nada.');
  else { let c; try { c = JSON.parse(process.env.FIREBASE_CUENTA); } catch { console.log('FIREBASE_CUENTA no es el archivo completo. Cópialo otra vez, de la primera llave { a la última }.'); process.exit(1); }
    const n = await corre(c); console.log(`Teléfonos con avisos: ${n.telefonos}. Enviados: ${n.enviados}. Quitados: ${n.quitados}. Fallas: ${n.fallas}.`); if (n.fallas) process.exit(1); }
}
