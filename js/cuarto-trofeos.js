/* Cuarto de cerca: Logros, pizarra de la semana y diploma del curso. Se ponen con CUARTO.cosa (js/cuarto.js)
   - taller(K) es un juego de piezas ligero: las cajas de K traen 588 triángulos y aquí 44. Además cuenta vértices, para mover de verdad una parte de la malla junta (parte + anima) sin llamadas extra.
   - LOGRO dibuja un trofeo por logro, en el orden de LOGROS (js/app.js). Sin ganar se pinta la misma pieza en un solo tono. */
(() => {
  const PI = Math.PI, lim = (n, a, b) => Math.max(a, Math.min(b, n)), oscuro = () => document.documentElement.dataset.theme === 'oscuro';
  const ORO = '#FFC04A', CREMA = '#F8F2E4', NOGAL = '#6B4029', TINTA = '#2A2F3C', CORAL = '#F0705C', MENTA = '#5CC9A0', LAV = '#A9ABFF', AMA = '#FFCF66', ROSA = '#FF93A4', NAR = '#FF9650', AZUL = '#5B9BF5';
  const CONT = [AMA, ROSA, '#83D2B6', LAV, NAR], L8 = (p, px) => `${p} ${px}px Urbanist, "Avenir Next", system-ui, sans-serif`;

  /* ---------- piezas ---------- */
  const taller = (K, fino = 1) => { // fino: cuántas vueltas llevan las piezas redondas
    const T = K.T, vu = (n) => Math.max(6, Math.round(n * fino)), V = (x, y, z = 0) => new T.Vector3(x, y, z), cuenta = {}, orden = []; const noche = oscuro(); let pila = null, tono = null, abierta = null;
    const mat = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), V(sx, sy, sz));
    const geo = (p, n) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); if (n) g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); else g.computeVertexNormals(); return g; };
    const pon = (g, c, x = 0, y = 0, z = 0, { rx, ry, rz, sx, sy, sz, m = 'm' } = {}) => {
      const M = mat(x, y, z, rx, ry, rz, sx, sy, sz); g.applyMatrix4(pila ? pila.clone().multiply(M) : M); if (tono) [c, m] = tono(c); else if (c === ORO && noche) c = '#FFC46B';
      if (!(m in cuenta)) { cuenta[m] = 0; orden.push(m); } const n = (g.index || g.attributes.position).count, de = cuenta[m]; cuenta[m] += n; if (abierta) { const u = abierta.at(-1); if (u && u.m === m && u.de + u.n === de) u.n += n; else abierta.push({ m, de, n }); }
      K.pon(g, c, 0, 0, 0, { m, luz: m === 'z' });
    };
    // caja de filo redondo: cada filo toma la luz de sus dos caras
    const caja = (w, h, d, r) => {
      const a = [w / 2, h / 2, d / 2], p = [], n = [], ej = (i, s) => { const v = [0, 0, 0]; v[i] = s; return v; }, pt = (s, i) => s.map((q, j) => q * (a[j] - (j === i ? 0 : r)));
      const tri = (...v) => { const [A, B, C] = v.map(q => q[0]), e = [0, 1, 2].map(i => B[i] - A[i]), f = [0, 1, 2].map(i => C[i] - A[i]), k = v[0][1].map((_, i) => v[0][1][i] + v[1][1][i] + v[2][1][i]), o = (e[1] * f[2] - e[2] * f[1]) * k[0] + (e[2] * f[0] - e[0] * f[2]) * k[1] + (e[0] * f[1] - e[1] * f[0]) * k[2]; for (const q of o < 0 ? [v[0], v[2], v[1]] : v) { p.push(...q[0]); n.push(...q[1]); } };
      const S = [-1, 1]; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, k = (i + 2) % 3, e = (x, y, z) => { const v = []; v[i] = x; v[j] = y; v[k] = z; return v; };
        for (const s of S) { const q = (y, z) => [pt(e(s, y, z), i), ej(i, s)]; tri(q(-1, -1), q(1, -1), q(1, 1)); tri(q(-1, -1), q(1, 1), q(-1, 1)); }
        for (const y of S) for (const z of S) { const A = (x) => [pt(e(x, y, z), j), ej(j, y)], B = (x) => [pt(e(x, y, z), k), ej(k, z)]; tri(A(-1), A(1), B(1)); tri(A(-1), B(1), B(-1)); } }
      for (const x of S) for (const y of S) for (const z of S) tri(...[0, 1, 2].map(i => [pt([x, y, z], i), ej(i, [x, y, z][i])]));
      return geo(p, n);
    };
    // canto sin aristas: cada vértice toma el promedio de las caras que lo tocan
    const liso = (g) => { const p = g.attributes.position, n = g.attributes.normal, S = {}, k = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2e4)).join(); for (let i = 0; i < p.count; i++) { const q = S[k(i)] ||= [0, 0, 0]; q[0] += n.getX(i); q[1] += n.getY(i); q[2] += n.getZ(i); } for (let i = 0; i < p.count; i++) { const q = S[k(i)], l = Math.hypot(...q) || 1; n.setXYZ(i, q[0] / l, q[1] / l, q[2] / l); } return g; };
    const forma = (f) => { const s = new T.Shape(); if (Array.isArray(f)) { f.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); } else f(s); return s; };
    const o = {
      T, pon, geo,
      B: (w, h, d, c, x, y, z, e = {}) => pon(caja(w, h, d, Math.min(e.r ?? .008, w / 2.2, h / 2.2, d / 2.2)), c, x, y + h / 2, z, { m: 'p', ...e }),
      Q: (w, h, d, c, x, y, z, e) => pon(new T.BoxGeometry(w, h, d), c, x, y + h / 2, z, e),
      C: (a, b, h, c, x, y, z, e = {}) => pon(new T.CylinderGeometry(a, b, h, vu(e.n || 20)), c, x, y + h / 2, z, e),
      S: (r, c, x, y, z, e = {}) => pon(new T.SphereGeometry(r, vu(e.n || 14), Math.max(3, vu(e.n || 14) * .55 | 0)), c, x, y, z, e),
      // torneado: [radio, alto] de abajo hacia arriba
      L: (pts, c, x, y, z, e = {}) => pon(new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), vu(e.n || 20)), c, x, y, z, e),
      // recortado con canto boleado; z es la cara de atrás
      E: (f, fondo, c, x, y, z, e = {}) => { const b = e.b ?? .004; const g = new T.ExtrudeGeometry(forma(f), { depth: Math.max(.0005, fondo - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: e.bs || (fino < 1 ? 1 : 2), curveSegments: e.cs || 5 }).translate(0, 0, b); pon(e.liso ? liso(g) : g, c, x, y, z, { m: 'p', ...e }); },
      aro: (R, r, c, x, y, z, e = {}) => pon(new T.TorusGeometry(R, r, fino < 1 ? 5 : e.k || 7, vu(e.n || 24), e.arco || 2 * PI), c, x, y, z, { m: 'c', ...e }),
      tubo: (pts, r, c, e = {}) => pon(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => V(...q))), e.n || 14, r, fino < 1 ? Math.min(5, e.k || 5) : e.k || 5), c, 0, 0, 0, e),
      // cinta entre dos orillas de puntos [x, y, z]; lados: 2 si se ve por atrás
      cinta: (a, b, c, e = {}) => { const p = []; for (let i = 0; i < a.length - 1; i++) { p.push(...a[i], ...b[i], ...a[i + 1], ...b[i], ...b[i + 1], ...a[i + 1]); if (e.lados === 2) p.push(...a[i + 1], ...b[i], ...a[i], ...a[i + 1], ...b[i + 1], ...b[i]); } pon(geo(p), c, 0, 0, 0, e); },
      // moldura a inglete: perfil [hacia adentro, z] recorrido alrededor de un rectángulo centrado en (x, y)
      marco: (w, h, perfil, c, x, y, e = {}) => { const p = [], esq = [[-1, -1], [1, -1], [1, 1], [-1, 1]], q = (k, [d, z]) => [esq[k % 4][0] * (w / 2 - d), esq[k % 4][1] * (h / 2 - d), z]; for (let k = 0; k < 4; k++) for (let i = 0; i < perfil.length - 1; i++) { const a = q(k, perfil[i]), b = q(k + 1, perfil[i]), c2 = q(k + 1, perfil[i + 1]), d = q(k, perfil[i + 1]); p.push(...a, ...b, ...c2, ...a, ...c2, ...d); } pon(geo(p), c, x, y, 0, { m: 'p', ...e }); },
      veta: (x, y, z, largo, c, e = {}) => { const a = [], b = [], n = 7, s = e.s || 0, A = e.amp ?? .008; for (let i = 0; i <= n; i++) { const t = i / n, g = (e.g || .004) * Math.sin(PI * (.06 + t * .88)) / 2, q = Math.sin(t * 4.2 + s) * A + Math.sin(t * 9 + s * 2) * A * .3, u = (t - .5) * largo; if (e.v) { a.push([x + q + g, y + u, z]); b.push([x + q - g, y + u, z]); } else { a.push([x + u, y + q - g, z]); b.push([x + u, y + q + g, z]); } } o.cinta(b, a, c, { m: 'p' }); },
      en: (x, y, z, e, f) => { const a = pila, M = mat(x, y, z, e.rx, e.ry, e.rz, e.s || 1); pila = a ? a.clone().multiply(M) : M; f(); pila = a; },
      con: (t, f) => { const a = tono; tono = t; f(); tono = a; },
      parte: (f) => { abierta = []; f(); const r = abierta; abierta = null; return r.map(q => ({ ...q, h: orden.indexOf(q.m) })); }
    };
    return o;
  };
  // mueve los vértices de una parte: f(x, y, z) → [x, y, z], siempre desde su lugar original
  const anima = (g, P, f) => { for (const q of P) { const a = g.children[q.h]?.geometry.attributes.position; if (!a) continue; q.o ||= a.array.slice(q.de * 3, (q.de + q.n) * 3); for (let i = 0; i < q.n; i++) { const r = f(q.o[i * 3], q.o[i * 3 + 1], q.o[i * 3 + 2]); a.array.set(r, (q.de + i) * 3); } a.clearUpdateRanges(); for (const s of (a.toca = (a.toca || []).filter(u => u !== q).concat(q))) a.addUpdateRange(s.de * 3, s.n * 3); a.needsUpdate = true; } };

  const PARTES = {}; // lo que se mueve de cada objeto; vive lo toma la primera vez que corre

  // destello: una estrella chica que se apaga sola si vive deja de correr
  let luz = null;
  const estrella = (g, r) => {
    const T = window.TRES, p = []; for (let i = 0; i < 8; i++) { const q = (k) => { const a = k * PI / 4, R = k % 2 ? r * .13 : k % 4 ? r * .62 : r; return [Math.sin(a) * R, Math.cos(a) * R, 0]; }; p.push(0, 0, r * .1, ...q(i + 1), ...q(i)); }
    luz ||= new T.MeshBasicMaterial({ color: '#FFF8E0' }); const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.Mesh(b, luz); m.visible = false; m.onAfterRender = () => { m.visible = false; }; g.add(m); return m;
  };
  const brilla = (e, x, y, z, k) => { e.visible = k > .02; e.position.set(x, y, z); e.scale.setScalar(Math.max(.02, k)); e.rotation.z = k * .5; };

  // letra de gis: se dibuja aparte, se le come el grano y se pasa a la pizarra
  const gis = (g, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x); x.globalCompositeOperation = 'destination-out'; let s = 7; const az = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < w * h / 42; i++) { x.globalAlpha = .25 + az() * .5; x.fillRect(az() * w, az() * h, 1 + az() * 1.6, 1 + az() * 1.6); } g.drawImage(c, 0, 0); };

  /* ---------- los nueve trofeos: caben en .3 de ancho y .34 de alto ---------- */
  const BASE = (t, redonda, c = TINTA) => { if (redonda) { t.L([[.1, 0], [.104, .006], [.104, .026], [.096, .034], [.078, .034]], c, 0, 0, 0, { m: 'p', n: 24 }); t.L([[.083, .034], [.083, .043], [.076, .047], [.02, .047]], ORO, 0, 0, 0, { m: 'c', n: 24 }); } else { t.B(.212, .034, .15, c, 0, 0, 0, { r: .007 }); t.B(.18, .014, .12, ORO, 0, .033, 0, { r: .004, m: 'c' }); } };
  const PALOMA = (k) => [[-.5, .02], [-.3, .22], [-.1, .02], [.34, .46], [.54, .26], [-.1, -.38]].map(([x, y]) => [x * k, y * k]);
  const LOGRO = [
    (t, P) => { // Primer paso: un camino que sube la loma hasta la bandera
      BASE(t, 0, NOGAL); const A = .118, H = .14, F = .066, y0 = .046, en = (x, y, k) => { const z = Math.sqrt(Math.max(.0001, 1 - (x / A) ** 2 - (y / H) ** 2)); return [x * k, y0 + y * k, z * F * k]; };
      t.pon(new t.T.SphereGeometry(1, 20, 8, 0, 2 * PI, 0, PI / 2), MENTA, 0, y0, 0, { sx: A, sy: H, sz: F, m: 'p' });
      const via = (s) => [Math.sin(s * 7.4 + .5) * .05 * (1 - s * .7), s * H * .93], orilla = (s, an, k, l) => { const [x, y] = via(s); return en(x + l * an, y, k); }, S = [...Array(19)].map((_, i) => i / 18);
      t.cinta(S.map(s => orilla(s, .022 - s * .014, 1.035, -1)), S.map(s => orilla(s, .022 - s * .014, 1.035, 1)), '#3A3F4E', { m: 'p' });
      for (let i = 0; i < 6; i++) { const q = [.03, .07, .11].map(d => i * .15 + d); t.cinta(q.map(s => orilla(s, .0035 - s * .002, 1.065, -1)), q.map(s => orilla(s, .0035 - s * .002, 1.065, 1)), '#FFF3CF', { m: 'p' }); }
      t.C(.0045, .0055, .15, ORO, 0, y0 + H - .006, 0, { m: 'c', n: 10 }); t.S(.0105, ORO, 0, y0 + H + .15, 0, { m: 'c', n: 10 });
      P.bandera = t.parte(() => { const a = [], b = []; for (let i = 0; i <= 8; i++) { const u = i / 8, z = Math.sin(u * 5) * .008 * u; a.push([.003 + u * .098, y0 + H + .066 + u * .036, z]); b.push([.003 + u * .098, y0 + H + .138 - u * .036, z]); } t.cinta(a, b, '#F26B55', { m: 'z', lados: 2 }); });
      for (const [x, s] of [[-.088, 1], [.084, .8]]) { t.C(.004, .005, .02, NOGAL, x, y0, .038, { n: 7 }); t.L([[0, 0], [.018 * s, 0], [.006, .03 * s], [.014 * s, .03 * s], [0, .068 * s]], '#3E9E78', x, y0 + .016, .038, { n: 8, m: 'p' }); } },
    (t, P) => { // Constante: el fuego que no se apaga
      BASE(t, 1); t.L([[.05, .046], [.03, .056], [.014, .072], [.014, .088], [.024, .096], [.05, .106], [.078, .132], [.086, .152], [.08, .154], [0, .134]], ORO, 0, 0, 0, { m: 'c', n: 26 }); t.aro(.085, .005, ORO, 0, .153, 0, { rx: PI / 2, k: 5 }); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .39; t.S(.0055, CORAL, Math.cos(a) * .0735, .1275, Math.sin(a) * .0735, { n: 7, m: 'p' }); }
      const llama = (k) => (s) => { s.moveTo(0, 0); for (const c of [[-.05, 0, -.082, .034, -.066, .074], [-.06, .092, -.05, .1, -.05, .116], [-.036, .108, -.03, .096, -.028, .084], [-.022, .12, -.008, .15, .016, .186], [.012, .152, .03, .136, .036, .11], [.046, .118, .05, .128, .05, .142], [.07, .116, .078, .082, .07, .052], [.064, .02, .04, 0, 0, 0]]) s.bezierCurveTo(...c.map(v => v * k)); };
      P.llama = t.parte(() => { [[1, .05, '#F0563F', 0, .136, -.03, .008], [.7, .036, '#FF9A4A', -.001, .137, .002, .005], [.42, .024, '#FFE06A', .001, .138, .024, .004]].forEach(([k, f, c, x, y, z, b]) => t.E(llama(k), f, c, x, y, z, { b, cs: 3, m: 'z', liso: 1 })); }); },
    (t) => { // Aprobado: la copa
      BASE(t, 1, '#7A3328'); t.L([[.055, .046], [.02, .066], [.013, .084], [.02, .096], [.013, .106], [.052, .136], [.076, .168], [.086, .212], [.089, .268], [.097, .287], [.097, .294], [.089, .296], [.08, .26], [0, .2]], ORO, 0, 0, 0, { m: 'c', n: 30 });
      t.L([[.0895, .246], [.0915, .249], [.0925, .263], [.0905, .266]], CORAL, 0, 0, 0, { m: 'p', n: 30 });
      for (const s of [-1, 1]) t.tubo([[s * .084, .262, 0], [s * .112, .28, 0], [s * .139, .258, 0], [s * .134, .214, 0], [s * .106, .186, 0], [s * .078, .18, 0]], .0078, ORO, { m: 'c', n: 9, k: 7 });
      t.pon(new t.T.CylinderGeometry(.047, .05, .016, 28), MENTA, 0, .2, .084, { rx: PI / 2 + .09, m: 'p' }); t.aro(.048, .0045, ORO, 0, .2, .091, { rx: .09, k: 6, n: 28 }); t.E(PALOMA(.064), .012, '#FFFDF4', .001, .198, .089, { b: .003, rx: .09 }); },
    (t) => { // Ojo de lupa: la lupa encuentra la etiqueta
      BASE(t, 0); const x = -.046, y = .225; t.L([[.084, 0], [.06, .009], [.03, .0145], [0, .016]], '#CFE3FF', x, y, 0, { rx: PI / 2, m: 'p', n: 30 }); t.aro(.087, .0125, ORO, x, y, 0, { n: 32, k: 9 });
      t.en(x, y, .0165, { rz: .5 }, () => { t.E([[-.05, -.026], [.022, -.026], [.05, 0], [.022, .026], [-.05, .026]], .012, LAV, 0, 0, 0, { b: .003 }); t.aro(.0068, .0025, ORO, .029, 0, .0125, { k: 5, n: 14 }); for (const [u, w] of [[-.036, .006], [-.026, .003], [-.019, .007], [-.008, .003], [0, .005]]) t.Q(w, .03, .003, TINTA, u, -.015, .0128, { m: 'p' }); });
      t.en(x, y, 0, { rz: .6 }, () => { t.C(.013, .015, .024, ORO, 0, -.121, 0, { m: 'c', n: 16 }); t.L([[.008, -.2], [.0165, -.192], [.018, -.165], [.0145, -.135], [.0145, -.12]], CORAL, 0, 0, 0, { m: 'p', n: 16 }); });
      t.L([[.032, .046], [.03, .054], [.021, .062], [.021, .078], [.018, .08], [0, .07]], ORO, .066, 0, 0, { m: 'c', n: 18 }); },
    (t) => { // Buena memoria: el foco prendido
      BASE(t, 1, '#3D4A8C'); t.L([[.048, .046], [.046, .058], [.038, .064], [.038, .07], [.043, .075], [.037, .08], [.042, .086], [.036, .091], [.04, .097], [.032, .11]], ORO, 0, 0, 0, { m: 'c', n: 22 });
      t.L([[.031, .106], [.034, .122], [.05, .15], [.066, .18], [.072, .212], [.066, .246], [.046, .274], [0, .289]], '#FFDC86', 0, 0, 0, { m: 'p', n: 28 });
      const R = .091, y = .212; t.aro(R, .0042, ORO, 0, y, 0, { k: 6, n: 30, arco: PI * 1.5, rz: -PI / 4 }); for (const s of [-1, 1]) t.C(.0042, .0042, .1, ORO, s * R * .7071, .046, 0, { m: 'c', n: 8 });
      for (let i = -3; i < 4; i++) { const a = i * .56, l = i % 2 ? .022 : .03; t.en(Math.sin(a) * (R + .002 + l / 2), y + Math.cos(a) * (R + .002 + l / 2), 0, { rz: -a }, () => t.C(.0045, .0062, l, i % 2 ? CORAL : ORO, 0, -l / 2, 0, { n: 8, m: i % 2 ? 'p' : 'c' })); }
      const pf = [[-.014, .166], [-.021, .198], [-.016, .214], [-.0105, .198], [-.0055, .214], [0, .198], [.0055, .214], [.0105, .198], [.016, .214], [.021, .198], [.014, .166]]; t.tubo(pf.map(([x, y]) => [x, y, Math.sqrt((.0595 + (Math.min(y, .21) - .166) * .29) ** 2 - x * x) + .0005]), .0028, '#FFFCEB', { m: 'z', n: 22, k: 4 }); },
    (t, P) => { // Buenas cuentas: un ábaco con sus monedas
      BASE(t, 0, '#2F5D54'); for (const s of [-1, 1]) { t.B(.02, .262, .026, CORAL, s * .116, .03, -.012, { r: .006 }); t.S(.0125, ORO, s * .116, .3, -.012, { m: 'c', n: 10 }); } t.B(.25, .02, .03, CORAL, 0, .268, -.012, { r: .006 }); t.B(.25, .018, .03, CORAL, 0, .047, -.012, { r: .006 });
      const col = [AMA, '#6FD3AE', LAV, ROSA], iz = [3, 1, 4, 2], cuenta = [[.004, -.0105], [.0205, 0], [.004, .0105]]; for (let j = 0; j < 4; j++) { const y = .245 - j * .05; t.C(.003, .003, .22, ORO, 0, y - .11, -.012, { rz: PI / 2, m: 'c', n: 7 }); for (let i = 0; i < 5; i++) t.L(cuenta, col[j], i < iz[j] ? -.093 + i * .0215 : .093 - (4 - i) * .0215, y, -.012, { rz: PI / 2, n: 11, m: 'p' }); }
      for (let i = 0; i < 3; i++) t.C(.024, .024, .008, ORO, .06 + (i % 2) * .003, .047 + i * .0086, .036, { m: 'c', n: 18 }); t.en(-.045, .0745, .04, { rx: -.28 }, () => { t.C(.0285, .0285, .009, ORO, 0, -.0045, 0, { rx: PI / 2, m: 'c', n: 22 }); t.aro(.0265, .0022, ORO, 0, 0, .005, { k: 5, n: 22 }); t.tubo([[.0095, .009, .006], [0, .0135, .006], [-.0095, .0075, .006], [0, 0, .006], [.0095, -.0075, .006], [0, -.0135, .006], [-.0095, -.009, .006]], .0022, NOGAL, { m: 'p', n: 12, k: 4 }); t.Q(.0035, .036, .003, NOGAL, 0, -.018, .0055, { m: 'p' }); }); },
    (t, P) => { // Con la ley en la mano: el libro abierto en su atril
      BASE(t, 0, '#4B3A86'); t.L([[.042, .046], [.036, .054], [.012, .064], [.009, .1], [.016, .11], [.009, .12], [.009, .17]], ORO, 0, 0, -.018, { m: 'c', n: 16 });
      t.en(0, .112, .012, { rx: -.42 }, () => {
        t.B(.27, .014, .05, ORO, 0, -.012, .012, { r: .004, m: 'c' }); t.B(.27, .018, .008, ORO, 0, 0, .034, { r: .003, m: 'c' });
        for (const s of [-1, 1]) t.B(.137, .19, .01, '#2F9C78', s * .068, .003, -.011, { r: .004, ry: s * -.06 }); t.C(.009, .009, .19, '#2F9C78', 0, .003, -.01, { m: 'p', n: 10 });
        const hoja = (s) => { const q = [...Array(8)].map((_, i) => { const u = i / 7; return [s * u * .126, .004 + Math.sin(Math.pow(u, .62) * PI) * .017 + u * .007]; }); return [...q, [s * .126, -.004], [0, -.006]]; };
        for (const s of [-1, 1]) { const H = hoja(s); t.pon(new t.T.ExtrudeGeometry((() => { const f = new t.T.Shape(); H.forEach(([x, z], i) => i ? f.lineTo(x, -z) : f.moveTo(x, -z)); f.closePath(); return f; })(), { depth: .176, bevelEnabled: false }), '#FFF8E6', 0, .01, 0, { rx: -PI / 2, m: 'm' });
          const zx = (x) => { const u = Math.abs(x) / .126; return .004 + Math.sin(Math.pow(u, .62) * PI) * .017 + u * .007; }, raya = (a, b, y, g, c) => { const A = [], B = []; for (let i = 0; i < 5; i++) { const x = a + (b - a) * i / 4; A.push([x, y, zx(x) + .002]); B.push([x, y + g, zx(x) + .002]); } t.cinta(B, A, c, { m: 'm' }); };
          if (s > 0) { raya(.022, .07, .16, .009, CORAL); for (let i = 0; i < 7; i++) raya(.022, i === 6 ? .075 : .108, .138 - i * .0165, .0045, '#A99C86'); } else { for (let i = 0; i < 3; i++) raya(-.108, i === 2 ? -.05 : -.022, .054 - i * .0165, .0045, '#A99C86'); } }
        for (const [d, k] of [[.011, 1], [-.011, -1]]) t.tubo([[.013, .009], [.002, .0165], [-.0115, .009], [0, 0], [.0115, -.009], [-.002, -.0165], [-.013, -.009]].map(([x, y]) => [-.065 + x, .126 + y * 1.05 + d, .0255]), .0036, ORO, { m: 'c', n: 12 });
        P.cinta = t.parte(() => { const a = [], b = []; for (let i = 0; i <= 8; i++) { const u = i / 8, y = .188 - u * .236, z = .01 + Math.sin(u * PI) * .006 + (u > .78 ? (u - .78) * .15 : 0) + .004; a.push([-.0055, y, z + (u > .7 ? .024 : 0)]); b.push([.0055, y, z + (u > .7 ? .024 : 0)]); } t.cinta(b, a, CORAL, { m: 'p', lados: 2 }); });
      }); },
    (t, P) => { // Buen criterio: la balanza pesa lo que te cuentan
      BASE(t, 0, NOGAL); t.L([[.04, .046], [.034, .056], [.014, .066], [.009, .084], [.0085, .2], [.014, .21], [.0085, .222], [.0085, .29]], ORO, 0, 0, -.01, { m: 'c', n: 16 });
      const y = .288; P.viga = t.parte(() => { t.E([[-.118, -.005], [-.03, -.009], [0, -.014], [.03, -.009], [.118, -.005], [.118, .005], [.03, .01], [0, .016], [-.03, .01], [-.118, .005]], .012, ORO, 0, y, .0, { m: 'c', b: .002, bs: 1 }); t.C(.0165, .0165, .01, AZUL, 0, y - .005, .015, { rx: PI / 2, m: 'p', n: 18 }); t.aro(.0165, .0028, ORO, 0, y, .019, { k: 5, n: 18 }); t.S(.0115, ORO, 0, y + .024, .006, { m: 'c', n: 10 }); });
      P.platos = [-1, 1].map(s => t.parte(() => { const x = s * .112, yp = .142, q = [[-.043, .012], [.043, .012], [0, -.036]]; for (const [u, w] of q) { const d = Math.hypot(u, w), l = Math.hypot(d, y - yp - .006); t.pon(new t.T.CylinderGeometry(.0017, .0017, l, 4, 1, true), ORO, x + u / 2, (y + yp) / 2 + .003, .006 + w / 2, { rz: Math.atan2(u, y - yp), rx: -Math.atan2(w, y - yp), m: 'c' }); } t.aro(.006, .002, ORO, x, y, .006, { ry: PI / 2, k: 4, n: 10 });
        t.L([[0, -.014], [.03, -.01], [.05, .006], [.046, .007], [.03, -.002], [0, -.005]], ORO, x, yp, .006, { m: 'c', n: 20 });
        if (s < 0) { t.E((f) => { f.moveTo(-.024, .012); f.quadraticCurveTo(-.031, .012, -.031, .02); f.lineTo(-.031, .04); f.quadraticCurveTo(-.031, .049, -.022, .049); f.lineTo(.022, .049); f.quadraticCurveTo(.031, .049, .031, .04); f.lineTo(.031, .02); f.quadraticCurveTo(.031, .012, .022, .012); f.lineTo(-.004, .012); f.lineTo(-.014, -.001); f.lineTo(-.015, .012); }, .02, AZUL, x, yp, -.002, { b: .004, cs: 3 }); for (let i = -1; i < 2; i++) t.S(.0042, '#FFFFFF', x + i * .014, yp + .031, .0185, { n: 8, m: 'p' }); }
        else { t.L([[.022, -.004], [.024, .026], [.007, .033], [.01, .046], [0, .053]], '#3D5FA8', x, yp, .006, { m: 'p', n: 18 }); t.L([[.0245, .011], [.0252, .012], [.0252, .017], [.0245, .018]], ORO, x, yp, .006, { m: 'c', n: 18 }); } })); },
    (t) => { // Todo en orden: el pedimento revisado y su sello
      BASE(t, 0, '#8C3A46'); t.en(-.018, .046, -.03, { rx: -.12 }, () => { t.B(.18, .235, .012, NOGAL, 0, 0, -.008, { r: .004 }); t.B(.158, .21, .005, '#FFFBEF', 0, .008, .0015, { r: .0018, m: 'm' }); t.B(.07, .022, .016, ORO, 0, .212, .002, { r: .005, m: 'c' }); t.aro(.011, .0035, ORO, 0, .238, .002, { k: 6, n: 16 }); t.Q(.082, .01, .002, NAR, -.022, .186, .0048);
        for (let i = 0; i < 4; i++) { const y = .158 - i * .034; t.Q(.022, .022, .006, i < 3 ? MENTA : '#E8DEC6', -.058, y - .005, .004, { m: 'p' }); if (i < 3) t.E(PALOMA(.021), .004, '#FFFFFF', -.0585, y + .005, .0095, { b: .0009, bs: 1 }); t.Q(.086, .005, .002, '#A99C86', .015, y + .007, .0048); t.Q(.056, .004, .002, '#CFC4AE', 0, y - .002, .0048); } });
      t.en(.062, .046, .022, { ry: -.18 }, () => { t.B(.076, .012, .054, '#B2384A', 0, 0, 0, { r: .003, m: 'p' }); t.B(.082, .026, .06, NAR, 0, .011, 0, { r: .006 }); t.L([[.026, .036], [.026, .043], [.016, .048]], ORO, 0, 0, 0, { m: 'c', n: 18 }); t.L([[.014, .044], [.0115, .062], [.012, .082], [.02, .1], [.0265, .12], [.024, .138], [.012, .149], [0, .151]], '#8C4B2C', 0, 0, 0, { m: 'p', n: 20 }); }); }
  ];
  const NOMBRE = ['Primer paso', 'Constante', 'Aprobado', 'Ojo de lupa', 'Buena memoria', 'Buenas cuentas', 'Con la ley', 'Buen criterio', 'Todo en orden'];
  // sin ganar: el mismo relieve, en barro de un solo color
  const barro = () => { const a = new window.TRES.Color(oscuro() ? '#3C4468' : '#A58A69'), b = new window.TRES.Color(oscuro() ? '#8690BC' : '#E2D2B8'), c = new window.TRES.Color(); return (q) => { c.set(q); return [c.clone().copy(a).lerp(b, lim(Math.sqrt(c.r * .3 + c.g * .59 + c.b * .11), 0, 1)), 'h']; }; };

  const PX = (i) => -.49 + (i % 3) * .49, PY = (i) => [1.91, 1.485, 1.04][i / 3 | 0], TZ = .005;
  CUARTO.cosa('logros', {
    f: [0, 1.68, 0, 1.76, 1.5], v: (D) => [D.logros],
    arma: (K, D) => {
      const t = taller(K, .67), N = oscuro(), ma = '#C98B54', o = '#B4753F', cl = '#DBA069', ve = '#BB7D45', fo = N ? '#7A5137' : '#A06A40', z = -.02, { B, Q, C, S, L, veta } = t, P = {};
      // mueble de abajo: zócalo, puertas de tablero con su moldura, bisagras y jaladeras
      B(1.56, .08, .3, '#8A5A36', 0, 0, z); B(1.6, .92, .32, ma, 0, .08, z, { r: .012 }); B(1.66, .03, .36, o, 0, .965, z + .005); B(1.68, .05, .38, cl, 0, .99, z + .01, { r: .014 });
      for (const s of [-1, 1]) { const x = s * .39; B(.75, .8, .03, o, x, .13, .15, { r: .01 }); t.marco(.63, .68, [[0, .1655], [.006, .178], [.018, .178], [.03, .168], [.034, .1655]], cl, x, .53); B(.5, .55, .014, '#C68A4D', x, .255, .16, { r: .007 });
        for (let i = 0; i < 6; i++) veta(x - .19 + i * .076, .53, .1682, .46 - (i % 3) * .05, ve, { v: 1, s: i * 1.7 + s, amp: .005, g: i % 2 ? .016 : .009 }); for (const i of [0, 1]) { veta(x, .185 + i * .69, .1662, .6, ve, { s: i + s, amp: .004 }); veta(x - s * -.345, .53, .1662, .66, ve, { v: 1, s: i * 2 + s, amp: .004 }); }
        L([[.022, 0], [.022, .004], [.008, .007], [.007, .018], [.016, .024], [.02, .034], [.014, .043], [0, .045]], ORO, s * .048, .62, .165, { rx: PI / 2, m: 'c', n: 18 }); for (const y of [.27, .76]) { C(.007, .007, .07, ORO, s * .771, y, .168, { m: 'c', n: 10 }); } }
      B(.022, .05, .005, ORO, .05, .53, .166, { r: .002, m: 'c' }); C(.005, .005, .002, TINTA, .05, .556, .171, { rx: PI / 2, n: 10 }); Q(.004, .012, .002, TINTA, .05, .543, .1715);
      // librero: fondo de duela, costados y repisas con canto
      Q(1.54, 1.28, .03, fo, 0, 1.02, -.15); for (let i = 1; i < 11; i++) Q(.007, 1.24, .004, N ? '#55361F' : '#7C4D2B', -.77 + i * .14, 1.04, -.1335);
      for (const s of [-1, 1]) { B(.055, 1.26, .31, o, s * .775, 1.03, z, { r: .01 }); B(.07, 1.24, .014, cl, s * .772, 1.04, .138, { r: .005 }); for (const d of [-.016, .012]) veta(s * .772 + d, 1.66, .1457, 1.1, ve, { v: 1, s: d * 90 + s, amp: .004 }); }
      for (const y of [1.445, 1.87]) { B(1.5, .036, .28, ma, 0, y + .004, z, { r: .006 }); B(1.476, .052, .016, cl, 0, y - .01, .122, { r: .005 }); }
      B(1.62, .03, .34, o, 0, 2.27, z); for (let i = 0; i < 21; i++) Q(.042, .032, .02, cl, -.75 + i * .075, 2.246, .134); B(1.66, .02, .36, cl, 0, 2.295, z + .005, { r: .006 }); B(1.72, .046, .39, ma, 0, 2.314, z + .01, { r: .014 }); for (let i = 0; i < 3; i++) t.en(0, 2.364, -.11 + i * .09, { rx: -PI / 2 }, () => veta((i % 2) * .1 - .05, 0, 0, 1.3 - i * .1, ve, { s: i * 2.1, amp: .01, g: .006 }));
      // trofeos y sus placas
      const ap = barro(); D.logros.forEach((si, i) => {
        const p = {}; t.en(PX(i), PY(i), TZ, { s: 1.05 }, () => si ? LOGRO[i](t, p) : t.con(ap, () => LOGRO[i](t, {}))); if (si) P[i] = p; const y = i < 6 ? PY(i) - .046 : .993, zz = i < 6 ? .13 : .18;
        B(.29, .042, .008, si ? '#E8B547' : N ? '#6A6F86' : '#B59F7E', PX(i), y, zz + .001, { r: .003, m: si ? 'p' : 'h' }); for (const s of [-1, 1]) t.pon(new t.T.SphereGeometry(.0042, 7, 2), si ? '#FFE3A0' : N ? '#8A90AC' : '#9C8665', PX(i) + s * .134, y + .021, zz + .005, { m: si ? 'c' : 'h', sz: .6 });
      });
      for (let f = 0; f < 3; f++) K.letra(1.3, .042, f < 2 ? PY(f * 3) - .025 : 1.014, f < 2 ? .1372 : .1872, Object.assign((g, w, h) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = L8(800, h * .68); for (let j = 0; j < 3; j++) { const si = D.logros[f * 3 + j]; g.fillStyle = si ? '#3F2606' : N ? '#C9CFEA' : '#5E4A30'; g.fillText(NOMBRE[f * 3 + j], w / 2 + (j - 1) * .49 / 1.3 * w, h * .54); } }, { px: 2048 }));
      // cosas en las repisas: contenedores de juguete, libros y una planta
      t.en(-.245, 1.04, -.07, { ry: .12 }, () => { [[CORAL, 0, 0], [AZUL, .004, .05], [AMA, -.003, .1]].forEach(([c, x, y]) => { B(.11, .048, .05, c, x, y, 0, { r: .003 }); for (let i = 0; i < 5; i++) Q(.008, .036, .003, c, x - .04 + i * .02, y + .006, .026, { m: 'p' }); }); });
      t.en(.245, 1.485, -.07, { ry: -.15 }, () => { [['#3D63C9', .14, .1, .03], [CORAL, .128, .094, .024], ['#2F9C78', .11, .088, .028]].reduce((y, [c, w, d, h], i) => { B(w, h, d, c, (i - 1) * .004, y, 0, { r: .004, ry: i * .09 }); Q(w - .006, h - .01, d, '#FFF6E0', (i - 1) * .004 + .006, y + .005, .003, { ry: i * .09 }); return y + h; }, 0); });
      t.en(.245, 1.91, -.075, {}, () => { L([[.026, 0], [.036, .05], [.04, .052], [.04, .062], [.034, .062], [.03, .052], [0, .052]], '#E8735A', 0, 0, 0, { m: 'p', n: 18 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .012 + i * .0028; S(.02, i % 2 ? '#4FA877' : '#3B8E63', Math.cos(a) * r, .098 - i * .003, Math.sin(a) * r, { n: 7, sx: .5, sy: 1.6, sz: .5, rz: -Math.cos(a) * (.2 + i * .08), rx: Math.sin(a) * (.2 + i * .08), m: 'p' }); } });
      PARTES.logros = P;
    },
    vive: (g, t, D) => {
      const u = g.userData, P = u.P ||= PARTES.logros || {}; u.e ||= estrella(g, .045); const G = D.logros.map((s, i) => s ? i : -1).filter(i => i >= 0); if (!G.length) return;
      const E = 1.05, loc = (i, f) => (x, y, z) => { const q = f((x - PX(i)) / E, (y - PY(i)) / E, (z - TZ) / E); return [PX(i) + q[0] * E, PY(i) + q[1] * E, TZ + q[2] * E]; };
      if (P[0]?.bandera) anima(g, P[0].bandera, loc(0, (x, y, z) => { const k = lim(x / .1, 0, 1); return [x, y + Math.sin(t * 2.6 - k * 4) * .004 * k, z + Math.sin(t * 3.4 - k * 5) * .011 * k]; }));
      if (P[1]?.llama) anima(g, P[1].llama, loc(1, (x, y, z) => { const k = lim((y - .136) / .186, 0, 1), k2 = k * k; return [x + (Math.sin(t * 4.3 - k * 3) * .011 + Math.sin(t * 7.1) * .004) * k2, y + Math.sin(t * 5.2) * .007 * k2, z + Math.sin(t * 3.7 - k * 2) * .006 * k2]; }));
      if (P[7]?.viga) { const a = Math.sin(t * 1.1) * .07, c = Math.cos(a), s = Math.sin(a); anima(g, P[7].viga, loc(7, (x, y, z) => [x * c - (y - .288) * s, .288 + x * s + (y - .288) * c, z])); P[7].platos.forEach((p, i) => { const d = (i ? 1 : -1) * .112; anima(g, p, loc(7, (x, y, z) => [x + d * (c - 1) + (.288 - y) * Math.cos(t * 1.1) * .05, y + d * s, z])); }); }
      // un destello cruza, por turnos, cada trofeo ganado
      const T = 2.6, n = Math.floor(t / T), k = (t / T - n) / .42, i = G[n % G.length]; if (k < 1) brilla(u.e, PX(i) - .075 + k * .15, PY(i) + .13 + k * .15, TZ + .13, Math.sin(k * PI));
    }
  });

  /* ---------- la semana: cada día es una pila de contenedores en el muelle de la pizarra ---------- */
  const DX = (i) => -.49 + i * .15, PISO = .112, ALTO = .36;
  CUARTO.cosa('semana', {
    f: [0, .37, .05, 1.42, 1], h: [1.3, .95, .25, .36], v: (D) => [D.sem, D.meta, D.racha, D.dias],
    arma: (K, D) => {
      const t = taller(K), { B, Q, C, L, veta } = t, ma = '#B9783F', cl = '#CF8F52', ve = '#925A2C', tope = Math.max(D.meta, ...D.sem), alto = (v) => Math.max(.05, ALTO * v / tope), P = {}, hoy = 6;
      // marco a inglete con esquineros de latón
      Q(1.24, .78, .024, '#5A3A24', 0, -.01, 0); t.marco(1.32, .86, [[0, -.012], [0, .05], [.008, .06], [.03, .064], [.04, .058], [.046, .046], [.056, .042], [.06, .024], [.06, .012]], ma, 0, .38);
      for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { veta((i - 1) * .42, .38 + s * (.411 - (i % 2) * .006), .0645, .36, ve, { s: i * 2 + s, amp: .002, g: .003 }); if (i < 2) veta(s * (.641 - i * .005), .26 + i * .26, .0645, .3, ve, { v: 1, s: i * 2 + s, amp: .002, g: .003 }); }
        for (const q of [-1, 1]) { t.en(s * .66, .38 + q * .43, .062, { rz: s > 0 ? q > 0 ? PI : PI / 2 : q > 0 ? -PI / 2 : 0 }, () => { t.E([[-.003, -.003], [.085, -.003], [.085, .03], [.04, .04], [.03, .085], [-.003, .085]], .008, '#E8B547', 0, 0, 0, { b: .002, bs: 1 }); for (const [x, y] of [[.068, .014], [.014, .068]]) t.pon(new t.T.SphereGeometry(.0052, 8, 4), '#FFE3A0', x, y, .008, { m: 'c', sz: .6 }); }); } }
      // lo escrito con gis
      const pinta = Object.assign((g, w, h) => {
        const k = w / 1.2, X = (x) => (x + .6) * k, Y = (y) => h - (y - .01) * k; g.fillStyle = '#27463F'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.globalAlpha = .028; g.fillStyle = '#EAF6EE'; g.beginPath(); g.ellipse((i * 337) % w, (i * 191) % h, w * .12, h * .035, -.35, 0, 7); g.fill(); } g.globalAlpha = 1;
        gis(g, w, h, (x) => {
          x.textBaseline = 'middle'; x.lineCap = 'round'; x.textAlign = 'left'; x.fillStyle = '#FFF8E8'; x.font = L8(800, .09 * k); x.fillText('Esta semana', X(-.555), Y(.667)); x.textAlign = 'right'; x.fillStyle = AMA; x.fillText(`${D.racha} ${D.racha === 1 ? 'día' : 'días'}`, X(.555), Y(.667));
          const ym = Y(PISO + ALTO * D.meta / tope); x.strokeStyle = x.fillStyle = '#FFE7A8'; x.lineWidth = .005 * k; x.setLineDash([.022 * k, .018 * k]); x.beginPath(); x.moveTo(X(-.57), ym); x.lineTo(X(.49), ym); x.stroke(); x.font = L8(700, .032 * k); x.textAlign = 'center'; x.fillText('meta', X(.543), ym);
          // día sin estudiar: su lugar marcado, vacío
          x.strokeStyle = '#A9CDBF'; x.lineWidth = .0045 * k; x.setLineDash([.014 * k, .012 * k]); D.sem.forEach((v, i) => { if (v) return; x.beginPath(); x.roundRect(X(DX(i) - .056), Y(PISO + .08), .112 * k, .068 * k, .008 * k); x.stroke(); });
        });
      }, { px: 1280 });
      K.letra(1.2, .74, .38, .018, pinta);
      // muelle con las letras de los días al frente
      B(1.17, .1, .13, '#8A5A36', 0, .01, .077, { r: .006 }); B(1.18, .012, .138, cl, 0, .1, .078, { r: .004 }); B(1.13, .07, .006, '#27463F', 0, .02, .142, { r: .002, m: 'm' });
      K.letra(1.12, .068, .055, .1462, Object.assign((g, w, h) => { const k = w / 1.12; gis(g, w, h, (x) => { x.textAlign = 'center'; x.textBaseline = 'middle'; D.dias.forEach((d, i) => { const c = (DX(i) + .56) * k; if (i === hoy) { x.strokeStyle = AMA; x.lineWidth = h * .06; x.beginPath(); x.roundRect(c - h * .8, h * .07, h * 1.6, h * .86, h * .36); x.stroke(); } x.fillStyle = D.sem[i] >= D.meta ? AMA : D.sem[i] ? '#FFF8E8' : '#A9CDBF'; x.font = L8(800, h * .74); x.fillText(d, c, h * .54); }); }); }, { px: 1280 }));
      // contenedores: lámina acanalada, postes y rieles
      const perfil = (w, d) => { const p = [], n = 7, r = .005, paso = (w - .02) / n, x0 = -w / 2 + .01; p.push([-w / 2, 0], [-w / 2, d]); for (let i = 0; i < n; i++) { const x = x0 + i * paso; p.push([x + paso * .1, d], [x + paso * .28, d - r], [x + paso * .72, d - r], [x + paso * .9, d]); } p.push([w / 2, d], [w / 2, 0]); return p.map(([x, y]) => [x, -y]).reverse(); };
      const PE = perfil(.122, .088), caja = (x, y, h, c) => { const z = .05, os = '#' + new t.T.Color(c).multiplyScalar(.72).getHexString(); const f = new t.T.Shape(); PE.forEach(([a, b], i) => i ? f.lineTo(a, b) : f.moveTo(a, b)); f.closePath(); t.pon(new t.T.ExtrudeGeometry(f, { depth: h - .006, bevelEnabled: false }), c, x, y + .003, z, { rx: -PI / 2, m: 'p' });
        for (const q of [0, h - .0095]) Q(.13, .0085, .096, c, x, y + .0005 + q, z + .044, { m: 'p' }); for (const s of [-1, 1]) { Q(.011, h - .001, .011, c, x + s * .0602, y + .0005, z + .0875, { m: 'p' }); for (const q of [0, h - .0115]) Q(.0135, .0105, .0135, os, x + s * .0602, y + .0005 + q, z + .0878, { m: 'p' }); for (let i = 0; i < 4; i++) Q(.003, h - .022, .009, c, x + s * .0615, y + .011, z + .014 + i * .019, { m: 'p' }); } };
      D.sem.forEach((v, i) => {
        const x = DX(i); if (!v) { for (const a of [-1, 1]) for (const b of [-1, 1]) { Q(.016, .003, .016, ORO, x + a * .054, PISO, .094 + b * .036, { m: 'c' }); C(.004, .005, .009, ORO, x + a * .054, PISO + .003, .094 + b * .036, { m: 'c', n: 8 }); } return; }
        const H = alto(v), n = Math.max(1, Math.round(H / .074)), h = H / n; for (let j = 0; j < n; j++) caja(x + (j % 2 ? .002 : -.001), PISO + j * h, h, CONT[(i * 2 + j * 3) % 5]);
      });
      // grúa: riel de latón y su gancho, que espera arriba de hoy
      const yr = .56, zr = .1; for (const s of [-1, 1]) { C(.01, .01, .09, ORO, s * .575, yr - .045, .06, { rx: PI / 2, m: 'c', n: 10 }); t.pon(new t.T.SphereGeometry(.0135, 12, 7), ORO, s * .575, yr, zr + .004, { m: 'c' }); } C(.0065, .0065, 1.15, ORO, 0, yr - .575, zr, { rz: PI / 2, m: 'c', n: 10 });
      P.carro = t.parte(() => { const x = DX(hoy); B(.056, .026, .034, CORAL, x, yr - .012, zr, { r: .005 }); for (const s of [-1, 1]) C(.008, .008, .006, TINTA, x + s * .016, yr - .002, zr + .019, { rx: PI / 2, n: 12, m: 'p' }); C(.0018, .0018, .024, '#DDE2EA', x, yr - .034, zr, { n: 6 }); B(.022, .01, .016, AMA, x, yr - .042, zr, { r: .003 }); t.aro(.0075, .0022, ORO, x, yr - .0505, zr, { arco: PI * 1.45, rz: PI * .85, k: 5, n: 12 }); });
      // repisa con gises y borrador
      B(.86, .016, .155, cl, 0, -.082, .0605, { r: .004 }); B(.86, .022, .01, ma, 0, -.078, .136, { r: .004 }); for (const s of [-1, 1]) t.E([[0, 0], [.125, 0], [.125, -.01], [.014, -.05], [0, -.05]], .014, ma, s * .36 + .007, -.08, -.018, { ry: -PI / 2, b: .002, bs: 1 });
      [['#FFFFFF', -.3, .09, .08, 0], [AMA, -.19, .07, .1, .2], [ROSA, -.1, .082, .078, -.12], ['#9CD9F5', .0, .05, .1, .1]].forEach(([c, x, l, z, r]) => { t.pon(new t.T.CylinderGeometry(.0092, .0092, l, 14), c, x, -.0568, z, { rz: PI / 2, ry: r, m: 'm' }); });
      t.en(.24, -.066, .083, { ry: .1 }, () => { B(.15, .016, .052, '#E8E0CC', 0, 0, 0, { r: .003, m: 'm' }); for (let i = 0; i < 4; i++) Q(.151, .0015, .053, '#9DA39B', 0, .002 + i * .0036, 0); B(.152, .024, .054, CORAL, 0, .016, 0, { r: .008 }); B(.09, .003, .02, ORO, 0, .0385, 0, { r: .001, m: 'c' }); });
      PARTES.semana = P;
    },
    vive: (g, t, D) => {
      const u = g.userData, P = u.P ||= PARTES.semana; u.e ||= estrella(g, .04); u.t0 ??= t; const k = t - u.t0, hoy = DX(6), x = (Math.cos(k * .32) - 1) * .45, v = -Math.sin(k * .32); if (P) anima(g, P.carro, (a, b, c) => [a + x + lim(.548 - b, 0, 1) * (-v * .22 + Math.sin(t * 2.4) * .1), b, c]);
      const L = D.sem.map((s, i) => s >= D.meta ? i : -1).filter(i => i >= 0); if (!L.length) return; const T = 2.8, n = Math.floor(t / T), q = (t / T - n) / .36, i = L[n % L.length]; if (q < 1) brilla(u.e, DX(i) + .05, PISO + ALTO * D.sem[i] / Math.max(D.meta, ...D.sem) - .012, .152, Math.sin(q * PI));
    }
  });

  /* ---------- el diploma ---------- */
  const AX = -.125, AY = .262, AR = .1;
  CUARTO.cosa('curso', {
    f: [0, .25, 0, .86, .7], v: (D) => [D.pct, D.curso],
    arma: (K, D) => {
      const t = taller(K), { B, C, L } = t, fin = D.pct >= 100, P = {}, w = .74, h = .56, y = .25, ma = fin ? '#7A2F3A' : NOGAL, pct = lim(D.pct, 0, 100);
      // marco: madera honda, filete de latón, paspartú en bisel y el papel al fondo
      t.pon(new t.T.BoxGeometry(w - .03, h - .03, .012), '#4A2E1E', 0, y, -.01); t.marco(w, h, [[0, -.018], [0, .03], [.004, .042], [.012, .05], [.022, .052], [.03, .047], [.034, .038], [.042, .036], [.05, .04], [.056, .038]], ma, 0, y); t.marco(w - .108, h - .108, [[0, .03], [0, .041], [.004, .045], [.009, .044], [.013, .036], [.013, .02]], ORO, 0, y, { m: 'c' });
      t.marco(w - .134, h - .134, [[0, .03], [.034, .03]], fin ? '#F6E7BE' : '#F3EAD6', 0, y, { m: 'm' }); t.marco(w - .202, h - .202, [[0, .03], [.008, .018]], '#FFFDF6', 0, y, { m: 'm' });
      for (const s of [-1, 1]) for (const q of [-1, 1]) { if (fin) { t.en(s * (w / 2 - .024), y + q * (h / 2 - .024), .05, { rz: PI / 4 }, () => { t.B(.05, .05, .012, ORO, 0, -.025, .002, { r: .004, m: 'c' }); t.B(.026, .026, .012, CORAL, 0, -.013, .009, { r: .005 }); }); } else t.pon(new t.T.SphereGeometry(.009, 12, 6), ORO, s * (w / 2 - .024), y + q * (h / 2 - .024), .05, { m: 'c', sz: .7 }); }
      const pw = w - .2, ph = h - .2; K.letra(pw, ph, y, .0185, Object.assign((g, W, H) => {
        const k = W / pw, X = (x) => (x + pw / 2) * k, Y = (v) => H / 2 - (v - y) * k; g.fillStyle = '#FFFBF0'; g.fillRect(0, 0, W, H);
        // guilloché: dos ondas que se cruzan
        g.strokeStyle = fin ? '#D9A93A' : '#D8BE86'; g.lineWidth = .0011 * k; const m = .02 * k, a = .0055 * k; for (const f of [0, PI / 2, PI, PI * 1.5]) { const onda = (x0, y0, x1, y1) => { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.round(l / (.017 * k)) * 2 * PI, ux = (x1 - x0) / l, uy = (y1 - y0) / l; g.beginPath(); for (let i = 0; i <= 400; i++) { const q = i / 400, d = Math.sin(q * n + f) * a; g.lineTo(x0 + ux * l * q - uy * d, y0 + uy * l * q + ux * d); } g.stroke(); }; onda(m, m, W - m, m); onda(W - m, m, W - m, H - m); onda(W - m, H - m, m, H - m); onda(m, H - m, m, m); }
        g.lineWidth = .0016 * k; const b = .03 * k; g.strokeRect(b, b, W - 2 * b, H - 2 * b);
        g.fillStyle = '#26303C'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = L8(800, (pct > 99 ? .058 : .066) * k); g.fillText(`${D.pct}%`, X(AX), Y(AY - .003));
        const x = X(.02), an = .205 * k; g.textAlign = 'left'; g.fillStyle = '#8D7B58'; g.font = L8(700, .0225 * k); g.fillText(fin ? 'Curso terminado' : 'Curso', x, Y(.366)); g.fillStyle = '#26303C'; let f = .05 * k; do g.font = L8(800, f -= 1); while (g.measureText(D.curso).width > an); g.fillText(D.curso, x, Y(.33)); g.fillStyle = '#E4D8BC'; for (let i = 0; i < 2; i++) g.fillRect(x, Y(.291 - i * .016), an * (i ? .7 : 1), .004 * k);
      }, { px: 1280 }));
      // aro: canal esmaltado, diez marcas y el avance de latón encima
      const aro = (R0, R1, z0, z1, c, m) => t.pon(new t.T.LatheGeometry([[R0, z0], [R0, z1 - .002], [R0 + .002, z1], [R1 - .002, z1], [R1, z1 - .002], [R1, z0]].map(q => new t.T.Vector2(...q)).reverse(), 48), c, AX, AY, 0, { rx: PI / 2, m }); aro(AR - .0165, AR + .0165, .0185, .025, fin ? '#2F7F66' : '#CFE3D6', 'p');
      for (let i = 0; i < 10; i++) { const a = i * PI / 5; t.en(AX + Math.sin(a) * (AR + .0225), AY + Math.cos(a) * (AR + .0225), .0185, { rz: -a }, () => t.Q(.003, .008, .003, i * 10 <= pct ? ORO : '#CDBE9C', 0, -.004, .0015, { m: i * 10 <= pct ? 'c' : 'm' })); }
      if (pct) { const A = 2 * PI * pct / 100; t.aro(AR, .0115, ORO, AX, AY, .026, { arco: A, rz: PI / 2 - A, sz: .85, k: 10, n: Math.max(6, Math.round(56 * pct / 100)) }); if (!fin) for (const a of [0, A]) t.pon(new t.T.SphereGeometry(.0115, 14, 8), ORO, AX + Math.sin(a) * AR, AY + Math.cos(a) * AR, .026, { m: 'c', sz: .85 }); }
      // sello: roseta plisada, medalla y dos colas de listón
      const sx = .165, sy = .196, r = fin ? 1.12 : 1, liston = fin ? '#3D63C9' : '#D9485A', orilla = fin ? '#5B82E8' : '#EE6C78';
      P.cola = t.parte(() => { for (const s of [-1, 1]) t.en(sx + s * .012, sy - .012, s > 0 ? .0265 : .031, { rz: s * .26 }, () => { const a = [], b = []; for (let i = 0; i <= 10; i++) { const u = i / 10, yy = -u * .08 * r, zz = Math.sin(u * 6 + s) * .004; a.push([-.0165 * r, yy - (i === 10 ? .009 : 0), zz]); b.push([0, yy + (i === 10 ? .006 : 0), zz]); } t.cinta(a, b, liston, { m: 'p', lados: 2 }); t.cinta(b, a.map(([x, q, z]) => [-x, q, z]), orilla, { m: 'p', lados: 2 }); }); });
      const pl = []; for (let i = 0; i < 40; i++) { const a = i * PI / 20, R = (i % 2 ? .05 : .0445) * r; pl.push([Math.cos(a) * R, Math.sin(a) * R]); } t.E(pl, .014, fin ? ORO : liston, sx, sy, .034, { b: .004, bs: 1, m: fin ? 'c' : 'p' }); for (let i = 0; i < 20; i++) { const a = (i + .5) * PI / 10; t.en(sx, sy, .0485, { rz: a }, () => t.Q(.003, .012 * r, .002, fin ? '#FFE3A0' : orilla, 0, .0315 * r, 0, { m: fin ? 'c' : 'p' })); }
      L([[0, .02], [.026, .02], [.028, .016], [.031, .019], [.034, .016], [.034, 0]].map(([a, b]) => [a * r, b]).reverse(), fin ? '#3D63C9' : ORO, sx, sy, .036, { rx: PI / 2, m: fin ? 'p' : 'c', n: 28 }); t.E([...Array(10)].map((_, i) => { const a = i * PI / 5, R = (i % 2 ? .0095 : .0215) * r; return [Math.sin(a) * R, Math.cos(a) * R]; }).reverse(), .008, fin ? '#FFD76A' : '#FFF6DC', sx, sy, .054, { b: .002, bs: 1 });
      // terminado: laurel alrededor del aro
      if (fin) for (const s of [-1, 1]) { const R = AR + .031; t.aro(R, .0021, ORO, AX, AY, .0195, { arco: 2.55, rz: s > 0 ? -PI / 2 + .1 : PI - 2.55 + PI / 2 - .1, k: 5, n: 26 });
        for (let i = 0; i < 10; i++) for (const d of [-1, 1]) { const a = PI - s * (.2 + i * .255), h = .0135 - i * .0005; t.en(AX + Math.sin(a) * R, AY + Math.cos(a) * R, .021, { rz: -a + s * (PI / 2 + d * .62) }, () => t.pon(new t.T.SphereGeometry(1, 7, 5), ORO, 0, h * .95, 0, { sx: h * .36, sy: h, sz: .0035, m: 'c' })); } }
      PARTES.curso = P;
    },
    vive: (g, t, D) => {
      const u = g.userData, P = u.P ||= PARTES.curso; u.e ||= estrella(g, .03); if (P) anima(g, P.cola, (x, y, z) => { const k = lim((.184 - y) / .09, 0, 1); return [x + Math.sin(t * 1.7 + k) * .005 * k, y, z + (Math.sin(t * 2.3 - k * 3) + 1) * .004 * k]; });
      // el brillo corre por el avance
      const A = 2 * PI * lim(D.pct, 2, 100) / 100, T = D.pct >= 100 ? 3.4 : 4.2, q = (t % T) / T / .5; if (!D.pct) return; if (q < 1) { const a = A * q; brilla(u.e, AX + Math.sin(a) * AR, AY + Math.cos(a) * AR, .042, Math.sin(q * PI)); } else if (D.pct >= 100) { const k = (q - 1) / .6; if (k < 1) brilla(u.e, .165, .196, .068, Math.sin(k * PI)); }
    }
  });
})();
