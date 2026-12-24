/* sons da mesa. As gravações estão em sons/, todas de domínio público (CC0); sons.js diz onde cada uma começa.
   AUD.toca(nome,{u: de quem vem, v: volume, r: velocidade, d: atraso em s}) */
const AUD=(()=>{
  let ac=null,fita=null,pega=null,geral,teto,ef,am,eco,abaixa,vozes=0,erros=0;const ult={},hist=[],lac={};
  const vol={f:.85,a:.5};try{const q=JSON.parse(localStorage.getItem('mesa-som')||'{}');for(const k of['f','a'])if(q[k]>=0&&q[k]<=1)vol[k]=q[k];if(q.on===0)vol.on=0}catch(e){}
  /* volume e eco de cada som, na mistura */
  const MIX={dado:[1.35,0],lanca:[0.8,0],vinte:[.95,.25],um:[.8,.3],corte:[0.9,.12],pancada:[0.9,.12],estocada:[0.85,.12],garra:[0.95,.15],mordida:[1.05,.15],punho:[0.85,.12],pistola:[1.05,.4],revolver:[1.15,.45],fuzil:[1.2,.5],espingarda:[1.3,.5],rajada:[1.1,.4],flecha:[0.9,.15],crava:[1.1,.15],
    feC:[1.35,.15],feI:[1.35,.15],feP:[1.35,.15],feB:[1.2,.15],feX:[1.2,.25],critico:[1.35,.3],sangue:[0.75,.12],bloqueio:[1.15,.3],esquiva:[0.75,.1],resiste:[0.9,.25],mente:[.75,.4],cura:[0.75,.35],rSangue:[.85,.35],rMorte:[.95,.4],rEnergia:[.8,.3],rConhecimento:[.8,.45],rMedo:[.9,.5],
    vZumbi:[0.85,.3],vFera:[0.95,.3],vVulto:[0.85,.5],vOsso:[0.85,.25],vEnergia:[0.8,.25],vGente:[0.6,.2],cao:[0.85,.3],morreB:[.9,.35],morreG:[.75,.25],coracao:[0.95,.05],passo:[0.38,.12],pesado:[0.7,.2],molhado:[0.42,.15],abre:[0.9,.35],fecha:[1.1,.35],luz:[0.6,.05],papel:[0.55,0],carta:[0.5,0],clique:[0.26,0],nega:[0.6,0],
    turno:[0.8,.2],suavez:[.75,.25],iniciativa:[.9,.35],chama:[.45,.2],perigo:[.65,.3],longe:[0.32,.7],sussurro:[.35,.5]};
  const guarda=()=>{try{localStorage.setItem('mesa-som',JSON.stringify({f:vol.f,a:vol.a,on:som?1:0}))}catch(e){}};
  const busca=()=>pega??=fetch('sons/efeitos.mp3').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).catch(()=>{pega=null;return null});
  function acorda(){if(!som)return;if(ac){if(ac.state!=='running')ac.resume().catch(()=>{});if(fita||erros>3)return}
    try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();geral=ac.createDynamicsCompressor();geral.threshold.value=-14;geral.ratio.value=5;geral.attack.value=.004;geral.release.value=.18;const fim=ac.createGain();fim.gain.value=1.3;teto=ac.createDynamicsCompressor();teto.threshold.value=-4;teto.knee.value=2;teto.ratio.value=20;teto.attack.value=.001;teto.release.value=.09;geral.connect(fim).connect(teto).connect(ac.destination);
      ef=ac.createGain();ef.gain.value=vol.f;ef.connect(geral);am=ac.createGain();am.gain.value=vol.a;abaixa=ac.createGain();am.connect(abaixa).connect(geral);
      /* eco de sala vazia, feito de ruído que morre */
      const n=ac.sampleRate*1.7|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/n;l+=(Math.random()*2-1-l)*(.55-.42*t);d[i]=l*Math.pow(1-t,3.2)*(i<ac.sampleRate*.012?0:1)}}
      eco=ac.createConvolver();eco.buffer=b;eco.connect(ef)}
      if(!fita){const p=busca();acorda.p??=p.then(b=>{if(!b)throw 0;return ac.decodeAudioData(b.slice(0))}).then(b=>{fita=b;ambiente()}).catch(()=>{erros++;acorda.p=null})}}catch(e){ac=null}}
  function toca(n,o={}){const L=SONS[n];if(!L)return;hist.push([n,Math.round(performance.now()+1000*(o.d||0)),o.v??1]);if(hist.length>400)hist.shift();if(!som||!ac||!fita||ac.state!=='running'||!vol.f||vozes>26)return;
    let i=Math.random()*L.length|0;if(L.length>1&&i===ult[n])i=(i+1)%L.length;ult[n]=i;const [t,d]=L[i],m=MIX[n]||[.6,.1],s=ac.createBufferSource(),g=ac.createGain(),q=ac.currentTime+(o.d||0),r=(o.r||1)*(n==='dado'?.9+Math.random()*.25:.96+Math.random()*.08);
    s.buffer=fita;s.playbackRate.value=r;g.gain.value=m[0]*(o.v??1);let f=s.connect(g),x=o.x;if(o.u&&typeof scr==='function')x=(scr(o.u.x+.5,o.u.y+.5)[0]/VR.w*2-1)*.7;if(x&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-.8,Math.min(.8,x));f=f.connect(p)}f.connect(ef);
    if(m[1]){const w=ac.createGain();w.gain.value=m[1];f.connect(w).connect(eco)}vozes++;s.onended=()=>{vozes--};s.start(q,t,d);
    if(m[0]*(o.v??1)>.95&&n!=='dado'){const G=abaixa.gain;G.cancelScheduledValues(q);G.setTargetAtTime(.35,q,.03);G.setTargetAtTime(1,q+.5,.7)}}
  /* laços de fundo: o lugar, e a tensão durante o combate */
  const FUNDO={abandono:.42,noite:.4,tensao:.34};
  function quais(){if(!som||!vol.a||typeof S==='undefined'||!S?.sc?.[S.cena])return[];const a=[],l=lugarSom();if(FUNDO[l])a.push(l);if(S.order.length)a.push('tensao');return a}
  function ambiente(){if(!ac||!fita)return;const Q=quais();for(const n of Q){const l=lac[n]??={};if(l.on)continue;l.on=1;if(l.b)liga(n,l);else l.p??=fetch(`sons/${n}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).then(b=>{l.b=b;if(l.on)liga(n,l)}).catch(()=>{l.p=null;setTimeout(()=>l.on=0,20000)})}
    for(const n in lac){const l=lac[n];if(l.on&&!Q.includes(n)){l.on=0;if(l.s){const s=l.s;l.g.gain.setTargetAtTime(0,ac.currentTime,.8);s.stop(ac.currentTime+5);l.s=null}}}}
  function liga(n,l){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=l.b;s.loop=true;s.loopStart=.15;s.loopEnd=Math.min(l.b.duration,.15+LACOS[n]);g.gain.value=0;g.gain.setTargetAtTime(FUNDO[n],ac.currentTime,1.6);s.connect(g).connect(am);s.start(0,.15);l.s=s;l.g=g}
  /* de vez em quando, algo ao longe. Para o jogador, o coração quando está por um fio e sussurros quando a sanidade cai */
  let pLonge=performance.now()+20000,pCor=0,pSus=performance.now()+15000;
  setInterval(()=>{ambiente();if(!ac||!fita||ac.state!=='running')return;const n=performance.now(),x=Math.random()*1.4-.7;if(n>pLonge){pLonge=n+22000+Math.random()*34000;if(vol.a&&lugarSom()==='abandono')toca('longe',{x,v:vol.a*1.4})}
    if(typeof rede==='undefined'||rede!=='jogador'||!pronto)return;const c=minha();if(!c)return;const k=calc(c);if(S.order.length&&num(c.pv)>0&&num(c.pv)<=k.pv/4&&n>pCor){pCor=n+3600;toca('coracao',{v:.5})}
    if(num(c.san)<k.san/2&&n>pSus){pSus=n+35000+Math.random()*40000;toca('sussurro',{x})}},1000);
  addEventListener('load',()=>setTimeout(busca,600));
  return{toca,acorda,ambiente,hist,vol,guarda,lac,get pronto(){return!!fita},get ac(){return ac},get fim(){return teto},
    muda(k,v){vol[k]=Math.max(0,Math.min(1,+v||0));if(ac)(k==='f'?ef:am).gain.setTargetAtTime(vol[k],ac.currentTime,.03);guarda();ambiente()},
    liga(v){som=!!v;guarda();if(som){acorda();ambiente()}else{ambiente();if(ac)ac.suspend().catch(()=>{})}}}})();
let som=AUD.vol.on!==0;addEventListener('pointerdown',AUD.acorda,true);addEventListener('keydown',AUD.acorda,true);

/* dado batendo na mesa: v é a força da batida */
let tocT=0;function toc(v){if(v<.05)return;const n=performance.now();if(n-tocT<14)return;tocT=n;AUD.toca('dado',{v:Math.min(1,.3+v)})}
const lugarSom=()=>sc().som??(S.cena==='clinica'?'abandono':'nada');
/* som que todos na mesa ouvem, se enxergam de quem ele vem */
function sonoro(n,u,o={}){AUD.toca(n,{...o,u});if(u&&!secreta()&&(ch(u.c)?.pc||vistoJ(u)))fala('som',{n,c:u.c,d:o.d||0,v:o.v??1})}
/* a voz de cada um */
const VOZ={zumbi:'vZumbi',paciente:'vZumbi',amalgama:'vZumbi',cirurgiao:'vZumbi',fera:'vFera',vulto:'vVulto',inscrito:'vVulto',esqueleto:'vOsso',voltaico:'vEnergia'},tomDe=c=>.9+[...String(c?.id||'')].reduce((s,q)=>(s*31+q.charCodeAt(0))%97,7)/97*.24;
const vozDe=c=>/^c(ão|ao)\b|cachorro/i.test(c?.nome||'')?'cao':VOZ[c?.kind]||'vGente',monstro=c=>!c?.pc&&!!VOZ[c?.kind]&&vozDe(c)!=='cao';
/* com que som cada ataque sai e bate */
function somGolpe(a){const n=(a.n||'').toLowerCase(),W=dArma(a),tp=a.tp||W.tp||'';if(!corpo(a))return tp==='P'||/arco|besta|balestra|flecha/.test(n)?'flecha':/espingarda|escopeta/.test(n)?'espingarda':/submetra|metralha/.test(n)?'rajada':/fuzil|rifle/.test(n)?'fuzil':/rev[óo]lver/.test(n)?'revolver':/arremess|pedra|granada/.test(n)?'pancada':'pistola';
  return/mordida|dente/.test(n)?'mordida':/garra|bisturi|unha/.test(n)?'garra':/el[ée]tric/.test(n)||tp==='Energia'?'vEnergia':tp==='Conhecimento'?'vVulto':/soco|punho|chute|empurr|desarmad|cabe[çc]ada/.test(n)?'punho':tp==='C'?'corte':tp==='P'?'estocada':'pancada'}
const somFere=a=>{const t=a.tp||dArma(a).tp||'I';return somGolpe(a)==='flecha'?'crava':{C:'feC',I:'feI',P:'feP',B:'feB'}[t]||'feX'};
/* o número que sobe da peça também tem som, igual para o mestre e para os jogadores */
function somFlu(u,t,cor){const k=ch(u.c),n=Math.abs(parseInt(t.slice(1)))||0;if(t[0]==='-'){if(cor==='#8fb0ff')return AUD.toca('mente',{u});AUD.toca('sangue',{u,v:Math.min(1.5,.6+n/20)});if(n)AUD.toca(vozDe(k),{u,r:tomDe(k),d:.07,v:Math.min(1.3,.7+n/30)})}
  else if(t[0]==='+')AUD.toca('cura',{u});else if(t==='Bloqueou')AUD.toca('bloqueio',{u});else if(t==='Resistiu')AUD.toca('resiste',{u});else if(t==='Errou'||t==='Esquivou')AUD.toca('esquiva',{u,v:t==='Errou'?.6:1})}
/* um passo a cada duas casas; bicho grande pesa, morto-vivo arrasta */
function pisada(u){u._ps=(u._ps||0)+1;if(u._w.length&&u._ps%2)return;const k=ch(u.c)?.kind;AUD.toca(grande(k)||k==='fera'||k==='amalgama'?'pesado':k==='zumbi'||k==='paciente'||k==='esqueleto'?'molhado':'passo',{u})}
const somPorta=(k,v)=>{const p=k.split(',');AUD.toca(v?'abre':'fecha',{u:{x:+p[1]-.5,y:+p[2]-.5}})};
/* toque nos botões */
document.addEventListener('click',e=>{const b=e.target.closest?.('button,label.ck');if(!b||b.disabled||b.dataset.pg||b.dataset.ini||b.classList.contains('mesa'))return;AUD.toca('tab'in b.dataset?'papel':b.dataset.a==='lant'||b.dataset.a==='luz'?'luz':'clique')},true);
