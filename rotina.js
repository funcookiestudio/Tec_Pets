import {AREAS,TURNOS,LIMITES,trabalho,cargoDe,paga,restam,semVaga,contrata,inicia,desiste,andamento,conclui} from './empregos.js';
// Painel "Minha Rotina". O tutor não aparece: ele existe aqui, no botão de status e nos avisos.
const $=id=>document.getElementById(id),relogio=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`;
export function criaRotina({save,store,hud,say,beep,hoje,abriu,fim}){
  let vista='',antes='',certeza=0;
  const T=()=>trabalho(save());
  const el=$('rotina'),aberto=()=>!el.hidden;
  function abre(v=''){vista=v;antes='';certeza=0;if(v===null){el.hidden=true;return}abriu();el.hidden=false;const t=T();if(t.novo){delete t.novo;store()}desenha();botao();$('rotCorpo').scrollTop=0}
  const linha=(a,b)=>`<div><span>${a}</span><b>${b}</b></div>`,barra=(k,cor='#35f3ff')=>`<i class="barra"><b style="width:${Math.round(k*100)}%;background:${cor}"></b></i>`;
  function desenha(){
    if(!aberto()||!save())return;const t=T(),a=AREAS[t.area],c=cargoDe(t),v=t.turno,p=v&&andamento(t),dia=hoje(),B=[];let h='';
    if(vista==='vagas'){
      h=`<p>${a?'Você pode trocar quando não estiver em turno. A experiência de cada área fica guardada.':'Escolha por onde começar. Dá para trocar depois.'}</p>`;
      for(const [k,x] of Object.entries(AREAS)){const g=x.cargos[t.cargos[k]],nao=k===t.area?'Seu emprego':semVaga(t,k);
        B.push({larga:1,nao,html:`<span>${x.i}</span><div><b>${g.n}</b><small>📍 ${x.local} · 🪙 ${paga(k,t.cargos[k],TURNOS[0])} a ${paga(k,t.cargos[k],TURNOS.at(-1))} por turno</small><em>${nao&&k!==t.area?'🔒 '+nao:nao?'✔ '+nao:x.d}</em></div>`,f:()=>{if(contrata(t,k)){store();beep(700,3);say(`Contratado! ${x.local}: ${g.n}`,3000);abre('')}}})}
    }else{
      const local=v?AREAS[v.area].local:'Em casa',cv=v&&AREAS[v.area].cargos[v.cargo];
      h='<div class="ficha">'+linha('📍 Local',local)+linha('🕒 Atividade',v?'Trabalhando':t.area?'Descansando com os pets':'Procurando emprego')+
        linha('💼 Emprego',a?`${a.i} ${a.n}`:'Nenhum')+linha('🏷️ Cargo',c?c.n:'—')+linha('🪙 Salário',v?`${v.sal} neste turno`:c?`${paga(t.area,t.cargos[t.area],TURNOS[0])} a ${paga(t.area,t.cargos[t.area],TURNOS.at(-1))} por turno`:'—')+'</div>';
      if(v)h+=`<div class="caixa"><b>${cv.n} · turno de ${TURNOS.find(x=>x.id===v.tipo).min} min</b>${barra(p.k,'#f5ad17')}<small>Falta ${relogio(p.falta)} · pode cuidar dos pets ou fechar o jogo</small></div>`;
      if(c){const x=c.proximo&&a.cargos.find(q=>q.id===c.proximo);h+=`<div class="caixa"><b>⭐ Próxima promoção: ${x?x.n:'você está no topo!'}</b>${x?barra(t.xp[t.area]/c.xp>1?1:t.xp[t.area]/c.xp)+`<small>Experiência ${Math.min(t.xp[t.area],c.xp)} de ${c.xp} · promoções abrem com a Academia Tec, em breve</small>`:''}</div>`}
      if(t.hist.length)h+='<div class="caixa"><b>📋 Histórico recente</b>'+t.hist.slice(0,4).map(r=>`<small>${AREAS[r.area]?.i||''} ${AREAS[r.area]?.cargos[r.cargo]?.n||'Turno'} · +${r.sal} 🪙 · ${new Date(r.em).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</small>`).join('')+'</div>';
      if(v)B.push({larga:1,html:certeza?'Sair sem receber? Toque de novo':'Sair do turno',f:()=>{if(!certeza){certeza=1;antes='';return desenha()}desiste(t,dia);store();say('Você saiu do turno mais cedo');abre('')}});
      else{
        const r=restam(t,dia);if(c){h+=`<p>Começar um turno · restam <b>${r}</b> de ${LIMITES.turnosPorDia} hoje</p>`;
          for(const q of TURNOS)B.push({nao:r?'':'Chega por hoje! Amanhã tem mais.',ouro:1,html:`<b>${q.min} min</b><small>${paga(t.area,t.cargos[t.area],q)} 🪙</small>`,f:()=>{if(inicia(t,q.id,dia)){store();beep(520,2);say(`Bom trabalho! Volta em ${q.min} min`,2600);abre('')}}})}
        B.push({ouro:!c,larga:1,html:c?'🔁 Trocar de emprego':'🔎 Ver vagas de emprego',f:()=>abre('vagas')});
      }
    }
    const s=h+B.map(b=>b.html+(b.nao||'')).join();if(s===antes)return;antes=s;
    $('rotVolta').className=vista?'':'some';$('rotCorpo').innerHTML=h;const K=$('rotBts');K.textContent='';K.className=vista==='vagas'?'vagas':'';
    for(const b of B){const o=document.createElement('button');o.className=(b.nao?'nao ':'')+(b.ouro?'ouro ':'')+(b.larga?'larga':'');o.innerHTML=b.html;o.onclick=()=>b.nao?say(b.nao):b.f();K.append(o)}
  }
  function botao(){
    const b=$('rotBtn');if(!save()){b.hidden=true;return}b.hidden=false;const t=T(),p=andamento(t),tx=t.turno?`${AREAS[t.turno.area].i} Trabalhando · ${relogio(p.falta)}`:t.novo?'💼 Turno concluído!':'💼 Em casa';
    if(b.textContent!==tx)b.textContent=tx;b.classList.toggle('novo',!!t.novo&&!t.turno);
  }
  // chamado uma vez por segundo pelo laço do jogo
  function passo(){
    if(!save())return botao();const r=conclui(save());
    if(r){store();hud();beep(660,4);say(`✅ Turno concluído! ${AREAS[r.area].local}: +${r.sal} 🪙`,4200);if(aberto()){const t=T();delete t.novo;certeza=0;store()}fim(r)}
    botao();desenha();
  }
  $('rotBtn').onclick=()=>aberto()?abre(null):abre('');$('rotFim').onclick=()=>abre(null);$('rotVolta').onclick=()=>abre('');
  return {abre,passo,get aberto(){return aberto()}};
}
