import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {acabamento,E} from './camas.js';
// Casa 2x2 com profundidade: quarto e banheiro ao fundo, sala e cozinha na frente.
export const ROOMS={
 quarto:{n:'Quarto',i:'🛏️',x:-6,z:-5,floor:0x3a2f68,wall:0x4b3d86},
 banho:{n:'Banheiro',i:'🛁',x:6,z:-5,floor:0x1f5f70,wall:0x2b7a8c},
 sala:{n:'Sala',i:'🛋️',x:-6,z:5,floor:0x6b4a32,wall:0x39447e},
 cozinha:{n:'Cozinha',i:'🍽️',x:6,z:5,floor:0x8a8f9c,wall:0x7a5630}
};
export const roomAt=(x,z)=>x<0?(z<0?'quarto':'sala'):(z<0?'banho':'cozinha');
export const LIMIT={x:11.3,z0:-9.3,z1:9.3};
export const SPOTS={
 cama:{x:-9,z:-5.65,yaw:0,h:1.39,from:{x:-8.4,z:-3.7}}, // em cima da manta; sobe pelos pés da cama
 caminha:{id:'caminha',x:-4.4,z:-8.95,yaw:0,h:.53,from:{x:-4.4,z:-7.3}}, // só cabe um pet pequeno por vez
 pote:{x:7,z:4.6,yaw:0},
 banheira:{x:7.5,z:-6.3,yaw:0,h:.62,from:{x:4.4,z:-5.4}},
 bola:{x:-5,z:5.5,yaw:0},
 tapete:{x:-6,z:5,yaw:0},
 esconderijo:{x:10.3,z:8.4,yaw:2.4},
 canto:{x:-8.9,z:-1.2,yaw:-2.3}
};

// ---- navegação: grade + A* ----
const C=.5,W=48,D=40,blocked=new Uint8Array(W*D);
const cx=x=>Math.max(0,Math.min(W-1,Math.floor((x+12)/C))),cz=z=>Math.max(0,Math.min(D-1,Math.floor((z+10)/C)));
const px=i=>-12+(i+.5)*C,pz=j=>-10+(j+.5)*C;
function block(x,z,w,d,pad=.55){for(let j=0;j<D;j++)for(let i=0;i<W;i++)if(Math.abs(px(i)-x)<w/2+pad&&Math.abs(pz(j)-z)<d/2+pad)blocked[j*W+i]=1}
// enfeites sólidos entram e saem do mapa de caminhos conforme o que o jogador tem
let base=null,decoList=[],gatoList=[],camaList=[],movelList=[];
const remap=()=>{base??=blocked.slice();blocked.set(base);for(const[x,z,w,d]of[...decoList,...gatoList,...camaList,...movelList])block(x,z,w,d,.4)};
export const camaBlocks=(tem,pets=[])=>{camaList=[...(tem?[[-4.4,-9,1.85,1.48]]:[]),...pets];remap()};
// onde cabe uma cama de pet (largura w, fundo d): primeiro o quarto, depois a sala; devolve o centro ou null
const FIXOS=[[-9,-7.2,4.44,5.18],[-8.4,-3.7,1.4,1.4],[-6.05,-9.2,1.11,1.11],[-1.75,-9.05,2.96,1.48],[-4.4,-9,1.85,1.48],[-2.4,-2.7,1.7,1.7],
  [-10.92,4.5,1.85,4.07],[-7,3,2.22,1.14],[-2.02,.82,3.7,1.11],[-10.7,8.6,.7,.7],[-10.2,.95,2.96,1.48],[-9.25,2.2,1.25,1.25],[-.9,7.8,1.5,1.6],[-5,5.5,1,1],
  [-6,0,4,3],[-.4,-5,1.6,4],[-.4,5,1.6,4]]; // as três últimas deixam as portas livres
