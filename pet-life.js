import {AQUATICOS} from './camas.js';
import {SPOTS,ROOMS,GATO,roomAt,nearestFree} from './house.js';
// Vontade própria: necessidades + personalidade + acaso. Uma atividade por vez: ir -> (pular) -> virar -> fazer.
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=v=>Math.max(0,Math.min(100,v));
export const TRAITS={
 dog:{jeito:'Carente e obediente',obey:.95,love:1.5,fun:1.2,quirk:['fetch',3],idle:['sit','look','jump']},
 cat:{jeito:'Independente',obey:.4,love:.6,fun:.8,quirk:['groom',3],idle:['sit','lie','groom','stretch','knead','look','curl','hunt'],
  nomes:{sit:'sentado',lie:'deitado',groom:'se lambendo',stretch:'se espreguiçando',knead:'amassando pãozinho',look:'olhando em volta',curl:'enroladinho',hunt:'caçando algo invisível'}},
 rabbit:{jeito:'Curioso',obey:.7,love:1,fun:1.1,quirk:['explore',4],idle:['sit','look','jump']},
 hamster:{jeito:'Guloso',obey:.75,love:.9,fun:1,food:1.5,quirk:['stash',3],idle:['sit','look','jump']},
 cockatiel:{jeito:'Tagarela',obey:.75,love:1.2,fun:1.1,quirk:['sing',4],idle:['sit','look','sing']},
 bee:{jeito:'Agitada',obey:.7,love:.9,fun:1.3,quirk:['explore',4],idle:['sit','look','sing','stretch']},
 chameleon:{jeito:'Observador',obey:.65,love:.8,fun:.9,quirk:['explore',3],idle:['sit','look','stretch']},
 penguin:{jeito:'Brincalhão',obey:.75,love:1.1,fun:1.2,quirk:['explore',3],idle:['sit','look','stretch']},
 budgie:{jeito:'Cantor',obey:.75,love:1.2,fun:1.2,quirk:['sing',3],idle:['look','sit','sing','stretch']},
 spider:{jeito:'Dançarina',obey:.7,love:1,fun:1.2,quirk:['explore',3],idle:['look','sit','stretch','sing']},
 pony:{jeito:'Leal',obey:.85,love:1.1,fun:1.2,quirk:['explore',2.5],idle:['look','sit','stretch']},
 owl:{jeito:'Sábia',obey:.85,love:1,fun:.9,quirk:['explore',2.5],idle:['look','sit','stretch']},
 seahorse:{jeito:'Sereno',obey:.75,love:1.1,fun:.9,quirk:['explore',2.5],idle:['look','sit','stretch']},
 clownfish:{jeito:'Palhaço',obey:.6,love:1.1,fun:1.3,quirk:['explore',3],idle:['look','stretch','sit']},
 betta:{jeito:'Vaidoso',obey:.6,love:1,fun:1.1,food:.8,quirk:['explore',2.5],idle:['look','stretch','sit']},
 seal:{jeito:'Manhosa',obey:.7,love:1.3,fun:1,food:1.3,quirk:['explore',2],idle:['sit','look','stretch']}
};
const ASK={food:'🍖',fun:'🎾',clean:'🫧',love:'💙'};
export class Life{
  // hooks: say(texto), fx(tipo), ball, bowl() -> comida no pote, eat(), who()
  constructor(kind,actor,save,hooks){
    this.kind=kind;this.a=actor;this.s=save;this.h=hooks;this.t=TRAITS[kind];
    this.act=null;this.queue=[];this.wait=2;this.ask=null;this.label='olhando em volta';this.cool={};this.time=0;
  }
  get room(){return roomAt(this.a.x,this.a.z)}
  // ----- pedidos do jogador: esperam o que o pet já está fazendo terminar -----
  has(id){return this.act?.id===id||this.exit?.next?.id===id||this.queue.some(q=>q.id===id)}
  request(act){
    if(this.has(act.id))return 'dup';
    const c=this.act,mine={...act,player:true};
    // livre, ou só andando/esperando por conta própria: atende já
    if(!this.exit&&!this.queue.length&&(!c||(!c.player&&!c.hopped&&c.phase!=='do'&&c.phase!=='hop'))){this.start(mine);return 'now'}
    if(this.queue.some(q=>q.sleeping))return 'full';
    if(this.queue.length>=2)this.queue.pop();
    this.queue.push(mine);
    // o que ele fazia sozinho é encerrado com calma, sem corte
    if(c&&!c.player&&c.phase==='do'&&!c.sleeping){if(c.whole)this.a.hurry();else c.left=Math.min(c.left,1.2)}
    return 'queued';
  }
  start(act){
    if(this.act?.hopped||this.lift>.05){ // primeiro desce da banheira/cama
      const out=this.act?.hopped&&this.act.spot.from;this.exit={t:0,from:{x:this.a.x,z:this.a.z},to:out||{x:this.a.x,z:this.a.z},h:this.lift,next:act};this.act=null;this.ask=null;return;
    }
    this.act={sec:6,...act,phase:'go',left:act.sec??6};
    // cada pet usa um canto da cama, para não dormirem um dentro do outro
    if(this.act.sleeping&&!act.spot.id){const i=this.vaga||0;this.act.spot={...act.spot,x:act.spot.x+(i%2?1.02:-1.02),z:act.spot.z-(i>1?2.2:0)}}this.ask=null;this.exit=null;this.label=act.label;
    this.act.onStart?.();
    const sp=this.act.spot,to=sp.from||sp;this.a.go(to.x,to.z);this.t0=this.time;
  }
  stop(){this.act=null;this.ask=null;this.exit=null;this.lift=0;this.a.idle();this.wait=rnd(1,3);this.label='parado'}
  finish(){const a=this.act;a.onEnd?.();if(this.act!==a)return;
    if(a.hopped&&a.spot.from){this.exit={t:0,from:{x:this.a.x,z:this.a.z},to:a.spot.from,h:this.lift,next:null};this.act=null;this.a.idle();return}
    this.stop()}

