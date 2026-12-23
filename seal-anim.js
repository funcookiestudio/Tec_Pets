import * as THREE from 'three';
// Animações da foca geradas em código. Eixos do mundo: X = esquerda dele, Y = cima, Z = frente.
const TAU=Math.PI*2,{sin,abs,max,PI}=Math;
export function sealClips(root){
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
        // nadadeiras: sobe = levantar, frente = avançar (esquerda e direita espelhadas)
        flip(sobe,frente=0,sobeD=sobe,frenteD=frente){r.Front_Flipper_Left=[0,-frente,sobe];r.Front_Flipper_Right=[0,frenteD,-sobeD]},
        tail(a,b=a){r.Rear_Flipper_Left=[a,0,0];r.Rear_Flipper_Right=[b,0,0]}});
      times.push(i/n*dur);
      for(const b in bones){const d=bones[b];e.set(...(r[b]||[0,0,0]));q.setFromEuler(e);
        q.premultiply(d.Pi).multiply(d.P).multiply(d.q);rot[b].push(q.x,q.y,q.z,q.w)}
      v.set(m.x,m.y,0).applyQuaternion(bones.Root.Pi).add(bones.Root.p);pos.push(v.x,v.y,v.z);
    }
    const tr=Object.keys(bones).map(b=>new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,rot[b]));
    tr.push(new THREE.VectorKeyframeTrack('Root.position',times,pos));
    return new THREE.AnimationClip('SEAL_'+name,dur,tr);
  }
  // foca se arrasta: o peito sobe, as nadadeiras puxam juntas e a cauda bate
  const arrasta=(pit,rema,sobe)=>({u,m,r,flip,tail})=>{
    const w=sin(TAU*u),v2=max(0,Math.cos(TAU*u));m.y=sobe*abs(sin(TAU*u));r.Body=[-pit*w,0,0];r.Neck=[pit*w*.7,0,0];
    flip(.25*v2,rema*w);tail(.1+.25*max(0,-w))};
  return [
    clip('Idle',4,({u,r,tail,flip})=>{r.Head=[.02*sin(TAU*u*2),.15*sin(TAU*u),0];r.Neck=[.02*sin(TAU*u*2),0,0];r.Muzzle=[.04*abs(sin(TAU*u*4)),0,0];tail(.08*abs(sin(TAU*u*2)));flip(.02*sin(TAU*u*2))}),
    clip('Walk',1.1,arrasta(.09,.35,.14)),
    clip('Run',.65,arrasta(.14,.55,.28)),
    clip('Happy',1.4,({u,m,r,env,flip,tail})=>{m.y=.25*abs(sin(TAU*u*2));r.Neck=[-.18*env,0,0];r.Head=[-.1*env,0,.18*sin(TAU*u*2)];flip(.7*env,(.3+.45*sin(TAU*u*4))*env);tail(.45*abs(sin(TAU*u*3)))}),
    clip('Clap',1.6,({u,r,env,flip})=>{const k=abs(sin(TAU*u*3));r.Neck=[-.2*env,0,0];flip(.85*env,(.35+.6*k)*env)}),
    clip('Wave',1.8,({u,r,env,flip})=>{r.Head=[0,0,.15*env];flip(0,0,(1.1+.3*sin(TAU*u*4))*env,.2*env)}),
    clip('Eat',1.5,({u,r,tail})=>{const k=abs(sin(TAU*u));r.Neck=[.22*k,0,0];r.Head=[.2*k,0,0];r.Muzzle=[.15*abs(sin(TAU*u*5)),0,0];tail(.2*k)}),
    clip('Shake',1,({u,r,flip,tail})=>{const k=sin(TAU*u*4);r.Neck=[0,.15*k,0];r.Head=[0,-.3*k,.12*k];flip(.3+.25*k,0,.3-.25*k,0);tail(.3+.2*k,.3-.2*k)}),
    clip('Look_Around',3.6,({u,r,tail})=>{r.Neck=[-.08,.2*sin(TAU*u),0];r.Head=[0,.4*sin(TAU*u),0];tail(.05)}),
    clip('Stretch',2.2,({r,env,flip,tail})=>{r.Body=[-.1*env,0,0];r.Neck=[-.25*env,0,0];r.Head=[-.15*env,0,0];flip(.05,.4*env);tail(.55*env)}),
    clip('Sleep',4,({u,m,r,flip,tail})=>{const b=sin(TAU*u);r.Neck=[.2+.02*b,0,0];r.Head=[.24+.02*b,0,.14];flip(-.02,-.1);tail(.03+.03*b);m.y=-.02+.012*b})
  ];
}
