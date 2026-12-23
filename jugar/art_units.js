// Imperia — vehículos y máquinas de las edades IV a IX: artillería, blindados, drones, camiones y barcos modernos.
// Amplía ImperiaArt con A.unitEra(tipo,jugador,edad): devuelve un modelo (mirando a +X) o null si esa edad usa el modelo clásico.
(function(root){
'use strict';
const A=root.ImperiaArt,TH=root.THREE;if(!A)return;
const {box,cyl,cylC,cone,sph,Kit,M,PC}=A._;
const DARK=0x24262a,GUN=0x3a3d42,OLIVE=0x7a8a50,OLIVE2=0x606c40,SAND=0xb8a47a,GREY=0x7c828a,LGREY=0xb4bac2,WHITE=0xe8ecef,TIRE=0x1c1c1e,WOOD=0x8a6443,BRASS=0xc8a040,CYAN=0x39f0ff;
const km=(mat)=>M[mat]||M.matte;
// piezas finas que no aportan sombra visible: cada una costaba un dibujado más en la pasada de sombras
const NOSH={glass:1,neon:1,cloth:1,paint:1,rubber:1,window:1};
function mesh(build){const k=new Kit();build(k);const g=new TH.Group();const gs=k.geos();for(const m in gs){const me=new TH.Mesh(gs[m],km(m));me.castShadow=!NOSH[m];me.receiveShadow=true;g.add(me)}return g}
function pivot(x,y,z){const g=new TH.Group();g.position.set(x,y,z);return g}
const cache=new Map();
function cached(key,build){let g=cache.get(key);if(!g){g=mesh(build);cache.set(key,g)}return g.clone()}
// ---------- piezas
function tireK(k,r,w){k.add(new TH.CylinderGeometry(r,r,w,14).rotateX(Math.PI/2),'rubber',TIRE,0,0,0);k.add(new TH.CylinderGeometry(r*.55,r*.55,w+.01,10).rotateX(Math.PI/2),'metal',GREY,0,0,0)}
function spokedK(k,r,w,col){k.add(new TH.TorusGeometry(r,.02,5,16),'planks',col||WOOD,0,0,0);k.add(new TH.CylinderGeometry(.03,.03,w,8).rotateX(Math.PI/2),'metal',0x505358,0,0,0);for(let i=0;i<6;i++)k.add(box(.014,r*2,.014),'planks',col||WOOD,0,0,0,0,0,i*Math.PI/6)}
function wheels(parts,list,build,key){parts.wheels=parts.wheels||[];for(const [x,y,z] of list){const w=pivot(x,y,z);const cw=cached(key,build);cw.traverse(o=>{o.castShadow=false});w.add(cw);parts.body.add(w);parts.wheels.push(w)}}
function trackK(k,L,h,w,z,col){return runningGear(k,{L,h,w,z,n:5,r:h*.3,sprocket:'rear',ret:1,col:col===0x444||col===0x3a3a3a?0x4a4e48:col})}
function barrelK(k,len,r,x,y,z,col,mat){k.add(new TH.CylinderGeometry(r,r*1.05,len,10).rotateZ(-Math.PI/2),mat||'metal',col||GUN,x+len/2,y,z)}
function carriageK(k,col){k.add(box(.62,.06,.08),'planks',col||WOOD,-.2,.2,.13,0,0,-.25);k.add(box(.62,.06,.08),'planks',col||WOOD,-.2,.2,-.13,0,0,-.25);k.add(box(.12,.1,.34),'planks',col||WOOD,.08,.3,0);k.add(box(.08,.05,.3),'planks',col||WOOD,-.46,.08,0)}
function flagK(k,pc,x,y,z,h){k.add(cyl(.008,.008,h||.35,4),'metal',LGREY,x,y,z);k.add(box(.005,.09,.13),'cloth',pc,x,y+(h||.35)-.06,z+.07)}
function lightsK(k,x,y,z,col){k.add(box(.02,.04,.05),'neon',col||0xfff2c8,x,y,z)}
// ---------- vehículos terrestres
function jeep(parts,pc,camo){parts.body.add(mesh(k=>{k.add(box(.72,.14,.42),camo?'camo':'steel',OLIVE,0,.2,0);k.add(box(.28,.1,.4),'steel',OLIVE,.24,.31,0);k.add(box(.04,.14,.36),'glass',0x9fc4d8,.08,.38,0,0,0,-.3);
 k.add(box(.3,.05,.44),'steel',OLIVE2,-.2,.3,0);k.add(cyl(.02,.02,.2,6),'metal',DARK,-.15,.4,0);k.add(box(.26,.03,.03),'metal',DARK,-.05,.5,0);k.add(box(.2,.06,.3),'cloth',pc,-.28,.32,0);flagK(k,pc,-.33,.3,-.18,.3)}));
 wheels(parts,[[.24,.12,.23],[.24,.12,-.23],[-.24,.12,.23],[-.24,.12,-.23]],k=>tireK(k,.11,.08),'jtire')}
function recon(parts,pc){parts.body.add(mesh(k=>{k.add(box(.95,.22,.48),'steel',OLIVE,0,.27,0);k.add(box(.2,.14,.44),'steel',OLIVE,.42,.24,0,0,0,.5);k.add(cyl(.14,.16,.12,10),'steel',OLIVE2,-.05,.44,0);
 barrelK(k,.36,.022,.02,.46,0);k.add(box(.6,.02,.5),'cloth',pc,-.1,.385,0);lightsK(k,.5,.3,.14);lightsK(k,.5,.3,-.14)}));
 wheels(parts,[[.3,.13,.27],[.3,.13,-.27],[0,.13,.27],[0,.13,-.27],[-.3,.13,.27],[-.3,.13,-.27]],k=>tireK(k,.12,.09),'rtire')}
function drone(parts,pc){parts.fly=true;parts.rotors=[];parts.body.add(mesh(k=>{k.add(sph(.14,12,8).scale(1.4,.5,1),'poly',WHITE,0,.02,0);k.add(box(.3,.03,.03),'poly',LGREY,.12,0,0);
 for(const [x,z] of[[.22,.22],[.22,-.22],[-.22,.22],[-.22,-.22]]){k.add(box(Math.hypot(x,z),.025,.03),'poly',LGREY,x/2,0,z/2,-Math.atan2(z,x));k.add(cyl(.05,.05,.04,10),'poly',DARK,x,.01,z)}
 k.add(sph(.05,8,6),'glass',0x223040,.18,-.05,0);k.add(box(.1,.02,.1),'cloth',pc,-.05,.08,0);barrelK(k,.22,.015,.05,-.08,0,DARK);lightsK(k,.24,0,.05,CYAN);lightsK(k,.24,0,-.05,CYAN)}));
 for(const [x,z] of[[.22,.22],[.22,-.22],[-.22,.22],[-.22,-.22]]){const r=pivot(x,.05,z);r.add(cached('rotor',k=>{k.add(box(.26,.006,.03),'poly',0x222222,0,0,0);k.add(box(.03,.006,.26),'poly',0x222222,0,0,0)}));parts.body.add(r);parts.rotors.push(r)}}
function hoverTank(parts,pc,big){parts.hover=true;const s=big?1.2:1;parts.body.add(mesh(k=>{k.add(box(1.0*s,.16,.62*s),'poly',WHITE,0,.28,0);k.add(box(.9*s,.08,.56*s),'panel',0x3a4048,0,.18,0);k.add(box(.3*s,.1,.5*s),'poly',WHITE,.45*s,.24,0,0,0,.4);
 k.add(box(.9*s,.03,.64*s),'neon',CYAN,0,.12,0);k.add(cyl(.18*s,.22*s,.14,8),'poly',LGREY,-.05,.43,0);barrelK(k,.5*s,.03,.05,.45,.06,0x2a3036);barrelK(k,.5*s,.03,.05,.45,-.06,0x2a3036);
 k.add(box(.5*s,.02,.4*s),'cloth',pc,-.1,.365,0);k.add(box(.04,.04,.2),'neon',CYAN,.1+.5*s,.45,0)}))}
// ---------- blindados con perfiles reales (extrusiones de silueta en vez de cajas)
function exG(shape,depth,bev){return new TH.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bev,bevelThickness:bev||0,bevelSize:bev||0,bevelSegments:1,curveSegments:8})}
function shapeOf(pts){if(TH.ShapeUtils.isClockWise(pts.map(([a,b])=>new TH.Vector2(a,b))))pts=pts.slice().reverse();const s=new TH.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();return s}
// silueta lateral (x adelante, y arriba) extruida a lo ancho, centrada en z
function sideG(pts,width,bev){const g=exG(shapeOf(pts),width,bev);g.translate(0,0,-width/2);return g}
// planta (x adelante, z lateral) extruida hacia arriba; taper estrecha la parte alta (laterales inclinados)
function topG(pts,h,taper,bev){const g=exG(shapeOf(pts.map(([x,z])=>[x,-z])),h,bev);g.rotateX(-Math.PI/2);
 if(taper){g.computeBoundingBox();const bb=g.boundingBox,cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2,p=g.attributes.position;
  for(let i=0;i<p.count;i++){const t=Math.max(0,Math.min(1,p.getY(i)/h)),f=1-taper*t;p.setX(i,cx+(p.getX(i)-cx)*(1-taper*.35*t));p.setZ(i,cz+(p.getZ(i)-cz)*f)}g.computeVertexNormals()}
 return g}
// envolvente convexa y desplazamiento hacia dentro (para la cadena: anillo con hueco)
function hull2(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];
 for(const p of P){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
 for(const p of P.slice().reverse()){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}up.pop();lo.pop();return lo.concat(up)}
