// Comportamento do gato: máquina de estados, fila de passos com prioridade, locomoção e autonomia.
import * as THREE from 'three';
import {CatAnimator} from './cat-anim.js';

export const PRIO={auto:1,need:2,react:3,player:4};
const GAIT={ // clipe e velocidade (u/s) medida nas patas; mover nessa velocidade evita deslizamento
  walk:['004',.61,'walk'],slow:['005',.28,'walk'],curious:['006',.39,'walk'],sneak:['007',.21,'walk'],
  run:['008',2.79,'run'],sprint:['009',6.13,'run'],chase:['051',2.67,'run'],follow:['062',.96,'walk'],
  human:['061',.45,'walk'],social:['094',.27,'walk'],stalk:['055',.14,'walk'],tag:['098',3.3,'run']
};
const IDLE={stand:'001',sit:'002',lie:'003',curl:'027',sleep:'030'};
const KIND={stand:'stand',sit:'sit',lie:'lie',curl:'lie',sleep:'sleep'};
const STATE={stand:'IDLE_STANDING',sit:'IDLE_SITTING',lie:'IDLE_LYING',curl:'RESTING',sleep:'SLEEPING'};
// postura: transições diretas [clipe, reverso]
const GRAPH={
  stand:{sit:['105'],lie:['106'],sleep:['029']},
  sit:{stand:['104'],lie:['108']},
  lie:{curl:['116'],sit:['109'],stand:['107']},
  curl:{lie:['116',true],sleep:['115']},
  sleep:{stand:['114'],curl:[null]}
};
const rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

export class CatPet{
  constructor(object,animations,opts={}){
    this.object=object;this.anim=new CatAnimator(object,animations);this.anim.captureRest();
    this.area={x:0,z:0,rx:1.8,rz:1.3,...opts.area};this.obstacles=opts.obstacles||[];this.points=opts.points||[];
    this.autonomy=opts.autonomy??true;this.needs=opts.needs||(()=>({energy:80,fun:60}));
    this.posture='stand';this.state='IDLE_STANDING';this.label='parado';this.queue=[];this.step=null;this.prio=0;
    this.speed=0;this.rest=2;this.layerT=3;this.cool={};this.last='';this.perch=null;this.history=[];this.time=0;this.floor=0;
    this._idle(0);
  }
  get heading(){return Math.atan2(2*(this.object.quaternion.w*this.object.quaternion.y+this.object.quaternion.x*this.object.quaternion.z),1-2*(this.object.quaternion.y**2+this.object.quaternion.x**2))}
  set heading(h){this.object.quaternion.setFromAxisAngle(new THREE.Vector3(0,1,0),h)}
  get busy(){return !!this.step||this.queue.length>0}

  _idle(fade=.25){
    let k=IDLE[this.posture];if(!this.anim.has(k))k='001';
    this.anim.play(k,{fade,kind:KIND[this.posture],loop:true});
    this.state=STATE[this.posture];this.speed=0;
  }
  // Pede um comportamento. Menor prioridade que o atual é recusado; passos atômicos terminam antes.
  do(label,steps,prio=PRIO.auto){
    if(this.busy&&prio<this.prio)return false;
    // passos 'keep' (ex.: a aterrissagem de um salto) não podem ser descartados
    const keep=this.step?.then?[this.step.then]:[];
    // em cima de um móvel ou dentro da caixa: primeiro desce
    const down=this.perch&&!steps.some(s=>s&&s.off)?this.perch():[];
    this.queue=[...keep,...down,...steps.filter(Boolean)];this.prio=prio;this.label=label;
    this.history.push(label);if(this.history.length>60)this.history.shift();
    if(!this.step||!this.step.atomic){this.step=null;this.anim.clearLayers();this._next()}
    return true;
  }
  stop(prio=PRIO.player){return this.do('parar',[{t:'posture',to:this.posture==='sleep'?'stand':this.posture}],prio)}
  _next(){
    const s=this.step=this.queue.shift()||null;
    if(!s){this.prio=0;this.label='parado';this._idle();this.rest=rand(2.5,7);return}
    this['_'+s.t](s);
  }
  _done(s){if(this.step===s){this.step=null;this._next()}}

