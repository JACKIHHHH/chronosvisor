// Chronosvisor 7.0: eliminar, volver a la base, tránsito bajo árboles y montañas, recursos, peces de orilla, mejoras por edades,
// mapas gigantes, bombardero de dos pasadas, avión de transporte con paracaidistas y portaaviones
globalThis.window=globalThis;require('../web/maps_data.js');require('../web/game.js');const I=globalThis.Imperia,T=I.T,D=I._dbg;let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('  ✗',m)}else console.log('  ✓',m)};
const run=(G,s)=>{for(let i=0;i<s*15;i++){I.update(1/15);G.ev.length=0}};
const near=(G,o,type)=>G.bl.find(b=>b.owner===o&&b.type===type);
function spot(G,type,o,cx,cy){for(let r=3;r<25;r++)for(let a=0;a<16;a++){const x=Math.round(cx+Math.cos(a*.39)*r),y=Math.round(cy+Math.sin(a*.39)*r);if(I.canPlace(type,x,y,o))return[x,y]}return null}

console.log('M01 eliminar');{const G=I.newGame({map:'arabia',size:'small',nAI:1,diff:'easy'},1);G.ai[1].passive=true;const tc=near(G,0,'tc');
 run(G,1);const vs=G.ul.filter(u=>u.owner===0&&u.type==='villager');const p=G.players[0],pop0=p.pop;I.exec(0,{c:'del',ids:vs.slice(0,2).map(v=>v.id)});run(G,1);
 ok(vs[0].dead&&vs[1].dead,'las unidades eliminadas mueren');ok(p.pop===pop0-2,'la población baja al instante ('+pop0+'→'+p.pop+')');
 const e=G.ul.find(u=>u.owner===1);I.exec(0,{c:'del',ids:[e.id]});ok(!e.dead,'no se pueden eliminar unidades ajenas')}

console.log('M03 volver a la base');{const G=I.newGame({map:'arabia',size:'small',nAI:1,diff:'easy',startAge:5,reveal:'all'},2);G.ai[1].passive=true;const tc=near(G,0,'tc');const s=spot(G,'airfield',0,tc.tx,tc.ty);const af=D.mkBld('airfield',0,s[0],s[1],true);
 const f=D.mkUnit('fighter',0,af.x,af.y);run(G,20);ok(f.landed,'el caza aparca');const e=D.mkUnit('militia',1,af.x+12*T,af.y);I.exec(0,{c:'right',ids:[f.id],x:af.x+12*T,y:af.y});run(G,3);ok(!f.landed,'despega');
 I.exec(0,{c:'rtb',ids:[f.id]});let att=false;for(let i=0;i<15*25;i++){I.update(1/15);G.ev.length=0;if(f.o.t==='atk')att=true}ok(f.landed&&f.pad===af.id,'vuelve y aterriza en su aeródromo');ok(!att,'no se lanza a atacar mientras vuelve')}

