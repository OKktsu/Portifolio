'use strict';
/* Versão hospedada fora do Claude. O navegador do mestre é o servidor da mesa: cada jogador liga direto nele (WebRTC, via PeerJS),
   e o mestre manda para cada um só o que ele pode ver. Oferece a mesma interface que rede.js usa dentro do Claude. */
(()=>{/* treino: a página é o jogador, e o mestre automático roda num quadro escondido dela, sem rede no meio (veja treino.js) */
const ensaio=!!window.frameElement?.dataset.ensaio,treino=!ensaio&&location.hash==='#treino';if(treino)history.replaceState(null,'','#jogador=treino-aqui');
const m=location.hash.match(/^#(mestre|jogador)=([\w-]{10,40})(?:\.([\w-]{16,60}))?$/),modo=m?.[1]||'',cod=m?.[2]||'',seg=m?.[3]||'',PRE='mesa-da-ordem-',opc=window.SALA_OPC||{};if(treino)history.replaceState(null,'','#treino');
const b64=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),sorte=n=>b64(crypto.getRandomValues(new Uint8Array(n))),resumo=async s=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('mesa:'+s)))).slice(0,16).replace(/^[-_]/,'a').replace(/[-_]$/,'z');
const base=location.href.split('#')[0],SALA=window.SALA={cod,modo,mestreLink:seg?`${base}#mestre=${cod}.${seg}`:'',jogadorLink:cod?`${base}#jogador=${cod}`:'',fundo:null,aviso:'',treino,ensaio};
if(ensaio){for(const k of ['','-base','-antes','-fotos','-img'])try{localStorage.removeItem('mesa-ordem-v1-'+cod+k)}catch(e){}window.AudioContext=window.webkitAudioContext=undefined;window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),50)}
class Fio{constructor(){this.f={};this.open=false}on(k,f){(this.f[k]??=[]).push(f)}off(k,f){this.f[k]=(this.f[k]||[]).filter(g=>g!==f)}diz(k,v){for(const f of this.f[k]||[])f(v)}send(s){const o=this.o;setTimeout(()=>o.open&&o.diz('data',s),12)}close(){for(const c of [this,this.o])if(c?.open){c.open=false;setTimeout(()=>c.diz('close'),0)}}destroy(){}
  connect(){const a=new Fio,b=new Fio;a.o=b;b.o=a;const t=setInterval(()=>{if(!window.mestreLocal)return;clearInterval(t);a.open=b.open=true;window.mestreLocal.diz('connection',b);a.diz('open')},100);return a}}
if(ensaio)parent.mestreLocal=null;
addEventListener('hashchange',()=>location.reload());
SALA.cria=async()=>{const s=sorte(18);location.hash=`mestre=${await resumo(s)}.${s}`};
const snap=(p,d)=>({id:p.split('/').pop(),exists:!!d,data:()=>d||undefined,metadata:{fromCache:false,hasPendingWrites:false}}),uid=()=>sorte(9);
const novoPeer=id=>treino||ensaio?new Promise(ok=>{const p=new Fio;p.open=true;ok(p)}):new Promise((ok,no)=>{const p=id?new Peer(id,opc):new Peer(opc),t=setTimeout(()=>{p.destroy();no({type:'tempo'})},12000);p.on('open',()=>{clearTimeout(t);ok(p)});p.on('error',e=>{clearTimeout(t);if(!p.open){p.destroy();no(e)}})});
const manda=(c,o)=>{try{if(c?.open)c.send(JSON.stringify(o))}catch(e){}},le=s=>{try{const o=JSON.parse(s);return o&&typeof o==='object'?o:null}catch(e){return null}},dorme=ms=>new Promise(r=>setTimeout(r,ms));
/* os arquivos de som vão em pedaços, pedidos aos poucos, para não atrasar o jogo */
const PED=24576;let P=[],eu='',sid='',pls=[],evs=[],minha={};const avisaP=()=>{const v=P;for(const f of pls)f({peers:v,joined:[],updated:v,left:[]})};

