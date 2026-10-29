#!/bin/zsh
# Capturas de las novedades de la 7.0 en la app real: portaaviones con aviones, paracaidistas, avión de transporte. Uso: shot70.sh
cd "$(dirname "$0")/.."
SD="$HOME/Library/Application Support/Imperia"; rm -f "$SD"/shot_70_*.json
pkill -f "build/Chronosvisor.app/Contents/MacOS/Chronosvisor"; sleep 1
JS="setTimeout(function(){try{__imperia.start({map:'islas',size:'small',nAI:1,diff:'easy',civ:'francos',reveal:'all',startAge:6});var I=Imperia,G=__imperia.G,T=32,D=I._dbg;G.ai[1].passive=true;
var tc=G.bl.find(function(b){return b.owner===0&&b.type==='tc'});var w=null,bd=1e9;for(var i=0;i<G.ter.length;i++){if(G.ter[i]!==1)continue;var x=i%I.MW,y=(i/I.MW)|0;if(x<4||y<4||x>I.MW-5||y>I.MH-5)continue;var ok=true;for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++)if(G.ter[I.idx(x+dx,y+dy)]!==1)ok=false;if(!ok)continue;var d=Math.hypot(x-tc.tx,y-tc.ty);if(d<bd){bd=d;w=[x,y]}}
var c=D.mkUnit('carrier',0,(w[0]+.5)*T,(w[1]+.5)*T);G.players[0].res={food:9e3,wood:9e3,gold:9e3,stone:9e3};['bomber','fighter','fighter','fighter'].forEach(function(k){I.exec(0,{c:'queue',id:c.id,k:k})});c.q.forEach(function(q){q.t=q.tot-.05});
var al=D.mkUnit('airlift',0,tc.x+2*T,tc.y-3*T);var ps=[];for(var k=0;k<6;k++){var u=D.mkUnit(k<2?'knight':'militia',0,tc.x+(5+k%3)*T,tc.y+(4+(k/3|0))*T);u.para=G.t+5;u.stunT=G.t+8;ps.push(u)}
function shot(n,cb){var R=__imperia.R;R.render(0.016,G);var url=document.querySelector('canvas').toDataURL('image/jpeg',.9);window.webkit.messageHandlers.store.postMessage({id:9,op:'write',key:'shot_70_'+n,data:url});if(cb)setTimeout(cb,600)}
setTimeout(function(){__imperia.R.centerOn(c.x/T,c.y/T);__imperia.R.view.tdist=10;
 setTimeout(function(){shot('portaaviones',function(){ps.forEach(function(u,k){u.para=G.t-.4+k*.05;u.stunT=G.t+2});__imperia.R.centerOn(tc.x/T+6,tc.y/T+4.5);__imperia.R.view.tdist=11;
  setTimeout(function(){shot('paracaidas',function(){__imperia.R.centerOn(al.x/T,al.y/T);__imperia.R.view.tdist=8;setTimeout(function(){shot('transporte');console.log('CAPTURA ok')},1500)})},700)})},3500)},1500)}catch(e){console.log('FALLO '+e.stack)}},2500);"
(IMPERIA_WINDOWED=1 IMPERIA_EVAL="$JS" nohup build/Chronosvisor.app/Contents/MacOS/Chronosvisor > build/shot70.txt 2>&1 &)
for i in $(seq 1 40); do sleep 1; [ -f "$SD/shot_70_transporte.json" ] && break; done
sleep 1; pkill -f "build/Chronosvisor.app/Contents/MacOS/Chronosvisor"
grep -v deprecated build/shot70.txt | tail -5
for n in portaaviones paracaidas transporte; do python3 -c "
import base64,sys;s=open(sys.argv[1]).read();open(sys.argv[2],'wb').write(base64.b64decode(s.split(',',1)[1]));print('ok',sys.argv[2])" "$SD/shot_70_$n.json" "pruebas/shot70_$n.jpg"; done
