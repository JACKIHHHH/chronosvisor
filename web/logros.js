// Chronosvisor 8.0 — perfil del jugador y logros. Solo datos y cuentas (sin DOM ni simulación): la interfaz está en ui.js.
(function(root){'use strict';
const S=(id,ico,name,desc,f)=>({id,ico,name,desc,f});
// f(c) → verdadero cuando se cumple. c = {p: jugador, G, t: perfil acumulado, win, how, end, n(tipo): unidades, b(tipo): edificios, U, B, ages}
const L=[
 S('primera','★','Primeros pasos','Gana tu primera partida.',c=>c.end&&c.win),
 S('castillos','♜','Señor del castillo','Construye un castillo.',c=>c.b('castle')>=1),
 S('polvora','✹','Pólvora','Llega a la Edad Imperial.',c=>c.p.age>=3),
 S('vapor','⚙','A todo vapor','Llega a la Edad Industrial.',c=>c.p.age>=4),
 S('futuro','◈','Año 2100','Alcanza la Edad del Futuro empezando antes de la Industrial.',c=>c.p.age>=8&&(+c.G.cfg.startAge||0)<4),
 S('aldea','⌂','Gran ciudad','Ten 60 aldeanos a la vez.',c=>c.n('villager')>=60),
 S('ejercito','⚔','Marea humana','Reúne un ejército de 100 unidades.',c=>c.army>=100),
 S('veterano','❖','Leyenda viva','Lleva a una unidad al rango máximo de veteranía.',c=>c.G.ul.some(u=>!u.dead&&u.owner===c.p.i&&(u.vet||0)>=3)),
 S('marina','⚓','Dueño del mar','Ten 12 barcos de guerra a la vez.',c=>c.navy>=12),
 S('portaaviones','✈','Base flotante','Bota un portaaviones.',c=>c.n('carrier')>=1),
 S('aire','✦','As del aire','Ten 10 aviones de combate a la vez.',c=>c.n('fighter')+c.n('bomber')>=10),
 S('conversor','✚','Buenas palabras','Convierte a 10 enemigos en una partida.',c=>(c.p.stats.converted||0)>=10),
 S('sabio','✎','Biblioteca de Alejandría','Investiga 60 mejoras en una partida.',c=>Object.keys(c.p.tech).length>=60),
 S('mercader','◎','Ruta de la seda','Ten 10 carretas comerciales a la vez.',c=>c.n('trade')>=10),
 S('maravilla','▲','Maravilla del mundo','Gana por maravilla.',c=>c.end&&c.win&&c.how==='wonder'),
 S('reliquias','♰','Guardián de reliquias','Gana por reliquias.',c=>c.end&&c.win&&c.how==='relics'),
 S('colina','⚑','Rey de la colina','Gana una partida en el modo Rey de la colina.',c=>c.end&&c.win&&c.how==='hill'),
 S('oleada10','◐','Resistencia','Supera la oleada 10 en Supervivencia.',c=>!!c.G.surv&&(c.G.surv.n>10||(c.G.surv.n===10&&c.G.surv.paid))),
 S('oleada25','●','Inexpugnable','Supera las 25 oleadas de Supervivencia.',c=>c.end&&c.win&&c.how==='survival'),
 S('rayo','⚡','Guerra relámpago','Gana a la IA normal o superior en menos de 20 minutos.',c=>c.end&&c.win&&!c.G.cfg.scn&&!c.G.surv&&c.G.cfg.diff!=='easy'&&c.G.t<1200),
 S('dificil','☠','Contra todo pronóstico','Vence a la IA en Muy difícil.',c=>c.end&&c.win&&!c.G.cfg.scn&&c.G.cfg.diff==='expert'),
 S('solo','✪','Uno contra todos','Gana contra tres o más rivales sin aliados.',c=>c.end&&c.win&&!c.G.surv&&c.G.players.length>=4&&c.G.players.filter(q=>q.team===c.p.team).length===1),
 S('civs','❂','Hombre de mundo','Gana con las ocho civilizaciones.',c=>Object.keys(c.t.civ).filter(k=>c.t.civ[k]>0).length>=8),
 S('mil','✺','Señor de la guerra','Abate a 1.000 enemigos en total.',c=>c.t.killed>=1000)
];
const blank=()=>({v:1,games:0,wins:0,time:0,killed:0,lost:0,razed:0,built:0,trained:0,gathered:0,civ:{},maxAge:0,surv:0,done:{}});
let P=blank();
function load(o){P=Object.assign(blank(),o||{});P.civ=P.civ||{};P.done=P.done||{};return P}
function ctx(G,me,end,win,how,I){const p=G.players[me],cn={},cb={};let army=0,navy=0;
 for(const u of G.ul)if(!u.dead&&u.owner===me){cn[u.type]=(cn[u.type]||0)+1;if(I.U[u.type].atk>0&&u.type!=='villager'){army++;if(I.U[u.type].naval)navy++}}
 for(const b of G.bl)if(!b.dead&&b.owner===me&&b.bp>=1)cb[b.type]=(cb[b.type]||0)+1;
 return{p,G,t:P,win:!!win,how,end:!!end,army,navy,n:k=>cn[k]||0,b:k=>cb[k]||0}}
// comprueba los logros pendientes; devuelve los recién conseguidos
function check(G,me,I,end,win,how){const c=ctx(G,me,end,win,how,I),out=[];for(const l of L){if(P.done[l.id])continue;let ok=false;try{ok=!!l.f(c)}catch(e){}if(ok){P.done[l.id]=new Date().toISOString().slice(0,10);out.push(l)}}return out}
// suma la partida terminada al perfil (una sola vez por partida)
function finish(G,me,I,win,how){const p=G.players[me],s=p.stats;P.games++;if(win){P.wins++;P.civ[p.civ]=(P.civ[p.civ]||0)+1}P.time+=Math.round(G.t);P.killed+=s.killed;P.lost+=s.lost;P.razed+=s.razed;P.built+=s.built;P.trained+=s.trained;P.gathered+=Math.round(s.gathered);P.maxAge=Math.max(P.maxAge,p.age);
 if(G.surv)P.surv=Math.max(P.surv,win?G.surv.n:Math.max(0,G.surv.n-(G.surv.paid?0:1)));return check(G,me,I,true,win,how)}
root.CHRONO_LOGROS={L,load,check,finish,get P(){return P},blank};
})(typeof window!=='undefined'?window:globalThis);
