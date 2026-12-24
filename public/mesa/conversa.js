'use strict';
/* Pergunta e resposta: a mesa para, mostra o dado ou as escolhas para quem precisa decidir, e só segue com a resposta.
   As perguntas moram no navegador do mestre; a de cada jogador vai na vista dele, e a resposta volta pela fila de pedidos. */
const pergs=new Map(),PRAZO=90;let pgS='',pgE=new Set(),pgFeita='',pgAt=null,pgL=[];
const naSala=k=>gente.some(p=>chave(p)===k),donoDe=c=>{const k=rede==='mestre'&&c?.pc?S.donos?.[c.id]:'';return k&&naSala(k)?k:''};
/* d: {t:'rola',tit,sub,l,m,ops,bt,canc} ou {t:'esc',tit,sub,cara,bs}; padrao é o que vale se o prazo acabar */
function pergunta(c,d,padrao={v:d.t==='rola'?'rola':'nada'}){const id=uid(),k=donoDe(c);return new Promise(ok=>{const p={id,k,c:c?.id,d:{id,c:c?.id,...d}};
  p.ok=v=>{if(!pergs.delete(id))return;clearTimeout(p.tm);mostraPerg();publica();ok({e:[],...v})};
  if(k){p.d.s=PRAZO;p.tm=setTimeout(()=>p.ok(padrao),PRAZO*1000)}pergs.set(id,p);mostraPerg();publica()})}
/* rolagem que espera a mão da pessoa; devolve null se ela desistir */
async function naMao(c,d){const r=await pergunta(c,{t:'rola',bt:'Rolar',...d});return r.v==='rola'?r:null}
const dadosT=n=>n>0?Array(Math.min(n,10)).fill(20):[20,20],diz20=(n,b)=>`${n>0?n:2}d20${b?sinal(b):''}${n>1?', vale o maior':n<1?', vale o menor':''}`;
const diziF=f=>{const p=formula(f);return p?{l:p[0],m:p[1]}:{l:[6],m:0}};
/* teste de quem é da mesa: agente rola na mão, criatura também quando foi o mestre que pediu */
async function testeMao(c,n,o={}){const p=perOf(c,n);await naMao(c,{tit:o.tit||n,sub:(o.sub?o.sub+' ':'')+diz20(p.n,p.b)+'.',l:dadosT(p.n),m:p.b,sk:skin(c),bt:o.bt||'Rolar '+n});return teste(p.n,p.b,o.rot||`${c.nome}, ${n}`,{skin:skin(c),ver:o.ver})}
OPS.resp=({id,v,e},de)=>{const p=pergs.get(id);if(!p||de&&p.k!==de)return;const pode=p.d.t==='rola'?['rola',...(p.d.canc?['nao']:[])]:p.d.bs.map(b=>b.k);if(!pode.includes(v))return;p.ok({v,e:Array.isArray(e)?(p.d.ops||[]).map(o=>o.k).filter(k=>e.includes(k)):[]})};

