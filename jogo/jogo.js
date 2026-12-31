// ===== REGRAS DO JOGO (sem nada de tela) =====
const rnd=Math.random, ri=n=>Math.floor(rnd()*n), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pesado=(l,p)=>{let t=l.reduce((a,x)=>a+p(x),0)*rnd();for(const x of l){t-=p(x);if(t<=0)return x}return l[l.length-1]};
const g=n=>Math.pow(BAL.base,n);
// força de um inimigo de nível L (0 a 99, com fração)
const gI=L=>{if(L<9)return g(L);const w=BAL.esc.w,x=Math.min(9,Math.max(0,L<100?L%10:9)),a=Math.floor(x),b=Math.min(9,a+1);return g(L)*w[a]*Math.pow(w[b]/w[a],x-a)};
const VERSAO=1,/* não mudar: é onde o progresso fica guardado */CHAVE='senda-dos-nove-ceus';
function novo(){return{v:VERSAO,num:2,autoN:1,t:Date.now(),qi:0,n:0,tr:'alma',mx:2,esc:BAL.estagios,recorde:0,hp:100,en:50,ferido:false,
 ativ:'cultivar',exp:{r:0,l:0,ac:0},vidas:[],alma:0,arv:{},orig:0,
 criado:false,gen:'h',sort:null,girou:false,nome:'',rl:{},rf:{},linh:{id:0,temp:0},fis:{id:0,temp:0},
 visAb:{},visC:{},tut:{v:3,i:0,fl:{},dado:{}},lado:null,ovos:[],pets:[],pet:null,choca:null,semOvo:0,manR:{},nono:false,imortal:false,cav:0,im:0,ceu:false,cr:0,sv:{},fr:[0,0,0,0],selo:0,rui:{max:-1,eq:{}},baz:{d:0,q:{}},jar:{ov:0,oe:0,ca:null,ac:0,d:0,p:{},r:{}},nec:0,ess:0,cc:{},ccv:[],pal:{o:0,ab:0,g:0},ext:{p:0,t:0,cp:24,ct:24,ap:0,at:0,i:0,b:0,h:{d:0,l:{}}},mtz:{n:[0,0,0,0,0,0,0,0],y:0,i:0},ilh:{c:8,ac:0},cel:{a:[0,0,0,0],m:[0,0,0,0],d:[0,0,0,0],n:[],v:0},man:{alma0:{lv:1,xp:0},corpo0:{lv:1,xp:0}},mAt:{alma:'alma0',corpo:'corpo0'},
 tec:{0:{t:-1,e:0}},tEq:[0],lic:null,bst:0,
 eq:{},tec3:3,mapa:2,fp:0,lp:0,gr4:1,bolsa:[],dep:[],prox:1,auto:-1,mat:{erva:{0:6},minerio:{0:4},cristal:{0:4}},pil:{},pilR:{},pilV:null,per:{},perR:{},
 pedra:50,jade:0,fam:REG.map(()=>0),guard:REG.map(()=>0),gd:1,venc:{},visto:{},
 of:{alq:{nv:1,xp:0,esp:{}},form:{nv:1,xp:0,esp:{}},forja:{nv:1,xp:0,esp:{}}},est2:1,dom:{},des:{},est:{},mae:{},loc:{},liq:{},fila:[],placas:[],enc:{alq:[],form:[],forja:[]},
 pred:{},lojas:{},livr:{},livN:1,cid:null,via:null,seita:null,leilao:[],evento:0,comp:{},cdia:{},bz:NB_T,arm:6,eseg:60,asc:{},altar:{},itv:{},estrada:{},diario:[],torre:0,torreRec:0,conq:{},st:{mortes:0,rompeu:0,achados:0,criados:0,quedas:0,tempo:0},log:[]}}
let s=novo(), F=null, _c=null, mudo=false, aoAvisar=()=>{}, /* efeitos.js escuta os golpes por aqui */ aoGolpe=null, mudou=true, Gn=null;
const ganho=(n,q,c)=>{if(Gn&&q>0){const o=Gn[n]||(Gn[n]={q:0,c});o.q+=q}};
const sujo=()=>{_c=null;mudou=true};
/* nome no gênero do personagem; g deixa a criação ver antes de salvar */
const fem=(t,g=s.gen)=>g==='m'&&FEM[t]||t;
const EST=BAL.estagios,maior=(n=s.n)=>Math.floor(n/EST), menor=(n=s.n)=>n%EST, /* 0 a 9: do 9, o décimo avanço leva ao próximo reino, em 0 */ NMAX=REINOS.length*EST-1;
const nomeReino=n=>s.nono&&n===s.n?'Imortal '+(s.im+1):REINOS[maior(n)]+' '+menor(n);
function avisa(t,tipo=''){s.log.unshift({t:Date.now(),m:t,k:tipo});s.log.length=Math.min(s.log.length,120);if(!mudo)aoAvisar(t,tipo);mudou=true}
// ---- itens ----
const duasMaos=p=>['cajado','lanca','martelo'].includes(p), ehArma=p=>['espada','machado','leque','chakram','cajado','lanca','martelo'].includes(p);
// toda peça é forjada com núcleos do elemento escolhido
const pedeElem=id=>ehPeca(id);
const itNome=i=>PECAS[i.p][0]+' '+CONJ[i.t]+(i.up?' +'+i.up:'');
const itMult=i=>g(EST*i.t)*BAL.esc.anc*BAL.rarMult[i.r]*(1+.08*(i.up||0));
function itStats(i){const o={},b=PECAS[i.p][2];for(const k in b)o[k]=k==='vel'?Math.round(b[k]*(1+(i.p==='chakram'?.45*Math.min(i.t,3)+.2*Math.max(0,i.t-3):(ehArma(i.p)?.15:.3)*i.t)+.25*i.r)):k==='crit'||k==='critD'?+(b[k]*(1+.05*i.t)*(1+.25*i.r)).toFixed(1):k==='regen'?+(b[k]*(1+.35*i.r)).toFixed(2):b[k]*itMult(i);
 if(ehArma(i.p))o.ea=(duasMaos(i.p)?BAL.elemArma2:BAL.elemArma1)*itMult(i);else if(i.p==='escudo')o.er=2.4*itMult(i);else if(i.r>=1)o.er=1.6*itMult(i); if(i.r===2)o.crit=(o.crit||0)+2; return o}
const itNota=i=>{const o=itStats(i),k=g(s.n)*BAL.esc.anc;return((GOLPE[i.p]||1)-1)*25+((o.atk||0)*6+(o.def||0)*5+(o.hp||0)*.6+(o.ea||0)*4+(o.er||0)*.7)/k+(o.vel||0)*.08+(o.crit||0)*.4+(o.critD||0)*.05};
// nv = nível da forja. Sem ele (besta, loja, exploração, estrada), a peça sai sempre Normal
const chForja=(nv,dom=0)=>{const x=(nv-1)/59,m=([a,b])=>a+(b-a)*clamp(x,0,1);const q=1+calc().rar/100;return{epico:(m(BAL.chEpico)+dom*ESTUDO.domEpico/1e4)*q,raro:(m(BAL.chRaro)+dom*ESTUDO.domRaro/1e4)*q}};
const temRar=id=>ehPeca(id)||!!PIL[id], sorteiaR=(nv,dom)=>{const c=chForja(nv,dom),x=rnd();return x<c.epico?2:x<c.epico+c.raro?1:0};
function criaItem(p,t,nv=0,elq,dom=0){t=clamp(t,0,9);
 let r=0;if(nv){const c=chForja(nv,dom),x=rnd();r=x<c.epico?2:x<c.epico+c.raro?1:0}
 const el=elq||Object.keys(ELEM)[ri(9)];return{id:s.prox++,p,t,r,el,up:0}}
const capBolsa=()=>BAL.bolsa+calc().bolsa;
function guarda(i){descobre('e_'+i.p,i.t);ganho(itNome(i),1,RAR[i.r][1]);if(i.r<=s.auto&&!i.fj&&!i.lei){desmancha(i);return}if(s.bolsa.length<capBolsa())s.bolsa.push(i);else if(s.dep.length<BAL.deposito)s.dep.push(i);else desmancha(i);mudou=true}
// códice de itens: guarda, por item, os tiers já encontrados (um bit por tier). m = material, l_ = preparado, e_ = peça, x_ = pílula ou placa
function descobre(k,t){const a=s.itv[k]||0,b=1<<t;if(a&b)return;s.itv[k]=a|b;if(!mudo)avisa('Item novo: '+nomeItv(k)+' T'+t+'.','ouro')}
const nomeItv=(k,t)=>k.startsWith('l_')?nMat(k.slice(2),t):k.startsWith('e_')?PECAS[k.slice(2)][0]:k.startsWith('x_')?nomeRec(k.slice(2)):nMat(k,t), achou=(k,t)=>t==null?!!s.itv[k]:!!((s.itv[k]||0)>>t&1);
function semeiaCodice(){const m=mudo;mudo=true;for(const [o,p] of [[s.mat,''],[s.liq,'l_'],[s.pil,'x_']])for(const k in o)for(const t in o[k])if(o[k][t]>0)descobre(p+k,+t);for(const i of [...s.bolsa,...s.dep,...Object.values(s.eq)])if(i)descobre('e_'+i.p,i.t);mudo=m}
const NUC=Object.keys(ELEM).map(e=>'n_'+e);
function ganhaMat(k,t,q=1){if(k==='nucleo'){ // genérico: gasta do elemento que você tem mais; ao ganhar, sorteia
  if(q>0)return ganhaMat(NUC[ri(9)],t,q);while(q<0){const m=NUC.reduce((a,b)=>tem(b,t)>tem(a,t)?b:a),o=NUC.map(n=>n===m?0:tem(n,t)).reduce((a,b)=>Math.max(a,b),0),n=Math.min(-q,Math.max(1,tem(m,t)-o));s.mat[m][t]-=n;q+=n}mudou=true;return}
 if(q>0)descobre(k,t);const m=s.mat[k]||(s.mat[k]={});m[t]=(m[t]||0)+q;ganho(nMat(k,t)+' T'+t,q,TIER_COR[t]);mudou=true}
const tem=(k,t)=>k==='nucleo'?NUC.reduce((a,n)=>a+tem(n,t),0):(s.mat[k]||{})[t]||0;
// volta só 1 unidade de um dos materiais da receita da peça, sorteado
const volta1=c=>{const l=[...Object.keys(c).filter(k=>k!=='liq'),...Object.keys(c.liq||{}).map(k=>'l_'+k)],k=l[ri(l.length)];return k};
function voltaDe(i){const k=volta1(FORJA[i.p]);return k==='nucleo'?'n_'+i.el:k}
const poeVolta=(k,t)=>{if(k.startsWith('l_')){const l=k.slice(2),o=s.liq[l]||(s.liq[l]={});o[t]=(o[t]||0)+1;descobre(k,t);mudou=true}else ganhaMat(k,t,1)};
// destruir pílulas: cada uma devolve 1 ingrediente sorteado da receita, do tier dela
function destroiPil(id,t,r,q){q=Math.min(q,pilQtd(id,t,r));if(!PIL[id]||q<1)return null;const c=receita(id)[4],o={};s.pil[id][t]-=q;poeR(s.pilR,id,t,r,-q);while(q--){let k=volta1(c);if(k==='nucleo')k=NUC[ri(NUC.length)];poeVolta(k,t);o[k]=(o[k]||0)+1}sujo();return o}
function desmancha(i){poeVolta(voltaDe(i),i.t);estuda(i.p,i.t,ESTUDO.desmancha*(1+i.r))}
function estuda(p,t,v){const k=p+t;if(s.des[k]||!podeDescobrir(t))return;s.est[k]=(s.est[k]||0)+v;if(s.est[k]>=100){delete s.est[k];s.des[k]=1;avisa('Desenho descoberto: '+PECAS[p][0]+' T'+t,'ouro')}mudou=true}
function espacosDe(p){return p==='anel'?['anel1','anel2']:p==='escudo'?['mao2']:ehArma(p)?(duasMaos(p)?['mao1']:['mao1','mao2']):[p]}
// peça de tier acima do seu grande reino fica guardada até você chegar lá
const podeVestir=i=>i.t<=maior(), faltaVestir=i=>'Só dá para equipar em '+REINOS[i.t]+'.';
function tira(e){const i=s.eq[e];if(!i)return;delete s.eq[e];if(s.bolsa.length<capBolsa())s.bolsa.push(i);else s.dep.push(i);sujo()}
function equipa(id,onde){const k=s.bolsa.findIndex(x=>x.id===id);if(k<0)return;const i=s.bolsa[k],es=espacosDe(i.p);if(!podeVestir(i)){avisa(itNome(i)+' é T'+i.t+'. '+faltaVestir(i),'ruim');return}
 let e=onde&&es.includes(onde)?onde:es.find(x=>!s.eq[x]);
 if(!onde&&e==='mao2'&&s.eq.mao1&&duasMaos(s.eq.mao1.p))e='mao1';
 if(!e)e=es.reduce((a,b)=>itNota(s.eq[a])<=itNota(s.eq[b])?a:b);
 s.bolsa.splice(k,1);tira(e);if(duasMaos(i.p))tira('mao2');if(e==='mao2'&&s.eq.mao1&&duasMaos(s.eq.mao1.p))tira('mao1');s.eq[e]=i;sujo()}
// sets: só contam peças do seu grande reino ou do anterior, para o conjunto precisar ser renovado
const contaSet=i=>!!i&&i.t>=maior()-1, faixa=(l,n)=>l.filter(x=>n>=x[0]).pop()||null;
function setsDe(){const arm={};for(const e of ARMAD){const i=s.eq[e];if(contaSet(i))(arm[i.el]||(arm[i.el]={n:0})).n++}for(const e in arm)arm[e].b=faixa(SET_ARM,arm[e].n);
 const jel=s.eq.mao1?s.eq.mao1.el:null,jn=jel?JOIAS.filter(e=>contaSet(s.eq[e])&&s.eq[e].el===jel).length:0;return{arm,jel,jn,jb:faixa(SET_JOIA,jn)}}
// veste estas peças nos espaços dados e devolve o resto para a bolsa
function veste(esp,pec){for(const e of esp){if(s.eq[e])s.bolsa.push(s.eq[e]);delete s.eq[e]}esp.forEach((e,k)=>{if(pec[k])s.eq[e]=pec[k]});s.bolsa=s.bolsa.filter(i=>!pec.includes(i));_c=null}
// compara montar com as melhores peças soltas ou fechar um set, e fica com o que der mais poder
function melhorMontagem(esp,ops){const g={...s.eq},at=esp.map(e=>s.eq[e]);let b=[calc().poder,at];for(const o of ops){esp.forEach((e,k)=>{o[k]?s.eq[e]=o[k]:delete s.eq[e]});_c=null;const p=calc().poder;if(p>b[0]*1.0001)b=[p,o]}s.eq=g;_c=null;if(b[1]!==at)veste(esp,b[1])}
function otimizaSets(){const L=[...s.bolsa.filter(podeVestir),...Object.values(s.eq)].filter(Boolean),por=(e,f)=>L.filter(i=>espacosDe(i.p).includes(e)&&(!f||f(i))).sort((a,b)=>itNota(b)-itNota(a));
 const M=ARMAD.map(e=>por(e)),ops=[M.map(l=>l[0])];for(const el in ELEM){const q=M.map(l=>l.find(i=>i.el===el&&contaSet(i)));if(q.filter(Boolean).length>=3)ops.push(q.map((x,k)=>x||M[k][0]))}melhorMontagem(ARMAD,ops);
 const w=s.eq.mao1&&s.eq.mao1.el,do2=l=>[...new Set([...l.slice(0,2),...l.filter(i=>i.el===w&&contaSet(i)).slice(0,2)])],A=do2(por('amuleto')),R=do2(por('anel1')),pr=[];R.forEach((a,x)=>R.slice(x+1).forEach(b=>pr.push([a,b])));if(!pr.length)pr.push([R[0],undefined]);if(!A.length)A.push(undefined);melhorMontagem(JOIAS,A.flatMap(a=>pr.map(q=>[a,...q])))}
// quanto o poder muda se a peça for para este espaço (olha e desfaz)
function poderSe(i,e){const g={...s.eq},p0=calc().poder;if(duasMaos(i.p)||e==='mao2'&&g.mao1&&duasMaos(g.mao1.p)){delete s.eq.mao1;delete s.eq.mao2}s.eq[e]=i;_c=null;const p=calc().poder;s.eq=g;_c=null;return p-p0}
const podeTrocarMao=()=>{const a=s.eq.mao1,b=s.eq.mao2;return !!(a||b)&&(!a||!duasMaos(a.p))&&(!b||b.p!=='escudo')};
function trocaMao(){if(!podeTrocarMao())return false;const a=s.eq.mao1,b=s.eq.mao2;delete s.eq.mao1;delete s.eq.mao2;if(b)s.eq.mao1=b;if(a)s.eq.mao2=a;sujo();return true}
function melhorPara(e){const at=s.eq[e];return s.bolsa.filter(i=>podeVestir(i)&&!duasMaos(i.p)&&espacosDe(i.p).includes(e)).sort((a,b)=>itNota(b)-itNota(a)).slice(0,3).find(i=>itNota(i)>(at?itNota(at):-1)+.001&&(!at||poderSe(i,e)>0))}
function equipaMelhores(){otimizaSets();otimizaArmas([]);otimizaSets();sujo()}
// escolhe o melhor conjunto de armas contra um elemento ([] = uso geral)
function otimizaArmas(alvo){const at=[s.eq.mao1,s.eq.mao2],all=[...at,...s.bolsa.filter(i=>podeVestir(i)&&(ehArma(i.p)||i.p==='escudo'))].filter(Boolean),pts=(a,b)=>{a?s.eq.mao1=a:delete s.eq.mao1;b?s.eq.mao2=b:delete s.eq.mao2;_c=null;return poderContra({el:alvo})};
 let m=[pts(...at),...at];const E0=calc().ea,bruto=i=>{const o=itStats(i);return((GOLPE[i.p]||1)-1)*calc().atk+(o.vel||0)*calc().atk*.02+(o.atk||0)+((o.ea||0)+E0[i.el])*eficacia(i.el,alvo)+(o.def||0)*.5+(o.hp||0)*.05};
 const u=all.filter(i=>ehArma(i.p)&&!duasMaos(i.p)).sort((a,b)=>bruto(b)-bruto(a)).slice(0,14),es=all.filter(i=>i.p==='escudo').sort((a,b)=>bruto(b)-bruto(a)).slice(0,3);
 for(const a of all.filter(i=>duasMaos(i.p))){const p=pts(a);if(p>m[0]*1.0001)m=[p,a]}
 for(const a of u)for(const b of [...u,...es,undefined])if(a!==b){const p=pts(a,b);if(p>m[0]*1.0001)m=[p,a,b]}
 const p0=pts(...at);if(alvo.length&&m[0]<p0*1.006)m=[p0,...at];if(m[1]!==at[0]||m[2]!==at[1]){for(const x of at)if(x)s.bolsa.push(x);s.bolsa=s.bolsa.filter(i=>i!==m[1]&&i!==m[2]);pts(m[1],m[2])}sujo()}
// adapta armas e os manuais de Corpo e Arma; Alma e Mente ficam, para não perder Qi
function adapta(alvo){const a0=poderContra({el:alvo});otimizaArmas(alvo);for(const a of ['corpo']){let m=s.mAt[a],p=poderContra({el:alvo});for(const x of MAN){const id=x[4];if(x[0]!==a||!s.man[id])continue;s.mAt[a]=id;_c=null;const q=poderContra({el:alvo});if(q>p*1.0001){p=q;m=id}}if(m)s.mAt[a]=m;_c=null}otimizaArmas(alvo);return poderContra({el:alvo})/a0}
const fortesContra=alvo=>Object.keys(ELEM).filter(e=>eficacia(e,alvo)>1), fracosContra=alvo=>Object.keys(ELEM).filter(e=>eficacia(e,alvo)<1);
// refino: só pedras espirituais. O preço acompanha o que se ganha em cada tier
const custoUp=i=>Math.round(BAL.refino*Math.pow(BAL.refinoTier,i.t)*Math.pow(BAL.refinoCresce,i.up));
function aprimora(i){const c=custoUp(i);if(i.up>=10||s.pedra<c)return false;s.pedra-=c;if(rnd()<BAL.refinoCh[i.up])i.up++;sujo();return true} // se falhar, só as pedras se perdem: a peça fica como estava
// ---- funções que abrem com o cultivo ----
// o Auto abre pelas vitórias; quem já usava a Forja antes de ela ir para o T2 continua com ela (s.fja)
const aberto=k=>k==='lauto'?Object.values(s.venc).some(v=>v>=BAL.vitoriasAuto):k==='forja'&&s.fja?true:Math.max(s.n,s.recorde)>=ABRE[k][0], fechado=k=>nomeReino(ABRE[k][0]);
const novidades=()=>s.nono?[]:Object.keys(ABRE).filter(k=>aberto(k)&&!s.visAb[k]);
// ---- atributos ----
const pilN=(id,t)=>Math.min(PIL_MAX,(s.per[id]||{})[t]||0), parR=(o,id,t)=>(o[id]||{})[t]||[0,0];
// quantas Normais de um reino valem as pílulas tomadas, somando todos os tiers
const pilEq=id=>{let n=0;for(let t=0;t<10;t++){const [a,b]=parR(s.perR,id,t);n+=pilN(id,t)+a*(BAL.rarMult[1]-1)+b*(BAL.rarMult[2]-1)}return n+(_cheio?PIL_MAX*(maior()+1)-[...Array(maior()+1).keys()].reduce((x,t)=>x+pilN(id,t),0):0)};
let _cheio=false;
// os status como seriam com todas as pílulas tomadas (as que faltam contam como Normais)
function calcCheio(){const g=_c;_cheio=true;_c=null;try{return calc()}finally{_cheio=false;_c=g}}
const pilBase=(id,m=maior())=>PIL[id][1]*Math.pow(PIL[id][2],m*EST)*(PIL[id][2]===BAL.base?BAL.esc.anc:1), pilSoma=(id,c=calc())=>pilBase(id)*pilEq(id), pilVale=(id,r=0)=>pilBase(id)*BAL.rarMult[r]*calc().ren; // já com o Corpo Renascido, que multiplica as pílulas também
const pilDoTier=t=>Object.keys(PIL).reduce((a,k)=>a+pilN(k,t),0), pilPerdidas=id=>PIL_MAX*maior()-[...Array(maior()).keys()].reduce((a,t)=>a+pilN(id,t),0);
const favorTotal=()=>Object.values(s.comp).reduce((a,b)=>a+b,0), harmonia=()=>aberto('comp')?Math.floor(favorTotal()/100):0;
const petMax=p=>BESTA_C.max[p.n||p.e], petTal=p=>(BESTA_C.tal[(p.n||p.e)+':'+p.e]||0)+(p.r||0)*BESTA_C.ref[p.e]+(p.v||0), petMult=p=>p.n===5?BESTA_C.mult5:BAL.petStatus[p.e], petAtivo=()=>s.pets.find(p=>p.id===s.pet)||null, bPet=p=>p.i>=100?BCEU[p.i-100]:BESTAS[9][p.i], nomePet=p=>bPet(p)[0];
function poeLado(k){s.lado=s.lado===k?null:k;sujo()}
// ovos: caem das bestas T9; garantido depois de muitas vitórias sem nenhum
function achaOvo(i,m){if(!aberto('pet'))return false;s.semOvo+=m;if(rnd()>=BAL.chOvo*m*(1+calc().sorte/100)&&s.semOvo<BAL.ovoCerto)return false;s.semOvo=0;s.ovos.push({id:s.prox++,i});avisa('Você encontrou um ovo de '+BESTAS[9][i][0]+'!','ouro');return true}
function chocaOvo(id){const o=s.ovos.find(x=>x.id===id);if(!o||s.choca)return false;s.ovos=s.ovos.filter(x=>x!==o);s.choca={...o,r:BAL.ovoChoca};mudou=true;return true}
function nascePet(){const p={id:s.choca.id,i:s.choca.i,e:2};s.choca=null;s.pets.push(p);if(!petAtivo())s.pet=p.id;sujo();avisa('Nasceu: '+nomePet(p)+', 2 estrelas!','ouro')}
function calc(){if(_c)return _c;
 const c={qiP:0,atkP:0,defP:0,hpP:0,compP:0,enP:0,velP:0,rHpP:0,rEnP:0,crit:5,critD:0,sorte:0,explP:0,oficP:0,pedraP:0,famP:0,saqueP:0,chefe:0,almaP:0,autoP:0,bolsa:0,ofXpP:0,maesP:0,velF:0,afeP:0,econ:0,dobra:0,placas:0,rar:0,inicio:0,ea:{},er:{},dt:{},rt:{}};
 _c={sorte:0,bolsa:0};c.nega={};c.abs={};const S=c.src={},F0=c.fix={atk:[],def:[],hp:[],vel:[],reg:[]};const soma=(o,m=1,n='Outros')=>{for(const k in o)if(typeof o[k]==='number'&&o[k]){c[k]=(c[k]||0)+o[k]*m;const l=S[k]||(S[k]=[]),j=l.find(x=>x[0]===n);if(j)j[1]+=o[k]*m;else l.push([n,o[k]*m])}};
 c.fEl={};for(const e in ELEM){c.ea[e]=0;c.er[e]=0;c.fEl[e]=[]}const poeEl=(e,v,n)=>{if(!(v>0))return;c.ea[e]+=v;c.fEl[e].push([n,v])};
 for(const [id,,,,b] of ARV)if(s.arv[id])soma(b,s.arv[id],'Árvore da alma');
 soma(ORIG[s.orig][2],1,'Origem: '+fem(ORIG[s.orig][0]));
 for(const a in ASP){const id=s.mAt[a];if(!id||!s.man[id])continue;const m=manDe(id);soma(crescDoMan(id),nvMan(id),m[1]);MARCOS.forEach((n,k)=>{if(nvMan(id)>=n){soma(bonusMarco(a,k,m[2]),1,m[1]+' (marcos)');if(n===65)c.nega[elMan(id)]=1;if(n===90)c.abs[elMan(id)]=1}});poeEl(elMan(id),elemDoMan(id),m[1])}
 const mz=s.eq.mao1&&s.mae[s.eq.mao1.p];if(mz)soma({atkP:BAL.maesAtk*mz.lv},1,'Maestria de '+MAES[s.eq.mao1.p].toLowerCase());if(s.mae.escudo&&s.eq.mao2&&s.eq.mao2.p==='escudo')soma({defP:BAL.maesAtk*s.mae.escudo.lv},1,'Maestria de escudo');if(s.mae.dupla&&s.eq.mao2&&ehArma(s.eq.mao2.p))soma({atkP:BAL.maesAtk*.5*s.mae.dupla.lv},1,'Maestria de duas armas');
 const G=g(s.n);
 const L=LINH[s.linh.id],lm=linM(),ls=estLinh();
 const nL=L[0],nP=FIS[s.fis.id][0];soma({atkP:BAL.linhagemAtk*lm,qiP:5*lm},1,nL);poeEl(L[1],BAL.elemLinhagem*lm*G,L[0]);for(const e in ELEM){poeEl(e,pilSoma('elem',c),'Pílulas');c.er[e]+=pilSoma('saber',c)}c.dt[tipoLinh()]=(c.dt[tipoLinh()]||0)+Math.round(6*lm);
 if(maior()>=2)soma({atkP:5*lm},1,nL);if(ls>=1)soma({crit:2*lm,atkP:4*lm},1,nL);if(ls>=2)soma({hpP:8*lm},1,nL);if(ls>=3)c.abs[L[1]]=1;
 const P=FIS[s.fis.id],fm=fisM();
 soma({hpP:5*fm,defP:4*fm},1,nP);c.er[P[1]]+=3*fm*G;c.rt[TIPOS[(s.fis.id*3)%8]]=Math.round(5*fm);
 for(const a of ALTAR){const n=nvAltar(a[0]);if(n)soma({[a[6]]:n*a[7]},1,a[1])}
 if(aberto('comp'))for(const k in s.comp){const q=COMP[k];soma({[q[4]]:q[5]},(.2+.8*s.comp[k]/100)*(+k===s.lado?BAL.aoLado:1),q[0]+(+k===s.lado?' (ao seu lado)':''))}
 const pt=petAtivo();if(pt){const b=PET_BONUS[bPet(pt)[2]];soma({[b[0]]:b[1]*pt.e},1,'Pet: '+nomePet(pt))}
 for(const k in s.pred){const o=PREDIOS[k.split(':')[1]];soma(o[3],s.pred[k],o[0])}
 for(const p of s.placas){const f=1+.35*p.t;soma({reuniao:{qiP:25*f},guarda:{defP:12*f,hpP:8*f},assalto:{atkP:14*f},fortuna:{sorte:5*f,saqueP:10*f}}[p.k],1,nomeRec(p.k))}
 let atk=10*G,def=6*G,hp=100*G,vel=10,reg=.6;F0.atk.push(['Base e cultivo',atk]);F0.def.push(['Base e cultivo',def]);F0.hp.push(['Base e cultivo',hp]);F0.vel.push(['Base',vel]);F0.reg.push(['Base (% da vida)',reg]);{const a=pilSoma('forca',c),d=pilSoma('furia',c),h=pilSoma('corpo',c);if(a)F0.atk.push(['Pílulas',a]);if(d)F0.def.push(['Pílulas',d]);if(h)F0.hp.push(['Pílulas',h]);atk+=a;def+=d;hp+=h;c.rPil=pilSoma('cura',c)}
 for(const e in s.eq){const i=s.eq[e],o=itStats(i);atk+=o.atk||0;def+=o.def||0;hp+=o.hp||0;vel+=o.vel||0;reg+=o.regen||0;if(o.crit||o.critD)soma({crit:o.crit||0,critD:o.critD||0},1,itNome(i));for(const [a,b] of [['atk','atk'],['def','def'],['hp','hp'],['vel','vel'],['reg','regen']])if(o[b])F0[a].push([itNome(i),o[b]]);if(o.ea)poeEl(i.el,o.ea,itNome(i));if(o.er)c.er[i.el]+=o.er;}
 const st=c.set=setsDe(),nS=e=>'Set de '+ELEM[e][0];for(const e in st.arm)if(st.arm[e].b)soma({defP:st.arm[e].b[3]},1,nS(e));if(st.jb)soma({crit:st.jb[2]},1,'Joias de '+ELEM[st.jel][0]);
 c.bruto={atk,def,hp};const p=k=>1+k/100,ma=['mao1','mao2'].map(e=>s.eq[e]).filter(i=>i&&GOLPE[i.p]).map(i=>GOLPE[i.p]);c.gArma=ma.length?ma.reduce((a,b)=>a+b,0)/ma.length:1;
 c.har=1+BAL.harmonia*harmonia();c.petM=1+(pt?petMult(pt):0);c.ren=Math.pow(1.1,s.arv.r1||0)*c.har*c.petM;c.dL=BAL.desp[grL('l')];c.dF=BAL.desp[grL('f')]; /* sangue e corpo despertados na Árvore multiplicam tudo no fim */c.atk=atk*p(c.atkP)*c.gArma*c.ren*c.dL;c.def=def*p(c.defP)*c.ren*c.dF;c.hp=hp*p(c.hpP)*c.ren*c.dF;if(c.velF){vel+=c.velF;F0.vel.push(['Origem: '+fem(ORIG[s.orig][0]),c.velF])}c.bruto.vel=vel;c.vel=vel*p(c.velP)*(st.jb?p(st.jb[1]):1);
 c.mente=5*G*p(c.compP);c.comp=p(c.compP)*(1+BAL.xpCompReino*s.n);
 c.enC=50*Math.pow(1.07,s.n)*p(c.enP);c.en=c.enC+pilSoma('qi',c)*c.ren; /* enC: o custo das técnicas sai daqui, então as pílulas rendem golpes a mais */
 c.rPil*=c.ren;c.rHp=(c.hp*reg/100+c.rPil)*p(c.rHpP);c.rEn=c.en*.012*p(c.rEnP);c.crit=Math.min(c.crit,80);c.critM=1.5+c.critD/100;
 c.tri=s.vidas.some(v=>v.n>s.n)?1+.2*(s.arv.c7||0):1;c.qiM=p(c.qiP)*Math.pow(1.1,s.arv.r1||0)*c.tri;c.qi=BAL.taxaQi*Math.pow(BAL.taxaQiCresce,s.n)*c.qiM;
 const tq=s.tEq.filter(i=>i!=null&&s.tec[i]&&!ehArea(i)).map(tecMult),tm=tq.length?tq.reduce((a,b)=>a+b,0)/tq.length:1,usa=Math.min(.6,.22*tq.length);
 for(const e in ELEM){if(c.gArma!==1&&c.ea[e]>0){const y=c.ea[e]*(c.gArma-1);c.ea[e]+=y;c.fEl[e].push(['Peso da arma',y])}const x=c.ea[e]*c.atkP/100;if(x>0){c.ea[e]+=x;c.fEl[e].push(['Bônus de ataque +'+Math.round(c.atkP)+'%',x])}c.er[e]*=c.ren*c.dF;{const rl=c.ren*c.dL;if(rl>1&&c.ea[e]>0){const z=c.ea[e]*(rl-1);c.ea[e]+=z;c.fEl[e].push(['Multiplicadores',z])}}if(c.elAlt&&c.ea[e]>0){const z=c.ea[e]*c.elAlt/100;c.ea[e]+=z;c.fEl[e].push(['Bênção do Núcleo',z])}const sb=st.arm[e]&&st.arm[e].b;if(sb){c.er[e]*=p(sb[2]);if(c.ea[e]>0){const z=c.ea[e]*sb[1]/100;c.ea[e]+=z;c.fEl[e].push([nS(e),z])}}}
 c.dom=s.eq.mao1&&ELEM[s.eq.mao1.el]?s.eq.mao1.el:Object.keys(ELEM).reduce((a,b)=>c.ea[b]>c.ea[a]?b:a); /* o golpe tem o elemento da arma principal; de mãos vazias, o do seu maior ataque elemental */c.eaMax=c.ea[c.dom];if(!c.eaMax)c.dom=null;
 c.golpeM=(1+(tm-1)*usa)*(1+c.crit/100*(c.critM-1));if(s.nono){if(s.elI)c.dom=s.elI;corpoImortal(c)}c.golpe=(c.atk+c.eaMax)*c.golpeM;c.poder=poderDe(c.golpe,c.def+Object.values(c.er).reduce((a,b)=>a+b,0)/9,c.hp)*BAL.daoJogador*ritmo(c.vel,13+4*maior());
 return _c=c}
