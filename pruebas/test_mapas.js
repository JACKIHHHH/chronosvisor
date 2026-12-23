// Todos los mapas en varios tamaños: bases en tierra, recursos cerca de casa, minas fuera del agua, peces, colina y horda
globalThis.window=globalThis;require('../web/maps_data.js');require('../web/game.js');const I=globalThis.Imperia,T=I.T;let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('  ✗',m)}else console.log('  ✓',m)};
for(const map of Object.keys(I.MAPS))for(const [size,n] of [['small',1],['large',3],['giant',7]]){const G=I.newGame({map,size,nAI:n,diff:'normal',win:'hill'},map.length*97+n);const bad=[];
 G.bases.forEach((b,i)=>{const tc=G.bl.find(e=>e.owner===i&&e.type==='tc');if(!tc){bad.push('sin centro '+i);return}const L=G.land[I.idx(tc.tx,tc.ty)];
  for(const rt of['tree','gold','stone'])if(!G.rl.some(r=>r.type===rt&&Math.hypot(r.tx-b.cx,r.ty-b.cy)<26))bad.push('base '+i+' sin '+rt+' cerca');
  if(!G.ul.filter(u=>u.owner===i).every(u=>G.ter[I.idx(u.x/T|0,u.y/T|0)]===0))bad.push('unidades en el agua')});
 for(const r of G.rl)if((r.type==='gold'||r.type==='stone'||r.type==='tree')&&G.ter[I.idx(r.tx,r.ty)]===1){bad.push(r.type+' en el agua');break}
 if(!G.hill||G.ter[I.idx(G.hill.x/T|0,G.hill.y/T|0)]!==0)bad.push('colina en mal sitio');let err=null;try{for(let k=0;k<15*20;k++){I.update(1/15);G.ev.length=0}}catch(e){err=e.message}if(err)bad.push(err);
 ok(!bad.length,`${I.MAPS[map].name} · ${size} · ${n+1} reinos · ${I.MW}×${I.MH}`+(bad.length?' — '+[...new Set(bad)].slice(0,4).join('; '):''))}
console.log(fails?'FALLOS '+fails:'TODO OK');process.exit(fails?1:0);
