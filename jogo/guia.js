// ===== TUTORIAL GUIADO: a tela inteira fica cinza e só o botão da vez pode ser tocado. O limite de pílulas NÃO é citado aqui, de propósito =====
// o motor (o cinza, a moldura amarela e o balão) fica em tela.js; aqui ficam só as lições
// tier da lição de cada bancada: o maior que a pessoa já consegue criar (a Forja começa direto no T2)
const tL=b=>Math.max(0,Math.min(maior(),Math.floor(s.of[b].nv/5)));
const recDe=b=>RECEITA[b].map(r=>r[0]).filter(id=>sabe(id,tL(b))).sort((x,y)=>maxCria(y,tL(b))-maxCria(x,tL(b)))[0], recTut=b=>()=>{const r=(s.tut.r||{})[b];return r&&sabe(r,tL(b))?r:recDe(b)}, recAlq=recTut('alq'), recForja=recTut('forja');
// o prêmio dá os materiais de DUAS unidades da receita (uma de folga), e as lições seguintes apontam sempre para ela
const daKit=(b,id)=>{(s.tut.r||(s.tut.r={}))[b]=id;const t=tL(b);daMats(kit(id),t);daMats(kit(id),t)};
const liqDe=id=>id?Object.keys(receita(id)[4].liq||{}):[], tId=id=>tL(bancaDe(id)), pDest=id=>liqDe(id).filter(l=>temLiq(l,tId(id))+s.fila.filter(j=>j.liq&&j.id===l&&j.t===tId(id)).reduce((a,j)=>a+j.q,0)<receita(id)[4].liq[l]).map(l=>'dest:'+l+':'+tId(id)+':'), fezLiq=id=>!!id&&liqDe(id).every(l=>temLiq(l,tId(id))>=receita(id)[4].liq[l]);
// materiais para fazer a primeira receita conhecida, já contando o líquido ou a barra
const kit=id=>{if(!id)return {};const c=receita(id)[4],o={};for(const k in c)if(k==='liq')for(const l in c.liq)for(const m in LIQ[l][2])o[m]=(o[m]||0)+c.liq[l]*LIQ[l][2][m];else if(k==='nucleo')o['n_'+LINH[s.linh.id][1]]=c[k];else o[k]=(o[k]||0)+c[k];return o};
const daMats=(o,t=0)=>{for(const k in o)ganhaMat(k,t,o[k])};

const daFalta=c=>{for(const k of c.ks){const f=c[k]-tem(k,c.t);if(f>0)ganhaMat(k,c.t,f)}};
// presente dado uma vez só por lição, mesmo que o jogo feche no meio
const umaVez=(k,f)=>{const d=s.tut.dado||(s.tut.dado={});if(!d[k]){d[k]=1;f()}};
/* Passos. x: texto. a: ações, da mais funda à mais rasa; a mais funda que estiver na tela é a única que pode ser tocada
   (':' no fim aceita qualquer uma que comece assim, '=' no começo exige igual). Tocar na primeira conclui, ou então ok().
   sel: destaca uma parte da tela, sem botão. ja: pula se já foi feito. se: só existe se. ini: prepara. espera: nada a tocar por enquanto */
const T_=(x,a,o)=>({x,a:typeof a==='function'?a:[].concat(a),...o}), I_=(x,sel,o)=>({x,sel,...o});
const elL=()=>LINH[s.linh.id][1], nomeEl=e=>ELEM[e][0];
const sobeGrau=(k,aba,nome,bt,fala)=>{const f=()=>grT(k)>0||grI(k)>0,b=[aba,'t:heroi'];return[
 T_(`Abra <b>${nome}</b>.`,b),
 T_(()=>`${fala()} Os materiais são por minha conta: toque em <b>${bt}</b>.`,['tempera:'+k,...b],{ja:f,ini:()=>umaVez('grau'+k,()=>daFalta(custoTemp(k))),ok:f})]};