  // ---- passos ----
  _posture(s){
    if(this.posture===s.to)return this._done(s);
    // busca em largura no grafo de posturas, usando só clipes existentes
    const seen=new Set([this.posture]),q=[[this.posture,[]]];let path;
    while(q.length&&!path){const [p,way]=q.shift();
      for(const [n,[clip,rev]] of Object.entries(GRAPH[p])){
        if(seen.has(n))continue;
        let c=clip;
        if(p==='sleep'&&n==='stand'&&!this.anim.has('114'))c='032'; // v4 não tem 114
        if(c&&!this.anim.has(c)){if(p!=='curl'&&n!=='curl')continue;c=null} // v4 sem 115/116: mistura
        const w=[...way,{t:'edge',from:p,to:n,c,rev,atomic:true}];
        if(n===s.to){path=w;break}seen.add(n);q.push([n,w]);
      }
    }
    if(!path){this.anim.errors.push(`sem caminho ${this.posture}>${s.to}`);this.posture=s.to;return this._done(s)}
    this.queue.unshift(...path);this.step=null;this._next();
  }
  _edge(s){
    this.state=s.from==='sleep'?'WAKING':this.state;
    const end=()=>{this.posture=s.to;this.state=STATE[s.to];this._done(s)};
    if(!s.c){this.anim.play(IDLE[s.to],{fade:.8,kind:KIND[s.to],loop:true});s.left=.8;s.end=end;return}
    this.anim.play(s.c,{fade:.12,reverse:s.rev,loop:false,onDone:end,kind:KIND[s.to]});
  }
  _clip(s){ // uma vez; exige a postura indicada (passo 'posture' antes)
    this.state=s.state||'INTERACTING';s.atomic=s.atomic??!!this.anim.meta(s.k)[2];
    this.anim.play(s.k,{fade:s.fade??.25,speed:s.speed??1,loop:false,kind:s.kind||KIND[this.posture],
      onDone:()=>{if(s.ends)this.posture=s.ends;this._done(s)}});
  }
  _hold(s){ // loop por N segundos
    this.state=s.state||STATE[this.posture];s.left=s.sec;
    this.anim.play(s.k&&this.anim.has(s.k)?s.k:IDLE[this.posture],{fade:s.fade??.3,loop:true,kind:s.kind||KIND[this.posture]});
  }
  _move(s){
    this.state=s.state||(s.gait==='follow'?'FOLLOWING':s.gait==='run'||s.gait==='chase'?'RUNNING':s.gait==='sprint'?'SPRINTING':'WALKING');
    const [k,,kind]=GAIT[s.gait||'walk'];s.left=s.timeout||25;
    this.speed=Math.min(this.speed,GAIT[s.gait||'walk'][1]);
    this.anim.play(k,{fade:.3,loop:true,kind,speed:.3});
  }
  _face(s){
    const p=this.object.position,d=wrap(Math.atan2(s.x-p.x,s.z-p.z)-this.heading);
    if(Math.abs(d)<.15)return this._done(s);
    // giros grandes usam os clipes de giro (110: 180°, 012: 90° à esquerda); o resto é ajustado andando
    const turn=!s.used&&this.posture==='stand'&&(Math.abs(d)>2.6?'110':d>1.35?'012':null);
    if(turn&&this.anim.has(turn)){s.used=true;this.queue.unshift({t:'clip',k:turn,state:'TURNING',atomic:true,fade:.15},s);this.step=null;return this._next()}
    this.state='TURNING';s.target=this.heading+d;s.left=6;
    this.anim.play('005',{fade:.25,loop:true,kind:'walk',speed:1});
  }
  _call(s){s.fn();this._done(s)}
  // encosta no ponto exato, já virado para o alvo (arranhador, móvel, caixa)
  _align(s){this.state='WALKING';s.left=4;this.anim.play('005',{fade:.25,loop:true,kind:'walk'})}
  // salto ou escalada que termina exatamente em s.to; a diferença para o movimento do clipe entra nas janelas sxz e sy
  _leap(s){
    const o=this.object,a=this.anim,clip=a.byKey.get(s.k);s.atomic=true;this.state='JUMPING';
    if(s.on)this.perch=s.on;if(s.off)this.perch=null;
    a.play(s.k,{fade:.15,loop:false,kind:KIND[this.posture],onDone:()=>{o.position.set(s.to.x,s.to.y,s.to.z);if(s.ends)this.posture=s.ends;this._done(s)}});
    const p=o.position.clone(),q=o.quaternion.clone();
    if(a.meta(s.k)[2]===2)a._applyRoot(clip,clip.duration);
    s.d=new THREE.Vector3(s.to.x,s.to.y,s.to.z).sub(o.position);o.position.copy(p);o.quaternion.copy(q);o.updateMatrixWorld(true);
    s.kx=s.ky=0;s.act=a.current.action;s.dur=clip.duration;
  }
  // o jogador chamou: encurta as pausas, sem cortar saltos
  hurry(){this.queue=this.queue.filter(s=>!s.opt);if(this.step?.t==='hold')this.step.left=Math.min(this.step.left,.4)}

