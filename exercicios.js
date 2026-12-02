(function(){
'use strict';
const FE=window.FE, $=FE.$, ls=FE.ls;
const resultados=chave=>ls.get('fe_ex_'+chave,{});
const seta='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
FE.exDia=function(){const d=FE.numDia();return [1,2,3].map(a=>{const l=FE.exercicios.filter(e=>e.ano===a);return l[d%l.length];});};
const porId=id=>FE.exercicios.find(e=>e.id===id);
function statusHtml(r,soHoje){
  if(!r||(soHoje&&r.data!==FE.hoje())) return '<span class="st">Ainda não feito</span>';
  return r.ok?'<span class="st ok">✔ Acertou</span>':'<span class="st bad">✘ Errou</span>';
}
function paginaLista(){
  const chave=FE.chaveUser(), res=resultados(chave), dia=FE.exDia();
  $('#ex-data').textContent=FE.hojeBR();
  const feitos=dia.filter(e=>res[e.id]&&res[e.id].data===FE.hoje()).length;
  $('#ex-feitos').textContent='Feitos hoje: '+feitos+' de 3';
  $('#ex-dia-lista').innerHTML=dia.map((e,i)=>{
    const r=res[e.id], fez=r&&r.data===FE.hoje();
    return '<div class="ex-card rev"><div><span class="tag am">'+e.ano+'º ano</span><span class="tag">'+FE.esc(e.assunto)+'</span></div><h3 style="display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden">'+FE.esc(e.enun)+'</h3>'+statusHtml(r,true)+'<a class="btn-resolver" href="exercicio.html?id='+e.id+'&dia='+(i+1)+'">'+(fez?'Ver de novo':'Resolver')+seta+'</a></div>';
  }).join('');
  FE.$$('.btn-resolver').forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();document.documentElement.classList.add('saindo');const h=a.href;setTimeout(()=>{location.href=h;},280);}));
  const abas=$('#ex-anos'), alvo=$('#ex-lista');
  function mostrar(ano){
    FE.$$('button',abas).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.ano===ano)));
    alvo.innerHTML=FE.exercicios.filter(e=>e.ano===ano).map(e=>'<a class="ex-item" href="exercicio.html?id='+e.id+'"><div><b>'+FE.esc(e.enun.length>110?e.enun.slice(0,108)+'…':e.enun)+'</b><div class="meta"><span class="tag">'+FE.esc(e.assunto)+'</span></div></div>'+statusHtml(res[e.id],false)+'</a>').join('');
  }
  FE.$$('button',abas).forEach(b=>b.addEventListener('click',()=>mostrar(+b.dataset.ano))); mostrar(1);
  const us=FE.usuarios(), ids=dia.map(e=>e.id), linhas=[];
  Object.keys(us).forEach(email=>{
    const r=resultados(email); let f=0,a=0,t=0;
    ids.forEach(id=>{const x=r[id]; if(x&&x.data===FE.hoje()){f++;if(x.ok)a++;t+=x.t||0;}});
    if(f>0) linhas.push({email,nome:FE.primeiroNome(us[email].nome),f,a,t});
  });
  linhas.sort((x,y)=>y.a-x.a||x.t-y.t||y.f-x.f);
  const eu=(FE.usuario()||{}).email, el=$('#rank-ex');
  el.innerHTML=linhas.length?'<table class="rank"><thead><tr><th>#</th><th>Jogador</th><th>Questões feitas</th><th>Acertos</th><th>Tempo</th></tr></thead><tbody>'+linhas.slice(0,10).map((l,i)=>'<tr'+(l.email===eu?' class="eu"':'')+'><td class="pos">'+(i+1)+'º</td><td>'+FE.esc(l.nome)+'</td><td>'+l.f+' de 3</td><td>'+l.a+'</td><td>'+FE.fmtTempo(l.t)+'</td></tr>').join('')+'</tbody></table>':'<div class="vazio">Ninguém resolveu os exercícios do dia ainda. Seja o primeiro!</div>';
}
function paginaExercicio(){
  const p=new URLSearchParams(location.search), id=p.get('id'), diaN=+p.get('dia')||0;
  const e=porId(id), alvo=$('#tela');
  if(!e){alvo.innerHTML='<p class="vazio">Exercício não encontrado. <a href="exercicios.html" style="text-decoration:underline">Voltar aos exercícios</a></p>';return;}
  const chave=FE.chaveUser(), res=resultados(chave), dia=FE.exDia();
  const ant=res[id]; const reaproveita=ant&&(!diaN||ant.data===FE.hoje());
  const textos=reaproveita&&ant.ordem?ant.ordem:shuffle([e.correta].concat(e.prox,[e.absurda]));
  const t0=performance.now();
  const imgs=(e.imgs||[]).map(s=>'<img src="'+s+'" alt="Ilustração do problema" loading="lazy">').join('');
  const imgsRes=(e.imgsRes||[]).map(s=>'<img src="'+s+'" alt="Resumo da Lei de Ohm" loading="lazy">').join('');
  const proximo=diaN&&diaN<3?dia[diaN]:null;
  alvo.innerHTML='<div><span class="tag am">'+e.ano+'º ano</span><span class="tag">'+FE.esc(e.assunto)+'</span>'+(diaN?'<span class="tag">Exercício do dia '+diaN+' de 3</span>':'')+'</div><h1 class="enun">'+FE.esc(e.enun)+'</h1>'+(imgs?'<div class="enun-imgs">'+imgs+'</div>':'')+
   '<div class="opcoes" id="ops">'+textos.map((t,i)=>'<button class="opcao" data-i="'+i+'"><span class="let">'+'ABCD'[i]+'</span>'+FE.esc(t)+'</button>').join('')+'</div><div id="msg"></div><div class="resolucao bloq" id="res">🔒 A resolução aparece depois que você responder.</div>'+
   '<div class="acoes"><a class="btn btn-amarelo" href="index.html">Voltar para a página inicial</a><a class="btn btn-contorno" href="exercicios.html">Voltar aos exercícios</a>'+(proximo?'<a class="btn btn-contorno" id="prox" href="exercicio.html?id='+proximo.id+'&dia='+(diaN+1)+'">Próximo exercício do dia →</a>':'')+'</div>';
  const bts=FE.$$('.opcao',alvo);
  function marcar(escolhido,ok,animar){
    bts.forEach((b,i)=>{b.disabled=true; if(textos[i]===e.correta){b.classList.add('certo');} else if(textos[i]===escolhido){b.classList.add('errado');} else b.classList.add('apagada');});
    $('#msg').innerHTML='<div class="res-msg '+(ok?'ok':'bad')+'">'+(ok?'Resposta certa! 🎉':'Resposta errada. A correta é '+FE.esc(e.correta)+'.')+'</div>';
    const r=$('#res'); r.className='resolucao'; r.innerHTML='<h3>Resolução</h3><p>'+e.res+'</p>'+imgsRes;
    if(animar) r.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:400,easing:'ease-out'});
  }
  if(reaproveita){marcar(ant.esc,ant.ok,false);}
  bts.forEach((b,i)=>b.addEventListener('click',()=>{
    if(b.disabled) return;
    const ok=textos[i]===e.correta, t=Math.round((performance.now()-t0)/1000);
    marcar(textos[i],ok,true);
    const r=resultados(chave); r[id]={ok,t,data:FE.hoje(),ordem:textos,esc:textos[i]}; ls.set('fe_ex_'+chave,r);
  }));
  const topo=$('#tela-sub'); if(topo) topo.textContent=diaN?'Exercício do dia · '+FE.hojeBR():'Exercício · '+e.ano+'º ano';
}
document.addEventListener('DOMContentLoaded',()=>{const pag=document.body.dataset.pagina; if(pag==='exercicios') paginaLista(); if(pag==='exercicio') paginaExercicio();});
})();
