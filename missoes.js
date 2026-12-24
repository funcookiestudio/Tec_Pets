import {trabalho,totalTurnos,AREAS} from './empregos.js';
import {CURSOS} from './estudos.js';
import {nivelDe} from './lacos.js';
import {truques,progresso,aprendidos} from './interacoes.js';
import {ITEMS} from './shop.js';
import {CASA} from './casa.js';
// Missões do dia, conquistas e eventos. Tudo opcional: não há sequência de dias, nem perda para quem não entra.
// ----- missões do dia: ev = o que conta. pode(save) evita sortear o que não dá para fazer -----
const m=(id,i,n,ev,meta,p,pode)=>({id,i,n,ev,meta,p,pode});
export const DIARIAS=[
  m('comida','🍖','Dê comida e espere comer','comer',2,12),m('banho','🛁','Dê um banho','banho',1,12),m('carinho','💙','Faça carinho 5 vezes','carinho',5,10),
  m('escova','🪥','Escove um pet','escovar',1,8),m('conversa','💬','Converse 2 vezes','conversar',2,10),m('foto','📷','Tire uma foto','foto',1,10),m('bola','🎾','Jogue bola 2 vezes','bola',2,10),
  m('treino','🎓','Treine 2 vezes','treino',2,14,s=>s.pets.some(d=>truques(d.type).some(t=>d.lv>=t.lv&&progresso(d,t.id)<100))),m('jogo','🕹️','Jogue 2 minijogos','jogo',2,14),
  m('casa','🏠','Veja um pet usar a casa 2 vezes','objeto',2,12),m('junto','💞','Junte dois pets 2 vezes','junto',2,14,s=>s.pets.length>1),m('turno','💼','Conclua um turno de trabalho','turno',1,15,s=>!!s.trab?.area)
];
export const POR_DIA=3;
// ----- conquistas: tem(save) lê o que já está no save, então o que você já fez vale -----
const soma=(s,f)=>s.pets.reduce((n,d)=>n+(f(d)||0),0),max=(s,f)=>Math.max(0,...s.pets.map(d=>f(d)||0)),inv=(s,f)=>new Set((s.inv||[]).filter(id=>ITEMS[id]&&f(ITEMS[id],id))).size;
const amigos=(s,n)=>Object.values(s.lacos||{}).filter(l=>nivelDe(l.p)>=n).length,tot=ev=>s=>s.miss.tot[ev]||0;
const c=(id,cat,i,n,d,meta,p,tem)=>({id,cat,i,n,d,meta,p,tem});
export const CATS={cuidados:'💧 Cuidados',vinculo:'💙 Vínculo',treino:'🎓 Treinamento',carreira:'💼 Carreira',estudos:'📚 Estudos',colecao:'🥚 Coleção',decoracao:'🛋️ Decoração',convivio:'💞 Convivência'};
export const CONQUISTAS=[
  c('dia1','cuidados','🌱','Primeiro dia','Complete um dia de cuidado',1,20,s=>soma(s,d=>d.care)),c('dia10','cuidados','🌿','Rotina de carinho','Some 10 dias de cuidado',10,50,s=>soma(s,d=>d.care)),c('dia50','cuidados','🌳','Tutor de ouro','Some 50 dias de cuidado',50,120,s=>soma(s,d=>d.care)),c('banhos','cuidados','🫧','Tudo brilhando','Dê 10 banhos',10,40,tot('banho')),
  c('lv1','vinculo','💙','Confiança','Um pet chega ao nível Confiança',1,25,s=>max(s,d=>d.lv)),c('lv3','vinculo','🧡','Família','Um pet chega ao nível Família',3,80,s=>max(s,d=>d.lv)),c('lv4','vinculo','💖','Inseparáveis','Um pet chega ao nível máximo',4,150,s=>max(s,d=>d.lv)),
  c('truque1','treino','🐾','Primeiro truque','Ensine um truque',1,30,s=>soma(s,d=>aprendidos(d).length)),c('truque3','treino','🎪','Show completo','Um pet aprende os 3 truques',3,80,s=>max(s,d=>aprendidos(d).length)),c('luzes5','treino','🎹','Boa memória','Chegue ao nível 5 nas Luzes',5,50,s=>s.mini?.rec||0),
  c('turno1','carreira','⏱️','Primeiro turno','Conclua um turno',1,20,s=>totalTurnos(trabalho(s))),c('turno20','carreira','🗓️','Mão na massa','Conclua 20 turnos',20,80,s=>totalTurnos(trabalho(s))),c('promo1','carreira','⭐','Promoção!','Suba de cargo',1,60,s=>Object.values(trabalho(s).cargos).reduce((a,b)=>a+b,0)),c('topo','carreira','🏆','No topo','Chegue ao último cargo de uma área',1,150,s=>Object.entries(trabalho(s).cargos).filter(([a,n])=>n>=AREAS[a].cargos.length-1).length),
  c('curso1','estudos','📖','Primeira formatura','Termine um curso',1,30,s=>Object.keys(trabalho(s).estudo.feitos).length),c('curso4','estudos','🎓','Sabe-tudo','Termine 4 cursos',4,80,s=>Object.keys(trabalho(s).estudo.feitos).length),c('cursos','estudos','🧠','Academia completa','Termine todos os cursos',Object.keys(CURSOS).length,150,s=>Object.keys(trabalho(s).estudo.feitos).length),
  c('pets2','colecao','🐾','Casa cheia de vida','Tenha 2 pets',2,40,s=>s.pets.length),c('pets4','colecao','🏡','Família grande','Tenha 4 pets',4,120,s=>s.pets.length),c('rara','colecao','🌈','Sorte rara','Tenha um pet de cor rara de ovo',1,80,s=>soma(s,d=>d.rara?1:0)),c('favs','colecao','😋','Paladar','Descubra 3 comidas favoritas',3,50,s=>soma(s,d=>Object.keys(d.found||{}).length)),c('foto1','colecao','📷','Para lembrar','Tire uma foto com um pet',1,20,tot('foto')),
  c('deco1','decoracao','🪴','Toque pessoal','Compre um enfeite',1,20,s=>inv(s,x=>x.c==='deco')),c('deco5','decoracao','✨','Decorador','Tenha 5 enfeites',5,60,s=>inv(s,x=>x.c==='deco')),c('nara1','decoracao','🚚','Entrega da Narabras','Compre um móvel na Narabras',1,30,s=>inv(s,x=>/^n[zc]$/.test(x.c))),c('naraz','decoracao','🧟','Casa assombrada','Tenha os 12 móveis Zumbi',12,150,s=>inv(s,x=>x.c==='nz')),c('narac','decoracao','🐙','Lar das profundezas','Tenha os 12 móveis Cthulhu',12,150,s=>inv(s,x=>x.c==='nc')),
  c('objeto1','convivio','🛋️','Sinta-se em casa','Um pet usa a casa',1,20,s=>max(s,d=>Object.keys(d.usou||{}).filter(k=>CASA[k]).length)),c('junto1','convivio','🤝','Brincando juntos','Dois pets fazem algo juntos',1,20,s=>Math.max(tot('junto')(s),Object.values(s.lacos||{}).filter(l=>l.p>0).length)),c('amigos','convivio','💞','Primeira amizade','Dois pets viram amigos',1,50,s=>amigos(s,2)),c('melhores','convivio','💖','Melhores amigos','Dois pets viram melhores amigos',1,120,s=>amigos(s,3)),c('pref','convivio','💡','Gosto próprio','Descubra o que um pet mais gosta de usar',1,30,s=>soma(s,d=>d.pref?1:0)),c('presente','convivio','🎁','Presente!','Abra um presente que um pet achou',1,20,tot('presente'))
];
// ----- registro no save -----
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o),dn=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
export function registro(save){
  const r=obj(save.miss)?save.miss:save.miss={};for(const k of ['tot','ok','pago'])if(!obj(r[k]))r[k]={};
  for(const k in r.tot)if(!Number.isFinite(r.tot[k])||r.tot[k]<0)delete r.tot[k];
  r.hoje=Array.isArray(r.hoje)?r.hoje.filter(h=>obj(h)&&DIARIAS.some(x=>x.id===h.id)).slice(0,POR_DIA):[];for(const h of r.hoje){h.tem=Number.isFinite(h.tem)?Math.max(0,h.tem):0;h.pago=!!h.pago}
  if(!Number.isInteger(r.dia))r.dia=0;if(!Number.isInteger(r.pres))r.pres=0;if(r.caixa&&!(obj(r.caixa)&&Number.isFinite(r.caixa.x)&&Number.isFinite(r.caixa.z)))r.caixa=null;return r;
}
const def=h=>DIARIAS.find(x=>x.id===h.id),paga=(save,v)=>{save.coins+=v;return v};
// troca as missões quando o dia muda. O que estava pronto e não foi recebido é pago aqui; relógio que volta não sorteia de novo.
export function viraDia(save){
  const r=registro(save),d=dn();if(r.dia>=d&&r.hoje.length)return 0;let v=0;
  for(const h of r.hoje){const x=def(h);if(!h.pago&&h.tem>=x.meta){h.pago=true;v+=paga(save,x.p)}}
  const antes=new Set(r.hoje.map(h=>h.id)),L=DIARIAS.filter(x=>!x.pode||x.pode(save)).map(x=>[Math.random()+(antes.has(x.id)?1:0),x]).sort((a,b)=>a[0]-b[0]).slice(0,POR_DIA);
  r.hoje=L.map(([,x])=>({id:x.id,tem:0,pago:false}));r.dia=Math.max(r.dia,d);r.pres=0;return v;
}
// algo aconteceu no jogo: soma no total e nas missões de hoje; devolve as que ficaram prontas agora
export function conta(save,ev){const r=registro(save);r.tot[ev]=(r.tot[ev]||0)+1;const L=[];for(const h of r.hoje){const x=def(h);if(x.ev===ev&&h.tem<x.meta&&++h.tem>=x.meta)L.push(x)}return L}
// conquistas alcançadas desde a última vez
export function novas(save){const r=registro(save),L=[];for(const q of CONQUISTAS)if(!r.ok[q.id]&&q.tem(save)>=q.meta){r.ok[q.id]=Date.now();L.push(q)}return L}
// receber: a marca entra antes das moedas, então não há como pagar duas vezes
export function recebe(save,id){const r=registro(save),h=r.hoje.find(h=>h.id===id),x=h&&def(h);
  if(x){if(h.pago||h.tem<x.meta)return 0;h.pago=true;return paga(save,x.p)}
  const q=CONQUISTAS.find(q=>q.id===id);if(!q||!r.ok[id]||r.pago[id])return 0;r.pago[id]=1;return paga(save,q.p)}
