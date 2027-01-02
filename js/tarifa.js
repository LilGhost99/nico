/* La tarifa completa y el dólar del día, en Consulta (curso México).
   Los datos los baja solo .github/datos.py de fuentes oficiales: datos/tarifa.json (SNICE) y datos/dolar.json (Diario Oficial). Aquí solo se leen.
   - tarifa.json: F = [fracción, descripción, unidad, arancel de importación, de exportación, [[NICO, descripción]...]]. El arancel es número (0: exenta) o texto.
   - datos/claves.json y datos/notas.json salen del texto oficial de la LIGIE con .github/ligie.py. CLAVE explica cada sigla: g 'pide' (trámite o cuidado al importar), 'menos' (se puede pagar menos) u 'ojo' (IMMEX).
     Las vigencias de los decretos van escritas en CLAVE: se comprobaron el 1 de enero de 2027. Si cambian, corrígelas ahí.
   - VOZ: cómo le dice la gente a las cosas y en qué partida o subpartida está. Solo sube esos resultados; no quita los demás. */
window.TARIFA = (() => {
  let X, $, $$, esc, K = null, N = null, T = null, D = null, baja = null, q = '', ruta = [], ver = 40, I = null, reloj = 0, mal = false;
  const usa = (a) => { X = a; ({ $, $$, esc } = a); };
  const llano = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), raiz = (p) => p.length > 4 ? p.replace(/(?<=[lrndzjs])es$|s$/, '') : p;
  const jota = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };
  const VOZ = {
    celular: '851713 851714', iphone: '851713', smartphone: '851713', telefono: '8517', laptop: '847130', computadora: '8471', tablet: '847130', compu: '8471', audifono: '851830', bocina: '8518', tele: '852872 8528', television: '852872 8528', pantalla: '852872 8528', camara: '8525 9006', cargador: '850440', pila: '8506 8507', bateria: '8507', cable: '8544', foco: '8539', lampara: '9405', refri: '8418', refrigerador: '8418', lavadora: '8450', licuadora: '850940', microondas: '851650', plancha: '851640', ventilador: '8414', videojuego: '9504', consola: '9504', dron: '8806', impresora: '8443', memoria: '8523', reloj: '9101 9102',
    tenis: '640411 6402 6403', zapato: '6403 6404 6402', bota: '6403 6402 6401', sandalia: '6402 6404', huarache: '6403', playera: '6109', camiseta: '6109', camisa: '6205 6206 6105', blusa: '6206 6106', pantalon: '6203 6204 6103 6104', jeans: '6203 6204', mezclilla: '5209 5211', vestido: '6204 6104', falda: '6204 6104', sueter: '6110', sudadera: '6110', chamarra: '6201 6202', calcetin: '6115', calzon: '6108 6107', brasier: '6212', gorra: '6505', sombrero: '6504 6505', cinturon: '4203', guante: '6116 6216 4203', cobija: '6301', toalla: '630260', sabana: '6302', cortina: '6303', mochila: '420292 4202', bolsa: '4202', maleta: '420212 4202', cartera: '4202', lente: '9004 9003', joya: '7113', anillo: '7113 7117', paraguas: '6601', traje: '6203 6204',
    carro: '8703', coche: '8703', auto: '8703', camioneta: '8703 8704', camion: '8704 8702', moto: '8711', motocicleta: '8711', bici: '8712', bicicleta: '8712', llanta: '4011', tractor: '8701', refaccion: '8708', barco: '8901', avion: '8802', patineta: '9506', scooter: '8711',
    juguete: '9503', muneca: '9503', peluche: '9503', balon: '950662', pelota: '950662 950661', pesas: '9506', guitarra: '9202', piano: '9201', silla: '9401', sillon: '9401', sofa: '9401', mesa: '9403', cama: '9403 9404', colchon: '9404', mueble: '9403', vajilla: '6911 6912', taza: '6911 6912', plato: '6911 6912 3924', vaso: '7013 3924', termo: '9617', olla: '7323 7615', sarten: '7323 7615', cuchillo: '8211', cubiertos: '8215', tijera: '8213', lapiz: '9609', pluma: '9608', cuaderno: '4820', libro: '4901', globo: '9503 9505', vela: '3406', cepillo: '9603', panal: '9619', toallitas: '3401', cubrebocas: '6307', jeringa: '9018', encendedor: '9613',
    aguacate: '0804', limon: '0805', naranja: '0805', platano: '0803', manzana: '0808', fresa: '0810 0811', uva: '0806', mango: '0804', pina: '0804', jitomate: '0702', tomate: '0702', cebolla: '0703', chile: '0709 0904', papa: '0701 2004', frijol: '0713', maiz: '1005', arroz: '1006', trigo: '1001', avena: '1004', azucar: '1701', miel: '0409', huevo: '0407', leche: '0401 0402', queso: '0406', mantequilla: '0405', yogur: '0403', pollo: '0207', res: '0201 0202', cerdo: '0203', puerco: '0203', jamon: '1602 0210', salchicha: '1601', camaron: '0306', atun: '1604 0302 0303', salmon: '0302 0303', pan: '1905', galleta: '1905', pasta: '1902', sopa: '2104', salsa: '2103', catsup: '2103', mayonesa: '2103', dulce: '1704', chocolate: '1806', cafe: '0901 2101', te: '0902', refresco: '2202', agua: '2201 2202', jugo: '2009', cerveza: '2203', vino: '2204', tequila: '2208', mezcal: '2208', whisky: '2208', vodka: '2208', ron: '2208', cigarro: '2402', vapeador: '8543', croquetas: '2309', sal: '2501', aceite: '1507 1512 1509 2710',
    medicina: '3004 3003', medicamento: '3004 3003', vacuna: '300241 300242', vitamina: '2936 3004', perfume: '3303', maquillaje: '3304', labial: '330410', crema: '3304', champu: '330510', shampoo: '330510', jabon: '3401', detergente: '3402', dientes: '330610 9603', desodorante: '330720', pintura: '3208 3209', pegamento: '3506', fertilizante: '3102 3105', insecticida: '380891', cemento: '2523', vidrio: '7005', madera: '4407', papel: '4802 4818', carton: '4808 4819', plastico: '3923 3924 3926', acero: '7208 7210', aluminio: '7606', cobre: '7403 7408', tornillo: '7318', clavo: '7317', tubo: '7304 7306 3917', herramienta: '8205 8206', taladro: '8467', gasolina: '2710', diesel: '2710', petroleo: '2709', gas: '2711', oro: '7108 7113', plata: '7106 7113', perro: '0106', gato: '0106', caballo: '0101', vaca: '0102', planta: '0602', flor: '0603 6702', rosa: '0603'
  };

  /* ---------- datos ---------- */
  const carga = () => baja ||= (async () => {
    try {
      const d = await jota('datos/tarifa.json'); // un renglón por fracción, con sus palabras ya listas para buscar
      const sin = (s) => llano(s).replace(/[^a-z0-9%]+/g, ' '), C = {}, P = {}; for (const k in d.cap) C[k] = sin(d.cap[k]); for (const k in d.par) P[k] = sin(d.par[k]);
      I = d.F.map(f => { const c = f[0].replace(/\./g, ''), s = d.sub[c.slice(0, 6)] || []; return { f, c, a: ' ' + sin(f[1]) + ' ', n: ' ' + sin(f[5].map(x => x[1]).join(' ')) + ' ', s: ' ' + sin(s.join(' ')) + ' ', p: ' ' + P[c.slice(0, 4)] + ' ', k: ' ' + C[c.slice(0, 2)] + ' ' }; });
      T = d; mal = false;
    } catch (e) { baja = null; mal = true; throw e; }
  })();
  const CLAVE = {
    PERM: ['pide', 'Permiso o aviso de Economía', 'Se tramita antes de que llegue la mercancía. Puede ser permiso previo o aviso automático.'],
    NOM: ['pide', 'Norma oficial (NOM)', 'Debe cumplir una norma, como la de etiquetado o de seguridad, y comprobarlo con un certificado o con la etiqueta.'],
    SAD: ['pide', 'Revisión de Agricultura', 'El SENASICA revisa que no traiga plagas ni enfermedades.'],
    SAL: ['pide', 'Permiso o aviso de Salud', 'Lo ve la COFEPRIS, por ser algo que se come, se unta, se usa en el cuerpo o es médico.'],
    SEM: ['pide', 'Permiso de Medio Ambiente', 'Lo ve la SEMARNAT: animales y plantas silvestres, residuos o sustancias que dañan el ambiente.'],
    SED: ['pide', 'Permiso de la Defensa', 'Armas, municiones, explosivos y las sustancias o piezas para hacerlos.'],
    SEN: ['pide', 'Permiso de Energía', 'Lo da la SENER: combustibles, petróleo y material nuclear.'],
    CICLO: ['pide', 'Permiso de plaguicidas y sustancias tóxicas', 'Plaguicidas, fertilizantes y químicos peligrosos.'],
    CC: ['pide', 'Puede pagar cuota compensatoria', 'Es un cobro extra si viene de ciertos países o fabricantes que venden muy barato. Revisa el monto vigente antes de comprar.', 'https://www.snice.gob.mx/'],
    EMB: ['pide', 'Prohibida desde algunos países', 'Hay embargos de la ONU. Revisa el país de origen antes de comprar.'],
    CUL: ['pide', 'Permiso de Cultura para exportar', 'Piezas que pueden ser patrimonio, como arte y antigüedades.'],
    CE: ['pide', 'Control para exportar', 'Economía pide permiso para sacarla, porque también se podría usar en armas.'],
    AZU: ['pide', 'Permiso para exportar azúcar', 'Economía controla cuánta azúcar sale a Estados Unidos.'],
    PACIC: ['menos', 'Canasta básica: exenta', 'Solo para empresas inscritas en el padrón de canasta básica del SAT. Vigente hasta el 31 de diciembre de 2027.'],
    CUP: ['menos', 'Arancel-cupo', 'Una cantidad limitada entra pagando menos. Hay que conseguir un certificado de cupo.'],
    FR_I: ['menos', 'Frontera norte: exenta', 'Para empresas de la frontera con registro de Economía, si se queda en la franja o región fronteriza. Vigente hasta el 31 de diciembre de 2030.'],
    FR_II: ['menos', 'Frontera norte: 5%', 'Para empresas de la frontera con registro de Economía, si se queda en la franja o región fronteriza. Vigente hasta el 31 de diciembre de 2030.'],
    CHT: ['menos', 'Chetumal: exenta', 'Para empresas registradas en la zona libre de Chetumal. Vigente hasta el 31 de diciembre de 2027.'],
    PS5: ['menos', 'PROSEC: tasa más baja como insumo', 'Si fabricas en México y tienes ese programa, la importas pagando menos para usarla en tu producción.'],
    PS4: ['menos', 'Si tú la fabricas: PROSEC', 'Es un producto de los programas sectoriales. Quien lo fabrica en México puede importar sus insumos con menos arancel.'],
    IM_SEN: ['ojo', 'IMMEX: mercancía sensible', 'Con IMMEX pide más requisitos y tiene menos tiempo para salir del país.'],
    IM_PR: ['ojo', 'IMMEX: no se puede', 'No se permite importarla temporalmente con ese programa.']
  };
  // estas tres no vienen en el texto de la LIGIE. CAN: decreto de canasta básica del 6-ene-2023 con los cambios del 18-may-2023, 31-dic-2025 y 28-dic-2026. TMX: artículos 4 y 5 del decreto del T-MEC (DOF 5-sep-2022), por subpartida para no quedarse corto
  Object.assign(CLAVE, {
    TM: ['menos', 'T-MEC: exenta si es originaria', 'Si se hizo en México, Estados Unidos o Canadá, cumple su regla de origen y lo compruebas con una certificación.'],
    TMD: ['menos', 'T-MEC: depende', 'Los lácteos, aves, huevos y productos con azúcar tienen condiciones especiales, según el país y el exportador. Revisa los artículos 4 y 5 del decreto.', 'https://sidof.segob.gob.mx/notas/5663487', 'Ver el decreto'],
    CAN: ['menos', 'Canasta básica: puede entrar exenta', 'Está en la lista del decreto, a veces solo para cierta presentación. Es para empresas del padrón de canasta básica del SAT, hasta el 31 de diciembre de 2027. Confirma que siga en la lista.']
  });
  const CAN = new Set('03024301 03032301 03035301 03043101 04072901 07019099 07020003 07031002 07032002 07051101 07051999 07052999 07061001 07096099 07097001 07101001 07108001 07122001 07134001 08051001 08055003 08081001 08083001 08133001 09042102 09042202 10063099 10079002 11022001 11081201 15152999 16041302 16041499 16042091 19021101 19021999 19023091 19054001 19059099 20021001 20041001 20052001 21031001 21032002 21041001 23011002 23024091 23031001 23091001 33072001 34011101 38085901 48181001 48183001 96032101 96190001 96190002 96190003 96190004 11090001 15179099'.split(' ')), TMX = new Set('010511 010594 010599 020711 020712 020713 020714 020724 020725 020726 020727 020741 020744 020745 020751 020754 020755 020760 020990 021099 040110 040120 040140 040150 040210 040221 040229 040291 040299 040320 040390 040410 040490 040510 040520 040590 040610 040620 040630 040640 040690 040711 040719 040721 040729 040790 040811 040819 040891 040899 081110 081120 081190 160100 160210 160220 160231 160232 160239 170112 170113 170114 170191 170199 170290 170310 170390 170410 170490 180610 180620 180631 180632 180690 190120 190190 190410 190420 190531 190532 200600 200710 200791 200799 210500 210690 220210 220299 220710 220720 230990 240491 291815 300693 350110 350190 350211 350219'.split(' '));
  let bajaK = null, bajaN = null; const cargaK = () => bajaK ||= jota('datos/claves.json').then(d => { K = d; }).catch(() => { bajaK = null; }), cargaN = () => bajaN ||= jota('datos/notas.json').then(d => { N = d.N; }).catch((e) => { bajaN = null; throw e; });
  let bajaD = null; const cargaD = () => bajaD ||= jota('datos/dolar.json').then(d => { D = d.L?.length ? d.L : null; }).catch(() => { bajaD = null; });
  const hoy = () => D?.at(-1) || null, fecha = (k, o = { day: 'numeric', month: 'long' }) => new Date(k + 'T12:00').toLocaleDateString('es-MX', o), $m = (n, d = 2) => '$' + Number(n).toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d });
  const edicion = () => fecha(T.ed.replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3'), { day: 'numeric', month: 'long', year: 'numeric' });

  /* ---------- buscar ---------- */
  const busca = (t) => {
    const n = t.replace(/[^\d]/g, ''); if (n.length > 1 && /^[\d.\s-]+$/.test(t)) { const c = n.slice(0, 8); return { L: I.filter(x => x.c.startsWith(c)), n }; }
    const W = llano(t).split(/[^a-z0-9%]+/).filter(w => w.length > 1 && !['de', 'del', 'la', 'el', 'los', 'las', 'para', 'con', 'en', 'un', 'una', 'al', 'por'].includes(w)).map(w => [w, raiz(w)]); if (!W.length) return { L: [] };
    const V = W.map(([w, r]) => (Object.hasOwn(VOZ, w) ? VOZ[w] : Object.hasOwn(VOZ, r) ? VOZ[r] : '').split(' ').filter(Boolean)), R = [];
    for (const x of I) {
      let s = 0; for (let i = 0; i < W.length; i++) { const r = ' ' + W[i][1], e = ' ' + W[i][0] + ' '; let p = 0; if (x.a.includes(r)) p += x.a.includes(e) || x.a.includes(r + ' ') ? 12 : 8; if (x.n.includes(r)) p += 6; if (x.s.includes(r)) p += 6; if (x.p.includes(r)) p += x.p.startsWith(r) ? 7 : 4; if (x.k.includes(r)) p += 1; const v = V[i].findIndex(c => x.c.startsWith(c)); if (v >= 0) p += 30 - v * 3; if (!p) { s = 0; break; } s += p; }
      if (s) R.push([s, x]);
    }
    return { L: R.sort((a, b) => b[0] - a[0] || (a[1].c < b[1].c ? -1 : 1)).map(r => r[1]) };
  };
  const tasa = (v) => v === 0 ? 'Exenta' : typeof v === 'number' ? v + '%' : /^prohib/i.test(v) ? 'Prohibida' : /^AMX/.test(v) ? 'Mixto' : 'Específico', tono = (v) => v === 0 ? 'ex' : typeof v === 'number' ? v >= 25 ? 'al' : '' : /^prohib/i.test(v) ? 'no' : '';
  const vago = (t) => /^(los|las|l[oa]s demás|otr[oa]s)\b.{0,12}$|^(los|las) demás/i.test(t) && t.length < 60;
  const corta = (t, n = 110) => t.length > n ? t.slice(0, t.lastIndexOf(' ', n)).replace(/[,;:( ]+$/, '') + '…' : t;
  const resalta = (t, W) => { const b = llano(t); if (b.length !== t.length) return esc(t); let m = []; for (const w of W) { let i = -1; while ((i = b.indexOf(w, i + 1)) >= 0) if (!i || /[^a-z0-9]/.test(b[i - 1])) { m.push([i, i + w.length]); break; } } m.sort((a, c) => a[0] - c[0]); let o = '', k = 0; for (const [a, c] of m) { if (a < k) continue; o += esc(t.slice(k, a)) + '<mark>' + esc(t.slice(a, c)) + '</mark>'; k = c; } return o + esc(t.slice(k)); };
  // el nombre que ayuda: si la fracción dice "Los demás", se antepone de qué
  const nombre = (x) => { const s = T.sub[x.c.slice(0, 6)] || [], p = T.par[x.c.slice(0, 4)]; if (!vago(x.f[1])) return [x.f[1], s.length && s.at(-1) !== x.f[1] && !vago(s.at(-1)) ? s.at(-1) : p]; const u = [...s].reverse().find(t => !vago(t) && t !== x.f[1]); return [x.f[1], u ? `${corta(u, 90)}. ${p}` : p]; };
  const fila = (x, W = []) => { const [a, b] = nombre(x); return `<li><button data-fr="${x.c}"><span><b>${x.f[0]}</b><em class="tf-t ${tono(x.f[3])}">${tasa(x.f[3])}</em></span><p>${resalta(corta(a, 130), W)}</p><small>${resalta(corta(b, 120), W)}</small></button></li>`; };

  /* ---------- pantalla ---------- */
  const IC = { lupa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/></svg>' };
  const tarjetaD = () => { const h = hoy(); if (!h) return ''; const a = D.at(-2), d = a ? h[1] - a[1] : 0; return `<button class="tf-d" id="tfd"><span><small>Dólar del Diario Oficial</small><b>${$m(h[1], 4)}</b><small>${fecha(h[0])}${a && d ? `. ${d > 0 ? 'Subió' : 'Bajó'} ${Math.abs(d * 100).toFixed(0) === '0' ? 'menos de 1' : Math.abs(d * 100).toFixed(0)} ${Math.abs(d * 100).toFixed(0) === '1' ? 'centavo' : 'centavos'}` : ''}</small></span>${linea(D.slice(-22), 120, 56)}</button>`; };
  const linea = (L, w, h, g = 0) => { const V = L.map(x => x[1]), a = Math.min(...V), b = Math.max(...V), k = b - a || 1, p = V.map((v, i) => `${(4 + i * (w - 8) / Math.max(1, V.length - 1)).toFixed(1)},${(h - 6 - (v - a) / k * (h - 12)).toFixed(1)}`); return `<svg viewBox="0 0 ${w} ${h}" class="tf-l" aria-hidden="true">${g ? `<path d="M${p.join('L')}L${w - 4},${h}L4,${h}Z" fill="currentColor" opacity=".12"/>` : ''}<path d="M${p.join('L')}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${p.at(-1).split(',')[0]}" cy="${p.at(-1).split(',')[1]}" r="4.500" fill="currentColor"/></svg>`; };
  const pinta = () => `<div id="tfdz">${tarjetaD()}</div><div class="tf-q">${IC.lupa}<input type="search" id="tfq" value="${esc(q)}" placeholder="Busca un producto o un código" aria-label="Buscar en la tarifa" autocomplete="off" enterkeyhint="search"></div><div id="tfr" aria-live="polite">${T ? cuerpo() : '<p class="mut tf-c">Abriendo la tarifa…</p>'}</div>`;
  const EJ = ['tenis', 'celular', 'café', 'bicicleta', '8517.13'];
  const cuerpo = () => {
    const t = q.trim(); if (t) { const { L, n } = busca(t), W = llano(t).split(/[^a-z0-9]+/).filter(w => w.length > 1).map(raiz); if (!L.length) return `<p class="tf-c">${n ? 'Ese código no está en la tarifa.' : 'No salió nada. Prueba con otra palabra o con el material: "calzado", "de plástico".'}</p>`; return `<p class="mut tf-c">${L.length === 1 ? '1 fracción' : `${L.length.toLocaleString('es-MX')} fracciones`}${n ? '' : '. Primero lo más parecido'}</p><ul class="tf-f">${L.slice(0, ver).map(x => fila(x, n ? [] : W)).join('')}</ul>${L.length > ver ? '<button class="btn sec" id="tfm">Ver más</button>' : ''}`; }
    const pie = `<p class="mut tf-pie">${T.F.length.toLocaleString('es-MX')} fracciones con sus NICO. Edición oficial del ${edicion()}, de la Secretaría de Economía. Se actualiza sola.</p>`;
    if (!ruta.length) return `<div class="tf-e"><span class="mut">Prueba:</span>${EJ.map(e => `<button data-ej="${e}">${e}</button>`).join('')}</div>${window.GUIA?.entrada() || ''}<h2>O entra por sección</h2><ul class="tf-n">${window.SECC.map(s => `<li><button data-ir="${s[0]}"><b>${s[0]}</b><span>${esc(s[1])}<small>${/ /.test(s[2]) ? 'Capítulos' : 'Capítulo'} ${s[2]}</small></span></button></li>`).join('')}</ul>${pie}`;
    const u = ruta.at(-1), atras = (t, s) => `<div class="tf-a"><button id="tfv" aria-label="Regresar">${X.ic.volver}</button><div><h2>${esc(t)}</h2><small class="mut">${esc(s)}</small></div></div>`;
    if (ruta.length === 1) { const s = window.SECC.find(x => x[0] === u), [a, b] = s[2].match(/\d\d/g), L = Object.keys(T.cap).filter(k => k >= a && k <= (b || a)); return atras(s[1], `Sección ${s[0]}`) + lista(L.map(k => [k, T.cap[k]])); }
    if (ruta.length === 2) return atras(T.cap[u], `Capítulo ${u}`) + lista(Object.keys(T.par).filter(k => k.startsWith(u) && T.F.some(f => f[0].startsWith(k))).map(k => [k, T.par[k]]), 1);
    let an = ''; return atras(T.par[u], `Partida ${u.slice(0, 2)}.${u.slice(2)}`) + `<ul class="tf-f">${I.filter(x => x.c.startsWith(u)).map(x => { const s = (T.sub[x.c.slice(0, 6)] || []).filter((t, i, A) => i < A.length - 1 || !(T.sub[x.c.slice(0, 6)].at(-1) === x.f[1])).join('. '), c = s && s !== an && s !== T.par[u] ? `<li class="tf-g">${esc(corta(s, 160))}</li>` : ''; an = s; return c + `<li><button data-fr="${x.c}"><span><b>${x.f[0]}</b><em class="tf-t ${tono(x.f[3])}">${tasa(x.f[3])}</em></span><p>${esc(corta(x.f[1], 150))}</p></button></li>`; }).join('')}</ul>`;
  };
  const lista = (L, p) => `<ul class="tf-n">${L.map(([k, t]) => `<li><button data-ir="${k}"><b>${p ? k.slice(0, 2) + '.' + k.slice(2) : k}</b><span>${esc(corta(t, 150))}</span></button></li>`).join('')}</ul>`;
  const llena = (dir = 0) => { const e = $('#tfr'); if (!e || !T) return; e.innerHTML = cuerpo(); liga(); if (dir) X.A.desliza(e, dir); };
  const arriba = () => { const e = $('.tf-q'); if (e && e.getBoundingClientRect().top < 0) window.scrollTo(0, scrollY + e.getBoundingClientRect().top - 88); };
  const liga = () => {
    const e = $('#tfr'); window.GUIA?.conecta(); $$('[data-fr]', e).forEach(b => b.onclick = () => ficha(b.dataset.fr)); $$('[data-ir]', e).forEach(b => b.onclick = () => { ruta.push(b.dataset.ir); arriba(); llena(1); }); $$('[data-ej]', e).forEach(b => b.onclick = () => { q = $('#tfq').value = b.dataset.ej; ver = 40; llena(); });
    if ($('#tfv')) $('#tfv').onclick = () => { ruta.pop(); arriba(); llena(-1); }; if ($('#tfm')) $('#tfm').onclick = () => { ver += 60; const y = scrollY; llena(); window.scrollTo(0, y); };
    if ($('#tfo')) $('#tfo').onclick = () => { $('#tfr').innerHTML = '<p class="mut tf-c">Abriendo la tarifa…</p>'; abre(); };
  };
  const abre = async () => { try { await carga(); llena(); } catch { const e = $('#tfr'); if (e) { e.innerHTML = '<div class="tf-c"><p>No se pudo abrir la tarifa. Revisa tu internet.</p><button class="btn sec chico" id="tfo">Intentar otra vez</button></div>'; liga(); } } };
  const ligaD = () => { if ($('#tfd')) $('#tfd').onclick = dolar; };
  const conecta = () => {
    const i = $('#tfq'); i.oninput = () => { q = i.value; ver = 40; clearTimeout(reloj); reloj = setTimeout(llena, 130); }; i.onkeydown = (e) => { if (e.key === 'Enter') i.blur(); }; ligaD();
    if (T) liga(); else abre(); cargaD().then(() => { const z = $('#tfdz'); if (z && !z.firstChild && hoy()) { z.innerHTML = tarjetaD(); ligaD(); } });
  };

  /* ---------- ficha de una fracción ---------- */
  const r2 = (n) => Math.round(n * 100) / 100;
  const claves = (c) => { const L = (K?.C[c] || '').split(' ').filter(k => CLAVE[k]), f = I.find(x => x.c === c)?.f; if (f && f[3] !== 0 && !/^prohib/i.test(f[3]) && c < '98') L.unshift(TMX.has(c.slice(0, 6)) ? 'TMD' : 'TM'); if (CAN.has(c) && !L.includes('PACIC')) L.push('CAN'); return L; };
  const de = (c, g) => claves(c).filter(k => CLAVE[k][0] === g).map(k => { const [, t, d, u, v] = CLAVE[k], n = K.X[c]?.[k]; return `<li><b>${t}</b><p>${d}${n ? ` Solo ${n.length === 1 ? 'el NICO' : 'los NICO'} ${n.join(', ')}.` : ''}</p>${u ? `<a href="${u}" target="_blank" rel="noopener">${v || 'Consultar en el SNICE'}</a>` : ''}</li>`; });
  const grupo = (t, L, cls, pie = '') => L.length ? `<section class="tf-cl ${cls}"><h3>${t}</h3><ul>${L.join('')}</ul>${pie}</section>` : '', clase = (id, t) => X.unidad?.(id) ? `<button class="liga" data-un="${id}">${t}</button>` : '';
  const ficha = async (c) => {
    await Promise.all([carga(), cargaD(), cargaK()]); const x = I.find(y => y.c === c); if (!x) return; const [f, d, u, imp, exp, L] = x.f, s = T.sub[c.slice(0, 6)] || [], h = hoy();
    const pasos = [[c.slice(0, 2), 'Capítulo', T.cap[c.slice(0, 2)]], [c.slice(0, 2) + '.' + c.slice(2, 4), 'Partida', T.par[c.slice(0, 4)]], [c.slice(0, 4) + '.' + c.slice(4, 6), 'Subpartida', s.join('. ')]];
    const uni = { Kg: 'Kilo', Pza: 'Pieza', L: 'Litro', Par: 'Par', Cbza: 'Cabeza', 'M²': 'Metro cuadrado', 'M³': 'Metro cúbico', M: 'Metro', G: 'Gramo', CARAT: 'Quilate', Mll: 'Millar', Barr: 'Barril', KWH: 'Kilowatt hora' }[u] || 'No aplica', pide = de(c, 'pide');
    X.sheet(`<div class="tf-h"><p class="mut">Fracción arancelaria</p><h2>${f}</h2><p>${esc(d)}</p>${vago(d) ? `<p class="mut">${esc(nombre(x)[1])}</p>` : ''}</div><dl class="tf-k"><div class="${tono(imp)}"><dt>Importar</dt><dd>${tasa(imp)}</dd></div><div class="${tono(exp)}"><dt>Exportar</dt><dd>${tasa(exp)}</dd></div><div><dt>Se mide en</dt><dd>${uni}</dd></div></dl>${typeof imp === 'string' && !/^prohib/i.test(imp) ? `<p class="mut">Arancel completo: ${esc(imp.replace(/^A(MX|E) /, '').replace(/^\(|\)$/g, '').replace(/Dls( EUA)?/g, 'dólares').replace(/por Pza/, 'por pieza').replace(/por Kg/, 'por kilo').replace('+', ' más '))}.</p>` : ''}
      ${K ? pide.length ? grupo('Antes de importarla o exportarla', pide, 'pi', clase('m9', 'Verlo en el curso')) : '<section class="tf-cl ok"><h3>Antes de importarla o exportarla</h3><p>La tarifa oficial no le marca permisos ni normas.</p></section>' : ''}
      ${K ? grupo('Cuándo se puede pagar menos', de(c, 'menos'), 'me', clase('m13', 'Verlo en el curso')) + grupo('Cuidado', de(c, 'ojo'), 'oj') : ''}
      ${h && typeof imp === 'number' ? `<section class="tf-cal"><h3>¿Cuánto se pagaría?</h3><label for="tfu">Valor en aduana, en dólares</label><div class="tf-u"><span>US$</span><input id="tfu" type="text" inputmode="decimal" value="1,000" maxlength="12" autocomplete="off"></div><dl id="tfc" aria-live="polite"></dl><p class="mut">Con el dólar a ${$m(h[1], 4)}, del ${fecha(h[0])}. Es un ejemplo para estudiar, con la tasa general: sin tratado, sin programas, sin cuotas compensatorias y sin otros impuestos, como el IEPS.</p></section>` : ''}
      <ol class="tf-p">${pasos.map(p => `<li><b>${p[0]}</b><div><small>${p[1]}</small><p>${esc(p[2] || '')}</p></div></li>`).join('')}</ol>
      <section><h3>${L.length > 1 ? `Sus ${L.length} NICO` : 'Su NICO'}</h3>${L.length ? `<ul class="tf-ni">${L.map(n => `<li><b>${esc(n[0])}</b><span>${esc(n[1])}</span></li>`).join('')}</ul>` : '<p class="mut">El listado oficial no le pone NICO.</p>'}</section>
      <section id="tfn"><h3>Notas legales</h3><p class="mut">Dicen qué entra y qué no. Léelas antes de decidir.</p><p class="mut">Abriendo…</p></section>
      <p class="mut tf-pie">${K ? `Permisos y notas: texto oficial del ${fecha(K.ed.replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3'), { day: 'numeric', month: 'long', year: 'numeric' })}. ` : ''}Antes de una operación real, confirma con un agente aduanal.</p><button class="btn" id="ok">Listo</button>`);
    $('#ok').onclick = X.closeSheet; $$('#sheet [data-un]').forEach(b => b.onclick = () => X.unidad(b.dataset.un)()); notas(c); const i = $('#tfu'); if (!i) return;
    const saca = () => { const v = r2((parseFloat(i.value.replace(/[^\d.]/g, '')) || 0) * h[1]), g = r2(v * imp / 100), t = r2(v * .008), iva = r2((v + g + t) * .16); $('#tfc').innerHTML = [['Valor en pesos', v], [`Arancel (IGI), ${imp}%`, g], ['DTA, 8 al millar', t], ['IVA, 16%', iva]].map(r => `<div><dt>${r[0]}</dt><dd>${$m(r[1])}</dd></div>`).join('') + `<div class="to"><dt>Contribuciones</dt><dd>${$m(r2(g + t + iva))}</dd></div>`; };
    i.oninput = saca; i.onfocus = () => i.select(); saca();
  };

  /* ---------- notas legales ---------- */
  const SECD = (cap) => window.SECC.find(s => { const [a, b] = s[2].match(/\d\d/g); return cap >= a && cap <= (b || a); })?.[0];
  const notaHtml = (B) => B.map(([t, L]) => `<h4>${esc(t)}</h4>${L.map(([n, m, x]) => `<p class="tn${n}">${m ? `<b>${esc(m)}</b> ` : ''}${esc(x)}</p>`).join('')}`).join('');
  // notas de cualquier capítulo que nombran esta partida, también si cae dentro de un rango como "84.01 a 84.24"
  const nombran = (c) => {
    const p = c.slice(0, 2) + '.' + c.slice(2, 4), v = +p, sb = c.slice(0, 4) + '.' + c.slice(4, 6), R = [];
    for (const k in N) for (const [t, L] of N[k]) { let n0 = '', n1 = ''; for (const [n, m, x] of L) { if (n === 0 && m) { n0 = m; n1 = ''; } if (n === 1 && m) n1 = m; const M = x.match(/\b\d\d\.\d\d a (?:la |las )?(?:partida )?\d\d\.\d\d\b/g) || []; if (new RegExp(`\\b(${p.replace('.', '\\.')}|${sb.replace('.', '\\.')})\\b`).test(x) || M.some(r => { const [a, b] = r.match(/\d\d\.\d\d/g).map(Number); return v >= a && v <= b; })) R.push({ k, t, n: `${n0}${n1 && n ? ' ' + n1 : ''}`.replace(/\.$/, ''), x, e: new RegExp(`\\b${sb.replace('.', '\\.')}`).test(x) }); } }
    const cap = 'c' + c.slice(0, 2); return R.sort((a, b) => b.e - a.e || (b.k === cap) - (a.k === cap));
  };
  const donde = (k) => k[0] === 'c' ? `Capítulo ${k.slice(1)}` : `Sección ${k.slice(1)}`;
  const notas = async (c) => {
    try { await cargaN(); } catch { const e = $('#tfn'); if (e) e.innerHTML = '<h3>Notas legales</h3><p class="mut">No se pudieron abrir. Revisa tu internet.</p>'; return; }
    const e = $('#tfn'); if (!e) return; const cap = c.slice(0, 2), s = SECD(cap), M = nombran(c), P = [[`c${cap}`, `Todas las del capítulo ${cap}`], [`s${s}`, `Las de la sección ${s}`]].filter(x => N[x[0]]);
    e.innerHTML = `<h3>Notas legales</h3><p class="mut">Dicen qué entra y qué no. Léelas antes de decidir.</p>${M.length ? `<div class="tf-no"><h4>Nombran tu partida</h4>${M.slice(0, 4).map(m => `<p><small>${donde(m.k)}, ${esc(m.t.toLowerCase().replace('notas', 'nota').replace('nacionales', 'nacional'))} ${esc(m.n)}</small>${esc(corta(m.x, 420))}</p>`).join('')}${M.length > 4 ? `<details><summary>Ver ${M.length - 4} más</summary>${M.slice(4, 40).map(m => `<p><small>${donde(m.k)}, ${esc(m.t.toLowerCase().replace('notas', 'nota').replace('nacionales', 'nacional'))} ${esc(m.n)}</small>${esc(corta(m.x, 420))}</p>`).join('')}</details>` : ''}</div>` : ''}${P.map(([k, t]) => `<details class="tf-nd" data-nk="${k}"><summary>${t}</summary></details>`).join('')}${P.length ? '' : '<p>Este capítulo no tiene notas.</p>'}${clase('m6', 'Cómo se leen, en el curso')}`;
    $$('[data-nk]', e).forEach(d => d.ontoggle = () => { if (d.open && !d._y) { d._y = 1; d.insertAdjacentHTML('beforeend', `<div>${notaHtml(N[d.dataset.nk])}</div>`); } }); $$('[data-un]', e).forEach(b => b.onclick = () => X.unidad(b.dataset.un)());
  };

  /* ---------- el dólar ---------- */
  const dolar = async () => {
    await cargaD(); const h = hoy(); if (!h) return; const L = D.slice(-30), V = L.map(x => x[1]), a = Math.min(...V), b = Math.max(...V);
    X.sheet(`<div><p class="mut">Dólar del Diario Oficial, ${fecha(h[0])}</p><h2 class="tf-dg">${$m(h[1], 4)}</h2></div><div class="tf-dl">${linea(L, 320, 120, 1)}<div><small>${fecha(L[0][0], { day: 'numeric', month: 'short' })}</small><small>De ${$m(a)} a ${$m(b)}</small><small>${fecha(h[0], { day: 'numeric', month: 'short' })}</small></div></div>
      <section class="tf-cv"><div><label for="tf1">Dólares</label><input id="tf1" type="text" inputmode="decimal" value="100" maxlength="12" autocomplete="off"></div><span aria-hidden="true">=</span><div><label for="tf2">Pesos</label><input id="tf2" type="text" inputmode="decimal" maxlength="14" autocomplete="off"></div></section>
      <section><h3>¿Cuál se usa en el pedimento?</h3><p>El que salió en el Diario Oficial un día antes de la fecha que toca, casi siempre la de llegada. Si ese día no se publicó, el último que haya salido. Lo dice el artículo 20 del Código Fiscal.</p></section><section><h3>Últimos días</h3><ul class="tf-di">${D.slice(-7).reverse().map(x => `<li><span>${fecha(x[0], { weekday: 'long', day: 'numeric', month: 'long' })}</span><b>${$m(x[1], 4)}</b></li>`).join('')}</ul></section><button class="btn" id="ok">Listo</button>`);
    $('#ok').onclick = X.closeSheet; const u = $('#tf1'), p = $('#tf2'), n = (e) => parseFloat(e.value.replace(/[^\d.]/g, '')) || 0, f = (v) => v ? r2(v).toLocaleString('es-MX', { maximumFractionDigits: 2 }) : ''; u.oninput = () => { p.value = f(n(u) * h[1]); }; p.oninput = () => { u.value = f(n(p) / h[1]); }; u.onfocus = () => u.select(); p.onfocus = () => p.select(); u.oninput();
  };
  return { usa, pinta, conecta, ficha, dolar, carga, busca: (t) => busca(t), VOZ, limpia: () => { q = ''; ruta = []; }, get T() { return T; }, hoy };
})();
