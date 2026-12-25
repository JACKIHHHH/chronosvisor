// Imperia — renderizado 3D v3 (Three.js r158). Mundo: 1 casilla = 1 unidad; lógica x→X, y→Z.
(function(root){
'use strict';
const I=root.Imperia,{T,U,B,RDEF}=I,TH=root.THREE;
let MW=88,MH=88;
const PCOL=[0x3a78e0,0xd4442f,0xdcae2c,0x8f5bd6],PROOF=[0x33589a,0x9c3a2c,0xa98526,0x68439e],PVIL=[0x6f93c9,0xc07a66,0xcfb56a,0x9f86c9];
const C={STONE:0xa39b8c,STONE_D:0x7a7367,PLASTER:0xe4d9c0,TIMBER:0x4a3829,WOOD:0x8f6b45,WOOD_D:0x5e4530,THATCH:0xbc9d5d,SOIL:0x6d5037,STEEL:0xb3b9c1,SKIN:0xdcaa84,DARK:0x2a2420,HORSE:0x6e4a2e,GOLD:0xe8c24c,LEATHER:0x7a5534};
const fogU={value:null},mapU={value:new TH.Vector2(88,88)};
let envOK=false,shakeA=0,shakeOn=true;
let renderer,scene,camera,sun,hemi,world,unitRoot,bldRoot,fxRoot,resRoot,ghostRoot,ghosts=[],ghostKey='';
let paveData=null,paveTex=null,paveU={value:0},paveTU={value:null},waterMat,fogTex,fogData,fogCur,whiteTex,flagGeo,flagBase,frame=0,winMat,quality='high',dayNight=false,dayK=1,fpsCap=60;
const view={tx:44,tz:44,ty:0,dist:34,tdist:34,yaw:Math.PI/4,pitch:.9};
const objs=new Map(),resInst=new Map(),instMeshes=[],fx=[],rubble=[];
let stumps,selSet=new Set(),W=1,H=1;
const ray=new TH.Raycaster(),ndc=new TH.Vector2(),gplane=new TH.Plane(new TH.Vector3(0,1,0),0),tmpV=new TH.Vector3();
const dummy=new TH.Object3D();
const ME=()=>(I.G&&I.G.me)||0;
const hT=(x,z)=>I.G&&I.G.hgt?I.hAtT(x,z):0;
let memRoot=null;const memObjs=new Map();

// ---------- materiales con niebla de guerra por shader
const cloudT={value:0},cloudK={value:0};
function fogify(m){m.onBeforeCompile=sh=>{sh.uniforms.uFog=fogU;sh.uniforms.uMap=mapU;sh.uniforms.uCT=cloudT;sh.uniforms.uCK=cloudK;
 sh.vertexShader='varying vec3 vFogW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 fwp=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nfwp=instanceMatrix*fwp;\n#endif\nvFogW=(modelMatrix*fwp).xyz;');
 sh.fragmentShader='uniform sampler2D uFog;\nuniform vec2 uMap;uniform float uCT,uCK;\nvarying vec3 vFogW;\nfloat nubes(vec2 p){p=p*.055+vec2(uCT*.011,uCT*.006);float a=sin(p.x*1.3+sin(p.y*1.7)*1.1)*sin(p.y*1.1-sin(p.x*.9+2.)*1.3);p=p*2.3+3.7;a+=.5*sin(p.x+sin(p.y*1.3)*1.4)*sin(p.y*1.2+sin(p.x*.8)*1.2);return smoothstep(.12,.85,a);}\n'+sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat fogv=texture2D(uFog,vFogW.xz/uMap).r;\ngl_FragColor.rgb*=fogv*(1.-uCK*nubes(vFogW.xz));')};
 m.customProgramCacheKey=()=>'imfog3';return m}
const mats={};
function mat(color,o){const k=color+'|'+(o?JSON.stringify(o):'');if(mats[k])return mats[k];
 return mats[k]=fogify(new TH.MeshStandardMaterial(Object.assign({color,roughness:.84,metalness:0,flatShading:true},o||{})))}
const geos={};
const gc=(k,f)=>geos[k]||(geos[k]=f());
const boxG=(w,h,d)=>gc('b'+[w,h,d],()=>new TH.BoxGeometry(w,h,d).translate(0,h/2,0));
const boxD=(w,h,d)=>gc('bd'+[w,h,d],()=>new TH.BoxGeometry(w,h,d).translate(0,-h/2,0));
const cylG=(a,b,h,s)=>gc('c'+[a,b,h,s],()=>new TH.CylinderGeometry(a,b,h,s||8).translate(0,h/2,0));
const coneG=(r,h,s)=>gc('k'+[r,h,s],()=>new TH.ConeGeometry(r,h,s||8).translate(0,h/2,0));
const pyrG=(w,h)=>gc('p'+[w,h],()=>{const g=new TH.ConeGeometry(w*Math.SQRT1_2,h,4,1);g.rotateY(Math.PI/4);return g.translate(0,h/2,0)});
const sphG=(r,d)=>gc('s'+[r,d],()=>new TH.IcosahedronGeometry(r,d||0));
const pine1G=()=>gc('pine1',()=>new TH.ConeGeometry(.42,.95,7).translate(0,.78,0)),pine2G=()=>gc('pine2',()=>new TH.ConeGeometry(.3,.75,7).translate(0,1.25,0)),rockG=()=>gc('rock',()=>new TH.DodecahedronGeometry(.24,0)),nugG=()=>gc('nug',()=>new TH.OctahedronGeometry(.1,0)),bushG=()=>gc('bush',()=>new TH.IcosahedronGeometry(.3,1).translate(0,.2,0));
function gableG(w,h,d){return gc('g'+[w,h,d],()=>{const x=w/2,z=d/2;const v=[-x,0,z,x,0,z,x,h,0,-x,0,z,x,h,0,-x,h,0,x,0,-z,-x,0,-z,-x,h,0,x,0,-z,-x,h,0,x,h,0,x,0,z,x,0,-z,x,h,0,-x,0,-z,-x,0,z,-x,h,0];
 const g=new TH.BufferGeometry();g.setAttribute('position',new TH.Float32BufferAttribute(v,3));g.computeVertexNormals();return g})}
function P(g,m,x,y,z,ry,rx,rz){const me=new TH.Mesh(g,m);me.position.set(x||0,y||0,z||0);if(ry)me.rotation.y=ry;if(rx)me.rotation.x=rx;if(rz)me.rotation.z=rz;me.castShadow=true;me.receiveShadow=true;return me}
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new TH.CanvasTexture(c);t.colorSpace=TH.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=TH.RepeatWrapping;t.repeat.set(rep,rep)}t.anisotropy=8;return t}
let soilMat,targetMat,flagMats;

// ---------- edificios
function flag(o,h){const g=new TH.Group();g.add(P(cylG(.022,.022,h,6),mat(C.WOOD_D)));const f=new TH.Mesh(flagGeo,flagMats[o]);f.position.set(0,h-.02,0);f.castShadow=true;g.add(f);return g}
function timberFrame(g,w,h,d,y,z){const m=mat(C.TIMBER);for(const sx of[-1,1])for(const sz of[-1,1])g.add(P(boxG(.07,h,.07),m,sx*(w/2-.02),y,z+sz*(d/2-.02)));g.add(P(boxG(w+.02,.06,d+.02),m,0,y+h*.62,z))}
function wallDir(e){if(!e)return 0;const G=I.G;const at=(x,y)=>{if(x<0||y<0||x>=MW||y>=MH)return false;const o=G.occ[y*MW+x];const b=o&&G.ents.get(o);return !!(b&&b.kind==='bld'&&B[b.type].wall&&!B[b.type].trap)};
 const h=at(e.tx-1,e.ty)||at(e.tx+1,e.ty),v=at(e.tx,e.ty-1)||at(e.tx,e.ty+1);return v&&!h?1:0}
const ART=root.ImperiaArt,NAT=root.ImperiaNature&&root.ImperiaNature.ok?root.ImperiaNature:null;
function tierOf(o){const G=I.G;const p=G&&G.players[o];return p?Math.min(8,p.age):0}
function buildModel(type,o,e,tier){const g=ART.building(type,o,tier??tierOf(o),e?wallDir(e):0);
 if(type==='farm'){const n=13,crop=new TH.InstancedMesh(gc('cropG',()=>{const k=new ART.Kit();for(let i=0;i<5;i++){const a=i*2.4,x=Math.cos(a)*.035,z=Math.sin(a)*.045,t=.12*(i%3-1);k.add(new TH.ConeGeometry(.007,.24,3,1,true).translate(0,.12,0),'matte',[0xb9b45a,0xcfc066,0xa3ad50][i%3],x,0,z,a,t,t);k.add(new TH.ConeGeometry(.017,.09,4,1,true).translate(0,.27,0),'matte',[0xf0cf78,0xe6c06a,0xf6dc8e][i%3],x,0,z,a,t,t)}return k.geos().matte}),ART.M.matte,n*n);crop.castShadow=true;crop.receiveShadow=true;
  let i=0;for(let a=0;a<n;a++)for(let b=0;b<n;b++){dummy.position.set(-.84+a*.14+Math.sin(a*7+b*3)*.018,.06,-.84+b*.14+Math.cos(a*5+b*11)*.022);dummy.rotation.set(0,a*b*1.7,0);{const q=.82+.3*(((a*37+b*91)%17)/17);dummy.scale.set(1,q,1)}dummy.updateMatrix();crop.setMatrixAt(i++,dummy.matrix)}g.add(crop);g.userData.crop=crop}
 return g}
// las unidades únicas modernas usan el modelo de su rama base, algo más grandes
function unitModel(type,o,up,age){const vt=I.visType?I.visType(type,age||0):type;const g=(age!=null&&ART.unitEra&&ART.unitEra(vt,o,age))||ART.unit(vt,o,up);if(vt!==type)g.scale.multiplyScalar(1.12);if(type==='hero'&&ART.heroMark)ART.heroMark(g,o,age);return g}
const eraOf=e=>{const a=tierOf(e.owner);return ART.unitEraTier?ART.unitEraTier(I.visType?I.visType(e.type,a):e.type,a):null};
function relicModel(){return ART.relic()}
// ---------- terreno
let splatTex,splatData,depthTex;
function coastDistT(G){const d=new Float32Array(MW*MH).fill(99),q=[];for(let i=0;i<MW*MH;i++)if(G.ter[i]!==1){d[i]=0;q.push(i)}
 for(let h=0;h<q.length;h++){const i=q[h],x=i%MW,y=(i/MW)|0;for(const [dx,dy,w] of[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.41],[1,-1,1.41],[-1,1,1.41],[-1,-1,1.41]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=ny*MW+nx;if(d[j]>d[i]+w){d[j]=d[i]+w;q.push(j)}}}return d}
function landDistT(G){const d=new Float32Array(MW*MH).fill(99),q=[];for(let i=0;i<MW*MH;i++)if(G.ter[i]===1){d[i]=0;q.push(i)}
 for(let h=0;h<q.length;h++){const i=q[h],x=i%MW,y=(i/MW)|0;for(const [dx,dy] of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=ny*MW+nx;if(d[j]>d[i]+1){d[j]=d[i]+1;q.push(j)}}}return d}
// agua: mar/lagos grandes frente a ríos (la arena de playa solo va junto al mar)
let WI=null;
function waterInfo(G){const n=MW*MH,sea=new Uint8Array(n),RC=I.realCells?I.realCells():null;
 if(RC){for(let i=0;i<n;i++)sea[i]=G.ter[i]===1&&RC.wa[i]?1:0}
 else{const c=new Int32Array(n).fill(-1);for(let s0=0;s0<n;s0++){if(G.ter[s0]!==1||c[s0]>=0)continue;const q=[s0];c[s0]=s0;for(let h=0;h<q.length;h++){const i=q[h],x=i%MW,y=(i/MW)|0;for(const [dx,dy] of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=ny*MW+nx;if(G.ter[j]===1&&c[j]<0){c[j]=s0;q.push(j)}}}
  let minx=1e9,maxx=-1,miny=1e9,maxy=-1;for(const i of q){const x=i%MW,y=(i/MW)|0;minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y)}
  const thick=q.length/Math.max(1,Math.max(maxx-minx,maxy-miny));if(q.length>=40&&thick>3)for(const i of q)sea[i]=1}}
 const dist=src=>{const d=new Float32Array(n).fill(99),q=[];for(let i=0;i<n;i++)if(src(i)){d[i]=0;q.push(i)}for(let h=0;h<q.length;h++){const i=q[h],x=i%MW,y=(i/MW)|0;for(const [dx,dy] of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=ny*MW+nx;if(d[j]>d[i]+1){d[j]=d[i]+1;q.push(j)}}}return d};
 return WI={sea,seaD:dist(i=>sea[i]===1),wD:dist(i=>G.ter[i]===1||G.ter[i]===2),RC}}
const PR=3;// resolución de la máscara de pavimento (texeles por casilla): calles finas y curvas
function buildSplat(G){splatData=new Uint8Array(MW*MH*4);paveData=new Uint8Array(MW*PR*MH*PR*4);waterInfo(G);const ld=WI.seaD,wd0=WI.wD,arid=G.cfg&&G.cfg.map==='arabia';
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x,t=G.ter[i];let dirt=0,sand=0,rock=0;
  if(t===1)sand=WI.sea[i]?255:150;else if(t===2)sand=200;else{const cd=ld[i];if(cd<=1)sand=240;else if(cd<=2)sand=120;else if(wd0[i]<=1)dirt=150;
   const h=G.hgt?G.hgt[i]:0,hx=G.hgt?Math.abs((G.hgt[Math.min(MW*MH-1,i+1)]||0)-(G.hgt[Math.max(0,i-1)]||0))+Math.abs((G.hgt[Math.min(MW*MH-1,i+MW)]||0)-(G.hgt[Math.max(0,i-MW)]||0)):0;
   rock=Math.max(0,Math.min(255,(hx-.35)*400));const n=ART.fbm(x/9,y/9,77,3);dirt=Math.max(dirt,Math.max(0,Math.min(255,(n-(arid?.42:.6))*700)));}
  const o=G.occ[i],e=o&&G.ents.get(o);if(e&&e.kind==='res'&&(e.type==='gold'||e.type==='stone'))rock=Math.max(rock,220);
  splatData[i*4]=dirt;splatData[i*4+1]=sand;splatData[i*4+2]=rock;splatData[i*4+3]=Math.round(ART.fbm(x/22,y/22,91,3)*255)}
 for(const b of G.bases)stampDirt(b.cx-1.5,b.cy-1.5,3,5.5,1);
 for(const e of G.list)if(e.kind==='res'&&(e.type==='gold'||e.type==='stone'))stampRock(e.tx,e.ty);
 if(splatTex)splatTex.dispose();splatTex=new TH.DataTexture(splatData,MW,MH);splatTex.magFilter=TH.LinearFilter;splatTex.minFilter=TH.LinearFilter;splatTex.needsUpdate=true;
 if(paveTex)paveTex.dispose();paveTex=new TH.DataTexture(paveData,MW*PR,MH*PR);paveTex.magFilter=TH.LinearFilter;paveTex.minFilter=TH.LinearFilter;paveTex.needsUpdate=true}
function stampRock(tx,ty){for(let y=ty-1;y<=ty+1;y++)for(let x=tx-1;x<=tx+1;x++){if(x<0||y<0||x>=MW||y>=MH)continue;const i=(y*MW+x)*4;splatData[i+2]=Math.max(splatData[i+2],x===tx&&y===ty?170:45)}}
// tierra pisada alrededor de un edificio (como en los RTS clásicos)
function stampDirt(tx,ty,size,rad,k){if(!splatData)return;const cx=tx+size/2,cy=ty+size/2,R=size/2+rad;
 for(let y=Math.floor(cy-R-1);y<=cy+R+1;y++)for(let x=Math.floor(cx-R-1);x<=cx+R+1;x++){if(x<0||y<0||x>=MW||y>=MH)continue;const d=Math.hypot(x+.5-cx,y+.5-cy);if(d>R)continue;
  const i=(y*MW+x)*4;if(splatData[i+1]>200)continue;const v=Math.round(255*Math.min(1,(R-d)/Math.max(.8,rad*.7))*(k??1));splatData[i]=Math.max(splatData[i],v);
}
 if(paveData){const R2=size/2+Math.min(rad*.9,2),W2=MW*PR;for(let py=Math.max(0,Math.floor((cy-R2)*PR));py<Math.min(MH*PR,Math.ceil((cy+R2)*PR));py++)for(let px=Math.max(0,Math.floor((cx-R2)*PR));px<Math.min(W2,Math.ceil((cx+R2)*PR));px++){const d=Math.hypot((px+.5)/PR-cx,(py+.5)/PR-cy);if(d<R2){const j=(py*W2+px)*4;paveData[j]=Math.max(paveData[j],Math.round(255*Math.min(1,(R2-d)/1.1)))}}}
 if(splatTex)splatTex.needsUpdate=true;if(paveTex)paveTex.needsUpdate=true}
const timeU=()=>ART.timeU;
// texturas fotográficas del suelo (ambientCG, CC0) empaquetadas en terrain_data.js
let TX=null;function terrTex(){if(TX)return TX;const D=root.IMPERIA_TERRAIN;if(!D)return null;TX={};const L=new TH.TextureLoader();for(const k in D){const t=L.load(D[k]);t.wrapS=t.wrapT=TH.RepeatWrapping;t.anisotropy=8;if(k!=='rockN')t.colorSpace=TH.SRGBColorSpace;TX[k]=t}return TX}
if(root.IMPERIA_TERRAIN)setTimeout(()=>{try{terrTex()}catch(e){}},0);
// relieve visual: montañas escarpadas (el juego solo guarda la altura media; aquí se añaden picos y crestas)
let TR=null;
const sstep=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
function terrH(x,z){if(!TR)return hT(x,z);const gx=Math.max(0,Math.min(TR.gw-1.001,(x+TR.MG)*TR.seg)),gz=Math.max(0,Math.min(TR.gh-1.001,(z+TR.MG)*TR.seg)),x0=gx|0,z0=gz|0,fx=gx-x0,fz=gz-z0,W=TR.gw+0,Y=TR.Y;
 const a=Y[z0*W+x0],b=Y[z0*W+x0+1],c=Y[(z0+1)*W+x0],d=Y[(z0+1)*W+x0+1];return a+(b-a)*fx+(c-a)*fz+(a-b-c+d)*fx*fz}
