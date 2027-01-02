/* Búscala en la tarifa: práctica en Casos, curso México. Te dan la ficha de un producto y llegas a su fracción con la tarifa completa, como en el trabajo.
   Los productos y sus explicaciones están en js/busca-banco.js. Los datos y el buscador son los de Consulta (TARIFA.carga, TARIFA.busca y TARIFA.T en js/tarifa.js): aquí solo se leen.
   Se guarda en S.busca: p {clave: 1 se la enseñaste, 2 la sacó con ayuda, 3 a la primera}, n resueltos, ra y r racha y mejor racha,
     ya {k, f: códigos que falló, h: pistas que pidió (0 capítulo, 1 partida, 2 lo que sigue), r: dónde iba} para seguir donde se quedó, u la última clave. No gasta diésel: es práctica. */
window.BUSCA = (() => {
  let X, $, $$, ic, esc, stage, P = [], g = null, viejo = null, reloj = 0, q = '', ver = 30, de = 0, nivelV = 0; // g: el juego abierto; q: lo que se busca; de: si llegó desde los resultados
  const usa = (o) => { X = o; ({ $, $$, ic, esc, stage } = o); };
  const NIV = ['', 'Fácil', 'Media', 'Difícil'], QUE = ['', 'Cosas de todos los días, sin trampas', 'Hay que leer la ficha con calma', 'Las notas de la ley lo deciden'], COL = ['', 'men', 'ama', 'ros'], PTS = [0, 6, 8, 10], PASO = ['capítulo', 'partida', 'subpartida', 'fracción'], LAR = [2, 4, 6, 8], FICHA = ['Qué es', 'De qué es', 'Para qué', 'Cómo viene', 'Para quién', 'También'];
  const datos = () => X.S.busca || {}, pon = (d) => { X.S.busca = { ...datos(), ...d }; };
  const une = (a = {}, b = {}, nuevo = {}) => { const p = { ...a.p }; for (const k in b.p) p[k] = Math.max(p[k] || 0, b.p[k]); return { p, n: Math.max(a.n || 0, b.n || 0), r: Math.max(a.r || 0, b.r || 0), ra: nuevo?.ra || 0, ya: nuevo?.ya || null, u: nuevo?.u || '' }; };
  const LUPA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h11M4 10h6M4 15h4M4 20h6"/><circle cx="15" cy="14" r="4.500"/><path d="m18.500 17.500 3 3"/></svg>', FLE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>', SI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>', NO = SI.replace(/d="[^"]*"/, 'd="M7 7l10 10M17 7 7 17"');
  const dib = (k) => `<svg viewBox="0 0 96 100" aria-hidden="true">${window.BUSCAS_DIB[k] || window.PRODUCTOS?.P[k]?.svg || ''}</svg>`;
  const entrada = () => { const d = datos(), n = Object.values(d.p || {}).filter(v => v > 1).length; return `<button class="caso" id="bus"><span class="ic">${LUPA}</span><span><b>Búscala en la tarifa</b><small>${d.ya ? 'Dejaste un producto a la mitad. Síguele.' : 'Te doy un producto y tú encuentras su fracción en la tarifa de verdad.'}</small></span><em>${n}</em></button>`; };

  /* ---------- la tarifa ---------- */
  const T = () => TARIFA.T, pel = (f) => f.replace(/\./g, ''), cod = (c) => c.length < 3 ? c : c.length < 5 ? c.slice(0, 2) + '.' + c.slice(2) : c.length < 7 ? c.slice(0, 4) + '.' + c.slice(4) : c.slice(0, 4) + '.' + c.slice(4, 6) + '.' + c.slice(6);
  let porP = {}; const indice = () => { porP = {}; for (const f of T().F) (porP[f[0].slice(0, 4)] ||= []).push([pel(f[0]), f]); P = window.BUSCAS.filter(p => porP[p.f.slice(0, 4)]?.some(x => x[1][0] === p.f)); };
  const sec = (cap) => window.SECC.find(s => { const [a, b] = s[2].match(/\d\d/g); return cap >= a && cap <= (b || a); }), fr = (c) => porP[c.slice(0, 4)].find(x => x[0] === c)?.[1], subs = (par) => [...new Set(porP[par].map(x => x[0].slice(0, 6)))];
  const titulo = (c) => c.length < 3 ? T().cap[c] : c.length < 5 ? T().par[c] : c.length < 7 ? (T().sub[c] || [T().par[c.slice(0, 4)]]).join('. ') : fr(c)?.[1] || '';
  const corta = (t, n = 150) => { t = String(t || ''); return t.length > n ? t.slice(0, t.lastIndexOf(' ', n)).replace(/[,;:( ]+$/, '') + '…' : t; };

  /* ---------- calificar ---------- */
  const nivelDe = (c, p = g.p) => LAR.findIndex(n => pel(p.f).slice(0, n) !== c.slice(0, n)); // primer paso que no coincide; -1: es la correcta
  const porque = (c, L) => { const k = Object.keys(g.p.x).filter(k => c.startsWith(k)).sort((a, b) => b.length - a.length)[0]; return k ? g.p.x[k] : `Dice: "${corta(titulo(c.slice(0, LAR[L])), 110)}". ${g.p.h[Math.min(L, 2)]}`; };
  const malos = () => new Set(g.f.map(c => c.slice(0, LAR[nivelDe(c)]))), seguro = () => Math.max(0, ...g.f.map(c => nivelDe(c))); // códigos que ya sabe que no son; cuántos pasos ya sabe que están bien
  const puntos = () => (datos().p?.[g.p.k] || 0) > 1 ? 2 : Math.max(2, PTS[g.p.v] - 2 * (g.f.length + g.h.length));
  const sigue = () => Math.max((g.h.at(-1) ?? -1) + 1, Math.min(seguro(), 2)); // la pista que toca: se salta los pasos que ya sabe
  const guarda = () => { if (!g || g.fin) return; pon({ ya: { k: g.p.k, f: g.f, h: g.h, r: g.ruta } }); X.save(); };

  /* ---------- buscar y recorrer. ruta: [capítulo, partida, subpartida] ---------- */
  const fila = (c, t, o = '', x = '') => { const no = malos().has(c); return `<li><button data-c="${c}" class="${no ? 'no' : ''} ${g.sel === c ? 'va' : ''}"><b>${cod(c)}</b><span>${esc(corta(t, c.length > 6 && g.ruta.length ? 900 : 150))}${o ? `<small>${esc(corta(o, 110))}</small>` : ''}</span>${no ? '<em>No es</em>' : x}</button></li>`; };
  const vago = (t) => /^(los|las|l[oa]s demás|otr[oa]s) ?demás/i.test(t) && t.length < 60;
  const resultados = () => {
    const { L, n } = TARIFA.busca(q.trim()); if (!L.length) return `<p class="bu-t">${n ? 'Ese código no está en la tarifa.' : 'No salió nada. Prueba con una sola palabra, con otro nombre o con el material.'}</p>`;
    return `<p class="bu-t mut">${L.length === 1 ? '1 fracción' : L.length.toLocaleString('es-MX') + ' fracciones'}. Toca una para ver sus vecinas.</p><ul class="bu-l">${L.slice(0, ver).map(x => { const c = pel(x.f[0]), s = T().sub[c.slice(0, 6)] || [], v = [...s].reverse().find(t => !vago(t) && t !== x.f[1]); return fila(c, x.f[1], vago(x.f[1]) && v ? v + '. ' + T().par[c.slice(0, 4)] : T().par[c.slice(0, 4)]); }).join('')}</ul>${L.length > ver ? '<button class="btn sec" id="bum">Ver más</button>' : ''}`;
  };
  const migas = () => { const n = seguro(); return `<div class="bu-m"><button id="bua" aria-label="Regresar">${ic.volver}</button>${g.ruta.map((c, i) => `<button data-i="${i}" ${i === g.ruta.length - 1 ? 'aria-current="step"' : ''} class="${i < n ? 'ok' : ''}">${i < n ? SI : ''}${cod(c)}</button>`).join('')}</div>`; };
  const cuerpo = () => {
    const r = g.ruta, u = r.at(-1);
    if (!r.length) { if (q.trim()) return resultados(); let an = ''; return `<p class="bu-t mut">O recorre los capítulos:</p><ul class="bu-l">${Object.keys(T().cap).sort().filter(c => c < '98').map(c => { const s = sec(c), x = s && s[0] !== an ? `<li class="bu-g">Sección ${s[0]}. ${esc(s[1])}</li>` : ''; an = s?.[0]; return x + fila(c, T().cap[c]); }).join('')}</ul>`; }
    const t = (n, d) => `${migas()}<div class="bu-h"><small class="mut">${n}</small><p>${esc(corta(d, 420))}</p></div>`;
    if (r.length === 1) return t(`Capítulo ${u}. Elige la partida`, T().cap[u]) + `<ul class="bu-l">${Object.keys(T().par).filter(k => k.startsWith(u) && porP[k]).sort().map(k => fila(k, T().par[k])).join('')}</ul>`;
    if (r.length === 2) { let an = ''; return t(`Partida ${cod(u)}. Elige la subpartida`, T().par[u]) + `<ul class="bu-l">${subs(u).map(c => { const s = T().sub[c] || [T().par[u]], x = s.length > 1 && s[0] !== an ? `<li class="bu-g">${esc(s[0])}</li>` : ''; an = s.length > 1 ? s[0] : ''; return x + fila(c, s.length > 1 ? s.slice(1).join('. ') : s[0]); }).join('')}</ul>`; }
    return t(`Subpartida ${cod(u)}. Elige la fracción`, titulo(u)) + `<ul class="bu-l">${porP[u.slice(0, 4)].filter(x => x[0].startsWith(u)).map(x => fila(x[0], x[1][1])).join('')}</ul>`;
  };
  const llena = (dir = 0) => { const e = $('#bur', stage); if (!e) return; e.innerHTML = cuerpo(); liga(e); if (dir) A.desliza(e, dir); };
  const sube = () => { const b = $('.body', stage), e = $('.bu-q', stage); if (!b || !e) return; const y = $('.bu-fi', stage).offsetHeight, d = e.getBoundingClientRect().top - b.getBoundingClientRect().top - y - 8; if (d < 0) b.scrollTop += d; };
  const cierraFicha = () => { const f = $('.bu-fi', stage); if (f?.open) f.open = false; };
  const baja = (c) => { // entra a un capítulo, partida o subpartida. Si solo hay una subpartida, pasa directo a sus fracciones
    g.ruta = LAR.slice(0, 3).filter(n => n <= c.length).map(n => c.slice(0, n)); if (c.length === 4 && subs(c).length === 1) g.ruta.push(subs(c)[0]); g.sel = ''; cierraFicha(); llena(1); pie(); sube(); };
  const sale = () => { g.sel = ''; if (de) { de = 0; g.ruta = []; } else { const u = g.ruta.pop(); if (u?.length === 6 && subs(u.slice(0, 4)).length === 1) g.ruta.pop(); } llena(-1); pie(); sube(); };
  const elige = (c) => { if (malos().has(c)) return; if (!g.ruta.length) { de = 1; g.ruta = [c.slice(0, 2), c.slice(0, 4), c.slice(0, 6)]; cierraFicha(); g.sel = malos().has(c.slice(0, 2)) || malos().has(c.slice(0, 4)) || malos().has(c.slice(0, 6)) ? '' : c; llena(1); sube(); } else { g.sel = g.sel === c ? '' : c; $$('#bur [data-c]', stage).forEach(b => b.classList.toggle('va', b.dataset.c === g.sel)); } pie(); };
  const liga = (e) => {
    $$('[data-c]', e).forEach(b => b.onclick = () => b.dataset.c.length === 8 ? elige(b.dataset.c) : baja(b.dataset.c)); $$('[data-i]', e).forEach(b => b.onclick = () => { const c = g.ruta[+b.dataset.i]; if (c !== g.ruta.at(-1)) { de = 0; g.ruta = g.ruta.slice(0, +b.dataset.i + 1); if (c.length === 4 && subs(c).length === 1) return; g.sel = ''; llena(-1); pie(); sube(); } });
    if ($('#bua', e)) $('#bua', e).onclick = sale; if ($('#bum', e)) $('#bum', e).onclick = () => { ver += 40; const y = $('.body', stage).scrollTop; llena(); $('.body', stage).scrollTop = y; };
  };

  /* ---------- pie ---------- */
  const foot = (h, c = '') => { const f = $('.foot', stage); f.className = 'foot bu-p ' + c; f.firstElementChild.innerHTML = h; };
  const pie = () => {
    if (g.sel) { foot(`<div class="bu-s"><b>${cod(g.sel)}</b><p>${esc(corta(titulo(g.sel), 130))}</p></div><div class="two"><button class="btn sec" id="buc">Cancelar</button><button class="btn" id="go">Es esta</button></div>`); $('#buc').onclick = () => { g.sel = ''; $$('#bur .va', stage).forEach(b => b.classList.remove('va')); pie(); }; $('#go').onclick = revisa; return; }
    foot(`<div class="two">${sigue() < 3 ? '<button class="btn sec" id="bup">Dame una pista</button>' : ''}<button class="btn sec" id="buv">Enséñame</button></div>`); if ($('#bup')) $('#bup').onclick = pista; $('#buv').onclick = () => {
      foot(`<div role="status"><h3>¿Ver la respuesta?</h3><p>Te la explico paso a paso. Esta no da puntos, pero te vuelve a salir.</p></div><div class="two"><button class="btn sec" id="buc">Seguir buscando</button><button class="btn" id="go">Enséñame</button></div>`); $('#buc').onclick = pie; $('#go').onclick = () => fin(0); };
  };
  const ayudas = () => { const e = $('#buh', stage); if (!e) return; const c = g.f.at(-1), L = c ? nivelDe(c) : 0; e.innerHTML = (g.h.length ? `<div class="bu-a"><b>${g.h.length > 1 ? 'Pistas' : 'Pista'}</b>${g.h.map(i => `<p><small>${['Capítulo', 'Partida', 'Lo que sigue'][i]}</small>${esc(g.p.h[i])}</p>`).join('')}</div>` : '') + (c ? `<div class="bu-a mal"><b>No fue ${cod(c)}</b><p>${esc(porque(c, L))}</p></div>` : ''); };
  const pista = () => { g.h.push(sigue()); ayudas(); pie(); guarda(); const f = $('.bu-fi', stage), b = $('.body', stage), e = $('#buh', stage); b.scrollTop += e.getBoundingClientRect().top - b.getBoundingClientRect().top - (f.open ? 0 : f.offsetHeight) - 8; A.go($('.bu-a p:last-child', e), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 240 }); };
  const revisa = () => {
    const c = g.sel, L = nivelDe(c); if (L < 0) return fin(1); window.SONIDO?.toca('fallo'); g.f.push(c); g.sel = ''; const bien = pel(g.p.f); q = ''; de = 0; g.ruta = [];
    g.ruta = LAR.slice(0, L).map(n => bien.slice(0, n)); if (L === 2 && subs(bien.slice(0, 4)).length === 1) g.ruta.push(subs(bien.slice(0, 4))[0]); guarda(); $('#buq', stage).value = ''; ayudas(); llena(); sube();
    foot(`<div class="bu-e" role="status"><h3>${!L ? 'Ese capítulo no es' : L === 1 ? `Vas bien en el capítulo ${bien.slice(0, 2)}. La partida no` : `Vas bien hasta la ${PASO[L - 1]} ${cod(bien.slice(0, LAR[L - 1]))}. La ${PASO[L]} no`}</h3><ol class="bu-c">${LAR.map((n, i) => `<li class="${i < L ? 'ok' : i === L ? 'no' : ''}">${i < L ? SI : i === L ? NO : ''}${cod(c.slice(0, n))}</li>`).join('')}</ol><p>${esc(porque(c, L))}</p></div><button class="btn" id="go">Seguir buscando</button>`, 'no'); A.sacude($('.bu-c .no', stage)); $('#go').onclick = pie; $('#go').focus({ preventScroll: true });
  };

  /* ---------- final: la explicación paso a paso y el NICO ---------- */
  const pasos = (p) => { const c = pel(p.f), un = subs(c.slice(0, 4)).length === 1, uf = porP[c.slice(0, 4)].filter(x => x[0].startsWith(c.slice(0, 6))).length === 1; return [[c.slice(0, 2), 'Capítulo', p.w[0]], [c.slice(0, 4), 'Partida', p.w[1]], [c.slice(0, 6), 'Subpartida', p.w[2] || (un ? 'La partida no se divide, así que la subpartida termina en 00.' : titulo(c.slice(0, 6)))], [c, 'Fracción', p.w[3] || (uf ? 'La subpartida tiene una sola fracción.' : titulo(c))]]; };
  const fin = (bien) => {
    const p = g.p, d = datos(), antes = d.p?.[p.k] || 0, pts = bien ? puntos() : 0, limpio = bien && !g.f.length && !g.h.length; g.fin = 1; g.nuevo = antes < 2; const ra = limpio ? (d.ra || 0) + 1 : bien ? d.ra || 0 : 0;
    pon({ p: { ...d.p, [p.k]: Math.max(antes, limpio ? 3 : bien ? 2 : 1) }, n: (d.n || 0) + (bien ? 1 : 0), ra, r: Math.max(d.r || 0, ra), ya: null, u: p.k }); pts ? X.earn(pts) : X.save(); if (bien) window.SONIDO?.toca('acierto');
    const c = pel(p.f), N = fr(c)[5].some(n => n[0] === p.i) ? fr(c)[5] : [], vistos = [...new Set(g.f.map(f => Object.keys(p.x).filter(k => f.startsWith(k)).sort((a, b) => b.length - a.length)[0]).filter(Boolean))], ojo = (vistos.length ? vistos : Object.keys(p.x).filter(k => /trampa|común/.test(p.x[k])).concat(Object.keys(p.x))).slice(0, vistos.length ? 4 : 2); // lo que falló, o lo que más confunde
    marco(`<div class="bu-fin" tabindex="-1"><div class="bu-hd"><div class="bu-d" style="--c:var(--${COL[p.v]})">${dib(p.d)}</div><div><small class="mut">${esc(p.n)}</small><h2>${p.f}</h2><p>${bien ? limpio ? 'A la primera.' : 'La encontraste.' : 'Así se llega.'}${pts ? ` <b>+${pts} puntos</b>` : ''}</p></div></div>
      <section><h3>Paso a paso</h3><ol class="bu-pa">${pasos(p).map(x => `<li><b>${cod(x[0])}</b><div><small>${x[1]}</small><p>${esc(x[2])}</p></div></li>`).join('')}</ol></section>
      <section class="bu-r"><small>Lo que lo decide</small><h3>${esc(p.r[0])}</h3><p>${esc(p.r[1])}</p></section>
      ${ojo.length ? `<section><h3>${vistos.length ? 'Lo que no era' : 'Para no confundirte'}</h3><ul class="bu-l bu-x">${ojo.sort((a, b) => a < b ? -1 : 1).map(k => `<li><b>${cod(k)}</b><span>${esc(p.x[k])}</span></li>`).join('')}</ul></section>` : ''}
      ${N.length === 1 ? `<p class="mut">Su NICO es ${p.i}. Esta fracción solo tiene uno.</p>` : ''}<div class="bu-li"><button class="liga" id="buf">Ver la fracción en la tarifa</button><button class="liga" data-donde="busca" data-reporta="${esc(`Búscala, ${p.k}, ${p.f}. ${p.w.join(' ')} ${p.r.join(': ')}`)}">Algo está mal aquí</button></div></div>`);
    $('#buf').onclick = () => TARIFA.ficha(c);
    if (N.length > 1) { foot(`<div class="two"><button class="btn sec" id="buo">Otro producto</button><button class="btn" id="go">Elegir el NICO</button></div>`); $('#buo').onclick = otro; $('#go').onclick = () => nico(N); } else cierre();
    $('.bu-fin', stage).focus({ preventScroll: true }); A.escalon($$('.bu-fin>*', stage), 50); if (limpio) A.lluvia(stage, 16);
  };
  const cierre = () => { foot(`<div class="two"><button class="btn sec" id="buz">Terminar</button><button class="btn" id="go">Otro producto</button></div>`); $('#buz').onclick = X.quit; $('#go').onclick = otro; };
  const nico = (N) => {
    const p = g.p; let ya = 0;
    marco(`<div class="bu-fin"><div><small class="mut">Fracción ${p.f}</small><h2>¿Cuál es su NICO?</h2><p>Son los dos dígitos que van después de la fracción. Dicen con más detalle qué es.</p></div>${ficha(1)}<ul class="bu-l" id="bun">${N.map(n => `<li><button data-n="${esc(n[0])}"><b>${esc(n[0])}</b><span>${esc(n[1])}</span></button></li>`).join('')}</ul><div id="bunx" role="status"></div></div>`); foot('<button class="btn sec" id="buo">Saltar</button>'); $('#buo').onclick = otro;
    $$('#bun [data-n]', stage).forEach(b => b.onclick = () => { if (ya) return; ya = 1; const ok = b.dataset.n === p.i; window.SONIDO?.toca(ok ? 'acierto' : 'fallo'); $$('#bun [data-n]', stage).forEach(o => { o.disabled = true; if (o.dataset.n === p.i) o.classList.add('si'); else if (o === b) o.classList.add('no'); }); if (ok && g.nuevo) X.earn(2); $('#bunx').innerHTML = `<div class="bu-a ${ok ? 'bien' : 'mal'}"><b>${ok ? 'Sí, ese es' : `Es el ${p.i}`}${ok && g.nuevo ? '. +2 puntos' : ''}</b><p>${esc(p.m)}</p><p>Completo queda ${p.f} ${p.i}.</p></div>`; if (!ok) A.sacude(b); cierre(); $('#bunx').scrollIntoView({ block: 'nearest', behavior: A.calm.matches ? 'auto' : 'smooth' }); });
  };

  /* ---------- pantallas ---------- */
  const marco = (h) => { const p = g?.p; stage.innerHTML = `<div class="bar bu-b"><button id="close" aria-label="Salir">${ic.x}</button><div><b>Búscala en la tarifa</b>${p ? `<small>${NIV[p.v]}</small>` : ''}</div>${p && datos().ra > 1 ? `<span class="bu-ra" role="img" aria-label="Seguidas a la primera: ${datos().ra}">${ic.fuego || ''}<b>${datos().ra}</b></span>` : ''}</div><div class="body bu"><div>${h}</div></div><div class="foot bu-p"><div></div></div>`; $('#close').onclick = X.quit; };
  const ficha = (cerrada) => { const p = g.p; return `<details class="bu-fi" ${cerrada ? '' : 'open'} style="--c:var(--${COL[p.v]})"><summary><span class="bu-d">${dib(p.d)}</span><span><small>Tu producto</small><b>${esc(p.n)}</b></span><i>${FLE}</i></summary><dl>${p.a.map((t, i) => t ? `<div><dt>${FICHA[i]}</dt><dd>${esc(t)}</dd></div>` : '').join('')}</dl></details>`; };
  const juega = (p, ya) => {
    X.calla?.(); g = { p, f: [], h: [], ruta: [], sel: '', fin: 0 }; q = ''; ver = 30; de = 0;
    if (ya) { g.f = (ya.f || []).filter(c => porP[c.slice(0, 4)]?.some(x => x[0] === c) && nivelDe(c) >= 0); g.h = [0, 1, 2].filter(i => ya.h?.includes(i)); g.ruta = (ya.r || []).filter(c => c.length < 3 ? T().cap[c] : porP[c.slice(0, 4)]?.some(x => x[0].startsWith(c))); }
    marco(`${ficha(g.ruta.length > 0)}<div id="buh"></div><div class="bu-q">${LUPA.replace(/<path d="M4[^>]*>/, '').replace('cx="15" cy="14" r="4.500"', 'cx="11" cy="11" r="6.500"').replace('m18.500 17.500 3 3', 'm16 16 4.500 4.500')}<input type="search" id="buq" placeholder="Busca por nombre, material o código" aria-label="Buscar en la tarifa" autocomplete="off" enterkeyhint="search"></div><div id="bur"></div>`);
    const i = $('#buq', stage); i.oninput = () => { q = i.value; ver = 30; de = 0; g.ruta = []; g.sel = ''; clearTimeout(reloj); reloj = setTimeout(() => { if (!g || g.fin || !$('#bur', stage)) return; cierraFicha(); llena(); pie(); sube(); }, 140); }; i.onkeydown = (e) => { if (e.key === 'Enter') i.blur(); };
    ayudas(); llena(); pie(); guarda(); if (!ya) A.escalon($$('.bu-fi dl>div', stage), 40);
  };
  const faltan = (v) => P.filter(p => p.v === v && (datos().p?.[p.k] || 0) < 2);
  const otro = () => { // primero lo que no ha visto, luego lo que se le enseñó, y si ya acabó el nivel, cualquiera que no sea el último
    const d = datos(), L = P.filter(p => p.v === nivelV), al = (M) => M[Math.random() * M.length | 0], x = al(L.filter(p => !d.p?.[p.k])) || al(L.filter(p => d.p[p.k] < 2 && p.k !== d.u)) || al(L.filter(p => p.k !== d.u)) || L[0]; x ? juega(x) : portada(); };
  const portada = () => {
    g = null; const d = datos(), ya = d.ya && P.find(p => p.k === d.ya.k);
    marco(`<div class="bu-port"><div class="bu-bot">${D.bot('lupa')}</div><h1>Encuentra la fracción</h1><p>Lee la ficha del producto y búscalo en la tarifa completa, con el buscador o por capítulos. Cuando la elijas, te digo hasta dónde vas bien y por qué.</p>${d.r > 1 ? `<p class="mut">Tu mejor racha a la primera: ${d.r}.</p>` : ''}
      ${ya ? `<button class="caso bu-ya" id="buy" style="--c:var(--${COL[ya.v]})"><span class="bu-d">${dib(ya.d)}</span><span><b>Sigue donde te quedaste</b><small>${esc(ya.n)}</small></span>${ic.ir || ''}</button>` : ''}
      <h2>${ya ? 'O empieza otro' : 'Elige la dificultad'}</h2>${[1, 2, 3].map(v => { const t = P.filter(p => p.v === v).length, h = t - faltan(v).length; return t ? `<button class="caso" data-v="${v}" style="--c:var(--${COL[v]})"><span class="ic">${v}</span><span><b>${NIV[v]}</b><small>${h === t ? 'Ya los resolviste todos. Puedes repetirlos.' : QUE[v]}</small></span><em>${h}/${t}</em></button>` : ''; }).join('')}</div>`);
    $('.foot', stage).hidden = true; if (ya) $('#buy').onclick = () => { nivelV = ya.v; juega(ya, d.ya); }; $$('[data-v]', stage).forEach(b => b.onclick = () => { nivelV = +b.dataset.v; otro(); });
  };
  const carga = async () => {
    marco('<div class="bu-port"><p class="mut" role="status">Abriendo la tarifa…</p></div>'); $('.foot', stage).hidden = true;
    try { await TARIFA.carga(); if (!X.R?.bus) return; indice(); portada(); } catch {
      if (!X.R?.bus) return; marco(`<div class="bu-port"><div class="bu-bot">${D.bot('triste')}</div><h1>Falta la tarifa</h1><p>${navigator.onLine ? 'No se pudo abrir la tarifa. Espera un momento e intenta otra vez.' : 'No tienes internet y la tarifa todavía no está guardada en este teléfono. Conéctate una vez para bajarla.'}</p></div>`);
      foot('<button class="btn" id="go">Intentar otra vez</button>'); $('#go').onclick = carga; }
  };
  const oculta = () => { if (document.hidden) guarda(); };
  const pop = () => { // el botón de regresar del teléfono: cierra la hoja, quita lo elegido, sube un nivel o sale
    if (!X.R?.bus) return; const s = !$('#sheet').hidden; if (s) X.closeSheet(); else if (g && !g.fin && g.sel) { g.sel = ''; llena(); pie(); } else if (g && !g.fin && g.ruta.length) sale(); else return X.quit(); history.pushState({ bu: 1 }, ''); };
  const abre = () => {
    X.views.busca = () => { stage.onpointermove = stage.onpointerup = stage.onpointercancel = null; X.R.lock = X.R.over = true; X.R.bus = 1; carga(); };
    X.start({ q: [{ k: 'busca' }], log: [], mudo: true, stop: () => { clearTimeout(reloj); guarda(); g = null; removeEventListener('popstate', pop); document.removeEventListener('visibilitychange', oculta); if (history.state?.bu) history.back(); } });
    history.pushState({ bu: 1 }, ''); addEventListener('popstate', pop); document.addEventListener('visibilitychange', oculta);
  };
  return { usa, entrada, une, abre, conecta: () => { const b = $('#bus'); if (b) b.onclick = abre; }, get juego() { return g; } };
})();