// depois da ascensão nada do mundo mortal conta: base fixa + o que veio do céu, sempre em números absolutos
const petCeu=p=>p&&p.e>2?petMult(p):0;
function corpoImortal(c){const I=IMORTAL,q=bonusCeu(),p=petCeu(petAtivo());c.ceu=q;c.src={compP:c.src.compP};for(const k of ['atkP','defP','hpP','velP','rHpP','rEnP','enP','qiP','elAlt'])c[k]=0;c.ren=c.dL=c.dF=c.har=c.petM=c.tri=c.gArma=1;c.rPil=0;c.dt={};c.rt={};
 const F=c.fix={};for(const k of ['atk','def','hp']){F[k]=[['Corpo imortal',I[k]]];if(p)F[k].push(['Pet: '+nomePet(petAtivo()),I[k]*p]);if(q[k])F[k].push(['Mundo Imortal',q[k]]);c[k]=I[k]*(1+p)+q[k]}F.vel=[['Corpo imortal',I.vel]];F.reg=[['Corpo imortal (% da vida)',I.rHp*100]];
 c.bruto={atk:c.atk,def:c.def,hp:c.hp,vel:I.vel};c.vel=I.vel;c.crit=I.crit;c.critM=I.critM;c.golpeM=I.golpeM;c.en=I.en;c.rHp=c.hp*I.rHp;c.rEn=c.en*I.rEn;c.sorte=I.sorte;c.qi=I.qi;c.qiM=1;
 for(const e in ELEM){c.er[e]=I.er;c.nega[e]=c.abs[e]=1;c.ea[e]=I.ea*(1+p)+q.ea;c.fEl[e]=[['Corpo imortal',I.ea]];if(p)c.fEl[e].push(['Pet',I.ea*p]);if(q.ea)c.fEl[e].push(['Mundo Imortal',q.ea])}c.eaMax=c.ea[c.dom||(c.dom=LINH[s.linh.id][1])]}
// atravessar a Caverna: os ranques se completam, o corpo vira o imortal e todas as companheiras que você conhece sobem junto
function ascendePlayer(){const c=calc();s.asc0={atk:c.atk,def:c.def,hp:c.hp,ea:c.eaMax,dao:c.poder};s.nono=s.imortal=true;s.qi=0;s.im=0;for(const k of ['l','f']){s.arv[GR[k].no]=3;s[GR[k].p]=Math.max(s[GR[k].p]||0,6);GR[k].o().temp=0}
 {const f=petsFicam().map(p=>p.id);if(f.length||s.ovos.length||s.choca)s.asc0.pf=f.length;s.pets=s.pets.filter(p=>!f.includes(p.id));if(!petAtivo())s.pet=null}
 deixaMortal();s.asc0.c=Object.keys(s.comp).map(Number);sujo();cura()}
// do mundo mortal só sobe a besta que acompanha você; as que já nasceram do altar do céu continuam
function petsFicam(){return s.pets.filter(p=>p.id!==s.pet&&p.i<100&&(p.n||2)<3)}
// a subida é só de ida: o que estava em andamento no mundo mortal termina aqui. Para ninguém ficar sem algo que só existia lá, as 25 companheiras sobem (hoje é preciso conhecer todas para ascender; a linha abaixo só completa saves de antes dessa regra), os ovos por chocar ficam para trás e as 9 técnicas de um inimigo só chegam ao tier 9 (as de área somem)
function deixaMortal(){s.ativ='cultivar';s.exp.ac=0;s.via=null;s.fila=[];s.placas=[];s.bst=0;s.leilao=s.leilao.map(l=>({...l,meu:false}));AU=null;if(s.luta&&s.luta.o&&s.luta.o.modo!=='pal')s.luta=null;
 COMP.forEach((_,k)=>{if(s.comp[k]==null)s.comp[k]=0});
 s.choca=null;s.ovos=[];
 s.tec={};TEC.forEach((_,id)=>{if(!ehArea(id))s.tec[id]={t:9,e:1}});s.tEq=s.tEq.filter(i=>i!=null&&s.tec[i]);for(let i=0;i<TEC.length&&s.tEq.length<nTec();i++)if(s.tec[i]&&!s.tEq.includes(i))s.tEq.push(i);
 // quem ainda não tem 100 de favor não ocupa lugar nenhum: sai das ruínas e da caça, e o pet fica livre
 {const tira=k=>!temSv(k);for(const i in s.rui.eq){const g=s.rui.eq[i].filter(k=>!tira(k));if(g.length!==s.rui.eq[i].length){if(g.length)s.rui.eq[i]=g;else delete s.rui.eq[i]}}confereRui();if(s.jar.ca!=null&&tira(s.jar.ca))s.jar.ca=null;for(const k in s.sv)if(tira(k))delete s.sv[k].pet}
 if(!s.elI)s.elI=s.eq.mao1&&ELEM[s.eq.mao1.el]?s.eq.mao1.el:LINH[s.linh.id][1];for(const k in ABRE)s.visAb[k]=1}
// Poder do Dao: junta golpe, defesa e vida num número só, igual para você e para os inimigos
const poderDe=(atk,def,hp)=>Math.pow(atk,.55)*Math.pow(def,.15)*Math.pow(hp,.3)*5;
const poderContra=e=>{const c=calc(),n=e.el.length||1,D=c.def+e.el.reduce((a,x)=>a+c.er[x],0)/n;let k=1;
 if(e.atk){let t=0;for(const x of e.el){const b=danoMedio(e.atk,D),h=danoMedio(e.atk*(1+BAL.inimigoElem),D);t+=(c.abs[x]?Math.max(.15*h,2*b-h):c.nega[x]?b:h)/h}k=Math.pow(n/t,.45)}
 return poderDe(ataqueContra(e.el)*c.golpeM,D,c.hp)*BAL.daoJogador*(e.vel?Math.pow(ataquesDe(e.vel),BAL.daoVel):ritmo(c.vel,13+4*maior()))*k};
const poderE=e=>poderDe(e.atk*(1+BAL.inimigoElem),e.def,e.max)*Math.pow(e.qtd||1,.62);
// os dois manuais iniciais seguem você: Alma usa o elemento da linhagem, Corpo o do físico
const elMan=id=>id==='alma0'?LINH[s.linh.id][1]:id==='corpo0'?FIS[s.fis.id][1]:manDe(id)[3];
const crescDoMan=id=>Object.fromEntries(Object.entries(ASP[manDe(id)[0]][2]).map(([q,v])=>[q,q==='compP'?v*2:v*(BAL.manNv[q]||1)*fTier(manDe(id)[2])]));
const elemDoMan=id=>BAL.elemManual*nvMan(id)*10*g(s.n)*(1+.1*manDe(id)[2]);
// bônus de marco também cresce com o tier; compreensão não, para o tempo de estudo ser igual em todos
const bonusMarco=(a,k,t)=>Object.fromEntries(Object.entries(ASP[a][3][k][1]).map(([q,v])=>[q,q==='compP'?v:Math.round(v*(1+.15*t))]));
const fTier=t=>1+.35*t; // manuais de tier maior crescem mais por nível
// velocidade acima da do inimigo rende turnos extras, então conta no poder
const ritmo=(v,alvo)=>Math.pow(clamp(v/alvo,1,3),BAL.daoVel);
const manDe=id=>MAN_ID[id];
// o ranque sobe na árvore da alma e vale para qualquer linhagem ou físico, em todas as vidas
const ranqL=()=>ORDEM_RANQ[grI('l')], ranqF=()=>ORDEM_RANQ[grI('f')];
// os despertares da linhagem vêm com o ranque: B, S e SSS
const estLinh=()=>{const i=ORDEM_RANQ.indexOf(ranqL());return i>=6?3:i>=4?2:i>=2?1:0};
const tipoLinh=()=>TIPOS[(s.linh.id*5+4)%8];
const custoQi=(n=s.n)=>s.nono&&n===s.n?custoIm():custoMortal(n), custoMortal=n=>BAL.qiPlaca(n)*BAL.qiMeio(n)*BAL.qiMan(n)*Math.max(BAL.custoQi*Math.pow(BAL.custoQiCresce,Math.min(n,BAL.custoQiVira))*Math.pow(BAL.custoQiDepois,Math.max(0,n-BAL.custoQiVira)),BAL.ritmoIni(n)*60*BAL.taxaQi*Math.pow(BAL.taxaQiCresce,n));
// segundos cultivando para encher um estágio, com o multiplicador de Qi dado
const segEstagio=(n,m=calc().qiM)=>custoQi(n)/(BAL.taxaQi*Math.pow(BAL.taxaQiCresce,n)*m);
const explorando=()=>s.ativ==='explorar'&&!s.nono&&!(AU&&!AU.longe); // no Auto a exploração para; com o jogo escondido (AU.longe) é o Auto que para
const taxaQi=()=>calc().qi;
const precisaTrib=()=>menor()===EST-1&&!s.nono, podeRomper=()=>s.qi>=custoQi();
// nenhuma vida ainda chegou ao Guardião do Portão (estágio 89)
const paredeNova=()=>[4,5,7].includes(maior())&&!jaVenceu(maior()); // as três paredes da jornada: estágios 50, 70 e 90
// o último salão da Caverna só abre para quem conhece as 25 companheiras, nem que seja com favor 0
const compFalta=()=>COMP.map((_,i)=>i).filter(i=>s.comp[i]==null), presoComp=()=>!s.nono&&maior()>8&&precisaTrib()&&(s.cav||0)>=SALAO.length-1&&compFalta().length>0;
function rompe(){if(!podeRomper())return false;if(presoComp()){const q=compFalta().length;avisa('O último salão não abre: '+(q>1?'faltam '+q+' companheiras':'falta 1 companheira')+' para conhecer.','ruim');return false}if(s.nono){sobeIm();return true}if(precisaTrib()){iniciaLuta({modo:'trib'});return 'trib'}sobe();return true}
function sobe(){const fx=Object.keys(ABRE).filter(k=>!aberto(k));s.qi=Math.max(0,s.qi-custoQi());s.n++;if(aoGolpe)aoGolpe({t:'sobe',grande:menor()===0,nome:REINOS[maior()]});s.st.rompeu++;s.recorde=Math.max(s.recorde,s.n);sujo();cura();if(s.n===ABRE.forja[0]&&s.of.forja.nv<10){s.of.forja.nv=10;s.of.forja.xp=0}/* a Forja abre no T2 já fazendo peças do T2 */if(menor()===0){s.jade+=5+maior()*3;avisa('Novo grande reino: '+REINOS[maior()]+'!','ouro');if(paredeNova())avisa('No fim deste reino: '+TRIB[maior()][0]+'. Poucas almas passam dali.','ruim');const t=maior()-1,q=pilDoTier(t),z=PIL_MAX*Object.keys(PIL).length;avisa('Seu corpo se fechou para as pílulas T'+t+'. Você tomou '+q+' de '+z+'.',q<z?'ruim':'ouro');const pr=s.vidas.length?Object.keys(PIL).reduce((x,k)=>x+podePil(k,maior()),0):0;if(pr)avisa('Você já tem '+pr+' pílulas T'+maior()+' prontas para tomar na Bolsa.','ouro')}else avisa('Breakthrough: '+nomeReino(s.n),'ouro');for(const k of fx)if(aberto(k))avisa('Nova função: '+ABRE[k][1],'ouro')}
function cura(){const c=calc();s.hp=c.hp;s.en=c.en;s.ferido=false}
// ==== Mundo Imortal ====
const cp=k=>k>=100?CCEU[k-100]:COMP[k];
// soma de um dom entre as celestiais que já estão com você
const dom=q=>{let v=0;for(const k in s.cc){const d=CCEU[k-100][6];if(d[0]===q)v+=d[1]}return v};
const custoIm=(k=s.im)=>custoMortal(NMAX)*(CEU.qi[0]+CEU.qi[1]*k)*(1-dom('im')/100);
const custoNv=n=>Math.ceil(CEU.nv(n)*(1-dom('nv')/100)), forcaR=i=>CEU.forca(i)*(1-dom('for')/100), ilhaMax=()=>ILHA.max+dom('vis'), ilhaRec=()=>ILHA.recarga/(1+dom('rec')/100), cuidaMax=()=>Math.max(1,CEL.cuida-dom('cui')), ch4=()=>JARDIM.ch4+dom('alt')/100, cacaSeg=()=>JARDIM.cacaOvo/(1+dom('caca')/100);
// caminho até uma celestial: [quanto tem, quanto pede, texto]
function caminhoCC(i){const o=CCEU[i][5];if(o.rui)return[s.rui.max+1,o.rui,'Conquiste '+o.rui+' locais nas Ruínas Antigas'];if(o.mana)return[s.cel.m[o.mana[0]],o.mana[1],temCel(o.mana[0])?'Junte '+o.mana[1]+' de mana com '+CELES[o.mana[0]][0]:'Alguém das Ilhas Errantes a conhece'];if(o.im)return[s.im+1,o.im,'Chegue ao estágio Imortal '+o.im];if(o.gua)return[s.pal.g,o.gua,'Vença '+o.gua+' guardiões do Palácio Celestial'];if(o.ovo)return[s.st.ovosC||0,o.ovo,'Choque '+o.ovo+' ovos celestes'];if(o.baz)return[0,1,'Convite à venda no Bazar Celestial']}
function chegaCC(i){const k=100+i;if(s.cc[k])return false;s.cc[k]=1;s.ccv.push(k);sujo();avisa(CCEU[i][0]+', '+CCEU[i][1]+', se juntou a você!','ouro');return true}
function confereCC(){if(!s.nono)return;CCEU.forEach((c,i)=>{if(s.cc[100+i]||c[5].baz)return;const [a,b]=caminhoCC(i);if(a>=b)chegaCC(i)})}
const precoCC=i=>Math.round(CCEU[i][5].baz*(1-dom('pre')/100));
function compraCC(i){i=+i;if(!s.nono||!CCEU[i]||!CCEU[i][5].baz||s.cc[100+i]||s.cr<precoCC(i))return false;s.cr-=precoCC(i);return chegaCC(i)}
function sobeIm(){s.qi=Math.max(0,s.qi-custoQi());s.im++;s.st.rompeu++;if(aoGolpe)aoGolpe({t:'sobe',grande:s.im%10===0,nome:nomeReino(s.n)});sujo();cura();avisa('Breakthrough: '+nomeReino(s.n),'ouro')}
const ordemDe=k=>ORDEM.findIndex(o=>o.c.includes(+k)), temSv=k=>s.nono&&(+k>=100?!!s.cc[k]:s.comp[k]>=100), svs=()=>s.nono?[...Object.keys(s.comp).filter(k=>s.comp[k]>=100),...Object.keys(s.cc)].map(Number):[], dormem=()=>s.nono?Object.keys(s.comp).filter(k=>s.comp[k]<100).map(Number).sort((a,b)=>s.comp[b]-s.comp[a]):[]; // as mortais sobem com você, mas só contam para qualquer coisa do céu com 100 de favor; as celestiais já chegam prontas
const sv=k=>s.sv[k]||(s.sv[k]={n:1,t:0,p:0}), petSv=k=>{const id=(s.sv[k]||{}).pet;return id==null?null:s.pets.find(p=>p.id===id)||null} , svTal=k=>TAL[cp(k)[2]]+sv(k).t+5*sv(k).p+(petSv(k)?petTal(petSv(k)):0), svPod=k=>sv(k).n*svTal(k)*CEU.pod, svMax=k=>50*(sv(k).p+1);
// quantos níveis dá para subir de uma vez, com um limite: [níveis, custo]
function svSobe(k,m=1){let q=0,c=0;const v=sv(k);while(q<m&&v.n+q<svMax(k)){const x=custoNv(v.n+q);if(c+x>s.cr)break;c+=x;q++}return[q,c]}
function nivelSv(k,m=1){if(!temSv(k))return false;const [q,c]=svSobe(k,m);if(!q)return false;s.cr-=c;sv(k).n+=q;contaJ('nv',q);sujo();return q}
function talentoSv(k){if(!temSv(k))return false;const o=ordemDe(k),c=CEU.fr(sv(k).t);if(s.fr[o]<c)return false;s.fr[o]-=c;sv(k).t++;contaJ('tal',1);sujo();return true}
function promoveSv(k){if(!temSv(k))return false;const v=sv(k),c=CEU.selo(v.p);if(v.n<svMax(k)||s.selo<c)return false;s.selo-=c;v.p++;sujo();avisa(cp(k)[0]+' foi promovida: até o nível '+svMax(k)+' e +5 de talento.','ouro');return true}
// relíquia i: o que ela soma e o andamento dos 4 marcos
function reliquia(i){const O=ORDEM[i],l=svs().filter(k=>ordemDe(k)===i),soma={q:l.length,nv:0,tal:0,pod:0};for(const k of l){soma.nv+=sv(k).n;soma.tal+=svTal(k);soma.pod+=svPod(k)}
 const on=l.length>=IMORTAL.acorda,b={atk:0,def:0,hp:0,ea:0},base=on?soma.pod*O.k:0;b[O.st]+=base; /* a relíquia dorme até a ordem ter IMORTAL.acorda companheiras */const ms=MARCO_R.map(([n,st,u,x,f])=>{const tj=O.c.length-IMORTAL.acorda+1;let j=0;while(on&&j<1e5&&soma[x]>=f(j+1)&&!(x==='q'&&j>=tj))j++;const e=st==='*'?O.st:st,v=j*u*CEU.u[e];b[e]+=v;return{n,st:e,j,v,tem:soma[x],falta:x==='q'&&j>=tj?null:f(j+1),mais:u*CEU.u[e]}});return{l,soma,b,base,ms,on}}
