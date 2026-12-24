'use strict';
/* Subir de NEX. Só o mestre sobe alguém; a pessoa escolhe o que ganhou numa tela própria, e o navegador do mestre confere tudo de novo. */

/* ---------- rituais do 2º ao 4º círculo ----------
   t: dano, efeito, area, cura ou outro (a mesa só anuncia). ar raio em casas, cd condição se falhar, cp se passar, suga devolve metade em PV, zona fica no chão */
const alto=(ci,el,L)=>L.map(([n,ds,o={}])=>({ci,n,el,t:'outro',d:'',res:'',r:1,ds,...o}));
RIT.push(...alto(2,'Conhecimento',[
 ['Aprimorar Mente','Quem você toca ganha 1 em Intelecto ou Presença durante a cena.'],
 ['Detecção de Ameaças','Você sente quando algo hostil chega a menos de 18 m. Com Percepção DT 20, sabe de onde vem.'],
 ['Esconder dos Olhos','Ação livre. Você fica invisível por uma rodada e soma 15 em Furtividade. Atacar desfaz.'],
 ['Invadir Mente','Uma rajada na mente do alvo. Ele também fica atordoado por uma rodada. Resistir reduz à metade e evita a condição.',{t:'dano',d:'6d6',res:'Vontade',r:12,cd:['atordoado',1]}],
 ['Localização','Aponta a direção e a distância de uma pessoa ou coisa a até 90 m.']]),
 ...alto(2,'Energia',[
 ['Chamas do Caos','Uma labareda. Também serve para acender, apagar ou mover fogo. Resistir reduz à metade.',{t:'dano',d:'4d6',res:'Reflexos',r:6}],
 ['Contenção Fantasmagórica','Três laços de Energia prendem o alvo no lugar.',{t:'efeito',res:'Reflexos',r:12,cd:['agarrado']}],
 ['Dissonância Acústica','Numa área de 6 m ninguém ouve nada, e ninguém consegue conjurar lá dentro.',{t:'area',ar:4,r:12,cd:['surdo',1],zona:{k:'silencio',n:3}}],
 ['Sopro do Caos','Você manda no ar: ergue, empurra ou segura alguém com vento.',{r:12}],
 ['Tela de Ruído','Uma película dá 30 PV temporários contra golpes, tiros e cortes. Como reação, tira 15 de um dano.']]),
 ...alto(2,'Morte',[
 ['Desacelerar Impacto','Reação. Uma queda perto de você não machuca, ou um tiro causa metade.',{r:6}],
 ['Eco Espiral','Por duas rodadas, uma cópia do alvo guarda o dano que ele sofre. No fim, você solta tudo de novo nele.',{r:6,res:'Fortitude'}],
 ['Miasma Entrópico','Uma nuvem de gás. Quem falhar também fica enjoado por uma rodada. Resistir reduz à metade.',{t:'area',ar:4,r:12,d:'4d8',res:'Fortitude',cd:['enjoado',1]}],
 ['Paradoxo','Uma esfera de tempo implode numa área de 6 m. Resistir reduz à metade.',{t:'area',ar:4,r:12,d:'6d6',res:'Fortitude'}],
 ['Velocidade Mortal','O alvo ganha uma ação de movimento a mais por turno.',{r:6}]]),
 ...alto(2,'Sangue',[
 ['Aprimorar Físico','Quem você toca ganha 1 em Agilidade ou Força durante a cena.'],
 ['Descarnar','Seu toque abre cortes. O alvo ainda sangra 2d8 por turno até resistir duas vezes. Resistir reduz à metade e evita a hemorragia.',{t:'dano',d:'6d8',res:'Fortitude',cd:['hemorragia',0,{dn:'2d8'}]}],
 ['Flagelo de Sangue','Uma marca dá uma ordem. Desobedecer causa 10d6 e deixa enjoado.',{res:'Fortitude'}],
 ['Hemofagia','Você arranca o sangue pelo toque e recupera metade do dano em PV. Resistir reduz à metade.',{t:'dano',d:'6d6',res:'Fortitude',suga:1}],
 ['Transfusão Vital','Você passa até 30 dos seus PV para quem tocar.']]),
 ...alto(2,'Medo',[
 ['Proteção contra Rituais','Quem você toca resiste a 5 de dano paranormal e soma 5 para resistir a rituais.'],
 ['Rejeitar Névoa','Uma área onde os rituais ficam mais caros e mais fáceis de resistir.',{r:6}]]),
 ...alto(3,'Conhecimento',[
 ['Alterar Memória','Muda ou apaga a última hora da memória de quem você toca.',{res:'Vontade'}],
 ['Contato Paranormal','Uma entidade ajuda nos seus testes por um dia, e cobra em sanidade.'],
 ['Mergulho Mental','Você entra nos pensamentos de quem toca e faz perguntas.',{res:'Vontade'}],
 ['Vidência','Por um espelho ou uma TV desligada, você vê e ouve alguém, onde estiver.',{res:'Vontade'}]]),
 ...alto(3,'Energia',[
 ['Convocação Instantânea','Chama para a sua mão um objeto marcado antes.'],
 ['Salto Fantasma','Você some e aparece em outro ponto a até 18 m.',{r:12}],
 ['Transfigurar Água','Congela, derrete, move ou evapora água.',{r:24}],
 ['Transfigurar Terra','Amolece, endurece ou move pedra e terra.',{r:24}]]),
 ...alto(3,'Morte',[
 ['Âncora Temporal','O alvo não consegue sair do lugar.',{t:'efeito',res:'Vontade',r:6,cd:['imovel']}],
 ['Poeira da Podridão','Uma nuvem apodrece quem toca, agora e a cada turno lá dentro. Quem falhar não recupera PV por uma rodada.',{t:'area',ar:4,r:12,d:'4d8',res:'Fortitude',cd:['podre',1],zona:{k:'podre',n:3,d:'4d8',res:'Fortitude',cd:['podre',1]}}],
 ['Tentáculos de Lodo','Tentáculos agarram quem está na área e apertam a cada turno.',{t:'area',ar:4,r:12,res:'Reflexos',cd:['enredado'],zona:{k:'lodo',n:3,d:'4d6',res:'Reflexos'}}],
 ['Zerar Entropia','O alvo fica paralisado. Se resistir, só fica lento.',{t:'efeito',res:'Vontade',r:6,cd:['paralisado'],cp:['lento']}]]),
 ...alto(3,'Sangue',[
 ['Ferver Sangue','O sangue do alvo ferve: 4d8 a cada turno, e ele fica fraco. Fortitude reduz à metade.',{t:'efeito',r:6,cd:['fervendo',0,{dn:'4d8'}]}],
 ['Forma Monstruosa','Você vira um monstro: 5 a mais para acertar e no dano de perto, e 30 PV temporários. Ataca sempre quem estiver mais perto.'],
 ['Purgatório','Uma poça de sangue deixa os inimigos vulneráveis. Sair dela causa 6d6.',{t:'area',ar:4,r:6,poupa:1,cd:['vulneravel'],zona:{k:'poca',n:5}}],
 ['Vomitar Pestes','Um enxame cobre o alvo e o que está em volta. Resistir reduz à metade.',{t:'area',ar:2,r:12,d:'5d12',res:'Reflexos'}]]),
 ...alto(3,'Medo',[['Dissipar Ritual','Acaba com rituais ativos cuja DT não passe do seu teste de Ocultismo.',{r:12}]]),
 ...alto(4,'Conhecimento',[
 ['Controle Mental','O alvo obedece a você. No fim de cada turno, tenta se livrar.',{res:'Vontade',r:12}],
 ['Inexistir','Seu toque apaga o alvo da Realidade. Se resistir, sofre só 2d12 e fica debilitado por uma rodada.',{t:'dano',d:'10d12+10',res:'Fortitude',dp:'2d12',cp:['debilitado',1]}],
 ['Possessão','Sua mente vai para o corpo de outra pessoa.',{res:'Vontade',r:24}]]),
 ...alto(4,'Energia',[
 ['Alterar Destino','Reação. Soma 15 num teste de resistência ou na sua Defesa contra um ataque.'],
 ['Deflagração de Energia','Ação completa. Uma explosão de 15 m em volta de você, que não sofre nada: 3d10 vezes 10. Resistir reduz à metade.',{t:'area',ar:10,r:1,d:'3d10',vz:10,res:'Fortitude',eu:1}],
 ['Teletransporte','Você e mais quatro aparecem em outro lugar.']]),
 ...alto(4,'Morte',[
 ['Convocar o Algoz','Uma sombra persegue uma pessoa até alcançá-la.',{res:'Vontade',r:12}],
 ['Distorção Temporal','Por três rodadas o tempo para em volta de você.'],
 ['Fim Inevitável','Um vácuo puxa tudo que está em volta por quatro rodadas.',{res:'Fortitude',r:24}]]),
 ...alto(4,'Sangue',[
 ['Capturar o Coração','Uma paixão doentia faz o alvo ajudar você a cada turno.',{res:'Vontade',r:6}],
 ['Invólucro de Carne','Uma cópia sua sai de uma poça de sangue e segue as suas ordens.',{r:6}],
 ['Vínculo de Sangue','Metade do dano que você sofre vai para o alvo.',{res:'Fortitude',r:6}]]),
 /* só vêm com a trilha, em NEX 99% */
 ...alto(4,'Medo',[
 ['Canalizar o Medo','Outra pessoa pode conjurar uma vez, de graça, um ritual que você conhece.',{so:1}],
 ['Conhecendo o Medo','A sanidade do alvo vai a 0. Se resistir, perde 10d6 e fica apavorado.',{so:1,res:'Vontade'}],
 ['Lâmina do Medo','Uma fenda na Realidade derruba o alvo na hora. Se resistir, sofre 10d8 e fica apavorado.',{so:1,t:'dano',d:'10d8',res:'Fortitude',mata:1,cp:['apavorado',1]}],
 ['Medo Tangível','Nada mundano consegue matar você durante a cena.',{so:1}],
 ['Presença do Medo','Ondas de pavor em 9 m: 5d8 de dano e 5d8 na sanidade. Quem falhar fica atordoado.',{so:1,t:'area',ar:6,r:1,d:'5d8',dm:'5d8',res:'Vontade',cd:['atordoado',1],eu:1}]]));

