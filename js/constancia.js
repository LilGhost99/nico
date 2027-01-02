/* Constancia al terminar un curso: un diploma formal que otorga Nico, con tu nombre, el curso, lo que aprendiste y el sello dorado. Se abre desde un contenedor sellado.
   Solo sale con todas las lecciones hechas y todos los exámenes en 80 o más; lo saltado no cuenta. En modo de prueba siempre dice que es una muestra.
   S.cons = { n: nombre, t: cuándo se escribió, f: { curso: fecha real en que terminó }, v: { curso: 1 si ya se abrió } }.
   Quien terminó antes de que esto existiera no tiene f: la imagen lleva la fecha de hoy. Usa las piezas de js/compartir.js.
   Si el curso crece, nadie pierde su constancia: sigue con las unidades y la fecha de cuando terminó (ver gana). Al hacer las nuevas se actualiza y la fecha nueva va en f['mx13'], curso y número de unidades. */
window.CONSTANCIA = (() => {
  let X = null; // lo que presta app.js
  const P = COMPARTIR.piezas, { TINTA } = P, $ = (s) => document.querySelector('#stage ' + s);
  // Resumen de la meta (goal) de cada unidad, en el mismo orden. Si cambia una meta, cambia su renglón.
  const SABE = {
    mx: ['Explicar cómo entra y sale una mercancía de México', 'Saber a qué autoridad acudir', 'Leer un código arancelario', 'Preguntar lo necesario sobre un producto', 'Usar las Reglas Generales en orden', 'Ubicar el capítulo y revisar sus notas', 'Llegar a la fracción y al NICO, y explicar por qué', 'Calcular el valor en aduana y los\u00a0pagos', 'Saber qué permisos y normas pide una fracción', 'Seguir una importación completa', 'Decir quién responde con un Incoterm', 'Saber si un producto califica al\u00a0T-MEC', 'Elegir un programa para pagar menos\u00a0arancel', 'Elegir la forma de pago según el\u00a0riesgo', 'Saber qué sistema usar en cada\u00a0trámite'],
    ley: ['Encontrar una regla en la ley y a quién le\u00a0toca', 'Decir qué leyes rigen la aduana', 'Contar los plazos de una mercancía en el\u00a0recinto', 'Seguir un despacho y citar sus artículos', 'Explicar sobre qué se calcula el impuesto y quién lo debe', 'Elegir el régimen aduanero correcto', 'Defender a tiempo una mercancía embargada', 'Explicar cómo se obtiene y se pierde una\u00a0patente', 'Saber cómo y cuándo defenderse de una\u00a0multa'],
    us: ['Contestarle a un comprador en inglés', 'Hablar de precio, pago y descuentos', 'Elegir el Incoterm y explicarlo', 'Revisar los documentos de un\u00a0embarque', 'Avisar de un retraso y hablar de demoras', 'Entender qué pasa al cruzar el puente', 'Saber quién declara y qué pide su\u00a0aduana', 'Describir un producto para clasificarlo allá', 'Explicar si un producto califica al\u00a0T-MEC', 'Calcular cuánto cuesta ponerlo allá', 'Saber qué agencia revisa un producto', 'Resolver reclamos y cartas de la\u00a0aduana']
  };
  const PINTA = { mx: { c: '#1B7A5B', o: '#115240', f: '#FFCF66' }, ley: { c: '#5E4DBB', o: '#3F3385', f: '#B4E8D3' }, us: { c: '#2F56B5', o: '#213C85', f: '#FFB27D' } }; // c pintura, o sombra, f fondo

  /* ---------- quién la puede sacar ---------- */
  const S = () => X.S, cons = () => S().cons || {}, pct = (u) => +S().done[u.id + '-6'] || 0, hoy = () => X.key(), fechaOk = (f) => /^\d{4}-\d\d-\d\d$/.test(f || '') ? f : '';
  const falta = (c) => { let l = 0, e = 0; for (const u of X.CURSOS[c].units) { for (let n = 0; n < 6; n++) if (!S().done[u.id + '-' + n]) l++; if (pct(u) < 80) { l++; e++; } } return { l, e }; };
  const completo = (c = S().curso) => !falta(c).l;
  // Unidades completas desde la primera, sin huecos. ANTES: cuántas tenía el curso cada vez que creció y qué día fue, de la más reciente a la más vieja
  const ANTES = { mx: [[13, '2027-01-03'], [12, '2027-01-03']], ley: [[8, '2027-01-03']] }, seguidas = (c) => { const U = X.CURSOS[c].units, i = U.findIndex(u => pct(u) < 80 || [0, 1, 2, 3, 4, 5].some(n => !S().done[u.id + '-' + n])); return i < 0 ? U.length : i; };
  // Con cuántas unidades se ganó la constancia; 0 si todavía no. Con f ya la tenía. Sin f, es de antes si sus exámenes no traen fecha en el pasaporte o es de antes de crecer
  const gana = (c) => { const n = seguidas(c), U = X.CURSOS[c].units; if (n === U.length) return n; return (ANTES[c] || []).some(([k, d]) => n >= k && (fechaOk(cons().f?.[c]) || U.slice(0, k).every(u => (S().pas?.f?.[u.id] || '') < d))) ? n : 0; };
  const lista = (c = S().curso) => gana(c) > 0;
  const pon = (o) => { S().cons = { ...cons(), ...o }; X.save(); };
  // app.js pregunta completo() antes de guardar el resultado y llama a esto después: solo cuenta si justo ahora se completó
  const anota = (antes) => { const c = S().curso, k = cons().f?.[c] ? c + X.CURSOS[c].units.length : c; if (!antes && completo(c) && !cons().f?.[k]) S().cons = { ...cons(), f: { ...cons().f, [k]: hoy() } }; };
  const dia = (c) => { const f = cons().f || {}; return fechaOk(f[c + gana(c)]) || fechaOk(f[c]); }; // la fecha que lleva la imagen
  // Dos teléfonos: el nombre más reciente, la fecha más vieja y lo abierto en cualquiera
  const une = (a = {}, b = {}) => { const [x, y] = (a.t || 0) >= (b.t || 0) ? [a, b] : [b, a], f = { ...a.f }; for (const c in b.f) f[c] = f[c] && f[c] < b.f[c] ? f[c] : b.f[c]; return { ...y, ...x, f, v: { ...a.v, ...b.v } }; };
  const limpio = (s) => String(s || '').replace(/[\u0000-\u001f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60).trim().normalize('NFC');
  const larga = (d) => new Date(d + 'T12:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
  const datos = (c, nombre = cons().n) => {
    const T = X.CURSOS[c].units, U = T.slice(0, gana(c) || T.length), f = dia(c), muestra = X.DEV || !lista(c), N = U.map(pct).filter(Boolean);
    return { c, nombre: limpio(nombre).replace(/\S{20}(?=\S)/gu, '$& '), muestra, curso: P.CUR[c], sabe: SABE[c].slice(0, U.length), n: U.length, lecciones: U.length * 7, prom: N.length ? Math.round(N.reduce((s, x) => s + x, 0) / N.length) : 90,
      fecha: muestra ? 'Aquí va la fecha' : larga(f || hoy()) };
  };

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
  const FORMAS = { h: { n: 'Historia', W: 1080, H: 1920, e: 1 }, c: { n: 'Carta', W: 1650, H: 1275, e: 2 } }; // carta: 11 x 8.5 pulgadas a 300 puntos
  const PAPEL = '#FCF9F0', ORO = '#B08A3A', GRIS = '#5A5D68';
  let serif = null; const trazo = (p) => p < 800 ? p : 600;
  const letra = (c, px, peso) => { c.font = peso ? P.fuente(trazo(peso), px) : `600 ${px}px Playfair, Georgia, serif`; };
  // Renglones centrados: baja el tamaño hasta que quepa. Devuelve dónde termina
  const centra = (c, t, { x, y, w, max, min = 24, filas = 1, alto = 1.14, color = TINTA, peso = 0, sep = 0 }) => {
    let s = max, L; for (; ; s -= 2) { letra(c, s, peso); P.aprieta(c, sep * s); L = []; let r = ''; for (const q of t.split(' ')) { const z = r ? r + ' ' + q : q; if (r && c.measureText(z).width > w) { L.push(r); r = q; } else r = z; } L.push(r); if (s <= min || (L.length <= filas && L.every(l => c.measureText(l).width <= w))) break; }
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = color; L.forEach((l, i) => c.fillText(l, x + sep * s / 2, y + s * (.82 + i * alto))); P.aprieta(c, 0); return y + s * (.82 + (L.length - 1) * alto + .26);
  };
  // Líneas finas entretejidas, como las de un diploma
  const trenza = (c, x, y, w, h, col) => { c.save(); c.strokeStyle = col; c.lineWidth = 1.1; const lado = (L, pone) => { const n = Math.max(1, Math.round(L / 46)) * Math.PI * 2; for (let k = 0; k < 6; k++) { c.beginPath(); for (let i = 0; i <= L; i += 2) pone(i, Math.sin(i / L * n + k * Math.PI / 3) * 11); c.stroke(); } }; lado(w, (i, d) => c.lineTo(x + i, y + d)); lado(w, (i, d) => c.lineTo(x + i, y + h + d)); lado(h, (i, d) => c.lineTo(x + d, y + i)); lado(h, (i, d) => c.lineTo(x + w + d, y + i)); c.restore(); };
  const roseta = (c, x, y, r, col, a, n = 12) => { c.save(); c.strokeStyle = col; c.globalAlpha = a; c.lineWidth = 1.2; for (let k = 0; k < 14; k++) { c.beginPath(); for (let t = 0; t <= 6.29; t += .012) { const d = r * (.72 + .28 * Math.sin(n * t + k * .449)) * (1 - k * .028); c.lineTo(x + Math.cos(t) * d, y + Math.sin(t) * d); } c.closePath(); c.stroke(); } c.restore(); };
  // El sello dorado de Nico, con su listón. Sin escudos ni número: no es de ninguna autoridad
  const medalla = async (c, x, y, r, p) => {
    for (const s of [-1, 1]) { c.save(); c.translate(x, y); c.rotate(s * -.3); c.fillStyle = raya(c, -r * .3, 0, r * .3, 0, [[0, p.o], [.5, p.c], [1, p.o]]); c.beginPath(); c.moveTo(-r * .3, r * .5); c.lineTo(r * .3, r * .5); c.lineTo(r * .3, r * 1.72); c.lineTo(0, r * 1.5); c.lineTo(-r * .3, r * 1.72); c.closePath(); c.fill(); c.restore(); }
    c.save(); c.shadowColor = N0(.3); c.shadowBlur = 14; c.shadowOffsetY = 5; c.fillStyle = raya(c, x - r, y - r, x + r, y + r, [[0, '#F6DF9C'], [.4, '#D2A94C'], [.6, '#EBCB7C'], [1, '#A67C28']]); c.beginPath(); for (let i = 0; i <= 360; i++) { const t = i * Math.PI / 180, d = r * (1 + .035 * Math.cos(36 * t)); c.lineTo(x + Math.cos(t) * d, y + Math.sin(t) * d); } c.fill(); c.restore();
    c.strokeStyle = '#8A651C'; c.lineWidth = r * .018; for (const q of [.9, .64]) { c.beginPath(); c.arc(x, y, r * q, 0, 7); c.stroke(); } c.fillStyle = '#FFF6DC'; c.beginPath(); c.arc(x, y, r * .63, 0, 7); c.fill();
    c.save(); c.translate(x, y); letra(c, r * .17, 800); c.fillStyle = '#5C410D'; c.textAlign = 'center'; c.textBaseline = 'middle'; const vuelta = (t, ini, s) => { [...t].forEach((l, i) => { c.save(); c.rotate(ini + s * (i - (t.length - 1) / 2) * .2); c.fillText(l, 0, -s * r * .77); c.restore(); }); }; vuelta('CONSTANCIA', 0, 1); vuelta('NICO', 0, -1); c.restore();
    await P.abeja(c, ['alaI', 'alaD', 'brazoI', 'brazoD', 'cuerpo', 'cejaI', 'cejaD'], x - r * .56, y - r * .56, r * 1.12);
  };

  const pinta = async (d, forma = 'h') => {
    const F = FORMAS[forma], v = forma === 'h', p = PINTA[d.c], W = F.W, H = F.H, m = W / 2, lz = document.createElement('canvas'); lz.width = W * F.e; lz.height = H * F.e; const c = lz.getContext('2d'); c.scale(F.e, F.e);
    serif ||= new FontFace('Playfair', 'url(fonts/playfair.woff2)', { weight: '600' }).load().then(f => document.fonts.add(f)).catch(() => { serif = null; }); // sin internet la primera vez sale con Georgia
    await Promise.all([serif, ...[500, 600, 700].map(w => document.fonts.load(`${w} 60px Urbanist`, 'Añ9').catch(() => {}))]);
    try {
      c.fillStyle = PAPEL; c.fillRect(0, 0, W, H); roseta(c, m, v ? 1020 : 620, v ? 500 : 520, p.c, .05);
      // el marco: trenza entre dos líneas y una roseta en cada esquina
      const o = v ? 64 : 70, cw = W - 2 * o, ch = H - 2 * o; trenza(c, o, o, cw, ch, p.c); c.strokeStyle = p.o; c.lineWidth = 4; c.strokeRect(o - 18, o - 18, cw + 36, ch + 36); c.strokeStyle = ORO; c.lineWidth = 2; c.strokeRect(o + 18, o + 18, cw - 36, ch - 36); c.lineWidth = 1; c.strokeRect(o + 26, o + 26, cw - 52, ch - 52);
      for (const x of [o, W - o]) for (const y of [o, H - o]) { c.fillStyle = PAPEL; c.beginPath(); c.arc(x, y, 38, 0, 7); c.fill(); c.strokeStyle = p.o; c.lineWidth = 3; c.stroke(); roseta(c, x, y, 32, p.c, .8, 8); c.fillStyle = ORO; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); }
      const w = W - 2 * (v ? 130 : 210), q = { x: m, w };
      let y = centra(c, d.muestra ? 'MUESTRA' : 'CONSTANCIA', { ...q, y: v ? 176 : 138, max: v ? 104 : 92, sep: .1, color: p.o });
      c.strokeStyle = ORO; c.lineWidth = 2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(m + s * 22, y + 10); c.lineTo(m + s * 170, y + 10); c.stroke(); } c.fillStyle = ORO; c.save(); c.translate(m, y + 10); c.rotate(Math.PI / 4); c.fillRect(-7, -7, 14, 14); c.restore();
      y = centra(c, 'Nico otorga la presente a', { ...q, y: y + (v ? 62 : 38), max: v ? 38 : 32, peso: 500, color: GRIS });
      y = centra(c, d.nombre, { ...q, y: y + (v ? 26 : 12), max: v ? 104 : 96, min: 40, filas: v ? 3 : 1, alto: 1.12 }); c.strokeStyle = ORO; c.lineWidth = 2; c.beginPath(); c.moveTo(m - w * .36, y + 4); c.lineTo(m + w * .36, y + 4); c.stroke();
      y = centra(c, 'por haber concluido el curso de', { ...q, y: y + (v ? 42 : 24), max: v ? 38 : 32, peso: 500, color: GRIS });
      y = centra(c, d.curso[0].toUpperCase() + d.curso.slice(1), { ...q, y: y + (v ? 18 : 8), max: v ? 64 : 56, filas: 2, color: p.o });
      y = centra(c, `${d.lecciones} lecciones, ${d.n} exámenes y promedio de ${d.prom}%`, { ...q, y: y + (v ? 20 : 8), max: v ? 34 : 30, peso: 600 });
      // el temario, en dos columnas parejas y centrado en el hueco que queda
      const pie = v ? 1560 : 965, n = Math.ceil(d.n / 2), y1 = y + (v ? 46 : 24), fh = Math.min(v ? 92 : 54, (pie - y1 - 20) / n), cx = v ? 118 : 180, an = (W - 2 * cx - 36) / 2, y2 = y1 + (pie - y1 - fh * n) / 2; let s = v ? 29 : 27, L;
      const corta = (t) => { const R = []; let r = ''; for (const k of t.split(' ')) { const z = r ? r + ' ' + k : k; if (r && c.measureText(z).width > an - 54) { R.push(r); r = k; } else r = z; } return [...R, r]; };
      for (; ; s--) { letra(c, s, 600); L = d.sabe.map(corta); if (s <= 17 || L.every(r => r.length * s * 1.14 <= fh - 6 && r.every(t => c.measureText(t).width <= an - 54))) break; }
      L.forEach((r, i) => { const x = cx + (i >= n ? an + 36 : 0), b = y2 + fh * (i % n + .5); c.textBaseline = 'middle'; c.textAlign = 'right'; letra(c, s * 1.12); c.fillStyle = ORO; c.fillText(i + 1, x + 36, b); c.textAlign = 'left'; letra(c, s, 600); c.fillStyle = TINTA; r.forEach((t, k) => c.fillText(t, x + 52, b + (k - (r.length - 1) / 2) * s * 1.14)); });
      // abajo: quién la otorga, el sello y la fecha
      const r = v ? 92 : 80, yb = v ? 1740 : 1136, lx = v ? 262 : 400, lw = v ? 250 : 360; await medalla(c, m, yb - (v ? 66 : 88), r, p);
      for (const [x, a, b] of [[lx, 'Nico', 'Otorga'], [W - lx, d.fecha, d.muestra ? '' : 'Fecha']]) { c.strokeStyle = TINTA; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - lw / 2, yb); c.lineTo(x + lw / 2, yb); c.stroke(); const z = { x, w: lw, max: b === 'Otorga' ? 46 : 30, min: 18 }; c.save(); c.globalAlpha = 0; const h = centra(c, a, { ...z, y: 0 }); c.restore(); centra(c, a, { ...z, y: yb - 8 - h }); if (b) centra(c, b, { x, y: yb + 12, w: lw, max: 26, peso: 600, color: GRIS }); }
      const saca = (t, k) => new Promise((ok, no) => lz.toBlob(b => b ? ok(b) : no(new Error('sin imagen')), t, k)); return { blob: await saca('image/jpeg', .94) };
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
        img.alt = `${d.muestra ? 'Muestra de prueba' : 'Constancia que otorga Nico'}. ${d.nombre} terminó el curso de ${d.curso}: ${d.lecciones} lecciones, ${d.n} exámenes y ${d.prom}% de promedio. ${d.fecha}`;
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
