(function(){
'use strict';
const FE=window.FE, $=FE.$, ls=FE.ls;
FE.TEMPO={drenoBase:6,drenoPorNivel:0.5,drenoMax:16,acerto:22,erro:20,acertosPorNivel:5}; /* ajuste aqui a dificuldade da barra */
const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const virg=n=>(Math.round(n*100)/100).toString().replace('.',',');
const fmtOhm=v=>v>=1e6?virg(v/1e6)+' MΩ':v>=1e3?virg(v/1e3)+' kΩ':virg(v)+' Ω';
function limparAntigos(){try{const hoje=FE.hoje();Object.keys(localStorage).forEach(k=>{if(k.indexOf('fe_rank_')===0){const d=k.slice(-10);if(d<hoje&&(Date.parse(hoje)-Date.parse(d))>7*864e5)localStorage.removeItem(k);}});}catch(e){}}
FE.chaveRank=id=>'fe_rank_'+id+'_'+FE.hoje();
FE.rankingJogo=function(id,el){
  if(!el) return;
  const lista=ls.get(FE.chaveRank(id),[]), melhor={};
  lista.forEach(p=>{const m=melhor[p.email]; if(!m||p.pontos>m.pontos||(p.pontos===m.pontos&&p.tempo<m.tempo)) melhor[p.email]=p;});
  const linhas=Object.values(melhor).sort((a,b)=>b.pontos-a.pontos||a.tempo-b.tempo), eu=(FE.usuario()||{}).email;
  if(!linhas.length){el.innerHTML='<div class="vazio">Ninguém jogou hoje ainda. Seja o primeiro!</div>';return;}
  el.innerHTML='<table class="rank"><thead><tr><th>#</th><th>Jogador</th><th>Pontos</th><th>Acertos</th><th>Tempo jogado</th></tr></thead><tbody>'+linhas.slice(0,10).map((p,i)=>'<tr'+(p.email===eu?' class="eu"':'')+'><td class="pos">'+(i+1)+'º</td><td>'+FE.esc(p.nome)+'</td><td>'+p.pontos+'</td><td>'+p.acertos+'</td><td>'+FE.fmtTempo(p.tempo)+'</td></tr>').join('')+'</tbody></table>';
};
FE.iniciarJogo=function(cfg){
  const raiz=document.getElementById('jogo'); if(!raiz) return;
  const C=FE.TEMPO; let est=null, raf=0; limparAntigos();
  function inicio(){
    raiz.innerHTML='<div class="fim"><h2>'+cfg.nome+'</h2><p style="color:var(--text2);max-width:560px;margin:8px auto 18px">'+cfg.regras+'<br><br>Uma <b>barra de tempo</b> vai esvaziando. Cada acerto enche um pouco e cada erro esvazia mais. Se ela acabar, a partida termina. Quanto mais você acerta, mais rápido ela desce.</p>'+(FE.usuario()?'':'<p class="nota" style="margin-bottom:14px">Você está como visitante: entre com uma conta para aparecer no ranking.</p>')+'<button class="btn btn-amarelo" id="go">Começar</button></div>';
    $('#go').addEventListener('click',comecar);
  }
  function comecar(){
    cancelAnimationFrame(raf);
    est={pontos:0,acertos:0,erros:0,nivel:1,barra:100,t0:performance.now(),ultimo:performance.now(),pausado:true,fim:false,q:null,respondido:false};
    raiz.innerHTML='<div class="hud"><span>Pontos: <b id="h-p">0</b></span><span>Nível: <b id="h-n">1</b></span><span>Acertos: <b id="h-a">0</b></span><span>Tempo: <b id="h-t">0:00</b></span></div><div class="barra-wrap" id="bw" role="progressbar" aria-label="Tempo restante" aria-valuemin="0" aria-valuemax="100"><div class="barra" id="barra"></div></div><div id="palco"></div>';
    proxima(); est.ultimo=performance.now(); raf=requestAnimationFrame(loop);
  }
  function proxima(){
    est.q=cfg.gerar(est.nivel); est.respondido=false; est.pausado=false; const q=est.q;
    $('#palco').innerHTML='<div class="q-tit">'+q.titulo+'</div><div class="q-vis">'+(q.visual||'')+'</div><div class="opcoes'+(q.duas?' duas':'')+'">'+q.opcoes.map((o,i)=>'<button class="opcao" data-i="'+i+'"><span class="let">'+'ABCD'[i]+'</span>'+o.txt+'</button>').join('')+'</div><div class="expl" id="expl" aria-live="polite">Responda antes que a barra acabe!</div>';
    Array.from(raiz.querySelectorAll('.opcao')).forEach(b=>b.addEventListener('click',()=>responder(+b.dataset.i)));
  }
  function atualizarHud(){
    $('#h-p').textContent=est.pontos; $('#h-n').textContent=est.nivel; $('#h-a').textContent=est.acertos; $('#h-t').textContent=FE.fmtTempo((performance.now()-est.t0)/1000);
    const b=$('#barra'); b.style.width=est.barra+'%'; b.className='barra'+(est.barra<=25?' baixa':est.barra<=50?' med':''); $('#bw').setAttribute('aria-valuenow',Math.round(est.barra));
  }
  function loop(now){
    if(!est||est.fim) return;
    const dt=Math.min(.25,(now-est.ultimo)/1000); est.ultimo=now;
    if(!est.pausado){const taxa=Math.min(C.drenoMax,C.drenoBase+(est.nivel-1)*C.drenoPorNivel); est.barra-=taxa*dt; if(est.barra<=0){est.barra=0;atualizarHud();return fim();}}
    atualizarHud(); raf=requestAnimationFrame(loop);
  }
  function efeito(cl){const bw=$('#bw');bw.classList.remove('pulse','dano');void bw.offsetWidth;bw.classList.add(cl);}
  function responder(i){
    if(est.respondido||est.fim) return; est.respondido=true; est.pausado=true;
    const q=est.q, ok=q.opcoes[i].ok, bts=Array.from(raiz.querySelectorAll('.opcao'));
    bts.forEach((b,j)=>{b.disabled=true; if(q.opcoes[j].ok) b.classList.add('certo'); else if(j===i) b.classList.add('errado'); else b.classList.add('apagada');});
    if(ok){est.acertos++; est.pontos+=10+(est.nivel-1)*2; est.barra=Math.min(100,est.barra+C.acerto); est.nivel=1+Math.floor(est.acertos/C.acertosPorNivel); efeito('pulse');}
    else{est.erros++; est.barra=Math.max(0,est.barra-C.erro); efeito('dano');}
    $('#expl').innerHTML=(ok?'<b style="color:var(--ok)">Certo!</b> ':'<b style="color:var(--bad)">Não foi dessa vez.</b> ')+q.explicacao;
    atualizarHud(); setTimeout(()=>{if(est.fim)return; if(est.barra<=0)fim(); else proxima();},ok?1000:2400);
  }
  function fim(){
    if(est.fim) return; est.fim=true; cancelAnimationFrame(raf);
    const tempo=(performance.now()-est.t0)/1000, u=FE.usuario(); let pos='';
    if(u&&est.pontos>0){
      const k=FE.chaveRank(cfg.id), l=ls.get(k,[]);
      l.push({email:u.email,nome:FE.primeiroNome(u.nome),pontos:est.pontos,acertos:est.acertos,tempo:Math.round(tempo),ts:Date.now()}); ls.set(k,l);
      ls.set('fe_pontos_'+u.email,(ls.get('fe_pontos_'+u.email,0))+est.pontos);
      const melhor={}; l.forEach(p=>{const m=melhor[p.email]; if(!m||p.pontos>m.pontos||(p.pontos===m.pontos&&p.tempo<m.tempo)) melhor[p.email]=p;});
      const ord=Object.values(melhor).sort((a,b)=>b.pontos-a.pontos||a.tempo-b.tempo);
      pos='<p>Sua melhor posição hoje: <b>'+(ord.findIndex(p=>p.email===u.email)+1)+'º lugar</b> no ranking.</p>';
    }else if(!u){pos='<p class="nota">Entre com uma conta para salvar sua pontuação no ranking.</p>';}
    raiz.innerHTML='<div class="fim"><h2>A barra acabou!</h2><div class="grande">'+est.pontos+' pts</div><div class="linhas"><span>Acertos: <b>'+est.acertos+'</b></span><span>Erros: <b>'+est.erros+'</b></span><span>Nível: <b>'+est.nivel+'</b></span><span>Tempo jogado: <b>'+FE.fmtTempo(tempo)+'</b></span></div>'+pos+'<div class="acoes" style="justify-content:center"><button class="btn btn-amarelo" id="again">Jogar de novo</button><a class="btn btn-contorno" href="jogos.html">Voltar aos jogos</a></div></div>';
    $('#again').addEventListener('click',comecar); FE.rankingJogo(cfg.id,document.getElementById('rank-jogo'));
  }
  inicio(); FE.rankingJogo(cfg.id,document.getElementById('rank-jogo'));
};
const COR=[{n:'preto',c:'#1a1a1a',d:0},{n:'marrom',c:'#7a4318',d:1},{n:'vermelho',c:'#d32f2f',d:2},{n:'laranja',c:'#f57c00',d:3},{n:'amarelo',c:'#f9d71c',d:4},{n:'verde',c:'#2e9d4a',d:5},{n:'azul',c:'#1e6fd9',d:6},{n:'violeta',c:'#8e3cc4',d:7},{n:'cinza',c:'#9a9a9a',d:8},{n:'branco',c:'#f4f4f4',d:9}];
FE.COR=COR;
const OURO={n:'dourado',c:'#d4a72c'}, PRATA={n:'prata',c:'#c4c4c4'};
const E24_2=[10,11,12,13,15,16,18,20,22,24,27,30,33,36,39,43,47,51,56,62,68,75,82,91];
const E24_3=[100,110,120,130,150,160,180,200,220,240,270,300,330,360,390,430,470,510,560,620,680,750,820,910];
const sig=v=>String(v).replace(/0+$/,''); const repetido=v=>{const s=sig(v);return s.length>=2&&s[0]===s[1];};
FE.svgResistor=function(bandas){
  const n=bandas.length, xs=n===4?[150,190,230,350]:[150,188,226,264,356]; let b='';
  bandas.forEach((c,i)=>{b+='<rect x="'+xs[i]+'" y="38" width="20" height="76" fill="'+c+'" stroke="rgba(0,0,0,.25)" stroke-width="1"/>';});
  return '<svg viewBox="0 0 520 152" width="460" role="img" aria-label="Resistor de '+n+' faixas"><defs><clipPath id="corpo'+n+'"><rect x="108" y="38" width="304" height="76" rx="30"/></clipPath></defs><line x1="10" y1="76" x2="110" y2="76" stroke="#a9a9a9" stroke-width="9" stroke-linecap="round"/><line x1="410" y1="76" x2="510" y2="76" stroke="#a9a9a9" stroke-width="9" stroke-linecap="round"/><rect x="108" y="38" width="304" height="76" rx="30" fill="#e4c79d" stroke="#b8956a" stroke-width="3"/><g clip-path="url(#corpo'+n+')">'+b+'</g></svg>';
};
FE.gerarResistor=function(){
  for(let tent=0;tent<80;tent++){
    const cinco=Math.random()<0.5, lista=cinco?E24_3:E24_2, idx=rnd(0,lista.length-1), base=lista[idx], e=cinco?rnd(0,3):rnd(0,4), valor=base*Math.pow(10,e), digs=String(base).split('').map(Number), pool=new Set();
    const add=v=>{if(v>=10&&v!==valor&&Number.isInteger(v))pool.add(v);};
    if(e<(cinco?3:4)) add(valor*10); if(e>0) add(valor/10);
    [-2,-1,1,2].forEach(d=>{const b2=lista[idx+d]; if(b2){add(b2*Math.pow(10,e)); if(e>0&&Math.random()<.5)add(b2*Math.pow(10,e-1)); if(e<(cinco?3:4)&&Math.random()<.5)add(b2*Math.pow(10,e+1));}});
    lista.filter(b2=>repetido(b2*10)&&b2!==base).forEach(b2=>{add(b2*Math.pow(10,e)); if(Math.random()<.5)add(b2*Math.pow(10,e>0?e-1:e));});
    const sw=cinco?Number(''+digs[1]+digs[0]+digs[2]):Number(''+digs[1]+digs[0]); if(lista.includes(sw)&&sw!==base) add(sw*Math.pow(10,e));
    const cand=Array.from(pool); if(cand.length<3) continue;
    let escolha=null;
    for(let t=0;t<120&&!escolha;t++){const tri=shuffle(cand).slice(0,3), todos=[valor].concat(tri); if(new Set(todos.map(fmtOhm)).size<4) continue; const rep=todos.filter(repetido).length; if(rep===1||rep===3) continue; escolha=todos;}
    if(!escolha) continue;
    const idxs=cinco?[digs[0],digs[1],digs[2],e]:[digs[0],digs[1],e], cores=idxs.map(i=>COR[i]);
    const tol=cinco?pick([{n:'marrom',c:COR[1].c,t:'±1%'},{n:'vermelho',c:COR[2].c,t:'±2%'}]):pick([{n:'dourado',c:OURO.c,t:'±5%'},{n:'prata',c:PRATA.c,t:'±10%'}]);
    const nomeDigs=cores.slice(0,-1).map(c=>c.n+' ('+c.d+')').join(', ');
    return {titulo:'Qual é o valor deste resistor de '+(cinco?5:4)+' faixas?',visual:FE.svgResistor(cores.map(c=>c.c).concat([tol.c])),opcoes:shuffle(escolha.map(v=>({txt:fmtOhm(v),ok:v===valor}))),explicacao:nomeDigs+' formam '+base+'; '+cores[cores.length-1].n+' é o multiplicador ×'+Math.pow(10,e).toLocaleString('pt-BR')+'; '+tol.n+' é a tolerância '+tol.t+'. Resposta: <b>'+fmtOhm(valor)+' '+tol.t+'</b>.'};
  }
  return FE.gerarResistor();
};
const PORTAS={AND:(a,b)=>a&b,OR:(a,b)=>a|b,NAND:(a,b)=>1-(a&b),NOR:(a,b)=>1-(a|b),XOR:(a,b)=>a^b,XNOR:(a,b)=>1-(a^b)}, NP=Object.keys(PORTAS);
const bin2=v=>[{txt:'0',ok:v===0},{txt:'1',ok:v===1}];
FE.gerarLogica=function(nivel){
  const t=Math.random();
  if(t<0.34){
    const g=pick(NP), outras=shuffle(NP.filter(x=>x!==g)).slice(0,3);
    let tab='<table class="tabela-cores" style="max-width:260px;text-align:center"><tr><th>A</th><th>B</th><th>S</th></tr>';
    [[0,0],[0,1],[1,0],[1,1]].forEach(r=>{tab+='<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td><b>'+PORTAS[g](r[0],r[1])+'</b></td></tr>';}); tab+='</table>';
    return {titulo:'Qual porta lógica tem esta tabela-verdade?',visual:tab,opcoes:shuffle([g].concat(outras).map(n=>({txt:n,ok:n===g}))),explicacao:'A saída S = '+[0,1].flatMap(a=>[0,1].map(b=>PORTAS[g](a,b))).join('')+' (para AB = 00, 01, 10, 11) é a da porta <b>'+g+'</b>.'};
  }
  if(t<0.7||nivel<2){const g=pick(NP), a=rnd(0,1), b=rnd(0,1), s=PORTAS[g](a,b); return {titulo:'Qual é a saída S da porta '+g+' com A = '+a+' e B = '+b+'?',duas:true,visual:'<span class="formula">S = A '+g+' B</span>',opcoes:bin2(s),explicacao:'A '+g+' com A = '+a+' e B = '+b+' resulta em <b>S = '+s+'</b>.'};}
  const o1=pick(NP), o2=pick(NP), a=rnd(0,1), b=rnd(0,1), c=rnd(0,1), m=PORTAS[o1](a,b), s=PORTAS[o2](m,c);
  return {titulo:'Calcule a saída S do circuito',duas:true,visual:'<span class="formula">S = (A '+o1+' B) '+o2+' C</span><span class="formula">A = '+a+' · B = '+b+' · C = '+c+'</span>',opcoes:bin2(s),explicacao:'Primeiro: A '+o1+' B = '+a+' '+o1+' '+b+' = '+m+'. Depois: '+m+' '+o2+' C = '+m+' '+o2+' '+c+' = <b>'+s+'</b>.'};
};
function tres(correto,cands,fmt){
  const vistos=new Set([fmt(correto)]), out=[];
  shuffle(cands).forEach(v=>{const f=fmt(v); if(v>0&&isFinite(v)&&!vistos.has(f)&&out.length<3){vistos.add(f);out.push(v);}});
  let extra=1; while(out.length<3){const v=correto+extra*Math.max(1,Math.round(correto*0.15)); extra=extra>0?-extra:-extra+1; const f=fmt(v); if(v>0&&!vistos.has(f)){vistos.add(f);out.push(v);}}
  return out;
}
const opc=(correto,errados,fmt)=>shuffle([correto].concat(errados).map(v=>({txt:fmt(v),ok:v===correto})));
const ST='fill="none" stroke="var(--text)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
const zzh=(x,y,w)=>{let p='M'+x+' '+y+' h8';const n=6,s=(w-16)/n;for(let i=0;i<n;i++){p+=' l'+(s/2)+' '+(i%2?14:-14)+' l'+(s/2)+' '+(i%2?-14:14);}return p+' h8';};
const zzv=(x,y,h)=>{let p='M'+x+' '+y+' v8';const n=6,s=(h-16)/n;for(let i=0;i<n;i++){p+=' l'+(i%2?14:-14)+' '+(s/2)+' l'+(i%2?-14:14)+' '+(s/2);}return p+' v8';};
function svgSerie(rs){
  const passo=Math.floor(380/rs.length); let s='<svg viewBox="0 0 520 120" width="460" role="img" aria-label="Resistores em série"><g '+ST+'><path d="M10 70 H30"/>';
  rs.forEach((r,i)=>{const x=30+i*passo;s+='<path stroke="var(--ink)" d="'+zzh(x,70,passo-14)+'"/><path d="M'+(x+passo-14)+' 70 H'+(x+passo)+'"/>';});
  s+='<path d="M'+(30+rs.length*passo)+' 70 H500"/></g>';
  rs.forEach((r,i)=>{s+='<text x="'+(30+i*passo+(passo-14)/2)+'" y="32" text-anchor="middle" fill="var(--text)" font-weight="700" font-size="16">'+fmtOhm(r)+'</text>';});
  return s+'</svg>';
}
function svgLed(vs,vl,ma){
  return '<svg viewBox="0 0 520 170" width="460" role="img" aria-label="Fonte, resistor e LED em série"><g '+ST+'><path d="M80 40 H150"/><path stroke="var(--ink)" d="'+zzh(150,40,150)+'"/><path d="M300 40 H430 V72"/><path stroke="var(--ink)" d="M412 72 H448 L430 100 Z M412 100 H448"/><path d="M430 100 V140 H80 V96"/><path d="M80 40 V64 M62 64 H98"/><path stroke-width="6" d="M70 80 H90"/><path d="M80 80 V96"/></g><text x="24" y="86" fill="var(--text)" font-weight="800" font-size="16">'+vs+' V</text><text x="225" y="22" fill="var(--ink)" font-weight="800" font-size="18" text-anchor="middle">R = ?</text><text x="470" y="92" fill="var(--text)" font-weight="700" font-size="14">LED</text><text x="470" y="110" fill="var(--text)" font-weight="700" font-size="13">'+vl+' V · '+ma+' mA</text></svg>';
}
function svgDivisor(vin,r1,r2){
  return '<svg viewBox="0 0 520 230" width="420" role="img" aria-label="Divisor de tensão"><g '+ST+'><path d="M200 14 V30"/><path stroke="var(--ink)" d="'+zzv(200,30,70)+'"/><path d="M200 100 V120"/><path stroke="var(--ink)" d="'+zzv(200,120,70)+'"/><path d="M200 190 V212 M184 212 H216 M190 219 H210"/><path d="M200 120 H330"/><path d="M130 14 H200"/></g><circle cx="200" cy="110" r="5" fill="var(--text)"/><circle cx="130" cy="14" r="5" fill="var(--text)"/><text x="125" y="20" fill="var(--text)" font-weight="800" font-size="16" text-anchor="end">Vin = '+vin+' V</text><text x="226" y="70" fill="var(--text)" font-weight="700" font-size="15">R1 = '+fmtOhm(r1)+'</text><text x="226" y="160" fill="var(--text)" font-weight="700" font-size="15">R2 = '+fmtOhm(r2)+'</text><text x="338" y="126" fill="var(--ink)" font-weight="800" font-size="17">Vout = ?</text></svg>';
}
FE.gerarCircuito=function(){
  const t=rnd(1,5);
  if(t===1){
    const vs=pick([5,9,12]), vl=pick([2,3]), ma=pick([10,20]), R=(vs-vl)/(ma/1000), err=tres(R,[vs/(ma/1000),(vs+vl)/(ma/1000),R*2,R/2,(vs-vl)/((ma*2)/1000)],fmtOhm);
    return {titulo:'Qual resistor em série acende este LED com segurança?',visual:svgLed(vs,vl,ma),opcoes:opc(R,err,fmtOhm),explicacao:'O resistor precisa "segurar" a diferença de tensão: R = (V − V<sub>LED</sub>) ÷ I = ('+vs+' − '+vl+') ÷ '+(ma/1000)+' = <b>'+fmtOhm(R)+'</b>.'};
  }
  if(t===2){
    const pool=[100,150,220,330,470,680,1000], n=pick([2,3]), rs=shuffle(pool).slice(0,n), soma=rs.reduce((a,b)=>a+b,0), mn=Math.min(...rs), mx=Math.max(...rs);
    const err=tres(soma,[soma-mn,soma+mn,soma-mx,soma+Math.round((mx-mn)/2),Math.round(soma*0.9),Math.round(soma*1.1)],fmtOhm);
    return {titulo:'Qual é a resistência total deste circuito em série?',visual:svgSerie(rs),opcoes:opc(soma,err,fmtOhm),explicacao:'Em série as resistências se somam: '+rs.map(fmtOhm).join(' + ')+' = <b>'+fmtOhm(soma)+'</b>.'};
  }
  if(t===3){
    const [a,b,r]=pick([[100,100,50],[200,200,100],[100,300,75],[300,600,200],[200,300,120],[60,120,40],[30,60,20],[150,150,75],[600,300,200],[120,60,40]]);
    const err=tres(r,[(a+b)/2,Math.min(a,b),Math.round(r*1.2),Math.round(r*0.8),Math.round(r*1.5)],fmtOhm);
    return {titulo:'Dois resistores de '+fmtOhm(a)+' e '+fmtOhm(b)+' estão em paralelo. Qual é a resistência equivalente?',visual:'<span class="formula">R<sub>eq</sub> = (R1 × R2) ÷ (R1 + R2)</span>',opcoes:opc(r,err,fmtOhm),explicacao:'R<sub>eq</sub> = ('+a+' × '+b+') ÷ ('+a+' + '+b+') = '+(a*b)+' ÷ '+(a+b)+' = <b>'+fmtOhm(r)+'</b>.'};
  }
  if(t===4){
    const [vin,r1,r2,vo]=pick([[12,1000,1000,6],[12,2000,1000,4],[12,3000,1000,3],[9,2000,1000,3],[10,1000,4000,8],[15,1000,2000,10],[12,1000,3000,9],[20,3000,1000,5]]), fv=v=>virg(v)+' V';
    const err=tres(vo,[vin*r1/(r1+r2),vin/2,vo+1,vo-1,vo*1.5,vo+2],fv);
    return {titulo:'Qual é a tensão de saída (Vout) sobre R2 neste divisor de tensão?',visual:svgDivisor(vin,r1,r2),opcoes:opc(vo,err,fv),explicacao:'V<sub>out</sub> = V<sub>in</sub> × R2 ÷ (R1 + R2) = '+vin+' × '+r2+' ÷ '+(r1+r2)+' = <b>'+fv(vo)+'</b>.'};
  }
  const [v,r1,r2,ma]=pick([[12,100,200,40],[12,200,400,20],[9,300,600,10],[6,100,200,20],[24,100,300,60],[12,100,300,30],[10,200,300,20],[15,200,300,30],[9,100,200,30],[5,100,150,20]]), fm=x=>virg(x)+' mA';
  const err=tres(ma,[v/r1*1000,v/r2*1000,ma*2,ma/2,ma+10,ma-10],fm);
  return {titulo:'Dois resistores de '+fmtOhm(r1)+' e '+fmtOhm(r2)+' em série estão ligados a uma fonte de '+v+' V. Qual é a corrente do circuito?',visual:svgSerie([r1,r2]),opcoes:opc(ma,err,fm),explicacao:'R<sub>total</sub> = '+r1+' + '+r2+' = '+(r1+r2)+' Ω. I = V ÷ R = '+v+' ÷ '+(r1+r2)+' = <b>'+fm(ma)+'</b>.'};
};
document.addEventListener('DOMContentLoaded',()=>{
  const pag=document.body.dataset.pagina;
  if(pag==='jogo-resistores') FE.iniciarJogo({id:'resistores',nome:'Jogo dos resistores',regras:'Leia as faixas coloridas do resistor (de 4 ou de 5 faixas) e escolha o valor correto.',gerar:FE.gerarResistor});
  if(pag==='jogo-logica') FE.iniciarJogo({id:'logica',nome:'Desafio de lógica digital',regras:'Identifique portas lógicas, leia tabelas-verdade e calcule saídas de circuitos.',gerar:FE.gerarLogica});
  if(pag==='jogo-circuito') FE.iniciarJogo({id:'circuito',nome:'Monte o circuito',regras:'Calcule o resistor certo, a resistência total, a tensão e a corrente de circuitos simples.',gerar:FE.gerarCircuito});
  const pts=document.getElementById('pts-site'); if(pts){const u=FE.usuario(); pts.textContent=u?ls.get('fe_pontos_'+u.email,0):0;}
  const ex=document.getElementById('tabela-cores');
  if(ex){
    const dig=FE.COR.map(c=>'<tr><td><span class="cor-bola" style="background:'+c.c+'"></span>'+c.n+'</td><td>'+c.d+'</td><td>×'+Math.pow(10,c.d).toLocaleString('pt-BR')+'</td></tr>').join('');
    ex.innerHTML='<table class="tabela-cores"><thead><tr><th>Cor</th><th>Algarismo</th><th>Multiplicador</th></tr></thead><tbody>'+dig+'<tr><td><span class="cor-bola" style="background:'+OURO.c+'"></span>dourado</td><td>—</td><td>tolerância ±5%</td></tr><tr><td><span class="cor-bola" style="background:'+PRATA.c+'"></span>prata</td><td>—</td><td>tolerância ±10%</td></tr></tbody></table>';
  }
  const e4=document.getElementById('ex4'), e5=document.getElementById('ex5');
  if(e4) e4.innerHTML=FE.svgResistor([COR[1].c,COR[0].c,COR[2].c,OURO.c]);
  if(e5) e5.innerHTML=FE.svgResistor([COR[1].c,COR[0].c,COR[0].c,COR[1].c,COR[1].c]);
});
})();
