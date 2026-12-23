// Prueba de la versión para iPad con WebKit (el motor de Safari) y pantalla táctil simulada.
// Uso: node pruebas/ipad.js <url> <carpeta de capturas>   (necesita «playwright» con WebKit; NODE_PATH si está en otra carpeta)
const {webkit,devices}=require('playwright'),fs=require('fs');const URL0=process.argv[2],OUT=process.argv[3]||'/tmp/ipad';fs.mkdirSync(OUT,{recursive:true});
let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'  ✓':'  ✗',m)},S=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await webkit.launch({headless:!process.env.VER});const ctx=await b.newContext({...devices['iPad Pro 11 landscape'],locale:process.env.LOC||'es-ES'});const p=await ctx.newPage(),errs=[];
 p.on('pageerror',e=>errs.push(String(e).slice(0,200)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200))});
 const t0=Date.now();await p.goto(URL0);await p.waitForFunction(()=>window.__imperia&&__imperia.mode==='menu',null,{timeout:90000});await S(1200);console.log('carga',Date.now()-t0,'ms');
 const X=(f,a)=>p.evaluate(f,a),shot=n=>p.screenshot({path:OUT+'/'+n+'.png'}),tap=(x,y)=>p.touchscreen.tap(x,y);
 await X(()=>{window.__t=(sel,seq)=>{const el=typeof sel==='string'?document.querySelector(sel):sel;for(const [ty,pts] of seq){const e=new Event(ty,{bubbles:true,cancelable:true});Object.defineProperty(e,'touches',{value:pts.map(q=>({clientX:q[0],clientY:q[1]}))});el.dispatchEvent(e)}}});
 const el=async s=>{const r=await X(s=>{const e=[...document.querySelectorAll(s)].find(e=>e.offsetParent!==null||e.getClientRects().length);if(!e)return null;const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},s);if(!r)throw new Error('no se ve '+s);return r};
 const tapEl=async s=>{const [x,y]=await el(s);await tap(x,y)};
 module.exports={};global.T={p,X,shot,tap,tapEl,el,S,ok,errs,ctx,b};
 try{await require(process.env.GUION||'./ipad_guion.js')(global.T)}catch(e){ok(false,'excepción: '+e.message.slice(0,300));await shot('fallo')}
 // sin conexión: el servidor se apaga (SRV = su pid) y el juego debe abrirse igual, con la música por trozos
 if(process.env.SRV){try{const g=await X(async()=>{const k=await caches.keys();const r=await fetch(ImperiaAudio?Object.values(CHRONO_MUSICA)[0]+'':'',{headers:{Range:'bytes=10-109'}});return[k.join(),!!navigator.serviceWorker.controller,r.status,(await r.arrayBuffer()).byteLength]});console.log('  caché',g.join(' · '));ok(g[2]===206&&g[3]===100,'el audio responde por trozos');process.kill(+process.env.SRV);await S(400);await p.goto(URL0);await p.waitForFunction(()=>window.__imperia&&__imperia.mode==='menu',null,{timeout:60000});ok(true,'se abre sin conexión');await S(2200);await tapEl('[data-go=tut]');await p.waitForFunction(()=>__imperia.mode==='play');await S(1500);ok(await X(()=>!!ImperiaAudio.track),'sin conexión: partida y música '+await X(()=>ImperiaAudio.track+' '+ImperiaAudio.pos))}catch(e){ok(false,'sin conexión: '+e.message.slice(0,200))}}
 ok(!errs.length,'sin errores de consola '+errs.slice(0,5).join(' | '));await b.close();console.log(bad?bad+' FALLOS':'TODO BIEN');process.exit(bad?1:0)})();
