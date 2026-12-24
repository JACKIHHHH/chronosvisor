// El menú: una mesa de roble con el chronosvisor, un aro de latón grabado con las nueve edades que gira alrededor de una maqueta viva.
// Usa los edificios, árboles y personas del propio juego. render3d.js lo dibuja con R.menuRender (mismo tono, resplandor y oclusión que la partida).
(function(root){'use strict';
const I=root.Imperia,R=root.ImperiaR,K=R&&R._kit;if(!K)return;
const {TH,ART,NAT,CHR,fogU,GTX}=K,M={ok:false,age:0};root.ChronoMesa=M;
const TAU=Math.PI*2,SEC=TAU/9,RD=6.95,Y0=1;                      // sector por edad, radio y altura de la maqueta
let sc,cam,env,dio,aro,mando,sun,hemi,agua,obras=[],gente=[],T=0,giro=0,giroD=0,sway=0,letrero,W=1,H=1,gentRoot;
const lampU={value:new TH.Vector4(-6,2,7,1)},lampD=new TH.Vector3(-6,2,7),paveK={value:0},paveT={value:null},arid={value:0};
const tr=s=>root.CHRONO_LANG&&root.CHRONO_LANG.t?root.CHRONO_LANG.t(s):s;
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4711);
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const tex=(c,srgb,rep)=>{const t=new TH.CanvasTexture(c);t.colorSpace=srgb?TH.SRGBColorSpace:TH.NoColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=TH.RepeatWrapping;return t};
// charco de luz de la lámpara: solo la mesa y lo que está incrustado en ella
function lampara(m,key){m.onBeforeCompile=sh=>{sh.uniforms.uL=lampU;sh.vertexShader='varying vec3 vW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader='uniform vec4 uL;varying vec3 vW;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','float dL=distance(vW.xz,uL.xy)/uL.z,dC=length(vW.xz)/13.;float kL=.30+1.15*exp(-dL*dL)+.8*exp(-dC*dC*.9);float ao=1.-.62*smoothstep(11.6,9.7,length(vW.xz-vec2(.25,.35)));outgoingLight*=kL*ao;\n#include <opaque_fragment>')};
 m.customProgramCacheKey=()=>'mesa'+key;return m}
function sala(){ // reflejos: una habitación oscura con una ventana fría y una lámpara cálida
 const S=new TH.Scene();S.add(new TH.Mesh(new TH.SphereGeometry(20,32,16),new TH.ShaderMaterial({side:TH.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 d;float caja(vec3 c,float a,float b){vec3 n=normalize(c),u=normalize(cross(vec3(0.,1.,0.),n)),v=cross(n,u);vec3 q=normalize(d);float z=dot(q,n);if(z<0.)return 0.;vec2 p=vec2(dot(q,u),dot(q,v))/z;return smoothstep(a,a*.8,abs(p.x))*smoothstep(b,b*.8,abs(p.y));}void main(){vec3 q=normalize(d);vec3 c=mix(vec3(.030,.022,.016),vec3(.10,.085,.07),smoothstep(-.2,.9,q.y));c+=vec3(3.4,2.5,1.5)*caja(vec3(-.55,.75,.35),.42,.3);c+=vec3(.75,.95,1.25)*caja(vec3(.95,.5,-.5),.30,.6);vec3 e=normalize(vec3(-.28,.80,-.60));float w=max(0.,dot(q,e));c+=vec3(1.25,1.06,.80)*pow(w,9.)*1.15+vec3(1.6,1.35,1.)*pow(w,60.);gl_FragColor=vec4(c,1.);}'})));
 const pg=new TH.PMREMGenerator(R._renderer()),t=pg.fromScene(S,.015,.1,60).texture;pg.dispose();return t}
function pulido(){const c=cv(512,512),x=c.getContext('2d');x.fillStyle='#8a8a8a';x.fillRect(0,0,512,512);for(let i=0;i<2600;i++){const v=90+rnd()*120|0;x.strokeStyle=`rgba(${v},${v},${v},.22)`;x.lineWidth=.5+rnd();const X=rnd()*512,Y=rnd()*512,l=20+rnd()*90;x.beginPath();x.moveTo(X,Y);x.lineTo(X+l,Y+(rnd()-.5)*5);x.stroke()}
 for(let i=0;i<60;i++){const X=rnd()*512,Y=rnd()*512,r=14+rnd()*46,g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,'rgba(215,215,215,.34)');g.addColorStop(1,'rgba(215,215,215,0)');x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)}return tex(c,false,true)}
// cara del aro: nombre y año de cada edad, limbo graduado como el marco de una carta náutica
function grabado(){const w=8192,h=320,c=cv(w,h),b=cv(w,h),x=c.getContext('2d'),y=b.getContext('2d'),s=w/9;x.fillStyle='#fff';x.fillRect(0,0,w,h);y.fillStyle='#b0b0b0';y.fillRect(0,0,w,h);
 const los=f=>{f(x,'#2a1c0c');f(y,'#000')};
 los((g,k)=>{g.fillStyle=k;g.fillRect(0,300,w,5);g.fillRect(0,252,w,4);g.fillRect(0,14,w,4);g.fillRect(0,26,w,2);
  for(let i=0;i<90;i++){const X=i*w/90;if(i%2)g.fillRect(X,264,w/90,28);for(let j=1;j<5;j++)g.fillRect(X+j*w/450-1,236,2,16);g.fillRect(X-1.5,228,3,24)}
  for(let i=0;i<9;i++){const X=(i+.5)*s;g.textAlign='center';g.textBaseline='alphabetic';let f=104;const t=tr(I.AGES[i]);do{g.font=`400 ${f}px Forum,Georgia,serif`;f-=4}while(g.measureText(t).width>s*.8);g.fillText(t,X,138);
   g.font='400 58px Forum,Georgia,serif';g.fillText(tr(I.AGEYEAR[i]),X,206);
   const Z=i*s;g.beginPath();g.moveTo(Z,52);g.lineTo(Z+13,128);g.lineTo(Z,204);g.lineTo(Z-13,128);g.fill();if(!i){g.beginPath();g.moveTo(w,52);g.lineTo(w-13,128);g.lineTo(w,204);g.fill()}}});
 return{c:tex(c,true),b:tex(b,false)}}
function anillo(r0,r1,y,seg,vueltas){const P=[],U=[],N=[],X=[];for(let i=0;i<=seg;i++){const a=i/seg*TAU;for(const [r,v] of[[r0,1],[r1,0]]){P.push(Math.sin(a)*r,y,Math.cos(a)*r);N.push(0,1,0);U.push(i/seg*(vueltas||1),v)}if(i<seg){const q=i*2;X.push(q,q+1,q+2,q+1,q+3,q+2)}}
 const g=new TH.BufferGeometry();g.setAttribute('position',new TH.Float32BufferAttribute(P,3));g.setAttribute('normal',new TH.Float32BufferAttribute(N,3));g.setAttribute('uv',new TH.Float32BufferAttribute(U,2));g.setIndex(X);return g}
const torno=(p,seg,inv)=>new TH.LatheGeometry((inv?p.slice().reverse():p).map(q=>new TH.Vector2(q[0],q[1])),seg||160);
const BAH=[4.7,4.5,3.5];                                        // bahía: centro y radio
const alt=(x,z)=>{const r=Math.hypot(x,z),n=Math.sin(x*1.1+z*.7)*Math.sin(z*1.3-x*.4);let h=.05*n+.02;h+=1.25*Math.exp(-((x+3.4)**2+(z+5.1)**2)/3.6)+.55*Math.exp(-((x-1.8)**2+(z+6.2)**2)/2.6);const b=Math.hypot(x-BAH[0],z-BAH[1])+.28*Math.sin(x*2.1+z*1.4);h-=.78*(1-Math.min(1,Math.max(0,(b-BAH[2]+.9)/1.5)));return r>RD-.25?Math.min(h,.35):h};
function suelo(){const g=new TH.BufferGeometry(),P=[],C=[],X=[],A=128,B=56;for(let j=0;j<=B;j++){const r=RD*j/B;for(let i=0;i<=A;i++){const a=i/A*TAU,x=Math.sin(a)*r,z=Math.cos(a)*r;P.push(x,alt(x,z),z)}}
 for(let j=0;j<B;j++)for(let i=0;i<A;i++){const q=j*(A+1)+i;X.push(q,q+A+1,q+1,q+1,q+A+1,q+A+2)}g.setAttribute('position',new TH.Float32BufferAttribute(P,3));g.setIndex(X);g.computeVertexNormals();
 const TR=root.IMPERIA_TERRAIN||{},hier=new TH.TextureLoader().load(TR.grass);hier.colorSpace=TH.SRGBColorSpace;hier.wrapS=hier.wrapT=TH.RepeatWrapping;hier.anisotropy=8;
 const m=new TH.MeshStandardMaterial({color:0xffffff,roughness:.95});m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{tG:{value:hier},tD:{value:GTX.gDirt},tS:{value:GTX.gSand},tR:{value:GTX.gRock},tP:paveT,pK:paveK});
  sh.vertexShader='varying vec3 vP;varying vec3 vN;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vN=normal;');
  sh.fragmentShader='uniform sampler2D tG,tD,tS,tR,tP;uniform float pK;varying vec3 vP;varying vec3 vN;float h1(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}\n'+sh.fragmentShader.replace('#include <color_fragment>',`
  vec2 q=vP.xz;float r=length(q),n=n2(q*1.3)*.6+n2(q*3.7)*.4;vec3 g=texture2D(tG,q*.23).rgb*vec3(.62,.70,.50),d=texture2D(tD,q*.42).rgb*.92,s=texture2D(tS,q*.4).rgb,k=texture2D(tR,q*.33).rgb*.9,p=texture2D(tP,q*.36).rgb*.95;
  float lum=dot(d,vec3(.33));float aldea=smoothstep(5.1,3.1,r+(n-.5)*2.6+lum*.8);vec3 c=mix(g,d,aldea);c=mix(c,k,smoothstep(.9,.74,vN.y+(n-.5)*.18));
  float pav=smoothstep(4.6,3.7,r+(n-.5)*1.5)*pK;c=mix(c,p,pav);c=mix(c,s,smoothstep(.02,-.1,vP.y+(n-.5)*.06));c*=mix(1.,.45,smoothstep(-.16,-.4,vP.y));diffuseColor.rgb*=c;`)};
 m.customProgramCacheKey=()=>'maqueta1';const o=new TH.Mesh(g,m);o.receiveShadow=true;return o}
// ---- edificios de cada edad
const PLAN=[['tc',-.5,-.7],['house',-4.0,1.0],['house',-3.2,3.6],['house',-.9,4.1],['house',-4.7,-1.6],['farm',2.5,.5],['tower',4.5,-1.5],['barracks',1.4,-4.0],['dock',3.55,3.25]];
const PER_A=['villager_0','villager_0f','villager_0','villager_0','villager_4','villager_4f','villager_6','villager_6f','villager_8f'];
const RONDA=[[-2.2,1.5,.9,3.3],[.9,1.9,1.1,-2.6],[-2.4,-2.6,1.0,2.8],[1.0,2.4,.6,2.2],[3.0,-1.4,.9,-3.1],[-1.6,2.4,1.4,-3.6],[.3,-2.4,.5,2.1]];
const fac=e=>e<0?0:e>1?1:e*e*(3-2*e);
const fuera=p=>{dio.remove(p);p.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose()})};
function levantar(a,ya){for(const o of obras)if(o.fin==null){o.fin=T+(o.i*.05);}
 PLAN.forEach(([t,x,z],i)=>{const g=K.buildModel(t,0,null,a);if(g.userData.crop)g.userData.crop.count=169;const p=new TH.Group();g.rotation.y=-Math.PI/4+(t==='house'?(i%3-1)*.22:0);if(t==='dock')g.rotation.y=-Math.PI/4;p.add(g);p.position.set(x,0,z);p.userData.y=t==='dock'?-.16:Math.max(-.05,alt(x,z));dio.add(p);obras.push({p,i,ini:ya?-9:T+.55+i*.07,fin:null})});
 {const s=K.unitModel('galley',0,false,a);if(s.userData.parts&&s.userData.parts.ring)s.remove(s.userData.parts.ring);const p=new TH.Group();p.add(s);p.position.set(5.0,0,4.35);p.rotation.y=.5;p.userData.y=-.1;p.userData.nave=1;dio.add(p);obras.push({p,i:9,ini:ya?-9:T+1.2,fin:null})}
 paveD=a>=3?1:0;paveN=a>=8&&ART.TE&&ART.TE.tech?ART.TE.tech:a>=5?GTX.pasphalt:GTX.pcobble;if(!paveT.value||ya){paveT.value=paveN;paveK.value=paveD}
 if(CHR&&CHR.ok){for(const g of gente)CHR.free(g.h);gente=[];const sol=['militia_','archer_'];RONDA.forEach((r,i)=>{let k=i<4?PER_A[a]:null;if(i>=4)for(let q=a;q>=0&&!k;q--)if(CHR.has(sol[i%2]+q))k=sol[i%2]+q;if(k===PER_A[a]&&i%2&&CHR.has(k.replace(/f$/,'')+'f'))k=k.replace(/f$/,'')+'f';const h=k&&CHR.has(k)&&CHR.alloc(k);if(h)gente.push({h,k,r,i})})}}
