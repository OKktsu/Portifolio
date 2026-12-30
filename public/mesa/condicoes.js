'use strict';
/* Condições do livro. A ficha guarda c.cond=[{k, t: turnos, q: de quem são os turnos, i: acaba no começo do turno, d: quem causou}].
   Efeitos iguais não se somam: vale o pior. inc: outras condições que vêm junto; sobe: no que vira se acontecer de novo. */
const COND={
caido:['Caído','M3 18h18M6 14.500a1.900 1.900 0 100-3.800 1.900 1.900 0 000 3.800M10 13.500h6l5 .5M12 13.500l2-4 3 1','#ffb35c','Dois dados a menos nos ataques corpo a corpo e só rasteja 1,5 m. Defesa 5 a menos de perto e 5 a mais contra tiros. Levantar gasta um movimento.'],
agarrado:['Agarrado','M7 12V7a1.500 1.500 0 013 0v4M10 11V5a1.500 1.500 0 013 0v6M13 11V6a1.500 1.500 0 013 0v5M7 11.500l-2 1c-1 2 1 4 2 6 1 2 3 2.500 5 2.500 4 0 4.500-3 4.500-6V9','#ff8a5c','Não sai do lugar, fica desprevenido, ataca com um dado a menos e só com armas leves. Para se soltar, vença uma disputa de Luta.',{inc:['desprevenido','imovel']}],
sangrando:['Sangrando','M12 3c4 5.500 6 8.500 6 12a6 6 0 01-12 0c0-3.500 2-6.500 6-12z','#ff4650','No começo de cada turno, teste de Vigor DT 20. Se falhar, perde 1d6 PV. Medicina DT 20 também estanca.'],
chamas:['Em chamas','M12 2.500c1 4.500 5.500 6 5.500 11.500a5.500 5.500 0 01-11 0c0-2.500 1-3.500 2-5 .5 1.500 1.500 2 2 2C11.500 8.500 11 6 12 2.500z','#ff9a2e','Sofre 1d6 de fogo no começo de cada turno. Apagar gasta a ação.'],
abalado:['Abalado','M2.500 13l3.500-4 3 6 4-9 3 8 2.500-4 3 3','#c9a4ff','Um dado a menos em todos os testes.',{sobe:'apavorado'}],
apavorado:['Apavorado','M12 3a9 9 0 100 18 9 9 0 000-18zM8.500 9.500v1.500M15.500 9.500v1.500M12 14a2 2.600 0 100 5 2 2.600 0 000-5z','#c9a4ff','Dois dados a menos nas perícias, e precisa fugir do que causou o medo.'],
atordoado:['Atordoado','M12 12a1.800 1.800 0 112 2c-2.500 1-5-1-5-4 0-3 2.500-5 5.500-5S20 7.500 20 11c0 5-4 8.500-8.500 8.500C7 19.500 4 16 4 12','#ffe28a','Perde o turno e fica desprevenido.',{inc:['desprevenido'],para:1}],
desprevenido:['Desprevenido','M12 4v10M12 18.500v.5','#ffe28a','5 a menos na Defesa e um dado a menos em Reflexos.'],
vulneravel:['Vulnerável','M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM13 5l-3 5 4 3-3 6','#ff9d9d','2 a menos na Defesa.'],
cego:['Cego','M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM4.500 20L19.500 4','#b9bcc6','Quase não enxerga: fica desprevenido e lento, perde dois dados em Agilidade e Força, e metade dos golpes erra sozinha.',{inc:['desprevenido','lento']}],
ofuscado:['Ofuscado','M12 8.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7zM12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.500 5.500l2 2M16.500 16.500l2 2M18.500 5.500l-2 2M7.500 16.500l-2 2','#ffe9a0','Um dado a menos para atacar e em Percepção.'],
surdo:['Surdo','M8 9a4.500 4.500 0 119 0c0 3-3 4-3 7a3 3 0 01-5 2M4 20L20 4','#b9bcc6','Não ouve, e perde dois dados em Iniciativa.'],
enjoado:['Enjoado','M12 3a9 9 0 100 18 9 9 0 000-18zM8 9.500h2M14 9.500h2M7.500 16c1-1.500 2-1.500 3 0s2 1.500 3 0 2-1.500 3 0','#a8d86a','Por turno, ou age ou anda. Não dá para fazer os dois.'],
envenenado:['Envenenado','M12 3a7 7 0 00-7 7c0 3 1.500 4.500 3 5.500V19h8v-3.500c1.500-1 3-2.500 3-5.500a7 7 0 00-7-7zM9 10v1.500M15 10v1.500M10.500 19v2.500M13.500 19v2.500','#a8d86a','O mestre diz o que o veneno faz.',{dura:1}],
fraco:['Fraco','M12 4v15M6 13l6 6 6-6','#d6b48c','Um dado a menos em Agilidade, Força e Vigor.',{sobe:'debilitado'}],
debilitado:['Debilitado','M12 3v11M6 9l6 6 6-6M6 15l6 6 6-6','#d6b48c','Dois dados a menos em Agilidade, Força e Vigor.',{sobe:'inconsciente'}],
frustrado:['Frustrado','M7 15a4 4 0 01.5-8 5 5 0 019.500 1 3.500 3.500 0 010 7zM9 18v2M13 18v3','#8fb0ff','Um dado a menos em Intelecto e Presença.',{sobe:'esmorecido'}],
esmorecido:['Esmorecido','M7 13a4 4 0 01.5-8 5 5 0 019.500 1 3.500 3.500 0 010 7zM8 16v5M12 16v3M16 16v5','#8fb0ff','Dois dados a menos em Intelecto e Presença.'],
fatigado:['Fatigado','M4 8h14v8H4zM18 11h2.500v2H18M7 10.500v3','#d6b48c','Fraco e vulnerável ao mesmo tempo.',{inc:['fraco','vulneravel'],sobe:'exausto'}],
exausto:['Exausto','M4 8h14v8H4zM18 11h2.500v2H18M8 19L15 5','#d6b48c','Debilitado, lento e vulnerável.',{inc:['debilitado','lento','vulneravel'],sobe:'inconsciente'}],
lento:['Lento','M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9','#8fd0ff','Anda só metade e não faz investida.'],
imovel:['Imóvel','M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3','#8fd0ff','Não sai do lugar.'],
enredado:['Enredado','M3 8c6 3 12 3 18 0M3 16c6-3 12-3 18 0M8 3c3 6 3 12 0 18M16 3c-3 6-3 12 0 18','#8fd0ff','Lento, vulnerável e com um dado a menos para atacar.',{inc:['lento','vulneravel']}],
paralisado:['Paralisado','M12 2.500v19M4 7l16 10M20 7L4 17M9 4l3 3 3-3M9 20l3-3 3 3','#8fd0ff','Não se mexe e não se defende.',{inc:['imovel','indefeso'],para:1}],
indefeso:['Indefeso','M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8 8l8 8M16 8l-8 8','#ff9d9d','10 a menos na Defesa, falha em Reflexos e pode levar um golpe de misericórdia.',{inc:['desprevenido']}],
inconsciente:['Inconsciente','M4 6h7l-7 8h7M14 12h6l-6 7h6','#b9bcc6','Não faz nada nem se defende. Alguém ao lado pode acordar.',{inc:['indefeso'],para:1}],
confuso:['Confuso','M8.500 8.500a3.500 3.500 0 117 .5c0 2.500-3.500 3-3.500 5.500M12 18.500v.5','#ffe28a','No começo de cada turno, 1d6 decide o que faz.'],
fascinado:['Fascinado','M12 3l2.600 6 6.400.5-5 4.200 1.600 6.300-5.600-3.500L6.400 20 8 13.700 3 9.500 9.400 9z','#ffe28a','Só olha para o que prendeu a atenção. Levar dano acaba com isso.',{para:1}],
pasmo:['Pasmo','M4 5h16v11h-9l-4 4v-4H4zM8.500 10.500v.2M12 10.500v.2M15.500 10.500v.2','#ffe28a','Perde o turno.',{para:1}],
surpreendido:['Surpreendido','M9 4v10M9 18.500v.5M15 4v10M15 18.500v.5','#ffe28a','Não percebeu o perigo: perde o turno e fica desprevenido.',{inc:['desprevenido'],para:1}],
alquebrado:['Alquebrado','M12 20C5 15 3.500 11.500 3.500 9a4.200 4.200 0 018.500-1 4.200 4.200 0 018.500 1c0 2.500-1.500 6-8.500 11zM12 8l-2 4 4 1.500-2 4','#e0a02c','Tudo que gasta PE custa 1 a mais.'],
asfixiado:['Asfixiado','M7 15a3 3 0 100-6 3 3 0 000 6zM15.500 8.500a2 2 0 100-4 2 2 0 000 4zM16 19a3.500 3.500 0 100-7 3.500 3.500 0 000 7z','#8fd0ff','Sem ar. Aguenta tantas rodadas quanto o Vigor, e depois testa Fortitude.'],
doente:['Doente','M10 14V5a2 2 0 014 0v9a4 4 0 11-4 0zM12 8v9','#a8d86a','O mestre diz o que a doença faz.',{dura:1}],
petrificado:['Petrificado','M12 3l8 5v8l-8 5-8-5V8zM4 8l8 5 8-5M12 13v8','#b9bcc6','Vira pedra: inconsciente, mas todo dano cai em 10.',{inc:['inconsciente'],para:1}],
hemorragia:['Hemorragia','M8 4c2.500 3.500 4 5.500 4 8a4 4 0 01-8 0c0-2.500 1.500-4.500 4-8zM17 11c2 2.500 3 4 3 6a3 3 0 01-6 0c0-2 1-3.500 3-6z','#ff4650','Perde sangue todo turno. Dois testes de Fortitude seguidos estancam.',{h:1}],
fervendo:['Sangue fervendo','M12 9c3 4 5 5.500 5 8a5 5 0 01-10 0c0-2.500 2-4 5-8zM8 3c-1 2 1 2 0 4M12 2c-1 2 1 2 0 4M16 3c-1 2 1 2 0 4','#ff4650','Sofre dano todo turno e fica fraco. Fortitude reduz à metade.',{inc:['fraco'],h:1}],
podre:['Apodrecendo','M12 3c4 5.500 6 8.500 6 12a6 6 0 01-12 0c0-3.500 2-6.500 6-12zM9 15l6-3M9.500 18l5-3','#a9a9b4','Não recupera PV por uma rodada.',{h:1}],
exposto:['Guarda aberta','M12 3l8 3v6c0 5-4 8-8 9M4 6l5-2M4 6v6c0 3 1.500 5.500 3.500 7','#ff9d9d','Fez uma investida: 5 a menos na Defesa até o próximo turno.',{h:1}],
fintado:['Enganado','M4 12c4-6 12-6 16 0M4 12l1-5M4 12l5 0M20 12c-4 6-12 6-16 0','#ffe28a','Caiu numa finta: fica desprevenido contra o próximo ataque de quem o enganou.',{h:1}],
mirando:['Mirando','M12 5a7 7 0 100 14 7 7 0 000-14zM12 2v6M12 16v6M2 12h6M16 12h6','#9dffb8','O próximo tiro não perde dado se o alvo estiver em corpo a corpo.',{h:1,bom:1}]};
const nC=k=>COND[k]?.[0]||k,xC=k=>COND[k]?.[4]||{},V0=new Set(),icC=(k,s=18)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" style="stroke:${COND[k]?.[2]}" aria-hidden="true"><path d="${COND[k]?.[1]}"/></svg>`;
/* fumaça cega quem está dentro */
const naZona=(t,k)=>!!t&&(sc().zonas||[]).some(z=>z.k===k&&Math.hypot(t.x-z.x,t.y-z.y)<=z.r+.35);
const condsDe=c=>{const L=(c?.cond||[]).map(q=>q.k).filter(k=>COND[k]);if(!L.includes('cego')&&typeof S!=='undefined'&&S?.sc&&sc().zonas?.length&&naZona(tk(c.id),'fumaca'))L.push('cego');return L};
/* tudo que vale para a pessoa agora, contando o que vem embutido */
function todasC(c){const L=condsDe(c);if(!L.length)return V0;const s=new Set(),f=k=>{if(!s.has(k)){s.add(k);(xC(k).inc||[]).forEach(f)}};L.forEach(f);return s}
const temC=(c,k)=>todasC(c).has(k),guardaC=(c,k)=>(c?.cond||[]).find(q=>q.k===k);
/* dados a menos num teste: n perícia, a atributo, q 'c' ataque de perto ou 'd' de longe */
function penaD(s,n,a,q=''){if(!s.size)return 0;let p=0;const m=(k,v)=>{if(s.has(k))p=Math.min(p,v)};m('abalado',-1);if(n)m('apavorado',-2);if('AGI FOR VIG'.includes(a)){m('fraco',-1);m('debilitado',-2)}else{m('frustrado',-1);m('esmorecido',-2)}if(a==='AGI'||a==='FOR')m('cego',-2);
  if(n==='Percepção'){m('cego',-2);m('ofuscado',-1);m('fascinado',-2)}if(n==='Iniciativa')m('surdo',-2);if(n==='Reflexos')m('desprevenido',-1);if(q){m('agarrado',-1);m('enredado',-1);m('ofuscado',-1);if(q==='c')m('caido',-2)}return p}
