// Imperia — vehículos y máquinas de las edades IV a IX: artillería, blindados, drones, camiones y barcos modernos.
// Amplía ImperiaArt con A.unitEra(tipo,jugador,edad): devuelve un modelo (mirando a +X) o null si esa edad usa el modelo clásico.
(function(root){
'use strict';
const A=root.ImperiaArt,TH=root.THREE;if(!A)return;
const {box,cyl,cylC,cone,sph,Kit,M,PC}=A._;
const DARK=0x24262a,GUN=0x3a3d42,OLIVE=0x626d40,OLIVE2=0x525c36,SAND=0xb8a47a,GREY=0x7c828a,LGREY=0xb4bac2,WHITE=0xe8ecef,TIRE=0x1c1c1e,WOOD=0x8a6443,BRASS=0xc8a040,CYAN=0x39f0ff;
// 9.0: chapa de vehículo y de barco con uso: manchas de camuflaje, polvo en los bajos, desconchones y chorretes de óxido. El dibujo va pegado al modelo (no al suelo), así no se desliza al moverse
const UM={};let SHIP=0;
function used(mk,ship){const k=mk+(ship?'S':'');if(UM[k])return UM[k];const src=M[mk],m=A._.std({map:src.map||null,roughness:mk==='poly'?.42:.62,metalness:mk==='poly'?.05:.3});const prev=m.onBeforeCompile,pk=m.customProgramCacheKey?m.customProgramCacheKey():'';
 m.onBeforeCompile=sh=>{prev&&prev(sh);sh.uniforms.uV3=A.ruido3();sh.vertexShader='varying vec3 vU;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvU=position;');
  sh.fragmentShader=`varying vec3 vU;float uChip;
precision highp sampler3D;uniform sampler3D uV3;
float un3(vec3 x){return texture(uV3,x*.03125).r;}
`+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 c=diffuseColor.rgb;float lu=dot(c,vec3(.3,.59,.11)),sa=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
 float n1=un3(vU*vec3(5.,3.5,5.)),n2=un3(vU*vec3(21.,21.,21.)+7.),n3=un3(vU*vec3(62.,62.,62.)),st=un3(vU*vec3(34.,3.,34.)+3.);
 ${ship?`c*=.82+.3*n2;float wl=smoothstep(.17,.02,vU.y+n2*.08);c=mix(c,vec3(.2,.085,.035),wl*.55*smoothstep(.35,.7,n1));c=mix(c,vec3(.25,.11,.05),smoothstep(.63,.8,st)*.5*smoothstep(.02,.3,vU.y));`
  :`float ol=smoothstep(.02,.06,c.g-c.b)*smoothstep(-.06,.0,c.g-c.r+.03)*step(lu,.4)*step(.03,lu);c=mix(c,c*vec3(.5,.55,.5),ol*smoothstep(.52,.56,n1));c=mix(c,vec3(.2,.125,.065),ol*.7*smoothstep(.43,.39,n1));
  c*=.8+.34*n2;c*=1.-.28*smoothstep(.5,.78,st);float md=smoothstep(.34,.03,vU.y+n1*.18-.06);c=mix(c,vec3(.27,.2,.13)*(.7+.6*n3),md*.72);`}
 uChip=smoothstep(.7,.76,n3*.62+n2*.38)*step(.02,sa+.02);c=mix(c,vec3(.36,.35,.33),uChip*.55);diffuseColor.rgb=c;}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.22*(un3(vU*11.)-.4)-.25*uChip,.2,1.);')};
 m.customProgramCacheKey=()=>pk+'usado'+(ship?1:0);return UM[k]=m}
const km=(mat)=>(mat==='steel'||mat==='poly'||mat==='panel'||mat==='camo')?used(mat==='camo'?'steel':mat,SHIP):M[mat]||M.matte;
// materiales de un vehículo destruido: el mismo modelo, quemado
A.quemar=function(g){if(!A._cq){A._cq=A._.std({color:0x6e6257,roughness:.97});A.patina(A._cq,.9,.3)}g.traverse(o=>{if(o.isMesh&&o.material&&!o.material.isMeshBasicMaterial&&!o.userData.nq)o.material=A._cq})};
// piezas finas que no aportan sombra visible: cada una costaba un dibujado más en la pasada de sombras
const NOSH={glass:1,neon:1,cloth:1,paint:1,rubber:1,window:1};
// 9.0: la geometría de cada vehículo (tipo, dueño y edad) se construye una vez y la comparten todos los iguales: crear tropas no da tirones ni deja geometrías huérfanas
const GEO=new Map();let CK=null,CN=0;
function mesh(build){let gs=null;const ck=CK&&CK+'#'+CN++;if(ck)gs=GEO.get(ck);if(!gs){const k=new Kit();build(k);gs=k.geos();if(ck)GEO.set(ck,gs)}const g=new TH.Group();for(const m in gs){const me=new TH.Mesh(gs[m],km(m));me.castShadow=!NOSH[m];me.receiveShadow=true;g.add(me)}return g}
function pivot(x,y,z){const g=new TH.Group();g.position.set(x,y,z);return g}
const cache=new Map();
function cached(key,build){let g=cache.get(key);if(!g){const c=CK;CK=null;g=mesh(build);CK=c;cache.set(key,g)}return g.clone()}
// ---------- piezas
function tireK(k,r,w){k.add(new TH.CylinderGeometry(r,r,w*.72,18).rotateX(Math.PI/2),'rubber',TIRE,0,0,0);k.add(new TH.CylinderGeometry(r*.9,r*.9,w,18).rotateX(Math.PI/2),'rubber',0x232323,0,0,0);
 for(let a=0;a<14;a++){const an=a/14*6.283;k.add(box(r*.13,r*.2,w*.86),'rubber',0x151515,Math.cos(an)*r*.97,Math.sin(an)*r*.97,0,0,0,an)}
 k.add(new TH.CylinderGeometry(r*.56,r*.56,w+.008,14).rotateX(Math.PI/2),'metal',0x6a6f62,0,0,0);k.add(new TH.CylinderGeometry(r*.4,r*.4,w+.014,12).rotateX(Math.PI/2),'metal',0x34372f,0,0,0);k.add(new TH.CylinderGeometry(r*.17,r*.2,w+.03,8).rotateX(Math.PI/2),'metal',0x6a6f62,0,0,0)}
