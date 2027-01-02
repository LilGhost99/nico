/* Los sonidos de Nico. Todo se hace en el momento con Web Audio: no hay archivos ni grabaciones.
   Una sola familia: notas de fa pentatónica con timbre de lengüeta de juguete (nota), madera (golpe), lámina (metal) y aire (soplo).
   Para agregar uno: escribe su función en SON y su volumen en NIVEL (se mide con t/sonido.py); luego llama SONIDO.toca('nombre').
   Reglas: lo que se repite mucho casi no se oye, nada suena encima de la voz ni con la app escondida, y todo empieza y termina en cero.
   Se guarda por teléfono en 'nico:sonido': todo | efectos | nada. */
window.SONIDO = (() => {
  const CLAVE = 'nico:sonido', P = [262, 294, 349, 392, 440, 523, 587, 698, 784, 880, 1047, 1175, 1397], lim = (n, a, b) => Math.max(a, Math.min(b, n)), uno = (L) => L[Math.random() * L.length | 0], entre = (a, b) => a + Math.random() * (b - a);
  let X = null, c = null, bus = null, filtro = null, ruido = null, abierto = false, trabada = 0, duerme = 0, voz = false, mic = false, forzado = 0;
  const vivos = new Set(), ultimo = {};

  /* ---------- lo que elige la persona ---------- */
  const modo = () => { let m = null; try { m = localStorage.getItem(CLAVE); } catch { /* sin guardado, lo de siempre */ } return m === 'todo' || m === 'efectos' || m === 'nada' ? m : X?.S?.sfx === false ? 'nada' : 'efectos'; }; // quien ya los había apagado los sigue teniendo apagados
  const elige = (m) => { try { localStorage.setItem(CLAVE, m); } catch { /* vale por esta vez */ } if (m === 'nada') { corta(40); duermete(200); } else { despierta(); toca('acierto'); } vigila(); };

  /* ---------- piezas: k es el taller de un sonido, t cuándo empieza, v volumen, d duración ---------- */
  const taller = (ctx, sale, onda) => {
    const F = []; let fin = 0;
    const gana = (a = 0, b = sale) => { const g = ctx.createGain(); g.gain.value = a; g.connect(b); return g; };
    // sube en a segundos y se apaga solo; siempre llega a cero antes de detenerse
    const cae = (p, t, v, d, a = .005) => { p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + a); p.exponentialRampToValueAtTime(v * .002, t + d - .012); p.linearRampToValueAtTime(0, t + d); };
    const linea = (p, t, L) => { p.setValueAtTime(L[0][1], t + L[0][0]); L.slice(1).forEach(([x, v]) => p.linearRampToValueAtTime(v, t + x)); };
    const pon = (s, t, d, b) => { s.connect(b); F.push([s, b]); s.start(t); if (d) { s.stop(t + d + .02); fin = Math.max(fin, t + d + .02); } return s; };
    const osc = (tipo, f, t, d, b) => { const o = ctx.createOscillator(); o.type = tipo; o.frequency.value = f; return pon(o, t, d, b); };
    const aire = (t, d, b) => { const s = ctx.createBufferSource(); s.buffer = onda(); s.loop = true; s.connect(b); F.push([s, b]); s.start(t, Math.random() * 3); if (d) { s.stop(t + d + .02); fin = Math.max(fin, t + d + .02); } return s; };
    const pasa = (tipo, f, q, b) => { const x = ctx.createBiquadFilter(); x.type = tipo; x.frequency.value = f; x.Q.value = q; x.connect(b); return x; };
    const k = {
      F, gana, cae, linea, osc, aire, pasa, get fin() { return fin; },
      nota: (t, f, v, d = .5) => { f *= entre(.997, 1.003); let g = gana(); cae(g.gain, t, v, d); osc('sine', f, t, d, g); g = gana(); cae(g.gain, t, v * .2, d * .55); osc('sine', f * 2, t, d * .55, g); if (f * 3.93 < 4800) { g = gana(); cae(g.gain, t, v * .16, .09, .003); osc('sine', f * 3.93, t, .09, g); } },
      golpe: (t, f, v, d = .14) => { const g = gana(), o = osc('sine', f * 1.7, t, d, g); cae(g.gain, t, v, d, .004); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + .03); },
      metal: (t, f, v, d = .5) => [1, 2.76, 5.4].forEach((m, i) => { if (f * m > 5600) return; const g = gana(), e = d / (1 + i * 1.3); cae(g.gain, t, v * [1, .38, .14][i], e, .004); osc('sine', f * m * entre(.996, 1.004), t, e, g); }),
      soplo: (t, d, v, { tipo = 'bandpass', f = 900, a = f, q = .8, sube = .35 } = {}) => { const g = gana(), x = pasa(tipo, f, q, g); linea(g.gain, t, [[0, 0], [d * sube, v], [d, 0]]); x.frequency.setValueAtTime(f, t); x.frequency.exponentialRampToValueAtTime(a, t + d); aire(t, d, x); },
      tic: (t, f, v, d = .03) => { const g = gana(), x = pasa('bandpass', f, 1.6, g); cae(g.gain, t, v, d, .002); aire(t, d, x); }
    };
    return k;
  };
  // un motor de juguete: dos triángulos con el volumen que late; la frecuencia y el latido siguen la misma curva
  const motor = (k, t, L, late, v, hondo = .7, tono = 900) => {
    const x = k.pasa('lowpass', tono, .5, k.gana(1)), g = k.gana(1 - hondo / 2, x), m = k.osc('sine', late, t, 0, k.gana(hondo / 2, g.gain)); k.linea(m.frequency, t, L.map(([a, q]) => [a, late * q / L[0][1]]));
    [[1, v], [2.01, v * .45]].forEach(([n, w]) => { const o = k.osc('triangle', L[0][1] * n, t, 0, k.gana(w, g)); k.linea(o.frequency, t, L.map(([a, q]) => [a, q * n])); });
  };

  /* ---------- los sonidos ---------- */
  const SON = {
    // cosas de todo el tiempo: apenas
    giro: (k, t) => k.tic(t, entre(1500, 2100), .5, .022),
    toque: (k, t) => { k.nota(t, uno([P[5], P[6], P[7]]), .3, .22); k.tic(t, 1700, .2); },
    lejos: (k, t, { si = true }) => k.soplo(t, .5, .5, si ? { f: 420, a: 1300 } : { f: 1300, a: 420 }),
    lupa: (k, t) => k.metal(t, uno([P[10], P[11]]), .3, .12),
    // ejercicios: cada acierto seguido sube un escalón
    acierto: (k, t, { n = 1 }) => { const i = lim(n - 1, 0, 5) + 2, b = i + uno([2, 2, 3]); k.nota(t, P[i], .3, .3); k.nota(t + .085, P[b], .34, .46); },
    fallo: (k, t) => { const b = uno([1, 2]); k.nota(t, P[b + 1], .32, .22); k.nota(t + .12, P[b], .34, .34); k.golpe(t, 170, .16, .1); },
    racha: (k, t, { n = 3 }) => { const i = n >= 10 ? 5 : 4; [0, 1, 2, 4].forEach((s, j) => k.nota(t + j * .07, P[i + s], .28, .32)); k.nota(t + .3, P[i + 6] || P[12], .3, .7); k.metal(t + .3, P[i + 4], .08, .6); },
    // la tonada de Nico: fa, la, do, re, do. Corta al acabar una lección y completa en el examen
    leccion: (k, t, { pct = 90 }) => { [[0, 2], [.12, 4], [.24, 5], [.4, 6], [.56, 5]].forEach(([s, i], j) => k.nota(t + s, P[i] * 2, .26, j === 4 ? .9 : .35)); k.nota(t + .56, P[2], .2, .9); k.nota(t + .56, P[4], .16, .9); if (pct === 100) [10, 11, 12].forEach((i, j) => k.metal(t + .78 + j * .08, P[i], .07, .5)); },
    examen: (k, t) => { [[0, 2], [.13, 4], [.26, 5], [.42, 6], [.58, 5], [.84, 4], [.97, 5], [1.1, 7]].forEach(([s, i], j) => k.nota(t + s, P[i] * 2, .26, j === 7 ? 1.4 : .38)); [[.0, [2, 4]], [.58, [1, 4]], [1.1, [2, 4, 5]]].forEach(([s, L]) => L.forEach(i => k.nota(t + s, P[i], .15, s > 1 ? 1.4 : .6))); [5, 7, 9, 10].forEach((i, j) => k.metal(t + 1.2 + j * .09, P[i], .06, .9)); k.golpe(t, 130, .25, .2); k.golpe(t + 1.1, 130, .3, .25); },
    casi: (k, t) => { k.nota(t, P[4], .26, .4); k.nota(t + .16, P[3], .26, .4); k.nota(t + .34, P[2], .28, .8); k.nota(t + .34, P[0], .14, .8); },
    // el contenedor
    puerta: (k, t, { f = 2 }) => { const v = lim(f / 4, .45, 1); k.golpe(t, 140, .4 * v, .22); k.metal(t, entre(300, 330), .34 * v, .42); k.tic(t, 900, .5 * v, .05); k.soplo(t + .03, .2, .16 * v, { f: 500, a: 260, sube: .1 }); },
    sello: (k, t) => { k.tic(t, 2000, .7, .03); k.metal(t, 880, .14, .1); k.golpe(t + .07, 210, .5, .12); k.metal(t + .07, 1047, .22, .5); k.nota(t + .16, P[7], .2, .5); },
    gancho: (k, t) => { [0, .06, .13].forEach((s, i) => k.metal(t + s, [660, 740, 587][i] * entre(.98, 1.02), .2, .22)); k.golpe(t + .13, 190, .3, .14); },
    caida: (k, t) => { k.golpe(t, 95, .7, .4); k.golpe(t, 190, .35, .2); k.metal(t, 262, .22, .7); k.metal(t + .012, 349, .12, .5); k.tic(t, 800, .5, .06); k.soplo(t + .08, .9, .34, { f: 1500, a: 420, sube: .2 }); [5, 7, 9].forEach((i, j) => k.nota(t + .32 + j * .09, P[i], .13, .5)); },
    // el inspector: la cinta hace grumos mientras se jala y luego se abren las dos hojas de cartón
    jala: (k, t) => { k.soplo(t, .05, .5, { f: entre(1300, 1900), q: 1.2, sube: .2 }); },
    cinta: (k, t) => { k.soplo(t, .24, .26, { f: 1100, a: 2300, q: 1, sube: .7 }); for (let i = 0; i < 9; i++) k.tic(t + i * .024 + entre(0, .008), entre(1300, 2400), .4, .022); [.3, .37].forEach((s, i) => { k.golpe(t + s, 170 - i * 20, .3, .13); k.soplo(t + s, .16, .2, { f: 700, a: 380, sube: .15 }); }); },
    romper: (k, t) => { k.tic(t, 1900, .9, .04); k.golpe(t, 240, .5, .12); k.metal(t, 784, .2, .3); [.07, .13, .22].forEach((s, i) => k.metal(t + s, [1047, 880, 698][i], .1, .2)); [2, 4, 5, 7, 9].forEach((i, j) => k.nota(t + .34 + j * .09, P[i], .22, j === 4 ? 1.2 : .6)); },
    // viajes: d es lo que dura; si el viaje se alarga, se quedan en lo último hasta que llega
    avanza: (k, t, { d = 1.5 }) => { const g = k.gana(0), s = { ...k, gana: (a, b = g) => k.gana(a, b) }; k.linea(g.gain, t, [[0, 0], [.14, 1], [d * .7, .8], [d, .12]]); motor(s, t, [[0, 147], [d * .25, 225], [d * .3, 192], [d * .6, 247], [d, 138]], 15, .5, .7, 1200); },
    camion: (k, t, { d = 3 }) => { const g = k.gana(0), s = { ...k, gana: (a, b = g) => k.gana(a, b) }; k.linea(g.gain, t, [[0, 0], [.3, 1], [d * .8, .85], [d, .2]]); motor(s, t, [[0, 138], [d * .16, 225], [d * .2, 186], [d * .38, 258], [d * .42, 210], [d * .7, 270], [d, 135]], 14, .5, .7, 1200); k.aire(t, 0, k.pasa('bandpass', 700, .6, k.gana(.14, g))); [0, .17].forEach(x => { k.nota(t + .12 + x, P[2], .16, .16); k.nota(t + .12 + x, P[4], .16, .16); }); },
    avion: (k, t, { d = 4 }) => { const g = k.gana(0), s = { ...k, gana: (a, b = g) => k.gana(a, b) }; k.linea(g.gain, t, [[0, 0], [d * .16, 1], [d * .5, .62], [d * .82, .7], [d, .15]]); motor(s, t, [[0, 110], [d * .22, 196], [d * .5, 220], [d * .8, 165], [d, 105]], 24, .34, .5, 1000); const x = k.pasa('bandpass', 420, .7, k.gana(.5, g)); k.linea(x.frequency, t, [[0, 420], [d * .3, 1500], [d * .6, 1000], [d, 380]]); k.aire(t, 0, x); },
    barco: (k, t, { d = 4 }) => { const g = k.gana(0); k.linea(g.gain, t, [[0, 0], [.5, 1], [d * .85, .9], [d, .2]]); const o = k.gana(.55, g); k.osc('sine', .55, t, 0, k.gana(.3, o.gain)); k.aire(t, 0, k.pasa('lowpass', 750, .4, o)); motor({ ...k, gana: (a, b = g) => k.gana(a, b) }, t, [[0, 78], [d * .3, 98], [d, 74]], 7, .2, .8, 600); bocina(k, t + .1, .3, Math.min(1, d * .3)); },
    llega: (k, t) => { k.nota(t, P[5], .28, .4); k.nota(t + .13, P[7], .3, .8); k.golpe(t, 160, .16, .12); },
    // de fondo, sueltos
    gaviota: (k, t) => { for (let i = 0, n = uno([2, 3]); i < n; i++) { const a = t + i * .26, g = k.gana(), o = k.osc('triangle', 900, a, .2, g); k.linea(g.gain, a, [[0, 0], [.04, .3], [.12, .2], [.2, 0]]); k.linea(o.frequency, a, [[0, 860], [.06, 1240 - i * 60], [.2, 820]]); } },
    metalLejos: (k, t) => { k.metal(t, uno([330, 392, 440]), .2, .9); if (Math.random() < .5) k.metal(t + .22, 294, .14, .8); },
    bocinaLejos: (k, t) => bocina(k, t, .3, 1),
    campana: (k, t) => { const f = uno([P[7], P[8]]); k.metal(t, f, .2, .8); k.metal(t + .3, f, .15, .8); },
    platos: (k, t) => { for (let i = 0, n = uno([2, 3, 4]); i < n; i++) k.metal(t + i * entre(.09, .16), uno([880, 1047, 1175]), .14, .16); },
    voces: (k, t) => { for (let i = 0, n = uno([2, 3, 4]); i < n; i++) { const a = t + i * .17, g = k.gana(), f = entre(190, 250), o = k.osc('triangle', f, a, .15, k.pasa('bandpass', entre(500, 900), 1.5, g)); k.linea(g.gain, a, [[0, 0], [.03, .6], [.15, 0]]); k.linea(o.frequency, a, [[0, f], [.08, f * 1.15], [.15, f * .95]]); } },
    prensa: (k, t) => { k.golpe(t, 110, .4, .2); k.metal(t + .02, 440, .1, .25); k.soplo(t + .32, .4, .18, { f: 1900, a: 1100, sube: .15 }); },
    claxon: (k, t) => [0, .16].forEach(x => [P[2], P[4]].forEach(f => k.nota(t + x, f, .16, .14))),
    gota: (k, t) => { k.golpe(t, entre(420, 620), .3, .12); k.golpe(t + .12, entre(600, 760), .16, .09); },
    ballena: (k, t) => { const g = k.gana(), o = k.osc('sine', 200, t, 2, g); k.linea(g.gain, t, [[0, 0], [.5, .4], [1.3, .3], [2, 0]]); k.linea(o.frequency, t, [[0, 196], [.7, 330], [1.3, 262], [2, 392]]); },
    rafaga: (k, t) => k.soplo(t, 2.6, .5, { f: 380, a: 620, q: 3, sube: .5 }),
    // tu camión y el pasaporte
    corneta: (k, t, { cual = 'una' }) => ({ una: [[[P[2]], 0, .34]], dos: [[[P[0], P[2]], 0, .2], [[P[0], P[2]], .27, .42]], tren: [[[P[1], P[2], P[4]], 0, .85]] }[cual] || []).forEach(([L, e, d]) => L.forEach(f => { const g = k.gana(0, k.pasa('lowpass', 1500, .5, k.gana(1))); k.linea(g.gain, t + e, [[0, 0], [.03, .3], [d - .07, .27], [d, 0]]); const o = k.osc('sawtooth', f, t + e, d, g); k.linea(o.frequency, t + e, [[0, f * .97], [.05, f]]); })),
    estampa: (k, t) => { k.golpe(t, 120, .6, .2); k.golpe(t + .012, 240, .25, .1); k.soplo(t + .03, .1, .2, { f: 800, a: 400, sube: .1 }); },
    hoja: (k, t) => k.soplo(t, .2, .5, { f: 1500, a: 2200, q: .9, sube: .5 }),
    cencerro: (k, t) => [0, .21].forEach(x => k.metal(t + x, 523 * entre(.98, 1.02), .16, .3))
  };
  const bocina = (k, t, v, d) => [P[2] / 2, P[5] / 2].forEach((f, i) => { const g = k.gana(0, k.pasa('lowpass', 1100, .5, k.gana(1))); k.linea(g.gain, t, [[0, 0], [.09, v], [d * .75, v * .9], [d, 0]]); k.osc('triangle', f, t, d, g); const h = k.osc('triangle', f * 2, t, d, k.gana(.35, g)); h.detune.value = i * 5; });
  const LARGOS = { avanza: 1, camion: 1, avion: 1, barco: 1 };
  // volumen de cada uno, ya medido para que los de la misma clase suenen parejos
  const NIVEL = { corneta: 0.3, estampa: 0.5, hoja: 0.15, giro: 0.51, toque: 0.294, lejos: 0.149, lupa: 0.167, acierto: 0.379, fallo: 0.428, racha: 0.377, leccion: 0.401, examen: 0.343, casi: 0.504, puerta: 0.926, sello: 0.367, gancho: 0.409, caida: 0.514, jala: 0.21, cinta: 0.501, romper: 0.422, avanza: 0.138, camion: 0.163, avion: 0.128, barco: 0.115, llega: 0.297, gaviota: 0.0678, metalLejos: 0.115, bocinaLejos: 0.0577, campana: 0.0995, platos: 0.199, voces: 0.235, prensa: 0.157, claxon: 0.192, gota: 0.163, ballena: 0.0429, rafaga: 0.195, cencerro: 0.214, f_puerto: 0.0802, f_mercado: 0.122, f_fabrica: 0.129, f_ciudad: 0.108, f_mar: 0.0664, f_montana: 0.0513 };
  const PAUSA = { giro: 75, toque: 70, lupa: 110, jala: 45, puerta: 140, acierto: 60, fallo: 90, lejos: 250 };

  /* ---------- fondo de cada ciudad: una cama de aire y cositas de vez en cuando ---------- */
  const CAMA = { // f: qué tan brillante, q, v: volumen, ola: cada cuánto sube y baja (Hz) y cuánto, cosas, cada: segundos entre una y otra
    puerto: { f: 520, v: .5, ola: [.16, .5], cosas: ['gaviota', 'metalLejos', 'gaviota', 'bocinaLejos'], cada: [5, 11] },
    mercado: { f: 620, v: .3, ola: [.23, .25], cosas: ['voces', 'voces', 'platos', 'campana'], cada: [2.5, 6] },
    fabrica: { f: 260, v: .7, ola: [.5, .2], cosas: ['prensa', 'prensa', 'metalLejos'], cada: [2.2, 4.5] },
    ciudad: { f: 320, v: .6, ola: [.07, .35], cosas: ['claxon', 'campana', 'voces'], cada: [6, 13] },
    mar: { f: 430, v: .7, ola: [.11, .7], cosas: ['gota', 'gota', 'ballena'], cada: [5, 12] },
    montana: { f: 380, q: 1.4, tipo: 'bandpass', v: .9, ola: [.08, .6], cosas: ['rafaga', 'cencerro', 'rafaga'], cada: [6, 12] }
  };
  const DONDE = { 'Pachuca': 'montana', 'Ciudad de México': 'ciudad', 'Bruselas, Bélgica': 'ciudad', 'Yiwu, China': 'mercado', 'Busan, Corea': 'puerto', 'Océano Pacífico': 'mar', 'Los Ángeles': 'puerto', 'Ginebra, Suiza': 'montana', 'Puerto de Manzanillo': 'puerto', 'Aduana de Manzanillo': 'puerto', 'Canal de Suez': 'mar', 'Nuevo Laredo': 'ciudad', 'Ciudad Juárez': 'fabrica', 'Monterrey': 'ciudad', 'Querétaro': 'mercado', 'Progreso': 'puerto', 'Veracruz': 'puerto', 'Guadalajara': 'mercado', 'Tijuana': 'fabrica', 'Istmo de Tehuantepec': 'montana', 'Houston': 'fabrica', 'Canal de Panamá': 'mar', 'Washington, D. C.': 'ciudad', 'Miami': 'mar', 'Nueva York': 'ciudad', 'Detroit': 'fabrica', 'Chicago': 'ciudad', 'Nueva Orleans': 'mercado', 'Anchorage, Alaska': 'montana' };
  const cama = (k, t, n) => { const A = CAMA[n], g = k.gana(A.v * (1 - A.ola[1] / 2)); k.osc('sine', A.ola[0], t, 0, k.gana(A.v * A.ola[1] / 2, g.gain)); k.aire(t, 0, k.pasa(A.tipo || 'lowpass', A.f, A.q || .4, g)); };

  /* ---------- el motor: un solo contexto, que se duerme cuando no hace falta ---------- */
  const haceRuido = (ctx) => { const b = ctx.createBuffer(1, 22050 * 4, 22050), d = b.getChannelData(0); let s = 7321; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } return b; };
  const sesion = (tipo) => { try { if (navigator.audioSession && navigator.audioSession.type !== tipo) navigator.audioSession.type = tipo; } catch { /* no todos lo traen */ } }; // ambient: se mezcla con la música de la persona y respeta el interruptor de silencio
  const crea = () => {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; sesion('ambient'); c = new C({ latencyHint: 'interactive' }); ruido = null; filtro = c.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 6500; filtro.Q.value = .3; bus = c.createGain(); bus.connect(filtro).connect(c.destination);
    const mio = c; c.onstatechange = () => { if (c !== mio) return; if (c.state === 'running') { abierto = true; trabada = 0; } else if (c.state === 'interrupted') limpia(); };
  };
  const despierta = () => { // se llama dentro de un toque: es lo que pide iPhone para dejar sonar
    if (modo() === 'nada' && !forzado) return; if (document.hidden) return; try {
      if (c && (c.state === 'closed' || trabada && performance.now() - trabada > 1500)) { limpia(); const v = c; c = null; abierto = false; trabada = 0; if (v.state !== 'closed') v.close().catch(() => {}); } // después de una llamada, a veces ya no revive
      if (!c) crea(); if (!c || c.state === 'running') return; trabada ||= performance.now(); c.resume().then(() => { abierto = true; trabada = 0; reposa(); vigila(); }, () => {});
    } catch { /* sin sonido todo se entiende igual */ }
  };
  const duermete = (ms) => { clearTimeout(duerme); duerme = setTimeout(() => { if (c?.state === 'running' && (!vivos.size || document.hidden)) c.suspend().catch(() => {}); }, ms); };
  const reposa = () => { if (!vivos.size) duermete(6000); };
  // apaga un sonido con rampa y lo suelta
  const suelta = (s, ms) => { if (!s || s.ya) return; s.ya = true; try { const t = c.currentTime, g = s.g.gain; if (c.state !== 'running') return tira(s); g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + ms / 1000); s.k.F.forEach(([x]) => { try { x.stop(t + ms / 1000 + .02); } catch { /* ya había terminado */ } }); } catch { tira(s); } };
  const tira = (s) => { s.ya = true; s.k.F.forEach(([x]) => { x.onended = null; try { x.stop(); } catch { /* ya había terminado */ } x.disconnect(); }); s.g.disconnect(); vivos.delete(s); reposa(); };
  const corta = (ms = 60) => { fondo = null; viaje = null; [...vivos].forEach(s => suelta(s, ms)); };
  const limpia = () => { fondo = null; viaje = null; [...vivos].forEach(tira); };
  const puede = () => (forzado || modo() !== 'nada') && !voz && !mic && !document.hidden;
  const suena = (n, f, v, tope) => { // arma un sonido, lo cuenta y lo suelta cuando acaba su última pieza
    const g = c.createGain(); g.gain.value = v; g.connect(bus); const k = taller(c, g, () => ruido ||= haceRuido(c)), s = { n, g, k }; f(k, c.currentTime + .012); let faltan = k.F.length;
    k.F.forEach(([x]) => { x.onended = () => { x.disconnect(); if (!--faltan) { g.disconnect(); vivos.delete(s); reposa(); } }; if (tope) try { x.stop(c.currentTime + tope); } catch { /* ya tiene fin */ } });
    vivos.add(s); clearTimeout(duerme); return s;
  };
  const listo = (f) => { // si está dormido lo despierta; si tarda, mejor ya no suena
    if (!c) return; if (c.state === 'running') return f(); const t = performance.now(), mio = c; c.resume().then(() => { if (c === mio && performance.now() - t < 450) f(); else reposa(); }, () => {});
  };
  const toca = (n, o = {}) => {
    try {
      if (!SON[n] || !puede()) return; const t = performance.now(); if (t - (ultimo[n] || -1e9) < (PAUSA[n] || 50)) return; ultimo[n] = t; if (vivos.size > 9) return;
      listo(() => { if (!puede()) return; const s = suena(n, (k, t) => SON[n](k, t, o), (NIVEL[n] ?? .3) * entre(.92, 1.06), LARGOS[n] && (o.d || 4) * 3 + 3); if (o.al) o.al(s); });
    } catch (e) { console.info('Sonido:', e?.message); }
  };
  const vibra = (v) => { try { navigator.vibrate?.(v); } catch { /* iPhone no vibra */ } };

  /* ---------- viajes del planeta ---------- */
  let viaje = null, cuida = 0;
  const enPlaneta = () => { const L = document.querySelectorAll('.mq-c canvas'), e = L[L.length - 1], s = document.querySelector('#stage'); return !!e && (!s || s.hidden || s.contains(e)) && e.getBoundingClientRect().bottom > 60; };
  const arranca = (n, d) => { suelta(viaje, 120); viaje = null; clearInterval(cuida); cuida = 1; toca(n, { d, al: (s) => { if (cuida) viaje = s; else suelta(s, 60); } }); const t = performance.now(); cuida = setInterval(() => { if (enPlaneta() && (PLANETA.estado.viaje || PLANETA.estado.paseo) && performance.now() - t < 2e4) return; clearInterval(cuida); cuida = 0; suelta(viaje, 260); viaje = null; }, 200); }; // si se va a otra pantalla a medio camino, se calla
  const llega = () => { clearInterval(cuida); cuida = 0; suelta(viaje, 420); viaje = null; toca('llega'); vibra(12); };

  /* ---------- fondo: solo con 'todo', con el planeta a la vista; descansa si nadie toca en 90 segundos ---------- */
  let fondo = null, reloj = 0, prox = 0, toque = 0;
  const lugar = () => { const e = window.PLANETA?.estado, i = e ? e.foco : -1; if (!e || e.viaje) return null; return i < 0 ? 'montana' : DONDE[X?.CURSO?.[i]?.place] || 'ciudad'; };
  const mira = () => {
    const n = modo() === 'todo' && puede() && abierto && performance.now() - toque < 9e4 && enPlaneta() ? lugar() : null;
    if (fondo && fondo.n !== n) { suelta(fondo, 1200); vivos.forEach(s => s.deFondo && suelta(s, 600)); fondo = null; } if (!n) return;
    if (!fondo) { if (c?.state !== 'running') return listo(() => {}); fondo = suena(n, (k, t) => { const g = k.gana(0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 2); cama({ ...k, gana: (a, b = g) => k.gana(a, b) }, t, n); }, NIVEL['f_' + n] ?? .1); prox = performance.now() + 3000; return; }
    if (performance.now() > prox) { const A = CAMA[n], e = uno(A.cosas); prox = performance.now() + entre(...A.cada) * 1000; if (vivos.size < 5) suena(e, (k, t) => SON[e](k, t, {}), (NIVEL[e] ?? .05) * entre(.6, 1)).deFondo = true; }
  };
  const vigila = () => { const si = modo() === 'todo' && !document.hidden; if (si && !reloj) reloj = setInterval(mira, 600); if (!si && reloj) { clearInterval(reloj); reloj = 0; } if (!si && fondo) { suelta(fondo, 300); fondo = null; } };

  /* ---------- la voz y el micrófono mandan ---------- */
  const habla = (si) => { voz = si; if (si) corta(70); }, oye = (si) => { mic = si; if (si) { corta(40); sesion('auto'); } else if (c) sesion('ambient'); };
  const fuera = () => { clearInterval(cuida); cuida = 0; corta(20); setTimeout(() => { limpia(); clearTimeout(duerme); c?.suspend().catch(() => {}); }, 45); vigila(); };

  const usa = (o) => {
    X = o; const P0 = window.PLANETA, op = { capture: true, passive: true };
    for (const e of ['pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(e, (ev) => { if (!ev.isTrusted) return; toque = performance.now(); if (c?.state !== 'running') despierta(); }, op);
    document.addEventListener('pointerdown', () => { toque = performance.now(); if (abierto && c?.state !== 'running') despierta(); }, op); // ya con permiso, se despierta al bajar el dedo para que el sonido no llegue tarde
    document.addEventListener('visibilitychange', () => document.hidden ? fuera() : vigila()); addEventListener('pagehide', fuera);
    document.addEventListener('click', (e) => { if (e.target.closest?.('.mq-g')) toca('toque'); }, op);
    if (P0?.al) {
      P0.al('viaje', ({ por, dura }) => arranca(SON[por] && LARGOS[por] ? por : 'camion', dura)); P0.al('llega', llega); P0.al('avanza', () => arranca('avanza', 1.5)); P0.al('lejos', ({ si }) => toca('lejos', { si }));
      P0.al('toca', () => setTimeout(() => { const L = document.querySelectorAll('.mq-g'), g = L[L.length - 1]; if (g && !g.hidden && enPlaneta()) toca('toque'); })); // solo si salió un letrero
      P0.al('gira', () => { let x = null, y, n = 0; const m = (e) => { if (x !== null) n += Math.hypot(e.clientX - x, e.clientY - y); x = e.clientX; y = e.clientY; if (n > 46) { n = 0; toca('giro'); } }, f = () => { removeEventListener('pointermove', m, true); removeEventListener('pointerup', f, true); removeEventListener('pointercancel', f, true); }; addEventListener('pointermove', m, { capture: true, passive: true }); addEventListener('pointerup', f, true); addEventListener('pointercancel', f, true); });
    }
    vigila();
  };
  // el acierto y el error de siempre; cada cinco seguidos (y a los tres) suena la racha
  const ding = (ok) => { const n = X?.R?.combo || 1; if (!ok) return toca('fallo'); if (!X?.R?.slip && !X?.R?.sprint && (n === 3 || n && n % 5 === 0)) { vibra(12); return toca('racha', { n }); } toca('acierto', { n }); };
  const fin = (bien, examen, pct) => toca(!bien ? 'casi' : examen ? 'examen' : 'leccion', { pct });
  let va = 0; const cinta = (p) => { if (p < va) va = p; if (p - va > .07) { va = p; toca('jala'); } }; // p: cuánto se ha despegado, de 0 a 1

  /* ---------- ajustes y pantalla de prueba ---------- */
  const ajuste = () => `<div class="set"><label for="son">Sonidos</label><select id="son">${[['todo', 'Con ambiente'], ['efectos', 'Solo efectos'], ['nada', 'Silencio']].map(([v, n]) => `<option value="${v}" ${modo() === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`;
  const conecta = () => { const e = document.querySelector('#son'); if (e) e.onchange = () => elige(e.value); };
  const LISTA = [['Lecciones', [['acierto', 'Acierto'], ['acierto', 'Quinto acierto', { n: 5 }], ['fallo', 'Error'], ['racha', 'Racha'], ['leccion', 'Terminar lección'], ['leccion', 'Lección perfecta', { pct: 100 }], ['examen', 'Aprobar examen'], ['casi', 'No pasar el examen']]], ['Planeta', [['giro', 'Girar'], ['toque', 'Tocar un letrero'], ['lejos', 'Alejar', { si: true }], ['lejos', 'Acercar', { si: false }], ['avanza', 'Avanza el camión', { d: 1.5 }], ['camion', 'Viaje en camión', { d: 3 }], ['avion', 'Viaje en avión', { d: 4 }], ['barco', 'Viaje en barco', { d: 4 }], ['llega', 'Llegada']]], ['Contenedor e inspector', [['puerta', 'Puerta'], ['sello', 'Sello'], ['gancho', 'Gancho de la grúa'], ['caida', 'Cae en el barco'], ['jala', 'Jalar la cinta'], ['cinta', 'Abrir la caja'], ['lupa', 'Lupa'], ['romper', 'Romper el sello']]], ['Tu camión y pasaporte', [['corneta', 'Corneta', { cual: 'una' }], ['corneta', 'Corneta doble', { cual: 'dos' }], ['corneta', 'Silbato de tren', { cual: 'tren' }], ['estampa', 'Estampar'], ['hoja', 'Hoja del pasaporte']]]];
  const FONDOS = [['puerto', 'Puerto'], ['mercado', 'Mercado'], ['fabrica', 'Fábrica'], ['ciudad', 'Ciudad'], ['mar', 'Mar'], ['montana', 'Montaña']];
  const prueba = () => {
    const { sheet, closeSheet } = X; let yo = null, otro = 0, act = ''; const para = () => { clearInterval(otro); suelta(yo, 300); yo = null; act = ''; document.querySelectorAll('[data-sf]').forEach(e => e.setAttribute('aria-pressed', 'false')); };
    sheet(`<div><h2>Sonidos</h2><p>Toca cada uno para oírlo. En iPhone, revisa que el interruptor de silencio esté apagado.</p></div>${LISTA.map(([h, L], i) => `<div><h3>${h}</h3><div class="fichas">${L.map(([, t], j) => `<button class="btn sec chico" data-so="${i},${j}">${t}</button>`).join('')}</div></div>`).join('')}<div><h3>Ambiente</h3><p class="mut">Toca otra vez para apagarlo.</p><div class="fichas">${FONDOS.map(([n, t]) => `<button class="btn sec chico" data-sf="${n}" aria-pressed="false">${t}</button>`).join('')}</div></div><button class="btn" id="sok">Listo</button>`);
    const conPermiso = (f) => { forzado = 1; if (c?.state === 'running') f(); else { despierta(); c?.resume().then(f, () => {}); } };
    document.querySelectorAll('[data-so]').forEach(b => b.onclick = () => { const [i, j] = b.dataset.so.split(',').map(Number), [n, , o = {}] = LISTA[i][1][j]; para(); conPermiso(() => { if (LARGOS[n]) { vivos.forEach(s => LARGOS[s.n] && suelta(s, 120)); toca(n, { ...o, al: (s) => setTimeout(() => suelta(s, 420), o.d * 1000) }); } else toca(n, o); forzado = 0; }); });
    document.querySelectorAll('[data-sf]').forEach(b => b.onclick = () => { const n = b.dataset.sf, ya = act === n; para(); if (ya) return; act = n; b.setAttribute('aria-pressed', 'true'); conPermiso(() => { if (act !== n) return; yo = suena(n, (k, t) => cama(k, t, n), NIVEL['f_' + n] ?? .1); let i = 0; const cosa = () => { if (!b.isConnected || document.querySelector('#sheet').hidden || voz || document.hidden) return para(); if (i++ % 9) return; const e = CAMA[n].cosas[(i / 9 | 0) % CAMA[n].cosas.length]; suena(e, (k, t) => SON[e](k, t, {}), NIVEL[e] ?? .05); }; cosa(); otro = setInterval(cosa, 300); forzado = 0; }); });
    document.querySelector('#sok').onclick = () => { para(); closeSheet(); };
  };

  /* para medir sin oír: dibuja un sonido en un OfflineAudioContext y regresa sus muestras */
  const mide = async (n, o = {}) => {
    const esF = n.startsWith('f_'), d = o.total || (LARGOS[n] ? (o.d || 3) + .5 : esF ? 6 : 3), O = new OfflineAudioContext(1, Math.ceil(44100 * d), 44100), f = O.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 6500; f.Q.value = .3; f.connect(O.destination); const g = O.createGain(), r = haceRuido(O); g.gain.value = o.crudo ? 1 : NIVEL[n] ?? 1; g.connect(f);
    const k = taller(O, g, () => r); esF ? cama(k, .012, n.slice(2)) : SON[n](k, .012, o); if (LARGOS[n] || esF) { const t = LARGOS[n] ? o.d || 3 : d - .5; g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .42); } const b = await O.startRendering(); return b.getChannelData(0);
  };
  return { usa, toca, ding, fin, habla, oye, cinta, ajuste, conecta, prueba, mide, NIVEL, nombres: () => [...Object.keys(SON), ...Object.keys(CAMA).map(n => 'f_' + n)], get estado() { return { modo: modo(), ctx: c?.state || null, vivos: vivos.size, quienes: [...vivos].map(s => s.n), fondo: fondo?.n || null, abierto, voz, mic }; } };
})();
