// Imperia — interfaz, controles y bucle principal (v3)
(function(){
'use strict';
const I=window.Imperia,R=window.ImperiaR,AU=window.ImperiaAudio,Net=window.ImperiaNet;
const AGEDESC=['Desbloquea arqueros, caballería, mercado, herrería, torres, murallas y galeras.','Desbloquea castillos, unidades únicas, maravilla, asedio, monjes y las mejoras de unidades.',
 'Pólvora: tercios, arcabuceros, coraceros, bombardas y galeones. Baluartes con cañones. Los centros urbanos empiezan a recaudar impuestos en oro.',
 'Revolución industrial: granaderos, fusileros, tiradores, dragones y fragatas acorazadas. +8 % de recolección.',
 'Guerra mundial: tanques, bazucas, ametralladores, obuses y destructores. Nidos de ametralladoras.',
 'Era atómica: carros de combate, lanzacohetes múltiples, cruceros lanzamisiles y torres de misiles.',
 'Era de la información: drones de ataque, misiles guiados, tanques de batalla y torretas automáticas.',
 'Año 2100: exosoldados, mechs de asalto, cañones de riel y de plasma, aerodeslizadores y torres láser.'];
const SHOTS={bomb:'bomb',torpedo:'torpedo',bullet:'gun',ball:'cannon',shell:'cannon',rocket:'rocket',laser:'laser',plasma:'plasma',grenade:'gun'};
const ROMAN=['I','II','III','IV','V','VI','VII','VIII','IX'];
const {AGEYEAR,T,U,B,RDEF,AGES,AGECOST,AGETIME,RN,BPAGES,TECH,RES,CIVS,MAPS,SIZES,DIFF,PCOLORS,GAR,WONDER_T,RELIC_T}=I;
const $=id=>document.getElementById(id);
const cv=$('c3d'),ov=$('ov'),oc=ov.getContext('2d'),mini=$('mini'),mc=mini.getContext('2d');
let G=null,MW=88,MH=88,mode='menu',sel=[],bm=null,amode=false,pmode=false,dmode=false,page=0,speed=1,paused=false,groups={},last=0,dpr=1;
let lastPing=null,midDrag=null,achT=5,seedNext=0,pvTm=0;
let simAcc=0,REC=null,uiT=0,miniT=0,terT=0,ambT=0,pings=[],curCmds=[],cmdSig=null,tipCmd=null,delArm=0,lastGK={k:null,t:0},idleIx=0,menuA=0,lastToast='',wallDrag=null,fpsN=0,fpsT=0,rebinding=null,graphK='score',sayT=0;
const AGESHORT=['Oscura','Feudal','Castillos','Imperial','Industrial','Mundial','Atómica','Información','Futuro'];
const cfg={pop:'200',startAge:'0',civ:'iberos',map:'continental',size:'medium',nAI:1,teams:'ffa',diff:'normal',win:'standard',reveal:'normal',weather:'on',ritmo:'normal'};
const DEFKEYS={grid:'QWERTASDFGZXCVB'.split(''),idle:'.',tc:'H',army:'M',pause:'P',chat:'Enter',save:'F5'};
const TACT=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches&&'ontouchstart'in window);
const LN=window.CHRONO_LANG,TR=s=>LN?LN.t(s):s,EN=()=>!!LN&&LN.lang==='en';
const opts={lang:/^(es|gl|ca|eu|ast)/i.test(navigator.language||'es')?'es':'en',quality:TACT?'medium':'high',music:55,sfx:80,cam:100,edge:true,day:false,fpsCap:60,fps:false,voices:true,cb:false,ui:100,ao:true,shake:true,tips:true,upd:true,tipN:{},name:'Jugador',keys:JSON.parse(JSON.stringify(DEFKEYS))};
const tut={on:false,i:0,done:false};
const keys={},mouse={x:0,y:0,down:false,sx:0,sy:0,drag:false,inside:false};
const RICON={
 food:'<svg viewBox="0 0 16 16"><path fill="var(--food)" d="M8 1.5c1.9 2 1.9 4.4 0 6.3-1.9-1.9-1.9-4.3 0-6.3Zm-4.9 3c2.6.2 4.2 2 4.4 4.7-2.7-.2-4.2-1.9-4.4-4.7Zm9.8 0c-.2 2.8-1.7 4.5-4.4 4.7.2-2.7 1.8-4.5 4.4-4.7ZM7.4 9.4h1.2V15H7.4z"/></svg>',
 wood:'<svg viewBox="0 0 16 16"><rect x="1.5" y="5" width="13" height="6.5" rx="3.2" fill="var(--wood)"/><circle cx="4.7" cy="8.25" r="2.3" fill="#e7cfa6"/></svg>',
 gold:'<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.3" fill="var(--gold)"/><circle cx="8" cy="8" r="4.1" fill="none" stroke="#a8811f" stroke-width="1.1"/></svg>',
 stone:'<svg viewBox="0 0 16 16"><path fill="var(--stone)" d="M3 12.8 1.6 8.4 5 3.6l5.3-.9 4 4.1-.7 5.4-4.6 1.6Z"/></svg>'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ---------- almacenamiento (app nativa o navegador)
const Store={cb:{},n:0,get native(){return!!(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.store)},
 db(){return this._db||(this._db=new Promise(ok=>{try{const q=indexedDB.open('chronosvisor',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>ok(q.result);q.onerror=q.onblocked=()=>ok(null)}catch(e){ok(null)}}))},
 idb(m){return this.db().then(d=>d?new Promise(ok=>{const w=m.op==='write',s=d.transaction('k',w?'readwrite':'readonly').objectStore('k'),q=w?s.put(m.data,m.key):s.get(m.key);q.onsuccess=()=>ok(w?true:q.result==null?this.old(m):q.result);q.onerror=()=>ok(this.old(m))}):this.old(m)).catch(()=>this.old(m))},
 old(m){try{if(m.op==='write'){localStorage.setItem('imperia_'+m.key,m.data);return true}return localStorage.getItem('imperia_'+m.key)}catch(e){return null}},
 req(m){if(!this.native&&TACT)return this.idb(m);return new Promise(res=>{if(!this.native){try{if(m.op==='write'){localStorage.setItem('imperia_'+m.key,m.data);res(true)}else res(localStorage.getItem('imperia_'+m.key))}catch(e){res(null)}return}
  const id=++this.n;this.cb[id]=res;try{window.webkit.messageHandlers.store.postMessage(Object.assign({id},m))}catch(e){delete this.cb[id];res(null)}})},
 write(key,data){return this.req({op:'write',key,data})},read(key){return this.req({op:'read',key})}};
window.__storeReply=(id,data)=>{const f=Store.cb[id];delete Store.cb[id];if(f)f(data)};

// ---------- audio y voces
function sfx(k,v,pan){AU.sfx(k,v,pan)}
function sfxAt(k,x,y,base){if(!G)return;const d=Math.hypot(x/T-R.view.tx,y/T-R.view.tz),lim=R.view.dist*.9;if(d>lim)return;const dx=x/T-R.view.tx,dz=y/T-R.view.tz,yw=R.view.yaw;sfx(k,(base||1)*(1-d/lim*.75),Math.max(-.85,Math.min(.85,(dx*Math.cos(yw)-dz*Math.sin(yw))/(R.view.dist*.55))))}
let vozA=null;
function say(text,urgent,o){if(!opts.voices||!text)return;const now=performance.now();if(!urgent&&now-sayT<1800)return;sayT=now;o=o||{};
 // voces grabadas (ElevenLabs, web/voces) si existen; si no, voz del sistema
 const VV=window.IMPERIA_VOCES,vf=!EN()&&VV&&(VV[text+'|'+(o.voz||'narrador')]||VV[text]);
 if(vf){try{if(vozA&&!vozA.ended){if(!urgent)return;vozA.pause()}vozA=new Audio('voces/'+vf);vozA.volume=Math.min(1,opts.sfx/100*1.1);vozA.play().catch(()=>{})}catch(e){}return}
 const vb=!EN()&&window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.voice;
 if(vb){try{vb.postMessage({text,urgent:!!urgent,stop:!!urgent,rate:o.rate||.52,pitch:o.pitch||1,vol:opts.sfx/100})}catch(e){}return}
 if(window.speechSynthesis){try{if(urgent)speechSynthesis.cancel();else if(speechSynthesis.speaking)return;const u=new SpeechSynthesisUtterance(TR(text));u.lang=EN()?'en-GB':'es-ES';u.rate=1.05;u.pitch=o.pitch||1;u.volume=opts.sfx/100;speechSynthesis.speak(u)}catch(e){}}}
const pick=a=>a[Math.floor(Math.random()*a.length)];
const ACK={obr:['Ahora mismo','Manos a la obra','Recibido, jefe'],mod:['¡Recibido!','Afirmativo','En movimiento'],fut:['Confirmado','Orden procesada'],atkMod:['¡Fuego a discreción!','¡Enemigo a la vista!','Objetivo fijado'],vil:['Voy','Enseguida','Sí, señor','A trabajar'],mil:['¡A la orden!','¡Entendido!','¡En marcha!','Sí, mi señor'],atk:['¡Al ataque!','¡Por el reino!','¡A ellos!'],monk:['Que así sea','Voy, hermano'],ship:['¡Leven anclas!','Rumbo fijado','¡Avante!']};
function ackFor(r){const o=own().filter(e=>e.kind==='unit');if(!o.length)return;const t=o[0].type,c=U[t].cls;
 const ag=(G&&G.players[ME()]&&G.players[ME()].age)||0;
 if(r==='atk')return ag>=5?say(pick(ACK.atkMod),false,{pitch:.9,voz:ag>=8?'futuro':'moderno'}):say(pick(ACK.atk),false,{pitch:.9,voz:'soldado'});
 if(c==='vil')return say(pick(ag>=4?ACK.obr:ACK.vil),false,{pitch:1.1,voz:ag>=4?'obrero':'aldeano'});
 if(c==='monk')return say(pick(ACK.monk),false,{pitch:1,voz:'monje'});if(c==='ship')return say(pick(ACK.ship),false,{pitch:.9,voz:'marinero'});
 say(pick(ag>=8?ACK.fut:ag>=5?ACK.mod:ACK.mil),false,{pitch:.85,voz:ag>=8?'futuro':ag>=5?'moderno':'soldado'})}
// paleta para daltónicos (azul, naranja, amarillo y rosa de Okabe-Ito): se fija al arrancar porque los modelos guardan el color del jugador
const PAL={cb:['#2f86d8','#e69f00','#f0e442','#cc79a7','#56b4e9','#d55e00','#009e73','#ffffff']};let palSet=false;
function applyPalette(){if(palSet)return;palSet=true;if(!opts.cb)return;const A=window.ImperiaArt,h=s=>parseInt(s.slice(1),16),dk=v=>(((v>>16&255)*.62|0)<<16)|(((v>>8&255)*.62|0)<<8)|((v&255)*.62|0);
 PAL.cb.forEach((c,i)=>{PCOLORS[i]=c;if(A&&A.PC){A.PC[i]=h(c);if(A._&&A._.PCD)A._.PCD[i]=dk(h(c))}})}
function applyOpts(){applyPalette();{const z=(+opts.ui||100)/100;$('hud').style.zoom=z===1?'':z}opts.day=false;AU.setVolumes(opts.music/100,opts.sfx/100);R.setQuality(opts.quality);R.setDayNight(false);R.setAO(opts.ao!==false);R.setShake(opts.shake!==false);if(R.setFpsCap)R.setFpsCap(+opts.fpsCap||0);$('fps').hidden=!opts.fps}
function saveOpts(){Store.write('options',JSON.stringify(opts))}

// ---------- utilidades
const ME=()=>G?G.me||0:0,PME=()=>G.players[ME()];
const mp=()=>Net&&Net.inGame;
function cmd(c){if(G&&(G.replay||G.spectate))return false;if(mp()){Net.cmd(c);return true}const ok=I.exec(ME(),c);if(ok!==false&&REC)REC.cmds.push([REC.tick,ME(),c]);return ok}
function own(){return sel.map(id=>G.ents.get(id)).filter(e=>e&&!e.dead&&e.owner===ME()&&!(e.kind==='unit'&&e.gar))}
function setSel(ids){sel=ids;R.setSelection(ids);bm=null;amode=false;pmode=false;dmode=false;wallDrag=null;R.setGhost(null);if(!own().some(e=>e.type==='villager'))page=0;cmdSig=null;refreshUI()}
function toast(t,warn,cls){if(t===lastToast&&$('msgs').lastChild)return;lastToast=t;const m=document.createElement('div');m.className='msg'+(warn?' warn':'')+(cls?' '+cls:'');m.textContent=t;const box=$('msgs');box.appendChild(m);while(box.children.length>5)box.firstChild.remove();
 setTimeout(()=>{m.style.opacity=0;m.style.transform='translateY(-6px)'},cls?7000:3800);setTimeout(()=>{m.remove();if(lastToast===t)lastToast=''},cls?7600:4400)}
function centerSel(ids){const es=ids.map(i=>G.ents.get(i)).filter(Boolean);if(!es.length)return;let x=0,z=0;for(const e of es){x+=e.x;z+=e.y}R.centerOn(x/es.length/T,z/es.length/T)}
function entAtScreen(sx,sy){const ap=R.airPick&&R.airPick(sx,sy);if(ap)return ap;const e=R.pickEntity(sx,sy);if(e)return e;const w=R.screenToWorld(sx,sy);return w?I.pickAt(w.x*T,w.z*T,10):null}
function visUnit(e){return !e.gar&&(I.isAlly(e.owner,ME())||G.vis[I.idx(Math.min(MW-1,Math.max(0,e.x/T|0)),Math.min(MH-1,Math.max(0,e.y/T|0)))]===1)}
function costHTML(c,p){return'<div class="cost">'+Object.keys(c).map(k=>`<span class="${p&&p.res[k]<c[k]?'no':''}">${RICON[k]}${c[k]}</span>`).join('')+'</div>'}
function pName(o){return o===ME()?'Tú':G.players[o].name}
function ownerLabel(o){if(o==null)return'<div class="owner" style="color:var(--mut)">Recurso natural</div>';const p=G.players[o],c=PCOLORS[o];
 const t=o===ME()?'Tu reino':(I.isAlly(ME(),o)?'Aliado · ':'Enemigo · ')+esc(p.name);return`<div class="owner" style="color:${c}"><i style="background:${c}"></i>${t}</div>`}
const fmtT=s=>{s=Math.max(0,Math.floor(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const keyName=k=>({' ':'Espacio','Enter':'Intro','.':'.',',':',','ArrowUp':'↑','ArrowDown':'↓','ArrowLeft':'←','ArrowRight':'→'}[k]||k);
const gridKey=i=>opts.keys.grid[i]||'';

// ---------- órdenes (el panel es una rejilla de 5×3; cada casilla tiene su tecla)
function isMil(e){return e.kind==='unit'&&U[e.type].atk>0&&e.type!=='villager'}
function commands(){const o=own();if(!o.length)return[];const p=PME(),L=[],me=ME();
 const del={id:'del',slot:14,icon:'x:del',name:performance.now()-delArm<1600?'¿Seguro? Pulsa otra vez para eliminar':'Eliminar (autodestruir)',desc:'Elimina las unidades o edificios seleccionados (libera población). Haz clic dos veces o pulsa Supr dos veces para confirmar.',on:performance.now()-delArm<1600,act:()=>delSel(true)};
 const vills=o.filter(e=>e.type==='villager'),units=o.filter(e=>e.kind==='unit');
 if(vills.length){BPAGES[page].forEach((t,i)=>L.push({id:'b:'+t,slot:i,icon:'b:'+t,name:I.bName(t,me),desc:B[t].desc,cost:B[t].cost,time:Math.round(B[t].time/(I.rapida()?1.8:1)),off:!I.bldAvail(p,t),req:B[t].age?'Requiere la '+AGES[B[t].age]:'',act:()=>{bm=t;amode=false;pmode=false;wallDrag=null;cmdSig=null}}));
  const pn=(page+1)%BPAGES.length;L.push({id:'page',slot:10,icon:'x:page'+pn,name:['Edificios económicos','Edificios militares','Defensas'][pn],desc:['Casas, granjas, almacén, mercado, muelle, torres y murallas.','Cuartel, galería, establo, herrería, asedio, monasterio, castillo y maravilla.','Baterías antiaéreas, minas, torres, castillos y murallas.'][pn],act:()=>{page=pn;bm=null;cmdSig=null}});
  L.push({id:'stop',slot:11,icon:'x:stop',name:'Detener',desc:'Cancela la orden actual y las encadenadas.',act:()=>cmd({c:'stop',ids:sel})});L.push(del);return L}
 if(units.length){const mil=units.filter(isMil);
  if(mil.length)L.push({id:'amove',slot:5,icon:'x:amove',name:'Atacar y avanzar',desc:'Haz clic en el mapa: tus tropas avanzan en formación y atacan a todo enemigo que encuentren. Con Mayús encadenas puntos.',act:()=>{amode=true;bm=null;cmdSig=null}});
  if(mil.length)L.push({id:'patrol',slot:8,icon:'x:patrol',name:'Patrullar',desc:'Haz clic en el mapa: tus tropas van y vienen entre su posición y ese punto, atacando a los enemigos que encuentren. Con Mayús añades más puntos a la ruta (hasta 8).',act:()=>{amode=false;bm=null;pmode=true;cmdSig=null}});
  L.push({id:'stop',slot:6,icon:'x:stop',name:'Detener',desc:'Cancela la orden actual y las encadenadas.',act:()=>cmd({c:'stop',ids:sel})});
  if(mil.length&&!units.some(u=>U[u.type].air||u.type==='carrier'))L.push({id:'explore',slot:9,icon:'x:explore',name:'Explorar solo',desc:'Las unidades seleccionadas recorren por su cuenta el terreno sin descubrir. Se detienen al darles otra orden.',on:units.every(u=>u.o.t==='explore'),act:()=>{cmd({c:'explore',ids:units.map(u=>u.id)});sfx('cmd')}});
  const tr=units.filter(u=>u.type==='transport'&&u.cargo&&u.cargo.length);
  const air=units.filter(u=>U[u.type].air);if(air.length)L.push({id:'rtb',slot:9,icon:'x:rtb',name:'Volver a la base',desc:'Los aviones seleccionados dejan lo que hacen y aterrizan en su aeródromo o portaaviones.',act:()=>{cmd({c:'rtb',ids:air.map(u=>u.id)});sfx('cmd')}});
  const lifts=units.filter(u=>u.type==='airlift'&&u.cargo&&u.cargo.length);
  if(lifts.length){L.push({id:'para',slot:7,icon:'x:para',name:'Lanzar en paracaídas',desc:'Haz clic en el mapa: el avión vuela hasta allí y lanza a toda la tropa en paracaídas (tanques incluidos). También con clic derecho en el mapa.',act:()=>{dmode=true;amode=false;pmode=false;bm=null;cmdSig=null}});
   if(lifts.some(u=>u.landed))L.push({id:'ungar',slot:13,icon:'x:ungar',name:'Desembarcar',desc:'La tropa baja del avión aparcado.',act:()=>{for(const s of lifts)if(s.landed)cmd({c:'ungar',id:s.id})}})}
  if(units.length===1&&units[0].type==='carrier'){const c=units[0];[['fighter',9],['bomber',13]].forEach(([t,slot])=>L.push({id:'u:'+t,slot,icon:'u:'+t,name:I.uName(t,me),desc:U[t].desc.split('.')[0]+'. Se fabrica en el portaaviones y despega de su cubierta (máx. 6 aviones). Mayús + clic encarga tres.',cost:I.unitCost(me,t),time:Math.round(1/I.prodK()*I.trainTime(me,c,t)),act:ev=>cmd({c:'queue',id:c.id,k:t,n:ev&&ev.shiftKey?3:1})}))}
  if(tr.length)L.push({id:'unload',slot:7,icon:'x:unload',name:'Desembarcar',desc:'Haz clic derecho en la costa con el transporte seleccionado para desembarcar allí. Este botón desembarca en la orilla más cercana.',act:()=>{for(const s of tr)cmd({c:'right',ids:[s.id],x:s.x,y:s.y+T})}});
  if(mil.length){const st=mil[0].st||0,mk=(s,name,desc,slot)=>L.push({id:'st'+s,slot,icon:'x:st'+s,name,desc,on:mil.every(u=>(u.st||0)===s),act:()=>cmd({c:'stance',ids:sel,s})});
   const FD={box:'Bloque compacto: la infantería delante y los arqueros y el asedio detrás.',line:'Línea ancha: todos disparan a la vez; ideal para tiradores.',column:'Columna estrecha: pasa por caminos y puentes sin atascarse.',wedge:'Cuña con la caballería y los blindados en punta para romper líneas.',spread:'Dispersa: separa las tropas para sufrir menos con la artillería y los bombardeos.'};
   Object.keys(I.FORMS).forEach((f,i)=>L.push({id:'f_'+f,slot:i,icon:'x:f_'+f,name:'Formación: '+I.FORMS[f],desc:FD[f],on:mil.every(u=>(u.fm||'box')===f),act:()=>{cmd({c:'form',ids:sel,f});sfx('click')}}));
   mk(0,'Actitud agresiva','Persiguen a cualquier enemigo que vean.',10);mk(1,'Actitud defensiva','Combaten pero vuelven a su posición si se alejan demasiado.',11);mk(2,'Mantener posición','No se mueven: solo atacan lo que tengan a su alcance.',12)}
  L.push(del);return L}
 const b=o[0];
 if(o.length===1&&b.kind==='bld'){
  if(b.bp>=1){const d=B[b.type];let ki=0;
   I.trainsOf(b).forEach(t=>L.push({id:'u:'+t,slot:ki++,icon:'u:'+t,name:I.uName(t,me),desc:U[t].desc+' Mayús + clic entrena cinco. Clic derecho: producción continua.',strong:strongOf(t,me),rep:b.rep===t,alt:()=>cmd({c:'repeat',id:b.id,k:t}),cost:I.unitCost(me,t),time:Math.round(1/I.prodK()*I.trainTime(me,b,t)),off:!I.unitAvail(p,t),req:U[t].age?'Requiere la '+AGES[U[t].age]:'',act:ev=>cmd({c:'queue',id:b.id,k:t,n:ev&&ev.shiftKey?5:1})}));
   if(b.type==='tc'&&p.age<I.MAXAGE)L.push({id:'age',slot:ki++,icon:'x:age'+(p.age+1),name:'Avanzar a la '+AGES[p.age+1]+' ('+I.AGEYEAR[p.age+1]+')',desc:AGEDESC[p.age],cost:I.ageCost(p.age),time:Math.round(AGETIME[p.age]/I.prodK()),off:p.aging,req:p.aging?'Ya estás avanzando de edad':'',act:()=>cmd({c:'queue',id:b.id,k:'age'})});
   for(const id of d.techs||[]){const st=I.techState(p,id);if(st==='done')continue;const t=TECH[id];if(t.line&&t.req&&!p.tech[t.req])continue;if(ki>13)break;
    L.push({id:'t:'+id,slot:ki++,icon:'t:'+id,name:t.name,desc:t.desc,cost:t.cost,time:Math.round(t.time/I.prodK()),off:st!=='ok',req:st==='age'?'Requiere la '+AGES[t.age]:st==='req'?'Requiere '+TECH[t.req].name.toLowerCase():st==='queued'?'Investigación en curso':'',act:()=>cmd({c:'queue',id:b.id,k:'t:'+id})})}
   if(b.type==='palisade')L.push({id:'upwall',slot:ki++,icon:'x:upwall',name:'Mejorar a muralla',desc:'Convierte en muralla de piedra toda la empalizada unida a este tramo, mientras haya piedra. Las puertas no cambian.',cost:B.wall.cost,off:!I.bldAvail(p,'wall'),req:'Requiere la '+AGES[B.wall.age],act:()=>cmd({c:'upwall',id:b.id})});
   if(d.market){const pr=G.price;RES.filter(r=>r!=='gold').forEach((r,i)=>{L.push({id:'buy:'+r,slot:5+i,icon:'x:buy_'+r,name:'Comprar 100 de '+RN[r].toLowerCase(),desc:'Precio actual: '+Math.round(pr[r])+' de oro. Cada compra encarece el recurso.',cost:{gold:Math.round(pr[r])},act:()=>cmd({c:'market',op:'buy',r})});
    L.push({id:'sell:'+r,slot:10+i,icon:'x:sell_'+r,name:'Vender 100 de '+RN[r].toLowerCase(),desc:'Recibes '+Math.round(pr[r]*.7)+' de oro. Cada venta abarata el recurso.',cost:{[r]:100},act:()=>cmd({c:'market',op:'sell',r})})})}
   if(GAR[b.type]&&b.gar.length)L.push({id:'ungar',slot:12,icon:'x:ungar',name:'Sacar la guarnición',desc:'Todas las unidades salen del edificio ('+b.gar.length+').',act:()=>cmd({c:'ungar',id:b.id})});
   if(b.type==='tc')L.push({id:'bell',slot:13,icon:'x:bell',name:p.bell?'Todos a trabajar':'Campana del pueblo',desc:p.bell?'Los aldeanos refugiados vuelven a sus tareas.':'Los aldeanos cercanos se refugian en centros urbanos, torres y castillos, que disparan más flechas.',on:p.bell,act:()=>cmd({c:'bell'})})}
  L.push(del)}
 return L}
// contra qué es fuerte una unidad (según sus bonificaciones en tu edad)
const CLSN={inf:'infantería',arc:'tiradores',cav:'caballería y blindados',siege:'asedio y artillería',monk:'monjes',ship:'barcos',air:'aviones',bld:'edificios'};
function strongOf(t,o){const b=I.gd(t,o).bonus;if(!b)return'';const L=Object.entries(b).filter(([k,v])=>v>=2&&CLSN[k]).sort((a,c)=>c[1]-a[1]).slice(0,3).map(([k,v])=>`${CLSN[k]} <b>+${v}</b>`);return L.length?'Fuerte contra '+L.join(', '):''}
function cmdForKey(k){const i=opts.keys.grid.indexOf(k);return i<0?null:curCmds.find(c=>c.slot===i)}
function runCmd(c,ev){if(c.off){toast(c.req||'No disponible',true);sfx('err');return}c.act(ev);cmdSig=null;refreshUI()}
function delSel(click){const o=own();if(!o.length)return;const now=performance.now();if(now-delArm<1600){cmd({c:'del',ids:sel});sfx('cmd');setSel([]);delArm=0}else{delArm=now;cmdSig=null;toast((click?'Haz clic otra vez':'Pulsa Supr otra vez')+' para eliminar '+(o.length===1?'la unidad':o.length+' unidades')+' seleccionada'+(o.length===1?'':'s'),true);setTimeout(()=>{cmdSig=null},1700)}}
function nextIdle(){const idle=G.ul.filter(e=>!e.dead&&!e.gar&&e.owner===ME()&&e.type==='villager'&&e.o.t==='idle');if(!idle.length){toast('No hay aldeanos inactivos');return}const v=idle[idleIx++%idle.length];setSel([v.id]);R.centerOn(v.x/T,v.y/T)}
function selectArmy(center){const ids=G.ul.filter(e=>!e.dead&&!e.gar&&e.owner===ME()&&isMil(e)).map(e=>e.id);if(!ids.length){toast('No tienes ejército');return}setSel(ids);if(center)centerSel(ids);sfx('click')}

// ---------- paneles
// ---------- 7.0: selección del ejército por tipo (barra lateral) — clic: selecciona; Mayús+clic: selecciona y centra
const ATYPES=[['inf','Infantería','x:at_inf'],['arc','Tiradores','x:at_arc'],['cav','Caballería y blindados','x:at_cav'],['siege','Asedio y artillería','x:at_siege'],['air','Aviones','x:at_air'],['ship','Barcos de guerra','x:at_ship'],['monk','Monjes y sanitarios','x:at_monk']];
function armyClass(e){if(e.kind!=='unit'||e.gar||e.dead||e.owner!==ME())return null;if(e.type==='monk')return'monk';if(!isMil(e))return null;const d=I.gd(e.type,e.owner);return U[e.type].air?'air':U[e.type].naval?'ship':d.cls}
function selectArmyType(k,center){const ids=G.ul.filter(e=>armyClass(e)===k).map(e=>e.id);if(!ids.length)return;setSel(ids);if(center)centerSel(ids);sfx('click')}
function refreshArmyTypes(){const box=$('armyTypes');if(!box)return;const n={};for(const e of G.ul){const k=armyClass(e);if(k)n[k]=(n[k]||0)+1}
 const sig=ATYPES.map(([k])=>n[k]||0).join(',');if(box.dataset.s===sig)return;box.dataset.s=sig;
 const L=ATYPES.filter(([k])=>n[k]);box.hidden=!L.length;
 box.innerHTML=L.map(([k,name,ic])=>`<button class="at" data-at="${k}" title="${name}: seleccionar todos (Mayús: y centrar la cámara)"><img src="${R.icon(ic)}" alt=""><b>${n[k]}</b></button>`).join('')}
function refreshTop(){refreshArmyTypes();const p=PME();for(const r of RES)$('r-'+r).textContent=Math.floor(p.res[r]);
 const pe=$('r-pop');pe.textContent=p.pop+'/'+p.cap;pe.style.color=p.pop>=p.cap?'var(--bad)':'';
 let idle=0,army=0;for(const e of G.ul){if(e.dead||e.owner!==ME()||e.gar)continue;if(e.type==='villager'&&e.o.t==='idle')idle++;else if(isMil(e))army++}
 $('idlec').textContent=idle;$('idle').classList.toggle('zero',!idle);$('idleBigc').textContent=idle;$('idleBig').classList.toggle('zero',!idle);$('idleBig').classList.toggle('hot',idle>0);{const sh=!!(G.players[ME()]&&G.players[ME()].shel);$('shelterBtn').classList.toggle('on',sh);$('shelterTx').textContent=sh?'Salir todos':'Refugiar a todos'}{const af=!!(G.players[ME()]&&G.players[ME()].autoFarm);$('autoFarm').classList.toggle('on',af);$('autoFarmSt').textContent=af?'Sí':'No'}$('armyc').textContent=army;$('armyBtn').classList.toggle('zero',!army);
 $('age').textContent=AGES[p.age];$('age').title=I.AGEYEAR[p.age];document.body.dataset.age=p.age;const tc=G.bl.find(e=>!e.dead&&e.owner===ME()&&e.q.length&&e.q[0].k==='age');$('aging').hidden=!tc;if(tc)$('aging').textContent='Avanzando de edad · '+Math.floor(tc.q[0].t/tc.q[0].tot*100)+'%';
 $('clock').textContent=fmtT(G.t)+(G.wx&&G.wx!=='clear'?' · '+({rain:'🌧',snow:'❄',storm:'⛈',sand:'🌪'}[G.wx]||''):'');$('clock').title=G.wx&&G.wx!=='clear'?I.WX[G.wx].name:'';
 const pl=$('plist'),sig=G.players.map(q=>(q.out?1:0)+(q.ai?'a':'h')).join('');if(pl.dataset.s!==sig){pl.dataset.s=sig;pl.innerHTML=G.players.map(q=>`<span class="pl${q.out?' out':''}${q.i!==ME()&&I.isAlly(ME(),q.i)?' ally':''}" style="background:${PCOLORS[q.i]}" title="${esc(pName(q.i))} · ${CIVS[q.civ].name} · equipo ${q.team+1}${q.i!==ME()&&I.isAlly(ME(),q.i)?' · aliado':''}${q.out?' · derrotado':''}${mp()&&q.ai&&!q.out?' · IA':''}"></span>`).join('')}
 // cuentas atrás de victoria
 const vt=$('vict');let h='';if(G.cfg.win==='standard'){
  if(G.wonder){const w=G.ents.get(G.wonder.id);if(w&&!w.dead){const mine=I.isAlly(w.owner,ME());h+=`<div class="vc ${mine?'good':'bad'}"><span>Maravilla · ${esc(pName(w.owner))}</span><b>${fmtT(WONDER_T-(G.t-G.wonder.t0))}</b></div>`}}
  if(G.relicHold){const mine=G.relicHold.team===PME().team;h+=`<div class="vc ${mine?'good':'bad'}"><span>Reliquias · ${mine?'tu bando':'rival'}</span><b>${fmtT(RELIC_T-(G.t-G.relicHold.t0))}</b></div>`}}
 if(G.hill){const H=G.hill;for(const tm of[...new Set(G.players.map(p=>p.team))]){const v=H.prog[tm]||0,ow=G.players.find(p=>p.team===tm),mine=tm===PME().team;if(v||mine)h+=`<div class="vc ${mine?'good':'bad'}"><span>Colina · ${mine?'tu bando':esc(ow.name)}${H.team===tm&&!H.hot?' ⚑':''}</span><b>${fmtT(I.HILL_T-v)}</b></div>`}if(H.hot)h+='<div class="vc bad"><span>¡Colina en disputa!</span><b>⚔</b></div>'}
 if(G.surv){const S=G.surv;h+=`<div class="vc ${S.left?'bad':'good'}"><span>${S.n?'Oleada '+S.n+' de '+I.SURV_N:'Prepara la defensa'}${S.left?' · quedan '+S.left:''}</span><b>${S.n<I.SURV_N?fmtT(S.next-G.t):'última'}</b></div>`}
 if(mp()){const s=Net.stats();if(s.wait>1)h+=`<div class="vc bad"><span>Esperando a otros jugadores…</span><b>${Math.floor(s.wait)} s</b></div>`;if(Net.paused)h+='<div class="vc"><span>Partida en pausa</span><b>‖</b></div>'}
 if(vt.dataset.h!==h){vt.dataset.h=h;vt.innerHTML=h;vt.hidden=!h}}
// producción en curso de todo el reino: clic lleva al edificio
function refreshProd(){const el=$('prod');if(!el)return;const me=ME(),by=new Map();if(!G.spectate)for(const L of[G.bl,G.ul])for(const b of L){if(b.dead||b.owner!==me||!b.q||!b.q.length)continue;const q=b.q[0],k=q.k,o=by.get(k);const f=q.t/q.tot;if(o){o.n+=b.q.filter(x=>x.k===k).length;if(f>o.f){o.f=f;o.id=b.id}o.blk=o.blk&&q.blocked}else by.set(k,{k,n:b.q.filter(x=>x.k===k).length,f,id:b.id,blk:q.blocked})}
 const L=[...by.values()].slice(0,16),sig=L.map(o=>o.k+o.n+(o.blk?'!':'')).join('|')+PME().age;el.hidden=!L.length;
 if(el.dataset.s!==sig){el.dataset.s=sig;el.innerHTML=L.map(o=>{const t=o.k==='age'?'Avanzando a la '+AGES[PME().age+1]:o.k.startsWith('t:')?'Investigando '+TECH[o.k.slice(2)].name:I.uName(o.k,me);return`<button class="pc${o.blk?' blk':''}${o.k==='age'||o.k.startsWith('t:')?' tec':''}" data-id="${o.id}" title="${esc(t)}${o.blk?' · sin población':''}"><img src="${R.icon(o.k==='age'?'x:age'+(PME().age+1):o.k.startsWith('t:')?o.k:'u:'+o.k)}" alt="">${o.n>1?`<b>${o.n}</b>`:''}<i></i></button>`}).join('')}
 [...el.children].forEach((c,i)=>{const o=L[i];if(!o)return;c.dataset.id=o.id;c.lastElementChild.style.width=Math.min(100,o.f*100)+'%'});
 const s=$('scnObj');el.style.top=(s&&!s.hidden?s.offsetTop+s.offsetHeight+8:66)+'px'}
$('prod').addEventListener('mousedown',ev=>{const b=ev.target.closest('.pc');if(!b||!G)return;const e=G.ents.get(+b.dataset.id);if(e){setSel([e.id]);R.centerOn(e.x/T,e.y/T);sfx('click')}});
function refreshGroups(){const el=$('groups');const html=Object.keys(groups).sort().map(k=>{const ids=groups[k].filter(id=>{const e=G.ents.get(id);return e&&!e.dead&&e.owner===ME()});groups[k]=ids;if(!ids.length)return'';
  const by={};for(const id of ids){const t=G.ents.get(id).type;by[t]=(by[t]||0)+1}const top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0][0],e0=G.ents.get(ids[0]);
  return`<button class="grp${ids.every(id=>sel.includes(id))&&sel.length===ids.length?' on':''}" data-g="${k}" title="Grupo ${k} · doble pulsación para centrar la cámara"><b>${k}</b><img src="${R.icon((e0.kind==='bld'?'b:':'u:')+top)}" alt=""><span>${ids.length}</span></button>`}).join('');
 if(el.dataset.h!==html){el.dataset.h=html;el.innerHTML=html}el.hidden=!html}
function hpBar(e){const f=Math.max(0,e.hp/e.maxhp);return`<div class="hp ${f<.25?'low':f<.5?'mid':''}"><i style="width:${f*100}%"></i></div><div class="hpt">${Math.ceil(Math.max(0,e.hp))} / ${e.maxhp}</div>`}
function queueHTML(b){const p=PME(),d=B[b.type]||U[b.type],done=(d.techs||[]).filter(t=>p.tech[t]);
 const doneH=done.length?`<div class="qlab" style="margin-top:4px">Investigado</div><div class="done">${done.map(t=>`<img src="${R.icon('t:'+t)}" title="${TECH[t].name}" alt="">`).join('')}</div>`:'';
 const garH=GAR[b.type]&&b.gar?`<div class="qnote">Guarnición ${b.gar.length}/${I.garCap(b)}${b.relics&&b.relics.length?' · reliquias '+b.relics.length:''}</div>`:(b.relics&&b.relics.length?`<div class="qnote">Reliquias guardadas: ${b.relics.length} (+${(b.relics.length*.5).toFixed(1)} de oro/s)</div>`:'');
 if(!b.q.length)return`<div class="queue"><div class="qlab">Producción</div><div class="qnote">Sin órdenes.${(d.trains||[]).length?(b.rally?' Punto de reunión fijado.':' Clic derecho en el mapa para fijar un punto de reunión.'):''}</div>${garH}${doneH}</div>`;
 const q0=b.q[0],ic=q=>q.k==='age'?'x:age'+(p.age+1):q.k.startsWith('t:')?q.k:'u:'+q.k,nm=q=>q.k==='age'?'Avanzando a la '+AGES[p.age+1]:q.k.startsWith('t:')?'Investigando '+TECH[q.k.slice(2)].name:I.uName(q.k,ME());
 return`<div class="queue"><div class="qlab">Producción${q0.blocked?' · <span style="color:var(--bad)">sin población</span>':''}</div><div class="qrow">${b.q.map((q,i)=>`<div class="qi${i===0&&q.blocked?' blk':''}" data-q="${i}" title="Cancelar"><img src="${R.icon(ic(q))}" alt="">${i===0?`<div class="pb" style="width:${q.t/q.tot*100}%"></div>`:''}</div>`).join('')}</div><div class="qnote">${nm(q0)}${q0.blocked?'':' · '+Math.ceil(q0.tot-q0.t)+' s'}</div>${garH}${doneH}</div>`}
function single(e){let icon,name,body='',right='';const mine=e.owner===ME();
 if(e.kind==='relic'){icon='r:relic';name='Reliquia';body=`<div class="state">${e.holder?'Custodiada':'Sin dueño'}. Un monje puede recogerla y guardarla en un monasterio: produce oro y, si tu bando reúne todas, gana en ${Math.round(RELIC_T/60)} minutos.</div>`}
 else if(e.kind==='res'){icon='r:'+e.type;name=RDEF[e.type].name;body=`<div class="hp prog"><i style="width:${e.amt/e.max*100}%"></i></div><div class="hpt">${RN[RDEF[e.type].r]} · ${Math.ceil(e.amt)} / ${e.max}</div>${e.type==='fish'?'<div class="state">Se pesca con barcos pesqueros desde el muelle.</div>':''}`}
 else if(e.kind==='unit'){const d=U[e.type];icon='u:'+e.type;name=I.uName(e.type,e.owner);
  const st=[];if(d.atk)st.push(`Ataque <b>${I.uAtk(e)}</b>`);st.push(`Armadura <b>${I.uArmor(e,false)}</b>`);if(d.parmor)st.push(`Contra flechas <b>${I.uArmor(e,true)}</b>`);if(d.ranged||e.type==='monk')st.push(`Alcance <b>${I.uRange(e)}</b>`);st.push(`Visión <b>${d.sight}</b>`);if(e.kl||e.vet)st.push(`${e.vet?`<span class="vets" title="${['','Veterano','Élite','Leyenda'][e.vet]}: +${e.vet*10} % de vida y +${e.vet*8} % de ataque">${'★'.repeat(e.vet)}</span> `:''}<b>${e.kl||0}</b> ${e.kl===1?'baja':'bajas'}${(e.vet||0)<3?` / ${I.VETK[e.vet||0]}`:''}`);
  body=hpBar(e)+`<div class="stats">${st.map(s=>`<span>${s}</span>`).join('')}</div>`;
  if(e.type==='monk')body+=`<div class="hp faith" style="margin-top:7px"><i style="width:${e.faith*100}%"></i></div><div class="hpt">Fe ${Math.floor(e.faith*100)} %${e.chan?' · convirtiendo '+Math.floor(e.chan*100)+' %':''}</div>`;
  if(e.cargo){const pl=e.type==='airlift'?e.cargo.reduce((s,id)=>{const x=G.ents.get(id);if(!x)return s;const c=I.gd(x.type,x.owner).cls;return s+(c==='cav'||c==='siege'?4:1)},0):e.cargo.length;body+=`<div class="state">Carga: ${e.type==='airlift'?e.cargo.length+' unidades · '+pl+'/'+I.garCap(e)+' plazas':e.cargo.length+'/'+I.garCap(e)+' unidades'}</div>`}
  if(e.type==='carrier')body+=`<div class="state">Aviones: ${G.ul.filter(x=>!x.dead&&x.pad===e.id).length}/6</div>`;
  if(mine&&e.q)right=queueHTML(e);
  if(e.type==='trade'&&e.o.t==='trade'){const a=G.ents.get(e.o.a),b2=G.ents.get(e.o.b);if(a&&b2)body+=`<div class="state">Ruta comercial: ${I.tradeGold(a,b2)} de oro por viaje</div>`}
  if(mine){const stn=['agresiva','defensiva','mantener posición'][e.st||0];body+=`<div class="state">${I.stateText(e)}${e.carry&&e.carry.a>0?` · lleva ${e.carry.a} de ${RN[e.carry.t].toLowerCase()}`:''}${isMil(e)?' · actitud '+stn:''}${e.oq&&e.oq.length?' · '+e.oq.length+' órdenes en cola':''}</div>`}}
 else{const d=B[e.type];icon='b:'+e.type;name=I.bName(e.type,e.owner);
  if(!I.isVisible(e)&&!mine&&!I.isAlly(e.owner,ME()))body='<div class="state" style="color:var(--mut)">Visto por última vez hace un rato. Puede haber cambiado.</div>';
  else if(e.bp<1)body=`<div class="hp prog"><i style="width:${e.bp*100}%"></i></div><div class="hpt">En construcción · ${Math.floor(e.bp*100)}%</div>${mine?'<div class="state">Selecciona aldeanos y haz clic derecho sobre el edificio para ayudar.</div>':''}`;
  else{body=hpBar(e);const st=[];if(d.pop)st.push(`Población <b>+${d.pop}</b>`);if(d.atk)st.push(`Ataque <b>${I.bAtk(e)}</b>`);if(d.farm)st.push(`Comida <b>${Math.ceil(e.amt)}</b>`);if(d.drop)st.push(d.drop==='fish'?'Recibe pescado':'Punto de entrega');st.push(`Armadura <b>${I.bArmor(e.type,e.owner)}</b>`);if(d.gate)st.push('Paso para tu bando');body+=`<div class="stats">${st.map(s=>`<span>${s}</span>`).join('')}</div>`;
   if(d.market)body+=`<div class="stats">${['food','wood','stone'].map(r=>`<span>${RICON[r]} <b>${Math.round(G.price[r])}</b></span>`).join('')}<span style="color:var(--dim)">oro por 100</span></div>`;
   if(d.wonder&&G.wonder&&G.wonder.id===e.id)body+=`<div class="state">Victoria en ${fmtT(WONDER_T-(G.t-G.wonder.t0))}</div>`}
  if(mine&&e.bp>=1&&(d.trains||d.techs||GAR[e.type]||(e.relics&&e.relics.length)))right=queueHTML(e)}
 return`<div class="ent"><div class="portrait"><img src="${R.icon(icon)}" alt=""></div><div class="edet"><div class="ename">${esc(name)}</div>${ownerLabel(e.kind==='relic'?null:e.owner)}${body}</div>${right}</div>`}
function refreshInfo(){const el=$('info');const ents=sel.map(id=>G.ents.get(id)).filter(e=>e&&!e.dead&&!(e.kind==='unit'&&e.gar&&e.owner!==ME()));
 if(ents.length!==sel.length||ents.some(e=>e.kind==='unit'&&sel.length>1&&e.owner!==ME())){sel=ents.filter(e=>sel.length===1||e.owner===ME()).map(e=>e.id);R.setSelection(sel);cmdSig=null}
 if(!ents.length){const p=PME(),k='e'+p.age+p.civ;if(el.dataset.s!==k){el.dataset.s=k;el.innerHTML=`<div class="empty"><b>${AGES[p.age]} · ${CIVS[p.civ].name}</b><span>${CIVS[p.civ].desc}</span><span>Selecciona aldeanos para construir o un edificio para entrenar unidades e investigar. ${keyName(opts.keys.army)}: todo el ejército.</span></div>`}return}
 el.dataset.s='';
 if(ents.length===1){el.innerHTML=single(ents[0]);return}
 const by={};for(const e of ents){(by[e.type]||(by[e.type]={t:e.type,k:e.kind,n:0,hp:0,max:0})).n++;by[e.type].hp+=Math.max(0,e.hp);by[e.type].max+=e.maxhp}
 el.innerHTML=`<div class="ent"><div class="edet" style="flex:0 0 150px"><div class="ename">${ents.length} unidades</div><div class="owner" style="color:${PCOLORS[ME()]}"><i style="background:${PCOLORS[ME()]}"></i>Selección</div><div class="state" style="color:var(--mut)">Clic en un tipo para aislarlo. Mayús + clic lo quita.</div></div><div class="grid">${Object.values(by).map(g=>`<div class="gi" data-t="${g.t}" title="${esc(g.k==='unit'?I.uName(g.t,ME()):I.bName(g.t,ME()))}"><img src="${R.icon((g.k==='unit'?'u:':'b:')+g.t)}" alt=""><span class="n">${g.n}</span><div class="hb"><i style="width:${g.hp/g.max*100}%"></i></div></div>`).join('')}</div></div>`}
function refreshCmds(){curCmds=commands();const p=PME(),el=$('cmds');
 const sig=curCmds.map(c=>c.id+(c.off?0:1)+c.slot).join('|')+opts.keys.grid.join('');
 if(sig!==cmdSig){cmdSig=sig;el.innerHTML='';for(const c of curCmds){const b=document.createElement('button');b.className='cb'+(c.off?' off':'');b.style.gridColumn=c.slot%5+1;b.style.gridRow=Math.floor(c.slot/5)+1;
   b.innerHTML=`<img src="${R.icon(c.icon)}" alt=""><span class="k">${c.id==='del'?'Supr':esc(keyName(gridKey(c.slot)))}</span>`;b.dataset.id=c.id;b.setAttribute('aria-label',c.name);
   b.addEventListener('click',ev=>{AU.init();const cc=curCmds.find(x=>x.id===c.id);if(cc)runCmd(cc,ev)});
   b.addEventListener('contextmenu',ev=>{const cc=curCmds.find(x=>x.id===c.id);if(cc&&cc.alt&&!cc.off){cc.alt();sfx('click');cmdSig=null;refreshUI()}});
   b.addEventListener('mouseenter',()=>{if(performance.now()-tch.t<900)return;tipCmd=c.id;showTip()});touchCmd(b,c.id);b.addEventListener('mouseleave',()=>{tipCmd=null;$('tip').hidden=true});el.appendChild(b)}
  if(tipCmd&&!curCmds.some(c=>c.id===tipCmd)){tipCmd=null;$('tip').hidden=true}}
 const hint=tut.on&&curHint();
 for(const b of el.children){const c=curCmds.find(x=>x.id===b.dataset.id);if(!c)continue;b.classList.toggle('poor',!!c.cost&&!I.canAfford(p,c.cost));b.classList.toggle('on',!!c.on||c.id==='b:'+bm||(c.id==='amove'&&amode)||(c.id==='patrol'&&pmode));b.classList.toggle('hint',!!hint&&c.id===hint);if(!!c.rep!==b.classList.contains('rep')){b.classList.toggle('rep',!!c.rep);const q=b.querySelector('.inf');if(c.rep&&!q)b.insertAdjacentHTML('beforeend','<span class="inf">∞</span>');else if(!c.rep&&q)q.remove()}}
 if(tipCmd&&!paused)showTip()}
function showTip(){const c=curCmds.find(x=>x.id===tipCmd),t=$('tip');if(!c){t.hidden=true;return}const p=PME();
 t.innerHTML=`<div class="tn">${esc(c.name)}<span class="tk">${c.id==='del'?'Supr':esc(keyName(gridKey(c.slot)))}</span></div>${c.cost?costHTML(c.cost,p):''}<div class="td">${c.desc||''}${c.time?` <span style="color:var(--dim)">· ${c.time} s</span>`:''}</div>${c.strong?`<div class="td" style="color:#b9dca8">${c.strong}</div>`:''}${c.off&&c.req?`<div class="tr">${c.req}</div>`:''}${tch.tip&&!c.off&&(c.alt||c.id.startsWith('u:'))?`<div class="tt"><button data-tx="5">Entrenar 5</button>${c.alt?`<button data-tx="alt"${c.rep?' class="on"':''}>∞ Continuo</button>`:''}</div>`:''}`;
 t.hidden=false;const b=[...$('cmds').children].find(x=>x.dataset.id===tipCmd);if(!b)return;const r=b.getBoundingClientRect();t.style.left=Math.max(8,Math.min(innerWidth-268,r.left+r.width/2-130))+'px';t.style.top=(r.top-t.offsetHeight-10)+'px'}
// poderes de era: botones con recarga; clic y luego un punto del mapa
let pwmode=null;
function drawPowers(force){const el=$('powers');if(!el)return;const p=G&&G.players[ME()];if(!p||G.cfg.spec){el.innerHTML='';return}
 const list=Object.entries(I.POWERS).filter(([k,W])=>W.age<=p.age);const html=list.map(([k,W])=>{const left=Math.max(0,Math.ceil(((p.pw||{})[k]||0)-G.t)),poor=!I.canAfford(p,W.cost);
  return`<button class="panel qb pw${left?' cd':''}${poor?' poor':''}${pwmode===k?' on':''}" data-k="${k}" title="${esc(W.name)} · ${W.cost.gold} de oro · recarga ${W.cd} s. ${esc(W.desc)}"><span>${esc(W.name)}</span><b>${left?left+' s':W.cost.gold}</b></button>`}).join('');
 if(force||el.dataset.h!==html){el.dataset.h=html;el.innerHTML=html}}
// a partir de la Edad Industrial la piedra pasa a ser metal (mismo recurso, otro nombre e icono)
const STONE_SVG=RICON.stone,METAL_SVG='<svg viewBox="0 0 16 16"><path fill="#9fb0c0" d="M2 11.5 4.2 6h7.6l2.2 5.5Z"/><path fill="#cfdbe6" d="M4.2 6h7.6l-.8 1.6H5Z"/><path fill="#6f7f8e" d="M2 11.5h12v1.4H2Z"/></svg>';
function metalSync(){const m=!!(G&&G.players[ME()]&&G.players[ME()].age>=4);if(m===metalSync.m)return;metalSync.m=m;
 RN.stone=m?'Metal':'Piedra';RDEF.stone.name=m?'Yacimiento de metal':'Cantera de piedra';RICON.stone=m?METAL_SVG:STONE_SVG;
 const b=$('r-stone');if(b){const box=b.parentElement;box.title=RN.stone;const sv=box.querySelector('svg');if(sv)sv.outerHTML=RICON.stone}cmdSig=null}
function refreshUI(){if(!G||mode!=='play')return;metalSync();{const a=PME().age;if(a!==refreshUI.age){if(refreshUI.age!=null&&a>refreshUI.age)autoSave();refreshUI.age=a;AU.scene('game',a)}const w=G.wx||'clear';AU.ambient(w==='rain'||w==='storm'?'rain':w==='sand'||w==='snow'?'wind':a>=5?'city':'day')}drawPowers();refreshTop();refreshInfo();refreshCmds();refreshGroups();refreshProd();
 const o=own();R.setRally(o.length===1&&o[0].kind==='bld'&&o[0].rally?o[0].rally:null);
 let cur='default';if(bm||amode)cur='crosshair';else if(!mouse.down&&o.some(e=>e.kind==='unit')){const h=entAtScreen(mouse.x,mouse.y);if(h&&h.owner!=null&&I.isEnemy(ME(),h.owner))cur='crosshair';else if(h&&(h.kind==='res'||h.kind==='relic'||(h.kind==='bld'&&h.owner===ME())))cur='pointer'}cv.style.cursor=cur}

// ---------- minimapa (rombo alineado con la cámara)
let mTer=null,fogC=null,fogX=null,fogImg=null;
const miniRC={g:null,c:null};
function miniTerrain(){const c=document.createElement('canvas');c.width=MW;c.height=MH;const x=c.getContext('2d'),d=x.createImageData(MW,MH);
 const RC={tree:[34,62,33],gold:[228,192,84],stone:[168,170,166],berry:[176,62,74],fish:[120,170,196],shorefish:[120,170,196]};
 if(miniRC.g!==G){miniRC.g=G;miniRC.c=I.realCells?I.realCells():null}const SAT=miniRC.c&&miniRC.c.col;
 // mapas reales: color del satélite; montañas en gris roca
 for(let i=0;i<MW*MH;i++){const t=G.ter[i],h=G.hgt?Math.min(40,G.hgt[i]*14):0;let col=t===1?[44,90,118]:t===2?[92,130,140]:t===3?[150+h*.8,146+h*.8,138+h*.8]:SAT?[SAT[i*3]*.75+30+h*.4,SAT[i*3+1]*.75+34+h*.4,SAT[i*3+2]*.7+20+h*.3]:[72+h,100+h,50+h*.5];const o=G.occ[i];if(o){const e=G.ents.get(o);if(e&&e.kind==='res')col=RC[e.type]}d.data[i*4]=col[0];d.data[i*4+1]=col[1];d.data[i*4+2]=col[2];d.data[i*4+3]=255}
 x.putImageData(d,0,0);mTer=c;fogC=document.createElement('canvas');fogC.width=MW;fogC.height=MH;fogX=fogC.getContext('2d');fogImg=fogX.createImageData(MW,MH)}
function miniXf(){const k=mini.width/(MW*Math.SQRT2)*.97,y=R.view.yaw,fx=-Math.sin(y),fz=-Math.cos(y),rx=Math.cos(y),rz=-Math.sin(y);
 const a=k*rx,c=k*rz,b=-k*fx,d=-k*fz,cx=mini.width/2,cy=mini.height/2;return{a,b,c,d,e:cx-a*MW/2-c*MH/2,f:cy-b*MW/2-d*MH/2}}
function drawMini(){const m=miniXf();mc.setTransform(1,0,0,1,0,0);mc.clearRect(0,0,mini.width,mini.height);
 mc.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);mc.imageSmoothingEnabled=false;mc.drawImage(mTer,0,0);
 const ss=new Set(sel);
 for(const [id,e] of G.mem){const l=G.ents.get(id);if(l&&I.isVisible(l))continue;mc.fillStyle=PCOLORS[e.owner];mc.globalAlpha=.55;mc.fillRect(e.tx,e.ty,e.size,e.size);mc.globalAlpha=1}
 for(const e of G.bl){if(e.dead||!I.isVisible(e))continue;mc.fillStyle=ss.has(e.id)?'#ffffff':PCOLORS[e.owner];mc.fillRect(e.tx,e.ty,e.size,e.size)}
 for(const e of G.ul){if(e.dead||!visUnit(e))continue;mc.fillStyle=ss.has(e.id)?'#ffffff':PCOLORS[e.owner];const s=U[e.type].naval?2.2:1.6;mc.fillRect(e.x/T-s/2,e.y/T-s/2,s,s)}
 for(const e of G.rel){if(e.dead||!I.isVisible(e))continue;mc.fillStyle='#fff3b0';mc.beginPath();mc.arc(e.x/T,e.y/T,1.2,0,7);mc.fill()}
 const fd=fogImg.data;for(let i=0;i<MW*MH;i++){fd[i*4+3]=G.vis[i]?0:(G.exp[i]?120:255);fd[i*4]=6;fd[i*4+1]=7;fd[i*4+2]=9}fogX.putImageData(fogImg,0,0);mc.imageSmoothingEnabled=true;mc.drawImage(fogC,0,0);
 mc.save();mc.beginPath();mc.rect(0,0,MW,MH);mc.clip();const fr=R.frustum();mc.strokeStyle='rgba(255,255,255,.9)';mc.lineWidth=.45*MW/88;mc.beginPath();fr.forEach(([x,z],i)=>i?mc.lineTo(x,z):mc.moveTo(x,z));mc.closePath();mc.stroke();mc.restore();
 for(const p of pings){p.t+=.2;mc.strokeStyle=`rgba(${p.c||'255,96,72'},${Math.max(0,1-p.t/3)})`;mc.lineWidth=.7*MW/88;mc.beginPath();mc.arc(p.x,p.z,1.5+(p.t%1)*5,0,7);mc.stroke()}pings=pings.filter(p=>p.t<3);
 mc.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);mc.strokeStyle='rgba(255,255,255,.18)';mc.lineWidth=.4;mc.strokeRect(0,0,MW,MH)}
function miniToWorld(ev){const r=mini.getBoundingClientRect(),sx=(ev.clientX-r.left)*mini.width/r.width,sy=(ev.clientY-r.top)*mini.height/r.height,m=miniXf();
 const x=sx-m.e,y=sy-m.f,det=m.a*m.d-m.b*m.c;return{x:(m.d*x-m.c*y)/det,z:(-m.b*x+m.a*y)/det}}
let miniDrag=false;
mini.addEventListener('mousedown',ev=>{AU.init();if(mode!=='play'||(paused&&!mp()))return;const w=miniToWorld(ev);
 if(ev.button===2||ev.ctrlKey){if(!own().length)return;cmd({c:'right',ids:sel,x:Math.max(0,Math.min(MW-.5,w.x))*T,y:Math.max(0,Math.min(MH-.5,w.z))*T,q:ev.shiftKey});R.marker(w.x,w.z,0x9be07e);sfx('cmd');return}
 miniDrag=true;R.centerOn(w.x,w.z)});
window.addEventListener('mousemove',ev=>{if(miniDrag){const w=miniToWorld(ev);R.centerOn(w.x,w.z)}});
window.addEventListener('mouseup',()=>{miniDrag=false});

// ---------- superposición 2D (barras de vida, conversión, grupos y selección por caja)
const HB={knight:1.3,scout:1.25,cataphract:1.3,jinete:1.25,mangudai:1.25,trade:1.1,ram:1,mangonel:1.2,fishship:1.1,galley:1.5,transport:1.4,tknight:1.1};
const HBB={tc:3.6,tower:4,house:1.7,farm:.6,monastery:3.4,smith:2.3,palisade:1.3,wall:1.4,gate:1.7,castle:4.3,wonder:5.6,market:1.8,dock:2.2};
function drawOverlay(){oc.setTransform(dpr,0,0,dpr,0,0);oc.clearRect(0,0,innerWidth,innerHeight);if(mode!=='play'||!G)return;
 const ss=new Set(sel),gof={};for(const k in groups)for(const id of groups[k])gof[id]=k;
 oc.font='600 10px -apple-system,Helvetica,sans-serif';oc.textAlign='center';
 const one=e=>{if(e.dead)return;const s=ss.has(e.id),cons=e.kind==='bld'&&e.bp<1,wall=e.kind==='bld'&&B[e.type].wall,g=gof[e.id];
  if(!s&&e.hp>=e.maxhp&&!cons&&!e.chan&&!g&&!e.vet)return;if(wall&&!s&&!cons&&e.hp>=e.maxhp*.999)return;if(e.kind==='unit'?!visUnit(e):!I.isVisible(e))return;
  const h=(e.kind==='unit'?(HB[e.type]||.95):(HBB[e.type]||2))+(U[e.type]&&U[e.type].naval?-.2:R.hAt(e.x/T,e.y/T));
  const p=R.project(e.x/T,h,e.y/T);if(p.z>1||p.x<-60||p.y<-60||p.x>innerWidth+60||p.y>innerHeight+60)return;
  const w=e.kind==='unit'?26:Math.min(90,(wall?18:30)+e.size*12),x=Math.round(p.x-w/2),y=Math.round(p.y);
  const f=cons?e.bp:Math.max(0,e.hp/e.maxhp);
  if(s||e.hp<e.maxhp||cons){oc.fillStyle='rgba(8,9,11,.7)';oc.fillRect(x-1,y-1,w+2,5);
   oc.fillStyle=cons?'#d8b46a':(e.owner===ME()?(f>.5?'#8fca7b':f>.25?'#e5c15a':'#ea7a63'):I.isAlly(ME(),e.owner)?'#8fd0ff':'#e2553f');oc.fillRect(x,y,Math.max(1,w*f),3)}
  if(e.vet&&R.view.dist<46){oc.strokeStyle='rgba(8,9,11,.85)';for(let ps=0;ps<2;ps++){oc.lineWidth=ps?1.5:3.4;if(ps)oc.strokeStyle=e.owner===ME()||I.isAlly(ME(),e.owner)?'#ffd977':'#ff9a80';oc.beginPath();for(let q=0;q<e.vet;q++){const vx=p.x+w/2+7,vy=y+4-q*3.6;oc.moveTo(vx-3.2,vy);oc.lineTo(vx,vy-2.6);oc.lineTo(vx+3.2,vy)}oc.stroke()}}
  if(e.chan){oc.fillStyle='rgba(8,9,11,.7)';oc.fillRect(x-1,y+5,w+2,4);oc.fillStyle='#f0d493';oc.fillRect(x,y+6,w*Math.min(1,e.chan),2)}
  if(g&&e.owner===ME()&&(s||R.view.dist<30)){oc.fillStyle='rgba(8,9,11,.65)';oc.fillRect(p.x-6,y-15,12,12);oc.fillStyle='#f0d493';oc.fillText(g,p.x,y-5.5)}};
 for(const e of G.bl)one(e);for(const e of G.ul)one(e);
 if(mouse.down&&mouse.drag){const x0=Math.min(mouse.sx,mouse.x),y0=Math.min(mouse.sy,mouse.y),w=Math.abs(mouse.x-mouse.sx),h=Math.abs(mouse.y-mouse.sy);
  oc.fillStyle='rgba(216,180,106,.07)';oc.fillRect(x0,y0,w,h);oc.strokeStyle='rgba(240,212,147,.85)';oc.lineWidth=1;oc.strokeRect(x0+.5,y0+.5,w,h)}}

// ---------- entrada
function tileAtMouse(){const w=R.screenToWorld(mouse.x,mouse.y);return w?[Math.floor(w.x),Math.floor(w.z)]:null}
function ghostTiles(){const p0=PME(),s=B[bm].size,c=B[bm].cost;
 if(wallDrag){const e=tileAtMouse();if(!e)return[];const res=Object.assign({},p0.res);
  return I.wallLine(wallDrag[0],wallDrag[1],e[0],e[1]).map(([x,y])=>{let ok=I.canPlace(bm,x,y,ME());if(ok){for(const k in c)if(res[k]<c[k])ok=false;if(ok)for(const k in c)res[k]-=c[k]}return[x,y,ok]})}
 const w=R.screenToWorld(mouse.x,mouse.y);if(!w)return[];let tx=Math.round(w.x-s/2),ty=Math.round(w.z-s/2);
 // muelles: se ajustan solos a la posición válida más cercana en la orilla (hasta 4 casillas)
 if(B[bm].coast&&!I.canPlace(bm,tx,ty,ME())){let best=null,bd=99;for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.hypot(dx,dy);if(d>=bd)continue;if(I.canPlace(bm,tx+dx,ty+dy,ME())){bd=d;best=[tx+dx,ty+dy]}}if(best){tx=best[0];ty=best[1]}}
 return[[tx,ty,I.canPlace(bm,tx,ty,ME())&&I.canAfford(p0,c)]]}
function place(shift){const t=ghostTiles()[0];if(!t)return;cmd({c:'place',b:bm,tx:t[0],ty:t[1],ids:sel,q:shift});if(!t[2])return;
 const s2=B[bm].size/2;R.puff(t[0]+s2,.1+R.hAt(t[0]+s2,t[1]+s2),t[1]+s2,0xb8a07a,5);if(mp())sfx('place');ackFor('build');if(!shift){bm=null;R.setGhost(null);cmdSig=null}}
function rightClick(ev){if(G&&(G.spectate||G.replay))return;if(bm){bm=null;wallDrag=null;R.setGhost(null);cmdSig=null;return}if(amode||pmode||dmode){amode=false;pmode=false;dmode=false;cmdSig=null;return}
 if(!own().length)return;const w=R.screenToWorld(ev.clientX,ev.clientY);if(!w)return;const tgt=entAtScreen(ev.clientX,ev.clientY);
 let r;if(mp()){Net.cmd({c:'right',ids:sel,x:w.x*T,y:w.z*T,tgt:tgt?tgt.id:null,q:ev.shiftKey});r=tgt&&tgt.owner!=null&&I.isEnemy(ME(),tgt.owner)?'atk':tgt&&(tgt.kind==='res'||tgt.kind==='relic')?'gather':'move'}
 else{if(G.replay)return;const rc={c:'right',ids:sel,x:w.x*T,y:w.z*T,tgt:tgt?tgt.id:null,q:ev.shiftKey};r=I.exec(ME(),rc);if(!r)return;if(REC)REC.cmds.push([REC.tick,ME(),rc])}
 const col={atk:0xff6a55,conv:0xf0d493,heal:0x7dff9a,gather:0xf0cf7a,build:0xf0cf7a,rally:0x9fd4ff,gar:0x9fd4ff,unload:0x9fd4ff}[r]||0x9be07e;
 if(tgt&&r!=='move'&&r!=='rally'&&r!=='unload')R.marker(tgt.x/T,tgt.y/T,col);else R.marker(w.x,w.z,col);sfx('cmd');if(r!=='rally')ackFor(r);refreshUI()}
function clickSelect(shift,dbl){const e=entAtScreen(mouse.sx,mouse.sy);
 if(!e){if(!shift)setSel([]);return}
 if(dbl&&e.owner===ME()&&e.kind==='unit'){const ids=[];for(const u of G.ul){if(u.dead||u.gar||u.owner!==ME()||u.type!==e.type)continue;if(dbl===3){ids.push(u.id);continue}const p=R.project(u.x/T,.3,u.y/T);if(p.x>=0&&p.y>=0&&p.x<=innerWidth&&p.y<=innerHeight)ids.push(u.id)}setSel(ids);if(dbl===3)toast('Seleccionadas todas: '+I.uName(e.type,ME())+' ('+ids.length+')');return}
 if(shift&&e.owner===ME()&&e.kind==='unit'&&own().every(x=>x.kind==='unit')){const s=sel.slice(),i=s.indexOf(e.id);if(i>=0)s.splice(i,1);else s.push(e.id);setSel(s);return}
 setSel([e.id]);sfx('click')}
function boxSelect(shift){const x0=Math.min(mouse.sx,mouse.x),x1=Math.max(mouse.sx,mouse.x),y0=Math.min(mouse.sy,mouse.y),y1=Math.max(mouse.sy,mouse.y),ids=[];
 for(const e of G.ul){if(e.dead||e.gar||e.owner!==ME())continue;const ay=U[e.type].air?R.entY(e):null,p=R.project(e.x/T,ay!=null?ay:.3+(U[e.type].naval?-.2:R.hAt(e.x/T,e.y/T)),e.y/T);if(p.x>=x0&&p.x<=x1&&p.y>=y0&&p.y<=y1)ids.push(e.id)}
 if(shift)setSel([...new Set(own().filter(e=>e.kind==='unit').map(e=>e.id).concat(ids))]);else setSel(ids);if(ids.length)sfx('click')}
const inputBlocked=()=>mode!=='play'||(paused&&!mp())||G.over||!$('pause').hidden;
cv.addEventListener('mousedown',ev=>{AU.init();if(ev.button===1){ev.preventDefault();if(mode==='play')midDrag=ev.clientX;return}if(inputBlocked())return;mouse.x=ev.clientX;mouse.y=ev.clientY;
 if(ev.button===2||(ev.button===0&&ev.ctrlKey)){rightClick(ev);return}
 if(ev.button!==0)return;
 if(bm){if(B[bm].wall&&!B[bm].gate){wallDrag=tileAtMouse();return}place(ev.shiftKey);return}
 if(aim(ev))return;
 mouse.down=true;mouse.sx=ev.clientX;mouse.sy=ev.clientY;mouse.drag=false});
// poder, paracaídas, patrulla o avance pendientes de un punto del mapa
function aim(ev){
 if(pwmode){const w=R.screenToWorld(ev.clientX,ev.clientY);if(w){cmd({c:'power',k:pwmode,x:w.x*T,y:w.z*T});R.marker(w.x,w.z,0xff6a55)}pwmode=null;document.body.classList.remove('targeting');drawPowers(true);return true}
 if(dmode){const w=R.screenToWorld(ev.clientX,ev.clientY);if(w){const ids=own().filter(u=>u.type==='airlift').map(u=>u.id);cmd({c:'right',ids,x:w.x*T,y:w.z*T,tgt:null,q:ev.shiftKey});R.marker(w.x,w.z,0x9fd4ff);sfx('cmd')}dmode=false;cmdSig=null;return true}
 if(pmode){const w=R.screenToWorld(ev.clientX,ev.clientY);if(w){cmd({c:'patrol',ids:sel,x:w.x*T,y:w.z*T,q:ev.shiftKey});R.marker(w.x,w.z,0x8fd0ff);sfx('cmd');ackFor('move')}if(!ev.shiftKey){pmode=false;cmdSig=null}return true}
 if(amode){const w=R.screenToWorld(ev.clientX,ev.clientY);if(w){cmd({c:'amove',ids:sel,x:w.x*T,y:w.z*T,q:ev.shiftKey});R.marker(w.x,w.z,0xff6a55);sfx('cmd');ackFor('atk')}if(!ev.shiftKey){amode=false;pmode=false;cmdSig=null}return true}
 return false}
window.addEventListener('mousemove',ev=>{if(performance.now()-tch.t<900)return;if(midDrag!=null){if(!(ev.buttons&4))midDrag=null;else{R.rotate(-(ev.clientX-midDrag)*.0055);midDrag=ev.clientX}}mouse.x=ev.clientX;mouse.y=ev.clientY;mouse.inside=true;if(mouse.down&&Math.hypot(mouse.x-mouse.sx,mouse.y-mouse.sy)>6)mouse.drag=true});
document.addEventListener('mouseleave',()=>{mouse.inside=false});
window.addEventListener('mouseup',ev=>{if(ev.button===1)midDrag=null;if(mode!=='play')return;
 if(wallDrag&&ev.button===0){const e=tileAtMouse()||wallDrag;cmd({c:'wall',b:bm,tiles:I.wallLine(wallDrag[0],wallDrag[1],e[0],e[1]),ids:sel,q:ev.shiftKey});wallDrag=null;if(!ev.shiftKey){bm=null;R.setGhost(null);cmdSig=null}return}
 if(!mouse.down||ev.button!==0)return;mouse.down=false;if(mouse.drag)boxSelect(ev.shiftKey);else clickSelect(ev.shiftKey,ev.detail>=3?3:ev.detail>=2)});
document.addEventListener('contextmenu',ev=>ev.preventDefault());
cv.addEventListener('wheel',ev=>{ev.preventDefault();if(mode!=='play')return;
 if(ev.ctrlKey||ev.metaKey||ev.altKey)R.zoom(Math.exp(ev.deltaY*.012));
 else if(ev.deltaMode===1||(ev.deltaX===0&&Math.abs(ev.deltaY)>=60&&Number.isInteger(ev.deltaY)))R.zoom(ev.deltaY>0?1.12:1/1.12);
 else R.pan(-ev.deltaX*opts.cam/100,-ev.deltaY*opts.cam/100)},{passive:false});
$('info').addEventListener('mousedown',ev=>{if(mode!=='play')return;const q=ev.target.closest('[data-q]');
 if(q){const b=own()[0];if(b&&(b.kind==='bld'||b.q)){cmd({c:'cancel',id:b.id,i:+q.dataset.q});sfx('click');cmdSig=null;refreshUI()}return}
 const g=ev.target.closest('[data-t]');if(g){const ids=own().filter(e=>e.type===g.dataset.t).map(e=>e.id);setSel(ev.shiftKey?sel.filter(id=>!ids.includes(id)):ids)}});
$('groups').addEventListener('mousedown',ev=>{const b=ev.target.closest('[data-g]');if(b)selectGroup(b.dataset.g)});
function selectGroup(k){const g=(groups[k]||[]).filter(id=>G.ents.has(id)&&G.ents.get(id).owner===ME());if(!g.length)return;const now=performance.now();if(lastGK.k===k&&now-lastGK.t<420)centerSel(g);lastGK={k,t:now};setSel(g)}
function keyOf(ev){return ev.key.length===1?ev.key.toUpperCase():ev.key}
window.addEventListener('keydown',ev=>{AU.init();
 if(rebinding){ev.preventDefault();finishRebind(ev);return}
 if(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)){if(ev.key==='Escape')document.activeElement.blur();return}
 keys[ev.key]=true;const k=keyOf(ev),K=opts.keys;
 if(cine&&(ev.key==='Escape'||ev.key===' '||ev.key==='Enter')){ev.preventDefault();endCine();return}
 if(ev.key==='Escape'){ev.preventDefault();if(!$('tree').hidden){$('tree').hidden=true;return}if(!$('help').hidden){$('help').hidden=true;return}if(!$('ach').hidden){$('achBack').click();return}if(!$('opts').hidden){closeOpts();return}if(!$('slots').hidden){$('slots').hidden=true;return}
  if(mode!=='play'||G.over)return;if(bm){bm=null;wallDrag=null;R.setGhost(null);cmdSig=null}else if(pwmode){pwmode=null;document.body.classList.remove('targeting');drawPowers(true)}else if(amode||pmode){amode=false;pmode=false;cmdSig=null}else if(!$('pause').hidden)resume();else if(sel.length)setSel([]);else pause();return}
 if(mode!=='play'||G.over||!$('pause').hidden)return;
 if((ev.key==='k'||ev.key==='K')&&!ev.metaKey&&!ev.ctrlKey&&!opts.keys.grid.includes('K')){if($('tree').hidden)showTree();else $('tree').hidden=true;return}
 if(k===K.chat&&mp()){ev.preventDefault();openChat();return}
 if(ev.key==='Tab'){ev.preventDefault();if(lastPing)R.centerOn(lastPing.x,lastPing.z);else toast('Todavía no hay avisos');return}
 if(ev.key==='Home'){ev.preventDefault();R.view.yaw=Math.PI/4;return}
 if(ev.key==='PageUp'||ev.key==='PageDown'){ev.preventDefault();return}
 if(paused&&!mp())return;
 if((ev.metaKey||ev.ctrlKey)&&/^[1-9]$/.test(ev.key)){groups[ev.key]=own().map(e=>e.id);if(groups[ev.key].length)toast('Grupo '+ev.key+' asignado');else delete groups[ev.key];ev.preventDefault();refreshGroups();return}
 if(ev.metaKey||ev.ctrlKey)return;
 if(/^[1-9]$/.test(ev.key)){if(ev.shiftKey&&groups[ev.key]){setSel([...new Set(sel.concat(groups[ev.key]))]);return}selectGroup(ev.key);return}
 if(k===K.idle||(K.idle==='.'&&k===',')){nextIdle();return}
 if(ev.key===' '){centerSel(sel);ev.preventDefault();return}
 if(ev.key==='+'||ev.key==='='){R.zoom(1/1.15);return}if(ev.key==='-'){R.zoom(1.15);return}
 if(k===K.save){if(!mp())saveSlot(1);ev.preventDefault();return}
 if(ev.key==='Delete'||ev.key==='Backspace'){delSel();ev.preventDefault();return}
 const c=cmdForKey(k);if(c){runCmd(c,ev);ev.preventDefault();return}
 if(k===(K.shelter||'J')&&!(K.grid||[]).includes(K.shelter||'J')){$('shelterBtn').click();return}
 if(k===K.army){selectArmy(ev.shiftKey);return}
 if(k===K.tc){const tc=G.bl.find(x=>!x.dead&&x.owner===ME()&&x.type==='tc');if(tc){setSel([tc.id]);R.centerOn(tc.x/T,tc.y/T)}return}
 if(k===K.pause){pause();return}});
window.addEventListener('keyup',ev=>{keys[ev.key]=false});
window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouse.down=false;mouse.inside=false});
function camKeys(dt){let ax=0,ay=0;if(keys.ArrowLeft)ax-=1;if(keys.ArrowRight)ax+=1;if(keys.ArrowUp)ay+=1;if(keys.ArrowDown)ay-=1;
 if(opts.edge&&mouse.inside&&document.hasFocus()&&!mouse.down&&!miniDrag&&!wallDrag){const m=4;if(mouse.x<=m)ax-=1;if(mouse.x>=innerWidth-m)ax+=1;if(mouse.y<=m)ay+=1;if(mouse.y>=innerHeight-m)ay-=1}
 if(keys.PageUp)R.rotate(dt*1.6);if(keys.PageDown)R.rotate(-dt*1.6);
 if(ax||ay)R.move(ax,ay,dt*1.4*opts.cam/100)}