function bonusCeu(){const b={atk:0,def:0,hp:0,ea:0};for(let i=0;i<4;i++){const r=reliquia(i).b;for(const k in b)b[k]+=r[k]}const p=petAtivo(),rf=p?(p.r||0)*BESTA_C.u[p.e]+(p.v||0)*BESTA_C.uv:0;for(const k in b)b[k]+=(s.im+rf+extV()+bonusM(k))*CEU.u[k];return b}
// ruínas: 'i' é o número do local, de 0 a 999. Quem vence um local fica nele, coletando cristais, até ser chamada de volta
const nRui=CEU.ruinas*CEU.locais, romano=n=>['I','II','III','IV','V'][n]||n+1, nomeRui=r=>RUINA[r%RUINA.length]+(r>=RUINA.length?' '+romano(Math.floor(r/RUINA.length)):'');
const ruiDe=k=>{for(const i in s.rui.eq)if(s.rui.eq[i].includes(+k))return +i;return -1}, ruiAberta=i=>i<=s.rui.max+CEU.locais&&i<nRui, ocupada=k=>ruiDe(k)>=0||s.jar.ca===+k, livres=()=>svs().filter(k=>!ocupada(k)).sort((a,b)=>svPod(b)-svPod(a));
const taxaCr=()=>Object.keys(s.rui.eq).reduce((a,i)=>a+CEU.rende(+i),0)*(1+dom('cr')/100); // por minuto
// menor grupo que dá conta: começa pela mais fraca que resolve sozinha e só junta mais gente se precisar
function equipePara(i){const f=forcaR(i),l=livres();for(let n=1;n<=CEU.equipe;n++){if(l.slice(0,n).reduce((a,k)=>a+svPod(k),0)<f)continue;const g=l.slice(0,n);for(let a=n-1;a>=0;a--){const resto=g.reduce((x,k,j)=>x+(j===a?0:svPod(k)),0);const c=l.filter(k=>!g.includes(k)&&resto+svPod(k)>=f).pop();if(c!=null)g[a]=c}return g}return l.slice(0,CEU.equipe)}
function ocupa(i,g){g=[...new Set(g.map(Number))].slice(0,CEU.equipe);if(!ruiAberta(i)||s.rui.eq[i]||!g.length||g.some(k=>!temSv(k)||ocupada(k))||g.reduce((a,k)=>a+svPod(k),0)<forcaR(i))return false;s.rui.eq[i]=g;const novo=i>s.rui.max;s.rui.max=Math.max(s.rui.max,i);if(novo)avisa(nomeRui(Math.floor(i/CEU.locais))+', '+LOCAL_R[i%CEU.locais]+': conquistado.','ouro');mudou=true;return true}
function chama(i){delete s.rui.eq[i];mudou=true}
// reparte todo mundo pelos melhores locais já abertos
function reparte(){s.rui.eq={};for(let i=Math.min(nRui-1,s.rui.max+CEU.locais);i>=0&&livres().length;i--){const g=equipePara(i);if(g.length&&g.reduce((a,k)=>a+svPod(k),0)>=forcaR(i))ocupa(i,g)}mudou=true}
const bazar=()=>{const h=hojeN();if(s.baz.d!==h)s.baz={d:h,q:{}};return s.baz}, estoque=id=>BAZAR.find(b=>b[0]===id)[3]+(id==='inc'||id==='nec'?0:Math.floor((s.rui.max+1)/(id==='selo'?60:20))+(id[0]==='f'?dom('baz'):0)), precoBaz=id=>Math.round(BAZAR.find(b=>b[0]===id)[2]*(1-dom('pre')/100));
function compraBaz(id){const pr=precoBaz(id),z=bazar();if((z.q[id]||0)>=estoque(id)||s.cr<pr)return false;s.cr-=pr;z.q[id]=(z.q[id]||0)+1;contaJ('baz',1);if(id[0]==='f')s.fr[+id[1]]++;else if(id==='selo')s.selo++;else if(id==='nec')s.nec++;else s.qi=Math.min(custoQi(),s.qi+taxaQi()*7200);mudou=true;return true}
// ---- Palácio Celestial ----
// o que a ponte pede: [texto, tem, pede]
const ponte=()=>{const p=PALACIO.ponte;return[['Desperte uma relíquia',[0,1,2,3].some(i=>reliquia(i).on)?1:0,1],['Chegue ao estágio Imortal '+p.im,s.im+1,p.im],['Conquiste '+p.rui+' locais nas Ruínas Antigas',s.rui.max+1,p.rui],['Ofereça '+num(p.oferta)+' cristais',s.pal.o,p.oferta]]};
function oferecePonte(q){q=Math.floor(Math.min(q,s.cr,PALACIO.ponte.oferta-s.pal.o));if(!s.nono||s.pal.ab||q<1)return false;s.cr-=q;s.pal.o+=q;mudou=true;return true}
function abrePonte(){if(!s.nono||s.pal.ab||ponte().some(x=>x[1]<x[2]))return false;s.pal.ab=1;avisa('A ponte se refez pedra por pedra. O Palácio Celestial está aberto!','ouro');return true}
const guardiao=i=>PALACIO.l[Math.floor(i/4)][5][i%4], NGUA=PALACIO.l.length*4;
function forcaPal(i){const G=guardiao(i),k=G[3],S=SALAO[k],f=PALACIO.u[k]*1e7*G[4];return{nome:G[0],el:k===6?[calc().dom]:[G[2]],tipo:G[1],ico:'evil-eyes',rv:G[6],t:9,i:0,sl:k,max:3000*f*S.hp,atk:3*f*S.atk,def:5*f*S.def,vel:k===6?calc().vel:170*(S.vel||1)}}
// ---- Mundo Exterior ----
const podO=o=>svs().filter(k=>ordemDe(k)===o).reduce((a,k)=>a+svPod(k),0), extV=()=>Math.floor(s.ext.i/6), extJ=()=>s.ext.i%6, nomeVila=v=>EXT.nome[v%EXT.nome.length]+(v>=EXT.nome.length?' '+(Math.floor(v/EXT.nome.length)+1):'');
const rendeP=()=>Math.max(1,Math.floor(podO(2)/EXT.div)), rendeT=()=>Math.max(1,Math.floor(podO(1)/EXT.div));
function criaPacto(n){n=Math.min(n,s.ext.cp);if(!s.nono||n<1)return 0;contaJ('pac',n);const q=rendeP()*n;s.ext.cp-=n;s.ext.p+=q;mudou=true;return q}
function chamaTropa(n){const c=rendeT();n=Math.min(n,s.ext.ct,Math.ceil(s.ext.p/c));if(!s.nono||n<1||s.ext.p<1)return 0;const q=Math.min(s.ext.p,c*n);s.ext.ct-=n;s.ext.p-=q;s.ext.t+=q;mudou=true;return q}
const perdaExt=(i=s.ext.i)=>{const v=Math.floor(i/6),g=EXT.g(v);return Math.max(1,Math.round(EXT.n(v)*EXT.peso[i%6]*clamp(Math.pow(g/Math.max(1,podO(0)),.7)*Math.pow(g/Math.max(1,podO(3)),.5),EXT.min,EXT.max)))};
function lutaExt(){if(!s.nono||extJ()>4)return null;const p=perdaExt();if(s.ext.t<p)return null;const v=extV(),cr=EXT.cr(v);const jd=MTZ.jade(v),ty=extJ()%2?'i':'y';s.ext.t-=p;s.ext.i++;s.cr+=cr;s.mtz[ty]+=jd;mudou=true;return{p,cr,[ty]:jd}}
const hojeExt=()=>{const h=hojeN();if(s.ext.h.d!==h)s.ext.h={d:h,l:{}};return s.ext.h.l}, faltaBater=()=>{const l=hojeExt();return svs().filter(k=>!l[k]).sort((a,b)=>svPod(b)-svPod(a))};
// o dano no chefe fica guardado de um dia para o outro
function bateChefe(){if(!s.nono||extJ()!==5)return null;const v=extV(),max=EXT.chefe(v),l=hojeExt(),r={v,l:[],max,ini:s.ext.b};for(const k of faltaBater()){const d=Math.round(svPod(k)*(.85+rnd()*.3));l[k]=1;s.ext.b+=d;r.l.push([k,d]);if(s.ext.b>=max)break}if(!r.l.length)return null;r.fim=Math.min(max,s.ext.b);
 if(s.ext.b>=max){s.ext.b=0;s.ext.i++;r.ok=1;const cr=EXT.cr(v)*5,o=v%4,n=2+Math.floor(v/8);s.cr+=cr;s.fr[o]+=n;s.mtz.i+=MTZ.jade(v);r.g=[num(cr)+' cristais',num(MTZ.jade(v))+' jade yin',ORDEM[o].f+' ×'+n];const p=EXT.presente[v%EXT.presente.length];if(p==='ov'){s.jar.ov+=2;r.g.push('2 ovos celestes')}if(p==='nec'){s.nec+=2;r.g.push('2 néctares')}if(p==='ess'){s.ess+=5;r.g.push('5 essências de fera')}if(p==='selo'){s.selo+=2;r.g.push('2 selos')}if(p==='fr'){for(let k=0;k<4;k++)s.fr[k]+=n;r.g.push(n+' frutos de cada ordem')}avisa(nomeVila(v)+' está livre!','ouro');sujo()}
 mudou=true;return r}
// ---- Matriz dos Oito Trigramas ----
const paresM=st=>TRIG.map((T,i)=>T[3]===st?i:-1).filter(i=>i>=0), feraM=b=>Math.floor(Math.min(...paresM(MTZ.b[b][1]).map(i=>s.mtz.n[i]))/10), taijiM=()=>Math.floor(Math.min(...s.mtz.n)/10);
const bonusM=st=>paresM(st).reduce((a,i)=>a+s.mtz.n[i]*MTZ.u,0)+feraM(MTZ.b.findIndex(b=>b[1]===st))*MTZ.fera+taijiM()*MTZ.taiji; // em CEU.u
// sobe a posição i até m níveis; devolve {q, f: fera que acordou, t: taiji}
function sobeM(i,m=1){const M=s.mtz,T=TRIG[i],b=MTZ.b.findIndex(x=>x[1]===T[3]),f0=feraM(b),t0=taijiM();let q=0;while(q<m&&M[T[4]]>=MTZ.custo(M.n[i])){M[T[4]]-=MTZ.custo(M.n[i]);M.n[i]++;q++}if(!s.nono||!q)return null;contaD('mtz',q);sujo();const r={q};if(feraM(b)>f0){r.f=b;avisa(MTZ.b[b][0]+' subiu para o nível '+feraM(b)+'!','ouro')}if(taijiM()>t0){r.t=1;avisa('O Taiji girou: nível '+taijiM()+'!','ouro')}return r}
// gasta tudo sempre na posição mais baixa de cada jade
function igualaM(){let r=null;for(let k=0;k<5000;k++){const l=[...Array(8).keys()].filter(i=>s.mtz[TRIG[i][4]]>=MTZ.custo(s.mtz.n[i])).sort((a,b)=>s.mtz.n[a]-s.mtz.n[b]);if(!l.length)break;const x=sobeM(l[0]);if(!x)break;r={q:(r?r.q:0)+1,f:x.f??(r&&r.f),t:x.t||r&&r.t}}return r}
// ---- Jardim das Bestas ----
function jardim(){const h=hojeN(),J=s.jar;if(J.d!==h||J.k.some(k=>!JARDIM.mis[k])){const l=Object.keys(JARDIM.mis);J.d=h;J.k=[0,1,2].map(j=>l[(h+j*2)%l.length]);J.p={};J.r={}}return J}
// diárias do céu
function diaC(){const h=hojeN();if(!s.dc||s.dc.d!==h)s.dc={d:h,p:{},r:{}};return s.dc}
function contaD(k,n=1){if(!s.nono)return;const D=diaC();D.p[k]=Math.min(DIA_CEU[k][1],(D.p[k]||0)+n)}
const listaC=()=>Object.keys(DIA_CEU).filter(k=>k!=='fala'||diaC().p.fala||Object.values(s.comp).some(f=>f<100)), estC=k=>{const D=diaC();return D.r[k]?2:k==='pres'||(D.p[k]||0)>=DIA_CEU[k][1]?1:0}, presenteC=()=>Math.max(200,Math.round(taxaCr()*60));
function recebeC(k){if(k==='fim'){if(diaC().r.fim||!listaC().every(x=>estC(x)===2))return false;s.dc.r.fim=1;s.jade+=DIA_FIM}else{if(estC(k)!==1)return false;s.dc.r[k]=1;s.jade+=DIA_CEU[k][2];if(k==='pres')s.cr+=presenteC()}mudou=true;return true}
const prontasC=()=>listaC().filter(k=>estC(k)===1).length+(!diaC().r.fim&&listaC().every(k=>estC(k)===2)?1:0);
// jade no Bazar
function compraJade(id){const b=JADE_CEU.find(x=>x[0]===id),z=bazar(),q=z.q['j_'+id]||0;if(!s.nono||q>=b[3]||s.jade<b[2])return false;if(id==='est'){const j={};for(const k in z.q)if(k.startsWith('j_'))j[k]=z.q[k];z.q=j}if(id==='ilha')s.ilh.c++;if(id==='ext'){if(s.ext.cp>=EXT.cap&&s.ext.ct>=EXT.cap)return false;s.ext.cp=s.ext.ct=EXT.cap}s.jade-=b[2];z.q['j_'+id]=q+1;mudou=true;return true}
function contaJ(k,n){if(DIA_CEU[k])contaD(k,n);if(!s.imortal)return;const J=jardim();if(J.k.includes(k)&&!J.r[k])J.p[k]=Math.min(JARDIM.mis[k][1],(J.p[k]||0)+n)}
const misJ=k=>{const J=jardim();return J.r[k]?2:(J.p[k]||0)>=JARDIM.mis[k][1]?1:0};
function recebeJ(k){if(misJ(k)!==1)return false;s.jar.r[k]=1;s.jar.ov++;contaD('jar');mudou=true;return true}
// cada estrela de nascença tem as suas espécies
const sorteiaCeu=e=>{const l=BCEU.map((b,i)=>b[6]===e?i:-1).filter(i=>i>=0),i=l[ri(l.length)];(s.jar.v||(s.jar.v={}))[i]=1;return 100+i};
function chocaCeu(){if(!s.imortal||s.jar.ov<1)return null;s.jar.ov--;const e4=rnd()<ch4()?4:3,p={id:s.prox++,i:sorteiaCeu(e4),e:e4};p.n=p.e;s.pets.push(p);if(!petAtivo())s.pet=p.id;s.st.ovosC=(s.st.ovosC||0)+1;sujo();return p}
function despertaPet(id){const p=s.pets.find(x=>x.id===+id);if(!p||p.e!==2||!s.imortal)return false;p.e=p.n=3;sujo();avisa(nomePet(p)+' bebeu a energia do céu: 3 estrelas!','ouro');return true}
// ---- seres celestiais: cada mana dada pode fazer nascer um ovo especial, que pede alguns dias de cuidado antes do altar ----
const temCel=i=>!!s.imortal&&s.cel.a[i]>=CEL.amiga, chCel=i=>Math.min(CEL.teto,CEL.ovo+CEL.sorte*s.cel.m[i])+dom('mana')/100, visitou=i=>s.cel.d[i]===hojeN();
// como: 'dia' é a visita de graça, uma por dia; 'nec' gasta um néctar. Devolve 2 se nasceu um ovo, 1 se só deu mana, 0 se não pôde
function manaCel(i,como){if(!temCel(i))return 0;if(como==='dia'){if(visitou(i))return 0;s.cel.d[i]=hojeN()}else{if(s.nec<1)return 0;s.nec--}
 return maisMana(i)}
function maisMana(i){s.cel.m[i]++;mudou=true;if(s.cel.n.length<CEL.ninhos&&rnd()<chCel(i)){s.cel.n.push({id:s.prox++,q:i,c:0,d:0});avisa(CELES[i][0]+' deixou um ovo especial aos seus cuidados!','ouro');return 2}return 1}
function cuidaOvo(id){const o=s.cel.n.find(x=>x.id===+id);if(!o||o.d===hojeN())return false;o.d=hojeN();o.c++;mudou=true;if(o.c>=cuidaMax()){s.cel.n=s.cel.n.filter(x=>x!==o);s.jar.oe++;avisa('O ovo especial está pronto. Leve ao altar!','ouro')}return true}
function chocaEsp(){if(!s.imortal||s.jar.oe<1)return null;s.jar.oe--;let e=3,x=rnd();for(const [n,c] of CEL.chance){if(x<c){e=n;break}x-=c}const p={id:s.prox++,i:sorteiaCeu(e),e,n:e};s.pets.push(p);if(!petAtivo())s.pet=p.id;sujo();return p}
function vigorPet(id){const p=s.pets.find(x=>x.id===+id);if(!p||p.e<3||s.ess<BESTA_C.ess(p.v||0))return false;s.ess-=BESTA_C.ess(p.v||0);p.v=(p.v||0)+1;sujo();return true}
// uma visita às ilhas: devolve {i: ilha, tx: o que aconteceu, ovo, cel, amiga}
function visitaIlha(){if(!s.imortal||s.ilh.c<1)return null;s.ilh.c--;contaJ('ilh',1);mudou=true;const L=ILHA.l,i=pesado(L.map((_,k)=>k),k=>L[k][4]),q=L[i][5],r={i};
 if(typeof q==='number'){r.cel=q;if(s.cel.a[q]<CEL.amiga){s.cel.a[q]++;r.amiga=s.cel.a[q]===CEL.amiga;r.tx=r.amiga?CELES[q][0]+' agora é sua amiga':'Amizade '+s.cel.a[q]+' de '+CEL.amiga}else{r.ovo=maisMana(q)===2;r.tx='+1 de mana'+(r.ovo?' e um ovo especial':'')}return r}
 if(q==='fr'){const o=ri(4),n=1+ri(3);s.fr[o]+=n;r.tx=ORDEM[o].f+' ×'+n}
 if(q==='cr'){const n=Math.round(Math.max(30,taxaCr()*40));s.cr+=n;r.tx=num(n)+' cristais'}
 if(q==='ess'){const n=1+ri(3)+dom('ess');s.ess+=n;r.tx='Essência de fera ×'+n}
 if(q==='nec'){s.nec++;r.tx='Néctar das Estrelas'}if(q==='ov'){s.jar.ov++;r.tx='Ovo celeste'}if(q==='selo'){s.selo++;r.tx='Selo de Promoção'}return r}
const avisosCel=()=>CELES.filter((_,i)=>temCel(i)&&!visitou(i)).length+s.cel.n.filter(o=>o.d!==hojeN()).length;
const donoPet=id=>{if(s.pet===id)return 'eu';const k=Object.keys(s.sv).find(k=>s.sv[k].pet===id);return k==null?null:+k};
// um pet acompanha uma pessoa só: você ou uma companheira
function poePet(id,k){if(k!=null&&k!=='eu'&&!temSv(k))return;for(const x in s.sv)if(s.sv[x].pet===id)delete s.sv[x].pet;if(s.pet===id)s.pet=null;if(k==='eu')s.pet=id;else if(k!=null)sv(k).pet=id;confereRui();sujo()}
function repartePets(){const l=s.pets.filter(p=>p.id!==s.pet).sort((a,b)=>petTal(b)-petTal(a));for(const x in s.sv)delete s.sv[x].pet;svs().sort((a,b)=>sv(b).n-sv(a).n).forEach((k,i)=>{if(l[i])sv(k).pet=l[i].id});confereRui();sujo()}
// oferenda: só bestas livres, da mesma estrela e nascidas uma abaixo do topo dela. Nascidas 4 e 5 com valor próprio nunca são gastas
const ofBesta=p=>s.pets.filter(x=>x!==p&&x.e===p.e&&donoPet(x.id)==null&&(x.n||x.e)===(p.e<5?3:4)).sort((a,b)=>(a.r||0)-(b.r||0));
const petCusto=p=>p.e<2+1?0:p.e<petMax(p)?BESTA_C.sobe[p.e]:BESTA_C.custoRef(p.r||0);
function ofereceBesta(id){const p=s.pets.find(x=>x.id===+id);if(!p)return false;const c=petCusto(p),l=ofBesta(p);if(!c||l.length<c)return false;const g=new Set(l.slice(0,c));s.pets=s.pets.filter(x=>!g.has(x));if(p.e<petMax(p)){p.e++;avisa(nomePet(p)+' subiu para '+p.e+' estrelas!','ouro')}else{p.r=(p.r||0)+1;avisa(nomePet(p)+' refinada: +'+p.r+'.','ouro')}sujo();return true}
// tirar um pet pode deixar um grupo fraco demais para o local onde está
function confereRui(){for(const i in s.rui.eq)if(s.rui.eq[i].reduce((a,k)=>a+svPod(k),0)<forcaR(+i))chama(i)}
function mandaCacar(k){k=k==null?null:+k;if(k!=null&&(!temSv(k)||ruiDe(k)>=0))return false;s.jar.ca=k;mudou=true;return true}
// ---- luta ----
const mundoEm=L=>{const x=clamp(L/EST-.5,0,9),a=Math.floor(x),b=Math.min(9,a+1);return BAL.mundo[a]*Math.pow(BAL.mundo[b]/BAL.mundo[a],x-a)};
function besta(t,i,mod={}){const b=BESTAS[t][i],L=EST*t+i*8.5/(NB_T-1),f=(1+BAL.inimigoTier*t)*(mod.f||1)*(mod.nu?1:mod.gd?BAL.mundo[t]*BAL.guardaT[t]:Math.pow(BAL.mundo[t],BAL.mundoBesta));
 return{nome:(mod.pre||'')+b[0],el:b[1],tipo:TIPOS[b[2]],ico:b[3],esp:b[4],t,i,max:BAL.inimigoHp*gI(L)*f*(mod.hp||1),atk:BAL.inimigoAtk*gI(L)*f*(mod.atk||1),def:BAL.inimigoDef*gI(L)*f,vel:10+4*t+.06*t*t+i*5/(NB_T-1)}}
// Jornada Perfeita: o que a ascensão cobra. Cada item vai de 0 a 1
function jornada(){const F=(a,b)=>clamp(a/b,0,1),no=q=>{const l=ARV.filter(n=>n[1]===q);return F(l.reduce((a,n)=>a+(s.arv[n[0]]||0),0),l.reduce((a,n)=>a+n[5],0))},eq=ESPACOS.map(e=>s.eq[e]).filter(Boolean),dm=s.eq.mao1&&duasMaos(s.eq.mao1.p),ne=ESPACOS.length-(dm?1:0),pz=Object.keys(PIL).length*PIL_MAX*10;let pil=0;for(let t=0;t<10;t++)pil+=pilDoTier(t);
 const mn=Object.keys(ASP).filter(a=>a!=='arma').map(a=>s.mAt[a]&&s.man[s.mAt[a]]?nvMan(s.mAt[a]):0),mm=Math.max(0,...Object.values(s.mae).map(m=>m.lv)),fj=eq.filter(i=>i.fj&&i.t===9&&i.r>0).length;
 return[['Pílulas dos dez reinos',pil+'/'+pz,F(pil,pz)],['Linhagem SSS',ranqL(),F(ORDEM_RANQ.indexOf(ranqL()),6)],['Físico SSS e perfeito',ranqF()+' · '+s.fis.temp+'/4',F(ORDEM_RANQ.indexOf(ranqF())+s.fis.temp/4,7)],['Ramo Combate completo',Math.floor(no(1)*100)+'%',no(1)],['Ramo Renascimento completo',Math.floor(no(2)*100)+'%',no(2)],['Manuais ativos no nível 80',mn.join(' · '),mn.reduce((a,l)=>a+F(l,80),0)/mn.length],['Peças T9 forjadas, Raras ou Épicas',fj+'/'+ne,F(fj,ne)],['Maestria de arma no nível 80',mm+'/80',F(mm,80)],['Harmonia com as companheiras',harmonia()+'/12',F(harmonia(),12)],['Pet ao seu lado',petAtivo()?nomePet(petAtivo())+' '+'★'.repeat(petAtivo().e):'nenhum',petAtivo()?1:0]]}
// a força de cada tribulação é sempre a mesma, em qualquer vida. Só a ascensão muda: cresce com o que faltar na jornada
const jaVenceu=t=>s.vidas.some(v=>v.n>=(t+1)*EST);
const chegou=t=>t<9&&s.vidas.some(v=>v.n>=t*EST+EST-1);
const tribForca=t=>BAL.tribF[t]*(t===9?1+BAL.jornadaPeso*jornada().reduce((a,x)=>a+1-x[2],0):1);
const TRIB=[['Tribulação do Vento','wind-hole',['vento']],['Tribulação do Fogo','flame-spin',['fogo']],['Tribulação do Trovão','lightning-storm',['raio']],['Demônio Interior','daemon-skull',['yin']],['Tribulação dos Nove Raios','lightning-trio',['raio']],['Sombra do Vazio','cowled',['yin']],['Eco do Eu','ghost-ally',['yin','yang']],['Ira do Céu','lightning-shout',['raio','yang']],['Guardião do Portão','temple-gate',['metal']],['O Nono Céu','sun-radiations',['yin','yang']]];
const poeTrib=(e,t)=>{e.tb=t;e.nome=TRIB[t][0];e.ico=TRIB[t][1];e.el=[...TRIB[t][2]]};
// ---- a Caverna Entre os Mundos: a ascensão são 10 salões, cada um com o eco de uma tribulação. s.cav: quantos já venceu nesta vida. A força vem de SALAO (dados.js)
function poeSalao(e,k){const S=SALAO[k],c=calc();poeTrib(e,k);e.sl=k;e.max*=S.hp;e.atk*=S.atk;e.def*=S.def;e.vel*=S.vel||1;if(k===6){e.vel=c.vel;if(c.dom)e.el=[c.dom]}}
// monta o inimigo de cada tipo de luta (serve para lutar e para mostrar o poder antes)
function inimigoDe(o){
 let e;
 if(o.modo==='besta'||o.modo==='caca'){e=besta(o.t,o.i,o.poss?{f:1.5,pre:'Possuído: '}:{});if(o.matilha){e.max*=.85;e.atk*=.55;e.qtd=3}}
 if(o.modo==='guarda'){const [r,l]=[o.r,o.l];{const [t,i,m]=forcaGuarda(r,l);e=besta(t,i,{...m,gd:1});const j=GUARDA_B[r*6+l],b=BESTAS[t][j];Object.assign(e,{nome:b[0],el:b[1],tipo:TIPOS[b[2]],ico:b[3],esp:b[4],i:j})}e.nome=(l===5?'Chefe: ':'Guardião: ')+e.nome}
 if(o.modo==='trib'){const t=maior();e=besta(t,NB_T-1,{f:tribForca(t),hp:1.3,nu:1});if(t>3&&t<9)e.vel*=BAL.tribVel;poeTrib(e,t);if(t===9&&!s.nono)poeSalao(e,Math.min(9,s.cav||0))}
 if(o.modo==='duelo')e=rivalDe(o.i);if(o.modo==='pal')e=forcaPal(o.i);
 if(o.modo==='torre'){const a=s.torre+1;const L=a*1.1,t=Math.min(9,Math.floor(L/EST)),b=BESTAS[t][a%NB_T];const f=Math.max(1.05+L*BAL.torreCresce,BAL.mundoTorre*mundoEm(L));e={nome:'Eco '+a+': '+b[0],el:b[1],tipo:TIPOS[b[2]],ico:b[3],esp:b[4],t,i:0,max:BAL.inimigoHp*gI(L)*f*BAL.torreHp,atk:BAL.inimigoAtk*gI(L)*f,def:BAL.inimigoDef*gI(L)*f,vel:11+L*.5}}
 return e}
// com ritmoLuta (ligado pela tela) a resposta do inimigo fica em F.pend até a tela chamar fechaRodada; sem ele (simulação) tudo se resolve na hora
let ritmoLuta=false;
function fechaRodada(){if(!F||!F.pend)return;const ini=F.pend==='ini';F.pend=0;if(F.fim)return;faseInimiga();if(F&&!F.fim&&!ini)F.av=ataquesDe(Math.max(...F.es.filter(e=>e.hp>0).map(e=>e.vel)))}
function iniciaLuta(o){const c=calc();if(o.modo!=='caca')AU=null;if(s.ferido&&o.modo!=='caca'){avisa('Espere a vida encher para voltar à luta.','ruim');return false}
 let e=inimigoDe(o);
 e.hp=e.max;if(e.t!=null&&(o.modo==='besta'||o.modo==='caca'))s.visto[o.t+'-'+o.i]=1;
 const es=o.matilha&&(o.modo==='besta'||o.modo==='caca')?[1,2,3].map(k=>({...e,nome:e.nome+' '+k})):[e];e=es[0];
 F={o,e,es,xm:0,foco:0,av:ataquesDe(e.vel),turno:1,carga:0,cd:{},escudo:0,def:false,log:[],fim:null,chefe:o.modo==='trib'||o.modo==='guarda'||o.modo==='torre'||o.modo==='pal'};
 fxe({t:'entra',nome:e.nome,el:e.el[0],chefe:o.modo!=='besta'&&o.modo!=='torre'});
 if(e.vel>c.vel){diz(e.nome+' é mais rápido e ataca primeiro.');if(ritmoLuta)F.pend='ini';else faseInimiga()}else diz('Você é mais rápido e começa.');
 mudou=true;return true}
