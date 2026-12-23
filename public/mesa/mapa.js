'use strict';
/* Planta da clínica: cada letra é um cômodo; onde a letra muda nasce uma parede. Ponto é a rua. */
const GW=30,GH=20,CELL=72;
const PLANTA=['..............................',...Array(6).fill('..aaaaaaabbbbbbbbcccccccccc...'),...Array(2).fill('..hhhhhhhhhhhhhhhhhhhhhhhhh...'),...Array(6).fill('..ddddddrrrrrrrrrreeeeeefff...'),...Array(5).fill('..............................')];
const COMODOS={a:[2,1,7,6],b:[9,1,8,6],c:[17,1,10,6],h:[2,7,25,2],d:[2,9,6,6],r:[8,9,10,6],e:[18,9,6,6],f:[24,9,3,6]};
const ABERTO=['h,11,9','h,12,9','h,13,9','h,14,9'],PORTAS={'h,5,7':0,'h,12,7':0,'h,21,7':0,'h,22,7':1,'h,4,9':0,'h,20,9':0,'h,25,9':0,'h,12,15':0,'h,13,15':1};
const JANELAS=['h,3,1','h,5,1','h,7,1','h,13,1','v,2,3','v,2,5','v,2,11','v,2,12','h,9,15','h,10,15','h,15,15','h,16,15','v,27,3','v,27,4','v,27,11'];
/* w parede, d porta, j janela */
function edgesOf(id,over){const E=new Map(),L=(x,y)=>(PLANTA[y]||'')[x]||'.';
  if(id==='clinica'){for(let y=0;y<=GH;y++)for(let x=0;x<=GW;x++){if(y<GH&&L(x,y)!==L(x-1,y))E.set(`v,${x},${y}`,'w');if(x<GW&&L(x,y)!==L(x,y-1))E.set(`h,${x},${y}`,'w')}ABERTO.forEach(k=>E.delete(k));JANELAS.forEach(k=>E.set(k,'j'));for(const k in PORTAS)E.set(k,'d')}
  for(const k in over)over[k]==='0'?E.delete(k):E.set(k,over[k]);return E}
const seedRand=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mat=(h,g=.1,w=0)=>`rgb(${h*255|0},${g*255|0},${w*255|0})`;
const cnv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c};
const RR=(x,y,w,h,r=0)=>{const p=new Path2D();w=Math.max(0,w);h=Math.max(0,h);r=Math.min(r,w/2,h/2);if(!r){p.rect(x,y,w,h);return p}p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath();return p};
const EL=(x,y,a,b=a,r=0)=>{const p=new Path2D();p.ellipse(x,y,a,b,r,0,7);return p};
const PO=(...a)=>{const p=new Path2D();a.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath();return p};
const LI=(...a)=>{const p=new Path2D();a.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));return p};
/* Tudo é pintado duas vezes: cor (A) e relevo, brilho, água (M). A luz entra depois, na placa de vídeo. */
function painter(A,M){
  const both=f=>{f(A);f(M)},f=(p,c,h,g=.1,w=0)=>{A.fillStyle=c;A.fill(p);M.fillStyle=typeof h==='number'?mat(h,g,w):h;M.fill(p)};
  const st=(p,c,h,lw,g=.1)=>{A.strokeStyle=c;A.lineWidth=lw;A.stroke(p);if(h!=null){M.strokeStyle=mat(h,g);M.lineWidth=lw;M.stroke(p)}};
  const lin=(x0,y0,x1,y1,h0,h1,g=.1)=>{const k=M.createLinearGradient(x0,y0,x1,y1);k.addColorStop(0,mat(h0,g));k.addColorStop(1,mat(h1,g));return k};
  const dome=(x,y,a,b,r,c,h0,h1,g=.1)=>{const k=M.createRadialGradient(x,y,0,x,y,Math.max(a,b));k.addColorStop(0,mat(h1,g));k.addColorStop(.55,mat(h0+(h1-h0)*.8,g));k.addColorStop(1,mat(h0,g));f(EL(x,y,a,b,r),c,k)};
  return{A,M,both,f,st,lin,dome}}
