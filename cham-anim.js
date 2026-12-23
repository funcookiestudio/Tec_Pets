import * as THREE from 'three';
// Animações do camaleão geradas em código. Eixos do mundo: X = esquerda dele, Y = cima, Z = frente.
const TAU=Math.PI*2,{sin,abs,PI}=Math;
export function chamClips(root){
  root.updateMatrixWorld(true);
  const bones={};
  root.traverse(o=>{if(o.isBone){const P=o.parent.getWorldQuaternion(new THREE.Quaternion());
    bones[o.name]={P,Pi:P.clone().invert(),q:o.quaternion.clone(),p:o.position.clone()}}});
  const q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3();
  function clip(name,dur,pose){
    const n=Math.round(dur*30),times=[],rot={},pos=[];
    for(const b in bones)rot[b]=[];
    for(let i=0;i<=n;i++){
      const u=i/n,r={},m={y:0};
      pose({u,r,m,env:abs(sin(PI*u)),
        tail(curl,wag=0,k=1){for(let j=1;j<=18;j++)r['Tail_'+String(j).padStart(2,'0')]=[curl,wag*sin(TAU*u*k-j*.35),0]},
        eyes(a,b=a){r.Eye_Left=[0,a,0];r.Eye_Right=[0,b,0]},
        leg(nome,a,dobra=0){r[nome+'_Leg']=[a,0,0];r[nome+'_Leg_Lower']=[dobra,0,0];r[nome+'_Leg_Foot']=[-a-dobra,0,0]}});
      times.push(i/n*dur);
      for(const b in bones){const d=bones[b];e.set(...(r[b]||[0,0,0]));q.setFromEuler(e);
        q.premultiply(d.Pi).multiply(d.P).multiply(d.q);rot[b].push(q.x,q.y,q.z,q.w)}
      v.set(0,m.y,0).applyQuaternion(bones.Root.Pi).add(bones.Root.p);pos.push(v.x,v.y,v.z);
    }
    const tr=Object.keys(bones).map(b=>new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,rot[b]));
    tr.push(new THREE.VectorKeyframeTrack('Root.position',times,pos));
    return new THREE.AnimationClip('CHAM_'+name,dur,tr);
  }
  const passo=(amp,sobe)=>({u,m,r,leg,tail,eyes})=>{
    for(const[n,f]of[['Front_Left',0],['Rear_Right',0],['Front_Right',PI],['Rear_Left',PI]]){const w=sin(TAU*u+f);leg(n,amp*w,-amp*.8*Math.max(0,Math.cos(TAU*u+f)))}
    m.y=sobe*abs(sin(TAU*u*2));tail(0,.035);r.Head=[.04*sin(TAU*u*2),.06*sin(TAU*u),0];r.Body=[0,.05*sin(TAU*u),0];eyes(.1*sin(TAU*u))};
  return [
    clip('Idle',5,({u,r,eyes,tail})=>{eyes(.45*sin(TAU*u*2),.45*sin(TAU*u*3+2));tail(.004*sin(TAU*u),.02,2);r.Head=[.03*sin(TAU*u*2),.12*sin(TAU*u),0]}),
    clip('Walk',1.1,passo(.38,.05)),
    clip('Run',.65,passo(.6,.14)),
    clip('Happy',1.2,({u,m,r,env,tail,eyes})=>{m.y=.55*abs(sin(TAU*u));tail(-.012*env,.09,2);r.Head=[-.15*env,0,.18*sin(TAU*u)];eyes(.6*sin(TAU*u*2),-.6*sin(TAU*u*2))}),
    clip('Eat',1.5,({u,r,tail,eyes})=>{const k=abs(sin(TAU*u));r.Head=[.32*k,0,0];tail(.006*k);eyes(-.25*k,.25*k)}),
    clip('Shake',1,({u,r,tail})=>{const k=sin(TAU*u*4);r.Body=[0,.14*k,0];r.Head=[0,-.24*k,.1*k];tail(0,.08,4)}),
    clip('Look_Around',4,({u,r,eyes,tail})=>{r.Head=[0,.5*sin(TAU*u),0];eyes(.7*sin(TAU*u*2),.7*sin(TAU*u*2+PI/2));tail(0,.02)}),
    clip('Stretch',2.2,({r,env,leg,tail})=>{leg('Front_Left',-.5*env);leg('Front_Right',-.5*env);r.Head=[-.25*env,0,0];tail(-.02*env)}),
    clip('Tail_Curl',2.4,({r,env,tail,eyes})=>{tail(.028*env);r.Head=[.08*env,0,0];eyes(.3*env,-.3*env)}),
    clip('Sleep',4,({u,m,r,leg,tail})=>{const b=sin(TAU*u);m.y=-.22+.02*b;r.Head=[.22+.03*b,0,.1];tail(.02+.002*b);
      for(const n of['Front_Left','Front_Right','Rear_Left','Rear_Right'])leg(n,0,.18)})
  ];
}
