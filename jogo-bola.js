import {nearestFree} from './house.js';
// Buscar a bola: puxe para trás e solte, como um estilingue. O pet corre, pega e traz.
const ORIGEM={x:-5.5,z:7.6},ESPERA={x:-3.6,z:6.9},MAX=13;
// paredes de dentro (com o vão das portas) e de fora: a bola passa por cima dos móveis, mas quica nas paredes
const porta=v=>{const a=Math.abs(v);return a>4.3&&a<7.7},portaX=v=>{const a=Math.abs(v);return a>3.5&&a<6.5};
export function trajeto(ang,forca){
  let x=ORIGEM.x,z=ORIGEM.z,vx=Math.sin(ang),vz=-Math.cos(ang);const n=Math.round((2+forca*(MAX-2))/.25),L=[{x,z}];
  for(let i=0;i<n;i++){let nx=x+vx*.25,nz=z+vz*.25;
    if(Math.abs(nx)>11.2||(nx<0)!==(x<0)&&!portaX(z)){vx=-vx;nx=x+vx*.25}
    if(nz>8.9||nz<-9.2||(nz<0)!==(z<0)&&!porta(x)){vz=-vz;nz=z+vz*.25}
    x=nx;z=nz;L.push({x,z})}
  const q=nearestFree(x,z);L.push(q);return L;
}
const altura=(k,f)=>{const a=1.5+f*2.5;return .35+(k<.72?Math.sin(k/.72*Math.PI)*a:Math.abs(Math.sin((k-.72)/.28*Math.PI*2))*.5*(1-k)/.28)};
export const jogoBola={id:'bola',n:'Buscar a bola',i:'🎾',d:'Mire, lance e veja seu pet correr atrás.',
  pode:d=>d.sick?'Doente':d.energy<15?'Cansado':'',
  cria(c){
    const {ball,life,THREE}=c,nome=c.d.name,pontos=[],G=new THREE.Group();c.scene.add(G);
    const mat=new THREE.MeshBasicMaterial({color:0x35f3ff}),gp=new THREE.SphereGeometry(.13,8,6);for(let i=0;i<16;i++){const o=new THREE.Mesh(gp,mat);o.visible=false;G.add(o);pontos.push(o)}
    const anel=(r,cor)=>{const o=new THREE.Mesh(new THREE.RingGeometry(r*.72,r,36),new THREE.MeshBasicMaterial({color:cor,transparent:true,opacity:.85,side:THREE.DoubleSide}));o.rotation.x=-Math.PI/2;o.position.y=.07;G.add(o);return o};
    const alvo=anel(1.1,0xf5ad17),cai=anel(.4,0x35f3ff);cai.visible=false;
    let st='',t=0,mira=null,L=null,forca=0,ang=0,dur=1,caiu=false,acertou=false,lances=0,mosca=0,pago=true;
    const ato=a=>life.start({id:'mini',player:true,label:'brincando de buscar',...a});
    const vai=s=>{st=s;t=0};
    const novoAlvo=()=>{let q;for(let i=0;i<20;i++){q=trajeto((Math.random()-.5)*2.2,.25+Math.random()*.7).at(-1);if(Math.hypot(q.x-ORIGEM.x,q.z-ORIGEM.z)>3)break}alvo.position.x=q.x;alvo.position.z=q.z};
    const some=()=>{for(const p of pontos)p.visible=false;cai.visible=false};
    const chama=()=>{vai('chega');c.camera(ORIGEM.x+1,4.2);c.ui(`<p>${nome} está vindo...</p>`);ato({spot:{...nearestFree(ESPERA.x,ESPERA.z),yaw:Math.PI},perform:'greet',sec:1.2,onEnd:pronto})};
    const pronto=()=>{if(st==='fora')return;vai('mira');pago=false;ball.visible=true;ball.position.set(ORIGEM.x,.35,ORIGEM.z);novoAlvo();c.camera(ORIGEM.x+1,4.2);
      c.ui(`<p>👇 Puxe para trás e solte. Tente cair no círculo dourado!</p>`)};
    const lanca=()=>{lances++;caiu=false;dur=.7+L.length*.25/9;const q=L.at(-1);acertou=Math.hypot(q.x-alvo.position.x,q.z-alvo.position.z)<1.15;some();vai('voa');c.som(500,2);c.ui(`<p>Vai, ${nome}! 🏃</p>`);
      const de=Math.atan2(q.x-c.actor.x,q.z-c.actor.z);ato({label:'correndo atrás da bola',spot:{...q,yaw:de},perform:'look',sec:99})};
    const volta=()=>{vai('volta');c.som(c.voz,2);ato({label:'trazendo a bola',carry:true,spot:{...nearestFree(ORIGEM.x+.9,ORIGEM.z-.6),yaw:0},perform:'love',sec:1.6,onEnd:rodada})};
    const rodada=()=>{if(pago||st==='fora')return;pago=true;vai('fim');if(acertou)mosca++;ball.position.set(ORIGEM.x,.35,ORIGEM.z);
      const g=c.premio({alvo:acertou}),cansou=jogoBola.pode(c.d);c.fx('heart');
      c.ui(`<p><b>${acertou?'🎯 Na mosca! ':''}${nome} trouxe a bola!</b><br>🎾 +${g.fun}${g.cheio?' · 💙 vínculo':' · prêmio cheio volta amanhã'}<br>Lançamentos: ${lances} · No círculo: ${mosca}</p>`,[cansou?null:['🎾 Lançar de novo',()=>{const p=nearestFree(ESPERA.x,ESPERA.z);vai('chega');ato({spot:{...p,yaw:Math.PI},perform:'look',sec:.4,onEnd:pronto})}],['Sair',c.sai]],cansou&&`${nome} cansou por hoje. Hora de descansar!`)};
    chama();
    return {
      down(e){if(st==='mira')mira={x:e.clientX,y:e.clientY}},
      move(e){if(!mira||st!=='mira')return;const dx=mira.x-e.clientX,dy=(mira.y-e.clientY)/.61,m=Math.hypot(dx,dy);forca=Math.min(1,m/(Math.min(innerWidth,innerHeight)*.38));if(forca<.1){some();L=null;return}
        // puxar para baixo lança para o fundo da casa
        ang=Math.atan2(dx,-dy);L=trajeto(ang,forca);const q=L.at(-1);cai.visible=true;cai.position.x=q.x;cai.position.z=q.z;
        pontos.forEach((o,i)=>{const k=(i+1)/(pontos.length+1),p=L[Math.min(L.length-1,k*L.length|0)];o.visible=true;o.position.set(p.x,altura(k,forca),p.z)})},
      up(e,cancela){const foi=mira&&L&&!cancela&&st==='mira';mira=null;if(foi)lanca();else some();if(!foi)L=null},
      update(dt){t+=dt;alvo.material.opacity=.6+Math.sin(performance.now()/250)*.25;
        if(st==='voa'){const k=Math.min(1,t/dur),i=k*(L.length-1),a=L[i|0],b=L[Math.min(L.length-1,(i|0)+1)],f=i%1;
          ball.position.set(a.x+(b.x-a.x)*f,altura(k,forca),a.z+(b.z-a.z)*f);ball.rotation.x+=dt*9;
          c.camera((ball.position.x+c.actor.x)/2,(ball.position.z+c.actor.z)/2+1);
          if(k>=1&&!caiu){caiu=true;ball.position.y=.35;c.som(300,1);if(acertou){c.fala('🎯 Na mosca!');c.som(900,3)}}
          if(caiu&&(life.act?.phase==='do'||!life.act&&!life.exit||t>45))volta()}
        else if(st==='volta'){c.camera(c.actor.x,c.actor.z);if(t>45||!life.act&&!life.exit)rodada()}
        else if(st==='chega'&&(t>30||t>1&&!life.act&&!life.exit))pronto()},
      fim(){st='fora';c.scene.remove(G);G.traverse(o=>{o.geometry?.dispose()});ball.visible=true;ball.position.y=.35}
    };
  }};
