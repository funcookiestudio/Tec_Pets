import * as THREE from 'three';
// Petshop: tudo por moedas do jogo. Itens com "lv" não têm preço: só o vínculo libera.
export const ITEMS={
  r_dog_0:{c:'racao',sp:'dog',tier:'basica',qt:10,p:20,i:'🦴',n:'Croquete de Íons',d:'Pacote com 10. Enche a barriga.'},
  r_dog_1:{c:'racao',sp:'dog',tier:'turbo',qt:10,p:35,i:'🧪',n:'Pasta de Plasma',d:'Pacote com 10. Barriga cheia e mais energia.'},
  r_dog_2:{c:'racao',sp:'dog',tier:'premium',qt:10,p:60,i:'🍱',n:'Banquete Quântico',d:'Pacote com 10. Barriga cheia, alegria e carinho.'},
  t_dog_0:{c:'petisco',sp:'dog',qt:5,p:25,i:'🦴',n:'Osso de Titânio',d:'Pacote com 5. Dá alegria e carinho.'},
  t_dog_1:{c:'petisco',sp:'dog',qt:5,p:25,i:'🍪',n:'Biscoito Pulsar',d:'Pacote com 5. Dá alegria e carinho.'},
  y_dog_0:{c:'toy',sp:'dog',shape:'osso',p:80,i:'🧲',n:'Osso magnético',d:'Brinquedo só deste pet. Aparece nas ações da sala.'},
  y_dog_1:{c:'toy',sp:'dog',shape:'disco',p:160,i:'🥏',n:'Disco antigravidade',d:'Brinquedo só deste pet. Aparece nas ações da sala.'},
  r_cat_0:{c:'racao',sp:'cat',tier:'basica',qt:10,p:20,i:'🐟',n:'Sardinha Fotônica',d:'Pacote com 10. Enche a barriga.'},
  r_cat_1:{c:'racao',sp:'cat',tier:'turbo',qt:10,p:35,i:'🥫',n:'Patê de Nebulosa',d:'Pacote com 10. Barriga cheia e mais energia.'},
  r_cat_2:{c:'racao',sp:'cat',tier:'premium',qt:10,p:60,i:'🍣',n:'Atum Criogênico',d:'Pacote com 10. Barriga cheia, alegria e carinho.'},
  t_cat_0:{c:'petisco',sp:'cat',qt:5,p:25,i:'🥛',n:'Leite de Via Láctea',d:'Pacote com 5. Dá alegria e carinho.'},
  t_cat_1:{c:'petisco',sp:'cat',qt:5,p:25,i:'🐠',n:'Peixinho Holográfico',d:'Pacote com 5. Dá alegria e carinho.'},
  y_cat_0:{c:'toy',sp:'cat',shape:'rato',p:80,i:'🐭',n:'Rato-drone',d:'Brinquedo só deste pet. Aparece nas ações da sala.'},
  y_cat_1:{c:'toy',sp:'cat',shape:'novelo',p:160,i:'🧶',n:'Novelo de fibra óptica',d:'Brinquedo só deste pet. Aparece nas ações da sala.'},
  r_rabbit_0:{c:'racao',sp:'rabbit',tier:'basica',qt:10,p:20,i:'🥕',n:'Cenoura de Fusão',d:'Pacote com 10. Enche a barriga.'},
  r_rabbit_1:{c:'racao',sp:'rabbit',tier:'turbo',qt:10,p:35,i:'🌾',n:'Feno Sintético',d:'Pacote com 10. Barriga cheia e mais energia.'},
  r_rabbit_2:{c:'racao',sp:'rabbit',tier:'premium',qt:10,p:60,i:'🥗',n:'Salada Hidropônica de Marte',d:'Pacote com 10. Barriga cheia, alegria e carinho.'},
  t_rabbit_0:{c:'petisco',sp:'rabbit',qt:5,p:25,i:'🟩',n:'Cubo de Clorofila',d:'Pacote com 5. Dá alegria e carinho.'},
  t_rabbit_1:{c:'petisco',sp:'rabbit',qt:5,p:25,i:'🍀',n:'Trevo Neon',d:'Pacote com 5. Dá alegria e carinho.'},
  y_rabbit_0:{c:'toy',sp:'rabbit',shape:'roda',p:80,i:'🎡',n:'Roda de propulsão',d:'Brinquedo só deste pet. Aparece nas ações da sala.'},
  y_rabbit_1:{c:'toy',sp:'rabbit',shape:'cenoura',p:160,i:'🥕',n:'Cenoura saltitante',d:'Brinquedo só deste pet. Aparece nas ações da sala.'},
  r_hamster_0:{c:'racao',sp:'hamster',tier:'basica',qt:10,p:20,i:'🌻',n:'Sementes de Cometa',d:'Pacote com 10. Enche a barriga.'},
  r_hamster_1:{c:'racao',sp:'hamster',tier:'turbo',qt:10,p:35,i:'🌰',n:'Noz de Grafeno',d:'Pacote com 10. Barriga cheia e mais energia.'},
  r_hamster_2:{c:'racao',sp:'hamster',tier:'premium',qt:10,p:60,i:'🥜',n:'Mix Supernova',d:'Pacote com 10. Barriga cheia, alegria e carinho.'},
  t_hamster_0:{c:'petisco',sp:'hamster',qt:5,p:25,i:'🧀',n:'Queijo Lunar',d:'Pacote com 5. Dá alegria e carinho.'},
  t_hamster_1:{c:'petisco',sp:'hamster',qt:5,p:25,i:'🌽',n:'Grão Turbo',d:'Pacote com 5. Dá alegria e carinho.'},
  y_hamster_0:{c:'toy',sp:'hamster',shape:'esfera',p:80,i:'🔮',n:'Esfera giroscópica',d:'Brinquedo só deste pet. Aparece nas ações da sala.'},
  y_hamster_1:{c:'toy',sp:'hamster',shape:'tunel',p:160,i:'🕳️',n:'Túnel de dobra',d:'Brinquedo só deste pet. Aparece nas ações da sala.'},
  r_cockatiel_0:{c:'racao',sp:'cockatiel',tier:'basica',qt:10,p:20,i:'🌾',n:'Alpiste Estelar',d:'Pacote com 10. Enche a barriga.'},
  r_cockatiel_1:{c:'racao',sp:'cockatiel',tier:'turbo',qt:10,p:35,i:'💎',n:'Painço de Cristal',d:'Pacote com 10. Barriga cheia e mais energia.'},
  r_cockatiel_2:{c:'racao',sp:'cockatiel',tier:'premium',qt:10,p:60,i:'🍊',n:'Fruta Orbital',d:'Pacote com 10. Barriga cheia, alegria e carinho.'},
  t_cockatiel_0:{c:'petisco',sp:'cockatiel',qt:5,p:25,i:'🌞',n:'Semente Solar',d:'Pacote com 5. Dá alegria e carinho.'},
  t_cockatiel_1:{c:'petisco',sp:'cockatiel',qt:5,p:25,i:'💧',n:'Gota de Néctar Iônico',d:'Pacote com 5. Dá alegria e carinho.'},
  y_cockatiel_0:{c:'toy',sp:'cockatiel',shape:'poleiro',p:80,i:'🪵',n:'Poleiro de levitação',d:'Brinquedo só deste pet. Aparece nas ações da sala.'},
  y_cockatiel_1:{c:'toy',sp:'cockatiel',shape:'espelho',p:160,i:'🪞',n:'Espelho-holograma',d:'Brinquedo só deste pet. Aparece nas ações da sala.'},
  r_bee_0:{c:'racao',sp:'bee',tier:'basica',qt:10,p:20,i:'🍯',n:'Néctar de Plasma',d:'Pacote com 10. Enche a barriga.'},
  r_bee_1:{c:'racao',sp:'bee',tier:'turbo',qt:10,p:35,i:'🌼',n:'Pólen Nanométrico',d:'Pacote com 10. Barriga cheia e mais energia.'},
  r_bee_2:{c:'racao',sp:'bee',tier:'premium',qt:10,p:60,i:'🫙',n:'Mel de Antimatéria',d:'Pacote com 10. Barriga cheia, alegria e carinho.'},
  t_bee_0:{c:'petisco',sp:'bee',qt:5,p:25,i:'💧',n:'Gota de Hidromel',d:'Pacote com 5. Dá alegria e carinho.'},
  t_bee_1:{c:'petisco',sp:'bee',qt:5,p:25,i:'🌸',n:'Flor de Luz',d:'Pacote com 5. Dá alegria e carinho.'},
  y_bee_0:{c:'toy',sp:'bee',shape:'flor',p:80,i:'📡',n:'Flor-radar',d:'Brinquedo só deste pet. Aparece nas ações da sala.'},
  y_bee_1:{c:'toy',sp:'bee',shape:'aneis',p:160,i:'⭕',n:'Anéis de voo',d:'Brinquedo só deste pet. Aparece nas ações da sala.'},
  av:{c:'vacina',dias:7,p:40,i:'🛰️',n:'Antivírus Orbital',d:'Protege do bug de sistema por 7 dias.'},
  fe:{c:'vacina',dias:15,p:60,i:'🛡️',n:'Escudo Antiferrugem',d:'Protege das juntas rangendo por 15 dias.'},
  fw:{c:'vacina',dias:30,p:90,i:'💾',n:'Firmware Vital',d:'Protege da bateria viciada por 30 dias.'},
  kit:{c:'vacina',p:30,i:'🧰',n:'Kit de Reparo',d:'Conserta o problema de quem ficou sem vacina.'},
  capacete:{c:'hat',n:'Capacete espacial',i:'🪐',p:180}, visor:{c:'hat',n:'Visor neon',i:'🕶️',p:110},
  mochila:{c:'cloth',n:'Mochila a jato',i:'🚀',p:200}, traje:{c:'cloth',n:'Traje de astronauta',i:'👨‍🚀',p:220}, asas:{c:'cloth',n:'Asas holográficas',i:'🪽',p:240},
  capsula:{c:'deco',n:'Cama-cápsula',i:'🛌',p:220}, aliena:{c:'deco',n:'Planta alienígena',i:'👽',p:110}, aquario:{c:'deco',n:'Aquário de gravidade zero',i:'🫧',p:180},
  janela:{c:'deco',n:'Janela para o espaço',i:'🌌',p:160}, aspirador:{c:'deco',n:'Robô aspirador',i:'🤖',p:130},
  bone:{c:'hat',n:'Boné',i:'🧢',p:60}, gorro:{c:'hat',n:'Gorro',i:'❄️',p:80}, laco:{c:'hat',n:'Laço',i:'🎀',p:50},
  cartola:{c:'hat',n:'Cartola',i:'🎩',p:150}, coroa:{c:'hat',n:'Coroa',i:'👑',lv:4},
  cachecol:{c:'cloth',n:'Cachecol',i:'🧣',p:70}, gravata:{c:'cloth',n:'Gravata',i:'👔',p:60}, capa:{c:'cloth',n:'Capa de herói',i:'🦸',p:120},
  coleira:{c:'cloth',n:'Coleira com nome',i:'🏷️',lv:3},
  bola_r:{c:'toy',n:'Bola vermelha',i:'🔴',p:40,cor:0xff4458}, bola_b:{c:'toy',n:'Bola azul',i:'🔵',p:40,cor:0x3f7bff}, bola_n:{c:'toy',n:'Bola neon',i:'🟢',p:90,cor:0x39ff88,brilho:1},
  planta:{c:'deco',n:'Planta',i:'🪴',p:80}, lampada:{c:'deco',n:'Luminária',i:'💡',p:100}, tapete:{c:'deco',n:'Tapete estrela',i:'⭐',p:120},
  quadro:{c:'deco',n:'Quadro de patinha',i:'🖼️',p:90}, luzes:{c:'deco',n:'Varal de luzes',i:'✨',p:140}
};
export const TABS=[['racao','🍖 Rações'],['petisco','🍬 Petiscos'],['vacina','💉 Vacinas'],['toy','🧸 Brinquedos'],['hat','🎩 Cabeça'],['cloth','👕 Roupas'],['deco','🪴 Enfeites']];
export const SICK={av:'🐞 Bug de sistema',fe:'🔩 Juntas rangendo',fw:'🔋 Bateria viciada'};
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
  if(id==='capacete'){const o=add(G,ball(w*.66),new THREE.MeshStandardMaterial({color:0x9fe8ff,transparent:true,opacity:.28,roughness:.05,metalness:.6,depthWrite:false}),0,-w*.28);o.castShadow=false;const a=add(G,new THREE.TorusGeometry(w*.46,w*.06,10,32),M(0xe8eaf6),0,-w*.72);a.rotation.x=Math.PI/2}
  if(id==='visor'){add(G,boxg(w*.8,w*.16,w*.08),M(0x35f3ff,.9),0,-w*.3,w*.52);for(const d of[-1,1])add(G,boxg(w*.07,w*.12,w*.5),M(0x222a4a),d*w*.42,-w*.3,w*.28)}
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
  if(id==='mochila'){for(const d of[-1,1]){add(G,cyl(r*.34,r*.34,r*1.3),M(0xdde4f5),d*r*.42,-r*.4,-r*1.35);const f=add(G,new THREE.ConeGeometry(r*.24,r*.7,12),M(0xff8a2a,1.2),d*r*.42,-r*1.4,-r*1.35);f.rotation.x=Math.PI}ring(0x222a4a,r*.1)}
  if(id==='traje'){ring(0xeef1fb,r*.28);add(G,boxg(r*1.1,r*.8,r*.3),M(0xeef1fb),0,-r*.6,r*.95);for(const[x,c]of[[-.25,0xff4458],[0,0x39ff88],[.25,0x35f3ff]])add(G,ball(r*.09),M(c,1),r*x,-r*.55,r*1.14)}
  if(id==='asas'){const m=new THREE.MeshStandardMaterial({color:0x7ff6ff,emissive:0x35f3ff,emissiveIntensity:.6,transparent:true,opacity:.55,side:THREE.DoubleSide});for(const d of[-1,1]){const o=add(G,new THREE.CircleGeometry(r*1.1,6),m,d*r*1.45,r*.1,-r*1.2);o.scale.set(1,.55,1);o.rotation.set(0,d*.35,d*.45)}}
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
const AT={planta:[-11.2,8.8],lampada:[11.2,-9.2],tapete:[4,5],quadro:[-2.5,-9.75],luzes:[6,-9.8],capsula:[-10.7,-2.6],aliena:[11.2,8.8],aquario:[-2.6,9],janela:[-7,-9.85],aspirador:[2,3.8]};
export function decorMesh(id){
  const G=new THREE.Group();
  if(id==='planta'){add(G,cyl(.55,.4,.9),M(0xc96f43),0,.45);for(let i=0;i<7;i++)add(G,ball(.45),M(0x3fae5a),Math.sin(i*2.4)*.35,1.2+i*.17,Math.cos(i*2.4)*.35)}
  if(id==='lampada'){add(G,cyl(.45,.5,.15),M(0x222a4a),0,.08);add(G,cyl(.07,.07,3),M(0x222a4a),0,1.6);add(G,cyl(.45,.75,.9,20,true),M(0xffd98a,.8),0,3.3).material.side=THREE.DoubleSide}
  if(id==='tapete'){const h=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2,r=i%2?1:2.2;h[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}add(G,new THREE.ShapeGeometry(h),M(0xf5c531),0,.05).rotation.x=-Math.PI/2}
  if(id==='quadro'){add(G,boxg(2.2,1.8,.12),M(0x8a5a34),0,3.6);add(G,boxg(1.85,1.45,.14),M(0xf7f1e3),0,3.6,.02);add(G,ball(.32),M(0x2a2140),0,3.4,.1).scale.z=.2;for(const[x,y]of[[-.45,3.75],[-.16,4.02],[.16,4.02],[.45,3.75]])add(G,ball(.15),M(0x2a2140),x,y,.1).scale.z=.3}
  if(id==='luzes'){const cores=[0xff4fa8,0x35f3ff,0xf5ad17,0x39ff88];for(let i=0;i<17;i++){const x=(i-8)*.65;add(G,ball(.14),M(cores[i%4],1.3),x,4.6-Math.cos(x/5.2*Math.PI/2)*.6)}}
  if(id==='capsula'){add(G,boxg(1.9,.5,3),M(0xdde4f5),0,.25);add(G,boxg(1.6,.2,2.6),M(0x46579f),0,.58);const o=add(G,new THREE.CylinderGeometry(.95,.95,2.8,24,1,true,-Math.PI/2,Math.PI),new THREE.MeshStandardMaterial({color:0x9fe8ff,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}),0,.6);o.rotation.x=Math.PI/2;o.castShadow=false}
  if(id==='aliena'){add(G,cyl(.5,.35,.7),M(0x6a4fc4),0,.35);for(let i=0;i<5;i++){const a=i*1.26,o=add(G,cyl(.06,.1,1.6),M(0x2fbf9a),Math.sin(a)*.25,1.4,Math.cos(a)*.25);o.rotation.set(Math.cos(a)*.3,0,-Math.sin(a)*.3);add(G,ball(.22),M(0xff5fd2,.9),Math.sin(a)*.5,2.2,Math.cos(a)*.5)}}
  if(id==='aquario'){add(G,cyl(.8,.9,.4),M(0x222a4a),0,.2);add(G,ball(1),new THREE.MeshStandardMaterial({color:0x5fd8ff,transparent:true,opacity:.3,depthWrite:false}),0,1.45);for(const[x,y,c]of[[-.3,1.3,0xf5ad17],[.35,1.75,0xff4f8b],[.1,1.05,0x39ff88]])add(G,ball(.18),M(c,.7),x,y,0).scale.set(1.5,.8,.6)}
  if(id==='janela'){add(G,new THREE.TorusGeometry(1.25,.18,10,40),M(0x8890b0),0,4.3);add(G,new THREE.CircleGeometry(1.2,32),M(0x070a20,1),0,4.3);for(let i=0;i<18;i++)add(G,ball(.035),M(0xffffff,1.5),Math.sin(i*5.1)*(i%6)*.18,4.3+Math.cos(i*3.3)*(i%5)*.2,.05);add(G,ball(.35),M(0xff8a5a,.5),.4,4.6,.06).scale.z=.2}
  if(id==='aspirador'){add(G,cyl(.8,.85,.35),M(0xdde4f5),0,.2);add(G,cyl(.3,.3,.12),M(0x222a4a),0,.44);add(G,ball(.1),M(0x35f3ff,1.3),0,.5,.55)}
  return G;
}
export function decorate(group,owned){
  let D=group.getObjectByName('deco');if(D)D.removeFromParent();D=new THREE.Group();D.name='deco';group.add(D);
  for(const id of owned)if(AT[id]){const G=decorMesh(id);G.position.set(AT[id][0],0,AT[id][1]);D.add(G)}
}
// brinquedos e comida em 3D (na loja e durante a brincadeira); medem cerca de 1 unidade
export function thing(id){
  const it=ITEMS[id],G=new THREE.Group(),torus=(R,t,c,e)=>add(G,new THREE.TorusGeometry(R,t,10,32),M(c,e),0,.6);
  if(!it){add(G,boxg(.6,.6,.6),M(0x8fa4ff,.4),0,.3);return G}
  if(it.c==='racao'){add(G,cyl(.55,.42,.3),M(0xf5ad17),0,.15);const c={basica:0x35c8d8,turbo:0xff5468,premium:0xff8fc0}[it.tier];for(let i=0;i<14;i++)add(G,new THREE.DodecahedronGeometry(.12),M(c,.5),Math.cos(i*2.4)*(i%5)*.09,.34+(i%3)*.05,Math.sin(i*2.4)*(i%5)*.09)}
  else if(it.c==='petisco'){add(G,new THREE.OctahedronGeometry(.42),M(0xffc83d,.5),0,.6)}
  else if(it.c==='vacina'){add(G,cyl(.22,.22,.8),M(0x9fe8ff,.6),0,.7);add(G,cyl(.25,.25,.15),M(0xf5ad17),0,1.18);add(G,cyl(.04,.04,.35),M(0xdde4f5),0,.15)}
  else{const h=it.shape;
    if(h==='osso'){add(G,cyl(.14,.14,.9),M(0xdde4f5),0,.35).rotation.z=Math.PI/2;for(const x of[-.5,.5])for(const y of[.22,.48])add(G,ball(.17),M(0x35c8d8,.3),x,y)}
    if(h==='disco'){add(G,cyl(.65,.65,.1),M(0xff4fa8,.3),0,.5);torus(.66,.06,0x35f3ff,1).rotation.x=Math.PI/2;G.children[1].position.y=.5}
    if(h==='rato'){add(G,ball(.35),M(0x8890b0),0,.35).scale.z=1.5;for(const x of[-.2,.2])add(G,ball(.14),M(0xff8fc0),x,.65,.25);add(G,cyl(.03,.03,.7),M(0x35f3ff,1),0,.3,-.75).rotation.x=Math.PI/2}
    if(h==='novelo'){add(G,ball(.45),M(0x6a4fc4),0,.5);for(const a of[0,1,2]){const o=torus(.47,.03,0x35f3ff,1.2);o.position.y=.5;o.rotation.set(a,a*1.7,0)}}
    if(h==='roda'){torus(.65,.08,0xf5ad17);for(const a of[0,1,2])add(G,boxg(1.3,.05,.05),M(0xdde4f5),0,.6).rotation.z=a*Math.PI/3}
    if(h==='cenoura'){add(G,new THREE.ConeGeometry(.28,.9,12),M(0xff8a2a,.3),0,.55).rotation.x=Math.PI;add(G,new THREE.ConeGeometry(.2,.35,6),M(0x39ff88,.6),0,1.15)}
    if(h==='esfera'){add(G,ball(.6),new THREE.MeshStandardMaterial({color:0x9fe8ff,transparent:true,opacity:.3,depthWrite:false}),0,.65);torus(.6,.04,0x35f3ff,1).position.y=.65}
    if(h==='tunel'){const o=add(G,new THREE.CylinderGeometry(.55,.55,1.3,24,1,true),M(0x6a4fc4,.3),0,.55);o.rotation.x=Math.PI/2;o.material.side=THREE.DoubleSide;for(const z of[-.65,.65])torus(.55,.06,0x35f3ff,1).position.set(0,.55,z)}
    if(h==='poleiro'){add(G,cyl(.07,.07,1.1),M(0x8a5a34),0,.8).rotation.z=Math.PI/2;torus(.3,.05,0x35f3ff,1.2).rotation.x=Math.PI/2;G.children[1].position.y=.3}
    if(h==='espelho'){add(G,cyl(.55,.55,.06),M(0x9fe8ff,.6),0,.75).rotation.x=Math.PI/2;torus(.57,.06,0xf5ad17).position.y=.75;add(G,cyl(.3,.4,.15),M(0x222a4a),0,.08)}
    if(h==='flor'){add(G,cyl(.05,.05,.9),M(0x3fae5a),0,.45);for(let i=0;i<6;i++){const a=i*Math.PI/3;add(G,ball(.22),M(0xff5fd2,.6),Math.cos(a)*.3,1+Math.sin(a)*.3)}add(G,ball(.18),M(0xf5c531,1),0,1,.1)}
    if(h==='aneis'){for(const[x,y]of[[-.55,.5],[0,1],[.55,.6]])torus(.32,.05,0x35f3ff,1.2).position.set(x,y,0)}
  }
  return G;
}
