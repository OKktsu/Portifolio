'use strict';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,PI=Math.PI;
const KEY='mesa-ordem-v1'+(window.SALA?'-'+SALA.cod:''),ML=16,BINS=1024,SUB=4,EW=GW*SUB,EH_=GH*SUB;if(window.SALA)SALA.key=KEY;
const COR={renata:'#ff5a54',teo:'#ffc23d',iara:'#bf7bff',civil:'#6fb7e8',paciente:'#9fb3a4',cirurgiao:'#ff3b3b',vulto:'#c9cbe0',zumbi:'#d2574c',esqueleto:'#d9d3bf',fera:'#e0353a',amalgama:'#ff5148',inscrito:'#e0b23c',voltaico:'#b67bff',cultista:'#c0564f',guarda:'#8fa0b4'};const corDe=c=>c?.cor||COR[c?.kind]||'#fff',GRANDES=new Set(['cirurgiao','amalgama']),grande=k=>GRANDES.has(k);

/* ---------- rede: quem é este navegador ('so', 'mestre' ou 'jogador'); o resto está em rede.js ---------- */
let rede='so',eu=null,atuando=null,oculto=false;
const meu=c=>!!c&&(rede!=='jogador'||S.donos?.[c.id]===eu),fala=(k,d={})=>{if(rede==='mestre')emite(k,d)};
const recusa=(t,ms=2600)=>atuando?fala('nao',{p:atuando,t}):dizer(esc(t),ms),avisa=(t,ms=3200)=>{dizer(esc(t),ms);if(!secreta())fala('diz',{t,ms})},secreta=()=>oculto&&!atuando||sombra;let sombra=false;/* criatura que ninguém vê rola em segredo */

/* ---------- estado ---------- */
const mob=(k,x,y,g=0,o={})=>({id:uid(),k,x,y,r:g*PI/180,...o});
function clinica(){const I=[mob('simbolo',22.5,4,0),mob('sangue',6,4.6,40),mob('sangue',20.6,11.6,120),mob('papeis',12.6,6,0),mob('papeis',15,13.6,90),mob('papeis',9.7,1.7,30),
  mob('cama',2.5,2),mob('cama',4.5,2),mob('cama',7.5,2),mob('cama',2.5,6,180),mob('cama',7.5,6,180),mob('rodas',5.8,2.6,200),
  ...[2.5,4.5].flatMap(y=>[11,13,15].map(x=>mob('estante',x,y))),mob('mesao',15,6.5,180),mob('cadeira',14.7,5.75,180),mob('caixa',9.5,6.5,0),mob('caixa',9.6,5.5,20),
  mob('mesaop',22.5,4),mob('maca',18.5,2,0),mob('gavetas',25.5,1.5),mob('pia',26.5,1.5),mob('luminaria',4.9,3.9,0),...[0,1,2,3,4,5,6].map(i=>mob('vela',22.5+2.25*Math.cos(i/7*TAU-PI/2),4+2.25*Math.sin(i/7*TAU-PI/2))),
  mob('luminaria',7,8,0,{pisca:1}),mob('luminaria',24,8,0),mob('rodas',9.5,7.5,60),mob('maca',17,8.5,90),mob('planta',2.5,8.5),mob('planta',26.5,7.5),
  mob('balcao',16,10.5),mob('balcao',17.5,12,90),mob('cadeira',16.3,11.4,350),mob('sofa',10,14.45,0),mob('tv',8.5,10.5,90),mob('planta',8.5,14.5),mob('planta',17.5,14.5),mob('cadeira',12.9,13.3,20),
  mob('mesa',3.5,12.5),mob('cadeira',3.5,11.8,180),mob('cadeira',3.6,13.3,10),mob('mesa',5.5,11.5),mob('cadeira',6.2,11.5,270),mob('cadeira',5.2,12.6,40),mob('pia',2.5,14.4,180),
  ...[0,1,2,3,4,5].map(i=>mob('gavetas',18.5+i,14.5,180)),mob('mesaop',19.5,12),mob('mesaop',21.5,12),mob('luminaria',21,10.5),mob('pia',24.5,9.55),mob('banheira',26.5,12),mob('vaso',24.5,14.5,180),
  mob('carro',13,18.5),mob('arvore',4,17.7),mob('arvore',23.6,17.9,70),mob('arvore',28.6,12.5,140),mob('arvore',28.5,3.5,220),mob('arvore',.7,9.4,20),mob('arvore',7,19.6,99)];
  return{tp:'clinica',n:PLANTAS.clinica.n,edges:{},doors:{...PLANTAS.clinica.po,'h,21,7':1,'h,22,7':1},itens:I,toks:[{c:'renata',x:12,y:8,f:1.45},{c:'teo',x:14,y:12,f:.6},{c:'iara',x:11,y:11,f:-1.25},{c:'p14',x:16,y:7,f:4.6},{c:'p09',x:5,y:4,f:2.4},{c:'cir',x:21,y:2,f:2.6}],tra:[],ex:'',amb:0}}
const vazio=()=>({edges:{},doors:{},itens:[],toks:[],tra:[],ex:'',amb:.55});
const novo=()=>({cena:'clinica',chars:PERSON(),sc:{clinica:clinica(),casa:MONTA.casa(),templo:MONTA.templo()},docs:DOCS0(),order:[],ini:{},best:[],v3:1,v4:1,v5:1,v6:1,v7:1,v8:1,v9:1,v10:1,v11:1,rea:{},turn:0,rod:1,notas:NOTAS(),log:[],auto:true,grade:true});
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!S?.chars?.length||!S.sc?.[S.cena])S=novo();
/* mesas salvas antes de cada agente ter a própria visão */
function migra(){S.best??=[];S.ini??={};if(!S.v3){for(const k in S.sc)S.sc[k].ex='';S.order=[];S.v3=1}if(!S.v4){S.v4=1;const g=S.chars.find(c=>c.id==='iara')?.inv?.find(i=>i.n==='Grimório');if(g)g.e=0}if(!S.v5){S.v5=1;for(const c of [...S.chars,...S.best])for(const a of c.atk||[])if(num(a.r)===12&&/pistola|rev[oó]lver/i.test(a.n))a.r=6;const t=S.chars.find(c=>c.id==='teo');if(t)t.prt??=['Tecnologia','Investigação']}
  if(!S.v6){S.v6=1;const D={'Descarga':'Eletrocussão','Definhar':'Decadência','Fechar feridas':'Cicatrização','Casca rubra':'Armadura de Sangue','Sede da lâmina':'Arma Atroz','Faro vermelho':'Fortalecimento Sensorial','Passo arrastado':'Espirais da Perdição','Lâmina que sabe':'Amaldiçoar Arma','Ordem curta':'Perturbação','Ler as marcas':'Compreensão Paranormal','Luz teimosa':'Luz','Ruído branco':'Amaldiçoar Tecnologia'};for(const c of S.chars){if(c.rit)c.rit=c.rit.map(r=>D[r.n]?{...RIT.find(q=>q.n===D[r.n])}:r);if(c.est){c.est=0;if(num(c.pv)<=0)c.pv=1}}}
  /* a biblioteca de mapas: antes eram três cenas fixas */
  if(!S.v7){S.v7=1;const q=S.sc;for(const k of ['clinica','vazio','img'])if(q[k]){q[k].tp=k;q[k].n=nomeCena(k)}for(const k of ['vazio','img'])if(q[k]&&S.cena!==k&&!q[k].toks.length&&!q[k].itens.length&&!Object.keys(q[k].edges).length&&!(k==='img'&&(S.fundo||temImgV())))delete q[k];if(q.img&&S.fundo)q.img.imr=S.fundo;delete S.fundo;for(const k of ['casa','templo'])q[k]??=MONTA[k]()}S.docs??=DOCS0();if(!S.v8){S.v8=1;for(const c of S.chars)if(c.pc&&GALERIA.includes(c.foto)&&c.kind==='civil')c.kind=c.foto}
  /* rituais guardados antes de as condições valerem */
  /* antes, o poder de NEX 15% era um lembrete escrito na ficha */
  /* nada passa de um jogador para outro: anotação de jogador volta a ser só dele, e papel fora da mesa e sem dono volta para o mestre */
  if(!S.v11){S.v11=1;for(const n of S.notas||[])if(n.por&&!n.pr&&!n.s){const c=Object.keys(S.donos||{}).find(c=>S.apel?.[S.donos[c]]===n.por);if(c)n.pr=c;else n.s=true}for(const d of S.docs||[]){delete d.sec;if(d.vis&&!d.dono&&!d.mesa)d.vis=0}}
  if(!S.v10){S.v10=1;for(const c of S.chars){const h=c.hab?.find(h=>/^Poder de (combatente|especialista|ocultista)$/.test(h.n)&&/^Em NEX 15%/.test(h.d));if(h){c.hab=c.hab.filter(q=>q!==h);c.sobe=[[15,1]]}}}
  if(!S.v9){S.v9=1;for(const c of S.chars)for(const r of c.rit||[]){const q=RIT.find(q=>q.n===r.n);if(q){if(r.t==='outro'&&q.t==='efeito')r.t=q.t;for(const k of ['cd','cp'])if(q[k])r[k]??=[...q[k]]}}}}
const temImgV=()=>{try{return!!localStorage.getItem(KEY+'-img')}catch(e){return false}};migra();
let fundo=null;/* imagem própria do mapa aberto */
const sc=()=>S.sc[S.cena],ch=id=>S.chars.find(c=>c.id===id)||S.best?.find(c=>c.id===id),tk=id=>sc().toks.find(t=>t.c===id),vivo=t=>{const c=ch(t.c);return c&&num(c.pv)>0};
const expl=new Uint8Array(EW*EH_);let svT;
const strip=(k,v)=>k[0]==='_'?undefined:v;
/* névoa: BASE é o que todos conhecem; MEM guarda o que cada agente já viu; expl é o que está na tela */
const BASE=new Uint8Array(EW*EH_);let MEM={};const memDe=c=>MEM[c]??=BASE.slice();
function emp(m){let o='',i=0;while(i<m.length){const v=m[i]?1:0;let n=0;while(i<m.length&&(m[i]?1:0)===v){i++;n++}o+=(v?'+':'-')+n.toString(36)}return o}
function des(s,m){m.fill(0);if(s==='1'){m.fill(255);return m}let i=0;for(const q of (s||'').matchAll(/([+-])([0-9a-z]+)/g)){const n=parseInt(q[2],36);if(q[1]==='+')m.fill(255,i,i+n);i+=n}return m}
function packEx(){if(rede==='jogador')return;const c=sc();c.ex=emp(BASE);c.exs={};for(const k in MEM)if(ch(k))c.exs[k]=emp(MEM[k])}
function readEx(){if(rede==='jogador'){des(sc().ex,expl);return}des(sc().ex,BASE);MEM={};for(const k in sc().exs||{})MEM[k]=des(sc().exs[k],new Uint8Array(BASE.length));escolhe()}
function escolhe(){const h=olheiro();if(!gm){expl.set(h&&S.mem?memDe(h.c):BASE);return}expl.set(BASE);if(S.mem)for(const k in MEM){const m=MEM[k];for(let i=0;i<m.length;i++)if(m[i])expl[i]=255}}
let sujoM=true;const save=()=>{if(rede==='jogador')return;S.t=Date.now();sujoM=true;clearTimeout(svT);svT=setTimeout(flush,300)};
function flush(){clearTimeout(svT);if(rede==='jogador')return;packEx();try{localStorage.setItem(KEY,JSON.stringify(S,strip))}catch(e){dizer('Não consegui salvar neste navegador.',4000)}}
addEventListener('pagehide',flush);
const pilha=[];let ultK='';
function mut(fn,key){if(!key||key!==ultK){packEx();pilha.push(JSON.stringify(S,strip));if(pilha.length>30)pilha.shift()}ultK=key||'';fn();save()}
function desfazer(){if(!pilha.length||busy)return dizer('Nada para desfazer.',1600);const {log,donos,exv}=S;S=JSON.parse(pilha.pop());S.log=log;S.donos=donos;S.exv=(exv||0)+1;ultK='';selIt=null;mira=null;if(!tk(sel))sel=null;readEx();montar();ui();desenhaD();desenhaM();save()}

/* ---------- espaço ---------- */
let E=new Map();const doorA={},EV=new Uint8Array((GW+1)*GH),EH=new Uint8Array(GW*(GH+1)),MV=new Uint8Array(EV.length),MH=new Uint8Array(EH.length),ALTO=new Uint8Array(GW*GH),CHEIO=new Uint8Array(GW*GH);
const casas=i=>{const p=PECAS[i.k];if(!p.w)return[];const q=Math.abs(Math.round(i.r/(PI/2)))%2,w=q?p.h:p.w,h=q?p.w:p.h,o=[];for(let b=0;b<h;b++)for(let a=0;a<w;a++){const x=Math.floor(i.x-w/2+a+.5),y=Math.floor(i.y-h/2+b+.5);if(x>=0&&y>=0&&x<GW&&y<GH)o.push([x,y])}return o};
function solidos(){EV.fill(0);EH.fill(0);MV.fill(0);MH.fill(0);ALTO.fill(0);CHEIO.fill(0);
  for(const [k,t] of E){const [o,x,y]=k.split(','),i=o==='v'?+y*(GW+1)+ +x:+y*GW+ +x,L=o==='v'?EV:EH,M=o==='v'?MV:MH;if(t==='w'){L[i]=M[i]=1}else if(t==='j')M[i]=1;else if(t==='d'){if((doorA[k]??0)<.5)L[i]=1;if(!sc().doors[k])M[i]=1}}
  for(const i of sc().itens)for(const [x,y] of casas(i)){CHEIO[y*GW+x]=1;if(PECAS[i.k].alto)ALTO[y*GW+x]=1}}
