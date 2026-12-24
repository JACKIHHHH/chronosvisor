// torneo: IA contra IA en espejo de mapa. node torneo.js <game.js> <semilla0> <n> [edad]
globalThis.window=globalThis;const [,,g,s0,n,age]=process.argv;try{require(require('path').join(require('path').dirname(g),'maps_data.js'))}catch(e){}require(g);const I=globalThis.Imperia;const C=Object.keys(I.CIVS),P=[];for(let a=0;a<C.length;a++)for(let b=0;b<C.length;b++)if(a!==b||process.env.ESPEJO)P.push([C[a],C[b]]);
if(process.env.ESPEJO){P.length=0;for(let i=0;i<8;i++)P.push([C[i],C[i]])}
for(let k=0;k<+n;k++){const j=+s0+k,[a,b]=P[j%P.length],map=['continental','arabia','rio'][Math.floor(j/P.length)%3];
 const G=I.newGame({map,size:'small',nAI:1,diff:'hard',civ:a,startAge:+age||0,win:'conquest',players:[{ai:true,civ:a,pers:'bal',team:0},{ai:true,civ:b,pers:'bal',team:1}]},process.env.SEEDV?5000+j*31:1000+Math.floor(j/P.length)*7);
 const dt=1/15;let t=0;for(;t<45*60&&!G.over;t+=dt){I.update(dt);G.ev.length=0}
 const v=i=>G.players[i].out?0:G.list.filter(e=>!e.dead&&e.owner===i).reduce((s,e)=>{const d=(e.kind==='bld'?I.B:I.U)[e.type]||{};const c=d.cost||{};return s+Object.values(c).reduce((x,y)=>x+y,0)*(e.kind==='bld'?.5:1)},0);const x=v(0),y=v(1);
 console.log([a,b,map,(t/60).toFixed(0),x===y?'=':x>y*1.25?a:y>x*1.25?b:'=',G.over?'fin':'t',Math.round(x),Math.round(y),G.players[0].age,G.players[1].age].join(' '))}
