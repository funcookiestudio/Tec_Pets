// Avisos do ovo com o app fechado (Web Push). O servidor só envia um toque; o texto sai do próprio aparelho.
const SERVER=window.PUSH_SERVER||'';
const supported=!!SERVER&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
let egg=null,name='';
const buttons=()=>document.querySelectorAll('[data-notify]');
const b64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
function refresh(){for(const b of buttons()){b.hidden=!supported||!egg;b.textContent=supported&&Notification.permission==='granted'?'🔔 Avisos ligados':'🔔 Me avisar'}}
async function send(){
  if(!supported||Notification.permission!=='granted')return;
  const list=!egg?[]:[[.5,'O ovo está se mexendo! (50%)'],[.9,'Dá para ver pelo visor! (90%)'],[1,'Está na hora de nascer! 🐣']]
    .map(([p,body])=>({at:Math.round(egg.start+egg.dur*p),title:'Tec Pets · '+name,body})).filter(x=>x.at>Date.now());
  const cache=await caches.open('notify-tecpets');await cache.put('schedule',new Response(JSON.stringify(list)));
  const reg=await navigator.serviceWorker.ready;
  let sub=await reg.pushManager.getSubscription();
  if(!sub){const key=await(await fetch(SERVER+'/key')).text();sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(key)})}
  await fetch(SERVER+'/schedule',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({endpoint:sub.endpoint,times:list.map(x=>x.at)})});
}
// chame com o ovo atual, ou null quando não houver ovo
export function syncEgg(e,petName){egg=e;name=petName||'';refresh();send().catch(()=>{})}
addEventListener('click',async ev=>{
  if(!ev.target.closest?.('[data-notify]'))return;
  const ok=await Notification.requestPermission();refresh();
  if(ok!=='granted')return alert('Para receber os avisos, permita as notificações nas configurações do navegador.');
  send().catch(()=>alert('Não consegui ligar os avisos agora. Tente de novo mais tarde.'));
});
refresh();