function inset(poly,t){const n=poly.length,out=[];for(let i=0;i<n;i++){const a=poly[(i-1+n)%n],b=poly[i],c=poly[(i+1)%n];
 const n1=nrm(a,b),n2=nrm(b,c);const p1=[a[0]+n1[0]*t,a[1]+n1[1]*t],d1=[b[0]-a[0],b[1]-a[1]],p2=[b[0]+n2[0]*t,b[1]+n2[1]*t],d2=[c[0]-b[0],c[1]-b[1]];
 const den=d1[0]*d2[1]-d1[1]*d2[0];if(Math.abs(den)<1e-9){out.push([b[0]+n1[0]*t,b[1]+n1[1]*t]);continue}const s=((p2[0]-p1[0])*d2[1]-(p2[1]-p1[1])*d2[0])/den;out.push([p1[0]+d1[0]*s,p1[1]+d1[1]*s])}return out}
function nrm(a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l]}
// tren de rodaje completo de un lado: cadena (anillo), ruedas de rodaje con buje, rueda motriz dentada, rueda tensora y rodillos de retorno
// o={L,h,w,z,n (ruedas),r (radio rueda),sprocket:'rear'|'front',ret (rodillos),bogie (suspensión de bogies tipo Sherman),col}
function runningGear(k,o){const L=o.L,h=o.h,w=o.w,z=o.z,n=o.n||6,r=o.r||h*.36,col=o.col||0x4a4e48,rr=h*.27,x0=-L/2,x1=L/2;
 const xR=x0+rr+.01,xF=x1-rr-.01,yR=o.sprocket==='front'?h*.62:h*.68,yF=o.sprocket==='front'?h*.68:h*.6;
 const wx=[];const first=x0+L*.15,last=x1-L*.15;for(let i=0;i<n;i++)wx.push(first+(last-first)*i/(n-1));
 const pts=[];const circ=(cx,cy,R)=>{for(let a=0;a<16;a++)pts.push([cx+Math.cos(a/16*6.283)*R,cy+Math.sin(a/16*6.283)*R])};
 circ(xR,yR,rr+.022);circ(xF,yF,rr+.022);for(const x of wx)circ(x,r,r+.022);
 const outer=hull2(pts);const inner=inset(outer,.024);const sh=shapeOf(outer);sh.holes.push(new TH.Path(inner.map(p=>new TH.Vector2(p[0],p[1]))));
 const belt=exG(sh,w,0);belt.translate(0,0,z-w/2);k.add(belt,'rubber',0x2a2a28,0,0,0);
 // tacos de la cadena por encima y por debajo
 const topY=Math.max(...outer.map(p=>p[1]));for(let x=xR;x<xF;x+=.055){k.add(box(.022,.012,w+.006),'metal',0x3c3c3a,x,topY-.002,z)}
 for(let x=wx[0];x<=wx[wx.length-1];x+=.055){k.add(box(.022,.012,w+.006),'metal',0x3c3c3a,x,.004,z)}
 const wheel=(x,y,R,ww,c,hub)=>{k.add(new TH.CylinderGeometry(R,R,ww,16).rotateX(Math.PI/2),'steel',c,x,y,z);k.add(new TH.CylinderGeometry(R*.62,R*.62,ww+.012,12).rotateX(Math.PI/2),'steel',hub,x,y,z);
  k.add(new TH.CylinderGeometry(R*.18,R*.18,ww+.024,8).rotateX(Math.PI/2),'metal',0x2a2c2a,x,y,z)};
 for(const x of wx)wheel(x,r,r,w*.82,col,0x3a3d38);
 if(o.bogie){for(let i=0;i<n;i+=2){const xm=(wx[i]+wx[Math.min(n-1,i+1)])/2;k.add(box(Math.abs(wx[Math.min(n-1,i+1)]-wx[i])+.05,.07,.03),'steel',col,xm,r+.04,z+Math.sign(z)*(w*.42));k.add(box(.05,.09,.04),'steel',col,xm,r+.1,z+Math.sign(z)*(w*.42))}}
 // rueda motriz (dientes) y tensora
 const xs=o.sprocket==='front'?xF:xR,ys=o.sprocket==='front'?yF:yR,xi=o.sprocket==='front'?xR:xF,yi=o.sprocket==='front'?yR:yF;
 wheel(xs,ys,rr,w*.7,0x3a3d38,0x2c2e2c);for(let a=0;a<10;a++){const an=a/10*6.283;k.add(box(.026,.018,w*.6),'metal',0x2c2e2c,xs+Math.cos(an)*rr,ys+Math.sin(an)*rr,z,0,0,an)}
 wheel(xi,yi,rr*.92,w*.7,col,0x3a3d38);
 if(o.ret)for(let i=0;i<o.ret;i++){const x=xR+(xF-xR)*(i+1)/(o.ret+1);k.add(new TH.CylinderGeometry(.022,.022,w*.6,8).rotateX(Math.PI/2),'steel',0x3a3d38,x,topY-.04,z)}
 return topY}
// cañón con manguito térmico, extractor de humos, freno de boca opcional
function gunK(k,len,r,x,y,o){o=o||{};const col=o.col||0x3c4036;
 k.add(new TH.CylinderGeometry(r*.92,r*1.08,len,12).rotateZ(-Math.PI/2),'steel',col,x+len/2,y,0);
 if(o.sleeve)for(let i=1;i<4;i++)k.add(new TH.CylinderGeometry(r*1.12,r*1.12,.012,12).rotateZ(-Math.PI/2),'steel',0x2e312a,x+len*i/4.2,y,0);
 if(o.evac!=null)k.add(new TH.CylinderGeometry(r*1.55,r*1.55,len*.11,12).rotateZ(-Math.PI/2),'steel',col,x+len*o.evac,y,0);
 if(o.brake){k.add(box(len*.08,r*2.6,r*2.6),'steel',col,x+len-len*.03,y,0);k.add(box(len*.04,r*1.2,r*3.2),'steel',0x2e312a,x+len-len*.035,y,0)}
 if(o.mrs)k.add(box(.03,.02,.02),'steel',0x2e312a,x+len-.03,y+r*1.3,0)}