const GTX={};
function buildTerrain(G){
 buildSplat(G);const T2=ART.T,PX=terrTex();const RC=WI.RC;const n=MW*MH;
 // por casilla: profundidad dentro de la montaña, nieve, aridez, desierto, verdor y tinte del satélite
 const md=new Float32Array(n),q=[];for(let i=0;i<n;i++){if(G.ter[i]===3)md[i]=99;else q.push(i)}
 for(let h=0;h<q.length;h++){const i=q[h],x=i%MW,y=(i/MW)|0;for(const [dx,dy] of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=ny*MW+nx;if(md[j]>md[i]+1){md[j]=md[i]+1;q.push(j)}}}
 let hmax=0;if(G.hgt)for(let i=0;i<n;i++)hmax=Math.max(hmax,G.hgt[i]);
 const snowT=new Float32Array(n),aridT=new Float32Array(n),desT=new Float32Array(n),lushT=new Float32Array(n),tint=new Float32Array(n*3).fill(1);const mapId=G.cfg&&G.cfg.map;
 for(let y=0;y<MH;y++){const lat=RC&&NAT?Math.abs(NAT.latAt(G.real,y,MH)):45;const snowLine=4700-Math.max(0,lat-22)*95;
  for(let x=0;x<MW;x++){const i=y*MW+x;
   if(RC){const r=RC.col[i*3],g=RC.col[i*3+1],b=RC.col[i*3+2],l=r*.3+g*.59+b*.11,el=RC.el[i];
    snowT[i]=Math.max(sstep(snowLine,snowLine+900,el),l>175&&b>150?sstep(175,215,l):0);
    aridT[i]=r>g+3&&l>75?Math.min(1,((r-g)/30+(l-90)/120)*.8):0;desT[i]=r>g+8&&l>120?sstep(120,165,l):0;lushT[i]=Math.max(0,Math.min(1,(g-Math.max(r,b)-3)/8))*sstep(95,55,l);
    const L=Math.max(20,l);tint[i*3]=Math.min(1.5,Math.max(.6,r/L));tint[i*3+1]=Math.min(1.5,Math.max(.6,g/L));tint[i*3+2]=Math.min(1.5,Math.max(.6,b/L))}
   else{const h=G.hgt?G.hgt[i]:0,f=ART.fbm(x/16,y/16,211,3);snowT[i]=hmax>2.6?sstep(hmax*.82,hmax*.95,h):0;
    if(mapId==='arabia'){aridT[i]=.55+f*.5;desT[i]=sstep(.5,.75,f)}else{aridT[i]=sstep(.62,.8,f)*.6;lushT[i]=sstep(.45,.25,f)*(mapId==='bosque'?1:.7)}}}}
 // malla del terreno
 const seg=RC?2.5:2,MG=20,gw=Math.round((MW+2*MG)*seg)+1,gh=Math.round((MH+2*MG)*seg)+1;const geo=new TH.PlaneGeometry(MW+2*MG,MH+2*MG,gw-1,gh-1);geo.rotateX(-Math.PI/2);geo.translate(MW/2,0,MH/2);
 {const uv=geo.attributes.uv,pp=geo.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,pp.getX(i)/MW,1-pp.getZ(i)/MH)}
 const pos=geo.attributes.position,cnt=pos.count,Y=new Float32Array(cnt),mixA=new Float32Array(cnt*4),tintA=new Float32Array(cnt*4);
 const tileAt=(A,x,z)=>{const fx=Math.max(0,Math.min(MW-1.001,x-.5)),fz=Math.max(0,Math.min(MH-1.001,z-.5)),x0=fx|0,z0=fz|0,tx=fx-x0,tz=fz-z0,x1=Math.min(MW-1,x0+1),z1=Math.min(MH-1,z0+1);
  return A[z0*MW+x0]*(1-tx)*(1-tz)+A[z0*MW+x1]*tx*(1-tz)+A[z1*MW+x0]*(1-tx)*tz+A[z1*MW+x1]*tx*tz};
 const mdV=new Float32Array(cnt);
 for(let i=0;i<cnt;i++){const x=pos.getX(i),z=pos.getZ(i);let w=0,f=0,nn=0,mm=0;
  // orillas redondeadas: peso por distancia a los centros de las casillas cercanas (evita la escalera de casillas)
  for(let dz=-2;dz<=1;dz++)for(let dx=-2;dx<=1;dx++){const tx=Math.floor(x)+dx,tz=Math.floor(z)+dz;const wt=Math.max(0,1.3-Math.hypot(tx+.5-x,tz+.5-z));if(wt<=0)continue;nn+=wt;const t=G.ter[Math.min(MH-1,Math.max(0,tz))*MW+Math.min(MW-1,Math.max(0,tx))];if(t===1)w+=wt;else if(t===2)f+=wt}
  const a=w/nn,b=f/nn,nz=(ART.fbm(x*.9,z*.9,5,2)-.5)*.06;
  // montaña: sube con la distancia al borde, con crestas (ruido "ridged") y picos
  const m=tileAt(md,x,z);let boost=0;if(m>.55){const k=Math.min(m-.55,3.6);const r1=1-Math.abs(ART.fbm(x*.23,z*.23,41,3)*2-1),r2=1-Math.abs(ART.fbm(x*.61,z*.61,43,2)*2-1);boost=k*.85+(r1*r1*1.3+r2*.35)*Math.min(1,k*.9)}
  mdV[i]=m;Y[i]=(a>0||b>0?-.75*a*a-.08*a-.34*b:nz)+hT(x,z)+boost;pos.setY(i,Y[i]);
  mixA[i*4+1]=tileAt(snowT,x,z);mixA[i*4+2]=tileAt(aridT,x,z);mixA[i*4+3]=tileAt(desT,x,z);
  tintA[i*4]=tileAt(tint,x,z)/1;tintA[i*4+3]=tileAt(lushT,x,z)}
 // el tinte se interpola por canal
 if(RC){const tr=new Float32Array(n),tg=new Float32Array(n),tb=new Float32Array(n);for(let i=0;i<n;i++){tr[i]=tint[i*3];tg[i]=tint[i*3+1];tb[i]=tint[i*3+2]}for(let i=0;i<cnt;i++){const x=pos.getX(i),z=pos.getZ(i);tintA[i*4]=tileAt(tr,x,z);tintA[i*4+1]=tileAt(tg,x,z);tintA[i*4+2]=tileAt(tb,x,z)}}
 else for(let i=0;i<cnt;i++){tintA[i*4]=tintA[i*4+1]=tintA[i*4+2]=1}
 geo.computeVertexNormals();const nor=geo.attributes.normal;
 for(let i=0;i<cnt;i++){const ny=nor.getY(i);const slope=1-ny;mixA[i*4]=Math.max(sstep(.22,.45,slope),sstep(.6,1.4,mdV[i]));
  // nieve: en cumbres altas (también por altura en las montañas); menos en paredes muy verticales
  const hs=mdV[i]>1.2&&Y[i]>(RC?3.6:2.9)?sstep(RC?3.6:2.9,(RC?3.6:2.9)+1.2,Y[i]):0;mixA[i*4+1]=Math.max(mixA[i*4+1],hs)*(1-sstep(.45,.75,slope)*.7)}
 geo.setAttribute('aMix',new TH.BufferAttribute(mixA,4));geo.setAttribute('aTint',new TH.BufferAttribute(tintA,4));
 TR={seg,MG,gw,gh,Y,md,snowT,aridT,lushT};
 const tx=k=>PX&&PX[k]?PX[k]:null,mt=(k,n)=>{const id=k+(n||'');return GTX[id]?GTX[id]:(GTX[id]=ART.fotoTex?ART.fotoTex(k,n):null)};
 const m=new TH.MeshStandardMaterial({map:tx('grass')||T2.grass,roughness:.95,metalness:0});
 const U2={tPave:{get value(){return paveTex}},tPaveM:paveTU,uPave:paveU,tDirt:{value:mt('gDirt')||tx('dirt')||T2.dirt},tSand:{value:mt('gSand')||tx('sand')||T2.sand},tRock:{value:mt('gRock')||tx('rock')||T2.rock},tRockN:{value:mt('gRock','n')||whiteTex},tSandN:{value:mt('gSand','n')||whiteTex},tSplat:{value:splatTex},uRep:{value:new TH.Vector2(MW/3.2,MH/3.2)},
  tLush:{value:tx('lush')||T2.grass},tArid:{value:tx('arid')||T2.sand},tDes:{value:tx('desert')||T2.sand},tSnow:{value:tx('snow')||T2.sand},uTintK:{value:RC?.42:0},uPhoto:{value:PX?1:0}};
 fogify(m);const pf=m.onBeforeCompile;m.onBeforeCompile=sh=>{pf(sh);Object.assign(sh.uniforms,U2);
  sh.vertexShader='attribute vec4 aMix,aTint;varying vec4 vMix,vTint;varying vec3 vWP,vWN;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMix=aMix;vTint=aTint;vWP=position;vWN=normal;');
  sh.fragmentShader='uniform sampler2D tDirt,tSand,tRock,tRockN,tSandN,tSplat,tPave,tPaveM,tLush,tArid,tDes,tSnow;uniform vec2 uRep;uniform float uPave,uTintK,uPhoto;varying vec4 vMix,vTint;varying vec3 vWP,vWN;float gRough=1.,gWet=0.;vec3 gBump=vec3(0.);\nfloat lm3(vec3 c){return dot(c,vec3(.3,.59,.11));}\n'+sh.fragmentShader.replace('#include <map_fragment>',`
  vec2 tuv=vMapUv*uRep;vec4 sp=texture2D(tSplat,vec2(vMapUv.x,1.-vMapUv.y));
  vec3 g1=texture2D(map,tuv).rgb,g2=texture2D(map,tuv*.31+vec2(.37,.11)).rgb;vec3 gr=mix(g1,g2,.45);
  float nz=texture2D(tRock,tuv*.043+.17).g;float edge=(nz-.3)*2.;
  vec3 lu=mix(texture2D(tLush,tuv*.8).rgb,texture2D(tLush,tuv*.27+.3).rgb,.4);gr=mix(gr,lu,smoothstep(.2,.8,vTint.a+edge*.2)*.85);
  vec3 ar=mix(texture2D(tArid,tuv*.9).rgb,texture2D(tArid,tuv*.27+.2).rgb,.4);ar=mix(ar,gr*vec3(1.1,1.,.8),.38);ar=mix(ar,vec3(lm3(ar)),.24)*vec3(.93,.95,.97);gr=mix(gr,ar,smoothstep(.3,.8,vMix.z+edge*.3)*.85);
  vec3 de=mix(texture2D(tDes,tuv*.7).rgb,texture2D(tDes,tuv*.21+.4).rgb,.4);de=mix(de,vec3(lm3(de)),.3)*vec3(.92,.93,.95);gr=mix(gr,de,smoothstep(.3,.7,vMix.w+edge*.25));
  vec3 di=mix(texture2D(tDirt,tuv*.9).rgb,texture2D(tDirt,tuv*.23+.5).rgb,.4);vec3 sa=mix(texture2D(tSand,tuv*1.1).rgb,texture2D(tSand,tuv*.3+.2).rgb,.35);
  // roca con proyección biplanar para que las laderas no se estiren
  vec3 an=abs(normalize(vWN));an=pow(an,vec3(4.));an/=an.x+an.y+an.z;
  vec3 ro=texture2D(tRock,vWP.xz*.23).rgb*an.y+texture2D(tRock,vWP.xy*.23).rgb*an.z+texture2D(tRock,vWP.zy*.23).rgb*an.x;
  vec3 sn=texture2D(tSnow,tuv*.6).rgb*1.05;
  // las capas se mezclan por su relieve: la hierba asoma entre las piedras en vez de fundirse en una mancha borrosa
  float hg=lm3(gr)*1.6,hd=lm3(di)*1.2,hr=lm3(ro)*1.5,hs=lm3(sa);
  float wd=smoothstep(.34,.56,sp.r+edge*.3+(hd-hg)*.55),ws=smoothstep(.34,.56,sp.g+edge*.22+(hs-hg)*.18),wr=smoothstep(.4,.58,max(sp.b,vMix.x*.95)+edge*.28+(hr-hg)*.6);
  // manchas grandes: hierba más seca o más fresca y suelo pisado
  float mac=texture2D(tRock,tuv*.017+.6).g*.6+texture2D(tDirt,tuv*.031+.2).g*.4;gr*=mix(vec3(1.12,1.04,.82),vec3(.80,.90,.78),smoothstep(.28,.55,mac));
  // arena mojada en la orilla
  gWet=smoothstep(.02,-.16,vWP.y-.02)*ws;sa*=mix(vec3(1.),vec3(.56,.52,.48),gWet);
  vec3 col=mix(gr,di,wd);col=mix(col,sa,ws);col=mix(col,ro,wr);
  col=mix(col,sn,smoothstep(.35,.62,vMix.y+edge*.25));
  col*=mix(vec3(1.),vTint.rgb,uTintK*(1.-ws)*(1.-smoothstep(.35,.62,vMix.y)));
  col*=mix(.86,1.12,sp.a);
  float od=max(max(-vWP.x,vWP.x-uMap.x),max(-vWP.z,vWP.z-uMap.y));col*=1.-.8*smoothstep(0.,6.,od);
  float pv=texture2D(tPave,vec2(vMapUv.x,1.-vMapUv.y)).r;col=mix(col,texture2D(tPaveM,tuv*1.6).rgb,smoothstep(.35,.75,pv+edge*.15)*uPave);
  diffuseColor.rgb*=col;
  gRough=mix(mix(.96,.90,wr),.42,gWet);
  vec3 rn=texture2D(tRockN,vWP.xz*.23).xyz*2.-1.,sn2=texture2D(tSandN,tuv*1.1).xyz*2.-1.;
  gBump=vec3(rn.x,0.,-rn.y)*wr*1.1+vec3(sn2.x,0.,-sn2.y)*ws*.8*(1.-wr);
  float gl=lm3(mix(gr,di,wd))*(1.-max(ws,wr));vec2 gd=vec2(dFdx(gl),dFdy(gl));vec3 gx=dFdx(vWP),gy=dFdy(vWP);float gq=max(dot(gx,gx),1e-6),gw=max(dot(gy,gy),1e-6);gBump-=(gx*gd.x/gq+gy*gd.y/gw)*.055*(1.-ws);`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=gRough;')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(clamp(gBump,-1.2,1.2),0.)).xyz);')};
 m.customProgramCacheKey=()=>'terrain7';
 const gm=new TH.Mesh(geo,m);gm.receiveShadow=true;gm.castShadow=!!RC;world.add(gm);
 world.add(new TH.Mesh(new TH.PlaneGeometry(MW+300,MH+300).rotateX(-Math.PI/2).translate(MW/2,-1.4,MH/2),new TH.MeshBasicMaterial({color:0x07080a})));
 // agua: color por profundidad, espuma en la orilla y oleaje. La superficie sigue la altura local (ríos y lagos de montaña) y forma cascadas donde el río baja de golpe
 const cd=coastDistT(G),dd=new Uint8Array(n*4);for(let i=0;i<n;i++){const v=G.ter[i]===1?Math.min(255,Math.round(cd[i]/5*255)):0;dd[i*4]=v;dd[i*4+1]=WI.seaD[i]<=1.5?255:0;dd[i*4+3]=255}
 if(depthTex)depthTex.dispose();depthTex=new TH.DataTexture(dd,MW,MH);depthTex.magFilter=depthTex.minFilter=TH.LinearFilter;depthTex.needsUpdate=true;
 const wn=T2.wn;wn.repeat.set(MW/5,MH/5);
 waterMat=new TH.MeshStandardMaterial({color:0xffffff,roughness:.13,metalness:0,transparent:true,opacity:1,normalMap:wn,normalScale:new TH.Vector2(.45,.45),envMapIntensity:.72});
 fogify(waterMat);const pw=waterMat.onBeforeCompile;const WU={tDepth:{value:depthTex},uTime:ART.timeU,uMap2:mapU};
 waterMat.onBeforeCompile=sh=>{pw(sh);Object.assign(sh.uniforms,WU);
  sh.vertexShader='attribute float aFoam;attribute vec2 aFlow;varying float vFoam;varying vec2 vFlow;varying vec2 vWUv;\nuniform vec2 uMap2;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFoam=aFoam;vFlow=aFlow;vWUv=(modelMatrix*vec4(position,1.)).xz/uMap2;');
  sh.fragmentShader='uniform sampler2D tDepth;uniform float uTime;uniform vec2 uMap2;varying vec2 vWUv;varying float vFoam;varying vec2 vFlow;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec4 dpt=texture2D(tDepth,vWUv);float dp=dpt.r,seaK=dpt.g;
  vec3 shallow=vec3(.10,.23,.21),mid=vec3(.026,.115,.14),deep=vec3(.007,.042,.072);
  vec3 wc=mix(shallow,mid,smoothstep(.0,.35,dp));wc=mix(wc,deep,smoothstep(.35,1.,dp));wc=mix(vec3(.028,.095,.092),wc,seaK);
  vec2 wp=vWUv*uMap2;
  // espuma: rompientes que avanzan hacia la orilla, deshechas por el propio oleaje
  float fn=texture2D(normalMap,wp*.55+uTime*.012).r*.55+texture2D(normalMap,wp*1.7-uTime*.02).g*.45;float sw=fract(uTime*.11-dp*3.4+fn*.35);
  float fo=(smoothstep(.2,.02,dp)*smoothstep(.62,.95,sw)*smoothstep(.40,.62,fn)*.9+smoothstep(.055,.0,dp)*smoothstep(.36,.58,fn)*.8)*seaK;vec2 fd=normalize(vFlow+vec2(1e-4));vec2 sd=vec2(-fd.y,fd.x);
  float along=dot(wp,fd),across=dot(wp,sd);
  float st=fract(along*2.2-uTime*2.4+sin(across*9.)*.35)*.6+fract(along*4.1-uTime*3.7+sin(across*17.+1.3)*.4)*.4;
  float streak=smoothstep(.25,.75,st)*(.6+.4*sin(across*23.));
  fo+=vFoam*(.35+.75*streak);
  diffuseColor.rgb=mix(wc,vec3(.92,.95,.93),clamp(fo,0.,1.)*.85);
  float od=max(max(-vWUv.x,vWUv.x-1.)*uMap2.x,max(-vWUv.y,vWUv.y-1.)*uMap2.y);diffuseColor.rgb*=1.-.8*smoothstep(0.,6.,od);
  diffuseColor.a=mix(mix(.84,.46,seaK),.96,smoothstep(0.,.42,dp))+fo*.4;`)
   .replace('#include <normal_fragment_maps>',`{vec2 q=vWUv*uMap2;vec3 a=texture2D(normalMap,q*.21+vec2(uTime*.011,uTime*.007)).xyz,b=texture2D(normalMap,q.yx*.47+vec2(-uTime*.017,uTime*.012)).xyz,c=texture2D(normalMap,q*1.25+vec2(uTime*.03,-uTime*.022)).xyz;
    vec2 wv=((a.xy-.5)*2.4+(b.xy-.5)*1.9+(c.xy-.5)*1.3)*mix(.42,.74,seaK);normal=normalize((viewMatrix*vec4(normalize(vec3(wv.x,1.,wv.y)),0.)).xyz);}`)
   // el destello del sol se comprime: sin esto cada ola pasa el umbral del resplandor y el mar se llena de puntos blancos
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{vec3 ds=reflectedLight.directSpecular;reflectedLight.directSpecular=ds*.075/(.3+max(ds.r,max(ds.g,ds.b)));}')};
 waterMat.customProgramCacheKey=()=>"water11";
 {const wseg=2,WG=20,ww=(MW+2*WG)*wseg+1,wh=(MH+2*WG)*wseg+1;const P=[],F=[],FL=[],IX=[];const vid=new Int32Array(ww*wh).fill(-1);const near=new Uint8Array(n);
  for(let i=0;i<n;i++)if(G.ter[i]===1||G.ter[i]===2){const x=i%MW,y=(i/MW)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<MW&&yy<MH)near[yy*MW+xx]=1}}
  // caída del agua por casilla: desnivel con las casillas de agua vecinas (solo ríos; el mar no tiene saltos)
  const fall=new Float32Array(n);if(G.hgt)for(let i=0;i<n;i++){if(!(G.ter[i]===1||G.ter[i]===2)||WI.sea[i])continue;const x=i%MW,y=(i/MW)|0;let m=0;for(const [dx,dy] of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=MW||yy>=MH)continue;const j=yy*MW+xx;if(G.ter[j]===1||G.ter[j]===2)m=Math.max(m,Math.abs(G.hgt[j]-G.hgt[i]))}fall[i]=sstep(.12,.4,m)}
  const V=(gx,gz)=>{const k=gz*ww+gx;if(vid[k]>=0)return vid[k];const x=gx/wseg-WG,z=gz/wseg-WG;const h=hT(x,z);const g=tileAt(fall,x,z);const ti=Math.min(MH-1,Math.max(0,Math.floor(z)))*MW+Math.min(MW-1,Math.max(0,Math.floor(x)));P.push(x,h-.2,z);F.push(WI.seaD[ti]<=1?0:g);{const e=.35,ax=hT(x-e,z)-hT(x+e,z),az=hT(x,z-e)-hT(x,z+e),l=Math.hypot(ax,az)||1;FL.push(ax/l,az/l)}return vid[k]=P.length/3-1};
  for(let gz=0;gz<wh-1;gz++)for(let gx=0;gx<ww-1;gx++){const tx=Math.min(MW-1,Math.max(0,Math.floor(gx/wseg)-WG)),tz=Math.min(MH-1,Math.max(0,Math.floor(gz/wseg)-WG));if(!near[tz*MW+tx])continue;const a=V(gx,gz),b=V(gx+1,gz),c=V(gx,gz+1),d=V(gx+1,gz+1);IX.push(a,c,b,b,c,d)}
  const wg=new TH.BufferGeometry();wg.setAttribute('position',new TH.Float32BufferAttribute(P,3));wg.setAttribute('aFoam',new TH.Float32BufferAttribute(F,1));wg.setAttribute('aFlow',new TH.Float32BufferAttribute(FL,2));
  const uv=new Float32Array(P.length/3*2);for(let i=0;i<P.length/3;i++){uv[i*2]=P[i*3]/MW;uv[i*2+1]=1-P[i*3+2]/MH}wg.setAttribute('uv',new TH.BufferAttribute(uv,2));
  wg.setIndex(IX);wg.computeVertexNormals();const nr=wg.attributes.normal;for(let i=0;i<nr.count;i++)nr.setXYZ(i,0,1,0);
  // cascadas: puntos de salpicadura donde la lámina de agua cae
  falls=[];for(let i=0;i<F.length;i++)if(F[i]>.55&&Math.random()<.35)falls.push([P[i*3],P[i*3+1],P[i*3+2]]);
  const wm=new TH.Mesh(wg,waterMat);wm.receiveShadow=true;world.add(wm)}
}
let falls=[];
let VEG=null;
function buildDecor(G){if(NAT)return buildDecorNat(G);
 let s=77;const rr=()=>{s=(s*16807)%2147483647;return s/2147483647};const k=(MW*MH/7744)*(quality==='low'?.35:quality==='medium'?.7:1);
 const spots=[];for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){const i=y*MW+x;if(!G.block[i]&&!G.occ[i]&&G.ter[i]===0&&splatData[i*4+1]<150)spots.push([x,y])}if(!spots.length)return;
 const nt=Math.round(5200*k),nr=Math.round(420*k),nf=Math.round(1200*k),nb=Math.round(260*k);
 const tuft=new TH.InstancedMesh(VEG.tuft,ART.M.grassBlade,nt),rock=new TH.InstancedMesh(VEG.rock[0],ART.M.stone,nr),flower=new TH.InstancedMesh(sphG(.028,0),mat(0xffffff,{roughness:.6}),nf),bush=new TH.InstancedMesh(VEG.bush[0],ART.M.leaf,nb);
 const add=(m,n,f)=>{for(let i=0;i<n;i++){const [x,y]=spots[Math.floor(rr()*spots.length)];f(i,x+rr(),y+rr())}m.instanceMatrix.needsUpdate=true};
 const col=new TH.Color(),arid=G.cfg&&G.cfg.map==='arabia';
 add(tuft,nt,(i,x,z)=>{dummy.position.set(x,hT(x,z),z);dummy.rotation.set(0,rr()*6,0);const q=.6+rr()*.9;dummy.scale.set(q,q*(.6+rr()*.8),q);dummy.updateMatrix();tuft.setMatrixAt(i,dummy.matrix);col.setHSL(arid?.15+rr()*.05:.22+rr()*.06,.5,.55+rr()*.3);tuft.setColorAt(i,col)});
 add(rock,nr,(i,x,z)=>{dummy.position.set(x,hT(x,z),z);dummy.rotation.set(0,rr()*6,0);const q=.35+rr()*.8;dummy.scale.set(q,q,q);dummy.updateMatrix();rock.setMatrixAt(i,dummy.matrix)});
 const fc=[0xf3efe2,0xf1d25a,0xb48ad6,0xe9786b];
 add(flower,nf,(i,x,z)=>{dummy.position.set(x,.08+hT(x,z),z);dummy.rotation.set(0,0,0);dummy.scale.setScalar(.8+rr()*.6);dummy.updateMatrix();flower.setMatrixAt(i,dummy.matrix);col.setHex(fc[Math.floor(rr()*4)]);flower.setColorAt(i,col)});
 // arbustos: preferentemente junto a los bosques
 let bi=0;for(const e of G.list){if(bi>=nb)break;if(e.kind!=='res'||e.type!=='tree'||rr()>.12)continue;const a=rr()*6,x=e.tx+.5+Math.cos(a)*1.1,z=e.ty+.5+Math.sin(a)*1.1,tx=x|0,tz=z|0;if(tx<0||tz<0||tx>=MW||tz>=MH||G.block[tz*MW+tx])continue;
  dummy.position.set(x,hT(x,z),z);dummy.rotation.set(0,rr()*6,0);dummy.scale.setScalar(.7+rr()*.6);dummy.updateMatrix();bush.setMatrixAt(bi++,dummy.matrix)}bush.count=bi;bush.instanceMatrix.needsUpdate=true;
 for(const m of[tuft,rock,bush])m.receiveShadow=true;bush.castShadow=true;rock.castShadow=true;world.add(tuft,rock,flower,bush);
}// decorado con modelos reales: hierba, flores, matorrales y rocas (también sobre las montañas)
function buildDecorNat(G){let s=77;const rr=()=>{s=(s*16807)%2147483647;return s/2147483647};const k=(MW*MH/7744)*(quality==='low'?.35:quality==='medium'?.7:1);
 const spots=[],dry=[];for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){const i=y*MW+x;if(G.block[i]||G.occ[i]||G.ter[i]!==0||splatData[i*4+1]>=150)continue;if(TR&&(TR.snowT[i]>.4))continue;if(TR&&TR.aridT[i]>.8&&(!WI||WI.wD[i]>2))dry.push([x,y]);else spots.push([x,y])}
 const col=new TH.Color();const all=spots.concat(dry);if(!all.length)return;
 const inst=(key,n,f,shadow)=>{const M=NAT.model(key);if(!M||n<=0)return;const ms=M.parts.map(P=>{const im=new TH.InstancedMesh(P.g0,P.mat,n);im.customDepthMaterial=P.dmat;im.castShadow=!!shadow;im.receiveShadow=true;world.add(im);return{im,P}});
  let c=0;for(let i=0;i<n;i++){const r=f(i);if(!r)continue;dummy.position.set(r.x,r.y,r.z);dummy.rotation.set(0,r.ry,0);dummy.scale.set(r.s,r.sy||r.s,r.s);dummy.updateMatrix();for(const {im,P} of ms){im.setMatrixAt(c,dummy.matrix);if(P.leaf){if(/Flowers/.test(P.tex||''))col.setRGB(1,1,1);else col.setRGB(r.cr??1,r.cg??1,r.cb??1);im.setColorAt(c,col)}}c++}
  for(const {im} of ms){im.count=c;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true}};
 const at=(list)=>{const [x,y]=list[Math.floor(rr()*list.length)];const px=x+rr(),pz=y+rr();return{x:px,z:pz,i:y*MW+x,y:hT(px,pz)}};
 const grassCol=(i,r)=>{const a=TR?Math.min(1,TR.aridT[i]):0;const v=.8+r*.35;return{cr:v*(1+a*.35),cg:v*(1-a*.08),cb:v*(1-a*.45)}};
 if(spots.length){const ng=Math.round(5200*k);for(const key of['grass1','grass2'])inst(key,ng>>1,()=>{const p=at(spots);const q=.5+rr()*.5;return Object.assign({x:p.x,y:p.y,z:p.z,s:q,sy:q*(.7+rr()*.6),ry:rr()*6},grassCol(p.i,rr()))});
  const nf=Math.round(420*k);for(const key of['flower1','flower2'])inst(key,nf>>1,()=>{const p=at(spots);if(TR&&TR.aridT[p.i]>.5)return null;const q=.8+rr()*.6;return{x:p.x,y:p.y,z:p.z,s:q,ry:rr()*6}})}
 // matorrales junto a los bosques
 const trees=G.list.filter(e=>e.kind==='res'&&e.type==='tree');const nb=Math.round(300*k);
 for(const key of['bush1','bush2','bush3','bushf'])inst(key,Math.round(nb/4),()=>{if(!trees.length)return null;for(let t=0;t<6;t++){const e=trees[Math.floor(rr()*trees.length)];const a=rr()*6,x=e.tx+.5+Math.cos(a)*1.1,z=e.ty+.5+Math.sin(a)*1.1,tx=x|0,tz=z|0;if(tx<0||tz<0||tx>=MW||tz>=MH||G.block[tz*MW+tx])continue;const q=.42+rr()*.32;const tc=NAT.tint('bush',rr(),new TH.Color(),TR?Math.min(1,TR.aridT[tz*MW+tx]):0);return{x,y:hT(x,z),z,s:q,ry:rr()*6,cr:tc.r,cg:tc.g,cb:tc.b}}return null},true);
 // rocas: dispersas por el llano, más en zonas secas y muchas en las montañas
 const mt=[];if(TR)for(let i=0;i<MW*MH;i++)if(G.ter[i]===3)mt.push(i);
 const nr=Math.round(110*k)+Math.min(1600,mt.length*.8|0);let ri=0;
 for(const key of['rock1','rock2','rock3','rock4','rock5'])inst(key,Math.round(nr/5),()=>{ri++;if(mt.length&&rr()<mt.length*.8/nr){const i=mt[Math.floor(rr()*mt.length)];const x=i%MW+rr(),z=((i/MW)|0)+rr();const q=.8+rr()*1.6;return{x,y:terrH(x,z)-.05,z,s:q,sy:q*(.55+rr()*.4),ry:rr()*6}}
  const p=at(dry.length&&rr()<.5?dry:all);const q=.45+rr()*.9;return{x:p.x,y:p.y-.03,z:p.z,s:q,sy:q*(.5+rr()*.4),ry:rr()*6}},true);
}

// ---------- vegetación realista (nature.js)
const natChunks=[];
// contexto del bioma por casilla para elegir especie
function natCtx(G){const RC=WI&&WI.RC,mapId=G.cfg&&G.cfg.map;let hmax=0;if(G.hgt)for(let i=0;i<MW*MH;i++)hmax=Math.max(hmax,G.hgt[i]);
 // en la campaña manda la latitud del lugar histórico: nada de palmeras en Lindisfarne
 const cN=root.CHRONO_CARTA&&G.cfg&&G.cfg.scn&&root.CHRONO_CARTA.N[G.cfg.scn],cLat=cN?cN.o[1]:null;
 const lat=y=>RC?NAT.latAt(G.real,y,MH):cLat!=null?cLat:mapId==='arabia'?29:mapId==='islas'?19:mapId==='bosque'?52:46;
 const f=(x,y,u)=>{const i=y*MW+x;return{lat:lat(y),el:RC?RC.el[i]:0,r:RC?RC.col[i*3]:null,g:RC?RC.col[i*3+1]:null,b:RC?RC.col[i*3+2]:null,hi:G.hgt&&hmax>.5?G.hgt[i]/hmax:0,coast:WI?WI.seaD[i]:99,arid:mapId==='arabia'?.75:TR?TR.aridT[i]:0,patch:ART.fbm(x/13,y/13,313,2),u}};
 f.aridAt=(x,y)=>TR?Math.min(1,TR.aridT[y*MW+x]):0;return f}
// instancias por (especie, trozo); los recursos se registran para poder talarlos y los decorativos no
function buildNat(items,reg,place,col){const CS=16,groups=new Map();
 for(const it of items){const k=it.key+'|'+Math.floor(it.x/CS)+','+Math.floor(it.z/CS);(groups.get(k)||groups.set(k,[]).get(k)).push(it)}
 for(const [k,list] of groups){const key=k.slice(0,k.indexOf('|'));const M=NAT.model(key);if(!M)continue;let cx=0,cz=0;for(const it of list){cx+=it.x;cz+=it.z}cx/=list.length;cz/=list.length;
  for(const P of M.parts){const im=new TH.InstancedMesh(P.g0,P.mat,list.length);im.customDepthMaterial=P.dmat;im.castShadow=true;im.receiveShadow=true;im.userData.ids=new Array(list.length);
   list.forEach((it,i)=>{if(it.e)place(reg(it.e,im,i,it.x,0,it.z,it.s,it.ry,it.sy));else{dummy.position.set(it.x,it.y,it.z);dummy.rotation.set(0,it.ry,0);dummy.scale.set(it.s,it.sy,it.s);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix)}
    if(P.leaf){NAT.tint(key,it.u,col,it.arid);im.setColorAt(i,col)}});
   im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;resRoot.add(im);natChunks.push({m:im,g0:P.g0,g1:P.g1,x:cx,z:cz})}}}
let lodK=1;// detalle de la vegetación: baja antes que la resolución cuando el equipo va justo
function natLod(){if(!natChunks.length)return;const far=view.dist>48,R2=(view.dist*.62*lodK+9*lodK)**2;for(const c of natChunks){const d=(c.x-view.tx)**2+(c.z-view.tz)**2;const g=!far&&d<R2?c.g0:c.g1;if(c.m.geometry!==g)c.m.geometry=g}}
// pez visto desde arriba: cuerpo ahusado con lomo y cola
const fishG=()=>gc('fishG',()=>{const o=[[.17,0],[.12,.032],[.04,.05],[-.05,.036],[-.115,.012],[-.18,.05],[-.16,0],[-.18,-.05],[-.115,-.012],[-.05,-.036],[.04,-.05],[.12,-.032]],v=[];for(let i=0;i<o.length;i++){const a=o[i],b=o[(i+1)%o.length];v.push(.01,.045,0,b[0],0,b[1],a[0],0,a[1])}const g=new TH.BufferGeometry();g.setAttribute('position',new TH.Float32BufferAttribute(v,3));g.setAttribute('uv',new TH.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.computeVertexNormals();return g});
function buildResources(G){if(!VEG)VEG=ART.trees();metalRes=null;
 const L={tree:[],gold:[],stone:[],berry:[],fish:[]};for(const e of G.list)if(e.kind==='res'&&!e.dead)(L[e.type==='shorefish'?'fish':e.type]||L.fish).push(e);
 const col=new TH.Color();
 const IM=(geo,m,n,shadow)=>{const im=new TH.InstancedMesh(geo,m,Math.max(1,n));im.count=n;im.castShadow=shadow!==false;im.receiveShadow=true;im.userData.ids=new Array(n);instMeshes.push(im);resRoot.add(im);return im};
 const reg=(e,m,i,x,y,z,s,ry,sy,kind)=>{m.userData.ids[i]=e.id;const rec={m,i,x,y:y+(e.type==='fish'?0:hT(x,z)),z,s,ry,sy:sy||s,kind};(resInst.get(e.id)||resInst.set(e.id,[]).get(e.id)).push(rec);return rec};
 const place=rec=>{dummy.position.set(rec.x,rec.y,rec.z);dummy.rotation.set(rec.rx||0,rec.ry,rec.rz||0);dummy.scale.set(rec.s*(rec.f??1),rec.sy*(rec.f??1),rec.s*(rec.f??1));dummy.updateMatrix();rec.m.setMatrixAt(rec.i,dummy.matrix)};
 // árboles: modelos realistas por especie según el bioma, en trozos de 16×16 casillas (recorte por cámara) con dos niveles de detalle
 if(NAT){natChunks.length=0;const items=[];const ctx=natCtx(G);
  for(const e of L.tree){const x=e.tx+.5+(e.v*7%1-.5)*.3,z=e.ty+.5+(e.v*13%1-.5)*.3,u=e.v*57%1;const key=NAT.species(ctx(e.tx,e.ty,u));const s=(.78+(e.v*31%1)*.4)*(key.startsWith('palm')?1.05:key.startsWith('pine')?.8:1);items.push({e,key,x,z,s,sy:s*(1+(e.v*3%1)*.18),ry:e.v*40,u:e.v*91%1,arid:ctx.aridAt(e.tx,e.ty)})}
  // árboles decorativos en las laderas de las montañas (no se talan)
  if(TR){let q=991;const r2=()=>{q=(q*16807)%2147483647;return q/2147483647};for(let i=0;i<MW*MH;i++){if(G.ter[i]!==3||TR.snowT[i]>.35)continue;const tx=i%MW,ty=(i/MW)|0;const m=TR.md[i];const p=m<=1?.55:m<=2?.3:.1;
   for(let k=0;k<2;k++){if(r2()>p*.6)continue;const x=tx+r2(),z=ty+r2(),y=terrH(x,z);if(TR.snowT[i]>.2&&r2()<.5)continue;const u=r2();const key=NAT.species(Object.assign(ctx(tx,ty,u),{hi:1}));const s=.7+r2()*.4;items.push({e:null,key,x,z,y,s,sy:s,ry:r2()*6,u:r2(),arid:0})}}}
  buildNat(items,reg,place,col);
  const proxy=IM(gc('treeProxy',()=>new TH.CylinderGeometry(.35,.35,1.7,6).translate(0,.85,0)),gc('proxyM',()=>new TH.MeshBasicMaterial({visible:false})),L.tree.length,false);
  L.tree.forEach((e,i)=>{const it=items[i];place(reg(e,proxy,i,it.x,0,it.z,it.s,0,it.sy))})}
 else{const vk=e=>e.v<.45?'pine'+(Math.floor(e.v*97)%VEG.pine.length):'oak'+(Math.floor(e.v*89)%VEG.oak.length);
 const byV={};for(const e of L.tree)(byV[vk(e)]||(byV[vk(e)]=[])).push(e);
 for(const key in byV){const list=byV[key],V=key.startsWith('pine')?VEG.pine[+key.slice(4)]:VEG.oak[+key.slice(3)];const crownM=key.startsWith('pine')?ART.M.needle:ART.M.leaf;
  const tr=IM(V.trunk,ART.M.bark,list.length),cr=IM(V.crown,crownM,list.length);
  list.forEach((e,i)=>{const x=e.tx+.5+(e.v*7%1-.5)*.3,z=e.ty+.5+(e.v*13%1-.5)*.3,s=.85+(e.v*31%1)*.45,ry=e.v*40;place(reg(e,tr,i,x,0,z,s,ry,s*(1+(e.v*3%1)*.25)));const c=reg(e,cr,i,x,0,z,s,ry,s*(1+(e.v*3%1)*.25));place(c);
   col.setRGB(.85+(e.v*11%1)*.3,.85+(e.v*5%1)*.3,.8+(e.v*7%1)*.25);cr.setColorAt(i,col)})}}
 // oro y piedra: rocas texturizadas con pepitas
 const gKit=new ART.Kit();gKit.add(new TH.OctahedronGeometry(.07,0),'gold',0xffffff,0,0,0);const nugGeo=gKit.geos().gold;
 const goldRock=IM(VEG.rock[0],ART.M.stone,L.gold.length*3),nug=IM(nugGeo,ART.M.gold,L.gold.length*5);let gi=0,ni=0;
 for(const e of L.gold){for(let q=0;q<3;q++){const a=e.v*20+q*2.1,rec=reg(e,goldRock,gi,e.tx+.5+Math.cos(a)*.22,.02,e.ty+.5+Math.sin(a)*.22,1.1+q*.18,a,1.2);place(rec);col.setRGB(.75,.68,.55);goldRock.setColorAt(gi++,col)}
  for(let q=0;q<5;q++){const a=e.v*9+q*1.3,rec=reg(e,nug,ni++,e.tx+.5+Math.cos(a)*.24,.12+q%2*.08,e.ty+.5+Math.sin(a)*.24,1+(q%3)*.3,a,1);rec.rx=a;place(rec)}}
 const stoneRock=IM(VEG.rock[1],ART.M.stone,L.stone.length*4);let si=0;
 for(const e of L.stone)for(let q=0;q<4;q++){const a=e.v*20+q*1.6,rec=reg(e,stoneRock,si,e.tx+.5+Math.cos(a)*(q?.24:0),.02,e.ty+.5+Math.sin(a)*(q?.24:0),(q?1.1:1.7)+q*.1,a,q?1.1:1.5);place(rec);col.setRGB(1.05,1.05,1.08);stoneRock.setColorAt(si++,col)}
 // vetas de metal: aparecen cuando el jugador llega a la Edad Industrial y la roca se vuelve mineral oscuro
 const oreM=gc('oreM',()=>new TH.MeshStandardMaterial({color:0xa9b8c6,metalness:.9,roughness:.28})),ore=IM(gc('oreG',()=>new TH.OctahedronGeometry(.075,0).scale(1,1.8,1)),oreM,L.stone.length*6);let oi=0;
 for(const e of L.stone)for(let q=0;q<6;q++){const a=e.v*13+q*1.05,r=.12+(q%3)*.1,rec=reg(e,ore,oi++,e.tx+.5+Math.cos(a)*r,.16+(q%2)*.1,e.ty+.5+Math.sin(a)*r,.9+(q%3)*.35,a,1);rec.rx=.4*(q%2?1:-1);rec.rz=a*.3;place(rec)}
 ore.visible=false;metalRes={rock:stoneRock,ore,on:false,m0:stoneRock.material};
 // arbustos de bayas
 const bush=IM(VEG.bush[1],ART.M.leaf,L.berry.length),berry=IM(sphG(.03,1),mat(0xa81c30,{roughness:.35,flatShading:false}),L.berry.length*9,false);
 let ui=0,bj=0;for(const e of L.berry){place(reg(e,bush,ui++,e.tx+.5,0,e.ty+.5,1.5,e.v*9,1.3));for(let q=0;q<9;q++){const a=q*.7+e.v*5,rr2=.12+(q%3)*.08,rec=reg(e,berry,bj++,e.tx+.5+Math.cos(a)*rr2,.2+(q%3)*.09,e.ty+.5+Math.sin(a)*rr2,1,0,1);rec.kind='b'+q;place(rec)}}
 const fishM=IM(fishG(),mat(0x5b7078,{metalness:.35,roughness:.4}),L.fish.length*7,false),shoal=IM(gc('shoal',()=>new TH.CircleGeometry(.46,18).rotateX(-Math.PI/2)),fogify(new TH.MeshBasicMaterial({color:0x1d4c63,transparent:true,opacity:.35,depthWrite:false})),L.fish.length,false);
 const nada=[];let fi=0,si2=0;for(const e of L.fish){place(reg(e,shoal,si2++,e.tx+.5,-.17,e.ty+.5,1,0,1));for(let q=0;q<7;q++){const rec=reg(e,fishM,fi++,e.tx+.5,-.17,e.ty+.5,.62+.12*((q*5)%4),0,1);rec.kind='f';rec.cx=e.tx+.5;rec.cz=e.ty+.5;rec.a0=e.v*11+q*.62+(q%3)*.5;rec.r=.13+.3*((q*.38+e.v)%1);rec.w=.32+.07*(q%3);nada.push(rec)}}
 const mueve=t=>{for(const r of nada){const a=r.a0+t*r.w,k=r.r+.03*Math.sin(t*1.1+r.a0*3);r.x=r.cx+Math.cos(a)*k;r.z=r.cz+Math.sin(a)*k;r.ry=-a-Math.PI/2+.18*Math.sin(t*5+r.a0*7);place(r)}fishM.instanceMatrix.needsUpdate=true};mueve(0);let nT=0;fishM.onBeforeRender=()=>{const t=performance.now()/1000;if(nada.length&&t-nT>.03){nT=t;mueve(t)}};
 R._fish=fishM;
 for(const im of instMeshes){im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true}
 stumps=new TH.InstancedMesh(gc('stumpG',()=>{const k=new ART.Kit();k.add(new TH.CylinderGeometry(.08,.1,.1,7).translate(0,.05,0),'bark',0xffffff,0,0,0);return k.geos().bark}),ART.M.bark,L.tree.length+10);stumps.count=0;stumps.receiveShadow=true;resRoot.add(stumps);
 R._place=place;
 for(const e of G.list)if(e.kind==='res'&&!e.dead&&e.amt<e.max)updateRes(e);
}
function updateRes(e){const recs=resInst.get(e.id);if(!recs)return;const f=Math.sqrt(Math.max(0,e.amt)/e.max);
 for(const rec of recs){if(e.type==='berry'&&rec.kind&&rec.kind[0]==='b'){rec.f=+rec.kind.slice(1)<Math.ceil(9*f)?1:0}else if(e.type==='gold'||e.type==='stone'||e.type==='fish')rec.f=.35+.65*f;else continue;
  R._place(rec);rec.m.instanceMatrix.needsUpdate=true}}
function removeRes(id,type){const recs=resInst.get(id);if(!recs)return;let x=0,z=0;for(const rec of recs){rec.f=0;R._place(rec);rec.m.instanceMatrix.needsUpdate=true;rec.m.userData.ids[rec.i]=0;x=rec.x;z=rec.z}
 resInst.delete(id);if(type==='tree'&&stumps.count<stumps.instanceMatrix.count){dummy.position.set(x,hT(x,z),z);dummy.rotation.set(0,Math.random()*6,0);dummy.scale.setScalar(1);dummy.updateMatrix();stumps.setMatrixAt(stumps.count++,dummy.matrix);stumps.instanceMatrix.needsUpdate=true}
 puff(x,.4+(type==='fish'?-.3:hT(x,z)),z,type==='tree'?0x7d6a4a:type==='fish'?0xcfe3ea:0xb8b2a4,6)}

// ---------- efectos
// 8.0: partículas en la GPU (un solo dibujado): humo, polvo, fuego y chispas con sprites suaves; la CPU solo escribe al crearlas
const PN=6000;let PS=null;
function psInit(){const g=new TH.InstancedBufferGeometry();g.setAttribute('position',new TH.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
 const A=new TH.InstancedBufferAttribute(new Float32Array(PN*4),4),Bb=new TH.InstancedBufferAttribute(new Float32Array(PN*4),4),Cc=new TH.InstancedBufferAttribute(new Float32Array(PN*4),4),Dd=new TH.InstancedBufferAttribute(new Float32Array(PN*4),4);
 for(const q of[A,Bb,Cc,Dd])q.setUsage(TH.DynamicDrawUsage);for(let i=0;i<PN;i++)Bb.array[i*4]=-1e6;g.setAttribute('pA',A);g.setAttribute('pB',Bb);g.setAttribute('pC',Cc);g.setAttribute('pD',Dd);g.instanceCount=PN;
 const m=new TH.ShaderMaterial({uniforms:{uT:{value:0},uFog:fogU,uMap:mapU},transparent:true,depthWrite:false,blending:TH.CustomBlending,blendEquation:TH.AddEquation,blendSrc:TH.OneFactor,blendDst:TH.OneMinusSrcAlphaFactor,blendSrcAlpha:TH.ZeroFactor,blendDstAlpha:TH.OneFactor,
  // pA: posición y tamaño · pB: nacimiento, vida, velocidad vertical, crecimiento · pC: color y aditivo · pD: deriva x/z, gravedad, giro
  vertexShader:`attribute vec4 pA,pB,pC,pD;uniform float uT;uniform vec2 uMap;varying vec2 vP;varying vec4 vC;varying float vK;varying vec2 vW;varying float vS;
