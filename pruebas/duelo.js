// Torneo IA contra IA: node duelo.js mapas semillas dificultad minutos modo   (modo: v = IA 8.0 contra 7.0 · c = civilizaciones)
globalThis.window=globalThis;const WEB=process.env.WEB||'../web/';require(WEB+'maps_data.js');require(WEB+'game.js');const I=globalThis.Imperia;
const [maps='continental,arabia',n='4',diff='hard',mins='45',mode='v',ages='0']=process.argv.slice(2);
const val=(G,i)=>{const p=G.players[i];let v=0;for(const u of G.ul)if(!u.dead&&u.owner===i){const c=I.unitCost(i,u.type);for(const k in c)v+=c[k]}for(const b of G.bl)if(!b.dead&&b.owner===i&&b.bp>=1)v+=100;return v+p.age*800+Object.keys(p.tech).length*150};
function play(map,seed,c0,c1,v0,v1,age){const G=I.newGame({map,size:'medium',diff,civ:c0,startAge:age,players:[{civ:c0,team:0,ai:true},{civ:c1,team:1,ai:true}]},seed);G.humanTeams=[];
 for(const i of[0,1]){G.ai[i].pers='bal';G.ai[i].v=i?v1:v0;for(const f of (process.env.SIN||'').split(','))if(f)G.ai[i][f]=1;G.ai[i].next=(diff==='hard'?380:480)+30}
 for(let k=0;k<+mins*60*15&&!G.over;k++){I.update(1/15);G.ev.length=0}
 const a=val(G,0),b=val(G,1);return{w:G.over?G.winTeam:a>b*1.15?0:b>a*1.15?1:-1,over:G.over,how:G.how,t:G.t/60,a,b,sh:G.ul.filter(u=>I.U[u.type].naval).length,G}}
if(mode==='v'){let w8=0,w7=0,d=0,T=0,ov=0;for(const age of ages.split(','))for(const m of maps.split(','))for(let s=1;s<=+n;s++){const c=Object.keys(I.CIVS)[s%8],sw=s%2;const r=play(m,s*7919,c,c,sw?7:8,sw?8:7,+age);const win8=r.w<0?-1:(r.w===(sw?1:0)?1:0);if(win8===1)w8++;else if(win8===0)w7++;else d++;T+=r.t;ov+=r.over?1:0;
  console.log(m,'era',age,'s',s,'gana',win8===1?'8.0':win8===0?'7.0':'empate',r.over?r.how:'por puntos',r.t.toFixed(0)+' min','valor8',sw?r.b:r.a,'valor7',sw?r.a:r.b,'barcos',r.sh,'tcs8',r.G.bl.filter(b=>b.type==='tc'&&b.owner===(sw?1:0)).length)}
 console.log('IA 8.0',w8,'· IA 7.0',w7,'· empates',d,'· terminadas',ov)}
else{const C=Object.keys(I.CIVS),W={},N={};for(const c of C)W[c]=N[c]=0;const M=maps.split(','),A=ages.split(',');let k=0,part=+(process.env.PART||0),of=+(process.env.OF||1);
 for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++)for(let s=0;s<+n;s++){k++;if(k%of!==part)continue;if(process.env.SOLO&&!process.env.SOLO.split(',').some(c=>c===C[i]||c===C[j]))continue;const sw=s%2,a=sw?C[j]:C[i],b=sw?C[i]:C[j];const r=play(M[k%M.length],k*104729+s,a,b,8,8,+A[(k+s)%A.length]);N[a]++;N[b]++;if(r.w===0)W[a]++;else if(r.w===1)W[b]++;else{W[a]+=.5;W[b]+=.5}}
 console.log(JSON.stringify({W,N}))}