let paveD=0,paveN=null;const monedas=[];
function arboles(){if(!NAT)return;const L=[];for(let i=0;i<46;i++){const a=2.0+rnd()*3.75+(i%5===0?-.6:0),r=5.35+rnd()*1.35,x=Math.sin(a)*r,z=Math.cos(a)*r;if(PLAN.some(([t,X,Z])=>Math.hypot(X-x,Z-z)<(t==='house'||t==='tower'?1.45:2.3))||alt(x,z)<.01||L.some(q=>Math.hypot(q[0]-x,q[1]-z)<.55))continue;L.push([x,z])}
 for(const q of[[-5.9,2.7],[-1.9,5.9],[.8,5.7],[-5.2,4.0],[.95,.95]])L.push(q);
 const G={},o3=new TH.Object3D(),co=new TH.Color();L.forEach(([x,z],i)=>{const k=i%4===0?'pine'+(1+i%3):i%7===3?'birch'+(1+i%3):'oak'+(1+i%5);(G[k]||(G[k]=[])).push([x,z,i])});
 for(const k in G){const m=NAT.model(k);if(!m)continue;for(const p of m.parts){const o=new TH.InstancedMesh(p.g0,p.mat,G[k].length);if(p.dmat)o.customDepthMaterial=p.dmat;o.castShadow=o.receiveShadow=true;G[k].forEach(([x,z,i],n)=>{const u=(i*.377)%1,e=(.62+u*.3)*(k[0]==='p'?.82:1);o3.position.set(x,alt(x,z)-.03,z);o3.rotation.y=i*2.1;o3.scale.setScalar(e);o3.updateMatrix();o.setMatrixAt(n,o3.matrix);if(p.leaf)o.setColorAt(n,NAT.tint(k,u,co,0))});o.frustumCulled=false;dio.add(o)}}}
