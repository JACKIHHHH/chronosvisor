// Qué cuerpo, equipación y armas lleva cada unidad en cada edad.
// Cuerpos: Quaternius "Ultimate Modular Men" (CC0, proporciones realistas, esqueleto común de 62 huesos).
import {capa,falda,torno,est,EQ,CIV,HX,mat,B,C,S,TO,K,R,TOC,cascos,ACERO,ACERO2,HIERRO,CUERO,CUERO2,ORO,MALLA,LINO,NEGRO,MADERA} from './vestir.mjs';import {ESC} from './armas.mjs';
const F=n=>'../assets_src/modularmen/'+n+'.gltf';
// un único juego de animaciones por esqueleto: así cada cuerpo comparte su textura de animación entre todas sus variantes
const CLIPS={idle:'Idle',idle_gun:'Idle_Gun',idle_sword:'Idle_Sword',walk:'Walk',run:'Run',
 attack:{name:'Sword_Slash',loop:false},shoot:{name:'Gun_Shoot',loop:false},punch:{name:'Punch_Right',loop:false},
 work:'Sword_Slash',gather:'Interact',cast:'Wave',hit:{name:'HitRecieve',loop:false},die:{name:'Death',loop:false}};
const W=n=>'../assets_src/modularwomen/'+n+'.gltf';
const BODY={
 farmer:{file:F('Farmer'),team:['LightBlue']},
 adv:{file:F('Adventurer'),team:['Green']},
 king:{file:F('King'),team:['Blue'],hideMats:['Gold']},
 worker:{file:F('Worker'),team:['Worker_Vest']},
 swat:{file:F('Swat'),team:['Swat_Black']},
 space:{file:F('Spacesuit'),team:['SciFi_Light_Accent']},
 suit:{file:F('Suit'),team:['Tie']},
 casual:{file:F('Casual_2'),team:[]},
 w_med:{file:W('Medieval'),team:['LightBrown']},
 w_adv:{file:W('Adventurer'),team:['Green']},
 w_casual:{file:W('Casual'),team:['Orange']},
 w_worker:{file:W('Worker'),team:['Worker_Vest']},
 w_soldier:{file:W('Soldier'),team:['Swat']},
 w_scifi:{file:W('SciFi'),team:['LightBlue']},
 w_suit:{file:W('Suit'),team:['White']},
};
const OLIVE={LightBrown:'#6b6a44',LightBlue:'#4c4f33',White:'#7a7552'};
const ADV_OLIVE={LightGreen:'#5f5d3c',Brown:'#4a4030',Brown2:'#3a3326',Green:'#6a6a44'};
const W_ADV_OLIVE={LightGreen:'#5f5d3c',Brown_02:'#4a4030',Brown2:'#3a3326'};
const COAT={LightBrown:'#e8e2d0',LightBlue:'#3a3a44',White:'#f0f0f0'};
const ROBE={LightBrown:'#5a3e28',LightBlue:'#4a3222',White:'#6a4a30',Red_Dark:'#4a3222'};
const MEDIC={LightBrown:'#e8e8e4',LightBlue:'#dcdcd8',White:'#f4f4f4',Red_Dark:'#c82828'};
const W_MEDIC={Grey:'#dcdcd8',White:'#f4f4f4',Orange:'#e8e8e4'};
const SWAT_OLIVE={Swat:'#56603c',Swat_Black:'#3a4228'},SWAT_WOOD={Swat:'#3e4a30',Swat_Black:'#2a3322'};
const W_SOLD_OLIVE={Swat:'#56603c',Black:'#2e3322',Grey:'#4a4f3a'};
const W_MED_PEASANT={Metal:'#6a5a44',Metal_Dark:'#4a3e30'};
// piezas: cabeza, torso, manos. Orientación: en T el brazo derecho apunta a -X; al colgar, +X del agarre queda arriba y +Z delante
const H=(kind,extra)=>Object.assign({kind,bone:'Head',at:[0,0,0],fit:.8},extra||{});
const T=(kind,extra)=>Object.assign({kind,bone:'Chest',at:[0,0,0],fit:1.5,fitSeg:'Head',fitAxis:'x'},extra||{});
const ROT={sword:[0,.75,0],greatsword:[0,.9,0],axe:[0,1.15,0],pick:[0,1.15,0],hoe:[0,1.25,0],hammer:[0,1.1,0],spear:[0,1.45,0],pike:[0,1.5,0],staff:[0,1.5,0],cross:[0,1.5,0],wrench:[0,1,0]};
const LROT={bow:[0,0,Math.PI/2]};
const SHIELD=(kind)=>({kind,bone:'LowerArm.L',at:[0,1,0],fit:1.9,rot:[0,0,Math.PI/2]});
const BACK=(kind,extra)=>Object.assign({kind,bone:'Chest',at:[0,.2,-1],fit:.55},extra||{});
const ARMBAND={kind:'armband',bone:'UpperArm.L',at:[0,0,0],fit:1.05};
const M=[];const GSCALE={musket:.85,rifle:.8,smg:.85,mg:.8,sniper:.8,bazooka:.65,atgm:.7,laser:.85,pulse:.75,spear:.8,pike:.85};const GUNS=new Set(['musket','rifle','smg','mg','sniper','bazooka','atgm','laser','pulse']);
const RH=(kind,extra)=>Object.assign({kind,bone:'Wrist.R',rot:ROT[kind],scale:GSCALE[kind]||1},extra||{});
const LH=(kind,extra)=>Object.assign({kind,bone:'Wrist.L',rot:LROT[kind]},extra||{});
function unit(key,body,props,o){const b=BODY[body];M.push(Object.assign({key,file:b.file,team:b.team,hideMats:b.hideMats,clips:CLIPS,fold:'(Index|Middle|Ring|Pinky|Thumb)',height:.78,props,gun:props.some(p=>GUNS.has(p.kind))},o||{}))}

