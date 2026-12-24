import * as THREE from 'three';
import {ZONAS} from './budgie-cores.js';
// Pinturas: valem para todos os pets, inclusive os novos. O papel de cada material sai do nome dele.
// Pinturas (chance): à venda na loja e também podem vir no ovo.
// Variantes (raro): só nascem de ovo. "so" = exclusiva de uma espécie. fin = acabamento.
export const NIVEIS={comum:['Comum','#b8c2d6','comum'],incomum:['Incomum','#5be37a','incomum'],raro:['Raro','#4fa8ff','rara'],epico:['Épico','#c06bff','épica'],lendario:['Lendário','#ffb52e','lendária'],mitico:['Mítico','#ff4fd8','mítica'],divino:['Divino','#7cf3ff','divina']};
export const CORES={
  orig:{n:'Original',i:'⭐'},
  lava:{n:'Lava',i:'🌋',main:0xe8352b,det:0xffb43a,claro:0xf3e3da,escuro:0x33242a,luz:0xff8a2a},
  aurora:{n:'Aurora',i:'🌿',main:0x1fae6c,det:0xd7f25a,claro:0xe4f3ea,escuro:0x22382f,luz:0x5dffab},
  oceano:{n:'Oceano',i:'🌊',main:0x1f6fe0,det:0x6fdcff,claro:0xe0eaf8,escuro:0x1f2c49,luz:0x2fc8ff},
  galaxia:{n:'Galáxia',i:'🔮',main:0x8544e0,det:0xff72d6,claro:0xe9e0f8,escuro:0x2c2249,luz:0xbf7dff},
  chiclete:{n:'Chiclete',i:'🍬',main:0xff5fa6,det:0xffdc7a,claro:0xfde8f1,escuro:0x5b3a54,luz:0xff8fd0},
  gelo:{n:'Gelo',i:'❄️',main:0x86cfec,det:0xd9f4ff,claro:0xf7fbff,escuro:0x566a83,luz:0x8ff0ff},
  sombra:{raro:.0005,nivel:'mitico',n:'Sombra',i:'🌑',main:0x3d4258,det:0xff3d5a,claro:0x666c84,escuro:0x15171f,luz:0xff3d5a},
  ouro:{raro:.0005,nivel:'mitico',n:'Ouro',i:'👑',main:0xffbe14,det:0xfff0b0,claro:0xf7e6ba,escuro:0x5c4420,luz:0xffe06a},
  arco:{raro:.0001,nivel:'divino',arco:true,n:'Arco-íris',i:'🌈',main:0xff5fa6,det:0xffd23f,claro:0xf6f4ff,escuro:0x2a2740,luz:0x9fe8ff},
  tropical:{raro:.08,nivel:'comum',so:'budgie',n:'Tropical',i:'🌴',main:0x3cc63a,det:0xe0a81e,claro:0xffe03a,escuro:0x14532b,luz:0x8cf25a},
  glacial:{raro:.08,nivel:'comum',n:'Glacial',i:'🧊',main:0x6cc8ff,det:0x2a5cb0,claro:0xf6faff,escuro:0x2a4c94,luz:0x27e4ff},
  cobalto:{raro:.05,nivel:'incomum',n:'Cobalto',i:'🔷',main:0x1846cc,det:0x3a72f0,claro:0xdce8ff,escuro:0x0b1a4a,luz:0x19c4ff},
  violeta:{raro:.03,nivel:'raro',n:'Violeta',i:'💜',main:0x8a3fe8,det:0xff3fc8,claro:0xdcc8ff,escuro:0x35146e,luz:0xc65cff,fin:'polido'},
  solar:{raro:.01,nivel:'epico',n:'Solar',i:'☀️',main:0xffb71a,det:0xff6f14,claro:0xfff1c2,escuro:0xc4430f,luz:0xffa02e,fin:'metal'},
  fantasma:{raro:.01,nivel:'epico',n:'Fantasma',i:'👻',main:0xd6e2f0,det:0x8fd2ff,claro:0xfafcff,escuro:0x98a2b6,luz:0xb4e4ff,fin:'perola'},
  nebulosa:{raro:.005,nivel:'lendario',n:'Nebulosa',i:'🌠',main:0x10bdb2,det:0x3a7dff,claro:0xb4f7e0,escuro:0x0a2560,luz:0x2ff6ff,fin:'polido'},
  ex_dog:{raro:.005,nivel:'lendario',so:'dog',n:'Husky Estelar',i:'❄️',main:0x6e8fb8,det:0xbfe3ff,claro:0xffffff,escuro:0x2b3648,luz:0x7fe3ff,fin:'polido'},
  ex_cat:{raro:.005,nivel:'lendario',so:'cat',n:'Siamês Lunar',i:'🌙',main:0xc9a27c,det:0x7fb8ff,claro:0xfbf1e2,escuro:0x3b2a2e,luz:0x6fa8ff,fin:'polido'},
  ex_rabbit:{raro:.005,nivel:'lendario',so:'rabbit',n:'Jade Imperial',i:'🍃',main:0x2fa77a,det:0xf2c14e,claro:0xeaf7ee,escuro:0x1b4a3a,luz:0x9dffc9,fin:'polido'},
  ex_hamster:{raro:.005,nivel:'lendario',so:'hamster',n:'Caramelo Cósmico',i:'🍮',main:0xe08a3c,det:0xffd9a0,claro:0xfff3df,escuro:0x5a3320,luz:0xffc46b,fin:'polido'},
  ex_cockatiel:{raro:.005,nivel:'lendario',so:'cockatiel',n:'Rosa Neon',i:'🌸',main:0xff5fa2,det:0xffe14d,claro:0xfff0f6,escuro:0x5b2148,luz:0xff8ae0,fin:'polido'},
  ex_bee:{raro:.005,nivel:'lendario',so:'bee',n:'Rainha Dourada',i:'🐝',main:0xffc21a,det:0x8a3fe8,claro:0xfff7dc,escuro:0x3a1d5c,luz:0xffe27a,fin:'polido'},
  ex_chameleon:{raro:.005,nivel:'lendario',so:'chameleon',n:'Prisma Tropical',i:'🌺',main:0x17c3a2,det:0xff5fa6,claro:0xffe9a8,escuro:0x2b2f7a,luz:0x7cffea,fin:'polido'},
  ex_penguin:{raro:.005,nivel:'lendario',so:'penguin',n:'Imperador Boreal',i:'🌌',main:0x2fe0a8,det:0xffb53a,claro:0xe4fff2,escuro:0x4a22a0,luz:0x7cffc4,fin:'polido'},
  ex_seal:{raro:.005,nivel:'lendario',so:'seal',n:'Pérola Negra',i:'🖤',main:0xf6efff,det:0xd9c2ff,claro:0x38364a,escuro:0x111018,luz:0xe6d0ff,fin:'polido'},
  ex_betta:{raro:.005,nivel:'lendario',so:'betta',n:'Dragão',i:'🐉',main:0xd81f3a,det:0xffb52e,claro:0xffe9d0,escuro:0x2a0e1c,luz:0xff8a3a,fin:'polido'},
  ex_clownfish:{raro:.005,nivel:'lendario',so:'clownfish',n:'Tigre Abissal',i:'🌊',main:0x2a3bd0,det:0x35f0ff,claro:0xf5f0ff,escuro:0x0b0f2e,luz:0x35f0ff,fin:'polido'},
  ex_owl:{raro:.005,nivel:'lendario',so:'owl',n:'Lua Cheia',i:'🌕',main:0xc7d3f2,det:0x8fa8ff,claro:0xffffff,escuro:0x28305e,luz:0xfff3b0,fin:'polido'},
  ex_budgie:{raro:.005,nivel:'lendario',so:'budgie',n:'Mutação Rainbow',i:'🎨',main:0x2f7df2,det:0xffe43c,claro:0xffe43c,escuro:0x25304a,luz:0x6ff3ff,fin:'polido'},
  ex_spider:{raro:.005,nivel:'lendario',so:'spider',n:'Viúva Rubi',i:'❤️',main:0xe0142e,det:0xff5a4a,claro:0x4a4552,escuro:0x0b0a10,luz:0xff3048,fin:'polido'},
  ex_pony:{raro:.005,nivel:'lendario',so:'pony',n:'Algodão-Doce',i:'🍭',main:0xff8fcb,det:0x8fe3ff,claro:0xfff7fd,escuro:0x7a5aa8,luz:0xffc2f0,fin:'polido'},
  ex_seahorse:{raro:.005,nivel:'lendario',so:'seahorse',n:'Recife Encantado',i:'🪸',main:0xff6f61,det:0x2fd6c4,claro:0xfff0e6,escuro:0x123b5e,luz:0x5ffbe6,fin:'polido'},
  antimateria:{raro:.0015,nivel:'mitico',n:'Antimatéria',i:'⚫',main:0x6a2bb8,det:0xff2fd0,claro:0x3a364c,escuro:0x0c0b13,luz:0x19e0ff,fin:'polido'},
  celestial:{raro:.0004,nivel:'divino',n:'Celestial',i:'🌟',main:0xf2a200,det:0xffd766,claro:0xffffff,escuro:0x4aa8f5,luz:0x45e0ff,fin:'perola'}
};
for(const k of['lava','aurora','oceano','galaxia','chiclete','gelo'])CORES[k].chance=.05;
// a cor do ovo é sorte: cada entrada tem a sua fatia (.05 = 5%) e o que sobra é a cor original
export const vale=(v,tipo)=>!v.so||v.so===tipo;
export function sortearCor(tipo,r=Math.random()){for(const[k,v]of Object.entries(CORES)){const c=v.raro||v.chance;if(!c||!vale(v,tipo))continue;if(r<c)return k;r-=c}return 'orig'}
export const chance=k=>{const c=CORES[k].raro||CORES[k].chance;return c>=.01?`${Math.round(c*100)}% dos ovos`:`1 em ${Math.round(1/c).toLocaleString('pt-BR')}`};
// arco-íris: faixas de cor que correm pelo corpo; a camuflagem do camaleão desliga com "forca"
const tempo={value:0},parado=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
export const tickCores=dt=>{if(!parado)tempo.value=(tempo.value+dt*.1)%1};
function arcoIris(m,fase,tom,luz){
  const forca={value:1};m.userData.forca=forca;
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uT:tempo,uFase:{value:fase},uTom:{value:tom},uForca:forca});
    s.vertexShader='varying vec3 vArco;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvArco=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader='varying vec3 vArco;uniform float uT,uFase,uTom,uForca;\nvec3 arcoCor(){float h=vArco.y*.42+vArco.x*.12+uFase-uT;vec3 c=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);return pow(mix(vec3(1.),c,.82),vec3(2.2))*uTom;}\n'+s.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,arcoCor(),uForca);')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+(luz?'totalEmissiveRadiance=mix(totalEmissiveRadiance,arcoCor()*max(max(totalEmissiveRadiance.r,totalEmissiveRadiance.g),totalEmissiveRadiance.b),uForca);':''));
  };
  m.customProgramCacheKey=()=>'arco'+(luz?1:0);m.needsUpdate=true;
}
function semArco(m){if(!m.userData.forca)return;delete m.userData.forca;delete m.onBeforeCompile;delete m.customProgramCacheKey;m.needsUpdate=true}
const PAPEL=[[/^zona_(eye|beak|foot|crystal)/i,null],[/^zona_(energy|core$|iris)/i,'luz'],[/^zona_(head|f\d)/i,'claro'],[/^zona_(marking|wing|tail$|taila)/i,'escuro'],[/^zona_/i,'main'],[/black_(body|joint)/i,'corpo'],[/mat_(eye|beak|foot)_/i,null],[/marking_dark|wing_dark|tail_grey/i,'escuro'],[/body_main|body_light|cere_blue|deep_blue/i,'main'],[/visor|screen|olho|blue_optics/i,null],[/cyan|emission|luz|wing/i,'luz'],[/yellow|gold|camo_y$/i,'det'],[/white|lightgray|camo_w$/i,'claro'],[/graphite|dark_metal|gray_armor|camo_(gr|dk)$/i,'escuro'],
  [/blue|orange|betta|red|green|purple|pink|camo_g[dl]?$/i,'main']];