function smokeK(k,x,y,z,s){for(let i=0;i<4;i++)k.add(new TH.CylinderGeometry(.012,.012,.05,6).rotateZ(-Math.PI/2+.5).rotateY(s*.5),'steel',0x2e312a,x-i*.025,y+(i%2)*.02,z)}
// carro de combate según la edad: 5 = Segunda Guerra Mundial (cuerpo alto, torreta fundida, bogies); 6 = Guerra Fría (torreta de domo, cinco ruedas grandes);
// 7 = moderno (torreta angular de blindaje compuesto, faldones, cañón largo)
function tank(parts,pc,tier){
 if(tier===5){const col=0x5d6537,L=1.04,W=.6,tw=.13,z=W/2-tw/2;
  parts.body.add(mesh(k=>{for(const s of[1,-1])runningGear(k,{L,h:.2,w:tw,z:s*z,n:6,r:.055,sprocket:'front',bogie:true,ret:3,col});
   k.add(sideG([[-.5,.12],[.46,.12],[.53,.2],[.42,.42],[-.4,.44],[-.52,.34]],W-.02,.006),'steel',col,0,0,0);
   k.add(box(.14,.04,.07),'steel',0x4e5530,.28,.42,.13);k.add(box(.1,.03,.09),'steel',0x4e5530,-.36,.45,0);
   for(const s of[1,-1]){k.add(box(.9,.012,.13),'steel',0x4e5530,0,.215,s*z);lightsK(k,.47,.36,s*.2)}
   k.add(new TH.CylinderGeometry(.008,.008,.07,6).rotateZ(-Math.PI/2),'steel',0x2e312a,.46,.4,-.12);
   k.add(box(.28,.012,.24),'cloth',pc,-.28,.448,0)}));
  const t=pivot(.02,.44,0);parts.body.add(t);parts.turret=t;
  t.add(cached('tank5t',k=>{k.add(new TH.LatheGeometry([new TH.Vector2(0,0),new TH.Vector2(.2,0),new TH.Vector2(.21,.05),new TH.Vector2(.19,.12),new TH.Vector2(.12,.17),new TH.Vector2(0,.18)],16).scale(1.15,1,1),'steel',col,0,0,0);
   k.add(box(.08,.11,.17),'steel',0x4e5530,.21,.07,0);gunK(k,.5,.026,.22,.075,{col:0x4e5530,brake:false});k.add(new TH.CylinderGeometry(.034,.034,.03,10).rotateZ(-Math.PI/2),'steel',0x4e5530,.72,.075,0);
   k.add(cyl(.05,.055,.05,10),'steel',0x4e5530,-.06,.15,.07);k.add(new TH.CylinderGeometry(.006,.006,.12,5).rotateZ(-Math.PI/2),'steel',0x2e312a,-.02,.22,.07);
   k.add(cyl(.004,.004,.3,4),'metal',0x222,-.15,.14,-.1);k.add(box(.003,.05,.07),'cloth',pc,-.15,.4,-.065)}));return}
 if(tier===6){const col=0x6f6a4c,L=1.12,W=.64,tw=.14,z=W/2-tw/2;
  parts.body.add(mesh(k=>{for(const s of[1,-1])runningGear(k,{L,h:.19,w:tw,z:s*z,n:5,r:.068,sprocket:'rear',col});
   k.add(sideG([[-.55,.1],[.4,.1],[.56,.2],[.5,.3],[-.5,.32],[-.56,.26]],W-.05,.006),'steel',col,0,0,0);
   for(const s of[1,-1]){k.add(box(1.06,.014,tw+.02),'steel',0x5e5a40,0,.205,s*z);k.add(box(.22,.06,.06),'steel',0x5e5a40,-.25,.24,s*(z+.0))}
   k.add(cyl(.05,.05,.02,10),'steel',0x5e5a40,.32,.3,.12);for(let i=0;i<5;i++)k.add(box(.012,.006,.3),'metal',0x3a3828,-.48+i*.03,.322,0);
   lightsK(k,.53,.27,.2);lightsK(k,.53,.27,-.2);k.add(box(.24,.012,.26),'cloth',pc,-.38,.325,0)}));
  const t=pivot(.06,.32,0);parts.body.add(t);parts.turret=t;
  t.add(cached('tank6t',k=>{k.add(new TH.LatheGeometry([new TH.Vector2(0,0),new TH.Vector2(.24,0),new TH.Vector2(.25,.03),new TH.Vector2(.22,.09),new TH.Vector2(.15,.14),new TH.Vector2(0,.155)],20).scale(1.2,1,1),'steel',col,-.02,0,0);
   k.add(sph(.08,10,8).scale(1,.7,1.4),'steel',col,.22,.07,0);gunK(k,.78,.028,.24,.07,{col:0x5e5a40,evac:.78});
   k.add(cyl(.055,.06,.05,10),'steel',0x5e5a40,-.08,.14,-.08);k.add(new TH.CylinderGeometry(.007,.007,.14,5).rotateZ(-Math.PI/2),'steel',0x2e2c22,-.05,.21,-.08);
   k.add(box(.06,.05,.05),'glass',0x2a3a40,.04,.13,.12);k.add(cyl(.004,.004,.32,4),'metal',0x222,-.2,.14,.12);k.add(box(.003,.05,.07),'cloth',pc,-.2,.42,.155)}));return}
 // moderno
 const col=0x6a6d55,dk=0x55584a,L=1.26,W=.68,tw=.15,z=W/2-tw/2;
 parts.body.add(mesh(k=>{for(const s of[1,-1])runningGear(k,{L,h:.19,w:tw,z:s*z,n:7,r:.05,sprocket:'rear',ret:2,col:dk});
  k.add(sideG([[-.6,.09],[.48,.09],[.63,.2],[.62,.22],[-.6,.26]],W-.08,.005),'steel',col,0,0,0);
  k.add(topG([[-.62,-W/2],[.5,-W/2],[.6,-W/2+.06],[.6,W/2-.06],[.5,W/2],[-.62,W/2]],.03,0,.003),'steel',col,0,.235,0);
  // faldones laterales con paneles
  for(const s of[1,-1]){const sk=sideG([[-.5,.11],[.5,.11],[.58,.2],[.58,.235],[-.5,.235]],.018,0);k.add(sk,'steel',col,0,0,s*(W/2+.004));
   for(let i=0;i<6;i++)k.add(box(.006,.1,.021),'steel',dk,-.42+i*.17,.172,s*(W/2+.004))}
  for(let i=0;i<6;i++)k.add(box(.012,.006,.34),'metal',0x3a3c32,-.58+i*.022,.268,0);k.add(box(.06,.03,.5),'steel',dk,-.6,.2,0);
  lightsK(k,.6,.24,.24);lightsK(k,.6,.24,-.24);k.add(box(.05,.014,.08),'glass',0x2a3a40,.5,.262,0)}));
 const t=pivot(-.02,.265,0);parts.body.add(t);parts.turret=t;
 t.add(cached('tank7t',k=>{
  // torreta de blindaje compuesto: frontal en cuña, laterales inclinados, cesto trasero
  k.add(topG([[.34,-.09],[.34,.09],[.14,.27],[-.26,.28],[-.38,.23],[-.42,.17],[-.42,-.17],[-.38,-.23],[-.26,-.28],[.14,-.27]],.13,.16,.006),'steel',col,0,0,0);
  k.add(box(.1,.07,.14),'steel',dk,.36,.065,0);gunK(k,.92,.026,.38,.065,{col:dk,sleeve:true,evac:.42,mrs:true});
  for(const s of[1,-1]){k.add(box(.04,.035,.07),'steel',dk,.12,.14,s*.15);smokeK(k,.1,.1,s*.27,s)}
  k.add(cyl(.05,.055,.04,10),'steel',dk,-.1,.13,.11);k.add(box(.06,.035,.035),'glass',0x2a3a40,-.06,.17,.11);k.add(new TH.CylinderGeometry(.006,.006,.14,5).rotateZ(-Math.PI/2),'steel',0x2e312a,-.04,.2,.11);
  k.add(cyl(.04,.045,.03,10),'steel',dk,-.08,.13,-.11);k.add(box(.07,.06,.06),'steel',dk,.02,.16,-.17);k.add(box(.02,.04,.05),'glass',0x2a3a40,.055,.17,-.17);
  // cesto de equipaje y antenas
  for(const s of[1,-1])k.add(box(.2,.05,.008),'metal',0x3a3c32,-.47,.08,s*.18);k.add(box(.008,.05,.36),'metal',0x3a3c32,-.57,.08,0);k.add(box(.2,.04,.3),'cloth',0x6d6550,-.47,.06,0);
  k.add(cyl(.004,.004,.36,4),'metal',0x222,-.34,.13,.16);k.add(cyl(.004,.004,.3,4),'metal',0x222,-.34,.13,-.16);k.add(box(.003,.05,.07),'cloth',pc,-.34,.44,.195);
  k.add(box(.22,.006,.22),'cloth',pc,-.2,.131,0)}))}
// lanzacohetes múltiple sobre camión 6×6 (estilo HIMARS): cabina blindada, contenedor de 6 tubos elevado y estabilizadores
function rocketTruck(parts,pc,tier){const col=tier>=7?0x5e6252:0x6b7148,dk=tier>=7?0x4a4e42:0x565c38;
 parts.body.add(mesh(k=>{
  k.add(box(1.12,.05,.3),'steel',0x2c2e2a,-.05,.19,0);
  // cabina con parabrisas inclinado
  k.add(sideG([[.3,.2],[.62,.2],[.62,.3],[.56,.46],[.34,.47],[.3,.44]],.48,.008),'steel',col,0,0,0);
  for(const s of[1,-1])k.add(box(.14,.08,.004),'glass',0x2a3a44,.47,.39,s*.245);k.add(box(.004,.09,.38),'glass',0x2a3a44,.59,.4,0,0,0,-.62);
  k.add(box(.03,.07,.4),'metal',0x2c2e2a,.63,.25,0);lightsK(k,.63,.29,.17);lightsK(k,.63,.29,-.17);for(const s of[1,-1])k.add(box(.03,.04,.02),'metal',0x222,.5,.44,s*.26);
  for(const s of[1,-1]){k.add(box(.2,.025,.1),'steel',dk,.42,.29,s*.22);k.add(box(.5,.025,.1),'steel',dk,-.25,.29,s*.22)}
  // plataforma, contenedor de cohetes elevado (6 tubos) y estabilizadores
  k.add(box(.62,.06,.46),'steel',dk,-.22,.25,0);k.add(box(.2,.08,.2),'steel',dk,-.12,.32,0);
  const ang=.32;
  k.add(box(.62,.2,.34),'steel',col,-.22,.47,0,0,0,ang);
  const fx=-.22+Math.cos(ang)*.31,fy=.47+Math.sin(ang)*.31;
  for(let i=0;i<2;i++)for(let j=0;j<3;j++)k.add(new TH.CylinderGeometry(.04,.04,.012,10).rotateZ(Math.PI/2+ang),'metal',0x1c1d1a,fx+.004,fy-.05+i*.1,-.1+j*.1);
  for(const s of[1,-1])k.add(box(.05,.12,.04),'steel',dk,-.5,.2,s*.2);
  k.add(box(.22,.012,.2),'cloth',pc,-.32,.505,0,0,0,ang);flagK(k,pc,.35,.47,-.18,.25)}));
 wheels(parts,[[.44,.12,.24],[.44,.12,-.24],[-.2,.12,.24],[-.2,.12,-.24],[-.44,.12,.24],[-.44,.12,-.24]],k=>{tireK(k,.12,.09);for(let a=0;a<12;a++){const an=a/12*6.283;k.add(box(.03,.02,.092),'rubber',0x151515,Math.cos(an)*.115,Math.sin(an)*.115,0,0,0,an)}},'ttire2')}
function mechFallback(parts,pc){hoverTank(parts,pc,true)}
// ---------- artillería
function cannon(parts,pc,tier,type){const long=type==='mangonel';parts.body.add(mesh(k=>{
 if(tier<=4){carriageK(k,tier===4?0x5a4a3a:WOOD);barrelK(k,long?.72:.55,long?.04:.07,-.1,.34,0,tier===3?BRASS:0x3a3d42,'metal');k.add(cyl(long?.05:.085,long?.05:.085,.06,10).rotateZ(Math.PI/2),'metal',tier===3?BRASS:0x3a3d42,-.13,.34,0);
  if(type==='ram'&&tier===3){k.add(box(.12,.22,.3),'planks',WOOD,.08,.28,0)}for(let i=0;i<3;i++)k.add(sph(.035,6,4),'metal',0x222,-.4-i*.07,.05,.25);flagK(k,pc,-.45,.08,-.2,.4)}
 else if(tier===5){k.add(box(.1,.3,.5),'steel',OLIVE,.05,.35,0);carriageK(k,OLIVE2);barrelK(k,long?.3:.7,long?.07:.05,long?.05:-.05,long?.22:.38,0,OLIVE2,'steel');if(long){k.add(box(.3,.02,.3),'steel',OLIVE2,0,.02,0)}k.add(box(.26,.02,.2),'cloth',pc,-.35,.13,0)}
 }));if(tier<=5)wheels(parts,[[0,.16,.21],[0,.16,-.21]],k=>tier<=4?spokedK(k,.16,.05):tireK(k,.15,.07),tier<=4?'swheel':'atire')}