/* ---------- poderes ----------
   [nome, PE, o que faz, {at,per,nex,pod: requisitos, a:1 a ficha já soma, ac:1 devolve a ação, esc: escolha, mais: pode repetir}] */
const PD_COM=[['Transcender',0,'Você toca o Outro Lado e ganha um poder paranormal. Em troca, não ganha sanidade neste NEX.',{esc:'pp',mais:1}],['Treinamento em Perícia',0,'Duas perícias sobem um grau. Veterano só a partir de NEX 35%, e expert a partir de 70%.',{esc:'per',mais:1,a:1}]];
const PODERES={Combatente:[
 ['Armamento Pesado',0,'Você sabe usar armas pesadas.',{at:{FOR:2}}],
 ['Artista Marcial',0,'Sua pancada causa 1d6. Passa a 1d8 em NEX 35% e a 1d10 em 70%.',{a:1}],
 ['Ataque de Oportunidade',1,'Reação: ataque quem sair de perto de você.'],
 ['Combater com Duas Armas',0,'Com uma arma leve em cada mão, faça dois ataques, os dois com um dado a menos.',{at:{AGI:3},per:'Luta|Pontaria'}],
 ['Combate Defensivo',0,'Ao atacar, role um dado a menos e some 5 na Defesa até o próximo turno.',{at:{INT:2}}],
 ['Golpe Demolidor',1,'Dois dados a mais contra objetos.',{at:{FOR:2},per:'Luta'}],
 ['Golpe Pesado',0,'Suas armas corpo a corpo causam um dado a mais de dano.',{a:1}],
 ['Incansável',2,'Uma vez por cena, uma ação de investigação a mais, com Força ou Agilidade.'],
 ['Presteza Atlética',1,'Use Força ou Agilidade para facilitar uma investigação.'],
 ['Proteção Pesada',0,'Você sabe usar proteções pesadas.',{nex:30}],
 ['Reflexos Defensivos',0,'2 a mais na Defesa e nos testes de resistência.',{at:{AGI:2},a:1}],
 ['Saque Rápido',0,'Sacar ou guardar um item não gasta ação.',{per:'Iniciativa'}],
 ['Segurar o Gatilho',2,'Acertou com arma de fogo? Atire de novo no mesmo alvo.',{nex:60,ac:1}],
 ['Sentido Tático',2,'Gaste o movimento para analisar o lugar: soma seu Intelecto na Defesa e nas resistências até o fim da cena.',{at:{INT:2},per:'Percepção&Tática'}],
 ['Tanque de Guerra',0,'Sua proteção pesada dá 2 a mais de Defesa.',{pod:'Proteção Pesada',a:1}],
 ['Tiro Certeiro',0,'Sua Agilidade soma no dano dos tiros, e atirar em quem está em corpo a corpo não tira dado.',{per:'Pontaria',a:1}],
 ['Tiro de Cobertura',1,'Pontaria contra Vontade: o alvo não sai do lugar e tem 5 a menos para atacar.']],
Especialista:[
 ['Artista Marcial',0,'Sua pancada causa 1d6. Passa a 1d8 em NEX 35% e a 1d10 em 70%.',{a:1}],
 ['Balística Avançada',0,'Você sabe usar armas táticas de fogo, e elas causam 2 a mais.',{a:1}],
 ['Conhecimento Aplicado',2,'Use Intelecto no lugar do atributo de uma perícia.',{at:{INT:2}}],
 ['Hacker',0,'5 a mais em Tecnologia para invadir sistemas, e você invade mais rápido.',{per:'Tecnologia'}],
 ['Mãos Rápidas',1,'Um teste de Crime não gasta ação.',{at:{AGI:3},per:'Crime'}],
 ['Mochila de Utilidades',0,'Um item seu pesa 1 espaço a menos e conta como uma categoria abaixo.'],
 ['Movimento Tático',1,'Terreno ruim e escalada não atrasam você neste turno.',{per:'Atletismo'}],
 ['Na Trilha Certa',1,'Achou uma pista? O próximo teste tem um dado a mais.'],
 ['Nerd',2,'Uma vez por cena, Atualidades DT 20 rende uma informação útil.'],
 ['Ninja Urbano',0,'Você sabe usar armas táticas de perto e de disparo, e elas causam 2 a mais.',{a:1}],
 ['Pensamento Ágil',2,'Uma vez por rodada, procure pistas de novo.'],
 ['Perito em Explosivos',0,'Seu Intelecto soma na DT dos seus explosivos.',{a:1}],
 ['Primeira Impressão',0,'Dois dados a mais no primeiro teste social de cada cena.']],
Ocultista:[
 ['Camuflar Ocultismo',2,'Conjure sem componentes e sem gestos. Ninguém percebe.'],
 ['Criar Selo',0,'No interlúdio, guarde um ritual num selo.'],
 ['Envolto em Mistério',0,'5 a mais em Enganação e Intimidação contra quem não entende de ocultismo.'],
 ['Especialista em Elemento',0,'Seus rituais de um elemento ficam mais difíceis de resistir: DT 2 a mais.',{esc:'el',mais:1,a:1}],
 ['Ferramentas Paranormais',0,'Itens paranormais funcionam sem gastar PE.'],
 ['Fluxo de Poder',0,'Mantenha dois rituais ao mesmo tempo.',{nex:60}],
 ['Guiado pelo Paranormal',2,'Uma vez por cena, uma ação de investigação a mais.'],
 ['Identificação Paranormal',0,'10 a mais em Ocultismo para identificar criaturas, objetos e rituais.'],
 ['Improvisar Componentes',0,'Uma vez por cena, Investigação DT 15 acha componentes por perto.'],
 ['Intuição Paranormal',0,'Some Intelecto ou Presença ao facilitar uma investigação.'],
 ['Mestre em Elemento',0,'Rituais do elemento que você domina custam 1 PE a menos.',{pod:'Especialista em Elemento',nex:45,esc:'elm',a:1}],
 ['Ritual Potente',0,'Seu Intelecto soma no dano e na cura dos rituais.',{at:{INT:2},a:1}],
 ['Ritual Predileto',0,'Um ritual que você conhece custa 1 PE a menos.',{esc:'rit',a:1}],
 ['Tatuagem Ritualística',0,'Rituais que só afetam você custam 1 PE a menos.',{a:1}]]};
