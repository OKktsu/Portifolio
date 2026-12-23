'use strict';
/* Sistema: Ordem Paranormal RPG */
const ATR={AGI:'Agilidade',FOR:'Força',INT:'Intelecto',PRE:'Presença',VIG:'Vigor'};
/* * só treinado, + sofre penalidade de carga */
const PER=[['Acrobacia','AGI','+'],['Adestramento','PRE','*'],['Artes','PRE','*'],['Atletismo','FOR',''],['Atualidades','INT',''],['Ciências','INT','*'],['Crime','AGI','*+'],['Diplomacia','PRE',''],['Enganação','PRE',''],['Fortitude','VIG',''],['Furtividade','AGI','+'],['Iniciativa','AGI',''],['Intimidação','PRE',''],['Intuição','PRE',''],['Investigação','INT',''],['Luta','FOR',''],['Medicina','INT',''],['Ocultismo','INT','*'],['Percepção','PRE',''],['Pilotagem','AGI','*'],['Pontaria','AGI',''],['Profissão','INT','*'],['Reflexos','AGI',''],['Religião','PRE','*'],['Sobrevivência','INT',''],['Tática','INT','*'],['Tecnologia','INT','*'],['Vontade','PRE','']];
const TRE=[[0,'Destreinado'],[5,'Treinado'],[10,'Veterano'],[15,'Expert']];
const CLS={Combatente:{pv:20,pvn:4,pe:2,san:12,sn:3},Especialista:{pv:16,pvn:3,pe:3,san:16,sn:4},Ocultista:{pv:12,pvn:2,pe:4,san:20,sn:5}};
const ELE={Sangue:'#e0353a',Morte:'#a9a9b4',Conhecimento:'#e0b23c',Energia:'#a964f0',Medo:'#dff1ff'};
const num=v=>{const n=parseInt(v,10);return isNaN(n)?0:n};
const perOf=(c,n)=>{const p=c.per[n]||{},a=PER.find(q=>q[0]===n)[1];return{n:num(c.at[a]),a,t:num(p.t),o:num(p.o),b:num(p.t)+num(p.o)}};
function calc(c){if(!c.pc||c.stub)return{pv:num(c.pvm),san:0,pe:0,def:num(c.def),lim:0};
  const k=CLS[c.classe]||CLS.Combatente,l=Math.max(1,Math.min(20,Math.ceil(num(c.nex)/5))),V=num(c.at.VIG),P=num(c.at.PRE),d=10+num(c.at.AGI)+num(c.prot),r=perOf(c,'Reflexos'),f=perOf(c,'Fortitude');
  const carga=num(c.at.FOR)>0?num(c.at.FOR)*5:2,sobre=(c.inv||[]).reduce((q,a)=>q+num(a.e)*(num(a.q)||1),0)>carga;
  return{pv:Math.max(1,k.pv+V+(l-1)*(k.pvn+V)+num(c.apv)),san:k.san+(l-1)*k.sn+num(c.asan),pe:k.pe+P+(l-1)*(k.pe+P)+num(c.ape),lim:l,def:d-(sobre?5:0),sobre,esq:r.t?d+r.b:0,blo:f.t?f.b:0,dt:10+l+P,carga}}