// ---------- pantalla táctil (iPad)
// un dedo: toca para seleccionar u ordenar, arrastra para mover el mapa, mantén pulsado para ordenar o abrir un cuadro de selección; dos dedos: mover, ampliar y girar
const tch={t:-1e9,m:null,q:false,box:false,tip:false,last:0,lx:0,ly:0,bm:null,noClick:0},tev=(x,y)=>({clientX:x,clientY:y,button:0,shiftKey:tch.q,ctrlKey:false});
function touchOn(){tch.t=performance.now();mouse.inside=false;if(!document.body.classList.contains('touch')){document.body.classList.add('touch');touchBar()}}
function hit(x,y){let e=entAtScreen(x,y);if(e)return[e,x,y];for(const r of[12,22])for(let i=0;i<8;i++){const X=x+Math.cos(i*.785)*r,Y=y+Math.sin(i*.785)*r;e=entAtScreen(X,Y);if(e&&e.kind!=='res')return[e,X,Y]}return[null,x,y]}
function tap(x,y){const ev=tev(x,y);if(aim(ev)){touchBar();return}let [e,X,Y]=hit(x,y);/* sin tropas elegidas, el dedo prefiere una unidad propia cercana al edificio de detrás */if((!e||e.kind!=='unit')&&!own().some(q=>q.kind==='unit')){const n=nearOwn(x,y);if(n){setSel([n.id]);sfx('click');tch.last=performance.now();tch.lx=x;tch.ly=y;return}}
 const now=performance.now(),dbl=now-tch.last<340&&Math.hypot(x-tch.lx,y-tch.ly)<34;tch.last=now;tch.lx=x;tch.ly=y;mouse.sx=X;mouse.sy=Y;
 const o=own(),us=o.filter(q=>q.kind==='unit'),mine=e&&e.owner===ME(),vs=us.some(q=>q.type==='villager');
 if(dbl&&mine&&e.kind==='unit'){const id=e.id;clickSelect(false,2);if(!sel.length)setSel([id]);return}
 if(tch.q&&mine&&e.kind==='unit'&&us.length){clickSelect(true,0);return}
 const work=mine&&vs&&e.kind==='bld'&&(e.bp<1||e.hp<e.maxhp||B[e.type].farm||(B[e.type].drop&&us.some(q=>q.carry&&q.carry.a>0)));
 if(us.length&&!G.spectate&&!G.replay&&(!mine||work)){rightClick(tev(X,Y));return}
 clickSelect(false,0)}