for(const k in PODERES)PODERES[k].push(...PD_COM);
/* [nome, elemento, PE, o que faz, quantos do elemento já precisa ter, extra] */
const PARA=[['Aprender Ritual','',0,'Você aprende um ritual.',0,{esc:'nrit',mais:1}],['Resistir a Elemento','',0,'Você resiste a 10 de dano de um elemento.',0,{esc:'el',mais:1,a:1}],
 ['Percepção Paranormal','Conhecimento',0,'Ao procurar pistas, role de novo um dado menor que 10.',0],['Sensitivo','Conhecimento',0,'5 a mais em Diplomacia, Intimidação e Intuição.',0,{a:1}],['Visão do Oculto','Conhecimento',0,'5 a mais em Percepção, e você enxerga no escuro.',0,{a:1}],['Expansão de Conhecimento','Conhecimento',0,'Um poder de outra classe.',1,{esc:'ext'}],['Precognição','Conhecimento',0,'2 a mais na Defesa e nos testes de resistência.',1,{a:1}],
 ['Afortunado','Energia',0,'Role de novo um resultado 1, em dados que não sejam d20.',0],['Causalidade Fortuita','Energia',0,'Em investigações, a DT para achar a primeira pista cai 5.',0],['Campo Protetor','Energia',1,'Ao esquivar, 5 a mais na Defesa.',1],['Golpe de Sorte','Energia',0,'1 a mais na margem de ameaça de todos os ataques.',1,{a:1}],['Manipular Entropia','Energia',2,'Alguém por perto rola de novo um dado de um teste.',1],
 ['Encarar a Morte','Morte',0,'Em combate, seu limite de PE por turno sobe 1.',0,{a:1}],['Potencial Aprimorado','Morte',0,'1 PE a mais por NEX.',0,{a:1}],['Potencial Reaproveitado','Morte',0,'Uma vez por rodada, ao passar numa resistência, ganhe 2 PE temporários.',0],['Escapar da Morte','Morte',0,'Uma vez por cena, em vez de cair, você fica com 1 PV.',1,{a:1}],['Surto Temporal','Morte',3,'Uma vez por cena, uma ação padrão a mais.',2,{ac:1}],
 ['Arma de Sangue','Sangue',2,'Uma lâmina de sangue sai do seu braço: 1d6, corpo a corpo.',0,{a:1}],['Sangue de Ferro','Sangue',0,'2 PV a mais por NEX.',0,{a:1}],['Sangue Vivo','Sangue',0,'Machucado, você recupera 2 PV por turno, até a metade da vida.',1],['Anatomia Insana','Sangue',0,'Metade dos críticos contra você não multiplica.',2],['Sangue Fervente','Sangue',0,'Machucado, você ganha 1 em Agilidade ou Força.',2]];
