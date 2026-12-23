import * as THREE from 'three';
// Animações do pônei geradas em código. Eixos do mundo: X = esquerda dele, Y = cima, Z = frente.
const TAU=Math.PI*2,{sin,abs,max,PI}=Math,HOVER=0;
export function ponyClips(root){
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
        // perna: quadril/ombro (negativo = à frente), joelho (positivo = dobra para trás), casco
        leg(n,a,k=0,h=0){r[n]=[a,0,0];r[n+'_Lower']=[k,0,0];r[n+'_Hoof']=[h,0,0]},
        cauda(x,y=0){r.Tail_Base=[x*.5,y*.4,0];r.Tail_Seg_01=[x*.3,y*.6,0];r.Tail_Seg_02=[x*.4,y*.9,0]},
        crina(a){r.Mane_Front=[-a*.5,0,0];r.Mane_Back=[a*.6,0,0];r.Mane_Neck=[a*.5,0,0]},
        orelhas(a,b=a){r.Ear_Left=[a,0,0];r.Ear_Right=[b,0,0]}});
      times.push(i/n*dur);
      for(const b in bones){const d=bones[b];e.set(...(r[b]||[0,0,0]));q.setFromEuler(e);
        q.premultiply(d.Pi).multiply(d.P).multiply(d.q);rot[b].push(q.x,q.y,q.z,q.w)}
      v.set(m.x,m.y,0).applyQuaternion(bones.Root.Pi).add(bones.Root.p);pos.push(v.x,v.y,v.z);
    }
    const tr=Object.keys(bones).map(b=>new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,rot[b]));
    tr.push(new THREE.VectorKeyframeTrack('Root.position',times,pos));
    return new THREE.AnimationClip('PONY_'+name,dur,tr);
  }
  const FL='Front_Left_Leg',FR='Front_Right_Leg',BL='Back_Left_Leg',BR='Back_Right_Leg',S=x=>sin(TAU*x),P=x=>max(0,S(x));
  return [
    clip('Idle',4,({u,m,r,cauda,crina,orelhas})=>{const b=S(u*2);m.y=.015*b;r.Neck=[.02*b,.06*S(u),0];r.Head=[.02*b,.12*S(u),0];cauda(.04*b,.22*S(u*2));crina(.05*b);orelhas(.12*P(u*3),.12*P(u*2+.4))}),
    // trote: pernas em diagonal
    clip('Walk',.8,({u,m,r,leg,cauda,crina})=>{const A=S(u),k=.55;m.y=.07*abs(A);leg(FL,-.32*A,k*P(u+.25));leg(BR,-.30*A,k*.8*P(u+.25));leg(FR,.32*A,k*P(u+.75));leg(BL,.30*A,k*.8*P(u+.75));r.Body=[0,0,.03*A];r.Neck=[.05*S(u*2),0,0];r.Head=[-.03*S(u*2),0,0];cauda(.12+.05*S(u*2),.18*A);crina(.08*S(u*2))}),
    // galope: dianteiras e traseiras quase juntas
    clip('Run',.5,({u,m,r,leg,cauda,crina,orelhas})=>{const f=S(u),b=S(u+.45);m.y=.12+.28*P(u+.1);r.Body=[.10*S(u+.3),0,0];leg(FL,-.55*f,.9*P(u+.25));leg(FR,-.55*S(u-.08),.9*P(u+.17));leg(BL,-.5*b,.7*P(u+.7));leg(BR,-.5*S(u+.37),.7*P(u+.62));r.Neck=[.12+.08*f,0,0];r.Head=[-.08,0,0];cauda(.35+.1*f,.1*f);crina(.14+.08*f);orelhas(.2)}),
    clip('Happy',1.4,({u,m,r,env,leg,cauda,crina})=>{const k=abs(S(u));m.y=.55*k;for(const n of [FL,FR])leg(n,-.4*k,.8*k);for(const n of [BL,BR])leg(n,.3*k,.35*k);r.Body=[-.08*S(u*2),0,0];r.Head=[-.06*env,0,.14*S(u*2)];cauda(.25*env,.35*S(u*3)*env);crina(.14*S(u*2))}),
    // empina: o corpo gira sobre a garupa e as traseiras compensam
    clip('Rear',2.2,({u,m,r,env,leg,cauda,crina,orelhas})=>{const a=Math.min(1,env*1.3)*.5;m.y=.26*a/.5;r.Body=[-a,0,0];leg(BL,a);leg(BR,a);leg(FL,-.9*a+.25*S(u*4)*env,1.7*a);leg(FR,-.9*a-.25*S(u*4)*env,1.7*a);r.Neck=[.25*a,0,0];r.Head=[.2*a,0,0];cauda(-.3*a,.2*S(u*2)*env);crina(.14*env);orelhas(-.15*env)}),
    clip('Wave',1.8,({u,r,env,leg,cauda})=>{leg(FL,-.75*env,(.9+.35*S(u*4))*env,.1*env);r.Head=[0,.1*env,-.15*env];cauda(.05,.25*S(u*3)*env)}),
    clip('Nod',1.6,({u,r,env,cauda,crina,orelhas})=>{const k=S(u*3)*env;r.Neck=[.10*k,0,0];r.Head=[.14*k,0,0];crina(.12*k);orelhas(.12*env);cauda(.03,.15*S(u*2))}),
    clip('Eat',1.6,({u,r,env,leg,cauda})=>{const k=Math.min(1,env*1.8);r.Neck=[.24*k,0,0];r.Head=[.2*k+.05*abs(S(u*4)),0,0];leg(FL,-.18*k,.05*k);cauda(.03,.2*S(u*2))}),
    clip('Shake',1,({u,r,cauda,crina,orelhas})=>{const k=S(u*4);r.Body=[0,.04*k,.05*k];r.Neck=[0,.1*k,.06*k];r.Head=[0,-.22*k,.13*k];cauda(.05,.4*k);crina(.12*k);orelhas(.15*k,-.15*k)}),
    clip('Look_Around',3.8,({u,r,cauda,orelhas})=>{const a=S(u);r.Neck=[0,.16*a,0];r.Head=[-.04,.42*a,0];orelhas(.15*P(u),.15*P(u+.5));cauda(.03,.18*S(u*2))}),
    clip('Stretch',2.4,({r,m,env,leg,cauda,crina})=>{m.y=-.02*env;r.Body=[.10*env,0,0];leg(FL,-.5*env,.12*env);leg(FR,-.5*env,.12*env);leg(BL,-.1*env);leg(BR,-.1*env);r.Neck=[-.12*env,0,0];r.Head=[-.12*env,0,0];cauda(-.25*env);crina(-.1*env)}),
    // deitado, com as pernas dobradas embaixo do corpo
    clip('Sleep',5,({u,m,r,leg,cauda,orelhas})=>{const b=S(u);m.y=-1.02+.02*b;for(const n of [FL,FR])leg(n,-1.25,2.45);for(const n of [BL,BR])leg(n,-1.0,2.25);r.Neck=[.2+.02*b,0,0];r.Head=[.16+.02*b,.1,.12];cauda(-.12,.25);orelhas(.2)})
  ];
}