const nearOwn=(x,y)=>{let b=null,bd=24;for(const e of G.ul){if(e.dead||e.gar||e.owner!==ME())continue;const p=R.project(e.x/T,.5+R.hAt(e.x/T,e.y/T),e.y/T),d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;b=e}}return b};
const T1=t=>({x:t.clientX,y:t.clientY});
function two(ts){const a=ts[0],b=ts[1],dx=b.clientX-a.clientX,dy=b.clientY-a.clientY;return{k:'two',d:Math.hypot(dx,dy)||1,a:Math.atan2(dy,dx),x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,r:0}}
function grab(x0,y0,x1,y1){const a=R.screenToWorld(x0,y0),b=R.screenToWorld(x1,y1);if(a&&b&&Math.hypot(a.x-b.x,a.z-b.z)<40)R.centerOn(R.view.tx+a.x-b.x,R.view.tz+a.z-b.z);else R.pan(x1-x0,y1-y0)}
function tEnd(){if(tch.m)clearTimeout(tch.m.h);tch.m=null;mouse.down=false;mouse.drag=false}
cv.addEventListener('touchstart',ev=>{ev.preventDefault();touchOn();AU.init();hideTip();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();if(inputBlocked())return;
 if(ev.touches.length>=2){tEnd();wallDrag=null;tch.m=two(ev.touches);return}
 const {x,y}=T1(ev.touches[0]),m=tch.m={k:null,x,y,sx:x,sy:y};
 if(bm){if(B[bm].wall&&!B[bm].gate){m.k='wall';mouse.x=x;mouse.y=y;wallDrag=tileAtMouse()}else{m.k='ghost';m.ox=mouse.x-x;m.oy=mouse.y-y;if(Math.hypot(m.ox,m.oy)>90){m.ox=0;m.oy=-50;mouse.x=x;mouse.y=y-50}}return}
 if(tch.box){m.k='box';mouse.down=true;mouse.drag=false;mouse.sx=mouse.x=x;mouse.sy=mouse.y=y;return}
 if(!pwmode&&!amode&&!pmode&&!dmode)m.h=setTimeout(()=>{if(tch.m!==m||m.k)return;m.k='long';mouse.down=true;mouse.drag=false;mouse.sx=mouse.x=m.x;mouse.sy=mouse.y=m.y;const w=R.screenToWorld(m.x,m.y);if(w)R.marker(w.x,w.z,0xffffff)},380)},{passive:false});