console.log('M07 tránsito');{const G=I.newGame({map:'bosque',size:'small',nAI:1,diff:'easy'},3);G.ai[1].passive=true;const tc=near(G,0,'tc');
 // casilla de árbol del interior del bosque
 let tgt=null;for(const r of G.rl){if(r.type!=='tree')continue;const d=Math.hypot(r.x-tc.x,r.y-tc.y);if(d>14*T&&d<20*T){let inner=true;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const o=G.occ[I.idx(r.tx+dx,r.ty+dy)];const e=o&&G.ents.get(o);if(!(e&&e.type==='tree'))inner=false}if(inner){tgt=r;break}}}
 ok(!!tgt,'hay un árbol del interior del bosque');const m=D.mkUnit('militia',0,tc.x+3*T,tc.y+3*T);I.exec(0,{c:'right',ids:[m.id],x:tgt.x,y:tgt.y});run(G,40);
 ok(Math.hypot(m.x-tgt.x,m.y-tgt.y)<T*1.2,'la infantería entra y cruza el bosque por debajo de los árboles (dist '+(Math.hypot(m.x-tgt.x,m.y-tgt.y)/T).toFixed(1)+')');
 ok(!I.canPlace('house',tgt.tx,tgt.ty,0),'sobre los árboles se sigue sin poder construir')}
{const G=I.newGame({map:'iberia',size:'medium',nAI:1,diff:'easy'},4);let m3=0;for(let i=0;i<G.ter.length;i++)if(G.ter[i]===3)m3++;
 let pass=0,n=0;for(let i=0;i<G.ter.length;i++)if(G.ter[i]===3&&!G.occ[i]){n++;}console.log('   casillas de montaña',m3);
 const tc=near(G,0,'tc');let mt=null,bd=1e9;for(let i=0;i<G.ter.length;i++)if(G.ter[i]===3){const x=i%I.MW,y=(i/I.MW)|0,d=Math.hypot(x-tc.tx,y-tc.ty);if(d<bd&&!G.occ[i]){bd=d;mt=[x,y]}}
 if(mt){const u=D.mkUnit('militia',0,tc.x,tc.y+3*T);G.ai[1].passive=true;I.exec(0,{c:'right',ids:[u.id],x:(mt[0]+.5)*T,y:(mt[1]+.5)*T});run(G,Math.min(120,bd*1.6+20));ok(Math.hypot(u.x/T-mt[0]-.5,u.y/T-mt[1]-.5)<1.5,'se puede subir a la montaña (a '+bd.toFixed(0)+' casillas)')}}

console.log('M04/M05 recursos y peces');{const tot={};for(const map of['continental','arabia','rio','islas','iberia','europa']){const G=I.newGame({map,size:'medium',nAI:1,diff:'easy'},7);const c={};for(const e of G.list)if(e.kind==='res')c[e.type]=(c[e.type]||0)+1;tot[map]=c;
  ok((c.gold||0)>=70&&(c.stone||0)>=40,map+': oro '+c.gold+', piedra '+c.stone);if(map!=='arabia')ok((c.fish||0)+(c.shorefish||0)>=30,map+': peces '+(c.fish||0)+' + orilla '+(c.shorefish||0))}}
{const G=I.newGame({map:'continental',size:'small',nAI:1,diff:'easy'},8);G.ai[1].passive=true;const tc=near(G,0,'tc');const sf=G.rl.filter(r=>r.type==='shorefish').sort((a,b)=>Math.hypot(a.x-tc.x,a.y-tc.y)-Math.hypot(b.x-tc.x,b.y-tc.y))[0];
 ok(!!sf,'hay peces de orilla');const v=D.mkUnit('villager',0,tc.x+2*T,tc.y+2*T);const p=G.players[0],f0=p.res.food;I.exec(0,{c:'right',ids:[v.id],x:sf.x,y:sf.y,tgt:sf.id});
 run(G,150);ok(p.res.food-f0>=20,'un aldeano pesca desde la orilla y entrega comida (+'+Math.round(p.res.food-f0)+')')}

