import * as THREE from 'three';
// Casa 2x2 com profundidade: quarto e banheiro ao fundo, sala e cozinha na frente.
export const ROOMS={
 quarto:{n:'Quarto',i:'🛏️',x:-6,z:-5,floor:0x3a2f68,wall:0x4b3d86},
 banho:{n:'Banheiro',i:'🛁',x:6,z:-5,floor:0x1f5f70,wall:0x2b7a8c},
 sala:{n:'Sala',i:'🛋️',x:-6,z:5,floor:0x6b4a32,wall:0x39447e},
 cozinha:{n:'Cozinha',i:'🍽️',x:6,z:5,floor:0x8a8f9c,wall:0x7a5630}
};
export const roomAt=(x,z)=>x<0?(z<0?'quarto':'sala'):(z<0?'banho':'cozinha');
export const LIMIT={x:11.3,z0:-9.3,z1:9.3};
export const SPOTS={
 cama:{x:-8,z:-6,yaw:.4,h:.75,from:{x:-5,z:-5}},
 pote:{x:7,z:4.6,yaw:0},
 banheira:{x:7.5,z:-6.3,yaw:0,h:.45,from:{x:4.4,z:-5.4}},
 bola:{x:-5,z:5.5,yaw:0},
 tapete:{x:-6,z:5,yaw:0},
 esconderijo:{x:10.3,z:8.4,yaw:2.4},
 canto:{x:-10.4,z:-1.6,yaw:-2.3}
};

// ---- navegação: grade + A* ----
const C=.5,W=48,D=40,blocked=new Uint8Array(W*D);
const cx=x=>Math.max(0,Math.min(W-1,Math.floor((x+12)/C))),cz=z=>Math.max(0,Math.min(D-1,Math.floor((z+10)/C)));
const px=i=>-12+(i+.5)*C,pz=j=>-10+(j+.5)*C;
function block(x,z,w,d,pad=.55){for(let j=0;j<D;j++)for(let i=0;i<W;i++)if(Math.abs(px(i)-x)<w/2+pad&&Math.abs(pz(j)-z)<d/2+pad)blocked[j*W+i]=1}
// enfeites sólidos entram e saem do mapa de caminhos conforme o que o jogador tem
let base=null;
export function decoBlocks(list){base??=blocked.slice();blocked.set(base);for(const[x,z,w,d]of list)block(x,z,w,d,.4)}
export const isFree=(x,z)=>Math.abs(x)<=LIMIT.x&&z>=LIMIT.z0&&z<=LIMIT.z1&&!blocked[cz(z)*W+cx(x)];
export function nearestFree(x,z){
  if(isFree(x,z))return {x,z};
  for(let r=.5;r<7;r+=.5)for(let a=0;a<16;a++){const q={x:x+Math.cos(a*.3927)*r,z:z+Math.sin(a*.3927)*r};if(isFree(q.x,q.z))return q}
  return {x:-6,z:5};
}
const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.25);for(let k=1;k<n;k++)if(!isFree(a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n))return false;return true};
export function findPath(from,to){
  const a=nearestFree(from.x,from.z),g=nearestFree(to.x,to.z);
  if(clear(a,g))return [g];
  const s=cz(a.z)*W+cx(a.x),t=cz(g.z)*W+cx(g.x),cost=new Float32Array(W*D).fill(1e9),prev=new Int32Array(W*D).fill(-1),open=[[0,s]];cost[s]=0;
  while(open.length){
    let m=0;for(let k=1;k<open.length;k++)if(open[k][0]<open[m][0])m=k;
    const n=open.splice(m,1)[0][1];if(n===t)break;
    const i=n%W,j=n/W|0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
      const u=i+di,v=j+dj;if((!di&&!dj)||u<0||v<0||u>=W||v>=D||blocked[v*W+u])continue;
      if(di&&dj&&(blocked[j*W+u]||blocked[v*W+i]))continue;
      const q=v*W+u,c=cost[n]+Math.hypot(di,dj);
      if(c<cost[q]){cost[q]=c;prev[q]=n;open.push([c+Math.hypot(u-t%W,v-(t/W|0)),q])}
    }
  }
  const pts=[g];for(let n=prev[t];n>=0&&n!==s;n=prev[n])pts.unshift({x:px(n%W),z:pz(n/W|0)});
  const out=[];let last=a;
  for(let k=0;k<pts.length;){let far=k;for(let m=pts.length-1;m>k;m--)if(clear(last,pts[m])){far=m;break}out.push(last=pts[far]);k=far+1}
  return out;
}

