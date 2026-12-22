# Gera o sw.js. Rode depois de qualquer mudança no jogo:  python build-sw.py
import hashlib,json,pathlib
root=pathlib.Path(__file__).parent
files=sorted(p.relative_to(root).as_posix() for p in root.rglob('*')
  if p.is_file() and not any(x.startswith('.') for x in p.relative_to(root).parts)
  and p.suffix in {'.html','.js','.glb','.png','.webmanifest'} and p.name!='sw.js')
h=hashlib.sha256()
for f in files: h.update(f.encode());h.update((root/f).read_bytes())
(root/'sw.js').write_text('''// Gerado por build-sw.py
const CACHE='tecpets-%s';
const FILES=%s;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('tecpets-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(async c=>(await c.match(r,{ignoreSearch:true}))||(r.mode==='navigate'&&await c.match('index.html'))||fetch(r)));
});
'''%(h.hexdigest()[:10],json.dumps(['./']+files)),encoding='utf-8')
print(len(files),'arquivos')