const temPilula=()=>Object.keys(PIL).some(k=>temPil(k,0)), tomou=()=>Object.keys(PIL).some(k=>pilEq(k)>0), temForjada=()=>[...s.bolsa,...s.dep,...Object.values(s.eq)].some(i=>i&&i.fj);
// o estudo que sobrou volta para a bolsa: o espaço precisa estar livre para a próxima lição
const soltaEstudo=()=>{for(const j of s.fila.filter(j=>j.est))cancela(j.k)};
const emObra=()=>s.fila.length>0, qtLiq=id=>U=>{const t=tId(id());for(const l of liqDe(id()))U.qn['l_'+l+'_'+t]=Math.max(1,receita(id())[4].liq[l]-temLiq(l,t))};
// aprender, preparar o líquido ou a barra e criar: igual nas três bancadas. As abas já se abrem sozinhas (vai), para a pessoa só tocar no que importa
const passosOficio=(b,rec,mats,feito,tx)=>{const n=['banca:'+b,'t:oficio'],id=()=>rec()||'', dado=()=>umaVez('kit'+b,()=>{if(id())daKit(b,id())}), vai=(U,of)=>{U.t='oficio';U.banca=b;U.of=of;U.ab[b+of+tL(b)]=true};return[
 T_('Toque em <b>Ofícios</b>.','t:oficio',{ja:feito,ini:U=>{U.banca=null}}),
 T_(tx.abre,n,{ja:feito}),
 T_('Estudar um material revela receitas, e a primeira é garantida. Toque em <b>Estudar</b>.',()=>['estuda:'+Object.keys(mats)[0]+':'+tL(b)+':','estuda:','of:exp',...n],{ini:U=>{soltaEstudo();umaVez('est'+b,()=>daMats(mats,tL(b)));U.qn={};U.alvo=null;vai(U,'exp');U.et=tL(b)},ja:()=>feito()||rec(),ok:()=>!!rec(),espera:emObra}),
 I_(()=>`Você descobriu: <b>${nomeRec(id())}</b>! A receita é sua para sempre. Ganhou também os materiais dela.`,null,{ja:feito,ini:()=>{soltaEstudo();dado()}}),
 T_(tx.liq,()=>[...pDest(id()),'of:liq',...n],{ini:U=>{dado();vai(U,'liq');qtLiq(id)(U)},se:()=>liqDe(id()).length>0&&b!=='form',ja:()=>feito()||fezLiq(id()),ok:()=>feito()||fezLiq(id()),espera:emObra}),
 T_(()=>`Agora toque na receita: <b>${nomeRec(id())}</b>.`,()=>['rec:'+id()+':'+tL(b),'of:criar',...n],{ja:feito,ini:U=>vai(U,'criar')}),
 T_(tx.criar,()=>['faz:','rec:'+id()+':'+tL(b),'of:criar',...n],{ja:feito,ok:feito,espera:emObra})]};
