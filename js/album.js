/* Álbum de cargas: 4 para empezar y 8 que se ganan con metas claras. Nada se compra ni sale al azar.
   S.album = { producto: 'fecha en que se ganó' }. Lo ganado no se pierde. Agregar otra: su producto con nuevo: 1 en productos.js y su meta aquí. */
window.ALBUM = (() => {
  let app, $, $$, esc, stage, CURSOS, CLAVES, KEY, lee, pon, key, save, sheet, closeSheet, tapa, quit, render, ofrece, pasadas, mote, barras, ponProd, ir, D; // llegan de app.js, que vive en su propio bloque
  const usa = (a) => { app = a; ({ $, $$, esc, stage, CURSOS, CLAVES, KEY, lee, pon, key, save, sheet, closeSheet, tapa, quit, render, ofrece, pasadas, mote, barras, ponProd, ir, D } = a); };
  const P = PRODUCTOS.P, ids = Object.keys(P), COLA = () => KEY + ':caja'; // las ganadas que falta festejar, solo en este teléfono
  const pasados = (c) => CURSOS[c].units.filter(u => app.S.done[u.id + '-6']).length, total = (f) => CLAVES.reduce((s, c) => s + f(c), 0);
  const mejorCurso = () => CLAVES.map(c => [pasados(c), CURSOS[c].units.length]).sort((a, b) => b[0] / b[1] - a[0] / a[1])[0];
  // t: la meta. por: se lee después de "Ganaste esta carga por". v: [llevas, meta]. u: qué se cuenta
  const META = {
    mochila: { t: 'Aprueba un examen de unidad', por: 'aprobar tu primer examen', u: 'examen', v: () => [total(pasados), 1] },
    tenis: { t: 'Llega a 7 días de racha', por: 'practicar 7 días seguidos', u: 'días', v: () => [app.S.best || 0, 7] },
    audifonos: { t: 'Ten 100 conceptos firmes', por: 'tener 100 conceptos firmes', u: 'conceptos', v: () => [Object.values(app.S.words).filter(w => w.b >= 3).length, 100] },
    oso: { t: 'Gana una semana, contra un amigo o contra ti', por: 'ganarle a tu rival', u: 'semana', v: () => [app.S.album?.oso || window.VECINOS?.gano() ? 1 : 0, 1] },
    lampara: { t: 'Saca 10 en el examen como en la escuela', por: 'sacar 10 en el examen como en la escuela', u: 'examen', v: () => [(app.S.exs || []).some(x => x.p === 100) ? 1 : 0, 1] },
    taza: { t: 'Llena 10 pedimentos', por: 'llenar 10 pedimentos', u: 'pedimentos', v: () => [app.S.peds || 0, 10] },
    bicicleta: { t: 'Llega a 30 días de racha', por: 'practicar 30 días seguidos', u: 'días', v: () => [app.S.best || 0, 30] },
    licuadora: { t: 'Termina un curso completo', por: 'terminar un curso completo', u: 'exámenes', v: mejorCurso } };
  // Cómo se gana, en pasos, y a dónde lleva el botón. desde: lecciones que hay que llevar para presentarla; sin desde, no se presenta sola
  const GUIA = {
    mochila: { pasos: ['Haz las 6 lecciones de una unidad.', 'Presenta su examen, la última parada.', 'Lo apruebas con 80%. Puedes repetirlo.'], b: 'Seguir con mi lección', a: 'cont' },
    tenis: { desde: 2, h: 'Esta carga se gana con constancia', p: 'Una lección al día cuenta como un día de racha. Dura unos cinco minutos.', pasos: ['Haz una lección hoy.', 'Regresa mañana y haz otra.', 'Si un día no puedes, un comodín te cubre.'], b: 'Hacer una lección', a: 'cont' },
    oso: { desde: 4, h: 'Esta carga se gana con amigos o contra ti', p: 'Cada lunes te pongo un rival: un amigo que va parejo contigo. Si no tienes amigos aquí, corres contra tu semana pasada.', pasos: ['No tienes que mandar ni aceptar nada: la carrera ya está en Ruta.', 'Cada lección te suma puntos.', 'El lunes siguiente se ve quién juntó más.'], b: 'Ir a Amigos', a: 'amigos' },
    lampara: { desde: 8, h: '¿Listo para un examen de verdad?', p: 'Este es como los de la escuela: sin pistas y con calificación al final.', pasos: ['Escoge solo los temas que ya viste.', 'Ponle 10 preguntas y el tiempo que quieras.', 'Saca 10. Si fallas, te digo qué repasar y lo repites.'], b: 'Armar mi examen', a: 'escuela' },
    taza: { desde: 12, h: 'Aprende a llenar un pedimento', p: 'Es el documento con el que declaras tu mercancía en la aduana. En Casos te enseño parte por parte.', pasos: ['Haz el taller: cada parte trae su clase.', 'Llena uno completo con la ayuda a la mano.', 'Llega a 10. Cada uno trae datos distintos.'], b: 'Ir a pedimentos', a: 'casos' },
    audifonos: { desde: 16, h: 'Que no se te olvide lo que ya sabes', p: 'Repaso te trae cada concepto justo antes de que se te olvide.', pasos: ['Entra a Repaso cuando tengas conceptos por repasar.', 'Cada acierto lo deja más firme.', 'Junta 100 entre todos tus cursos.'], b: 'Ir a Repaso', a: 'repaso' },
    bicicleta: { pasos: ['Haz una lección al día.', 'Ganas un comodín cada 7 días seguidos.', 'Prende los avisos en Perfil, Ajustes, para que no se te pase.'], b: 'Hacer una lección', a: 'cont' },
    licuadora: { pasos: ['Avanza parada por parada.', 'Aprueba el examen de cada unidad.', 'Con el último, tu barco zarpa y te llevas la carga.'], b: 'Seguir con mi lección', a: 'cont' } };
  const ORDEN = ['mochila', 'tenis', 'oso', 'lampara', 'taza', 'audifonos', 'licuadora', 'bicicleta'], hechasT = () => Object.keys(app.S.done).filter(k => /-[0-6]$/.test(k) && !k.startsWith('ped')).length;
  const proxima = () => app.S.meta && META[app.S.meta] && !libre(app.S.meta) ? app.S.meta : ORDEN.find(k => !libre(k));
  const pasos = (k) => `<ol class="alpasos">${GUIA[k].pasos.map(t => `<li>${t}</li>`).join('')}</ol>`, lleva = (k) => { closeSheet(); ir(GUIA[k].a); };
  // Tarjeta de Ruta: una sola meta a la vez
  const carta = () => { const k = hechasT() && proxima(); return k ? `<button class="almeta cerrada" id="alm"><span class="esc">${figura(k)}</span><span><small class="mut">Tu próxima carga</small><b>${META[k].t}</b>${META[k].v()[1] > 1 ? `<span>${avance(k)}</span>` : ''}</span>${app.ic.ir}</button>` : ''; };
  const teja = () => { const k = proxima() || ids[0]; return `<button class="teja ${libre(k) ? '' : 'cerrada'}" id="alt"><span class="tj">${figura(k)}</span><b>Cargas</b><small>${cuantas()} de ${ids.length}</small></button>`; };
  const conecta = () => { if ($('#alt')) $('#alt').onclick = () => proxima() ? ficha(proxima()) : abre(); if ($('#alm')) $('#alm').onclick = () => ficha(proxima()); };
  // Presenta una función nueva con la carga que se gana con ella: una al día y una sola vez cada una
  const presenta = (k) => { const g = GUIA[k]; app.S.metas = { ...app.S.metas, [k]: key() }; app.S.meta = k; save(); render();
    sheet(`<div class="dice"><div><h2>${g.h}</h2><p>${g.p}</p></div>${D.cara('wow')}</div><div class="alcab cerrada"><div class="esc">${figura(k)}</div><div><h3>${P[k].n}</h3><p>${META[k].t}.</p>${avance(k)}</div></div>${pasos(k)}<button class="btn" id="ek">${g.b}</button><button class="btn sec" id="ok">Luego</button>`);
    $('#ek').onclick = () => lleva(k); $('#ok').onclick = closeSheet; };
  const toca = () => { const m = app.S.metas || {}; if (Object.values(m).includes(key())) return null; return ORDEN.find(k => GUIA[k].desde && GUIA[k].desde <= hechasT() && !m[k] && !libre(k)) || null; };
  const cumple = (k) => { const [a, b] = META[k].v(); return a >= b; }, libre = (k) => !META[k] || !!app.S.album?.[k] || app.S.prod === k || cumple(k), cuantas = () => ids.filter(libre).length;
  const cola = () => { try { return JSON.parse(lee(COLA()) || '[]').filter(k => app.S.album?.[k] && META[k]); } catch { return []; } };
  const apunta = (L) => { if (!L.length) return; app.S.album = { ...app.S.album, ...Object.fromEntries(L.map(k => [k, key()])) }; pon(COLA(), JSON.stringify([...new Set([...cola(), ...L])])); save(); };
  const revisa = () => apunta(Object.keys(META).filter(k => !app.S.album?.[k] && cumple(k)));
  const une = (a = {}, b = {}) => { const o = { ...a }; for (const k in b) o[k] = o[k] && o[k] < b[k] ? o[k] : b[k]; return o; }; // dos teléfonos: se juntan y queda la fecha más vieja
  const avance = (k) => { const [a, b] = META[k].v(), n = Math.min(a, b); return `<div class="meter"><i style="width:${100 * n / b}%"></i></div><small>${n} de ${b} ${META[k].u}</small>`; };
  const fecha = (d) => new Date(d + 'T12:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
  const figura = (k) => PRODUCTOS.dibuja(k, k === (app.S.prod || '') ? PRODUCTOS.etapa(pasadas(), app.CURSO.length) : 0);

  const abre = () => {
    revisa(); const N = cola(); pon(COLA());
    sheet(`<div><h2>Álbum de cargas</h2><p>Tienes ${cuantas()} de ${ids.length}. Las demás se ganan practicando.</p></div><div class="album">${ids.map(k => { const p = P[k]; return libre(k)
      ? `<button class="carta t-${p.color}" data-prod="${k}">${figura(k)}<b>${k === app.S.prod ? esc(mote()) : p.nombre}</b><small>${p.n}</small>${k === app.S.prod ? '<em>Contigo</em>' : N.includes(k) ? '<em>Nueva</em>' : ''}</button>`
      : `<button class="carta cerrada" data-prod="${k}">${figura(k)}<b>${p.n}</b><small>${META[k].t}</small><span>${avance(k)}</span></button>`; }).join('')}</div><button class="btn sec" id="ok">Cerrar</button>`);
    $('#ok').onclick = closeSheet; $$('.album [data-prod]').forEach(b => b.onclick = () => ficha(b.dataset.prod));
  };
  const ficha = (k) => {
    const p = P[k], si = libre(k), mia = k === app.S.prod, d = app.S.album?.[k];
    sheet(si ? `<div class="alcab"><div class="esc t-${p.color}">${figura(k)}</div><div><h2>${mia ? esc(mote()) : p.nombre}</h2><p>${p.n}.${mia ? ' Viaja contigo.' : ''}</p></div></div><p>${p.dato}</p>${META[k] && d ? `<p class="mut">Ganaste esta carga por ${META[k].por}, el ${fecha(d)}.</p>` : ''}
      <div class="fichap"><div class="stat"><span>Fracción</span><strong>${p.f}</strong></div><div class="stat"><span>Arancel general</span><strong>${p.tasa ? p.tasa + '%' : 'Exento'}</strong></div>${barras('Reto al clasificar', p.reto)}${barras('Cuidado al moverlo', p.cuida)}</div>
      <label for="mo">Ponle nombre <span class="mut">(opcional)</span></label><input type="text" id="mo" maxlength="12" autocomplete="off" placeholder="${p.nombre}"><button class="btn" id="ek">${mia ? 'Guardar nombre' : `Viajar con ${p.nombre}`}</button>${mia ? '' : '<p class="mut">Tu avance no cambia. Las clases y los pedimentos se cuentan con tu nueva carga.</p>'}<button class="btn sec" id="al">Volver al álbum</button>`
      : `<div class="alcab cerrada"><div class="esc">${figura(k)}</div><div><h2>${p.n}</h2><p>Todavía no está en tu álbum.</p></div></div><div class="card"><h3>${META[k].t}</h3>${avance(k)}</div><h3>Cómo ganarla</h3>${pasos(k)}<button class="btn" id="ek">${GUIA[k].b}</button>${proxima() === k ? '' : '<button class="btn sec" id="alp">Ponerla como mi meta</button>'}<button class="btn sec" id="al">${proxima() === k ? 'Ver las demás cargas' : 'Volver al álbum'}</button>`);
    $('#al').onclick = abre; if (!si) { $('#ek').onclick = () => lleva(k); if ($('#alp')) $('#alp').onclick = () => { app.S.meta = k; save(); render(); ficha(k); }; return; }
    $('#mo').value = mia ? app.S.mote || '' : ''; $('#ek').onclick = () => { ponProd(k, $('#mo').value); closeSheet(); render(); };
  };

  /* El festejo: cae una caja, se abre y sale la carga. Un toque lo adelanta. Espera a que no haya lección, hoja ni recorrido. */
  const CAJA = `<svg class="alcaja" viewBox="0 0 160 120" aria-hidden="true"><path d="M22 34h116v22H22z" fill="#7A4A22"/><g class="tapa iz"><path d="M22 34h58v10H22z" fill="#E3A765"/></g><g class="tapa de"><path d="M80 34h58v10H80z" fill="#D39550"/></g><path d="M18 42h124v66q0 8-8 8H26q-8 0-8-8z" fill="#C98B4B"/><path d="M118 42h24v66q0 8-8 8h-16z" fill="#B57839"/><path d="M70 42h20v26l-5-4-5 4-5-4-5 4z" fill="#F3D3A6"/><path d="M34 98V84m-5 5 5-5 5 5M50 98V84m-5 5 5-5 5 5" fill="none" stroke="#7A4A22" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  let espera = 0;
  const mira = () => { revisa(); clearTimeout(espera); if (cola().length) { espera = setTimeout(turno, 0); return; } espera = setTimeout(() => { const k = !app.R && stage.hidden && $('#sheet').hidden && !$('#tour') && toca(); if (k) presenta(k); }, 900); };
  const turno = () => { if (app.R || !stage.hidden || $('#tour')) return; if (!$('#sheet').hidden) { espera = setTimeout(turno, 600); return; } const L = cola(); pon(COLA()); if (L.length) festeja(L); };
  const festeja = (L, i = 0) => {
    const junta = L.length > 3, k = L[i], p = P[k], queda = !junta && i + 1 < L.length;
    if (!i) tapa();
    stage.innerHTML = `<div class="bar"><i></i><p class="mut alcuenta">${!junta && L.length > 1 ? `${i + 1} de ${L.length}` : ''}</p><button id="salta">Saltar</button></div><div class="body"><div class="fin algana">${junta
      ? `<h2 tabindex="-1">Ganaste ${L.length} cargas</h2><p>Ya habías cumplido la meta de cada una. Te esperan en tu álbum.</p><div class="algrupo">${L.map(x => `<div class="t-${P[x].color}">${PRODUCTOS.dibuja(x)}<b>${P[x].nombre}</b></div>`).join('')}</div>`
      : `<div class="alsale t-${p.color}"><i></i>${PRODUCTOS.dibuja(k)}${CAJA}</div><p class="alnueva">Carga nueva</p><h2 tabindex="-1">${p.nombre}</h2><p>${p.n}. Ganaste esta carga por ${META[k].por}.</p><p class="ejem">${p.dato}</p>`}</div></div>
      <div class="foot"><div>${junta ? '<button class="btn" id="go">Ver mi álbum</button>' : `<button class="btn" id="go">Viajar con ${p.nombre}</button>`}<button class="btn sec" id="sg">${queda ? 'Ver la siguiente' : junta ? 'Ahora no' : 'Guardar en mi álbum'}</button></div></div>`;
    const sal = (f) => { quit(); window.scrollTo(0, 0); f ? f() : ofrece(); }, sigue = () => queda ? festeja(L, i + 1) : sal();
    $('#salta').onclick = (e) => { e.stopPropagation(); sal(); }; $('#sg').onclick = sigue; $('#go').onclick = () => { if (junta) return sal(abre); ponProd(k, ''); sigue(); };
    const pie = $('.foot', stage), B = $('.body', stage), caja = $('.alcaja', stage), c = $('.alsale .cria', stage), an = [], go = (e, f, o) => { const a = A.go(e, f, { fill: 'both', ...o }); if (a) an.push(a); return a; };
    const textos = $$('.algana>h2,.algana>p', stage), fin = () => { if (!pie.isConnected || !pie.inert) return; an.forEach(a => a.finish()); pie.inert = false; caja?.remove(); $('h2', B).focus({ preventScroll: true }); };
    pie.inert = true; B.onclick = fin; if (A.calm.matches) { fin(); return; }
    let T = 300;
    if (junta) $$('.algrupo>div', stage).forEach((e, n) => go(e, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: n * 70, easing: A.REBOTE }));
    else {
      T = 1250;
      go(caja, [{ transform: 'translateY(-90vh)' }, { transform: 'scale(1.1,.84)', offset: .7 }, { transform: 'scale(.97,1.05)', offset: .86 }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.5,0,.8,.7)' });
      $$('.tapa', caja).forEach((e, n) => go(e, [{ transform: 'none' }, { transform: `rotate(${n ? 128 : -128}deg)` }], { duration: 320, delay: 760, easing: A.REBOTE }));
      // dentro de una misma caja: tiembla, se abre y al final baja
      const s = caja.animate([0, -5, 5, -4, 4, 0].map(x => ({ transform: `rotate(${x}deg)` })), { duration: 300, delay: 470, composite: 'add' }); an.push(s);
      go(caja, [{ opacity: 1 }, { opacity: 0 }], { duration: 220, delay: 1180, fill: 'forwards' });
      go(c, [{ transform: 'translateY(34%) scale(.2)', opacity: 0 }, { transform: 'translateY(20%) scale(.5)', opacity: 1, offset: .15 }, { transform: 'translateY(-46%) scale(.95,1.08)', offset: .5, easing: 'cubic-bezier(.5,0,.8,.6)' }, { transform: 'scale(1.1,.86)', offset: .78 }, { transform: 'scale(.97,1.05)', offset: .9 }, { transform: 'none' }], { duration: 760, delay: 800, easing: 'cubic-bezier(.2,.8,.4,1)' });
      go($('.alsale>i', stage), [{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 480, delay: 820, easing: A.REBOTE });
    }
    textos.forEach((e, n) => go(e, [{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: T + n * 50 }));
    go(pie, [{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: T + 120 });
    setTimeout(() => { if (pie.isConnected && pie.inert) A.lluvia(stage, 30); }, junta ? 100 : 900); setTimeout(fin, T + 420);
  };
  const elenco4 = (id) => Object.entries(P).filter(([k, p]) => !p.nuevo || k === id); // al empezar solo salen las 4 primeras, más la tuya si ya traes otra
  const gana = (k) => { if (!app.S.album?.[k]) apunta([k]); };
  return { carta, teja, conecta, proxima, presenta, toca, usa, META, abre, ficha, mira, revisa, une, gana, cuantas, total: ids.length, elenco: elenco4, festeja };
})();
