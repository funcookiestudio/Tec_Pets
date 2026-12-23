import * as THREE from 'three';
// Animações do pinguim geradas em código. Eixos do mundo: X = esquerda dele, Y = cima, Z = frente.
const TAU=Math.PI*2,{sin,abs,max,PI}=Math;
export function pengClips(root){
  root.updateMatrixWorld(true);
  const bones={};
  root.traverse(o=>{if(o.isBone){const P=o.parent.getWorldQuaternion(new THREE.Quaternion());
    bones[o.name]={P,Pi:P.clone().invert(),q:o.quaternion.clone(),p:o.position.clone()}}});
  const q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3();
  function clip(name,dur,pose){
    const n=Math.round(dur*30),times=[],rot={},pos=[];
    for(const b in bones)rot[b]=[];
    for(let i=0;i<=n;i++){
      const u=i/n,r={},m={x:0,y:0};
      pose({u,r,m,env:abs(sin(PI*u)),
        wings(a,b=a){r.Wing_Left=[0,0,a];r.Wing_Right=[0,0,-b]},
        toes(a){for(const s of['Left','Right'])for(const k of[1,2,3])r[`${s}_Toe_0${k}`]=[a,0,0]},
        leg(s,a){r['Leg_'+s]=[a,0,0];r['Foot_'+s]=[-a*.7,0,0]}});
      times.push(i/n*dur);
      for(const b in bones){const d=bones[b];e.set(...(r[b]||[0,0,0]));q.setFromEuler(e);
        q.premultiply(d.Pi).multiply(d.P).multiply(d.q);rot[b].push(q.x,q.y,q.z,q.w)}
      v.set(m.x,m.y,0).applyQuaternion(bones.Root.Pi).add(bones.Root.p);pos.push(v.x,v.y,v.z);
    }
    const tr=Object.keys(bones).map(b=>new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,rot[b]));
    tr.push(new THREE.VectorKeyframeTrack('Root.position',times,pos));
    return new THREE.AnimationClip('PENG_'+name,dur,tr);
  }
  // andar gingando: o corpo pende para um lado enquanto o outro pé avança
  const ginga=(rolo,passo,asa,sobe)=>({u,m,r,leg,wings})=>{
    const w=sin(TAU*u);r.Body=[0,.06*w,rolo*w];r.Head=[0,0,-rolo*.5*w];leg('Left',passo*w);leg('Right',-passo*w);
    wings(asa+.12*max(0,w),asa+.12*max(0,-w));m.y=sobe*abs(sin(TAU*u))};
  return [
    clip('Idle',4,({u,r,wings})=>{wings(.05+.05*sin(TAU*u*2));r.Head=[.02*sin(TAU*u*2),.14*sin(TAU*u),0];r.Body=[.015*sin(TAU*u*2),0,0]}),
    clip('Walk',.9,ginga(.13,.35,.1,.05)),
    clip('Run',.55,ginga(.17,.55,.55,.12)),
    clip('Happy',1.2,({u,m,r,wings,env})=>{m.y=.6*abs(sin(TAU*u));wings(.3+.6*abs(sin(TAU*u*3)));r.Head=[-.15*env,0,.15*sin(TAU*u)]}),
    clip('Flap',1.2,({u,wings,r,env})=>{wings(.45+.55*sin(TAU*u*4));r.Body=[-.08*env,0,0]}),
    clip('Eat',1.5,({u,r,wings})=>{const k=abs(sin(TAU*u));r.Head=[.35*k,0,0];r.Body=[.18*k,0,0];r.Beak=[.18*abs(sin(TAU*u*4)),0,0];wings(.15*k)}),
    clip('Shake',1,({u,r,wings})=>{const k=sin(TAU*u*4);r.Body=[0,.18*k,0];r.Head=[0,-.28*k,.1*k];wings(.4+.25*k,.4-.25*k)}),
    clip('Look_Around',3.6,({u,r,wings})=>{r.Head=[0,.55*sin(TAU*u),0];r.Body=[0,.1*sin(TAU*u),0];wings(.05)}),
    clip('Wave',1.8,({u,r,wings,env})=>{wings(.05,(1.2+.3*sin(TAU*u*4))*env);r.Head=[0,0,.14*env]}),
    clip('Stretch',2.2,({r,wings,env,toes})=>{wings(1.1*env);r.Head=[-.25*env,0,0];r.Body=[-.1*env,0,0];toes(-.3*env)}),
    clip('Sleep',4,({u,m,r,wings})=>{const b=sin(TAU*u);r.Head=[.3+.03*b,0,.14];r.Body=[.05+.02*b,0,0];wings(-.03);m.y=-.08+.015*b})
  ];
}