void main(){float t=uT-pB.x,k=t/pB.y;vK=k;vP=position.xy;vC=pC;vS=pD.w;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 w=pA.xyz+vec3(pD.x*t,pB.z*t-.5*pD.z*t*t,pD.y*t);w.y=max(w.y,pA.y-.35);vW=w.xz/uMap;float a=pD.w*6.28+t*(pD.w-.5)*1.6;vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy;
 vec4 mv=viewMatrix*vec4(w,1.);mv.xy+=q*pA.w*(1.+k*pB.w);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D uFog;varying vec2 vP;varying vec4 vC;varying float vK;varying vec2 vW;varying float vS;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){float r=length(vP);if(r>1.)discard;float n=ns(vP*2.3+vS*37.)*.6+ns(vP*5.1+vS*91.)*.4;float d=smoothstep(1.,.15,r+(n-.5)*.75*(1.-vC.a*.6));float fade=vC.a>.5?(1.-vK)*(1.-vK):(1.-vK)*smoothstep(0.,.08,vK);float al=d*fade;float f=texture2D(uFog,vW).r;
 vec3 c=vC.rgb;if(vC.a>.5){c=mix(c,c*vec3(1.,.42,.18),smoothstep(.15,.9,vK+r*.4))*2.1;gl_FragColor=vec4(c*al*f,al*.12);}
 else{c*=.72+.5*(vP.y*.5+.5)*(.7+n*.6);al*=.62;gl_FragColor=vec4(c*al*f,al);}
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});
 const me=new TH.Mesh(g,m);me.frustumCulled=false;me.renderOrder=4;scene.add(me);PS={A,B:Bb,C:Cc,D:Dd,m,me,i:0,t:0,lo:1e9,hi:-1}}
const pCol=new TH.Color();
function psAdd(x,y,z,size,life,vy,grow,color,add,dx,dz,gr){const i=PS.i;PS.i=(i+1)%PN;const o=i*4;PS.A.array.set([x,y,z,size],o);PS.B.array.set([PS.t,life,vy,grow],o);pCol.setHex(color);PS.C.array.set([pCol.r,pCol.g,pCol.b,add?1:0],o);PS.D.array.set([dx||0,dz||0,gr||0,Math.random()],o);if(i<PS.lo)PS.lo=i;if(i>PS.hi)PS.hi=i}
function psTick(dt){if(!PS)return;PS.t+=dt;PS.m.uniforms.uT.value=PS.t;if(PS.hi>=0){for(const q of[PS.A,PS.B,PS.C,PS.D]){q.updateRange.offset=PS.lo*4;q.updateRange.count=(PS.hi-PS.lo+1)*4;q.needsUpdate=true}PS.lo=1e9;PS.hi=-1}}
function puff(x,y,z,color,n,o){if(!PS)psInit();o=o||{};const sp=o.spread||.6;if(quality==='low')n=Math.ceil(n*.5);
 for(let i=0;i<n;i++)psAdd(x+(Math.random()-.5)*sp,y+Math.random()*.3,z+(Math.random()-.5)*sp,.21*(o.size||1)*(.8+Math.random()*.5),(o.life||1)+Math.random()*.6*Math.min(1,o.life||1),(o.vy!=null?o.vy:.35)+Math.random()*.4,o.grow!=null?o.grow:1.8,color,o.add,(Math.random()-.5)*.12+.05,(Math.random()-.5)*.12,0)}
// explosión: destello, bola de fuego, chispas con gravedad, columna de humo y polvo a ras de suelo
function blast(x,z,r,plasma){if(!PS)psInit();const y=hT(x,z)+.15,q=quality==='low'?.5:1,c1=plasma?0x8affd0:0xffb050,c2=plasma?0x3affc0:0xff7a28;
 psAdd(x,y+.2,z,r*1.5,.16,0,.5,plasma?0xd0fff0:0xffe9b8,1);
 for(let i=0;i<7*r*q;i++)psAdd(x+(Math.random()-.5)*r*.6,y+Math.random()*r*.4,z+(Math.random()-.5)*r*.6,r*(.22+Math.random()*.2),.28+Math.random()*.3,.5+Math.random()*1.1,1.4,Math.random()<.5?c1:c2,1,(Math.random()-.5)*1.4*r,(Math.random()-.5)*1.4*r);
 for(let i=0;i<12*r*q;i++){const a=Math.random()*6.283,v=1.2+Math.random()*2.6*r;psAdd(x,y+.1,z,.05+Math.random()*.035,.4+Math.random()*.5,1.6+Math.random()*2.6,-.6,plasma?0xa0ffe0:0xffc060,1,Math.cos(a)*v,Math.sin(a)*v,6.5)}
 for(let i=0;i<8*r*q;i++)psAdd(x+(Math.random()-.5)*r*.7,y+.1+Math.random()*r*.5,z+(Math.random()-.5)*r*.7,r*(.26+Math.random()*.22),1.3+Math.random()*1.3,.35+Math.random()*.6,2,plasma?0x3a4a48:Math.random()<.5?0x2c2825:0x4c4640,0,(Math.random()-.5)*.35,(Math.random()-.5)*.35);
 for(let i=0;i<9*r*q;i++){const a=i/(9*r*q)*6.283;psAdd(x+Math.cos(a)*r*.3,y,z+Math.sin(a)*r*.3,r*.24,.7+Math.random()*.4,.1,1.8,0x9a8a70,0,Math.cos(a)*1.5*r,Math.sin(a)*1.5*r)}
 cascotes(x,y+.1,z,Math.round(10*r),.8+r*.5);shake(r*.075,x,z)}
function shake(a,x,z){if(!shakeOn||a<.03)return;const d=Math.hypot(x-view.tx,z-view.tz);if(d<view.dist*.7)shakeA=Math.min(.3,Math.max(shakeA,a*(1-d/(view.dist*.7))))}
function marker(wx,wz,color){const m=new TH.Mesh(gc('mk',()=>new TH.RingGeometry(.22,.3,32).rotateX(-Math.PI/2)),new TH.MeshBasicMaterial({color,transparent:true,opacity:1,depthWrite:false}));m.position.set(wx,.05+hT(wx,wz),wz);m.renderOrder=3;fxRoot.add(m);fx.push({m,t:0,life:.6,ring:true})}
function updFx(dt){for(const f of fx){f.t+=dt;const k=f.t/f.life;if(f.ring){f.m.scale.setScalar(1+k*1.8);f.m.material.opacity=1-k}else{f.m.position.y+=f.vy*dt;f.m.scale.setScalar(f.base*(1+k*f.grow));f.m.material.opacity=.55*(1-k)}
 if(k>=1){fxRoot.remove(f.m);f.m.material.dispose();f.dead=true}}
 for(let i=fx.length-1;i>=0;i--)if(fx[i].dead)fx.splice(i,1)}
