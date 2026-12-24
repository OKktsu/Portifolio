'use strict';
/* Mapas prontos. L: a planta, cada letra é um cômodo e onde a letra muda nasce uma parede (ponto é o lado de fora);
   P: o piso de cada letra; ab: vãos; po: portas (1 aberta); ja: janelas; ent: por onde os agentes chegam. Para somar um mapa novo, basta mais uma entrada aqui. */
const GW=30,GH=20,CELL=72,VAZ_='.'.repeat(30),linhas=(...a)=>a.flatMap(([n,t])=>Array(n).fill(t.padEnd(30,'.')));
const PLANTAS={
 clinica:{n:'Clínica abandonada',fora:'grama',ent:[13,12],cam:[13.2,9.1,25.5,17],L:linhas([1,''],[6,'..aaaaaaabbbbbbbbcccccccccc'],[2,'..hhhhhhhhhhhhhhhhhhhhhhhhh'],[6,'..ddddddrrrrrrrrrreeeeeefff'],[5,'']),
  P:{a:'#8fa396',b:'#5a3f28',c:'#a3b3b5',h:'#9a9482',d:'#8a7a5c',r:'#9b8d74',e:'#707c84',f:'#7d95a0'},
  ab:['h,11,9','h,12,9','h,13,9','h,14,9'],po:{'h,5,7':0,'h,12,7':0,'h,21,7':0,'h,22,7':1,'h,4,9':0,'h,20,9':0,'h,25,9':0,'h,12,15':0,'h,13,15':1},
  ja:['h,3,1','h,5,1','h,7,1','h,13,1','v,2,3','v,2,5','v,2,11','v,2,12','h,9,15','h,10,15','h,15,15','h,16,15','v,27,3','v,27,4','v,27,11']},
 casa:{n:'Casa na mata',fora:'grama',ent:[13,15],cam:[15,9.5,23,17],L:linhas([3,''],[5,'........qqqqqbbbpppppp'],[4,'........sssssssskkkkkk'],[2,'........sssssssskkkkkk..gggg'],[2,'........................gggg'],[4,'']),
  P:{q:'madeira',b:'ladrilho',p:'concreto',s:'madeira',k:'xadrez',g:'terra'},ab:[],
  po:{'h,10,8':0,'h,14,8':0,'v,16,10':1,'h,19,8':0,'h,12,14':0,'v,22,11':0,'v,24,14':0},
  ja:['h,9,14','h,10,14','h,14,14','v,8,10','v,8,11','v,8,5','h,9,3','h,10,3','h,18,14','h,19,14','h,14,3']},
 templo:{n:'Templo subterrâneo',fora:'rocha',ent:[14,17],cam:[14.8,10,24,19.5],L:linhas([1,''],[3,'...........oooooooo'],[1,'.........nnnnnnnnnnnn'],[4,'....lllllnnnnnnnnnnnnrrrrr'],[1,'.........nnnnnnnnnnnn'],[4,'....mmmmmnnnnnnnnnnnnttttt'],[2,'.........nnnnnnnnnnnn'],[3,'.............cccc'],[1,'']),
  P:{o:'pedra',n:'laje',l:'pedra',r:'madeira',m:'terra',t:'terra',c:'pedra'},ab:['h,14,16','h,15,16'],
  po:{'h,14,4':0,'h,15,4':0,'v,9,7':0,'v,21,6':0,'v,9,12':0,'v,21,13':0},ja:[]}};