  _turn(target,rate,dt){const d=wrap(target-this.heading);this.heading=this.heading+Math.sign(d)*Math.min(Math.abs(d),rate*dt);return Math.abs(d)}
  _collide(){
    const p=this.object.position,a=this.area;
    const ex=(p.x-a.x)/a.rx,ez=(p.z-a.z)/a.rz,d=Math.hypot(ex,ez);let hit=false;
    if(d>1){p.x=a.x+(p.x-a.x)/d;p.z=a.z+(p.z-a.z)/d;hit=true}
    for(const o of this.obstacles){const dx=p.x-o.x,dz=p.z-o.z,r=Math.hypot(dx,dz)||1e-3;if(r<o.r){p.x=o.x+dx/r*o.r;p.z=o.z+dz/r*o.r;hit=true}}
    return hit;
  }

  update(dt){
    this.time+=dt;const s=this.step,p=this.object.position;
    if(s){
      if(s.t==='move'){
        const goal=typeof s.to==='function'?s.to():s.to,dx=goal.x-p.x,dz=goal.z-p.z,dist=Math.hypot(dx,dz);
        const [, nominal]=GAIT[s.gait||'walk'],arrive=s.stop??.3;
        const off=this._turn(Math.atan2(dx,dz),s.gait==='run'||s.gait==='sprint'||s.gait==='chase'?4.5:2.2,dt);
        // curva fechada ou chegada: reduz a velocidade, e o ciclo das patas acompanha
        const want=nominal*(off>1.2?.3:off>.6?.6:1)*Math.min(1,.35+(dist-arrive));
        this.speed+=Math.sign(want-this.speed)*Math.min(Math.abs(want-this.speed),Math.max(1,nominal*2)*dt);
        this.anim.setSpeed(Math.max(.05,this.speed/nominal));
        const h=this.heading;p.x+=Math.sin(h)*this.speed*dt;p.z+=Math.cos(h)*this.speed*dt;
        const hit=this._collide();s.blocked=hit?(s.blocked||0)+dt:0;
        if(dist<=arrive||s.blocked>1.2||(s.left-=dt)<=0)this._done(s);
      }else if(s.t==='align'){
        const dx=s.x-p.x,dz=s.z-p.z,d=Math.hypot(dx,dz),m=Math.min(d,.9*dt),off=this._turn(s.yaw,2.4,dt);
        if(d>1e-4){p.x+=dx/d*m;p.z+=dz/d*m}
        if((d<.02&&off<.03)||(s.left-=dt)<=0){p.x=s.x;p.z=s.z;this._done(s)}
      }else if(s.t==='leap'){
        const w=([a,b])=>{const v=Math.max(0,Math.min(1,(s.act.time/s.dur-a)/(b-a)));return v*v*(3-2*v)},x=w(s.sxz),y=w(s.sy),hump=v=>Math.sin(Math.PI*v)*(s.hump||0);
        p.x+=s.d.x*(x-s.kx);p.z+=s.d.z*(x-s.kx);p.y+=s.d.y*(y-s.ky)+hump(x)-hump(s.kx);s.kx=x;s.ky=y;
      }else if(s.t==='face'){
        if(this._turn(s.target,1.8,dt)<.05||(s.left-=dt)<=0)this._done(s);
      }else if(s.left!==undefined){
        s.left-=dt;if(s.left<=0){s.end?s.end():this._done(s)}
      }
    }else if(this.autonomy&&(this.rest-=dt)<=0)this.decide();
    this._layers(dt);
    this.anim.update(dt);
  }

