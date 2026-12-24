// Interações e treinamento: valores e textos num lugar só. Os efeitos são aplicados no index.html.
// recarga em segundos; os ganhos só valem de novo depois dela
export const REGRAS={
  conversar:{love:5,recarga:60},objeto:{fun:6,recarga:60},foto:{love:4,recarga:120},esconde:{fun:22,love:4,energy:-8,recarga:120},
  ajuste:{clean:8,love:3,recarga:600},pedir:{love:4,fun:4,recarga:90},
  junta:{recarga:60},
  casa_sofa:{recarga:240},casa_tv:{recarga:240},casa_planta:{recarga:180}, // objetos funcionais: efeitos em casa.js
  treino:{certo:25,errado:12,energy:-5,fun:3,recarga:45,minEnergia:20}
};
// recargas ficam no save (d.ult), para recarregar a página não repetir ganhos
export const falta=(d,id)=>{const s=((d.ult?.[id]||0)-Date.now())/1000;return s>0&&s<=900?Math.ceil(s):0};
export const marca=(d,id)=>{(d.ult??={})[id]=Date.now()+REGRAS[id].recarga*1000};

// ----- truques: um para cada nível de vínculo. faz usa só animações que o modelo já tem -----
const ESPECIAL={
  dog:['Sentar','🐾','=Sit',4],cat:['Dar a patinha','🐾','paw',30,true],rabbit:['Sentar','🥕','=Sit',4],hamster:['Rolar','⚽','=Roll',3],
  cockatiel:['Assobiar','🎵','=Chirp',4],bee:['Pairar no ar','🌼','=Fly',4],chameleon:['Enrolar a cauda','🌀','=Tail_Curl',4],penguin:['Acenar','👋','=Wave',4],
  budgie:['Cantar','🎶','=Sing',4],spider:['Dançar','💃','=Dance',4],pony:['Empinar','🏇','=Rear',3.5],owl:['Abrir as asas','🪽','=Fly',4],
  seahorse:['Quicar','🫧','=Bounce',4],clownfish:['Rebolar','🎪','=Wiggle',4],betta:['Abrir o leque','🪭','=Flare',4],seal:['Bater palmas','👏','=Clap',4]};
export function truques(tipo){
  const [n,i,faz,sec,whole]=ESPECIAL[tipo],gato=tipo==='cat';
  return [{id:'girar',n:'Girar',i:'💫',lv:0,faz:'gira',sec:gato?14:2.7,whole:gato},{id:'especial',n,i,lv:1,faz,sec,whole},{id:'parado',n:'Ficar parado',i:'🧘',lv:2,faz:gato?'sit':'=Idle',sec:8}];
}
export const progresso=(d,id)=>Math.max(0,Math.min(100,+d.truques?.[id]?.p||0));
export const sabe=(d,id)=>progresso(d,id)>=100;
export const aprendidos=d=>truques(d.type).filter(t=>sabe(d,t.id));
// chance de acertar no treino: sobe com o que já aprendeu, a obediência da espécie e a personalidade
export function acerta(d,obey){const t=d.tr||[];
  return Math.random()<Math.max(.3,Math.min(.95,.4+progresso(d,d.treinando)/200+obey*.15+(t.includes('brincalhao')||t.includes('curioso')?.1:0)-(t.includes('preguicoso')||t.includes('travesso')?.1:0)))}
export const VALIDO=d=>{for(const k of ['truques','ult'])if(d[k]!==undefined&&(typeof d[k]!=='object'||!d[k]||Array.isArray(d[k])))delete d[k]};

// ----- conversa: o que ele "diz" depende de como está -----
const PRECISA={food:['Minha barriga fez um barulho de modem...','Será que o pote se enche sozinho?'],energy:['Minha bateria está no fim...','Um cochilo agora cairia tão bem...'],
  fun:['Estou tão entediado que contei os parafusos da parede.','Vamos brincar? Por favor?'],clean:['Acho que tem poeira nas minhas engrenagens.','Um banho ia deixar tudo brilhando!'],love:['Senti sua falta hoje.','Fica mais um pouquinho comigo?']};
const JEITO={brincalhao:['Aposto que eu pego a bola antes de você!','Tudo vira brinquedo se você tentar.'],preguicoso:['Eu ia fazer uma coisa... mas o tapete chamou.','Correr é só andar com pressa.'],
  curioso:['O que tem atrás da geladeira? Preciso saber.','Você já reparou naquela estrela ali?'],carinhoso:['Você é meu lugar favorito.','Pode fazer carinho, eu não conto para ninguém.'],
  timido:['Oi... tudo bem se eu ficar aqui pertinho?','Gosto quando a casa está quietinha.'],travesso:['Não fui eu. Seja lá o que for, não fui eu.','Tive uma ideia ótima. Você não vai gostar.'],
  organizado:['A bola estava fora do lugar. Já resolvi.','Cada coisa no seu cantinho.'],aventureiro:['Hoje eu atravessei a casa inteira!','Quero saber o que tem depois daquela porta.']};
const pick=a=>a[Math.random()*a.length|0];
export function fala(d,outros){
  if(d.sick)return pick(['Tem algo estranho nos meus circuitos...','Estou meio desligado hoje. Você dá uma olhada?']);
  const [k,v]=Object.entries(PRECISA).map(([k])=>[k,d[k]]).sort((a,b)=>a[1]-b[1])[0];
  if(v<40)return pick(PRECISA[k]);
  const L=(d.tr||[]).flatMap(t=>JEITO[t]||[]);
  if(d.lv<1)L.push('Ainda estou me acostumando com a casa...');if(d.lv>=3)L.push('Esta é a melhor família que existe.');
  if(!Object.keys(d.found||{}).length)L.push('Tem uma comida que eu amo, mas você ainda não descobriu qual!');
  const t=aprendidos(d);if(t.length)L.push(`Quer me ver ${pick(t).n.toLowerCase()}?`);else L.push('Será que eu consigo aprender um truque?');
  if(outros.length)L.push(`${pick(outros)} é gente boa. Quer dizer, robô bom.`);
  return pick(L);
}