function utiles(){ // lo que hay sobre la mesa
 const laton=new TH.MeshStandardMaterial({color:0xb88a45,metalness:1,roughness:.34}),acero=new TH.MeshStandardMaterial({color:0x9aa0a4,metalness:1,roughness:.3});
 // carta de Trafalgar bajo el instrumento
 const c=cv(1400,1000);c.style.cssText='position:fixed;left:-3000px;top:0;width:1400px;height:1000px';document.body.appendChild(c);try{root.CHRONO_CARTA&&root.CHRONO_CARTA(c,'m4')}catch(e){}c.remove();
 const papel=cv(1400,1000),x=papel.getContext('2d');x.fillStyle='#e9e6da';x.fillRect(0,0,1400,1000);x.globalAlpha=.94;x.globalCompositeOperation='multiply';x.drawImage(c,18,18,1364,964);x.globalCompositeOperation='multiply';x.globalAlpha=1;for(let i=0;i<4;i++){const X=[350,700,1050][i%3],g=i<3?x.createLinearGradient(X-14,0,X+14,0):x.createLinearGradient(0,486,0,514);g.addColorStop(0,'rgba(120,105,80,0)');g.addColorStop(.5,'rgba(120,105,80,.42)');g.addColorStop(1,'rgba(120,105,80,0)');x.fillStyle=g;x.fillRect(0,0,1400,1000)}
 const g=new TH.PlaneGeometry(13,9.3,60,30);g.rotateX(-Math.PI/2);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i),b=Math.max(0,Math.abs(X)/6.5-.82)/.18;p.setY(i,.03+.32*b*b+.035*(1-Math.abs(((X+6.5)/3.25)%1*2-1)))}g.computeVertexNormals()}
 const m=new TH.MeshStandardMaterial({map:tex(papel,true),roughness:.93,envMapIntensity:.5});lampara(m,'p');const h=new TH.Mesh(g,m);h.position.set(-1.6,0,-12.6);h.rotation.y=.10;h.receiveShadow=h.castShadow=true;sc.add(h);
 // compás de puntas, apoyado en la carta
 const co=new TH.Group();for(const s of[-1,1]){const p=new TH.Group();const l=new TH.Mesh(new TH.CylinderGeometry(.13,.085,2.6,12),laton);l.position.y=-1.5;const u=new TH.Mesh(new TH.CylinderGeometry(.075,.008,1.9,10),acero);u.position.y=-3.7;const aro_=new TH.Mesh(new TH.TorusGeometry(.12,.035,8,20),laton);aro_.rotation.x=Math.PI/2;aro_.position.y=-2.75;p.add(l,u,aro_);p.rotation.z=s*.2;co.add(p)}{const c2=new TH.Mesh(new TH.CylinderGeometry(.3,.3,.3,28),laton);c2.rotation.x=Math.PI/2;const t=new TH.Mesh(new TH.CylinderGeometry(.13,.13,.42,16),acero);t.rotation.x=Math.PI/2;const v=new TH.Mesh(new TH.CylinderGeometry(.09,.12,.7,14),laton);v.position.y=.55;co.add(c2,t,v)}
 co.rotation.set(-Math.PI/2,0,0);const cg=new TH.Group();cg.add(co);cg.position.set(-5.2,.36,-11.4);cg.rotation.y=-.95;cg.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});sc.add(cg);
 // monedas
 const mg=torno([[0,.0],[.46,0],[.5,.03],[.5,.09],[.46,.12],[.43,.1],[0,.1]],40),mm=new TH.MeshStandardMaterial({color:0xc9a04a,metalness:1,roughness:.36}),mp=new TH.MeshStandardMaterial({color:0xb4b2aa,metalness:1,roughness:.4});for(const [X,Z,Y,k] of[[-7.0,10.0,0,0],[-6.95,10.05,.12,0],[-7.03,9.94,.24,0],[-5.9,10.6,0,1]]){const o=new TH.Mesh(mg,k?mp:mm);o.position.set(X,Y,Z);o.rotation.y=X;o.castShadow=o.receiveShadow=true;sc.add(o);monedas.push(o)}}
