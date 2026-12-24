import * as THREE from 'three';
// Animações do peixe-palhaço geradas em código. Ele flutua. Eixos do mundo: X = esquerda dele, Y = cima, Z = frente.
const TAU=Math.PI*2,{sin,abs,PI}=Math,HOVER=2.4;
export function clownClips(root){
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
        // nado: o rabo balança atrás do corpo (k voltas por ciclo)
        nada(a,k){const w=d=>a*sin(TAU*(u*k-d));r.Body=[0,-w(0)*.3,0];r.Tail_Base=[0,w(.12),0];r.Tail_Left=[0,w(.28)*.8,0];r.Tail_Right=[0,w(.28)*.8,0]},
        // lobos da cauda: positivo abre, negativo fecha
        leque(a){for(const [t,s] of [['Tail_Left',1],['Tail_Right',-1]]){const b=r[t]||[0,0,0];r[t]=[b[0]+a*s,b[1],b[2]]}},
        peito(e2,d=e2){r.Pectoral_Left=[0,e2,0];r.Pectoral_Right=[0,-d,0]},
        fins(a){r.Dorsal_Fin=[0,0,a];r.Anal_Fin=[0,0,-a];r.Pelvic_Left=[a,0,a];r.Pelvic_Right=[a,0,-a]}});
      times.push(i/n*dur);
      for(const b in bones){const d=bones[b];e.set(...(r[b]||[0,0,0]));q.setFromEuler(e);
        q.premultiply(d.Pi).multiply(d.P).multiply(d.q);rot[b].push(q.x,q.y,q.z,q.w)}
      v.set(m.x,m.y,0).applyQuaternion(bones.Root.Pi).add(bones.Root.p);pos.push(v.x,v.y,v.z);
    }
    const tr=Object.keys(bones).map(b=>new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,rot[b]));
    tr.push(new THREE.VectorKeyframeTrack('Root.position',times,pos));
    return new THREE.AnimationClip('CLOWN_'+name,dur,tr);
  }
  const boia=(u,m,k=1,a=.14)=>{m.y+=a*sin(TAU*u*k)};
  return [
    clip('Idle',3.2,({u,m,nada,peito,fins})=>{boia(u,m);nada(.14,2);peito(.35*sin(TAU*u*4));fins(.07*sin(TAU*u*2))}),
    clip('Walk',.9,({u,m,nada,peito,fins})=>{boia(u,m,2,.08);nada(.38,1);peito(.35*sin(TAU*u*2));fins(.08*sin(TAU*u))}),
    clip('Run',.45,({u,m,nada,peito,leque})=>{boia(u,m,2,.05);nada(.55,1);leque(-.08);peito(-.3)}),
    clip('Happy',1.4,({u,m,r,env,nada,peito})=>{m.y+=.6*env;nada(.3*env,3);r.Body=[-TAU*u*u*(3-2*u),0,0];m.y+=.5*env;peito(.5*env)}),
    clip('Wiggle',1.6,({u,m,r,env,nada,peito,leque})=>{boia(u,m,4,.1);nada(.5*env,4);r.Body=[0,.35*sin(TAU*u*4)*env,.12*sin(TAU*u*4)*env];leque(.12*env);peito(.45*env*sin(TAU*u*6))}),
    clip('Wave',1.8,({u,r,env,peito,nada})=>{nada(.14,2);r.Body=[0,0,.2*env];peito(0,(.6+.45*sin(TAU*u*4))*env)}),
    clip('Eat',1.4,({u,r,m,nada,peito})=>{const k=abs(sin(TAU*u));nada(.16,2);r.Body=[.32*k,0,0];r.Head=[.05*abs(sin(TAU*u*4)),0,0];peito(.3*sin(TAU*u*4));m.y-=.25*k}),
    clip('Shake',1,({u,r,nada,peito})=>{nada(.25,3);r.Body=[0,.14*sin(TAU*u*4),.3*sin(TAU*u*4)];peito(.4*sin(TAU*u*6))}),
    clip('Look_Around',3.2,({u,m,r,nada,peito})=>{boia(u,m);nada(.12,2);r.Body=[0,.6*sin(TAU*u),0];peito(.25*sin(TAU*u*4))}),
    clip('Stretch',2.2,({r,env,nada,leque,peito,fins})=>{nada(.05,1);r.Body=[-.28*env,0,0];leque(.16*env);peito(.5*env);fins(-.12*env)}),
    clip('Sleep',5,({u,m,r,nada,peito,fins})=>{m.y+=.15-HOVER+.05*sin(TAU*u);nada(.04,1);r.Body=[.06,0,.1+.05*sin(TAU*u)];peito(-.15+.05*sin(TAU*u*2));fins(.03*sin(TAU*u))})
  ];
}
