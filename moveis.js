import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {ITEMS} from './shop.js';
import {E,LUGARES} from './camas.js';
import {movelBlocks} from './house.js';
// Narabras: loja de móveis. Cada móvel comprado troca a peça original no mesmo lugar da casa.
// save.mov = {lugar: id do móvel em uso}; sem nada ali, vale o móvel original.
export const ESTILOS={z:{n:'Zumbi sci-fi',t:'🧟 Zumbi',i:'🧟'},c:{n:'Cthulhu',t:'🐙 Cthulhu',i:'🐙'},
  nat:{n:'Natalino',t:'🎄 Natal',i:'🎄'},art:{n:'Art Déco',t:'💎 Art Déco',i:'💎'},min:{n:'Minimalista',t:'⚪ Minimalista',i:'⚪'},rus:{n:'Rústico',t:'🪵 Rústico',i:'🪵'},
  jap:{n:'Japandi',t:'🎋 Japandi',i:'🎋'},stp:{n:'Steampunk',t:'⚙️ Steampunk',i:'⚙️'},cyb:{n:'Cyberpunk',t:'🌆 Cyberpunk',i:'🌆'},esp:{n:'Espacial',t:'🚀 Espacial',i:'🚀'},
  doc:{n:'Doces',t:'🍭 Doces',i:'🍭'},tro:{n:'Tropical',t:'🌴 Tropical',i:'🌴'}};
// medidas tiradas dos modelos: tampo (h) onde vai a TV ou o aquário, e a tela de cada TV [x, altura, frente, largura, altura]
const META={"art":{"tv":{"tela":[0.0,1.68,0.198,3.7,2.2]},"mesa":{"h":1.24},"rack":{"h":1.71},"criado":{"h":1.61},"esc":{"h":2.01}},"cyb":{"tv":{"tela":[0.0,1.68,0.198,3.7,2.2]},"mesa":{"h":1.18},"rack":{"h":1.71},"criado":{"h":1.61},"esc":{"h":2.01}},"doc":{"tv":{"tela":[0.0,1.68,0.198,3.7,2.2]},"mesa":{"h":1.18},"rack":{"h":1.75},"criado":{"h":1.65},"esc":{"h":2.05}},"esp":{"tv":{"tela":[0.0,1.68,0.198,3.36,1.86]},"mesa":{"h":1.18},"rack":{"h":1.71},"criado":{"h":1.61},"esc":{"h":2.01}},"jap":{"tv":{"tela":[0.0,1.68,0.198,3.5,2.0]},"mesa":{"h":1.18},"rack":{"h":1.71},"criado":{"h":1.61},"esc":{"h":2.01}},"min":{"tv":{"tela":[0.0,1.68,0.198,3.36,1.86]},"mesa":{"h":1.18},"rack":{"h":1.71},"criado":{"h":1.61},"esc":{"h":2.01}},"nat":{"tv":{"tela":[0.0,1.68,0.241,3.7,2.2]},"mesa":{"h":1.2},"rack":{"h":1.71},"criado":{"h":1.61},"esc":{"h":2.01}},"rus":{"tv":{"tela":[0.0,1.68,0.198,3.7,2.2]},"mesa":{"h":1.24},"rack":{"h":1.71},"criado":{"h":1.61},"esc":{"h":2.01}},"stp":{"tv":{"tela":[0.0,1.68,0.198,3.7,2.2]},"mesa":{"h":1.18},"rack":{"h":1.71},"criado":{"h":1.61},"esc":{"h":2.01}},"tro":{"tv":{"tela":[0.0,1.68,0.198,3.36,1.86]},"mesa":{"h":1.18},"rack":{"h":1.71},"criado":{"h":1.61},"esc":{"h":2.01}}};
export const TABS_NARA=Object.entries(ESTILOS).map(([k,e])=>['n'+k,e.t]);
// lugar na casa; frente = o móvel abaixa junto com a divisa; onde = cômodo para mostrar
const PECAS=[
  ['cama2','cama','🛏️','Cama de casal',260,['A caveira da cabeceira vigia o sono e morde o ar de vez em quando.','Tentáculos abraçam a cabeceira e um olho nunca pisca.']],
  ['cama1','cama','🛌','Cama de solteiro',200,['Uma mão procura companhia no pé da cama.','Madeira entalhada, manta com um selo e um olho de guarda.']],
  ['criado','criado','🗄️','Criado-mudo',90,['A gaveta abre sozinha. A mão em cima dá tchau.','A gaveta tem um olho no lugar do puxador.']],
  ['roupa','roupa','🚪','Guarda-roupa',240,['Alguém mora lá dentro e às vezes abre a porta para espiar.','Alto, entalhado e com tentáculos dos dois lados.']],
  ['esc','esc','📚','Escrivaninha',180,['Uma das gavetas guarda uma mão impaciente.','Três gavetas, tampo ondulado e um olho em cada lado.']],
  ['cadeira','cadeira','🪑','Cadeira',200,['O zumbi mora no encosto e tenta agarrar quem passa.','Cadeira de capitão com tentáculos no encosto.']],
  ['caminha','caminha','🐾','Caminha pet',130,['Fofinha, com só uma mãozinha. Os pets pequenos dormem nela.','Um ninho redondo com um olho protetor. Os pets pequenos dormem nela.']],
  ['sofa','sofa','🛋️','Sofá',240,['Cabe você, seu pet e a caveira.','Dois lugares, voluta nos braços e um olho no encosto.']],
  ['mesa','mesa','☕','Mesa de centro',120,['Rachada, com luz por dentro e uma mão em cima.','Tampo com um selo verde e vão livre embaixo.']],
  ['rack','rack','📼','Rack de TV',150,['A porta abre e dois olhos aparecem.','Duas portas entalhadas e um arco no nicho.']],
  ['tv','tv','📺','Televisão',190,['Ela tem cara de poucos amigos. E dentes.','Moldura de madeira viva em volta da tela.']],
  ['lamp','lamp','💡','Luminária de chão',100,['A haste é uma coluna, e as mãos seguram a cúpula.','Cúpula de vidro verde enrolada em tentáculos.']]
];
// cozinha e banheiro: o original já é o modelo sci-fi
const EXTRAS=[
  ['pia','pia','🚰','Pia de cozinha',220],['fogao','fogao','🍳','Fogão',200],['geladeira','geladeira','🧊','Geladeira',240],['armario','armario','🗄️','Armário suspenso',140],['jantar','jantar','🍽️','Mesa com 4 cadeiras',260],
  ['vaso','vaso','🚽','Vaso sanitário',120],['piab','piab','🧼','Pia de banheiro',180],['espelho','espelho','🪞','Espelho',90],['box','box','🚿','Box',220],['chuveiro','chuveiro','💧','Chuveiro',130]];