function instrumento(){const pul=pulido(),lat=(o)=>new TH.MeshStandardMaterial(Object.assign({color:0xa87a3d,metalness:1,roughness:.62,roughnessMap:pul,envMapIntensity:1.15},o));pul.repeat.set(14,1);
 const cuerpo=new TH.Mesh(torno([[9.15,.62],[9.2,.86],[9.3,.94],[9.46,.96],[9.6,.9],[9.68,.74],[9.72,.5],[9.9,.4],[10.05,.3],[10.1,.12],[10.04,0]],180,1),lat());
 const boca=new TH.Mesh(torno([[6.9,.2],[6.92,1.02],[6.99,1.12],[7.12,1.15],[7.24,1.1],[7.3,.95],[7.34,.6]],180,1),lat({color:0xc59a56}));
 sc.add(cuerpo,boca);
 const gr=grabado();pul.wrapS=TH.RepeatWrapping;const cara=lat({map:gr.c,bumpMap:gr.b,bumpScale:3,color:0xb0823f});cara.roughnessMap=null;cara.roughness=.36;aro=new TH.Group();const f=new TH.Mesh(anillo(7.3,9.2,.72,240),cara);aro.add(f);sc.add(aro);M._cara=cara;
 // índice fijo, al frente
 const ac=new TH.MeshStandardMaterial({color:0x2c3e58,metalness:1,roughness:.28}),sh=new TH.Shape();sh.moveTo(0,-.62);sh.lineTo(.2,.12);sh.lineTo(0,.3);sh.lineTo(-.2,.12);const pi=new TH.Mesh(new TH.ExtrudeGeometry(sh,{depth:.06,bevelSize:.02,bevelThickness:.02,bevelSegments:2}),ac);pi.rotation.x=-Math.PI/2;pi.position.set(0,.98,9.45);pi.rotation.z=Math.PI;pi.position.z=9.3;sc.add(pi);
 // tornillos y mando moleteado
 for(let i=0;i<9;i++){const a=(i+.5)*SEC,s=new TH.Mesh(new TH.CylinderGeometry(.16,.18,.12,20),lat({color:0xd0a766}));s.position.set(Math.sin(a)*9.86,.46,Math.cos(a)*9.86);const r=new TH.Mesh(new TH.BoxGeometry(.26,.03,.035),new TH.MeshStandardMaterial({color:0x1b130a,roughness:.8}));r.position.y=.055;r.rotation.y=i*1.3;s.add(r);sc.add(s)}
 mando=new TH.Group();{const gg=new TH.CylinderGeometry(.92,.98,.5,72,1);const p=gg.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i),r=Math.hypot(X,Z);if(r>.5){const k=i%2?1:.95;p.setX(i,X*k);p.setZ(i,Z*k)}}gg.computeVertexNormals();const e=new TH.Mesh(gg,lat({color:0xc59a56,flatShading:true}));e.position.y=.95;const d=new TH.Mesh(torno([[0,1.3],[.3,1.3],[.42,1.24],[.8,1.22]],48,1),lat({color:0xd0a766}));const eje=new TH.Mesh(new TH.CylinderGeometry(.5,.6,.7,32),lat());eje.position.y=.35;mando.add(e,d,eje);mando.position.set(-8.25,0,7.15);const b=new TH.Mesh(new TH.CylinderGeometry(1.25,1.4,.34,48),lat());b.position.set(-8.25,.17,7.15);sc.add(b)}sc.add(mando);
 sc.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});f.castShadow=false}