cv.addEventListener('touchmove',ev=>{ev.preventDefault();tch.t=performance.now();const m=tch.m;if(!m||mode!=='play')return;
 if(m.k==='two'){if(ev.touches.length<2)return;const n=two(ev.touches);let da=n.a-m.a;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;m.r+=da;R.zoom(m.d/n.d);if(Math.abs(m.r)>.16)R.rotate(da);grab(m.x,m.y,n.x,n.y);n.r=m.r;tch.m=n;return}
 const {x,y}=T1(ev.touches[0]);
 if(!m.k&&Math.hypot(x-m.sx,y-m.sy)>9){m.k='pan';clearTimeout(m.h)}
 if(m.k==='pan')grab(m.x,m.y,x,y);else if(m.k==='ghost'){mouse.x=x+m.ox;mouse.y=y+m.oy}else if(m.k){mouse.x=x;mouse.y=y;if(Math.hypot(x-mouse.sx,y-mouse.sy)>10)mouse.drag=true}
 m.x=x;m.y=y},{passive:false});
cv.addEventListener('touchend',ev=>{ev.preventDefault();tch.t=performance.now();const m=tch.m;if(!m)return;if(ev.touches.length){if(m.k==='two')tch.m={k:'fin'};return}
 const drag=mouse.drag;clearTimeout(m.h);tch.m=null;mouse.down=false;if(mode!=='play'||inputBlocked()){mouse.drag=false;return}
 if(!m.k)tap(m.sx,m.sy);
 else if(m.k==='wall'&&wallDrag&&bm){const e=tileAtMouse()||wallDrag;cmd({c:'wall',b:bm,tiles:I.wallLine(wallDrag[0],wallDrag[1],e[0],e[1]),ids:sel,q:tch.q});wallDrag=null;if(!tch.q){bm=null;R.setGhost(null);cmdSig=null}}
 else if(m.k==='long'||m.k==='box'){if(drag)boxSelect(tch.q);else if(m.k==='long'){const h=hit(m.x,m.y);rightClick(tev(h[1],h[2]))}tch.box=false}
 mouse.drag=false;touchBar()},{passive:false});
cv.addEventListener('touchcancel',()=>{tEnd();wallDrag=null});
for(const k of['gesturestart','gesturechange'])document.addEventListener(k,ev=>ev.preventDefault());
mini.addEventListener('touchstart',ev=>{ev.preventDefault();touchOn();if(mode!=='play'||(paused&&!mp()))return;const w=miniToWorld(ev.touches[0]);R.centerOn(w.x,w.z)},{passive:false});
mini.addEventListener('touchmove',ev=>{ev.preventDefault();if(mode!=='play')return;const w=miniToWorld(ev.touches[0]);R.centerOn(w.x,w.z)},{passive:false});
// botones del panel: toque = orden; pulsación larga = ficha con sus opciones
function hideTip(){if(tch.tip){tch.tip=false;tipCmd=null;$('tip').hidden=true;$('tip').classList.remove('tact')}}
function touchCmd(b,id){let h=0;b.addEventListener('touchstart',()=>{touchOn();if(tipCmd!==id)hideTip();clearTimeout(h);h=setTimeout(()=>{tch.tip=true;tipCmd=id;$('tip').classList.add('tact');showTip();tch.noClick=performance.now()+900},360)},{passive:true});
 for(const k of['touchend','touchcancel','touchmove'])b.addEventListener(k,ev=>{if(k!=='touchmove')clearTimeout(h)},{passive:true});b.addEventListener('click',ev=>{if(performance.now()<tch.noClick){ev.stopImmediatePropagation();tch.noClick=0}},true)}
$('tip').addEventListener('click',ev=>{const b=ev.target.closest('[data-tx]'),c=curCmds.find(x=>x.id===tipCmd);if(!b||!c)return;if(b.dataset.tx==='alt'&&c.alt)c.alt();else runCmd(c,{shiftKey:true});sfx('click');cmdSig=null;hideTip();refreshUI()});
function touchBar(){const el=$('tbar');if(!el||!document.body.classList.contains('touch'))return;const place_=bm&&!(B[bm].wall&&!B[bm].gate),any=sel.length||bm||amode||pmode||dmode||pwmode,us=G&&own().some(e=>e.kind==='unit');
 const L=place_?[['ok','Construir aquí','pri'],['no','Cancelar','']]:bm?[['q','Cola',tch.q?'on':''],['no','Cancelar','']]:[['box','Cuadro',tch.box?'on':''],['q','Cola',tch.q?'on':'']].concat(us?[['grp','Crear grupo','']]:[],any?[['no',amode||pmode||dmode||pwmode?'Cancelar':'Soltar','']]:[]);
 const h=L.map(([k,n,c])=>`<button data-k="${k}" class="${c}">${n}</button>`).join('');if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}el.classList.toggle('mid',!!place_)}
function touchTick(){if(!document.body.classList.contains('touch'))return;if(bm!==tch.bm){tch.bm=bm;if(bm){mouse.x=innerWidth/2;mouse.y=innerHeight*.42;if(B[bm].wall&&!B[bm].gate)toast('Arrastra un dedo por el mapa para trazar el muro')}}touchBar()}
$('tbar').addEventListener('click',ev=>{const b=ev.target.closest('[data-k]');if(!b||mode!=='play')return;const k=b.dataset.k;sfx('click');
 if(k==='ok')place(tch.q);else if(k==='box'){tch.box=!tch.box;if(tch.box)toast('Arrastra un dedo para encerrar a tus tropas')}else if(k==='q'){tch.q=!tch.q;toast(tch.q?'Cola activada: las órdenes se encadenan y puedes sumar unidades':'Cola desactivada')}
 else if(k==='grp'){const ids=own().filter(e=>e.kind==='unit').map(e=>e.id);let n=1;while(n<9&&groups[n]&&groups[n].length)n++;groups[n]=ids;toast('Grupo '+n+' asignado');refreshGroups()}
 else if(k==='no'){if(bm){bm=null;wallDrag=null;R.setGhost(null)}else if(pwmode){pwmode=null;document.body.classList.remove('targeting');drawPowers(true)}else if(amode||pmode||dmode){amode=pmode=dmode=false}else setSel([]);cmdSig=null}
 refreshUI();touchBar()});
if(TACT){document.body.classList.add('touch');let wl=null;const awake=()=>{if(navigator.wakeLock&&!document.hidden)navigator.wakeLock.request('screen').then(l=>{wl=l}).catch(()=>{})};document.addEventListener('touchend',()=>{if(!wl||wl.released)awake()},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play'&&!mp()&&G&&!G.over&&$('pause').hidden)pause()});if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}

// ---------- chat (multijugador)
function openChat(){const c=$('chat');c.hidden=false;const i=$('chatIn');i.value='';i.focus()}
$('chatIn').addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();const t=ev.target.value;ev.target.value='';$('chat').hidden=true;ev.target.blur();if(t.trim())Net.chat(t)}else if(ev.key==='Escape'){$('chat').hidden=true;ev.target.blur()}ev.stopPropagation()});
function chatLine(from,text,pl){const col=pl>=0&&G&&G.players[pl]?PCOLORS[pl]:'var(--acc)';
 if(mode==='play')toast(from+': '+text,false,'chatmsg');
 const box=$('lobChat');if(box){const d=document.createElement('div');d.innerHTML=`<b style="color:${col}">${esc(from)}</b> ${esc(text)}`;box.appendChild(d);box.scrollTop=box.scrollHeight;while(box.children.length>60)box.firstChild.remove()}
 sfx('click')}