function ray(ox,oy,an,max){const dx=Math.cos(an),dy=Math.sin(an),sx=dx>0?1:-1,sy=dy>0?1:-1,tx=Math.abs(1/dx),ty=Math.abs(1/dy);let x=Math.floor(ox),y=Math.floor(oy),mx=(sx>0?x+1-ox:ox-x)*tx,my=(sy>0?y+1-oy:oy-y)*ty,t=0;
  for(let n=0;n<80;n++){if(mx<my){t=mx;if(t>=max)return max;const e=sx>0?x+1:x;if(y>=0&&y<GH&&e>=0&&e<=GW&&EV[y*(GW+1)+e])return t;x+=sx;mx+=tx}else{t=my;if(t>=max)return max;const e=sy>0?y+1:y;if(x>=0&&x<GW&&e>=0&&e<=GH&&EH[e*GW+x])return t;y+=sy;my+=ty}
    if(x<-1||y<-1||x>GW||y>GH)return max;if(x>=0&&y>=0&&x<GW&&y<GH&&ALTO[y*GW+x])return Math.min(max,t+.05)}return max}
const los=(ax,ay,bx,by)=>{const d=Math.hypot(bx-ax,by-ay);return d<.05||ray(ax,ay,Math.atan2(by-ay,bx-ax),d)>=d-.12};
const passa=(x,y,i,j)=>i?!MV[y*(GW+1)+(i>0?x+1:x)]:!MH[(j>0?y+1:y)*GW+x];
const livre=(x,y,me)=>x>=0&&y>=0&&x<GW&&y<GH&&!CHEIO[y*GW+x]&&!sc().toks.some(t=>t!==me&&vivo(t)&&Math.round(t.x)===x&&Math.round(t.y)===y);
/* andar: na diagonal cada casa vale duas (livro, Movimentação); dá para passar por um aliado, mas não parar nele nem atravessar inimigo */
const cruza=(x,y,me)=>x>=0&&y>=0&&x<GW&&y<GH&&!CHEIO[y*GW+x]&&!sc().toks.some(t=>t!==me&&vivo(t)&&Math.round(t.x)===x&&Math.round(t.y)===y&&!(me.c&&t.c&&!!ch(t.c)?.pc===!!ch(me.c)?.pc));
const custoR=p=>{let n=0;for(let i=1;i<p.length;i++)n+=p[i][0]!==p[i-1][0]&&p[i][1]!==p[i-1][1]?2:1;return n};

const LADOS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function anda_(u,lim,alvo){const s=Math.round(u.y)*GW+Math.round(u.x),cu=new Map([[s,0]]),pv=new Map([[s,-1]]),F=[[s]];
  for(let d=0;d<F.length&&d<=lim;d++)for(const k of F[d]||[]){if(cu.get(k)!==d)continue;if(k===alvo)return{cu,pv};const x=k%GW,y=k/GW|0;
    for(const [i,j] of LADOS){const a=x+i,b=y+j,q=b*GW+a,n=d+(i&&j?2:1);if(n>lim||(cu.get(q)??1e9)<=n||!cruza(a,b,u))continue;if(i&&j){if(!passa(x,y,i,0)||!passa(x,y,0,j)||!passa(a,b,-i,0)||!passa(a,b,0,-j)||CHEIO[y*GW+a]||CHEIO[b*GW+x])continue}else if(!passa(x,y,i,j))continue;cu.set(q,n);pv.set(q,k);(F[n]??=[]).push(q)}}
  return{cu,pv}}
function rota(u,tx,ty){if(!livre(tx,ty,u))return null;const alvo=ty*GW+tx,{pv}=anda_(u,400,alvo);if(!pv.has(alvo))return null;const o=[];for(let k=alvo;k>=0;k=pv.get(k))o.unshift([k%GW,k/GW|0]);return o}
const dist=(a,b)=>Math.max(Math.abs(Math.round(a.x)-Math.round(b.x)),Math.abs(Math.round(a.y)-Math.round(b.y)));

/* ---------- luz ---------- */
const nz=(t,s)=>calm?0:Math.sin(t*7.3+s)*.4+Math.sin(t*12.7+s*2.1)*.3+Math.sin(t*23.1+s*3.7)*.3,h1=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};
/* a luz sai da ponta da lanterna, na mão esquerda; encostado numa parede, ela recua junto com o braço */
const LT=[-.4,.7];function ponta(x,y,f){const a=f-PI/2,X=Math.cos(a)*LT[1]-Math.sin(a)*LT[0],Y=Math.sin(a)*LT[1]+Math.cos(a)*LT[0],d=Math.hypot(X,Y),n=Math.atan2(Y,X),q=Math.max(0,Math.min(d,ray(x,y,n,d+.2)-.1));return[x+Math.cos(n)*q,y+Math.sin(n)*q]}
function luzes(t,todas){const o=[];for(const u of sc().toks){const c=ch(u.c);if(!c?.pc||u.off||!vivo(u))continue;const a=u.f-PI/2,cx=u.x+.5,cy=u.y+.5,d=0,[X,Y]=ponta(cx,cy,u.f,1);o.push({x:X,y:Y,z:.75,r:13,c:[4.6,4.1,3.1],d:[Math.cos(a),Math.sin(a)],cone:[.965,.86],own:u,p:0})}
  if(rede==='jogador')for(const l of D.vista?.lz||[]){const a=num(l[2])-PI/2;const [X,Y]=ponta(num(l[0])+.5,num(l[1])+.5,num(l[2]),1);o.push({x:X,y:Y,z:.75,r:13,c:[4.6,4.1,3.1],d:[Math.cos(a),Math.sin(a)],cone:[.965,.86],p:1})}
  sc().itens.forEach((i,n)=>{const l=PECAS[i.k].luz;if(!l||i.off)return;let k=1;if(!calm){if(l.fogo)k=1+nz(t,n*7)*.16;else if(l.tv)k=.55+.6*h1(Math.floor(t*9)+n);else if(l.lento)k=1+Math.sin(t*1.4)*.22;else if(i.pisca){const q=Math.floor(t*14),w=h1(Math.floor(t*.7)+3);k=w>.45?(h1(q)>.5?1:.06):1}}
    let x=i.x,y=i.y,d;if(l.cone){const s=Math.sin(i.r),c=Math.cos(i.r);x-=s*l.dx;y+=c*l.dx;d=[s,-c]}o.push({x,y,z:l.z,r:l.r,c:l.c.map(v=>v*k),d,cone:l.cone,it:i,p:Math.hypot(x-cam.x,y-cam.y)})});
  return o.length>ML&&!todas?o.sort((a,b)=>a.p-b.p).slice(0,ML):o}
const shad=new Float32Array(BINS*(ML+1)*2);let olho=[0,0,0];
function sombras(ls){const P=[];for(const u of sc().toks)if(vivo(u))P.push([u.x+.5,u.y+.5,.2*(PECAS[ch(u.c).kind].s/1.75),u]);for(const i of sc().itens)if(i.k==='arvore')P.push([i.x,i.y,.2]);else if(i.k==='planta')P.push([i.x,i.y,.2]);
  ls.forEach((l,i)=>{const N=P.filter(p=>{const d=Math.hypot(p[0]-l.x,p[1]-l.y);return p[3]!==l.own&&d<l.r+.4&&d>p[2]});for(let b=0;b<BINS;b++){const a=(b+.5)/BINS*TAU-PI,dx=Math.cos(a),dy=Math.sin(a);let g=l.r;for(const p of N){const X=p[0]-l.x,Y=p[1]-l.y,q=X*dx+Y*dy;if(q<0)continue;const e=Math.abs(X*dy-Y*dx);if(e<p[2])g=Math.min(g,q+Math.sqrt(p[2]*p[2]-e*e)*.6)}const k=(i*BINS+b)*2;shad[k]=ray(l.x,l.y,a,l.r);shad[k+1]=g}});
  /* última linha: até onde vai o olhar de quem está vendo */
  const h=olheiro();olho=h?[h.x+.5,h.y+.5,raioV(h)]:[0,0,rede==='jogador'?.01:0];if(h)for(let b=0;b<BINS;b++)shad[(ML*BINS+b)*2]=ray(olho[0],olho[1],(b+.5)/BINS*TAU-PI,olho[2]+1)}
const claro=(ls,x,y)=>sc().amb>.2||ls.some(l=>{const dx=x-l.x,dy=y-l.y,d=Math.hypot(dx,dy);if(d>l.r*.86)return false;if(l.cone&&d>1.3&&(dx*l.d[0]+dy*l.d[1])/d<l.cone[1]+.03)return false;return los(l.x,l.y,x,y)});
const FORA=new Uint8Array(EW*EH_);const exT=new Uint8Array(EW*EH_*2);let exD=true;
/* cada agente enxerga até ALC casas, em linha reta, o que estiver iluminado */
const ALC=10,SOBRA=3500,raioV=h=>vivo(h)?ALC:3;let espia=null;
const olheiro=()=>rede==='jogador'?tk(minha()?.id):gm?null:tk(espia)||sc().toks.find(t=>ch(t.c)?.pc);
function veem(h,u,ls){if(h===u)return true;const d=Math.hypot(h.x-u.x,h.y-u.y);return d<raioV(h)&&los(h.x+.5,h.y+.5,u.x+.5,u.y+.5)&&(d<1.8||claro(ls,u.x+.5,u.y+.5))}
function abre(m,h,ls){const r=raioV(h),X=h.x+.5,Y=h.y+.5;for(let j=Math.max(0,(Y-r)*SUB|0);j<Math.min(EH_,(Y+r)*SUB);j++)for(let i=Math.max(0,(X-r)*SUB|0);i<Math.min(EW,(X+r)*SUB);i++){const k=j*EW+i;if(m[k])continue;const x=(i+.5)/SUB,y=(j+.5)/SUB,d=Math.hypot(x-X,y-Y);if(d<r&&los(X,Y,x,y)&&(d<1.6||claro(ls,x,y)))m[k]=255}}
function ver(){if(S.auto&&S.mem){const ls=luzes(0,1);if(rede==='jogador'){const h=olheiro();if(h)abre(expl,h,ls)}else for(const h of sc().toks)if(ch(h.c)?.pc)abre(memDe(h.c),h,ls)}if(rede!=='jogador')escolhe();subirEx()}
function subirEx(){let a=expl;for(let n=0;n<2;n++){const o=new Uint8Array(a.length);for(let j=0;j<EH_;j++)for(let i=0;i<EW;i++){let s=0,c=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const X=i+x,Y=j+y;if(X>=0&&Y>=0&&X<EW&&Y<EH_){s+=a[Y*EW+X];c++}}o[j*EW+i]=s/c}a=o}for(let k=0;k<a.length;k++){exT[k*2]=a[k];exT[k*2+1]=FORA[k]}exD=true}
let lsQ=[];const visto=u=>{if(gm)return true;const h=olheiro();return!!h&&(rede==='jogador'?u===h||Math.hypot(h.x-u.x,h.y-u.y)<raioV(h)+.5&&los(h.x+.5,h.y+.5,u.x+.5,u.y+.5):veem(h,u,lsQ))};
/* algum agente vê esta peça? */
const vistoJ=(u,ls=luzes(0,1))=>!!ch(u.c)?.pc||sc().toks.some(h=>ch(h.c)?.pc&&veem(h,u,ls)),veAgora=(x,y)=>gm||(h=>!!h&&Math.hypot(h.x+.5-x,h.y+.5-y)<raioV(h)&&los(h.x+.5,h.y+.5,x,y))(olheiro());

