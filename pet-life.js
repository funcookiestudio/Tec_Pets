import {AQUATICOS} from './camas.js';
import {SPOTS,ROOMS,GATO,roomAt,nearestFree} from './house.js';
import {gosto,animo} from './tracos.js';
import {aprendidos} from './interacoes.js';
import {vontades} from './casa.js';
import {stageOf} from './egg.js';
import {HABITOS,fazHabito,curiosidade,lugar} from './habitos.js';
// Vontade própria: necessidades + personalidade + acaso. Uma atividade por vez: ir -> (pular) -> virar -> fazer.
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=v=>Math.max(0,Math.min(100,v));
export const TRAITS={
 dog:{jeito:'Carente e obediente',obey:.95,love:1.5,fun:1.2,quirk:['fetch',3],idle:['lie','groom','sit','look','jump']},
 cat:{jeito:'Independente',obey:.4,love:.6,fun:.8,quirk:['groom',3],idle:['sit','lie','groom','stretch','knead','look','curl','hunt'],
  nomes:{sit:'sentado',lie:'deitado',groom:'se lambendo',stretch:'se espreguiçando',knead:'amassando pãozinho',look:'olhando em volta',curl:'enroladinho',hunt:'caçando algo invisível'}},
 rabbit:{jeito:'Curioso',obey:.7,love:1,fun:1.1,quirk:['explore',4],idle:['lie','groom','sit','look','jump']},
 hamster:{jeito:'Guloso',obey:.75,love:.9,fun:1,food:1.5,quirk:['stash',3],idle:['lie','groom','sit','look','jump']},
 cockatiel:{jeito:'Tagarela',obey:.75,love:1.2,fun:1.1,quirk:['sing',4],idle:['lie','groom','sit','look','sing']},
 bee:{jeito:'Agitada',obey:.7,love:.9,fun:1.3,quirk:['explore',4],idle:['lie','groom','sit','look','sing','stretch']},
 chameleon:{jeito:'Observador',obey:.65,love:.8,fun:.9,quirk:['explore',3],idle:['lie','groom','sit','look','stretch']},
 penguin:{jeito:'Brincalhão',obey:.75,love:1.1,fun:1.2,quirk:['explore',3],idle:['lie','groom','sit','look','stretch']},
 budgie:{jeito:'Cantor',obey:.75,love:1.2,fun:1.2,quirk:['sing',3],idle:['lie','groom','look','sit','sing','stretch']},
 spider:{jeito:'Dançarina',obey:.7,love:1,fun:1.2,quirk:['explore',3],idle:['lie','groom','look','sit','stretch','sing']},
 pony:{jeito:'Leal',obey:.85,love:1.1,fun:1.2,quirk:['explore',2.5],idle:['lie','groom','look','sit','stretch']},
 owl:{jeito:'Sábia',obey:.85,love:1,fun:.9,quirk:['explore',2.5],idle:['lie','groom','look','sit','stretch']},
 seahorse:{jeito:'Sereno',obey:.75,love:1.1,fun:.9,quirk:['explore',2.5],idle:['lie','groom','look','sit','stretch']},
 clownfish:{jeito:'Palhaço',obey:.6,love:1.1,fun:1.3,quirk:['explore',3],idle:['lie','groom','look','stretch','sit']},
 betta:{jeito:'Vaidoso',obey:.6,love:1,fun:1.1,food:.8,quirk:['explore',2.5],idle:['lie','groom','look','stretch','sit']},
 seal:{jeito:'Manhosa',obey:.7,love:1.3,fun:1,food:1.3,quirk:['explore',2],idle:['lie','groom','sit','look','stretch']}
};
// a que tipo pertence cada vontade de lazer; o que não está aqui é necessidade e não passa por traço nem humor
const TIPO={play:['energia'],walk:['explora'],shy:['distancia'],arranhar:['travessura'],torre:['explora'],mesa:['travessura'],sofa:['calma'],caixa:['travessura'],louco:['energia'],
  rocar:['carinho'],pertinho:['carinho'],patinha:['carinho'],barriga:['carinho'],snuggle:['carinho','calma'],gift:['carinho'],special:['carinho'],amizade:['social'],pega:['social','energia'],implicar:['travessura'],timido:['distancia'],
  rest:['calma'],objeto:['objeto'],cochilo:['calma'],convite:['carinho'],cumprimenta:['social'],espia:['social'],chuta:['energia','travessura'],guarda_bola:['arruma'],confere:['arruma'],sozinho:['distancia'],brinca:['social','energia'],descansa:['social','calma'],compartilha:['social'],disputa:['travessura'],consola:['carinho'],junto:['social'],truque:['carinho']};