// ---------- tutorial
const cnt=t=>G.list.filter(e=>!e.dead&&e.owner===ME()&&e.type===t).length,built=t=>G.bl.some(e=>!e.dead&&e.owner===ME()&&e.type===t&&e.bp>=1),placed=t=>cnt(t)>0;
const gath=rt=>G.ul.some(e=>!e.dead&&e.owner===ME()&&e.type==='villager'&&e.o.t==='gather'&&e.o.rt===rt);
const TUT=[
 {tt:'Toca tu centro urbano y después el botón del aldeano para entrenarlo. Cada aldeano cuesta 50 de comida.',t:()=>`Haz clic sobre tu centro urbano y pulsa ${gridKey(0)} para entrenar un aldeano. Cada aldeano cuesta 50 de comida.`,ok:()=>PME().stats.trained>=1||G.bl.some(e=>e.owner===ME()&&e.type==='tc'&&e.q.length),hint:'u:villager'},
 {tt:'Toca un aldeano para seleccionarlo y después los arbustos de bayas rojas. Para elegir varios, pulsa «Cuadro» y enciérralos con el dedo.',t:()=>'Arrastra un rectángulo sobre dos aldeanos para seleccionarlos y haz clic derecho sobre los arbustos de bayas rojas.',ok:()=>gath('food')},
 {tt:'Selecciona otro aldeano y toca un árbol para talar madera. Arrastra un dedo para mover el mapa y usa dos para ampliar.',t:()=>'Selecciona otro aldeano y haz clic derecho sobre un árbol para talar madera.',ok:()=>gath('wood')},
 {tt:'Con un aldeano seleccionado, toca Casa, arrastra el edificio hasta su sitio y pulsa «Construir aquí». Cada casa da 5 de población.',t:()=>`Con un aldeano seleccionado, pulsa ${gridKey(0)} (Casa) y haz clic en el suelo. Cada casa da 5 de población.`,ok:()=>placed('house'),hint:'b:house'},
 {tt:'Construye un almacén junto al bosque: los aldeanos entregarán la madera antes.',t:()=>`Construye un almacén (${gridKey(2)}) junto al bosque: los aldeanos entregarán la madera antes.`,ok:()=>placed('store'),hint:'b:store'},
 {tt:'Con un aldeano seleccionado, toca el botón de las espadas cruzadas para ver los edificios militares y construye un cuartel.',t:()=>`Pulsa ${gridKey(10)} para ver los edificios militares y construye un cuartel (${gridKey(0)}).`,ok:()=>built('barracks'),hint:()=>page===1?'b:barracks':'page'},
 {tt:'Toca el cuartel y entrena tres hombres de armas. Mantén pulsado un botón para ver su ficha y entrenar varios a la vez.',t:()=>'Selecciona el cuartel y entrena tres hombres de armas.',ok:()=>cnt('militia')>=3,hint:'u:militia'},
 {tt:'Pulsa «Cuadro», encierra a tus tropas y toca «Crear grupo». Después bastará con tocar su número para seleccionarlas.',t:()=>`Asígnales un grupo: selecciónalos y pulsa ⌘ 1. Luego pulsa 1 para recuperarlos, o ${keyName(opts.keys.army)} para todo el ejército.`,ok:()=>!!(groups[1]&&groups[1].length)},
 {t:()=>'Reúne 500 de comida y avanza a la Edad Feudal desde el centro urbano.',ok:()=>PME().age>=1||PME().aging,hint:'age'},
 {t:()=>'Construye una herrería (página militar) e investiga Forja para mejorar el ataque.',ok:()=>!!(PME().tech.forge||PME().tq.forge),hint:()=>built('smith')?'t:forge':page===1?'b:smith':'page'},
 {tt:'Protege la aldea: con aldeanos seleccionados, toca Empalizada y arrastra un dedo por el suelo para trazar un muro.',t:()=>`Protege la aldea: con aldeanos seleccionados pulsa ${gridKey(7)} (Empalizada) y arrastra sobre el suelo para trazar un muro.`,ok:()=>cnt('palisade')>=5,hint:()=>page?'page':'b:palisade'},
 {tt:'¡Listo! El rival ya no esperará. Selecciona tu ejército, toca el botón de atacar y avanzar y después su territorio. Con «Cola» encadenas órdenes.',t:()=>`¡Listo! El rival ya no esperará. Selecciona tu ejército, pulsa ${gridKey(5)} y haz clic en su territorio. Mayús + clic derecho encadena órdenes.`,ok:()=>false,final:true}
];
function curHint(){const s=TUT[tut.i];if(!s||!s.hint)return null;return typeof s.hint==='function'?s.hint():s.hint}
function showTut(){$('tut').hidden=!tut.on;if(!tut.on)return;const s=TUT[tut.i];$('tutStep').textContent=s.final?'Tutorial completado':'Tutorial · paso '+(tut.i+1)+' de '+(TUT.length-1);$('tutTxt').textContent=TACT&&s.tt?s.tt:s.t();
 $('tutBar').style.width=(tut.i/(TUT.length-1)*100)+'%';$('tutSkip').textContent=s.final?'Cerrar':'Saltar tutorial';cmdSig=null}
function tutCheck(){if(!tut.on)return;const s=TUT[tut.i];if(s&&s.ok()){tut.i++;sfx('tech');if(TUT[tut.i].final){for(const k in G.ai)G.ai[k].passive=false;const A=G.ai[1];if(A)A.next=G.t+180}showTut()}}
// ---------- 9.0: consejos en las primeras partidas. Miran lo que pasa en la aldea y avisan solo de lo que hace falta; cada uno sale como mucho tres veces
const CONS={id:null,t:0,next:0,since:{}};
const idleV=()=>{let n=0;for(const e of G.ul)if(!e.dead&&!e.gar&&e.owner===ME()&&e.type==='villager'&&e.o.t==='idle')n++;return n};
const nV=()=>cnt('villager'),nA=()=>{let n=0;for(const e of G.ul)if(!e.dead&&e.owner===ME()&&e.type!=='villager'&&U[e.type].atk>0)n++;return n};
const CONSEJOS=[
 ['ocio',12,()=>idleV()>=2,()=>TACT?'Tienes aldeanos parados. Toca «Aldeanos ociosos» y mándalos a por comida, madera u oro.':`Tienes aldeanos parados. Pulsa ${keyName(opts.keys.idle)} para ir a ellos y haz clic derecho sobre un recurso.`],
 ['casas',4,()=>PME().pop>=PME().cap-1&&PME().cap<I.POPMAX&&!G.bl.some(b=>!b.dead&&b.owner===ME()&&b.bp<1&&B[b.type].pop),()=>'No cabe más gente: construye casas. Conviene levantar la siguiente antes de llenar la última.'],
 ['aldeanos',15,()=>PME().age<=1&&nV()<20&&PME().res.food>=100&&PME().pop<PME().cap&&!G.bl.some(b=>!b.dead&&b.owner===ME()&&b.type==='tc'&&b.q.length),()=>'El centro urbano está parado. Entrena aldeanos sin descanso hasta tener unos veinte: son los que pagan todo lo demás.'],
 ['almacen',8,()=>G.t>75&&!cnt('store')&&PME().res.wood>=100,()=>'Construye un almacén junto al bosque o la mina: con menos camino, cada aldeano trae bastante más.'],
 ['cuartel',10,()=>G.t>200&&!cnt('barracks')&&PME().res.wood>=150,()=>'Todavía no tienes cuartel. Con uno y media docena de soldados aguantarás el primer ataque.'],
 ['edad',6,()=>PME().age<I.MAXAGE&&!PME().aging&&nV()>=16&&Object.entries(I.ageCost(PME().age)||{}).every(([k,v])=>PME().res[k]>=v),()=>'Ya puedes pagar la siguiente edad. Búscala en el centro urbano: abre unidades y edificios nuevos.'],
 ['granjas',12,()=>PME().res.food<60&&PME().res.wood>=120&&nV()>=8&&cnt('farm')<3,()=>'Queda poca comida. Construye granjas alrededor del centro urbano: no se acaban si las resiembras.'],
 ['contra',5,()=>nA()>0&&G.ul.some(e=>!e.dead&&I.isEnemy(ME(),e.owner)&&I.isVisible(e)&&U[e.type].cls==='cav'),()=>'Llega caballería enemiga: los lanceros le hacen mucho más daño que nadie.'],
 ['sobra',25,()=>PME().age>=1&&['food','wood','gold'].every(k=>PME().res[k]>900),()=>'Te sobran recursos. Construye más edificios militares o investiga mejoras en la herrería.']];
function consejoOff(){CONS.id=null;if(!tut.on){$('tut').hidden=true;$('tut').classList.remove('consejo')}}
function consejoTick(){if(tut.on||!opts.tips||!G||G.over||mp()||G.replay||G.spectate||G.menuDemo||cine||paused)return;const now=G.t;
 if(CONS.g!==G){CONS.g=G;CONS.since={};CONS.next=now+25;consejoOff()}
 if(CONS.id){const c=CONSEJOS.find(x=>x[0]===CONS.id);if(now>CONS.t+16||(now>CONS.t+3&&!c[2]())){consejoOff();CONS.next=now+35}return}
 for(const c of CONSEJOS){if((opts.tipN[c[0]]||0)>=3)continue;if(!c[2]()){delete CONS.since[c[0]];continue}const s0=CONS.since[c[0]]??(CONS.since[c[0]]=now);
  if(now<CONS.next||now-s0<c[1])continue;CONS.id=c[0];CONS.t=now;opts.tipN[c[0]]=(opts.tipN[c[0]]||0)+1;saveOpts();$('tut').classList.add('consejo');$('tut').hidden=false;$('tutStep').textContent='Consejo';$('tutTxt').textContent=c[3]();$('tutSkip').textContent='No mostrar consejos';sfx('hover');return}}
// aviso de versión nueva (Mac y Windows; la web y el iPad ya se ponen al día solos): pregunta a GitHub una vez al día y solo enseña un botón en la portada
const verNum=v=>String(v).replace(/^v/,'').split('.').reduce((a,x,i)=>a+(+x||0)/Math.pow(1000,i),0);
function verNueva(tag){const b=$('nueva');if(!b||!tag||!(verNum(tag)>verNum(I.VER)))return;b.textContent=TR('Descargar la versión')+' '+String(tag).replace(/^v/,'');b.hidden=false;b.onclick=()=>{sfx('click');try{window.webkit.messageHandlers.nativeApp.postMessage({cmd:'descargas'})}catch(e){}}}
async function buscaVersion(){const nat=window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.nativeApp;if(!nat){$('o-upd').hidden=$('lab-upd').hidden=true;return}if(!opts.upd)return;
 if(opts.verT&&Date.now()-opts.verT<864e5){verNueva(opts.verTag);return}
 try{const c=new AbortController();setTimeout(()=>c.abort(),8000);const q=await fetch('https://api.github.com/repos/JACKIHHHH/chronosvisor/releases/latest',{signal:c.signal});if(!q.ok)return;const d=await q.json();if(!/^v?\d+(\.\d+)*$/.test(d.tag_name||''))return;opts.verT=Date.now();opts.verTag=d.tag_name;saveOpts();verNueva(d.tag_name)}catch(e){}}
$('tutSkip').onclick=()=>{if(!tut.on){opts.tips=false;saveOpts();consejoOff();toast('Consejos desactivados. Puedes volver a activarlos en Opciones.');return}tut.on=false;for(const k in G.ai)G.ai[k].passive=false;$('tut').hidden=true;cmdSig=null};

// ---------- flujo de partida
function hideScreens(){for(const id of['editor','help','ach','menu','end','pause','slots','mp','lobby','opts','camp','tree','conq'])$(id).hidden=true}
function setupHUD(){MW=I.MW;MH=I.MH;hideScreens();$('hud').hidden=false;$('replayBar').hidden=!(G&&(G.replay||G.spectate));if(G&&(G.replay||G.spectate))setTimeout(renderReplayBar,0);$('msgs').innerHTML='';$('info').dataset.s='';$('plist').dataset.s='';$('vict').dataset.h='';$('groups').dataset.h='';$('chat').hidden=true;
 mode='play';paused=false;sel=[];groups={};bm=null;amode=false;pmode=false;wallDrag=null;page=0;speed=1;$('spd').textContent='1×';$('spd').disabled=mp()&&Net.role!=='host';cmdSig=null;miniTerrain();refreshUI.age=PME().age;AU.scene('game',PME().age);
 $('saveBtn').hidden=mp();$('restart').hidden=mp();$('mpPause').hidden=!mp();$('resign').hidden=!mp()}
// mapas propios: el elegido en «Mis mapas» sustituye al mapa generado
const ED=window.ChronoEditor;
function withMap(c){const m=c.mapId&&ED&&ED.maps.find(x=>x.id===c.mapId);if(!m)return c;return Object.assign(c,{custom:m,map:MAPS[m.biome]?m.biome:'continental',nAI:Math.min(c.nAI,m.bases.length-1)})}
function mineList(){const L=ED?ED.maps:[],on=L.length>0;$('lab-mine').hidden=$('s-mine').hidden=!on;if(!L.some(m=>m.id===cfg.mapId))cfg.mapId='';marks.mapId=seg('s-mine',[['','Generado']].concat(L.map(m=>[m.id,esc(m.name)])),'mapId',descs)}
function startGame(extra){AU.init();const c=extra?Object.assign({},cfg,extra):withMap(Object.assign({},cfg));if(extra&&!extra.ritmo)c.ritmo='normal';if(extra)delete c.mapId;if(extra&&!extra.custom)delete c.custom;const sd=(!extra&&seedNext)||(Date.now()%2147483647)|0||7;seedNext=0;G=I.newGame(c,sd);recStart(c,sd);R.build(G);setupHUD();
 tut.on=!!c.tutorial;tut.i=0;$('tut').classList.remove('consejo');showTut();if(!opts.jugado){opts.jugado=true;saveOpts()}
 const tc=G.bl.find(e=>e.owner===ME()&&e.type==='tc');setSel(tc?[tc.id]:[]);
 if(!tut.on){toast('Entrena aldeanos, recolecta recursos y construye casas.');setTimeout(()=>{if(mode==='play'&&G)toast(G.surv?'La horda llegará pronto: levanta murallas, torres y un ejército.':G.hill?'Controla la colina central durante cinco minutos en total para ganar.':G.players.length>2?'Hay '+(G.players.length-1)+' reinos más en el mapa.':'El reino rival ya está preparando su ejército.')},4200)}}
function startMP(c,seed){AU.init();G=I.newGame(c,seed);if(c.spec)G.spectate=true;recStart(c,seed);R.build(G);setupHUD();tut.on=false;showTut();
 const tc=G.bl.find(e=>e.owner===ME()&&e.type==='tc');setSel(tc?[tc.id]:[]);toast('Partida en red · '+G.players.length+' jugadores. Intro para chatear.');say('Que comience la batalla',true)}
function pause(){if(mode!=='play'||G.over)return;if(!mp())paused=true;tipCmd=null;$('pause').hidden=false;$('tip').hidden=true;$('pauseEye').textContent=mp()?'Menú · la partida sigue en marcha':'Partida en pausa';$('mpPause').textContent=Net.paused?'Reanudar para todos':'Pausar para todos'}
function resume(){paused=false;$('pause').hidden=true}
// en el menú (y sus pantallas: multijugador, opciones, sala…) se ve la ilustración y no se dibuja el 3D
const menuArt=()=>{const im=mode==='menu',it=im&&!$('menu').hidden&&!$('mTitle').hidden,b=document.body.classList;if(b.contains('inmenu')!==im)b.toggle('inmenu',im);if(b.contains('intitle')!==it)b.toggle('intitle',it);const ho=im&&!!document.querySelector('.screen:not(#menu):not([hidden])');if(b.contains('hoja')!==ho)b.toggle('hoja',ho);return im};
// fondo del menú: la misma aldea en las nueve edades, dibujada con el motor del juego
function menuStage(st){$('mTitle').hidden=st!=='title';$('mSetup').hidden=st!=='setup';$('menu').classList.remove('fade');$('menu').classList.toggle('insetup',st==='setup');}
function quitApp(){try{window.webkit.messageHandlers.nativeApp.postMessage({cmd:'quit'})}catch(e){window.close()}}
function showMenu(){if(G&&mode==='play'&&!G.over)autoSave();menuStage('title');AU.scene('menu');AU.ambient(null);lastAuto().then(r=>{const b=$('mCont');if(!b)return;b.hidden=!r;if(r)b.querySelector('small').textContent=CIVS[r.m.civ].name+' · '+AGES[r.m.age]+' · '+fmtT(r.m.t)});if(cine){cine=null;R.reveal=false;document.body.classList.remove('cine');$('cine').classList.remove('on');$('cine').hidden=true}if(Net&&Net.role)Net.leave();mode='menu';paused=false;tut.on=false;consejoOff();$('tut').hidden=true;$('hud').hidden=true;$('tutNew').hidden=!!opts.jugado;hideScreens();$('menu').hidden=false;$('tip').hidden=true;
 if(!G||!G.menuDemo){G=I.newGame({map:'continental',size:'small',nAI:1,diff:'normal',civ:cfg.civ},Math.floor(Math.random()*1e9));G.menuDemo=true;MW=I.MW;MH=I.MH;G.vis.fill(1);G.exp.fill(1);R.build(G);R.view.tdist=R.view.dist=21}sel=[];drawOverlay();R.setSelection([]);R.setGhost(null)}
// ---------- 8.0: perfil y logros
const LG=window.CHRONO_LOGROS;let achQ=[],achBusy=false;
const achOK=()=>LG&&G&&mode==='play'&&!G.replay&&!G.spectate&&!G.cfg.tutorial&&!G.menuDemo;
function achSave(){Store.write('perfil',JSON.stringify(LG.P))}
function achShow(l){for(const x of l)achQ.push(x);achNext()}
function achNext(){if(achBusy||!achQ.length)return;achBusy=true;const l=achQ.shift(),el=$('achPop');el.hidden=true;el.innerHTML=`<div><small>Logro conseguido</small><b>${esc(l.name)}</b><span>${esc(l.desc)}</span></div>`;void el.offsetWidth;el.hidden=false;sfx('tech');setTimeout(()=>{el.hidden=true;achBusy=false;achNext()},4600)}
function achTick(){if(!achOK())return;const l=LG.check(G,ME(),I);if(l.length){achSave();achShow(l)}}
function showAch(){AU.init();$('menu').hidden=true;$('ach').hidden=false;const P=LG.P,nf=n=>Math.round(n).toLocaleString('es-ES'),dn=Object.keys(P.done).length,h=P.time/3600,fav=Object.entries(P.civ).sort((a,b)=>b[1]-a[1])[0];
 $('achT').textContent=`Logros · ${dn} de ${LG.L.length}`;
 $('achStats').innerHTML=[['Partidas',nf(P.games)],['Victorias',nf(P.wins)+(P.games?` · ${Math.round(P.wins/P.games*100)} %`:'')],['Tiempo de juego',h>=1?h.toFixed(1).replace('.',',')+' h':Math.round(P.time/60)+' min'],['Enemigos abatidos',nf(P.killed)],['Edificios destruidos',nf(P.razed)],['Edad más alta',ROMAN[P.maxAge]],['Oleadas superadas',P.surv||'—'],['Civilización favorita',fav&&CIVS[fav[0]]?CIVS[fav[0]].name:'—']].map(([a,b])=>`<div><b>${b}</b>${a}</div>`).join('');
 $('achList').innerHTML=LG.L.map(l=>`<div class="ac${P.done[l.id]?'':' no'}"><b>${esc(l.name)}</b>${P.done[l.id]?`<em>${P.done[l.id].split('-').reverse().join('/')}</em>`:''}<span>${esc(l.desc)}</span></div>`).join('')}
$('achBack').onclick=()=>{sfx('click');$('ach').hidden=true;$('menu').hidden=false};
function showEnd(win,how){paused=true;if(achOK()&&!G.counted){G.counted=true;const l=LG.finish(G,ME(),I,win,how);achSave();achShow(l)}if(!G.replay)recSave();AU.ambient(null);if(!AU.stinger(win))sfx(win?'win':'lose');const M=G.cfg.scn&&campM(G.cfg.scn)||G.cfg.scnd;say(M?(win?'Misión cumplida':'Misión fracasada'):win?'¡Victoria!':'Hemos sido derrotados',true);
 $('endEye').textContent='Fin de la partida · '+DIFF[G.cfg.diff].name+' · '+(G.cfg.custom?G.cfg.custom.name:MAPS[G.cfg.map].name)+(mp()?' · en red':'');
 const t=$('endTitle');t.textContent=win?'Victoria':'Derrota';t.className=win?'win':'lose';
 const hw={wonder:'por la maravilla',relics:'por las reliquias',conquest:'por conquista',hill:'al dominar la colina',survival:'al resistir todas las oleadas'}[how]||'';
 $('endText').textContent=(win?'Tu bando se ha impuesto '+hw+' tras ':'Tu reino ha caído tras ')+fmtT(G.t).replace(':',' min ')+' s.';
 if(G.surv&&!win)$('endText').textContent=`La horda ha arrasado tu reino en la oleada ${G.surv.n} tras ${fmtT(G.t).replace(':',' min ')} s. Tu récord: ${LG?LG.P.surv:0} oleadas superadas.`;
 const rows=[['Civilización',p=>CIVS[p.civ].name],['Equipo',p=>p.team+1],['Edad alcanzada',p=>ROMAN[p.age]],['Puntuación',p=>{const h=G.hist[G.hist.length-1];return h?h.s[p.i].score:0}],['Unidades entrenadas',p=>p.stats.trained],['Enemigos abatidos',p=>p.stats.killed],['Conversiones',p=>p.stats.converted||0],['Unidades perdidas',p=>p.stats.lost],['Edificios construidos',p=>p.stats.built],['Edificios destruidos',p=>p.stats.razed],['Recursos recolectados',p=>p.stats.gathered],['Investigaciones',p=>Object.keys(p.tech).length]];
 $('endStats').innerHTML='<tr><th></th>'+G.players.map(p=>`<th style="color:${PCOLORS[p.i]}">${esc(pName(p.i))}</th>`).join('')+'</tr>'+rows.map(([n,f])=>`<tr><td>${n}</td>${G.players.map(p=>`<td>${f(p)}</td>`).join('')}</tr>`).join('');
 if(M){$('endEye').textContent=M.id?M.ch+' · misión '+chN(M)+' de '+CAMP.filter(x=>x.ch===M.ch).length+' · '+M.year:'Escenario propio · '+M.title;t.textContent=win?'Misión cumplida':'Misión fracasada';
  $('endText').textContent=win?M.title+': ¡objetivos cumplidos en '+fmtT(G.t).replace(':',' min ')+' s!':({scntime:'Se ha agotado el tiempo.',scnlost:'Has perdido tu centro urbano.'}[how]||'Tu reino ha caído.')+' Puedes volver a intentarlo.';
  if(win&&M.id){campDone[M.id]=1;Store.write('campaign',JSON.stringify(campDone))}const nx=M.id&&nextM(M);$('again').textContent=!M.id?'Jugar otra vez':win?(nx?'Siguiente misión':'Ver la campaña'):'Reintentar'}
 else if(G.cfg.conq&&cq){conqEnd(win);const T=Q.byId(G.cfg.conq.to);$('endEye').textContent='Conquista del mundo · turno '+cq.turn;t.textContent=win?(G.cfg.conq.kind==='def'?'Territorio defendido':'Territorio conquistado'):(G.cfg.conq.kind==='def'?'Territorio perdido':'Ataque rechazado');$('endText').textContent=T.name+(win?(G.cfg.conq.kind==='def'?' sigue en tu poder.':' ya forma parte de tu imperio.'):(G.cfg.conq.kind==='def'?' ha caído en manos enemigas.':' resiste.'))+' Los demás imperios ya han movido.';$('again').textContent='Volver al mapa'}
 else $('again').textContent='Jugar otra vez';
 $('end').hidden=false;$('pause').hidden=true;drawGraph()}
// gráficas del final de partida
const GK={score:['Puntuación','score'],army:['Ejército','army'],pop:['Población','pop'],res:['Recursos','res']};
function drawGraph(){const c=$('endGraph'),x=c.getContext('2d'),W=c.width=c.clientWidth*dpr,H=c.height=c.clientHeight*dpr;x.clearRect(0,0,W,H);
 for(const b of $('graphTabs').children)b.classList.toggle('on',b.dataset.k===graphK);
 const h=G.hist.slice();const last={t:Math.round(G.t),s:G.players.map((p,i)=>{const pr=h[h.length-1];return pr?Object.assign({},pr.s[i],{pop:p.pop,res:p.stats.gathered}):{pop:p.pop,army:0,res:p.stats.gathered,score:0}})};h.push(last);
 if(h.length<2){x.fillStyle='#98928a';x.font=`${12*dpr}px sans-serif`;x.fillText(TR('Partida demasiado corta para mostrar la evolución'),12*dpr,24*dpr);return}
 const key=GK[graphK][1],pad=34*dpr,tmax=h[h.length-1].t||1;let vmax=1;for(const r of h)for(const s of r.s)vmax=Math.max(vmax,s[key]||0);
 x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=1;x.fillStyle='#6c675f';x.font=`${10*dpr}px -apple-system,sans-serif`;
 for(let i=0;i<=4;i++){const y=H-pad+(pad*.6-(H-pad))*i/4;x.beginPath();x.moveTo(pad,y);x.lineTo(W-8*dpr,y);x.stroke();x.fillText(String(Math.round(vmax*i/4)),4*dpr,y+3*dpr)}
 for(let m=0;m<=tmax;m+=Math.max(60,Math.ceil(tmax/6/60)*60)){const px=pad+(W-pad-8*dpr)*m/tmax;x.fillText(Math.round(m/60)+'′',px-4*dpr,H-10*dpr)}
 G.players.forEach((p,i)=>{x.strokeStyle=PCOLORS[i];x.lineWidth=(i===ME()?2.6:1.8)*dpr;x.beginPath();h.forEach((r,k)=>{const px=pad+(W-pad-8*dpr)*r.t/tmax,py=H-pad-(H-pad-pad*.6)*(r.s[i][key]||0)/vmax;k?x.lineTo(px,py):x.moveTo(px,py)});x.stroke()})}
