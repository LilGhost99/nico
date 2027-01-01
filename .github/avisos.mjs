/* Manda el aviso de racha a quien lo activó y hoy no ha practicado. Lo corre .github/workflows/avisos.yml.
   La llave vive en el secreto FIREBASE_CUENTA de GitHub, nunca en el código.
   El registro es público: aquí solo se imprimen cantidades, nunca nombres, correos ni identificadores. */
import { createSign } from 'node:crypto';
import { mensaje } from '../js/frases.mjs';

export { mensaje };

// Hora local de cada persona: { hoy: '2026-12-31', min: minutos desde medianoche }
export const local = (zona, d = new Date()) => {
  let p; const f = (z) => Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: z, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value]));
  try { p = f(zona); } catch { p = f('America/Mexico_City'); }
  return { hoy: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
};

// GitHub puede atrasarse, por eso hay cinco horas de margen. Después ya no se manda.
export const toca = (a, { hoy, min }) => Number.isInteger(a?.h) && a.u !== hoy && min >= a.h && min < a.h + 300;

const b64 = (x) => Buffer.from(x).toString('base64url');
export const entra = async (c, scope = 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging') => {
  const t = Math.floor(Date.now() / 1000), x = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64(JSON.stringify({ iss: c.client_email, scope, aud: 'https://oauth2.googleapis.com/token', iat: t, exp: t + 3600 }));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: x + '.' + createSign('RSA-SHA256').update(x).sign(c.private_key, 'base64url') }) });
  if (!r.ok) throw new Error('Google no aceptó la llave: ' + r.status); return (await r.json()).access_token;
};
export const lee = (v) => v.mapValue ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, lee(x)])) : v.integerValue !== undefined ? +v.integerValue : v.stringValue ?? v.booleanValue ?? v.doubleValue ?? null;

// Minutos que faltan para la próxima hora elegida. Si la de hoy ya pasó o ya se atendió, cuenta para mañana.
export const faltan = (h, min) => h > min ? h - min : h - min + 1440;

export const corre = async (c, ahora = new Date()) => {
  const H = { Authorization: 'Bearer ' + await entra(c), 'Content-Type': 'application/json' }, base = `https://firestore.googleapis.com/v1/projects/${c.project_id}/databases/(default)/documents`;
  const n = { personas: 0, telefonos: 0, enviados: 0, quitados: 0, fallas: 0 }, POR = 300, inicio = Date.now();
  // Solo se leen las personas a las que ya les toca, de 300 en 300
  const pide = async () => { const r = await fetch(base + ':runQuery', { method: 'POST', headers: H, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'usuarios' }], where: { fieldFilter: { field: { fieldPath: 'proximo' }, op: 'LESS_THAN_OR_EQUAL', value: { timestampValue: ahora.toISOString() } } }, orderBy: [{ field: { fieldPath: 'proximo' } }], limit: POR, select: { fields: [{ fieldPath: 'avance' }, { fieldPath: 'avisos' }] } } }) }); if (!r.ok) throw new Error('No se pudo leer Firestore: ' + r.status); return (await r.json()).map(x => x.document).filter(Boolean); };
  const atiende = async (d) => {
    n.personas++; let S = null; try { S = JSON.parse(d.fields.avance.stringValue); } catch {}
    const A = Object.entries(d.fields?.avisos ? lee(d.fields.avisos) : {}).filter(([id]) => /^[\w-]{10,60}$/.test(id)), marcas = {}, borra = []; let pronto = Infinity;
    for (const [id, a] of A) {
      n.telefonos++; if (!Number.isInteger(a?.h)) continue;
      const L = local(a.z, ahora), m = toca(a, L) && mensaje(S, L.hoy, id); let espera = faltan(a.h, L.min);
      if (m) try {
        const q = await fetch(`https://fcm.googleapis.com/v1/projects/${c.project_id}/messages:send`, { method: 'POST', headers: H, body: JSON.stringify({ message: { fid: id, webpush: { headers: { TTL: '10800', Urgency: 'high' }, data: m } } }) });
        if (q.ok) { n.enviados++; marcas[id] = { mapValue: { fields: { u: { stringValue: L.hoy } } } }; }
        else if (q.status === 404) { n.quitados++; borra.push(id); continue; } // desinstaló Nico o quitó el permiso
        else { n.fallas++; espera = 25; console.log('Falla al enviar:', q.status, (await q.json().catch(() => ({}))).error?.status || ''); }
      } catch { n.fallas++; espera = 25; }
      pronto = Math.min(pronto, espera);
    }
    // La máscara deja intacto el avance: solo cambian la próxima revisión y las marcas de enviado
    const M = new URLSearchParams([['updateMask.fieldPaths', 'proximo'], ...Object.keys(marcas).map(id => ['updateMask.fieldPaths', 'avisos.`' + id + '`.u']), ...borra.map(id => ['updateMask.fieldPaths', 'avisos.`' + id + '`']), ['currentDocument.exists', 'true']]);
    const fields = { ...(pronto < Infinity && { proximo: { timestampValue: new Date(+ahora + pronto * 6e4).toISOString() } }), ...(Object.keys(marcas).length && { avisos: { mapValue: { fields: marcas } } }) };
    const q = await fetch(`https://firestore.googleapis.com/v1/${d.name}?${M}`, { method: 'PATCH', headers: H, body: JSON.stringify({ fields }) }).catch(() => null); if (!q?.ok) n.fallas++; return !!q?.ok;
  };
  for (;;) {
    const L = await pide(), cola = [...L]; let bien = 0;
    await Promise.all(Array.from({ length: 20 }, async () => { while (cola.length) if (await atiende(cola.shift())) bien++; })); // 20 a la vez
    if (L.length < POR || !bien || Date.now() - inicio > 6e5) return n; // lo que falte sale en la siguiente vuelta
  }
};

