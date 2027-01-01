/* Saca los números de Nico Panel: lee el avance de todos, suma y guarda un solo documento sin nombres ni identificadores (panel/resumen).
   Lo corre .github/workflows/panel.yml cada seis horas: una lectura por persona cada vez. */
import { entra, lee, local } from './avisos.mjs';

const dia = (s) => Math.floor(Date.parse(s + 'T12:00Z') / 864e5), fecha = (n) => new Date(n * 864e5).toISOString().slice(0, 10), suma = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };

// avances: lista de S. cursos: { mx: [{id, t, place}] }. hoy: 'AAAA-MM-DD'
export const resume = (avances, cursos, hoy, avisos = 0) => {
  const H = dia(hoy), R = { hoy, personas: 0, activas: [0, 0, 0], nuevas: 0, dias: [], vuelven: [[0, 0], [0, 0]], cursos: {}, unidades: {}, quedan: [], preguntas: [], usan: {}, cargas: {}, avisos };
  const porDia = {}, queda = {}, P = {}, ids = new Set(Object.values(cursos).flat().map(u => u.id));
  for (const c in cursos) { R.cursos[c] = [0, 0]; R.unidades[c] = cursos[c].map(u => [u.id, u.t, 0, 0]); }
  for (const S of avances) {
    if (!S || S.era !== 2) continue; const D = Object.keys(S.days || {}).filter(d => /^\d{4}-\d\d-\d\d$/.test(d)).map(dia).filter(d => d <= H + 1).sort((a, b) => a - b), hechas = Object.keys(S.done || {}).filter(k => ids.has(k.split('-')[0]));
    if (!D.length && !hechas.length) continue; R.personas++; if (!D.length) continue;
    const ult = D.at(-1), pri = D[0], set = new Set(D); if (ult >= H) R.activas[0]++; if (ult > H - 7) R.activas[1]++; if (ult > H - 30) R.activas[2]++; if (pri > H - 7) R.nuevas++;
    for (const d of set) suma(porDia, d);
    if (pri < H) { R.vuelven[0][1]++; if (set.has(pri + 1)) R.vuelven[0][0]++; } if (pri <= H - 7) { R.vuelven[1][1]++; if (D.some(d => d >= pri + 7)) R.vuelven[1][0]++; }
    for (const c in cursos) { let n = 0; cursos[c].forEach((u, i) => { const hizo = [0, 1, 2, 3, 4, 5, 6].some(k => S.done?.[`${u.id}-${k}`]), paso = S.done?.[u.id + '-6']; if (hizo) { R.unidades[c][i][2]++; n++; } if (paso) R.unidades[c][i][3]++; }); if (n) R.cursos[c][0]++; if (cursos[c].every(u => S.done?.[u.id + '-6'])) R.cursos[c][1]++; }
    // dónde se quedó quien lleva más de tres días sin entrar: su siguiente lección
    const c = cursos[S.curso] ? S.curso : 'mx'; if (ult < H - 3) { const salta = S.skips?.[c] || 0; fuera: for (let i = salta; i < cursos[c].length; i++) for (let n = 0; n < 7; n++) if (!S.done?.[`${cursos[c][i].id}-${n}`]) { suma(queda, `${c}|${i}|${n}`); break fuera; } }
    for (const [k, v] of Object.entries(S.preg || {})) { if (!Array.isArray(v) || !(v[1] > 0)) continue; const q = P[k.slice(0, 160)] ||= [0, 0, 0]; q[0] += Math.min(v[0], v[1]); q[1] += v[1]; q[2]++; }
    if (S.prod) suma(R.cargas, String(S.prod).slice(0, 20));
    const U = { Pedimentos: S.peds > 0 || Object.keys(S.done || {}).some(k => k.startsWith('ped-')), 'Examen como en la escuela': S.exs?.length, 'Tú decides': Object.keys(S.hist || {}).length, 'Plan para un examen': (S.plan && !S.plan.x) || S.planes?.length, Retos: Object.keys(S.retos || {}).length, Grupos: S.grupos?.length, Salones: S.salones?.length, 'Examen de ubicación': Object.keys(S.ubic || {}).length };
    for (const k in U) suma(R.usan, k, U[k] ? 1 : 0);
  }
  for (let d = H - 29; d <= H; d++) R.dias.push([fecha(d), porDia[d] || 0]);
  R.quedan = Object.entries(queda).map(([k, n]) => { const [c, i, l] = k.split('|'); return [c, +i, +l, cursos[c][i].t, n]; }).sort((a, b) => b[4] - a[4]).slice(0, 12);
  // Solo preguntas contestadas al menos tres veces; primero las que más se fallan
  R.preguntas = Object.entries(P).filter(([, v]) => v[1] >= 3 && v[0]).map(([k, v]) => { const [c, t, a] = k.split('|'); return [c, t, a || '', ...v]; }).sort((x, y) => y[3] / y[4] - x[3] / x[4] || y[4] - x[4]).slice(0, 40);
  return R;
};

export const cursos = async () => { globalThis.window = globalThis; for (const f of ['curso-1', 'curso-2', 'curso-mx', 'curso-ley']) await import(`../js/${f}.js`); return Object.fromEntries([['mx', CURSO_MX], ['ley', CURSO_LEY], ['us', CURSO]].map(([c, L]) => [c, L.map(u => ({ id: u.id, t: u.title, place: u.place }))])); };

export const corre = async (c, ahora = new Date()) => {
  const H = { Authorization: 'Bearer ' + await entra(c), 'Content-Type': 'application/json' }, base = `https://firestore.googleapis.com/v1/projects/${c.project_id}/databases/(default)/documents`, L = []; let avisos = 0, tras = null;
  for (;;) {
    const r = await fetch(base + ':runQuery', { method: 'POST', headers: H, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'usuarios' }], orderBy: [{ field: { fieldPath: '__name__' } }], limit: 300, select: { fields: [{ fieldPath: 'avance' }, { fieldPath: 'avisos' }] }, ...(tras && { startAt: { values: [{ referenceValue: tras }], before: false } }) } }) });
    if (!r.ok) throw new Error('No se pudo leer Firestore: ' + r.status); const D = (await r.json()).map(x => x.document).filter(Boolean);
    for (const d of D) { try { L.push(JSON.parse(d.fields.avance.stringValue)); } catch {} if (d.fields?.avisos && Object.keys(lee(d.fields.avisos)).length) avisos++; }
    if (D.length < 300) break; tras = D.at(-1).name;
  }
  const R = { ...resume(L, await cursos(), local('America/Mexico_City', ahora).hoy, avisos), cuando: +ahora };
  const q = await fetch(`${base}/panel/resumen`, { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { json: { stringValue: JSON.stringify(R) }, t: { timestampValue: ahora.toISOString() } } }) }); if (!q.ok) throw new Error('No se pudo guardar el resumen: ' + q.status);
  return L.length;
};

if (process.argv[1]?.endsWith('panel.mjs')) {
  if (!process.env.FIREBASE_CUENTA) console.log('Falta el secreto FIREBASE_CUENTA.');
  else console.log(`Resumen listo. Avances leídos: ${await corre(JSON.parse(process.env.FIREBASE_CUENTA))}.`);
}
