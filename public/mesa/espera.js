'use strict';
/* Preparar uma ação e atrasar a vez (livro, p. 86 e 87).
   S.prep[id]: o que a pessoa deixou preparado, até o próximo turno dela. S.esp[id]: atrasou; 1 espera para entrar quando quiser, 2 já escolheu o lugar.
   S.int: a vez de alguém parou para uma ação preparada. Enquanto dura, a vez é de quem preparou, só com aquela ação; depois volta para quem estava jogando. */
const QUANDO={ve:['Um inimigo aparecer','quando um inimigo aparecer'],perto:['Um inimigo chegar ao lado','quando um inimigo chegar ao lado'],livre:['Eu aviso na hora','quando a situação acontecer']};
const nomeP=p=>p.k==='atk'?p.n:p.k==='mov'?'andar ou pegar algo':'uma ação',fraseP=p=>`${nomeP(p)}, ${p.g==='livre'&&p.t?p.t:QUANDO[p.g][1]}`,
  prepDe=c=>c&&S.prep?.[c.id],espDe=c=>c&&S.esp?.[c.id],conta_=(c,t,ms)=>c.pc||vistoJ(tk(c.id)||{c:'-',x:-99,y:-99})?avisa(t,ms):dizer(esc(t),ms),
  usavel=(c,a)=>a.t!=='mental'&&!a.chao&&!a.vaz&&!semMao(c,a)&&empu(c,a),acaoP=(c,p)=>acoes(c).findIndex(a=>a.n===p.n&&usavel(c,a)),
  limpaE=()=>{delete S.prep;delete S.esp;delete S.int};
/* ninguém prepara nem atrasa no meio da ação preparada de outra pessoa */
const prepNao=(c,jg)=>!lutando(c)?'Só dá para fazer isso em combate.':!naVez(c)?'Espere a sua vez.':S.int?'Termine a ação preparada antes.':naoAge(c)||(jg?padNao(c):''),
  atrasaNao=(c,jg)=>!lutando(c)?'Só dá para fazer isso em combate.':!naVez(c)?'Espere a sua vez.':S.int?'Termine a ação preparada antes.':naoAge(c)||(espDe(c)?'Você já atrasou nesta rodada.':'')||(jg&&!turnoLivre(c)?'Só antes de fazer qualquer coisa no turno.':'')||(S.turn>=S.order.length-1?'Você já é o último da rodada.':'');

/* ---------- preparar ---------- */
let pp=null;
function abrePrep(){const c=quemM();if(!c)return;const no=prepNao(c,rede==='jogador');if(no)return dizer(esc(no),2800);mira=null;pp={c:c.id,k:'',n:'',g:'ve'};telaPrep()}
function telaPrep(){const c=pp&&ch(pp.c);if(!c)return;const t=$('ppt')?.value||'',A=acoes(c).filter((a,i,L)=>a.t!=='mental'&&!a.chao&&L.findIndex(q=>q.n===a.n)===i),b=(k,n,tt,s,no)=>`<button class="mnb" data-ppk="${k}" data-ppn="${esc(n)}" aria-pressed="${pp.k===k&&pp.n===n}" ${no?'disabled':''}><b>${esc(tt)}</b><span>${esc(no||s)}</span></button>`;
  dizer(`<div class="alv man"><p><b>Preparar uma ação</b>Gasta a ação padrão agora. Você age fora da sua vez, antes do seu próximo turno.</p><div class="mans"><h4>O que você vai fazer?</h4>${A.map(a=>b('atk',a.n,a.n,a.pe?`${a.pe} PE, só se usar`:'Está pronto para usar',a.vaz?'Recarregue antes.':semMao(c,a)?'Precisa de uma mão livre.':empu(c,a)?'':'Saque antes.')).join('')}${b('mov','','Andar ou pegar algo','Um movimento')}${b('out','','Outra ação','Manobra, poder ou item')}<h4>Quando?</h4>${Object.entries(QUANDO).map(([g,q])=>`<button class="mnb" data-ppg="${g}" aria-pressed="${pp.g===g}"><b>${q[0]}</b><span>${g==='livre'?'Você toca em Agir agora':'A mesa pergunta sozinha'}</span></button>`).join('')}${pp.g==='livre'?`<label class="ppl">Diga a situação<input id="ppt" maxlength="90" placeholder="quando a porta abrir" value="${esc(t)}"></label>`:''}</div><button class="b r" data-ppok="1" ${pp.k?'':'disabled'}>Preparar</button><button class="b t" data-t="">Cancelar</button></div>`)}