/* ---------- cartão ---------- */
function atualP(){if(rede==='jogador'){const p=pronto&&D.vista?.perg;return p&&p.id!==pgFeita?{d:p}:null}const P=[...pergs.values()],m=P.find(p=>!p.k);return m?{d:m.d}:P.length?{esp:P}:null}
function mostraPerg(){const e=$('perg'),a=atualP(),s=!a?'':a.d?a.d.id:'e'+a.esp.map(p=>p.id);if(s===pgS)return;pgS=s;pgE=new Set();pgAt=a?.d||null;pgL=[];e.hidden=!a;if(!a){e.innerHTML='';return posAcao()}
  if(a.esp){e.className='esp';e.innerHTML=a.esp.slice(0,4).map(p=>`<div class="row"><span>Esperando <b>${esc(quem(p.k))}</b>${ch(p.c)?` (${esc(ch(p.c).nome)})`:''}</span><button class="b" data-pgm="${p.id}">Responder no lugar</button></div>`).join('');return posAcao()}
  const d=a.d;mira=null;$('say').innerHTML='';/* no celular, o resultado anterior vira uma faixa para não tapar a pergunta */if(sm&&!busy&&area&&!area.pane&&!$('res').hidden){dice=[];$('res').classList.add('mini')}e.className=d.t==='rola'?'rolar':'escolher';
  e.innerHTML=`${d.cara?cara(d.cara,72):''}<div class="tx"><h2>${esc(d.tit)}</h2>${d.sub?`<p class="sb">${esc(d.sub)}</p>`:''}</div>`+(d.t==='rola'?`<button class="mesa" data-pg="rola" aria-label="${esc(d.bt||'Rolar')}"><canvas></canvas></button>${d.ops?.length?`<div class="ops">${d.ops.map(o=>`<button data-pgo="${esc(o.k)}" aria-pressed="false" ${o.x?'disabled':''}><b>${esc(o.n)}</b><span>${esc(o.d||'')}</span></button>`).join('')}</div>`:''}<div class="row"><button class="b r" data-pg="rola">${esc(d.bt||'Rolar')}</button>${d.canc?'<button class="b t" data-pg="nao">Desistir</button>':''}</div>`
    :`<div class="bs">${d.bs.map(b=>`<button class="${b.k==='nada'?'nd':''}" data-pg="${esc(b.k)}">${b.i?`<svg viewBox="0 0 48 48" aria-hidden="true"><path fill-rule="evenodd" d="${GOLPES[b.i]||''}"/></svg>`:''}<b>${esc(b.n)}</b><span>${esc(b.d||'')}</span></button>`).join('')}</div>`)+(d.s?`<p class="sem">${d.t==='rola'?'Se demorar, a mesa rola por você.':'Se demorar, vale não reagir.'}</p><i class="tempo" style="animation-duration:${d.s}s"></i>`:'');
  retratos(e);if(d.t==='rola'){const n=Math.min(8,d.l.length),w=n>5?300:Math.max(130,n*58+20),h=n>4?118:84,v=e.querySelector('.mesa canvas');v.width=w*2;v.height=h*2;v.style.width=w+'px';v.style.height=h+'px';const x=v.getContext('2d');x.scale(2,2);const li=n>4?2:1,pl=Math.ceil(n/li);pgL=d.l.slice(0,n).map((s,i)=>({s:s===100?10:SHAPES[s]?s:6,x:w/2+((i%pl)-(Math.min(pl,n-(i/pl|0)*pl)-1)/2)*56,y:h/2+((i/pl|0)-(li-1)/2)*54,q:Q.n([Math.random()-.5,Math.random()-.5,Math.random()-.5,Math.random()]),e:V.n([Math.random()-.5,Math.random()-.5,.5])}));Object.assign(pgL,{c:x,w,h,sk:SKIN[d.sk]?d.sk:'civil'});giraP(0,true)}
  AUD.toca(d.t==='esc'?'perigo':rede==='jogador'?'chama':'carta');posAcao();mostraQuem(d.c)}
/* o cartão não pode tapar quem está agindo */
function mostraQuem(id){const u=tk(id),r=$('perg').getBoundingClientRect(),t=$('stage').getBoundingClientRect().top;if(!u||gest)return;const [x,y]=scr(u.x+.5,u.y+.5),lim=r.top-t,topo=sm?70:90;if(y<lim-50&&y>topo&&x>90&&x<VR.w-40)return;alvoCam=[x>90&&x<VR.w-40?cam.x:u.x+.5,cam.y+(y-(topo+lim)/2)/cam.z]}
function giraP(dt,ja){if(!pgL.length||calm&&!ja)return;const {c,w,h,sk}=pgL;c.clearRect(0,0,w,h);for(const d of pgL){if(!calm)d.q=Q.n(Q.mul(Q.ax(d.e,dt*1.1),d.q));drawDie(c,d.s,d.q,d.x,d.y,pgL.length>4?22:27,sk,null)}}
function responde(v){const d=pgAt;if(!d)return;const e=[...pgE];if(rede==='jogador'){if(!temMestre())return dizer('O mestre não está na mesa agora.',2600);pgFeita=d.id;pede('resp',{id:d.id,v,e});mostraPerg()}else OPS.resp({id:d.id,v,e},null)}
$('perg').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.pgm){const p=pergs.get(d.pgm);if(p){clearTimeout(p.tm);p.k='';delete p.d.s;mostraPerg();publica()}return}
  if(d.pgo){const g=pgAt.ops.find(o=>o.k===d.pgo)?.g,on=pgE.has(d.pgo);if(g)for(const o of pgAt.ops)if(o.g===g)pgE.delete(o.k);on?pgE.delete(d.pgo):pgE.add(d.pgo);const mm=pgAt.ops.filter(o=>pgE.has(o.k)).reduce((s,o)=>s+num(o.m),0),sb=$('perg').querySelector('.sb');if(sb&&pgAt.sub)sb.textContent=pgAt.sub.replace(/(d20)( [+-] \d+)?/,(q,a)=>a+(pgAt.m+mm?sinal(pgAt.m+mm):''));return $('perg').querySelectorAll('[data-pgo]').forEach(q=>q.setAttribute('aria-pressed',pgE.has(q.dataset.pgo)))}
  if(d.pg)responde(d.pg)});