/* ---------- mestre ---------- */
function anfitriao(){const docs=new Map(),J=new Map();sid='mestre';eu='m_'+cod;let up=Date.now(),agenda=0;const pode=(p,j)=>p.startsWith('mesa/')||p==='vista/'+j.by,limpa=p=>{const q={...p};delete q.fila;return q};
  const lista=()=>[{peer:sid,by:eu,kind:'viewer',presence:minha,updatedAt:up},...[...J.values()].map(j=>({peer:j.sid,by:j.by,kind:'viewer',presence:j.pres,updatedAt:j.up}))];
  const muda=()=>{if(agenda)return;agenda=setTimeout(()=>{agenda=0;const L=lista();P=L.map(p=>({...p,isMe:p.by===eu,sameTab:p.peer===sid}));avisaP();const s=L.map(p=>({...p,presence:limpa(p.presence)}));for(const j of J.values())manda(j.c,{t:'peers',l:s})},60)};
  function liga(c){let j=null;const ini=setTimeout(()=>{if(!j)c.close()},9000);c.on('data',async s=>{if(typeof s!=='string'||s.length>20000)return;const o=le(s);if(!o)return;
      if(!j){if(o.t!=='oi'||typeof o.seg!=='string'||o.seg.length<16||typeof o.sid!=='string'||J.size>15)return;const by='j_'+await resumo(o.seg);if(j||!c.open)return;clearTimeout(ini);const s=o.sid.slice(0,40);if(s==='mestre')return c.close();const ant=J.get(s);if(ant&&ant.by!==by)return c.close();j={c,sid:s,by,pres:{},up:Date.now(),v:Date.now()};J.set(s,j);if(ant&&ant.c!==c)ant.c.close();manda(c,{t:'bem',by});for(const [p,d] of docs)if(pode(p,j))manda(c,{t:'doc',p,d});muda();return}
      j.v=Date.now();if(o.t==='pres'&&o.p&&typeof o.p==='object'){for(const k in o.p)if(['id','nick','cur','olha','fila'].includes(k))o.p[k]===null?delete j.pres[k]:j.pres[k]=o.p[k];j.pres={...j.pres};j.up=Date.now();muda()}
      if(o.t==='aud'&&typeof o.id==='string'&&Number.isInteger(o.i)&&SALA.audio){const d=await SALA.audio(o.id).catch(()=>null),z=d?Math.ceil(d.byteLength/PED):0;manda(c,{t:'aud',id:o.id,i:o.i,z,d:o.i>=0&&o.i<z?btoa(String.fromCharCode(...new Uint8Array(d,o.i*PED,Math.min(PED,d.byteLength-o.i*PED)))):''})}
      if(o.t==='img'){const d=SALA.fundo||localStorage.getItem(SALA.key+'-img');if(d)manda(c,{t:'img',id:o.id,d})}});
    const sai=()=>{if(j&&J.get(j.sid)===j){J.delete(j.sid);muda()}};c.on('close',sai);c.on('error',sai)}
  setInterval(()=>{const n=Date.now();for(const j of J.values()){if(n-j.v>25000){j.c.close();J.delete(j.sid);muda()}else manda(j.c,{t:'oi'})}},4000);
  let peer=null;const pronto=(async()=>{if(!ensaio&&await resumo(seg)!==cod){SALA.aviso='Este link de mestre está incompleto. Copie o link inteiro e abra de novo.';throw Error('link')}
    for(let i=0;;i++){try{peer=await novoPeer(PRE+cod);break}catch(e){SALA.aviso=e.type==='unavailable-id'?'Esta mesa já está aberta em outra aba ou aparelho. Feche lá; aqui eu continuo tentando.':'Sem ligação com a internet. Continuo tentando.';if(i>0)SALA.fala?.();await dorme(i<3?1500:4000)}}
    SALA.aviso='';SALA.fala?.();peer.on('connection',liga);if(ensaio)parent.mestreLocal=peer;peer.on('disconnected',()=>{const t=()=>{if(peer.destroyed||!peer.disconnected)return;try{peer.reconnect()}catch(e){}setTimeout(t,5000)};setTimeout(t,1500)});muda()})();pronto.catch(()=>SALA.fala?.());
  return{db:{doc:p=>({get:async()=>{await pronto;return snap(p,p==='mesa/geral'?docs.get(p)||{aberta:true}:docs.get(p))},set:async d=>{if(p.startsWith('mestre/'))return;docs.set(p,d);for(const j of J.values())if(pode(p,j))manda(j.c,{t:'doc',p,d})},acquire:async()=>({acquired:true}),onSnapshot:()=>()=>{}})},
    room:{peers:()=>P,onPeers:f=>{pls.push(f);if(peer)muda();return()=>{}},on:()=>()=>{},emit:async(k,d)=>{for(const j of J.values())manda(j.c,{t:'ev',k,d})},presence:async o=>{for(const k in o)o[k]===null?delete minha[k]:minha[k]=o[k];minha={...minha};up=Date.now();muda()}},
    assets:{upload:async b=>{SALA.fundo=await new Promise((r,x)=>{const f=new FileReader;f.onload=()=>r(f.result);f.onerror=x;f.readAsDataURL(b)});return{id:'i'+Date.now().toString(36)}}}}}