// ================= 9.1: edades 0-5 vestidas a medida (vestir.mjs) =================
// golpes propios: cada clave es una postura; «golpe» acelera hacia ella (la mano pesa)
const G0={RU:[-.35,-.8,.1],RL:[-.05,.15,1],LU:[.35,-.75,.3],LL:[-.25,.05,1]};
const PIE={LT:[.08,-.86,.5],LC:[0,-1,-.12],RT:[-.1,-.9,-.36],RC:[0,-.93,-.4]},FIR={LT:[.08,-.97,.12],LC:[0,-1,-.06],RT:[-.08,-.97,-.1],RC:[0,-1,-.08]};
const FONDO={LT:[.08,-.66,.75],LC:[0,-1,-.02],RT:[-.12,-.84,-.55],RC:[0,-.82,-.56]};
const ESTOCADA=a=>({name:'Idle_Sword',loop:false,dur:.95,arma:a,to:.95,keys:[{t:0,...G0,...FIR,W:[0,.25,1]},{t:.28,RU:[-.45,-.35,-.85],RL:[-.05,.0,1],LU:[.25,-.35,.9],LL:[-.4,.1,.9],...FIR,W:[0,.02,1],giro:-.75,incl:-.08,z:-.04},{t:.42,golpe:1,RU:[-.12,.02,1],RL:[.02,.02,1],LU:[.6,-.7,-.2],LL:[.2,-.4,.8],...FONDO,W:[0,-.03,1],giro:.55,incl:.26,y:-.1,z:.2},{t:.56,RU:[-.14,.0,1],RL:[.02,.02,1],LU:[.6,-.7,-.2],LL:[.2,-.4,.8],...FONDO,W:[0,-.03,1],giro:.5,incl:.24,y:-.1,z:.2},{t:.95,...G0,...FIR,W:[0,.25,1]}]});
const TAJO=(a,d=1.05,loop=false)=>({name:'Idle_Sword',loop,dur:d,arma:a,to:d,keys:[{t:0,RU:[-.35,-.6,.5],RL:[.25,.45,.85],LU:[.35,-.6,.55],LL:[-.45,.25,.85],...FIR,W:[.05,.85,.5]},{t:.38*d,RU:[-.3,.85,.35],RL:[.25,.75,-.6],LU:[.3,.85,.4],LL:[-.35,.7,-.55],...FIR,W:[.1,.35,-1],giro:-.25,incl:-.2,y:.01},{t:.52*d,golpe:1,RU:[-.12,-.3,1],RL:[.18,-.42,.88],LU:[.12,-.3,1],LL:[-.18,-.42,.88],...PIE,W:[0,-.42,1],giro:.12,incl:.5,y:-.07,z:.06},{t:.66*d,RU:[-.12,-.38,1],RL:[.18,-.5,.85],LU:[.12,-.38,1],LL:[-.18,-.5,.85],...PIE,W:[0,-.55,1],giro:.12,incl:.54,y:-.08,z:.06},{t:d,RU:[-.35,-.6,.5],RL:[.25,.45,.85],LU:[.35,-.6,.55],LL:[-.45,.25,.85],...FIR,W:[.05,.85,.5]}]});
const REVES=a=>({name:'Idle_Sword',loop:false,dur:.9,arma:a,to:.9,keys:[{t:0,...G0,...FIR,W:[0,.9,.5]},{t:.3,RU:[-.75,.35,-.35],RL:[.2,.75,-.35],LU:[.3,-.55,.8],LL:[-.5,.15,.8],...FIR,W:[-.35,.75,-.7],giro:-.8,incl:-.1,z:-.03},{t:.45,golpe:1,RU:[.12,-.25,1],RL:[.55,-.35,.75],LU:[.7,-.65,-.2],LL:[.25,-.3,.8],...PIE,W:[.65,-.25,.85],giro:.7,incl:.25,y:-.06,z:.12},{t:.58,RU:[.3,-.4,.85],RL:[.75,-.4,.5],LU:[.7,-.65,-.2],LL:[.25,-.3,.8],...PIE,W:[1,-.3,.3],giro:.85,incl:.26,y:-.06,z:.12},{t:.9,...G0,...FIR,W:[0,.9,.5]}]});
const ARC={LU:[.06,.03,1],LL:[0,.03,1]};
const FLECHA={name:'Idle_Sword',loop:false,dur:1.15,to:1.15,armaL:'bow',keys:[{t:0,LU:[.3,-.75,.55],LL:[-.05,-.2,1],RU:[-.3,-.7,.6],RL:[.45,.1,.9],...FIR,WL:[.25,.95,-.15],giro:-.3},{t:.3,...ARC,RU:[.1,-.12,1],RL:[.3,.05,.95],...PIE,WL:[.12,1,0],giro:-.95},{t:.68,...ARC,RU:[-.75,.05,-.62],RL:[.35,.1,.95],...PIE,WL:[.12,1,0],giro:-1.15,incl:-.05},{t:.74,golpe:1,...ARC,RU:[-.85,.0,-.65],RL:[-.35,.25,.6],...PIE,WL:[.1,1,.12],giro:-1.2,incl:-.06},{t:.86,...ARC,RU:[-.85,-.1,-.65],RL:[-.4,.2,.6],...PIE,WL:[.1,1,.12],giro:-1.15},{t:1.15,LU:[.3,-.75,.55],LL:[-.05,-.2,1],RU:[-.3,-.7,.6],RL:[.45,.1,.9],...FIR,WL:[.25,.95,-.15],giro:-.3}]};
const LANZA_ALTO=a=>({name:'Idle_Sword',arma:a,keys:[{t:0,RU:[-.45,-.85,.12],RL:[-.12,-.05,1],LU:[.3,-.9,.12],LL:[-.12,-.35,.9],W:[0,1,.06]},{t:9,RU:[-.45,-.85,.12],RL:[-.12,-.05,1],LU:[.3,-.9,.12],LL:[-.12,-.35,.9],W:[0,1,.06]}]});
const QUIETO=a=>({name:'Idle_Sword',arma:a,keys:[{t:0,RU:[-.4,-.85,.1],RL:[-.1,.1,1],LU:[.38,-.8,.25],LL:[-.25,0,1],W:[.12,.75,.65]},{t:9,RU:[-.4,-.85,.1],RL:[-.1,.1,1],LU:[.38,-.8,.25],LL:[-.25,0,1],W:[.12,.75,.65]}]});
const QARCO={name:'Idle_Sword',armaL:'bow',keys:[{t:0,LU:[.4,-.9,.12],LL:[.05,-.45,.9],RU:[-.3,-.95,.05],RL:[-.05,-.8,.5],WL:[.35,.85,-.3]},{t:9,LU:[.4,-.9,.12],LL:[.05,-.45,.9],RU:[-.3,-.95,.05],RL:[-.05,-.8,.5],WL:[.35,.85,-.3]}]};
const ANDAR=(a,n='Walk',W=[0,1,.12])=>({name:n,arma:a,keys:[{t:0,RU:[-.42,-.85,.1],RL:[-.1,-.02,1],W},{t:9,RU:[-.42,-.85,.1],RL:[-.1,-.02,1],W}]});
// apuntar con arma larga: culata al hombro, el retroceso empuja el cuerpo y levanta el cañón
const AP={RU:[-.83,-.46,.34],RL:[.5,.47,.7],LU:[-.3,-.33,.9],LL:[-.45,.32,.88],...PIE,giro:-.6,incl:.04};
const DISPARO={name:'Idle_Sword',loop:false,dur:.9,to:.9,arma:'rifle',keys:[{t:0,...AP,W:[0,0,1]},{t:.07,golpe:1,...AP,W:[0,.2,1],z:-.05,incl:-.07},{t:.3,...AP,W:[0,.02,1]},{t:.9,...AP,W:[0,0,1]}]};
const BASE={idle:'Idle',walk:'Walk',run:'Run',hit:{name:'HitRecieve',loop:false},die:{name:'Death',loop:false},cast:'Wave'};
const CLP={
 espada:{...BASE,idle:QUIETO('sword'),attack:REVES('sword')},
 mandoble:{...BASE,idle:QUIETO('greatsword'),attack:TAJO('greatsword')},
 hacha:{...BASE,idle:QUIETO('battleaxe'),attack:TAJO('battleaxe',.95)},
 lanza:{...BASE,idle:LANZA_ALTO('spear'),walk:ANDAR('spear'),run:ANDAR('spear','Run',[0,.75,.65]),attack:ESTOCADA('spear')},
 pica:{...BASE,idle:LANZA_ALTO('pike'),walk:ANDAR('pike'),run:ANDAR('pike','Run',[0,.8,.6]),attack:ESTOCADA('pike')},
 arco:{...BASE,idle:QARCO,attack:FLECHA},
 fuego:{...BASE,idle:'Idle_Gun',idle_gun:'Idle_Gun',attack:DISPARO,shoot:DISPARO},
 baculo:{...BASE,idle:LANZA_ALTO('staff'),walk:ANDAR('staff'),run:ANDAR('staff','Run'),attack:{name:'Sword_Slash',loop:false}},
 aldeano:{...BASE,attack:TAJO('axe',.9),work:TAJO('axe',.95,true),gather:'Interact'},
};
const HOM=F('Casual_2'),MUJ=W('Casual');
// una persona: d = {sexo, ropa, armas, color, piezas, sinPelo}
function gente(key,clips,d,o){M.push(Object.assign({key,file:d.sexo==='w'?MUJ:HOM,team:[],clips:CLP[clips],fold:'(Index|Middle|Ring|Pinky|Thumb)',height:.82,dress:d,props:[],gun:clips==='fuego',tris0:4600,tris1:1300,err0:.004,err1:.05},o||{}))}
const TELA=est('tela',0x8d7a58),PARDO=est('tela',0x6e5438),GRIS=est('tela',0x77705f),CRUDO=est('tela',0xb7a888),NEG=est('tela',0x24232a),BLA=est('tela',0xd9d4c6),OLIVA=est('tela',0x66673f),OLIVA2=est('tela',0x54552f);
const calzas=(o)=>({'legs:LightBlue':o,'legs:Orange':o});
const zap={'feet:Grey':est('cuero',0x4a3322),'feet:Black':est('cuero',0x2a1d14),'feet:Brown_02':est('cuero',0x4a3322),'feet:Brown2':est('cuero',0x3a2818)};
const arma=(k,x)=>Object.assign({k},x||{});
const LAD=[['LowerArmL',.75],['WristL',.25]];
// el escudo cuelga del dorso del antebrazo: cara hacia arriba en la pose en cruz, punta hacia la mano… girado para quedar vertical con el brazo doblado
const ESCM=mat(.5,1.43,.155,0,-Math.PI/2,Math.PI/2).multiply(mat(0,0,0,0,Math.PI,0));
const escudo=(k,x)=>(T)=>ESC[k](T,LAD,ESCM,x);// pegado al antebrazo izquierdo, mirando fuera
const escudos=(T)=>{escudo('cometa',{part:13})(T);escudo('redondo',{part:12})(T)};
const PELO1=R.pelo(est('pelo',0x4a3120));

