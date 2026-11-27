/* Funcionamento sem internet: busca na rede e, se falhar, usa a cópia salva. */
const CACHE = 'brunnolingo-v10';
const ARQUIVOS = [
  './', 'index.html', 'css/estilo.css', 'manifest.webmanifest',
  'js/curso.js', 'js/temas.js', 'js/temas-bem-estar.js', 'js/temas-diversos.js', 'js/base.js', 'js/audio.js', 'js/avatar.js', 'js/colecoes.js', 'js/correcao.js',
  'js/licao.js', 'js/jogos.js', 'js/fazenda-regras.js', 'js/batalha-regras.js', 'js/fazenda.js', 'js/animacoes.js', 'js/poses.js', 'js/batalha.js', 'js/vila.js', 'js/interesses.js', 'js/telas.js', 'js/conta.js',
  'imagens/galo.webp', 'imagens/cabra.webp', 'imagens/falcao.webp', 'imagens/touro.webp', 'imagens/galo-anim.webp', 'imagens/cabra-anim.webp', 'imagens/cao-poses.webp',
  'icones/icone.svg', 'icones/icone-192.png', 'icones/icone-512.png'
];

self.addEventListener('install', (ev) => {
  ev.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(caches.keys()
    .then((nomes) => Promise.all(nomes.filter((n) => n.startsWith('brunnolingo-') && n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (ev) => {
  const url = new URL(ev.request.url);
  if (ev.request.method !== 'GET' || url.origin !== location.origin) return;
  ev.respondWith(
    fetch(ev.request, { cache: 'no-cache' }).then((resposta) => {
      if (resposta.ok) {
        const copia = resposta.clone();
        ev.waitUntil(caches.open(CACHE).then((c) => c.put(ev.request, copia)));
      }
      return resposta;
    }).catch(() => caches.match(ev.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
