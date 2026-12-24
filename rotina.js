import {AREAS,TURNOS,LIMITES,trabalho,cargoDe,paga,restam,semVaga,contrata,inicia,desiste,andamento,conclui,promocao,aceita} from './empregos.js';
import {CURSOS,LOCAL,estuda,andaCurso,pausa,forma,fez,faltaCurso} from './estudos.js';
// Painel "Minha Rotina". O tutor não aparece: ele existe aqui, no botão de status e nos avisos.
const $=id=>document.getElementById(id),relogio=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`;
// quais cargos cada curso ajuda a abrir
const abreCargos=id=>Object.values(AREAS).flatMap(a=>a.cargos.filter(c=>c.promo?.curso===id).map(c=>a.cargos.find(x=>x.id===c.proximo).n));
export function criaRotina({save,store,hud,say,beep,hoje,abriu,fim,podeFesta,festejou}){
  let vista='',antes='',certeza=0;
  const T=()=>trabalho(save());
  const el=$('rotina'),aberto=()=>!el.hidden;
  function abre(v=''){vista=v;antes='';certeza=0;if(v===null){el.hidden=true;return}abriu();el.hidden=false;const t=T();if(t.novo){delete t.novo;store()}desenha();botao();$('rotCorpo').scrollTop=$('rotBts').scrollTop=0}
  // festa de curso concluído ou promoção
  function festa(f){$('festaI').textContent=f.i;$('festaT').textContent=f.t;$('festaN').textContent=f.n;$('festaD').textContent=f.d;const C=$('confete');C.textContent='';for(let i=0;i<36;i++){const o=document.createElement('i');o.style.cssText=`left:${Math.random()*100}%;background:${['#35f3ff','#f5ad17','#ff4fa8','#39d98a','#b48cff'][i%5]};animation-delay:${Math.random()*.7}s;animation-duration:${1.8+Math.random()*1.6}s`;C.append(o)}
    $('festa').hidden=false;beep(620,6);festejou()}
  const linha=(a,b)=>`<div><span>${a}</span><b>${b}</b></div>`,barra=(k,cor='#35f3ff')=>`<i class="barra"><b style="width:${Math.round(k*100)}%;background:${cor}"></b></i>`;
  function desenha(){
    if(!aberto()||!save())return;const t=T(),a=AREAS[t.area],c=cargoDe(t),v=t.turno,p=v&&andamento(t),es=andaCurso(t),dia=hoje(),B=[];let h='';
    if(vista==='vagas'){
      h=`<p>${a?'Você pode trocar quando não estiver em turno. A experiência de cada área fica guardada.':'Escolha por onde começar. Dá para trocar depois.'}</p>`;
      for(const [k,x] of Object.entries(AREAS)){const g=x.cargos[t.cargos[k]],nao=k===t.area?'Seu emprego':semVaga(t,k);
        B.push({larga:1,nao,html:`<span>${x.i}</span><div><b>${g.n}</b><small>📍 ${x.local} · 🪙 ${paga(k,t.cargos[k],TURNOS[0])} a ${paga(k,t.cargos[k],TURNOS.at(-1))} por turno</small><em>${nao&&k!==t.area?'🔒 '+nao:nao?'✔ '+nao:x.d}</em></div>`,f:()=>{if(contrata(t,k)){store();beep(700,3);say(`Contratado! ${x.local}: ${g.n}`,3000);abre('')}}})}
    }else if(vista==='academia'){
      const n=Object.keys(CURSOS).filter(id=>fez(t,id)).length;h=`<p>Estude enquanto cuida dos pets. Se parar no meio, o progresso fica guardado. Concluídos: <b>${n}</b> de ${Object.keys(CURSOS).length}</p>`;
      for(const [id,q] of Object.entries(CURSOS)){const ok=fez(t,id),f=faltaCurso(t,id),agora=es?.id===id,k=agora?es.k:(t.estudo.prog[id]||0)/(q.min*6e4);
        const nao=ok?'Você já concluiu este curso':agora?'Você está neste curso':f.length?'Antes: '+f.map(x=>CURSOS[x].n).join(' e '):v?'Termine o turno primeiro':es?'Pare o curso atual primeiro':q.custo&&t.estudo.prog[id]===undefined&&save().coins<q.custo?`Custa ${q.custo} 🪙`:'';
        B.push({larga:1,nao,ok,html:`<span>${q.i}</span><div><b>${q.n}</b><small>${ok?'✔ Concluído':agora?'📖 Estudando agora':`⏱️ ${q.min} min · ${q.custo?q.custo+' 🪙':'grátis'}${k>0?` · ${Math.floor(k*100)}% feito`:''}`}</small>${!ok&&k>0?barra(k,'#b48cff'):''}<em>${f.length&&!ok?'🔒 '+nao:q.d}</em><em>⭐ Ajuda a virar ${abreCargos(id).join(' e ')} · +${Object.values(q.xp)[0]} de experiência</em></div>`,
          f:()=>{if(estuda(save(),t,id)){store();hud();beep(520,2);say(`Bons estudos! ${q.n}`,2600);abre('')}}})}
    }else{
      const local=v?AREAS[v.area].local:es?LOCAL:'Em casa',cv=v&&AREAS[v.area].cargos[v.cargo];
      h='<div class="ficha">'+linha('📍 Local',local)+linha('🕒 Atividade',v?'Trabalhando':es?'Estudando '+CURSOS[es.id].n:t.area?'Descansando com os pets':'Procurando emprego')+
        linha('💼 Emprego',a?`${a.i} ${a.n}`:'Nenhum')+linha('🏷️ Cargo',c?c.n:'—')+linha('🪙 Salário',v?`${v.sal} neste turno`:c?`${paga(t.area,t.cargos[t.area],TURNOS[0])} a ${paga(t.area,t.cargos[t.area],TURNOS.at(-1))} por turno`:'—')+'</div>';
      if(v)h+=`<div class="caixa"><b>${cv.n} · turno de ${TURNOS.find(x=>x.id===v.tipo).min} min</b>${barra(p.k,'#f5ad17')}<small>Falta ${relogio(p.falta)} · pode cuidar dos pets ou fechar o jogo</small></div>`;
      if(es)h+=`<div class="caixa"><b>${CURSOS[es.id].i} ${CURSOS[es.id].n}</b>${barra(es.k,'#b48cff')}<small>Falta ${relogio(es.falta)} · pode cuidar dos pets ou fechar o jogo</small></div>`;
      const pr=promocao(t);
      if(c&&!pr)h+=`<div class="caixa"><b>🏆 ${c.n}: você chegou ao topo da carreira!</b></div>`;
      if(pr)h+=`<div class="caixa"><b>⭐ Próxima promoção: ${pr.para.n}</b>${barra(pr.itens.reduce((s,i)=>s+i.tem/i.de,0)/pr.itens.length)}`+
        pr.itens.map(i=>`<small class="${i.tem>=i.de?'feito':''}">${i.tem>=i.de?'✔':'○'} ${i.id==='xp'?`Experiência ${i.tem} de ${i.de}`:i.id==='turnos'?`Turnos nesta área ${i.tem} de ${i.de}`:`Curso: ${CURSOS[i.curso].n}`}</small>`).join('')+'</div>';
      if(pr?.pronta)B.push({larga:1,ouro:1,nao:v?'Termine o turno para aceitar':'',html:`⭐ Aceitar promoção: ${pr.para.n}<small>Salário: ${paga(t.area,t.cargos[t.area]+1,TURNOS[0])} a ${paga(t.area,t.cargos[t.area]+1,TURNOS.at(-1))} 🪙 por turno</small>`,f:()=>{const x=aceita(t);if(x){store();abre(null);festa({i:'⭐',t:'Promoção!',n:x.n,d:`${AREAS[t.area].local} · ${x.d}`})}}});
      if(t.hist.length)h+='<div class="caixa"><b>📋 Histórico recente</b>'+t.hist.slice(0,4).map(r=>r.curso?`<small>🎓 Formou em ${CURSOS[r.curso]?.n||'um curso'}</small>`:r.promo?`<small>⭐ Promoção: ${AREAS[r.area]?.cargos[r.cargo]?.n||''}</small>`:`<small>${AREAS[r.area]?.i||''} ${AREAS[r.area]?.cargos[r.cargo]?.n||'Turno'} · +${r.sal} 🪙 · ${new Date(r.em).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</small>`).join('')+'</div>';
      if(v)B.push({larga:1,html:certeza?'Sair sem receber? Toque de novo':'Sair do turno',f:()=>{if(!certeza){certeza=1;antes='';return desenha()}desiste(t,dia);store();say('Você saiu do turno mais cedo');abre('')}});
      else if(es)B.push({meia:1,html:'⏸️ Parar<small>guarda o progresso</small>',f:()=>{pausa(t);store();say('Progresso guardado');abre('')}},{meia:1,html:'🎓 Ver cursos',f:()=>abre('academia')});
      else{
        const r=restam(t,dia);if(c){h+=`<p>Começar um turno · restam <b>${r}</b> de ${LIMITES.turnosPorDia} hoje</p>`;
          for(const q of TURNOS)B.push({nao:r?'':'Chega por hoje! Amanhã tem mais.',ouro:1,html:`<b>${q.min} min</b><small>${paga(t.area,t.cargos[t.area],q)} 🪙</small>`,f:()=>{if(inicia(t,q.id,dia)){store();beep(520,2);say(`Bom trabalho! Volta em ${q.min} min`,2600);abre('')}}})}
        B.push({meia:1,html:'🎓 Academia Tec',f:()=>abre('academia')});
        B.push({ouro:!c,meia:1,html:c?'🔁 Trocar emprego':'🔎 Ver vagas de emprego',f:()=>abre('vagas')});
      }
    }
    const s=h+B.map(b=>b.html+(b.nao||'')).join();if(s===antes)return;antes=s;const rola=$('rotBts').scrollTop,rola2=$('rotCorpo').scrollTop;
    $('rotVolta').className=vista?'':'some';$('rotCorpo').innerHTML=h;const K=$('rotBts');K.textContent='';K.className=vista?'vagas':'';
    for(const b of B){const o=document.createElement('button');o.className=(b.ok?'ok ':b.nao?'nao ':'')+(b.ouro?'ouro ':'')+(b.larga?'larga':b.meia?'meia':'');o.innerHTML=b.html;o.onclick=()=>b.nao?say(b.nao):b.f();K.append(o)}
    K.scrollTop=rola;$('rotCorpo').scrollTop=rola2;
  }
  function botao(){
    const b=$('rotBtn');if(!save()){b.hidden=true;return}b.hidden=false;const t=T(),p=andamento(t),es=andaCurso(t),tx=es?`🎓 Estudando · ${relogio(es.falta)}`:t.turno?`${AREAS[t.turno.area].i} Trabalhando · ${relogio(p.falta)}`:t.novo?'💼 Turno concluído!':promocao(t)?.pronta?'⭐ Promoção!':'💼 Em casa';
    const [ic,lb]=es?['🎓',relogio(es.falta)]:t.turno?[AREAS[t.turno.area].i,relogio(p.falta)]:t.novo?['💼','Pronto!']:promocao(t)?.pronta?['⭐','Promoção']:['💼','Rotina'];if(b.dataset.tx!==tx){b.dataset.tx=tx;b.setAttribute('aria-label',tx);b.innerHTML=`<span>${ic}</span><small>${lb}</small>`}b.classList.toggle('novo',!es&&!t.turno&&(!!t.novo||!!promocao(t)?.pronta));
  }
  // chamado uma vez por segundo pelo laço do jogo
  function passo(){
    if(!save())return botao();const r=conclui(save());
    if(r){store();hud();beep(660,4);say(`✅ Turno concluído! ${AREAS[r.area].local}: +${r.sal} 🪙`,4200);if(aberto()){const t=T();delete t.novo;certeza=0;store()}fim(r)}
    // curso terminado: o prêmio entra na hora; a festa espera você estar na casa, mesmo depois de recarregar
    const t=T(),q=forma(t);if(q){t.estudo.festa=q.id;store();if(!podeFesta())say(`🎓 Curso concluído: ${q.n}!`,4000);fim(q)}
    const id=t.estudo.festa;if(id&&podeFesta()){delete t.estudo.festa;store();const x=CURSOS[id];if(x)festa({i:'🎓',t:'Curso concluído!',n:x.n,d:`Ajuda a virar ${abreCargos(id).join(' e ')}`})}
    botao();desenha();
  }
  $('festaFim').onclick=()=>{$('festa').hidden=true};
  $('rotBtn').onclick=()=>aberto()?abre(null):abre('');$('rotFim').onclick=()=>abre(null);$('rotVolta').onclick=()=>abre('');
  return {abre,passo,get aberto(){return aberto()}};
}
