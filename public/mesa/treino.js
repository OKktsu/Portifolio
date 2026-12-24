'use strict';
/* Sessão de treino da versão hospedada: a pessoa joga como jogador, com a tela e as regras de verdade, e um mestre automático narra.
   Na página fica só a caixa da narração. O roteiro roda no quadro escondido, onde está a mesa do mestre. */
if(window.SALA?.treino){
  const cx=document.createElement('div');cx.id='conta';cx.hidden=true;$('stage').append(cx);
  window.TREINO={pular:0,eu:()=>eu,pronto:()=>pronto,perto:()=>!busy&&!girando&&!atraso,
    conta(t,d='',bs=['pula'],ms=0){const N={denovo:'Jogar de novo',cria:'Criar minha mesa'};this.em=Date.now();cx.classList.remove('min');cx.innerHTML=`<h3>O mestre conta</h3><div class="cb">${bs.includes('pula')?'<button class="b t" data-tr="pula">Pular</button>':''}<button class="ab" data-tr="min" aria-label="Encolher ou abrir a narração"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button></div><p class="nar">${esc(t)}</p>${d?`<p class="dc">${esc(d)}</p>`:''}${bs.some(b=>N[b])?`<div class="row">${bs.filter(b=>N[b]).map(b=>`<button class="b${b==='denovo'?' r':''}" data-tr="${b}">${N[b]}</button>`).join('')}</div>`:''}`;cx.hidden=false;cx.style.animation='none';void cx.offsetWidth;cx.style.animation='';AUD.toca('carta',{v:.5});const em=this.em;if(ms)setTimeout(()=>{if(this.em===em)cx.classList.add('min')},ms)},
    vira(f){const u=tk(minha()?.id);if(u){u.f=f;girou=true}},some(){cx.hidden=true}};
  cx.addEventListener('click',ev=>{const b=ev.target.closest('[data-tr]')?.dataset.tr;if(b==='min'||!b&&cx.classList.contains('min'))cx.classList.toggle('min');if(b==='pula'){TREINO.pular++;cx.classList.add('min')}if(b==='denovo')location.reload();if(b==='cria')location.href=location.href.split('#')[0]});
  /* quem começou a jogar já leu: a narração encolhe e deixa só a dica */
  $('ov').addEventListener('pointerup',()=>{if(Date.now()-TREINO.em>2500&&cx.querySelector('.dc'))cx.classList.add('min')});
  const q=document.createElement('iframe');q.dataset.ensaio='1';q.title='Mestre automático';q.tabIndex=-1;q.setAttribute('aria-hidden','true');q.style.cssText='position:fixed;left:0;top:0;width:760px;height:560px;border:0;opacity:0;pointer-events:none;z-index:-1';q.src=location.href.split('#')[0]+'#mestre=treino-aqui.ensaio-ensaio-ensaio';document.body.append(q)}