/* ---------- jogador ---------- */
function visita(){sid=uid();const auds=new Map(),docs=new Map(),subs=[],imgs=new Map();let c=null,peer=null,v=0,seguro='',mandar={},ag=0,achou;const quemSou=new Promise(r=>achou=r);
  /* cada aba do mesmo navegador é uma pessoa diferente: usa a primeira identidade livre */
  (async()=>{const K='mesa-ordem-ids';let L=[];try{L=JSON.parse(localStorage.getItem(K))||[]}catch(e){}for(let i=0;i<12;i++){if(!L[i]){L[i]=sorte(18);try{const a=JSON.parse(localStorage.getItem(K))||[];if(a[i])L[i]=a[i];else{a[i]=L[i];localStorage.setItem(K,JSON.stringify(a))}}catch(e){}}
      const livre=!navigator.locks||await new Promise(r=>navigator.locks.request('mesa-'+L[i],{ifAvailable:true},k=>{r(!!k);return k?new Promise(()=>{}):0}).catch(()=>r(true)));if(livre){seguro=L[i];break}}seguro||=sorte(18);eu='j_'+await resumo(seguro);achou(eu);so();roda()})();
  const so=()=>{P=[{peer:sid,by:eu,isMe:true,sameTab:true,kind:'viewer',presence:minha,updatedAt:Date.now()}];avisaP()},entrega=(p,d)=>{for(const [q,f] of subs)if(q===p)f(snap(p,d))};
  function chega(o){v=Date.now();if(o.t==='bem')manda(c,{t:'pres',p:minha});if(o.t==='doc'){docs.set(o.p,o.d);entrega(o.p,o.d)}if(o.t==='ev')for(const [k,f] of evs)if(k===o.k)f({topic:k,data:o.d,peer:'mestre',by:'m_'+cod,isMe:false,sameTab:false,kind:'viewer'});if(o.t==='aud')auds.get(o.id)?.(o);if(o.t==='img'&&/^data:image\//.test(o.d))imgs.get(o.id)?.(o.d);
    if(o.t==='peers'&&Array.isArray(o.l)){P=o.l.map(p=>({...p,presence:p.peer===sid?minha:p.presence,isMe:p.by===eu,sameTab:p.peer===sid}));if(!P.some(p=>p.sameTab))P.push({peer:sid,by:eu,isMe:true,sameTab:true,kind:'viewer',presence:minha,updatedAt:Date.now()});avisaP()}}
  const tenta=()=>new Promise(r=>{const k=peer.connect(PRE+cod,{reliable:true}),fim=q=>{clearTimeout(t);peer.off('error',er);r(q)},er=()=>fim(null),t=setTimeout(()=>{k.close();fim(null)},12000);peer.on('error',er);k.on('open',()=>fim(k))});
  async function roda(){for(let i=0;;i++){try{if(!peer||peer.destroyed)peer=await novoPeer();else if(peer.disconnected){peer.destroy();peer=await novoPeer()}const k=await tenta();
        if(k){i=0;c=k;v=Date.now();const cai=new Promise(r=>{k.on('close',r);k.on('error',r);k.on('data',s=>{const o=typeof s==='string'&&le(s);if(o&&k===c)chega(o)});const w=setInterval(()=>{if(Date.now()-v>13000){clearInterval(w);r()}else if(k!==c)clearInterval(w);else manda(k,{t:'oi'})},3000)});manda(k,{t:'oi',seg:seguro,sid});await cai;c=null;try{k.close()}catch(e){}so()}
        else if(!docs.has('mesa/geral'))entrega('mesa/geral',null)}catch(e){if(!docs.has('mesa/geral'))entrega('mesa/geral',null)}await dorme(i<4?1500:3500)}}
  return{db:{doc:p=>({get:async()=>snap(p,docs.get(p)),set:async()=>{throw Error('só o mestre')},onSnapshot:f=>{subs.push([p,f]);if(docs.has(p))f(snap(p,docs.get(p)));return()=>{}}})},
    room:{peers:()=>P,onPeers:f=>{pls.push(f);if(eu)so();return()=>{}},on:(k,f)=>{evs.push([k,f]);return()=>{}},emit:async()=>{throw Error('só o mestre')},presence:async o=>{for(const k in o){o[k]===null?delete minha[k]:minha[k]=o[k];mandar[k]=o[k]}minha={...minha};if(!ag)ag=setTimeout(()=>{ag=0;manda(c,{t:'pres',p:mandar});mandar={}},70)}},
    audio:id=>new Promise(r=>{let z=0,feitos=0,prox=0,ult=Date.now(),B=[];const falta=new Set(),fim=q=>{clearInterval(w);auds.delete(id);r(q)},pede=i=>{falta.add(i);manda(c,{t:'aud',id,i})},anda=()=>{while(falta.size<5&&prox<(z||1))pede(prox++)};
      auds.set(id,o=>{if(!o.z)return fim(null);if(!falta.has(o.i))return;z=o.z;if(z>4000)return fim(null);falta.delete(o.i);ult=Date.now();const s=atob(o.d),u=new Uint8Array(s.length);for(let k=0;k<s.length;k++)u[k]=s.charCodeAt(k);B[o.i]=u;if(++feitos===z)return new Blob(B).arrayBuffer().then(fim);anda()});
      /* se a ligação cair no meio, pede de novo o que faltou */
      const w=setInterval(()=>{if(Date.now()-ult>6e5)return fim(null);if(c&&Date.now()-ult>5000){ult+=3000;for(const i of falta)manda(c,{t:'aud',id,i})}},1500);anda()}),
    assets:null,quem:quemSou,imagem:id=>new Promise((r,x)=>{imgs.set(id,r);manda(c,{t:'img',id});setTimeout(x,30000)})}}

if(!modo){SALA.solto=true;return}
const N=modo==='mestre'?anfitriao():visita();if(N.audio)SALA.pedeAudio=N.audio;N.user={isOwner:async()=>modo==='mestre',id:async()=>N.quem?await N.quem:eu};
SALA.imagem=async id=>modo==='mestre'?SALA.fundo||localStorage.getItem(SALA.key+'-img'):N.imagem(id);window.claude={use:async n=>N[n]||null}})();
