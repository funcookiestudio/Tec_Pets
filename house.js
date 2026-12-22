import * as THREE from 'three';
// Casa em corte: quatro cômodos lado a lado, abertos na frente.
export const ROOMS={
 quarto:{n:'Quarto',i:'🛏️',x:-15,wall:0x2b2052,floor:0x241d45},
 sala:{n:'Sala',i:'🛋️',x:-5,wall:0x1d2448,floor:0x222a55},
 cozinha:{n:'Cozinha',i:'🍽️',x:5,wall:0x45321c,floor:0x342a1f},
 banho:{n:'Banheiro',i:'🛁',x:15,wall:0x164553,floor:0x143a45}
};
export const roomAt=x=>Object.keys(ROOMS).reduce((a,k)=>Math.abs(ROOMS[k].x-x)<Math.abs(ROOMS[a].x-x)?k:a,'sala');
export const LIMIT={x:19,z0:-1.2,z1:2.8};
export const SPOTS={
 cama:{x:-15,z:.3,yaw:0,h:.22},
 pote:{x:5,z:-.2,yaw:0},
 banheira:{x:15,z:0,yaw:0,from:{x:11.6,z:.4},h:.2},
 bola:{x:-5,z:.8,yaw:0},
 tapete:{x:-5,z:1,yaw:0},
 esconderijo:{x:8.6,z:-1,yaw:2.4},
 canto:{x:-8.8,z:-1,yaw:-2.6}
};
export function buildHouse(scene){
  const H=new THREE.Group();scene.add(H);
  const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.7,...o});
  const glow=c=>mat(c,{emissive:c,emissiveIntensity:1.2});
  const add=(g,m,x,y,z,p=H)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;p.add(o);return o};
  const bx=(w,h,d,c,x,y,z,m)=>{const o=add(new THREE.BoxGeometry(w,h,d),m||mat(c),x,y,z);o.castShadow=true;return o};
  const cy=(a,b,h,c,x,y,z,m,n=20)=>{const o=add(new THREE.CylinderGeometry(a,b,h,n),m||mat(c),x,y,z);o.castShadow=true;return o};
  for(const r of Object.values(ROOMS)){
    bx(10,16,.2,r.wall,r.x,8,-7);
    const f=add(new THREE.PlaneGeometry(10,14),mat(r.floor),r.x,.01,0);f.rotation.x=-Math.PI/2;
    for(let x=-3;x<=3;x+=3)bx(.05,16,.04,0x39427a,r.x+x,8,-6.88);
  }
  for(const x of [-20,-10,0,10,20]){ // divisórias com porta
    const end=Math.abs(x)===20?6:-2.6;
    bx(.3,9,end+7,0x3a4478,x,4.5,(end-7)/2);bx(.45,.25,end+7,0xf5ad17,x,9.1,(end-7)/2);
  }
  // quarto
  cy(2.4,2.6,.22,0x6a4fc4,-15,.11,.3,null,32);
  bx(2.6,.8,1.4,0xf5ad17,-17.6,.4,-4.8);bx(1.2,1.3,1,0x4a3a80,-12,.65,-4.8);cy(.3,.45,.6,0,-12,1.6,-4.8,glow(0xffd98a));
  for(let i=0;i<30;i++)add(new THREE.OctahedronGeometry(.07),glow(0xfff2b0),-15+(Math.random()-.5)*9,3+Math.random()*7,-6.8);
  // sala: sofá, luminária, janela, tapete
  bx(3.2,.8,1.4,0x3b4a8c,-6.6,.4,-4.6);bx(3.2,1.3,.4,0x46579f,-6.6,1.3,-5.2);bx(.4,1.3,1.4,0x46579f,-8.3,.65,-4.6);bx(.4,1.3,1.4,0x46579f,-4.9,.65,-4.6);
  cy(.5,.6,.12,0x8890b0,-1.8,.06,-4.6);cy(.06,.06,3,0x8890b0,-1.8,1.5,-4.6);cy(.45,.75,.8,0,-1.8,3.2,-4.6,glow(0xf5ad17));
  add(new THREE.CircleGeometry(1.7,8),mat(0x070a18),-4,6,-6.8);add(new THREE.TorusGeometry(1.75,.14,8,8),mat(0xf5ad17),-4,6,-6.75);
  const rug=add(new THREE.RingGeometry(2.3,2.45,48),glow(0x35f3ff),-5,.03,1);rug.rotation.x=-Math.PI/2;
  // cozinha
  bx(1.6,4,1.2,0xdde4f5,1.9,2,-5);bx(.1,1,.1,0x333a55,2.45,2.7,-4.35);
  bx(3.6,1.5,1.2,0x8a5a2b,6.9,.75,-5);bx(3.8,.18,1.35,0xdde4f5,6.9,1.58,-5);cy(.45,.35,.7,0xf5ad17,6.2,2,-5);
  bx(3.4,.14,.6,0x8a5a2b,6.9,4.2,-6.6);for(let i=0;i<4;i++)cy(.25,.25,.6,[0x35f3ff,0xff4f8b,0xf5ad17,0xdde4f5][i],5.8+i*.75,4.57,-6.6);
  bx(1.6,.5,1.2,0x6b4a26,9,.25,-3);
  // banheiro
  for(let y=1;y<=7;y+=1.2)bx(10,.04,.05,0x2a7080,15,y,-6.82);
  cy(1.3,1.3,.1,0,15,4.6,-6.75,mat(0x9fe8ff,{metalness:.9,roughness:.15})).rotation.x=Math.PI/2;
  const tubM=mat(0xf2f6ff,{roughness:.25,side:THREE.DoubleSide});
  add(new THREE.CylinderGeometry(2.4,2,1,40,1,true),tubM,15,.55,0);
  const lip=add(new THREE.TorusGeometry(2.4,.12,10,48),tubM,15,1.05,0);lip.rotation.x=Math.PI/2;
  // pote de comida
  const bowl=new THREE.Group();bowl.position.set(5,0,2.3);H.add(bowl);
  add(new THREE.CylinderGeometry(.65,.5,.35,20),mat(0xf5ad17),0,.18,0,bowl);
  const kib=new THREE.Group();bowl.add(kib);const kibM=glow(0x35c8d8);
  for(let i=0;i<14;i++)add(new THREE.DodecahedronGeometry(.13),kibM,Math.cos(i*2.4)*(i%5)*.1,.4+(i%3)*.06,Math.sin(i*2.4)*(i%5)*.1,kib);
  const ball=add(new THREE.IcosahedronGeometry(.4,1),mat(0xf5ad17,{flatShading:true}),-2,.4,1.6);ball.castShadow=true;
  return {group:H,ball,kib,kibM};
}
