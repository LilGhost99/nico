/* Cerrar el contenedor y subirlo al barco, en 3D. Sale la primera vez que se aprueba el examen de una unidad, antes de la pantalla final.
   Tres pasos: cerrar las puertas, poner el sello y subirlo con la grúa. Cada uno se hace con el dedo o con el botón de abajo.
   Cuando empieza, los puntos y la calificación ya están guardados: saltar, cerrar o que falle el 3D no pierde nada.
   js/tres.js (three.js recortado, ver fuente/tres.js) se baja al abrir el examen, no al arrancar. Sin WebGL o con movimiento reducido no hay secuencia.
   Dato del sello: el número de candado se declara en el pedimento (Anexo 22 de las RGCE) y al recibir se compara con los papeles (guía de sellos de CTPAT).
   Medidas en metros de juguete: contenedor de 2.4 x 2.5 x 4.4, piso del muelle en y = 0, agua en y = -0.8. */
window.SELLO = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), V = (document.currentScript?.src || '').split('v=')[1] || '';
  const lim = (n, p, q) => Math.max(p, Math.min(q, n)), suave = (t) => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, sale = (t) => 1 - (1 - t) ** 3, rebota = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
  const AN = 2.4, AL = 2.5, LA = 4.4, PASO = LA + .2, AGUA = -.8, ABRE = -.55, FRENTE = 7.6; // AN ancho, AL alto, LA largo; FRENTE: z de las puertas en el muelle
  let baja = null;
  const alista = () => calm.matches ? null : baja ||= window.TRES ? Promise.resolve() : new Promise((si, no) => { const s = document.createElement('script'); s.src = 'js/tres.js?v=' + V; s.onload = si; s.onerror = () => { baja = null; s.remove(); no(new Error('tres.js')); }; document.head.append(s); });

  /* ---------- piezas ---------- */
  const taller = (T) => {
    const mat = (color, o) => new T.MeshStandardMaterial({ color, roughness: .78, metalness: 0, ...o });
    const caja = (w, h, d, x = 0, y = 0, z = 0, r = .04) => new T.RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)).translate(x, y, z);
    const tubo = (r, h, x = 0, y = 0, z = 0, eje = 'y') => { const g = new T.CylinderGeometry(r, r, h, 14); if (eje === 'x') g.rotateZ(Math.PI / 2); if (eje === 'z') g.rotateX(Math.PI / 2); return g.translate(x, y, z); };
    const une = (L) => T.mergeGeometries(L.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); n.clearGroups(); return n; }));
    const malla = (g, m, sombra = true) => { const e = new T.Mesh(g, m); e.castShadow = sombra; e.receiveShadow = true; return e; };
    // lámina corrugada: un perfil en zigzag con grueso, levantado
    const lamina = (largo, alto) => {
      const P = [], n = Math.round(largo / .44), p = largo / n, h = .09;
      for (let i = 0; i < n; i++) { const x = -largo / 2 + i * p; P.push([x, 0], [x + p * .3, 0], [x + p * .45, -h], [x + p * .85, -h]); } P.push([largo / 2, 0]);
      const s = new T.Shape(); P.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); [...P].reverse().forEach(([x, y]) => s.lineTo(x, y - .05));
      return new T.ExtrudeGeometry(s, { depth: alto, bevelEnabled: false }).rotateX(-Math.PI / 2); // afuera queda hacia -z
    };
    const letra = (w, h, pinta, px = 256) => { const c = document.createElement('canvas'); c.width = Math.round(px * w / h); c.height = px; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; pinta(x, c.width, c.height); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const e = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 })); e.receiveShadow = true; return e; };
    const fuente = (p, px) => `${p} ${px}px Urbanist, "Avenir Next", system-ui, sans-serif`;
    // contenedor con las puertas hacia +z y la base en y = 0
    const cuerpo = une([
      lamina(LA - .2, AL - .3).rotateY(Math.PI / 2).translate(-AN / 2 + .03, .15, 0), lamina(LA - .2, AL - .3).rotateY(-Math.PI / 2).translate(AN / 2 - .03, .15, 0), lamina(AN - .2, AL - .3).translate(0, .15, -LA / 2 + .03),
      caja(AN - .1, .07, LA - .1, 0, AL - .07, 0), ...[...Array(9)].map((_, i) => caja(AN - .4, .05, .16, 0, AL - .03, -LA / 2 + .4 + i * .45, .02)),
      ...[-1, 1].flatMap(s => [-1, 1].flatMap(f => [caja(.14, AL, .14, s * (AN / 2 - .07), AL / 2, f * (LA / 2 - .07)), caja(.14, .14, LA, s * (AN / 2 - .07), f < 0 ? .09 : AL - .07, 0), caja(AN, .14, .14, 0, f < 0 ? .09 : AL - .07, -LA / 2 + .07), caja(AN, f < 0 ? .16 : .2, .14, 0, f < 0 ? .1 : AL - .1, LA / 2 - .07)]))
    ]);
    const fierros = une([caja(AN - .2, .06, LA - .2, 0, .12, 0, .02), ...[-1, 1].flatMap(s => [-1, 1].flatMap(f => [.1, AL - .1].map(y => caja(.24, .2, .24, s * (AN / 2 - .1), y, f * (LA / 2 - .1), .05))))]);
    // puerta con la bisagra en x = 0; s: hacia dónde crece
    const hoja = (s) => une([caja(1.07, AL - .36, .09, s * .535, AL / 2, 0), ...[...Array(5)].map((_, i) => caja(.9, .24, .06, s * .535, .46 + i * .39, .045, .03))]);
    const barras = (s) => une([...[.3, .78].flatMap(x => [tubo(.036, AL - .32, s * x, AL / 2, .14), ...[.34, .9, 1.62, 2.16].map(y => caja(.17, .09, .1, s * x, y, .11, .02)), caja(.34, .07, .06, s * (x - .11), 1.28, .17, .02)]), ...[.5, 1.25, 2].map(y => caja(.1, .2, .1, s * .03, y, .05, .03))]);
    const G = { cuerpo, fierros, hi: hoja(1), hd: hoja(-1), bi: barras(1), bd: barras(-1) }, acero = mat('#C9CEDB', { roughness: .45, metalness: .25 }), oscuro = mat('#4A4E5C');
    const contenedor = (color) => {
      const g = new T.Group(), m = mat(color, { side: T.DoubleSide }); g.add(malla(G.cuerpo, m), malla(G.fierros, oscuro)); g.pintura = m;
      g.puertas = [1, -1].map(s => { const p = new T.Group(); p.position.set(-s * (AN / 2 - .13), 0, LA / 2 - .05); p.add(malla(s > 0 ? G.hi : G.hd, m), malla(s > 0 ? G.bi : G.bd, acero)); g.add(p); return p; });
      return g;
    };
    const rotulo = (g, t, w = 3, h = .6) => { for (const s of [-1, 1]) { const e = letra(w, h, (x, a, b) => { let f = b * .8; do x.font = fuente(800, f -= 4); while (x.measureText(t).width > a * .96 && f > 20); x.fillStyle = '#1E2026'; x.fillText(t, a / 2, b / 2); }); e.rotation.y = s * Math.PI / 2; e.position.set(s * (AN / 2 + .012), 1.62, 0); g.add(e); } };
    const numero = (n) => { const e = letra(1, .8, (x, a, b) => { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(4, 4, a - 8, b - 8, 44); x.fill(); x.fillStyle = '#1E2026'; x.font = fuente(800, b * .72); x.fillText(n, a / 2, b * .54); }, 160); e.rotation.y = -Math.PI / 2; e.position.set(-AN / 2 - .02, 1.3, 0); return e; };
    return { mat, caja, tubo, une, malla, letra, fuente, contenedor, rotulo, numero, acero, oscuro };
  };

  const barco = (T, K, total) => {
    const g = new T.Group(), cols = Math.ceil(total / 4), S = cols * PASO, pop = -S / 2 - 3.5, proa = S / 2 + 4.7, M = 2.95, { mat, caja, tubo, une, malla, letra, fuente } = K;
    const planta = (m, e) => { const s = new T.Shape(), a = S / 2 + .5; s.moveTo(pop + 1 + e, -m); s.lineTo(a, -m); s.bezierCurveTo(a + 2, -m, proa - 1.2 - e, -m * .5, proa - e, 0); s.bezierCurveTo(proa - 1.2 - e, m * .5, a + 2, m, a, m); s.lineTo(pop + 1 + e, m); s.quadraticCurveTo(pop + e, m, pop + e, m - 1); s.lineTo(pop + e, 1 - m); s.quadraticCurveTo(pop + e, -m, pop + 1 + e, -m); return s; };
    const tramo = (s, y0, y1) => { const q = new T.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 18 }).rotateX(-Math.PI / 2).translate(0, y0, 0), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const k = lim((1 - p.getY(i)) / 2.8, 0, 1), x = p.getX(i); p.setX(i, x - Math.max(0, x - S / 2) * k * .32); p.setZ(i, p.getZ(i) * (1 - k * .14)); } q.computeVertexNormals(); return q; };
    const borda = planta(M, 0); borda.holes.push(planta(M - .22, .22));
    g.add(malla(tramo(planta(M, 0), -1.8, -.42), mat('#D9455F')), malla(tramo(planta(M, 0), -.42, .9), mat('#33459B')), malla(tramo(borda, .9, 1.24), mat('#F5F4F0')), malla(tramo(planta(M - .2, .2), .8, .94), mat('#9AA1B5')));
    // puente de mando, chimenea y mástil
    const bx = -S / 2 - 1.75, blanco = mat('#F7F6F2');
    g.add(malla(une([caja(2, 4.3, 4.5, bx, 3, 0, .16), caja(2.5, .95, 5.5, bx + .1, 5.5, 0, .2), caja(2.6, .16, 5.7, bx + .1, 6.06, 0, .06), ...[2.2, 3.4, 4.6].map(y => caja(2.25, .12, 4.8, bx, y, 0, .05)), tubo(.07, 1.5, bx + .5, 6.8, 0), caja(.08, .08, 1.3, bx + .5, 7.1, 0, .03)]), blanco));
    g.add(malla(une([caja(.06, .5, 4.9, bx + 1.36, 5.55, 0, .02), caja(2, .5, .06, bx + .1, 5.55, 2.76, .02), ...[1.65, 2.8, 4].flatMap(y => [...[-1.5, -.5, .5, 1.5].map(z => caja(.06, .5, .56, bx + 1, y, z, .02)), ...[-.5, .3].map(x => caja(.5, .5, .06, bx + x, y, 2.26, .02))])]), mat('#3D6FC4', { roughness: .3 })));
    g.add(malla(tubo(.52, 1.5, bx - .45, 6.8, -1), mat('#FF93A4')), malla(tubo(.535, .4, bx - .45, 7.4, -1), mat('#1E2026')));
    g.add(malla(une([tubo(.06, 1.6, proa - 1.6, 1.8, 0), ...[-1, 1].map(s => tubo(.2, .34, proa - 2.9, 1.1, s * .8))]), K.acero));
    const n = letra(3.2, .9, (x, a, b) => { x.fillStyle = '#fff'; x.font = fuente(900, b * .86); x.letterSpacing = '14px'; x.fillText('NICO', a / 2, b * .54); }); n.position.set(-S / 2 + .6, .3, M * .99); n.rotation.x = -.08; g.add(n);
    g.add(malla(une([0, 1, 2].map(i => tubo(.17, .1, S / 2 - 1.6 + i * .75, .35, M - .04, 'z'))), blanco));
    // espuma: la orilla del casco, un poquito más grande que él
    const aro = (e) => { const s = planta(M * .93 + e, -e * .8); s.holes.push(planta(M * .8, .5)); const q = new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false, curveSegments: 18 }).rotateX(-Math.PI / 2); const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setX(i, x - Math.max(0, x - S / 2) * .2); } return q; };
    const e1 = new T.Mesh(aro(.3), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .85 })), e2 = new T.Mesh(aro(.85), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .3, depthWrite: false })); e1.position.y = AGUA + .02; e2.position.y = AGUA + .01;
    const sitio = (i) => { const c = i / 2 % cols | 0, l = i / (2 * cols) | 0; return new T.Vector3(-S / 2 + PASO * (c + .5), .95 + l * (AL + .03), i % 2 ? 1.28 : -1.28); };
    return { g, e1, e2, sitio, S, pop, proa, chimenea: new T.Vector3(bx - .45, 7.8, -1) };
  };

  const nico = async () => { const c = document.createElement('canvas'); c.width = c.height = 320; const x = c.getContext('2d'), L = await Promise.all(['alaI', 'alaD', 'brazoI', 'brazoD', 'cuerpo', 'cejaI', 'cejaD'].map(async p => { const i = new Image(); i.src = D.archivos.find(f => f.includes(`/${p}.`)); await i.decode(); return i; })); L.forEach(i => x.drawImage(i, 0, 0, 320, 320)); return c; };

  /* ---------- secuencia ----------
     o: {stage, n: índice de la unidad, lugar, total, carga: lo que va a bordo con este al final [{n, k}], esc, fin(foto)}: fin pinta la pantalla final; foto es una imagen del barco, si la hubo */
  const corre = async (o) => {
    const { stage } = o, num = String(482719 + o.n * 1307), van = o.carga.length, lleno = van >= o.total; let listo = false, mundo = null;
    if (calm.matches) return o.fin();
    stage.innerHTML = `<div class="bar"><i class="slc-s"></i><div class="slc-e" role="img" aria-label="Paso 1 de 3"><i class="on"></i><i></i><i></i></div><button id="slcx">Saltar</button></div>
      <div class="body"><div class="slc"><div class="slc-g"><div class="slc-h" hidden><span>En los papeles, ejemplo</span><b>Sello ${num}</b></div><i class="slc-d"></i><i class="slc-d"></i></div><div class="slc-x" role="status"><h2></h2><p></p></div></div></div>
      <div class="foot"><div><button class="btn" id="slcb"></button></div></div>`;
    const $ = (s) => stage.querySelector(s), g = $('.slc-g'), B = $('#slcb'), vivo = () => g.isConnected && !listo;
    let hace = () => {}, paso = 0;
    const dice = (n, h, p, b) => { paso = n; $('.slc-x h2').textContent = h; $('.slc-x p').textContent = p; B.textContent = b; $('.slc-e').setAttribute('aria-label', `Paso ${n} de 3`); stage.querySelectorAll('.slc-e i').forEach((e, i) => e.classList.toggle('on', i < n)); };
    const termina = (foto) => { if (!vivo()) return; listo = true; let f; try { f = foto && mundo?.foto(); } catch { f = null; } mundo?.libera(); o.fin(f); };
    $('#slcx').onclick = () => termina(); B.onclick = () => hace();
    dice(1, 'Cierra el contenedor', `Parada ${o.n + 1}, ${o.lugar}. Las 7 cajas ya están adentro: desliza las dos puertas hasta que topen.`, 'Cerrar las puertas'); B.focus({ preventScroll: true });
    try { await Promise.race([Promise.all([alista(), document.fonts.load('800 40px Urbanist')]), new Promise((_, no) => setTimeout(no, 5000, new Error('tarda')))]); if (!vivo()) return; mundo = arma(); } catch (e) { console.info('Sin escena 3D:', e?.message); return termina(); }

    function arma() {
      const T = window.TRES, K = taller(T), { mat, caja, tubo, une, malla, letra, fuente } = K, V3 = (x, y, z) => new T.Vector3(x, y, z), noche = document.documentElement.dataset.theme === 'oscuro', css = getComputedStyle(document.documentElement), tono = (k) => css.getPropertyValue('--k' + k).trim();
      const R = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }), lienzo = R.domElement; R.outputColorSpace = T.SRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); lienzo.className = 'slc-l'; lienzo.setAttribute('aria-hidden', 'true'); g.prepend(lienzo);
      let raf = 0, t0 = 0, vida = true, ojo = null, toque = performance.now(), lentos = 0, cuadros = 0; const anim = [], motores = [];
      const E = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 1, 420), sol = new T.DirectionalLight('#FFE9C9', noche ? 1.7 : 2.3);
      E.add(new T.HemisphereLight(noche ? '#AEBBFF' : '#FFFFFF', noche ? '#3A3F66' : '#C7C3D8', noche ? 1.25 : 1.75), sol, sol.target); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.001; sol.shadow.normalBias = .06; sol.shadow.radius = 5;
      const alumbra = (c, r) => { sol.target.position.copy(c); sol.position.copy(c).add(V3(-9, 20, 13)); const s = sol.shadow.camera; s.left = s.bottom = -r; s.right = s.top = r; s.near = 1; s.far = 60; s.updateProjectionMatrix(); };
      // mar, muelle y barco
      const mar = malla(new T.PlaneGeometry(900, 500).rotateX(-Math.PI / 2).translate(0, AGUA, -248.6), mat(noche ? '#3F5FB5' : '#7FB4F5', { roughness: .5 }), false);
      const crestas = new T.InstancedMesh(new T.RoundedBoxGeometry(2.2, .03, .2, 1, .015), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: noche ? .25 : .5 }), 70), mx = new T.Matrix4(); const CR = [...Array(70)].map((_, i) => [(i * 37.7 % 96) - 52, -8 - (i * 13.3 % 62), .7 + i * 7 % 10 / 10]);
      const olas = (t) => { CR.forEach(([x, z, s], i) => { mx.makeScale(s, 1, 1).setPosition(x + Math.sin(t * .8 + i) * .5, AGUA + .02, z); crestas.setMatrixAt(i, mx); }); crestas.instanceMatrix.needsUpdate = true; }; olas(0);
      E.add(mar, crestas, malla(caja(90, 3, 22, 0, -1.5, 12.4, .12), mat('#DAD6CB')), malla(caja(90, .03, .5, 0, .005, 2, .01), mat('#FFCF66'), false), malla(une([...[-1, 1].map(s => caja(.14, .03, 8.4, s * 1.75, .005, FRENTE - 1.6, .01)), caja(3.64, .03, .14, 0, .005, FRENTE + 2.6, .01)]), mat('#F5F4F0'), false), malla(une([-16, -8, 0, 8, 16].flatMap(x => [tubo(.22, .5, x, .25, 2.9), tubo(.34, .16, x, .55, 2.9)])), mat('#4A4E5C')), malla(une([-18, -12, -6, 0, 6, 12, 18].map(x => new T.TorusGeometry(.5, .2, 10, 20).translate(x, -.55, 1.3))), K.oscuro));
      const N = barco(T, K, o.total), ZB = -3.4, flota = (c) => -.1 - .5 * c / o.total; N.g.position.set(0, flota(van - 1), ZB); [N.e1, N.e2].forEach(e => { e.position.z = ZB; }); E.add(N.g, N.e1, N.e2);
      o.carga.slice(0, -1).forEach((c, i) => { const q = K.contenedor(tono(c.k)); q.rotation.y = Math.PI / 2; q.position.copy(N.sitio(i)); q.add(K.numero(c.n)); N.g.add(q); });
      const meta = N.sitio(van - 1), hueco = new T.Mesh(new T.RoundedBoxGeometry(LA, AL, AN, 2, .12).translate(0, AL / 2, 0), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .5, depthWrite: false })); hueco.position.copy(meta); hueco.visible = false; N.g.add(hueco);
      // el contenedor de esta parada, con sus 7 cajas
      const C = K.contenedor(tono((o.n) % 5)); K.rotulo(C, o.lugar); C.position.set(0, 0, FRENTE - LA / 2); E.add(C); const P = C.puertas.map((e, i) => ({ e, s: i ? -1 : 1, x: ABRE, v: 0, t: ABRE, dedo: false, ya: false }));
      const cajas = new T.Group(), cinta = mat('#FFF3DC'), PAL = ['--nar', '--lav', '--men', '--ros', '--ama', '--lav', '--ama'].map(v => css.getPropertyValue(v).trim()), gc = caja(.66, .64, .66, 0, 0, 0, .07), gt = une([caja(.15, .655, .675, 0, 0, 0, .02)]);
      [...Array(7)].forEach((_, i) => { const q = new T.Group(); q.add(malla(gc, mat(PAL[i])), malla(gt, cinta)); q.position.set(i < 6 ? (i % 3 - 1) * .7 : 0, .48 + (i / 3 | 0) * .65, LA / 2 - .62 - [0, .1, .04, .07, 0, .12, .05][i]); q.rotation.y = [.05, -.03, .02, -.05, .03, .06, -.06][i]; if (i === 6) { const s = new T.Shape(); for (let j = 0; j < 10; j++) { const r = j % 2 ? .1 : .22, a = j * Math.PI / 5 + Math.PI / 2; j ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } q.add(malla(new T.ExtrudeGeometry(s, { depth: .04, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }).translate(0, 0, .345), mat('#D9455F'))); } cajas.add(q); }); C.add(cajas);
      const gira = (p) => { p.e.rotation.y = -p.s * Math.acos(lim(p.x, -1, 1)); }; P.forEach(gira);
      // sello: perno de acero, barril amarillo y placa con el número
      const Q = new T.Group(), placa = malla(caja(1, .4, .07, 0, -.34, .05, .06), mat('#FFCF66')), cifra = letra(.94, .34, (x, a, b) => { x.fillStyle = '#1E2026'; x.font = fuente(800, b * .82); x.fillText(num, a / 2, b * .56); }, 160); cifra.position.set(0, -.34, .09);
      Q.add(malla(une([tubo(.055, .6, 0, .12, 0), tubo(.11, .1, 0, .42, 0)]), K.acero), malla(tubo(.13, .28, 0, -.06, 0), mat('#FFCF66')), placa, cifra); Q.visible = false; E.add(Q);
      const ojal = V3(0, 1.28, FRENTE + .2), aro = new T.Mesh(new T.TorusGeometry(.34, .045, 10, 36), new T.MeshBasicMaterial({ color: '#fff' })); aro.position.copy(ojal).add(V3(0, 0, .1)); aro.visible = false; E.add(aro);
      // grúa: cuelga de un cable largo; las eslingas van a las cuatro esquinas
      const gr = new T.Group(), pend = new T.Group(), LE = 1.9, am = mat('#FFCF66'), palo = (a, b, r) => { const d = b.clone().sub(a), q = new T.CylinderGeometry(r, r, d.length(), 8); q.applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize())); return q.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); };
      pend.add(malla(une([-1, 1].flatMap(s => [-1, 1].map(f => palo(V3(0, 0, 0), V3(s * (AN / 2 - .15), -LE, f * (LA / 2 - .15)), .035)))), K.oscuro), malla(une([...[-1, 1].flatMap(s => [caja(.2, .2, LA - .1, s * (AN / 2 - .15), -LE + .1, 0, .05), caja(AN - .1, .2, .2, 0, -LE + .1, s * (LA / 2 - .15), .05)])]), am));
      gr.add(pend, malla(une([tubo(.05, 30, -.16, 15.4, 0), tubo(.05, 30, .16, 15.4, 0)]), K.oscuro), malla(caja(.9, .6, .5, 0, .15, 0, .14), am)); gr.visible = false; E.add(gr);
      let abeja = null; nico().then(c => { if (!vida) return; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; abeja = new T.Sprite(new T.SpriteMaterial({ map: t })); abeja.scale.setScalar(1.5); abeja.position.set(-2.15, .72, FRENTE - 1.5); abeja.position.copy(NP); E.add(abeja); pide(); }).catch(() => {}); const NP = V3(2.3, .74, FRENTE + .7);

      /* cámara: c hacia dónde mira, d desde dónde, w y h lo que tiene que caber */
      const TOMA = { puertas: { c: V3(.2, 1.3, FRENTE - .3), d: V3(.5, .4, 1), w: 5.1, h: 4.3 }, sello: { c: V3(.1, 1.02, FRENTE), d: V3(.26, .2, 1), w: 3.1, h: 3 }, barco: { c: V3((N.pop + N.proa) / 2, 5.3, ZB), d: V3(.34, .4, 1), w: N.proa - N.pop + 1.5, h: 17 } }; TOMA.foto = { ...TOMA.barco, c: V3((N.pop + N.proa) / 2, 2.9, ZB), w: N.proa - N.pop + 3, h: 11 };
      const vista = (q) => { const t = Math.tan(14 * Math.PI / 180), d = Math.max(q.h / 2 / t, q.w / 2 / (t * cam.aspect)); return { c: q.c.clone(), p: q.c.clone().addScaledVector(q.d.clone().normalize(), d) }; };
      const mira = (v) => { ojo = v; cam.position.copy(v.p); cam.lookAt(v.c); cam.updateMatrixWorld(); }; let toma = 'puertas';
      const viaja = (n, ms) => { const a = ojo; toma = n; mueve(ms, (t) => { const b = vista(TOMA[n]), k = suave(t); mira({ c: a.c.clone().lerp(b.c, k), p: a.p.clone().lerp(b.p, k) }); }); };
      const mide = () => { const w = g.clientWidth, h = g.clientHeight; if (!w || !h || !vida) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); mira(vista(TOMA[toma])); pide(); };
      const px = (v) => { const q = v.clone().project(cam); return [(q.x + 1) / 2 * g.clientWidth, (1 - q.y) / 2 * g.clientHeight]; };
      // un solo reloj: dibuja mientras haya algo moviéndose
      const mueve = (ms, f, fin) => { const a = { t: 0, ms, f, fin }; anim.push(a); pide(); return a; }, luego = (ms, f) => mueve(ms, () => {}, f);
      const pide = () => { if (!raf && vida) { t0 = 0; raf = requestAnimationFrame(cuadro); } };
      const cuadro = (t) => {
        raf = 0; if (!vida) return; if (!vivo()) return libera(); const real = t - (t0 || t - 16), dt = Math.min(.25, real / 1000); t0 = t; let mas = false;
        // teléfono lento: menos puntos y sombra más chica, una sola vez
        if (cuadros < 24 && ++cuadros > 3 && real > 45 && ++lentos === 6) { R.setPixelRatio(1); sol.shadow.mapSize.set(1024, 1024); sol.shadow.map?.dispose(); sol.shadow.map = null; mide(); }
        for (const a of [...anim]) { a.t += dt * 1000; const k = Math.min(1, a.t / a.ms); a.f(k); if (k >= 1) { anim.splice(anim.indexOf(a), 1); a.fin?.(); } }
        for (const m of motores) for (let i = 0, n = Math.max(1, Math.ceil(dt / .012)); i < n; i++) mas = m(dt / n, t / 1000) || mas;
        if (!vida) return; R.render(E, cam); if (mas || anim.length) raf = requestAnimationFrame(cuadro);
      };
      const ob = new MutationObserver(() => { if (!g.isConnected) libera(); }), ro = new ResizeObserver(mide); ob.observe(stage, { childList: true }); ro.observe(g); lienzo.addEventListener('webglcontextlost', () => vida && termina());
      const libera = () => { if (!vida) return; vida = false; cancelAnimationFrame(raf); ob.disconnect(); ro.disconnect(); E.traverse(e => { e.geometry?.dispose(); if (e.material) { e.material.map?.dispose(); e.material.dispose(); } e.dispose?.(); }); R.dispose(); R.forceContextLoss(); lienzo.remove(); };
      const foto = () => { gr.visible = false; if (abeja) abeja.visible = false; R.setPixelRatio(1); R.setSize(1000, 560, false); cam.aspect = 1000 / 560; cam.updateProjectionMatrix(); const q = TOMA.foto; mira(vista({ ...q, c: q.c.clone().setX(q.c.x + N.g.position.x * .6) })); R.render(E, cam); return lienzo.toDataURL('image/png'); };
      const vibra = (v) => { try { navigator.vibrate?.(v); } catch { /* iPhone no vibra */ } };

      /* el dedito: dos puntos que muestran el movimiento hasta que la persona toca */
      let guia = []; const sinGuia = () => { guia.forEach(a => a.cancel()); guia = []; }, conGuia = (L) => { sinGuia(); stage.querySelectorAll('.slc-d').forEach((e, i) => { if (!L[i]) return; const [a, b] = L[i].map(px); guia.push(e.animate([{ transform: `translate(${a[0]}px,${a[1]}px) scale(1.500)`, opacity: 0 }, { transform: `translate(${a[0]}px,${a[1]}px) scale(1)`, opacity: 1, offset: .2 }, { transform: `translate(${b[0]}px,${b[1]}px) scale(1)`, opacity: 1, offset: .7 }, { transform: `translate(${b[0]}px,${b[1]}px) scale(1.400)`, opacity: 0, offset: .85 }, { transform: `translate(${b[0]}px,${b[1]}px)`, opacity: 0 }], { duration: 1900, iterations: Infinity, easing: 'ease-in-out' })); }); };
      // dedo: cada paso pone el suyo
      let mano = null, tiene = null, id = null, ini, mov; const punto = (e) => { const r = g.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      lienzo.onpointerdown = (e) => { if (id !== null || !mano) return; sinGuia(); toque = performance.now(); ini = punto(e); mov = 0; if (mano.toma(ini) === false) return; tiene = mano; id = e.pointerId; try { lienzo.setPointerCapture(id); } catch { /* sin captura también sirve */ } pide(); };
      lienzo.onpointermove = (e) => { if (e.pointerId !== id) return; const q = punto(e); mov = Math.max(mov, Math.hypot(q[0] - ini[0], q[1] - ini[1])); toque = performance.now(); tiene.lleva(q[0] - ini[0], q[1] - ini[1]); pide(); };
      lienzo.onpointerup = lienzo.onpointercancel = (e) => { if (e.pointerId !== id) return; id = null; tiene.suelta(mov < 7 && e.type === 'pointerup', e.type === 'pointerup'); pide(); };
      const sacude = (f) => { mueve(260, (t) => { C.rotation.z = Math.sin(t * 15) * f * (1 - t); C.position.y = Math.max(0, Math.sin(t * 15)) * Math.abs(f) * (1 - t); }, () => { C.rotation.z = C.position.y = 0; }); };

      /* 1. Puertas: un resorte pesado entre el dedo y la orilla de la puerta; al topar rebotan tantito */
      let cual = null, x0 = 0;
      motores.push((dt) => {
        if (paso !== 1) return false; let mas = false;
        for (const p of P) {
          if (p.ya) continue; p.v += ((p.t - p.x) * (p.dedo ? 190 : 46) - p.v * (p.dedo ? 20 : 9)) * dt; p.x += p.v * dt;
          if (p.x < ABRE) { p.x = ABRE; p.v = Math.abs(p.v) * .2; }
          if (p.x >= 1) { const f = p.v; p.x = 1; p.v = -f * .28; if (f > .7) { window.SONIDO?.toca('puerta', { f }); sacude(-p.s * lim(f * .004, .004, .022)); vibra(14); } if (f < .7 && p.t >= 1) { p.ya = true; p.v = 0; } }
          gira(p); mas = mas || (!p.ya && (p.dedo || Math.abs(p.v) > .01 || Math.abs(p.t - p.x) > .004));
        }
        if (P.every(p => p.ya) && !P.listo) { P.listo = true; luego(240, sellar); } return mas;
      });
      const cierra = (p) => { p.dedo = false; p.t = 1.05; pide(); };
      mano = {
        toma: ([x]) => { const i = x < px(V3(0, 1.2, FRENTE))[0] ? 0 : 1; cual = P[i].ya ? P[1 - i] : P[i]; if (cual.ya) return false; cual.dedo = true; x0 = cual.x; },
        lleva: (dx) => { if (!cual) return; const a = px(V3(0, 1.2, FRENTE))[0], b = px(V3(1.07, 1.2, FRENTE))[0]; cual.t = lim(x0 + cual.s * dx / (b - a), ABRE, 1.06); },
        suelta: (toco) => { cual.dedo = false; if (toco || cual.t > .25) cierra(cual); else cual.t = ABRE; }
      };
      hace = () => { sinGuia(); cierra(P[0]); luego(P[0].ya ? 1 : 200, () => cierra(P[1])); };

      /* 2. El sello en la manija */
      const sellar = () => {
        if (!vivo()) return; mano = null; cajas.removeFromParent(); const casa = V3(.35, .62, FRENTE + .9); let puesto = false, suelto = false, ancla, lejos = 1, pl;
        dice(2, 'Ponle el sello', 'El sello lleva un número que se anota en los papeles: si al llegar no coincide o está roto, alguien pudo abrir el contenedor.', 'Poner el sello');
        viaja('sello', 700); if (abeja) mueve(500, (t) => { abeja.position.lerpVectors(NP, V3(1.36, .5, FRENTE + .7), sale(t)); abeja.scale.setScalar(1.5 - .5 * t); });
        Q.visible = aro.visible = true; mueve(620, (t) => { Q.position.copy(casa); Q.position.y += (1 - rebota(t)) * 1.3 * (t < 1); Q.scale.setScalar(Math.max(.01, rebota(Math.min(1, t * 1.4)))); aro.scale.setScalar(rebota(t)); }, () => { suelto = true; conGuia([[casa, ojal]]); });
        const pon = () => {
          if (puesto || !suelto) return; puesto = true; sinGuia(); mano = null; const a = Q.position.clone();
          mueve(230, (t) => { const k = t * t; Q.position.lerpVectors(a, ojal, k); Q.position.z += Math.sin(Math.PI * k) * .5; Q.scale.setScalar(1 + .35 * Math.sin(Math.PI * k)); }, () => {
            aro.visible = false; Q.position.copy(ojal); window.SONIDO?.toca('sello'); vibra(18); sacude(.012); C.attach(Q);
            mueve(460, (t) => { const s = 1 + .42 * Math.exp(-5 * t) * Math.cos(t * 19); Q.scale.set(s, 2 - s, s); Q.rotation.z = .5 * Math.exp(-4 * t) * Math.sin(t * 17); }, () => { Q.scale.setScalar(1); Q.rotation.z = 0; });
            chispas(ojal.clone().add(V3(0, 0, .2)), 12, 2.6, '#FFCF66', .07, 9);
            const h = $('.slc-h'); h.hidden = false; A.go(h, [{ transform: 'translateY(40px) rotate(3deg)', opacity: 0 }, { transform: 'translateY(-4px) rotate(-1deg)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 420, delay: 160, fill: 'backwards' });
            $('.slc-x h2').textContent = 'El número coincide'; B.textContent = 'Subirlo al barco'; hace = subir; mano = { toma: () => true, lleva() {}, suelta: (t) => t && subir() };
          });
        };
        mano = {
          toma: (q) => { if (!suelto) return false; const a = px(Q.position); if (Math.hypot(q[0] - a[0], q[1] - a[1]) > 90) return false; ancla = Q.position.clone(); pl = [px(ancla), px(ancla.clone().add(V3(1, 0, 0))), px(ancla.clone().add(V3(0, 1, 0)))]; },
          lleva: (dx, dy) => { if (puesto) return; Q.position.set(ancla.x + dx / (pl[1][0] - pl[0][0]), Math.max(.5, ancla.y + dy / (pl[2][1] - pl[0][1])), ancla.z); const a = px(Q.position), b = px(ojal); lejos = Math.hypot(a[0] - b[0], a[1] - b[1]) / g.clientWidth; aro.scale.setScalar(lejos < .17 ? 1.25 : 1); },
          suelta: (toco, bien) => { if (puesto) return; if (bien && (toco || lejos < .2)) return pon(); const a = Q.position.clone(); suelto = false; mueve(320, (t) => Q.position.lerpVectors(a, casa, rebota(t)), () => { suelto = true; conGuia([[casa, ojal]]); }); }
        };
        hace = pon;
      };

      /* gotas y chispas */
      const gota = new T.SphereGeometry(1, 8, 6); const chispas = (c, n, v, color, r, g0, f) => { const m = new T.MeshBasicMaterial({ color }), L = [...Array(n)].map((_, i) => { const e = new T.Mesh(gota, m), a = i / n * 6.283 + Math.random() * .4; e.position.copy(f ? f(i, n) : c); e.v = f ? V3(e.position.x - c.x > 0 ? .8 : -.8, v * (.6 + Math.random() * .7), (e.position.z > c.z ? 1 : -1) * 1.2) : V3(Math.cos(a) * v, Math.sin(a) * v, .6); e.scale.setScalar(r * (.6 + Math.random() * .8)); E.add(e); return e; }); let u = 0; mueve(650, (t) => { const dt = (t - u) * .65; u = t; L.forEach(e => { e.v.y -= g0 * dt; e.position.addScaledVector(e.v, dt); if (t > .6) e.scale.multiplyScalar(.9); }); }, () => { L.forEach(e => e.removeFromParent()); m.dispose(); }); };

      /* 3. La grúa: el carro sigue al dedo y el contenedor cuelga como péndulo */
      const subir = () => {
        if (!vivo() || paso === 3) return; mano = null; hace = () => {}; $('.slc-h').hidden = true; dice(3, 'Súbelo al barco', 'Mueve la grúa hasta el hueco que brilla y suelta el contenedor.', 'Soltarlo en su lugar');
        const arriba = 7.7 + AL + LE, lado = meta.x > 0 ? -1 : 1, X0 = lado * (N.S / 2 + (lado > 0 ? 1.4 : .6)), ZM = ZB + meta.z, c = { x: 0, y: AL + LE + 7, z: FRENTE - LA / 2, vx: 0, vy: 0, a: 0, w: 0, tx: 0, ty: AL + LE, yaw: 0 }; let fase = 'baja', dedo = false, xi, yi, solo = false; const b = { y: N.g.position.y, v: 0, r: 0, w: 0, meta: N.g.position.y };
        gr.visible = true; gr.position.set(c.x, c.y, c.z); viaja('barco', 1250); alumbra(V3(0, 1, 0), 21);
        const np = abeja?.position.clone(); let na = 0;
        // el mar siempre se mece mientras dura este paso; si nadie toca en 20 s, descansa
        motores.push((dt, t) => {
          b.v += ((b.meta - b.y) * 42 - b.v * 4.2) * dt; b.y += b.v * dt; b.w += (-b.r * 30 - b.w * 2.6) * dt; b.r += b.w * dt;
          N.g.position.y = b.y + Math.sin(t * 1.3) * .05; N.g.rotation.x = b.r; N.g.rotation.z = Math.sin(t * .9) * .006; N.e1.position.x = N.e2.position.x = N.g.position.x; N.e1.scale.setScalar(1 + Math.sin(t * 2) * .006); N.e2.scale.setScalar(1.01 + Math.sin(t * 1.4) * .015 + Math.min(.05, Math.abs(b.v) * .05)); olas(t);
          hueco.material.opacity = cerca() ? .85 : .42 + Math.sin(t * 5) * .22; hueco.material.color.set(cerca() ? '#83D2B6' : '#ffffff');
          return despierto();
        });
        const despierto = () => fase !== 'mano' || dedo || performance.now() - toque < 2e4;
        const cerca = () => fase === 'mano' && Math.abs(c.x - meta.x) < 2.3;
        motores.push((dt) => {
          if (fase === 'fuera') return false; const ax = (c.tx - c.x) * 120 - c.vx * 17, ay = (c.ty - c.y) * 110 - c.vy * 18; c.vx += ax * dt; c.vy += ay * dt; c.x += c.vx * dt; c.y += c.vy * dt;
          c.w += (-26 * Math.sin(c.a) - ax * .11 * Math.cos(c.a) - c.w * 1.7) * dt; c.a = lim(c.a + c.w * dt, -1, 1);
          gr.position.set(c.x, c.y, c.z); pend.rotation.set(0, c.yaw, 0); pend.rotation.order = 'ZYX'; pend.rotation.z = c.a; if (abeja && na >= 1) abeja.position.set(c.x, c.y + 1.15, c.z + .3);
          if (solo && fase === 'mano' && Math.abs(c.x - meta.x) < .12 && Math.abs(c.vx) < 1.2 && Math.abs(c.a) < .1) cae(); return despierto();
        });
        // baja el gancho, engancha, levanta, gira y cruza al barco
        mueve(700, () => {}, () => {
          if (!vivo()) return; window.SONIDO?.toca('gancho'); vibra(12); pend.attach(C); C.position.set(0, -LE - AL, 0); C.rotation.set(0, 0, 0); c.ty = arriba; if (np) { mueve(520, (t) => { const k = suave(t); abeja.position.set(np.x + (c.x - np.x) * k, np.y + (c.y + 1.15 - np.y) * k + Math.sin(Math.PI * k), np.z + (c.z + .3 - np.z) * k); abeja.scale.setScalar(1 + k * 1.4); }, () => { na = 1; }); }
          luego(330, () => { const z0 = c.z; c.tx = X0; mueve(820, (t) => { const k = suave(t); c.z = z0 + (ZM - z0) * k; c.yaw = k * Math.PI / 2; }, () => { fase = 'mano'; hueco.visible = true; toque = performance.now(); mano = dedos; hace = boton; conGuia([[V3(X0, arriba - LE - AL / 2, ZM), V3(meta.x, arriba - LE - AL / 2, ZM)]]); }); });
        });
        const topa = (x) => arriba - Math.max(0, arriba - LE - AL - (b.y + meta.y + AL * .35)) * Math.max(0, 1 - Math.abs(x - meta.x) / 2.4) * .92;
        const dedos = {
          toma: () => { if (fase !== 'mano' || solo) return false; dedo = true; xi = c.tx; yi = c.ty; },
          lleva: (dx, dy) => { if (fase !== 'mano') return; const o0 = px(V3(0, 6, ZM)), ux = px(V3(1, 6, ZM))[0] - o0[0], uy = px(V3(0, 7, ZM))[1] - o0[1]; c.tx = lim(xi + dx / ux, N.pop, N.proa - 1); c.ty = lim(yi + dy / uy, topa(c.tx), arriba + 1); },
          suelta: (toco, bien) => { dedo = false; if (fase !== 'mano') return; if (bien && !toco && Math.abs(c.tx - meta.x) < 2.3) return cae(); if (toco) c.w += 2.2; else { c.tx = lim(c.tx, -N.S / 2 - 1, N.S / 2 + 1.4); c.ty = arriba; } luego(1500, () => { if (fase === 'mano' && !dedo && !solo) conGuia([[V3(c.tx, arriba - LE - AL / 2, ZM), V3(meta.x, arriba - LE - AL / 2, ZM)]]); }); }
        };
        const boton = () => { if (fase !== 'mano') return; sinGuia(); toque = performance.now(); solo = true; c.tx = meta.x; c.ty = arriba; pide(); };
        const cae = () => {
          if (fase !== 'mano') return; fase = 'cae'; mano = null; hace = () => {}; sinGuia(); N.g.attach(C); const p0 = C.position.clone(), q0 = C.quaternion.clone(), q1 = new T.Quaternion().setFromAxisAngle(V3(0, 1, 0), Math.PI / 2), alto = Math.max(.3, p0.y - meta.y); c.ty = c.y + 3; c.tx = c.x;
          mueve(Math.min(520, 230 + alto * 42), (t) => { const k = t * t; C.position.set(p0.x + (meta.x - p0.x) * sale(t), p0.y + (meta.y - p0.y) * k, p0.z + (meta.z - p0.z) * sale(t)); C.quaternion.slerpQuaternions(q0, q1, sale(t)); }, () => {
            C.position.copy(meta); C.quaternion.copy(q1); hueco.visible = false; window.SONIDO?.toca('caida'); vibra([24, 40, 12]); b.meta = flota(van); b.v -= 1.5; b.w += (meta.z > 0 ? 1 : -1) * .16; const nu = K.numero(o.n + 1); nu.position.z = 1.55; nu.position.y = 1.05; C.add(nu); nu.scale.setScalar(.01);
            mueve(420, (t) => { const s = .13 * Math.exp(-5 * t) * Math.cos(t * 16); C.scale.set(1 + s * .5, 1 - s, 1 + s * .5); }, () => C.scale.setScalar(1)); mueve(380, (t) => nu.scale.setScalar(Math.max(.01, rebota(t))));
            chispas(V3(0, AGUA, ZB), 34, 4.4, '#FFFFFF', .17, 11, (i, n) => V3(N.pop + 1 + (N.proa - N.pop - 3) * (i / n), AGUA, ZB + (i % 3 ? 3.1 : -3.1)));
            dice(3, lleno ? `Van los ${o.total}: zarpamos` : `${van} de ${o.total} a bordo`, lleno ? 'Tu barco va completo.' : van === 1 ? 'Es el primer contenedor de tu barco.' : `${o.total - van === 1 ? 'Falta 1' : `Faltan ${o.total - van}`} para llenar el barco.`, 'Continuar'); hace = () => termina(true);
            luego(900, () => { fase = 'fuera'; }); if (lleno) { luego(700, zarpa); luego(3600, () => termina(true)); } else luego(1900, () => termina(true));
          });
        };
        const zarpa = () => { const m = new T.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: .8, roughness: 1 }); for (let i = 0; i < 7; i++) luego(i * 330 + 1, () => { const e = new T.Mesh(gota, m); N.g.add(e); e.position.copy(N.chimenea); mueve(1500, (t) => { e.position.set(N.chimenea.x - t * 2.6, N.chimenea.y + t * 2.4, -1); e.scale.setScalar(.35 + t * .8); if (t > .7) e.scale.multiplyScalar((1 - t) / .3 + .001); }, () => e.removeFromParent()); }); mueve(2900, (t) => { N.g.position.x = t * t * 7; }); };
      };
      alumbra(V3(0, 0, 4), 12); mide(); mira(vista(TOMA.puertas));
      // entra: las cajas dan un brinquito para que se vea que están adentro
      mueve(560, (t) => cajas.children.forEach((e, i) => { const k = lim(t * 2.2 - i * .17, 0, 1); e.position.y = .48 + (i / 3 | 0) * .65 + Math.sin(Math.PI * k) * .09; }), () => { if (paso === 1 && P.every(p => !p.dedo && p.x === ABRE)) conGuia([-1, 1].map(s => [V3(s * 1.7, 1.15, FRENTE + .7), V3(s * .25, 1.15, FRENTE + .1)])); });
      return { libera, foto };
    }
  };
  return { corre, alista };
})();
