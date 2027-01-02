/* Cuarto de cerca: Bomba de diésel, pasaporte y caja de cargas. Se ponen con CUARTO.cosa (js/cuarto.js).
   Cada objeto pinta todo lo suyo (letras, veta, papel) en un solo lienzo y lo pega con calcas: así sale en pocas llamadas. */
(() => {
  const PI = Math.PI, ORO = '#F0B93C', LATON = '#D9A441', CREMA = '#F8F2E4', CROMO = '#DDE2EA', FIERRO = '#39404F', TINTA = '#3A2306';
  const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, lim = (n, a, b) => Math.max(a, Math.min(b, n));
  const L8 = (p, px) => `${p} ${px}px Urbanist, "Avenir Next", system-ui, sans-serif`;

  /* ---------- herramientas ---------- */
  // geometría puesta en su lugar
  const pon = (T, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(s, s, s)));
  // su uv de 0 a 1 pasa al recuadro [x, y, w, h] del lienzo de px por px
  const PX = 1024, uv = (g, [x, y, w, h]) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x + u.getX(i) * w) / PX, 1 - (y + (1 - u.getY(i)) * h) / PX); return g; };
  const cuad = (T, w, h, r, ...p) => pon(T, uv(new T.PlaneGeometry(w, h), r), ...p);
  // malla propia con lienzo: K.letra hace la textura y aquí se le cambia el plano por la geometría que toque
  const calca = (K, gs, pintor, mat) => {
    const { T } = K, M = T.Mesh, g = T.mergeGeometries(gs); let e; gs.forEach(x => x.dispose());
    T.Mesh = function (g0, m) { g0.dispose(); Object.assign(m, mat); e = new M(g, m); e.receiveShadow = true; return e; };
    try { K.letra(1, 1, 0, 0, Object.assign(pintor, { px: PX })); } finally { T.Mesh = M; } return e;
  };
  // otra malla con el mismo lienzo, para lo que se mueve o brilla distinto
  const hija = (K, e, gs, mat, nombre) => { const { T } = K, m = e.material.clone(); Object.assign(m, mat); const h = new T.Mesh(T.mergeGeometries(gs), m); gs.forEach(x => x.dispose()); h.name = nombre; h.receiveShadow = true; e.add(h); return h; };
  const busca = (g, n) => g.userData[n] ||= g.getObjectByName(n);
  const V = (K, L) => L.map(p => new K.T.Vector3(p[0], p[1], p[2] || 0));
  const tubo = (K, L, r, c, e = {}) => K.pon(new K.T.TubeGeometry(new K.T.CatmullRomCurve3(V(K, L)), e.t || 16, r, e.n || 8), c, 0, 0, 0, e);
  const torno = (K, L, c, x, y, z, e = {}) => K.pon(new K.T.LatheGeometry(L.map(p => new K.T.Vector2(...p)), e.n || 32), c, x, y, z, e);
  // caja con filo, más ligera que K.B
  const caja = (K, w, h, d, c, x, y, z, e = {}) => K.pon(new K.T.RoundedBoxGeometry(w, h, d, e.q || 1, Math.min(e.r ?? .008, w / 2.1, h / 2.1, d / 2.1)), c, x, y + h / 2, z, e);
  const bola = (K, q, c, x, y, z, e = {}) => K.pon(new K.T.SphereGeometry(q, e.n || 14, 9), c, x, y, z, { m: 'c', ...e });
  const tornillo = (K, x, y, z, r = .009, e = {}) => { K.C(r * .8, r, .006, e.c || LATON, x, y - .003, z, { rx: PI / 2, n: 10, m: 'c' }); K.Q(r * 1.3, r * .28, .002, '#6B4A14', x, y - r * .14, z + .003, { rz: (x * 37 + y * 91) % 3 }); };
  const veta = (g, x, y, w, h, n, s, a = 1) => { const r = azar(s); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.lineCap = 'round';
    for (let i = 0; i < n; i++) { const q = y + r() * h, b = (r() - .5) * h * .22, k = r(); g.strokeStyle = k < .7 ? `rgba(84,44,14,${(.1 + r() * .24) * a})` : `rgba(255,232,188,${(.12 + r() * .22) * a})`; g.lineWidth = .8 + r() * 2.2; const x0 = x + r() * w * .7 - w * .15, l = w * (.25 + r() * .7); g.beginPath(); g.moveTo(x0, q); g.bezierCurveTo(x0 + l * .33, q + b, x0 + l * .66, q - b, x0 + l, q + b * .3); g.stroke(); }
    for (let i = 0, m = Math.max(1, n / 45 | 0); i < m; i++) { const cx = x + w * (.1 + r() * .8), cy = y + h * (.25 + r() * .5), q = Math.min(h * .12, 13) * (.7 + r() * .6); for (let j = 3; j; j--) { g.strokeStyle = `rgba(84,44,14,${.24 * a})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(cx, cy, q * j * 1.1, q * j * .55, 0, 0, 7); g.stroke(); } g.fillStyle = `rgba(74,36,12,${.6 * a})`; g.beginPath(); g.ellipse(cx, cy, q * .8, q * .5, 0, 0, 7); g.fill(); } g.restore(); };
  const letras = (g, t, x, y, px, c, p = 800, w = 0) => { g.font = L8(p, px); g.textAlign = 'center'; g.textBaseline = 'middle'; if (w) while (g.measureText(t).width > w && px > 8) g.font = L8(p, px -= 2); g.fillStyle = c; g.fillText(t, x, y); };
  const infinito = (g, x, y, e, c, l) => { g.save(); g.translate(x, y); g.scale(e, e); g.strokeStyle = c; g.lineWidth = l; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-13, -17, -23, -24, -35, -24); g.arc(-35, 0, 24, -PI / 2, PI / 2, true); g.bezierCurveTo(-23, 24, -13, 17, 0, 0); g.bezierCurveTo(13, -17, 23, -24, 35, -24); g.arc(35, 0, 24, -PI / 2, PI / 2); g.bezierCurveTo(23, 24, 13, 17, 0, 0); g.stroke(); g.restore(); };

  /* ---------- la bomba de diésel ---------- */
  const Y0 = .968, ALT = .36, RV = .146, nivel = (D) => D.pre ? .318 : D.litros * .0615;
  const aguja = (v) => (222 - 264 * v / 5) * PI / 180;
  const pintaTanque = (D) => (g) => {
    const c = 200;
    // carátula
    g.fillStyle = '#FFFBF0'; g.beginPath(); g.arc(c, c, 200, 0, 7); g.fill(); g.strokeStyle = 'rgba(120,90,40,.28)'; g.lineWidth = 10; g.beginPath(); g.arc(c, c, 194, 0, 7); g.stroke();
    g.lineWidth = 20; const A = (v) => -aguja(v); g.strokeStyle = '#EDE3CD'; g.beginPath(); g.arc(c, c, 160, A(0), A(5)); g.stroke(); g.strokeStyle = D.pre ? '#F0B429' : '#3FAE86'; g.beginPath(); g.arc(c, c, 160, A(D.pre ? 0 : 1), A(5)); g.stroke(); if (!D.pre) { g.strokeStyle = '#E8535F'; g.beginPath(); g.arc(c, c, 160, A(0), A(1)); g.stroke(); }
    for (let i = 0; i <= 25; i++) { const a = A(i / 5), m = i % 5 === 0; g.strokeStyle = TINTA; g.lineWidth = m ? 7 : 3; g.beginPath(); g.moveTo(c + Math.cos(a) * (m ? 138 : 150), c + Math.sin(a) * (m ? 138 : 150)); g.lineTo(c + Math.cos(a) * 172, c + Math.sin(a) * 172); g.stroke(); if (m && !D.pre) letras(g, i / 5, c + Math.cos(a) * 108, c + Math.sin(a) * 108 + 3, 46, TINTA, 900); }
    if (D.pre) infinito(g, c, 292, .95, '#B4780F', 13); else letras(g, 'LITROS', c, 318, 30, '#8A6A3C', 800);
    // rodillos: dos cifras, con la anterior y la siguiente asomando, y la L de litros
    const n = [0, D.litros]; for (let i = 0; i < 3; i++) { const x = 420 + i * 110, q = g.createLinearGradient(0, 0, 0, 300), f = i === 2 ? ['#8E2433', '#D8404F'] : ['#15171D', '#343A48']; q.addColorStop(0, f[0]); q.addColorStop(.5, f[1]); q.addColorStop(1, f[0]); g.fillStyle = q; g.fillRect(x, 0, 100, 300); for (let k = -1; k < 2; k++) i < 2 ? letras(g, (n[i] + k + 10) % 10, x + 50, 156 + k * 100, 92, '#FFF6E0', 800) : k || letras(g, 'L', x + 50, 156, 86, '#FFF6E0', 900); }
    { const q = g.createLinearGradient(0, 0, 0, 200); q.addColorStop(0, '#15171D'); q.addColorStop(.5, '#3A3120'); q.addColorStop(1, '#15171D'); g.fillStyle = q; g.fillRect(760, 0, 264, 200); infinito(g, 892, 100, 1.05, '#FFD25E', 14); }
    // placa de esmalte
    { const x = 420, y = 320; g.fillStyle = D.pre ? '#2A2117' : CREMA; g.beginPath(); g.roundRect(x, y, 600, 260, 34); g.fill(); g.strokeStyle = D.pre ? '#F0B93C' : '#B2384A'; g.lineWidth = 9; g.beginPath(); g.roundRect(x + 20, y + 20, 560, 220, 22); g.stroke(); letras(g, 'DIÉSEL', x + 300, y + 138, 148, D.pre ? '#FFD25E' : '#B2384A', 900, 510); }
    // vidrio: casi nada de color, dos brillos largos y la escala pintada al frente
    { const x = 0, y = 600, w = 720, h = 220, r = (a, b, k) => { g.fillStyle = `rgba(255,255,255,${k})`; g.fillRect(x + w * a, y, w * (b - a), h); }; g.fillStyle = 'rgba(190,225,240,.09)'; g.fillRect(x, y, w, h); r(.375, .4, .42); r(.408, .415, .3); r(.625, .632, .28); r(.1, .13, .3); r(.87, .9, .3);
      for (let i = 0; i <= 10; i++) { const q = y + h - (i * .03075 - .002) / ALT * h, m = i % 2 === 0; g.fillStyle = '#FFFDF4'; g.fillRect(x + w * .5 - (m ? 30 : 16), q - (m ? 2.5 : 1.5), m ? 60 : 32, m ? 5 : 3); if (m && i) { g.lineWidth = 7; g.strokeStyle = 'rgba(58,35,6,.75)'; g.lineJoin = 'round'; g.font = L8(900, 32); g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(i / 2, x + w * .5 + 50, q + 2); letras(g, i / 2, x + w * .5 + 50, q + 2, 32, '#FFFDF4', 900); } } }
    // diésel: el cuerpo, su espejo y el flotador
    { const q = g.createLinearGradient(0, 600, 0, 820); q.addColorStop(0, '#FFC23A'); q.addColorStop(.12, '#F2A01C'); q.addColorStop(1, '#C26A0B'); g.fillStyle = q; g.fillRect(740, 600, 130, 220); const e = g.createRadialGradient(950, 670, 8, 950, 670, 70); e.addColorStop(0, '#FFD873'); e.addColorStop(.8, '#FFC544'); e.addColorStop(1, '#FFE7A6'); g.fillStyle = e; g.fillRect(880, 600, 144, 144); g.fillStyle = '#E8535F'; g.fillRect(880, 750, 70, 35); g.fillStyle = '#FFF8EA'; g.fillRect(880, 785, 70, 35); }
    // letrero de vacío
    { g.fillStyle = '#FFF8EA'; g.beginPath(); g.roundRect(0, 830, 340, 190, 20); g.fill(); g.strokeStyle = '#B2384A'; g.lineWidth = 6; g.beginPath(); g.roundRect(12, 842, 316, 166, 12); g.stroke(); letras(g, 'VACÍO', 170, 898, 74, '#B2384A', 900); letras(g, 'Mañana se llena', 170, 962, 34, TINTA, 700, 290); }
  };
  const tanque = {
    v: (D) => [D.litros, D.pre], f: [0, .78, 0, 1.06, 1.74], h: [.9, 1.58, .62, .79],
    arma(K, D) {
      const { T } = K, p = D.pre, c = p ? '#F0B43A' : '#E2505C', cm = 'p', o = p ? '#8A5A14' : '#A83445', cla = p ? '#FFF3D2' : CREMA, oro = p ? '#FFD25E' : ORO, ZF = .18;
      // base con escalón y anclas
      caja(K, .66, .05, .5, FIERRO, 0, 0, 0, { r: .01 }); caja(K, .57, .045, .42, o, 0, .05, 0, { r: .012, m: 'p' });
      for (const x of [-1, 1]) for (const z of [-1, 1]) { K.C(.021, .021, .006, CROMO, x * .297, .05, z * .222, { n: 16, m: 'c' }); K.C(.013, .013, .014, oro, x * .297, .056, z * .222, { n: 6, m: 'c' }); }
      // gabinete, listones de latón y tapa de crema
      K.B(.5, .775, .36, c, 0, .09, 0, { r: .045, m: cm }); caja(K, .512, .016, .372, oro, 0, .402, 0, { r: .006, m: 'c' }); caja(K, .512, .014, .372, oro, 0, .116, 0, { r: .005, m: 'c' });
      K.B(.54, .06, .4, cla, 0, .858, 0, { r: .026, m: 'p' }); caja(K, .508, .012, .368, oro, 0, .849, 0, { r: .005, m: 'c' });
      caja(K, .42, .4, .014, cla, 0, .438, ZF, { r: .006, q: 2, m: 'p' }); for (const x of [-1, 1]) for (const y of [.46, .816]) tornillo(K, x * .19, y, ZF + .01);
      // carátula
      const yc = .69, zc = ZF + .016; K.C(.128, .134, .02, o, 0, yc - .01, ZF + .008, { rx: PI / 2, n: 48, m: 'p' }); K.pon(new T.TorusGeometry(.124, .0115, 8, 40), oro, 0, yc, ZF + .022, { m: 'c' });
      { const a = aguja(p ? 5 : D.litros), q = new T.Shape(); q.moveTo(-.024, -.0065); q.lineTo(.054, -.0012); q.lineTo(.054, .0012); q.lineTo(-.024, .0065); q.closePath(); K.pon(new T.ExtrudeGeometry(q, { depth: .003, bevelEnabled: false }), p ? '#2A2117' : '#D2333F', 0, yc, zc + .01, { rz: a, m: 'p' }); K.C(.0135, .016, .01, oro, 0, yc - .005, zc + .012, { rx: PI / 2, n: 20, m: 'c' }); }
      // contador: marco grueso y rodillos adentro
      const yr = .5, zr = ZF + .007; K.Q(.212, .058, .003, '#15171D', 0, yr - .029, zr); for (const s of [-1, 1]) { caja(K, .236, .014, .036, oro, 0, yr + s * .034 - .007, zr + .014, { r: .005, m: 'c' }); caja(K, .014, .082, .036, oro, s * .111, yr - .041, zr + .014, { r: .005, m: 'c' }); }
      const gs = []; gs.push(pon(T, uv(new T.CircleGeometry(.122, 48), [0, 0, 400, 400]), 0, yc, ZF + .0215));
      // los rodillos van acostados: se hacen a mano para que la cifra quede derecha
      const rod = (x, w, r, ab) => { const g = new T.PlaneGeometry(w, 1, 1, 12), a = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < a.count; i++) { const t = a.getY(i) * ab; a.setXYZ(i, a.getX(i), Math.sin(t) * .055, Math.cos(t) * .055); n.setXYZ(i, 0, Math.sin(t), Math.cos(t)); } gs.push(pon(T, uv(g, r), x, yr, zr - .03)); };
      if (p) rod(0, .2, [760, 20, 264, 160], 1.24); else for (let i = 0; i < 3; i++) rod((i - 1) * .067, .064, [420 + i * 110, 66, 100, 168], 1.24);
      // placa, o el letrero colgado cuando está vacía
      if (p || D.litros) { caja(K, .356, .172, .012, oro, 0, .172, ZF, { r: .005, q: 2, m: 'c' }); gs.push(cuad(T, .34, .15, [420, 320, 600, 260], 0, .258, ZF + .0095)); for (const x of [-1, 1]) for (const y of [.181, .335]) tornillo(K, x * .168, y, ZF + .008, .006); }
      else { K.C(.008, .008, .03, oro, 0, .375, ZF + .012, { rx: PI / 2, n: 14, m: 'c' }); bola(K, .009, oro, 0, .39, ZF + .03); for (const s of [-1, 1]) tubo(K, [[0, .396, ZF + .02], [s * .06, .353, ZF + .02], [s * .115, .315, ZF + .018]], .0028, '#8A6A3C', { t: 3, n: 5 }); caja(K, .3, .174, .012, '#C98B54', 0, .15, ZF + .014, { r: .005, m: 'p' }); gs.push(cuad(T, .284, .159, [0, 830, 340, 190], 0, .237, ZF + .0235)); for (const s of [-1, 1]) tornillo(K, s * .115, .313, ZF + .024, .005); }
      // costado izquierdo: rejilla; atrás: puerta con chapa
      K.en(-.25, 0, 0, -PI / 2, () => { caja(K, .24, .2, .01, o, 0, .16, 0, { r: .004, m: 'p' }); for (let i = 0; i < 6; i++) caja(K, .19, .012, .014, c, 0, .18 + i * .027, .006, { r: .004, rx: .5, m: cm }); for (const x of [-1, 1]) for (const y of [.172, .348]) tornillo(K, x * .109, y, .007, .006); caja(K, .24, .34, .008, c, 0, .47, 0, { r: .003, m: cm }); K.C(.02, .02, .01, oro, .09, .64, .006, { rx: PI / 2, n: 20, m: 'c' }); K.Q(.004, .016, .003, '#2A2117', .09, .637, .0115); });
      K.en(0, 0, -ZF, PI, () => { caja(K, .36, .62, .01, o, 0, .15, 0, { r: .004, m: 'p' }); for (const x of [-1, 1]) for (const y of [.18, .74]) tornillo(K, x * .155, y, .007, .007); });
      // mirilla: collares, varillas, tubo de adentro y cúpula
      torno(K, [[.19, 0], [.19, .012], [.178, .02], [.17, .034], [.17, .05], [.152, .05]], oro, 0, .916, 0, { n: 40, m: 'c' }); K.C(.15, .15, .01, '#4B4231', 0, .955, 0, { n: 40 });
      torno(K, [[.15, 0], [.17, 0], [.176, .012], [.176, .03], [.192, .036], [.192, .05]], oro, 0, Y0 + ALT - .004, 0, { n: 40, m: 'c' });
      for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, x = Math.cos(a) * .166, z = Math.sin(a) * .166; K.C(.0062, .0062, ALT + .01, oro, x, .96, z, { n: 10, m: 'c' }); for (const y of [.966, Y0 + ALT - .016]) K.C(.0105, .0105, .012, oro, x, y, z, { n: 12, m: 'c' }); }
      K.C(.011, .011, ALT, CROMO, 0, .962, 0, { n: 14, m: 'c' });
      const yt = Y0 + ALT + .044; torno(K, [[.196, 0], ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [.2 * Math.cos(i * PI / 18), .01 + .112 * Math.sin(i * PI / 18)])], c, 0, yt, 0, { n: 44, m: p ? 'c' : 'p' }); K.pon(new T.TorusGeometry(.199, .0055, 6, 44), oro, 0, yt + .008, 0, { rx: PI / 2, m: 'c' });
      torno(K, [[.03, 0], [.03, .008], [.014, .016], [.011, .026], [.02, .036], [.0245, .048], [.02, .061], [.008, .071], [0, .073]], oro, 0, yt + .115, 0, { n: 18, m: 'c' });
      // funda, pistola y manguera al costado derecho
      const pis = p ? '#2A2F3C' : '#3D63C9'; caja(K, .016, .2, .1, o, .254, .5, .02, { r: .006, q: 2, m: 'p' }); for (const y of [.515, .685]) K.C(.008, .008, .006, oro, .264, y - .003, .02, { rz: PI / 2, n: 12, m: 'c' }); for (const y of [.53, .59]) caja(K, .04, .014, .05, oro, .276, y, .038, { r: .004, m: 'c' });
      K.en(.258, .5, .034, -.55, () => {
        torno(K, [[0, 0], [.024, 0], [.029, .01], [.033, .1], [.038, .104], [.038, .112], [.03, .112], [.026, .03], [0, .03]], FIERRO, .05, 0, 0, { n: 28, m: 'p' }); K.pon(new T.TorusGeometry(.0345, .004, 5, 24), oro, .05, .108, 0, { rx: PI / 2, m: 'c' });
        tubo(K, [[.05, .035], [.05, .12], [.054, .15], [.064, .185]], .0115, CROMO, { t: 14, n: 14, m: 'c' });
        K.en(.062, .176, 0, 0, () => { const z = -.2, e = (r, l, c, d, q = {}) => K.C(r[1], r[0], l, c, Math.sin(.2) * (d + l / 2), Math.cos(.2) * (d + l / 2) - l / 2, 0, { rz: z, n: 24, m: 'p', ...q }); e([.016, .021], .018, oro, 0, { m: 'c' }); e([.021, .028], .03, pis, .018); e([.028, .028], .052, pis, .048); e([.028, .019], .026, pis, .1); e([.0185, .0165], .05, pis, .126); e([.022, .022], .02, oro, .172, { m: 'c', n: 6 }); e([.0165, .0165], .016, CROMO, .192, { m: 'c' });
          tubo(K, [[.024, .052], [.072, .058], [.086, .09], [.082, .13], [.062, .158], [.036, .162]], .0052, pis, { t: 16, n: 7, m: 'p' }); tubo(K, [[.036, .074], [.056, .09], [.062, .114], [.056, .14]], .0052, CROMO, { t: 8, n: 7, m: 'c' }); });
        tubo(K, [[.103, .378], [.112, .42], [.138, .452], [.172, .442], [.192, .39], [.198, .28], [.196, .1], [.184, -.1], [.156, -.226], [.108, -.268], [.056, -.25], [.02, -.24]], .0155, '#232833', { t: 40, n: 9, m: 'h' });
      });
      K.C(.03, .034, .016, oro, .258, .252, .03, { rz: -PI / 2, n: 24, m: 'c' }); K.C(.0215, .0215, .03, oro, .272, .246, .024, { rz: -PI / 2, ry: -.55, n: 6, m: 'c' });
      // vidrio y diésel
      const L = nivel(D), e = calca(K, gs, pintaTanque(D), { roughness: .42 });
      if (L) { const n = new T.CylinderGeometry(RV - .008, RV - .008, L, 48, 1, true), t = new T.CircleGeometry(RV - .008, 48).rotateX(-PI / 2), b = new T.SphereGeometry(.026, 18, 12); n.translate(0, L / 2, 0); t.translate(0, L, 0); b.translate(.072, L + .006, .062); uv(n, [745, 604, 120, 212]); uv(t, [888, 608, 128, 128]); uv(b, [884, 752, 60, 66]);
        const q = hija(K, e, [n, t, b], { transparent: false, roughness: .16, emissive: new T.Color(p ? '#8A5200' : '#7A3F00'), emissiveIntensity: .55 }, 'diesel'); q.position.y = .966; q.userData.L = L; }
      else { const b = new T.SphereGeometry(.026, 18, 12), t = new T.CircleGeometry(.1, 32).rotateX(-PI / 2); b.translate(.072, .0255, .062); uv(b, [884, 752, 60, 66]); uv(t, [888, 608, 128, 128]); t.scale(1, 1, .8); t.translate(.01, .0035, .01); hija(K, e, [b, t], { transparent: false, roughness: .16 }, 'seco').position.y = .966; }
      const v = hija(K, e, [pon(T, uv(new T.CylinderGeometry(RV, RV, ALT, 48, 1, true, PI), [0, 600, 720, 220]), 0, Y0 + ALT / 2, 0)], { roughness: .06, metalness: .1, envMapIntensity: 2.4, depthWrite: false }, 'vidrio'); v.renderOrder = 3;
    },
    vive(g, t) { // el diésel se mece: solo se inclina su espejo y el flotador lo sigue
      const m = busca(g, 'diesel'); if (!m) return; const p = m.geometry.attributes.position, b = m.userData.b ||= p.array.slice(), L = m.userData.L, a = Math.sin(t * 1.7) * .05, c = Math.sin(t * 1.27 + 1) * .04, y = Math.sin(t * 2.3) * .0015;
      for (let i = 0; i < p.count; i++) { const h = b[i * 3 + 1]; if (h < L - .03) continue; p.array[i * 3 + 1] = h + b[i * 3] * a + b[i * 3 + 2] * c + y; } p.needsUpdate = true;
    }
  };

  /* ---------- la mesa con el pasaporte y el sello ---------- */
  const PW = .37, PH = .262, YM = .552, TINTAS = ['#C2334B', '#2F5FB3', '#2E8B68', '#8A4FB0', '#C9661B', '#1F7F8C'];
  // la esquina de enfrente a la derecha, levantada
  const sube = (x, z, a = .05) => a * lim((x / PW * 2 + z / PH * 2 - .5) / 1.5, 0, 1.1) ** 2.1;
  // lámina de esquinas redondas que sigue esa curva. que: 't' arriba, 'l' canto, 'b' abajo; an: cuántos anillos hacia el centro (sin llegar si es una hoja de en medio)
  const hoja = (K, w, d, al, r, a, que = 'tl', an = [1, .55]) => { const { T } = K, O = [], P = [], U = [], I = [], hw = w / 2 - r, hd = d / 2 - r, N = 6;
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([x, z, q]) => { for (let i = 0; i <= N; i++) { const t = (q + i / N) * PI / 2; O.push([x * hw + Math.cos(t) * r, z * hd + Math.sin(t) * r]); } const [x2, z2] = [[-1, 1], [-1, -1], [1, -1], [1, 1]][q]; for (let i = 1; i < 6; i++) { const t = (q + 1) * PI / 2, c = Math.cos(t) * r, e = Math.sin(t) * r; O.push([(x + (x2 - x) * i / 6) * hw + c, (z + (z2 - z) * i / 6) * hd + e]); } });
    const n = O.length, v = (x, y, z) => { P.push(x, y + sube(x, z, a), z); U.push(x / w + .5, .5 - z / d); }, une = (b, c, rev) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n; rev ? I.push(b + i, b + j, c + i, b + j, c + j, c + i) : I.push(b + i, c + i, b + j, b + j, c + i, c + j); } };
    for (const [l, y] of [['t', al / 2], ['b', -al / 2]]) if (que.includes(l)) { const b = P.length / 3; an.forEach(k => O.forEach(([x, z]) => v(x * k, y, z * k))); for (let k = 0; k < an.length - 1; k++) une(b + k * n, b + k * n + n, l === 'b'); }
    if (que.includes('l')) { const b = P.length / 3; for (const y of [al / 2, -al / 2]) O.forEach(([x, z]) => v(x, y, z)); une(b, b + n, 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }, TODO = [1, .84, .66, .45, .2, .001];
  const figura = (T, i, r) => { const s = new T.Shape(), n = [26, 6, 4, 10, 3, 24][i]; if (i === 2) { const a = r * .98, b = r * .72, q = r * .22; s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.quadraticCurveTo(a, -b, a, -b + q); s.lineTo(a, b - q); s.quadraticCurveTo(a, b, a - q, b); s.lineTo(-a + q, b); s.quadraticCurveTo(-a, b, -a, b - q); s.lineTo(-a, -b + q); s.quadraticCurveTo(-a, -b, -a + q, -b); return s; }
    for (let k = 0; k <= n; k++) { const a = PI / 2 + k * 2 * PI / n, q = i === 3 ? (k % 2 ? r * .62 : r * 1.06) : i === 4 ? r * 1.12 : i === 5 ? (k % 2 ? r * .88 : r) : r, x = Math.cos(a) * q, y = Math.sin(a) * q - (i === 4 ? r * .2 : 0); k ? s.lineTo(x, y) : s.moveTo(x, y); } return s; };
  // cuántas marcas lleva la hoja de encima: si ya se llenó y falta sellar, va una nueva
  const marcas = (D) => { const n = D.sellos ? (D.sellos - 1) % 6 + 1 : 0; return n === 6 && D.pend ? 0 : n; };
  const pintaMesa = (D) => (g) => {
    // cubierta de la mesa: duelas con veta
    g.save(); g.beginPath(); g.arc(256, 256, 254, 0, 7); g.clip(); for (let i = 0; i < 6; i++) { const y = i * 86 - 2; g.fillStyle = ['#CE9159', '#C4854C', '#D39A62', '#C88B52', '#CF945D', '#C2834B'][i]; g.fillRect(0, y, 512, 86); veta(g, 0, y, 512, 86, 46, 11 + i * 7, .8); g.fillStyle = 'rgba(70,36,12,.55)'; g.fillRect(0, y, 512, 2.5); g.fillStyle = 'rgba(255,230,190,.3)'; g.fillRect(0, y + 2.5, 512, 1.5); } g.restore();
    // pasta: cuero, marco y letras hundidas, como la del pasaporte de la app
    { const x = 516, w = 508, h = 360; g.save(); g.beginPath(); g.rect(x, 0, w, h); g.clip(); const q = g.createLinearGradient(x, 0, x + w, h); q.addColorStop(0, '#FFC445'); q.addColorStop(.55, '#F2A51E'); q.addColorStop(1, '#DB8A0E'); g.fillStyle = q; g.fillRect(x, 0, w, h); const r = azar(31); for (let i = 0; i < 2000; i++) { const a = x + r() * w, b = r() * h, s = r() * 6.3, l = 2 + r() * 5; g.strokeStyle = i % 2 ? 'rgba(122,66,0,.17)' : 'rgba(255,244,200,.2)'; g.lineWidth = 1; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + Math.cos(s) * l, b + Math.sin(s) * l, a + Math.cos(s + .8) * l * 1.7, b + Math.sin(s + .8) * l * 1.7); g.stroke(); }
      for (const [d, k] of [[2, 'rgba(255,240,180,.8)'], [-1.5, 'rgba(92,44,0,.5)'], [0, TINTA]]) { g.save(); g.translate(0, d); g.strokeStyle = k; g.lineWidth = 3; g.beginPath(); g.roundRect(x + 20, 20, w - 40, h - 40, 14); g.stroke(); g.lineWidth = 1.3; g.beginPath(); g.roundRect(x + 28, 28, w - 56, h - 56, 9); g.stroke(); letras(g, 'Pasaporte', x + w / 2, 256, 62, k, 900); letras(g, 'de viaje con Nico', x + w / 2, 303, 27, k, 800); g.restore(); } g.restore(); }
    // hoja suelta: seis lugares
    { const y = 520, n = marcas(D), sig = D.pend ? n : -1; g.fillStyle = '#FFF9EA'; g.fillRect(0, y, 400, 500); const r = azar(9); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(160,120,60,${r() * .12})`; g.fillRect(r() * 400, y + r() * 500, 1 + r() * 3, 1); } g.strokeStyle = 'rgba(180,112,30,.55)'; g.lineWidth = 3; g.strokeRect(14, y + 14, 372, 472); letras(g, 'Mis sellos', 128, y + 50, 40, TINTA, 900); letras(g, D.sellos || 0, 346, y + 50, 40, '#B4701E', 900); g.fillStyle = 'rgba(180,112,30,.4)'; g.fillRect(34, y + 78, 332, 2);
      for (let i = 0; i < 6; i++) { const x = 110 + (i % 2) * 180, q = y + 148 + (i / 2 | 0) * 132; if (i < n) { g.fillStyle = TINTAS[i] + '22'; g.beginPath(); g.arc(x, q, 62, 0, 7); g.fill(); continue; } const s = i === sig; if (s) { g.fillStyle = 'rgba(242,165,30,.3)'; g.beginPath(); g.arc(x, q, 54, 0, 7); g.fill(); } g.setLineDash([9, 9]); g.lineWidth = s ? 5 : 3; g.strokeStyle = s ? '#D9820B' : 'rgba(140,110,70,.45)'; g.beginPath(); g.arc(x, q, 52, 0, 7); g.stroke(); g.setLineDash([]); if (s) letras(g, 'Aquí', x, q + 3, 34, '#8A4F06', 900); } }
    // tarjetita parada
    { g.fillStyle = '#FFF9EA'; g.fillRect(420, 520, 300, 150); g.strokeStyle = '#C2334B'; g.lineWidth = 6; g.strokeRect(432, 532, 276, 126); letras(g, `${D.pend} por`, 570, 568, 50, TINTA, 900); letras(g, 'sellar', 570, 620, 54, '#C2334B', 900); }
    // muestras: mango, latón, goma, base
    { const q = g.createLinearGradient(740, 0, 1000, 0); for (let i = 0; i <= 6; i++) q.addColorStop(i / 6, i % 2 ? '#8E4F28' : '#A8643A'); g.fillStyle = q; g.fillRect(740, 520, 260, 130); g.save(); g.translate(740, 520); veta(g, 0, 0, 260, 130, 60, 5); g.restore(); g.fillStyle = '#E3B04A'; g.fillRect(740, 660, 120, 60); g.fillStyle = '#B2384A'; g.fillRect(870, 660, 130, 60); }
    // etiqueta de la tinta
    { g.fillStyle = CREMA; g.beginPath(); g.roundRect(740, 740, 260, 120, 18); g.fill(); g.strokeStyle = '#B2384A'; g.lineWidth = 5; g.beginPath(); g.roundRect(752, 752, 236, 96, 12); g.stroke(); letras(g, 'TINTA', 870, 804, 60, '#B2384A', 900); }
  };
  const pasaporte = {
    v: (D) => [D.sellos, D.pend], f: [0, .55, .02, .94, .94, .1, .62], h: [.9, .86, .9, .43],
    arma(K, D) {
      const { T } = K, ma = '#C08347', os = '#8A5A36', gs = [];
      // mesa torneada con aro de latón y tres patas
      torno(K, [[0, 0], [.38, 0], [.418, .012], [.43, .03], [.43, .046], [.422, .054], [0, .054]], ma, 0, .494, 0, { n: 64, m: 'p' }); K.pon(new T.TorusGeometry(.4295, .0055, 6, 64), LATON, 0, .532, 0, { rx: PI / 2, m: 'c' }); gs.push(pon(T, uv(new T.CircleGeometry(.418, 64), [0, 0, 512, 512]), 0, YM, 0, -PI / 2, .35));
      torno(K, [[.1, .5], [.1, .485], [.06, .46], [.036, .42], [.032, .36], [.05, .335], [.05, .32], [.034, .3], [.044, .22], [.062, .16], [.06, .12], [.04, .1], [.056, .085], [.056, .05], [.03, .03], [0, .03]].reverse(), os, 0, 0, 0, { n: 24, m: 'p' }); K.pon(new T.TorusGeometry(.0505, .0045, 8, 32), LATON, 0, .3275, 0, { rx: PI / 2, m: 'c' });
      for (let i = 0; i < 3; i++) K.en(0, 0, 0, i * 2 * PI / 3 + .5, () => { tubo(K, [[.03, .085], [.1, .082], [.18, .045], [.235, .026]], .0215, os, { t: 10, n: 9, m: 'p' }); bola(K, .027, LATON, .238, .027, 0); });
      // pasaporte: pasta de abajo, hojas, lomo, pasta de arriba levantada y listón
      K.en(-.085, YM, .135, .12, () => {
        const p = '#D08510', al = .034; K.pon(hoja(K, PW, PH, .005, .02, 0, 'tl', [1, .6]), p, 0, .0025, 0, { m: 'p' });
        for (let i = 0; i < 9; i++) K.pon(hoja(K, PW - .018 - (i % 3) * .0016, PH - .014 - (i % 2) * .0018, .0026, .017, i > 4 ? .006 * (i - 4) : 0), i % 2 ? '#DCCDA8' : '#FFF8E6', (i % 3 - 1) * .0009, .0066 + i * .003, .003);
        K.pon(hoja(K, PW, PH, .005, .02, .05, 'lb', TODO), p, 0, al, 0, { m: 'p' });
        const q = new T.Shape(); q.absarc(0, 0, .0195, PI / 2, PI * 1.5, false); q.closePath(); K.pon(new T.ExtrudeGeometry(q, { depth: PW - .036, bevelEnabled: false, curveSegments: 12 }).translate(0, 0, -(PW - .036) / 2), '#B86F08', 0, .0183, -PH / 2 + .009, { ry: -PI / 2, m: 'p', rx: 0 });
        // emblema en relieve: celda, globo y su barquito
        const z = -.045, y = al + .0035, d = '#4A2A08'; K.pon(new T.TorusGeometry(.056, .0032, 8, 6), d, 0, y, z, { rx: PI / 2, rz: PI / 6, m: 'p' }); K.pon(new T.SphereGeometry(.036, 26, 6, 0, 7, 0, PI / 2), '#FFD36B', 0, y - .002, z, { sy: .22, m: 'c' });
        for (const s of [1, .42]) K.pon(new T.TorusGeometry(.036, .0019, 5, 30), d, 0, y + (s < 1 ? .0065 : 0), z, { rx: PI / 2, sx: s, m: 'p' }); for (const s of [-1, 0, 1]) tubo(K, [-1, -.5, 0, .5, 1].map(a => { const w = Math.sqrt(1 - (s * .5) ** 2) * .036; return [a * w, y - .001 + .0079 * Math.sqrt(Math.max(0, 1 - (a * w / .036) ** 2 - (s * .5) ** 2)), z + s * .018]; }), .0016, d, { t: 10, n: 5, m: 'p' });
        gs.push(pon(T, uv(hoja(K, PW, PH, .005, .02, .05, 't', TODO), [516, 0, 508, 360]), -.085, YM + al, .135, 0, .12));
        // listón: sale de las hojas, cae y se acuesta en la mesa
        const li = [[.015, .1], [.0155, .134], [.009, .148], [.0035, .16], [.003, .176], [.003, .196]], w = .009; for (let i = 0; i < li.length - 1; i++) { const [a, b] = [li[i], li[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); K.Q(w * 2, .0016, l + .002, '#C2334B', -.09, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { rx: Math.atan2(a[0] - b[0], b[1] - a[1]) }); } for (const s of [-1, 1]) K.pon(new T.BoxGeometry(w, .0016, .016), '#C2334B', -.09 + s * w / 2, .003, .2);
      });
      // hoja suelta con las marcas; si ya llenó otras, van debajo
      const ry = -.16, sx = .225, sz = -.045, W = .205, H = .256, n = marcas(D), otras = Math.min(3, (D.sellos - n) / 6);
      K.en(sx, YM, sz, ry, () => { for (let i = 0; i < otras; i++) K.Q(W, .0025, H, i % 2 ? '#F3E6C8' : '#E9D8B2', 0, .0005 + i * .003, 0, { ry: .07 * (otras - i) * (i % 2 ? -1 : 1) }); const y = otras * .003; K.Q(W, .0025, H, '#FFF9EA', 0, y + .0005, 0);
        for (let i = 0; i < n; i++) { const x = (110 + (i % 2) * 180 - 200) / 400 * W, z = (148 + (i / 2 | 0) * 132 - 250) / 500 * H, r = .0265, g = (x, a, b, c, h, e = {}) => K.pon(new T.ExtrudeGeometry(figura(T, i, a), { depth: h, bevelEnabled: a === r, bevelThickness: .0007, bevelSize: .0007, bevelSegments: 1, curveSegments: 4 }), c, x, y + b, z, { rx: -PI / 2, m: 'p', ry: [.2, -.15, .1, -.25, .12, -.1][i], ...e }); g(x, r, .003, TINTAS[i], .0022); g(x, r * .8, .0062, '#FFF3DC', .0006); g(x, r * .66, .0076, TINTAS[i], .0012); g(x, r * .24, .0095, '#FFF3DC', .0012); } });
      gs.push(cuad(T, W - .001, H - .001, [0, 520, 400, 500], sx, YM + otras * .003 + .0042, sz, -PI / 2, ry));
      // cojín de tinta: abierto cuando hay algo por sellar
      const cx = -.13, cz = -.215, ab = !!D.pend;
      K.en(cx, YM, cz, .1, () => { const a = '#3D63C9'; caja(K, .2, .022, .13, a, 0, .0005, 0, { r: .006, q: 2, m: 'p' }); caja(K, .184, .006, .114, LATON, 0, .0195, 0, { r: .002, m: 'c' }); if (ab) { caja(K, .17, .008, .1, '#7A1F33', 0, .022, 0, { r: .0035, q: 2, m: 'h' }); caja(K, .2, .13, .012, a, 0, .024, -.074, { r: .005, q: 2, rx: -.22, m: 'p' }); } else caja(K, .2, .014, .13, a, 0, .0255, 0, { r: .005, q: 2, m: 'p' }); for (const s of [-1, 1]) K.C(.005, .005, .03, LATON, s * .06, .009, -.067, { rz: PI / 2, n: 10, m: 'c' }); });
      { const c = Math.cos(.1), s = Math.sin(.1), q = ab ? [.088, .0406, -.0662, -.22, .0895] : [.14, .065, 0, -PI / 2, .0435]; gs.push(cuad(T, q[0], q[1], [740, 740, 260, 120], cx + s * q[2] + (ab ? .044 : 0), YM + q[4], cz + c * q[2] - (ab ? .0044 : 0), q[3], .1)); }
      if (ab) { K.en(.2, YM, .225, -.12, () => { for (const s of [-1, 1]) K.Q(.112, .06, .0022, '#FFF9EA', 0, .0004, s * .0165, { rx: s * -.5 }); }); const R = pon(T, uv(new T.PlaneGeometry(.108, .054), [420, 520, 300, 150]), 0, .0305, .0165 + .0045, -.5); gs.push(pon(T, R, .2, YM, .225, 0, -.12)); }
      // el sello va aparte para poder moverse
      const e = calca(K, gs, pintaMesa(D), { roughness: .5 }), L = (p, n = 26) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n), MAD = [745, 525, 250, 120], LAT = [750, 670, 100, 40], ROJ = [880, 670, 110, 40];
      const sl = hija(K, e, [uv(L([[0, 0], [.041, 0], [.042, .007], [.04, .009]]), ROJ), uv(L([[.04, .009], [.047, .011], [.048, .03], [.044, .037], [.024, .042], [.019, .047]]), MAD), uv(L([[.019, .046], [.0225, .048], [.0225, .057], [.018, .059]]), LAT), uv(L([[.018, .058], [.0135, .072], [.014, .088], [.024, .106], [.031, .124], [.0305, .142], [.022, .157], [.009, .164], [0, .165]]), MAD)], { transparent: false, roughness: .32 }, 'sello');
      sl.castShadow = true; if (ab) sl.position.set(cx - .034, YM + .03, cz + .006); else { sl.position.set(.075, YM + .0005, -.315); } sl.userData.y = ab ? sl.position.y : 0;
    },
    vive(g, t) { // por sellar: el sello toma tinta cada tanto
      const s = busca(g, 'sello'), y = s?.userData.y; if (!y) return; const q = (t % 3) / 3, k = q < .5 ? Math.sin(q * 2 * PI) ** 2 : 0; s.position.y = y + k * .05; s.rotation.z = -k * .16;
    }
  };

  /* ---------- la caja con la carga ---------- */
  const PAQ = [[.215, 0, .435, .18, .12, .14, .12, '#D2A06A'], [-.235, 0, .425, .15, .1, .13, -.2, '#FF93A4'], [.49, 0, .13, .16, .15, .2, -.08, '#C98F58'], [-.015, 0, .455, .1, .085, .1, 0, 'lata'], [-.475, 0, .1, .15, .13, .18, .1, '#83D2B6'], [.475, 0, -.13, .17, .115, .17, .14, '#A9ABFF'], [.485, .15, .12, .11, .08, .13, .25, '#FFCF66'], [-.47, .13, .09, .105, .08, .12, -.2, '#D9A971'], [.22, .12, .43, .11, .07, .095, -.25, '#FFA568']];
  const TABLA = [0, 1, 2].map(j => .06 + j * .13), CW = .68;
  const pintaCarga = (D) => (g) => {
    // frente: cada tabla en su franja, de arriba a abajo; los letreros van con plantilla
    for (let j = 0; j < 3; j++) { const y = (2 - j) * 180; veta(g, 0, y, PX, 172, 120, 41 + j * 13); } veta(g, 0, 540, PX, 172, 130, 97); veta(g, 0, 720, 600, 60, 60, 23);
    const c = document.createElement('canvas'); c.width = PX; c.height = 360; const x = c.getContext('2d'); x.letterSpacing = '12px'; letras(x, 'CARGAS', 490, 96, 132, 'rgba(62,30,10,.88)', 900, 520); letras(x, `${D.cargas} DE ${D.cargasT}`, 490, 276, 132, 'rgba(62,30,10,.88)', 900, 560); x.globalCompositeOperation = 'destination-out'; for (const y of [92, 272]) x.fillRect(0, y, PX, 7); const r = azar(77); for (let i = 0; i < 900; i++) { x.globalAlpha = r() * .6; x.fillRect(r() * PX, r() * 360, 2 + r() * 14, 1 + r() * 1.6); } g.drawImage(c, 0, 0);
    // señas de manejo: arriba, copa y paraguas
    { const k = 'rgba(62,30,10,.82)'; g.strokeStyle = g.fillStyle = k; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; g.save(); g.translate(20, 800); for (const q of [22, 74]) { g.beginPath(); g.moveTo(q, 118); g.lineTo(q, 22); g.moveTo(q - 19, 46); g.lineTo(q, 20); g.lineTo(q + 19, 46); g.stroke(); } g.fillRect(0, 130, 98, 9); g.translate(150, 0); g.beginPath(); g.moveTo(10, 12); g.lineTo(80, 12); g.quadraticCurveTo(80, 78, 45, 78); g.quadraticCurveTo(10, 78, 10, 12); g.fill(); g.beginPath(); g.moveTo(45, 76); g.lineTo(45, 130); g.moveTo(20, 134); g.lineTo(70, 134); g.stroke(); g.translate(130, 0); g.beginPath(); g.arc(52, 66, 50, PI, 0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(52, 66); g.lineTo(52, 122); g.arc(66, 122, 14, PI, 0, true); g.stroke(); g.restore(); }
    // etiqueta amarrada y etiquetas de los paquetes
    { g.fillStyle = '#F2D9A4'; g.beginPath(); g.moveTo(450, 800); g.lineTo(570, 800); g.lineTo(610, 850); g.lineTo(610, 1020); g.lineTo(410, 1020); g.lineTo(410, 850); g.closePath(); g.fill(); g.strokeStyle = 'rgba(138,90,40,.6)'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#C2334B'; g.beginPath(); g.arc(510, 832, 17, 0, 7); g.fill(); g.fillStyle = '#4A2C10'; g.beginPath(); g.arc(510, 832, 8, 0, 7); g.fill(); letras(g, 'Con', 510, 898, 52, TINTA, 900); letras(g, 'cuidado', 510, 950, 48, '#C2334B', 900, 176); g.fillStyle = 'rgba(58,35,6,.35)'; g.fillRect(440, 986, 140, 4); }
    { g.fillStyle = '#FFFBF0'; g.fillRect(640, 800, 180, 120); letras(g, 'Nico', 730, 838, 48, TINTA, 900); for (let i = 0, q = 656; q < 800; i++) { const a = 3 + (i * 7) % 6; g.fillRect(q, 870, a, 38); q += a + 4 + (i * 5) % 4; } g.fillStyle = '#2F5FB3'; g.fillRect(840, 800, 160, 100); g.fillStyle = '#FFCF66'; g.fillRect(840, 838, 160, 24); g.fillStyle = '#F4D9A6'; g.fillRect(840, 920, 60, 60); g.fillStyle = '#8A6A3C'; g.fillRect(920, 920, 60, 60); }
  };
  const cargas = {
    v: (D) => [D.cria, D.cargas, D.cargasT], f: [0, .5, .06, 1.36, 1.3], h: [1.08, 1.1, .98, .5],
    arma(K, D) {
      const { T } = K, a = ['#D09458', '#C4864A', '#D59C62'], b = '#A86E3A', gs = [], r = azar(5), FZ = .2975, FX = .3425;
      caja(K, .62, .03, .54, b, 0, .035, 0, { r: .006 }); for (const x of [-1, 1]) for (const z of [-1, 1]) caja(K, .055, .45, .055, b, x * .297, .0, z * .252, { r: .008, m: 'p' });
      TABLA.forEach((y, j) => { for (const s of [-1, 1]) {
        caja(K, CW, .116, .035, a[(j + (s > 0 ? 0 : 1)) % 3], 0, y, s * .28, { r: .007 }); caja(K, .035, .116, .522, a[(j + (s > 0 ? 2 : 0)) % 3], s * .325, y, 0, { r: .007 });
        // veta: el frente con letrero, los demás lados con la tabla lisa
        gs.push(cuad(T, CW - .014, .104, s > 0 ? [8, (2 - j) * 180 + 6, 1008, 160] : [8, 546, 1008, 160], 0, y + .058, s * (FZ + .003), 0, s > 0 ? 0 : PI)); gs.push(cuad(T, .508, .104, [20 + j * 90, 546, 760, 160], s * (FX + .003), y + .058, 0, 0, s * PI / 2)); gs.push(cuad(T, .6, .018, [0, 724, 600, 40], 0, y + .1185, s * .28, -PI / 2)); gs.push(cuad(T, .5, .018, [0, 724, 600, 40], s * .325, y + .1185, 0, -PI / 2, PI / 2));
      } });
      // señas en los costados
      for (const s of [-1, 1]) gs.push(cuad(T, .27, .104, [16, 806, 366, 140], s * (FX + .006), TABLA[1] + .058, 0, 0, s * PI / 2));
      // esquineros con remaches y clavos en la tabla de en medio
      for (const s of [-1, 1]) for (const q of [-1, 1]) { for (const y of [TABLA[0] + .006, TABLA[2] + .006]) { caja(K, .062, .104, .007, LATON, s * .3145, y, q * (FZ + .006), { r: .0028, m: 'c' }); caja(K, .007, .104, .062, LATON, s * (FX + .006), y, q * .2705, { r: .0028, m: 'c' }); for (const h of [.02, .084]) { K.pon(new T.SphereGeometry(.0068, 7, 3, 0, 7, 0, PI / 2), '#8A6420', s * .312, y + h, q * (FZ + .009), { rx: q * PI / 2, m: 'c' }); K.pon(new T.SphereGeometry(.0068, 7, 3, 0, 7, 0, PI / 2), '#8A6420', s * (FX + .009), y + h, q * .268, { rz: -s * PI / 2, m: 'c' }); } }
        for (const h of [.03, .086]) { K.C(.0062, .0062, .005, '#5B606D', s * .305, TABLA[1] + h - .0025, q * (FZ + .0045), { rx: PI / 2, n: 6, m: 'c' }); K.C(.0062, .0062, .005, '#5B606D', s * (FX + .0045), TABLA[1] + h - .0025, q * .262, { rz: PI / 2, n: 6, m: 'c' }); } }
      // asas de cuerda
      for (const s of [-1, 1]) { tubo(K, [[s * .343, .375, -.085], [s * .366, .37, -.082], [s * .376, .335, -.05], [s * .378, .322, 0], [s * .376, .335, .05], [s * .366, .37, .082], [s * .343, .375, .085]], .0085, '#E6CB94', { t: 14, n: 6 }); for (const z of [-1, 1]) K.C(.014, .014, .006, LATON, s * .3465, .372, z * .085, { rz: PI / 2, n: 14, m: 'c' }); }
      // viruta: un colchón y muchos rizos revueltos
      caja(K, .6, .25, .52, '#A97F40', 0, .09, 0, { r: .03 }); K.pon(new T.SphereGeometry(1, 18, 5, 0, 7, 0, PI / 2), '#B48A48', 0, .335, 0, { sx: .33, sy: .05, sz: .285 });
      const CO = ['#F6E2AE', '#EACD8C', '#DDB970', '#FBEDC6', '#E5C27C'];
      // cada rizo es una tirita con lomo: dos caras que agarran luz distinta
      const RZ = CO.map(() => []); for (let i = 0; i < 176; i++) { const x = (r() - .5) * .56, z = (r() - .5) * .48, y = .347 + .05 * Math.sqrt(Math.max(0, 1 - (x / .33) ** 2 - (z / .285) ** 2)) + r() * .014, an = r() * 6.3, l = .035 + r() * .05, k = (r() - .5) * 6, w = .005 + r() * .0035, L = []; for (let q = 0; q < 5; q++) { const t = q / 4 - .5, h = an + t * k; L.push([lim(x + Math.cos(h) * l * t * 2, -.298, .298), y + Math.sin(q * 1.3 + i) * .008, lim(z + Math.sin(h) * l * t * 2, -.254, .254)]); }
        const C = L.map((p, q) => { const a = L[Math.max(0, q - 1)], b = L[Math.min(4, q + 1)], dx = b[0] - a[0], dz = b[2] - a[2], m = Math.hypot(dx, dz) || 1; return [dz / m * w, -dx / m * w]; }), P = RZ[i % 5]; for (let q = 0; q < 4; q++) { const [a, b] = [L[q], L[q + 1]], [c, d] = [C[q], C[q + 1]], e = .005; for (const s of [-1, 1]) { const A = [a[0], a[1], a[2]], B = [b[0], b[1], b[2]], A2 = [a[0] + c[0] * s, a[1] - e, a[2] + c[1] * s], B2 = [b[0] + d[0] * s, b[1] - e, b[2] + d[1] * s]; s < 0 ? P.push(...A, ...A2, ...B, ...B, ...A2, ...B2) : P.push(...A, ...B, ...A2, ...B, ...B2, ...A2); } } }
      RZ.forEach((P, i) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); K.pon(g, CO[i]); });
      // unos rizos que se asoman por el filo
      for (const [x, s] of [[-.24, 1], [.02, 1], [.12, 1]]) tubo(K, [[x, .41, s * .24], [x + .012, .446, s * .272], [x + .02, .436, s * .306], [x + .006, .405, s * .308], [x - .008, .39, s * .312]], .0036, CO[(x * 50 + 20 | 0) % 5], { t: 10, n: 4 });
      // paquetes: uno por carga al principio y luego según cuánto falta
      const n = D.cargas <= 4 ? D.cargas : Math.min(9, 4 + Math.ceil((D.cargas - 4) / Math.max(1, D.cargasT - 4) * 5));
      PAQ.slice(0, n).forEach(([x, y, z, w, h, d, ry, c], i) => { if (c === 'lata') { K.en(x, y, z, 0, () => { K.C(w / 2, w / 2, h - .006, '#2F7F8C', 0, .003, 0, { n: 32, m: 'p' }); for (const q of [0, h - .009]) K.pon(new T.TorusGeometry(w / 2, .0035, 5, 28), CROMO, 0, q + .0045, 0, { rx: PI / 2, m: 'c' }); K.C(w / 2 - .006, w / 2 - .006, .002, CROMO, 0, h - .004, 0, { n: 28, m: 'c' }); const b = new T.CylinderGeometry(w / 2 + .003, w / 2 + .003, h * .5, 32, 1, true); K.pon(b, '#FFF3DC', 0, h / 2, 0); }); return; }
        K.en(x, y, z, ry, () => { const k = i % 3 === 1 ? '#FFF8EA' : '#F1E2BC'; caja(K, w, h, d, c, 0, .0005, 0, { r: .007, q: 2 }); K.Q(w + .005, h + .004, .007, k, 0, 0, d * .14); K.Q(.007, h + .0055, d + .006, k, -w * .18, 0, 0); if (PAQ.slice(0, n).some(q => q[1] > y && Math.hypot(q[0] - x, q[2] - z) < .03)) return;
          for (const s of [-1, 1]) K.pon(new T.TorusGeometry(.013, .0032, 5, 11), k, -w * .18 + s * .013, h + .009, d * .14, { rx: PI / 2, ry: s * .5, sy: .7 }); K.pon(new T.IcosahedronGeometry(.007, 0), k, -w * .18, h + .007, d * .14); });
        const cs = Math.cos(ry), sn = Math.sin(ry), P = (lx, lz) => [x + cs * lx + sn * lz, z - sn * lx + cs * lz]; if (w > .1) { const [px, pz] = P(w * .17, d / 2 + .0045); gs.push(cuad(T, w * .44, w * .44 * .67, i % 2 ? [840, 800, 160, 100] : [640, 800, 180, 120], px, y + h * .46, pz, 0, ry)); } });
      // etiqueta amarrada: cuelga del filo y se mece
      const e = calca(K, gs, pintaCarga(D), { roughness: .78 }); tubo(K, [[.232, .445, .262], [.236, .441, .296], [.238, .425, .3075], [.238, .404, .3085]], .0026, '#8A6A3C', { t: 10, n: 6 }); tubo(K, [[.229, .435, .262], [.23, .4405, .285], [.233, .4385, .3], [.238, .424, .306]], .0024, '#8A6A3C', { t: 8, n: 6 });
      const tg = hija(K, e, [pon(T, uv(new T.PlaneGeometry(.1, .11), [410, 800, 200, 220]), 0, -.042, 0), pon(T, uv(new T.PlaneGeometry(.1, .11), [410, 800, 200, 220]), 0, -.042, -.001, 0, PI)], { roughness: .7 }, 'etiqueta'); tg.position.set(.238, .409, .311); tg.rotation.z = .1;
    },
    vive(g, t) { const e = busca(g, 'etiqueta'); if (e) { e.rotation.z = .1 + Math.sin(t * 1.5) * .07; } }
  };

  CUARTO.cosa('tanque', tanque); CUARTO.cosa('pasaporte', pasaporte); CUARTO.cosa('cargas', cargas);
})();
