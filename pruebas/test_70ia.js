// 7.0: la IA difícil usa el avión de transporte (lanza tropas en paracaídas) sin errores
globalThis.window=globalThis;require('../web/maps_data.js');require('../web/game.js');const I=globalThis.Imperia,T=I.T;let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('  ✗',m)}else console.log('  ✓',m)};
let tot=0;for(const [map,sd] of[['arabia',31],['continental',32]]){const G=I.newGame({map,size:'small',nAI:1,diff:'hard',civ:'francos',startAge:5},sd);G.players[0].ai=true;G.ai[0]={tick:1,next:200,wave:9,attacking:false};
 let paras=0,err=null,lifts=0;try{for(let i=0;i<15*60*15;i++){I.update(1/15);for(const e of G.ev)if(e.ev==='para')paras++;G.ev.length=0;if(i%300===0)lifts=Math.max(lifts,G.ul.filter(u=>!u.dead&&u.type==='airlift').length);if(G.over)break}}catch(e){err=e.stack}
 console.log(`   ${map}: ${(G.t/60).toFixed(1)} min, aviones de transporte ${lifts}, paracaidistas ${paras}${err?' ERROR '+err.split('\n').slice(0,3).join(' | '):''}`);if(err)fails++;tot+=paras}
ok(tot>0,'la IA difícil lanza tropas en paracaídas ('+tot+')');console.log(fails?'FALLOS '+fails:'TODO OK');
