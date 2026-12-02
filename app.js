(function(){
'use strict';
window.FE = window.FE || {};
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
FE.$ = $; FE.$$ = $$;
FE.esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
FE.norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
FE.hoje = ()=> new Intl.DateTimeFormat('en-CA',{timeZone:'America/Maceio',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
FE.hojeBR = ()=>{const [y,m,d]=FE.hoje().split('-');return d+'/'+m+'/'+y;};
FE.numDia = ()=>{const [y,m,d]=FE.hoje().split('-').map(Number);return Math.floor(Date.UTC(y,m-1,d)/86400000);};
FE.fmtTempo = s => {s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
FE.primeiroNome = n => (String(n||'').trim().split(/\s+/)[0]) || 'Visitante';
FE.ls = {get(k,def){try{const v=localStorage.getItem(k);return v===null?def:JSON.parse(v);}catch(e){return def;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
FE.TURMAS = [
  {v:'411',l:'Turma 411 (Eletroeletrônica)'},{v:'412',l:'Turma 412 (Eletroeletrônica)'},{v:'413',l:'Turma 413 (Eletroeletrônica)'},
  {v:'423',l:'Turma 423 (Eletroeletrônica, última turma da tarde)'},{v:'outra-eletro',l:'Outra turma de Eletroeletrônica'},
  {v:'outro-curso',l:'Estou em outro curso do IFAL, mas tenho interesse em eletrônica'},
  {v:'externo',l:'Ainda não sou do IFAL, mas tenho interesse em conhecer o curso de Eletroeletrônica'}
];
FE.usuarios = ()=>FE.ls.get('fe_usuarios',{});
FE.usuario = ()=>{const e=localStorage.getItem('fe_sessao'); if(!e) return null; const u=FE.usuarios()[e]; return u?Object.assign({email:e},u):null;};
FE.chaveUser = ()=> (FE.usuario()||{}).email || 'visitante';
async function hashSenha(senha,salt){
  try{
    if(!(window.crypto&&crypto.subtle)) throw 0;
    const enc=new TextEncoder(), key=await crypto.subtle.importKey('raw',enc.encode(senha),'PBKDF2',false,['deriveBits']);
    const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:100000,hash:'SHA-256'},key,256);
    return Array.from(new Uint8Array(bits)).map(b=>b.toString(16).padStart(2,'0')).join('');
  }catch(e){let h=5381; const t=salt+senha; for(let i=0;i<t.length;i++){h=((h<<5)+h+t.charCodeAt(i))>>>0;} return 'f'+h.toString(16);}
}
FE.cadastrar = async function(d){
  const email=d.email.trim().toLowerCase(), us=FE.usuarios();
  if(us[email]) return {erro:'Já existe uma conta com este e-mail neste aparelho. Use a aba Entrar.'};
  const salt=Math.random().toString(36).slice(2)+Date.now().toString(36);
  us[email]={nome:d.nome.trim(),salt,hash:await hashSenha(d.senha,salt),turma:d.turma,turmaExtra:d.turmaExtra||'',criado:Date.now()};
  FE.ls.set('fe_usuarios',us); localStorage.setItem('fe_sessao',email); sessionStorage.removeItem('fe_visitante'); return {ok:true};
};
FE.entrar = async function(email,senha){
  email=email.trim().toLowerCase(); const u=FE.usuarios()[email];
  if(!u) return {erro:'E-mail ou senha incorretos.'};
  if((await hashSenha(senha,u.salt))!==u.hash) return {erro:'E-mail ou senha incorretos.'};
  localStorage.setItem('fe_sessao',email); sessionStorage.removeItem('fe_visitante'); return {ok:true};
};
FE.sair = ()=>{localStorage.removeItem('fe_sessao');sessionStorage.removeItem('fe_visitante');location.href='login.html?trocar=1';};
FE.modal = function(html,opt){
  opt=opt||{};
  const fundo=document.createElement('div'); fundo.className='modal-fundo';
  fundo.innerHTML='<div class="modal'+(opt.largo?' largo':'')+'" role="dialog" aria-modal="true">'+(opt.obrigatorio?'':'<button class="x" aria-label="Fechar">×</button>')+html+'</div>';
  document.body.appendChild(fundo);
  const fechar=()=>{fundo.remove();document.removeEventListener('keydown',tecla);};
  const tecla=e=>{if(e.key==='Escape'&&!opt.obrigatorio)fechar();};
  document.addEventListener('keydown',tecla);
  if(!opt.obrigatorio){fundo.addEventListener('click',e=>{if(e.target===fundo)fechar();});const x=$('.x',fundo);x&&x.addEventListener('click',fechar);}
  return {el:fundo,fechar};
};
function aplicarTema(t){
  document.documentElement.dataset.tema=t; try{localStorage.setItem('fe_tema',t);}catch(e){}
  const m=$('meta[name="theme-color"]'); if(m) m.content=t==='dark'?'#141311':'#fbf8f0';
}
function iniciarTema(){
  const btn=$('#btn-tema'); if(!btn) return;
  aplicarTema(document.documentElement.dataset.tema||'dark');
  btn.addEventListener('click',()=>{
    const novo=document.documentElement.dataset.tema==='dark'?'light':'dark';
    const r=btn.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2;
    if(document.startViewTransition && !reduzir){
      const t=document.startViewTransition(()=>aplicarTema(novo));
      t.ready.then(()=>{
        const raio=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
        document.documentElement.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+raio+'px at '+x+'px '+y+'px)']},{duration:650,easing:'cubic-bezier(.4,0,.2,1)',pseudoElement:'::view-transition-new(root)'});
      }).catch(()=>{});
    }else{
      document.documentElement.classList.add('troca-tema'); aplicarTema(novo);
      setTimeout(()=>document.documentElement.classList.remove('troca-tema'),450);
    }
  });
}
function iniciarConta(){
  const box=$('#conta'); if(!box) return;
  const u=FE.usuario();
  const icone='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>';
  if(!u){ box.innerHTML='<a class="btn btn-sm btn-contorno" href="login.html?trocar=1">'+icone+' Entrar</a>'; return; }
  box.innerHTML='<button class="btn btn-sm btn-contorno" id="btn-conta" aria-haspopup="true" aria-expanded="false">'+icone+' '+FE.esc(FE.primeiroNome(u.nome))+'</button><div class="menu-conta" id="menu-conta" hidden><div class="quem">'+FE.esc(u.nome)+'<br>'+FE.esc(u.email)+'</div><button id="btn-sair">Trocar de conta / Sair</button></div>';
  const b=$('#btn-conta'), m=$('#menu-conta');
  b.addEventListener('click',e=>{e.stopPropagation();m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden));});
  document.addEventListener('click',e=>{if(!box.contains(e.target))m.hidden=true;});
  $('#btn-sair').addEventListener('click',FE.sair);
}
function perguntarTurma(){
  const u=FE.usuario(); if(!u||u.turma) return;
  const opts=FE.TURMAS.map(t=>'<option value="'+t.v+'">'+FE.esc(t.l)+'</option>').join('');
  const m=FE.modal('<h3>Qual é a sua turma?</h3><p>É só uma vez. Isso ajuda a gente a conhecer quem usa o site.</p><div class="campo"><select id="mt-turma"><option value="">Selecione...</option>'+opts+'</select></div><div class="campo" id="mt-extra" hidden><input id="mt-extra-in" type="text" placeholder="Qual?"></div><button class="btn btn-amarelo" id="mt-ok">Salvar</button>',{obrigatorio:true});
  const sel=$('#mt-turma',m.el), ex=$('#mt-extra',m.el);
  sel.addEventListener('change',()=>{ex.hidden=!['outra-eletro','outro-curso'].includes(sel.value);});
  $('#mt-ok',m.el).addEventListener('click',()=>{
    if(!sel.value){sel.focus();return;}
    const us=FE.usuarios(); us[u.email].turma=sel.value; us[u.email].turmaExtra=$('#mt-extra-in',m.el).value||''; FE.ls.set('fe_usuarios',us); m.fechar();
  });
}
function iniciarBusca(){
  const inp=$('#busca'), res=$('#busca-res'); if(!inp||!res) return;
  let indice=null, sel=-1, achados=[];
  function mostrar(){
    const q=FE.norm(inp.value.trim()); if(q.length<2){res.hidden=true;return;}
    indice=indice||FE.indiceBusca().map(i=>Object.assign(i,{n:FE.norm(i.k)}));
    const termos=q.split(/\s+/); achados=indice.filter(i=>termos.every(t=>i.n.includes(t))).slice(0,7); sel=-1;
    res.innerHTML=achados.length?achados.map(a=>'<a href="'+a.u+'"><span>'+FE.esc(a.t)+'</span><small>'+FE.esc(a.s)+'</small></a>').join(''):'<div class="busca-vazio">Nada encontrado. Tente "simulador", "exercício" ou "resistor".</div>';
    res.hidden=false;
  }
  inp.addEventListener('input',mostrar);
  inp.addEventListener('keydown',e=>{
    const links=$$('a',res);
    if(e.key==='ArrowDown'&&links.length){e.preventDefault();sel=(sel+1)%links.length;}
    else if(e.key==='ArrowUp'&&links.length){e.preventDefault();sel=(sel-1+links.length)%links.length;}
    else if(e.key==='Enter'){e.preventDefault();const alvo=links[sel>=0?sel:0];if(alvo)location.href=alvo.getAttribute('href');return;}
    else if(e.key==='Escape'){res.hidden=true;return;} else return;
    links.forEach((l,i)=>l.classList.toggle('sel',i===sel));
  });
  document.addEventListener('click',e=>{if(!res.contains(e.target)&&e.target!==inp)res.hidden=true;});
}
function iniciarInstalar(){
  const btn=$('#btn-instalar'); if(!btn) return;
  let diferido=null; addEventListener('beforeinstallprompt',e=>{e.preventDefault();diferido=e;});
  const ua=navigator.userAgent, ios=/iPhone|iPad|iPod/.test(ua);
  const movel=ios||((matchMedia('(pointer:coarse)').matches)&&((navigator.userAgentData&&navigator.userAgentData.mobile)||/Android|Mobile/i.test(ua)));
  const instalado=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  btn.hidden=!(movel&&!instalado);
  btn.addEventListener('click',async()=>{
    if(diferido){diferido.prompt();try{await diferido.userChoice;}catch(e){}diferido=null;return;}
    FE.modal(ios?'<h3>Instalar no iPhone / iPad</h3><p>Toque no botão de compartilhar do Safari e escolha <b>Adicionar à Tela de Início</b>.</p>':'<h3>Instalar o app</h3><p>Toque nos três pontinhos do navegador e escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</p>');
  });
  addEventListener('appinstalled',()=>{btn.hidden=true;});
}
function iniciarMensagem(){
  const f=$('#form-msg'); if(!f) return;
  const u=FE.usuario(); if(u){f.nome.value=u.nome;f.email.value=u.email;}
  f.addEventListener('submit',async e=>{
    e.preventDefault(); const btn=$('button[type=submit]',f), st=$('#msg-status');
    if(f._honey&&f._honey.value) return;
    btn.disabled=true; st.className=''; st.textContent='Enviando...';
    try{
      const r=await fetch('https://formsubmit.co/ajax/mvs54@aluno.ifal.edu.br',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({name:f.nome.value,email:f.email.value,assunto:f.assunto.value,message:f.mensagem.value,_subject:'Foco em Eletro: '+f.assunto.value,_captcha:'false',_template:'table'})});
      if(!r.ok) throw 0;
      st.className='ok-msg'; st.textContent='Mensagem enviada! Responderemos por e-mail.'; f.mensagem.value='';
    }catch(err){
      st.className=''; st.innerHTML='Não foi possível enviar agora. <a href="mailto:mvs54@aluno.ifal.edu.br?subject='+encodeURIComponent('Foco em Eletro: '+f.assunto.value)+'&body='+encodeURIComponent(f.mensagem.value)+'" style="text-decoration:underline">Envie pelo seu e-mail</a>.';
    }
    btn.disabled=false;
  });
}
function iniciarReveal(){
  const els=$$('.rev'); if(!els.length) return;
  if(!('IntersectionObserver' in window)||reduzir){els.forEach(e=>e.classList.add('on'));return;}
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('on');io.unobserve(en.target);}}),{threshold:.12});
  els.forEach(e=>io.observe(e));
}
document.addEventListener('DOMContentLoaded',()=>{iniciarTema();iniciarConta();iniciarBusca();iniciarInstalar();iniciarMensagem();iniciarReveal();perguntarTurma();});
if('serviceWorker' in navigator && location.protocol.indexOf('http')===0){addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));}
})();
