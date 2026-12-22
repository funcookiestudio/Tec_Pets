// Jogo e servidor de avisos do Tec Pets: guarda os horários de cada aparelho e envia um Web Push sem conteúdo.
// As chaves VAPID são geradas aqui na primeira execução; não há segredo para configurar.
import {DurableObject} from 'cloudflare:workers';
const HOSTS=/(^|\.)(fcm\.googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const text=s=>new TextEncoder().encode(s);

export class Push extends DurableObject{
  // ---- instância "vapid" ----
  async keys(){
    let k=await this.ctx.storage.get('keys');
    if(!k){
      const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
      k={pub:b64(await crypto.subtle.exportKey('raw',pair.publicKey)),jwk:await crypto.subtle.exportKey('jwk',pair.privateKey)};
      await this.ctx.storage.put('keys',k);
    }
    return k;
  }
  // ---- uma instância por aparelho ----
  async schedule(endpoint,times){
    if(!times.length){await this.ctx.storage.deleteAlarm();await this.ctx.storage.deleteAll();return}
    await this.ctx.storage.put({endpoint,times});await this.ctx.storage.setAlarm(times[0]);
  }
  async alarm(){
    const endpoint=await this.ctx.storage.get('endpoint');let times=await this.ctx.storage.get('times')||[];
    if(!endpoint)return;
    const keys=await this.env.PUSH.get(this.env.PUSH.idFromName('vapid')).keys();
    const head=b64(text(JSON.stringify({typ:'JWT',alg:'ES256'})));
    const body=b64(text(JSON.stringify({aud:new URL(endpoint).origin,exp:Math.floor(Date.now()/1000)+43200,sub:this.env.ORIGIN})));
    const key=await crypto.subtle.importKey('jwk',keys.jwk,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
    const sig=b64(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,text(head+'.'+body)));
    const res=await fetch(endpoint,{method:'POST',headers:{TTL:'86400',Urgency:'high',Authorization:`vapid t=${head}.${body}.${sig}, k=${keys.pub}`}});
    times=times.filter(t=>t>Date.now()+1000);
    if(res.status===404||res.status===410||!times.length)return this.ctx.storage.deleteAll();
    await this.ctx.storage.put('times',times);await this.ctx.storage.setAlarm(times[0]);
  }
}

export default{
  async fetch(req,env){
    const url=new URL(req.url),from=req.headers.get('Origin'),ok=from===env.ORIGIN||from===url.origin; // GitHub Pages ou este próprio endereço
    const cors={'Access-Control-Allow-Origin':ok?from:env.ORIGIN,'Vary':'Origin','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'GET,POST'};
    const reply=(body,status=200)=>new Response(body,{status,headers:cors});
    if(req.method==='OPTIONS')return reply(null,204);
    if(url.pathname==='/key')return reply((await env.PUSH.get(env.PUSH.idFromName('vapid')).keys()).pub);
    if(url.pathname==='/schedule'&&req.method==='POST'){
      if(!ok)return reply('origem não permitida',403);
      let data,target;
      try{const raw=await req.text();if(raw.length>2000)throw 0;data=JSON.parse(raw);target=new URL(data.endpoint)}catch{return reply('pedido inválido',400)}
      if(target.protocol!=='https:'||!HOSTS.test(target.hostname)||!Array.isArray(data.times))return reply('pedido inválido',400);
      const now=Date.now(),times=data.times.filter(t=>Number.isFinite(t)&&t>now&&t<now+80*864e5).sort((a,b)=>a-b).slice(0,10);
      const id=b64(await crypto.subtle.digest('SHA-256',text(data.endpoint)));
      await env.PUSH.get(env.PUSH.idFromName(id)).schedule(data.endpoint,times);
      return reply('ok');
    }
    if(url.pathname==='/')return env.ASSETS.fetch(new Request(url.origin+'/index.html',req));
    return reply('não encontrado',404);
  }
};