/* ---------- placa de vídeo ---------- */
let W=1,H=1,dpr=1,cap=1.6,VR={x:0,y:0,w:1,h:1},cam={x:12.8,y:9.6,z:50},gm=true,gmV=1,flash=0,apagao=0,T0=performance.now(),busy=false,sel='renata',selIt=null,mira=null;
const org=()=>[VR.x+VR.w/2-cam.x*cam.z,VR.y+VR.h/2-cam.y*cam.z],scr=(x,y)=>{const o=org();return[o[0]+x*cam.z,o[1]+y*cam.z]},inv=(x,y)=>{const o=org();return[(x-o[0])/cam.z,(y-o[1])/cam.z]};
const gl=$('gl').getContext('webgl2',{antialias:false,alpha:false});
const COM=`#version 300 es
precision highp float;precision highp int;
uniform vec2 res,org;uniform vec3 eye;uniform vec3 tom;uniform float abre,z,t,gm,amb,flash,lum,grid;uniform int nl;uniform sampler2D alb,mat,shad,expl;uniform vec4 ml[${ML}],md[${ML}];uniform vec3 mc[${ML}];
const vec2 G=vec2(${GW}.,${GH}.);
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.28+vn(p*4.3+7.)*.22;}
float rv=0.;/* o que está iluminado e à vista neste instante */
float vis(vec2 g){return max(rv,smoothstep(.12,.7,max(texture(expl,g/G).r,gm)));}
float olhar(vec2 g){if(eye.z<=0.)return 1.;vec2 d=g-eye.xy;float l=length(d),an=atan(d.y,d.x)/6.2831853+.5,s=0.;for(int j=-3;j<4;j++){s+=smoothstep(0.,.1,texture(shad,vec2(an+float(j)*.0016,(${ML}.+.5)/${ML+1}.)).r+.2-l);}return mix(s/7.*(1.-smoothstep(eye.z*.78,eye.z,l)),1.,gm);}
vec3 luz(vec2 g,vec3 N,vec3 a,float gloss,float obj){
  float ou=texture(expl,g/G).g,ve=olhar(g);vec3 o=a*(mix(vec3(.017,.025,.040),vec3(.055,.085,.14),ou)+vec3(.050,.062,.085)*(1.-ve)+vec3(.62,.63,.66)*amb*mix(.22,1.,ve)+vec3(.17,.185,.215)*gm)*tom;rv=0.;if(ve<.004)return o;vec3 L=vec3(0);float lu=0.;
  for(int i=0;i<nl;i++){vec2 d=ml[i].xy-g;float l=length(d),r=ml[i].w;if(l>r)continue;vec2 u=d/max(l,.001);float k=1.;
    if(md[i].w>0.){float q=dot(-u,md[i].xy);k=smoothstep(md[i].w,md[i].z,q)*(.62+.55*smoothstep(md[i].z,1.,q));k=max(k,.42*exp(-l*l*.85));if(k<.004)continue;}
    float an=atan(-d.y,-d.x)/6.2831853+.5,s=0.,ob=0.,w=.05/max(l,.6);for(int j=-3;j<4;j++){vec2 q=texture(shad,vec2(an+float(j)*w*.16,(float(i)+.5)/${ML+1}.)).rg;s+=smoothstep(0.,.07,q.r+.12-l);ob+=smoothstep(0.,.35,l-q.g-.02);}s/=7.;ob/=7.;
    float x=l/r,at=pow(max(0.,1.-x*x),2.)/(1.+(md[i].w>0.?.05:.17)*l*l);vec3 D=normalize(vec3(d,ml[i].z*(1.+l*.25)));
    float df=max(dot(N,D),0.),sp=pow(max(dot(N,normalize(D+vec3(0,0,1))),0.),54.)*gloss;lu+=max(mc[i].r,max(mc[i].g,mc[i].b))*at*s*k;L+=(a*df*1.4+sp*.7)*mc[i]*at*s*k*(1.-.86*ob*obj);}
  rv=eye.z>0.?abre*ve*max(max(smoothstep(.035,.22,lu),smoothstep(.1,.22,amb)),1.-smoothstep(.75,1.5,length(g-eye.xy))):0.;return o+L*ve*mix(vec3(1.),tom,.3);}
vec3 tone(vec3 c,vec2 p){c*=lum;c+=c*flash*vec3(2.2,.25,.2);c=1.-exp(-c*1.25);c=pow(c,vec3(1./2.2));vec2 q=p/res-.5;c*=1.-dot(q,q)*.45;return c+(hash(p+fract(t*.7))-.5)*.022;}
`;
const VS=`#version 300 es
in vec2 q;out vec2 uv;void main(){uv=vec2(q.x,1.-q.y);gl_Position=vec4(q*2.-1.,0,1);}`;
const FS=COM+`in vec2 uv;out vec4 O;void main(){vec2 p=uv*res,g=(p-org)/z,m=g/G,b=min(g,G-g);vec3 c=vec3(0);float v=0.;
  if(min(b.x,b.y)>0.){vec2 e=vec2(1.3)/vec2(textureSize(alb,0));vec3 a=pow(texture(alb,m).rgb,vec3(2.2));vec4 M=texture(mat,m);
    vec2 n=vec2(texture(mat,m+vec2(e.x,0)).r-texture(mat,m-vec2(e.x,0)).r,texture(mat,m+vec2(0,e.y)).r-texture(mat,m-vec2(0,e.y)).r)*3.2;n+=(vec2(vn(g*30.),vn(g*30.+9.))-.5)*.16;
    if(M.b>.5){vec2 q=g*9.;n=vec2(sin(t*3.+q.x*1.7+vn(q)*6.),cos(t*2.6+q.y*1.9+vn(q+4.)*6.))*.07;}
    c=luz(g,normalize(vec3(-n,1)),a*(.86+.28*vn(g*8.)),M.g,1.);v=vis(g)*smoothstep(0.,.8,min(b.x,b.y));vec2 f=abs(fract(g-.5)-.5)*z;c=mix(c,c*1.35+vec3(.006),(1.-smoothstep(.4,1.2,min(f.x,f.y)))*grid*.75);}
  vec2 w=g*.42;float q=t*.04;vec2 k=vec2(fbm(w+q),fbm(w-q+4.));float s=fbm(w*1.4+k*2.4+vec2(q,-q));vec3 fo=vec3(.0022,.0022,.0034)+vec3(.022,.023,.03)*pow(s,3.6)+vec3(.05,.003,.005)*pow(k.y,6.)*smoothstep(.45,.75,s);
  O=vec4(tone(mix(fo,c,v),p),1);}`;
const SV=COM+`in vec2 q;uniform vec4 pos,fr;uniform vec2 piv;uniform float rot;out vec2 uv,g;out vec2 rc;void main(){vec2 l=(q-.5)*pos.zw-piv;float c=cos(rot),s=sin(rot);rc=vec2(c,s);g=pos.xy+vec2(l.x*c-l.y*s,l.x*s+l.y*c);vec2 p=org+g*z;uv=fr.xy+q*fr.zw;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0,1);}`;
const SF=COM+`in vec2 uv,g;in vec2 rc;uniform float alpha,hit,rim,on;out vec4 O;void main(){vec4 A=texture(alb,uv,-.7);if(A.a<.01)discard;vec2 e=vec2(1.5)/vec2(textureSize(alb,0));
  vec2 n=vec2(texture(mat,uv+vec2(e.x,0)).r-texture(mat,uv-vec2(e.x,0)).r,texture(mat,uv+vec2(0,e.y)).r-texture(mat,uv-vec2(0,e.y)).r)*3.6;n=vec2(n.x*rc.x-n.y*rc.y,n.x*rc.y+n.y*rc.x);vec4 M=texture(mat,uv);
  vec3 a=pow(A.rgb/A.a,vec3(2.2)),c=luz(g,normalize(vec3(-n,1)),a,M.g*.7,rim>0.?0.:.8);float V=rim>0.?1.:vis(g);c=(c+a*rim+a*on*(1.-M.b))*V;c=mix(c,vec3(2.4,.1,.1),hit);O=vec4(tone(c,res*.5),1)*A.a*alpha*V;}`;
const FLUTUA=new Set(['vulto','voltaico','fera','amalgama']),PELADO=new Set(['paciente','zumbi','esqueleto','inscrito']);
/* bote de quem ataca corpo a corpo */
const bote=(u,t)=>{const d=Math.hypot(t.x-u.x,t.y-u.y)||1;u.f=Math.atan2(t.y-u.y,t.x-u.x)+PI/2;u._g={t:performance.now(),x:(t.x-u.x)/d,y:(t.y-u.y)/d}};let R3=null;
function ligar(){const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o},pr=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'q');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};return{p,u:n=>u[n]??=gl.getUniformLocation(p,n)}};
  const bg=pr(VS,FS),sp=pr(SV,SF);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const tex=(w=gl.CLAMP_TO_EDGE)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,w],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
  const im=R3?.im||paintPecas();R3={bg,sp,im,A:tex(),M:tex(),SA:tex(),SM:tex(),SH:tex(gl.REPEAT),EX:tex()};subirT(R3.SA,im[0],true);subirT(R3.SM,im[1])}
/* móveis com imagem entram assim que carregam; até lá valem os desenhados */
async function moveis(){try{const [a,b]=[await genteImagem(R3.im),await moveisImagem(R3.im)];if(a||b){for(const k in mini)delete mini[k];subirT(R3.SA,R3.im[0],true);subirT(R3.SM,R3.im[1]);retratos(document)}}catch(e){}}
function subirT(t,c,pre=false){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)}
const base={};let baseK='';
function paredes(){E=edgesOf(S.cena,sc().edges,sc());for(const [k,t] of E)if(t==='d'&&!(k in sc().doors))sc().doors[k]=0;for(const k in sc().doors)if(E.get(k)!=='d')delete sc().doors[k];else doorA[k]??=sc().doors[k];solidos();
  const sg=assina(sc())+!!fundo;if(base[S.cena]?.sg!==sg){for(const k in base)if(k!==S.cena)delete base[k];base[S.cena]=paintBase(S.cena,fundo,sc());base[S.cena].sg=sg}const [a,m]=base[S.cena],x=cnv(a.width,a.height),y=cnv(a.width,a.height),A=x.getContext('2d'),M=y.getContext('2d');A.drawImage(a,0,0);M.drawImage(m,0,0);A.scale(CELL,CELL);M.scale(CELL,CELL);paintWalls(painter(A,M),E,paredeDe(S.cena,sc()));subirT(R3.A,x);subirT(R3.M,y)}
function montar(){for(const k in doorA)delete doorA[k];Object.assign(doorA,sc().doors);carregaFundo();const P=plantaDe(S.cena,sc()),ceu=P?P.fora!=='rocha':sc().tp==='vazio'&&['grama','areia','terra','asfalto'].includes(sc().piso);for(let j=0;j<EH_;j++)for(let i=0;i<EW;i++)FORA[j*EW+i]=ceu&&letra(P,i/SUB,j/SUB)==='.'?255:0;paredes();ver()}
const quadro=k=>{const i=KS.indexOf(k),r=Math.ceil(KS.length/AT);return[(i%AT)/AT,(i/AT|0)/r,1/AT,1/r]};
function pintar(t){lsQ=luzes(t);sombras(lsQ);gl.viewport(0,0,gl.canvas.width,gl.canvas.height);
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,R3.SH);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,BINS,ML+1,0,gl.RG,gl.FLOAT,shad);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,R3.EX);if(exD){gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,EW,EH_,0,gl.RG,gl.UNSIGNED_BYTE,exT);exD=false}
  const mp=new Float32Array(ML*4),mdr=new Float32Array(ML*4),mc=new Float32Array(ML*3),O=org(),ap=apagao>0?(h1(Math.floor(t*18))>.5?.12:.7):1;lsQ.forEach((l,i)=>{mp.set([l.x,l.y,l.z,l.r],i*4);mc.set(l.c,i*3);if(l.cone)mdr.set([...l.d,...l.cone],i*4)});
  const com=p=>{gl.useProgram(p.p);const u=p.u;gl.uniform2f(u('res'),W,H);gl.uniform2f(u('org'),...O);gl.uniform3f(u('eye'),...olho);gl.uniform3f(u('tom'),...corLuz(sc()));for(const [k,v] of [['z',cam.z],['t',calm?1:t],['gm',gmV],['amb',sc().amb],['flash',flash],['lum',ap],['grid',S.grade?1:0],['abre',S.auto?1:0]])gl.uniform1f(u(k),v);gl.uniform1i(u('nl'),lsQ.length);['alb','mat','shad','expl'].forEach((k,i)=>gl.uniform1i(u(k),i));gl.uniform4fv(u('ml[0]'),mp);gl.uniform4fv(u('md[0]'),mdr);gl.uniform3fv(u('mc[0]'),mc);return u};
  const bind=(a,m)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,a);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,m)};
  gl.disable(gl.BLEND);bind(R3.A,R3.M);com(R3.bg);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);bind(R3.SA,R3.SM);const u=com(R3.sp);
  const q=(k,x,y,r,a=1,px=0,py=0,hit=0,rim=0,on=0,s=1)=>{const p=PECAS[k],z=p.s/.96*s;gl.uniform4f(u('pos'),x,y,z,z);gl.uniform4f(u('fr'),...quadro(k));gl.uniform2f(u('piv'),px,py);gl.uniform1f(u('rot'),r);gl.uniform1f(u('alpha'),a);gl.uniform1f(u('hit'),hit);gl.uniform1f(u('rim'),rim);gl.uniform1f(u('on'),on);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
  const it=i=>{const l=lsQ.find(l=>l.it===i);q(i.k,i.x,i.y,i.r,1,0,0,0,0,l&&!l.cone?Math.min(2.2,Math.max(...l.c)*1.3):0)};
  sc().itens.filter(i=>PECAS[i.k].chao).forEach(it);sc().itens.filter(i=>!PECAS[i.k].chao&&!PECAS[i.k].copa&&i.k!=='luminaria').forEach(it);
  for(const k in sc().doors){const [o,x,y]=k.split(',').map((v,i)=>i?+v:v),a=doorA[k]??0,e=a*a*(3-2*a)*1.5,par=E.get(o==='h'?`h,${x-1},${y}`:`v,${x},${y-1}`)==='d';if(o==='h')par?q('porta',x+1,y,-PI+PI+e,1,.5,0):q('porta',x,y,-e,1,-.5,0);else par?q('porta',x,y+1,PI/2-e,1,.5,0):q('porta',x,y,PI/2+e,1,-.5,0)}
  for(const s of [...sc().toks].sort((a,b)=>vivo(a)-vivo(b))){const c=ch(s.c);if(!c)continue;if(visto(s))s._vt=performance.now();s._v=(s._v??0)+((gm||performance.now()-(s._vt??-1e9)<SOBRA?1:0)-(s._v??0))*.18;const ko=!vivo(s),n=performance.now();
    /* corpo vivo: passo, respiração, golpe e tranco */
    const anda=s._w&&!ko&&!calm;s._p=(s._p||0)+((anda?1:0)-(s._p||0))*.25;const fs=t*13+s.x*3,resp=calm||ko?0:Math.sin(t*1.900+(h1(c.id.length+c.id.charCodeAt(0))*6))*.012,a=s.f-PI/2,ux=Math.cos(a),uy=Math.sin(a);let gx=0,gy=0;
    if(s._g){const k=(n-s._g.t)/360;if(k>=1)delete s._g;else{const e=k<.25?-k*.5:Math.sin((k-.25)/.75*PI)*.42;gx=s._g.x*e;gy=s._g.y*e}}if(s._h){const e=s._h*s._h*.16;gx+=Math.sin(t*60)*.04*s._h-ux*e;gy-=uy*e}
    const X_=s.x+.5+gx,Y_=s.y+.5+gy,al=s._v*(ko?.6:1),esc=grande(c.kind)?PECAS[c.kind].s/1.700:1;
    if(s._p>.03&&!FLUTUA.has(c.kind)){const pe=PELADO.has(c.kind)?'garra':'pe';for(const l of [-1,1]){const d=Math.sin(fs)*l*.24*s._p*esc-.02;q(pe,X_+ux*d-uy*.13*l*esc,Y_+uy*d+ux*.13*l*esc,s.f+l*.12,al,0,0,0,.05,0,esc)}}
    const fl=FLUTUA.has(c.kind)&&!calm&&!ko?Math.sin(t*2.300+s.x)*.05:0;q(c.kind,X_+ux*fl,Y_+uy*fl,s.f+(ko||temC(c,'caido')?1.2:0)+Math.sin(fs)*.075*s._p,al,0,0,(s._h||0)*.7,.17,0,1+resp+Math.abs(Math.cos(fs))*.018*s._p);if(s._h)s._h=Math.max(0,s._h-.05)}
  sc().itens.filter(i=>PECAS[i.k].copa||i.k==='luminaria').forEach(i=>{const p=i.k==='arvore'&&sc().toks.some(k=>Math.hypot(k.x+.5-i.x,k.y+.5-i.y)<1.7);q(i.k,i.x,i.y,i.r,p?.45:i.k==='luminaria'?.8:1,0,0,0,0,lsQ.some(l=>l.it===i&&l.c[1]>.3)?1.6:0)})}

