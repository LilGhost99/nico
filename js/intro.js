/* La intro: un mundo que se desliza con el dedo. La carga camina de la fábrica a la tienda mientras pasa un día completo,
   y en cada parada una tarjeta explica una parte de Nico con un ejemplo que se mueve.
   INTRO(caja, {prod, nombre, curso, desde, alMover}) → {sig(), atras(), fin()}. sig y atras dicen false si ya no hay a dónde ir.
   El mundo mide 360 por parada; el piso está en y=318 de 400. */
const escIntro = (s) => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
window.INTRO = (caja, { prod, nombre, curso, unidades, codigo, desde, alMover }) => {
  const calm = A.calm.matches, N = 5, lim = (x, a, b) => Math.max(a, Math.min(b, x)), us = curso === 'us';
  const RUMBO = ['Fábrica', 'Puerto', 'Alta mar', 'Aduana', 'Tu tienda'];
  const TX = [
    ['Primero te explico', 'Cada tema empieza de cero, con palabras sencillas y un ejemplo. Luego te pregunto. ¿No quedó claro? Te lo cuento de otra forma.'],
    ['Cada unidad es una parada', `Son ${unidades.length} lugares, y en cada uno haces 7 lecciones. Una lección te toma unos cinco minutos.`],
    ['Cada examen sube un contenedor', `Al final de la unidad hay un examen. Lo pasas con 80% y ${nombre} avanza a la siguiente parada.`],
    ['Practicas como en el trabajo', us ? 'En Casos calculas cuánto cuesta importar. En Repaso regresa lo que ya casi se te olvida.' : 'En Casos llenas pedimentos y resuelves problemas. En Repaso regresa lo que ya casi se te olvida.'],
    ['Un poco cada día', 'Practica diario y sube tu racha. También puedes retar a tus amigos: las mismas 10 preguntas para todos.']
  ];
  const cont = (x, y, c, w = 52, h = 26) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/><path d="M${x + 8} ${y + 5}v${h - 10}m9-${h - 10}v${h - 10}m9-${h - 10}v${h - 10}m9-${h - 10}v${h - 10}m9-${h - 10}v${h - 10}" stroke="#0A1B4D" stroke-opacity=".22" stroke-width="3"/></g>`;
  const letrero = (x, y, w, t, f = '#1E2026', c = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="24" rx="8" fill="${f}"/><text x="${x + w / 2}" y="${y + 17}" text-anchor="middle" font-size="13" font-weight="800" fill="${c}">${t}</text>`;
  const mundo = `<svg class="tierra" viewBox="-260 0 2320 400" aria-hidden="true">
    <path d="M-260 318H606v82H-260z" fill="#EFC98F"/><path d="M-260 318H606v10H-260z" fill="#FBE3B6"/>
    <path d="M1194 318H2060v82H1194z" fill="#EFC98F"/><path d="M1194 318H2060v10H1194z" fill="#FBE3B6"/>
    <g fill="#5FB88F"><circle cx="-60" cy="300" r="26"/><circle cx="-24" cy="306" r="20"/><circle cx="1452" cy="302" r="22"/><circle cx="1478" cy="308" r="16"/><circle cx="1800" cy="300" r="26"/><circle cx="1836" cy="306" r="20"/></g><path d="M-90 318H20zM1424 318h76zM1770 318h90z" stroke="#5FB88F" stroke-width="2"/>
    <!-- fábrica -->
    <path d="M262 96h26v100h-26z" fill="#D9693A"/><path d="M262 108h26v12h-26zM262 132h26v12h-26z" fill="#fff"/><g class="humo2" fill="#fff"><circle cx="276" cy="82" r="10"/><circle cx="286" cy="62" r="14"/><circle cx="300" cy="38" r="18"/></g>
    <path d="M40 318V150l66 38v-38l66 38v-38l66 38v-38l82 38v130z" fill="#FF9A62"/><path d="M40 188h280v10H40z" fill="#E67F48"/>
    <path d="M54 206h40v20H54zM104 206h22v20h-22zM236 206h34v20h-34zM280 206h28v20h-28z" fill="#FFE9C7"/><path d="M134 236h92v82h-92z" rx="6" fill="#B4532A"/><path d="M134 236h92v12h-92z" fill="#8F3F1D"/>
    ${letrero(48, 244, 76, 'FÁBRICA')}<path d="M252 292h34v26h-34z" fill="#C98A4B"/><path d="M288 286h40v32h-40z" fill="#DBA064"/><path d="M302 286h12v32h-12z" fill="#B97838"/><path d="M262 266h36v26h-36z" fill="#E0AC74"/><path d="M275 266h10v26h-10z" fill="#B97838"/>
    <path d="M330 340h150" stroke="#fff" stroke-width="5" stroke-dasharray="22 18" stroke-linecap="round"/>
    <!-- puerto -->
    ${cont(352, 292, '#83D2B6')}${cont(352, 264, '#FFCF66')}${cont(362, 236, '#A9ABFF')}
    <path d="M428 118h16v200h-16zM484 118h16v200h-16z" fill="#F0567A"/><path d="M428 210h72v10h-72zM432 214l60-90M432 124l60 90" stroke="#C93A5E" stroke-width="5" fill="none"/><path d="M400 104h380v16H400z" fill="#F0567A"/><path d="M464 60l-60 46M464 60l300 46M464 60v46" stroke="#C93A5E" stroke-width="5" fill="none"/><path d="M400 120h34v26h-34z" fill="#1E2B66"/>
    <g class="cuelgue"><path d="M690 120v54M670 188l20-14 20 14" stroke="#1E2026" stroke-width="3" fill="none"/>${cont(664, 188, '#FF93A4')}</g>${letrero(426, 262, 76, 'PUERTO')}
    <path d="M560 308h14v10h-14zM584 308h14v10h-14z" fill="#1E2026"/>
    <!-- mar -->
    <path d="M606 326H1194v74H606z" fill="#3B82E6"/><g class="ballena"><path d="M1056 330q2-22-4-34-18 0-24-14 18-4 26 8 6-14 24-10-4 16-18 16-4 14 4 34z" fill="#1E2B66"/></g>
    <!-- aduana -->
    <path d="M1204 176l108-46 108 46z" fill="#fff"/><path d="M1204 176h216v30h-216z" fill="#E4E7F5"/><path d="M1214 206h196v112h-196z" fill="#F7F5FF"/><text x="1312" y="198" text-anchor="middle" font-size="19" font-weight="800" letter-spacing="4" fill="#1E2B66">ADUANA</text><circle cx="1312" cy="158" r="9" fill="#A9ABFF"/>
    <path d="M1222 206h16v112h-16zM1262 206h16v112h-16zM1302 206h16v112h-16zM1342 206h16v112h-16zM1386 206h16v112h-16z" fill="#CFCBF2"/><path d="M1200 312h224v6h-224z" fill="#B7B2E4"/>
    <path d="M1342 270h6v48h-6z" fill="#1E2026"/><rect x="1330" y="216" width="30" height="56" rx="10" fill="#1E2026"/><circle class="lr" cx="1345" cy="231" r="9"/><circle class="lv" cx="1345" cy="256" r="9"/>
    <!-- tienda -->
    <path d="M1500 200h240v118h-240z" fill="#FFF1D6"/><path d="M1500 190h240v16h-240z" fill="#D9455F"/><path d="M1574 246h92v72h-92z" fill="#8A4B2A"/><path d="M1514 250h50v44h-50zM1676 250h50v44h-50z" fill="#9CC9F5"/><path d="M1508 294h62v8h-62zM1670 294h62v8h-62z" fill="#D9A35C"/>
    ${[...Array(8)].map((_, i) => `<path d="M${1492 + i * 32} 206h32v22a16 14 0 0 1-32 0z" fill="${i % 2 ? '#fff' : '#F0567A'}"/>`).join('')}${letrero(1560, 160, 120, 'TU TIENDA', '#1E2B66', '#FFCF66')}
    <path d="M1470 92q150 46 300 0" fill="none" stroke="#1E2026" stroke-width="2"/>${[0, 1, 2, 3, 4, 5, 6].map(i => { const x = 1488 + i * 40, y = 97 + [0, 9, 15, 17, 15, 9, 0][i]; return `<path d="M${x} ${y}h26v20l-6.500 6-6.500-6-6.500 6-6.500-6z" fill="${['#FF93A4', '#83D2B6', '#FFCF66', '#A9ABFF'][i % 4]}"/>`; }).join('')}
    <path d="M1776 180h8v138h-8z" fill="#1E2026"/><path d="M1764 160h32l-6 24h-20z" fill="#1E2026"/>
  </svg><i class="tinte"></i><svg class="luces" viewBox="-260 0 2320 400" aria-hidden="true"><circle cx="1780" cy="178" r="62" fill="#FFE08A" opacity=".28"/><circle cx="1780" cy="176" r="12" fill="#FFE9A8"/><path d="M1514 250h50v44h-50zM1676 250h50v44h-50z" fill="#FFE08A"/><path d="M1490 318l26-24h48l26 24zM1650 318l26-24h50l26 24z" fill="#FFE08A" opacity=".35"/><rect x="1560" y="160" width="120" height="24" rx="8" fill="#1E2B66"/><text x="1620" y="177" text-anchor="middle" font-size="13" font-weight="800" fill="#FFE08A">TU TIENDA</text></svg>`;
  const lejos = `<svg viewBox="-160 0 1240 400" aria-hidden="true"><path d="M-160 330V262q70-60 150-20 60-70 150-24 70-80 170-6 70-56 150-4 80-74 170-10 70-52 150-8 80-60 160-6 70-40 140 0v146z" fill="#2B4FA8" opacity=".2"/><path d="M716 236v-98l12-22 12 22v98z" fill="#2B4FA8" opacity=".26"/></svg>`;
  const nube = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M10 40a18 18 0 0 1 4-35 26 26 0 0 1 48-3 20 20 0 0 1 14 38z" fill="#fff"/></g>`;
  const barco = `<svg viewBox="0 0 260 130" aria-hidden="true"><path d="M20 18h30v44H20z" fill="#fff"/><path d="M14 14h42v8H14z" fill="#E4E7EE"/><path d="M26 28h7v8h-7zM38 28h7v8h-7z" fill="#4C8DF0"/><path d="M30 0h10v14H30z" fill="#FF93A4"/>${cont(184, 36, '#83D2B6')}<g class="caja2">${cont(184, 9, '#FFA568')}</g><path d="M4 62h252q-4 38-30 60H36Q8 104 4 62z" fill="#1E2B66"/><path d="M4 62h252l-2 10H6z" fill="#33459B"/><path d="M22 104h216q-6 10-14 18H38q-10-8-16-18z" fill="#D9455F"/><text x="60" y="92" font-size="15" font-weight="800" letter-spacing="3" fill="#fff">NICO</text></svg>`;
  caja.innerHTML = `<div class="esce" role="group" aria-label="Recorrido de ${escIntro(nombre)}. Desliza o usa Siguiente"><i class="cie c0"></i>${[1, 2, 3, 4].map(i => `<i class="cie c${i}"></i>`).join('')}
    <svg class="estre" viewBox="0 0 360 200" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${[[30, 40], [80, 90], [120, 30], [170, 70], [220, 24], [262, 98], [310, 50], [340, 120], [54, 140], [200, 130]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.2 + i % 3 * .6}" fill="#fff"/>`).join('')}</svg><i class="sol"></i><i class="luna"></i>
    <div class="capa nubes"><svg viewBox="0 0 640 160" aria-hidden="true">${nube(30, 30, 1)}${nube(210, 84, .7)}${nube(330, 20, .9)}${nube(520, 70, .8)}</svg></div><div class="capa lejos">${lejos}</div><div class="capa mundo">${mundo}</div>
    <div class="capa nave"><div>${barco}</div></div><div class="capa perso"><div class="pj">${PRODUCTOS.dibuja(prod, 0)}</div></div>
    <div class="capa frente"><svg viewBox="600 330 600 70" aria-hidden="true"><clipPath id="marc"><path d="M606 300H1194V400H606z"/></clipPath><g clip-path="url(#marc)"><path class="o1" d="M540 348q15-8 30 0${'t30 0'.repeat(23)}V400H540z" fill="#5A9BF2"/><path class="o2" d="M520 364q20-8 40 0${'t40 0'.repeat(18)}V400H520z" fill="#2F6FD0"/></g></svg></div>
    <div class="isla" aria-hidden="true"><div class="den2"></div></div></div>
    <div class="dichos">${TX.map(([h, t], i) => `<div data-d="${i}"><h1>${h}</h1><p>${escIntro(t)}</p></div>`).join('')}</div>`;
  const E = caja.querySelector('.esce'), q = (s) => caja.querySelector(s), isla = q('.isla'), den = q('.den2'), pj = q('.pj');
  const capas = { nubes: [q('.nubes'), .2], lejos: [q('.lejos'), .4], mundo: [q('.mundo'), 1], frente: [q('.frente'), 1] }, cie = [...caja.querySelectorAll('.cie')], nave = q('.nave'), perso = q('.perso'), sol = q('.sol'), luna = q('.luna'), estre = q('.estre'), tinte = q('.tinte'), luces = q('.luces');
  let p = 0, v = 0, meta = 0, parada = -1, u = 1, W = 360, raf = 0, antes = 0, dedo = null, etapa = 0, relojes = [], vivo = true;

  /* --- pintar el mundo en la posición p --- */
  const pinta = () => {
    const cam = 180 + 360 * p, mv = (x) => W / 2 - x * u;
    capas.nubes[0].style.transform = `translate3d(${mv(180 + 72 * p) + 60 * u}px,0,0)`;
    capas.lejos[0].style.transform = `translate3d(${mv(180 + 144 * p) - 160 * u}px,0,0)`;
    capas.mundo[0].style.transform = `translate3d(${mv(cam) - 260 * u}px,0,0)`;
    capas.frente[0].style.transform = `translate3d(${mv(cam) + 600 * u}px,0,0)`;
    const bx = 180 + 360 * lim(p, 1.5, 2.5); nave.style.transform = `translate3d(${W / 2 + (bx - cam - 130) * u}px,0,0)`;
    // brinca del muelle al barco y del barco a tierra; en tierra da pasitos mientras avanza
    const sube = lim((p - 1.12) / .38, 0, 1), baja = lim((p - 2.5) / .38, 0, 1), sal = Math.sin(Math.PI * sube) + Math.sin(Math.PI * baja), abordo = sube - baja, ritmo = Math.min(1, Math.abs(v) / 1.6) * (abordo || sal > .01 ? 0 : 1);
    const y = 16 * abordo + 84 * sal + Math.abs(Math.sin(p * Math.PI * 5)) * 14 * ritmo, gira = lim(v * 5, -12, 12) + (sal > .01 ? (sube < 1 ? 14 : -10) * sal : 0);
    perso.style.transform = `translate3d(${W / 2 - 48 * u}px,${-y * u}px,0) rotate(${gira}deg)`;
    cie.forEach((c, i) => { if (i) c.style.opacity = lim(p - i + 1, 0, 1); });
    const noche = lim(p - 3, 0, 1); estre.style.opacity = noche; luces.style.opacity = lim((p - 3.4) / .5, 0, 1); tinte.style.opacity = noche * .42;
    sol.style.transform = `translate3d(${(284 - p * 34) * W / 360}px,${(p < 1 ? 96 - 46 * p : 50 + 86 * (p - 1) ** 1.25) * u}px,0)`; luna.style.transform = `translate3d(${W * .9}px,${(-90 + 126 * noche) * u}px,0)`;
    E.classList.toggle('mar', p > 1.6 && p < 2.4);
    const e = p < 1.45 ? 0 : p < 2.9 ? 1 : p < 3.8 ? (E.classList.contains('verde') || p > 3.2 ? 2 : 1) : 3; if (e !== etapa) { etapa = e; pj.innerHTML = PRODUCTOS.dibuja(prod, e); A.brinca(pj); }
  };

  /* --- resorte: se puede agarrar a medio camino --- */
  const cuadro = (t) => {
    if (!vivo) return; const dt = Math.min(.032, (t - antes) / 1000 || .016); antes = t;
    if (!dedo) for (let i = 0; i < 2; i++) { const h = dt / 2; v += (-95 * (p - meta) - 15.5 * v) * h; p += v * h; }
    if (!dedo && Math.abs(v) < .004 && Math.abs(p - meta) < .0008) { p = meta; v = 0; pinta(); raf = 0; return llega(); }
    pinta(); if (!dedo && Math.abs(p - meta) < .06 && Math.abs(v) < .9) llega(); raf = requestAnimationFrame(cuadro);
  };
  const anda = () => { if (calm) { p = meta; v = 0; pinta(); return llega(); } if (!raf) { antes = performance.now(); raf = requestAnimationFrame(cuadro); } };

  /* --- la tarjeta: se encoge al viajar y se abre con el ejemplo al llegar --- */
  const luego = (ms, f) => { if (calm) return f(); relojes.push(setTimeout(() => vivo && f(), ms)); }, para = () => { relojes.forEach(clearTimeout); relojes = []; };
  const mide = () => { const w = den.offsetWidth, h = den.offsetHeight; isla.style.width = w + 'px'; isla.style.height = h + 'px'; };
  const pon = (html, cls) => { den.className = 'den2 ' + cls; den.innerHTML = html; mide(); A.go(den, [{ opacity: 0, filter: 'blur(10px)', transform: 'scale(.92)' }, { opacity: 1, filter: 'none', transform: 'none' }], { duration: 340, delay: 60, fill: 'backwards' }); };
  const compacta = (i) => pon(`<span class="punto2"></span><b>${RUMBO[i]}</b>`, 'chica');
  const pal = (t) => t.split(' ').map((w, i) => `<span class="pal" style="--i:${i}">${w}</span>`).join(' '), $d = (s) => den.querySelector(s), $$d = (s) => [...den.querySelectorAll(s)];
  const ESCENAS = [
    () => { pon(`<p>${pal(us ? 'Duty es el impuesto que se paga por importar.' : 'Arancel es el impuesto que se paga por traer algo de fuera.')}</p><div class="preg" hidden><small>¿Quién lo paga?</small><div><span>Quien vende</span><span class="si2">Quien importa</span></div><i class="dedo2"></i></div>`, 'clase2');
      luego(1700, () => { $d('.preg').hidden = false; mide(); A.go($d('.preg'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380 }); });
      luego(2500, () => $d('.preg').classList.add('va')); luego(3250, () => { $d('.si2').classList.add('ok2'); $d('.si2').innerHTML = `${D.ic.ok}Quien importa`; A.brinca($d('.si2')); }); },
    () => { const f = (i) => `<div class="lug"><span>${escIntro(unidades[i].place)}</span><small>${i + 1} de ${unidades.length}</small></div>`; pon(`<div class="lugs">${f(0)}</div><div class="siete">${'<i></i>'.repeat(7)}</div><small class="pie2">7 lecciones cortas</small>`, 'para2');
      $$d('.siete i').forEach((e, i) => luego(500 + i * 230, () => e.classList.add('on'))); luego(2350, () => { $d('.pie2').textContent = 'Parada lista. Sigue la próxima.'; }); luego(2900, () => { $d('.lugs').innerHTML = f(1); A.go($d('.lug'), [{ transform: 'translateY(22px)', opacity: 0, filter: 'blur(6px)' }, { transform: 'none', opacity: 1, filter: 'none' }], { duration: 420 }); if (!calm) { $$d('.siete i').forEach(e => e.classList.remove('on')); $d('.pie2').textContent = '7 lecciones cortas'; } }); },
    () => { E.classList.remove('cargado'); pon(`<svg class="aro" viewBox="0 0 64 64"><circle cx="32" cy="32" r="27"/><circle class="lleno" cx="32" cy="32" r="27" pathLength="100"/></svg><div><b class="num2">0%</b><small class="pie2">Examen de la unidad</small></div>`, 'nota2');
      luego(350, () => { $d('.lleno').style.strokeDashoffset = 10; const t0 = performance.now(), paso = () => { const e = $d('.num2'); if (!e || !vivo) return; const k = calm ? 1 : Math.min(1, (performance.now() - t0) / 1100); e.textContent = Math.round(90 * (1 - (1 - k) ** 3)) + '%'; if (k < 1) requestAnimationFrame(paso); }; paso(); });
      luego(1550, () => { $d('.pie2').innerHTML = `${D.ic.ok}Aprobado`; $d('.pie2').classList.add('ap'); mide(); A.brinca($d('.num2')); E.classList.add('cargado'); }); luego(2150, () => A.brinca(pj)); },
    () => { E.classList.remove('verde'); const F = us ? [['Valor', '$45,000'], ['MPF, 0.3464%', '$155.88'], ['HMF, 0.125%', '$56.25']] : [['Fracción', codigo[0]], ['Origen', 'CHN'], ['Arancel', codigo[1] + '%']];
      pon(`<small>${us ? 'Tu cuenta' : 'Tu pedimento'}</small>${F.map(([a]) => `<div class="cam2"><span>${a}</span><b></b></div>`).join('')}`, 'pedi2');
      F.forEach(([, b], i) => { const e = () => $$d('.cam2')[i]; if (calm) { e().lastChild.textContent = b; return e().classList.add('ya'); } [...b].forEach((_, k) => luego(400 + i * 750 + k * 45, () => { e().lastChild.textContent = b.slice(0, k + 1); })); luego(400 + i * 750 + b.length * 45 + 90, () => e().classList.add('ya')); });
      luego(2900, () => { E.classList.add('verde'); A.brinca(pj); pinta(); }); },
    () => { pon(`<div class="sem2">${[...'LMMJVSD'].map(l => `<span>${l}</span>`).join('')}<b>${D.ic.fuego}<em>0</em></b></div>`, 'racha2');
      $$d('.sem2 span').forEach((e, i) => luego(400 + i * 190, () => { e.classList.add('on'); $d('em').textContent = i + 1; A.brinca($d('.sem2 b')); }));
      luego(2200, () => { den.insertAdjacentHTML('beforeend', `<div class="noti"><img src="icons/icon-192.png" alt=""><p><b>${escIntro(nombre)} pregunta si ya mero</b><span>Tu racha de 7 días te espera.</span></p></div>`); mide(); A.go($d('.noti'), [{ transform: 'translateY(-16px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420 }); }); }
  ];
  let abierta = -1;
  const llega = () => { const i = Math.round(meta); if (abierta === i || dedo) return; abierta = i; para(); ESCENAS[i](); };
  const rumbo = (i) => { // cambia el texto y encoge la tarjeta en cuanto se decide el viaje
    if (parada === i) return; parada = i; if (abierta !== i) { abierta = -1; para(); if (!calm) compacta(i); }
    caja.querySelectorAll('[data-d]').forEach((e, k) => { e.classList.toggle('on', k === i); e.classList.toggle('pasado', k < i); e.setAttribute('aria-hidden', k !== i); }); alMover(i);
  };
  const ve = (i) => { meta = i; rumbo(i); anda(); };

  /* --- dedo --- */
  caja.onpointerdown = (e) => { if (e.pointerType === 'mouse' && e.button) return; dedo = { x: e.clientX, y: e.clientY, p, de: Math.round(meta), t: performance.now(), u: e.clientX, id: e.pointerId, va: false }; };
  caja.onpointermove = (e) => {
    if (!dedo || e.pointerId !== dedo.id) return; const dx = e.clientX - dedo.x;
    if (!dedo.va) { if (Math.abs(dx) < 8) return; if (Math.abs(e.clientY - dedo.y) > Math.abs(dx)) { dedo = null; return anda(); } dedo.va = true; dedo.x = e.clientX; dedo.p = p; try { caja.setPointerCapture(e.pointerId); } catch {} if (abierta >= 0) { abierta = -1; para(); if (!calm) compacta(parada); } return anda(); }
    const t = performance.now(), n = dedo.p - (e.clientX - dedo.x) / (W * .92), r = n < 0 ? n * .3 : n > N - 1 ? N - 1 + (n - N + 1) * .3 : n; v = v * .6 + .4 * (r - p) / Math.max(.008, (t - dedo.t) / 1000); p = lim(r, -.4, N - .6); dedo.t = t;
  };
  const suelta = () => { if (!dedo) return; const d = dedo; dedo = null; if (!d.va) return anda(); if (performance.now() - d.t > 90) v = 0; v = lim(v, -7, 7); ve(lim(Math.round(p + v * .16), Math.max(0, d.de - 1), Math.min(N - 1, d.de + 1))); };
  caja.onpointerup = caja.onpointercancel = suelta;

  /* --- tamaño y entrada --- */
  const talla = () => { W = E.clientWidth; u = Math.min(W / 360, E.clientHeight / 330, 1.5); E.style.setProperty('--u', u + 'px'); isla.style.scale = E.clientHeight < 300 ? .72 : 1; pinta(); if (den.innerHTML) mide(); };
  const ojo = new ResizeObserver(talla); ojo.observe(E); talla(); ve(0);
  const RES = 'cubic-bezier(.2,1.25,.4,1)';
  A.go(q('.lejos svg'), [{ transform: 'translateY(60%)' }, { transform: 'none' }], { duration: 800, easing: RES }); A.go(q('.mundo'), [{ translate: '0 60%' }, { translate: '0 0' }], { duration: 900, easing: RES, delay: 60, fill: 'backwards' });
  A.go(isla, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: RES, delay: 380, fill: 'backwards' });
  if (desde) { const r = pj.getBoundingClientRect(); A.go(pj, [{ transform: `translate(${desde.left + desde.width / 2 - r.left - r.width / 2}px,${desde.top + desde.height / 2 - r.top - r.height / 2}px) scale(${desde.width / r.width})` }, { transform: 'none' }], { duration: 760, easing: RES }); } // sale de la tarjeta donde la elegiste
  return { sig: () => meta < N - 1 && (ve(meta + 1), true), atras: () => meta > 0 && (ve(meta - 1), true), fin: () => { vivo = false; cancelAnimationFrame(raf); para(); ojo.disconnect(); } };
};