const T=(t,o=0)=>({t,o}),uid=()=>Math.random().toString(36).slice(2,9);
const novoAgente=()=>({id:uid(),pc:1,nome:'Novo agente',kind:'civil',classe:'Combatente',trilha:'',origem:'',nex:5,at:{AGI:2,FOR:2,INT:1,PRE:1,VIG:2},per:{},prot:0,apv:0,asan:0,ape:0,pv:22,san:12,pe:3,atk:[{n:'Pancada',p:'Luta',d:'1d3',m:20,x:2,r:1}],hab:[],rit:[],inv:[],ap:'',pers:'',hist:''});
const novaCriatura=(k='vulto')=>({id:uid(),pc:0,nome:PECAS[k]?.n||'Criatura',kind:k,el:'Morte',vd:20,pvm:30,pv:30,def:14,at:{AGI:2,FOR:2,INT:0,PRE:1,VIG:2},per:{Luta:T(5),Vontade:T(0)},atk:[{n:'Garra',p:'Luta',d:'1d8+2',m:20,x:2,r:1}],hist:''});
const PERSON=()=>[
 {...novoAgente(),id:'renata',nome:'Renata Vilar',kind:'renata',classe:'Combatente',trilha:'Tropa de choque',origem:'Policial',nex:20,at:{AGI:2,FOR:3,INT:1,PRE:1,VIG:3},per:{Luta:T(5),Pontaria:T(10),Fortitude:T(5),Reflexos:T(5),Percepção:T(5),Intimidação:T(5),Atletismo:T(5),Tática:T(5)},prot:5,pv:31,san:14,pe:9,
  atk:[{n:'Pistola',p:'Pontaria',d:'1d12',m:18,x:2,r:12},{n:'Cassetete',p:'Luta',d:'1d6+3',m:20,x:2,r:1}],hab:[{n:'Ataque especial',c:2,d:'Antes de atacar, gaste PE para receber bônus no teste de ataque ou no dano.'},{n:'Casca grossa',c:0,d:'Recebe PV extras conforme o NEX e bloqueia melhor.'}],inv:[{n:'Pistola',e:1,q:1},{n:'Balas curtas',e:1,q:2},{n:'Proteção leve',e:2,q:1},{n:'Lanterna tática',e:1,q:1}],ap:'Cabelo preso, jaqueta de couro gasta, colete por baixo.',hist:'Saiu da polícia depois de um chamado que ninguém quis registrar.'},
 {...novoAgente(),id:'teo',nome:'Téo Amaral',kind:'teo',classe:'Especialista',trilha:'Técnico',origem:'T.I.',nex:20,at:{AGI:3,FOR:1,INT:3,PRE:2,VIG:1},per:{Tecnologia:T(10),Investigação:T(10),Crime:T(5),Furtividade:T(5),Pontaria:T(5),Reflexos:T(5),Ciências:T(5),Percepção:T(5),Atualidades:T(5)},pv:24,san:21,pe:16,
  atk:[{n:'Revólver',p:'Pontaria',d:'2d6',m:19,x:3,r:12},{n:'Faca',p:'Luta',d:'1d4+1',m:19,x:2,r:1}],hab:[{n:'Perito',c:2,d:'Em perícias escolhidas, gaste PE para somar um dado ao resultado.'},{n:'Eclético',c:2,d:'Gaste PE para usar uma perícia como se fosse treinado.'}],inv:[{n:'Revólver',e:1,q:1},{n:'Faca',e:1,q:1},{n:'Kit de eletrônica',e:1,q:1},{n:'Tablet',e:1,q:1},{n:'Lanterna',e:1,q:1}],ap:'Moletom mostarda, fone no pescoço.',hist:'Achou a clínica num backup que deveria estar apagado.'},
 {...novoAgente(),id:'iara',nome:'Iara Nunes',kind:'iara',classe:'Ocultista',trilha:'Conduíte',origem:'Acadêmica',nex:20,at:{AGI:1,FOR:0,INT:3,PRE:3,VIG:2},per:{Ocultismo:T(10),Vontade:T(10),Investigação:T(5),Religião:T(5),Intuição:T(5),Ciências:T(5)},pv:19,san:23,pe:22,
  atk:[{n:'Faca ritual',p:'Luta',d:'1d4',m:19,x:2,r:1}],rit:[{n:'Descarga',el:'Energia',ci:1,t:'dano',d:'3d6',res:'Fortitude',r:6,ds:'Um arco elétrico salta da mão até o alvo. Resistência reduz à metade.'},{n:'Definhar',el:'Morte',ci:1,t:'dano',d:'2d8+2',res:'Fortitude',r:1,ds:'O toque acelera o tempo sobre a carne. Resistência reduz à metade.'},{n:'Fechar feridas',el:'Morte',ci:1,t:'cura',d:'3d8+3',r:1,ds:'As feridas envelhecem até cicatrizar.'}],hab:[{n:'Escolhido pelo Outro Lado',c:0,d:'Lança rituais de 1º círculo e sobe de círculo com o NEX.'}],inv:[{n:'Grimório',e:0,q:1},{n:'Componentes de Energia',e:1,q:1},{n:'Componentes de Morte',e:1,q:1}],ap:'Sobretudo cinza, uma mecha branca.',hist:'Estuda o símbolo da clínica desde a graduação.'},
 {...novaCriatura('paciente'),id:'p14',nome:'Paciente 14',el:'Sangue',vd:20,pvm:45,pv:45,def:15,at:{AGI:2,FOR:3,INT:0,PRE:1,VIG:3},per:{Luta:T(5),Fortitude:T(5),Reflexos:T(0),Vontade:T(0)},atk:[{n:'Garras',p:'Luta',d:'2d6+3',m:20,x:2,r:1},{n:'Presença perturbadora',t:'mental',dt:15,d:'1d6',r:9}],hist:'Reage a barulho. No escuro, é mais rápido.'},
 {...novaCriatura('paciente'),id:'p09',nome:'Paciente 09',el:'Sangue',vd:20,pvm:45,pv:45,def:15,at:{AGI:2,FOR:3,INT:0,PRE:1,VIG:3},per:{Luta:T(5),Fortitude:T(5)},atk:[{n:'Garras',p:'Luta',d:'2d6+3',m:20,x:2,r:1}]},
 {...novaCriatura('cirurgiao'),id:'cir',nome:'O Cirurgião',el:'Sangue',vd:80,pvm:110,pv:110,def:21,at:{AGI:3,FOR:3,INT:2,PRE:3,VIG:3},per:{Luta:T(10),Fortitude:T(10),Reflexos:T(5),Vontade:T(10)},atk:[{n:'Bisturis',p:'Luta',d:'3d6+5',m:18,x:2,r:1},{n:'Presença perturbadora',t:'mental',dt:20,d:'3d6',r:9}],hist:'Ligado ao símbolo no chão. Enquanto as velas arderem, ele volta.'}];
