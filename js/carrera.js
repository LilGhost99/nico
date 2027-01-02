/* Mi carrera: las materias del TSU, por cuatrimestre, y qué unidades de Nico sirven para cada una.
   Las materias salen del mapa curricular 2024 de la Licenciatura en Comercio Internacional y Aduanas. Qué unidad va con cada una se decidió por el nombre; al tener los temarios, corrige MATERIAS.
   Una materia es [nombre, unidades, estado]: estado 'parte' si Nico cubre solo un pedazo, 'pronto' si todavía no hay nada, '' si ya está. Las que no son de comercio (Ética, Contabilidad...) no se ponen.
   S.car = { t: 'clas' | 'logi', c: cuatrimestre, m: cuándo se eligió }. Las unidades del cuatrimestre elegido quedan abiertas aunque no se haya llegado a ellas. */
window.CARRERA = (() => {
  const TSU = { clas: ['Clasificación Arancelaria y Despacho Aduanero', 'Clasificación arancelaria', 'etiqueta'], logi: ['Procesos Logísticos', 'Logística', 'camion'] };
  const COMUN = {
    1: [['Introducción a la Normatividad del Comercio Internacional', 'l0 l1 m2', ''], ['Introducción a Negocios Internacionales', 'm1 m11', 'parte'], ['Introducción a la Logística', 'm11 u5', 'parte'], ['Inglés I', 'u1', 'parte']],
    2: [['Introducción al Sistema Armonizado y Merceología', 'm3 m4', ''], ['Inglés II', 'u2', 'parte']],
    3: [['Clasificación Arancelaria I', 'm5 m6', ''], ['Inglés III', 'u3', 'parte']]
  };
  const MATERIAS = {
    clas: { ...COMUN,
      4: [['Clasificación Arancelaria II', 'm6 m7', ''], ['Introducción a Pedimentos', 'm8 m10 l3', ''], ['Infracciones y Sanciones', 'l6 l7 l8', 'parte'], ['Financiamiento y Formas de Pago Internacional', 'm14', 'parte'], ['Tecnologías Aplicadas al Proceso de Importación y Exportación', 'm15', 'parte'], ['Inglés IV', 'u4 u5', 'parte']],
      5: [['Clasificación Arancelaria III', 'm7 m9', ''], ['Introducción a Procedimientos y Trámites Aduanales', 'l2 l3 l5 m10', ''], ['Programas de Fomento a la Exportación', 'm13 m12', 'parte'], ['Medios de Defensa', 'l6 l8', 'parte'], ['Inglés V', 'u6 u7 u8', 'parte']] },
    logi: { ...COMUN,
      4: [['Infraestructura en Logística', '', 'pronto'], ['Contabilidad de Costos', '', 'pronto'], ['Administración de la Producción', '', 'pronto'], ['Comercialización Estratégica', '', 'pronto'], ['Investigación de Mercados Internacionales', '', 'pronto'], ['Inglés IV', 'u4 u5', 'parte']],
      5: [['Gestión de la Cadena de Suministro', '', 'pronto'], ['Financiamiento y Formas de Pago Internacional', 'm14', 'parte'], ['Gestión de la Calidad', '', 'pronto'], ['Finanzas Corporativas', '', 'pronto'], ['Inglés V', 'u6 u7 u8', 'parte']] }
  };
  const ORD = { 1: 'Primero', 2: 'Segundo', 3: 'Tercero', 4: 'Cuarto', 5: 'Quinto' };
  let X, $, $$, esc, abierta = ''; const usa = (a) => { X = a; ({ $, $$, esc } = a); };
  const yo = () => { const c = X.S.car; return c && TSU[c.t] && MATERIAS[c.t][c.c] ? c : null; };
  const ids = (m) => m[1].split(' ').filter(Boolean), curso = (id) => ({ m: 'mx', l: 'ley', u: 'us' })[id[0]];
  const uni = (id) => { const c = curso(id), L = X.CURSOS[c].units, i = L.findIndex(u => u.id === id); return i < 0 ? null : { id, c, i, t: L[i].title, d: [0, 1, 2, 3, 4, 5, 6].filter(n => X.S.done[id + '-' + n]).length }; };
  const lleva = (m) => { const U = ids(m).map(uni).filter(Boolean); return { U, n: U.reduce((s, u) => s + u.d, 0), de: U.length * 7 }; };
  const abre = (id) => { const c = yo(); return !!c && MATERIAS[c.t][c.c].some(m => ids(m).includes(id)); };
  const une = (a, b) => (a?.m || 0) >= (b?.m || 0) ? a || b : b;
  const pon = (t, c) => { X.S.car = { t, c, m: Date.now() }; X.save(); };

  // Por ahora no sale en la app: es para ofrecerla a una escuela. Se ve en modo de prueba o con localStorage 'nico:escuela' = '1'. A quien ya eligió le siguen abiertas sus unidades
  const sale = () => { try { return X.DEV || localStorage.getItem('nico:escuela') === '1'; } catch { return false; } };
  const entrada = () => { if (!sale()) return ''; const c = yo(); return `<button class="caso ca-e" data-ca><span class="ic">${X.ic.bandera}</span><span><b>Mi carrera</b><small>${c ? `${TSU[c.t][1]}, ${ORD[c.c].toLowerCase()} cuatrimestre` : 'Tus materias del TSU y qué estudiar para cada una'}</small></span>${X.ic.ir}</button>`; };
  const conecta = () => $$('[data-ca]').forEach(b => b.onclick = () => yo() ? ve() : elige());
  const elige = () => {
    let t = yo()?.t || '', c = yo()?.c || 0;
    X.sheet(`<div><h2>Mi carrera</h2><p>Dime qué estudias y te acomodo Nico por materia.</p></div><section><h3>Tu TSU</h3><div class="ca-t">${Object.entries(TSU).map(([k, v]) => `<button data-t="${k}" aria-pressed="${k === t}"><b>${v[1]}</b><small>${v[0]}</small></button>`).join('')}</div></section><section><h3>Tu cuatrimestre</h3><div class="ca-c">${[1, 2, 3, 4, 5].map(n => `<button data-n="${n}" aria-label="${ORD[n]}" aria-pressed="${n === c}">${n}</button>`).join('')}</div></section><button class="btn" id="ok" ${t && c ? '' : 'disabled'}>Ver mis materias</button>`);
    const m = () => { $$('#sheet [data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); $$('#sheet [data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === c)); $('#ok').disabled = !t || !c; };
    $$('#sheet [data-t]').forEach(b => b.onclick = () => { t = b.dataset.t; m(); }); $$('#sheet [data-n]').forEach(b => b.onclick = () => { c = +b.dataset.n; m(); }); $('#ok').onclick = () => { pon(t, c); ve(); };
  };
  const ve = (n = yo().c) => {
    const c = yo(), L = MATERIAS[c.t][n], fila = (m) => { const { U, n: h, de } = lleva(m), p = de ? Math.round(100 * h / de) : 0; if (!U.length) return `<li class="ca-m no"><div><b>${m[0]}</b><small>Todavía no está en Nico</small></div></li>`;
      return `<li class="ca-m"><details ${abierta === m[0] ? 'open' : ''} data-d="${esc(m[0])}"><summary><div><b>${m[0]}</b><small>${h === de ? (m[2] ? 'Terminaste lo que hay por ahora' : 'Terminada') : `${h} de ${de} lecciones${m[2] ? '. Cubre una parte' : ''}`}</small><div class="meter"><i style="width:${p}%"></i></div></div></summary><ul>${U.map(u => `<li><button data-u="${u.id}"><span><b>${esc(u.t)}</b><small>${X.CURSOS[u.c].n}</small></span><em>${u.d === 7 ? 'Lista' : `${u.d}/7`}</em></button></li>`).join('')}</ul></details></li>`; };
    X.sheet(`<div><p class="mut">${TSU[c.t][1]}</p><h2>${ORD[n]} cuatrimestre</h2></div><div class="ca-c" role="group" aria-label="Cuatrimestre">${[1, 2, 3, 4, 5].map(k => `<button data-n="${k}" aria-label="${ORD[k]}${k === c.c ? ', el tuyo' : ''}" aria-pressed="${k === n}">${k}</button>`).join('')}</div><ul class="ca-l">${L.map(fila).join('')}</ul><p class="mut">Lo acomodé por el nombre de cada materia. Tu maestro puede ver otros temas.</p>${n === c.c ? '' : '<button class="btn" id="cam">Este es mi cuatrimestre</button>'}<button class="btn sec" id="cae">Cambiar mi TSU</button>`);
    $$('#sheet [data-n]').forEach(b => b.onclick = () => ve(+b.dataset.n)); $('#cae').onclick = elige; if ($('#cam')) $('#cam').onclick = () => { pon(c.t, n); ve(); };
    $$('#sheet [data-d]').forEach(d => d.ontoggle = () => { if (d.open) abierta = d.dataset.d; else if (abierta === d.dataset.d) abierta = ''; }); $$('#sheet [data-u]').forEach(b => b.onclick = () => X.ir(uni(b.dataset.u)));
  };
  return { usa, entrada, conecta, abre, une, ve, elige, MATERIAS, TSU, get tiene() { return !!yo(); } };
})();