/* quem saiu da sala no meio de uma pergunta deixa a decisão com o mestre */
function semDono(){let m=false;for(const p of pergs.values())if(p.k&&!naSala(p.k)){clearTimeout(p.tm);p.k='';delete p.d.s;m=true}if(m)mostraPerg()}

/* ---------- reações: esquiva, bloqueio e contra-ataque, uma por rodada ---------- */
const corpo=a=>!a.rit&&a.t==='atk'&&(a.p||'Luta')!=='Pontaria',reagiu=c=>lutando(c)&&S.rea?.[c.id]===S.rod,marcaR=c=>{if(lutando(c))(S.rea??={})[c.id]=S.rod};
function podeR(k,a){if(!k.pc||num(k.pv)<=0||a.rit||a.t!=='atk'||reagiu(k))return{};const m=calc(k);return{esq:perOf(k,'Reflexos').t?m.esq:0,blo:corpo(a)&&perOf(k,'Fortitude').t?m.blo:0,con:corpo(a)&&!!perOf(k,'Luta').t}}
async function reage(c,u,k,t,a){const p=podeR(k,a);if(!p.esq&&!p.blo)return'';const ve=veem(t,u,luzes(0,1)),m=calc(k),bs=[];
  if(p.esq)bs.push({k:'esq',i:'correr',n:'Esquivar',d:`Defesa ${m.def} vira ${p.esq}`});if(p.blo)bs.push({k:'blo',i:'escudo',n:'Bloquear',d:`Se acertar, ${p.blo} de dano a menos`});if(p.con)bs.push({k:'con',i:'espada',n:'Contra-atacar',d:`Defesa ${m.def}. Se errar, você bate`});bs.push({k:'nada',n:'Não reagir',d:`Defesa ${m.def}. Guarda a reação`});
  const r=await pergunta(k,{t:'esc',cara:ve?idCara(c):'vulto',tit:`${ve?c.nome:'Algo no escuro'} ataca ${k.nome}`,sub:`${ve?a.n+'. ':''}Uma reação por rodada.`,bs});if(r.v==='nada')return'nao';if(r.v==='con')return'';marcaR(k);avisa(`${k.nome} ${r.v==='esq'?'tenta esquivar':'se prepara para bloquear'}.`,2200);ui();return r.v}
async function revida(c,u,k,t,a){if(!podeR(k,a).con)return;const L=acoes(k).map((q,i)=>[q,i]).filter(([q])=>corpo(q)&&!porQue(t,k,q,u)).slice(0,4);if(!L.length||!vivo(u))return;
  const r=await pergunta(k,{t:'esc',cara:idCara(c),tit:`${c.nome} errou`,sub:'Quer contra-atacar? Gasta a reação da rodada.',bs:[...L.map(([q,i])=>({k:'a'+i,i:icone(q),n:q.n,d:`Dano ${q.d}`})),{k:'nada',n:'Deixar passar',d:'Guarda a reação'}]});if(r.v==='nada')return;marcaR(k);avisa(`${k.nome} contra-ataca.`,2000);await golpeia(k.id,+r.v.slice(1),c.id,null,{contra:1})}

/* ---------- iniciativa: cada um rola o seu dado ---------- */
let rIni=null,ti=null;
function abreIni(L){for(const p of pergs.values())p.ok({v:p.d.canc?'nao':p.d.t==='rola'?'rola':'nada'});rIni={id:uid(),fim:0,l:L.map((t,n)=>({n,c:t.c,r:0}))};telaIni(vistaIni());publica()}
const vistaIni=()=>rIni&&{id:rIni.id,fim:rIni.fim,l:rIni.l.map(q=>({...q,pode:1,de:donoDe(ch(q.c))}))};
function lancaIni(c){const q=rIni?.l.find(q=>q.c===c);if(!q||q.r||rIni.fim)return;/* o mestre rola uma vez por todos os inimigos, com o menor bônus entre eles */
  const G=ch(c).pc?[q]:rIni.l.filter(z=>!z.r&&ch(z.c)&&!ch(z.c).pc),pi=G.map(z=>ch(z.c)).sort((a,b)=>perOf(a,'Iniciativa').b-perOf(b,'Iniciativa').b||perOf(a,'Iniciativa').n-perOf(b,'Iniciativa').n)[0];q.r=dadosIni(pi);for(const z of G)z.r={...q.r,c:z.c};reg_((G.length>1?'Criaturas':ch(c).nome)+', Iniciativa',`${q.r.d.length}d20 ${bn(q.r.b)}: ${q.r.d.map((v,i,a)=>i===a.indexOf(q.r.a>0?Math.max(...a):Math.min(...a))?v:`(${v})`).join(', ')}`,q.r.t,!ch(c).pc&&!vistoJ(tk(c)));telaIni(vistaIni());publica();const id=rIni.id;if(rIni.l.every(q=>q.r))setTimeout(()=>{if(rIni?.id===id)fimIni()},calm?300:1900)}