const EL4=['Sangue','Morte','Conhecimento','Energia'];
/* trilhas em 40, 65 e 99 */
const TR3={'Aniquilador':[['Técnica Secreta',2,'Com a arma favorita: atinge mais um alvo ao lado, ou aumenta o crítico em 1.'],['Técnica Sublime',2,'A Técnica Secreta também aumenta a margem em 2, ou ignora 5 de resistência.'],['Máquina de Matar',0,'A arma favorita ganha 2 de margem e um dado de dano.']],
'Comandante de Campo':[['Estrategista',1,'Ação padrão, 1 PE por aliado: cada um ganha um movimento a mais no próximo turno.'],['Brecha na Guarda',2,'Reação: quando um aliado fere um inimigo por perto, você ou outro aliado ataca de novo.'],['Oficial Comandante',5,'Ação padrão: cada aliado por perto ganha uma ação padrão no próximo turno.']],
'Guerreiro':[['Revidar',2,'Bloqueou? Ataque de volta quem bateu.'],['Força Opressora',1,'Acertou de perto? Derrube ou empurre sem gastar ação.'],['Potência Máxima',0,'Seu ataque especial vale o dobro com armas corpo a corpo.',{a:1}]],
'Operações Especiais':[['Ataque Extra',2,'Uma vez por rodada, ataque de novo.',{ac:1}],['Surto de Adrenalina',5,'Uma vez por rodada, uma ação a mais.',{ac:1}],['Sempre Alerta',0,'Uma ação padrão a mais no começo de cada combate.']],
'Tropa de Choque':[['Cai Dentro',1,'Reação: um inimigo por perto ataca você no lugar do seu aliado, se falhar em Vontade.'],['Duro de Matar',2,'Reação: metade do dano de um golpe. O paranormal, só a partir de NEX 85%.'],['Inquebrável',0,'Machucado, você tem 5 a mais na Defesa e resiste a 5 de dano.',{a:1}]],
'Atirador de Elite':[['Disparo Letal',1,'Ao mirar, 2 a mais na margem do próximo tiro.'],['Disparo Impactante',2,'O tiro derruba, desarma ou empurra em vez de ferir.'],['Atirar para Matar',0,'Crítico com arma de fogo causa o dano máximo.',{a:1}]],
'Infiltrador':[['Gatuno',0,'5 a mais em Atletismo e Crime. O Ataque Furtivo passa a 2d6.',{a:1}],['Assassinar',3,'Analise um alvo: seu próximo Ataque Furtivo causa o dobro de dados. Os dados passam a 3d6.'],['Sombra Fugaz',3,'Suma de vista mesmo depois de atacar. O Ataque Furtivo passa a 4d6.']],
'Médico de Campo':[['Equipe de Trauma',2,'Ação padrão: tire uma condição ruim de alguém ao lado. O Paramédico passa a 3d10.'],['Resgate',0,'Chegue de graça a quem caiu por perto, e os dois ganham 5 na Defesa. O Paramédico passa a 4d10.'],['Reanimação',10,'Uma vez por cena, traga de volta quem acabou de morrer. O Paramédico passa a 5d10.']],
'Negociador':[['Discurso Motivador',4,'Você e quem está por perto rolam um dado a mais em perícias até o fim da cena.'],['Eu Conheço um Cara',0,'Uma vez por missão, peça um favor para a sua rede de contatos.'],['Truque de Mestre',5,'Copie uma habilidade que um aliado usou nesta cena.']],
'Técnico':[['Remendão',1,'Conserte um equipamento até o fim da cena.'],['Improvisar',2,'Monte um equipamento com o que tiver por perto. 2 PE a mais por categoria.'],['Preparado para Tudo',3,'Você lembra que trouxe o item. 3 PE por categoria.']],
'Conduíte':[['Acelerar Ritual',4,'Uma vez por rodada, conjure sem gastar ação.',{ac:1}],['Anular Ritual',0,'Gaste o mesmo que o ritual custou e vença em Ocultismo para cancelar.'],['Canalizar o Medo',0,'Você aprende o ritual Canalizar o Medo.',{rit:1}]],
'Flagelador':[['Abraçar a Dor',2,'Reação: metade do dano de um golpe que não seja paranormal.'],['Absorver Agonia',0,'Derrubou alguém com um ritual? Ganhe PE temporários iguais ao círculo.'],['Medo Tangível',0,'Você aprende o ritual Medo Tangível.',{rit:1}]],
'Graduado':[['Grimório Ritualístico',0,'Um grimório guarda rituais a mais. Usar um deles pede uma ação completa para folhear.'],['Rituais Eficientes',0,'A DT dos seus rituais sobe 5.',{a:1}],['Conhecendo o Medo',0,'Você aprende o ritual Conhecendo o Medo.',{rit:1}]],
'Intuitivo':[['Presença Poderosa',0,'Sua Presença soma no limite de PE por turno, só para rituais.',{a:1}],['Inabalável',0,'Você resiste a 10 de dano mental e paranormal.',{a:1}],['Presença do Medo',0,'Você aprende o ritual Presença do Medo.',{rit:1}]],
'Lâmina Paranormal':[['Gladiador Paranormal',0,'Cada acerto corpo a corpo rende 2 PE temporários.'],['Conjuração Marcial',2,'Depois de conjurar, ataque corpo a corpo sem gastar ação.',{ac:1}],['Lâmina do Medo',0,'Você aprende o ritual Lâmina do Medo.',{rit:1}]]};
const NEXS=[...Array(19)].map((_,i)=>(i+1)*5).concat(99),nexMais=n=>NEXS.find(q=>q>num(n))||99,nexMenos=n=>[...NEXS].reverse().find(q=>q<num(n))||5;
const circ=n=>n>=85?4:n>=55?3:n>=25?2:1,pegaRit=n=>{const r=RIT.find(q=>q.n===n);return r&&JSON.parse(JSON.stringify(r))},jaSabe=(c,n)=>(c.rit||[]).some(r=>r.n===n),temEl=(c,el)=>(c.hab||[]).filter(h=>h.pe===el).length;
const defP=(c,n)=>PODERES[c.classe]?.find(p=>p[0]===n);
/* por que não dá para pegar: vazio quando pode */
function preP(c,p,n){const o=p[3]||{},ja=(c.hab||[]).find(h=>h.n===p[0]);if(ja&&!o.mais)return'Você já tem.';for(const a in o.at||{})if(num(c.at[a])<o.at[a])return`Precisa de ${ATR[a]} ${o.at[a]}.`;
  if(o.nex&&n<o.nex)return`A partir de NEX ${o.nex}%.`;if(o.pod&&!temP(c,o.pod))return`Precisa de ${o.pod}.`;if(o.per){const t=q=>num(c.per[q]?.t)>0;if(o.per.includes('|')?!o.per.split('|').some(t):!o.per.split('&').every(t))return`Precisa de treino em ${o.per.replace('|',' ou ').replace('&',' e ')}.`}return''}
function preX(c,p,n){const ja=(c.hab||[]).find(h=>h.n===p[0]);if(ja&&!p[5]?.mais&&!(p[1]&&c.afin===p[1]&&!ja.af))return'Você já tem.';return temEl(c,p[1])<p[4]?`Precisa de ${p[4]} ${p[4]===1?'poder':'poderes'} de ${p[1]}.`:''}
const grauOk=(c,q,n)=>{const t=num(c.per[q]?.t);return t===0||t===5&&n>=35||t===10&&n>=70},GRAU={0:'Destreinado',5:'Treinado',10:'Veterano',15:'Expert'};
const sobePer=(c,q)=>{(c.per[q]??={t:0,o:0}).t=num(c.per[q].t)+5};
const hab_=(c,n,pe,d,a,x={})=>c.hab.push({n,c:pe||0,d:d+(a?' A ficha já conta isso.':''),...x});

/* ---------- aplicar uma escolha: devolve o que falta ou '' ---------- */
function poePoder(c,p,n,o){const no=preP(c,p,n),x=p[3]||{};if(no)return no;o??={};
  if(x.esc==='per'){const L=[...new Set(Array.isArray(o.per)?o.per:[])].filter(q=>PER.some(p=>p[0]===q)&&grauOk(c,q,n));if(L.length!==2)return'Escolha duas perícias.';L.forEach(q=>sobePer(c,q));hab_(c,p[0],0,`${L.join(' e ')} subiram um grau.`,1);return''}
  if(x.esc==='pp'){const q=PARA.find(q=>q[0]===o.pp?.n);if(!q)return'Escolha o poder paranormal.';const e=poePara(c,q,n,o.pp);if(e)return e;c.asan=num(c.asan)-(CLS[c.classe]?.sn||3);return''}
  if(x.esc==='el'||x.esc==='elm'){if(!EL4.includes(o.q))return'Escolha o elemento.';if((c.hab||[]).some(h=>h.n===p[0]&&h.q===o.q))return'Você já tem esse elemento.';if(x.esc==='elm'&&!c.hab.some(h=>h.n==='Especialista em Elemento'&&h.q===o.q))return'Precisa ser o elemento em que você é especialista.'}
  if(x.esc==='rit'&&!jaSabe(c,o.q))return'Escolha um dos seus rituais.';hab_(c,p[0],p[1],p[2],x.a,x.esc?{q:o.q}:{});if(x.ac)c.hab.at(-1).ac=1;ajusta(c,n);return''}