// quantas vezes você age por rodada contra um inimigo com esta velocidade
const ataquesDe=v=>clamp(Math.floor(Math.round(calc().vel)/Math.round(v)),1,BAL.maxAtaques);
const fxe=o=>{if(aoGolpe&&F&&!(F.o.modo==='caca'&&o.t==='fim'&&o.r==='vitoria'))aoGolpe(o)};
const diz=t=>{F.log.unshift(t);F.log.length=Math.min(F.log.length,30)};
const danoMedio=(a,d)=>a*a/(a+Math.max(0,d)), dano=(a,d)=>danoMedio(a,d)*(.9+rnd()*.2);
// Dano elemental: só ativa o do elemento da arma principal (c.dom). Ele soma ao ataque comum:
// 2x com vantagem, 0,5x com desvantagem, 1x no resto (vantagem e desvantagem juntas se anulam).
function eficacia(el,alvo){if(!el)return 1;let v=0,d=0;for(const a of alvo){if(VENCE[el].includes(a))v=1;else if(VENCE[a].includes(el))d=1}return v===d?1:v?BAL.elemVantagem:BAL.elemDesvantagem}
const ataqueContra=alvo=>{const c=calc();return c.atk+c.eaMax*eficacia(c.dom,alvo)};
const nTec=()=>BAL.slotsTec.filter(m=>maior()>=m).length;
// força da técnica: o tier do melhor manual do elemento que chegou ao 45, mais as estrelas (marco 90 e talento Eco da Técnica)
const estrelas=id=>{if(s.nono)return 2;const q=s.tec[id];return !q||q.t<0?0:(q.e||0)+(s.arv.k7?1:0)};
const forcaTec=(t,n)=>POT.forca[t+1]*(1+POT.estrela*n);
const tecMult=id=>TEC[id][3]*forcaTec(s.tec[id].t,estrelas(id));
const efVal=(f,t)=>{const [a,b]=EFEITO[f];return a+(b-a)*(t+1)/10}, efTec=id=>efVal(TEC[id][2],s.tec[id].t), txEf=(id,t)=>EFEITO[TEC[id][2]][2](Math.round(efVal(TEC[id][2],t)*100)+'%');
const tecCusto=id=>calc().enC*TEC[id][4]/100;
const armaAt=()=>s.eq.mao1?s.eq.mao1.p:'nada';
function bate(mult,el,rompeDef,nome,tipo='arma',ar=0){const c=calc(),e=F.e;const A=ataqueContra(e.el);if(F.foco){mult*=1.4;F.foco=0}let d=dano(A,e.def*(1-(rompeDef===true?.5:rompeDef||0))*(e.qd&&rompeDef!==true?.5:1))*mult*(1+((c.dt[e.tipo]||0)+(F.chefe?c.chefe:0))/100);
 const cr=rnd()*100<c.crit;if(cr)d*=c.critM;e.hp-=d;F.ult={d,cr,quem:'e',n:(F.ult?F.ult.n:0)+1};fxe({t:'bate',i:F.es.indexOf(e),d,cr,k:tipo,el:el||c.dom,arma:armaAt(),nome,ar});diz(nome+' causa '+num(d)+(cr?' (crítico!)':''));return d}
const chFuga=()=>{const n=F.es.filter(e=>e.hp>0).length;return clamp(FUGA.base+FUGA.peso*poderContra(F.e)/poderE(F.e)/(1+FUGA.bando*(n-1))+FUGA.tenta*(F.tf||0),FUGA.min,FUGA.max)};
// luta aberta: nada mais anda até ela acabar. Vai junto no salvamento, para sair do jogo não valer como fuga
const presa=()=>!!F&&!F.fim&&F.o.modo!=='caca';
function guardaLuta(){if(presa()){const {e,es,...r}=F;s.luta={...r,es,ei:es.indexOf(e)}}else s.luta=null}
function voltaLuta(L){if(!L||!Array.isArray(L.es)||!L.o||L.fim)return;const {ei,...r}=L,v=r.es.filter(e=>e.hp>0);if(!v.length||s.hp<=0)return;F={...r,e:r.es[ei]&&r.es[ei].hp>0?r.es[ei]:v[0]};fechaRodada()}
// etiquetas de efeito da luta: [texto, 1 bom / 0 ruim, 1 ainda ativo / 0 já agiu nesta rodada]
// 'mk' guarda o que aconteceu na última ação, porque defesa e atordoamento já se gastaram quando a tela redesenha
const pc=v=>Math.round(v*100)+'%', TXD=v=>'−'+pc(v)+' dano recebido', NDOT={queima:'Queimadura',veneno:'Veneno'};
const marca=(o,k,x,bom)=>{(o.mk||(o.mk={}))[k]=[x,bom?1:0]};
function etiquetas(e){const a={},q=e||F;
 if(!e){if(F.foco)a.foco=['+40% atk',1,1];if(F.def)a.def=[TXD(.6),1,1];if(F.escudo)a.escudo=[TXD(F.escudo),1,1];if(F.brasa)a.brasa=['Brasa ×'+F.brasa,0,1]}
 else{if(e.dot)a.dot=[NDOT[e.dot.k]+' · '+e.dot.n+(e.dot.n>1?' turnos':' turno'),0,1];if(e.atord)a.atord=['Atordoado',0,1];if(e.qd)a.qd=['−50% def · '+e.qd+(e.qd>1?' turnos':' turno'),0,1];if(e.prep)a.prep=['+110% atk',1,1];if(e.sl===7&&F.fase)a.ira=['Ira +'+pc(Math.pow(1+SALAO[7].v,F.fase)-1)+' atk',1,1];if(e.f2)a.f2=['Céu aberto',1,1]}
 for(const k in q.mk||{})if(!a[k])a[k]=[...q.mk[k],0];
 return Object.values(a)}
function acao(tipo,id){if(!F||F.fim)return;if(F.pend){fechaRodada();if(!F||F.fim)return}const c=calc();if(tipo==='tec'&&(F.cd[+id]>0||s.en<tecCusto(+id)))return;F.mk={};for(const e of F.es)e.mk={};
 if(tipo==='fugir'){if(rnd()<chFuga()){fimLuta('fuga');return}F.tf=(F.tf||0)+1;F.av=1;fxe({t:'preso'});diz('Você tenta fugir, mas '+F.e.nome+' corta o caminho.')}
 else  if(tipo==='tec'){id=+id;const t=TEC[id],k=tecCusto(id);if(F.cd[id]>0||s.en<k)return;s.en-=k;F.cd[id]=t[5]+1;const f=t[2],v=efTec(id);
  if(f==='area'){const a=F.e,fc=F.foco;let n=0;for(const e of F.es)if(e.hp>0){F.e=e;F.foco=fc;bate(tecMult(id),t[1],0,nomeTec(id),'tec',n++)}F.e=a;F.foco=0}
  const d=f==='area'?0:bate(tecMult(id),t[1],f==='rompe'?v:0,nomeTec(id),'tec');
  if(f==='rompe')marca(F.e,'rompe','−'+pc(v)+' def',0);if(f==='queima'||f==='veneno')F.e.dot={d:d*v,n:3,k:f};if(f==='escudo'){F.escudo=v;marca(F,'escudo',TXD(v),1);fxe({t:'escudo'})}if(f==='cura'){s.hp=Math.min(c.hp,s.hp+c.hp*v);marca(F,'cura','+'+pc(v)+' vida',1);fxe({t:'cura',d:c.hp*v})}if(f==='drena'){s.hp=Math.min(c.hp,s.hp+d*v);marca(F,'cura','+'+num(d*v)+' vida',1);fxe({t:'cura',d:d*v})}if(f==='atordoa'&&rnd()<v){F.e.atord=1;marca(F.e,'atord','Atordoado',0);fxe({t:'atordoa',i:F.es.indexOf(F.e)});diz(F.e.nome+' ficou atordoado.')}
  if(f==='aurora'){s.en=Math.min(c.en,s.en+c.en*v);marca(F,'en','+'+pc(v)+' energia',1)}if(f==='duplo'&&F.e.hp>0&&rnd()<v){marca(F,'duplo','Golpe duplo',1);bate(tecMult(id)*.6,t[1],0,'O segundo corte','tec')}}
 else if(tipo==='final'){if(F.carga<100)return;F.carga=0;const [n,m]=FINAL[armaAt()];const alvo=F.e;bate(m*(s.nono||(s.mae[armaAt()]||{}).lv>=67?1.3:1),null,true,n,'final');alvo.qd=BAL.quebra+1}
 else if(tipo==='focar'){F.foco=1;fxe({t:'foco'});F.carga=Math.min(100,F.carga+20);s.en=Math.min(c.en,s.en+c.en*.25);diz('Você reúne Qi: recupera 25% da energia e o próximo golpe sai 40% mais forte.')}
 else if(tipo==='defender'){F.def=true;marca(F,'def',TXD(.6),1);fxe({t:'defende'});s.en=Math.min(c.en,s.en+c.en*.1);diz('Você assume postura de defesa.')}
 else{const duas=s.nono||s.eq.mao1&&s.eq.mao2&&ehArma(s.eq.mao2.p);bate(1,null,false,'Seu ataque');if(duas&&rnd()<.3)bate(.6,null,false,'A segunda arma')}
 F.carga=Math.min(100,F.carga+(tipo==='final'||tipo==='fugir'?0:BAL.cargaTurno));
 for(const e of F.es)if(e.dot&&e.hp>0){e.hp-=e.dot.d;fxe({t:'dot',i:F.es.indexOf(e),d:e.dot.d,k:e.dot.k});diz(e.nome+' sofre '+num(e.dot.d)+(e.dot.k==='queima'?' de queimadura':' de veneno'));if(--e.dot.n<=0)e.dot=null}
 for(const k in F.cd)if(F.cd[k]>0)F.cd[k]--;
 for(const e of F.es)if(e.qd)e.qd--; /* defesa quebrada pelo Impulso: vale nas suas próximas BAL.quebra ações */
 for(const e of F.es)if(e.hp<=0&&!e.caiu){e.caiu=1;fxe({t:'cai',i:F.es.indexOf(e),el:e.el[0]});if(F.es.length>1)diz(e.nome+' caiu.')}
 const vivos=F.es.filter(e=>e.hp>0);if(!vivos.length){fimLuta('vitoria');return}
 if(F.e.hp<=0)F.e=vivos[0];
 F.av-=1;if(F.av>=1)diz('Rápido demais: você ataca de novo!');else{F.pend=1;if(!ritmoLuta)fechaRodada()}
 if(F)F.turno++;mudou=true}
// golpe forte: sorteado depois de cada rodada, com aviso, e nunca dois seguidos. Com 1 chance em 3 a média é um a cada 4 golpes. A Tribulação dos Nove Raios (salão 2) tem ritmo próprio
function faseInimiga(){for(const e of F.es){if(e.hp<=0||F.fim)continue;golpeInimigo(e);if(e.sl!=null&&!F.fim)regraSalao(e)}F.def=false;F.fase=(F.fase||0)+1;if(!F.fim&&(F.e.sl===2?F.fase%2===1:!F.es.some(e=>e.hp>0&&e.prep)&&F.fForte!==F.fase-1&&rnd()<BAL.chForte)){const v=F.es.filter(e=>e.hp>0);const e=v[ri(v.length)];if(e){e.prep=true;diz(e.nome+' prepara um golpe forte. Defenda!')}}F.prep=F.es.some(e=>e.hp>0&&e.prep)}
function golpeInimigo(e){const c=calc();if(e.atord){e.atord=0;return}
 // todo golpe tem parte bruta e parte elemental. Sua resistência ao elemento soma na defesa;
 // negar tira a parte elemental, absorver transforma essa parte em cura
 const forte=e.prep;e.prep=false;if(forte)F.fForte=F.fase||0;if(e.sl===4)e.el=[Object.keys(ELEM)[ri(9)]];const el=e.el[ri(e.el.length)],D=c.def+c.er[el],f=forte?2.1:1,re=1-Math.min(60,c.rt[e.tipo]||0)/100,sorte=.9+rnd()*.2;
 const bruto=danoMedio(e.atk,D)*f*re*sorte,cheio=danoMedio(e.atk*(1+BAL.inimigoElem),D)*f*re*sorte,ab=c.abs[el],ng=ab||c.nega[el];
 let d=ng?bruto:cheio;if(ab){const q=(cheio-bruto)*(s.nono?1:BAL.absorve);s.hp=Math.min(c.hp,s.hp+q);diz('Você absorve '+num(q)+' de '+ELEM[el][0]+' como vida.')}
 fxe({t:'ini',i:F.es.indexOf(e),d:d*(F.def?.4:1)*(1-(F.escudo||0)),el,forte,def:F.def,esc:F.escudo,ab,trib:e.tb!=null});
 if(F.def)d*=.4;if(F.escudo){d*=1-F.escudo;F.escudo=0}s.hp-=d;F.ultE={d,n:(F.ultE?F.ultE.n:0)+1};
 diz(e.nome+(forte?' solta o golpe carregado: ':' ataca: ')+num(d)+(ng&&!ab?', '+ELEM[el][0]+' negado':''));
 if(s.hp<=0){s.hp=0;fimLuta('derrota')}}
// o que cada salão faz depois do golpe. Roda antes de a defesa baixar (F.def ainda vale)
function regraSalao(e){const c=calc(),k=e.sl,V=SALAO[k].v;
 if(k===1){F.brasa=F.def?0:Math.min(5,(F.brasa||0)+1);if(F.brasa){const d=c.hp*V*F.brasa;s.hp-=d;diz('A brasa '+(F.brasa>1?'×'+F.brasa+' ':'')+'queima '+num(d)+'. Defenda para apagar.');if(s.hp<=0){s.hp=0;fimLuta('derrota')}}}
 if(k===3&&!F.def){e.hp=Math.min(e.max,e.hp+e.max*V);diz(e.nome+' se alimenta da sua dor e recupera '+pc(V)+' da vida.')}
 if(k===5){const d=Math.min(s.en,c.en*V*(F.def?.4:1));s.en-=d;diz('O vazio engole '+num(d)+' de energia.')}
 if(k===7)e.atk*=1+V;
 if(k===9&&!e.f2&&e.hp<e.max/2){e.f2=1;e.dot=null;e.qd=0;e.atk*=1+V;e.hp=Math.min(e.max,e.hp+e.max*.08);diz('O Nono Céu se abre por inteiro: os golpes dele ficam '+pc(V)+' mais fortes.');fxe({t:'escudo'})}}
// maestria: só combate treina, e o Auto rende igual a lutar na mão. A experiência é fixa por vitória, seja qual for o tier
const xpProxM=lv=>BAL.xpMaes*Math.pow(lv,BAL.xpMaesPot), patente=lv=>PATENTE.filter(p=>lv>=p[0]).pop()[1];
function xpMaes(q,quieto){const a=s.eq.mao1,b=s.eq.mao2;if(!a&&!b)return;q*=1+calc().maesP/100;const da=(k,v)=>{const m=s.mae[k]||(s.mae[k]={lv:1,xp:0});if(m.lv>=100)return;m.xp+=v;while(m.lv<100&&m.xp>=xpProxM(m.lv)){m.xp-=xpProxM(m.lv);m.lv++;_c=null;if(PATENTE.some(p=>p[0]===m.lv))avisa('Maestria de '+MAES[k]+': '+patente(m.lv),'ouro')}};
 if(!quieto&&F){qMaes+=q;q*=F.o.modo==='caca'?BAL.maesAuto:BAL.maesManual;F.xm+=q}
 if(a)da(a.p,q);if(b){da(b.p,q*.5);if(ehArma(b.p))da('dupla',q*.5)}}
function autoAcao(){const c=calc();if(F.prep&&s.hp<c.hp*.55)return acao('defender');if(F.carga>=100)return acao('final');if(F.e.max>c.atk*12&&F.carga>=80&&!F.foco)return acao('focar');
 const o=s.tEq.filter(i=>i!=null&&s.tec[i]&&!(F.cd[i]>0)&&s.en>=tecCusto(i)&&(TEC[i][2]!=='cura'||s.hp<c.hp*.75)); const viv=F.es.filter(e=>e.hp>0).length,val=i=>tecMult(i)*(ehArea(i)?viv:1);o.sort((a,b)=>val(b)-val(a));
 if(o.length&&val(o[0])>1)return acao('tec',o[0]);acao('atacar')}
// manual de tier t do elemento chegou ao 45 (e=0) ou ao 90 (e=1): a técnica fica com a versão mais forte
function poeTec(el,t,e=0,ar=0){const id=(ar?TEC_AR:TEC_EL)[el],q=s.tec[id],n=e+(s.arv.k7?1:0),nm=TEC[id][0]+(t<0?'':' T'+t+(n?' '+'★'.repeat(n):''));
 if(!q){s.tec[id]={t,e};if(s.tEq.length<nTec())s.tEq.push(id);_c=null;return 'Técnica aprendida: '+nm}
 if(t>=0&&(q.t<0||forcaTec(t,n)>forcaTec(q.t,estrelas(id)))){const a=tecMult(id);s.tec[id]={t,e};_c=null;return nm+': +'+Math.round((tecMult(id)/a-1)*100)+'% de dano'}
 return 'Sua técnica '+nomeTec(id)+' continua mais forte'}
// nível com que um manual já estudado em outra vida recomeça
// teto de nível: 10 por tier do manual (T0 até o 10, T9 até o 100), e nunca acima do seu grande reino. O que passar do teto fica guardado e volta quando ele subir
const tetoMan=id=>10*(Math.min(manDe(id)[2],maior())+1), nvMan=id=>Math.min(s.man[id].lv,tetoMan(id));
const manIni=id=>Math.max(1,Math.floor((s.manR[id]||0)*.1*(s.arv.r5||0)));
// herança: [manual de onde vem, nível, sobra de experiência] com que 'id' ficaria se fosse ativado agora; null se não ganha nada
function heranca(id){const N=manDe(id),e=elMan(id),tot=(l,x)=>{let q=x;for(let i=1;i<l;i++)q+=xpManNv(id,i);return q};let b=null,q=0;
 for(const k in s.man){const m=manDe(k);if(k===id||!m||m[0]!==N[0]||m[2]>=N[2]||elMan(k)!==e)continue;const v=tot(s.man[k].lv,s.man[k].xp)*BAL.herda;if(v>q){q=v;b=k}}
 if(!b)return null;const at=s.man[id]?tot(s.man[id].lv,s.man[id].xp):tot(manIni(id),0);if(q<=at)return null;let l=1;while(l<100&&q>=xpManNv(id,l))q-=xpManNv(id,l++);return[b,l,l<100?q:0]}
function herda(id,quieto){const h=s.man[id]&&heranca(id);if(!h)return;const m=s.man[id],a=m.lv;m.lv=h[1];m.xp=h[2];_c=null;if(m.lv>a)if(!quieto)avisa(manDe(id)[1]+' aproveita o que você aprendeu em '+manDe(h[0])[1]+': nível '+m.lv+'.','ouro');marcosDe(id);mudou=true}
function ativaMan(id,quieto){if(!s.man[id])return;s.mAt[manDe(id)[0]]=id;herda(id,quieto);sujo()}
// de cada tipo e elemento só existe um manual: o de tier mais alto. Quem tem um conhece todos os de tier menor ou igual
const mesmoMan=(a,b)=>manDe(a)[0]===manDe(b)[0]&&elMan(a)===elMan(b);
const sabeMan=id=>Object.keys(s.man).some(k=>k===id||manDe(k)&&mesmoMan(k,id)&&manDe(k)[2]>=manDe(id)[2]);
// junta em 'id' os outros do mesmo tipo e elemento: herda a experiência, guarda o recorde para a próxima vida e apaga
function juntaMan(id,quieto){const v=Object.keys(s.man).filter(k=>k!==id&&manDe(k)&&mesmoMan(k,id)&&manDe(k)[2]<=manDe(id)[2]);if(!v.length)return null;herda(id,quieto);const a=manDe(id)[0];let at=null;
 for(const k of v){s.manR[k]=Math.max(s.manR[k]||0,s.man[k].lv);if(s.mAt[a]===k){at=k;s.mAt[a]=id}delete s.man[k]}
 for(const L of [s.lojas,s.livr])for(const c in L)(L[c].it||[]).forEach((o,i,l)=>{if(o&&o.k==='man'&&sabeMan(o.id))l[i]=null});sujo();return at||v[0]}
function arrumaMan(){for(const id of Object.keys(s.man).filter(manDe).sort((a,b)=>manDe(b)[2]-manDe(a)[2]||s.man[b].lv-s.man[a].lv))if(s.man[id])juntaMan(id,true)}
function aprendeMan(id){if(sabeMan(id)){const p=Math.round(pedrasPor(manDe(id)[2])*8);s.pedra+=p;return (s.man[id]?'Cópia de ':'')+manDe(id)[1]+(s.man[id]?', vendida':', de tier menor que o seu, vendido')+' por ◆ '+num(p)}
 s.man[id]={lv:manIni(id),xp:0};ganhaXpMan(id,0);const v=juntaMan(id,true);if(!s.mAt[manDe(id)[0]])ativaMan(id,true);sujo();return v?manDe(id)[1]+' entrou no lugar de '+manDe(v)[1]+', no nível '+s.man[id].lv:'Manual aprendido: '+manDe(id)[1]}
// só um aspecto treina por vez (s.tr); os outros manuais ativos continuam dando bônus
const manTreino=()=>s.mAt[s.tr]||s.mAt.alma;
const xpManNv=(id,l)=>BAL.xpManual*Math.pow(l,BAL.xpManualPot)*Math.pow(BAL.xpManualTier,manDe(id)[2]), xpMan=id=>xpManNv(id,s.man[id].lv);
function ganhaXpMan(id,q){const m=s.man[id];if((m.mk||0)<4&&nvMan(id)>=MARCOS[m.mk||0])marcosDe(id);const z=tetoMan(id);if(m.lv>=z)return;m.xp+=q;let up=false;while(m.lv<z&&m.xp>=xpMan(id)){m.xp-=xpMan(id);m.lv++;up=true}if(up)_c=null;marcosDe(id);if(m.lv>=z){m.xp=0;if(up)avisa(manDe(id)[1]+' chegou ao teto do T'+(z/10-1)+', nível '+z+'.','ouro')}}
// quando o manual em treino bate no teto, o estudo passa para o ativo de menor nível que ainda pode subir
function passaTreino(){const id=manTreino();if(s.man[id]&&s.man[id].lv<tetoMan(id))return;const o=['alma','corpo','mente'].filter(a=>{const i=s.mAt[a];return i&&s.man[i]&&s.man[i].lv<tetoMan(i)}).sort((a,b)=>s.man[s.mAt[a]].lv-s.man[s.mAt[b]].lv)[0];if(o){s.tr=o;mudou=true}}
// a técnica inicial vem da linhagem. As outras, e as versões mais fortes, vêm dos manuais: marco 45 e marco 90
function tecInicial(nova){if(nova){s.tec={};s.tEq=[]}const el=LINH[s.linh.id][1];if(!s.tec[TEC_EL[el]])poeTec(el,-1)}
const nomeTec=id=>{const q=s.tec[id];return TEC[id][0]+(!q||q.t<0?'':' T'+q.t+(estrelas(id)?' '+'★'.repeat(estrelas(id)):''))};
const tecDoMan=id=>(manDe(id)[0]==='corpo'?TEC_AR:TEC_EL)[elMan(id)]; // o manual do Corpo ensina a técnica em área
function marcosDe(id){const m=s.man[id];m.mk=m.mk||0;while(m.mk<4&&nvMan(id)>=MARCOS[m.mk]){const k=m.mk++;avisa(manDe(id)[1]+(k%2?', nível '+MARCOS[k]+'. '+poeTec(elMan(id),manDe(id)[2],k===3?1:0,manDe(id)[0]==='corpo'):' chegou ao marco do nível '+MARCOS[k])+'.','ouro')}}
// lição do dia: três por dia, na ordem que o dia sortear
function liDia(){const h=hojeN();if(!s.lic||s.lic.d!==h){const l=Object.keys(LICAO.k).filter(k=>k!=='cria'||s.st.criados>4),i=l.length>3?h%l.length:0;s.lic={d:h,k:[0,1,2].map(j=>l[(i+j)%l.length]),p:{},r:{}}}return s.lic}
const licOk=k=>{const l=liDia();return !l.r[k]&&(l.p[k]||0)>=LICAO.k[k][2]}, licPronta=()=>liDia().k.filter(licOk).length;
function contaLic(k,n=1){if(!s.criado||s.nono)return;const l=liDia(),q=LICAO.k[k];if(!q||!l.k.includes(k)||l.r[k]||(l.p[k]||0)>=q[2])return;l.p[k]=Math.min(q[2],(l.p[k]||0)+n);if(l.p[k]>=q[2]){avisa('Lição do dia pronta: '+q[0]+'. Receba em Herói, Manuais.','ouro');mudou=true}}
function recebeLic(k){if(!licOk(k))return false;s.lic.r[k]=1;s.bst=(s.bst||0)+LICAO.horas*3600;mudou=true;avisa('Mente clara: compreensão em dobro por mais '+LICAO.horas+' horas.','ouro');return true}
const taxaMan=(b=true)=>BAL.estudoMan*calc().comp*(b&&s.bst>0?LICAO.mult:1);
const pedrasPor=t=>4*Math.pow(2.2,t);
// tabela de saque mostrada em "Saque"
const pecasDe=i=>{const x=QUEDA[i%12];return x==='arma'?ARMA_REP[Math.floor(i/12)%3]:x==='arma2'?ARMA2_REP[Math.floor(i/12)%3]:[x]};
const comumDe=i=>COMUNS[(i*5+Math.floor(i/12))%12]; // material comum de cada besta
const nomeQueda=i=>pecasDe(i).map(x=>PECAS[x][0]).join(' ou ');
function saqueDe(t,i){const c=calc(),f=1+c.sorte/100;return[['n_'+BESTAS[t][i][1][0],nMat('n_'+BESTAS[t][i][1][0],t),BAL.chNucleo*f],['p'+BESTAS[t][i][2],nMat('p'+BESTAS[t][i][2],t),BAL.chParte*f],[comumDe(i),nMat(comumDe(i),t),BAL.chComum*f],['sangue',nMat('sangue',t),BAL.chSangue*f],['equip',nomeQueda(i)+' Normal',BAL.chPeca*f],...(t===9&&aberto('pet')?[['ovo','Ovo de besta',BAL.chOvo*f]]:[])]}
function saqueia(t,i,m=1){const c=calc();m*=1+c.saqueP/100;const out=[];const p=Math.round(pedrasPor(t)*(.8+rnd()*.4)*m*(1+c.pedraP/100));s.pedra+=p;out.push('◆ '+num(p));
 if(t===9&&achaOvo(i,m))out.push('Ovo de '+BESTAS[9][i][0]);
 for(const [k,n,ch] of saqueDe(t,i)){if(k==='ovo')continue;let x=ch*m;let q=Math.floor(x)+(rnd()<x%1?1:0);if(!q)continue;
  if(MATS[k]){ganhaMat(k,t,q);out.push(n+' ×'+q)}
  else while(q--){const it=criaItem(pecasDe(i)[ri(pecasDe(i).length)],t);guarda(it);out.push(itNome(it))}}
 return out}
