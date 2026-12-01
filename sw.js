// Service worker: guarda o app no aparelho para funcionar sem internet.
// Ao publicar uma versão nova, mude o número abaixo para o celular baixar os arquivos novos.
const CACHE = 'icamento-v0.3';
const ARQUIVOS = ['./', 'index.html', 'app.css', 'manifest.webmanifest', 'dados/dados.json',
  'js/nucleo.js', 'js/calc-secoes.js', 'js/calc-mf.js', 'js/calc-travessao.js', 'js/calc-perfis.js', 'js/app.js',
  'img/icon-192.png', 'img/icon-512.png',
  'img/caso1.png', 'img/caso2.png', 'img/caso3.png', 'img/caso4.png', 'img/caso5.png', 'img/caso6.png',
  'img/secao1.png', 'img/secao2.png', 'img/secao3.png', 'img/secao4.png', 'img/secao5.png', 'img/secao6.png', 'img/secao7.png', 'img/secao8.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
// rede primeiro (pega a versão nova quando há internet), cache quando offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