function poePara(c,p,n,o){const no=preX(c,p,n),x=p[5]||{};if(no)return no;const ja=c.hab.find(h=>h.n===p[0]);let el=p[1];
  if(x.esc==='nrit'){const r=pegaRit(o.rit);if(!r||r.so||r.ci>(n>=75?3:n>=45?2:1)||jaSabe(c,r.n))return'Escolha o ritual.';(c.rit??=[]).push(r);el=r.el}
  if(x.esc==='el'){if(!EL4.includes(o.q))return'Escolha o elemento.';if(c.hab.some(h=>h.n===p[0]&&h.q===o.q))return'Você já resiste a esse elemento.';el=o.q}
  if(x.esc==='ext'){const cl=Object.keys(PODERES).find(k=>k!==c.classe&&PODERES[k].some(q=>q[0]===o.ext?.n)),q=cl&&PODERES[cl].find(q=>q[0]===o.ext.n);if(!q||PD_COM.includes(q))return'Escolha o poder da outra classe.';const e=poePoder(c,q,n,o.ext);if(e)return e}
  if(ja&&!x.mais){ja.af=1;ja.d+=' Com afinidade, o efeito é maior.'}else hab_(c,p[0],p[2],p[3],x.a,{pe:el,...(x.esc==='el'?{q:o.q}:x.esc==='nrit'?{q:o.rit}:{})});if(x.ac)c.hab.at(-1).ac=1;
  if(p[0]==='Arma de Sangue'&&!ja)c.atk.push({n:'Arma de Sangue',p:'Luta',d:'1d6'+(num(c.at.FOR)?'+'+num(c.at.FOR):''),m:20,x:2,r:1,tp:'Sangue'});if(n>=50&&c.afi&&!c.afin){c.afin=c.afi;hab_(c,'Afinidade com '+c.afin,0,`Rituais de ${c.afin} não pedem componentes, e você tem dois dados a mais para resistir a ${c.afin}.`,1)}return''}
function poeTrilha(c,t,vs){const T=TRI[t];if(!T)return;hab_(c,T[0],T[3]?0:T[1],T[2],T[3],vs?{vs:1}:{});if(!vs)c.trilha=t;const F=num(c.at.FOR);if(t==='Operações Especiais')(c.per.Iniciativa??={t:0,o:0}).o=num(c.per.Iniciativa?.o)+5;if(t==='Guerreiro')for(const a of c.atk)if(!a.t&&a.p==='Luta')a.m=(num(a.m)||20)-2;if(t==='Atirador de Elite'&&num(c.at.INT))for(const a of c.atk)if(/fuzil/i.test(a.n))a.d+='+'+num(c.at.INT);
  if(t==='Médico de Campo')c.atk.push({n:'Paramédico',t:'cura',d:'2d10',r:1,pe:2});if(t==='Lâmina Paranormal'&&!jaSabe(c,'Amaldiçoar Arma'))(c.rit??=[]).push(pegaRit('Amaldiçoar Arma'))}
/* o que cresce sozinho com o NEX */
function ajusta(c,n){if(temP(c,'Artista Marcial'))for(const a of c.atk)if(a.n==='Pancada')a.d=a.d.replace(/^1d\d+/,n>=70?'1d10':n>=35?'1d8':'1d6');const k=n>=99?5:n>=65?4:n>=40?3:2;if(eTri(c,'Médico de Campo'))for(const a of c.atk)if(a.n==='Paramédico'){a.d=k+'d10';a.pe=k}
  const E=c.hab.find(h=>h.n==='Ataque especial'),e=[[85,5,20],[55,4,15],[25,3,10],[0,2,5]].find(e=>n>=e[0]);if(E){E.c=e[1];E.d=`Ao rolar um ataque, gaste ${e[1]} PE para somar ${e[2]} no teste ou no dano. A opção aparece junto do dado.`}const P=c.hab.find(h=>h.n==='Perito');if(P){const [q,d]=peritoN({nex:n});P.c=q;P.d=`${c.prt?.length?`Em ${c.prt.join(' e ')}, gaste`:'Gaste'} ${q} PE para somar 1d${d} ao teste. A opção aparece junto do dado.`}
  const O=c.hab.find(h=>h.n==='Escolhido pelo Outro Lado');if(O)O.d=`Você conjura rituais até o ${circ(n)}º círculo.`+(n<85?` O próximo chega em NEX ${n<25?25:n<55?55:85}%.`:'')}
function autoN(c,n){ajusta(c,n);const i=[40,65,99].indexOf(n),T=i>=0&&TR3[c.trilha]?.[i];if(T&&!temP(c,T[0])){hab_(c,T[0],T[1],T[2],T[3]?.a);if(T[3]?.ac)c.hab.at(-1).ac=1;if(T[3]?.rit&&!jaSabe(c,T[0]))(c.rit??=[]).push(pegaRit(T[0]))}
  if(c.classe==='Especialista'&&(n===40||n===75))hab_(c,n===40?'Engenhosidade':'Engenhosidade maior',n===40?4:6,`Use uma perícia como se fosse ${n===40?'veterano':'expert'}, somando ${n===40?10:15}.`);if(n===50&&c.classe&&!temP(c,'Versatilidade')){}}
/* os passos de cada NEX ganho; so=1 é um nível de criação que só devia o poder */
const passosN=(c,n,so)=>[...(so?[]:n===50?['afi']:[]),...(!so&&[20,50,80,95].includes(n)?['at']:[]),...(!so&&n===10&&!c.trilha?['tri']:[]),...([15,30,45,60,75,90].includes(n)?['pod']:[]),...(!so&&n===50?['vs']:[]),...(!so&&[35,70].includes(n)?['grau']:[]),...(!so&&c.classe==='Ocultista'?['rit']:[])];
const passosS=c=>(c.sobe||[]).flatMap(s=>{const [n,so]=[].concat(s);return[...(so?[]:[{n,k:'auto'}]),...passosN(c,n,so).map(k=>({n,k}))]});
const qGrau=c=>Math.min(({Combatente:2,Especialista:5,Ocultista:3}[c.classe]||2)+num(c.at.INT),PER.filter(p=>[5,10].includes(num(c.per[p[0]]?.t))).length);
/* rituais daquele NEX: [quantos, até que círculo] */
const qRitN=(c,n)=>{const g=eTri(c,'Graduado');return 1+(g&&n===10?1:0)+(g&&[25,55,85].includes(n)?n>40?2:1:0)+(g&&n===40?num(c.at.INT):0)};
function fazPasso(c,{n,k},o){c.hab??=[];c.atk??=[];c.per??={};if(k==='auto'){autoN(c,n);return''}
  if(k==='at'){if(!ATR[o])return'Escolha um atributo.';if(num(c.at[o])>4)return'Esse já está no máximo.';const a=calc(c);c.at[o]=num(c.at[o])+1;soma(c,a);if(o==='FOR'||o==='AGI')danoAt(c,o);return''}
  if(k==='tri'){if(!CLASSES[c.classe]?.tr.includes(o))return'Escolha uma trilha.';if(o==='Médico de Campo'&&!num(c.per.Medicina?.t))return'Médico de Campo precisa de treino em Medicina.';const a=calc(c);poeTrilha(c,o);soma(c,a);return''}
  if(k==='pod'){const p=defP(c,o?.n);if(!p)return'Escolha um poder.';const a=calc(c),e=poePoder(c,p,n,o);if(!e)soma(c,a);return e}
  if(k==='afi'){if(!EL4.includes(o))return'Escolha o elemento.';c.afi=o;return''}
  if(k==='vs'){if(o?.tri){if(!CLASSES[c.classe]?.tr.includes(o.tri)||o.tri===c.trilha)return'Escolha outra trilha.';const a=calc(c);poeTrilha(c,o.tri,1);soma(c,a);return''}return fazPasso(c,{n,k:'pod'},o)}
  if(k==='grau'){const q=qGrau(c),L=[...new Set(Array.isArray(o)?o:[])].filter(p=>[5,10].includes(num(c.per[p]?.t)));if(L.length!==q)return`Escolha ${q} ${q===1?'perícia':'perícias'}.`;L.forEach(p=>sobePer(c,p));return''}
  if(k==='rit'){const q=qRitN(c,n),L=[...new Set(Array.isArray(o)?o:[])].map(pegaRit).filter(r=>r&&!r.so&&r.ci<=circ(n)&&!jaSabe(c,r.n));if(L.length!==q)return`Escolha ${q} ${q===1?'ritual':'rituais'}.`;(c.rit??=[]).push(...L);return''}return'?'}
