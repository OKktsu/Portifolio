'use strict';
/* Jogar online. Só o navegador do mestre (dono da página) grava a mesa no banco:
     mesa/*   o que é de todos    vista/<id>  o que aquele jogador vê    mestre/*  a mesa inteira, com criaturas e segredos
   Cada jogador pede as ações na própria presença (fila numerada); o mestre confere, rola e devolve o número feito. */
const LISTA={atk:()=>({n:'Novo ataque',p:'Luta',d:'1d6',m:20,x:2,r:1}),hab:()=>({n:'Nova habilidade',c:0,d:''}),rit:()=>({n:'Novo ritual',el:'Sangue',ci:1,t:'dano',d:'2d6',res:'Fortitude',r:6,ds:''}),inv:()=>({n:'Novo item',e:1,q:1})};
const PODE=/^(nome|kind|classe|trilha|origem|nex|prot|apv|asan|ape|ap|pers|hist|desl|at\.(AGI|FOR|INT|PRE|VIG)|per\.[A-Za-zÀ-ú]{3,16}\.[to]|(atk|hab|rit|inv)\.\d{1,2}\.(n|p|d|m|x|r|c|el|ci|t|res|ds|e|q))$/,AGENTES=['renata','teo','iara','civil'];
const custoPE=r=>[1,3,6,10][num(r.ci)-1]||1,fim=()=>{save();ui()},txt=(v,n)=>String(v??'').slice(0,n);