OPS.preparar=({c:cid,k,n,g,t},de)=>{const c=ch(cid),u=tk(cid);if(!c||!u||!vivo(u)||!['atk','mov','out'].includes(k)||!Object.hasOwn(QUANDO,g))return;const no=prepNao(c,de);if(no)return recusa(no,3000);n=k==='atk'?txt(n,80):'';if(k==='atk'&&acaoP(c,{n})<0)return recusa('Isso não está pronto para usar.');
  mut(()=>{cobra(c,'pad');(S.prep??={})[cid]={k,n,g,t:g==='livre'?txt(t,90).trim():''}});conta_(c,`${c.nome} prepara ${fraseP(S.prep[cid])}.`,3400);ui()};

/* a pessoa diz que chegou a hora */
OPS.gatilho=async({c:cid},de)=>{const c=ch(cid);if(!prepDe(c)||naVez(c))return;if(ocupado()||pergs.size)recusa('Você age assim que esta jogada terminar.',2600);const v=S.rod;while(ocupado()||pergs.size)await espera(60);if(S.rod-v>1||!prepDe(c)||S.int||naVez(c))return;await dispara(cid)};
async function dispara(cid,alvo){const c=ch(cid),u=tk(cid),p=prepDe(c),vez=S.order[S.turn];if(!p||S.int||!u||!S.order.length||vez===cid)return;const no=!vivo(u)?`${c.nome} está fora de combate.`:naoAge(c),i=p.k==='atk'?acaoP(c,p):-1;if(no)return recusa(no,3000);if(p.k==='atk'&&i<0)return recusa(`${p.n} não está pronto para usar.`,3000);
  /* pelo livro, a iniciativa passa a ser logo acima de quem foi interrompido */
  const a=i<0?null:acoes(c)[i],t=alvo&&tk(alvo),direto=!!a&&!a.ar&&!!t&&!porQue(u,c,a,t);
  mut(()=>{S.int={id:uid(),c:cid,v:vez,k:p.k,n:p.n,d:direto?1:0,mv:S.mv||null,ord:[...S.order],ini:{...S.ini}};S.order=S.order.filter(q=>q!==cid);S.order.splice(S.order.indexOf(vez),0,cid);S.turn=S.order.indexOf(cid);S.ini[cid]=S.ini[vez];S.mv={c:cid,r:S.rod,n:0,x:0,pe:0,p:p.k==='mov'?1:0,m:p.k==='mov'?0:9}});
  mira=null;if(meu(c)&&!donoDe(c)){sel=cid;centrar(cid)}AUD.toca('perigo');conta_(c,`${c.nome} age antes: ${fraseP(p)}.`,2600);save();ui();if(direto)await atacar(cid,i,alvo,null);else abreInt()}