/* o dano das armas acompanha o atributo */
function danoAt(c,o){for(const a of c.atk||[]){if(a.t)continue;const W=dArma(a),f=num(c.at.FOR),g=num(c.at.AGI);if(!((a.p==='Luta'&&(o==='FOR'?W.z!=='a'||f>g:W.z==='a'&&g>f))||W.z==='f'&&o==='FOR'))continue;const m=/^(.*?)(?:\+(\d+))?$/.exec(a.d);if(/^\d+d\d+$/.test(m[1]))a.d=m[1]+'+'+(num(m[2])+1)}}
/* máximo que sobe leva o valor atual junto */
function soma(c,a){const b=calc(c);for(const k of ['pv','san','pe'])c[k]=k==='pv'&&num(c.pv)<=0?0:Math.max(0,Math.min(b[k],num(c[k])+Math.max(0,b[k]-a[k])))}

/* ---------- na mesa ---------- */
OPS.nexS=({c,d},de)=>{if(de)return;const k=ch(c);if(!k?.pc||S.best.includes(k))return;if(d<0){const u=[].concat(k.sobe?.at(-1)||0);if(u[0]!==num(k.nex)||u[1])return dizer('Esse nível já foi configurado. Use o desfazer, ou edite a ficha.',3400);mut(()=>{k.sobe.pop();k.nex=nexMenos(k.nex);const m=calc(k);for(const q of ['pv','san','pe'])k[q]=Math.min(m[q],num(k[q]))});return ui()}
  if(num(k.nex)>=99)return;const n=nexMais(k.nex);mut(()=>{const a=calc(k);k.nex=n;(k.sobe??=[]).push(n);soma(k,a)});const t=tk(c);if(t){flu(t,`NEX ${n}%`,'#e8c27a');girou=true}sonoro('rMedo',t,{v:.5});reg_(`${k.nome} chegou a NEX ${n}%`);avisa(`${k.nome} agora tem NEX ${n}%.`,2600);ui()};
OPS.nexG=(a,de)=>{if(de)return;const L=S.chars.filter(c=>c.pc&&num(c.nex)<99);if(!L.length)return;mut(()=>{for(const k of L){const a=calc(k);k.nex=nexMais(k.nex);(k.sobe??=[]).push(k.nex);soma(k,a)}});sonoro('rMedo',null,{v:.5});reg_('O grupo subiu de NEX');avisa('O grupo todo subiu de NEX.',2600);ui()};
OPS.evolui=({c,e},de)=>{const k=ch(c);if(!k?.pc||!k.sobe?.length||!Array.isArray(e))return;const P=passosS(k).filter(p=>p.k!=='auto');if(e.length>P.length)return;const n=JSON.parse(JSON.stringify(k));let i=0;try{for(const p of passosS(k)){const x=fazPasso(n,p,p.k==='auto'?0:e[i++]);if(x)return recusa(x,4000)}}catch(er){console.error(er);return recusa('Não consegui aplicar essas escolhas.',4000)}delete n.sobe;mut(()=>{for(const q in k)delete k[q];Object.assign(k,n)});reg_(`${k.nome} escolheu o que ganhou`,`NEX ${k.nex}%`);if(de)dizer(`${esc(k.nome)} terminou de subir de NEX.`,2600);ui()};
DA_FICHA.push('evolui');

