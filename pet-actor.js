import * as THREE from 'three';
import {CatPet,PRIO} from './cat-brain.js';
import {findPath,isFree,nearestFree} from './house.js';
// Duas formas de mover um pet com a mesma interface: go, face, perform, idle, update, arrived, x, z.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),rand=a=>a[Math.random()*a.length|0];
const CATSEQ={eat:'comer',sleep:'sono',play:'brincar',bath:'banho',brush:'escovar',love:'carinho',greet:'oi',ask:'miar',sulk:'deitar',hide:'farejar',
  sit:'sentar',lie:'deitar',groom:'limpar',stretch:'espreguicar',knead:'amassar',look:'observar',curl:'enrolar',hunt:'cacar',jump:'pular',
  rub:'rocar',belly:'barriga',paw:'patinha',near:'pertinho',angry:'bravo',confused:'duvida',crazy:'louco',
  scratch:'arranhar',planta:'cheirar',objeto:'observar',tv:'sentar',oi_pet:'oi',play_pet:'brincar',
  espelho:'observar',geladeira:'cheirar',banheira:'cheirar',roupa:'cheirar',sofa:'deitar',alto:'observar',tower:'torre',furniture:'movel',box:'caixa',friend:'amizade',tag:'pega',tease:'implicar',shy:'timido'};