const NOVOS=Object.keys(ESTILOS).filter(e=>e!=='z'&&e!=='c');
for(const e of NOVOS)for(const [k,lugar,i,n,p] of PECAS)ITEMS[`mv_${e}_${k}`]={c:'n'+e,lugar,est:e,p,i,n:`${n} ${ESTILOS[e].n}`,d:`Da coleção ${ESTILOS[e].n}.`};
for(const e of Object.keys(ESTILOS))for(const [k,lugar,i,n,p] of EXTRAS)ITEMS[`mv_${e}_${k}`]={c:'n'+e,lugar,est:e,p,i,n:`${n} ${ESTILOS[e].n}`,d:`Da coleção ${ESTILOS[e].n}.`};
for(const e of ['z','c'])for(const [k,lugar,i,n,p,d] of PECAS)ITEMS[`mv_${e}_${k}`]={c:'n'+e,lugar,est:e,p,i,n:`${n} ${e==='z'?'Zumbi':'Cthulhu'}`,d:d[e==='z'?0:1]};
export const ehMovel=id=>/^mv_[a-z]+_/.test(id||'');
const COMODO={sofa:'sala',mesa:'sala',rack:'sala',tv:'sala',lamp:'sala',esc:'sala',cadeira:'sala',cama:'quarto',criado:'quarto',roupa:'quarto',caminha:'quarto',pia:'cozinha',fogao:'cozinha',geladeira:'cozinha',armario:'cozinha',jantar:'cozinha',vaso:'banho',piab:'banho',espelho:'banho',box:'banho',chuveiro:'banho'};
export const ondeFica=id=>COMODO[ITEMS[id].lugar];
const CADEIRA=[-9.25,2.2];
const prontos={},carrega=arq=>prontos[arq]??=new GLTFLoader().loadAsync(arq).then(g=>{
  const vistos=new Set();g.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material;o.castShadow=o.receiveShadow=true;if(vistos.has(m))return;vistos.add(m);m.side=THREE.FrontSide;
    if(m.emissiveIntensity>1)m.emissiveIntensity=1;if(/glass|vidro/i.test(m.name)){m.transparent=true;m.depthWrite=false}});
  return g}).catch(e=>{delete prontos[arq];throw e});
