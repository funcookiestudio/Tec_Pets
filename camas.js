import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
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
export const ehAquario=id=>/^aqua\d/.test(id);
export const AQUATICOS=new Set(['clownfish','betta','seahorse']);
// modelo pronto para usar; carrega uma vez só e devolve cópias
export async function camaMesh(id){const g=await (prontos[id]??=new GLTFLoader().loadAsync(ARQ[id]).then(x=>acabamento(x.scene)).catch(e=>{delete prontos[id];throw e}));
  const G=new THREE.Group(),c=g.clone();c.scale.setScalar(ehAquario(id)?AQ:E);G.add(c);return G}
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
export function arrumaCamas(group,inv,aq,enfeite,outraCaminha){
  pinos(group,inv,aq);
  let G=group.getObjectByName('camas');if(G)G.removeFromParent();G=new THREE.Group();G.name='camas';group.add(G);
  const poe=(id,x,y,z)=>camaMesh(id).then(m=>{m.name='cama_'+id;m.position.set(x,y,z);G.add(m)}).catch(e=>console.warn('não carregou',id,e));
  if(inv.includes('caminha')&&!outraCaminha)poe('caminha',-4.4,0,-9);
  for(const [id,l] of Object.entries(aq))if(LUGARES[l]&&inv.includes(id)){const q=LUGARES[l];if(ehAquario(id))poe(id,q.x,q.h,q.z);else{const m=enfeite(id);m.name='cama_'+id;m.position.set(q.x,q.h,q.z);G.add(m)}}
}
