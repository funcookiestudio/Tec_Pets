// Gerado por build-sw.py
const CACHE='tecpets-14eae329b4';
const FILES=["./", "bee-anim.js", "bee.glb", "cat-anim.js", "cat-brain.js", "cat-meta.js", "cat_v5.glb", "cockatiel.glb", "dog.glb", "egg.glb", "eggbase.glb", "eggopen.glb", "hamster.glb", "house.js", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "index.html", "manifest.webmanifest", "pet-actor.js", "pet-life.js", "pwa.js", "rabbit.glb", "vendor/addons/environments/RoomEnvironment.js", "vendor/addons/loaders/GLTFLoader.js", "vendor/addons/utils/BufferGeometryUtils.js", "vendor/three.module.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('tecpets-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(async c=>(await c.match(r,{ignoreSearch:true}))||(r.mode==='navigate'&&await c.match('index.html'))||fetch(r)));
});