  _layers(dt){
    if((this.layerT-=dt)>0)return;this.layerT=rand(1.5,4.5);
    const kind=this.anim.current?.kind;
    const pool={stand:['S04','S05','S06','S08','S04','S05','S01','S02','S02','S03','S09','S11','S12'],sit:['S04','S05','S06','S07','S01','S09','S12'],lie:['S04','S05','S06','S01','S09'],walk:['S04','S05','S06','S01','S02','S03'],run:['S04','S05','S02'],sleep:['S13','S01']}[kind]||[];
    if(kind==='sleep'&&Math.random()<.65)return;
    if(pool.length&&(!this.step||this.step.t!=='clip'))this.anim.addLayer(pick(pool),{seconds:rand(2,6)});
  }

  // ---- comportamentos compostos ----
  randomPoint(min=.8){
    const a=this.area,p=this.object.position;
    for(let i=0;i<30;i++){const an=Math.random()*6.283,r=Math.sqrt(Math.random());
      const q={x:a.x+Math.cos(an)*r*a.rx,z:a.z+Math.sin(an)*r*a.rz};
      if(Math.hypot(q.x-p.x,q.z-p.z)>=Math.min(min,a.rx)&&!this.obstacles.some(o=>Math.hypot(q.x-o.x,q.z-o.z)<o.r+.2))return q}
    return {x:a.x,z:a.z};
  }
  stand(){return {t:'posture',to:'stand'}}
  // salto + aterrissagem são inseparáveis: interromper o salto mantém a aterrissagem
  jump(){const land={t:'clip',k:'011',state:'LANDING',atomic:true,fade:0};
    return [{t:'clip',k:'010',state:'JUMPING',atomic:true,fade:.15,then:land},land]}
  seq(name,g){
    const st=this.stand(),to=x=>({t:'posture',to:x}),clip=(k,state,extra)=>({t:'clip',k,state,...extra}),hold=(sec,k,state)=>({t:'hold',sec,k,state});
    const face=()=>({t:'face',x:this.object.position.x,z:this.object.position.z+9});
    switch(name){
      case 'observar':return [st,Math.random()<.4?hold(4,'033'):hold(rand(1,2)),clip(pick(['035','036','037','042','044','075','039','040','045','113']),'EXPLORING'),Math.random()<.4&&clip(pick(['039','040','113']),'EXPLORING')];
      case 'sentar':return [to('sit'),pick([()=>hold(rand(5,11)),()=>hold(rand(6,10),'024'),()=>hold(rand(6,10),'023')])(),Math.random()<.5&&clip(pick(['034','035','036','041','042']),'IDLE_SITTING'),hold(rand(2,4))];
      case 'deitar':return [Math.random()<.4&&to('sit'),to('lie'),{t:'hold',sec:rand(6,12),k:pick([null,'025','026','028','103']),fade:.6},hold(1.2),...(Math.random()<.5?[Math.random()<.4&&to('sit'),st,clip(pick(['047','052']),'PLAYING')]:[])];
      case 'enrolar':return [to('curl'),{t:'hold',sec:rand(8,14),k:pick([null,'030A']),fade:.6,state:'RESTING'}];
      case 'dormir':return [to('sleep'),hold(rand(20,35),null,'SLEEPING'),clip('031','SLEEPING',{kind:'sleep',atomic:false}),hold(rand(10,20),null,'SLEEPING'),to('stand'),clip('020','GROOMING')];
      case 'limpar':{const k=pick(['013','014','016','019']);return k==='019'?[st,clip(k,'GROOMING')]:[to('sit'),clip(k,'GROOMING'),Math.random()<.5&&clip(pick(['015','017','018','022']),'GROOMING'),hold(2)]}
      case 'espreguicar':return [st,clip(pick(['020','021','070']),'RESTING')];
      case 'amassar':return [st,hold(rand(3,6),'046','RESTING')];
      case 'passear':return [st,{t:'move',to:this.randomPoint(),gait:pick(['walk','walk','slow','curious'])},hold(rand(.8,2)),Math.random()<.5&&clip(pick(['035','036','043']),'EXPLORING')];
      case 'investigar':{const o=this.points.length?pick(this.points):null;if(!o)return this.seq('farejar');
        const near=()=>{const p=this.object.position,dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz)||1;return {x:o.x+dx/d*(o.reach||1.7),z:o.z+dz/d*(o.reach||1.7)}};
        const goal=near();
        return [st,{t:'move',to:goal,gait:'curious',state:'EXPLORING',stop:.2},{t:'face',x:o.x,z:o.z},clip('084','EXPLORING'),clip(pick(['085','086','087']),'EXPLORING'),hold(1.2)]}
      case 'cheirar':return [st,clip('084','EXPLORING'),clip(pick(['043','085','087']),'EXPLORING'),hold(1.2)];
      case 'farejar':return [st,{t:'move',to:this.randomPoint(.6),gait:'curious',state:'EXPLORING'},clip('043','EXPLORING'),hold(1)];
      case 'brincar':if(Math.random()<.45)return pick([()=>[to('lie'),{t:'hold',sec:4,k:'053',fade:.5,state:'PLAYING'},hold(.8),st,clip('080','PLAYING')],()=>[st,clip('111','PLAYING'),clip('045','PLAYING'),clip('049','PLAYING')]])();return [st,hold(2,'048','PLAYING'),clip('049','PLAYING'),clip('050','PLAYING'),Math.random()<.5&&clip('054','PLAYING'),hold(1.5)];
      case 'cacar':return [st,{t:'move',to:this._ahead(.5),gait:'stalk',state:'PLAYING',stop:.05,timeout:3.4},hold(2.5,'056','PLAYING'),hold(1.6,'057','PLAYING'),clip('058','PLAYING'),clip('059','PLAYING'),hold(1)];
      case 'correr':return [st,{t:'move',to:this.randomPoint(2),gait:'run'},{t:'move',to:this.randomPoint(2),gait:'walk'},hold(1)];
      case 'pular':return [st,...this.jump()];
      // reações do jogo
      case 'oi':return [st,face(),...pick([['083','042'],['065'],['060','065'],['060','083'],['080','066']]).map(k=>clip(k,'INTERACTING'))];
      case 'miar':return [st,face(),{t:'call',fn:()=>this.anim.addLayer('S10',{seconds:1.4})},clip(pick(['042','066','066']),'INTERACTING'),{t:'hold',sec:.8},...(Math.random()<.35?[to('sit'),clip('067','INTERACTING')]:[])];
      case 'carinho':if(Math.random()<.7)return pick([()=>[to('sit'),hold(4,'069','INTERACTING')],()=>[st,face(),clip('064','INTERACTING')],()=>[st,face(),hold(3.2,'063','INTERACTING')]])();return [st,face(),hold(3.5,'081','INTERACTING'),clip('041','INTERACTING')];
      case 'comer':return [st,face(),clip('038','INTERACTING'),clip('043','INTERACTING')];
      case 'banho':return [st,clip('019','GROOMING'),hold(.6)];
      case 'escovar':return [to('sit'),clip(pick(['013','014']),'GROOMING')];
      case 'susto':return [st,clip(pick(['072','078']),'REACTING',{atomic:true}),clip('074','REACTING')];
      case 'medo':return [st,clip('073','REACTING'),clip('077','REACTING')];
      case 'alegria':return [st,clip('080','REACTING')];
      case 'acordar':return [to('stand'),face(),clip('020','WAKING')];
      case 'sono':return [this.posture!=='sleep'&&Math.random()<.5&&to('curl'),to('sleep'),hold(rand(14,30),null,'SLEEPING'),clip('031','SLEEPING',{kind:'sleep',atomic:false})];
      // com o jogador
      case 'rocar':return [st,face(),clip('060','INTERACTING'),{t:'move',to:this._ahead(.7),gait:'human',stop:.1,timeout:2},hold(6.4,'063','INTERACTING'),clip('064','INTERACTING'),hold(3,'081','INTERACTING')];
      case 'barriga':return [st,face(),clip('068','INTERACTING'),clip('068','INTERACTING'),clip('065','INTERACTING')];
      case 'patinha':return [to('sit'),clip('067','INTERACTING'),hold(1.5),clip('067','INTERACTING')];
      case 'pertinho':return [st,face(),clip('071','INTERACTING',{ends:'sit'}),hold(4,'069','INTERACTING'),hold(rand(4,8),'024')];
      case 'bravo':return [st,clip(pick(['082','076']),'REACTING'),clip(pick(['082','113']),'REACTING')];
      case 'duvida':return [st,face(),clip('079','REACTING')];
      case 'louco':return [st,clip(pick(['072','078']),'REACTING',{atomic:true}),clip('074','REACTING'),...['sprint','chase','sprint','run'].map(gait=>({t:'call',fn:()=>this.queue.unshift({t:'move',to:this.randomPoint(3),gait,timeout:5,stop:.5})})),clip('080','REACTING')];
      // móveis: g={x,z,y,out:{x,z}} no espaço local
      case 'arranhar':return [st,this._to(g),clip('093','INTERACTING'),clip('093','INTERACTING'),clip(pick(['085','113','020']),'INTERACTING')];
      case 'torre':{const down=()=>[st,{t:'face',...g.out},{t:'leap',k:'092',to:{...g.out,y:0},sxz:[0,.35],sy:[.1,.9],off:1}];
        return [st,this._to(g),{t:'leap',k:'091',to:{x:g.x,y:g.y,z:g.z},sxz:[.72,.98],sy:[.1,.85],on:down},...this._top(g),...down()]}
      case 'movel':{const land={t:'leap',k:'011',to:{...g.out,y:0},sxz:[0,1],sy:[0,1]},
        down=()=>[st,{t:'face',...g.out},{t:'leap',k:'010',to:{...g.out,y:.35},sxz:[.3,.85],sy:[.5,1],off:1,then:land},land];
        return [st,this._to(g),{t:'leap',k:'090',to:{x:g.x,y:g.y,z:g.z},sxz:[.36,.72],sy:[.3,.62],on:down},...this._top(g),...down()]}
      case 'caixa':{const down=()=>[to('sit'),{t:'leap',k:'089',to:{...g.out,y:0},sxz:[.3,.68],sy:[0,1],hump:.35,off:1,ends:'stand'}];
        return [st,this._to(g),...pick([['084'],['084','086'],['087']]).map(k=>clip(k,'EXPLORING')),{t:'leap',k:'088',to:{x:g.x,y:0,z:g.z},sxz:[.34,.7],sy:[0,1],hump:.35,on:down,ends:'sit'},
          {...hold(rand(4,8),pick([null,'023','024'])),opt:1},{...clip(pick(['035','036','041'])),opt:1},{...hold(rand(2,5)),opt:1},...down()]}
      // com outro pet: g={pos(),gap}
      case 'amizade':return [...this._near(g),clip('095','INTERACTING'),clip('096','INTERACTING'),...pick([()=>[to('lie'),hold(6,'103')],()=>[clip('097','PLAYING')],()=>[clip('064','INTERACTING')]])()];
      case 'pega':return [...this._near(g),clip('097','PLAYING'),...['tag','tag'].map(gait=>({t:'call',fn:()=>this.queue.unshift({t:'move',to:this.randomPoint(2.5),gait,timeout:4,stop:.5})})),{t:'call',fn:()=>this.queue.unshift({t:'face',...g.pos()})},clip('097','PLAYING')];
      case 'implicar':return [...this._near(g),clip('100','REACTING'),clip('101','REACTING'),clip('112','REACTING'),clip(pick(['082','076']),'REACTING'),clip('102','REACTING'),{t:'move',to:this.randomPoint(2.5),gait:'walk',timeout:8}];
      case 'timido':return [...this._near(g),clip(pick(['073','077']),'REACTING'),clip('099','INTERACTING'),clip('102','REACTING'),{t:'move',to:this.randomPoint(2.5),gait:'sneak',timeout:6}];
    }
    return [];
  }
  _ahead(d){const p=this.object.position,h=this.heading;return {x:p.x+Math.sin(h)*d,z:p.z+Math.cos(h)*d}}
  _to(g){return {t:'align',...g.out,yaw:Math.atan2(g.x-g.out.x,g.z-g.out.z)}}
  _top(g){const h=(sec,k)=>({t:'hold',sec,k,fade:.5,opt:1});
    return [{t:'face',...g.out,opt:1},{t:'clip',k:pick(['044','036','074']),opt:1},...pick([
      ()=>[{t:'posture',to:'sit',opt:1},h(rand(4,9),pick([null,'024','023']))],
      ()=>[{t:'posture',to:'sit',opt:1},{t:'posture',to:'lie',opt:1},h(rand(6,11),pick([null,'026','103']))]])()]}
  // chega devagar até a distância do focinho e encara o outro
  _near(g){return [this.stand(),{t:'face',...g.pos()},{t:'move',gait:'social',stop:.12,timeout:3.5,to:()=>{const q=g.pos(),p=this.object.position,dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz)||1;return d<g.gap?{x:p.x,z:p.z}:{x:q.x+dx/d*g.gap,z:q.z+dz/d*g.gap}}},{t:'call',fn:()=>this.queue.unshift({t:'face',...g.pos()})}]}
  goTo(x,z,gait='walk',prio=PRIO.player){return this.do('ir ('+gait+')',[this.stand(),{t:'move',to:{x,z},gait,stop:.25}],prio)}
  playClip(k,prio=PRIO.player){
    if(!this.anim.has(k))return false;
    const from=k==='011'?'stand':this.anim.postureOf(k),ends=k==='010'?'stand':this.anim.postureOf(k,true),loop=!!this.anim.meta(k)[1];
    const clip={t:'clip',k,state:'INTERACTING',ends,kind:{curl:'lie'}[from]||from};
    const steps=[{t:'posture',to:from},loop?{t:'hold',sec:8,k,state:'INTERACTING'}:clip];
    if(k==='010')steps.splice(1,1,...this.jump());
    return this.do(this.anim.name(k),steps,prio);
  }
  run(name,prio=PRIO.player,g){return this.do(name,this.seq(name,g),prio)}

  // Decisão ponderada: necessidades e postura mudam os pesos; recarga e anti-repetição evitam ciclos.
  decide(){
    const {energy,fun}=this.needs(),tired=energy<30,bored=fun<40,p=this.posture;
    const table=[['observar',3,4],['sentar',p==='sit'?1:2,15],['deitar',tired?4:1.2,30],['enrolar',tired?2:.6,60],['dormir',tired?6:.35,90],
      ['limpar',1.6,25],['espreguicar',.7,30],['amassar',.6,45],['passear',4,3],['investigar',this.points.length?3:0,20],['farejar',1.5,15],
      ['brincar',tired?0:bored?3:1,30],['cacar',tired?0:bored?2:.5,60],['pular',tired?0:.25,60],['correr',this.area.rx>5&&!tired?.6:0,30]];
    const open=table.filter(([n,w])=>w>0&&n!==this.last&&!(this.cool[n]>this.time));
    let r=Math.random()*open.reduce((s,x)=>s+x[1],0);
    for(const [n,w,cd] of open)if((r-=w)<=0){this.cool[n]=this.time+cd*rand(.7,1.4);this.last=n;return this.run(n,PRIO.auto)}
    this.rest=2;
  }
  info(){
    const a=this.anim,p=this.object.position;
    return {estado:this.state,comportamento:this.label,postura:this.posture,animacao:a.base,camadas:a.layerNames.join(', ')||'-',
      velocidade:this.speed.toFixed(2)+' u/s',posicao:`${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)}`,rotacao:(this.heading*180/Math.PI).toFixed(0)+'°',
      mixer:`${a.weights.size} base + ${a.layers.size} camadas`,transicao:a.transition,erros:a.errors.slice(-3).join('; ')||'nenhum'};
  }
}