const AREAS=[{x0:-11.7,x1:-.5,z0:-9.6,z1:-.6,a:[-4,-6]},{x0:-11.7,x1:-.5,z0:.6,z1:9.8,a:[-4,6.8]}];
export function vagaCama(w,d,ocupadas){
  const usados=[...FIXOS,...decoList,...ocupadas],livre=(x,z)=>usados.every(([ux,uz,uw,ud])=>Math.abs(x-ux)>=(w+uw)/2+.1||Math.abs(z-uz)>=(d+ud)/2+.1);
  for(const A of AREAS){let m=null,best=1e9;
    for(let x=A.x0+w/2;x<=A.x1-w/2;x+=.25)for(let z=A.z0+d/2;z<=A.z1-d/2;z+=.25){const q=Math.hypot(x-A.a[0],z-A.a[1]);if(q<best&&livre(x,z)){best=q;m={x,z}}}
    if(m)return m}
  return null;
}
export const movelBlocks=list=>{movelList=list;remap()};
export function decoBlocks(list){decoList=list;remap()}
// lugares do gato: x,z = onde ele fica; h = altura; dx,dz = lado por onde chega
export const GATO={
  torre:{x:-.95,z:7.8,h:1.7,front:-1.75,dx:-1,dz:0},
  caixa:{x:-2.4,z:-2.7,h:0,front:-1.85,dx:0,dz:1},
  mesa:{x:-7,z:2.95,h:.74,front:3.57,dx:0,dz:1},
  sofa:{x:-10.55,z:5.3,h:.92,front:-9.99,dx:1,dz:0}
};
// torre de escalar com arranhador e caixa: só existem na casa de quem tem gato
export function catProps(group,on){
  gatoList=on?[[-.9,7.8,1.5,1.6],[-2.4,-2.7,1.7,1.7]]:[];remap();
  let G=group.getObjectByName('gato');if(G){G.visible=on;return}if(!on)return;
  G=new THREE.Group();G.name='gato';group.add(G);
  const S=(c,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:.7,emissive:e?c:0,emissiveIntensity:e});
  const b=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;G.add(o);return o};
  const dark=S(0x2a3358),lilas=S(0x6a5bd0),fofo=S(0xff8fc0),luz=S(0x35f3ff,1.2),sisal=S(0xd9b27a),corda=S(0xb98f55);
  // a torre é montada olhando para +z e girada para a sala
  const T={x:0,z:0,front:.8},casa=G,torre=new THREE.Group();torre.position.set(GATO.torre.x,0,GATO.torre.z);torre.rotation.y=-Math.PI/2;casa.add(torre);G=torre;
  b(1.7,.12,1.6,dark,T.x,.06,T.z+.05);
  b(.95,1.5,.14,sisal,T.x,.85,T.front-.07);for(let i=0;i<9;i++)b(.99,.05,.18,corda,T.x,.24+i*.15,T.front-.07);
  for(const x of[-.62,.62]){b(.14,1.55,.14,dark,T.x+x,.85,T.z-.55);b(.05,1.2,.05,luz,T.x+x,.85,T.z-.47)}
  b(1.6,.14,1.5,lilas,T.x,1.6,T.z+.05);b(1.4,.05,1.3,fofo,T.x,1.68,T.z+.05);
  for(const x of[-.8,.8])b(.08,.26,1.5,dark,T.x+x,1.68,T.z+.05);b(1.68,.26,.08,dark,T.x,1.68,T.z-.7);b(1.6,.04,.04,luz,T.x,1.6,T.front-.02);
  G=casa;
  const C=GATO.caixa,pap=S(0xc58d4e),fita=S(0xf5ad17,.25),abas=S(0xa87339);
  b(1.7,.05,1.7,pap,C.x,.04,C.z);
  for(const s of[-1,1]){b(1.7,.42,.06,pap,C.x,.25,C.z+s*.85);b(.06,.42,1.7,pap,C.x+s*.85,.25,C.z);b(.3,.43,.07,fita,C.x,.25,C.z+s*.851);
    const a=b(.06,.5,1.6,abas,C.x+s*1.02,.3,C.z);a.rotation.z=-s*.9}
}
export const isFree=(x,z)=>Math.abs(x)<=LIMIT.x&&z>=LIMIT.z0&&z<=LIMIT.z1&&!blocked[cz(z)*W+cx(x)];
export function nearestFree(x,z){
  if(isFree(x,z))return {x,z};
  for(let r=.5;r<7;r+=.5)for(let a=0;a<16;a++){const q={x:x+Math.cos(a*.3927)*r,z:z+Math.sin(a*.3927)*r};if(isFree(q.x,q.z))return q}
  return {x:-6,z:5};
}
const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.25);for(let k=1;k<n;k++)if(!isFree(a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n))return false;return true};
export function findPath(from,to){
  const a=nearestFree(from.x,from.z),g=nearestFree(to.x,to.z);
  if(clear(a,g))return [g];
  const s=cz(a.z)*W+cx(a.x),t=cz(g.z)*W+cx(g.x),cost=new Float32Array(W*D).fill(1e9),prev=new Int32Array(W*D).fill(-1),open=[[0,s]];cost[s]=0;
  while(open.length){
    let m=0;for(let k=1;k<open.length;k++)if(open[k][0]<open[m][0])m=k;
    const n=open.splice(m,1)[0][1];if(n===t)break;
    const i=n%W,j=n/W|0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
      const u=i+di,v=j+dj;if((!di&&!dj)||u<0||v<0||u>=W||v>=D||blocked[v*W+u])continue;
      if(di&&dj&&(blocked[j*W+u]||blocked[v*W+i]))continue;
      const q=v*W+u,c=cost[n]+Math.hypot(di,dj);
      if(c<cost[q]){cost[q]=c;prev[q]=n;open.push([c+Math.hypot(u-t%W,v-(t/W|0)),q])}
    }
  }
  const pts=[g];for(let n=prev[t];n>=0&&n!==s;n=prev[n])pts.unshift({x:px(n%W),z:pz(n/W|0)});
  const out=[];let last=a;
  for(let k=0;k<pts.length;){let far=k;for(let m=pts.length-1;m>k;m--)if(clear(last,pts[m])){far=m;break}out.push(last=pts[far]);k=far+1}
  return out;
}

