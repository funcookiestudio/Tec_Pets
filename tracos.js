// Personalidade: dois traços por pet, gravados no save (d.tr) e que nunca mudam depois.
// Cada traço só muda a vontade de fazer coisas de lazer; comer, dormir e pedir cuidado não perdem prioridade.
export const TRACOS={
  brincalhao:{n:'Brincalhão',f:'Brincalhona',i:'🎾',m:{energia:1.8,social:1.3}},
  preguicoso:{n:'Preguiçoso',f:'Preguiçosa',i:'😴',m:{calma:2,energia:.5,explora:.6}},
  curioso:{n:'Curioso',f:'Curiosa',i:'🔎',m:{objeto:2.4,explora:1.5}},
  carinhoso:{n:'Carinhoso',f:'Carinhosa',i:'💗',m:{carinho:2,social:1.4,distancia:.3}},
  timido:{n:'Tímido',f:'Tímida',i:'🙈',m:{distancia:2.6,social:.45,carinho:.7}},
  travesso:{n:'Travesso',f:'Travessa',i:'😈',m:{travessura:2.6,energia:1.2,arruma:.4}},
  organizado:{n:'Organizado',f:'Organizada',i:'🧹',m:{arruma:2.6,travessura:.4}},
  aventureiro:{n:'Aventureiro',f:'Aventureira',i:'🧭',m:{explora:2,energia:1.2,calma:.7}}
};
const NAO=[['preguicoso','aventureiro'],['preguicoso','brincalhao'],['organizado','travesso'],['timido','carinhoso']];
const combina=(a,b)=>a!==b&&!NAO.some(p=>p.includes(a)&&p.includes(b));
// sorteio que depende só do próprio pet: o mesmo pet sempre dá os mesmos traços, mesmo que o campo se perca
function semente(d){let h=2166136261;for(const c of `${d.type}|${d.name}|${d.sex}|${d.album?.[0]?.[0]??''}`){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
  return ()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return ((h^=h>>>16)>>>0)/4294967296}}
// completa o que falta e devolve true se mudou algo; rodar de novo não muda nada
export function garanteTracos(d){
  const ok=Array.isArray(d.tr)?[...new Set(d.tr)].filter(t=>TRACOS[t]).slice(0,2):[];
  if(ok.length===2&&d.tr.length===2)return false;
  const r=semente(d),L=Object.keys(TRACOS);
  while(ok.length<2){const c=ok.length?L.filter(t=>combina(ok[0],t)):L;ok.push(c[r()*c.length|0])}
  d.tr=ok;return true;
}
export const nomeTraco=(d,t)=>TRACOS[t][d.sex==='f'?'f':'n'];
// quanto o pet quer fazer algo de certos tipos, juntando os dois traços
export const gosto=(d,tipos)=>{let k=1;for(const t of d.tr||[])for(const c of tipos)k*=TRACOS[t]?.m[c]??1;return Math.max(.2,Math.min(4,k))};

// Estado emocional: sai das necessidades, não é gravado
export const HUMOR={
  doente:{n:'Adoentado',f:'Adoentada',i:'🤒',m:{energia:.25,explora:.4,travessura:.2,social:.6,calma:2.2}},
  cansado:{n:'Cansado',f:'Cansada',i:'🥱',m:{energia:.3,explora:.6,travessura:.5,calma:2}},
  triste:{n:'Tristonho',f:'Tristonha',i:'🥺',m:{energia:.6,carinho:1.6,distancia:1.4,social:.8}},
  entediado:{n:'Entediado',f:'Entediada',i:'😐',m:{energia:1.5,travessura:1.7,objeto:1.4}},
  feliz:{n:'Feliz',f:'Feliz',i:'😄',m:{energia:1.3,social:1.3,carinho:1.2}},
  calmo:{n:'Tranquilo',f:'Tranquila',i:'🙂',m:{}}
};
export function humor(d){
  if(d.sick)return 'doente';if(d.energy<35)return 'cansado';if(d.love<30||d.food<20)return 'triste';if(d.fun<35)return 'entediado';
  return Math.min(d.food,d.fun,d.love,d.clean)>=60?'feliz':'calmo';
}
export const animo=(d,tipos)=>{const m=HUMOR[humor(d)].m;let k=1;for(const c of tipos)k*=m[c]??1;return k};