  // ---- atividades ----
  here(dx=0){return {...nearestFree(this.a.x+dx,this.a.z+rnd(-1,1)),yaw:0}}
  randomSpot(room){return {...nearestFree(ROOMS[room].x+rnd(-4,4),ROOMS[room].z+rnd(-3,3)),yaw:rnd(-1,1)}}
  eat(){return {label:'comendo',spot:SPOTS.pote,perform:'eat',sec:5,onBegin:()=>{if(!this.h.eat()){this.start(this.beg('food'))}},onEnd:()=>this.h.ate()}}
  // peixes e cavalo-marinho procuram o aquário vazio mais perto; pet pequeno prefere a caminha; sem vaga, todos dormem na cama
  sleep(forced){const tem=this.h.camas(),ocupa=o=>[o.act,o.exit?.next,...o.queue].map(a=>a?.sleeping&&a.spot.id),cheios=new Set(this.h.others().flatMap(o=>ocupa(o.life)));
    let spot=SPOTS.cama,label='dormindo';
    if(AQUATICOS.has(this.kind)){const d=q=>Math.hypot(q.x-this.a.x,q.z-this.a.z),q=tem.aquarios.filter(q=>!cheios.has(q.id)).sort((a,b)=>d(a)-d(b))[0];if(q){spot=q;label='dormindo no aquário'}}
    else if(this.mini&&tem.caminha&&!cheios.has('caminha'))spot=SPOTS.caminha;
    return {label,spot,perform:'sleep',sec:1e9,sleeping:true,hop:true}}
  bath(){return {label:'tomando banho',spot:SPOTS.banheira,hop:true,perform:'bath',sec:6,onBegin:()=>this.h.fx('bubble'),
    onTick:dt=>{this.s.clean=clamp(this.s.clean+dt*8)},onEnd:()=>{this.bond(3);this.h.say('Limpinho!')}}}
  beg(need){const spot={food:{...SPOTS.pote},fun:{...SPOTS.bola},clean:{x:3.8,z:-4.5,yaw:0},love:this.here()}[need];
    return {label:'pedindo atenção',spot,perform:'ask',sec:22,ask:ASK[need],need}}
  sulk(){return {label:'emburrado',spot:SPOTS.canto,perform:'sulk',sec:12,ask:'😒'}}
  // ----- só do gato: móveis, caixa, manha e os outros pets -----
  // sai de um ponto livre em frente ao móvel, na distância que o tamanho dele pede
  movel(id){const g={...GATO[id]},k=this.a.k;if(id==='mesa'&&this.h.camas().mesa)g.x-=.52; // divide a mesinha com o aquário
    const d=id==='caixa'?.5+k:Math.max(.62,1.45*k),v=id==='torre'||id==='caixa'||id==='mesa'?g.front+d:0;
    const out=g.dx?{x:g.front+d*g.dx,z:g.z}:{x:g.x,z:v},yaw=Math.atan2(g.x-out.x,g.z-out.z);return {g:{x:g.x,z:g.z,h:g.h,out},spot:{...out,yaw}}}
  manha(id){
    const me=(label,perform,extra)=>({label,perform,whole:true,sec:40,...extra}),q=this.h.player(),perto=()=>({...nearestFree(q.x+rnd(-1.5,1.5),q.z),yaw:0}),aqui=()=>({x:this.a.x,z:this.a.z,yaw:0}),s=this.s;
    const joy=(f,l=0)=>()=>{s.fun=clamp(s.fun+f);s.love=clamp(s.love+l)};
    switch(id){
      case 'arranhar':{const m=this.movel('torre');return {label:'afiando as garras',spot:m.spot,data:m.g,perform:'scratch',sec:9,onEnd:joy(5)}}
      case 'torre':{const m=this.movel('torre');return me('no alto da torre','tower',{spot:m.spot,data:m.g,onEnd:joy(6)})}
      case 'mesa':{const m=this.movel('mesa');return me('em cima da mesa (de novo!)','furniture',{spot:m.spot,data:m.g,onEnd:joy(4)})}
      case 'sofa':{const m=this.movel('sofa');return me('dono do sofá','furniture',{spot:m.spot,data:m.g,onEnd:joy(4)})}
      case 'caixa':{const m=this.movel('caixa');return me('dentro da caixa','box',{spot:m.spot,data:m.g,onEnd:joy(6)})}
      case 'rocar':return me('se esfregando em você','rub',{spot:perto(),onBegin:()=>this.h.fx('heart'),onEnd:joy(0,4)});
      case 'barriga':return me('mostrando a barriga pra você','belly',{spot:perto(),onBegin:()=>this.h.fx('heart'),onEnd:joy(0,4)});
      case 'pertinho':return me('sentado pertinho de você','near',{spot:perto(),onEnd:joy(0,3)});
      case 'patinha':return me('te cutucando com a patinha','paw',{spot:perto(),onEnd:joy(0,2)});
      case 'louco':return me('correndo feito doido','crazy',{spot:aqui(),onEnd:joy(8)});
      case 'bravo':return me('cansou de carinho','angry',{spot:aqui(),ask:'😾'});
      case 'duvida':return me('sem entender nada','confused',{spot:aqui(),ask:'❓'});
    }
    // com outro pet
    const outros=this.h.others().filter(o=>o.life.livre&&Math.hypot(o.actor.x-this.a.x,o.actor.z-this.a.z)<16);if(!outros.length)return null;
    const o=pick(outros),d=Math.hypot(this.a.x-o.actor.x,this.a.z-o.actor.z)||1,p=nearestFree(o.actor.x+(this.a.x-o.actor.x)/d*2.5,o.actor.z+(this.a.z-o.actor.z)/d*2.5),
      gap=.95+(this.a.k+o.actor.k)*.92,[label,perform,host]={amizade:['cheirando '+o.nome,'friend','greet'],pega:['brincando de pega com '+o.nome,'tag','play'],implicar:['implicando com '+o.nome,'tease','look'],timido:['com medinho de '+o.nome,'shy','look']}[id];
    return me(label,perform,{spot:{...p,yaw:Math.atan2(o.actor.x-p.x,o.actor.z-p.z)},data:{who:o.actor,gap},
      onStart:()=>o.life.recebe(this,'look',14),onBegin:()=>o.life.recebe(this,host,10),onEnd:joy(id==='implicar'||id==='timido'?1:6)});
  }
  // o outro pet para o que faz por conta própria e olha para quem chegou
  get livre(){const c=this.act;return !this.exit&&!this.queue.length&&!(c&&(c.player||c.hopped||c.sleeping||c.whole||c.hop))}
  recebe(quem,perform,sec){if(!this.livre)return;const a=this.a;
    this.start({label:'com '+quem.h.who(),spot:{x:a.x,z:a.z,yaw:Math.atan2(quem.a.x-a.x,quem.a.z-a.z)},perform,sec})}
  // carinho demais cansa o gato; com vínculo alto ele aguenta mais
  carinho(){if(this.kind!=='cat')return false;this.pats=(this.pats||[]).filter(t=>this.time-t<9);this.pats.push(this.time);
    if(this.pats.length<=6+this.s.bond*.06||this.has('bravo'))return false;
    this.pats=[];this.queue=this.queue.filter(q=>q.id!=='pet');if(this.act?.id==='pet')this.act=null;
    this.request({id:'bravo',...this.manha('bravo')});this.h.say(this.h.who()+': chega de carinho!');return true}
  quirk(q){
    const explore={label:'explorando',spot:this.randomSpot(pick(Object.keys(ROOMS))),perform:'look',sec:rnd(2,5)};
    if(q==='groom')return {label:'se lambendo',spot:this.here(rnd(-2,2)),perform:'groom',whole:true,sec:20,onEnd:()=>{this.s.clean=clamp(this.s.clean+6)}};
    if(q==='sing')return {label:'cantando',spot:this.here(rnd(-2,2)),perform:'sing',sec:5,onBegin:()=>this.h.fx('note')};
    if(q==='stash')return {label:'pegando comida',spot:SPOTS.pote,perform:'eat',sec:2,onEnd:()=>this.start({label:'escondendo comida',spot:SPOTS.esconderijo,perform:'hide',sec:4})};
    if(q==='fetch')return {label:'buscando a bola',spot:{x:this.h.ball.position.x,z:this.h.ball.position.z-.7,yaw:0},perform:'greet',sec:.6,onEnd:()=>{
      this.start({label:'trazendo a bola',spot:{x:-4,z:7,yaw:0},carry:true,perform:'ask',sec:8,ask:'🎾',need:'fun'})}};
    return explore;
  }
  special(spot){const g={dog:['fazendo festa só pra você','love'],cat:['amassando pãozinho pra você','knead'],rabbit:['pulando de alegria','jump'],
      hamster:['dividindo a comida com você','eat'],cockatiel:['cantando a música de vocês','sing'],bee:['fazendo a dança da abelha','play'],chameleon:['enrolando a cauda pra você','hide'],penguin:['batendo as asinhas pra você','play'],seal:['batendo palminhas pra você','play'],pony:['empinando pra você','play'],spider:['dançando pra você','sing'],budgie:['cantando pra você','sing'],seahorse:['fazendo piruetas pra você','play'],owl:['abrindo as asas pra você','play'],clownfish:['rebolando pra você','play'],betta:['abrindo a cauda em leque pra você','play']}[this.kind];
    return {label:g[0],spot,perform:g[1],sec:7,onBegin:()=>this.h.fx('heart')}}
  decide(){
    const s=this.s,t=this.t,list=[];
    const add=(id,w,cd,make)=>{if(w>0&&!(this.cool[id]>this.time))list.push({id,w,cd,make})};
    const low=(v,at)=>v<at?(at-v)/at*14*1+2:0;
    if(s.energy<22){this.h.say(this.h.who()+' foi dormir');return this.start(this.sleep())}
    add('eat',low(s.food,60)*(t.food||1)*(this.h.bowl()?1.6:0),10,()=>this.eat());
    add('begFood',this.h.bowl()?0:low(s.food,45)*(t.food||1),30,()=>this.beg('food'));
    add('begFun',low(s.fun,45)*t.fun,40,()=>this.beg('fun'));
    add('begClean',this.kind==='cat'?0:low(s.clean,35),45,()=>this.beg('clean'));
    add('begLove',low(s.love,45)*t.love,35,()=>this.beg('love'));
    add('sulk',s.love<15?5:0,90,()=>this.sulk());
    add('sleep',low(s.energy,45)/2,60,()=>this.sleep());
    add('play',s.fun<75&&s.energy>35?2*t.fun:0,30,()=>({label:'brincando',spot:SPOTS.bola,perform:'play',sec:7,onEnd:()=>{s.fun=clamp(s.fun+8);s.energy=clamp(s.energy-4)}}));
    add('quirk',t.quirk[1],12,()=>this.quirk(t.quirk[0]));
    add('walk',3,6,()=>this.quirk('explore'));
    // o que o vínculo libera
    const near=()=>{const q=this.h.player();return {...nearestFree(q.x+rnd(-1.5,1.5),q.z),yaw:0}};
    if(!s.lv)add('shy',4,10,()=>({label:'observando de longe',spot:{...nearestFree(this.a.x+rnd(-4,4),this.a.z-3),yaw:0},perform:'look',sec:7}));
    if(this.kind==='cat'){const m=(id,w,cd)=>add(id,w,cd,()=>this.manha(id)),lv=s.lv||0;
      m('arranhar',1.3,45);m('torre',1.1,80);m('mesa',.7,110);m('sofa',.8,110);m('caixa',1.2,80);m('louco',s.energy>40?.6:0,120);
      m('rocar',lv>=1?1.2:0,60);m('pertinho',lv>=1?1:0,70);m('patinha',s.love<70?1.6:.4,60);m('barriga',lv>=2?.9:0,100);
      if(this.h.others().some(o=>o.life.livre)){m('amizade',1.6,40);m('pega',s.energy>40?1.1:0,70);m('implicar',lv>=3?.4:.8,90);m('timido',lv>=2?.2:.6,100)}
    }
    if(s.lv>=3){
      add('snuggle',s.energy<80?2.5:.8,60,()=>({label:'cochilando pertinho de você',spot:near(),perform:'sleep',sec:14}));
      add('gift',1.5,120,()=>({label:'trazendo um presente',spot:near(),carry:true,perform:'ask',sec:10,ask:'🎁',need:'love'}));
    }
    if(s.lv>=4)add('special',2,90,()=>this.special(near()));
    add('rest',2.5,8,()=>{const p=pick(t.idle);return {label:t.nomes?.[p]||'descansando',spot:this.here(rnd(-2,2)),perform:p,...(this.kind==='cat'?{whole:true,sec:30}:{sec:rnd(5,10)})}});
    let r=Math.random()*list.reduce((n,x)=>n+x.w,0);
    for(const x of list)if((r-=x.w)<=0){this.cool[x.id]=this.time+x.cd;const m=x.make();if(m)return this.start(m);break}
    this.wait=2;
  }
  bond(v){this.s.bond=clamp(this.s.bond+v)}
  // Chamado pelo jogador: pode ser ignorado, menos quanto maior o vínculo.
  obeys(){return Math.random()<Math.min(1,(this.t.obey+this.s.bond*.005)*(this.s.lv?1:.5))}
  call(x,z){
    if(this.act?.sleeping)return this.h.say('Está dormindo...');
    const wait=this.queue.find(q=>q.id==='call');if(wait){wait.spot={x,z,yaw:0};return}
    if(this.has('call')){if(this.act?.id==='call'&&this.act.phase==='go')this.start({...this.act,spot:{x,z,yaw:0}});return}
    if(!this.obeys()){this.h.say(this.h.who()+' fingiu que não ouviu');if(this.kind==='cat'&&this.livre&&Math.random()<.6)this.start(this.manha(Math.random()<.5?'duvida':'bravo'));return}
    if(this.request({id:'call',label:'atendendo você',spot:{x,z,yaw:0},perform:'greet',sec:4})==='queued')this.h.say(this.h.who()+' já vai!');
  }
  satisfy(need){if(this.act?.need===need){this.bond(5);this.h.fx('heart')}}

