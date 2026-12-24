import {jogoBola} from './jogo-bola.js';
import {jogoLuzes} from './jogo-luzes.js';
// Sistema de minijogos. Para criar outro: um arquivo com {id,n,i,d,pode(d),cria(c)} e uma entrada em JOGOS.
// cria(c) devolve {update(dt), down?, move?, up?, tecla?, fim?}; c traz a cena, o pet, a interface e c.premio().
export const JOGOS=[jogoBola,jogoLuzes];
// Prêmios num lugar só. porDia: partidas (ou lançamentos) por pet que valem prêmio cheio; depois disso sobra um pouco de diversão.
export const PREMIOS={
  bola:{fun:10,love:2,bond:1,energy:-5,clean:-2,porDia:10,alvo:{fun:5}},
  luzes:{funPorNivel:3,funMax:15,bond:1,energy:-2,moedaPorNivel:2,moedaMax:10,porDia:5},
  depois:{fun:2},moedasPorDia:20
};
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
// contadores do dia, no save: valem para o jogo todo (moedas) e para cada pet (prêmios cheios)
export function contas(save,d,hoje){
  if(!obj(save.mini))save.mini={};if(save.mini.dia!==hoje){save.mini.dia=hoje;save.mini.moedas=0}
  if(!obj(d.mini)||d.mini.dia!==hoje)d.mini={dia:hoje};
  if(!Number.isFinite(save.mini.moedas))save.mini.moedas=0;return [save.mini,d.mini];
}
// calcula e aplica o prêmio uma única vez; devolve o que foi ganho
export function premia(save,d,hoje,id,r,add,vinculo){
  const [g,p]=contas(save,d,hoje),R=PREMIOS[id],cheio=(p[id]||0)<R.porDia,ganho={fun:0,moedas:0,cheio};
  add(d,'energy',R.energy);if(R.clean)add(d,'clean',R.clean);
  if(!cheio)ganho.fun=PREMIOS.depois.fun;
  else{p[id]=(p[id]||0)+1;
    ganho.fun=id==='luzes'?Math.min(R.funMax,R.funPorNivel*r.nivel):R.fun+(r.alvo?R.alvo.fun:0);if(R.love)add(d,'love',R.love);
    if(id!=='luzes'||r.nivel>0)vinculo(R.bond);
    if(R.moedaPorNivel){ganho.moedas=Math.max(0,Math.min(R.moedaMax,R.moedaPorNivel*r.nivel,PREMIOS.moedasPorDia-g.moedas));g.moedas+=ganho.moedas;save.coins+=ganho.moedas}}
  add(d,'fun',ganho.fun);
  if(id==='luzes'&&r.nivel>(g.rec||0)){g.rec=r.nivel;ganho.recorde=true}
  return ganho;
}