async function restoIni(){const id=rIni?.id;for(const q of rIni?.l||[]){if(rIni?.id!==id)return;if(!q.r){lancaIni(q.c);await espera(calm?0:140)}}}
function fimIni(){const o=[...rIni.l].sort((a,b)=>b.r.t-a.r.t||b.r.b-a.r.b||b.r.a-a.r.a);rIni.l=o;rIni.fim=1;mut(()=>{S.order=o.map(q=>q.c);S.ini=Object.fromEntries(o.map(q=>[q.c,q.r.t]));S.turn=0;S.rod=1;S.mv=null;S.rea={}});sel=S.order[0];telaIni(vistaIni());publica();const id=rIni.id;setTimeout(()=>{if(rIni?.id===id)saiIni()},2800)}
function saiIni(){const f=rIni?.fim;rIni=null;telaIni(null);publica();if(f&&S.order[0])centrar(S.order[0]);ui()}
OPS.ini=({c})=>lancaIni(c);
const juntaN=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' e '+L.at(-1);
function telaIni(d){const e=$('ini'),jog=rede==='jogador';if(!d){if(ti){ti=null;/* o combate começa com quem age no meio da tela do jogador */if(jog&&S.order.length){const q=S.order[S.turn];centrar(q&&tk(q)?q:minha()?.id)}girando=false;e.hidden=true;e.innerHTML='';ui()}return}
  if(ti?.id!==d.id){ti={id:d.id,K:new Map()};girando=true;mira=null;dizer('');e.innerHTML=`<div class="tt"><h2>Iniciativa</h2><p id="iniT"></p></div><div class="cs"></div><div class="row"></div>`;const cs=e.querySelector('.cs');
    for(const q of d.l){const c=ch(q.c),eu_=jog?meu(c):q.pode,b=document.createElement(eu_?'button':'div');b.className='cd'+(eu_&&(jog||!q.de)?' eu':'');if(eu_)b.dataset.ini=q.c;b.innerHTML=`${c?cara(c,64):'<h3>?</h3>'}<b>${c?esc(c.nome):'Algo no escuro'}</b><canvas class="dd"></canvas><strong></strong>`;cs.append(b);const v=b.querySelector('.dd'),n=c&&!c.stub?perOf(c,'Iniciativa').n:1,k={el:b,sk:c?skin(c):'criatura'};mede(k,v,Math.max(1,n>0?Math.min(6,n):2));k.L=lugares(k,Array(k.n).fill(20));ti.K.set(q.n,k)}
    e.hidden=false;e.style.width=VR.w+'px';retratos(e);ordem();barra();AUD.toca('iniciativa');laco()}
  for(const q of d.l){const k=ti.K.get(q.n);if(!k||!q.r||k.r)continue;k.r=q.r;k.el.classList.remove('eu');k.el.disabled=true;if(q.r.d){const n=Math.min(6,q.r.d.length);if(n!==k.n)mede(k,k.el.querySelector('.dd'),n);const bom=q.r.d.indexOf(q.r.a>0?Math.max(...q.r.d):Math.min(...q.r.d));k.L=lugares(k,q.r.d.map((f,i)=>({f,bom:i===bom})).sort((a,b)=>b.bom-a.bom).slice(0,n))}k.t0=performance.now();AUD.toca('lanca',{v:.6});k.fim=calm?0:.9+Math.random()*.7}
  const falta=d.l.filter(q=>!q.r),eu_=falta.find(q=>jog?meu(ch(q.c)):!q.de),nm=q=>q.de?quem(q.de):ch(q.c)?.pc&&S.donos?.[q.c]?quem(S.donos[q.c]):jog?'o mestre':ch(q.c)?.nome;
  $('iniT').textContent=d.fim?`${ch(d.l[0].c)?.nome||'Algo no escuro'} começa.`:eu_?(jog?'Toque no seu dado para rolar.':'Toque nos dados que são seus. Os jogadores rolam os deles.'):falta.length?`Esperando ${juntaN([...new Set(falta.map(nm))].slice(0,4))}.`:'Todo mundo rolou.';
  const p=e.lastChild;p.innerHTML=jog||d.fim?'':`${falta.length?`<button class="b r" data-a="iniR">${falta.length===d.l.length?'Rolar por todos':'Rolar quem falta'}</button>`:''}<button class="b t" data-a="iniX">Cancelar</button>`;
  if(d.fim&&!ti.fim){ti.fim=1;const K=d.l.map(q=>ti.K.get(q.n)?.el).filter(Boolean),de=K.map(k=>k.getBoundingClientRect());K.forEach((k,i)=>{k.parentNode.append(k);k.classList.toggle('pri',!i)});if(!calm)K.forEach((k,i)=>{const p=k.getBoundingClientRect();k.animate([{transform:`translate(${de[i].left-p.left}px,${de[i].top-p.top}px)`},{transform:'none'}],{duration:520,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'})});AUD.toca('turno')}}
function mede(k,v,n){k.n=n;k.w=116;k.h=n>3?92:62;v.width=k.w*2;v.height=k.h*2;v.style.height=k.h+'px';k.x=v.getContext('2d');k.x.scale(2,2)}
const lugares=(k,L)=>L.map((o,j)=>({f:o.f||0,bom:!!o.bom,p:[k.w/2+((j%3)-(Math.min(3,L.length-(j/3|0)*3)-1)/2)*36,31+(j/3|0)*31],q:Q.n([Math.random()-.5,Math.random()-.5,Math.random()-.5,Math.random()-.5]),e:V.n([Math.random()-.5,Math.random()-.5,.4]),v:11+Math.random()*6}));
function laco(){let ant=performance.now();const passo_=()=>{if(!ti)return;const n=performance.now(),dt=Math.min(.06,(n-ant)/1000);ant=n;for(const k of ti.K.values()){if(k.ok)continue;k.x.clearRect(0,0,k.w,k.h);const t=k.r?(n-k.t0)/1000:0,p=k.r?Math.max(0,Math.min(1,(t-k.fim)/.35)):0,sa=k.r&&!k.r.d;
      for(const o of k.L){if(p<=0||sa){o.q=Q.n(Q.mul(Q.ax(o.e,(calm&&!k.r?0:k.r?o.v*Math.max(.35,1-t/(k.fim+.6)):k.vai?12:.9)*dt),o.q));o.q0=o.q}const q=p>0&&!sa?Q.sl(o.q0,facing(20,o.f,0),1-Math.pow(1-p,3)):o.q,y=o.p[1]-(k.r&&p<=0?Math.abs(Math.sin(t*6+o.v))*5:0);k.x.globalAlpha=k.r&&p>=1&&!o.bom&&!sa?.35:1;drawDie(k.x,20,q,o.p[0],y,o.bom&&p>=1?18:16,k.sk,null)}k.x.globalAlpha=1;
      if(k.r&&p>=1){k.ok=true;k.el.classList.add('ok');k.el.querySelector('strong').textContent=k.r.t??'?';toc(.7)}}setTimeout(passo_,16)};passo_()}
$('ini').addEventListener('click',ev=>{const b=ev.target.closest('[data-ini]');if(!b){if(ti?.fim&&rede!=='jogador')saiIni();return}const c=b.dataset.ini,k=[...ti.K.values()].find(k=>k.el===b);if(k.r||k.vai)return;if(rede==='jogador'){k.vai=1;pede('ini',{c});setTimeout(()=>k.vai=0,4000)}else lancaIni(c)});

/* ---------- o mestre pede um teste ---------- */
let pt={n:'Percepção',dt:15,q:''};
async function pedeTeste(n,dt,quais){const L=S.chars.filter(c=>c.pc&&tk(c.id)&&num(c.pv)>0&&(!quais||c.id===quais));if(!L.length)return dizer('Nenhum agente no mapa.',2400);await Promise.all(L.map(async c=>{const p=perOf(c,n);await naMao(c,{tit:n,sub:`O mestre pediu um teste. ${diz20(p.n,p.b)}.`,l:dadosT(p.n),m:p.b,sk:skin(c),bt:'Rolar '+n});const r=async()=>{while(ocupado())await espera(60);await teste(p.n,p.b,`${c.nome}, ${n}`,{skin:skin(c),ver:v=>dt?v>=dt?'Passou':'Não passou':''});await espera(calm?0:1400)};return filaT=filaT.then(r).catch(e=>console.error(e))}))}let filaT=Promise.resolve();
