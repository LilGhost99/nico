/* Evento del día: cada día pasa algo en una parada de tu ruta y lo resuelves en un minuto. El contenido está en js/eventos.js.
   - El mismo día sale el mismo evento para todos en ese curso: depende solo de la fecha del teléfono. No se repite hasta que salieron todos.
   - En el planeta se ve con PLANETA.extra ('evento' es la escena, 'evento-seña' el globo de lejos y 'evento-ruta' los caminos). Cada escena de ESC arma sus piezas una vez y devuelve mueve(t, k): t son segundos y k va de 0 (pasando) a 1 (resuelto).
   - S.ev = { n: eventos resueltos, r: días seguidos, m: mejor racha, u: último día, h: { '2027-01-01mx': [id, nivel] } }. Faltar no quita nada: n nunca baja. */
window.EVENTO = (() => {
  const E = window.EVENTOS, PTS = [0, 5, 10, 15], HIST = 45, calm = matchMedia('(prefers-reduced-motion:reduce)'), quieto = () => calm.matches || navigator.webdriver;
  let X, $, $$, esc, stage, ev = null, fijo = null, dia = '', prueba = false, fallas = 0, hecho = 0, tic = 0, salta = 0;

  /* ---------- qué toca hoy ---------- */
  const numero = (k) => { const [a, m, d] = k.split('-').map(Number); return Math.floor(Date.UTC(a, m - 1, d) / 864e5); };
  const lista = (c) => E.filter(e => e.c === c);
  // Baraja con semilla y luego evita dos días seguidos en el mismo lugar o con el mismo tipo de reto
  const junto = (o) => o.some((x, i) => i && x.l === o[i - 1].l);
  const baraja = (c, n) => {
    let s = (n * 7919 + c.charCodeAt(0) * 104729 + c.length * 31) % 2147483646 + 1, o;
    for (let v = 0; v < 40 && (!v || junto(o)); v++) {
      const L = lista(c); for (let i = L.length - 1; i > 0; i--) { s = s * 48271 % 2147483647; const j = s % (i + 1); [L[i], L[j]] = [L[j], L[i]]; }
      o = []; while (L.length) { const a = o.at(-1), j = a ? [x => x.l !== a.l && x.k !== a.k, x => x.l !== a.l, () => true].map(f => L.findIndex(f)).find(q => q >= 0) : 0; o.push(...L.splice(j, 1)); }
    } return o;
  };
  const toca = (c, k) => {
    const N = lista(c).length, d = numero(k), n = Math.floor(d / N), o = baraja(c, n), a = baraja(c, n - 1).at(-1); // el último de una vuelta nunca se mueve
    for (let j = 1; o[0].l === a.l && j < N - 1; j++) { const q = [...o]; [q[0], q[j]] = [q[j], q[0]]; if (q[0].l !== a.l && !junto(q)) { o.splice(0, N, ...q); break; } } return o[d - n * N];
  };
  const de = () => X.S.ev || {}, hoy = (k = X.key(), c = X.S.curso) => { const h = de().h?.[k + c], e = h && E.find(x => x.id === h[0]); return { e: e || toca(c, k), n: e ? h[1] : 0 }; };
  const suma = (v, k, c, id, nivel, ayer) => { const d = { n: 0, r: 0, m: 0, u: '', ...v, h: { ...v?.h } }, nuevo = d.u !== k; d.h[k + c] = [id, nivel]; d.n++; if (nuevo) { d.r = d.u === ayer ? d.r + 1 : 1; d.u = k; d.m = Math.max(d.m, d.r); } d.h = Object.fromEntries(Object.entries(d.h).sort().slice(-HIST)); return d; };
  const une = (a, b) => {
    if (!a || !b) return a || b; const g = (a.n || 0) >= (b.n || 0) ? a : b, o = g === a ? b : a, h = { ...o.h, ...g.h }, G = Object.keys(g.h || {}).sort(), piso = G.length < HIST ? '' : G[0]; // con el historial lleno, lo más viejo ya está contado en n
    for (const k in o.h) if (g.h?.[k]) h[k] = o.h[k][1] > g.h[k][1] ? o.h[k] : g.h[k]; // el mismo día en dos teléfonos: cuenta una vez, con el mejor resultado
    const z = { n: (g.n || 0) + Object.keys(o.h || {}).filter(k => !g.h?.[k] && k > piso).length, u: a.u > b.u ? a.u : b.u, h: Object.fromEntries(Object.entries(h).sort().slice(-HIST)) };
    const D = new Set(Object.keys(h).map(k => numero(k.slice(0, 10)))); let s = 0; for (let d = numero(z.u); D.has(d); d--) s++; z.r = Math.max(s, ...[a, b].filter(x => x.u === z.u).map(x => x.r || 0)); z.m = Math.max(a.m || 0, b.m || 0, z.r); return z;
  };

  /* ---------- dibujos en 3D ---------- */
  let K, T, raizE = null, gRuta = null, k3 = 0, meta3 = 0, t3 = .35, trazo = null;
  const suave = (x) => x * x * (3 - 2 * x), mez = (a, b, t) => a + (b - a) * t;
  const ROJO = '#E8535F', VERDE = '#2FBF8C', AMA = '#FFC21F', GRIS = '#39404F', CREMA = '#F7F2E6';
  const caja3 = (x, y, z, s, c = '#D9A066') => K.en(x, y, z, 0, () => { K.B(.9, .78, .9, c, 0, 0, 0, { r: .05 }); K.Q(.2, .79, .91, '#F1D6A8', 0, 0, 0); }, s);
  const sol3 = () => { if (K.noche) { K.S(.62, '#FFF3C4', 0, 0, 0, { luz: 1 }); for (const [x, y, q] of [[-.2, .2, .15], [.22, -.05, .11], [-.05, -.27, .09]]) K.S(q, '#EAD9A0', x, y, .54, { sz: .3, luz: 1 }); return; } K.S(.62, '#FFD23F', 0, 0, 0, { luz: 1 }); for (let i = 0; i < 8; i++) K.Q(.34, .13, .13, '#FFD23F', Math.cos(i * Math.PI / 4) * .98, Math.sin(i * Math.PI / 4) * .98 - .065, 0, { rz: i * Math.PI / 4, luz: 1 }); };
  const nubes = (c, L) => { for (const [x, y, z, r] of L) K.S(r, c, x, y, z, { sy: .78 }); };
  const NUBE = [[-1.5, 0, 0, .78], [-.6, .34, -.1, 1], [.55, .3, .1, 1.08], [1.55, -.02, 0, .8], [0, -.12, .5, .86], [-.95, -.1, .5, .66], [1, -.14, .5, .66]];
  const valla = (l) => { for (let i = 0; i < 7; i++) K.B(l / 7 + .01, .26, .14, i % 2 ? '#fff' : ROJO, -l / 2 + (i + .5) * l / 7, 0, 0, { r: .02 }); };
  const cono = (x, z, s = 1) => K.en(x, .05, z, 0, () => { K.B(.44, .07, .44, '#E8743B', 0, 0, 0, { r: .02 }); K.C(.05, .17, .5, '#F0782E', 0, .06, 0, { n: 12 }); K.C(.1, .13, .13, '#fff', 0, .24, 0, { n: 12 }); }, s);
  const loco = () => { K.B(1.1, .6, .46, '#17855C', 0, .12, 0, { r: .07 }); K.B(.44, .26, .44, '#17855C', -.28, .68, 0, { r: .05 }); K.Q(1.12, .08, .47, AMA, 0, .3, 0); K.S(.06, '#FFF3C4', .56, .5, 0, { luz: 1 }); for (const x of [-.34, 0, .34]) for (const q of [-.2, .2]) K.C(.1, .1, .06, '#262B36', x, .05, q, { rx: Math.PI / 2, n: 12 }); };
  const tren = () => { K.en(1.25, 0, 0, 0, loco); for (let i = 0; i < 2; i++) { K.Q(1.1, .08, .42, GRIS, -.05 - i * 1.22, .08, 0); K.conte(-.05 - i * 1.22, .16, 0, K.COL[i], 0, .96); } };
  // sitios: dónde se para cada escena sobre la ciudad. pz(f, x, y, z, {ry, s, cruda}) arma una pieza que se puede mover
  const ESC = {
    tormenta: (pz) => {
      const n = pz(() => nubes('#56628A', NUBE), 0, 3.9, .2, { s: 1.25 }), r = pz(() => K.figura(s => { s.moveTo(.3, 1); s.lineTo(-.42, -.1); s.lineTo(-.02, -.1); s.lineTo(-.3, -1); s.lineTo(.5, .22); s.lineTo(.08, .22); s.lineTo(.62, 1); s.closePath(); }, .16, '#FFE14D', 0, 0, 0, { luz: 1 }), -.5, 2.3, .9, { s: 1.1 }), r2 = pz(() => K.figura(s => { s.moveTo(.3, 1); s.lineTo(-.42, -.1); s.lineTo(-.02, -.1); s.lineTo(-.3, -1); s.lineTo(.5, .22); s.lineTo(.08, .22); s.lineTo(.62, 1); s.closePath(); }, .14, '#FFE14D', 0, 0, 0, { luz: 1 }), 1.5, 2.6, .4, { s: .75 });
      const ll = pz(() => { for (let i = 0; i < 34; i++) K.Q(.045, .42, .045, '#CFE6FF', -2 + (i * 1.37 % 4), (i * .83 % 2.3), -.5 + (i * .61 % 1.5), { rz: .16, luz: 1 }); }, 0, .5, .2), s = pz(sol3, 1.9, 4.1, -.4), b = pz(() => nubes('#fff', NUBE.slice(1, 5)), -1.5, 3.4, .1, { s: .6 });
      return (t, k) => { const a = t % 2.1, c = a < .12 || (a > .24 && a < .46); n.scale.setScalar(1.25 * (1 - k) + .001); n.position.x = Math.sin(t * .8) * .12; r.visible = k < .2 && c; r2.visible = k < .2 && a > .9 && a < 1.2 || quieto() && k < .2; ll.visible = k < .25; ll.position.y = .55 - t * 2.6 % .6; s.scale.setScalar(k + .001); s.rotation.z = t * .3; b.scale.setScalar(.6 * k + .001); };
    },
    niebla: (pz) => {
      const L = [[-1.3, .7, 1.5, 1.35], [1.3, .9, .9, 1.5], [0, .55, 2.5, 1.25], [-.5, 1.5, -.6, 1.4], [1.9, .5, 2.2, 1], [-2.4, .6, .2, 1.1]].map(([x, y, z, r], i) => { const g = pz(() => { K.S(r, '#F3F7FC', 0, 0, 0, { sy: .42 }); K.S(r * .7, '#F3F7FC', r * .8, .12, .1, { sy: .42 }); }, x, y, z); g.children.forEach(m => { m.material.transparent = true; m.material.opacity = .8; m.material.depthWrite = false; }); return [g, x, i]; }), s = pz(sol3, 1.9, 4, -.6);
      return (t, k) => { for (const [g, x, i] of L) { g.position.x = x + Math.sin(t * .5 + i * 1.7) * .3 + (x < 0 ? -2.4 : 2.4) * k; g.visible = k < .98; g.children.forEach(m => { m.material.opacity = .8 * (1 - k); }); } s.scale.setScalar(k + .001); s.rotation.z = t * .3; };
    },
    atorado: (pz) => {
      const b = pz(() => K.buque(0, 0, 0, 1.5, 3), 0, .1, 1, { firme: 1 }), r = [[-1.5, 2.6, -.5], [1.7, -.5, 2.6]].map(([x, z, ry]) => pz(K.barquito, x, .2, z, { ry, s: .75, firme: 1 })), h = pz(() => { for (let i = 0; i < 3; i++) K.S(.26 + i * .09, '#DCE1EA', i * .16, i * .42, 0); }, -1, 2, 2.5);
      return (t, k) => { b.rotation.y = mez(1.05, .04, k) + Math.sin(t * 2.2) * .02 * (1 - k); b.position.x = 3.4 * k * k; b.position.z = mez(1, .85, k); r.forEach((g, i) => { g.position.x = [-1.5, 1.7][i] + Math.sin(t * 3 + i) * .07 * (1 - k) + k * 2.6; g.visible = k < .9; }); b.scale.setScalar(Math.max(.001, 1 - Math.max(0, k - .75) * 4)); h.visible = k < .3; h.position.y = 2 + t * .5 % .5; };
    },
    fila: (pz) => {
      const c = ['#E8535F', '#3D63C9', '#F0A63A', '#2F9C7A', '#7A68D8'], L = c.map((q, i) => pz(() => K.camionM(q, i % 2), 0, .05, 0, { s: 1.02, firme: 1 })), v = pz(() => K.en(1.1, 0, 0, 0, () => valla(2.2)), 3.05, .72, 2.15, { ry: -1.57 }), p = pz(() => { K.B(.4, 1.1, .4, GRIS, 0, 0, 0); K.B(.52, .12, .52, AMA, 0, 1.08, 0); }, 3.05, .05, 1.95, { firme: 1 });
      const A = pz(() => K.S(.2, '#FF4D5E', 0, 0, 0, { luz: 1 }), 3.05, 1.42, 1.95), Z = pz(() => K.S(.2, '#3BE08F', 0, 0, 0, { luz: 1 }), 3.05, 1.42, 1.95);
      return (t, k) => { L.forEach((g, i) => { const x = 2.1 - i * 1.72 + k * 1.1 + (k ? 0 : Math.max(0, Math.sin(t * .9 - i * .5)) * .12); g.position.set(x, .05 + Math.abs(Math.sin(t * 9 + i)) * .012, 2.95 + x * x * -.045); g.rotation.y = x * .09; }); v.rotation.z = k * 1.35; A.visible = k < .5; Z.visible = k >= .5; A.scale.setScalar(1 + Math.sin(t * 5) * .14); };
    },
    semaforo: (pz) => {
      pz(() => { K.C(.5, .58, .16, '#C9CED8', 0, 0, 0, { n: 24 }); K.C(.11, .14, 1.5, GRIS, 0, .1, 0, { n: 12 }); K.B(1.1, 2.5, .6, '#262B36', 0, 1.5, 0, { r: .2 }); for (let i = 0; i < 2; i++) { K.C(.43, .43, .1, '#14171F', 0, 2.1 + i * 1.14, .3, { rx: Math.PI / 2, n: 26 }); K.B(.96, .09, .42, '#262B36', 0, 2.58 + i * 1.14, .44, { r: .03 }); } }, -1.55, .05, 2.1, { firme: 1, ry: .14 });
      const b = (c, y, l) => pz(() => K.S(.36, c, 0, 0, 0, { sz: .5, luz: l }), -1.5, y, 2.44, { ry: .14 }), r = b('#FF3B50', 3.3, 1), r0 = b('#5A2A30', 3.3), v = b('#3BE08F', 2.16, 1), v0 = b('#1F4B3A', 2.16);
      return (t, k) => { r.visible = k < .5; r0.visible = !r.visible; v.visible = k >= .5; v0.visible = !v.visible; r.scale.setScalar(1 + Math.sin(t * 4) * .09); v.scale.setScalar(1 + Math.sin(k * Math.PI) * .25); };
    },
    lleno: (pz) => {
      const L = []; for (let c = 0; c < 4; c++) for (let j = 0; j < [3, 5, 4, 4][c]; j++) L.push([pz(() => K.conte(0, 0, 0, K.COL[(c * 2 + j * 3) % 5], 0, 1.12), 0, 0, 0, { firme: 1 }), c, j, [3, 5, 4, 4][c]]);
      return (t, k) => L.forEach(([g, c, j, n]) => { const w = Math.sin(t * 1.7 + c) * .035 * j * (1 - k), s = ((c * 7 + j * 5) % 5 - 2) * .1; g.position.set(-2.35 + c * 1.55 + (s * .5 + w) * (1 - k), .06 + j * .53, 1.95 + s * .6 * (1 - k)); g.rotation.y = s * 1.6 * (1 - k); g.rotation.z = w * .5; const top = j > 2 || (j === 2 && c === 0); g.scale.setScalar(top ? 1 - k + .001 : 1); });
    },
    grua: (pz) => {
      const h = [0, 1, 2, 3].map(i => pz(() => K.S(.34, i % 2 ? '#8C93A6' : '#6D7488', 0, 0, 0), .4, 2.6, 1.9)), g = pz(() => K.grua(0, 0, 0, '#F0A63A'), -.6, 0, 1.9, { s: 1.35, ry: -.12, firme: 1 }); pz(() => { cono(-2.1, 2.5, 1.1); cono(1.6, 2.6, 1.1); }, 0, 0, 0, { firme: 1 }); pz(() => K.en(0, 0, 0, 0, () => { for (const a of [-.7, .7]) K.Q(.1, .5, .1, GRIS, a, 0, 0); K.en(0, .42, 0, 0, () => valla(1.9)); }), -.2, .05, 2.75, { firme: 1 });
      return (t, k) => { h.forEach((m, i) => { const a = (t * .45 + i * .25) % 1; m.visible = k < .4; m.position.set(-.5 + Math.sin(a * 4 + i) * .2 + a * .5, 2.7 + a * 1.7, 1.9); m.scale.setScalar(.5 + a * .9); }); g.rotation.z = Math.sin(t * 22) * .006 * (1 - k); };
    },
    papel: (pz) => {
      const c = (x) => pz(() => { K.B(2.5, 3.2, .1, '#FFFEFA', 0, 0, 0, { r: .05 }); K.B(1.2, .22, .03, '#3D63C9', -.45, 2.72, .06, { r: .02 }); for (let i = 0; i < 5; i++) { if (i === 2) continue; K.Q(.8, .11, .03, '#B9BEC9', -.68, 2.25 - i * .42, .055); K.Q(.7, .11, .03, '#8D95A6', .7, 2.25 - i * .42, .055); } K.C(.3, .3, .03, '#A9ABFF', .78, .3, .05, { rx: Math.PI / 2, n: 24 }); }, 0, 0, 0, { firme: 1 }), a = c(), m = (q) => pz(() => { K.B(2.3, .34, .04, q, 0, -.17, 0, { r: .03, luz: 1 }); K.Q(.8, .1, .03, '#fff', -.62, -.05, .03, { luz: 1 }); K.Q(.7, .1, .03, '#fff', .66, -.05, .03, { luz: 1 }); }, 0, 0, 0), r = m('#FF4D5E'), v = m(VERDE);
      return (t, k) => { const y = .55 + Math.sin(t * 1.6) * .07, q = -.5; for (const g of [a, r, v]) { g.rotation.x = q; g.rotation.y = .1; g.position.set(0, y, 2.3); } for (const g of [r, v]) { const h = 1.45, d = .09; g.position.y += h * Math.cos(q) - d * Math.sin(q); g.position.z += h * Math.sin(q) + d * Math.cos(q); } r.visible = k < .5; v.visible = !r.visible; r.scale.setScalar(1 + Math.max(0, Math.sin(t * 4)) * .05); v.scale.setScalar(1 + Math.sin(k * Math.PI) * .1); };
    },
    balanza: (pz) => {
      pz(() => { K.C(.6, .72, .2, '#8A5A36', 0, 0, 0, { n: 30 }); K.C(.12, .16, 2.9, '#F3B93C', 0, .2, 0, { n: 14 }); K.S(.2, '#F3B93C', 0, 3.15, 0); }, 0, .05, 2.1, { firme: 1 }); const v = pz(() => { K.B(4.2, .16, .18, '#F3B93C', 0, -.08, 0, { r: .05 }); }, 0, 2.95, 2.1, { firme: 1 });
      const plato = (f) => pz(() => { for (const a of [-.5, .5]) K.Q(.035, 1.05, .035, GRIS, a * .5, -1.02, 0, { rz: -a * .9 }); K.C(.82, .6, .16, '#F7E3B0', 0, -1.2, 0, { n: 28 }); f(); }, 0, 0, 2.1, { firme: 1 }), a = plato(() => { caja3(-.3, -1.05, 0, .62); caja3(.3, -1.05, .1, .55, '#E8A25C'); caja3(0, -.56, 0, .55, '#E8C08A'); }), b = plato(() => { for (let i = 0; i < 9; i++) K.C(.2, .2, .1, i % 2 ? '#FFD23F' : '#F0B429', [-.34, .04, .36][i % 3], -1.04 + Math.floor(i / 3) * .11, [.1, -.1, .12][i % 3], { n: 18 }); });
      return (t, k) => { const g = (.27 + Math.sin(t * 2) * .035) * (1 - k) + Math.sin(k * 9) * .06 * (1 - k); v.rotation.z = g; a.position.set(-2 * Math.cos(g), 2.95 - 2 * Math.sin(g), 2.1); b.position.set(2 * Math.cos(g), 2.95 + 2 * Math.sin(g), 2.1); };
    },
    cajas: (pz) => {
      pz(() => { for (const x of [-1.75, 1.75]) K.B(.16, 3.2, 1, '#8A5A36', x, 0, 0); for (let i = 0; i < 3; i++) K.B(3.6, .13, 1.05, '#C98B54', 0, .25 + i * 1.05, 0); K.B(3.7, .5, .2, ROJO, 0, 3.1, .3, { r: .08 }); for (let i = 0; i < 4; i++) K.S(.12, '#fff', -1.1 + i * .73, 3.35, .42); }, 0, .05, 2.1, { firme: 1, ry: .08 });
      const L = []; for (let i = 0; i < 9; i++) L.push(pz(() => caja3(0, 0, 0, .78, ['#D9A066', '#E8C08A', '#A9ABFF'][i % 3]), -1.12 + (i % 3) * 1.1, 0, 2.2, { firme: 1, ry: .08 }));
      return (t, k) => L.forEach((g, i) => { const q = i === 1 ? 1 : Math.max(0, Math.min(1, k * 2.4 - i * .16)); g.visible = q > 0; g.position.y = .43 + Math.floor(i / 3) * 1.05 + (1 - q) * 1.6; g.rotation.z = i === 1 && !k ? Math.sin(t * 3) * .07 : 0; });
    },
    digitos: (pz) => {
      const L = [...'95030001'].map((d, i) => { const g = pz(() => K.B(.72, .72, .72, i < 6 ? '#83D2B6' : '#FF93A4', 0, 0, 0, { r: .1 }), -2.66 + i * .76, .05, 2.35, { firme: 1 }), s = new T.Sprite(new T.SpriteMaterial({ map: K.texto(d, '#1E2026', '#FFFDF6'), depthTest: false })); s.scale.set(.5, .5, 1); s.position.set(0, .42, .36); g.add(s); if (i > 5) { const v = K.junta(() => K.B(.72, .72, .72, '#A9ABFF', 0, 0, 0, { r: .1 })); v.children.forEach(x => { x.castShadow = true; }); g.add(v); } return g; });
      return (t, k) => L.forEach((g, i) => { const m = i > 5; if (m) { g.children[0].visible = k < .5; g.children[2].visible = k >= .5; } g.position.y = .05 + (m ? (.55 + Math.abs(Math.sin(t * 3 + i)) * .35) * (1 - k) : 0) + Math.sin(Math.min(1, Math.max(0, k * 2 - i * .12)) * Math.PI) * .4; g.rotation.y = m ? Math.sin(t * 2 + i) * .35 * (1 - k) : 0; });
    },
    libros: (pz) => {
      const P = [[-1.9, 2.5, .5, .25], [1.6, 2.9, -.6, -.2], [-.2, 3.3, 1.1, .1], [2.5, 1.5, .2, .35]], L = [ROJO, '#3D63C9', '#2F9C7A', '#F0A63A'].map((c, i) => pz(() => { const w = 2 + i * .22; K.B(w, .12, 1.5, c, 0, 0, 0, { r: .04 }); K.B(w - .14, .34, 1.36, '#FFFDF6', .04, .1, 0, { r: .03 }); K.B(w, .12, 1.5, c, 0, .42, 0, { r: .04 }); K.B(.16, .54, 1.5, c, -w / 2 + .06, 0, 0, { r: .05 }); K.Q(.5, .03, .7, '#FFE08A', .15, .54, 0); }, 0, 0, 0, { firme: 1 }));
      return (t, k) => L.forEach((g, i) => { const q = suave(Math.max(0, Math.min(1, k * 2 - (3 - i) * .3))), [x, z, ry, rz] = P[i]; g.position.set(mez(x, 0, q), mez(.18, .06 + (3 - i) * .55, q) + Math.sin(q * Math.PI) * 1.4, mez(z, 2.3, q)); g.rotation.set(0, mez(ry, (i % 2 ? .05 : -.05), q), mez(rz, 0, q)); });
    },
    reloj: (pz) => {
      const R0 = -.55, Y = 1.75, Z = 2.35; pz(() => { K.B(1.5, .3, .9, '#8A5A36', 0, 0, 0, { r: .08 }); K.B(.3, .6, .3, '#8A5A36', 0, .2, 0); }, 0, .05, 2.2, { firme: 1 });
      const o = { firme: 1 }, c = pz(() => { K.C(1.35, 1.35, .3, '#FFFEFA', 0, -.15, 0, { rx: Math.PI / 2, n: 44 }); for (let i = 0; i < 12; i++) K.Q(i % 3 ? .07 : .12, i % 3 ? .16 : .28, .05, GRIS, Math.sin(i * Math.PI / 6) * 1.08, Math.cos(i * Math.PI / 6) * 1.08 - .1, .16, { rz: -i * Math.PI / 6 }); for (const x of [-.75, .75]) K.S(.36, '#F3B93C', x, 1.45, 0, { sy: .8, rz: -x * .7 }); }, 0, Y, Z, o), aro = (q) => pz(() => K.pon(new T.TorusGeometry(1.38, .16, 12, 44), q, 0, 0, .05), 0, Y, Z, o), a = aro(ROJO), v = aro(VERDE), m1 = pz(() => K.B(.1, .98, .06, '#1E2026', 0, 0, .21, { r: .02 }), 0, Y, Z), m2 = pz(() => { K.B(.14, .66, .06, '#E8535F', 0, 0, .25, { r: .02 }); K.S(.13, '#1E2026', 0, 0, .26); }, 0, Y, Z), L = [c, a, v, m1, m2];
      return (t, k) => { const s = Math.sin(t * 26) * .035 * (t % 2.4 < .7 ? 1 : 0) * (1 - k); L.forEach(g => { g.rotation.set(R0, 0, 0); g.rotation.order = 'XYZ'; g.rotation.z = s; }); m1.rotation.z = -t * 2.2 * (1 - k); m2.rotation.z = -1.9 - t * .4 * (1 - k); a.visible = k < .5; v.visible = !a.visible; };
    },
    frio: (pz) => {
      pz(() => { K.conte(0, 0, 0, '#F4F7FB', 0, 2.3); K.B(.5, .7, .9, '#B9CFE6', -1.5, .15, 0, { r: .05 }); }, -.5, .05, 2.1, { firme: 1, ry: .1 }); const f = pz(() => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; K.Q(1.3, .14, .1, '#4FC3F7', 0, -.07, 0, { rz: a, luz: 1 }); } for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; K.S(.13, '#4FC3F7', Math.cos(a) * .66, Math.sin(a) * .66, 0, { luz: 1 }); } }, -.6, 2.1, 2.5);
      pz(() => { K.C(.24, .24, 2.1, '#F7FBFF', 0, .3, 0, { n: 18 }); K.S(.24, '#F7FBFF', 0, 2.4, 0); K.S(.42, '#F7FBFF', 0, .25, 0); for (let i = 0; i < 5; i++) K.Q(.2, .04, .04, GRIS, .14, .8 + i * .32, .2); }, 2.2, .1, 2.4, { firme: 1 }); const col = (c) => pz(() => { K.C(.13, .13, 1.7, c, 0, 0, 0, { n: 12, luz: 1 }); K.S(.3, c, 0, -.2, .05, { luz: 1 }); }, 2.2, .55, 2.58), r = col('#FF4D5E'), a = col('#2F8FE6'), ch = pz(() => { K.C(.9, .9, .03, '#8CC8F5', 0, 0, 0, { n: 26 }); K.C(.45, .45, .03, '#8CC8F5', .95, 0, .2, { n: 20 }); }, -1.1, .07, 3.35);
      return (t, k) => { r.visible = k < .5; a.visible = !r.visible; r.scale.y = .95 + Math.sin(t * 2) * .05; a.scale.y = mez(1, .35, Math.max(0, k * 2 - 1)); f.scale.setScalar(k ? k + .001 : .35 + Math.sin(t * 2) * .03); f.rotation.z = t * .4 * k; ch.visible = k < .6; };
    },
    olas: (pz) => {
      const N = [0, 1, 2].map(j => pz(() => { for (let i = 0; i < 5; i++) { const x = -2.4 + i * 1.2; K.S(.78, ['#2F7FD6', '#3E93E8', '#62B6F4'][j], x, 0, 0, { sy: .95, sz: .6 }); K.S(.42, '#F2F9FF', x + .1, .6, .12, { sy: .34, sz: .62 }); } }, 0, 0, 1.9 + j * .75)), b = pz(K.barquito, 0, .9, 2.2, { s: 1.15, firme: 1 }), v = pz(() => { for (let i = 0; i < 7; i++) K.B([1.5, 1, 1.9][i % 3], .07, .07, '#fff', -2.2 + (i * 1.7 % 4.4), i * .3, (i % 3) * .3, { r: .03, luz: 1 }); }, 0, 2.3, 1.4);
      return (t, k) => { const a = 1 - k * .86; N.forEach((g, j) => { g.position.x = Math.sin(t * 1.5 + j * 2) * .42 * a; g.position.y = (.12 + Math.sin(t * 2 + j * 1.6) * .28) * a - .28 * k; g.scale.y = mez(1.15, .5, k); }); b.position.set(Math.sin(t) * .25, .95 * a + .2 + Math.sin(t * 2.1) * .25 * a, 2.25); b.rotation.z = Math.sin(t * 2.1 + .8) * .3 * a; v.visible = k < .3; v.position.x = (t * 2.4 % 2) - 1; };
    },
    candado: (pz, e) => {
      pz(() => { K.conte(0, 0, 0, e.v ? '#3D63C9' : '#E8535F', 0, 3); }, 0, .05, 1.9, { firme: 1, ry: .06 }); if (e.v) pz(() => { for (const s of [.62, -.62]) for (let i = 0; i < 9; i++) K.pon(new T.TorusGeometry(.17, .055, 6, 12), '#8D95A6', -1.6 + i * .4, .72 + (i - 4) * .11 * Math.sign(s), .76, { ry: i % 2 ? 1.2 : 0 }); }, 0, .05, 1.95);
      const c = pz(() => { K.B(1.25, 1.02, .5, '#F3B93C', 0, -1, 0, { r: .14 }); K.C(.15, .15, .08, '#6B4A12', 0, -.48, .25, { rx: Math.PI / 2, n: 16 }); K.Q(.1, .3, .06, '#6B4A12', 0, -.76, .26); }, 0, 1.5, 3.05, { firme: 1 }), g = pz(() => { K.pon(new T.TorusGeometry(.4, .11, 10, 24, Math.PI), '#C9CED8', .4, .2, 0); for (const x of [0, .8]) K.C(.11, .11, .34, '#C9CED8', x, -.12, 0, { n: 12 }); }, -.4, 1.5, 3.05, { firme: 1 });
      return (t, k) => { const a = e.v ? k : 1 - k, s = Math.sin(t * 2.3) * .05 * (1 - k); g.rotation.y = -a * 1.15; g.position.y = 1.5 + a * .26; c.rotation.z = s; g.rotation.z = s + a * .1; };
    },
    caminos: (pz) => {
      pz(() => { K.C(.1, .12, 3, '#8A5A36', 0, 0, 0, { n: 10 }); const f = (c, y, d) => K.figura(s => { s.moveTo(-.9 * d, -.3); s.lineTo(.7 * d, -.3); s.lineTo(1.15 * d, 0); s.lineTo(.7 * d, .3); s.lineTo(-.9 * d, .3); s.closePath(); }, .14, c, .25 * d, y, .12, {}); f(VERDE, 2.7, 1); f('#F0A63A', 1.95, -1); }, 0, .05, 1.7, { firme: 1 });
      const P = [[-.9, 0, 1], [.15, 0, -1], [1.05, 0, 1], [-.3, .74, -1]], L = P.map(([x, y], i) => pz(() => caja3(0, 0, 0, .9, ['#D9A066', '#A9ABFF', '#E8C08A', '#FF93A4'][i]), x, .05 + y, 2.95, { firme: 1 }));
      return (t, k) => L.forEach((g, i) => { const [x, y, d] = P[i], q = suave(k); g.position.x = mez(x, d * (1.75 + (i > 1) * .95), q); g.position.y = mez(.05 + y, .05, q) + Math.abs(Math.sin(t * 2.4 + i * 1.3)) * .1 * (1 - k); g.rotation.y = Math.sin(t * 1.3 + i) * .3 * (1 - k); });
    },
    lupa: (pz, e) => {
      e.v ? pz(() => K.en(0, 0, 0, 0, () => K.camionM('#3D63C9', 0), 2.3), 0, .05, 2.3, { firme: 1, ry: .1 }) : pz(() => caja3(0, 0, 0, 2.2), 0, .05, 2, { firme: 1, ry: .2 }); const g = pz(() => { K.pon(new T.TorusGeometry(.85, .13, 12, 36), '#1E2026', 0, 0, 0); K.C(.11, .15, 1.3, '#8A4B2A', .6 + .46, -.6 - .46 - .65, 0, { n: 12, rz: .785 }); }, 0, 0, 0, { firme: 1 }), l = pz(() => K.C(.82, .82, .05, '#BFE6FF', 0, -.025, 0, { rx: Math.PI / 2, n: 32, luz: 1 }), 0, 0, 0); l.children.forEach(m => { m.material.transparent = true; m.material.opacity = .42; m.material.depthWrite = false; });
      return (t, k) => { const x = mez(-.3 + Math.sin(t * 1.1) * .95, 2.3, k), y = mez(1.75 + Math.sin(t * 2.2) * .28, 1.5, k); for (const q of [g, l]) { q.position.set(x, y, 3.3); q.rotation.set(-.55, 0, Math.sin(t) * .1 * (1 - k)); } };
    },
    perdido: (pz, e) => {
      const c = pz(() => e.v ? caja3(0, -.6, 0, 1.7) : K.conte(0, -.5, 0, '#7A68D8', 0, 2), 0, 2, 2.1, { firme: 1 }), D = [[-1.7, 2.9, .62], [1.75, 2.6, .78], [.2, 3.75, .7]].map(([x, y, s]) => { const m = new T.Sprite(new T.SpriteMaterial({ map: K.texto('?', '#1E2026', AMA), transparent: true })); m.scale.set(s, s, 1); m.position.set(x, y, 2.4); c.parent.add(m); return [m, y, s]; }), h = pz(() => { K.C(1.3, 1.3, .03, '#1E2026', 0, 0, 0, { n: 30 }); }, 0, .06, 2.1); h.children.forEach(m => { m.material.transparent = true; m.material.opacity = .25; });
      return (t, k) => { c.position.y = mez(1.9 + Math.sin(t * 1.7) * .22, .55, suave(k)); c.rotation.set(0, mez(.35 + t * .5 % 6.283, .1, suave(k)), Math.sin(t * 1.3) * .1 * (1 - k)); D.forEach(([m, y, s], i) => { m.position.y = y + Math.sin(t * 2 + i * 2) * .14; m.scale.setScalar(s * (1 - k) + .001); }); };
    },
    correo: (pz) => {
      const g = pz(() => { K.B(3.1, 2.05, .16, '#FFFDF6', 0, -1, 0, { r: .07 }); K.figura(s => { s.moveTo(-1.5, 1); s.lineTo(0, -.18); s.lineTo(1.5, 1); s.closePath(); }, .07, '#F1E3C4', 0, 0, .1); for (const d of [-1, 1]) K.B(1.92, .07, .05, '#D9C39A', d * .76, .38, .15, { rz: d * .665, r: .02 }); K.B(.46, .5, .04, '#A9ABFF', 1.1, -.88, .09, { r: .02 }); K.B(1.3, .1, .03, '#B9BEC9', -.6, -.55, .085, { r: .02 }); K.B(.9, .1, .03, '#B9BEC9', -.8, -.78, .085, { r: .02 }); }, 0, 1.6, 2.4, { firme: 1 }), s = pz(() => K.S(.34, '#FF4D5E', 0, 0, 0, { luz: 1, sz: .6 }), 0, 0, 0);
      return (t, k) => { const y = 1.6 + Math.sin(t * 1.8) * .16 * (1 - k), z = Math.sin(t * 1.1) * .07 * (1 - k); g.position.y = y; g.rotation.set(-.5, .08, z); s.visible = k < .5; s.position.set(1.5, y + 1, 2.1); s.scale.setScalar(1 + Math.sin(t * 5) * .12); };
    },
    huelga: (pz) => {
      const L = ['#FFC21F', '#E8535F', '#fff', '#83D2B6', '#FFC21F', '#A9ABFF'].map((c, i) => pz(() => { K.C(.06, .06, 1.7, '#8A5A36', 0, 0, 0, { n: 8 }); K.B(1.05, .74, .1, c, 0, 1.45, 0, { r: .06 }); K.Q(.7, .09, .03, '#1E2026', 0, 1.9, .06); K.Q(.5, .09, .03, '#1E2026', -.05, 1.68, .06); }, -2.5 + i * 1, .05, 2.5 + (i % 2) * .45, { firme: 1 })), v = pz(() => K.en(2.2, 0, 0, 0, () => valla(4.4)), -2.2, .7, 3.5); pz(() => { for (const x of [-2.2, 2.3]) { K.B(.36, .95, .36, GRIS, x, 0, 0); K.S(.17, '#FF4D5E', x, 1.1, 0, { luz: 1 }); } }, 0, .05, 3.45, { firme: 1 });
      return (t, k) => { L.forEach((g, i) => { g.rotation.z = Math.sin(t * 2.6 + i * 1.1) * .16 * (1 - k); g.position.y = .05 + Math.abs(Math.sin(t * 2.6 + i)) * .16 * (1 - k) - k * 2.6; g.visible = k < .97; }); v.rotation.z = k * 1.3; };
    },
    puente: (pz) => {
      const t0 = (w, x) => pz(() => { K.B(w, .18, 1.5, '#6B7285', 0, 0, 0); for (const k of [-.7, .7]) K.B(w, .34, .1, '#F4F1EA', 0, .12, k, { r: .03 }); for (let i = 0; i < w / .5; i++) K.Q(.26, .02, .07, AMA, -w / 2 + .3 + i * .5, .18, 0); }, x, .85, 2.3, { firme: 1 }); pz(() => { for (const x of [-2.9, -1.15, 1.15, 2.9]) K.B(.36, .85, 1.1, '#B9BEC9', x, 0, 0); }, 0, .05, 2.3, { firme: 1 }); t0(2.2, -2.05); t0(2.2, 2.05);
      const m = t0(1.9, 0), B2 = [-1.35, 1.35].map(x => pz(() => { K.en(0, 0, 0, Math.PI / 2, () => valla(1.4)); K.S(.15, '#FF8A1F', 0, .42, 0, { luz: 1 }); }, x, 1.25, 2.3));
      return (t, k) => { const q = suave(k); m.position.y = mez(2.5 + Math.sin(t * 1.5) * .12, .85, q); m.rotation.z = Math.sin(t * 1.2) * .06 * (1 - k); B2.forEach(g => { g.visible = k < .6; g.position.y = 1.25 + k * 2; }); };
    },
    nieve: (pz) => {
      const n = pz(() => nubes('#C9D6EA', NUBE), 0, 3.9, .2, { s: 1.2 }), c = pz(() => { for (let i = 0; i < 46; i++) K.S(.075 + (i % 3) * .02, '#fff', -2.5 + (i * 1.37 % 5), (i * .83 % 3), -.6 + (i * .61 % 2.6), { plano: 1, n: 0, luz: 1 }); }, 0, .3, .8), m = pz(() => { for (const [x, z, r] of [[-2.1, 2.3, .8], [-.7, 2.9, .62], [.8, 2.7, .85], [2.2, 2.1, .7], [-2.8, .9, .6], [2.9, .7, .6]]) K.S(r, '#F6FAFF', x, 0, z, { sy: .5 }); }, 0, 0, 0, { firme: 1 }), s = pz(sol3, 1.8, 4.1, -.4);
      return (t, k) => { n.scale.setScalar(1.2 * (1 - k) + .001); c.visible = k < .3; c.position.set(Math.sin(t) * .15, .5 - t * .7 % .6, .8); m.scale.y = mez(1, .25, k); s.scale.setScalar(k + .001); s.rotation.z = t * .3; };
    },
    sequia: (pz) => {
      pz(() => { for (const z of [-1, 1]) K.B(6, 1.15, .4, '#B9BEC9', 0, 0, z); for (const z of [-.72, .72]) for (let i = 0; i < 12; i++) K.Q(.06, 1, .03, '#8D95A6', -2.75 + i * .5, .1, z * 1.06); K.B(6, .06, 1.7, '#C99F6A', 0, .02, 0); for (let i = 0; i < 14; i++) K.Q(.5, .02, .05, '#8A6238', -2.6 + (i * 1.9 % 5.2), .08, -.6 + (i * .47 % 1.2), { ry: i * 1.3 }); for (const x of [-2.2, 2.2]) for (const z of [-1, 1]) K.B(.5, 1.5, .5, '#F4F1EA', x, 0, z); }, 0, .05, 2.35, { firme: 1 });
      const a = pz(() => K.B(5.9, .1, 1.6, '#3E93E8', 0, 0, 0, { r: .02 }), 0, .1, 2.35), b = pz(() => K.buque(0, 0, 0, 1.05, 3), 0, 0, 2.35, { firme: 1 });
      return (t, k) => { const y = mez(.14 + Math.sin(t * 1.6) * .015, .8, suave(k)); a.position.y = y; b.position.y = y - .08; b.rotation.x = mez(.13, 0, k); b.rotation.z = Math.sin(t * 1.3) * .02; b.position.x = k * .5; };
    },
    tarimas: (pz) => {
      const ta = (c, d) => { for (let i = 0; i < 6; i++) K.B(1.5, .1, .19, c, 0, .3, -.6 + i * .24, { r: .02 }); for (const z of [-.55, 0, .55]) K.B(1.5, .2, .16, d, 0, .09, z, { r: .02 }); for (let i = 0; i < 3; i++) K.B(.2, .09, 1.35, c, -.62 + i * .62, 0, 0, { r: .02 }); }, M = ['#D9A066', '#C98B54'], A2 = ['#4B7BE0', '#3D63C9'];
      const L = [[-1.9, 0, M], [-1.9, 1, A2], [0, 0, M], [0, 1, M], [0, 2, M], [1.9, 0, M], [1.9, 1, M]].map(([x, j, c], i) => pz(() => ta(...c), x, .05 + j * .43, 2.5, { firme: 1, ry: (i % 3 - 1) * .09 })), s = (c, l) => [[-1.9, 1.5], [0, 1.95], [1.9, 1.5]].map(([x, y]) => pz(() => { K.C(.42, .42, .12, c, 0, 0, 0, { n: 28, rx: .9, luz: 1 }); l(); }, x, y, 2.9)), r = s('#FF4D5E', () => { for (const a of [.785, -.785]) K.Q(.48, .1, .1, '#fff', 0, .02, .1, { rz: a, rx: -.65, luz: 1 }); }), v = s(VERDE, () => { K.Q(.24, .1, .1, '#fff', -.12, 0, .12, { rz: -.785, rx: -.65, luz: 1 }); K.Q(.42, .1, .1, '#fff', .08, .04, .12, { rz: .785, rx: -.65, luz: 1 }); });
      return (t, k) => { r.forEach((g, i) => { g.visible = i !== 0 && k < .5; g.position.y = [1.5, 1.95, 1.5][i] + Math.abs(Math.sin(t * 2.6 + i)) * .16; }); v.forEach((g, i) => { g.visible = i === 0 || k >= .5; g.scale.setScalar(1 + Math.sin(Math.max(0, k * 2 - 1) * Math.PI) * .2); }); L.forEach((g, i) => { g.rotation.z = i > 2 ? Math.sin(t * 2 + i) * .02 * (1 - k) : 0; }); };
    }
  };
  const dondeEs = (l) => X.CURSO.findIndex(u => u.place === l);
  const disco = (t, c, f, h = .034) => { const s = new T.Sprite(new T.SpriteMaterial({ map: K.texto(t, c, f), transparent: true, sizeAttenuation: false, depthTest: false })); s.scale.set(h, h, 1); return s; };
  const creaEscena = (kit) => {
    K = kit; T = kit.T; raizE = null; if (!X || kit.o.curso !== X.S.curso || kit.o.corto) return null; const h = fijo ? { e: fijo, n: hecho } : hoy(), e = h.e, i = dondeEs(e.l), n = K.n[i]; if (!n) return null;
    const g = new T.Group(), r = new T.Group(); K.ponEn(r, K.marco(n, .02)); r.scale.setScalar(K.k * 1.22); g.add(r);
    const pz = (f, x = 0, y = 0, z = 0, { ry = 0, s = 1, firme = 0 } = {}) => { const q = K.junta(f); q.position.set(x, y, z); q.rotation.set(0, ry, 0, 'YXZ'); q.scale.setScalar(s); q.children.forEach(m => { m.castShadow = !!firme; m.receiveShadow = !!firme; }); r.add(q); return q; };
    const mueve = ESC[e.e](pz, e); k3 = meta3 = h.n ? 1 : 0; t3 = .35; const ok = new T.Sprite(new T.SpriteMaterial({ map: K.texto('ok', '#fff', '#2FA57C'), transparent: true })); ok.position.set(0, 4.7, 1.2); r.add(ok);
    const pose = () => { mueve(t3, k3); const s = 1.15 * (k3 < 1 ? Math.min(1.15, Math.max(0, k3 * 1.9 - .7)) : 1); ok.visible = s > 0; ok.scale.set(s, s, 1); }; pose(); raizE = g;
    return { grupo: g, toques: [{ p: n.clone().multiplyScalar(K.RP).addScaledVector(new T.Vector3(0, 0, 1).transformDirection(K.marco(n)), K.k * 2.3).addScaledVector(n, K.k * 1.6), r: 38, al: () => { if (X.stage.hidden) va(); } }],
      cuadro: (dt, zoom) => { if (zoom > .3 && meta3 === k3) return false; t3 += dt; let v = false; if (k3 < meta3) { k3 = Math.min(1, k3 + dt / 1.3); v = true; } pose(); if (v && k3 === 1) setTimeout(() => PLANETA.refresca('evento')); return v; } };
  };
  // De lejos: una insignia en la esquina del número de su parada. Va chica y pegada para no tapar a las vecinas
  const creaSena = (kit) => {
    K = kit; T = kit.T; if (!X || kit.o.curso !== X.S.curso || kit.o.corto || fijo) return null; const h = hoy(), n = K.n[dondeEs(h.e.l)]; if (!n || h.n) return null; const g = new T.Group(), s = disco('!', '#fff', '#F0433A', .0185), p = n.clone().multiplyScalar(K.RP + K.k * .6); s.center.set(-.12, -1.1); s.renderOrder = 9; s.position.copy(p); g.add(s); let t = 0;
    return { grupo: g, cerca: false, toques: [{ p, s, r: 18, al: va }], cuadro: (dt, z) => { if (z > .5) { t += dt; s.center.y = -1.1 - Math.abs(Math.sin(t * 2.4)) * .2; } } };
  };
  const COLR = ['#FFD23F', '#FF7A45', '#B45CFF'];
  const punto = (q) => { let p = q; if (typeof q === 'string') p = PLANETA.SITIO[ev.c][q]; const a = p[0] * Math.PI / 180, b = p[1] * Math.PI / 180; return new T.Vector3(Math.cos(a) * Math.cos(b), Math.sin(a), -Math.cos(a) * Math.sin(b)); };
  const creaRuta = (kit) => {
    K = kit; T = kit.T; gRuta = null; if (!trazo || !ev || kit.o.curso !== X.S.curso) return null; const g = gRuta = new T.Group();
    const C2 = ev.o.map(o => { const c = new T.CatmullRomCurve3(o[4].map(punto)); return (t) => c.getPointAt(t).normalize(); }), largo = (f) => { let s = 0, a = f(0); for (let i = 1; i <= 24; i++) { const b = f(i / 24); s += a.angleTo(b); a = b; } return s; };
    C2.forEach((f, i) => { const on = trazo.i === i, otro = trazo.i >= 0 && !on, n = Math.max(6, Math.round(largo(f) * K.RP / (on ? .42 : .62))), alto = ev.o[i][5] === 'avion' ? 1.1 : 0; g.add(K.junta(() => { for (let j = 0; j <= n; j++) { const t = j / n, p = f(t).multiplyScalar(K.RP + .16 + Math.sin(t * Math.PI) * alto); K.S(on ? .19 : otro ? .075 : .12, COLR[i], p.x, p.y, p.z, { luz: 1, plano: 1 }); } })); const s = disco(String(i + 1), i === 2 ? '#fff' : '#1E2026', COLR[i], on ? .066 : .052), q = [.55, .5, .45][i]; s.position.copy(f(q)).multiplyScalar(K.RP + .5 + Math.sin(q * Math.PI) * alto); g.add(s); });
    let v = null; if (trazo.i >= 0) { const tipo = ev.o[trazo.i][5], f = C2[trazo.i], alto = tipo === 'avion' ? 1.1 : 0, M = { barco: K.barquito, avion: K.avion, tren }; v = K.junta(M[tipo]); v.scale.setScalar(tipo === 'tren' ? .5 : .78); g.add(v); trazo.pone = (t) => { const e = Math.min(.985, Math.max(.005, t)), p = f(e), a = f(Math.max(0, e - .012)), b = f(Math.min(1, e + .012)), x = b.sub(a); x.addScaledVector(p, -x.dot(p)).normalize(); const m = new T.Matrix4().makeBasis(x, p, x.clone().cross(p).normalize()); m.setPosition(p.clone().multiplyScalar(K.RP + .12 + Math.sin(e * Math.PI) * alto)); K.ponEn(v, m); }; trazo.pone(trazo.t); }
    return { grupo: g, cuadro: (dt) => { gira(dt); if (!trazo.va) return false; trazo.t = Math.min(1, trazo.t + dt / 2); trazo.pone(suave(trazo.t)); if (trazo.t === 1) trazo.va = 0; return true; } };
  };
  // La cámara de lejos mira hacia el centro de las rutas. El planeta no toca el giro mientras está lejos y sin foco
  const gira = (dt) => { const G = gRuta?.parent; if (!G || !trazo?.cen) return; const n = punto([Math.min(84, trazo.cen[0] + 24), trazo.cen[1]]), q = new T.Quaternion().setFromRotationMatrix(K.marco(n)).invert(); if (dt === null) G.quaternion.copy(q); else if (G.quaternion.angleTo(q) > .001) G.quaternion.slerp(q, 1 - Math.exp(-dt * 4)); G.children.forEach(s => { if (s.isSprite) s.material.opacity = 0; }); };
  const sinPines = (si) => { const G = (gRuta || raizE)?.parent; if (G) G.children.forEach(s => { if (s.isSprite) s.material.opacity = si ? 0 : 1; }); };
  const resuelve3 = () => { if (!raizE) return; if (quieto()) PLANETA.refresca('evento'); else meta3 = 1; }; // sin animación se vuelve a armar ya resuelto

  /* ---------- aviso en Ruta ---------- */
  const ic = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    caja: 'm3 7.500 9-4.500 9 4.500v9L12 21l-9-4.500zM3 7.500l9 4.500 9-4.500M12 12v9', papel: 'M6 3h9l4 4v14H6zM9.500 11h6M9.500 15h6M14.500 3v4.500H19', codigo: 'M9 4 7 20M17 4l-2 16M4 9h16M3.500 15h16', nube: 'M7 17a4 4 0 0 1-.5-8A5.500 5.500 0 0 1 17 8.500a4 4 0 0 1 .5 8M4 20.500h10M17 20.500h3', rayo: 'M13 2 5 13.500h6L10 22l9-12.500h-6.500z', balanza: 'M12 4v16M7 20h10M4 7h16M4 7l-2.500 6a3 3 0 0 0 5.500 0zM20 7l-3 6a3 3 0 0 0 5.500 0z', grua: 'M7 21V4M4 21h6M7 6h14M7 4 3.500 8M17 6v5M14.500 11h5v4h-5z', semaforo: 'M8 3h8v18H8zM12 7.500h.01M12 12h.01M12 16.500h.01', barco: 'M3 15h18l-2.500 5h-13zM6 15v-4h12v4M9 11V7h6v4M12 7V4', camion: 'M2.500 6h11v10h-11zM13.500 9.500H18l3.500 3.500v3h-8M6.500 16v.01M17 16v.01M6.500 19a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3zM17 19a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3z', libro: 'M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14', reloj: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M9.500 2.500h5', frio: 'M12 2.500v19M4 7l16 10M20 7 4 17M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500', ola: 'M2.500 9c3.200-4 6.300 3.500 9.500 0s6.300 3.500 9.500 0M2.500 16c3.200-4 6.300 3.500 9.500 0s6.300 3.500 9.500 0', candado: 'M5 11h14v9H5zM8 11V8a4 4 0 0 1 7.500-2', flechas: 'M4 7h15M15 3l4 4-4 4M20 17H5M9 13l-4 4 4 4', lupa: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500 21 21', duda: 'M8.500 8.500a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.200-1.500 2.800M12 19h.01', correo: 'M3 5h18v14H3zM3.500 6l8.500 7 8.500-7', gota: 'M12 3c4 5 6.500 7.800 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 10.800 8 8 12 3z', mano: 'M7 12V6a1.500 1.500 0 0 1 3 0V4.500a1.500 1.500 0 0 1 3 0V6a1.500 1.500 0 0 1 3 0v2a1.500 1.500 0 0 1 3 0v6a7 7 0 0 1-7 7c-3 0-4.500-1.500-6-4l-2.500-4a1.500 1.500 0 0 1 2.500-1.600zM10 6v5M13 6v5M16 8v3', puente: 'M2 15h20M6 20V6M18 20V6M6 6c2 5 10 5 12 0M2 11c2 0 3-2 4-5M22 11c-2 0-3-2-4-5', nieve: 'M12 2.500v19M4 7l16 10M20 7 4 17', sello: 'M9 3h6l-1 8h4a2 2 0 0 1 2 2v3H4v-3a2 2 0 0 1 2-2h4zM4 20h16'
  };
  const icono = (e) => ic(`<path d="${IC[e.i]}"/>`);
  const aviso = () => { const { e, n } = hoy(); dia = X.key(); return `<button class="ev-av ${n ? 'ya' : ''}" id="evb" aria-label="${n ? `Evento de hoy resuelto: ${esc(dos(e.t).at(-1))}. Mañana llega otro` : `Evento de hoy: ${esc(dos(e.t).at(-1))}`}"><i>${n ? X.ic.ok : icono(e)}</i><b>${n ? 'Mañana hay otro' : esc(e.av)}</b></button>`; };
  const conecta = () => { const b = $('#evb'); if (b) b.onclick = va; };
  const va = () => {
    if (salta) return; const { e, n } = hoy(), i = dondeEs(e.l), dentro = PLANETA.dentro; if (window.scrollY > 40) window.scrollTo({ top: 0 }); PLANETA.ve(i);
    const ya = PLANETA.estado.foco === i && !PLANETA.estado.raf, sin = !!$('.hero .mq.sin'); salta = setTimeout(() => { salta = 0; if (!X.stage.hidden || !$('#evb')) return; if (n) return sin ? abre({ ver: 1 }) : PLANETA.letrero(`<b>Resuelto: ${esc(dos(e.t).at(-1))}</b><small>Mañana llega otro. Toca para repasar este.</small>`, () => abre({ ver: 1 })); abre(); }, quieto() || ya || sin ? 30 : dentro ? 1900 : 850);
  };

  /* ---------- el reto ---------- */
  const dos = (t) => String(t).split('||'), ll = (t) => { const [a, b] = dos(t); return b ? `<span lang="en">${esc(a)}</span><small>${esc(b)}</small>` : esc(a); }, solo = (t) => { const [a, b] = dos(t); return b ? `<span lang="en">${esc(a)}</span>` : esc(a); };
  const pon = (c, pie, cls = '') => { $$('.body,.foot', stage).forEach(x => x.remove()); stage.insertAdjacentHTML('beforeend', `<div class="body evc ${cls}"><div>${c}</div></div><div class="foot evp"><div>${pie}</div></div>`); window.A.go($('.evc>div', stage), [{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240 }); $('h1,h2', stage)?.focus({ preventScroll: true }); };
  const btn = (t, no) => `<button class="btn" id="go" ${no ? 'disabled' : ''}>${t}</button>`;
  const pista = (t) => { const f = $('.evp>div', stage); $('.ev-pi', f)?.remove(); if (t) { f.insertAdjacentHTML('afterbegin', `<p class="ev-pi" role="status">${esc(t)}</p>`); window.A.go($('.ev-pi', f), [{ transform: 'translateY(12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240 }); } };
  const titulo = (t) => `<h1 class="ev-t" tabindex="-1">${ll(t)}</h1>`;
  const sabe = () => { const u = X.CURSO[ev.u]; return [0, 1, 2, 3, 4, 5].some(n => X.S.done[`${u.id}-${n}`]); }; // si ya pasó por esa unidad, el concepto sale cerrado
  const situacion = () => {
    const vio = sabe(), [n, t] = ev.r; pon(`${titulo(ev.t)}<p class="ev-p">${esc(ev.p)}</p><details class="ev-r" ${vio ? '' : 'open'}><summary>${X.ic.foco}<b>${vio ? 'Recuerda: ' : ''}${esc(n)}</b></summary><p>${esc(t)}</p></details><p class="mut ev-in">Es un caso inventado para practicar, no una noticia.</p>`, btn('Resolverlo')); $('#go').onclick = reto; $('#go').focus({ preventScroll: true });
  };
  const reto = () => { fallas = 0; pon(`<h2 class="ev-h" tabindex="-1">${ll(ev.h)}${ev.c === 'us' && X.canSay() ? X.sayBtn(dos(ev.h)[0], 0, 'en') : ''}</h2><details class="ev-c" open><summary>Leer el caso otra vez</summary><p>${esc(ev.p)}</p></details><div class="ev-z"></div>`, btn('Listo', 1), 'k-' + ev.k); TIPO[ev.k]($('.ev-z', stage), $('#go')); const b = $('.evc', stage); if (b.scrollHeight > b.clientHeight + 4) $('.ev-c', b).open = false; }; // el caso se queda a la vista si cabe; si no, se abre con un toque
  const falla = (t) => { fallas++; try { navigator.vibrate?.([30, 40, 30]); } catch { /* sin vibrador */ } if (fallas > 1) { fin(1, ev.mal); return true; } pista(t); window.A.sacude($('.ev-z', stage)); return false; };
  const bien = () => fin(fallas ? 2 : 3, ev.bien);
  const mezcla = (L) => { let m = X.mix(L.map((_, i) => i)); if (L.length > 1 && m.every((x, i) => x === i)) m = [...m.slice(1), m[0]]; return m; };
  const TIPO = {
    elige: (z) => { $('.evp', stage).hidden = true; z.innerHTML = `<div class="opts">${X.mix(ev.o.map((_, i) => i)).map(i => `<button class="opt" data-o="${i}">${ll(ev.o[i][0])}</button>`).join('')}</div>`; $$('.opt', z).forEach(b => { b.onclick = () => { const o = ev.o[+b.dataset.o], m = ev.o.find(x => x[2] === 2); fin(o[2] + 1, o[1], o[2] === 2 ? '' : solo(m[0])); }; }); },
    ruta: (z, go) => {
      go.textContent = 'Tomar esta ruta'; z.innerHTML = `<div class="opts">${ev.o.map((o, i) => `<button class="opt ev-ru" data-o="${i}" aria-pressed="false"><i style="background:${COLR[i]};color:${i === 2 ? '#fff' : '#1E2026'}">${i + 1}</i><span><b>${solo(o[0])}</b><small>${esc([dos(o[0])[1], dos(o[1]).at(-1)].filter(Boolean).join('. '))}</small></span></button>`).join('')}</div>`;
      trazo = { i: -1, t: .12, va: 0, cen: ev.cen }; lejos(true); PLANETA.refresca('evento-ruta'); if (quieto()) gira(null); let s = -1;
      $$('.opt', z).forEach(b => { b.onclick = () => { s = +b.dataset.o; $$('.opt', z).forEach(q => q.setAttribute('aria-pressed', q === b)); trazo = { ...trazo, i: s, t: .12, va: 0 }; PLANETA.refresca('evento-ruta'); if (quieto()) gira(null); go.disabled = false; }; });
      go.onclick = () => { go.disabled = true; $$('.opt', z).forEach(q => { q.disabled = true; }); const o = ev.o[s], m = ev.o.find(x => x[3] === 2), sig = () => { if (!ev || !go.isConnected) return; fin(o[3] + 1, o[2], o[3] === 2 ? '' : solo(m[0])); }; trazo.va = 1; trazo.t = 0; PLANETA.refresca('evento-ruta'); if (quieto() || $('.mq.sin', stage)) { trazo.t = .98; PLANETA.refresca('evento-ruta'); gira(null); tic = setTimeout(sig, 60); } else tic = setTimeout(sig, 2300); };
    },
    orden: (z, go) => {
      let L = []; const m = mezcla(ev.o); z.innerHTML = `<p class="ev-di">Tócalos en orden. Toca otra vez para quitar el número.</p><div class="opts">${m.map(i => `<button class="opt ev-or" data-o="${i}"><i></i><span>${ll(ev.o[i])}</span></button>`).join('')}</div>`;
      const pinta = () => { $$('.opt', z).forEach(b => { const n = L.indexOf(+b.dataset.o) + 1; $('i', b).textContent = n || ''; b.setAttribute('aria-pressed', !!n); }); go.disabled = L.length < ev.o.length; };
      $$('.opt', z).forEach(b => { b.onclick = () => { const i = +b.dataset.o; L = L.includes(i) ? L.filter(x => x !== i) : [...L, i]; if (L.length === 1) pista(); pinta(); }; }); pinta();
      go.onclick = () => { const j = L.findIndex((x, i) => x !== i); if (j < 0) return bien(); if (!falla(ev.pi)) { L = L.slice(0, j); pinta(); } };
    },
    mueve: (z, go) => {
      let i = 0; go.parentElement.parentElement.hidden = true; const m = X.mix(ev.o); z.innerHTML = `<div class="ev-mz"><button class="ev-ca"></button></div><p class="ev-di" role="status">Arrástrala, o toca a dónde va.</p><div class="ev-gs">${ev.g.map((g, k) => `<button class="ev-g" data-g="${k}"><b>${ll(g)}</b><span></span></button>`).join('')}</div>`;
      const c = $('.ev-ca', z), G = $$('.ev-g', z), d = $('.ev-di', z); c.tabIndex = -1; const pone = () => { c.innerHTML = ll(m[i][0]); c.style.transform = ''; window.A.go(c, [{ transform: 'translateY(-16px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240 }); };
      const suelta = (k) => {
        if (i >= m.length) return; const o = m[i]; d.textContent = o[2]; d.classList.toggle('no', k !== o[1]); if (k !== o[1]) { fallas++; c.style.transform = ''; try { navigator.vibrate?.(40); } catch { /* sin vibrador */ } return window.A.sacude(c); }
        $('span', G[k]).insertAdjacentHTML('beforeend', `<em>${solo(o[0])}</em>`); window.A.brinca(G[k]); if (++i < m.length) return pone(); c.parentElement.remove(); G.forEach(b => { b.disabled = true; }); $('.evp', stage).hidden = false; go.disabled = false; go.textContent = 'Ver qué pasó'; go.onclick = () => fin(fallas > 2 ? 1 : fallas ? 2 : 3, fallas > 2 ? ev.mal : ev.bien); go.focus({ preventScroll: true });
      };
      G.forEach(b => { b.onclick = () => suelta(+b.dataset.g); }); let p = null; const sobre = (x, y) => G.findIndex(b => { const r = b.getBoundingClientRect(); return x > r.left - 6 && x < r.right + 6 && y > r.top - 20; });
      c.onpointerdown = (e) => { if (p) return; p = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { c.setPointerCapture(e.pointerId); } catch { /* igual sirve */ } c.classList.add('va'); };
      c.onpointermove = (e) => { if (e.pointerId !== p?.id) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; c.style.transform = `translate(${dx}px,${dy}px) rotate(${Math.max(-8, Math.min(8, dx / 14))}deg)`; const k = sobre(e.clientX, e.clientY); G.forEach((b, j) => b.classList.toggle('en', j === k)); };
      c.onpointerup = c.onpointercancel = (e) => { if (e.pointerId !== p?.id) return; p = null; c.classList.remove('va'); G.forEach(b => b.classList.remove('en')); const k = e.type === 'pointerup' ? sobre(e.clientX, e.clientY) : -1; if (k >= 0) return suelta(k); const t = c.style.transform; c.style.transform = ''; if (t) window.A.go(c, [{ transform: t }, { transform: 'none' }], { duration: 260 }); }; pone();
    },
    reparte: (z, go) => {
      const V = ev.o.map(() => 0), un = (n) => `${n} ${ev.un[n === 1 ? 0 : 1]}`, queda = () => ev.n - V.reduce((a, b) => a + b, 0);
      z.innerHTML = `<div class="ev-bo"><b></b><span aria-hidden="true">${'<i></i>'.repeat(ev.n)}</span></div>${ev.o.map((o, i) => `<div class="ev-fi"><div><b>${ll(o[0])}</b><small>${esc(o[1])}</small></div><div class="ev-mm"><button data-i="${i}" data-d="-1" aria-label="Quitar a ${esc(dos(o[0]).at(-1))}">−</button><output>0</output><button data-i="${i}" data-d="1" aria-label="Dar a ${esc(dos(o[0]).at(-1))}">+</button></div></div>`).join('')}`;
      const pinta = () => { const q = queda(); $('.ev-bo b', z).textContent = q ? `Te ${q === 1 ? 'queda' : 'quedan'} ${un(q)}` : 'Ya repartiste todo'; $$('.ev-bo i', z).forEach((e, i) => e.classList.toggle('no', i >= q)); $$('output', z).forEach((e, i) => { e.textContent = V[i]; }); $$('.ev-mm button', z).forEach(b => { b.disabled = +b.dataset.d > 0 ? !q : !V[+b.dataset.i]; }); go.disabled = !!q; };
      $$('.ev-mm button', z).forEach(b => { b.onclick = () => { V[+b.dataset.i] += +b.dataset.d; pista(); pinta(); window.A.brinca($$('output', z)[+b.dataset.i]); }; }); pinta();
      go.onclick = () => { const j = ev.o.findIndex((o, i) => V[i] < o[2] || V[i] > o[3]); j < 0 ? bien() : falla(ev.o[j][4]); };
    },
    dato: (z, go) => {
      let s = -1; z.innerHTML = `<div class="ev-ta" role="group"><div class="ev-cab"><span></span>${ev.cab.map(c => `<b>${esc(c)}</b>`).join('')}</div>${ev.o.map(([c, a, b], i) => `<button data-o="${i}" aria-pressed="false"><small>${ll(c)}</small><b>${esc(a)}</b><b>${esc(b)}</b></button>`).join('')}</div>`;
      const B = $$('.ev-ta button', z); B.forEach(b => { b.onclick = () => { s = +b.dataset.o; pista(); B.forEach(q => q.setAttribute('aria-pressed', q === b)); go.disabled = false; }; }); go.onclick = () => ev.o[s][1] !== ev.o[s][2] ? bien() : falla(ev.pi);
    },
    marca: (z, go) => {
      const n = ev.o.filter(o => o[1]).length, S2 = new Set(); z.innerHTML = `<div class="opts">${X.mix(ev.o.map((_, i) => i)).map(i => `<button class="opt ev-ma" data-o="${i}" aria-pressed="false"><i>${X.ic.ok}</i><span>${ll(ev.o[i][0])}</span></button>`).join('')}</div>`; const B = $$('.opt', z), pinta = () => { B.forEach(b => b.setAttribute('aria-pressed', S2.has(+b.dataset.o))); go.disabled = S2.size !== n; go.textContent = S2.size > n ? `Marca solo ${n}` : 'Listo'; };
      B.forEach(b => { b.onclick = () => { const i = +b.dataset.o; S2.has(i) ? S2.delete(i) : S2.add(i); pista(); pinta(); }; }); go.onclick = () => { const j = [...S2].find(i => !ev.o[i][1]); if (j === undefined) return bien(); if (!falla(`${dos(ev.o[j][0]).at(-1)}: ${ev.o[j][2].charAt(0).toLowerCase()}${ev.o[j][2].slice(1)}`)) { S2.delete(j); pinta(); } };
    },
    ajusta: (z, go) => {
      const ve = ev.ve || (v => `${ev.un.startsWith('dólares') ? '$' : ''}${v}`); z.innerHTML = `<div class="ev-aj"><output><b></b>${ev.ve ? '' : `<small>${esc(ev.un)}</small>`}</output><div class="ev-ra"><button data-d="-1" aria-label="Menos">−</button><input type="range" min="${ev.min}" max="${ev.max}" step="${ev.paso}" value="${ev.de}" aria-label="${esc(ev.un)}"><button data-d="1" aria-label="Más">+</button></div><p class="ev-le" role="status"></p></div>`;
      const r = $('input', z), pinta = () => { const v = +r.value; $('output b', z).textContent = ve(v); $('.ev-le', z).textContent = ev.lee(v); r.style.setProperty('--p', (v - ev.min) / (ev.max - ev.min) * 100 + '%'); r.setAttribute('aria-valuetext', `${ve(v)} ${ev.ve ? '' : ev.un}`); }; r.oninput = () => { pista(); go.disabled = false; pinta(); }; $$('.ev-ra button', z).forEach(b => { b.onclick = () => { r.value = +r.value + b.dataset.d * ev.paso; r.oninput(); }; }); pinta();
      go.onclick = () => { const v = +r.value; v < ev.ok[0] ? falla(ev.bajo) : v > ev.ok[1] ? falla(ev.alto) : bien(); };
    },
    dia: (z, go) => {
      let s = 0; const [n, d0] = ev.mes, M = Object.fromEntries(ev.marca); z.innerHTML = `<div class="ev-me" role="group" aria-label="Calendario">${[...'LMMJVSD'].map(l => `<small>${l}</small>`).join('')}${'<span></span>'.repeat(d0)}${[...Array(n)].map((_, i) => `<button data-o="${i + 1}" class="${(i + d0) % 7 > 4 ? 'fin2' : ''} ${M[i + 1] ? 'mar' : ''}" aria-pressed="false" aria-label="${['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'][(i + d0) % 7]} ${i + 1}${M[i + 1] ? ', ' + M[i + 1] : ''}">${i + 1}</button>`).join('')}</div><p class="ev-di"><i></i>${ev.marca.map(([d, t]) => `${esc(t)}: día ${d}`).join('. ')}</p>`;
      const B = $$('.ev-me button', z); B.forEach(b => { b.onclick = () => { s = +b.dataset.o; pista(); B.forEach(q => q.setAttribute('aria-pressed', q === b)); go.disabled = false; }; }); go.onclick = () => ev.ok.includes(s) ? bien() : falla(s < ev.ok[0] ? ev.bajo : ev.alto);
    },
    frase: (z, go) => { let s = -1; z.innerHTML = `<div class="ev-fr">${ev.o.map((o, i) => `<button data-o="${i}" aria-pressed="false">${ll(o)}</button>`).join('')}</div>`; const B = $$('.ev-fr button', z); B.forEach(b => { b.onclick = () => { s = +b.dataset.o; pista(); B.forEach(q => q.setAttribute('aria-pressed', q === b)); go.disabled = false; }; }); go.onclick = () => s === ev.a ? bien() : falla(ev.pi); }
  };
  const lejos = (si) => { const z = $('.mq-z', stage); if (z && (z.getAttribute('aria-pressed') === 'true') !== si) z.click(); };
  const cierraRuta = () => { if (!trazo) return; trazo = null; lejos(false); PLANETA.refresca('evento-ruta'); PLANETA.ve(dondeEs(ev.l)); };

  /* ---------- final: qué pasó, por qué y cuándo llega el siguiente ---------- */
  const fin = (nivel, paso, mejor = '', repaso = false) => {
    X.calla(); clearTimeout(tic); const S = X.S, k = dia, nuevo = !prueba && !repaso && !S.ev?.h?.[k + ev.c]; let xp = 0; hecho = nivel; X.R.over = true;
    if (nuevo) { xp = PTS[nivel]; S.ev = suma(S.ev, k, ev.c, ev.id, nivel, X.plus(-1, new Date(k + 'T12:00'))); X.earn(xp); } if (prueba) xp = PTS[nivel];
    const d = de(), n = prueba ? Math.max(1, d.n || 0) : d.n || 1;
    const pinta = () => pon(`<div class="ev-ca1">${window.D.cara(nivel > 2 ? 'wow' : nivel > 1 ? 'ok' : 'piensa')}<div><h1 class="ev-t" tabindex="-1">${repaso ? ll(ev.t) : nivel > 2 ? 'Bien resuelto' : nivel > 1 ? 'Resuelto' : 'No era por ahí, y ya sabes por qué'}</h1></div></div><p class="ev-p" role="status">${esc(paso)}</p>${mejor ? `<p class="ev-mj"><b>${nivel > 1 ? 'Lo que más convenía' : 'Mejor así'}</b>${mejor}</p>` : ''}<div class="ev-q"><b>Por qué</b><p>${esc(ev.q)}</p></div>
      ${repaso ? '' : `<div class="nums"><div><b>+${xp}</b><span>puntos</span></div><div><b>${S.streak}</b><span>${S.streak === 1 ? 'día' : 'días'} de racha</span></div><div><b>${n}</b><span>${n === 1 ? 'evento resuelto' : 'eventos resueltos'}</span></div></div>`}<p class="mut ev-in">${prueba ? 'Es una prueba: no se guarda.' : `Mañana llega otro evento.${d.r > 1 ? ` Llevas ${d.r} días seguidos.` : ''}`}</p>`, btn('Listo'), 'ev-fin');
    cierraRuta(); pinta(); $('#go').onclick = X.quit; $('#go').focus({ preventScroll: true }); resuelve3(); if (repaso) return; X.ding?.(nivel > 1); window.A.escalon($$('.ev-fin>div>*', stage), 50); window.A.brinca($('.ev-ca1 .bot', stage)); const b = $('.nums b', stage); window.A.cuenta(b, 0, xp, '', '+'); if (nivel > 2) window.A.lluvia(stage, 18);
  };
  const pop = () => { if (!X.R?.evento) return; if (!$('#sheet').hidden) { X.closeSheet(); history.pushState({ ev: 1 }, ''); } else X.quit(); };
  const abre = ({ id, ver } = {}) => {
    prueba = !!id; dia = X.key(); const h = hoy(); ev = fijo = id ? E.find(e => e.id === id) : h.e; hecho = ver || (!id && h.n) ? h.n || 1 : 0; trazo = null; const i = dondeEs(ev.l);
    X.views.evento = () => {
      stage.onpointermove = stage.onpointerup = stage.onpointercancel = null; X.R.evento = 1; X.R.lock = true; stage.innerHTML = `<div class="evm">${PLANETA.pinta({ ...X.mapa(), cerca: 1 })}<button id="close" aria-label="Salir">${X.ic.x}</button></div>`; $('#close').onclick = X.quit;
      PLANETA.usa($('.evm', stage), { ir() { }, toca() { }, rotulo: () => '' }).then(() => { if (!ev || !$('.evm', stage)) return; if ($('.mq.sin', stage)) return $('.evm', stage).classList.add('sin'); PLANETA.prueba(i); PLANETA.refresca('evento'); PLANETA.refresca('evento-seña'); });
      const o = ev.o?.find?.(x => x[2] === 2 || x[3] === 2); hecho ? fin(hecho, ev.bien || (ev.k === 'ruta' ? o[2] : o[1]), '', true) : situacion();
    };
    X.start({ q: [{ k: 'evento' }], log: [], mudo: true, stop: () => { clearTimeout(tic); sinPines(false); trazo = null; ev = fijo = null; hecho = 0; PLANETA.refresca('evento-ruta'); PLANETA.refresca('evento'); PLANETA.refresca('evento-seña'); removeEventListener('popstate', pop); if (history.state?.ev) history.back(); } });
    history.pushState({ ev: 1 }, ''); addEventListener('popstate', pop);
  };
  // Modo de prueba: lista para abrir cualquiera
  const menu = () => { const h = hoy(); X.sheet(`<div><h2>Eventos del día</h2><p>Hoy toca: ${esc(dos(h.e.t).at(-1))}. Abrir uno desde aquí no lo guarda.</p></div><div class="opts">${lista(X.S.curso).map(e => `<button class="opt" data-ev="${e.id}"><b>${esc(dos(e.t).at(-1))}</b><small style="display:block">${esc(e.l)}, ${e.k}</small></button>`).join('')}</div><button class="btn sec" id="evz">Borrar el de hoy</button>`); $$('[data-ev]').forEach(b => { b.onclick = () => { X.closeSheet(); abre({ id: b.dataset.ev }); }; }); $('#evz').onclick = () => { if (X.S.ev?.h) { delete X.S.ev.h[X.key() + X.S.curso]; X.save(); } X.closeSheet(); PLANETA.refresca('evento'); PLANETA.refresca('evento-seña'); X.render(); }; };
  const usa = (x) => {
    X = x; ({ $, $$, esc, stage } = x); PLANETA.extra({ id: 'evento', crea: creaEscena }); PLANETA.extra({ id: 'evento-seña', crea: creaSena }); PLANETA.extra({ id: 'evento-ruta', crea: creaRuta });
    document.addEventListener('visibilitychange', () => { if (document.hidden || !dia || dia === X.key() || !X.stage.hidden) return; const b = $('#evb'); if (b) { b.outerHTML = aviso(); conecta(); PLANETA.refresca('evento'); PLANETA.refresca('evento-seña'); } }); // pasó la medianoche con la app abierta
  };
  return { usa, lugar: () => { const { e, n } = hoy(); return n ? -1 : dondeEs(e.l); }, aviso, conecta, abre, menu, une, hoy: () => hoy(), get estado() { return { k: k3, de: ev?.id }; }, logica: { toca, baraja, numero, suma, une, lista }, ESC, IC };
})();