/* ---------- o que se pode fazer na mesa: vale para o clique do mestre e para o pedido do jogador ---------- */
const OPS={
  andar({c,x,y},de){const u=tk(c),k=ch(c);if(!u||!vivo(u))return;if(u._w){const n=u._w[0],r=u._w.length-1;u.x=n[0];u.y=n[1];delete u._w;if(r&&S.mv?.c===c)S.mv.n=Math.max(0,S.mv.n-r)}const p=rota(u,x|0,y|0),no=p&&semPasso(k,p.length-1);if(no)return recusa(no,3200);if(p&&(!de||p.length<41)){andar(u,p);gasta(k,{n:gasto(k).n+p.length-1});barra()}else if(de)recusa('Tem algo no caminho.')},
  porta({k},de){if(E.get(k)!=='d')return;if(de){const [o,x,y]=k.split(','),a=+x+(o==='h'?.5:0),b=+y+(o==='v'?.5:0);if(!sc().toks.some(t=>S.donos?.[t.c]===de&&Math.hypot(t.x+.5-a,t.y+.5-b)<2.3))return recusa('Chegue mais perto da porta.')}porta(k);save()},
  usar:({c,i,t},de)=>atacar(c,i,t,de),
  correr({c}){const k=ch(c);if(!lutando(k)||!naVez(k))return recusa('Só dá para correr na sua vez.');if(gasto(k).p)return recusa('A ação padrão deste turno já foi usada.');mut(()=>gasta(k,{p:1,x:1}));avisa(`${k.nome} corre.`,1800);ui()},
  per({c,n}){if(PER.some(p=>p[0]===n))return rolarPer(ch(c),n)},
  at({c,a}){const k=ch(c);if(ATR[a])return teste(num(k.at[a]),0,`${k.nome}, ${ATR[a]}`,{skin:skin(k)})},
  ta({c,i}){const k=ch(c),a=k.atk?.[i];if(!a)return;const p=perOf(k,PER.some(q=>q[0]===a.p)?a.p:'Luta');return teste(p.n,p.b,`${k.nome}, ${a.n}`,{skin:skin(k)})},
  td({c,i}){const k=ch(c),a=k.atk?.[i];if(a)return rolaF(a.d,`Dano de ${a.n}`,{skin:skin(k)})},
  custo({c,i}){const k=ch(c),r=k.rit?.[i];if(!r)return;const q=custoPE(r),p=perOf(k,'Ocultismo'),dt=20+q;return teste(p.n,p.b,`${k.nome}, custo do paranormal`,{skin:skin(k),ver:v=>v>=dt?`Passou da DT ${dt}`:`Falhou, -${q} SAN`}).then(r=>{if(r.total<dt){k.san=Math.max(0,num(k.san)-q);fim()}})},
  teste({n,b,dt},de){n=Math.max(0,Math.min(10,num(n)));b=Math.max(-99,Math.min(99,num(b)));dt=num(dt);return teste(n,b,de?`Teste de ${quem(de)}`:'Teste',{skin:skinDe(de),ver:v=>v>=dt?`Passou na DT ${dt}`:`Não passou na DT ${dt}`})},
  rola({f},de){f=txt(f,40);return rolaF(f,de?`${quem(de)}, ${f}`:f,{skin:skinDe(de)})},
  rec({c,k,d,v}){const q=ch(c);if(!['pv','san','pe'].includes(k))return;mut(()=>{q[k]=Math.max(0,Math.min(calc(q)[k],d===undefined?num(v):num(q[k])+num(d)))},'rec'+c+k);ui()},
  conj({c,i}){const k=ch(c),r=k.rit?.[i];if(!r)return;const q=custoPE(r);if(num(k.pe)<q)return recusa('Faltam PE.');mut(()=>k.pe-=q);reg_(`${k.nome} conjura ${r.n}`,q+' PE');avisa(`${k.nome} conjura ${r.n}.`,2600);ui()},
  hab({c,i}){const k=ch(c),a=k.hab?.[i];if(!a)return;if(num(k.pe)<num(a.c))return recusa('Faltam PE.');mut(()=>k.pe-=Math.max(0,num(a.c)));reg_(`${k.nome} usa ${a.n}`,num(a.c)+' PE');avisa(`${k.nome} usa ${a.n}.`,2400);ui()},
  set({c,p,v},de){if(!PODE.test(p)||p==='kind'&&!AGENTES.includes(v)||p==='classe'&&!CLS[v])return;const k=ch(c),q=p.split('.');if(LISTA[q[0]]&&!k[q[0]]?.[q[1]])return;v=typeof v==='number'?Math.max(-999,Math.min(999,Math.round(v))):txt(v,8000);if(q[0]==='at')v=Math.max(0,Math.min(de?6:20,num(v)));mut(()=>campo(k,p,v),'set'+c+p);ui()},
  mais({c,l}){const k=ch(c);if(!LISTA[l]||(k[l]?.length||0)>39)return;mut(()=>(k[l]??=[]).push(LISTA[l]()));ui()},
  rm({c,l,i}){const k=ch(c);if(!LISTA[l]||!k[l]?.[i])return;mut(()=>k[l].splice(i,1));ui()},
  lant({c,v}){const u=tk(c);if(!u)return;u.off=!!v;save();ver();barra()},
  mesa({c},de){if(tk(c)||!ch(c))return;const g=sc().toks.find(t=>ch(t.c)?.pc);mut(()=>{const s=de&&g?lugarLivre(Math.round(g.x),Math.round(g.y)):lugarLivre();sc().toks.push({c,x:s[0],y:s[1],f:0})});ver();ui()},
  novoA(a,de){if(S.chars.length>59)return;const n=novoAgente();mut(()=>S.chars.push(n));if(de){dar(de,n.id);OPS.mesa({c:n.id},de)}else fic=n.id;ui()},
  nota(a,de){const o=S.notas.find(n=>n.id===a.id);if(de&&(o?.s||S.notas.length>199))return;const n={por:o?.por||(de?quem(de):''),t:txt(a.t,120),g:txt(a.g,20),b:txt(a.b,6000),s:de?false:!!a.s};mut(()=>o?Object.assign(o,n):S.notas.unshift({id:uid(),...n}));ui()},
  rnota({id},de){mut(()=>S.notas=S.notas.filter(n=>n.id!==id||de&&n.s));ui()},
  tra({c,p}){if(!/^#[0-9a-f]{6}$/.test(c)||!Array.isArray(p))return;p=p.slice(0,400).map(a=>[+a?.[0]||0,+a?.[1]||0]);mut(()=>{const L=sc().tra;L.push({c,p});let n=L.reduce((s,t)=>s+t.p.length,0);while(n>7000)n-=L.shift().p.length});ferr()},
  async passar(a,de){const v=S.turn+'/'+S.rod;if(de&&S.donos?.[S.order[S.turn]]!==de)return;while(ocupado()||de&&rolando)await espera(50);if(S.turn+'/'+S.rod===v)passar()},
  pegar({c},de){const k=ch(c);if(!k?.pc||S.donos?.[c])return recusa('Esse agente já tem dono.');(S.apel??={})[de]=quem(de);dar(de,c);OPS.mesa({c},de)},
  largar(a,de){dar(de,'')}};
const DA_FICHA=['andar','correr','usar','per','at','ta','td','custo','rec','conj','hab','set','mais','rm','lant','mesa'],ROLA=['usar','per','at','ta','td','custo','teste','rola'];
let ultA_='',ultT_=0,ato=Promise.resolve();
/* clique dobrado conta uma vez; quem rola espera os dados da mesa pararem, em vez de perder o clique */
const agir=(op,a={})=>{const j=op+JSON.stringify(a),n=performance.now(),rola=ROLA.includes(op);if((rola||op==='correr'||op==='passar')&&j===ultA_&&n-ultT_<650)return;ultA_=j;ultT_=n;if(rede==='jogador')return pede(op,a);
  const vai_=()=>{const c=a.c&&ch(a.c);sombra=!!c&&!c.pc&&rola&&!(tk(c.id)&&vistoJ(tk(c.id)));return Promise.resolve(OPS[op](a,null)).finally(()=>sombra=false)};if(!rola||!ocupado()&&!atos)return rola?(atos++,ato=vai_().catch(e=>console.error(e)).finally(()=>atos--)):vai_();
  atos++;return ato=ato.then(async()=>{while(ocupado())await espera(50);await vai_()}).catch(e=>console.error(e)).finally(()=>atos--)};let atos=0;

/* ---------- quem está aqui ---------- */
let sala=null,banco=null,usuario=null,gente=[],dono=false,ligado=false,apelido='',D={},pronto=false,exvV=-1,edgV='',imgV='',relogios=[],soltaR=[],semSala='',feitos={},partes={},filaR=[],rolando=false,vazoes={},seqN=0,saida=[],emSala=false,olhos={},velada=false;
try{apelido=localStorage.getItem(KEY+'-nome')||''}catch(e){}
const chave=p=>p.by||(typeof p.presence.id==='string'&&p.presence.id.slice(0,80))||'p:'+p.peer,ehMestre=p=>chave(p)===S.mestre&&p.presence.m===1,temMestre=()=>gente.some(p=>chave(p)===D.geral?.mestre&&p.presence.m===1);
const quem=k=>{const p=gente.find(p=>chave(p)===k&&p.presence.nick);return txt(p?.presence.nick,24)||S.apel?.[k]||'Alguém'},skinDe=k=>{const c=S.chars.find(c=>k&&S.donos?.[c.id]===k);return c?skin(c):'civil'};
const pessoas=()=>{const m=new Map();for(const p of gente)if(p.kind!=='agent'&&chave(p)!==(rede==='mestre'?eu:S.mestre))m.set(chave(p),p);return[...m.keys()]};
function dar(k,c){S.donos??={};for(const i in S.donos)if(S.donos[i]===k)delete S.donos[i];if(c)S.donos[c]=k;fim()}
const poe=o=>{sala?.presence(o).catch(()=>{})};
function mostraOlhar(c,f){if(rede!=='so')poe({olha:[c,Math.round(f*50)/50]})}
function mostraCursor(g){if(rede==='jogador')poe({cur:[Math.round(g[0]*20)/20,Math.round(g[1]*20)/20]})}
function cursores(){if(rede==='so')return;const n=Date.now();for(const p of gente){const g=p.presence.cur;if(p.sameTab||!Array.isArray(g)||n-p.updatedAt>7000||ehMestre(p))continue;const [x,y]=scr(+g[0]||0,+g[1]||0),c=S.chars.find(c=>S.donos?.[c.id]===chave(p));X.fillStyle=COR[c?.kind]||'#fff';X.strokeStyle='#000';X.lineWidth=2;X.beginPath();X.moveTo(x,y);X.lineTo(x+5,y+17);X.lineTo(x+9,y+10);X.lineTo(x+17,y+9);X.closePath();X.stroke();X.fill();rot(quem(chave(p)),x+26,y+32)}}
function olhares(){for(const p of gente){const o=p.presence.olha;if(!Array.isArray(o)||p.sameTab)continue;const u=tk(o[0]),f=+o[1];if(!u||!isFinite(f)||olhos[p.peer]===o[0]+f)continue;if(!(ehMestre(p)||S.donos?.[o[0]]===chave(p)))continue;olhos[p.peer]=o[0]+f;if(!u._w){u.f=f;girou=true}}}

/* ---------- mestre ---------- */
const abaId=(()=>{let i=uid()+uid();try{i=sessionStorage.getItem('aba')||i;sessionStorage.setItem('aba',i)}catch(e){}return i})();
const tranca=()=>banco.doc('mestre/trava').acquire({holder:abaId,ttlMs:15000});
async function abrir(){if(rede==='mestre')return;if(!banco||!sala)return dizer('Não consegui conectar. Confira se você entrou na sua conta e recarregue a página.',4500);
  if(abrindo)return;abrindo=true;try{dizer('Abrindo a mesa…');const outra=()=>gente.some(p=>p.isMe&&!p.sameTab&&p.presence.m===1);
    /* ao recarregar, a trava e a presença da aba antiga ainda duram alguns segundos */
    for(let i=0;;i++){if((await tranca()).acquired&&!outra())break;if(i>14||i>4&&outra()){dizer('A mesa está aberta em outra aba ou aparelho seu. Feche lá e tente de novo.',6000);return}dizer('Retomando a mesa. Pode levar meio minuto…');await espera(2000)}
    const le=async n=>{const d=await banco.doc(n).get();if(!d.exists&&d.metadata.fromCache)throw Error('sem resposta');return d},g=await le('mestre/geral');
    /* a mesa guardada online vale, a não ser que esta cópia seja a continuação direta dela */
    let bs=[];try{bs=JSON.parse(localStorage.getItem(KEY+'-base'))||[]}catch(e){}if(g.exists&&!bs.includes(g.data().t)){try{localStorage.setItem(KEY+'-antes',JSON.stringify(S,strip))}catch(e){}const n=JSON.parse(JSON.stringify(g.data()));n.sc={};for(const k of ['clinica','vazio','img']){const c=await le('mestre/cena-'+k);n.sc[k]=c.exists?JSON.parse(JSON.stringify(c.data())):S.sc[k]}S=n;migra();pilha.length=0;selIt=null;mira=null;if(!tk(sel))sel=null;readEx();montar()}
    const p=gente.find(p=>p.sameTab);eu=p?chave(p):await usuario.id();S.mestre=eu;S.donos??={};S.t??=Date.now();if(S.fundo&&!fundo)carregaFundo(S.fundo);else if(fundo&&!S.fundo)enviaFundo(fundo);rede='mestre';sujoM=true;vazoes={};/* versões antigas guardavam todas as fichas aqui */banco.doc('mesa/fichas').get().then(d=>d.exists&&d.data().l?.length&&banco.doc('mesa/fichas').set({l:[]})).catch(()=>{});poe({m:1,cur:null,fila:null});ouvir();
    relogios=[setInterval(publica,350),setInterval(()=>tranca().then(t=>{if(!t.acquired&&rede==='mestre'){para();dizer('A mesa foi aberta em outra aba sua. Esta parou de transmitir.',6000)}}).catch(()=>{}),5000)];publica();dizer('Mesa aberta. Deixe esta aba aberta e à vista durante o jogo.',4000);ui()}catch(e){console.error(e);dizer('Não consegui abrir a mesa online. Tente de novo.',4500)}finally{abrindo=false}}
let abrindo=false;const base_=(...t)=>{try{localStorage.setItem(KEY+'-base',JSON.stringify(t))}catch(e){}};let baseT=0;
function para(){relogios.forEach(clearInterval);relogios=[];rede='so';oculto=false;filaR=[];poe({m:null,ok:null});ui()}
async function fechar(){const g=publico().geral;para();try{await banco.doc('mesa/geral').set({...g,aberta:false});dizer('Mesa fechada. Tudo ficou guardado.',3000)}catch(e){dizer('Fechei aqui, mas não consegui avisar os jogadores.',4000)}}
/* o que é de todos fica em mesa/; o que cada jogador enxerga vai para vista/<id dele>, que só ele e o mestre leem */
const toco=(c,ve)=>({id:c.id,pc:c.pc?1:0,stub:1,nome:c.nome,kind:c.kind,el:'',classe:c.pc?c.classe:'',pv:ve?Math.ceil(4*num(c.pv)/(calc(c).pv||1))*25:100,pvm:100,def:0,at:{},per:{},atk:[]});
const lemb={},conh={};
function publico(){packEx();const c=sc(),ls=luzes(0,1),V={},ag=Date.now(),vv=(h,u)=>{const k=h.c+'>'+u.c;if(veem(h,u,ls)){lemb[k]=ag;return true}return ag-(lemb[k]||0)<SOBRA&&linha(h,u)};
  for(const [cid,k] of Object.entries(S.donos||{})){const eu_=ch(cid),h=tk(cid);if(!eu_||k.startsWith('p:'))continue;const ve=h?c.toks.filter(u=>ch(u.c)&&vv(h,u)):[],ids=new Set(ve.map(u=>u.c)),jv=conh[cid]??=new Set(),_=ids.forEach(i=>jv.add(i)),sabe=i=>ch(i)?.pc||jv.has(i),resto=c.toks.filter(u=>!ids.has(u.c)&&u!==h&&(ch(u.c)?.pc||jv.has(u.c)&&S.order.includes(u.c))),D=S.order.map(i=>tk(i)?i:'');
    V[k]={c:cid,cena:S.cena,l:[eu_,...ve.filter(u=>u!==h).map(u=>toco(ch(u.c),1)),...resto.map(u=>toco(ch(u.c),ch(u.c).pc?1:0))],order:D.map(i=>!i?'':sabe(i)?i:'?'),ini:D.map(i=>i&&sabe(i)?S.ini?.[i]??null:null),ex:emp(S.mem&&h?memDe(cid):BASE),lz:c.toks.filter(u=>ch(u.c)?.pc&&!u.off&&vivo(u)&&!ids.has(u.c)).map(u=>[Math.round(u.x),Math.round(u.y),Math.round(u.f*20)/20]),
      toks:ve.map(u=>{const d=u._w?.[u._w.length-1],p=d&&(u===h||veem(h,{x:d[0],y:d[1]},ls))?d:[u.x,u.y];return{c:u.c,x:Math.round(p[0]),y:Math.round(p[1]),f:Math.round(u.f*100)/100,off:!!u.off}})}}
  return{V,geral:{aberta:true,mestre:eu,cena:S.cena,agentes:S.chars.filter(k=>k.pc).map(k=>({id:k.id,nome:k.nome,kind:k.kind,classe:k.classe})),turn:S.turn,rod:S.rod,mv:S.mv&&ch(S.mv.c)?.pc?S.mv:null,solto:!!S.solto,mem:!!S.mem,auto:S.auto,grade:S.grade,donos:S.donos||{},notas:S.notas.filter(n=>!n.s),log:S.log.filter(l=>!l.s).slice(0,40),doors:c.doors,exv:S.exv||0,amb:c.amb,img:S.fundo||''},
    cena:{cena:S.cena,edges:c.edges,itens:c.itens,tra:c.tra}}}
function grava(nome,obj){const w=vazoes[nome]??={};if(w.uso||w.pausa>Date.now())return;const s=JSON.stringify(obj,(k,v)=>k==='f'?undefined:v);if(s===w.s)return;w.uso=true;const mt=nome==='mestre/geral'?obj.t:0;if(mt)base_(baseT,mt);
  banco.doc(nome).set(JSON.parse(JSON.stringify(obj,strip))).then(()=>{w.s=s;w.er=0;if(mt)base_(baseT=mt)}).catch(e=>{w.pausa=Date.now()+3000;if((w.er=(w.er||0)+1)===2)dizer(e?.code==='quota_exceeded'?'O espaço da mesa online encheu.':'Os jogadores podem estar vendo a mesa atrasada. Estou tentando de novo.',5000)}).finally(()=>w.uso=false)}
function publica(){if(rede!=='mestre')return;const p=publico();grava('mesa/cena',p.cena);for(const k in p.V)if(/^[\w.~:@+-]{1,190}$/.test(k))grava('vista/'+k,p.V[k]);grava('mesa/geral',p.geral);
  if(sujoM&&!(vazoes.mm>Date.now())){vazoes.mm=Date.now()+2000;sujoM=false;const {sc:q,...g}=S;grava('mestre/geral',g);for(const k in q)grava('mestre/cena-'+k,q[k])}}
const emite=(k,d)=>{sala?.emit('mesa',{k,...d}).catch(()=>{})};
/* pedidos dos jogadores */
function atende(p){const f=p.presence.fila;if(!Array.isArray(f)||p.sameTab||p.kind==='agent')return;const k=chave(p);let ult=feitos[p.peer]||0;
  for(const r of f){const n=+r?.n;if(!(n>ult))continue;ult=n;if(r.id){const q=partes[p.peer+r.id]??=[];q[r.i|0]=txt(r.s,900);if((r.i|0)===(r.z|0)-1){delete partes[p.peer+r.id];try{recebe(JSON.parse(q.join('')),k)}catch(e){}}}else recebe(r,k)}
  if(ult!==feitos[p.peer]){feitos[p.peer]=ult;const vivos=new Set(gente.map(q=>q.peer));for(const i in feitos)if(!vivos.has(i))delete feitos[i];try{sessionStorage.setItem('feitos',JSON.stringify(feitos))}catch(e){}poe({ok:{...feitos}})}}
function recebe(r,k){const op=r?.op,a=r?.a||{};if(!Object.hasOwn(OPS,op)||typeof a!=='object')return;if(DA_FICHA.includes(op)&&(typeof a.c!=='string'||!ch(a.c)?.pc||S.donos?.[a.c]!==k))return;if('i' in a&&!Number.isInteger(a.i))return;if(op==='set'&&typeof a.p!=='string')return;
  if(ROLA.includes(op)){if(filaR.filter(q=>q[2]===k).length<3){filaR.push([op,a,k]);girarFila()}return}const ant=atuando;atuando=k;try{OPS[op](a,k)}catch(e){console.error(e)}atuando=ant}
async function girarFila(){if(rolando)return;rolando=true;while(filaR.length){while(ocupado())await espera(60);const [op,a,k]=filaR.shift();atuando=k;try{await OPS[op](a,k)}catch(e){console.error(e)}atuando=null;await espera(500)}rolando=false}
async function enviaFundo(c){if(!usuario||!(await usuario.isOwner()))return;try{const as=await claude.use('assets');if(!as)return;const b=await new Promise(r=>c.toBlob?c.toBlob(r,'image/jpeg',.82):r(null));if(!b)return;const u=await as.upload(b);S.fundo=u.id;save()}catch(e){dizer('A imagem abriu aqui, mas não foi para os jogadores.',4000)}}
function carregaFundo(id){if(!/^[\w.-]+$/.test(id)||imgV===id)return;imgV=id;const i=new Image();i.onload=()=>{fundo=i;delete base.img;if(S.cena==='img')montar()};if(window.SALA)SALA.imagem(id).then(d=>{if(d)i.src=d},()=>imgV='');else i.src='/_blob/'+id}

/* ---------- jogador ---------- */
const bytes=s=>new TextEncoder().encode(s).length;
function pede(op,a={}){if(semSala)return dizer(semSala,4000);if(!temMestre())return dizer('O mestre não está na mesa agora.',2600);if(op==='tra')sc().tra.push(a);
  if(op==='set')saida=saida.filter(r=>!(r.op==='set'&&!r._j&&r.a.p===a.p&&r.a.c===a.c));const r={op,a},s=JSON.stringify(r);if(s.length>800){const id=uid(),z=Math.ceil(s.length/600);for(let i=0;i<z;i++)saida.push({n:++seqN,id,i,z,s:s.slice(i*600,i*600+600)})}else saida.push({n:++seqN,...r});empurra()}
function empurra(){const L=[];let t=0;for(const r of saida){t+=bytes(JSON.stringify(r))+1;if(L.length&&t>3000)break;L.push(r)}poe({fila:L.length?L:null})}
function entregue(){const p=gente.find(ehMestre),me=gente.find(p=>p.sameTab);const n=+(p?.presence.ok?.[me?.peer]||0);if(saida.length&&saida[0].n<=n){saida=saida.filter(r=>r.n>n);empurra()}}
function vai(u,x,y){if(Math.hypot(u.x-x,u.y-y)<.01)return;const p=livre(x,y,u)?rota(u,x,y):null;if(p&&p.length<41&&p.length>1)u._w=p.slice(1);else{u.x=x;u.y=y;delete u._w}}
function acerta(){if(!pronto||rede!=='jogador')return;const n=performance.now();for(const t of D.vista?.toks||[]){const u=tk(t.c);if(!u||u._ate>n)continue;const d=u._w?.[u._w.length-1]||[u.x,u.y];if(d[0]!==t.x||d[1]!==t.y)vai(u,t.x,t.y);else if(!u._w&&t.c!==minha()?.id&&!ch(t.c)?.pc)u.f=t.f}}
function aplica(){const g=D.geral,k=D.cena,v=D.vista;if(!g||rede!=='jogador')return telaEntrada();const cid=Object.keys(g.donos||{}).find(c=>g.donos[c]===eu);
  /* sem agente não há o que ver; com agente, espera a vista dele chegar */
  if(!cid||!g.aberta){if(pronto){S.donos=g.donos||{};S.order=[];sc().toks=[];pronto=false}ultA='';return telaEntrada()}
  if(!k||!v||k.cena!==g.cena||v.cena!==g.cena||v.c!==cid)return pronto?0:telaEntrada();
  const trocou=!pronto||S.cena!==g.cena||ultA!==cid,vel=trocou?new Map():new Map(sc().toks.map(t=>[t.c,t])),vezA=pronto?S.order[S.turn]+'/'+S.rod:'',cp=o=>JSON.parse(JSON.stringify(o)),graA=pronto?S.grade:g.grade,log1=S.log,exA=trocou?'':sc().ex;
  const tem=new Set(v.l.map(c=>c.id)),L=[...cp(v.l),...(g.agentes||[]).filter(a=>!tem.has(a.id)).map(a=>toco({...a,pc:1},0))];
  S={cena:g.cena,chars:L,best:[],order:cp(v.order||[]),ini:{},turn:g.turn,rod:g.rod,mv:g.mv,solto:g.solto,mem:g.mem,notas:cp(g.notas||[]),log:cp(g.log||[]),auto:g.auto,grade:graA,donos:g.donos||{},mestre:g.mestre,sc:{[g.cena]:{edges:cp(k.edges||{}),doors:cp(g.doors||{}),itens:cp(k.itens||[]).filter(i=>PECAS[i.k]),tra:cp(k.tra||[]),ex:v.ex,amb:g.amb,toks:cp(v.toks||[]).filter(t=>L.some(c=>c.id===t.c)).map(n=>{const o=vel.get(n.c);if(!o)return n;o.off=n.off;return o})}}};
  S.order.forEach((c,i)=>{if(c&&c!=='?'&&v.ini?.[i]!=null)S.ini[c]=num(v.ini[i])});for(const c of S.chars)if(!PECAS[c.kind])c.kind='civil';pronto=true;if(g.img&&g.cena==='img')carregaFundo(g.img);
  const ed=JSON.stringify(k.edges)+Object.keys(g.doors||{}).length;if(trocou){ultA=cid;sel=fic=cid;tool='mover';selIt=null;mira=null;readEx();montar();const t=tk(cid);if(t)cam={x:t.x+.5,y:t.y+.5,z:Math.max(34,Math.min(VR.h/11,VR.w/12))};entrei()}else{if(ed!==edgV)paredes();else solidos();if(g.exv!==exvV)readEx();else if(v.ex!==exA){const a=expl.slice();readEx();for(let i=0;i<a.length;i++)expl[i]|=a[i]}ver()}edgV=ed;exvV=g.exv;acerta();
  const q=S.order[S.turn];if(q&&vezA&&q+'/'+S.rod!==vezA&&!girando){mira=null;const c=ch(q);if(q===cid){sel=cid;centrar(cid);nota([220,330],'triangle',.8,.07)}else dizer(`Rodada ${S.rod}. ${c?'Vez de '+esc(c.nome):'Algo se move no escuro'}.`,2400)}
  if(!tk(cid))dizer('Seu agente está fora deste mapa.',3000);if(busy)S.log=log1;ui()}
let ultA='';
const minha=()=>S.chars.find(c=>c.pc&&S.donos?.[c.id]===eu);
/* cenas ao vivo: dados, danos e avisos chegam em ordem e tocam em ordem */
let trem=Promise.resolve(),atraso=0;const poeTrem=fn=>{atraso++;trem=trem.then(()=>fn(atraso>6)).catch(e=>console.error(e)).finally(()=>atraso--)};
const FALAS={rolo:d=>poeTrem(async pula=>{if(pula||!Array.isArray(d.l)||d.l.length>30||d.val?.length!==d.l.length||d.l.some(s=>!SHAPES[s]&&s!==100))return;if(sm&&aba&&aba!=='dados'&&![minha()?.nome,apelido].some(n=>n&&String(d.r).startsWith(n))){dizer(`<span>${esc(txt(d.r,120))}: <b>${num(d.m)+(d.f?Math[d.f==='l'?'min':'max'](...d.val.map(Number)):d.val.reduce((a,b)=>a+ +b,0))}</b></span>`,2600);if(D.geral)S.log=[...(D.geral.log||[])];return}while(busy)await espera(40);await jogar(d.l,num(d.m),txt(d.r,120),{val:d.val.map(Number),fica:['h','l'].includes(d.f)?d.f:'',skin:SKIN[d.s]?d.s:'civil',v:txt(d.v,60)});if(D.geral)S.log=[...(D.geral.log||[])];if(aba==='dados')logUi()}),
  bote:d=>poeTrem(()=>{const a=tk(d.a),b=tk(d.b);if(a&&b)bote(a,b)}),flu:d=>poeTrem(()=>{const u=tk(d.c);if(u)flu(u,txt(d.t,20),/^#[0-9a-f]{6}$/.test(d.cor)?d.cor:'#fff')}),raio:d=>poeTrem(()=>{const a=tk(d.a),b=tk(d.b);if(a&&b)return raio(a,b,/^#[0-9a-f]{6}$/.test(d.cor)?d.cor:'#fff')}),
  diz:d=>poeTrem(()=>dizer(esc(txt(d.t,200)),Math.min(6000,num(d.ms)||3000))),nao:d=>{if(d.p===eu)dizer(esc(txt(d.t,200)),2800)},anda:d=>{const u=tk(d.c);if(u){u._ate=performance.now()+1800;vai(u,+d.x|0,+d.y|0)}},porta:d=>{if(E.get(d.k)==='d'){sc().doors[d.k]=d.v?1:0;solidos();nota([88,62],'sawtooth',.4,.03)}},ini:d=>poeTrem(()=>{if(!pronto||!Array.isArray(d.r)||d.r.length>40)return;const r=d.r.filter(q=>typeof q.c==='string'&&Array.isArray(q.d)&&q.d.length&&q.d.length<11&&q.d.every(v=>v>0&&v<21)).map(q=>({c:q.c,d:q.d.map(Number),b:num(q.b),a:num(q.a),t:(num(q.a)>0?Math.max(...q.d):Math.min(...q.d))+num(q.b)}));if(r.length)return girarIni(r)}),vez(){}};
function ouvir(){if(velada||!sala)return;velada=true;soltaR.push(sala.on('mesa',m=>{if(rede!=='jogador'||!pronto||m.sameTab||m.by&&S.mestre&&m.by!==S.mestre)return;const d=m.data;if(d&&Object.hasOwn(FALAS,d.k))FALAS[d.k](d)},()=>{}))}

/* ---------- telas ---------- */
const linhaP=k=>`<label>${esc(quem(k))}<select data-dono="${esc(k)}"><option value="">Assistindo</option>${S.chars.filter(c=>c.pc).map(c=>`<option value="${esc(c.id)}" ${S.donos?.[c.id]===k?'selected':''}>${esc(c.nome)}</option>`).join('')}</select></label>`;
function painelRede(){const L=pessoas(),nome=k=>`<b>${esc(quem(k))}</b>`;
  if(rede==='jogador')return`<h3>Na mesa</h3>${L.map(k=>`<p>${nome(k)}<br><span class="soft">${esc(S.chars.find(c=>S.donos?.[c.id]===k)?.nome||'Assistindo')}</span></p>`).join('')}<p class="soft">${temMestre()?'O mestre está na mesa.':'O mestre saiu. Espere ele voltar.'}</p>${minha()?'<button class="b" data-r="largar">Trocar de agente</button>':'<button class="b r" data-r="entra">Escolher agente</button>'}`;
  if(rede==='mestre')return`<h3>Mesa aberta</h3>${L.length?L.map(linhaP).join(''):'<p>Ninguém entrou ainda.</p>'}${window.SALA?`<p class="soft">Mande este link para os jogadores.</p><button class="b r" data-r="copiaJ">Copiar convite</button><button class="b" data-r="copiaM">Copiar meu link de mestre</button>`:'<p class="soft">Para convidar, use o botão Compartilhar do Claude com o e-mail da conta de cada um. Permissão só para ver já basta para jogar.</p>'}${window.SALA?'<p class="soft">A mesa fica guardada neste navegador. Para usar outro aparelho, leve uma cópia.</p><button class="b" data-r="baixa">Baixar cópia</button><button class="b" data-r="abre">Abrir uma cópia</button>':'<button class="b t" data-r="fechar">Fechar a mesa</button>'}`;
  if(window.SALA?.modo==='mestre')return`<h3>Jogar online</h3><p class="soft">${esc(SALA.aviso||'Abrindo a mesa…')}</p>`;
  if(!window.claude?.use)return'<h3>Jogar online</h3><p class="soft">Abra esta página no Claude, na sua conta, para jogar com outras pessoas.</p>';
  if(!ligado)return'<h3>Jogar online</h3><p class="soft">Conectando…</p>';if(!dono)return'<h3>Jogar online</h3><p class="soft">Entre na sua conta Claude e abra o convite do mestre para participar. Aqui você está em uma mesa só sua.</p>';
  return`<h3>Jogar online</h3><p class="soft">Você é o mestre. Ao abrir, os convidados entram, escolhem um agente e veem só o que ele vê. O mapa inteiro, as criaturas e os segredos ficam com você.</p><button class="b r" data-r="abrir">Abrir a mesa</button>`}
async function copiaLink(t,ok){try{await navigator.clipboard.writeText(t);dizer(ok,3000)}catch(e){dizer(`<input readonly value="${esc(t)}" aria-label="Link" onfocus="this.select()">`,15000);$('say').querySelector('input').focus()}}
function cliqueRede(r,v){if(r==='cria')return SALA.cria();if(r==='copiaJ')return copiaLink(SALA.jogadorLink,'Convite copiado. É só mandar para os jogadores.');if(r==='copiaM')return copiaLink(SALA.mestreLink,'Link de mestre copiado. Quem tem esse link manda na mesa.');if(r==='baixa')return baixaCopia();if(r==='abre')return $('copia').click();if(r==='abrir')return abrir();if(r==='fechar')return fechar();if(r==='largar'){pede('largar');return}if(r==='entra')return telaEntrada();
  if(r==='pegar'||r==='criar'){const n=$('nick').value.trim().slice(0,24);if(!n){$('nick').focus();return dizer('Escreva seu nome.',2200)}apelido=n;try{localStorage.setItem(KEY+'-nome',n)}catch(e){}poe({nick:n});if(r==='criar')edit=true;const ok=temMestre();pede(r==='pegar'?'pegar':'novoA',r==='pegar'?{c:v}:{});if(ok&&r==='criar'){aba='ficha';layout()}}}
let telaS='';const entrei=()=>{$('entra').hidden=true;telaS='';ui()};
function telaEntrada(){const e=$('entra'),g=D.geral;let h='';if(rede!=='jogador')return;
  if(erroDb)h=`<h2>${erroDb}</h2>`;else if(!emSala&&!semSala||g===undefined)h='<h2>Entrando na mesa…</h2>';else if(!g||!g.aberta)h='<h2>A mesa está fechada</h2><p>Assim que o mestre abrir, ela aparece aqui sozinha.</p>';
  else if(semSala)h=`<h2>Falta o convite</h2><p>${semSala}</p>`;else if(Object.values(g.donos||{}).includes(eu)){if(pronto){e.hidden=true;telaS='';return}h='<h2>Carregando o mapa…</h2>'}
  else h=`<h2>Entrar na mesa</h2><label>Seu nome<input id="nick" maxlength="24" autocomplete="nickname" value="${esc($('nick')?.value||apelido||'')}"></label><p>Escolha seu agente</p><div class="esc">${(g.agentes||[]).map(c=>{const d=g.donos?.[c.id];return`<button data-r="pegar" data-v="${esc(c.id)}" ${d?'disabled':''}>${cara(c.kind,64)}<b>${esc(c.nome)}</b><span>${d?'Com '+esc(quem(d)):esc(c.classe)}</span></button>`}).join('')}</div><div class="row"><button class="b" data-r="criar">Criar o meu</button></div>${temMestre()?'':'<p class="soft">O mestre ainda não chegou.</p>'}`;
  e.hidden=false;if(h===telaS||e.contains(document.activeElement)&&document.activeElement.id==='nick')return;telaS=h;e.innerHTML=h;retratos(e)}

/* ---------- ligação ---------- */
let erroDb='',avisoM=null;
async function conecta(){if(window.SALA?.solto){const e=$('entra');e.hidden=false;e.innerHTML='<h2>Mesa da Ordem</h2><p>Uma mesa para jogar Ordem Paranormal com os amigos, direto no navegador.</p><div class="row"><button class="b r" data-r="cria">Criar uma mesa</button></div><p class="soft">Vai jogar? Abra o link que o mestre mandou.</p>';return}if(window.SALA)SALA.fala=()=>{if(tool==='gente')opcoes();if(SALA.aviso)dizer(esc(SALA.aviso),9000)};if(!window.claude?.use)return;dizer('Conectando…');const [u,d,r]=await Promise.all(['user','db','room'].map(n=>claude.use(n).catch(()=>null)));usuario=u;banco=d;sala=r;dono=(await u?.isOwner())??false;ligado=true;dizer('');opcoes();const meuId=await u?.id();if(meuId)sala?.presence({id:meuId}).catch(()=>{});
  if(sala){soltaR.push(sala.onPeers(({peers,left})=>{gente=peers;emSala=true;const me=peers.find(p=>p.sameTab);if(me&&rede==='jogador')eu=chave(me);left.forEach(p=>delete olhos[p.peer]);olhares();if(rede==='mestre')peers.forEach(atende);if(rede==='jogador'){entregue();const t=temMestre();if(t!==avisoM){if(avisoM!==null&&pronto)dizer(t?'O mestre voltou.':'O mestre saiu. A mesa espera ele voltar.',t?2400:5000);avisoM=t}}painelVivo()},()=>{perdeu()}))}
  if(dono){if(!banco||!sala)return;try{feitos=JSON.parse(sessionStorage.getItem('feitos'))||{}}catch(e){}try{const g=await banco.doc('mesa/geral').get();if(g.exists&&g.data().aberta){for(let i=0;i<40&&!gente.length;i++)await espera(100);await abrir()}}catch(e){}return}
  if(!banco){return}
  rede='jogador';gm=false;gmV=0;prep=false;eu=meuId;clearTimeout(svT);tool='mover';selIt=null;aba='';layout();ui();if(!sala)perdeu();else{ouvir();if(apelido)poe({nick:apelido});setTimeout(()=>{if(!emSala)perdeu()},9000)}telaEntrada();
  const lento=setTimeout(()=>{if(D.geral===undefined){erroDb='Não consegui falar com a mesa ainda. Continuo tentando.';telaEntrada()}},10000);
  for(const n of ['geral','cena','vista'])if(n!=='vista'||meuId)banco.doc(n==='vista'?'vista/'+meuId:'mesa/'+n).onSnapshot(s=>{if(!s.exists&&s.metadata.fromCache)return;clearTimeout(lento);erroDb='';D[n]=s.exists?s.data():null;aplica()},()=>{clearTimeout(lento);erroDb='A ligação com a mesa caiu. Recarregue a página.';telaEntrada()});
  setInterval(acerta,700)}
function perdeu(){if(semSala)return;semSala='Para jogar, peça ao mestre um convite no e-mail da sua conta Claude. Pelo link comum não dá para entrar.';if(rede==='jogador')telaEntrada()}
let pT=0;function painelVivo(){const s=JSON.stringify([pessoas(),gente.map(p=>p.presence.nick),S.donos,temMestre()]);if(s===pT)return;pT=s;if(tool==='gente')opcoes();if(rede==='jogador')telaEntrada()}
addEventListener('DOMContentLoaded',()=>conecta().catch(e=>{console.error(e);dizer('Não consegui conectar. Recarregue a página para tentar de novo.',5000)}));