function blotch(P,R,x,y,r,c,n=9,h=null,g=.1){const k=new Path2D();for(let i=0;i<=n*3;i++){const a=i/(n*3)*6.2832,q=r*(.68+.34*Math.sin(a*3+x*7)*Math.sin(a*5+y*3)+R()*.16);k[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}k.closePath();P.A.fillStyle=c;P.A.fill(k);if(h!=null){P.M.fillStyle=mat(h,g);P.M.fill(k)}}
function sangue(P,R,x,y,r){blotch(P,R,x,y,r,'#4d060a',9,.33,.9);blotch(P,R,x+.02,y+.02,r*.7,'#6d0a10',7,.32,1);for(let i=0;i<r*26;i++){const a=R()*6.28,d=r*(1+R()*1.1),q=.012+R()*.045;P.f(EL(x+Math.cos(a)*d,y+Math.sin(a)*d,q*1.5,q,a),'#560709',.33,.9)}}

function paintBase(id,img){
  const a=cnv(GW*CELL,GH*CELL),m=cnv(GW*CELL,GH*CELL),P=painter(a.getContext('2d'),m.getContext('2d')),{A,M,f,st,dome}=P,R=seedRand(1313);P.both(c=>c.scale(CELL,CELL));
  if(id==='img'){f(RR(0,0,GW,GH),'#15161a',.4);if(img){const k=Math.min(GW/img.width,GH/img.height),w=img.width*k,h=img.height*k;A.drawImage(img,(GW-w)/2,(GH-h)/2,w,h)}return[a,m]}
  const tiles=(x0,y0,w,h,s,col,gap,ht,g,rough=.02,skew=0)=>{f(RR(x0,y0,w,h),gap,ht-.07,.05);for(let y=0,j=0;y<h-.001;y+=s,j++)for(let x=0,i=0;x<w-.001;x+=s,i++){const X=x0+x,Y=y0+y,e=s*.016,t=rough*(R()-.5)*2,u=rough*(R()-.5)*2,S=Math.min(s,w-x),V=Math.min(s,h-y);
      f(RR(X+e,Y+e,S-2*e,V-2*e,s*.02),col(i,j),P.lin(X,Y,X+S,Y+V,ht-t,ht+u,g));if(R()<.045){const p=LI([X+R()*S,Y],[X+S*.5+R()*.1,Y+V*.5],[X+R()*S,Y+V]);st(p,'#0a0a0b99',ht-.1,.018)}}};
  const grime=(x,y,w,h,n)=>{A.save();A.beginPath();A.rect(x,y,w,h);A.clip();for(let i=0;i<n;i++){const X=x+R()*w,Y=y+R()*h,r=.4+R()*1.5,k=A.createRadialGradient(X,Y,0,X,Y,r);k.addColorStop(0,R()<.7?'rgba(22,17,10,.34)':'rgba(70,52,24,.2)');k.addColorStop(1,'rgba(20,16,10,0)');A.fillStyle=k;A.fillRect(X-r,Y-r,2*r,2*r)}for(let i=0;i<w*h*7;i++){A.fillStyle=R()<.6?'rgba(8,8,8,.25)':'rgba(230,230,220,.09)';A.fill(EL(x+R()*w,y+R()*h,.01+R()*.03,.008+R()*.02,R()*3))}A.restore()};
  if(id==='vazio'){tiles(0,0,GW,GH,1,()=>hsl(215,5,33+R()*5),'#17181b',.4,.18);grime(0,0,GW,GH,90);return[a,m]}
  /* rua: grama, asfalto, poças */
  f(RR(0,0,GW,GH),'#1c2419',.36,.03);
  const L=(x,y)=>(PLANTA[Math.floor(y)]||'')[Math.floor(x)]||'.';
  for(let i=0;i<15000;i++){const x=R()*GW,y=R()*GH;if(L(x,y)!=='.')continue;const n=-1.57+(R()-.5)*1.8,l=.06+R()*.13;A.strokeStyle=hsl(88+R()*36,20+R()*14,13+R()*17,.8);A.lineWidth=.018;A.beginPath();A.moveTo(x,y);A.lineTo(x+Math.cos(n)*l,y+Math.sin(n)*l);A.stroke();if(i%3===0){M.strokeStyle=mat(.3+R()*.2,.05);M.lineWidth=.03;M.beginPath();M.moveTo(x,y);M.lineTo(x+Math.cos(n)*l,y+Math.sin(n)*l);M.stroke()}}
  const asf=new Path2D('M9 15.6Q8.4 17 8.6 20H18.4Q18.7 17 17.8 15.6z');f(asf,'#26282b',.38,.22);P.both(c=>{c.save();c.clip(asf)});for(let i=0;i<5200;i++){const v=R();A.fillStyle=v<.5?'rgba(0,0,0,.3)':'rgba(190,195,200,.13)';const x=8+R()*11,y=15+R()*5,q=.01+R()*.022;A.fill(EL(x,y,q));if(i%2){M.fillStyle=mat(.33+R()*.1,.2);M.fill(EL(x,y,q))}}
  for(let i=0;i<7;i++){let x=8.5+R()*9,y=15.6;const p=new Path2D();p.moveTo(x,y);while(y<20){y+=.3;x+=(R()-.5)*.5;p.lineTo(x,y)}st(p,'#101113',.3,.03)}for(const x of [10,15.4])f(RR(x,16.6,.07,3.4),'#8c8a7a',.4,.2);
  for(const [x,y,r] of [[10.7,18.5,.85],[16.6,17.2,.7],[16.9,19.3,.5]]){blotch(P,R,x,y,r*1.12,'#17191c',8,.33,.5);const q=new Path2D();for(let i=0;i<=30;i++){const n=i/30*6.283,d=r*(.75+.2*Math.sin(n*3+x));q[i?'lineTo':'moveTo'](x+Math.cos(n)*d*1.25,y+Math.sin(n)*d*.75)}q.closePath();f(q,'#1c2a35',.3,1,1)}P.both(c=>c.restore());
  tiles(1.4,.4,26.2,.6,.6,()=>hsl(210,3,30+R()*5),'#111',.42,.12);tiles(1.4,15,26.2,.6,.6,()=>hsl(210,3,30+R()*5),'#111',.42,.12);tiles(1.4,1,.6,14,.6,()=>hsl(210,3,30+R()*5),'#111',.42,.12);tiles(27,1,.6,14,.6,()=>hsl(210,3,30+R()*5),'#111',.42,.12);
  /* cômodos */
  const q=(l,s,c,g,ht,gl,ro)=>tiles(...COMODOS[l],s,c,g,ht,gl,ro);
  q('a',.5,(i,j)=>(i+j)%2?hsl(150,10,50+R()*5):hsl(140,12,42+R()*5),'#20251f',.4,.35);
  q('c',.5,()=>hsl(185,8,58+R()*7),'#23282a',.4,.6);q('f',.25,()=>hsl(200,22,46+R()*10),'#1b2226',.4,.65);q('e',1,()=>hsl(205,8,40+R()*6),'#15181a',.4,.55);
  q('d',.5,(i,j)=>(i+j)%2?hsl(38,16,56+R()*5):hsl(10,14,24+R()*4),'#17130f',.4,.4);q('r',1,()=>hsl(34,12,50+R()*5),'#26211b',.4,.5);
  q('h',1,(i,j)=>hsl(46,10,46+R()*5),'#1f1d18',.4,.5);f(RR(2,7.28,25,.09),'#7d2a24',.41,.4);f(RR(2,8.62,25,.09),'#7d2a24',.41,.4);
  {const [x,y,w,h]=COMODOS.b;f(RR(x,y,w,h),'#150f0a',.33);for(let j=0;j<h*4;j++){let X=x-R()*1.4;while(X<x+w){const l=1.1+R()*1.2,x0=Math.max(x,X),x1=Math.min(x+w,X+l);if(x1>x0){const c=RR(x0+.008,y+j*.25+.008,x1-x0-.016,.234);f(c,hsl(22+R()*8,32,24+R()*8),.4+(R()-.5)*.03,.35);for(let g=0;g<4;g++)st(LI([x0+.02,y+j*.25+R()*.23],[x1-.02,y+j*.25+R()*.23]),'#1a0e0766',null,.012)}X+=l}}}
  f(RR(10.4,10.6,5.2,3.2,.05),'#2b1115',.43,.03);f(RR(10.52,10.72,4.96,2.96,.03),'#54212a',.45,.03);st(RR(10.8,11,4.4,2.4,.02),'#a98a5a',.45,.05);for(let i=0;i<900;i++){A.fillStyle=R()<.5?'rgba(0,0,0,.18)':'rgba(255,210,190,.07)';A.fillRect(10.5+R()*5,10.7+R()*3,.05,.015)}
  for(const l in COMODOS){const c=COMODOS[l];grime(...c,c[2]*c[3]*.45)}
  /* rastro até o centro cirúrgico */
  for(let i=0;i<46;i++){const t=i/46,x=6+t*15.7+Math.sin(t*9)*.18,y=t<.93?7.95+Math.sin(t*14)*.2:7.9-(t-.93)*9;A.fillStyle=`rgba(86,8,12,${.24+R()*.35})`;A.fill(EL(x,y,.24+R()*.18,.05+R()*.09,(R()-.5)*.5));M.fillStyle=mat(.4,.8);M.fill(EL(x,y,.2,.05))}
  sangue(P,R,6,8,.5);sangue(P,R,21.9,6.3,.35);
  for(let i=0;i<5;i++){A.fillStyle='rgba(96,9,13,.6)';const x=17.4+i*.55,y=7.45+(i%2)*.24;A.fill(EL(x,y,.1,.05,.1));A.fill(EL(x+.13,y-.01,.035,.04))}
  return[a,m]}

function paintWalls(P,E){const{A,M,f,st}=P,R=seedRand(5),W=[],J=[];for(const [k,t] of E){const [o,x,y]=k.split(','),X=+x,Y=+y,s=o==='v'?[[X,Y],[X,Y+1]]:[[X,Y],[X+1,Y]];(t==='w'?W:t==='j'?J:[]).push(s)}
  const all=new Path2D();for(const [a,b] of [...W,...J]){all.moveTo(...a);all.lineTo(...b)}P.both(c=>c.lineCap='square');
  for(let i=6;i>0;i--){A.strokeStyle='rgba(3,4,6,.15)';A.lineWidth=.16+i*.11;A.stroke(all)}
  const w=new Path2D();for(const [a,b] of W){w.moveTo(...a);w.lineTo(...b)}st(w,'#08090a',.72,.2,.05);st(w,'#6f716d',.95,.145,.1);st(w,'#94968f',.97,.07,.1);
  for(const [a,b] of W)if(R()<.4){const t=R(),x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;A.fillStyle='rgba(20,20,18,.5)';A.fill(EL(x,y,.05+R()*.07,.03+R()*.04,R()*3))}
  P.both(c=>c.lineCap='butt');for(const [a,b] of J){const p=LI(a,b);st(p,'#08090a',.7,.18,.1);st(p,'#c9ced0',.85,.13,.6);st(p,'#27404d',.6,.07,1);st(p,'#7fb0c4',.62,.02,1)}P.both(c=>c.lineCap='butt')}