if(window.SALA?.ensaio){const T=parent.TREINO;pintar=()=>{};
  /* a mesa do treino: menos inimigos, e mais fracos, para uma pessoa e um colega */
  const nota=(t,g,b)=>mut(()=>S.notas.unshift({id:uid(),t,g,b,s:false})),bicho=(id,pv)=>{const c=ch(id);c.pv=c.pvm=pv;c.nex=0},some=id=>{sc().toks=sc().toks.filter(t=>t.c!==id)};
  for(const i of ['cir','p09','p14'])some(i);bicho('p14',24);bicho('p09',28);for(const i of ['p14','p09'])ch(i).atk[0].d='1d6+2';S.notas=[];S.docs=[];S.ten='auto';S.log=[];const poePc=(c,x,y)=>{const t=tk(c);if(t)Object.assign(t,{x,y,f:0})};poePc('renata',13,11);poePc('teo',14,12);poePc('iara',12,12);S.sc[S.cena].doors['h,13,15']=1;save();
  let j='',col='',luta=false,fimT=false;const J=()=>ch(j),K=()=>ch(col),uJ=()=>tk(j),marca=()=>T.pular,vivos=()=>sc().toks.filter(t=>!ch(t.c).pc&&vivo(t));
  const livreM=async()=>{while(ocupado()||pergs.size||rIni||sc().toks.some(t=>t._w)||!T.perto())await espera(120)},quando=async(f,m=marca(),ms=1e9)=>{const t=Date.now();while(!f()){if(T.pular!==m||Date.now()-t>ms)return false;await espera(150)}return true};
  const conta=(t,d,b,ms)=>T.conta(t,d,b,ms),longe=(a,b)=>Math.max(Math.abs(Math.round(a.x)-Math.round(b.x)),Math.abs(Math.round(a.y)-Math.round(b.y)));
  /* anda até a casa livre mais perto do alvo, gastando no máximo n casas */
  async function chegaPerto(c,x,y,n=99){const u=tk(c);if(!u||u._w)return;let m=null,md=Math.hypot(u.x-x,u.y-y);for(const [k,d] of area_(u,n)){const h=Math.hypot(k%GW-x,(k/GW|0)-y);if(d&&(h<md-.01||h<md+.01&&m&&d<m[2])){md=h;m=[k%GW,k/GW|0,d]}}if(m){OPS.andar({c,x:m[0],y:m[1]});await espera(200);for(let i=0;i<90&&tk(c)?._w;i++)await espera(80)}}
  /* quem não tem jogador rola e reage sozinho, com um tempinho de mesa */
  const nasceP=new Map();setInterval(()=>{const n=Date.now();for(const p of [...pergs.values()]){if(p.k)continue;if(!nasceP.has(p.id)){nasceP.set(p.id,n);continue}if(n-nasceP.get(p.id)<900)continue;const b=p.d.bs?.[0];p.ok({v:p.d.t==='rola'?'rola':b?b.k:'nada'})}
    if(rIni&&!rIni.fim)for(const q of rIni.l)if(!q.r&&!donoDe(ch(q.c))){lancaIni(q.c);break}},450);
  /* fora de combate o colega vem atrás */
  setInterval(()=>{const a=uJ(),b=tk(col);if(luta||fimT||!a||!b||S.order.length||a._w||b._w||ocupado()||!vivo(b))return;if(longe(a,b)>3)chegaPerto(col,Math.round(a.x),Math.round(a.y),Math.max(1,99))},1300);
  async function vezDe(c){const u=tk(c.id);const L=sc().toks.filter(t=>vivo(t)&&!!ch(t.c).pc!==!!c.pc).sort((a,b)=>longe(u,a)-longe(u,b));
    if(c.pc&&uJ()&&!vivo(uJ())&&!J().est){await chegaPerto(c.id,uJ().x,uJ().y,folego(c));if(distA(tk(c.id),uJ())<=1){avisa(`${c.nome} corre para socorrer ${J().nome}.`,2400);await OPS.socorro({c:c.id,t:j});if(!vivo(uJ())&&num(J().mor)>0)mut(()=>{J().pv=6;J().mor=0});return}}
    /* porta fechada no caminho: quem está na vez abre, senão a luta não anda */
    if(L[0]&&![...area_(u,99)].some(([k])=>Math.hypot(k%GW-L[0].x,(k/GW|0)-L[0].y)<1.6)){const d=Object.keys(PLANTAS.clinica.po).filter(k=>!sc().doors[k]).map(k=>{const [,x,y]=k.split(',').map(Number);return[k,Math.hypot(u.x-x,u.y-y)+Math.hypot(L[0].x-x,L[0].y-y)]}).sort((a,b)=>a[1]-b[1])[0];if(d){porta(d[0]);avisa(`${c.pc?c.nome+' abre':'Alguma coisa abre'} a porta.`,2400);await livreM();await espera(600)}}
    for(let v=0;v<2;v++)for(const t of L){const A=acoes(c).map((a,i)=>({a,i})).filter(({a})=>a.t==='atk'),ja=A.find(({a})=>!porQue(u,c,a,t)&&distA(u,t)<=(num(a.r)||1));if(ja)return atacar(c.id,ja.i,t.c,null);for(const {a,i} of A){const p=chega(u,c,a,t);if(p){OPS.andar({c:c.id,x:p[0],y:p[1]});await espera(200);while(tk(c.id)?._w)await espera(80);return atacar(c.id,i,t.c,null)}}if(!v){const n=folego(c);if(n)await chegaPerto(c.id,t.x,t.y,n)}}}
  async function combate(abre,dica){if(luta)return;luta=true;try{await livreM();const L=[uJ(),tk(col),...vivos().filter(t=>vistoJ(t)||t._quer)].filter(t=>t&&vivo(t));conta(abre,'Todos rolam a iniciativa. Toque no seu dado.',[]);await rolaIni(L);while(rIni||!S.order.length)await espera(150);T.some();let av=0,ult='';
      while(S.order.length){await livreM();if(!sc().toks.some(t=>S.order.includes(t.c)&&!ch(t.c).pc&&vivo(t)))break;if(!vivo(uJ())&&!vivo(tk(col))){mut(()=>{for(const c of [J(),K()]){c.pv=Math.ceil(calc(c).pv/2);c.mor=c.est=0}for(const t of vivos())ch(t.c).pv=Math.min(ch(t.c).pv,5)});ui();conta('Tudo escurece. Numa mesa de verdade, este seria um momento bem ruim. Aqui, vocês se levantam com metade da vida, e a criatura está por um fio.','',[])}
        const id=S.order[S.turn],v=S.turn+'/'+S.rod,c=ch(id);if(id===j&&vivo(uJ())){if(ult!==v){ult=v;if(!av++)conta(...dica,[],9000);else if(av===2)conta('A criatura não recua.','Alguns ataques têm opções que gastam PE. Elas aparecem junto do dado.',[],6000);else if(av===3)T.some()}await espera(200);continue}
        await espera(700);if(S.turn+'/'+S.rod!==v)continue;await vezDe(c);await livreM();await espera(500);if(S.order.length&&S.turn+'/'+S.rod===v&&S.order[S.turn]===id)passar()}
      await espera(900);encerrar()}finally{luta=false}}
  async function roteiro(){while(rede!=='mestre')await espera(150);while(!(j=Object.keys(S.donos||{}).find(c=>S.donos[c]===T.eu())||''))await espera(200);
    col=j==='teo'?'renata':'teo';mut(()=>{for(const c of [J(),K()]){const m=calc(c);c.pv=m.pv;c.san=m.san;c.pe=m.pe}for(const t of [...sc().toks])if(ch(t.c).pc&&t.c!==j&&t.c!==col)some(t.c)});ui();while(!T.pronto()||!uJ())await espera(200);await espera(900);
    const nm=J().nome.split(' ')[0],nc=K().nome.split(' ')[0];let m=marca(),x0=uJ().x,y0=uJ().y;
    conta(`São 3h da manhã. A clínica Santa Helena está fechada desde o incêndio de 1998, e mesmo assim o telefone daqui ligou para a Ordem. ${nm} entra primeiro. ${nc} vem logo atrás.`,'Para andar, toque numa casa do chão. Arraste para mover o mapa.');await espera(800);barulho('#pTrovao',.8);
    await quando(()=>longe(uJ(),{x:x0,y:y0})>=1);m=marca();
    conta('O corredor está sem luz. Você só enxerga o que a sua lanterna alcança, e cada jogador vê só a própria parte do mapa.','Arraste a bolinha clara na frente do seu agente para virar a lanterna. Depois vá até o corredor, no alto do mapa.');
    await quando(()=>uJ().y<=8.2,m);m=marca();
    conta('Algo arrasta metal do outro lado da parede. Na frente do saguão há uma porta de madeira com a placa ARQUIVO.','Chegue perto da porta e toque nela para abrir.');barulho('#pArrasta',.8);
    const ok=await quando(()=>sc().doors['h,12,7']&&uJ().y<6.6,m);if(!ok&&!(uJ().y<6.6)){if(!sc().doors['h,12,7'])porta('h,12,7');await livreM();await chegaPerto(j,12,5)}await livreM();
    conta('Estantes cobertas de cinza, fichas pelo chão. Alguém procurou uma coisa aqui antes de vocês, e com pressa.','O mestre pediu um teste. O dado é seu: toque para rolar.',[]);await espera(600);
    {const c=J(),p=perOf(c,'Percepção');await naMao(c,{tit:'Percepção',sub:`O mestre pediu um teste. ${diz20(p.n,p.b)}.`,l:dadosT(p.n),m:p.b,sk:skin(c),bt:'Rolar Percepção'});const r=await teste(p.n,p.b,`${c.nome}, Percepção`,{skin:skin(c),ver:v=>v>=12?'Passou':'Não passou'}),ps=r.total>=12;await espera(2200);
      mut(()=>S.docs.unshift({id:uid(),m:'medica',uso:ps?'velho':'fogo',car:ps?'obito':'',vis:0,f:ps?{hosp:'Clínica Santa Helena',pac:'Paciente 14',idade:'32',leito:'ao lado do 09',data:'14/03/1998',diag:'em branco',corpo:'Não sente dor. Não dorme.\nParou de comer no terceiro dia.\nVem quando ouve o telefone.',med:'H. Prado'}:{hosp:'Clínica Santa Helena',pac:'Paciente 14',data:'1998',corpo:'...\n...\nVem quando ouve o telefone.'}}));m=marca();poeMesa(S.docs[0]);
      conta(ps?'Você acha a ficha que faltava no arquivo, a do Paciente 14. No verso, uma frase escrita à mão.':'Você acha uma ficha queimada, a do Paciente 14. Quase nada se salvou, só uma frase no verso.','Ela abriu na sua tela. Toque em Pegar para mim, ou feche e ela fica na mesa, ao lado do mapa. Depois, volte para o corredor.')}
    await quando(()=>uJ().y>=6.6,m);if(uJ().y<6.6)await chegaPerto(j,12,7);await livreM();
    barulho('#pTelefone',1);conta('Um telefone toca no fim do corredor. Uma vez. Duas. Na terceira, alguém atende.','',[]);await espera(4200);
    const lado=uJ().x<9?1:-1;mut(()=>{sc().toks.push({c:'p14',x:Math.max(2,Math.min(25,Math.round(uJ().x)+lado*8)),y:7,f:-lado*PI/2});tk('p14')._quer=1});girou=true;ver();ui();barulho('#pRugido',1);
    conta('O que vem andando ainda usa a camisola do hospital. A boca abre mais do que devia.','Ver uma criatura assim cansa a mente. Se o dado aparecer, resista com Vontade.',[]);await chegaPerto('p14',uJ().x,uJ().y,4);
    const f=Math.atan2(tk('p14').y-uJ().y,tk('p14').x-uJ().x)+PI/2;uJ().f=f;girou=true;T.vira(f);await espera(900);const im=acoes(ch('p14')).findIndex(a=>a.t==='mental');if(im>=0&&!porQue(tk('p14'),ch('p14'),acoes(ch('p14'))[im],uJ()))await atacar('p14',im,j,null);await espera(900);
    await combate('O Paciente 14 parte para cima de vocês.',['É a sua vez de agir. Você pode andar e usar uma ação.','Toque num ataque aqui embaixo e escolha o alvo. Acabou? Toque em Passar a vez.']);
    nota('A outra cama','Pista','O Paciente 14 tinha uma pulseira: "Enfermaria, leito ao lado do 09".');some('p14');save();ui();m=marca();const px=5,py=4;mut(()=>sc().toks.push({c:'p09',x:px,y:py,f:PI}));
    conta('Silêncio. O corpo desmancha e sobra uma pulseira: "Enfermaria, leito ao lado do 09". A enfermaria fica no começo do corredor, à esquerda.','O treino podia acabar aqui. Se quiser continuar, abra a porta da enfermaria. Aproveite para mexer na Ficha, nos Dados e nas Notas.',['denovo','cria']);
    while(!(uJ()&&tk('p09')&&vistoJ(tk('p09'))))await espera(300);await livreM();tk('p09')._quer=1;barulho('#vZumbi',1);await espera(600);
    await combate('O Paciente 09 levanta da cama sem usar as mãos.',['Agora é com você, e desta vez já sabe o que fazer.','Ataque, ande, e toque em Passar a vez quando acabar.']);some('p09');save();ui();barulho('#pSino',.8);m=marca();
    mut(()=>S.docs.unshift({id:uid(),m:'bilhete',uso:'sangue',car:'',vis:0,f:{corpo:'o outro telefone fica\nna casa da mata.\n\nELA AINDA ATENDE'}}));poeMesa(S.docs[0]);
    conta('A linha fica muda. Debaixo do travesseiro do 09 tem um bilhete, com a letra da ficha.','O bilhete também fica salvo em Notas, Documentos. Leia, e toque em Pular para seguir viagem.',['pula']);await quando(()=>false,m,45000);await livreM();
    vaiCena('casa');trazGrupo();const uC=uJ(),L=lugarLivre(Math.round(uC.x),Math.round(uC.y));mut(()=>{if(!tk(col))sc().toks.push({c:col,x:L[0],y:L[1],f:0})});ver();ui();barulho('#pPassos',.6);
    conta('Uma hora de estrada de terra. A casa aparece no meio da neblina, com a porta fechada e uma luz acesa na sala. Lá dentro, alguém tira o telefone do gancho.','Fim do treino. Foi assim que os seus amigos vão ver a mesa. Pode andar pela casa à vontade.',['denovo','cria']);fimT=false}
  window.lutaTeste=combate;
  addEventListener('DOMContentLoaded',()=>roteiro().catch(e=>{console.error(e)}))}
