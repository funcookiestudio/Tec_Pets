// Interface: troca os emojis de botões e painéis pelos ícones desenhados (ui-*.webp).
// O emoji continua dentro da marca <e-i> (escondido), então o texto da página não muda para o resto do jogo.
const ICONES={'🪙':'moeda','🍖':'comida','⚡':'energia','🎾':'bola','🫧':'banho','💙':'amor','📖':'album','💼':'rotina','🎯':'missoes','🛍':'petshop',
 '🛋':'loja-moveis','👁':'olho','🛏':'cama','🛁':'banheira','🍽':'cozinha','🎥':'seguir','✨':'interagir','📣':'chamar','💬':'conversar','🍬':'petisco',
 '🕹':'minijogos','🙈':'esconder','🪥':'escovar','📷':'foto','🎓':'treinar','🩺':'saude','💞':'amizades','🏠':'casa','🏆':'trofeu'};
// retratos: só onde o emoji representa o pet
const PETS={'🐶':'dog','🐱':'cat','🐰':'rabbit','🐹':'hamster','🐦':'cockatiel','🐝':'bee','🦎':'chameleon','🐧':'penguin','🦜':'budgie','🕷':'spider',
 '🐴':'pony','🦉':'owl','🌊':'seahorse','🐟':'clownfish','🐠':'betta','🦭':'seal'};
const ONDE_PET='#picks,#petbar,#shopPets,#linha,#inter .cab';
const RE=new RegExp('('+[...Object.keys(ICONES),...Object.keys(PETS)].join('|')+')\\uFE0F?','gu');
function troca(t){
  const pai=t.parentElement;if(!pai||pai.closest('e-i,script,style,textarea,#anims'))return;
  const s=t.nodeValue;if(s.search(RE)<0)return;
  const f=document.createDocumentFragment();let i=0,fez=false;
  for(const m of s.matchAll(RE)){
    const e=m[1],nome=ICONES[e]?(e==='🛋'&&pai.closest('#nav')?'sala':ICONES[e]):pai.closest(ONDE_PET)&&'pet-'+PETS[e];
    if(!nome)continue;
    const c=document.createElement('e-i');c.style.backgroundImage=`url(ui-${nome}.webp)`;c.textContent=m[0];
    f.append(s.slice(i,m.index),c);i=m.index+m[0].length;fez=true;
  }
  if(fez){f.append(s.slice(i));t.replaceWith(f)}
}
function varre(n){
  if(n.nodeType===3)return troca(n);if(n.nodeType!==1)return;
  const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode())L.push(w.currentNode);L.forEach(troca);
}
new MutationObserver(M=>{for(const m of M){if(m.type==='characterData')troca(m.target);else m.addedNodes.forEach(varre)}}).observe(document.body,{subtree:true,childList:true,characterData:true});
varre(document.body);
