import * as THREE from 'three';
// Camuflagem do camaleão: parado por 2 s, o corpo pega a cor do que está embaixo. Olhos e luzes não mudam.
const TOM={G:0,GL:.2,GD:-.35,W:.35,GR:-.45,DK:-.6,Y:.12};
const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0),from=new THREE.Vector3(),want=new THREE.Color(),white=new THREE.Color(1,1,1),black=new THREE.Color(0,0,0);
function parts(actor){
  const list=[];actor.o.traverse(o=>{if(!o.isMesh)return;const k=o.material.name.match(/^MAT_Camo_(\w+)$/)?.[1];if(k in TOM)list.push({m:o.material,k,base:o.material.color.clone()})});
  return {list,x:actor.x,z:actor.z,idle:0,wait:0,color:null,on:false};
}
function surface(actor,ground){
  from.set(actor.x,actor.root.position.y+1.2,actor.z);ray.set(from,down);ray.far=6;
  for(const h of ray.intersectObjects(ground,true)){const o=h.object;if(!o.isMesh||!o.visible)continue;
    const m=Array.isArray(o.material)?o.material[0]:o.material;if(m.color&&m.opacity>.5)return m.color}
  return null;
}
export function updateCamo(actor,ground,dt){
  const c=actor.camo??=parts(actor);
  const moved=Math.hypot(actor.x-c.x,actor.z-c.z)>.01;c.x=actor.x;c.z=actor.z;c.idle=moved?0:c.idle+dt;
  if((c.wait-=dt)<=0){c.wait=.3;c.color=c.idle>=2?surface(actor,ground):null}
  c.on=!moved&&!!c.color;const k=Math.min(1,dt*2.5);
  for(const p of c.list){
    const f=p.m.userData.forca;if(f)f.value+=((c.on?0:1)-f.value)*k; // pintura arco-íris também se apaga
    if(c.on){want.copy(c.color);const t=TOM[p.k];if(t)want.lerp(t>0?white:black,Math.abs(t))}else want.copy(p.base);
    p.m.color.lerp(want,k);p.m.opacity+=((c.on?.75:1)-p.m.opacity)*k;const tr=p.m.opacity<.99;if(p.m.transparent!==tr){p.m.transparent=tr;p.m.needsUpdate=true}
  }
  return c.on;
}