let arrowPool=[],stonePool=[],javPool=[],axePool=[];
const PPOOL={};const addM=(c,o)=>new TH.MeshBasicMaterial(Object.assign({color:c,transparent:true,blending:TH.AdditiveBlending,depthWrite:false,toneMapped:false},o||{}));
const PMK={bullet:()=>new TH.Mesh(gc('trc',()=>new TH.BoxGeometry(.018,.018,.55)),addM(0xffe6a0)),
 laser:()=>new TH.Mesh(gc('lsr',()=>new TH.BoxGeometry(.03,.03,1.3)),addM(0x6ff4ff)),
 plasma:()=>{const g=new TH.Group();g.add(new TH.Mesh(gc('plc',()=>new TH.SphereGeometry(.06,10,8)),addM(0xd8fff0)),new TH.Mesh(gc('plh',()=>new TH.SphereGeometry(.14,10,8)),addM(0x5affb0,{opacity:.5})));return g},
 rocket:()=>{const g=new TH.Group();g.add(new TH.Mesh(gc('rkt',()=>new TH.CylinderGeometry(.025,.025,.24,6).rotateX(Math.PI/2)),mat(0x9aa0a4)),new TH.Mesh(gc('rkf',()=>new TH.ConeGeometry(.035,.16,6).rotateX(-Math.PI/2).translate(0,0,-.2)),addM(0xffa040)));return g},
 grenade:()=>new TH.Mesh(gc('grn',()=>new TH.SphereGeometry(.035,8,6)),mat(0x3a4a2a)),
 ball:()=>new TH.Mesh(gc('bal',()=>new TH.SphereGeometry(.06,10,8)),mat(0x222222)),
 shell:()=>new TH.Mesh(gc('shl',()=>new TH.CapsuleGeometry(.035,.09,3,8).rotateX(Math.PI/2)),mat(0x4a4436)),
 bomb:()=>new TH.Mesh(gc('bmb',()=>new TH.CapsuleGeometry(.05,.16,3,8).rotateX(Math.PI/2)),mat(0x3a3e36)),
 torpedo:()=>{const g=new TH.Group();g.add(new TH.Mesh(gc('tpd',()=>new TH.CapsuleGeometry(.03,.3,3,8).rotateX(Math.PI/2)),mat(0x5a6068)),new TH.Mesh(gc('tpw',()=>new TH.BoxGeometry(.12,.005,.5).translate(0,.05,-.3)),addM(0xdff4ff,{opacity:.35})));return g}};
function javMesh(){const g=new TH.Group();g.add(new TH.Mesh(gc('jav',()=>new TH.CylinderGeometry(.014,.014,.7,4).rotateX(Math.PI/2)),mat(0x6b4a2d)),new TH.Mesh(gc('javt',()=>new TH.ConeGeometry(.03,.1,4).rotateX(Math.PI/2).translate(0,0,.38)),mat(C.STEEL)));fxRoot.add(g);return g}
function axeMesh(){const g=new TH.Group(),h=new TH.Group();h.add(new TH.Mesh(gc('axh',()=>new TH.BoxGeometry(.03,.3,.03)),mat(0x6b4a2d)),new TH.Mesh(gc('axb',()=>new TH.BoxGeometry(.04,.1,.12).translate(0,.13,.05)),mat(C.STEEL)));g.add(h);g.userData.h=h;fxRoot.add(g);return g}
function arrowMesh(){const g=new TH.Group();g.add(new TH.Mesh(gc('arw',()=>new TH.CylinderGeometry(.012,.012,.42,4).rotateX(Math.PI/2)),mat(0x5a4632)),new TH.Mesh(gc('arwt',()=>new TH.ConeGeometry(.025,.07,4).rotateX(Math.PI/2).translate(0,0,.24)),mat(C.STEEL)));fxRoot.add(g);return g}
function stoneMesh(){const m=new TH.Mesh(sphG(.1,0),mat(0x8d877c));m.castShadow=true;fxRoot.add(m);return m}
function drawProj(G){let i=0,j=0,v=0,w=0;for(const p of G.proj){if(p.k<0)continue;if(!I.isAlly(p.owner,ME())&&!G.vis[I.idx(Math.min(MW-1,Math.max(0,p.x/T|0)),Math.min(MH-1,Math.max(0,p.y/T|0)))])continue;
 const hy=p.h+hT(p.x/T,p.y/T);
 if(PMK[p.kind]){const L=PPOOL[p.kind]||(PPOOL[p.kind]={a:[],n:0});const m=L.a[L.n]||(L.a[L.n]=(()=>{const q=PMK[p.kind]();fxRoot.add(q);return q})());L.n++;m.visible=true;m.position.set(p.x/T,hy,p.y/T);tmpV.set(p.x/T+p.vx/T*4,hy+p.vh*4,p.y/T+p.vy/T*4);m.lookAt(tmpV);if(p.kind==='rocket'&&Math.random()<.5)puff(p.x/T,hy,p.y/T,0xb0aaa0,1,{spread:.02,size:.25,life:.5,vy:.1,grow:2});continue}
 if(p.kind==='stone'){const s=stonePool[j]||(stonePool[j]=stoneMesh());s.visible=true;s.position.set(p.x/T,hy,p.y/T);s.rotation.x+=.2;j++;continue}
 if(p.kind==='axe'){const a=axePool[w]||(axePool[w]=axeMesh());a.visible=true;a.position.set(p.x/T,hy,p.y/T);tmpV.set(p.x/T+p.vx/T*4,hy,p.y/T+p.vy/T*4);a.lookAt(tmpV);a.userData.h.rotation.x=p.k*14;w++;continue}
 const pool=p.kind==='javelin'?javPool:arrowPool,ix=p.kind==='javelin'?v++:i++;const a=pool[ix]||(pool[ix]=p.kind==='javelin'?javMesh():arrowMesh());a.visible=true;a.position.set(p.x/T,hy,p.y/T);tmpV.set(p.x/T+p.vx/T*4,hy+p.vh*4,p.y/T+p.vy/T*4);a.lookAt(tmpV)}
 for(const k in PPOOL){const L=PPOOL[k];for(let q=L.n;q<L.a.length;q++)L.a[q].visible=false;L.n=0}
 for(let k=i;k<arrowPool.length;k++)arrowPool[k].visible=false;for(let k=j;k<stonePool.length;k++)stonePool[k].visible=false;for(let k=v;k<javPool.length;k++)javPool[k].visible=false;for(let k=w;k<axePool.length;k++)axePool[k].visible=false}

// ---------- sincronización con la simulación
// ---------- personajes esqueléticos (chars.js): clave de modelo por tipo, edad y mejora; variante femenina alterna
const CHR=root.ImperiaChars,CH_TYPES={villager:1,militia:1,spear:1,archer:1,monk:1,almogavar:1,axeman:1,longbow:1,tknight:1,scout:1,knight:1,cataphract:1},CH_SKIP={scout:[5,6,7,8],knight:[5,6,7]};
const _cm=new TH.Matrix4(),_cq=new TH.Quaternion(),_cy=new TH.Vector3(0,1,0),_c1=new TH.Vector3(1,1,1),_c0=new TH.Vector3(0,0,0);
const TOOLBIT={axe:1,pick:2,hoe:3,hammer:4,basket:5};const CARRYC={food:0xc2533d,wood:0x8a5c33,gold:0xe8c24c,stone:0xa8adb2};
function charKey(e){if(!CHR||!CHR.ok||!(CH_TYPES[e.type]||I.UUM[e.type]||e.type==='hero'))return null;const p=I.G.players[e.owner];let t=p?Math.min(8,p.age):0;if(t<2&&upOf(e))t++;const ty=I.visType?I.visType(e.type,t):e.type;if(!CH_TYPES[ty])return null;if(CH_SKIP[ty]&&CH_SKIP[ty].includes(t))return null;
 for(let k=t;k>=0;k--){const key=ty+'_'+k;if(CHR.has(key))return(e.id%3===1&&CHR.has(key+'f'))?key+'f':key}return null}
// al desaparecer algo se libera su geometría en la GPU (si está en caché, three la vuelve a subir sola cuando haga falta)
function dropObj(o){o.g.traverse(m=>{if(m.geometry&&(o.e.kind==='bld'||m.geometry.type==='RingGeometry')&&!m.userData.chars)m.geometry.dispose()});(o.e.kind==='bld'?bldRoot:unitRoot).remove(o.g);if(o.ch){CHR.free(o.ch);o.ch=null}}
function charPose(o,e,dt,g,dying){const h=o.ch;const key=o.ck;const pc=(ART._&&ART._.PC||[0x2f6fd6,0xc8352a,0xe0b12a,0x8a4fcf])[e.owner%8];
 if(!g.visible){_cm.compose(_c0,_cq.identity(),_c0);CHRset(h,_cm,'idle',0,pc,0);return}
 const cv=CHR.CIV[(I.G.players[e.owner]||{}).civ]||0,pz=CHR.piezas(cv);_cq.setFromAxisAngle(_cy,g.rotation.y);_cm.compose(g.position,_cq,_c1);
 if(dying!=null){CHRset(h,_cm,'die',dying,pc,pz,null,cv,e.id);return}
 const gun=CHR.models[key].D.gun,d=U[e.type],task=e.work?e.task:null;
 if(e.atkAnim>0&&e.atkAnim>(o.pa||0)+.01){o.atkT=gun?0:.1;o.atkC=gun?'shoot':'attack'}o.pa=e.atkAnim;
 let clip,rate=1;
 if(o.atkT!=null&&o.atkT<CHR.clipLen(key,o.atkC)){clip=o.atkC;o.atkT+=dt*1.25}
 else{o.atkT=null;
  if(task==='chop'||task==='mine'||task==='build')clip='work';
  else if(task==='farm'||task==='forage')clip='gather';
  else if(task==='heal'||task==='conv')clip='cast';
  else if(e.walk){const sp=I.uSpeed?I.uSpeed(e):d.speed;if(sp>75){clip='run';rate=sp/120}else{clip='walk';rate=sp/52}}
  else clip=gun?'idle_gun':'idle'}
 if(o.cc!==clip||!Number.isFinite(o.ct)){o.cc=clip;o.ct=clip==='idle'||clip==='idle_gun'||clip==='walk'?(e.id*.37)%2:0}o.ct+=Number.isFinite(rate)?dt*rate:dt;
 let mask=pz;if(e.type==='villager'){let tool=null;if(e.o.t==='build'&&(e.work||e.walk))tool='hammer';else if(e.o.t==='gather'){const r=I.G.ents.get(e.o.id);tool=r&&r.kind==='bld'?'hoe':({wood:'axe',gold:'pick',stone:'pick'})[e.o.rt]||(r&&r.type==='berry'?'basket':null)}
  if(tool)mask|=1<<TOOLBIT[tool];if(e.carry&&e.carry.a>0)mask|=1<<15}
 CHRset(h,_cm,clip,o.ct,pc,mask,e.carry&&CARRYC[e.carry.t],cv,e.id)}
function CHRset(h,m,clip,t,pc,mask,carry,cv,id){CHR.set(h,m,clip,t,pc,mask,carry,cv,id)}
function upOf(e){const p=I.G.players[e.owner];return !!(p&&p.up&&p.up[e.type])}
function bldY(e){const s=e.size;if(B[e.type].coast)return 0;let m=99,M=-99;for(let a=0;a<=2;a++)for(let b=0;b<=2;b++){const h=hT(e.tx+s*a/2,e.ty+s*b/2);m=Math.min(m,h);M=Math.max(M,h)}return B[e.type].trap?m+(M-m)*.7+.015:B[e.type].wall||B[e.type].farm?m:m+(M-m)*.85}
const plG={};function plinth(s,o){const t=tierOf(o),mk=t>=8?'poly':t>=5?'concrete':'stone',k=s+mk,geo=plG[k]||(plG[k]=(()=>{const q=new ART.Kit();q.add(ART.prim.box(s-.04,1.1,s-.04,1.2),mk,mk==='stone'?0xb9b0a2:mk==='poly'?0x5c636b:0xa9a69e,0,0,0);return q.geos()[mk]})());const m=new TH.Mesh(geo,ART.M[mk]);m.receiveShadow=true;m.position.y=.012-1.1;m.castShadow=false;return m}
function createObj(e){let g;
 if(e.kind==='relic'){g=relicModel();unitRoot.add(g);g.traverse(o=>{o.userData.id=e.id});return{g,e,seen:frame,rot:0,owner:null}}
 if(e.kind==='unit'){const up=upOf(e);g=unitModel(e.type,e.owner,up,tierOf(e.owner));unitRoot.add(g);g.traverse(o=>{o.userData.id=e.id});g.userData.id=e.id;const ck=charKey(e);const ob={g,e,seen:frame,rot:-(e.dir||0),owner:e.owner,up,ck,ut:eraOf(e)};
  if(ck){ob.ch=CHR.alloc(ck);const P2=g.userData.parts;if(P2.body)P2.body.visible=false}return ob}
 else{g=new TH.Group();const m=buildModel(e.type,e.owner,e);g.add(m);g.userData.model=m;const s=e.size,wall=B[e.type].wall;
  const sc=ART.rig?ART.rig(s,tierOf(e.owner)):new TH.Group();g.add(sc);g.userData.scaf=sc;
  const fnd=P(boxG(s-.08,.03,s-.08),mat(0x8c7355));g.add(fnd);g.userData.fnd=fnd;
  const ring=new TH.Mesh(gc('sq'+s,()=>new TH.RingGeometry(s*.72,s*.72+.1,4,1,Math.PI/4).rotateX(-Math.PI/2)),new TH.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false}));ring.position.y=.06;ring.visible=false;g.add(ring);g.userData.ring=ring;
  if(wall)sc.visible=false;
  if(!wall&&!B[e.type].farm&&!B[e.type].coast)g.add(plinth(s,e.owner));
  g.position.set(e.tx+s/2,bldY(e),e.ty+s/2);bldRoot.add(g);if(!wall&&!B[e.type].farm&&!B[e.type].coast)stampDirt(e.tx,e.ty,s,s>=3?1.6:1.1,.9)}
 g.traverse(o=>{o.userData.id=e.id});g.userData.id=e.id;
 return{g,e,seen:frame,rot:-(e.dir||0),owner:e.owner,tier:e.kind==='bld'?tierOf(e.owner):0,ref:e.ref}}
function angLerp(a,b,t){let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return a+d*t}
const TOOL={wood:'axe',gold:'pick',stone:'pick'};
function chuteMesh(o){const c=new TH.Group();const dome=new TH.Mesh(new TH.SphereGeometry(.3,14,6,0,Math.PI*2,0,Math.PI/2),new TH.MeshStandardMaterial({color:0xece6d4,roughness:.85,side:TH.DoubleSide}));dome.scale.y=.6;dome.position.y=1.15;c.add(dome);
 const band=new TH.Mesh(new TH.CylinderGeometry(.305,.305,.05,14,1,true),new TH.MeshStandardMaterial({color:new TH.Color(I.PCOLORS[o%8]),roughness:.8,side:TH.DoubleSide}));band.position.y=1.17;c.add(band);
 const lm=new TH.LineBasicMaterial({color:0x2a2a2a});for(let i=0;i<6;i++){const a=i*Math.PI/3;c.add(new TH.Line(new TH.BufferGeometry().setFromPoints([new TH.Vector3(Math.cos(a)*.29,1.15,Math.sin(a)*.29),new TH.Vector3(0,.45,0)]),lm))}return c}
function updUnitObj(o,e,dt,G){const g=o.g,p=g.userData.parts;
 // red de seguridad: si la instancia del personaje se perdió, se vuelve a pedir (nunca debe quedar solo el círculo de selección)
 if(o.ck&&(!o.ch||o.ch.i<0||o.ch.M.h[o.ch.i]!==o.ch)){o.ch=CHR.alloc(o.ck);if(!o.ch&&p.body)p.body.visible=true}
 const ti=I.idx(Math.min(MW-1,Math.max(0,e.x/T|0)),Math.min(MH-1,Math.max(0,e.y/T|0)));
 g.visible=!e.gar&&(I.isAlly(e.owner,ME())||G.vis[ti]===1);if(!g.visible){if(o.ch)charPose(o,e,dt,g);return}
 const px=e.x/T,pz=e.y/T;
 if(p.ship){const bob=Math.sin(frame*.05+e.id)*.025;g.position.set(px,-.2+bob,pz);g.rotation.z=Math.sin(frame*.04+e.id*.7)*.035;
  if(p.oars){const k=e.walk?Math.sin(frame*.25):0;for(const r of p.oars)r.o.rotation.y=k*.5*r.s}if(p.net)p.net.visible=e.work}
 else g.position.set(px,(G.ter[ti]===2?-.16:0)+hT(px,pz),pz);
 if(p.fly)g.position.y=Math.max(g.position.y,0)+.85+Math.sin(frame*.05+e.id)*.05;else if(p.hover)g.position.y=Math.max(g.position.y,p.ship?-.1:0)+.08+Math.sin(frame*.07+e.id)*.025;
 if(p.rotors)for(const r of p.rotors)r.rotation.y+=dt*(e.landed?6:38);if(p.tailRot)p.tailRot.rotation.z+=dt*(e.landed?8:46);
 if(e.para!=null){const k=(G.t-e.para)/2.2;if(k<1&&k>=0){g.position.y+=(1-k)*3.4;if(!o.chute){o.chute=chuteMesh(e.owner);g.add(o.chute)}o.chute.visible=true;o.chute.rotation.y=Math.sin(frame*.05+e.id)*.3}else if(o.chute)o.chute.visible=false}
 if(e.stunT&&e.stunT>G.t&&!(e.para!=null&&G.t-e.para<2.3)&&Math.random()<dt*4)puff(g.position.x,g.position.y+.4,g.position.z,0x8fe8ff,1,{add:true,spread:.4,size:.25,life:.3,vy:.3});
 if(p.sub)g.position.y=-.36+Math.sin(frame*.03+e.id)*.015;
 // aviones: vuelan alto (los bombarderos más), se inclinan en los giros y las hélices giran
 if(p.plane){const gh=Math.max(0,hT(px,pz)),alt=e.landed?(p.low?.36:.06):(p.low?1.35:p.big?2.4:1.9);o.alt=o.alt==null?alt:o.alt+(alt-o.alt)*Math.min(1,dt*1.6);g.position.y=gh+o.alt+(e.landed?0:Math.sin(frame*.03+e.id)*.06);const turn=e.landed?0:angLerp(0,(-e.dir)-o.rot,1);p.body.rotation.x=Math.max(-.6,Math.min(.6,-turn*3));if(p.props)for(const r of p.props)r.rotation.x+=dt*(e.landed?(o.alt>.3?30:0):60)}
 if(p.turret){let ta=0;const tg=(e.o&&(e.o.t==='attack'||e.o.t==='atk'))&&G.ents.get(e.o.id);if(tg){ta=Math.atan2(-(tg.y-e.y),tg.x-e.x)-g.rotation.y}p.turret.rotation.y=angLerp(p.turret.rotation.y,ta,Math.min(1,dt*3))}
 o.rot=angLerp(o.rot,-e.dir,Math.min(1,dt*(p.ship?3:12)));g.rotation.y=o.rot;
 if(p.relic)p.relic.visible=!!e.relic;
 const t=e.anim,w=e.walk?Math.sin(t*(p.horse?13:10.5)):0,task=e.work?e.task:null;
 if(p.horse){const l=p.legs;l[0].rotation.z=w*.6;l[3].rotation.z=w*.6;l[1].rotation.z=-w*.6;l[2].rotation.z=-w*.6;p.horse.position.y=e.walk?Math.abs(w)*.03:0}
 else if(p.legs&&p.legs.length){p.legs[0].rotation.z=w*.55;p.legs[1].rotation.z=-w*.55;p.body.position.y=e.walk?Math.abs(w)*.025:0}
 else if(e.type==='monk')p.body.position.y=e.walk?Math.abs(Math.sin(t*9))*.02:0;
 if(p.wheels&&e.walk)for(const wh of p.wheels)wh.rotation.z-=dt*6;
 if(p.turret||(g.userData.era>=3&&!p.ship&&!p.plane&&!p.fly&&d0Cañon(e.type))){const q=e.atkAnim>0?e.atkAnim/.32:0;const w0=p.turret?p.turret.children[0]:p.body;if(w0)w0.position.x=-.09*q*q;if(p.turret)p.body.rotation.z=.035*q*q}
 if(p.log){const k=e.atkAnim>0?1-e.atkAnim/.32:1;p.log.position.x=e.atkAnim>0?(k<.4?-.18*k/.4:-.18+.38*(k-.4)/.6):0}
 if(p.arm){if(e.atkAnim>0)p.arm.rotation.z=1.05-2.3*Math.min(1,(1-e.atkAnim/.32)*2.5);else p.arm.rotation.z+=(1.05-p.arm.rotation.z)*Math.min(1,dt*1.2)}
 let lean=0;
 if(p.armR){let ra=w*.45,la=-w*.45;
  if(e.atkAnim>0&&e.type!=='monk'){const k=1-e.atkAnim/.32;ra=e.type==='archer'?1.35:(k<.35?2.4*k/.35:2.4-2.4*(k-.35)/.65);if(e.type==='archer')la=1.5}
  else if(task==='chop'){ra=1.7+Math.sin(t*7)*1.1;la=ra*.8;lean=-.12}
  else if(task==='mine'){ra=2+Math.sin(t*6)*1.3;la=ra;lean=-.15}
  else if(task==='farm'){ra=.8+Math.sin(t*5)*.55;la=ra;lean=-.3}
  else if(task==='forage'){ra=.9+Math.sin(t*6)*.35;la=.9+Math.cos(t*6)*.35;lean=-.38}
  else if(task==='build'){ra=1.2+Math.sin(t*13)*.75;lean=-.1}
  else if(task==='heal'){ra=1.9+Math.sin(t*3)*.15;la=1.9-Math.sin(t*3)*.15}
  else if(task==='conv'){ra=2.7+Math.sin(t*5)*.2;la=2.7+Math.cos(t*5)*.2}
  p.armR.rotation.z=ra;p.armL.rotation.z=la}
 p.body.rotation.z+=(lean-p.body.rotation.z)*Math.min(1,dt*8);
 if(p.tools){let want=null;if(e.o.t==='build'&&(e.work||e.walk))want='hammer';else if(e.o.t==='gather'){const r=G.ents.get(e.o.id);want=r&&r.kind==='bld'?'hoe':TOOL[e.o.rt]||null}
  if(o.tool!==want){for(const k in p.tools)p.tools[k].visible=k===want;o.tool=want}}
 if(p.bundle){const a=e.carry.a>0;p.bundle.visible=a;if(a&&o.bt!==e.carry.t){o.bt=e.carry.t;p.bundle.material=mat({food:0xc2533d,wood:0x8a5c33,gold:0xe8c24c,stone:0xa8adb2}[e.carry.t])}}
 if(p.beam){const tg=e.work&&task==='conv'&&G.ents.get(e.o.id);p.beam.visible=!!tg;if(tg){const a=p.beam.geometry.attributes.position;const dx=tg.x/T-g.position.x,dz=tg.y/T-g.position.z,c=Math.cos(-g.rotation.y),s=Math.sin(-g.rotation.y);
   a.setXYZ(0,.05,.9,0);a.setXYZ(1,dx*c-dz*s,.5,dx*s+dz*c);a.needsUpdate=true;p.beam.material.opacity=.4+.4*Math.abs(Math.sin(t*9))}}
 if(task==='heal'&&Math.random()<dt*3){const tg=G.ents.get(e.o.id);if(tg)puff(tg.x/T,.5,tg.y/T,0x7dff9a,1,{add:true,size:.5,life:.7,vy:.6,grow:.2})}
 p.ring.visible=selSet.has(e.id);if(p.ring.visible)p.ring.material.color.setHex(e.owner===ME()?0xe9f2d9:I.isAlly(e.owner,ME())?0x8fd0ff:0xff6a55);if(o.ch)charPose(o,e,dt,g)}
