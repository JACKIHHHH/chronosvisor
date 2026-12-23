// Juega con el dedo: menús, tutorial, muro, cuadro, grupos, cámara, editor y vertical
module.exports=async({p,X,shot,tap,tapEl,el,S,ok})=>{
 const at=(f,a)=>X(([f,a])=>{const I=window.Imperia,R=__imperia.R,G=__imperia.G,e=(new Function('I','G','a','return '+f))(I,G,a);if(!e)return null;const q=R.project(e.x/32,(e.kind==='unit'?.5:.3)+R.hAt(e.x/32,e.y/32),e.y/32);return[q.x??q[0],q.y??q[1],e.id]},[f,a]);
 const st=()=>X(()=>({m:__imperia.mode,n:[...document.querySelectorAll('#cmds .cb')].length,sel:document.querySelector('.info')?.innerText.slice(0,60),step:document.getElementById('tutStep').textContent}));
 const cam=(x,y)=>X(([x,y])=>__imperia.R.centerOn(x,y),[x,y]);
 const inside=async s=>X(s=>{const o=[];for(const e of document.querySelectorAll(s)){if(e.hidden||!e.getClientRects().length)continue;const r=e.getBoundingClientRect();if(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1)o.push((e.id||e.className)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round))}return o},s);
 const over=(a,b)=>X(([a,b])=>{const A=document.querySelector(a),B=document.querySelector(b);if(!A||!B||!A.getClientRects().length||!B.getClientRects().length)return false;const r=A.getBoundingClientRect(),q=B.getBoundingClientRect();return r.left<q.right-1&&r.right>q.left+1&&r.top<q.bottom-1&&r.bottom>q.top+1},[a,b]);
 await shot('01-menu');ok(await X(()=>document.body.classList.contains('touch')),'detecta pantalla táctil');
 await tapEl('[data-go=how]');await S(500);await shot('02-controles');await X(()=>__imperia.showMenu());await S(400);
 await tapEl('[data-go=play]');await S(600);await shot('03-ajustes');ok(!(await inside('#mSetup .btn')).length,'ajustes caben');await X(()=>__imperia.showMenu());await S(300);
 await tapEl('[data-go=tut]');await p.waitForFunction(()=>__imperia.mode==='play');await S(2500);await shot('04-tutorial');
 let q=await at("G.bl.find(e=>e.owner===0&&e.type==='tc')");await tap(q[0],q[1]);await S(400);let s=await st();ok(/centro urbano/i.test(s.sel),'un toque selecciona el centro: '+s.sel);await shot('05-centro');
 // ficha con pulsación larga y entrenar
 const f0=await X(()=>__imperia.G.bl.find(e=>e.owner===0&&e.type==='tc').q.length);
 await tapEl('#cmds .cb');await S(500);ok(await X(()=>__imperia.G.bl.find(e=>e.owner===0&&e.type==='tc').q.length)>f0,'el botón entrena un aldeano');
 const [bx,by]=await el('#cmds .cb');await X(([x,y])=>{const b=document.elementFromPoint(x,y).closest('.cb');window.__b=b;__t(b,[['touchstart',[[x,y]]]])},[bx,by]);await S(500);ok(await X(()=>!document.getElementById('tip').hidden&&!!document.querySelector('#tip .tt')),'pulsación larga: ficha con opciones');await shot('06-ficha');await X(()=>__t(__b,[['touchend',[]]]));
 await tapEl('#tip [data-tx=alt]');await S(300);ok(await X(()=>document.getElementById('tip').hidden),'producción continua elegida');await X(()=>{const t=__imperia.G.bl.find(e=>e.owner===0&&e.type==='tc');window.__rep=t.rep||t.auto});
 // aldeano a las bayas
 const vil="G.ul.filter(e=>e.owner===0&&e.type==='villager'&&!e.dead)";
 q=await at(vil+"[0]");await tap(q[0],q[1]);await S(300);s=await st();ok(/aldean/i.test(s.sel),'un toque selecciona un aldeano: '+s.sel);
 const id=await X(()=>__imperia.G.ul.find(e=>e.owner===0&&e.type==='villager').id);
 q=await at("G.rl.filter(r=>!r.dead&&(r.rt==='food'||I.RT&&I.RT[r.type]==='food'||/berr|bush/.test(r.type))).sort((x,y)=>{const t=G.bl.find(e=>e.owner===0&&e.type==='tc');return Math.hypot(x.x-t.x,x.y-t.y)-Math.hypot(y.x-t.x,y.y-t.y)})[0]");
 if(q){const v=await X(()=>[__imperia.R.view.tx,__imperia.R.view.tz]);if(q[0]<20||q[0]>1170||q[1]<80||q[1]>560){await X(i=>{const e=__imperia.G.ents.get(i);__imperia.R.centerOn(e.x/32,e.y/32)},q[2]);await S(300);q=await at("G.ents.get(a)",q[2])}await tap(q[0],q[1]);await S(500);ok(await X(()=>__imperia.G.ul.some(e=>e.owner===0&&e.o&&e.o.t==='gather'&&e.o.rt==='food')),'tocar las bayas da la orden de recolectar')}else ok(false,'no encuentra bayas');
 // cámara: un dedo mueve, dos amplían
 const v0=await X(()=>({...__imperia.R.view}));await X(()=>__t('#c3d',[['touchstart',[[600,350]]],['touchmove',[[560,330]]],['touchmove',[[480,300]]],['touchend',[]]]));await S(200);const v1=await X(()=>({...__imperia.R.view}));ok(Math.hypot(v1.tx-v0.tx,v1.tz-v0.tz)>1,'un dedo mueve el mapa');
 await X(()=>__t('#c3d',[['touchstart',[[500,350],[700,350]]],['touchmove',[[450,350],[750,350]]],['touchmove',[[400,350],[800,350]]],['touchend',[[400,350]]],['touchend',[]]]));await S(200);const v2=await X(()=>({...__imperia.R.view}));ok(v2.tdist<v1.tdist*.7,'pellizcar amplía '+v1.tdist.toFixed(0)+'→'+v2.tdist.toFixed(0));
 await X(()=>{const P=[];for(let i=0;i<=8;i++){const a=i*.09;P.push(['touchmove',[[600-150*Math.cos(a),350-150*Math.sin(a)],[600+150*Math.cos(a),350+150*Math.sin(a)]]])}__t('#c3d',[['touchstart',P[0][1]],...P,['touchend',[]]])});await S(200);const v3=await X(()=>({...__imperia.R.view}));ok(Math.abs(v3.yaw-v2.yaw)>.3,'girar con dos dedos');await X(v=>{__imperia.R.view.yaw=v.yaw;__imperia.R.view.tdist=v.tdist},v0);
 // construir casa
 await X(()=>{const G=__imperia.G,t=G.bl.find(e=>e.owner===0&&e.type==='tc');for(const k in G.players[0].res)G.players[0].res[k]=3000;__imperia.R.centerOn(t.x/32,t.y/32);const v=G.ul.filter(e=>e.owner===0&&e.type==='villager');__imperia.setSel([v[1].id])});await S(500);
 await tapEl('#cmds .cb');await S(400);ok(await X(()=>[...document.querySelectorAll('#tbar button')].some(b=>/Construir/.test(b.textContent))),'aparece «Construir aquí»');
 let done=false;for(const [x,y] of [[600,330],[420,300],[780,300],[350,420],[820,440],[600,200]]){await X(([x,y])=>__t('#c3d',[['touchstart',[[x,y]]],['touchmove',[[x+30,y]]],['touchend',[]]]),[x,y]);await S(200);if(!done)await shot('07-casa');await tapEl('#tbar [data-k=ok]');await S(400);if(await X(()=>__imperia.G.list.some(e=>e.owner===0&&e.type==='house')&&!document.querySelector('#tbar [data-k=ok]'))){done=true;break}await X(([x,y])=>__t('#c3d',[['touchstart',[[x,y]]],['touchmove',[[x+60,y+20]]],['touchend',[]]]),[x,y])}ok(done,'casa colocada con el dedo');
 // muro arrastrando
 const wi=await X(()=>{const b=[...document.querySelectorAll('#cmds .cb')];return b.findIndex(x=>/palisade/.test(x.innerHTML+x.dataset.id+x.title))});
 await X(i=>{const b=document.querySelectorAll('#cmds .cb');(b[i>=0?i:7]).click()},wi);await S(300);await X(()=>__t('#c3d',[['touchstart',[[380,470]]],['touchmove',[[500,480]]],['touchmove',[[760,490]]]]));await S(200);await shot('08-muro');await X(()=>__t('#c3d',[['touchend',[]]]));await S(400);const pn=await X(()=>__imperia.G.bl.filter(e=>e.owner===0&&e.type==='palisade').length);ok(pn>=4,'muro trazado con el dedo: '+pn);
 // cuadro + grupo + orden
 await X(()=>{const G=__imperia.G,D=Imperia._dbg,t=G.bl.find(e=>e.owner===0&&e.type==='tc');for(let i=0;i<10;i++)D.mkUnit('militia',0,t.x+(i%5-2)*34,t.y+150+(i/5|0)*34);__imperia.setSel([]);__imperia.R.centerOn(t.x/32,t.y/32+3)});await S(500);
 await tapEl('#tbar [data-k=box]');await X(()=>__t('#c3d',[['touchstart',[[250,160]]],['touchmove',[[500,300]]],['touchmove',[[950,560]]]]));await S(150);await shot('09-cuadro');await X(()=>__t('#c3d',[['touchend',[]]]));await S(400);s=await st();ok(/\d|hombres|armas/i.test(s.sel),'cuadro selecciona: '+s.sel.replace(/\n/g,' '));await tapEl('#tbar [data-k=grp]');await S(300);ok(await X(()=>!document.getElementById('groups').hidden),'grupo creado');await shot('10-grupo');
 const m0=await X(()=>__imperia.G.ul.filter(e=>e.owner===0&&e.type==='militia'&&e.o.t!=='idle').length);await tap(600,250);await S(400);ok(await X(()=>__imperia.G.ul.filter(e=>e.owner===0&&e.type==='militia'&&e.o&&e.o.t!=='idle').length)>m0,'un toque en el suelo mueve la tropa');
 await tapEl('#tbar [data-k=no]');await S(300);
 // pulsación larga y arrastre
 await X(()=>__t('#c3d',[['touchstart',[[250,160]]]]));await S(480);await X(()=>__t('#c3d',[['touchmove',[[600,400]]],['touchmove',[[950,560]]],['touchend',[]]]));await S(300);ok(await X(()=>!!document.querySelector('#tbar [data-k=grp]')),'mantener y arrastrar abre el cuadro');
 // minimapa
 const mm=await el('#mini');const c0=await X(()=>__imperia.R.view.tx+','+__imperia.R.view.tz);await X(([x,y])=>__t('#mini',[['touchstart',[[x,y]]],['touchend',[]]]),mm);await S(200);ok(c0!==await X(()=>__imperia.R.view.tx+','+__imperia.R.view.tz),'el minimapa mueve la cámara');
 const fuera=await inside('.top,.bottom>*,#tbar button,#quick>*,#groups');ok(!fuera.length,'interfaz dentro de la pantalla '+fuera.join(';'));
 for(const [a,b] of [['#tbar','.cmdp'],['#tbar','.info'],['#tbar','#quick'],['#groups','#tbar'],['#quick','.minip'],['#tut','#tbar']])ok(!await over(a,b),a+' no pisa '+b);
 // vertical
 await X(()=>{const t=__imperia.G.bl.find(e=>e.owner===0&&e.type==='tc');__imperia.R.centerOn(t.x/32,t.y/32)});
 await p.setViewportSize({width:834,height:1194});await S(900);await shot('11-vertical');const fv=await inside('.top,.top>*,.bottom>*,#tbar button,#quick>*,#groups');ok(!fv.length,'vertical dentro de la pantalla '+fv.join(';'));for(const [a,b] of [['#tbar','.cmdp'],['#tbar','#quick'],['#groups','#tbar'],['.minip','.cmdp']])ok(!await over(a,b),'vertical: '+a+' no pisa '+b);
 await p.setViewportSize({width:1133,height:744});await S(700);await shot('12-mini');const fm=await inside('.top,.top>*,.bottom>*,#tbar button,#quick>*');ok(!fm.length,'iPad mini dentro '+fm.join(';'));
 await p.setViewportSize({width:1194,height:834});await S(400);
 // fps y guardado
 await X(()=>__imperia.save('A',true));await S(600);const fps=await X(()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;if(performance.now()-t>3000)r(n/3);else requestAnimationFrame(f)};requestAnimationFrame(f)}));console.log('  fps',fps.toFixed(0));
 await X(()=>__imperia.showMenu());await S(700);ok(await X(()=>!document.getElementById('mCont').hidden),'«Continuar» encuentra la partida guardada');
 await tapEl('[data-go=edit]');await S(800);await tapEl('#editor .btn.pri').catch(()=>{});await S(900);await shot('13-editor');await X(()=>__imperia.showMenu());await S(300);await tapEl('[data-go=camp]');await S(500);await shot('14-campana');await X(()=>__imperia.showMenu());await tapEl('[data-go=opt]').catch(()=>{});await S(500);await shot('15-opciones');
};