$('graphTabs').onclick=ev=>{const b=ev.target.closest('[data-k]');if(!b)return;graphK=b.dataset.k;drawGraph();sfx('click')};
function handleEvents(){for(const e of G.ev){switch(e.ev){
 case'msg':toast(e.text,e.warn);break;
 case'sfx':sfx(e.k);if(e.k==='alert'){AU.setTension(30);const nw=performance.now();if(nw-(window.__alertSay||-1e9)>20000){window.__alertSay=nw;say(pick(['¡Nos atacan!','¡Alerta, enemigos!','¡A las armas!']),true,{pitch:.9})}}else if(e.k==='age'){const pa=G&&G.players[ME()];say(pa?'Bienvenidos a la '+I.AGES[pa.age]:'Nueva era',true)}else if(e.k==='tech'&&Math.random()<.3)say('Investigación completada');break;
 case'die':R.onEvent(e,G);if(e.kind==='unit'){const v=U[e.type],q=v&&(v.cls==='siege'||v.cls==='cav'||v.air||v.naval)&&G.players[e.owner]&&G.players[e.owner].age>=5;sfxAt(q?'boom':'die',e.x,e.y,.7)}else if(e.kind==='bld'&&!B[e.type].wall&&I.isVisible({kind:'bld',tx:(e.x/T|0),ty:(e.y/T|0),size:1}))sfxAt('collapse',e.x,e.y);break;
 case'depleted':case'built':case'convert':R.onEvent(e,G);if(e.ev==='convert'&&e.from===ME())say('¡Nos han convertido una unidad!',true);break;
 case'impact':R.onEvent(e,G);sfxAt('impact',e.x,e.y);break;
 case'ping':lastPing={x:e.x/T,z:e.y/T};pings.push({x:e.x/T,z:e.y/T,t:0});break;
 case'vet':{const vu=G.ents.get(e.id);if(vu&&visUnit(vu)){R.puff(e.x/T,.6+R.hAt(e.x/T,e.y/T),e.y/T,0xffd977,6,{add:true,spread:.4,size:.45,life:.8,vy:.7,grow:.2});if(e.owner===ME()&&e.v>=2)toast(I.uName(vu.type,ME())+(e.v===3?' alcanza el rango de leyenda ★★★':' asciende a élite ★★'))}break}
 case'hit':sfxAt(e.k==='ram'?'ram':'hit',e.x,e.y,.8);break;
 case'shoot':case'lob':R.onEvent(e,G);sfxAt(SHOTS[e.k]||e.ev,e.x,e.y,.8);break;
 case'boom':R.onEvent(e,G);sfxAt('boom',e.x,e.y,.8);break;
 case'flyover':R.onEvent(e,G);sfx(PME().age>=6?'jet':'prop');break;
 case'emp':R.onEvent(e,G);sfxAt('boom',e.x,e.y,1);break;
 case'elim':pings.push({x:MW/2,z:MH/2,t:0,c:'240,212,147'});break;
 case'scnmsg':toast(e.text,false,'chatmsg');if(e.say)say(e.text,true);break;
 case'scnobj':scnT=0;break;
 case'over':setTimeout(()=>showEnd(e.win,e.how),1400);break}}G.ev.length=0}
function ambient(){const vw=[];for(const u of G.ul){if(u.dead||!u.work||!u.task||u.gar)continue;if(Math.abs(u.x/T-R.view.tx)>R.view.dist*.5||Math.abs(u.y/T-R.view.tz)>R.view.dist*.45)continue;if(!visUnit(u))continue;vw.push(u)}
 if(!vw.length)return;const u=vw[Math.floor(Math.random()*vw.length)],k={chop:'chop',mine:'mine',farm:'farm',forage:'forage',build:'build'}[u.task];if(k)sfxAt(k,u.x,u.y,.55)}

// ---------- guardar, cargar y opciones
// autoguardado: cada minuto de partida, al subir de edad, al salir al menú y si la ventana se oculta o se cierra.
// Alterna dos ranuras (A y B) para que un corte a mitad de escritura nunca deje sin copia.
let autoN=0;function autoSave(){if(!G||mode!=='play'||G.over||mp()||G.replay||G.menuDemo)return;autoN=(autoN+1)%2;saveSlot(autoN?'A':'B',true)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoSave()});window.addEventListener('beforeunload',()=>autoSave());
async function lastAuto(){let best=null;for(const n of['A','B']){try{const m=JSON.parse(await Store.read('slot'+n+'meta')||'null');if(m&&(!best||m.date>best.m.date))best={n,m}}catch(e){}}return best}
async function saveSlot(n,silent){if(!G||mode!=='play'||G.over||mp())return;try{const data=I.serialize();const p=PME();
 const meta={date:new Date().toISOString(),t:G.t,civ:p.civ,map:G.cfg.map,size:G.cfg.size,diff:G.cfg.diff,n:G.players.length,teams:G.cfg.teams,age:p.age};
 const ok=await Store.write('slot'+n,data);await Store.write('slot'+n+'meta',JSON.stringify(meta));
 if(!silent){toast(ok?'Partida guardada en la ranura '+n:'No se pudo guardar la partida',!ok);if(ok)sfx('built')}}catch(err){toast('No se pudo guardar: '+err.message,true)}}
async function loadSlot(n){const data=await Store.read('slot'+n);if(!data){toast('Esa ranura está vacía',true);return}
 try{AU.init();G=I.deserialize(data);recStart(null,0,data);R.build(G);setupHUD();tut.on=false;showTut();const tc=G.bl.find(e=>e.owner===ME()&&e.type==='tc')||G.list.find(e=>e.owner===ME());if(tc)R.centerOn(tc.x/T,tc.y/T);setSel([]);toast('Partida cargada')}
 catch(err){toast('No se pudo cargar: '+err.message,true);showMenu()}}
async function showSlots(saving){$('slotsTitle').textContent=saving?'Guardar partida':'Cargar partida';
 const list=$('slotList');list.innerHTML='<div class="qnote">Leyendo…</div>';$('slots').hidden=false;const rows=[];
 for(const n of saving?[1,2,3]:['A','B',1,2,3]){let m=null;try{m=JSON.parse(await Store.read('slot'+n+'meta')||'null')}catch(e){}
  const d=m?new Date(m.date):null;
  if((n==='A'||n==='B')&&!m)continue;rows.push(`<div class="slot"><div class="sn">${n==='A'||n==='B'?'↻':n}</div><div class="sd">${m?`<b>${CIVS[m.civ].name} · ${MAPS[m.map]?MAPS[m.map].name:m.map} · ${m.n} jugadores</b><span>${AGES[m.age]} · ${fmtT(m.t)} de partida · ${DIFF[m.diff].name} · ${d.toLocaleDateString(EN()?'en-GB':'es-ES')} ${d.toLocaleTimeString(EN()?'en-GB':'es-ES',{hour:'2-digit',minute:'2-digit'})}</span>`:'<b style="color:var(--mut)">Vacía</b>'}</div>
   <button class="btn sm${saving?'':' pri'}" data-slot="${n}" ${!saving&&!m?'disabled style="opacity:.35"':''}>${saving?(m?'Sobrescribir':'Guardar aquí'):'Cargar'}</button></div>`)}
 if(!saving){for(const n of[1,2,3]){let m=null;try{m=JSON.parse(await Store.read('replay'+n+'meta')||'null')}catch(e){}if(!m)continue;const d=new Date(m.date);
  rows.push(`<div class="slot"><div class="sn">▶</div><div class="sd"><b>Repetición · ${CIVS[m.civ]?CIVS[m.civ].name:''} · ${MAPS[m.map]?MAPS[m.map].name:m.map} · ${m.n} jugadores${m.scn?' · campaña':''}</b><span>${m.win?'Victoria':'Derrota'} · ${fmtT(m.t)} · ${d.toLocaleDateString(EN()?'en-GB':'es-ES')} ${d.toLocaleTimeString(EN()?'en-GB':'es-ES',{hour:'2-digit',minute:'2-digit'})}</span></div><button class="btn sm" data-replay="${n}">Ver</button></div>`)}}
 list.innerHTML=rows.join('');list.onclick=async ev=>{const rb=ev.target.closest('[data-replay]');if(rb){$('slots').hidden=true;await playReplay(+rb.dataset.replay);return}const b=ev.target.closest('[data-slot]');if(!b||b.disabled)return;const n=b.dataset.slot==='A'||b.dataset.slot==='B'?b.dataset.slot:+b.dataset.slot;$('slots').hidden=true;if(saving){await saveSlot(n)}else{await loadSlot(n)}}}
// ---------- repeticiones: el motor es determinista, así que basta con la semilla (o una instantánea) y las órdenes con su tic
// informe de la partida: aparato, fluidez, errores y la repetición (semilla y órdenes) en un archivo
async function mandaInforme(){try{const o=Object.assign({},opts);delete o.keys;const x={opciones:o};if(G&&mode!=='menu'){x.partida={minuto:Math.round(G.t/6)/10,terminada:!!G.over,cfg:G.cfg,reinos:G.players.map(p=>({civ:p.civ,ia:!!p.ai,edad:p.age,poblacion:p.pop,recursos:Object.fromEntries(Object.entries(p.res).map(([k,v])=>[k,Math.round(v)]))}))};if(REC)x.repeticion=REC}
 const r=await Informe.guarda(x);if(r==='descargas')toast('Informe guardado en Descargas. Mándaselo a quien te pasó el juego.');else if(r==='enviado')toast('Informe enviado.')}catch(e){console.error(e);toast('No se ha podido guardar el informe.',true)}}
function recStart(c,seed,snap){REC={v:1,ver:I.VER,cfg:c?JSON.parse(JSON.stringify(c)):null,seed,snap:snap||null,me:G.me,cmds:[],tick:0,date:new Date().toISOString()};simAcc=0}
async function recSave(){if(!REC||!G||REC.saved)return;REC.saved=true;const p=G.players[G.me],meta={date:REC.date,t:G.t,civ:p.civ,map:G.cfg.map,n:G.players.length,win:G.winTeam===p.team,mp:!!G.cfg.mp,scn:G.cfg.scn||null,ticks:REC.tick};
 try{for(let i=3;i>1;i--){const d=await Store.read('replay'+(i-1)),m=await Store.read('replay'+(i-1)+'meta');if(d){await Store.write('replay'+i,d);await Store.write('replay'+i+'meta',m||'null')}}
  await Store.write('replay1',JSON.stringify(Object.assign({},REC,{saved:undefined})));await Store.write('replay1meta',JSON.stringify(meta))}catch(e){}}
let RP=null;
function replayCmds(){const r=G.replay;while(r.i<r.cmds.length&&r.cmds[r.i][0]<=r.tick){const [,pl,c]=r.cmds[r.i++];try{I.exec(pl,c)}catch(e){}}r.tick++}
async function playReplay(n){const data=await Store.read('replay'+n);if(!data){toast('No hay repetición',true);return}let rec;try{rec=JSON.parse(data)}catch(e){toast('Repetición dañada',true);return}
 if(!I.repVale(rec)){toast('Esta repetición es de otra versión del juego y ya no se puede reproducir',true);showMenu();return}
 AU.init();G=rec.snap?I.deserialize(rec.snap):I.newGame(rec.cfg,rec.seed);G.mp=false;G.replay={cmds:rec.cmds,i:0,tick:0,len:rec.tick};I.setMe(rec.me||0);REC=null;R.build(G);setupHUD();tut.on=false;showTut();speed=2;$('spd').textContent='2×';
 const tc=G.bl.find(e=>e.owner===ME()&&e.type==='tc');if(tc)R.centerOn(tc.x/T,tc.y/T);setSel([]);$('replayBar').hidden=false;renderReplayBar();toast('Repetición: no puedes dar órdenes. Cambia de jugador para ver su niebla.')}
function renderReplayBar(){if(G&&G.spectate&&!G.replay){$('replayBar').hidden=false;$('replayBar').innerHTML=`<b>Espectador</b><select id="rpMe">${G.players.map(p=>`<option value="${p.i}"${p.i===ME()?' selected':''}>Ver a ${esc(G.players[p.i].name)}</option>`).join('')}</select><button class="ib" id="rpExit">Salir</button>`;return}
 if(!G||!G.replay){$('replayBar').hidden=true;return}const r=G.replay;
 $('replayBar').innerHTML=`<b>Repetición</b><span id="rpT">${fmtT(r.tick/30)} / ${fmtT(r.len/30)}</span>`+[1,2,4,8].map(s=>`<button class="ib${speed===s?' on':''}" data-sp="${s}">${s}×</button>`).join('')+`<select id="rpMe">${G.players.map(p=>`<option value="${p.i}"${p.i===ME()?' selected':''}>Ver a ${esc(pName(p.i))}</option>`).join('')}</select><button class="ib" id="rpExit">Salir</button>`}
document.addEventListener('click',ev=>{const b=ev.target.closest('#replayBar [data-sp]');if(b&&G&&G.replay){speed=+b.dataset.sp;$('spd').textContent=speed+'×';renderReplayBar()}if(ev.target.id==='rpExit'){$('replayBar').hidden=true;if(G&&G.spectate&&Net)Net.leave();showMenu()}});
document.addEventListener('change',ev=>{if(ev.target.id==='rpMe'&&G&&(G.replay||G.spectate)){I.setMe(+ev.target.value);R.build(G);renderReplayBar()}});
const KEYROWS=[['idle','Aldeano inactivo'],['army','Todo el ejército'],['tc','Centro urbano'],['pause','Pausa'],['chat','Chat (en red)'],['save','Guardado rápido']];
function renderKeys(){const K=opts.keys;
 $('keyGrid').innerHTML=K.grid.map((k,i)=>`<button class="kb${rebinding&&rebinding.i===i?' on':''}" data-i="${i}" title="Casilla ${i+1} del panel de órdenes">${esc(keyName(k))}</button>`).join('');
 $('keyList').innerHTML=KEYROWS.map(([id,n])=>`<span>${n}</span><button class="kb${rebinding&&rebinding.id===id?' on':''}" data-id="${id}">${esc(keyName(K[id]))}</button>`).join('')}
function startRebind(o){rebinding=o;renderKeys()}
function finishRebind(ev){const k=keyOf(ev);if(ev.key==='Escape'){rebinding=null;renderKeys();return}
 if(/^[0-9]$/.test(k)||['Delete','Backspace',' ','Meta','Shift','Control','Alt'].includes(ev.key)){toast('Esa tecla está reservada',true);return}
 const K=opts.keys,r=rebinding;const cur=r.i!=null?K.grid[r.i]:K[r.id];
 const gi=K.grid.indexOf(k);if(gi>=0&&gi!==r.i)K.grid[gi]=cur;for(const [id] of KEYROWS)if(K[id]===k&&id!==r.id)K[id]=cur;
 if(r.i!=null)K.grid[r.i]=k;else K[r.id]=k;rebinding=null;renderKeys();cmdSig=null;saveOpts();sfx('click')}
$('keyGrid').onclick=ev=>{const b=ev.target.closest('[data-i]');if(b)startRebind({i:+b.dataset.i})};
$('keyList').onclick=ev=>{const b=ev.target.closest('[data-id]');if(b)startRebind({id:b.dataset.id})};
$('keyReset').onclick=()=>{opts.keys=JSON.parse(JSON.stringify(DEFKEYS));rebinding=null;renderKeys();cmdSig=null;saveOpts();sfx('click')};
function syncOpts(){for(const b of $('o-quality').children)b.classList.toggle('on',b.dataset.v===opts.quality);$('o-music').value=opts.music;$('o-sfx').value=opts.sfx;$('o-cam').value=opts.cam;
 for(const b of $('o-lang').children)b.classList.toggle('on',b.dataset.v===opts.lang);for(const b of $('o-cap').children)b.classList.toggle('on',String(b.dataset.v)===String(opts.fpsCap||0));for(const b of $('o-ui').children)b.classList.toggle('on',String(b.dataset.v)===String(opts.ui||100));for(const [id,k] of[['o-edge','edge'],['o-fps','fps'],['o-voices','voices'],['o-cb','cb'],['o-ao','ao'],['o-shake','shake'],['o-tips','tips'],['o-upd','upd']]){$(id).classList.toggle('on',!!opts[k]);$(id).setAttribute('aria-pressed',!!opts[k])}renderKeys()}
function openOpts(){syncOpts();$('opts').hidden=false}
function closeOpts(){rebinding=null;$('opts').hidden=true;saveOpts()}
$('o-quality').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;opts.quality=b.dataset.v;applyOpts();syncOpts();sfx('click')};
$('o-music').oninput=ev=>{opts.music=+ev.target.value;applyOpts()};$('o-sfx').oninput=ev=>{opts.sfx=+ev.target.value;applyOpts()};$('o-sfx').onchange=()=>sfx('train');$('o-cam').oninput=ev=>{opts.cam=+ev.target.value};
$('o-ui').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;opts.ui=+b.dataset.v;applyOpts();syncOpts();saveOpts();sfx('click')};
$('o-cap').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;opts.fpsCap=+b.dataset.v;applyOpts();syncOpts();saveOpts();sfx('click')};
$('o-lang').onclick=ev=>{const b=ev.target.closest('button');if(!b||b.dataset.v===opts.lang)return;sfx('click');opts.lang=b.dataset.v;syncOpts();if(mode==='play'&&G&&!G.over&&!mp())autoSave();const p=Store.write('options',JSON.stringify(opts));if(mp()){toast('El idioma cambiará al volver a abrir el juego');return}Promise.resolve(p).then(()=>setTimeout(()=>location.reload(),250))};
for(const [id,k] of[['o-edge','edge'],['o-fps','fps'],['o-voices','voices'],['o-cb','cb'],['o-ao','ao'],['o-shake','shake']])$(id).onclick=()=>{opts[k]=!opts[k];applyOpts();syncOpts();sfx('click');if(k==='voices'&&opts.voices)say('Voces activadas',true)};
$('optsBack').onclick=closeOpts;$('optBtn').onclick=()=>{AU.init();openOpts()};$('optBtn2').onclick=openOpts;
$('saveBtn').onclick=()=>showSlots(true);$('loadBtn').onclick=()=>{AU.init();showSlots(false)};$('slotsBack').onclick=()=>{$('slots').hidden=true};

// ---------- multijugador: búsqueda y sala
function mpStatus(t,bad){const e=$('mpStatus');e.textContent=t||'';e.style.color=bad?'var(--bad)':''}
let mpTab='online';
function showMP(){AU.init();hideScreens();$('menu').hidden=true;$('mp').hidden=false;$('mpName').value=opts.name;setMpTab(opts.mpTab||'online')}
function setMpTab(k){mpTab=k;opts.mpTab=k;for(const b of $('mpTabs').children)b.classList.toggle('on',b.dataset.k===k);$('mpOnline').hidden=k!=='online';$('mpLan').hidden=k!=='lan';
 $('mpHost').textContent=k==='online'?'Crear sala online':'Crear partida en red local';
 if(k==='lan'){mpStatus(Net.native?'Buscando partidas en tu red local…':'La red local necesita la app de Chronosvisor para Mac o Windows.',!Net.native);renderFound([]);if(Net.native)Net.browse()}
 else{Net.stopBrowse&&Net.stopBrowse();mpStatus('Juega con amigos por Internet: crea una sala y pásales el código, o únete a una partida pública.');refreshRooms()}}
$('mpTabs').onclick=ev=>{const b=ev.target.closest('button');if(b){sfx('click');setMpTab(b.dataset.k)}};
$('mpSpec').onclick=()=>{$('mpSpec').classList.toggle('on');sfx('click')};
const spec=()=>$('mpSpec').classList.contains('on');
$('mpPub').onclick=()=>{const b=$('mpPub');b.classList.toggle('on');sfx('click')};
async function refreshRooms(){const el=$('mpRooms');el.innerHTML='<div class="qnote">Buscando partidas…</div>';
 try{const list=await Net.listOnline();el.innerHTML=list.length?list.map(r=>`<div class="slot"><div class="sd"><b>${esc(String(r.name||'Partida').replace(/ · (Imperia|Chronosvisor)$/,''))}</b><span>${r.n}/${r.max} jugadores · código ${esc(r.code)}</span></div><button class="btn sm pri" data-code="${esc(r.code)}">Unirse</button></div>`).join(''):'<div class="qnote">No hay partidas públicas ahora mismo. Crea una sala y comparte el código.</div>'}
 catch(e){el.innerHTML='<div class="qnote">No se puede conectar con el servidor online. Comprueba tu conexión a Internet.</div>'}}
