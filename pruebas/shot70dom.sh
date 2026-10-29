#!/bin/zsh
# Comprueba en la app real la interfaz de la 7.0 (botones y paneles) y saca captura de paracaidistas. Uso: shot70dom.sh
cd "$(dirname "$0")/.."
SD="$HOME/Library/Application Support/Imperia"; rm -f "$SD"/shot_70_para2.json
pkill -f "build/Chronosvisor.app/Contents/MacOS/Chronosvisor"; sleep 1
JS="setTimeout(function(){try{__imperia.start({map:'arabia',size:'small',nAI:1,diff:'easy',civ:'francos',reveal:'all',startAge:6});var I=Imperia,G=__imperia.G,T=32,D=I._dbg;G.ai[1].passive=true;
var tc=G.bl.find(function(b){return b.owner===0&&b.type==='tc'});var af=null;for(var r=6;r<20&&!af;r++)for(var a=0;a<16&&!af;a++){var x=Math.round(tc.tx+Math.cos(a*.39)*r),y=Math.round(tc.ty+Math.sin(a*.39)*r);if(I.canPlace('airfield',x,y,0))af=D.mkBld('airfield',0,x,y,true)}
var fs=[];for(var k=0;k<3;k++)fs.push(D.mkUnit(k?'fighter':'bomber',0,tc.x+(k-1)*T,tc.y-4*T));var ps=[];['knight','knight','archer','archer','mangonel','militia','militia','militia'].forEach(function(t,i){ps.push(D.mkUnit(t,0,tc.x+(i-4)*T*.8,tc.y+5*T))});
var lab=function(){return Array.from(document.querySelectorAll('#cmds button')).map(function(b){return b.getAttribute('aria-label')}).join(' | ')};
setTimeout(function(){__imperia.setSel(fs.map(function(u){return u.id}));setTimeout(function(){console.log('AVIONES: '+lab());console.log('BARRA: '+Array.from(document.querySelectorAll('#armyTypes .at')).map(function(b){return b.title.split(':')[0]+'='+b.textContent}).join(', ')+' oculta='+document.getElementById('armyTypes').hidden);
 var sm=G.bl.find(function(b){return b.owner===0&&b.type==='smith'});__imperia.setSel([sm.id]);setTimeout(function(){console.log('FABRICA: '+lab());
  var tk=G.bl.find(function(b){return b.owner===0&&b.type==='store'});__imperia.setSel(tk?[tk.id]:[]);setTimeout(function(){console.log('ALMACEN: '+lab());
   ps.forEach(function(u,k){u.para=G.t-.3+k*.08;u.stunT=G.t+2.5});__imperia.setSel([]);__imperia.R.centerOn(tc.x/T,tc.y/T+5);__imperia.R.view.tdist=10;setTimeout(function(){__imperia.R.render(0.016,G);var url=document.querySelector('canvas').toDataURL('image/jpeg',.9);window.webkit.messageHandlers.store.postMessage({id:9,op:'write',key:'shot_70_para2',data:url});console.log('FIN')},500)},800)},800)},800)},2500);
}catch(e){console.log('FALLO '+e.stack)}},2500);"
(IMPERIA_WINDOWED=1 IMPERIA_EVAL="$JS" nohup build/Chronosvisor.app/Contents/MacOS/Chronosvisor > build/shot70dom.txt 2>&1 &)
for i in $(seq 1 30); do sleep 1; grep -q "FIN\|FALLO" build/shot70dom.txt && break; done
sleep 1; pkill -f "build/Chronosvisor.app/Contents/MacOS/Chronosvisor"
grep -v "deprecated\|three" build/shot70dom.txt | tail -8
python3 -c "
import base64,sys;s=open(sys.argv[1]).read();open(sys.argv[2],'wb').write(base64.b64decode(s.split(',',1)[1]))" "$SD/shot_70_para2.json" pruebas/shot70_paracaidas.jpg && echo ok