export function buildHouse(scene){
  const H=new THREE.Group();scene.add(H);
  const M={};const mat=(c,o)=>o?new THREE.MeshStandardMaterial({color:c,roughness:.75,...o}):(M[c]??=new THREE.MeshStandardMaterial({color:c,roughness:.75}));
  const glow=c=>mat(c,{emissive:c,emissiveIntensity:1.1});
  const add=(g,m,x,y,z,p=H)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;p.add(o);return o};
  const bx=(w,h,d,c,x,y,z,p,m)=>{const o=add(new THREE.BoxGeometry(w,h,d),m||mat(c),x,y,z,p);o.castShadow=true;return o};
  const cy=(a,b,h,c,x,y,z,m,n=24)=>{const o=add(new THREE.CylinderGeometry(a,b,h,n),m||mat(c),x,y,z);o.castShadow=true;return o};
  // móvel: caixa visível que também bloqueia o caminho
  const solid=(w,h,d,c,x,z,y=h/2)=>{block(x,z,w,d);return bx(w,h,d,c,x,y,z)};
  // pisos e paredes externas
  for(const r of Object.values(ROOMS)){
    const f=add(new THREE.PlaneGeometry(12,10),mat(r.floor),r.x,.01,r.z);f.rotation.x=-Math.PI/2;
    for(let k=-4;k<=4;k+=2){const l=add(new THREE.PlaneGeometry(.05,10),mat(0x000000,{transparent:true,opacity:.18}),r.x+k,.02,r.z);l.rotation.x=-Math.PI/2}
  }
  for(const k of ['quarto','banho'])bx(12,7,.3,ROOMS[k].wall,ROOMS[k].x,3.5,-10.15);
  for(const k in ROOMS){const r=ROOMS[k];bx(.3,r.z<0?7:4,10,r.wall,r.x<0?-12.15:12.15,r.z<0?3.5:2,r.z)}
  // paredes internas com portas
  const wallM=mat(0xd9dcef,{transparent:true});
  const mid=new THREE.Group();H.add(mid); // parede entre fundos e frente: abaixa quando atrapalha
  for(const [x0,x1] of [[-12,-8],[-4,4],[8,12]]){bx(x1-x0,4,.3,0,(x0+x1)/2,2,0,mid,wallM);block((x0+x1)/2,0,x1-x0,.3,.45)}
  for(const [z0,z1] of [[-10,-6.8],[-3.2,3.2],[6.8,10]]){bx(.3,1.6,z1-z0,0xd9dcef,0,.8,(z0+z1)/2,mid);block(0,(z0+z1)/2,.3,z1-z0,.45)}
  for(const [x,z] of [[-8,0],[-4,0],[4,0],[8,0],[0,-6.8],[0,-3.2],[0,3.2],[0,6.8]])mid.add(cy(.22,.22,x?4.2:1.9,0xf5ad17,x,x?2.1:.95,z));
  // ---- quarto ----
  bx(4.4,.7,3.4,0x6a4fc4,-9,.35,-7.4);bx(4.2,.35,3.2,0xe8eaf6,-9,.8,-7.4);bx(4.4,2.4,.4,0x4a3a80,-9,1.2,-9.3);bx(1.6,.4,1,0xf5ad17,-10,1.15,-8.4);block(-9,-7.4,4.4,3.4);
  solid(1.4,1.3,1.3,0x4a3a80,-5.9,-9);cy(.35,.55,.8,0,-5.9,1.75,-9,glow(0xffd98a));
  solid(3,5.4,1.5,0x8a5a2b,-2,-9);bx(.08,4.6,.05,0x3a2410,-2,2.7,-8.23);
  const rg=add(new THREE.CircleGeometry(2.3,32),mat(0xc86fb0),-5,.04,-3.6);rg.rotation.x=-Math.PI/2;
  for(let i=0;i<22;i++)add(new THREE.OctahedronGeometry(.09),glow(0xfff2b0),-11+Math.random()*10,3+Math.random()*3.6,-9.95);
  // ---- banheiro ----
  const tubM=mat(0xf2f6ff,{roughness:.25,side:THREE.DoubleSide});
  add(new THREE.CylinderGeometry(2.1,1.8,1.3,40,1,true),tubM,7.5,.65,-6.3);
  const lip=add(new THREE.TorusGeometry(2.1,.14,10,48),tubM,7.5,1.3,-6.3);lip.rotation.x=Math.PI/2;
  const water=add(new THREE.CircleGeometry(1.95,32),mat(0x5fd8ff,{transparent:true,opacity:.55}),7.5,.75,-6.3);water.rotation.x=-Math.PI/2;
  block(7.5,-6.3,4.2,4.2,.1);
  solid(2.4,2,1.4,0xdde4f5,2.6,-9);cy(.65,.5,.3,0,2.6,2.15,-9,mat(0x9fe8ff));
  cy(1.2,1.2,.1,0,2.6,4.3,-9.9,mat(0x9fe8ff,{metalness:.9,roughness:.15})).rotation.x=Math.PI/2;
  solid(1.4,1,1.4,0xf2f6ff,10.8,-2);bx(1.4,1.6,.5,0xdde4f5,10.8,1.6,-1.3);
  for(let y=1.2;y<6.8;y+=1.2)bx(12,.05,.05,0x8fe0f0,6,y,-9.98);
  // ---- sala ----
  bx(1.8,1,5,0x46579f,-11,.5,4.5);bx(.6,2.6,5,0x5268b8,-11.6,1.3,4.5);for(const z of [1.9,7.1])bx(2,1.7,.55,0x5268b8,-11,.85,z);block(-11,4.5,2,5.6);
  solid(2.4,.9,1.6,0x8a5a2b,-7,3);
  solid(.8,4.6,2.6,0x6b4226,-.7,1.7);for(let y=1;y<4;y+=1.1)for(let i=0;i<4;i++)bx(.2,.7,.35,[0x35f3ff,0xff4f8b,0xf5ad17,0xdde4f5][(i+y|0)%4],-1.15,y+.3,.9+i*.5);
  block(-10.6,8.8,1.2,1.2);cy(.5,.7,.5,0x8890b0,-10.6,.25,8.8);cy(.1,.1,4,0x8890b0,-10.6,2.2,8.8);cy(.5,.9,1,0,-10.6,4.4,8.8,glow(0xf5ad17));
  const rug=add(new THREE.CircleGeometry(2.8,40),mat(0x2f8f9e),-5.5,.04,5.5);rug.rotation.x=-Math.PI/2;
  // ---- cozinha ----
  solid(2.6,6,1.8,0xdde4f5,10.4,1.3);bx(.12,1.6,.15,0x333a55,9.6,4,2.25);bx(2.62,.08,1.82,0x333a55,10.4,3.2,1.3);
  solid(1.8,2.4,6,0x8a5a2b,11,6);bx(2,.25,6.2,0xdde4f5,10.95,2.5,6);cy(.55,.4,.8,0xf5ad17,11,3,4.5);cy(.3,.3,.9,0x35f3ff,11,3.05,7);
  solid(3,1.8,1.4,0x8a5a2b,2.6,1);bx(3.2,.2,1.6,0xdde4f5,2.6,1.9,1);
  cy(1.5,1.5,.2,0xb07a45,4,1.6,7.8);cy(.25,.6,1.5,0x6b4226,4,.75,7.8);block(4,7.8,2.6,2.6,.3);
  // pote, bola
  const bowl=new THREE.Group();bowl.position.set(7,0,6);H.add(bowl);
  add(new THREE.CylinderGeometry(.55,.42,.3,20),mat(0xf5ad17),0,.15,0,bowl);
  const kib=new THREE.Group();bowl.add(kib);const kibM=glow(0x35c8d8).clone();
  for(let i=0;i<14;i++)add(new THREE.DodecahedronGeometry(.11),kibM,Math.cos(i*2.4)*(i%5)*.09,.34+(i%3)*.05,Math.sin(i*2.4)*(i%5)*.09,kib);
  const ball=add(new THREE.IcosahedronGeometry(.35,1),mat(0xf5ad17,{flatShading:true}),-3.5,.35,6.5);ball.castShadow=true;
  // móveis da frente encostados na divisa: também abaixam para mostrar os fundos
  const front=new THREE.Group();H.add(front);
  for(const o of [...H.children])if(o.isMesh&&o!==ball&&o.geometry.type!=='PlaneGeometry'&&o.position.z>-.5&&o.position.z<3.6&&Math.abs(o.position.x)<12)front.add(o);
  return {group:H,ball,kib,kibM,mid,
    // z do foco da câmera
    update(z,dt){const back=z<-.5,k=Math.min(1,dt*5);mid.scale.y+=((back?.12:1)-mid.scale.y)*k;front.scale.y+=((back?.25:1)-front.scale.y)*k}};
}