$('mpRefresh').onclick=()=>{sfx('click');refreshRooms()};
$('mpRooms').onclick=ev=>{const b=ev.target.closest('[data-code]');if(!b)return;sfx('click');Net.joinOnline(b.dataset.code,myName(),spec());mpStatus('Conectando…')};
$('mpJoinCode').onclick=()=>{const c=$('mpCode').value.trim();if(!c){mpStatus('Escribe el código de la sala',true);return}sfx('click');Net.joinOnline(c,myName(),spec())};
$('mpCode').addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Enter')$('mpJoinCode').click()});
function renderFound(list){$('mpFound').innerHTML=list.length?list.map(n=>`<div class="slot"><div class="sd"><b>${esc(n.replace(/ · (Imperia|Chronosvisor)$/,''))}</b><span>Partida en tu red local</span></div><button class="btn sm pri" data-svc="${esc(n)}">Unirse</button></div>`).join(''):'<div class="qnote">No se ha encontrado ninguna partida todavía. También puedes escribir la dirección IP del anfitrión.</div>'}
function myName(){const n=($('mpName').value||'').trim().slice(0,18)||'Jugador';opts.name=n;saveOpts();return n}
$('mpFound').onclick=ev=>{const b=ev.target.closest('[data-svc]');if(!b)return;Net.stopBrowse();Net.joinService(b.dataset.svc,myName(),spec());mpStatus('Conectando…')};
$('mpHost').onclick=()=>{if(mpTab==='online'){mpStatus('Creando sala…');Net.hostOnline(myName(),$('mpPub').classList.contains('on')).then(()=>{if(Net.L)showLobby()});return}if(!Net.native)return;Net.stopBrowse();Net.setMode('lan');Net.host(myName());showLobby()};
$('mpJoin').onclick=()=>{if(!Net.native)return;const a=$('mpAddr').value.trim();if(!a){mpStatus('Escribe la IP del anfitrión',true);return}Net.stopBrowse();Net.join(a,myName(),spec());mpStatus('Conectando con '+a+'…')};
$('mpBack').onclick=()=>{Net.stopBrowse();Net.leave();showMenu()};
function showLobby(){hideScreens();$('lobby').hidden=false;$('lobChat').innerHTML='';renderLobby()}
function renderLobby(){const L=Net.L;if(!L)return;const host=Net.role==='host',you=Net.you;
 if(Net.mode==='online')$('lobEye').innerHTML=host?(Net.code&&Net.code!=='…'?`Sala online · código <b class="code">${esc(Net.code)}</b> <button class="btn sm" id="lobCopy">Copiar</button> · pásaselo a tus amigos`:'Creando sala online…'):'Sala online de '+esc((L.slots[0]&&L.slots[0].name)||'')+(Net.rtt?` · ping ${Net.rtt} ms`:'');
 else $('lobEye').textContent=host?'Eres el anfitrión'+(Net.ips.length?' · IP '+Net.ips.join(', ')+' · puerto '+Net.port:''):'Sala de '+esc((L.slots[0]&&L.slots[0].name)||'');
 const cp=$('lobCopy');if(cp)cp.onclick=()=>{try{navigator.clipboard.writeText(Net.code);cp.textContent='Copiado'}catch(e){}};
 const civOpts=sel=>Object.entries(CIVS).map(([k,v])=>`<option value="${k}"${k===sel?' selected':''}>${v.name}</option>`).join('');
 const teamOpts=t=>[0,1,2,3,4,5,6,7].map(i=>`<option value="${i}"${i===t?' selected':''}>Equipo ${i+1}</option>`).join('');
 $('lobSlots').innerHTML=L.slots.map((s,i)=>{const mine=i===you,canEdit=mine||(host&&s.k==='ai'),col=PCOLORS[i];
  let who;if(s.k==='host'||s.k==='human')who=`<b>${esc(s.name||'Jugador')}</b>${s.k==='host'?' <span class="tag">anfitrión</span>':''}${mine?' <span class="tag you">tú</span>':''}`;
  else if(host)who=`<select data-k="${i}"><option value="open"${s.k==='open'?' selected':''}>Abierto</option><option value="ai"${s.k==='ai'?' selected':''}>IA</option><option value="closed"${s.k==='closed'?' selected':''}>Cerrado</option></select>`;
  else who=`<span style="color:var(--mut)">${{open:'Abierto',ai:'IA',closed:'Cerrado'}[s.k]}</span>`;
  const act=s.k!=='open'&&s.k!=='closed';
  return`<div class="lrow"><i style="background:${col}"></i><div class="lwho">${who}</div>${act?`<select data-civ="${i}" ${canEdit?'':'disabled'}>${civOpts(s.civ)}</select><select data-team="${i}" ${canEdit?'':'disabled'}>${teamOpts(s.team)}</select>`:'<span></span><span></span>'}${host&&s.k==='human'?`<button class="btn sm" data-kick="${i}">Expulsar</button>`:'<span></span>'}</div>`}).join('');
 const segH=(id,items,key)=>`<div class="lab">${id}</div><div class="seg lcfg" data-key="${key}">${items.map(([v,n])=>`<button data-v="${v}" class="${String(L.cfg[key])===v?'on':''}" ${host?'':'disabled'}>${n}</button>`).join('')}</div>`;
 $('lobCfg').innerHTML=segH('Mapa',Object.entries(MAPS).map(([k,v])=>[k,v.name]),'map')+segH('Tamaño',Object.entries(SIZES).map(([k,v])=>[k,v.name]),'size')+segH('IA',Object.entries(DIFF).map(([k,v])=>[k,v.name]),'diff')+segH('Victoria',[['standard','Estándar'],['conquest','Conquista'],['hill','Rey de la colina'],['survival','Supervivencia']],'win')+segH('Visibilidad',[['normal','Normal'],['explored','Explorado'],['all','Todo visible']],'reveal')+segH('Época inicial',AGESHORT.map((n,i)=>[String(i),n]),'startAge')+segH('Población',[['150','150'],['200','200'],['250','250']],'pop')+segH('Clima',[['on','Variable'],['off','Despejado']],'weather')+segH('Ritmo',[['normal','Normal'],['rapido','Rápido']],'ritmo');
 $('lobSlots').insertAdjacentHTML('beforeend',L.specs&&L.specs.length?`<div class="qnote">Espectadores: ${L.specs.map(esc).join(', ')}</div>`:'');
 $('lobStart').hidden=!host}
$('lobSlots').onchange=ev=>{const t=ev.target;if(t.dataset.k!=null)Net.setSlot(+t.dataset.k,{k:t.value});else if(t.dataset.civ!=null)Net.setSlot(+t.dataset.civ,{civ:t.value});else if(t.dataset.team!=null)Net.setSlot(+t.dataset.team,{team:+t.value})};
$('lobSlots').onclick=ev=>{const b=ev.target.closest('[data-kick]');if(b)Net.kick(+b.dataset.kick)};
$('lobCfg').onclick=ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;const k=b.parentElement.dataset.key;Net.setCfg({[k]:b.dataset.v});sfx('click')};
$('lobStart').onclick=()=>{if(Net.start())sfx('built')};
$('lobLeave').onclick=()=>{Net.leave();showMP()};
$('lobChatIn').addEventListener('keydown',ev=>{if(ev.key==='Enter'){const t=ev.target.value;ev.target.value='';Net.chat(t)}ev.stopPropagation()});
if(Net){Object.assign(Net.on,{
 lobby:()=>{if(mode==='play')return;if($('lobby').hidden&&Net.L)showLobby();else renderLobby()},
 peers:list=>{if(!$('mp').hidden)renderFound(list)},
 status:t=>{if(!$('mp').hidden)mpStatus(t);if(!$('lobby').hidden)$('lobEye').textContent=t},
 error:m=>{if(mode==='play')toast(m,true);else if(!$('lobby').hidden){toast(m,true);chatLine('Sistema',m,-1)}else{if($('mp').hidden)showMP();mpStatus(m,true)}sfx('err')},
 chat:(from,text,pl)=>chatLine(from,text,pl),
 start:(c,seed)=>startMP(c,seed),
 pause:v=>{toast(v?'Partida en pausa':'Partida reanudada');$('mpPause').textContent=v?'Reanudar para todos':'Pausar para todos'},
 desync:n=>toast('Aviso: las simulaciones se han desincronizado (turno '+n+'). La partida puede comportarse de forma distinta en cada equipo.',true,'chatmsg'),
 lost:(was)=>{if(was&&mode==='play'&&!G.over){I.goSolo();toast('Se ha perdido la conexión con el anfitrión: la partida sigue contra la IA. Puedes guardarla.',true,'chatmsg');say('Seguimos sin conexión',true)}else{showMP();mpStatus('Se ha perdido la conexión con el anfitrión',true)}},
 reload:(data,me)=>{const fresh=mode!=='play';const v=!fresh&&R.view?{tx:R.view.tx,tz:R.view.tz,ty:R.view.ty,dist:R.view.dist,tdist:R.view.tdist,yaw:R.view.yaw}:null;const wasSpec=G&&G.spectate;G=I.deserialize(data);G.mp=true;G.cfg.mp=true;if(wasSpec||Net.spec)G.spectate=true;I.setMe(me);MW=I.MW;MH=I.MH;R.build(G);
  if(v&&R.view)Object.assign(R.view,v);if(fresh){AU.init();setupHUD();tut.on=false;showTut();const tc=G.bl.find(e=>e.owner===ME()&&e.type==='tc');if(tc)R.centerOn(tc.x/T,tc.y/T);sel=[];toast(G.spectate?'Estás mirando la partida':'Te has unido a la partida')}sel=sel.filter(id=>{const e=G.ents.get(id);return e&&!e.dead});R.setSelection(sel);if(!fresh)toast('Partida sincronizada',false,'chatmsg')}})}

// ---------- menú principal
// ---------- campaña
const CAMP=window.CHRONO_CAMPAIGN||[],campM=id=>CAMP.find(m=>m.id===id);let campDone={},campSel=null,scnT=0;
const isOpen=i=>i===0||CAMP[i-1].ch!==CAMP[i].ch||!!campDone[CAMP[i-1].id]||!!campDone[CAMP[i].id];
const nextM=M=>{const n=CAMP[CAMP.indexOf(M)+1];return n&&n.ch===M.ch?n:null},chN=m=>CAMP.filter(x=>x.ch===m.ch).indexOf(m)+1;
function showCamp(){AU.init();hideScreens();$('menu').hidden=true;$('camp').hidden=false;if(!campSel||!isOpen(CAMP.indexOf(campSel))){campSel=CAMP.find((m,i)=>isOpen(i)&&!campDone[m.id])||CAMP[0]}renderCamp()}
function renderCamp(){const L=$('campList'),y=L.scrollTop;L.innerHTML=CAMP.map((m,i)=>`${i===0||CAMP[i-1].ch!==m.ch?`<div class="chp"><b>${ADO.escudo(({Vikingos:"vikingos","Nazaríes":"nazaries",Mongoles:"mongoles"})[m.ch])}${esc(m.ch)}</b><span>${CAMP.filter(x=>x.ch===m.ch&&campDone[x.id]).length} / ${CAMP.filter(x=>x.ch===m.ch).length}</span></div>`:''}<button class="cm${m===campSel?' on':''}" data-i="${i}" ${isOpen(i)?'':'disabled'}><i>${esc(m.year)}</i><span>${esc(m.title)}</span>${campDone[m.id]?'<em>Superada</em>':''}</button>`).join('');L.scrollTop=y;
 const m=campSel,lim=(m.lose||[]).find(l=>l.k==='time'),al=m.players.slice(1).filter(p=>p.team===m.players[0].team),dl=[['Tu civilización',CIVS[m.players[0].civ].name],...(al.length?[['Aliados',al.map(p=>TR(p.name)).join(', ')]]:[]),['Rivales',m.players.filter(p=>p.team!==m.players[0].team).map(p=>TR(p.name)).join(', ')],['Época',AGES[m.startAge]],...(lim?[['Límite',Math.round(lim.t/60)+' minutos']]:[]),['Dificultad',DIFF[m.diff].name]];
 $('campBrief').innerHTML=`<div class="yr">${esc(m.year)}</div><h3>${esc(m.title)}</h3>${m.brief.map(p=>`<p>${esc(p)}</p>`).join('')}<h4>Objetivos</h4><ul>${m.objectives.map(o=>`<li>${esc(o.text)}</li>`).join('')}</ul><dl>${dl.map(([a,b])=>`<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`;$('campBrief').scrollTop=0;
 window.CHRONO_CARTA&&(document.fonts&&document.fonts.load?Promise.all([document.fonts.load('17px Forum'),document.fonts.load('500 13px Archivo')]).catch(()=>{}):Promise.resolve()).then(()=>{if(campSel===m&&!$('camp').hidden)window.CHRONO_CARTA($('campMap'),m.id)})}
window.addEventListener('resize',()=>{if(!$('camp').hidden&&campSel)renderCamp()});
$('campList').onclick=ev=>{const b=ev.target.closest('.cm');if(!b||b.disabled)return;sfx('click');campSel=CAMP[+b.dataset.i];renderCamp()};
$('campPlay').onclick=()=>{sfx('click');playMission(campSel)};$('campBack').onclick=()=>{sfx('click');showMenu()};
function playMission(m){campSel=m;$('menu').classList.add('fade');hideScreens();setTimeout(()=>{startGame({map:m.map,size:m.size,diff:m.diff,startAge:m.startAge,reveal:m.reveal,win:'scn',scn:m.id,players:m.players,civ:m.players[0].civ,tutorial:false});
 startCine(m)},380)}

// ---------- conquista del mundo
const Q=window.CHRONO_CONQUEST,CQC={iberos:'#e3b04b',francos:'#4f8fe0',britanos:'#d9534f',teutones:'#9aa7b2',bizantinos:'#a678de'};
let cq=null,cqSel=null;const cqSet={civ:'iberos',era:'0',diff:'normal'};
const cqNames=()=>{const o={};for(const k in CIVS)o[k]=CIVS[k].name;return o};
function cqSave(){Store.write('conquest',cq?JSON.stringify(cq):'')}
function showConq(){AU.init();hideScreens();$('menu').hidden=true;$('conq').hidden=false;cqSel=null;renderConq()}
function cqSeg(id,items,key){const el=$(id);el.innerHTML=items.map(([v,n])=>`<button data-v="${v}" class="${String(cqSet[key])===v?'on':''}">${n}</button>`).join('');
 el.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;cqSet[key]=b.dataset.v;sfx('click');cqSeg(id,items,key)}}
function cqBattle(){if(!cq||cq.over)return null;if(cq.pending)return cq.pending;if(!cqSel)return null;return{kind:'atk',to:cqSel,from:Q.attackerFrom(cq,cqSel,cq.civ),civ:cq.own[cqSel]}}
function renderConq(){const setup=!cq;$('cqSetup').hidden=!setup;$('cqMain').hidden=setup;$('cqNew').hidden=setup;
 if(setup){$('cqTitle').textContent='Conquista';cqSeg('cq-civ',Object.entries(CIVS).filter(([k])=>CQC[k]).map(([k,v])=>[k,ADO.escudo(k)+v.name]),'civ');cqSeg('cq-era',Q.ERAS.map(a=>[String(a),AGES[a]]),'era');
  cqSeg('cq-diff',Object.entries(DIFF).map(([k,v])=>[k,v.name]),'diff');$('cqGo').textContent='Empezar';$('cqMap0').innerHTML=`<path class="land" d="${Q.LAND}"/>`+Q.TER.map(t=>`<circle cx="${t.x}" cy="${t.y}" r="11" fill="${CQC[t.civ]||'#888'}"/><text x="${t.x}" y="${t.y-18}">${esc(t.name)}</text>`).join('');$('cqGo').disabled=false;return}
 const N=cqNames(),era=Q.era(cq),tg=new Set(cq.over||cq.pending?[]:Q.targets(cq)),b=cqBattle();
 $('cqTitle').textContent=cq.over==='win'?'Has ganado la conquista':cq.over==='lose'?'Has perdido la conquista':'Turno '+(cq.turn+1)+' · '+AGES[era];
 let svg=`<path class="land" d="${Q.LAND}"/>`;
 const seen=new Set();for(const t of Q.TER)for(const n of Q.adj[t.id]){const k=[t.id,n].sort().join();if(seen.has(k))continue;seen.add(k);const u=Q.byId(n);let x2=u.x;if(Math.abs(u.x-t.x)>500)x2=u.x<t.x?u.x+1000:u.x-1000;
  const hot=b&&((b.to===t.id&&b.from===n)||(b.to===n&&b.from===t.id));svg+=`<line class="lnk${hot?' hot':''}" x1="${t.x}" y1="${t.y}" x2="${x2}" y2="${u.y}"/>`;if(x2!==u.x)svg+=`<line class="lnk${hot?' hot':''}" x1="${u.x}" y1="${u.y}" x2="${t.x+(x2>u.x?-1000:1000)}" y2="${t.y}"/>`}
 for(const t of Q.TER){const o=cq.own[t.id],mine=o===cq.civ,sel=b&&b.to===t.id;svg+=`<g class="tr${mine?' mine':''}${tg.has(t.id)?' tgt':''}${sel?' sel':''}" data-id="${t.id}"><circle cx="${t.x}" cy="${t.y}" r="${mine?13:11}" fill="${CQC[o]||'#888'}"/><text x="${t.x}" y="${t.y-18}">${esc(t.name)}</text></g>`}
 $('cqMap').innerHTML=svg;
 const alive=Object.keys(CIVS).filter(c=>Q.count(cq,c));
 let info=alive.map(c=>`<div class="row"><i style="background:${CQC[c]}"></i>${esc(N[c])}${c===cq.civ?' (tú)':''} · ${Q.count(cq,c)} territorio${Q.count(cq,c)>1?'s':''}</div>`).join('');
 if(cq.over)info=`<b>${cq.over==='win'?'Has conquistado los quince territorios.':'Has perdido tu último territorio.'}</b>`+info;
 else if(b){const T=Q.byId(b.to);info=`<div><b>${b.kind==='def'?'Defensa de ':'Ataque a '}${esc(T.name)}</b></div><div>${b.kind==='def'?'Atacante':'Defensor'}: ${esc(N[b.civ])} · mapa ${esc(MAPS[T.map]?MAPS[T.map].name:T.map)} · ${AGES[era]}</div><hr style="border:0;border-top:1px solid rgba(255,255,255,.08)">`+info}
 else info=`<div><b>Elige un territorio vecino</b> (los que parpadean) para atacarlo.</div><hr style="border:0;border-top:1px solid rgba(255,255,255,.08)">`+info;
 $('cqInfo').innerHTML=info;$('cqLog').innerHTML=cq.log.slice().reverse().map(l=>`<div>${esc(l)}</div>`).join('');
 $('cqGo').textContent=cq.over?'Nueva conquista':b?(b.kind==='def'?'Defender':'Atacar'):'Atacar';$('cqGo').disabled=!cq.over&&!b}
$('cqMap').onclick=ev=>{const g=ev.target.closest('.tr');if(!g||!cq||cq.pending||cq.over)return;const id=g.dataset.id;if(!Q.targets(cq).includes(id))return;cqSel=id;sfx('click');renderConq()};
$('cqGo').onclick=()=>{sfx('click');if(!cq||cq.over){if(cq&&cq.over){cq=null;cqSave();renderConq();return}cq=Q.newState(cqSet.civ,cqSet.diff,+cqSet.era);cqSave();renderConq();return}
 const b=cqBattle();if(!b)return;const T=Q.byId(b.to),N=cqNames(),strong=Q.count(cq,b.civ)>=5;
 const players=[{civ:cq.civ,team:0,ai:false,name:'Tú'},{civ:b.civ,team:1,ai:true,name:N[b.civ]}];if(strong)players.push({civ:b.civ,team:1,ai:true,name:N[b.civ]+' (refuerzos)'});
 $('menu').classList.add('fade');hideScreens();setTimeout(()=>{startGame({map:T.map,size:'medium',diff:cq.diff,startAge:Q.era(cq),win:'standard',civ:cq.civ,players,conq:b,reveal:'normal'});
  toast((b.kind==='def'?'Defiende ':'Conquista ')+T.name+': destruye a '+N[b.civ]+(strong?' y sus refuerzos':'')+'.',false,'chatmsg');say((b.kind==='def'?'Defiende ':'Conquista ')+T.name,true)},380)};
$('cqNew').onclick=()=>{sfx('click');cq=null;cqSave();renderConq()};$('cqBack').onclick=()=>{sfx('click');showMenu()};
function conqEnd(win){if(!cq||!G.cfg.conq)return;const b=G.cfg.conq;if(cq.pending&&b.kind!=='def')return;Q.resolve(cq,b,win,cqNames());if(!cq.over)Q.aiTurn(cq,Math.random,cqNames());cqSel=null;cqSave()}
// cinemática de inicio de misión: vuelo de cámara sobre el mapa con franjas de cine y el texto de la crónica
let cine=null;
function startCine(m){const el=$('cine'),b=G.bases[G.me||0]||G.bases[0];if(!el||!b){return}
 const v=R.view;cine={m,t:0,i:0,ch:0,lines:m.brief.map(TR),cx:b.cx,cy:b.cy,yaw0:v.yaw,d0:v.tdist,line:''};
 el.querySelector('.ttl small').textContent=(m.year?m.year+' · ':'')+AGES[m.startAge];el.querySelector('.ttl b').textContent=m.title;el.querySelector('.txt').textContent='';
 R.reveal=true;el.hidden=false;document.body.classList.add('cine');requestAnimationFrame(()=>el.classList.add('on'));say(m.title+'. '+m.brief.join(' '),true)}
function cineTick(dt){if(!cine)return;const c=cine,v=R.view;c.t+=dt;
 // la cámara parte de lejos, gira alrededor de la base y baja hasta la vista de juego
 const T_=Math.max(14,c.lines.join(' ').length*.055+6),k=Math.min(1,c.t/T_),e=k*k*(3-2*k);
 const r=(1-e)*Math.min(MW,MH)*.22;const a=c.yaw0+(1-e)*2.2;R.centerOn(c.cx+Math.sin(a)*r,c.cy+1.5+Math.cos(a)*r);v.yaw=c.yaw0+(1-e)*1.4;v.tdist=v.dist=c.d0+(1-e)*36;
 // texto a máquina
 const txt=$('cine').querySelector('.txt');if(c.i<c.lines.length){const L=c.lines[c.i];c.ch+=dt*38;txt.textContent=L.slice(0,c.ch|0);if(c.ch>=L.length+38*Math.max(2.2,L.length*.028)){c.i++;c.ch=0}}
 if(k>=1&&c.i>=c.lines.length)endCine()}
function endCine(){if(!cine)return;const c=cine;cine=null;R.reveal=false;const el=$('cine');el.classList.remove('on');document.body.classList.remove('cine');setTimeout(()=>{el.hidden=true},700);
 const b=G.bases[G.me||0]||G.bases[0];R.centerOn(b.cx,b.cy+1.5);R.view.yaw=c.yaw0;R.view.tdist=c.d0;
 c.m.brief.forEach((p,i)=>setTimeout(()=>{if(mode==='play'&&(G.cfg.scn===c.m.id||G.cfg.scnd===c.m))toast(p,false,'chatmsg')},400+i*4500))}
$('cine').onclick=()=>endCine();
function drawScn(){const el=$('scnObj'),st=G&&I.scnStatus?I.scnStatus():null;if(!st){if(!el.hidden)el.hidden=true;return}el.hidden=false;
 const M=campM(G.cfg.scn)||G.cfg.scnd,tl=(M.lose||[]).find(l=>l.k==='time');
 const html=`<h4>${esc(M.title)}${tl?' · '+fmtT(Math.max(0,tl.t-G.t)):''}</h4>`+st.map(o=>{let pr='';if(!o.ok){if(o.n>1&&o.n!==300&&o.v>=0)pr=`${o.v} / ${o.n}`;if(o.n===300||(M.objectives[o.i].k==='survive'))pr=fmtT(Math.max(0,o.n-o.v))+' restantes';if(o.extra>1)pr=o.extra+' en pie'}
  return`<div class="o${o.ok?' ok':''}"><i></i><div>${esc(o.text)}${pr?`<small>${pr}</small>`:''}</div></div>`}).join('');if(el.dataset.h!==html){el.dataset.h=html;el.innerHTML=html}}
function seg(id,items,key,after){const el=$(id);if(items)el.innerHTML=items.map(([v,n])=>`<button data-v="${v}">${n}</button>`).join('');
 const mark=()=>{for(const b of el.children)b.classList.toggle('on',String(cfg[key])===b.dataset.v)};mark();
 el.onclick=ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;AU.init();cfg[key]=key==='nAI'?+b.dataset.v:b.dataset.v;mark();sfx('click');if(after)after();if(!after)preview();Store.write('setup',JSON.stringify(cfg))};return mark}
const marks={};
const ADO=window.ChronoAdorno;
function setupMenu(){ADO.papel();
 marks.civ=seg('s-civ',Object.entries(CIVS).map(([k,v])=>[k,ADO.escudo(k)+'<span>'+v.name+'</span>']),'civ',descs);
 marks.map=seg('s-map',Object.entries(MAPS).map(([k,v],i)=>[k,`<i style="background-position:0 ${(i/12*100).toFixed(3)}%"></i><span>${v.name}</span>`]),'map',descs);
 mineList();
 marks.size=seg('s-size',Object.entries(SIZES).map(([k,v])=>[k,v.name]),'size');
 marks.nAI=seg('s-nai',null,'nAI',descs);marks.teams=seg('s-teams',null,'teams',descs);
 if(!cfg.weather)cfg.weather='on';marks.pop=seg('s-pop',null,'pop');if(!cfg.ritmo)cfg.ritmo='normal';marks.ritmo=seg('s-ritmo',null,'ritmo',descs);marks.weather=seg('s-wx',null,'weather');marks.startAge=seg('s-age',AGESHORT.map((n,i)=>[String(i),`<img src="${R.icon('b:tc',i)}" alt=""><span>${n}</span>`]),'startAge',descs);marks.diff=seg('s-diff',Object.entries(DIFF).map(([k,v])=>[k,v.name]),'diff');marks.win=seg('s-win',null,'win',descs);marks.reveal=seg('s-reveal',null,'reveal',descs);descs()}
// vista previa: genera el mapa con la semilla con la que se jugará (relieve, bosques, minas y posición de cada reino)
function preview(newSeed){const w=document.querySelector('.pvw');if(!w||$('mSetup').hidden)return;if(newSeed||!seedNext)seedNext=(Math.random()*2147483000|0)+7;w.classList.add('busy');clearTimeout(pvTm);pvTm=setTimeout(()=>{if(mode!=='menu'||$('mSetup').hidden)return;try{drawPreview(I.newGame(withMap(Object.assign({},cfg)),seedNext))}catch(e){console.error(e)}w.classList.remove('busy')},90)}
function drawPreview(g){const w=I.MW,h=I.MH,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h),RCc={tree:[38,70,36],gold:[240,200,80],stone:[190,192,190],berry:[196,70,84],fish:[130,184,210],shorefish:[130,184,210]},rc=I.realCells?I.realCells():null,SAT=rc&&rc.col;
 for(let i=0;i<w*h;i++){const t=g.ter[i],el=g.hgt?g.hgt[i]:0,sh=g.hgt?Math.max(-26,Math.min(26,((g.hgt[i]||0)-(g.hgt[Math.min(w*h-1,i+w+1)]||0))*46)):0;let q=t===1?[46,98,130]:t===2?[104,146,152]:t===3?[158+el*6,152+el*6,142+el*6]:SAT?[SAT[i*3]*.8+30,SAT[i*3+1]*.8+32,SAT[i*3+2]*.72+22]:[86+el*12,116+el*9,58+el*7];if(g.cfg.map==='arabia'&&t===0)q=[178+el*10,152+el*8,104+el*6];const o=g.occ[i];if(o){const e=g.ents.get(o);if(e&&e.kind==='res')q=RCc[e.type]||q}for(let k=0;k<3;k++)d.data[i*4+k]=q[k]+(t===1?0:sh);d.data[i*4+3]=255}
 x.putImageData(d,0,0);const pv=$('pv'),p=pv.getContext('2d'),W=pv.width,k=W/(w*Math.SQRT2)*.96;p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,W,W);p.translate(W/2,W/2);p.rotate(Math.PI/4);p.scale(k,k);p.translate(-w/2,-h/2);p.imageSmoothingEnabled=true;p.shadowColor='rgba(0,0,0,.6)';p.shadowBlur=24;p.drawImage(c,0,0);p.shadowBlur=0;
 if(g.hill){p.strokeStyle='#ffe9b0';p.lineWidth=w/90;p.beginPath();p.arc(g.hill.x/T,g.hill.y/T,g.hill.r,0,7);p.stroke()}
 g.bases.forEach((b,i)=>{p.beginPath();p.arc(b.cx,b.cy,w/26,0,7);p.fillStyle=PCOLORS[i];p.fill();p.lineWidth=w/130;p.strokeStyle=i?'rgba(0,0,0,.7)':'#fff';p.stroke()});p.setTransform(1,0,0,1,0,0);
 const pl=g.players.filter(q=>!q.horde);$('pvTxt').innerHTML=`<b>${esc(g.cfg.custom?g.cfg.custom.name:MAPS[g.cfg.map].name)} · ${w} × ${h}</b>`+pl.map(q=>`<i style="background:${PCOLORS[q.i]}"></i>${q.i?esc(CIVS[q.civ].name):'Tú, '+esc(CIVS[q.civ].name)}`).join(' ')}
$('pvNew').onclick=()=>{sfx('click');preview(true)};
function descs(){{const mm=cfg.mapId&&ED&&ED.maps.find(x=>x.id===cfg.mapId),mx=mm?mm.bases.length-1:7;for(const b of $('s-nai').children)b.disabled=+b.dataset.v>mx;if(cfg.nAI>mx){cfg.nAI=mx;if(marks.nAI)marks.nAI()}}setTimeout(preview,0);{const a=+cfg.startAge||0;$('ageDesc').textContent=a?`Empiezas en la ${AGES[a]} (${AGEYEAR[a]}) con la aldea desarrollada, más aldeanos, edificios y recursos. Todos los jugadores igual.`:'Empiezas desde cero en la Edad Oscura, como siempre.'}$('ritmoDesc').textContent=cfg.ritmo==='rapido'?'Todo se recolecta, entrena y construye el doble de rápido: las nueve edades en una media hora.':'El ritmo de siempre: partidas largas, de una hora o más si llegas a la última edad.';$('civDesc').textContent=CIVS[cfg.civ].desc;{const mm=cfg.mapId&&ED&&ED.maps.find(x=>x.id===cfg.mapId);$('mapDesc').textContent=mm?'Juegas en tu mapa «'+mm.name+'» (hasta '+(mm.bases.length-1)+' rivales).':MAPS[cfg.map].desc;for(const id of['s-map','s-size'])$(id).style.opacity=mm?.4:''}
 const tb=$('s-teams').children[1];tb.disabled=cfg.nAI<2;if(cfg.nAI<2&&cfg.teams==='teams'){cfg.teams='ffa';marks.teams&&marks.teams()}
 {const n=cfg.nAI+1,a=Math.ceil(n/2);$('teamDesc').textContent=cfg.win==='survival'?`Tú y ${cfg.nAI} aliado${cfg.nAI>1?'s':''} contra la horda.`:cfg.nAI===1?'Duelo uno contra uno.':cfg.teams==='ffa'?`${n} reinos, cada uno por su cuenta${n>5?' (el mapa crece para que quepan)':''}.`:`Tu equipo de ${a} contra ${n-a} rivales.`}
$('revealDesc').textContent={normal:'Niebla de guerra: solo ves lo que exploran tus unidades.',explored:'El terreno se ve desde el principio; las unidades enemigas, solo con visión.',all:'Todo el mapa y todas las unidades visibles en todo momento.'}[cfg.reveal];
 $('winDesc').textContent=cfg.win==='hill'?'Mantén tropas en la colina central: gana el bando que la controle cinco minutos en total. También vale eliminar a todos.':cfg.win==='survival'?'Todos los reinos juegan en tu equipo contra 25 oleadas de la horda, cada vez mayores y más modernas. Cada oleada superada da oro y comida.':cfg.win==='conquest'?'Solo se gana destruyendo a todos los rivales.':'Conquista, maravilla en pie 5 minutos o todas las reliquias durante 5 minutos.'}
$('start').onclick=()=>{AU.init();sfx('click');$('menu').classList.add('fade');setTimeout(()=>startGame(),380)};/* reveal viaja en cfg */
{const nav=document.querySelector('#menu .mnav');const hasNative=!!(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.nativeApp);if(!hasNative)$('mQuit').hidden=true;
 nav.onclick=e=>{const b=e.target.closest('.mb');if(!b)return;AU.init();sfx('click');const g=b.dataset.go;
  if(g==='cont'){lastAuto().then(r=>{if(r)loadSlot(r.n)});return}
  if(g==='play'){menuStage('setup');preview(!seedNext)}else if(g==='mp')$('mpBtn').click();else if(g==='camp')showCamp();else if(g==='conq')showConq();else if(g==='edit'){hideScreens();$('menu').hidden=true;ED.show()}else if(g==='tut'){$('menu').classList.add('fade');setTimeout(()=>$('tutBtn').click(),380)}
  else if(g==='load')$('loadBtn').click();else if(g==='opt')$('optBtn').click();else if(g==='how')$('howBtn').click();else if(g==='ach')showAch();else if(g==='quit')quitApp()};
 nav.addEventListener('mouseover',e=>{const b=e.target.closest('.mb');if(b&&b!==nav._h){nav._h=b;sfx('hover')}});nav.addEventListener('mouseleave',()=>{nav._h=null});

 $('mBack').onclick=()=>{sfx('click');menuStage('title')}}$('tutBtn').onclick=()=>startGame({tutorial:true,map:'continental',size:'small',nAI:1,teams:'ffa',diff:'easy',win:'conquest'});
$('mpBtn').onclick=showMP;
$('howBtn').onclick=$('helpBtn2').onclick=()=>{$('help').hidden=false;AU.init();sfx('click')};$('helpBack').onclick=()=>{$('help').hidden=true;sfx('click')};
$('resume').onclick=resume;$('restart').onclick=()=>startGame(G.cfg.tutorial?{tutorial:true,map:'continental',size:'small',nAI:1,teams:'ffa',diff:'easy',win:'conquest'}:G.cfg);$('toMenu').onclick=showMenu;
$('mpPause').onclick=()=>{Net.setPause(!Net.paused);resume()};
$('resign').onclick=()=>{cmd({c:'resign'});resume();toast('Te has rendido',true)};
$('again').onclick=()=>{if(mp()||G.cfg.mp){showMP();return}if(G.cfg.conq){showMenu();showConq();return}const M=G.cfg.scn&&campM(G.cfg.scn);if(M&&G.over&&G.winTeam===G.players[G.me].team){const nx=nextM(M);if(nx)playMission(nx);else showCamp();return}if(M){playMission(M);return}startGame(G.cfg)};$('endMenu').onclick=showMenu;for(const id of['informe','informe2','informe3'])$(id).onclick=()=>{sfx('click');mandaInforme()};$('endReplay').onclick=async()=>{sfx('click');await recSave();playReplay(1)};
// árbol de evolución: cada rama de unidades a lo largo de las nueve edades (con la unidad única de tu civilización)
function showTree(){if(!G)return;const me=ME(),p=G.players[me],age=p.age,uu=CIVS[p.civ].uu;
 const lines=[['villager','Aldeano'],['militia','Infantería'],['spear','Antiinfantería y antitanque'],['archer','Tiradores'],['scout','Exploración'],['knight','Caballería y blindados'],['ram','Asedio pesado'],['mangonel','Artillería'],['monk','Monjes y médicos'],['galley','Buques de guerra'],['transport','Transporte naval'],['carrier','Portaaviones'],['fighter','Cazas'],['bomber','Bombarderos'],['airlift','Transporte aéreo'],['heli','Helicópteros'],['hero','Héroe · '+CIVS[p.civ].hero],[uu,'Única · '+CIVS[p.civ].name]];
 const head='<tr><th></th>'+AGES.map((a,i)=>`<th class="${i===age?'now':''}">${a}<small>${AGEYEAR[i]}</small></th>`).join('')+'</tr>';
 const rows=lines.map(([t,label])=>{let prev='';return`<tr><td class="row">${esc(label)}</td>`+AGES.map((_,a)=>{const req=U[t].age||0;if(a<req)return`<td class="lock ${a===age?'now':''}">—</td>`;
  const d=I.UUM&&I.UUM[t]&&a>=4?null:I.gdAt(t,a);let n=d?d.name:(I.UUM[t].names[a]||I.UUM[t].names[4]);if(!d&&a<4)n=I.gdAt(t,a).name;const same=n===prev;prev=n;
  const st=d||I.gdAt(I.UUM[t]?I.UUM[t].base:t,a);return`<td class="${a===age?'now':''}${same?' lock':''}">${same?'·':esc(n)}${same?'':`<small>vida ${Math.round(st.hp)} · ataque ${Math.round(st.atk)}${st.range>1?' · alcance '+st.range:''}</small>`}</td>`}).join('')+'</tr>'}).join('');
 // mejoras por edades: una fila por línea (✓ = investigada)
 const LN={};for(const id in TECH){const t=TECH[id];if(t.line)(LN[t.line]||(LN[t.line]=[])).push(id)}
 const trows=`<tr><th colspan="${AGES.length+1}" style="text-align:left;padding-top:14px">Mejoras por edades</th></tr>`+Object.values(LN).map(ids=>{const t0=TECH[ids[0]];return`<tr><td class="row">${esc(I.bName(t0.at,me))}</td>`+AGES.map((_,a)=>{const id=ids.find(i=>TECH[i].age===a);if(!id)return`<td class="lock ${a===age?'now':''}">·</td>`;const t=TECH[id];return`<td class="${a===age?'now':''}" title="${esc(t.desc)}">${p.tech[id]?'✓ ':''}${esc(t.name)}</td>`}).join('')+'</tr>'}).join('');
 $('treeTab').innerHTML=head+rows+trows;$('tree').hidden=false;treeK='tree';for(const b of $('treeTabs').children)b.classList.toggle('on',b.dataset.k==='tree')}
let treeK='tree';
function showScore(){const me=ME(),meT=G.players[me].team,vis=p=>p.team===meT||G.cfg.reveal==='all'||!!G.replay;
 const rows=G.players.map(p=>{const army=G.ul.filter(e=>!e.dead&&e.owner===p.i&&e.type!=='villager'&&U[e.type].atk>0).length,v=vis(p);
  return`<tr><td class="row"><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${PCOLORS[p.i]};margin-right:6px"></i>${esc(pName(p.i))}</td><td>${CIVS[p.civ].name}${p.ai&&p.pers&&I.PERS[p.pers]?` <span style="opacity:.6">· ${I.PERS[p.pers].name}</span>`:''}</td><td>${p.out?'Derrotado':AGES[p.age]}</td><td>${v?p.pop:'?'}</td><td>${v?army:'?'}</td><td>${I.score(p)}</td><td>${p.stats.killed}</td><td>${p.stats.lost}</td><td>${p.team+1}</td></tr>`}).join('');
 $('treeTab').innerHTML='<tr><th>Jugador</th><th>Civilización</th><th>Edad</th><th>Población</th><th>Ejército</th><th>Puntos</th><th>Bajas causadas</th><th>Bajas sufridas</th><th>Equipo</th></tr>'+rows;
 for(const b of $('treeTabs').children)b.classList.toggle('on',b.dataset.k==='score');treeK='score'}
