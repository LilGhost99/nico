/* Torneo semanal: cada grupo carga su barco con las cajas de la semana y puede correr contra otro grupo.
   Una caja son 10 puntos de la semana (la misma semana de la tabla del grupo). La meta son 5 cajas por persona.
   Gana el grupo que complete más de su meta: así un grupo chico compite parejo con uno grande.
   Datos en la nube (fuente/nube.js y fuente/firestore.rules):
   grupos/G/barco/SEMANA {s, t: total, z: personas, m: {uid: {n, a, f, k}}, r: torneo, l: lado, u} solo lo leen los miembros
   torneos/C {s, n: nombre de quien reta}, torneos/C/llaves/a|b {g: código del grupo} que nadie lee, torneos/C/lados/a|b {n, t, z} lo que ve el rival
   No guarda nada en S: las cajas salen de S.days. Lo leído se queda en el teléfono (nico:tor:CODIGO) para no gastar la cuota. */
window.TORNEO = (() => {
  let G, $, $$, esc, ic, D, A, lee, pon, perfil, avatar, seguroP, sheet, closeSheet, pregunta, seguro, cargaNube, stage, quit, tapa, key, plus, lunes, ir, DEV;
  const usa = (o) => { G = o; ({ $, $$, esc, ic, D, A, lee, pon, perfil, avatar, seguroP, sheet, closeSheet, pregunta, seguro, cargaNube, stage, quit, tapa, key, plus, lunes, ir, DEV } = o); };
  const PUNTOS = 10, CADA = 5, TOPE = 30, MINIMO = 3, RATO = 3e5, ESPERA = 216e5, CL = 'nico:tor:', CG = 'nico:tabla:', INV = 'nico:torinv';
  const s1 = (n, uno, mas) => `${n} ${n === 1 ? uno : mas}`, cajas = (n) => s1(n, 'caja', 'cajas'), limpia = (t) => String(t).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  const mios = () => G.S.grupos || [], uid = () => G.yo?.uid;

  /* ---------- semana y cajas ---------- */
  const dias1970 = (h) => { const [a, m, d] = h.split('-'); return Date.UTC(a, m - 1, d) / 864e5; }, sem = () => dias1970(lunes()), fechaDe = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
  const puntosDe = (s) => { const a = fechaDe(s), b = fechaDe(s + 7); return Object.entries(G.S.days).reduce((t, [d, n]) => t + (d >= a && d < b ? n : 0), 0); };
  const aCajas = (p) => Math.min(TOPE, Math.floor(p / PUNTOS)), cerro = (s) => dias1970(key()) > s + 7; // el lunes todavía entran las del domingo
  const quedan = () => { const n = sem() + 6 - dias1970(key()); return n ? `${n === 1 ? 'Queda' : 'Quedan'} ${s1(n, 'día', 'días')}. Termina el domingo.` : 'Hoy es el último día.'; };

  /* ---------- lo que sabe este teléfono ---------- */
  const T = {}, demos = {};
  const dato = (c) => {
    let d = T[c]; if (!d) { try { d = JSON.parse(lee(CL + c)); } catch {} if (!d || d.uid !== uid()) d = { uid: uid(), s: sem(), t: 0 }; T[c] = d; }
    const s = sem(); if (d.s !== s) { const p = d.s === s - 7 && d.t ? { s: d.s, b: d.b, riv: d.riv } : null; T[c] = d = { uid: d.uid, s, t: 0, prev: p, no: d.no }; }
    return d;
  };
  const guarda = (c) => { const { mal, extra, manda, ...d } = T[c]; if (!demos[c]) pon(CL + c, JSON.stringify(d)); };
  const olvida = (c) => { for (const k of c ? [c] : [...Object.keys(T), ...mios().map(g => g.c)]) { clearTimeout(T[k]?.manda); delete T[k]; pon(CL + k); pon(CG + k); } };
  // tabla de un grupo grande: se vuelve a leer cada 10 minutos, no cada vez que se abre Amigos
  const tabla = (c, v) => { if (v) return v.L.length > 6 && pon(CG + c, JSON.stringify({ L: v.L, dueno: v.dueno, t: v.t, uid: uid() })); try { const o = JSON.parse(lee(CG + c)); return o?.uid === uid() && Date.now() - o.t < 6e5 ? o : null; } catch { return null; } };
  const rato = (d) => d?.L?.length > 6 ? 6e5 : 3e4;

  const nube = async (c) => demos[c] || (await cargaNube()).torneo, sinPermiso = (e) => /permission/.test(e?.code || '');
  const gente = (c) => { const a = fechaDe(sem() - 7); return Math.max(MINIMO, (G.tabla(c)?.L || []).filter(m => m.semana >= a).length); }; // quienes practicaron esta semana o la pasada
  const cuantos = async (c) => { if (demos[c]) return 8; try { return Math.max(MINIMO, await (await nube(c)).cuantos(c, fechaDe(sem() - 7))); } catch { return gente(c); } };
  const barco = (c) => dato(c).b || { s: sem(), t: 0, z: gente(c), m: {}, r: '', l: '' };
  const cuentas = (c) => { const d = dato(c), b = barco(c), x = d.extra || 0, arriba = (b.m[uid()]?.n || 0) + x, mias = Math.max(arriba, demos[c] ? demos[c].mias : aCajas(puntosDe(sem()))); return { b, t: b.t + x, meta: CADA * b.z, arriba, pend: mias - arriba }; };
  const fila = (n) => { const p = perfil(); return { n, a: (p.apodo || 'Alguien').slice(0, 20), f: String(p.foto || '').slice(0, 20), k: String(p.color || '').slice(0, 10) }; };

  const viaje = {}, trae = (g, fuerza) => viaje[g.c] ||= trae1(g, fuerza).finally(() => { delete viaje[g.c]; });
  const trae1 = async (g, fuerza) => {
    const d = dato(g.c); if (!fuerza && Date.now() - (d.no || 0) < ESPERA / 12) return; if (!fuerza && Date.now() - d.t < RATO) return;
    try {
      const N = await nube(g.c), otra = async (b) => b?.r ? await N.rival(b.r, b.l).catch(e => { if (sinPermiso(e)) return null; throw e; }) : null, b = await N.ver(g.c, d.s), riv = await otra(b);
      if (d.extra && d.manda) return; Object.assign(d, { b, riv, t: Date.now(), mal: '', no: 0 });
      if (!d.prev?.fin) { const s = d.s - 7, p = await N.ver(g.c, s); d.prev = { s, b: p, riv: await otra(p), fin: cerro(s) }; }
    } catch (e) { d.mal = sinPermiso(e) ? 'no' : 'red'; if (d.mal === 'no') d.no = Date.now(); }
    guarda(g.c);
  };
  const sube = async (g, n, s = sem()) => { const N = await nube(g.c), b = await N.carga(g.c, s, g.n, fila(n), s === sem() ? await cuantos(g.c) : 0); if (Object.keys(b.m).length === 1 && s === sem() && N.limpia) N.limpia(g.c, s).catch(() => {}); return b; };
  // Las cajas de hoy esperan en el muelle. Las de días anteriores se suben solas, con una sola escritura
  let corre = false;
  const sinc = async () => {
    if (!G.yo || DEV || corre) return; corre = true;
    try {
      for (const g of mios()) {
        const d = dato(g.c), hoy = G.S.days[key()] || 0, n = aCajas(puntosDe(d.s) - hoy); if (Date.now() - (d.no || 0) < ESPERA || d.extra) continue;
        try {
          const p = d.prev, m = p?.b && !cerro(p.s) ? aCajas(puntosDe(p.s)) : 0; if (m > (p?.b?.m[uid()]?.n || 0)) p.b = await sube(g, m, p.s);
          if (n > (d.b?.m[uid()]?.n || 0)) { d.b = await sube(g, n); d.t ||= 1; } d.no = 0;
        } catch (e) { if (sinPermiso(e)) d.no = Date.now(); }
        guarda(g.c);
      }
    } finally { corre = false; } repinta();
  };

  /* ---------- quién va adelante ---------- */
  // ventaja en cajas de mi grupo: cuántas me sobran o me faltan para ir igual que ellos en porcentaje de la meta
  const ventaja = (t, z, r) => { const x = t * r.z - r.t * z; return x ? Math.sign(x) * Math.ceil(Math.abs(x) / r.z) : 0; };
  const titular = (c) => {
    const k = cuentas(c), r = dato(c).riv;
    if (k.b.r && r) { const v = ventaja(k.t, k.b.z, r); return !k.t && !r.t ? 'La carrera está por empezar' : v > 0 ? `Van ganando por ${cajas(v)}` : v < 0 ? `Van ${cajas(-v)} atrás` : 'Van empatados'; }
    return k.t >= k.meta ? 'Barco lleno. Llegaron al puerto' : k.t ? `${k.meta - k.t === 1 ? 'Falta' : 'Faltan'} ${cajas(k.meta - k.t)} para llegar al puerto` : 'El barco espera su primera caja';
  };
  const final = (p) => {
    const b = p?.b; if (!b) return null; const r = b.r && p.riv, meta = CADA * b.z;
    if (r) { if (!b.t && !r.t) return ['Nadie cargó', 'Ninguno de los dos grupos subió cajas.', 'duerme']; const v = ventaja(b.t, b.z, r), n = `${esc(r.n)}: ${r.t} de ${CADA * r.z}. Ustedes: ${b.t} de ${meta}.`; return v > 0 ? ['Ganaron la carrera', n, 'trofeo'] : v < 0 ? [`Ganó ${esc(r.n)}`, n, 'guino'] : ['Empate', `Los dos barcos llegaron parejos. ${n}`, 'ok']; }
    return b.t >= meta ? ['Llenaron el barco', `Juntaron ${cajas(b.t)}. La meta era ${meta}.`, 'trofeo'] : b.t ? [`Juntaron ${cajas(b.t)}`, `La meta era ${meta}.`, 'ok'] : null;
  };

  /* ---------- dibujo: un mar de 390 x 364 con dos carriles, el puerto a la derecha y tu muelle al frente ---------- */
  const PINTA = [['#FFC24D', '#FFE2A6', '#CF8C22'], ['#F0637B', '#FFA3B3', '#B23A52'], ['#F58A42', '#FFC096', '#BD5B1C'], ['#4FB892', '#9BE3C9', '#2C8263'], ['#7C80F0', '#B9BCFF', '#5154BA']];
  const cont = (x, y, k, cls = '') => { const [a, b, c] = PINTA[k % 5]; return `<g class="${cls}"><path d="M${x} ${y}h12v9h-12z" fill="${a}"/><path d="M${x + 2.5} ${y + 1.5}v6M${x + 4.8} ${y + 1.5}v6M${x + 7.1} ${y + 1.5}v6M${x + 9.4} ${y + 1.5}v6" stroke="${c}" stroke-width=".8"/><path d="M${x} ${y}l3.500-3h12l-3.500 3z" fill="${b}"/><path d="M${x + 12} ${y}l3.500-3v9l-3.500 3z" fill="${c}"/></g>`; };
  const HUECOS = 21, lleno = (f, t) => t ? Math.max(1, Math.min(HUECOS, Math.round(f * HUECOS))) : 0;
  // la línea de flotación es y = 0 y la proa queda en x = 150
  const nave = (n, [h, h2, h3, a], nueva) => `<path d="M6 3h134q-8 13-24 15H26Q10 15 6 3z" fill="${h2}" opacity=".3"/>
    <path class="tor-est" d="M8 0Q-40-3-120 8-60 9-10 12q14-2 18-12z" fill="#fff" opacity=".34"/><path class="tor-est" d="M10 2Q-20 2-64 9-30 10 2 9z" fill="#fff" opacity=".6"/>
    <g class="tor-mece"><path d="M9-75h10v17H9z" fill="${a}"/><path d="M16-75h3v17h-3z" fill="#0A1230" opacity=".22"/><path d="M9-75h10v4H9z" fill="#1E2026"/><path d="M27-60v-15M22-71h10" stroke="#5A6378" stroke-width="1.500"/>
      <path d="M8-52h22v12H8zM5-40h29v17H5z" fill="#fff"/><path d="M26-52h4v12h-4zM29-40h5v17h-5z" fill="#C3CCDD"/><path d="M3-61h31v9H3z" fill="#EEF1F7"/><path d="M3-61h31v2H3z" fill="#fff"/><path class="tor-luz" d="M5-58h27v4H5zM10-49h3v4h-3zM16-49h3v4h-3zM22-49h3v4h-3zM8-37h3v4H8zM14-37h3v4h-3zM20-37h3v4h-3zM8-30h3v4H8zM14-30h3v4h-3zM20-30h3v4h-3z"/>
      <path d="${[...Array(8)].map((_, i) => `M${38 + i * 12.6}-24v-27`).join('')}M38-42h88M38-33h88" stroke="#0A1230" stroke-opacity=".28" stroke-width="1"/>
      ${[...Array(n)].map((_, i) => cont(38 + i % 7 * 12.6, -33 - (i / 7 | 0) * 9, i * 3 + (i / 7 | 0), i === n - 1 && nueva ? 'tor-pone' : '')).join('')}
      <path d="M2-24h122l6-7h20Q147-9 134 5H13Q3-1 2-24z" fill="${h}"/><path d="M5-8h137q-3 7-8 13H13Q7 1 5-8z" fill="${h2}"/><path d="M8-1h130l-4 6H13q-3-2-5-6z" fill="#C23B52"/><path d="M2-24h122l6-7h20l-.7 2.800H131l-6 7H2.300z" fill="${h3}"/><path d="M137-31h13Q147-9 134 5q5-18 3-36z" fill="#fff" opacity=".14"/>
      <g fill="#0A1230" opacity=".45"><circle cx="16" cy="-15" r="1.400"/><circle cx="23" cy="-15" r="1.400"/><circle cx="30" cy="-15" r="1.400"/></g><path d="M136-22v7m-3-3q3 5 6 0" stroke="#fff" stroke-width="1.300" fill="none" opacity=".8"/></g>
    <path d="M-4 5q9-5 18 0t18 0 18 0 18 0 18 0 18 0 18 0 18 0q3 3-4 6H2z" class="tor-agua"/><path d="M126 4q8-9 16-2 7 5 15 3-9 7-29 6z" fill="#fff" opacity=".9"/>`;
  const TUYO = ['#2B3F94', '#1B2967', '#5067C9', '#FFC24D'], SUYO = ['#B8442F', '#7C2A1C', '#E27158', '#4FB892'];
  const grua = (x, y, k, c, c2) => `<g transform="translate(${x} ${y}) scale(${k})" stroke-linejoin="round"><path d="M8 0V-104M44 0V-104" stroke="${c2}" stroke-width="6"/><path d="M0 4V-104M36 4V-104" stroke="${c}" stroke-width="6"/><path d="M0-30h44M0-62h44M0-30 36-62" stroke="${c}" stroke-width="3.500" fill="none"/><path d="M-76-108H66v8H-76z" fill="${c}"/><path d="M-76-102H66v3H-76z" fill="${c2}"/><path d="M18-108V-142L-70-108M18-142 62-108" stroke="${c}" stroke-width="3" fill="none"/><path d="M22-118h18v10H22z" fill="#fff"/><path class="tor-luz" d="M25-115h6v4h-6z"/><path d="M-52-100v22M-44-100v22" stroke="#1E2026" stroke-width="1.200"/><path d="M-58-80h20v4h-20z" fill="#1E2026"/><path d="M-4 4h8v5h-8zM32 4h8v5h-8z" fill="#1E2026"/></g>`;
  const PROA = [160, 302], carril = { mio: [248, 1], suyo: [174, .74] };
  const sitio = (q, f) => { const [y, k] = carril[q]; return `transform:translate(${(PROA[0] + (PROA[1] - PROA[0]) * f - 150 * k).toFixed(1)}px,${y}px) scale(${k})`; };
  const luz = () => { const h = G.hora(); return h >= 5 && h < 8 ? 'alba' : h >= 8 && h < 17 ? 'dia' : h >= 17 && h < 20 ? 'ocaso' : 'noche'; };
  // avance de cada barco entre la salida y el puerto. Si alguien pasa su meta, el primero marca el puerto
  const avance = (k, r) => { const a = k.t / k.meta, b = r ? r.t / (CADA * r.z) : 0, m = Math.max(1, a, b); return [a / m, b / m]; };
  const mar = (c, { mini, nueva } = {}) => {
    const k = cuentas(c), r = k.b.r ? dato(c).riv : null, [fa, fb] = avance(k, r), L = luz(), noche = L === 'noche', ola = (y, a, n, cls) => `<path class="tor-ola ${cls}" d="M-80 ${y}q${n / 2}-${a} ${n} 0${`t${n} 0`.repeat(Math.ceil(560 / n))}V370H-80z"/>`;
    const chispas = `<path d="${[[20, 186], [58, 196], [236, 190], [268, 204], [12, 224], [222, 222], [250, 238], [196, 262], [262, 262], [36, 268]].map(([x, y], i) => `M${x} ${y}q5-3 10 0t10 0${i % 2 ? 't10 0' : ''}`).join('')}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.600" stroke-linecap="round"/>`;
    const dice = r ? `Carrera: tu grupo lleva ${k.t} de ${k.meta} cajas y ${r.n} lleva ${r.t} de ${CADA * r.z}` : `El barco de tu grupo lleva ${k.t} de ${k.meta} cajas`;
    return `<div class="tor-mar tor-${L} ${mini ? 'tor-mini' : ''}"><svg viewBox="${mini ? '0 48 390 244' : '0 0 390 364'}" role="img" aria-label="${esc(dice)}">
      <defs><linearGradient id="tor-c${mini ? c : ''}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="tor-s1"/><stop offset="1" class="tor-s2"/></linearGradient></defs>
      <path d="M0 0h390v132H0z" fill="url(#tor-c${mini ? c : ''})"/>
      ${noche ? `<g fill="#fff">${[[30, 20], [72, 48], [118, 16], [164, 40], [214, 22], [250, 58], [48, 78], [140, 72], [356, 18], [318, 40]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1 + i % 3 * .4}"/>`).join('')}</g><circle cx="92" cy="58" r="17" fill="#FFF0BF"/><circle cx="86" cy="54" r="3.500" fill="#E8D491"/><circle cx="97" cy="64" r="2.500" fill="#E8D491"/>` : `<circle cx="92" cy="${L === 'dia' ? 48 : 92}" r="34" class="tor-sol" opacity=".25"/><circle cx="92" cy="${L === 'dia' ? 48 : 92}" r="21" class="tor-sol"/>`}
      <g class="tor-nube"><path d="M168 54q2-12 14-11 6-12 19-7 12-4 15 8 12 0 12 10z"/><path d="M20 88q2-8 11-7 5-9 15-5 9-2 11 6 8 0 9 6z" opacity=".8"/></g>
      <path class="tor-lejos" d="M0 118q30-16 62-9 26-22 60-12 30-10 54 6 34-12 66 2 28-10 52-2 30-16 96-9v44H0z"/><path class="tor-cerca" d="M0 126q40-10 86-3 44-10 92 0 50-8 88-2 40-12 124-9v24H0z"/>
      <path class="tor-m1" d="M0 128h390v240H0z"/>${ola(146, 3, 26, 'tor-m2')}<g class="tor-brillo"><path d="M62 131h60v2H62zM74 137h40v2H74zM80 143h26v2H80zM66 151h54v2.400H66zM78 158h34v2.400H78z"/></g>
      ${grua(322, 158, .62, '#8E9BC0', '#6B789E')}
      ${ola(168, 4, 34, 'tor-m3')}
      ${r ? `<g class="tor-nave" data-q="suyo" style="${sitio('suyo', fb)}">${nave(lleno(fb >= 1 ? 1 : r.t / (CADA * r.z), r.t), SUYO)}</g>` : `<g class="tor-velero" transform="translate(206 182)"><path d="M0 0h30l-6 7H6z" fill="#fff"/><path d="M14-2V-30L30-4zM12-2V-24L2-4z" fill="#fff" opacity=".92"/><path d="M12-2V-24L2-4z" fill="#FFC24D"/></g>`}
      ${ola(212, 5, 44, 'tor-m4')}
      ${chispas}
      <path d="M334 146h56v134h-88z" class="tor-piso"/><path d="M334 146l-32 134v12l32-136z" class="tor-muro"/><path d="M302 280h88v14h-88z" class="tor-muro"/><path d="M344 146l-28 134M390 190h-66M390 232h-76" stroke="#0A1230" stroke-opacity=".12" stroke-width="1.500"/>
      <g transform="translate(346 166) scale(1.250)">${cont(0, 0, 3)}${cont(14, 0, 1)}${cont(6, -9, 0)}</g>
      <g class="tor-meta"><path d="M307 168 301 262" stroke="#fff" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/><path d="M302 172q5 5 10 0l-2-8h-6zM294 266q7 7 14 0l-3-11h-8z" fill="#E5484D"/><path d="M307 164v-20M301 255v-28" stroke="#fff" stroke-width="2"/><path d="M308 144h13l-4 4 4 4h-13zM302 227h17l-5 5.500 5 5.500h-17z" fill="#fff"/><path d="M308 144h6v4h-6zM302 227h8v5.500h-8zM314 148h3l4 4h-7zM310 232.500h4l5 5.500h-9z" fill="#1E2026"/></g>
      <g transform="translate(342 244) scale(1.600)">${cont(0, 0, 4)}${cont(14, 0, 2)}${cont(0, -9, 1)}</g>${grua(338, 270, 1, '#F2B233', '#B97F14')}
      <g class="tor-nave" data-q="mio" style="${sitio('mio', fa)}">${nave(lleno(k.t / k.meta, k.t), TUYO, nueva)}</g>
      ${ola(276, 5, 52, 'tor-m5')}
      ${mini ? '' : `<path d="M0 298 390 292V364H0z" class="tor-piso"/><path d="M0 298 390 292v5L0 303z" fill="#fff" opacity=".4"/><path d="M0 303 390 297v7L0 311z" fill="#F2B233"/><path d="${[...Array(20)].map((_, i) => `M${i * 20} ${303.2 - i * .31}h9l-6 7.600h-9z`).join('')}" fill="#1E2026"/><path d="M92 311 66 364M206 309l-6 55M312 306l20 58M0 336l390-6" stroke="#0A1230" stroke-opacity=".13" stroke-width="1.500"/><g fill="#39415A"><path d="M344 284h16v14h-16zM340 280h24v6h-24z"/></g><path d="M340 280h24v2h-24z" fill="#7C87A8"/>`}
    </svg>${r ? `<b class="tor-pil suyo" style="${pil('suyo', fb, mini)}"><i></i>${r.t} de ${CADA * r.z}</b>` : ''}<b class="tor-pil mio" style="${pil('mio', fa, mini)}"><i></i>${k.t} de ${k.meta}</b>${mini ? '' : muelle(c, k)}</div>`;
  };
  const pil = (q, f, mini) => { const [, k] = carril[q], x = PROA[0] + (PROA[1] - PROA[0]) * f - 78 * k, y = q === 'mio' ? 277 : 106, H = mini ? 244 : 364; return `left:${x / 3.9}%;top:${(y - (mini ? 48 : 0)) / H * 100}%`; };
  const caja = (k) => { const [a, b, c] = PINTA[k % 5]; return `<svg viewBox="0 0 60 58" aria-hidden="true"><ellipse cx="31" cy="52" rx="28" ry="5" fill="#0A1230" opacity=".25"/><path d="M3 17h40v35H3z" fill="${a}"/><path d="M3 17 15 6h42L43 17z" fill="${b}"/><path d="M43 17 57 6v34L43 52z" fill="${c}"/><path d="M19 17h8v35h-8z" fill="#fff" opacity=".38"/><path d="M19 17 31 6h8L27 17z" fill="#fff" opacity=".55"/><path d="M7 38h9v9H7z" fill="#fff"/><path d="M9 41h5M9 44h3.500" stroke="${c}" stroke-width="1.500"/><path d="M33 31v10m-3.500-6.500L33 31l3.500 3.500M30 44h6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`; };
  const PILA = [[22.5, 81.5], [35, 83.5], [47.5, 82]]; // % de la escena
  const muelle = (c, k) => { const n = Math.min(3, k.pend), dice = k.pend ? (k.pend > 1 ? `Arrastra tus ${k.pend} cajas al barco` : 'Arrastra tu caja al barco') : k.arriba >= TOPE ? 'Ya subiste todas las tuyas' : k.arriba ? 'Tus cajas ya van en el barco' : 'Aquí llegan tus cajas'; return `<div class="tor-nico">${D.bot(k.t >= k.meta ? 'trofeo' : k.pend ? 'feliz' : 'ok')}</div>${PILA.slice(0, n).map(([x, y], i) => `<div class="tor-caja ${i === n - 1 ? 'toma' : ''}" style="left:${x}%;top:${y}%">${caja(k.arriba + n - i)}</div>`).join('')}<p class="tor-dice" id="tord">${dice}</p>`; };

  /* ---------- pantalla del torneo ---------- */
  let ab = null; // {c, y, g}
  const abre = async (g) => {
    if (!G.yo && !demos[g.c]) return; const y = scrollY; tapa(); window.scrollTo(0, 0); ab = { c: g.c, g, y }; G.fueraChat = () => { suelta(); ab = null; G.fueraChat = null; };
    stage.innerHTML = `<div class="bar chatbar"><button data-tor="sale" aria-label="Regresar">${ic.volver}</button><h1>${esc(g.n)}</h1></div><div class="body" id="torp"><div></div></div><div></div>`;
    pinta(); await trae(g); if (ab?.c === g.c && !dato(g.c).extra) pinta();
  };
  const sale = () => { const y = ab?.y || 0; suelta(); ab = null; G.fueraChat = null; quit(); window.scrollTo(0, y); };
  const quienes = (b) => Object.entries(b.m).map(([u, m]) => ({ ...seguroP({ apodo: m.a, foto: m.f, color: m.k }), u, n: +m.n || 0 })).sort((a, b) => (b.u === uid()) - (a.u === uid()) || a.apodo.localeCompare(b.apodo, 'es'));
  const dueno = (c) => demos[c] || G.tabla(c)?.dueno === uid();
  const enlace = (t) => location.origin + location.pathname.replace(/index\.html$/, '') + '?torneo=' + t, texto = (g, t) => `El grupo "${g.n}" reta al tuyo en Nico: gana el barco que complete más de su meta esta semana. Lo acepta quien creó tu grupo: ${enlace(t)} También puede abrir su grupo en Nico, tocar "Tengo un reto" y poner ${t}`;
  const reto = (g) => {
    const d = dato(g.c), b = barco(g.c), yoD = dueno(g.c);
    if (b.r && d.riv) { const r = d.riv, k = cuentas(g.c); return `<section class="tor-duelo" aria-label="Los dos grupos"><div class="mio"><i></i><b>${esc(g.n)}</b><span>${s1(b.z, 'persona', 'personas')}</span><strong>${Math.round(100 * k.t / k.meta)}%<small>de su meta</small></strong></div><div class="suyo"><i></i><b>${esc(String(r.n))}</b><span>${s1(+r.z, 'persona', 'personas')}</span><strong>${Math.round(100 * r.t / (CADA * r.z))}%<small>de su meta</small></strong></div><p>Gana quien complete más de su meta: 5 cajas por persona, así compiten parejo grupos grandes y chicos.</p></section>`; }
    if (b.r) return `<section class="card tor-reto"><div><h2>Esperando rival</h2><p>${yoD ? 'Mándale este código a quien creó el otro grupo.' : 'Falta que el otro grupo acepte el reto.'} Si nadie acepta, su barco sigue igual.</p></div><p class="tor-cod" aria-label="${[...b.r].join(' ')}"><span>${b.r.slice(0, 4)}</span><span>${b.r.slice(4)}</span></p><div class="two"><button class="btn chico" data-tor="manda">${navigator.share ? 'Compartir' : 'Copiar reto'}</button>${yoD ? '<button class="btn sec chico" data-tor="cancela">Cancelar reto</button>' : ''}</div></section>`;
    return `<section class="card tor-reto"><div><h2>Corran contra otro grupo</h2><p>${yoD ? 'Crea un reto y mándalo. Cuentan las cajas de toda esta semana.' : 'Quien creó tu grupo puede retar a otro. Pídeselo en el chat.'}</p></div>${yoD ? '<div class="two"><button class="btn chico" data-tor="reta">Crear reto</button><button class="btn sec chico" data-tor="codigo">Tengo un reto</button></div>' : ''}</section>`;
  };
  const AVISO = { no: 'El torneo todavía no está disponible. Tu grupo, su tabla y su chat siguen igual.', red: 'No se pudo leer el barco. Revisa tu internet.' };
  const pinta = (nueva) => {
    const caja = $('#torp>div'); if (!caja || !ab) return; const g = ab.g, c = g.c, d = dato(c), k = cuentas(c);
    if (!d.t && !d.b) { caja.innerHTML = d.mal || d.no ? `<div class="tor-nada">${D.bot('piensa')}<h2>${d.mal === 'red' ? 'Sin conexión' : 'Ya casi'}</h2><p role="status">${AVISO[d.mal || 'no']}</p><button class="btn sec" data-tor="otra">Intentar otra vez</button></div>` : '<p role="status" class="mut">Buscando el barco de tu grupo…</p>'; return; }
    const Q = quienes(k.b), falta = PUNTOS - puntosDe(sem()) % PUNTOS, f = final(d.prev);
    caja.innerHTML = `<div class="tor-tit"><h2 id="torh" role="status">${titular(c)}</h2><p>${quedan()}</p></div>${mar(c, { nueva })}
      <div class="tor-haz">${k.pend ? `<button class="btn" data-tor="sube">Subir ${k.pend === 1 ? 'mi caja' : `mis ${k.pend} cajas`}</button>` : `<button class="btn" data-tor="estudia">Hacer una lección</button><p class="mut">${k.arriba >= TOPE ? `Ya pusiste ${TOPE} cajas, el máximo por persona. Lo que sigue depende de tu grupo.` : `Te ${falta === 1 ? 'falta' : 'faltan'} ${s1(falta, 'punto', 'puntos')} para tu siguiente caja.`}</p>`}<p role="status" id="torz" class="mut">${d.mal ? AVISO[d.mal] : ''}</p></div>
      ${reto(g)}
      <section class="tor-quien"><h2>Cargaron esta semana</h2>${Q.length ? `<ul>${Q.map(m => `<li>${avatar(m)}<b>${m.u === uid() ? 'Tú' : esc(m.apodo)}</b><span>${cajas(m.n + (m.u === uid() ? d.extra || 0 : 0))}</span></li>`).join('')}</ul>` : '<p class="mut">Nadie todavía. La primera caja puede ser tuya.</p>'}</section>
      ${f ? `<section class="tor-antes">${D.bot(f[2])}<div><h2>La semana pasada</h2><b>${f[0]}</b><p>${f[1]}${!d.prev.fin && !cerro(d.prev.s) ? ' Hoy todavía pueden llegar cajas del domingo.' : ''}</p></div></section>` : ''}
      <details><summary>Cómo funciona</summary><ul class="tor-como"><li>Cada 10 puntos son una caja. Una lección da de 10 a 15 puntos.</li><li>La meta son 5 cajas por cada persona que practicó esta semana o la pasada. Se cuentan 3 personas como mínimo.</li><li>Cada quien puede poner hasta ${TOPE} cajas por semana, para que el barco sea de todos.</li><li>Las cajas que no subas hoy se suben solas otro día.</li><li>El otro grupo solo ve el nombre de tu grupo, cuántas personas son y cuántas cajas llevan. No ve apodos ni quién cargó.</li><li>Si un grupo deja de cargar, su barco se queda donde iba y la carrera termina igual el domingo.</li><li>Las cajas las manda cada teléfono, así que jueguen limpio.</li></ul></details>
      <button class="liga" data-tor="refresca">Actualizar</button>`;
    arrastra();
  };
  const di = (t) => { if ($('#torz')) $('#torz').textContent = t; };

  /* ---------- subir cajas: se juntan un momento y se manda una sola escritura ---------- */
  const envia = async (g) => {
    const d = dato(g.c); clearTimeout(d.manda); d.manda = 0; const x = d.extra; if (!x) return;
    if (DEV && !demos[g.c]) { d.extra = 0; if (ab?.c === g.c) pinta(); return di('En modo de prueba no se suben cajas a tu grupo.'); }
    const n = cuentas(g.c).arriba;
    try { const b = await sube(g, n), antes = (d.b?.m[uid()]?.n || 0) + x; Object.assign(d, { b, t: Math.max(d.t, 1), extra: Math.max(0, d.extra - x - Math.max(0, b.m[uid()].n - antes)), no: 0 }); guarda(g.c); if (ab?.c === g.c && !agarrada) { const y = $('#torp').scrollTop; pinta(); $('#torp').scrollTop = y; } }
    catch (e) { d.extra = Math.max(0, d.extra - x); if (ab?.c === g.c) { pinta(); di(sinPermiso(e) ? AVISO.no : 'No se pudieron subir. Siguen en el muelle; revisa tu internet.'); } }
  };
  const suelta = () => { if (ab && dato(ab.c).extra) envia(ab.g); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) suelta(); });
  const pone = (n) => { const g = ab.g, d = dato(g.c), y = $('#torp').scrollTop; d.extra = (d.extra || 0) + n; const antes = $('#torp [data-q=mio]')?.style.transform; pinta(true); $('#torp').scrollTop = y; const e = $('#torp [data-q=mio]'), va = e.style.transform; if (antes && antes !== va && !A.calm.matches) e.animate([{ transform: antes }, { transform: va }], { duration: 480, delay: 120, easing: 'cubic-bezier(.3,.9,.3,1)', fill: 'backwards' }); navigator.vibrate?.(12); clearTimeout(d.manda); d.manda = setTimeout(() => envia(g), 1600); };
  const destino = () => { const s = $('#torp .tor-mar').getBoundingClientRect(), b = $('#torp [data-q=mio]').getBoundingClientRect(), m = s.width / 390; return { s, x: Math.max(s.left + 30, b.right - 75 * m), y: b.bottom - 62 * m }; };
  const vuela = (e, x0, y0, giro = 0) => { const q = destino(), r = e.getBoundingClientRect(), dx = q.x - r.left - r.width / 2 + x0, dy = q.y - r.top - r.height / 2 + y0; return e.animate([{ transform: `translate(${x0}px,${y0}px) rotate(${giro}deg)`, easing: 'ease-out' }, { transform: `translate(${(x0 + dx) / 2}px,${Math.min(y0, dy) - 46}px) scale(.8) rotate(${giro / 2}deg)`, offset: .5, easing: 'ease-in' }, { transform: `translate(${dx}px,${dy}px) scale(.26)` }], { duration: 420, fill: 'forwards' }); };
  const todas = () => {
    const k = cuentas(ab.c), L = $$('.tor-caja').reverse(), fin = () => ab && pone(k.pend); if (!k.pend) return; $('[data-tor=sube]').disabled = true; $('#torp').scrollTo({ top: 0 });
    if (A.calm.matches || !L.length) return fin(); L.forEach((e, i) => setTimeout(() => { if (!e.isConnected) return; e.style.zIndex = 6; const a = vuela(e, 0, 0); if (i === L.length - 1) a.onfinish = fin; }, i * 110));
  };
  let agarrada = false;
  const arrastra = () => {
    const e = $('.tor-caja.toma'), esc1 = $('#torp .tor-mar'); if (!e) return; let id = null, x0, y0, x = 0, y = 0, gx = 0, raf = 0, vx = 0, px = 0, mueve = 0;
    const sobre = () => { const r = e.getBoundingClientRect(), s = esc1.getBoundingClientRect(); return r.top + r.height / 2 < s.top + s.height * .78; };
    // la caja sigue al dedo y se inclina según qué tan rápido la mueves
    const cuadro = () => { raf = 0; if (id === null) return; vx += ((x - px) * 1.6 - vx) * .3; px = x; gx += (Math.max(-16, Math.min(16, vx)) - gx) * .35; e.style.transform = `translate(${x}px,${y}px) rotate(${gx.toFixed(1)}deg) scale(1.080)`; raf = requestAnimationFrame(cuadro); };
    e.onpointerdown = (m) => { if (id !== null) return; id = m.pointerId; agarrada = true; try { e.setPointerCapture(id); } catch {} x0 = m.clientX; y0 = m.clientY; mueve = 0; e.classList.add('va'); esc1.classList.add('tor-lista'); raf ||= requestAnimationFrame(cuadro); };
    e.onpointermove = (m) => { if (m.pointerId !== id) return; x = m.clientX - x0; y = m.clientY - y0; mueve = Math.max(mueve, Math.hypot(x, y)); esc1.classList.toggle('tor-encima', sobre()); };
    e.onpointerup = e.onpointercancel = (m) => {
      if (m.pointerId !== id) return; const bien = m.type === 'pointerup' && mueve > 8 && sobre(); cancelAnimationFrame(raf); raf = 0; id = null; agarrada = false; esc1.classList.remove('tor-lista', 'tor-encima');
      if (bien) { e.onpointerdown = null; e.style.transform = ''; if (A.calm.matches) return pone(1); const a = vuela(e, x, y, gx); a.onfinish = () => ab && pone(1); return; }
      e.classList.remove('va'); const de = e.style.transform; e.style.transform = ''; if (!A.calm.matches) e.animate(mueve < 8 ? [{ transform: 'none' }, { transform: 'translateY(-14px) rotate(-5deg)', offset: .35 }, { transform: 'none', offset: .7 }, { transform: 'scale(1.060,.93)', offset: .82 }, { transform: 'none' }] : [{ transform: de }, { transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.3,1.3,.5,1)' }); x = y = gx = vx = px = 0; if ($('#tord') && mueve < 8) $('#tord').textContent = 'Llévala hasta tu barco, el azul';
    };
  };

  /* ---------- retos ---------- */
  const VE = 'El otro grupo solo ve el nombre de tu grupo, cuántas personas son y cuántas cajas llevan. No ve apodos.';
  const fallo = (e, t) => sinPermiso(e) ? t : 'No se pudo. Revisa tu internet e intenta otra vez.';
  const reta = (g) => seguro('¿Retar a otro grupo?', `Te doy un código para el otro grupo. ${VE}`, 'Crear reto', async () => { const d = dato(g.c); await asienta(g); const b = await (await nube(g.c)).entra(g.c, d.s, g.n, await cuantos(g.c)); Object.assign(d, { b, riv: null, t: Date.now() }); guarda(g.c); pinta(); });
  const asienta = async (g) => { if (dato(g.c).extra) await envia(g); };
  const cancela = (g) => seguro('¿Cancelar el reto?', 'El código deja de servir. Puedes crear otro cuando quieras.', 'Cancelar reto', async () => { const d = dato(g.c); await asienta(g); try { d.b = await (await nube(g.c)).cancela(g.c, d.s, d.b.r); } catch (e) { if (!sinPermiso(e)) throw e; await trae(g, true); } guarda(g.c); pinta(); });
  const comparte = async (g) => { const t = texto(g, barco(g.c).r); try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); di('Reto copiado. Pégalo en un mensaje.'); } } catch (e) { if (e.name !== 'AbortError') di(`Comparte este código: ${barco(g.c).r}`); } };
  // desde un enlace o escribiendo el código. fijo: el grupo que ya está abierto
  const acepta = (c = '', fijo) => pregunta('Aceptar un reto', `Lo acepta quien creó el grupo. ${VE}`, 'Código de 8 letras y números', 12, 'Buscar reto', async (v) => {
    const k = limpia(v); if (k.length !== 8) return 'El código tiene 8 letras y números.'; const N = await cargaNube(); let r; try { r = await N.torneo.mira(k); } catch (e) { return fallo(e, AVISO.no); }
    if (!r) return 'No encontramos ese reto. Revisa el código o pide uno nuevo.'; if (r.s !== sem()) return 'Ese reto ya terminó. Pide uno nuevo.';
    const L = []; for (const g of fijo ? [fijo] : mios()) { const q = G.tabla(g.c)?.dueno || (await N.grupo.ver(g.c))?.dueno; if (q === uid()) L.push(g); }
    if (!L.length) return mios().length ? 'Este reto lo acepta quien creó tu grupo. Mándale el mismo enlace.' : 'Primero crea tu grupo en Perfil, Amigos. Luego abre otra vez el enlace.';
    elige(k, String(r.n), L);
  }, c);
  const elige = (k, n, L) => {
    sheet(`<div><h2>${esc(n)} te reta</h2><p>Cuentan las cajas de toda esta semana, hasta el domingo.</p></div>${L.length > 1 ? '<h3>¿Con qué grupo?</h3>' : ''}<div class="opts">${L.map(g => `<button class="opt" data-g="${g.c}"><b>${L.length > 1 ? esc(g.n) : `Aceptar con ${esc(g.n)}`}</b></button>`).join('')}</div><p role="status" id="gz" class="mut"></p><button class="btn sec" id="gc">Ahora no</button>`);
    $('#gc').onclick = closeSheet; $$('#sheet [data-g]').forEach(b => b.onclick = async () => {
      const g = L.find(x => x.c === b.dataset.g), d = dato(g.c), z = (t) => { if ($('#gz')) $('#gz').textContent = t; $$('#sheet [data-g]').forEach(x => x.disabled = false); }; $$('#sheet [data-g]').forEach(x => x.disabled = true); z('Un momento…'); $$('#sheet [data-g]').forEach(x => x.disabled = true);
      try { await asienta(g); await trae(g, true); if (d.b?.r) return z(d.b.r === k ? 'Ese reto es de este mismo grupo. Mándaselo a otro.' : 'Este grupo ya tiene un reto esta semana.'); d.b = await (await nube(g.c)).entra(g.c, d.s, g.n, await cuantos(g.c), k); d.t = 0; guarda(g.c); closeSheet(); await trae(g, true); ab ? pinta() : abre(g); }
      catch (e) { z(fallo(e, 'Ese reto ya tiene rival o ya no existe. Pide uno nuevo.')); }
    });
  };
  try { const u = new URL(location.href), c = u.searchParams.get('torneo'); if (c) { localStorage.setItem(INV, limpia(c)); u.searchParams.delete('torneo'); history.replaceState(null, '', u); } } catch {}
  const invita = () => { const c = lee(INV); if (!c || !G.yo || !G.S.intro || !stage.hidden || !$('#sheet').hidden || $('#tour')) return false; pon(INV); acepta(c); return true; };

  /* ---------- tarjeta dentro del grupo, en Amigos ---------- */
  const tarjeta = (g) => { const d = dato(g.c); if (!G.yo) return ''; if (!d.t && !d.b) return d.no || d.mal ? `<p class="mut tor-av">${AVISO[d.mal || 'no']}</p>` : ''; const k = cuentas(g.c); return `<button class="tor-abre" data-tor="abre" data-c="${g.c}">${mar(g.c, { mini: 1 })}<span><b>${titular(g.c)}</b><small>${k.pend ? `Tienes ${cajas(k.pend)} por subir` : k.b.r && !d.riv ? 'Esperando rival' : quedan()}</small></span>${ic.ir}</button>`; };
  const llena = () => $$('[data-torneo]').forEach(e => { const g = mios().find(x => x.c === e.dataset.torneo); if (g) e.innerHTML = tarjeta(g); });
  const repinta = () => { if (stage.hidden) llena(); };
  const pintaG = () => { llena(); if (G.yo) Promise.all(mios().map(g => trae(g))).then(repinta); };

  /* ---------- carrera de ejemplo, desde el modo de prueba. Todo pasa en el teléfono ---------- */
  const demo = () => {
    const c = 'DEMO', s = sem(), q = (n, a, f, k) => ({ n, a, f, k }), B = { s, t: 21, z: 8, m: { u1: q(7, 'Ana', 'faro', 'ama'), u2: q(5, 'Beto', 'tren', 'men'), u3: q(6, 'Caro', 'globo', 'ros'), u4: q(3, 'Dani', 'ancla', 'lav') }, r: 'PRUEBA22', l: 'a' }; let b = B;
    demos[c] = { mias: 4, ver: async (_, x) => x === s ? b : { ...B, s: x, t: 43 }, rival: async () => ({ n: 'Logística 3 B', t: 36, z: 12 }), carga: async (_, x, n, f) => b = { ...b, t: b.t + f.n - (b.m[uid()]?.n || 0), m: { ...b.m, [uid()]: f } }, entra: async () => b = { ...b, r: 'PRUEBA22', l: 'a' }, cancela: async () => b = { ...b, r: '', l: '' } };
    delete T[c]; abre({ c, n: '3 I, ejemplo' });
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-tor]'); if (!b) return; const q = b.dataset.tor, g = ab?.g;
    if (q === 'abre') return abre(mios().find(x => x.c === b.dataset.c)); if (!g) return;
    ({ sale, sube: todas, estudia: () => { suelta(); ab = null; G.fueraChat = null; quit(); ir('cont'); }, reta: () => reta(g), codigo: () => acepta('', g), manda: () => comparte(g), cancela: () => cancela(g), otra: async () => { b.disabled = true; await trae(g, true); pinta(); }, refresca: async () => { if (dato(g.c).extra) return; if (Date.now() - dato(g.c).t < 3e4) return di('Ya está al día.'); b.disabled = true; await trae(g, true); pinta(); } })[q]?.();
  });
  return { usa, sinc, olvida, invita, pinta: pintaG, tabla, rato, demo, abre };
})();