// zumbi e Cthulhu têm um arquivo por peça de sala e quarto; o resto vem num pacote por coleção (mv_<coleção>.glb)
const SOLTOS=new Set(PECAS.map(p=>p[0]));
async function modelo(id){
  const [,e,k]=id.split('_');
  if((e==='z'||e==='c')&&SOLTOS.has(k)){const g=await carrega(id+'.glb');return {cena:g.scene.clone(),anim:g.animations}}
  const g=await carrega(`mv_${e}.glb`),o=g.scene.getObjectByName(k);if(!o)throw new Error('peça ausente '+id);
  const cena=new THREE.Group();cena.add(o.clone());return {cena,anim:[]};
}
// cópia pronta para usar, já com a animação rodando; userData.passo(dt) avança
export async function movelMesh(id){
  const g=await modelo(id),G=new THREE.Group(),c=g.cena;c.scale.setScalar(E);G.add(c);G.name=id;
  if(g.anim.length){const mix=new THREE.AnimationMixer(c),a=mix.clipAction(g.anim[0]);a.time=Math.random()*g.anim[0].duration;a.play();mix.update(0);G.userData.passo=dt=>mix.update(dt)}
  return G;
}
export const valido=(save,lugar)=>{const id=save.mov?.[lugar];return ehMovel(id)&&ITEMS[id]?.lugar===lugar&&save.inv?.includes(id)?id:null};
export const temCaminha=save=>save.inv.includes('caminha')||!!valido(save,'caminha');
// põe na casa os móveis em uso e esconde os originais que eles substituem
const naCasa={};
export let alturaRack=1.36*E,telaTV=null;
export function arrumaMoveis(house,save){
  const usa={};for(const l of [...Object.keys(house.orig),'cadeira','caminha'])usa[l]=valido(save,l);
  movelBlocks(usa.cadeira?[[...CADEIRA,1.25,1.25]]:[]);
  const est=id=>ITEMS[id].est,med=(e,k)=>META[e]?.[k];
  alturaRack=(usa.rack?(est(usa.rack)==='z'?1.385:est(usa.rack)==='c'?1.39:med(est(usa.rack),'rack').h):med('s','rack')?.h??1.36)*E;
  telaTV=usa.tv?med(est(usa.tv),'tv')?.tela??null:null;
  // o aquário acompanha a altura do tampo em uso
  for(const [l,lugares] of [['criado',['criado']],['mesa',['mesa']],['esc',['esc1','esc2']]]){const h=usa[l]&&med(est(usa[l]),l)?.h;for(const k of lugares){LUGARES[k].base??=LUGARES[k].h;LUGARES[k].h=h?h*E:LUGARES[k].base}}
  for(const [l,id] of Object.entries(usa)){
    const q=house.orig[l],a=naCasa[l]??={id:null,g:null},lugar=()=>{
      if(!a.g)return;const [x,z]=q?q.p:l==='cadeira'?CADEIRA:[-4.4,-9];a.g.position.set(x,l==='tv'?alturaRack:0,z);a.g.rotation.y=q?q.giro:l==='cadeira'?.5:0;
      // com algo em cima, a mão zumbi sai do tampo
      const cheio=Object.values(save.aq||{}).some(k=>k===l&&LUGARES[k]);if(l==='criado'||l==='mesa'||l==='esc')a.g.traverse(o=>{if(/_mao[A-Z]$|__topo$/.test(o.name))o.visible=!cheio})};
    if(q?.o)q.o.visible=!id||!a.g||a.id!==id;if(l==='tv'&&q?.o)q.o.position.y=alturaRack;
    if(a.id===id){lugar();continue}
    a.g?.removeFromParent();a.g=null;a.id=id;if(!id)continue;
    movelMesh(id).then(g=>{if(a.id!==id)return;a.g=g;(q?q.onde:house.sala).add(g);lugar();if(q?.o)q.o.visible=false}).catch(e=>{console.warn('móvel não carregou',id,e);if(a.id===id)a.id=null});
  }
}
export function passoMoveis(dt){for(const a of Object.values(naCasa))a.g?.userData.passo?.(dt)}
// letreiro da loja, atrás do móvel em exposição
let placa=null;
export function letreiro(scene,on){
  if(!placa){if(!on)return;const c=document.createElement('canvas');c.width=1024;c.height=256;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';
    x.font='900 150px system-ui,sans-serif';x.lineJoin='round';x.shadowColor='#b455ff';x.shadowBlur=34;x.strokeStyle='#b455ff';x.lineWidth=12;x.strokeText('NARABRAS',512,100,980);x.shadowBlur=0;x.fillStyle='#fff3d6';x.fillText('NARABRAS',512,100,980);
    x.font='700 44px system-ui,sans-serif';x.fillStyle='#b9ff5a';x.fillText('móveis do outro mundo',512,214);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;placa=new THREE.Mesh(new THREE.PlaneGeometry(4.6,1.15),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));placa.position.set(0,3.95,-2.2);scene.add(placa)}
  placa.visible=on&&innerHeight>520&&innerWidth>innerHeight; // em tela apertada o título do painel já diz o nome
}
