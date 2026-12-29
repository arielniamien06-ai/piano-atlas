/* Relative paths support GitHub Pages project subdirectories. */
const CACHE='piano-atlas-offline-v2.5-mobile';
const ASSETS=['./','./index.html','./style.css?v=2.1','./curriculum.js','./audio.js','./app.js?v=2.1','./manifest.webmanifest?v=2.1','./icon-192.png','./icon-512.png','./SOUND-LICENSE.txt','./GPL-2.txt',...Array.from({length:18},(_,i)=>'./piano-'+(36+i*3)+'.mp3')];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&(k.startsWith('piano-atlas-offline-')||k==='piano-atlas-v1')).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url),scope=new URL(self.registration.scope);if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 if(event.request.mode==='navigate'){event.respondWith(fetch(event.request).catch(()=>caches.match('./index.html')));return}
 // Only cache known application resources; no personal files or credentials.
 const known=ASSETS.some(x=>new URL(x,scope).pathname===url.pathname);
 if(known)event.respondWith(caches.match(event.request).then(r=>r||fetch(event.request)));
});
