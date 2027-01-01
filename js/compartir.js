/* Imagen para compartir: un cartel de tu avance para historias (1080 × 1920) o publicaciones (1080 × 1080). Sin internet y sin librerías.
   La escena se arma en un solo SVG con todos los colores escritos (Safari no aplica clases ni variables al convertirlo en imagen)
   y las letras y Nico se pintan encima, en el lienzo. Cada tipo de imagen tiene una sola idea grande.
   app.js entrega sus datos una vez con COMPARTIR.con({...}). Tipos: viaje, examen, racha, curso y reto. */
window.COMPARTIR = (() => {
  let X = null; // lo que presta app.js
  const W = 1080, M = 84, K = ['#FFCF66', '#FF93A4', '#FFA568', '#83D2B6', '#A9ABFF'], TINTA = '#1E2026', HITOS = [7, 15, 30, 50, 100];
  // Cinco horas del día. cielo: arriba y horizonte; mar: de atrás hacia adelante; num: color del número grande
  const TONOS = {
    amanecer: { n: 'Amanecer', cielo: ['#FFBE2E', '#FFE7A3'], letra: TINTA, disco: '#FFF5CF', lomas: '#E8871E', mar: ['#4A74DA', '#2C4FB0', '#1C3786'], piso: ['#FFF0C9', '#F0B765'], num: '#E8402F', nube: '#FFF5CF' },
    dia: { n: 'Día', cielo: ['#1F6FE0', '#A6D2FF'], letra: '#FFFFFF', disco: '#FFE07A', lomas: '#1F57B8', mar: ['#2D6CD2', '#1D4FA8', '#143B85'], piso: ['#FBE3B6', '#E9BF82'], num: '#FFD24D', nube: '#FFFFFF' },
    tarde: { n: 'Atardecer', cielo: ['#FF7657', '#FFCE93'], letra: '#2B0E1C', disco: '#FFE9B5', lomas: '#B93A5A', mar: ['#B23A68', '#8A2858', '#611B47'], piso: ['#FFE0B0', '#E59A63'], num: '#FFF3D6', nube: '#FFD9B8' },
    ocaso: { n: 'Anochecer', cielo: ['#5448C8', '#FF9DB0'], letra: '#FFFFFF', disco: '#FFD3A1', lomas: '#4A3AA8', mar: ['#5A4BC4', '#4036A0', '#2B2678'], piso: ['#F3C6CF', '#B585B8'], num: '#FFD24D', nube: '#C9B4FF' },
    noche: { n: 'Noche', cielo: ['#0A1338', '#3B50AC'], letra: '#FFFFFF', disco: '#FFF3D0', lomas: '#16225C', mar: ['#2A4299', '#1B2F78', '#101E56'], piso: ['#5A6BC0', '#2C3B86'], num: '#FFD24D', nube: '#5467BD' }
  };
  const FORMAS = { h: { n: 'Historia', H: 1920, y: 268, mar: 1370, pie: 1524 }, c: { n: 'Cuadrada', H: 1080, y: 72, mar: 856, pie: 944 } };

  /* ---------- piezas del dibujo ---------- */
  const VARS = { ros: '#FF93A4', men: '#83D2B6', ama: '#FFCF66', nar: '#FFA568', lav: '#A9ABFF', neg: TINTA, mar: '#2D6CD2', sup: '#FFFFFF', bg: '#F4F3EF' };
  const fija = (s, t) => s.replace(/var\(--k(\d)\)/g, (m, i) => K[i % 5]).replace(/var\(--(?:ink|mut)\)/g, t.letra).replace(/var\(--(\w+)(?:,[^)]*)?\)/g, (m, k) => VARS[k] || TINTA);
  // Las letras de un SVG salen en otra fuente al volverlo imagen: se quitan y se pintan después en el mismo lugar
  const sinLetras = (s, x, y, e, L) => s.replace(/<text([^>]*)>([^<]*)<\/text>/g, (m, a, t) => { const v = (k, d) => (new RegExp(`${k}="([^"]+)"`).exec(a) || [0, d])[1]; L.push({ t, x: x + v('x', 0) * e, y: y + v('y', 0) * e, s: v('font-size', 12) * e, c: v('fill', '#fff'), a: v('text-anchor', 'start') === 'middle' ? 'center' : 'left', ls: v('letter-spacing', 0) * e }); return ''; });
  const criatura = (id, etapa, x, y, a) => fija(PRODUCTOS.dibuja(id, etapa), TONOS.dia).replace('<svg', `<svg x="${x}" y="${y}" width="${a}" height="${a * 100 / 96}"`);
  const ola = (y, amp, lar, c, des = 0, H = 1920) => `<path d="M${-des} ${y}q${lar / 2} ${-amp} ${lar} 0${`t${lar} 0`.repeat(Math.ceil((W + des) / lar))}V${H}H${-des}z" fill="${c}"/>`;
  const nube = (x, y, e, c) => `<path transform="translate(${x} ${y}) scale(${e})" d="M10 40a18 18 0 0 1 4-35 26 26 0 0 1 48-3 20 20 0 0 1 14 38z" fill="${c}" opacity=".5"/>`;
  const caja = (x, y, w, h, c) => { const n = Math.max(7, Math.min(13, Math.round(w / h * 6))), r = Math.min(10, h * .07), b = h * .1, p = w / n; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>${[...Array(n - 1)].map((_, i) => `<path d="M${x + p * (i + 1)} ${y + b * 1.5}V${y + h - b * 1.5}" stroke="#0A1B4D" stroke-opacity=".13" stroke-width="${p * .3}"/>`).join('')}<path d="M${x} ${y + b / 2}h${w}M${x} ${y + h - b / 2}h${w}" stroke="#0A1B4D" stroke-opacity=".2" stroke-width="${b}"/>`; };
  const cielo = (t, F, id, disco = true) => {
    const { H, mar } = F, h = F === FORMAS.h, r = h ? 300 : 250, cx = h ? 730 : 760, cy = mar - (h ? 165 : 190), e = id === 'noche';
    return `<defs><linearGradient id="ci" x1="0" y1="0" x2="0" y2="${mar / H}"><stop offset="${h ? .42 : .36}" stop-color="${t.cielo[0]}"/><stop offset="1" stop-color="${t.cielo[1]}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#ci)"/>
      ${e ? [[90, 90, 5], [250, 190, 4], [430, 70, 6], [610, 160, 4], [840, 60, 5], [990, 210, 6], [940, 420, 4], [60, 620, 4], [520, 800, 5], [180, 930, 4], [1010, 700, 5], [330, 1060, 4]].map(([x, y, s]) => [x, y * (h ? 1 : .6), s]).filter(([x, y]) => x > 1000 || y < F.y - 20 || y > mar * .64).map(([x, y, s]) => `<circle cx="${x}" cy="${y}" r="${s}" fill="#fff" opacity=".8"/>`).join('') : ''}
      ${disco ? `<circle cx="${cx}" cy="${cy}" r="${r * 1.24}" fill="${t.disco}" opacity=".16"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${t.disco}" opacity="${e ? .94 : .9}"/>` : ''}
      ${h ? nube(-60, 90, 4.4, t.nube) + nube(800, 40, 3.4, t.nube) + nube(-40, 1010, 3, t.nube) + nube(880, 830, 3.2, t.nube) : nube(-50, 560, 2.6, t.nube) + nube(900, 380, 2.6, t.nube)}
      <path d="M0 ${mar + 20}v-80q130-90 270-30 110-90 260-40 130-100 290-20 120-70 260-20v190z" fill="${t.lomas}" opacity=".28"/>`;
  };
  const frente = (t, F) => `${ola(F.mar + 8, 26, 180, t.mar[1], 60, F.H)}${ola(F.mar + (F.H > W ? 92 : 56), 30, 270, t.mar[2], 130, F.H)}`;
  const reflejo = (F) => { const h = F === FORMAS.h; return `<g fill="#fff" opacity=".13">${(h ? [[690, 1446, 210], [760, 1478, 120], [150, 1700, 260], [620, 1768, 300], [330, 1840, 180]] : [[720, 890, 200], [800, 912, 110]]).map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="12" rx="6"/>`).join('')}</g>`; };
  const suelo = (t, F) => `<path d="M0 ${F.mar}h${W}v${F.H - F.mar}H0z" fill="${t.piso[1]}"/><path d="M0 ${F.mar}h${W}v${F.H > W ? 34 : 20}H0z" fill="${t.piso[0]}"/>`;

  /* ---------- letras en el lienzo ---------- */
  const fuente = (p, s) => `${p} ${s}px Urbanist, "Avenir Next", system-ui, sans-serif`;
  const aprieta = (c, px) => { if ('letterSpacing' in c) c.letterSpacing = px + 'px'; };
  const parte = (c, t, w) => { const L = []; let l = ''; for (const p of t.split(' ')) { const n = l ? l + ' ' + p : p; if (l && c.measureText(n).width > w) { L.push(l); l = p; } else l = n; } L.push(l); return L; };
  // Escribe lo más grande que quepa en w × h; devuelve dónde terminó. Las medidas se guardan para las pruebas.
  const escribe = (c, t, { x = M, y, w = W - 2 * M, h = 1e4, max, min = 24, peso = 800, filas = 2, alto = 1, color, cajas }) => {
    let s = max, L; for (; ; s -= 2) { c.font = fuente(peso, s); aprieta(c, -s * (peso > 800 ? .03 : .01)); L = parte(c, t, w); if (s <= min || (L.length <= filas && L.length * s * alto <= h && L.every(l => c.measureText(l).width <= w))) break; }
    if (L.length === 2 && filas > 1) { let a = w; while (a > w * .5 && parte(c, t, a - 20).length === 2 && parte(c, t, a - 20).every(l => c.measureText(l).width <= a - 20)) a -= 20; L = parte(c, t, a); } // renglones parejos, sin palabra suelta
    c.fillStyle = color; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    L.forEach((l, i) => { const b = y + s * .78 + i * s * alto; c.fillText(l, x, b); const m = c.measureText(l); cajas.push({ t: l, g: y, x, y: b - (m.actualBoundingBoxAscent ?? s * .75), x2: x + m.width, y2: b + (m.actualBoundingBoxDescent ?? s * .2), s }); });
    return y + L.length * s * alto;
  };
  const marca = async (c, F, claro, cajas) => {
    const a = F.H > W ? 92 : 84, y = F.pie, col = claro ? '#FFFFFF' : TINTA; await abeja(c, ['alaI', 'alaD', 'brazoI', 'brazoD', 'cuerpo', 'cejaI', 'cejaD'], M - 12, y - 6, a + 10);
    escribe(c, 'Nico', { x: M + a + 10, y: y + 2, max: 54, peso: 900, filas: 1, color: col, cajas }); escribe(c, 'lilghost99.github.io/nico', { x: M + a + 10, y: y + 54, max: 32, peso: 700, filas: 1, color: col, cajas });
  };

  /* ---------- imágenes ---------- */
  const trae = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('imagen')); i.src = src; });
  const abeja = async (c, piezas, x, y, a) => { try { const L = await Promise.all(piezas.map(p => trae(D.archivos.find(f => f.includes(`/${p}.`))))); L.forEach(i => c.drawImage(i, x, y, a, a)); } catch {} };
  const pon = async (c, svg, H, W = 1080) => c.drawImage(await trae('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${svg}</svg>`)), 0, 0, W, H);

  /* ---------- los cinco carteles ---------- */
  const dias = (n) => `${n}\u00a0${n === 1 ? 'día' : 'días'}`;
  const CARTEL = {
    // Dónde va tu carga: el lugar en grande y tu barco con lo que llevas
    async viaje(c, d, t, F, id, cj) {
      const h = F.H > W, e = h ? 2.8 : 2.1, bx = h ? (W - 352 * e) / 2 - 2 : W - 352 * e - 50, by = F.mar - 168 * e, L = [], N = d.total, n = d.carga.length, cols = Math.ceil(N / 2), an = Math.min(50, 214 / cols), x0 = 80 + (218 - an * cols) / 2;
      const fila = n ? (n - 1) % cols + 1 : 0, piso = n ? Math.floor((n - 1) / cols) : 0, arriba = fila * an >= 90, px = arriba ? x0 + fila * an / 2 : x0 + fila * an + 46, py = 134 - 27 * (piso + (arriba ? 1 : 0)), a = (h ? 108 : 104) * e;
      const barco = sinLetras(fija(BARCO(N, d.carga).replace(/<g class="olas">[\s\S]*?<\/g>/, '').replace(/^<svg[^>]*>|<\/svg>\s*$/g, ''), t), bx, by, e, L);
      await pon(c, cielo(t, F, id) + ola(F.mar - 22, 18, 150, t.mar[0], 20, F.H) + `<g transform="translate(${bx} ${by}) scale(${e})">${barco}</g>` + criatura(d.prod, d.etapa, bx + px * e - a / 2, by + py * e - a * .97, a) + frente(t, F) + reflejo(F), F.H);
      L.forEach(l => { c.font = fuente(800, l.s); aprieta(c, l.ls); c.fillStyle = l.c; c.textAlign = l.a; c.fillText(l.t, l.x, l.y); });
      let y = escribe(c, d.nom ? `¿Dónde van ${d.T.los} ${d.T.p} de ${d.nom}?` : `¿Dónde van mis ${d.T.p}?`, { y: F.y, max: h ? 54 : 42, peso: 700, alto: 1.12, color: t.letra, cajas: cj });
      y = escribe(c, d.lugar, { y: y + (h ? 24 : 22), h: h ? 326 : 176, max: h ? 172 : 118, peso: 900, alto: .94, filas: 2, color: t.letra, cajas: cj });
      escribe(c, `Parada\u00a0${d.parada} de\u00a0${N}${n ? `, con ${n}\u00a0${n === 1 ? 'contenedor' : 'contenedores'} a bordo` : ', y mi barco apenas empieza a cargar'}.${d.racha > 1 ? ` ${dias(d.racha)} seguidos estudiando comercio exterior.` : ''}`, { y: y + (h ? 24 : 12), w: h ? 800 : 400, max: h ? 42 : 34, peso: 600, alto: 1.24, filas: h ? 3 : 7, color: t.letra, cajas: cj });
    },
    // El examen: el contenedor que ganaste, de cerca, con tu calificación pintada
    async examen(c, d, t, F, id, cj) {
      const h = F.H > W, hc = h ? 400 : 296, yc = F.mar - 70 - hc, k = K[(d.n - 1) % 5], a = h ? 300 : 196, w = W - 2 * M;
      const casco = `<path d="M-20 ${F.mar - 70}h${W + 40}v240H-20z" fill="#1E2B66"/><path d="M-20 ${F.mar - 70}h${W + 40}v24H-20z" fill="#33459B"/>`;
      await pon(c, cielo(t, F, id) + caja(M - w - 14, yc, w, hc, K[(d.n + 1) % 5]) + caja(W - M + 14, yc, w, hc, K[(d.n + 3) % 5]) + caja(M, yc, w, hc, k) + `<g fill="#0A1B4D" opacity=".3"><rect x="${M}" y="${yc}" width="30" height="22" rx="5"/><rect x="${W - M - 30}" y="${yc}" width="30" height="22" rx="5"/><rect x="${M}" y="${yc + hc - 22}" width="30" height="22" rx="5"/><rect x="${W - M - 30}" y="${yc + hc - 22}" width="30" height="22" rx="5"/></g>` + criatura(d.prod, d.etapa, W - M - a - 30, yc - a * .98, a) + casco + frente(t, F) + reflejo(F), F.H);
      c.textAlign = 'left'; const s = h ? 340 : 250; escribe(c, d.pct + '%', { x: M + 52, y: yc + hc * .5 - s * .43, w: w - (h ? 190 : 170), max: s, peso: 900, filas: 1, color: TINTA, cajas: cj });
      c.save(); c.translate(W - M - (h ? 62 : 50), yc + hc * .5); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.font = fuente(800, h ? 40 : 30); aprieta(c, 4); c.fillStyle = TINTA; c.fillText(`UNIDAD ${d.n}`, 0, 0); c.restore();
      const y = escribe(c, d.nom ? `${d.nom} pasó el examen de` : 'Pasé el examen de', { y: F.y, max: h ? 54 : 42, peso: 700, alto: 1.12, color: t.letra, cajas: cj });
      escribe(c, d.titulo, { y: y + (h ? 18 : 8), h: yc - y - (h ? 40 : 24) - a * (h ? .9 : .2), w: h ? undefined : W - 2 * M - a - 50, max: h ? 138 : 92, peso: 900, alto: .96, filas: 3, color: t.letra, cajas: cj });
    },
    // La racha: el número sale del mar
    async racha(c, d, t, F, id, cj) {
      const h = F.H > W, mar = h ? 1236 : 690, G = { ...F, mar }, txt = String(d.racha); let s = h ? 1080 : 690; c.textBaseline = 'alphabetic'; await pon(c, cielo(t, G, id, false) + ola(mar - 30, 18, 150, t.mar[0], 20, F.H), F.H);
      aprieta(c, 0); const mide = () => { c.font = fuente(900, s); return c.measureText(txt); }; let m = mide(); while (m.width > W - 2 * M + 10) { s -= 6; m = mide(); }
      const alto = s * .7, base = mar + (h ? 62 : 44), ancho = m.width, a = h ? 440 : 300, lado = ancho < 640, top = base - alto;
      c.textAlign = 'left'; c.fillStyle = t.num; c.fillText(txt, M - s * .03, base); cj.push({ t: txt, g: 0, x: M, y: top, x2: M + ancho, y2: base, s });
      await abeja(c, ['llama-ala', 'llama'], W - M - a + 24, lado ? mar - a - (h ? 190 : 110) : top - a * .86, a);
      await pon(c, frente(t, G) + (h ? `<g fill="#fff" opacity=".13"><rect x="150" y="1700" width="260" height="12" rx="6"/><rect x="620" y="1768" width="300" height="12" rx="6"/><rect x="330" y="1840" width="180" height="12" rx="6"/></g>` : ''), F.H);
      escribe(c, d.nom ? `${d.nom} lleva` : 'Llevo', { y: F.y, w: h ? (lado || d.racha > 99 ? undefined : 500) : 600, max: h ? 84 : 64, peso: 800, alto: 1.06, color: t.letra, cajas: cj });
      const y = escribe(c, 'días seguidos', { y: mar + (h ? 76 : 62), max: h ? 112 : 84, peso: 900, filas: 1, color: '#fff', cajas: cj });
      escribe(c, 'estudiando comercio exterior', { y: y + 4, max: h ? 48 : 40, peso: 600, filas: 1, color: '#fff', cajas: cj });
    },
    // El curso: la carga llegó a la tienda
    async curso(c, d, t, F, id, cj) {
      const h = F.H > W, e = h ? 3.1 : 1.95, tx = h ? 76 - 1492 * e : W - 50 - 1745 * e, ty = F.mar - 318 * e, L = [], a = h ? 340 : 230, noche = id === 'noche' || id === 'ocaso', vid = noche ? '#FFE08A' : '#9CC9F5';
      const tienda = `<path d="M1500 200h240v118h-240z" fill="#FFF1D6"/><path d="M1500 190h240v16h-240z" fill="#D9455F"/><path d="M1574 246h92v72h-92z" fill="#8A4B2A"/><path d="M1620 246v72" stroke="#6B3820" stroke-width="2"/><path d="M1514 250h50v44h-50zM1676 250h50v44h-50z" fill="${vid}"/><path d="M1508 294h62v8h-62zM1670 294h62v8h-62z" fill="#D9A35C"/>${[...Array(8)].map((_, i) => `<path d="M${1492 + i * 32} 206h32v22a16 14 0 0 1-32 0z" fill="${i % 2 ? '#fff' : '#F0567A'}"/>`).join('')}<rect x="1548" y="156" width="144" height="30" rx="9" fill="${noche ? '#FFF1D6' : '#1E2B66'}"/><text x="1620" y="177" text-anchor="middle" font-size="16" font-weight="800" fill="${noche ? '#1E2B66' : '#FFCF66'}">${d.T.P}</text>`;
      const tira = (y, cu, ancho, k0) => { const n = Math.round(W / ancho); return `<path d="M-10 ${y}Q${W / 2} ${y + cu * 2} ${W + 10} ${y}" fill="none" stroke="${t.letra}" stroke-opacity=".5" stroke-width="4"/>${[...Array(n)].map((_, i) => { const p = (i + .5) / n, x = p * W - ancho * .42, q = y + 4 * cu * p * (1 - p), w = ancho * .84; return `<path d="M${x} ${q}h${w}v${w * .8}${`l${-w / 8} ${w * .18}l${-w / 8} ${-w * .18}`.repeat(4)}z" fill="${K[(i + k0) % 5]}"/><g fill="${t.cielo[0]}" opacity=".7"><circle cx="${x + w / 2}" cy="${q + w * .42}" r="${w * .13}"/><circle cx="${x + w * .22}" cy="${q + w * .24}" r="${w * .06}"/><circle cx="${x + w * .78}" cy="${q + w * .24}" r="${w * .06}"/><circle cx="${x + w * .22}" cy="${q + w * .62}" r="${w * .06}"/><circle cx="${x + w * .78}" cy="${q + w * .62}" r="${w * .06}"/></g>`; }).join('')}`; };
      await pon(c, cielo(t, F, id) + suelo(t, F) + `<g transform="translate(${tx} ${ty}) scale(${e})">${sinLetras(tienda, tx, ty, e, L)}</g>` + (h ? tira(-10, 90, 120, 0) + tira(-70, 60, 120, 2) : tira(-46, 26, 90, 0)) + criatura(d.prod, 3, h ? W - a - 24 : W - 560 - 130, F.mar - a * (h ? .84 : .86), a), F.H);
      L.forEach(l => { c.font = fuente(800, l.s); aprieta(c, 0); c.fillStyle = l.c; c.textAlign = l.a; c.fillText(l.t, l.x, l.y); });
      let y = escribe(c, d.nom ? `${d.nom} llevó sus ${d.T.p} hasta` : `Llevé mis ${d.T.p} hasta`, { y: F.y + (h ? 10 : 50), max: h ? 54 : 42, peso: 700, alto: 1.12, color: t.letra, cajas: cj });
      y = escribe(c, d.lugar, { y: y + (h ? 12 : 4), max: h ? 250 : 180, h: h ? 260 : 190, peso: 900, filas: 1, color: t.letra, cajas: cj });
      escribe(c, `${d.nom ? 'Terminó' : 'Terminé'} el curso de ${d.curso}, con sus ${d.total}\u00a0exámenes.`, { y: y + (h ? 6 : 0), w: h ? undefined : 400, max: h ? 46 : 36, peso: 600, alto: 1.22, filas: h ? 2 : 6, color: t.letra, cajas: cj });
    },
    // El reto: un contenedor por acierto, pila contra pila
    async reto(c, d, t, F, id, cj) {
      const h = F.H > W, w = h ? 330 : 214, hc = h ? 50 : 38, xa = h ? M + 50 : 470, xb = h ? W - M - 50 - w : 782, a = h ? 236 : 190, mar = h ? F.mar : 842, yo = [...Array(d.yo)].map((_, i) => caja(xa + (i % 3 - 1) * 5, mar - hc * (i + 1), w, hc - 3, K[i % 5])).join(''), el = [...Array(d.rival)].map((_, i) => caja(xb + (i % 3 - 1) * 5, mar - hc * (i + 1), w, hc - 3, '#C9CEDB')).join('');
      await pon(c, cielo(t, F, id) + suelo(t, { ...F, mar }) + yo + el + criatura(d.prod, d.etapa, xa + w / 2 - a / 2, mar - hc * d.yo - a * .96, a), F.H);
      const empate = d.yo === d.rival, y = escribe(c, empate ? `${d.nom ? `${d.nom} y un amigo empataron. Ganó` : 'Empaté con un amigo. Gané'} por tiempo` : d.nom ? `${d.nom} le ganó a un amigo` : 'Le gané a un amigo', { y: F.y, max: h ? 62 : 50, peso: 700, alto: 1.1, color: t.letra, cajas: cj });
      escribe(c, `${d.yo} a ${d.rival}`, { y: y + 6, w: h ? 860 : 370, max: h ? 240 : 190, h: h ? 240 : 190, peso: 900, filas: 1, color: t.letra, cajas: cj });
      const corto = d.nom.split(' ')[0], pie = (s, x) => escribe(c, s, { x, y: mar + (h ? 52 : 30), w, max: h ? 44 : 32, peso: 800, filas: 1, color: id === 'noche' ? '#fff' : TINTA, cajas: cj }); pie(corto && corto.length < 11 ? corto : 'Yo', xa); pie('Un amigo', xb);
      if (!h) escribe(c, '10 preguntas de comercio exterior', { y: y + 200, w: 330, max: 34, peso: 600, alto: 1.2, filas: 3, color: t.letra, cajas: cj });
    }
  };

  /* ---------- lo que se cuenta ---------- */
  const TIT = { viaje: 'Comparte tu viaje', examen: 'Comparte tu examen', racha: 'Comparte tu racha', curso: 'Comparte tu logro', reto: 'Comparte tu victoria' };
  const CUR = { mx: 'comercio exterior de México', ley: 'Legislación Aduanera', us: 'importación en Estados Unidos' };
  const limpio = (s) => String(s || '').replace(/[\u0000-\u001f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const datos = (o) => {
    const S = X.S, C = X.CURSO, L = X.cargaDe(S.curso), id = PRODUCTOS.P[S.prod] ? S.prod : 'termo', h = X.here(), p = h ? h[0] : C.length - 1; let tipo = o.tipo; if (tipo === 'viaje' && L.length === C.length) tipo = 'curso';
    return { total: C.length, carga: L.map(x => ({ n: x.n, k: x.k })), etapa: PRODUCTOS.etapa(L.length, C.length), prod: id, T: PRODUCTOS.P[id].T, apodo: limpio(X.perfil().apodo), racha: S.streak, parada: p + 1, curso: CUR[S.curso] || X.CURSOS[S.curso].n, ...(tipo === 'examen' ? { titulo: C[o.n - 1].title } : {}), lugar: tipo === 'curso' ? X.CURSOS[S.curso].fin : C[p].place, ...o, tipo };
  };
  const guardado = () => { try { return JSON.parse(localStorage.getItem('nico:comp')) || {}; } catch { return {}; } }, guarda = (o) => { try { localStorage.setItem('nico:comp', JSON.stringify({ ...guardado(), ...o })); } catch {} };
  const hora = () => { const h = new Date().getHours(); return h < 6 || h > 20 ? 'noche' : h < 9 ? 'amanecer' : h < 16 ? 'dia' : h < 19 ? 'tarde' : 'ocaso'; };
  // Hace la imagen y la entrega lista para mandar
  const pinta = async (d, { forma = 'h', tono = 'dia', nombre = true } = {}) => {
    const F = FORMAS[forma], t = TONOS[tono], c = document.createElement('canvas'), cajas = []; c.width = W; c.height = F.H; const x = c.getContext('2d');
    await Promise.all([600, 700, 800, 900].map(p => document.fonts.load(`${p} 60px Urbanist`, 'Añ9').catch(() => {})));
    try {
      await CARTEL[d.tipo](x, { ...d, nom: nombre ? d.apodo : '' }, t, F, tono, cajas);
      await marca(x, F, !(d.tipo === 'curso' || d.tipo === 'reto') || tono === 'noche', cajas);
      const saca = (m, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('sin imagen')), m, q)); let b = await saca('image/png'); if (b.size > 2.4e6) b = await saca('image/jpeg', .9);
      return { blob: b, cajas };
    } finally { c.width = c.height = 0; } // el teléfono recupera la memoria del lienzo
  };

  /* ---------- la hoja ---------- */
  const ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3.500M7.500 8 12 3.500 16.500 8M5 13v5.500q0 2 2 2h10q2 0 2-2V13"/></svg>';
  const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let url = '';
  const abre = (o) => {
    const d = datos(o), g = guardado(), $ = (s) => document.querySelector('#sheet ' + s); let forma = g.f === 'c' ? 'c' : 'h', tono = hora(), nombre = !g.sin, archivo = null, vez = 0;
    X.sheet(`<h2>${TIT[d.tipo] || d.tit}</h2><div class="cp-marco"><img id="cpi" alt="" hidden></div><div class="cp-tonos" role="group" aria-label="Color del cielo">${Object.entries(TONOS).map(([k, t]) => `<button data-tono="${k}" aria-label="${t.n}" aria-pressed="${k === tono}" style="background:linear-gradient(${t.cielo[0]} 20%,${t.cielo[1]} 62%,${t.mar[1]} 62%)"></button>`).join('')}</div>
      <div class="seg ${forma === 'c' ? 'der' : ''}" role="group" aria-label="Tamaño">${Object.entries(FORMAS).map(([k, f]) => `<button data-forma="${k}" aria-pressed="${k === forma}">${f.n}</button>`).join('')}</div>${d.apodo ? `<div class="set"><label for="cpn">Mostrar mi apodo</label><input type="checkbox" id="cpn" ${nombre ? 'checked' : ''}></div>` : ''}
      <div class="cp-pie"><p role="status" id="cpm" class="mut"></p><button class="btn" id="cps" disabled>Compartir</button></div>`);
    const img = $('#cpi'), bot = $('#cps'), di = (t) => { if (bot.isConnected) $('#cpm').textContent = t; };
    const puede = (f) => { try { return !!navigator.canShare?.({ files: [f] }); } catch { return false; } };
    const guardaImg = () => { if (IOS) return di('Mantén presionada la imagen para guardarla.'); const a = document.createElement('a'); a.href = url; a.download = archivo.name; document.body.append(a); a.click(); a.remove(); di('Imagen guardada en tus descargas.'); };
    let modo = 'comparte';
    const hazla = async () => {
      const yo = ++vez; bot.disabled = true; di('');
      try {
        const { blob } = await pinta(d, { forma, tono, nombre }); if (yo !== vez || !img.isConnected) return; const jpg = blob.type === 'image/jpeg', antes = url;
        archivo = new File([blob], `nico-${d.tipo}.${jpg ? 'jpg' : 'png'}`, { type: blob.type }); url = URL.createObjectURL(blob); const nueva = img.hidden; img.src = url; img.hidden = false; img.alt = `Imagen para compartir, ${FORMAS[forma].n.toLowerCase()}, cielo de ${TONOS[tono].n.toLowerCase()}`; if (antes) setTimeout(() => URL.revokeObjectURL(antes), 1000);
        if (nueva) A.go(img, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 320 });
        if (modo === 'comparte') modo = puede(archivo) ? 'comparte' : 'guarda'; bot.textContent = modo === 'guarda' ? 'Guardar imagen' : 'Compartir'; bot.disabled = false;
      } catch { if (yo === vez) { di('No se pudo hacer la imagen. Toca para intentar otra vez.'); modo = 'otra'; bot.textContent = 'Intentar otra vez'; bot.disabled = false; } }
    };
    // iPhone solo abre Compartir si se llama aquí mismo, dentro del toque: por eso la imagen ya está hecha
    bot.onclick = () => {
      if (modo === 'otra') { modo = 'comparte'; return hazla(); } if (modo === 'guarda') return guardaImg();
      let p; try { p = navigator.share({ files: [archivo] }); } catch (e) { p = Promise.reject(e); }
      p.catch(e => { if (e?.name === 'AbortError' || e?.name === 'InvalidStateError' || !bot.isConnected) return; modo = 'guarda'; bot.textContent = 'Guardar imagen'; di('Tu teléfono no dejó compartirla desde aquí. Puedes guardarla.'); });
    };
    document.querySelectorAll('#sheet [data-tono]').forEach(b => b.onclick = () => { if (tono === b.dataset.tono) return; tono = b.dataset.tono; document.querySelectorAll('#sheet [data-tono]').forEach(x => x.setAttribute('aria-pressed', x === b)); hazla(); });
    document.querySelectorAll('#sheet [data-forma]').forEach(b => b.onclick = () => { if (forma === b.dataset.forma) return; forma = b.dataset.forma; guarda({ f: forma }); b.parentElement.classList.toggle('der', forma === 'c'); document.querySelectorAll('#sheet [data-forma]').forEach(x => x.setAttribute('aria-pressed', x === b)); hazla(); });
    if ($('#cpn')) $('#cpn').onchange = (e) => { nombre = e.target.checked; guarda({ sin: !nombre }); hazla(); };
    return hazla();
  };

  /* ---------- los botones ---------- */
  const boton = (tipo, t) => `<button class="btn sec chico cp-b" data-comp="${tipo}">${ICO}${t}</button>`;
  // En captura, para que el toque no llegue a la burbuja del chat
  document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-comp]'); if (!b || !X) return; e.stopPropagation(); e.preventDefault(); abre(b._c || { tipo: b.dataset.comp }); }, true);
  const nodo = (t, o) => { const d = document.createElement('div'); d.innerHTML = boton(o.tipo, t); const b = d.firstChild; b._c = o; return b; };
  // Al terminar una lección: solo si hay algo que valga la pena, y una sola opción
  const alFin = ({ n = 0, pct = 0 }) => {
    const S = X.S, go = document.querySelector('#stage #go'), dia = S.streak + ':' + S.last, hito = HITOS.includes(S.streak) && guardado().r !== dia, todo = n && X.cargaDe(S.curso).length === X.CURSO.length; if (!go) return;
    const o = todo ? { tipo: 'curso' } : hito ? { tipo: 'racha' } : n ? { tipo: 'examen', n, pct } : null; if (!o) return; if (o.tipo === 'racha') guarda({ r: dia });
    const b = nodo('Compartir', o); b.classList.remove('chico'); b.setAttribute('aria-label', TIT[o.tipo]); go.parentElement.classList.add('two'); go.before(b);
  };
  const alGanar = (e, yo, rival) => { e.append(nodo('Compartir', { tipo: 'reto', yo, rival })); };
  return { con: (x) => { X = x; }, boton, alFin, alGanar, abre, pinta, datos, TONOS, FORMAS, CARTEL, fondo: { cielo, ola, frente, reflejo }, piezas: { K, TINTA, CUR, IOS, fuente, aprieta, escribe, criatura, abeja, pon } }; // piezas: las usa js/constancia.js
})();
