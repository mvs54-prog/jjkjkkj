(function(){
'use strict';
const FE=window.FE, $=FE.$;
const play='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
function videoaulas(){
  const abas=$('#v-anos'), alvo=$('#v-lista'); const q=+(new URLSearchParams(location.search).get('ano'))||1;
  function mostrar(ano){
    FE.$$('button',abas).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.ano===ano)));
    alvo.innerHTML=FE.videos.filter(v=>v.ano===ano).map(v=>'<button class="vcard" data-i="'+FE.videos.indexOf(v)+'"><div class="vthumb"><span class="play">'+play+'</span></div><div class="vinfo"><span class="tag am">'+v.ano+'º ano</span><span class="tag">'+FE.esc(v.materia)+'</span><h3>'+FE.esc(v.titulo)+'</h3>'+(v.youtube?'':'<div class="soon">Em breve</div>')+'</div></button>').join('');
    FE.$$('.vcard',alvo).forEach(c=>c.addEventListener('click',()=>{
      const v=FE.videos[+c.dataset.i];
      if(v.youtube) FE.modal('<h3>'+FE.esc(v.titulo)+'</h3><div class="video-wrap"><iframe src="https://www.youtube.com/embed/'+encodeURIComponent(v.youtube)+'" title="'+FE.esc(v.titulo)+'" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>',{largo:true});
      else FE.modal('<h3>'+FE.esc(v.titulo)+'</h3><p>Esta videoaula ainda está sendo gravada e vai aparecer aqui em breve. 🎬</p>');
    }));
  }
  FE.$$('button',abas).forEach(b=>{const n=FE.videos.filter(v=>v.ano===+b.dataset.ano).length; b.textContent=b.dataset.ano+'º ano · '+n+(n===1?' aula':' aulas'); b.addEventListener('click',()=>mostrar(+b.dataset.ano));});
  mostrar(q>=1&&q<=3?q:1);
}
function projetos(){
  $('#p-lista').innerHTML=FE.projetos.map(p=>'<div class="card hover rev"><div class="vthumb" style="border-radius:10px;margin-bottom:14px"><span class="play">'+play+'</span></div><span class="tag am">'+FE.esc(p.tipo)+'</span><h3>'+FE.esc(p.titulo)+'</h3><p>'+FE.esc(p.desc)+'</p></div>').join('');
}
function duvidas(){
  const lista=$('#d-lista'), busca=$('#d-busca'), filtros=$('#d-filtros'), cont=$('#d-cont');
  const cats=['Todas'].concat(Array.from(new Set(FE.duvidas.map(d=>d[0])))); let cat='Todas';
  filtros.innerHTML=cats.map(c=>'<button class="fbtn" aria-pressed="'+(c==='Todas')+'">'+FE.esc(c)+'</button>').join('');
  const chev='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  function render(){
    const t=FE.norm(busca.value.trim());
    const itens=FE.duvidas.map((d,i)=>({d,i})).filter(x=>(cat==='Todas'||x.d[0]===cat)&&(!t||FE.norm(x.d[1]+' '+x.d[2]).includes(t)));
    cont.textContent=itens.length+(itens.length===1?' pergunta':' perguntas');
    lista.innerHTML=itens.length?itens.map(x=>'<div class="acc" id="q'+x.i+'"><button aria-expanded="false"><span>'+FE.esc(x.d[1])+'</span>'+chev+'</button><div class="corpo"><div><p>'+FE.esc(x.d[2])+'</p><div class="cat"><span class="tag">'+FE.esc(x.d[0])+'</span></div></div></div></div>').join(''):'<div class="vazio">Nenhuma pergunta encontrada. Que tal mandar a sua?</div>';
    FE.$$('.acc>button',lista).forEach(b=>b.addEventListener('click',()=>{const a=b.parentElement, ab=a.classList.toggle('aberto'); b.setAttribute('aria-expanded',String(ab));}));
  }
  FE.$$('button',filtros).forEach((b,i)=>b.addEventListener('click',()=>{cat=cats[i]; FE.$$('button',filtros).forEach(x=>x.setAttribute('aria-pressed','false')); b.setAttribute('aria-pressed','true'); render();}));
  busca.addEventListener('input',render); render();
  const q=new URLSearchParams(location.search).get('q');
  if(q!==null&&FE.duvidas[+q]){const el=document.getElementById('q'+(+q)); if(el){el.classList.add('aberto');el.querySelector('button').setAttribute('aria-expanded','true');setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:'center'}),150);}}
}
function login(){
  const params=new URLSearchParams(location.search), volta=params.get('volta')||'index.html';
  if(localStorage.getItem('fe_sessao')&&!params.get('trocar')){location.replace('index.html');return;}
  const abas=FE.$$('.tabs button'), fEntrar=$('#f-entrar'), fCad=$('#f-cadastro'), erro=$('#erro');
  function aba(i){abas.forEach((b,j)=>b.setAttribute('aria-selected',String(i===j)));fEntrar.hidden=i!==0;fCad.hidden=i!==1;erro.hidden=true;}
  abas.forEach((b,i)=>b.addEventListener('click',()=>aba(i))); aba(0);
  $('#turma').innerHTML='<option value="">Selecione...</option>'+FE.TURMAS.map(t=>'<option value="'+t.v+'">'+FE.esc(t.l)+'</option>').join('');
  $('#turma').addEventListener('change',()=>{const v=$('#turma').value;$('#turma-extra-box').hidden=!['outra-eletro','outro-curso'].includes(v);$('#turma-extra').placeholder=v==='outro-curso'?'Qual curso? (opcional)':'Qual turma?';});
  FE.$$('.ver-senha').forEach(b=>b.addEventListener('click',()=>{const i=b.previousElementSibling;i.type=i.type==='password'?'text':'password';b.textContent=i.type==='password'?'Mostrar':'Ocultar';}));
  const mostrarErro=m=>{erro.textContent=m;erro.hidden=false;};
  const ir=()=>{location.href=volta.replace(/[^\w.\-?=&%]/g,'')||'index.html';};
  fEntrar.addEventListener('submit',async e=>{e.preventDefault(); const r=await FE.entrar($('#e-email').value,$('#e-senha').value); r.erro?mostrarErro(r.erro):ir();});
  fCad.addEventListener('submit',async e=>{
    e.preventDefault();
    const nome=$('#c-nome').value.trim(), email=$('#c-email').value.trim(), s1=$('#c-senha').value, s2=$('#c-senha2').value, turma=$('#turma').value;
    if(nome.split(/\s+/).length<2) return mostrarErro('Digite seu nome completo (nome e sobrenome).');
    if(s1.length<8) return mostrarErro('A senha precisa ter pelo menos 8 caracteres.');
    if(s1!==s2) return mostrarErro('As senhas não são iguais.');
    if(!turma) return mostrarErro('Escolha a sua turma.');
    const r=await FE.cadastrar({nome,email,senha:s1,turma,turmaExtra:$('#turma-extra').value}); r.erro?mostrarErro(r.erro):ir();
  });
  $('#visitante').addEventListener('click',e=>{e.preventDefault();sessionStorage.setItem('fe_visitante','1');ir();});
}
document.addEventListener('DOMContentLoaded',()=>{const pag=document.body.dataset.pagina; if(pag==='videoaulas')videoaulas(); if(pag==='projetos')projetos(); if(pag==='duvidas')duvidas(); if(pag==='login')login();});
})();