function spArt(parts,pc){const col=0x6f6a4c,dk=0x5a563c;parts.body.add(mesh(k=>{for(const sd of[1,-1])runningGear(k,{L:1.12,h:.19,w:.14,z:sd*.25,n:6,r:.052,sprocket:'front',ret:2,col:dk});
 k.add(sideG([[-.56,.09],[.42,.09],[.57,.19],[.5,.27],[-.56,.27]],.5,.005),'steel',col,0,0,0);for(const sd of[1,-1])k.add(box(1.08,.014,.16),'steel',dk,0,.2,sd*.25);
 k.add(topG([[.26,-.22],[.26,.22],[.1,.27],[-.5,.27],[-.56,.22],[-.56,-.22],[-.5,-.27],[.1,-.27]],.22,.12,.006),'steel',col,-.06,.27,0);
 gunK(k,.82,.03,.18,.39,{col:dk,evac:.55,brake:true});k.add(box(.1,.1,.16),'steel',dk,.22,.39,0);k.add(cyl(.045,.05,.04,10),'steel',dk,-.25,.49,.12);
 k.add(new TH.CylinderGeometry(.006,.006,.12,5).rotateZ(-Math.PI/2),'steel',0x2e312a,-.22,.55,.12);k.add(box(.26,.008,.26),'cloth',pc,-.3,.495,-.04);lightsK(k,.55,.24,.18);lightsK(k,.55,.24,-.18)}))}
function truckBase(k,col,cabW){k.add(box(.3,.26,cabW||.46),'steel',col,.42,.3,0);k.add(box(.04,.12,.4),'glass',0x9fc4d8,.575,.36,0);k.add(box(1.05,.08,.46),'steel',DARK,-.05,.17,0);lightsK(k,.58,.22,.16);lightsK(k,.58,.22,-.16)}
function smartArt(parts,pc){const col=0x6a6f66,dk=0x50554e;parts.body.add(mesh(k=>{for(const sd of[1,-1])runningGear(k,{L:1.1,h:.18,w:.14,z:sd*.25,n:6,r:.05,sprocket:'rear',ret:2,col:dk});
 k.add(sideG([[-.55,.09],[.45,.09],[.58,.18],[.56,.22],[-.55,.25]],.5,.005),'steel',col,0,0,0);for(const sd of[1,-1])k.add(sideG([[-.48,.11],[.5,.11],[.56,.19],[.56,.22],[-.48,.22]],.016,0),'steel',col,0,0,sd*.33);
 k.add(topG([[.3,-.14],[.3,.14],[.12,.25],[-.46,.25],[-.52,.18],[-.52,-.18],[-.46,-.25],[.12,-.25]],.2,.2,.006),'steel',col,-.05,.25,0);
 gunK(k,.9,.03,.24,.35,{col:dk,sleeve:true,brake:true,mrs:true});k.add(box(.09,.09,.13),'steel',dk,.27,.35,0);
 k.add(box(.1,.06,.08),'steel',dk,.0,.47,.14);k.add(box(.02,.04,.06),'glass',0x223040,.05,.48,.14);k.add(box(.03,.02,.3),'neon',CYAN,-.1,.455,0);
 k.add(cyl(.004,.004,.3,4),'metal',0x222,-.4,.45,.18);k.add(box(.24,.008,.24),'cloth',pc,-.28,.452,-.04);lightsK(k,.56,.21,.18);lightsK(k,.56,.21,-.18)}))}
function railgun(parts,pc,plasma){parts.hover=true;parts.body.add(mesh(k=>{k.add(box(1.0,.14,.6),'poly',WHITE,0,.25,0);k.add(box(.95,.03,.62),'neon',CYAN,0,.15,0);
 if(plasma){k.add(cyl(.12,.16,.26,10),'poly',LGREY,-.1,.42,0);k.add(sph(.13,12,10),'neon',0xb06bff,.22,.52,0);barrelK(k,.35,.05,-.05,.52,0,0x2a3036)}
 else{for(const z of[.07,-.07])k.add(box(1.1,.05,.03),'panel',0x2a3036,.25,.45,z);k.add(box(1.0,.02,.03),'neon',CYAN,.28,.45,0);k.add(box(.4,.18,.3),'poly',LGREY,-.25,.4,0)}
 k.add(box(.3,.02,.3),'cloth',pc,-.3,.505,0)}))}
// ---------- comercio
function wagon(parts,pc,tier){parts.body.add(mesh(k=>{k.add(box(.7,.12,.4),'planks',WOOD,-.05,.26,0);if(tier===3){k.add(new TH.CylinderGeometry(.24,.24,.68,12,1,true,0,Math.PI).rotateZ(Math.PI/2).rotateX(Math.PI/2),'cloth',0xe8e0cc,-.05,.32,0);k.add(box(.7,.02,.06),'cloth',pc,-.05,.5,0)}
 else{k.add(box(.6,.3,.42),'planks',0x5a2a22,-.05,.46,0);k.add(box(.64,.03,.46),'planks',DARK,-.05,.62,0);k.add(box(.1,.12,.3),'cloth',pc,-.05,.46,.215);k.add(box(.3,.08,.3),'planks',0x7a5a3a,-.05,.68,0)}
 const H=(x,z)=>{k.add(sph(.08,8,6).scale(1.8,1,.8),'matte',0x6a4a30,x,.42,z);k.add(sph(.05,8,6).scale(1.2,1,.8),'matte',0x6a4a30,x+.14,.5,z);for(const dx of[-.06,.06])for(const dz of[-.03,.03])k.add(cyl(.018,.016,.3,5),'matte',0x5a3a26,x+dx,.2,z+dz)};H(.55,.1);H(.55,-.1);k.add(box(.5,.02,.02),'planks',WOOD,.3,.28,0)}));
 wheels(parts,[[.18,.16,.22],[.18,.16,-.22],[-.28,.16,.22],[-.28,.16,-.22]],k=>spokedK(k,.15,.04),'wwheel')}
function truck(parts,pc,tier){const auto=tier>=7;parts.body.add(mesh(k=>{truckBase(k,auto?WHITE:0x3a5a7a);if(auto){k.add(box(.05,.14,.42),'neon',CYAN,.58,.32,0)}
 k.add(box(.66,.34,.46),auto?'poly':'panel',auto?LGREY:0xc8c0b0,-.22,.4,0);k.add(box(.3,.2,.02),'cloth',pc,-.22,.42,.235);k.add(box(.3,.2,.02),'cloth',pc,-.22,.42,-.235)}));
 wheels(parts,[[.38,.12,.24],[.38,.12,-.24],[-.35,.12,.24],[-.35,.12,-.24]],k=>tireK(k,.12,.08),'ttire')}
function cargoDrone(parts,pc){drone(parts,pc);parts.body.add(mesh(k=>{k.add(box(.22,.16,.2),'panel',0xc8c0b0,0,-.14,0);k.add(box(.23,.05,.21),'cloth',pc,0,-.1,0)}))}
// ---------- barcos
function hullK(k,L,W,H,col,deck){const s=new TH.Shape();s.moveTo(-L/2,-W/2*.85);s.lineTo(L/2-W*.8,-W/2);s.quadraticCurveTo(L/2,-W*.2,L/2+W*.35,0);s.quadraticCurveTo(L/2,W*.2,L/2-W*.8,W/2);s.lineTo(-L/2,W/2*.85);s.closePath();
 const g=new TH.ExtrudeGeometry(s,{depth:H,bevelEnabled:false});g.rotateX(Math.PI/2);g.translate(0,H-.06,0);k.add(g,'steel',col,0,0,0);k.add(box(L*.9,.02,W*.82),'steel',deck||0x6a6e72,-.03,H-.05,0);k.add(box(L*.98,.03,W*.9),'steel',0x7a2a22,-.02,.02,0)}