/* ---------- camada viva ---------- */
const ov=$('ov'),X=ov.getContext('2d'),dcv=$('dc'),Y=dcv.getContext('2d');let dice=[],parts=[],floats=[],bolts=[],rumo=null,reg=null,area=null,zonaY=0,traco=null,pertoP=null,hov=null;
const glow=(x,y,r,c,a)=>{const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c+'00');X.globalAlpha=a;X.fillStyle=g;X.fillRect(x-r,y-r,2*r,2*r);X.globalAlpha=1};
function chama(x,y,s,t,k){const n=nz(t,k)*.16;glow(x,y,s*5,'#ffb040',.3);X.save();X.translate(x,y);X.rotate(n);for(const [q,c] of [[1,'#ff8a24'],[.7,'#ffc94a'],[.4,'#fffbe6']]){X.fillStyle=c;X.beginPath();X.moveTo(0,-s*1.5*q);X.bezierCurveTo(s*q*.9,-s*.4*q,s*q*.7,s*.6*q,0,s*.65*q);X.bezierCurveTo(-s*q*.7,s*.6*q,-s*q*.9,-s*.4*q,0,-s*1.5*q);X.fill()}X.restore()}
function estouro(x,y,c,n=26,v=150){if(!calm)for(let i=0;i<n;i++){const a=Math.random()*TAU,s=v*(.3+Math.random());parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1,d:1.2+Math.random()*1.6,c,r:1.2+Math.random()*3})}}
function rot(s,x,y,c='#fff'){X.font='600 15px Barlow,sans-serif';X.textAlign='center';const w=X.measureText(s).width+18;X.fillStyle='#000d';X.fill(RR(x-w/2,y-13,w,26,5));X.fillStyle=c;X.fillText(s,x,y+5)}
function viva(t,dt,real){X.setTransform(dpr,0,0,dpr,0,0);X.clearRect(0,0,W,H);const z=cam.z;
  X.lineCap=X.lineJoin='round';for(const s of [...sc().tra,...(traco?[traco]:[])]){X.strokeStyle=s.c;X.lineWidth=z*.09;X.globalAlpha=.85;X.beginPath();s.p.forEach((p,i)=>X[i?'lineTo':'moveTo'](...scr(...p)));X.stroke()}X.globalAlpha=1;
  zonasV(z,t);for(const i of sc().itens)if(i.k==='vela'&&!i.off&&veAgora(i.x,i.y)){const [x,y]=scr(i.x,i.y);chama(x,y,z*.075,t,i.x*9)}
  const ps=passosV();if(ps?.length){const T=new Set(ps.map(p=>p[1]*GW+p[0])),cor=corDe(ch(sel));X.fillStyle=cor;X.globalAlpha=.13;for(const p of ps){const [x,y]=scr(...p);X.fillRect(x,y,z,z)}X.globalAlpha=.8;X.strokeStyle=cor;X.lineWidth=2;X.beginPath();for(const [a,b] of ps){const l=(x,y,u,v)=>{X.moveTo(...scr(x,y));X.lineTo(...scr(u,v))};if(!T.has(b*GW+a-1)||!a)l(a,b,a,b+1);if(!T.has(b*GW+a+1)||a===GW-1)l(a+1,b,a+1,b+1);if(!T.has((b-1)*GW+a))l(a,b,a+1,b);if(!T.has((b+1)*GW+a))l(a,b+1,a+1,b+1)}X.stroke();X.globalAlpha=1}
  if(mira?.r&&!mira.ar&&tk(sel)){const u=tk(sel),[x,y]=scr(u.x-mira.r,u.y-mira.r),w=(mira.r*2+1)*z;X.strokeStyle='#ff4a50';X.globalAlpha=.55;X.lineWidth=2;X.setLineDash([9,8]);X.beginPath();X.roundRect(x,y,w,w,z*.5);X.stroke();X.setLineDash([]);X.globalAlpha=1}
  if(rumo){const m=custoR(rumo)*1.5,c=custoR(rumo)>folego(ch(gest?.tk?.c||sel)||{})?'#ff6a70':'#fff';rumo.forEach((p,i)=>{if(!i)return;const [x,y]=scr(p[0]+.5,p[1]+.5);X.fillStyle=c;X.globalAlpha=.85;X.beginPath();X.arc(x,y,z*.06,0,TAU);X.fill()});const e=rumo[rumo.length-1],[x,y]=scr(e[0]+.5,e[1]+.5);X.strokeStyle=c;X.lineWidth=2;X.strokeRect(x-z*.46,y-z*.46,z*.92,z*.92);X.globalAlpha=1;rot(m.toLocaleString('pt-BR')+' m',x,y+(e[1]>rumo[0][1]?1:-1)*z*.75,c)}
  if(reg){const a=scr(...reg[0]),b=scr(...reg[1]);X.strokeStyle='#ff4a50';X.lineWidth=3;X.setLineDash([8,7]);X.beginPath();X.moveTo(...a);X.lineTo(...b);X.stroke();X.setLineDash([]);for(const p of [a,b]){X.fillStyle='#ff4a50';X.beginPath();X.arc(...p,5,0,TAU);X.fill()}const d=Math.max(Math.abs(Math.floor(reg[0][0])-Math.floor(reg[1][0])),Math.abs(Math.floor(reg[0][1])-Math.floor(reg[1][1])));rot(`${(d*1.5).toLocaleString('pt-BR')} m, ${d} ${d===1?'casa':'casas'}`,b[0],b[1]-24)}
  if(pertoP){const [o,x,y]=pertoP.split(','),a=scr(+x,+y),b=o==='v'?scr(+x,+y+1):scr(+x+1,+y);X.strokeStyle='#ffffffcc';X.lineWidth=5;X.beginPath();X.moveTo(...a);X.lineTo(...b);X.stroke()}
  if(selIt){const i=selIt,p=PECAS[i.k],[x,y]=scr(i.x,i.y);X.save();X.translate(x,y);X.rotate(i.r);const w=(p.w||p.s*.8)*z,h=(p.h||p.s*.8)*z;X.strokeStyle='#fff';X.lineWidth=2;X.setLineDash([7,6]);X.strokeRect(-w/2,-h/2,w,h);X.restore();X.setLineDash([])}
  for(const u of sc().toks){const c=ch(u.c);if(!c||!vivo(u)||(u._v??0)<.3)continue;const [x,y]=scr(u.x+.5,u.y+.5),r=z*.56*(grande(c.kind)?PECAS[c.kind].s/1.9:1),m=calc(c),vez=S.order[S.turn]===c.id,oc=gm&&!c.pc&&!vistoJ(u,lsQ);X.globalAlpha=u._v*(oc?.6:1);const arc=(q,f,k,w)=>{X.lineWidth=w;X.strokeStyle='#000a';X.beginPath();X.arc(x,y,q,0,TAU);X.stroke();X.strokeStyle=k;if(oc)X.setLineDash([z*.09,z*.09]);X.beginPath();X.arc(x,y,q,-PI/2,-PI/2+TAU*Math.max(0,Math.min(1,f)));X.stroke();X.setLineDash([])};
    arc(r,num(c.pv)/m.pv,corDe(c),Math.max(2,z*.05));if(vez||u.c===sel){X.strokeStyle='#fff';X.lineWidth=1.6;X.setLineDash(vez?[r*.5,r*.285]:[]);X.lineDashOffset=calm?0:-t*9;X.beginPath();X.arc(x,y,r+z*.09,0,TAU);X.stroke();X.setLineDash([])}
    /* o anel fica no chão: o corpo passa por cima dele */
    {const i=KS.indexOf(c.kind),s=PECAS[c.kind].s/.96*z;X.save();X.globalAlpha=1;X.globalCompositeOperation='destination-out';X.translate(x,y);X.rotate(u.f);X.drawImage(R3.im[0],i%AT*TL,(i/AT|0)*TL,TL,TL,-s/2,-s/2,s,s);X.restore();X.globalAlpha=u._v*(oc?.6:1)}
    const n=S.ini?.[c.id];if(n!=null&&S.order.includes(c.id)){const q=Math.max(10,z*.2),a=x+r*.74,b=y-r*.74;X.fillStyle=vez?'#fff':'#0b0b0d';X.beginPath();X.arc(a,b,q,0,TAU);X.fill();X.lineWidth=1.5;X.strokeStyle=vez?'#0b0b0d':'#fff';X.stroke();X.fillStyle=vez?'#0b0b0d':'#fff';X.font=`600 ${q*1.15}px Barlow,sans-serif`;X.textAlign='center';X.fillText(n,a,b+q*.4)}
    marcasC(x,y,r,c,z);
    if(mira?.ok?.includes(u.c)){const q=r+z*.14+(calm?0:Math.sin(t*6)*2);X.strokeStyle=mira.a.t==='cura'?'#9dffb8':'#ff3b44';X.lineWidth=3;for(let i=0;i<4;i++){X.beginPath();X.arc(x,y,q,i*TAU/4+.35+t*.6,i*TAU/4+1.2+t*.6);X.stroke()}}X.globalAlpha=1}
  clima(t,dt);bolts=bolts.filter(b=>{b.p+=dt/b.s;if(b.p>=1){b.fim();return false}const a=scr(...b.a),d=scr(...b.b),x=a[0]+(d[0]-a[0])*b.p,y=a[1]+(d[1]-a[1])*b.p;for(let i=0;i<8;i++)glow(x-(d[0]-a[0])*i*.02,y-(d[1]-a[1])*i*.02,z*(.5-i*.05),b.c,.6-i*.07);return true});
  parts=parts.filter(p=>{p.l-=dt*p.d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.95;p.vy*=.95;if(p.l<=0)return false;X.globalAlpha=p.l;X.fillStyle=p.c;X.beginPath();X.arc(p.x,p.y,p.r*p.l,0,TAU);X.fill();return true});
  floats=floats.filter(f=>{f.l-=dt*.75;if(f.l<=0)return false;const [x,y0]=scr(f.x,f.y),y=y0+8-(1.5-f.l)*(calm?0:cam.z*.55);X.globalAlpha=Math.min(1,f.l*2);X.font=`400 ${sm?27:34}px "Special Elite",monospace`;X.textAlign='center';X.lineWidth=6;X.strokeStyle='#000';X.strokeText(f.t,x,y);X.fillStyle=f.c;X.fillText(f.t,x,y);return true});X.globalAlpha=1;
  /* dados */
  Y.setTransform(dpr,0,0,dpr,0,0);Y.clearRect(0,0,W,H);if(!dice.length||!area)return;const ns=Math.max(1,Math.ceil(real/.022));
  for(let k=0;k<ns;k++){for(const d of dice){passo(d,real/ns,area);if(d.st===2&&!calm&&d.y-d.r<zonaY)d.y+=(zonaY+d.r-d.y)*(area?.pane?.09:.3)}
    for(let i=0;i<dice.length;i++)for(let j=i+1;j<dice.length;j++){const a=dice[i],b=dice[j],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||.01,m=(a.r+b.r)*1.04;if(l<m){const nx=dx/l,ny=dy/l,o=(m-l)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;const v=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(v>0){a.vx-=v*nx*.9;a.vy-=v*ny*.9;b.vx+=v*nx*.9;b.vy+=v*ny*.9;if(v>60)toc(v/500)}}}}
  for(const d of dice){d.x=Math.max(area.x+d.r,Math.min(area.x+area.w-d.r,d.x));d.y=Math.max(area.y+d.r,Math.min(area.y+area.h-d.r,d.y));const al=d.dim?.32:1;Y.globalAlpha=.5*al;Y.fillStyle='#000';Y.beginPath();Y.ellipse(d.x+4+d.z*.35,d.y+6+d.z*.5,d.r*1.02,d.r*.95,0,0,TAU);Y.fill();Y.globalAlpha=al;drawDie(Y,d.s,d.q,d.x,d.y-d.z*.25,d.r*(1+d.z*.004),d.skin,d.lab);Y.globalAlpha=1}}
