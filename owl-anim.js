import * as THREE from 'three';
// Animações da coruja geradas em código. Eixos do mundo: X = esquerda dela, Y = cima, Z = frente.
const TAU=Math.PI*2,{sin,abs,max,PI}=Math,HOVER=0;
export function owlClips(root){
  root.updateMatrixWorld(true);
  const bones={};
  root.traverse(o=>{if(o.isBone){const P=o.parent.getWorldQuaternion(new THREE.Quaternion());
    bones[o.name]={P,Pi:P.clone().invert(),q:o.quaternion.clone(),p:o.position.clone()}}});
  const q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3();
  function clip(name,dur,pose){
    const n=Math.round(dur*30),times=[],rot={},pos=[];
    for(const b in bones)rot[b]=[];
    for(let i=0;i<=n;i++){
      const u=i/n,r={},m={x:0,y:HOVER};
      pose({u,r,m,env:abs(sin(PI*u)),
        // asas: 0 = repouso, ~1 = aberta. leque separa as penas
        wings(a,b=a){r.Wing_Left=[0,0,a];r.Wing_Right=[0,0,-b]},
        leque(a){for(const s of ['Left','Right'])for(const [n,k] of [['Outer_01',1],['Outer_02',.7],['Outer_03',.35],['Mid_01',-.2],['Mid_02',-.6],['Mid_03',-1]])r['Feather_'+n+'_'+s]=[-a*k,0,0]},
        toes(a){for(const s of ['Left','Right'])for(const i of [1,2,3])r['Toe_'+s+'_0'+i]=[a,0,0]},
        tufos(a){r.Ear_Tuft_Left=[a,0,0];r.Ear_Tuft_Right=[a,0,0]}});
      times.push(i/n*dur);
      for(const b in bones){const d=bones[b];e.set(...(r[b]||[0,0,0]));q.setFromEuler(e);
        q.premultiply(d.Pi).multiply(d.P).multiply(d.q);rot[b].push(q.x,q.y,q.z,q.w)}
      v.set(m.x,m.y,0).applyQuaternion(bones.Root.Pi).add(bones.Root.p);pos.push(v.x,v.y,v.z);
    }
    const tr=Object.keys(bones).map(b=>new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,rot[b]));
    tr.push(new THREE.VectorKeyframeTrack('Root.position',times,pos));
    return new THREE.AnimationClip('OWL_'+name,dur,tr);
  }
  // passo curto e gingado: a perna vai pouco à frente (até 0.1 rad) para o pé não tocar a barriga
  const anda=(passo,ginga,sobe,asa)=>({u,m,r,wings,tufos})=>{const w=sin(TAU*u);m.y=sobe*abs(w);r.Body=[0,0,ginga*w];r.Head=[0,0,-ginga*w*.8];r.Leg_Left=[max(-.1,-passo*w),0,-ginga*w];r.Leg_Right=[max(-.1,passo*w),0,-ginga*w];r.Tail=[0,ginga*w,0];wings(asa+.05*abs(w));tufos(.06*w)};
  return [
    clip('Idle',4,({u,r,wings,tufos})=>{const b=sin(TAU*u*2);r.Head=[.015*b,.12*sin(TAU*u),0];r.Tail=[.05*b,0,0];wings(.03+.025*b);tufos(.05*b)}),
    clip('Walk',.8,anda(.28,.1,.12,.05)),
    // voo baixo
    clip('Run',.5,({u,m,r,wings,leque,toes})=>{const w=sin(TAU*u);m.y=1.5-.22*w;r.Body=[.3,0,0];r.Head=[-.24,0,0];wings(.55+.5*w);leque(.12);r.Leg_Left=[.3,0,0];r.Leg_Right=[.3,0,0];r.Tail=[-.1*w,0,0];toes(.3)}),
    clip('Happy',1.4,({u,m,r,env,wings,leque})=>{m.y=.7*abs(sin(TAU*u));wings(.35*env+.45*abs(sin(TAU*u*3)));leque(.1*env);r.Head=[0,0,.13*sin(TAU*u*2)]}),
    clip('Fly',2,({u,m,r,env,wings,leque,toes})=>{m.y=1.7*env;wings((.55+.5*sin(TAU*u*5))*env);leque(.12*env);toes(.3*env);r.Leg_Left=[.25*env,0,0];r.Leg_Right=[.25*env,0,0];r.Tail=[.1*sin(TAU*u*5)*env,0,0]}),
    clip('Wave',1.8,({u,r,env,wings})=>{wings((.85+.25*sin(TAU*u*4))*env,0);r.Head=[0,0,-.13*env]}),
    // cabeça curiosa, de lado: jeito de coruja
    clip('Tilt',2.6,({u,r,wings,tufos})=>{const k=sin(TAU*u),s=Math.sign(k)*Math.min(1,abs(k)*2.2);r.Head=[0,.25*s,.14*s];wings(.03);tufos(-.1*abs(s))}),
    clip('Eat',1.5,({u,r,wings,m})=>{const k=abs(sin(TAU*u));r.Body=[.12*k,0,0];r.Head=[.05*abs(sin(TAU*u*4)),0,0];r.Leg_Left=[-.12*k,0,0];r.Leg_Right=[-.12*k,0,0];r.Tail=[.12*k,0,0];wings(.12*k)}),
    clip('Shake',1,({u,r,wings,leque})=>{const k=sin(TAU*u*4);r.Body=[0,.15*k,0];r.Head=[0,-.3*k,.06*k];r.Leg_Left=r.Leg_Right=[0,-.15*k,0];wings(.35+.2*k,.35-.2*k);leque(.1*k)}),
    clip('Look_Around',4,({u,r,wings})=>{const k=sin(TAU*u);r.Head=[0,.7*Math.sign(k)*Math.min(1,abs(k)*1.8),0];wings(.03)}),
    clip('Stretch',2.4,({r,env,wings,leque,toes,tufos})=>{wings(1.05*env);leque(.14*env);r.Head=[-.12*env,0,0];r.Tail=[-.15*env,0,0];toes(-.15*env);tufos(.15*env)}),
    clip('Sleep',4.5,({u,r,m,wings,tufos})=>{const b=sin(TAU*u);r.Head=[.06+.01*b,0,.12];wings(-.06+.02*b);r.Tail=[.05*b,0,0];tufos(.2);m.y=.012*b})
  ];
}
