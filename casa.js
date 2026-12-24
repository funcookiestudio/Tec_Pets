import * as THREE from 'three';
import {nearestFree} from './house.js';
import {AQUATICOS,E} from './camas.js';
import {falta,marca} from './interacoes.js';
// Objetos funcionais da casa. Para criar outro, basta mais uma entrada aqui (e a recarga em REGRAS, no interacoes.js).
//  modelo: lugar do móvel na casa (vale o original ou o da Narabras) ou os enfeites que servem
//  comodo: onde fica (no futuro: quintal, oficina). area: caixa que responde ao toque. vagas: pontos de uso
//  pode(especie): espécies compatíveis. jeito(life): texto e animação, só com clipes que o pet já tem
//  efeito: necessidades por segundo de uso, só fora da recarga. junto: soma na amizade se terminar acompanhado
const SOFA={x:-10.72,z:4.5,h:.87},TV={x:-2.02,z:.82};
const olha=(x,z,p)=>({...p,yaw:Math.atan2(x-p.x,z-p.z)});
export const CASA={
  sofa:{n:'Sofá',i:'🛋️',modelo:'sofa',comodo:'sala',d:'Descansa e recupera energia.',area:()=>[-10.9,4.5,2.1,4.3,1.75],sec:14,efeito:{energy:1.1,love:.25},junto:true,w:1.1,cd:100,tipo:['calma'],quer:s=>s.energy<80?1.5:.5,
    pode:k=>!AQUATICOS.has(k),nao:'Prefere água',
    vagas:()=>[-1,1].map((l,i)=>{const z=SOFA.z+l*.98;return {id:'sofa'+i,x:SOFA.x,z,yaw:Math.PI/2,h:SOFA.h,from:nearestFree(-8.9,z+l*.5)}}),
    jeito:v=>({label:v.s.energy<45?'cochilando no sofá':'descansando no sofá',perform:v.kind==='cat'?(v.s.energy<45?'curl':'lie'):v.s.energy<45?'sleep':'sofa',hop:true})},
  tv:{n:'TV',i:'📺',modelo:'tv',comodo:'sala',d:'Assiste a um desenho e se diverte.',area:()=>[-2.02,.82,3.7,1.3,2.6],sec:12,efeito:{fun:1.2,energy:.1},junto:true,w:1.1,cd:100,tipo:['objeto','calma'],quer:s=>s.fun<80?1.5:.5,
    pode:()=>true,
    vagas:()=>[[-2.7,4],[-1.35,4.5],[-4.1,4.7],[-3,5.6]].map(([x,z],i)=>({id:'tv'+i,...olha(TV.x,TV.z,nearestFree(x,z))})),
    jeito:v=>({label:'assistindo TV',perform:'tv'})},
  planta:{n:'Planta',i:'🪴',modelo:['planta','aliena'],comodo:'sala',d:'Cheira, investiga e se acalma.',area:q=>q&&[q.x,q.z,1.2,1.2,1.7+(q.y||0)],sec:7,efeito:{fun:.9,love:.4},w:.9,cd:90,tipo:['objeto'],quer:()=>1,
    pode:()=>true,falta:'Falta a planta',
    vagas:v=>v.h.enfeites().filter(e=>CASA.planta.modelo.includes(e.id)).flatMap(e=>[0,-1.1,1.1].map((dx,i)=>({id:e.id+i,...olha(e.x,e.z,nearestFree(e.x+dx,e.z+(e.z>8?-1:1)*(1+v.a.k)))}))),
    jeito:v=>v.kind==='bee'?{label:'colhendo néctar',perform:'=Antennae',efeito:{food:1.1,fun:.9}}:['rabbit','hamster','pony'].includes(v.kind)?{label:'beliscando uma folhinha',perform:'eat',efeito:{food:.8,fun:.6}}:{label:'cheirando a planta',perform:'planta'}}
};
const ICONE={food:'🍖',energy:'⚡',fun:'🎾',clean:'🫧',love:'💙'};
const efeitoDe=(id,v)=>({...CASA[id].efeito,...(CASA[id].jeito(v).efeito&&{love:0,...CASA[id].jeito(v).efeito})});
export const resumo=(id,v)=>Object.entries(efeitoDe(id,v)).map(([k,x])=>[k,Math.round(x*CASA[id].sec)]).filter(x=>x[1]>1).map(([k,x])=>ICONE[k]+'+'+x).join(' ');
const usada=(v,q)=>v.h.others().some(o=>[o.life.act,...o.life.queue].some(a=>a?.casa&&a.spot?.id===q.id));
// lugar livre mais perto; pet grande não divide o sofá
function vaga(id,v){
  const L=CASA[id].vagas(v);if(!L.length)return null;const livres=L.filter(q=>!usada(v,q)),grande=o=>o.a.k>.62;
  if(id==='sofa'&&livres.length<L.length&&(grande(v)||v.h.others().some(o=>o.life.act?.casa==='sofa'&&grande(o.life))))return null;
  return livres.sort((a,b)=>Math.hypot(a.x-v.a.x,a.z-v.a.z)-Math.hypot(b.x-v.a.x,b.z-v.a.z))[0]||null}
