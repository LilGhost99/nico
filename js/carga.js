/* La caja que cuelga de Nico en Ruta: se arrastra, se balancea y al soltarla en el contenedor empieza la lección.
   Cada lección terminada es una caja adentro. Medidas en un lienzo de 350 x 226; el CSS las pasa a porcentaje. */
window.CARGA = (() => {
  const W = 350, H = 226, L = 52, calm = matchMedia('(prefers-reduced-motion:reduce)');
  const HUECO = [...[0, 1, 2, 3].map(i => [124 + i * 53, 156]), ...[0, 1, 2].map(i => [150 + i * 53, 112])];
  const PINTURA = ['#D9455F', '#33459B', '#17694F', '#B8541F', '#5B4BB3'], CAJA = ['nar', 'lav', 'men', 'ama', 'ros'];
  const pos = (x, y, w) => `left:${x / W * 100}%;top:${y / H * 100}%;width:${w / W * 100}%`;
  const visto = {};
  let ic;
  // o: {id, n unidad, lugar, sig: lección que sigue o -1, hechas:[bool], iconos:[], nico: html, duerme, cria: html, hora}
  const pinta = (o) => {
    const noche = o.hora >= 19 || o.hora < 6, tarde = !noche && o.hora >= 16, c = PINTURA[o.n % PINTURA.length], tot = o.hechas.filter(Boolean).length;
    const nueva = visto[o.id] !== undefined && tot > visto[o.id] ? o.hechas.lastIndexOf(true) : -1; visto[o.id] = tot;
    const caja = (i, cls, st) => `<div class="cj ${cls}" data-i="${i}" style="--c:var(--${CAJA[i % 5]});${st}">${ic[o.iconos[i]] || ''}</div>`;
    return `<div class="grua ${noche ? 'noche' : tarde ? 'tarde' : ''} ${o.duerme ? 'duerme' : ''}" role="img" aria-label="Contenedor con ${tot} de 7 cajas">
      <svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${noche ? '<g fill="#fff"><circle cx="128" cy="26" r="1.600"/><circle cx="176" cy="52" r="1.200"/><circle cx="226" cy="22" r="1.800"/><circle cx="18" cy="96" r="1.400"/><circle cx="268" cy="66" r="1.200"/></g><path d="M312 20a19 19 0 1 0 17 27 15 15 0 0 1-17-27z" fill="#FFE38A"/>' : `<circle cx="310" cy="40" r="19" fill="${tarde ? '#FF9A62' : '#FFD24D'}"/>`}
        <path class="suelo" d="M0 208h350v18H0z"/><path d="M116 92h224v116H116z" fill="${c}"/><path d="M122 92h212v108H122z" fill="#0A1230" opacity=".42"/><path d="${[...Array(13)].map((_, i) => `M${134 + i * 16} 96v102`).join('')}" stroke="#fff" stroke-opacity=".07" stroke-width="5"/>
        <path d="M112 86h12v124h-12zM332 86h12v124h-12zM112 198h232v18H112z" fill="${c}"/><path d="M112 198h232v3H112z" fill="#fff" opacity=".25"/><path d="M114 88h8v6h-8zM334 88h8v6h-8zM114 207h8v7h-8zM334 207h8v7h-8z" fill="#0A1230" opacity=".45"/><text x="228" y="212" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${o.lugar}</text></svg>
      ${HUECO.map(([x, y], i) => o.hechas[i] ? caja(i, 'pone' + (i === nueva ? ' cae' : ''), pos(x, y, 48)) : `<div class="hueco ${i === o.sig ? 'va' : ''}" style="${pos(x, y, 48)}"></div>`).join('')}
      <div class="cgc" style="${o.duerme ? pos(0, 168, 42) : pos(30, 152, 58)}">${o.cria}</div>
      <div class="vu" style="${o.duerme ? pos(68, 132, 0) : pos(59, 46, 0)}">${o.sig < 0 ? '' : `<div class="pe"><i></i>${caja(o.sig, 'cuelga', '')}</div>`}<div class="ni">${o.nico}</div></div></div>`;
  };
  // ir: empieza la lección. dice(i): tocaron la caja i
  const usa = (raiz, { ir, dice }) => {
    const g = raiz?.querySelector('.grua'); if (!g) return;
    g.querySelectorAll('.pone').forEach(b => b.onclick = () => { dice?.(+b.dataset.i); if (!calm.matches) b.animate([{ translate: '0 0' }, { translate: '0 -22%', rotate: '-5deg', offset: .35 }, { translate: '0 0', offset: .7 }, { scale: '1.060 .92', offset: .8 }, { scale: 1 }], { duration: 460, easing: 'ease-out' }); });
    const vu = g.querySelector('.vu'), pe = g.querySelector('.pe'); if (!pe) return;
    const cj = pe.querySelector('.cj'), va = g.querySelector('.hueco.va'), du = g.classList.contains('duerme'), X0 = du ? 68 : 59, Y0 = du ? 132 : 46;
    let x = X0, y = Y0, vx = 0, vy = 0, a = 0, va0 = 0, tx = X0, ty = Y0, t0 = 0, raf = 0, dedo = null, mueve = 0, fin = false;
    const k = () => g.clientWidth / W, lim = (n, p, q) => Math.max(p, Math.min(q, n));
    const dibuja = () => { const s = k(); vu.style.transform = `translate(${(x - X0) * s}px,${(y - Y0) * s}px) rotate(${lim(vx / 60, -14, 14)}deg)`; pe.style.transform = `rotate(${a - lim(vx / 60, -14, 14)}deg)`; va.classList.toggle('cerca', dedo !== null && x > 112); };
    const paso = (t) => {
      raf = 0; if (!g.isConnected || fin) return; const dt = Math.min(.032, (t - (t0 || t - 16)) / 1000); t0 = t;
      const ax = (tx - x) * 260 - vx * 24, ay = (ty - y) * 260 - vy * 24; vx += ax * dt; vy += ay * dt; x += vx * dt; y += vy * dt;
      const r = a * Math.PI / 180; va0 += (-1500 / L * Math.sin(r) - ax / L * .55 * Math.cos(r)) * 57.3 * dt - va0 * 2.1 * dt; a = lim(a + va0 * dt, -75, 75); dibuja();
      if (dedo !== null || Math.abs(a) > .25 || Math.abs(va0) > 2 || Math.abs(x - tx) > .2 || Math.abs(y - ty) > .2) raf = requestAnimationFrame(paso); else { x = tx; y = ty; a = vx = vy = va0 = 0; dibuja(); }
    };
    const corre = () => { if (!raf) { t0 = 0; raf = requestAnimationFrame(paso); } };
    const suelta = () => {
      fin = true; cancelAnimationFrame(raf); const s = k(), m = cj.getBoundingClientRect(), b = g.getBoundingClientRect(), q = va.getBoundingClientRect(), giro = a;
      cj.remove(); pe.remove(); g.append(cj); cj.className = 'cj'; cj.style.cssText += `;left:${q.left - b.left}px;top:${q.top - b.top}px;width:${q.width}px`;
      if (calm.matches) return ir();
      const dx = m.left + m.width / 2 - q.left - q.width / 2, dy = m.top + m.height / 2 - q.top - q.height / 2;
      cj.animate([{ transform: `translate(${dx}px,${dy}px) rotate(${giro}deg)`, easing: 'cubic-bezier(.5,0,.9,.5)' }, { transform: 'none', offset: .5, easing: 'ease-out' }, { transform: 'translateY(8%) scale(1.120,.84)', offset: .6 }, { transform: 'translateY(-9%) scale(.97,1.040)', offset: .78 }, { transform: 'none' }], { duration: 620 });
      vu.animate([{ transform: vu.style.transform }, { transform: `translate(${(x - X0) * s}px,${(y - Y0 - 20) * s}px) rotate(-8deg)`, offset: .4 }, { transform: `translate(${(x - X0) * s}px,${(y - Y0 - 10) * s}px)` }], { duration: 620, easing: 'ease-out', fill: 'forwards' });
      setTimeout(() => { g.querySelectorAll('.pone').forEach((e, i) => e.animate([{ translate: '0 0' }, { translate: '0 -9%' }, { translate: '0 0' }], { duration: 220, delay: i * 18 })); navigator.vibrate?.(12); }, 310);
      setTimeout(() => g.isConnected && ir(), 760);
    };
    vu.onpointerdown = (e) => { if (fin || dedo !== null) return; dedo = e.pointerId; try { vu.setPointerCapture(dedo); } catch { /* sin captura también sirve */ } mueve = 0; const s = k(), x1 = e.clientX, y1 = e.clientY, xi = x, yi = y; vu.onpointermove = (m) => { if (m.pointerId !== dedo) return; mueve = Math.max(mueve, Math.hypot(m.clientX - x1, m.clientY - y1)); tx = lim(xi + (m.clientX - x1) / s, 34, 312); ty = lim(yi + (m.clientY - y1) / s, 30, tx > 84 ? 62 : 132); corre(); }; corre(); };
    const alza = (e) => { if (e.pointerId !== dedo) return; dedo = null; vu.onpointermove = null; if (e.type === 'pointerup' && tx > 112) return suelta(); tx = X0; ty = Y0; if (mueve < 6) { va0 += 260; dice?.(-1); } corre(); };
    vu.onpointerup = vu.onpointercancel = alza;
  };
  return { pinta, usa, app: (o) => { ic = o.ic; } };
})();
