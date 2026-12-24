// Academia Tec: cursos por tempo, com progresso guardado. O tutor faz uma coisa de cada vez: ou trabalha, ou estuda.
// min: duração em minutos. custo: moedas (0 = grátis; só cobrar com aprovação). pede: cursos anteriores. xp: experiência de presente em cada área.
// pratica: espaço reservado para atividades práticas futuras.
export const LOCAL='Academia Tec';
const c=(n,i,min,xp,pede,d)=>({n,i,min,custo:0,xp,pede,d,pratica:null});
export const CURSOS={
  atendimento:c('Atendimento','🤝',10,{alimentacao:10,comercio:10},[],'Ouvir, sorrir e resolver o problema do cliente.'),
  culinaria:c('Culinária','🍳',15,{alimentacao:15},['atendimento'],'Receitas para humanos e robôs famintos.'),
  culinaria_av:c('Alta culinária','👨‍🍳',25,{alimentacao:20},['culinaria'],'Pratos que brilham no escuro.'),
  gestao:c('Gestão de equipe','📋',15,{comercio:15},['atendimento'],'Organizar pessoas, prazos e prateleiras.'),
  gestao_av:c('Gestão de negócios','📈',25,{comercio:20},['gestao'],'Cuidar de uma loja inteira.'),
  manutencao:c('Manutenção robótica','🔩',15,{tecnologia:15},[],'Do parafuso solto ao circuito queimado.'),
  programacao:c('Programação','👾',20,{tecnologia:20},['manutencao'],'Ensinar máquinas a pensar com calma.'),
  robotica:c('Engenharia robótica','🤖',30,{tecnologia:25},['programacao'],'Projetar um robô do zero.')
};
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
export const durou=id=>CURSOS[id].min*6e4;
// registro válido dentro do trabalho; repetir não muda nada
export function estudos(t){
  const e=obj(t.estudo)?t.estudo:t.estudo={};
  for(const k of ['feitos','prog'])if(!obj(e[k]))e[k]={};
  for(const id in e.prog)if(!CURSOS[id]||!Number.isFinite(e.prog[id])||e.prog[id]<0)delete e.prog[id];else e.prog[id]=Math.min(e.prog[id],durou(id));
  const a=e.atual;if(a&&!(obj(a)&&CURSOS[a.id]&&!e.feitos[a.id]&&Number.isFinite(a.ini)))e.atual=null;e.atual??=null;return e;
}
export const fez=(t,id)=>!!t.estudo.feitos[id];
export const faltaCurso=(t,id)=>CURSOS[id].pede.filter(p=>!fez(t,p));
// começa ou continua de onde parou
export function estuda(save,t,id,agora=Date.now()){
  const e=t.estudo,q=CURSOS[id];if(!q||t.turno||e.atual||fez(t,id)||faltaCurso(t,id).length)return false;
  if(q.custo&&e.prog[id]===undefined){if(save.coins<q.custo)return false;save.coins-=q.custo}
  e.prog[id]??=0;e.atual={id,ini:agora};return true;
}
export function andaCurso(t,agora=Date.now()){const e=t.estudo,a=e.atual;if(!a)return null;
  if(agora<a.ini-2000)a.ini=agora; // relógio do aparelho voltou: segue dali
  const f=Math.min(durou(a.id),e.prog[a.id]+Math.max(0,agora-a.ini));return {id:a.id,feito:f,k:f/durou(a.id),falta:Math.ceil((durou(a.id)-f)/1000)}}
// parar guarda o que já estudou
export function pausa(t,agora=Date.now()){const p=andaCurso(t,agora);if(!p)return false;t.estudo.prog[p.id]=p.feito;t.estudo.atual=null;return true}
// fecha o curso terminado; o prêmio só existe na passagem de "em curso" para "feito", então não se repete
export function forma(t,agora=Date.now()){
  const p=andaCurso(t,agora),e=t.estudo;if(!p||p.k<1)return null;const q=CURSOS[p.id],em=e.atual.ini+durou(p.id)-e.prog[p.id];
  e.atual=null;delete e.prog[p.id];e.feitos[p.id]=em;for(const a in q.xp)t.xp[a]+=q.xp[a];
  t.hist.unshift({curso:p.id,em});return {id:p.id,...q};
}