function passo(d,dt,a){if(d.st===2)return;if(d.st===0){d.age+=dt;d.vz-=900*dt;d.z+=d.vz*dt;if(d.z<0){d.z=0;if(d.vz<-90){d.vz*=-.42;toc(-d.vz/500);d.vx*=.8;d.vy*=.8;d.spin=[Math.random()-.5,Math.random()-.5,(Math.random()-.5)*.6]}else d.vz=0}d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.z===0){const k=Math.pow(.17,dt);d.vx*=k;d.vy*=k}
    for(const [p,v,lo,hi] of [['x','vx',a.x+d.r,a.x+a.w-d.r],['y','vy',a.y+d.r,a.y+a.h-d.r]])if(d[p]<lo&&d[v]<0||d[p]>hi&&d[v]>0){toc(Math.abs(d[v])/600);d[v]*=-.62}
    const sp=Math.hypot(d.vx,d.vy);d.q=Q.n(Q.mul(Q.ax(V.n([-d.vy+d.spin[0]*90,d.vx+d.spin[1]*90,d.spin[2]*60]),(sp+(d.z>0?160:0))*dt/d.r*1.05),d.q));if(sp<72&&d.z===0||d.age>2.2){d.st=1;d.p=0;d.q0=d.q;d.q1=facing(d.s,d.face,(Math.random()-.5)*.5)}}
  else{d.p=Math.min(1,d.p+dt/.34);d.q=Q.sl(d.q0,d.q1,1-Math.pow(1-d.p,3));d.x+=d.vx*dt*(1-d.p);d.y+=d.vy*dt*(1-d.p);d.vx*=.9;d.vy*=.9;d.z=Math.sin(d.p*PI)*5;if(d.p>=1){d.st=2;d.z=0;toc(.12)}}}

/* ---------- rolagem ---------- */
const espera=ms=>new Promise(r=>setTimeout(r,ms));let limpa,dizT;
function dizer(h,ms){clearTimeout(dizT);$('say').innerHTML=h;retratos($('say'));if(ms)dizT=setTimeout(()=>$('say').innerHTML='',ms)}
const skin=c=>c?(c.pc?(SKIN[c.cor]?c.cor:SKIN[c.kind]?c.kind:'civil'):'criatura'):'civil';
function lugar(){const t=$('tray');if(t){const r=t.getBoundingClientRect(),s=$('stage').getBoundingClientRect();return{x:r.left-s.left,y:r.top-s.top,w:r.width,h:r.height,pane:1}}const w=sm?VR.w-76:Math.min(300,VR.w-24),h=164,pg=$('perg'),b=(pg.hidden?$('acao').offsetHeight:Math.max($('acao').offsetHeight,H-pg.offsetTop-10-(sm?54:0)))+(sm?54:0),y=VR.h-h-b-(sm?10:VR.w<1240&&$('say').innerHTML?84:16),C=sm?[[64,92],[64,y]]:[[VR.w-w-14,y],[70,y],[VR.w-w-14,60]];
  const T=sc().toks.filter(t=>(t._v??0)>.3).map(t=>[...scr(t.x+.5,t.y+.5),t.c===sel||t.c===S.order[S.turn]||mira?.ok.includes(t.c)||t._em>performance.now()?6:1]),peso=([x,y])=>T.reduce((s,[a,b,p])=>s+(a>x-24&&a<x+w+24&&b>y-24&&b<y+h+24?p:0),0);let m=C[0],mp=peso(m);for(const c of C)if(peso(c)<mp){m=c;mp=peso(c)}return{x:m[0],y:m[1],w,h}}
/* aba aberta ou tela mudada no meio da rolagem: os dados vão junto */
function realoja(){const e=$('res');if(e.hidden||!area)return;const a=lugar(),dx=a.x-area.x,dy=a.y-area.y;if(!busy&&!!a.pane!==!!area.pane){dice=[];e.hidden=true;return}for(const d of dice){d.x+=dx;d.y+=dy;d.x=Math.min(d.x,a.x+a.w-d.r)}zonaY+=dy;area=a;e.classList.toggle('flo',!a.pane);Object.assign(e.style,{left:a.x+'px',top:a.y+'px',width:a.w+'px',height:a.h+'px'})}
async function jogar(list,mod,rotulo,o={}){busy=true;AUD.toca('lanca');if(calm)toc(.6);
  const val=o.val||list.map(rnd),sec=!o.val&&secreta();let fica=null,soma;if(o.fica){const b=o.fica==='h'?Math.max(...val):Math.min(...val);fica=val.indexOf(b);soma=b}else soma=val.reduce((a,b)=>a+b,0);
  const total=soma+mod,nat=o.fica?soma:list.length===1&&list[0]===20?val[0]:0,v=o.v??(o.ver?.(total,nat)||'');if(!o.val&&!sec)fala('rolo',{l:list,m:mod,r:rotulo,val,f:o.fica||'',s:o.skin||'',v});
  clearTimeout(limpa);if($('tray'))$('pane').scrollTop=0;area=lugar();const e=$('res');e.hidden=false;e.className=area.pane?'':'flo';Object.assign(e.style,{left:area.x+'px',top:area.y+'px',width:area.w+'px',height:area.h+'px'});e.innerHTML='';zonaY=area.y+(area.pane?Math.min(112,area.h*.48):86);
  const D=[];list.forEach((s,id)=>{const v=val[id];if(s===100){const a=v%100/10|0,u=v%10;D.push({id,s:10,face:a||10,lab:n=>n===10?'00':n+'0'},{id,s:10,face:u||10,lab:n=>n===10?0:n})}else D.push({id,s,face:v,lab:s===10?(n=>n===10?10:n):null})});
  const r=Math.min(area.pane?31:25,Math.sqrt(area.w*(area.h-(area.pane?90:84))/(D.length*(area.pane?6.4:8))));dice=D.map((d,i)=>({...d,r,skin:o.skin||'civil',x:area.x+area.w*(.75+Math.random()*.2),y:area.y+area.h*(.75+Math.random()*.2),z:30+Math.random()*40,vz:60,vx:-(420+Math.random()*420),vy:-(360+Math.random()*360),q:Q.n([Math.random()-.5,Math.random()-.5,Math.random()-.5,Math.random()-.5]),spin:[0,0,.3],age:0,st:0}));
  if(calm)dice.forEach((d,i)=>{const n=Math.min(dice.length,5);d.st=2;d.z=0;d.q=facing(d.s,d.face,0);d.x=area.x+area.w/2+((i%n)-(n-1)/2)*r*2.3;d.y=zonaY+r*1.2+(i/n|0)*r*2.2});
  const st=performance.now();while(dice.some(d=>d.st<2)&&performance.now()-st<3600)await espera(40);dice.forEach(d=>{if(d.st<2){d.st=2;d.z=0;d.q=facing(d.s,d.face,.1)}});
  if(o.fica)dice.forEach(d=>d.dim=d.id!==fica);e.innerHTML=`<b>${total}</b><span>${esc(rotulo)}${v?`. ${esc(v)}`:''}${sec?'. Só você viu':''}</span>${mod&&soma?`<small>${soma}${sinal(mod)}</small>`:''}`;e.className=(area.pane?'':'flo ')+'pop'+(nat===20?' crit':nat===1?' bad':'');
  if(nat===20){flash=calm?.4:1;AUD.toca('vinte');dice.forEach(d=>!d.dim&&!area.pane&&estouro(d.x,d.y,'#ff4a50',40,240))}else if(nat===1){if(!calm)apagao=1.1;AUD.toca('um')}
  const cnt={};list.forEach(s=>cnt[s]=(cnt[s]||0)+1);if(!o.val)reg_(rotulo+(v?', '+v[0].toLowerCase()+v.slice(1):''),`${Object.entries(cnt).map(([s,n])=>n+'d'+s).join(' + ')}${mod?sinal(mod):''}: ${val.map((x,i)=>fica===null||i===fica?x:`(${x})`).join(', ')}`,total,sec);
  busy=false;limpa=setTimeout(()=>{if(!area?.pane){dice=[];e.hidden=true}},3400);return{total,nat:nat||0,val}}
const sinal=n=>n<0?' - '+-n:' + '+n;
const reg_=(q,d='',t='',s=secreta())=>{S.log.unshift(s?{q,d,t,s:1}:{q,d,t});S.log.length=Math.min(80,S.log.length);if(aba==='dados')logUi();save()};
const teste=(n,mod,rotulo,o={})=>jogar(n>0?Array(Math.min(n,10)).fill(20):[20,20],mod,rotulo,{...o,fica:n>0?'h':'l'});
async function rolarPer(c,n){const p=perOf(c,n),ex=PER.find(q=>q[0]===n)[2],cP=custoC(c,2),pt_=peritoN(c),cT=custoC(c,pt_[0]),esp=c.pc&&c.classe==='Especialista'&&!peNao(c,cP),so=ex.includes('*')&&!p.t;if(so&&!esp)return recusa(`${n} só pode ser usada por quem é treinado.`,2800);
  const ops=!esp?[]:p.t?c.prt?.includes(n)&&!peNao(c,cT)?[{k:'prt',n:'Somar 1d'+pt_[1],d:`Perito, ${cT} PE`}]:[]:[{k:'ecl',n:'+5, como treinado',d:`Eclético, ${cP} PE`},...[[40,2,10,'veterano'],[75,4,15,'expert']].filter(e=>num(c.nex)>=e[0]&&!peNao(c,cP+e[1])).map(e=>({k:'ec'+e[2],g:'ec',n:`+${e[2]}, como ${e[3]}`,d:`Engenhosidade, ${cP+e[1]} PE`}))];let b=p.b,R=null;
  if(ops.length){R=await naMao(c,{tit:n,sub:`${diz20(p.n,p.b)}.${so?' Você não é treinado: só dá com Eclético.':''}`,l:dadosT(p.n),m:p.b,sk:skin(c),ops,canc:1});if(!R)return;if(so&&!R.e.length)return recusa(`${n} só pode ser usada por quem é treinado.`,2800);if(R.e.length){const e=R.e.includes('ec15')?[15,cP+4]:R.e.includes('ec10')?[10,cP+2]:R.e[0]==='ecl'?[5,cP]:[0,cT];mut(()=>gastaPE(c,e[1]));b+=e[0]}}
  const r=await teste(p.n,b,`${c.nome}, ${n}`,{skin:skin(c)});if(R?.e[0]==='prt'){await pausa();const x=await jogar([pt_[1]],r.total,`${c.nome}, ${n} com Perito`,{skin:skin(c)});return x}return r}
function formula(f,mult=1){const s=String(f).toLowerCase().replace(/\s+/g,'');if(!/^\d*d\d+([+-](\d*d\d+|\d+))*$/.test(s))return null;const L=[];let m=0;for(const [,g,n,d,k] of s.matchAll(/([+-]?)(?:(\d*)d(\d+)|(\d+))/g)){if(k!==undefined)m+=(g==='-'?-1:1)*k;else{if(g==='-')return null;const q=(n===''?1:+n)*mult;if(![4,6,8,10,12,20,100,3,2].includes(+d)||q<1||q>30)return null;for(let i=0;i<q;i++)L.push(+d)}}if(L.length>30)return null;return[L,m]}
/* d3 e d2 usam um d6 dividido */
const rolaF=async(f,rotulo,o={},mult)=>{const p=formula(f,mult);if(!p){recusa('Escreva os dados assim: 2d6+3.');return null}if(p[0].some(d=>d<4)){const v=p[0].map(d=>rnd(d)),t=v.reduce((a,b)=>a+b,0)+p[1];reg_(rotulo,`${f}: ${v.join(', ')}`,t);avisa(`${rotulo}: ${t}`,2600);return{total:t}}return jogar(p[0],p[1],rotulo,o)};

