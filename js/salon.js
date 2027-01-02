/* Salones: alguien crea un salón, deja tareas con fecha y ve en qué temas falla su grupo.
   Datos en la nube (fuente/nube.js y fuente/firestore.rules):
   salones/CODIGO {nombre, dueno, creado, cerrado, tareas:[{id, tipo, curso, uis, n, hasta, t}]}
   salones/CODIGO/alumnos/UID {apodo, foto, color, avance:'m3:43,', temas:'m3:8/10,', entregas:'tarea:calificación:fecha:previa,', t}
   En S: salones [{c, n, mio}], temas {unidad: [aciertos, total]}, entregas {tarea: [calificación, fecha, previa]}.
   Los resultados los manda el teléfono de cada alumno: no están protegidos contra trampas. */
const SALON = (() => {
  let G, $, $$, esc, cap, ic, lee, pon, save, perfil, avatar, seguroP, sheet, closeSheet, pregunta, seguro, noGrupo, cargaNube, stage, quit, tapa, render, key, plus, gap, CURSOS, CLAVES, play, hacerExamen, lid, usar, DEV;
  // app.js presta sus funciones; lo que cambia (S, R, CURSO, byId, yo, tab, abierta, fueraChat) se lee siempre de G
  const usa = (o) => { G = o; ({ $, $$, esc, cap, ic, lee, pon, save, perfil, avatar, seguroP, sheet, closeSheet, pregunta, seguro, noGrupo, cargaNube, stage, quit, tapa, render, key, plus, gap, CURSOS, CLAVES, play, hacerExamen, lid, usar, DEV } = o); };
  const MAX_ALUMNOS = 60, MAX_TAREAS = 20, MAX_SALONES = 5, RATO = 3e5; // lo leído vale 5 minutos
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const CLAVE = 'nico:salon:', PUB = 'nico:salonpub:', INV = 'nico:saloninv';
  const limpia = (t) => String(t).toUpperCase().replace(/[^A-Z0-9]/g, ''), s1 = (n, uno, mas) => `${n} ${n === 1 ? uno : mas}`;
  let aviso = '', abierto = null; // salón que se está viendo en pantalla completa
  const mios = () => G.S.salones || [], nube = async () => (await cargaNube()).salon;

  /* ---------- lo que se sabe de cada salón; el teléfono guarda una copia para usarla sin internet ---------- */
  const DA = {};
  const seguraT = (t) => { // las tareas las escribió otra persona: se revisan antes de usarlas
    if (!t || !/^[a-z0-9]{6}$/.test(t.id) || !['unidad', 'examen'].includes(t.tipo) || !CLAVES.includes(t.curso) || !Array.isArray(t.uis) || !/^\d{4}-\d\d-\d\d$/.test(t.hasta)) return null;
    const uis = CURSOS[t.curso].units.filter(u => t.uis.includes(u.id)).map(u => u.id);
    return uis.length ? { id: t.id, tipo: t.tipo, curso: t.curso, uis, n: [10, 20, 30].includes(t.n) ? t.n : 10, hasta: t.hasta, t: +t.t || 0 } : null;
  };
  const pone = (c, v) => { const d = DA[c] ||= {}; Object.assign(d, { n: String(v.nombre || 'Salón').slice(0, 30), dueno: v.dueno, cerrado: !!v.cerrado, T: (Array.isArray(v.tareas) ? v.tareas : []).slice(0, MAX_TAREAS).map(seguraT).filter(Boolean), t: Date.now() }); pon(CLAVE + c, JSON.stringify({ nombre: d.n, dueno: d.dueno, cerrado: d.cerrado, tareas: d.T })); return d; };
  const datos = (c) => { if (!DA[c]) { try { const v = JSON.parse(lee(CLAVE + c)); if (v) pone(c, v).t = 0; } catch {} } return DA[c] ||= { T: [], t: 0 }; };
  const soyAlumno = () => mios().filter(g => !g.mio);
  const tareasMias = () => soyAlumno().flatMap(g => datos(g.c).T.map(t => ({ ...t, g })));
  const unidad = (curso, id) => CURSOS[curso].units.find(u => u.id === id);
  const nombreT = (t) => { const u = unidad(t.curso, t.uis[0]).title, r = t.uis.length - 1, x = u + (r ? ` y ${r} más` : ''); return t.tipo === 'examen' ? `Examen de ${t.n}: ${x}` : x; };
  const fecha = (h) => { const d = new Date(h + 'T12:00'); return `${d.getDate()} de ${MES[d.getMonth()]}`; };
  const para = (h) => { const d = gap(key(), h); return d === 0 ? 'para hoy' : d === 1 ? 'para mañana' : d > 1 && d < 7 ? `para el ${DIAS[new Date(h + 'T12:00').getDay()]}` : d > 0 ? `para el ${fecha(h)}` : d === -1 ? 'venció ayer' : `venció el ${fecha(h)}`; };
  const diaDe = (ms) => key(new Date(ms)), tarde = (e, t) => !e[2] && diaDe(e[1]) > t.hasta;

  /* ---------- aciertos por tema: cuenta ligera de la primera respuesta a cada pregunta ---------- */
  const cuenta = (x, ok) => {
    if (ok === null || x.retry || x.una) return;
    const ui = x.ui ?? G.byId[x.w]?.ui ?? G.R.ui, u = G.CURSO[ui]?.id; if (!u) return;
    let [a, n] = (G.S.temas || {})[u] || [0, 0]; if (n >= 30) { a = Math.round(a / 2); n = Math.round(n / 2); } // lo viejo pesa menos
    G.S.temas = { ...G.S.temas, [u]: [a + (ok && !G.R.slip ? 1 : 0), n + 1] };
  };

  /* ---------- entregas: se anotan solas ---------- */
  const anota = (t, p, previa) => {
    const v = G.S.entregas?.[t.id], hoyTarde = key() > t.hasta;
    if (v && (p <= v[0] || (hoyTarde && !tarde(v, t)))) return false; // una entrega a tiempo no se cambia por una tardía
    G.S.entregas = Object.fromEntries([...Object.entries(G.S.entregas || {}), [t.id, [Math.min(100, Math.max(0, Math.round(p))), Date.now(), previa ? 1 : 0]]].slice(-100)); return true;
  };
  // previa: ya tenía aprobada la unidad cuando le llegó la tarea
  const revisa = (previa) => tareasMias().filter(t => t.tipo === 'unidad').map(t => { const P = t.uis.map(u => G.S.done[u + '-6'] || 0); return P.every(Boolean) && anota(t, P.reduce((s, n) => s + n, 0) / P.length, previa); }).some(Boolean);
  const examen = (pct) => { const t = G.R.tarea && tareasMias().find(x => x.id === G.R.tarea); if (!t) return ''; const e = anota(t, pct) ? 0 : G.S.entregas[t.id]; return `<p class="sal-lista">${ic.ok}<span>${e ? `Tu entrega en ${esc(t.g.n)} sigue en ${e[0]}%.` : `Entregado en ${esc(t.g.n)}${key() > t.hasta ? ', fuera de fecha' : ''}.`}</span></p>`; };
  const abre = (ui) => { const u = G.CURSO[ui]?.id; return !!G.S.salones?.length && tareasMias().some(t => t.tipo === 'unidad' && t.curso === G.S.curso && t.uis.includes(u)); };
  const une = (o, a, b, viejo, nuevo) => {
    if (a.temas || b.temas) o.temas = { ...viejo.temas, ...nuevo.temas };
    if (a.entregas || b.entregas) { o.entregas = { ...a.entregas }; for (const k in b.entregas) { const x = o.entregas[k], y = b.entregas[k]; if (!x || y[0] > x[0] || (y[0] === x[0] && y[1] < x[1])) o.entregas[k] = y; } }
  };

  /* ---------- alumno: manda su renglón solo si cambió ---------- */
  const renglon = (c) => {
    const p = perfil(), T = datos(c).T, us = [...new Set(T.flatMap(t => t.uis))].slice(0, 40), hay = new Set(CLAVES.flatMap(k => CURSOS[k].units.map(u => u.id)));
    return { apodo: (p.apodo || 'Alguien').slice(0, 20), foto: p.foto, color: p.color,
      avance: us.map(u => `${u}:${Math.round(100 * [0, 1, 2, 3, 4, 5, 6].filter(i => G.S.done[u + '-' + i]).length / 7)},`).join(''),
      temas: Object.entries(G.S.temas || {}).filter(([u]) => hay.has(u)).slice(0, 40).map(([u, [a, n]]) => `${u}:${a}/${n},`).join(''),
      entregas: T.filter(t => G.S.entregas?.[t.id]).map(t => `${t.id}:${G.S.entregas[t.id].join(':')},`).join('') };
  };
  const clavePub = (c) => PUB + G.yo.uid + ':' + c, enviada = (c, id) => !!G.yo && (lee(clavePub(c)) || '').includes(id + ':' + (G.S.entregas?.[id] || []).join(':'));
  const olvida = (c, t) => { G.S.salones = mios().filter(g => g.c !== c); delete DA[c]; pon(CLAVE + c); if (G.yo) pon(clavePub(c)); aviso = t || ''; save(); };
  const publica = async (g) => {
    const N = await nube(), m = renglon(g.c), j = JSON.stringify(m); if (lee(clavePub(g.c)) === j) return;
    try { await N.publica(g.c, m); pon(clavePub(g.c), j); }
    catch (e) { let sigo = true; try { sigo = await N.sigo(g.c); } catch {} if (!sigo) olvida(g.c, `Ya no estás en el salón "${g.n}".`); else throw e; }
  };
  const trae = async (g, fuerza) => { // tareas nuevas, cambios de fecha o salón cerrado
    const d = datos(g.c); if (!fuerza && Date.now() - d.t < RATO) return;
    try { const v = await (await nube()).ver(g.c); if (!v) return olvida(g.c, `El salón "${g.n}" se cerró.`); pone(g.c, v); DA[g.c].mal = ''; if (DA[g.c].n !== g.n) { G.S.salones = mios().map(x => x.c === g.c ? { ...x, n: DA[g.c].n } : x); save(); } }
    catch (e) { datos(g.c).mal = noGrupo(e); }
  };
  const alDia = async () => { await Promise.all(soyAlumno().map(g => trae(g))); if (revisa(1)) save(); };
  const repinta = () => { if (!stage.hidden) return; tareas(); pinta1(); };
  const sinc = async () => { if (!G.yo || DEV || !mios().length) return; await alDia(); for (const g of soyAlumno()) try { await publica(g); } catch {} repinta(); };
  const gana = () => { revisa(0); };

  /* ---------- alumno: tareas en Ruta ---------- */
  const pendientes = () => tareasMias().filter(t => !G.S.entregas?.[t.id] && gap(t.hasta, key()) <= 14).sort((a, b) => a.hasta < b.hasta ? -1 : a.hasta > b.hasta ? 1 : a.t - b.t);
  const filaT = (t, conSalon) => {
    const e = G.S.entregas?.[t.id], otro = t.curso !== G.S.curso ? `. Curso ${CURSOS[t.curso].n}` : '', venc = !e && t.hasta < key();
    return `<li class="sal-tarea"><div>${conSalon ? `<small>Tarea de ${esc(t.g.n)}</small>` : ''}<b>${esc(nombreT(t))}</b><small class="${venc ? 'venc' : ''}">${e ? `${enviada(t.g.c, t.id) ? 'Entregada' : DEV ? 'Hecha en modo de prueba, no se envía' : 'Hecha. Se envía cuando haya internet'}: ${e[0]}%${tarde(e, t) ? ', fuera de fecha' : ''}` : cap(para(t.hasta)) + (venc ? '. Todavía la puedes entregar' : '')}${otro}</small></div>${e ? `<i class="sal-ok">${ic.ok}</i>` : `<button class="btn chico" data-salon="empieza" data-id="${t.id}" aria-label="Hacer la tarea: ${esc(nombreT(t))}">${t.tipo === 'unidad' && t.uis.some(u => G.S.done[u + '-0']) ? 'Seguir' : 'Empezar'}</button>`}</li>`;
  };
  const tareas = () => {
    const s = $('#tareas'); if (!s) return; const P = pendientes(), hoy = tareasMias().filter(t => G.S.entregas?.[t.id] && diaDe(G.S.entregas[t.id][1]) === key()), L = [...P.slice(0, 2), ...hoy.slice(0, 2)];
    s.hidden = !L.length; if (!L.length) return void (s.innerHTML = '');
    s.innerHTML = `<div class="card sal-ruta"><h2 class="oculta">Tareas de tu salón</h2><ul>${L.map(t => filaT(t, true)).join('')}</ul>${P.length > 2 ? `<button class="liga" data-salon="ver" data-c="${P[2].g.c}">Ver ${s1(P.length - 2, 'tarea más', 'tareas más')}</button>` : ''}</div>`;
  };
  const empieza = (id) => {
    const t = tareasMias().find(x => x.id === id); if (!t) return; closeSheet();
    if (t.curso !== G.S.curso) { usar(t.curso); save(); } G.abierta = null; if (G.tab !== 'ruta') G.tab = 'ruta'; render();
    const U = t.uis.map(u => G.CURSO.findIndex(x => x.id === u));
    if (t.tipo === 'examen') { hacerExamen(U, t.n, 0); G.R.tarea = t.id; return; }
    const ui = U.find(u => !G.S.done[lid(u, 6)]) ?? U[0], n = [0, 1, 2, 3, 4, 5, 6].find(i => !G.S.done[lid(ui, i)]) ?? 6; play(ui, n);
  };

  /* ---------- tarjeta en Perfil ---------- */
  const pinta1 = () => {
    const s = $('#salon'); if (!s) return; const L = mios();
    s.innerHTML = `<div class="card"><div><h2>Salón</h2>${L.length ? '' : '<p>Quien crea el salón deja tareas con fecha y ve en qué temas falla el grupo. Los alumnos entran con un código.</p>'}</div>${L.map(g => { const p = g.mio ? 0 : pendientes().filter(t => t.g.c === g.c).length; return `<button class="sal-fila" data-salon="ver" data-c="${g.c}"><span><b>${esc(g.n)}</b><small>${g.mio ? 'Lo creaste tú' : p ? s1(p, 'tarea pendiente', 'tareas pendientes') : 'Sin tareas pendientes'}</small></span>${ic.ir}</button>`; }).join('')}
      ${L.length < MAX_SALONES ? `<div class="sal-dos"><button class="btn chico ${L.length ? 'sec' : ''}" data-salon="nuevo">${L.length ? 'Crear otro salón' : 'Soy maestra o maestro: crear salón'}</button><button class="btn sec chico" data-salon="codigo">Tengo un código</button></div>` : ''}<p role="status" id="sam" class="mut">${esc(aviso)}</p></div>`;
  };
  const pinta = () => { pinta1(); if (G.yo && soyAlumno().length) alDia().then(() => $('#salon') && $('#sheet').hidden && pinta1()); };
  const di = (t) => { const e = $('#salz') || $('#sam'); if (e) e.textContent = t; };

  const nuevo = () => {
    if (!G.yo) return di('Entra con Google para crear un salón.');
    pregunta('Crear un salón', 'Tus alumnos entran con un código. Tú ves su apodo, su avance en lo que dejes de tarea, sus aciertos por tema y sus entregas. Ellos no se ven entre sí.', 'Nombre del salón', 30, 'Crear salón', async (n) => { const c = await (await nube()).crear(n); G.S.salones = [...mios(), { c, n, mio: 1 }]; pone(c, { nombre: n, dueno: G.yo.uid, tareas: [] }); DA[c].L = []; DA[c].tl = Date.now(); save(); closeSheet(); panel(c); });
    $('#gx').placeholder = 'Comercio exterior, 3 I';
  };
  const conClave = (v = '') => {
    if (!G.yo) return di('Entra con Google para entrar a un salón.');
    pregunta('Entrar a un salón', 'Pide el código a quien lo creó. Antes de entrar te digo qué va a ver.', 'Código de 8 letras y números', 12, 'Buscar salón', async (t) => {
      const k = limpia(t); if (k.length !== 8) return 'El código tiene 8 letras y números.'; const ya = mios().find(g => g.c === k); if (ya) { closeSheet(); return void ver(k); }
      if (mios().length >= MAX_SALONES) return `Puedes estar en ${MAX_SALONES} salones. Sal de uno para entrar a otro.`;
      const s = await (await nube()).ver(k); if (!s) return 'No encontramos ese salón. Revisa el código con quien te lo dio.';
      if (s.dueno === G.yo.uid) { G.S.salones = [...mios(), { c: k, n: String(s.nombre).slice(0, 30), mio: 1 }]; pone(k, s); save(); closeSheet(); return void panel(k); }
      if (s.cerrado) return 'Este salón ya no recibe alumnos. Pide a quien lo creó que lo abra.'; acepta(k, s);
    }, v);
  };
  const VE = (si) => si ? ['Tu apodo y tu dibujo', 'Tu avance en las unidades que deje de tarea', 'Cuántas respuestas aciertas en cada tema de Nico', 'Tus entregas: calificación y fecha', 'Qué día se actualizaron tus datos'] : ['Tu correo', 'Tus mensajes', 'Tus amigos y tus grupos'];
  const veNo = () => `<div class="sal-ve"><section><h3>Sí ve</h3><ul>${VE(1).map(t => `<li>${ic.ok}<span>${t}</span></li>`).join('')}</ul></section><section class="no"><h3>No ve</h3><ul>${VE(0).map(t => `<li>${ic.x}<span>${t}</span></li>`).join('')}</ul></section></div>`;
  const acepta = (c, s) => {
    const p = perfil(), n = String(s.nombre).slice(0, 30);
    sheet(`<div><h2>Entrar a "${esc(n)}"</h2><p>Esto es lo que va a ver quien creó el salón. Entra solo si conoces a esa persona.</p></div>${veNo()}<div class="sal-yo">${avatar({ ...p, img: '' })}<span>Apareces como <b>${esc(p.apodo || 'Alguien')}</b><small class="mut">Lo cambias en Perfil, al tocar tu foto.</small></span></div><p>Los demás alumnos no ven nada de esto. Puedes salirte cuando quieras y se borra lo que veía.</p><p role="status" id="gz" class="mut"></p><button class="btn" id="gb">Acepto y entro</button><button class="btn sec" id="gc">Cancelar</button>`);
    $('#gc').onclick = closeSheet; $('#gb').onclick = async () => {
      $('#gb').disabled = true; $('#gz').textContent = 'Un momento…'; pone(c, s);
      try { G.S.salones = [...mios().filter(g => g.c !== c), { c, n }]; revisa(1); const m = renglon(c); await (await nube()).entra(c, m); pon(clavePub(c), JSON.stringify(m)); aviso = ''; save(); closeSheet(); G.tab = 'ruta'; render(true); ver(c); }
      catch (e) { G.S.salones = mios().filter(g => g.c !== c); save(); if ($('#gz')) { $('#gz').textContent = noGrupo(e); $('#gb').disabled = false; } }
    };
  };
  const invita = () => { const c = lee(INV); if (!c || !G.yo || !G.S.intro || !stage.hidden || !$('#sheet').hidden || $('#tour')) return false; pon(INV); mios().some(g => g.c === c) ? ver(c) : conClave(c); return true; };

  /* ---------- el salón visto por un alumno ---------- */
  const ver = (c) => { const g = mios().find(x => x.c === c); if (g) g.mio ? panel(c) : hoja(g); };
  const hoja = (g) => {
    const T = datos(g.c).T.map(t => ({ ...t, g })).sort((a, b) => !!G.S.entregas?.[a.id] - !!G.S.entregas?.[b.id] || (a.hasta < b.hasta ? -1 : 1));
    sheet(`<div><h2>${esc(g.n)}</h2><p>${T.length ? 'Las tareas se entregan solas cuando las terminas.' : 'Todavía no hay tareas. Cuando haya, salen aquí y en Ruta.'}</p></div>${datos(g.c).mal ? `<p role="status">${esc(datos(g.c).mal)}</p>` : ''}${T.length ? `<div class="card sal-ruta"><ul>${T.map(t => filaT(t)).join('')}</ul></div>` : ''}<details><summary>Qué ve quien creó el salón</summary>${veNo()}</details><button class="btn" id="ok">Listo</button><button class="liga" id="sx">Salir del salón</button>`);
    $('#ok').onclick = closeSheet; $('#sx').onclick = () => seguro('¿Salir del salón?', `Se borra lo que veía quien creó "${esc(g.n)}". Tu avance en Nico no cambia.`, 'Salir', async () => { await (await nube()).saca(g.c); olvida(g.c); tareas(); pinta1(); if (G.tab === 'ruta') render(); });
  };

  /* ---------- el salón visto por quien lo creó ---------- */
  const mapaDe = (t, re) => Object.fromEntries([...String(t || '').matchAll(re)].map(m => [m[1], m.slice(2).map(Number)]));
  const alumno = (d) => ({ ...seguroP(d), uid: d.uid, t: d.t, A: mapaDe(d.avance, /([a-z0-9]{1,6}):(\d{1,3}),/g), M: mapaDe(d.temas, /([a-z0-9]{1,6}):(\d{1,3})\/(\d{1,3}),/g), E: mapaDe(d.entregas, /([a-z0-9]{6}):(\d{1,3}):(\d{13}):([01]),/g) });
  const TODAS = () => CLAVES.flatMap(k => CURSOS[k].units.map(u => ({ id: u.id, t: u.title, k })));
  const fallas = (L) => TODAS().map(u => { const V = L.map(a => a.M[u.id]).filter(Boolean), n = V.reduce((s, v) => s + v[1], 0), ok = V.reduce((s, v) => s + Math.min(v[0], v[1]), 0); return { ...u, n, de: V.length, p: n ? Math.round(100 * ok / n) : 0 }; }).filter(x => x.n >= 3).sort((a, b) => a.p - b.p || b.n - a.n);
  const barra = (p) => `<div class="meter"><i class="${p < 60 ? 'mal' : p < 80 ? 'reg' : ''}" style="width:${p}%"></i></div>`;
  const hace = (ms) => { if (!ms) return 'Sin actividad'; const d = gap(diaDe(ms), key()); return d <= 0 ? 'Actualizado hoy' : d === 1 ? 'Actualizado ayer' : `Actualizado hace ${d} días`; };
  const enlace = (c) => location.origin + location.pathname.replace(/index\.html$/, '') + '?salon=' + c;
  const textoInv = (c) => `Entra a mi salón "${datos(c).n}" en Nico, la app para aprender comercio exterior: ${enlace(c)} Si ya la tienes en tu pantalla de inicio, ve a Perfil, busca Salón, toca "Tengo un código" y pon ${c}`;

  const traeL = async (c, fuerza) => {
    const d = datos(c); if (!fuerza && d.L && Date.now() - d.tl < RATO) return;
    try {
      const N = await nube(), [v, L] = await Promise.all([N.ver(c), N.lista(c)]); if (!v) { olvida(c, 'Ese salón ya no existe.'); return sale(); }
      pone(c, v); Object.assign(DA[c], { L: L.map(alumno).sort((a, b) => a.apodo.localeCompare(b.apodo, 'es')), tl: Date.now(), mal: '' });
      if (L.length >= MAX_ALUMNOS && !v.cerrado) { await N.cambia(c, { cerrado: true }); DA[c].cerrado = true; }
    } catch (e) { datos(c).mal = noGrupo(e); }
  };
  const sale = () => { if (!abierto) return; const y = abierto.y; abierto = null; G.fueraChat = null; quit(); window.scrollTo(0, y); };
  const panel = async (c) => {
    if (!G.yo) return di('Entra con Google para ver tu salón.'); if (abierto) abierto.c = c; else { const y = scrollY; tapa(); abierto = { c, y }; window.scrollTo(0, 0); G.fueraChat = () => { abierto = null; G.fueraChat = null; }; }
    const d = datos(c); stage.innerHTML = `<div class="bar chatbar"><button data-salon="sale" aria-label="Regresar">${ic.volver}</button><h1>${esc(d.n || 'Salón')}</h1></div><div class="body" id="salp"><div></div></div><div></div>`;
    pintaP(); await traeL(c); pintaP();
  };
  const entregaron = (L, t) => L.filter(a => a.E[t.id]);
  const pintaP = () => {
    const caja = $('#salp>div'); if (!caja || !abierto) return; const c = abierto.c, d = datos(c), L = d.L || [], T = [...d.T].sort((a, b) => a.hasta < b.hasta ? 1 : -1), F = fallas(L);
    if (!d.L) { caja.innerHTML = `<p role="status" class="mut">${d.mal ? esc(d.mal) : 'Buscando a tu grupo…'}</p>${d.mal ? '<button class="btn sec" data-salon="refresca">Intentar otra vez</button>' : ''}`; return; }
    const pos = L.length * T.length, hechas = T.reduce((s, t) => s + entregaron(L, t).length, 0), min = Math.floor((Date.now() - d.tl) / 6e4);
    const cod = `<section class="card sal-cod"><div><h3>Código del salón</h3><p class="sal-letras" aria-label="${[...c].join(' ')}"><span>${c.slice(0, 4)}</span><span>${c.slice(4)}</span></p></div>${d.cerrado ? `<p>${L.length >= MAX_ALUMNOS ? `El salón llegó a ${MAX_ALUMNOS} alumnos, que es el máximo.` : 'El salón no recibe alumnos nuevos.'}</p>` : `<div class="two"><a class="btn chico" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(textoInv(c))}">WhatsApp</a><button class="btn sec chico" data-salon="${navigator.share ? 'comparte' : 'copia'}">${navigator.share ? 'Compartir' : 'Copiar'}</button></div>${navigator.share ? '<button class="liga" data-salon="copia">Copiar invitación</button>' : ''}`}</section>`;
    caja.innerHTML = `${d.mal ? `<p>${esc(d.mal)}</p>` : ''}${L.length ? `<div class="nums"><div><b>${L.length}</b><span>${L.length === 1 ? 'alumno' : 'alumnos'}</span></div><div><b>${T.length}</b><span>${T.length === 1 ? 'tarea' : 'tareas'}</span></div><div><b>${pos ? Math.round(100 * hechas / pos) + '%' : '0'}</b><span>${pos ? 'de entregas' : 'entregas'}</span></div></div>` : cod}
      <p role="status" id="salz" class="mut"></p>
      ${L.length ? `<section class="card"><div><h3>En qué falla el grupo</h3><p class="mut">${F.length ? 'Aciertos de todos, a la primera. Arriba, lo más difícil.' : 'Aparece cuando un tema junta 3 respuestas.'}</p></div>${F.length ? `<ol class="sal-temas">${F.slice(0, d.todo ? 99 : 5).map(u => `<li><span><b>${esc(u.t)}</b><small>${CURSOS[u.k].n}. ${s1(u.n, 'respuesta', 'respuestas')} de ${s1(u.de, 'alumno', 'alumnos')}</small></span><strong>${u.p}%</strong>${barra(u.p)}</li>`).join('')}</ol>${F.length > 5 && !d.todo ? '<button class="liga" data-salon="todo">Ver todos los temas</button>' : ''}` : ''}</section>` : ''}
      <section class="card"><div><h3>Tareas</h3>${T.length ? '' : '<p class="mut">Deja una unidad para estudiar o un examen corto, con fecha.</p>'}</div>${T.length ? `<ul class="sal-ts">${T.map(t => { const n = entregaron(L, t).length; return `<li><button data-salon="tarea" data-id="${t.id}"><span><b>${esc(nombreT(t))}</b><small>${cap(para(t.hasta))}. ${L.length ? `${n} de ${L.length} ${n === 1 ? 'entregó' : 'entregaron'}` : 'Sin alumnos todavía'}</small></span>${ic.ir}</button>${L.length ? `<div class="meter"><i style="width:${100 * n / L.length}%"></i></div>` : ''}</li>`; }).join('')}</ul>` : ''}${T.length < MAX_TAREAS ? `<button class="btn ${L.length || T.length ? '' : 'sec'}" data-salon="deja">Dejar tarea</button>` : `<p>Ya hay ${MAX_TAREAS} tareas. Borra una para dejar otra.</p>`}</section>
      ${L.length ? `<section class="card"><h3>Alumnos</h3><ul class="sal-al">${L.map(a => { const n = T.filter(t => a.E[t.id]).length; return `<li><button data-salon="alumno" data-id="${esc(a.uid)}">${avatar(a)}<span><b>${esc(a.apodo)}</b><small>${T.length ? `${n} de ${T.length} entregas. ` : ''}${hace(a.t)}</small></span>${ic.ir}</button></li>`; }).join('')}</ul><button class="btn sec" data-salon="resultados">Copiar resultados</button><small class="mut">Se pegan en Excel con sus columnas. Los resultados los manda el teléfono de cada alumno: úsalos como guía, no como calificación oficial.</small></section>${cod}` : ''}
      <section class="card"><div class="set"><label for="salab">Recibir alumnos nuevos</label><input type="checkbox" id="salab" ${d.cerrado ? '' : 'checked'} ${L.length >= MAX_ALUMNOS ? 'disabled' : ''}></div><div class="sal-pie"><span class="mut">${min < 1 ? 'Datos de este momento' : `Datos de hace ${min} min`}</span><button class="btn sec chico" data-salon="refresca">Actualizar</button></div><button class="liga" data-salon="borra">Borrar salón</button></section>`;
    $('#salab').onchange = async (e) => { const v = !e.target.checked; try { await (await nube()).cambia(c, { cerrado: v }); datos(c).cerrado = v; pintaP(); di(v ? 'Ya nadie puede entrar con el código.' : 'El código vuelve a funcionar.'); } catch (x) { e.target.checked = v; di(noGrupo(x)); } };
  };
  const refresca = async () => { const d = datos(abierto.c); if (d.L && Date.now() - d.tl < 3e4) return di('Ya está al día.'); di('Buscando…'); await traeL(abierto.c, true); pintaP(); if (!d.mal) di('Listo.'); };

  // Leer antes de escribir: así no se pierde una tarea puesta desde otro teléfono
  const cambiaT = async (c, f) => { const N = await nube(), v = await N.ver(c); if (!v) throw { code: 'no' }; const d = pone(c, v), T = f(d.T); if (T.length > MAX_TAREAS) return `Ya hay ${MAX_TAREAS} tareas. Borra una.`; await N.cambia(c, { tareas: T }); pone(c, { ...v, tareas: T }); pintaP(); };
  const deja = (c, t) => {
    let tipo = t?.tipo || 'unidad', curso = t?.curso || G.S.curso, n = t?.n || 10; const marca = new Set(t?.uis || []);
    const f = (k, L, v) => `<div class="fichas" role="group">${L.map(([x, s]) => `<button data-${k}="${x}" aria-pressed="${x === v}">${s}</button>`).join('')}</div>`;
    sheet(`<div><h2>${t ? 'Cambiar tarea' : 'Dejar tarea'}</h2></div><div><h3>Qué van a hacer</h3>${f('sti', [['unidad', 'Estudiar unidades'], ['examen', 'Un examen']], tipo)}<p class="mut sal-nota" id="stn"></p></div><div><h3>Curso</h3>${f('stc', CLAVES.map(k => [k, CURSOS[k].n]), curso)}</div><div><h3>Temas</h3><div class="temas" id="stu"></div></div><div id="stp"><h3>Preguntas</h3>${f('stq', [[10, '10'], [20, '20'], [30, '30']], n)}</div><div class="sal-f"><label for="stf">Fecha de entrega</label><input type="date" id="stf" min="${key()}" max="${plus(365)}" value="${t ? t.hasta : plus(7)}"></div>${t ? '<p class="mut">Si cambias algo más que la fecha, las entregas de esta tarea empiezan de cero.</p>' : ''}<p role="status" id="gz" class="mut"></p><button class="btn" id="gb">${t ? 'Guardar' : 'Dejar tarea'}</button><button class="btn sec" id="gc">Cancelar</button>`);
    const ve = () => { $('#stn').textContent = tipo === 'unidad' ? 'Se entrega sola cuando pasan el examen de cada unidad con 80% o más. Si la unidad está cerrada, la tarea la abre.' : 'Preguntas al azar de los temas que marques, sin pistas. Cuenta su mejor intento a tiempo.'; $('#stp').hidden = tipo !== 'examen'; $('#gb').disabled = !marca.size; };
    const lista = () => { $('#stu').innerHTML = CURSOS[curso].units.map((u, i) => `<label><input type="checkbox" value="${u.id}" ${marca.has(u.id) ? 'checked' : ''}><span>${i + 1}. ${esc(u.title)}</span></label>`).join(''); $$('#stu input').forEach(x => x.onchange = () => { x.checked ? marca.add(x.value) : marca.delete(x.value); ve(); }); ve(); };
    const g = (k, h) => $$(`#sheet [data-${k}]`).forEach(b => b.onclick = () => { $$(`#sheet [data-${k}]`).forEach(z => z.setAttribute('aria-pressed', z === b)); h(b.dataset[k]); });
    g('sti', v => { tipo = v; ve(); }); g('stc', v => { if (v === curso) return; curso = v; marca.clear(); lista(); }); g('stq', v => { n = +v; }); lista(); $('#gc').onclick = closeSheet;
    $('#gb').onclick = async () => {
      const hasta = $('#stf').value; if (!/^\d{4}-\d\d-\d\d$/.test(hasta) || (hasta < key() && hasta !== t?.hasta)) { $('#gz').textContent = 'Elige una fecha de hoy en adelante.'; return A.sacude($('#stf')); }
      const uis = CURSOS[curso].units.map(u => u.id).filter(u => marca.has(u)), igual = t && t.tipo === tipo && t.curso === curso && t.uis.join() === uis.join() && (tipo !== 'examen' || t.n === n);
      const z = { id: igual ? t.id : [...crypto.getRandomValues(new Uint8Array(6))].map(x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join(''), tipo, curso, uis, n: tipo === 'examen' ? n : 0, hasta, t: igual ? t.t : Date.now() };
      $('#gb').disabled = true; $('#gz').textContent = 'Un momento…';
      try { const m = await cambiaT(c, T => t ? T.map(x => x.id === t.id ? z : x) : [...T, z]); if (m) { $('#gz').textContent = m; $('#gb').disabled = false; return; } closeSheet(); di(t ? 'Tarea guardada.' : 'Tarea lista. Les aparece en Ruta cuando abran Nico.'); } catch (e) { $('#gz').textContent = noGrupo(e); $('#gb').disabled = false; }
    };
  };
  const notaE = (e, t) => `${e[0]}%${e[2] ? ', ya la tenía aprobada' : tarde(e, t) ? `, tarde: ${fecha(diaDe(e[1]))}` : `, ${fecha(diaDe(e[1]))}`}`;
  const verTarea = (c, id) => {
    const d = datos(c), t = d.T.find(x => x.id === id), L = d.L || []; if (!t) return; const si = L.filter(a => a.E[id]), no = L.filter(a => !a.E[id]);
    const gente = (h, A1, f) => A1.length ? `<section><h3>${h}</h3><ul class="sal-al">${A1.map(a => `<li>${avatar(a)}<span><b>${esc(a.apodo)}</b>${f ? `<small>${f(a)}</small>` : ''}</span></li>`).join('')}</ul></section>` : '';
    sheet(`<div><p class="mut">${CURSOS[t.curso].n}. ${cap(para(t.hasta))}</p><h2>${esc(nombreT(t))}</h2></div>${t.uis.length > 1 ? `<p>${t.uis.map(u => esc(unidad(t.curso, u).title)).join(', ')}.</p>` : ''}${L.length ? gente(`Entregaron: ${si.length}`, si, a => notaE(a.E[id], t)) + gente(`Faltan: ${no.length}`, no, a => t.tipo === 'unidad' ? `Lleva ${Math.round(t.uis.reduce((s, u) => s + (a.A[u]?.[0] || 0), 0) / t.uis.length)}%` : '') : '<p>Cuando entren alumnos, aquí ves quién entregó.</p>'}<div class="two"><button class="btn sec" id="sb">Borrar</button><button class="btn" id="se">Cambiar</button></div>`);
    $('#se').onclick = () => deja(c, t); $('#sb').onclick = () => seguro('¿Borrar esta tarea?', `"${esc(nombreT(t))}" desaparece para todos, con sus entregas.`, 'Borrar tarea', async () => { await cambiaT(c, T => T.filter(x => x.id !== id)); });
  };
  const verAlumno = (c, uid) => {
    const d = datos(c), a = d.L?.find(x => x.uid === uid); if (!a) return; const M = TODAS().filter(u => a.M[u.id]?.[1] >= 3).map(u => ({ ...u, n: a.M[u.id][1], p: Math.min(100, Math.round(100 * a.M[u.id][0] / a.M[u.id][1])) })).sort((x, y) => x.p - y.p), us = [...new Map(d.T.flatMap(t => t.uis.map(u => [u, unidad(t.curso, u).title]))).entries()];
    sheet(`<div class="pf">${avatar(a, 'gde')}<div><h2>${esc(a.apodo)}</h2><p>${hace(a.t)}</p></div></div>${d.T.length ? `<section class="card"><h3>Entregas</h3><dl class="facts">${d.T.map(t => `<div><dt>${esc(nombreT(t))}</dt><dd>${a.E[t.id] ? notaE(a.E[t.id], t) : t.hasta < key() ? 'No entregó' : 'Falta'}</dd></div>`).join('')}</dl></section><section class="card"><h3>Avance en lo que dejaste</h3><ol class="sal-temas">${us.map(([u, n]) => { const p = Math.min(100, a.A[u]?.[0] || 0); return `<li><span><b>${esc(n)}</b></span><strong>${p}%</strong><div class="meter"><i style="width:${p}%"></i></div></li>`; }).join('')}</ol></section>` : ''}<section class="card"><div><h3>Aciertos por tema</h3>${M.length ? '' : '<p class="mut">Todavía no hay suficientes respuestas.</p>'}</div>${M.length ? `<ol class="sal-temas">${M.map(u => `<li><span><b>${esc(u.t)}</b><small>${s1(u.n, 'respuesta', 'respuestas')}</small></span><strong>${u.p}%</strong>${barra(u.p)}</li>`).join('')}</ol>` : ''}</section><button class="btn" id="ok">Listo</button><button class="liga" id="sb">Quitar del salón</button>`);
    $('#ok').onclick = closeSheet; $('#sb').onclick = () => seguro(`¿Quitar a ${esc(a.apodo)}?`, 'Se borra lo que veías de esta persona. Si todavía tiene el código puede volver a entrar: para evitarlo, apaga "Recibir alumnos nuevos".', 'Quitar', async () => { await (await nube()).saca(c, uid); d.L = d.L.filter(x => x.uid !== uid); pintaP(); });
  };
  const tabla = (c) => { // celdas separadas por tabulador; sin signos que Excel tome por fórmula
    const d = datos(c), L = d.L || [], cel = (t) => String(t).replace(/[\t\r\n]+/g, ' ').replace(/^[\s=+\-@]+/, ''), F = fallas(L);
    return [['Alumno', ...d.T.flatMap(t => [`${nombreT(t)} (${t.hasta})`, 'Entrega']), ...F.map(u => `Aciertos: ${u.t}`)], ...L.map(a => [a.apodo, ...d.T.flatMap(t => { const e = a.E[t.id]; return e ? [e[0] + '%', e[2] ? 'Ya la tenía' : tarde(e, t) ? 'Tarde' : 'A tiempo'] : ['', 'Falta']; }), ...F.map(u => a.M[u.id]?.[1] >= 3 ? Math.min(100, Math.round(100 * a.M[u.id][0] / a.M[u.id][1])) + '%' : '')])].map(r => r.map(cel).join('\t')).join('\n');
  };
  const copia = async (t, listo) => { try { await navigator.clipboard.writeText(t); di(listo); } catch { sheet(`<div><h2>Cópialo de aquí</h2></div><textarea id="sct" rows="6" readonly aria-label="Texto para copiar">${esc(t)}</textarea><button class="btn" id="ok">Listo</button>`); $('#sct').select(); $('#ok').onclick = closeSheet; } $('#salz')?.scrollIntoView({ block: 'nearest' }); };

  const HAZ = {
    nuevo, codigo: () => conClave(), ver: (b) => ver(b.dataset.c), empieza: (b) => empieza(b.dataset.id), sale, refresca,
    deja: () => deja(abierto.c), tarea: (b) => verTarea(abierto.c, b.dataset.id), alumno: (b) => verAlumno(abierto.c, b.dataset.id), todo: () => { datos(abierto.c).todo = 1; pintaP(); },
    copia: () => copia(textoInv(abierto.c), 'Invitación copiada. Pégala en un mensaje.'), resultados: () => copia(tabla(abierto.c), 'Resultados copiados. Pégalos en Excel o en Hojas de cálculo.'),
    comparte: async () => { try { await navigator.share({ text: textoInv(abierto.c) }); } catch (e) { if (e.name !== 'AbortError') di(`Comparte este código: ${abierto.c}`); } },
    borra: () => { const c = abierto.c; seguro('¿Borrar el salón?', `Se borra "${esc(datos(c).n)}" con sus tareas y los resultados de todos. No se puede deshacer.`, 'Borrar salón', async () => { await (await nube()).borra(c); olvida(c); sale(); }); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-salon]'), f = b && Object.hasOwn(HAZ, b.dataset.salon) && HAZ[b.dataset.salon]; if (f) f(b); });
  // enlace ?salon=CODIGO: se guarda y se ofrece cuando ya entró
  try { const u = new URL(location.href), c = u.searchParams.get('salon'); if (c) { localStorage.setItem(INV, limpia(c).slice(0, 8)); u.searchParams.delete('salon'); history.replaceState(null, '', u); } } catch {}
  return { usa, abre, cuenta, gana, examen, une, sinc, invita, tareas, pinta, ver, renglon, tabla };
})();
