/* Tanque de diésel y Nico Premium.
   Cada lección nueva gasta un litro al terminarla. El tanque amanece lleno; no hay forma de recargarlo el mismo día. No gastan: la primera parada de cada curso, los exámenes, los repasos ni equivocarse.
   S.tan = { d: día, g: gastados, r: recargados (ya no se usa; se respeta lo que alguien traía de ese día) }. Premium vive en premium/{uid}: solo lo escribe quien cuida Nico, desde el panel. En el teléfono queda una copia en <KEY>:prem. */
window.TANQUE = (() => {
  const LLENO = 5, EXAMENES = 1, PRECIO = { mes: 49, ano: 349, como: '' };
  let X, $, $$, esc, aj = null, visto = 0, luego = null;
  const usa = (a) => { X = a; ({ $, $$, esc } = a); };
  const json = (k) => { try { return JSON.parse(X.lee(k) || 'null'); } catch { return null; } };
  const CP = () => X.KEY + ':prem', CQ = () => X.KEY + ':pedido';
  const hasta = () => { const p = json(CP()); return p && (p.u === 'dev' || !X.duena() || p.u === X.duena()) ? p.h || 0 : 0; }, premium = () => hasta() > Date.now();
  const hoy = () => { const t = X.S.tan; return t?.d === X.key() ? t : { d: X.key(), g: 0, r: 0 }; };
  const quedan = () => { const t = hoy(); return Math.max(0, Math.min(LLENO, LLENO - t.g + t.r)); };
  // dos teléfonos: manda el día más nuevo; si es el mismo, lo más gastado y lo más recargado
  const une = (a, b) => !a ? b : !b ? a : a.d !== b.d ? (a.d > b.d ? a : b) : { d: a.d, g: Math.max(a.g, b.g), r: Math.max(a.r, b.r) };
  const gasta = (ui) => { if (premium() || ui === 0 || !quedan()) return 0; const t = hoy(); X.S.tan = { ...t, g: t.g + 1 }; return -1; };
  const deja = (ui, n, hecha) => premium() || ui === 0 || n === 6 || hecha || quedan() > 0;
  const examenes = () => (X.S.exs || []).filter(e => e.d === X.key()).length;
  const dejaExamen = () => premium() || examenes() < EXAMENES;
  const falta = () => { const d = new Date(), m = Math.max(1, Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d) / 6e4)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };
  const fecha = (t) => new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });

  const GOTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V6a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v14" fill="#F5B338" stroke="#8A5A00" stroke-width="1.8" stroke-linejoin="round"/><path d="M3.6 20.2h11.8" stroke="#8A5A00" stroke-width="2.2" stroke-linecap="round"/><rect x="7.2" y="6.6" width="4.6" height="4" rx="1" fill="#fff" stroke="#8A5A00" stroke-width="1.4"/><path d="M14 12h1.6a1.6 1.6 0 0 1 1.6 1.6v2.6a1.5 1.5 0 0 0 3 0V9.4L17.4 6.6" fill="none" stroke="#8A5A00" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const INF = '<svg viewBox="0 0 24 14" aria-hidden="true"><path d="M7 12c-6.700 0-6.700-10 0-10 4 0 6 10 10 10 6.700 0 6.700-10 0-10-4 0-6 10-10 10z" fill="none" stroke="currentColor" stroke-width="2.800"/></svg>';
  const boton = () => { const p = premium(), q = quedan(); return `<button id="ta0" class="pil ${p ? 'oro' : q ? '' : 'seco'}" aria-label="${p ? 'Nico Premium: tanque sin límite' : `Diésel: ${q} de ${LLENO}. Ver tu tanque`}">${GOTA}<b>${p ? INF : q}</b></button>`; };

  /* medidor: cinco tramos, uno por litro, y una aguja, todo con el mismo centro. Premium es un solo arco lleno con el infinito adentro */
  const CX = 120, CY = 120, RA = 94, P = (a) => [CX + RA * Math.cos(a), CY + RA * Math.sin(a)].map(n => n.toFixed(1)).join(' '), arco = (a, b) => `M${P(Math.PI * (1 + a))}A${RA} ${RA} 0 0 1 ${P(Math.PI * (1 + b))}`;
  const medidor = (q, p) => `<svg class="tqm" viewBox="0 0 240 142" role="img" aria-label="${p ? 'Tanque sin límite' : `Quedan ${q} de ${LLENO} litros`}"><g fill="none" stroke-width="18" stroke-linecap="round">${p ? `<path d="${arco(0, 1)}" stroke="var(--soft)"/><path class="tqz" d="${arco(0, 1)}" pathLength="100" stroke="#FFC94F"/></g><path class="tqi8" d="M120 92c-13-17-23-24-35-24a24 24 0 0 0 0 48c12 0 22-7 35-24s23-24 35-24a24 24 0 0 1 0 48c-12 0-22-7-35-24z" pathLength="100" fill="none" stroke="var(--ink)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>` : `${[...Array(LLENO)].map((_, i) => `<path d="${arco(i / LLENO + (i ? .042 : 0), (i + 1) / LLENO - (i < LLENO - 1 ? .042 : 0))}" stroke="${i < q ? q === 1 ? '#F4586B' : '#FFC94F' : 'var(--soft)'}"/>`).join('')}</g><g transform="translate(${CX} ${CY})"><g class="tqa" data-v="${q / LLENO}"><path d="M-6.500 0-1.600-66a1.600 1.600 0 0 1 3.200 0L6.500 0z" fill="var(--ink)"/></g><circle r="12" fill="var(--ink)"/><circle r="4.500" fill="var(--bg)"/></g></svg>`}`;
  const aguja = (de) => { const g = $('#sheet .tqa'); if (!g) return; const A = (v) => `rotate(${(-84 + 168 * v).toFixed(1)}deg)`, v = +g.dataset.v; g.style.transform = A(v); X.A.go(g, [{ transform: A(de) }, { transform: A(Math.min(1, v + (v > de ? .05 : -.02))), offset: .7 }, { transform: A(v) }], { duration: 700, easing: 'cubic-bezier(.3,.8,.3,1)' }); };

  const abre = (motivo) => {
    const p = premium(), q = quedan();
    if (p) { X.sheet(`<div class="tq">${medidor(q, 1)}<h2>Tanque sin límite</h2><p>Eres Premium hasta el ${fecha(hasta())}. No se renueva solo.</p></div><button class="btn" id="tl">Listo</button><button class="btn sec" id="tp">Ver mi Premium</button>`); aguja(0); $('#tl').onclick = X.closeSheet; $('#tp').onclick = () => vende(); return; }
    X.sheet(`<div class="tq">${medidor(q)}<h2>${q ? q === LLENO ? 'Tanque lleno' : `Te ${q === 1 ? 'queda 1 litro' : `quedan ${q} litros`}` : 'Te quedaste sin diésel'}</h2><p>${q ? `Cada lección nueva gasta un litro.${q < LLENO ? ` Se llena solo en ${falta()}.` : ' Cada día amanece lleno.'}` : `Tu racha y tu avance siguen igual. El tanque se llena solo en ${falta()}.`}</p></div><ul class="tqr"><li>Repasar y practicar no gasta.</li><li>Equivocarte no gasta. Los exámenes tampoco.</li></ul>${q ? '<button class="btn" id="tl">Listo</button><button class="btn sec" id="tp">Nico Premium</button>' : '<button class="btn" id="tp">Seguir hoy con Premium</button><button class="btn sec" id="tr">Repasar mientras</button>'}`);
    aguja(motivo === 'seco' ? .2 : 0); if ($('#tl')) $('#tl').onclick = X.closeSheet; if ($('#tr')) $('#tr').onclick = () => { X.closeSheet(); X.repasa(); }; $('#tp').onclick = () => vende();
  };

  /* ---------- Nico Premium ---------- */
  const pesos = (n) => '$' + Number(n).toLocaleString('es-MX'), clave = () => 'NICO-' + String(X.yo?.uid || '').slice(0, 6).toUpperCase();
  const ajustes = async () => { if (aj) return aj; try { aj = { ...PRECIO, ...await (await X.cargaNube()).premium.ajustes() }; return aj; } catch { return PRECIO; } };
  const LINK = '<a class="tqt" href="terminos.html" target="_blank" rel="noopener">Condiciones de Premium</a>';
  const vende = async (motivo) => {
    const ya = premium(), cab = `<div class="tqp"><div>${window.CAMION?.retrato?.('oro') || ''}</div><h2>${ya ? 'Ya eres Premium' : 'Nico Premium'}</h2><p>${ya ? `Hasta el ${fecha(hasta())}. No se renueva solo.` : motivo === 'examen' ? 'Ya hiciste tu examen gratis de hoy. Con Premium haces los que quieras.' : 'Estudia a tu ritmo, sin esperar a mañana.'}</p></div><ul class="tqb"><li><b>Tanque sin límite</b><span>Todas las lecciones nuevas que quieras al día.</span></li><li><b>Exámenes de práctica sin límite</b><span>Gratis tienes uno al día.</span></li><li><b>Tres colores para tu camión</b><span>Oro, cobre y perla. Te los quedas para siempre.</span></li></ul>`;
    X.sheet(`${cab}<div id="tqc"><p class="mut" role="status">Un momento…</p></div>`);
    const caja = $('#tqc'), di = (h) => { if (caja.isConnected) caja.innerHTML = h; }, pintaP = async () => {
      if (!X.yo) return di('<p>Para pedirlo, entra con tu cuenta desde Perfil. Así Premium te sigue a cualquier teléfono.</p>');
      const a = await ajustes(), o = json(CQ()); if (!caja.isConnected) return;
      if (o) { di(`<div class="tqo"><h3>Pedido enviado: ${o.plan === 'ano' ? `un año, ${pesos(a.ano)}` : `un mes, ${pesos(a.mes)}`}</h3>${a.como ? `<p class="tqi">${esc(a.como)}</p>` : `<p>Te escribimos a ${esc(X.yo.correo)} para decirte cómo pagar.</p>`}<p>Pon esta clave en el concepto del pago:</p><button class="btn sec" id="tk">${clave()}</button><p class="mut">Lo activa una persona cuando ve tu pago. Al abrir Nico te avisamos aquí.</p></div><button class="liga" id="tc">Cancelar pedido</button>${LINK}`);
        $('#tk').onclick = async () => { try { await navigator.clipboard.writeText(clave()); $('#tk').textContent = 'Copiada'; } catch {} setTimeout(() => { if ($('#tk')) $('#tk').textContent = clave(); }, 1600); };
        $('#tc').onclick = async () => { $('#tc').disabled = true; try { await (await X.cargaNube()).premium.cancela(); X.pon(CQ()); pintaP(); } catch { $('#tc').disabled = false; $('#tc').textContent = 'No se pudo. Toca otra vez'; } }; return; }
      let plan = 'ano'; const aho = Math.round(100 - 100 * a.ano / (a.mes * 12));
      di(`<div class="tqs" role="group" aria-label="Cuánto tiempo"><button data-pl="ano" aria-pressed="true"><b>Un año</b><span>${pesos(a.ano)}</span><small>${aho > 0 ? `Ahorras ${aho}%` : 'Un solo pago'}</small></button><button data-pl="mes" aria-pressed="false"><b>Un mes</b><span>${pesos(a.mes)}</span><small>Un solo pago</small></button></div><button class="btn" id="tb">${ya ? 'Pedir más tiempo' : 'Pedir Premium'}</button><p class="mut" role="status" id="tm">Pedirlo no cobra nada. A quien cuida Nico le llegan tu apodo, tu correo y el plan, para confirmar tu pago.</p>${LINK}`);
      $$('[data-pl]').forEach(b => b.onclick = () => { plan = b.dataset.pl; $$('[data-pl]').forEach(z => z.setAttribute('aria-pressed', z === b)); });
      $('#tb').onclick = async () => { $('#tb').disabled = true; $('#tm').textContent = 'Enviando…'; try { await (await X.cargaNube()).premium.pide({ plan, apodo: String(X.S.perfil?.apodo || '').slice(0, 20), clave: clave() }); X.pon(CQ(), JSON.stringify({ plan, t: Date.now() })); pintaP(); } catch (e) { console.error(e); if ($('#tb')) { $('#tb').disabled = false; $('#tm').textContent = navigator.onLine ? 'No se pudo enviar. Inténtalo otra vez.' : 'Sin internet. Conéctate e inténtalo otra vez.'; } } };
    };
    pintaP();
  };
  const CF = () => CP() + 'f'; // queda puesto hasta que de verdad se ve la entrega: si cierran la app antes, sale a la siguiente
  const fiesta = (sigue = false) => { X.pon(CF()); PREMIO.abre({ hasta: fecha(hasta()), sigue, apodo: String(X.S.perfil?.apodo || '').slice(0, 20), A: X.A, alPintar: () => X.render(), alCerrar: () => X.render() }); };
  const festeja = () => { const k = X.lee(CF()); if (!k || !premium() || luego) return; let n = 0; const ya = () => { if (++n > 300 || !premium()) { clearInterval(luego); luego = null; return; } if (!libre()) return; clearInterval(luego); luego = null; X.render(); fiesta(k === '2'); }; luego = setInterval(ya, 900); };
  const libre = () => !X.R && X.stage.hidden && $('#sheet').hidden && !$('#tour') && !document.querySelector('#carga,#premio') && !document.body.classList.contains('apertura') && !document.hidden && (!$('.hero .mq:not(.sin)') || !!$('.hero .mq-c.lista'));
  // pregunta a la nube: cada diez minutos, o cada medio minuto si hay un pedido esperando
  const sinc = async () => {
    if (X.yo) festeja();
    if (!X.yo || X.DEV || Date.now() - visto < (X.lee(CQ()) ? 3e4 : 6e5)) return; visto = Date.now(); const u = X.yo.uid;
    try {
      const N = (await X.cargaNube()).premium; if (!N) return; const v = await N.ver(), antes = json(CP()); if (X.yo?.uid !== u) return; const h = v?.hasta || 0, vieja = antes?.u === u ? antes.h || 0 : 0;
      if (h) X.pon(CP(), JSON.stringify({ u, h })); else X.pon(CP());
      if (!h && !X.lee(CQ())) { const q = await N.pedido(); if (q && X.yo?.uid === u) X.pon(CQ(), JSON.stringify({ plan: q.plan, t: 1 })); }
      if (h > vieja && h > Date.now()) { X.pon(CQ()); X.pon(CF(), vieja > Date.now() ? '2' : '1'); festeja(); } else if (h !== vieja && libre()) X.render();
    } catch (e) { visto = 0; console.warn('premium', e?.code || e); }
  };
  const olvida = () => { X.pon(CP()); X.pon(CQ()); X.pon(CF()); visto = 0; clearInterval(luego); luego = null; };
  const fila = () => `<button class="tqf" id="tqf"><span>${GOTA}</span><span><b>Nico Premium</b><small>${premium() ? `Activo hasta el ${fecha(hasta())}` : json(CQ()) ? 'Tu pedido está en camino' : 'Tanque y exámenes sin límite'}</small></span></button>`;
  const conecta = () => { if ($('#tqf')) $('#tqf').onclick = () => vende(); if ($('#ta0')) $('#ta0').onclick = () => abre(); };
  const fin = (d) => d ? `<p class="tqn">${GOTA}<span>${quedan() ? `Te ${quedan() === 1 ? 'queda 1 litro' : `quedan ${quedan()} litros`} de diésel.` : 'Era tu último litro de hoy. Mañana amanece lleno.'}</span></p>` : '';
  const prueba = (k) => { if (k === 'seco') X.S.tan = { d: X.key(), g: LLENO, r: 0 }; else X.pon(CP(), premium() ? null : JSON.stringify({ u: 'dev', h: Date.now() + 31 * 864e5 })); };
  return { usa, une, premium, quedan, gasta, deja, dejaExamen, boton, abre, vende, fiesta, sinc, olvida, fila, conecta, fin, prueba, LLENO };
})();
