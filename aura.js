import * as THREE from 'three';
// Brilhos em volta dos pets de variante rara. Quanto mais rara, mais partículas; cor vem da própria variante.
const QTD={raro:5,epico:9,lendario:15,mitico:20,divino:28};
const parado=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let tex;
function ponto(){
  if(tex)return tex;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffffffcc');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64);return tex=new THREE.CanvasTexture(c);
}
// v = variante (CORES[id]); o grupo entra na raiz do ator, que já tem a escala do pet
export function criarAura(actor,v){
  tirarAura(actor);const n=QTD[v?.nivel];if(!n)return;
  const p=new Float32Array(n*3),c=new Float32Array(n*3),s=[],a=new THREE.Color(v.luz),b=new THREE.Color(v.nivel==='divino'?0xffd048:v.det);
  for(let i=0;i<n;i++){s.push({a:Math.random()*6.283,r:1.5+Math.random()*1.3,y:Math.random(),v:.10+Math.random()*.14,g:(Math.random()<.5?-1:1)*(.2+Math.random()*.4)});(i%2?a:b).toArray(c,i*3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));
  const o=new THREE.Points(g,new THREE.PointsMaterial({map:ponto(),size:v.nivel==='divino'?.34:.28,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
  o.frustumCulled=false;actor.root.add(o);actor.aura={o,s,t:0};moverAura(actor,0);
}
export function tirarAura(actor){if(!actor?.aura)return;const{o}=actor.aura;o.removeFromParent();o.geometry.dispose();o.material.dispose();actor.aura=null}
export function moverAura(actor,dt){
  const u=actor?.aura;if(!u||parado&&dt)return;u.t+=dt;const p=u.o.geometry.attributes.position,m=actor.o.position;
  u.s.forEach((q,i)=>{q.a+=q.g*dt;q.y=(q.y+q.v*dt)%1;const r=q.r*(1-.35*q.y);p.setXYZ(i,m.x+Math.cos(q.a)*r,m.y+.2+q.y*4.6,m.z+Math.sin(q.a)*r)});
  p.needsUpdate=true;u.o.material.opacity=.75+.25*Math.sin(u.t*3);u.o.material.size=(actor.k||1)*.42;
}