// por que não dá agora; '' = pode
export function impede(id,v){const o=CASA[id];
  if(!o.pode(v.kind))return o.nao;if(!o.vagas(v).length)return o.falta||'Não tem na casa';
  if(!vaga(id,v))return 'Ocupado';return ''}
// monta a atividade para o Life; devolve null se não der
export function usar(id,v){
  const o=CASA[id];if(!o.pode(v.kind))return null;const spot=vaga(id,v);if(!spot)return null;
  const j=o.jeito(v),ef=efeitoDe(id,v),s=v.s;let vale=false,t=0;
  return {...j,casa:id,spot,sec:o.sec,quieto:id==='sofa',
    onBegin(){vale=!falta(s,'casa_'+id);if(vale)marca(s,'casa_'+id);v.h.fx(id==='tv'?'note':'heart')},
    onTick(dt){t+=dt;if(vale)for(const k in ef)s[k]=Math.max(0,Math.min(100,s[k]+ef[k]*dt))},
    onEnd(){if(t<o.sec*.6)return;v.h.usou(id,o.n);
      if(o.junto){const c=v.h.others().find(q=>q.life.act?.casa===id&&q.life.act.phase==='do');if(c)v.h.laco(c,id==='sofa'?'descansa':'junto')}}}
}
// vontade própria: entra na decisão com o peso das necessidades, dos traços e do humor
export const vontades=v=>Object.entries(CASA).filter(([id,o])=>o.pode(v.kind)&&!falta(v.s,'casa_'+id)).map(([id,o])=>['casa_'+id,o.w*o.quer(v.s)*(v.s.pref===id?1.7:1),o.cd,()=>usar(id,v),o.tipo]);
// qual objeto foi tocado
export function tocado(ray,enfeites,alvo){
  let id=null,d=1e9;const b=new THREE.Box3(),p=new THREE.Vector3();
  const testa=(k,a)=>{if(!a)return;const [x,z,w,q,h]=a;b.min.set(x-w/2,0,z-q/2);b.max.set(x+w/2,h,z+q/2);if(ray.intersectBox(b,p)&&p.distanceTo(ray.origin)<d){d=p.distanceTo(ray.origin);id=k;alvo?.copy(p)}};
  for(const [k,o] of Object.entries(CASA)){if(Array.isArray(o.modelo))for(const e of enfeites.filter(e=>o.modelo.includes(e.id)))testa(k,o.area(e));else testa(k,o.area())}
  return id&&{id,d};
}
// ----- a TV liga quando alguém está assistindo -----
let tela=null;
export function passoTV(house,residents,save,dt){
  const on=residents.some(r=>r.life?.act?.casa==='tv'&&r.life.act.phase==='do');
  if(!tela){if(!on)return;const c=document.createElement('canvas');c.width=160;c.height=84;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    tela={x:c.getContext('2d'),t,n:0,m:new THREE.Mesh(new THREE.PlaneGeometry(3.12*E,1.62*E),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}))};house.orig.tv.onde.add(tela.m)}
  tela.m.visible=on;if(!on)return;
  // a TV zumbi continua com a própria cara: a imagem só ilumina por cima
  const z=save.mov?.tv==='mv_z_tv'&&save.inv.includes('mv_z_tv'),m=tela.m.material;m.opacity=z?.45:1;m.blending=z?THREE.AdditiveBlending:THREE.NormalBlending;tela.m.position.set(TV.x,(1.38+1.335)*E,TV.z+(z?.13:.075)*E);
  const antes=tela.n;tela.n+=dt;if((antes*10|0)===(tela.n*10|0))return;
  const x=tela.x,n=tela.n,g=x.createLinearGradient(0,0,0,84);g.addColorStop(0,'#2a2f7a');g.addColorStop(1,'#35c8d8');x.fillStyle=g;x.fillRect(0,0,160,84);
  x.fillStyle='#fff3b0';for(let i=0;i<9;i++)x.fillRect((i*37+n*-14%160+320)%160,(i*23)%44+4,2,2);
  x.fillStyle='#1f7a5a';x.fillRect(0,66,160,18);x.fillStyle='#2fa877';for(let i=0;i<6;i++)x.fillRect((i*32-n*30%32+192)%192-16,66,12,3);
  const y=50-Math.abs(Math.sin(n*4))*22;x.fillStyle='#f5ad17';x.beginPath();x.arc(58,y,12,0,7);x.fill();x.fillStyle='#12162e';x.fillRect(51,y-5,15,8);x.fillStyle='#35f3ff';x.fillRect(53,y-3,4,4);x.fillRect(60,y-3,4,4);
  const w=112+Math.sin(n*2)*16;x.fillStyle='#ff4f8b';x.beginPath();x.arc(w,54,6,0,7);x.fill();
  tela.t.needsUpdate=true;
}
