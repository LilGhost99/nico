/* ¿Por qué? Nico explica una respuesta equivocada. Sin red ni IA: todo sale de lo que ya trae la app
   (conceptos, el porqué de cada pregunta, CLASES, OTRA, TALLER, ARTS y SECC). Si no hay dato, esa parte no sale.
   app.js lo conecta con PORQUE.liga(); arma(x, mal) es pura y sirve para probar todas las preguntas. */
window.PORQUE = (() => {
  let C = null, P = null; // C: lo que presta app.js. P: { x, m: [lo que fue contestando mal] } de la pregunta en curso
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const nz = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9%$. ]/g, ' ').replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim();
  const cap = (t) => t[0].toUpperCase() + t.slice(1), fin = (t) => /[.!?…]"?$/.test(t) ? t : t + '.', com = (t) => `"${t}"`;
  const VACIAS = new Set('a al ante con de del desde donde el la los las lo le les se su sus un una uno unos unas y o u en es son ser que para por como cuando si no ni mas muy ya esta este esto eso ese esa tu tus te ti tu va van hay entre sobre sin cada todo toda todos todas algo otro otra otros quien cual the of to and or is are in on at for a an with it be that this you we'.split(' '));
  const raiz = (p) => p.length > 4 ? p.replace(/(ciones|cion)$/, 'cio').replace(/es$|s$/, '').replace(/[aoe]$/, '') : p;
  const pal = (t) => [...new Set(nz(t).split(' ').filter(p => p.length > 1 && !VACIAS.has(p)).map(raiz))];
  const comun = (a, b) => { const x = pal(a), y = new Set(pal(b)); return x.length ? x.filter(p => y.has(p)).length / x.length : 0; }; // qué tanto de a ya está en b
  const nombra = (texto, t) => { const s = nz(t).replace(/^to /, ''), b = ` ${nz(texto)} `; return !!s && [s, s + 's', s + 'es', s.replace(/e?s$/, ''), s.replace(/ (?=\w+$)/, 's ') + 's'].some(v => v.length > 1 && b.includes(` ${v} `)); };
  const unicos = (L) => L.reduce((o, t) => { if (t && !o.some(p => comun(t, p) > .74)) o.push(t); return o; }, []);

  /* ---------- de qué habla la pregunta ---------- */
  const palabras = (c) => c === C.curso ? C.WORDS : C.palabras[c];
  // Concepto que se pregunta directamente
  const directo = (x) => C.byId[x.w] || (x.phrase || x.big || x.audio ? C.WORDS.find(w => w.c === 'us' ? (x.big === w.en && x.a === w.es) || (x.big === w.es && x.a === w.en) || (x.phrase === w.def && x.a === w.en) || (x.audio === w.en && x.a === w.es) || (x.audio === w.s) || (x.k === 'build' && x.a === w.s)
    : (x.big === w.en && (x.a === cap(w.es) || x.a === w.x)) || (x.a === w.en && (x.phrase === cap(w.es) || x.phrase === w.gap))) : null) || null;
  // Dónde está escrita: unidad y tipo (f: completar, q: cómo funciona, c: caso, p: ordenar, t: plática)
  const ficha = (x) => {
    for (const c of [C.curso, ...Object.keys(C.cursos).filter(k => k !== C.curso)]) for (const [ui, u] of C.cursos[c].entries()) {
      for (const [g, L] of [['f', u.fix], ['q', u.quiz], ['c', u.caso?.[2]], ['p', u.pasos]]) { const i = (L || []).findIndex(f => f[0] === x.phrase && (g === 'p' ? !!x.parts : f[1] === x.a)); if (i >= 0) return { c, ui, u, g, i }; }
      if (u.talk) { const i = u.talk.lines.findIndex(l => l[0] && l[1] === x.a); if (i >= 0) return { c, ui, u, g: 't', i }; }
    }
    return null;
  };
  // A mano: [concepto de la unidad o -1, pantalla de la clase o -1]. Solo donde la búsqueda por palabras se equivoca.
  const AMANO = {
    m1: { f3: [-1, 7], q0: [11, 5], q1: [6, 3], q3: [7, 3], p0: [-1, 6] },
    m3: { f1: [3, 2], q1: [1, 7], q4: [7, 3] },
    m4: { f0: [7, 4], f2: [6, 3], q2: [-1, 6], p1: [6, 3] },
    m5: { f0: [0, 0], q1: [11, 1], q3: [5, 2], p0: [-1, 2], p1: [0, 0] },
    m6: { f0: [1, 1], f1: [11, 4], f2: [9, 4], f3: [7, 4], q0: [1, 1], q1: [0, 0], q2: [6, 3], q3: [4, 2], f4: [4, 2] },
    m7: { f0: [1, 4], f1: [10, 5], f3: [-1, 0], q0: [3, 3], p1: [1, 4] },
    m8: { f0: [4, 6], f2: [2, 0], f3: [5, 4], q0: [3, 3], q1: [4, 3], q3: [-1, -1], q4: [11, 5], p1: [-1, -1] },
    m9: { f3: [-1, 1], q1: [5, 4], q2: [-1, 1], p0: [-1, 6] },
    m10: { f1: [2, 1], f2: [6, 3], f3: [9, -1], q1: [-1, 5], q2: [9, 3], p0: [-1, 6], p1: [-1, 6] },
    m11: { f3: [7, 3], q0: [7, 3], c0: [3, 2], c2: [10, 8], c3: [5, 4], p0: [-1, 6], p1: [-1, 4] },
    m12: { f0: [8, 5], f3: [5, 3], q0: [2, 2], q2: [3, 6], q3: [-1, 1], c1: [9, 5], c3: [-1, 0], p1: [-1, 7] },
    m13: { f0: [7, 4], f1: [9, 5], f2: [5, 2], f3: [1, 1], q0: [2, 1], q1: [5, 2], q2: [8, 4], q3: [10, 5], c0: [7, 3], c1: [5, 2], c2: [6, 2], c3: [-1, 7], p0: [-1, 6], p1: [7, 3] },
    m14: { f0: [2, 1], f1: [3, 2], f2: [-1, 6], f3: [-1, 6], q0: [4, 2], q1: [9, 4], q2: [10, 5], q3: [-1, 7], c0: [5, 2], c1: [3, 2], c2: [6, 3], c3: [8, 4], p0: [3, 2], p1: [2, 1] },
    m15: { f0: [0, 7], f1: [5, 2], f2: [3, 1], f3: [10, 5], q0: [3, 1], q1: [4, 2], q2: [0, 7], q3: [-1, 1], c0: [9, 4], c1: [9, 5], c2: [2, 1], c3: [-1, 8], p0: [-1, 6], p1: [3, 1] },
    l0: { f3: [11, 5], q2: [3, -1], q3: [11, 5], c2: [-1, -1] },
    l1: { f1: [10, 5], q1: [11, 7], q2: [-1, 4], q3: [4, 0], c0: [10, 5], c1: [10, 5], c2: [10, 5], c3: [10, 5] },
    l2: { f1: [9, 4], f2: [6, 6], f3: [4, 2], q0: [6, 7], q2: [6, 6], q3: [-1, -1], c0: [4, 2], c3: [6, 6], p0: [6, 6] },
    l3: { f1: [10, 5], f2: [7, 3], q0: [-1, 7], q3: [10, 5], c1: [3, 1], c2: [10, 5], c3: [5, 2], p0: [-1, 6], p1: [7, 3] },
    l4: { f1: [3, 1], f2: [4, 2], q1: [7, 3], q2: [11, 5], q3: [-1, -1], c0: [3, 1], c1: [4, 2], p0: [7, 7] },
    l5: { f1: [3, 2], f2: [3, 2], f3: [4, 2], q0: [3, 2], q2: [10, -1], q3: [11, 5], c0: [3, 2], c1: [3, 2], c2: [3, 2], c3: [3, 2] },
    l6: { f1: [2, 6], f3: [3, 6], q0: [2, 7], c0: [3, 6], c2: [5, 3], c3: [-1, -1] },
    l7: { f1: [2, 2], c0: [-1, 1], c1: [-1, -1], c2: [2, 2], c3: [8, 4], p1: [-1, 4] },
    l8: { f0: [-1, 6], f1: [8, 6], f2: [10, 6], f3: [-1, 7], q0: [2, 1], q1: [4, 2], q2: [3, 1], q3: [8, 4], c0: [6, 3], c1: [7, 3], c2: [9, 5], c3: [8, 4], p0: [6, 3], p1: [11, 5] }
  };
  // A mano: en qué pantalla de la clase se enseña cada concepto
  const DONDE = { 'm1:0': 0, 'm1:10': 6, 'm3:2': 0, 'm3:3': 2, 'm3:10': 5, 'm4:2': 1, 'm4:11': 5, 'm5:11': 1, 'm6:2': 1, 'm6:3': 2, 'm6:4': 2, 'm6:5': 3, 'm7:1': 4, 'm9:3': 3, 'm9:8': 2, 'm9:11': -1, 'm10:6': 3, 'm10:7': 2, 'm12:2': 2, 'm12:3': 6, 'm12:9': 5,
    'm13:0': 1, 'm13:1': 1, 'm13:2': 1, 'm13:3': 1, 'm13:4': 2, 'm13:5': 2, 'm13:6': 2, 'm13:7': 3, 'm13:8': 4, 'm13:9': 5, 'm13:10': 5, 'm13:11': 5,
    'm14:0': 0, 'm14:1': 0, 'm14:2': 1, 'm14:3': 1, 'm14:4': 2, 'm14:5': 2, 'm14:6': 3, 'm14:7': 3, 'm14:8': 4, 'm14:9': 4, 'm14:10': 5, 'm14:11': 5,
    'm15:0': 0, 'm15:1': 0, 'm15:2': 1, 'm15:3': 1, 'm15:4': 2, 'm15:5': 2, 'm15:6': 3, 'm15:7': 3, 'm15:8': 4, 'm15:9': 4, 'm15:10': 5, 'm15:11': 5,
    'l8:0': 0, 'l8:1': 0, 'l8:2': 1, 'l8:3': 1, 'l8:4': 2, 'l8:5': 2, 'l8:6': 3, 'l8:7': 3, 'l8:8': 4, 'l8:9': 5, 'l8:10': 4, 'l8:11': 5,
    'l0:9': 7, 'l1:4': 0, 'l1:5': -1, 'l1:11': 7, 'l2:8': 5, 'l4:5': 3, 'l4:7': 7, 'l5:3': 2, 'l5:4': 2, 'l5:9': 5, 'l5:10': 2, 'l5:11': 5, 'l6:4': 3, 'l6:10': 0, 'l7:2': 2, 'l7:3': 2, 'l7:4': 3, 'l7:6': 4, 'l7:7': 4, 'l7:11': 2 };
  const pantallas = (id) => (window.CLASES?.[id] || []).flatMap((L, n) => L.map((s, j) => ({ n, j, s, otra: null }))).map((p, k) => ({ ...p, k, otra: window.OTRA?.[id]?.[k] || '' }));
  const claseDe = (w) => {
    const u = C.cursos[w.c][w.ui], L = pantallas(u.id), i = +w.id.split(':')[1]; if (!L.length) return null;
    if (DONDE[w.id] !== undefined) return L[DONDE[w.id]] || null;
    const P = L.map(p => [p, (nombra(p.s[0], w.en) ? 6 : 0) + (nombra(p.s[1], w.en) ? 4 : 0) + (nombra(p.s[2] + ' ' + p.otra, w.en) ? 1 : 0) + comun(w.en, p.s[0] + ' ' + p.s[1]) * 1.5 + comun(w.es, p.s[0] + ' ' + p.s[1]) * 2.5 + (p.n === (i >> 2) ? .5 + (p.j === (i % 4 >> 1) ? 1 : 0) : 0)]).sort((a, b) => b[1] - a[1]);
    return P[0][1] >= 2.5 ? P[0][0] : null;
  };
  const claseTexto = (L, t, min = .2) => { const P = L.map(p => [p, comun(t, p.s.join(' ')) + comun(p.s[0], t) * .2]).sort((a, b) => b[1] - a[1]); return P[0] && P[0][1] >= min ? P[0][0] : null; };
  const conceptoDe = (x, f) => {
    if (!f) return null; const W = palabras(f.c).filter(w => w.ui === f.ui), todo = [x.a, x.phrase || '', x.why || ''];
    const P = W.map(w => [w, (nz(x.a) === nz(w.en) ? 6 : nombra(todo[0], w.en) ? 4 : 0) + (nombra(todo[1], w.en) ? 3 : 0) + (nombra(todo[2], w.en) ? 2 : 0) + w.en.length / 100]).sort((a, b) => b[1] - a[1]);
    return P[0] && P[0][1] >= 2 ? P[0][0] : null;
  };
  // Lo que eligió, ¿es un concepto del curso? Primero en su unidad.
  const busca = (t, c, ui) => {
    const s = nz(String(t).replace(/\s*\(.+?\)/g, '')).replace(/^(en |a |de |con )?(el|la|los|las|un|una|the|to) /, ''), W = palabras(c); if (s.length < 2) return null;
    const ig = (v) => { const n = nz(v).replace(/^to /, ''); return n === s || n + 's' === s || n + 'es' === s || n === s + 's'; };
    const L = W.filter(w => ig(w.en) || nz(w.es) === nz(t) || (c !== 'us' && nz(w.x) === nz(t))); return L.find(w => w.ui === ui) || L[0] || null;
  };
  // Conceptos de la misma unidad que de verdad se confunden. La diferencia sale de sus definiciones.
  const GEMELOS = { m1: '0-1 4-5 8-9', m2: '0-1 3-4 4-6 8-9', m3: '0-1 2-3 3-4-5 5-6 6-7 8-9', m4: '2-11 3-4 5-6 7-8', m5: '3-4-5 4-8 9-10 1-11', m6: '0-3 1-2 2-3 3-4 9-10', m7: '1-5 1-8 3-7 10-11', m8: '0-1 0-7 1-2 3-4-5 4-6', m9: '0-1 1-7 2-3 5-6 7-11 9-10', m10: '0-8 2-3 3-4 5-6 6-7 6-9', m11: '1-2 3-4 4-5 6-7 6-8 7-9 8-9 10-11', m12: '0-1 2-3 2-4 5-6 6-7 8-9 8-10 8-11', m13: '0-2 0-3 1-2 4-7 5-6 7-8 9-10 9-11',
    m14: '0-1 1-2 2-3 3-5 4-5 8-9 10-11',
    m15: '0-1 2-3 2-5 4-5 5-6 8-9 10-11',
    l0: '1-2 3-10 4-8 5-6 10-11', l1: '0-2 0-3 3-4 5-11', l2: '0-1 3-4 6-7-8', l3: '1-2 4-5 5-6', l4: '0-1 1-2 2-6 3-4 6-7', l5: '1-2 1-3 2-4 3-4 5-8 6-7 9-11', l6: '2-3 2-4 3-6 4-5 5-11 8-9 0-10', l7: '0-2 2-11 4-5 6-7-8 9-10',
    l8: '0-1 0-3 2-11 4-5 8-10',
    u1: '0-1 3-4 3-5 4-11', u2: '2-3 4-5 9-11', u3: '4-5-6 7-8', u4: '0-1 2-3 5-6 7-8', u5: '2-3 3-4', u6: '0-1 6-11 9-10', u7: '3-4 4-8', u8: '0-1-2 9-10', u9: '1-4 5-6', u10: '1-2 4-5 6-7 8-9', u11: '0-10 1-2 4-8', u12: '0-8 1-2 3-4' };
  const parecidos = (w) => {
    const [u, i] = w.id.split(':'), N = new Set((GEMELOS[u] || '').split(' ').map(g => g.split('-')).filter(g => g.includes(i)).flat()); N.delete(i);
    return [...N].slice(0, 3).map(n => palabras(w.c).find(o => o.id === `${u}:${n}`)).filter(Boolean);
  };
  const quiere = (w) => w.c === 'us' ? `${com(w.en)} quiere decir ${com(w.es)}. En inglés sencillo: ${fin(w.def)}` : `${w.en}: ${fin(w.es)}`;

  /* ---------- diferencias al escribir o armar ---------- */
  const lejos = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };
  const compara = (mia, bien) => {
    const g = mia.split(/\s+/).filter(Boolean), b = bien.split(/\s+/), r = [...g], falta = b.filter(t => { const i = r.findIndex(q => nz(q) === nz(t)); if (i < 0) return true; r.splice(i, 1); return false; }).map(t => t.replace(/[.,?!]$/, '')), L = (a) => a.map(com).join(', ').replace(/, ([^,]+)$/, ' y $1');
    if (!falta.length && !r.length) return 'Tenías todas las palabras, pero en otro orden.';
    return [falta.length ? falta.length > 4 ? `Te faltaron ${falta.length} palabras.` : `${falta.length > 1 ? 'Te faltaron' : 'Te faltó'} ${L(falta)}.` : '', r.length ? r.length > 4 ? 'Varias de las que pusiste no van.' : `${L(r)} no ${r.length > 1 ? 'van' : 'va'} aquí.` : ''].filter(Boolean).join(' ');
  };

  /* ---------- la explicación ---------- */
  // Devuelve { rot, t, lista, p: [párrafos], mias: [{ t, p }], w, clases, otra } o null si no hay nada que agregar
  const arma = (x, mal = []) => {
    const us = C.curso === 'us', r = { rot: 'La respuesta', t: x.a, p: [], mias: [], w: null, clases: [], otra: '', visto: x.phrase || '' }; mal = mal.filter(m => m !== undefined && m !== '').slice(-2);
    if (x.k === 'speak' || x.k === 'card' || x.k === 'clase') return null;
    if (x.k === 'pairs') return parejas(x, mal, r);
    if (x.k === 'ped') return pedi(x, mal, r);
    if (x.k === 'clas') return clasi(x, mal, r);
    if (x.k === 'num') return cuenta(x, mal, r);
    const w = directo(x);
    if (w) { r.w = w; us ? palabraUs(x, w, mal, r) : concepto(x, w, mal, r); return clase(r, claseDe(w)); }
    const art = !us || x.h === '¿Qué artículo es?' || x.h === '¿De qué trata?' ? articulo(x, mal, r) : null; if (art) return art;
    const f = ficha(x), m = f && AMANO[f.u.id]?.[f.g + f.i], W = f ? palabras(f.c).filter(o => o.ui === f.ui) : [];
    if (x.parts) return orden(x, mal, r, f, m);
    r.w = m && m[0] !== undefined && m[0] !== null ? W[m[0]] || null : conceptoDe(x, f);
    if (x.k === 'talk' || (us && x.k === 'build')) return frase(x, mal, r, f);
    if (x.phrase?.includes('___')) r.p.push(`La frase completa: ${x.phrase.replace('___', x.a)}`);
    if (x.why) r.p.push(fin(x.why));
    if (r.w && comun(r.w.es, r.p.join(' ')) < .6) r.p.push(us ? quiere(r.w) : `Recuerda qué es ${com(r.w.en)}: ${fin(r.w.es)}`);
    mal.forEach(t => elegida(t, x, r, f));
    const txt = [x.phrase, x.a, x.why, r.w?.en].join(' ');
    if (!f) { const T = taller(x); return T ? clase(r, T) : r.mias.length || r.w ? r : null; }
    const L = pantallas(f.u.id); if (!L.length && us) { const g = claseTexto(f.u.guide.map(g => ({ s: [g[0], g[2], ''], otra: '' })), `${txt} ${mal.join(' ')}`, .3); if (g) { clase(r, g); r.apunte = 1; } } else clase(r, m?.[1] !== undefined ? L[m[1]] : claseTexto(L, txt, r.w ? .34 : .24) || (r.w && claseDe(r.w)));
    return r.mias.length || r.w || r.clases.length ? r : null;
  };
  const clase = (r, p) => {
    if (!p) return r; r.clases = [p.s]; r.otra = p.otra || p.s[3] || '';
    // Un ejemplo con su carga, si el de la clase la menciona y habla de este concepto
    const T = C.prod().T, ej = p.s[2] || '', w = r.w; if (w && !r.par && !r.sinEj && [T.p, T.s].some(t => nombra(ej, t)) && nz(w.en).split(' ').some(k => k.length > 2 && nz(p.s[0] + ' ' + ej).includes(k.slice(0, 6)))) r.p.push(`Por ejemplo: ${ej}`);
    return r;
  };
  const concepto = (x, w, mal, r) => {
    const t2d = x.big === w.en && x.a === cap(w.es), eng = x.a === w.x && x.big === w.en, gap = x.phrase === w.gap;
    if (t2d) r.rot = 'Te preguntaban por'; if (!eng) r.t = w.en;
    r.p = eng ? [`${com(w.en)} en inglés se dice ${com(w.x)}.`, `En español quiere decir: ${fin(w.es)}`] : [fin(cap(w.es)), fin(w.def)];
    mal.forEach(t => {
      const o = busca(t, w.c, w.ui); if (!o || o.id === w.id) return x.k === 'type' && casi(t, x.a, r);
      if (eng) r.mias.push({ t, p: [`Así se dice ${com(o.en)}: ${fin(o.es)}`] });
      else if (t2d) r.mias.push({ v: 'Elegiste la definición de', t: o.en, p: [fin(o.def), `Aquí preguntaban por ${com(w.en)}.`] });
      else r.mias.push({ v: x.k === 'type' ? 'Escribiste' : '', t: o.en, p: [`Eso quiere decir: ${fin(o.es)}`, gap ? `La frase completa queda así: ${com(w.s)}` : `La pregunta describía esto otro: ${com(w.en)}.`] });
    });
    if (gap) r.visto = w.s;
  };
  const casi = (t, a, r) => { const d = lejos(nz(t), nz(a)); if (d && d <= Math.max(2, a.length / 4)) r.mias.push({ v: 'Escribiste', t, p: [`Te acercaste. Revisa cómo se escribe: ${fin(a)}`] }); };
  const palabraUs = (x, w, mal, r) => {
    if (x.a === w.s || x.audio === w.s) { r.visto = w.s; r.p = [`En español: ${w.ss}`, `La palabra clave es ${com(w.en)}, que quiere decir ${com(w.es)}.`]; mal.forEach(t => r.mias.push({ v: x.k === 'type' ? 'Escribiste' : 'Armaste', t, p: [compara(t, x.a)] })); return; }
    r.t = w.en; r.p = [quiere(w)];
    mal.forEach(t => { const o = busca(t, 'us', w.ui); if (!o || o.id === w.id) return x.k === 'type' && casi(t, x.a, r); const ing = nz(o.en) === nz(t); r.mias.push({ v: x.k === 'type' ? 'Escribiste' : '', t, p: [ing ? `Eso quiere decir ${com(o.es)}: ${fin(o.def)}` : `En inglés eso se dice ${com(o.en)}.`, `Aquí la palabra era ${com(w.en)}.`] }); });
  };
  const elegida = (t, x, r, f) => {
    const c = f?.c || C.curso, o = busca(t, c, f?.ui), ini = (s) => nz(s).split(' ').filter(p => p.length > 3).map(p => p.slice(0, 4)); if (!o || o.id === r.w?.id) return;
    if (c === 'us' && f?.g === 'f' && ini(t).some(p => ini(x.a).includes(p))) return; // es otra forma del mismo verbo: el porqué ya lo explica
    const p = [c !== 'us' ? `Eso quiere decir: ${fin(o.es)}` : nz(o.es) === nz(t) ? `En inglés eso se dice ${com(o.en)}.` : `Eso quiere decir ${com(o.es)}: ${fin(o.def)}`];
    if (r.w && busca(x.a, c, f?.ui)?.id === r.w.id) p.push(`${f?.g === 'f' ? 'Aquí la frase habla de' : 'La pregunta iba por'} ${com(r.w.en)}.`); r.mias.push({ t, p });
  };
  const frase = (x, mal, r, f) => {
    if (f?.g === 't') { const l = f.u.talk.lines, a = l[f.i - 1]; r.p = [a && !a[0] ? `Te dijeron: ${com(a[1])} En español: ${a[2]}` : '', `Tu respuesta en español: ${l[f.i][3]}`]; }
    else if (x.phrase) r.p = [`En español: ${x.phrase}`];
    const claves = C.WORDS.filter(w => nz(w.en).length > 3 && nombra(x.a, w.en) && (!f || w.ui <= f.ui)).sort((a, b) => b.en.length - a.en.length).slice(0, 2);
    claves.forEach(w => r.p.push(`${com(w.en)} quiere decir ${com(w.es)}.`)); r.w ||= claves[0] || null; r.visto = x.a;
    if (x.k === 'build') mal.forEach(t => r.mias.push({ v: 'Armaste', t, p: [compara(t, x.a)] }));
    if (r.w) clase(r, claseDe(r.w)); r.p = r.p.filter(Boolean); return r.mias.length || claves.length || x.k === 'talk' ? r : null;
  };
  const orden = (x, mal, r, f, m) => {
    r.rot = 'El orden es'; r.t = ''; r.lista = x.parts; const W = f ? palabras(f.c).filter(o => o.ui === f.ui) : [], otros = f ? palabras(f.c) : [];
    x.parts.map(p => W.find(o => nz(o.en) === nz(p)) || otros.find(o => nz(o.en) === nz(p))).filter(Boolean).slice(0, 3).forEach(o => r.p.push(`${o.en}: ${fin(o.es)}`));
    mal.slice(-1).forEach(t => {
      const puse = x.parts.filter(p => t.includes(p)).sort((a, b) => t.indexOf(a) - t.indexOf(b)), n = (p) => x.parts.indexOf(p), k = puse.findIndex((p, i) => i && n(p) < n(puse[i - 1]));
      if (k > 0) r.mias.push({ v: 'Pusiste', t: puse[k - 1], tras: ` antes de ${com(puse[k])}`, p: [`Va al revés: primero ${com(puse[k])} (paso ${n(puse[k]) + 1}) y después ${com(puse[k - 1])} (paso ${n(puse[k - 1]) + 1}).`] });
      else if (puse.length < x.parts.length) { const q = x.parts.filter(p => !puse.includes(p)); r.mias.push({ v: 'Ibas bien', t: '', p: [`Te ${q.length > 1 ? 'faltaron' : 'faltó'}: ${q.map(com).join(', ')}.`] }); }
    });
    if (f) { const L = pantallas(f.u.id); r.w = m?.[0] >= 0 ? W[m[0]] : null; clase(r, m?.[1] !== undefined ? L[m[1]] : claseTexto(L, x.phrase + ' ' + x.parts.join(' '), .24)); }
    return r.mias.length || r.p.length || r.clases.length ? r : null;
  };
  const articulo = (x, mal, r) => {
    const A = (t) => (window.ARTS || []).find(a => t === 'Art. ' + a[0] || t === 'Artículo ' + a[0] || t === a[1]), a = A(x.a), por = x.h === '¿Qué artículo es?'; if (!a || !(por || x.h === '¿De qué trata?')) return null;
    r.t = 'Artículo ' + a[0]; r.p = [`Trata de esto: ${fin(a[1][0].toLowerCase() + a[1].slice(1))}`];
    mal.forEach(t => { const o = A(t); if (o) r.mias.push(por ? { t: 'Artículo ' + o[0], p: [`Ese trata de otra cosa: ${fin(o[1][0].toLowerCase() + o[1].slice(1))}`] } : { t, d: 1, p: [`De eso habla el artículo ${o[0]}.`] }); });
    const re = new RegExp(`art[íi]culos? ${a[0].replace('-', '\\-')}(?![\\d-])`, 'i'), L = C.cursos.ley.flatMap(u => pantallas(u.id)).filter(p => re.test(p.s[0] + ' ' + p.s[1])); return clase(r, L[0]);
  };
  const parejas = (x, mal, r) => {
    r.par = 1; r.rot = ''; r.t = 'Las que se te cruzaron'; const vis = new Set();
    mal.forEach(([a, b]) => { const p = C.byId[a], q = C.byId[b]; if (!p || !q || vis.has([a, b].sort().join())) return; vis.add([a, b].sort().join()); r.w ||= p; r.p.push(...[p, q].map(quiere)); });
    r.p = [...new Set(r.p)]; if (!r.p.length) return null; return clase(r, claseDe(r.w));
  };
  const clasi = (x, mal, r) => {
    const cod = (t) => t.split(' ')[0], N = ['capítulo', 'partida', 'subpartida'], el = ['el', 'la', 'la'][x.i], sec = (c) => (window.SECC || []).find(s => { const [a, b] = s[2].match(/\d+/g).map(Number), n = +cod(c).slice(0, 2); return n >= a && n <= (b || a); });
    r.t = x.a; r.p = [`El producto es: ${fin(x.c.d)}`, fin(x.why)]; const s = sec(x.a);
    if (!x.i && s) r.p.push(`En la tarifa, el ${cod(x.a)} está en la sección ${s[0]} (${s[1]}).`);
    mal.forEach(t => { const o = sec(t); r.mias.push({ t: `${el} ${N[x.i]} ${cod(t)}`, d: 1, p: [`Ahí va esto: ${fin(t.slice(cod(t).length + 1))}`, !x.i && o && s && o[0] !== s[0] ? `Es de otra sección, la ${o[0]} (${o[1]}).` : ''].filter(Boolean) }); });
    const w = C.palabras.mx.find(o => nz(o.en) === nz(N[x.i])); r.w = w || null; r.sinEj = 1; return clase(r, w && claseDe(w));
  };
  const cuenta = (x, mal, r) => {
    const $m = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    r.p = [x.hint && fin(x.hint), x.why && `La cuenta: ${fin(x.why)}`].filter(Boolean);
    mal.slice(-1).forEach(t => { const v = parseFloat(String(t).replace(/[^0-9.]/g, '')); if (isNaN(v)) return; const d = Math.round((v - x.n) * 100) / 100; if (!d) return; r.mias.push({ v: 'Pusiste', t: $m(v), d: 1, p: [v && Math.abs(v / x.n - 100) < .5 ? 'Te quedó cien veces más grande. Revisa el punto decimal o el porcentaje.' : v && Math.abs(v / x.n - 10) < .05 ? 'Te quedó diez veces más grande. Revisa el punto decimal.' : v && Math.abs(x.n / v - 10) < .05 ? 'Te quedó diez veces más chico. Revisa el punto decimal.' : `${d > 0 ? 'Te pasaste por' : 'Te faltaron'} ${$m(Math.abs(d))}.`] }); });
    const c = C.curso === 'us' ? 'us' : 'mx', W = palabras(c).filter(w => w.ui === (c === 'us' ? 9 : 7)); r.w = W.filter(w => nombra(x.phrase, w.en)).sort((a, b) => b.en.length - a.en.length)[0] || null;
    r.sinEj = 1; if (r.w) { r.p.unshift(quiere(r.w)); clase(r, claseDe(r.w)); } return r.p.length ? r : null;
  };
  const pedi = (x, mal, r) => {
    const V = Object.assign({}, ...mal), F = x.sec.f.filter(k => V[k.id] !== undefined), ve = (k, v) => k.o ? k.o.find(o => o[0] === v)?.[1] || v : Number(v).toLocaleString('en-US', { maximumFractionDigits: 4 }); if (!F.length) return null;
    r.rot = `Sección ${com(x.sec.t)}`; r.t = F.length > 1 ? 'Los datos que no cuadraron' : 'El dato que no cuadró';
    F.forEach(k => r.mias.push({ v: k.l, t: '', p: [`Pusiste ${com(ve(k, V[k.id]))}. Va ${com(ve(k, k.a))}.`, fin(k.mal(V[k.id])), `Búscalo en: ${fin(k.donde)}`] }));
    const T = (window.TALLER || []).find(t => t.sec === x.n); if (T) { const p = claseTexto(T.clases.map(s => ({ s, otra: s[3] })), F.map(k => `${k.l} ${k.que}`).join(' '), 0); clase(r, p); } return r;
  };
  const taller = (x) => { for (const T of window.TALLER || []) if (T.quiz.some(q => q[0] === x.phrase)) return claseTexto(T.clases.map(s => ({ s, otra: s[3] })), [x.phrase, x.a, x.why].join(' '), 0); return null; };

  /* ---------- las preguntas de abajo ---------- */
  const fichas = (r) => {
    const w = r.w, L = [], esc = C.esc; if (!r) return L;
    if (r.otra) L.push(['otra', 'Explícamelo de otra forma', `<p>${esc(r.otra)}</p>`]);
    if (r.clases.length) L.push(['clase', r.apunte ? 'Ver los apuntes' : 'Ver la clase', r.clases.map(s => `<b>${esc(s[0])}</b><p>${esc(s[1])}</p>${s[2] && !r.p.some(p => p.endsWith(s[2])) ? `<p class="pqe"><b>Ejemplo:</b> ${esc(s[2])}</p>` : ''}`).join('')]);
    if (w && !r.par) {
      if (nz(w.s) !== nz(r.visto) && !r.p.some(p => p.includes(w.s))) L.push(['ej', 'Dame un ejemplo', `<p>${esc(w.s)}</p>${w.c === 'us' ? `<small>${esc(w.ss)}</small>` : ''}`]);
      if (w.c !== 'us' && w.x && !r.p.some(p => p.includes(com(w.x)))) L.push(['ing', '¿Cómo se dice en inglés?', `<div class="pqs">${C.canSay() ? C.sayBtn(w.x, 0, 'en') : ''}<p>${esc(com(w.en))} se dice <b>${esc(w.x)}</b>.</p></div>`]);
      if (w.c === 'us' && C.canSay()) L.push(['pron', '¿Cómo se pronuncia?', `<div class="pqs">${C.sayBtn(w.en, 0, 'en')}${C.sayBtn(w.en, 1, 'en')}<p><b>${esc(w.en)}</b></p></div>`, () => C.say(w.en, 0, 'en')]);
      const ya = r.mias.map(m => busca(m.t, w.c, w.ui)?.id), K = parecidos(w).filter(o => !ya.includes(o.id)).slice(0, 2); // lo que ya se explicó arriba no se repite
      if (K.length) L.push(['conf', '¿Con qué se confunde?', K.map(o => `<p><b>${esc(o.en)}</b>: ${esc(fin(o.es))} ${esc(fin(cap(o.def)))}</p>`).join('')]);
    }
    return L;
  };
  const abre = (x, mal, volver) => {
    const r = arma(x, mal); if (!r) return; C.calla(); const esc = C.esc, L = fichas(r);
    C.sheet(`<div class="pq"><div class="dice"><div><h2>¿Por qué?</h2><p>Te lo explico con calma.</p></div>${D.cara('piensa')}</div>
      <section class="pqr">${r.rot ? `<small>${esc(r.rot)}</small>` : ''}${r.t ? `<h3>${esc(r.t)}</h3>` : ''}${r.lista ? `<ol>${r.lista.map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}${unicos(r.p).map(t => `<p>${esc(t)}</p>`).join('')}</section>
      ${r.mias.map(m => `<section class="pqm"><h3>${esc(m.v || 'Elegiste')}${m.t ? ` ${esc(m.d ? m.t : com(m.t))}` : ''}${esc(m.tras || '')}</h3>${m.p.map(t => `<p>${esc(t)}</p>`).join('')}</section>`).join('')}
      <div class="chat pqc" role="log" aria-label="Respuestas de Nico"></div>
      ${L.length ? `<section class="pqf"><h3>Pregúntale a Nico</h3><div class="fichas">${L.map((f, i) => `<button data-pq="${i}">${f[1]}</button>`).join('')}</div></section>` : ''}
      <button class="btn" id="pqok">${volver ? 'Volver a tus respuestas' : 'Entendido'}</button></div>`);
    $('#pqok').onclick = volver || C.closeSheet;
    $$('[data-pq]').forEach(b => b.onclick = () => {
      const f = L[b.dataset.pq], c = $('.pqc'), sig = b.nextElementSibling || b.previousElementSibling; c.insertAdjacentHTML('beforeend', `<div class="bub me">${f[1]}</div><div class="bub">${f[2]}</div>`);
      b.remove(); if (!$('.pqf button')) $('.pqf').remove(); (sig || $('#pqok')).focus({ preventScroll: true });
      const [yo, el] = [...c.children].slice(-2); A.go(yo, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 200 }); A.go(el, [{ opacity: 0, transform: 'translateY(16px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 120, fill: 'backwards' });
      yo.scrollIntoView({ block: 'start', behavior: A.calm.matches ? 'auto' : 'smooth' }); f[3]?.();
    });
  };

  /* ---------- lo que llama app.js ---------- */
  return {
    liga: (c) => { C = c; }, arma, fichas, get __c() { return C; }, __t: { claseDe, ficha, unicos },
    // Guarda lo que contestó, tal como está en pantalla, antes de que la pregunta se limpie
    mia(x) {
      if (P?.x !== x) P = { x, m: [] }; let v;
      if (x.k === 'ped') { v = {}; $$('.cam.mal').forEach(e => { const i = $('select,input', e), k = x.sec.f.find(f => f.id === e.dataset.c); v[k.id] = k.o ? i.value : parseFloat(i.value.replace(/[^0-9.]/g, '')); }); }
      else if ($('#ans')) v = $('#ans').value.trim();
      else if ($('.line')) v = $$('.line .tile').map(t => t.textContent).join(x.parts ? ', ' : ' ');
      else v = ($$('.opts .opt.no').find(b => !P.m.includes(b.textContent)) || $('.opts .opt[aria-pressed=true]'))?.textContent;
      if (v !== undefined && !P.m.includes(v)) P.m.push(v);
    },
    par(x, a, b) { if (P?.x !== x) P = { x, m: [] }; const [e, s] = a.dataset.l === 'en' ? [a, b] : [b, a]; P.m.push([e.dataset.i, s.dataset.i]); },
    boton(x, ok) {
      const m = P?.x === x ? P.m : [], go = $('.foot #go'); if (!go || (ok && !m.length) || !arma(x, m)) return;
      go.insertAdjacentHTML('beforebegin', '<div class="two pqb"><button class="btn sec" id="pq">¿Por qué?</button></div>'); $('.pqb').append(go);
      $('#pq').onclick = () => { go.focus({ preventScroll: true }); abre(x, m); };
    },
    lista(L) {
      $$('#sheet .resp>li').forEach((li, i) => { const l = L[i]; if (!l || l.ok || !arma(l.x, [l.mia])) return; li.insertAdjacentHTML('beforeend', `<button class="btn sec chico pql" aria-label="¿Por qué? Pregunta ${i + 1}">¿Por qué?</button>`); li.lastChild.onclick = () => { const y = $('#sheet>div').scrollTop; abre(l.x, [l.mia], () => { C.hojaRespuestas(L); $('#sheet>div').scrollTop = y; $$('#sheet .resp>li')[i]?.lastChild.focus({ preventScroll: true }); }); }; });
    }
  };
})();
