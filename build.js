// Run "node build.js" after changing anything in src. Writes dist/jam-town.html and the offline site in docs (what GitHub Pages serves).
const fs = require('fs'), r = f => fs.readFileSync(f, 'utf8'), f = 'node_modules/@fontsource/';
const face = (n, w, p) => `@font-face{font-family:"${n}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(fs.existsSync('fonts') ? 'fonts/' + p.split('/').pop() : f + p).toString('base64')}) format("woff2")}`;
const fonts = face('Pixelify Sans', 700, 'pixelify-sans/files/pixelify-sans-latin-700-normal.woff2') + face('Atkinson Hyperlegible', 400, 'atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2') + face('Atkinson Hyperlegible', 700, 'atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2');
const js = r('src/game.js').replace('/*SAVE*/', () => r('src/save.js')).replace('/*TOURJS*/', () => r('src/tour.js')).replace('/*SYNCJS*/', () => r('src/sync.js')).replace('/*LEVELS*/[]', () => r('src/levels.json').trim()).replace('/*DAILY*/[]', () => r('src/daily.json').trim());
const make = url => r('src/index.html').replace('/*FONTS*/', () => fonts).replace('/*CSS*/', () => r('src/style.css')).replace('/*JS*/', () => js.replace("/*SYNC_URL*/''", () => JSON.stringify(url)));
const config = JSON.parse(r('src/config.json')); // syncUrl: address of the sync server, or "" to leave sync out
const page = make((process.env.SYNC_URL ?? config.syncUrl).replace(/\/+$/, '')), out = process.env.OUT || 'docs';
fs.mkdirSync(out, { recursive: true }); fs.mkdirSync('dist', { recursive: true }); fs.writeFileSync('dist/jam-town.html', make('')); // a single page with no sync, for places that block it
const [head, body] = [page.slice(0, page.indexOf('<div id="app">')), page.slice(page.indexOf('<div id="app">'))];
fs.writeFileSync(out + '/index.html', `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0a4f9c"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon.png"><link rel="icon" href="icon.png"><style>[hidden]{display:none!important}</style>${head}</head><body>${body}<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})</script></body></html>`);
fs.writeFileSync(out + '/manifest.webmanifest', JSON.stringify({ name: 'Jam Town', short_name: 'Jam Town', start_url: './', scope: './', display: 'standalone', orientation: 'portrait', background_color: '#0a4f9c', theme_color: '#0a4f9c', icons: [{ src: 'icon.png', sizes: '512x512', type: 'image/png' }] }));
fs.writeFileSync(out + '/sw.js', `const C='jam-${Date.now()}',F=['./','index.html','manifest.webmanifest','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('jam-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.location.origin))e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});`);
console.log('built', (page.length / 1024 | 0) + ' KB');
if (fs.existsSync('icon.png')) fs.copyFileSync('icon.png', out + '/icon.png');
