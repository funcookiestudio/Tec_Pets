// Gerado por build-sw.py
const CACHE='tecpets-781faf60c7';
const FILES=["./", "aqua1.glb", "aqua2.glb", "aqua3.glb", "aqua4.glb", "aqua5.glb", "aura.js", "bee-anim.js", "bee.glb", "betta-anim.js", "betta.glb", "bond.js", "budgie-anim.js", "budgie-cores.js", "budgie.glb", "camas.js", "caminha.glb", "camo.js", "casa.js", "cat-anim.js", "cat-brain.js", "cat-meta.js", "cat_v5.glb", "cham-anim.js", "chameleon.glb", "clown-anim.js", "clownfish.glb", "cockatiel.glb", "config.js", "cores.js", "dog.glb", "egg.glb", "egg.js", "eggbase.glb", "eggopen.glb", "empregos.js", "estudos.js", "habitos.js", "hamster.glb", "house.js", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "index.html", "interacoes.js", "jogo-bola.js", "jogo-luzes.js", "lacos.js", "manifest.webmanifest", "minijogos.js", "missoes.js", "moveis.glb", "moveis.js", "mv_c_cadeira.glb", "mv_c_cama1.glb", "mv_c_cama2.glb", "mv_c_caminha.glb", "mv_c_criado.glb", "mv_c_esc.glb", "mv_c_lamp.glb", "mv_c_mesa.glb", "mv_c_rack.glb", "mv_c_roupa.glb", "mv_c_sofa.glb", "mv_c_tv.glb", "mv_z_cadeira.glb", "mv_z_cama1.glb", "mv_z_cama2.glb", "mv_z_caminha.glb", "mv_z_criado.glb", "mv_z_esc.glb", "mv_z_lamp.glb", "mv_z_mesa.glb", "mv_z_rack.glb", "mv_z_roupa.glb", "mv_z_sofa.glb", "mv_z_tv.glb", "notify.js", "nunito-sans.woff2", "owl-anim.js", "owl.glb", "peng-anim.js", "penguin.glb", "pet-actor.js", "pet-life.js", "pony-anim.js", "pony.glb", "pwa.js", "quarto.glb", "rabbit.glb", "rotina.js", "seahorse-anim.js", "seahorse.glb", "seal-anim.js", "seal.glb", "shop.js", "spider-anim.js", "spider.glb", "tracos.js", "vendor/addons/environments/RoomEnvironment.js", "vendor/addons/loaders/GLTFLoader.js", "vendor/addons/utils/BufferGeometryUtils.js", "vendor/three.module.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('tecpets-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('push',e=>e.waitUntil((async()=>{
  let n={title:'Tec Pets',body:'Seu ovo tem novidades!'};
  try{const r=await(await caches.open('notify-tecpets')).match('schedule'),l=(await r.json()).filter(x=>x.at<=Date.now()+60000);if(l.length)n=l[l.length-1]}catch{}
  await self.registration.showNotification(n.title,{body:n.body,icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:'ovo',renotify:true});
})()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(w=>w[0]?w[0].focus():clients.openWindow('./')))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(async c=>(await c.match(r,{ignoreSearch:true}))||(r.mode==='navigate'&&await c.match('index.html'))||fetch(r)));
});
