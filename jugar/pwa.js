// Chronosvisor para iPad: instalación, juego sin conexión y recuperación de la gráfica
(()=>{
const app=navigator.standalone||matchMedia('(display-mode:standalone)').matches,ios=/iPad|iPhone/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const box=document.createElement('div');box.id='pwa';document.body.appendChild(box);
const st=document.createElement('style');st.textContent='#pwa{display:none}@media (orientation:portrait){body.inmenu #pwa.on:not(.cub){top:auto!important;bottom:calc(170px + env(safe-area-inset-bottom))}}body.inmenu #pwa.on:not(.cub){display:flex;position:fixed;left:max(14px,env(safe-area-inset-left));top:calc(14px + env(safe-area-inset-top));max-width:min(330px,calc(100vw - 28px));gap:14px;align-items:center;z-index:35;padding:12px 16px;border-radius:12px;background:rgba(14,17,23,.94);border:1px solid rgba(216,180,106,.4);color:#ece6d8;font-size:14px;line-height:1.45}#pwa button{flex:none;min-height:42px;padding:0 14px;border-radius:9px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:inherit;font-weight:600}';document.head.appendChild(st);
// solo se ve en el menú principal, nunca encima de una ventana
setInterval(()=>{if(!box.classList.contains('on'))return;const b=document.querySelector('.mnav .pri'),r=b&&b.getBoundingClientRect(),e=r&&r.width&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);box.classList.toggle('cub',!(e&&e.closest('.mnav')))},250);
let hint=false,hide=0;
function show(t,ok,ms){clearTimeout(hide);box.innerHTML='';const s=document.createElement('span');s.textContent=t;box.appendChild(s);if(ok){const b=document.createElement('button');b.textContent='Entendido';b.onclick=ok;box.appendChild(b)}box.classList.add('on');if(ms)hide=setTimeout(()=>box.classList.remove('on'),ms)}
function tip(){let v=null;try{v=localStorage.getItem('pwa_tip')}catch(e){}if(app||!ios||v){box.classList.remove('on');return}hint=true;show('Para jugar a pantalla completa y sin conexión: pulsa Compartir y «Añadir a pantalla de inicio».',()=>{hint=false;try{localStorage.setItem('pwa_tip','1')}catch(e){}box.classList.remove('on')})}
if('serviceWorker'in navigator){
 const had=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('message',ev=>{const d=ev.data||{};
  if(d.t==='pct'&&!had&&!hint)show('Guardando el juego para jugar sin conexión: '+d.v+' %');
  if(d.t==='ok'){if(had)show('Hay una versión nueva: se instalará al volver a abrir el juego.',null,7000);else{if(!hint)show('Listo para jugar sin conexión.',null,3500);setTimeout(tip,hint?0:3600)}}});
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>{if(r.active&&!r.installing)tip()}).catch(tip))
}else tip();
// si el iPad libera la gráfica en segundo plano y no la devuelve, se recarga (la partida se guarda al salir)
const c=document.getElementById('c3d');let lost=0;c.addEventListener('webglcontextlost',()=>{lost=setTimeout(()=>{if(!document.hidden)location.reload();else document.addEventListener('visibilitychange',()=>location.reload(),{once:true})},4000)});c.addEventListener('webglcontextrestored',()=>clearTimeout(lost));
})();
