// Chronosvisor 9.1 — armas y herramientas en metros. Empuñadura en el origen, punta hacia +Z, arriba +Y.
import * as THREE from 'three';
import {est,EQ,CIV,ACERO,ACERO2,HIERRO,CUERO,CUERO2,ORO,MADERA,BLANCO,NEGRO,B,C,S,TO,K,mat} from './vestir.mjs';
const CZ=(a,b,h,s=8)=>C(b,a,h,s).rotateX(-Math.PI/2);// a: atrás, b: delante
const hoja=(pts,e)=>{const s=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)));return new THREE.ExtrudeGeometry(s,{depth:e*.4,bevelEnabled:true,bevelThickness:e*.3,bevelSize:e*.5,bevelSegments:1,curveSegments:6}).translate(0,0,-e*.2)};
// las hojas se dibujan en el plano YZ (x del dibujo = Z, y del dibujo = Y)
const plano=g=>g.rotateY(-Math.PI/2);
const OSC=est('acero',0x2b2d31),OLI=est('acero',0x4d5836),NOG=est('madera',0x5d3a20),AST=est('madera',0x8d6a40);
export const ARMA={
 sword(a){a(CZ(.015,.013,.13),CUERO2,0,0,0);a(S(.024,8,6),ORO,0,0,-.075);a(B(.022,.2,.024),ORO,0,0,.075);a(plano(hoja([[.08,-.027],[.72,-.02],[.83,0],[.72,.02],[.08,.027]],.011)),ACERO);a(B(.014,.012,.56),ACERO2,0,0,.38)},
 greatsword(a){a(CZ(.016,.015,.27),CUERO2,0,0,-.04);a(S(.03,8,6),ORO,0,0,-.19);a(B(.026,.3,.028),ORO,0,0,.11);a(plano(hoja([[.12,-.033],[1.08,-.023],[1.2,0],[1.08,.023],[.12,.033]],.013)),ACERO);a(B(.016,.013,.8),ACERO2,0,0,.55)},
 sabre(a){a(CZ(.014,.014,.12),NEGRO,0,0,0);a(TO(.055,.007,5,14).rotateY(Math.PI/2),ORO,0,-.03,.01);a(plano(hoja([[.07,-.018],[.45,-.03],[.8,.03],[.84,.05],[.72,.035],[.4,.005],[.07,.016]],.009)),ACERO)},
 axe(a){a(CZ(.016,.018,.78),AST,0,0,.2);a(plano(hoja([[.5,.0],[.47,.08],[.42,.17],[.56,.19],[.66,.14],[.62,.06],[.6,0]],.016)),ACERO2);a(B(.034,.05,.09),HIERRO,0,0,.55)},
 battleaxe(a){a(CZ(.018,.02,1.02),AST,0,0,.26);for(const s of[1,-1])a(plano(hoja([[.62,0],[.58,.09],[.5,.2],[.64,.23],[.8,.2],[.74,.09],[.72,0]].map(([x,y])=>[x,y*s]).sort(()=>0),.018)),ACERO);a(B(.036,.06,.13),HIERRO,0,0,.67);a(CZ(.018,.002,.12,6),ACERO2,0,0,.83)},
 pick(a){a(CZ(.017,.019,.8),AST,0,0,.2);a(new THREE.TorusGeometry(.3,.02,5,14,1.9).rotateZ(-.95+Math.PI/2-Math.PI/2).rotateY(Math.PI/2).rotateX(-Math.PI/2+1.57),HIERRO,0,0,.28)},
 hoe(a){a(CZ(.015,.017,1.1),AST,0,0,.26);a(B(.15,.012,.13),HIERRO,0,-.05,.8,-.9);a(B(.02,.05,.03),HIERRO,0,-.015,.79)},
 hammer(a){a(CZ(.015,.017,.4),AST,0,0,.09);a(B(.06,.15,.065),HIERRO,0,0,.29)},
 basket(a){const m=est('madera',0xb08a54);a(C(.17,.12,.16,14,true),m,.0,-.13,.08);a(C(.165,.115,.155,14,true).scale(-1,1,1),m,0,-.13,.08);a(TO(.17,.012,5,16).rotateX(Math.PI/2),AST,0,-.05,.08);a(new THREE.SphereGeometry(.15,10,5,0,6.3,0,1.2),est('tela',0x7a3a3a),0,-.17,.08);a(TO(.15,.01,4,14).rotateY(Math.PI/2),AST,0,-.05,.08)},
 spear(a){a(CZ(.015,.013,2.05),AST,0,0,.28);a(plano(hoja([[1.28,-.012],[1.34,-.038],[1.42,-.03],[1.56,0],[1.42,.03],[1.34,.038],[1.28,.012]],.012)),ACERO);a(CZ(.018,.016,.09),HIERRO,0,0,1.27);a(CZ(.004,.017,.09),HIERRO,0,0,-.78)},
 javelin(a){a(CZ(.013,.012,1.4),AST,0,0,.12);a(plano(hoja([[.8,-.01],[.84,-.028],[.98,0],[.84,.028],[.8,.01]],.01)),ACERO)},
 pike(a){a(CZ(.017,.013,3.0),AST,0,0,.62);a(plano(hoja([[2.1,-.012],[2.17,-.03],[2.36,0],[2.17,.03],[2.1,.012]],.012)),ACERO);a(CZ(.018,.016,.2),HIERRO,0,0,2.03);a(B(.004,.13,.24),EQ('tela',0xffffff),0,-.07,1.86);a(B(.0045,.13,.05),CIV(),0,-.07,1.99)},
 lance(a){a(CZ(.028,.014,2.5),AST,0,0,.72);for(let i=0;i<5;i++)a(TO(.022-i*.0016,.006,4,10),i&1?EQ('tela',0xffffff):CIV(),0,0,.35+i*.32);a(CZ(.075,.024,.12,12),ACERO2,0,0,.13);a(plano(hoja([[1.95,-.01],[2.0,-.03],[2.16,0],[2.0,.03],[1.95,.01]],.012)),ACERO);a(B(.004,.13,.3),EQ('tela',0xffffff),0,-.075,1.75);a(B(.0045,.13,.06),CIV(),0,-.075,1.58)},
 bow(a){// palas en Y, cuerda hacia -Z
  for(const s of[1,-1]){const c=new THREE.CatmullRomCurve3([[0,.05,.0],[0,.25,.035],[0,.45,-.01],[0,.62,-.12],[0,.68,-.13]].map(p=>new THREE.Vector3(p[0],p[1]*s,p[2])));a(new THREE.TubeGeometry(c,10,.013,6),NOG);const l=new THREE.CylinderGeometry(.0028,.0028,.66,4);a(l,BLANCO,0,s*.33,-.128)}a(C(.018,.018,.12,8),CUERO,0,0,0)},
 flecha(a){a(CZ(.0045,.0045,.72,5),BLANCO,0,0,-.08);a(CZ(.012,.001,.05,6),ACERO,0,0,.3);a(B(.003,.04,.08),CIV(),0,0,-.4);a(B(.04,.003,.08),CIV(),0,0,-.4)},
 crossbow(a){a(B(.045,.055,.72),NOG,0,0,.12);const c=new THREE.CatmullRomCurve3([[-.36,.03,.28],[-.2,.03,.4],[0,.03,.44],[.2,.03,.4],[.36,.03,.28]].map(p=>new THREE.Vector3(...p)));a(new THREE.TubeGeometry(c,12,.014,5),HIERRO);for(const s of[1,-1])a(CZ(.003,.003,.42,4),BLANCO,s*.18,.035,.2,0,s*-1.13);a(TO(.05,.007,4,12),HIERRO,0,0,.52);a(CZ(.006,.006,.4,5),BLANCO,0,.036,.25);a(B(.012,.07,.02),HIERRO,0,-.05,-.02,.4)},
 musket(a){a(plano(hoja([[-.42,-.13],[-.4,.0],[-.12,.03],[.5,.02],[.5,-.018],[-.08,-.03],[-.2,-.05]],.034)),NOG);a(CZ(.0135,.012,1.12),OSC,0,.03,.52);for(const z of[.25,.55,.9])a(B(.04,.05,.02),ORO,0,.015,z);a(B(.02,.045,.08),ACERO2,.022,.035,-.02);a(TO(.03,.005,4,10).rotateY(Math.PI/2),ORO,0,-.045,-.04)},
 bayoneta(a){a(CZ(.009,.002,.42,4),ACERO,0,.012,1.28);a(CZ(.018,.018,.07),ACERO2,0,.03,1.06)},
 rifle(a){a(plano(hoja([[-.4,-.12],[-.38,.005],[-.1,.03],[.42,.022],[.42,-.018],[-.06,-.03],[-.18,-.045]],.036)),NOG);a(CZ(.013,.011,.78),OSC,0,.032,.4);a(B(.026,.09,.06),OSC,0,-.055,.1);a(CZ(.007,.007,.08),OSC,.045,.035,-.03,0,1.57);a(B(.008,.028,.01),OSC,0,.055,.76);a(B(.012,.02,.05),OSC,0,.055,.06)},
 mg(a){a(B(.06,.09,.5),OSC,0,.01,.12);a(CZ(.032,.032,.34,10),OSC,0,.02,.5);a(CZ(.014,.012,.26),OSC,0,.02,.76);a(plano(hoja([[-.4,-.1],[-.38,.02],[-.12,.03],[-.12,-.04]],.036)),NOG);a(C(.075,.075,.05,14).rotateZ(Math.PI/2),OLI,-.05,-.05,.12);for(const s of[1,-1])a(CZ(.007,.007,.3),OSC,s*.06,-.09,.72,.95,s*.3)},
 bazooka(a){a(CZ(.055,.055,1.35,12),OLI,0,.07,.12);a(CZ(.055,.075,.07,12),OLI,0,.07,.8);a(CZ(.07,.055,.06,12),OLI,0,.07,-.56);a(B(.03,.1,.05),NOG,0,-.02,0);a(B(.03,.1,.05),NOG,0,-.02,.22);a(B(.1,.13,.006),OSC,-.05,.12,.3)},
 staff(a){a(CZ(.018,.016,1.85),AST,0,0,.26);a(TO(.05,.012,5,14).rotateY(Math.PI/2),ORO,0,.03,1.2);a(S(.022),ORO,0,.03,1.2)},
 cross(a){a(CZ(.014,.014,1.3),AST,0,0,.3);a(B(.022,.022,.32),ORO,0,0,1.05);a(B(.2,.022,.022),ORO,0,0,1.1)},
 medkit(a){a(B(.09,.19,.27),est('cuero',0xe4e0d4),0,-.13,0);a(B(.094,.035,.12),est('cuero',0xb82a24),0,-.13,0);a(B(.094,.12,.035),est('cuero',0xb82a24),0,-.13,0);a(TO(.04,.007,4,10).rotateY(Math.PI/2),CUERO2,0,-.03,0)},
};
// escudos: cara hacia +X del grupo (fuera del antebrazo). Dos campos: color del jugador y de la civilización
const disco=(T,r,o,w,M,n=22)=>T.geo(new THREE.SphereGeometry(1,n,5,0,Math.PI*2,0,.62).rotateZ(-Math.PI/2).translate(-Math.cos(.62),0,0).scale(r*.55,r/Math.sin(.62),r/Math.sin(.62)),o,w,M);
export const ESC={
 redondo(T,w,M,x){disco(T,.33,{...EQ('madera',0xd0d0d0),...x},w,M);const g=new THREE.RingGeometry(.0,.305,8,1,0,Math.PI/2);for(const a of[0,Math.PI])T.geo(g.clone().rotateZ(a).rotateY(Math.PI/2),{...CIV('madera'),...x},w,M.clone().multiply(mat(.047,0,0,0,0,0)));T.geo(TO(.325,.014,5,26).rotateY(Math.PI/2),{...HIERRO,...x},w,M);T.geo(S(.07,12,7),{...ACERO,...x},w,M.clone().multiply(mat(.04,0,0,0,0,0,.8,1,1)));T.geo(C(.32,.32,.012,22).rotateZ(Math.PI/2),{...MADERA,...x},w,M.clone().multiply(mat(-.01,0,0)))},
 cometa(T,w,M,x){const s=new THREE.Shape();s.moveTo(0,.4);s.quadraticCurveTo(.27,.4,.27,.16);s.quadraticCurveTo(.24,-.22,0,-.58);s.quadraticCurveTo(-.24,-.22,-.27,.16);s.quadraticCurveTo(-.27,.4,0,.4);
  const mk=(e,k,dx)=>{const g=new THREE.ExtrudeGeometry(s,{depth:e,bevelEnabled:false,curveSegments:8});g.scale(k,k,1);g.rotateY(Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+dx-Math.pow(p.getZ(i)/.27,2)*.05);g.computeVertexNormals();return g};
  T.geo(mk(.018,1.04,-.006),{...HIERRO,...x},w,M);T.geo(mk(.02,.97,0),{...EQ('madera',0xd8d8d8),...x},w,M);const c={...CIV('madera'),...x};const b1=B(.008,.92,.06),b2=B(.008,.06,.5,);T.geo(b1,c,w,M.clone().multiply(mat(.02,-.1,0)));const p=new THREE.BoxGeometry(.008,.06,.5,1,1,8);const q=p.attributes.position;for(let i=0;i<q.count;i++)q.setX(i,q.getX(i)-Math.pow(q.getZ(i)/.27,2)*.05);T.geo(p,c,w,M.clone().multiply(mat(.02,.12,0)))},
};