const QUIRK={fetch:['energia'],groom:['arruma'],explore:['explora'],stash:['travessura'],sing:['carinho']};
const ASK={food:'🍖',fun:'🎾',clean:'🫧',love:'💙'};
export class Life{
  // hooks: say(texto), fx(tipo), ball, bowl() -> comida no pote, eat(), who()
  constructor(kind,actor,save,hooks){
    this.kind=kind;this.a=actor;this.s=save;this.h=hooks;this.t=TRAITS[kind];
    this.act=null;this.queue=[];this.wait=1.5+Math.random()*3;this.ultimos=[];this.ask=null;this.label='olhando em volta';this.cool={};this.time=0;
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
      const out=this.act?.hopped&&this.act.spot.from;this.exit={t:0,from:{x:this.a.x,z:this.a.z},to:out||{x:this.a.x,z:this.a.z},h:this.lift,next:act};this.act=null;this.ask=null;this.a.pula?.(.7);return;
    }
    this.act={sec:6,...act,phase:'go',left:act.sec??6};
    // cada pet usa um canto da cama, para não dormirem um dentro do outro
    if(this.act.sleeping&&!act.spot.id){const i=this.vaga||0;this.act.spot={...act.spot,x:act.spot.x+(i%2?1.02:-1.02),z:act.spot.z-(i>1?2.2:0)}}this.ask=null;this.exit=null;this.label=act.label;
    this.act.onStart?.();
    const sp=this.act.spot,to=sp.from||sp;this.a.go(to.x,to.z);this.t0=this.time;
  }
  stop(){this.act=null;this.ask=null;this.exit=null;this.lift=0;this.a.idle();this.wait=rnd(1,3);this.label='parado'}
  finish(){const a=this.act;a.onEnd?.();if(this.act!==a)return;
    if(a.hopped&&a.spot.from){this.exit={t:0,from:{x:this.a.x,z:this.a.z},to:a.spot.from,h:this.lift,next:null};this.act=null;this.a.idle();this.a.pula?.(.7);return}
    this.stop()}

  // ---- atividades ----
  here(dx=0){return {...nearestFree(this.a.x+dx,this.a.z+rnd(-1,1)),yaw:0}}
  randomSpot(room){return {...nearestFree(ROOMS[room].x+rnd(-4,4),ROOMS[room].z+rnd(-3,3)),yaw:rnd(-1,1)}}
  eat(){return {label:'comendo',spot:SPOTS.pote,perform:'eat',sec:5,onBegin:()=>{if(!this.h.eat()){this.start(this.beg('food'))}},onEnd:()=>this.h.ate()}}
  // peixes e cavalo-marinho procuram o aquário vazio mais perto; pet pequeno prefere a caminha; sem vaga, todos dormem na cama
  sleep(forced){const tem=this.h.camas(),ocupa=o=>[o.act,o.exit?.next,...o.queue].map(a=>a?.sleeping&&a.spot.id),cheios=new Set(this.h.others().flatMap(o=>ocupa(o.life)));
    let spot=SPOTS.cama,label='dormindo';
    if(AQUATICOS.has(this.kind)){const d=q=>Math.hypot(q.x-this.a.x,q.z-this.a.z),q=tem.aquarios.filter(q=>!cheios.has(q.id)).sort((a,b)=>d(a)-d(b))[0];if(q){spot=q;label='dormindo no aquário'}}
    else if(tem.minha&&!cheios.has(tem.minha.id))spot=tem.minha; // a cama da espécie dele
    else if(this.mini&&tem.caminha&&!cheios.has('caminha'))spot=SPOTS.caminha;
    return {label,spot,perform:'sleep',sec:1e9,sleeping:true,hop:true}}
  bath(){return {label:'tomando banho',spot:SPOTS.banheira,hop:true,perform:'bath',sec:6,onBegin:()=>this.h.fx('bubble'),
    onTick:dt=>{this.s.clean=clamp(this.s.clean+dt*8)},onEnd:()=>{this.bond(3);this.h.conta('banho');this.h.say('Limpinho!')}}}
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
      onStart:()=>o.life.recebe(this,'look',14),onBegin:()=>o.life.recebe(this,host,10),onEnd:()=>{joy(id==='implicar'||id==='timido'?1:6)();if(this.perto(o))this.h.laco(o,id)}});
  }
  // o outro pet para o que faz por conta própria e olha para quem chegou
  get livre(){const c=this.act;return !this.emJogo&&!this.exit&&!this.queue.length&&!(c&&(c.player||c.hopped||c.sleeping||c.whole||c.hop||c.quieto||c.carry||c.perform==='eat'))}
  recebe(quem,perform,sec,mais){if(!this.livre)return;const a=this.a;
    this.start({com:quem,label:'com '+quem.h.who(),...mais,spot:{x:a.x,z:a.z,yaw:Math.atan2(quem.a.x-a.x,quem.a.z-a.z)},perform,sec})}
  // carinho demais cansa: o gato reclama, os outros se afastam; com vínculo alto aguentam mais
  carinho(){const gato=this.kind==='cat',d=this.s,lim=(gato?6:d.tr?.includes('timido')?7:d.tr?.includes('carinhoso')?20:13)+d.bond*.06;
    this.pats=(this.pats||[]).filter(t=>this.time-t<9);this.pats.push(this.time);
    if(this.pats.length<=lim||this.has('bravo')||this.has('afasta'))return false;
    this.pats=[];this.queue=this.queue.filter(q=>q.id!=='pet');if(this.act?.id==='pet')this.act=null;
    if(gato){this.request({id:'bravo',...this.manha('bravo')});this.h.say(this.h.who()+': chega de carinho!')}
    else{this.request({id:'afasta',...this.afasta(),ask:'💨'});this.h.say(this.h.who()+' quer um tempinho sozinho')}
    return true}
  // vai para um canto longe de você e dos outros
  afasta(){const q=this.h.player(),gente=[q,...this.h.others().map(o=>o.actor)];let m=null,best=-1;
    for(let i=0;i<8;i++){const p=nearestFree(this.a.x+rnd(-7,7),this.a.z+rnd(-6,6)),d=Math.min(...gente.map(g=>Math.hypot(g.x-p.x,g.z-p.z)));if(d>best){best=d;m=p}}
    return {label:'querendo ficar sozinho',spot:{...m,yaw:rnd(-1,1)},perform:'sit',sec:rnd(7,11)}}
  // você entrou no cômodo em que ele está: levanta a cabeça e reage, de vez em quando
  tutor(){if(!this.livre||this.cool.tutor>this.time||this.act?.phase==='do'&&this.act.ask)return;
    if(Math.random()>.35*gosto(this.s,['carinho'])*(this.s.lv?1.4:.7))return;
    this.cool.tutor=this.time+50;const a=this.a,foge=this.s.tr?.includes('timido')&&!this.s.lv;
    this.start(foge?this.afasta():{label:'viu você chegar',spot:{x:a.x,z:a.z,yaw:0},perform:'greet',sec:3})}
  // outro pet acordado por perto
  vizinho(max){const L=this.h.others().filter(o=>!o.life.sleeping&&!o.life.act?.hopped&&!o.life.exit&&Math.hypot(o.actor.x-this.a.x,o.actor.z-this.a.z)<max);
    if(!L.length)return null; // prefere a companhia de quem já é mais próximo
    let r=Math.random()*L.reduce((n,o)=>n+1+this.h.nivel(o),0);return L.find(o=>(r-=1+this.h.nivel(o))<=0)||L[0]}
  perto(o){return Math.hypot(o.actor.x-this.a.x,o.actor.z-this.a.z)<2.6+(this.a.k+o.actor.k)*1.4}
  // o outro continua nesta mesma atividade, já no lugar?
  juntos(o){const c=o.life.act;return c?.com===this&&c.phase==='do'&&this.perto(o)}
  social(id){const o=this.vizinho(id==='espia'?9:16);if(!o)return null;const a=this.a,dx=a.x-o.actor.x,dz=a.z-o.actor.z,d=Math.hypot(dx,dz)||1;
    if(id==='espia')return {label:'de olho em '+o.nome,spot:{x:a.x,z:a.z,yaw:Math.atan2(-dx,-dz)},perform:'look',sec:rnd(4,7)};
    if(!o.life.livre)return null;const g=1.2+(a.k+o.actor.k)*1.05,p=nearestFree(o.actor.x+dx/d*g,o.actor.z+dz/d*g);
    return {label:'cumprimentando '+o.nome,spot:{...p,yaw:Math.atan2(o.actor.x-p.x,o.actor.z-p.z)},perform:'oi_pet',sec:4,onStart:()=>o.life.recebe(this,'look',12),onBegin:()=>o.life.recebe(this,'oi_pet',4.5),onEnd:()=>{if(this.juntos(o))this.h.laco(o,'cumprimenta')}}}
  // ----- atividades a dois: só contam para a amizade se os dois chegarem ao fim juntos -----
  dupla(id,o){
    if(!o||!o.life.livre||o.life===this)return null;const a=this.a,b=o.actor,eu=this.h.who(),dx=a.x-b.x,dz=a.z-b.z,d=Math.hypot(dx,dz)||1,vao=1.15+(a.k+b.k)*1.05;
    const lado=nearestFree(b.x+dx/d*vao,b.z+dz/d*vao),frente={...lado,yaw:Math.atan2(b.x-lado.x,b.z-lado.z)},fim=(f,l)=>()=>{const s=this.s,q=o.life.s;for(const p of [s,q]){p.fun=clamp(p.fun+f);p.love=clamp(p.love+l)}};
    if(id==='brinca')return {com:o.life,label:'brincando com '+o.nome,spot:frente,perform:'play_pet',sec:6,onStart:()=>o.life.recebe(this,'look',15),onBegin:()=>o.life.recebe(this,'play_pet',6.6,{label:'brincando com '+eu}),onEnd:()=>{if(this.juntos(o)){fim(4,1)();this.h.laco(o,id)}}};
    if(id==='junto')return {label:'fazendo companhia para '+o.nome,spot:frente,perform:'look',sec:6,onEnd:()=>{if(this.perto(o))this.h.laco(o,id)}};
    if(id==='descansa'){ // os dois vão para o tapete e ficam lado a lado
      const t=lugar('tapete',this),p={...nearestFree(t.x-vao/2,t.z),yaw:.25},q={...nearestFree(p.x+vao,p.z),yaw:-.25};if(Math.hypot(p.x-q.x,p.z-q.z)<vao*.7)return null;
      const como=this.h.nivel(o)>=2?'sleep':'sit',espera=()=>{const c=o.life.act;return c?.com===this&&c.phase!=='do'};let extra=0;
      return {com:o.life,label:'descansando com '+o.nome,spot:p,perform:como,sec:13,quieto:true,onStart:()=>o.life.start({com:this,label:'descansando com '+eu,spot:q,perform:como,sec:40,quieto:true}),
        // espera o amigo chegar antes de contar o tempo
        onTick:dt=>{if(espera()&&extra<15){extra+=dt;this.act.left+=dt}},
        onEnd:()=>{if(this.juntos(o)){fim(0,3)();this.h.laco(o,id)}if(o.life.act?.com===this)o.life.act.left=Math.min(o.life.act.left,rnd(1,4))}};
    }
    if(!this.h.bolaLivre())return null;const w=this.h.ball.position;
    if(id==='compartilha')return {com:o.life,label:'pegando a bola para '+o.nome,spot:lugar('bola',this),perform:'look',sec:.8,onEnd:()=>{
      if(this.queue.length||!o.life.livre||!this.h.bolaLivre())return;const n=nearestFree(b.x+dx/d*vao,b.z+dz/d*vao);
      this.start({com:o.life,label:'levando a bola para '+o.nome,carry:true,spot:{...n,yaw:Math.atan2(b.x-n.x,b.z-n.z)},perform:'greet',sec:5,ask:'🎁',onStart:()=>o.life.recebe(this,'look',25),
        onBegin:()=>o.life.recebe(this,'play',5.6,{label:'brincando com a bola de '+eu}),onEnd:()=>{if(this.juntos(o)){fim(4,3)();this.h.laco(o,id)}}})}};
    if(id==='disputa'){const l={...nearestFree(w.x-vao/2,w.z+.4),yaw:Math.PI/2},r={...nearestFree(w.x+vao/2,w.z+.4),yaw:-Math.PI/2};if(Math.hypot(l.x-r.x,l.z-r.z)<vao*.7)return null;const [m,s]=a.x<b.x?[l,r]:[r,l];
      return {com:o.life,label:'disputando a bola com '+o.nome,spot:m,perform:'play',sec:5,ask:'😤',onStart:()=>o.life.start({com:this,label:'disputando a bola com '+eu,spot:s,perform:'play',sec:14}),onEnd:()=>{
        if(!this.juntos(o))return;this.h.laco(o,id);const g=Math.random()<.5?[this,o.life]:[o.life,this],z=q=>({x:q.a.x,z:q.a.z,yaw:0});
        for(const q of [this,o.life])if(q.queue.length)return; // sem mágoa: um comemora, o outro só observa
        g[0].start({label:'ficou com a bola!',spot:z(g[0]),perform:'love',sec:2.5});g[1].start({label:'deixou a bola para '+g[0].h.who(),spot:z(g[1]),perform:'look',sec:3})}}}
    return null;
  }
  // um pet doente ganha companhia, mesmo dormindo ou descansando
  consola(){const o=this.h.others().filter(o=>o.life.s.sick&&!o.life.act?.hopped&&!o.life.exit&&o.life.act?.phase!=='go')[0];if(!o)return null;const a=this.a,b=o.actor,dx=a.x-b.x,dz=a.z-b.z,d=Math.hypot(dx,dz)||1,v=1.1+(a.k+b.k)*1.05,p=nearestFree(b.x+dx/d*v,b.z+dz/d*v);
    return {label:'cuidando de '+o.nome,spot:{...p,yaw:Math.atan2(b.x-p.x,b.z-p.z)},perform:'sit',sec:8,ask:'💗',onStart:()=>o.life.recebe(this,'look',16),onEnd:()=>{if(this.perto(o)){o.life.s.love=clamp(o.life.s.love+4);this.h.laco(o,'consola')}}}}
  habito(id){const x=HABITOS[this.kind]?.find(q=>q.id===id);return x&&fazHabito(this,x)}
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
    if(this.emJogo){this.wait=.5;return} // no meio de um minijogo quem manda é o jogo
    const s=this.s,t=this.t,list=[];
    const outros=this.h.others(),fazendo=new Set(outros.map(o=>o.life.act?.auto));
    // com uma necessidade no vermelho, o lazer perde força
    const aperto=Math.min(s.food,s.energy,s.fun,s.clean,s.love)<20?.4:1,fase=stageOf(s.born),bebe=fase.size<.8;
    const add=(id,w,cd,make,tipo=TIPO[id])=>{if(!(w>0)||this.cool[id]>this.time)return;
      if(tipo){w*=gosto(s,tipo)*animo(s,tipo)*aperto;
        if(bebe)w*=tipo.includes('energia')?1.4:tipo.includes('calma')?1.3:1;
        const n=this.ultimos.lastIndexOf(id);if(n>=0)w*=[.7,.45,.25,.06][n-(this.ultimos.length-4)]??1; // o que acabou de fazer fica sem graça
        if(fazendo.has(id))w*=.2} // e não imita o que outro pet já está fazendo
      list.push({id,w,cd,make})};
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
    add('quirk',t.quirk[0]==='fetch'&&!this.h.bolaLivre()?0:t.quirk[1]*.8,18,()=>this.quirk(t.quirk[0]),QUIRK[t.quirk[0]]);
    add('walk',2,8,()=>this.quirk('explore'));
    // ----- vida própria: hábitos da espécie, objetos da casa, cochilos e os outros pets -----
    for(const x of HABITOS[this.kind]||[])add('h_'+x.id,x.w,x.cd,()=>fazHabito(this,x),x.tipo);
    add('objeto',1.6,25,()=>{const c=curiosidade(this);return {...c,perform:c.perform||'look',sec:rnd(4,7)}});
    // eventos espontâneos: achar um presente e ensaiar um truque sozinho
    if(this.h.evento('presente'))add('ev_presente',1.6,300,()=>({label:'farejando alguma coisa',spot:lugar('canto',this),perform:'look',sec:2.5,onEnd:()=>{if(this.queue.length)return;const q=this.h.player();
      this.start({label:'achou um presente para você!',spot:{...nearestFree(q.x+rnd(-1.5,1.5),q.z-.5),yaw:0},perform:'greet',sec:4,ask:'🎁',onBegin:()=>this.h.presente(this.a.x,this.a.z+1)})}}),['carinho']);
    if(this.h.evento('ensaia'))add('ev_ensaia',1.4,300,()=>({label:'ensaiando um truque sozinho',spot:this.here(rnd(-2,2)),perform:'gira',whole:this.kind==='cat',sec:this.kind==='cat'?14:3,onEnd:()=>this.h.ensaiou()}),['energia','objeto']);
    for(const [id,w,cd,faz,tipo] of vontades(this))add(id,w,cd,faz,tipo);
    add('cochilo',s.energy<75?1.3:.3,90,()=>({label:'cochilando no tapete',spot:lugar('tapete',this),perform:'sleep',sec:rnd(12,20),quieto:true}));
    const sei=aprendidos(s);if(sei.length)add('truque',.8,120,()=>{const q=pick(sei);return {label:'mostrando que sabe '+q.n.toLowerCase(),spot:lugar('tutor',this),perform:q.faz,sec:q.sec,whole:q.whole}});
    add('sozinho',.35,120,()=>this.afasta());
    const solto=this.h.bolaLivre();
    if(outros.length){add('espia',1,45,()=>this.social('espia'));if(this.kind!=='cat')add('cumprimenta',1.1,60,()=>this.social('cumprimenta'));
      // o que fazem juntos muda com a amizade: [desconhecidos, conhecidos, amigos, melhores amigos]
      const o=this.vizinho(18);if(o&&o.life.livre){const n=this.h.nivel(o),du=(id,p,cd)=>add(id,p[n],cd,()=>this.dupla(id,o));
        du('brinca',s.energy>35?[.4,.9,1.5,1.8]:[0,0,.3,.4],55);du('descansa',[0,.5,1,1.5],80);du('junto',[0,0,.4,1.3],70);if(solto){du('compartilha',[0,.2,.9,1.3],110);du('disputa',s.energy>35?[.2,.7,.45,.2]:[0,0,0,0],110)}}
      if(outros.some(o=>o.life.s.sick)&&!s.sick)add('consola',2.4,75,()=>this.consola())}
    add('convite',s.lv>=1?.5:0,110,()=>{const b=s.fun<s.love;return {label:b?'te chamando para brincar':'querendo sua atenção',spot:lugar('tutor',this),perform:'ask',sec:10,ask:b?'🎾':'💙',need:b?'fun':'love'}});
    const bp=this.h.ball.position,solta=this.h.bolaLivre();
    if(solta&&s.energy>35)add('chuta',1.1,60,()=>({label:'brincando com a bola',spot:lugar('bola',this),perform:'play',sec:4,onBegin:()=>this.h.chuta(this.a)}));
    add('confere',.6,70,()=>{let n=3;const passo=()=>{const c=curiosidade(this);return {label:'conferindo se está tudo no lugar',spot:c.spot,perform:'look',sec:rnd(1.5,3),onEnd:()=>{if(--n>0&&!this.queue.length)this.start(passo())}}};return passo()});
    if(solta&&Math.hypot(bp.x+3.5,bp.z-6.5)>3)add('guarda_bola',1,80,()=>({label:'foi buscar a bola',spot:lugar('bola',this),perform:'look',sec:.8,onEnd:()=>{if(!this.queue.length&&this.h.bolaLivre())this.start({label:'guardando a bola no lugar',spot:{...nearestFree(-3.5,6),yaw:0},carry:true,perform:'look',sec:2})}}));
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
      add('gift',1.5,120,()=>({label:'trazendo a bola de presente',spot:near(),carry:true,perform:'ask',sec:10,ask:'🎁',need:'love'}));
    }
    if(s.lv>=4)add('special',2,90,()=>this.special(near()));
    add('rest',2.5,8,()=>{const p=pick(t.idle);return {label:t.nomes?.[p]||'descansando',spot:this.here(rnd(-2,2)),perform:p,...(this.kind==='cat'?{whole:true,sec:30}:{sec:rnd(5,10)})}});
    // sorteia pelo peso; se a escolha não for possível agora ou o lugar estiver ocupado, tenta outra
    while(list.length){
      let r=Math.random()*list.reduce((n,x)=>n+x.w,0),i=list.findIndex(x=>(r-=x.w)<=0);if(i<0)i=list.length-1;
      const [x]=list.splice(i,1),m=x.make();if(!m)continue;
      if(x.id!=='sleep'&&!m.data&&!m.casa&&this.ocupado(m.spot)){const q=nearestFree(m.spot.x+rnd(-2,2),m.spot.z+rnd(-2,2));if(this.ocupado(q))continue;m.spot={...m.spot,x:q.x,z:q.z}}
      this.cool[x.id]=this.time+x.cd;this.ultimos.push(x.id);if(this.ultimos.length>4)this.ultimos.shift();
      m.auto=x.id;return this.start(m);
    }
    this.wait=2;
  }
  ocupado(p){return this.h.others().some(o=>{const c=o.life.act,q=c?.phase==='go'?c.spot:o.actor;return Math.hypot(q.x-p.x,q.z-p.z)<.7+(this.a.k+o.actor.k)*.75})}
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
      // travou no caminho: refaz a rota uma vez; se não der, faz ali mesmo (pedido do jogador) ou desiste (vontade própria)
      if(Math.hypot(a.x-(c.px??1e9),a.z-(c.pz??1e9))>.2){c.px=a.x;c.pz=a.z;c.sem=0}
      else if(!a.arrived&&(c.sem+=dt)>(this.kind==='cat'?5:3)){c.sem=0;
        if(!c.refez){c.refez=true;const to=c.spot.from||c.spot;a.go(to.x,to.z)}
        else if(!c.player&&!c.sleeping&&!c.need)return this.stop();
        else this.t0=-1e9}
      if(a.arrived||this.time-this.t0>60){
        if(c.hop){c.phase='hop';c.k=0;c.from={x:a.x,z:a.z};a.idle();a.pula?.(.8)}else{c.phase='face';c.f=0;a.face(c.spot.yaw)}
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