const penaF=s=>!s.size?0:(s.has('indefeso')?-10:s.has('desprevenido')?-5:s.has('vulneravel')?-2:0)-(s.has('exposto')?5:0);
/* quem não pode agir, e por quê */
const paradoC=c=>condsDe(c).find(k=>xC(k).para),naoAge=c=>{const k=c&&paradoC(c);return k?`${c.nome} está ${nC(k).toLowerCase()} e não consegue agir.`:''};
const LEVES=['Faca','Martelo','Punhal','Pistola','Revólver'],leve=a=>!ARMAS.some(w=>w.n===a.n)||LEVES.includes(a.n);
/* quem esta pessoa está segurando */
const presos=id=>S.chars.filter(k=>guardaC(k,'agarrado')?.d===id);

/* ---------- pôr, tirar e contar os turnos ---------- */
function poeC(c,k,o={}){if(!c||!COND[k])return;const L=c.cond??=[],v=L.find(q=>q.k===k),up=xC(k).sobe;if(v&&up&&!o.so){c.cond=L.filter(q=>q!==v);return poeC(c,up,o)}if(v){if(!o.t||v.t&&o.t>v.t)Object.assign(v,{t:o.t,d:o.d??v.d})}else L.push({k,...(o.t?{t:o.t,q:o.q||c.id}:{}),...Object.fromEntries(['i','d','dn','dt','el'].filter(p=>o[p]!=null).map(p=>[p,o[p]]))});const t=tk(c.id);if(!o.mudo){if(t)flu(t,nC(k),COND[k][2]);reg_(`${c.nome}: ${nC(k).toLowerCase()}`,o.t?`por ${o.t} ${o.t>1?'turnos':'turno'}`:'')}if(xC(k).para)for(const p of presos(c.id))tiraC(p,'agarrado');if(k==='cego'||k==='caido')girou=true;save()}
function tiraC(c,k,diz=false){if(!guardaC(c,k))return false;c.cond=c.cond.filter(q=>q.k!==k);if(diz)avisa(`${c.nome} não está mais ${nC(k).toLowerCase()}.`,2200);girou=true;save();return true}
/* m: 'i' no começo do turno, 'f' no fim */
function contaC(id,m){for(const c of S.chars){if(!c.cond?.length)continue;const n=c.cond.length;c.cond=c.cond.filter(q=>{if(!q.t||q.q!==id||!!q.i!==(m==='i'))return true;q.t--;return q.t>0});if(c.cond.length!==n){girou=true;sujoM=true}}}
const fimCena=c=>{delete c.esc;if(c.cond)c.cond=c.cond.filter(q=>xC(q.k).dura);for(const a of c.atk||[]){delete a.chao;delete a.vaz}};
/* agarrão só dura com os dois lado a lado, e fora do combate o relógio conta os turnos */
function vigiaC(){if(rede==='jogador')return;let m=false;const n=Date.now();for(const c of S.chars){for(const q of [...c.cond||[]]){if(q.k==='agarrado'&&q.d){const a=tk(q.d),b=tk(c.id),k=ch(q.d);if(!b)continue;if(!a||!k||!vivo(a)||paradoC(k)||!a._w&&!b._w&&distA(a,b)>1){tiraC(c,'agarrado');m=true}}else if(q.t&&!S.order.length){q.z??=n;if(n-q.z>q.t*7000){c.cond=c.cond.filter(p=>p!==q);girou=m=true}}else delete q.z}}
  const z=sc().zonas;if(z?.length&&!S.order.length){const f=z.filter(q=>{q.z??=n;return n-q.z<q.n*7000});if(f.length!==z.length){sc().zonas=f;girou=m=true}}if(m){save();ui()}}