function fimLuta(r){const o=F.o,c=calc();fxe({t:'fim',r,chefe:F.chefe});F.fim=r;F.saque=[];
 if(r==='derrota'){s.ferido=true;s.st.quedas++;avisa((o.modo==='caca'?'O Auto parou: você':'Você')+' caiu diante de '+F.e.nome+'.','ruim')}
 if(r==='vitoria'){xpMaes(1);if(o.modo!=='caca')contaMis('luta',9);
  if(o.modo==='besta'||o.modo==='caca'){const k=o.t+'-'+o.i;s.st.mortes++;contaMis('caca',o.t);let m=o.modo==='caca'?BAL.lootAuto*(1+c.autoP/100):1;if(o.matilha)m*=3;if(o.poss)m*=1.8;if(o.bonus&&BESTAS[o.t][o.i][2]===tipoDia())m*=2;
   if(o.modo==='besta')s.venc[k]=(s.venc[k]||0)+1;
   const au=o.modo==='caca'&&AU,g0=Gn,p0=s.pedra;if(au)Gn=au.g;F.saque=saqueia(o.t,o.i,m);if(au){Gn=g0;au.n++;au.ped+=s.pedra-p0;au.xm+=F.xm}}
  if(o.modo==='guarda'){s.guard[o.r]=Math.max(s.guard[o.r],o.l+1);if(s.ativ==='cultivar')mudaAtiv('explorar');F.saque=saqueia(F.e.t,F.e.i,4);avisa(REG[o.r][4][o.l]+' liberado para exploração'+(o.l<5?'. O próximo local já pode ser desafiado.':'. Região completa!'+(o.r<REG.length-1?' '+REG[o.r+1][0]+' abriu.':'')),'ouro');if(o.l===5){const k=compDaReg(o.r);if(conhece(k)){F.comp=k;F.saque.push((aberto('comp')?'Nova companheira: ':'Você conheceu ')+COMP[k][0])}}}
  if(o.modo==='trib'){if(s.n<NMAX)sobe();else if((s.cav=(s.cav||0)+1)<SALAO.length){s.jade+=10;F.saque=['❖ 10','Salão '+s.cav+' de '+SALAO.length+' vencido'];avisa('Caverna Entre os Mundos: salão '+s.cav+' vencido. '+TRIB[s.cav][0]+' é o próximo.','ouro')}else{ascendePlayer();sujo();F.saque=['O Nono Céu se abriu'];avisa('Você atravessou a Caverna Entre os Mundos e ascendeu! O Mundo Imortal espera por você.','ouro')}}
  if(o.modo==='duelo'&&s.seita){const S=s.seita;if(vsLider()){S.c++;S.riv=0;F.saque=['Novo cargo: '+fem(CARGO[S.c][0]),'Manuais da seita sem custo'];avisa('Você agora lidera: '+SEITA[S.el][0]+'!','ouro');
   if(s.comp[LIDER]==null){conhece(LIDER);s.comp[LIDER]=100;F.comp=LIDER;F.saque.push((aberto('comp')?'Nova companheira: ':'Você conheceu ')+COMP[LIDER][0]+', com 100 de favor')}}else if(o.i<2){const q=BAL.dueloMerito*(S.c+1);S.riv=o.i+1;daMerito(q);F.saque=['+'+q+' de mérito']}else{const rc=reconq();S.c++;S.riv=0;const q=rc?pagaReconq():0;F.saque=['Novo cargo: '+fem(CARGO[S.c][0]),'Manuais até T'+tierCargo(),...(q?['+'+num(q)+' de mérito de outra vida']:[])];avisa(fem('Promovido')+' a '+fem(CARGO[S.c][0])+'!','ouro');if(s.vidas.length&&proxCargo()){S.dia=null;S.nv=1;quadro();avisa('Seis missões novas no pavilhão.','ouro')} /* de volta de outra vida, subir de cargo renova o quadro do dia */}}
  if(o.modo==='pal'&&o.i===s.pal.g){const p=PALACIO.premio,m=1+Math.floor(o.i/4);s.pal.g++;s.selo+=p.selo*m;for(let k=0;k<4;k++)s.fr[k]+=p.fr*m;s.jade+=p.jade;F.saque=['❖ '+p.jade,p.selo*m+' selos',p.fr*m+' frutos de cada ordem'];avisa(F.e.nome+' abriu passagem.','ouro');if(s.pal.g%4===0)avisa(PALACIO.l[o.i>>2][0]+' é seu!'+(s.pal.g<NGUA?' O caminho até '+PALACIO.l[(o.i>>2)+1][0]+' se abriu.':''),'ouro');confereCC()}
  if(o.modo==='torre'){s.torre++;const p=Math.round(20*Math.pow(1.12,s.torre));s.pedra+=p;F.saque=['◆ '+num(p)];if(s.torre%5===0){s.jade+=3;F.saque.push('❖ 3')}
   if(s.torre%10===0&&s.torre<VOZ_ANDAR){F.voz=VOZ_FALA[s.torre/10-1]}if(s.torre>=VOZ_ANDAR&&conhece(VOZ)){F.comp=VOZ;F.saque.push((aberto('comp')?'Nova companheira: ':'Você conheceu ')+COMP[VOZ][0])}}
 }
 for(const k of ['queima'])F[k]=0;checaConq();sujo()}
const tipoDia=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)%TIPOS.length;
// ---- exploração ----
// os 48 locais formam uma linha só, do T0 ao T9: cada guardião é mais forte que o anterior, também de uma região para outra
const LOCAIS=Array.from({length:REG.length*6},(_,k)=>Math.floor(k*10/(REG.length*6)));
const tierLocal=(r,l)=>LOCAIS[r*6+l], tiersReg=r=>[tierLocal(r,0),tierLocal(r,5)];
const indGuarda=(r,l)=>{const k=r*6+l,t=LOCAIS[k],a=LOCAIS.indexOf(t),n=LOCAIS.lastIndexOf(t)-a;return Math.round((k-a)/n*(NB_T-1))};
// força do guardião: [tier, besta, reforço]. O chefe vale um pouco mais, sem passar do local seguinte
const forcaGuarda=(r,l)=>[tierLocal(r,l),indGuarda(r,l),l===5?{f:BAL.guardiaoChefe,hp:BAL.chefeHp}:r||l?{f:BAL.guardiao,hp:BAL.guardaHp}:{f:BAL.guardiaoPrimeiro}];
// cada local tem um material próprio; duas regiões seguidas cobrem os 12
const especial=(r,l)=>['minerio','erva','cristal','raiz','ferro','flor','prata','jade','cogumelo','tinta','rubi','seda'][(r*6+l)%12];
const nvLoc=(r,l)=>Math.min(10,Math.floor(Math.sqrt((s.loc[r+'-'+l]||0)/4))), proxLoc=n=>4*n*n;
const segExpl=()=>BAL.explorarSeg/(1+calc().explP/100);
function achado(){const {r,l}=s.exp,t=tierLocal(r,l),c=calc(),lk=r+'-'+l,m=1+s.fam[r]/200+c.saqueP/100+nvLoc(r,l)*.015;contaMis('busca',t);s.loc[lk]=(s.loc[lk]||0)+1;
 s.fam[r]=Math.min(100,s.fam[r]+BAL.famBusca*(1+c.famP/100));
 const pri=!s.st.achados;if(!pri&&rnd()>=BAL.achaChance)return;s.st.achados++; // a primeira busca da jornada sempre acha o material do local, para não travar o guia
 const q=()=>{const x=(1+rnd()*2)*m;return Math.max(1,Math.floor(x))};
 const k=pri?especial(r,l):pesado([...COMUNS,'pedra','besta','pilula','manual','equip'],x=>(COMUNS.includes(x)?(x===especial(r,l)?32:4):{pedra:11,besta:7,pilula:2.5,manual:.7,equip:2}[x])*('pilula manual tec equip'.includes(x)?1+c.sorte/50:1));
 let m1;if(MATS[k]){const n=q();ganhaMat(k,t,n);m1=nMat(k,t)+' T'+t+' ×'+n}
 else if(k==='pedra'){const p=Math.round(pedrasPor(t)*2*m*(1+c.pedraP/100));s.pedra+=p;m1='◆ '+num(p)+' em um baú velho'}
 else if(k==='besta'){const i=ri(NB_T),b=besta(t,i),win=poderContra(b)*(.8+rnd()*.4)>poderE(b);if(win){ganhaMat('n_'+b.el[0],t,1);s.st.mortes++;m1='Você espantou '+b.nome+' e ficou com o núcleo'}else m1=b.nome+' fez você recuar'}
 else if(k==='pilula'){const id=RECEITA.alq[ri(RECEITA.alq.length)][0];ganhaPil(id,t,1);m1=nomeRec(id)+' T'+t}
 else if(k==='equip'){const it=criaItem(pesado(Object.keys(PECAS),()=>1),t);guarda(it);m1=itNome(it)+' ('+RAR[it.r][0]+')'}
 else if(k==='manual'){const o=MAN.filter(x=>x[2]<=t&&x[2]>=t-2&&x[2]<=limMan(x[3])),x=o.length?o[ri(o.length)]:manDe('mente0');const nv=!sabeMan(x[4]);m1=aprendeMan(x[4]);if(nv)avisa(m1,'ouro')}
 s.exp.ult=m1;mudou=true;return m1} // só item novo vira aviso (em descobre)
function localAberto(r,l){return s.guard[r]>l}
const regAberta=r=>r===0||s.guard[r-1]>=6;
function podeGuarda(r,l){return !s.nono&&l<6&&s.guard[r]===l&&regAberta(r)}
// ---- ofícios ----
const receita=id=>[...RECEITA.alq,...RECEITA.form,...RECEITA.forja].find(r=>r[0]===id), nomeRec=id=>receita(id)[1], ehPeca=id=>id.startsWith('g_'), bancaDe=id=>ehPeca(id)?'forja':RECEITA.alq.some(r=>r[0]===id)?'alq':'form';
const poeR=(o,id,t,r,q)=>{if(!r)return;const l=o[id]||(o[id]={}),v=l[t]||(l[t]=[0,0]);v[r-1]+=q}, pilQtd=(id,t,r)=>r?parR(s.pilR,id,t)[r-1]:temPil(id,t)-parR(s.pilR,id,t)[0]-parR(s.pilR,id,t)[1];
// tira do estoque: das Normais primeiro
function tiraPil(id,t,q){for(let r=0;r<3&&q>0;r++){const x=Math.min(q,pilQtd(id,t,r));s.pil[id][t]-=x;poeR(s.pilR,id,t,r,-x);q-=x}}
const ganhaPil=(id,t,q,r=0)=>{descobre('x_'+id,t);const p=s.pil[id]||(s.pil[id]={});p[t]=(p[t]||0)+q;poeR(s.pilR,id,t,r,q);ganho(nomeRec(id)+(r?' '+RAR[r][0]:'')+' T'+t,q,r?RAR[r][1]:TIER_COR[t]);mudou=true}, temPil=(id,t)=>ehPeca(id)?s.bolsa.filter(i=>i.p===id.slice(2)&&i.t===t).length:(s.pil[id]||{})[t]||0;
const temLiq=(k,t)=>(s.liq[k]||{})[t]||0;
const nvTier=t=>t===0?1:t*5, xpOf=nv=>Math.round(40*Math.pow(1.15,nv));
const esp=(b,k)=>s.of[b].esp[k]||0, pontosEsp=b=>Math.floor(s.of[b].nv/4)-Object.values(s.of[b].esp).reduce((a,x)=>a+x,0);
const tempoCria=(b,t,liq)=>(liq?2:5+4.5*t)/(1+(calc().oficP+6*esp(b,'rapidez'))/100);
function custoDe(id,el){const c=receita(id)[4];if(!el||!pedeElem(id))return c;const {nucleo,...o}=c;return{...o,['n_'+el]:nucleo}}
// elemento com mais núcleos neste tier
const elMais=t=>Object.keys(ELEM).reduce((a,b)=>tem('n_'+b,t)>tem('n_'+a,t)?b:a);
function maxCria(id,t,el){if(!el&&pedeElem(id))el=elMais(t);const c=custoDe(id,el);let m=999;for(const k in c){if(k==='liq')for(const l in c.liq)m=Math.min(m,Math.floor(temLiq(l,t)/c.liq[l]));else m=Math.min(m,Math.floor(tem(k,t)/c[k]))}return m}
const maxLiq=(l,t)=>{let m=999;const c=LIQ[l][2];for(const k in c)m=Math.min(m,Math.floor(tem(k,t)/c[k]));return m};
function paga(c,t,q,b){const ec=(calc().econ+5*esp(b,'economia'))/100;let n=0;for(let i=0;i<q;i++)if(rnd()>=ec)n++;
 const pg={};for(const k in c){if(k==='liq')for(const l in c.liq){s.liq[l][t]-=c.liq[l]*n;pg['l_'+l]=c.liq[l]*n}else{ganhaMat(k,t,-c[k]*n);pg[k]=c[k]*n}}return pg}
// ---- espaços: estudos e criações andam ao mesmo tempo, cada tipo com os seus. O que passa disso espera ----
const nVagas=est=>VAGAS[est?'est':'cria'].filter(r=>maior(s.recorde)>=r).length, jobsDe=est=>s.fila.filter(j=>!!j.est===!!est), vagas=est=>jobsDe(est).slice(0,nVagas(est));
const mesmoJob=(a,b)=>!!a.est===!!b.est&&a.id===b.id&&a.t===b.t&&a.b===b.b&&a.rec===b.rec&&!!a.liq===!!b.liq&&a.el===b.el;
const semVaga=(est,j)=>jobsDe(est).length>=nVagas(est)+VAGAS.espera&&!(j&&s.fila.some(x=>mesmoJob(x,j)));
// o mesmo trabalho soma no espaço que já ocupa. pg guarda o que foi pago, para devolver se cancelar
function poeJob(j,pg){const o=s.fila.find(x=>mesmoJob(x,j));if(o){if(pg){const f=o.q/(o.q0||o.q);for(const k in o.pg||{})o.pg[k]*=f;o.pg=o.pg||{};for(const k in pg)o.pg[k]=(o.pg[k]||0)+pg[k]}o.q+=j.q;o.q0=o.q;if(j.novo)o.novo=true}else s.fila.push({...j,ac:0,q0:j.q,pg,k:s.prox++});mudou=true;return true}
function cancela(k){const i=s.fila.findIndex(j=>j.k===k);if(i<0)return false;const j=s.fila[i];s.fila.splice(i,1);if(j.est)ganhaMat(j.id,j.t,j.q);else for(const m in j.pg||{}){const q=Math.floor(j.pg[m]*j.q/(j.q0||j.q)+1e-6);if(q>0){if(m.startsWith('l_')){const l=m.slice(2),o=s.liq[l]||(s.liq[l]={});o[j.t]=(o[j.t]||0)+q}else ganhaMat(m,j.t,q)}}mudou=true;return true}
// por que não deu para criar, na ordem em que o jogador resolve
function porqueCria(id,t,liq){t=+t;const b=liq?LIQ[id][3]:bancaDe(id),n=(liq?LIQ[id][0]:nomeRec(id))+' T'+t;
 if(!liq&&!sabe(id,t))return 'Você ainda não sabe a receita: '+n+'. '+(podeDescobrir(t)?'Descubra em Estudar.':semTier(t));
 if(s.of[b].nv<nvTier(t))return n+' abre no nível '+nvTier(t)+' de '+OFICIO[b][0].toLowerCase()+'.';
 if((liq?maxLiq(id,t):maxCria(id,t,pedeElem(id)?elMais(t):undefined))<1)return 'Faltam materiais para '+n+'.';
 return semVaga(false)?'Os espaços de criação estão cheios.':'Não deu para criar agora. Confira a quantidade e os materiais.'}
function cria(id,t,q,liq,el){const b=liq?LIQ[id][3]:bancaDe(id);if(!liq&&!sabe(id,t))return false;if(!liq&&pedeElem(id)&&!el)el=elMais(t);q=Math.min(q,liq?maxLiq(id,t):maxCria(id,t,el));if(q<1||s.of[b].nv<nvTier(t))return false;const j={id,t,q,b,liq:!!liq,el};if(semVaga(false,j))return false;return poeJob(j,paga(liq?LIQ[id][2]:custoDe(id,el),t,q,b))}
// ---- receitas: cada uma é descoberta por tier, estudando materiais que ela usa ----
const chRec=(id,t)=>(ehPeca(id)?id.slice(2):id)+t, sabe=(id,t)=>!!s.des[chRec(id,t)];
// só dá para descobrir receitas do seu tier (grande reino) para baixo; as já descobertas continuam valendo
const podeDescobrir=t=>t<=maior();
const usaItem=(id,k)=>{const c=receita(id)[4];return k!=='liq'&&!!c[k.startsWith('n_')?'nucleo':k]};
const porAchar=(b,k,t)=>RECEITA[b].filter(r=>usaItem(r[0],k)&&!sabe(r[0],t));
// domínio: depois de descoberta, estudar só aquela receita. Cada acerto vale 1 ponto, até 100
const domDe=(id,t)=>s.dom[chRec(id,t)]||0;
function estudaRec(id,k,t,q){const b=bancaDe(id);q=Math.min(q,tem(k,t));if(q<1||!sabe(id,t)||!usaItem(id,k)||domDe(id,t)>=ESTUDO.dominio||s.of[b].nv<nvTier(t))return false;const j={id:k,t,q,b,est:true,rec:id};if(semVaga(true,j))return false;ganhaMat(k,t,-q);return poeJob(j)}
function umDominio(j){const k=chRec(j.rec,j.t);if(domDe(j.rec,j.t)<ESTUDO.dominio){const ac=rnd()<ESTUDO.domChance;s.of[j.b].xp+=ac?xpEstudo(j.b,j.t,false)*ESTUDO.xpMestria/ESTUDO.xpFalha:xpEstudo(j.b,j.t,false);
  if(ac){s.dom[k]=domDe(j.rec,j.t)+1;if(s.dom[k]>=ESTUDO.dominio)avisa('Você dominou a receita: '+nomeRec(j.rec)+' T'+j.t+'!','ouro')}}else j.q++; // outra pesquisa na fila já completou: devolve tudo
 if(domDe(j.rec,j.t)>=ESTUDO.dominio&&j.q>1){ganhaMat(j.id,j.t,j.q-1);j.q=1}sobeOf(j.b)}
const xpEstudo=(b,t,acha)=>(acha?ESTUDO.xpAcha:ESTUDO.xpFalha)*Math.pow(1.6,t)*(1+.08*esp(b,'mestre')+calc().ofXpP/100);
function estudaItem(b,k,t,q){q=Math.min(q,tem(k,t));if(q<1||s.of[b].nv<nvTier(t)||ABRE[b]&&!aberto(b)||!podeDescobrir(t)||!RECEITA[b].some(r=>usaItem(r[0],k)))return false;const j={id:k,t,q,b,est:true,novo:porAchar(b,k,t).length>0};if(semVaga(true,j))return false;ganhaMat(k,t,-q);return poeJob(j)}
function umEstudo(j){const l=porAchar(j.b,j.id,j.t),nv1=!RECEITA[j.b].some(r=>[...Array(10).keys()].some(t=>sabe(r[0],t))),az=nv1?s.of[j.b].az=(s.of[j.b].az||0)+1:0,acha=l.length>0&&(rnd()<ESTUDO.chance||az>=ESTUDO.garante); // a primeira receita de cada bancada tem garantia
 s.of[j.b].xp+=xpEstudo(j.b,j.t,acha);
 if(acha){const x=l[ri(l.length)];s.des[chRec(x[0],j.t)]=1;delete s.est[chRec(x[0],j.t)];avisa('Receita descoberta: '+x[1]+' T'+j.t+'!','ouro')}
 if(j.novo&&!porAchar(j.b,j.id,j.t).length&&j.q>1){ganhaMat(j.id,j.t,j.q-1);j.q=1;avisa(nMat(j.id,j.t)+' T'+j.t+' não tem mais nada a revelar aqui. O resto voltou para a bolsa.')} // descobriu tudo: devolve a sobra
 sobeOf(j.b)}
const segJob=j=>j.est?(ESTUDO.seg+ESTUDO.segT*j.t)/(1+(calc().oficP+6*esp(j.b,'rapidez'))/100):tempoCria(j.b,j.t,j.liq);
function fazUm(j){const c=calc();let n=1;if(j.est)return j.rec?umDominio(j):umEstudo(j);if(rnd()<(c.dobra+5*esp(j.b,'qualidade')+(!j.liq&&!temRar(j.id)?domDe(j.id,j.t)*ESTUDO.domDobra/ESTUDO.dominio:0))/100)n=2;
 if(j.liq){descobre('l_'+j.id,j.t);const l=s.liq[j.id]||(s.liq[j.id]={});l[j.t]=(l[j.t]||0)+n}else if(ehPeca(j.id))while(n--){const it=criaItem(j.id.slice(2),j.t,s.of.forja.nv,j.el,domDe(j.id,j.t));it.fj=1;guarda(it)}else if(PIL[j.id])while(n--)ganhaPil(j.id,j.t,1,sorteiaR(s.of.alq.nv,domDe(j.id,j.t)));else ganhaPil(j.id,j.t,n);
 s.st.criados++;contaMis('cria',9);const o=s.of[j.b];o.xp+=(j.liq?3:12)*Math.pow(1.6,j.t)*(1+.08*esp(j.b,'mestre')+calc().ofXpP/100);sobeOf(j.b)}
function sobeOf(b){const o=s.of[b],j={b};while(o.nv<60&&o.xp>=xpOf(o.nv)){o.xp-=xpOf(o.nv);o.nv++;if(o.nv===PROVA.nv&&mestraVeio(b))avisa('Alguém está mexendo na sua bancada de '+OFICIO[b][0]+'.','ouro');avisa(OFICIO[j.b][0]+' chegou ao nível '+o.nv)}mudou=true}
const nPlacas=()=>1+(calc().placas||0);
// cada tipo de placa só pode ser usado uma vez por dia (vira à meia-noite e continua valendo depois de renascer)
const plHoje=()=>{const d=hojeN();if(!s.plq||s.plq.d!==d)s.plq={d,k:{},r:0};return s.plq}, plUsada=k=>!!plHoje().k[k];
const melhorPl=k=>{for(let t=Math.min(9,maior());t>=0;t--)if(temPil(k,t))return t;return -1}, missaoPl=()=>aberto('form')&&(plUsada('reuniao')||melhorPl('reuniao')>=0||[...Array(10).keys()].some(t=>sabe('reuniao',t)));
const podePil=(id,t)=>t===maior()?Math.min(temPil(id,t),PIL_MAX-pilN(id,t)):0;
function toma(id,t,r,q=1){(s.per[id]||(s.per[id]={}))[t]=pilN(id,t)+q;poeR(s.perR,id,t,r,q);s.pil[id][t]-=q;poeR(s.pilR,id,t,r,-q)}
function usaPil(id,t,r=0){if(!temPil(id,t))return;
 if(PIL[id]){if(t<maior()){avisa('Seu corpo já passou desse reino: pílulas T'+t+' não fazem mais efeito.','ruim');return}if(t>maior()){avisa('Forte demais para você. Espere chegar a '+REINOS[t]+'.','ruim');return}
  if(!podePil(id,t)){avisa('Você já tomou as '+PIL_MAX+' deste tier.','ruim');return}if(pilQtd(id,t,r)<1)return;
  const v=pilVale(id,r);toma(id,t,r);sujo();avisa('+'+numP(v)+' '+PIL[id][3]);return}
 if(t>maior()){avisa('Placa T'+t+' só funciona a partir de '+REINOS[t]+'.','ruim');return}
 if(plUsada(id)){avisa('Você já usou '+nomeRec(id)+' hoje. Cada tipo de placa vale uma vez por dia.','ruim');return}
 if(s.placas.length>=nPlacas()){avisa('Já há formação ativa. Espere ela acabar para não perder o efeito.','ruim');return}
 plHoje().k[id]=1;s.placas.push({k:id,t,r:BAL.placaH*3600});s.pil[id][t]--;sujo();avisa('Usou '+nomeRec(id)+' T'+t)}
const numP=v=>v<1?(+v.toFixed(2)+'').replace('.',','):num(v);
const teto=()=>custoQi()*1.01;
// encomendas só chegam quando você já sabe fazer alguma coisa naquela bancada
const sabeAlgo=b=>RECEITA[b].some(r=>{for(let t=0;t<10;t++)if(sabe(r[0],t))return true;return false});
function novaEnc(b){const tM=clamp(Math.floor(s.of[b].nv/5),0,9),l=[];for(let t=tM;t>=0&&(t>=tM-1||!l.length);t--)for(const r of RECEITA[b])if(sabe(r[0],t))l.push([r[0],t]);const [id,t]=l.length?l[ri(l.length)]:[RECEITA[b][0][0],0],q=b==='forja'?1:2+ri(4);return{id,t,q,ped:Math.round(pedrasPor(t)*q*(b==='forja'?16:5)),jade:rnd()<.25?1:0}}
function entrega(b,k){const e=s.enc[b][k];if(!e||temPil(e.id,e.t)<e.q)return;if(ehPeca(e.id))for(let z=0;z<e.q;z++){const i=s.bolsa.filter(i=>i.p===e.id.slice(2)&&i.t===e.t).sort((a,b)=>itNota(a)-itNota(b))[0];s.bolsa=s.bolsa.filter(x=>x!==i)}else tiraPil(e.id,e.t,e.q);s.pedra+=e.ped;s.jade+=e.jade;s.of[b].xp+=e.q*10*Math.pow(1.6,e.t);s.enc[b][k]=novaEnc(b);avisa('Encomenda entregue: ◆ '+num(e.ped)+(e.jade?' e ❖ 1':''))}
// ---- mundo ----
// qualquer elemento, até o tier do seu grande reino, com seita ou sem
const limMan=()=>maior();
const ofertaMan=m=>({k:'man',id:m[4],t:m[2],q:1,preco:Math.round(60*Math.pow(2.6,m[2]))});
function ofertaAleatoria(t,l=['mat','pil','man','eq'],el){const k=pesado(l,x=>({mat:4,pil:2,man:1.3,eq:2})[x]),p=pedrasPor(t);
 if(k==='mat'){const l=[...COMUNS,'sangue'],m=l[ri(l.length)],q=5+ri(10);return{k,m,t,q,preco:Math.round(p*q*.7)}}
 if(k==='pil'){const id=RECEITA.alq[ri(RECEITA.alq.length)][0];return{k,id,t,q:1+ri(3),preco:Math.round(p*9)}}
 if(k==='man'){const o=MAN.filter(m=>!sabeMan(m[4])&&m[2]<=limMan(m[3])&&m[2]>=limMan(m[3])-1);if(o.length)return ofertaMan(o[ri(o.length)])}
 if(k==='man')return ofertaAleatoria(t,['mat','pil'],el);
 const it=criaItem(pesado(Object.keys(PECAS),()=>1),t,0,el&&rnd()<.6?el:undefined);return{k:'eq',it,t,q:1,preco:Math.round(p*8*(1+it.r*it.r))}}