const d0Cañon=t=>t==='ram'||t==='mangonel';
function updRelicObj(o,e,G){const g=o.g;g.visible=I.isVisible(e);if(!g.visible)return;const x=e.x/T,z=e.y/T;g.position.set(x,hT(x,z)+.02,z);g.rotation.y+=.01;g.userData.glow.material.opacity=.25+.2*Math.sin(frame*.06)}
function updBldObj(o,e,dt,G){const g=o.g,ud=g.userData;const live=I.isVisible(e);g.visible=live||G.mem.has(e.id);if(!g.visible)return;const wantScan=!live&&scanMode()&&e.owner!==ME()&&!I.isAlly(e.owner,ME());if(o.scan!==wantScan){o.scan=wantScan;memLook(ud.model,wantScan)}if(!live){ud.ring.visible=selSet.has(e.id);const m=G.mem.get(e.id);if(m&&o.memBp!==m.bp){o.memBp=m.bp;const k=m.bp<1?Math.max(.02,m.bp):1;ud.model.scale.y=k;ud.model.visible=m.bp>=.12||!!B[e.type].farm;ud.scaf.visible=m.bp<1&&!B[e.type].wall;ud.fnd.visible=m.bp<1}return}
 o.memBp=undefined;
 const k=e.bp<1?Math.max(.02,e.bp):1;ud.model.scale.y=k;ud.model.visible=e.bp>=.12||!!B[e.type].farm;ud.scaf.visible=e.bp<1&&!B[e.type].wall;ud.fnd.visible=e.bp<1;if(ud.scaf.visible&&ART.rigUpdate)ART.rigUpdate(ud.scaf,e.bp,ART.timeU.value);
 const mu=ud.model.userData;if(mu.spin)mu.spin[0].rotation.y+=dt*mu.spin[1];if(mu.spin2){mu.spin2[0].rotation.y+=dt*mu.spin2[1];mu.spin2[0].position.y=mu.holo[1]+Math.sin(ART.timeU.value*1.6)*.06}
 ud.ring.visible=selSet.has(e.id);if(ud.ring.visible)ud.ring.material.color.setHex(e.owner===ME()?0xe9f2d9:I.isAlly(e.owner,ME())?0x8fd0ff:0xff6a55);
 if(ud.model.userData.crop&&(e.chg||o.cropInit===undefined)){e.chg=false;o.cropInit=1;const c=ud.model.userData.crop,f=Math.max(.15,e.amt/e.max);
  const n=c.count,show=Math.ceil(n*Math.max(e.amt/e.max,.02));for(let i=0;i<n;i++){c.getMatrixAt(i,dummy.matrix);dummy.matrix.decompose(dummy.position,dummy.quaternion,dummy.scale);const v=i<show?(.45+.55*f)*(e.bp<1?e.bp:1):0;dummy.scale.set(v?1:0,v*(.84+.3*((i*37%17)/17)),v?1:0);dummy.updateMatrix();c.setMatrixAt(i,dummy.matrix)}c.instanceMatrix.needsUpdate=true}
 const sm=ud.model.userData.smoke;if(sm&&e.bp>=1&&Math.random()<dt*(e.type==='smith'?2.2:.35))puff(g.position.x+sm[0],sm[1]+g.position.y,g.position.z+sm[2],0x9a948c,1,{spread:.1,size:.7,life:1.6,vy:.45,grow:2.4});
 const door=ud.model.userData.door;if(door&&frame%8===0){let open=false;for(const u of G.ul){if(u.dead||!I.isAlly(u.owner,e.owner))continue;if(Math.abs(u.x/T-g.position.x)<1.4&&Math.abs(u.y/T-g.position.z)<1.4){open=true;break}}o.open=open}
 if(door)door.position.y+=((o.open?.85:0)-door.position.y)*Math.min(1,dt*6);
 if(e.bp>=1&&e.hp<e.maxhp*.75&&!B[e.type].wall&&Math.random()<dt*(e.hp<e.maxhp*.25?5:1.2))puff(g.position.x+(Math.random()-.5)*e.size*.4,.9+g.position.y,g.position.z+(Math.random()-.5)*e.size*.4,e.hp<e.maxhp*.5?0x2e2a26:0x8a847c,1,{size:.8,life:2.4,vy:.55,grow:2.8});
 if(e.stunT&&e.stunT>G.t&&Math.random()<dt*5)puff(g.position.x+(Math.random()-.5)*e.size,1+g.position.y,g.position.z+(Math.random()-.5)*e.size,0x8fe8ff,1,{add:true,spread:.3,size:.3,life:.3,vy:.2});
 {const q=e.hp/e.maxhp,ph=e.bp<1||B[e.type].wall||B[e.type].farm||q>=.72?0:q>=.45?1:q>=.22?2:3;if((o.dmg||0)!==ph){if(ph>(o.dmg||0)){const s=e.size;cascotes(g.position.x,g.position.y+.9,g.position.z,10*ph,1);puff(g.position.x,g.position.y+.6,g.position.z,0x9c9080,5*ph,{spread:s*.7,size:1.2,life:1.6,vy:.3,grow:2.2});shake(.03*ph,g.position.x,g.position.z)}o.dmg=ph;hollin(o,[0,.35,.65,1][ph])}}
 const burning=e.bp>=1&&e.hp<e.maxhp*.5&&!B[e.type].wall;
 if(burning){if(!PS)psInit();if(!ud.fire){ud.fire=new TH.Group();for(let i=0;i<3;i++){const f=new TH.Mesh(gc('flame',()=>new TH.ConeGeometry(.14,.45,6).translate(0,.22,0)),new TH.MeshBasicMaterial({color:i%2?0xffa53a:0xff6a2a,transparent:true,opacity:.85,blending:TH.AdditiveBlending,depthWrite:false}));f.position.set((Math.random()-.5)*e.size*.5,.6+Math.random()*.5,(Math.random()-.5)*e.size*.5);ud.fire.add(f)}g.add(ud.fire)}
  ud.fire.visible=false;{const hard=e.hp<e.maxhp*.25;ud.fa=(ud.fa||0)+dt*(hard?26:14)*(quality==='low'?.4:1);while(ud.fa>=1){ud.fa--;const c=ud.fire.children[Math.floor(Math.random()*3)].position;psAdd(g.position.x+c.x+(Math.random()-.5)*.3,g.position.y+c.y+.1,g.position.z+c.z+(Math.random()-.5)*.3,.13+Math.random()*.12,.45+Math.random()*.4,.8+Math.random()*.7,.3,Math.random()<.6?0xff9a3a:0xffc860,1,.08,0)}}
  if(Math.random()<dt*3)puff(g.position.x+(Math.random()-.5)*e.size*.5,1.2+g.position.y,g.position.z+(Math.random()-.5)*e.size*.5,0x3a3632,1)}
 else if(ud.fire){g.remove(ud.fire);ud.fire=null}}
// ---------- efectos de batalla (6.6): cráteres, ondas expansivas, pasadas de bombarderos y pulso electromagnético
const scorch=[],trans=[];
let _mt=null;function manchaTex(){if(_mt)return _mt;const N=128,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),d=g.createImageData(N,N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*2-1,y=(j+.5)/N*2-1,a=Math.atan2(y,x),r=Math.hypot(x,y)*(1+.1*Math.sin(a*5+1)+.08*Math.sin(a*9+2)+.05*Math.sin(a*17)),n=.5+.5*Math.sin(x*23+Math.sin(y*19)*2)*Math.sin(y*21+Math.sin(x*17)*2);const k=Math.max(0,Math.min(1,(.95-r)/.55));const o=(j*N+i)*4;d.data[o]=d.data[o+1]=d.data[o+2]=255;d.data[o+3]=255*k*k*(3-2*k)*(.72+.28*n)}g.putImageData(d,0,0);_mt=new TH.CanvasTexture(c);return _mt}
function crater(x,z,r){if(quality==='low'&&scorch.length>30)return;let m;if(scorch.length>=70){m=scorch.shift();m.visible=true}else{m=new TH.Mesh(gc('scr',()=>new TH.PlaneGeometry(2.5,2.5).rotateX(-Math.PI/2)),new TH.MeshBasicMaterial({color:0x14110e,map:manchaTex(),transparent:true,opacity:.6,depthWrite:false}));m.renderOrder=1;fxRoot.add(m)}
 m.material=m.material.clone();m.position.set(x,hT(x,z)+.03,z);m.scale.setScalar(r*(.8+Math.random()*.4));m.rotation.y=Math.random()*6;m.userData.t=0;m.userData.fijo=false;scorch.push(m)}
function shock(x,z,r,c){const m=new TH.Mesh(gc('shk',()=>new TH.RingGeometry(.7,1,40).rotateX(-Math.PI/2)),new TH.MeshBasicMaterial({color:c||0xffd8a0,transparent:true,opacity:.9,blending:TH.AdditiveBlending,depthWrite:false,side:TH.DoubleSide}));
 m.position.set(x,hT(x,z)+.15,z);fxRoot.add(m);trans.push({m,t:0,life:.6,upd:(f,k)=>{f.m.scale.setScalar(.2+k*r);f.m.material.opacity=.9*(1-k)}})}
function flyover(ev){const a=ev.a,x0=ev.x/T-Math.cos(a)*14,z0=ev.y/T-Math.sin(a)*14,age=tierOf(ev.owner);for(let i=0;i<3;i++){const g=unitModel('bomber',ev.owner,false,Math.max(5,age));if(g.userData.parts.ring)g.userData.parts.ring.visible=false;
 g.rotation.y=-a;fxRoot.add(g);const off=(i-1)*.9;trans.push({m:g,t:-i*.15,life:3.2,upd:(f,k)=>{const d=k*28;f.m.position.set(x0+Math.cos(a)*d-Math.sin(a)*off,3.4+Math.abs(off)*.2,z0+Math.sin(a)*d+Math.cos(a)*off)},keep:true})}}
function updFx2(dt){for(const f of trans){f.t+=dt;if(f.t<0){f.m.visible=false;continue}f.m.visible=true;const k=Math.min(1,f.t/f.life);f.upd(f,k);if(k>=1){fxRoot.remove(f.m);if(!f.keep&&f.m.material)f.m.material.dispose();f.dead=true}}
 updRuinas(dt);for(let i=trans.length-1;i>=0;i--)if(trans[i].dead)trans.splice(i,1);
 for(const m of scorch){m.userData.t+=dt;if(m.userData.fijo)continue;if(m.userData.t>40)m.material.opacity=Math.max(0,.6*(1-(m.userData.t-40)/50));if(m.material.opacity<=0)m.visible=false}}
const ultB=[];const BIGK={shell:1.1,bomb:1.5,rocket:1.2,plasma:1.4,ball:.7,grenade:.5,torpedo:.9};
function onEvent(ev,G){
 if(ev.ev==='die'){const o=objs.get(ev.id);if(o&&o.dying===undefined){o.dying=0;if(o.e.kind==='bld'&&!I.isVisible(o.e)){o.g.visible=false;o.dying=99;return}o.g.visible=o.e.kind==='unit'?o.g.visible:I.isVisible(o.e);if(o.e.kind==='bld'){const w=B[o.e.type].wall,s=o.e.size;puff(o.g.position.x,.5+o.g.position.y,o.g.position.z,0x9c9080,w?5:16*s,{spread:s*1.1,size:w?.8:1.7,life:w?1:2.4,vy:.3,grow:2.2});if(!w){puff(o.g.position.x,.4+o.g.position.y,o.g.position.z,0x4a443c,6*s,{spread:s*.9,size:1.5,life:3,vy:.6,grow:2.2});if(tierOf(o.e.owner)>=4)blast(o.g.position.x,o.g.position.z,s*.42);shake(.05*s,o.g.position.x,o.g.position.z)}}else puff(o.g.position.x,.1,o.g.position.z,0x8a7a62,3,{spread:.3,size:.6,life:.6,vy:.2})}}
 else if(ev.ev==='depleted')removeRes(ev.id,ev.type);
 else if(ev.ev==='built'){const o=objs.get(ev.id);if(o&&!B[o.e.type].wall)puff(o.g.position.x,.3,o.g.position.z,0xcdbb98,8)}
 else if(ev.ev==='shoot'||ev.ev==='lob'){const k=ev.k;if(k&&k!=='arrow'&&k!=='javelin'&&k!=='axe'&&k!=='stone'&&G.vis[I.idx(Math.min(MW-1,ev.x/T|0),Math.min(MH-1,ev.y/T|0))]){const h=hT(ev.x/T,ev.y/T)+.45;const c=k==='laser'?0x6ff4ff:k==='plasma'?0x7affc0:0xffd070;
   puff(ev.x/T,h,ev.y/T,c,k==='bullet'?1:2,{add:true,spread:.04,size:k==='bullet'?.22:.4,life:.1,vy:0});if(k==='ball'||k==='shell'||k==='rocket')puff(ev.x/T,h,ev.y/T,0xc8c0b0,3,{spread:.15,size:.5,life:.9,vy:.3,grow:2})}}
 else if(ev.ev==='boom'){if(G.vis[I.idx(Math.min(MW-1,ev.x/T|0),Math.min(MH-1,ev.y/T|0))]){if(BIGK[ev.k]>=1)crater(ev.x/T,ev.y/T,.35);const h=hT(ev.x/T,ev.y/T)+.2,pl=ev.k==='plasma';blast(ev.x/T,ev.y/T,.32*Math.min(1.4,BIGK[ev.k]||.6),pl);if(!pl)puff(ev.x/T,h,ev.y/T,0x5a5450,5,{spread:.35,size:.7,life:1.1,vy:.5,grow:2.2})}}
 if((ev.ev==='impact'||ev.ev==='boom')&&BIGK[ev.k]>=.7)ultB.push({x:ev.x/T,z:ev.y/T,r:BIGK[ev.k],t:performance.now()});
 if(ultB.length>12)ultB.shift();
 if(ev.ev==='impact'&&BIGK[ev.k]&&G.vis[I.idx(Math.min(MW-1,ev.x/T|0),Math.min(MH-1,ev.y/T|0))]){const r=BIGK[ev.k];crater(ev.x/T,ev.y/T,r*.55);shock(ev.x/T,ev.y/T,r*1.6,ev.k==='plasma'?0x9affd8:0xffd8a0);blast(ev.x/T,ev.y/T,r*.95,ev.k==='plasma');if(r>=1.2)puff(ev.x/T,.4+hT(ev.x/T,ev.y/T),ev.y/T,0x4a4440,6,{spread:.8,size:1,life:2.2,vy:.7,grow:2.6})}
 if(ev.ev==='flyover'){flyover(ev);return}
 if(ev.ev==='emp'){shock(ev.x/T,ev.y/T,ev.r*2.2,0x6fd8ff);shock(ev.x/T,ev.y/T,ev.r*1.4,0x9ff0ff);puff(ev.x/T,.6+hT(ev.x/T,ev.y/T),ev.y/T,0x8fe8ff,12,{add:true,spread:ev.r*1.5,size:.5,life:.6,vy:.2});return}
 if(ev.ev==='impact'){if(ev.k&&ev.k!=='stone'&&G.vis[I.idx(Math.min(MW-1,ev.x/T|0),Math.min(MH-1,ev.y/T|0))])puff(ev.x/T,.3+hT(ev.x/T,ev.y/T),ev.y/T,ev.k==='plasma'?0x7affc0:0xffa040,6,{add:true,spread:.4,size:.8,life:.3,vy:.5});if(G.vis[I.idx(Math.min(MW-1,ev.x/T|0),Math.min(MH-1,ev.y/T|0))])puff(ev.x/T,.1,ev.y/T,0xa89c86,8,{spread:1.2,life:.8,vy:.5})}
 else if(ev.ev==='convert'){const o=objs.get(ev.id);if(o){puff(o.g.position.x,.4,o.g.position.z,0xffe28a,6,{add:true,spread:.5,size:.6,life:.9,vy:.8})}}
}
function animDying(o,dt){o.dying+=dt;const g=o.g;
 if(o.e.kind==='relic')return true;
 if(o.e.kind==='unit'&&o.ch){if(o.y0==null){o.y0=g.position.y;const n=performance.now();for(const b of ultB){const dx=g.position.x-b.x,dz=g.position.z-b.z,d=Math.hypot(dx,dz);if(n-b.t<260&&d<b.r*1.5){const f=(1.6-d/(b.r*1.5))*1.5;o.vuelo=[dx/(d||1)*f,1.6+f,dz/(d||1)*f,(o.e.id%7-3)*1.3];break}}}
  const vt=o.vuelo?Math.min(o.dying,2*o.vuelo[1]/9):0;if(vt&&o.dying-dt<vt+.001){g.position.x+=o.vuelo[0]*dt;g.position.z+=o.vuelo[2]*dt;g.rotation.y+=o.vuelo[3]*dt;o.y0=hT(g.position.x,g.position.z)}g.position.y=o.y0+(vt?Math.max(0,o.vuelo[1]*o.dying-4.5*o.dying*o.dying):0)-Math.max(0,o.dying-3)*.2;charPose(o,o.e,dt,g,o.dying);return o.dying>5}
 const pv=g.userData.parts;if(o.e.kind==='unit'&&g.userData.era>=5&&pv&&!pv.plane&&!pv.ship&&!pv.fly){// carro o cañón destruido: explota, la torreta salta y el chasis quemado se queda un rato
  if(o.y0==null){o.y0=g.position.y-(pv.hover?.1:0);ART.quemar(g);blast(g.position.x,g.position.z,.75);crater(g.position.x,g.position.z,.7);if(pv.ring)pv.ring.visible=false;if(pv.turret){o.tv=[Math.random()*.8-.4,2.6+Math.random(),Math.random()*.8-.4];o.ty=pv.turret.position.y}}
  g.position.y=o.y0-Math.max(0,o.dying-16)*.12;pv.body.rotation.x=Math.min(1,o.dying*4)*(o.e.id%2?.07:-.06);if(pv.turret){const t=Math.min(o.dying,2*o.tv[1]/8+.09);pv.turret.position.set(o.tv[0]*t*1.4,Math.max(.06,o.ty+o.tv[1]*t-4*t*t),o.tv[2]*t*1.4);pv.turret.rotation.set(t*1.1,t*2.2,t*.6)}
  if(g.visible&&o.dying<13&&Math.random()<dt*(o.dying<5?9:4)){const a=Math.random()*.4-.2;psAdd(g.position.x+a,g.position.y+.35,g.position.z-a,.12+Math.random()*.1,.5+Math.random()*.3,.9,.4,0xff8a3a,1,.05,0);puff(g.position.x,g.position.y+.5,g.position.z,0x2a2623,1,{spread:.2,size:.8,life:2.6,vy:.7,grow:2.8})}
  return o.dying>20}
 if(o.e.kind==='unit'){if(o.y0==null)o.y0=g.position.y;if(o.dying<3&&Math.random()<dt*4)puff(g.position.x,g.position.y+.3,g.position.z,o.dying<.8?0xff8a3a:0x3a3632,1,{add:o.dying<.8,spread:.2,size:.5,life:1.4,vy:.5,grow:2.4});const k=Math.min(1,o.dying/.45);if(o.g.userData.parts.plane){g.position.y=Math.max(hT(g.position.x,g.position.z),o.y0-o.dying*1.6);g.rotation.z=-o.dying*.5;if(o.dying>2.2){shock(g.position.x,g.position.z,1.2);crater(g.position.x,g.position.z,.5);return true}return false}if(o.g.userData.parts.ship){g.rotation.z=k*.6;g.position.y=o.y0-Math.min(1,o.dying/3)*.6}else g.rotation.x=k*Math.PI/2*(o.e.id%2?1:-1);g.position.y=o.y0-Math.max(0,o.dying-2.5)*.18;if(o.dying>4.5)return true}
 else{if(o.dying>=99)return true;if(o.y0==null)o.y0=g.position.y;const cw=B[o.e.type].wall,K=Math.min(1,o.dying/1.5),md=g.userData.model;if(!cw&&o.dying-dt<=0&&g.visible){cascotes(g.position.x,o.y0+.8,g.position.z,26*o.e.size,1.1);hollin(o,1);if(!B[o.e.type].farm&&!B[o.e.type].trap&&o.e.bp>.35)addRubble(o.e)}
  g.position.y=o.y0-K*K*2.4;if(md&&!cw){md.rotation.z=K*K*.16*(o.e.id%2?1:-1);md.rotation.x=K*K*.12*(o.e.id%3-1);g.position.x+=Math.sin(o.dying*60)*.012*(1-K);if(g.visible&&Math.random()<dt*20)puff(g.position.x+(Math.random()-.5)*o.e.size,o.y0+.15,g.position.z+(Math.random()-.5)*o.e.size,0xa09484,1,{spread:.3,size:1.5,life:1.8,vy:.25,grow:2.4})}
  if(o.dying>1.6){hollin(o,0);return true}}
 return false}
// 9.0: ruina que se queda: montón de sillares, vigas y tejas (u hormigón y hierros), con la huella quemada y un hilo de humo. Cuatro modelos por tamaño y época, girados al azar
const RUI={};
function ruinGeo(s,mod,v){const key=s+(mod?'m':'a')+v;if(RUI[key])return RUI[key];let sd=s*131+v*977+(mod?53:7);const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};const {box,cyl}=ART.prim,k=new ART.Kit(),R0=s*.46,st=mod?'concrete':'stone';
 const alt=(x,z)=>Math.max(0,1-Math.hypot(x,z)/(R0*1.05))*.34*Math.min(1.5,.6+s*.22);
 for(let i=0;i<s*s*7+8;i++){const a=rn()*6.283,q=Math.pow(rn(),.6)*R0,x=Math.cos(a)*q,z=Math.sin(a)*q,w=.09+rn()*.16;const g=box(w*(1+rn()*.7),w*(.6+rn()*.5),w*(.8+rn()*.5),1.4);const p=g.attributes.position;for(let n=0;n<p.count;n++){const h=Math.sin(p.getX(n)*91+p.getY(n)*57+p.getZ(n)*33+i)*.018;p.setXYZ(n,p.getX(n)+h,p.getY(n)-h,p.getZ(n)+h)}g.computeVertexNormals();const l=(.4+rn()*.4)*(mod?.72:1);k.add(g,st,new TH.Color(l,l*.96,l*.9).getHex(),x,alt(x,z)*rn()+w*.2,z,rn()*6,rn()*.8-.4,rn()*.8-.4)}
 for(let i=0;i<s*3;i++){const a=rn()*6.283,q=rn()*R0*.7,x=Math.cos(a)*q,z=Math.sin(a)*q,L=.35+rn()*.5*Math.min(2,s*.6);if(mod&&i%2){for(let b=0;b<3;b++)k.add(cyl(.006,.006,L*.7,4),'rust',0x8a5a3a,x+b*.03,alt(x,z),z,rn()*6,rn()*.9-.45,rn()*.9-.45)}else k.add(box(L,.05,.055,1.2),'timber',0x3c2d22,x,alt(x,z)+.06,z,rn()*6,0,(rn()-.35)*.9)}
 if(!mod)for(let i=0;i<s*s*4;i++){const a=rn()*6.283,q=rn()*R0*1.05,x=Math.cos(a)*q,z=Math.sin(a)*q;k.add(box(.09,.014,.06),'matte',rn()<.7?0x8a4a34:0x5e3426,x,alt(x,z)*.8+.02,z,rn()*6,rn()*.6-.3,rn()*.6-.3)}
 // muros que quedan en pie en dos esquinas
 for(let c=0;c<2;c++){const sx=c?1:-1,sz=(v&1)?sx:-sx,h=.22+rn()*.34;k.add(box(s*.2,h,.09,1.2),st,0x9a9186,sx*(s*.4-s*.1),h/2,sz*s*.4);k.add(box(.09,h*(.5+rn()*.4),s*.18,1.2),st,0x8e867b,sx*s*.4,h*.35,sz*(s*.4-s*.09));k.add(box(s*.09,h*.4,.088,1.2),st,0x9a9186,sx*(s*.4-s*.17),h*.2,sz*s*.4)}
 return RUI[key]=k.geos()}
