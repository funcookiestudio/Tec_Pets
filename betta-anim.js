import * as THREE from 'three';
// Animações do betta geradas em código. Ele flutua. Eixos do mundo: X = esquerda dele, Y = cima, Z = frente.
const TAU=Math.PI*2,{sin,abs,PI}=Math,HOVER=2.4;
export function bettaClips(root){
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
        // nado: onda do corpo até a ponta da cauda (k voltas por ciclo)
        nada(a,k){const w=d=>a*sin(TAU*(u*k-d));r.Head=[0,-w(0)*.35,0];r.Tail_Base=[0,w(.1),0];r.Tail_Segment_01=[0,w(.22),0];r.Tail_Segment_02=[0,w(.36),0]},
        // leque: positivo abre, negativo fecha
        leque(a){for(const t of ['Tail_Fan_','Tail_Fan_Tip_']){r[t+'Upper']=[a,0,0];r[t+'Lower']=[-a,0,0]}},
        peito(e2,d=e2){r.Pectoral_Left=[0,e2,0];r.Pectoral_Right=[0,-d,0]},
        fins(a){r.Dorsal_Fin=[0,0,a];r.Anal_Fin=[0,0,-a];r.Pelvic_Left=[a,0,a];r.Pelvic_Right=[a,0,-a]}});
      times.push(i/n*dur);
      for(const b in bones){const d=bones[b];e.set(...(r[b]||[0,0,0]));q.setFromEuler(e);
        q.premultiply(d.Pi).multiply(d.P).multiply(d.q);rot[b].push(q.x,q.y,q.z,q.w)}
      v.set(m.x,m.y,0).applyQuaternion(bones.Root.Pi).add(bones.Root.p);pos.push(v.x,v.y,v.z);
    }
    const tr=Object.keys(bones).map(b=>new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,rot[b]));
    tr.push(new THREE.VectorKeyframeTrack('Root.position',times,pos));
    return new THREE.AnimationClip('BETTA_'+name,dur,tr);
  }
  const boia=(u,m,k=1,a=.14)=>{m.y+=a*sin(TAU*u*k)};
  return [
    clip('Idle',4,({u,m,nada,leque,peito,fins})=>{boia(u,m);nada(.09,2);leque(.04*sin(TAU*u));peito(.25*sin(TAU*u*4));fins(.08*sin(TAU*u*2))}),
    clip('Walk',1.2,({u,m,nada,peito,fins,leque})=>{boia(u,m,2,.07);nada(.22,1);leque(-.05);peito(.3*sin(TAU*u*2));fins(.12*sin(TAU*u))}),
    clip('Run',.6,({u,m,nada,peito,fins,leque})=>{boia(u,m,2,.05);nada(.34,1);leque(-.18);peito(-.35);fins(.18*sin(TAU*u))}),
    clip('Happy',1.6,({u,m,r,env,nada,leque,peito})=>{m.y+=.7*env;r.Body=[0,0,TAU*u*u*(3-2*u)];nada(.25*env,3);leque(.2*env);peito(.5*env)}),
    clip('Flare',2.2,({u,m,r,env,leque,peito,fins,nada})=>{r.Body=[-.12*env,0,0];leque(.32*env);peito(.6*env+.1*env*sin(TAU*u*6));fins(.2*env*sin(TAU*u*3));nada(.08*env,3)}),
    clip('Wave',1.8,({u,r,env,peito,nada})=>{r.Body=[0,0,.2*env];peito(0,(.7+.4*sin(TAU*u*4))*env);nada(.1,2)}),
    clip('Eat',1.5,({u,r,m,nada,leque,peito})=>{const k=abs(sin(TAU*u));r.Body=[.3*k,0,0];r.Head=[.12*abs(sin(TAU*u*4)),0,0];leque(.06*k);peito(.3*sin(TAU*u*4));m.y-=.25*k}),
    clip('Shake',1,({u,r,nada,peito})=>{nada(.18,3);r.Body=[0,.12*sin(TAU*u*4),.25*sin(TAU*u*4)];peito(.4*sin(TAU*u*6))}),
    clip('Look_Around',3.6,({u,m,r,nada,peito})=>{boia(u,m);nada(.06,2);r.Body=[0,.55*sin(TAU*u),0];peito(.2*sin(TAU*u*4))}),
    clip('Stretch',2.4,({r,env,leque,peito,fins})=>{r.Body=[-.3*env,0,0];leque(.28*env);peito(.55*env);fins(-.15*env)}),
    clip('Sleep',5,({u,m,r,leque,peito,fins})=>{m.y+=.4-HOVER+.05*sin(TAU*u);r.Body=[.08,0,.06*sin(TAU*u)];leque(-.22+.02*sin(TAU*u));peito(-.15+.05*sin(TAU*u*2));fins(.03*sin(TAU*u))})
  ];
}
