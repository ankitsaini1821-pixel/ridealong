// Offline-first app shell. Bump VERSION when shipping changes.
const VERSION='ridealong-20261213103516';
const SHELL=['./','index.html','styles.css','app.js','model.js','booking.js','pricing.js','nearby.js','wallet.js','identity.js','auth.js','auth-config.js','account-view.js','google-oauth.js','i18n.js','share.js','alerts.js','commute.js','icon.svg','icon-192.png','icon-512.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;
 const url=new URL(req.url);
 // OAuth requests and callbacks must bypass the app-shell cache.
 if(url.origin!==location.origin||['code','error','error_code','error_description'].some(key=>url.searchParams.has(key)))return;
 // network-first so updates show immediately; cache fallback for offline
 e.respondWith(fetch(req).then(res=>{const copy=res.clone();caches.open(VERSION).then(c=>c.put(req,copy));return res}).catch(()=>caches.match(req).then(hit=>hit||caches.match('index.html'))));
});