/* cada letra ocupa um retângulo */
const salasDe=P=>{const o={};P.L.forEach((l,y)=>[...l].forEach((c,x)=>{if(c==='.')return;const r=o[c]??=[x,y,1,1];r[2]=Math.max(r[2],x-r[0]+1);r[3]=y-r[1]+1}));return o};
/* o que é preciso saber de uma cena para pintar o chão dela */
const tipoDe=(k,c)=>c?.tp||(PLANTAS[k]?k:k==='img'?'img':'vazio'),plantaDe=(k,c)=>PLANTAS[tipoDe(k,c)]||null,letra=(P,x,y)=>P&&(P.L[Math.floor(y)]||'')[Math.floor(x)]||'.';
const PISOS=[['concreto','Concreto','#5c5e5f'],['madeira','Madeira','#5a3f28'],['ladrilho','Ladrilho','#9aa9ab'],['xadrez','Xadrez','#8a8378'],['laje','Laje','#6a665e'],['pedra','Pedra','#53524f'],['terra','Terra','#54412c'],['grama','Mato','#2f3f28'],['asfalto','Asfalto','#2b2d30'],['areia','Areia','#96835e']];
/* w parede, d porta, j janela */
function edgesOf(id,over,c){const E=new Map(),P=plantaDe(id,c),L=(x,y)=>letra(P,x,y);
  if(P){for(let y=0;y<=GH;y++)for(let x=0;x<=GW;x++){if(y<GH&&L(x,y)!==L(x-1,y))E.set(`v,${x},${y}`,'w');if(x<GW&&L(x,y)!==L(x,y-1))E.set(`h,${x},${y}`,'w')}P.ab.forEach(k=>E.delete(k));P.ja.forEach(k=>E.set(k,'j'));for(const k in P.po)E.set(k,'d')}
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

/* id: qual mapa; c: a cena salva (aparência, pisos pintados); img: a imagem própria, quando houver */
function paintBase(id,img,c_={}){
  const a=cnv(GW*CELL,GH*CELL),m=cnv(GW*CELL,GH*CELL),P=painter(a.getContext('2d'),m.getContext('2d')),{A,M,f,st,dome}=P,R=seedRand(1313);P.both(c=>c.scale(CELL,CELL));
    const tiles=(x0,y0,w,h,s,col,gap,ht,g,rough=.02,skew=0)=>{f(RR(x0,y0,w,h),gap,ht-.07,.05);for(let y=0,j=0;y<h-.001;y+=s,j++)for(let x=0,i=0;x<w-.001;x+=s,i++){const X=x0+x,Y=y0+y,e=s*.016,t=rough*(R()-.5)*2,u=rough*(R()-.5)*2,S=Math.min(s,w-x),V=Math.min(s,h-y);
      f(RR(X+e,Y+e,S-2*e,V-2*e,s*.02),col(i,j),P.lin(X,Y,X+S,Y+V,ht-t,ht+u,g));if(R()<.045){const p=LI([X+R()*S,Y],[X+S*.5+R()*.1,Y+V*.5],[X+R()*S,Y+V]);st(p,'#0a0a0b99',ht-.1,.018)}}};
  const grime=(x,y,w,h,n)=>{A.save();A.beginPath();A.rect(x,y,w,h);A.clip();for(let i=0;i<n;i++){const X=x+R()*w,Y=y+R()*h,r=.4+R()*1.5,k=A.createRadialGradient(X,Y,0,X,Y,r);k.addColorStop(0,R()<.7?'rgba(22,17,10,.34)':'rgba(70,52,24,.2)');k.addColorStop(1,'rgba(20,16,10,0)');A.fillStyle=k;A.fillRect(X-r,Y-r,2*r,2*r)}for(let i=0;i<w*h*7;i++){A.fillStyle=R()<.6?'rgba(8,8,8,.25)':'rgba(230,230,220,.09)';A.fill(EL(x+R()*w,y+R()*h,.01+R()*.03,.008+R()*.02,R()*3))}A.restore()};
  const tp=tipoDe(id,c_),PL=PLANTAS[tp],L=(x,y)=>letra(PL,x,y),dentro=(x,y,w,h,g)=>{P.both(k=>{k.save();k.beginPath();k.rect(x,y,w,h);k.clip()});g();P.both(k=>k.restore())};
  const tabuas=(x,y,w,h,H=22,S=32,l0=24)=>{f(RR(x,y,w,h),'#150f0a',.33);for(let j=0;j<h*4;j++){let X=x-R()*1.4;while(X<x+w){const l=1.1+R()*1.2,x0=Math.max(x,X),x1=Math.min(x+w,X+l);if(x1>x0){const c=RR(x0+.008,y+j*.25+.008,x1-x0-.016,.234);f(c,hsl(H+R()*8,S,l0+R()*8),.4+(R()-.5)*.03,.35);for(let g=0;g<4;g++)st(LI([x0+.02,y+j*.25+R()*.23],[x1-.02,y+j*.25+R()*.23]),'#1a0e0766',null,.012)}X+=l}}};
  const mato=(x0,y0,w,h,n,ok=()=>true)=>{for(let i=0;i<n;i++){const x=x0+R()*w,y=y0+R()*h;if(!ok(x,y))continue;const n=-1.57+(R()-.5)*1.8,l=.06+R()*.13;A.strokeStyle=hsl(88+R()*36,20+R()*14,13+R()*17,.8);A.lineWidth=.018;A.beginPath();A.moveTo(x,y);A.lineTo(x+Math.cos(n)*l,y+Math.sin(n)*l);A.stroke();if(i%3===0){M.strokeStyle=mat(.3+R()*.2,.05);M.lineWidth=.03;M.beginPath();M.moveTo(x,y);M.lineTo(x+Math.cos(n)*l,y+Math.sin(n)*l);M.stroke()}}};
  const graos=(x,y,w,h,n,cs,r0=.01,r1=.03,h0=.33,h1=.12,g=.1)=>{for(let i=0;i<n;i++){const X=x+R()*w,Y=y+R()*h,q=r0+R()*r1,e=EL(X,Y,q*1.3,q,R()*3);A.fillStyle=cs[R()*cs.length|0];A.fill(e);if(i%2){M.fillStyle=mat(h0+R()*h1,g);M.fill(e)}}};
  /* pedras de tamanhos diferentes, encaixadas em fiadas */
  const pedras=(x,y,w,h,H,S,l0,g,gap,e=.03)=>{f(RR(x,y,w,h),gap,.3,.05);for(let j=0,Y=y;Y<y+h-.02;j++){const al=Math.min(.55+R()*.3,y+h-Y);for(let X=x-R()*.5;X<x+w;){const l=.6+R()*.85,x0=Math.max(x,X),x1=Math.min(x+w,X+l);if(x1-x0>.08){const u=l0+(R()-.5)*7,t=(R()-.5)*.05,q=RR(x0+e*.5,Y+e*.5,x1-x0-e,al-e,.05+R()*.06);f(q,hsl(H+R()*10,S,u),P.lin(x0,Y,x1,Y+al,.42-t,.42+t,g));st(q,hsl(H,S,u+7,.35),null,.018);if(R()<.13)st(LI([x0+R()*l*.6,Y+.04],[x0+R()*l*.7,Y+al*.5],[x0+R()*l*.8,Y+al-.04]),'#0a0a0a88',.36,.018)}X+=l}Y+=al}};
  /* os pisos que qualquer mapa pode usar */
  const piso=(k,x,y,w,h)=>dentro(x,y,w,h,()=>{const n=w*h;
    if(k==='madeira')tabuas(x,y,w,h);
    else if(k==='ladrilho')tiles(x,y,w,h,.5,()=>hsl(187,9,55+R()*8),'#23282a',.4,.6);
    else if(k==='xadrez')tiles(x,y,w,h,.5,(i,j)=>(i+j)%2?hsl(38,16,54+R()*5):hsl(10,12,22+R()*4),'#17130f',.4,.45);
    else if(k==='laje')tiles(x,y,w,h,1,()=>hsl(40,6,35+R()*7),'#141210',.42,.3,.035);
    else if(k==='pedra')pedras(x,y,w,h,36,7,29,.22,'#0d0c0b');
    else if(k==='terra'){f(RR(x,y,w,h),'#3c2d1e',.37,.05);for(let i=0;i<n*1.6;i++)blotch(P,R,x+R()*w,y+R()*h,.25+R()*.7,hsl(26+R()*8,30,13+R()*12,.45),7,.35+R()*.06,.05);graos(x,y,w,h,n*70,['#1d140bb0','#6e573aa0','#8c7552a0','#2a1f13b0'])}
    else if(k==='areia'){f(RR(x,y,w,h),'#7d6c49',.38,.05);for(let i=0;i<n*1.2;i++)blotch(P,R,x+R()*w,y+R()*h,.3+R()*.8,hsl(40+R()*6,28,34+R()*12,.4),7,.36+R()*.05,.05);for(let i=0;i<n*1.5;i++){const X=x+R()*w,Y=y+R()*h;st(pt_(`M${X} ${Y}q.3 -.09 .6 0t.6 0`),'#5f5134aa',.42,.03)}graos(x,y,w,h,n*60,['#51452caa','#b9a67caa','#94825caa'],.008,.018)}
    else if(k==='grama'){f(RR(x,y,w,h),'#1c2419',.36,.03);for(let i=0;i<n*.5;i++)blotch(P,R,x+R()*w,y+R()*h,.4+R()*.8,hsl(80+R()*30,22,10+R()*7,.5),7);mato(x,y,w,h,n*32)}
    else if(k==='asfalto'){f(RR(x,y,w,h),'#26282b',.38,.22);graos(x,y,w,h,n*90,['rgba(0,0,0,.3)','rgba(190,195,200,.13)'],.01,.022,.33,.1,.2);for(let i=0;i<n/22;i++){let X=x+R()*w,Y=y+R()*h;const p=new Path2D();p.moveTo(X,Y);for(let q=0;q<9;q++){X+=(R()-.5)*.7;Y+=R()*.4;p.lineTo(X,Y)}st(p,'#101113',.3,.03)}}
    else tiles(x,y,w,h,1,()=>hsl(215,5,33+R()*5),'#17181b',.4,.18);
    if(k!=='grama')grime(x,y,w,h,n*(k==='pedra'||k==='laje'?.3:.42))});
  const pt_=d=>new Path2D(d),salas=PL?salasDe(PL):{};
  /* pisos que o mestre pintou por cima, na ordem em que foram feitos */
  const fim=()=>{for(const [x,y,w,h,k] of c_.pis||[])piso(k,x,y,w,h);return[a,m]};
  if(tp==='img'){f(RR(0,0,GW,GH),'#15161a',.4);if(img){const j=c_.aj||{},k=Math.min(GW/img.width,GH/img.height)*(j.z||1),w=img.width*k,h=img.height*k;A.drawImage(img,(GW-w)/2+(j.x||0),(GH-h)/2+(j.y||0),w,h)}return fim()}
  if(tp==='vazio'){piso(c_.piso||'concreto',0,0,GW,GH);return fim()}
  if(tp!=='clinica'){
    if(PL.fora==='rocha'){f(RR(0,0,GW,GH),'#0b0a0a',.6,.03);for(let i=0;i<700;i++){const x=R()*GW,y=R()*GH;if(L(x,y)!=='.')continue;blotch(P,R,x,y,.3+R()*.9,hsl(25+R()*20,7,5+R()*6,.8),6,.55+R()*.3,.08)}}else{piso('grama',0,0,GW,GH)}
    if(tp==='casa'){const tr=new Path2D('M11.6 14.2Q11.4 16 13.4 17.2T14 20H16.2Q16 17.6 15 16.6T13.6 14.2z');f(tr,'#3a2c1d',.35,.05);P.both(k=>{k.save();k.clip(tr)});graos(11,14,6,6,1500,['#1d140bb0','#6e573aa0','#8c7552a0']);P.both(k=>k.restore());tiles(11.5,14,2,.7,.5,()=>hsl(210,3,30+R()*5),'#111',.42,.12);tiles(22,11,1,1,.5,()=>hsl(210,3,30+R()*5),'#111',.42,.12);for(const [x,y] of [[4.6,16.6],[20,17.6]]){blotch(P,R,x,y,1.1,'#17150f',8,.33,.4);f(EL(x,y,.95,.6,.2),'#1c2a35',.3,1,1)}}
    for(const l in salas)piso(PL.P[l],...salas[l]);
    if(tp==='templo'){/* caminho de laje clara, círculo no centro e água parada */
      f(RR(14,4,2,12),'#2f2a24',.4,.15);pedras(14,4,2,12,34,12,36,.3,'#0d0b09',.05);
      for(const [x,y,r] of [[6.4,12.3,1],[23.6,11.6,.8]]){blotch(P,R,x,y,r*1.2,'#120e0a',8,.32,.5);f(EL(x,y,r*1.05,r*.7,.3),'#14222a',.3,1,1)}sangue(P,R,15,3.2,.45);sangue(P,R,15.6,9.2,.55)}
    if(tp==='casa'){f(RR(9,9.6,5,3,.05),'#24301f',.43,.03);f(RR(9.14,9.74,4.72,2.72,.03),'#3f4a30',.45,.03);st(RR(9.45,10.05,4.1,2.1,.02),'#a99a5a',.45,.05);sangue(P,R,18.8,6,.4);for(let i=0;i<22;i++){const t=i/22;A.fillStyle=`rgba(86,8,12,${.24+R()*.3})`;A.fill(EL(18.8-t*.3+Math.sin(t*8)*.1,6+t*5,.16+R()*.1,.07+R()*.09,1.5))}}
    return fim()}
  const COMODOS=salas;/* rua: grama, asfalto, poças */
  f(RR(0,0,GW,GH),'#1c2419',.36,.03);
  mato(0,0,GW,GH,15000,(x,y)=>L(x,y)==='.');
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
  tabuas(...COMODOS.b);
  f(RR(10.4,10.6,5.2,3.2,.05),'#2b1115',.43,.03);f(RR(10.52,10.72,4.96,2.96,.03),'#54212a',.45,.03);st(RR(10.8,11,4.4,2.4,.02),'#a98a5a',.45,.05);for(let i=0;i<900;i++){A.fillStyle=R()<.5?'rgba(0,0,0,.18)':'rgba(255,210,190,.07)';A.fillRect(10.5+R()*5,10.7+R()*3,.05,.015)}
  for(const l in COMODOS){const c=COMODOS[l];grime(...c,c[2]*c[3]*.45)}
  /* rastro até o centro cirúrgico */
  for(let i=0;i<46;i++){const t=i/46,x=6+t*15.7+Math.sin(t*9)*.18,y=t<.93?7.95+Math.sin(t*14)*.2:7.9-(t-.93)*9;A.fillStyle=`rgba(86,8,12,${.24+R()*.35})`;A.fill(EL(x,y,.24+R()*.18,.05+R()*.09,(R()-.5)*.5));M.fillStyle=mat(.4,.8);M.fill(EL(x,y,.2,.05))}
  sangue(P,R,6,8,.5);sangue(P,R,21.9,6.3,.35);
  for(let i=0;i<5;i++){A.fillStyle='rgba(96,9,13,.6)';const x=17.4+i*.55,y=7.45+(i%2)*.24;A.fill(EL(x,y,.1,.05,.1));A.fill(EL(x+.13,y-.01,.035,.04))}
  return fim()}

function paintWalls(P,E,tipo='reboco'){const{A,M,f,st}=P,[c0,c1,c2,l1,l2,gl]={reboco:['#08090a','#6f716d','#94968f',.145,.07,.1],madeira:['#0c0704','#4a3220','#6f4c2f',.17,.09,.2],pedra:['#080808','#4e4a45','#6d6860',.27,.17,.08],metal:['#07090b','#59646c','#93a2ab',.14,.05,.8]}[tipo]||[],R=seedRand(5),W=[],J=[];for(const [k,t] of E){const [o,x,y]=k.split(','),X=+x,Y=+y,s=o==='v'?[[X,Y],[X,Y+1]]:[[X,Y],[X+1,Y]];(t==='w'?W:t==='j'?J:[]).push(s)}
  const all=new Path2D();for(const [a,b] of [...W,...J]){all.moveTo(...a);all.lineTo(...b)}P.both(c=>c.lineCap='square');
  for(let i=6;i>0;i--){A.strokeStyle='rgba(3,4,6,.15)';A.lineWidth=.16+i*.11;A.stroke(all)}
  const w=new Path2D();for(const [a,b] of W){w.moveTo(...a);w.lineTo(...b)}st(w,c0,.72,l1+.055,.05);st(w,c1,.95,l1,gl);st(w,c2,.97,l2,gl);
  if(tipo==='pedra')for(const [a,b] of W)for(let i=0;i<3;i++){const t=(i+.2+R()*.6)/3,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,v=a[0]===b[0],q=l1/2;st(v?LI([x-q,y],[x+q,y]):LI([x,y-q],[x,y+q]),'#14120f',.8,.025);if(R()<.5)f(EL(x+(R()-.5)*.1,y+(R()-.5)*.1,.05+R()*.05,.04+R()*.04,R()*3),R()<.5?'#7d776d':'#3f3b36',.98,.08)}
  if(tipo==='madeira')for(const [a,b] of W){const v=a[0]===b[0];for(const o of [-.035,.03])st(v?LI([a[0]+o,a[1]],[b[0]+o,b[1]]):LI([a[0],a[1]+o],[b[0],b[1]+o]),'#2a1a0fbb',.93,.012);if(R()<.7){const t=R(),x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;st(v?LI([x-.08,y],[x+.08,y]):LI([x,y-.08],[x,y+.08]),'#1a0f08',.85,.02)}}
  if(tipo==='metal')for(const [a,b] of W)for(const t of [.2,.8])f(EL(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.022),'#c4d0d6',1,1);
  for(const [a,b] of W)if(R()<.4){const t=R(),x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;A.fillStyle='rgba(20,20,18,.5)';A.fill(EL(x,y,.05+R()*.07,.03+R()*.04,R()*3))}
  P.both(c=>c.lineCap='butt');for(const [a,b] of J){const p=LI(a,b);st(p,'#08090a',.7,.18,.1);st(p,'#c9ced0',.85,.13,.6);st(p,'#27404d',.6,.07,1);st(p,'#7fb0c4',.62,.02,1)}P.both(c=>c.lineCap='butt')}
