// Controlador de animações do gato: clipe base com pesos normalizados, camadas aditivas e root motion.
import * as THREE from 'three';
import {META} from './cat-meta.js';

const LAYERS={ // camadas permitidas por tipo de base
  stand:['S01','S04','S05','S06','S07','S08','S09','S10','S11','S12'],
  sit:['S01','S04','S05','S06','S07','S09','S12'],
  lie:['S01','S04','S05','S06','S09'],
  walk:['S01','S02','S03','S04','S05','S06'],
  run:['S02','S04','S05'],
  sleep:['S01','S13']
};
const CONFLICTS=[['S02','S03'],['S06','S07'],['S13','S04'],['S13','S06'],['S13','S10'],['S13','S11']];
const MAX_LAYERS=3;

export class CatAnimator{
  constructor(object,animations){
    this.object=object;this.mixer=new THREE.AnimationMixer(object);this.rootBone=object.getObjectByName('CAT_ROOT');
    this.clips=new Map();this.byKey=new Map();
    for(const src of animations){
      const clip=src.clone(); // o original do GLB nunca é alterado
      const key=clip.name.startsWith('CAT_030_ALT')?'030A':clip.name.split('_')[1];
      if(key[0]==='S')THREE.AnimationUtils.makeClipAdditive(clip);
      this.clips.set(clip.name,clip);this.byKey.set(key,clip);
    }
    this.weights=new Map();this.layers=new Map();this.base=null;this.current=null;this.errors=[];
    this.mixer.addEventListener('finished',e=>this._finished(e.action));
  }
  has(key){return this.byKey.has(key)}
  meta(key){const c=this.byKey.get(key);return c&&META[c.name]||['',0,0,'',0]}
  name(key){return this.byKey.get(key)?.name}
  duration(key){return this.byKey.get(key)?.duration||0}

  // opções: fade, speed, loop, reverse, onDone, kind (stand|sit|lie|walk|run|sleep)
  play(key,{fade=.25,speed=1,loop,reverse=false,onDone=null,kind='stand'}={}){
    const clip=this.byKey.get(key);
    if(!clip){this.errors.push('clipe ausente: '+key);onDone?.();return false}
    const [, metaLoop, rootMotion]=this.meta(key),isLoop=loop??!!metaLoop;
    const a=this.mixer.clipAction(clip),same=this.current&&this.current.key===key&&isLoop;
    if(!same){
      a.reset();a.setLoop(isLoop?THREE.LoopRepeat:THREE.LoopOnce,Infinity);a.clampWhenFinished=!isLoop;
      if(reverse)a.time=clip.duration;
      a.play();
    }
    a.setEffectiveTimeScale(reverse?-speed:speed);
    const root=rootMotion===2&&!isLoop;
    if(root){this._applyRoot(clip,0,true);fade=0} // o 1º quadro pode já vir deslocado (089, 092, 011)
    else if(this.current?.root)fade=0;
    this.current={key,action:a,loop:isLoop,onDone,fade,root,reverse,kind};
    this.base=clip.name;
    if(!this.weights.has(a))this.weights.set(a,this.weights.size?0:1);
    if(fade<=0){for(const [o] of this.weights)if(o!==a){o.stop();this.weights.delete(o)}this.weights.set(a,1)}
    for(const k of [...this.layers.keys()])if(!this.canLayer(k))this.removeLayer(k);
    this._applyWeights();
    return true;
  }
  setSpeed(s){if(this.current)this.current.action.setEffectiveTimeScale(s)}

  // Transforma o objeto pelo deslocamento do CAT_ROOT no instante t (inverse: desfaz).
  _applyRoot(clip,t,inverse=false){
    const v=(suffix,fallback)=>{const tr=clip.tracks.find(x=>x.name==='CAT_ROOT.'+suffix);if(!tr)return fallback;
      const n=tr.getValueSize(),i=t<=0?0:tr.times.length-1;return fallback.fromArray(tr.values,i*n)};
    const bone=this.rootBone,parent=bone.parent;
    const local=new THREE.Matrix4().compose(v('position',bone.position.clone()),v('quaternion',bone.quaternion.clone()),bone.scale);
    const rest=new THREE.Matrix4().compose(this.rest.p,this.rest.q,bone.scale);
    // delta do root expresso no espaço do objeto
    this.object.updateMatrixWorld(true);
    const toObj=new THREE.Matrix4().copy(this.object.matrixWorld).invert().multiply(parent.matrixWorld);
    const d=toObj.clone().multiply(local).multiply(rest.invert()).multiply(toObj.clone().invert());
    if(inverse)d.invert();
    this.object.updateMatrix();
    this.object.matrix.multiply(d).decompose(this.object.position,this.object.quaternion,this.object.scale);
    this.object.updateMatrixWorld(true);
  }
  captureRest(){this.rest={p:this.rootBone.position.clone(),q:this.rootBone.quaternion.clone()}}