// Cada ator tem um grupo "root" com a escala do pet; o modelo anda em coordenadas locais (mundo / escala).
export class CatActor{
  constructor(model,animations){
    this.root=new THREE.Group();this.root.add(model);this.k=1;
    this.cat=new CatPet(model,animations,{autonomy:false,area:{x:0,z:0,rx:1e4,rz:1e4}});this.o=model;this.what=null;
    // pontos de passeio curtos, em linha reta e sem móveis no caminho
    this.cat.randomPoint=(min=1)=>{const p=model.position,k=this.k;
      for(let i=0;i<40;i++){const a=Math.random()*6.283,r=min+Math.random()*3/k,q={x:p.x+Math.sin(a)*r,z:p.z+Math.cos(a)*r};let ok=true;
        for(let t=.1;t<=1&&ok;t+=.1)ok=isFree((p.x+(q.x-p.x)*t)*k,(p.z+(q.z-p.z)*t)*k);if(ok)return q}
      const n=nearestFree(this.x,this.z);return {x:n.x/k,z:n.z/k}};
  }
  setScale(k){const x=this.x,z=this.z;this.k=k;this.root.scale.setScalar(k);this.place(x,z)}
  get x(){return this.o.position.x*this.k} get z(){return this.o.position.z*this.k} get yaw(){return this.cat.heading} get y(){return this.o.position.y*this.k}
  place(x,z){this.o.position.x=x/this.k;this.o.position.z=z/this.k}
  lift(y){this.root.position.y=y}
  go(x,z){const path=findPath(this,{x,z});let far=0,p=this;for(const q of path){far+=Math.hypot(q.x-p.x,q.z-p.z);p=q}
    this.what=null;const gait=far>3?'run':far/this.k>1.6||Math.random()<.4?'follow':['walk','curious','sneak'][Math.random()*3|0];
    this.cat.do('ir',[this.cat.stand(),...path.map(q=>({t:'move',to:{x:q.x/this.k,z:q.z/this.k},gait,stop:.45,timeout:30}))],PRIO.player)}
  get arrived(){return !this.cat.busy}
  face(yaw){this.what=null;const o=this.o.position;this.cat.do('virar',[this.cat.stand(),{t:'face',x:o.x+Math.sin(yaw)*9,z:o.z+Math.cos(yaw)*9}],PRIO.player)}
  // dados do lugar ou do outro pet chegam em medidas do mundo
  // once: sequência com começo, meio e fim, que não se repete
  perform(act,g,once){const k=this.k;this.what=act;this.once=once;
    if(act==='gira'){this.once=true;const p=this.o.position,h=this.cat.heading;return this.cat.do('girar',[this.cat.stand(),...[1,2,3,4,5,6,7,8].map(i=>({t:'face',x:p.x+Math.sin(h+i*Math.PI/2)*9,z:p.z+Math.cos(h+i*Math.PI/2)*9}))],PRIO.player)}
    this.g=g&&(g.who?{pos:()=>({x:g.who.x/k,z:g.who.z/k}),gap:g.gap/k}:{x:g.x/k,z:g.z/k,y:(g.h||0)/k,out:{x:g.out.x/k,z:g.out.z/k}});
    this.cat.run(CATSEQ[act]||'observar',PRIO.player,this.g)}
  hurry(){this.cat.hurry()}
  idle(){this.what=null;this.cat.do('parar',[this.cat.stand()],PRIO.player)}
  update(dt){this.cat.update(dt);if(this.what&&!this.cat.busy){if(this.once)this.what=null;else this.cat.run(CATSEQ[this.what]||'observar',PRIO.player,this.g)}}
  play(name){this.what=null;this.cat.run(name,PRIO.player)}
  dispose(){this.cat.anim.dispose()}
}
// velocidade de andar/correr e clipes de cada pet
const MOVE={
 dog:{walk:['Walk',1.7],run:['Run',4]},
 rabbit:{walk:['Hop',2.2],run:['Run',3.8]},
 hamster:{walk:['Walk',1.5],run:['Run',3.2]},
 cockatiel:{walk:['Walk',1.2],run:['Fly',4,1.6]},
 bee:{walk:['Walk',1],run:['Fly',3.6]},
 chameleon:{walk:['Walk',1.2],run:['Run',2.9]},
 penguin:{walk:['Walk',1.1],run:['Run',2.6]},
 seal:{walk:['Walk',1],run:['Run',2.4]},
 budgie:{walk:['Walk',1.2],run:['Fly',3.8,1.4]},
 spider:{walk:['Walk',1.3],run:['Run',3]},
 pony:{walk:['Walk',1.7],run:['Run',4]},
 owl:{walk:['Walk',.9],run:['Run',3]},
 seahorse:{walk:['Walk',1.2],run:['Run',2.8]},
 clownfish:{walk:['Walk',1.5],run:['Run',3.2]},
 betta:{walk:['Walk',1.3],run:['Run',3]}
};
const ACT={
 dog:{eat:['Happy'],play:['Run','Jump'],bath:['Tail_Wag'],brush:['Sit'],love:['Happy','Tail_Wag'],greet:['Happy'],ask:['Bark','Sit'],sit:['Sit'],look:['Idle'],jump:['Jump'],hide:['Sit']},
 rabbit:{eat:['Ear_Fold'],play:['Hop','Jump'],bath:['Happy'],brush:['Sit'],love:['Happy'],greet:['Ear_Movement'],ask:['Ear_Movement'],sit:['Sit'],look:['Ear_Movement'],jump:['Jump'],hide:['Ear_Fold']},
 hamster:{eat:['Eat'],play:['Roll','Jump'],bath:['Happy'],brush:['Cheek_Puff'],love:['Happy'],greet:['Happy'],ask:['Cheek_Puff'],sit:['Cheek_Puff'],look:['Idle'],jump:['Jump'],hide:['Cheek_Puff']},
 cockatiel:{eat:['Head_Tilt'],play:['Hop','Wing_Flap'],bath:['Wing_Flap'],brush:['Head_Tilt'],love:['Happy'],greet:['Chirp'],ask:['Chirp','Wing_Flap'],sit:['Head_Tilt'],look:['Head_Tilt'],sing:['Chirp','Happy'],hide:['Head_Tilt']},
 bee:{eat:['Eat'],play:['Fly'],bath:['Shake'],brush:['Antennae'],love:['Happy'],greet:['Happy'],ask:['Buzz','Antennae'],sit:['Antennae'],look:['Look_Around'],stretch:['Stretch'],sing:['Buzz'],hide:['Antennae']},
 chameleon:{eat:['Eat'],play:['Run','Happy'],bath:['Shake'],brush:['Stretch'],love:['Happy','Tail_Curl'],greet:['Happy'],ask:['Tail_Curl','Look_Around'],sit:['Idle'],look:['Look_Around'],stretch:['Stretch'],jump:['Happy'],hide:['Tail_Curl']},
 penguin:{eat:['Eat'],play:['Run','Flap','Happy'],bath:['Shake','Flap'],brush:['Stretch'],love:['Happy','Flap'],greet:['Wave'],ask:['Wave','Flap'],sit:['Idle'],look:['Look_Around'],stretch:['Stretch'],jump:['Happy'],sing:['Flap'],hide:['Idle']},
 budgie:{eat:['Eat'],play:['Fly','Happy'],bath:['Shake'],brush:['Stretch','Tilt'],love:['Happy','Sing'],greet:['Sing','Wave'],ask:['Tilt','Wave'],sit:['Idle'],look:['Look_Around','Tilt'],stretch:['Stretch'],jump:['Happy'],sing:['Sing'],hide:['Idle']},
 spider:{eat:['Eat'],play:['Dance','Happy'],bath:['Shake'],brush:['Stretch'],love:['Happy','Dance'],greet:['Wave'],ask:['Wave','Dance'],sit:['Idle'],look:['Look_Around'],stretch:['Stretch'],jump:['Happy'],sing:['Dance'],hide:['Idle']},
 pony:{eat:['Eat'],play:['Run','Rear','Happy'],bath:['Shake'],brush:['Stretch','Nod'],love:['Happy','Nod'],greet:['Wave','Nod'],ask:['Nod','Wave'],sit:['Idle'],look:['Look_Around'],stretch:['Stretch'],jump:['Happy'],sing:['Rear'],hide:['Idle']},
 owl:{eat:['Eat'],play:['Run','Fly','Happy'],bath:['Shake'],brush:['Stretch'],love:['Happy','Tilt'],greet:['Wave'],ask:['Tilt','Wave'],sit:['Idle'],look:['Look_Around','Tilt'],stretch:['Stretch'],jump:['Fly'],sing:['Tilt'],hide:['Idle']},
 seahorse:{eat:['Eat'],play:['Happy','Bounce'],bath:['Shake'],brush:['Stretch','Nod'],love:['Bounce','Nod'],greet:['Nod','Bounce'],ask:['Nod'],sit:['Idle'],look:['Look_Around'],stretch:['Stretch'],jump:['Happy'],sing:['Bounce'],hide:['Idle']},
 clownfish:{eat:['Eat'],play:['Run','Wiggle','Happy'],bath:['Shake','Wiggle'],brush:['Stretch'],love:['Happy','Wiggle'],greet:['Wave'],ask:['Wave','Wiggle'],sit:['Idle'],look:['Look_Around'],stretch:['Stretch'],jump:['Happy'],sing:['Wiggle'],hide:['Idle']},
 betta:{eat:['Eat'],play:['Run','Flare','Happy'],bath:['Shake','Flare'],brush:['Stretch'],love:['Happy','Flare'],greet:['Wave'],ask:['Wave','Flare'],sit:['Idle'],look:['Look_Around'],stretch:['Stretch'],jump:['Happy'],sing:['Flare'],hide:['Idle']},
 seal:{eat:['Eat'],play:['Run','Clap','Happy'],bath:['Shake','Clap'],brush:['Stretch'],love:['Happy','Clap'],greet:['Wave'],ask:['Wave','Clap'],sit:['Idle'],look:['Look_Around'],stretch:['Stretch'],jump:['Happy'],sing:['Clap'],hide:['Idle']}
};
// animações novas (com "+") de cada interação; somam-se às antigas da espécie. Só entra o que o modelo tiver.
const NOVAS={
 eat:'Head_Sniff Look_Down',
 play:'Play_Ready Play_Pounce Play_Swat Play_Roll Play_Tail Play_BunnyKick Hunt_Wiggle Hunt_Pounce Object_Push Play_Dart Swim_Fast',
 play_pet:'Social_Play Social_Chase Play_Ready',
 oi_pet:'Social_Nose_Greeting Social_Sniff Social_Approach',
 bath:'Shake_Body Groom_Body Groom_Face Bubbles',
 brush:'Groom_Chest Groom_Body Human_Petting Stretch',
 love:'Human_Petting Human_Rub_Hand Human_Expose_Belly Human_Greeting',
 greet:'Human_Greeting Human_Notice React_Recognize',
 ask:'Human_Call Human_Paw_Touch Human_Notice Human_Rub_Glass',
 sit:'Idle_Sitting Sit_Relaxed Sit_Loaf Idle_Resting',
 lie:'Lie_Belly Lie_Side Lie_Curl Lie_Stretched Idle_Resting',
 groom:'Groom_Paw Groom_Face Groom_Chest Groom_Body Groom_HindLeg Scratch_Ear Scratch_Neck',
 stretch:'Stretch Human_Stretch Yawn',
 look:'Look_Left Look_Right Look_Up Head_Tilt Head_Listen React_Curious',
 jump:'Jump Play_Pounce',
 sing:'Human_Call Bubbles',
 hide:'React_Fear Lie_Curl',
 sulk:'React_Annoyed Social_Avoid Lie_Belly Idle_Resting',
 // móveis e objetos da casa
 sofa:'Sit_Relaxed Sit_Loaf Lie_Side Lie_Belly Lie_Curl Idle_Resting',
 tv:'Idle_Sitting Sit_Relaxed Look_Up Head_Tilt React_Excited React_Surprise Idle_Resting',
 planta:'Object_Sniff Object_Investigate Object_Paw Head_Sniff',
 objeto:'Object_Investigate Object_Sniff Object_Paw Head_Tilt React_Curious',
 espelho:'React_Curious Head_Tilt Social_Nose_Greeting React_Confused Human_Rub_Glass',
 geladeira:'Object_Sniff Head_Sniff Object_Paw Object_Investigate',
 banheira:'Object_Investigate Look_Down Head_Sniff Object_Sniff',
 roupa:'Object_Paw Scratch_Surface Object_Sniff Object_Investigate',
 alto:'Look_Up Idle_Sitting Head_Listen React_Curious'
};
// o que fazer quando a espécie não tem nada próprio para a interação
const PARECIDA={planta:'look',objeto:'look',tv:'sit',sofa:'sit',espelho:'look',geladeira:'look',banheira:'look',roupa:'look',alto:'look',oi_pet:'greet',play_pet:'play'};
// pausas curtas enquanto está parado
const PARADO='Blink Slow_Blink Ear_Twitch Look_Left Look_Right Look_Up Tail_Sway Tail_Flick Head_Tilt Head_Listen Body_Adjust Yawn'.split(' ');
export class ClipActor{
  constructor(kind,model,animations){
    this.kind=kind;this.o=model;this.root=new THREE.Group();this.root.add(model);this.k=1;this.path=[];this.mixer=new THREE.AnimationMixer(model);this.clips={};
    for(const c of animations)this.clips[c.name.slice(c.name.indexOf('_')+1)]=this.mixer.clipAction(c);
    this.cur=null;this.target=null;this.turn=null;this.what=null;this.left=0;this.giro=0;this.alt=0;this.liftTo=0;
    this.pausa=3+Math.random()*4;this.fila=[];
    this.play('Idle');
  }
  // lista de clipes de uma ação: '=Clipe' toca direto; as outras juntam os antigos da espécie e os novos
  clipes(act){
    if(act[0]==='=')return [act.slice(1)];
    const L=[...(ACT[this.kind][act]||[]),...(NOVAS[act]||'').split(' ').map(n=>'+'+n)].filter(n=>this.clips[n]);
    return L.length?L:PARECIDA[act]?this.clipes(PARECIDA[act]):null;
  }
  // não repete o mesmo clipe duas vezes seguidas
  sorteia(L){return rand(L.length>1?L.filter(n=>n!==this.name):L)}
  setScale(k){const x=this.x,z=this.z;this.k=k;this.root.scale.setScalar(k);this.place(x,z)}
  get x(){return this.o.position.x*this.k} get z(){return this.o.position.z*this.k} get yaw(){return this.o.rotation.y}
  place(x,z){this.o.position.x=x/this.k;this.o.position.z=z/this.k}
  lift(y){this.root.position.y=y}
  play(name,once=false){
    const a=this.clips[name]||this.clips.Idle||this.clips['+Idle_Standing'];this.fila=[];
    // mesma animação em laço já tocando: segue do ponto em que está, sem voltar ao começo
    if(a===this.cur&&!once&&a.loop===THREE.LoopRepeat&&a.isRunning()){a.timeScale=1;this.name=name;return}
    a.timeScale=1;a.reset().setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,once?1:Infinity);a.clampWhenFinished=once;
    if(this.cur&&this.cur!==a)a.crossFadeFrom(this.cur,.35,false);
    a.play();this.cur=a;this.name=name;
    if(once){this.what=name;this.left=a.getClip().duration}
  }
  // troca de animação só no fim de um ciclo completo
  cycle(){const d=this.cur.getClip().duration;return Math.max(1,Math.round(2.6/d))*d}
  go(x,z){
    this.giro=0;this.path=findPath(this,{x,z});let far=0,p=this;for(const q of this.path){far+=Math.hypot(q.x-p.x,q.z-p.z);p=q}
    if(far<.15){this.path=[];this.target=this.turn=this.what=null;this.liftTo=0;return this.play('Idle')} // já está lá
    const m=MOVE[this.kind],[clip,speed,lift=0]=far>4?m.run:m.walk;
    this.target=this.path.shift();this.speed=speed*1.35;this.liftTo=lift;this.what=null;this.turn=null;this.play(clip);this.cur.timeScale=1.35;
  }
  get arrived(){return !this.target&&this.turn===null}
  face(yaw){this.giro=0;this.target=null;this.turn=yaw;this.what=null;this.play('Idle')}
  perform(act){
    this.target=this.turn=null;this.giro=0;this.liftTo=0;this.what=act;this.fila=[];
    if(act==='gira'){this.giro=Math.PI*4;return this.play(MOVE[this.kind].walk[0])} // duas voltas no lugar
    if(act==='sleep'||act==='=Sleep'){this.what='sleep';
      // deita, dorme e de vez em quando se mexe sonhando
      if(!this.clips['+Sleep_Loop'])return this.play('Sleep');
      if(!this.clips['+Sleep_Enter'])return this.play('+Sleep_Loop');
      this.play('+Sleep_Enter',true);this.what='sleep';this.fila=['+Sleep_Loop'];return}
    this.play(this.sorteia(this.clipes(act)||['Idle']));this.left=this.cycle();
  }
  idle(){const dormia=this.what==='sleep';this.giro=0;this.target=this.turn=null;this.liftTo=0;this.what=null;this.play('Idle');
    if(dormia&&this.clips['+Sleep_Wake']){this.play('+Sleep_Wake',true);this.what='uma'}}
  // salto para cima de um móvel, banheira ou cama, no tempo que o jogo leva para subir
  pula(seg){const n=this.clips['+Furniture_Jump']?'+Furniture_Jump':null;if(!n)return;this.what=null;this.play(n,true);this.what='uma';this.cur.timeScale=this.left/seg;this.left=seg}
  update(dt){
    const p=this.o.position,r=this.o.rotation;
    if(this.target){
      const tx=this.target.x/this.k,tz=this.target.z/this.k,dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz),step=this.speed*dt;
      r.y+=wrap(Math.atan2(dx,dz)-r.y)*Math.min(1,dt*8);
      if(d<=Math.max(step,.08)){p.x=tx;p.z=tz;this.target=this.path.shift()||null;if(!this.target){this.liftTo=0;this.play('Idle')}}
      else{p.x+=dx/d*step;p.z+=dz/d*step}
    }else if(this.giro>0){
      const d=Math.min(this.giro,dt*5.4);r.y=wrap(r.y+d);if((this.giro-=d)<=0){this.what=null;this.play('Idle')}
    }else if(this.turn!==null){
      const d=wrap(this.turn-r.y);r.y+=d*Math.min(1,dt*6);if(Math.abs(d)<.08)this.turn=null;
    }else if(this.what==='sleep'){
      if(this.fila.length){if(!this.cur.isRunning()){const n=this.fila[0];this.play(n);this.what='sleep';this.pausa=6+Math.random()*8}}
      else if((this.pausa-=dt)<=0&&this.clips['+Sleep_Twitch']){this.play('+Sleep_Twitch',true);this.what='sleep';this.fila=['+Sleep_Loop']}
    }else if(this.what){
      if((this.left-=dt)<=0){
        const list=this.what==='uma'?null:this.clipes(this.what);
        if(list){this.play(this.sorteia(list));this.left=this.cycle()}else{this.what=null;this.pausa=3+Math.random()*4;this.play('Idle')}
      }
    }else if((this.pausa-=dt)<=0){
      const L=PARADO.map(n=>'+'+n).filter(n=>this.clips[n]);this.pausa=4+Math.random()*6;
      if(L.length){this.play(rand(L),true);this.what='uma'}
    }
    this.alt+=(this.liftTo-this.alt)*Math.min(1,dt*4);p.y=this.alt;
    this.mixer.update(dt);
  }
  dispose(){this.mixer.stopAllAction()}
}
