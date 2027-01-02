/* Tus amigos en el planeta y la carrera de la semana. Nadie manda, acepta ni configura nada.
   Datos: salen de los perfiles que ya lee traeAmigos en app.js. Cada perfil lleva en carga.mas 'c=mx;p=3;l=2;k=<camión>': curso, parada, lección que sigue (0 si terminó) y su camión.
   'nico:vec' guarda lo último que se leyó, para abrir al instante y sin internet. Un perfil se vuelve a leer hasta los 20 minutos y a lo más 20 por vuelta.
   La carrera: cada lunes se escoge a un amigo activo y parejo (puntos de antes de la semana y días practicados). Sin amigos, o si se vuelve muy disparejo, corres contra tu semana pasada.
   S.riv = { s: lunes, t0, u: rival o '', b: sus puntos al empezar, v: lo último que llevaba, m: se volvió disparejo, d: dónde ibas el lunes, pend: semana por cerrar, c: última cerrada, r: último resultado, w: ganadas seguidas, ws: la última de esa racha, t: ganadas en total } */
window.VECINOS = (() => {
  const RATO = 12e5, TOPE = 20, LEC = 10, CACHE = 'nico:vec', VISTO = 'nico:vecv', TAN = Math.tan(Math.PI / 12);
  const TINTE = { lav: '#8C8EF5', ama: '#FFC21F', ros: '#F2677F', men: '#3FB58C', nar: '#FF8A3D', cielo: '#4C8DF0' }, CLARO = { lav: '#A9ABFF', ama: '#FFCF66', ros: '#FF93A4', men: '#83D2B6', nar: '#FFA568', cielo: '#7DB4FF' }, TONOS = Object.keys(TINTE);
  let app, $, esc, lee, pon, key, plus, demo = null, firma = '', G = null, intento = 0;
  const num = (v, max = 99999) => Math.max(0, Math.min(max, Math.round(+v) || 0)), tono = (c) => TINTE[c] ? c : 'cielo', dias = (p) => Array.isArray(p?.dias) ? p.dias.filter(d => typeof d === 'string').slice(-40) : [];
  const S = () => app.S, lunes = () => app.lunes(), mueve = (d, n) => plus(n, new Date(d + 'T12:00')), hoyN = () => (new Date().getDay() + 6) % 7;
  const json = (k) => { try { return JSON.parse(lee(k) || 'null'); } catch { return null; } };

  /* ---------- lo guardado ---------- */
  const guardado = () => G ||= json(CACHE) || {};
  const mia = () => { const u = app.yo?.uid || lee('nico:uid'); return u && guardado().u === u ? G : null; };
  const llena = (PF, uid) => { if (guardado().u !== uid) G = { u: uid, L: [], P: {} }; for (const u in G.P || {}) PF[u] ||= G.P[u]; };
  const cuales = (L, PF, todos) => { const r = S().riv?.u; return new Set(L.filter(a => a.ok && !(Date.now() - PF[a.uid]?.t < RATO)).sort((a, b) => (b.uid === r) - (a.uid === r) || (PF[a.uid]?.t || 0) - (PF[b.uid]?.t || 0)).slice(0, todos ? 60 : TOPE).map(a => a.uid)); };
  const guarda = (uid, L, PF) => { const A = L.filter(a => a.ok); G = { u: uid, L: A.map(({ id, uid, ok, quien }) => ({ id, uid, ok, quien })), P: Object.fromEntries(A.filter(a => PF[a.uid]).map(a => [a.uid, PF[a.uid]])) }; pon(CACHE, JSON.stringify(G)); llega(); };
  const olvida = () => { G = {}; pon(CACHE); pon(VISTO); firma = ''; };
  const gente = () => demo ? demo.L : app.AM.L ? app.AM.L.filter(a => a.ok).map(a => a.p ? a : { ...a, p: mia()?.P?.[a.uid]?.p }) : (mia()?.L || []).map(a => ({ ...a, p: G.P?.[a.uid]?.p }));
  const quien = (a) => ({ ...app.seguroP(a.p || a.quien), img: a.ok && window.FOTO ? FOTO.de(a.uid) : '' }), rv = () => demo ? demo.riv : S().riv;

  /* ---------- dónde va cada quien ---------- */
  const curso = () => app.R?.cursoReal || S().curso;
  const pos = (c = curso()) => { const U = app.CURSOS[c].units, falta = (u) => { for (let n = 0; n < 7; n++) if (!S().done[U[u].id + '-' + n]) return n; return -1; }; for (let k = 0; k < 2; k++) for (let u = k ? 0 : Math.min(S().skips?.[c] || 0, U.length - 1); u < U.length; u++) { const n = falta(u); if (n >= 0) return { c, p: u + 1, l: n + 1 }; } return { c, p: U.length, l: 0 }; };
  const mas = () => { const q = pos(); let k = ''; try { k = String(window.CAMION?.codigo?.() || '').slice(0, 60); } catch { /* sin camión propio */ } return `c=${q.c};p=${q.p};l=${q.l};k=${k}`; };
  // Lo que llega de otro teléfono: solo se aceptan cursos, paradas y lecciones que existen
  const donde = (p) => { const m = /^c=(\w{1,6});p=(\d{1,2});l=(\d);k=([^<>&"'`]{0,60})/.exec(String(p?.carga?.mas || '').slice(0, 120)), U = m && app.CLAVES.includes(m[1]) && app.CURSOS[m[1]].units; return U && +m[2] >= 1 && +m[2] <= U.length && +m[3] <= 7 ? { c: m[1], p: +m[2], l: +m[3], k: m[4] } : null; };
  // en el curso que se está viendo: exacto si va en ese curso; si no, la parada después de sus exámenes aprobados
  const enCurso = (p, c) => { const m = donde(p); if (m?.c === c) return { i: m.p - 1, l: m.l ? m.l - 1 : 7, k: m.k }; const N = app.CURSOS[c].units.length, X = new Set(String(p?.carga?.[c] || '').slice(0, 80).split(',').map(Number).filter(n => n > 0 && n <= N)); if (!X.size) return null; let i = 0; while (i < N - 1 && X.has(i + 1)) i++; return { i, l: X.size === N ? 7 : null, k: m?.k || '' }; };
  const texto = (q, c) => { const u = app.CURSOS[c].units[q.i]; return q.l === 7 ? `Terminó el curso de ${app.CURSOS[c].n}` : `Va en ${u.place}${q.l == null ? '' : `, lección ${q.l + 1} de 7`}`; };
  const dondeVa = (p) => { const c = S().curso, q = enCurso(p, c), m = donde(p); return q ? texto(q, c) : m ? `${texto({ i: m.p - 1, l: m.l ? m.l - 1 : 7 }, m.c)}${m.l ? `. Curso ${app.CURSOS[m.c].corto || app.CURSOS[m.c].n}` : ''}` : ''; };
  const lugares = (c) => { const r = carrera(), M = new Map(); for (const a of gente()) { const q = a.p && enCurso(a.p, c); if (q) { const k = q.i; M.has(k) || M.set(k, []); M.get(k).push({ a, q, riv: r.tipo === 'amigo' && a.uid === r.a.uid, ult: dias(a.p).at(-1) || '' }); } } for (const L of M.values()) L.sort((x, y) => y.riv - x.riv || (x.ult < y.ult ? 1 : x.ult > y.ult ? -1 : x.a.uid < y.a.uid ? -1 : 1)); return M; };

  /* ---------- la carrera ---------- */
  const suma = (s, n = 7) => { let t = 0; for (let i = 0; i < n; i++) t += S().days[mueve(s, i)] || 0; return t; };
  const base = (p, s) => num(p.xp, 1e7) - (p.semana === s ? num(p.puntos) : 0), activo = (a) => dias(a.p).some(d => d >= plus(-14));
  const azar = (t) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const elige = (s, menos) => {
    const mis = base({ xp: S().xp, semana: s, puntos: suma(s) }, s), tres = mueve(s, -21), cu = (L) => L.filter(d => d >= tres && d < s).length, yo = cu(Object.keys(S().days).filter(d => S().days[d]));
    let L = gente().filter(a => a.p && activo(a)).map(a => ({ a, d: Math.abs(Math.log((mis + 80) / (base(a.p, s) + 80))) + Math.abs(yo - cu(dias(a.p))) * .08 })).sort((x, y) => x.d - y.d || (x.a.uid < y.a.uid ? -1 : 1));
    if (!L.length) return null; L = L.filter(x => x.d <= L[0].d + .4).slice(0, 3); if (L.length > 1) L = L.filter(x => x.a.uid !== menos); return L.sort((x, y) => azar(s + x.a.uid) - azar(s + y.a.uid))[0].a;
  };
  // Cierra una semana. Devuelve false si todavía falta leer cómo quedó tu rival
  const cierra = (o, r) => {
    const yo = suma(r.s); let el = 0;
    if (!r.u || r.m) { el = suma(mueve(r.s, -7)); if (!el) { o.c = r.s; return true; } }
    else {
      const a = gente().find(x => x.uid === r.u), t = mia()?.P?.[r.u]?.t || 0, s = lunes();
      if (app.AM.L && !a) { o.c = r.s; return true; } // ya no son amigos: esa semana no cuenta
      if (t < new Date(s + 'T00:00').getTime() && !(app.AM.L && hoyN() > 2)) return false; // del jueves en adelante, si no se pudo leer, se usa lo último que se supo
      const p = a?.p || {}; el = Math.max(num(r.v), p.semana === r.s ? num(p.puntos) : p.semana === s && s === mueve(r.s, 7) && r.b != null ? num(num(p.xp, 1e7) - num(p.puntos) - r.b, 5000) : 0);
    }
    o.c = r.s; if (!yo && !el) return true; const g = Math.sign(yo - el);
    o.w = g < 0 ? 0 : g ? (o.ws === mueve(r.s, -7) ? o.w || 0 : 0) + 1 : o.w || 0; if (g >= 0 && o.w) o.ws = r.s; if (g > 0) o.t = (o.t || 0) + 1; o.r = { s: r.s, u: r.m ? '' : r.u, yo, el, g }; return true;
  };
  const arregla = () => {
    if (demo || !S().intro || !S().xp) return; const s = lunes(), antes = JSON.stringify(S().riv || null), o = { ...S().riv };
    if (o.s !== s) { // semana nueva
      if (o.s && o.s < s) o.pend = { s: o.s, u: o.u, b: o.b, v: o.v, m: o.m }; const a = elige(s, o.pend?.u);
      Object.assign(o, { s, t0: Date.now(), u: a?.uid || '', b: a ? base(a.p, s) : null, v: 0, m: 0, d: pos() });
    } else if (!o.m && (!o.u || (app.AM.L && !gente().some(a => a.uid === o.u)))) { const a = elige(s, ''); if (a) Object.assign(o, { u: a.uid, b: base(a.p, s), v: 0 }); else if (o.u) Object.assign(o, { u: '', b: null, v: 0 }); } // tu primer amigo, o ya no está el que era
    if (o.pend && ((o.c || '') >= o.pend.s || cierra(o, o.pend))) delete o.pend;
    const p = o.u && gente().find(a => a.uid === o.u)?.p; if (p?.semana === s) o.v = Math.max(num(o.v), num(p.puntos));
    if (o.u && !o.m && hoyN() > 2) { const yo = suma(s); if (o.v - yo > 120 && o.v > yo * 2.5) o.m = 1; } // de jueves en adelante, si ya no hay carrera, se cambia por tu semana pasada
    if (JSON.stringify(o) !== antes) { S().riv = o; app.save(); }
  };
  const une = (a, b) => { if (!a || !b) return a || b; const igual = a.s === b.s, [x, y] = igual ? (!a.u === !b.u ? (a.t0 || 0) <= (b.t0 || 0) : a.u) ? [a, b] : [b, a] : a.s > b.s ? [a, b] : [b, a], o = { ...y, ...x }; if (igual) { o.m = a.m || b.m ? 1 : 0; if (x.u === y.u) o.v = Math.max(num(a.v), num(b.v)); } const R = [a, b].filter(z => z.r).sort((p, q) => p.r.s < q.r.s ? 1 : p.r.s > q.r.s ? -1 : (q.w || 0) - (p.w || 0))[0]; if (R) { o.r = R.r; o.w = R.w || 0; o.ws = R.ws; } o.t = Math.max(a.t || 0, b.t || 0); o.c = (a.c || '') > (b.c || '') ? a.c : b.c; if (o.pend && (o.c || '') >= o.pend.s) delete o.pend; return o; };
  // tipo: 'amigo', 'tu' (contra tu semana pasada) o 'primera' (todavía no hay con qué comparar)
  const carrera = () => {
    const r = rv(), s = lunes(), yo = suma(s), a = r?.s === s && r.u && !r.m && gente().find(x => x.uid === r.u); if (a) return { tipo: 'amigo', a, q: quien(a), yo, el: Math.max(num(r.v), a.p?.semana === s ? num(a.p.puntos) : 0), r };
    const tot = suma(mueve(s, -7)); return { tipo: tot ? 'tu' : 'primera', yo, el: suma(mueve(s, -7), hoyN() + 1), tot, r, fue: r?.s === s && r.m && gente().find(x => x.uid === r.u) };
  };
  const puntos = (n) => `${n} ${n === 1 ? 'punto' : 'puntos'}`, leccs = (n) => n === 1 ? 'Una lección' : `${n} lecciones`;
  const dice = (c) => {
    const d = c.yo - c.el, n = Math.floor(-d / LEC) + 1, ult = hoyN() === 6 ? 'Hoy es el último día.' : 'Termina el domingo.', R = c.tipo === 'amigo' ? c.q.apodo : 'tu semana pasada';
    if (c.tipo === 'primera') return ['Tu primera carrera', `Llevas ${puntos(c.yo)}. Lo que juntes hasta el domingo es la marca que vas a correr la próxima semana.`];
    if (!c.yo && !c.el) return c.tipo === 'amigo' ? [`Esta semana corres contra ${R}`, 'Nadie ha sumado todavía. Con una lección te pones al frente.'] : ['Esta semana corres contra ti', `La semana pasada juntaste ${puntos(c.tot)}. Con una lección arrancas al frente.`];
    if (d > 0) return [c.tipo === 'amigo' ? `Le llevas ${puntos(d)} a ${R}` : `Vas ${puntos(d)} arriba de ${R}`, `${d >= LEC ? `${Math.floor(d / LEC) === 1 ? 'Es una lección' : `Son ${Math.floor(d / LEC)} lecciones`} de ventaja.` : 'Van muy cerca: otra lección te da aire.'} ${ult}`];
    if (!d) return [c.tipo === 'amigo' ? `${R} y tú van empatados` : 'Vas igual que la semana pasada', `Una lección y te pones al frente. ${ult}`];
    return [`${c.tipo === 'amigo' ? R : 'Tu semana pasada'} va ${puntos(-d)} arriba`, `${n <= 8 ? `${n === 1 ? 'Una lección' : `Con ${leccs(n)}`} ${n === 1 ? 'y te pones' : 'te pones'} al frente.` : hoyN() < 3 ? 'La semana apenas empieza y cada lección suma.' : 'Cada lección suma, aquí y en tu ruta.'} ${ult}`];
  };

  /* ---------- la tarjeta de Ruta ---------- */
  const X = (n, max) => 13 + 60 * Math.min(1, n / max), pone = (x, mia2) => `left:${x.toFixed(1)}%;--f:${TONOS.indexOf(mia2)}`;
  const pista = (yo, el, q, tu, mov) => {
    const max = Math.max(60, yo * 1.12, el * 1.12), p = app.perfil(), t = tono(p.color), choca = (x) => x === t || /^(lav-cielo|cielo-lav)$/.test(x + '-' + t), t2 = tu ? t : choca(tono(q.color)) ? TONOS.find(x => !choca(x)) : tono(q.color), a = mov?.[0] ?? yo, b = mov?.[1] ?? el;
    return `<div class="vc-p" role="img" aria-label="Carrera: tú llevas ${puntos(yo)} y ${tu ? 'tu semana pasada' : esc(q.apodo)}, ${el}"><i class="vc-c vc-at ${tu ? 'vc-f' : ''}" style="${pone(X(b, max), t2)}" data-x="${X(el, max).toFixed(1)}"></i><span class="vc-n vc-at" style="left:${X(b, max).toFixed(1)}%" data-x="${X(el, max).toFixed(1)}">${app.avatar(tu ? p : q)}<b>${el}</b></span>
      <i class="vc-c vc-ad" style="${pone(X(a, max), t)}" data-x="${X(yo, max).toFixed(1)}"></i><span class="vc-n vc-ad" style="left:${X(a, max).toFixed(1)}%" data-x="${X(yo, max).toFixed(1)}">${app.avatar(p)}<b>${yo}</b></span></div>`;
  };
  const fila = (a) => { const q = quien(a), t = a.p ? dondeVa(a.p) : ''; return `<button class="vc-a" data-vec="${esc(a.uid)}">${app.avatar(q)}<span><b>${esc(q.apodo)}</b><small>${esc(t || (a.p ? 'Todavía no sé en qué parada va' : 'Todavía no publica su perfil'))}</small></span>${app.ic.ir}</button>`; };
  const pasada = (r) => { const q = r.u && gente().find(a => a.uid === r.u), n = q ? esc(quien(q).apodo) : ''; return r.g > 0 ? `La semana pasada ganaste, ${r.yo} a ${r.el}.` : r.g ? (r.u ? `La semana pasada fue de ${n || 'tu rival'}, ${r.el} a ${r.yo}.` : `La semana pasada hiciste ${r.yo}; la anterior, ${r.el}.`) : `La semana pasada empataron a ${r.yo}.`; };
  const cuerpo = () => {
    const c = carrera(), [h, p] = dice(c), L = gente(), v = json(VISTO), r = rv()?.r, ayer = r && r.s === mueve(lunes(), -7), w = rv()?.w || 0, O = [...L].sort((x, y) => (y.uid === c.a?.uid) - (x.uid === c.a?.uid) || (dias(y.p).at(-1) || '').localeCompare(dias(x.p).at(-1) || ''));
    return `<div class="vc-h"><h2>${esc(h)}</h2><p>${esc(p)}</p></div>${c.tipo === 'primera' ? '' : pista(c.yo, c.el, c.q, c.tipo === 'tu', v?.s === lunes() && v.u === (c.a?.uid || '') ? [v.yo, v.el] : null)}
      ${c.tipo === 'tu' ? `<p class="vc-m">${c.fue ? `${esc(quien(c.fue).apodo)} trae una semana muy fuerte, así que ahora corres contra ti. ` : ''}El camión transparente eres tú la semana pasada, a estas alturas.</p>` : ''}${ayer || w > 1 ? `<p class="vc-m">${ayer ? pasada(r) : ''}${w > 1 ? ` Llevas ${w} semanas ganadas seguidas.` : ''}</p>` : ''}${c.tipo === 'amigo' && !navigator.onLine ? '<p class="vc-m">Sin internet: es lo último que supe.</p>' : ''}
      ${L.length ? `<div class="vc-g"><h3>Tus amigos en el planeta</h3>${O.slice(0, 3).map(fila).join('')}${L.length > 3 ? `<button class="liga" data-vec="*">Ver a los ${L.length}</button>` : ''}</div>` : `<button class="vc-i" data-vec="*">${c.tipo === 'primera' ? 'Con un amigo agregado' : 'Si agregas a un amigo'}, cada lunes te pongo un rival parejo.${app.ic.ir}</button>`}`;
  };
  const hay = () => S().intro && S().xp > 0, carta = () => hay() ? `<section class="vc" id="vc">${cuerpo()}</section>` : '';
  let ojo = null;
  const corre = () => { ojo?.disconnect(); const e = $('#vc .vc-p'); if (!e) return; const va = () => e.querySelectorAll('[data-x]').forEach(x => { x.style.left = x.dataset.x + '%'; }); if (!window.IntersectionObserver) return va(); ojo = new IntersectionObserver(z => { if (z.some(i => i.isIntersecting)) { ojo.disconnect(); va(); } }, { threshold: .4 }); ojo.observe(e); };
  const repinta = () => { const e = $('#vc'); if (e) { const h = cuerpo(); if (e._h !== h) { e.innerHTML = h; e._h = h; } corre(); } };

  /* ---------- en el planeta ---------- */
  const IM = {}; // dibujos de perfil ya cargados
  const imagen = (f, listo) => { const s = Object.hasOwn(app.D.perfiles, f) && app.D.perfiles[f]; if (!s) return null; const g = IM[f] ||= (() => { const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" ').replace(/<ellipse cx="48" cy="88"[^>]*\/>/, '')); return im; })(); if (!g.complete) g.addEventListener('load', listo, { once: true }); return g; };
  // Letrero de 160: retrato redondo, punta abajo y contador. Mide lo mismo en pantalla de cerca y de lejos
  const letrero = (k, q, { mas: m = 0, riv, yo, punta = 1, px = 58 }) => {
    const { T } = k, c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const pinta = () => { const im = imagen(q.foto, () => { pinta(); t.needsUpdate = true; k.anda(); }), C = (r, f) => { x.fillStyle = f; x.beginPath(); x.arc(72, 64, r, 0, 7); x.fill(); }; x.clearRect(0, 0, 160, 160); const f = riv ? '#FFC21F' : '#FFFFFF'; if (punta) { x.fillStyle = f; x.beginPath(); x.moveTo(46, 108); x.lineTo(72, 156); x.lineTo(98, 108); x.fill(); } C(58, f); C(riv ? 48 : 50, CLARO[tono(q.color)]);
      if (im?.complete && im.naturalWidth) x.drawImage(im, 36, 27, 72, 72); else { x.fillStyle = '#1E2026'; x.font = '800 58px Urbanist, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText([...(q.apodo || '?')][0].toUpperCase(), 72, 68); }
      if (m > 0) { const s = '+' + Math.min(m, 99); x.font = '800 38px Urbanist, sans-serif'; const w = Math.max(48, x.measureText(s).width + 20); x.fillStyle = '#1E2026'; x.beginPath(); x.roundRect ? x.roundRect(160 - w, 0, w, 48, 24) : x.rect(160 - w, 0, w, 48); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 160 - w / 2, 26); } };
    pinta(); const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, sizeAttenuation: false, depthWrite: false, opacity: yo ? .72 : 1 })), e = px * Math.max(.82, Math.min(1, innerWidth / 390)) * 2 * TAN / alto(); s.scale.set(e, e, 1); s.center.set(.45, punta ? .025 : .6); s.renderOrder = 1; return s;
  };
  let alto0 = 0; const alto = () => alto0 = $('.hero .mq-c')?.clientHeight || innerHeight;
  const camion = (k, q, cod, mar) => { if (mar) return k.barquito(); if (cod && window.CAMION?.modeloDe) try { return CAMION.modeloDe(cod, k); } catch (e) { console.error(e); } const c = TINTE[tono(q.color)]; k.camionM(c); k.conte(-.24, .3, 0, c, 0, .92); };
  const nombres = (L) => { const n = L.map(x => quien(x.a).apodo); return n.length < 3 ? n.join(' y ') : `${n[0]}, ${n[1]} y ${n.length - 2} más`; };
  const avisa = (av, b, t, al) => PLANETA.letrero(`<span class="vc-l">${av}<span><b>${esc(b)}</b><small>${esc(t)}</small></span></span>`, al);
  const tocaron = (L, c) => () => { if (L.length > 1) return avisa(app.avatar(quien(L[0].a)), nombres(L), 'Toca aquí para verlos', () => hoja(L.map(x => x.a), app.CURSOS[c].units[L[0].q.i].place)); const { a, q, riv } = L[0], p = quien(a); avisa(app.avatar(p), p.apodo, (riv ? 'Tu rival. ' : '') + texto(q, c), () => app.verPerfil(a)); };
  const clave = () => { const c = S().curso, f = carrera(); return JSON.stringify([c, alto(), f.tipo, f.a?.uid, f.r?.d, app.perfil().foto, app.perfil().color, gente().map(a => [a.uid, a.p && enCurso(a.p, c), quien(a), dias(a.p).at(-1)])]); };
  const cerca = (k) => {
    if (k.o.corto) return null; firma = clave(); const { T } = k, c = k.o.curso, g = new T.Group(), toques = [], P = [], esMar = (i) => !PLANETA.LUGARES[k.o.paradas[i].lugar]?.[0]; let n = 0;
    // libre: ese punto no cae sobre otra ciudad ni sobre el camino de la tuya
    const libre = (i, a, r) => { const v = k.alrededor(k.n[i], a, k.k * r / k.RP); return k.n.every((w, j) => j === i || Math.acos(Math.min(1, v.dot(w))) * k.RP / k.k > (j === k.act ? 5.5 : 4.1)); };
    const orilla = (a) => libre(k.act, a, 5.2) ? 5.2 : 4.05, frente = (i, m) => (m > 1 ? [0, .35, -.35, .7, -.7] : [0, .6, -.6, 1.2, -1.2, 1.8, -1.8, 2.4, -2.4, Math.PI]).find(z => Array.from({ length: m }, (_, j) => z + (j - (m - 1) / 2) * .52).every(a => libre(i, a, 4.05)));
    const sitio = (i, a, r) => ({ v: k.alrededor(k.n[i], a, k.k * r / k.RP), a }), pone2 = (L, i, a, r, o = {}) => { const mar = esMar(i), via = false, d = sitio(i, a, r), q = o.q || quien(L[0].a), s = letrero(k, q, { mas: L.length - 1, riv: L[0]?.riv, ...o }), al = o.al || tocaron(L, c); s.position.copy(d.v).multiplyScalar(k.RP + k.k * 1.25); g.add(s);
      const f = () => k.sobre(k.marco(d.v, mar ? .02 : .03, a), () => { if (!mar && !via) k.C(.84, .9, .14, k.noche ? '#C9CDDD' : '#FFFDF6', 0, 0, 0, { n: 28 }); k.en(0, mar ? 0 : via ? .02 : .12, 0, 0, () => camion(k, q, L[0]?.q.k, mar), via ? .68 : .84); }, k.k); if (o.yo) P.yo = f; else if (n++ < 12) P.push(f);
      for (const [h, z] of [[2.15, 30], [.6, 24]]) toques.push({ p: d.v.clone().multiplyScalar(k.RP + k.k * h), r: z, al }); };
    const M = lugares(c), f = carrera(), d = f.tipo === 'tu' && f.r?.d?.c === c && f.r.d, mio = d && { i: d.p - 1, l: d.l ? d.l - 1 : 7 };
    const yo = mio && k.n[mio.i] && { yo: 1, q: app.perfil(), al: () => avisa(app.avatar(), 'Tu semana pasada', `El lunes ibas aquí. ${dice(f)[0]}`, abre) };
    // tu ciudad: cada quien en la orilla del camino, antes de la lección que le toca. Si dos van en la misma, comparten lugar
    const E = new Map(); for (const x of M.get(k.act) || []) { const l = x.q.l ?? 0; E.has(l) || E.set(l, []); E.get(l).push(x); } for (const [l, L] of E) { const a = k.ang(l) - Math.PI / 8; pone2(L, k.act, a, orilla(a)); }
    if (yo && mio.i === k.act && !E.has(mio.l)) { const a = k.ang(mio.l) - Math.PI / 8; pone2([], k.act, a, orilla(a), yo); }
    // las demás ciudades: hasta tres lugares al frente; con más, el último junta al resto
    for (const [i, L] of M) if (i !== k.act && k.n[i]) { let Z = L.length > 3 ? [[L[0]], [L[1]], L.slice(2)] : L.map(x => [x]), m = Z.length + (yo && mio.i === i && Z.length < 3 ? 1 : 0), z0 = frente(i, m); if (z0 === undefined) { Z = [L]; m = 1; z0 = frente(i, 1) ?? 0; } /* al frente no caben: se juntan en uno */ Z.forEach((z, j) => pone2(z, i, z0 + (j - (m - 1) / 2) * .52, 4.05)); if (m > Z.length) pone2([], i, z0 + (m - 1) / 2 * .52, 4.05, yo); }
    if (yo && mio.i !== k.act && !M.has(mio.i)) pone2([], mio.i, frente(mio.i, 1) ?? 0, 4.05, yo);
    if (P.length) g.add(k.junta(() => P.forEach(f2 => f2()))); if (P.yo) { const z = k.junta(P.yo); z.children.forEach(m => { m.material.transparent = true; m.material.opacity = .5; m.castShadow = false; }); g.add(z); }
    return { grupo: g, toques, lejos: false };
  };
  // De lejos: el retrato va en la esquina del número de la ciudad
  const lejos = (k) => { if (k.o.corto) return null; const g = new k.T.Group(); for (const [i, L] of lugares(k.o.curso)) if (k.n[i]) { const s = letrero(k, quien(L[0].a), { mas: L.length - 1, riv: L[0].riv, punta: 0, px: 42 }); s.center.set(window.EVENTO?.lugar?.() === i ? 1.25 : .03, -.57); s.position.copy(k.n[i]).multiplyScalar(k.RP + k.k * 4.3); s.renderOrder = 2; g.add(s); } return { grupo: g, cerca: false }; };
  // dentro de una ciudad (js/ciudad.js): cada amigo va en la avenida, antes de la lección que le toca. Si dos van en la misma, comparten camión
  const enCiudad = (i) => { const c = S().curso, E = new Map(); for (const x of lugares(c).get(i) || []) { const l = x.q.l ?? 0; E.has(l) || E.set(l, []); E.get(l).push(x); } firma = clave(); return [...E].slice(0, 7).map(([l, L]) => ({ l: Math.min(6, l), k: 0, mar: 0, dibuja: (k) => camion(k, quien(L[0].a), L[0].q.k, k.o && window.CIUDAD?.LISTA[k.o.lugar]?.mar), cara: (k) => letrero(k, quien(L[0].a), { mas: L.length - 1, riv: L[0].riv }), al: tocaron(L, c) })); };
  const refresca = () => { if (clave() !== firma) { window.CIUDAD?.amigos?.(); PLANETA.refresca('vecinos'); PLANETA.refresca('vecinos-lejos'); } };
  const aqui = (i) => { const L = lugares(S().curso).get(i); return L ? `<small class="vc-q">${esc(nombres(L))} ${L.length > 1 ? 'andan' : 'anda'} aquí</small>` : ''; };
  const enParada = (i) => { const L = lugares(S().curso).get(i); return L ? `<div class="vc-g"><h3>Quién anda aquí</h3>${L.slice(0, 12).map(x => fila(x.a)).join('')}</div>` : ''; };
  const enPerfil = (p) => { const t = dondeVa(p); return t ? `<p class="vc-d">${esc(t)}.</p>` : ''; };

  /* ---------- hojas ---------- */
  const hoja = (L, t) => { app.sheet(`<div><h2>${esc(t)}</h2><p>Amigos que andan por aquí.</p></div><div class="vc-g">${L.slice(0, 30).map(fila).join('')}</div><button class="btn" id="ok">Listo</button>`); $('#ok').onclick = app.closeSheet; };
  const abre = () => { const e = $('#vc'); if (e) app.bajo?.(true); if (e) e.scrollIntoView({ behavior: app.A.calm.matches ? 'auto' : 'smooth', block: 'center' }); };
  const resultado = () => {
    const r = rv()?.r; if (!r) return; const a = r.u && gente().find(x => x.uid === r.u), q = a ? quien(a) : { apodo: 'Tu rival', foto: 'trailer', color: 'nar' }, w = rv().w || 0, n = esc(q.apodo);
    app.sheet(`<div class="dice"><div><h2>${r.g > 0 ? 'Ganaste la semana' : r.g ? r.u ? `La semana fue de ${n}` : 'Tu marca sigue en pie' : 'Quedaron empatados'}</h2><p>${r.g > 0 ? (r.u ? `Le ganaste a ${n} por ${puntos(r.yo - r.el)}.` : `Hiciste ${puntos(r.yo - r.el)} más que la semana anterior.`) : r.g ? `${r.u ? `Sumó ${puntos(r.el - r.yo)} más que tú.` : `Hiciste ${puntos(r.yo)} y la anterior, ${r.el}.`} Lo que aprendiste se queda contigo.` : `Los dos sumaron ${puntos(r.yo)}.`}</p></div>${app.D.cara(r.g > 0 ? 'wow' : 'ok')}</div>${pista(r.yo, r.el, q, !r.u)}${w > 1 ? `<p><b>${w} semanas ganadas seguidas.</b></p>` : ''}<p>${esc(dice(carrera())[0])}. Todos empiezan de cero cada lunes.</p><button class="btn" id="ok">Listo</button>`);
    $('#ok').onclick = app.closeSheet; if (r.g > 0) { app.A.lluvia($('#sheet>div'), 24); ALBUM.revisa(); }
  };

  /* ---------- novedades: una a la vez, en el letrero del planeta ---------- */
  const novedad = () => {
    const c = carrera(), v = json(VISTO) || {}, s = lunes(), r = rv()?.r, d = c.yo - c.el, u = c.a?.uid || '', igual = v.s === s && v.u === u, n = c.q?.apodo, av = c.a ? app.avatar(c.q) : app.avatar(), ahora = new Date(), h = ahora.getHours(), hoy0 = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate()).getTime();
    const noche = h >= 5 && h < 12 && v.t < hoy0 + 18e6 && v.t > hoy0 - 216e5, ve = { s, u, yo: c.yo, el: c.el, t: Date.now(), r: r?.s || '' }, x = (b, t, al = abre, a = av) => ({ ve, b, t, al, av: a });
    if (r && r.s !== v.r && r.s === mueve(s, -7)) return x(r.g > 0 ? 'Ganaste la semana' : 'Ya cerró la semana', `${r.yo} a ${r.el}. Toca para ver cómo quedó`, resultado, app.avatar());
    if (c.tipo === 'primera') return { ve };
    if (igual && v.yo - v.el >= 0 && d < 0 && c.a && c.el > v.el) return x(`${n} te pasó${noche ? ' mientras dormías' : ''}`, `Va ${puntos(-d)} arriba. ${-d < LEC ? 'Una lección' : leccs(Math.floor(-d / LEC) + 1)} y vas al frente`);
    if (igual && v.yo - v.el <= 0 && d > 0 && v.el) return x(c.a ? `Pasaste a ${n}` : 'Ya pasaste a tu semana pasada', `Vas ${puntos(d)} arriba`);
    if (u && !igual) return x(`Tu rival: ${n}`, 'Van parejos esta semana');
    if (igual && c.a && v.yo - v.el > LEC && d > 0 && d <= LEC && c.el > v.el) return x(`${n} ya viene cerca`, `Te ${d === 1 ? 'queda' : 'quedan'} ${puntos(d)} de ventaja`);
    return { ve };
  };
  const anuncia = () => { // espera a que el planeta esté listo y el lugar del letrero, libre
    clearTimeout(intento); if (!hay()) return; let n = 0; const ya = () => { const g = $('.hero .mq-g'), e = PLANETA.estado; if (!g || app.R || !$('#stage').hidden || !$('#sheet').hidden || $('#tour')) return; if (!$('.hero .mq-c.lista') || e.viaje || e.paseo || e.cola || !g.hidden) { if (n++ < 30) intento = setTimeout(ya, 400); return; } const v = json(VISTO) || {}, L = app.AM.L; if (v.u && v.s === lunes() && !gente().length && (!L || L.length)) return; /* tus amigos aún no llegan: al llegar se vuelve a llamar */ const x = novedad(); if (x.b) avisa(x.av, x.b, x.t, x.al); pon(VISTO, JSON.stringify(x.ve)); }; intento = setTimeout(ya, 500);
  };
  const conecta = () => { arregla(); repinta(); refresca(); anuncia(); };
  const llega = () => { arregla(); if (app.tab === 'ruta') { repinta(); refresca(); if (!app.R) anuncia(); } };

  const usa = (a) => {
    app = a; ({ $, esc, lee, pon, key, plus } = a); PLANETA.extra({ id: 'vecinos', crea: cerca }); PLANETA.extra({ id: 'vecinos-lejos', crea: lejos });
    document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-vec]'); if (!b) return; if (b.dataset.vec === '*') return app.ir('amigos'); const x = gente().find(y => y.uid === b.dataset.vec); if (x) app.verPerfil(x); });
    let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (app.tab === 'ruta' && Math.abs(alto0 - ($('.hero .mq-c')?.clientHeight || alto0)) > 40) refresca(); }, 300); });
  };
  // Modo de prueba: seis amigos inventados alrededor de donde vas. No se guarda nada
  const ejemplo = () => {
    const c = S().curso, q = pos(), N = app.CURSOS[c].units.length, s = lunes(), yo = suma(s), A = [['Beto', 'trailer', 'nar', 0, 2, 14], ['Caro', 'avion', 'ros', 0, 5, -20], ['Dani', 'inicial', 'men', 1, 1, 8], ['Eli', 'faro', 'ama', 1, 4, 0], ['Fer', 'globo', 'lav', 1, 2, 0], ['Gabo', 'ancla', 'cielo', 1, 6, 0], ['Hugo', 'tren', 'men', 2, 3, 0]];
    demo = { L: A.map(([n, foto, color, d, l, x], i) => ({ id: 'demo' + i, uid: 'demo' + i, ok: true, quien: { apodo: n, foto, color }, p: { apodo: n, foto, color, dice: 'Amigo de ejemplo', xp: 300 + i * 40, racha: i, semana: s, puntos: Math.max(0, yo + x), dias: [plus(-1)], carga: { mas: `c=${c};p=${Math.min(N, q.p + d)};l=${l};k=` } } })), riv: { ...S().riv, s, u: 'demo0', m: 0 } };
    pon(VISTO, JSON.stringify({ s, u: 'demo0', yo, el: 0, t: Date.now() - 1e3, r: S().riv?.r?.s || '' }));
  };
  return { usa, enCiudad, llena, cuales, guarda, olvida, mas, une, carta, conecta, aqui, enParada, enPerfil, ejemplo, resultado, gano: () => (S().riv?.t || 0) > 0, get estado() { return { carrera: carrera(), riv: rv(), novedad: novedad(), gente: gente().length }; } };
})();