  // postura mais próxima do 1º (ou último) quadro do clipe, comparando com os idles
  postureOf(key,end=false){
    const clip=this.byKey.get(key);if(!clip)return 'stand';
    const frame=(c,last)=>new Map(c.tracks.filter(t=>t.name.endsWith('.quaternion')&&!t.name.startsWith('CAT_ROOT')||t.name==='CAT_BODY.position')
      .map(t=>{const n=t.getValueSize(),i=last?t.times.length-1:0;return [t.name,t.values.slice(i*n,i*n+n)]}));
    const a=frame(clip,end);let best='stand',bd=1e9;
    for(const [p,k] of [['stand','001'],['sit','002'],['lie','003'],['curl','027'],['sleep','030']]){
      if(!this.byKey.has(k))continue;let d=0;
      for(const [n,v] of frame(this.byKey.get(k),false)){const u=a.get(n);if(!u)continue;
        if(v.length===4)d+=1-Math.abs(u[0]*v[0]+u[1]*v[1]+u[2]*v[2]+u[3]*v[3]);else d+=Math.hypot(u[0]-v[0],u[1]-v[1],u[2]-v[2])*.5}
      if(d<bd){bd=d;best=p}
    }
    return best;
  }

  _finished(action){
    for(const [k,l] of this.layers)if(l.action===action){this.removeLayer(k);return}
    const c=this.current;if(!c||c.action!==action||c.loop||c.done)return;
    c.done=true;this.pending=c;
  }
  canLayer(k){
    if(!this.current||!this.byKey.has(k))return false;
    if(!LAYERS[this.current.kind]?.includes(k))return false;
    if((k==='S02'||k==='S03')&&this.meta(this.current.key)[4])return false;
    return !CONFLICTS.some(([x,y])=>(x===k&&this._active(y))||(y===k&&this._active(x)));
  }
  _active(k){const l=this.layers.get(k);return l&&!l.out}
  addLayer(k,{weight=1,seconds}={}){
    if(this._active(k)||!this.canLayer(k))return false;
    if([...this.layers.values()].filter(l=>!l.out).length>=MAX_LAYERS)return false;
    const clip=this.byKey.get(k),loop=!!this.meta(k)[1],a=this.mixer.clipAction(clip);
    a.reset();a.setLoop(loop?THREE.LoopRepeat:THREE.LoopOnce,Infinity);a.clampWhenFinished=false;
    a.setEffectiveTimeScale(1).setEffectiveWeight(0).play();
    this.layers.set(k,{action:a,weight,w:0,out:false,left:seconds??(loop?6:Infinity)});
    return true;
  }
  removeLayer(k){const l=this.layers.get(k);if(l)l.out=true}
  clearLayers(){for(const k of this.layers.keys())this.removeLayer(k)}

  _applyWeights(){for(const [a,w] of this.weights)a.setEffectiveWeight(w)}
  update(dt){
    const c=this.current;
    if(c){ // o clipe atual sobe até 1; os demais dividem o resto (soma sempre 1, mesmo com interrupções)
      const a=c.action,w0=this.weights.get(a)??0,w1=c.fade>0?Math.min(1,w0+dt/c.fade):1;
      let others=0;for(const [o,w] of this.weights)if(o!==a)others+=w;
      for(const [o,w] of this.weights){if(o===a)continue;
        const nw=others>0?w*(1-w1)/others:0;
        if(nw<=1e-4){o.stop();this.weights.delete(o)}else this.weights.set(o,nw)}
      this.weights.set(a,this.weights.size>1?w1:1);this._applyWeights();
    }
    for(const [k,l] of this.layers){
      l.left-=dt;if(l.left<=0)l.out=true;
      l.w=l.out?l.w-dt/.3:Math.min(1,l.w+dt/.3);
      if(l.w<=0){l.action.stop();this.layers.delete(k)}else l.action.setEffectiveWeight(l.w*l.weight);
    }
    this.mixer.update(dt);
    const p=this.pending;
    if(p){this.pending=null;
      if(p===this.current){
        if(p.root)this._applyRoot(p.action.getClip(),p.action.getClip().duration);
        p.onDone?.();
        if(p.root){this.mixer.update(0)}
      }
    }
  }
  get transition(){return this.weights.size>1?`${((this.weights.get(this.current.action)||0)*100)|0}% (${this.weights.size} ações)`:'-'}
  get layerNames(){return [...this.layers].map(([k,l])=>this.name(k)+(l.out?' (saindo)':''))}
  dispose(){this.mixer.stopAllAction();this.mixer.uncacheRoot(this.object)}
}