// ---------- aldeano (herramientas intercambiables: 1 hacha, 2 pico, 3 azada, 4 martillo, 5 cesta, 15 carga)
const UTIL=[arma('axe',{part:1}),arma('pick',{part:2}),arma('hoe',{part:3}),arma('hammer',{part:4}),arma('basket',{part:5,mano:'L'})];
const FARDO=(T)=>{const w=[['Chest',1]],o=est('tela',0xffffff,0,{part:15});T.geo(S(.17,10,7),o,w,mat(0,1.36,-.21,0,0,0,1.05,.85,.8));T.geo(TO(.16,.012,4,14),est('cuero',0x3a281a,0,{part:15}),w,mat(0,1.36,-.21,0,Math.PI/2,0,.9,.95,1))};
gente('villager_0','aldeano',{color:{...calzas(PARDO),...zap},ropa:[TOC.sombrero,PELO1,R.tunica(EQ('tela',0x9c9c9c),{x:.3,y1:.68,ribete:CRUDO}),R.cinto(CUERO),R.vendas(est('tela',0x9a8a68),.4),R.delantal(CRUDO),FARDO],armas:UTIL});
gente('villager_0f','aldeano',{sexo:'w',color:{...calzas(GRIS),...zap},ropa:[(T,b)=>TOC.cofia(T,CRUDO,b),R.pelo(est('pelo',0x5a3420)),R.tunica(EQ('tela',0x9c9c9c),{x:.36,y1:.3,vuelo:.12,ribete:CRUDO}),R.cinto(CUERO,1.04,.14),R.delantal(BLA),FARDO],armas:UTIL});
gente('villager_4','aldeano',{color:{...calzas(PARDO),...zap,'body:LightBrown':BLA},ropa:[TOC.gorra,PELO1,R.tunica(BLA,{x:.5,y1:.99,ribete:0}),(T,b)=>capa(T,b,{y0:1.0,y1:1.48,x:.165},.028,EQ('tela',0x8c8c8c),{de:['body','legs']}),R.cinto(CUERO2),R.botas(CUERO2,.36),FARDO],armas:UTIL});
gente('villager_4f','aldeano',{sexo:'w',color:{...calzas(GRIS),...zap},ropa:[R.pelo(est('pelo',0x6a4426)),R.tunica(EQ('tela',0x8c8c8c),{x:.5,y1:.26,vuelo:.14,ribete:BLA}),R.cinto(CUERO2,1.04,.14),R.delantal(BLA),FARDO],armas:UTIL});
const TOOLS=[RH('axe',{part:1}),RH('pick',{part:2}),RH('hoe',{part:3}),RH('hammer',{part:4}),LH('basket',{part:5}),{kind:'bundle',bone:'Chest',at:[0,-.7,1.1],fitSeg:'Head',scale:.8,part:15}];
unit('villager_6','worker',[...TOOLS]);unit('villager_6f','w_worker',[...TOOLS]);
unit('villager_8','space',[...TOOLS]);unit('villager_8f','w_scifi',[...TOOLS]);
// ---------- espada
gente('militia_0','espada',{sinPelo:1,color:{...calzas(PARDO),...zap},ropa:[cascos('nasal'),(T,b)=>TOC.barba(T,{},b),R.tunica(EQ('tela',0xa0a0a0),{x:.4,y1:.6}),R.brazal(CUERO),R.cinto(CUERO2),R.vendas(est('tela',0x8a7a58),.46),escudos],armas:[arma('sword')]});
gente('militia_1','espada',{sinPelo:1,color:{...calzas(GRIS),...zap},ropa:[cascos('nasal'),(T,b)=>TOC.almofar(T,{},b),R.malla({x:.5,y1:.6}),R.sobreveste(EQ('tela',0xa0a0a0),.68),R.cinto(CUERO2,1.0,.178),R.guantes(CUERO),R.botas(CUERO2,.44),escudos],armas:[arma('sword')]});
gente('militia_2','mandoble',{sinPelo:1,piezas:{legs:['King',/Legs/],feet:['King',/Feet/]},color:{'legs:DarkBrown':MALLA},ropa:[cascos('great'),(T,b)=>TOC.almofar(T,{},b),R.malla({x:.56,y1:.62}),R.sobreveste(EQ('tela',0xa6a6a6),.44,{cruz:1}),R.hombreras(ACERO),R.brazal(ACERO),R.guantes(ACERO2),R.cinto(CUERO2,1.0,.182)],armas:[arma('greatsword')]});
gente('militia_3','espada',{sinPelo:1,color:{...calzas(est('tela',0x8d2f2a)),...zap},ropa:[TOC.morion,PELO1,(T,b)=>TOC.barba(T,{},b),R.tunica(EQ('tela',0x9c9c9c),{x:.52,y1:.99,ribete:0}),R.bombacho(EQ('tela',0x8c8c8c)),R.peto(),R.hombreras(ACERO,.075),R.guantes(CUERO),R.banda(CUERO,1,.035,.055),escudo('redondo')],armas:[arma('sword')]});
gente('militia_4','fuego',{color:{...calzas(BLA),...zap},ropa:[TOC.chaco,PELO1,R.casaca(EQ('tela',0xa0a0a0),{pecho:BLA}),R.banda(BLA,1),R.banda(BLA,-1,.045,.034),R.botas(NEGRO,.5),R.cinto(BLA,1.0,.168),R.mochila(est('cuero',0x4a3626))],armas:[arma('musket'),arma('bayoneta')]});
const soldado=(toc,w,x)=>({color:{...calzas(OLIVA2),...zap},ropa:[toc,PELO1,R.tunica(OLIVA,{x:.54,y1:.78,ribete:0,vuelo:.03}),R.banda(CUERO,1,.03,.026),R.cinto(CUERO2,1.0,.166),R.cartuchera(CUERO),R.vendas(est('tela',0x7c7850),.48),R.mochila(),(T,b)=>capa(T,b,{x0:.23,x1:.31,y0:1.2},.03,EQ('tela',0xffffff),{de:['body'],tapa:false})],armas:[arma(w)],...x});
gente('militia_5','fuego',soldado(TOC.brodie,'rifle'));gente('militia_5f','fuego',soldado(TOC.brodie,'rifle',{sexo:'w'}));
unit('militia_6','swat',[H('helm_m1'),RH('smg'),ARMBAND],{recolor:SWAT_WOOD,team:[]});unit('militia_6f','w_soldier',[H('helm_m1'),RH('smg'),ARMBAND],{recolor:W_SOLD_OLIVE,team:[]});
unit('militia_7','swat',[RH('smg')]);unit('militia_7f','w_soldier',[H('helm_mod'),RH('smg')]);
unit('militia_8','space',[RH('laser'),BACK('jetpack')]);unit('militia_8f','w_scifi',[H('helm_future'),RH('laser'),BACK('jetpack')]);
// ---------- lanceros y antitanque
gente('spear_0','lanza',{color:{...calzas(PARDO),...zap},sinPelo:1,ropa:[cascos('kettle'),R.tunica(EQ('tela',0x9c9c9c),{x:.34,y1:.66}),R.cinto(CUERO),R.vendas(est('tela',0x9a8a68),.42),escudo('redondo')],armas:[arma('spear')]});
gente('spear_1','lanza',{color:{...calzas(GRIS),...zap},sinPelo:1,ropa:[cascos('kettle'),(T,b)=>TOC.almofar(T,{},b),R.tunica(est('tela',0xb3a079),{x:.5,y1:.62,d:.024,ribete:CUERO}),R.sobreveste(EQ('tela',0xa0a0a0),.7,{d:.036}),R.cinto(CUERO2,1.0,.186),R.botas(CUERO2,.4),escudos],armas:[arma('spear')]});
gente('spear_2','pica',{color:{...calzas(GRIS),...zap},sinPelo:1,ropa:[cascos('sallet'),(T,b)=>TOC.almofar(T,{},b),R.malla({x:.5,y1:.6}),R.sobreveste(EQ('tela',0xa0a0a0),.72),R.hombreras(ACERO,.075),R.brazal(ACERO),R.cinto(CUERO2,1.0,.18),R.botas(CUERO2,.48)],armas:[arma('pike')]});
gente('spear_3','pica',{sinPelo:1,color:{...calzas(est('tela',0xb9a86a)),...zap},ropa:[TOC.morion,PELO1,R.tunica(EQ('tela',0x9c9c9c),{x:.52,y1:.99,ribete:0}),R.bombacho(EQ('tela',0x8c8c8c)),R.peto(),R.guantes(CUERO)],armas:[arma('pike')]});
gente('spear_4','fuego',{color:{...calzas(BLA),...zap},ropa:[TOC.tricornio,R.pelo(est('pelo',0xcfc8b8)),R.casaca(EQ('tela',0xa0a0a0),{pecho:BLA}),R.banda(BLA,1),R.botas(NEGRO,.5),R.cinto(BLA,1.0,.168)],armas:[arma('musket'),arma('bayoneta')]});
gente('spear_5','fuego',soldado(TOC.m1,'bazooka'));
unit('spear_6','swat',[H('helm_m1'),RH('atgm'),ARMBAND],{recolor:SWAT_OLIVE,team:[]});
unit('spear_7','swat',[RH('atgm')]);unit('spear_7f','w_soldier',[H('helm_mod'),RH('atgm')]);
unit('spear_8','space',[RH('pulse')]);unit('spear_8f','w_scifi',[H('helm_future'),RH('pulse')]);
// ---------- tiradores
gente('archer_0','arco',{color:{...calzas(GRIS),...zap},ropa:[(T,b)=>TOC.capucha(T,null,b),PELO1,R.tunica(est('tela',0x6d6a45),{x:.36,y1:.68}),R.brazal(CUERO),R.cinto(CUERO2),R.botas(CUERO,.4),R.carcaj()],armas:[arma('bow',{mano:'L'})]});
gente('archer_0f','arco',{sexo:'w',color:{...calzas(GRIS),...zap},ropa:[R.pelo(est('pelo',0x7a4a26)),(T,b)=>{const o=EQ('tela',0x8c8c8c);torno(T,[[1.62,1.33],[1.45,1.42],[1.0,1.49],[.72,1.535]],o,{z:.045,sx:.155,sz:.12,w:[['Chest',1]],n:18})},R.tunica(est('tela',0x6d6a45),{x:.36,y1:.6}),R.brazal(CUERO),R.cinto(CUERO2,1.04,.14),R.carcaj()],armas:[arma('bow',{mano:'L'})]});
gente('archer_2','fuego',{sinPelo:1,color:{...calzas(PARDO),...zap},ropa:[cascos('kettle'),(T,b)=>TOC.almofar(T,{},b),R.tunica(est('tela',0xa8946c),{x:.5,y1:.66,d:.024,ribete:CUERO}),R.sobreveste(EQ('tela',0xa0a0a0),.74,{d:.036}),R.cinto(CUERO2,1.0,.186),R.botas(CUERO2,.4),R.carcaj()],armas:[arma('crossbow')]});
gente('archer_2f','fuego',{sexo:'w',sinPelo:1,color:{...calzas(PARDO),...zap},ropa:[cascos('kettle'),(T,b)=>TOC.almofar(T,{},b),R.tunica(est('tela',0xa8946c),{x:.5,y1:.6,d:.024,ribete:CUERO}),R.sobreveste(EQ('tela',0xa0a0a0),.72,{d:.036}),R.cinto(CUERO2,1.04,.176),R.carcaj()],armas:[arma('crossbow')]});
gente('archer_3','fuego',{sinPelo:1,color:{...calzas(est('tela',0x5a4a3a)),...zap},ropa:[TOC.morion,PELO1,(T,b)=>TOC.barba(T,{},b),R.tunica(EQ('tela',0x9c9c9c),{x:.54,y1:.82,vuelo:.03}),R.bombacho(EQ('tela',0x7c7c7c)),R.banda(CUERO,1,.04,.03),(T)=>{for(let i=0;i<7;i++){const k=i/6;T.geo(C(.013,.013,.06,7),est('madera',0x8d6a40),[[k>.5?'Chest':'Torso',1]],mat(-.12+k*.24,1.08+k*.3,.2-Math.abs(k-.5)*.07))}},R.cinto(CUERO2)],armas:[arma('musket')]});
gente('archer_4','fuego',{color:{...calzas(EQ('tela',0x5c5c5c)),...zap},ropa:[TOC.bicornio,R.pelo(est('pelo',0x3a2414)),R.casaca(EQ('tela',0x7c7c7c),{y1:.72}),R.banda(NEGRO,1),R.botas(NEGRO,.56),R.cinto(NEGRO,1.0,.168),R.cartuchera(NEGRO)],armas:[arma('rifle')]});
gente('archer_5','fuego',soldado(TOC.brodie,'mg'));gente('archer_5f','fuego',soldado(TOC.brodie,'mg',{sexo:'w'}));
unit('archer_6','swat',[H('helm_m1'),RH('mg'),ARMBAND],{recolor:SWAT_OLIVE,team:[]});
unit('archer_7','swat',[H('beret'),RH('sniper')]);unit('archer_7f','w_soldier',[H('beret'),RH('sniper')]);
unit('archer_8','space',[RH('laser')]);unit('archer_8f','w_scifi',[H('helm_future'),RH('laser')]);
// ---------- monjes y sucesores
gente('monk_0','baculo',{sinPelo:1,color:{...calzas(PARDO),...zap},ropa:[(T,b)=>TOC.capucha(T,est('tela',0x5a4026),b),(T,b)=>TOC.barba(T,{c:HX(0x8a8074)},b),R.habito(),(T)=>{falda(T,[[1.5,.175,.15],[1.2,.18,.165],[.7,.215,.2]],EQ('tela',0xb0b0b0),{n:3,a0:-.05,a1:.05,rib:CIV()});T.geo(TO(.1,.006,4,18),ORO,[['Chest',1]],mat(0,1.4,.13,-.5));T.geo(B(.012,.09,.01),ORO,[['Torso',1]],mat(0,1.27,.205));T.geo(B(.05,.012,.01),ORO,[['Torso',1]],mat(0,1.285,.205))}],armas:[arma('staff')]});
unit('monk_3','suit',[RH('cross'),ARMBAND]);
unit('monk_5','casual',[H('cap'),LH('medkit'),ARMBAND],{recolor:MEDIC,team:[]});unit('monk_5f','w_casual',[H('cap'),LH('medkit'),ARMBAND],{recolor:W_MEDIC,team:[]});
unit('monk_7','suit',[LH('tablet'),ARMBAND]);unit('monk_7f','w_suit',[LH('tablet'),ARMBAND]);
unit('monk_8','space',[LH('tablet')]);unit('monk_8f','w_scifi',[LH('tablet')]);
// ---------- unidades únicas (castillos)
gente('almogavar_0','lanza',{color:{...calzas(PARDO),...zap},ropa:[(T,b)=>TOC.cofia(T,CUERO,b),PELO1,(T,b)=>TOC.barba(T,{},b),R.tunica(EQ('tela',0x9c9c9c),{x:.24,y1:.7}),(T,b)=>capa(T,b,{y0:1.02,y1:1.5,x:.19},.036,est('pelo',0x7c6444),{de:['body','legs']}),R.banda(CUERO,1,.04,.05),R.cinto(CUERO2,1.0,.17),R.vendas(CUERO,.46),escudo('redondo')],armas:[arma('javelin')]},{clips:{...CLP.lanza}});
gente('axeman_0','hacha',{sinPelo:1,color:{...calzas(GRIS),...zap},ropa:[TOC.nasal,(T,b)=>TOC.barba(T,{c:HX(0x8a5a26)},b),R.malla({x:.4,y1:.72}),R.tunica(EQ('tela',0x9c9c9c),{x:.2,y1:.64,d:.026}),R.capa2(est('tela',0x5a4632),.6),R.brazal(CUERO),R.cinto(CUERO2,1.0,.172),R.vendas(est('tela',0x8a7a58),.46)],armas:[arma('battleaxe')]});
gente('longbow_0','arco',{color:{...calzas(est('tela',0x5a4a3a)),...zap},ropa:[(T,b)=>TOC.capucha(T,null,b),PELO1,R.tunica(est('tela',0xa8946c),{x:.4,y1:.66,d:.022}),R.brazal(CUERO),R.cinto(CUERO2,1.0,.16),R.botas(CUERO,.42),R.carcaj()],armas:[arma('bow',{mano:'L',s:1.3})]});
gente('longbow_0f','arco',{sexo:'w',color:{...calzas(GRIS),...zap},ropa:[R.pelo(est('pelo',0x9a6a36)),R.tunica(EQ('tela',0x8c8c8c),{x:.4,y1:.56}),R.brazal(CUERO),R.cinto(CUERO2,1.04,.14),R.carcaj()],armas:[arma('bow',{mano:'L',s:1.3})]});
gente('tknight_0','mandoble',{sinPelo:1,piezas:{legs:['King',/Legs/],feet:['King',/Feet/]},color:{'legs:DarkBrown':MALLA},ropa:[TOC.great,(T,b)=>TOC.almofar(T,{},b),R.malla({x:.56,y1:.6}),R.sobreveste(est('tela',0xded9cb),.4,{cruz:1}),R.hombreras(ACERO),R.brazal(ACERO),R.guantes(ACERO2),R.cinto(CUERO2,1.0,.182),R.capa2(EQ('tela',0xa6a6a6),.36)],armas:[arma('greatsword')]});

