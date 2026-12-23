// Capturas de pausa, cinemática, objetivos, resultado y menús con pantalla táctil (se usa con pruebas/ipad.js y GUION=…/menus_guion.js)
module.exports=async({p,X,shot,tapEl,S,ok})=>{
 const dentro=()=>X(()=>[...document.querySelectorAll('.screen:not([hidden]) button,.screen:not([hidden]) h2')].filter(e=>e.getClientRects().length).map(e=>[e.textContent.trim().slice(0,20),e.getBoundingClientRect()]).filter(([,r])=>r.left<-1||r.right>innerWidth+1).map(([t])=>t));
 for(const [w,h] of [[1194,834],[834,1194],[1133,744]]){await p.setViewportSize({width:w,height:h});await S(300);for(const g of['play','camp','conq','mp','load','ach','opt','how']){await X(()=>__imperia.showMenu());await S(250);await tapEl(`[data-go=${g}]`);await S(500);const f=await dentro();ok(!f.length,`${w}×${h} ${g} cabe ${f.join()}`)}}
 await p.setViewportSize({width:1194,height:834});await X(()=>__imperia.showMenu());await S(300);await tapEl('[data-go=camp]');await S(1200);await shot('m1-campana');
 await tapEl('#campList .cm[data-i="9"]');await S(1300);await shot('m2-lindisfarne');await tapEl('#campPlay');await p.waitForFunction(()=>__imperia.mode==='play');await S(4500);await shot('m3-cine');await X(()=>document.getElementById('cine').click());await S(1800);await shot('m4-objetivos');
 await tapEl('#menuBtn');await S(500);await shot('m5-pausa');await X(()=>document.getElementById('resume').click());await S(200);
 await X(()=>{const G=__imperia.G;for(const e of G.bl)if(e.owner===0)Imperia._dbg.kill(e,-1,true);for(const e of G.ul)if(e.owner===0)Imperia._dbg.kill(e,-1,true)});await S(4000);await shot('m6-final');ok(await X(()=>!document.getElementById('end').hidden),'pantalla de resultado');
};
