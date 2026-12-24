import * as THREE from 'three';
// Incubação por relógio (vale com o jogo fechado), temperatura, sexo e o ovo com visor.
export const HOURS={hamster:24,rabbit:30,cockatiel:36,cat:48,dog:48,bee:72,chameleon:60,penguin:54,seal:66,betta:42,clownfish:36,owl:60,pony:72,spider:42,budgie:36,seahorse:48};
export const FIRST=5*60*1000;
export function newEgg(type,first){return {start:Date.now(),dur:first?FIRST:(HOURS[type]??48)*36e5,temps:[[0,50]],seen:0}}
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

export function cracks(r,h){
  const pts=[];for(let c=0;c<5;c++){let a=c*1.26,v=.15+Math.random()*.5;
    for(let i=0;i<5;i++){const b=a+(Math.random()-.5)*.5,w=v-.12-Math.random()*.08;
      for(const [q,y] of [[a,v],[b,w]]){const R=Math.sqrt(1-y*y)*(1-.14*Math.max(0,y))*r*1.03;pts.push(new THREE.Vector3(Math.sin(q)*R,y*h/2,Math.cos(q)*R))}a=b;v=w}}
  return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x35f3ff}));
}
// fases de crescimento por dias de vida
export const STAGES=[[25,'Adulto',1],[10,'Jovem',.84],[3,'Filhote',.68],[0,'Bebê',.52]];
export const stageOf=born=>{const d=(Date.now()-born)/864e5;const s=STAGES.find(x=>d>=x[0]);return {days:d,name:s[1],size:s[2],baby:s[0]===0}};
// cor das cascas: rosa = tendência a fêmea, azul = a macho, null = amarelo original (sorte)
export const shellColor=(sex,t)=>{const s=sex||(t>55?'f':t<45?'m':null);return s==='f'?0xff4fa8:s==='m'?0x2f6bff:null};