function shipEra(parts,pc,type,tier){parts.ship=true;parts.legs=[];parts.body.add(mesh(k=>{
 if(type==='galley'){
  if(tier===3){hullK(k,1.9,.62,.34,0x7a5232,0x9a7a52);for(const x of[-.5,.05,.55])k.add(cyl(.025,.03,1.3,6),'timber',0xffffff,x,.3,0);for(const x of[-.5,.05,.55])for(const y of[.75,1.2])k.add(box(.04,.34,.6),'cloth',y>1?0xf2ead8:pc,x+.02,y,0);k.add(box(.4,.3,.6),'planks',0x6a4a2a,-.75,.42,0);for(let i=0;i<4;i++)for(const z of[.3,-.3])k.add(cyl(.03,.03,.1,6).rotateX(Math.PI/2),'metal',DARK,-.4+i*.3,.2,z)}
  else if(tier===4){hullK(k,2.0,.6,.3,0x2a2c30,0x6a5a48);k.add(cyl(.08,.1,.5,8),'metal',DARK,-.1,.5,0);k.add(box(.5,.18,.4),'steel',0x3a3e44,.25,.35,0);barrelK(k,.4,.04,.3,.42,0,DARK);for(const x of[-.6,.6])k.add(cyl(.02,.02,.9,5),'timber',0xffffff,x,.6,0);flagK(k,pc,-.85,.3,0,.4)}
  else if(tier===5){hullK(k,2.3,.5,.28,0x6e7680);k.add(box(.5,.24,.34),'steel',0x7e868e,-.1,.38,0);k.add(box(.2,.3,.16),'steel',0x7e868e,-.1,.6,0);k.add(cyl(.07,.08,.3,8),'steel',0x5e666e,-.45,.45,0);
   for(const x of[.55,-.75]){k.add(box(.2,.1,.18),'steel',0x7e868e,x,.33,0);barrelK(k,.3,.025,x+.08,.36,0,DARK)}flagK(k,pc,-1.05,.26,0,.35)}
  else if(tier===6){hullK(k,2.4,.52,.3,0x7a828a);k.add(box(.7,.3,.4),'steel',0x8a929a,-.15,.4,0);k.add(box(.25,.25,.3),'steel',0x8a929a,-.1,.66,0);k.add(cyl(.12,.12,.04,12),'metal',LGREY,-.1,.82,0);
   for(let i=0;i<4;i++)k.add(box(.06,.04,.06),'metal',DARK,.45+i*.1,.31,0);barrelK(k,.25,.03,.75,.36,0,DARK);k.add(box(.3,.02,.3),'cloth',pc,-.5,.305,0)}
  else if(tier===7){hullK(k,2.4,.54,.3,0x4a5058,0x3a3e44);k.add(box(1.0,.32,.44),'panel',0x4a5058,-.15,.42,0,0,0,0);k.add(box(.5,.24,.36),'panel',0x4a5058,-.1,.66,0);k.add(box(.3,.05,.3),'glass',0x223040,.05,.66,0);
   barrelK(k,.25,.03,.72,.36,0,DARK);k.add(box(.3,.02,.3),'cloth',pc,-.6,.305,0)}
  else{parts.hover=true;hullK(k,2.2,.55,.24,0xe8ecef,0xc8ccd0);k.add(box(1.8,.03,.58),'neon',CYAN,0,.05,0);k.add(box(.7,.26,.42),'poly',WHITE,-.2,.38,0);k.add(sph(.12,10,8),'neon',0xb06bff,.55,.4,0);
   for(const z of[.28,-.28])k.add(box(.5,.3,.03),'poly',LGREY,.2,-.05,z);k.add(box(.3,.02,.3),'cloth',pc,-.4,.515,0)}}
 else if(type==='transport'){
  if(tier===3){hullK(k,1.6,.7,.34,0x7a5232,0x9a7a52);k.add(cyl(.03,.035,1.2,6),'timber',0xffffff,0,.3,0);k.add(box(.04,.5,.62),'cloth',pc,.02,.9,0);k.add(box(.4,.34,.66),'planks',0x6a4a2a,-.55,.45,0)}
  else if(tier===4){hullK(k,1.8,.7,.3,0x2a2c30,0x6a5a48);k.add(box(.7,.22,.5),'planks',0x8a6a48,-.2,.4,0);k.add(cyl(.08,.1,.5,8),'metal',DARK,.1,.5,0);flagK(k,pc,-.8,.3,0,.4)}
  else if(tier===5||tier===6){hullK(k,1.8,.8,.28,0x6e7650);k.add(box(.14,.3,.8),'steel',0x5e6644,.9,.3,0);k.add(box(.3,.3,.3),'steel',0x5e6644,-.7,.45,0);k.add(box(.3,.02,.3),'cloth',pc,-.7,.605,0)}
  else{parts.hover=true;k.add(box(1.6,.2,.8),'poly',0x4a5058,0,.28,0);k.add(new TH.TorusGeometry(.42,.1,6,20).scale(2,1,1).rotateX(Math.PI/2),'rubber',TIRE,0,.14,0);for(const z of[.2,-.2])k.add(cyl(.14,.14,.12,12).rotateZ(Math.PI/2),'panel',0x3a3e44,-.75,.55,z);k.add(box(.4,.24,.5),'glass',0x223040,.45,.45,0);k.add(box(.3,.02,.3),'cloth',pc,-.2,.385,0)}}
 else{// pesquero
  hullK(k,1.3,.5,.26,tier>=7?0xd8dde2:0x3a4a5a,0x7a6a58);k.add(box(.34,.26,.34),'steel',tier>=7?WHITE:0xe8e0d0,-.25,.38,0);k.add(box(.3,.04,.36),'steel',DARK,-.25,.52,0);
  if(tier===4)k.add(cyl(.05,.06,.3,8),'metal',DARK,-.3,.65,0);k.add(cyl(.015,.015,.7,5),'metal',LGREY,.2,.5,0);k.add(cyl(.01,.01,.6,4),'metal',LGREY,.35,.45,0,0,0,-.8);k.add(box(.2,.02,.2),'cloth',pc,-.25,.545,0);if(tier>=7)k.add(box(.3,.03,.3),'solar',0x223040,.05,.3,0)}
 }));if(type==='fishship'){const n=new TH.Mesh(new TH.IcosahedronGeometry(.1,1),new TH.MeshStandardMaterial({color:0xcfc4a8,transparent:true,opacity:.7}));n.position.set(.5,.02,0);parts.body.add(n);parts.net=n}}

// ---------- aviación (6.6): cazas y bombarderos por edad; vuelan alto y se inclinan en los giros (render3d)
function wingG(pts,t){return topG(pts,t||.025,0,0)}
function propK(parts,k,x,y,z,r){const p=pivot(x,y,z);p.add(mesh(k2=>{k2.add(box(.008,r*2,.026),'metal',DARK,0,0,0);k2.add(box(.008,.026,r*2),'metal',DARK,0,0,0);k2.add(cone(.035,.08,8).rotateZ(-Math.PI/2),'steel',LGREY,.02,0,0)}));parts.body.add(p);(parts.props||(parts.props=[])).push(p)}
function fighter(parts,pc,tier){parts.plane=true;parts.body.add(mesh(k=>{
 if(tier===5){// caza de hélice (tipo Spitfire): ala elíptica, cabina de burbuja, deriva redondeada
  const C1=0x5e6a4e;k.add(cylC(.065,.035,1.0,14).rotateZ(-Math.PI/2),'steel',C1,-.02,0,0);k.add(sph(.068,14,10).scale(1.25,1,1),'steel',C1,.47,0,0);
  const el=[];for(let i=0;i<=12;i++){const a=Math.PI*i/12,z=-Math.cos(a)*.66,c=Math.sin(a);el.push([.3-.1*(1-c)+.0,z]);}for(let i=12;i>=0;i--){const a=Math.PI*i/12,z=-Math.cos(a)*.66,c=Math.sin(a);el.push([.3-.26*c-.02,z])}
  k.add(wingG(el,.022),'steel',C1,-.04,-.035,0);
  k.add(wingG([[-.38,-.2],[-.33,-.2],[-.3,0],[-.33,.2],[-.38,.2],[-.44,0]],.016),'steel',C1,0,.005,0);
  k.add(sideG([[-.48,0],[-.34,0],[-.37,.1],[-.42,.16],[-.48,.15]],.018),'steel',C1,0,.01,0);
  k.add(sph(.045,12,8).scale(2,.9,.9),'glass',0x9fc4d8,.12,.065,0);k.add(box(.12,.03,.06),'steel',C1,.0,.06,0);
  for(const z of[.13,-.13]){k.add(cyl(.008,.008,.12,5),'metal',DARK,.18,-.08,z);k.add(cylC(.03,.03,.018,10).rotateX(Math.PI/2),'rubber',TIRE,.18,-.14,z)}
  for(const z of[.48,-.48])k.add(cyl(.05,.05,.004,14),'cloth',pc,.18,-.01,z)}
 else if(tier===6){// caza a reacción (tipo F-15/Su-27): biplaza de dos motores y dos derivas
  const C1=0x8a929a;k.add(topG([[.85,0],[.55,-.05],[.25,-.1],[-.1,-.18],[-.62,-.18],[-.62,.18],[-.1,.18],[.25,.1],[.55,.05]],.1,.4,0),'steel',C1,0,-.04,0);
  k.add(cone(.05,.22,12).rotateZ(-Math.PI/2),'steel',0x6a7078,.82,.005,0);
  k.add(wingG([[.18,-.16],[-.28,-.66],[-.4,-.66],[-.36,-.16],[-.36,.16],[-.4,.66],[-.28,.66],[.18,.16]],.025),'steel',C1,0,-.02,0);
  k.add(wingG([[-.48,-.17],[-.62,-.38],[-.7,-.38],[-.66,-.17],[-.66,.17],[-.7,.38],[-.62,.38],[-.48,.17]],.018),'steel',C1,0,-.01,0);
  for(const z of[.13,-.13]){k.add(sideG([[-.62,0],[-.42,0],[-.55,.26],[-.66,.26]],.018),'steel',C1,0,.05,z);k.add(cylC(.05,.045,.08,12).rotateZ(-Math.PI/2),'metal',DARK,-.66,-.0,z*.55);k.add(box(.26,.08,.08),'steel',0x6a7078,.15,-.04,z*1.05)}
  k.add(sph(.05,12,8).scale(2.4,.8,.85),'glass',0x2e4a60,.42,.06,0);for(const z of[.42,-.42])k.add(box(.1,.012,.08),'cloth',pc,-.25,.0,z)}
 else if(tier===7){// furtivo (tipo F-22): facetas, derivas inclinadas, toberas planas
  const C1=0x5a6068;k.add(topG([[.8,0],[.4,-.1],[.1,-.22],[-.55,-.22],[-.64,-.1],[-.64,.1],[-.55,.22],[.1,.22],[.4,.1]],.09,.55,0),'panel',C1,0,-.04,0);
  k.add(wingG([[.18,-.2],[-.3,-.66],[-.46,-.66],[-.46,-.2],[-.46,.2],[-.46,.66],[-.3,.66],[.18,.2]],.024),'panel',C1,0,-.02,0);
  k.add(wingG([[-.5,-.22],[-.62,-.42],[-.72,-.42],[-.7,-.22],[-.7,.22],[-.72,.42],[-.62,.42],[-.5,.22]],.016),'panel',C1,0,-.01,0);
  for(const z of[.15,-.15]){const f=sideG([[-.62,0],[-.42,0],[-.52,.24],[-.64,.24]],.014);f.rotateX(z>0?-.45:.45);k.add(f,'panel',0x4a5058,0,.03,z)}
  k.add(box(.06,.05,.24),'metal',DARK,-.66,-.01,0);k.add(sph(.05,12,8).scale(2.4,.75,.85),'glass',0xb8902a,.38,.055,0);k.add(box(.14,.012,.14),'cloth',pc,-.25,.055,0)}
 else{// interceptor orbital
  k.add(topG([[.85,0],[.25,-.1],[-.4,-.13],[-.58,0],[-.4,.13],[.25,.1]],.08,.3,0),'poly',WHITE,0,-.03,0);
  k.add(wingG([[.0,-.12],[-.5,-.58],[-.6,-.52],[-.42,-.12],[-.42,.12],[-.6,.52],[-.5,.58],[.0,.12]],.025),'poly',LGREY,0,-.02,0);
  k.add(box(.9,.012,.03),'neon',CYAN,0,0,.13);k.add(box(.9,.012,.03),'neon',CYAN,0,0,-.13);k.add(cylC(.05,.05,.05,10).rotateZ(-Math.PI/2),'neon',0xb06bff,-.6,0,0);
  k.add(sph(.045,12,8).scale(2.2,.7,.8),'glass',0x223040,.35,.04,0);k.add(box(.12,.012,.12),'cloth',pc,-.15,.05,0)}}));
 if(tier===5)propK(parts,null,.56,0,0,.17)}
