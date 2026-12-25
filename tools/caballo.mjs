// Chronosvisor 9.1 — pelaje y arneses del caballo (unidades del modelo: lomo a y≈3,1; cabeza hacia +Z; 2,42 por metro)
import * as THREE from 'three';
import {capa,est,EQ,CIV,ACERO,ACERO2,CUERO,CUERO2,ORO,MALLA,B,C,S,TO,K,mat,HX} from './vestir.mjs';
const nn=1;
export function pelaje(T,base,c){const claro=c.claro;
 // en el juego cada caballo tiene su capa; aquí solo se marca la zona (clase 7: el pelo se tiñe por individuo)
 const col={Main:claro?0xb9b4a8:0x7d4a28,Main_Dark:0x4a2a18,Main_Light:claro?0x9a958c:0x8c5832,Hair:claro?0x8d8576:0x1d1612,Hooves:0x2a2420,Muzzle:claro?0x8a7468:0x2c1c16,Eye_White:0x9a9088,Eye_Black:0x0a0808};
 const tr=[[1,'Torso'],[0,'']];
 const paño=EQ('tela',0xa2a2a2),rib=CIV();
 if(c.gualdrapa){// caballero: el caballo va vestido hasta los corvejones, con cabeza cubierta
  const o=c.gualdrapa==='malla'?est('malla',0x9aa0a6):c.gualdrapa==='escamas'?est('malla',0xb39a5a):paño;
  capa(T,base,{y0:2.1,y1:4.2,z0:-2.05,z1:2.35},p=>.07+Math.max(0,2.9-p.y)*.1,o,{mat:/Main/});
  // vuelo de la tela, alrededor de todo el cuerpo
  const n=30,per=[[2.75,.8],[2.35,1],[1.75,1.1],[1.15,1.18]];const w=p=>{const z=p.z>0,k=Math.max(0,Math.min(.55,(2.3-p.y)*.5));const l=p.x>0?'L':'R';return z?[['Torso3',1-k],['FrontUpperLeg'+l,k]]:[['Torso',1-k],['BackUpperLeg'+l,k]]};
  for(const s of[1,-1]){const ids=per.map(([y,k])=>Array.from({length:n+1},(_,i)=>{const a=i/n*6.28319,q=1+.03*Math.sin(a*11);const p=new THREE.Vector3(Math.sin(a)*.93*k*q,y,-.12+Math.cos(a)*(Math.cos(a)>0?1.72:1.86)*k**.4*q),N=new THREE.Vector3(Math.sin(a)*2,.2,Math.cos(a)).normalize().multiplyScalar(s);return T.vert(p,N,s>0?o:est('tela',0x5a4a34),w(p))}));
   for(let j=0;j+1<per.length;j++)for(let i=0;i<n;i++){const a=ids[j][i],b=ids[j][i+1],e=ids[j+1][i+1],d=ids[j+1][i];s>0?T.t.push([a,d,e],[a,e,b]):T.t.push([a,e,d],[a,b,e])}}
  capa(T,base,{y0:3.4,z0:2.0,z1:3.12},.05,o,{mat:/Main/});
 }else{// manta bajo la silla y pretal
  capa(T,base,{y0:2.05,y1:4,z0:-.95,z1:.62},.05,paño,{mat:/Main/});capa(T,base,{y0:2.05,y1:4,z0:-1.0,z1:-.86},.062,rib,{mat:/Main/,tapa:false});capa(T,base,{y0:2.05,y1:4,z0:.53,z1:.66},.062,rib,{mat:/Main/,tapa:false});capa(T,base,{y0:2.0,y1:2.14,z0:-1,z1:.66},.066,rib,{mat:/Main/,tapa:false});
  capa(T,base,{y0:1.5,y1:4.2,z0:.02,z1:.16},.075,CUERO2,{mat:/Main/,tapa:false});
  capa(T,base,{y0:1.5,y1:3.6,z0:.5,pl:[[0,1,.55,2.98],[0,-1,-.55,-3.12]]},.05,CUERO,{mat:/Main/,tapa:false});
  capa(T,base,{y0:1.5,z1:-.9,pl:[[0,1,-.3,2.86],[0,-1,.3,-3.0]]},.05,CUERO,{mat:/Main/,tapa:false});
 }
 if(c.testera){capa(T,base,{y0:3.55,z0:2.35,pl:[[0,.35,1,4.05]]},.05,ACERO,{mat:/Main/});T.geo(K(.07,.34,8),CIV('pelo'),[['Head',1]],mat(0,4.75,2.72,.35))}
 // silla: asiento, borrenes, faldones y estribos
 const W=[['Torso2',1]];const g=new THREE.CylinderGeometry(.5,.56,1.0,14,1,false,-1.15,2.3).rotateX(Math.PI/2).rotateZ(Math.PI/2+Math.PI/2);
 T.geo(new THREE.SphereGeometry(1,14,8),CUERO,W,mat(0,2.98,-.14,0,0,0,.4,.14,.62));T.geo(B(.62,.34,.1),CUERO2,W,mat(0,3.16,.4,-.35));T.geo(B(.66,.44,.1),CUERO2,W,mat(0,3.18,-.68,.35));for(const y of[[.4,3.33],[-.68,3.4]])T.geo(B(.5,.05,.12),ORO,W,mat(0,y[1]-.0,y[0]+(y[0]>0?-.06:-.075)));
 for(const s of[1,-1]){T.geo(B(.06,.95,.6),CUERO,W,mat(s*.66,2.55,-.08,0,0,s*.12));T.geo(B(.03,.75,.06),CUERO2,W,mat(s*.98,1.95,.16,0,0,s*.03));T.geo(TO(.13,.025,5,12),ACERO2,W,mat(s*.99,1.52,.18,0,.2))}
 if(c.alforjas)for(const s of[1,-1]){T.geo(B(.2,.42,.5),CUERO2,[['Torso',1]],mat(s*.68,2.55,-1.15,0,0,s*.1));T.geo(B(.22,.14,.52),CUERO,[['Torso',1]],mat(s*.69,2.72,-1.15,0,0,s*.1))}
 if(c.petate)T.geo(C(.15,.15,.95,10).rotateZ(Math.PI/2),est('tela',0x7a705a),[['Torso',1]],mat(0,3.28,-1.05));
 // cabezada
 const cb=c.gualdrapa?CUERO2:CUERO;capa(T,base,{z0:2.95,pl:[[0,.45,1,4.72],[0,-.45,-1,-4.82]]},.028,cb,{tapa:false});capa(T,base,{y0:3.7,z0:2.2,pl:[[0,1,.55,5.72],[0,-1,-.55,-5.82]]},.028,cb,{tapa:false});for(const s of[1,-1]){T.geo(B(.02,.06,.62),cb,[['Head',1]],mat(s*.235,3.98,2.93,.62,s*-.1));T.geo(TO(.05,.014,5,10).rotateY(Math.PI/2),ACERO2,[['Head',1]],mat(s*.2,3.72,3.18))}
 for(const t of base){if(t.hid)continue;const m=t.m;const o={c:HX(col[m]??0x7d4a28),f:0,cls:/Main/.test(m)?7:/Hair/.test(m)?5:0};const id=t.a.map(v=>T.vert(v.p.clone(),v.n.clone(),o,v.w));T.t.push(id)}
}
export function riendas(T,man){for(const s of[1,-1]){const c=new THREE.CatmullRomCurve3([new THREE.Vector3(s*.21,3.7,3.16),new THREE.Vector3(s*.42,3.45,2.5),new THREE.Vector3(s*.45,3.5,1.7),new THREE.Vector3(man.x*.5+s*.1,man.y-.02,man.z+.12)]);const g=new THREE.TubeGeometry(c,10,.022,4);T.geo(g,CUERO2,p=>{const k=Math.max(0,Math.min(1,(p.z-man.z)/(3.1-man.z)));return[['Head',k*k],['Neck2',k*(1-k)],['RB',(1-k)]].filter(x=>x[1]>.01)})}}