function spokedK(k,r,w,col){k.add(new TH.TorusGeometry(r-.012,.02,6,22),'planks',col||WOOD,0,0,0);k.add(new TH.CylinderGeometry(r+.01,r+.01,w*.7,22,1,true).rotateX(Math.PI/2),'metal',0x3c3e42,0,0,0);k.add(new TH.CylinderGeometry(.03,.03,w,8).rotateX(Math.PI/2),'metal',0x505358,0,0,0);for(let i=0;i<6;i++)k.add(box(.014,r*2,.014),'planks',col||WOOD,0,0,0,0,0,i*Math.PI/6)}
function wheels(parts,list,build,key){parts.wheels=parts.wheels||[];for(const [x,y,z] of list){const w=pivot(x,y,z);const cw=cached(key,build);cw.traverse(o=>{o.castShadow=false});w.add(cw);parts.body.add(w);parts.wheels.push(w)}}
function caps2(r,l){return new TH.CapsuleGeometry(r,l,4,10)}
function trackK(k,L,h,w,z,col){return runningGear(k,{L,h,w,z,n:5,r:h*.3,sprocket:'rear',ret:1,col:col===0x444||col===0x3a3a3a?0x4a4e48:col})}
function barrelK(k,len,r,x,y,z,col,mat){k.add(new TH.CylinderGeometry(r,r*1.05,len,10).rotateZ(-Math.PI/2),mat||'metal',col||GUN,x+len/2,y,z)}
function carriageK(k,col){for(const s of[1,-1]){k.add(sideG([[.2,.3],[.08,.38],[-.12,.3],[-.62,.09],[-.64,.03],[-.54,.03],[-.05,.2],[.16,.22]],.04,.002),'planks',col||WOOD,0,0,s*.105);for(const x of[.1,-.12,-.4])k.add(box(.03,.09,.046),'metal',0x34363a,x,x<-.3?.13:.26,s*.105)}
 for(const x of[.12,-.18,-.45])k.add(box(.05,.05,.2),'planks',col||WOOD,x,x<-.4?.1:.24,0);k.add(cyl(.018,.018,.46,8).rotateX(Math.PI/2),'metal',0x34363a,0,.16,-.23)}
// tubo torneado: culata, molduras y boca; el perfil gira alrededor del eje
function tuboK(k,len,r,x,y,ang,col){const P=[[0,0],[.5,.02],[.62,.05],[1.28,.07],[1.34,.1],[1.24,.13],[1.2,.36],[1.3,.375],[1.3,.4],[1.08,.42],[.98,.62],[1.06,.635],[1.06,.655],[.88,.67],[.8,.92],[1.02,.96],[1.06,.99],[.95,1],[.5,1],[.48,.93],[0,.93]].map(([a,b])=>new TH.Vector2(a*r,b*len));
 const g=new TH.LatheGeometry(P,18).rotateZ(-Math.PI/2);k.add(g,'metal',col,x,y,0,0,0,ang);k.add(sph(r*.42,8,6),'metal',col,x-Math.cos(ang)*r*.5,y-Math.sin(ang)*r*.5,0);k.add(cyl(r*.24,r*.24,r*3.6,8).rotateX(Math.PI/2),'metal',col,x+Math.cos(ang)*len*.42,y+Math.sin(ang)*len*.42,-r*1.8)}
function flagK(k,pc,x,y,z,h){k.add(cyl(.008,.008,h||.35,4),'metal',LGREY,x,y,z);k.add(box(.005,.09,.13),'cloth',pc,x,y+(h||.35)-.06,z+.07)}
function lightsK(k,x,y,z,col){k.add(box(.02,.04,.05),'neon',col||0xfff2c8,x,y,z)}
// ---------- vehículos terrestres
function jeep(parts,pc,camo){const D2=0x55612f;parts.body.add(mesh(k=>{
 k.add(sideG([[-.4,.17],[.4,.17],[.41,.32],[.12,.345],[.08,.27],[-.1,.27],[-.13,.33],[-.4,.33]],.34,.006),'steel',OLIVE,0,0,0);
 for(const s of[1,-1]){k.add(sideG([[.14,.27],[.2,.335],[.4,.32],[.43,.26],[.4,.26],[.36,.3],[.24,.3],[.18,.26]],.09,.003),'steel',D2,0,0,s*.21);k.add(box(.2,.035,.09),'steel',D2,-.29,.315,s*.21);
  k.add(cyl(.026,.026,.012,10).rotateZ(-Math.PI/2),'neon',0xfff2c8,.408,.275,s*.12);k.add(box(.1,.07,.09),'leather',0x4a4030,-.06,.31,s*.09);k.add(box(.025,.12,.09),'leather',0x4a4030,-.115,.37,s*.09)}
 for(let i=0;i<7;i++)k.add(box(.008,.07,.01),'metal',DARK,.418,.255,-.06+i*.02);k.add(box(.03,.035,.42),'steel',D2,.45,.2,0);k.add(box(.03,.035,.36),'steel',D2,-.43,.2,0);
 k.add(box(.012,.012,.34),'steel',D2,.06,.475,0,0,0,-.2);k.add(box(.006,.1,.3),'glass',0x9fc4d8,.075,.42,0,0,0,.2);for(const s of[1,-1])k.add(box(.012,.14,.012),'steel',D2,.075,.41,s*.165,0,0,.2);
 k.add(new TH.TorusGeometry(.04,.006,5,12).rotateY(Math.PI/2),'metal',DARK,.02,.38,.09,0,0,-.4);
 k.add(cyl(.012,.016,.24,6),'metal',DARK,-.24,.3,0);k.add(box(.17,.035,.035),'metal',DARK,-.22,.555,0);barrelK(k,.2,.009,-.14,.56,0,DARK);k.add(box(.05,.05,.03),'steel',D2,-.24,.54,.04);
 k.add(new TH.CylinderGeometry(.1,.1,.06,14).rotateZ(Math.PI/2),'rubber',TIRE,-.45,.31,.05);k.add(box(.09,.12,.05),'steel',D2,-.44,.31,-.13);k.add(box(.16,.012,.2),'cloth',pc,.27,.345,0);flagK(k,pc,-.38,.32,-.17,.32)}));
 wheels(parts,[[.27,.115,.21],[.27,.115,-.21],[-.27,.115,.21],[-.27,.115,-.21]],k=>tireK(k,.115,.075),'jtire2')}