function addRubble(e){const s=e.size,x=e.tx+s/2,z=e.ty+s/2,g=new TH.Group(),gs=ruinGeo(s,tierOf(e.owner)>=4,e.id&3);for(const mk in gs){const m=new TH.Mesh(gs[mk],ART.M[mk]||ART.M.matte);m.receiveShadow=true;m.castShadow=quality!=='low';g.add(m)}
 g.position.set(x,B[e.type].coast?-.02:hT(x,z)-.02,z);g.rotation.y=(e.id>>2&3)*Math.PI/2;g.userData={x,z,s,t:0,compartida:true};resRoot.add(g);rubble.push(g);if(!B[e.type].coast){crater(x,z,s*.62);scorch[scorch.length-1].userData.fijo=true}
 if(rubble.length>60){const v=rubble.shift();resRoot.remove(v)}}
function quitaRuina(e){const s=e.size,x=e.tx+s/2,z=e.ty+s/2;for(let i=rubble.length-1;i>=0;i--){const u=rubble[i].userData;if(Math.abs(u.x-x)<(u.s+s)/2-.1&&Math.abs(u.z-z)<(u.s+s)/2-.1){resRoot.remove(rubble[i]);rubble.splice(i,1);for(const m of scorch)if(m.userData.fijo&&Math.abs(m.position.x-u.x)<.1&&Math.abs(m.position.z-u.z)<.1){m.userData.fijo=false;m.userData.t=60}}}}
function updRuinas(dt){for(const g of rubble){const u=g.userData;u.t+=dt;if(u.t<28&&Math.random()<dt*2.2*(1-u.t/30)&&g.visible)puff(u.x+(Math.random()-.5)*u.s*.5,g.position.y+.3,u.z+(Math.random()-.5)*u.s*.5,u.t<8?0x2e2a26:0x77706a,1,{spread:.2,size:.8,life:2.6,vy:.5,grow:2.6});if(u.t<9&&Math.random()<dt*5&&g.visible)psAdd(u.x+(Math.random()-.5)*u.s*.55,g.position.y+.25,u.z+(Math.random()-.5)*u.s*.55,.1+Math.random()*.09,.4+Math.random()*.3,.7,.3,0xff9a3a,1,.05,0)}}
// cascotes que saltan y caen
function cascotes(x,y,z,n,f,c){if(!PS)psInit();if(quality==='low')n>>=1;for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(.5+Math.random()*1.5)*f;psAdd(x,y,z,.035+Math.random()*.05,.7+Math.random()*.5,(1.4+Math.random()*2)*f,-.25,c||(Math.random()<.5?0x4a4239:0x6e655a),0,Math.cos(a)*v,Math.sin(a)*v,7)}}
// hollín en tres grados sobre el propio edificio, de arriba abajo; las geometrías se comparten entre edificios iguales, así que solo se copia el color del que está dañado
function hollin(o,f){const ud=o.g.userData;ud.model.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||!m.geometry.attributes.color||m.material.transparent)return;const g0=m.userData.g0||(m.userData.g0=m.geometry);if(m.geometry!==g0){m.geometry.deleteAttribute('position');for(const k in g0.attributes)if(k!=='color')m.geometry.deleteAttribute(k);m.geometry.index=null;m.geometry.dispose()}if(!f){m.geometry=g0;return}
  const g=new TH.BufferGeometry(),c0=g0.attributes.color,p=g0.attributes.position,c=c0.clone();for(const k in g0.attributes)if(k!=='color')g.setAttribute(k,g0.attributes[k]);if(g0.index)g.setIndex(g0.index);g.boundingSphere=g0.boundingSphere;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=.5+.28*Math.sin(x*3.1+o.e.id)+.22*Math.sin(z*3.7+y*2.3+o.e.id*1.7);const k=1-Math.max(0,Math.min(1,(n-1+f*1.25)*1.6))*(.55+.35*Math.min(1,y));c.setXYZ(i,c0.getX(i)*k,c0.getY(i)*k*.985,c0.getZ(i)*k*.96)}g.setAttribute('color',c);m.geometry=g});
 if(ud.cas){o.g.remove(ud.cas);ud.cas=null}if(f>.5){const s=o.e.size,gs=ruinGeo(Math.max(1,s),tierOf(o.e.owner)>=4,o.e.id&3),h=new TH.Group();for(const mk in gs){const q=new TH.Mesh(gs[mk],ART.M[mk]||ART.M.matte);q.receiveShadow=true;h.add(q)}h.scale.set(1.02,.55,1.02);o.g.add(h);ud.cas=h}}

// edificios enemigos recordados que ya no existen (el jugador aún no lo ha visto)
function memLook(g,on){g.traverse(c=>{if(!c.isMesh)return;if(on){if(!c.userData.m0){c.userData.m0=c.material;c.userData.s0=c.castShadow}c.material=ART.M.holoWire;c.castShadow=false}else if(c.userData.m0){c.material=c.userData.m0;c.castShadow=c.userData.s0;c.userData.m0=null}})}
const scanMode=()=>tierOf(ME())>=5&&!!(ART.M&&ART.M.holoWire);
function syncMem(G){const sm=scanMode();if(sm!==syncMem.sm){syncMem.sm=sm;for(const [,g] of memObjs)memLook(g,sm)}for(const [id,m] of G.mem){if(G.ents.has(id)||memObjs.has(id))continue;const g=buildModel(m.type,m.owner,{tx:m.tx,ty:m.ty});if(sm)memLook(g,true);
  g.position.set(m.tx+m.size/2,bldY(m),m.ty+m.size/2);if(m.bp<1)g.scale.y=Math.max(.05,m.bp);memRoot.add(g);memObjs.set(id,g)}
 for(const [id,g] of memObjs)if(!G.mem.has(id)){memRoot.remove(g);memObjs.delete(id)}}
// ---------- luz: ciclo de día y noche
const cDay=new TH.Color(0xfff0d6),cDusk=new TH.Color(0xff9a58),cNight=new TH.Color(0xc2c8da),hDay=new TH.Color(0xdfe9ff),hNight=new TH.Color(0x8793b4),gDay=new TH.Color(0x4a3f2c),gNight=new TH.Color(0x2e3040),tc1=new TH.Color();
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
let sunOff=[-14,26,8];
function updLight(t){let k=1,dusk=0,a=Math.PI*.6,h=1;
 if(dayNight){const ph=(t/480+.3)%1;a=ph*Math.PI*2;h=Math.sin(a);k=smooth(-.55,.12,h);dusk=h>-.2?Math.max(0,1-Math.abs(h+.05)/.3):0}
 tc1.copy(cNight).lerp(cDay,k).lerp(cDusk,dusk*.65);sun.color.copy(tc1);sun.intensity=(1.25+1.9*k)*(envOK?1.12:1);cloudT.value=ART.timeU.value;cloudK.value+=((quality==='low'?0:.24*k)-cloudK.value)*.02;
 hemi.color.copy(hNight).lerp(hDay,k);hemi.groundColor.copy(gNight).lerp(gDay,k);hemi.intensity=(.85+.3*k)*(envOK?.34:1);
 winMat.emissiveIntensity=(1-k)*1.8;for(const [m,a,b] of (ART.nightMats||[]))m.emissiveIntensity=a+(b-a)*(1-k);renderer.toneMappingExposure=(1.02+.06*k)*(envOK?.9:1);dayK=k;
 if(dayNight){const el=Math.max(.35,Math.abs(h));sunOff=[Math.cos(a)*18,8+20*el,Math.sin(a*.5+.6)*12]}else sunOff=[-18,21,11]}


// ---------- clima: lluvia, nieve, tormenta (relámpagos) y arena
let wxObj=null,wxPts=null,wxCur='clear',wxA=0,wxFlash=0,wxNext=4;const WXN=1600,WXR=26,WXH=18;
function wxBuild(){const g=new TH.BufferGeometry(),pos=new Float32Array(WXN*2*3),seed=new Float32Array(WXN*3);
 for(let i=0;i<WXN;i++){seed[i*3]=(Math.random()*2-1)*WXR;seed[i*3+1]=Math.random()*WXH;seed[i*3+2]=(Math.random()*2-1)*WXR}
 g.setAttribute('position',new TH.BufferAttribute(pos,3));const m=new TH.LineBasicMaterial({color:0xbfd0e6,transparent:true,opacity:0,depthWrite:false,fog:false});
 wxObj=new TH.LineSegments(g,m);wxObj.frustumCulled=false;wxObj.renderOrder=5;wxObj.userData.seed=seed;scene.add(wxObj);
 const cv=document.createElement('canvas');cv.width=cv.height=32;const cx=cv.getContext('2d'),gr=cx.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.45,'rgba(255,255,255,.8)');gr.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=gr;cx.fillRect(0,0,32,32);
 wxPts=new TH.Points(g,new TH.PointsMaterial({map:new TH.CanvasTexture(cv),color:0xffffff,size:.16,transparent:true,opacity:0,depthWrite:false,fog:false}));wxPts.frustumCulled=false;wxPts.renderOrder=5;scene.add(wxPts)}
function updWeather(dt,G){const k=(G&&G.wx)||'clear';if(!wxObj)wxBuild();
 if(k!==wxCur){wxA-=dt*.6;if(wxA<=0){wxA=0;wxCur=k}}else wxA=Math.min(1,wxA+dt*.4);
 const w=wxCur,a=wxA,pts=w==='snow'||w==='sand',m=pts?wxPts.material:wxObj.material,on=w!=='clear'&&a>0&&quality!=='low';wxObj.visible=on&&!pts;wxPts.visible=on&&pts;
 if(w!=='clear'&&a>0){const dk=w==='storm'?.42:w==='sand'?.22:w==='rain'?.2:.08;sun.intensity*=1-dk*a;hemi.intensity*=1-dk*.6*a;
  if(w==='sand'){scene.fog.color.setRGB(.55,.42,.27);scene.fog.near=view.dist*(1-.25*a);scene.fog.far=view.dist+70-32*a}
  else scene.fog.color.setHex(0x07080a);if(w==='snow'){hemi.color.lerp(tc1.setRGB(.9,.94,1),.4*a)}}
 if(w==='clear'||a<=0)scene.fog.color.setHex(0x07080a);
 if(w==='storm'&&a>.5){wxNext-=dt;if(wxNext<=0){wxNext=5+Math.random()*9;wxFlash=1;if(R.onThunder)R.onThunder()}}
 if(wxFlash>0){const f=wxFlash>.75||(wxFlash<.55&&wxFlash>.45)?1:0;hemi.intensity+=2.2*f;sun.intensity+=1.5*f;wxFlash-=dt*2.2}
 if(!on)return;const cnt=Math.round(WXN*(w==='storm'?1:w==='snow'?.55:w==='sand'?.8:.6)*a),seed=wxObj.userData.seed,pos=wxObj.geometry.attributes.position.array,t=ART.timeU.value;
 if(pts)m.size=w==='snow'?.5:.3;const vy=w==='snow'?1.4:w==='sand'?.3:w==='storm'?24:17,wx=w==='sand'?9:w==='storm'?4:w==='snow'?.6:1.2,len=w==='snow'||w==='sand'?.07:w==='storm'?.9:.65;
 m.color.setHex(w==='sand'?0xc9a46a:w==='snow'?0xffffff:0xbfd0e6);m.opacity=(w==='snow'?.95:w==='sand'?.55:.42)*a;
 const cx=view.tx,cz=view.tz,cy=view.ty;
 for(let i=0;i<WXN;i++){const o=i*6;if(i>=cnt){pos[o]=pos[o+3]=0;pos[o+1]=pos[o+4]=-99;pos[o+2]=pos[o+5]=0;continue}
  const sx=seed[i*3],sy=seed[i*3+1],sz=seed[i*3+2];let y=((sy-t*vy)%WXH+WXH)%WXH,x=sx+((t*wx+sy*3)%(2*WXR)),z=sz;
  if(w==='snow'){x+=Math.sin(t*1.3+i)*.6;z+=Math.cos(t*1.1+i*.7)*.6}if(w==='sand')y=y*.18;
  x=((x+WXR)%(2*WXR)+2*WXR)%(2*WXR)-WXR;const X=cx+x,Z=cz+z,Y=cy+y;
  pos[o]=X;pos[o+1]=Y;pos[o+2]=Z;pos[o+3]=X-wx*.04*(len>.1?1:0)-(w==='sand'?.25:0);pos[o+4]=Y+(w==='sand'?0:len);pos[o+5]=Z+(w==='snow'?.05:0)}
 wxObj.geometry.attributes.position.needsUpdate=true}

// ---------- Rey de la colina: anillo en el suelo, estandarte y columna de luz con el color del bando que la controla
let hillG=null;function updHill(G){const H=G.hill;if(!H){return}if(!hillG||hillG.parent!==world){hillG=new TH.Group();const x=H.x/T,z=H.y/T,n=96,rin=H.r-.16,rout=H.r+.06,ps=[],ix=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;for(const q of[rin,rout]){const px=x+Math.cos(a)*q,pz=z+Math.sin(a)*q;ps.push(px,Math.max(hT(px,pz),-.15)+.07,pz)}if(i<n){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
  const g=new TH.BufferGeometry();g.setAttribute('position',new TH.Float32BufferAttribute(ps,3));g.setIndex(ix);const m=new TH.MeshBasicMaterial({color:0xf0d493,transparent:true,opacity:.85,depthWrite:false,side:TH.DoubleSide});const ring=new TH.Mesh(g,m);ring.renderOrder=2;
  const col=new TH.Mesh(new TH.CylinderGeometry(.35,.6,9,24,1,true).translate(0,4.5,0),new TH.ShaderMaterial({uniforms:{c:{value:new TH.Color(0xf0d493)},t:ART.timeU},transparent:true,depthWrite:false,blending:TH.AdditiveBlending,vertexShader:'varying vec2 vU;varying float vF;void main(){vU=uv;vec3 q=(modelViewMatrix*vec4(position,1.)).xyz;vF=abs(dot(normalize(normalMatrix*normal),normalize(-q)));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float t;varying vec2 vU;varying float vF;void main(){float a=pow(1.-vU.y,1.8)*(.2+.05*sin(t*2.+vU.y*9.))*vF*vF;gl_FragColor=vec4(c*a,1.);}'}));col.position.set(x,hT(x,z),z);
  const st=new TH.Group();st.add(P(cylG(.34,.42,.25,8),ART.M.stone||mat(C.STONE)),P(cylG(.05,.06,2.6,8),mat(C.WOOD_D)));const fl=new TH.Mesh(new TH.PlaneGeometry(.8,.5).translate(.4,-.25,0),new TH.MeshStandardMaterial({color:0xf0d493,side:TH.DoubleSide,roughness:.8}));fl.position.y=2.55;st.add(fl);st.position.set(x,hT(x,z),z);hillG.add(ring,col,st);hillG.userData={m,col,fl};world.add(hillG)}
 const u=hillG.userData;let c=0xf0d493;if(H.team!=null){const p=G.players.find(q=>q.team===H.team);if(p)c=parseInt(I.PCOLORS[p.i].slice(1),16)}if(H.hot&&frame%40<20)c=0xffffff;u.m.color.setHex(c);u.col.material.uniforms.c.value.setHex(c);u.fl.material.color.setHex(c);u.fl.rotation.y=Math.sin(ART.timeU.value*1.4)*.25}

// ruta de patrulla de las unidades seleccionadas (línea azul entre los puntos)
let patLine=null,metalRes=null;
function updMetal(){if(!metalRes)return;const on=tierOf(ME())>=4;if(on===metalRes.on)return;metalRes.on=on;metalRes.ore.visible=on;
 if(!metalRes.m1){metalRes.m1=metalRes.m0.clone();metalRes.m1.color=new TH.Color(0x5d6670);metalRes.m1.metalness=.45;metalRes.m1.roughness=.55}metalRes.rock.material=on?metalRes.m1:metalRes.m0}
function updPatrol(G){if(frame%8)return;if(!patLine){const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(new Float32Array(16*2*3*6),3));patLine=new TH.LineSegments(g,new TH.LineDashedMaterial({color:0x8fd0ff,dashSize:.5,gapSize:.35,transparent:true,opacity:.85,depthTest:false}));patLine.renderOrder=6;patLine.frustumCulled=false;world.add(patLine)}
 const pos=patLine.geometry.attributes.position.array;let n=0;const seen=new Set();
 for(const id of selSet){const e=G.ents.get(id);if(!e||e.dead||e.kind!=='unit'||e.owner!==ME())continue;const o=e.o.t==='patrol'?e.o:(e.o.then&&e.o.then.t==='patrol'?e.o.then:null);if(!o||!o.pts)continue;
  const key=o.pts.map(p=>(p[0]|0)+','+(p[1]|0)).join(';');if(seen.has(key))continue;seen.add(key);const L=o.pts.length;
  for(let i=0;i<L&&n<pos.length/6;i++){if(L===2&&i===1)break;const a=o.pts[i],b=o.pts[(i+1)%L],ax=a[0]/T,az=a[1]/T,bx=b[0]/T,bz=b[1]/T;pos.set([ax,hT(ax,az)+.15,az,bx,hT(bx,bz)+.15,bz],n*6);n++}
  if(seen.size>=6)break}
 patLine.geometry.setDrawRange(0,n*2);patLine.geometry.attributes.position.needsUpdate=true;if(n)patLine.computeLineDistances();patLine.visible=n>0}

// ---------- ciudad: viviendas que crecen con cada edad y calles que unen los edificios
let decoRoot=null,decoV=-1;const decoObjs=new Map();
function decoY(d){let m=99,M=-99;for(let a=0;a<=2;a++)for(let b=0;b<=2;b++){const h=hT(d.tx+a,d.ty+b);m=Math.min(m,h);M=Math.max(M,h)}return m+(M-m)*.85}
function updDeco(G){if(!G.deco||!ART.civic)return;if(!decoRoot){decoRoot=new TH.Group();world.add(decoRoot)}
 if(G.dv===decoV&&frame%45)return;decoV=G.dv;const alive=new Set();
 for(const d of G.deco){if(d.dead)continue;alive.add(d.id);const t=tierOf(d.o);let o=decoObjs.get(d.id);
  if(o&&o.t!==t){decoRoot.remove(o.g);o=null}
  if(!o){const g=ART.civic(d.o,t,d.v);g.add(plinth(2,d.o));g.position.set(d.tx+1,decoY(d),d.ty+1);g.rotation.y=Math.floor(d.v*4)*Math.PI/2;decoRoot.add(g);if(!decoObjs.has(d.id))stampDirt(d.tx,d.ty,2,.9,.8);o={g,t};decoObjs.set(d.id,o)}
  o.g.visible=!!G.exp[I.idx(d.tx,d.ty)]}
 for(const [id,o] of decoObjs)if(!alive.has(id)){decoRoot.remove(o.g);decoObjs.delete(id);if(o.g.visible)puff(o.g.position.x,o.g.position.y+.3,o.g.position.z,0xc8b8a0,10,{spread:.8})}}
// calles: cada edificio (y vivienda) se une por el camino más corto a la red de su dueño, que nace en el centro urbano.
// Se calculan poco a poco (un jugador cada medio segundo) y quedan marcadas en el suelo: tierra al principio, adoquín y asfalto después.
const roadNet=new Map();
function roadsFor(G,o){let N=roadNet.get(o);if(!N){N={tiles:new Set(),done:new Set()};roadNet.set(o,N)}
 const nodes=[];for(const b of G.bl){if(b.dead||b.owner!==o||b.bp<1)continue;const d=B[b.type];if(d.wall||d.farm)continue;nodes.push({id:b.id,tx:b.tx,ty:b.ty,s:b.size,tc:b.type==='tc'})}
 for(const d of G.deco||[])if(!d.dead&&d.o===o)nodes.push({id:'d'+d.id,tx:d.tx,ty:d.ty,s:2});
 const ring=n=>{const r=[];for(let y=n.ty-1;y<=n.ty+n.s;y++)for(let x=n.tx-1;x<=n.tx+n.s;x++){if(x>=n.tx&&x<n.tx+n.s&&y>=n.ty&&y<n.ty+n.s)continue;if(x<0||y<0||x>=MW||y>=MH)continue;const i=y*MW+x;if(!I.G.block[i]&&I.G.ter[i]===0)r.push(i)}return r};
 const tcs=nodes.filter(n=>n.tc);if(!tcs.length)return;for(const t of tcs)if(!N.done.has(t.id)){N.done.add(t.id);for(const i of ring(t))N.tiles.add(i)}
 let work=0;const todo=nodes.filter(n=>!N.done.has(n.id)).map(n=>{let d=1e9;for(const t of tcs)d=Math.min(d,Math.hypot(n.tx-t.tx,n.ty-t.ty));return[d,n]}).filter(x=>x[0]<26).sort((a,b)=>a[0]-b[0]);
 for(const [,n] of todo){if(work>6)break;work++;N.done.add(n.id);const src=ring(n);if(!src.length)continue;if(src.some(i=>N.tiles.has(i)))continue;
  const path=roadPath(G,src,N.tiles,2600);if(path){for(const i of path)N.tiles.add(i);stampRoad(path)}}}
function roadPath(G,src,goal,maxN){const dist=new Map(),prev=new Map(),h=[];const push=(c,i)=>{h.push([c,i]);let k=h.length-1;while(k>0){const p=(k-1)>>1;if(h[p][0]<=h[k][0])break;[h[p],h[k]]=[h[k],h[p]];k=p}};
 const pop=()=>{const top=h[0],last=h.pop();if(h.length){h[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<h.length&&h[l][0]<h[m][0])m=l;if(r<h.length&&h[r][0]<h[m][0])m=r;if(m===k)break;[h[m],h[k]]=[h[k],h[m]];k=m}}return top};
 for(const i of src){dist.set(i,0);push(0,i)}let n=0;
 while(h.length&&n++<maxN){const [c,i]=pop();if(c>dist.get(i))continue;if(goal.has(i)){const p=[i];let k=i;while(prev.has(k)){k=prev.get(k);p.push(k)}return p}
  const x=i%MW,y=(i/MW)|0;for(const [dx,dy,w] of[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.42],[1,-1,1.42],[-1,1,1.42],[-1,-1,1.42]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=ny*MW+nx;
   if(G.block[j]||G.ter[j]!==0)continue;if(dx&&dy&&(G.block[y*MW+nx]||G.block[ny*MW+x]))continue;const nc=c+w*(goal.has(j)?.3:1)+(G.hgt?Math.abs(G.hgt[j]-G.hgt[i])*2:0);
   if(nc<(dist.get(j)??1e9)){dist.set(j,nc);prev.set(j,i);push(nc,j)}}}return null}
function stampRoad(path){if(path.length<2)return;let pts=path.map(i=>[(i%MW)+.5,((i/MW)|0)+.5]);
 for(let it=0;it<2;it++){const q=[pts[0]];for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1];q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}q.push(pts[pts.length-1]);pts=q}
 const W2=MW*PR,rw=.42;
 for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L*4));for(let s=0;s<=n;s++){const cx=a[0]+(b[0]-a[0])*s/n,cy=a[1]+(b[1]-a[1])*s/n;
  for(let py=Math.floor((cy-rw)*PR);py<=Math.ceil((cy+rw)*PR);py++)for(let px=Math.floor((cx-rw)*PR);px<=Math.ceil((cx+rw)*PR);px++){if(px<0||py<0||px>=W2||py>=MH*PR)continue;const d=Math.hypot((px+.5)/PR-cx,(py+.5)/PR-cy);if(d>rw)continue;const j=(py*W2+px)*4;paveData[j]=Math.max(paveData[j],Math.round(255*Math.min(1,(rw-d)/.22)))}
  const tx=cx|0,ty=cy|0;if(tx>=0&&ty>=0&&tx<MW&&ty<MH){const i=(ty*MW+tx)*4;splatData[i]=Math.max(splatData[i],200)}}}
 if(splatTex)splatTex.needsUpdate=true;if(paveTex)paveTex.needsUpdate=true}
let roadTurn=0;
function updRoads(G){if(frame%30)return;const ps=G.players.filter(p=>!p.out);if(!ps.length)return;roadTurn=(roadTurn+1)%ps.length;roadsFor(G,ps[roadTurn].i)}

