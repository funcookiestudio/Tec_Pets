import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {ITEMS} from './shop.js';
// Camas compradas no petshop: a caminha (lugar fixo no quarto) e os aquários, que o jogador põe em cima dos móveis.
// a luz do jogo é mais forte que a do estúdio: compensa as cores para a madeira e o cinza não lavarem
const TOM={MAT_MadeiraClara:0xb98a62,MAT_MadeiraQuente:0xc07f48,MAT_CinzaClaro:0xa8a2a6,MAT_Estofado:0x8f888d,MAT_EstofadoFrio:0x8a8792,MAT_PortaClara:0xae9c8c,MAT_Cupula:0xe0c593,MAT_Tecido:0xc2bec4,MAT_Manta:0x2b6596};
export function acabamento(g){
  const feitos=new Set();
  g.traverse(o=>{if(!o.isMesh)return;const m=o.material,vidro=/Glass/.test(m.name),agua=/Water/.test(m.name);o.castShadow=o.receiveShadow=!vidro&&!agua;
    // água antes do vidro, e um pouco mais transparente, para o pet aparecer lá dentro
    if(agua)o.renderOrder=2;if(vidro)o.renderOrder=3;
    if(feitos.has(m))return;feitos.add(m);m.side=THREE.FrontSide;if(TOM[m.name])m.color.set(TOM[m.name]);
    if(agua){m.opacity=.36;m.transparent=true;m.depthWrite=false}
    if(vidro){m.transparent=true;m.depthWrite=false}
    if(m.name==='MAT_Cupula'){m.emissive.set(0xffc878);m.emissiveIntensity=.35}
    if(m.name==='MAT_Ciano'||m.name==='MAT_Emission_Cyan'){m.color.set(0x0a5f6b);m.emissive.set(0x18dcf0);m.emissiveIntensity=1}});
  return g;
}
export const E=.74,AQ=.95; // escala dos móveis e dos aquários na casa
const ARQ={caminha:'caminha.glb',aqua1:'aqua1.glb',aqua2:'aqua2.glb',aqua3:'aqua3.glb',aqua4:'aqua4.glb',aqua5:'aqua5.glb'},prontos={};
// camas por espécie: w,d = tamanho na casa; px,h,pz = onde o pet dorme, a partir do centro da cama
export const CAMAS={
  cm_osso:{f:'03_osso',sp:'dog',w:3.5,d:2.1,px:0,h:0.66,pz:0,n:'Cama Osso',i:'🦴'},
  cm_piloto:{f:'01_piloto',sp:'dog',w:3.5,d:3.0,px:0,h:0.65,pz:-0.03,n:'Cesto Patinha',i:'🐾'},
  cm_gato3:{f:'05_gato3',sp:'cat',w:2.51,d:2.48,px:0.0,h:0.35,pz:0.0,n:'Ninho Redondo',i:'⭕'},
  cm_gato4:{f:'04_gato4',sp:'cat',w:2.51,d:1.81,px:0,h:0.44,pz:0,n:'Caixa Conforto',i:'📦'},
  cm_coelho2:{f:'06_coelho2',sp:'rabbit',w:2.13,d:2.13,px:0,h:0.27,pz:0,n:'Ninho de Palha',i:'🌾'},
  cm_coelho5:{f:'08_coelho5',sp:'rabbit',w:2.13,d:1.59,px:-0.01,h:0.35,pz:0.04,n:'Cama Orelhinhas',i:'🐰'},
  cm_hamster3:{f:'09_hamster3',sp:'hamster',w:2.41,d:1.51,px:0.0,h:0.27,pz:-0.02,n:'Tubo de Dormir',i:'🧪'},
  cm_hamster4:{f:'10_hamster4',sp:'hamster',w:2.13,d:1.45,px:0,h:0.29,pz:0,n:'Ninho de Feno',i:'🌾'},
  cm_ponei1:{f:'11_ponei1',sp:'pony',w:3.95,d:3.77,px:0.09,h:0.23,pz:0.29,n:'Baia de Feno',i:'🌾'},
  cm_ponei3:{f:'12_ponei3',sp:'pony',w:4.38,d:3.37,px:-0.94,h:0.19,pz:-0.03,rot:Math.PI/2,n:'Celeiro',i:'🏚️'},
  cm_calopsita1:{f:'13_calopsita1',sp:'cockatiel',w:2.89,d:2.4,px:0.51,h:1.52,pz:0.06,n:'Árvore Poleiro',i:'🌳'},
  cm_calopsita4:{f:'14_calopsita4',sp:'cockatiel',w:2.67,d:2.64,px:0,h:1.29,pz:0,n:'Gaiola Poleiro',i:'🪺'},
  cm_calopsita5:{f:'15_calopsita5',sp:'cockatiel',w:2.14,d:2.08,px:0.01,h:0.37,pz:0.26,n:'Cabana Suspensa',i:'⛺'},
  cm_periquito4:{f:'16_periquito4',sp:'budgie',w:2.79,d:3.36,px:0,h:0.96,pz:-0.02,n:'Casinha',i:'🏠'},
  cm_coruja1:{f:'17_coruja1',sp:'owl',w:2.66,d:1.99,px:0.13,h:0.75,pz:0.92,n:'Toco de Árvore',i:'🪵'},
  cm_coruja2:{f:'20_coruja2',sp:'owl',w:2.66,d:1.43,px:0,h:1.25,pz:0,n:'Galho com Folhas',i:'🌿'},
  cm_coruja5:{f:'19_coruja5',sp:'owl',w:2.66,d:2.81,px:0,h:1.68,pz:0.92,n:'Torre de Castelo',i:'🏰'},
  cm_pinguim1:{f:'21_pinguim1',sp:'penguin',w:4.53,d:4.55,px:-0.02,h:0.23,pz:2.0,n:'Iglu',i:'🧊'},
  cm_pinguim2:{f:'22_pinguim2',sp:'penguin',w:3.56,d:3.57,px:-0.02,h:0.55,pz:0.02,n:'Ninho de Pedras',i:'🪨'},
  cm_pinguim3:{f:'23_pinguim3',sp:'penguin',w:3.56,d:3.5,px:0,h:0.43,pz:0,n:'Bloco de Gelo',i:'❄️'},
  cm_abelha3:{f:'24_abelha3',sp:'bee',w:2.22,d:1.87,px:0,h:0.51,pz:-0.06,n:'Cama Flor',i:'🌼'},
  cm_abelha4:{f:'25_abelha4',sp:'bee',w:2.22,d:1.9,px:0,h:0.26,pz:0.19,n:'Cama Favos',i:'🍯'},
  cm_abelha5:{f:'26_abelha5',sp:'bee',w:2.59,d:1.73,px:-0.26,h:0.67,pz:0.17,n:'Pote de Mel',i:'🍯'},
  cm_aranha2:{f:'27_aranha2',sp:'spider',w:2.78,d:1.69,px:0,h:0.6,pz:0,n:'Rede de Teia',i:'🕸️'},
  cm_aranha3:{f:'28_aranha3',sp:'spider',w:3.13,d:2.23,px:-0.17,h:0.72,pz:0.38,n:'Folha Casulo',i:'🍃'},
  cm_camaleao1:{f:'29_camaleao1',sp:'chameleon',w:3.11,d:0.71,px:0.13,h:0.54,pz:0.04,n:'Tronco com Folha',i:'🍂'},
  cm_camaleao3:{f:'30_camaleao3',sp:'chameleon',w:3.11,d:2.2,px:0.15,h:0.92,pz:0.26,n:'Moita Tropical',i:'🌴'},
  cm_foca2:{f:'31_foca2',sp:'seal',w:4.7,d:4.28,px:0.09,h:1.01,pz:-0.28,n:'Iceberg Almofada',i:'🧊'},
  cm_foca3:{f:'32_foca3',sp:'seal',w:4.7,d:4.43,px:0.6,h:0.46,pz:-0.64,n:'Piscina Polar',i:'💧'}
};
// medidas acima foram ajustadas com o pet na escala antiga (0,55); hoje ele é 0,6 daquele tamanho e a cama acompanha
for(const c of Object.values(CAMAS))for(const k of ['w','d','px','h','pz'])c[k]*=.6;
const ESP={'dog': 'do cachorro', 'cat': 'do gato', 'rabbit': 'do coelho', 'hamster': 'do hamster', 'pony': 'do pônei', 'cockatiel': 'da calopsita', 'budgie': 'do periquito', 'owl': 'da coruja', 'penguin': 'do pinguim', 'bee': 'da abelha', 'spider': 'da aranha', 'chameleon': 'do camaleão', 'seal': 'da foca'};
for(const [id,c] of Object.entries(CAMAS))ITEMS[id]={c:'cama',cama:1,sp:c.sp,p:120,i:c.i,n:c.n,d:`Cama ${ESP[c.sp]}. Seu pet dorme nela.`};
// cama em uso de cada espécie: save.camaPet[espécie] = id
export const camaEmUso=(save,sp)=>{const id=save.camaPet?.[sp];return CAMAS[id]?.sp===sp&&save.inv.includes(id)?id:null};
export const ehAquario=id=>/^aqua\d/.test(id);
export const AQUATICOS=new Set(['clownfish','betta','seahorse']);
// modelo pronto para usar; carrega uma vez só e devolve cópias
export async function camaMesh(id){const cm=CAMAS[id],g=await (prontos[id]??=new GLTFLoader().loadAsync(cm?`camas/${cm.f}.glb`:ARQ[id]).then(x=>acabamento(x.scene)).catch(e=>{delete prontos[id];throw e}));
  const G=new THREE.Group(),c=g.clone();G.add(c);
  if(!cm){c.scale.setScalar(ehAquario(id)?AQ:E);return G}
  // as camas por espécie são centradas no chão e escaladas pela largura
  const b=new THREE.Box3().setFromObject(c),m=b.getCenter(new THREE.Vector3()),k=cm.w/(b.max.x-b.min.x);c.scale.setScalar(k);c.position.set(-m.x*k,-b.min.y*k,-m.z*k);return G}