function recon(parts,pc){const D2=0x5a6638;parts.body.add(mesh(k=>{
 // casco en quilla de barco, ocho ruedas y torreta con cañón ligero
 k.add(sideG([[-.55,.2],[-.46,.14],[.42,.14],[.62,.24],[.46,.35],[-.5,.36],[-.57,.3]],.36,.006),'steel',OLIVE,0,0,0);
 k.add(topG([[.44,-.17],[.44,.17],[.3,.24],[-.5,.24],[-.5,-.24],[.3,-.24]],.13,.045,.004),'steel',OLIVE,0,.225,0);
 for(const s of[1,-1]){k.add(box(.78,.016,.1),'steel',D2,-.05,.245,s*.24);k.add(box(.2,.06,.05),'steel',D2,-.3,.3,s*.245);k.add(cyl(.018,.018,.3,8).rotateZ(Math.PI/2),'metal',0x4a3a30,-.05,.29,s*.255);lightsK(k,.53,.29,s*.13);k.add(box(.03,.03,.05),'metal',DARK,.5,.315,s*.13);k.add(box(.06,.012,.09),'glass',0x1c2a34,.36,.362,s*.08)}
 k.add(box(.1,.02,.3),'steel',D2,-.42,.365,0);for(let i=0;i<5;i++)k.add(box(.012,.012,.26),'metal',DARK,-.38-i*.022,.38,0);k.add(box(.2,.012,.24),'cloth',pc,-.24,.366,0);flagK(k,pc,-.5,.36,-.18,.3)}));
 const t=pivot(.06,.36,0);parts.body.add(t);parts.turret=t;t.add(cached('trec',k=>{k.add(cyl(.15,.16,.03,16),'steel',D2,0,0,0);k.add(topG([[.17,-.07],[.17,.07],[.02,.14],[-.15,.11],[-.15,-.11],[.02,-.14]],.1,.03,.004),'steel',OLIVE,0,.03,0);
  gunK(k,.42,.014,.15,.08,{col:DARK,brake:true});barrelK(k,.16,.007,.15,.09,.045,DARK);k.add(cyl(.045,.045,.02,12),'steel',D2,-.05,.13,.04);smokeK(k,.1,.09,.12,1);smokeK(k,.1,.09,-.12,-1);k.add(cyl(.003,.003,.32,4),'metal',DARK,-.13,.12,-.08)}));
 wheels(parts,[.38,.14,-.12,-.38].flatMap(x=>[[x,.115,.25],[x,.115,-.25]]),k=>tireK(k,.115,.085),'rtire2')}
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
 if(tier<=4){carriageK(k,tier===4?0x5a4a3a:WOOD);const col=tier===3?0xb08a3c:0x34373b;tuboK(k,long?.84:.62,long?.052:.082,-.2,.35,long?.12:.05,col);
  if(type==='ram'&&tier===3){for(const s of[1,-1])k.add(box(.05,.26,.15),'planks',WOOD,.13,.36,s*.17,0,0,.12);k.add(box(.05,.09,.2),'planks',WOOD,.13,.27,0,0,0,.12)}
  for(let i=0;i<6;i++)k.add(sph(.036,8,6),'metal',0x222428,-.42-(i%3)*.074,i<5?.035:.09,.25+(i>2?.068:0));k.add(cyl(.055,.06,.12,10),'planks',0x6a4a2c,-.5,0,-.27);k.add(new TH.TorusGeometry(.058,.006,5,12).rotateX(Math.PI/2),'metal',DARK,-.5,.08,-.27);
  k.add(cyl(.008,.008,.62,5).rotateZ(Math.PI/2),'planks',0x8a6a42,.28,.235,.145);k.add(cyl(.03,.03,.08,8).rotateZ(Math.PI/2),'cloth',0x5a5048,.3,.235,.145);flagK(k,pc,-.45,.08,-.2,.4)}
 else{const D2=0x545e36;for(const s of[1,-1]){k.add(sideG([[.06,.22],[-.02,.24],[-.72,.07],[-.78,.02],[-.68,.02],[0,.14]],.045,.002),'steel',D2,0,0,s*.12,s*.16);k.add(box(.08,.12,.05),'steel',D2,-.74,.07,s*.24)}
  if(long){k.add(box(.3,.03,.36),'steel',D2,.06,.03,0);tuboG(k,.46,.075,-.12,.2,.72,OLIVE2);for(const s of[1,-1])k.add(cyl(.018,.018,.36,8),'steel',D2,.12,.12,s*.1,0,0,.5);k.add(box(.12,.06,.22),'steel',D2,-.06,.2,0)}
  else{// escudo de dos chapas con ventana de puntería, cuna y freno
   for(const s of[1,-1])k.add(topG([[.012,-.13],[.012,.13],[-.012,.13],[-.012,-.13]],.34,.0,.002),'steel',OLIVE,.1-.02,.2,s*.18,s*-.22);k.add(box(.02,.12,.12),'steel',OLIVE,.105,.26,0);
   gunK(k,.78,.03,-.1,.38,{col:OLIVE2,brake:true});k.add(box(.46,.05,.07),'steel',D2,.06,.33,0);k.add(cyl(.02,.02,.36,8).rotateZ(-Math.PI/2),'steel',D2,.1,.425,0);k.add(box(.12,.1,.1),'steel',DARK,-.15,.38,0);k.add(new TH.TorusGeometry(.04,.006,5,12),'metal',DARK,-.08,.33,.09)}
  for(let i=0;i<4;i++)k.add(cyl(.018,.018,.13,8).rotateZ(Math.PI/2),'metal',0xb08a3c,-.36,.03+(i>2?.036:0),.3+(i%3)*.04);k.add(box(.2,.09,.14),'planks',0x6a6238,-.42,.045,-.33);k.add(box(.2,.012,.16),'cloth',pc,-.3,.235,0)}
 }));if(tier<=5)wheels(parts,[[0,.17,.22],[0,.17,-.22]],k=>tier<=4?spokedK(k,.17,.05):tireK(k,.16,.07),tier<=4?'swheel':'atire2')}
function tuboG(k,len,r,x,y,ang,col){const g=new TH.CylinderGeometry(r,r*1.12,len,16,1,true).rotateZ(-Math.PI/2).translate(len/2,0,0);k.add(g,'steel',col,x,y,0,0,0,ang);k.add(new TH.CylinderGeometry(r*.84,r*.84,len*.96,16).rotateZ(-Math.PI/2).translate(len*.48,0,0),'matte',0x0c0c0c,x,y,0,0,0,ang);k.add(new TH.TorusGeometry(r,r*.13,6,18).rotateY(Math.PI/2).translate(len,0,0),'steel',col,x,y,0,0,0,ang);k.add(sph(r*1.12,12,8),'steel',col,x,y,0)}
function spArt(parts,pc){const col=0x6f6a4c,dk=0x5a563c;parts.body.add(mesh(k=>{for(const sd of[1,-1])runningGear(k,{L:1.12,h:.19,w:.14,z:sd*.25,n:6,r:.052,sprocket:'front',ret:2,col:dk});
 k.add(sideG([[-.56,.09],[.42,.09],[.57,.19],[.5,.27],[-.56,.27]],.5,.005),'steel',col,0,0,0);for(const sd of[1,-1])k.add(box(1.08,.014,.16),'steel',dk,0,.2,sd*.25);
 k.add(topG([[.26,-.22],[.26,.22],[.1,.27],[-.5,.27],[-.56,.22],[-.56,-.22],[-.5,-.27],[.1,-.27]],.22,.12,.006),'steel',col,-.06,.27,0);
 gunK(k,.82,.03,.18,.39,{col:dk,evac:.55,brake:true});k.add(box(.1,.1,.16),'steel',dk,.22,.39,0);k.add(cyl(.045,.05,.04,10),'steel',dk,-.25,.49,.12);
 k.add(new TH.CylinderGeometry(.006,.006,.12,5).rotateZ(-Math.PI/2),'steel',0x2e312a,-.22,.55,.12);k.add(box(.26,.008,.26),'cloth',pc,-.3,.495,-.04);lightsK(k,.55,.24,.18);lightsK(k,.55,.24,-.18)}))}