/* ---------- a tela de quem subiu ---------- */
let sb=null,sbV={};
{const e=document.createElement('div');e.id='sobe';e.hidden=true;e.setAttribute('role','dialog');e.setAttribute('aria-label','Subir de NEX');$('cria').after(e);const b=document.createElement('button');b.id='nv';b.hidden=true;b.dataset.nvAbre='1';$('cria').after(b)}
const NOMEP={at:'Atributo',tri:'Trilha',pod:'Poder',afi:'Elemento',vs:'Versatilidade',grau:'Treinamento',rit:'Rituais'};
function abreSobe(id){const c=ch(id);if(!c?.sobe?.length||!meu(c))return;const as=c.sobe.join();if(!sb||sb.c!==id||sb.as!==as)sb={c:id,as,i:0,e:[],f:''};$('sobe').hidden=false;telaSobe(1)}
/* a ficha como estava antes do passo i, já com as escolhas anteriores */
function antes(i){const c=JSON.parse(JSON.stringify(ch(sb.c)));c.cond=[];let j=0;for(const p of passosS(c)){if(p.k==='auto'){if(j<=i)fazPasso(c,p);continue}if(j>=i)break;const x=fazPasso(c,p,sb.e[j]);if(x)return{c,erro:j};j++}return{c}}
const passosJ=()=>passosS(ch(sb.c)).filter(p=>p.k!=='auto'),erroS=i=>{const {c,erro}=antes(i);if(erro!==undefined)return'Volte: falta escolher algo antes.';const x=JSON.parse(JSON.stringify(c));return fazPasso(x,passosJ()[i],sb.e[i])};
const sx=(k,v,on,h,cl='',no='')=>`<button class="cx ${cl}" data-s="${k}" data-v="${esc(v)}" aria-pressed="${!!on}" ${no&&!on?'disabled':''}>${h}</button>`;
const ritS=(r,k,on,no)=>sx(k,r.n,on,`<b style="color:${ELE[r.el]}">${r.n}</b><span>${r.el}, ${r.ci}º círculo, ${[1,3,6,10][r.ci-1]} PE</span><span>${r.ds}</span>${r.d?`<span>${r.d}${r.vz?' vezes '+r.vz:''} de ${r.t==='cura'?'cura':'dano'}${r.res?`, ${r.res}`:''}</span>`:''}`,'or',no);
const eleS=(k,v,L=EL4)=>`<div class="ors">${L.map(e=>sx(k,e,v===e,`<b style="color:${ELE[e]}">${e}</b><span>${{Sangue:'Sentimento, dor e violência.',Morte:'Tempo, espirais e lodo.',Conhecimento:'Consciência, sigilos e segredos.',Energia:'Caos, mudança e transformação.'}[e]}</span>`,'or')).join('')}</div>`;
const perS=(c,k,L,q,ok)=>`<p class="conta ${L.length===q?'ok':''}"><b>${q-L.length}</b> para escolher</p><div class="prs">${PER.filter(p=>ok(p[0])).map(([p,a])=>{const t=num(c.per[p]?.t);return sx(k,p,L.includes(p),`<b>${p}</b><span>${GRAU[t]} para ${GRAU[t+5].toLowerCase()}</span>`,'',L.length>=q?'x':'').replace('class="cx "','')}).join('')}</div>`;
function podS(c,n,o,k,L,fora){const p=L.find(p=>p[0]===o?.n),x=p?.[3]?.esc;return`<div class="ors">${L.filter(p=>!fora||!PD_COM.includes(p)).map(p=>{const no=preP(c,p,n);return sx(k+'.n',p[0],o?.n===p[0],`<b>${p[0]}</b><span>${p[2]}</span>${p[1]?`<span>${p[1]} PE</span>`:''}${no?`<span class="av">${no}</span>`:''}`,'or',no)}).join('')}</div>`+(!x?'':`<h3 id="mais">${p[0]}</h3>`+(x==='per'?perS(c,k+'.per',o.per||[],2,q=>grauOk(c,q,n)):x==='el'?eleS(k+'.q',o.q):x==='elm'?eleS(k+'.q',o.q,EL4.filter(e=>c.hab.some(h=>h.n==='Especialista em Elemento'&&h.q===e))):x==='rit'?`<div class="ors">${(c.rit||[]).map(r=>ritS(r,k+'.q',o.q===r.n)).join('')}</div>`:x==='pp'?ppS(c,n,o.pp,k+'.pp'):''))}
function ppS(c,n,o,k){const p=PARA.find(p=>p[0]===o?.n),x=p?.[5]?.esc,ci=n>=75?3:n>=45?2:1;return`<p class="aj">Você não ganha os ${CLS[c.classe]?.sn||3} de sanidade deste NEX.</p><div class="ors">${PARA.map(p=>{const no=preX(c,p,n);return sx(k+'.n',p[0],o?.n===p[0],`<b style="color:${ELE[p[1]]||'#fff'}">${p[0]}</b>${p[1]?`<span>${p[1]}</span>`:''}<span>${p[3]}</span>${p[2]?`<span>${p[2]} PE</span>`:''}${no?`<span class="av">${no}</span>`:''}`,'or',no)}).join('')}</div>`+(!x?'':`<h3 id="mais">${p[0]}</h3>`+(x==='el'?eleS(k+'.q',o.q):x==='nrit'?`<div class="ors">${RIT.filter(r=>!r.so&&r.ci<=ci&&!jaSabe(c,r.n)).sort((a,b)=>b.ci-a.ci).map(r=>ritS(r,k+'.rit',o.rit===r.n)).join('')}</div>`:x==='ext'?podS(c,n,o.ext,k+'.ext',Object.keys(PODERES).filter(q=>q!==c.classe).flatMap(q=>PODERES[q]).filter((p,i,L)=>!PD_COM.includes(p)&&L.findIndex(q=>q[0]===p[0])===i),1):''))}
const TELAN={
 at:(c,n,o)=>`<h2>Atributo</h2><p class="aj">Um atributo sobe 1. O máximo é 5.</p><div class="ors">${Object.keys(ATR).map(a=>sx('',a,o===a,`<b>${ATR[a]}</b><span>De ${num(c.at[a])} para ${num(c.at[a])+1}</span><span>${ATD[a]}</span>`,'or',num(c.at[a])>4?'x':'')).join('')}</div>`,
 tri:(c,n,o)=>`<h2>Trilha</h2><p class="aj">É o seu jeito de ser ${c.classe.toLowerCase()}. Ela dá uma habilidade agora e outras em NEX 40%, 65% e 99%.</p><div class="ors">${CLASSES[c.classe].tr.map(t=>{const no=t==='Médico de Campo'&&!num(c.per.Medicina?.t)?'Precisa de treino em Medicina.':'';return sx('',t,o===t,`<b>${t}</b><span><b>${TRI[t][0]}</b>. ${TRI[t][2]}</span><span>Depois: ${TR3[t].map(q=>q[0]).join(', ')}.</span>${no?`<span class="av">${no}</span>`:''}`,'or',no)}).join('')}</div>`,
 pod:(c,n,o)=>`<h2>Poder de ${c.classe.toLowerCase()}</h2><p class="aj">Escolha um.</p>`+podS(c,n,o,'',PODERES[c.classe]),
 afi:(c,n,o)=>`<h2>Seu elemento</h2><p class="aj">Em NEX 50% você se liga a um elemento. A afinidade chega na primeira vez que transcender depois disso.</p>`+eleS('',o),
 vs:(c,n,o)=>`<h2>Versatilidade</h2><p class="aj">Pegue a primeira habilidade de outra trilha, ou mais um poder da sua classe.</p><h3>De outra trilha</h3><div class="ors">${CLASSES[c.classe].tr.filter(t=>t!==c.trilha).map(t=>sx('.tri',t,o?.tri===t,`<b>${TRI[t][0]}</b><span>${t}</span><span>${TRI[t][2]}</span>`,'or')).join('')}</div><h3>Da sua classe</h3>`+podS(c,n,o,'',PODERES[c.classe]),
 grau:(c,n,o)=>`<h2>Grau de treinamento</h2><p class="aj">Perícias que você já treinou sobem um grau. Cada grau soma mais 5.</p>`+perS(c,'',o||[],qGrau(c),p=>[5,10].includes(num(c.per[p]?.t))),
 rit:(c,n,o)=>{const q=qRitN(c,n),L=o||[],R=RIT.filter(r=>!r.so&&r.ci<=circ(n)&&!jaSabe(c,r.n)),f=sb.f?R.filter(r=>r.el===sb.f):R;return`<h2>${q>1?'Rituais novos':'Ritual novo'}</h2><p class="aj">Você já conjura até o ${circ(n)}º círculo.</p><p class="conta ${L.length===q?'ok':''}"><b>${q-L.length}</b> para escolher</p><div class="sub" role="group" aria-label="Elemento">${['',...EL4,'Medo'].map(e=>`<button data-s="filtro" data-v="${e}" aria-pressed="${sb.f===e}">${e||'Todos'}</button>`).join('')}</div>${[4,3,2,1].map(ci=>{const G=f.filter(r=>r.ci===ci);return G.length?`<h3>${ci}º círculo</h3><div class="ors">${G.map(r=>ritS(r,'',L.includes(r.n),L.length>=q?'x':'')).join('')}</div>`:''}).join('')}`}};
