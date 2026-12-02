(function(){
'use strict';
const FE=window.FE, $=FE.$, $$=FE.$$;
const num=v=>{if(v==null)return NaN;v=String(v).trim().replace(/\s/g,'');if(!v)return NaN;if(v.indexOf(',')>=0)v=v.replace(/\./g,'').replace(',','.');return Number(v);};
const fmt=(x,sig)=>{if(!isFinite(x))return '—';if(x===0)return '0';const a=Math.abs(x);if(a>=1e9||a<1e-4)return x.toExponential(3).replace('.',',').replace(/e\+?(-?\d+)/,'×10^$1');return new Intl.NumberFormat('pt-BR',{maximumSignificantDigits:sig||5}).format(x);};
const PRE=[[12,'T'],[9,'G'],[6,'M'],[3,'k'],[0,''],[-3,'m'],[-6,'µ'],[-9,'n'],[-12,'p']];
const eng=(x,un)=>{if(!isFinite(x))return '—';if(x===0)return '0 '+un;let e=Math.floor(Math.log10(Math.abs(x))/3)*3;e=Math.max(-12,Math.min(12,e));const p=PRE.find(q=>q[0]===e)[1];return fmt(x/Math.pow(10,e),4)+' '+p+un;};
const U={R:[['Ω',1,1],['kΩ',1e3],['MΩ',1e6]],Rk:[['Ω',1],['kΩ',1e3,1],['MΩ',1e6]],V:[['V',1,1],['mV',1e-3],['kV',1e3]],I:[['A',1,1],['mA',1e-3],['µA',1e-6]],P:[['W',1,1],['mW',1e-3],['kW',1e3]],C:[['µF',1e-6,1],['nF',1e-9],['pF',1e-12],['mF',1e-3],['F',1]],L:[['mH',1e-3,1],['µH',1e-6],['H',1]],F:[['Hz',1,1],['kHz',1e3],['MHz',1e6]]};
const campo=(id,label,un,def,ph)=>'<div class="campo"><label for="'+id+'">'+label+'</label><div class="un"><input id="'+id+'" inputmode="decimal" autocomplete="off" placeholder="'+(ph||'')+'" value="'+(def||'')+'">'+(un?'<select id="'+id+'-u" aria-label="Unidade de '+label+'">'+un.map(u=>'<option value="'+u[1]+'"'+(u[2]?' selected':'')+'>'+u[0]+'</option>').join('')+'</select>':'')+'</div></div>';
const sel=(id,label,ops,padrao)=>'<div class="campo"><label for="'+id+'">'+label+'</label><select id="'+id+'">'+ops.map(o=>'<option value="'+o[0]+'"'+(o[0]==padrao?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></div>';
const val=(root,id)=>{const el=$('#'+id,root);if(!el)return NaN;const n=num(el.value);const u=$('#'+id+'-u',root);return u?n*Number(u.value):n;};
const barra='<div class="acoes-calc"><button type="button" class="btn-pq" data-a="limpar">Limpar</button><button type="button" class="btn-pq" data-a="copiar">Copiar resultado</button></div><div class="res-box out" aria-live="polite"></div>';
function copiar(btn,out){const t=out.innerText.trim();if(navigator.clipboard)navigator.clipboard.writeText(t).catch(()=>{});btn.textContent='Copiado!';setTimeout(()=>{btn.textContent='Copiar resultado';},1200);}
function montar(root,html,calc,opt){
  root.innerHTML='<div class="calc">'+html+barra+'</div>'; const out=$('.out',root);
  const rodar=()=>{try{out.innerHTML=calc(root)||'';}catch(e){out.innerHTML='<span class="aviso">Confira os valores digitados.</span>';}};
  root.addEventListener('input',rodar);root.addEventListener('change',rodar);
  root.addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;if(a==='limpar'){$$('input',root).forEach(i=>{i.value='';});rodar();}if(a==='copiar')copiar(e.target,out);});
  rodar();
}
const dica=t=>'<span class="dica">'+t+'</span>', aviso=t=>'<span class="aviso">'+t+'</span>', passo=t=>'<span class="passo">'+t+'</span>';
const CO=[{n:'preto',c:'#1a1a1a',d:0,m:1},{n:'marrom',c:'#7a4318',d:1,m:10,t:1,tc:100},{n:'vermelho',c:'#d32f2f',d:2,m:100,t:2,tc:50},{n:'laranja',c:'#f57c00',d:3,m:1e3,tc:15},{n:'amarelo',c:'#f9d71c',d:4,m:1e4,tc:25},{n:'verde',c:'#2e9d4a',d:5,m:1e5,t:.5},{n:'azul',c:'#1e6fd9',d:6,m:1e6,t:.25,tc:10},{n:'violeta',c:'#8e3cc4',d:7,m:1e7,t:.1,tc:5},{n:'cinza',c:'#9a9a9a',d:8,m:1e8,t:.05},{n:'branco',c:'#f4f4f4',d:9,m:1e9},{n:'dourado',c:'#d4a72c',m:.1,t:5},{n:'prata',c:'#c4c4c4',m:.01,t:10}];
function svgRes(hex){
  const n=hex.length, xs=n===4?[150,190,230,350]:n===5?[150,188,226,264,356]:[140,176,212,248,322,366];
  const b=hex.map((c,i)=>'<rect x="'+xs[i]+'" y="38" width="20" height="76" fill="'+c+'" stroke="rgba(0,0,0,.3)"/>').join('');
  return '<svg viewBox="0 0 520 152" width="420" style="max-width:100%;height:auto" role="img" aria-label="Resistor de '+n+' faixas"><defs><clipPath id="cp'+n+'"><rect x="108" y="38" width="304" height="76" rx="30"/></clipPath></defs><line x1="10" y1="76" x2="110" y2="76" stroke="#a9a9a9" stroke-width="9" stroke-linecap="round"/><line x1="410" y1="76" x2="510" y2="76" stroke="#a9a9a9" stroke-width="9" stroke-linecap="round"/><rect x="108" y="38" width="304" height="76" rx="30" fill="#e4c79d" stroke="#b8956a" stroke-width="3"/><g clip-path="url(#cp'+n+')">'+b+'</g></svg>';
}
const porNome=n=>CO.find(c=>c.n===n), bola=c=>'<span class="bola" style="background:'+c.c+'"></span>', T={};
T.cores={init(root){
  root.innerHTML='<div class="calc"><div class="filtros" style="margin-bottom:12px"><button class="fbtn" data-m="a" aria-pressed="true">Cores → valor</button><button class="fbtn" data-m="b" aria-pressed="false">Valor → cores</button></div><div id="mA"></div><div id="mB" hidden></div></div>';
  const A=$('#mA',root), B=$('#mB',root);
  $$('.fbtn',root).forEach(b=>b.addEventListener('click',()=>{$$('.fbtn',root).forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');A.hidden=b.dataset.m!=='a';B.hidden=b.dataset.m!=='b';}));
  const dig=CO.filter(c=>c.d!==undefined), tol=CO.filter(c=>c.t!==undefined), tcs=CO.filter(c=>c.tc!==undefined); let nAtual=4;
  function montaA(){
    const n=nAtual, nd=n===4?2:3; let h='<div class="linha">'+sel('fa-n','Número de faixas',[[4,'4 faixas'],[5,'5 faixas'],[6,'6 faixas']],n)+'</div><div class="linha">'; const pads=['marrom','preto','vermelho'];
    for(let i=0;i<nd;i++) h+=sel('fa-d'+i,(i+1)+'ª faixa (algarismo)',dig.map(c=>[c.n,c.n]),pads[i]||'preto');
    h+=sel('fa-m',(nd+1)+'ª faixa (multiplicador)',CO.map(c=>[c.n,c.n+' (×'+fmt(c.m)+')']),'vermelho')+sel('fa-t',(nd+2)+'ª faixa (tolerância)',tol.map(c=>[c.n,c.n+' (±'+fmt(c.t)+'%)']),n===4?'dourado':'marrom');
    if(n===6) h+=sel('fa-tc','6ª faixa (coef. de temperatura)',tcs.map(c=>[c.n,c.n+' ('+c.tc+' ppm/°C)']),'marrom');
    h+='</div><div id="fa-svg" style="text-align:center;margin:8px 0"></div><div class="res-box out" aria-live="polite"></div>';
    A.innerHTML='<div class="calc">'+h+'</div>'; $('#fa-n',A).addEventListener('change',e=>{nAtual=Number(e.target.value);montaA();}); A.onchange=calcA; calcA();
  }
  function calcA(){
    const n=nAtual, nd=n===4?2:3, out=$('.out',A); let d=''; const cores=[];
    for(let i=0;i<nd;i++){const c=porNome($('#fa-d'+i,A).value);d+=c.d;cores.push(c);}
    const m=porNome($('#fa-m',A).value), t=porNome($('#fa-t',A).value); cores.push(m,t); const v=Number(d)*m.m; let tc=null; if(n===6){tc=porNome($('#fa-tc',A).value);cores.push(tc);}
    $('#fa-svg',A).innerHTML=svgRes(cores.map(c=>c.c));
    out.innerHTML='<div class="dest">'+eng(v,'Ω')+' ±'+fmt(t.t)+'%</div>'+(tc?'Coeficiente de temperatura: '+tc.tc+' ppm/°C<br>':'')+passo('Algarismos '+d+' × multiplicador '+fmt(m.m)+' = '+fmt(v)+' Ω. Tolerância: faixa '+t.n+'.');
  }
  montaA();
  B.innerHTML='<div class="calc"><div class="linha">'+campo('fb-v','Valor do resistor',[['Ω',1,1],['kΩ',1e3],['MΩ',1e6]],'4,7','ex.: 4,7')+sel('fb-n','Número de faixas',[[4,'4 faixas'],[5,'5 faixas'],[6,'6 faixas']],4)+sel('fb-t','Tolerância',tol.map(c=>[c.n,'±'+fmt(c.t)+'% ('+c.n+')']),'dourado')+sel('fb-tc','Coef. de temperatura (6 faixas)',tcs.map(c=>[c.n,c.tc+' ppm/°C ('+c.n+')']),'marrom')+'</div><div id="fb-svg" style="text-align:center;margin:8px 0"></div><div class="res-box out" aria-live="polite"></div></div>';
  function calcB(){
    const out=$('.out',B), v=val(B,'fb-v'), n=Number($('#fb-n',B).value), nd=n===4?2:3;
    if(!(v>0)){out.innerHTML=dica('Digite o valor do resistor.');$('#fb-svg',B).innerHTML='';return;}
    let e0=Math.floor(Math.log10(v)), p=e0-(nd-1), M=Math.round(v/Math.pow(10,p)); if(M>=Math.pow(10,nd)){M=Math.round(M/10);p++;}
    if(p<-2||p>9){out.innerHTML=aviso('Valor fora da faixa que o código de cores representa (de 0,1 Ω a 999 GΩ).');$('#fb-svg',B).innerHTML='';return;}
    const ds=String(M).padStart(nd,'0').split('').map(Number), cores=ds.map(d=>CO.find(c=>c.d===d)), mc=CO.find(c=>Math.abs(Math.log10(c.m)-p)<1e-9); cores.push(mc);
    const t=porNome($('#fb-t',B).value); cores.push(t); if(n===6) cores.push(porNome($('#fb-tc',B).value));
    const exato=Math.abs(M*Math.pow(10,p)-v)/v<1e-9; $('#fb-svg',B).innerHTML=svgRes(cores.map(c=>c.c));
    out.innerHTML='<div class="dest">'+cores.map(c=>bola(c)+c.n).join(' · ')+'</div>'+(exato?'':aviso('Valor aproximado: o código de '+n+' faixas representa '+eng(M*Math.pow(10,p),'Ω')+'.')+'<br>')+passo(ds.join('')+' × '+fmt(mc.m)+' = '+fmt(M*Math.pow(10,p))+' Ω. Tolerância: '+t.n+' (±'+fmt(t.t)+'%).');
  }
  B.addEventListener('input',calcB);B.addEventListener('change',calcB);calcB();
}};
T.ohm={init(root){montar(root,'<p class="dica" style="margin-bottom:10px">Preencha exatamente dois campos e veja os outros dois.</p><div class="linha">'+campo('o-v','Tensão (V)',U.V)+campo('o-i','Corrente (I)',U.I)+campo('o-r','Resistência (R)',U.R)+campo('o-p','Potência (P)',U.P)+'</div>',r=>{
  let V=val(r,'o-v'),I=val(r,'o-i'),R=val(r,'o-r'),P=val(r,'o-p'); const q=[V,I,R,P].filter(x=>!isNaN(x)).length;
  if(q<2) return dica('Preencha dois campos.'); if(q>2) return aviso('Preencha só dois campos. Use "Limpar" para recomeçar.'); let f;
  if(!isNaN(V)&&!isNaN(I)){R=V/I;P=V*I;f='R = V ÷ I; P = V × I';} else if(!isNaN(V)&&!isNaN(R)){I=V/R;P=V*V/R;f='I = V ÷ R; P = V² ÷ R';} else if(!isNaN(V)&&!isNaN(P)){I=P/V;R=V*V/P;f='I = P ÷ V; R = V² ÷ P';}
  else if(!isNaN(I)&&!isNaN(R)){V=I*R;P=I*I*R;f='V = I × R; P = I² × R';} else if(!isNaN(I)&&!isNaN(P)){V=P/I;R=P/(I*I);f='V = P ÷ I; R = P ÷ I²';} else {V=Math.sqrt(P*R);I=Math.sqrt(P/R);f='V = √(P × R); I = √(P ÷ R)';}
  if([V,I,R,P].some(x=>!isFinite(x)||x<0)) return aviso('Esses valores não formam um circuito válido (divisão por zero ou negativos).');
  return '<div class="dest">V = '+eng(V,'V')+' · I = '+eng(I,'A')+'</div><div class="dest">R = '+eng(R,'Ω')+' · P = '+eng(P,'W')+'</div>'+passo('Fórmulas: '+f+'.');
});}};
T.serie={init(root){
  root.innerHTML='<div class="calc"><div id="lista-r"></div><div class="acoes-calc"><button type="button" class="btn-pq" id="add-r">+ Adicionar resistor</button><button type="button" class="btn-pq" data-a="copiar">Copiar resultado</button></div><div class="res-box out" aria-live="polite"></div></div>';
  const lista=$('#lista-r',root), out=$('.out',root); let n=0;
  function add(v){n++;const d=document.createElement('div');d.className='linha-res';d.innerHTML='<div class="campo" style="margin:0"><label>Resistor '+n+'</label><input inputmode="decimal" class="rv" value="'+(v||'')+'" placeholder="valor"></div><div class="campo" style="margin:0"><label>Unidade</label><select class="ru"><option value="1">Ω</option><option value="1000">kΩ</option><option value="1000000">MΩ</option></select></div><button type="button" class="x" aria-label="Remover resistor">×</button>';lista.appendChild(d);d.querySelector('.x').addEventListener('click',()=>{if(lista.children.length>2){d.remove();calc();}});}
  function calc(){
    const v=$$('.linha-res',lista).map(l=>num($('.rv',l).value)*Number($('.ru',l).value)).filter(x=>!isNaN(x));
    if(v.length<2) return out.innerHTML=dica('Digite pelo menos dois valores.'); if(v.some(x=>x<=0)) return out.innerHTML=aviso('Use valores maiores que zero.');
    const s=v.reduce((a,b)=>a+b,0), p=1/v.reduce((a,b)=>a+1/b,0);
    out.innerHTML='<div class="dest">Em série: '+eng(s,'Ω')+'</div><div class="dest">Em paralelo: '+eng(p,'Ω')+'</div>'+passo('Série: R1 + R2 + ... Paralelo: 1/Req = 1/R1 + 1/R2 + ...');
  }
  add('100');add('220');calc(); $('#add-r',root).addEventListener('click',()=>{add('');calc();}); root.addEventListener('input',calc);root.addEventListener('change',calc);
  root.addEventListener('click',e=>{if(e.target.dataset.a==='copiar')copiar(e.target,out);});
}};
const E12=[10,12,15,18,22,27,33,39,47,56,68,82];
const proxE12=r=>{const d=Math.pow(10,Math.floor(Math.log10(r))-1);for(const f of [d,d*10]){for(const b of E12){if(b*f>=r*0.9999)return b*f;}}return E12[0]*d*100;};
T.led={init(root){montar(root,'<div class="linha">'+campo('l-vs','Tensão da fonte',U.V,'9')+sel('l-vf','Cor do LED (tensão)',[[2.0,'Vermelho (2,0 V)'],[2.1,'Amarelo (2,1 V)'],[2.2,'Verde (2,2 V)'],[3.0,'Azul (3,0 V)'],[3.2,'Branco (3,2 V)'],['m','Outro (digitar)']],2.0)+'<div class="campo" id="l-man" hidden><label for="l-vfm">Tensão do LED (V)</label><input id="l-vfm" inputmode="decimal" value="2"></div>'+campo('l-i','Corrente do LED',[['mA',1e-3,1],['A',1]],'20')+'</div>',r=>{
  $('#l-man',r).hidden=$('#l-vf',r).value!=='m';
  const vs=val(r,'l-vs'), vf=$('#l-vf',r).value==='m'?num($('#l-vfm',r).value):Number($('#l-vf',r).value), i=val(r,'l-i');
  if([vs,vf,i].some(isNaN)) return dica('Preencha a fonte, o LED e a corrente.'); if(vs<=vf) return aviso('A fonte precisa ser maior que a tensão do LED.');
  const R=(vs-vf)/i, Rc=proxE12(R), Ir=(vs-vf)/Rc, P=(vs-vf)*Ir, cand=[.125,.25,.5,1,2,5].find(x=>x>=2*P)||5;
  return '<div class="dest">R = '+eng(R,'Ω')+'</div>Valor comercial (série E12) acima: <b>'+eng(Rc,'Ω')+'</b><br>Corrente real com ele: '+eng(Ir,'A')+'<br>Potência no resistor: '+eng(P,'W')+' (use pelo menos '+fmt(cand)+' W)'+passo('R = (Vfonte − Vled) ÷ I = ('+fmt(vs)+' − '+fmt(vf)+') ÷ '+fmt(i)+'.');
});}};
T.divisor={init(root){montar(root,sel('d-m','O que calcular',[['vout','Tensão de saída (Vout)'],['r2','Resistor que falta (R2)']],'vout')+'<div class="linha">'+campo('d-vin','Vin',U.V,'12')+campo('d-r1','R1',U.Rk,'1','1')+'<div id="d-a">'+campo('d-r2','R2',U.Rk,'1','1')+'</div><div id="d-b" hidden>'+campo('d-vo','Vout desejada',U.V,'5')+'</div></div>',r=>{
  const m=$('#d-m',r).value; $('#d-a',r).hidden=m!=='vout'; $('#d-b',r).hidden=m!=='r2'; const vin=val(r,'d-vin'), r1=val(r,'d-r1'); let h;
  if(m==='vout'){const r2=val(r,'d-r2'); if([vin,r1,r2].some(isNaN)||r1+r2<=0) return dica('Preencha Vin, R1 e R2.'); h='<div class="dest">Vout = '+eng(vin*r2/(r1+r2),'V')+'</div>'+passo('Vout = Vin × R2 ÷ (R1 + R2).');}
  else{const vo=val(r,'d-vo'); if([vin,r1,vo].some(isNaN)) return dica('Preencha Vin, R1 e Vout.'); if(vo<=0||vo>=vin) return aviso('Vout precisa estar entre 0 e Vin.'); h='<div class="dest">R2 = '+eng(r1*vo/(vin-vo),'Ω')+'</div>'+passo('R2 = R1 × Vout ÷ (Vin − Vout).');}
  return h+'<br>'+dica('O cálculo não considera a carga ligada na saída: ela muda a tensão real.');
});}};
/* Tabela de referência: cobre, PVC 70 °C, 30 °C, método B1. CONFIRME NA NBR 5410 antes de usar em qualquer projeto. */
const SEC=[1.5,2.5,4,6,10,16,25,35,50], CAP2=[17.5,24,32,41,57,76,101,125,151], CAP3=[15.5,21,28,36,50,68,89,111,134], DJ=[10,16,20,25,32,40,50,63,70,80,90,100,125], RHO=0.0172;
T.condutores={init(root){
  root.innerHTML='<div class="calc"><div class="aviso-caixa"><b>Estimativa para estudo.</b> Projeto real exige conferência com a ABNT NBR 5410 e um profissional habilitado. Esta ferramenta usa a tabela de referência para método B1 (cobre, PVC, 30 °C), e os valores devem ser confirmados na norma.</div><div id="cond-in"></div></div>';
  montar($('#cond-in',root),sel('c-modo','Você sabe a…',[['P','Potência (W)'],['I','Corrente (A)']],'P')+'<div class="linha"><div id="c-pw">'+campo('c-p','Potência',[['W',1,1],['kW',1e3]],'5500')+'</div><div id="c-ia" hidden>'+campo('c-ia-v','Corrente',[['A',1,1]],'')+'</div>'+sel('c-v','Tensão (V)',[[127,'127 V'],[220,'220 V'],[380,'380 V']],220)+sel('c-c','Tipo de circuito',[['mono','Monofásico (fase e neutro)'],['bi','Bifásico (duas fases)'],['tri','Trifásico']],'mono')+campo('c-fp','Fator de potência',null,'1')+campo('c-l','Comprimento do circuito (m)',null,'20')+campo('c-q','Queda de tensão máxima (%)',null,'4')+sel('c-t','Uso do circuito',[['luz','Iluminação (mín. 1,5 mm²)'],['for','Tomadas, chuveiro ou motor (mín. 2,5 mm²)']],'for')+'</div>',r=>{
    const modo=$('#c-modo',r).value; $('#c-pw',r).hidden=modo!=='P'; $('#c-ia',r).hidden=modo!=='I';
    const V=Number($('#c-v',r).value), tri=$('#c-c',r).value==='tri', fp=num($('#c-fp',r).value), L=num($('#c-l',r).value), lim=num($('#c-q',r).value), smin=$('#c-t',r).value==='luz'?1.5:2.5; let Ib;
    if(modo==='P'){const P=val(r,'c-p'); if(isNaN(P)||isNaN(fp)||fp<=0||fp>1) return dica('Informe a potência e um fator de potência entre 0 e 1.'); Ib=tri?P/(Math.sqrt(3)*V*fp):P/(V*fp);} else{Ib=val(r,'c-ia-v'); if(isNaN(Ib)) return dica('Informe a corrente.');}
    if(!(Ib>0)||isNaN(L)||L<=0||isNaN(lim)||lim<=0) return dica('Preencha comprimento e queda máxima.');
    const cap=tri?CAP3:CAP2, k=tri?Math.sqrt(3):2, dv=i=>k*RHO*L*Ib/(SEC[i]*V)*100;
    let i=SEC.findIndex((s,j)=>cap[j]>=Ib&&s>=smin); if(i<0) return aviso('Corrente de projeto ('+fmt(Ib)+' A) acima da tabela de referência (até 50 mm²). Consulte a norma.'); const nota=[];
    for(;i<SEC.length;i++){
      if(dv(i)>lim){if(!nota.includes('queda'))nota.push('queda');continue;}
      const dj=DJ.find(x=>x>=Ib); if(!dj||dj>cap[i]){if(!nota.includes('disjuntor'))nota.push('disjuntor');continue;}
      return '<div class="dest">Seção: '+fmt(SEC[i])+' mm² · Disjuntor: '+dj+' A</div>Corrente de projeto Ib = '+fmt(Ib)+' A<br>Capacidade do condutor Iz = '+fmt(cap[i])+' A<br>Queda de tensão = '+fmt(dv(i),3)+' % (limite '+fmt(lim)+' %)'+(nota.length?'<br>'+dica('A seção foi aumentada para atender '+nota.map(x=>x==='queda'?'a queda de tensão':'ao disjuntor').join(' e ')+'.'):'')+passo('Ib = '+(modo==='P'?(tri?'P ÷ (√3 × V × fp)':'P ÷ (V × fp)'):'informada')+'. Queda: ΔV% = '+(tri?'√3':'2')+' × ρ × L × Ib ÷ (S × V) × 100, com ρ = 0,0172 Ω·mm²/m. Condição: Ib ≤ In ≤ Iz.');
    }
    return aviso('Nenhuma seção até 50 mm² atende. Consulte a norma e um profissional.');
  });
}};
T.energia={init(root){
  root.innerHTML='<div class="calc"><div class="linha">'+campo('e-t','Tarifa (R$ por kWh)',null,'0,90')+'</div><div id="lista-e"></div><div class="acoes-calc"><button type="button" class="btn-pq" id="add-e">+ Adicionar aparelho</button><button type="button" class="btn-pq" data-a="copiar">Copiar resultado</button></div><div class="res-box out" aria-live="polite"></div></div>';
  const lista=$('#lista-e',root), out=$('.out',root);
  function add(n,w,h,d){const x=document.createElement('div');x.className='linha-en';x.innerHTML='<input class="en" placeholder="Aparelho" value="'+n+'" aria-label="Aparelho"><input class="ew" inputmode="decimal" placeholder="Potência (W)" value="'+w+'" aria-label="Potência em watts"><input class="eh" inputmode="decimal" placeholder="Horas/dia" value="'+h+'" aria-label="Horas por dia"><input class="ed" inputmode="decimal" placeholder="Dias/mês" value="'+d+'" aria-label="Dias por mês"><button type="button" class="x" aria-label="Remover">×</button>';lista.appendChild(x);x.querySelector('.x').addEventListener('click',()=>{x.remove();calc();});}
  function calc(){
    const t=num($('#e-t',root).value), itens=$$('.linha-en',lista).map(l=>({n:$('.en',l).value||'Aparelho',w:num($('.ew',l).value),h:num($('.eh',l).value),d:num($('.ed',l).value)})).filter(a=>!isNaN(a.w)&&!isNaN(a.h)&&!isNaN(a.d));
    if(isNaN(t)||!itens.length) return out.innerHTML=dica('Preencha a tarifa e pelo menos um aparelho.');
    itens.forEach(a=>{a.k=a.w/1000*a.h*a.d;a.c=a.k*t;}); const tk=itens.reduce((s,a)=>s+a.k,0), tc=tk*t, mx=itens.reduce((a,b)=>b.k>a.k?b:a);
    out.innerHTML='<div class="dest">Total do mês: '+fmt(tk,4)+' kWh · R$ '+tc.toFixed(2).replace('.',',')+'</div><table><tr><th>Aparelho</th><th>kWh/mês</th><th>R$/mês</th></tr>'+itens.map(a=>'<tr><td>'+FE.esc(a.n)+'</td><td>'+fmt(a.k,4)+'</td><td>R$ '+a.c.toFixed(2).replace('.',',')+'</td></tr>').join('')+'</table>Quem mais gasta: <b>'+FE.esc(mx.n)+'</b>'+passo('kWh = potência (kW) × horas por dia × dias por mês.');
  }
  add('Chuveiro','5500','0,5','30');add('Geladeira','150','8','30');add('Lâmpada LED','9','5','30');
  $('#add-e',root).addEventListener('click',()=>{add('','','','');calc();}); root.addEventListener('input',calc); root.addEventListener('click',e=>{if(e.target.dataset.a==='copiar')copiar(e.target,out);}); calc();
}};
const GR={'Tensão':'V','Corrente':'A','Resistência':'Ω','Capacitância':'F','Indutância':'H','Frequência':'Hz','Potência':'W','Tempo':'s'};
const PREF=[['T (tera, 10¹²)',1e12],['G (giga, 10⁹)',1e9],['M (mega, 10⁶)',1e6],['k (quilo, 10³)',1e3],['— (unidade)',1],['m (mili, 10⁻³)',1e-3],['µ (micro, 10⁻⁶)',1e-6],['n (nano, 10⁻⁹)',1e-9],['p (pico, 10⁻¹²)',1e-12]];
T.unidades={init(root){montar(root,sel('u-g','Grandeza',Object.keys(GR).map(k=>[k,k+' ('+GR[k]+')']),'Corrente')+'<div class="linha"><div class="campo"><label for="u-v">Valor</label><input id="u-v" inputmode="decimal" value="250"></div>'+sel('u-de','De',PREF.map(p=>[p[1],p[0]]),0.001)+sel('u-para','Para',PREF.map(p=>[p[1],p[0]]),1)+'</div>',r=>{
  const v=num($('#u-v',r).value); if(isNaN(v)) return dica('Digite um valor.');
  const de=Number($('#u-de',r).value), para=Number($('#u-para',r).value), un=GR[$('#u-g',r).value], res=v*de/para, nome=x=>(PREF.find(p=>p[1]===x)[0].split(' ')[0].replace('—','')+un);
  return '<div class="dest">'+fmt(v)+' '+nome(de)+' = '+fmt(res,8)+' '+nome(para)+'</div>'+passo('Valor × '+fmt(de)+' ÷ '+fmt(para)+'.');
});}};
T.bases={init(root){montar(root,'<div class="linha"><div class="campo"><label for="b-v">Número</label><input id="b-v" value="1011" autocapitalize="characters" autocomplete="off"></div>'+sel('b-b','Está na base',[[2,'Binária (2)'],[10,'Decimal (10)'],[16,'Hexadecimal (16)'],[8,'Octal (8)']],2)+'</div>',r=>{
  const b=Number($('#b-b',r).value), s=$('#b-v',r).value.trim().toUpperCase(); if(!s) return dica('Digite um número.');
  const ok={2:/^[01]+$/,8:/^[0-7]+$/,10:/^\d+$/,16:/^[0-9A-F]+$/}[b]; if(!ok.test(s)) return aviso('Esse número tem dígitos que não existem na base '+b+'.');
  const n=parseInt(s,b); if(!Number.isSafeInteger(n)) return aviso('Número grande demais para esta ferramenta.');
  const bin=n.toString(2), g=bin.padStart(Math.ceil(bin.length/4)*4,'0').replace(/(.{4})(?=.)/g,'$1 ');
  return '<div class="dest">Decimal: '+n+'</div>Binário: <b>'+g+'</b> ('+bin.length+' bits)<br>Hexadecimal: <b>'+n.toString(16).toUpperCase()+'</b><br>Octal: <b>'+n.toString(8)+'</b>';
});}};
T.rc={init(root){montar(root,'<p class="dica" style="margin-bottom:10px">Preencha o que souber: cada resultado aparece quando os valores necessários estão digitados.</p><div class="linha">'+campo('r-r','Resistência (R)',U.R,'10')+campo('r-c','Capacitância (C)',U.C,'100')+campo('r-l','Indutância (L)',U.L,'')+campo('r-f','Frequência (f)',U.F,'60')+'</div>',r=>{
  const R=val(r,'r-r'),C=val(r,'r-c'),L=val(r,'r-l'),f=val(r,'r-f'), h=[];
  if(!isNaN(f)&&f>0) h.push('Período: T = 1 ÷ f = <b>'+eng(1/f,'s')+'</b>');
  if(!isNaN(R)&&!isNaN(C)&&R>0&&C>0){const tau=R*C; h.push('Constante de tempo: τ = R × C = <b>'+eng(tau,'s')+'</b>'); h.push('Carga completa (5τ): <b>'+eng(5*tau,'s')+'</b>'); h.push('Frequência de corte: fc = 1 ÷ (2π × R × C) = <b>'+eng(1/(2*Math.PI*tau),'Hz')+'</b>');}
  if(!isNaN(C)&&!isNaN(f)&&C>0&&f>0) h.push('Reatância capacitiva: Xc = 1 ÷ (2π × f × C) = <b>'+eng(1/(2*Math.PI*f*C),'Ω')+'</b>');
  if(!isNaN(L)&&!isNaN(f)&&L>0&&f>0) h.push('Reatância indutiva: XL = 2π × f × L = <b>'+eng(2*Math.PI*f*L,'Ω')+'</b>');
  if(!isNaN(R)&&!isNaN(L)&&R>0&&L>0) h.push('Constante de tempo RL: τ = L ÷ R = <b>'+eng(L/R,'s')+'</b>');
  return h.length?h.join('<br>'):dica('Preencha os campos.');
});}};
T.smd={init(root){montar(root,'<div class="linha"><div class="campo"><label for="s-c">Código do capacitor (3 dígitos)</label><input id="s-c" value="103" maxlength="3" inputmode="numeric"></div>'+sel('s-tol','Letra de tolerância (opcional)',[['','—'],['B','B (±0,1 pF)'],['C','C (±0,25 pF)'],['D','D (±0,5 pF)'],['F','F (±1%)'],['G','G (±2%)'],['J','J (±5%)'],['K','K (±10%)'],['M','M (±20%)'],['Z','Z (+80% / −20%)']],'')+'<div class="campo"><label for="s-r">Código do resistor SMD</label><input id="s-r" value="103" maxlength="5" autocomplete="off"></div></div>',r=>{
  const h=[], c=$('#s-c',r).value.trim(), rr=$('#s-r',r).value.trim().toUpperCase();
  if(c){ if(!/^\d{3}$/.test(c)) h.push(aviso('Capacitor: use 3 dígitos, como 103.')); else{const m=Number(c[2]), base=Number(c.slice(0,2)), mult=m<=7?Math.pow(10,m):(m===8?.01:.1), pf=base*mult, t=pf>=1e6?fmt(pf/1e6)+' µF':pf>=1e3?fmt(pf/1e3)+' nF':fmt(pf)+' pF', tol=$('#s-tol',r).value;
    h.push('<div class="dest">Capacitor '+c+' = '+t+(tol?' ('+$('#s-tol',r).selectedOptions[0].text.split('(')[1].replace(')','')+')':'')+'</div>'+passo(base+' × 10^'+(m<=7?m:(m===8?'−2':'−1'))+' pF = '+fmt(pf)+' pF.'));}}
  if(rr){let v=NaN, how='';
    if(/^\d{3}$/.test(rr)){v=Number(rr.slice(0,2))*Math.pow(10,Number(rr[2]));how=rr.slice(0,2)+' × 10^'+rr[2];}
    else if(/^\d{4}$/.test(rr)){v=Number(rr.slice(0,3))*Math.pow(10,Number(rr[3]));how=rr.slice(0,3)+' × 10^'+rr[3];}
    else if(/^[\dR]+$/.test(rr)&&(rr.match(/R/g)||[]).length===1){v=Number(rr.replace('R','.'));how='o R marca a vírgula decimal';}
    h.push(isNaN(v)?aviso('Resistor: use 3 ou 4 dígitos (103, 1002) ou o formato com R (4R7). Códigos EIA-96, como 01C, não são suportados.'):'<div class="dest">Resistor '+rr+' = '+eng(v,'Ω')+'</div>'+passo(how+'.'));}
  return h.join('<br>')||dica('Digite um código.');
});}};
T.motor={init(root){montar(root,'<div class="linha">'+campo('m-v','Tensão de linha (V)',null,'380')+campo('m-i','Corrente (A)',null,'10')+campo('m-fp','Fator de potência (cos φ)',null,'0,8')+campo('m-f','Frequência (Hz)',null,'60')+campo('m-p','Número de polos',null,'4')+campo('m-n','Velocidade no eixo (rpm)',null,'1750')+campo('m-ps','Potência no eixo (kW)',null,'4')+campo('m-cv','Converter cv → kW',null,'5')+'</div>',r=>{
  const V=num($('#m-v',r).value),I=num($('#m-i',r).value),fp=num($('#m-fp',r).value),f=num($('#m-f',r).value),p=num($('#m-p',r).value),n=num($('#m-n',r).value),ps=num($('#m-ps',r).value),cv=num($('#m-cv',r).value), h=[];
  if(![V,I,fp].some(isNaN)){const S=Math.sqrt(3)*V*I, P=S*fp; h.push('Potência ativa: P = √3 × V × I × cos φ = <b>'+fmt(P/1000,4)+' kW</b>'); h.push('Potência aparente: S = <b>'+fmt(S/1000,4)+' kVA</b>'); if(!isNaN(ps)&&ps>0) h.push('Rendimento: η = Psaída ÷ Pentrada = <b>'+fmt(ps*1000/P*100,3)+' %</b>');}
  if(![f,p].some(isNaN)&&p>0){const ns=120*f/p; h.push('Velocidade síncrona: ns = 120 × f ÷ p = <b>'+fmt(ns)+' rpm</b>'); if(!isNaN(n)&&n>0&&n<=ns) h.push('Escorregamento: s = (ns − n) ÷ ns = <b>'+fmt((ns-n)/ns*100,3)+' %</b>'); else if(!isNaN(n)&&n>ns) h.push(aviso('A velocidade no eixo não pode passar da síncrona.'));}
  if(!isNaN(cv)&&cv>0) h.push(fmt(cv)+' cv = <b>'+fmt(cv*0.7355,4)+' kW</b> (1 cv = 735,5 W)');
  return h.length?h.join('<br>'):dica('Preencha os campos.');
});}};
T.fp={init(root){montar(root,'<div class="linha">'+campo('f-p','Potência ativa (kW)',null,'50')+campo('f-1','Fator de potência atual',null,'0,75')+campo('f-2','Fator de potência desejado',null,'0,95')+campo('f-v','Tensão (V)',null,'380')+campo('f-f','Frequência (Hz)',null,'60')+sel('f-l','Ligação do banco',[['tri','Trifásico (triângulo)'],['mono','Monofásico']],'tri')+'</div>',r=>{
  const P=num($('#f-p',r).value),f1=num($('#f-1',r).value),f2=num($('#f-2',r).value),V=num($('#f-v',r).value),f=num($('#f-f',r).value);
  if([P,f1,f2,V,f].some(isNaN)||P<=0) return dica('Preencha todos os campos.'); if(f1<=0||f1>1||f2<=0||f2>1) return aviso('O fator de potência deve estar entre 0 e 1.'); if(f2<=f1) return aviso('O fator desejado precisa ser maior que o atual.');
  const Q=P*(Math.tan(Math.acos(f1))-Math.tan(Math.acos(f2))), tri=$('#f-l',r).value==='tri', C=Q*1000/((tri?3:1)*2*Math.PI*f*V*V);
  return '<div class="dest">Banco de capacitores: '+fmt(Q,4)+' kVAr</div>Capacitância '+(tri?'por fase (triângulo)':'total')+': <b>'+eng(C,'F')+'</b>'+passo('Q = P × (tg φ1 − tg φ2); C = Q ÷ ('+(tri?'3 × ':'')+'2π × f × V²).');
});}};
T['555']={init(root){montar(root,'<p class="dica" style="margin-bottom:10px"><b>Astável</b></p><div class="linha">'+campo('t-r1','R1',U.Rk,'1','1')+campo('t-r2','R2',U.Rk,'10','10')+campo('t-c','C',U.C,'10')+'</div><p class="dica" style="margin:12px 0 10px"><b>Monoestável</b></p><div class="linha">'+campo('t-mr','R',U.Rk,'100','100')+campo('t-mc','C',U.C,'10')+'</div>',r=>{
  const R1=val(r,'t-r1'),R2=val(r,'t-r2'),C=val(r,'t-c'),mr=val(r,'t-mr'),mc=val(r,'t-mc'), h=[];
  if(![R1,R2,C].some(isNaN)&&R1>0&&R2>0&&C>0){const f=1.44/((R1+2*R2)*C); h.push('<div class="dest">Astável: f = '+eng(f,'Hz')+'</div>Nível alto: tH = 0,693 × (R1 + R2) × C = <b>'+eng(0.693*(R1+R2)*C,'s')+'</b><br>Nível baixo: tL = 0,693 × R2 × C = <b>'+eng(0.693*R2*C,'s')+'</b><br>Ciclo de trabalho: (R1 + R2) ÷ (R1 + 2 × R2) = <b>'+fmt((R1+R2)/(R1+2*R2)*100,4)+' %</b>');}
  if(![mr,mc].some(isNaN)&&mr>0&&mc>0) h.push('<div class="dest">Monoestável: T = '+eng(1.1*mr*mc,'s')+'</div>'+passo('T = 1,1 × R × C.'));
  return h.length?h.join('<br>'):dica('Preencha os campos.');
});}};
T.queda={init(root){montar(root,'<div class="linha">'+sel('q-s','Seção do condutor (mm²)',SEC.concat([70,95]).map(s=>[s,fmt(s)+' mm²']),2.5)+campo('q-l','Comprimento (m)',null,'30')+campo('q-i','Corrente (A)',null,'20')+sel('q-v','Tensão (V)',[[127,'127 V'],[220,'220 V'],[380,'380 V']],220)+sel('q-c','Circuito',[['mono','Monofásico ou bifásico'],['tri','Trifásico']],'mono')+'</div>',r=>{
  const S=Number($('#q-s',r).value),L=num($('#q-l',r).value),I=num($('#q-i',r).value),V=Number($('#q-v',r).value),k=$('#q-c',r).value==='tri'?Math.sqrt(3):2;
  if([L,I].some(isNaN)||L<=0||I<=0) return dica('Preencha comprimento e corrente.'); const dv=k*RHO*L*I/S, pc=dv/V*100;
  return '<div class="dest">Queda: '+fmt(dv,4)+' V ('+fmt(pc,3)+' %)</div>'+(pc>4?aviso('Acima de 4%: considere uma seção maior.'):dica('Dentro de 4%.'))+passo('ΔV = '+(k===2?'2':'√3')+' × ρ × L × I ÷ S, com ρ = 0,0172 Ω·mm²/m (cobre).');
});}};
document.addEventListener('DOMContentLoaded',()=>{
  const lista=$('#f-lista'); if(!lista) return;
  const grupos=[['todas','Todas'],['ess','Essenciais'],['12','1º e 2º ano'],['3','3º ano']], filtros=$('#f-filtros'), busca=$('#f-busca'); let grupo='todas'; const iniciadas={};
  filtros.innerHTML=grupos.map(g=>'<button class="fbtn" data-g="'+g[0]+'" aria-pressed="'+(g[0]==='todas')+'">'+g[1]+'</button>').join('');
  const chev='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  lista.innerHTML=FE.ferramentas.map(f=>'<div class="acc" data-id="'+f.id+'" data-g="'+f.g+'"><button aria-expanded="false"><span><b>'+FE.esc(f.t)+'</b><small>'+FE.esc(f.d)+'</small></span>'+chev+'</button><div class="corpo"><div><div class="ferr"></div></div></div></div>').join('');
  function filtrar(){const q=FE.norm(busca.value.trim()); $$('.acc',lista).forEach(a=>{const f=FE.ferramentas.find(x=>x.id===a.dataset.id); a.hidden=!((grupo==='todas'||a.dataset.g===grupo)&&(!q||FE.norm(f.t+' '+f.d+' '+f.k).includes(q)));}); $('#f-vazio').hidden=$$('.acc:not([hidden])',lista).length>0;}
  function abrir(a,ab){a.classList.toggle('aberto',ab); a.querySelector('button').setAttribute('aria-expanded',String(ab)); if(ab&&!iniciadas[a.dataset.id]){iniciadas[a.dataset.id]=1;T[a.dataset.id].init($('.ferr',a));}}
  $$('.acc>button',lista).forEach(b=>b.addEventListener('click',()=>abrir(b.parentElement,!b.parentElement.classList.contains('aberto'))));
  $$('button',filtros).forEach(b=>b.addEventListener('click',()=>{grupo=b.dataset.g;$$('button',filtros).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));filtrar();}));
  busca.addEventListener('input',filtrar); filtrar();
  const f=new URLSearchParams(location.search).get('f'), alvo=f&&$('.acc[data-id="'+f+'"]',lista);
  if(alvo){abrir(alvo,true);setTimeout(()=>alvo.scrollIntoView({behavior:'smooth',block:'start'}),200);} else abrir($('.acc[data-id="cores"]',lista),true);
});
})();