function truckBase(k,col,cabW,modern){const w=cabW||.44,d=(new TH.Color(col)).multiplyScalar(.72).getHex();
 k.add(box(1.12,.05,.2),'metal',0x26282a,-.04,.17,0);for(const s of[1,-1]){k.add(box(.2,.09,.08),'steel',0x34383a,.08,.16,s*.17);k.add(box(.03,.03,.02),'metal',DARK,.4,.42,s*(w/2+.02))}
 if(modern)k.add(sideG([[.24,.17],[.6,.17],[.61,.3],[.54,.55],[.26,.57]],w,.01),'poly',col,0,0,0);
 else{k.add(sideG([[.2,.18],[.4,.18],[.4,.34],[.36,.5],[.22,.52],[.2,.4]],w,.008),'steel',col,0,0,0);k.add(sideG([[.39,.2],[.62,.2],[.62,.32],[.58,.35],[.39,.36]],w*.62,.01),'steel',col,0,0,0);
  for(const s of[1,-1]){k.add(sideG([[.36,.18],[.38,.25],[.44,.29],[.56,.29],[.62,.24],[.64,.18],[.6,.18],[.58,.22],[.44,.22],[.41,.18]],.1,.003),'steel',d,0,0,s*.18);k.add(cyl(.026,.026,.02,12).rotateZ(-Math.PI/2),'neon',0xfff2c8,.62,.265,s*.115)}
  for(let i=0;i<6;i++)k.add(box(.008,.09,.012),'metal',LGREY,.632,.27,-.055+i*.022)}
 k.add(box(.006,.11,w*.86),'glass',0x86a8ba,modern?.585:.392,modern?.44:.43,0,0,0,modern?.26:.22);for(const s of[1,-1])k.add(box(.12,.09,.006),'glass',0x86a8ba,modern?.4:.29,.43,s*(w/2+.008));
 k.add(box(.03,.04,w+.02),'metal',DARK,.65,.185,0);if(modern)for(const s of[1,-1])lightsK(k,.62,.25,s*.15)}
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
function wagon(parts,pc,tier){parts.body.add(mesh(k=>{k.add(box(.7,.12,.4),'planks',WOOD,-.05,.26,0);if(tier===3){k.add(new TH.CylinderGeometry(.24,.24,.68,14,1,true,0,Math.PI).rotateZ(Math.PI/2),'cloth',0xe8e0cc,-.05,.32,0);k.add(box(.7,.02,.06),'cloth',pc,-.05,.5,0)}
 else{k.add(box(.6,.3,.42),'planks',0x5a2a22,-.05,.46,0);k.add(box(.64,.03,.46),'planks',DARK,-.05,.62,0);k.add(box(.1,.12,.3),'cloth',pc,-.05,.46,.215);k.add(box(.3,.08,.3),'planks',0x7a5a3a,-.05,.68,0)}
 const H=(x,z,c)=>{const c2=new TH.Color(c).multiplyScalar(.55).getHex();k.add(caps2(.085,.2).rotateZ(Math.PI/2),'matte',c,x,.36,z);k.add(sph(.09,10,8),'matte',c,x-.11,.375,z);k.add(sph(.085,10,8),'matte',c,x+.11,.37,z);k.add(caps2(.045,.14),'matte',c,x+.2,.48,z,0,0,-.62);k.add(caps2(.032,.1),'matte',c,x+.3,.55,z,0,0,-1.95);k.add(box(.03,.17,.014),'matte',c2,x+.165,.52,z,0,0,-.62);k.add(cone(.014,.04,5),'matte',c,x+.25,.6,z);k.add(caps2(.016,.16),'matte',c2,x-.21,.3,z,0,0,.25);
  for(const [dx,a] of[[-.13,.12],[-.1,-.16],[.1,.14],[.13,-.12]])for(const q of[dx<0===a>0?.045:-.045]){k.add(cyl(.019,.03,.17,6),'matte',c,x+dx,.15,z+q,0,0,a*.4);k.add(cyl(.015,.018,.16,6),'matte',c2,x+dx+a*.05,0,z+q)}k.add(new TH.TorusGeometry(.075,.014,6,14).rotateY(Math.PI/2),'leather',0x3a2a1c,x+.15,.41,z,0,0,-.3)};H(.62,.12,0x7a5230);H(.62,-.12,0x5c3c24);for(const z of[.2,-.2,0])k.add(box(.6,.018,.018),'planks',WOOD,.5,.31,z)}));
 wheels(parts,[[.18,.16,.22],[.18,.16,-.22],[-.28,.16,.22],[-.28,.16,-.22]],k=>spokedK(k,.15,.04),'wwheel')}
function truck(parts,pc,tier){const auto=tier>=7;parts.body.add(mesh(k=>{truckBase(k,auto?0xdfe4e6:0x3a5a7a,.44,auto);k.add(box(.72,.035,.48),'steel',0x3a3d40,-.23,.215,0);
 if(auto){k.add(box(.7,.36,.47),'panel',LGREY,-.23,.42,0);for(let i=0;i<9;i++)for(const s of[1,-1])k.add(box(.012,.33,.012),'panel',0x9aa0a6,-.55+i*.08,.42,s*.24);k.add(box(.008,.02,.42),'neon',CYAN,.6,.31,0);k.add(box(.24,.2,.006),'cloth',pc,-.23,.42,.249);k.add(box(.24,.2,.006),'cloth',pc,-.23,.42,-.249);k.add(box(.3,.012,.24),'solar',0x223040,-.23,.606,0)}
 else{for(const s of[1,-1]){k.add(box(.7,.13,.016),'planks',0x7a5c3a,-.23,.3,s*.235);for(let i=0;i<4;i++)k.add(box(.02,.15,.024),'planks',0x5a4028,-.54+i*.2,.3,s*.24)}k.add(box(.016,.13,.47),'planks',0x7a5c3a,-.58,.3,0);
  // toldo de lona con arcos
  k.add(new TH.CylinderGeometry(.24,.24,.62,14,1,true,0,Math.PI).rotateZ(Math.PI/2),'canvas',0xa79c78,-.22,.36,0,0,0,0,1,1.05,.97);for(let i=0;i<4;i++)k.add(new TH.TorusGeometry(.238,.009,4,14,Math.PI).rotateY(Math.PI/2),'canvas',0x7f7656,-.5+i*.19,.365,0,0,0,0,1,1.06,.98);
  k.add(box(.13,.012,.5),'cloth',pc,-.22,.615,0);k.add(box(.1,.1,.12),'planks',0x8a6a42,-.5,.36,.08);k.add(cyl(.045,.045,.12,10),'metal',0x4a5a3a,-.52,.3,-.1)}}));
 wheels(parts,[[.47,.12,.21],[.47,.12,-.21],[-.18,.12,.21],[-.18,.12,-.21],[-.45,.12,.21],[-.45,.12,-.21]],k=>tireK(k,.12,.08),'ttire3')}
