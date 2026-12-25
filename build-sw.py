# Gera o sw.js. Rode depois de qualquer mudança no jogo:  python build-sw.py
import hashlib,json,pathlib
root=pathlib.Path(__file__).parent
files=sorted(p.relative_to(root).as_posix() for p in root.rglob('*')
  if p.is_file() and not any(x.startswith('.') for x in p.relative_to(root).parts)
  and p.suffix in {'.html','.js','.glb','.png','.webmanifest','.css','.webp','.woff2','.bin'} and p.name!='sw.js' and 'push-server' not in p.parts)
h=hashlib.sha256()
for f in files: h.update(f.encode());h.update((root/f).read_bytes())
(root/'sw.js').write_text('''// Gerado por build-sw.py
const CACHE='tecpets-%s';
const FILES=%s;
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
  // pacotes de móveis: baixados só quando usados e guardados depois
  if(/\\/(mv_(?!s\\.)|camas\\/)[^/]*\\.glb$/.test(new URL(r.url).pathname)){e.respondWith(caches.open(CACHE).then(async c=>(await c.match(r,{ignoreSearch:true}))||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x})));return}
  e.respondWith(caches.open(CACHE).then(async c=>(await c.match(r,{ignoreSearch:true}))||(r.mode==='navigate'&&await c.match('index.html'))||fetch(r)));
});
'''%(h.hexdigest()[:10],json.dumps(['./']+[f for f in files if not f.startswith(('mv_','camas/')) or f=='mv_s.glb'])),encoding='utf-8')
print(len(files),'arquivos')
