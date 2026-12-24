// Relacionamento entre pares de pets. Só cresce com coisas que os dois fizeram juntos até o fim, nunca por estarem no mesmo cômodo.
export const NIVEL=[
  {em:0,n:'Desconhecidos',i:'🤍'},{em:10,n:'Conhecidos',i:'💛'},{em:40,n:'Amigos',i:'💞'},{em:100,n:'Melhores amigos',i:'💖'}
];
// pontos por acontecimento e como ele aparece no painel
export const MOMENTO={
  cumprimenta:[2,'se cumprimentaram'],brinca:[4,'brincaram juntos'],descansa:[3,'descansaram lado a lado'],compartilha:[5,'dividiram a bola'],disputa:[1,'disputaram a bola'],
  consola:[6,'um cuidou do outro'],junto:[1,'fizeram companhia'],pega:[4,'brincaram de pega'],amizade:[3,'se cheiraram e se entenderam'],implicar:[1,'implicaram um com o outro']
};
export const POR_DIA=15; // pontos por dupla por dia: a amizade leva alguns dias
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
// cada pet ganha um número próprio, que nunca muda nem é reaproveitado. Devolve true se algo mudou.
export function garanteIds(save){
  let mudou=false;const usados=new Set();save.pid=Number.isInteger(save.pid)&&save.pid>0?save.pid:1;
  for(const d of save.pets)if(Number.isInteger(d.id)&&d.id>0&&!usados.has(d.id)){usados.add(d.id);save.pid=Math.max(save.pid,d.id+1)}else d.id=0;
  for(const d of save.pets)if(!d.id){d.id=save.pid++;mudou=true}
  if(!obj(save.lacos)){save.lacos={};mudou=true}
  for(const k in save.lacos){const l=save.lacos[k];if(!obj(l)||!/^\d+-\d+$/.test(k))delete save.lacos[k];else l.p=Number.isFinite(l.p)?Math.max(0,Math.min(100,l.p)):0}
  return mudou;
}
const chave=(a,b)=>a.id<b.id?`${a.id}-${b.id}`:`${b.id}-${a.id}`;
export const laco=(save,a,b)=>save.lacos?.[chave(a,b)]||{p:0};
export const nivelDe=p=>NIVEL.reduce((n,l,i)=>p>=l.em?i:n,0);
export const nivel=(save,a,b)=>nivelDe(laco(save,a,b).p);
// registra um acontecimento; devolve o novo nível quando a relação sobe
export function acontece(save,a,b,tipo,dia,agora=Date.now()){
  const m=MOMENTO[tipo];if(!m||a===b||!a.id||!b.id)return null;
  const l=save.lacos[chave(a,b)]??={p:0,n:0},antes=nivelDe(l.p);if(l.dia!==dia){l.dia=dia;l.hoje=0}
  const parecidos=(a.tr||[]).some(t=>b.tr?.includes(t))?1.25:1,g=Math.max(0,Math.min(m[0]*parecidos,POR_DIA-(l.hoje||0),100-l.p));
  l.p+=g;l.hoje=(l.hoje||0)+g;l.n=(l.n||0)+1;l.ult=[tipo,agora];
  const depois=nivelDe(l.p);return depois>antes?depois:null;
}
