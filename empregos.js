import {estudos,fez} from './estudos.js';
// Vida profissional do tutor: configuração e regras. A tela fica em rotina.js.
export const TURNOS=[{id:'curto',n:'Curto',min:5,bonus:1},{id:'medio',n:'Médio',min:10,bonus:1.1},{id:'longo',n:'Longo',min:15,bonus:1.2}];
export const LIMITES={turnosPorDia:5,historico:12};
// salario: moedas por minuto. xp: experiência na área para a próxima promoção na área. promo: turnos concluídos na área e curso exigidos para subir para o próximo cargo.
// requisitos.turnos: turnos concluídos em qualquer área para ser contratado.
const c=(id,n,salario,xp,proximo,d,turnos,curso)=>({id,n,salario,xp,proximo,d,promo:proximo?{turnos,curso}:null});
export const AREAS={
  alimentacao:{n:'Alimentação',i:'☕',local:'Cafeteria Byte',d:'Prepara lanches e cafés para humanos e robôs.',requisitos:{},cargos:[
    c('aux_cafe','Auxiliar de cafeteria',1.6,60,'atendente_cafe','Lava, organiza e ajuda no balcão.',4,'atendimento'),c('atendente_cafe','Atendente',2.1,150,'cozinheiro','Anota pedidos e serve as mesas.',10,'culinaria'),
    c('cozinheiro','Cozinheiro',2.8,300,'chef','Comanda o fogão de plasma.',20,'culinaria_av'),c('chef','Chef',3.8,null,null,'Cria o cardápio da casa.')]},
  comercio:{n:'Comércio',i:'🛒',local:'Mercado Órbita',d:'Cuida das prateleiras e dos clientes do mercado.',requisitos:{},cargos:[
    c('repositor','Repositor',1.6,60,'vendedor','Mantém as prateleiras cheias.',4,'atendimento'),c('vendedor','Vendedor',2.1,150,'supervisor','Ajuda os clientes a escolher.',10,'gestao'),
    c('supervisor','Supervisor',2.8,300,'gerente','Organiza a equipe da loja.',20,'gestao_av'),c('gerente','Gerente',3.8,null,null,'Responde pela loja inteira.')]},
  tecnologia:{n:'Tecnologia',i:'💻',local:'Laboratório Pixel',d:'Conserta e programa os sistemas da cidade.',requisitos:{turnos:3},cargos:[
    c('aux_ti','Auxiliar de suporte',1.9,80,'tecnico','Troca cabos e reinicia tudo.',5,'manutencao'),c('tecnico','Técnico',2.5,190,'programador','Encontra e resolve defeitos.',12,'programacao'),
    c('programador','Programador',3.3,360,'engenheiro','Escreve o cérebro dos robôs.',22,'robotica'),c('engenheiro','Engenheiro robótico',4.5,null,null,'Projeta robôs novos.')]}
};
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o),num=(v,p=0)=>Number.isFinite(v)&&v>=0?v:p;
export const cargoDe=t=>t.area?AREAS[t.area].cargos[t.cargos[t.area]||0]:null;
export const paga=(area,cargo,turno)=>Math.round(AREAS[area].cargos[cargo].salario*turno.min*turno.bonus);
// garante um registro válido; o que estiver errado volta ao padrão, o resto fica. Rodar de novo não muda nada.
export function trabalho(save){
  const t=obj(save.trab)?save.trab:save.trab={};
  if(!AREAS[t.area])t.area=null;for(const k of ['cargos','xp','turnos'])if(!obj(t[k]))t[k]={};
  for(const a in AREAS){t.cargos[a]=Math.min(AREAS[a].cargos.length-1,Math.floor(num(t.cargos[a])));t.xp[a]=num(t.xp[a]);t.turnos[a]=Math.floor(num(t.turnos[a]))}
  if(!Array.isArray(t.hist))t.hist=[];t.hoje=num(t.hoje);t.seq=num(t.seq);
  const v=t.turno;if(v&&!(obj(v)&&AREAS[v.area]&&TURNOS.some(x=>x.id===v.tipo)&&Number.isFinite(v.ini)&&Number.isFinite(v.fim)&&v.fim>v.ini&&Number.isFinite(v.sal)))t.turno=null;
  t.turno??=null;estudos(t);if(t.turno)t.estudo.atual=null;return t;
}
export const totalTurnos=t=>Object.values(t.turnos).reduce((a,b)=>a+b,0);
const virou=(t,dia)=>{if(t.dia!==dia){t.dia=dia;t.hoje=0}};
export const restam=(t,dia)=>{virou(t,dia);return Math.max(0,LIMITES.turnosPorDia-t.hoje)};
// por que não pode ser contratado ('' = pode)
export function semVaga(t,area){const q=AREAS[area].requisitos.turnos||0,f=q-totalTurnos(t);return f>0?`Falta${f>1?'m':''} ${f} turno${f>1?'s':''}`:''}
export function contrata(t,area){if(t.turno||!AREAS[area]||semVaga(t,area))return false;t.area=area;return true}
export function inicia(t,tipo,dia,agora=Date.now()){
  const q=TURNOS.find(x=>x.id===tipo);if(!q||!t.area||t.turno||t.estudo.atual||!restam(t,dia))return false;
  const cargo=t.cargos[t.area];t.hoje++;t.turno={n:++t.seq,area:t.area,cargo,tipo,ini:agora,fim:agora+q.min*6e4,sal:paga(t.area,cargo,q),dia};return true;
}
// sair antes da hora: não recebe, e o turno não conta no limite do dia
export function desiste(t,dia){const v=t.turno;if(!v)return false;t.turno=null;if(v.dia===dia&&t.dia===dia)t.hoje=Math.max(0,t.hoje-1);return true}
export function andamento(t,agora=Date.now()){const v=t.turno;if(!v)return null;
  // relógio do aparelho voltou para antes do início: recomeça a contagem dali, sem perder o turno
  if(agora<v.ini-2000){const d=v.fim-v.ini;v.ini=agora;v.fim=agora+d}
  return {k:Math.max(0,Math.min(1,(agora-v.ini)/(v.fim-v.ini))),falta:Math.max(0,Math.ceil((v.fim-agora)/1000))}}
