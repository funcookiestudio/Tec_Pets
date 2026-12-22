import * as THREE from 'three';
// Petshop: tudo por moedas do jogo. Itens com "lv" não têm preço: só o vínculo libera.
export const ITEMS={
  bone:{c:'hat',n:'Boné',i:'🧢',p:60}, gorro:{c:'hat',n:'Gorro',i:'❄️',p:80}, laco:{c:'hat',n:'Laço',i:'🎀',p:50},
  cartola:{c:'hat',n:'Cartola',i:'🎩',p:150}, coroa:{c:'hat',n:'Coroa',i:'👑',lv:4},
  cachecol:{c:'cloth',n:'Cachecol',i:'🧣',p:70}, gravata:{c:'cloth',n:'Gravata',i:'👔',p:60}, capa:{c:'cloth',n:'Capa de herói',i:'🦸',p:120},
  coleira:{c:'cloth',n:'Coleira com nome',i:'🏷️',lv:3},
  bola_r:{c:'toy',n:'Bola vermelha',i:'🔴',p:40,cor:0xff4458}, bola_b:{c:'toy',n:'Bola azul',i:'🔵',p:40,cor:0x3f7bff}, bola_n:{c:'toy',n:'Bola neon',i:'🟢',p:90,cor:0x39ff88,brilho:1},
  planta:{c:'deco',n:'Planta',i:'🪴',p:80}, lampada:{c:'deco',n:'Luminária',i:'💡',p:100}, tapete:{c:'deco',n:'Tapete estrela',i:'⭐',p:120},
  quadro:{c:'deco',n:'Quadro de patinha',i:'🖼️',p:90}, luzes:{c:'deco',n:'Varal de luzes',i:'✨',p:140}
};
export const TABS=[['hat','🎩 Chapéus'],['cloth','🧣 Roupas'],['toy','🎾 Brinquedos'],['deco','🪴 Casa']];
const M=(c,e)=>new THREE.MeshStandardMaterial({color:c,roughness:.6,...(e?{emissive:c,emissiveIntensity:e}:{})});
function add(G,g,m,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;G.add(o);return o}
const cyl=(a,b,h,n=20,open=false)=>new THREE.CylinderGeometry(a,b,h,n,1,open),ball=r=>new THREE.SphereGeometry(r,16,12),boxg=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
function bow(G,c,s){const m=M(c);for(const d of[-1,1]){const o=add(G,new THREE.ConeGeometry(.5*s,s,12),m,d*.5*s);o.rotation.z=d*Math.PI/2}add(G,ball(.22*s),m)}
// w = largura de referência (cabeça ou corpo); a origem é o topo da cabeça ou o pescoço
function hat(id,w){
  const G=new THREE.Group(),r=w*.3;
  if(id==='bone'){add(G,new THREE.SphereGeometry(r,20,10,0,Math.PI*2,0,Math.PI/2),M(0x2f6bff),0,-r*.25);add(G,boxg(r*1.3,r*.12,r),M(0x2f6bff),0,-r*.2,r*1.15)}
  if(id==='gorro'){add(G,new THREE.ConeGeometry(r,r*1.5,20),M(0xe8435a),0,r*.45);add(G,cyl(r*1.04,r*1.04,r*.3),M(0xffffff),0,-r*.2);add(G,ball(r*.28),M(0xffffff),0,r*1.25)}
  if(id==='laco'){bow(G,0xff4fa8,r*.75);G.position.set(w*.22,0,w*.12)}
  if(id==='cartola'){add(G,cyl(r*1.25,r*1.25,r*.1),M(0x1a1a22));add(G,cyl(r*.75,r*.75,r*1.3),M(0x1a1a22),0,r*.65);add(G,cyl(r*.77,r*.77,r*.25),M(0xf5ad17),0,r*.2)}
  if(id==='coroa'){const m=M(0xffc83d,.35);add(G,cyl(r*.8,r*.8,r*.45,24,true),m,0,r*.1).material.side=THREE.DoubleSide;for(let i=0;i<6;i++){const a=i/6*Math.PI*2;add(G,new THREE.ConeGeometry(r*.18,r*.5,8),m,Math.sin(a)*r*.8,r*.55,Math.cos(a)*r*.8)}}
  return G;
}
function cloth(id,w,name,abelha){
  const G=new THREE.Group(),r=w*.34,ring=(c,t)=>{const o=add(G,new THREE.TorusGeometry(r,t,10,32),M(c));o.rotation.x=Math.PI/2;return o};
  if(id==='cachecol'){ring(0xe8435a,r*.22);add(G,boxg(r*.4,r*1.1,r*.18),M(0xe8435a),r*.45,-r*.55,r*.95)}
  if(id==='gravata'){ring(0x20243c,r*.09);const o=add(G,new THREE.ConeGeometry(r*.28,r,4),M(0x2f6bff),0,-r*.55,r*1.08);o.rotation.x=Math.PI;add(G,ball(r*.16),M(0x2f6bff),0,0,r*1.05)}
  if(id==='capa'){ring(0xf5ad17,r*.1);const o=add(G,boxg(r*1.9,r*2,r*.08),M(0xd6294a),0,-r*.9,-r*1.2);o.rotation.x=.35;
    if(abelha){o.position.set(0,r*1.25,-r*1.9);o.rotation.x=1.38;o.scale.set(.9,1,1)}} // cobre o abdômen
  if(id==='coleira'){ring(0x35c8d8,r*.13);const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#ffd35a';x.fillRect(0,0,256,128);x.fillStyle='#2a2140';x.font='bold 56px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(name.slice(0,8),128,66);
    add(G,boxg(r*1.1,r*.55,r*.1),[M(0xffd35a),M(0xffd35a),M(0xffd35a),M(0xffd35a),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c)}),M(0xffd35a)],0,-r*.3,r*1.15)}
  return G;
}
// prende chapéu, roupa e o detalhe de menina/menino nos ossos, e guarda a cabeça para o bebê
export function dress(actor,d){
  const R=actor.root,model=actor.o;
  for(const o of actor.acc||[])o.removeFromParent();actor.acc=[];
  if(!actor.fit){ // medido uma vez, com o modelo na pose inicial e sem escala
    let head=null,body=null;model.traverse(o=>{if(!head&&/^([A-Z]+_)?HEAD$/i.test(o.name))head=o;if(!body&&/^([A-Z]+_)?(CHEST|BODY)$/i.test(o.name))body=o});
    R.updateMatrixWorld(true);
    const all=new THREE.Box3().setFromObject(model,true),hb=new THREE.Box3();
    model.traverse(o=>{if(o.isMesh&&/HEAD__/i.test(o.name))hb.union(new THREE.Box3().setFromObject(o,true))});
    // abelha: malha única, então mede só os vértices presos ao osso da cabeça e ao do corpo
    const bb=new THREE.Box3();
    if(hb.isEmpty()){
      const v=new THREE.Vector3();
      model.traverse(o=>{if(!o.isSkinnedMesh)return;const{skinIndex:I,skinWeight:W,position:P}=o.geometry.attributes;
        for(let i=0;i<P.count;i++){let m=0;for(let k=1;k<4;k++)if(W.getComponent(i,k)>W.getComponent(i,m))m=k;
          const nome=o.skeleton.bones[I.getComponent(i,m)].name,alvo=nome==='Head'?hb:nome==='Body'?bb:null;
          if(alvo)alvo.expandByPoint(o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld))}});
    }
    if(hb.isEmpty())hb.copy(all);
    const c=hb.getCenter(new THREE.Vector3()),s=hb.getSize(new THREE.Vector3());
    const rel=v=>R.worldToLocal(v),top=rel(new THREE.Vector3(c.x,hb.max.y-s.y*.08,c.z)),neck=rel(new THREE.Vector3(c.x,hb.min.y+s.y*.05,c.z-s.z*.05));
    if(!bb.isEmpty()){const bc=bb.getCenter(new THREE.Vector3()),bs=bb.getSize(new THREE.Vector3());
      neck.copy(rel(new THREE.Vector3(bc.x,Math.min(hb.min.y,bb.max.y)-bs.y*.08,bc.z)));
      top.copy(rel(new THREE.Vector3(c.x,hb.max.y-s.y*.02,c.z)));}
    const probe=(bone,p)=>{const g=new THREE.Object3D();g.position.copy(p);R.add(g);R.updateMatrixWorld(true);(bone||model).attach(g);return g};
    actor.fit={head,wc:bb.isEmpty()?0:Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)*.98/R.scale.x,w:Math.min(s.x,s.y*1.3)/R.scale.x,top:probe(head,top),neck:probe(body,neck),headScale:head?head.scale.x:1};
  }
  const f=actor.fit,put=(anchor,o)=>{anchor.add(o);actor.acc.push(o)};
  // as âncoras herdam a escala do modelo; desfaz para os itens medirem certo
  const worn=d.wear||{};
  const fix=(anchor,o)=>{const q=new THREE.Quaternion(),s=new THREE.Vector3(),p=new THREE.Vector3(),H=new THREE.Group();R.updateMatrixWorld(true);
    anchor.matrixWorld.decompose(p,q,s);const rq=new THREE.Quaternion(),rs=new THREE.Vector3();R.matrixWorld.decompose(p,rq,rs);
    H.quaternion.copy(q.invert().multiply(rq));H.scale.set(rs.x/s.x,rs.y/s.y,rs.z/s.z);H.add(o);put(anchor,H)};
  if(worn.hat)fix(f.top,hat(worn.hat,f.w));
  else if(d.sex==='f'){const G=new THREE.Group();bow(G,0xff4fa8,f.w*.13);G.position.set(f.w*.3,-f.w*.02,f.w*.15);fix(f.top,G)}
  if(worn.cloth)fix(f.neck,cloth(worn.cloth,f.wc||f.w,d.name,!!f.wc));
  else if(d.sex==='m'){const G=new THREE.Group();const n=f.wc||f.w;bow(G,0x2f6bff,n*.14);G.position.set(0,-n*.04,n*(f.wc?.42:.55));fix(f.neck,G)}
}
export const headSize=(actor,k)=>{const f=actor.fit;if(f?.head)f.head.scale.setScalar(f.headScale*k)};
// enfeites comprados aparecem na casa em lugares fixos
export function decorate(group,owned){
  let D=group.getObjectByName('deco');if(D)D.removeFromParent();D=new THREE.Group();D.name='deco';group.add(D);
  const at=(x,z)=>{const G=new THREE.Group();G.position.set(x,0,z);D.add(G);return G};
  if(owned.includes('planta')){const G=at(-11.2,8.8);add(G,cyl(.55,.4,.9),M(0xc96f43),0,.45);for(let i=0;i<7;i++)add(G,ball(.45),M(0x3fae5a),Math.sin(i*2.4)*.35,1.2+i*.17,Math.cos(i*2.4)*.35)}
  if(owned.includes('lampada')){const G=at(11.2,-9.2);add(G,cyl(.45,.5,.15),M(0x222a4a),0,.08);add(G,cyl(.07,.07,3),M(0x222a4a),0,1.6);add(G,cyl(.45,.75,.9,20,true),M(0xffd98a,.8),0,3.3).material.side=THREE.DoubleSide}
  if(owned.includes('tapete')){const G=at(4,5),s=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2,r=i%2?1:2.2;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}add(G,new THREE.ShapeGeometry(s),M(0xf5c531),0,.05).rotation.x=-Math.PI/2}
  if(owned.includes('quadro')){const G=at(-2.5,-9.75);add(G,boxg(2.2,1.8,.12),M(0x8a5a34),0,3.6);add(G,boxg(1.85,1.45,.14),M(0xf7f1e3),0,3.6,.02);add(G,ball(.32),M(0x2a2140),0,3.4,.1).scale.z=.2;for(const[x,y]of[[-.45,3.75],[-.16,4.02],[.16,4.02],[.45,3.75]])add(G,ball(.15),M(0x2a2140),x,y,.1).scale.z=.3}
  if(owned.includes('luzes')){const G=at(6,-9.8),cores=[0xff4fa8,0x35f3ff,0xf5ad17,0x39ff88];for(let i=0;i<17;i++){const x=(i-8)*.65;add(G,ball(.14),M(cores[i%4],1.3),x,4.6-Math.cos(x/5.2*Math.PI/2)*.6)}}
}