function cargoDrone(parts,pc){drone(parts,pc);parts.body.add(mesh(k=>{k.add(box(.22,.16,.2),'panel',0xc8c0b0,0,-.14,0);k.add(box(.23,.05,.21),'cloth',pc,0,-.1,0)}))}
// ---------- barcos
function hullK(k,L,W,H,col,deck,o){o=o||{};// casco de cuadernas: proa lanzada, amura abierta, línea de flotación pintada y borda
 const madera=o.madera,N=18,R=6,mat=madera?'planks':'steel',top=H-.06+(madera?.05:0);const half=t=>{const b=t<.72?1-.12*Math.pow(1-t/.72,2):Math.sqrt(Math.max(0,1-Math.pow((t-.72)/.28,1.9)));return b*W/2};
 const sec=(t,q)=>{const y=-.16+q*(top+.16)+(madera?.16*Math.pow(Math.abs(t-.42)/.58,2.4):.09*Math.pow(Math.max(0,t-.45)/.55,2))*q;const f=q<.35?.62+.38*Math.sin(q/.35*1.571):1+.05*(q-.35);const x=-L/2+t*(L+W*.32*q*(t>.6?(t-.6)/.4:0));return[x,y,half(t)*f*(t>.72?.55+.45*q:1)]};
 const pos=[],uv=[];const V=(a,b,c)=>{for(const p of[a,b,c]){pos.push(p[0],p[1],p[2]);uv.push(p[0]*1.6,p[1]*1.6)}};
 for(const s of[1,-1])for(let i=0;i<N;i++)for(let j=0;j<R;j++){const A1=sec(i/N,j/R),B1=sec((i+1)/N,j/R),C1=sec((i+1)/N,(j+1)/R),D1=sec(i/N,(j+1)/R);for(const p of[A1,B1,C1,D1])p[2]*=s;if(s>0){V(A1,B1,C1);V(A1,C1,D1)}else{V(A1,C1,B1);V(A1,D1,C1)}}
 for(let j=0;j<R;j++){const A1=sec(0,j/R),B1=sec(0,(j+1)/R);const m1=[A1[0],A1[1],-A1[2]],m2=[B1[0],B1[1],-B1[2]];V(A1,B1,m2);V(A1,m2,m1)}
 const g=new TH.BufferGeometry();g.setAttribute('position',new TH.Float32BufferAttribute(pos,3));g.setAttribute('uv',new TH.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 // dos colores: obra viva por debajo de la flotación
 k.add(g,mat,col,0,0,0);k._casco=k._casco||[];const list=k.bins.get(mat),q=list[list.length-1],c=q.attributes.color,py=q.attributes.position,rj=new TH.Color(madera?0x3a2a1c:0x6a2018);for(let i=0;i<c.count;i++)if(py.getY(i)<.045)c.setXYZ(i,rj.r,rj.g,rj.b);
 const sh=[];for(let i=0;i<=N;i++){const p=sec(i/N,.86);sh.push([p[0]*.985,p[2]*.95])}const pl=sh.concat(sh.slice(0,-1).reverse().map(([a,b])=>[a,-b]));const y0=top-.05+(madera?.0:.02);k.add(topG(pl,.02,0,0),madera?'planks':(o.cubiertaMadera?'planks':'steel'),deck||0x6a6e72,0,y0,0);
 // barandilla o regala
 for(let i=0;i<N;i+=1){const a=sec(i/N,1),b=sec((i+1)/N,1);for(const s of[1,-1]){const dx=b[0]-a[0],dy=b[1]-a[1],dz=(b[2]-a[2])*s,l=Math.hypot(dx,dz)+.004,ry=-Math.atan2(dz,dx);if(madera)k.add(box(l,.035,.028),'planks',0x4a331f,(a[0]+b[0])/2,(a[1]+b[1])/2+.01,(a[2]+b[2])/2*s,ry,0,Math.atan2(dy,l));
  else{k.add(box(l,.006,.006),'metal',LGREY,(a[0]+b[0])/2,(a[1]+b[1])/2+.07,(a[2]+b[2])/2*s*.97,ry,0,Math.atan2(dy,l));k.add(box(.006,.07,.006),'metal',LGREY,a[0],a[1]+.035,a[2]*s*.97)}}}
 if(!madera&&!o.liso)for(let i=3;i<N-3;i++)for(const s of[1,-1]){const p=sec(i/N,.72);k.add(cyl(.013,.013,.01,8).rotateX(Math.PI/2),'glass',0x18242c,p[0],p[1],p[2]*s*1.0-(s<0?.006:.002))}
 return top}
// vela hinchada por el viento, con vergas, costuras y jarcia
function velaK(k,x,y,w,h,col,b){const n=8,g=new TH.PlaneGeometry(w,h,n,n).rotateY(Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getZ(i)/w*2,v=p.getY(i)/h*2;p.setX(i,(b||.13)*(1-u*u)*(1-v*v*.8));p.setZ(i,p.getZ(i)*(1-.08*(v+1)))}g.computeVertexNormals();const g2=g.toNonIndexed();k.add(g2,'cloth',col,x,y,0);
 const bk=g.clone();bk.index.array.reverse();bk.computeVertexNormals();k.add(bk.toNonIndexed(),'cloth',col,x-.002,y,0);k.add(cyl(.013,.013,w*1.06,6).rotateX(Math.PI/2),'timber',0x6a4a2c,x,y+h/2,-w*.53)}
function mastilK(k,x,y,h,W){k.add(cyl(.018,.032,h,8),'timber',0xc8a070,x,y,0);k.add(cyl(.05,.04,.05,10),'planks',0x5a4028,x,y+h*.62,0);for(const s of[1,-1])for(const d of[-.12,0,.12]){const a=[x+d-.04,y+.02,s*W/2],b=[x,y+h*.62,0];const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz);const c=new TH.CylinderGeometry(.004,.004,l,4);const q=new TH.Quaternion().setFromUnitVectors(new TH.Vector3(0,1,0),new TH.Vector3(dx/l,dy/l,dz/l));c.applyQuaternion(q);k.add(c,'matte',0x2a2018,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)}}
// superestructura con hileras de ventanas
function casetaK(k,x,y,l,h,w,col,mat){k.add(box(l,h,w),mat||'steel',col,x,y+h/2,0);k.add(box(l+.03,.014,w+.03),mat||'steel',new TH.Color(col).multiplyScalar(.75).getHex(),x,y+h,0);const n=Math.max(2,Math.floor(l/.075));for(let i=0;i<n;i++)for(const s of[1,-1])k.add(box(.036,.036,.006),'glass',0x1a2730,x-l/2+l*(i+.5)/n,y+h*.64,s*(w/2+.001));const m=Math.max(2,Math.floor(w/.075));for(let i=0;i<m;i++)k.add(box(.006,.036,.036),'glass',0x1a2730,x+l/2+.001,y+h*.64,-w/2+w*(i+.5)/m)}
function chimeneaK(k,x,y,h,r,pc,incl){k.add(cyl(r*.9,r,h,14),'steel',0x4a4e52,x,y,0,0,0,incl||0,1.25,1,1);k.add(cyl(r*.94,r*.96,h*.16,14),'cloth',pc,x+(incl?-Math.sin(incl)*h*.62:0),y+h*.62,0,0,0,incl||0,1.25,1,1);k.add(cyl(r*.95,r*.93,h*.1,14),'metal',0x14161a,x+(incl?-Math.sin(incl)*h*.9:0),y+h*.9,0,0,0,incl||0,1.25,1,1)}
function boteK(k,x,y,z){k.add(sph(.045,10,6,).scale(2.1,.8,1),'steel',0xd8d2c0,x,y,z);k.add(box(.13,.008,.05),'cloth',0x8a8468,x,y+.03,z)}
function radarK(k,x,y,h){k.add(cyl(.008,.014,h,6),'metal',LGREY,x,y,0);for(const q of[.55,.78])k.add(box(.006,.006,.2-.08*q),'metal',LGREY,x,y+h*q,0);k.add(box(.016,.05,.14),'metal',0x5a6068,x+.02,y+h*.92,0);k.add(cyl(.0025,.0025,h*.5,3),'metal',LGREY,x,y+h,0)}
function shipEra(parts,pc,type,tier){parts.ship=true;parts.legs=[];
 if(tier===0&&type==='galley'){parts.oars=[];for(let i=0;i<7;i++)for(const sz of[-1,1]){const oa=pivot(-.52+i*.17,.16,sz*.2);oa.add(cached('oar9',k=>{k.add(cyl(.01,.012,.46,6).rotateX(Math.PI/2+.28),'planks',0xb08a5a,0,0,.02);k.add(box(.012,.012,.1),'planks',0xb08a5a,0,-.15,.5,0,.28)}));oa.rotation.y=sz<0?Math.PI:0;parts.body.add(oa);parts.oars.push({o:oa,s:sz})}}
 parts.body.add(mesh(k=>{
 if(tier===0){const g=type==='galley',f=type==='fishship',L=g?1.75:f?1.15:1.5,W=g?.44:f?.42:.64;const y=hullK(k,L,W,f?.24:.3,g?0x6b452a:0x7a5434,0xa07c50,{madera:true});
  mastilK(k,g?.02:.04,y-.05,f?.72:1.12,W*.94);const vw=f?.44:g?.66:.76,vh=f?.38:.6,vy=y+(f?.42:.64);velaK(k,(g?.02:.04)+.03,vy,vw,vh,0xe9dfc6,.13);for(const q of[-.25,.08])k.add(box(.012,vh*.12,vw*.86),'cloth',pc,(g?.02:.04)+.03+.12,vy+vh*q,0);
  for(const [x,h,a] of g?[[-L/2-.02,.34,.35],[L/2+.12,.3,-.42]]:[[-L/2-.01,.2,.25]])k.add(cyl(.014,.035,h,6),'planks',0x5a3a22,x,y+.06,0,0,0,a);
  if(g){k.add(cone(.045,.22,8).rotateZ(-Math.PI/2),'metal',0xa87a3a,L/2+.1,.0,0);for(let i=0;i<7;i++)for(const s of[1,-1]){k.add(cyl(.05,.05,.014,14).rotateX(Math.PI/2),'cloth',i%2?pc:0xd8c8a0,-.52+i*.17,y+.02,s*(W/2+.015)-(s<0?.014:0));k.add(sph(.014,6,5),'metal',0xb08a4a,-.52+i*.17,y+.02,s*(W/2+.03))}for(let i=0;i<6;i++)k.add(box(.03,.02,W*.7),'planks',0x8a6238,-.45+i*.17,y-.0,0)}
  else if(f){k.add(cyl(.045,.05,.1,10),'planks',0x6a4a2c,-.3,y-.03,.08);k.add(cyl(.007,.009,.5,5),'timber',0xb89060,.3,y,0,0,0,-.9);for(let i=0;i<3;i++)k.add(sph(.025,8,6),'matte',0xc0a070,-.1+i*.17,y+.02,.2)}
  else{for(const [x,z] of[[.36,.13],[.5,-.06],[.32,-.14]])k.add(box(.14,.13,.14),'planks',0xa07c4a,x,y+.02,z,x*7);for(const z of[.12,-.04,.27-.4])k.add(cyl(.045,.055,.15,10),'matte',0xa8623c,-.3,y-.04,z);k.add(box(.3,.02,W*.7),'planks',0x7a5434,-.56,y+.12,0);for(const s of[1,-1])k.add(box(.02,.14,.02),'planks',0x5a3a22,-.44,y+.04,s*W*.3)}
  k.add(cyl(.009,.014,.34,5),'planks',0x5a3a22,-L/2+.06,-.02,W*.42,0,0,.3);flagK(k,pc,-L/2+.04,y+.04,0,.32)}
 else if(type==='galley'){
  if(tier===3){const y=hullK(k,1.95,.6,.36,0x7a5232,0x9a7a52,{madera:true});for(const [x,h,w] of[[-.5,1.15,.5],[.02,1.35,.62],[.5,1.15,.54]]){mastilK(k,x,y-.04,h,.56);velaK(k,x+.03,y+h*.34,w,h*.36,0xece2c8);velaK(k,x+.03,y+h*.71,w*.8,h*.27,x===.02?pc:0xece2c8,.1)}
   k.add(cyl(.01,.02,.5,6),'timber',0xc8a070,.98,y+.06,0,0,0,-1.12);k.add(sideG([[-.98,y-.05],[-.62,y-.05],[-.6,y+.14],[-1.02,y+.24]],.48,.006),'planks',0x6a4526,0,0,0);for(let i=0;i<3;i++)k.add(box(.006,.06,.08),'glass',0xe8b860,-1.012,y+.06,-.14+i*.14);
   for(let i=0;i<6;i++)for(const s of[1,-1]){const x=-.5+i*.2;k.add(box(.07,.07,.01),'planks',0x3a2616,x,.17,s*.292);k.add(cyl(.02,.024,.12,8).rotateX(Math.PI/2),'metal',0x26282c,x,.17,s>0?.27:-.39)}flagK(k,pc,-1,y+.2,0,.34)}
  else if(tier===4){const y=hullK(k,2.05,.56,.3,0x2c3036,0x8a6a48,{cubiertaMadera:true});casetaK(k,.3,y,.44,.15,.36,0x3e444a);chimeneaK(k,-.08,y,.42,.075,pc);chimeneaK(k,-.34,y,.42,.075,pc);turretK(k,.74,y,1,1,0x3e444a,true);turretK(k,-.76,y,-1,1,0x3e444a,true);casetaK(k,.36,y+.16,.18,.1,.24,0x4a5058);
   for(const x of[.12,-.58]){k.add(cyl(.014,.022,.85,8),'timber',0xb89060,x,y,0);k.add(cyl(.01,.01,.36,5).rotateX(Math.PI/2),'timber',0xb89060,x,y+.62,-.18)}for(const s of[1,-1]){boteK(k,-.2,y+.1,s*.22);boteK(k,-.46,y+.1,s*.22)}flagK(k,pc,-.98,y,0,.36)}
  else if(tier===5){const y=hullK(k,2.35,.46,.28,0x68727c,0x565e64);casetaK(k,.28,y,.42,.14,.3,0x78828a);casetaK(k,.32,y+.15,.24,.12,.24,0x78828a);radarK(k,.24,y+.27,.42);chimeneaK(k,-.06,y,.3,.07,pc,.12);chimeneaK(k,-.34,y,.27,.07,pc,.12);turretK(k,.82,y,1,2,0x78828a,false);turretK(k,.6,y+.06,1,2,0x78828a,false);k.add(cyl(.09,.1,.07,14),'steel',0x78828a,.6,y,0);turretK(k,-.84,y,-1,2,0x78828a,false);
   for(const s of[1,-1]){boteK(k,-.18,y+.11,s*.18);k.add(cyl(.02,.02,.24,8).rotateZ(Math.PI/2),'metal',0x3a3e44,-.46,y+.05,s*.12)}k.add(cyl(.05,.06,.07,10),'steel',0x78828a,-.6,y,0);for(const z of[.02,-.02])barrelK(k,.13,.007,-.6,y+.09,z,DARK);flagK(k,pc,-1.14,y,0,.3)}
  else if(tier===6){const y=hullK(k,2.45,.48,.3,0x76808a,0x5a6268);casetaK(k,.2,y,.52,.17,.36,0x88929a);casetaK(k,.3,y+.18,.26,.13,.3,0x88929a);radarK(k,.16,y+.3,.4);k.add(sph(.075,12,8),'poly',0xe4e6e4,.36,y+.38,0);k.add(sideG([[-.5,y],[-.16,y],[-.2,y+.27],[-.4,y+.27]],.24,.006),'steel',0x7a848c,0,0,0);k.add(box(.18,.03,.18),'metal',0x1a1c1e,-.3,y+.285,0);
   turretK(k,.92,y,1,1,0x88929a,false);for(let i=0;i<4;i++)for(const z of[.09,0,-.09])k.add(box(.05,.014,.06),'metal',0x2c3034,.52+i*.065,y+.008,z);for(const s of[1,-1])for(let i=0;i<2;i++)k.add(cyl(.03,.03,.24,10).rotateZ(1.2).rotateY(s*1.2),'steel',0x5e666c,-.06+i*.08,y+.05,s*.03);
   k.add(box(.5,.01,.4),'asphalt',0x4a4e52,-.86,y+.012,0);k.add(new TH.RingGeometry(.12,.14,24).rotateX(-Math.PI/2),'paint',0xf0f0f0,-.86,y+.024,0);k.add(box(.26,.012,.22),'cloth',pc,-.3,y+.31,0);flagK(k,pc,-1.18,y,0,.26)}
  else if(tier===7){const y=hullK(k,2.45,.52,.26,0x4a5058,0x3a3e44,{liso:true});k.add(topG([[.42,-.06],[.42,.06],[.2,.21],[-.7,.21],[-.78,.12],[-.78,-.12],[-.7,-.21],[.2,-.21]],.2,.1,.004),'panel',0x565d66,0,y,0);k.add(topG([[.16,-.05],[.16,.05],[.05,.12],[-.3,.12],[-.36,0],[-.3,-.12],[.05,-.12]],.2,.05,.004),'panel',0x565d66,0,y+.2,0);k.add(box(.006,.04,.12),'glass',0x18242c,.15,y+.3,0,0,0,.25);for(const s of[1,-1])k.add(box(.2,.09,.004),'solar',0x2a3440,-.12,y+.31,s*.105,0,s*.25);k.add(cyl(.004,.03,.3,8),'panel',0x4a5058,-.12,y+.4,0);
   k.add(topG([[.12,0],[.02,.07],[-.1,.06],[-.1,-.06],[.02,-.07]],.07,.05,.002),'panel',0x565d66,.78,y,0);barrelK(k,.24,.012,.84,y+.045,0,DARK);for(let i=0;i<3;i++)for(const z of[.07,-.07])k.add(box(.05,.012,.08),'metal',0x26292d,.5+i*.07,y+.01,z);k.add(box(.34,.012,.24),'cloth',pc,-.5,y+.205,0);k.add(box(.3,.008,.3),'asphalt',0x33373b,-.98,y+.012,0)}
  else{parts.hover=true;const y=hullK(k,2.3,.5,.24,0xe8ecef,0xb8bec4,{liso:true});for(const s of[1,-1])k.add(box(1.7,.014,.012),'neon',CYAN,-.1,.1,s*.252);k.add(topG([[.5,-.03],[.5,.03],[.2,.18],[-.7,.2],[-.8,0],[-.7,-.2],[.2,-.18]],.18,.09,.006),'poly',WHITE,0,y,0);k.add(topG([[.1,-.02],[.1,.02],[-.05,.1],[-.4,.1],[-.4,-.1],[-.05,-.1]],.14,.05,.004),'poly',0xc4cad0,0,y+.18,0);k.add(box(.2,.02,.17),'glass',0x18303c,.24,y+.12,0,0,0,-.35);
   k.add(cyl(.09,.12,.06,16),'panel',0x3a4048,.72,y,0);k.add(sph(.085,14,10),'neon',0xb06bff,.72,y+.12,0);k.add(new TH.TorusGeometry(.12,.012,8,24).rotateX(1.2),'poly',LGREY,.72,y+.12,0);for(const z of[.3,-.3])k.add(sideG([[-.7,-.06],[.4,-.06],[.55,.04],[-.6,.1]],.05,.004),'poly',LGREY,0,0,z);k.add(box(.3,.012,.2),'cloth',pc,-.55,y+.185,0)}}
 else if(type==='transport'){
  if(tier===3){const y=hullK(k,1.65,.72,.38,0x7a5232,0x9a7a52,{madera:true});mastilK(k,.05,y-.04,1.1,.66);velaK(k,.09,y+.62,.72,.62,pc,.17);k.add(sideG([[-.84,y-.05],[-.42,y-.05],[-.4,y+.14],[-.88,y+.22]],.54,.006),'planks',0x6a4526,0,0,0);for(const [x,z] of[[.35,.12],[.5,-.08],[.3,-.16]])k.add(box(.13,.12,.13),'planks',0x9a7a4c,x,y+.02,z,x*9);for(const z of[.1,-.05])k.add(cyl(.05,.05,.12,10),'planks',0x6a4a2c,-.28,y-.04,z);flagK(k,pc,-.86,y+.2,0,.3)}
  else if(tier===4){const y=hullK(k,1.85,.66,.32,0x2a2c30,0x8a6a48,{cubiertaMadera:true});casetaK(k,-.12,y,.5,.16,.42,0xd8d0bc);casetaK(k,.02,y+.17,.2,.11,.3,0xd8d0bc);chimeneaK(k,-.2,y+.16,.36,.08,pc);for(const x of[.52,-.66]){k.add(cyl(.014,.02,.62,8),'timber',0xb89060,x,y,0);k.add(cyl(.008,.01,.4,6),'timber',0xb89060,x,y+.12,0,0,0,-.85)}k.add(box(.22,.06,.3),'planks',0x5a4630,.52,y+.03,0);for(const s of[1,-1])boteK(k,-.34,y+.2,s*.25);flagK(k,pc,-.88,y,0,.32)}
  else if(tier===5||tier===6){const c=0x6b7355,d=0x555c42;for(const s of[1,-1])k.add(sideG([[-.92,-.06],[.7,-.06],[.95,.2],[.92,.3],[-.92,.3]],.06,.004),'steel',c,0,0,s*.35);k.add(box(1.75,.08,.72),'steel',d,-.06,.06,0);k.add(box(.05,.36,.68),'steel',c,.93,.24,0,0,0,-.22);for(let i=0;i<5;i++)k.add(box(.02,.32,.02),'steel',d,.965,.25,-.26+i*.13,0,0,-.22);
   casetaK(k,-.72,.1,.32,.3,.5,c);casetaK(k,-.74,.4,.18,.13,.26,c);radarK(k,-.78,.53,.26);for(const s of[1,-1]){k.add(cyl(.05,.06,.06,10),'steel',d,-.45,.3,s*.31);barrelK(k,.16,.007,-.45,.38,s*.31,DARK);for(let i=0;i<4;i++)k.add(new TH.TorusGeometry(.045,.018,6,12),'rubber',TIRE,-.3+i*.3,.16,s*.39)}k.add(box(.2,.012,.24),'cloth',pc,-.62,.408,0);for(const [x,z] of[[.3,.12],[.08,-.13],[-.2,.1]])k.add(box(.18,.14,.16),'planks',0x7a7048,x,.17,z)}
  else{parts.hover=true;k.add(topG([[.85,-.2],[.85,.2],[.7,.4],[-.8,.4],[-.8,-.4],[.7,-.4]],.12,.03,.006),'panel',0x565d64,0,.2,0);k.add(new TH.TorusGeometry(.4,.1,8,28).scale(2.05,1,1).rotateX(Math.PI/2),'rubber',0x1c1c1e,0,.13,0);for(const z of[.22,-.22]){k.add(new TH.TorusGeometry(.15,.025,8,20).rotateY(Math.PI/2),'steel',0x3a3e44,-.72,.52,z);for(let i=0;i<4;i++)k.add(box(.01,.27,.03),'metal',0x1a1c1e,-.72,.52,z,0,i*.785,0);k.add(box(.1,.18,.012),'steel',0x3a3e44,-.84,.52,z)}casetaK(k,.45,.32,.34,.17,.44,0x565d64,'panel');radarK(k,.4,.5,.2);k.add(box(.5,.012,.4),'cloth',pc,-.2,.326,0)}}
 else{// pesquero
  const y=hullK(k,1.3,.46,.26,tier>=7?0xd8dde2:0x2f5068,0x8a6a48,{cubiertaMadera:true,liso:true});casetaK(k,-.26,y,.3,.24,.28,tier>=7?0xe4e8ea:0xe6dcc6);if(tier===4)chimeneaK(k,-.32,y+.24,.22,.045,pc);radarK(k,-.3,y+.25,tier===4?.12:.26);k.add(cyl(.012,.018,.6,6),'timber',0xb89060,.16,y,0);k.add(cyl(.008,.01,.5,5),'timber',0xb89060,.16,y+.14,0,0,0,-.9);k.add(cyl(.05,.05,.2,12).rotateX(Math.PI/2),'metal',0x4a4e50,.02,y+.06,-.1);
  for(const [x,z] of[[.34,.08],[.42,-.05]])k.add(box(.1,.06,.09),'planks',0x9a7a4c,x,y+.02,z);for(const s of[1,-1])for(let i=0;i<3;i++)k.add(sph(.028,8,6),'matte',0xd86a28,-.05+i*.18,.14,s*.235);k.add(box(.2,.012,.18),'cloth',pc,-.26,y+.252,0);if(tier>=7)k.add(box(.2,.02,.24),'solar',0x223040,.1,y+.05,0)}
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
const STEPS={heli:[0,7,8],airlift:[0,6,7,8],carrier:[0,6,7,8],fighter:[5,6,7,8],bomber:[5,6,7,8],aagun:[5,6,7,8],sub:[5,6,7,8],battleship:[5,6,7,8],scout:[5,6,7,8],knight:[5,6,7,8],ram:[3,4,5,6,7,8],mangonel:[3,4,5,6,7,8],trade:[3,4,5,7,8],galley:[0,3,4,5,6,7,8],transport:[0,3,4,5,7],fishship:[0,4,5,7]};
A.unitEraTier=function(type,age){const s=STEPS[type];if(!s)return null;let t=null;for(const v of s)if(age>=v)t=v;return t};
A.unitEra=function(type,o,age){const tier=A.unitEraTier(type,age);if(tier==null)return null;const g=new TH.Group(),body=new TH.Group();g.add(body);const parts={body};const pc=PC[o%8];CK=type+'|'+o+'|'+tier;CN=0;SHIP=/^(galley|transport|fishship|carrier|sub|battleship)$/.test(type)?1:0;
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
 default:shipEra(parts,pc,type,tier)}SHIP=0;CK=null;
 const ring=new TH.Mesh(new TH.RingGeometry(.3,.37,32).rotateX(-Math.PI/2),new TH.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthWrite:false}));ring.position.y=.03;ring.visible=false;ring.renderOrder=2;g.add(ring);parts.ring=ring;
 ring.scale.setScalar(type==='carrier'?3.3:type==='airlift'?2.4:type==='battleship'?3:type==='galley'||type==='transport'||type==='sub'||type==='bomber'?2.3:type==='fishship'||type==='fighter'||type==='heli'?1.7:1.6);
 g.userData.parts=parts;g.userData.era=tier;return g};
})(window);