setInterval(()=>{try{vigiaC()}catch(e){}},1000);
/* nuvens contam rodadas a partir de quem as criou */
function contaZ(id){const z=sc().zonas;if(!z?.length)return;sc().zonas=z.filter(q=>q.q!==id||--q.n>0);if(sc().zonas.length!==z.length)girou=true}

/* dano direto, fora de um ataque */
function machuca(k,t,q,campo='pv',som=1){if(!q)return;if(campo==='pv'&&k.pc&&num(k.pv)>0&&q>=num(k.pv)&&temH(k,'Escapar da Morte')&&!k.esc&&(q<calc(k).pv/2||temH(k,'Escapar da Morte').af)){k.esc=1;q=num(k.pv)-1;avisa(`${k.nome} escapou da morte.`,2800);if(!q)return save()}k[campo]=Math.max(0,num(k[campo])-q);tiraC(k,'fascinado');flu(t,'-'+q,campo==='san'?'#8fb0ff':'#ff5a60');if(!num(k[campo])){if(campo==='pv'){k.mor=0;k.est=0;for(const p of presos(k.id))tiraC(p,'agarrado')}const f=campo==='san'?'está enlouquecendo':k.pc?'está morrendo':'cai';reg_(k.nome+' '+f);avisa(`${k.nome} ${f}.`);sonoro(campo==='san'?'sussurro':monstro(k)?'morreB':'morreG',t,{d:.35})}save();ui()}

