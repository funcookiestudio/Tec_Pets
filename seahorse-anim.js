import * as THREE from 'three';
// Animações do cavalo-marinho geradas em código. Eixos do mundo: X = esquerda dele, Y = cima, Z = frente.
// Ele nada em pé: flutua, a nadadeira das costas vibra e a cauda enrola e desenrola.
const TAU=Math.PI*2,{sin,abs,max,min,PI}=Math,HOVER=.55,LADO=.75;
export function seahorseClips(root){
  root.updateMatrixWorld(true);
  const bones={};
  root.traverse(o=>{if(o.isBone){const P=o.parent.getWorldQuaternion(new THREE.Quaternion());
    bones[o.name]={P,Pi:P.clone().invert(),q:o.quaternion.clone(),p:o.position.clone()}}});
  const q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3();
  function clip(name,dur,pose){
    const n=Math.round(dur*30),times=[],rot={},pos=[];
    for(const b in bones)rot[b]=[];
    for(let i=0;i<=n;i++){
      const u=i/n,r={},m={x:0,y:HOVER,z:0};
      pose({u,r,m,env:sin(PI*u),
        // cauda: enrola (+) ou desenrola (-) e balança de lado
        cauda(enrola,lado=0,fase=0){for(let k=1;k<=6;k++)r['Tail_0'+k]=[enrola*(.5+k*.12),lado*sin(fase-k*.5)*.4,lado*sin(fase-k*.5)*.5]},
        fin(a){r.Dorsal_Fin=[0,a,0]}});
      if(name!=='Walk'&&name!=='Run')r.Root=[0,(r.Root?.[1]||0)+LADO,0]; // parado, mostra o perfil
      times.push(u*dur);
      for(const b in bones){const d=bones[b];e.set(...(r[b]||[0,0,0]));q.setFromEuler(e);
        q.premultiply(d.Pi).multiply(d.P).multiply(d.q);rot[b].push(q.x,q.y,q.z,q.w)}
      v.set(m.x,m.y,m.z).applyQuaternion(bones.Root.Pi).add(bones.Root.p);pos.push(v.x,v.y,v.z);
    }
    const tr=Object.keys(bones).map(b=>new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,rot[b]));
    tr.push(new THREE.VectorKeyframeTrack('Root.position',times,pos));
    return new THREE.AnimationClip('SEAHORSE_'+name,dur,tr);
  }
  const S=x=>sin(TAU*x),P=x=>max(0,S(x)),liso=x=>x*x*(3-2*x);
  return [
    clip('Idle',4,({u,m,r,cauda,fin})=>{m.y+=.12*S(u);r.Body=[.025*S(u+.2),0,.02*S(u)];r.Neck=[-.02*S(u+.2),0,0];r.Head=[.03*S(u*2),.08*S(u),0];cauda(.05*S(u),.10,TAU*u);fin(.22*S(u*8))}),
    clip('Walk',1.2,({u,m,r,cauda,fin})=>{m.y+=.07*S(u);r.Body=[.16+.03*S(u),0,.04*S(u)];r.Neck=[-.06,0,0];r.Head=[-.09,0,-.03*S(u)];cauda(-.03+.06*S(u),.22,TAU*u);fin(.38*S(u*5))}),
    clip('Run',.8,({u,m,r,cauda,fin})=>{m.y+=.10*S(u);r.Body=[.34+.05*S(u),0,.05*S(u)];r.Neck=[-.13,0,0];r.Head=[-.18,0,0];cauda(-.12+.09*S(u),.30,TAU*u);fin(.5*S(u*6))}),
    // pirueta: gira em volta de si, com a cauda bem enrolada
    clip('Happy',1.8,({u,m,r,env,cauda,fin})=>{m.y+=.6*env;r.Root=[0,TAU*liso(u),0];r.Body=[-.10*env,0,0];r.Head=[-.08*env,0,.10*S(u*3)*env];cauda(.10*env,.12,TAU*u*2);fin(.45*S(u*9))}),
    clip('Bounce',1.4,({u,m,r,cauda,fin})=>{const k=abs(S(u));m.y+=.5*k;r.Body=[.06*S(u*2),0,.08*S(u)];r.Head=[-.05*k,0,.12*S(u)];cauda(.12-.22*k,.08,TAU*u);fin(.4*S(u*7))}),
    clip('Nod',1.6,({u,m,r,env,cauda,fin})=>{const k=S(u*3)*env;m.y+=.05*env;r.Neck=[.10*k,0,0];r.Head=[.14*k,0,.10*env];cauda(.04*k,.10,TAU*u);fin(.25*S(u*7))}),
    // suga a comida: focinho para baixo e puxões curtos
    clip('Eat',1.6,({u,m,r,env,cauda,fin})=>{const k=liso(min(1,env*2)),b=abs(S(u*3));m.y-=.18*k;r.Body=[.24*k,0,0];r.Neck=[.10*k,0,0];r.Head=[(.14+.08*b)*k,0,0];cauda(.06*k,.08,TAU*u);fin(.25*S(u*7))}),
    clip('Shake',1,({u,m,r,cauda,fin})=>{const f=sin(PI*u),k=S(u*4)*f;r.Body=[0,.16*k,.05*k];r.Head=[0,-.22*k,.10*k];cauda(0,.35*f,TAU*u*4);fin(.5*S(u*8)*f)}),
    clip('Look_Around',3.8,({u,m,r,cauda,fin})=>{const a=S(u);m.y+=.08*S(u*2);r.Body=[0,.28*a,0];r.Neck=[0,.10*a,0];r.Head=[-.04*abs(a),.24*a,.05*S(u*2)];cauda(.03*S(u*2),.12,TAU*u);fin(.22*S(u*9))}),
    // espreguiça: desenrola a cauda e ergue o focinho
    clip('Stretch',2.6,({u,m,r,env,cauda,fin})=>{const k=liso(env);m.y+=.35*k;r.Body=[-.10*k,0,0];r.Neck=[-.08*k,0,0];r.Head=[-.16*k,0,0];cauda(-.34*k,.05*k,TAU*u);fin(.35*k*S(u*10))}),
    // dorme perto do chão, cabeça baixa e cauda mais enrolada
    clip('Sleep',5,({u,m,r,cauda,fin})=>{const b=S(u);m.y=.12+.05*b;r.Body=[.08+.01*b,0,.05];r.Neck=[.10,0,0];r.Head=[.17+.015*b,.06,.06];cauda(.08+.02*b,.05,TAU*u);fin(.06*S(u*2))})
  ];
}
