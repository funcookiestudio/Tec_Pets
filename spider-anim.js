import * as THREE from 'three';
// Animações da aranha geradas em código. Eixos do mundo: X = esquerda dela, Y = cima, Z = frente.
// Cada pata tem um alvo no chão e as juntas são calculadas a partir dele: o corpo se mexe e os pés não escorregam.
const TAU=Math.PI*2,{sin,cos,abs,max,min,PI,hypot,atan2,acos}=Math,UP=new THREE.Vector3(0,1,0);
const PARES=['Front','MidFront','MidRear','Rear'],LADOS=['Left','Right'];
export function spiderClips(root){
  root.updateMatrixWorld(true);
  const bones={},wp=n=>root.getObjectByName(n).getWorldPosition(new THREE.Vector3());
  root.traverse(o=>{if(o.isBone){const P=o.parent.getWorldQuaternion(new THREE.Quaternion());
    bones[o.name]={P,Pi:P.clone().invert(),q:o.quaternion.clone(),p:o.position.clone()}}});
  const quadril=wp('Body'),pernas=[];
  PARES.forEach((par,i)=>LADOS.forEach((lado,j)=>{
    const n=`Leg_${par}_${lado}`,H=wp(n),K=wp(n+'_Segment_02'),T=wp(n+'_Segment_03');
    // o osso da ponta não guarda o comprimento: o pé fica na direção da canela, em y = .05
    const s=lado==='Left'?1:-1,F=new THREE.Vector3(...{Front:[3.63*s,.05,3.21],MidFront:[4.63*s,.05,1.35],MidRear:[4.64*s,.05,-1.08],Rear:[3.93*s,.05,-2.95]}[par]);
    const d=F.clone().sub(H).setY(0),ro=d.length();d.divideScalar(ro);
    const k=K.clone().sub(H),kr=k.dot(d),L1=hypot(kr,k.y),fr=ro-kr,fy=F.y-H.y-k.y;
    pernas.push({n,H,F,s,i,j,d,az:atan2(d.x,d.z),L1,L2:hypot(fr,fy),t1:atan2(k.y,kr),t2:atan2(fy,fr),eixo:d.clone().cross(UP)});
  }));
  const q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),qb=new THREE.Quaternion(),g=new THREE.Quaternion();
  function ik(p,f,m,r){
    qb.setFromEuler(e.set(...(r.Body||[0,0,0]))).invert();
    v.copy(p.F).add(g3.set(...(f||[0,0,0]))).sub(quadril).sub(g3.set(m.x,m.y,m.z)).applyQuaternion(qb).add(quadril).sub(p.H);
    const ro=hypot(v.x,v.z),D=min(p.L1+p.L2-.02,max(abs(p.L1-p.L2)+.05,hypot(ro,v.y)));
    const t1=atan2(v.y,ro)+acos(max(-1,min(1,(p.L1**2+D*D-p.L2**2)/(2*p.L1*D))));
    const t2=atan2(v.y-p.L1*sin(t1),ro-p.L1*cos(t1)),a=t1-p.t1;let y=atan2(v.x,v.z)-p.az;y=atan2(sin(y),cos(y));
    r[p.n]=new THREE.Quaternion().setFromAxisAngle(UP,y).multiply(g.setFromAxisAngle(p.eixo,a));
    r[p.n+'_Segment_02']=new THREE.Quaternion().setFromAxisAngle(p.eixo,t2-p.t2-a);
  }
  const g3=new THREE.Vector3();
  function clip(name,dur,pose){
    const n=Math.round(dur*30),times=[],rot={},pos=[];
    for(const b in bones)rot[b]=[];
    for(let i=0;i<=n;i++){
      const u=i/n,r={},f={},m={x:0,y:0,z:0};
      pose({u,r,m,env:sin(PI*u),
        // pé: deslocamento a partir do lugar de descanso (x para fora, y para cima, z para a frente)
        pe(par,lado,x,y,z=0){f[`Leg_${par}_${lado}`]=[lado==='Left'?x:-x,y,z]},
        boca(a){r.Mandible_Left=[0,0,a];r.Mandible_Right=[0,0,-a]}});
      for(const p of pernas)ik(p,f[p.n],m,r);
      times.push(u*dur);
      for(const b in bones){const d=bones[b],w=r[b];if(w?.isQuaternion)q.copy(w);else q.setFromEuler(e.set(...(w||[0,0,0])));
        q.premultiply(d.Pi).multiply(d.P).multiply(d.q);rot[b].push(q.x,q.y,q.z,q.w)}
      v.set(m.x,m.y,m.z).applyQuaternion(bones.Root.Pi).add(bones.Root.p);pos.push(v.x,v.y,v.z);
    }
    const tr=Object.keys(bones).map(b=>new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,rot[b]));
    tr.push(new THREE.VectorKeyframeTrack('Root.position',times,pos));
    return new THREE.AnimationClip('SPIDER_'+name,dur,tr);
  }
  const S=x=>sin(TAU*x),P=x=>max(0,S(x)),suave=x=>x*x*(3-2*x);
  // passo: quatro patas apoiadas (vão para trás na velocidade do corpo) e quatro no ar, alternando
  const RECUO=[-.38,.05,.05,.05];
  const passo=(u,pe,passada,alto)=>PARES.forEach((par,i)=>LADOS.forEach((lado,j)=>{
    const t=(u+(i+j)%2*.5)%1,ar=t>=.5,k=ar?suave((t-.5)*2):t*2;
    pe(par,lado,0,ar?alto*sin(PI*k):0,RECUO[i]+passada*(ar?k-.5:.5-k));
  }));
  return [
    clip('Idle',4,({u,m,r,boca})=>{const b=S(u*2);m.y=.05*b;r.Head=[.02*b,.08*S(u),0];r.Abdomen=[-.03*b,.04*S(u),0];boca(.10*P(u*3))}),
    clip('Walk',.8,({u,m,r,pe,boca})=>{passo(u,pe,.87,.42);m.y=.05*abs(S(u));r.Body=[0,.025*S(u),.02*S(u)];r.Head=[0,-.03*S(u),0];r.Abdomen=[.02*S(u*2),-.05*S(u),0];boca(.04)}),
    clip('Run',.4,({u,m,r,pe,boca})=>{passo(u,pe,1.0,.5);m.y=.08+.07*abs(S(u));r.Body=[.03,.035*S(u),.025*S(u)];r.Head=[-.03,-.04*S(u),0];r.Abdomen=[-.05+.03*S(u*2),-.06*S(u),0];boca(.08)}),
    clip('Happy',1.2,({u,m,r,pe,boca})=>{const k=abs(S(u)),ar=max(0,k-.35)/.65;m.y=-.28*(1-k)*sin(PI*u*2)**2+.75*ar;for(const p of PARES)for(const l of LADOS)pe(p,l,.12*ar,.62*ar);r.Body=[0,0,.05*S(u)];r.Abdomen=[-.12*ar,.08*S(u*2),0];r.Head=[-.06*ar,0,0];boca(.2*k)}),
    // dança: ergue as patas da frente e gira o corpo de um lado para o outro
    clip('Dance',2.4,({u,m,r,env,pe,boca})=>{const k=min(1,env*2.2),b=S(u*3);m.x=.42*b*k;m.y=.12*k+.1*abs(S(u*3))*k;m.z=-.3*k;r.Body=[-.14*k,0,.07*b*k];
      pe('Front','Left',(.35+.3*b)*k,(3.4+.45*b)*k,.1*k);pe('Front','Right',(.35-.3*b)*k,(3.4-.45*b)*k,.1*k);r.Abdomen=[-.12*k,.12*b*k,0];r.Head=[.02*k,0,.06*b*k];boca(.18*abs(b)*k)}),
    clip('Wave',1.8,({u,m,r,env,pe,boca})=>{const k=min(1,env*2),b=S(u*4)*k;m.x=-.18*k;m.z=-.15*k;r.Body=[-.06*k,0,-.04*k];pe('Front','Left',.35*k+.45*b,3.7*k,.1*k);r.Head=[0,.06*k,-.06*k];r.Abdomen=[-.04*k,.08*S(u*3)*k,0];boca(.12*k)}),
    clip('Eat',1.6,({u,m,r,env,boca})=>{const k=min(1,env*2);m.y=-.32*k;m.z=.12*k;r.Body=[.13*k,0,0];r.Head=[(.06+.04*S(u*4))*k,0,0];r.Abdomen=[-.08*k,0,0];boca((.12+.14*S(u*6))*k)}),
    clip('Shake',1,({u,m,r,boca})=>{const k=S(u*4);m.x=.09*k;r.Body=[0,.05*k,.05*k];r.Head=[0,-.08*k,.06*k];r.Abdomen=[0,.13*k,0];boca(.06)}),
    // olha em volta girando o corpo sobre as patas paradas
    clip('Look_Around',3.8,({u,m,r,boca})=>{const a=S(u);r.Body=[-.03*abs(a),.20*a,0];r.Head=[-.05*abs(a),.12*a,0];r.Abdomen=[0,-.06*a,0];m.y=.08*abs(a);boca(.08*P(u*3))}),
    clip('Stretch',2.4,({m,r,env,pe,boca})=>{const k=suave(env);m.y=-.38*k;m.z=-.5*k;r.Body=[-.05*k,0,0];pe('Front','Left',.1*k,0,.45*k);pe('Front','Right',.1*k,0,.45*k);r.Head=[-.1*k,0,0];r.Abdomen=[-.14*k,0,0];boca(.22*k)}),
    // dorme agachada, com as patas recolhidas
    clip('Sleep',5,({u,m,r,pe,boca})=>{const b=S(u);m.y=-.72+.03*b;r.Head=[.05+.015*b,0,0];r.Abdomen=[.05+.02*b,0,0];pe('Front','Left',-.1,0,-.35);pe('Front','Right',-.1,0,-.35);for(const l of LADOS){pe('MidFront',l,-.35,0);pe('MidRear',l,-.35,0);pe('Rear',l,-.2,0,.1)}boca(0)})
  ];
}
