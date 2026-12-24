// Memória de luzes: o painel pisca uma sequência e o jogador repete. Cada nível tem uma luz a mais e é um pouco mais rápido.
const LUZ=[['#35f3ff','▲',392],['#f5ad17','●',494],['#ff4fa8','■',587],['#39d98a','◆',698]];
const rapidez=n=>Math.max(.24,.62-n*.035);
export const jogoLuzes={id:'luzes',n:'Memória de luzes',i:'💡',d:'Repita a sequência do painel robótico.',
  pode:()=>'',
  cria(c){
    const {life}=c,nome=c.d.name;let st='',t=0,seq=[],pos=0,nivel=0,vida=1,ligada=-1,apaga=0,pago=false;
    const vai=s=>{st=s;t=0};
    const pet=(perform,sec=1.6)=>life.start({id:'mini',player:true,label:'jogando memória com você',spot:{x:c.actor.x,z:c.actor.z,yaw:0},perform,sec});
    const painel=c.el;
    const texto=h=>{painel.querySelector('.txt').innerHTML=h},luz=(i,s=.3)=>{ligada=i;apaga=s;painel.querySelectorAll('.luz').forEach((b,k)=>b.classList.toggle('on',k===i));if(i>=0)c.nota(LUZ[i][2],s)};
    const monta=()=>{c.ui('<div class="txt"></div><div class="luzes">'+LUZ.map(([cor,s],i)=>`<button class="luz" data-i="${i}" style="--c:${cor}" aria-label="Luz ${i+1}">${s}</button>`).join('')+'</div>');
      painel.querySelectorAll('.luz').forEach(b=>b.onpointerdown=e=>{e.preventDefault();toca(+b.dataset.i)})};
    const mostra=()=>{pos=0;vai('mostra');painel.classList.add('trava');texto(`<b>Nível ${nivel+1}</b> · Olhe com atenção...`)};
    const proximo=()=>{let n;do n=Math.random()*LUZ.length|0;while(seq.length>1&&seq.at(-1)===n&&seq.at(-2)===n);seq.push(n);mostra()};
    const novo=()=>{seq=[];nivel=0;vida=1;pago=false;monta();seq.push(Math.random()*LUZ.length|0,Math.random()*LUZ.length|0);proximo()};
    const toca=i=>{if(st!=='joga')return;luz(i,.25);
      if(i!==seq[pos]){c.som(140,2);pet('look',2);if(vida>0){vida--;texto(`Quase! Você tem mais uma chance. Olhe de novo...`);vai('erro')}else acaba();return}
      if(++pos===seq.length){nivel++;texto(`<b>✔ Nível ${nivel} completo!</b>`);c.fx('heart');if(nivel%2)pet('love');vai('certo')}else texto(`<b>Nível ${nivel+1}</b> · ${pos} de ${seq.length}`)};
    const acaba=()=>{if(pago)return;pago=true;vai('fim');luz(-1);const g=c.premio({nivel});pet(nivel>2?'love':'greet',2.5);
      c.ui(`<p><b>${g.recorde&&nivel?'🏆 Novo recorde! ':''}Você chegou ao nível ${nivel}</b><br>🎾 +${g.fun}${g.moedas?` · 🪙 +${g.moedas}`:''}${g.cheio?'':' · prêmio cheio volta amanhã'}<br>${nome} ${nivel>2?'ficou impressionado com':'adorou jogar com'} você!</p>`,[['💡 Jogar de novo',novo],['Sair',c.sai]])};
    c.camera(c.actor.x,c.actor.z,true);pet('greet',2);novo();
    return {
      tecla(k){const i='1234'.indexOf(k);if(i>=0&&k)toca(i)},
      update(dt){t+=dt;if(ligada>=0&&(apaga-=dt)<=0)luz(-1);
        const r=rapidez(nivel);
        if(st==='mostra'){if(t>.7+pos*r*1.45&&pos<seq.length){luz(seq[pos],r);pos++}else if(pos===seq.length&&t>.7+pos*r*1.45){pos=0;vai('joga');painel.classList.remove('trava');texto(`<b>Nível ${nivel+1}</b> · Sua vez!`)}}
        else if(st==='certo'&&t>1.1)proximo();else if(st==='erro'&&t>1.6)mostra();
      },
      fim(){st='fora'},
      get estado(){return {st,seq:[...seq],nivel,vida}}
    };
  }};
