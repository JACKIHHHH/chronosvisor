// Chronosvisor — idioma de la interfaz (8.1). El juego está escrito en español; en inglés, un observador traduce los textos según aparecen en la página.
// Diccionario en idioma_en.js: una entrada por línea, «español|inglés»; {} es un hueco (nombre, número) que se traduce aparte si está en el diccionario.
(function(root){'use strict';
const L={lang:'es',miss:null,on:false};let D=null,LO=null,PA=null;const cache=new Map();
function load(){if(D)return;D=new Map();LO=new Map();PA=[];for(const l of (root.CHRONO_EN||'').split('\n')){const i=l.indexOf('|');if(i<1)continue;const a=l.slice(0,i),b=l.slice(i+1);if(a.includes('{}')){const src=a.split('{}').map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));PA.push([new RegExp('^'+src.join('(.+?)')+'$'),b,a.replace(/\{\}/g,'').length])}else{D.set(a,b);LO.set(a.toLowerCase(),b)}}PA.sort((x,y)=>y[2]-x[2])}
const letters=/[a-záéíóúñ]/i,low=(s,o)=>/^[a-záéíóúñ]/.test(o)&&/^[A-Z][a-z]/.test(s)?s[0].toLowerCase()+s.slice(1):s;
function one(s){let r=D.get(s);if(r!=null)return r;r=LO.get(s.toLowerCase());if(r!=null)return low(r,s);
 for(const [re,b] of PA){const m=re.exec(s);if(m&&!m.slice(1).some(c=>/[a-záéíóúñ0-9)%]{2}[.!?] [A-ZÁÉÍÓÚÑ¡¿+]/.test(c))){let k=1;return b.replace(/\{(\d?)\}/g,(_,n)=>{const c=m[n?+n:k++];return c==null?'':tr(c,1)})}}return null}
function tr(t,inner){if(!letters.test(t))return t;const c=cache.get(t);if(c!=null)return c;const a=/^\s*/.exec(t)[0],z=/\s*$/.exec(t)[0],s=t.slice(a.length,t.length-z.length).replace(/\s+/g,' ');let r=s.startsWith('✓ ')?'✓ '+tr(s.slice(2),1):one(s);
 if(r==null&&s.includes(' · '))r=s.split(' · ').map(x=>tr(x,1)).join(' · ');
 if(r==null&&/[.!?] ./.test(s)){const P=s.replace(/([a-záéíóúñ0-9)%»]{2}[.!?]) (?=[A-ZÁÉÍÓÚÑ¡¿+(])/g,'$1\n').split('\n');if(P.length>1){const out=[];for(let a=0;a<P.length;){let hit=null,b=P.length;for(;b>a+1;b--){hit=one(P.slice(a,b).join(' '));if(hit!=null)break}out.push(hit!=null?hit:tr(P[a],1));a=hit!=null?b:a+1}r=out.join(' ')}}
 if(r==null&&s.length<160&&s.includes(', '))r=s.replace(/\.$/,'').split(', ').map(x=>tr(x,1)).join(', ')+(s.endsWith('.')?'.':'');
 if(r==null&&/^[·:(]/.test(s))r=s[0]+(s[1]===' '?' ':'')+tr(s.slice(1).trim(),1);
 if(r==null){if(L.miss&&!inner)L.miss.add(s);else if(L.miss)L.miss.add('  '+s);r=s}
 r=a+r+z;if(cache.size>6000)cache.clear();cache.set(t,r);return r}
const AT=['title','placeholder','aria-label'];
function text(n){const v=n.data;if(!v||n.__en===v)return;const p=n.parentNode;if(p&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName))return;const r=tr(v);n.__en=r;if(r!==v)n.data=r}
function attrs(e){for(const k of AT){const v=e.getAttribute&&e.getAttribute(k);if(v&&letters.test(v)){const o=e.__ea||(e.__ea={});if(o[k]===v)continue;const r=tr(v);o[k]=r;if(r!==v)e.setAttribute(k,r)}}}
function walk(e){if(e.nodeType===3){text(e);return}if(e.nodeType!==1)return;attrs(e);for(let c=e.firstChild;c;c=c.nextSibling)walk(c)}
L.t=s=>L.lang==='en'&&typeof s==='string'?tr(s):s;
L.start=function(lang){L.lang=lang==='en'?'en':'es';document.documentElement.lang=L.lang;if(L.lang!=='en'||L.on)return;L.on=true;load();walk(document.body);
 new MutationObserver(M=>{for(const m of M){if(m.type==='characterData')text(m.target);else if(m.type==='attributes')attrs(m.target);else for(const n of m.addedNodes)walk(n)}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:AT})};
root.CHRONO_LANG=L;
})(window);
