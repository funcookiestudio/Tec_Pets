import {SPOTS,ROOMS,nearestFree} from './house.js';
// Hábitos: o que cada espécie faz por conta própria. Só usa animações que já existem nos modelos.
// faz: '=Clipe' toca aquele clipe; sem '=' é uma ação geral. onde: ver lugar(). tipo: liga o hábito aos traços e ao humor.
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const h=(id,n,tipo,faz,x={})=>({id,n,tipo:[].concat(tipo),faz,onde:'aqui',w:1.4,cd:55,seg:[5,8],...x});
export const HABITOS={
 dog:[h('rabo','abanando o rabo pra você','carinho','=Tail_Wag',{onde:'tutor',fx:'heart'}),h('rastro','seguindo um rastro','explora','=Idle',{rota:4,seg:[.6,1.4],w:1.8}),
  h('guarda','sentado, de olho em tudo','calma','=Sit',{onde:'canto'}),h('bola_olha','vigiando a bola','energia','=Sit',{onde:'bola'}),h('late','latindo para o nada','travessura','=Bark',{seg:[2,4]})],
 rabbit:[h('orelhas','arrumando as orelhas','arruma','=Ear_Fold'),h('saltita','saltitando pela casa','energia','=Jump',{rota:4,seg:[.7,1.3],w:1.8}),
  h('escuta','de orelhas em pé, escutando','objeto','=Ear_Movement'),h('cantos','explorando os cantos','explora','=Ear_Movement',{rota:3,onde:'canto',seg:[1.5,3]})],
 hamster:[h('toca','descansando no esconderijo','calma','=Sleep',{onde:'esconderijo',seg:[10,16],quieto:1}),h('bochecha','de bochechas cheias','calma','=Cheek_Puff'),
  h('rola','rolando feito bolinha','energia','=Roll',{seg:[3,5]}),h('ronda','fazendo a ronda da casa','explora','=Idle',{rota:4,seg:[.8,1.6],w:1.8})],
 cockatiel:[h('inclina','inclinando a cabeça','objeto','=Head_Tilt'),h('asas','esticando as asas','arruma','=Wing_Flap',{seg:[3,5]}),
  h('assobia','assobiando','carinho','=Chirp',{onde:'tutor',fx:'note'}),h('passarinha','voando de um lado para o outro','energia','=Hop',{rota:3,longe:1,seg:[1,2]})],
 bee:[h('voinho','dando voltinhas no ar','energia','=Fly',{rota:4,seg:[1,2],w:2}),h('paira','pairando no ar','calma','=Fly',{seg:[4,7]}),h('flor','visitando uma flor','objeto','=Antennae',{onde:'flor',w:2.4}),
  h('antenas','limpando as antenas','arruma','=Antennae'),h('luz','descansando perto da luz','calma','=Idle',{onde:'luz',seg:[7,11]})],
 chameleon:[h('camufla','parado, se camuflando','distancia','=Idle',{seg:[12,18],w:1.8}),h('cauda','enrolando a cauda','calma','=Tail_Curl'),h('espia','girando os olhos para tudo','objeto','=Look_Around',{onde:'canto'})],
 penguin:[h('geladeira','se refrescando na geladeira','objeto','=Flap',{onde:'geladeira',w:1.8}),h('aceno','acenando pra você','carinho','=Wave',{onde:'tutor'}),h('patrulha','marchando em patrulha','explora','=Look_Around',{rota:4,seg:[.8,1.5]}),h('asinhas','batendo as asinhas','energia','=Flap')],
 budgie:[h('espelho','conversando com o espelho','objeto','=Sing',{onde:'espelho',fx:'note',w:1.8}),h('inclina','inclinando a cabeça','objeto','=Tilt'),h('penas','esticando as asas','arruma','=Stretch'),h('voa','voando pela casa','energia','=Wave',{rota:3,longe:1,seg:[1,2]})],
 spider:[h('danca','ensaiando uma dança','energia','=Dance'),h('teia','escolhendo um canto para a teia','explora','=Look_Around',{onde:'canto',rota:2,seg:[2,4]}),h('patas','esticando as oito patas','arruma','=Stretch'),h('espreita','imóvel, de tocaia','distancia','=Idle',{onde:'canto',seg:[8,12]})],
 pony:[h('galope','galopando pela casa','energia','=Rear',{rota:4,longe:1,seg:[.8,1.4],w:1.8}),h('empina','empinando','travessura','=Rear',{seg:[2,4]}),h('cumprimenta','balançando a cabeça pra você','carinho','=Nod',{onde:'tutor'}),h('estica','esticando as pernas','arruma','=Stretch')],
 owl:[h('cabeca','virando a cabeça para tudo','objeto','=Tilt'),h('estrelas','observando as estrelas','objeto','=Look_Around',{onde:'estrelas',seg:[8,12],w:1.8}),h('rasante','dando um voo rasante','energia','=Fly',{rota:3,longe:1,seg:[1,2]}),h('vigia','de vigia, bem quieta','calma','=Idle',{onde:'canto',seg:[8,12]})],
 seahorse:[h('banheira','olhando a água da banheira','objeto','=Look_Around',{onde:'banheira',w:1.8}),h('quica','subindo e descendo','energia','=Bounce'),h('flutua','flutuando devagarinho','calma','=Idle',{rota:3,seg:[2,4]}),h('reverencia','fazendo reverência pra você','carinho','=Nod',{onde:'tutor'})],
 clownfish:[h('rebola','rebolando','energia','=Wiggle'),h('ziguezague','nadando em zigue-zague','energia','=Wiggle',{rota:4,seg:[.6,1.2],w:1.8}),h('banheira','querendo entrar na banheira','travessura','=Wave',{onde:'banheira'}),h('toca','espiando do esconderijo','distancia','=Look_Around',{onde:'esconderijo'})],
 betta:[h('espelho','se admirando no espelho','objeto','=Flare',{onde:'espelho',w:2}),h('desfile','desfilando','energia','=Flare',{rota:3,seg:[1.2,2.2],w:1.6}),h('pose','fazendo pose pra você','carinho','=Flare',{onde:'tutor'}),h('estica','esticando as barbatanas','arruma','=Stretch')],
 seal:[h('palmas','batendo palminhas','energia','=Clap'),h('banheira','pedindo para nadar','objeto','=Wave',{onde:'banheira',w:1.8}),h('manha','fazendo manha pra você','carinho','=Clap',{onde:'tutor'}),h('estirada','estirada no tapete','calma','=Idle',{onde:'tapete',seg:[8,12]})],
 cat:[h('estrelas','olhando pela janela','objeto','look',{onde:'estrelas',seg:[30,30],w:1.2,inteiro:1}),h('caca_bola','caçando a bola','energia','hunt',{onde:'bola',seg:[30,30],inteiro:1}),h('tapete','enroladinho no tapete','calma','curl',{onde:'tapete',seg:[30,30],quieto:1,inteiro:1})]
};
const CANTOS=[[-10.6,-3.4],[-1.4,-7.4],[-9.2,8.9],[-1.2,1.9],[1.3,-1.4],[10.9,-4],[10.3,8.4],[1.2,8.8]];
// objetos da casa que chamam a atenção; d = distância de onde o pet olha
const OBJ={tv:['olhando a TV',-2,.8,2.4],luz:['encarando a luminária',-10.7,8.6,1.6,1],estrelas:['olhando as estrelas',-4,-9.9,3.2],espelho:['curioso com o espelho',2.6,-9.4,2],geladeira:['investigando a geladeira',10.2,1.3,2.2],
  roupa:['espiando o guarda-roupa',-1.75,-9,2],banheira:['espiando a banheira',7.5,-6.3,3.2,-1]};