// ---------- API
const R={};
R.init=function(canvas){
 renderer=new TH.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(2,root.devicePixelRatio||1));renderer.outputColorSpace=TH.SRGBColorSpace;renderer.toneMapping=TH.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=TH.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 wxObj=null;wxPts=null;wxCur='clear';wxA=0;scene=new TH.Scene();scene.background=new TH.Color(0x07080a);scene.fog=new TH.Fog(0x07080a,60,130);
 camera=new TH.PerspectiveCamera(22,1,.5,500);
 hemi=new TH.HemisphereLight(0xdfe9ff,0x4a3f2c,1.15);scene.add(hemi);
 sun=new TH.DirectionalLight(0xfff0d6,2.7);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
 // las sombras se dibujan con la geometría ligera de árboles y personajes: three guarda la geometría de la pasada principal antes de empezar las sombras
 {const sh=sun.shadow,um=sh.updateMatrices.bind(sh);let sw=null;sh.updateMatrices=function(l){if(!sw){sw=[];for(const c of natChunks)if(c.m.geometry!==c.g1){sw.push(c.m,c.m.geometry);c.m.geometry=c.g1}if(CHR&&CHR.models)for(const k in CHR.models){const M=CHR.models[k],m0=M.meshes[0];if(M.n&&m0&&m0.geometry===M.geos[0]){sw.push(m0,m0.geometry);m0.geometry=M.geos[1]}}}um(l)};
  scene.onAfterRender=()=>{if(sw){for(let i=0;i<sw.length;i+=2)sw[i].geometry=sw[i+1];sw=null}}}
 whiteTex=new TH.DataTexture(new Uint8Array([255,255,255,255]),1,1);whiteTex.needsUpdate=true;fogU.value=whiteTex;
 flagGeo=new TH.PlaneGeometry(.5,.3,8,1).translate(.25,-.15,0);flagBase=flagGeo.attributes.position.array.slice();
 flagMats=PCOL.map(c=>fogify(new TH.MeshStandardMaterial({color:c,side:TH.DoubleSide,roughness:.9})));
 ART.init({fogify});ART.initVeg();if(NAT)NAT.init({fogify,timeU:ART.timeU});if(ART.initEras)ART.initEras();winMat=ART.M.window;if(ART.fotoTex){for(const k of['cobble','asphalt'])GTX['p'+k]=ART.fotoTex(k);for(const [k,n] of[['gDirt',''],['gSand',''],['gRock',''],['gRock','n'],['gSand','n']])GTX[k+n]=ART.fotoTex(k,n)}
 soilMat=fogify(new TH.MeshStandardMaterial({roughness:1,map:canvasTex(128,128,(c,w,h)=>{c.fillStyle='#6b4e34';c.fillRect(0,0,w,h);for(let i=0;i<16;i++){c.fillStyle=i%2?'#5a412b':'#7a5b3e';c.fillRect(i*8,0,5,h)}for(let k=0;k<700;k++){c.fillStyle='rgba(30,20,10,.25)';c.fillRect(Math.random()*w,Math.random()*h,1,1)}})}));
 targetMat=fogify(new TH.MeshStandardMaterial({roughness:.9,map:canvasTex(64,64,(c)=>{const cols=['#f2ecdc','#c0392b','#f2ecdc','#c0392b','#f2d15a'];for(let i=0;i<5;i++){c.fillStyle=cols[i];c.beginPath();c.arc(32,32,32-i*6.2,0,7);c.fill()}})}));
 ghostRoot=new TH.Group();scene.add(ghostRoot);envOK=buildSky();
 R.resize();
};
// ---------- 8.0: cielo de entorno (luz ambiental por imagen y reflejos en metal, cristal y agua)
function buildSky(){try{const S=new TH.Scene(),m=new TH.ShaderMaterial({side:TH.BackSide,depthWrite:false,uniforms:{sd:{value:new TH.Vector3(-14,26,8).normalize()}},vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 sd;varying vec3 vD;void main(){vec3 d=normalize(vD);float h=d.y;vec3 z=vec3(.24,.37,.60),o=vec3(.78,.82,.85),g=vec3(.20,.19,.12);vec3 c=h>0.?mix(o,z,pow(h,.55)):mix(o*.55,g,smoothstep(0.,.18,-h));float s=max(0.,dot(d,sd));c+=vec3(1.,.86,.62)*(pow(s,6.)*.35+pow(s,90.)*3.+pow(s,700.)*14.);float cl=sin(d.x*7.+d.z*3.)*sin(d.z*9.-d.x*2.)*.5+.5;c=mix(c,vec3(1.05),smoothstep(.55,.95,cl)*smoothstep(.05,.35,h)*.35);gl_FragColor=vec4(c,1.);}'});
 S.add(new TH.Mesh(new TH.SphereGeometry(20,32,16),m));const pg=new TH.PMREMGenerator(renderer);scene.environment=pg.fromScene(S,.02,.1,60).texture;pg.dispose();return true}catch(e){console.warn('entorno',e);return false}}
// ---------- post-proceso ligero: bloom para neones, LED y ventanas de noche (calidad media y alta)
// sombras suaves con 6 muestras giradas por píxel en vez de las 16 de three: misma penumbra y mucho menos trabajo de GPU
{const C=TH.ShaderChunk,k='shadowmap_pars_fragment',s=C[k],a=s.indexOf('vec2 texelSize',s.indexOf('SHADOWMAP_TYPE_PCF_SOFT')),b=s.indexOf('#elif',a);if(a>0&&b>a)C[k]=s.slice(0,a)+`vec2 texelSize = vec2( 1.7 ) / shadowMapSize;
 float ang=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec2 cs=vec2(cos(ang),sin(ang));mat2 rm=mat2(cs.x,cs.y,-cs.y,cs.x);
 shadow=(texture2DCompare(shadowMap,shadowCoord.xy+rm*vec2(.2,.1)*texelSize,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+rm*vec2(-.42,.4)*texelSize,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+rm*vec2(.05,-.7)*texelSize,shadowCoord.z)
 +texture2DCompare(shadowMap,shadowCoord.xy+rm*vec2(.62,.52)*texelSize,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+rm*vec2(-.92,-.2)*texelSize,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+rm*vec2(.75,-.62)*texelSize,shadowCoord.z))/6.0;
 `+s.slice(b)}
const BL={on:false};let aoOn=true;const gradeK=new TH.Vector3(1,1,1),gT=new TH.Vector3();R.setAO=v=>{aoOn=!!v};
// tono de color de cada edad: cálido en la antigüedad, sobrio en la era industrial y las guerras, frío y limpio en el futuro
const GRADE=[[1.02,1,.95,.98],[1.02,1,.95,.99],[1.02,1,.96,1],[1.02,1,.95,1],[1.02,.99,.94,.92],[1.01,1,.94,.86],[1.01,1,.97,.94],[.98,1,1.02,.98],[.98,1.01,1.03,1]];
function fsq(frag,uni){const m=new TH.ShaderMaterial({uniforms:uni,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:frag,depthTest:false,depthWrite:false});return m}
// oclusión ambiental en espacio de pantalla (mitad de resolución, con desenfoque que respeta la profundidad): asienta edificios, árboles y tropas en el suelo
const LZ='float lz(float d){float z=d*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}';
const AOF='uniform sampler2D tD;uniform vec2 px,nf;uniform vec4 pr;uniform float rad,ns;varying vec2 vUv;'+LZ+`
vec3 vp(vec2 u){u=(floor(u/px+.25)+.5)*px;float z=lz(texture2D(tD,u).r);return vec3((u*2.-1.)*pr.xy*z,-z);}
void main(){float d0=texture2D(tD,vUv).r;if(d0>=.9999){gl_FragColor=vec4(1.);return;}vec3 p=vp(vUv);
 vec3 r=vp(vUv+vec2(px.x,0.))-p,l=p-vp(vUv-vec2(px.x,0.)),t=vp(vUv+vec2(0.,px.y))-p,b=p-vp(vUv-vec2(0.,px.y));vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(t.z)<abs(b.z)?t:b;vec3 n=normalize(cross(dx,dy));
 float ang=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831,occ=0.;float R=rad/(-p.z);
 for(int i=0;i<16;i++){if(float(i)>=ns)break;float k=(float(i)+.5)/ns;float a=ang+float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*sqrt(k)*R/pr.xy*.5;vec3 q=vp(vUv+o)-p;float L=length(q)+1e-4;float c=max(0.,dot(n,q/L)-.12);occ+=c*smoothstep(rad*2.2,rad*.3,L);}
 gl_FragColor=vec4(vec3(clamp(1.-occ/ns*2.3,0.,1.)),1.);}`;
const AOB='uniform sampler2D t,tD;uniform vec2 d,nf;varying vec2 vUv;'+LZ+`void main(){float z0=lz(texture2D(tD,vUv).r),s=0.,w=0.;for(int i=-3;i<=3;i++){vec2 u=vUv+d*float(i);float z=lz(texture2D(tD,u).r);float k=exp(-float(i*i)*.16)*max(0.,1.-abs(z-z0)*3.);s+=texture2D(t,u).r*k;w+=k;}gl_FragColor=vec4(vec3(s/max(w,1e-4)),1.);}`;
function initBloom(){const HF=TH.HalfFloatType;const mk=(w,h,s)=>new TH.WebGLRenderTarget(w,h,{type:HF,samples:s||0,depthBuffer:!!s});
 BL.rt=mk(4,4,4);{const dt=new TH.DepthTexture(4,4,TH.UnsignedIntType);BL.rt.depthTexture=dt}BL.ao=mk(4,4);BL.ao2=mk(4,4);
 BL.aom=fsq(AOF,{tD:{value:null},px:{value:new TH.Vector2()},pr:{value:new TH.Vector4()},nf:{value:new TH.Vector2()},rad:{value:.55},ns:{value:12}});BL.aob=fsq(AOB,{t:{value:null},tD:{value:null},d:{value:new TH.Vector2()},nf:{value:new TH.Vector2()}});BL.a=mk(4,4);BL.b=mk(4,4);BL.c=mk(4,4);BL.d=mk(4,4);
 BL.quad=new TH.Mesh(new TH.PlaneGeometry(2,2));BL.scene=new TH.Scene();BL.scene.add(BL.quad);BL.cam=new TH.OrthographicCamera(-1,1,1,-1,0,1);
 BL.bright=fsq('uniform sampler2D t;uniform float th;uniform vec2 px;varying vec2 vUv;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==1||i==3?1.:-1.,i>1?1.:-1.)*px;c+=texture2D(t,vUv+o).rgb;}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*max(0.,l-th)/max(l,1e-4),1.);}',{t:{value:null},th:{value:1},px:{value:new TH.Vector2()}});
 BL.blur=fsq('uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.2270;c+=(texture2D(t,vUv+d*1.3846).rgb+texture2D(t,vUv-d*1.3846).rgb)*.3162;c+=(texture2D(t,vUv+d*3.2308).rgb+texture2D(t,vUv-d*3.2308).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new TH.Vector2()}});
 BL.comp=fsq('uniform sampler2D t;uniform sampler2D b1;uniform sampler2D b2;uniform float k,aoK,sat,con,vig;uniform sampler2D ao;uniform vec3 tint;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb;float lm=dot(c,vec3(.3,.59,.11));float a=mix(1.,texture2D(ao,vUv).r,aoK*(1.-smoothstep(.9,2.,lm)));c*=mix(vec3(a),vec3(1.),.12*(1.-a));c+=(texture2D(b1,vUv).rgb*.6+texture2D(b2,vUv).rgb*.9)*k;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n vec3 g=gl_FragColor.rgb*tint;float l=dot(g,vec3(.3,.59,.11));g=mix(vec3(l),g,sat);g=mix(g,g*g*(3.-2.*g),con);vec2 q=vUv-.5;g*=1.-vig*smoothstep(.25,.95,length(q)*1.25);g+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(max(g,0.),1.);\n#include <colorspace_fragment>\n}',{ao:{value:null},aoK:{value:0},sat:{value:1.1},con:{value:.18},vig:{value:.22},tint:{value:new TH.Vector3(1,1,1)},t:{value:null},b1:{value:null},b2:{value:null},k:{value:.5}});
 BL.ready=true}
function bloomSize(){const pr=renderer.getPixelRatio(),w=Math.max(4,Math.floor(W*pr)),h=Math.max(4,Math.floor(H*pr));const ms=pr>=1.7?2:4;if(BL.rt.samples!==ms){BL.rt.samples=ms;BL.rt.dispose()}if(BL.w===w&&BL.h===h)return;BL.w=w;BL.h=h;
 BL.rt.setSize(w,h);BL.a.setSize(w>>1,h>>1);BL.b.setSize(w>>1,h>>1);BL.ao.setSize(w>>1,h>>1);BL.ao2.setSize(w>>1,h>>1);BL.c.setSize(w>>2,h>>2);BL.d.setSize(w>>2,h>>2)}
function pass(mat,target){BL.quad.material=mat;renderer.setRenderTarget(target);renderer.render(BL.scene,BL.cam)}
function renderBloom(strength){if(!BL.ready)initBloom();bloomSize();
 renderer.setRenderTarget(BL.rt);renderer.render(scene,camera);
 BL.bright.uniforms.t.value=BL.rt.texture;BL.bright.uniforms.px.value.set(.5/BL.w,.5/BL.h);BL.bright.uniforms.th.value=.95;pass(BL.bright,BL.a);
 BL.blur.uniforms.t.value=BL.a.texture;BL.blur.uniforms.d.value.set(2/BL.w,0);pass(BL.blur,BL.b);BL.blur.uniforms.t.value=BL.b.texture;BL.blur.uniforms.d.value.set(0,2/BL.h);pass(BL.blur,BL.a);
 BL.blur.uniforms.t.value=BL.a.texture;BL.blur.uniforms.d.value.set(4/BL.w,0);pass(BL.blur,BL.c);BL.blur.uniforms.t.value=BL.c.texture;BL.blur.uniforms.d.value.set(0,4/BL.h);pass(BL.blur,BL.d);
 const AO=aoOn&&quality!=='low';if(AO){const u=BL.aom.uniforms,D=BL.rt.depthTexture,n=camera.near,f=camera.far,th=Math.tan(camera.fov*Math.PI/360);u.tD.value=D;u.px.value.set(1/BL.w,1/BL.h);u.pr.value.set(th*camera.aspect,th,0,0);u.nf.value.set(n,f);u.ns.value=quality==='high'&&renderer.getPixelRatio()>1.5?10:7;pass(BL.aom,BL.ao);
  const b=BL.aob.uniforms;b.tD.value=D;b.nf.value.set(n,f);b.t.value=BL.ao.texture;b.d.value.set(2/BL.w,0);pass(BL.aob,BL.ao2);b.t.value=BL.ao2.texture;b.d.value.set(0,2/BL.h);pass(BL.aob,BL.ao)}
 {const u=BL.comp.uniforms,a=I.G?tierOf(ME()):0,G_=GRADE[a]||GRADE[0];u.ao.value=BL.ao.texture;u.aoK.value=AO?1:0;gradeK.lerp(gT.set(G_[0],G_[1],G_[2]),.04);u.tint.value.copy(gradeK);u.sat.value+=(G_[3]-u.sat.value)*.04}
 BL.comp.uniforms.t.value=BL.rt.texture;BL.comp.uniforms.b1.value=BL.a.texture;BL.comp.uniforms.b2.value=BL.d.texture;BL.comp.uniforms.k.value=strength;pass(BL.comp,null)}
function bloomStrength(){if(quality==='low')return 0;const t=I.G?tierOf(ME()):0;return(t>=6?.55:t>=4?.3:.18)+(1-dayK)*.25}
R.setQuality=function(q){quality=q;if(!renderer)return;const dpr=root.devicePixelRatio||1;renderer.setPixelRatio(q==='low'?1:q==='medium'?Math.min(1.5,dpr):Math.min(2,dpr));
 sun.castShadow=q!=='low';const ms=q==='high'?2048:q==='medium'?1536:1024;if(sun.shadow.mapSize.x!==ms){sun.shadow.mapSize.set(ms,ms);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}R.resize()};
R.setShake=v=>{shakeOn=!!v};R.blast=blast;R.shake=shake;R.rotate=d=>{view.yaw+=d};R.setDayNight=v=>{dayNight=!!v};R.setFpsCap=v=>{fpsCap=v||0;DR.ema=fpsCap?1/fpsCap:1/60};
R.dayK=()=>dayK;
R.resize=function(){const c=renderer.domElement;W=c.clientWidth||1;H=c.clientHeight||1;renderer.setSize(W,H,false);camera.aspect=W/H;camera.updateProjectionMatrix()};
R.build=function(G){
 MW=I.MW;MH=I.MH;mapU.value.set(MW,MH);
 if(world){scene.remove(world);world.traverse(o=>{if(o.isInstancedMesh&&!o.userData.chars)o.dispose();if(o.geometry)o.geometry.dispose()})/* las geometrías en caché se vuelven a subir solas; sin esto cada partida dejaba decenas en la GPU */}
 objs.clear();resInst.clear();instMeshes.length=0;fx.length=0;rubble.length=0;arrowPool=[];stonePool=[];selSet=new Set();R.setGhost(null);rallyObj=null;
 for(const k in PPOOL)delete PPOOL[k];scorch.length=0;trans.length=0;world=new TH.Group();scene.add(world);arrowPool=[];stonePool=[];javPool=[];axePool=[];unitRoot=new TH.Group();bldRoot=new TH.Group();fxRoot=new TH.Group();resRoot=new TH.Group();world.add(unitRoot,bldRoot,fxRoot,resRoot);if(CHR)CHR.init(world);
 buildTerrain(G);buildResources(G);buildDecor(G);
 fogData=new Uint8Array(MW*MH*4);fogCur=new Float32Array(MW*MH);if(fogTex)fogTex.dispose();fogTex=new TH.DataTexture(fogData,MW,MH);fogTex.magFilter=fogTex.minFilter=TH.LinearFilter;
 for(let i=0;i<MW*MH;i++)fogCur[i]=G.vis[i]?1:(G.exp[i]?.42:0);writeFog();fogU.value=fogTex;
 const b=G.bases[G.me||0]||G.bases[0];R.centerOn(b.cx,b.cy+1.5);view.dist=view.tdist=34;
 patLine=null;decoRoot=null;decoV=-1;decoObjs.clear();roadNet.clear();memObjs.clear();memRoot=new TH.Group();world.add(memRoot);
};
function writeFog(){for(let i=0;i<MW*MH;i++){const v=Math.round(fogCur[i]*255);fogData[i*4]=v;fogData[i*4+1]=v;fogData[i*4+2]=v;fogData[i*4+3]=255}fogTex.needsUpdate=true}
function fwd(){return[-Math.sin(view.yaw),-Math.cos(view.yaw)]}
function rgt(){return[Math.cos(view.yaw),-Math.sin(view.yaw)]}
function clampView(){view.tx=Math.max(2,Math.min(MW-2,view.tx));view.tz=Math.max(2,Math.min(MH-2,view.tz))}
R.pan=function(dx,dy){const k=view.dist/H*.9,[fx,fz]=fwd(),[rx,rz]=rgt();view.tx+=(-dx*rx+dy*fx)*k;view.tz+=(-dx*rz+dy*fz)*k;clampView()};
R.move=function(ax,ay,dt){const k=view.dist*.65*dt,[fx,fz]=fwd(),[rx,rz]=rgt();view.tx+=(ax*rx+ay*fx)*k;view.tz+=(ax*rz+ay*fz)*k;clampView()};
R.zoom=function(f){view.tdist=Math.max(15,Math.min(72,view.tdist*f))};
R.centerOn=function(x,z){view.tx=x;view.tz=z;clampView()};
R.view=view;R._cityNow=()=>{const G=I.G;decoV=-1;updDeco(G);for(let k=0;k<20;k++)for(const p of G.players)roadsFor(G,p.i)};R._wxSet=(v,k)=>{wxA=v;if(k)wxCur=k};R._wx=()=>({wxCur,wxA,vis:wxObj&&wxObj.visible,q:quality});R._objs=()=>objs;R._world=()=>world;R._renderer=()=>renderer;
function updCamera(){const cp=Math.cos(view.pitch),sp=Math.sin(view.pitch);view.ty+=(hT(view.tx,view.tz)*.7-view.ty)*.08;
 camera.position.set(view.tx+Math.sin(view.yaw)*cp*view.dist,view.ty+sp*view.dist,view.tz+Math.cos(view.yaw)*cp*view.dist);camera.lookAt(view.tx,view.ty,view.tz);if(shakeA>.002){const t=ART.timeU.value*46;camera.position.x+=Math.sin(t)*shakeA;camera.position.y+=Math.sin(t*1.31+1)*shakeA*.7;camera.position.z+=Math.cos(t*1.17)*shakeA;shakeA*=.9}
 sun.position.set(view.tx+sunOff[0],sunOff[1],view.tz+sunOff[2]);sun.target.position.set(view.tx,0,view.tz);
 const e=view.dist*.72;const sc=sun.shadow.camera;if(sc.right!==e){sc.left=-e;sc.right=e;sc.top=e;sc.bottom=-e;sc.near=1;sc.far=110;sc.updateProjectionMatrix()}
 scene.fog.near=view.dist+18;scene.fog.far=view.dist+70}
R.screenToWorld=function(sx,sy){ndc.set(sx/W*2-1,-(sy/H)*2+1);ray.setFromCamera(ndc,camera);let h=0,p=null;
 for(let k=0;k<4;k++){gplane.constant=-h;p=ray.ray.intersectPlane(gplane,tmpV);if(!p)break;const nh=Math.max(0,hT(p.x,p.z));if(Math.abs(nh-h)<.01)break;h=nh}gplane.constant=0;return p?{x:p.x,z:p.z}:null};
R.hAt=hT;R.terrH=terrH;R.falls=()=>falls;
R.pickEntity=function(sx,sy){ndc.set(sx/W*2-1,-(sy/H)*2+1);ray.setFromCamera(ndc,camera);
 const hits=ray.intersectObjects([unitRoot,bldRoot,...instMeshes],true);
 for(const h of hits){if(!h.object.visible||h.object.isLine)continue;let o=h.object,vis=true;while(o){if(!o.visible){vis=false;break}o=o.parent}if(!vis)continue;
  const id=h.object.isInstancedMesh?(h.object.userData.ids?h.object.userData.ids[h.instanceId]:0):h.object.userData.id;if(id){const e=I.G.ents.get(id);if(e&&!e.dead&&(!objs.get(id)||objs.get(id).dying===undefined))return e}}
 return null};
R.entY=function(e){const o=objs.get(e.id);return o&&o.g?o.g.position.y:null};
R.airPick=function(sx,sy){let best=null,bd=26;for(const [id,o] of objs){if(o.dying!==undefined||!o.g.visible||!o.g.userData.parts||!o.g.userData.parts.plane)continue;const e=I.G.ents.get(id);if(!e||e.dead)continue;const q=R.project(o.g.position.x,o.g.position.y,o.g.position.z);const d=Math.hypot(q.x-sx,q.y-sy);if(d<bd){bd=d;best=e}}return best};
R.project=function(x,y,z){tmpV.set(x,y,z).project(camera);return{x:(tmpV.x+1)/2*W,y:(1-tmpV.y)/2*H,z:tmpV.z}};
R.frustum=function(){const pts=[];for(const [sx,sy] of[[0,0],[W,0],[W,H],[0,H]]){const p=R.screenToWorld(sx,sy)||{x:view.tx,z:view.tz};pts.push([p.x,p.z])}return pts};
R.setSelection=function(ids){selSet=new Set(ids)};
R.marker=marker;
const gOK=new TH.MeshStandardMaterial({color:0x7fd67f,transparent:true,opacity:.55,depthWrite:false}),gBad=new TH.MeshStandardMaterial({color:0xe0574a,transparent:true,opacity:.55,depthWrite:false});
R.setGhost=function(type,tiles){if(!type){for(const g of ghosts)ghostRoot.remove(g);ghosts=[];ghostKey='';return}
 if(ghostKey!==type){for(const g of ghosts)ghostRoot.remove(g);ghosts=[];ghostKey=type}
 const s=B[type].size;while(ghosts.length<tiles.length){const g=buildModel(type,ME(),null);g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.material=gOK}});ghostRoot.add(g);ghosts.push(g)}
 ghosts.forEach((g,i)=>{const t=tiles[i];g.visible=!!t;if(!t)return;g.position.set(t[0]+s/2,.02+(B[type].coast?0:Math.min(hT(t[0],t[1]),hT(t[0]+s,t[1]+s),hT(t[0]+s,t[1]),hT(t[0],t[1]+s))),t[1]+s/2);const m=t[2]?gOK:gBad;if(g.userData.m!==m){g.userData.m=m;g.traverse(o=>{if(o.isMesh)o.material=m})}})};
