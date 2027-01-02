/* Pasaporte de Nico: un cuadernito que se abre y se hojea con el dedo. Cada examen de unidad aprobado pone un sello, y la persona lo estampa.
   No es ni imita un documento oficial: no lleva escudos, nacionalidad, número ni firma. No le pongas eso.
   S.pas = { f: { unidad: fecha real en que se aprobó }, p: { unidad: 1 si ya se estampó } }. Quien aprobó antes de que esto existiera no tiene f: su sello va sin fecha.
   El lomo es horizontal: las dos páginas abiertas llenan el teléfono, y así cada renglón de la hoja que se dobla sigue siendo un renglón. Por eso la hoja se pinta
   por tiras en un solo lienzo, con su perspectiva y su sombra, sin 3D ni WebGL. Solo se pinta cuando algo se mueve.
   Los dibujos y los datos están en js/pasaporte-dibujos.js. Aquí, FORMA son los contornos y SELLO dice cuál usa cada unidad. */
window.PASAPORTE = (() => {
  let X = null; // lo que presta app.js
  const { D, DATO } = PAS_DIBUJOS, P = COMPARTIR.piezas, CLV = ['mx', 'ley', 'us'], NOM = { mx: 'México', ley: 'Legislación', us: 'EE. UU.' }, TINTE = { mx: '#1B7A5B', ley: '#5E4DBB', us: '#2F56B5' };
  const PI = Math.PI, AW = 400, AH = 284, lim = (n, a, b) => Math.max(a, Math.min(b, n)), calm = () => X.A.calm.matches, $ = (s) => document.querySelector('#stage ' + s);
  const S = () => X.S, pas = () => S().pas || {}, hecha = (u) => !!S().done[u.id + '-6'], puesto = (u) => hecha(u) && !!pas().p?.[u.id], fechaOk = (f) => /^\d{4}-\d\d-\d\d$/.test(f || '') ? f : '';
  const todas = () => CLV.flatMap(c => X.CURSOS[c].units.map((u, i) => ({ u, c, i }))), pend = () => todas().filter(x => hecha(x.u) && !puesto(x.u)), cuantos = () => todas().filter(x => puesto(x.u)).length;
  const corta = (f) => { const [a, m, d] = f.split('-').map(Number); return `${d} ${'ene feb mar abr may jun jul ago sep oct nov dic'.split(' ')[m - 1]} ${a}`; }, larga = (f) => new Date(f + 'T12:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
  const sellosT = (n) => n === 1 ? '1 sello' : `${n} sellos`;

  /* ---------- lo que se guarda ---------- */
  const anota = (id) => { if (!S().done[id + '-6'] && !pas().f?.[id]) S().pas = { ...pas(), f: { ...pas().f, [id]: X.key() } }; }; // app.js la llama justo antes de guardar el examen: solo cuenta la primera vez
  const pon = (ids) => { S().pas = { ...pas(), p: { ...pas().p, ...Object.fromEntries(ids.map(k => [k, 1])) } }; X.save(); };
  const une = (a = {}, b = {}) => { const f = { ...a.f }; for (const k in b.f) f[k] = f[k] && f[k] < b.f[k] ? f[k] : b.f[k]; return { f, p: { ...a.p, ...b.p } }; }; // dos teléfonos: la fecha más vieja y lo estampado en cualquiera

  /* ---------- tinta ---------- */
  const azar = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const semilla = (s) => [...s].reduce((n, c) => n * 31 + c.charCodeAt(0) | 0, 7), lienzo = (w, h) => { const z = document.createElement('canvas'); z.width = Math.round(w); z.height = Math.round(h); return z; };
  const poli = (L) => 'M' + L.map(p => p.map(n => +n.toFixed(1)).join(' ')).join('L') + 'z';
  // Contorno (-100 a 100) y dónde caben el dibujo [x, y, escala], el nombre [y, ancho, tamaño] y la fecha [y]. arco: el nombre sigue la orilla
  const FORMA = {
    circulo: { p: 'M-97 0a97 97 0 1 0 194 0a97 97 0 1 0-194 0z', d: [0, 3, 1.3], arco: [68, 22], f: 63 },
    flor: { p: (() => { let s = 'M'; for (let i = 0; i <= 120; i++) { const a = i / 120 * 2 * PI, r = 95 + 5 * Math.cos(a * 16); s += `${i ? 'L' : ''}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; } return s + 'z'; })(), d: [0, 6, 1.26], arco: [65, 21], f: 64 },
    ovalo: { p: 'M-102 0a102 80 0 1 0 204 0a102 80 0 1 0-204 0z', d: [0, -21, 1.08], n: [41, 150, 27], f: 61 },
    hoja: { p: 'M-88-66q0-8 8-8h176q8 0 8 8v132q0 8-8 8h-176q-8 0-8-8z', o: -8, d: [0, -24, 1.34], n: [45, 168, 27], f: 65 },
    hexa: { p: poli([[-103, 0], [-54, -88], [54, -88], [103, 0], [54, 88], [-54, 88]]), d: [0, -26, 1.16], n: [38, 146, 26], f: 62 },
    panal: { p: poli([[0, -104], [90, -52], [90, 52], [0, 104], [-90, 52], [-90, -52]]), d: [0, -16, 1.24], n: [46, 158, 26], f: 67 },
    timbre: { p: (() => { let s = 'M-88-88'; for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) for (let i = 0; i < 8; i++) s += `l${dx * 6} ${dy * 6}a5 5 0 0 0 ${dx * 10} ${dy * 10}l${dx * 6} ${dy * 6}`; return s + 'z'; })(), d: [0, -20, 1.26], n: [45, 142, 26], f: 66 },
    octa: { p: poli([[-42, -96], [42, -96], [96, -42], [96, 42], [42, 96], [-42, 96], [-96, 42], [-96, -42]]), d: [0, -22, 1.24], n: [42, 158, 26], f: 64 },
    puerta: { p: 'M-84 92V-14a84 84 0 0 1 168 0V92q0 4-4 4H-80q-4 0-4-4z', d: [0, -16, 1.2], n: [52, 146, 25], f: 74 },
    marco: { p: 'M-100-56a18 18 0 0 0 18-18H82a18 18 0 0 0 18 18V56a18 18 0 0 0-18 18H-82a18 18 0 0 0-18-18z', d: [0, -22, 1.26], n: [43, 156, 27], f: 62 },
    boleto: { p: 'M-102-72h204v56a16 16 0 0 0 0 32v56h-204V16a16 16 0 0 0 0-32z', d: [0, -22, 1.26], n: [43, 164, 26], f: 62 },
    casa: { p: poli([[0, -102], [92, -40], [92, 84], [-92, 84], [-92, -40]]), d: [0, -16, 1.22], n: [46, 162, 26], f: 67 },
    vela: { p: 'M-8-96q8-11 16 0L106 72q5 11-8 11H-98q-13 0-8-11z', d: [0, 2, .96], n: [48, 150, 24], f: 67 },
    rombo: { p: 'M-6-102q6-5 12 0l96 96q5 6 0 12l-96 96q-6 5-12 0l-96-96q-5-6 0-12z', d: [0, -16, .98], n: [36, 118, 24], f: 57 },
    casco: { p: 'M-104-74H104L80 66q-2 10-12 10H-68q-10 0-12-10z', d: [0, -20, 1.24], n: [43, 150, 26], f: 62 },
    etiqueta: { p: poli([[-104, 0], [-74, -72], [104, -72], [104, 72], [-74, 72]]), d: [10, -22, 1.26], n: [43, 150, 27, 12], f: 62, hoyo: 1 },
    bandera: { p: poli([[-102, -72], [102, -72], [80, 0], [102, 72], [-102, 72]]), d: [-8, -22, 1.26], n: [43, 156, 27, -6], f: 62 }
  };
  // unidad: [forma, tinta, orilla (0 doble, 1 gruesa, 2 puntadas, 3 puntos), nombre en negativo]
  const SELLO = {
    m1: ['circulo', '#1F4FA8', 0], m2: ['timbre', '#C22742', 0], m3: ['panal', '#5E3DA8', 0], m4: ['flor', '#C22742', 3], m5: ['ovalo', '#0F6E80', 0], m6: ['boleto', '#1F4FA8', 2], m7: ['marco', '#B4501E', 0], m8: ['casa', '#1B7A5B', 0], m9: ['hoja', '#26355E', 1, 1], m10: ['octa', '#A8286B', 0], m11: ['vela', '#B4501E', 0], m12: ['etiqueta', '#1B7A5B', 2], m13: ['bandera', '#B4501E', 0], m14: ['panal', '#1F4FA8', 1], m15: ['puerta', '#A8286B', 0],
    l0: ['rombo', '#5E3DA8', 0], l1: ['puerta', '#1B7A5B', 0], l2: ['casco', '#B4501E', 1], l3: ['circulo', '#26355E', 3], l4: ['hexa', '#C22742', 0], l5: ['ovalo', '#1F4FA8', 1], l6: ['bandera', '#A8286B', 0], l7: ['marco', '#0F6E80', 2], l8: ['timbre', '#1F4FA8', 0],
    u1: ['octa', '#B4501E', 2], u2: ['casco', '#1F4FA8', 0], u3: ['puerta', '#C22742', 2], u4: ['timbre', '#A8286B', 2], u5: ['flor', '#0F6E80', 0], u6: ['hoja', '#5E3DA8', 0], u7: ['rombo', '#C22742', 2], u8: ['casa', '#26355E', 2], u9: ['boleto', '#1B7A5B', 0], u10: ['hexa', '#5E3DA8', 1], u11: ['etiqueta', '#A8286B', 0], u12: ['circulo', '#1F4FA8', 1]
  };
  const traza = (c, L) => { // un dibujo, a una tinta
    for (const t of L) {
      if (Array.isArray(t)) { if (typeof t[0] === 'number') { c.save(); c.translate(t[0], t[1]); c.scale(t[2], t[2]); traza(c, t[3]); c.restore(); } else traza(c, t); continue; }
      const [, k, g, d] = /^(.)([\d.]*)\|(.*)$/.exec(t), p = new Path2D(d); if (!d) continue;
      if ('bck'.includes(k)) { c.globalCompositeOperation = 'destination-out'; c.fill(p); c.globalCompositeOperation = 'source-over'; }
      if (k === 'f') c.fill(p); if (k === 'h' || k === 'c') { c.save(); c.clip(p); c.lineWidth = .95; c.beginPath(); for (let x = -80; x < 190; x += 2.5) { c.moveTo(x, -20); c.lineTo(x + 46, 72); } c.stroke(); c.restore(); }
      if ('bcs'.includes(k)) { c.lineWidth = +g || 1.8; c.stroke(p); }
    }
  };
  const cabe = (c, t, w, max) => { let s = max; do { c.font = P.fuente(900, s); P.aprieta(c, -s * .015); } while (c.measureText(t).width > w && --s > 9); return s; };
  // Pinta un sello centrado en 0,0. agua: solo la marca de agua del que falta
  const entinta = (c, x, { agua = false } = {}) => {
    const [n, col, ori, neg] = SELLO[x.u.id], F = FORMA[n], p = new Path2D(F.p), t = x.u.place, f = fechaOk(pas().f?.[x.u.id]); c.save(); c.translate(F.o || 0, 0); c.fillStyle = c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.lineWidth = ori === 1 ? 8 : 4.5; c.stroke(p); if (ori !== 1) { c.save(); c.scale(.915, n === 'boleto' || n === 'marco' || n === 'casco' ? .885 : .91); c.lineWidth = ori === 3 ? 4 : 1.7; if (ori === 2) c.setLineDash([7, 5]); if (ori === 3) { c.setLineDash([.1, 8]); } c.stroke(p); c.restore(); } c.setLineDash([]); c.translate(-(F.o || 0), 0);
    if (F.hoyo) { c.lineWidth = 3; c.beginPath(); c.arc(-82, 0, 6, 0, 7); c.stroke(); }
    // el nombre en uno o dos renglones; con dos, el dibujo se encoge para dejarles lugar
    let R = [t], s = 0; if (F.n) { const [, w, s0] = F.n; s = cabe(c, t, w, s0); if (s < s0 * .7) { const q = t.split(' '), L = q.slice(1).map((_, i) => [q.slice(0, i + 1).join(' '), q.slice(i + 1).join(' ')]), an = (k) => Math.max(...k.map(v => c.measureText(v).width)); R = L.sort((a, b) => an(a) - an(b))[0]; s = Math.min(...R.map(v => cabe(c, v, w, s0 * .8))); } } const dos = R.length > 1;
    c.save(); c.translate(F.d[0], F.d[1] - (dos ? 11 : 0)); c.scale(F.d[2] * (dos ? .84 : 1), F.d[2] * (dos ? .84 : 1)); c.translate(-50, -33); traza(c, D[x.u.id]); c.restore();
    if (F.arco) { const [r, s0] = F.arco, an = 2.5; let s = s0; const mide = () => { c.font = P.fuente(900, s); P.aprieta(c, 0); return c.measureText(t).width + t.length * .6; }; while (mide() > r * an && s > 12) s--; let a = -mide() / r / 2; for (const l of t) { const w = c.measureText(l).width + .6; c.save(); c.rotate(a + w / r / 2); c.fillText(l, 0, -r); c.restore(); a += w / r; } }
    else { const [y, , , dx = 0] = F.n, ty = (i) => dos ? y - 17 + i * s * .95 : y; c.font = P.fuente(900, s); P.aprieta(c, -s * .015);
      if (neg) { c.fillRect(-90, dos ? y - 38 : y - 24, 180, dos ? 48 : 34); c.globalCompositeOperation = 'destination-out'; } else { c.save(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 7; R.forEach((v, i) => c.strokeText(v, dx, ty(i))); c.restore(); } R.forEach((v, i) => c.fillText(v, dx, ty(i))); c.globalCompositeOperation = 'source-over'; }
    if (!agua) { const v = f ? corta(f) : `Parada ${x.i + 1}`, dx = F.n?.[3] || 0; c.font = P.fuente(800, 15.5); P.aprieta(c, 0); const w = c.measureText(v).width; if (F.arco) { c.save(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 7; c.strokeText(v, dx, F.f); c.restore(); } c.fillText(v, dx, F.f); for (const k of [-1, 1]) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6; c.lineTo(dx + k * (w / 2 + 9) + Math.cos(a) * 3.4, F.f - 5.4 + Math.sin(a) * 3.4); } c.fill(); } }
    c.restore();
  };
  // Un sello ya con su desgaste: orilla sin tinta, manchas y poros. Siempre sale igual para la misma unidad
  const gasta = (c, id) => {
    const r = azar(semilla(id)), a = r() * 6.28; c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 9; i++) { const x = (r() - .5) * 180, y = (r() - .5) * 180, g = c.createRadialGradient(x, y, 2, x, y, 20 + r() * 34); g.addColorStop(0, 'rgba(8,10,40,.34)'); g.addColorStop(1, 'rgba(8,10,40,0)'); c.fillStyle = g; c.fillRect(-110, -110, 220, 220); }
    c.globalCompositeOperation = 'destination-out'; let g = c.createLinearGradient(Math.cos(a) * 30, Math.sin(a) * 30, Math.cos(a) * 112, Math.sin(a) * 112); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = g; c.fillRect(-120, -120, 240, 240);
    for (let i = 0; i < 12; i++) { const x = (r() - .5) * 200, y = (r() - .5) * 200, q = 8 + r() * 22; g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(0,0,0,${.2 + r() * .22})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
    c.fillStyle = '#000'; for (let i = 0; i < 620; i++) { c.globalAlpha = .3 + r() * .6; c.beginPath(); c.arc((r() - .5) * 212, (r() - .5) * 212, .3 + r() * r() * 1.5, 0, 7); c.fill(); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  };
  const estampa = (x, px, o) => { const n = [x.u.id, px, !!o?.agua, pas().f?.[x.u.id]].join(); let g = hechos.get(n); if (g) return g; if (hechos.size > 11) { const k = hechos.keys().next().value; hechos.get(k).width = 0; hechos.delete(k); } const z = lienzo(px, px), c = z.getContext('2d'); c.scale(px / 220, px / 220); c.translate(110, 110); entinta(c, x, o); if (!o?.agua) gasta(c, x.u.id); hechos.set(n, z); return z; }, hechos = new Map(); // los últimos, para no pintarlos dos veces

  /* ---------- papel y páginas. Cada una se pinta en 400 x 284 ---------- */
  let granos = null;
  const grano = (c, w, h, a) => { if (!granos) { granos = lienzo(200, 200); const g = granos.getContext('2d'), I = g.createImageData(200, 200), r = azar(9); for (let i = 0; i < I.data.length; i += 4) { const v = r(); I.data[i] = I.data[i + 1] = I.data[i + 2] = v > .5 ? 255 : 60; I.data[i + 3] = Math.abs(v - .5) * 120; } g.putImageData(I, 0, 0); } c.save(); c.globalAlpha = a; c.scale(.5, .5); c.fillStyle = c.createPattern(granos, 'repeat'); c.fillRect(0, 0, w * 2, h * 2); c.restore(); };
  const hexa = (c, x, y, r, g = 0) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + g; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); };
  const esquinas = (c, top, w, h, r = 13) => { c.beginPath(); c.roundRect(0, 0, w, h, top ? [r, r, 0, 0] : [0, 0, r, r]); };
  const papel = (c, top, col, s) => {
    c.save(); esquinas(c, top, AW, AH); c.clip(); const g = c.createLinearGradient(0, 0, AW, AH); g.addColorStop(0, '#FBF6E9'); g.addColorStop(1, '#F1E8D2'); c.fillStyle = g; c.fillRect(0, 0, AW, AH);
    // trama de líneas que se cruzan, como papel de seguridad, pero hecha con celdas de panal
    const r = azar(s), cx = 60 + r() * 280, cy = top ? 30 + r() * 120 : 130 + r() * 120; c.strokeStyle = col; c.lineWidth = .7; c.globalAlpha = .2; for (let k = 0; k < 15; k++) { c.beginPath(); for (let t = 0; t <= 6.3; t += .07) { const d = 22 + k * 17 + 9 * Math.sin(t * 6 + k * .32) * (1 + k * .09); c.lineTo(cx + Math.cos(t) * d * 1.2, cy + Math.sin(t) * d); } c.closePath(); c.stroke(); }
    c.globalAlpha = .075; c.lineWidth = 1.4; for (let j = -1; j < 9; j++) for (let i = -1; i < 11; i++) { if ((i * 7 + j * 13 + s) % 5 > 1) continue; hexa(c, i * 42 + (j % 2 ? 21 : 0), j * 36.4, 22, PI / 6); c.stroke(); } c.globalAlpha = 1;
    grano(c, AW, AH, .2); c.fillStyle = 'rgba(150,116,52,.035)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(r() * AW, r() * AH, 20 + r() * 50, 8 + r() * 26, r() * 3, 0, 7); c.fill(); } c.restore();
  };
  const texto = (c, t, o) => P.escribe(c, t, { cajas: [], ...o });
  // Dónde cae cada sello en su página: dos por página, girados y un poco encimados
  const lugar = (x) => { const r = azar(semilla(x.u.id) + 5), k = x.i % 2, par = (x.i >> 1) % 2; return { x: (k ? 294 : 106) + (r() - .5) * 6, y: 142 + ((k ^ par) ? 24 : -20) + (r() - .5) * 8, g: (k ? 1 : -1) * (.05 + r() * .13) * ((x.i % 4) === 1 || (x.i % 4) === 2 ? -1 : 1), e: .94 }; };
  let fotoNico = null;
  const nico = () => fotoNico ||= Promise.all(['alaI', 'alaD', 'brazoI', 'brazoD', 'cuerpo', 'cejaI', 'cejaD'].map(k => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = X.D.archivos.find(f => f.includes(`/${k}.`)); }))).then(L => (nico.L = L.filter(Boolean)));
  const cuero = (c, w, h, top, r = 16) => { c.save(); esquinas(c, top, w, h, r); c.clip(); const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#FFC445'); g.addColorStop(.55, '#F2A51E'); g.addColorStop(1, '#D68409'); c.fillStyle = g; c.fillRect(0, 0, w, h); const z = azar(31); c.lineWidth = 1; for (let i = 0; i < 520; i++) { const x = z() * w, y = z() * h, q = 3 + z() * 6, a = z() * 6.28; c.strokeStyle = i % 2 ? 'rgba(122,66,0,.13)' : 'rgba(255,244,200,.16)'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * q, y + Math.sin(a) * q, x + Math.cos(a + .7) * q * 1.7, y + Math.sin(a + .7) * q * 1.7); c.stroke(); } grano(c, w, h, .16); c.restore(); };
  const grabado = (c, f) => { for (const [d, k] of [[1.2, 'rgba(255,238,170,.75)'], [-.9, 'rgba(92,44,0,.55)'], [0, '#3A2306']]) { c.save(); c.translate(0, d); c.fillStyle = c.strokeStyle = k; f(c); c.restore(); } }; // hundido en el cuero
  const PAG = {
    tapa(c) { cuero(c, AW + 10, AH + 5, 0); c.save(); c.translate(5, 0); const w = AW, h = AH;
      grabado(c, c => { c.lineWidth = 2; c.beginPath(); c.roundRect(14, 14, w - 28, h - 28, 9); c.stroke(); c.lineWidth = .8; c.beginPath(); c.roundRect(19, 19, w - 38, h - 38, 6); c.stroke(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = P.fuente(900, 46); P.aprieta(c, -1); c.fillText('Pasaporte', w / 2, 214); c.font = P.fuente(800, 21); P.aprieta(c, 0); c.fillText('de viaje con Nico', w / 2, 242);
        c.save(); c.translate(w / 2, 99); c.lineJoin = 'round'; c.lineWidth = 3.4; hexa(c, 0, 0, 62); c.stroke(); c.lineWidth = 1.2; hexa(c, 0, 0, 55); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(0, 2, 33, 0, 7); c.stroke(); c.lineWidth = 1.3; c.beginPath(); c.ellipse(0, 2, 14, 33, 0, 0, 7); c.moveTo(0, -31); c.lineTo(0, 35); c.moveTo(-33, 2); c.lineTo(33, 2); c.moveTo(-28, -15); c.quadraticCurveTo(0, -9, 28, -15); c.moveTo(-28, 19); c.quadraticCurveTo(0, 13, 28, 19); c.stroke();
        c.translate(-36, -33); c.rotate(-.22); c.scale(.72, .72); c.fill(new Path2D('M2 34q3-7 14-7h20L22 4h9l24 23h20q12 1 16 8-5 7-16 7H55L31 65h-9l14-23H16l-9 10H0z')); c.restore(); });
      if (nico.L) { c.fillStyle = 'rgba(70,34,0,.28)'; c.beginPath(); c.ellipse(w - 58, h - 27, 26, 5, 0, 0, 7); c.fill(); nico.L.forEach(i => c.drawImage(i, w - 106, h - 110, 92, 92)); } c.restore(); },
    guarda(c) { cuero(c, AW + 10, AH + 5, 1); c.save(); c.translate(5, 5); papel(c, 1, '#B4701E', 77); texto(c, 'Cómo se usa', { x: 34, y: 34, w: 330, max: 30, peso: 900, filas: 1, color: '#3A2306' }); let y = 84; for (const t of ['Desliza el dedo para pasar las hojas.', 'Toca un sello para saber por qué ese lugar importa para el comercio.', 'Pasa el examen de una ciudad y estampas el suyo.']) { c.fillStyle = '#E39A17'; hexa(c, 42, y + 9, 7, PI / 6); c.fill(); y = texto(c, t, { x: 62, y, w: 304, max: 19, min: 19, peso: 700, alto: 1.2, filas: 3, color: '#3A2306' }) + 14; } c.restore(); },
    dueno(c) { papel(c, 0, '#B4701E', 41); const n = X.perfil().apodo || 'quien viaja con Nico', k = cuantos(); if (nico.L) { c.save(); c.translate(8, 46); c.fillStyle = 'rgba(227,154,23,.2)'; hexa(c, 74, 76, 68, PI / 6); c.fill(); c.strokeStyle = 'rgba(180,112,30,.6)'; c.lineWidth = 1.6; hexa(c, 74, 76, 68, PI / 6); c.stroke(); nico.L.forEach(i => c.drawImage(i, 14, 14, 122, 122)); c.restore(); }
      texto(c, 'Este pasaporte viaja con', { x: 166, y: 48, w: 210, max: 18, peso: 700, filas: 1, color: '#6B4A14' }); const y = texto(c, n, { x: 166, y: 72, w: 208, h: 76, max: 40, peso: 900, alto: .98, filas: 2, color: '#3A2306' }); texto(c, k ? `Lleva ${sellosT(k)} de ${todas().length}` : 'Todavía no lleva sellos', { x: 166, y: y + 10, w: 208, max: 19, peso: 800, filas: 2, alto: 1.15, color: '#3A2306' });
      // la ruta de tu curso: una celda por parada. Dorada si ya tiene sello y con anillo la que sigue
      const L = X.CURSOS[S().curso].units, m = L.length, sig = L.findIndex(u => !puesto(u)), x0 = 38, paso = (AW - 2 * x0) / (m - 1), X1 = (q) => x0 + q * paso, Y1 = (q) => 250 + Math.sin(q * 1.15) * 7;
      texto(c, sig < 0 ? 'Ruta completa' : `Próximo sello: ${L[sig].place}`, { x: 28, y: 206, w: 344, max: 18, min: 14, peso: 800, filas: 1, color: '#3A2306' });
      c.lineCap = 'round'; c.lineWidth = 2; c.strokeStyle = 'rgba(180,112,30,.55)'; c.setLineDash([1, 5]); c.beginPath(); for (let q = 0; q <= m - 1; q += .1) c.lineTo(X1(q), Y1(q)); c.stroke(); c.setLineDash([]);
      L.forEach((u, q) => { const va = q === sig, si = puesto(u), r = va ? 11.5 : 8.5; if (va) { c.fillStyle = 'rgba(242,165,30,.28)'; hexa(c, X1(q), Y1(q), 17, PI / 6); c.fill(); } c.fillStyle = si ? '#F2A51E' : va ? '#3A2306' : '#FBF3DF'; c.strokeStyle = si ? '#B4701E' : va ? '#3A2306' : 'rgba(180,112,30,.6)'; c.lineWidth = 1.6; hexa(c, X1(q), Y1(q), r, PI / 6); c.fill(); c.stroke(); if (si) { c.strokeStyle = '#3A2306'; c.lineWidth = 2; c.beginPath(); c.moveTo(X1(q) - 3.4, Y1(q) + .2); c.lineTo(X1(q) - .8, Y1(q) + 2.8); c.lineTo(X1(q) + 3.8, Y1(q) - 2.6); c.stroke(); } else if (va) { c.fillStyle = '#FFCF66'; c.beginPath(); c.arc(X1(q), Y1(q), 3.4, 0, 7); c.fill(); } }); }
  };
  let PL = []; // pliegos: [arriba, abajo]. Una página de sellos es { c: curso, L: dos paradas }
  const armaPL = () => { PL = [[null, 'tapa'], ['guarda', 'dueno']]; for (const c of CLV) { const L = X.CURSOS[c].units.map((u, i) => ({ u, c, i })); for (let i = 0; i < L.length; i += 4) PL.push([{ c, L: L.slice(i, i + 2) }, { c, L: L.slice(i + 2, i + 4) }]); } };
  const pliegoDe = (id) => PL.findIndex(p => p.some(q => q?.L?.some(x => x.u.id === id))), sellosDe = (k) => (PL[k] || []).flatMap((q, j) => (q?.L || []).map(x => ({ ...x, top: !j, k, ...lugar(x) })));
  const grande = (q) => q === 'tapa' || q === 'guarda'; // la pasta sobresale 5 por lado
  // Pinta una página a la medida. Lo que está en ocultos todavía no cae. Con paradas impares la última página queda en blanco
  const pagina = (q, top, px) => {
    const w = grande(q) ? AW + 10 : AW, h = grande(q) ? AH + 5 : AH, e = px / AW, z = lienzo(w * e, h * e), c = z.getContext('2d'); c.scale(e, e); if (typeof q === 'string') { PAG[q](c); return z; }
    papel(c, top, TINTE[q.c], semilla(q.c) + (q.L[0]?.i ?? 90) * 7); c.save(); esquinas(c, top, AW, AH); c.clip();
    for (const x of [...q.L].sort((a, b) => puesto(a.u) - puesto(b.u))) { const si = puesto(x.u) && sella?.id !== x.u.id && !ocultos.has(x.u.id), l = lugar(x), s = 220 * l.e; c.save(); c.translate(l.x, l.y); c.rotate(l.g); c.globalCompositeOperation = 'multiply'; c.globalAlpha = si ? .94 : hecha(x.u) ? .3 : .17; c.drawImage(estampa(x, Math.ceil(s * e), { agua: !si }), -s / 2, -s / 2, s, s); c.restore(); }
    c.restore(); return z;
  };

  /* ---------- el libro en la pantalla ---------- */
  let Z, C, c2, O, G, i, hoja, cam, camT, raf, caches, sella, libre, ro, modo, t0, ocultos = new Set(), y0 = 0, alSalir = null, px = 0, dpr = 1, toquen = 0;
  const DIST = 5.2; // qué tan lejos está la cámara, en páginas: más chico, más perspectiva
  const pag = (k, j) => { const q = PL[k]?.[j]; if (!q) return null; const n = k + '-' + j; let z = caches.get(n); if (!z) { z = pagina(q, !j, px); if (caches.size > 7) suelta1(caches.keys().next().value); } else caches.delete(n); caches.set(n, z); return z; };
  const suelta1 = (n) => { const z = caches.get(n); z.width = 0; if (z.ch) z.ch.width = 0; caches.delete(n); }, olvida = (k, j = '') => { for (const n of [...caches.keys()]) if (k == null || n.startsWith(`${k}-${j}`)) suelta1(n); };
  const mide = () => { if (!Z?.isConnected) return; const w = Z.clientWidth, h = Z.clientHeight; if (!w || !h) return; dpr = Math.min(devicePixelRatio || 1, 2.5); C.width = w * dpr; C.height = h * dpr; const W = Math.floor(Math.min(w - 30, (h - 52) / 2 * AW / AH, 520)); G = { w, h, W, H: W * AH / AW }; const n = Math.round(Math.min(W * dpr * 1.25, 1150)); if (n !== px) { px = n; olvida(); } apunta(true); pintaYa(); };
  // Cámara: qué punto del libro va al centro de lo que queda libre arriba de la tarjeta
  const abierta = (k = i) => k ? 0 : G.H / 2;
  const apunta = (ya) => { const t = $('.pas-c'), bajo = t ? Math.max(0, Z.getBoundingClientRect().bottom - t.getBoundingClientRect().top) : 0, libreH = G.h - bajo; camT = { x: 0, y: abierta(hoja ? hoja.a1 : i), z: 1, v: libreH / 2 };
    const s = modo?.x && sellosDe(i).find(q => q.u.id === modo.x.u.id); if (s) { const e = G.W / AW, t2 = 200 * s.e * e; camT.z = lim((libreH - 20) * (modo.sella ? .62 : .84) / t2, .9, modo.sella ? 1.25 : 1.7); camT.x = (s.x - AW / 2) * e * lim((camT.z - .8) * 2, 0, 1); camT.y = (s.top ? -G.H : 0) + s.y * e - (modo.sella ? t2 * .3 : 0); } if (ya || calm() || !cam) cam = { ...camT }; };
  const tira = (front, back, a, b, big) => { // la hoja que se está pasando: de una en una, del lomo a la orilla
    const H = G.H, W = big ? G.W * (AW + 10) / AW : G.W, L = big ? H * (AH + 5) / AH : H, N = Math.ceil(L / 2.4), ds = L / N, Dd = H * DIST; let Y = 0, A = 0;
    // Los cortes caen en pixeles enteros, así no se ven rayas entre tiras; si la hoja está casi de canto se usa una copia más chica, para que lo impreso no parpadee
    const base = dpr * (cam.v - cam.y * cam.z), esc2 = dpr * cam.z, red = (y) => (Math.round(base + y * esc2) - base) / esc2, chica = (z) => z.ch ||= (() => { const q = lienzo(z.width, z.height / 2), r = lienzo(z.width, z.height / 4); q.getContext('2d').drawImage(z, 0, 0, q.width, q.height); r.getContext('2d').drawImage(q, 0, 0, r.width, r.height); q.width = 0; return r; })();
    let kk = 0, yA = red(0), kA = 1;
    for (let k = 0; k < N; k++) {
      const f = lim(a + (b - a) * Math.pow((k + .5) / N, 1.4), 0, PI); Y += Math.cos(f) * ds; A += Math.sin(f) * ds; const k1 = Dd / (Dd - A), y1 = red(Y * k1); if (Math.abs(y1 - yA) * esc2 < 1.9 && k < N - 1) continue;
      const ve = y1 > yA, n = k + 1 - kk, w = W * (kA + k1) / 2, alto = Math.abs(y1 - yA), y = Math.min(yA, y1); let z = ve ? front : back; if (z && alto > 0) {
        if (n * z.height / N > alto * esc2 * 1.9) z = chica(z); const sh = z.height / N, sy = (ve ? kk : N - 1 - k) * sh; c2.drawImage(z, 0, sy, z.width, Math.min(n * sh, z.height - sy), -w / 2, y, w, alto); const q = ve ? f : PI - f, luz = (1 - Math.cos(q)) * (ve ? .42 : .24); if (luz > .004) { c2.fillStyle = `rgba(40,22,4,${Math.min(.6, luz)})`; c2.fillRect(-w / 2, y, w, alto); } if (!ve && q > .25 && q < 1.1) { c2.fillStyle = `rgba(255,252,240,${.16 * Math.sin((q - .25) / .85 * PI)})`; c2.fillRect(-w / 2, y, w, alto); } }
      kk = k + 1; yA = y1; kA = k1;
    }
    return { y: Y * Dd / (Dd - A), z: A };
  };
  const pintaYa = () => {
    if (!G || !C.isConnected) return; const H = G.H, W = G.W, e = W / AW, ult = PL.length - 1; c2.setTransform(dpr, 0, 0, dpr, 0, 0); c2.clearRect(0, 0, G.w, G.h); c2.translate(G.w / 2, cam.v); c2.scale(cam.z, cam.z); c2.translate(-cam.x, -cam.y);
    const de = hoja ? hoja.a0 : i, a = hoja ? hoja.a1 : i, sup = Math.min(de, a), inf = Math.max(de, a), tp = hoja ? sup : i, bt = hoja ? inf : i, M = 5 * e;
    // sombra en la mesa, pasta de atrás y orilla de las hojas
    const ab = hoja && !sup ? 1 - Math.cos(hoja.a) > 1 ? 1 : 0 : tp ? 1 : 0; for (let k = 0; k < 6; k++) { c2.fillStyle = `rgba(20,14,4,${X.oscuro() ? .12 : .05})`; c2.beginPath(); c2.roundRect(-W / 2 - M - k * 2.2, (ab ? -H - M : 0) - k * 1.4 + 9, W + 2 * M + k * 4.4, (ab ? 2 * H + 2 * M : H + M) + k * 3.6, 18); c2.fill(); }
    const pasta = (top) => { c2.fillStyle = '#B86F08'; c2.beginPath(); c2.roundRect(-W / 2 - M, top ? -H - M : 0, W + 2 * M, H + M, top ? [16, 16, 0, 0] : [0, 0, 16, 16]); c2.fill(); c2.fillStyle = '#E9A021'; c2.beginPath(); c2.roundRect(-W / 2 - M + 1, top ? -H - M + 1 : 0, W + 2 * M - 2, H + M - 2.4, top ? [15, 15, 0, 0] : [0, 0, 15, 15]); c2.fill(); };
    pasta(0); const fajo = (n, top) => { for (let k = Math.min(n, 6); k > 0; k--) { c2.fillStyle = k % 2 ? '#DCCFB0' : '#F3EAD3'; c2.beginPath(); const d = k * .75; c2.roundRect(-W / 2 + .4, top ? -H - d : 0, W - .8, H + d, top ? [12, 12, 0, 0] : [0, 0, 12, 12]); c2.fill(); } };
    const est = (k, j) => { const z = pag(k, j), b = grande(PL[k]?.[j]); if (!z) return; const w = b ? W + 2 * M : W, h = b ? H + M : H; c2.drawImage(z, -w / 2, j ? 0 : -h, w, h); };
    if (tp) { if (tp > 1) pasta(1); fajo(tp - 2, 1); est(tp, 0); } if (bt) fajo(ult - bt, 0); est(bt, 1);
    // el pliegue del centro
    const lomo = (top) => { const g = c2.createLinearGradient(0, 0, 0, top ? -26 * e * 1.4 : 26 * e * 1.4); g.addColorStop(0, 'rgba(58,34,6,.42)'); g.addColorStop(.25, 'rgba(58,34,6,.15)'); g.addColorStop(1, 'rgba(58,34,6,0)'); c2.fillStyle = g; c2.fillRect(-W / 2, top ? -40 * e : 0, W, 40 * e); }; if (tp) lomo(1); if (bt && (tp || hoja)) lomo(0);
    if (sella?.z && !hoja) { const s = sella.s, t = 220 * s.e * e * sella.k; c2.save(); c2.translate((s.x - AW / 2) * e, (s.top ? -H : 0) + s.y * e); c2.rotate(s.g); c2.globalCompositeOperation = 'multiply'; c2.globalAlpha = sella.o; c2.drawImage(sella.z, -t / 2, -t / 2, t, t); if (sella.moja) { c2.globalAlpha = sella.moja * .5; c2.drawImage(sella.z, -t / 2, -t / 2, t, t); } c2.restore(); }
    if (hoja) { const { a: A, b: Bb } = hoja, m = (A + Bb) / 2, sm = (top, p) => { if (p <= .01) return; const l = H * (.5 + .5 * p), g = c2.createLinearGradient(0, 0, 0, top ? -l : l); g.addColorStop(0, `rgba(34,18,2,${.34 * p})`); g.addColorStop(.75, `rgba(34,18,2,${.2 * p})`); g.addColorStop(1, 'rgba(34,18,2,0)'); c2.fillStyle = g; c2.fillRect(-W / 2, top ? -l : 0, W, l); };
      if (bt) sm(0, Math.max(0, Math.cos(m)) * Math.min(1, m * 3)); if (tp) sm(1, Math.max(0, -Math.cos(m)) * Math.min(1, (PI - m) * 3)); tira(pag(sup, 1), pag(inf, 0), A, Bb, !sup); }
    O.style.transform = `translate(${G.w / 2 - cam.x * cam.z}px,${cam.v - cam.y * cam.z}px) scale(${cam.z})`;
  };
  // Un solo reloj para la hoja, la cámara y la tinta
  const anda = () => { if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(paso); } };
  const paso = (t) => {
    raf = 0; if (!C?.isConnected) return; const dt = Math.min(.034, Math.max(.008, (t - t0) / 1000)); t0 = t; let sigue = false;
    for (const k of ['x', 'y', 'z', 'v']) { const d = camT[k] - cam[k]; if (Math.abs(d) > (k === 'z' ? .002 : .3)) { cam[k] += d * (1 - Math.exp(-dt * 11)); sigue = true; } else cam[k] = camT[k]; }
    if (hoja) { const h = hoja, n = 3; for (let k = 0; k < n; k++) { const d = dt / n, res = (v, x, T, kk, cc) => v + (kk * (T - x) - cc * v) * d; if (h.dedo) { h.vb = res(h.vb, h.b, h.m, 900, 52); h.va = res(h.va, h.a, h.b, 210, 22); } else { h.va = res(h.va, h.a, h.T, h.rapida ? 420 : 190, h.rapida ? 34 : 21); h.vb = res(h.vb, h.b, h.a * .55 + h.T * .45, h.rapida ? 420 : 230, h.rapida ? 30 : 19); } h.a += h.va * d; h.b += h.vb * d; for (const q of ['a', 'b']) if (h[q] < 0 || h[q] > PI) { h[q] = lim(h[q], 0, PI); h['v' + q] *= -.12; } }
      sigue = true; if (!h.dedo && Math.abs(h.a - h.T) + Math.abs(h.b - h.T) < .035) cae(); }
    if (sella?.an) { const q = Math.min(1, (t - sella.an) / 620); sella.k = 1 + .05 * (1 - Math.min(1, q * 3)); sella.moja = 1 - q; if (q < 1) sigue = true; else sella.fin?.(); }
    pintaYa(); if (sigue) anda();
  };
  const fija = () => { const h = hoja; i = h.T === PI ? Math.max(h.a0, h.a1) : Math.min(h.a0, h.a1); hoja = null; return h; }, cae = () => { const h = fija(); apunta(); botones(); h.ok?.(); };
  // Pasa a otro pliego. Salta varios de una vez si hace falta: se mueve el fajo completo
  const pasa = (k, { rapida = false } = {}) => new Promise(ok => { k = lim(k, 0, PL.length - 1); if (hoja) fija().ok?.(); if (k === i) return ok(); tapaBotones(); if (calm()) { i = k; apunta(true); pintaYa(); botones(); C.animate?.([{ opacity: .4 }, { opacity: 1 }], 160); return ok(); } const va = k > i; hoja = { a0: i, a1: k, a: va ? .02 : PI - .02, b: va ? .02 : PI - .02, va: 0, vb: va ? 3 : -3, T: va ? PI : 0, ok, rapida }; pag(Math.min(i, k), 1); pag(Math.max(i, k), 0); ruido('hoja'); apunta(); anda(); });

  /* ---------- botones, fechas y avisos del pie ---------- */
  const esc = (t) => X.esc(t), FL = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`, AR = FL('M9 6l6 6-6 6'), AB = FL('M15 6l-6 6 6 6');
  const COMP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3.500M7.500 8 12 3.500 16.500 8M5 13v5.500q0 2 2 2h10q2 0 2-2V13"/></svg>';
  const tapaBotones = () => { O.querySelectorAll('.pas-b').forEach(b => b.remove()); };
  const botones = () => {
    if (!Z.isConnected) return; tapaBotones(); const e = G.W / AW, cu = PL[i].find(q => q?.c)?.c; document.querySelectorAll('#stage [data-pc]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pc === cu));
    if (!modo) for (const s of sellosDe(i)) { const b = document.createElement('button'), t = 168 * s.e * e; b.className = 'pas-b'; b.style.cssText = `left:${(s.x - AW / 2) * e - t / 2}px;top:${(s.top ? -G.H : 0) + s.y * e - t / 2}px;width:${t}px;height:${t}px`; b.setAttribute('aria-label', puesto(s.u) ? `Sello de ${s.u.place}. Ver su dato` : hecha(s.u) ? `Poner tu sello de ${s.u.place}` : `${s.u.place}, sello que falta. Ver cómo ganarlo`); b.onclick = () => { if (!libre) return; hecha(s.u) && !puesto(s.u) ? inicia([s]) : ficha(s); }; O.append(b); }
    const A = $('#pa'), B = $('#pb'), M = $('#pm'); if (A) { A.disabled = !i; B.disabled = i === PL.length - 1; const n = pend().length; M.innerHTML = !i ? 'Abrir' : n ? `Poner ${n === 1 ? 'mi sello' : `mis ${n} sellos`}` : `${COMP}Compartir`; M.disabled = !!i && !n && !sellosDe(i).some(s => puesto(s.u)); M.classList.toggle('sec', !!i && !n); M.dataset.que = !i ? 'abre' : n ? 'sella' : 'comp'; }
    const v = $('#pv'); if (v) { const L = sellosDe(i).filter(s => puesto(s.u)).map(s => s.u.place); v.textContent = !i ? 'Pasaporte cerrado' : i === 1 ? `Primera hoja. Llevas ${sellosT(cuantos())} de ${todas().length}. Es un juego de Nico, no un documento oficial.` : `Hojas de ${NOM[cu]}. ${L.length ? 'Sellos: ' + L.join(', ') : 'Todavía sin sellos'}.`; }
  };
  const tarjeta = (html) => { quitaT(); const d = document.createElement('div'); d.className = 'pas-c'; d.innerHTML = `<div>${html}</div>`; X.stage.append(d); X.A.go(d, [{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260 }); return d; };
  const quitaT = () => $('.pas-c')?.remove();
  const cierraF = () => { modo = null; quitaT(); apunta(); botones(); anda(); $('#pm')?.focus({ preventScroll: true }); };
  const textoSello = (x) => { const f = fechaOk(pas().f?.[x.u.id]); return `<h2 tabindex="-1">${esc(x.u.place)}</h2><p>${esc(DATO[x.u.id][0])}</p><p class="mut">${f ? `Lo ganaste el ${larga(f)}.` : 'Lo ganaste antes de tener pasaporte.'} Dato: ${esc(DATO[x.u.id][1])}.</p>`; };
  const ficha = (x) => { modo = { x }; tapaBotones(); tarjeta(puesto(x.u) ? `${textoSello(x)}<button class="btn sec" id="pk">Volver a la hoja</button>` : `<h2 tabindex="-1">${esc(x.u.place)}</h2><p>Aquí va tu sello. Pasa el examen de "${esc(x.u.title)}"${x.c === S().curso ? '' : `, del curso ${esc(X.CURSOS[x.c].n)},`} y lo estampas tú.</p><button class="btn sec" id="pk">Volver a la hoja</button>`); $('#pk').onclick = cierraF; $('.pas-c h2').focus({ preventScroll: true }); apunta(); anda(); };

  /* ---------- estampar ---------- */
  let ac = null;
  const ruido = (k) => { if (calm() && k === 'hoja') return; window.SONIDO?.toca(k === 'hoja' ? 'hoja' : 'estampa'); };
  const tono = (h, k) => { const n = parseInt(h.slice(1), 16), f = (v) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  // El sello de mano: mango de madera con las rayas de Nico, collar de latón y goma con la tinta de esa ciudad. El centro de la goma está en 100, 236
  const MANGO = (k) => `<svg viewBox="0 0 200 292" aria-hidden="true"><defs><linearGradient id="pgA" x1="0" x2="1"><stop offset="0" stop-color="#B86A06"/><stop offset=".22" stop-color="#FFC445"/><stop offset=".42" stop-color="#FFE39A"/><stop offset=".62" stop-color="#F2A51E"/><stop offset="1" stop-color="#8F4E02"/></linearGradient><linearGradient id="pgN" x1="0" x2="1"><stop offset="0" stop-color="#120D08"/><stop offset=".38" stop-color="#5A4A3C"/><stop offset=".6" stop-color="#2B2119"/><stop offset="1" stop-color="#0C0805"/></linearGradient><linearGradient id="pgL" x1="0" x2="1"><stop offset="0" stop-color="#7D5A14"/><stop offset=".3" stop-color="#FFF0B8"/><stop offset=".55" stop-color="#D9A637"/><stop offset="1" stop-color="#6E4C0C"/></linearGradient><linearGradient id="pgM" x1="0" x2="1"><stop offset="0" stop-color="#8A4B1C"/><stop offset=".3" stop-color="#D08A4A"/><stop offset=".7" stop-color="#A9642B"/><stop offset="1" stop-color="#6B3610"/></linearGradient><linearGradient id="pgT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9B27C"/><stop offset="1" stop-color="#C07C3E"/></linearGradient></defs>
    <path d="M16 238v22q0 26 84 26t84-26v-22z" fill="${tono(k, -.35)}"/><path d="M16 236v14q0 26 84 26t84-26v-14z" fill="${k}"/><path d="M12 206v28q0 28 88 28t88-28v-28z" fill="url(#pgM)"/><path d="M40 252v-26M74 259v-27M122 259v-27M158 253v-26" stroke="#5E2F0C" stroke-opacity=".35" stroke-width="2"/><ellipse cx="100" cy="206" rx="88" ry="28" fill="url(#pgT)"/><ellipse cx="100" cy="206" rx="80" ry="23" fill="none" stroke="#FFDDB0" stroke-opacity=".7" stroke-width="2"/><ellipse cx="106" cy="209" rx="44" ry="13" fill="#5E2F0C" opacity=".35"/>
    <path d="M66 190v14q0 10 34 10t34-10v-14z" fill="url(#pgL)"/><ellipse cx="100" cy="190" rx="34" ry="10" fill="#F7DC8C"/><path d="M80 188q4-36-6-62-16-24-14-56Q62 14 100 12t40 58q2 32-14 56-10 26-6 62-4 7-20 7t-20-7z" fill="url(#pgA)"/><path d="M60 68q-1 12 2 24 38 15 76 0 3-12 2-24-40 15-80 0zM71 120q3 7 5 17 24 9 48 0 2-10 5-17-29 11-58 0z" fill="url(#pgN)"/><path d="M76 34q8-14 20-15" stroke="#fff" stroke-opacity=".85" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M72 60q-1-7 1-13" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`;
  const gotas = (s, k) => { if (calm()) return; const e = G.W / AW, x = (s.x - AW / 2) * e, y = (s.top ? -G.H : 0) + s.y * e, r = azar(Date.now() | 0); for (let n = 0; n < 16; n++) { const d = document.createElement('i'), a = r() * 6.28, l = (84 + r() * 46) * e, t = (3 + r() * r() * 9) * e; d.className = 'pas-g'; d.style.cssText = `left:${x}px;top:${y}px;width:${t}px;height:${t}px;background:${k}`; O.append(d); const an = d.animate([{ transform: `translate(${Math.cos(a) * l * .62}px,${Math.sin(a) * l * .55}px) scale(.4)`, opacity: 1 }, { transform: `translate(${Math.cos(a) * l}px,${Math.sin(a) * l * .86}px) scale(1)`, opacity: .95, offset: .4 }, { transform: `translate(${Math.cos(a) * l * 1.03}px,${Math.sin(a) * l * .9 + 3}px) scale(.9)`, opacity: 0 }], { duration: 480 + r() * 260, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'both' }); an.onfinish = () => d.remove(); } };
  const golpe = (s, k) => { ruido('sello'); try { navigator.vibrate?.(s.corto ? 10 : [22, 30, 12]); } catch {} gotas(s, k); X.A.go(C, [{ transform: 'none' }, { transform: 'translateY(5px) scale(.992)' }, { transform: 'translateY(-2px)' }, { transform: 'none' }], { duration: 220 }); };
  // L: lo que se va a estampar, en orden. El primero lo pone la persona; si hay más, los demás caen solos
  const inicia = async (L, luego) => {
    libre = false; quitaT(); const pri = L[0], k = pliegoDe(pri.u.id); modo = { x: pri, sella: 1 }; if (k !== i) { const m = modo; modo = null; await pasa(k); if (!C.isConnected) return; modo = m; } tapaBotones();
    const s = sellosDe(i).find(q => q.u.id === pri.u.id), tin = SELLO[s.u.id][1], e = G.W / AW, varios = L.length > 1; sella = { id: s.u.id, s, k: 1, o: 0 };
    tarjeta(`<h2 tabindex="-1">${varios ? `Tienes ${L.length} sellos por poner` : `Tu sello de ${esc(s.u.place)}`}</h2><p>${varios ? 'Presiona el primero y los demás caen solos.' : 'Presiónalo con el dedo para estamparlo.'}</p><button class="btn" id="pk">${varios ? 'Poner mis sellos' : 'Poner el sello'}</button>`);
    const t = document.createElement('div'), an = 176 * s.e * e; t.className = 'pas-t'; t.style.cssText = `left:${(s.x - AW / 2) * e - an / 2}px;top:${(s.top ? -G.H : 0) + s.y * e - an * 1.18}px;width:${an}px;height:${an * 1.46}px`; t.innerHTML = `<i></i>${MANGO(tin)}`; O.append(t); modo.pone = 0; apunta(); anda(); const g = t.querySelector('svg'), A = 'translate(6%,-34%) rotate(7deg)', ya = calm(), mueve = (f, d, ez) => { g.style.transition = ya ? 'none' : `transform ${d}ms ${ez}`; g.style.transform = f; t.classList.toggle('abajo', f !== A); };
    mueve(A, 0); X.A.go(t, [{ transform: 'translateY(-60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: X.A.REBOTE }); $('.pas-c h2').focus({ preventScroll: true });
    let est = 0, dedo = false; const espera = (ms) => new Promise(r => setTimeout(r, ya ? 0 : ms));
    const sube = () => { est = 3; sella.z = estampa(s, Math.round(220 * s.e * e * dpr * 1.25)); sella.o = .95; sella.an = performance.now(); };
    const baja = () => { if (est) return; est = 1; $('#pk').disabled = true; mueve('translate(0,2%) scale(1.03,.95)', 120, 'cubic-bezier(.6,0,.9,.5)'); setTimeout(() => { if (!C.isConnected) return; est = 2; golpe(s, tin); pon([s.u.id]); if (!dedo) setTimeout(suelta, ya ? 0 : 130); }, ya ? 0 : 120); };
    const suelta = async () => { dedo = false; if (est !== 2) return; sube(); mueve('translate(34%,-96%) rotate(16deg)', 380, 'cubic-bezier(.3,0,.4,1)'); const f = X.A.go(t, [{ opacity: 1 }, { opacity: 1, offset: .45 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }); anda(); await espera(varios ? 260 : 520); t.remove(); const fin = () => { sella = null; olvida(s.k); }; fin(); if (varios) await lluvia(L.slice(1)); acaba(L, luego); };
    Z.onpointerdown = (ev) => { if (est) return; dedo = true; try { Z.setPointerCapture(ev.pointerId); } catch {} baja(); }; Z.onpointerup = Z.onpointercancel = () => { if (!dedo) return; est === 2 ? suelta() : dedo = false; }; Z.onpointermove = null; $('#pk').onclick = baja;
  };
  // Los que ya se tenían: caen de corrido en la hoja de enfrente y luego se hojea rápido lo demás. Un toque lo adelanta
  const lluvia = async (L) => {
    let corre = !calm(); Z.onpointerdown = () => { corre = false; }; quitaT(); modo = null; apunta(); anda(); const ms = (n) => corre ? new Promise(r => setTimeout(r, n)) : 0, ks = [...new Set(L.map(x => pliegoDe(x.u.id)))]; pon(L.map(x => x.u.id)); // se guardan de una vez, por si se cierra a la mitad
    botones(); tapaBotones(); ocultos = new Set(L.map(x => x.u.id)); olvida(); for (const k of ks.slice(0, 3)) { if (!corre || !C.isConnected) break; if (k !== i) await pasa(k, { rapida: true }); for (const s of sellosDe(k).filter(s => ocultos.has(s.u.id))) { if (!corre || !C.isConnected) break; ocultos.delete(s.u.id); olvida(k, s.top ? 0 : 1); golpe({ ...s, corto: 1 }, SELLO[s.u.id][1]); anda(); await ms(k === ks[0] ? 110 : 70); } await ms(k === ks[0] ? 200 : 140); }
    ocultos.clear();
    olvida(); if (!C.isConnected) return; const u = ks.at(-1); if (i !== u && calm()) i = u; pintaYa();
  };
  const acaba = (L, luego) => {
    if (!C.isConnected) return; gestos(); const uno = L.length === 1 && sellosDe(i).find(s => s.u.id === L[0].u.id); modo = { x: uno || null }; libre = true; tapaBotones(); marca();
    tarjeta(uno ? `${textoSello(uno)}${botonesFin(luego)}` : `<h2 tabindex="-1">Listo, ${sellosT(L.length)} en su lugar</h2><p>Hojea tu pasaporte y toca un sello para leer su dato.</p>${botonesFin(luego)}`); $('#pk').onclick = luego ? () => luego() : cierraF; if ($('#pz')) $('#pz').onclick = () => cierraF(); $('.pas-c h2').focus({ preventScroll: true }); apunta(); anda();
  };
  const botonesFin = (luego) => luego ? '<div class="two"><button class="btn sec" id="pz">Hojear</button><button class="btn" id="pk">Seguir</button></div>' : '<button class="btn" id="pk">Ver mi pasaporte</button>';

  /* ---------- el dedo ---------- */
  const gestos = () => {
    let p = null; const mide2 = () => G.H * 1.25;
    Z.onpointerdown = (e) => { if (!libre || modo || e.button) return; p = { x: e.clientX, y: e.clientY, u: e.clientY, t: e.timeStamp, v: 0, dir: 0, id: e.pointerId }; };
    Z.onpointermove = (e) => { if (!p || e.pointerId !== p.id) return; const dx = e.clientX - p.x, dy = e.clientY - p.y;
      if (!p.dir) { if (Math.hypot(dx, dy) < 9) return; p.eje = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; const d = p.eje === 'x' ? dx : dy; p.dir = d < 0 ? 1 : -1; try { Z.setPointerCapture(p.id); } catch {} toquen = Date.now(); if (hoja) { fija().ok?.(); botones(); } const k = i + p.dir; if (k < 0 || k >= PL.length) { X.A.go(C, [{ transform: 'none' }, { transform: `translateY(${-p.dir * 12}px)` }, { transform: 'none' }], { duration: 260 }); p = null; return; } if (calm()) { p = null; return void pasa(k); } tapaBotones(); const v = p.dir > 0; hoja = { a0: i, a1: k, a: v ? 0 : PI, b: v ? .03 : PI - .03, va: 0, vb: 0, m: v ? 0 : PI, dedo: 1, T: v ? PI : 0 }; pag(Math.min(i, k), 1); pag(Math.max(i, k), 0); ruido('hoja'); apunta(); }
      toquen = Date.now(); const d = -(p.eje === 'x' ? dx : dy) * p.dir, q = lim((d - 9) / mide2(), 0, 1), f = Math.acos(1 - 2 * q), u = p.eje === 'x' ? e.clientX : e.clientY; hoja.m = p.dir > 0 ? f : PI - f; const s = Math.max(.008, (e.timeStamp - p.t) / 1000); p.v = p.v * .5 - (u - (p.w ?? u)) / s * p.dir * .5; p.w = u; p.t = e.timeStamp; p.q = q; anda(); };
    Z.onpointerup = Z.onpointercancel = (e) => { if (!p || e.pointerId !== p.id) return; if (p.dir && hoja) { const va = e.type === 'pointerup' && (p.v > 260 || (p.q > .36 && p.v > -260)), h = hoja; h.dedo = 0; h.T = (p.dir > 0) === va ? PI : 0; h.vb += lim(p.v / G.H * 2, -7, 7) * p.dir; anda(); } p = null; };
    Z.onclick = (e) => { if (Date.now() - toquen < 320) { e.stopPropagation(); e.preventDefault(); return; } if (libre && !modo && !hoja && !i) pasa(1); };
  };

  /* ---------- entrada ---------- */
  const sale = () => { cancelAnimationFrame(raf); raf = 0; ro?.disconnect(); olvida(); hoja = sella = modo = null; const f = alSalir; alSalir = null; if (f) return f(); X.quit(); window.scrollTo(0, y0); };
  // uid: abre en esa ciudad. sellar: empieza con lo que falta por poner. fin: qué sigue al terminar (viene del examen)
  const abre = async ({ uid = '', sellar = false, fin = null } = {}) => {
    if (!fin) { y0 = scrollY; X.tapa(); } alSalir = fin; armaPL(); caches = new Map(); i = 0; hoja = sella = modo = null; cam = null; px = 0; libre = false;
    X.stage.innerHTML = `<div class="bar"><button id="px" aria-label="Cerrar">${X.ic.x}</button><div class="pas-cu" role="group" aria-label="Ir a las hojas de un curso">${CLV.map(c => `<button data-pc="${c}" aria-pressed="false">${NOM[c]}</button>`).join('')}</div></div><div class="pas-z"><canvas aria-hidden="true"></canvas><div class="pas-o"></div><p class="oculta" role="status" id="pv"></p></div><div class="foot pas-f"><div><button class="redondo" id="pa" aria-label="Hoja anterior">${AB}</button><button class="btn sec" id="pm">Abrir</button><button class="redondo" id="pb" aria-label="Hoja siguiente">${AR}</button></div></div>`;
    Z = $('.pas-z'); C = $('.pas-z canvas'); O = $('.pas-o'); c2 = C.getContext('2d'); $('#px').onclick = sale; $('#pa').onclick = () => libre && pasa(i - 1); $('#pb').onclick = () => libre && pasa(i + 1);
    document.querySelectorAll('#stage [data-pc]').forEach(b => b.onclick = () => { if (!libre) return; if (modo) cierraF(); const c = b.dataset.pc; pasa(PL.findIndex(p => p[0]?.c === c)); });
    $('#pm').onclick = () => { if (!libre) return; const q = $('#pm').dataset.que; q === 'abre' ? pasa(1) : q === 'sella' ? inicia(pend()) : COMPARTIR.abre({ tipo: 'pasaporte', tit: 'Comparte tu pasaporte', k: i, n: cuantos() }); };
    if (!abre.oye) abre.oye = document.addEventListener('keydown', (e) => { if (!Z?.isConnected || !libre || modo || !document.querySelector('#sheet').hidden) return; const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); pasa(i + d); } }) || 1;
    const yo = C; await Promise.all([nico(), ...[700, 800, 900].map(w => document.fonts.load(`${w} 40px Urbanist`, 'Añ9').catch(() => {}))]); if (!yo.isConnected) return; mide(); ro = new ResizeObserver(() => { if (Z.clientWidth !== G?.w || Z.clientHeight !== G?.h) mide(), botones(); }); ro.observe(Z); gestos(); botones(); X.A.go(C, [{ transform: 'translateY(70px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: X.A.REBOTE });
    const P2 = pend(), a = sellar && P2.length, meta = a ? pliegoDe(P2[0].u.id) : uid ? pliegoDe(uid) : 0; if (!meta) { libre = true; return $('#pm').focus({ preventScroll: true }); }
    if (!calm()) await new Promise(r => setTimeout(r, 420)); if (!yo.isConnected) return; if (!calm()) { await pasa(1, { rapida: true }); if (!yo.isConnected) return; } await pasa(meta); if (!yo.isConnected) return; if (a) return inicia(P2, fin ? sale : null); libre = true; const x = sellosDe(i).find(s => s.u.id === uid); x ? ficha(x) : 0;
  };

  /* ---------- cuándo aparece ---------- */
  // Al aprobar: contenedor, resultado y, al tocar Continuar, el sello; luego arranca el viaje. Si además hay carga del álbum, constancia o recorrido, el sello espera con una marca
  const alFin = (sigue) => { const hay = pend(); if (!hay.length || !X.lee('nico:tour')) return false; ALBUM.revisa(); const q = X.lee(X.KEY + ':caja'); if ((q && q !== '[]') || (CONSTANCIA.lista() && S().cons?.f?.[S().curso] && !S().cons?.v?.[S().curso])) return false; abre({ sellar: true, fin: sigue }); return true; };
  const marca = () => { const n = pend().length; document.querySelector('#tabs [data-t=yo]')?.classList.toggle('pas-p', !!n); };
  let avisado = '';
  // En Ruta, el letrero del planeta lo ofrece una vez por sello, cuando el camión ya llegó
  const avisa = () => { const L = pend(), k = L.map(x => x.u.id).join(); if (!L.length || k === avisado || X.R || !X.stage.hidden || !document.querySelector('#sheet').hidden || document.querySelector('#tour') || !document.querySelector('.hero .mq-g')) return; avisado = k; PLANETA.letrero(`<b>${L.length === 1 ? `Tu sello de ${esc(L[0].u.place)}` : `Tienes ${L.length} sellos por poner`}</b><small>Toca para ponerlo en tu pasaporte</small>`.replace('ponerlo', L.length === 1 ? 'ponerlo' : 'ponerlos'), () => abre({ sellar: true })); };
  const MINI = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M13 9h34q6 0 6 6v38q0 5-5 5H13z" fill="#B86F08"/><path d="M13 7h33q5 0 5 5v40q0 4-4 4H13z" fill="#F3EAD3"/><path d="M13 53h36M13 50h37" stroke="#CDBE9B" stroke-width="1.200"/><path d="M11 5h32q5 0 5 5v36q0 4-4 4H11q-3 0-3-3V8q0-3 3-3z" fill="#F2A51E"/><path d="M11 5h32q5 0 5 5v1q0-3-4-3H12q-3 0-4 2V8q0-3 3-3z" fill="#FFD774"/><path d="M28 13l10.400 6v12L28 37l-10.400-6V19z" fill="none" stroke="#3A2306" stroke-width="2.200" stroke-linejoin="round"/><path d="M20 27q1-2 4-2h3l-3-5h3l5 5h4q2 0 2 2t-2 2h-4l-5 5h-3l3-5h-4l-2 2h-2z" fill="#3A2306"/><path d="M17 43h22" stroke="#3A2306" stroke-width="2.600" stroke-linecap="round"/></svg>`;
  const fila = (b, s, extra) => `<button class="caso pas-pe" data-pas="${extra}"><span class="ic">${MINI}</span><span><b>${b}</b><small>${s}</small></span>${X.ic.ir}</button>`;
  const perfil = () => { const n = pend().length, k = cuantos(); return fila('Tu pasaporte', n ? `${n === 1 ? '1 sello espera' : `${n} sellos esperan`} que lo${n === 1 ? '' : 's'} pongas` : k ? `Llevas ${sellosT(k)} de ${todas().length}` : 'Pasa un examen y pones tu primer sello', n ? 'sella' : ''); };
  const carta = () => { const n = pend().length; return n ? fila(n === 1 ? 'Pon tu sello' : `Pon tus ${n} sellos`, n === 1 ? `Ya pasaste por ${esc(pend()[0].u.place)}` : 'Son de las ciudades que ya terminaste', 'sella') : ''; };
  const teja = () => { const n = pend().length; return `<button class="teja" data-pas="${n ? 'sella' : ''}"><span class="tj">${MINI}${n ? '<i></i>' : ''}</span><b>Pasaporte</b><small>${n ? `${n} por poner` : `${cuantos()} de ${sellosT(todas().length)}`}</small></button>`; };
  const boton = (id) => { const u = todas().find(x => x.u.id === id)?.u; return u && hecha(u) ? `<button class="btn sec" data-pas="${puesto(u) ? id : 'sella'}">${puesto(u) ? 'Ver su sello en mi pasaporte' : 'Poner su sello en mi pasaporte'}</button>` : ''; };
  document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-pas]'); if (!b || !X) return; const q = b.dataset.pas, s = document.querySelector('#sheet'); if (!s.hidden) X.closeSheet(); abre(q === 'sella' ? { sellar: true } : { uid: q }); });
  // Modo de prueba: deja por poner el último sello ganado, o gana el primero si no hay
  const prueba = () => { const L = X.CURSOS[S().curso].units, u = [...L].reverse().find(hecha) || L[0]; if (!hecha(u)) { anota(u.id); for (let n = 0; n < 7; n++) S().done[u.id + '-' + n] ||= 100; } if (!pend().length) { const p = { ...pas().p }; delete p[u.id]; S().pas = { ...pas(), p }; } X.save(); abre({ sellar: true }); };
  const usa = (x) => { X = x; X.A = A; X.oscuro = () => document.documentElement.dataset.theme === 'oscuro'; PLANETA.al('llega', () => setTimeout(avisa, 350)); PLANETA.al('arma', () => setTimeout(avisa, 2200)); marca(); };

  /* ---------- imagen para compartir: el pasaporte abierto en esa hoja ---------- */
  COMPARTIR.CARTEL.pasaporte = async (c, d, t, F, id, cj) => {
    const h = F.H > 1080, W = h ? 760 : 560, H = W * AH / AW, e = W / AW, cx = h ? 540 : 748, cy = h ? 960 : 462, B = COMPARTIR.fondo; armaPL(); await nico(); await P.pon(c, B.cielo(t, F, id) + B.ola(F.mar - 22, 18, 150, t.mar[0], 20, F.H) + B.frente(t, F) + B.reflejo(F), F.H);
    c.save(); c.translate(cx, cy); c.rotate(-.035); c.shadowColor = 'rgba(8,12,40,.5)'; c.shadowBlur = 50; c.shadowOffsetY = 26; c.fillStyle = '#E9A021'; c.beginPath(); c.roundRect(-W / 2 - 10, -H - 10, W + 20, 2 * H + 20, 26); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = '#DCCFB0'; c.beginPath(); c.roundRect(-W / 2, -H - 4, W, 2 * H + 8, 22); c.fill();
    for (const j of [0, 1]) { const z = pagina(PL[d.k][j], !j, W); grande(PL[d.k][j]) ? c.drawImage(z, -W / 2 - 5 * e, j ? 0 : -H - 5 * e, W + 10 * e, H + 5 * e) : c.drawImage(z, -W / 2, j ? 0 : -H, W, H); z.width = 0; }
    const g = c.createLinearGradient(0, -36, 0, 36); g.addColorStop(0, 'rgba(58,34,6,0)'); g.addColorStop(.5, 'rgba(58,34,6,.42)'); g.addColorStop(1, 'rgba(58,34,6,0)'); c.fillStyle = g; c.fillRect(-W / 2, -36, W, 72); c.restore();
    const y = P.escribe(c, d.nom ? `El pasaporte de ${d.nom} ya lleva` : 'Mi pasaporte ya lleva', { y: h ? 176 : F.y, w: h ? 900 : 340, max: h ? 50 : 42, peso: 700, alto: 1.1, filas: h ? 1 : 4, color: t.letra, cajas: cj }); P.escribe(c, sellosT(d.n), { y: y + 6, w: h ? 900 : 340, max: h ? 140 : 110, peso: 900, filas: h ? 1 : 2, alto: .92, color: t.letra, cajas: cj });
  };
  return { llevas: () => cuantos(), usa, anota, une, abre, alFin, marca, perfil, carta, teja, boton, prueba, pend, estampa, pagina, SELLO, FORMA, DATO, get estado() { return { i, n: PL.length, libre, sella: !!sella, modo: !!modo, hoja: !!hoja, raf: !!raf, G, pend: X ? pend().length : 0 }; } };
})();