function bomber(parts,pc,tier){parts.plane=true;parts.big=true;parts.body.add(mesh(k=>{
 if(tier===5){// cuatrimotor
  k.add(cylC(.09,.06,1.5,12).rotateZ(-Math.PI/2),'steel',0x8a8e86,0,0,0);k.add(sph(.09,12,8).scale(1.3,1,1),'glass',0x9fc4d8,.74,0,0);
  k.add(wingG([[.22,-1.0],[.36,-.98],[.38,0],[.36,.98],[.22,1.0],[.02,.3],[.02,-.3]]),'steel',0x8a8e86,0,-.02,0);
  k.add(wingG([[-.62,-.38],[-.52,-.38],[-.5,.38],[-.62,.38]]),'steel',0x8a8e86,0,0,0);k.add(sideG([[-.72,0],[-.5,0],[-.6,.32],[-.74,.32]],.025),'steel',0x8a8e86,0,0,0);
  for(const z of[.36,.7,-.36,-.7])k.add(cylC(.045,.04,.26,10).rotateZ(-Math.PI/2),'steel',0x6a6e66,.36,-.02,z);for(const z of[.75,-.75])k.add(box(.12,.03,.12),'cloth',pc,.28,-.0,z)}
 else if(tier===6){// estratégico de reacción
  k.add(cylC(.08,.07,1.6,12).rotateZ(-Math.PI/2),'steel',LGREY,0,0,0);k.add(cone(.08,.25,12).rotateZ(-Math.PI/2),'steel',LGREY,.8,0,0);
  k.add(wingG([[.35,-.1],[-.25,-1.05],[-.38,-1.05],[-.1,-.1],[-.1,.1],[-.38,1.05],[-.25,1.05],[.35,.1]]),'steel',LGREY,0,.02,0);
  k.add(sideG([[-.82,0],[-.6,0],[-.7,.38],[-.85,.38]],.025),'steel',LGREY,0,.02,0);for(const z of[.4,.65,-.4,-.65])k.add(cylC(.035,.035,.24,8).rotateZ(-Math.PI/2),'metal',DARK,-.05,-.06,z);
  for(const z of[.8,-.8])k.add(box(.1,.03,.1),'cloth',pc,-.2,.02,z)}
 else if(tier===7){// ala volante furtiva
  k.add(topG([[.6,0],[-.1,-1.1],[-.3,-1.1],[-.2,-.8],[-.38,-.55],[-.22,-.3],[-.38,0],[-.22,.3],[-.38,.55],[-.2,.8],[-.3,1.1],[-.1,1.1]],.07,.6,0),'panel',0x3a3e44,0,-.03,0);
  k.add(box(.3,.04,.2),'panel',0x2e3238,.25,.04,0);k.add(box(.14,.012,.14),'cloth',pc,-.05,.045,0)}
 else{k.add(topG([[.75,0],[-.3,-1.0],[-.5,-.8],[-.4,0],[-.5,.8],[-.3,1.0]],.08,.5,0),'poly',WHITE,0,-.03,0);k.add(box(1.0,.012,.04),'neon',CYAN,0,.0,.3);k.add(box(1.0,.012,.04),'neon',CYAN,0,0,-.3);
  for(const z of[.5,-.5])k.add(cylC(.07,.07,.08,12).rotateZ(-Math.PI/2),'neon',0xb06bff,-.42,0,z);k.add(box(.14,.012,.14),'cloth',pc,0,.05,0)}}));
 if(tier===5)for(const z of[.36,.7,-.36,-.7])propK(parts,null,.5,-.02,z,.12)}
// antiaéreos: cañón remolcado, blindado con radar, lanzamisiles y láser
function aaGun(parts,pc,tier){parts.body.add(mesh(k=>{
 if(tier===5){for(const z of[.22,-.22])k.add(cylC(.09,.09,.06,14).rotateX(Math.PI/2),'rubber',TIRE,-.15,.09,z);k.add(box(.5,.06,.3),'steel',OLIVE,0,.13,0);
  for(const a of[0,1.57,3.14,4.71])k.add(box(.32,.03,.04),'steel',OLIVE2,Math.cos(a)*.15,.11,Math.sin(a)*.15,a);k.add(cyl(.1,.12,.12,12),'steel',OLIVE,0,.22,0)}
 else if(tier===6){runningGear(k,{L:.95,h:.2,w:.1,z:.24,n:5,col:0x5a6448});k.add(topG([[.5,-.22],[.5,.22],[-.48,.22],[-.48,-.22]],.14,.15,0),'steel',0x6a7458,0,.18,0)}
 else if(tier===7){for(const x of[.35,0,-.3])for(const z of[.2,-.2])k.add(cylC(.09,.09,.08,14).rotateX(Math.PI/2),'rubber',TIRE,x,.09,z);k.add(box(.95,.1,.4),'steel',SAND,0,.2,0);k.add(box(.25,.2,.38),'steel',SAND,.38,.34,0);k.add(box(.06,.1,.3),'glass',0x2a3a48,.5,.38,0)}
 else{parts.hover=true;k.add(box(.8,.12,.5),'poly',WHITE,0,.18,0);k.add(box(.8,.02,.52),'neon',CYAN,0,.12,0)}
 k.add(box(.12,.012,.12),'cloth',pc,-.3,tier===5?.17:.33,0)}));
 const t=pivot(tier===7?-.12:0,tier===5?.28:tier===6?.33:tier===7?.26:.25,0);parts.body.add(t);parts.turret=t;
 t.add(mesh(k=>{
  if(tier===5){k.add(box(.2,.12,.2),'steel',OLIVE2,0,.04,0);for(const z of[.05,-.05])for(const y of[.06,.12])barrelK(k,.45,.016,.05,y,z,DARK)}
  else if(tier===6){k.add(box(.32,.2,.3),'steel',0x6a7458,0,.08,0);for(const z of[.2,-.2])barrelK(k,.5,.02,.08,.12,z,DARK);k.add(cylC(.12,.12,.02,16).rotateZ(Math.PI/2),'metal',LGREY,-.12,.34,0);k.add(cyl(.012,.012,.12,4),'metal',DARK,-.12,.24,0)}
  else if(tier===7){k.add(box(.5,.24,.36,1),'steel',0xa89a70,0,.14,0,0,0,.45);for(let i=0;i<2;i++)for(let j=0;j<2;j++)k.add(cylC(.05,.05,.02,10).rotateZ(Math.PI/2),'metal',DARK,.24,.18+i*.11-.05,-.08+j*.16)}
  else{k.add(sph(.16,14,10),'poly',LGREY,0,.1,0);barrelK(k,.4,.04,.08,.12,0,0x9aa0a8,'poly');k.add(sph(.05,10,8),'neon',0xff5050,.5,.12,0)}}))}
// submarinos (casi sumergidos: solo asoma la vela) y acorazados con torres triples, chimeneas y puente escalonado
function subK(parts,pc,tier){parts.ship=true;parts.sub=true;parts.legs=[];parts.body.add(mesh(k=>{const col=tier>=7?0x2e3238:tier===6?0x1e2024:0x4a5058,L=tier>=6?2.2:1.9,R=tier>=6?.18:.15;
 k.add(cylC(R,R,L*.62,18).rotateZ(-Math.PI/2),'steel',col,.05,0,0);k.add(sph(R,18,12).scale(1.6,1,1),'steel',col,.05+L*.31,0,0);
 k.add(cylC(R,R*.25,L*.36,18).rotateZ(-Math.PI/2),'steel',col,.05-L*.31-L*.18,0,0);
 const sx=tier===5?.2:.3,sh=tier>=7?.24:.3;k.add(topG([[.24,-.055],[.24,.055],[-.12,.07],[-.2,0],[-.12,-.07]],sh,tier>=7?.25:.08,.006),'steel',col,sx,R*.7,0);
 for(const z of[.16,-.16])k.add(box(.1,.012,.14),'steel',col,sx+.04,R*.7+sh*.62,z);for(const [x,h] of[[.02,.18],[.08,.13],[-.04,.1]])k.add(cyl(.009,.009,h,5),'metal',DARK,sx+x,R*.7+sh+h/2,0);
 const tx=.05-L*.62;for(const r of[0,Math.PI/2])k.add(box(.16,.012,.3).rotateX(r),'steel',col,tx+.08,0,0);k.add(cylC(.02,.02,.05,8).rotateZ(-Math.PI/2),'metal',BRASS,tx-.02,0,0);for(let i=0;i<4;i++)k.add(box(.006,.11,.03).rotateX(i*Math.PI/4),'metal',BRASS,tx-.05,0,0);
 if(tier===5){k.add(box(.12,.05,.08),'metal',DARK,.75,R+.02,0);barrelK(k,.22,.014,.78,R+.05,0,DARK);k.add(box(L*.5,.012,.14),'planks',0x6a6458,.2,R-.005,0)}
 if(tier===6)for(let i=0;i<6;i++)k.add(cyl(.025,.025,.01,8),'metal',DARK,-.35-i*.07,R,0);
 if(tier===8)k.add(box(L*.7,.015,.03),'neon',CYAN,0,R+.01,0);k.add(box(.1,.012,.1),'cloth',pc,sx,R*.7+sh+.005,0)}))}
