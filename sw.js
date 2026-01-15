self.addEventListener('install', (e) => { console.log('Instalado'); });
self.addEventListener('fetch', (e) => { e.respondWith(fetch(e.request)); });