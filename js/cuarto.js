/* Tu cuarto: la pestaña Perfil en 3D. Es la bodega de Nico con lo tuyo adentro; se toca un objeto, la cámara se acerca y se abre.
   - Tocar un objeto acerca la cámara y ahí se queda: se gira con un dedo, se acerca con dos y abajo sale su tarjeta (.cua-i) con el botón que abre lo suyo. Otro toque al mismo objeto también lo abre; tocar lo vacío o la X regresa.
   - Los dibujos finos viven en js/cuarto-*.js y se ponen con CUARTO.cosa('clave', { arma, v, vive, f, h }). vive(grupo, t, D) mueve piezas solo mientras lo ves de cerca.
   - OBJ es la lista de objetos. Cada uno: k clave, n letrero, d dato corto, i icono (para la lista sin 3D), p dónde está, f a qué punto y qué tan cerca se va la cámara, h su caja para tocarlo, v de qué depende su dibujo, arma(K) cómo se dibuja, va() qué abre.
   - La escena sobrevive a render(): solo se vuelve a armar el objeto cuyo dato cambió. Se suelta a los 15 s de salir de la pestaña.
   - Sin WebGL los mismos botones se acomodan en cuadrícula. Las piezas vienen del kit fino de js/camion.js. */
window.CUARTO = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), PI = Math.PI, lim = (n, a, b) => Math.max(a, Math.min(b, n));
  const CREMA = '#F8F2E4', ORO = '#F0B93C', CROMO = '#DDE2EA', FIERRO = '#39404F', CONT = ['#FFCF66', '#FF93A4', '#FFA568', '#83D2B6', '#A9ABFF'];
  let X, $, $$, esc, E = null, sin = false, cargando = null, soltar = 0;
  const usa = (a) => { X = a; ({ $, $$, esc } = a); };
  const oscuro = () => document.documentElement.dataset.theme === 'oscuro', cielo = () => { const h = new Date().getHours(); return h >= 19 || h < 6 ? 'noche' : h >= 16 ? 'tarde' : 'dia'; };

  /* ---------- trofeos: uno por logro, en el orden de LOGROS, con el mismo dibujo y color que en su hoja (css: .logros) ---------- */
  const MEDALLA = ['#FFA568', '#1E2026', '#83D2B6', '#A9ABFF', '#FF93A4', '#FFCF66', '#83D2B6', '#7DB4FF', '#FFA568'];
  const cara = (D, i, si) => Object.assign((g, w, h) => { g.fillStyle = si ? MEDALLA[i % 9] : oscuro() ? '#59618A' : '#E4D3BA'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); const m = D.ims?.[i]; if (m) { g.globalAlpha = si ? 1 : .4; g.drawImage(m, w * .2, h * .2, w * .6, h * .6); } }, { px: 192 });
  const trofeo = (K, D, i, si) => {
    const o = si ? ORO : oscuro() ? '#6B7399' : '#CBB594', b = si ? '#2A2F3C' : oscuro() ? '#4B5270' : '#BBA07C', m = si ? 'c' : 'h';
    K.B(.21, .045, .17, b, 0, 0, 0, { r: .012, m: 'p' }); K.C(.05, .062, .02, o, 0, .045, 0, { n: 32, m }); K.C(.02, .03, .05, o, 0, .06, 0, { n: 24, m });
    K.C(.126, .126, .036, o, 0, .205, 0, { rx: PI / 2, n: 52, m }); K.pon(new K.T.TorusGeometry(.12, .014, 12, 52), o, 0, .223, .016, { m }); K.letra(.212, .212, .223, .0205, cara(D, i, si));
  };

  /* ---------- los objetos ---------- */
  const OBJ = [
    { k: 'foto', ac: 'Cambiar mi foto', mudo: 1, n: 'Tu foto', i: 'yo', p: [-1.1, 2.78, -1.6], f: [0, .42, 0, 1.5], h: [.95, 1, .2, .45], l: [-.04, .1], d: () => '', v: (D) => [D.img.length, D.img.slice(-40), D.foto, D.color, D.ini], va: () => X.editar(), lz: 1,
      arma: (K, D) => { K.B(.94, .94, .07, '#B9783F', 0, -.02, .03, { r: .03, m: 'p' }); K.B(.8, .8, .08, CREMA, 0, .05, .035, { r: .01 }); K.letra(.7, .7, .45, .08, retrato(D)); } },
    { k: 'barco', ac: 'Ver mis exámenes', n: 'Tu barco', i: 'barco', p: [.68, 2.78, -1.6], f: [0, .45, -.2, 2.1], h: [1.9, 1.15, .3, .5], l: [-.1, .25], d: (D) => `${D.carga.length} de ${D.T}`, v: () => 0, va: () => X.hojas.barco(),
      arma: (K) => { const ma = '#B9783F'; for (const y of [-.06, .96]) K.B(1.92, .09, .14, ma, 0, y, .05, { r: .025, m: 'p' }); for (const s of [-1, 1]) K.B(.09, 1.05, .12, ma, s * .9, -.03, .05, { r: .025, m: 'p' }); K.B(2.06, .05, .26, '#CF8F52', 0, -.1, .1, { r: .02, m: 'p' }); K.en(-.66, -.05, .13, 0, () => { K.C(.07, .05, .11, '#E8735A', 0, 0, 0, { n: 28 }); for (let i = 0; i < 7; i++) K.S(.05, i % 2 ? '#4FA877' : '#3B8E63', Math.cos(i * .9) * .05, .16 + (i % 3) * .035, Math.sin(i * .9) * .045, { sy: 1.5, rz: Math.cos(i * .9) * -.5 }); }); } },
    { k: 'logros', ac: 'Ver mis logros', n: 'Tus logros', i: 'xp', p: [-.97, 0, -1.4], f: [0, 1.66, 0, 1.9], h: [1.66, 2.36, .42, 1.18], l: [.74, .2], d: (D) => `${D.logros.filter(Boolean).length} de ${D.logros.length}`, v: (D) => D.logros, va: () => X.hojas.logros(), ic: 1,
      arma: (K, D) => { // librero de piso: cajones con puertas abajo, tres repisas arriba. El fondo va separado de la pared para que no se encimen
        const ma = '#C98B54', o = '#B4753F', fo = oscuro() ? '#5A3E2C' : '#8F5B33', z = -.02, B = (w, h, d, c, x, y, q, e) => K.B(w, h, d, c, x, y, q, { r: .012, m: 'p', ...e });
        B(1.56, .08, .3, '#8A5A36', 0, 0, z); B(1.6, .92, .32, ma, 0, .08, z); B(1.68, .05, .38, o, 0, .99, z + .01, { r: .018 }); for (const s of [-1, 1]) { B(.75, .8, .03, o, s * .39, .13, .15, { r: .02 }); B(.63, .68, .016, '#C08347', s * .39, .19, .166, { r: .012 }); K.S(.026, ORO, s * .06, .62, .185, { m: 'c' }); }
        K.Q(1.54, 1.28, .03, fo, 0, 1.02, -.15); for (const s of [-1, 1]) B(.055, 1.28, .31, o, s * .775, 1.03, z); for (const y of [1.445, 1.87]) B(1.52, .04, .29, ma, 0, y, z); B(1.7, .06, .38, ma, 0, 2.3, z + .01, { r: .02 }); B(1.6, .03, .34, o, 0, 2.275, z);
        D.logros.forEach((si, i) => K.en(-.49 + (i % 3) * .49, [1.91, 1.485, 1.04][i / 3 | 0], .01, 0, () => trofeo(K, D, i, si), 1.02)); } },
    { k: 'semana', ac: 'Ver mi semana', n: 'Tu racha', i: 'fuego', p: [.98, 1.76, -1.58], f: [0, .36, 0, 1.6], h: [1.3, .85, .15, .36], l: [-.09, .1], d: (D) => `${D.racha} ${D.racha === 1 ? 'día' : 'días'}`, v: (D) => [D.sem, D.racha], va: () => X.hojas.semana(), lz: 1,
      arma: (K, D) => { K.B(1.3, .84, .05, '#8A5A36', 0, -.04, .02, { r: .025, m: 'p' }); K.letra(1.2, .74, .38, .05, pizarra(D)); K.B(.5, .025, .07, '#B4753F', 0, -.05, .07, { r: .008 }); K.C(.012, .012, .09, '#FFF', -.1, -.02, .08, { rz: PI / 2, n: 12 }); K.C(.012, .012, .07, '#FFCF66', .08, -.02, .09, { rz: PI / 2, n: 12 }); } },
    { k: 'curso', ac: 'Ver mi curso', n: 'Tu curso', i: 'ok', p: [.32, .98, -1.58], f: [0, .25, 0, 1.3], h: [.72, .56, .15, .25], l: [-.07, .05], d: (D) => `${D.pct}%`, v: (D) => [D.pct, D.curso], va: () => X.hojas.curso(), lz: 1,
      arma: (K, D) => { K.B(.72, .54, .045, ORO, 0, -.02, .02, { r: .018, m: 'c' }); K.letra(.65, .47, .25, .046, diploma(D)); } },
    { k: 'tanque', ac: 'Ver mi tanque', n: 'Tu tanque', i: 'gota', p: [1.42, 0, -1.02], f: [0, .7, 0, 1.9], h: [.75, 1.45, .6, .72], l: [.06, .34], d: (D) => D.pre ? 'sin límite' : D.litros === 1 ? '1 litro' : `${D.litros} litros`, v: (D) => [D.litros, D.pre], va: () => X.tanque(),
      arma: (K, D) => { const c = D.pre ? ORO : '#E8535F', o = D.pre ? '#A9781A' : '#B2384A'; K.B(.66, .08, .5, FIERRO, 0, 0, 0, { r: .02 }); K.B(.54, 1.02, .38, c, 0, .07, 0, { r: .06, m: 'p' }); K.B(.55, .1, .39, o, 0, .12, 0, { r: .03, m: 'p' }); K.B(.56, .26, .4, CREMA, 0, 1.1, 0, { r: .07, m: 'p' }); K.B(.42, .34, .02, '#20242F', 0, .68, .19, { r: .03 });
        const n = D.pre ? 5 : D.litros; for (let i = 0; i < 5; i++) K.B(.058, .2, .012, i < n ? D.pre ? '#FFE08A' : '#83E2BE' : '#434A5E', -.144 + i * .072, .75, .204, { r: .008, luz: i < n ? 1 : 0 }); K.letra(.4, .17, 1.23, .206, gotaT); K.B(.1, .14, .1, FIERRO, .3, .62, .02, { r: .02 });
        K.pon(new K.T.TubeGeometry(new K.T.CatmullRomCurve3([[.27, 1, .05], [.42, .95, .1], [.46, .5, .16], [.4, .24, .18], [.36, .5, .12], [.34, .7, .06]].map(p => new K.T.Vector3(...p))), 40, .02, 12), '#262B36', 0, 0, 0, { m: 'h' }); K.B(.06, .2, .09, '#3D63C9', .36, .68, .02, { r: .02, m: 'p' }); K.C(.014, .014, .14, CROMO, .36, .86, .02, { rz: .5, m: 'c', n: 14 }); } },
    { k: 'camion', ac: 'Abrir el taller', n: 'Tu camión', i: 'casos', p: [0, 0, .12], ry: -.58, f: [0, .5, 0, 2.5], h: [1.9, 1.1, 1.5, .5], l: [0, 1.06], d: (D) => `${D.piezas} ${D.piezas === 1 ? 'pieza ganada' : 'piezas ganadas'}`, v: (D) => [D.camion, D.placa, D.cria], va: () => CAMION.abre(),
      arma: (K) => CAMION.modelo(K), y: .05 },
    { k: 'pasaporte', ac: 'Abrir el pasaporte', n: 'Tu pasaporte', i: 'sello', p: [-.92, 0, 1.55], ry: .2, f: [0, .6, 0, 1.3], h: [.86, .85, .7, .4], l: [.02, .36], d: (D) => D.pend ? `${D.pend} por sellar` : D.sellos ? D.sellos === 1 ? '1 sello' : `${D.sellos} sellos` : '', pu: (D) => D.pend, v: (D) => [D.sellos > 0], va: () => X.pasaporte(),
      arma: (K) => { const ma = '#C98B54'; K.C(.4, .4, .05, ma, 0, .5, 0, { n: 56, m: 'p' }); K.C(.405, .405, .02, '#B4753F', 0, .49, 0, { n: 56, m: 'p' }); K.C(.045, .06, .46, '#8A5A36', 0, .04, 0, { n: 24, m: 'p' }); K.C(.22, .25, .05, '#8A5A36', 0, 0, 0, { n: 44, m: 'p' });
        K.en(-.03, .55, .03, .2, () => { const o = '#3A2A08'; K.B(.5, .034, .34, CREMA, .006, .006, 0, { r: .006 }); K.B(.52, .012, .36, '#F2B32E', 0, .036, 0, { r: .005, m: 'p' }); K.B(.52, .01, .36, '#D99A1E', 0, 0, 0, { r: .004, m: 'p' }); K.pon(new K.T.TorusGeometry(.075, .006, 8, 6), o, 0, .049, -.05, { rx: PI / 2 }); K.pon(new K.T.TorusGeometry(.04, .005, 8, 36), o, 0, .049, -.05, { rx: PI / 2 }); K.B(.24, .004, .032, o, 0, .047, .07, { r: .001 }); K.B(.16, .004, .014, o, 0, .047, .115, { r: .001 }); });
        K.en(.27, .55, -.14, .4, () => { K.C(.05, .055, .04, '#B2384A', 0, 0, 0, { n: 28, m: 'p' }); K.C(.02, .03, .07, '#8A5A36', 0, .04, 0, { n: 20, m: 'p' }); K.S(.035, '#8A5A36', 0, .125, 0, { m: 'p' }); }); } },
    { k: 'cargas', ac: 'Ver mis cargas', n: 'Tus cargas', i: 'caja', p: [.9, 0, 1.5], ry: -.24, f: [0, .55, 0, 1.4], h: [.8, 1.1, .75, .45], l: [.03, .42], d: (D) => `${D.cargas} de ${D.cargasT}`, v: (D) => [D.cria], va: () => X.cargas(),
      arma: (K) => { const a = '#D9A066', b = '#C08347'; K.B(.64, .05, .56, b, 0, .03, 0, { r: .01 }); for (let j = 0; j < 3; j++) { for (const s of [-1, 1]) { K.B(.68, .115, .035, j % 2 ? '#CF9459' : a, 0, .06 + j * .13, s * .28, { r: .012 }); K.B(.035, .115, .55, j % 2 ? '#CF9459' : a, s * .325, .06 + j * .13, 0, { r: .012 }); } } for (const x of [-1, 1]) for (const z of [-1, 1]) K.B(.06, .45, .06, b, x * .31, 0, z * .265, { r: .012 }); for (let i = 0; i < 12; i++) K.S(.085, i % 2 ? '#F3DDA9' : '#E9CC8B', -.22 + (i % 4) * .145, .37, -.16 + (i / 4 | 0) * .16, { sy: .5 }); } }
  ];

  /* ---------- lo pintado: cada uno recibe (g, w, h) ---------- */
  const L8 = (p, px) => `${p} ${px}px Urbanist, "Avenir Next", system-ui, sans-serif`, TONO = { lav: '#A9ABFF', ama: '#FFCF66', ros: '#FF93A4', men: '#83D2B6', nar: '#FFA568', cielo: '#7DB4FF' };
  const retrato = (D) => (g, w, h) => { const c = TONO[D.color] || TONO.cielo; if (D.im) { const r = D.img ? 1 : .74; g.fillStyle = c; g.fillRect(0, 0, w, h); const a = D.im.naturalWidth || 1, b = D.im.naturalHeight || 1, k = Math.min(w / a, h / b) * r; g.drawImage(D.im, (w - a * k) / 2, (h - b * k) / 2, a * k, b * k); } else { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#1E2026'; g.font = L8(800, h * .6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(D.ini, w / 2, h * .54); } };
  const pizarra = (D) => (g, w, h) => {
    g.fillStyle = '#2B4A46'; g.fillRect(0, 0, w, h); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#FFF6E0'; g.font = L8(800, h * .15); g.fillText('Esta semana', w * .07, h * .15); g.textAlign = 'right'; g.fillStyle = '#FFCF66'; g.fillText(`${D.racha} ${D.racha === 1 ? 'día' : 'días'}`, w * .93, h * .15);
    const m = Math.max(D.meta, ...D.sem), q = w * .86 / 7; D.sem.forEach((v, i) => { const x = w * .07 + q * i, H = h * .48, a = v ? Math.max(h * .09, H * v / m) : h * .03; g.fillStyle = v ? CONT[[0, 1, 3, 4, 2][i % 5]] : '#47706A'; g.beginPath(); g.roundRect(x + q * .14, h * .8 - a, q * .72, a, h * .03); g.fill(); g.fillStyle = '#DCEBE6'; g.font = L8(700, h * .11); g.textAlign = 'center'; g.fillText(D.dias[i], x + q / 2, h * .9); });
  };
  const diploma = (D) => (g, w, h) => { g.fillStyle = '#FFFBF0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#E3C88A'; g.lineWidth = h * .02; g.strokeRect(h * .07, h * .07, w - h * .14, h * .86); const x = w / 2, y = h * .46, r = h * .27; g.lineWidth = h * .085; g.lineCap = 'round'; g.strokeStyle = '#EBE4D2'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); if (D.pct) { g.strokeStyle = '#3FAE86'; g.beginPath(); g.arc(x, y, r, -PI / 2, -PI / 2 + 2 * PI * D.pct / 100); g.stroke(); } g.fillStyle = '#1E2026'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = L8(800, h * .2); g.fillText(D.pct + '%', x, y + h * .012); g.font = L8(700, h * .095); g.fillText(D.curso, x, h * .855); };
  const gotaT = (g, w, h) => { g.fillStyle = '#B2384A'; g.font = L8(800, h * .62); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DIÉSEL', w / 2, h * .54); };

  /* ---------- pantalla ---------- */
  const IC = { lapiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/></svg>', engrane: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.200"/><path d="M19.400 13.500a7.600 7.600 0 0 0 0-3l2-1.500-2-3.400-2.300 1a7.600 7.600 0 0 0-2.600-1.500L14.200 2.600h-4.400l-.3 2.500a7.600 7.600 0 0 0-2.600 1.500l-2.300-1-2 3.400 2 1.500a7.600 7.600 0 0 0 0 3l-2 1.500 2 3.400 2.300-1a7.600 7.600 0 0 0 2.600 1.500l.3 2.500h4.400l.3-2.500a7.600 7.600 0 0 0 2.600-1.500l2.300 1 2-3.400z"/></svg>', gente: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.200a6.500 6.500 0 0 1 3.500 5.800"/></svg>', gota: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3s6.500 7 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 10 12 3 12 3z"/></svg>' };
  const plano = () => sin || innerHeight < 480; // teléfono acostado: no cabe el cuarto, van los botones en cuadrícula
  let era = false; addEventListener('resize', () => { if (X && $('.cua') && plano() !== era && X.libre()) X.render(); });
  const pinta = (D) => `<section class="cua ${(era = plano()) ? 'sin' : ''} ${E ? 'lista' : ''}"><div class="cua-c" aria-hidden="true"></div>
    <header class="cua-h"><div class="cua-q"><button id="ed" aria-label="Editar tu perfil">${X.avatar()}</button><div><h1><button id="edn" aria-label="${esc(D.apodo || 'Tu perfil')}. Editar tu perfil"><span>${esc(D.apodo || 'Tu perfil')}</span>${IC.lapiz}</button></h1><p>${esc(D.nivel)}${D.sig ? `<span>, faltan ${D.sig}</span>` : ''}</p><div class="meter"><i style="width:${D.pc}%"></i></div></div><button class="cua-b" id="segam" aria-label="Amigos">${IC.gente}</button><button class="cua-b" id="cuaj" aria-label="Ajustes">${IC.engrane}</button></div>
    <ul class="cua-t"><li>${X.ic.fuego}<b>${D.racha}</b> ${D.racha === 1 ? 'día' : 'días'}</li><li>${X.ic.foco}<b>${D.firmes}</b> firmes</li><li>${X.ic.xp}<b>${D.xp}</b> puntos</li></ul></header>
    <div class="cua-l">${OBJ.map(o => `<button data-cua="${o.k}" class="${o.pu?.(D) ? 'pend' : ''}${o.mudo ? ' mudo' : ''}"><i>${IC[o.i] || X.ic[o.i] || ''}</i><b>${o.n}</b>${o.d(D) ? `<small>${esc(o.d(D))}</small>` : ''}</button>`).join('')}</div>
    <div class="cua-i" hidden></div>${!era && !X.lee('nico:cuah') ? '<p class="cua-p">Toca algo para verlo de cerca</p>' : ''}</section>`;
  const conecta = (D) => {
    const c = $('.cua'); clearTimeout(soltar); soltar = 0;
    $$('[data-cua]', c).forEach(b => b.onclick = () => abre(b.dataset.cua)); if (plano()) return;
    if (E) { E.monta(c); E.datos(D); return; }
    cargando ||= (async () => { try { await Promise.all([CAMION.alista(), document.fonts?.load?.('800 40px Urbanist').catch(() => {})]); const a = $('.cua'); if (!a) return; E = escena(); await E.datos(D); const b = $('.cua'); if (!b) return suelta(); E.monta(b); E.entra(); requestAnimationFrame(() => requestAnimationFrame(() => $('.cua')?.classList.add('lista'))); } catch (e) { console.info('Sin cuarto 3D:', e?.message); falla(); } finally { cargando = null; } })();
  };
  const falla = () => { sin = true; suelta(); $('.cua')?.classList.add('sin'); };
  const suelta = () => { E?.libera(); E = null; };
  const abre = (k) => { const o = OBJ.find(x => x.k === k); if (!o || !X.libre()) return; if (!E || plano() || E.cerca === o) return o.va(); X.pon('nico:cuah', '1'); $('.cua-p')?.remove(); E.ve(o); };
  // la tarjeta del objeto que tienes enfrente
  const FLE = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`, ORDEN = ['camion', 'tanque', 'cargas', 'pasaporte', 'logros', 'foto', 'barco', 'semana', 'curso'];
  const tarjeta = (o, D, foco) => {
    const c = $('.cua'), t = c && $('.cua-i', c); if (!t) return; c.classList.toggle('cerca', !!o); $('.cua-l', c).inert = $('.cua-h', c).inert = !!o; t.hidden = !o; if (!o) { if (foco) $(`[data-cua="${foco}"]`, c)?.focus({ preventScroll: true }); return; }
    const d = o.d(D), va = (n) => E?.ve(OBJ.find(x => x.k === ORDEN[(ORDEN.indexOf(o.k) + n + ORDEN.length) % ORDEN.length]));
    t.innerHTML = `<div class="cua-n"><button aria-label="Anterior" id="cuan">${FLE('M15 5l-7 7 7 7')}</button><div role="status"><b>${o.n}</b>${d ? `<small>${esc(d)}</small>` : ''}</div><button aria-label="Siguiente" id="cusi">${FLE('M9 5l7 7-7 7')}</button></div><div class="cua-o"><button class="btn" id="cuva">${o.ac}</button><button class="cua-x" id="cuxx" aria-label="Regresar al cuarto">${FLE('M6 6l12 12M18 6L6 18')}</button></div>`;
    $('#cuan').onclick = () => va(-1); $('#cusi').onclick = () => va(1); $('#cuva').onclick = () => X.libre() && o.va(); $('#cuxx').onclick = () => E?.casa(); t.onkeydown = (e) => { if (e.key === 'Escape') E?.casa(); }; if (foco) $('#cuva').focus({ preventScroll: true });
  };
  // app.js avisa en cada render(): si ya no está el cuarto, se suelta con calma por si regresan pronto
  const fuera = () => { if (E && !$('.cua')) E.reinicia(); if (E && !$('.cua') && !soltar) soltar = setTimeout(() => { soltar = 0; if (!$('.cua')) suelta(); }, 15000); };

  /* ---------- la escena ---------- */
  const escena = () => {
    const T = window.TRES, N = oscuro(), CI = cielo(), R = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' }), S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .12, 60), lz = R.domElement, caja = document.createElement('div'); caja.className = 'cua-v'; caja.append(lz);
    R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.shadowMap.autoUpdate = false; S.background = new T.Color(N ? '#1B2140' : '#CFE0E2');
    const lona = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
    const env = lona(256, 128, (x) => { const r = (c, ...q) => { x.fillStyle = c; x.fillRect(...q); }; r(N ? '#4A5788' : '#C9D9E6', 0, 0, 256, 66); r(N ? '#39426A' : '#8FA0AE', 0, 58, 256, 8); r(N ? '#2A3152' : '#8D8478', 0, 66, 256, 62); for (const a of [16, 100, 184]) r('#FFFFFF', a, 14, 52, 20); for (const a of [74, 214]) r('#FFE3B0', a, 40, 16, 14); }); env.mapping = 303; S.environment = env; S.environmentIntensity = N ? .6 : .5;
    const M = (o) => new T.MeshStandardMaterial({ vertexColors: true, metalness: 0, ...o }), mats = { m: M({ roughness: .75 }), p: M({ roughness: .34 }), c: M({ roughness: .22, metalness: .72, envMapIntensity: 2.2 }), v: M({ roughness: .08, metalness: .1, envMapIntensity: 1.6 }), h: M({ roughness: .92 }), z: new T.MeshBasicMaterial({ vertexColors: true }) };
    const sol = new T.DirectionalLight(N ? '#FFE0B0' : '#FFF0D8', N ? 1.9 : 2.1); sol.position.set(-2.6, 6.2, 5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -3.4, right: 3.4, top: 3.8, bottom: -3.4, near: 1, far: 16 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .012; sol.shadow.radius = 4; S.add(sol, sol.target, new T.HemisphereLight(N ? '#8FA2E8' : '#F2F7FF', N ? '#343C66' : '#CDBFA8', N ? 1.2 : 1.05));
    const textos = (que, tono, a) => typeof que === 'function' ? ((n) => lona(Math.round(a >= 1 ? n : n * a), Math.round(a >= 1 ? n / a : n), que))(que.px || 768) : que === 'placa' && CAMION.placa() ? lona(512, Math.round(512 / a), (g, w, h) => { g.fillStyle = tono; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = h * .8; do g.font = L8(800, f -= 6); while (g.measureText(CAMION.placa()).width > w * .9); g.fillText(CAMION.placa(), w / 2, h * .54); }) : null;
    const Z = CAMION.fino(T, mats, textos), tira = (g) => { g?.removeFromParent(); g?.traverse(e => { e.geometry?.dispose(); if (e.material?.map) { e.material.map.dispose(); e.material.dispose(); } }); };

    // la bodega: paredes con el hueco de la ventana, piso, focos y el muelle allá afuera
    const VX = .68, VY = 3.26, VW = 1.78, VH = 1.04;
    S.add(Z.junta(K => {
      const { B, Q } = K, pa = N ? '#3C4874' : '#CFE0E2', zo = N ? '#2C365B' : '#86AEB8', li = N ? '#35406A' : '#C0D4D7', ra = (x, w, y, h) => Q(w, h, .14, pa, x, y, -1.67);
      ra(-4.1 + (VX - VW / 2) / 2, 8.2 + VX - VW / 2, 0, 7); ra((VX + VW / 2 + 8.2) / 2, 8.2 - VX - VW / 2, 0, 7); ra(VX, VW, 0, VY - VH / 2); ra(VX, VW, VY + VH / 2, 7 - VY - VH / 2);
      Q(16.4, .62, .16, zo, 0, 0, -1.67); B(16.4, .05, .2, CREMA, 0, .62, -1.66, { r: .015 }); for (let i = -9; i < 10; i++) { const x = i * .82 + .2; if (Math.abs(x - VX) > VW / 2 + .05) Q(.012, 6.3, .01, li, x, .68, -1.596); else { Q(.012, VY - VH / 2 - .68, .01, li, x, .68, -1.596); } }
      Q(20, .02, 8, N ? '#343B5C' : '#B9B09F', 0, -.13, 2);
      for (let i = 0; i < 17; i++) for (let j = 0; j < 9; j++) Q(1.18, .1, .78, (i + j) % 2 ? N ? '#474F74' : '#DAD3C5' : N ? '#414868' : '#D2CABB', -9.6 + i * 1.2, -.1, -1.2 + j * .8);
      K.C(1.2, 1.24, .05, N ? '#59618A' : '#EDE7DA', 0, 0, .12, { n: 72 }); K.C(1.1, 1.1, .004, N ? '#39416A' : '#B7BDC9', 0, .05, .12, { n: 72 }); for (let i = 0; i < 24; i++) { const a = i * PI / 12; Q(.14, .004, .055, i % 2 ? '#2A2F3C' : '#FFC93C', Math.cos(a) * 1.15, .05, .12 - Math.sin(a) * 1.15, { ry: a + PI / 2 }); }
      { const Y = (x) => { const t = (((x + 11.55) / 2.94) % 1) * 2 - 1; return 4.3 - (1 - t * t) * .24; }; for (let i = 0; i < 84; i++) { const x = -8.61 + i * .21, x2 = x + .21, y = Y(x), y2 = Y(x2 - 1e-4), l = Math.hypot(.21, y2 - y); Q(l + .01, .01, .01, '#4A5162', (x + x2) / 2, (y + y2) / 2, -1.5, { rz: Math.atan2(y2 - y, .21) }); if (i % 2) K.S(.045, CONT[(i >> 1) % 5], x, y - .035, -1.5, { luz: 1 }); } }
      for (const [x, c, s] of [[-2.35, '#D9A066', 1], [2.45, '#CF9256', .9]]) K.en(x, 0, -1, x > 0 ? -.3 : .25, () => { B(.7, .55, .6, c, 0, 0, 0, { r: .02 }); Q(.13, .555, .605, '#F1D6A8', 0, 0, 0); B(.5, .42, .46, '#E0AE78', .04, .555, 0, { r: .02, ry: .25 }); }, s);
    }));
    const CC = { dia: ['#8CC8FF', '#E4F4FF', '#3E8EDB', '#63B4EE'], tarde: ['#FF9E8A', '#FFE0B5', '#8A6BC4', '#E08FA6'], noche: ['#0E1638', '#2B3A78', '#15224F', '#2A4690'] }[CI];
    const fondo = new T.Mesh(new T.PlaneGeometry(6, 3), new T.MeshBasicMaterial({ map: lona(512, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h * .56); q.addColorStop(0, CC[0]); q.addColorStop(1, CC[1]); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = CI === 'noche' ? '#F6EFD0' : CI === 'tarde' ? '#FFF1C9' : '#FFF8DC'; g.beginPath(); g.arc(w * .585, h * .41, 11, 0, 7); g.fill(); if (CI === 'noche') for (let i = 0; i < 40; i++) g.fillRect((i * 97) % w, (i * 53) % (h * .48), 1.6, 1.6); g.fillStyle = CI === 'noche' ? '#1B2858' : CI === 'tarde' ? '#C98BA4' : '#A7CDE8'; for (const [x, r] of [[.36, 46], [.47, 30], [.68, 40]]) { g.beginPath(); g.ellipse(w * x, h * .56, r * 1.6, r * .7, 0, PI, 0); g.fill(); } const m = g.createLinearGradient(0, h * .56, 0, h); m.addColorStop(0, CC[3]); m.addColorStop(1, CC[2]); g.fillStyle = m; g.fillRect(0, h * .56, w, h); }) })); fondo.position.set(VX, 3, -3); S.add(fondo);
    const agua = Z.junta(K => { K.Q(6, .6, .96, CC[2], VX, 2.1, -2.3); for (let i = 0; i < 10; i++) K.B(.16 + (i % 3) * .07, .008, .02, CC[3], VX - 1.1 + (i * .37) % 2.2, 2.7, -2.02 - (i % 4) * .17, { r: .003 }); }); agua.children.forEach(m => { m.castShadow = false; m.material = mats.z; }); S.add(agua);
    const OB = OBJ.find(o => o.k === 'barco'); let barco = null; const armaBarco = (D) => { tira(barco); barco = Z.junta(K => { if (OB.nave) return OB.nave(K, D, CONT);
      K.pon((() => { const s = new T.Shape(); s.moveTo(-.68, 0); s.lineTo(.56, 0); s.quadraticCurveTo(.7, .1, .78, .25); s.lineTo(-.74, .22); s.closePath(); return new T.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelThickness: .03, bevelSize: .02, bevelSegments: 3 }).translate(0, 0, -.1); })(), '#E8535F', 0, 0, 0, { m: 'p' }); K.B(1.34, .03, .24, CREMA, -.02, .215, 0, { r: .01 }); K.B(.2, .32, .2, '#FFFFFF', -.58, .23, 0, { r: .02, m: 'p' }); K.B(.205, .05, .205, '#3A5FA0', -.575, .44, 0, { r: .01, m: 'v' }); K.C(.035, .04, .12, '#3D63C9', -.6, .55, 0, { n: 20 });
      const C = D.carga, cols = 7; C.slice(0, 21).forEach((c, i) => K.B(.145, .1, .19, CONT[c], -.38 + (i % cols) * .152, .245 + (i / cols | 0) * .104, 0, { r: .01, m: 'p' }));
    }); barco.children.forEach(m => { m.castShadow = m.receiveShadow = false; }); barco.position.set(VX + .02, 2.66, -2.12); barco.scale.setScalar(1.02); S.add(barco); };

    const G = {}, TC = new Map(); for (const o of OBJ) { const g = G[o.k] = new T.Group(); g.position.set(...o.p); g.rotation.y = o.ry || 0; const t = new T.Mesh(new T.BoxGeometry(...o.h.slice(0, 3)), new T.MeshBasicMaterial()); t.position.y = o.h[3]; t.visible = false; t.o = o; g.add(t); TC.set(o.k, t); S.add(g); }
    const cri = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false })), cri2 = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false })); cri.scale.set(1.12, 1.17, 1); cri.position.set(-.3, .96, 0); cri.visible = cri2.visible = false; cri2.scale.set(.78, .81, 1); cri2.position.set(0, .72, .04); G.camion.add(cri); G.cargas.add(cri2);
    const imagen = (src) => new Promise(si => { const i = new Image(); i.onload = () => si(i); i.onerror = () => si(null); i.src = src; }), deSvg = (s, w, h) => 'data:image/svg+xml,' + encodeURIComponent(s.replace(/<svg /, `<svg ${/xmlns=/.test(s) ? '' : 'xmlns="http://www.w3.org/2000/svg" '}width="${w}" height="${h}" `));
    const visto = {}; let vida = true, ulD = null;
    const datos = async (D) => {
      ulD = D; if (cerca) tarjeta(cerca, D);
      const q = (k, v) => { const j = JSON.stringify(v); if (visto[k] === j) return false; visto[k] = j; return true; }; let cambio = false;
      if (q('_b', D.carga)) { armaBarco(D); cambio = true; }
      if (q('_c', D.cria)) { const im = await imagen(deSvg(D.cria.replace(/<ellipse cx="48" cy="94"[^>]*\/>/, ''), 576, 600)); if (!vida) return; if (im) for (const s of [cri, cri2]) { s.material.map?.dispose(); s.material.map = lona(576, 600, g => g.drawImage(im, 0, 0, 576, 600)); s.material.needsUpdate = true; s.visible = true; } cambio = true; }
      for (const o of OBJ) if (q(o.k, o.v(D))) { if (o.k === 'foto') { const d = X.dibujo(D.foto); D = { ...D, im: D.img ? await imagen(D.img) : d ? await imagen(deSvg(d, 512, 512)) : null }; if (!vida) return; } if (o.ic) { const ims = await Promise.all(D.iconos.map(t => imagen(deSvg(t.replace(/currentColor/g, '#1E2026'), 192, 192)))); D = { ...D, ims }; if (!vida) return; } const g = G[o.k]; tira(g.m); g.m = Z.junta(K => o.arma(K, D)); if (o.y) g.m.position.y = o.y; g.add(g.m); if (o.k === 'camion') cri.position.y = /^N1..[02]/.test(D.camion) ? .91 : .98; cambio = true; }
      if (cambio) { R.shadowMap.needsUpdate = true; pide(); }
    };

    /* cámara. ojo: [x, y, z del punto que mira, giro, caída]. mezcla: 0 en casa, donde cabe todo el cuarto entre el encabezado y el menú; 1 junto a un objeto, a lejos2 */
    const CASA = [0, 1.58, 0, 0, .4], ojo = [...CASA]; let de = null, a = null, t0 = 0, dur = 0, listo = null, gx = 0, gy = 0, vx = 0, w = 0, h = 0, to = 0, sh = 0, raf = 0, tA = 0, quieto = 0, mirando = 0, cl = null, lentos = 0, cuadros = 0;
    const suave = (t) => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
    const mide = () => { if (!cl) return; const r = caja.getBoundingClientRect(); if (!r.width || !r.height) return; const e = cl.querySelector('.cua-h').getBoundingClientRect(), n = document.querySelector('#tabs').getBoundingClientRect(); const o = [r.width, r.height, e.bottom - r.top, (n.height ? n.top : r.bottom) - e.bottom]; if (o.join() === [w, h, to, sh].join()) return; [w, h, to, sh] = o; sh = Math.max(200, sh); midN(); R.setSize(w, h, false); cuadro(performance.now()); };
    // de cerca no estorba el encabezado: el objeto se acomoda entre la orilla de arriba y su tarjeta
    let cerca = null, toN = 0, shN = 1, ng = 0, nc = 0, nz = 1, vn = 0, hz = 1; const midN = () => { const r = caja.getBoundingClientRect(), t = cl?.querySelector('.cua-i'), b = t && !t.hidden ? t.getBoundingClientRect().top - r.top : h * .74; toN = Math.max(16, parseFloat(getComputedStyle(cl).getPropertyValue('--arriba')) || 0); shN = Math.max(160, b - toN - 8); };
    const coloca = () => {
      const t = Math.tan(PI / 12), dc = Math.max(5.95 / 2 / t, 3.72 / 2 / (t * w / sh)) / hz, mz = lim(mezcla, 0, 1), dd = dc + (lejos2 * nz - dc) * mz, y0 = to + (toN - to) * mz, sx = sh + (shN - sh) * mz;
      const gi = ojo[3] + gx * (1 - mz) + ng * mz, ca = lim(ojo[4] + gy * (1 - mz) + nc * mz, -.12, 1.35), c = Math.cos(ca); cam.position.set(ojo[0] + Math.sin(gi) * c * dd, ojo[1] + Math.sin(ca) * dd, ojo[2] + Math.cos(gi) * c * dd); cam.lookAt(ojo[0], ojo[1], ojo[2]); cam.aspect = w / sx; cam.setViewOffset(w, sx, 0, -y0, w, h); cam.updateMatrixWorld();
    };
    let mezcla = 0, lejos2 = 6, m0 = 0, m1 = 0, l0 = 6, l1 = 6;
    const p3 = new T.Vector3(), sigue = () => { if (!cl) return; const L = cl.querySelectorAll('[data-cua]'), op = lim(1 - mezcla * 3, 0, 1); cl.querySelector('.cua-l').style.opacity = op; if (!op) return; OBJ.forEach((o, i) => { p3.set(o.p[0], o.p[1] + o.l[0], o.p[2] + o.l[1]).project(cam); const x = (p3.x + 1) / 2 * w, y = (1 - p3.y) / 2 * h, b = L[i]; if (!b) return; const an = b.offsetWidth ? (b._w ||= b.offsetWidth) : 44; b.style.transform = `translate(${lim(x - an / 2, 6, w - an - 6).toFixed(1)}px,${(y - 13).toFixed(1)}px)`; }); };
    const pide = () => { if (!raf && vida && cl) raf = requestAnimationFrame(cuadro); };
    const cuadro = (t) => {
      cancelAnimationFrame(raf); raf = 0; if (!vida || !cl) return; if (!caja.isConnected) { cl = null; return; } const tapado = document.hidden || caja.offsetParent === null; if (tapado) { mirando ||= setTimeout(() => { mirando = 0; pide(); }, 500); return; }
      const real = t - (tA || t - 16), dt = Math.min(.05, Math.max(0, real / 1000)); tA = t; let mas = false;
      if (cuadros < 60 && ++cuadros > 10 && real > 45 && real < 400 && ++lentos === 8 && R.getPixelRatio() > 1.3) { R.setPixelRatio(1.3); R.setSize(w, h, false); }
      if (a) { const k = dur ? lim((t - t0) / dur, 0, 1) : 1, e = suave(k); for (let i = 0; i < 5; i++) ojo[i] = de[i] + (a[i] - de[i]) * e; mezcla = m0 + (m1 - m0) * e; lejos2 = l0 + (l1 - l0) * e; mas = true; if (k >= 1) { a = null; const f = listo; listo = null; f?.(); } }
      if (dedo === null) { if (Math.abs(vx) > .01) { gx = lim(gx + vx * dt, -GH, GH); vx *= Math.exp(-dt * 5); mas = true; } if (Math.abs(gy) > .001) { gy *= Math.exp(-dt * 4); mas = true; } if (Math.abs(vn) > .01) { ng = lim(ng + vn * dt, -GN, GN); vn *= Math.exp(-dt * 4); mas = true; } if (hz !== 1) { hz = Math.abs(hz - 1) < .004 ? 1 : 1 + (hz - 1) * Math.exp(-dt * 7); mas = true; } }
      { let m2 = false; for (const o of OBJ) { const g = G[o.k], q = cerca && cerca !== o && TAPA(cerca).includes(o.k) ? 0 : 1, v = g.userData.v ?? 1; if (v === q) continue; const n = calm.matches || Math.abs(q - v) < .02 ? q : v + (q - v) * (1 - Math.exp(-dt * 11)); g.userData.v = n; g.visible = n > .02; g.scale.setScalar(Math.max(.02, n)); m2 = true; } if (m2) { R.shadowMap.needsUpdate = true; mas = true; } }
      if (cerca?.vive && G[cerca.k].m && !calm.matches) { cerca.vive(G[cerca.k].m, t / 1000, ulD); mas = t - quieto < 90000 || mas; }
      const baila = !calm.matches && t - quieto < 30000; if (baila) { mas = true; if (barco) { barco.position.y = 2.66 + Math.sin(t / 900) * .014; barco.rotation.z = Math.sin(t / 1300) * .018; } }
      coloca(); R.render(S, cam); sigue(); if (mas) pide();
    };
    const mueve = (q, ms, mz, lej) => new Promise(si => { listo?.(); listo = si; de = [...ojo]; a = q; m0 = mezcla; m1 = mz; l0 = lejos2; l1 = lej || lejos2; if (m0 < .02 && lej) l0 = lej; t0 = performance.now(); dur = calm.matches ? 0 : ms; quieto = t0; pide(); setTimeout(() => { if (listo === si) { listo = null; si(); } }, ms + 600); });
    // lo que está en medio se encoge mientras ves algo de atrás
    const TAPA = (o) => o.p[2] < -.5 ? ['camion', 'pasaporte', 'cargas'] : o.k === 'camion' ? ['pasaporte', 'cargas'] : [];
    const GH = .42, GN = .8;
    // al salir, el giro de cerca se pasa al de casa para que la cámara no brinque
    const casa = () => { const k = cerca?.k; cerca = null; tarjeta(null, ulD, document.activeElement?.closest?.('.cua-i') ? k : ''); nz = lim(nz, .5, 1.4); vn = 0; return mueve([...CASA], 680, 0); };
    const reinicia = () => { cerca = null; a = null; listo?.(); listo = null; Object.assign(ojo, CASA); for (const k in G) { G[k].userData.v = 1; G[k].visible = true; G[k].scale.setScalar(1); } R.shadowMap.needsUpdate = true; mezcla = gx = gy = ng = nc = vn = vx = 0; nz = hz = 1; };
    const ve = (o) => {
      const r = o.ry || 0, x = o.p[0] + o.f[0], y = o.p[1] + o.f[1], z = o.p[2] + o.f[2], t = Math.tan(PI / 12), foco = !!document.activeElement?.closest?.('.cua'); if (cerca) { ojo[3] += ng; ojo[4] += nc; } cerca = o; ng = nc = vn = vx = 0; const ln = lejos2 * nz; nz = 1; lejos2 = ln; tarjeta(o, ulD, foco); midN();
      const an = o.f[3] * 1.04, al = o.f[4] || an, d = Math.max(an / 2 / (t * w / shN), al * 1.08 / 2 / t) + .3; return mueve([x, y, z, o.f[5] ?? r * .5, o.f[6] ?? (y > 1.2 ? .1 : .3)], 680, 1, d);
    };

    /* dedos: uno gira, dos acercan, tocar lleva al objeto. En casa, abrir los dedos sobre algo te lleva ahí; de cerca, cerrarlos te regresa */
    let dedo = null, d0 = null, ul = null, pz = null; const dd2 = new Map(), ray = new T.Raycaster(), v2 = new T.Vector2();
    const enQue = (x, y) => { const r = caja.getBoundingClientRect(); v2.set((x - r.left) / w * 2 - 1, 1 - (y - r.top) / h * 2); ray.setFromCamera(v2, cam); const L = [...TC.values()]; L.forEach(m => { m.visible = true; }); const q = ray.intersectObjects(L, false)[0]; L.forEach(m => { m.visible = false; }); return q?.object.o; };
    const abertura = () => { const [p, q] = [...dd2.values()]; return Math.max(24, Math.hypot(p[0] - q[0], p[1] - q[1])); };
    caja.onpointerdown = (e) => { try { caja.setPointerCapture(e.pointerId); } catch { /* igual sirve */ } dd2.set(e.pointerId, [e.clientX, e.clientY]); quieto = performance.now(); if (dd2.size === 2) { const [p, q] = [...dd2.values()]; pz = { d: abertura(), z: cerca ? nz : hz, o: cerca ? null : enQue((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) }; dedo = null; vn = vx = 0; return; } if (dd2.size > 2 || a) return; dedo = e.pointerId; d0 = [e.clientX, e.clientY, e.timeStamp, 0]; ul = [e.clientX, e.clientY, e.timeStamp]; vx = vn = 0; };
    caja.onpointermove = (e) => {
      if (dd2.has(e.pointerId)) dd2.set(e.pointerId, [e.clientX, e.clientY]); quieto = performance.now();
      if (pz) { if (dd2.size < 2 || a) return; const k = abertura() / pz.d; if (cerca) nz = lim(pz.z / k, .42, 1.55); else hz = lim(pz.z * k, .92, 1.6); return pide(); }
      if (e.pointerId !== dedo) return; d0[3] = Math.max(d0[3], Math.hypot(e.clientX - d0[0], e.clientY - d0[1])); if (d0[3] < 7) return; const k = (cerca ? 2.6 : 1.3) / Math.max(300, w), dx = (e.clientX - ul[0]) * k, dy = (e.clientY - ul[1]) * k, dt = Math.max(8, e.timeStamp - ul[2]) / 1000;
      if (cerca) { ng = lim(ng - dx, -GN, GN); nc = lim(nc + dy * .8, -.3, .75); vn = vn * .5 - dx / dt * .5; } else { gx = lim(gx - dx, -GH, GH); gy = lim(gy + dy * .5, -.1, .2); vx = vx * .5 - dx / dt * .5; } ul = [e.clientX, e.clientY, e.timeStamp]; pide();
    };
    caja.onpointerup = (e) => {
      dd2.delete(e.pointerId); quieto = performance.now(); if (pz) { if (dd2.size) return; const q = pz; pz = null; if (cerca) { if (nz > 1.3) casa(); } else if (hz > 1.2 && q.o) { hz = 1; abre(q.o.k); } return pide(); }
      if (e.pointerId !== dedo) return; dedo = null; if (e.timeStamp - ul[2] > 90 || calm.matches) vx = vn = 0; pide(); if (d0[3] > 8 || e.timeStamp - d0[2] > 700) return; vx = vn = 0; const o = enQue(e.clientX, e.clientY); if (o) abre(o.k); else if (cerca) casa();
    };
    caja.onpointercancel = (e) => { dd2.delete(e.pointerId); if (!dd2.size) pz = null; if (e.pointerId === dedo) { dedo = null; vx = vn = 0; } pide(); };
    caja.onwheel = (e) => { e.preventDefault(); if (cerca && !a) { nz = lim(nz + e.deltaY * .0012, .42, 1.3); quieto = performance.now(); pide(); } };
    lz.addEventListener('webglcontextlost', (e) => { if (!vida) return; e.preventDefault(); falla(); }); const obs = new ResizeObserver(() => mide()); obs.observe(caja); const ojoV = () => { if (!document.hidden) { quieto = performance.now(); pide(); } }; document.addEventListener('visibilitychange', ojoV);
    return {
      tema: N + CI, datos, ve, casa, reinicia, get cerca() { return cerca; }, grupo: (k) => G[k], gira: (g, c, z) => { ng = g; nc = c; nz = z || 1; pide(); }, monta: (c) => { cl = c; c.querySelector('.cua-c').replaceWith(caja); c.classList.add('lista'); quieto = performance.now(); w = 0; if (cerca) tarjeta(cerca, ulD); mide(); pide(); },
      entra: () => { if (calm.matches) return; cl?.classList.remove('lista'); ojo[1] += .5; ojo[3] = -.16; mezcla = 0; mueve([...CASA], 1300, 0); },
      libera: () => { vida = false; clearTimeout(mirando); cancelAnimationFrame(raf); obs.disconnect(); document.removeEventListener('visibilitychange', ojoV); S.traverse(e => { e.geometry?.dispose(); if (e.material) { e.material.map?.dispose(); e.material.dispose(); } }); env.dispose(); R.dispose(); R.forceContextLoss?.(); caja.remove(); },
      get info() { return { lla: R.info.render.calls, tri: R.info.render.triangles, geo: R.info.memory.geometries, tex: R.info.memory.textures, mezcla, raf: !!raf, gx }; }
    };
  };
  const revisa = () => { if (E && E.tema !== oscuro() + cielo()) suelta(); }; // cambió el tema o la hora: se arma otra vez
  return { usa, pinta: (D) => { revisa(); return pinta(D); }, conecta, fuera, abre, suelta, cosa: (k, o) => Object.assign(OBJ.find(x => x.k === k), o), get E() { return E; }, get info() { return E?.info || null; }, get sin() { return sin; } };
})();