/* ---------- o que acontece no começo do turno ---------- */
async function comecoT(id){const c=ch(id),t=tk(id);if(!c||!t||!vivo(t))return;const V=['chamas','sangrando','hemorragia','fervendo','confuso'].filter(k=>guardaC(c,k)),zs=(sc().zonas||[]).filter(z=>z.d&&Math.hypot(t.x-z.x,t.y-z.y)<=z.r+.35);if(!V.length&&!zs.length)return;
  while(ocupado())await espera(60);emAcao=true;sombra=!c.pc&&!vistoJ(t);const sk=skin(c),viv=()=>ch(id)===c&&tk(id)===t&&vivo(t);
  try{await pausa();
    if(V.includes('chamas')){const r=await jogar([6],0,`${c.nome} em chamas`,{skin:sk});machuca(c,t,entraD(c,r.total,'F'));await pausa()}
    if(viv()&&V.includes('sangrando')){const n=num(c.at.VIG)+penaD(todasC(c),'','VIG');if(c.pc)await naMao(c,{tit:'Sangrando',sub:`Vigor, ${diz20(n,0)}. DT 20. Se falhar, perde 1d6 PV.`,l:dadosT(n),m:0,sk,bt:'Rolar Vigor'});const r=await teste(n,0,`${c.nome}, Vigor contra o sangramento`,{skin:sk,ver:v=>v>=20?'Estancou':'Continua sangrando'});await pausa();if(r.total>=20||r.nat===20)tiraC(c,'sangrando');else{const d=await jogar([6],0,`${c.nome} perde sangue`,{skin:sk});machuca(c,t,d.total);await pausa()}}
    for(const k of ['hemorragia','fervendo'])if(viv()&&V.includes(k)){const q=guardaC(c,k),r=await testeR(c,'Fortitude',q.dt||15,nC(k).toLowerCase()),ps=r.total>=(q.dt||15)||r.nat===20;await pausa();if(ps&&k==='hemorragia'){q.ps=num(q.ps)+1;if(q.ps>1)tiraC(c,k,true)}else{delete q.ps;const d=await rolaF(q.dn||'2d8',`${nC(k)} em ${c.nome}`,{skin:sk});if(d)machuca(c,t,entraD(c,ps?Math.floor(d.total/2):d.total,'Sangue'));if(ps){q.ps=num(q.ps)+1;if(q.ps>1)tiraC(c,k,true)}await pausa()}}
    for(const z of zs)if(viv()){const r=await testeR(c,z.res||'Fortitude',z.dt||15,z.nome||'a nuvem'),ps=r.total>=(z.dt||15)||r.nat===20;await pausa();const d=await rolaF(z.d,`${z.nome||'Nuvem'} em ${c.nome}`,{skin:sk});if(d)machuca(c,t,entraD(c,ps?Math.floor(d.total/2):d.total,z.tp||''));if(!ps&&z.cd)poeC(c,z.cd[0],{t:z.cd[1]});await pausa()}
    if(viv()&&V.includes('confuso')){const r=await jogar([6],0,`${c.nome}, confusão`,{skin:sk,ver:v=>v===1?'Sai andando sem rumo':v<4?'Fica balbuciando':v<6?'Ataca quem estiver perto':'Volta a si'}),v=r.total;await pausa();
      if(v===6)tiraC(c,'confuso',true);else if(v<4&&v>1)poeC(c,'pasmo',{t:1});else if(v===1){const [i,j]=LADOS[rnd(8)-1];let p=[[Math.round(t.x),Math.round(t.y)]];for(let n=0;n<casasD(c);n++){const [x,y]=p.at(-1);if(!livre(x+i,y+j,t)||i&&!passa(x,y,i,0)||j&&!passa(x,y,0,j))break;p.push([x+i,y+j])}if(p.length>1){andar(t,p);gasta(c,{n:gasto(c).n+custoR(p)})}poeC(c,'pasmo',{t:1,mudo:1})}
      else{const A=acoes(c).map((a,i)=>[a,i]).filter(([a])=>a.t==='atk'&&!a.chao),L=sc().toks.filter(q=>q!==t&&vivo(q)).sort((a,b)=>distA(t,a)-distA(t,b)),al=L.find(q=>A.some(([a])=>distA(t,q)<=alcM(a)&&linha(t,q))),at=al&&A.find(([a])=>distA(t,al)<=alcM(a));if(at){emAcao=false;await golpeia(id,at[1],al.c,null,{torto:1})}else if(A[0]){const d=await rolaF(A[0][0].d,`${c.nome} se machuca`,{skin:sk});if(d)machuca(c,t,d.total)}poeC(c,'pasmo',{t:1,mudo:1})}}
  }finally{sombra=false;emAcao=false;save();ui()}}