function nomeOf(o){return o.k==='mat'?nMat(o.m,o.t)+' T'+o.t+' ×'+o.q:o.k==='pil'?nomeRec(o.id)+(o.r?' '+RAR[o.r][0]:'')+' T'+o.t+' ×'+o.q:o.k==='man'?'Manual: '+manDe(o.id)[1]:itNome(o.it)+' ('+RAR[o.it.r][0]+')'}
function recebe(o){if(o.k==='mat')ganhaMat(o.m,o.t,o.q);else if(o.k==='pil')ganhaPil(o.id,o.t,o.q,o.r||0);else if(o.k==='man')avisa(aprendeMan(o.id));else guarda(o.it);sujo()}
function loja(c){const l=s.lojas[c];if(l&&l.r>0&&l.it.length>=10)return l;const top=maior();const it=Array.from({length:10},(_,j)=>ofertaAleatoria(Math.max(0,top-ri(2)),j<6?['mat','pil']:['eq'],CID[c][6]));if(!sabeMan('mente0'))it[0]=ofertaMan(manDe('mente0'));return s.lojas[c]={r:BAL.loja,it}}
// livraria: só em algumas cidades. Metade do acervo puxa para o tier máximo que você pode comprar
function livraria(c){const l=s.livr[c];if(l&&l.r>0)return l;const it=[],els=Object.keys(ELEM),usa=new Set();for(let z=0;z<200&&it.length<8;z++){const e=els[ri(9)],t=Math.max(0,limMan(e)-(it.length<5?0:1+ri(2))),o=MAN.filter(m=>m[3]===e&&m[2]===t&&!sabeMan(m[4])&&!usa.has(m[4]));if(!o.length)continue;const m=o[ri(o.length)];usa.add(m[4]);it.push(ofertaMan(m))}return s.livr[c]={r:BAL.livraria,it}}
function compraMan(c,i){const o=livraria(c).it[i];if(!o||sabeMan(o.id)||o.t>limMan(manDe(o.id)[3])||s.pedra<o.preco)return false;s.pedra-=o.preco;livraria(c).it[i]=null;recebe(o);return true}
// ---- viagem ----
// caminho pelas estradas: o mais curto entre duas cidades, como lista de pontos em % do mapa
const passoM=(p,q)=>Math.hypot((p[0]-q[0])*16/9,p[1]-q[1]), compM=l=>l.slice(1).reduce((a,p,i)=>a+passoM(l[i],p),0), _rt={};
function rotaC(a,b){const k=a+'-'+b;if(_rt[k])return _rt[k];const D={[a]:[0,[CID[a][3]]]},ok=new Set();for(;;){let u=null;for(const x in D)if(!ok.has(x)&&(u==null||D[x][0]<D[u][0]))u=x;if(u==null||+u===b)break;ok.add(u);for(const e in ESTRADAS){const [x,y]=e.split('-');if(x!==u&&y!==u)continue;const v=x===u?y:x,p=x===u?ESTRADAS[e]:[...ESTRADAS[e]].reverse(),d=D[u][0]+compM(p);if(!D[v]||d<D[v][0])D[v]=[d,[...D[u][1],...p.slice(1)]]}}return _rt[k]=D[b][1]}
function pontoRota(l,f){let r=compM(l)*clamp(f,0,1);for(let i=1;i<l.length;i++){const d=passoM(l[i-1],l[i]);if(r<=d||i===l.length-1){const t=d?Math.min(1,r/d):0;return[l[i-1][0]+(l[i][0]-l[i-1][0])*t,l[i-1][1]+(l[i][1]-l[i-1][1])*t]}r-=d}return l[0]}
const distC=(a,b)=>compM(rotaC(a,b));
const [dMin,dMax]=(()=>{const l=[];CID.forEach((_,a)=>CID.forEach((_,b)=>{if(a<b)l.push(distC(a,b))}));return[Math.min(...l),Math.max(...l)]})();
const segViagem=(a,b)=>60*5*Math.round((BAL.viagemMin+(distC(a,b)-dMin)/(dMax-dMin)*(BAL.viagemMax-BAL.viagemMin))/5);
const cidDoEl=el=>CID.findIndex(c=>c[6]===el);
function viaja(b){if(!aberto('viagem')||s.via||b===s.cid||!CID[b])return false;const q=segViagem(s.cid,b);s.via={de:s.cid,para:b,r:q,tot:q,on:0,ev:sorteiaEv(q)};mudou=true;return true}
// dar meia-volta leva o mesmo tempo que já foi andado
function meiaVolta(){const v=s.via;if(!v)return;s.via={...v,de:v.para,para:v.de,r:v.tot-v.r};mudou=true}
function chega(){const c=s.via.para;s.cid=c;s.visC[c]=1;s.via=null;s.chegou=1;/* bolinha nos Avisos até abrir, mesmo se a chegada foi com o jogo fechado */if(s.seita)for(const m of s.seita.mis)if(m.on&&m.k==='carta'&&m.c===c)m.p=1;avisa('Você chegou: '+CID[c][0]+'.','ouro')}
// ---- seita ----
const naCid=c=>!s.via&&s.cid===c, naSeita=()=>!!s.seita&&naCid(cidDoEl(s.seita.el));
function novaMissao(k){const S=s.seita,[,,,a,b]=MISSAO[k],m={k,t:Math.max(0,maior()-1),p:0,on:k==='vigia'?0:1}; /* a guarda só conta depois que você manda começar */
 m.q=a+ri(b-a+1);if(k==='caca'||k==='entrega')m.q=Math.round(m.q/5)*5;if(k==='busca')m.q=Math.round(m.q/10)*10;if(k==='entrega')m.m=COMUNS[ri(12)];if(k==='vigia')m.q*=3600;if(k==='carta'){const o=CID.map((_,i)=>i).filter(i=>i!==cidDoEl(S.el));m.c=o[ri(o.length)]}
 return m}
// mérito que a missão paga agora: cresce com o cargo
const merMis=m=>Math.round(MIS_MER[s.seita.c]*MISSAO[m.k][1]*(s.seita.c<(s.cgr||0)?MIS_VOLTA:1));
// quadro do dia: troca à meia-noite. O que ficou pronto e não foi recebido é pago na troca (menos entregas, que gastam materiais)
function quadro(){const S=s.seita,h=hojeN();if(!S||S.dia===h)return;let q=0;for(const m of S.mis)if(m.k&&!m.ok&&m.k!=='entrega'&&feitoMis(m))q+=merMis(m);if(q){daMerito(q);avisa((S.nv?'Missões que já estavam prontas: +':'Missões de ontem que ficaram prontas: +')+q+' de mérito.','ouro')}delete S.nv;
 const e=MIS_EXTRA.filter(k=>k!=='cria'||s.st.criados>4),i=h%e.length;const g=S.mis.find(m=>m.k==='vigia'&&m.on&&!m.ok&&m.p>0&&!feitoMis(m)); /* guarda no meio da meia-noite: termina no dia seguinte valendo pelo anterior, à parte da nova */S.dia=h;S.mis=[...MIS_FIXA,e[i],e[(i+1)%e.length]].map(k=>novaMissao(k));if(g)S.mis.push(Object.assign(g,{ant:1}));mudou=true}
function entraSeita(el){if(!aberto('seita')||s.seita||!naCid(cidDoEl(el)))return false;s.seita={el,c:0,mer:0,tot:0,riv:0,mis:[]};quadro();sujo();avisa('Você entrou: '+SEITA[el][0]+'.','ouro');return true}
function saiSeita(){if(!s.seita)return;avisa('Você deixou: '+SEITA[s.seita.el][0]+'.');s.seita=null;sujo()}
const feitoMis=m=>m.k==='entrega'?tem(m.m,m.t)>=m.q:m.p>=m.q;
function contaMis(k,t,n=1){if(s.nono)return;if(t>=Math.min(9,maior())-1)contaLic(k,n);if(s.seita)for(const m of s.seita.mis)if(m.on&&m.k===k&&t>=m.t&&m.p<m.q){m.p=Math.min(m.q,m.p+n);if(m.p>=m.q){avisa('Missão da seita pronta: '+MISSAO[k][0]+'. Receba em Diárias.','ouro');mudou=true}}}
function daMerito(q){s.seita.mer+=q;s.seita.tot+=q}
function entregaMis(i,quieto){const m=s.seita&&s.seita.mis[i];if(!m||m.ok||!feitoMis(m))return false;if(m.k==='entrega')ganhaMat(m.m,m.t,-m.q);const p=Math.round(pedrasPor(m.t)*40),q=merMis(m);daMerito(q);s.pedra+=p;m.ok=1;if(m.ant)s.seita.mis.splice(i,1);mudou=true;if(!quieto)avisa('+'+q+' de mérito e ◆ '+num(p),'ouro');return true}
// uma guarda por vez: a que está correndo agora
const guardaAtiva=()=>s.seita&&s.seita.mis.find(m=>m.k==='vigia'&&m.on&&!m.ok&&!feitoMis(m));
function comecaGuarda(i){const m=s.seita&&s.seita.mis[i];if(!m||m.k!=='vigia'||m.on||m.ok||guardaAtiva())return false;m.on=1;mudou=true;avisa('Guarda iniciada: '+m.q/3600+' horas.','ouro');return true}
// troca uma missão que você não quer fazer por outra, por jade
function trocaMis(i){const S=s.seita,m=S&&S.mis[i];if(!m||m.ok||m.ant||s.jade<JADE.missao)return false;s.jade-=JADE.missao;const l=Object.keys(MISSAO).filter(k=>!S.mis.some(x=>x.k===k));S.mis[i]=novaMissao(l.length?l[ri(l.length)]:m.k);mudou=true;return true}
// ---- checklist do dia ----
const segMeia=()=>{const d=new Date();return Math.max(1,Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d)/1e3))};
function pegaPresente(quieto){if(s.evento>0)return false;s.fest=hojeN();s.evento=segMeia();const l=[];for(let i=0;i<DIARIO.itens;i++){const o=ofertaAleatoria(maior());recebe(o);l.push(nomeOf(o))}s.jade+=DIARIO.jade;mudou=true;avisa('Presente do dia: '+l.join(', ')+' e ❖ '+DIARIO.jade,'ouro');return true}
const semConversa=()=>aberto('comp')?Object.keys(s.comp).filter(k=>s.comp[k]<100&&!s.asc[k]&&!(s.cdia[k]&&s.cdia[k].d===hojeN()&&s.cdia[k].c)):[];
// [chave, estado (0 falta, 1 pronta, 2 feita)] de tudo que se renova por dia
function diarias(){quadro();const l=[['presente',s.evento>0?2:1]];for(const k of liDia().k)l.push(['lic:'+k,s.lic.r[k]?2:licOk(k)?1:0]);if(s.seita)s.seita.mis.forEach((m,i)=>{if(!m.ant||feitoMis(m))l.push(['mis:'+i,m.ok?2:feitoMis(m)?1:0])}); /* a guarda de ontem não segura o dia de hoje */if(aberto('comp')&&Object.keys(s.comp).some(k=>s.comp[k]<100&&!s.asc[k]))l.push(['comp',semConversa().length?1:2]);if(missaoPl())l.push(['placa',plHoje().r?2:plUsada('reuniao')?1:0]);return l}
const diaCheio=()=>diarias().every(x=>x[1]===2), diaBonus=()=>diaCheio()&&s.dfim!==hojeN();
function falaTodas(){const l=semConversa();for(const k of l)conversa(k);if(l.length)avisa('Você conversou com '+(l.length>1?l.length+' companheiras':COMP[l[0]][0])+': +'+BAL.favorConversa+' de favor'+(l.length>1?' com cada uma.':'.'),'ouro');return l.length>0}
function pegaDia(k){const [a,b]=k.split(':');if(a==='presente')return pegaPresente();if(a==='lic')return recebeLic(b);if(a==='mis')return entregaMis(+b);if(a==='comp')return falaTodas();if(a==='placa'){if(!plUsada('reuniao')||s.plq.r)return false;s.plq.r=1;s.jade+=DIARIO.placa;mudou=true;avisa('Placa de Qi do dia: ❖ '+DIARIO.placa,'ouro');return true}if(a==='fim'&&diaBonus()){s.dfim=hojeN();s.jade+=DIARIO.fim;mudou=true;avisa('Dia completo: ❖ '+DIARIO.fim,'ouro');return true}return false}
function pegaTudo(){for(const [k,e] of diarias())if(e===1)pegaDia(k);pegaDia('fim')}
// rivais: 3 por cargo; o terceiro é o exame, que pede mérito total e promove
const proxCargo=()=>s.seita&&CARGO[s.seita.c+1];
// o duelo final: no último degrau não há rivais nem mérito, só a líder. Se ela já ascendeu, quem luta é o eco que ela deixou
const vsLider=()=>!!s.seita&&s.seita.c===CARGO.length-2, ehLider=()=>!!s.seita&&s.seita.c>=CARGO.length-1;
function rivalDe(i){if(vsLider()){const L=EST*9+BAL.liderEst,f=(1+BAL.inimigoTier*9)*BAL.liderF*Math.pow(BAL.mundo[9],BAL.mundoDuelo);return{nome:(s.asc[LIDER]?'Eco de ':'')+COMP[LIDER][0],el:[s.seita.el],tipo:COMP[LIDER][1],ico:'@'+LIDER,t:9,i:5,max:BAL.inimigoHp*gI(L)*f*1.3,atk:BAL.inimigoAtk*gI(L)*f,def:BAL.inimigoDef*gI(L)*f,vel:52}}
 /* os rivais são do tier do manual que o cargo seguinte libera: não dá para ganhar um manual acima do seu tier sem ter força para ele */const S=s.seita,R=Math.min(9,S.c+2),L=EST*R+BAL.duelo[i],f=(1+BAL.inimigoTier*R)*BAL.dueloF*Math.pow(BAL.mundo[R],BAL.mundoDuelo),h=Object.keys(ELEM).indexOf(S.el)*5+R*3+i;
 return{nome:DISC[h%DISC.length],el:[S.el],tipo:i===2?'Examinador':CARGO[S.c][0],ico:DISC_ICO[h%DISC_ICO.length],rv:(x=>x<5?'disc':x<6?'diac':x<8?'anci':'vice')(i===2?R:S.c),t:R,i:0,max:BAL.inimigoHp*gI(L)*f*1.15,atk:BAL.inimigoAtk*gI(L)*f,def:BAL.inimigoDef*gI(L)*f,vel:12+4*R+i}}
// cargo que você já teve em outra vida: o exame não espera o mérito, só pede força. A promoção paga o mérito que faltava, uma vez por vida
const reconq=()=>!!s.seita&&s.seita.c+1<=(s.cgr||0)&&s.seita.c+1<CARGO.length-1;
const podeDuelo=i=>vsLider()?naSeita()&&i===0:naSeita()&&!!proxCargo()&&s.seita.riv===i&&(i<2||reconq()||s.seita.tot>=proxCargo()[1]);
function pagaReconq(){const S=s.seita,v=CARGO[S.c][1],f=Math.max(0,v-S.tot),q=Math.max(0,Math.min(f,v-(s.mrg||0)));S.tot+=f;S.mer+=q;s.mrg=Math.max(s.mrg||0,v);return q}
// ---- altar: sacrifica material excedente por bônus pequenos ----
const custoAltar=n=>Math.round(BAL.altarBase*Math.pow(BAL.altarCresce,n)), valorAltar=t=>Math.pow(BAL.altarTier,t);
const totAltar=n=>{let a=0;for(let i=0;i<n;i++)a+=custoAltar(i);return a}, ALTAR_TETO=totAltar(BAL.altarMax);
function nvAltar(k){let x=s.altar[k]||0,n=0;while(n<BAL.altarMax&&x>=custoAltar(n)-1e-6)x-=custoAltar(n++);return n}
const progAltar=k=>{const n=nvAltar(k);return n>=BAL.altarMax?[1,1]:[(s.altar[k]||0)-totAltar(n),custoAltar(n)]};
// o que sairia da bolsa: do tier mais baixo até 'ate', guardando 'res' de cada, e sem passar do nível máximo
function oferta(k,ate,res){const l=[];let falta=ALTAR_TETO-(s.altar[k]||0),q=0,v=0;for(let t=0;t<=ate;t++)for(const m of ALTAR.find(a=>a[0]===k)[5]){const n=Math.min(tem(m,t)-res,Math.ceil(falta/valorAltar(t)));if(n>0&&falta>0){l.push([m,t,n]);q+=n;v+=n*valorAltar(t);falta-=n*valorAltar(t)}}return{l,q,v}}
function oferece(k,ate,res){if(!naSeita())return 0;const o=oferta(k,ate,res),a=nvAltar(k);if(!o.q)return 0;for(const [m,t,n] of o.l)ganhaMat(m,t,-n);s.altar[k]=Math.min(ALTAR_TETO,(s.altar[k]||0)+o.v);const b=nvAltar(k);sujo();if(b>a)avisa(ALTAR.find(x=>x[0]===k)[1]+' chegou ao nível '+b+'.','ouro');return o.q}
const custoMer=t=>ehLider()?0:t?Math.round(BAL.meritoMan*Math.pow(BAL.meritoManCresce,t-1)):30, tierCargo=()=>s.seita?Math.min(9,s.seita.c+1):0;
function aprendeSeita(id){const m=manDe(id),q=custoMer(m[2]);if(!naSeita()||sabeMan(id)||m[3]!==s.seita.el||m[2]>tierCargo()||s.seita.mer<q)return false;s.seita.mer-=q;avisa(aprendeMan(id),'ouro');return true}
const precoN=(o,n)=>Math.ceil(o.preco/o.q*n);
function compra(c,i,n=1){const o=loja(c).it[i];if(!o)return false;n=Math.min(n,o.q);const p=precoN(o,n);if(s.pedra<p)return false;s.pedra-=p;const x={...o,q:n};if(n===o.q)loja(c).it[i]=null;else{o.preco-=p;o.q-=n}recebe(x);if(o.k!=='man')avisa('Comprou '+nomeOf(x));return true}
const vendaIt=i=>Math.round(pedrasPor(i.t)*1.5*(1+i.r*i.r)), vendaMat=(t,q)=>Math.floor(pedrasPor(t)*.2*q);
function vende(l){const v=l.reduce((a,i)=>a+vendaIt(i),0);s.bolsa=s.bolsa.filter(i=>!l.includes(i));s.pedra+=v;if(l.length)avisa('Vendeu '+l.length+(l.length>1?' peças':' peça')+' por ◆ '+num(v))}
function vendeMat(k,t){const q=tem(k,t);if(!q)return;ganhaMat(k,t,-q);s.pedra+=vendaMat(t,q);avisa('Vendeu '+q+' × '+nMat(k,t)+' T'+t+' por ◆ '+num(vendaMat(t,q)))}
const custoPred=(c,n=s.pred[c+':'+predDe(c)]||0)=>Math.round(120*Math.pow(2.3,CID[c][1])*Math.pow(1.7,n));
// saves de quando toda cidade tinha as três construções: o melhor nível de cada uma vai para a cidade que a tem agora, e as pedras do resto voltam
function umPorCidade(){const at={},l=Object.keys(s.pred).filter(k=>{const [c,p]=k.split(':');return !PREDIOS[p]||PREDIOS[p][4]!==+c});if(!l.length)return;let v=0;
 for(const p in PREDIOS){const g=Object.keys(s.pred).filter(k=>k.endsWith(':'+p)).sort((a,b)=>s.pred[b]-s.pred[a]);if(!g.length)continue;at[PREDIOS[p][4]+':'+p]=s.pred[g[0]];for(const k of g.slice(1))for(let n=0;n<s.pred[k];n++)v+=Math.round(120*Math.pow(2.3,CID[+k.split(':')[0]][1])*Math.pow(1.7,n))}
 s.pred=at;s.pedra+=v;_c=null;avisa('Agora cada cidade tem um terreno diferente. Seus melhores níveis foram mantidos'+(v?', e o resto voltou como ◆ '+num(v):'')+'.','ouro')}
function constroi(c){const p=predDe(c),k=c+':'+p,n=s.pred[k]||0,q=custoPred(c);if(!p||n>=10||s.pedra<q)return false;s.pedra-=q;s.pred[k]=n+1;sujo();avisa(PREDIOS[p][0]+' em '+CID[c][0]+': nível '+(n+1));return true}
// só peças e pílulas Raras ou Épicas. Pílula no seu tier (é a que faz efeito); peça no seu tier ou um acima
function novoLote(d=1){const m=maior(),rr=rnd()<BAL.leilaoEpico?2:1;let o;if(rnd()<.5){const id=RECEITA.alq[ri(RECEITA.alq.length)][0],q=rr===2?1:1+ri(3);o={k:'pil',id,t:m,q,r:rr,preco:Math.round(pedrasPor(m)*BAL.leilaoPreco.pil[rr]*q)}}else{const t=clamp(m+ri(2),0,9),it=criaItem(pesado(Object.keys(PECAS),()=>1),t,0);it.r=rr;it.lei=1;o={k:'eq',it,t,q:1,preco:Math.round(pedrasPor(t)*BAL.leilaoPreco.eq[rr])}}
 const base=Math.max(5,Math.round(o.preco*.4));return{x:1,o,lance:base,meu:false,npc:'',max:Math.round(o.preco*(.6+rnd()*.9)),r:Math.round(BAL.leilao*d)}}
const NPCS=['Mestre Gu','Senhora Lan','Mercador Pei','Jovem Mestre Ouyang','Dama Velada','Velho Fen'];
const proxLance=l=>Math.ceil(l.lance*1.12);
function lanca(i){const l=s.leilao[i],v=proxLance(l);if(!l||l.meu||s.pedra<v)return false;s.pedra-=v;l.lance=v;l.meu=true;l.r=Math.max(l.r,300);mudou=true;return true}
// ---- companheiras: dois pedidos por dia cada, e a primeira conversa do dia também conta ----
const hojeN=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
function conhece(k){if(k<0||s.comp[k]!=null)return false;s.comp[k]=0;sujo();avisa('Você conheceu '+COMP[k][0]+', '+COMP[k][1].toLowerCase()+'.','ouro');return true}
const compDaReg=r=>COMP.findIndex(q=>q[3]===r), compDaCid=c=>COMP.findIndex(q=>q[8]===c);
function diaDe(k){const h=hojeN(),d=s.cdia[k];if(d&&d.d===h)return d;const f=s.comp[k]||0,t=Math.max(0,maior()-1),fav=COMP[k][7],l=COMUNS.filter(m=>m!==fav),q=(m,i)=>Math.max(3,Math.round(BAL.pedidoQtd[i]*(1+f/100)*(.85+rnd()*.3)*(BAL.pedidoPeso[m]||1))),m0=l[ri(l.length)];
 return s.cdia[k]={d:h,c:0,p:[{m:m0,t,q:q(m0,0)},{m:fav,t,q:q(fav,1)}]}}
function daFavor(k,v){const f0=s.comp[k];s.comp[k]=Math.min(100,+(s.comp[k]+v*(1+calc().afeP/100)).toFixed(2));if(s.nono&&f0<100&&s.comp[k]>=100){s.ccv.push(+k);avisa(COMP[k][0]+' agora luta com você no céu!','ouro')}sujo();checaConq()}
const podePedido=(k,i)=>{if(!aberto('comp'))return false;const p=diaDe(k).p[i];return s.comp[k]!=null&&s.comp[k]<100&&!p.ok&&tem(p.m,p.t)>=p.q};
function entregaComp(k,i){if(!podePedido(k,i))return false;const p=diaDe(k).p[i];ganhaMat(p.m,p.t,-p.q);p.ok=1;daFavor(k,BAL.favorPedido[i]);return true}
function conversa(k){if(!aberto('comp'))return false;const d=diaDe(k);if(d.c)return false;d.c=1;contaD('fala');if(s.comp[k]<100)daFavor(k,BAL.favorConversa);return true}
// no céu o favor continua: a conversa do dia, um presente em cristais e um em jade. Com 100 ela passa a contar: nível, talento, pet, ruínas, relíquia
const presCr=()=>Math.max(40,Math.round(taxaCr()*10)), PRES_JADE=3, podePres=(k,i)=>s.nono&&s.comp[k]!=null&&s.comp[k]<100&&!(diaDe(k).g||[])[i]&&(i?s.jade>=PRES_JADE:s.cr>=presCr());
function presenteia(k,i){if(!podePres(k,i))return false;if(i)s.jade-=PRES_JADE;else s.cr-=presCr();const d=diaDe(k);d.g=d.g||[];d.g[i]=1;daFavor(k,BAL.favorPedido[i]);return true}
function presTodas(i){let n=0;for(const k of Object.keys(s.comp).sort((a,b)=>s.comp[b]-s.comp[a]))if(presenteia(+k,i))n++;if(n)avisa(n+(n>1?' companheiras presenteadas':' companheira presenteada')+': +'+BAL.favorPedido[i]+' de favor'+(n>1?' com cada uma.':'.'),'ouro');return n}
// ascender: com 100 de favor, ela vai na frente e espera no Mundo Imortal, o novo jogo depois do estágio 100 (ainda por criar). O bônus continua e nada se perde ao renascer
const podeAscender=k=>aberto('comp')&&s.comp[k]>=100&&!s.asc[k], noImortal=()=>!!s.imortal;
function ascende(k){if(!podeAscender(k))return false;s.asc[k]=1;sujo();avisa(COMP[k][0]+' ascendeu e espera por você no Mundo Imortal.','ouro');return true}
// provas das três mestras. A peça da forja precisa ter sido feita por você
const mestraVeio=b=>s.of[b].nv>=PROVA.nv&&s.comp[MESTRA[b]]==null;
const pecaProva=()=>s.bolsa.concat(s.dep).filter(i=>i.fj&&!i.tr&&i.t>=PROVA.t&&i.r>=PROVA.rar).sort((a,b)=>itNota(a)-itNota(b))[0];
// qual tier serve: o menor com quantidade suficiente
const tierProva=b=>{const [id,q]=PROVA[b];for(let t=PROVA.t;t<10;t++)if(temPil(id,t)>=q)return t;return -1};
const podeProva=b=>mestraVeio(b)&&(b==='forja'?!!pecaProva():tierProva(b)>=0);
function entregaProva(b){if(!podeProva(b))return false;if(b==='forja'){const i=pecaProva();s.bolsa=s.bolsa.filter(x=>x!==i);s.dep=s.dep.filter(x=>x!==i)}else tiraPil(PROVA[b][0],tierProva(b),PROVA[b][1]);return conhece(MESTRA[b])}
const nBestas=()=>Object.keys(s.visto).length, totBestas=BESTAS.length*NB_T;
// ---- encontros na estrada: acontecem sozinhos e ficam no diário de viagem ----
function sorteiaEv(tot){const l=[];let t=BAL.encontro*(.4+rnd()*.6);while(t<tot-120){l.push(Math.round(t));t+=BAL.encontro*(.7+rnd()*.6)}return l}
function encontro(){const v=s.via,E=s.estrada,t=Math.max(0,maior()-1),cid=CID[pesado(CID.map((_,i)=>i).filter(i=>i!==v.para&&i!==v.de),()=>1)][0],poe=(tx,g2,k)=>{s.diario.unshift({t:Date.now()-atraso*1000,tx:tx.replace('{x}',cid),g:g2,k});s.diario.length=Math.min(s.diario.length,30);avisa('Na estrada: '+(g2||'veja o diário de viagem')+'.',k!=null?'ouro':'')};
 v.viu=v.viu||{};
 for(const [k,ch] of [[ANDARILHA,BAL.chAndarilha],[RAPOSA,BAL.chRaposa]])if(s.comp[k]==null&&!v.viu[k]&&rnd()<ch){const n=E[k]||0,l=FALA_ESTRADA[k];v.viu[k]=1;E[k]=n+1;if(n>=l.length-1){poe(l[l.length-1],(aberto('comp')?COMP[k][0]+' agora caminha com você':'Você conheceu '+COMP[k][0]),k);conhece(k)}else poe(l[n],'Encontro '+(n+1)+' de '+l.length,k);return}
 let k=pesado(Object.keys(ESTRADA),x=>ESTRADA[x][0]),g2='',kc;const nc=Object.keys(s.comp).filter(x=>aberto('comp')&&s.comp[x]<100&&!s.asc[x]);
 if(k==='favor'&&!nc.length||k==='mae'&&!s.eq.mao1)k='mat';
 if(k==='mat'){const m=COMUNS[ri(12)],q=4+ri(7);ganhaMat(m,t,q);g2=nMat(m,t)+' T'+t+' ×'+q}
 if(k==='pil'){const id=RECEITA.alq[ri(RECEITA.alq.length)][0];ganhaPil(id,t,1);g2=nomeRec(id)+' T'+t}
 if(k==='qi'){const m=3+ri(4),q=Math.max(0,Math.min(teto()-s.qi,calc().qi*m*60));s.qi+=q;g2=q>0?'+'+num(q)+' de Qi':'Seu Qi já estava completo'}
 if(k==='insp'){const m=5+ri(6),q=Math.max(0,Math.min(teto()-s.qi,calc().qi*m*60));s.qi+=q;g2=q>0?'Uma inspiração: +'+num(q)+' de Qi':'Uma boa ideia, mas seu Qi já estava completo'}
 if(k==='pedra'){const p=Math.round(pedrasPor(t)*(5+ri(6)));s.pedra+=p;g2='◆ '+num(p)}
 if(k==='mae'){xpMaes(BAL.maesManual,true);g2='Um pouco de maestria de '+MAES[s.eq.mao1.p].toLowerCase()}
 if(k==='favor'){kc=+nc[ri(nc.length)];daFavor(kc,1);g2='+1 de favor com '+COMP[kc][0]}
 if(k==='eq'){const it=criaItem(pesado(Object.keys(PECAS),()=>1),t);guarda(it);g2=itNome(it)+' ('+RAR[it.r][0]+')'}
 if(k==='jade'){s.jade++;g2='❖ 1'}
 const tx=ESTRADA[k][1];poe(tx[ri(tx.length)],g2,kc)}