// Reportes nuevos de "Algo está mal": un solo aviso a los teléfonos de quien cuida Nico, de 8 a 22 h
export const reportes = async (c, ahora = new Date()) => {
  const { min } = local('America/Mexico_City', ahora); if (min < 480 || min >= 1320) return 0;
  const H = { Authorization: 'Bearer ' + await entra(c), 'Content-Type': 'application/json' }, base = `https://firestore.googleapis.com/v1/projects/${c.project_id}/databases/(default)/documents`;
  const pide = async (q) => { const r = await fetch(base + ':runQuery', { method: 'POST', headers: H, body: JSON.stringify({ structuredQuery: q }) }); if (!r.ok) throw new Error('No se pudieron leer los reportes: ' + r.status); return (await r.json()).map(x => x.document).filter(Boolean); };
  const L = await pide({ from: [{ collectionId: 'reportes' }], where: { fieldFilter: { field: { fieldPath: 'nuevo' }, op: 'EQUAL', value: { booleanValue: true } } }, limit: 50 }); if (!L.length) return 0;
  const D = await pide({ from: [{ collectionId: 'duenos' }], limit: 5 }); let van = 0;
  const data = { titulo: L.length === 1 ? 'Te llegó un reporte 🐝' : `Te llegaron ${L.length}${L.length === 50 ? ' o más' : ''} reportes 🐝`, cuerpo: (L[0].fields.nota?.stringValue || L[0].fields.texto?.stringValue || '').slice(0, 90), tag: 'reporte', ir: './panel/' };
  for (const d of D) { const r = await fetch(`${base}/usuarios/${d.name.split('/').pop()}?mask.fieldPaths=avisos`, { headers: H }); if (!r.ok) continue; const A = (await r.json()).fields?.avisos; for (const id of Object.keys(A ? lee(A) : {})) { const q = await fetch(`https://fcm.googleapis.com/v1/projects/${c.project_id}/messages:send`, { method: 'POST', headers: H, body: JSON.stringify({ message: { fid: id, webpush: { headers: { TTL: '43200' }, data } } }) }); if (q.ok) van++; } }
  if (!D.length) return 0; // todavía no hay dueño: se quedan como nuevos
  for (const d of L) await fetch(`https://firestore.googleapis.com/v1/${d.name}?updateMask.fieldPaths=nuevo&currentDocument.exists=true`, { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { nuevo: { booleanValue: false } } }) });
  return van;
};

if (process.argv[1]?.endsWith('avisos.mjs')) {
  if (!process.env.FIREBASE_CUENTA) console.log('Falta el secreto FIREBASE_CUENTA. No se mandó nada.');
  else { let c; try { c = JSON.parse(process.env.FIREBASE_CUENTA); } catch { console.log('FIREBASE_CUENTA no es el archivo completo. Cópialo otra vez, de la primera llave { a la última }.'); process.exit(1); }
    const n = await corre(c), { timbres } = await import('./timbres.mjs'), T = await timbres(c).catch(e => ({ mal: e.message, fallas: 1 }));
    console.log(T.mal || `Timbres: ${T.timbres}. Avisos de amigos: ${T.enviados}. Para la mañana: ${T.guardados}. Sin enviar: ${T.sobran}. Quitados: ${T.quitados}. Fallas: ${T.fallas}.`); console.log(`Avisos de reportes: ${await reportes(c).catch(e => e.message)}.`); console.log(`Personas revisadas: ${n.personas}. Teléfonos: ${n.telefonos}. Enviados: ${n.enviados}. Quitados: ${n.quitados}. Fallas: ${n.fallas}.`); if (n.fallas || T.fallas) process.exit(1); }
}