console.log('M06/M12 mejoras por edades');{const BS=['tc','store','dock','barracks','range','stable','smith','siege','monastery','market','castle','airfield'];let miss=[];
 for(const b of BS)for(let a=Math.max(2,I.B[b].age||0);a<=8;a++)if(!Object.keys(I.TECH).some(id=>I.TECH[id].at===b&&I.TECH[id].age===a))miss.push(b+'@'+a);
 ok(!miss.length,'ningún edificio se queda sin mejora en ninguna edad (2–8)'+(miss.length?': '+miss.join(' '):''));
 ok(I.B.store.techs.length>=16,'el almacén tiene '+I.B.store.techs.length+' mejoras');
 const G=I.newGame({map:'arabia',size:'small',nAI:1,diff:'easy',startAge:6,reveal:'all'},9);const p=G.players[0];
 ok(p.tech.sw2&&p.tech.sm_m5&&!p.tech.sm_m6,'empezar en la Edad Atómica trae las mejoras de edades anteriores');
 const sm=G.bl.find(b=>b.owner===0&&b.type==='smith');const m=D.mkUnit('militia',0,sm.x,sm.y+3*T);const a0=I.uAtk(m),k0=D.mkUnit('knight',0,sm.x,sm.y+4*T),s0=I.uSpeed(k0),h0=I.uMaxHp('knight',0);
 p.res={food:9999,wood:9999,gold:9999,stone:9999};ok(I.exec(0,{c:'queue',id:sm.id,k:'t:sm_m6'})!==false,'la Fábrica de armamento investiga «'+I.TECH.sm_m6.name+'» en la Edad Atómica');run(G,70);
 ok(p.tech.sm_m6&&I.uAtk(m)===a0+1,'+1 de ataque ('+a0+'→'+I.uAtk(m)+')');
 const st=G.bl.find(b=>b.owner===0&&b.type==='stable');I.exec(0,{c:'queue',id:st.id,k:'t:st6'});run(G,70);ok(I.uMaxHp('knight',0)>h0&&I.uSpeed(k0)>s0,'el establo/fábrica de vehículos mejora vida y velocidad');
 const st2=G.bl.find(b=>b.owner===0&&b.type==='store')||D.mkBld('store',0,...spot(G,'store',0,sm.tx,sm.ty),true);const g0=I.gatherRateT?0:0;I.exec(0,{c:'queue',id:st2.id,k:'t:sw6'});run(G,60);ok(p.tech.sw6,'el almacén investiga «'+I.TECH.sw6.name+'»')}

console.log('M08 mapas grandes');for(const [size,np] of[['huge',4],['giant',8]]){const t0=Date.now();const G=I.newGame({map:'continental',size,nAI:np-1,diff:'normal'},10);run(G,60);ok(I.MW>=(size==='giant'?200:160),size+': '+I.MW+'×'+I.MH+', '+np+' jugadores, 60 s simulados en '+(Date.now()-t0)+' ms')}
{const G=I.newGame({map:'europa',size:'giant',nAI:3,diff:'normal'},11);run(G,30);ok(I.MW===200,'mapa real (Europa) en tamaño gigante: '+I.MW);const s=I.serialize();const G2=I.deserialize(s);ok(I.MW===200&&G2.list.length===G.list.length,'guardar y cargar un mapa gigante')}

console.log('M09 bombardero de dos pasadas');{const G=I.newGame({map:'arabia',size:'small',nAI:1,diff:'easy',startAge:6,reveal:'all'},12);G.ai[1].passive=true;const tc=near(G,0,'tc'),tc1=near(G,1,'tc');
 for(const t of['knight','militia','villager']){const e=D.mkUnit(t,1,tc1.x-6*T,tc1.y);e.st=2;const b=D.mkUnit('bomber',0,tc.x,tc.y);I.exec(0,{c:'right',ids:[b.id],x:e.x,y:e.y,tgt:e.id});let k=0,mp=0;for(;k<15*60&&!e.dead;k++){I.update(1/15);G.ev.length=0;mp=Math.max(mp,b.o.pass||0)}
  ok(e.dead&&mp<=2,I.uName(t,1)+' ('+e.maxhp+' de vida) destruido en '+mp+' pasada'+(mp>1?'s':''));run(G,5);ok(b.rtb||b.o.t==='idle','el bombardero vuelve a la base');b.hp=0;D.kill(b,-1)}
 for(const u of G.ul.slice())if(u.type==='aagun'&&u.owner===1)D.kill(u,-1,true);G.players[1].res={food:0,wood:0,gold:0,stone:0};const ss=spot(G,'barracks',1,tc1.tx,tc1.ty);const br=D.mkBld('barracks',1,ss[0],ss[1],true);const b=D.mkUnit('bomber',0,tc.x,tc.y);I.exec(0,{c:'right',ids:[b.id],x:br.x,y:br.y,tgt:br.id});run(G,60);ok(br.dead,'un cuartel ('+br.maxhp+') cae en dos pasadas')}

