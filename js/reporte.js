/* "Algo está mal": manda la pregunta exacta a quien cuida Nico (app panel/). Sin nombre ni correo.
   Si no hay internet, el reporte espera en este teléfono. También lleva la cuenta local de qué preguntas se fallan: S.preg = { 'curso|pregunta|respuesta': [fallas, veces] }. */
window.REPORTE = (() => {
  let G; const COLA = 'nico:rep', MOT = [['respuesta', 'La respuesta está mal'], ['entiende', 'No se entiende'], ['explica', 'Falta explicarlo'], ['escrito', 'Está mal escrito'], ['ve', 'Se ve mal'], ['otro', 'Otra cosa']];
  const usa = (g) => { G = g; };
  const corta = (t, n) => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
  const pregunta = (x) => x.k === 'clase' ? `${x.s[0]}. ${x.s[1]}` : x.k === 'intro' ? x.unit : x.k === 'card' ? `${x.w.en}: ${x.w.es}. ${x.w.def || ''}` : [x.h, x.phrase || x.big || x.audio].filter((t, i, L) => t && L.indexOf(t) === i).join(' ') || G.$('#stage .body')?.innerText;
  const cola = () => { try { return JSON.parse(G.lee(COLA)) || []; } catch { return []; } };
  const dato = (x) => ({ curso: G.S.curso, donde: corta(x.id && x.k === 'clase' ? x.id : x.w?.id || x.w || (G.R && G.R.ui !== undefined ? G.CURSO[G.R.ui]?.id : '') || '', 40), k: corta(x.k, 12), texto: corta(pregunta(x), 400), resp: corta(x.a ?? (x.parts || []).join(' > '), 200), mia: corta(G.$('#stage .opt.no')?.textContent || G.$('#stage #ans')?.value || '', 120) });
  // Diez por persona al día: el número va en el nombre del documento y las reglas no dejan repetirlo
  let va = false;
  const manda = async () => {
    if (va || !G.yo) return; va = true;
    try { const N = await G.cargaNube(); for (let L = cola(); L.length; L = cola()) { const { _n = 0, ...r } = L[0]; const fin = (q) => G.pon(COLA, q.length ? JSON.stringify(q) : undefined);
      try { await N.reporte.manda(r, _n); fin(cola().slice(1)); } catch (e) { if (!/permission|denied/.test(e?.code || '')) return; if (_n >= 9) return; fin([{ ...r, _n: _n + 1 }, ...cola().slice(1)]); } } } catch {} finally { va = false; }
  };
  const abre = (d) => {
    let mot = ''; G.calla(); const prev = G.$('#sheet').hidden ? null : 1; if (prev) G.closeSheet();
    G.sheet(`<div><h2>Algo está mal</h2><p>Me llega la pregunta tal como la ves. No lleva tu nombre ni tu correo.</p></div><p class="ejem repq">${G.esc(corta(d.texto, 160))}${d.texto.length > 160 ? '…' : ''}</p><div><h3>¿Qué tiene?</h3><div class="fichas" role="group" aria-label="Qué tiene">${MOT.map(([k, t]) => `<button data-mot="${k}" aria-pressed="false">${t}</button>`).join('')}</div></div><div><label for="rn">Cuéntame más <span class="mut">(opcional)</span></label><textarea id="rn" maxlength="300" rows="3"></textarea></div><button class="btn" id="re" disabled>Mandar</button><button class="btn sec" id="ok">Cancelar</button>`);
    G.$$('[data-mot]').forEach(b => b.onclick = () => { mot = b.dataset.mot; G.$$('[data-mot]').forEach(z => z.setAttribute('aria-pressed', z === b)); G.$('#re').disabled = false; }); G.$('#ok').onclick = G.closeSheet;
    G.$('#re').onclick = () => { G.pon(COLA, JSON.stringify([...cola(), { ...d, motivo: mot, nota: corta(G.$('#rn').value, 300), v: G.VERSION + (G.DEV ? ' prueba' : '') }].slice(-20))); manda();
      G.sheet(`<div class="dice"><div><h2>Gracias</h2><p>${navigator.onLine ? 'Lo voy a revisar.' : 'Se manda solo en cuanto tengas internet.'} Con esto Nico queda mejor para todos.</p></div>${G.D.cara('ok')}</div><button class="btn" id="ok">Seguir</button>`); G.$('#ok').onclick = G.closeSheet; };
  };
  const actual = () => { const x = G.R && !G.R.over && G.R.q[G.R.i]; if (x) abre(dato(x)); };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-reporta]'); if (b) abre({ curso: G.S.curso, donde: corta(b.dataset.donde, 40), k: 'historia', texto: corta(b.dataset.reporta, 400), resp: '', mia: '' }); });
  // Solo el primer intento, y solo preguntas que son iguales para todos
  const cuenta = (x, ok) => {
    if (x.retry || !x.a || ok === null || ['num', 'ped', 'clase', 'intro', 'card', 'speak', 'pairs'].includes(x.k)) return;
    const T = PRODUCTOS.P[G.S.prod]?.T || {}; let t = x.phrase || x.big || x.h || ''; for (const k of ['p', 's']) if (T[k]) t = t.replaceAll(T[k], k === 'p' ? 'productos' : 'producto');
    const k = `${G.S.curso}|${corta(t, 90)}|${corta(x.a, 50)}`, M = { ...G.S.preg }, [m, n] = M[k] || [0, 0]; delete M[k]; M[k] = [m + (ok && !G.R.slip ? 0 : 1), n + 1]; G.S.preg = Object.fromEntries(Object.entries(M).slice(-80));
  };
  const une = (a = {}, b = {}) => { const o = { ...a }; for (const k in b) if (!o[k] || b[k][1] > o[k][1]) o[k] = b[k]; return Object.fromEntries(Object.entries(o).slice(-80)); };
  return { usa, abre, actual, cuenta, une, manda, MOT };
})();