const laco=f=>LACO.filter(l=>f>=l[0]).length-1;
// ---- linhagem, físico, reencarnação ----
// corpo (f) e sangue (l) sobem igual: cada ranque tem 4 graus. Completar D, B e S sobe sozinho para C, A e SS; C, A e SS sobem pela Árvore (r3, r2).
// s.fp e s.lp contam os ranques já completados, em qualquer vida. Um ranque novo começa valendo o mesmo que o anterior completo: subir nunca enfraquece
const GR={f:{no:'r3',o:()=>s.fis,p:'fp',nome:'físico',g:TEMPERA,verbo:'Têmpera'},l:{no:'r2',o:()=>s.linh,p:'lp',nome:'linhagem',g:REFINO,verbo:'Refino do sangue'}};
const grL=k=>s.arv[GR[k].no]||0, grI=k=>{const l=grL(k);return l>2?6:2*l+((s[GR[k].p]||0)>2*l?1:0)}, grSo=i=>i<5&&i%2===0, grT=k=>GR[k].o().temp||0, grOk=k=>grL(k)<3&&(s[GR[k].p]||0)>=2*grL(k)+2;
const RV=[...Object.values(RANQ),6.4]; // valor no começo do ranque i; o fim dele é o começo do seguinte
const fisM=(i=grI('f'),g=grT('f'))=>{const a=i?RV[i-1]*1.75:.42;return a+(RV[i]*1.75-a)*g/4}, linM=(i=grI('l'),g=grT('l'))=>(RV[i]+(RV[i+1]-RV[i])*g/4)*BAL.linhFixa;
const grReino=k=>grI(k)+Math.min(3,grT(k)); // D pede T0 a T3, C pede T1 a T4 ... SSS pede T6 a T9
// cada grau pede sempre os materiais do tier dele, e só o que tem local próprio para explorar naquele tier
const matTemp=t=>{const e=[...new Set(LOCAIS.map((x,k)=>x===t?especial(Math.floor(k/6),k%6):0).filter(Boolean))],l=['minerio','raiz'].filter(k=>e.includes(k));for(const k of e)if(!l.includes(k))l.push(k);return l};
const custoTemp=k=>{const t=grReino(k),x=(grT(k)+1)*(1+.2*grI(k))*(1-.15*(s.arv.r7||0)),e=matTemp(t),q=k==='f'?[[e[0],8],['sangue',4],[e[1],8]]:[['n_'+LINH[s.linh.id][1],2],['sangue',4],[e[2],8]],o={t,ks:q.map(z=>z[0])};for(const [m,n] of q)o[m]=Math.round(n*x);return o};
function tempera(k='f'){const G=GR[k],c=custoTemp(k),i=grI(k);if(grT(k)>=4||maior()<c.t)return false;for(const m of c.ks)if(tem(m,c.t)<c[m])return false;for(const m of c.ks)ganhaMat(m,c.t,-c[m]);
 const o=G.o();o.temp=grT(k)+1;let m=G.verbo+': '+G.g[o.temp-1].toLowerCase()+'.';if(o.temp>=4){s[G.p]=Math.max(s[G.p]||0,i+1);if(grSo(i)){o.temp=0;m=(k==='f'?'Seu físico':'Sua linhagem')+' subiu para o ranque '+ORDEM_RANQ[grI(k)]+'!'}else if(i<6&&aberto('renascer'))m+=' O ranque '+ORDEM_RANQ[i+1]+' já pode ser despertado na Árvore da Alma.'}sujo();avisa(m,'ouro');return true}
// pontos de alma: vêm do maior Poder do Dao alcançado nesta vida
const daoAlma=(p,n=s.n)=>p*Math.pow(BAL.esc.de/BAL.base,n), daoVe=(p,n=s.n)=>p/Math.pow(BAL.esc.de/BAL.base,n), daoMax=()=>Math.max(s.dao||0,daoAlma(calc().poder)), daoAlvo=X=>{const A=daoMax();return daoVe(A)*Math.pow(X/A,Math.log(BAL.base)/Math.log(BAL.esc.de))}; // a alma mede o Dao na escala antiga (daoAlma): assim os pontos e os recordes das outras vidas não mudaram. daoVe traz de volta para mostrar, e daoAlvo diz com que poder, crescendo de estágio, se chega a um valor
// a alma só paga pelo caminho novo: o que esta vida passou do maior Poder do Dao de todas as vidas anteriores. Repetir vidas curtas não rende
const almaBruta=p=>BAL.almaBase*Math.pow(Math.max(0,Math.log(p/BAL.almaDao0)/(EST*Math.log(BAL.esc.de))),BAL.almaExp), daoRec=()=>Math.max(BAL.almaDao0,...s.vidas.map(v=>v.dao||0));
const almaDe=p=>Math.floor(Math.max(0,almaBruta(p)-almaBruta(daoRec()))*(1+calc().almaP/100)+1e-6), podeRenascer=()=>s.n>=2*EST&&aberto('renascer')&&!s.nono;
const pontosAlma=()=>podeRenascer()?almaDe(daoMax()):0;
const daoProx=()=>{const q=pontosAlma()+1,x=(q/(1+calc().almaP/100)+almaBruta(daoRec()))/BAL.almaBase;return BAL.almaDao0*Math.pow(Math.pow(BAL.esc.de,EST),Math.pow(x,1/BAL.almaExp))};
// sorteia as origens uma vez por vida; fica no save para não dar para girar de novo
const nOrig=()=>SORTEIO_ORIGENS+(s.arv.d1||0), podeGirar=()=>!!(s.arv.d2&&s.sort&&!s.girou);
function sorteiaOrig(fora=[]){const o=s.sort||(s.sort=[]);while(o.length<nOrig())o.push(pesado(ORIG.map((x,i)=>i).filter(i=>!o.includes(i)&&!fora.includes(i)),i=>ORIG[i][3]));return o}
// segunda volta: troca todas as opções por outras diferentes
function giraDeNovo(){if(!podeGirar())return false;const f=s.sort;s.sort=null;s.girou=true;sorteiaOrig(f);return true}
function cria1(nome,l,f,o){s.orig=o;s.sort=null;s.nome=nome;s.linh.id=l;s.fis.id=f;s.cid=cidDoEl(LINH[l][1]);s.criado=true;semeiaCodice();if(s.n===0&&!s.vidas.length)s.qi=Math.max(s.qi,custoQi(0));tecInicial(s.st.tempo<5);sujo();cura()}
// o que a vida que termina teria sido com todas as pílulas, contando os bônus por cima delas
function balancoPil(){const A=calc(),B=calcCheio(),m=maior(),z=PIL_MAX*Object.keys(PIL).length,t=[...Array(m+1).keys()].map(pilDoTier);return{z,t,l:['poder','atk','def','hp','en','rHp'].map(k=>[k,A[k],B[k]])}}
// encerra a vida: os pontos entram e o jogo para até a próxima começar. É aqui, entre as vidas, que se gasta na Árvore, e tudo o que for comprado já vale ao nascer
function morre(){if(!podeRenascer()||s.entre)return false;const p=pontosAlma();s.entre={p,dao:daoMax(),bal:balancoPil()};s.alma+=p;F=null;AU=null;s.luta=null;s.fila=[];sujo();return true}
function renasce(orig,l=s.linh.id,f=s.fis.id){if(!podeRenascer())return false;const en=s.entre,p=en?en.p:pontosAlma();const a=s,b=novo(),ini=calc().inicio;b.balP=en?en.bal:balancoPil(); /* mostrado na vida nova */
 b.manR={...a.manR};for(const k in a.man)b.manR[k]=Math.max(b.manR[k]||0,a.man[k].lv);b.imortal=a.imortal;b.cgr=Math.max(a.cgr||0,a.seita?a.seita.c:0);for(const k of ['fp','lp','visAb','visC','fja','tut','lado','ovos','pets','pet','choca','semOvo','arv','conq','st','torre','comp','cdia','asc','estrada','itv','venc','visto','jade','recorde','log','prox','auto','torreRec','des','dom','est','mae','rl','rf','nome','gen','semFx','lic','bst','fest','dfim','plq','criado'])if(a[k]!==undefined)b[k]=a[k];
 b.vidas=[...a.vidas,{n:a.n,l:a.linh.id,f:a.fis.id,p,dao:en?en.dao:daoMax()}];b.alma=a.alma+(en?0:p);b.orig=orig;b.linh.id=l;b.fis.id=f;b.fis.temp=Math.min(a.fis.temp,a.arv.r7||0);b.linh.temp=Math.min(a.linh.temp||0,a.arv.r7||0);b.cid=cidDoEl(LINH[l][1]);b.n=ini;b.tec={};b.tEq=[];
 {soltaPil(true);const v=pilBolsa(a);if(a.arv.r6){b.pil=v.pil;b.pilR=v.pilR}else if(pilConta(v))b.pilV=v}
 {b.of={};for(const k in a.of){const f=(a.arv[k==='forja'?'o7':'o8']||0)*.2;b.of[k]={nv:Math.max(1,Math.floor(a.of[k].nv*f)),xp:0,esp:f>=1?a.of[k].esp:{}}}}
 /* os manuais desta vida ficam guardados: a Biblioteca da Alma solta os que couberem, agora ou quando o talento for comprado */
 b.manV={man:Object.fromEntries(Object.keys(a.man).filter(manDe).map(k=>[k+'|'+elMan(k),a.man[k].lv])),at:Object.fromEntries(Object.entries(a.mAt).filter(([,k])=>manDe(k)).map(([q,k])=>[q,k+'|'+elMan(k)])),tEq:a.tEq};
 s=b;F=null;for(const k in s.man)s.man[k].lv=manIni(k);arrumaMan();semeiaCodice();for(const k in s.man)marcosDe(k);soltaMan(true);tecInicial();ordenaTec();sujo();cura();checaConq();avisa('Você renasce como '+fem(ORIG[orig][0])+' com '+LINH[b.linh.id][0]+'.','ouro');return true}
// devolve os manuais da outra vida que a Biblioteca da Alma alcança, no nível que Páginas Lembradas permite. Quem volta no 45 ou mais traz a técnica junto
function soltaMan(quieto){const v=s.manV,lim=MAN_FICA[s.arv.c8||0],n0=Object.keys(s.tec).length;for(const k in s.man)if(manIni(k)>s.man[k].lv){s.man[k].lv=manIni(k);s.man[k].xp=0;_c=null;marcosDe(k)}
 if(v&&lim>=0){const ids={};let n=0;for(const ch in v.man){const [id,el]=ch.split('|'),m=manDe(id);if(!m)continue;const x=MAN.filter(x=>x[0]===m[0]&&x[3]===el&&x[4].endsWith(el)&&x[2]<=Math.min(lim,m[2])).sort((p,q)=>q[2]-p[2])[0];if(!x)continue;const k=x[4];s.manR[k]=Math.max(s.manR[k]||0,v.man[ch]);
   if(!sabeMan(k)){s.man[k]={lv:manIni(k),xp:0};_c=null;juntaMan(k,true);marcosDe(k);n++}ids[ch]=k}
  for(const q in v.at){const k=ids[v.at[q]];if(k&&s.man[k]&&(!s.mAt[q]||!s.man[s.mAt[q]]||manDe(s.mAt[q])[2]<=manDe(k)[2]))ativaMan(k,true)}
  if(!quieto&&n)avisa('A Biblioteca da Alma devolveu '+n+(n>1?' manuais.':' manual.'),'ouro')}
 if(!quieto){ordenaTec();const d=Object.keys(s.tec).length-n0;if(d>0)avisa(d>1?d+' técnicas voltaram com os manuais.':'1 técnica voltou com os manuais.','ouro')}sujo()}
// técnicas que você usava na outra vida têm preferência nos espaços
function ordenaTec(){const l=[...((s.manV||{}).tEq||[]),...s.tEq,...Object.keys(s.tec).map(Number)].filter((x,i,a)=>x!=null&&s.tec[x]&&a.indexOf(x)===i);s.tEq=l.slice(0,nTec())}
const custoNo=(n,l=s.arv[n[0]]||0)=>Array.isArray(n[6])?n[6][Math.min(l,n[5]-1)]:n[6];
const tierNo=(n,l=s.arv[n[0]]||0)=>(ARV_TIER[n[0]]||[])[l]||0;
const podeNo=n=>{const l=s.arv[n[0]]||0;return l<n[5]&&tierNo(n)<=maior(s.recorde)&&s.alma>=custoNo(n)&&(!n[7]||s.arv[n[7]])&&(n[0]!=='r3'||grOk('f'))&&(n[0]!=='r2'||grOk('l'))};
// pílulas (sem as placas) que estão na Bolsa: é o que a Cabaça sem Fundo leva. Sem o talento elas renascem seladas em s.pilV, e comprá-lo depois as solta
const pilBolsa=a=>{const f=o=>Object.fromEntries(Object.keys(PIL).filter(k=>o[k]).map(k=>[k,JSON.parse(JSON.stringify(o[k]))]));return{pil:f(a.pil),pilR:f(a.pilR)}}, pilConta=o=>Object.values(o.pil).reduce((a,x)=>a+Object.values(x).reduce((p,q)=>p+q,0),0);
function soltaPil(quieto){const v=s.pilV;if(!v)return;s.pilV=null;for(const k in v.pil)for(const t in v.pil[k]){const o=s.pil[k]||(s.pil[k]={});o[t]=(o[t]||0)+v.pil[k][t];const r=parR(v.pilR,k,t);poeR(s.pilR,k,t,1,r[0]);poeR(s.pilR,k,t,2,r[1])}if(!quieto)avisa('A Cabaça se abriu: '+num(pilConta(v))+' pílulas da outra vida estão na Bolsa.','ouro')}
function compraNo(id){const n=ARV.find(x=>x[0]===id);if(!podeNo(n))return false;s.alma-=custoNo(n);s.arv[id]=(s.arv[id]||0)+1;if(id==='r3')s.fis.temp=0;if(id==='r2')s.linh.temp=0;if(id==='r6')soltaPil();if(id==='c8'||id==='r5')soltaMan();sujo();return true}
// o jogador já descobriu que existe um limite de pílulas?
const pilSabe=()=>s.recorde>=EST||s.vidas.length>0||Object.keys(PIL).some(k=>pilN(k,maior())>=PIL_MAX);
const conqOculta=i=>!s.conq[i]&&!!CONQ[i][7]&&CONQ[i][7](s), conqProg=i=>{const q=CONQ[i];return s.conq[i]||!q[5]?null:[Math.min(q[6],Math.floor(q[5](s))),q[6]]};
function premia(i){if(s.conq[i]!==1)return 0;s.conq[i]=2;s.jade+=CONQ[i][3];mudou=true;return CONQ[i][3]}
function usaJade(k){const q=JADE[k];if(s.jade<q)return false;if(k==='viagem'){if(!s.via)return false;s.via.r=.01}if(k==='choca'){if(!s.choca)return false;s.choca.r=.01}if(k==='lotes'){if(!s.leilao.some(l=>!l.meu))return false;s.leilao=s.leilao.map(l=>l.meu?l:novoLote())}s.jade-=q;mudou=true;return true}
function checaConq(){if(s.comp[CODICE]==null&&nBestas()>=totBestas)conhece(CODICE);CONQ.forEach((q,i)=>{if(!s.conq[i]&&q[2](s)){s.conq[i]=1;avisa('Conquista: '+q[0],'ouro')}})}
// ---- tempo ----
let atraso=0,qMaes=0;
let relConq=0;
function passo(dt){if((relConq+=dt)>5){relConq=0;confereCC();if(s.cid!=null)s.visC[s.cid]=1;checaConq()}if(s.choca&&(s.choca.r-=dt)<=0)nascePet();const c=calc();{const q=daoAlma(c.poder);if(q>(s.dao||0))s.dao=q}s.st.tempo+=dt;
 s.qi=Math.max(s.qi,Math.min(teto(),s.qi+taxaQi()*dt));if(s.imortal){s.cr+=taxaCr()*dt/60;const I=s.ilh;const im=ilhaMax(),ir=ilhaRec();if(I.c<im){I.ac+=dt;while(I.ac>=ir&&I.c<im){I.ac-=ir;I.c++;mudou=true}if(I.c>=im)I.ac=0}const X=s.ext;for(const [c,a] of [['cp','ap'],['ct','at']])if(X[c]<EXT.cap){X[a]+=dt;const n=Math.floor(X[a]/EXT.rec);if(n){X[a]-=n*EXT.rec;X[c]=Math.min(EXT.cap,X[c]+n);mudou=true}if(X[c]>=EXT.cap)X[a]=0}const J=s.jar;if(J.ca!=null){J.ac+=dt/cacaSeg();if(J.ac>=1){const n=Math.floor(J.ac);J.ac-=n;J.ov+=n;mudou=true}}}
 const lutando=F&&!F.fim||!!AU; /* no Auto a vida não volta entre as lutas */if(!lutando){s.hp=Math.min(c.hp,s.hp+c.rHp*dt*(s.ferido?2:1));s.en=Math.min(c.en,s.en+c.rEn*dt);if(s.ferido&&s.hp>=c.hp){s.ferido=false;mudou=true}}
 if(s.nono)return; /* daqui para baixo é só mundo mortal */
 {passaTreino();const b=Math.min(dt,s.bst||0);ganhaXpMan(manTreino(),taxaMan(false)*(dt+b*(LICAO.mult-1)));if(b){s.bst-=b;if(s.bst<=1e-6){s.bst=0;mudou=true}}}
 for(const p of s.placas)p.r-=dt;if(s.placas.some(p=>p.r<=0)){s.placas=s.placas.filter(p=>p.r>0);sujo()}
 if(explorando()){s.exp.ac+=dt;const q=segExpl();while(s.exp.ac>=q){s.exp.ac-=q;achado()}}
 if(s.fila.length)for(const est of [true,false]){let r=dt,L;while(r>1e-9&&(L=vagas(est)).length){const Q=L.map(segJob),u=Math.min(r,...L.map((j,i)=>Math.max(0,Q[i]-j.ac)));r-=u;L.forEach((j,i)=>{j.ac+=u;if(j.ac>=Q[i]-1e-6){j.ac=0;fazUm(j);if(--j.q<=0)s.fila.splice(s.fila.indexOf(j),1)}})}}
 for(const k in s.pred){const p=k.split(':')[1],m=PRED_MAT[p];if(m){const h=s.hac&&typeof s.hac==='object'?s.hac:(s.hac={});h[p]=(h[p]||0)+dt*s.pred[k]*BAL.predMat/3600;if(h[p]>=1){const n=Math.floor(h[p]);h[p]-=n;for(let x=0;x<Math.min(n,60);x++)ganhaMat(m[ri(m.length)],maior(),Math.floor(n/Math.min(n,60)))}}}
 for(const k in s.lojas)s.lojas[k].r-=dt;for(const k in s.livr)s.livr[k].r-=dt;
 if(s.via){const v=s.via;v.on=(v.on||0)+dt;while(v.ev&&v.ev.length&&v.on>=v.ev[0]){v.ev.shift();encontro()}if((v.r-=dt)<=0)chega()}
 if(s.seita){quadro();const m=guardaAtiva();if(m)contaMis('vigia',m.t,dt)}
 {const e=s.fest===hojeN()?segMeia():0;if(!e&&s.evento)mudou=true;s.evento=e}
 if(aberto('leilao'))while(s.leilao.length<3)s.leilao.push(novoLote(.2+.8*rnd()));
 for(let i=0;i<s.leilao.length;i++){const l=s.leilao[i];l.r-=dt;if(rnd()<.0012*dt&&proxLance(l)<=l.max&&(l.meu||!l.npc||rnd()<.5)){if(l.meu){s.pedra+=l.lance;avisa(NPCS[i]+' cobriu seu lance em '+nomeOf(l.o)+'.')}l.lance=proxLance(l);l.meu=false;l.npc=NPCS[ri(6)]}
  if(l.r<=0){if(l.meu){recebe(l.o);s.st.leilao=(s.st.leilao||0)+1;avisa('Leilão vencido: '+nomeOf(l.o),'ouro')}s.leilao[i]=novoLote();mudou=true}}
 for(const b in s.enc)if(sabeAlgo(b))while(s.enc[b].length<3)s.enc[b].push(novaEnc(b))}
function avanca(seg){if(s.entre){s.t=Date.now();return null}const max=BAL.offlineHoras*3600;seg=Math.min(seg,max);const longo=seg>30;if(longo){mudo=true;Gn={}}const a=longo?{n:s.n,cr0:s.cr,qi:s.qi,pedra:s.pedra,ach:s.st.achados,mor:s.st.mortes,cri:s.st.criados,cid:s.cid,di:s.diario[0]}:null;
 // ausência longa: passos maiores
 const p=seg>86400?30:seg>7200?3:1;let r=seg;while(r>0){const d=Math.min(r,p);atraso=longo?r-d:0;passo(d);r-=d}
 atraso=0;if(longo){mudo=false;const itens=Object.entries(Gn).map(([n,o])=>[n,o.q,o.c]).sort((a,b)=>b[1]-a[1]);Gn=null;checaConq();const di=s.diario.indexOf(a.di);return{itens,enc:a.di?(di<0?s.diario.length:di):s.diario.length,cid:s.cid!==a.cid&&!s.via?CID[s.cid][0]:'',seg,cr:s.cr-a.cr0,qi:s.qi-a.qi,pedra:s.pedra-a.pedra,ach:s.st.achados-a.ach,mor:s.st.mortes-a.mor,cri:s.st.criados-a.cri}}return null}
// explorar é a atividade padrão assim que o primeiro local é vencido
function mudaAtiv(a){s.ativ=a!=='cultivar'&&!s.nono&&localAberto(s.exp.r,s.exp.l)?'explorar':'cultivar';sujo()}
// ---- Auto: repete a mesma luta na tela, só com ataque normal. Vai no salvamento só para voltar sozinho quando a página recarrega (atualização do jogo, celular): se passou de BAL.autoVolta segundos, encerra. A tela chama passoAuto() a cada golpe
let AU=null;
function ligaAuto(o){if(s.ferido){avisa('Espere a vida encher para voltar à luta.','ruim');return false}F=null;AU={o:{...o,modo:'caca'},n:0,tp:0,ped:0,xm:0,g:{}};iniciaLuta(AU.o);return true}
function paraAuto(){const a=AU;AU=null;delete s.au;if(F&&F.o.modo==='caca')F=null;mudou=true;return a}
// devolve quantos segundos esperar até o próximo passo; 0 quando acabou
function passoAuto(){if(!AU)return 0;const d=(()=>{if(F&&F.o.modo!=='caca'){AU=null;return 0}
  if(!F||F.fim==='vitoria'){iniciaLuta(AU.o);return BAL.autoGolpe}
  if(F.pend)fechaRodada();else acao('atacar');
  if(F.fim==='derrota'){F.au=AU;AU=null;return 0}
  return F.fim?BAL.autoPausa:BAL.autoGolpe})();if(AU)AU.tp+=d;return d}
