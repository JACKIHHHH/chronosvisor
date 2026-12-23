#!/usr/bin/env python3
"""Versión para iPad (app web instalable). Uso: python3 ipad/build_ipad.py [destino]   (por defecto build/ipad)
Copia web/, añade manifiesto, iconos y service worker. El destino se publica en la rama gh-pages, carpeta jugar/."""
import hashlib,json,os,re,shutil,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));O=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else R+'/build/ipad')
if os.path.basename(O) not in('ipad','jugar'):sys.exit('el destino debe llamarse «ipad» o «jugar»')
shutil.rmtree(O,ignore_errors=True);shutil.copytree(R+'/web',O,ignore=shutil.ignore_patterns('.*'))
for f in('pwa.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'):shutil.copy(R+'/ipad/'+f,O)
p=O+'/index.html';h=open(p,encoding='utf8').read()
head='''<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Chronosvisor"><meta name="theme-color" content="#0b0d11">
'''
assert h.count('</head>')==1 and h.count('</body>')==1
# barra de carga: cuenta los guiones que ya han llegado
bar='''<div id="loading">CHRONOSVISOR<i id="ldbar" style="position:absolute;left:50%;top:56%;width:220px;margin-left:-110px;height:3px;border-radius:2px;background:rgba(255,255,255,.12);overflow:hidden"><i style="display:block;height:100%;width:0;background:#d8b46a;transition:width .3s"></i></i></div>
<script>(()=>{const b=document.querySelector('#ldbar i');let n=0;const o=e=>{if(e.target.tagName==='SCRIPT'){n++;b.style.width=Math.min(100,n/__N__*100)+'%'}};document.addEventListener('load',o,true)})()</script>'''.replace('__N__',str(h.count('<script src=')+1))
assert '<div id="loading">CHRONOSVISOR</div>' in h
h=h.replace('<div id="loading">CHRONOSVISOR</div>',bar).replace('</head>',head+'</head>').replace('</body>','<script src="pwa.js"></script>\n</body>');open(p,'w',encoding='utf8').write(h)
L=[]
for d,_,fs in os.walk(O):
    for f in fs:
        q=os.path.join(d,f);b=open(q,'rb').read();L.append([os.path.relpath(q,O).replace(os.sep,'/'),len(b),hashlib.sha1(b).hexdigest()[:10]])
L.sort(key=lambda x:(x[0].startswith('musica/'),x[0]))
V=re.search(r'CHRONOSVISOR ([\d.]+)',h).group(1)+'-'+hashlib.sha1(json.dumps(L).encode()).hexdigest()[:8]
s=open(R+'/ipad/sw.js',encoding='utf8').read().replace('__VER__',V).replace('__LISTA__',json.dumps(L,separators=(',',':')));open(O+'/sw.js','w',encoding='utf8').write(s)
print(V,len(L),'archivos',round(sum(x[1] for x in L)/1e6,1),'MB →',O)