const NOTAS=()=>[{id:uid(),t:'O chamado',g:'Pista',b:'Três ligações para o mesmo ramal, todas às 3h14. O ramal foi desligado em 1998.',s:false},{id:uid(),t:'Dra. Helena Prado',g:'Pessoa',b:'Assinou as fichas dos pacientes 09 e 14. Sumiu na noite do incêndio.',s:false},{id:uid(),t:'O que o símbolo faz',g:'Segredo',b:'Apagar as sete velas quebra o vínculo do Cirurgião com o círculo.',s:true}];
const REGRAS=[
 ['Testes','Role tantos d20 quanto o atributo e fique com o maior. Some o bônus da perícia. Igualou ou passou da DT, conseguiu. Com atributo 0, role 2d20 e fique com o menor.'],
 ['Treinamento','Destreinado soma 0, treinado soma 5, veterano soma 10 e expert soma 15. Perícias com * só podem ser usadas por quem é treinado.'],
 ['Dificuldade','Fácil 5, média 10, difícil 15, desafiadora 20, formidável 25, heroica 30, quase impossível 35.'],
 ['Dados de vantagem','Bônus e penalidades em dados mudam quantos d20 você rola: +1d20 rola um a mais, -1d20 rola um a menos.'],
 ['Defesa','10 + Agilidade + proteção. O ataque acerta quando iguala ou passa da Defesa.'],
 ['Esquiva e bloqueio','São reações. Quem é treinado em Reflexos pode esquivar e somar o bônus de Reflexos na Defesa. Quem é treinado em Fortitude pode bloquear um golpe corpo a corpo e reduzir o dano no valor do bônus de Fortitude.'],
 ['Ataque','Corpo a corpo usa Luta. À distância usa Pontaria. Ataques corpo a corpo somam Força no dano.'],
 ['Crítico','Se o dado do ataque cair na margem de ameaça da arma e o golpe acertar, multiplique os dados de dano. Bônus fixos não multiplicam.'],
 ['Turno','Uma ação padrão e uma de movimento, ou duas de movimento, ou uma completa. Cada pessoa anda 9 metros por ação de movimento.'],
 ['Alcances','Curto 9 m (6 casas), médio 18 m (12 casas), longo 36 m (24 casas), extremo 90 m (60 casas).'],
 ['Pontos de vida','Combatente começa com 20 + Vigor e ganha 4 + Vigor por NEX. Especialista, 16 + Vigor e 3 + Vigor. Ocultista, 12 + Vigor e 2 + Vigor.'],
 ['Pontos de esforço','Combatente ganha 2 + Presença por NEX, especialista 3 + Presença e ocultista 4 + Presença. O limite gasto por turno é o NEX dividido por 5.'],
 ['Sanidade','Combatente começa com 12 e ganha 3 por NEX. Especialista, 16 e 4. Ocultista, 20 e 5.'],
 ['Machucado e morrendo','Com metade da vida ou menos você está machucado. Com 0 PV, cai e fica morrendo: quem começa três turnos assim na mesma cena morre. Medicina DT 20 encerra a condição.'],
 ['Perturbado e enlouquecendo','Com metade da sanidade ou menos você está perturbado. Com 0, fica enlouquecendo e precisa ser acalmado antes de três turnos.'],
 ['Rituais','Custam 1, 3, 6 e 10 PE do 1º ao 4º círculo. A DT para resistir é 10 + limite de PE + Presença. Precisa do componente do elemento.'],
 ['Custo do paranormal','Depois de conjurar, faça Ocultismo contra DT 20 + PE gastos. Se falhar, perde sanidade igual ao custo.'],
 ['Elementos','Sangue, Morte, Conhecimento e Energia. Sangue vence Conhecimento, Conhecimento vence Energia, Energia vence Morte e Morte vence Sangue. O Medo está acima de todos.'],
 ['Carga','Você carrega 5 espaços por ponto de Força, ou 2 com Força 0. Passou disso, fica sobrecarregado: -5 na Defesa e nas perícias com + e anda 3 m a menos.'],
 ['Investigação','O mestre abre a cena com um número de rodadas. Em cada uma, a pessoa procura pistas, ajuda alguém ou arrisca a própria sanidade para facilitar o teste.']];