// fecha o turno que já terminou. O registro sai antes do pagamento, então não há como pagar duas vezes.
// Fora do jogo só o turno em andamento termina: outro nunca começa sozinho.
export function conclui(save,agora=Date.now()){
  const t=trabalho(save),v=t.turno;if(!v||andamento(t,agora).k<1)return null;
  t.turno=null;const min=TURNOS.find(x=>x.id===v.tipo).min;
  save.coins+=v.sal;t.xp[v.area]+=min;t.turnos[v.area]++;
  const r={area:v.area,cargo:v.cargo,tipo:v.tipo,sal:v.sal,xp:min,em:v.fim};t.hist.unshift(r);t.hist.length=Math.min(t.hist.length,LIMITES.historico);t.novo=true;return r;
}
// ----- promoções: o jogador decide quando aceitar -----
export function promocao(t){
  const c=cargoDe(t);if(!c?.proximo)return null;const a=t.area,q=c.promo,para=AREAS[a].cargos.find(x=>x.id===c.proximo);
  const itens=[{id:'xp',tem:Math.min(t.xp[a],c.xp),de:c.xp},{id:'turnos',tem:Math.min(t.turnos[a],q.turnos),de:q.turnos},{id:'curso',curso:q.curso,tem:fez(t,q.curso)?1:0,de:1}];
  return {para,itens,pronta:itens.every(i=>i.tem>=i.de)};
}
export function aceita(t,agora=Date.now()){const p=promocao(t);if(!p?.pronta||t.turno)return null;
  t.cargos[t.area]++;t.hist.unshift({promo:true,area:t.area,cargo:t.cargos[t.area],em:agora});t.hist.length=Math.min(t.hist.length,LIMITES.historico);return p.para}