function mesa(){const D=ART.foto,m=new TH.MeshStandardMaterial({color:0x9c8672,roughness:1,envMapIntensity:.75});D(m,'mesa',{rough:.82});for(const k of['map','normalMap','roughnessMap'])if(m[k])m[k].repeat.set(6,6);m.normalScale.set(1.1,1.1);lampara(m,'m');const o=new TH.Mesh(new TH.PlaneGeometry(130,130).rotateX(-Math.PI/2),m);o.receiveShadow=true;sc.add(o)}
// letras de latón embutidas en la madera
function rotulo(){const w=2048,h=640,c=cv(w,h),x=c.getContext('2d');x.fillStyle='#fff';let f=330;do{x.font=`400 ${f}px Forum,Georgia,serif`;f-=6}while(x.measureText('Chronosvisor').width>w-40);x.textBaseline='alphabetic';x.fillText('Chronosvisor',14,300);x.font='400 104px Forum,Georgia,serif';x.fillText(tr('La guerra de las eras'),24,462);
 const b=cv(w,h),y=b.getContext('2d');y.filter='blur(3px)';y.drawImage(c,0,0);const al=cv(w,h),z=al.getContext('2d');z.fillStyle='#000';z.fillRect(0,0,w,h);z.drawImage(c,0,0);
 const bm=cv(w,h),q=bm.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,w,h);q.drawImage(b,0,0);
 const m=(new TH.MeshStandardMaterial({color:0xd2a65a,metalness:1,roughness:.5,alphaMap:tex(al,false),transparent:true,bumpMap:tex(bm,false),bumpScale:5,envMapIntensity:.8,depthWrite:false,emissive:0x6a4a1c,emissiveIntensity:.75}));
 const som=new TH.MeshBasicMaterial({color:0x000000,alphaMap:m.alphaMap,transparent:true,opacity:.75,depthWrite:false});letrero=new TH.Group();const g=new TH.PlaneGeometry(1,h/w).translate(.5,-h/w/2,0),a=new TH.Mesh(g,som),o=new TH.Mesh(g,m);a.position.set(.002,-.003,-.01);m.depthTest=som.depthTest=false;a.renderOrder=90;o.renderOrder=91;letrero.add(a,o);sc.add(letrero);M._rot=[g,m]}
