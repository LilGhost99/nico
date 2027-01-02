/* Al publicar cambios: sube V aquí y el ?v= de index.html al mismo número. Así nunca se mezclan versiones. */
const V = '60', P = 'nico:' + new URL('./', location).pathname + ':', CACHE = P + V; // una caché por carpeta
const POSES = ['cuerpo', 'alaI', 'alaD', 'brazoI', 'brazoD', 'cejaI', 'cejaD', 'caja', 'caja-ala', 'calc', 'calc-ala', 'llama', 'llama-ala', 'trofeo', 'trofeo-ala', 'lupa', 'lupa-alaI', 'lupa-alaD', 'casco', 'casco-ala', 'casco-brazo'].map(p => `img/n/${p}.webp?v=${V}`);
const FILES = ['./', ...['css/style.css', 'css/anim.css', 'css/intro.css', 'css/extras.css', 'css/cuarto.css', 'css/tarifa.css', 'js/tarifa.js', 'css/busca.css', 'js/busca-banco.js', 'js/busca.js', 'js/cuarto.js', 'js/foto.js', 'js/curso-1.js', 'js/curso-2.js', 'js/curso-mx.js', 'js/curso-ley.js', 'js/clases.js', 'js/otra.js', 'js/clases-us.js', 'js/productos.js', 'js/pedimento.js', 'js/taller.js', 'js/barco.js', 'js/dibujos.js', 'js/anim.js', 'js/intro.js', 'js/porque.js', 'js/planeta.js', 'js/ciudad.js', 'js/ciudades/pachuca.js', 'js/ciudades/cdmx.js', 'js/ciudades/bruselas.js', 'js/ciudades/yiwu.js', 'js/ciudades/busan.js', 'js/ciudades/pacifico.js', 'js/ciudades/angeles.js', 'js/ciudades/ginebra.js', 'js/ciudades/manzanillo.js', 'js/ciudades/aduana.js', 'js/ciudades/suez.js', 'js/ciudades/laredo.js', 'js/ciudades/veracruz.js', 'js/ciudades/guadalajara.js', 'js/ciudades/tijuana.js', 'js/ciudades/istmo.js', 'js/ciudades/houston.js', 'js/ciudades/panama.js', 'js/ciudades/washington.js', 'js/ciudades/miami.js', 'js/ciudades/nuevayork.js', 'js/ciudades/detroit.js', 'js/ciudades/chicago.js', 'js/ciudades/orleans.js', 'js/ciudades/anchorage.js', 'js/tres.js', 'img/mundo.webp', 'js/plan.js', 'js/historias.js', 'js/salon.js', 'js/album.js', 'js/reporte.js', 'js/compartir.js', 'css/constancia.css', 'js/constancia.js', 'css/torneo.css', 'js/torneo.js', 'css/timbre.css', 'js/timbre.js', 'css/inspector.css', 'js/inspector.js', 'css/sello.css', 'js/sello.js', 'css/vecinos.css', 'js/vecinos.js', 'js/sonido.js', 'css/camion.css', 'js/camion.js', 'css/pasaporte.css', 'js/pasaporte-dibujos.js', 'js/pasaporte.js', 'css/evento.css', 'css/tanque.css', 'js/eventos.js', 'js/evento.js', 'js/premio.js', 'js/tanque.js', 'js/app.js'].map(f => f + '?v=' + V), 'js/nube.js?v=' + V, 'aviso.html', 'manifest.webmanifest', 'icons/icon-192.png', 'fonts/urbanist.woff2', ...POSES];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => (n.startsWith(P) || n.startsWith('cruce-')) && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// Avisos: racha, amigos y reportes
self.addEventListener('push', e => { let d = {}; try { d = e.data.json().data || {}; } catch {} e.waitUntil(self.registration.showNotification(d.titulo || 'Nico', { body: d.cuerpo || 'Una lección dura unos cinco minutos.', icon: 'icons/icon-192.png', tag: d.tag || 'racha', lang: 'es', data: { ir: d.ir || './' } })); });
// Abre solo direcciones de esta app. Si ya está abierta, le dice a dónde ir en vez de abrir otra
self.addEventListener('notificationclick', e => {
  e.notification.close(); const raiz = new URL('./', location); let u; try { u = new URL(e.notification.data?.ir || './', raiz); } catch { u = raiz; } if (!u.href.startsWith(raiz.href)) u = raiz;
  const casa = u.origin + u.pathname, abre = u.searchParams.get('abre'), panel = casa.includes('/panel/');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { const c = L.find(x => x.url.startsWith(casa) && x.url.includes('/panel/') === panel); if (!c) return self.clients.openWindow(u.href); if (abre) c.postMessage({ abre }); return c.focus(); }));
});
// Primero la red, preguntando siempre si hay algo nuevo; sin internet, lo guardado.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const nav = e.request.mode === 'navigate' && new URL(e.request.url).pathname === new URL('./', location).pathname;
  const u = new URL(e.request.url), fijo = u.searchParams.get('v') || /\/(fonts|icons)\//.test(u.pathname);
  // Lo que lleva versión no cambia: sale al instante de lo guardado. Lo demás pregunta primero a la red.
  if (fijo) return e.respondWith(caches.open(CACHE).then(async c => { const g = await c.match(e.request); if (g) return g; const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; }));
  e.respondWith(fetch(nav ? e.request.url : e.request, { cache: 'no-cache' })
    .then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(nav ? './' : e.request, c))); } return r; })
    .catch(() => caches.open(CACHE).then(c => c.match(nav ? './' : e.request)).then(r => r || Response.error())));
});