// ---------- caballería (edades 0-4): caballo animado + jinete sentado soldado al lomo
const A=n=>'../assets_src/animals/'+n+'.gltf';
const HCLIPS={idle:'Idle',walk:'Walk',run:'Gallop',attack:{name:'Idle',loop:false,to:.95},die:{name:'Death',loop:false},gather:'Eating'};
const SIT_=[['UpperLeg.L','LowerLeg.L',[.5,-.3,.8]],['LowerLeg.L','Foot.L',[.15,-1,-.15]],['UpperLeg.R','LowerLeg.R',[-.5,-.3,.8]],['LowerLeg.R','Foot.R',[-.15,-1,-.15]],
 ['UpperArm.R','LowerArm.R',[-.3,-.75,.55]],['LowerArm.R','Wrist.R',[-.05,-.25,1]],['UpperArm.L','LowerArm.L',[.3,-.75,.55]],['LowerArm.L','Wrist.L',[.05,-.25,1]]];
const RHEAD_=(kind,sc)=>({kind,bone:'Head',off:[0,.035,0],scale:sc||.068});
function cav(key,claro,armaK,jin,o){M.push(Object.assign({key,file:A(claro?'Horse_White':'Horse'),team:[],clips:HCLIPS,height:1.12,tris0:7000,tris1:2000,err0:.0035,err1:.045,props:[],caballo:Object.assign({claro,arma:armaK,jinete:jin},o||{})}))}
const J=(ropa,armas,x)=>Object.assign({sinPelo:1,color:{...calzas(GRIS),...zap},ropa,armas},x||{});
const ARM={piezas:{legs:['King',/Legs/],feet:['King',/Feet/]},color:{'legs:DarkBrown':MALLA}};
cav('scout_0',0,'spear',J([cascos('kettle'),R.tunica(EQ('tela',0x9c9c9c),{x:.36,y1:.68}),R.cinto(CUERO2),R.botas(CUERO,.46),R.capa2(est('tela',0x6e5438),.75)],[arma('javelin')]),{petate:1});
cav('scout_3',1,'sabre',J([TOC.chaco,PELO1,R.casaca(EQ('tela',0xa0a0a0),{pecho:BLA,y1:.8}),R.banda(BLA,1),R.cinto(BLA,1.0,.168),R.botas(NEGRO,.56)],[arma('sabre')],{color:{...calzas(BLA),...zap}}),{petate:1});
cav('scout_4',0,'gun',J([TOC.bicornio,PELO1,R.casaca(EQ('tela',0x8c8c8c),{y1:.8}),R.banda(NEGRO,1),R.cinto(NEGRO,1.0,.168),R.botas(NEGRO,.56)],[arma('rifle')],{color:{...calzas(BLA),...zap}}),{petate:1,alforjas:1});
cav('knight_0',0,'lance',J([cascos('nasal'),(T,b)=>TOC.almofar(T,{},b),R.malla({x:.52,y1:.62}),R.sobreveste(EQ('tela',0xa0a0a0),.7),R.guantes(CUERO),R.cinto(CUERO2,1.0,.178),R.botas(CUERO2,.46),escudo('cometa')],[arma('lance')]));
cav('knight_1',0,'lance',J([cascos('great'),(T,b)=>TOC.almofar(T,{},b),R.malla({x:.56,y1:.62}),R.sobreveste(EQ('tela',0xa6a6a6),.62,{cruz:1}),R.hombreras(ACERO),R.guantes(ACERO2),R.cinto(CUERO2,1.0,.182),escudo('cometa')],[arma('lance')],ARM),{gualdrapa:'tela'});
cav('knight_2',1,'lance',J([cascos('great'),(T,b)=>TOC.almofar(T,{},b),R.malla({x:.56,y1:.62}),R.peto(),R.hombreras(ACERO,.095),R.brazal(ACERO),R.guantes(ACERO2),R.capa2(EQ('tela',0xa6a6a6),.7),escudo('cometa')],[arma('lance')],ARM),{gualdrapa:'tela',testera:1});
cav('knight_3',0,'sabre',J([TOC.morion,PELO1,(T,b)=>TOC.barba(T,{},b),R.tunica(EQ('tela',0x9c9c9c),{x:.54,y1:.8,ribete:0}),R.bombacho(EQ('tela',0x8c8c8c)),R.peto(),R.hombreras(ACERO,.08),R.guantes(CUERO),R.botas(CUERO2,.56)],[arma('sword')]),{petate:1});
cav('knight_4',1,'sabre',J([TOC.tricornio,R.pelo(est('pelo',0xcfc8b8)),R.casaca(EQ('tela',0xa0a0a0),{y1:.8}),R.peto(ACERO),R.cinto(BLA,1.0,.19),R.botas(NEGRO,.58)],[arma('sabre')],{sinPelo:0,color:{...calzas(BLA),...zap}}),{petate:1});
cav('cataphract_0',0,'lance',J([(T)=>TOC.biz(T,{}),(T,b)=>TOC.almofar(T,{},b),R.malla({x:.56,y1:.6}),R.peto(est('malla',0xb39a5a)),R.hombreras(ORO,.085),R.brazal(ACERO),R.guantes(ACERO2)],[arma('lance')],ARM),{gualdrapa:'escamas',testera:1});

// ---------- era IX: mech de asalto (Quaternius Animated Mech, CC0)
M.push({key:'knight_8',file:'../assets_src/mech/George.gltf',team:['Main'],clips:{idle:'Idle',walk:'Walk',run:'Run',shoot:{name:'Shoot',loop:false},attack:{name:'Punch',loop:false},die:{name:'Death',loop:false}},
 height:1.3,gun:true,fold:'(Pinky|Ring|Index|Thumb|Palm)',tris0:3600,tris1:1100,props:[]});

const cfg={out:'../web/chars_data.js',fps:15,models:M};
export default cfg;