M.init=function(){if(M.ok)return true;try{sc=new TH.Scene();sc.background=new TH.Color(0x070504);sc.fog=new TH.Fog(0x070504,60,120);cam=new TH.PerspectiveCamera(26,1,4,160);
  hemi=new TH.HemisphereLight(0xbfd0e8,0x5a4326,.42);sun=new TH.DirectionalLight(0xffd9a6,3.1);sun.position.set(-13,17,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:2,far:50});sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;sun.shadow.radius=3;sc.add(hemi,sun,sun.target);sc.environment=env=sala();
  instrumento();mesa();utiles();rotulo();dio=new TH.Group();dio.position.y=Y0-.14;sc.add(dio);dio.add(suelo());
  agua=new TH.Mesh(new TH.CircleGeometry(RD,64).rotateX(-Math.PI/2),new TH.MeshStandardMaterial({color:0x0a3a48,roughness:.16,metalness:0,transparent:true,opacity:.86,normalMap:ART.T.wn.clone(),normalScale:new TH.Vector2(.5,.5),envMapIntensity:.55}));agua.material.normalMap.needsUpdate=true;agua.material.normalMap.repeat.set(4,4);agua.position.y=-.17;dio.add(agua);
  gentRoot=new TH.Group();dio.add(gentRoot);arboles();M.ok=true;M.entrar()}catch(e){console.error('mesa',e);M.ok=false}return M.ok};