const guardaOk=()=>s.guard[0]>0, cidade=()=>CID[s.cid][0];
// lições do começo: SÓ o que precisa para jogar. O resto vira aviso amarelo (TOUR), um por vez, no estágio marcado em ABRE. casa: toda lição começa na tela inicial. g: prêmio em pedras
const LICOES=[
 {t:'Breakthrough',g:20,ps:[
  T_(()=>`Boas-vindas, <b>${s.nome||'Cultivador'}</b>! Seu Qi está cheio: toque no círculo de luz para ficar mais forte.`,'romper',{ini:()=>{if(s.n===0)s.qi=Math.max(s.qi,custoQi())},ja:()=>s.n>0||s.vidas.length>0,ok:()=>s.n>0}),
  I_('Este é o <b>Breakthrough</b>! O Qi enche sozinho, até com o jogo fechado.','.plc')]},
 {t:'Equipamentos',g:20,ps:[
  T_('Você ganhou 3 equipamentos. Abra a <b>Bolsa</b>.','t:bolsa',{ini:U=>{umaVez('peças',()=>{for(const p of ['espada','peito','pe']){const i=criaItem(p,0,0,elL());i.r=0;i.tr=0;s.bolsa.push(i)}});U.bs='equip';U.dep=U.desm=false;U.busca='';U.filtro='todos';U.sel=[]}}),
  T_('Toque em <b>Equipar melhores</b> para vestir tudo.',['melhores','bs:equip','t:bolsa'])]},
 {t:'Explorar',g:30,ps:[
  T_('Hora de sair! Toque em <b>Explorar</b>.','t:explorar'),
  T_('Entre na primeira região.',['reg:0','t:explorar']),
  T_('Um guardião protege cada local. Toque no primeiro.',['vergd:0:0','reg:0','t:explorar'],{ja:guardaOk}),
  T_('Toque em <b>Desafiar guardião</b>.',['guarda:0:0','vergd:0:0','reg:0','t:explorar'],{ja:guardaOk}),
  {x:'',luta:1,treino:1,a:['guarda:0:0','vergd:0:0','reg:0','t:explorar'],ja:guardaOk,ok:guardaOk},
  T_('O local é seu! Toque em <b>Procurar aqui</b>.',['procura:0:0','local:0:0','verloc:0:0','reg:0','t:explorar'],{ja:()=>s.ativ==='explorar'&&!F}),
  I_('Procurando…','.c:last-child',{ok:()=>s.st.achados>0,ja:()=>s.st.achados>0,tique:()=>{if(s.ativ!=='explorar'){s.exp.r=0;s.exp.l=0;mudaAtiv('explorar')}s.exp.ac+=segExpl()*.04},mudo:1}),
  I_('Achou! A busca continua sozinha, até com o jogo fechado.','.mapa')]},
 {t:'Combate',g:30,ps:[
  T_('Por último, toque em <b>Combate</b>.','t:combate'),
  I_('Aqui você caça bestas para ganhar peças e materiais. O número ☯ mostra o perigo: <b style="color:var(--jade)">verde</b> é fácil, <b style="color:var(--rub)">vermelho</b> é difícil.','.bc .tag.num'),
  T_('Volte para o <b>Cultivo</b>.','t:cultivo'),
  I_('Agora é com você! Quando algo novo abrir, aparece um <b>aviso amarelo</b> aqui. Toque nele e eu ensino.','.base')]}
];
// lições das novidades: começam quando a pessoa toca no aviso amarelo. p: prêmio
const naCidade=(l,...r)=>[...r,'lj:'+l,'cid:'+s.cid,'naci','t:mundo'], naSede=()=>!!s.seita;
const TOUR={
 lman:{p:20,ps:[
  T_('Seus manuais evoluem enquanto você cultiva. Toque aqui.','irman'),
  I_('São 3: <b>Alma</b> dá ataque, <b>Corpo</b> dá vida e defesa, <b>Mente</b> dá velocidade.','[data-sx="asp"]'),
  I_('Só um treina por vez, e você troca quando quiser. O bônus de todos vale sempre.',null)]},
 ltec:{p:20,ps:[
  T_('Abra as suas <b>Técnicas</b>.','f:tec'),
  T_(()=>`Coloque <b>${TEC[TEC_EL[elL()]][0]}</b> em um espaço.`,()=>['tecpoe:'+TEC_EL[elL()],'f:tec'],{ja:()=>s.tEq.length>0,ok:()=>s.tEq.length>0}),
  I_('Estes são os golpes que você leva para a luta. Cada manual ensina um novo no <b>nível 45</b>.','#folha .g3'),
  T_('Feche para terminar.','fecha')]},
 lraiz:{p:40,ps:[
  T_('Toque no seu <b>Herói</b>.','t:heroi'),
  ...sobeGrau('l','h:linhagem','Linhagem','Refinar sangue',()=>'A <b>bloodline</b> dá ataque e Qi.'),
  ...sobeGrau('f','h:fisico','Físico','Temperar corpo',()=>'O <b>physique</b> dá vida e defesa.'),
  I_('A cada 4 graus, o ranque sobe. Toque em um material para ver <b>onde conseguir</b>.','.graus')]},
 lauto:{p:30,ps:[
  T_(`Você venceu a mesma besta ${BAL.vitoriasAuto} vezes, e o <b>Auto</b> dela abriu! Vá ao <b>Combate</b>.`,'t:combate',{ini:U=>{const k=Object.keys(s.venc).filter(k=>s.venc[k]>=BAL.vitoriasAuto).pop();if(k){U.tier=+k.split('-')[0];U.bz=k;U.mt=U.tipo=U.el=U.pc=''}}}),
  T_('Toque em <b>Auto</b>.',['auto:','t:combate'],{ini:()=>cura(),ja:()=>!!AU,ok:()=>!!AU}),
  I_('Ele luta sozinho com o jogo aberto, só com ataque normal. A vida <b>não volta</b> entre as lutas: use em bestas fáceis.','.lutac .arena'),
  T_('Toque em <b>Parar Auto</b>.','autopara',{ja:()=>!AU,ok:()=>!AU})]},
 alq:{p:50,ps:[
  ...passosOficio('alq',recAlq,{erva:10},()=>temPilula()||tomou(),{abre:'Entre na <b>Alquimia</b>, que faz pílulas.',liq:()=>'Toda pílula leva um líquido. Toque em <b>Destilar</b>.',criar:'Toque em <b>Criar</b>. Com sorte, ela sai Rara ou Épica.'}),
  T_('Pronta! As pílulas ficam na Bolsa. Toque em <b>Tomar</b>: o efeito dura esta vida inteira.',['usa:','bs:pil','t:bolsa'],{ini:U=>{U.t='bolsa';U.bs='pil'},ja:tomou,ok:tomou})]},
 lmundo:{p:130,ps:[
  T_('Toque no <b>Mundo</b>.','t:mundo',{ini:U=>{U.leilao=false}}),
  T_('São <b>9 cidades</b>, uma por elemento. Entre na sua.',()=>['cid:'+s.cid,'t:mundo'],{se:()=>!s.via}),
  I_('Nas <b>lojas</b> você compra, e no <b>Mercado</b> vende o que sobra.',null,{se:()=>!s.via}),
  T_('Todo dia tem um presente na <b>Praça do Festival</b>.',()=>['lj:fest','cid:'+s.cid,'t:mundo'],{se:()=>!s.via,ja:()=>s.evento>0}),
  T_('Toque em <b>Receber</b>.',['evento','lj:fest'],{se:()=>!s.via,ja:()=>s.evento>0,ok:()=>s.evento>0}),
  T_('Agora, toque em <b>Diárias</b>.','f:dia',{ini:U=>{U.t='cultivo';U.cid=null;U.lj=null}}),
  I_('Tudo que se renova por dia fica nesta lista. Passe aqui todo dia.','#folha h2'),
  T_('Feche para terminar.','fecha')]},
 desm:{ps:[
  T_('Vá à <b>Bolsa</b>.','t:bolsa',{ini:U=>{U.bs='equip';U.dep=U.desm=false}}),
  I_('Sobrou equipamento? Em <b>Desmanchar</b>, cada peça vira material. As protegidas nunca são desmanchadas.','[data-a="desm"]')]},
 forja:{p:50,ps:[
  ...passosOficio('forja',recForja,{minerio:10},temForjada,{abre:'A <b>Forja</b> abriu! Ela faz armas, armaduras e joias.',liq:()=>'Peças usam barras. Toque em <b>Fundir</b>.',criar:'Toque em <b>Criar</b>. Só peças forjadas podem sair <b>Raras ou Épicas</b>.'}),
  I_('Peça pronta, já na sua Bolsa! Os trabalhos andam sozinhos, vários ao mesmo tempo.','.vgc')]},
 viagem:{ps:[
  T_('As estradas abriram! Vá ao <b>Mundo</b>.','t:mundo',{ini:U=>{U.leilao=false}}),
  T_('Toque em outra cidade para ver o que ela tem.',()=>['vcid:'+(s.cid?0:1)],{se:()=>!s.via}),
  I_('Aqui aparecem a seita, as lojas e o tempo de viagem. Durante a viagem você continua cultivando, e podem acontecer encontros.','#folha .bons',{se:()=>!s.via}),
  T_('Para partir, basta tocar em Viajar. Por enquanto, feche.','fecha',{se:()=>!s.via}),
  I_('Cada elemento tem a sua cidade: viaje para achar manuais, armas e uma seita de outro elemento.',null)]},
 seita:{p:100,ps:[
  T_('As seitas abriram! Vá ao <b>Mundo</b>.','t:mundo',{se:()=>!s.seita&&!s.via,ini:U=>{U.leilao=false}}),
  T_('Entre na cidade.',()=>['cid:'+s.cid,'t:mundo'],{se:()=>!s.seita&&!s.via}),
  T_('Este é o portão da <b>seita</b>.',()=>naCidade('seita'),{se:()=>!s.seita&&!s.via}),
  T_('Cada seita ensina manuais mais fortes, do elemento dela. Toque em <b>Entrar na seita</b>.',()=>naCidade('seita','f:entra'),{se:()=>!s.seita&&!s.via}),
  T_('Você só pode ter uma por vez. Dá para sair e trocar depois, perdendo o cargo. Toque em <b>Entrar</b>.',()=>naCidade('seita','entra','f:entra'),{se:()=>!s.seita&&!s.via,ok:naSede}),
  T_('Abra o <b>Pavilhão das Missões</b>.',['st:mis','t:seita'],{se:naSede,ini:U=>{U.t='seita';U.st=null}}),
  I_('São <b>6 missões por dia</b>. Elas pagam <b>mérito</b>, e quanto maior o cargo, mais pagam.','#tela .c',{se:naSede}),
  T_('Volte ao pátio.',['=st:'],{se:naSede}),
  T_('Abra a <b>Biblioteca</b>.',['st:bib','t:seita'],{se:naSede}),
  I_('Mérito compra <b>manuais</b> aqui. Seu cargo define até qual tier você pode aprender.','#tela .c',{se:naSede}),
  T_('Volte ao pátio.',['=st:'],{se:naSede}),
  T_('Por fim, a <b>Arena dos Discípulos</b>.',['st:due','t:seita'],{se:naSede}),
  I_('Para subir de cargo, vença três rivais. O último só aceita o duelo quando você tiver mérito bastante, a não ser em um cargo que você já teve em outra vida.','#tela .c',{se:naSede}),
  I_('Você está na estrada. Ao chegar em uma cidade, procure o portão da seita dela.',null,{se:()=>!s.seita&&!!s.via})]},
 dia:{ps:[
  T_('Vá ao <b>Combate</b>.','t:combate'),
  T_('Todo dia, um tipo de besta rende <b>o dobro</b> de saque. Toque em <b>Caçada do dia</b>.','mod:bonus',{ini:U=>{U.mod.bonus=false}}),
  I_(()=>`Hoje o tipo é <b>${TIPOS[tipoDia()]}</b>. Com o modo ligado, lute ou cace no Auto uma besta desse tipo para ganhar em dobro.`,'#tela .c .rol')]},
 melhora:{ps:[
  T_('Vá aos <b>Ofícios</b>.','t:oficio',{ini:U=>{U.banca=null}}),
  T_('Entre na <b>Forja</b>.',['banca:forja','t:oficio']),
  T_('Abra <b>Refinar</b>.',['of:aprim','banca:forja','t:oficio']),
  I_('Aqui você gasta <b>pedras espirituais</b> para deixar uma peça mais forte. Cada nível soma +8%, até +10. Até o <b>+2</b> nunca falha. Depois pode falhar, e aí você perde só as pedras.','#tela .c:last-child')]},
 sets:{ps:[
  T_('Vá à <b>Bolsa</b>.','t:bolsa',{ini:U=>{U.bs='equip';U.dep=U.desm=false}}),
  T_('Toque aqui para ver os seus <b>sets</b>.','f:set'),
  I_('<b>Armaduras do mesmo elemento</b> se fortalecem com 3, 5 e 7 peças: mais ataque e defesa daquele elemento.','#folha .st'),
  I_('<b>Joias do elemento da sua arma</b> dão velocidade e chance de crítico. Só contam peças do seu reino ou do anterior.','#folha .st:nth-of-type(3)'),
  T_('Na Forja você escolhe o elemento de cada peça. Feche para terminar.','fecha')]},
 encom:{ps:[
  T_('Vá aos <b>Ofícios</b>.','t:oficio',{ini:U=>{U.banca=null}}),
  T_('Entre na <b>Alquimia</b>.',['banca:alq','t:oficio']),
  T_('Abra <b>Encomendas</b>.',['of:enc','banca:alq','t:oficio']),
  I_('Pessoas pagam em pedras e jade pelo que você cria. Cada bancada tem as suas encomendas.','#tela .c:last-child'),
  T_('Agora abra <b>Especialização</b>.',['of:espec','banca:alq','t:oficio']),
  I_('A cada 4 níveis do ofício você ganha <b>1 ponto</b> para gastar aqui: rapidez, economia, qualidade e mais.','#tela .c:last-child')]},
 form:{p:200,ps:[
  ...passosOficio('form',()=>recDe('form'),{cristal:10,jade:6},()=>Object.keys(s.pil).some(k=>bancaDe(k)==='form'&&Object.values(s.pil[k]).some(q=>q>0))||s.placas.length>0,{abre:'Abra a nova bancada: <b>Formações</b>.',liq:'',criar:'Toque em <b>Criar</b> para gravar a placa.'}),
  T_('Placa pronta! Vá à <b>Bolsa</b>.','t:bolsa',{ja:()=>s.placas.length>0}),
  T_('Abra <b>Placas</b>.',['bs:pla','t:bolsa'],{ja:()=>s.placas.length>0}),
  T_('Toque em <b>Usar</b>.',['usa:','bs:pla','t:bolsa'],{ja:()=>s.placas.length>0,ok:()=>s.placas.length>0}),
  I_('A placa vale por <b>2 horas</b>, até com o jogo fechado. Dá para usar <b>uma de cada tipo por dia</b>: a de Qi acelera muito o cultivo.',null)]},
 matilha:{ps:[
  T_('Vá ao <b>Combate</b>.','t:combate'),
  T_('Toque em <b>Matilha</b> para ligar o modo.','mod:matilha',{ini:U=>{U.mod.matilha=false}}),
  I_('São <b>3 bestas de uma vez, com o triplo do saque</b>. As técnicas do Corpo acertam todas. Na luta, toque em uma besta para mirar nela.','#tela .c .rol'),
  T_('Toque de novo para desligar. Ligue quando se sentir forte.','mod:matilha',{ini:U=>{U.mod.matilha=true},ok:U=>!U.mod.matilha,on:1})]},
 torre:{ps:[
  T_('Toque na <b>Torre dos Ecos</b>.','f:torre'),
  I_('Cada andar tem um inimigo mais forte que o anterior. A cada <b>5 andares</b> você ganha jade, e o progresso vale para todas as vidas.','#folha .tag.num'),
  T_('Volte sempre que ficar mais forte. Feche para continuar.','fecha')]},
 altar:{ps:[
  T_('Abra a sua <b>Seita</b>.','t:seita',{se:naSede}),
  T_('Toque no <b>Altar das Oferendas</b>.',['st:alt','t:seita'],{se:naSede,ini:U=>{U.t='seita';U.st=null}}),
  I_('Ofereça os materiais que estão sobrando. Cada grupo fortalece uma <b>bênção</b> permanente nesta vida.','#tela .c',{se:naSede}),
  I_('Escolha até qual tier oferecer e quanto guardar de cada material, para nunca gastar o que ainda precisa.','#tela .g3',{se:naSede}),
  I_('O altar fica dentro da sua seita. Entre em uma seita para usar: lá você troca o que sobra por bênçãos.',null,{se:()=>!s.seita})]},
 renascer:{jade:10,ps:[
  T_('Algumas tribulações não caem em uma vida só. Toque no <b>Altar do Renascer</b>.','f:renascer'),
  I_('Renascer troca esta vida por <b>pontos de alma</b>. Quanto mais longe você chegar antes, mais pontos ganha.','#folha p'),
  I_('Aqui está o que <b>fica com você</b> e, mais abaixo, o que se perde. Nada acontece até você confirmar.','#folha .st'),
  T_('Feche para ver onde os pontos são gastos.','fecha'),
  T_('Toque em <b>Alma</b>.','f:arv'),
  I_('Ao encerrar uma vida, a <b>Árvore da Alma</b> abre primeiro: o que você comprar já vale na vida seguinte e em todas as outras. É também aqui que a bloodline e o physique sobem para os ranques B, S e SSS.','#folha .rol'),
  T_('Feche para terminar.','fecha')]},
 terra:{ps:[
  T_('Vá ao <b>Mundo</b>.','t:mundo',{se:()=>!s.via,ini:U=>{U.leilao=false}}),
  T_('Entre na cidade.',()=>['cid:'+s.cid,'t:mundo'],{se:()=>!s.via}),
  T_('Toque em <b>Seus terrenos</b>.',()=>naCidade('terra'),{se:()=>!s.via}),
  I_('Cada cidade tem <b>um terreno diferente</b>: Qi, ervas, minérios, ofícios e mais. Construa com pedras e melhore até o nível 10. O bônus vale em qualquer lugar.','#tela .c',{se:()=>!s.via}),
  I_('Toda cidade tem um <b>tier</b>, que aparece no mapa embaixo do nome. Quanto maior o tier, <b>mais caro o terreno</b>: comece pelas cidades mais baixas.','#tela .c:last-child',{se:()=>!s.via}),
  I_('Você está na estrada. Ao chegar em uma cidade, abra <b>Seus terrenos</b>. Cada cidade tem um diferente, com um bônus próprio. Quanto maior o <b>tier da cidade</b>, que aparece no mapa, mais caro ele é.',null,{se:()=>!!s.via})]},
 poss:{ps:[
  T_('Vá ao <b>Combate</b>.','t:combate'),
  T_('Toque em <b>Possuídas</b> para ligar o modo.','mod:poss',{ini:U=>{U.mod.poss=false}}),
  I_('As bestas ficam <b>50% mais fortes e rendem 1,8× o saque</b>. Combina com a Matilha para quem aguenta.','#tela .c .rol'),
  T_('Toque de novo para desligar.','mod:poss',{ini:U=>{U.mod.poss=true},ok:U=>!U.mod.poss,on:1})]},
 leilao:{ps:[
  T_('Vá ao <b>Mundo</b>.','t:mundo',{ini:U=>{U.leilao=false;U.cid=null}}),
  T_('Toque em <b>Leilões</b>.',['leilao','t:mundo']),
  I_('Só aqui aparecem peças e pílulas Raras e Épicas prontas. Dê um lance e espere: se alguém cobrir, as pedras voltam para você.','#tela .c'),
  T_('Volte.',['leilao'])]},
 comp:{jade:20,ps:[
  T_('As pessoas que você conheceu agora caminham com você. Toque em <b>Companheiras</b>.','t:comp'),
  I_('Cada uma dá um bônus, que cresce com o <b>favor</b>. Converse todo dia para ganhar um pouco.','.abas3',{se:()=>Object.keys(s.comp).length>0}),
  T_('Abra <b>Pedidos</b>.','cpt:pedidos',{se:()=>Object.keys(s.comp).length>0}),
  I_('São <b>2 pedidos por dia</b> de cada uma. Entregar os materiais é o que mais dá favor.','#tela .c',{se:()=>Object.keys(s.comp).length>0}),
  T_('Agora, <b>Harmonia</b>.','cpt:harmonia',{se:()=>Object.keys(s.comp).length>0}),
  I_('O favor de todas soma aqui e multiplica os seus status.','#tela .c',{se:()=>Object.keys(s.comp).length>0}),
  T_('Volte ao <b>Laço</b>.','cpt:laco',{se:()=>Object.keys(s.comp).length>0}),
  T_('Escolha quem caminha <b>ao seu lado</b>: o bônus dela dobra.',['lado:','cpt:laco'],{se:()=>Object.keys(s.comp).length>0,ja:()=>s.lado!=null}),
  I_('Você ainda não conheceu ninguém. Em cada cidade mora alguém, e chefes de região guardam outras.',null,{se:()=>!Object.keys(s.comp).length})]},
 pet:{jade:20,ps:[
  T_('Toque no <b>Refúgio dos Pets</b>.','f:pets'),
  I_('Bestas <b>T9</b> podem soltar um ovo, muito raro. Você choca o ovo aqui, e o pet multiplica todos os seus status.','#folha h2'),
  T_('O Auto nas bestas T9 é um bom caminho. Feche para terminar.','fecha')]}
};
const val=(v,...a)=>typeof v==='function'?v(...a):v;
// a lição da vez: uma novidade aberta tem prioridade; senão, a próxima do começo
const licao=()=>s.nono?null:s.tut.nv&&TOUR[s.tut.nv]?{t:ABRE[s.tut.nv][1],nv:s.tut.nv,...TOUR[s.tut.nv]}:LICOES[s.tut.i]||null;
function fimLicao(){const l=licao();if(!l)return;if(l.nv){s.visAb[l.nv]=1;delete s.tut.nv;if(l.p)s.pedra+=l.p;if(l.jade)s.jade+=l.jade;s.tut.pr=0;avisa(l.t+': você já sabe usar.'+(l.p?' ◆ '+l.p:l.jade?' ❖ '+l.jade:''),'ouro')}
 else{s.tut.i++;s.tut.fl={};s.pedra+=l.g;s.tut.pr=l.g;avisa('Lição concluída: '+l.t+'. ◆ '+l.g,'ouro')}sujo()}