// ---- salvar ----
function salva(){s.t=Date.now();guardaLuta();if(AU)s.au={...AU,sem:0,longe:false};else delete s.au;try{localStorage.setItem(CHAVE,JSON.stringify(s));return true}catch(e){return false}}
function abre(txt){const v=JSON.parse(txt);if(!v||v.v!==VERSAO||typeof v.n!=='number')throw Error('formato');const b=novo();s={...b,...v,st:{...b.st,...v.st},of:{...b.of,...v.of},enc:{...b.enc,...v.enc}};delete s.vg;s.log=(s.log||[]);
 if(s.mat.po){ /* o refino passou a usar só pedras: o pó que sobrou vira pedras */let p=0;for(const t in s.mat.po)p+=s.mat.po[t]*Math.round(BAL.refino*.5*Math.pow(BAL.refinoTier,+t));delete s.mat.po;if(p>0){s.pedra+=p;avisa('O refino agora usa só pedras. Seu Pó de Refino virou ◆ '+num(p)+'.','ouro')}}
 if(s.itv)delete s.itv.po;s.log=s.log.filter(l=>!/^Exploração: /.test(l.m));s.leilao=s.leilao.filter(l=>l.x);if(s.arv.e6){s.alma+=18*s.arv.e6;delete s.arv.e6}/* talento removido: devolve os pontos */if(!v.tut||!v.tut.v){ /* o guia virou tutorial guiado: quem ainda está no primeiro reino faz o novo; os outros seguem como estavam */const nv=v.tut&&v.tut.i<17&&!(v.recorde>=EST)&&!(v.vidas||[]).length;s.tut={v:2,i:nv?0:99,fl:{},dado:{}};s.visAb={...s.visAb};for(const k of ['melhora','encom'])if(aberto(k))s.visAb[k]=1}if(s.tut.v===2){ /* v3: o começo ficou curto e o resto virou aviso por estágio. i antigo: 0 breakthrough 1 manuais 2 bloodline 3 physique 4 equipamentos 5 técnicas 6 explorar 7 combate 8 auto 9 alquimia 10 forja 11 mundo 12 para onde ir */
  const i=s.tut.i;s.visAb={...s.visAb};[['lman',1],['lraiz',3],['ltec',5],['lauto',8],['alq',9],['forja',10],['lmundo',11],['desm',12]].forEach(([k,m])=>{if(i>m)s.visAb[k]=1});
  if(i>10||s.of.forja.nv>1||s.of.forja.xp>0||(s.vidas||[]).length)s.fja=1;if(i<=5&&!s.tEq.length&&s.criado)s.tEq=Object.keys(s.tec).map(Number).slice(0,1);
  s.tut={...s.tut,v:3,i:i<1?0:i<=4?1:i<=6?2:i<=7?3:LICOES.length,fl:{}}}
 if(!v.visAb)for(const k in ABRE)if(aberto(k))s.visAb[k]=1;if(!('criado' in v)){const cv=(l,n,i)=>Math.max(0,l.findIndex(x=>x[1]===n[i]));s.linh={...s.linh,id:cv(LINH,LINH_ANTIGA,s.linh.id)};s.fis={...s.fis,id:cv(FIS,FIS_ANTIGO,s.fis.id)};s.vidas=s.vidas.map(x=>({...x,l:cv(LINH,LINH_ANTIGA,x.l),f:cv(FIS,FIS_ANTIGO,x.f)}))}if((v.esc||9)!==EST){const e=v.esc||9,cv=n=>Math.min(NMAX,Math.floor(n/e)*EST+Math.min(EST-1,n%e)),fr=Math.min(1,s.qi/(60*Math.pow(1.28,s.n)));s.n=cv(s.n);s.recorde=cv(s.recorde);s.vidas=s.vidas.map(x=>({...x,n:cv(x.n)}));s.qi=fr*custoQi();s.esc=EST}if(!v.gd){s.guard=s.guard.map((x,i)=>x<=1&&!(s.fam[i]>0)&&!(s.ativ==='explorar'&&s.exp.r===i)?0:x);s.gd=1}if(s.ativ==='explorar'&&!regAberta(s.exp.r))s.ativ='cultivar';if(v.mx!==2){for(const k in s.mae)s.mae[k].xp*=v.mx?50:82.5/10.3;s.mx=2} /* escala da maestria mudou */ limpaArma();if(v.bz!==NB_T){ /* eram 6 e depois 12 bestas por tier */
  const n12=v.bz===12,ix=(t,i)=>MIG12[t][n12?i:2*i+1],cv=o=>Object.fromEntries(Object.entries(o).map(([k,x])=>{const [t,i]=k.split('-').map(Number);return[t+'-'+ix(t,i),x]}));s.venc=cv(s.venc);s.visto=cv(s.visto);
  if(!n12){const R=[0,0,1,2,2,2],it=x=>{if(x)x.r=R[x.r]};s.bolsa.forEach(it);s.dep.forEach(it);Object.values(s.eq).forEach(it);s.leilao.forEach(l=>it(l.o.it));s.lojas={};s.auto=s.auto<0?-1:s.auto<2?0:1}
  const nu=s.mat.nucleo;delete s.mat.nucleo;for(const t in nu||{})NUC.forEach((n,i)=>{const q=Math.floor(nu[t]/9)+(i<nu[t]%9?1:0);if(q){const m=s.mat[n]||(s.mat[n]={});m[t]=(m[t]||0)+q}});s.bz=NB_T}
 if(v.arm!==6){ /* adaga virou chakram */
  const M={adaga:'chakram'},it=x=>{if(x&&M[x.p])x.p=M[x.p]},ch=o=>{for(const k of Object.keys(o)){const m=/^(adaga)(\d)$/.exec(k);if(m){const n=M[m[1]]+m[2];o[n]=Math.max(o[n]||0,o[k]);delete o[k]}}},id=x=>{if(x.id&&M[(x.id+'').slice(2)])x.id='g_'+M[x.id.slice(2)]};
  s.bolsa.forEach(it);s.dep.forEach(it);Object.values(s.eq).forEach(it);s.leilao.forEach(l=>it(l.o.it));s.lojas={};ch(s.des);ch(s.est);for(const p in s.est)if(s.des[p])delete s.est[p];s.enc.forja.forEach(id);s.fila.forEach(id);
  for(const a in M){const m=s.mae[a],n=s.mae[M[a]];if(m&&(!n||m.lv>n.lv))s.mae[M[a]]=m;delete s.mae[a]}s.arm=6}
 if(!v.est2){ /* antes só a forja tinha receitas a descobrir: o que já estava aberto na alquimia e nas formações continua seu */
  for(const b of ['alq','form'])for(let t=0;t<10;t++)if(s.of[b].nv>=nvTier(t))for(const x of RECEITA[b])s.des[x[0]+t]=1;
  for(const j of s.fila.filter(j=>j.est)){ganhaMat('nucleo',j.t,3*j.q);ganhaMat('minerio',j.t,3*j.q)}s.fila=s.fila.filter(j=>!j.est);s.est2=1}
 if(s.seita&&!v.eseg)for(const m of s.seita.mis)if(m.k==='busca'&&m.q>120&&!m.on2){m.q=Math.round(m.q/60)*10;m.p/=6} /* a busca passou de 10 s para 60 s */ s.eseg=60;semeiaCodice();for(const c in s.lojas)if((s.lojas[c].it||[]).some(o=>o&&o.k==='tec'))delete s.lojas[c];
 for(const j of s.fila)if(!j.k)j.k=s.prox++;
 if(!v.tec3){ /* eram 37 técnicas com nível de uso; agora é uma por elemento, com o tier do melhor manual. O que já foi alcançado, nesta ou em outra vida, continua valendo */
  const V=s.tec,eq=s.tEq,el=[...new Set(eq.filter(i=>i!=null&&V[i]).map(i=>TEC_ANT[i][0]))];s.tec={};s.tEq=[];const m0=mudo;mudo=true;
  for(const i in V){const [e,t]=TEC_ANT[i];poeTec(e,t>0?t:-1,t>0&&V[i].pot?1:0)}
  for(const id of new Set([...Object.keys(s.man),...Object.keys(s.manR)])){const m=manDe(id);if(!m)continue;const l=Math.max(s.man[id]?s.man[id].lv:0,s.manR[id]||0);if(l>=45)poeTec(elMan(id),m[2],l>=90?1:0)}
  for(const id in s.man)delete s.man[id].tc;s.tEq=el.map(e=>TEC_EL[e]).filter(i=>s.tec[i]).slice(0,nTec());for(const i in s.tec)if(s.tEq.length<nTec()&&!s.tEq.includes(+i))s.tEq.push(+i);
  if(s.luta){s.luta.cd={};s.luta.escudo=0}mudo=m0;s.tec3=2;if(s.criado)avisa('As técnicas mudaram: agora é uma por elemento, e o tier do manual define a força. O que você já tinha foi convertido.','ouro')}
 if(v.tec3===1){ /* a primeira conversão trocava o elemento dos dois manuais iniciais */for(const id of ['alma0','corpo0'])if(s.man[id]&&s.man[id].lv>=45)poeTec(elMan(id),0,s.man[id].lv>=90?1:0);s.tec3=2}
 if((v.tec3||0)<3){ /* manuais do Corpo que já tinham passado do 45 ensinam também a técnica em área */
  const m0=mudo;mudo=true;for(const id of new Set([...Object.keys(s.man),...Object.keys(s.manR||{})])){const m=manDe(id);if(!m||m[0]!=='corpo')continue;const l=Math.max(s.man[id]?s.man[id].lv:0,(s.manR||{})[id]||0);if(l>=45)poeTec(elMan(id),m[2],l>=90?1:0,1)}mudo=m0;s.tec3=3}
 if(!v.gr4){ /* ranques passam a ter 4 graus, no corpo e no sangue, e só três subidas pela Árvore: converte e devolve a diferença em pontos */
  const conv=(k,i,g,feito,pago,novo)=>{const G=GR[k],L=[0,0,1,1,2,2,3][i];s[G.p]=i+(feito?1:0);if(L)s.arv[G.no]=L;else delete s.arv[G.no];s.alma+=Math.max(0,pago-novo[L]);G.o().temp=feito&&grSo(i)?0:g>=3?4:g};
  const f=s.arv.r3||0,p=v.fp,i=p==null?f:f>1?f+2:f?p>2?3:2:p>0?1:0,g=s.fis.temp||0;
  conv('f',i,g,p==null?g>=3:p>i,(p==null?[0,6,16,32,56,90,136]:[0,16,46,88,136])[f],[0,10,50,120]);
  const l=s.arv.r2||0;conv('l',l,0,false,[0,8,22,44,76,120,180][l],[0,14,64,154]);s.gr4=1}
 {const l=ESPACOS.filter(e=>s.eq[e]&&!podeVestir(s.eq[e]));if(l.length){l.forEach(tira);avisa((l.length>1?'Peças':'Uma peça')+' de tier acima do seu reino '+(l.length>1?'voltaram':'voltou')+' para a bolsa até você chegar lá.','ouro')}}
 if(!v.mapa){ /* antes cada região recomeçava fraca. Fica aberto tudo até a força que você já tinha vencido */
  const ot=(r,l)=>Math.round(REG[r][1]+l*(REG[r][2]-REG[r][1])/5),of=(r,l)=>{const t=ot(r,l);let n=0;for(let k=0;k<l;k++)if(ot(r,k)===t)n++;return poderE(besta(t,7*Math.min(5,n*2+(l?1:0)),l===5?{f:1.4,hp:4,nu:1}:l?{f:1.1,hp:3.5,nu:1}:{f:.8,nu:1}))};
  let p=0;s.guard.forEach((q,r)=>{for(let l=0;l<q;l++)p=Math.max(p,of(r,l))});const te=ot(s.exp.r,s.exp.l),ex=s.guard[s.exp.r]>s.exp.l;
  if(p){let k=0;while(k<LOCAIS.length&&poderE((([t,i,m])=>besta(t,i,{...m,nu:1}))(forcaGuarda(Math.floor(k/6),k%6)))<=p)k++;s.guard=REG.map((_,r)=>clamp(k-r*6,0,6));if(ex){let z=k-1;while(z>0&&LOCAIS[z]>te)z--;s.exp.r=Math.floor(z/6);s.exp.l=z%6;s.exp.ac=0}}
  if(s.luta&&s.luta.o&&s.luta.o.modo==='guarda')s.luta=null;s.mapa=2;if(p)avisa('O mapa de Explorar foi refeito: agora cada local é mais forte que o anterior. O que você já tinha força para abrir continua aberto.','ouro')}
 umPorCidade();
 if(s.criado){tecInicial();arrumaMan();for(const a in s.mAt)herda(s.mAt[a])}
 if(s.cgr==null&&s.vidas.length)s.cgr=clamp(Math.floor(Math.max(...s.vidas.map(v=>v.n))/EST)-1,0,7); /* vidas de antes de o cargo ser lembrado */ if(s.arv.r4){s.alma+=[0,10,30,60][Math.min(3,s.arv.r4)];delete s.arv.r4;avisa('O talento Marca da Tribulação saiu da Árvore. Os pontos voltaram para você.','ouro')} /* só servia contra o que já tinha sido vencido */ if(!v.livN){s.livr={};s.livN=1} /* as livrarias passaram a vender até o tier do jogador: renova o acervo antigo */ if(s.cid==null){s.cid=cidDoEl(LINH[s.linh.id][1]);s.lojas={};s.livr={}} /* saves de antes das viagens */ if(s.torre>=VOZ_ANDAR&&s.comp[VOZ]==null)s.comp[VOZ]=0;if(s.prova){for(const b in MESTRA)if(s.prova[b]&&s.comp[MESTRA[b]]==null)s.comp[MESTRA[b]]=0;delete s.prova} /* antes era uma artesã só */ s.guard.forEach((x,i)=>{const k=compDaReg(i);if(x>=6&&s.comp[k]==null)s.comp[k]=0}); if(s.nono){deixaMortal();s.ceu=true}F=null;AU=null;{const a=v.au;delete s.au;if(a&&a.o&&BESTAS[a.o.t]&&!s.ferido&&s.hp>0&&!s.entre){if(Date.now()-v.t<BAL.autoVolta*1e3)AU=a;else avisa('O Auto parou porque o jogo ficou fechado. Foram '+a.n+(a.n===1?' vitória.':' vitórias.'))}}mudaAtiv('explorar');if(!v.autoN){if(s.ativ&&v.ativ==='cacar')avisa('O Auto mudou: agora ele luta na tela, com o jogo aberto, e a exploração segue junto.','ouro');if(s.arv.c4){const n=ARV.find(x=>x[0]==='c4');let q=0;for(let k=0;k<s.arv.c4;k++)q+=custoNo(n,k);s.alma+=q;s.arv.c4=0;avisa('O talento Respirar em Movimento mudou. Seus '+q+' pontos de alma voltaram.','ouro')}s.autoN=1}delete s.caca;delete s.junto;if(!v.num){ /* números menores: tudo é recalculado sozinho, só o Qi guardado e a luta aberta precisam de conversão */s.num=2;if((v.esc||9)===EST)s.qi*=Math.pow(BAL.esc.qi,s.n);s.luta=null;if(s.asc0)for(const k of ['atk','def','hp','ea','dao'])s.asc0[k]*=.003;if(s.criado)setTimeout(()=>avisa('Os números do jogo ficaram menores e mais fáceis de ler. Você e todos os inimigos mudaram juntos: sua força continua a mesma.','ouro'),0)}sujo();if(!v.num)cura();if(v.im==null){/* antes do Mundo Imortal existir: quem ascendeu ganha o corpo imortal; quem renasceu depois passa pela Caverna */if(s.nono&&!s.entre){s.nono=false;_c=null;s.cav=SALAO.length;ascendePlayer()}else s.nono=s.imortal=false}{const L=s.luta;s.luta=null;voltaLuta(L)}}
// saves antigos tinham manuais de Arma
function limpaArma(){for(const k in s.man)if(!manDe(k))delete s.man[k];delete s.mAt.arma;const ruim=o=>o&&o.k==='man'&&!manDe(o.id);for(const k in s.lojas)if(s.lojas[k].it.some(ruim))delete s.lojas[k];s.leilao=s.leilao.filter(l=>{if(!ruim(l.o))return true;if(l.meu)s.pedra+=l.lance;return false})}
// cópias feitas antes de cada reset (guarda as 5 últimas)
const copias=()=>{try{return JSON.parse(localStorage.getItem(CHAVE+'-copias'))||[]}catch(e){return []}};
function poeCopia(){guardaLuta();const l=copias();l.unshift({t:Date.now(),n:s.n,nome:s.nome,v:s.vidas.length+1,d:JSON.stringify(s)});try{localStorage.setItem(CHAVE+'-copias',JSON.stringify(l.slice(0,5)));return true}catch(e){return false}}
function reseta(){if(s.criado&&!poeCopia())return false;s=novo();F=null;AU=null;sujo();passo(.01);salva();return true}
function recupera(i){const c=copias()[i];if(!c)return false;abre(c.d);s.t=Date.now();salva();return true}
// atalhos do painel de testes
// personagem de teste do céu: recém-ascendido, com o melhor que o mundo mortal permite (as 25 companheiras com 100 de favor e uma besta) e nada mais. O personagem de verdade fica guardado em '-antes' na primeira vez e só volta por voltaReal()
const temReal=()=>{try{return !!localStorage.getItem(CHAVE+'-antes')}catch(e){return false}};
function inicioCeu(){const a=s;try{if(!a.teste){guardaLuta();const v=localStorage.getItem(CHAVE+'-antes');if(v){const x=JSON.parse(v),l=copias();l.unshift({t:x.t,n:x.n,nome:x.nome,v:(x.vidas||[]).length+1,d:v});localStorage.setItem(CHAVE+'-copias',JSON.stringify(l.slice(0,5)))}localStorage.setItem(CHAVE+'-antes',JSON.stringify(a))}}catch(e){return false}
 const b=novo();for(const k of ['gen','nome','orig','girou','linh','fis','rl','rf','tut','visAb','visC','semFx'])if(a[k]!==undefined)b[k]=JSON.parse(JSON.stringify(a[k]));
 s=b;F=null;AU=null;Object.assign(s,{criado:true,teste:true,n:NMAX,recorde:NMAX,cav:SALAO.length,pedra:0,jade:0,mat:{},evento:99999,cid:a.cid??0});
 COMP.forEach((_,k)=>{s.comp[k]=100});s.pets=[{id:s.prox++,i:ri(BESTAS[9].length),e:2}];s.pet=s.pets[0].id;
 mudo=true;sujo();passo(.01);ascendePlayer();checaConq();for(const k in s.conq)s.conq[k]=typeof s.conq[k]==='number'?2:s.conq[k];s.log=[];s.ccv=[];s.jade=0;mudo=false;s.qi=0;sujo();cura();salva();return true}
function voltaReal(){let v;try{v=localStorage.getItem(CHAVE+'-antes')}catch(e){}if(!v||!s.teste)return false;s=novo();F=null;AU=null;abre(v);s.t=Date.now();sujo();salva();try{localStorage.removeItem(CHAVE+'-antes')}catch(e){}return true}
// boneco perfeito, só no painel de testes. Na primeira vez em cada personagem, guarda uma cópia dele antes
const PERF={antes(){if(s.nono)return false;if(!s.pf){if(!poeCopia())return false;s.pf=1}return true},
 set(el){const t=maior(),m1='machado',m2='chakram';
  for(const e of ESPACOS){const p=e==='mao1'?m1:e==='mao2'?m2:e.startsWith('anel')?'anel':e,v=s.eq[e];if(v&&!v.pf)s.bolsa.push(v);if(!p){delete s.eq[e];continue}const i=criaItem(p,t,0,el);i.r=2;i.up=10;i.fj=1;i.pf=1;s.eq[e]=i}sujo()},
 // o melhor pet que existe antes do céu: 2 estrelas. Testa cada besta e fica com a que dá mais ☯
 pet(){const id=s.prox++,p={id,i:0,e:2};s.pets=s.pets.filter(x=>!x.pf);s.pets.push(p);p.pf=1;s.pet=id;let b=[0,-1];BESTAS[9].forEach((_,i)=>{p.i=i;sujo();const v=calc().poder;if(v>b[1])b=[i,v]});p.i=b[0];sujo()},
 // as 25 com 100 de favor, e ao lado a que dá mais ☯
 comp(){COMP.forEach((_,k)=>{s.comp[k]=100});let b=[null,-1];COMP.forEach((_,k)=>{s.lado=k;sujo();const v=calc().poder;if(v>b[1])b=[k,v]});s.lado=b[0];sujo()},
 // ramos Combate e Renascimento, menos os dois Despertares: esses são escolhidos à parte, pela vida
 arvore(){for(const n of ARV)if((n[1]===1||n[1]===2)&&n[0]!=='r2'&&n[0]!=='r3')s.arv[n[0]]=n[5];sujo()},
 altar(){for(const a of ALTAR)s.altar[a[0]]=ALTAR_TETO;sujo()},
 chakram(el){const i=criaItem('chakram',maior(),0,el);i.r=2;i.up=10;i.fj=1;s.bolsa.push(i);sujo()},
 terra(){for(const k in PREDIOS)s.pred[PREDIOS[k][4]+':'+k]=10;sujo()},
 man(el){const t=maior();for(const a of ['alma','corpo','mente']){const m=MAN.find(m=>m[0]===a&&m[2]===t&&m[3]===el&&!/0$/.test(m[4]))||MAN.find(m=>m[0]===a&&m[2]===t);if(!sabeMan(m[4]))aprendeMan(m[4]);if(s.man[m[4]])ativaMan(m[4],true)}sujo()},
 nv(a,q){for(const k of a==='todos'?['alma','corpo','mente']:[a]){const id=s.mAt[k],m=s.man[id];if(!m)continue;m.lv=clamp(Math.min(m.lv,tetoMan(id))+q,1,tetoMan(id));m.xp=0;ganhaXpMan(id,0)}sujo()},
 corpo(){const m=mudo;mudo=true;for(const k of ['f','l'])for(let i=0;i<40&&grT(k)<4&&maior()>=grReino(k);i++){const c=custoTemp(k);for(const x of c.ks)ganhaMat(x,c.t,c[x]);if(!tempera(k))break}mudo=m;
  const lv=Math.min(100,20*(maior()+1)),A=s.eq.mao1,B=s.eq.mao2;for(const k of [A&&A.p,B&&B.p,B&&ehArma(B.p)&&'dupla'])if(k&&!((s.mae[k]||{}).lv>=lv))s.mae[k]={lv,xp:0};sujo()},
// volta um tier e para na tribulação dele. O que era do tier de cima (peças, manuais, técnicas, pílulas, placas e graus) desce junto, para o teste ser justo
 desce(){const t=maior()-1;if(t<0)return;const el=(s.eq.mao1||{}).el||LINH[s.linh.id][1],pf=ESPACOS.some(e=>s.eq[e]&&s.eq[e].pf),nv={};for(const a in s.mAt){const id=s.mAt[a];if(s.man[id])nv[a]=[elMan(id),nvMan(id)]}
  s.n=t*EST+EST-1;s.cav=0;s.via=null;_c=null;
  for(const e of ESPACOS){const i=s.eq[e];if(i&&i.t>t&&!i.pf){s.bolsa.push(i);delete s.eq[e]}}if(pf)PERF.set(el);
  for(const id of Object.keys(s.man))if(manDe(id)&&manDe(id)[2]>t)delete s.man[id];
  for(const a in nv)if(!s.man[s.mAt[a]]){const [e,lv]=nv[a],m=MAN.find(m=>m[0]===a&&m[2]===t&&m[3]===e);if(!m){delete s.mAt[a];continue}s.man[m[4]]={lv,xp:0,mk:MARCOS.filter(x=>x<=lv).length};s.mAt[a]=m[4]}
  for(const k in s.tec)if(s.tec[k].t>t)s.tec[k].t=t;
  for(const id in s.per)for(const q in s.per[id])if(+q>t){const n=s.per[id][q],[a,b]=parR(s.perR,id,+q),P=s.pil[id]||(s.pil[id]={});P[q]=(P[q]||0)+n;poeR(s.pilR,id,+q,1,a);poeR(s.pilR,id,+q,2,b);delete s.per[id][q];if(s.perR[id])delete s.perR[id][q]}
  for(const k in s.mae)if(s.mae[k].lv>20*(t+1))s.mae[k]={lv:20*(t+1),xp:0};
  for(const p of s.placas)p.t=Math.min(p.t,t);
  for(const k of ['f','l']){const o=GR[k].o(),p=GR[k].p;for(let q=0;q<60;q++){const i=grI(k);if((s[p]||0)>2*grL(k)&&i+2>t){s[p]--;o.temp=3}else if(grT(k)>0&&i+Math.min(3,grT(k)-1)>t)o.temp=grT(k)-1;else break}}
  sujo();s.qi=custoQi()},
 desp(v){for(const [k,p] of [['l','lp'],['f','fp']]){if(v)s.arv[GR[k].no]=v;else delete s.arv[GR[k].no];s[p]=2*v;GR[k].o().temp=0}sujo();PERF.corpo()},
 trib(){s.n=maior()*EST+EST-1;s.recorde=Math.max(s.recorde,s.n);sujo();s.qi=custoQi()},
 placa(){const t=maior();s.placas=s.placas.filter(p=>p.k!=='assalto');s.placas.unshift({k:'assalto',t,r:BAL.placaH*3600});sujo()}};
const TESTE={pilulas:()=>{if(s.nono)return;for(const id in PIL)for(let t=0;t<=maior();t++){(s.per[id]||(s.per[id]={}))[t]=PIL_MAX;(s.perR[id]||(s.perR[id]={}))[t]=[0,PIL_MAX]}sujo()},caverna(){s.n=s.recorde=NMAX;s.cav=0;sujo();s.qi=custoQi();cura()},ceu(){COMP.forEach((_,k)=>{if(s.comp[k]==null)s.comp[k]=0});s.n=s.recorde=NMAX;s.cav=10;sujo();ascendePlayer()},cristal(){s.cr+=5000},favor(){COMP.forEach((_,k)=>{s.comp[k]=100});sujo()},ovoc(){s.jar.ov+=5},cel(){s.jar.oe++;s.nec+=5},ilha(){s.ilh.c=ilhaMax()},jadem(){s.mtz.y+=2000;s.mtz.i+=2000},carga(){s.ext.cp=s.ext.ct=EXT.cap;s.ext.h={d:0,l:{}}},ponte(){s.pal.ab=1},gua(){if(s.pal.g<NGUA){s.pal.ab=1;s.pal.g++;confereCC()}},ccel(){const i=CCEU.findIndex((c,i)=>!s.cc[100+i]);if(i>=0)chegaCC(i)},artesa(){for(const b in OFICIO)s.of[b].nv=Math.max(s.of[b].nv,PROVA.nv);for(const b of ['alq','form'])ganhaPil(PROVA[b][0],PROVA.t,PROVA[b][1]);const it=criaItem('espada',PROVA.t);it.r=Math.max(it.r,PROVA.rar);it.fj=1;s.bolsa.push(it);sujo()},estrada(){if(s.via)encontro()},codice(){BESTAS.forEach((l,t)=>l.forEach((_,i)=>s.visto[t+'-'+i]=1));checaConq();sujo()},torre(){const a=s.torre;s.torre=Math.floor(a/10)*10+9},cargo(){if(s.seita){s.seita.c=Math.min(CARGO.length-2,s.seita.c+1);s.seita.riv=0}},favor(){for(const k in s.comp)s.comp[k]=100;sujo();checaConq()},qi(){s.qi=teto()},reino(){s.n=Math.min(NMAX,(maior()+1)*EST);s.qi=0;s.recorde=Math.max(s.recorde,s.n);sujo();cura();checaConq()},alma(){s.alma+=50},cura(){cura()},viagem(){if(s.via)chega()},merito(){if(s.seita){daMerito(500);s.seita.mis.forEach((m,i)=>{if(m.on&&m.k!=='entrega')m.p=m.q})}},
 mats(){for(let t=0;t<=Math.min(9,maior()+1);t++)for(const k in MATS)if(k!=='nucleo'&&k!=='po')ganhaMat(k,t,50);s.pedra+=Math.round(pedrasPor(maior())*500);s.jade+=20}};
function carrega(){try{const v=localStorage.getItem(CHAVE);if(v)abre(v)}catch(e){}const d=(Date.now()-s.t)/1000;s.t=Date.now();if(!s.leilao.length)passo(.01);return d>30?avanca(d):null}
const num=v=>{v=+v||0;const a=Math.abs(v);if(a<1000)return(a<10&&v%1?v.toFixed(1):Math.round(v).toString()).replace('.',',');const u=['','K','M','B','T','Qa','Qi','Sx'];const e=Math.min(u.length-1,Math.floor(Math.log10(a)/3));return(v/10**(3*e)).toFixed(2).replace('.',',')+' '+u[e]};