/* ---------- na tela ---------- */
const pathC={};function marcasC(x,y,r,c,z){const L=condsDe(c).slice(0,4);if(!L.length)return;const q=Math.max(9,z*.19),n=L.length,y0=y-r-q*.7;L.forEach((k,i)=>{const a=x+(i-(n-1)/2)*q*2.15;X.fillStyle='#0b0b0dee';X.strokeStyle=COND[k][2];X.lineWidth=1.500;X.beginPath();X.arc(a,y0,q,0,TAU);X.fill();X.stroke();X.save();X.translate(a-q*.68,y0-q*.68);X.scale(q*1.36/24,q*1.36/24);X.lineWidth=2.400;X.stroke(pathC[k]??=new Path2D(COND[k][1]));X.restore()})}
const chipsC=(c,mex=false)=>{const L=condsDe(c);return L.length||mex?`<div class="cnds">${L.map(k=>`<button data-cnd="${k}" data-c="${esc(c.id)}">${icC(k)}${nC(k)}</button>`).join('')}${mex?`<button class="mc" data-cndn="${esc(c.id)}">Condição</button>`:''}</div>`:''};
function contaCond(c,k){const q=guardaC(c,k),dono=rede!=='jogador',de=q?.d&&ch(q.d)&&(dono||ch(q.d).pc)?ch(q.d).nome:'';dizer(`<div class="alv"><p>${icC(k,34)}<b>${nC(k)}</b>${esc(COND[k][3])}${q?.t?` Dura ${q.t} ${q.t>1?'turnos':'turno'}.`:''}${de?` Por ${esc(de)}.`:''}</p>${dono&&q?`<button class="b r" data-cndt="${k}" data-c="${esc(c.id)}">Tirar</button>`:''}<button class="b t" data-t="">Fechar</button></div>`,dono?0:9000)}
/* o mestre põe e tira na mão */
let cndT=0;function abreC(id){const c=ch(id);if(!c)return;const L=Object.keys(COND).filter(k=>!xC(k).h);caixa(`<div class="row sp"><h2>Condições de ${esc(c.nome)}</h2><button class="b t" data-g="fecha">Pronto</button></div><p class="soft">Toque para pôr ou tirar. Os números da ficha mudam na hora.</p><div class="row">${[[0,'Até o fim da cena'],[1,'1 turno'],[2,'2 turnos'],[3,'3 turnos']].map(([n,t])=>`<button class="b" data-cndd="${n}" data-c="${esc(id)}" aria-pressed="${cndT===n}">${t}</button>`).join('')}</div><div class="cndg">${L.map(k=>{const on=!!guardaC(c,k);return`<button class="cx" data-cndp="${k}" data-c="${esc(id)}" aria-pressed="${on}">${icC(k,24)}<span><b>${nC(k)}</b>${COND[k][3]}</span></button>`}).join('')}</div>`)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,c=d.c&&ch(d.c);if(!c)return d.cndn&&ch(d.cndn)&&rede!=='jogador'&&abreC(d.cndn);if(d.cnd)return contaCond(c,d.cnd);if(rede==='jogador')return;
  if(d.cndd!==undefined){cndT=+d.cndd;return abreC(c.id)}if(d.cndt){dizer('');mut(()=>tiraC(c,d.cndt,true));ver();return ui()}if(d.cndp){const y=$('fotoD').firstElementChild.scrollTop,Y0=$('fotoD').scrollTop;mut(()=>guardaC(c,d.cndp)?tiraC(c,d.cndp):poeC(c,d.cndp,{t:cndT||0,so:1}));ver();ui();abreC(c.id);$('fotoD').scrollTop=Y0;$('fotoD').firstElementChild.scrollTop=y}});
