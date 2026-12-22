// Vínculo: cresce com dias de cuidado (no máximo 1 por dia), nunca com cliques nem compras.
export const LEVELS=[
  {days:0,n:'Chegada',i:'🤍',t:'observa de longe, meio tímido'},
  {days:3,n:'Confiança',i:'💙',t:'vem quando é chamado'},
  {days:10,n:'Amizade',i:'💜',t:'te recebe com festa'},
  {days:25,n:'Família',i:'🧡',t:'dorme pertinho e traz presentes'},
  {days:60,n:'Inseparáveis',i:'💖',t:'tem um gesto só dele'}
];
export const levelOf=d=>LEVELS.reduce((n,l,i)=>d.care>=l.days?i:n,0);
export const today=()=>new Date().toLocaleDateString('pt-BR');
export const remember=(d,t)=>{d.album.push([today(),t]);if(d.album.length>60)d.album.splice(1,1)};
// soma dias de cuidado; devolve o novo nível quando sobe
export function addCare(d,n=1){const a=levelOf(d);d.care+=n;d.lv=levelOf(d);
  if(d.lv>a){remember(d,`Chegamos ao nível ${LEVELS[d.lv].n}`);return LEVELS[d.lv]}return null}
export function cared(d){
  if(d.lastCare===today()||(d.food+d.energy+d.fun+d.clean+d.love)/5<55)return null;
  d.lastCare=today();return addCare(d,1);
}
// vagas: cada nova exige que TODOS os pets da casa já tenham chegado a um nível
export const SLOT_LEVEL=[0,1,2,3];
export const canAdopt=pets=>pets.length<SLOT_LEVEL.length&&pets.every(d=>levelOf(d)>=SLOT_LEVEL[pets.length]);