/* a primeira tela: o que veio sozinho */
function telaGanho(c){const F=antes(0).c,m=calc(c),N=(c.sobe||[]).map(s=>[].concat(s)).filter(s=>!s[1]).map(s=>s[0]),n0=N.length?nexMenos(N[0]):num(c.nex),a=calc({...JSON.parse(JSON.stringify(c)),nex:n0}),x=JSON.parse(JSON.stringify(c)),n1=x.hab.length;for(const n of N)autoN(x,n);const G=x.hab.slice(n1).map(h=>[h.n,h.d]);
  if(c.classe==='Combatente'&&N.some(n=>[25,55,85].includes(n)))G.unshift(['Ataque especial',x.hab.find(h=>h.n==='Ataque especial')?.d||'Ficou mais forte.']);if(c.classe==='Especialista'&&N.some(n=>[25,55,85].includes(n)))G.unshift(['Perito',x.hab.find(h=>h.n==='Perito')?.d||'Ficou mais forte.']);if(c.classe==='Ocultista'&&N.some(n=>[25,55,85].includes(n)))G.unshift([`${circ(num(c.nex))}º círculo`,'Você agora alcança rituais mais fortes.']);
  const P=passosJ();return`<h2>${N.length?`Você chegou a NEX ${num(c.nex)}%`:'Falta escolher seu poder'}</h2>${N.length?`<div class="gan">${[['pv','PV'],['san','Sanidade'],['pe','PE'],['lim','PE por turno'],['dt','DT dos rituais']].filter(([k])=>k!=='dt'||c.rit?.length).map(([k,t])=>`<p><span>${t}</span><b>${a[k]}</b><i aria-hidden="true"></i><b>${m[k]}</b></p>`).join('')}</div>`:''}${G.length?`<h3>Veio junto</h3>${G.map(([t,d])=>`<div class="it"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}`:''}<h3>${P.length?'Agora você escolhe':'Nada para escolher desta vez'}</h3>${P.length?`<p class="aj">${juntaN(P.map(p=>NOMEP[p.k].toLowerCase()+(N.length>1?` de NEX ${p.n}%`:'')))}.</p>`:''}`}
function telaSobe(topo){const e=$('sobe'),c=sb&&ch(sb.c);if(!c?.sobe?.length){sb=null;e.hidden=true;return}const P=passosJ(),T=P.length+1,y=e.querySelector('.miolo')?.scrollTop||0;sb.i=Math.min(sb.i,P.length);const i=sb.i,p=P[i-1],ant=i?antes(i-1):{c},ok=j=>!erroS(j),f=i?erroS(i-1):'',fimS=i===P.length,tudo=P.every((_,j)=>ok(j)),pr=antes(P.length).c,m=calc(pr);
  e.innerHTML=`<header><nav aria-label="Passos">${[['Ganhou',0],...P.map((q,j)=>[NOMEP[q.k]+(c.sobe.length>1?` ${q.n}%`:''),j+1])].map(([t,j])=>`<button data-s="vai" data-v="${j}" ${j===i?'aria-current="step"':''} class="${j===0||ok(j-1)?'ok':''}"><i>${j+1}</i><span>${t}</span></button>`).join('')}</nav><button class="b t" data-s="sai">Depois</button></header>
 <div class="corpo"><aside><div class="pol">${busto(c,190,238)}<b>${esc(c.nome)}</b></div><p><b class="nmm">${esc(c.nome)}</b>${esc([pr.trilha,c.classe].filter(Boolean).join(', '))} <br>NEX ${num(c.nex)}%</p><div class="nums"><i style="--k:var(--pv)"><b>${m.pv}</b>PV</i><i style="--k:var(--san)"><b>${m.san}</b>SAN</i><i style="--k:var(--pe)"><b>${m.pe}</b>PE</i><i style="--k:#8d8576"><b>${m.def}</b>Defesa</i></div><div class="mat">${Object.keys(ATR).map(a=>`<span><b>${num(pr.at[a])}</b>${a}</span>`).join('')}</div></aside><main class="miolo">${!i?telaGanho(c):ant.erro!==undefined?`<h2>${NOMEP[p.k]}</h2><p class="aj">Escolha primeiro o passo anterior.</p>`:TELAN[p.k](ant.c,p.n,sb.e[i-1])}</main></div>
 <footer><button class="b" data-s="volta" ${i?'':'disabled'}>Voltar</button><p class="${sb.av&&f?'av':''}" role="status">${esc(f==='?'?'':f)}</p>${fimS?`<button class="b r g" data-s="pronto" ${tudo?'':'disabled'}>Pronto</button>`:`<button class="b r g ${f?'falta':''}" data-s="segue">Continuar</button>`}</footer>`;sb.av=0;retratos(e);const q=e.querySelector('.miolo');q.scrollTop=topo?0:y;const at=e.querySelector('nav [aria-current]');if(at)at.parentNode.scrollLeft=at.offsetLeft-at.parentNode.clientWidth/2+at.offsetWidth/2}
/* k é o caminho dentro da escolha: '.pp.q' muda e.pp.q; vazio troca a escolha inteira */
function marcaS(k,v){const j=sb.i-1,P=passosJ()[j],lista=(L,mx)=>L.includes(v)?L.filter(q=>q!==v):L.length<mx?[...L,v]:L;if(!P)return;if(!k){if(P.k==='grau'||P.k==='rit'){const c=antes(j).c;sb.e[j]=lista(sb.e[j]||[],P.k==='grau'?qGrau(c):qRitN(c,P.n))}else sb.e[j]=v}
  else{const w=k.split('.').slice(1),u=w.pop();if(u==='tri'){sb.e[j]={tri:v}}else{let o=sb.e[j]&&!sb.e[j].tri?sb.e[j]:sb.e[j]={};for(const q of w)o=o[q]??={};if(u==='per')o.per=lista(o.per||[],2);else if(u==='n'){for(const q in o)delete o[q];o.n=v}else o[u]=v}}}
$('sobe').addEventListener('click',ev=>{const b=ev.target.closest('[data-s]');if(!b||!sb)return;const k=b.dataset.s,v=b.dataset.v,P=passosJ();if(k==='sai'){$('sobe').hidden=true;return pilula()}if(k==='vai'){sb.i=+v;return telaSobe(1)}if(k==='volta'){sb.i--;return telaSobe(1)}if(k==='filtro'){sb.f=v;return telaSobe()}
  if(k==='segue'){if(sb.i&&erroS(sb.i-1)){sb.av=1;return telaSobe()}sb.i++;return telaSobe(1)}if(k==='pronto'){if(!P.every((_,j)=>!erroS(j)))return telaSobe();const c=sb.c;agir('evolui',{c,e:sb.e.slice(0,P.length)});$('sobe').hidden=true;if(rede==='jogador')sbV[c]='x'+sb.as;sb=null;dizer('Pronto. Sua ficha já mudou.',2600);return pilula()}
  marcaS(k,v);telaSobe();if(/\.n$/.test(k)&&$('mais'))$('mais').scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})});
/* o botão que fica na tela até a pessoa escolher */
function pilula(){const e=$('nv'),c=rede==='jogador'?pronto&&minha():null,on=!!c?.sobe?.length&&$('sobe').hidden&&sbV[c.id]!=='x'+c.sobe.join();if(e.hidden!==!on)e.hidden=!on;if(on){const t=c.sobe.some(s=>!Array.isArray(s))?`Você subiu para NEX ${num(c.nex)}%`:'Falta escolher seu poder',h=`<b>${t}</b><span>${passosS(c).some(p=>p.k!=='auto')?'Escolher':'Ver'} o que ganhou</span>`;if(e._h!==h){e._h=h;e.innerHTML=h}const as=c.sobe.join();if(sbV[c.id]!==as){sbV[c.id]=as;AUD.toca('turno')}}if(sb&&!$('sobe').hidden&&(ch(sb.c)?.sobe||[]).join()!==sb.as)abreSobe(sb.c),ch(sb.c)?.sobe?.length||($('sobe').hidden=true)}
setInterval(pilula,600);
/* controles do mestre */
const nexC=c=>!c?.pc||rede==='jogador'?'':`<button class="b" data-nx="-1" data-c="${esc(c.id)}" aria-label="Voltar um NEX" ${[].concat(c.sobe?.at(-1)||0)[0]===num(c.nex)&&!Array.isArray(c.sobe?.at(-1))?'':'disabled'}>-</button><b>NEX ${num(c.nex)}%</b><button class="b" data-nx="1" data-c="${esc(c.id)}" aria-label="Subir o NEX de ${esc(c.nome)}" ${num(c.nex)>=99?'disabled':''}>+</button>`,
  faltaS=c=>!c?.sobe?.length?'':meu(c)&&(rede==='jogador'||!S.donos?.[c.id])?`<button class="b r" data-nv-abre="${esc(c.id)}">Escolher o que ganhou</button>`:`<span class="soft">Falta ${esc(S.donos?.[c.id]?quem(S.donos[c.id]):'escolher')} escolher o que ganhou.</span><button class="b t" data-nv-abre="${esc(c.id)}">Eu escolho</button>`;
document.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.nx)return agir('nexS',{c:d.c,d:+d.nx});if(d.nxg)return certo==='nxg'?(certo='',agir('nexG',{})):(certo='nxg',painel());if(d.nvAbre)return abreSobe(d.nvAbre==='1'?minha()?.id:d.nvAbre)});