function turretK(k,x,y,dir,n,col,big){const s=big?1:.75;k.add(cyl(.11*s,.13*s,.05,16),'steel',col,x,y,0);k.add(topG([[.14*s,-.1*s],[.14*s,.1*s],[-.12*s,.12*s],[-.16*s,0],[-.12*s,-.12*s]].map(([a,b])=>[a*dir,b]),.08*s,.15,0),'steel',col,x,y+.04,0);
 for(let i=0;i<n;i++){const z=(i-(n-1)/2)*.05*s;const len=.42*s;k.add(new TH.CylinderGeometry(.012*s,.014*s,len,8).rotateZ(-Math.PI/2*dir),'metal',DARK,x+dir*(.12*s+len/2),y+.085*s,z)}}
function battleship(parts,pc,tier){parts.ship=true;parts.legs=[];parts.body.add(mesh(k=>{const L=3.2,col=tier===8?0xe8ecef:tier===7?0x4a5058:0x78808a,deck=tier===5?0x8a7a5e:0x5a6068;
 hullK(k,L,.62,.34,col,deck);k.add(box(L*.8,.012,.63),'metal',0x3a3e44,-.1,.06,0);
 if(tier===5){// acorazado clásico: dos torres a proa, una a popa, puente escalonado, dos chimeneas
  turretK(k,1.05,.36,1,3,col,true);turretK(k,.7,.46,1,3,col,true);k.add(cyl(.12,.14,.1,16),'steel',col,.7,.36,0);turretK(k,-1.1,.36,-1,3,col,true);
  k.add(box(.8,.12,.46),'steel',col,0,.42,0);k.add(box(.5,.12,.36),'steel',col,.12,.54,0);k.add(box(.3,.14,.26),'steel',col,.22,.67,0);k.add(box(.16,.16,.18),'steel',col,.26,.82,0);k.add(box(.2,.04,.24),'glass',0x2a3a48,.27,.88,0);
  k.add(cyl(.006,.01,.55,5),'metal',DARK,.28,1.1,0);k.add(box(.006,.006,.3),'metal',DARK,.28,1.18,0);for(const x of[-.12,-.38])k.add(cyl(.07,.08,.32,12),'steel',col,x,.6,0);k.add(cyl(.005,.012,.45,5),'metal',DARK,-.6,.7,0);
  for(const x of[.3,0,-.3,-.6])for(const z of[.28,-.28]){k.add(cyl(.03,.035,.04,10),'steel',col,x,.4,z);barrelK(k,.1,.006,x+.02,.43,z,DARK)}}
 else if(tier===6){// crucero lanzamisiles: un cañón, celdas de misiles y radares planos
  turretK(k,1.1,.36,1,1,col,false);for(let i=0;i<4;i++)for(const z of[.1,-.1])k.add(box(.08,.012,.08),'metal',DARK,.75-i*.1,.355,z);
  k.add(box(.9,.22,.44),'panel',col,-.1,.46,0);k.add(topG([[.25,-.18],[.25,.18],[-.2,.18],[-.2,-.18]],.3,.35,0),'panel',col,0,.56,0);for(const z of[.16,-.16])k.add(box(.1,.12,.01),'metal',0x4a5058,.12,.72,z);
  k.add(cyl(.006,.01,.5,5),'metal',DARK,0,1.05,0);k.add(cyl(.07,.08,.24,12),'steel',col,-.45,.66,0);for(let i=0;i<6;i++)for(const z of[.1,-.1])k.add(box(.08,.012,.08),'metal',DARK,-.75-i*.1,.355,z)}
 else if(tier===7){// buque arsenal: cubierta plana llena de celdas
  k.add(box(2.1,.1,.5),'panel',col,-.1,.38,0);for(let i=0;i<12;i++)for(const z of[.14,-.14])k.add(box(.12,.012,.1),'metal',DARK,-1.0+i*.17,.435,z);k.add(topG([[.3,-.2],[.3,.2],[-.2,.2],[-.2,-.2]],.34,.4,0),'panel',col,.75,.43,0)}
 else{k.add(box(1.5,.26,.42),'poly',WHITE,-.2,.44,0);k.add(box(1.7,.02,.44),'neon',CYAN,-.2,.32,0);for(const [x,d] of[[.95,1],[-1.05,-1]]){k.add(sph(.15,14,10),'poly',LGREY,x,.44,0);k.add(new TH.CylinderGeometry(.04,.045,.55,10).rotateZ(-Math.PI/2*d),'poly',0x9aa0a8,x+d*.38,.47,0)}}
 flagK(k,pc,-1.45,.34,0,.4);k.add(box(.2,.012,.2),'cloth',pc,.45,.355,0)}))}
// 7.0: avión de transporte (hélices, reactor, convertiplano, lanzadera) y portaaviones
function airlift(parts,pc,tier){parts.plane=true;parts.big=true;if(tier<6)tier=5;parts.body.add(mesh(k=>{const col=tier===7?0x5a6068:0x7d8478;
 if(tier===5){k.add(cylC(.13,.11,1.5,12).rotateZ(-Math.PI/2),'steel',col,0,0,0);k.add(sph(.13,12,8).scale(1.4,1,1),'steel',col,.72,0,0);k.add(box(.08,.05,.16),'glass',0x223040,.84,.07,0);
  k.add(wingG([[.18,-1.1],[.34,-1.08],[.34,1.08],[.18,1.1]],.03),'steel',col,0,.12,0);k.add(sideG([[-.75,0],[-.5,0],[-.62,.44],[-.78,.44]],.03),'steel',col,0,.05,0);k.add(wingG([[-.8,-.42],[-.66,-.42],[-.66,.42],[-.8,.42]]),'steel',col,0,.08,0);
  for(const z of[.42,.78,-.42,-.78])k.add(cylC(.05,.045,.28,10).rotateZ(-Math.PI/2),'steel',0x5a5e56,.36,.1,z);for(const z of[.85,-.85])k.add(box(.12,.02,.12),'cloth',pc,.24,.15,z)}
 else if(tier===6){k.add(cylC(.14,.11,1.6,12).rotateZ(-Math.PI/2),'steel',LGREY,0,0,0);k.add(cone(.14,.22,12).rotateZ(-Math.PI/2),'steel',LGREY,.9,0,0);k.add(box(.07,.05,.16),'glass',0x223040,.86,.08,0);
  k.add(wingG([[.3,-.1],[-.1,-1.15],[-.22,-1.15],[-.05,-.1],[-.05,.1],[-.22,1.15],[-.1,1.15],[.3,.1]],.03),'steel',LGREY,0,.12,0);k.add(sideG([[-.8,0],[-.58,0],[-.7,.46],[-.84,.46]],.03),'steel',LGREY,0,.05,0);k.add(wingG([[-.88,-.4],[-.74,-.4],[-.74,.4],[-.88,.4]]),'steel',LGREY,0,.49,0);
  for(const z of[.45,.75,-.45,-.75])k.add(cylC(.045,.045,.26,10).rotateZ(-Math.PI/2),'metal',DARK,.02,0,z);for(const z of[.9,-.9])k.add(box(.12,.02,.12),'cloth',pc,-.12,.16,z)}
 else if(tier===7){k.add(box(1.2,.22,.28),'panel',col,0,0,0);k.add(cone(.14,.25,10).rotateZ(-Math.PI/2),'panel',col,.72,0,0);k.add(box(.14,.06,.2),'glass',0x223040,.6,.1,0);
  k.add(wingG([[.1,-.82],[.26,-.82],[.26,.82],[.1,.82]],.03),'panel',col,0,.12,0);k.add(sideG([[-.62,0],[-.42,0],[-.52,.38],[-.64,.38]],.03),'panel',col,0,.05,0);
  for(const z of[.82,-.82])k.add(cylC(.06,.06,.32,10),'panel',DARK,.18,.2,z);k.add(box(.14,.02,.14),'cloth',pc,-.1,.12,0)}
 else{k.add(topG([[.72,0],[.2,-.32],[-.6,-.78],[-.72,-.62],[-.6,0],[-.72,.62],[-.6,.78],[.2,.32]],.18,.6,0),'poly',WHITE,0,-.05,0);k.add(box(1.0,.012,.04),'neon',CYAN,0,.14,.2);k.add(box(1.0,.012,.04),'neon',CYAN,0,.14,-.2);
  for(const z of[.25,-.25])k.add(cylC(.07,.07,.1,12).rotateZ(-Math.PI/2),'neon',0xb06bff,-.62,0,z);k.add(box(.14,.012,.14),'cloth',pc,0,.14,0)}}));
 if(tier===5)for(const z of[.42,.78,-.42,-.78])propK(parts,null,.52,.1,z,.13);if(tier===7)for(const z of[.82,-.82])propK(parts,null,.36,.2,z,.3)}