/* ---------- ações ---------- */
const flu=(u,t,c)=>{floats.push({t,x:u.x+.5,y:u.y+.5,c,l:1.5});if(t[0]==='-'){u._h=1;estouro(...scr(u.x+.5,u.y+.5),c==='#8fb0ff'?c:'#8d0c14')}somFlu(u,t,c);fala('flu',{c:u.c,t,cor:c})};
const raio=(u,t,cor)=>{fala('raio',{a:u.c,b:t.c,cor});return calm?0:Promise.race([espera(700),new Promise(f=>bolts.push({a:[u.x+.5,u.y+.5],b:[t.x+.5,t.y+.5],c:cor,p:0,s:.25,fim:f}))])};
const naoPode=(c,u,a)=>!vivo(u)?c.nome+' está morrendo.':naoAge(c)&&a.t!=='mental'?naoAge(c):a.chao?`${a.n} está no chão. Pegue antes de usar.`:c.pc&&a.t==='atk'&&temC(c,'agarrado')&&!leve(a)?`${c.nome} está agarrado e só consegue usar armas leves.`:a.pe&&num(c.pe)<a.pe?`Faltam PE para ${a.n}.`:a.pe?peNao(c,a.pe,a.rit):'';
/* limite de PE por turno: passar dele só com uma única habilidade no turno */
const peNao=(c,q,rit)=>{const g=lutando(c)?num(gasto(c).pe):0,em_=temH(c,'Encarar a Morte'),l=calc(c).lim+(em_&&lutando(c)?em_.af?3:1:0)+(rit&&temH(c,'Presença Poderosa')?num(c.at.PRE):0);return num(c.pe)<q?'Faltam PE.':g&&g+q>l?`${c.nome} já gastou ${g} PE neste turno, e o limite é ${l}.`:''},gastaPE=(c,q)=>{c.pe=Math.max(0,num(c.pe)-q);gasta(c,{pe:num(gasto(c).pe)+q})};
/* criatura grande ocupa mais espaço: a distância conta até a borda dela */
const distA=(u,t)=>u===t?0:Math.max(1,dist(u,t)-(u.c&&grande(ch(u.c)?.kind)?1:0)-(grande(ch(t.c)?.kind)?1:0));
const linha=(u,t)=>[[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]].some(([a,b])=>los(Math.round(u.x)+.5,Math.round(u.y)+.5,Math.round(t.x)+.5+a,Math.round(t.y)+.5+b));
/* tiro vai até o dobro do alcance, com 5 a menos */
const longeA=a=>a.t==='atk'&&a.p==='Pontaria'&&num(a.r)>1,alcM=a=>(num(a.r)||1)*(longeA(a)?2:1);
/* arma ágil: o agente usa o maior entre Força e Agilidade */
const perA=(c,a)=>{const p=perOf(c,a.p||'Luta');if(c.pc&&dArma(a).z==='a'){const n=num(c.at.AGI)+penaD(todasC(c),a.p||'Luta','AGI');if(n>p.n){p.n=n;p.a='AGI'}}return p};
/* um aliado do outro lado do alvo */
const flanco=(u,t)=>{const s=(a,b)=>Math.sign(Math.round(a)-Math.round(b));return sc().toks.some(q=>q!==u&&q!==t&&vivo(q)&&ch(q.c)&&!!ch(q.c).pc===!!ch(u.c)?.pc&&distA(q,t)<=1&&s(t.x,u.x)===s(q.x,t.x)&&s(t.y,u.y)===s(q.y,t.y))};
/* resistência e vulnerabilidade da criatura: devolve o dano que entra */
const VENCE={Sangue:'Conhecimento',Conhecimento:'Energia',Energia:'Morte',Morte:'Sangue'};
/* resistências que vêm de poderes */
const rdP=(k,tp)=>!k.pc||k.stub?0:Math.max(ELE[tp]&&temH(k,'Inabalável')?10:0,temH(k,'Inquebrável')&&num(k.pv)>0&&num(k.pv)<=calc(k).pv/2?5:0,...(k.hab||[]).filter(h=>h.n==='Resistir a Elemento'&&h.q===tp).map(()=>k.afin===tp?20:10)),resM=(k,q)=>temH(k,'Inabalável')?Math.max(0,q-10):q;
function entraD(k,q,tp){if(temC(k,'petrificado'))q=Math.max(0,q-10);if(k.vul&&k.vul===tp){q*=2;avisa(`${k.nome} é vulnerável a ${tp}: ${q} de dano.`,2600)}const r=Math.max(num(k.rd?.[tp]),rdP(k,tp));if(r){const d=Math.min(q,r);q-=d;reg_(`${k.nome} resiste`,`${d} de dano a menos`);avisa(`${k.nome} resiste: ${d} de dano a menos.`,2600)}return q}
async function massivo(k,t,q){if(!k.pc||!vivo(t)||q<calc(k).pv/2)return;await pausa();const dt=15+2*Math.floor(q/10),r=await testeR(k,'Fortitude',dt,'dano massivo');if(r.total>=dt||r.nat===20||!vivo(t))return;k.pv=0;k.mor=0;k.est=0;reg_(k.nome+' está morrendo');avisa(`${k.nome} não aguentou o golpe e está morrendo.`,3200);save();ui()}
const serve=(c,a,t)=>(vivo(t)||a.t==='cura'&&ch(t.c)?.pc)&&(a.t==='cura'?!!ch(t.c).pc===!!c.pc:!!ch(t.c).pc!==!!c.pc),porQue=(u,c,a,t)=>!serve(c,a,t)?'não serve':distA(u,t)>alcM(a)?'longe':linha(u,t)?'':'parede';
const alcanca=(u,c,a,t)=>!porQue(u,c,a,t);
/* a casa mais perto de onde o golpe alcança, se der para chegar lá neste turno */
function chega(u,c,a,t){let m=null,md=1e9;for(const [k,d] of area_(u,Math.min(folego(c),20)))if(d&&d<md){const p={c:u.c,x:k%GW,y:k/GW|0};if(!porQue(p,c,a,t)){m=[p.x,p.y];md=d}}return m}
const acoes=c=>[...(c.atk||[]).map(a=>({...a,t:a.t||'atk',e:'#aeb3bb'})),...(c.rit||[]).filter(r=>['dano','cura','efeito','area'].includes(r.t)).map(r=>({...r,rit:1,e:ELE[r.el]||'#fff',pe:peRit(c,r)})),...equipaA(c)];
const vezNao=c=>!lutando(c)||naVez(c)||rede!=='jogador'?'':`Espere a sua vez. Agora é a vez de ${ch(S.order[S.turn])?.nome||'algo no escuro'}.`,padraoNao=c=>rede==='jogador'?padNao(c):'';
function usar(i,so){const c=ch(sel),u=tk(sel),a=acoes(c)[i];if(!u||!a||!meu(c))return;if(mira?.i===i&&!so){mira=null;dizer('');return barra()}mira=null;barra();const no=naoPode(c,u,a)||vezNao(c)||padraoNao(c);if(no)return dizer(esc(no),3200);if(a.ar)return miraArea(i,a,so);
  const V=sc().toks.filter(t=>((t._v??0)>.3||t===u)&&serve(c,a,t)&&(!so||t.c===so)).sort((p,q)=>distA(u,p)-distA(u,q)),r=num(a.r)||1;
  if(!V.length)return dizer(a.t==='cura'?'Ninguém para curar por aqui.':c.pc?'Nenhuma criatura à vista. Aponte a lanterna para achar uma.':'Nenhum agente à vista.',3400);
  const L=V.map(t=>{const q=porQue(u,c,a,t);return{t,q,p:q?chega(u,c,a,t):null}}),ok=L.filter(l=>!l.q||l.p);if(so&&ok.length)return mira={a,i,ok:[so],p:Object.fromEntries(ok.map(l=>[so,l.p]))},alvo(so);
  const txt=({t,q})=>q==='parede'?'tem algo na frente':`está a ${m1(distA(u,t))}`,nao=L.filter(l=>l.q&&!l.p).slice(0,3);
  if(!ok.length)return dizer(`<span><b>${esc(a.n)}</b> alcança ${m1(r)}. ${nao.map(l=>`${esc(ch(l.t.c).nome)} ${txt(l)}`).join('. ')}.</span>`,5200);
  mira={a,i,r,ok:ok.map(l=>l.t.c),p:Object.fromEntries(ok.map(l=>[l.t.c,l.p]))};dizer(`<div class="alv"><p><b>${esc(a.n)}</b>${a.t==='cura'?'Em quem?':'Escolha o alvo aqui ou no mapa.'}</p>${ok.map(({t,p})=>`<button class="al ${a.t==='cura'?'cura':''}" data-t="${esc(t.c)}">${cara(ch(t.c),48)}<span><b>${esc(ch(t.c).nome)}</b>${(a.t==='cura'&&!ch(t.c).stub?`PV ${num(ch(t.c).pv)}/${calc(ch(t.c)).pv}, `:a.t==='cura'?estado(ch(t.c)).toLowerCase()+', ':'')+(p?'chega perto e '+(a.t==='cura'?'cura':'ataca'):t===u?'você':'a '+m1(distA(u,t)))}</span></button>`).join('')}<button class="b t" data-t="">Cancelar</button></div>`);barra()}