/* na tela de quem vai agir, já abre o que ficou preparado */
let intV='';function abreInt(){const t=S.int,c=t&&ch(t.c);if(!t||t.id===intV||!c||!naVez(c)||(rede==='jogador'?minha()?.id!==t.c:donoDe(c)))return;intV=t.id;if(t.d)return;sel=t.c;const i=t.k==='atk'?acaoP(c,t):-1;if(i>=0)usar(i);else if(t.k==='out')abreMan();else dizer('Use o movimento que você preparou.',4000);ui()}
const intNao=(op,a)=>{const t=S.int;if(['resp','passar'].includes(op))return'';if(op==='correr')return'Não dá para correr numa ação preparada.';if(t.k!=='atk')return'';if(op==='usar'||op==='area')return acoes(ch(t.c))[a.i]?.n===t.n?'':`Agora só vale o que você preparou: ${t.n}.`;return['manobra','conj','hab','socorro','acalma','andar','mao','docp'].includes(op)?`Agora só vale o que você preparou: ${t.n}.`:''};
/* acabou a ação preparada: a vez volta para quem foi interrompido, com o turno do ponto em que parou */
function volta(){const t=S.int;if(!t)return;const g=S.mv?.c===t.c?S.mv:{},usou=t.k==='mov'?num(g.n)>0||num(g.m)>0:!!g.p;mira=null;dizer('');
  mut(()=>{if(usou){if(S.prep)delete S.prep[t.c]}else if(S.order.length===t.ord.length&&t.ord.every(q=>S.order.includes(q))){S.order=t.ord;S.ini=t.ini}delete S.int;const i=S.order.indexOf(t.v);S.turn=i<0?Math.max(0,S.order.indexOf(t.c)):i;S.mv=t.mv});
  const c=ch(t.v),u=tk(t.v);if(!S.order.includes(t.v)||!u||!vivo(u)||naoAge(c)){setTimeout(()=>{if(!S.int&&(S.order[S.turn]===t.v||S.order[S.turn]===t.c))passar()},calm?300:1600);return ui()}
  const v=visto(u);if(v&&!donoDe(c))sel=c.id;fala('vez');dizer(`${v?'Volta a vez de '+esc(c.nome):'Algo se move no escuro'}.`,2200);save();ui()}
/* fecha sozinha quando a ação foi usada e os dados pararam */
let quietoI=0;setInterval(()=>{const t=S.int;if(!t||rede==='jogador')return quietoI=0;const c=ch(t.c),u=tk(t.c),g=S.mv?.c===t.c?S.mv:{},fim_=!c||!u||!vivo(u)||(t.k==='mov'?!custaMov(c)&&!folego(c):!!g.p);if(!fim_||ocupado()||pergs.size||rolando||atos||u?._w)return quietoI=0;if(++quietoI>2){quietoI=0;volta()}},250);

/* ---------- a mesa vigia: alguém andou e apareceu, ou chegou ao lado de quem estava preparado ---------- */
let vig=null;
const espreita=(us,ls=luzes(0,1))=>us.flatMap(u=>{const k=ch(u.c);return!k||!vivo(u)?[]:Object.keys(S.prep||{}).filter(i=>{const p=S.prep[i],h=tk(i),c=ch(i);return p.g!=='livre'&&i!==u.c&&h&&c&&S.order.includes(i)&&!naVez(c)&&!!c.pc!==!!k.pc&&!(p.g==='ve'?veem(h,u,ls):aoLado(h,u))}).map(i=>[i,u])});
/* chame antes de o passo ou a porta mudar o que se vê; dono é quem fica esperando a resposta */
function vigia(us,dono_){us=[].concat(us);dono_??=us[0]?.c;if(rede==='jogador'||!S.prep||S.int||!S.order.length||vig?.u===dono_&&!vig.q)return;const H=espreita(us);if(!H.length)return;
  const v=vig={u:dono_,q:0};v.p=(async()=>{/* os passos só começam depois desta chamada */await espera(30);for(let n=0;n<250&&us.some(u=>u._w);n++)await espera(60);for(const [i,u] of H){const c=ch(i),h=tk(i),p=prepDe(c),k=ch(u.c);if(!p||!c||!k||!h||!vivo(h)||naoAge(c)||S.int||tk(u.c)!==u||!vivo(u)||!S.order.length||!(p.g==='ve'?veem(h,u,luzes(0,1)):aoLado(h,u)))continue;
      v.q=1;while(ocupado())await espera(60);const r=await pergunta(c,{t:'esc',cara:idCara(k),tit:p.g==='ve'?`${k.nome} apareceu`:`${k.nome} chegou ao seu lado`,sub:`${c.nome} preparou ${nomeP(p)}.`,bs:[{k:'sim',i:'olhar',n:'Agir agora',d:p.n||(p.k==='mov'?'Um movimento':'Uma ação')},{k:'nada',n:'Ainda não',d:'Continua preparado'}]});
      if(r.v==='sim'){await dispara(i,u.c);while(S.int)await espera(80)}}})().catch(e=>console.error(e)).finally(()=>{if(vig===v)vig=null})}

