// Só existe no app do celular (Celular = ponte com o Android). Vem antes do jogo para devolver o save, se ele sumiu do navegador do app
(()=>{const K='senda-dos-nove-ceus';if(!window.Celular)return;
try{if(!localStorage.getItem(K)){const v=Celular.guardado();if(v)localStorage.setItem(K,v)}}catch(e){}
try{Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{Celular.copia(t);return Promise.resolve()}}})}catch(e){}
const lig=()=>localStorage.getItem('app-avisos')!=='0';let nova=0,sumiu=0;
// segundos até toda a fila de um tipo terminar, com as vagas que existem hoje
const fimFila=est=>{const n=nVagas(est),l=jobsDe(est).map(j=>segJob(j)*j.q-j.ac);if(!l.length)return 0;const v=Array(n).fill(0);for(const x of l){const i=v.indexOf(Math.min(...v));v[i]+=x}return Math.max(...v)};
window.appPlano=()=>{if(!s.criado||s.entre||!lig())return[];const o=[],ag=Date.now(),p=(seg,t,x)=>{if(seg>60&&seg<30*86400)o.push({q:Math.round(ag+seg*1000),t,x})};
 const f=custoQi()-s.qi;if(f>0)p(f/taxaQi(),'Seu Qi está cheio',(s.n+1)%10===0?'A tribulação espera por você.':'Entre para fazer o Breakthrough.');
 p(fimFila(false),'Criações prontas','Tudo que estava na bancada terminou.');p(fimFila(true),'Estudos terminados','Veja o que você descobriu.');
 if(s.via)p(s.via.r,'Você chegou','Sua viagem terminou: '+CID[s.via.para][0]+'.');
 const d=new Date();d.setDate(d.getDate()+1);d.setHours(9,0,0,0);p((d-ag)/1000,'Diárias renovadas','Tem presente e missões novas esperando.');return o};
window.appSaiu=()=>{try{Celular.agenda(JSON.stringify(appPlano()));const v=localStorage.getItem(K);if(v)Celular.guarda(v)}catch(e){console.error(e)}};
window.appVolta=()=>{const v=document.querySelector('#veu'),b=document.querySelector('#topo .volta [data-a]');if(document.querySelector('.guia'))return false;if(v&&!v.hidden){const x=document.querySelector('#folha [data-a="fecha"]');if(x){x.click();return true}}if(b){b.click();return true}return false};
const troca=()=>{if((nova||Celular.pronta())&&s.criado&&!presa()&&!AU){salva();appSaiu();Celular.recarrega();return true}return false};
window.appProcurou=(r,pediu)=>{if(r===1){nova=1;if(pediu)troca();else avisa('Versão nova pronta. Ela entra quando você voltar ao jogo, ou toque em Atualizar nos Ajustes.','ouro')}else if(r===2)avisa('Saiu um app novo. Peça o APK no chat do Claude.','ouro');else if(pediu)avisa(r===0?'Você já está na última versão.':'Não consegui verificar. Veja sua internet.',r?'ruim':'ouro')};
window.appCfg=()=>`<h3>Aplicativo</h3><p class="s">Versão ${Celular.versao()}. O jogo se atualiza sozinho.</p><div class="g2"><button data-a="app:avisos" class="${lig()?'on':''}" aria-pressed="${lig()}">Notificações: ${lig()?'sim':'não'}</button><button data-a="app:teste">Testar em 10 s</button><button data-a="app:procura">${nova?'Atualizar agora':'Procurar atualização'}</button><button data-a="app:ajustes">Ajustes do Android</button></div>${Celular.podeAvisar()?'':'<p class="s" style="color:var(--rub)">O Android está bloqueando as notificações. Abra Ajustes do Android e permita.</p>'}<p class="s">Se os avisos não chegarem, em Ajustes do Android deixe a bateria <b>sem restrições</b> e ligue o <b>início automático</b>.</p>`;
window.appFaz=a=>{if(a==='avisos'){localStorage.setItem('app-avisos',lig()?'0':'1');appSaiu()}if(a==='teste'){Celular.teste();avisa('Feche o app agora. O aviso chega em 10 segundos.','ouro')}if(a==='procura'){if(nova)troca();else{Celular.procura();avisa('Procurando…')}}if(a==='ajustes')Celular.ajustes()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){sumiu=Date.now();setTimeout(appSaiu)}else if(sumiu&&Date.now()-sumiu>30000)troca()});
setInterval(()=>{if(!document.hidden)appSaiu()},30000)})();