$('treeTabs').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;sfx('click');if(b.dataset.k==='score')showScore();else showTree()};
$('treeBtn').onclick=()=>{sfx('click');showTree()};$('treeClose').onclick=()=>{sfx('click');$('tree').hidden=true};
$('armyTypes').addEventListener('mousedown',ev=>{const b=ev.target.closest('[data-at]');if(b&&G&&!G.spectate&&!G.replay){ev.stopPropagation();selectArmyType(b.dataset.at,ev.shiftKey)}});
$('menuBtn').onclick=pause;$('idle').onclick=nextIdle;$('idleBig').onclick=()=>{sfx('click');nextIdle()};$('shelterBtn').onclick=()=>{if(!G||G.cfg.spec)return;sfx('click');cmd({c:'shelter'})};$('autoFarm').onclick=()=>{const p=G&&G.players[ME()];if(!p)return;sfx('click');cmd({c:'autofarm',on:!p.autoFarm})};$('armyBtn').onclick=ev=>selectArmy(ev.shiftKey);
$('spd').onclick=()=>{speed=speed===1?1.5:speed===1.5?2:1;$('spd').textContent=speed+'×';if(mp())Net.setSpeed(speed)};

// ---------- bucle
function resize(){dpr=Math.min(2,window.devicePixelRatio||1);ov.width=innerWidth*dpr;ov.height=innerHeight*dpr;R.resize()}
function runTurn(cmds,ticks){for(const [pl,c] of cmds){try{I.exec(pl,c);if(REC)REC.cmds.push([REC.tick,pl,c])}catch(e){console.error('orden',e)}}for(let k=0;k<ticks;k++){I.update(1/30);if(REC)REC.tick++}}
let chain=0,lastLoopT=0,rafOK=true;
let lastDraw=0;
function loop(now,id){if(id!=null&&id!==chain)return;
 // tope de fotogramas (menos calor y batería): en el menú siempre 30; en partida según opciones (60 por defecto)
 {const cap=mode==='menu'?30:(+opts.fpsCap||0);if(cap&&id!=null&&rafOK&&!document.hidden&&now-lastDraw<1000/cap-3){requestAnimationFrame(t=>loop(t,id));return}lastDraw=now}lastLoopT=performance.now();window.__loopN=(window.__loopN||0)+1;const dt=Math.min(document.hidden||!rafOK?.15:.05,Math.max(0,(now-last)/1000));last=now;
 try{
  if(G){
   if(menuArt()){}else if(mode==='menu'){I.update(dt);G.vis.fill(1);G.exp.fill(1);G.ev.length=0;menuA+=dt*.02;R.centerOn(MW/2+Math.cos(menuA)*MW*.1,MH/2+Math.sin(menuA)*MH*.1);R.view.yaw=Math.PI/4+menuA*.6}
   else if(mp()){if(!G.over)Net.pump(dt,runTurn)}
   else if(!paused&&!G.over&&!cine){simAcc+=dt*speed;let n=0;const lim=G.replay?40:16;while(simAcc>=1/30&&n<lim){if(G.replay)replayCmds();I.update(1/30);if(REC)REC.tick++;simAcc-=1/30;n++}if(n>=lim)simAcc=0}
   if(mode==='play'){handleEvents();if(cine)cineTick(dt);else if(!paused||mp())camKeys(dt);
    if(bm&&$('pause').hidden)R.setGhost(bm,ghostTiles());else R.setGhost(null)}
  }
  if(!document.hidden&&mode!=='menu'){R.render(dt,G);drawOverlay()}
  if(mode==='play'){uiT-=dt;if(uiT<=0){uiT=.12;refreshUI();touchTick();tutCheck();consejoTick()}achT-=dt;if(achT<=0){achT=4;achTick()}scnT-=dt;if(scnT<=0){scnT=.5;drawScn();if(G.replay&&$('rpT'))$('rpT').textContent=fmtT(G.replay.tick/30)+' / '+fmtT(G.replay.len/30)}if(!mp()&&!G.over&&!G.replay&&G.t-(G.autoT||0)>=60){G.autoT=G.t;autoSave()}miniT-=dt;if(miniT<=0){miniT=.2;drawMini()}terT-=dt;if(terT<=0){terT=3;miniTerrain()}
   ambT-=dt;if(ambT<=0&&(!paused||mp())){ambT=.3+Math.random()*.25;ambient()}}
  if(mode==='play'&&!paused&&!document.hidden&&window.Informe)Informe.cuadro(dt,()=>({t:Math.round(G.t),unidades:G.ul.length,edificios:G.bl.length,dibujos:R.info().calls,triangulos:R.info().triangles}));
  fpsN++;fpsT+=dt;if(fpsT>=.5){if(opts.fps)$('fps').textContent=Math.round(fpsN/fpsT)+' fps';fpsN=0;fpsT=0}
 }catch(err){console.error(err&&err.stack||err);if(!window.__imperr){window.__imperr=1;toast('Error: '+err.message,true)}}
 const c=chain;if(document.hidden||!rafOK){if(!nativeT||performance.now()-nativeT>500)setTimeout(()=>loop(performance.now(),c),15)}else requestAnimationFrame(t=>loop(t,c))}
let nativeT=0;window.__nativeTick=()=>{nativeT=performance.now();if(document.hidden||!rafOK){if(performance.now()-lastLoopT>20)loop(performance.now())}};
// si la ventana queda tapada, WebKit deja de dar fotogramas: la simulación sigue con temporizadores
setInterval(()=>{if(performance.now()-lastLoopT>300){rafOK=false;chain++;loop(performance.now(),chain)}if(!rafOK)requestAnimationFrame(()=>{if(!rafOK){rafOK=true;chain++;requestAnimationFrame(t=>loop(t,chain))}})},400);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)last=performance.now()});
async function boot(){R.init(cv);R.onThunder=()=>{if(mode==='play')setTimeout(()=>sfx('thunder',.9),300+Math.random()*900)};resize();window.addEventListener('resize',resize);
 try{const o=JSON.parse(await Store.read('options')||'null');if(o){const k=Object.assign(JSON.parse(JSON.stringify(DEFKEYS)),o.keys||{});Object.assign(opts,o);opts.keys=k;if(!Array.isArray(k.grid)||k.grid.length!==15)k.grid=DEFKEYS.grid.slice();if(o.jugado===undefined)opts.jugado=true}}catch(e){}
  setTimeout(buscaVersion,2500);
 try{campDone=JSON.parse(await Store.read('campaign')||'null')||{}}catch(e){}
 try{if(LG)LG.load(JSON.parse(await Store.read('perfil')||'null'))}catch(e){}
 try{cq=JSON.parse(await Store.read('conquest')||'null')||null}catch(e){cq=null}
 try{const s=JSON.parse(await Store.read('setup')||'null');if(s)for(const k in cfg)if(s[k]!=null&&(k!=='map'||MAPS[s[k]]))cfg[k]=s[k]}catch(e){}
 if(ED)await ED.init({Store,sfx,esc,toast:(t,b)=>{const m=$('edMsg');m.textContent=t;m.className=b?'bad':'';m.hidden=false;clearTimeout(m._t);m._t=setTimeout(()=>{m.hidden=true},2600);if(b)sfx('err')},R,play:c=>{$('menu').hidden=true;startGame(c);if(c.scnd)startCine(c.scnd)},back:()=>{showMenu()},changed:()=>{if(marks.map){mineList();descs()}}});
 if(LN)LN.start(opts.lang,TACT);applyOpts();
 if(window.ImperiaArt&&ImperiaArt.listo)await ImperiaArt.listo();
 setupMenu();
 for(const t in U)R.icon('u:'+t);for(const t in B)R.icon('b:'+t);for(const t in RDEF)R.icon('r:'+t);R.icon('r:relic');for(const t in TECH)R.icon('t:'+t);
 ['f_box','f_line','f_column','f_wedge','f_spread','stop','amove','patrol','explore','age1','age2','age3','age4','age5','age6','age7','age8','del','page0','page1','page2','upwall','st0','st1','st2','ungar','bell','unload','buy_food','buy_wood','buy_stone','sell_food','sell_wood','sell_stone'].forEach(t=>R.icon('x:'+t));
 showMenu();last=performance.now();requestAnimationFrame(t=>loop(t,chain));
 setTimeout(()=>{const l=$('loading');l.style.opacity=0;setTimeout(()=>l.remove(),700)},350)}
$('powers').onclick=ev=>{const b=ev.target.closest('[data-k]');if(!b||mp()&&G.cfg.spec)return;const k=b.dataset.k,p=G.players[ME()],W=I.POWERS[k];
 if(((p.pw||{})[k]||0)>G.t){toast(W.name+': todavía recargando',true);sfx('err');return}if(!I.canAfford(p,W.cost)){toast('Necesitas '+W.cost.gold+' de oro',true);sfx('err');return}
 pwmode=pwmode===k?null:k;document.body.classList.toggle('targeting',!!pwmode);if(pwmode)toast(W.name+': haz clic en el objetivo');sfx('click');drawPowers(true)};
window.__imperia={showMenu,showCamp,showConq,showTree,showAch,showScore,refreshUI,get G(){return G},start:startGame,R,setSel:ids=>setSel(ids),get mode(){return mode},save:saveSlot,load:loadSlot,cmd,Net,opts};
boot();
})();