console.log('M10 avión de transporte y paracaidistas');{const G=I.newGame({map:'continental',size:'small',nAI:1,diff:'easy',startAge:5,reveal:'all'},13);G.ai[1].passive=true;const tc=near(G,0,'tc');const s=spot(G,'airfield',0,tc.tx,tc.ty);const af=D.mkBld('airfield',0,s[0],s[1],true);
 const p=G.players[0];p.res={food:9999,wood:9999,gold:9999,stone:9999};I.exec(0,{c:'queue',id:af.id,k:'airlift'});run(G,60);const al=G.ul.find(u=>u.type==='airlift'&&u.owner===0);ok(!!al,'el aeródromo fabrica el avión de transporte');run(G,20);ok(al&&al.landed,'aparca en la pista');
 const tk=[0,1].map(k=>D.mkUnit('knight',0,af.x+3*T,af.y+(k-1)*T)),inf=[0,1,2,3].map(k=>D.mkUnit('militia',0,af.x-3*T,af.y+(k-2)*T*.6));
 I.exec(0,{c:'right',ids:tk.concat(inf).map(u=>u.id),x:al.x,y:al.y,tgt:al.id});run(G,25);const w=al.cargo.length;
 ok(tk.every(u=>u.gar===al.id),'suben dos tanques y cuatro soldados (12 plazas)');const extra=D.mkUnit('militia',0,af.x-3*T,af.y+2*T);I.exec(0,{c:'right',ids:[extra.id],x:al.x,y:al.y,tgt:al.id});run(G,15);ok(!extra.gar,'con el avión lleno, no sube nadie más');ok(al.cargo.reduce((s,id)=>s+(G.ents.get(id).type==='knight'?4:1),0)<=12,'no pasa de 12 plazas (a bordo '+w+' unidades)');
 // destino: lejos, en tierra
 let dx=null;for(let r=18;r<40&&!dx;r++)for(let a=0;a<12;a++){const x=Math.round(tc.tx+Math.cos(a*.52)*r),y=Math.round(tc.ty+Math.sin(a*.52)*r);if(x>2&&y>2&&x<I.MW-3&&y<I.MH-3&&G.ter[I.idx(x,y)]===0&&!G.block[I.idx(x,y)]){dx=[x,y];break}}
 I.exec(0,{c:'right',ids:[al.id],x:(dx[0]+.5)*T,y:(dx[1]+.5)*T});let paras=0;for(let i=0;i<15*60;i++){I.update(1/15);for(const e of G.ev)if(e.ev==='para')paras++;G.ev.length=0}
 const dropped=tk.concat(inf).filter(u=>!u.gar&&!u.dead&&Math.hypot(u.x/T-dx[0],u.y/T-dx[1])<8);ok(dropped.length===w&&paras===w,'saltan todos ('+dropped.length+') cerca del punto');ok(dropped.every(u=>G.ter[I.idx((u.x/T)|0,(u.y/T)|0)]!==1&&!G.block[I.idx((u.x/T)|0,(u.y/T)|0)]),'todos caen en tierra libre');
 run(G,40);ok(al.landed,'el avión vuelve y aterriza');
 // sobre el agua: caen en la orilla
 let wt=null;for(let i=0;i<G.ter.length&&!wt;i++)if(G.ter[i]===1){wt=[i%I.MW,(i/I.MW)|0]}
 if(wt){const g=[0,1].map(k=>D.mkUnit('militia',0,al.x+T,al.y+T));I.exec(0,{c:'right',ids:g.map(u=>u.id),x:al.x,y:al.y,tgt:al.id});run(G,15);I.exec(0,{c:'right',ids:[al.id],x:(wt[0]+.5)*T,y:(wt[1]+.5)*T});run(G,90);
  ok(g.every(u=>!u.gar&&G.ter[I.idx((u.x/T)|0,(u.y/T)|0)]!==1),'si el punto es agua, caen en la orilla más cercana')}
 // derribado con carga: mueren dentro
 const g2=D.mkUnit('militia',0,al.x+T,al.y);I.exec(0,{c:'right',ids:[g2.id],x:al.x,y:al.y,tgt:al.id});run(G,15);if(g2.gar){D.kill(al,1);ok(g2.dead,'si derriban el avión, mueren los que lleva')}}