const papel=n=>(PAPEL.find(([r])=>r.test(n))||[])[1]||null;
// modelos com textura de paleta: tom de origem pelo nome
const TOM=[[/white_light/i,0xececf4],[/white/i,0xd8d8e5],[/dark_metal/i,0x20232d],[/graphite/i,0x343746],[/yellow_dark/i,0xe99a00],[/yellow/i,0xffb900],[/cyan/i,0x00dfff]];
const h={},c=new THREE.Color();
// brilho e aspereza de cada acabamento
const FIN={polido:[.28,.12],metal:[.3,.35],perola:[.3,.05]},FINZ=[null,[.85,0],[.24,.1],[.3,.35],[.3,.05],[.22,.2]];
export function paint(root,id){
  const p=CORES[id]?.main?CORES[id]:null,mats=new Set(),zonas=ZONAS[id];
  root.traverse(o=>{if(o.isMesh&&o.material.name==='ZONA_Crystal')o.visible=!!zonas?.Crystal});
  root.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))if(m.name&&(papel(m.name)||m.name.startsWith('ZONA_')))mats.add(m)});
  const list=[...mats].map(m=>{
    semArco(m);const o=m.userData.tinta??={cor:m.color.clone(),em:m.emissive?.clone(),ei:m.emissiveIntensity,ro:m.roughness,me:m.metalness,map:m.map,emMap:m.emissiveMap};
    m.color.copy(o.cor);if(o.em)m.emissive.copy(o.em);m.emissiveIntensity=o.ei;m.roughness=o.ro;m.metalness=o.me;if(m.map!==o.map||m.emissiveMap!==o.emMap)m.needsUpdate=true;m.map=o.map;m.emissiveMap=o.emMap;
    if(o.map)c.set((TOM.find(([r])=>r.test(m.name))||[0,0x888888])[1]);else c.copy(o.cor);
    return {m,o,r:papel(m.name),l:c.getHSL({}).l};
  });
  if(!p)return;
  // periquito: cada variante tem a tabela completa, zona por zona
  if(zonas&&list.some(x=>x.m.name.startsWith('ZONA_'))){
    for(const{m}of list){const z=zonas[m.name.slice(5)];if(!z)continue;const[cor,em=0,f=0]=z;m.color.set(cor);
      if(em>=.3){m.emissive.set(cor);m.emissiveIntensity=Math.min(1,em*.7);if(em>=.5)m.color.multiplyScalar(.35)}else m.emissive.set(0);
      const a=FINZ[f];if(a){m.roughness=a[0];m.metalness=a[1]}}
    return;
  }
  const preto=list.some(x=>x.r==='corpo'); // aranha: o corpo é sempre preto, só ganha um tom da cor
  // sem cor própria (só branco, grafite e amarelo)? então o amarelo vira a cor principal
  const tem=list.some(x=>x.r==='main'),media={};
  for(let i=list.length;i--;)if(!list[i].r)list.splice(i,1); // zonas que nunca mudam (olhos, bico, pés)
  for(const x of list){const a=media[x.r]??=[0,0];a[0]+=x.l;a[1]++}
  for(const x of list){
    if(x.r==='corpo'||preto&&/dark_metal/i.test(x.m.name)){c.set(p.escuro).getHSL(h);x.m.color.setHSL(h.h,Math.min(h.s,.45),Math.min(.13,Math.max(.045,x.l+.02)));continue}
    if(p.fin&&x.r!=='luz'&&FIN[p.fin]){x.m.roughness=FIN[p.fin][0];x.m.metalness=FIN[p.fin][1]}
    c.set(x.r==='det'&&!tem?p.main:p[x.r]).getHSL(h);
    const l=x.r==='luz'?h.l:Math.min(.97,Math.max(.04,h.l+(x.l-media[x.r][0]/media[x.r][1])*.7)); // mantém claro e escuro entre as peças
    x.m.color.setHSL(h.h,h.s,l);
    if(x.o.map||x.o.emMap){x.m.map=null;x.m.emissiveMap=null;x.m.needsUpdate=true}
    const brilha=x.o.em&&x.o.em.r+x.o.em.g+x.o.em.b>0;if(brilha)x.m.emissive.copy(x.m.color);
    if(p.arco&&(x.r==='main'||x.r==='det'||x.r==='luz'))arcoIris(x.m,x.r==='main'||!tem&&x.r==='det'?0:x.r==='det'?.3:.55,Math.min(1.1,Math.max(.55,1+(x.l-media[x.r][0]/media[x.r][1])*1.2)),brilha);
  }
}
// bolinhas de escolha
export function swatches(el,atual,cb,tipo=null){ // tipo = mostra também as variantes (prévia)
  el.textContent='';
  for(const[k,v]of Object.entries(CORES)){if(v.raro&&(!tipo||!vale(v,tipo)))continue;const b=document.createElement('button');b.className='tinta'+(k===atual?' on':'');b.title=v.n+(v.nivel?` (${NIVEIS[v.nivel][0]})`:'');if(v.nivel&&k!==atual)b.style.borderColor=NIVEIS[v.nivel][1];b.setAttribute('aria-label','Cor '+v.n);
    if(v.arco)b.style.background='conic-gradient(#ff5a5a,#ffd23f,#4be37a,#3fc8ff,#a45aff,#ff5a5a)';else if(v.main){const x=n=>'#'+n.toString(16).padStart(6,'0');b.style.background=`linear-gradient(135deg,${x(v.main)} 50%,${x(v.det)} 50%)`}else b.textContent='⭐';
    b.onclick=()=>cb(k);el.append(b)}
}
