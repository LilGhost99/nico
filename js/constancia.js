/* Constancia al terminar un curso: tu nombre pintado en el acero de un contenedor y una hoja de ruta con lo que aprendiste, una parada por unidad.
   Solo sale con todas las lecciones hechas y todos los exámenes en 80 o más; lo saltado no cuenta. En modo de prueba siempre dice que es una muestra.
   S.cons = { n: nombre, t: cuándo se escribió, f: { curso: fecha real en que terminó }, v: { curso: 1 si ya se abrió } }.
   Quien terminó antes de que esto existiera no tiene f: la imagen lleva la fecha de hoy y lo dice. Usa las piezas de js/compartir.js.
   Si el curso crece, nadie pierde su constancia: sigue con las unidades y la fecha de cuando terminó (ver gana). Al hacer las nuevas se actualiza y la fecha nueva va en f['mx13'], curso y número de unidades. */
window.CONSTANCIA = (() => {
  let X = null; // lo que presta app.js
  const P = COMPARTIR.piezas, { TINTA, escribe, criatura } = P, $ = (s) => document.querySelector('#stage ' + s);
  // Resumen de la meta (goal) de cada unidad, en el mismo orden. Si cambia una meta, cambia su renglón.
  const SABE = {
    mx: ['Explicar cómo entra y sale una mercancía de México', 'Saber a qué autoridad acudir', 'Leer un código arancelario', 'Preguntar lo necesario sobre un producto', 'Usar las Reglas Generales en orden', 'Ubicar el capítulo y revisar sus notas', 'Llegar a la fracción y al NICO, y explicar por qué', 'Calcular el valor en aduana y los\u00a0pagos', 'Saber qué permisos y normas pide una fracción', 'Seguir una importación completa', 'Decir quién responde con un Incoterm', 'Saber si un producto califica al\u00a0T-MEC', 'Elegir un programa para pagar menos\u00a0arancel'],
    ley: ['Encontrar una regla en la ley y a quién le\u00a0toca', 'Decir qué leyes rigen la aduana', 'Contar los plazos de una mercancía en el\u00a0recinto', 'Seguir un despacho y citar sus artículos', 'Explicar sobre qué se calcula el impuesto y quién lo debe', 'Elegir el régimen aduanero correcto', 'Defender a tiempo una mercancía embargada', 'Explicar cómo se obtiene y se pierde una\u00a0patente'],
    us: ['Contestarle a un comprador en inglés', 'Hablar de precio, pago y descuentos', 'Elegir el Incoterm y explicarlo', 'Revisar los documentos de un\u00a0embarque', 'Avisar de un retraso y hablar de demoras', 'Entender qué pasa al cruzar el puente', 'Saber quién declara y qué pide su\u00a0aduana', 'Describir un producto para clasificarlo allá', 'Explicar si un producto califica al\u00a0T-MEC', 'Calcular cuánto cuesta ponerlo allá', 'Saber qué agencia revisa un producto', 'Resolver reclamos y cartas de la\u00a0aduana']
  };
  const PINTA = { mx: { c: '#1B7A5B', o: '#115240', f: '#FFCF66' }, ley: { c: '#5E4DBB', o: '#3F3385', f: '#B4E8D3' }, us: { c: '#2F56B5', o: '#213C85', f: '#FFB27D' } }; // c pintura, o sombra, f fondo

  /* ---------- quién la puede sacar ---------- */
  const S = () => X.S, cons = () => S().cons || {}, pct = (u) => +S().done[u.id + '-6'] || 0, hoy = () => X.key(), fechaOk = (f) => /^\d{4}-\d\d-\d\d$/.test(f || '') ? f : '';
  const falta = (c) => { let l = 0, e = 0; for (const u of X.CURSOS[c].units) { for (let n = 0; n < 6; n++) if (!S().done[u.id + '-' + n]) l++; if (pct(u) < 80) { l++; e++; } } return { l, e }; };
  const completo = (c = S().curso) => !falta(c).l;
  // Unidades completas desde la primera, sin huecos. ANTES: cuántas tenía el curso antes de crecer y qué día creció
  const ANTES = { mx: [12, '2027-01-03'] }, seguidas = (c) => { const U = X.CURSOS[c].units, i = U.findIndex(u => pct(u) < 80 || [0, 1, 2, 3, 4, 5].some(n => !S().done[u.id + '-' + n])); return i < 0 ? U.length : i; };
  // Con cuántas unidades se ganó la constancia; 0 si todavía no. Con f ya la tenía. Sin f, es de antes si sus exámenes no traen fecha en el pasaporte o es de antes de crecer
  const gana = (c) => { const n = seguidas(c), U = X.CURSOS[c].units; if (n === U.length) return n; const [k, d] = ANTES[c] || []; return k && n >= k && (fechaOk(cons().f?.[c]) || U.slice(0, k).every(u => (S().pas?.f?.[u.id] || '') < d)) ? n : 0; };
  const lista = (c = S().curso) => gana(c) > 0;
  const pon = (o) => { S().cons = { ...cons(), ...o }; X.save(); };
  // app.js pregunta completo() antes de guardar el resultado y llama a esto después: solo cuenta si justo ahora se completó
  const anota = (antes) => { const c = S().curso, k = cons().f?.[c] ? c + X.CURSOS[c].units.length : c; if (!antes && completo(c) && !cons().f?.[k]) S().cons = { ...cons(), f: { ...cons().f, [k]: hoy() } }; };
  const dia = (c) => { const f = cons().f || {}; return fechaOk(completo(c) && f[c + X.CURSOS[c].units.length]) || fechaOk(f[c]); }; // la fecha que lleva la imagen
  // Dos teléfonos: el nombre más reciente, la fecha más vieja y lo abierto en cualquiera
  const une = (a = {}, b = {}) => { const [x, y] = (a.t || 0) >= (b.t || 0) ? [a, b] : [b, a], f = { ...a.f }; for (const c in b.f) f[c] = f[c] && f[c] < b.f[c] ? f[c] : b.f[c]; return { ...y, ...x, f, v: { ...a.v, ...b.v } }; };
  const limpio = (s) => String(s || '').replace(/[\u0000-\u001f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60).trim().normalize('NFC');
  const larga = (d) => new Date(d + 'T12:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
  const datos = (c, nombre = cons().n) => {
    const T = X.CURSOS[c].units, U = T.slice(0, gana(c) || T.length), f = dia(c), muestra = X.DEV || !lista(c), N = U.map(pct).filter(Boolean);
    return { c, nombre: limpio(nombre).replace(/\S{20}(?=\S)/gu, '$& '), muestra, curso: P.CUR[c], sabe: SABE[c].slice(0, U.length), n: U.length, lecciones: U.length * 7, prom: N.length ? Math.round(N.reduce((s, x) => s + x, 0) / N.length) : 90, prod: PRODUCTOS.P[S().prod] ? S().prod : 'termo',
      fecha: muestra ? 'Hecha en el modo de prueba. Aquí va la fecha.' : f ? `el ${larga(f)}` : `Hecha el ${larga(hoy())}. El curso lo terminó antes.` };
  };
  const AVISO = 'La da Nico, una app de práctica. No es un documento oficial ni tiene validez académica o legal.';

  /* ---------- materiales: acero corrugado, óxido, papel y tinta. Todo en lienzo, sin filtros, para que Safari lo pinte igual ---------- */
  const azar = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; // siempre el mismo desgaste
  const raya = (c, x0, y0, x1, y1, L) => { const g = c.createLinearGradient(x0, y0, x1, y1); L.forEach(([p, k]) => g.addColorStop(p, k)); return g; };
  const N0 = (a) => `rgba(6,10,28,${a})`, B0 = (a) => `rgba(255,255,255,${a})`;
  let granos = null;
  const grano = (c, x, y, w, h, a) => { // polvo fino sobre cualquier material
    if (!granos) { granos = document.createElement('canvas'); granos.width = granos.height = 220; const g = granos.getContext('2d'), I = g.createImageData(220, 220), r = azar(7); for (let i = 0; i < I.data.length; i += 4) { const v = r(); I.data[i] = I.data[i + 1] = I.data[i + 2] = v > .5 ? 255 : 0; I.data[i + 3] = Math.abs(v - .5) * 110; } g.putImageData(I, 0, 0); }
    c.save(); c.globalAlpha = a; c.fillStyle = c.createPattern(granos, 'repeat'); c.fillRect(x, y, w, h); c.restore();
  };
  // Las ondas de la lámina. Van encima de lo pintado: así el nombre se ve pintado en el acero y no pegado
  const ondas = (c, x, y, w, h, per) => {
    const n = Math.round(w / per), p = w / n; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    for (let i = 0; i < n; i++) { const a = x + i * p, f = (q, l, L) => { c.fillStyle = raya(c, a + q * p, 0, a + (q + l) * p, 0, L); c.fillRect(a + q * p - .3, y, l * p + .6, h); }; f(0, .38, [[0, B0(.16)], [.25, B0(.05)], [1, B0(0)]]); f(.38, .11, [[0, N0(.2)], [1, N0(.46)]]); f(.49, .38, [[0, N0(.3)], [.4, N0(.17)], [1, N0(.13)]]); f(.87, .13, [[0, B0(.04)], [1, B0(.24)]]); }
    c.fillStyle = raya(c, 0, y, 0, y + h, [[0, N0(.34)], [.05, B0(.07)], [.5, B0(0)], [1, N0(.34)]]); c.fillRect(x, y, w, h); c.restore();
  };
  // Golpes y óxido, más abajo que arriba
  const gasto = (c, x, y, w, h, n, s, no) => { // no: [x, y, x2, y2] donde hay letras
    const r = azar(s); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    for (let i = 0; i < n; i++) { const a = x + r() * w, b = y + Math.pow(r(), .55) * h, t = 2 + r() * 8; if (no && a > no[0] && a < no[2] && b > no[1] && b < no[3]) continue; c.fillStyle = ['#7B3F22', '#95512C', '#5E3020'][i % 3]; c.globalAlpha = .75; c.beginPath(); for (let k = 0; k < 7; k++) { const q = k / 7 * 6.28, d = t * (.5 + r() * .8); c.lineTo(a + Math.cos(q) * d, b + Math.sin(q) * d * .8); } c.fill(); if (r() > .55) { c.globalAlpha = 1; c.fillStyle = raya(c, 0, b, 0, b + t * 9, [[0, 'rgba(123,63,34,.42)'], [1, 'rgba(123,63,34,0)']]); c.fillRect(a - t * .35, b, t * .7, t * 9); } }
    c.lineWidth = 1.3; for (let i = 0; i < n * .8; i++) { const a = x + r() * w, b = y + r() * h; c.globalAlpha = .22; c.strokeStyle = r() > .4 ? '#fff' : '#06101c'; c.beginPath(); c.moveTo(a, b); c.lineTo(a + 14 + r() * 60, b + (r() - .5) * 16); c.stroke(); } c.restore();
  };
  const viga = (c, x, y, w, h, p) => { // perfil de acero, horizontal o vertical
    const ho = w > h; c.fillStyle = p.o; c.fillRect(x, y, w, h); c.fillStyle = raya(c, x, y, ho ? x : x + w, ho ? y + h : y, [[0, B0(.38)], [.08, B0(.14)], [.45, B0(.02)], [.8, N0(.22)], [1, N0(.55)]]); c.fillRect(x, y, w, h);
    c.save(); c.shadowColor = N0(.5); c.shadowBlur = 3; c.shadowOffsetY = 2; for (let i = 60; i < (ho ? w : h) - 40; i += 118) { const a = ho ? x + i : x + w / 2, b = ho ? y + h / 2 : y + i; c.fillStyle = c.createRadialGradient(a - 2, b - 2, 1, a, b, 8); c.fillStyle.addColorStop(0, '#EEF1F6'); c.fillStyle.addColorStop(1, '#7D8494'); c.beginPath(); c.arc(a, b, 7, 0, 7); c.fill(); } c.restore();
  };
  const esquina = (c, x, y, w, h) => { // la pieza de la que se engancha la grúa
    c.save(); c.shadowColor = N0(.5); c.shadowBlur = 10; c.shadowOffsetY = 4; c.fillStyle = raya(c, x, y, x + w, y + h, [[0, '#A7AEBD'], [.5, '#7A8192'], [1, '#4B5160']]); c.beginPath(); c.roundRect(x, y, w, h, 8); c.fill(); c.restore();
    c.strokeStyle = B0(.5); c.lineWidth = 2; c.beginPath(); c.roundRect(x + 2, y + 2, w - 4, h - 4, 7); c.stroke(); const a = w * .46, b = h * .36; c.fillStyle = '#12151F'; c.beginPath(); c.roundRect(x + (w - a) / 2, y + (h - b) / 2, a, b, b / 2); c.fill(); c.strokeStyle = B0(.35); c.beginPath(); c.roundRect(x + (w - a) / 2, y + (h - b) / 2 + 2, a, b, b / 2); c.stroke(); grano(c, x, y, w, h, .22);
  };
  const hoja = (c, x, y, w, h) => { // papel con grano, dobleces y la orilla de abajo arrancada
    const r = azar(21), ruta = () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h); for (let a = x + w; a > x; a -= 15) { c.lineTo(Math.max(x, a - 7), y + h - 7 - r() * 2); c.lineTo(Math.max(x, a - 15), y + h); } c.closePath(); };
    c.save(); c.shadowColor = N0(.55); c.shadowBlur = 34; c.shadowOffsetY = 16; c.fillStyle = '#FBFAF6'; ruta(); c.fill(); c.restore(); c.save(); ruta(); c.clip();
    c.fillStyle = raya(c, x, y, x + w, y + h, [[0, B0(.5)], [.6, 'rgba(120,104,70,.05)'], [1, 'rgba(120,104,70,.16)']]); c.fillRect(x, y, w, h); grano(c, x, y, w, h, .17);
    for (let i = 0; i < 150; i++) { c.strokeStyle = `rgba(110,92,60,${.08 + r() * .12})`; c.lineWidth = 1; const a = x + r() * w, b = y + r() * h; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + 5, b + r() * 8, a + 6 + r() * 9, b + r() * 6); c.stroke(); }
    for (const q of [1 / 3, 2 / 3]) { const b = y + h * q; c.fillStyle = raya(c, 0, b - 22, 0, b + 22, [[0, N0(0)], [.48, N0(.07)], [.5, N0(.17)], [.53, B0(.9)], [1, B0(0)]]); c.fillRect(x, b - 22, w, 44); } c.restore();
  };
  const curvas = (c, x, y, w, h, col) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = col; c.lineWidth = 2; c.globalAlpha = .13; for (const [cx, cy, f] of [[.2, .22, 1], [.92, .5, 2.1], [.36, .98, 3.3]]) for (let k = 1; k < 8; k++) { c.beginPath(); for (let t = 0; t <= 6.3; t += .1) { const d = k * w * .052 * (1 + .2 * Math.sin(t * 3 + f) + .1 * Math.sin(t * 5 + f * 2)); c.lineTo(x + cx * w + Math.cos(t) * d * 1.25, y + cy * h + Math.sin(t) * d); } c.closePath(); c.stroke(); } c.restore(); };
  // Sello de tinta en forma de celda de panal: es de Nico, no de una autoridad. Sin escudo, sin número y sin firma
  const tinta = (c, x, y, r, col, L) => {
    c.save(); c.translate(x, y); c.rotate(-.19); c.globalCompositeOperation = 'multiply'; c.strokeStyle = c.fillStyle = col; c.lineJoin = 'round'; const hex = (q) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); };
    c.globalAlpha = .9; c.lineWidth = r * .075; hex(r); c.stroke(); c.lineWidth = r * .022; hex(r * .87); c.stroke(); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    L.forEach(([t, q, s, a]) => { let k = s * r; do { c.font = P.fuente(900, k); P.aprieta(c, 0); k -= 1; } while (c.measureText(t).width > r * a); c.fillText(t, 0, q * r); }); c.globalCompositeOperation = 'source-over';
    const z = azar(5); c.fillStyle = '#FBFAF6'; for (let i = 0; i < 460; i++) { const a = z() * 6.28, d = Math.sqrt(z()) * r * 1.05; c.globalAlpha = .35 + z() * .5; c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, .5 + z() * r * .014, 0, 7); c.fill(); } c.restore();
  };
  // El sello que se rompió, colgado de una argolla del contenedor: sostiene la hoja
  const colgado = (x, y) => `<defs><linearGradient id="am" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset=".45" stop-color="#FFC22E"/><stop offset="1" stop-color="#D98E0B"/></linearGradient><linearGradient id="me" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F6FA"/><stop offset=".5" stop-color="#8F97A8"/><stop offset="1" stop-color="#555C6C"/></linearGradient></defs><g transform="translate(${x} ${y})">
    <path d="M-34-78h68v20h-68z" fill="url(#me)"/><circle cx="-24" cy="-68" r="4" fill="#3A4050"/><circle cx="24" cy="-68" r="4" fill="#3A4050"/><path d="M-22-62v18a22 22 0 0 0 44 0v-18" fill="none" stroke="#0A1230" stroke-opacity=".35" stroke-width="13" transform="translate(4 6)"/><path d="M-22-62v18a22 22 0 0 0 44 0v-18" fill="none" stroke="url(#me)" stroke-width="12"/>
    <circle cx="0" cy="30" r="17" fill="#8F97A8"/><circle cx="0" cy="30" r="10" fill="#1B2030"/><path d="M0 30C-30 8-22-30 2-26S26 4 4 34" fill="none" stroke="#0A1230" stroke-opacity=".28" stroke-width="10" transform="translate(4 7)"/><path d="M0 30C-30 8-22-30 2-26" fill="none" stroke="#D98E0B" stroke-width="10" stroke-linecap="round"/><path d="M2-26C26-22 26 6 4 34q-8 22-34 20" fill="none" stroke="url(#am)" stroke-width="10" stroke-linecap="round"/><path d="M2-29q16 2 18 22" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.500" stroke-linecap="round"/>
    <g transform="translate(44 44) rotate(16)"><rect x="-32" y="-18" width="86" height="54" rx="11" fill="#0A1230" opacity=".25" transform="translate(4 8)"/><rect x="-32" y="-18" width="86" height="54" rx="11" fill="url(#am)"/><rect x="-26" y="-12" width="74" height="42" rx="7" fill="none" stroke="#9A6404" stroke-opacity=".55" stroke-width="2.500"/><path d="M-4 9l11 11L29-3" fill="none" stroke="#3B2A05" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-24-15h66" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/></g></g>`;
  // Tarima con cajas de cartón y tu carga encima. 360 de ancho; el piso está en y = 0
  const tarima = (x, y, e, prod, baja) => { const caja = (a, b, w, h) => `<g transform="translate(${a} ${b})"><path d="M0 0h${w}v${h}H0z" fill="#C98F55"/><path d="M${w - 26} 0h26v${h}h-26z" fill="#A87140"/><path d="M0 ${h - 10}h${w}v10H0z" fill="#8E5C32" opacity=".55"/><path d="M0 0h${w}v4H0z" fill="#E9BE8B"/><path d="M${w / 2 - 22} 0h24v${h * .46}l-6-4-6 4-6-4-6 4z" fill="#EBCDA0"/><path d="M14 ${h - 18}v-24m-7 7 7-7 7 7M34 ${h - 18}v-24m-7 7 7-7 7 7" fill="none" stroke="#6B4322" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M${w - 74} ${h - 40}h40v24h-40z" fill="#fff"/><path d="M${w - 69} ${h - 35}v14m5-14v14m4-14v14m7-14v14m4-14v14m6-14v14m4-14v14" stroke="#1E2026" stroke-width="2.200"/></g>`;
    return `<g transform="translate(${x} ${y}) scale(${e})"><ellipse cx="180" cy="2" rx="196" ry="11" fill="#060A1C" opacity=".45"/><path d="M8-16h54v16H8zM152-16h54v16h-54zM298-16h54v16h-54z" fill="#7A4D2A"/><path d="M0-30h360v15H0z" fill="#C6925B"/><path d="M0-30h360v4H0z" fill="#E6BC88"/><path d="M0-9h360v9H0z" fill="#9C6A3C"/>${caja(6, -138, 156, 108)}${baja ? '' : caja(166, -112, 130, 82)}</g>${criatura(prod, 3, x + (baja ? 178 : 158) * e, y - (baja ? 182 : 262) * e, 150 * e)}`; };
  const FORMAS = { h: { n: 'Historia', W: 1080, H: 1920, e: 1 }, c: { n: 'Carta', W: 1650, H: 1275, e: 2 } }; // carta: 11 x 8.5 pulgadas a 300 puntos
  const alto = (c, t, o) => { c.save(); c.globalAlpha = 0; const y = escribe(c, t, { ...o, y: 0, cajas: [] }); c.restore(); return y; };
  // El tamaño más grande con el que caben todos: la lista se lee pareja
  const talla = (c, L, o, max, min) => { for (let s = max; s > min; s--) { const bien = L.every(t => { const q = []; c.save(); c.globalAlpha = 0; const y = escribe(c, t, { ...o, y: 0, max: s, min: s, cajas: q }); c.restore(); return y <= o.h && q.length <= o.filas && q.every(b => b.x2 - b.x <= o.w); }); if (bien) return s; } return min; };

  const pinta = async (d, forma = 'h') => {
    const F = FORMAS[forma], v = forma === 'h', p = PINTA[d.c], lz = document.createElement('canvas'), cj = []; lz.width = F.W * F.e; lz.height = F.H * F.e; const c = lz.getContext('2d'); c.scale(F.e, F.e);
    await Promise.all([600, 700, 800, 900].map(w => document.fonts.load(`${w} 60px Urbanist`, 'Añ9').catch(() => {})));
    try {
      const B = '#FFFFFF', [bx, by, bw, bh] = v ? [0, 0, 1080, 1920] : [36, 36, 1578, 1203], vg = v ? 70 : 54; // el contenedor; en carta deja el margen que la impresora no pinta
      c.fillStyle = B; c.fillRect(0, 0, F.W, F.H); c.fillStyle = p.c; c.fillRect(bx, by, bw, bh);
      // lo pintado en el acero
      const tx = v ? 76 : 108, tw = v ? 928 : 606, y1 = v ? 232 : 124, y2 = v ? 700 : 740, f9 = { x: tx, w: tw, color: B, cajas: cj };
      const oT = { ...f9, max: v ? 46 : 42, peso: 800, filas: 1, color: p.f }, oN = { ...f9, h: v ? 282 : 340, max: v ? 196 : 158, peso: 900, alto: .97, filas: 3 }, oC = { ...f9, max: v ? 50 : 44, peso: 800, alto: 1.1, filas: v ? 1 : 2 }, oF = { ...f9, max: v ? 36 : 32, peso: 700, alto: 1.2, filas: 2 };
      const tit = d.muestra ? 'Muestra de prueba, no es constancia' : 'Constancia de práctica', cur = `terminó el curso de ${d.curso}`, tot = alto(c, tit, oT) + alto(c, d.nombre, oN) + alto(c, cur, oC) + alto(c, d.fecha, oF) + 62;
      let y = y1 + Math.max(0, (y2 - y1 - tot) / 2); y = escribe(c, tit, { ...oT, y }) + 28; y = escribe(c, d.nombre, { ...oN, y }) + 16; y = escribe(c, cur, { ...oC, y }) + 12; escribe(c, d.fecha, { ...oF, y });
      const r = azar(11); c.fillStyle = p.c; for (let i = 0; i < 420; i++) { c.globalAlpha = .5 + r() * .5; c.beginPath(); c.ellipse(tx + r() * tw, y1 + r() * (y2 - y1), .8 + r() * 2.6, .6 + r() * 1.5, r() * 3, 0, 7); c.fill(); } c.globalAlpha = 1; if (v) escribe(c, 'lilghost99.github.io/nico', { x: 76, y: 1756, w: 500, max: 42, peso: 800, filas: 1, color: B, cajas: cj }); // pintura despostillada
      ondas(c, bx, by, bw, bh, v ? 90 : 80); gasto(c, bx, by, bw, bh, v ? 60 : 70, 3, [tx - 14, y1 - 80, tx + tw + 14, y2 + 10]); grano(c, bx, by, bw, bh, .13);
      viga(c, bx, by, bw, vg, p); viga(c, bx, by + bh - vg, bw, vg, p); if (!v) { viga(c, bx, by, 40, bh, p); viga(c, bx + bw - 40, by, 40, bh, p); } const ew = v ? 128 : 96, eh = v ? 92 : 76; for (const [a, b] of [[bx, by], [bx + bw - ew, by], [bx, by + bh - eh], [bx + bw - ew, by + bh - eh]]) esquina(c, a, b, ew, eh);
      // la hoja, con la ruta: una parada por unidad
      const [hx, hy, hw, hh] = v ? [54, 788, 972, 902] : [762, 112, 784, 1048], px = hx + 44, pw = hw - 88; c.save(); hoja(c, hx, hy, hw, hh); curvas(c, hx, hy, hw, hh, p.c);
      await P.pon(c, colgado(hx + hw / 2, hy + 4) + (v ? tarima(622, 1852, .88, d.prod, 1) : tarima(138, by + bh - vg - 2, 1.5, d.prod)), F.H, F.W);
      const ys = hy + (v ? 92 : 100), an = pw - (v ? 290 : 250); [[d.lecciones, 'lecciones', 0, .3], [d.n, 'exámenes', .33, .3], [d.prom + '%', 'de promedio', .64, .38]].forEach(([a, b, q, w]) => { const x = px + q * an, z = escribe(c, String(a), { x, y: ys, w: w * an, max: 76, peso: 900, filas: 1, color: p.c, cajas: cj }); escribe(c, b, { x, y: z + 2, w: w * an, max: 30, peso: 700, filas: 1, color: TINTA, cajas: cj }); });
      const sr = v ? 122 : 112; tinta(c, hx + hw - sr - 34, ys + (v ? 58 : 52), sr, '#C22742', d.muestra ? [['Muestra', -.12, .44, 1.3], ['de prueba', .26, .3, 1.2]] : [['Curso', -.2, .36, 1.1], ['terminado', .14, .36, 1.42], ['con Nico', .47, .24, 1]]);
      const yl = ys + (v ? 130 : 146), yt = escribe(c, 'Lo que ya sabe hacer', { x: px, y: yl, w: an, max: v ? 46 : 44, peso: 900, filas: 1, color: TINTA, cajas: cj }) + (v ? 12 : 26), ya = hy + hh - (v ? 130 : 152), filas = Math.ceil(d.n / 2), fh = (ya - yt - 30) / filas, col = pw / 2 + 8, R = v ? 27 : 26;
      const pos = (i) => [px + R + (i >= filas ? col : 0) + (i % 2 ? 9 : 0), yt + fh * (i % filas + .5)], via = new Path2D(); let [a, b] = pos(0); via.moveTo(a, b);
      for (let i = 1; i < d.n; i++) { const [m, n] = pos(i); if (i === filas) { const u = px + col - 26, t = yt + 2, q = b + fh / 2 + 9; via.lineTo(a, q - 22); via.quadraticCurveTo(a, q, a + 22, q); via.lineTo(u - 24, q); via.quadraticCurveTo(u, q, u, q - 24); via.lineTo(u, t + 20); via.bezierCurveTo(u, t - 16, m, t - 16, m, n); } else via.bezierCurveTo(a + (i % 2 ? -10 : 10), b + fh * .5, m + (i % 2 ? -10 : 10), n - fh * .5, m, n); [a, b] = [m, n]; }
      c.lineCap = 'round'; c.lineJoin = 'round'; for (const [w, k, g] of [[17, p.o], [12, '#4A4F5C'], [2.2, '#FFE39A', [9, 9]]]) { c.lineWidth = w; c.strokeStyle = k; c.setLineDash(g || []); c.stroke(via); } c.setLineDash([]);
      const oL = { w: col - 2 * R - 70, h: fh - (fh > 90 ? 20 : v ? 6 : 16), peso: 700, alto: 1.07, filas: 3 }, tl = talla(c, d.sabe, oL, v ? 36 : 38, 24);
      d.sabe.forEach((t, i) => { const [m, n] = pos(i), x = px + 2 * R + 24 + (i >= filas ? col : 0), o = { ...oL, x, max: tl, min: tl }; c.save(); c.shadowColor = N0(.4); c.shadowBlur = 7; c.shadowOffsetY = 3; c.fillStyle = B; c.beginPath(); c.arc(m, n, R, 0, 7); c.fill(); c.restore(); c.fillStyle = p.c; c.beginPath(); c.arc(m, n, R - 5, 0, 7); c.fill(); c.font = P.fuente(900, R * 1.06); P.aprieta(c, 0); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = B; c.fillText(i + 1, m, n + R * .37); escribe(c, t, { ...o, y: n - alto(c, t, o) / 2, color: TINTA, cajas: cj }); });
      c.strokeStyle = p.c; c.globalAlpha = .45; c.lineWidth = 2.5; c.setLineDash([12, 9]); c.beginPath(); c.moveTo(px, ya); c.lineTo(px + pw, ya); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
      const na = v ? 112 : 118; await P.abeja(c, ['alaI', 'alaD', 'brazoI', 'brazoD', 'cuerpo', 'cejaI', 'cejaD'], px - 14, ya + 10, na);
      escribe(c, AVISO, { x: px + na + 8, y: ya + (v ? 18 : 20), w: pw - na - 8, h: v ? 104 : 118, max: 36, peso: 700, alto: 1.16, filas: 3, color: TINTA, cajas: cj }); c.restore();
      const saca = (m, q) => new Promise((ok, no) => lz.toBlob(b => b ? ok(b) : no(new Error('sin imagen')), m, q)); return { blob: await saca('image/jpeg', v ? .93 : .9), cajas: cj }; // con textura, PNG pesaría varias veces más
    } finally { lz.width = lz.height = 0; }
  };

  /* ---------- las pantallas ---------- */
  let y0 = 0, hecha = {}, url = '';
  const sale = () => { hecha = {}; X.quit(); window.scrollTo(0, y0); };
  const marco = (cuerpo, pie) => { X.stage.innerHTML = `<div class="bar"><button id="ctx" aria-label="Cerrar">${X.ic.x}</button></div><div class="body"><div class="cst">${cuerpo}</div></div><div class="foot"><div>${pie}</div></div>`; $('#ctx').onclick = sale; };
  const imagen = (c, f) => hecha[f] ||= pinta(datos(c), f).catch(e => { delete hecha[f]; throw e; });
  /* El contenedor visto por atrás, con el mismo acero que la constancia. Marco de 792 x 900 y dos puertas de 360 x 828 */
  const tubo = (c, x, h) => { c.fillStyle = N0(.38); c.fillRect(x + 7, 0, 17, h); c.fillStyle = raya(c, x, 0, x + 17, 0, [[0, '#6C7384'], [.3, '#F3F5F9'], [.55, '#B4BBC9'], [1, '#596072']]); c.fillRect(x, 0, 17, h); for (const y of [34, 250, 560, 770]) { c.fillStyle = raya(c, 0, y, 0, y + 30, [[0, '#C9CFDA'], [.5, '#8A91A1'], [1, '#4C5363']]); c.beginPath(); c.roundRect(x - 13, y, 43, 30, 5); c.fill(); c.fillStyle = '#31374A'; for (const k of [-5, 22]) { c.beginPath(); c.arc(x + k, y + 15, 3.5, 0, 7); c.fill(); } } };
  const pintaPuerta = (z, p, lado) => { z.width = 360; z.height = 828; const c = z.getContext('2d'); c.fillStyle = p.c; c.fillRect(0, 0, 360, 828); ondas(c, 22, 20, 316, 788, 79); gasto(c, 0, 0, 360, 828, 16, lado + 4); for (const [x, y, w, h] of [[0, 0, 360, 22], [0, 806, 360, 22], [0, 0, 22, 828], [338, 0, 22, 828]]) { c.fillStyle = p.o; c.fillRect(x, y, w, h); c.fillStyle = raya(c, x, y, w > h ? x : x + w, w > h ? y + h : y, [[0, B0(.3)], [.3, B0(.06)], [1, N0(.4)]]); c.fillRect(x, y, w, h); }
    for (const y of [90, 300, 510, 720]) { const x = lado ? 318 : 0; c.fillStyle = N0(.35); c.fillRect(x + 3, y + 6, 42, 34); c.fillStyle = raya(c, 0, y, 0, y + 34, [[0, '#B9C0CD'], [.5, '#7C8393'], [1, '#474D5C']]); c.beginPath(); c.roundRect(x, y, 42, 34, 5); c.fill(); } for (const x of [84, 258]) tubo(c, x, 828); grano(c, 0, 0, 360, 828, .14); };
  const pintaMarco = (z, p) => { z.width = 792; z.height = 900; const c = z.getContext('2d'); c.fillStyle = '#0B0E1B'; c.fillRect(0, 0, 792, 900); // adentro: paredes que se van al fondo y una luz cálida
    for (const [L, a, b] of [[[[36, 36], [150, 130], [150, 730], [36, 864]], 36, 150], [[[756, 36], [642, 130], [642, 730], [756, 864]], 756, 642]]) { c.beginPath(); L.forEach(q => c.lineTo(...q)); c.closePath(); c.save(); c.clip(); c.fillStyle = p.o; c.fillRect(36, 36, 720, 828); for (let i = 0; i < 9; i++) { const t = i / 9, x = a + (b - a) * (1 - (1 - t) ** 1.7); c.fillStyle = i % 2 ? N0(.3) : B0(.08); c.fillRect(Math.min(x, b), 36, Math.abs(b - x), 828); } c.fillStyle = raya(c, a, 0, b, 0, [[0, N0(.1)], [1, N0(.6)]]); c.fillRect(36, 36, 720, 828); c.restore(); }
    c.fillStyle = '#5B3B22'; c.beginPath(); [[36, 864], [150, 730], [642, 730], [756, 864]].forEach(q => c.lineTo(...q)); c.fill(); c.strokeStyle = N0(.5); c.lineWidth = 3; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(36 + i * 90, 864); c.lineTo(150 + i * 61.5, 730); c.stroke(); } const g = c.createRadialGradient(396, 430, 20, 396, 430, 420); g.addColorStop(0, 'rgba(255,214,130,.75)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.fillRect(36, 36, 720, 828);
    viga(c, 0, 0, 792, 38, p); viga(c, 0, 862, 792, 38, p); viga(c, 0, 0, 38, 900, p); viga(c, 754, 0, 38, 900, p); for (const [x, y] of [[0, 0], [704, 0], [0, 832], [704, 832]]) esquina(c, x, y, 88, 68); };
  const manija = (lado) => `<svg class="cst-ma" viewBox="0 0 64 18" aria-hidden="true"><path d="M${lado ? 8 : 56} 12h${lado ? 48 : -48}" stroke="#060A1C" stroke-opacity=".4" stroke-width="8" stroke-linecap="round"/><path d="M${lado ? 8 : 56} 8h${lado ? 48 : -48}" stroke="#8F97A8" stroke-width="8" stroke-linecap="round"/><path d="M${lado ? 8 : 56} 6.500h${lado ? 46 : -46}" stroke="#F4F6FA" stroke-width="2.500" stroke-linecap="round"/><circle cx="${lado ? 8 : 56}" cy="8" r="7" fill="#5A6172"/><circle cx="${lado ? 8 : 56}" cy="7" r="3" fill="#C9CFDA"/></svg>`;
  const escena = (sello) => `<div class="cst-esc"><canvas class="cst-mc"></canvas><div class="cst-int"></div><div class="cst-pu iz"><canvas></canvas>${manija(0)}<span class="cst-et"><small>Para</small><b></b></span></div><div class="cst-pu de"><canvas></canvas>${manija(1)}</div>${sello ? `<i class="cst-luz"></i><svg class="cst-se" viewBox="0 0 264 300" aria-hidden="true"><defs><linearGradient id="csA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset=".45" stop-color="#FFC22E"/><stop offset="1" stop-color="#D98E0B"/></linearGradient></defs><path id="ca" stroke="#D98E0B"/><path id="cb" stroke="#FFC22E"/><g id="cs"><circle r="44" fill="#0000"/><rect x="-32" y="-15" width="64" height="48" rx="11" fill="#060A1C" opacity=".35" transform="translate(3 6)"/><rect x="-32" y="-18" width="64" height="48" rx="11" fill="url(#csA)"/><rect x="-27" y="-13" width="54" height="38" rx="7" fill="none" stroke="#9A6404" stroke-opacity=".55" stroke-width="2"/><path d="M-24-15.500h48" stroke="#fff" stroke-opacity=".8" stroke-width="2.500" stroke-linecap="round"/><path d="M0-7v21m-9-8 9 9 9-9" fill="none" stroke="#3B2A05" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g><g class="cst-de"><circle r="21" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-width="3"/><circle r="11" fill="#fff"/></g></svg>` : ''}</div>`;
  const arma = (c) => { const p = PINTA[c], L = X.stage.querySelectorAll('.cst-esc canvas'); pintaMarco(L[0], p); pintaPuerta(L[1], p, 0); pintaPuerta(L[2], p, 1); };
  const etiqueta = (n) => { const e = $('.cst-et b'); if (e) { e.textContent = n || 'Tu nombre'; e.className = n.length > 34 ? 'mini' : n.length > 20 ? 'med' : ''; e.parentElement.classList.toggle('sin', !n); } };

  const nombre = (c, luego) => {
    marco(`<h1 tabindex="-1">${cons().n ? 'Corrige tu nombre' : '¿A nombre de quién va?'}</h1><div><label for="cn">Tu nombre completo</label><input type="text" id="cn" maxlength="60" autocomplete="name" autocapitalize="words" spellcheck="false" enterkeyhint="done"><p class="mut" id="cm" role="status">Así saldrá en tu constancia. Se guarda solo con tu avance.</p></div>${escena()}`, '<button class="btn" id="cl">Listo</button>');
    arma(c); const i = $('#cn'), b = $('#cl'), ve = () => { const n = limpio(i.value); etiqueta(n); b.disabled = !/\p{L}.*\p{L}/u.test(n); };
    i.value = cons().n || limpio(X.yo?.nombre); i.oninput = ve; i.onkeydown = (e) => { if (e.key === 'Enter' && !b.disabled) { e.preventDefault(); b.click(); } }; ve();
    b.onclick = () => { hecha = {}; pon({ n: limpio(i.value), t: Date.now() }); i.blur(); luego(); }; $('h1').focus({ preventScroll: true });
  };

  // El sello se jala con el dedo: se estira, aguanta y truena. El botón hace lo mismo.
  const sello = (c) => {
    imagen(c, 'h').catch(() => {});
    marco(`<h1 tabindex="-1">Terminaste el curso de ${c === 'ley' ? 'Legislación Aduanera' : X.CURSOS[c].n}</h1><p>Jala el sello y abre tu contenedor.</p>${escena(1)}`, '<button class="btn" id="cl">Romper el sello</button>');
    arma(c); etiqueta(cons().n || ''); const E = $('.cst-esc'), g = $('#cs'), a = $('#ca'), b = $('#cb'), A1 = [96, 158], A2 = [168, 158], R0 = [132, 178], LIM = 92; let de = null, x = 0, y = 0, roto = false, cuadro = 0;
    const dibuja = () => { const X1 = R0[0] + x, Y1 = R0[1] + y, t = Math.min(1, Math.hypot(x, y) / LIM); g.setAttribute('transform', `translate(${X1} ${Y1}) rotate(${x / 4})`); [[a, A1, -20], [b, A2, 20]].forEach(([e, p, k]) => { e.setAttribute('d', `M${p}Q${(p[0] + X1 + k) / 2} ${(p[1] + Y1) / 2 + 12 * (1 - t)} ${X1 + k} ${Y1}`); e.setAttribute('stroke-width', 8 - 4 * t); }); E.style.setProperty('--t', t); E.style.transform = t ? `translate(${x * .05}px,${y * .07}px) rotate(${x / 90}deg)` : ''; };
    const vuelve = () => { cancelAnimationFrame(cuadro); let vx = 0, vy = 0; const f = () => { vx = (vx - x * .22) * .76; vy = (vy - y * .22) * .76; x += vx; y += vy; if (Math.hypot(x, y, vx, vy) < .4) x = y = 0; else if (g.isConnected && !roto) cuadro = requestAnimationFrame(f); dibuja(); }; f(); };
    const truena = () => {
      if (roto) return; roto = true; window.SONIDO?.toca('romper'); $('.cst-de')?.remove(); cancelAnimationFrame(cuadro); $('#cl').disabled = true; try { navigator.vibrate?.([20, 40, 30]); } catch {}
      if (X.A.calm.matches) return ver(c, null, 1);
      const go = (e, k, o) => X.A.go(e, k, { fill: 'forwards', ...o }), X1 = R0[0] + x, Y1 = R0[1] + y;
      a.setAttribute('d', `M${A1}q-4 22 2 44`); b.setAttribute('d', `M${A2}q5 20-1 40`); [a, b].forEach((e, i) => { e.setAttribute('stroke-width', 8); go(e, [{ transform: `rotate(${i ? 70 : -70}deg)` }, { transform: `rotate(${i ? -24 : 24}deg)`, offset: .5 }, { transform: 'none' }], { duration: 420 }); });
      go(g, [{ transform: `translate(${X1}px,${Y1}px) rotate(0deg)`, opacity: 1 }, { transform: `translate(${X1 + x * .4 + 8}px,${Y1 + 220}px) rotate(150deg)`, opacity: 0 }], { duration: 460, easing: 'cubic-bezier(.4,0,.9,.6)' });
      go(E, [{ transform: E.style.transform || 'none' }, { transform: 'translateY(-9px) scale(1.02,.98)', offset: .35 }, { transform: 'none' }], { duration: 300 }); E.style.transform = '';
      E.style.setProperty('--t', 1); const S9 = $('.cst-se'); for (let i = 0; i < 12; i++) { const k = document.createElementNS('http://www.w3.org/2000/svg', 'path'), q = i / 12 * 6.28; k.setAttribute('d', 'M-3-2h6v4h-6z'); k.setAttribute('fill', i % 3 ? '#FFC22E' : '#fff'); S9.append(k); go(k, [{ transform: `translate(${X1}px,${Y1 - 14}px)`, opacity: 1 }, { transform: `translate(${X1 + Math.cos(q) * (50 + i % 4 * 16)}px,${Y1 - 14 + Math.sin(q) * (46 + i % 3 * 18) + 30}px) rotate(${i * 90}deg)`, opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.1,.7,.5,1)' }); }
      [['.iz', -82], ['.de', 82]].forEach(([s, k]) => go($(s + ' .cst-ma'), [{ transform: 'none' }, { transform: `rotate(${k * 1.12}deg)`, offset: .75 }, { transform: `rotate(${k}deg)` }], { duration: 300, delay: 200 }));
      const listo = new Promise(ok => setTimeout(ok, 480)); Promise.all([imagen(c, 'h'), listo]).then(([{ blob }]) => { if (!E.isConnected) return; const u = URL.createObjectURL(blob), m = new Image(); m.src = u; m.alt = ''; $('.cst-int').append(m); return m.decode().catch(() => {}).then(() => {
        if (!E.isConnected) return; $$se(); [['.iz', -1], ['.de', 1]].forEach(([s, k]) => go($('.cst-pu' + s), [{ transform: 'none' }, { transform: `rotateY(${k * 7}deg)`, offset: .2 }, { transform: `rotateY(${k * 112}deg)` }], { duration: 620, easing: 'cubic-bezier(.45,0,.25,1)' })); go($('.cst-luz'), [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
        go(m, [{ transform: 'translateY(6%) scale(.62)' }, { transform: 'none' }], { duration: 500, delay: 260, fill: 'both', easing: X.A.REBOTE }); setTimeout(() => { if (E.isConnected) ver(c, m.getBoundingClientRect(), 1); URL.revokeObjectURL(u); }, 900); }); }).catch(() => { if (E.isConnected) ver(c, null, 1); });
    };
    const $$se = () => [a, b].forEach(e => X.A.go(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }));
    g.onpointerdown = (e) => { if (roto) return; e.preventDefault(); cancelAnimationFrame(cuadro); de = [e.clientX, e.clientY, 264 / $('.cst-se').getBoundingClientRect().width]; g.setPointerCapture(e.pointerId); g.classList.add('jala'); $('.cst-de')?.remove(); };
    g.onpointermove = (e) => { if (!de || roto) return; const dx = (e.clientX - de[0]) * de[2], dy = (e.clientY - de[1]) * de[2], d = Math.hypot(dx, dy), k = 1 / (1 + d / 190); x = dx * k; y = dy * k; dibuja(); if (d > LIM) truena(); };
    g.onpointerup = g.onpointercancel = () => { if (!de) return; de = null; g.classList.remove('jala'); if (!roto) vuelve(); };
    $('#cl').onclick = () => { if (roto || X.A.calm.matches) return truena(); $('#cl').disabled = true; const t0 = performance.now(), f = (t) => { if (!g.isConnected || roto) return; const q = Math.min(1, (t - t0) / 260); x = 0; y = 58 * q * q; dibuja(); q < 1 ? requestAnimationFrame(f) : truena(); }; requestAnimationFrame(f); };
    dibuja(); $('h1').focus({ preventScroll: true }); X.A.go(g, [{ translate: '0 0' }, { translate: '0 9px' }, { translate: '0 0' }, { translate: '0 9px' }, { translate: '0 0' }], { duration: 1000, delay: 700 });
  };

  const puede = (f) => { try { return !!navigator.canShare?.({ files: [f] }); } catch { return false; } };
  // desde: de dónde sale la imagen al abrir el contenedor. nueva: recién abierta, con fiesta
  const ver = (c, desde, nueva) => {
    if (nueva && lista(c) && !cons().v?.[c]) pon({ v: { ...cons().v, [c]: 1 } });
    const d = datos(c); let f = 'h', archivo = null, vez = 0, modo = 'comparte';
    marco(`<h1 class="oculta" tabindex="-1">Tu constancia de ${X.CURSOS[c].n}</h1><div class="cst-img"><img id="ci" alt="" hidden></div><div class="seg" role="group" aria-label="Tamaño">${Object.entries(FORMAS).map(([k, o]) => `<button data-cf="${k}" aria-pressed="${k === f}">${k === 'h' ? 'Para historias' : 'Para imprimir'}</button>`).join('')}</div>`, '<p role="status" id="cm" class="mut"></p><button class="btn" id="cl" disabled>Compartir</button><button class="liga" id="cc">Corregir nombre</button>');
    const img = $('#ci'), b = $('#cl'), di = (t) => { if (b.isConnected) $('#cm').textContent = t; };
    const guarda = () => { if (P.IOS) return di('Mantén presionada la imagen para guardarla.'); const a = document.createElement('a'); a.href = url; a.download = archivo.name; document.body.append(a); a.click(); a.remove(); di('Imagen guardada en tus descargas.'); };
    const hazla = async () => {
      const yo = ++vez; b.disabled = true; di('');
      try {
        const { blob } = await imagen(c, f); if (yo !== vez || !img.isConnected) return; const antes = url, prim = img.hidden;
        archivo = new File([blob], `nico-constancia-${c}-${f === 'h' ? 'historia' : 'carta'}.${blob.type === 'image/jpeg' ? 'jpg' : 'png'}`, { type: blob.type }); url = URL.createObjectURL(blob); img.src = url; img.hidden = false; img.dataset.f = f; if (antes) setTimeout(() => URL.revokeObjectURL(antes), 1000);
        img.alt = `${d.muestra ? 'Muestra de prueba' : 'Constancia de práctica'}. ${d.nombre} terminó el curso de ${d.curso}: ${d.lecciones} lecciones, ${d.n} exámenes y ${d.prom}% de promedio. ${d.fecha} ${AVISO}`;
        if (prim && desde) { await img.decode().catch(() => {}); const r = img.getBoundingClientRect(); X.A.go(img, [{ transform: `translate(${desde.left + desde.width / 2 - r.left - r.width / 2}px,${desde.top + desde.height / 2 - r.top - r.height / 2}px) scale(${desde.height / r.height})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.25,.5,1)' }); } else X.A.go(img, [{ opacity: 0, transform: 'scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 240 });
        if (prim && nueva) X.A.lluvia(X.stage, 50);
        modo = modo !== 'guarda' && puede(archivo) ? 'comparte' : 'guarda'; b.textContent = modo === 'guarda' ? 'Guardar imagen' : 'Compartir'; b.disabled = false;
      } catch { if (yo === vez && b.isConnected) { di('No se pudo hacer la imagen.'); modo = 'otra'; b.textContent = 'Intentar otra vez'; b.disabled = false; } }
    };
    // iPhone solo abre Compartir dentro del toque: por eso la imagen ya está hecha
    b.onclick = () => { if (modo === 'otra') { modo = 'comparte'; return hazla(); } if (modo === 'guarda') return guarda(); let q; try { q = navigator.share({ files: [archivo] }); } catch (e) { q = Promise.reject(e); } q.catch(e => { if (e?.name === 'AbortError' || e?.name === 'InvalidStateError' || !b.isConnected) return; modo = 'guarda'; b.textContent = 'Guardar imagen'; di('Tu teléfono no dejó compartirla desde aquí. Puedes guardarla.'); }); };
    document.querySelectorAll('#stage [data-cf]').forEach(s => s.onclick = () => { if (f === s.dataset.cf) return; f = s.dataset.cf; s.parentElement.classList.toggle('der', f === 'c'); document.querySelectorAll('#stage [data-cf]').forEach(z => z.setAttribute('aria-pressed', z === s)); hazla(); });
    $('#cc').onclick = () => nombre(c, () => ver(c)); $('h1').focus({ preventScroll: true }); return hazla();
  };

  // Entrada única. La primera vez se pregunta el nombre y se rompe el sello; después sale directo
  const abre = (c = S().curso, { prueba = false } = {}) => { if (!prueba && !lista(c)) return; y0 = scrollY; hecha = {}; X.tapa(); const sigue = () => cons().v?.[c] && !prueba ? ver(c) : sello(c); cons().n && !prueba ? sigue() : nombre(c, sigue); };

  /* ---------- cuándo aparece ---------- */
  // Espera a que no haya lección, hoja, recorrido ni carga del álbum por festejar. Si se cierra la app antes, sale al volver.
  let espera = 0; const pendiente = () => lista() && cons().f?.[S().curso] && !cons().v?.[S().curso];
  const mira = () => { clearTimeout(espera); if (!pendiente()) return; espera = setTimeout(() => { if (X.R || !pendiente()) return; const caja = X.lee(X.KEY + ':caja'); if (!X.stage.hidden || !document.querySelector('#sheet').hidden || document.querySelector('#tour') || document.hidden || (caja && caja !== '[]')) return mira(); abre(); }, 750); };
  const boton = (c = S().curso) => lista(c) ? `<button class="btn sec cst-b" data-cst="${c}">${X.ic.sello}Ver mi constancia</button>` : '';
  const perfil = () => { const c = S().curso, { l, e } = falta(c), L = Object.keys(X.CURSOS).filter(k => lista(k)); return (l ? lista(c) ? `<p class="mut cst-fa">Tu constancia sigue siendo tuya. El curso creció: si haces ${l === 1 ? 'la lección que falta' : `las ${l} lecciones que faltan`}, se actualiza.</p>` : `<p class="mut cst-fa">Constancia: ${l === 1 ? 'falta 1 lección' : `faltan ${l} lecciones`}${e ? l === 1 ? ': su examen' : `, ${e === 1 ? '1 es examen' : `${e} son exámenes`}` : ''}.</p>` : '') + L.map(k => `<button class="caso" data-cst="${k}"><span class="ic cst-ic" style="--c:${PINTA[k].f}">${X.ic.sello}</span><span><b>Constancia de ${X.CURSOS[k].n}</b><small>${dia(k) ? `Terminaste el ${larga(dia(k))}` : 'Curso terminado'}</small></span>${X.ic.ir}</button>`).join(''); };
  document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-cst]'); if (b && X) abre(b.dataset.cst); });
  const usa = (x) => { X = x; X.A = A; mira(); };
  return { usa, lista, completo, gana, falta, anota, une, mira, boton, perfil, abre, pinta, datos, SABE, FORMAS };
})();
