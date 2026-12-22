import * as THREE from 'three';
// Animações da abelha geradas em código sobre o rig (Bee_Rig). Ângulos em eixos do mundo:
// X = esquerda da abelha, Y = cima, Z = frente.
const TAU=Math.PI*2,{sin,abs,PI}=Math;
export function beeClips(root){
  root.updateMatrixWorld(true);
  const bones={};
  root.traverse(o=>{if(o.isBone){const P=o.parent.getWorldQuaternion(new THREE.Quaternion());
    bones[o.name]={P,Pi:P.clone().invert(),q:o.quaternion.clone(),p:o.position.clone()}}});
  const q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3();
  function clip(name,dur,pose){
    const n=Math.round(dur*60),times=[],rot={},pos=[];
    for(const b in bones)rot[b]=[];
    for(let i=0;i<=n;i++){
      const u=i/n,t=u*dur,r={},m={x:0,y:0};
      pose({u,t,r,m,env:abs(sin(PI*u)),
        // asas: a = levantar, b = recolher para trás
        wings(a,b=0){for(const[s,k]of[['Left',1],['Right',-1]]){r[`Wing_${s}_Front`]=[0,k*b,k*a];r[`Wing_${s}_Rear`]=[0,k*b,k*a*.8]}},
        legs(a){for(const[s,k]of[['Left',1],['Right',-1]])for(const l of['Front','Middle','Rear']){r[`Leg_${s}_${l}`]=[0,0,k*a];r[`Leg_${s}_${l}_Lower`]=[0,0,-k*a*.8]}},
        antennae(x,z=0){r.Antenna_Left=[x,0,z];r.Antenna_Right=[x,0,-z]}});
      times.push(t);
      for(const b in bones){const d=bones[b];e.set(...(r[b]||[0,0,0]));q.setFromEuler(e);
        q.premultiply(d.Pi).multiply(d.P).multiply(d.q);rot[b].push(q.x,q.y,q.z,q.w)}
      v.set(m.x,m.y,0).applyQuaternion(bones.Root.Pi).add(bones.Root.p);pos.push(v.x,v.y,v.z);
    }
    const tr=Object.keys(bones).map(b=>new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,rot[b]));
    tr.push(new THREE.VectorKeyframeTrack('Root.position',times,pos));
    return new THREE.AnimationClip('BEE_'+name,dur,tr);
  }
  return [
    clip('Idle',3,({u,r,wings,antennae})=>{wings(.09*sin(TAU*u*6));antennae(.07*sin(TAU*u),.05*sin(TAU*u*2));
      r.Head=[.03*sin(TAU*u),.07*sin(TAU*u),0];r.Abdomen=[.04*sin(TAU*u*2),0,0]}),
    clip('Walk',.8,({u,m,r,wings,antennae})=>{m.y=.05*abs(sin(TAU*u*2));wings(.12*sin(TAU*u*4));antennae(.1*sin(TAU*u*2));
      for(const[s,k]of[['Left',1],['Right',-1]])['Front','Middle','Rear'].forEach((l,i)=>{const w=sin(TAU*u+i*PI+(k<0?PI:0));r[`Leg_${s}_${l}`]=[.3*w,0,k*.12*Math.max(0,w)]})}),
    clip('Happy',1.2,({u,m,r,env,wings,legs,antennae})=>{m.y=.7*abs(sin(TAU*u));legs(.25*env);wings(.45*sin(TAU*u*9));
      r.Head=[-.12*env,0,.16*sin(TAU*u)];antennae(-.25*env,.2*env)}),
    clip('Buzz',1,({u,m,r,env,wings,antennae})=>{wings(.55*sin(TAU*u*12)*env);m.x=.05*sin(TAU*u*12)*env;m.y=.15*env;
      r.Head=[0,0,.2*env];antennae(.2*sin(TAU*u*5)*env)}),
    clip('Eat',1.5,({u,r,wings,antennae})=>{const k=abs(sin(TAU*u));r.Head=[.3*k,0,0];r.Abdomen=[.12*k,0,0];
      wings(.1*sin(TAU*u*6));antennae(.3*k)}),
    clip('Fly',1.6,({u,m,r,wings,legs,antennae})=>{m.y=1.3+.25*sin(TAU*u);m.x=.5*sin(TAU*u);wings(.2+.55*sin(TAU*u*16));legs(.4);
      r.Body=[.1,0,-.1*sin(TAU*u+PI/2)];r.Abdomen=[-.1+.06*sin(TAU*u),0,0];antennae(-.25)}),
    clip('Shake',1,({u,r,wings,antennae})=>{const k=sin(TAU*u*5);r.Body=[0,.16*k,0];r.Head=[0,-.25*k,.1*k];r.Abdomen=[0,.22*k,0];
      wings(.4*sin(TAU*u*10));antennae(0,.3*k)}),
    clip('Antennae',1.8,({u,r,env,antennae})=>{antennae(.35*sin(TAU*u*3)*env,.25*sin(TAU*u*2)*env);r.Head=[.1*env,0,.12*sin(TAU*u)]}),
    clip('Look_Around',3,({u,r,antennae})=>{r.Head=[0,.55*sin(TAU*u),0];r.Body=[0,.08*sin(TAU*u),0];antennae(.1*sin(TAU*u*2))}),
    clip('Stretch',2.2,({r,env,wings,antennae})=>{wings(.7*env);r.Head=[-.22*env,0,0];r.Abdomen=[.2*env,0,0];
      r.Leg_Left_Front=[0,0,.5*env];r.Leg_Right_Front=[0,0,-.5*env];antennae(-.3*env)}),
    clip('Sleep',4,({u,r,wings,antennae})=>{const b=sin(TAU*u);r.Head=[.26+.04*b,0,.08];wings(-.12+.02*b,.3);
      r.Abdomen=[-.05+.03*b,0,0];antennae(.65+.05*b,-.1)})
  ];
}