let rallyObj=null;
R.setRally=function(r){if(!rallyObj){rallyObj=new TH.Group();rallyObj.add(flag(0,.9));world.add(rallyObj)}rallyObj.visible=!!r;if(r)rallyObj.position.set(r.x/T,hT(r.x/T,r.y/T),r.y/T)};
R._scene=()=>scene;R._lod=v=>{if(v)lodK=v;return lodK};R._pave=()=>[paveData&&paveData.reduce((a,b)=>a+b,0),paveU.value,!!paveTU.value,paveTex&&paveTex.image.width];R.onEvent=onEvent;R.puff=puff;R.me=ME;R.stampDirt=stampDirt;
// resolución dinámica: mantiene ~60 FPS bajando o subiendo la densidad de píxeles según el tiempo real de fotograma
const DR={ema:1/60,t:0,max:0};
function dynRes(dt){if(!renderer||dt<=0||dt>.25)return;DR.ema+=(dt-DR.ema)*.05;DR.t+=dt;if(DR.t<1.5)return;DR.t=0;
 const dpr=root.devicePixelRatio||1,top=quality==='low'?1:quality==='medium'?Math.min(1.5,dpr):Math.min(2,dpr);const pr=renderer.getPixelRatio();let np=pr;
 const tf=fpsCap?1/fpsCap:1/60;if(DR.ema>tf*1.12&&lodK>.35)lodK=Math.max(.35,lodK-.22);if(DR.ema>tf*1.18&&pr>1)np=Math.max(1,pr-.15);else if(DR.ema<tf*.9&&pr<top)np=Math.min(top,pr+.1);else if(DR.ema<tf*.9&&lodK<1)lodK=Math.min(1,lodK+.1);if(np!==pr){renderer.setPixelRatio(np);R.resize()}}
R.render=function(dt,G){frame++;dynRes(dt);ART.timeU.value+=dt;{const tr=tierOf(ME());const pf=k=>{const t=GTX['p'+k];return t&&t.image&&t.image.width?t:null},pm=tr>=8?ART.TE&&ART.TE.tech:tr>=5?pf('asphalt')||ART.TE&&ART.TE.asphalt:tr>=3?pf('cobble')||ART.T.cobble:null;paveU.value=1;paveTU.value=pm||ART.T.dirt}
 view.dist+=(view.tdist-view.dist)*Math.min(1,dt*10);if(G)updLight(G.t);updCamera();if(G&&scene)updWeather(dt,G);
 if(G&&world){
  for(const e of G.list){if(e.dead)continue;if(e.kind==='res'){if(e.chg){e.chg=false;updateRes(e)}continue}
   let o=objs.get(e.id);if(o&&o.dying===undefined&&(o.owner!==e.owner||(e.kind==='unit'&&(o.up!==upOf(e)||o.ck!==charKey(e)||o.ut!==eraOf(e)))||(e.kind==='bld'&&(o.tier!==tierOf(e.owner)||o.ref!==e.ref)&&I.isVisible(e)))){const ageUp=e.kind==='bld'&&o.owner===e.owner;dropObj(o);objs.delete(e.id);o=null;if(ageUp&&!B[e.type].wall)puff(e.x/T,.4+hT(e.x/T,e.y/T),e.y/T,0xd8c8a8,Math.min(12,e.size*3),{spread:e.size*.6})}
   if(!o){o=createObj(e);objs.set(e.id,o);if(e.kind==='bld'&&rubble.length)quitaRuina(e)}o.seen=frame;if(o.dying!==undefined)continue;
   if(e.kind==='unit')updUnitObj(o,e,dt,G);else if(e.kind==='relic')updRelicObj(o,e,G);else updBldObj(o,e,dt,G)}
  syncMem(G);
  for(const [id,o] of objs){if(o.seen!==frame&&o.dying===undefined)o.dying=0;if(o.dying!==undefined){if(animDying(o,dt)){dropObj(o);objs.delete(id)}}}
  if(CHR&&CHR.ok)CHR.frame(view.dist>48);
  if(frame%6===0)natLod();if(falls.length&&frame%5===0){for(let k=0;k<2;k++){const f=falls[Math.floor(Math.random()*falls.length)];if(Math.abs(f[0]-view.tx)<view.dist&&Math.abs(f[2]-view.tz)<view.dist)puff(f[0],f[1]+.05,f[2],0xe8f2f4,1,{spread:.5,vy:.25,life:.9,grow:2.4,size:.9})}}
  drawProj(G);updFx(dt);updFx2(dt);psTick(dt);updHill(G);updPatrol(G);updMetal();updDeco(G);updRoads(G);
  let ch=false;const n=MW*MH;const rv=R.reveal;for(let i=0;i<n;i++){const tgt=rv||G.vis[i]?1:(G.exp[i]?.42:0),c=fogCur[i];if(c!==tgt){const d=tgt-c,s=dt*3.5;fogCur[i]=Math.abs(d)<s?tgt:c+Math.sign(d)*s;ch=true}}if(ch)writeFog();
  const a=flagGeo.attributes.position;for(let i=0;i<a.count;i++){const x=flagBase[i*3];a.setZ(i,Math.sin(x*9-frame*.12)*.05*x*2)}a.needsUpdate=true;
  if(waterMat){waterMat.normalMap.offset.x=(frame*.0004)%1;waterMat.normalMap.offset.y=(frame*.00025)%1}
 }
 // sombras a la mitad de ritmo (ahorra una pasada completa de la escena uno de cada dos fotogramas)
 renderer.shadowMap.needsUpdate=frame%2===0||!!view._moved;
 const bs=bloomStrength();if(bs>0)renderBloom(bs);else renderer.render(scene,camera)};
R.info=()=>renderer.info.render;

// ---------- iconos para la interfaz
const iconCache={};let iconR=null,iconS,iconC;
R.icon=function(key0,tier){let key=key0,bt=0;if(key0[0]==='b'||key0[0]==='u'){try{bt=tier!=null?tier:tierOf(ME())||0}catch(e){}key=key0+'#'+bt}if(iconCache[key])return iconCache[key];
 const i=key0.indexOf(':'),k=key0.slice(0,i),t=key0.slice(i+1);
 if(k==='x'||(k==='t'&&!t.startsWith('u_')))return iconCache[key]=glyph(t);
 if(!iconR){iconR=new TH.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});iconR.setSize(128,128);iconR.outputColorSpace=TH.SRGBColorSpace;iconR.toneMapping=TH.ACESFilmicToneMapping;iconR.toneMappingExposure=1.15;
  iconS=new TH.Scene();iconS.add(new TH.HemisphereLight(0xffffff,0x554433,1.4));const d=new TH.DirectionalLight(0xffffff,2.4);d.position.set(3,5,4);iconS.add(d);iconC=new TH.PerspectiveCamera(26,1,.1,50)}
 let m;
 const upT=k==='t'&&t.startsWith('u_');
 if(upT){m=unitModel(I.TECH[t].up,0,true);m.remove(m.userData.parts.ring)}
 else if(k==='u'){m=unitModel(t,0,false,bt);m.remove(m.userData.parts.ring);if(m.userData.parts.armR)m.userData.parts.armR.rotation.z=.5;if(m.userData.parts.tools)m.userData.parts.tools.axe.visible=true}
 else if(k==='b'){m=buildModel(t,0,null,bt)}
 else if(k==='r'){m=new TH.Group();if(t==='tree'){m.add(P(cylG(.055,.09,.55,6),mat(C.WOOD_D)));m.add(P(pine1G(),mat(0x2f5a34)));m.add(P(pine2G(),mat(0x2f5a34)))}
  else if(t==='berry'){m.add(P(bushG(),mat(0x3f6a33)));for(let i=0;i<7;i++)m.add(P(sphG(.05,0),mat(0xc0263b),Math.cos(i)*.27,.2+(i%3)*.1,Math.sin(i)*.27))}
  else if(t==='fish'||t==='shorefish'){for(let i=0;i<4;i++){const f=P(fishG(),mat(0x7f959c,{metalness:.35,roughness:.4}),Math.cos(i*1.6)*.2,.05*i,Math.sin(i*1.6)*.2,-i*1.6);m.add(f)}}
  else if(t==='relic'){m.add(relicModel())}
  else{const c=t==='gold'?0x8a7a5c:0xb3b0a6;for(let i=0;i<3;i++)m.add(P(rockG(),mat(c),Math.cos(i*2.1)*.2,.05,Math.sin(i*2.1)*.2,i));if(t==='gold')for(let i=0;i<4;i++)m.add(P(nugG(),mat(C.GOLD,{metalness:.75,roughness:.3,emissive:0x3a2800}),Math.cos(i*1.6)*.25,.2,Math.sin(i*1.6)*.25))}}
 iconS.add(m);const box=new TH.Box3().setFromObject(m),sph=box.getBoundingSphere(new TH.Sphere());
 const dist=sph.radius/Math.sin(TH.MathUtils.degToRad(13))*1.02;iconC.position.set(sph.center.x+dist*.62,sph.center.y+dist*.5,sph.center.z+dist*.6);iconC.lookAt(sph.center);
 const prev=fogU.value,pk=winMat.emissiveIntensity;fogU.value=whiteTex;winMat.emissiveIntensity=0;iconR.render(iconS,iconC);fogU.value=prev;winMat.emissiveIntensity=pk;iconS.remove(m);
 if(upT){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.drawImage(iconR.domElement,0,0);g.fillStyle='#b9862b';g.strokeStyle='#1a2a33';g.lineWidth=5;
  g.beginPath();g.moveTo(100,52);g.lineTo(122,80);g.lineTo(108,80);g.lineTo(108,108);g.lineTo(92,108);g.lineTo(92,80);g.lineTo(78,80);g.closePath();g.stroke();g.fill();return iconCache[key]=c.toDataURL('image/png')}
 return iconCache[key]=iconR.domElement.toDataURL('image/png')};
function glyph(t){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.translate(64,64);g.lineCap='round';g.lineJoin='round';
 // 7.0: mejoras por edades: icono de su familia y la edad en números romanos
 const TT=I.TECH&&I.TECH[t];let lvA=null;if(TT&&TT.ico){lvA=TT.age;t=TT.ico}
 const gold='#1a2a33',dark='#f1efe6';g.strokeStyle=gold;g.fillStyle=gold;g.lineWidth=7;const L=(pts,close)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(close)g.closePath()};
 switch(t){
 case'stop':g.beginPath();g.roundRect(-30,-30,60,60,8);g.stroke();break;
 case'f_box':case'f_line':case'f_column':case'f_wedge':case'f_spread':{const pts={f_box:[[-1,-1],[0,-1],[1,-1],[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1]],f_line:[[-2,-.5],[-1,-.5],[0,-.5],[1,-.5],[2,-.5],[-2,.5],[-1,.5],[0,.5],[1,.5],[2,.5]],f_column:[[-.5,-2],[.5,-2],[-.5,-1],[.5,-1],[-.5,0],[.5,0],[-.5,1],[.5,1],[-.5,2],[.5,2]],
  f_wedge:[[0,-1.6],[-.8,-.6],[.8,-.6],[-1.6,.4],[0,.4],[1.6,.4],[-2.4,1.4],[-.8,1.4],[.8,1.4],[2.4,1.4]],f_spread:[[-2,-2],[0,-2],[2,-2],[-2,0],[0,0],[2,0],[-2,2],[0,2],[2,2]]}[t];const sc=t==='f_spread'?14:t==='f_wedge'?13:16;
  for(const [x,y] of pts){g.beginPath();g.arc(x*sc,y*sc+(t==='f_wedge'?0:0),t==='f_spread'?6:7,0,Math.PI*2);g.fill()}L([[0,-48],[-8,-38],[8,-38]],true);g.fill();break}
 case'amove':for(const s of[-1,1]){g.save();g.rotate(s*.78);L([[0,-40],[0,26]]);g.stroke();L([[-12,20],[12,20]]);g.stroke();g.restore()}break;case'patrol':g.beginPath();g.arc(0,0,30,Math.PI*.15,Math.PI*.85);g.stroke();g.beginPath();g.arc(0,0,30,Math.PI*1.15,Math.PI*1.85);g.stroke();L([[-26,-24],[-28,-8],[-14,-12]]);g.stroke();L([[26,24],[28,8],[14,12]]);g.stroke();break;
 case'age1':case'age2':case'age3':case'age4':case'age5':case'age6':case'age7':case'age8':g.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*2/5;g.lineTo(Math.cos(a)*40,Math.sin(a)*40);const b=a+Math.PI/5;g.lineTo(Math.cos(b)*17,Math.sin(b)*17)}g.closePath();g.fill();
  g.fillStyle=dark;g.font='bold 26px Baskerville, Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.fillText(['','II','III','IV','V','VI','VII','VIII','IX'][+t.slice(3)],0,4);break;
 case'explore':g.beginPath();g.arc(0,0,33,0,7);g.stroke();L([[0,-24],[9,0],[0,24],[-9,0]],true);g.fill();g.fillStyle=dark;g.beginPath();g.arc(0,0,4,0,7);g.fill();for(const a of[0,1.5708,3.1416,4.7124]){g.save();g.rotate(a);g.lineWidth=5;L([[0,-33],[0,-42]]);g.stroke();g.restore()}break;
 case'rtb':L([[-40,6],[40,6]]);g.stroke();L([[30,6],[8,-6],[-6,-6],[-14,6]]);g.stroke();L([[-2,6],[-12,24],[-4,24],[10,6]],true);g.fill();L([[-2,-6],[-12,-24],[-4,-24],[10,-6]],true);g.fill();g.lineWidth=5;L([[-30,36],[30,36]]);g.stroke();L([[-38,30],[-30,36],[-38,42]]);g.stroke();break;
 case'para':g.beginPath();g.arc(0,-8,32,Math.PI,0);g.closePath();g.fill();g.lineWidth=3;for(const x of[-30,-10,10,30]){L([[x,-8],[0,30]]);g.stroke()}g.fillStyle=dark;g.beginPath();g.arc(0,30,8,0,7);g.fill();g.fillStyle=gold;g.beginPath();g.arc(0,30,5,0,7);g.fill();break;
 case'at_inf':g.beginPath();g.arc(0,-26,10,0,7);g.fill();L([[0,-14],[0,14]]);g.stroke();L([[-16,-2],[16,-2]]);g.stroke();L([[0,14],[-12,38]]);g.stroke();L([[0,14],[12,38]]);g.stroke();L([[16,-2],[30,-36]]);g.lineWidth=5;g.stroke();break;
 case'at_arc':g.beginPath();g.arc(-6,0,34,-Math.PI/2.3,Math.PI/2.3);g.stroke();L([[8,-31],[8,31]]);g.lineWidth=3;g.stroke();g.lineWidth=6;L([[-36,0],[34,0]]);g.stroke();L([[34,0],[22,-9],[22,9]],true);g.fill();break;
 case'at_cav':g.beginPath();g.roundRect(-38,-4,76,22,5);g.fill();g.beginPath();g.roundRect(-18,-22,34,20,5);g.fill();L([[10,-14],[42,-18]]);g.lineWidth=7;g.stroke();g.fillStyle=dark;for(const x of[-26,-9,9,26]){g.beginPath();g.arc(x,18,7,0,7);g.fill()}break;
 case'at_siege':g.beginPath();g.arc(-14,18,16,0,7);g.stroke();L([[-14,18],[36,-24]]);g.lineWidth=13;g.stroke();g.lineWidth=7;L([[-30,36],[10,36]]);g.stroke();break;
 case'at_air':L([[-42,0],[40,0]]);g.lineWidth=10;g.stroke();L([[4,-2],[-12,-38],[-2,-38],[22,-2]],true);g.fill();L([[4,2],[-12,38],[-2,38],[22,2]],true);g.fill();L([[-36,0],[-44,-14],[-38,-14],[-28,0]],true);g.fill();break;
 case'at_ship':L([[-42,8],[42,8],[30,28],[-34,28]],true);g.fill();g.fillRect(-14,-12,26,20);g.fillRect(-4,-30,6,18);L([[2,-6],[34,-14]]);g.lineWidth=5;g.stroke();break;
 case'at_monk':g.fillRect(-8,-38,16,76);g.fillRect(-30,-16,60,16);break;
 case'del':L([[-26,-26],[26,26]]);g.stroke();L([[26,-26],[-26,26]]);g.stroke();break;
 case'page0':L([[-30,34],[-30,-4],[0,-32],[30,-4],[30,34]],true);g.stroke();L([[-9,34],[-9,12],[9,12],[9,34]]);g.stroke();break;
 case'page2':case'upwall':L([[0,-38],[32,-26],[32,4],[0,38],[-32,4],[-32,-26]],true);g.stroke();if(t==='upwall'){L([[0,-16],[0,18]]);g.stroke();L([[-13,-4],[0,-18],[13,-4]]);g.stroke()}break;
 case'page1':for(const s of[-1,1]){g.save();g.scale(s,1);g.rotate(-.8);L([[0,-40],[0,22]]);g.stroke();L([[-11,18],[11,18]]);g.stroke();L([[0,22],[0,34]]);g.stroke();g.restore()}break;
 case'handcart':g.beginPath();g.roundRect(-34,-22,56,26,4);g.stroke();for(const x of[-20,8]){g.beginPath();g.arc(x,14,12,0,7);g.stroke()}L([[22,-8],[42,-24]]);g.stroke();break;
 case'motor':g.beginPath();g.roundRect(-40,-20,50,30,4);g.stroke();g.beginPath();g.roundRect(10,-8,28,22,4);g.stroke();for(const x of[-24,22]){g.beginPath();g.arc(x,20,11,0,7);g.fill()}break;
 case'wheel':g.beginPath();g.arc(0,0,34,0,7);g.stroke();for(let i=0;i<6;i++){const a=i*Math.PI/3;L([[0,0],[Math.cos(a)*34,Math.sin(a)*34]]);g.stroke()}g.beginPath();g.arc(0,0,8,0,7);g.fill();break;
 case'plow':L([[-36,-24],[10,4]]);g.stroke();L([[4,0],[34,10],[20,30],[-4,16]],true);g.fill();L([[-36,-24],[-40,-10]]);g.stroke();break;
 case'axe':L([[-26,36],[20,-30]]);g.stroke();L([[10,-40],[40,-20],[30,4],[14,-12]],true);g.fill();break;
 case'pick':L([[-24,36],[10,-20]]);g.stroke();g.beginPath();g.moveTo(-26,-24);g.quadraticCurveTo(12,-44,40,-6);g.stroke();break;
 case'forge':L([[-34,30],[34,30],[24,14],[-24,14]],true);g.fill();L([[-8,14],[-12,-2],[16,-2],[10,14]],true);g.fill();L([[-6,-14],[26,-40]]);g.stroke();L([[18,-46],[34,-32]]);g.lineWidth=12;g.stroke();break;
 case'fletch':L([[-34,34],[30,-30]]);g.stroke();L([[30,-30],[14,-30],[30,-14]],true);g.fill();L([[-34,34],[-34,18]]);g.stroke();L([[-34,34],[-18,34]]);g.stroke();L([[-26,26],[-26,12]]);g.stroke();L([[-26,26],[-12,26]]);g.stroke();break;
 case'mail':L([[0,-38],[32,-26],[28,12],[0,38],[-28,12],[-32,-26]],true);g.stroke();g.lineWidth=4;for(let y=-20;y<=20;y+=12)for(let x=-18;x<=18;x+=12){g.beginPath();g.arc(x,y,5,0,7);g.stroke()}break;
 case'masonry':g.lineWidth=5;for(let r=0;r<4;r++)for(let i=-1;i<3;i++){const x=-40+i*28+(r%2?14:0),y=-34+r*17;g.strokeRect(Math.max(-38,x),y,Math.min(26,38-Math.max(-38,x)),15)}break;
 case'barding':g.lineWidth=10;g.beginPath();g.arc(0,-2,28,Math.PI*.15,Math.PI*.85,true);g.stroke();g.beginPath();g.arc(0,-2,28,Math.PI*.15,Math.PI*.85,true);g.lineWidth=3;g.strokeStyle=dark;g.stroke();g.fillStyle=gold;g.fillRect(-32,18,14,14);g.fillRect(18,18,14,14);break;
 case'st0':g.save();g.rotate(.78);L([[0,-40],[0,26]]);g.stroke();L([[-12,20],[12,20]]);g.stroke();g.restore();L([[-36,34],[-10,34]]);g.stroke();L([[-18,26],[-10,34],[-18,42]]);g.stroke();break;
 case'st1':L([[0,-38],[32,-26],[28,12],[0,38],[-28,12],[-32,-26]],true);g.stroke();g.lineWidth=5;L([[-12,4],[0,-10],[12,4]]);g.stroke();L([[0,-10],[0,18]]);g.stroke();break;
 case'st2':g.beginPath();g.moveTo(-10,-40);g.lineTo(-10,36);g.stroke();L([[-10,-40],[30,-28],[-10,-14]],true);g.fill();L([[-30,36],[10,36]]);g.stroke();break;
 case'ungar':L([[-30,34],[-30,-4],[0,-32],[30,-4],[30,34]],true);g.stroke();L([[-4,14],[40,14]]);g.stroke();L([[28,2],[40,14],[28,26]]);g.stroke();break;
 case'bell':g.beginPath();g.moveTo(-26,20);g.quadraticCurveTo(-24,-34,0,-34);g.quadraticCurveTo(24,-34,26,20);g.closePath();g.fill();g.fillRect(-32,20,64,8);g.beginPath();g.arc(0,34,7,0,7);g.fill();break;
 case'unload':L([[-38,10],[38,10],[26,30],[-26,30]],true);g.fill();L([[0,-40],[0,0]]);g.stroke();L([[-12,-12],[0,0],[12,-12]]);g.stroke();break;
 case'buy_food':case'buy_wood':case'buy_stone':case'sell_food':case'sell_wood':case'sell_stone':{const [op,r]=t.split('_'),col={food:'#e07b5f',wood:'#bf8f5c',stone:'#aab2b9'}[r];
  g.fillStyle=col;g.beginPath();if(r==='food'){g.arc(-10,-2,22,0,7)}else if(r==='wood'){g.roundRect(-36,-16,52,30,14)}else{g.moveTo(-34,14);g.lineTo(-24,-18);g.lineTo(4,-22);g.lineTo(14,4);g.lineTo(-6,18)}g.fill();
  g.fillStyle='#e8c45a';g.beginPath();g.arc(24,22,14,0,7);g.fill();g.strokeStyle=op==='buy'?'#8fca7b':'#ea7a63';g.lineWidth=7;
  if(op==='buy'){L([[26,-40],[26,-10]]);g.stroke();L([[14,-22],[26,-10],[38,-22]]);g.stroke()}else{L([[26,-10],[26,-40]]);g.stroke();L([[14,-28],[26,-40],[38,-28]]);g.stroke()}break}
 case'gillnets':g.lineWidth=4;for(let i=-3;i<=3;i++){L([[i*11,-34],[i*11,30]]);g.stroke();L([[-34,i*10],[34,i*10]]);g.stroke()}g.fillStyle='#9fb4bd';g.beginPath();g.ellipse(0,0,20,9,0,0,7);g.fill();break;
 case'fervor':g.beginPath();g.moveTo(0,-40);g.bezierCurveTo(26,-12,22,26,0,36);g.bezierCurveTo(-22,26,-26,-12,0,-40);g.fill();g.fillStyle=dark;g.beginPath();g.moveTo(0,-4);g.bezierCurveTo(12,8,10,26,0,30);g.bezierCurveTo(-10,26,-12,8,0,-4);g.fill();break;
 }
 if(lvA!=null){g.setTransform(1,0,0,1,0,0);g.fillStyle='rgba(16,17,20,.82)';g.beginPath();g.roundRect(70,92,54,32,7);g.fill();g.fillStyle='#f0d493';g.font='bold 22px Baskerville, Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.fillText(['I','II','III','IV','V','VI','VII','VIII','IX'][lvA],97,109)}
 return c.toDataURL()}
root.ImperiaR=R;
})(window);