/* ---------- atrasar ---------- */
function abreAtraso(){const c=quemM();if(!c)return;const no=atrasaNao(c,rede==='jogador');if(no)return dizer(esc(no),2800);mira=null;const L=S.order.slice(S.turn+1).map(i=>[ch(i),tk(i)]).filter(([k,t])=>k&&(t&&vivo(t)||k.pc)&&(k.pc||rede!=='jogador'||t));
  dizer(`<div class="alv man"><p><b>Atrasar a vez</b>Não gasta nada. Você passa a agir mais tarde até o fim do combate.</p><div class="mans"><button class="mnb" data-atr=""><b>Esperar</b><span>Entra quando quiser. Se ninguém chamar, age no fim da rodada.</span></button>${L.map(([k])=>`<button class="mnb" data-atr="${esc(k.id)}"><b>Depois de ${esc(k.nome)}</b><span>Fica com a iniciativa ${esc(S.ini?.[k.id]??'dessa pessoa')}</span></button>`).join('')}</div><button class="b t" data-t="">Cancelar</button></div>`)}
OPS.atrasar=({c:cid,d},de)=>{const c=ch(cid),u=tk(cid);if(!c||!u||!vivo(u))return;const no=atrasaNao(c,de);if(no)return recusa(no,3000);const i=S.turn,alvo=d||S.order.at(-1);if(S.order.indexOf(alvo)<=i)return recusa('Escolha alguém que ainda vai agir.');
  mut(()=>{(S.esp??={})[cid]=d?2:1;S.order.splice(i,1);S.order.splice(S.order.indexOf(alvo)+1,0,cid);S.ini[cid]=S.ini[alvo];S.mv=null;S.turn=i-1});const k=ch(alvo);conta_(c,d&&(k.pc||vistoJ(tk(alvo)))?`${c.nome} vai agir depois de ${k.nome}.`:`${c.nome} espera para agir.`,2600);passar(1)};
/* quem esperava entra logo depois de quem está jogando */
OPS.entraja=({c:cid},de)=>{const c=ch(cid),u=tk(cid);if(espDe(c)!==1||!u||!vivo(u)||naVez(c))return;if(S.int)return recusa('Espere a ação preparada terminar.');const vez=S.order[S.turn],k=ch(vez);mut(()=>{S.esp[cid]=2;S.order=S.order.filter(q=>q!==cid);S.order.splice(S.order.indexOf(vez)+1,0,cid);S.turn=S.order.indexOf(vez);S.ini[cid]=S.ini[vez]});conta_(c,`${c.nome} age em seguida${k&&(k.pc||vistoJ(tk(vez)))?`, depois de ${k.nome}`:''}.`,2400);ui()};
DA_FICHA.push('preparar','gatilho','atrasar','entraja');
document.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d)return;
  if(d.ppk!==undefined){pp.k=d.ppk;pp.n=d.ppn;return telaPrep()}if(d.ppg){pp.g=d.ppg;telaPrep();if(d.ppg==='livre')$('ppt')?.focus();return}
  if(d.ppok){const t=$('ppt')?.value||'',q=pp;pp=null;dizer('');return agir('preparar',{c:q.c,k:q.k,n:q.n,g:q.g,t})}
  if(d.atr!==undefined){const c=quemM();dizer('');return c&&agir('atrasar',{c:c.id,d:d.atr})}
  if(d.a==='prepara')return abrePrep();if(d.a==='atrasa')return abreAtraso();if(d.a==='agora')return agir('gatilho',{c:quemM()?.id});if(d.a==='entraja')return agir('entraja',{c:quemM()?.id})});
