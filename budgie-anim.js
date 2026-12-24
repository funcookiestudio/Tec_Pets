import * as THREE from 'three';
// Animações do periquito geradas em código. Eixos do mundo: X = esquerda dele, Y = cima, Z = frente.
const TAU=Math.PI*2,{sin,abs,max,min,PI}=Math;
export function budgieClips(root){
  root.updateMatrixWorld(true);
  const bones={};
  root.traverse(o=>{if(o.isBone){const P=o.parent.getWorldQuaternion(new THREE.Quaternion());
    bones[o.name]={P,Pi:P.clone().invert(),q:o.quaternion.clone(),p:o.position.clone()}}});
  const q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3();
  const giro=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
  function clip(name,dur,pose){
    const n=Math.round(dur*30),times=[],rot={},pos=[];
    for(const b in bones)rot[b]=[];
    for(let i=0;i<=n;i++){
      const u=i/n,r={},m={x:0,y:0,z:0};
      pose({u,r,m,env:sin(PI*u),
        // asa: abre (0 = fechada, 1 = aberta para o lado) e bate (sobe/desce)
        asa(abre,bate=0,lados='LR'){for(const l of lados){const s=l==='L'?1:-1;
          r['Wing_'+(l==='L'?'Left':'Right')]=giro(0,0,s*bate).multiply(giro(0,-s*1.25*abre,0)).multiply(giro(0,0,s*1.25*abre))}},
        perna(l,a){r['Leg_'+l]=[a,0,0];r['Foot_'+l]=[-a,0,0]},
        bico(a){r.Beak_Lower=[a,0,0]}});
      // o corpo inclina, mas as pernas continuam em pé
      const B=r.Body;if(B)for(const l of['Left','Right']){const L=r['Leg_'+l]||[0,0,0];r['Leg_'+l]=[L[0]-B[0],L[1]-B[1],L[2]-B[2]]}
      times.push(u*dur);
      for(const b in bones){const d=bones[b],w=r[b];if(w?.isQuaternion)q.copy(w);else q.setFromEuler(e.set(...(w||[0,0,0])));
        q.premultiply(d.Pi).multiply(d.P).multiply(d.q);rot[b].push(q.x,q.y,q.z,q.w)}
      v.set(m.x,m.y,m.z).applyQuaternion(bones.Root.Pi).add(bones.Root.p);pos.push(v.x,v.y,v.z);
    }
    const tr=Object.keys(bones).map(b=>new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,rot[b]));
    tr.push(new THREE.VectorKeyframeTrack('Root.position',times,pos));
    return new THREE.AnimationClip('BUDGIE_'+name,dur,tr);
  }
  const S=x=>sin(TAU*x),P=x=>max(0,S(x)),liso=x=>x*x*(3-2*x);
  return [
    clip('Idle',4,({u,r,asa})=>{const b=S(u*2);r.Head=[.02*b,.14*S(u),.05*S(u*2)];r.Tail=[.04*b,0,0];asa(0,.015*b)}),
    clip('Walk',.7,({u,m,r,perna,asa})=>{const A=S(u);m.y=.06*abs(A);perna('Left',-.42*A);perna('Right',.42*A);r.Body=[0,0,.05*A];r.Head=[.05*S(u*2),0,-.05*A];r.Tail=[.05*S(u*2),.08*A,0];asa(0,.03*abs(A))}),
    // voo baixo: corpo mais deitado e asas batendo
    clip('Fly',.4,({u,m,r,perna,asa,bico})=>{const b=S(u);m.y=.45-.14*b;r.Body=[.18,0,0];r.Head=[-.16,0,0];asa(1,.1+.75*b);perna('Left',.8);perna('Right',.8);r.Tail=[-.10+.05*b,0,0];bico(.1)}),
    clip('Happy',1.2,({u,m,r,perna,asa,bico})=>{const k=abs(S(u));m.y=.55*k;asa(.55*k,.35*k+.25*k*S(u*5));r.Head=[-.10*k,0,.12*S(u)];r.Tail=[.12*k,.1*S(u),0];perna('Left',.25*k);perna('Right',.25*k);bico(.25*k)}),
    // canta balançando a cabeça
    clip('Sing',2.4,({u,m,r,env,asa,bico})=>{const k=min(1,env*2.5),b=S(u*4);m.y=.05*abs(b)*k;r.Head=[(-.14+.07*b)*k,.22*S(u*2)*k,.08*S(u*2)*k];r.Body=[-.05*k,0,.03*b*k];r.Tail=[.06*b*k,0,0];asa(.04*k,.05*abs(b)*k);bico((.12+.2*abs(S(u*6)))*k)}),
    clip('Wave',1.8,({u,r,env,asa})=>{const k=liso(min(1,env*1.8));asa(.8*k,(.45+.3*S(u*4))*k,'L');r.Body=[0,0,-.06*k];r.Head=[0,.12*k,-.14*k]}),
    // bica a comida
    clip('Eat',1.6,({u,m,r,env,bico})=>{const k=liso(min(1,env*2)),b=abs(S(u*2));m.y=0;r.Body=[(.34+.10*b)*k,0,0];r.Head=[(.32+.14*b)*k,0,0];r.Tail=[.12*k,0,0];bico(.25*b*k)}),
    clip('Shake',1,({u,r,asa})=>{const k=S(u*4),f=sin(PI*u);r.Body=[0,.05*k*f,.05*k*f];r.Head=[0,-.24*k*f,.10*k*f];r.Tail=[0,.22*k*f,0];asa(.12*f,.12*abs(k)*f)}),
    clip('Look_Around',3.8,({u,r})=>{const a=S(u);r.Head=[-.04*abs(a),.62*a,.08*S(u*2)];r.Tail=[.03*S(u*2),-.05*a,0]}),
    clip('Tilt',2,({u,r,env,bico})=>{const k=liso(min(1,env*1.8));r.Head=[-.03*k,.12*k,.36*k];r.Tail=[.05*k,0,0];bico(.08*P(u*4)*k)}),
    clip('Stretch',2.4,({r,env,asa,perna})=>{const k=liso(env);asa(.85*k,.35*k);r.Body=[.08*k,0,0];r.Head=[-.12*k,0,0];r.Tail=[-.08*k,0,0];perna('Left',-.08*k);perna('Right',-.08*k)}),
    // dorme agachado, com a cabeça baixa e virada de lado
    clip('Sleep',5,({u,m,r})=>{const b=S(u);m.y=-.30+.015*b;r.Leg_Left=[-1,0,0];r.Leg_Right=[-1,0,0];r.Foot_Left=[1,0,0];r.Foot_Right=[1,0,0];r.Head=[.20+.02*b,.35,.12];r.Tail=[.10+.01*b,0,0]})
  ];
}
