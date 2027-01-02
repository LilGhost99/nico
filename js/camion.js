/* Tu camión: se arma en un taller 3D y rueda en el planeta de Ruta.
   Para otros archivos:
   - CAMION.modelo(kit) dibuja el tuyo y CAMION.modeloDe(codigo, kit) el de otra persona, dentro de junta() de js/planeta.js. Mira hacia +x, con el piso en y = 0.
     La carga va como dibujo plano en (-.3, .93, 0): por eso ninguna caja lleva techo sobre ella.
   - CAMION.codigo(): texto corto con tus piezas ('N1' y una letra o número por pieza). Un código roto o de otra versión sale como el camión rojo de siempre.
   - CAMION.colores(): los dos colores del barquito en las paradas de mar.
   Agregar una pieza: súmala AL FINAL de su lista en PIEZAS (el código guarda el lugar en la lista) y dibújala en su función. Una pieza sin meta se tiene desde el inicio.
   S.camion = { c: código, p: placa, t: cuándo se cambió, g: { 'caja.frio': fecha en que se ganó }, v: 1 si ya se presentó }. La placa no va en el código: nadie más la ve. */
window.CAMION = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), V = (document.currentScript?.src || '').split('v=')[1] || '', PI = Math.PI, lim = (n, a, b) => Math.max(a, Math.min(b, n));
  let app, $, $$, esc; // llegan de app.js
  const usa = (a) => { app = a; ({ $, $$, esc } = a); };

  /* ---------- piezas y metas ---------- */
  // c: cabina, o: su tono oscuro, f: claro para pintar encima, g: acento
  const COLOR = {
    rojo: ['#E8535F', '#B2384A', '#FFF3DC', '#FFC94F'], azul: ['#3D63C9', '#294595', '#FFF3DC', '#FFC94F'], verde: ['#2F9C7A', '#1F6E56', '#FFF6E0', '#FFB061'], mango: ['#F5B338', '#CF7F1C', '#FFFBF0', '#E8535F'], rosa: ['#F0568F', '#B22F66', '#FFF3F6', '#FFD05C'], crema: ['#F4E8CF', '#B98C55', '#D9455F', '#2F8F9C'],
    turquesa: ['#2FB5B8', '#1B7A80', '#FFF8E8', '#FF8466'], lila: ['#8A78E0', '#5A49B0', '#FBF3FF', '#FFC94F'], barro: ['#D9703F', '#9E4722', '#FFF0DC', '#58BDAE'], noche: ['#39425E', '#20273F', '#F6D48A', '#5FD0C5'], cielo: ['#7DB6F0', '#3F78BC', '#FFFFFF', '#F4586B'], pistache: ['#A3CB76', '#648E3F', '#FFFDF0', '#E8535F'],
    oro: ['#F2C14B', '#A9781A', '#FFFBEA', '#1E2026'], cobre: ['#C8794F', '#82432A', '#FFF1E2', '#FFD58A'], perla: ['#EEF0F4', '#9AA3B8', '#FFFFFF', '#E3A93B']
  };
  const FRASE = { no: '', regla: 'Ando en regla', lento: 'Voy despacio, pero voy', aduana: 'Primero la aduana', duda: 'Si dudas, clasifica', verde: 'Semáforo verde, corazón contento', papeles: 'Sin prisa, pero con papeles', ganas: 'Mi mejor carga: las ganas', vuelta: 'Ya di la vuelta al mundo' };
  // cada opción: [id, nombre, meta]. La meta es [qué se cuenta, cuánto]
  const PIEZAS = [
    { k: 'color', n: 'Color', o: [['rojo', 'Rojo jitomate'], ['azul', 'Azul talavera'], ['verde', 'Verde nopal'], ['mango', 'Mango'], ['rosa', 'Rosa mexicano'], ['crema', 'Crema'], ['turquesa', 'Turquesa', ['lec', 8]], ['lila', 'Jacaranda', ['dias', 4]], ['barro', 'Barro', ['exa', 2]], ['noche', 'Medianoche', ['racha', 5]], ['cielo', 'Cielo', ['ped', 1]], ['pistache', 'Pistache', ['insp', 5]], ['oro', 'Oro', ['pre', 1]], ['cobre', 'Cobre', ['pre', 1]], ['perla', 'Perla', ['pre', 1]]] },
    { k: 'cabina', n: 'Cabina', o: [['clasica', 'Clásica'], ['chata', 'Chata'], ['trompuda', 'Trompuda', ['exa', 3]], ['alta', 'Con dormitorio', ['dias', 15]]] },
    { k: 'caja', n: 'Caja', o: [['batea', 'De batea'], ['redilas', 'De redilas'], ['plataforma', 'Plataforma'], ['seca', 'De techo corredizo', ['lec', 15]], ['contenedor', 'Portacontenedor', ['exa', 4]], ['tanque', 'Tanque', ['cla', 5]], ['frio', 'Refrigerada', ['racha', 14]]] },
    { k: 'pintura', n: 'Pintura', o: [['lisa', 'Sin adornos'], ['franjas', 'Franjas'], ['flores', 'Flores'], ['olas', 'Olas', ['ped', 2]], ['flamas', 'Flamas', ['racha', 10]], ['estrellas', 'Estrellas', ['insp', 15]], ['cerros', 'Sol y cerros', ['dias', 25]], ['azulejo', 'Azulejos', ['fir', 60]], ['grecas', 'Grecas', ['exa', 6]]] },
    { k: 'rines', n: 'Rines', o: [['acero', 'De acero'], ['estrella', 'De estrella'], ['blanca', 'Cara blanca', ['cal', 3]], ['puntas', 'Con puntas', ['insp', 10]], ['flor', 'De flor', ['fir', 20]], ['dorados', 'Dorados', ['exa', 8]]] },
    { k: 'defensa', n: 'Defensa', o: [['lisa', 'Sencilla'], ['tubos', 'Tumbaburros', ['racha', 3]], ['ancha', 'Cromada ancha', ['dias', 10]], ['rayada', 'Rayada con faros', ['cla', 15]]] },
    { k: 'luces', n: 'Luces', o: [['serie', 'Solo las de ley'], ['ambar', 'Cinco arriba'], ['faros', 'Reflectores', ['ped', 5]], ['focos', 'Foquitos de colores', ['racha', 21]], ['piso', 'Luz de piso', ['dias', 40]]] },
    { k: 'corneta', n: 'Corneta', o: [['no', 'Sin corneta'], ['una', 'Una corneta'], ['dos', 'Par de trompetas', ['cal', 8]], ['tren', 'Silbato de tren', ['racha', 45]]] },
    { k: 'adorno', n: 'Adorno', o: [['no', 'Sin adorno'], ['banderin', 'Antena con banderín'], ['borla', 'Antena con borla', ['dias', 7]], ['rehilete', 'Rehilete', ['hist', 1]], ['cuernos', 'Cuernos', ['hist', 3]], ['papel', 'Papel picado', ['exa', 5]], ['colibri', 'Colibrí dorado', ['fir', 150]]] },
    { k: 'lodera', n: 'Lodera', o: [['no', 'Sin frase'], ['regla', FRASE.regla], ['lento', FRASE.lento], ['duda', FRASE.duda, ['cla', 3]], ['verde', FRASE.verde, ['insp', 3]], ['aduana', FRASE.aduana, ['esc', 1]], ['papeles', FRASE.papeles, ['ped', 4]], ['ganas', FRASE.ganas, ['racha', 30 + 5]], ['vuelta', FRASE.vuelta, ['exa', 10]]] }
  ];
  const DE = Object.fromEntries(PIEZAS.map(p => [p.k, p])), BASE = Object.fromEntries(PIEZAS.map(p => [p.k, p.o[0][0]])), total = PIEZAS.reduce((s, p) => s + p.o.length, 0);
  // Lo que se cuenta. Son cosas que la app ya guarda y no repiten las metas del álbum (ver META en js/album.js)
  const claves = (f) => Object.keys(app.S.done || {}).filter(f).length, varios = (n, uno, mas) => n === 1 ? uno : `${n} ${mas}`;
  const CUENTA = {
    lec: { t: (n) => `Haz ${n} lecciones`, u: 'lecciones', v: () => claves(k => /-[0-6]$/.test(k) && !k.startsWith('ped')) },
    exa: { t: (n) => `Aprueba ${n} exámenes de unidad`, u: 'exámenes', v: () => claves(k => /-6$/.test(k) && !k.startsWith('ped')) },
    dias: { t: (n) => `Practica ${n} días, no importa si no son seguidos`, u: 'días', v: () => Object.keys(app.S.days || {}).length },
    racha: { t: (n) => `Llega a ${n} días de racha`, u: 'días', v: () => app.S.best || 0 },
    ped: { t: (n) => `Llena ${varios(n, 'un pedimento', 'pedimentos')} en Casos`, u: 'pedimentos', v: () => app.S.peds || 0 },
    cla: { t: (n) => `Clasifica ${n} productos en Casos`, u: 'productos', v: () => app.S.clas || 0 },
    cal: { t: (n) => `Resuelve ${n} cálculos o casos en Casos`, u: 'resueltos', v: () => (app.S.imp || 0) + (app.S.casos || 0) + (app.S.leyes || 0) },
    insp: { t: (n) => `Acierta ${n} revisiones en el juego de inspector`, u: 'revisiones', v: () => app.S.insp?.ok || 0 },
    hist: { t: (n) => `Termina ${varios(n, 'una historia', 'historias')} de Tú decides`, u: 'historias', v: () => Object.keys(app.S.hist || {}).length },
    fir: { t: (n) => `Ten ${n} conceptos firmes en Repaso`, u: 'conceptos', v: () => Object.values(app.S.words || {}).filter(w => w.b >= 3).length },
    pre: { t: () => 'Viene con Nico Premium', u: 'activado', v: () => window.TANQUE?.premium() ? 1 : 0 },
    esc: { t: () => 'Presenta un examen como en la escuela', u: 'exámenes', v: () => (app.S.exs || []).length }
  };
  let todo = false; // modo de prueba: todo abierto
  const dato = () => app?.S?.camion || {}, hoy = () => app.key(), llave = (k, id) => k + '.' + id;
  const cumple = (m) => CUENTA[m[0]].v() >= m[1], libre = (k, o) => todo || !o[2] || !!dato().g?.[llave(k, o[0])] || cumple(o[2]);
  const cuantas = () => PIEZAS.reduce((s, p) => s + p.o.filter(o => libre(p.k, o)).length, 0);

  /* ---------- código ---------- */
  const escribe = (q) => 'N1' + PIEZAS.map(p => Math.max(0, p.o.findIndex(o => o[0] === q[p.k])).toString(36)).join('');
  const leeC = (s) => { if (typeof s !== 'string' || !/^N1[0-9a-z]{1,38}$/.test(s)) return null; return Object.fromEntries(PIEZAS.map((p, i) => [p.k, (p.o[parseInt(s[i + 2] ?? '0', 36)] || p.o[0])[0]])); };
  const mio = () => leeC(dato().c) || { ...BASE }, codigo = () => escribe(mio());
  const limpia = (t) => String(t || '').normalize('NFD').replace(/(?!n\u0303|N\u0303)([a-zA-Z])[\u0300-\u036f]+/g, '$1').normalize('NFC').toUpperCase().replace(/[^A-Z0-9Ñ ]/g, '').replace(/ +/g, ' ').slice(0, 8);
  const placa = () => dato().p ?? limpia(app.perfil?.().apodo);
  const guarda = (x) => { app.S.camion = { ...dato(), ...x, t: Date.now() }; app.save(); };
  // dos teléfonos: lo ganado se junta con la fecha más vieja; la configuración, la que se cambió al último
  const une = (a, b) => { a ||= {}; b ||= {}; const n = (a.t || 0) >= (b.t || 0) ? a : b, v = n === a ? b : a, g = { ...a.g }; for (const k in b.g) g[k] = g[k] && g[k] < b.g[k] ? g[k] : b.g[k]; const o = { ...v, ...n, g }; if (a.v || b.v) o.v = 1; return o; };

  /* ---------- el camión ----------
     K es el juego de piezas: el kit del planeta o el fino del taller (K.fino), que además trae materiales (m) y letreros (K.letra). */
  const GOMA = '#262B36', ACERO = '#C9CED8', CROMO = '#DDE2EA', FIERRO = '#39404F', CREMA = '#F8F2E4', ORO = '#F0B93C', RO = { rx: PI / 2 };
  const contorno = (T, P, r) => { // polígono con esquinas redondas. Cada punto: [x, y, radio]
    const s = new T.Shape(), n = P.length; P.forEach((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], q = p[2] ?? r, h = (o) => { const l = Math.hypot(o[0] - p[0], o[1] - p[1]), k = Math.min(q, l * .48) / l; return [p[0] + (o[0] - p[0]) * k, p[1] + (o[1] - p[1]) * k]; }, A = h(a), B = h(b); i ? s.lineTo(...A) : s.moveTo(...A); s.quadraticCurveTo(p[0], p[1], ...B); }); s.closePath(); return s;
  };
  const suave = (g, T) => { // alisa las caras que casi siguen la misma curva y deja marcadas las orillas
    if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, n = p.count, F = [], M = new Map(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), k = (i) => `${Math.round(p.getX(i) * 2e4)},${Math.round(p.getY(i) * 2e4)},${Math.round(p.getZ(i) * 2e4)}`;
    for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); const f = b.clone().cross(c); f.u = f.clone().normalize(); F.push(f); for (let j = 0; j < 3; j++) { const q = k(i + j); M.has(q) ? M.get(q).push(f) : M.set(q, [f]); } }
    const N = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const f = F[i / 3 | 0], v = new T.Vector3(); for (const x of M.get(k(i))) if (x.u.dot(f.u) > .6) v.add(x); v.normalize(); N.set([v.x, v.y, v.z], i * 3); } g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g;
  };
  const herramientas = (K) => {
    const { T } = K, d = K.fino ? 1 : 0;
    const lamina = (s, h, b) => { const g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: d ? 4 : 1, curveSegments: d ? 8 : 3 }); g.translate(0, 0, -(h - 2 * b) / 2); return suave(g, T); };
    const masa = (P, w, c, { r = .04, b = .03, x = 0, y = 0, z = 0, ...e } = {}) => K.pon(lamina(contorno(T, P, r), w, b), c, x, y, z, e);
    const corte = (p, c, x, y, z, { h = .006, ...e } = {}) => { const s = new T.Shape(); p(s); K.pon(lamina(s, h, 0), c, x, y, z, e); }; // dibujo plano con poquito grueso
    const cir = (r, c, x, y, z, e = {}) => K.pon(new T.CircleGeometry(r, e.n || (d ? 24 : 8)), c, x, y, z, e);
    const dis = (r, h, c, z, e = {}) => K.C(e.r2 ?? r, r, h, c, e.x || 0, (e.y || 0) - h / 2, z + h / 2, { ...RO, n: d ? 36 : 12, ...e });
    const tubo = (L, r, c, e = {}) => K.pon(new T.TubeGeometry(new T.CatmullRomCurve3(L.map(p => new T.Vector3(...p)), false, 'catmullrom', e.t ?? .3), d ? 28 : 8, r, d ? 10 : 5), c, 0, 0, 0, e);
    const lados = (f) => { for (const s of [1, -1]) f(s); }; // s: 1 lado derecho (+z), -1 izquierdo
    const costado = (x, y, z, f) => lados(s => K.en(x, y, s * z, s > 0 ? 0 : PI, () => f(s))); // en f, +z es hacia afuera y s * x es hacia adelante
    const bola = (r, c, x, y, z, e) => d ? K.S(r, c, x, y, z, e) : K.pon(new T.IcosahedronGeometry(r, e?.n ?? (r < .03 ? 0 : 1)), c, x, y, z, e);
    const B = d ? K.B : (w, h, p, c, x, y, z, e) => Math.min(w, h, p) < .06 ? K.Q(w, h, p, c, x, y, z, e) : K.B(w, h, p, c, x, y, z, e); // en el planeta, lo delgado va sin orillas
    return { ...K, B, d, masa, corte, cir, dis, tubo, lados, costado, bola };
  };

  /* pintura a mano: dibuja en un rectángulo de w por h, centrado. s: hacia dónde queda el frente. C: [principal, acento, sombra] */
  const PINTA = {
    lisa() {},
    franjas: (H, w, h, s, [a, b]) => { H.Q(w, h * .2, .006, a, 0, -h * .02, .003); H.Q(w, h * .09, .006, b, 0, -h * .2, .003); },
    flores: (H, w, h, s, [a, b, c]) => {
      const n = Math.max(1, Math.round(w / h / 1.15)), R = h * .46, hoja = '#3F9B6C';
      for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (w / n), g = i % 2 ? .78 : 1, r = R * g, y = (i % 2 ? -1 : 1) * h * .05 * (n > 1), P = i % 2 ? b : a, M = i % 2 ? a : b; for (const q of [-.5, .5, 3.6, 2.6]) H.cir(r * .42, hoja, x + Math.cos(q) * r * 1.05, y + Math.sin(q) * r * .9, .003, { sy: .42, rz: q }); for (let j = 0; j < 6; j++) { const t = j * PI / 3 + i; H.cir(r * .36, P, x + Math.cos(t) * r * .52, y + Math.sin(t) * r * .52, .006 + j * .0002); } H.cir(r * .3, M, x, y, .009); if (H.d) for (let j = 0; j < 6; j++) { const t = j * PI / 3 + i; H.cir(r * .05, c, x + Math.cos(t) * r * .17, y + Math.sin(t) * r * .17, .0105, { n: 8 }); } }
    },
    olas: (H, w, h, s, [a, b]) => {
      const n = Math.max(1, Math.round(w / h * .95)), p = w / n; H.Q(w, h * .22, .006, a, 0, -h * .48, .003); for (let i = 0; i < n; i++) { const x0 = (-w / 2 + (i + .5) * p), e = .47; H.corte(g => { g.moveTo(s * -p * e, -h * .3); g.bezierCurveTo(s * -p * .25, h * .1, s * p * .02, h * .5, s * p * .34, h * .3); g.bezierCurveTo(s * p * .5, h * .16, s * p * .4, -h * .06, s * p * .22, h * .02); g.bezierCurveTo(s * p * .36, h * .2, s * p * .04, h * .2, s * p * .1, -h * .08); g.bezierCurveTo(s * p * .14, -h * .24, s * p * .3, -h * .3, s * p * e, -h * .3); g.closePath(); }, a, x0, 0, .003); H.cir(h * .06, b, x0 + s * p * .3, h * .42, .004); }
    },
    flamas: (H, w, h, s, [a, b]) => {
      const fl = (k, c, z) => H.corte(g => { const X = (u) => s * (w / 2 - u * w * k), Y = (v) => v * h * .48 * (k * .5 + .5); g.moveTo(X(.1), Y(-.92)); g.bezierCurveTo(X(.3), Y(-1), X(.45), Y(-.95), X(.8), Y(-.6)); g.bezierCurveTo(X(.6), Y(-.62), X(.5), Y(-.5), X(.44), Y(-.34)); g.bezierCurveTo(X(.6), Y(-.34), X(.8), Y(-.2), X(1), Y(.14)); g.bezierCurveTo(X(.78), Y(-.02), X(.6), Y(-.02), X(.48), Y(.14)); g.bezierCurveTo(X(.58), Y(.3), X(.7), Y(.5), X(.74), Y(.92)); g.bezierCurveTo(X(.56), Y(.56), X(.4), Y(.5), X(.3), Y(.6)); g.bezierCurveTo(X(.24), Y(.66), X(.18), Y(.84), X(.1), Y(.88)); g.bezierCurveTo(X(-.03), Y(.7), X(-.03), Y(-.74), X(.1), Y(-.92)); g.closePath(); }, c, 0, 0, z);
      fl(1, a, .003); fl(.66, b, .006);
    },
    estrellas: (H, w, h, s, [a, b]) => { const es = (r, c, x, y, z) => H.corte(g => { for (let j = 0; j < 10; j++) { const q = j % 2 ? r * .46 : r, t = j * PI / 5 + PI / 2; j ? g.lineTo(Math.cos(t) * q, Math.sin(t) * q) : g.moveTo(Math.cos(t) * q, Math.sin(t) * q); } g.closePath(); }, c, x, y, z), n = Math.max(1, Math.round(w / h / 1.1)); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (w / n); es(h * (i % 2 ? .3 : .44), i % 2 ? b : a, x, i % 2 ? -h * .08 : 0, .003); if (n > 1 && i < n - 1) H.cir(h * .06, i % 2 ? a : b, x + w / n / 2, h * .26, .003); } },
    cerros: (H, w, h, s, [a, b, c]) => {
      const R = Math.min(h * .4, w * .3), x0 = s * w * .12, by = -h * .34; H.cir(R, b, x0, by + R * .62, .003); for (let i = 0; i < 7; i++) { const t = .12 + i * (PI - .24) / 6; H.Q(R * .34, R * .12, .005, b, x0 + Math.cos(t) * R * 1.36, by + R * .62 + Math.sin(t) * R * 1.36 - R * .06, .003, { rz: t }); }
      const ce = (x, q, al, k, z) => H.corte(g => { g.moveTo(-q, 0); g.quadraticCurveTo(-q * .3, al * 1.05, 0, al); g.quadraticCurveTo(q * .35, al * .95, q, 0); g.closePath(); }, k, x, by - h * .1, z); ce(-s * w * .24, w * .25, h * .56, c, .006); ce(s * w * .3, w * .19, h * .4, c, .006); ce(0, w * .3, h * .34, a, .009); H.Q(w * .98, h * .05, .006, a, 0, by - h * .14, .009);
    },
    azulejo: (H, w, h, s, [a, b, c]) => { const t = h > .17 && (H.d || w < h * 1.5) ? h * .47 : h * .94, n = Math.max(1, Math.floor(w / t)), m = t < h * .6 ? 2 : 1; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = (i - (n - 1) / 2) * t, y = (j - (m - 1) / 2) * t; H.Q(t * .95, t * .95, .004, '#FFFBF0', x, y - t * .475, .002); for (const [p, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) H.cir(t * .2, c, x + p * t * .22, y + q * t * .22, .005, { n: H.d ? 24 : 6, sx: .6, rz: -p * q * PI / 4 }); H.Q(t * .26, t * .26, .003, b, x, y - t * .13, .0065, { rz: PI / 4 }); } },
    grecas: (H, w, h, s, [a, b]) => { const u = h * .8 / 5, n = Math.max(1, Math.floor((w + u) / (u * 6))), q = (x, y, k, l, c = a) => H.Q(k * u, l * u, .006, c, x, y, .003), y0 = -h * .4; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * u * 6, X = (v) => x + s * v * u; q(X(-2), y0 + u, 1, 4); q(X(0), y0 + u * 4, 5, 1); q(X(2), y0 + u * 2, 1, 3); q(X(.5), y0 + u * 2, 2.02, 1, b); } q(0, y0, (n * 6 - 1), 1); }
  };

  const RINES = {
    acero: (H) => { H.dis(.096, .012, ACERO, 0, { m: 'c' }); H.dis(.074, .01, '#9AA1B0', .006, { m: 'c' }); for (let i = 0; i < 6; i++) { const a = i * PI / 3; H.cir(.012, FIERRO, Math.cos(a) * .053, Math.sin(a) * .053, .0168, { n: H.d ? 16 : 6 }); } H.dis(.034, .034, ACERO, .008, { r2: .026, m: 'c' }); },
    estrella: (H) => { H.dis(.098, .01, CROMO, 0, { m: 'c' }); H.dis(.084, .004, '#4A5162', .008); for (let i = 0; i < 5; i++) H.pon(new H.T.BoxGeometry(.034, .09, .016).translate(0, .045, 0), CROMO, 0, 0, .014, { rz: i * PI * .4, m: 'c' }); H.dis(.028, .03, CROMO, .01, { m: 'c' }); },
    blanca: (H, [c]) => { H.dis(.13, .005, CREMA, 0); H.dis(.092, .012, c, 0, { m: 'p' }); H.dis(.05, .026, CROMO, .006, { r2: .034, m: 'c' }); },
    puntas: (H) => { H.dis(.098, .014, CROMO, 0, { m: 'c' }); H.dis(.046, .03, CROMO, .01, { r2: .034, m: 'c' }); H.dis(.03, .07, CROMO, .03, { r2: .002, m: 'c' }); for (let i = 0; i < 8; i++) { const a = i * PI / 4; H.dis(.014, .034, CROMO, .012, { r2: .001, x: Math.cos(a) * .072, y: Math.sin(a) * .072, n: H.d ? 14 : 5, m: 'c' }); } },
    flor: (H, [c, o, f, g]) => { H.dis(.1, .01, CROMO, 0, { m: 'c' }); H.dis(.088, .004, o, .008); for (let i = 0; i < 6; i++) { const a = i * PI / 3; H.cir(.034, f === '#F6D48A' ? CREMA : f, Math.cos(a) * .048, Math.sin(a) * .048, .0135 + i * .0003, { sx: 1.2, rz: a }); } H.dis(.026, .018, g, .01); },
    dorados: (H) => { H.dis(.1, .012, ORO, 0, { m: 'c' }); H.dis(.085, .004, '#6B4A12', .01); for (let i = 0; i < 9; i++) H.pon(new H.T.BoxGeometry(.012, .088, .012).translate(0, .044, 0), ORO, 0, 0, .017, { rz: i * PI / 4.5, m: 'c' }); H.dis(.03, .03, ORO, .012, { r2: .022, m: 'c' }); }
  };
  const llanta = (H, x, z, rin, pal) => {
    const { T, d } = H, R = .145, A = .055; if (d) { H.pon(new T.LatheGeometry([[.088, -A], [.128, -A], [.14, -A * .8], [R, -A * .4], [R, A * .4], [.14, A * .8], [.128, A], [.088, A]].map(p => new T.Vector2(...p)), 44), GOMA, x, R, z, { ...RO, m: 'h' }); for (let i = 0; i < 30; i++) for (const k of [-.027, .027]) H.pon(new T.BoxGeometry(.016, .01, .04).translate(0, R + .002, k).rotateZ(i * PI / 15 + (k > 0) * .1), '#1E222C', x, R, z, { m: 'h' }); } else H.C(R, R, A * 2, GOMA, x, R - A, z, { ...RO, n: 16 });
    const s = Math.sign(z); H.en(x, R, z + s * (A - (d ? .012 : .002)), s > 0 ? 0 : PI, () => RINES[rin](H, pal));
  };

  /* cabinas. P: perfil visto de lado, v: ventana de la puerta, pb: parabrisas (de arriba hacia abajo), ru: llanta de adelante, F: dónde queda el frente */
  const CABINA = {
    clasica: { w: .55, P: [[.33, .2, .02], [.33, .82, .07], [.7, .82, .05], [.81, .53, .03], [.93, .49, .05], [.95, .2, .03]], v: [[.43, .55], [.43, .745], [.665, .745], [.745, .55]], pb: [[.7, .8], [.805, .54]], ru: .62, F: .945, techo: [.36, .69, .82], cofre: [.875, .505], puerta: [.53, .395, .2, .17], par: [.37, .25, .16], faro: 'redondo', viga: .74 },
    chata: { w: .58, P: [[.34, .2, .02], [.34, .92, .09], [.8, .92, .09], [.925, .56, .04], [.945, .2, .04]], v: [[.44, .58], [.44, .82], [.7, .82], [.785, .58]], pb: [[.805, .9], [.922, .57]], ru: .66, F: .94, techo: [.38, .76, .92], cofre: [.915, .555], puerta: [.46, .42, .2, .2], par: [.32, .25, .2], faro: 'cuadro', viga: .85 },
    trompuda: { w: .54, P: [[.31, .2, .02], [.31, .86, .07], [.57, .86, .05], [.655, .57, .02], [.67, .2, .02]], v: [[.395, .59], [.395, .785], [.545, .785], [.61, .59]], pb: [[.575, .84], [.655, .585]], ru: .84, F: 1.05, techo: [.34, .57, .86], cofre: [.98, .545], puerta: [.475, .41, .2, .2], par: [.31, .26, .23], faro: 'guarda', viga: .8 },
    alta: { w: .57, P: [[.31, .2, .02], [.31, 1.04, .1], [.5, 1.06, .1], [.72, .86, .08], [.82, .55, .03], [.94, .5, .06], [.955, .2, .04]], v: [[.52, .57], [.52, .775], [.68, .775], [.755, .57]], pb: [[.725, .845], [.815, .56]], ru: .64, F: .95, techo: [.34, .5, 1.055], cofre: [.885, .52], puerta: [.59, .41, .19, .17], par: [.37, .26, .17], faro: 'cuadro', viga: .86 }
  };
  const cabina = (H, q, [c, o, f, g]) => {
    const { d, noche } = H, Z = CABINA[q.cabina], w = Z.w, VI = noche && !d ? '#33457F' : d ? '#8FC4EE' : '#BFE0FF', esc2 = (P, k) => { const x = P.reduce((s, p) => s + p[0], 0) / P.length, y = P.reduce((s, p) => s + p[1], 0) / P.length; return P.map(p => [x + (p[0] - x) * k, y + (p[1] - y) * k]); };
    H.masa(Z.P, w, c, { m: 'p', b: .032 });
    // vidrios: el marco y el cristal cruzan la cabina, así quedan iguales de los dos lados
    H.masa(esc2(Z.v, 1.16), w + .006, '#20242F', { r: .03, b: 0 }); H.masa(Z.v, w + .013, VI, { r: .022, b: 0, m: 'v' });
    const [[ax, ay], [bx, by]] = Z.pb, l = Math.hypot(bx - ax, by - ay), rz = Math.atan2(by - ay, bx - ax), mx = (ax + bx) / 2, my = (ay + by) / 2, pl = (k, e, m, z, col, mat) => H.B(l * k, .016, m, col, mx + Math.sin(-rz) * e, my + Math.cos(rz) * e - .008, z, { rz, r: .006, m: mat });
    pl(.98, .002, w * .93, 0, '#20242F'); pl(.84, .007, w * .84, 0, VI, 'v'); if (q.cabina !== 'chata') pl(.86, .01, .014, 0, '#20242F');
    if (d) for (const z of [-.11, .1]) H.B(l * .6, .008, .008, '#20242F', mx + .018, my - .012, z, { rz: rz + .1, r: .003 });
    H.B(.1, .022, w * .96, o, ax + .032, ay + .002, 0, { rz: -.24, r: .01, m: 'p' }); // visera
    // puerta, estribo, espejos
    const [px, py, pw, ph] = Z.puerta; if (d) H.costado(px, 0, w / 2, s => { const a = pw / 2 + .012, y0 = .25, y1 = Z.v[1][1] + .03; for (const x of [-a, a]) H.Q(.005, y1 - y0, .004, o, x, y0, 0); H.Q(a * 2, .005, .004, o, 0, y0, 0); H.B(.045, .014, .02, CROMO, -s * (a - .04), py + ph / 2 + .022, .008, { r: .006, m: 'c' }); H.Q(a * 2 + .08, .008, .006, o, 0, .245, 0); });
    H.B(Z.v[3][0] - Z.P[0][0] + .06, .055, w + .012, o, (Z.v[3][0] + Z.P[0][0]) / 2 + .03, .2, 0, { r: .015, m: 'p' }); H.lados(s => { const fin = Math.min(Z.ru - .165, Z.P[0][0] + .2); H.B(fin - Z.P[0][0], .02, .07, CROMO, (fin + Z.P[0][0]) / 2, .15, s * (w / 2 - .01), { r: .008, m: 'c' }); const ex = Z.v[3][0] + .03, ey = Z.v[3][1] + .05; H.B(.014, .014, .07, FIERRO, ex, ey + .03, s * (w / 2 + .03), { r: .004 }); H.B(.03, .13, .05, q.cabina === 'trompuda' ? CROMO : o, ex, ey - .03, s * (w / 2 + .07), { r: .014, m: 'c' }); if (d) H.B(.004, .1, .036, '#CFE6F7', ex - .016, ey - .015, s * (w / 2 + .07), { r: .001, m: 'v' }); });
    H.costado(px, py, w / 2 + .001, s => PINTA[q.pintura](H, pw, ph, s, [f, g, o]));
    // salpicadera de adelante
    const arco = (x, z, h, col, R = .185) => H.corte(a => { a.absarc(0, 0, R, 0, PI, false); a.absarc(0, 0, R - .03, PI, 0, true); a.closePath(); }, col, x, .14, z, { h, m: 'p' });
    if (q.cabina !== 'trompuda') H.lados(s => { arco(Z.ru, s * .262, .085, o); H.cir(.157, '#1B1F29', Z.ru, .145, s * (w / 2 + .002), { ry: s > 0 ? 0 : PI, n: d ? 36 : 14 }); });
    else { // cofre largo con salpicaderas sueltas
      H.masa([[.6, .2, .01], [.6, .575, .01], [.98, .54, .06], [1.045, .47, .05], [1.05, .22, .03]], .36, c, { b: .035, m: 'p' }); H.B(.36, .014, .03, CROMO, .82, .552, 0, { rz: -.09, r: .006, m: 'c' });
      H.lados(s => { H.masa([[.64, .22, .02], [.68, .36, .06], [.84, .4, .1], [1, .36, .06], [1.035, .26, .03], [1.0, .2, .01], [.985, .19, .01], [.94, .3, .06], [.84, .33, .09], [.74, .3, .06], [.69, .19, .01]], .13, c, { b: .02, z: s * .225, m: 'p' }); for (let i = 0; i < 4; i++) H.Q(.016, .07, .004, CROMO, .68 + i * .035, .44, s * .182, { m: 'c' }); });
    }
    // parrilla y faros
    const [gy, gw, gh] = Z.par, n = d ? 6 : 3; H.en(Z.F, gy, 0, PI / 2, () => { H.B(gw, gh, .024, CROMO, 0, 0, 0, { r: .012, m: 'c' }); H.B(gw - .035, gh - .035, .03, '#2A2F3C', 0, .0175, 0, { r: .006 }); for (let i = 0; i < n; i++) q.cabina === 'trompuda' ? H.B(.012, gh - .04, .012, CROMO, (i - (n - 1) / 2) * (gw - .05) / n, .02, .014, { r: .004, m: 'c' }) : H.B(gw - .05, .011, .012, CROMO, 0, .024 + i * (gh - .045) / n, .014, { r: .004, m: 'c' }); });
    const fz = Z.faro === 'guarda' ? .225 : .215; H.lados(s => H.en(Z.faro === 'guarda' ? 1.0 : Z.F - .008, Z.faro === 'guarda' ? .345 : .32, s * fz, PI / 2, () => { if (Z.faro === 'cuadro') { H.B(.085, .07, .026, CROMO, 0, -.035, 0, { r: .012, m: 'c' }); H.B(.064, .05, .03, '#FFF3C4', 0, -.025, .002, { r: .01, luz: 1 }); } else { H.dis(.048, .05, CROMO, -.03, { r2: .05, m: 'c' }); H.pon(new H.T.SphereGeometry(.04, d ? 20 : 8, d ? 12 : 5), '#FFF3C4', 0, 0, .016, { sz: .5, luz: 1 }); } H.B(.05, .018, .016, '#FFB13B', 0, -.066, .002, { r: .006, luz: 1 }); }));
    // escapes verticales
    H.lados(s => { const x = .292, z = s * .3; H.C(.02, .02, .62, CROMO, x, .28, z, { n: d ? 18 : 7, m: 'c' }); H.C(.028, .028, .26, CROMO, x, .42, z, { n: d ? 22 : 8, m: 'c' }); if (d) { for (let i = 0; i < 5; i++) H.C(.03, .03, .012, '#8A92A3', x, .45 + i * .045, z, { n: 22 }); H.C(.016, .016, .004, '#1B1F29', x, .899, z, { n: 14 }); } });
    return Z;
  };

  /* cajas. Regresan { y: orilla de arriba, z: qué tan afuera llega, panel: dónde va la pintura, fondo: colores sobre la caja } */
  const CAJA = {
    batea(H, [c, o, f, g]) {
      const W1 = '#C98B54', W2 = '#B4703A'; if (H.d) for (let i = 0; i < 7; i++) H.B(1.03, .05, .076, i % 2 ? W1 : '#BF8149', -.25, .29, -.24 + i * .08, { r: .008 }); else H.B(1.04, .05, .58, W1, -.25, .29, 0, { r: .015 });
      H.C(.24, .24, .004, '#9A6536', -.3, .3395, 0, { n: H.d ? 40 : 14, sz: .8 });
      H.lados(s => { H.B(1.06, .13, .035, W2, -.25, .33, s * .29, { r: .014 }); H.B(1.07, .022, .05, o, -.25, .452, s * .29, { r: .01, m: 'p' }); for (const x of [-.74, -.42, -.1, .24]) H.B(.032, .15, .02, o, x, .31, s * .313, { r: .006, m: 'p' }); }); for (const x of [-.765, .265]) { H.B(.035, .13, .58, W2, x, .33, 0, { r: .014 }); H.B(.05, .022, .6, o, x, .452, 0, { r: .01, m: 'p' }); }
      return { y: .474, z: .315, panel: [-.26, .395, .88, .1, .309], fondo: ['#FFF3DC', g, o] };
    },
    redilas(H, [c, o, f, g]) {
      H.B(1.05, .05, .6, '#B4703A', -.25, .29, 0, { r: .014 }); const X = [-.75, -.56, -.37, -.13, .06, .25], cl = f === '#D9455F' || f === '#F6D48A' ? '#FFF3DC' : f;
      H.lados(s => { for (const x of X) H.B(.034, .37, .03, o, x, .32, s * .275, { r: .008, m: 'p' }); for (let j = 0; j < 3; j++) H.B(1.06, .068, .022, j % 2 ? cl : c, -.25, .365 + j * .1, s * .298, { r: .01, m: 'p' }); H.B(1.07, .024, .05, o, -.25, .68, s * .283, { r: .01, m: 'p' }); });
      for (const x of [-.765, .265]) { for (const z of [-.13, .13]) H.B(.03, .37, .034, o, x, .32, z, { r: .008, m: 'p' }); for (let j = 0; j < 3; j++) H.B(.022, .068, .57, j % 2 ? cl : c, x + Math.sign(x) * .014, .365 + j * .1, 0, { r: .01, m: 'p' }); H.B(.05, .024, .6, o, x, .68, 0, { r: .01, m: 'p' }); }
      return { y: .704, z: .312, panel: [-.25, .5, .5, .17, .322], tabla: [.54, .21], fondo: [c === '#F4E8CF' ? '#D9455F' : c, g, o] };
    },
    plataforma(H, [c, o, f, g]) {
      H.B(1.08, .05, .62, '#8C93A3', -.25, .28, 0, { r: .014 }); if (H.d) for (let i = 0; i < 6; i++) H.B(1.02, .014, .088, i % 2 ? '#C98B54' : '#BA7A43', -.25, .325, -.235 + i * .094, { r: .006 }); else H.B(1.02, .014, .55, '#C98B54', -.25, .325, 0, { r: .006 });
      H.C(.24, .24, .004, '#9A6536', -.3, .339, 0, { n: H.d ? 40 : 14, sz: .8 });
      H.lados(s => { H.B(1.09, .03, .02, o, -.25, .29, s * .315, { r: .008, m: 'p' }); for (let i = 0; i < 6; i++) H.B(.035, .055, .03, FIERRO, -.72 + i * .188, .275, s * .316, { r: .008 }); for (const x of [-.55, -.1]) { H.B(.045, .018, .05, g, x, .338, s * .27, { r: .006 }); H.C(.018, .018, .05, CROMO, x, .255, s * .31, { ...RO, n: H.d ? 16 : 6, m: 'c' }); } });
      H.B(.035, .34, .6, o, .262, .33, 0, { r: .014, m: 'p' }); for (const z of [-.15, .15]) H.B(.02, .24, .25, c, .247, .38, z, { r: .01, m: 'p' }); H.B(.05, .026, .62, CROMO, .262, .66, 0, { r: .01, m: 'c' });
      H.C(.001, .05, .13, '#F0782E', .17, .35, .2, { n: H.d ? 24 : 8 }); H.B(.11, .014, .11, '#F0782E', .17, .338, .2, { r: .004 }); H.C(.022, .033, .03, '#fff', .17, .392, .2, { n: H.d ? 24 : 8 });
      return { y: .345, z: .325 };
    },
    seca(H, [c, o, f, g]) {
      H.B(1.06, .05, .6, FIERRO, -.25, .285, 0, { r: .012 }); H.B(.98, .02, .54, '#C98B54', -.25, .326, 0, { r: .006 }); H.lados(s => { H.B(1.05, .35, .03, CREMA, -.25, .33, s * .288, { r: .012, m: 'p' }); H.B(1.07, .03, .05, CROMO, -.25, .67, s * .285, { r: .01, m: 'c' }); H.B(1.06, .04, .036, o, -.25, .315, s * .29, { r: .01, m: 'p' }); });
      for (const x of [-.77, .27]) { H.B(.03, .35, .58, CREMA, x, .33, 0, { r: .012, m: 'p' }); H.B(.05, .03, .6, CROMO, x, .67, 0, { r: .01, m: 'c' }); for (const s of [-.288, .288]) H.B(.046, .37, .046, CROMO, x, .32, s, { r: .012, m: 'c' }); }
      for (let i = 0; i < 4; i++) H.B(.034, .06 - (i % 2) * .012, .57, i % 2 ? o : c, .115 + i * .04, .69, 0, { r: .014, m: 'p' }); // la lona recogida
      H.lados(s => { H.B(.014, .29, .014, CROMO, -.792, .36, s * .07, { r: .005, m: 'c' }); H.B(.014, .29, .014, CROMO, -.792, .36, s * .2, { r: .005, m: 'c' }); }); H.Q(.006, .33, .006, FIERRO, -.787, .335, 0);
      return { y: .7, z: .31, panel: [-.25, .51, .92, .25, .304], fondo: [c === '#F4E8CF' ? '#D9455F' : c, g, o] };
    },
    contenedor(H, [c, o, f, g]) {
      for (const s of [-.15, .15]) H.B(1.06, .07, .06, FIERRO, -.25, .25, s, { r: .01 }); const k = g === '#FFC94F' || g === '#FFD05C' ? '#3A9E92' : g, ko = '#2A3040'; H.B(1, .02, .54, '#C98B54', -.25, .335, 0, { r: .006 });
      const col = k === c ? o : k, n = H.d ? 13 : 9; H.lados(s => { H.B(1.04, .3, .02, col, -.25, .36, s * .278, { r: .006, m: 'p' }); for (let i = 0; i < n; i++) H.B(.9 / n * .6, .27, .02, col, -.25 + (i - (n - 1) / 2) * (.96 / n), .375, s * .289, { r: .006, m: 'p' }); for (const y of [.325, .66]) H.B(1.06, .034, .04, col, -.25, y, s * .285, { r: .008, m: 'p' }); });
      for (const x of [-.77, .27]) { H.B(.024, .33, .56, col, x, .345, 0, { r: .006, m: 'p' }); for (const y of [.325, .66]) H.B(.04, .034, .58, col, x, y, 0, { r: .008, m: 'p' }); for (const s of [-.285, .285]) { H.B(.045, .36, .045, col, x, .33, s, { r: .008, m: 'p' }); for (const y of [.315, .655]) H.B(.07, .05, .06, ko, x, y, s, { r: .008 }); } }
      for (const z of [-.2, -.07, .07, .2]) { H.B(.012, .3, .012, CROMO, -.792, .36, z, { r: .004, m: 'c' }); H.B(.016, .02, .05, CROMO, -.794, .46, z, { r: .004, m: 'c' }); }
      return { y: .695, z: .306, panel: [-.25, .515, .56, .19, .32], tabla: [.62, .235], fondo: [c === '#F4E8CF' ? '#D9455F' : c, g, o] };
    },
    tanque(H, [c, o, f, g]) { // tanque abierto por arriba, como tina
      const { T, d } = H, R = .285, Y = .6, PL = '#DCE1EA', sh = new T.Shape(); sh.absarc(0, 0, R, PI, PI * 2, false); sh.absarc(0, 0, R - .03, PI * 2, PI, true); sh.closePath();
      const g0 = new T.ExtrudeGeometry(sh, { depth: .86, bevelEnabled: false, curveSegments: d ? 32 : 9 }).translate(0, 0, -.43).rotateY(PI / 2); H.pon(suave(g0, T), PL, -.25, Y, 0, { m: 'c' });
      const tapa = [[0, .1], [.1, .094], [.19, .07], [.25, .03], [.275, 0], [.275, -.05], [.2, -.05], [0, -.05]]; for (const s of [1, -1]) H.pon(suave(new T.LatheGeometry(tapa.map(p => new T.Vector2(...p)), d ? 40 : 14), T), PL, -.25 + s * .44, Y - .01, 0, { rz: -s * PI / 2, sx: 1, m: 'c' });
      for (const x of [-.62, .12]) H.pon(new T.TorusGeometry(.283, .014, d ? 10 : 4, d ? 48 : 16), o, x, Y - .01, 0, { ry: PI / 2, m: 'p' }); H.lados(s => { H.B(.74, .026, .05, o, -.25, Y - .008, s * .272, { r: .01, m: 'p' }); for (const x of [-.56, .06]) H.B(.06, .14, .05, FIERRO, x, .27, s * .17, { r: .01 }); H.B(1.04, .03, .05, FIERRO, -.25, .27, s * .26, { r: .008 }); });
      H.lados(s => { H.B(.012, .44, .012, CROMO, -.815, .3, s * .07, { r: .004, m: 'c' }); }); for (let i = 0; i < 5; i++) H.B(.012, .012, .14, CROMO, -.815, .34 + i * .085, 0, { r: .004, m: 'c' }); H.C(.05, .05, .03, o, .16, .86, 0, { n: d ? 28 : 10, m: 'p' }); H.C(.02, .02, .03, CROMO, .16, .885, 0, { n: d ? 18 : 6, m: 'c' });
      return { y: Y + .02, z: .295, panel: [-.25, .465, .5, .15, .303], tabla: [.55, .19], fondo: [c === '#F4E8CF' ? '#D9455F' : c, g, o] };
    },
    frio(H, [c, o, f, g]) {
      const B2 = '#FBFCFF', HI = '#CFEBFB'; H.B(1.06, .05, .6, FIERRO, -.25, .285, 0, { r: .012 }); H.B(.96, .03, .5, HI, -.25, .325, 0, { r: .006 });
      H.lados(s => { H.B(1.05, .36, .05, B2, -.25, .33, s * .28, { r: .018, m: 'p' }); H.B(1.04, .05, .052, c, -.25, .325, s * .281, { r: .014, m: 'p' }); H.B(1.0, .016, .03, HI, -.25, .685, s * .276, { r: .006 }); for (let i = 0; i < (H.d ? 11 : 6); i++) { const n = H.d ? 11 : 6, x = -.72 + i * .94 / (n - 1); H.bola(.022 + (i * 7 % 3) * .006, '#E9F7FF', x, .69, s * .3, { sy: 1.1 + (i * 5 % 4) * .35, sz: .7, n: 0 }); } });
      for (const x of [-.765, .265]) { H.B(.05, .36, .57, B2, x, .33, 0, { r: .018, m: 'p' }); H.B(.03, .016, .54, HI, x, .685, 0, { r: .006 }); } H.Q(.006, .32, .008, FIERRO, -.791, .345, 0); H.lados(s => { H.B(.014, .3, .014, CROMO, -.796, .355, s * .08, { r: .005, m: 'c' }); H.B(.02, .03, .09, CROMO, -.798, .47, s * .11, { r: .006, m: 'c' }); });
      H.B(.1, .22, .42, '#EEF1F6', .222, .68, 0, { r: .03, m: 'p' }); H.B(.104, .03, .424, o, .222, .7, 0, { r: .012, m: 'p' }); for (let i = 0; i < 3; i++) H.B(.106, .014, .3, '#9AA3B5', .222, .76 + i * .035, 0, { r: .005 });
      for (const [x, z, t] of [[-.68, .16, .09], [-.66, -.15, .11], [.12, .17, .1], [.1, -.14, .085]]) H.B(t, t, t, '#B9E2F8', x, .35, z, { r: .018, ry: x * 5, m: 'v' });
      return { y: .71, z: .31, panel: [-.25, .505, .9, .23, .306], fondo: [c === '#F4E8CF' ? '#2F8F9C' : c, g === '#FFFFFF' ? c : g, o] };
    }
  };

  const DEFENSA = {
    lisa: (H, F) => { H.B(.05, .085, .58, CROMO, F + .02, .125, 0, { r: .02, m: 'c' }); return F + .046; },
    tubos: (H, F) => { H.B(.045, .07, .56, CROMO, F + .015, .12, 0, { r: .018, m: 'c' }); const x = F + .055; for (const z of [.13, .235]) H.tubo([[x - .03, .13, -z], [x + .01, .2, -z], [x + .01, z > .2 ? .36 : .42, -z * .96], [x + .01, z > .2 ? .38 : .44, 0], [x + .01, z > .2 ? .36 : .42, z * .96], [x + .01, .2, z], [x - .03, .13, z]], .014, CROMO, { m: 'c' }); H.B(.02, .02, .44, CROMO, x + .012, .255, 0, { r: .008, m: 'c' }); return x + .02; },
    ancha: (H, F) => { H.masa([[0, 0, .01], [.03, .13, .02], [.075, .13, .02], [.1, .06, .02], [.07, 0, .01]], .64, CROMO, { b: .012, x: F - .012, y: .09, m: 'c' }); H.lados(s => H.en(F + .082, .155, s * .2, PI / 2, () => { H.dis(.034, .02, FIERRO, -.012); H.dis(.027, .012, '#FFE9A8', 0, { luz: 1 }); })); return F + .092; },
    rayada: (H, F) => { H.B(.05, .1, .62, '#FFC93C', F + .02, .115, 0, { r: .016, m: 'p' }); H.en(F + .046, .165, 0, PI / 2, () => { for (let i = 0; i < 6; i++) H.Q(.034, .1, .004, '#262B36', -.25 + i * .1, -.05, 0, { rz: -.5 }); }); H.lados(s => H.en(F + .03, .25, s * .16, PI / 2, () => { H.dis(.042, .036, FIERRO, -.02, { r2: .046 }); H.dis(.036, .01, '#FFF3C4', .012, { luz: 1 }); })); return F + .05; }
  };
  const FOCO = ['#FFD36B', '#FF7F92', '#7FE3C2', '#9DB8FF', '#FFA15E'];
  const LUCES = {
    serie() {},
    ambar: (H, Z) => { for (let i = 0; i < 5; i++) { const z = (i - 2) * Z.w * .2; H.B(.05, .024, .05, '#FFB13B', Z.techo[1] - .02, Z.techo[2] - .006, z, { r: .012, luz: 1 }); } },
    faros: (H, Z) => { const x = Z.techo[1] - .05, y = Z.techo[2]; H.B(.022, .022, Z.w * .86, CROMO, x, y + .012, 0, { r: .009, m: 'c' }); for (let i = 0; i < 4; i++) { const z = (i - 1.5) * .125; H.en(x + .012, y + .06, z, PI / 2, () => { H.dis(.05, .04, FIERRO, -.03, { r2: .054 }); H.dis(.054, .008, CROMO, .008, { m: 'c' }); H.dis(.045, .008, '#FFF3C4', .012, { luz: 1 }); }); } },
    focos: (H, Z, J) => { const n = H.d ? 11 : 8; H.lados(s => { for (let i = 0; i < n; i++) H.bola(.02, FOCO[i % 5], -.75 + i * 1 / (n - 1), J.y + .012, s * (J.z + .004), { luz: 1, n: 0 }); for (let i = 0; i < 4; i++) H.bola(.018, FOCO[(i + 2) % 5], Z.techo[0] + .02 + i * (Z.techo[1] - Z.techo[0] - .04) / 3, Z.techo[2] + .006, s * Z.w * .4, { luz: 1, n: 0 }); }); for (let i = 0; i < 5; i++) H.bola(.02, FOCO[i % 5], -.79, J.y + .012, (i - 2) * .115, { luz: 1, n: 0 }); },
    piso: (H, Z, J, pal) => { const c = pal[3]; H.lados(s => { H.B(1.04, .018, .016, c, -.25, .262, s * .31, { r: .006, luz: 1 }); H.B(.2, .016, .014, c, .42, .135, s * .285, { r: .006, luz: 1 }); }); H.B(.016, .018, .5, c, -.79, .292, 0, { r: .006, luz: 1 }); H.glow?.(c); }
  };
  const bocina = (H, x, y, z, l, r, c) => { H.pon(new H.T.LatheGeometry([[.008, 0], [.011, l * .5], [.018, l * .78], [r * .7, l * .93], [r, l], [r * .8, l - .004], [.006, l * .8]].map(p => new H.T.Vector2(...p)), H.d ? 24 : 9), c, x, y, z, { rz: -PI / 2, m: 'c' }); H.B(.03, .03, .022, FIERRO, x + .03, y - .034, z, { r: .006 }); };
  const CORNETA = {
    no() {}, una: (H, x, y) => bocina(H, x, y + .042, .11, .2, .044, CROMO), dos: (H, x, y) => { bocina(H, x - .01, y + .046, .1, .27, .05, ORO); bocina(H, x - .01, y + .046, -.1, .23, .046, ORO); },
    tren: (H, x, y) => { H.B(.06, .05, .2, FIERRO, x + .01, y, 0, { r: .014 }); for (const [z, h, l] of [[-.065, .075, .2], [.065, .075, .22], [0, .125, .25]]) bocina(H, x, y + h, z, l, .05, CROMO); }
  };
  const antena = (H, x, y, z, h) => { H.C(.005, .007, h, '#E6E9F0', x, y, z, { n: H.d ? 10 : 5, m: 'c' }); H.C(.014, .018, .03, FIERRO, x, y - .004, z, { n: H.d ? 16 : 6 }); };
  const ADORNO = {
    no() {},
    banderin: (H, Z, J, [c, o, f, g]) => { const x = Z.techo[0] + .03, y = Z.techo[2] - .01, z = Z.w * .36; antena(H, x, y, z, .4); H.corte(s => { s.moveTo(0, 0); s.lineTo(-.19, -.055); s.lineTo(0, -.11); s.closePath(); }, g, x, y + .395, z, { h: .008 }); H.corte(s => { s.moveTo(0, -.03); s.lineTo(-.1, -.055); s.lineTo(0, -.08); s.closePath(); }, CREMA, x - .003, y + .395, z, { h: .012 }); },
    borla: (H, Z, J, [c, o, f, g]) => { const x = Z.techo[0] + .03, y = Z.techo[2] - .01, z = Z.w * .36; antena(H, x, y, z, .34); H.bola(.05, g, x, y + .36, z); if (H.d) for (let i = 0; i < 46; i++) { const u = 1 - 2 * (i + .5) / 46, a = i * 2.4, q = Math.sqrt(1 - u * u); H.S(.013, i % 3 ? g : CREMA, x + Math.cos(a) * q * .05, y + .36 + u * .05, z + Math.sin(a) * q * .05); } },
    rehilete: (H, Z) => { const x = Z.techo[0] + .05, y = Z.techo[2] - .01, z = -Z.w * .32; H.C(.007, .008, .24, CREMA, x, y, z, { n: H.d ? 12 : 5 }); H.en(x, y + .24, z, PI * .32, () => { for (let i = 0; i < 6; i++) { const a = i * PI / 3; H.corte(s => { s.moveTo(0, 0); s.quadraticCurveTo(.02, .075, .075, .09); s.quadraticCurveTo(.085, .03, 0, 0); s.closePath(); }, FOCO[i % 5], 0, 0, .014 + i * .0004, { rz: a, h: .005 }); H.corte(s => { s.moveTo(0, 0); s.lineTo(.075, .09); s.lineTo(.03, .03); s.closePath(); }, CREMA, 0, 0, .019 + i * .0004, { rz: a, h: .003 }); } H.dis(.014, .02, '#E8535F', .012); }); },
    cuernos: (H, Z) => { const [x, y] = Z.cofre; H.bola(.03, '#8A5A36', x, y + .012, 0, { sz: 2.1, sy: .8 }); H.lados(s => { H.tubo([[x, y + .02, s * .04], [x + .004, y + .026, s * .11], [x + .01, y + .06, s * .17], [x + .016, y + .125, s * .185]], .016, '#F7ECD3', { t: .5 }); H.pon(new H.T.CylinderGeometry(.001, .0165, .05, H.d ? 14 : 6), '#5B4634', x + .0175, y + .146, s * .187, { rx: s * .08 }); }); },
    papel: (H, Z, J) => { const n = 8, w = 1 / n * .92, h = .1; H.lados(s => { const z = s * (J.z + .012); H.Q(1.04, .006, .006, CREMA, -.25, J.y - .012, z); for (let i = 0; i < n; i++) { const x = -.25 + (i - (n - 1) / 2) / n, c = ['#F0568F', '#FFC93C', '#2FB5B8', '#F0782E', '#8A78E0'][i % 5]; if (!H.d) H.Q(w, h * .9, .005, c, x, J.y - .012 - h * .9, z); else { const sh = new H.T.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(-w / 2, -h * .8); for (let j = 0; j < 4; j++) { sh.lineTo(-w / 2 + (j + .5) * w / 4, -h); sh.lineTo(-w / 2 + (j + 1) * w / 4, -h * .8); } sh.lineTo(w / 2, 0); sh.closePath(); const ho = (r, a, b) => { const p = new H.T.Shape(); p.absarc(a, b, r, 0, PI * 2, true); sh.holes.push(p); }; ho(.012, 0, -h * .45); for (let j = 0; j < 6; j++) ho(.0055, Math.cos(j * PI / 3) * .024, -h * .45 + Math.sin(j * PI / 3) * .024); for (const a of [-.042, .042]) { ho(.006, a, -h * .2); ho(.006, a, -h * .68); } H.pon(new H.T.ExtrudeGeometry(sh, { depth: .004, bevelEnabled: false, curveSegments: 6 }), c, x, J.y - .012, z, { rx: s * -.05 }); } } }); },
    colibri: (H, Z) => { const [x, y] = Z.cofre, k = { m: 'c' }; H.C(.012, .024, .03, ORO, x, y - .006, 0, { n: H.d ? 20 : 7, ...k }); H.bola(.03, ORO, x, y + .055, 0, { sx: 1.7, rz: .5, ...k }); H.bola(.022, ORO, x + .05, y + .092, 0, k); H.pon(new H.T.CylinderGeometry(.001, .006, .07, H.d ? 12 : 5), ORO, x + .1, y + .1, 0, { rz: -PI / 2 + .1, ...k }); H.lados(s => { for (let i = 0; i < 3; i++) H.bola(.022, ORO, x - .03 - i * .016, y + .1 + i * .012, s * (.035 + i * .012), { sx: 2.3 - i * .3, sy: .3, sz: .8, rz: -.7 + i * .16, ry: s * .5, ...k }); }); H.bola(.016, ORO, x - .065, y + .022, 0, { sx: 2.4, sy: .5, rz: .7, ...k }); }
  };

  const dibuja = (K, q) => {
    const H = herramientas(K), pal = COLOR[q.color], [c, o, f, g] = pal, { d } = H;
    // chasis
    for (const z of [-.13, .13]) H.B(1.66, .07, .05, FIERRO, .04, .19, z, { r: .012 }); H.B(1.5, .05, .22, '#2C3240', .02, .2, 0, { r: .012 }); H.lados(s => { H.C(.07, .07, .26, CROMO, .1, .065, s * .235, { rz: PI / 2, n: d ? 32 : 10, m: 'c' }); if (d) for (const x of [.03, .17]) H.C(.073, .073, .016, FIERRO, x, .187, s * .235, { rz: PI / 2, n: 32 }); });
    const Z = cabina(H, q, pal), J = CAJA[q.caja](H, pal);
    if (J.panel && q.pintura !== 'lisa') { const [x, y, w, h, z] = J.panel; H.costado(x, y, z, s => { if (J.tabla) H.B(J.tabla[0], J.tabla[1], .022, CREMA, 0, -J.tabla[1] / 2, -.0115, { r: .01, m: 'p' }); PINTA[q.pintura](H, w, h, s, J.fondo); }); }
    H.lados(s => { llanta(H, Z.ru, s * .235, q.rines, pal); for (const x of [-.56, -.24]) llanta(H, x, s * .235, q.rines, pal); }); if (d) for (const x of [-.56, -.24, Z.ru]) H.C(.02, .02, .4, FIERRO, x, -.055, 0, { ...RO, n: 16 });
    const fx = DEFENSA[q.defensa](H, Z.F); LUCES[q.luces](H, Z, J, pal); { const al = q.luces === 'faros' && q.corneta !== 'no' ? .1 : 0, hx = Z.techo[0] + .03; if (al) H.B(.05, al + .02, .22, FIERRO, hx + .03, Z.techo[2] - .01, 0, { r: .012 }); CORNETA[q.corneta](H, hx, Z.techo[2] + al); } ADORNO[q.adorno](H, Z, J, pal);
    // atrás: defensa, calaveras, placa y lodera
    H.B(.04, .05, .58, CROMO, -.79, .225, 0, { r: .014, m: 'c' }); H.lados(s => { H.B(.02, .034, .08, '#FF5A4F', -.812, .233, s * .215, { r: .008, luz: 1 }); H.B(.02, .03, .03, '#FFB13B', -.812, .235, s * .15, { r: .008, luz: 1 }); }); H.B(.014, .165, .58, GOMA, -.785, .045, 0, { r: .005, m: 'h' });
    for (const [x, ry, y] of [[fx + .002, PI / 2, q.defensa === 'ancha' ? .1 : .118], [-.818, -PI / 2, .222]]) H.en(x, y, 0, ry, () => { H.B(.15, .066, .008, '#FBF8EE', 0, 0, 0, { r: .004 }); H.letra?.(.14, .058, .0345, .0045, 'placa', o); });
    H.en(-.7925, .05, 0, -PI / 2, () => { if (H.letra && q.lodera !== 'no') H.letra(.55, .15, .078, .001, 'lodera', g); else if (q.lodera !== 'no') for (const [y, w] of [[.088, .4], [.04, .26]]) H.Q(w, .022, .003, f === '#D9455F' ? CREMA : f, 0, y, 0); });
  };
  const modelo = (kit) => dibuja(kit, mio()), modeloDe = (c, kit) => { const q = leeC(c); q ? dibuja(kit, q) : kit.camionM(); }, colores = () => { const [c, , f] = COLOR[mio().color]; return [c, f === '#D9455F' || f === '#F6D48A' ? f : '#FFFFFF']; };

  /* ---------- el taller: escena ---------- */
  let baja = null;
  const alista = () => baja ||= window.TRES ? Promise.resolve() : new Promise((si, no) => { const s = document.createElement('script'); s.src = 'js/tres.js?v=' + V; s.onload = si; s.onerror = () => { baja = null; s.remove(); no(new Error('tres.js')); }; document.head.append(s); });
  const LETRA = (p, px) => `${p} ${px}px Urbanist, "Avenir Next", system-ui, sans-serif`;
  // juego de piezas fino: mismas funciones que el kit del planeta, con más vueltas, materiales y letreros
  const fino = (T, mats, textos) => {
    let L = {}, base = null, planos = [], luz = null; const P = (x, y, z, rx, ry, rz, sx, sy, sz) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz));
    const pon = (g, c, x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, luz: lz = 0, m = 'm', plano = 0 } = {}) => {
      if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); if (plano) g.computeVertexNormals(); const M = P(x, y, z, rx, ry, rz, sx, sy, sz); g.applyMatrix4(base ? base.clone().multiply(M) : M);
      const k = new T.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new T.Float32BufferAttribute(a, 3)); (L[lz ? 'z' : m] ||= []).push(g);
    };
    const K = {
      T, fino: 1, noche: false, pon, en: (x, y, z, ry, f, s = 1) => { const a = base, M = P(x, y, z, 0, ry, 0, s, s, s); base = a ? a.clone().multiply(M) : M; f(); base = a; },
      B: (w, h, d, c, x, y, z, e = {}) => pon(new T.RoundedBoxGeometry(w, h, d, 3, Math.min(e.r ?? .05, w / 2.1, h / 2.1, d / 2.1)), c, x, y + h / 2, z, e), Q: (w, h, d, c, x, y, z, e) => pon(new T.BoxGeometry(w, h, d), c, x, y + h / 2, z, e),
      C: (a, b, h, c, x, y, z, e = {}) => pon(new T.CylinderGeometry(a, b, h, e.n || 32), c, x, y + h / 2, z, e), S: (r, c, x, y, z, e) => pon(new T.SphereGeometry(r, 24, 16), c, x, y, z, e),
      letra: (w, h, y, z, que, tono) => { const t = textos(que, tono, w / h); if (!t) return; const e = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .8 })); const M = P(0, y, z, 0, 0, 0, 1, 1, 1); e.applyMatrix4(base ? base.clone().multiply(M) : M); planos.push(e); },
      glow: (c) => { luz = c; }
    };
    const junta = (f) => { L = {}; planos = []; base = null; luz = null; f(K); const g = new T.Group(); for (const k in L) { const m = new T.Mesh(T.mergeGeometries(L[k]), mats[k]); L[k].forEach(x => x.dispose()); m.castShadow = k !== 'z'; m.receiveShadow = k !== 'z'; g.add(m); } planos.forEach(e => g.add(e)); g.luz = luz; return g; };
    return { junta };
  };
  const tira = (g) => { g?.removeFromParent(); g?.traverse(e => { e.geometry?.dispose(); if (e.material && e.material.map) { e.material.map.dispose(); e.material.dispose(); } }); };

  const escena = (caja, chica, solo) => { // caja: dónde va el lienzo. Sin caja solo saca una foto
    const T = window.TRES, noche = document.documentElement.dataset.theme === 'oscuro', R = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }), E = new T.Scene(), F = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .3, 40), cam2 = new T.PerspectiveCamera(26, 1, .3, 40);
    const px = chica ? 2 : Math.min(2, devicePixelRatio || 1); R.setPixelRatio(px); R.shadowMap.enabled = !chica; R.shadowMap.type = T.PCFShadowMap; R.shadowMap.autoUpdate = false; const lienzo = R.domElement; lienzo.setAttribute('aria-hidden', 'true');
    // reflejos: un cuarto pintado con dos lámparas largas, para que lo cromado brille
    const k = document.createElement('canvas'); k.width = 256; k.height = 128; const x = k.getContext('2d'), R4 = (c, ...r) => { x.fillStyle = c; x.fillRect(...r); }; R4(noche ? '#4A5788' : '#C9D9E6', 0, 0, 256, 66); R4(noche ? '#39426A' : '#8FA0AE', 0, 58, 256, 8); R4(noche ? '#2A3152' : '#8D8478', 0, 66, 256, 62); for (const a of [16, 100, 184]) R4('#FFFFFF', a, 14, 52, 20); R4('#FFE3B0', 74, 40, 16, 14); R4('#FFE3B0', 214, 40, 16, 14);
    const env = new T.CanvasTexture(k); env.mapping = 303; env.colorSpace = T.SRGBColorSpace; E.environment = F.environment = env; E.environmentIntensity = F.environmentIntensity = noche ? .62 : .5;
    const M = (o) => new T.MeshStandardMaterial({ vertexColors: true, metalness: 0, ...o }), mats = { m: M({ roughness: .72 }), p: M({ roughness: .3 }), c: M({ roughness: .2, metalness: .72, envMapIntensity: 2.2 }), v: M({ roughness: .08, metalness: .1, envMapIntensity: 1.6 }), h: M({ roughness: .9 }), z: new T.MeshBasicMaterial({ vertexColors: true }) };
    const luces = (e) => { const s = new T.DirectionalLight(noche ? '#FFE2B8' : '#FFF0D8', noche ? 2 : 2.1); s.position.set(-2.2, 4.4, 3.4); e.add(new T.HemisphereLight(noche ? '#8FA2E8' : '#F2F7FF', noche ? '#343C66' : '#CDBFA8', noche ? 1.35 : 1.05), s); return s; };
    const sol = luces(E); luces(F); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -2.1, right: 2.1, top: 2.1, bottom: -2.1, near: 1, far: 10 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .008; sol.shadow.radius = 4;
    let pla = '', fra = '';
    const textos = (que, tono, a) => {
      const t = que === 'placa' ? pla : fra; if (!t) return null; const c = document.createElement('canvas'); c.height = 256; c.width = Math.round(256 * a); const g = c.getContext('2d'), w = c.width; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (que === 'placa') { g.strokeStyle = tono; g.lineWidth = 10; g.beginPath(); g.roundRect(8, 8, w - 16, 240, 28); g.stroke(); let f = 190; do g.font = LETRA(800, f -= 6); while (g.measureText(t).width > w * .86); g.fillStyle = tono; g.fillText(t, w / 2, 138); }
      else { // letra pintada a mano: sombra de un lado y un adorno en cada orilla
        g.strokeStyle = tono; g.lineWidth = 7; g.beginPath(); g.roundRect(14, 14, w - 28, 228, 40); g.stroke(); let L = [t]; if (t.length > 15) { const P = t.split(' '); let m = 1, b = 99; for (let i = 1; i < P.length; i++) { const q = Math.abs(P.slice(0, i).join(' ').length - P.slice(i).join(' ').length); if (q < b) { b = q; m = i; } } L = [P.slice(0, m).join(' '), P.slice(m).join(' ')]; }
        let f = L.length > 1 ? 104 : 142; do g.font = LETRA('italic 800', f -= 4); while (Math.max(...L.map(l => g.measureText(l).width)) > w - 190); L.forEach((l, i) => { const y = 132 + (i - (L.length - 1) / 2) * f * .98; g.fillStyle = '#B2384A'; g.fillText(l, w / 2 + 6, y + 6); g.fillStyle = '#FFF6DF'; g.fillText(l, w / 2, y); });
        for (const X of [58, w - 58]) { for (let j = 0; j < 6; j++) { g.fillStyle = tono; g.beginPath(); g.arc(X + Math.cos(j * PI / 3) * 17, 128 + Math.sin(j * PI / 3) * 17, 12, 0, 7); g.fill(); } g.fillStyle = '#FFF6DF'; g.beginPath(); g.arc(X, 128, 11, 0, 7); g.fill(); } }
      const q = new T.CanvasTexture(c); q.colorSpace = T.SRGBColorSpace; q.anisotropy = 8; return q;
    };
    const Z = fino(T, mats, textos), hace = (q) => { pla = limpia(placa()); fra = FRASE[q.lodera]; return Z.junta(K => dibuja(K, q)); };
    const mesa = new T.Group(); E.add(mesa); let auto = null, piso = .98, cria = null, halo = null;
    const carga = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false })), carga2 = carga.clone(); for (const s of [carga, carga2]) { s.scale.set(1.12, 1.17, 1); s.position.set(-.3, .93, 0); s.visible = false; } mesa.add(carga);
    const conCria = new Promise(si => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 576; c.height = 600; c.getContext('2d').drawImage(im, 0, 0, 576, 600); cria = new T.CanvasTexture(c); cria.colorSpace = T.SRGBColorSpace; carga.material.map = cria; carga.material.needsUpdate = true; carga.visible = carga2.visible = true; pide(); si(); }; im.onerror = si; im.src = 'data:image/svg+xml,' + encodeURIComponent(app.cria().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="576" height="600" ').replace(/<ellipse cx="48" cy="94"[^>]*\/>/, '')); });
    const pon = (q) => { tira(auto); auto = hace(q); auto.position.y = .05; piso = q.caja === 'batea' || q.caja === 'plataforma' ? .91 : .98; carga.position.y = piso; mesa.add(auto); if (halo) { halo.removeFromParent(); halo.material.map.dispose(); halo.material.dispose(); halo.geometry.dispose(); halo = null; } if (auto.luz && !chica) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 10, 64, 64, 64); r.addColorStop(0, auto.luz); r.addColorStop(.55, auto.luz + '99'); r.addColorStop(1, auto.luz + '00'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; halo = new T.Mesh(new T.PlaneGeometry(2.5, 1.3).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: .8 })); halo.position.y = .056; mesa.add(halo); } sombra = true; };
    // cuarto: pared, tablero de herramientas, repisa con botes, llantas, caja de herramienta y tambo
    if (!chica && !solo) { // solo: sin el cuarto, para la entrega de Premium
      const N = noche, cu = Z.junta(K => {
        const { B, Q, C, S, en } = K, pa = N ? '#3C4874' : '#CFE0E2', zo = N ? '#2C365B' : '#86AEB8', pi = N ? '#454C6E' : '#CFC8BB', ma = N ? '#8A5F45' : '#C98B54';
        Q(16, .1, 9, pi, 0, -.1, 2.2); Q(16, 4.2, .1, pa, 0, .72, -1.62); Q(16, .74, .13, zo, 0, 0, -1.62); B(16, .05, .18, CREMA, 0, .72, -1.6, { r: .015 }); for (let i = -7; i < 8; i++) Q(.012, 3.6, .01, N ? '#35406A' : '#C0D4D7', i * .9 + .2, .78, -1.566);
        C(1.42, 1.46, .05, N ? '#59618A' : '#EDE7DA', 0, 0, 0, { n: 72 }); C(1.33, 1.33, .004, N ? '#39416A' : '#B7BDC9', 0, .05, 0, { n: 72 }); for (let i = 0; i < 24; i++) { const a = i * PI / 12; Q(.16, .004, .06, i % 2 ? '#2A2F3C' : '#FFC93C', Math.cos(a) * 1.375, .05, -Math.sin(a) * 1.375, { ry: a + PI / 2 }); }
        en(-.55, 1.02, -1.55, 0, () => { B(1.15, .78, .05, ma, 0, 0, 0, { r: .02 }); const H0 = (x, y, f) => en(x, y, .04, 0, f); // tablero
          H0(-.42, .18, () => { B(.05, .36, .025, '#9AA3B5', 0, 0, 0, { r: .012, m: 'c' }); B(.11, .09, .03, '#9AA3B5', 0, .33, 0, { r: .02, m: 'c' }); Q(.045, .06, .05, ma, 0, .39, 0); }); H0(-.2, .14, () => { B(.045, .3, .04, '#E8535F', 0, 0, 0, { r: .018 }); B(.02, .24, .02, '#C9CED8', 0, .28, 0, { r: .006, m: 'c' }); });
          H0(.02, .14, () => { B(.045, .4, .035, '#8A5A36', 0, 0, 0, { r: .014 }); B(.2, .08, .07, '#6B7285', .02, .38, 0, { r: .016, m: 'c' }); }); H0(.33, .2, () => { K.pon(new T.TorusGeometry(.14, .022, 10, 40), '#F0782E', 0, .2, 0); K.pon(new T.TorusGeometry(.105, .018, 10, 40), '#F0782E', 0, .2, .02); B(.04, .07, .05, FIERRO, .14, .07, 0, { r: .01 }); }); });
        en(.95, 1.2, -1.44, 0, () => { B(1.15, .05, .26, ma, 0, 0, 0, { r: .012 }); for (const x of [-.45, .45]) B(.04, .14, .2, FIERRO, x, -.14, 0, { r: .01 }); ['#E8535F', '#FFC93C', '#3D63C9', '#2F9C7A', '#F0568F'].forEach((c, i) => { const x = -.43 + i * .215, h = i % 2 ? .2 : .24; C(.082, .082, h, '#E3E6EC', x, .05, 0, { m: 'c' }); C(.084, .084, h * .5, c, x, .05 + h * .22, 0); C(.07, .07, .012, c, x, .05 + h, 0); }); });
        en(.95, 1.72, -1.5, 0, () => { B(1.1, .05, .2, ma, 0, 0, 0, { r: .012 }); for (const [x, c, w] of [[-.36, '#FFA568', .3], [-.02, '#A9ABFF', .24], [.33, '#83D2B6', .32]]) { B(w, .2, .18, c, x, .05, 0, { r: .02 }); Q(.06, .202, .182, CREMA, x, .05, 0); } });
        en(-1.5, 0, -1.02, 0, () => { for (let i = 0; i < 3; i++) { K.pon(new T.TorusGeometry(.215, .085, 16, 44), '#2B303C', (i % 2) * .03, .085 + i * .165, 0, { rx: PI / 2, m: 'h' }); K.pon(new T.TorusGeometry(.14, .02, 8, 36), '#C9CED8', (i % 2) * .03, .13 + i * .165, 0, { rx: PI / 2, m: 'c' }); } });
        en(1.5, 0, -1.12, -.12, () => { B(.62, .6, .36, '#E8535F', 0, .06, 0, { r: .03, m: 'p' }); for (let i = 0; i < 3; i++) { B(.55, .15, .02, '#F26B75', 0, .1 + i * .18, .182, { r: .01, m: 'p' }); B(.3, .022, .03, CROMO, 0, .18 + i * .18, .2, { r: .008, m: 'c' }); } for (const x of [-.24, .24]) for (const z of [-.12, .12]) S(.045, GOMA, x, .04, z); B(.5, .03, .28, '#3A4050', 0, .66, 0, { r: .01 }); C(.05, .06, .11, '#FFC93C', -.13, .69, 0); B(.2, .05, .06, '#9AA3B5', .1, .69, .04, { r: .02, ry: .5, m: 'c' }); });
        en(2.5, 0, -1, 0, () => { C(.26, .26, .78, '#3D63C9', 0, 0, 0, { n: 44, m: 'p' }); for (const y of [.02, .25, .5, .75]) K.pon(new T.TorusGeometry(.262, .014, 8, 44), '#5579DB', 0, y + .01, 0, { rx: PI / 2, m: 'p' }); }); en(-2.5, 0, -1.05, .3, () => { B(.6, .44, .5, '#D9A066', 0, 0, 0, { r: .02 }); Q(.12, .445, .505, '#F1D6A8', 0, 0, 0); B(.42, .34, .4, '#CF9256', .03, .445, 0, { r: .02, ry: .3 }); });
        for (let i = 0; i < 25; i++) { const x = -5 + i * .42, t = ((i % 6) / 6) * 2 - 1, y = 2.16 - (1 - t * t) * .16; S(.045, N ? FOCO[i % 5] : ['#FFD36B', '#FF93A4', '#83D2B6', '#A9ABFF', '#FFA568'][i % 5], x, y, -1.48, { luz: 1 }); Q(.43, .008, .008, '#4A5162', x, y + .05, -1.48, { rz: i % 6 < 3 ? -.12 : .12 }); }
      }); cu.children.forEach(m => { m.castShadow = true; }); E.add(cu);
    }
    /* cámara. g: giro del camión, a: altura del ojo en radianes, c: a qué punto del camión se acerca, w y h: cuánto tiene que caber */
    const GE = { g: -.62, a: .27, c: [.05, .68, 0], w: 2.2, h: 1.78 }, VE = {
      color: GE, cabina: { ...GE, g: -.72 }, caja: { ...GE, g: -.3 }, pintura: { ...GE, g: -.14, a: .16, c: [0, .7, 0] }, rines: { g: -.3, a: .1, c: [-.1, .34, .2], w: 1.5, h: .9 }, defensa: { g: -1.08, a: .15, c: [.9, .34, 0], w: 1.05, h: .9 }, luces: { ...GE, g: -.8, a: .3 }, corneta: { g: -.85, a: .3, c: [.55, .88, 0], w: 1.05, h: .85 }, adorno: { ...GE, g: -.7, c: [.1, .78, 0], w: 1.95 }, lodera: { g: 1.32, a: .07, c: [-.8, .27, 0], w: 1, h: .66 }, placa: { g: -1.25, a: .12, c: [.95, .26, 0], w: .9, h: .7 }
    };
    const VC = { cabina: { g: -.7, a: .2, c: [.62, .5, 0], w: 1.1, h: 1 }, caja: { g: -.42, a: .34, c: [-.27, .5, 0], w: 1.45, h: .9 }, pintura: { g: 0, a: .1, c: [.05, .45, 0], w: 1.9, h: 1 }, rines: { g: -.25, a: .05, c: [-.24, .17, .25], w: .42, h: .4 }, defensa: { g: -.95, a: .14, c: [.95, .28, 0], w: .8, h: .6 }, luces: { g: -.7, a: .34, c: [.1, .55, 0], w: 1.9, h: 1.2 }, corneta: { g: -.7, a: .3, c: [.56, .94, 0], w: .62, h: .5 } }; // miniaturas
    const ojo = { g: GE.g - .9, a: GE.a, c: [...GE.c], w: 2.6, h: 1.9 }; let meta = { ...GE, c: [...GE.c] };
    const enfoca = (C, o, asp, yb = 0) => { const t = Math.tan(13 * PI / 180), dd = Math.max(o.h / 2 / t, o.w / 2 / (t * asp)) + .35, cg = Math.cos(o.g), sg = Math.sin(o.g), cx = o.c[0] * cg + o.c[2] * sg, cz = -o.c[0] * sg + o.c[2] * cg, cy = o.c[1] + yb; C.position.set(cx, cy + Math.sin(o.a) * dd, cz + Math.cos(o.a) * dd); C.lookAt(cx, cy, cz); C.aspect = asp; C.updateProjectionMatrix(); };
    let raf = 0, t0 = 0, vida = true, dedo = null, vg = 0, sombra = true, brinca = 1, lentos = 0, cuadros = 0, ow = 0, oh = 0; const cola = [];
    const pide = () => { if (!raf && vida && caja) { raf = requestAnimationFrame(cuadro); } };
    const mide = () => { const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h || !vida || (w === ow && h === oh)) return; ow = w; oh = h; R.setSize(w, h, false); pinta(); };
    const pinta = () => { mesa.rotation.y = ojo.g; enfoca(cam, ojo, ow / oh); if (sombra) { R.shadowMap.needsUpdate = true; sombra = false; } R.setScissorTest(false); R.setViewport(0, 0, ow, oh); R.setClearColor(0, 0); R.render(E, cam); };
    // miniaturas: se dibujan en una esquina del mismo lienzo y se copian antes de pintar la escena, así nunca se ven
    const mini = ({ q, k, al }) => { const g = hace(q), W = Math.min(104, ow), H = Math.min(78, oh); g.rotation.y = VC[k].g; F.add(g); R.setScissorTest(true); R.setScissor(0, 0, W, H); R.setViewport(0, 0, W, H); enfoca(cam2, VC[k], W / H); R.clear(); R.render(F, cam2); const r = R.getPixelRatio(); al.width = W * r; al.height = H * r; al.getContext('2d').drawImage(lienzo, 0, lienzo.height - H * r, W * r, H * r, 0, 0, W * r, H * r); tira(g); };
    const cuadro = (t) => {
      raf = 0; if (!vida) return; if (!caja.isConnected) return libera(); const real = t - (t0 || t - 16), dt = Math.min(.05, real / 1000); t0 = t; let mas = false; const k = calm.matches ? 1 : 1 - Math.exp(-dt * 7);
      if (cuadros < 40 && ++cuadros > 6 && real > 50 && real < 400 && ++lentos === 8 && R.getPixelRatio() > 1.3) { R.setPixelRatio(1.3); ow = 0; mide(); }
      const va = (a, b) => { const d = b - a; if (Math.abs(d) < .0012) return b; mas = true; return a + d * k; }; if (dedo === null && Math.abs(vg) > .02) { meta.g += vg * dt; ojo.g = meta.g; vg *= Math.exp(-dt * 3.4); mas = true; } else if (dedo === null) vg = 0;
      const g0 = ojo.g; if (dedo === null) ojo.g = va(ojo.g, meta.g); ojo.a = va(ojo.a, meta.a); ojo.w = va(ojo.w, meta.w); ojo.h = va(ojo.h, meta.h); for (let i = 0; i < 3; i++) ojo.c[i] = va(ojo.c[i], meta.c[i]); if (g0 !== ojo.g || dedo !== null) sombra = true;
      if (brinca < 1) { brinca = Math.min(1, brinca + dt / .42); const s = calm.matches ? 0 : Math.sin(brinca * PI * 2.4) * (1 - brinca) * .05; if (auto) auto.scale.set(1 - s * .4, 1 + s, 1 - s * .4); carga.position.y = piso + s * .9; mas = true; sombra = true; }
      const c = cola.shift(); if (c && c.al.isConnected) mini(c); if (cola.length) mas = true; pinta(); if (mas) pide(); else t0 = 0;
    };
    const ro = caja && new ResizeObserver(mide), libera = () => { if (!vida) return; vida = false; cancelAnimationFrame(raf); ro?.disconnect(); for (const e of [E, F]) e.traverse(m => { m.geometry?.dispose(); if (m.material) { m.material.map?.dispose(); m.material.dispose(); } m.shadow?.map?.dispose(); }); Object.values(mats).forEach(m => m.dispose()); cria?.dispose(); env.dispose(); R.dispose(); R.forceContextLoss(); lienzo.remove(); };
    if (caja) { caja.prepend(lienzo); ro.observe(caja); lienzo.addEventListener('webglcontextlost', () => { if (vida) { libera(); caja.dispatchEvent(new Event('sin3d')); } }); }
    const foto = (q) => { const W = 400, H = 300; for (const e of [...F.children]) if (e.isSprite || e.isGroup) F.remove(e); const g = hace(q); g.rotation.y = -.55; carga2.material = carga.material; const p = new T.Group(); p.rotation.y = -.55; p.add(carga2); F.add(g, p); R.setPixelRatio(1.5); R.setSize(W, H, false); R.setScissorTest(false); R.setViewport(0, 0, W, H); R.setClearColor(0, 0); enfoca(cam2, { ...GE, g: -.55, a: .22, c: [.1, .7, 0], w: 2.36, h: 1.74 }, W / H); R.render(F, cam2); const u = lienzo.toDataURL('image/webp', .9); tira(g); F.remove(p); ow = oh = 0; return u; };
    return {
      pon: (q, salta) => { pon(q); if (salta && !calm.matches) brinca = 0; pide(); }, ve: (k2) => { const v = VE[k2] || GE, g = v.g + Math.round((ojo.g - v.g) / (2 * PI)) * 2 * PI; meta = { ...v, c: [...v.c], g }; vg = 0; pide(); }, gira: (a) => { meta.g += a; pide(); },
      minis: (L) => { cola.length = 0; cola.push(...L); pide(); }, conMini: (k2) => !!VC[k2], foto, libera, conCria, get info() { return { tri: R.info.render.triangles, lla: R.info.render.calls, geo: R.info.memory.geometries, tex: R.info.memory.textures, raf: !!raf, vida, g: ojo.g, cola: cola.length }; },
      baja: (e) => { if (dedo !== null) return; dedo = e.pointerId; baja2 = [e.clientX, e.timeStamp]; vg = 0; meta.g = ojo.g; }, mueve: (e) => { if (e.pointerId !== dedo) return; const dx = e.clientX - baja2[0], dt = Math.max(8, e.timeStamp - baja2[1]) / 1000, a = dx * 2.6 / Math.max(280, Math.min(ow, 560)); ojo.g = meta.g = meta.g + a; vg = vg * .4 + a / dt * .6; baja2 = [e.clientX, e.timeStamp]; pide(); }, sube: (e) => { if (e.pointerId !== dedo) return; dedo = null; if (calm.matches || e.timeStamp - baja2[1] > 90) vg = 0; vg = lim(vg, -7, 7); pide(); }
    };
  };
  let baja2 = [0, 0];

  /* ---------- foto para Perfil y Ruta: se guarda en este teléfono y se vuelve a tomar si cambió el camión o la carga ---------- */
  const FK = () => app.KEY + ':camfoto', marca = () => [V, codigo(), app.S.prod || '', app.cria().length, document.documentElement.dataset.theme].join('|');
  const fotoYa = () => { try { const f = JSON.parse(app.lee(FK()) || 'null'); return f?.k === marca() ? f.u : ''; } catch { return ''; } }, fotoPon = (u) => { if (/^data:image\/(webp|png);base64,/.test(u)) app.pon(FK(), JSON.stringify({ k: marca(), u })); };
  let tomando = null;
  const retrata = () => tomando ||= (async () => { try { await alista(); const e = escena(null, true); try { await e.conCria; fotoPon(e.foto(mio())); } finally { e.libera(); } } catch (x) { console.info('Sin foto del camión:', x?.message); } finally { tomando = null; } })();
  const SIN = '<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M8 40h62v24H8z" fill="#C98B54"/><path d="M74 24h20l8 16h10v26H74z" fill="#E8535F"/><path d="M80 30h12l5 10H80z" fill="#BFE0FF"/><path d="M6 62h108v6H6z" fill="#39404F"/><g fill="#262B36"><circle cx="26" cy="70" r="10"/><circle cx="50" cy="70" r="10"/><circle cx="94" cy="70" r="10"/></g><g fill="#C9CED8"><circle cx="26" cy="70" r="5"/><circle cx="50" cy="70" r="5"/><circle cx="94" cy="70" r="5"/></g></svg>';
  const retrato = () => { const u = fotoYa(); return `<span class="cmi-f">${u ? `<img src="${u}" alt="">` : SIN}</span>`; };
  const proxima = () => { let m = null; for (const p of PIEZAS) for (const o of p.o) if (o[2] && !libre(p.k, o)) { const v = CUENTA[o[2][0]].v() / o[2][1]; if (!m || v > m.v) m = { v, p, o }; } return m; };
  const perfil = () => { const m = proxima(); return `<section class="card cmi-perfil"><button class="cmi-marco" id="cmf" aria-label="Abrir el taller de tu camión">${retrato()}</button><div><h2>Tu camión</h2><p>Tienes ${cuantas()} de ${total} piezas.${m ? ` La más cercana: ${esc(m.o[1].toLowerCase())}. ${CUENTA[m.o[2][0]].t(m.o[2][1])}.` : ''}</p></div><button class="btn sec" id="cma">Armar mi camión</button><p class="mut">También se abre si mantienes presionado tu camión en el planeta.</p></section>`; };
  const teja = () => `<button class="teja" id="cmr"><span class="tj">${retrato()}</span><b>Camión</b><small>${cuantas()} de ${total} piezas</small></button>`;
  const fila = () => `<button class="cmi-fila" id="cmr"><span><b>Arma tu camión</b><small>Cámbiale color, caja, rines y más. Tienes ${cuantas()} de ${total} piezas.</small></span>${retrato()}</button>`;
  const conecta = () => { for (const i of ['cmf', 'cma', 'cmr']) if ($('#' + i)) $('#' + i).onclick = () => abre(); if ($('.cmi-f') && !fotoYa()) setTimeout(() => { const e = $('#view .cmi-f'); if (!e || !app.stage.hidden) return; const f = () => retrata().then(() => { const u = fotoYa(); if (u) $$('#view .cmi-f').forEach(x => { x.innerHTML = `<img src="${u}" alt="">`; }); }); if (!('IntersectionObserver' in window)) return f(); const o = new IntersectionObserver(L => { if (L.some(x => x.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: '200px' }); o.observe(e); }, 300); };

  /* ---------- el taller: pantalla ---------- */
  const IC = { x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>', candado: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>', ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>', giro: (s) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${s < 0 ? ' style="transform:scaleX(-1)"' : ''}><path d="m9 5 7 7-7 7"/></svg>` };
  let Y = null; // taller abierto
  const suena = (cual) => { if (cual !== 'no') window.SONIDO?.toca('corneta', { cual }); };

  const abre = async ({ parte = 'color', pieza = null, todo: t = false } = {}) => {
    if (Y || app.R) return; const y0 = scrollY; quitaAviso(); clearTimeout(reloj); todo = t; revisa(); pon2([]); if (!dato().v) { app.S.camion = { ...dato(), v: 1 }; app.save(); }
    const { stage } = app; app.tapa(); document.body.style.overflow = 'hidden';
    const y = Y = { parte, prueba: null, E: null };
    stage.innerHTML = `<div class="bar cmi-bar"><button id="cmx" aria-label="Cerrar el taller">${IC.x}</button><h1>Tu camión</h1><p>${cuantas()} de ${total} piezas</p></div>
      <div class="cmi"><div class="cmi-v" role="group" aria-label="Tu camión en 3D"><button class="cmi-g" id="cmi1" aria-label="Girar a la izquierda">${IC.giro(-1)}</button><button class="cmi-g" id="cmi2" aria-label="Girar a la derecha">${IC.giro(1)}</button></div>
      <div class="cmi-p"><div class="cmi-t" role="group" aria-label="Partes del camión">${[...PIEZAS, { k: 'placa', n: 'Placa' }].map(p => `<button data-cp="${p.k}">${p.n}</button>`).join('')}</div><div class="cmi-o"></div><div class="cmi-i" role="status"></div></div></div>
      <div class="foot cmi-pie"><div class="two"><button class="btn sec" id="cmz">Sorpréndeme</button><button class="btn" id="cml">Listo</button></div></div>`;
    const caja = $('.cmi-v', stage), sale = () => { if (Y !== y) return; let u = ''; try { u = y.E?.foto(mio()); } catch { /* se toma después */ } y.E?.libera(); Y = null; todo = false; if (u) fotoPon(u); app.quit(); window.scrollTo(0, y0); mira(); };
    y.sale = sale; $('#cmx').onclick = $('#cml').onclick = sale; $('#cmz').onclick = azar; $('#cmi1').onclick = () => y.E?.gira(-PI / 4); $('#cmi2').onclick = () => y.E?.gira(PI / 4); stage.onkeydown = (e) => { if (e.key === 'Escape' && Y) sale(); };
    $$('[data-cp]', stage).forEach(b => b.onclick = () => ve(b.dataset.cp)); caja.onpointerdown = (e) => { if (e.target.closest('button') || !y.E) return; try { caja.setPointerCapture(e.pointerId); } catch { /* sin captura también sirve */ } y.E.baja(e); }; caja.onpointermove = (e) => y.E?.mueve(e); caja.onpointerup = caja.onpointercancel = (e) => y.E?.sube(e);
    caja.addEventListener('sin3d', () => { y.E = null; sin3d(caja); });
    ve(parte, pieza); $('#cmx').focus({ preventScroll: true });
    try { await Promise.all([alista(), document.fonts?.load?.('800 40px Urbanist').catch(() => {})]); if (Y !== y) return; y.E = escena(caja); y.E.pon(arma()); y.E.ve(y.parte); minis(); } catch (e) { console.info('Sin taller 3D:', e?.message); if (Y === y) sin3d(caja); }
  };
  const sin3d = (c) => { c.classList.add('sin'); c.insertAdjacentHTML('beforeend', '<p>Este teléfono no pudo abrir el taller en 3D. Lo que elijas sí se guarda.</p>'); };
  const arma = () => ({ ...mio(), ...(Y?.prueba ? { [Y.prueba.k]: Y.prueba.id } : {}) });
  const ve = (k, pieza) => { Y.parte = k; const habia = Y.prueba; Y.prueba = null; $$('[data-cp]', app.stage).forEach(b => { const si = b.dataset.cp === k; b.setAttribute('aria-pressed', si); if (si) { const f = b.parentElement; f.scrollTo({ left: b.offsetLeft - f.clientWidth / 2 + b.offsetWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' }); } }); if (habia) Y.E?.pon(mio()); opciones(); Y.E?.ve(k); minis(); if (pieza) elige(pieza); };
  const opciones = () => {
    const O = $('.cmi-o', app.stage), k = Y.parte, p = DE[k]; O.className = 'cmi-o de-' + k;
    if (k === 'placa') { O.innerHTML = `<label for="cmp">Tu apodo en la placa</label><input type="text" id="cmp" maxlength="8" autocomplete="off" autocapitalize="characters" value="${esc(placa())}">`; const i = $('#cmp'); i.oninput = () => { const v = limpia(i.value); if (i.value.toUpperCase() !== v) i.value = v; guarda({ p: v.trim() }); clearTimeout(i.r); i.r = setTimeout(() => Y?.E?.pon(arma()), 180); }; return info(); }
    O.innerHTML = p.o.map(o => { const l = libre(k, o), [c, os, f, g] = COLOR[o[0]] || [], fi = k === 'color' ? `<i class="cmi-c"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 11q0-5 5-5h16q4 0 5.500 3.500L38 20l5 2.500q3 1.500 3 5V37H7z" fill="${c}"/><path d="M26.500 6H28q4 0 5.500 3.500l.6 1.500H25z" fill="${os}"/><path d="M12 12h16l4 10H12z" fill="#8FC4EE" stroke="#20242F" stroke-width="2" stroke-linejoin="round"/><path d="M7 27h39v3H7z" fill="${f}"/><path d="M7 32h39v2H7z" fill="${g}"/><path d="M5 37h42v4H5z" fill="${os}"/><circle cx="31" cy="39" r="7" fill="#262B36"/><circle cx="31" cy="39" r="3.500" fill="#C9CED8"/></svg></i>` : k === 'lodera' ? `<i class="cmi-l">${o[0] === 'no' ? 'Sin frase' : esc(o[1])}</i>` : VMINI.has(k) ? '<canvas></canvas>' : `<i class="cmi-d">${DIBU[o[0]] || DIBU.no}</i>`; return `<button data-co="${o[0]}" aria-label="${esc(o[1])}${l ? '' : ', por ganar'}" class="${l ? '' : 'cer'}">${fi}${l ? '' : `<em>${IC.candado}</em>`}</button>`; }).join('');
    $$('[data-co]', O).forEach(b => b.onclick = () => elige(b.dataset.co)); O.scrollLeft = 0; marcaO(); const s = $('[aria-pressed=true]', O); if (s) O.scrollLeft = s.offsetLeft - O.clientWidth / 2 + s.offsetWidth / 2; info();
  };
  const VMINI = new Set(['cabina', 'caja', 'pintura', 'rines', 'defensa', 'luces', 'corneta']);
  // dibujos de los adornos: en chiquito se entienden mejor así que en 3D
  const DIBU = {
    no: '<svg viewBox="0 0 48 48"><path d="M12 36 36 12" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" stroke-width="4"/></svg>', banderin: '<svg viewBox="0 0 48 48"><path d="M14 44V5" stroke="#8D95A6" stroke-width="3" stroke-linecap="round"/><path d="m15 6 27 9-27 10z" fill="#FFC94F"/><path d="m15 11 13 4-13 5z" fill="#F8F2E4"/></svg>', borla: '<svg viewBox="0 0 48 48"><path d="M24 46V24" stroke="#8D95A6" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="16" r="12" fill="#FFC94F"/><g fill="#F8F2E4"><circle cx="18" cy="12" r="2.500"/><circle cx="27" cy="9" r="2.500"/><circle cx="31" cy="18" r="2.500"/><circle cx="22" cy="21" r="2.500"/></g></svg>',
    rehilete: '<svg viewBox="0 0 48 48"><path d="M24 46V20" stroke="#B4703A" stroke-width="3" stroke-linecap="round"/><path d="M24 20Q22 6 34 4q2 12-10 16" fill="#FF7F92"/><path d="M24 20q14-2 16 10-12 2-16-10" fill="#FFC94F"/><path d="M24 20q2 14-10 16-2-12 10-16" fill="#4FC3A1"/><path d="M24 20Q10 22 8 10q12-2 16 10" fill="#8FA8FF"/><circle cx="24" cy="20" r="3.500" fill="#E8535F"/></svg>', cuernos: '<svg viewBox="0 0 48 48"><path d="M20 30C8 30 5 20 8 9c3 8 7 11 14 12M28 30c12 0 15-10 12-21-3 8-7 11-14 12" fill="#F3E3C2" stroke="#8A5A36" stroke-width="2" stroke-linejoin="round"/><rect x="17" y="19" width="14" height="13" rx="6" fill="#8A5A36"/></svg>',
    papel: '<svg viewBox="0 0 48 48"><path d="M2 9h44" stroke="#8D95A6" stroke-width="2"/><path d="M5 10h17v22l-4-4-4.500 5-4.500-5-4 4z" fill="#F0568F"/><path d="M26 10h17v22l-4-4-4.500 5-4.500-5-4 4z" fill="#2FB5B8"/><g fill="#F8F2E4"><circle cx="13.500" cy="19" r="3.500"/><circle cx="34.500" cy="19" r="3.500"/></g></svg>', colibri: '<svg viewBox="0 0 48 48"><path d="M46 13 33 15q-4-6-10-2-3 2-3 6Q12 8 3 7q2 12 14 17-3 6-11 15 13-1 18-10 9-2 10-11z" fill="#F0B93C"/><path d="M20 19Q12 8 3 7q2 12 14 17z" fill="#D99A1E"/><circle cx="29" cy="15" r="1.800" fill="#3A2A08"/></svg>'
  };
  const marcaO = () => { const q = arma(); $$('.cmi-o [data-co]', app.stage).forEach(b => b.setAttribute('aria-pressed', b.dataset.co === q[Y.parte])); };
  const minis = () => { if (!Y.E || !VMINI.has(Y.parte)) return Y.E?.minis([]); const b = mio(), k = Y.parte, limpio = k === 'rines' || k === 'caja' ? {} : k === 'corneta' ? { luces: 'serie', adorno: 'no' } : k === 'defensa' || k === 'cabina' ? { adorno: 'no' } : {}; Y.E.minis($$('.cmi-o [data-co]', app.stage).map(e => ({ k, q: { ...b, ...limpio, ...(k === 'pintura' && b.caja === 'plataforma' ? { caja: 'seca' } : {}), [k]: e.dataset.co }, al: $('canvas', e) })).filter(x => x.al)); };
  const info = () => {
    const I = $('.cmi-i', app.stage), k = Y.parte; if (k === 'placa') { I.innerHTML = '<p>Hasta 8 letras o números. Solo tú la ves.</p>'; return; }
    const o = DE[k].o.find(x => x[0] === arma()[k]); if (libre(k, o)) { const d = dato().g?.[llave(k, o[0])]; I.innerHTML = `<p><b>${k === 'lodera' && o[0] !== 'no' ? 'Lodera pintada' : esc(o[1])}</b>${o[2] && d ? `<span>La ganaste el ${new Date(d + 'T12:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}</span>` : '<span>Así va tu camión</span>'}</p>`; return; }
    const m = CUENTA[o[2][0]], n = Math.min(m.v(), o[2][1]); I.innerHTML = `<p><b>Así se vería. Para ganarla:</b><span>${m.t(o[2][1])}</span></p><div class="cmi-av"><div class="meter"><i style="width:${100 * n / o[2][1]}%"></i></div><small>${n} de ${o[2][1]}</small></div>`;
  };
  const elige = (id) => { const k = Y.parte, o = DE[k].o.find(x => x[0] === id); if (!o) return; if (libre(k, o)) { Y.prueba = null; if (mio()[k] !== id) guarda({ c: escribe({ ...mio(), [k]: id }) }); if (k === 'corneta') suena(id); } else Y.prueba = { k, id }; Y.E?.pon(arma(), 1); marcaO(); info(); };
  const azar = () => { const q = {}; for (const p of PIEZAS) { const L = p.o.filter(o => libre(p.k, o)); q[p.k] = L[Math.random() * L.length | 0][0]; } Y.prueba = null; guarda({ c: escribe(q) }); Y.E?.pon(q, 1); opciones(); minis(); };

  /* ---------- lo que se gana ---------- */
  const QK = () => app.KEY + ':piezas', cola = () => { try { const L = JSON.parse(app.lee(QK()) || '[]'); return Array.isArray(L) ? L.filter(x => { const [k, i] = String(x).split('.'); return DE[k]?.o.some(o => o[0] === i); }) : []; } catch { return []; } }, pon2 = (L) => app.pon(QK(), L.length ? JSON.stringify(L) : undefined);
  // apunta lo ganado: así no se pierde aunque baje el número (por ejemplo, conceptos firmes)
  const revisa = () => { const g = dato().g || {}, N = []; for (const p of PIEZAS) for (const o of p.o) if (o[2] && !g[llave(p.k, o[0])] && cumple(o[2])) N.push(llave(p.k, o[0])); if (!N.length) return; app.S.camion = { ...dato(), g: { ...g, ...Object.fromEntries(N.map(x => [x, hoy()])) } }; app.save(); pon2([...new Set([...cola(), ...N])]); };
  let reloj = 0, calma = 0;
  const quitaAviso = () => { const e = document.querySelector('#cmav'); if (!e) return; clearTimeout(e.r); const a = A.go(e, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-110%)', opacity: 0 }], { duration: 200, fill: 'forwards' }); a ? a.onfinish = () => e.remove() : e.remove(); };
  // nada encima: ni lección, ni hoja, ni recorrido, ni álbum o constancia por salir, ni el viaje a otra parada
  const libreP = () => !app.R && app.stage.hidden && $('#sheet').hidden && !$('#tour') && !$('#carga') && !document.hidden && ['[]', null, ''].includes(app.lee(app.KEY + ':caja')) && !window.PLANETA?.estado?.viaje;
  const mira = () => { revisa(); clearTimeout(reloj); calma = 0; const hay = () => cola().length || (!dato().v && CUENTA.lec.v() > 0); if (!hay()) return; const vuelta = () => { if (!hay() || Y) return; calma = libreP() ? calma + 1 : 0; if (calma < (document.querySelector('.hero .mq-g:not([hidden])') ? 20 : 5)) { reloj = setTimeout(vuelta, 400); return; } avisa(); }; reloj = setTimeout(vuelta, 400); };
  const avisa = () => {
    const L = cola(), primera = !dato().v, [k, i] = (L[0] || '').split('.'), o = k && DE[k].o.find(x => x[0] === i); pon2([]); if (primera) { app.S.camion = { ...dato(), v: 1 }; app.save(); }
    const t = primera ? ['Arma tu camión', `Ya tienes ${cuantas()} piezas`] : L.length > 1 ? [`Ganaste ${L.length} piezas`, 'Para tu camión'] : ['Pieza para tu camión', k === 'lodera' ? 'Frase para tu lodera' : `${DE[k].n}: ${o[1].toLowerCase()}`];
    document.querySelector('#cmav')?.remove(); document.body.insertAdjacentHTML('beforeend', `<div id="cmav" role="status"><button id="cmav1">${SIN}<span><b>${esc(t[0])}</b><small>${t[1]}</small></span><em>${primera ? 'Armar' : 'Ver'}</em></button><button id="cmav2" aria-label="Cerrar aviso">${IC.x}</button></div>`);
    const e = $('#cmav'); A.go(e, [{ transform: 'translateY(-110%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320 }); $('#cmav1').onclick = () => { if (!libreP()) return; e.remove(); abre(!primera && k ? { parte: k, pieza: L.length === 1 ? i : null } : {}); }; $('#cmav2').onclick = quitaAviso; e.r = setTimeout(quitaAviso, 7000);
  };

  /* ---------- mantener presionado el camión del planeta ---------- */
  let pr = null; const suelta = () => { if (!pr) return; clearTimeout(pr.r); pr.e?.remove(); pr = null; };
  document.addEventListener('pointerdown', (e) => {
    suelta(); const c = e.target.closest?.('#view .hero .mq-c'), p = app && c && e.isPrimary && PLANETA.donde?.(); if (!p || Math.hypot(p.x - e.clientX, p.y - e.clientY) > 42) return;
    const id = e.pointerId; pr = { x: e.clientX, y: e.clientY, r: setTimeout(() => { const a = document.createElement('i'); a.className = 'cmi-aro'; a.style.left = p.x + 'px'; a.style.top = p.y + 'px'; document.body.append(a); pr.e = a; A.go(a, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 300 }); pr.r = setTimeout(() => { suelta(); try { navigator.vibrate?.(10); } catch { /* no todos vibran */ } c.dispatchEvent(new PointerEvent('pointercancel', { pointerId: id })); abre(); }, 320); }, 180) };
  }, true);
  document.addEventListener('pointermove', (e) => { if (pr && Math.hypot(e.clientX - pr.x, e.clientY - pr.y) > 8) suelta(); }, true);
  for (const t of ['pointerup', 'pointercancel', 'scroll']) document.addEventListener(t, suelta, true);

  // para js/premio.js: tu camión suelto en 3D, con el color que le digan, y pintarlo de verdad
  const vitrina = async (caja) => { await Promise.all([alista(), document.fonts?.load?.('800 40px Urbanist').catch(() => {})]); const e = escena(caja, 0, 1); return { ...e, pon: (color) => { e.pon({ ...mio(), color }, 1); e.ve('color'); } }; };
  const pinta = (color) => guarda({ c: escribe({ ...mio(), color }) });
  return { alista, fino, placa, vitrina, pinta, color: () => mio().color, usa, modelo, modeloDe, codigo, colores, une, abre, mira, revisa, perfil, fila, teja, retrato, conecta, cuantas, total, PIEZAS, leeCodigo: leeC, escribe, limpia, proxima, get taller() { return Y?.E?.info || null; }, set prueba(q) { Y?.E?.pon(q); } };
})();