function carrierK(parts,pc,tier){parts.ship=true;parts.legs=[];if(tier<6)tier=5;parts.body.add(mesh(k=>{const L=3.5,W=.74,col=tier===8?0xe8ecef:tier===7?0x4a5058:0x78808a,deck=tier===8?0x3a4048:0x4c5054,z0=W*.48;
 hullK(k,L,W,.34,col,deck);
 // cubierta de vuelo en ángulo, más ancha que el casco
 k.add(topG([[L/2+.1,-.05],[L/2-.25,-.56],[-L/2-.08,-.56],[-L/2-.08,.5],[L/2-.25,.5]],.06,0,0),'steel',deck,0,.28,0);
 k.add(box(L*.9,.006,.025),'paint',0xe8e2c8,0,.345,-.03);for(let i=-3;i<=3;i++)k.add(box(.12,.006,.025),'paint',0xe8c040,i*.44,.345,-.32);k.add(box(.5,.006,.02),'paint',0xe8e2c8,.9,.345,-.2,.25);
 // isla de mando a estribor
 k.add(box(.55,.34,.15),'steel',col,-.3,.5,z0);k.add(box(.32,.2,.13),'steel',col,-.36,.82,z0);k.add(box(.2,.05,.02),'glass',0x9fc4d8,-.24,.86,z0-.07);k.add(cyl(.012,.018,.36,6),'metal',LGREY,-.4,1.1,z0);k.add(box(.03,.1,.2),'metal',LGREY,-.4,1.22,z0);
 if(tier>=7){k.add(box(.22,.16,.01),'metal',0x3a3e44,-.2,.82,z0-.07);k.add(box(.5,.012,.012),'neon',CYAN,-.3,.725,z0-.08)}
 for(const [x,z] of[[1.3,-.36],[-1.55,-.36],[1.2,.36],[-1.5,.32]]){k.add(cyl(.05,.06,.06,8),'steel',GUN,x,.42,z);barrelK(k,.16,.012,x,.46,z,GUN)}
 k.add(box(.28,.012,.2),'cloth',pc,-.3,.73,z0)}))}
// 8.1: helicópteros (de combate, furtivo y cañonera con turbinas)
function heli(parts,pc,tier){parts.plane=true;parts.low=true;parts.rotors=[];const C1=tier===6?0x5c6a4a:tier===7?0x4a5058:0xe8ecef,C2=tier===6?0x4c583e:tier===7?0x3c4248:0xb4bac2,mt=tier===6?'steel':tier===7?'panel':'poly';parts.body.add(mesh(k=>{
 k.add(sideG([[.62,-.02],[.5,-.13],[-.2,-.14],[-.42,-.02],[-1.02,.05],[-1.04,.11],[-.36,.17],[-.1,.2],[.14,.19],[.34,.1],[.56,.05]],.2,.02),mt,C1,0,0,0);
 k.add(sph(.1,14,10).scale(1.9,1,.95),'glass',0x26394a,.36,.07,0);k.add(box(.03,.14,.2),mt,C2,.22,.1,0);
 k.add(topG([[.16,-.5],[.02,-.52],[-.12,-.5],[-.12,.5],[.02,.52],[.16,.5]],.035,0,0),mt,C2,-.02,-.02,0);
 for(const z of[.3,-.3]){k.add(cylC(.055,.055,.3,12).rotateZ(-Math.PI/2),'metal',DARK,.02,-.08,z);for(let i=0;i<5;i++){const a=i*1.256;k.add(cylC(.011,.011,.01,5).rotateZ(-Math.PI/2),'metal',LGREY,.175,-.08+Math.cos(a)*.032,z+Math.sin(a)*.032)}}
 for(const z of[.46,-.46])for(const y of[-.05,-.1])k.add(cylC(.018,.018,.36,8).rotateZ(-Math.PI/2),'steel',0xd8d4c8,.04,y,z);
 for(const z of[.13,-.13])k.add(cylC(.065,.055,.4,12).rotateZ(-Math.PI/2),mt,C2,-.12,.17,z);
 k.add(sideG([[-1.06,.05],[-.92,.05],[-1.0,.36],[-1.1,.36]],.03),mt,C1,0,0,0);k.add(box(.12,.018,.44),mt,C2,-.94,.1,0);
 k.add(cyl(.05,.05,.05,10),'metal',DARK,.42,-.19,0);barrelK(k,.26,.014,.42,-.18,0,DARK);k.add(cyl(.028,.04,.1,10),'metal',DARK,-.02,.2,0);
 if(tier===6)for(const z of[.17,-.17]){k.add(box(.7,.018,.02),'metal',DARK,.02,-.3,z);for(const x of[.22,-.2])k.add(cyl(.01,.01,.17,5),'metal',DARK,x,-.3,z*.9)}
 if(tier===8){k.add(box(.9,.014,.03),'neon',CYAN,-.1,-.02,.125);k.add(box(.9,.014,.03),'neon',CYAN,-.1,-.02,-.125);k.add(cylC(.05,.05,.06,10).rotateZ(-Math.PI/2),'neon',0xb06bff,-.34,.17,.13);k.add(cylC(.05,.05,.06,10).rotateZ(-Math.PI/2),'neon',0xb06bff,-.34,.17,-.13)}
 k.add(box(.2,.014,.14),'cloth',pc,-.2,.215,0);k.add(box(.12,.1,.215),'cloth',pc,-.62,.03,0);lightsK(k,.62,-.05,0)}));
 const r=pivot(-.02,.31,0);r.add(cached('hrot'+tier,k=>{for(let i=0;i<(tier===6?2:3);i++)k.add(box(1.6,.012,.06).rotateY(i*Math.PI/(tier===6?2:3)),'poly',tier===8?0x9aa0a8:0x1c1e22,0,0,0);k.add(cyl(.05,.05,.04,10),'metal',DARK,0,-.02,0)}));parts.body.add(r);parts.rotors.push(r);
 const tr=pivot(-1.03,.3,.05);tr.add(cached('hrot2',k=>{k.add(box(.03,.34,.01),'poly',0x1c1e22,0,0,0);k.add(box(.34,.03,.01),'poly',0x1c1e22,0,0,0)}));parts.body.add(tr);parts.tailRot=tr}
// héroe: estandarte dorado con el color del reino y aureola en el suelo
A.heroMark=function(g,o,age){const pc=PC[o%8];const f=mesh(k=>{k.add(cyl(.014,.014,1.25,6),'metal',0xe0b84a,-.3,.2,-.02);k.add(sph(.035,10,8),'gold',0xffffff,-.3,1.47,-.02);k.add(box(.02,.36,.3),'cloth',pc,-.3,1.2,.14);k.add(box(.024,.05,.3),'gold',0xffffff,-.3,1.38,.14);k.add(box(.024,.1,.1),'gold',0xffffff,-.3,1.2,.14)});
 g.add(f);const r=new TH.Mesh(new TH.RingGeometry(.42,.5,40).rotateX(-Math.PI/2),new TH.MeshBasicMaterial({color:0xffd56a,transparent:true,opacity:.55,depthWrite:false,blending:TH.AdditiveBlending}));r.position.y=.035;r.renderOrder=2;g.add(r);return g};
// qué edad concreta usa cada tipo (null = modelo clásico)
const STEPS={heli:[0,7,8],airlift:[0,6,7,8],carrier:[0,6,7,8],fighter:[5,6,7,8],bomber:[5,6,7,8],aagun:[5,6,7,8],sub:[5,6,7,8],battleship:[5,6,7,8],scout:[5,6,7,8],knight:[5,6,7,8],ram:[3,4,5,6,7,8],mangonel:[3,4,5,6,7,8],trade:[3,4,5,7,8],galley:[3,4,5,6,7,8],transport:[3,4,5,7],fishship:[4,5,7]};
A.unitEraTier=function(type,age){const s=STEPS[type];if(!s)return null;let t=null;for(const v of s)if(age>=v)t=v;return t};
A.unitEra=function(type,o,age){const tier=A.unitEraTier(type,age);if(tier==null)return null;const g=new TH.Group(),body=new TH.Group();g.add(body);const parts={body};const pc=PC[o%8];
 switch(type){
 case'scout':if(tier===5)jeep(parts,pc,false);else if(tier===6)recon(parts,pc);else if(tier===7)drone(parts,pc);else hoverTank(parts,pc,false);break;
 case'knight':if(tier===8)mechFallback(parts,pc);else tank(parts,pc,tier);break;
 case'ram':if(tier<=5)cannon(parts,pc,tier,'ram');else if(tier===6)spArt(parts,pc);else if(tier===7)rocketTruck(parts,pc,7);else railgun(parts,pc,false);break;
 case'mangonel':if(tier<=5)cannon(parts,pc,tier,'mangonel');else if(tier===6)rocketTruck(parts,pc,6);else if(tier===7)smartArt(parts,pc);else railgun(parts,pc,true);break;
 case'trade':if(tier<=4)wagon(parts,pc,tier);else if(tier<=7)truck(parts,pc,tier);else cargoDrone(parts,pc);break;
 case'fighter':fighter(parts,pc,tier);break;
 case'bomber':bomber(parts,pc,tier);break;
 case'airlift':airlift(parts,pc,tier);break;
 case'heli':heli(parts,pc,Math.max(6,tier));break;
 case'carrier':carrierK(parts,pc,tier);break;
 case'aagun':aaGun(parts,pc,tier);break;
 case'sub':subK(parts,pc,tier);break;
 case'battleship':battleship(parts,pc,tier);break;
 default:shipEra(parts,pc,type,tier)}
 const ring=new TH.Mesh(new TH.RingGeometry(.3,.37,32).rotateX(-Math.PI/2),new TH.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthWrite:false}));ring.position.y=.03;ring.visible=false;ring.renderOrder=2;g.add(ring);parts.ring=ring;
 ring.scale.setScalar(type==='carrier'?3.3:type==='airlift'?2.4:type==='battleship'?3:type==='galley'||type==='transport'||type==='sub'||type==='bomber'?2.3:type==='fishship'||type==='fighter'||type==='heli'?1.7:1.6);
 g.userData.parts=parts;g.userData.era=tier;return g};
})(window);
