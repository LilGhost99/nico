/* Avisos de mensajes y retos: los interruptores de la hoja de avisos, el ofrecimiento (una sola vez) y abrir el chat desde la notificación.
   El timbre se deja en fuente/nube.js (chat.manda y amigos.pide) y lo manda .github/timbres.mjs. */
window.TIMBRE = (() => {
  let app, va = null, enRuta = '';
  const fila = (id, t, s, on) => `<div class="set tbf"><label for="${id}">${t}<small>${s}</small></label><input type="checkbox" id="${id}" ${on ? 'checked' : ''}></div>`;
  const racha = (on) => fila('tbr', 'Cuidar mi racha', 'Uno al día como máximo, y solo si no has practicado. Puede tardar un poco después de la hora que elijas.', on);
  const mensajes = (on) => fila('tbm', 'Mensajes y retos', 'Cuando un amigo te escribe, te reta o te quiere agregar. Puede tardar unos minutos. De 10 de la noche a 8 de la mañana no suena. Los chats de grupo no avisan.', on);
  const conecta = () => { const { $ } = app, r = $('#tbr'); if (r) (r.onchange = () => { $('#ahd').hidden = !r.checked; })(); };

  const puede = () => 'Notification' in window && 'PushManager' in window && 'serviceWorker' in navigator && Notification.permission !== 'denied';
  const hoja = (nombre) => {
    const { $, esc, D, sheet, closeSheet } = app, ya = app.avisoYa(), di = (t) => { if ($('#tbe')) $('#tbe').textContent = t; };
    sheet(`<div class="dice"><div><h2>¿Te aviso cuando ${esc(nombre)} te conteste?</h2><p>También cuando un amigo te escriba, te rete o te quiera agregar. El aviso dice quién, pero no qué escribió.</p></div>${D.cara('guino')}</div><p class="mut">Puede tardar unos minutos. De 10 de la noche a 8 de la mañana no suena.</p><p role="status" id="tbe" class="mut"></p><button class="btn" id="tba">Avisarme</button><button class="btn sec" id="tbn">Ahora no</button>`);
    $('#tbn').onclick = closeSheet;
    $('#tba').onclick = async () => {
      const b = $('#tba'); b.disabled = true;
      try {
        if (await Notification.requestPermission() !== 'granted') { b.disabled = false; return di('Sin tu permiso no te puedo avisar.'); } // va primero: iPhone solo lo muestra justo al tocar
        di('Activando…'); const h = ya?.h ?? null, id = await (await app.cargaNube()).avisos.pone(h, ya?.id, true);
        app.pon(app.AVISO, JSON.stringify({ h, id, d: app.key(), v: 2, m: true }));
        if (!$('#tba')) return; $('#tbn').remove(); b.disabled = false; b.textContent = 'Listo'; b.onclick = closeSheet; di('Activado. Lo cambias en Perfil, en Ajustes.');
      } catch { b.disabled = false; di(navigator.onLine ? 'No se pudo activar. Inténtalo otra vez en un momento.' : 'Necesitas internet para activarlo.'); }
    };
  };
  // Una sola vez: al terminar un reto con un amigo (de regreso en el chat) o al salir de un chat donde escribiste
  const ofrece = (nombre, ruta) => setTimeout(() => {
    const { $, S, stage } = app, ya = app.avisoYa();
    if (!app.yo || S.sugM || (ya && ya.m !== undefined) || !puede() || app.R || !$('#sheet').hidden || $('#tour,.algana')) return;
    if (ruta ? !app.enChat || enRuta !== ruta : !stage.hidden) return; // ya se fue a otra pantalla: se ofrece en la próxima
    S.sugM = 1; app.save(); hoja(nombre);
  }, 900);

  // Ya lo estás leyendo: se quita la notificación que siga en pantalla
  const leido = (ruta) => { enRuta = ruta; if ('serviceWorker' in navigator && 'Notification' in window && Notification.permission === 'granted') navigator.serviceWorker.getRegistration().then(r => r?.getNotifications({ tag: 'chat-' + ruta.split('/')[1] })).then(L => L?.forEach(n => n.close())).catch(() => {}); };

  // "abre" llega de la notificación o de la dirección. Solo sirve para buscar en tu propia lista de amigos: si no está ahí, no abre nada
  const pide = (x) => { if (typeof x !== 'string' || !/^(amigos|[A-Za-z0-9]{1,128}_[A-Za-z0-9]{1,128})$/.test(x)) return; const sola = !va; va = { x, t: Date.now(), n: 0 }; if (sola) sigue(); };
  const sigue = async () => {
    const { $, stage } = app, v = va; if (!v) return;
    const otra = () => setTimeout(sigue, 500); if (Date.now() - v.t > 6e5) { va = null; return; }
    // a media lección, con una hoja abierta o sin sesión, espera
    if (!app.yo || !app.S.intro || app.R || !$('#sheet').hidden || $('#tour,.algana') || (!stage.hidden && !app.enChat)) return otra();
    if (app.enChat && v.x !== 'amigos' && enRuta === 'amistades/' + v.x) { va = null; return; } // ya estás en ese chat
    const busca = () => (app.AM.L || []).find(a => a.id === v.x && a.ok); let a = busca();
    if (!a && v.n++ < 1) { await app.traeAmigos(true).catch(() => {}); if (va !== v) return otra(); return sigue(); } // lista fresca una sola vez
    va = null; if (app.enChat) $('#atras').click();
    app.amigos(); if (a) { const p = app.seguroP(a.p || a.quien); app.chat('amistades/' + a.id, p.apodo, { [a.uid]: p }); }
  };
  const usa = (x) => {
    app = x;
    navigator.serviceWorker?.addEventListener('message', e => pide(e.data?.abre));
    try { const u = new URL(location.href), q = u.searchParams.get('abre'); if (q !== null) { u.searchParams.delete('abre'); history.replaceState(null, '', u); pide(q); } } catch {}
  };
  return { usa, racha, mensajes, conecta, hoja, ofrece, leido, pide };
})();