  update(dt){
    this.time+=dt;const a=this.a;this.lift??=0;
    const ex=this.exit;
    if(ex){ex.t+=dt/.7;const k=Math.min(1,ex.t);
      a.place(ex.from.x+(ex.to.x-ex.from.x)*k,ex.from.z+(ex.to.z-ex.from.z)*k);this.lift=ex.h*(1-k)+Math.sin(Math.PI*k)*1.4*(ex.to.x!==ex.from.x);
      if(k>=1){this.exit=null;this.lift=0;ex.next?this.start(ex.next):this.stop()}
      return;
    }
    const c=this.act;
    if(!c){
      if(this.queue.length){if((this.gap=(this.gap||0)+dt)>.35){this.gap=0;this.start(this.queue.shift())}return}
      if((this.wait-=dt)<=0)this.decide();return}
    if(c.phase==='go'){
      if(a.arrived||this.time-this.t0>60){
        if(c.hop){c.phase='hop';c.k=0;c.from={x:a.x,z:a.z};a.idle()}else{c.phase='face';c.f=0;a.face(c.spot.yaw)}
      }
    }else if(c.phase==='hop'){
      c.k=Math.min(1,c.k+dt/.8);a.place(c.from.x+(c.spot.x-c.from.x)*c.k,c.from.z+(c.spot.z-c.from.z)*c.k);
      this.lift=Math.sin(Math.PI*c.k)*1.5+(c.spot.h||0)*c.k;
      if(c.k>=1){c.hopped=true;c.phase='face';c.f=0;a.face(c.spot.yaw)}
    }else if(c.phase==='face'){
      if(a.arrived||(c.f+=dt)>3){c.phase='do';if(c.spot.h&&!c.hop)this.lift=c.spot.h;a.perform(c.perform,c.data,c.whole);if(c.ask)this.ask=c.ask;c.onBegin?.()}
    }else{
      c.onTick?.(dt);if(this.act!==c)return;
      if(c.sleeping){if(this.s.energy>=98){this.h.say(this.h.who()+' acordou');this.finish()}}
      else if((c.left-=dt)<=0||c.whole&&a.arrived&&c.left<c.sec-.1)this.finish();
    }
  }
  get sleeping(){return !!(this.act?.sleeping&&this.act.phase==='do')}
  get status(){return this.act&&this.act.phase==='go'&&this.act.label!=='atendendo você'?'indo: '+this.label:this.label}
}
