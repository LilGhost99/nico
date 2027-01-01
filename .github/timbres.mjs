/* Avisa de mensajes, retos y solicitudes de amistad. Lo llama avisos.mjs en cada vuelta.
   Cada timbre (colección timbres, id "de_para") dice quién avisa, a quién y qué tipo es. Nunca trae el texto.
   Sin timbres pendientes cuesta una lectura. El registro es público: aquí solo se cuentan cantidades. */
import { entra, lee, local } from './avisos.mjs';
import { apodoLimpio, deTimbre, variosTimbres } from '../js/frases.mjs';

const ABRE = 480, CIERRA = 1320, DIA = 864e5, TOPE = 3; // de 8 a 22 h; más de 3 conversaciones a la vez se juntan en un aviso
export const despierto = (min) => min >= ABRE && min < CIERRA;
export const paraLas8 = (min) => (ABRE - min + 1440) % 1440; // minutos que faltan para las 8

export const timbres = async (c, ahora = new Date()) => {
  const n = { timbres: 0, enviados: 0, guardados: 0, sobran: 0, quitados: 0, fallas: 0 }, POR = 300, inicio = Date.now();
  const H = { Authorization: 'Bearer ' + await entra(c), 'Content-Type': 'application/json' }, raiz = `projects/${c.project_id}/databases/(default)/documents`, base = 'https://firestore.googleapis.com/v1/' + raiz;
  const post = (u, b) => fetch(u, { method: 'POST', headers: H, body: JSON.stringify(b) });
  const fecha = (ms) => ({ timestampValue: new Date(ms).toISOString() }), escribe = async (w) => (await post(base + ':commit', { writes: [w] }).catch(() => null))?.ok || false;
  const pide = async () => {
    const r = await post(base + ':runQuery', { structuredQuery: { from: [{ collectionId: 'timbres' }], where: { fieldFilter: { field: { fieldPath: 'cuando' }, op: 'LESS_THAN_OR_EQUAL', value: fecha(+ahora) } }, orderBy: [{ field: { fieldPath: 'cuando' } }], limit: POR } });
    if (!r.ok) throw new Error('No se pudieron leer los timbres: ' + r.status);
    return (await r.json()).map(x => x.document).filter(Boolean).map(d => { const [de, para] = d.name.split('/').pop().split('_'); return { name: d.name, v: d.updateTime, f: d.fields, de, para, k: d.fields.k?.stringValue, t: Date.parse(d.fields.t?.timestampValue) || 0, par: [de, para].sort().join('_') }; });
  };
  // Si llegó otro mensaje mientras tanto, el timbre cambió de versión: no se toca y sale en la siguiente vuelta
  const quita = (x) => escribe({ delete: x.name, currentDocument: { updateTime: x.v } });
  const pospone = (x, ms, k = x.k) => escribe({ update: { name: x.name, fields: { k: { stringValue: k }, cuando: fecha(ms) } }, updateMask: { fieldPaths: ['k', 'cuando'] }, currentDocument: { updateTime: x.v } });
  const tira = async (L) => { let b = 0; for (const x of L) { n.sobran++; if (await quita(x)) b++; } return b; };

  // Todo lo de una persona junto. Devuelve cuántos timbres salieron de la cola
  const atiende = async (para, L) => {
    n.timbres += L.length; let fuera = await tira(L.filter(x => +ahora - x.t > DIA)); L = L.filter(x => +ahora - x.t <= DIA); if (!L.length) return fuera;
    const u = await fetch(`${base}/usuarios/${para}?mask.fieldPaths=avisos&mask.fieldPaths=avance`, { headers: H });
    if (!u.ok && u.status !== 404) { n.fallas++; return fuera; }
    const F = u.ok ? (await u.json()).fields || {} : {}; let leido = {}; try { leido = JSON.parse(F.avance.stringValue).leido || {}; } catch {}
    const T = Object.entries(F.avisos ? lee(F.avisos) : {}).filter(([id, a]) => a?.m === true && /^[\w-]{10,60}$/.test(id)).map(([id, a]) => ({ id, min: local(a.z, ahora).min }));
    const sirve = (x) => T.length && /^(msj|reto|resp|sol)$/.test(x.k) && !(x.k !== 'sol' && leido['amistades/' + x.par] >= x.t); // no lo activó, o ya lo leyó
    fuera += await tira(L.filter(x => !sirve(x))); L = L.filter(sirve); if (!L.length) return fuera;
    const Tv = T.filter(t => despierto(t.min));
    if (!Tv.length) { const ms = +ahora + Math.min(...T.map(t => paraLas8(t.min))) * 6e4; for (const x of L) if (await pospone(x, ms)) { n.guardados++; fuera++; } return fuera; }

    // ¿Siguen siendo amigos, sin bloqueo? El apodo sale del perfil que ven sus amigos, o de la solicitud
    const ids = L.flatMap(x => [`amistades/${x.par}`, `perfiles/${x.de}`, `bloqueos/${para}/a/${x.de}`]), q = await post(base + ':batchGet', { documents: ids.map(i => `${raiz}/${i}`), mask: { fieldPaths: ['ok', 'de', 'quien', 'apodo'] } });
    if (!q.ok) { n.fallas++; return fuera; }
    const D = Object.fromEntries((await q.json()).filter(x => x.found).map(x => [x.found.name.slice(raiz.length + 1), x.found.fields || {}])), van = [], no = [];
    for (const x of L) {
      const a = D['amistades/' + x.par], ok = a?.ok?.booleanValue, suya = a?.de?.stringValue === x.de;
      if (!a || D[`bloqueos/${para}/a/${x.de}`] || (x.k === 'sol' ? ok || !suya : !ok)) { no.push(x); continue; }
      x.quien = apodoLimpio(D['perfiles/' + x.de]?.apodo?.stringValue || (suya && lee(a.quien || {})?.apodo)); van.push(x);
    }
    fuera += await tira(no);
    // Primero sale de la cola y luego se avisa: si algo falla a medias, mejor un aviso de menos que uno repetido
    const mios = []; for (const x of van) if (await (x.k === 'sol' ? pospone(x, +ahora + 7 * DIA, 'fue') : quita(x))) { mios.push(x); fuera++; }
    if (!mios.length) return fuera;
    const turno = Math.floor(+ahora / 6e5), P = mios.length > TOPE ? [[mios, { ...variosTimbres(mios.length, turno, para), tag: 'amigos', ir: './?abre=amigos' }]]
      : mios.map(x => [[x], { ...deTimbre(x.k, x.quien, turno, x.de), tag: 'chat-' + x.par, ir: './?abre=' + (x.k === 'sol' ? 'amigos' : x.par) }]);
    const muertos = new Set();
    for (const [X, data] of P) {
      let bien = 0, mal = 0;
      for (const t of Tv) if (!muertos.has(t.id)) try {
        const r = await post(`https://fcm.googleapis.com/v1/projects/${c.project_id}/messages:send`, { message: { fid: t.id, webpush: { headers: { TTL: String(Math.min(21600, (CIERRA - t.min) * 60)), Urgency: 'high' }, data } } }); // si el teléfono está apagado, no llega después de las 22
        if (r.ok) bien++; else if (r.status === 404) muertos.add(t.id); else mal++;
      } catch { mal++; }
      n.enviados += bien; n.fallas += mal;
      // Ninguno salió por una falla: regresa a la cola, salvo que ya haya otro timbre más nuevo
      if (!bien && mal) for (const x of X) await escribe({ update: { name: x.name, fields: { ...x.f, cuando: fecha(+ahora + 15 * 6e4) } }, ...(x.k !== 'sol' && { currentDocument: { exists: false } }) });
    }
    if (muertos.size) { // desinstaló Nico o quitó el permiso
      const M = new URLSearchParams([...[...muertos].map(id => ['updateMask.fieldPaths', 'avisos.`' + id + '`']), ['currentDocument.exists', 'true']]);
      const r = await fetch(`${base}/usuarios/${para}?${M}`, { method: 'PATCH', headers: H, body: '{"fields":{}}' }).catch(() => null); r?.ok ? n.quitados += muertos.size : n.fallas++;
    }
    return fuera;
  };
  for (;;) {
    const L = await pide(), de = new Map(); for (const x of L) de.set(x.para, [...(de.get(x.para) || []), x]);
    const cola = [...de]; let fuera = 0;
    await Promise.all(Array.from({ length: 20 }, async () => { while (cola.length) fuera += await atiende(...cola.shift()).catch(() => { n.fallas++; return 0; }); }));
    if (L.length < POR || !fuera || Date.now() - inicio > 3e5) return n; // lo que falte sale en la siguiente vuelta
  }
};
