// Instalação, atualização e uso offline.
const $=id=>document.getElementById(id);
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const install=$('install'),update=$('update');
let prompt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;install.hidden=false});
addEventListener('appinstalled',()=>{install.hidden=true;prompt=null});
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
if(ios&&!standalone)install.hidden=false;
install.onclick=async()=>{
  if(prompt){prompt.prompt();await prompt.userChoice;prompt=null;install.hidden=true}
  else{alert('No Safari, toque em Compartilhar e depois em "Adicionar à Tela de Início".')}
};
if('serviceWorker' in navigator){
  const had=!!navigator.serviceWorker.controller;let asked=false;
  navigator.serviceWorker.register('sw.js').then(reg=>{
    const offer=()=>{if(reg.waiting&&navigator.serviceWorker.controller){update.hidden=false;update.onclick=()=>{asked=true;reg.waiting.postMessage('skip')}}};
    offer();
    reg.addEventListener('updatefound',()=>reg.installing.addEventListener('statechange',offer));
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})});
  }).catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&asked)location.reload()});
}
// pede ao navegador para não apagar o progresso do pet
navigator.storage?.persist?.().catch(()=>{});
