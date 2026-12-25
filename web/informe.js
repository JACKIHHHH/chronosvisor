/* Chronosvisor — informe de la partida (9.1)
   Guarda en un archivo lo necesario para entender cómo le ha ido a alguien en su equipo: aparato, fluidez a lo largo
   de la partida, errores y la propia partida (semilla y órdenes: se puede volver a ver entera). No se envía nada solo. */
(function(){'use strict';
const T0=Date.now(),err=[],ritmo=[];let n=0,peor=0,suma=0,ult=0;
const corta=s=>String(s==null?'':s).slice(0,600);
function apunta(tipo,t){t=corta(t);const u=err[err.length-1];if(u&&u.t===t){u.veces++;return}err.push({s:Math.round((Date.now()-T0)/1000),tipo,t,veces:1});if(err.length>60)err.splice(20,1)}
window.addEventListener('error',e=>{if(e.message)apunta('error',e.message+' @'+(e.filename||'').split('/').pop()+':'+e.lineno+' '+(e.error&&e.error.stack||''))});
window.addEventListener('unhandledrejection',e=>apunta('promesa',e.reason&&(e.reason.stack||e.reason.message)||e.reason));
const ce=console.error;console.error=function(){try{apunta('consola',Array.from(arguments).map(a=>a&&a.stack||a).join(' '))}catch(e){}return ce.apply(console,arguments)};
// un apunte cada 10 s de juego: fotogramas por segundo, el peor fotograma y cuánto había en pantalla
function cuadro(dt,datos){n++;suma+=dt;if(dt>peor&&dt<5)peor=dt;const a=performance.now();if(a-ult>1e4){if(ult&&suma)ritmo.push(Object.assign({fps:Math.round(n/suma),peor:Math.round(peor*1e3)},datos()));if(ritmo.length>720)ritmo.splice(0,1);n=0;suma=0;peor=0;ult=a}}
function grafica(){try{const c=document.createElement('canvas'),g=c.getContext('webgl2')||c.getContext('webgl');if(!g)return'sin WebGL';const x=g.getExtension('WEBGL_debug_renderer_info');const r=g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER);const l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext();return corta(r)}catch(e){return'?'}}
function crea(extra){const f=ritmo.map(r=>r.fps).sort((a,b)=>a-b),m=q=>f.length?f[Math.floor((f.length-1)*q)]:null;
 return Object.assign({informe:'Chronosvisor',version:window.Imperia.VER,fecha:new Date().toISOString(),
  aparato:{plataforma:window.IMPERIA_PLATFORM||(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.nativeApp?'mac':'web'),navegador:navigator.userAgent,grafica:grafica(),nucleos:navigator.hardwareConcurrency||null,memoriaGB:navigator.deviceMemory||null,pantalla:screen.width+'×'+screen.height+' @'+(window.devicePixelRatio||1),ventana:innerWidth+'×'+innerHeight,idioma:navigator.language},
  resumen:{minutosAbierto:Math.round((Date.now()-T0)/6e4),fpsMediana:m(.5),fpsPeorDecil:m(.1),errores:err.reduce((a,e)=>a+e.veces,0)},errores:err,fluidez:ritmo},extra||{})}
// Mac y Windows: a Descargas. iPad: hoja de compartir. Web: descarga normal
async function guarda(extra){const d=crea(extra),txt=JSON.stringify(d,null,1),nom='Chronosvisor-informe-'+d.fecha.slice(0,16).replace(/[T:]/g,'-')+'.json';
 const h=window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.nativeApp;
 if(h){h.postMessage({cmd:'informe',nombre:nom,texto:txt});return'descargas'}
 const f=new File([txt],nom,{type:'application/json'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'Chronosvisor'});return'enviado'}catch(e){if(e.name==='AbortError')return'nada'}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=nom;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3e4);return'descargas'}
window.Informe={cuadro,crea,guarda,err,ritmo}})();
