/* Movimiento, según 19 reglas: ver "Movimiento" en README.md. Lo que se usa a cada rato casi no se anima; lo que se siente como premio, sí.
   Todo respeta "reducir movimiento" y se puede interrumpir: cada animación parte de donde va, no del inicio. */
window.A = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), fino = matchMedia('(hover: hover) and (pointer: fine)');
  const REBOTE = 'cubic-bezier(.3,1.5,.5,1)', SUAVE = 'cubic-bezier(.2,.8,.2,1)';
  const go = (e, k, o) => e && !calm.matches && e.animate ? e.animate(k, { easing: SUAVE, duration: 300, ...o }) : null;

  // Números que cuentan
  const cuenta = (e, from, to, suf = '', pre = '') => {
    if (!e) return; clearTimeout(e._c);
    if (calm.matches || from === to) { e.textContent = pre + to + suf; return; }
    const t0 = performance.now(), D = 480;
    const paso = () => { const p = Math.min(1, (performance.now() - t0) / D), v = 1 - (1 - p) ** 3; e.textContent = pre + Math.round(from + (to - from) * v) + suf; if (p < 1 && e.isConnected) e._c = setTimeout(paso, 16); };
    paso();
  };
  // Dirección: 1 avanza (entra por la derecha), -1 regresa
  const desliza = (e, dir = 1, px = 48) => go(e, [{ transform: `translateX(${dir * px}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340 });
  // Exageración: un no que se nota
  const sacude = (e) => go(e, [0, -14, 12, -9, 6, -3, 0].map(x => ({ transform: `translateX(${x}px) rotate(${x / 12}deg)` })), { duration: 420, easing: 'ease-out' });
  // Aplastar y estirar
  const brinca = (e, d = 0) => go(e, [{ transform: 'none' }, { transform: 'scale(1.04,.88)', offset: .25 }, { transform: 'scale(.98,1.07)', offset: .55 }, { transform: 'scale(1.01,.98)', offset: .8 }, { transform: 'none' }], { duration: 400, delay: d, easing: 'ease-out' });
  // Arco: de (dx,dy) a su lugar por una curva, no en línea recta
  const arco = (e, dx, dy, o) => { const c = Math.max(-36, Math.min(36, dy * .35)) * (dx < 0 ? -1 : 1); return go(e, [0, .2, .4, .6, .8, 1].map(t => ({ transform: `translate(${dx * (1 - t) + c * 4 * t * (1 - t) * .8}px,${dy * (1 - t)}px)` })), { duration: 340, easing: 'cubic-bezier(.3,.8,.3,1)', ...o }); };
  const escalon = (L, ms = 40) => [...L].forEach((e, i) => go(e, [{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: i * ms, fill: 'backwards', duration: 360 }));

  // Tarjeta que se abre o se cierra; si la tocas a medio camino, regresa desde ahí
  const pliega = (d, open) => {
    const c = d.querySelector('.den'), h0 = d.open ? c.getBoundingClientRect().height : 0;
    d._a?.cancel(); d.classList.toggle('abre', open); d.open = true;
    if (calm.matches) { d.open = open; return; }
    const h1 = open ? c.scrollHeight : 0; c.style.overflow = 'hidden';
    const a = d._a = c.animate([{ height: h0 + 'px', opacity: h0 ? 1 : 0 }, { height: h1 + 'px', opacity: open ? 1 : 0 }], { duration: 320, easing: SUAVE });
    if (open && !h0) escalon(c.querySelectorAll('.lec'), 32);
    a.onfinish = () => { c.style.overflow = ''; d._a = null; if (!open) d.open = false; };
  };

  // El botón crece hasta ser la pantalla
  let toque = null;
  const crece = (stage) => {
    if (!toque || Date.now() - toque.t > 1500) return go(stage, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
    const r = toque.r;
    const caja = k => `inset(${r.top + k}px ${innerWidth - r.right + k * 2}px ${innerHeight - r.bottom + k}px ${r.left + k * 2}px round 32px)`;
    // Anticipación: se encoge un instante antes de crecer
    return go(stage, [{ clipPath: caja(0), easing: 'ease-out' }, { clipPath: caja(5), offset: .2, easing: 'cubic-bezier(.3,.9,.3,1)' }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 480 });
  };

  // Lluvia de contenedores
  const lluvia = (host, n = 28) => {
    if (calm.matches || !host.animate) return;
    const box = document.createElement('div'); box.className = 'lluvia'; box.setAttribute('aria-hidden', 'true'); host.append(box);
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i'); e.className = 'k' + i % 5; e.style.left = Math.random() * 100 + '%'; box.append(e);
      const x = (Math.random() - .5) * 160, g = (Math.random() - .5) * 1080;
      e.animate([{ transform: 'translate(0,-40px) rotate(0)', opacity: 1 }, { opacity: 1, offset: .8 }, { transform: `translate(${x}px,${innerHeight + 40}px) rotate(${g}deg)`, opacity: .4 }], { duration: 1500 + Math.random() * 1300, delay: Math.random() * 500, easing: 'cubic-bezier(.3,.1,.7,1)', fill: 'both' });
    }
    setTimeout(() => box.remove(), 3600);
  };

  // Premio por acierto: una estrella vuela en curva hasta la barra y chispas donde tocaste
  const premio = (host, de, meta, llega) => {
    if (calm.matches || !de || !meta) return llega();
    const a = de.getBoundingClientRect(), b = meta.getBoundingClientRect(), x = Math.min(innerWidth - 40, a.right - 32), y = Math.max(80, Math.min(innerHeight - 80, a.top + a.height / 2));
    const e = document.createElement('div'); e.className = 'premio'; e.setAttribute('aria-hidden', 'true'); e.style.left = x + 'px'; e.style.top = y + 'px';
    e.innerHTML = '<b><i></i></b>' + '<s></s>'.repeat(7); host.append(e);
    [...e.querySelectorAll('s')].forEach((s, i) => { const g = i / 7 * 6.283, d = 26 + i % 3 * 9; go(s, [{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(g) * d}px,${Math.sin(g) * d}px) scale(.2)`, opacity: 0 }], { duration: 380, fill: 'both' }); });
    // dos ejes con ritmo distinto hacen la curva
    go(e.firstChild, [{ transform: 'none' }, { transform: `translateX(${b.left + b.width * Math.min(.96, +meta.dataset.a || .5) - x}px)` }], { duration: 460, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'both' });
    go(e.querySelector('i'), [{ transform: 'scale(.3) rotate(-40deg)' }, { transform: 'scale(1.3) rotate(0)', offset: .25 }, { transform: `translateY(${b.top + 6 - y}px) scale(.7) rotate(200deg)` }], { duration: 460, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both' }).onfinish = () => { e.remove(); llega(); go(meta, [{ transform: 'none' }, { transform: 'scale(1.015,1.7)' }, { transform: 'none' }], { duration: 260 }); };
  };

  // Hoja: nace donde tocaste, se jala desde el asa y se puede detener a medio camino
  const hoja = (d, abre) => {
    const s = d.parentNode, r = d.getBoundingClientRect(), t = toque && Date.now() - toque.t < 1500 && toque.r;
    if (abre) d.style.transformOrigin = t && t.top < r.top ? `${t.left + t.width / 2 - r.left}px ${t.top + t.height / 2 - r.top}px` : '';
    const de = d.style.transformOrigin ? 'scale(.2)' : 'translateY(100%)';
    if (abre) { go(s, [{ backgroundColor: '#1e202600' }, {}], { duration: 200 }); [...d.children].slice(1, 9).forEach((e, i) => go(e, [{ transform: 'translateY(20px)' }, { transform: 'none' }], { duration: 380, delay: 60 + i * 24, fill: 'backwards', easing: REBOTE })); return d._a = go(d, [{ transform: de, opacity: de[0] === 's' ? 0 : 1 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.25,1.1,.4,1)' }); }
    const c = getComputedStyle(d), y = d.dataset.y; go(s, [{}, { backgroundColor: '#1e202600' }], { duration: 200, fill: 'forwards' });
    return go(d, [{ transform: c.transform, opacity: c.opacity }, y ? { transform: 'translateY(105%)' } : { transform: de, opacity: de[0] === 's' ? 0 : 1 }], { duration: 200, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'forwards' });
  };
  const jala = (d, cierra) => {
    const asa = d.querySelector('.asa'); let y0 = null, y = 0, ult = 0, vel = 0;
    asa.onpointerdown = e => { const m = new DOMMatrix(getComputedStyle(d).transform); d._a?.cancel(); y0 = e.clientY - (d.style.transformOrigin ? 0 : m.f); y = 0; ult = e.clientY; vel = 0; asa.setPointerCapture(e.pointerId); };
    asa.onpointermove = e => { if (y0 === null) return; vel = vel * .6 + (e.clientY - ult) * .4; ult = e.clientY; y = e.clientY - y0; if (y < 0) y = -56 * (1 - 1 / (1 - y / 90)); d.style.transform = `translateY(${y}px)`; }; // hacia arriba, banda elástica
    asa.onpointerup = asa.onpointercancel = e => {
      if (y0 === null) return; y0 = null;
      if (e.type === 'pointerup' && (y > 110 || (y > 24 && vel > 8))) { d.dataset.y = 1; return cierra(); }
      const de = d.style.transform; d.style.transform = ''; if (de) d._a = go(d, [{ transform: de }, { transform: 'none' }], { duration: 380, easing: REBOTE });
    };
  };

  // Imán (botón que sigue al dedo o al cursor), luz que sigue al puntero y ojos de Nico
  let iman = null, luz = null, foco = null, pend = 0;
  const suelta = () => { if (iman) { iman.style.translate = ''; iman.classList.remove('iman'); iman = null; } };
  const mueve = (e) => {
    if (pend || calm.matches) return; const { clientX: x, clientY: y, target, buttons } = e;
    pend = requestAnimationFrame(() => {
      pend = 0; if (!target?.closest) return; if (target.closest('.mq')) { luz?.classList.remove('ilum'); luz = null; return; } // sobre el mapa no: repintaría toda la pantalla en cada movimiento
      if (fino.matches || buttons) {
        const b = target.closest('#stage .btn:not(:disabled),.btn:not(:disabled),.pill,.redondo'); if (b !== iman) suelta();
        if (b) { iman = b; b.classList.add('iman'); const w = b.offsetWidth / 2, h = b.offsetHeight / 2, r = b.getBoundingClientRect(); b.style.translate = `${Math.max(-6, Math.min(6, (x - r.left - w) / w * 6))}px ${Math.max(-4, Math.min(4, (y - r.top - h) / h * 4))}px`; }
      }
      const L = target.closest('.card,.curso,.caso,.row,.opt,.hero,.new,.prod,.btn,.reto');
      if (L !== luz) { luz?.classList.remove('ilum'); luz = L; }
      if (L) { const r = L.getBoundingClientRect(); L.classList.add('ilum'); L.style.setProperty('--sx', x - r.left + 'px'); L.style.setProperty('--sy', y - r.top + 'px'); }
      document.querySelectorAll('.don').forEach(d => { const r = d.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return; const a = x - r.left - r.width / 2, c = y - r.top - r.height / 2, m = Math.hypot(a, c) || 1, k = Math.min(1, m / 120); d.style.setProperty('--px', a / m * 5 * k + 'px'); d.style.setProperty('--py', c / m * 6 * k + 'px'); });
    });
  };
  const apaga = () => { suelta(); luz?.classList.remove('ilum'); luz = null; };
  addEventListener('pointermove', mueve, { passive: true });
  addEventListener('pointerdown', e => { const b = e.target.closest?.('button,summary'); if (b) toque = { r: b.getBoundingClientRect(), t: Date.now() }; mueve(e); }, { passive: true, capture: true });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') apaga(); else suelta(); }, { passive: true });
  addEventListener('pointercancel', apaga, { passive: true });
  document.addEventListener('pointerleave', apaga);

  return { calm, go, cuenta, desliza, sacude, brinca, escalon, pliega, crece, lluvia, arco, premio, hoja, jala, REBOTE, SUAVE };
})();
