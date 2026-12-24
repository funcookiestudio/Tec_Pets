import * as THREE from 'three';
// Pinturas: valem para todos os pets, inclusive os novos. O papel de cada material sai do nome dele.
export const CORES={
  orig:{n:'Original',i:'⭐'},
  lava:{n:'Lava',i:'🌋',main:0xe8352b,det:0xffb43a,claro:0xf3e3da,escuro:0x33242a,luz:0xff8a2a},
  aurora:{n:'Aurora',i:'🌿',main:0x1fae6c,det:0xd7f25a,claro:0xe4f3ea,escuro:0x22382f,luz:0x5dffab},
  oceano:{n:'Oceano',i:'🌊',main:0x1f6fe0,det:0x6fdcff,claro:0xe0eaf8,escuro:0x1f2c49,luz:0x2fc8ff},
  galaxia:{n:'Galáxia',i:'🔮',main:0x8544e0,det:0xff72d6,claro:0xe9e0f8,escuro:0x2c2249,luz:0xbf7dff},
  chiclete:{n:'Chiclete',i:'🍬',main:0xff5fa6,det:0xffdc7a,claro:0xfde8f1,escuro:0x5b3a54,luz:0xff8fd0},
  gelo:{n:'Gelo',i:'❄️',main:0x86cfec,det:0xd9f4ff,claro:0xf7fbff,escuro:0x566a83,luz:0x8ff0ff},
  sombra:{raro:.0005,n:'Sombra',i:'🌑',main:0x3d4258,det:0xff3d5a,claro:0x666c84,escuro:0x15171f,luz:0xff3d5a},
  ouro:{raro:.0005,n:'Ouro',i:'👑',main:0xffbe14,det:0xfff0b0,claro:0xf7e6ba,escuro:0x5c4420,luz:0xffe06a},
  arco:{raro:.0001,arco:true,n:'Arco-íris',i:'🌈',main:0xff5fa6,det:0xffd23f,claro:0xf6f4ff,escuro:0x2a2740,luz:0x9fe8ff}
};
// cores raras: só nascem de ovo. "raro" é a chance de cada uma por ovo (.0005 = 1 em 2.000)
export function sortearRara(r=Math.random()){for(const[k,v]of Object.entries(CORES))if(v.raro){if(r<v.raro)return k;r-=v.raro}return null}
export const umEm=k=>`1 em ${Math.round(1/CORES[k].raro).toLocaleString('pt-BR')}`;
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
const PAPEL=[[/mat_(eye|beak|foot)_/i,null],[/marking_dark|wing_dark|tail_grey/i,'escuro'],[/body_main|body_light|cere_blue|deep_blue/i,'main'],[/visor|screen|olho|blue_optics/i,null],[/cyan|emission|luz|wing/i,'luz'],[/yellow|gold|camo_y$/i,'det'],[/white|lightgray|camo_w$/i,'claro'],[/graphite|dark_metal|black_(body|joint)|gray_armor|camo_(gr|dk)$/i,'escuro'],
  [/blue|orange|betta|red|green|purple|pink|camo_g[dl]?$/i,'main']];
const papel=n=>(PAPEL.find(([r])=>r.test(n))||[])[1]||null;
// modelos com textura de paleta: tom de origem pelo nome
const TOM=[[/white_light/i,0xececf4],[/white/i,0xd8d8e5],[/dark_metal/i,0x20232d],[/graphite/i,0x343746],[/yellow_dark/i,0xe99a00],[/yellow/i,0xffb900],[/cyan/i,0x00dfff]];
const h={},c=new THREE.Color();
export function paint(root,id){
  const p=CORES[id]?.main?CORES[id]:null,mats=new Set();
  root.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))if(m.name&&papel(m.name))mats.add(m)});
  const list=[...mats].map(m=>{
    semArco(m);const o=m.userData.tinta??={cor:m.color.clone(),em:m.emissive?.clone(),map:m.map,emMap:m.emissiveMap};
    m.color.copy(o.cor);if(o.em)m.emissive.copy(o.em);if(m.map!==o.map||m.emissiveMap!==o.emMap)m.needsUpdate=true;m.map=o.map;m.emissiveMap=o.emMap;
    if(o.map)c.set((TOM.find(([r])=>r.test(m.name))||[0,0x888888])[1]);else c.copy(o.cor);
    return {m,o,r:papel(m.name),l:c.getHSL({}).l};
  });
  if(!p)return;
  // sem cor própria (só branco, grafite e amarelo)? então o amarelo vira a cor principal
  const tem=list.some(x=>x.r==='main'),media={};
  for(const x of list){const a=media[x.r]??=[0,0];a[0]+=x.l;a[1]++}
  for(const x of list){
    c.set(x.r==='det'&&!tem?p.main:p[x.r]).getHSL(h);
    const l=x.r==='luz'?h.l:Math.min(.97,Math.max(.04,h.l+(x.l-media[x.r][0]/media[x.r][1])*.7)); // mantém claro e escuro entre as peças
    x.m.color.setHSL(h.h,h.s,l);
    if(x.o.map||x.o.emMap){x.m.map=null;x.m.emissiveMap=null;x.m.needsUpdate=true}
    const brilha=x.o.em&&x.o.em.r+x.o.em.g+x.o.em.b>0;if(brilha)x.m.emissive.copy(x.m.color);
    if(p.arco&&(x.r==='main'||x.r==='det'||x.r==='luz'))arcoIris(x.m,x.r==='main'||!tem&&x.r==='det'?0:x.r==='det'?.3:.55,Math.min(1.1,Math.max(.55,1+(x.l-media[x.r][0]/media[x.r][1])*1.2)),brilha);
  }
}
// bolinhas de escolha
export function swatches(el,atual,cb,raras=false){
  el.textContent='';
  for(const[k,v]of Object.entries(CORES)){if(v.raro&&!raras)continue;const b=document.createElement('button');b.className='tinta'+(k===atual?' on':'');b.title=v.n;b.setAttribute('aria-label','Cor '+v.n);
    if(v.arco)b.style.background='conic-gradient(#ff5a5a,#ffd23f,#4be37a,#3fc8ff,#a45aff,#ff5a5a)';else if(v.main){const x=n=>'#'+n.toString(16).padStart(6,'0');b.style.background=`linear-gradient(135deg,${x(v.main)} 50%,${x(v.det)} 50%)`}else b.textContent='⭐';
    b.onclick=()=>cb(k);el.append(b)}
}