const diante=(x,z,d,lado=0)=>{const q=lado?nearestFree(x+d*lado,z):nearestFree(x,z+d);return {...q,yaw:Math.atan2(x-q.x,z-q.z)}};
// onde o hábito acontece; devolve null quando o lugar não existe nesta casa
export function lugar(onde,v){
  const a=v.a,q=v.h.player();
  switch(onde){
    case 'tutor':return {...nearestFree(q.x+rnd(-1.8,1.8),q.z),yaw:0};
    case 'canto':{const c=pick(CANTOS);return {...nearestFree(...c),yaw:Math.atan2(-c[0],-c[1])}}
    case 'bola':{const b=v.h.ball.position;return diante(b.x,b.z,.8+a.k)}
    case 'tapete':{const [x,z]=pick([[-5,-3.6],[-5.5,5.5]]);return {...nearestFree(x+rnd(-1.3,1.3),z+rnd(-1,1)),yaw:rnd(-.6,.6)}}
    case 'esconderijo':return SPOTS.esconderijo;
    case 'flor':{const f=v.h.enfeites().filter(e=>/planta|aliena/.test(e.id));if(!f.length)return null;const e=pick(f);return diante(e.x,e.z,1+a.k,e.z>7?0:0)}
    case 'aqui':return {...nearestFree(a.x+rnd(-1.8,1.8),a.z+rnd(-1.2,1.2)),yaw:rnd(-.7,.7)};
  }
  const o=OBJ[onde];return o&&diante(o[1],o[2],o[3],o[4]||0);
}
// objetos que o jogador pode apontar para o pet, do mais perto para o mais longe
// animação própria de cada objeto
const GESTO={tv:'tv',luz:'alto',estrelas:'alto',espelho:'espelho',geladeira:'geladeira',roupa:'roupa',banheira:'banheira'};
const NOME={tv:['TV','📺'],luz:['Luminária','💡'],estrelas:['Estrelas','🌌'],espelho:['Espelho','🪞'],geladeira:['Geladeira','🧊'],roupa:['Guarda-roupa','🚪'],banheira:['Banheira','🛁']};
export function objetos(v){
  const L=[...Object.entries(OBJ).map(([k,o])=>({k,n:NOME[k][0],i:NOME[k][1],x:o[1],z:o[2],faz:()=>({label:o[0],spot:lugar(k,v),perform:GESTO[k],sec:5})})),
    ...v.h.enfeites().map(e=>({k:e.id,n:e.n,i:e.i,x:e.x,z:e.z,faz:()=>({label:'admirando: '+e.n.toLowerCase(),spot:diante(e.x,e.z,1.2+v.a.k),perform:'objeto',sec:5})}))];
  if(v.kind==='cat')for(const [k,n,i,x,z] of [['torre','Torre','🗼',-.95,7.8],['caixa','Caixa','📦',-2.4,-2.7],['sofa','Sofá','🛋️',-10.5,5.3],['mesa','Mesinha','🪑',-7,3]])L.push({k,n,i,x,z,faz:()=>v.manha(k)});
  return L.sort((p,q)=>Math.hypot(p.x-v.a.x,p.z-v.a.z)-Math.hypot(q.x-v.a.x,q.z-v.a.z)).slice(0,6);
}
export const esconderijos=()=>[...CANTOS].sort(()=>Math.random()-.5);
// um objeto qualquer por perto, entre os da casa e os enfeites do jogador
export function curiosidade(v){
  const L=[...Object.entries(OBJ).map(([k,o])=>({k,n:o[0],g:GESTO[k],s:()=>lugar(k,v),x:o[1],z:o[2]})),...v.h.enfeites().map(e=>({k:e.id,n:'admirando: '+e.n.toLowerCase(),g:'objeto',s:()=>diante(e.x,e.z,1.2+v.a.k),x:e.x,z:e.z}))]
    .filter(o=>o.k!==v.viu).sort((p,q)=>Math.hypot(p.x-v.a.x,p.z-v.a.z)-Math.hypot(q.x-v.a.x,q.z-v.a.z)).slice(0,5);
  const o=pick(L);v.viu=o.k;return {label:o.n,spot:o.s(),perform:o.g};
}
const perna=(v,x)=>{if(x.onde==='canto')return lugar('canto',v);
  if(x.longe)return {...nearestFree(rnd(-10,10),rnd(-8,8.5)),yaw:rnd(-1,1)};
  const g=Math.random()*6.283,r=rnd(1.8,3.6);return {...nearestFree(v.a.x+Math.sin(g)*r,v.a.z+Math.cos(g)*r),yaw:rnd(-1,1)}};
export function fazHabito(v,x){
  const base={label:x.n,perform:x.faz,sec:rnd(...x.seg),quieto:!!x.quieto,whole:!!x.inteiro,onBegin:x.fx?()=>v.h.fx(x.fx):undefined};
  if(!x.rota){const s=lugar(x.onde,v);return s&&{...base,spot:s}}
  // rota: vários trechos curtos; para se o jogador pediu alguma coisa
  let n=x.rota;const passo=()=>({...base,sec:rnd(...x.seg),spot:perna(v,x),onEnd:()=>{if(--n>0&&!v.queue.length)v.start(passo())}});
  return passo();
}
