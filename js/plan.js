/* Tengo examen: plan de estudio hasta la fecha del examen.
   Arriba, el planificador: funciones puras, sin pantalla ni reloj, que se prueban en node (PLAN.planear).
   Abajo, la tarjeta de Ruta, el renglón de Repaso y las hojas. app.js le presta sus funciones con PLAN.usa({...}).

   S.plan = { id, c: curso, us: [ids de unidad], e: 'fecha del examen', min, t: última edición, h: { id: cuándo leyó sus apuntes, pal: último repaso },
              m: [{ t, n, u: { id: [bien, total] } }] simulacros, hoy: { d, v, t, i: [tareas de hoy], r: 1 si se reacomodó } }
   Cuando se borra o se archiva queda { id, t, x: 1 }, para que el otro teléfono también lo quite. S.planes guarda los terminados. */
const PLAN = (() => {
  const MIN = { lec: 5, apu: 3, pal: 3 }, MOCK = { 5: 3, 10: 5, 20: 10, 30: 15 }, ORDEN = ['apu', 'lec', 'pal', 'mock'];
  const DIA = 864e5, f = (s) => new Date(s + 'T12:00'), dos = (n) => String(n).padStart(2, '0');
  const fecha = (d = new Date()) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
  const mas = (s, n) => { const d = f(s); d.setDate(d.getDate() + n); return fecha(d); };
  const dif = (a, b) => Math.round((f(b) - f(a)) / DIA);
  const cuesta = (L) => L.reduce((s, t) => s + t.m, 0);

  /* ---------- planificador ----------
     o = { hoy, e, min, usado: minutos ya hechos hoy, palabras: conceptos vistos, debiles: conceptos flojos, mockYa: ya hizo el simulacro final,
           us: [{ id, pend: [lecciones que faltan, 0 a 6], hay: lecciones hechas, leido: ms, mal: salió bajo, malT: cuándo }] }
     Devuelve { dias: [{ d, t: [tareas] }], fuera: [{ id, n: lecciones sin lugar, apu, nada }], alcanza }.
     Las lecciones 0 a 2 explican los conceptos (base), 3 a 5 son práctica y 6 es el examen de la unidad. */
  const arma = (o, { q: Q, cortes }) => {
    const D = Math.max(1, dif(o.hoy, o.e)), UL = D - 1, U = o.us.map(u => ({ ...u, base: u.pend.filter(n => n < 3), nuevo: !u.hay && !u.leido }));
    // Primero lo que nunca ha visto, luego lo que le salió mal y al final lo demás
    const orden = [...U.filter(u => u.nuevo), ...U.filter(u => !u.nuevo && u.mal), ...U.filter(u => !u.nuevo && !u.mal)];
    const vacio = [...Array(D)].map((_, i) => ({ d: mas(o.hoy, i), cap: Math.max(0, o.min - (i ? 0 : o.usado || 0)), t: [] }));
    if (!o.mockYa && vacio[UL].cap >= MOCK[Q]) vacio[UL].t.push({ k: 'mock', q: Q, m: MOCK[Q], final: 1 });
    for (const i of cortes) if (vacio[i].cap >= 5) vacio[i].t.push({ k: 'mock', q: 10, m: 5 });
    const cabe = (b, a, tope) => cuesta(b.t) + a.m <= b.cap && (!tope || cuesta(b.t.filter(x => x.k !== 'mock')) + a.m <= tope) && !(a.k === 'mock' && b.t.some(x => x.k === 'mock')) && new Set([...b.t, a].map(x => x.k)).size <= 3;
    // Acomoda todo en orden. Una unidad nunca retrocede de día. Devuelve null si algo no cabe.
    const coloca = (L, tope) => {
      const B = vacio.map(b => ({ ...b, t: [...b.t] })), ult = {};
      for (const a of L) {
        let i = a.k === 'mock' ? Math.max(0, ...a.us.map(u => ult[u] ?? 0)) : a.k === 'pal' ? (ult.pal ?? -2) + 2 : ult[a.u] ?? 0;
        while (i < D && !cabe(B[i], a, tope)) i++;
        if (i >= D) return null;
        B[i].t.push(a); ult[a.u || a.k] = i;
      }
      return B;
    };
    let sel = []; const peso = (a) => a.f * 100 + a.r, junta = (L, sin) => [...sel.filter(a => a !== sin), ...L].map((a, i) => [a, i]).sort((x, y) => peso(x[0]) - peso(y[0]) || x[1] - y[1]).map(x => x[0]);
    const mete = (L, sin) => { const n = junta(L, sin); if (!coloca(n)) return false; sel = n; return true; };
    const lec = (u, n, fase, r) => ({ k: 'lec', u: u.id, n, m: 5, f: fase, r }), apu = (u, fase, r) => ({ k: 'apu', u: u.id, m: 3, f: fase, r });
    // 1. Que ningún tema se quede sin ver: al menos sus apuntes
    orden.forEach((u, r) => { if (u.base.length && !u.leido) { const a = apu(u, 1, r); if (mete([a])) u.apu = a; } });
    // 2. Donde quepan, las lecciones que explican. Con las tres completas ya no hacen falta los apuntes
    orden.forEach((u, r) => { const L = u.base.map(n => lec(u, n, 1, r)); if (!L.length) return; if (mete(L, u.apu)) { u.apu = null; u.van = L.length; } else for (const a of L) { if (!mete([a])) break; u.van = (u.van || 0) + 1; } });
    // 3. Lo que salió mal: releer y otro simulacro solo de eso. Luego los conceptos flojos
    const mal = orden.filter(u => u.mal && (u.hay || u.leido));
    mal.forEach((u, r) => { if (!u.apu && !u.base.length && !(u.leido > (u.malT || 0))) mete([apu(u, 2, r)]); });
    if (mal.length && D > 2) mete([{ k: 'mock', q: 10, m: 5, us: mal.map(u => u.id), foco: 1, f: 2, r: 99 }]);
    for (let i = 0; o.debiles >= 4 && i < Math.min(3, Math.ceil(o.debiles / 10)); i++) if (!mete([{ k: 'pal', m: 3, f: 3, r: i }])) break;
    // 4. Práctica y al final los exámenes de unidad, primero de lo que anda flojo. Solo si la base de esa unidad sí entró
    const resto = [...orden.filter(u => u.mal), ...orden.filter(u => !u.mal)];
    for (const [fase, es] of [[4, n => n > 2 && n < 6], [5, n => n === 6]]) resto.forEach((u, r) => { if ((u.van || 0) < u.base.length || u.corta) return; for (const n of u.pend.filter(es)) { if (!mete([lec(u, n, fase, r)])) { u.corta = 1; break; } u.van = (u.van || 0) + 1; } });
    // Con tiempo de sobra se reparte parejo y se termina antes, para que un día perdido no duela
    let B = null; for (const tope of [5, 8, 10, 15, 20, 25]) { const x = tope < o.min && coloca(sel, tope); if (x && Math.max(-1, ...x.map((b, i) => b.t.some(a => a.k === 'lec') ? i : -1)) < Math.max(1, D * .75)) { B = x; break; } }
    B ||= coloca(sel);
    const vistos = (i) => { const H = B.slice(0, i + 1).flatMap(b => b.t); return U.filter(u => u.leido || !u.base.length || H.some(a => a.k === 'apu' && a.u === u.id) || u.base.every(n => H.some(a => a.k === 'lec' && a.u === u.id && a.n === n))).map(u => u.id); };
    // Un simulacro solo pregunta lo que para ese día ya se explicó
    B.forEach((b, i) => { b.t = b.t.filter(a => a.k !== 'mock' || a.us || (a.us = vistos(i)).length); });
    // Días libres: repaso corto, para no enfriarse
    let g = 0, lee = 0;
    B.forEach((b, i) => {
      if (b.t.length || b.cap < 3) return;
      const V = vistos(i), hayPal = o.palabras >= 4 || B.slice(0, i).some(x => x.t.some(a => a.k === 'lec' && a.n < 3)), cerca = [B[i - 1], B[i + 1]].some(x => x?.t.some(a => a.k === 'mock'));
      const op = { pal: hayPal && { k: 'pal', m: 3 }, mock: V.length && b.cap >= 5 && !cerca && { k: 'mock', q: 10, m: 5, us: V }, apu: { k: 'apu', m: 3 } }, t = [0, 1, 2].map(j => op[['pal', 'apu', 'mock'][(g + j) % 3]]).find(Boolean);
      if (t.k === 'apu') { const L = [...mal.map(u => u.id), ...V.filter(x => !mal.some(u => u.id === x))]; t.u = (L.length ? L : U.map(u => u.id))[lee++ % (L.length || U.length)]; }
      g++; b.t.push(t);
    });
    B.forEach(b => { b.t = b.t.map(({ f: _f, r: _r, ...a }) => a).sort((x, y) => ORDEN.indexOf(x.k) - ORDEN.indexOf(y.k)); });
    const fuera = U.map(u => ({ id: u.id, n: u.pend.length - (u.van || 0), apu: !!u.apu || (!!u.leido && u.base.length > 0), nada: u.base.length > 0 && !u.apu && !u.leido && !u.van })).filter(x => x.n > 0);
    return { dias: B.map(({ d, t }) => ({ d, t })), fuera, alcanza: !fuera.length };
  };
  const planear = (o) => {
    const D = Math.max(1, dif(o.hoy, o.e)), hueco = o.min - (D === 1 ? o.usado || 0 : 0), muchas = o.us.length > 5;
    const chico = D === 1 && hueco <= 10 && o.us.filter(u => u.pend.some(n => n < 3)).length > 1 ? 5 : 10, grande = D === 1 ? chico : o.min <= 10 ? (muchas ? 20 : 10) : o.min <= 20 ? 20 : muchas ? 30 : 20;
    const cortes = []; if (D >= 5) for (let i = Math.min(6, Math.round(D * .6)); i < D - 2; i += 7) cortes.push(i);
    // De más completo a más ajustado: si no cabe todo, se encogen los simulacros antes que las lecciones
    let mejor = null; const falta = (p) => p.fuera.reduce((s, x) => s + x.n + (x.nada ? 50 : 0), 0);
    for (const v of [{ q: grande, cortes }, { q: chico, cortes }, { q: chico, cortes: D >= 10 ? cortes.slice(0, 1) : [] }]) { const p = arma(o, v); if (!mejor || falta(p) < falta(mejor)) mejor = p; if (mejor.alcanza) break; }
    return mejor;
  };
  // Unidades flojas: junta los simulacros más recientes hasta tener 3 preguntas de la unidad. Menos de 80% es floja
  const flojas = (m = []) => { const R = {}; for (const x of [...m].sort((a, b) => b.t - a.t)) for (const [u, [ok, n]] of Object.entries(x.u)) { const r = R[u] ||= { ok: 0, n: 0, t: x.t }; if (r.n < 3) { r.ok += ok; r.n += n; } } return Object.fromEntries(Object.entries(R).filter(([, r]) => r.n > 1 && r.ok / r.n < .8).map(([u, r]) => [u, r.t])); };
  // Junta el plan de dos teléfonos: manda la edición más reciente y se suma lo que se hizo en los dos
  const une = (a, b) => {
    if (!a || !b) return a || b; const [n, v] = (a.t || 0) >= (b.t || 0) ? [a, b] : [b, a];
    if (n.x || v.x || n.id !== v.id) return n.id === v.id && v.x ? v : n;
    const h = { ...v.h }; for (const k in n.h) h[k] = Math.max(h[k] || 0, n.h[k]);
    const H = [n.hoy, v.hoy].filter(x => x && x.v === n.t).sort((x, y) => x.d < y.d ? 1 : x.d > y.d ? -1 : x.t - y.t); // de dos listas del mismo día, la primera que se hizo
    return { ...n, h, m: juntaM(n.m, v.m), hoy: H[0] || null };
  };
  const juntaM = (...L) => [...new Map(L.flatMap(m => m || []).map(x => [x.t, x])).values()].sort((a, b) => b.t - a.t).slice(0, 12);
  const uneViejos = (a, b) => [...new Map([...(b || []), ...(a || [])].map(x => [x.id, x])).values()].sort((x, y) => y.id - x.id).slice(0, 10);

  /* ---------- pantalla ---------- */
  let $a = null; // lo que presta app.js
  const plan = () => { const p = $a?.S.plan; return p && !p.x ? p : null; };
  const units = (c) => $a.CURSOS[c].units, unidad = (p, id) => units(p.c).findIndex(u => u.id === id), nombre = (p, id) => units(p.c)[unidad(p, id)]?.title || '';
  const pals = (p) => { const S = $a.S, deU = (i) => p.us.includes(i.split(':')[0]), vistas = Object.keys(S.words).filter(deU), m = new Set(S.miss.filter(deU)); return { vistas, flojas: [...m, ...vistas.filter(i => !m.has(i) && S.words[i].b < 2)], m }; };
  const hoyEs = () => $a.key(), deHoy = (ms, d) => !!ms && fecha(new Date(ms)) === d;
  const estado = (p, hoy, quita = [], extra = {}) => {
    const S = $a.S, w = pals(p), ma = flojas(p.m), R = Date.now();
    return { hoy, e: p.e, min: p.min, palabras: w.vistas.length, debiles: w.flojas.length, mockYa: (p.m || []).some(x => x.n >= 10 && dif(fecha(new Date(x.t)), p.e) <= 1),
      us: p.us.map(id => { const done = (n) => S.done[id + '-' + n] || quita.some(a => a.k === 'lec' && a.u === id && a.n === n), pend = [0, 1, 2, 3, 4, 5, 6].filter(n => !done(n)), errs = [...w.m].filter(i => i.startsWith(id + ':')).length;
        return { id, pend, hay: 7 - pend.length, leido: quita.some(a => a.k === 'apu' && a.u === id) ? R : p.h?.[id] || 0, mal: !!ma[id] || errs >= 4, malT: ma[id] || p.id }; }), ...extra };
  };
  const hecha = (p, a, d = p.hoy?.d) => a.k === 'lec' ? !!$a.S.done[a.u + '-' + a.n] : a.k === 'apu' ? deHoy(p.h?.[a.u], d) : a.k === 'pal' ? deHoy(p.h?.pal, d) : (p.m || []).some(x => deHoy(x.t, d) && x.n >= a.q && a.us.filter(u => x.u[u]).length * 2 >= Math.min(a.us.length, a.q));
  // La lista de hoy se fija una vez al día, para que las palomitas no se muevan. Lo demás se calcula cada vez
  const alDia = () => {
    const p = plan(), d = hoyEs(); if (!p || p.e < d) return p; const H = p.hoy; if (H && H.d === d && H.v === p.t) return p;
    const ya = H && H.d === d && H.c === p.c ? H.i.filter(a => hecha(p, a)) : [], r = H && H.d < d && H.i.some(a => !hecha(p, a)) ? 1 : 0;
    const sim = ya.some(a => a.k === 'mock') ? { mockYa: dif(d, p.e) <= 1 } : {}, dias = planear(estado(p, d, [], { usado: cuesta(ya), ...sim })).dias;
    p.hoy = { d, v: p.t, t: Date.now(), c: p.c, r, i: [...ya, ...dias[0].t.filter(a => !ya.some(b => b.k === a.k && b.u === a.u && b.n === a.n))] };
    $a.guarda(); return p; // solo en este teléfono: abrir la app no cuenta como avance nuevo
  };
  const futuro = (p) => { const d = hoyEs(), m = mas(d, 1); return m >= p.e ? { dias: [], fuera: planear(estado(p, d, p.hoy.i, { usado: p.min })).fuera } : planear(estado(p, m, p.hoy.i)); };

  const corta = (s) => f(s).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '').replace(',', '').replace(' de ', ' '), larga = (s) => f(s).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
  const nDias = (n) => n === 1 ? '1 día' : `${n} días`, nLec = (n) => n === 1 ? '1 lección' : `${n} lecciones`, lista = (L) => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' y ' + L.at(-1), pocas = (L, n = 3) => L.length > n + 1 ? [...L.slice(0, n), `Y ${L.length - n} más`] : L;
  const cuando = (p) => { const n = dif(hoyEs(), p.e); return n ? n === 1 ? 'Mañana es tu examen' : `Tu examen es en ${n} días` : 'Hoy es tu examen'; };
  const may = (t) => t[0].toUpperCase() + t.slice(1);
  // Junta lo del mismo tipo: de una a tres tareas por día
  const grupos = (p, L) => ORDEN.map(k => L.filter(a => a.k === k)).filter(g => g.length).map(g => {
    const k = g[0].k, us = [...new Set(g.map(a => a.u))], m = cuesta(g), n1 = (a) => $a.parada(p.c, unidad(p, a.u), a.n);
    const t = k === 'lec' ? (g.length === 1 ? `Lección: ${n1(g[0])}` : nLec(g.length)) : k === 'apu' ? (g.length === 1 ? 'Lee los apuntes' : `Lee los apuntes de ${g.length} temas`) : k === 'pal' ? ($a.esp(p.c) ? 'Repasa conceptos' : 'Repasa palabras') : g[0].final ? `Simulacro final de ${g[0].q} preguntas` : `Simulacro de ${g[0].q} preguntas`;
    const s = k === 'lec' ? us.map(u => g.length === 1 ? nombre(p, u) : `${nombre(p, u)}: ${lista(g.filter(a => a.u === u).map(n1))}`) : k === 'apu' ? us.map(u => nombre(p, u)) : k === 'pal' ? [`${$a.esp(p.c) ? 'Los' : 'Las'} que más te cuestan`] : g[0].foco ? ['Solo lo que te costó:', ...pocas(g[0].us.map(u => nombre(p, u)))] : g[0].us.length === 1 ? [nombre(p, g[0].us[0])] : [`De ${g[0].us.length} temas, sin pistas`];
    return { k, g, t, s, m };
  });
  const ICO = { lec: 'ruta', apu: 'palabras', pal: 'repaso', mock: 'sello' };

  const vaA = (c) => { if ($a.S.curso !== c) $a.cambia(c); };
  const haz = (p, a) => {
    $a.closeSheet(); vaA(p.c); const ui = unidad(p, a.u);
    if (a.k === 'lec') return $a.play(ui, a.n);
    if (a.k === 'apu') return $a.guide(ui);
    if (a.k === 'mock') return $a.hacerExamen($a.mix(a.us.map(u => unidad(p, u))), a.q, 0);
    const w = pals(p), L = [...w.flojas, ...w.vistas.filter(i => !w.flojas.includes(i)).sort((x, y) => $a.S.words[x].b - $a.S.words[y].b)].slice(0, 10);
    return L.length < 4 ? $a.guide(unidad(p, p.us[0])) : $a.start({ q: $a.review(L), fixing: true, title: 'Repaso hecho', text: 'Una tarea menos para tu examen.' });
  };
  const tareas = (p) => grupos(p, p.hoy.i).map((x, i) => { const n = x.g.filter(a => hecha(p, a)).length, ya = n === x.g.length; return { ...x, n, ya, html: `<button class="ptar ${ya ? 'ya' : ''}" data-ptar="${i}" ${ya ? 'disabled' : ''}><i class="ppal" aria-hidden="true">${ya ? $a.ic.ok : $a.ic[ICO[x.k]]}</i><span><b>${$a.esc(x.t)}</b>${x.s.map(z => `<small>${$a.esc(z)}</small>`).join('')}</span><em>${ya ? '<span class="oculta">Hecha</span>' : n ? `${n} de ${x.g.length}` : `${x.m} min`}</em></button>` }; });
  const pregunta = (p) => `<section class="card pcard"><div><h2>¿Cómo te fue en tu examen?</h2><p class="mut">${$a.esc($a.CURSOS[p.c].n)}, ${larga(p.e)}</p></div><div class="opts pfue">${[['Bien', 2], ['Más o menos', 1], ['Mal', 0]].map(([t, v]) => `<button class="btn sec chico" data-pfue="${v}">${t}</button>`).join('')}</div><button class="liga" data-pfue="n">Prefiero no decir</button></section>`;
  // Tarjeta de Ruta, debajo de la portada
  const carta = () => {
    const p = alDia(); if (!p) return ''; const S = $a.S;
    if (p.e < hoyEs()) { if (dif(p.e, hoyEs()) > 30) { archiva(p, null, true); return ''; } return pregunta(p); }
    if (S.curso !== p.c) return `<button class="ptira" id="pcam"><span><b>${cuando(p)}</b><small>${$a.esc($a.CURSOS[p.c].n)}. Toca para estudiar.</small></span>${$a.ic.ir}</button>`;
    const T = tareas(p), sig = T.find(x => !x.ya), fin = !sig, a = sig?.g.find(x => !hecha(p, x)), quedan = cuesta(p.hoy.i.filter(x => !hecha(p, x))), man = mas(hoyEs(), 1) < p.e;
    return `<section class="card pcard" aria-labelledby="pti"><div class="pcab"><div><h2 id="pti">${cuando(p)}</h2><p class="mut">${fin ? 'Listo lo de hoy.' : !T.some(x => x.n) ? `Hoy te ${T.length === 1 ? 'toca esto' : 'tocan ' + T.length + ' cosas'}: ${cuesta(p.hoy.i)} minutos.` : `Te faltan ${quedan} minutos.`}${p.hoy.r && !T.some(x => x.n) ? ' Ya acomodé lo que quedó pendiente.' : ''}</p></div></div>
      <div class="ptars">${T.map(x => x.html).join('')}</div>${fin ? (man ? '<button class="btn sec chico" id="padel">Adelantar lo de mañana</button>' : `<p>${hoyEs() === p.e ? 'Ya repasaste. Lee con calma cada pregunta. Éxito.' : 'Ya hiciste lo que tocaba. Hoy duerme bien, eso también ayuda.'}</p>`) : `<button class="btn" id="psig">${T.some(x => x.n) ? 'Seguir' : 'Empezar'}: ${$a.esc(a.k === 'lec' ? $a.parada(p.c, unidad(p, a.u), a.n) : a.k === 'apu' ? 'apuntes' : a.k === 'pal' ? 'repaso' : 'simulacro')}</button>`}<button class="liga" id="pver">Ver plan completo</button></section>`;
  };
  const conecta = () => {
    const on = (s, fn) => { const b = $a.$(s); if (b) b.onclick = fn; }, p = plan(); if (!p) return;
    on('#pcam', () => { $a.cambia(p.c); $a.render(true); }); on('#pver', ver);
    on('#psig', () => haz(p, p.hoy.i.slice().sort((x, y) => ORDEN.indexOf(x.k) - ORDEN.indexOf(y.k)).find(x => !hecha(p, x))));
    on('#padel', () => { const a = futuro(p).dias[0]?.t[0]; a ? haz(p, a) : ver(); });
    $a.$$('#view [data-ptar]').forEach(b => b.onclick = () => haz(p, grupos(p, p.hoy.i)[+b.dataset.ptar].g.find(x => !hecha(p, x))));
    $a.$$('[data-pfue]').forEach(b => b.onclick = () => { const v = b.dataset.pfue; archiva(p, v === 'n' ? null : +v); if (v === 'n') return $a.render(); const [t, x] = [['Gracias por contarme', 'Un examen no dice todo lo que sabes. Tu avance sigue aquí y los temas que te costaron vuelven en Repaso. Cuando tengas otro, lo preparamos con más tiempo.'], ['Ya pasó', 'Anota qué te preguntaron y no esperabas. Con eso sabes qué repasar para el siguiente.'], ['¡Qué bien!', 'Te lo ganaste estudiando. Un repaso corto de vez en cuando y no se te olvida.']][+v];
      $a.render(); $a.sheet(`<div class="dice"><div><h2>${t}</h2><p>${x}</p></div>${$a.cara(['ok', 'ok', 'wow'][+v])}</div><button class="btn" id="ok">Listo</button>`); $a.$('#ok').onclick = $a.closeSheet; });
  };
  const quitaPlan = (p) => { $a.S.plan = { id: p.id, t: Date.now(), x: 1 }; };
  const archiva = (p, r, callado) => { $a.S.planes = uneViejos([{ id: p.id, c: p.c, e: p.e, us: p.us, r }], $a.S.planes); quitaPlan(p); callado ? $a.guarda() : $a.save(); };
  // Renglón de Repaso
  const fila = () => { const p = plan(), v = p && p.e >= hoyEs(); return `<button class="row" id="pex"><span class="ic">${$a.ic.reloj}</span><span><b>${v ? cuando(p) : 'Tengo examen'}</b><small class="mut">${v ? `${$a.esc($a.CURSOS[p.c].n)}. Ver tu plan` : 'Dime cuándo y te digo qué estudiar cada día'}</small></span><em></em></button>`; };
  const conectaFila = () => { const b = $a.$('#pex'); if (b) b.onclick = () => { const p = plan(); p && p.e >= hoyEs() ? ver() : forma(); }; };

  // Qué queda fuera, con su razón
  const razon = (p, F, minimo) => {
    if (!F.length) return ''; const N = (L) => `<ul>${pocas(L.map(x => nombre(p, x.id)), 4).map(t => `<li>${$a.esc(t)}</li>`).join('')}</ul>`, nada = F.filter(x => x.nada), apu = F.filter(x => x.apu), resto = F.filter(x => !x.nada && !x.apu), n = resto.reduce((s, x) => s + x.n, 0);
    return `<div class="card pfuera"><h3>No alcanza para todo</h3>${nada.length ? `<div><b>Queda fuera</b>${N(nada)}<p>${nada.length === 1 ? 'Si puedes, lee sus apuntes' : 'Si puedes, lee los apuntes'} por tu cuenta.</p></div>` : ''}${apu.length ? `<div><b>Solo con apuntes</b>${N(apu)}<p>No caben todas sus lecciones, así que lees lo esencial.</p></div>` : ''}${n ? `<div><b>Con menos práctica</b>${N(resto)}<p>${n === 1 ? 'No cabe 1 lección' : `No caben ${n} lecciones`}.</p></div>` : ''}<p class="mut">Puse primero lo que nunca has visto y luego lo que más te cuesta.${minimo ? ` Con ${minimo} minutos al día sí alcanza.` : ''}</p></div>`;
  };
  const minimo = (o) => [20, 30].find(m => m > o.min && planear({ ...o, min: m }).alcanza);
  const ver = () => {
    const p = alDia(); if (!p || p.e < hoyEs()) return; const F = futuro(p), hoy = hoyEs(), linea = (d, L) => `<li><b>${d === hoy ? 'Hoy' : d === mas(hoy, 1) ? 'Mañana' : may(corta(d))}</b><div>${grupos(p, L).map(x => `<p class="${d === hoy && x.g.every(a => hecha(p, a)) ? 'ya' : ''}">${$a.esc(x.t)}${x.s.map(z => `<small>${$a.esc(z)}</small>`).join('')}</p>`).join('') || '<p>Listo por hoy</p>'}</div><em>${cuesta(L)} min</em></li>`;
    const R = [[hoy, p.hoy.i], ...F.dias.map(x => [x.d, x.t])], V = R.length > 9 ? 7 : 9, fin = hoy === p.e ? '' : `<li class="pdia"><b>${hoy === mas(p.e, -1) ? 'Mañana' : may(corta(p.e))}</b><div><p>Tu examen</p></div></li>`;
    $a.sheet(`<div><h2>${cuando(p)}</h2><p>${$a.esc($a.CURSOS[p.c].n)}, ${larga(p.e)}. ${p.us.length === 1 ? '1 tema' : p.us.length + ' temas'}, ${p.min} minutos al día.</p></div>${razon(p, F.fuera, p.min < 30 && F.fuera.length && minimo(estado(p, hoy)))}<ol class="pdias">${R.slice(0, V).map(x => linea(...x)).join('')}${R.length > V ? '' : fin}</ol>${R.length > V ? `<details class="pmas"><summary>Ver los otros ${R.length - V} días</summary><ol class="pdias">${R.slice(V).map(x => linea(...x)).join('')}${fin}</ol></details>` : ''}<p class="mut">Cada día lo vuelvo a calcular con lo que hiciste. Los minutos son aproximados.</p><div class="two"><button class="btn sec chico" id="pbo">Borrar plan</button><button class="btn chico" id="ped">Editar</button></div>`);
    $a.$('#ped').onclick = () => forma(p); $a.$('#pbo').onclick = () => { $a.sheet('<div><h2>¿Borrar tu plan?</h2><p>Solo se borra el calendario de estudio. Tus lecciones, puntos y racha se quedan.</p></div><div class="two"><button class="btn sec chico" id="pno">Cancelar</button><button class="btn chico" id="psi">Borrar</button></div>'); $a.$('#pno').onclick = ver; $a.$('#psi').onclick = () => { const q = plan(); if (q) quitaPlan(q); $a.save(); $a.closeSheet(); $a.render(); }; };
  };
  const forma = (p) => {
    const hoy = hoyEs(), $ = $a.$, $$ = $a.$$; let c = p?.c || $a.S.curso, e = p?.e || '', min = p?.min || 10; const marca = new Set(p?.us || []);
    const chips = (k, L, v) => L.map(([x, t]) => `<button data-${k}="${x}" aria-pressed="${x === v}">${t}</button>`).join('');
    $a.sheet(`<div><h2>${p ? 'Edita tu plan' : 'Tengo examen'}</h2><p>${p ? 'Lo que ya hiciste cuenta.' : 'Te armo un plan por día con lo que te falta, y se ajusta solo.'}</p></div>
      <div><h3 id="p1">¿De qué materia?</h3><div class="fichas" role="group" aria-labelledby="p1">${chips('pc', Object.keys($a.CURSOS).map(k => [k, $a.CURSOS[k].n]), c)}</div><p class="mut" id="pcs"></p></div>
      <div><h3 id="p2">¿Cuándo es?</h3><div class="fichas" role="group" aria-labelledby="p2">${chips('pf', [[hoy, 'Hoy'], [mas(hoy, 1), 'Mañana']], e)}</div><label for="pfe">O escoge la fecha</label><input type="date" id="pfe" min="${hoy}" max="${mas(hoy, 180)}" value="${e}"></div>
      <div><div class="ptem"><h3 id="p3">¿Qué temas entran?</h3><button class="liga" id="pto">Todos</button></div><div class="temas" id="pte" role="group" aria-labelledby="p3"></div></div>
      <div><h3 id="p4">¿Cuánto puedes al día?</h3><div class="fichas" role="group" aria-labelledby="p4">${chips('pm', [[10, '10 min'], [20, '20 min'], [30, '30 min']], min)}</div></div>
      <div id="pres" role="status"></div><button class="btn" id="phaz">${p ? 'Guardar cambios' : 'Hacer mi plan'}</button>`);
    const bien = () => e >= hoy && e <= mas(hoy, 180), orden = () => units(c).map(u => u.id).filter(x => marca.has(x));
    const ve = () => {
      const r = $('#pres'), b = $('#phaz'), ok = bien() && marca.size; b.disabled = !ok; $$('[data-pf]').forEach(x => x.setAttribute('aria-pressed', x.dataset.pf === e)); $('#pto').textContent = marca.size === units(c).length ? 'Ninguno' : 'Todos';
      if (!ok) { r.innerHTML = `<p class="mut">${e && !bien() ? 'Elige una fecha de hoy a los próximos 6 meses.' : !e && !marca.size ? 'Elige la fecha y al menos un tema.' : e ? 'Elige al menos un tema.' : 'Elige la fecha.'}</p>`; return; }
      const q = { id: p?.id || Date.now(), c, us: orden(), e, min, h: p?.c === c ? p.h : {}, m: p?.c === c ? p.m : [] }, o = estado(q, hoy), P = planear(o), n = dif(hoy, e);
      r.innerHTML = P.alcanza ? `<p class="pbien"><b>Sí alcanza.</b> ${n === 0 ? 'Es hoy, así que va lo más importante.' : n === 1 ? 'Estudias hoy y mañana lo presentas.' : `Son ${nDias(P.dias.length)} de estudio, con simulacro un día antes.`}</p>` : razon(q, P.fuera, min < 30 && minimo(o));
    };
    const temas = () => { $('#pcs').textContent = $a.CURSOS[c].sub + '.'; $('#pte').innerHTML = units(c).map((u, i) => `<label><input type="checkbox" data-pu="${u.id}" ${marca.has(u.id) ? 'checked' : ''}><span>${i + 1}. ${$a.esc(u.title)}</span></label>`).join(''); $$('[data-pu]').forEach(x => x.onchange = () => { x.checked ? marca.add(x.dataset.pu) : marca.delete(x.dataset.pu); ve(); }); };
    const grupo = (k, fn) => $$(`[data-${k}]`).forEach(b => b.onclick = () => { $$(`[data-${k}]`).forEach(z => z.setAttribute('aria-pressed', z === b)); fn(b.dataset[k]); ve(); });
    grupo('pc', v => { if (v !== c) { c = v; marca.clear(); temas(); } }); grupo('pm', v => { min = +v; }); grupo('pf', v => { e = $('#pfe').value = v; });
    $('#pfe').oninput = $('#pfe').onchange = () => { e = $('#pfe').value; ve(); };
    $('#pto').onclick = () => { const L = units(c), todo = marca.size === L.length; marca.clear(); if (!todo) L.forEach(u => marca.add(u.id)); temas(); ve(); };
    temas(); ve();
    $('#phaz').onclick = () => {
      const t = Date.now(), act = plan(), igual = p && act?.id === p.id && p.c === c;
      $a.S.plan = { id: p?.id || t, c, us: orden(), e, min, t, h: igual ? act.h || {} : {}, m: igual ? act.m || [] : [], hoy: igual ? act.hoy : null };
      if ($a.S.curso !== c) $a.cambia(c); alDia(); $a.save(); $a.render(); ver();
    };
  };
  return {
    planear, flojas, une, uneViejos, mas, dif, cuesta, MOCK, MIN,
    usa: (x) => { $a = x; }, carta, conecta, fila, conectaFila, ver, forma,
    // Las unidades del plan se pueden abrir sin terminar las anteriores. No se guarda nada: al acabar el plan todo vuelve a su regla
    abre: (id) => { const p = plan(); return !!p && p.e >= hoyEs() && p.us.includes(id); },
    // Al terminar cualquier sesión: repasos y exámenes cuentan, se hayan abierto desde donde sea
    fin: (R) => {
      const p = plan(); if (!p || p.e < hoyEs()) return; const id = (ui) => units($a.S.curso)[ui]?.id;
      if (R.mudo && $a.S.curso === p.c) { const u = {}; R.q.forEach((x, i) => { const k = x.ui !== undefined && id(x.ui); if (k && p.us.includes(k)) { const r = u[k] ||= [0, 0]; r[1]++; if (R.log[i]?.ok) r[0]++; } }); if (Object.keys(u).length) p.m = juntaM([{ t: Date.now(), n: R.q.length, u }], p.m); }
      else if (!R.exam && !R.sprint && !R.q.some(x => x.k === 'intro') && new Set(R.q.filter(x => x.w && p.us.includes(String(x.w.id || x.w).split(':')[0])).map(x => x.w.id || x.w)).size >= 4) (p.h ||= {}).pal = Date.now();
    },
    // Apuntes: cuentan al tocar Listo, o si llegó hasta abajo y ya lleva 10 segundos leyendo
    lee: (ui) => {
      const p = plan(), id = units($a.S.curso)[ui]?.id, ok = $a.$('#sheet #ok'); if (!p || p.c !== $a.S.curso || !p.us.includes(id) || p.e < hoyEs() || !ok) return; const t0 = Date.now();
      const marca = () => { clearInterval(t); const q = plan(); if (!q || !q.us.includes(id)) return; (q.h ||= {})[id] = Date.now(); $a.save(); if (!$a.R) $a.render(); };
      const t = setInterval(() => { if (!ok.isConnected || $a.$('#sheet').hidden) return clearInterval(t); if (Date.now() - t0 > 1e4 && ok.getBoundingClientRect().top < innerHeight) marca(); }, 1000);
      ok.onclick = () => { marca(); $a.closeSheet(); };
    },
    // Panel de prueba: "Que pase un día" también mueve el plan
    atras: () => { const p = plan(); if (!p) return; p.e = mas(p.e, -1); if (p.hoy) p.hoy.d = mas(p.hoy.d, -1); for (const k in p.h) p.h[k] -= DIA; for (const x of p.m || []) x.t -= DIA; }
  };
})();
if (typeof module !== 'undefined') module.exports = PLAN;