function alvo(id){const m=mira;mira=null;dizer('');barra();if(!m||!id)return;const p=m.p?.[id];if(p)agir('andar',{c:sel,x:p[0],y:p[1]});return agir('usar',{c:sel,i:m.i,t:id})}
/* tocar numa criatura: escolhe com o que atacar */
function encara(id){const t=tk(id),c=minha(),u=c&&tk(c.id);if(!t||!u)return;sel=c.id;selIt=null;mira=null;barra();const L=acoes(c).map((a,i)=>[a,i]).filter(([a])=>a.t!=='cura'&&!a.chao),ja=vezNao(c)||padraoNao(c);dizer(`<div class="alv"><p>${cara(ch(id),48)}<b>${esc(ch(id).nome)}</b>a ${m1(distA(u,t))}</p>${chipsC(ch(id))}${!vivo(t)?'<span>Caiu.</span>':ja?`<span>${esc(ja)}</span>`:L.map(([a,i])=>`<button class="b r" data-atq="${i}" data-em="${esc(id)}">${esc(a.n)}</button>`).join('')+(vivo(t)?`<button class="b" data-mno="${esc(id)}">Manobras</button>`:'')}<button class="b t" data-t="">Fechar</button></div>`)}
let emAcao=false;const ocupado=()=>busy||emAcao||girando;
/* tocar num colega: quem é e como está, sem perder a própria barra */
const estado=c=>{const v=num(c.pv)/(calc(c).pv||1);return v<=0?c.pc?c.est?'Estável, caiu':'Morrendo':'Caído':v<=.5?'Ferimentos graves':v<1?'Ferimentos leves':'Sem ferimentos'};
function colega(id){const c=ch(id),u=tk(id),eu_=minha();if(!c||c.id===eu_?.id)return centrar(id);if(mira){const p=$('say').querySelector('.alv p');if(p)p.lastChild.textContent=c.nome+' não é um alvo agora.';return}if(u)centrar(id);dizer(`<div class="alv"><p>${cara(c,48)}<b>${esc(c.nome)}</b>${c.pc?estado(c):'Fora de vista'}${u&&tk(eu_?.id)?`, a ${m1(distA(tk(eu_.id),u))}`:''}</p>${chipsC(c)}${socorre(c,u,eu_)}${ajudaB(c,u,eu_)}</div>`,socorre(c,u,eu_)||ajudaB(c,u,eu_)||condsDe(c).length?9000:3200)}
/* colega caído ao lado: Medicina DT 20 encerra a condição */
const socorre=(c,u,e)=>c.pc&&u&&e&&!vivo(u)&&!c.est&&tk(e.id)&&vivo(tk(e.id))&&distA(tk(e.id),u)<=1?`<button class="b r" data-soc="${esc(c.id)}">Socorrer, Medicina DT ${20+5*num(c.soc)}</button>`:loucoP(c,u,e)?`<button class="b r" data-cal="${esc(c.id)}">Acalmar, Diplomacia DT ${20+5*num(c.cal)}</button>`:'',loucoP=(c,u,e)=>c.pc&&u&&vivo(u)&&(c.stub?c.lo:num(c.san)<=0)&&e&&tk(e.id)&&vivo(tk(e.id))&&distA(tk(e.id),u)<=1;
async function atacar(cid,i,id,de,x={}){const a0=acoes(ch(cid)||{})[i];if(a0?.ar){const t=tk(id);return t&&explode(cid,i,t.x,t.y,de)}emAcao=true;try{const v=num(acoes(ch(cid)||{})[i]?.v)||1;for(let n=0;n<v;n++){const o={...x,seg:n};await golpeia(cid,i,id,de,o);if(!o.foi||!tk(id)||!vivo(tk(id))||!tk(cid)||!vivo(tk(cid)))break;if(n<v-1)await pausa()}}finally{emAcao=false;ui()}}
/* ataque: alvo, reação de quem é atacado, dado na mão, dano, contra-ataque */
async function golpeia(cid,i,id,de,x={}){const c=ch(cid),u=tk(cid),t=tk(id),k=ch(id),a=c&&acoes(c)[i];if(!u||!t||!a||!k)return;for(let n=0;n<80&&(u._w||t._w);n++)await espera(80);const q=porQue(u,c,a,t),no=naoPode(c,u,a)||(de&&!x.contra&&lutando(c)?(!naVez(c)?'Espere a sua vez.':!x.seg&&a.t!=='mental'?padNao(c):''):'')||(q==='longe'?`${k.nome} está a ${m1(distA(u,t))}, e ${a.n} alcança ${m1(alcM(a))}.`:q==='parede'?`Tem algo entre você e ${k.nome}.`:q&&!x.torto?'Esse alvo não serve.':'');if(no)return recusa(no,3600);if(u!==t)u.f=Math.atan2(t.y-u.y,t.x-u.x)+PI/2;u._em=t._em=performance.now()+9000;girou=true;barra();
  const caiu=()=>!ch(cid)||!ch(id)||!tk(cid)||!tk(id),usou=()=>{x.foi=1;if(!x.contra)mut(()=>gasta(c,{p:1}));barra()},sk=skin(c),caraK=idCara(k),sub=t=>x.contra?'Contra-ataque. '+t:t;
  const fere=(q,campo='pv')=>machuca(k,t,q,campo);
  const dano=async(tit,f,mult=1,m=0,o={})=>{const p=formula(f,mult);if(!p)return recusa('O dano desse ataque está escrito errado na ficha.');if(m)f+=(m>0?'+':'')+m;await naMao(o.de||c,{cara:o.cara??caraK,tit,sub:`${f.replace(/([+-])/g,' $1 ')}${mult>1?`, com os dados vezes ${mult}`:''}.`,l:p[0],m:p[1]+m,sk,bt:o.bt||'Rolar dano'});if(caiu())return;return rolaF(f,o.rot||`Dano de ${c.nome} em ${k.nome}`,{skin:sk},mult)};
  if(a.rit||a.t==='efeito'){const dt=dtA(c,a),me_=a.t==='cura'?maisCura(c):0,cond=a.cd?nC(a.cd[0]).toLowerCase():'';
    const r=await naMao(c,{cara:caraK,tit:a.t==='cura'?`${a.n}: ${k.nome}`:`${a.n} em ${k.nome}`,sub:[a.pe?`Gasta ${a.pe} PE`:'',a.d?`${a.d.replace(/([+-])/g,' $1 ')}${a.t==='cura'?`${me_?` + ${me_} da Técnica Medicinal`:''} de cura`:' de dano'}`:'',a.res?`${a.res} DT ${dt} ${a.d?`reduz à metade${cond?` e evita ficar ${cond}`:''}`:`ou fica ${cond}`}`:cond?`Deixa ${cond}`:''].filter(Boolean).join('. ')+'.',...(a.d?diziF(a.d):{l:[],m:0}),sk,bt:a.rit?'Conjurar':'Usar',canc:1});if(!r||caiu())return;usou();if(a.pe)mut(()=>gastaPE(c,a.pe));if(a.gr)gastaIt(c,a.gr);barra();sonoro(a.rit?SONS['r'+a.el]?'r'+a.el:'rConhecimento':'rEnergia',u);if(u!==t)await raio(u,t,a.e);
    if(a.t==='cura'){const r=await rolaF(a.d+(me_?'+'+me_:''),`${a.n}: ${k.nome}`,{skin:sk});if(r)cura(k,t,r.total)}
    else{const r=a.d?await rolaF(a.d+(a.rit&&temP(c,'Ritual Potente')&&num(c.at.INT)?'+'+num(c.at.INT):''),`${a.n} de ${c.nome} em ${k.nome}`,{skin:sk}):{total:0};if(!r)return;let q=r.total,ps=false;if(a.res){await pausa();const v=await testeR(k,a.res,dt,a.n,a.el||'',a.d?1:0);ps=v.total>=dt||v.nat===20;if(ps&&q){q=Math.floor(q/2);reg_(`${k.nome} resistiu: ${a.n} cai à metade`,`${r.total} de dano vira ${q}`,q);avisa(`${k.nome} resistiu: ${q} de dano.`,2600)}}
      if(ps&&a.dp){await pausa();q=(await rolaF(a.dp,`${a.n}, efeito menor em ${k.nome}`,{skin:sk}))?.total||0}if(!ps&&a.mata)q=Math.max(q,num(k.pv));if(ps&&a.mata)q=r.total;if(a.d){q=a.mata?q:entraD(k,q,a.el||a.tp);if(q){fere(q);if(a.suga&&vivo(u))cura(c,u,Math.floor(q/2));await massivo(k,t,q)}else flu(t,'Resistiu','#dfe3e8')}else if(ps)flu(t,'Resistiu','#dfe3e8');const e=ps?a.cp:a.cd;if(e&&vivo(t)&&!caiu())poeC(k,e[0],{t:durC(e[1]),...(e[2]||{}),dt})}
    if(c.pc&&a.rit&&a.el!=='Medo'){await pausa();await custoP(c,a.pe)}return}
  if(a.t==='cura'){if(!await naMao(c,{cara:caraK,tit:`${a.n}: ${k.nome}`,sub:a.d,...diziF(a.d),sk,canc:1})||caiu())return;usou();if(a.pe)mut(()=>gastaPE(c,a.pe));if(a.uni)mut(()=>{c.atk=c.atk.filter((q,j)=>j!==i);const v=(c.inv||[]).find(q=>q.n===a.n);if(v){if(num(v.q)>1)v.q--;else c.inv=c.inv.filter(q=>q!==v)}});const r=await rolaF(a.d,`${a.n}: ${k.nome}`,{skin:sk});if(r)cura(k,t,r.total);return}
  /* presença perturbadora: não gasta ação, vale uma vez por cena para cada agente */
  if(a.t==='mental'){if(num(a.nx)&&num(k.nex)>=num(a.nx))return recusa(`${k.nome} tem NEX ${num(k.nex)}% e já não sente essa presença.`,3200);if(k.viu?.includes(c.nome))return recusa(`${k.nome} já encarou ${c.nome} nesta cena.`,3000);mut(()=>(k.viu??=[]).push(c.nome));sonoro('rMedo',u);if(monstro(c))sonoro(vozDe(c),u,{d:.35});const dt=num(a.dt),r=await testeR(k,'Vontade',dt,a.n,'Medo',1),ps=r.total>=dt||r.nat===20;await pausa();const d=await dano(ps?'Dano mental, metade':'Dano mental',a.d,1,0,{rot:`Dano mental em ${k.nome}`});if(d){const q=ps?Math.floor(d.total/2):d.total;if(ps)reg_(`${k.nome} resistiu: metade`,`${d.total} vira ${q}`,q);const q2=resM(k,q);if(q2)fere(q2,'san');else if(q)flu(t,'Resistiu','#dfe3e8')}return}
  /* ataque com arma */
  const cb=corpo(a),seg_=cb?null:sc().toks.find(q=>q!==t&&q!==u&&vivo(q)&&(guardaC(k,'agarrado')?.d===q.c||guardaC(ch(q.c),'agarrado')?.d===id));
  if(seg_&&!x.torto){await pausa();const r=await jogar([6],0,`Tiro no meio do agarrão`,{skin:sk,ver:v=>v<4?`Vai em ${ch(seg_.c).nome}`:'No alvo certo'});await pausa();if(r.total<4)return golpeia(cid,i,seg_.c,de,{...x,torto:1})}
  const cob=cobre(u,t,a),aj=defesaC(k,a,cob,cid)-calc(k).def,mis=temC(k,'indefeso')&&cb&&distA(u,t)<=1&&!x.contra&&!x.torto,g=k.pc&&!x.contra&&!naoAge(k)?await reage(c,u,k,t,a,aj):'';if(caiu())return;const m=calc(k),def=(g==='esq'?m.esq:m.def)+aj,p=perA(c,a),W=dArma(a),dd=distA(u,t),mg=(num(a.m)||20)-(temH(c,'Golpe de Sorte')?1:0),es=c.pc&&c.classe==='Combatente'?[[85,5,20],[55,4,15],[25,3,10],[0,2,5]].map(e=>[e[0],custoC(c,e[1]),e[2]]).find(e=>num(c.nex)>=e[0]).map((v,i)=>i===2&&cb&&temH(c,'Potência Máxima')?v*2:v):null,ops=es?[{k:'ea',g:'e',m:es[2],n:`+${es[2]} no ataque`,d:`Ataque especial, ${es[1]} PE`},{k:'ed',g:'e',n:`+${es[2]} no dano`,d:`Ataque especial, ${es[1]} PE`}].map(o=>peNao(c,es[1])?{...o,x:1,d:num(c.pe)<es[1]?`Faltam PE, custa ${es[1]}`:'Limite de PE do turno'}:o):[],nt=[];
  {const s=todasC(c),n=a.p||'Luta',e=penaD(s,n,p.a,cb?'c':'d')-penaD(s,n,p.a),de_=condsDe(c).filter(k=>['caido','agarrado','enredado','ofuscado','abalado','apavorado','fraco','debilitado','fatigado','exausto','cego'].includes(k)).map(k=>nC(k).toLowerCase());p.n+=e;if(penaD(s,n,p.a,cb?'c':'d')<0&&c.pc)nt.push(`Dados a menos por estar ${juntaN(de_)}`)}
  if((a.p||'')==='Pontaria'&&!guardaC(c,'mirando')&&!temH(c,'Tiro Certeiro')&&sc().toks.some(q=>q!==t&&ch(q.c)&&!!ch(q.c).pc!==!!k.pc&&vivo(q)&&distA(q,t)<=1)){p.n--;nt.push('Um dado a menos: o alvo está em corpo a corpo')}
  if(longeA(a)&&dd>num(a.r)){p.b-=5;nt.push('5 a menos pela distância')}if(cb&&flanco(u,t)){p.n++;nt.push('Um dado a mais: o alvo está flanqueado')}if(x.inv){p.n++;nt.push('Um dado a mais pela investida')}if(cob)nt.push(`O alvo tem cobertura: ${cob}`);if(c.pc&&W.z==='u')ops.push({k:'raj',n:'Rajada',d:'Um dado a menos no ataque, um dado a mais de dano'});
  if(mis)ops.unshift({k:'mis',n:'Golpe de misericórdia',d:turnoLivre(c)?'Crítico certo e pode matar. Usa o turno todo':'Precisa do turno todo',x:turnoLivre(c)?0:1});
  const bD0=danoF(c,a),R=await naMao(c,{cara:caraK,tit:`${a.n} em ${k.nome}`,sub:sub([diz20(p.n,p.b),...nt,c.pc?'':`Precisa de ${def}${g==='esq'?', com a esquiva':''}`].filter(Boolean).join('. ')+'.'),l:dadosT(p.n),m:p.b,sk,ops,bt:'Rolar ataque',canc:g?0:1});if(!R||caiu())return;const letal=R.e.includes('mis')&&mis;usou();if(letal)mut(()=>gasta(c,{m:9}));const bA=R.e.includes('ea')?es[2]:0,bD=(R.e.includes('ed')?es[2]:0)+bD0;if(bA||R.e.includes('ed'))mut(()=>gastaPE(c,es[1]));const raj=R.e.includes('raj');if(raj)p.n--;
  if(guardaC(k,'fintado')?.d===cid)tiraC(k,'fintado');const ok=(v,n)=>letal||n===20||v>=def,cr=(v,n)=>letal||ok(v,n)&&n>=mg,r=letal?{total:99,nat:0}:await teste(p.n,p.b+bA,`${c.nome}, ${a.n}${x.contra?', contra-ataque':''}${bA?', ataque especial':''}`,{skin:sk,ver:(v,n)=>cr(v,n)?'Crítico!':ok(v,n)?'Acertou':g==='esq'&&v>=m.def+aj?'Esquivou':'Errou'});let bt_=ok(r.total,r.nat);
  /* cegueira e fumaça: metade dos golpes certos se perde */
  if(bt_&&!letal&&(temC(c,'cego')||naZona(t,'fumaca'))){await pausa();const f=await jogar([10],0,`${c.nome} não enxerga o alvo`,{skin:sk,ver:v=>v<6?'O golpe passa longe':'Acertou assim mesmo'});if(f.total<6)bt_=false}
  const bate=()=>bt_&&sonoro(cr(r.total,r.nat)?'critico':somFere(a),t,{d:cb?.13:.04});if(cb&&u!==t){bote(u,t);fala('bote',{a:u.c,b:t.c});sonoro(somGolpe(a),u);bate();await espera(calm?0:170)}else{sonoro(somGolpe(a),u);bate();if(bt_)await raio(u,t,'#fff2c0')}
  if(!bt_){flu(t,g==='esq'&&r.total>=m.def+aj?'Esquivou':'Errou','#dfe3e8');if(!x.contra&&k.pc&&g!=='nao'){await pausa();await revida(c,u,k,t,a)}return}
  await pausa();const d=await dano(cr(r.total,r.nat)?`Crítico em ${k.nome}!`:`Acertou ${k.nome}`,(raj?1:0)+(cb&&temH(c,'Golpe Pesado')?1:0)?a.d.replace(/(\d+)d/,(q,n)=>+n+(raj?1:0)+(cb&&temH(c,'Golpe Pesado')?1:0)+'d'):a.d,cr(r.total,r.nat)?(num(a.x)||2)+(temH(c,'Golpe de Sorte')?.af?1:0):1,bD);if(!d)return;let dn=Math.max(1,d.total);if(cr(r.total,r.nat)&&!cb&&(a.tp||W.tp)==='B'&&temH(c,'Atirar para Matar')){const f=formula(a.d,num(a.x)||2);if(f){dn=f[0].reduce((s,v)=>s+v,0)+f[1]+bD;avisa(`Atirar para matar: ${dn} de dano.`,2600)}}if(W.z==='m'&&dd>6){dn=Math.max(1,Math.floor(dn/2));avisa('Longe demais para a espingarda: metade do dano.',2600)}dn=entraD(k,dn,a.tp||W.tp);if(!dn)return flu(t,'Resistiu','#dfe3e8');if(g==='blo'){const b=Math.min(dn,m.blo);dn-=b;if(dn)sonoro('bloqueio',t);avisa(`${k.nome} bloqueou ${b} de dano.`,2800);if(!dn)return flu(t,'Bloqueou','#dfe3e8')}fere(dn);await massivo(k,t,dn);if(letal&&vivo(t)&&!caiu()){await pausa();const lim=k.pc||num(k.vd)>=80?1:3,f=await jogar([4],0,`Golpe de misericórdia em ${k.nome}`,{skin:sk,ver:v=>v<=lim?'Não resiste':'Ainda respira'});if(f.total<=lim){machuca(k,t,num(k.pv));if(k.pc)k.mor=2}}if(x.contra&&naVez(k)&&!vivo(t)&&S.order.length){const v=S.order[S.turn];setTimeout(()=>{if(S.order[S.turn]===v&&!vivo(tk(v)||{c:v}))passar()},calm?300:2200)}}
