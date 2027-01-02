/* Tu foto de perfil. Se recorta y se hace chica en el teléfono; al volverla a dibujar pierde los datos de dónde y cuándo se tomó.
   S.perfil.ft es cuándo se puso (0: sin foto). La imagen no va en el avance: se queda en este teléfono y en fotos/UID, que solo leen la persona, sus amigos y quien cuida Nico (fuente/firestore.rules).
   Grupos, salones y códigos siguen mostrando el dibujo. */
window.FOTO = (() => {
  let X, memo = ['', null], FA = null, revisada = false, va = null;
  const LADO = 256, MAX = 39000, OK = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{80,40000}$/, sirve = (d) => typeof d === 'string' && OK.test(d);
  const FK = () => X.KEY + ':foto', SK = () => X.KEY + ':fotoS', AK = () => X.KEY + ':fotosA', json = (t) => { try { return JSON.parse(t || 'null'); } catch { return null; } };
  const guardada = () => { const t = X.lee(FK()) || ''; if (memo[0] !== t) memo = [t, json(t)]; return memo[1]; };
  const mia = () => { if (!X) return ''; const ft = X.S.perfil?.ft, f = ft && guardada(); return f && f.ft === ft && sirve(f.d) ? f.d : ''; };
  const pon = (d) => { const ft = Date.now(); X.pon(FK(), JSON.stringify({ ft, d })); return ft; };
  const borra = () => { X.pon(FK()); return 0; };
  const arriba = () => { const ft = X.S.perfil?.ft || 0; return ft && X.lee(SK()) === String(ft) ? ft : 0; }; // solo se anuncia a los amigos la que ya está en la nube

  /* ---------- la nube ---------- */
  const fuera = () => { X.S.perfil = { ...X.S.perfil, ft: 0, t: Date.now() }; X.pon(FK()); X.pon(SK()); X.save(); };
  const quitada = () => { const di = (n) => { if (n > 60) return; if (!X.stage.hidden || !X.$('#sheet').hidden || X.R || X.$('#tour') || X.$('#premio')) return setTimeout(di, 2000, n + 1); X.sheet('<div><h2>Quitamos tu foto</h2><p>Alguien la reportó y no cumple con lo que se puede subir en Nico. Ahora sale tu dibujo. Si crees que fue un error, escríbenos a lghoost.studio@gmail.com.</p></div><button class="btn" id="ok">Entendido</button>'); X.$('#ok').onclick = X.closeSheet; X.render(); }; di(0); };
  const sinc = () => va ||= (async () => {
    try {
      const u = X.yo?.uid, ft = X.S.perfil?.ft || 0, s = X.lee(SK()); if (!ft) X.pon(FK()); if (!u || X.DEV || (!ft && !s)) return; const N = (await X.cargaNube()).foto, sigo = () => X.yo?.uid === u && (X.S.perfil?.ft || 0) === ft;
      if (!ft) { await N.quita(); if (sigo()) X.pon(SK()); return; }
      if (!revisada) { const v = await N.vetada(); revisada = true; if (v && sigo()) { fuera(); return quitada(); } }
      if (s === String(ft) && mia()) return;
      if (mia()) { await N.sube(mia(), ft); if (sigo()) X.pon(SK(), String(ft)); return; }
      const f = await N.de(); if (!sigo()) return; // la puso en otro teléfono
      if (f?.ft === ft && sirve(f.d)) { X.pon(FK(), JSON.stringify({ ft, d: f.d })); X.pon(SK(), String(ft)); if (X.tab === 'yo' && X.stage.hidden && X.$('#sheet').hidden) X.render(); }
    } catch (e) { console.info('Foto pendiente:', e?.code || e?.message); }
  })().finally(() => { va = null; }); // afuera: si termina sin esperar nada, adentro se borraría antes de guardarse

  /* ---------- las de tus amigos: se lee cada una solo cuando cambia ---------- */
  const todas = () => { const u = X.yo?.uid || ''; if (FA && (FA.u === u || !u)) return FA; const g = json(X.lee(AK())); return FA = g?.u && (!u || g.u === u) ? g : { u, F: {} }; };
  const de = (uid) => { const f = X && todas().F[uid]; return f && !f.no && sirve(f.d) ? f.d : ''; };
  const escribe = () => { try { localStorage.setItem(AK(), JSON.stringify(FA)); } catch { /* sin espacio: quedan para esta visita */ } };
  const amigos = async (L, N, uid) => {
    const T = todas(), F = T.F, A = L.filter(a => a.ok), viven = new Set(A.map(a => a.uid)); let cambio = false; for (const u in F) if (!viven.has(u)) { delete F[u]; cambio = true; }
    for (const a of A) if (a.p && !a.p.ft && F[a.uid]) { delete F[a.uid]; cambio = true; }
    await Promise.all(A.filter(a => a.p?.ft && F[a.uid]?.ft !== a.p.ft).slice(0, 12).map(async a => { try { const f = await N.foto.de(a.uid); F[a.uid] = { ft: a.p.ft, d: f && sirve(f.d) ? f.d : '' }; cambio = true; } catch { /* la siguiente vez */ } }));
    if (cambio && X.yo?.uid === uid) { T.u = uid; escribe(); }
  };
  const esconde = (uid) => { const f = todas().F[uid]; if (f) { f.no = 1; f.d = ''; escribe(); } };
  const olvida = () => { X.pon(AK()); FA = null; revisada = false; };

  /* ---------- elegirla y recortarla ---------- */
  const archivo = () => new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.style.display = 'none'; document.body.append(i); const fin = (f) => { i.remove(); ok(f); }; i.onchange = () => fin(i.files[0] || null); i.oncancel = () => fin(null); i.click(); });
  const abreImg = (f) => new Promise((ok, no) => { const u = URL.createObjectURL(f), m = new Image(); m.onload = () => { URL.revokeObjectURL(u); m.naturalWidth > 20 && m.naturalHeight > 20 ? ok(m) : no(new Error('Esa imagen es muy chica.')); }; m.onerror = () => { URL.revokeObjectURL(u); no(new Error('No se pudo abrir esa imagen. Prueba con otra.')); }; m.src = u; });
  const elige = async () => { const f = await archivo(); return f ? recorta(await abreImg(f)) : ''; };
  const recorta = (im) => new Promise(listo => {
    const d = document.createElement('div'), antes = document.activeElement, H = X.$('#sheet'); d.id = 'recorta'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Acomoda tu foto'); d.tabIndex = -1;
    d.innerHTML = '<h2>Acomoda tu foto</h2><p>Arrástrala y acércala con dos dedos.</p><div class="rc-m"><canvas></canvas></div><label class="rc-z"><span>Acercar</span><input type="range" min="0" max="100" value="0"></label><div class="two"><button class="btn sec">Cancelar</button><button class="btn">Usar esta</button></div>';
    document.body.append(d); H.inert = true; d.focus({ preventScroll: true });
    const m = d.querySelector('.rc-m'), c = m.firstChild, g = c.getContext('2d'), r = d.querySelector('input'), [no, si] = d.querySelectorAll('button'), L = m.clientWidth, pr = Math.min(2, devicePixelRatio || 1); c.width = c.height = L * pr;
    const w = im.naturalWidth, h = im.naturalHeight, k0 = L / Math.min(w, h); let k = k0, x = L / 2, y = L / 2; const P = new Map(); // x, y: dónde queda el centro de la foto
    const pinta = () => { const a = w * k / 2, b = h * k / 2; x = Math.min(a, Math.max(L - a, x)); y = Math.min(b, Math.max(L - b, y)); g.setTransform(pr, 0, 0, pr, 0, 0); g.imageSmoothingQuality = 'high'; g.clearRect(0, 0, L, L); g.drawImage(im, x - a, y - b, a * 2, b * 2); r.value = 100 * Math.log(k / k0) / Math.log(5); };
    const zoom = (q, px = L / 2, py = L / 2) => { const n = Math.min(k0 * 5, Math.max(k0, q)); x = px + (x - px) * n / k; y = py + (y - py) * n / k; k = n; pinta(); };
    const par = () => { const [a, b] = [...P.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, en = (e) => { const q = m.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; };
    m.onpointerdown = (e) => { try { m.setPointerCapture(e.pointerId); } catch { /* igual sirve */ } P.set(e.pointerId, en(e)); }; m.onpointerup = m.onpointercancel = (e) => P.delete(e.pointerId);
    m.onpointermove = (e) => { const a = P.get(e.pointerId); if (!a) return; const n = en(e); if (P.size > 1) { const o = par(); P.set(e.pointerId, n); const q = par(); x += q[1] - o[1]; y += q[2] - o[2]; zoom(k * q[0] / Math.max(10, o[0]), q[1], q[2]); } else { x += n[0] - a[0]; y += n[1] - a[1]; P.set(e.pointerId, n); pinta(); } };
    m.onwheel = (e) => { e.preventDefault(); zoom(k * Math.exp(-e.deltaY * .002), ...en(e)); }; r.oninput = () => zoom(k0 * 5 ** (r.value / 100));
    const cierra = (v) => { d.remove(); H.inert = false; antes?.isConnected && antes.focus({ preventScroll: true }); listo(v); }; no.onclick = () => cierra(''); d.onkeydown = (e) => { if (e.key === 'Escape') { e.stopPropagation(); cierra(''); } };
    si.onclick = () => { const s = document.createElement('canvas'), q = LADO / L; s.width = s.height = LADO; const t = s.getContext('2d'); t.fillStyle = '#fff'; t.fillRect(0, 0, LADO, LADO); t.imageSmoothingQuality = 'high'; t.drawImage(im, (x - w * k / 2) * q, (y - h * k / 2) * q, w * k * q, h * k * q); let c2 = .86, u = s.toDataURL('image/jpeg', c2); while (u.length > MAX && c2 > .3) u = s.toDataURL('image/jpeg', c2 -= .08); cierra(sirve(u) ? u : ''); };
    pinta();
  });
  return { usa: (a) => { X = a; }, mia, sirve, pon, borra, arriba, sinc, de, amigos, esconde, olvida, elige, recorta };
})();