// onde cabe um aquário; h = altura do tampo, from = de onde o peixe salta
export const LUGARES={
  criado:{c:'No criado-mudo',n:'Criado-mudo',i:'🛏️',x:-6.05,z:-9.2,h:1.65*E,from:{x:-5.9,z:-7.6}},
  mesa:{c:'Na mesinha',n:'Mesinha de centro',i:'🛋️',x:-6.46,z:3,h:E,from:{x:-6.4,z:4.5}},
  esc1:{c:'Na escrivaninha',n:'Escrivaninha, esquerda',i:'📚',x:-10.94,z:.95,h:2.52*E,from:{x:-9,z:2.6}},
  esc2:{c:'Na escrivaninha',n:'Escrivaninha, direita',i:'📚',x:-9.46,z:.95,h:2.52*E,from:{x:-8.8,z:2.6}}
};
// móveis que o jogador pode tocar: centro, tamanho e lugares em cima
export const MOVEIS={
  criado:{n:'Criado-mudo',i:'🛏️',x:-6.05,z:-9.2,w:1.5*E,d:1.5*E,h:1.65*E,l:['criado']},
  mesa:{n:'Mesinha de centro',i:'🛋️',x:-7,z:3,w:3*E,d:1.54*E,h:E,l:['mesa']},
  esc:{n:'Escrivaninha',i:'📚',x:-10.2,z:.95,w:4*E,d:2*E,h:2.52*E,l:['esc1','esc2']}
};
// sinal de + em cima dos lugares livres enquanto houver aquário guardado
export const temPino=(group,m)=>!!group.getObjectByName('pinos')?.children.some(p=>m.l.includes(p.name));
let pinoM=null;
function pinos(group,inv,aq){
  let G=group.getObjectByName('pinos');if(G)G.removeFromParent();G=new THREE.Group();G.name='pinos';group.add(G);
  if(!inv.some(id=>ehAquario(id)&&!aq[id]))return;
  if(!pinoM){const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.fillStyle='#35f3ff';x.beginPath();x.arc(48,48,42,0,7);x.fill();x.fillStyle='#12162e';x.fillRect(42,24,12,48);x.fillRect(24,42,48,12);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;pinoM=new THREE.SpriteMaterial({map:t,depthTest:false})}
  for(const [k,l] of Object.entries(LUGARES))if(!Object.values(aq).includes(k)){const s=new THREE.Sprite(pinoM);s.name=k;s.scale.setScalar(.7);s.position.set(l.x,l.h+.7,l.z);s.renderOrder=5;G.add(s)}
}
export const lugarVago=aq=>Object.keys(LUGARES).find(k=>!Object.values(aq).includes(k))||null;
// põe na casa o que o jogador tem
export function arrumaCamas(group,inv,aq,enfeite,outraCaminha,lugares={}){
  pinos(group,inv,aq);
  let G=group.getObjectByName('camas');if(G)G.removeFromParent();G=new THREE.Group();G.name='camas';group.add(G);
  const poe=(id,x,y,z,k=1,rot=0)=>camaMesh(id).then(m=>{m.scale.setScalar(k);m.rotation.y=rot;m.name='cama_'+id;m.position.set(x,y,z);G.add(m)}).catch(e=>console.warn('não carregou',id,e));
  if(inv.includes('caminha')&&!outraCaminha)poe('caminha',-4.4,0,-9);
  for(const s of Object.values(lugares))poe(s.id,s.cx,0,s.cz,s.k,s.rot);
  for(const [id,l] of Object.entries(aq))if(LUGARES[l]&&inv.includes(id)){const q=LUGARES[l];if(ehAquario(id))poe(id,q.x,q.h,q.z);else{const m=enfeite(id);m.name='cama_'+id;m.position.set(q.x,q.h,q.z);G.add(m)}}
}
