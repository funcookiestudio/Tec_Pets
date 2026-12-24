import * as THREE from 'three';
// Animações feitas no Blender (<pet>-anim.bin): só as diferenças em relação à pose de repouso,
// aplicadas sobre o modelo que o jogo já usa (cores, acessórios e escala continuam iguais).
// No pet elas entram com "+" na frente, sem substituir os clipes antigos. O gato já traz as dele no cat_v5.glb.
const DADOS={};
export async function carregaAnim(k){
  if(k==='cat'||k.startsWith('egg'))return; // gato já vem completo; ovos não têm
  try{DADOS[k]??=await(await fetch(k+'-anim.bin').then(r=>{if(!r.ok)throw 0;return r})).arrayBuffer()}catch{} // sem o arquivo, o pet fica com os clipes antigos
}
// nestes o jogo é quem move o pet (pulo, giro, passo): o deslocamento do corpo sai, para não somar duas vezes
const SEM_DESLOCAR=new Set(['Furniture_Jump','Jump_Land']);
export function maisClipes(k,root){
  const b=DADOS[k];if(!b)return [];
  const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),base=4+n;
  const nos=h.nodes.map(x=>root.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(x)));
  const q=new THREE.Quaternion(),d=new THREE.Quaternion();
  return h.clips.map(([nome,dur,,trilhas])=>{
    const T=[];
    for(const [i,tipo,qt,off] of trilhas){
      const o=nos[i];if(!o||(tipo===1&&SEM_DESLOCAR.has(nome)))continue;
      const t=Float32Array.from(new Uint16Array(b.slice(base+off,base+off+qt*2)),x=>x/120),
        v=new Int16Array(b.slice(base+off+qt*2,base+off+qt*2+qt*(tipo?3:4)*2)),out=new Float32Array(v.length);
      if(!tipo)for(let j=0;j<qt;j++){d.set(v[j*4]/32767,v[j*4+1]/32767,v[j*4+2]/32767,v[j*4+3]/32767).normalize();q.copy(o.quaternion).multiply(d).toArray(out,j*4)}
      else{const r=tipo===1?o.position:o.scale;for(let j=0;j<v.length;j++){const c=j%3,x=v[j]/1000;out[j]=tipo===1?r.getComponent(c)+x:r.getComponent(c)*x}}
      const Tr=tipo?THREE.VectorKeyframeTrack:THREE.QuaternionKeyframeTrack;
      T.push(new Tr(o.name+['.quaternion','.position','.scale'][tipo],t,out));
    }
    return new THREE.AnimationClip(k.toUpperCase()+'_+'+nome,dur,T);
  });
}