export function buildHouse(scene){
  const H=new THREE.Group();scene.add(H);
  const M={};const mat=(c,o)=>o?new THREE.MeshStandardMaterial({color:c,roughness:.75,...o}):(M[c]??=new THREE.MeshStandardMaterial({color:c,roughness:.75}));
  const glow=c=>mat(c,{emissive:c,emissiveIntensity:1.1});
  const add=(g,m,x,y,z,p=H)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;p.add(o);return o};
  const bx=(w,h,d,c,x,y,z,p,m)=>{const o=add(new THREE.BoxGeometry(w,h,d),m||mat(c),x,y,z,p);o.castShadow=true;return o};
  const cy=(a,b,h,c,x,y,z,m,n=24)=>{const o=add(new THREE.CylinderGeometry(a,b,h,n),m||mat(c),x,y,z);o.castShadow=true;return o};
  // móvel: caixa visível que também bloqueia o caminho
  const solid=(w,h,d,c,x,z,y=h/2)=>{block(x,z,w,d);return bx(w,h,d,c,x,y,z)};
  // pisos e paredes externas
  for(const r of Object.values(ROOMS)){
    const f=add(new THREE.PlaneGeometry(12,10),mat(r.floor),r.x,.01,r.z);f.rotation.x=-Math.PI/2;
    for(let k=-4;k<=4;k+=2){const l=add(new THREE.PlaneGeometry(.05,10),mat(0x000000,{transparent:true,opacity:.18}),r.x+k,.02,r.z);l.rotation.x=-Math.PI/2}
  }
  for(const k of ['quarto','banho'])bx(12,7,.3,ROOMS[k].wall,ROOMS[k].x,3.5,-10.15);
  for(const k in ROOMS){const r=ROOMS[k];bx(.3,r.z<0?7:4,10,r.wall,r.x<0?-12.15:12.15,r.z<0?3.5:2,r.z)}
  // paredes internas com portas
  const wallM=mat(0xd9dcef,{transparent:true});
  const mid=new THREE.Group();H.add(mid); // parede entre fundos e frente: abaixa quando atrapalha
  for(const [x0,x1] of [[-12,-8],[-4,4],[8,12]]){bx(x1-x0,4,.3,0,(x0+x1)/2,2,0,mid,wallM);block((x0+x1)/2,0,x1-x0,.3,.45)}
  for(const [z0,z1] of [[-10,-6.8],[-3.2,3.2],[6.8,10]]){bx(.3,1.6,z1-z0,0xd9dcef,0,.8,(z0+z1)/2,mid);block(0,(z0+z1)/2,.3,z1-z0,.45)}
  for(const [x,z] of [[-8,0],[-4,0],[4,0],[8,0],[0,-6.8],[0,-3.2],[0,3.2],[0,6.8]])mid.add(cy(.22,.22,x?4.2:1.9,0xf5ad17,x,x?2.1:.95,z));
  // ---- quarto ----
  // cama de casal, mesa de cabeceira, guarda-roupa e escrivaninha vêm do quarto.glb; a caminha é comprada no petshop
  const [camaP,criadoP,roupaP]=[[-9,-7.2],[-6.05,-9.2],[-1.75,-9.05]];
  block(...camaP,6*E,7*E);block(...criadoP,1.5*E,1.5*E);block(...roupaP,4*E,2*E);
  const rg=add(new THREE.CircleGeometry(2.3,32),mat(0xc86fb0),-5,.04,-3.6);rg.rotation.x=-Math.PI/2;
  for(let i=0;i<22;i++)add(new THREE.OctahedronGeometry(.09),glow(0xfff2b0),-11+Math.random()*10,3+Math.random()*3.6,-9.95);
  // ---- banheiro ----
  const tubM=mat(0xf2f6ff,{roughness:.25,side:THREE.DoubleSide});
  add(new THREE.CylinderGeometry(2.1,1.8,1.3,40,1,true),tubM,7.5,.65,-6.3);
  const lip=add(new THREE.TorusGeometry(2.1,.14,10,48),tubM,7.5,1.3,-6.3);lip.rotation.x=Math.PI/2;
  const water=add(new THREE.CircleGeometry(1.95,32),mat(0x5fd8ff,{transparent:true,opacity:.55}),7.5,.75,-6.3);water.rotation.x=-Math.PI/2;
  block(7.5,-6.3,4.2,4.2,.1);
  for(let y=1.2;y<6.8;y+=1.2)bx(12,.05,.05,0x8fe0f0,6,y,-9.98);
  // ---- sala ----
  // móveis modelados no Blender (moveis.glb, 1 unidade = 1 stud): sofá, mesa de centro, rack com TV e luminária
  const [sofaP,mesaP,rackP,lampP,escP]=[[-10.92,4.5],[-7,3],[-2.02,.82],[-10.7,8.6],[-10.2,.95]];
  block(...escP,4*E,2*E);
  block(...sofaP,2.5*E,5.5*E);block(...mesaP,3*E,1.54*E);block(...rackP,5*E,1.5*E);block(...lampP,.7,.7);
  const rug=add(new THREE.CircleGeometry(2.8,40),mat(0x2f8f9e),-5.5,.04,5.5);rug.rotation.x=-Math.PI/2;
  // ---- cozinha ----
  // pote, bola
  const bowl=new THREE.Group();bowl.position.set(7,0,6);H.add(bowl);
  add(new THREE.CylinderGeometry(.55,.42,.3,20),mat(0xf5ad17),0,.15,0,bowl);
  const kib=new THREE.Group();bowl.add(kib);const kibM=glow(0x35c8d8).clone();
  for(let i=0;i<14;i++)add(new THREE.DodecahedronGeometry(.11),kibM,Math.cos(i*2.4)*(i%5)*.09,.34+(i%3)*.05,Math.sin(i*2.4)*(i%5)*.09,kib);
  const ball=add(new THREE.IcosahedronGeometry(.35,1),mat(0xf5ad17,{flatShading:true}),-3.5,.35,6.5);ball.castShadow=true;
  // móveis da frente encostados na divisa: também abaixam para mostrar os fundos
  const front=new THREE.Group();H.add(front);
  for(const o of [...H.children])if(o.isMesh&&o!==ball&&o.geometry.type!=='PlaneGeometry'&&o.position.z>-.5&&o.position.z<3.6&&Math.abs(o.position.x)<12)front.add(o);
  // o sofá e a luminária ficam no grupo fixo; mesa e rack abaixam junto com a divisa quando a câmera olha os fundos
  const sala=new THREE.Group();H.add(sala);
  // originais por lugar, para a loja de móveis poder trocar cada um
  const orig={},LUGAR={Sofa_2Lugares:'sofa',Luminaria_Chao:'lamp',Mesa_Centro:'mesa',Rack_TV:'rack',Televisao:'tv',Cama_Casal:'cama',Mesa_Cabeceira:'criado',Guarda_Roupa:'roupa',Escrivaninha:'esc'};
  let pronto=null;
  const carrega=(arq,lista)=>{for(const [n,onde,p,,giro=0] of lista)orig[LUGAR[n]]={onde,p,giro,o:null};new GLTFLoader().load(arq,({scene:g})=>{acabamento(g);
    for(const [n,onde,[x,z],y=0,giro=0] of lista){const o=g.getObjectByName(n+'_Raiz');o.position.set(x,y,z);o.rotation.set(0,giro,0);o.scale.setScalar(E);onde.add(o);orig[LUGAR[n]].o=o}
    pronto?.();
  },undefined,e=>console.warn('móveis não carregaram',arq,e))};
  carrega('moveis.glb',[['Sofa_2Lugares',sala,sofaP,0,Math.PI/2],['Luminaria_Chao',sala,lampP],['Mesa_Centro',sala,mesaP],['Rack_TV',front,rackP],['Televisao',front,rackP,1.36*E]]);
  carrega('quarto.glb',[['Cama_Casal',sala,camaP],['Mesa_Cabeceira',sala,criadoP],['Guarda_Roupa',sala,roupaP],['Escrivaninha',sala,escP]]);
  // cozinha e banheiro (mv_s.glb): [lugar, grupo, x, z, giro, largura, fundo ocupados]
  const D=-Math.PI/2,EXTRA=[['geladeira',front,11.1,1.5,D,1.4,1.7],['fogao',front,11.1,3.6,D,1.5,1.7],['pia',sala,11.1,6.2,D,1.5,3.1],['armario',sala,11.22,6.2,D],['jantar',sala,4,7.5,0,3.4,2.8],
    ['piab',sala,2.4,-9.3,0,2.4,1.4],['espelho',sala,2.4,-9.65,0],['vaso',sala,10.85,-2.2,D,1.7,1.3],['box',sala,10.5,-8.7,0,2.4,2.4],['chuveiro',sala,4.9,-9.3,0,1.1,1.4]];
  for(const [k,onde,x,z,giro,w,d] of EXTRA){orig[k]={onde,p:[x,z],giro,o:null};if(w)block(x,z,w,d,.45)}
  new GLTFLoader().load('mv_s.glb',({scene:g})=>{acabamento(g);
    for(const [k,onde,x,z,giro] of EXTRA){const n=g.getObjectByName(k);if(!n)continue;const o=new THREE.Group();o.add(n);o.position.set(x,0,z);o.rotation.y=giro;o.scale.setScalar(E);onde.add(o);orig[k].o=o}
    pronto?.();
  },undefined,e=>console.warn('cozinha e banheiro não carregaram',e));
  return {group:H,ball,kib,kibM,mid,orig,sala,aoCarregar:f=>{pronto=f},
    // z do foco da câmera
    update(z,dt){const back=z<-.5,k=Math.min(1,dt*5);mid.scale.y+=((back?.12:1)-mid.scale.y)*k;front.scale.y+=((back?.25:1)-front.scale.y)*k}};
}