// al volver al menú tras una partida las instancias de personas son otras: se piden de nuevo
M.entrar=function(){if(!M.ok)return;if(CHR)CHR.init(gentRoot);gente=[];for(const o of obras)fuera(o.p);obras=[];levantar(M.age,true);giro=giroD=-M.age*SEC};
M.poner=function(a){if(!Number.isFinite(a))return;a=((a%9)+9)%9;if(!M.ok||a===M.age)return;let d=a-M.age;if(d>4)d-=9;if(d<-4)d+=9;giroD-=d*SEC;M.age=a;levantar(a,false);M.cambio&&M.cambio(a)};
// ---- cámara y encaje del texto sobre la mesa
const v=new TH.Vector3(),ray=new TH.Raycaster(),pl=new TH.Plane(new TH.Vector3(0,1,0),0);
const aMesa=(sx,sy,y)=>{ray.setFromCamera({x:sx/W*2-1,y:1-sy/H*2},cam);pl.constant=-(y||0);return ray.ray.intersectPlane(pl,v)?v.clone():null};
function encuadre(){const c=R._renderer().domElement;W=c.clientWidth||1;H=c.clientHeight||1;const as=W/H,vert=as<1,pit=vert?.98:.90;cam.aspect=as;const tf=Math.tan(cam.fov*Math.PI/360);
 const D=vert?20.6/(2*tf*as):Math.max(36.5,22.6/(.74*2*tf*as)*.93),fx=vert?.5:Math.min(.73,.66+.05*Math.max(0,1.6-as)*3),fy=vert?.245:.505;
 M._D=D;cam.position.set(0,Math.sin(pit)*D,Math.cos(pit)*D);cam.lookAt(0,.9,0);cam.setViewOffset(W,H,(.5-fx)*W,(.5-fy)*H,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();return vert}
let navR=null;
M.encajar=function(nav){if(!M.ok)return;const vert=encuadre(),mx=Math.max(vert?W*.07:W*.042,18);
 // el rótulo se planta paralelo a la pantalla, a media distancia; la lista es texto normal encima de la mesa
 {const d=14,k=2*d*Math.tan(cam.fov*Math.PI/360)/H,lw=(vert?W*.62:Math.min(W*.30,H*.56)),y=vert?H*.555:H*.075;for(const q of monedas)q.visible=!vert;const dir=(sx,sy)=>{ray.setFromCamera({x:sx/W*2-1,y:1-sy/H*2},cam);const f=cam.getWorldDirection(new TH.Vector3());return ray.ray.at(d/ray.ray.direction.dot(f),new TH.Vector3())};letrero.position.copy(dir(mx-3,y));letrero.quaternion.copy(cam.quaternion);letrero.scale.setScalar(lw*k)}
 if(!nav)return;nav.style.left=mx+'px';const y0=(vert?H*.555+W*.62*.27:H*.075+Math.min(W*.30,H*.56)*.27),h=nav.offsetHeight,libre=H-y0-H*.035,e=Math.min(1,libre/h);nav.style.top=y0+'px';nav.style.transform=`scale(${e.toFixed(3)})`;{const libreX=(vert?W*.86:W*.325-mx)/e,an=Math.min(430,libreX);nav.style.width=an+'px';nav.classList.toggle('corta',an<395)}
 navR={mx,y0,e,h,w:nav.offsetWidth};M.luz(null)};
M.luz=function(y){if(!navR)return;const {mx,y0,e,h}=navR,p=aMesa(mx+W*.09,y0+(y==null?h*.4:y)*e);if(p)lampD.set(p.x,p.z,y==null?8.5:4.6)};
M.edadEn=function(sx,sy){if(!M.ok)return-1;const p=aMesa(sx,sy,.72);if(!p)return-1;const r=Math.hypot(p.x,p.z);if(r<7.2||r>9.5)return-1;let a=Math.atan2(p.x,p.z)-giro;a=((a%TAU)+TAU)%TAU;return Math.floor(((a+SEC/2)%TAU)/SEC)};
const m4=new TH.Matrix4(),q4=new TH.Quaternion(),e4=new TH.Euler(),s4=new TH.Vector3(.93,.93,.93),p4=new TH.Vector3();
M.titulo=true;
M.dibujar=function(dt){if(!M.ok)return;letrero.visible=M.titulo;T+=dt;ART.timeU.value+=dt;giro+=(giroD-giro)*Math.min(1,dt*2.6);aro.rotation.y=giro-SEC/2;mando.rotation.y=-giro*3;sway=Math.sin(T*.11)*.10;dio.rotation.y=sway;
 lampU.value.x+=(lampD.x-lampU.value.x)*Math.min(1,dt*6);lampU.value.y+=(lampD.y-lampU.value.y)*Math.min(1,dt*6);lampU.value.z+=(lampD.z-lampU.value.z)*Math.min(1,dt*6);
 for(let i=obras.length-1;i>=0;i--){const o=obras[i],p=o.p;let y;if(o.fin!=null){const k=(T-o.fin)/.55;if(k>=1){fuera(p);obras.splice(i,1);continue}y=-5.2*fac(k)*fac(k)}else{const k=(T-o.ini)/.85;y=k<0?-5.2:k>=1?0:-5.2*(1-fac(k))**2}p.visible=y>-5.1;p.position.y=p.userData.y+y+(p.userData.nave?Math.sin(T*1.3)*.02:0);if(p.userData.nave)p.rotation.z=Math.sin(T*.9)*.03}
 if(paveT.value!==paveN||paveD<paveK.value){paveK.value=Math.max(0,paveK.value-dt*2.4);if(paveK.value<=0||paveD===0&&paveK.value===0)paveT.value=paveN}else paveK.value=Math.min(paveD,paveK.value+dt*1.6);
 agua.material.normalMap.offset.set(T*.012,T*.008);
 for(const g of gente){const [cx,cz,r,w]=g.r,par=((T*.21+g.i*.37)%1)>.72;g.a=(g.a==null?g.i*1.7:g.a)+(par?0:dt*.42/r*Math.sign(w));const a=g.a,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;p4.set(x,Math.max(alt(x,z),0),z);const u=Math.sign(w),dir=-Math.atan2(Math.cos(a)*u,-Math.sin(a)*u);e4.set(0,dir,0);q4.setFromEuler(e4);m4.compose(p4,q4,s4);const clip=par?'idle':'walk';const L=CHR.clipLen(g.k,clip)||1;CHR.set(g.h,m4,clip,(T*1.05+g.i)%L,0x3f6fc4,0)}
 if(CHR&&CHR.ok){CHR.frame(false);for(const g of gente)g.h.M.meshes[2].visible=false}
 R.menuRender(sc,cam,sun)};
})(window);
