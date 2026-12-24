// Efeitos de recompensa. Observa o que mudou no jogo (moedas, necessidades, vínculo, missões, compras, truques)
// e comemora na tela. Não altera valores nem o save: só lê.
import * as THREE from 'three';
const calmo=matchMedia('(prefers-reduced-motion: reduce)');
const cv=document.createElement('canvas');cv.id='vfx';cv.setAttribute('aria-hidden','true');document.body.append(cv);
const g=cv.getContext('2d');let W=0,H=0;
function mede(){const d=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)}
addEventListener('resize',mede);mede();
const IMG={};const img=n=>IMG[n]??=Object.assign(new Image(),{src:`ui-${n}.webp`});
['moeda','amor','comida','energia','bola','banho','interagir','trofeu','saude','amizades'].forEach(img);
const rnd=(a,b)=>a+Math.random()*(b-a),CORES=['#35f3ff','#f5ad17','#ff5fa8','#7dff8a','#b58cff','#ffffff'];
let P=[],rodando=false,antes=0;
function poe(p){if(P.length<260)P.push({t:0,vx:0,vy:0,g:0,rot:0,vr:0,de:0,...p});if(!rodando){rodando=true;antes=performance.now();requestAnimationFrame(passo)}}
function estrela(x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,k=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}g.closePath()}
function passo(agora){
  const dt=Math.min(.05,(agora-antes)/1000);antes=agora;g.clearRect(0,0,W,H);
  P=P.filter(p=>{
    if(p.de>0){p.de-=dt;return true}
    p.t+=dt;const k=p.t/p.vida;if(k>=1){p.fim?.();return false}
    let x,y;
    if(p.alvo){const e=k*k,u=1-e; // voa em curva até o contador
      x=u*u*p.x+2*u*e*p.cx+e*e*p.alvo.x;y=u*u*p.y+2*u*e*p.cy+e*e*p.alvo.y}
    else{p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;x=p.x;y=p.y}
    g.save();g.globalAlpha=p.alvo?1:Math.min(1,(1-k)*2.5);g.translate(x,y);g.rotate(p.rot+=p.vr*dt);
    if(p.tipo==='img'){const s=p.s*Math.min(1,p.t*9);const m=img(p.img);if(m.complete&&m.naturalWidth)g.drawImage(m,-s/2,-s/2,s,s)}
    else if(p.tipo==='estrela'){g.fillStyle=p.cor;estrela(0,0,p.s*(1-k*.5));g.fill()}
    else if(p.tipo==='papel'){g.fillStyle=p.cor;g.fillRect(-p.s/2,-p.s,p.s,p.s*2*Math.abs(Math.cos(p.t*9))+2)}
    else if(p.tipo==='anel'){g.strokeStyle=p.cor;g.lineWidth=6*(1-k)+1;g.beginPath();g.arc(0,0,p.s*Math.sqrt(k),0,7);g.stroke()}
    else{const s=k<.15?k/.15*1.25:1.25-Math.min(.25,(k-.15)*2);g.scale(s,s);g.font=`900 ${p.s}px 'Nunito Sans',system-ui,sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#12162e';g.strokeText(p.txt,0,0);g.fillStyle=p.cor;g.fillText(p.txt,0,0)}
    g.restore();return true});
  if(P.length)requestAnimationFrame(passo);else{rodando=false;g.clearRect(0,0,W,H)}
}
// ----- efeitos prontos -----
export function brilho(x,y,n=14,cor){
  if(calmo.matches)n=Math.min(n,5);
  for(let i=0;i<n;i++){const a=rnd(0,6.28),v=rnd(70,260);poe({tipo:'estrela',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,g:330,s:rnd(5,11),cor:cor||CORES[i%CORES.length],vida:rnd(.6,1.1),vr:rnd(-5,5)})}
  if(!calmo.matches)poe({tipo:'anel',x,y,s:70,cor:cor||'#35f3ff',vida:.5});
}
const recentes=[];
export function texto(x,y,txt,cor='#fff',s=20,de=0){
  x=Math.max(60,Math.min(W-60,x));const agora=performance.now();
  while(recentes.length&&agora-recentes[0].t>900)recentes.shift();
  while(recentes.some(r=>Math.abs(r.x-x)<110&&Math.abs(r.y-y)<26))y-=28; // não escreve um por cima do outro
  recentes.push({x,y,t:agora});poe({tipo:'texto',x,y,vy:-42,txt,cor,s,vida:1.4,de});
}
export function sobem(x,y,nome,n=5){for(let i=0;i<(calmo.matches?2:n);i++)poe({tipo:'img',img:nome,x:x+rnd(-45,45),y:y+rnd(-10,30),vx:rnd(-25,25),vy:rnd(-130,-60),s:rnd(24,38),vida:rnd(.9,1.4),de:i*.07})}
export function voa(nome,x,y,alvo,n,chegou){
  for(let i=0;i<(calmo.matches?1:n);i++)poe({tipo:'img',img:nome,x:x+rnd(-30,30),y:y+rnd(-30,30),alvo,cx:(x+alvo.x)/2+rnd(-160,160),cy:Math.min(y,alvo.y)-rnd(20,140),s:30,vida:rnd(.65,.9),de:i*.06,fim:i===0?chegou:()=>brilho(alvo.x,alvo.y,3,'#ffd75a')});
}
export function confete(n=90){if(calmo.matches)return;for(let i=0;i<n;i++)poe({tipo:'papel',x:rnd(0,W),y:rnd(-H*.3,-10),vx:rnd(-40,40),vy:rnd(120,260),g:60,s:rnd(5,8),cor:CORES[i%CORES.length],vida:rnd(1.8,2.8),vr:rnd(-6,6)})}
// ----- som curto de vitória (só depois do primeiro toque, como o navegador exige) -----
let ac=null,tocou=false;addEventListener('pointerdown',()=>tocou=true,{once:true});
function som(notas){if(!tocou)return;try{ac??=new AudioContext();notas.forEach((f,i)=>{const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+i*.09;o.type='triangle';o.frequency.value=f;v.gain.setValueAtTime(.12,t);v.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+.23)})}catch{}}
// ----- faixa de comemoração (uma de cada vez) -----
const fila=[];let aberta=false;
export function comemora(titulo,sub,icone='trofeu',forte=true){if(fila.length<4)fila.push([titulo,sub,icone,forte]);if(!aberta)proxima()}
function proxima(){
  const c=fila.shift();if(!c){aberta=false;return}aberta=true;const [titulo,sub,icone,forte]=c;
  const d=document.createElement('div');d.className='premio';d.setAttribute('role','status');
  const i=new Image();i.src=`ui-${icone}.webp`;i.alt='';const t=document.createElement('div');const b=document.createElement('b'),s=document.createElement('small');b.textContent=titulo;s.textContent=sub;t.append(b,s);d.append(i,t);document.body.append(d);
  const r=()=>d.getBoundingClientRect();
  setTimeout(()=>{const q=r();brilho(q.left+34,q.top+q.height/2,18,'#ffd75a');brilho(q.right-20,q.top+q.height/2,10)},220);
  if(forte){confete();som([523,659,784,1047])}else som([784,1047]);
  setTimeout(()=>{d.classList.add('sai');setTimeout(()=>{d.remove();proxima()},300)},forte?2600:1900);
}
// ----- observador do jogo -----
const G=()=>window.__game,v=new THREE.Vector3();
function telaPet(i){
  const gm=G(),r=gm?.residents?.[i];if(!r)return {x:W/2,y:H*.5};
  v.set(r.actor.x,1.1,r.actor.z).project(gm.view.cam);
  return {x:Math.max(40,Math.min(W-40,(v.x+1)/2*W)),y:Math.max(90,Math.min(H-110,(1-v.y)/2*H))};
}
const centro=sel=>{const e=document.querySelector(sel),r=e?.getBoundingClientRect();return r&&r.width?{x:r.left+r.width/2,y:r.top+r.height/2,e}:null};
const pula=e=>{if(!calmo.matches)e?.animate?.([{transform:'scale(1)'},{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:320,easing:'ease-out'})};
const NEC=[['food','comida','#ffb057','Nham!'],['energy','energia','#ffe45c','Energia!'],['fun','bola','#8dff6a','Oba!'],['clean','banho','#8fe9ff','Limpinho!'],['love','amor','#ff86c0','Amei!']];
let est=null;
function foto(s){return {desde:performance.now(),egg:!!s.egg,n:s.pets.length,coins:s.coins,inv:(s.inv?.length||0),pets:s.pets.map(d=>({lv:d.lv||0,care:d.care||0,sabe:Object.values(d.truques||{}).filter(t=>t?.p>=100).length,nec:NEC.map(([k])=>d[k]),soma:NEC.map(()=>0),subiu:NEC.map(()=>0),meu:NEC.map(()=>false),eraMeu:false}))}}
let toque=-1e9;
function olha(){
  const gm=G(),s=gm?.save;if(!s||document.hidden){est=null;return}
  const casa=!document.getElementById('room').hidden;
  if(!est||est.n!==s.pets.length){
    if(est&&s.pets.length>est.n){comemora('Novo amigo!',s.pets.at(-1).name+' chegou em casa','amizades');}
    est=foto(s);return}
  // moedas
  const dc=Math.round(s.coins-est.coins);
  const devolveuOvo=est.egg&&!s.egg;est.egg=!!s.egg;
  if(dc>=1&&dc<5000&&!devolveuOvo){
    const alvo=centro('#moedas')||centro('#shopCoins'),de=telaPet(s.sel);
    texto(de.x,de.y-40,'+'+dc+' moedas','#ffd75a',24);
    if(alvo){voa('moeda',de.x,de.y,alvo,Math.min(12,3+Math.ceil(dc/3)),()=>{pula(alvo.e.closest('#moedas,.chip')||alvo.e);som([1318,1760])})}
  }
  // compra: item novo na mochila, ou moedas gastas com uma loja aberta
  const loja=!document.getElementById('shop')?.hidden;
  if((s.inv?.length||0)>est.inv||(dc<0&&loja)){const c=centro('#shopBuy')||{x:W/2,y:H/2};brilho(c.x,c.y,26);texto(c.x,c.y-30,'É seu!','#35f3ff',26);som([659,880,1175])}
  est.coins=s.coins;est.inv=(s.inv?.length||0);
  const barras=document.querySelectorAll('#bars .bar');
  s.pets.forEach((d,i)=>{
    const a=est.pets[i];
    if((d.lv||0)>a.lv)comemora('Vínculo subiu!',d.name+' está mais perto de você','amor');
    else if((d.care||0)>a.care){comemora('Dia de cuidado!',d.name+' se sentiu amado','amor',false);if(casa){const p=telaPet(i);sobem(p.x,p.y,'amor',7)}}
    const sabe=Object.values(d.truques||{}).filter(t=>t?.p>=100).length;
    if(sabe>a.sabe)comemora('Truque aprendido!',d.name+' dominou um truque novo','interagir');
    a.lv=d.lv||0;a.care=d.care||0;a.sabe=sabe;
    // necessidades: junta o ganho e comemora uma vez só, quando ele para de subir (banho, sono)
    const agora=performance.now(),act=gm.residents?.[i]?.life?.act,meuAto=!!act?.player||act?.id==='esconde',pedido=meuAto||a.eraMeu||(i===s.sel&&agora-toque<8000);
    a.eraMeu=meuAto;
    NEC.forEach(([k,ic,cor,fala],j)=>{
      const dif=d[k]-a.nec[j];a.nec[j]=d[k];
      if(dif>0){a.soma[j]+=dif;a.subiu[j]=agora;a.meu[j]||=pedido;return}
      if(dif<-1){a.soma[j]=0;a.meu[j]=false;return}
      if(!a.soma[j]||agora-a.subiu[j]<1400)return;
      const ganho=a.soma[j],meu=a.meu[j];a.soma[j]=0;a.meu[j]=false;
      if(ganho<(k==='energy'?14:6)||!casa)return;
      const p=telaPet(i);
      if(!meu){sobem(p.x,p.y,ic,1);return} // o pet fez sozinho: só um sinal discreto, sem som
      sobem(p.x,p.y,ic,4);texto(p.x,p.y-55,fala,cor,22);brilho(p.x,p.y,8,cor);som([880,1175]);
      if(i===s.sel&&barras[j]){pula(barras[j]);const b=barras[j].getBoundingClientRect();brilho(b.left+b.width/2,b.top+b.height/2,6,cor)}
      if(d[k]>=99&&i===s.sel)texto(p.x,p.y-85,'Cheio! ⭐','#ffd75a',22,.25);
    });
  });
  // missões e conquistas prontas para receber
  const mb=document.getElementById('missBtn'),n=+document.getElementById('missN').textContent||0;
  if(!casa||!mb.dataset.pronto)return;
  // nos primeiros segundos só anota o que já estava liberado
  if(performance.now()-est.desde>3000&&est.miss!==undefined&&n>est.miss){comemora('Prêmio liberado!','Toque em Missões para pegar','missoes');const b=centro('#missBtn');if(b){brilho(b.x,b.y,16,'#ffd75a');pula(b.e)}}
  est.miss=n;
}
setInterval(olha,200);
// resposta imediata ao toque em qualquer botão de ação
addEventListener('pointerdown',e=>{const b=e.target.closest?.('button');if(!b||b.disabled)return;toque=performance.now();
  brilho(e.clientX,e.clientY,b.matches('.go,#interBtn,.mi>button,.diploma button')?14:5)},true);
window.__vfx={brilho,texto,sobem,voa,confete,comemora};