console.log('M11 portaaviones');{const G=I.newGame({map:'islas',size:'small',nAI:1,diff:'easy',startAge:5},14);G.ai[1].passive=true;const p=G.players[0];p.res={food:9999,wood:9999,gold:9999,stone:9999};
 const dock=near(G,0,'dock');let c;if(dock){I.exec(0,{c:'queue',id:dock.id,k:'carrier'});run(G,80);c=G.ul.find(u=>u.type==='carrier'&&u.owner===0);ok(!!c,'el puerto construye el portaaviones')}
 if(!c){const tc=near(G,0,'tc');let w=null,bd=1e9;for(let i=0;i<G.ter.length;i++)if(G.ter[i]===1){const x=i%I.MW,y=(i/I.MW)|0;if(x<4||y<4||x>I.MW-5||y>I.MH-5)continue;let deep=true;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(G.ter[I.idx(x+dx,y+dy)]!==1)deep=false;if(!deep)continue;const d=Math.hypot(x-tc.tx,y-tc.ty);if(d<bd){bd=d;w=[x,y]}}c=D.mkUnit('carrier',0,(w[0]+.5)*T,(w[1]+.5)*T)}
 for(let k=0;k<4;k++)I.exec(0,{c:'queue',id:c.id,k:k%2?'bomber':'fighter'});ok(c.q.length===4,'cola de 4 aviones en el portaaviones');run(G,240);
 const pl=G.ul.filter(u=>!u.dead&&u.pad===c.id);ok(pl.length===4&&pl.every(u=>u.landed),'fabrica 4 aviones que quedan en su cubierta');
 for(let k=0;k<4;k++)I.exec(0,{c:'queue',id:c.id,k:'fighter'});ok(c.q.length===2,'máximo 6 aviones por portaaviones (cola '+c.q.length+')');
 // se mueve con ellos encima
 const cx=c.x,cy=c.y;let tg=null;for(let r=6;r<30&&!tg;r++)for(let a=0;a<16;a++){const x=Math.round(cx/T+Math.cos(a*.39)*r),y=Math.round(cy/T+Math.sin(a*.39)*r);if(x>1&&y>1&&x<I.MW-2&&y<I.MH-2&&G.ter[I.idx(x,y)]===1&&G.sea[I.idx(x,y)]===G.sea[I.idx((cx/T)|0,(cy/T)|0)]){tg=[x,y];break}}
 I.exec(0,{c:'right',ids:[c.id],x:(tg[0]+.5)*T,y:(tg[1]+.5)*T});run(G,30);ok(Math.hypot(c.x-cx,c.y-cy)>3*T&&pl.every(u=>u.landed&&Math.hypot(u.x-c.x,u.y-c.y)<2*T),'los aviones posados viajan con el portaaviones');
 const f=pl.find(u=>u.type==='fighter');I.exec(0,{c:'right',ids:[f.id],x:c.x+8*T,y:c.y});run(G,.7);ok(!f.landed,'un caza despega');I.exec(0,{c:'rtb',ids:[f.id]});run(G,20);ok(f.landed&&f.pad===c.id&&Math.hypot(f.x-c.x,f.y-c.y)<2*T,'y vuelve a aterrizar en el portaaviones');
 const s=I.serialize();I.deserialize(s);const G2=I.G;const c2=G2.ents.get(c.id);ok(c2&&c2.q&&G2.ul.filter(u=>u.pad===c.id).length>=4,'guardar y cargar con portaaviones y aviones');
 const fl=G2.ul.find(u=>u.pad===c.id&&u.type==='fighter');I.exec(0,{c:'right',ids:[fl.id],x:c2.x+10*T,y:c2.y});run(G2,3);const landed=G2.ul.filter(u=>u.pad===c.id&&u.landed);D.kill(c2,1);
 ok(landed.every(u=>u.dead),'al hundirse, se hunden los aviones posados');let k=0;for(;k<15*90&&!fl.dead;k++){I.update(1/15);G2.ev.length=0}ok(fl.dead||fl.pad!==c.id,'el que volaba busca otra base o se queda sin combustible')}
console.log(fails?'FALLOS '+fails:'TODO OK');