const maisCura=c=>c.of&&c.origem==='Agente de Saúde'?num(c.at.INT):0,cura=(k,t,q)=>{if(temC(k,'podre'))return flu(t,'Não cura','#a9a9b4');k.pv=Math.min(calc(k).pv,num(k.pv)+q);k.mor=0;k.est=0;flu(t,'+'+q,'#a6ffbf');save();ui()};
/* resistir: o agente rola na mão, a criatura rola sozinha */
async function testeR(k,n,dt,oque,el='',mt=0){const p=perOf(k,n);if(el&&!k.pc)p.n+=el===k.el?2:VENCE[el]===k.el?-2:0;if(el&&k.pc){if(eTri(k,'Intuitivo'))p.b+=5;if(k.afin)p.n+=el===k.afin?2:VENCE[el]===k.afin?-2:0}if(k.pc)await naMao(k,{tit:`Resista a ${oque}`,sub:`${n}, ${diz20(p.n,p.b)}. DT ${dt}.${mt?' Se passar, sofre metade.':''}`,l:dadosT(p.n),m:p.b,sk:skin(k),bt:'Rolar '+n});return teste(p.n,p.b,`${k.nome}, ${n} contra ${oque}`,{skin:skin(k),ver:(v,q)=>v>=dt||q===20?'Resistiu':'Falhou'})}
async function custoP(c,q){const p=perOf(c,'Ocultismo'),dt=20+q;await naMao(c,{tit:'Custo do paranormal',sub:`Ocultismo, ${diz20(p.n,p.b)}. DT ${dt}. Se falhar, perde ${q} de sanidade. Por 5 ou mais, perde também 1 do máximo.`,l:dadosT(p.n),m:p.b,sk:skin(c),bt:'Rolar Ocultismo'});const r=await teste(p.n,p.b,`${c.nome}, custo do paranormal`,{skin:skin(c),ver:(v,n)=>v>=dt||n===20?`Passou da DT ${dt}`:`Falhou, -${q} SAN`});if(r.total<dt&&r.nat!==20){c.san=Math.max(0,num(c.san)-q);if(dt-r.total>=5){c.asan=num(c.asan)-1;c.san=Math.min(c.san,calc(c).san);reg_(`${c.nome} perde 1 de sanidade máxima`,'custo do paranormal')}const t=tk(c.id);if(t)flu(t,'-'+q,'#8fb0ff');save();ui()}}
const pausa=async()=>{busy=true;await espera(calm?400:800);busy=false};
/* quem começa três turnos morrendo na mesma cena morre */
function caido(id){const c=ch(id),t=tk(id);if(c?.pc&&t&&vivo(t)&&num(c.san)<=0&&num(c.lou)<3){c.lou=num(c.lou)+1;reg_(`${c.nome} enlouquecendo`,`turno ${c.lou} de 3`);sonoro('sussurro',t);avisa(c.lou>2?`${c.nome} enlouqueceu.`:`${c.nome} está enlouquecendo: turno ${c.lou} de 3.`,3600)}if(!c?.pc||!t||vivo(t)||c.est||num(c.mor)>2)return;c.mor=num(c.mor)+1;reg_(`${c.nome} morrendo`,`turno ${c.mor} de 3`);sonoro(c.mor>2?'rMorte':'coracao',t);avisa(c.mor>2?`${c.nome} morreu.`:`${c.nome} está morrendo: turno ${c.mor} de 3.`,3600)}
function passar(){if(!S.order.length)return;mira=null;let n=0;contaC(S.order[S.turn],'f');do{S.turn++;if(S.turn>=S.order.length){S.turn=0;S.rod++}const id=S.order[S.turn];caido(id);contaC(id,'i');contaZ(id)}while((!tk(S.order[S.turn])||!vivo(tk(S.order[S.turn])))&&++n<30);const c=ch(S.order[S.turn]);if(!c)return;const v=visto(tk(c.id)||{});if(v){sel=c.id;centrar(c.id)}selIt=null;fala('vez');AUD.toca('turno');dizer(`Rodada ${S.rod}. ${v?'Vez de '+esc(c.nome):'Algo se move no escuro'}.`,2600);save();ui();abreTurno(c.id)}
/* o começo do turno: fogo, sangue, veneno, e quem não consegue agir perde a vez */
async function abreTurno(id){const v=S.turn+'/'+S.rod,igual=()=>S.order.length&&S.turn+'/'+S.rod===v&&S.order[S.turn]===id;try{await comecoT(id)}catch(e){console.error(e)}if(!igual())return;const c=ch(id),t=tk(id);if(!c||!t)return;if(!vivo(t)){await espera(calm?200:1600);if(igual()&&!vivo(tk(id)||{c:id}))passar();return}const no=naoAge(c);if(no){avisa(no.replace(' e não consegue agir',' e perde a vez'),2600);await espera(calm?400:2400);while(ocupado())await espera(80);if(igual()&&naoAge(c))passar()}}
const dadosIni=c=>{const p=perOf(c,'Iniciativa'),d=Array.from({length:p.n>0?Math.min(10,p.n):2},()=>rnd(20));return{c:c.id,d,b:p.b,a:p.n,t:(p.n>0?Math.max(...d):Math.min(...d))+p.b}};
/* um clique e todo mundo rola: agentes da mesa e criaturas que algum deles está vendo */
let quemIni=null;
function iniciativa(){if(girando)return;const T=sc().toks.filter(vivo);if(!T.length)return dizer('Ponha alguém na mesa primeiro.',2400);if(T.every(t=>ch(t.c).pc))return rolaIni(T);mira=null;quemIni??=new Set(T.filter(t=>ch(t.c).pc||vistoJ(t)).map(t=>t.c));
  dizer(`<div class="alv"><p><b>Iniciativa</b>Quem entra no combate?</p>${T.map(t=>{const c=ch(t.c),on=quemIni.has(t.c);return`<button class="al qi" data-qi="${esc(t.c)}" aria-pressed="${on}">${cara(c,48)}<span><b>${esc(c.nome)}</b>${on?'entra':'fica de fora'}</span></button>`}).join('')}<button class="b r" data-a="rolaIni">Chamar para rolar</button><button class="b t" data-t="">Cancelar</button></div>`)}
async function rolaIni(T){const L=(T||sc().toks.filter(t=>vivo(t)&&quemIni?.has(t.c)));quemIni=null;dizer('');while(ocupado())await espera(50);if(!L.length)return dizer('Escolha pelo menos um.',2400);abreIni(L)}
let girando=false;
/* criatura que chega no meio do combate rola e entra na posição certa */
async function entrar(id){while(ocupado())await espera(50);const c=ch(id);if(!c||S.order.includes(id)||!S.order.length)return;const u=tk(id);sombra=!c.pc&&!vistoJ(u);const p=perOf(c,'Iniciativa');emAcao=true;try{await naMao(c,{tit:'Iniciativa',sub:`${c.nome} entra no combate. ${diz20(p.n,p.b)}.`,l:dadosT(p.n),m:p.b,sk:skin(c)});const r=await teste(p.n,p.b,`${c.nome}, Iniciativa`,{skin:skin(c)});mut(()=>{const vez=S.order[S.turn];S.ini[id]=r.total;let i=S.order.findIndex(q=>(S.ini[q]??-99)<r.total);if(i<0)i=S.order.length;S.order.splice(i,0,id);S.turn=Math.max(0,S.order.indexOf(vez))})}finally{sombra=false;emAcao=false}ui()}
function sair(id){const vez=S.order[S.turn];S.order=S.order.filter(q=>q!==id);delete S.ini[id];const i=S.order.indexOf(vez);S.turn=i<0?Math.min(S.turn,Math.max(0,S.order.length-1)):i}
function encerrar(){mut(()=>{S.order=[];S.ini={};S.rea={};S.turn=0;S.rod=1;for(const c of S.chars){fimCena(c);if(c.pc){c.mor=c.soc=c.lou=c.cal=0;delete c.viu}}sc().zonas=[]});girou=true;AUD.toca('turno');avisa('Fim do combate.',2400);ui()}
function centrar(id){const t=tk(id);if(t){alvoCam=[t.x+.5,t.y+.5+($('acao').offsetHeight+(sm?54:0))/2.6/cam.z]}}let alvoCam=null;

/* ---------- movimento ---------- */
const casasD=c=>{const s=todasC(c);if(s.has('imovel'))return 0;if(s.has('caido'))return 1;const n=Math.max(0,Math.floor(((c.desl===undefined?9:num(c.desl))-(c.pc&&!c.stub&&calc(c).sobre?3:0))/1.5+.01));return s.has('lento')||presos(c.id).length?Math.floor(n/2):n},lutando=c=>S.order.includes(c.id),naVez=c=>S.order[S.turn]===c.id;
/* o que já foi gasto no turno: n casas andadas, x corridas, p ação padrão */
const gasto=c=>S.mv&&S.mv.c===c.id&&S.mv.r===S.rod?S.mv:{c:c.id,r:S.rod,n:0,x:0,p:0,pe:0,m:0},gasta=(c,o)=>{if(lutando(c)&&naVez(c))S.mv={...gasto(c),...o}};
/* casas que ainda dá para andar: sem limite fora do combate */
const folego=c=>S.solto?Infinity:!S.order.length||!lutando(c)?rede==='jogador'&&!casasD(c)?0:Infinity:!naVez(c)||temC(c,'enjoado')&&gasto(c).p||naoAge(c)?0:Math.max(0,casasD(c)*(1+gasto(c).x-num(gasto(c).m))-gasto(c).n);
const semPasso=(c,n)=>{const f=folego(c);return n<=f?'':!casasD(c)?`${c.nome} não consegue sair do lugar: ${(nC(condsDe(c).find(k=>k==='imovel'||(xC(k).inc||[]).includes('imovel')))||'preso').toLowerCase()}.`:!naVez(c)&&lutando(c)?`Agora é a vez de ${ch(S.order[S.turn])?.nome||'outra pessoa'}.`:f?`Longe demais: são ${m1(n)}, e ${c.nome} ainda pode andar ${m1(f)}.`:`${c.nome} já andou tudo neste turno.`};
/* casas ao alcance dos passos, com a distância de cada uma */
function area_(u,n){const o=new Map();for(const [k,d] of anda_(u,Math.min(n,400)).cu)if(!d||livre(k%GW,k/GW|0,u))o.set(k,d);return o}
let chao=null,chaoT=0;function passosV(){const u=tk(sel),c=ch(sel);if(!u||!c||tool!=='mover'||u._w||!meu(c)||!vivo(u)||!lutando(c)||!naVez(c)||S.solto||girando)return null;const n=performance.now();if(n-chaoT>220){chaoT=n;const f=folego(c);chao=f?[...area_(u,f).keys()].map(k=>[k%GW,k/GW|0]).filter(([x,y])=>gm||veem(u,{x,y},lsQ)):[]}return chao}
function andar(u,p){if(!p||p.length<2)return;mut(()=>{});u._w=p.slice(1);const d=p[p.length-1];if(vistoJ(u))fala('anda',{c:u.c,x:d[0],y:d[1]});for(const k of rede==='jogador'?[]:presos(u.c)){const t=tk(k.id);if(t&&distA(u,t)<=1&&p.length>1){t._w=p.slice(0,-1);const e=p[p.length-2];if(vistoJ(t))fala('anda',{c:t.c,x:e[0],y:e[1]})}}}
let vT=0;function mover(dt){let sujo=false;for(const u of sc().toks){if(!u._w)continue;const n=u._w[0],dx=n[0]-u.x,dy=n[1]-u.y,d=Math.hypot(dx,dy),s=dt*(calm?60:5);if(d>.01){const a=Math.atan2(dy,dx)+PI/2;u.f+=(((a-u.f+PI*3)%TAU+TAU)%TAU-PI)*Math.min(1,dt*12)}if(d<=s){u.x=n[0];u.y=n[1];u._w.shift();pisada(u);if(!u._w.length){delete u._w;sujo=2;save()}}else{u.x+=dx/d*s;u.y+=dy/d*s}sujo=sujo||1}
  for(const k in sc().doors){const g=sc().doors[k],o=doorA[k]??0;if(o!==g){doorA[k]=calm?g:Math.max(0,Math.min(1,o+Math.sign(g-o)*dt*2.4));if((o<.5)!==(doorA[k]<.5)||doorA[k]===g){solidos();sujo=2}}}
  if(girou){sujo=sujo||1;girou=false}vT+=dt;if(sujo===2||sujo&&vT>.12){vT=0;ver()}}
let girou=false;
function porta(k){mut(()=>sc().doors[k]=sc().doors[k]?0:1);solidos();fala('porta',{p:k,v:sc().doors[k]});somPorta(k,sc().doors[k])}
const perto=(gx,gy,max=.3)=>{const x=Math.floor(gx),y=Math.floor(gy),fx=gx-x,fy=gy-y,c=[[fx,`v,${x},${y}`],[1-fx,`v,${x+1},${y}`],[fy,`h,${x},${y}`],[1-fy,`h,${x},${y+1}`]].sort((a,b)=>a[0]-b[0])[0];return c[0]<max?c[1]:null};
