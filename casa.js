import {alturaRack,telaTV} from './moveis.js';
import * as THREE from 'three';
import {nearestFree} from './house.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {AQUATICOS,E} from './camas.js';
import {falta,marca} from './interacoes.js';
// Objetos funcionais da casa. Para criar outro, basta mais uma entrada aqui (e a recarga em REGRAS, no interacoes.js).
//  modelo: lugar do móvel na casa (vale o original ou o da Narabras) ou os enfeites que servem
//  comodo: onde fica (no futuro: quintal, oficina). area: caixa que responde ao toque. vagas: pontos de uso
//  pode(especie): espécies compatíveis. jeito(life): texto e animação, só com clipes que o pet já tem
//  efeito: necessidades por segundo de uso, só fora da recarga. junto: soma na amizade se terminar acompanhado
const SOFA={x:-10.72,z:4.5,h:.87},TV={x:-2.02,z:.82};
// controle remoto no tapete, virado para a TV (controle.glb, modelado no Blender)
const CONTROLE={x:-3.8,z:3.8};
let ligou=false,ligada=false,controle=null;
function poeControle(house){controle=true;new GLTFLoader().load('controle.glb',({scene:g})=>{g.name='controle_tv';g.position.set(CONTROLE.x,.05,CONTROLE.z);g.scale.setScalar(.75);
  g.rotation.y=Math.atan2(CONTROLE.x-TV.x,CONTROLE.z-TV.z); // a frente do modelo é -z
  g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});house.group.add(g)},undefined,()=>{controle=null})}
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
  const acao={...j,casa:id,spot,sec:o.sec,quieto:id==='sofa',
    onBegin(){vale=!falta(s,'casa_'+id);if(vale)marca(s,'casa_'+id);v.h.fx(id==='tv'?'note':'heart')},
    onTick(dt){t+=dt;if(vale)for(const k in ef)s[k]=Math.max(0,Math.min(100,s[k]+ef[k]*dt))},
    onEnd(){if(t<o.sec*.6)return;v.h.usou(id,o.n);
      if(o.junto){const c=v.h.others().find(q=>q.life.act?.casa===id&&q.life.act.phase==='do');if(c)v.h.laco(c,id==='sofa'?'descansa':'junto')}}}
  if(id!=='tv'||ligada)return acao;
  // TV desligada: o pet vai até o controle, aperta o botão e só então vai assistir
  const dx=TV.x-CONTROLE.x,dz=TV.z-CONTROLE.z,d=Math.hypot(dx,dz),r=.45+v.a.k*.5;
  return {casa:'tv',ligando:true,label:'ligando a TV',perform:v.kind==='cat'?'paw':'eat',sec:2.2,
    spot:{...nearestFree(CONTROLE.x-dx/d*r,CONTROLE.z-dz/d*r),yaw:Math.atan2(dx,dz),id:spot.id},
    onEnd(){ligou=true;v.h.fx('note');v.start({...acao,id:this.id,player:this.player})}};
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
// TV zumbi: os dentes fazem parte da mesma malha das luzes laterais; devolve a malha sem eles
function semDentes(g){const n=g.index?g.toNonIndexed():g.clone(),p=n.attributes.position,fica=[];
  for(let i=0;i<p.count;i+=3){const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3;
    if(!(Math.abs(x)<.75&&y>.74&&y<1.15))fica.push(i,i+1,i+2)}
  n.setIndex(fica);return n}
// desenhos da TV: tv-1..4.webp, cada um com 12 quadros de 320x174 (mesma proporção da tela) (3 colunas x 4 linhas), QUADRO segundos cada
const QUADRO=4,DURA=12*QUADRO
const EPISODIOS=[],ep=i=>EPISODIOS[i]??=Object.assign(new Image(),{src:`tv-${i+1}.webp`});
let canal=Math.random()*4|0;
export function passoTV(house,residents,save,dt){
  const vendo=residents.some(r=>r.life?.act?.casa==='tv'&&!r.life.act.ligando&&r.life.act.phase==='do');
  // ligada, a TV vai até o fim do desenho, mesmo que o pet saia antes
  const on=vendo||ligou||!!(tela?.on&&tela.n<DURA);
  ligou=false;ligada=on;
  if(!controle)poeControle(house);
  if(!tela){if(!on)return;const c=document.createElement('canvas');c.width=320;c.height=174;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    tela={x:c.getContext('2d'),t,n:0,on:false,m:new THREE.Mesh(new THREE.PlaneGeometry(3.34*E,1.82*E),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}))};house.orig.tv.onde.add(tela.m)}
  tela.m.visible=on;
  if(on&&!tela.on){canal=(canal+1)%4;tela.n=0;tela.q=-1} // ligou de novo: próximo desenho, do começo
  tela.on=on;
  const z=save.mov?.tv==='mv_z_tv'&&save.inv.includes('mv_z_tv');
  // TV zumbi ligada: os olhos e os dentes saem para o desenho aparecer; desligada, voltam
  const rosto=house.orig.tv.onde.getObjectByName?.('horror_tv_olhar');if(rosto)rosto.visible=!on;
  const luzes=house.orig.tv.onde.getObjectByName?.('horror_tv__HR_Emissao');
  if(luzes){luzes.userData.com??=luzes.geometry;luzes.userData.sem??=semDentes(luzes.userData.com);luzes.geometry=on?luzes.userData.sem:luzes.userData.com}
  if(!on)return;
  const T=telaTV||[0,z?1.295:1.238,z?.078:.075,z?3.12:3.34,z?1.70:1.82]; // cada tela tem seu tamanho
  tela.m.position.set(TV.x+T[0]*E,alturaRack+(T[1]+.02)*E,TV.z+T[2]*E);tela.m.scale.set(T[3]/3.34,T[4]/1.82,1);
  tela.n+=dt;
  const im=ep(canal);if(!im.complete||!im.naturalWidth)return;
  if(tela.n>=DURA){if(vendo){canal=(canal+1)%4;tela.n=0}return} // ainda assistindo: próximo desenho; senão desliga
  const passo=tela.n*10|0;if(passo===tela.q)return;tela.q=passo;
  const x=tela.x,q=tela.n/QUADRO|0,f=Math.min(1,(tela.n%QUADRO)/.6),quadro=i=>x.drawImage(im,(i%3)*320,(i/3|0)*174,320,174,0,0,320,174);
  x.globalAlpha=1;quadro(f<1&&q>0?(q+11)%12:q);if(f<1){x.globalAlpha=f;quadro(q);x.globalAlpha=1} // troca suave
  tela.t.needsUpdate=true;
}