export const prontas=save=>{const r=registro(save);return r.hoje.filter(h=>!h.pago&&h.tem>=def(h).meta).length+CONQUISTAS.filter(q=>r.ok[q.id]&&!r.pago[q.id]).length};
// ----- eventos espontâneos: raros, nunca no meio de um minijogo e sempre opcionais -----
export const EVENTOS={presentesPorDia:2,espera:8*60e3,moedas:[6,14],ensaio:8,ensaioMax:90,gosto:5};
let ultimo=Date.now(); // os primeiros minutos depois de abrir o jogo são tranquilos
export function podeEvento(save,d,qual,hoje){const r=registro(save);
  if(qual==='presente')return !r.caixa&&r.pres<EVENTOS.presentesPorDia&&Date.now()-ultimo>EVENTOS.espera&&d.love>=35&&d.food>=25&&!d.sick;
  if(qual==='ensaia')return d.ensaio!==hoje&&d.energy>40&&truques(d.type).some(t=>{const p=progresso(d,t.id);return d.lv>=t.lv&&p>0&&p<EVENTOS.ensaioMax})}
export function deixaPresente(save,x,z,de){const r=registro(save);if(r.caixa)return false;r.caixa={x,z,de:String(de)};r.pres++;ultimo=Date.now();return true}
export function abrePresente(save){const r=registro(save),q=r.caixa;if(!q)return null;r.caixa=null;ultimo=Date.now();const [a,b]=EVENTOS.moedas,L=Object.keys(ITEMS).filter(id=>ITEMS[id].c==='petisco'&&save.pets.some(d=>d.type===ITEMS[id].sp));
  if(Math.random()<.4&&L.length&&save.pantry){const id=L[Math.random()*L.length|0];save.pantry[id]=(save.pantry[id]||0)+1;return {de:q.de,item:ITEMS[id]}}
  const v=a+Math.floor(Math.random()*(b-a+1));paga(save,v);return {de:q.de,moedas:v}}
