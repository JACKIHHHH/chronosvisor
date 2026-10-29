#!/bin/zsh
# FPS de la app real en los mapas grandes de la 7.0. Uso: perf70.sh [mapa] [tamaño] [jugadores]
cd "$(dirname "$0")/.."
MAP="${1:-continental}"; SZ="${2:-giant}"; NP="${3:-8}"
pkill -f "build/Chronosvisor.app/Contents/MacOS/Chronosvisor"; sleep 1
JS="setTimeout(function(){try{var pl=[];__imperia.start({map:'$MAP',size:'$SZ',nAI:$NP-1,diff:'normal',civ:'francos'});var t0=performance.now();
setTimeout(function(){var G=__imperia.G,R=__imperia.R,I=Imperia,cv=document.querySelector('canvas'),gl=cv.getContext('webgl2')||cv.getContext('webgl'),px=new Uint8Array(4);R.centerOn(G.bases[0].cx,G.bases[0].cy);
 var s=performance.now();for(var k=0;k<60;k++){R.render(0.016,G);if(gl)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}var rt=(performance.now()-s)/60;
 s=performance.now();for(var k=0;k<150;k++)I.update(1/15);var st=(performance.now()-s)/150;
 console.log('FPS $MAP $SZ $NP: render '+rt.toFixed(1)+' ms/fotograma (~'+(1000/rt).toFixed(0)+' fps) · simulación '+st.toFixed(2)+' ms/paso · mapa '+I.MW+'x'+I.MH+' · resolución '+cv.width+'x'+cv.height)},6000)}catch(e){console.log('FALLO '+e.stack)}},2500);"
(IMPERIA_WINDOWED=1 IMPERIA_EVAL="$JS" nohup build/Chronosvisor.app/Contents/MacOS/Chronosvisor > build/perf70.txt 2>&1 &)
for i in $(seq 1 40); do sleep 1; grep -q "FPS\|FALLO" build/perf70.txt && break; done
pkill -f "build/Chronosvisor.app/Contents/MacOS/Chronosvisor"; grep "FPS\|FALLO\|rror" build/perf70.txt | grep -v deprecated | tail -3
