// Papel, escudos y miniaturas de los menús (8.4). Los escudos siguen la heráldica o los emblemas de cada pueblo; todo es dibujo vectorial propio.
(function(root){'use strict';
const F='M4 4H56V33C56 51 43 61 30 67 17 61 4 51 4 33Z',or='#d9a83a',gu='#a8322b',az='#2c5488',sa='#1c1d20',ar='#f1efe6';
const lis=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${or}"><path d="M0-10C4-5 4.5-1 1.6 4H-1.6C-4.5-1-4-5 0-10Z"/><path d="M2.4 4C3-1 6.5-5 9.5-3.4 12-2 10.6 1.6 8 1 8.6 3 6 4.6 2.4 4Z"/><path d="M-2.4 4C-3-1-6.5-5-9.5-3.4-12-2-10.6 1.6-8 1-8.6 3-6 4.6-2.4 4Z"/><path d="M-5 4.6H5V6.6H-5Z"/><path d="M-1.6 6.8H1.6L0 11ZM2.4 6.8H5.4L6.4 9.4ZM-2.4 6.8H-5.4L-6.4 9.4Z"/></g>`;
const B=(x,y,m)=>`<text x="${x}" y="${y}" font-family="Forum,Georgia,serif" font-size="19" fill="${or}" text-anchor="middle"${m?` transform="translate(${2*x} 0) scale(-1 1)"`:''}>B</text>`;
const CUERPO={
 iberos:`<rect width="60" height="70" fill="${or}"/>`+[10.5,22.5,34.5,46.5].map(x=>`<rect x="${x-1.5}" width="6" height="70" fill="${gu}"/>`).join(''),
 francos:`<rect width="60" height="70" fill="${az}"/>`+lis(18,20,.92)+lis(42,20,.92)+lis(30,45,1.05),
 britanos:`<rect width="60" height="70" fill="${ar}"/><path d="M24.5 0H35.5V70H24.5ZM0 24.5H60V35.5H0Z" fill="${gu}"/>`,
 teutones:`<rect width="60" height="70" fill="${ar}"/><path d="M25 0H35V70H25ZM0 25H60V35H0Z" fill="${sa}"/><path d="M28.6 0H31.4V70H28.6ZM0 28.6H60V31.4H0Z" fill="${or}"/><rect x="22" y="22" width="16" height="16" fill="${or}"/><path d="M30 24.5C33 28 36.5 26 36.5 29.5 34 30 33.5 32.5 32 33L33.2 36H26.8L28 33C26.5 32.5 26 30 23.5 29.5 23.5 26 27 28 30 24.5Z" fill="${sa}"/>`,
 bizantinos:`<rect width="60" height="70" fill="${gu}"/><path d="M27.4 4H32.6V67H27.4ZM4 28H56V33.2H4Z" fill="${or}"/>`+B(16,23,1)+B(44,23)+B(18,49,1)+B(42,49),
 vikingos:`<rect width="60" height="70" fill="${ar}"/><path d="M50 21 43.6 20.2C41.6 16.6 37 16.4 34.4 19.4L30.5 24.6 18 11.5C18.6 16.5 19.4 19 21.6 22L14.6 18.4C15.8 22.6 17.8 25.4 20.6 27.4L14 26.6C16.4 30.4 19.6 32.4 23.4 33.2 21.6 36.6 18.6 39.4 11 43.4L16.4 43.8 14 47.4 20.6 45.6 20.4 49.4C25 47 28.4 43.6 30.4 40.2L31.4 45.6 28 48.4H37L33.8 45.2 33.8 39.4C38.6 37 41.6 32.4 42.4 26.4 43 24 45.4 22.4 50 21Z" fill="${sa}"/><circle cx="41" cy="20.8" r="1" fill="${ar}"/>`,
 nazaries:`<rect width="60" height="70" fill="${gu}"/><path d="M4-4 64 50 56 60-4 8Z" fill="${or}"/><path d="M5 3.5 57 51.5" stroke="${gu}" stroke-width="1.3" stroke-dasharray="5 2.4" fill="none"/>`,
 mongoles:`<rect width="60" height="70" fill="#3b7f9c"/><g fill="none" stroke="${or}" stroke-width="4.6" stroke-linecap="square"><path d="M30 52V25M18.5 19C18.5 32 41.5 32 41.5 19M30 44H42.5V36"/></g><circle cx="30" cy="14.4" r="4.2" fill="${or}"/>`};
let n=0;const A={};
A.escudo=k=>{if(!CUERPO[k])return'';const id='esc'+(++n);return`<svg class="escudo" viewBox="0 0 60 71" aria-hidden="true"><clipPath id="${id}"><path d="${F}"/></clipPath><g clip-path="url(#${id})">${CUERPO[k]||''}</g><path d="${F}" fill="none" stroke="#1a2a33" stroke-width="2.4"/></svg>`};
// papel de carta: fibras, motas y algún viso, en una sola imagen que se repite
A.papel=function(){const N=640,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647;x.fillStyle='#e8e6db';x.fillRect(0,0,N,N);
 for(let i=0;i<34;i++){const X=r()*N,Y=r()*N,R=70+r()*150,o=r()<.5?'255,253,244':'176,166,136';for(const a of[-N,0,N])for(const b of[-N,0,N]){const g=x.createRadialGradient(X+a,Y+b,0,X+a,Y+b,R);g.addColorStop(0,`rgba(${o},.10)`);g.addColorStop(1,`rgba(${o},0)`);x.fillStyle=g;x.fillRect(X+a-R,Y+b-R,2*R,2*R)}}
 for(let i=0;i<2400;i++){const X=r()*N,Y=r()*N,l=3+r()*11,a=r()*7;x.strokeStyle=r()<.5?'rgba(120,108,80,.10)':'rgba(255,255,250,.22)';x.lineWidth=.6;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a)*l*.5+r()*3,Y+Math.sin(a)*l*.5,X+Math.cos(a)*l,Y+Math.sin(a)*l);x.stroke()}
 for(let i=0;i<150;i++){x.fillStyle=`rgba(90,72,44,${.06+r()*.14})`;x.beginPath();x.arc(r()*N,r()*N,.4+r()*.9,0,7);x.fill()}
 document.documentElement.style.setProperty('--papel',`url(${c.toDataURL('image/jpeg',.86)})`)};
root.ChronoAdorno=A;
})(window);