// ensaia sozinho: avança um pouco um truque começado, mas quem ensina de verdade é você
export function ensaia(d,hoje){const t=truques(d.type).find(t=>{const p=progresso(d,t.id);return d.lv>=t.lv&&p>0&&p<EVENTOS.ensaioMax});if(!t||d.ensaio===hoje)return null;d.ensaio=hoje;(d.truques??={})[t.id]={p:Math.min(EVENTOS.ensaioMax,progresso(d,t.id)+EVENTOS.ensaio)};return t}
// depois de usar bastante, o pet mostra do que gosta mais; vale para sempre
export function descobre(d){if(d.pref||!obj(d.usou))return null;const L=Object.entries(d.usou).filter(x=>Number.isFinite(x[1])).sort((a,b)=>b[1]-a[1]);if(!L.length||L[0][1]<EVENTOS.gosto||L[1]&&L[1][1]===L[0][1])return null;return d.pref=L[0][0]}
// ----- painel -----
const $=id=>document.getElementById(id);
export function criaMissoes({save,store,hud,say,beep,abriu,podeFalar}){
  const el=$('miss');let aba='hoje',antes='',fila=[];
  const aberto=()=>!el.hidden;
  function abre(v='hoje'){antes='';if(v===null){el.hidden=true;return}aba=v;abriu();el.hidden=false;$('missCorpo').scrollTop=0;desenha()}
  const cartao=(q,tem,ok,pago,dia)=>`<div class="mi${pago?' pago':ok?' ok':''}"><span>${q.i}</span><div><b>${q.n}</b>${q.d?`<small>${q.d}</small>`:''}${pago?'':`<i class="barra"><b style="width:${Math.min(100,tem/q.meta*100)}%;background:${ok?'#39d98a':'#35f3ff'}"></b></i>`}</div>${pago?'<em>✔</em>':ok?`<button data-id="${q.id}">Receber<br>${q.p} 🪙</button>`:`<em>${Math.min(Math.floor(tem),q.meta)}/${q.meta}<br><small>${q.p} 🪙</small></em>`}</div>`;
  function desenha(){
    botao();if(!aberto()||!save())return;const s=save(),r=registro(s);let h='';
    if(aba==='hoje')h=`<p>Três ideias para hoje. Amanhã vêm outras, e nada se perde se você não jogar.</p>`+r.hoje.map(x=>{const q=def(x);return cartao(q,x.tem,x.tem>=q.meta,x.pago)}).join('');
    else{h=`<p>Alcançadas: <b>${CONQUISTAS.filter(q=>r.ok[q.id]).length}</b> de ${CONQUISTAS.length}</p>`;
      const P=CONQUISTAS.filter(q=>r.ok[q.id]&&!r.pago[q.id]);if(P.length)h+='<h4>🎁 Para receber</h4>'+P.map(q=>cartao(q,q.meta,true,false)).join('');
      for(const [k,n] of Object.entries(CATS)){const L=CONQUISTAS.filter(q=>q.cat===k&&!P.includes(q));if(L.length)h+=`<h4>${n}</h4>`+L.map(q=>cartao(q,q.tem(s),false,!!r.pago[q.id])).join('')}}
    if(h+aba===antes)return;antes=h+aba;const y=$('missCorpo').scrollTop;$('missCorpo').innerHTML=h;$('missCorpo').scrollTop=y;
    const n1=r.hoje.filter(x=>!x.pago&&x.tem>=def(x).meta).length,n2=CONQUISTAS.filter(q=>r.ok[q.id]&&!r.pago[q.id]).length;$('missHoje').textContent='🎯 Hoje'+(n1?` (${n1})`:'');$('missConq').textContent='🏆 Conquistas'+(n2?` (${n2})`:'');$('missHoje').classList.toggle('on',aba==='hoje');$('missConq').classList.toggle('on',aba!=='hoje');
  }
  function botao(){const b=$('missBtn');if(!save()){b.hidden=true;return}b.hidden=false;b.dataset.pronto=1;const n=prontas(save()),t=n?` ${n}`:'';if($('missN').textContent!==t)$('missN').textContent=t;b.classList.toggle('novo',n>0)}
  function avisa(){if(!fila.length||!podeFalar())return;const [i,t]=fila.shift();say(`${i} ${t}`,3200);beep(740,3)}
  return {abre,get aberto(){return aberto()},desenha,
    conta(ev){if(!save())return;for(const q of conta(save(),ev))fila.push(['🎯','Missão pronta: '+q.n]);antes=''},
    // uma vez por segundo, junto com a rotina
    passo(){if(!save()?.pets.length)return botao();const s=save(),primeira=!s.miss,v=viraDia(s),L=novas(s);
      if(v){say(`🎯 Missões de antes: +${v} 🪙`,3500);hud()}
      if(primeira){if(L.length)fila.push(['🏆',`Você já tem ${L.length} conquista${L.length>1?'s':''} para receber!`])}else for(const q of L)fila.push(['🏆','Conquista: '+q.n]);
      if(v||L.length||primeira)store();avisa();desenha()},
    clica(id){const v=recebe(save(),id);if(!v)return;store();hud();beep(880,3);say(`+${v} 🪙`);antes='';desenha()}};
}
export function ligaBotoes(M){$('missBtn').onclick=()=>M.aberto?M.abre(null):M.abre('hoje');$('missFim').onclick=()=>M.abre(null);$('missHoje').onclick=()=>M.abre('hoje');$('missConq').onclick=()=>M.abre('conq');$('missCorpo').onclick=e=>{const b=e.target.closest('button[data-id]');if(b)M.clica(b.dataset.id)}}