/* ---------- bestiário: pontos de partida, para o mestre ajustar ---------- */
const B=(id,nome,kind,el,vd,pv,def,at,per,atk,hist)=>({id:'b-'+id,pc:0,nome,kind,el,vd,pvm:pv,pv,def,at:Object.fromEntries(['AGI','FOR','INT','PRE','VIG'].map((a,i)=>[a,at[i]])),per:Object.fromEntries(Object.entries(per).map(([k,v])=>[k,T(v)])),atk,hist});
const golpe=(n,d,o={})=>({n,p:'Luta',d,m:20,x:2,r:1,...o}),tiro=(n,d,o={})=>({n,p:'Pontaria',d,m:20,x:2,r:12,...o}),medo=(dt,d)=>({n:'Presença perturbadora',t:'mental',dt,d,r:9});
const BESTAS=[
 B('zumbi','Zumbi de sangue','zumbi','Sangue',20,40,14,[1,3,0,1,3],{Luta:5,Fortitude:5},[golpe('Pancada','2d6+3'),medo(13,'1d6')],'Lento e insistente. Vai atrás de barulho e de sangue fresco.'),
 B('paciente','Paciente','paciente','Sangue',20,45,15,[2,3,0,1,3],{Luta:5,Fortitude:5},[golpe('Garras','2d6+3'),medo(15,'1d6')],'Reage a barulho. No escuro, é mais rápido.'),
 B('fera','Fera de sangue','fera','Sangue',40,65,18,[3,3,0,1,3],{Luta:10,Percepção:5,Reflexos:5,Iniciativa:5,Atletismo:5},[golpe('Mordida','2d8+4',{m:19}),golpe('Garras','2d6+4')],'Caça em volta do grupo e ataca quem ficar sozinho.'),
 B('cirurgiao','Cirurgião','cirurgiao','Sangue',80,110,21,[3,3,2,3,3],{Luta:10,Fortitude:10,Reflexos:5,Vontade:10,Iniciativa:5},[golpe('Bisturis','3d6+5',{m:18}),medo(20,'3d6')],'Quatro braços e nenhuma pressa. Ligado a um símbolo de sangue.'),
 B('amalgama','Amálgama','amalgama','Sangue',120,190,23,[1,5,0,2,5],{Luta:15,Fortitude:15,Vontade:5},[golpe('Esmagar','4d8+8'),golpe('Braços que agarram','3d6+8',{r:2}),medo(22,'4d6')],'Vários corpos costurados em um só. As bocas falam ao mesmo tempo.'),
 B('esqueleto','Esqueleto de lodo','esqueleto','Morte',40,60,17,[2,3,0,2,3],{Luta:10,Fortitude:5},[golpe('Garras de osso','2d8+3'),golpe('Toque de lodo','2d6+3',{r:2}),medo(16,'2d6')],'O lodo escorre dele e envelhece o que encosta.'),
 B('vulto','Vulto','vulto','Morte',60,75,20,[4,1,1,3,2],{Luta:10,Furtividade:15,Reflexos:10,Iniciativa:10},[golpe('Toque frio','3d6+4'),medo(18,'2d8')],'Só se mexe quando ninguém ilumina. A lanterna o faz recuar.'),
 B('inscrito','Inscrito','inscrito','Conhecimento',60,80,19,[2,2,4,4,2],{Luta:10,Percepção:10,Vontade:10,Ocultismo:10},[golpe('Dedos de papel','2d8+4'),tiro('Palavra cortante','3d6+4',{r:6}),medo(19,'3d6')],'Sabe o nome de quem entra na sala. Oferece respostas e cobra lembranças.'),
 B('voltaico','Voltaico','voltaico','Energia',60,70,21,[5,1,2,2,2],{Luta:10,Pontaria:10,Reflexos:15,Iniciativa:10},[golpe('Descarga','3d8+3'),tiro('Arco elétrico','3d6+3',{r:6})],'Salta entre aparelhos ligados. Antes de aparecer, as luzes piscam.'),
 B('cultista','Cultista','cultista','Pessoa',10,18,12,[1,1,1,2,1],{Luta:5,Vontade:5,Religião:5},[golpe('Adaga ritual','1d4+2',{m:19})],'Acredita no que faz. Foge se o líder cair.'),
 B('lider','Líder do culto','cultista','Pessoa',60,70,18,[2,1,3,4,2],{Luta:5,Pontaria:10,Vontade:10,Ocultismo:10,Diplomacia:10},[golpe('Lâmina cerimonial','2d6+3',{m:19}),tiro('Rajada paranormal','4d6',{r:9})],'Negocia primeiro. O ritual já começou antes de o grupo chegar.'),
 B('guarda','Segurança armado','guarda','Pessoa',20,30,15,[2,2,1,1,2],{Pontaria:5,Luta:5,Percepção:5},[tiro('Pistola','1d12',{m:18}),golpe('Cassetete','1d6+2')],'Está só cumprindo ordens e pode ser convencido.'),
 B('civil','Civil','civil','Pessoa',0,10,11,[1,1,1,1,1],{},[golpe('Empurrão','1d3')],'Alguém no lugar errado, na hora errada.')];
const corEl=e=>ELE[e]||'#cfd3da';
