// Chronosvisor — carta náutica de cada misión: tierra ocre, agua somera azul y anotaciones en magenta, como en las cartas impresas.
// La costa y los ríos están en cartas_data.js; aquí van los nombres, los movimientos y el dibujo.
(function(root){'use strict';
// o: punto de la batalla · n: su nombre · p: poblaciones · m: mares y ríos [texto,lon,lat] · r: movimientos (tuyos) · e: movimientos del enemigo
const N={
m1:{o:[-4.02,39.86],n:'Toledo',p:[['Mérida',-6.34,38.92],['Tarragona',1.25,41.12],['Braga',-8.42,41.55],['Tolosa',1.44,43.6]],m:[['Atlántico',-9.9,38.3],['Mediterráneo',1.6,38.6]],e:[[[1.2,44.2],[-.8,42.9],[-2.6,41.6]]]},
m2:{o:[28.52,38.35],n:'Filadelfia',p:[['Constantinopla',28.98,41.01],['Éfeso',27.34,37.94],['Cícico',27.88,40.39],['Galípoli',26.67,40.41]],m:[['Egeo',25.4,38.8],['Mar Negro',30,41.9]],r:[[[28.9,40.9],[28.2,40.6],[27.95,40.35],[28.1,39.3],[28.45,38.5]]]},
m3:{o:[-3.6,37.18],n:'Granada',p:[['Málaga',-4.42,36.72],['Almería',-2.46,36.84],['Loja',-4.15,37.17],['Baza',-2.77,37.49],['Córdoba',-4.78,37.88]],m:[['Mar de Alborán',-3.7,36.35]],r:[[[-4.75,37.8],[-4.2,37.45],[-3.75,37.22]]]},
m4:{o:[-6.25,36.2],n:'21 de octubre',p:[['Cádiz',-6.29,36.53],['Cabo Trafalgar',-6.03,36.18],['Tarifa',-5.61,36.01],['Tánger',-5.81,35.78]],m:[['Golfo de Cádiz',-6.75,36.6]],r:[[[-6.36,36.52],[-6.5,36.4],[-6.42,36.2],[-6.3,36.1]]],e:[[[-7.05,36.28],[-6.7,36.25],[-6.36,36.22]]]},
m5:{o:[-3.7,40.42],n:'Madrid',p:[['Bayona',-1.47,43.49],['Burgos',-3.7,42.34],['Zaragoza',-.89,41.65],['Valencia',-.38,39.47]],m:[['Cantábrico',-4.6,44],['Mediterráneo',1,39.7]],e:[[[-1.6,43.4],[-2.6,42.75],[-3.6,42.2],[-3.72,40.7]]]},
m6:{o:[2.7,50],n:'El Somme',ab:1,p:[['Amiens',2.3,49.89],['Arras',2.78,50.29],['Calais',1.86,50.95],['Verdún',5.38,49.16],['París',2.35,48.86]],m:[['Canal de la Mancha',.95,50.45]],r:[[[2.3,49.95],[2.62,49.98]]],e:[[[3.6,50.05],[2.8,50.02]]]},
m7:{o:[-80.6,28.4],n:'Cabo Cañaveral',p:[['La Habana',-82.37,23.13],['Washington',-77.04,38.9],['Nueva Orleans',-90.07,29.95]],m:[['Golfo de México',-90,25.5],['Atlántico',-74,29.5]]},
m8:{o:[121.47,31.23],n:'Shanghái',p:[['Pekín',116.4,39.9],['Seúl',126.98,37.57],['Tokio',139.69,35.68],['Hong Kong',114.17,22.3],['Manila',120.98,14.6]],m:[['Mar de China Oriental',126,28],['Pacífico',136,23]],e:[[[116.6,39.2],[118,35.5],[120.6,32]],[[114.6,22.8],[117.5,26],[120.8,30.3]]]},
m9:{o:[151.2,-33.87],n:'Sídney',p:[['Perth',115.86,-31.95],['Darwin',130.84,-12.46],['Auckland',174.76,-36.85],['Port Moresby',147.18,-9.44]],m:[['Mar del Coral',156,-17],['Mar de Tasmania',161,-39]],e:[[[130.9,-13],[138,-21],[148,-32]],[[174,-37],[163,-36.5],[153,-34.4]]]},
v1:{o:[-1.8,55.68],n:'Lindisfarne',iz:1,p:[['Bamburgh',-1.71,55.61],['York',-1.08,53.96],['Edimburgo',-3.19,55.95]],m:[['Mar del Norte',.1,55.9]],r:[[[1.9,56.5],[.4,56.1],[-1.6,55.7]]]},
v2:{o:[2.35,48.86],n:'París',p:[['Ruan',1.1,49.44],['Chartres',1.49,48.45],['Reims',4.03,49.26]],m:[['Canal de la Mancha',-.1,50.05]],r:[[[-.3,49.75],[.15,49.44],[.55,49.48],[1.05,49.42],[1.4,49.18],[2,49],[2.3,48.9]]]},
v3:{o:[-1.08,53.96],n:'York',p:[['Thetford',.75,52.41],['Repton',-1.55,52.84],['Bamburgh',-1.71,55.61],['Londres',-.12,51.5]],m:[['Mar del Norte',1.7,54.5]],r:[[[.7,52.45],[-.1,52.75],[-.7,53.3],[-1.02,53.85]]]},
n1:{o:[-3.588,37.176],n:'La Alhambra',p:[['Jaén',-3.79,37.77],['Málaga',-4.42,36.72],['Motril',-3.52,36.75],['Guadix',-3.14,37.3]],m:[['Mar de Alborán',-3.7,36.45]],e:[[[-3.78,37.7],[-3.7,37.45],[-3.61,37.23]]]},
n2:{o:[-3.785,37.34],n:'Moclín',p:[['Granada',-3.6,37.18],['Alcaudete',-4.09,37.59],['Alcalá la Real',-3.92,37.46],['Jaén',-3.79,37.77]],m:[],r:[[[-3.62,37.2],[-3.7,37.27],[-3.77,37.32]]],e:[[[-4.08,37.57],[-3.94,37.44],[-3.82,37.36]]]},
n3:{o:[-4.23,36.83],n:'Lomas de Cútar',p:[['Antequera',-4.56,37.02],['Málaga',-4.42,36.72],['Vélez-Málaga',-4.1,36.78]],m:[['Mar de Alborán',-4.25,36.58]],e:[[[-4.54,37],[-4.42,36.9],[-4.28,36.84]]]},
g1:{o:[110.2,48.6],n:'Río Onon',ab:1,p:[['Karakórum',102.82,47.2],['Ulán Bator',106.92,47.92]],m:[['Lago Baikal',107.6,53.1]],r:[[[110,48.6],[112.5,48.9],[114.4,48.6]],[[110,48.5],[107,47.6],[103.4,47.4]]]},
g2:{o:[66.97,39.65],n:'Samarcanda',p:[['Bujará',64.42,39.77],['Otrar',68.3,42.85],['Balj',66.9,36.76]],m:[],r:[[[64.5,39.85],[65.4,40.1],[66.8,39.72]]]},
g3:{o:[20.92,47.98],n:'Mohi',ab:1,p:[['Pest',19.05,47.5],['Eger',20.37,47.9],['Debrecen',21.63,47.53]],m:[['Danubio',18.4,46.5]],r:[[[22.9,48.6],[21.8,48.3],[21,48.02]]],e:[[[19.1,47.52],[20,47.7],[20.8,47.94]]]}
};
const C={mar:'#f1f5f2',som:'#a9d2dc',som2:'#d3e8ea',tie:'#dfc88f',cos:'#3b4a44',ret:'rgba(40,66,80,.22)',tin:'#22343c',agua:'#3f7f95',mag:'#a92873',ene:'#27404b'};
const F='Archivo,system-ui,sans-serif',D='Forum,Georgia,serif';let ult=0;
const TR=s=>root.TR?root.TR(s):root.CHRONO_LANG&&root.CHRONO_LANG.t?root.CHRONO_LANG.t(s):s;
function carta(cv,id){const d=root.CHRONO_CARTAS&&root.CHRONO_CARTAS[id],n=N[id],W=cv.clientWidth,H=cv.clientHeight;if(!d||!n||W<40||H<40)return;const yo=++ult,dp=Math.min(2,root.devicePixelRatio||1);
 cv.width=W*dp;cv.height=H*dp;const b=document.createElement('canvas');b.width=cv.width;b.height=cv.height;const g=b.getContext('2d');g.scale(dp,dp);
 const M=26,w=W-2*M,h=H-2*M,K=Math.min(w,h)/2/d.s,cl=Math.cos(d.c[1]*Math.PI/180),cx=W/2,cy=H/2,X=lo=>cx+(lo-d.c[0])*K,Y=la=>cy-(la-d.c[1])*K/cl,k=d.s/2000;
 const trazo=s=>{const P=new Path2D();if(s)for(const t of s.split('|')){const v=t.split(' ');let x=+v[0],y=+v[1];P.moveTo(cx+x*k*K,cy-y*k*K/cl);for(let i=2;i<v.length;i+=2){x+=+v[i];y+=+v[i+1];P.lineTo(cx+x*k*K,cy-y*k*K/cl)}}return P};
 g.save();g.beginPath();g.rect(M,M,w,h);g.clip();g.fillStyle=C.mar;g.fillRect(0,0,W,H);g.lineJoin='round';
 const T=trazo(d.t),A=trazo(d.a);
 g.strokeStyle=C.som2;g.lineWidth=46;g.stroke(T);g.strokeStyle=C.som;g.lineWidth=20;g.stroke(T);
 g.fillStyle=C.tie;g.fill(T,'evenodd');g.fillStyle=C.som;g.fill(A,'evenodd');g.strokeStyle=C.agua;g.lineWidth=.7;g.stroke(A);
 g.strokeStyle='rgba(63,127,149,.75)';g.lineWidth=1.1;g.stroke(trazo(d.r));g.strokeStyle=C.cos;g.lineWidth=1;g.stroke(T);
 // retícula y marco graduado
 const pas=[.1,.25,.5,1,2,5,10].find(p=>p*K>=88)||10,sub=pas/(pas===.25||pas===2?5:pas===.1?6:5);
 const lo0=d.c[0]-w/2/K,lo1=d.c[0]+w/2/K,la0=d.c[1]-h/2/K*cl,la1=d.c[1]+h/2/K*cl;
 g.strokeStyle=C.ret;g.lineWidth=.8;g.beginPath();for(let i=Math.ceil(lo0/pas);i*pas<lo1;i++){g.moveTo(X(i*pas),M);g.lineTo(X(i*pas),H-M)}for(let i=Math.ceil(la0/pas);i*pas<la1;i++){g.moveTo(M,Y(i*pas));g.lineTo(W-M,Y(i*pas))}g.stroke();
 // rosa de los vientos, en la esquina con más agua
 const enT=(x,y)=>g.isPointInPath(T,x*dp,y*dp,'evenodd')?1:0,R=Math.min(62,w*.13);let best=null;
 for(const [x,y] of[[W-M-R-16,M+R+16],[M+R+16,M+R+16],[M+R+16,H-M-R-34],[W-M-R-16,H-M-R-34]]){let q=0;for(let i=0;i<12;i++)q+=enT(x+Math.cos(i*.524)*R*.8,y+Math.sin(i*.524)*R*.8);const [ox,oy]=[X(n.o[0]),Y(n.o[1])];if(Math.hypot(ox-x,oy-y)<R+60)q+=20;for(const p of n.p)if(Math.hypot(X(p[1])-x,Y(p[2])-y)<R+20)q+=6;for(const p of n.m)if(Math.hypot(X(p[1])-x,Y(p[2])-y)<R+30)q+=5;if(!best||q<best[0])best=[q,x,y]}
 if(best[0]<6){const [,x,y]=best;g.strokeStyle=C.mag;g.globalAlpha=.6;g.lineWidth=.9;g.beginPath();g.arc(x,y,R,0,7);g.moveTo(x+R*.7,y);g.arc(x,y,R*.7,0,7);for(let i=0;i<72;i++){const a=i*Math.PI/36,l=i%9===0?.72:i%3===0?.86:.93;g.moveTo(x+Math.sin(a)*R,y-Math.cos(a)*R);g.lineTo(x+Math.sin(a)*R*l,y-Math.cos(a)*R*l)}g.moveTo(x,y+R*.6);g.lineTo(x,y-R*.6);g.stroke();g.fillStyle=C.mag;g.beginPath();g.moveTo(x,y-R*.68);g.lineTo(x-5,y-R*.4);g.lineTo(x+5,y-R*.4);g.fill();g.globalAlpha=1}
 // nombres
 const halo=(t,x,y,f,c)=>{g.font=f;g.lineJoin='round';g.lineWidth=3.5;g.strokeStyle=enT(x,y)?'rgba(223,200,143,.92)':'rgba(241,245,242,.9)';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)};
 g.textAlign='center';for(const [t,lo,la] of n.m){const x=X(lo),y=Y(la);if(x<M+30||x>W-M-30||y<M+16||y>H-M-30)continue;g.font='17px '+D;const m=g.measureText(TR(t)).width/2;halo(TR(t),Math.max(M+m+8,Math.min(W-M-m-8,x)),y,'17px '+D,C.agua)}
 for(const [t,lo,la] of n.p){const x=X(lo),y=Y(la);if(x<M+8||x>W-M-8||y<M+10||y>H-M-10)continue;g.fillStyle=C.tin;g.beginPath();g.arc(x,y,2.6,0,7);g.fill();g.font='500 12.5px '+F;const m=g.measureText(TR(t)).width,iz=x+m+14>W-M||X(n.o[0])>x&&X(n.o[0])-x<m+26&&Math.abs(Y(n.o[1])-y)<16;g.textAlign=iz?'right':'left';halo(TR(t),x+(iz?-7:7),y+4,'500 12.5px '+F,C.tin)}
 // escala en millas náuticas
 const mi=[1,2,5,10,20,50,100,200,500,1000].reverse().find(v=>v/60/cl*K<=w*.3)||1,L=mi/60/cl*K,sx=M+14,sy=H-M-16;g.fillStyle='rgba(241,245,242,.88)';g.fillRect(sx-8,sy-20,L+16,30);g.fillStyle=C.tin;g.textAlign='left';g.font='11.5px '+F;g.fillText(mi+' '+TR(mi===1?'milla':'millas'),sx,sy-6);g.lineWidth=1;g.strokeStyle=C.tin;for(let i=0;i<4;i++){g.strokeRect(sx+L/4*i,sy,L/4,4);if(i%2===0)g.fillRect(sx+L/4*i,sy,L/4,4)}
 g.restore();
 g.strokeStyle=C.tin;g.lineWidth=1;g.strokeRect(M,M,w,h);g.strokeRect(M-6,M-6,w+12,h+12);g.fillStyle=C.tin;
 for(let i=Math.floor(lo0/sub);i*sub<lo1;i++)if(i%2===0){const a=Math.max(M,X(i*sub)),z=Math.min(W-M,X((i+1)*sub));if(z>a){g.fillRect(a,M-6,z-a,6);g.fillRect(a,H-M,z-a,6)}}
 for(let i=Math.floor(la0/sub);i*sub<la1;i++)if(i%2===0){const a=Math.max(M,Y((i+1)*sub)),z=Math.min(H-M,Y(i*sub));if(z>a){g.fillRect(M-6,a,6,z-a);g.fillRect(W-M,a,6,z-a)}}
 const gr=(v,p,q)=>{const a=Math.abs(v),G=Math.floor(a+1e-6),m=Math.round((a-G)*60);return G+'°'+(m?String(m).padStart(2,'0')+'′':'')+(a<1e-6?'':v<0?q:p)};g.font='10.5px '+F;g.textAlign='center';
 for(let i=Math.ceil(lo0/pas);i*pas<lo1;i++){const x=X(i*pas);if(x>M+20&&x<W-M-20){g.fillText(gr(i*pas,'E',TR('O')),x,H-7)}}
 for(let i=Math.ceil(la0/pas);i*pas<la1;i++){const y=Y(i*pas);if(y>M+20&&y<H-M-20){g.save();g.translate(14,y);g.rotate(-Math.PI/2);g.fillText(gr(i*pas,'N','S'),0,0);g.restore()}}
 // movimientos: se trazan al elegir la misión
 const G=cv.getContext('2d'),q=root.matchMedia&&root.matchMedia('(prefers-reduced-motion:reduce)').matches,t0=performance.now();
 const via=(p,f,c,dash)=>{const P=p.map(([a,o])=>[X(a),Y(o)]),S=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],e=P[Math.min(P.length-1,i+2)];for(let j=0;j<12;j++){const t=j/12,u=t*t,v=u*t;S.push([0,1].map(z=>.5*(2*b[z]+(c[z]-a[z])*t+(2*a[z]-5*b[z]+4*c[z]-e[z])*u+(3*b[z]-a[z]-3*c[z]+e[z])*v)))}}S.push(P[P.length-1]);
  const n=Math.max(2,Math.ceil(S.length*f));G.strokeStyle=c;G.fillStyle=c;G.lineWidth=2.4;G.lineJoin='round';G.setLineDash(dash);G.beginPath();S.slice(0,n).forEach((s,i)=>i?G.lineTo(s[0],s[1]):G.moveTo(s[0],s[1]));G.stroke();G.setLineDash([]);
  if(f>=1){const z=S[S.length-1],y=S[S.length-5]||S[0],a=Math.atan2(z[1]-y[1],z[0]-y[0]);G.beginPath();G.moveTo(z[0]+Math.cos(a)*5,z[1]+Math.sin(a)*5);G.lineTo(z[0]+Math.cos(a+2.5)*9,z[1]+Math.sin(a+2.5)*9);G.lineTo(z[0]+Math.cos(a-2.5)*9,z[1]+Math.sin(a-2.5)*9);G.fill()}};
 const pinta=()=>{if(yo!==ult)return;const f=q?1:Math.min(1,(performance.now()-t0)/650);G.setTransform(1,0,0,1,0,0);G.clearRect(0,0,cv.width,cv.height);G.drawImage(b,0,0);G.scale(dp,dp);G.save();G.beginPath();G.rect(M,M,w,h);G.clip();for(const p of n.e||[])via(p,f,C.ene,[]);for(const p of n.r||[])via(p,f,C.mag,[7,5]);
  const x=X(n.o[0]),y=Y(n.o[1]);G.strokeStyle=C.mag;G.lineWidth=2;G.beginPath();G.arc(x,y,9,0,7);G.moveTo(x-5,y-5);G.lineTo(x+5,y+5);G.moveTo(x+5,y-5);G.lineTo(x-5,y+5);G.stroke();G.font='23px '+D;const t=TR(n.n),m=G.measureText(t).width,iz=n.iz||x+m+24>W-M;G.textAlign=iz?'right':'left';G.lineWidth=5;G.lineJoin='round';G.strokeStyle='rgba(241,245,242,.92)';const ty=n.ab?y+27:y-9;G.strokeText(t,x+(iz?-16:16),ty);G.fillStyle=C.mag;G.fillText(t,x+(iz?-16:16),ty);G.restore();if(f<1)requestAnimationFrame(pinta)};pinta()}
root.CHRONO_CARTA=carta;carta.N=N;
})(typeof window!=='undefined'?window:globalThis);
