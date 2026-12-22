import * as THREE from 'three';
// Incubação por relógio (vale com o jogo fechado), temperatura, sexo e o ovo com visor.
export const HOURS={hamster:24,rabbit:30,cockatiel:36,cat:48,dog:48,bee:72};
export const FIRST=5*60*1000;
export function newEgg(type,first){return {start:Date.now(),dur:first?FIRST:HOURS[type]*36e5,temps:[[0,50]],seen:0}}
export const progress=e=>Math.min(1,(Date.now()-e.start)/e.dur);
export const temp=e=>e.temps[e.temps.length-1][1];
export function setTemp(e,t){t=Math.max(0,Math.min(100,t));const p=progress(e);if(p<.6)e.temps.push([p,t]);else e.temps.push([Math.max(p,.6),t])}
// média da temperatura entre 30% e 60%: quente = fêmea, frio = macho, meio = sorte
export function sexOf(e){
  let sum=0;for(let i=0;i<e.temps.length;i++){const [a,t]=e.temps[i],b=e.temps[i+1]?.[0]??1;sum+=Math.max(0,Math.min(b,.6)-Math.max(a,.3))*t}
  const m=sum/.3;return m>55?'f':m<45?'m':Math.random()<.5?'f':'m';
}
export function left(e){const s=Math.ceil((e.start+e.dur-Date.now())/1000);if(s<=0)return 'pronto!';
  const h=s/3600|0,m=s%3600/60|0;return h?`${h}h ${m}min`:m?`${m}min ${s%60}s`:`${s}s`}

// casca com uma janela na frente (+z), rachaduras e vidro
export function visorEgg(r,h){
  const G=new THREE.Group();
  const open=(u,v)=>(u/.72)**2+((v+.05)/.55)**2<1;
  const shell=new THREE.SphereGeometry(1,48,36),pos=shell.attributes.position,idx=shell.index.array,keep=[];
  for(let i=0;i<idx.length;i+=3){let x=0,y=0,z=0;for(let k=0;k<3;k++){x+=pos.getX(idx[i+k])/3;y+=pos.getY(idx[i+k])/3;z+=pos.getZ(idx[i+k])/3}
    if(!(z>0&&open(x,y)))keep.push(idx[i],idx[i+1],idx[i+2])}
  shell.setIndex(keep);
  const taper=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=1-.14*Math.max(0,y);p.setXYZ(i,p.getX(i)*k*r,y*h/2,p.getZ(i)*k*r)}g.computeVertexNormals();return g};
  G.add(new THREE.Mesh(taper(shell),new THREE.MeshStandardMaterial({color:0xe8eaf6,roughness:.35,metalness:.2,side:THREE.DoubleSide})));
  const surf=(u,v,o=1.01)=>{const z=Math.sqrt(Math.max(0,1-u*u-v*v)),k=1-.14*Math.max(0,v);return new THREE.Vector3(u*k*r*o,v*h/2*o,z*k*r*o)};
  const ring=[];for(let i=0;i<=48;i++){const a=i/48*Math.PI*2;ring.push(surf(Math.cos(a)*.72,Math.sin(a)*.55-.05))}
  G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring,true),96,r*.055,8,true),new THREE.MeshStandardMaterial({color:0x35f3ff,emissive:0x35f3ff,emissiveIntensity:.8})));
  const glass=new THREE.SphereGeometry(1,32,20,Math.PI*.2,Math.PI*.6,Math.PI*.3,Math.PI*.4);
  G.add(new THREE.Mesh(taper(glass),new THREE.MeshStandardMaterial({color:0x9fe8ff,transparent:true,opacity:.14,roughness:.05,metalness:.5,depthWrite:false})));
  return G;
}
export function cracks(r,h){
  const pts=[];for(let c=0;c<5;c++){let a=c*1.26,v=.15+Math.random()*.5;
    for(let i=0;i<5;i++){const b=a+(Math.random()-.5)*.5,w=v-.12-Math.random()*.08;
      for(const [q,y] of [[a,v],[b,w]]){const R=Math.sqrt(1-y*y)*(1-.14*Math.max(0,y))*r*1.03;pts.push(new THREE.Vector3(Math.sin(q)*R,y*h/2,Math.cos(q)*R))}a=b;v=w}}
  return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x35f3ff}));
}
// fases de crescimento por dias de vida
export const STAGES=[[25,'Adulto',1],[10,'Jovem',.84],[3,'Filhote',.68],[0,'Bebê',.52]];
export const stageOf=born=>{const d=(Date.now()-born)/864e5;const s=STAGES.find(x=>d>=x[0]);return {days:d,name:s[1],size:s[2],baby:s[0]===0}};
