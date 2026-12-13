// LK Team · service worker da área da aluna
// Guarda a página e os arquivos dela para abrir mesmo com internet ruim na academia.
// Estratégia: tenta a rede primeiro (sempre a versão mais nova); sem rede, usa a cópia guardada.
// Só cuida dos arquivos do próprio site — os pedidos ao Supabase passam direto.
const CACHE = 'lk-aluna-v4';
const ARQUIVOS = [
  'area-aluna.html',
  'assets/css/style.css',
  'assets/css/planilha.css',
  'assets/js/lk-config.js',
  'assets/js/lk-dados.js',
  'assets/js/planilha-xlsx.js',
  'assets/js/planilha-view.js',
  'assets/img/logo/lk-simbolo.svg',
  'assets/img/app/icon-192.png',
  'assets/fonts/AuthenticSignature.otf',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n.startsWith('lk-aluna-') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  const doSite = url.origin === self.location.origin;
  const fonte = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (req.method !== 'GET' || (!doSite && !fonte)) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok || res.type === 'opaque') {
          const copia = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copia));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('area-aluna.html')))
  );
});
