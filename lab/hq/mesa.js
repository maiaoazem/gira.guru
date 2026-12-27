// Edição no PC. Esquerda: roteiro em cima, banco de imagens embaixo. Meio: a página. Direita: páginas e edição.
// Montar (quadros, disposição e imagens) → travar → balões na página inteira.
// Usa as funções da página principal (mesmo escopo global). No celular nada daqui é chamado.
const noPC=()=>innerWidth>=960;
let msel='',mcorte=false,mtexto=false,mmedidas=false,mjausadas=false,mima=true,mesaMarca=null,mesaTecla=null,mesaCola=null;
const mdesfaz=new Map();
const escrevendo=e=>/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&!/^(range|checkbox)$/.test(e.target.type),comDialogo=()=>!!document.querySelector('dialog[open]');
addEventListener('keydown',e=>{if(mesaTecla&&!escrevendo(e)&&!comDialogo())mesaTecla(e)});
addEventListener('paste',e=>{if(!mesaCola||escrevendo(e)||comDialogo())return;const f=[...e.clipboardData.files].filter(x=>x.type.startsWith('image/'));if(f.length){e.preventDefault();mesaCola(f)}});
const altMesa=e=>Math.max(420,innerHeight-(e.getBoundingClientRect().top+scrollY)-14);
const topoMesa=()=>el('div',{className:'mtopo'},bt('← Ver a HQ',()=>vai('#/hq/'+obra.id)),el('h1',{},obra.titulo,el('small',{textContent:nomePag(pag)})),el('div',{className:'linha',style:'margin:0;flex-wrap:nowrap'},bt('Fichas',()=>vai(`#/hq/${obra.id}/elenco`)),bt('Ajustes',ajustes)));
// três colunas; a rolagem de cada parte (data-rol) continua onde estava entre um redesenho e outro
function poeMesa(esq,centro,dir){const era={};document.querySelectorAll('.mesa [data-rol]').forEach(e=>era[e.dataset.rol]=e.scrollTop);
  const m=el('div',{className:'mesa'},esq,el('div',{className:'mcentro'},botaoAnterior(),centro),dir);tela(topoMesa(),temLetreiro(pag)?passos():null,m);app.classList.add('larga');m.style.setProperty('--alt',altMesa(m)+'px');
  m.querySelectorAll('[data-rol]').forEach(e=>{const y=era[e.dataset.rol];if(y!=null)e.scrollTop=y;else if(e.comeca)e.comeca()});return m}
const rola=(nome,e)=>{e.dataset.rol=nome;return e};
// ---- espiar a página anterior sem sair da edição ----
function botaoAnterior(){const a=paginas[paginas.indexOf(pag)-1];return a?el('button',{className:'mant',title:'Ver a página anterior: '+nomePag(a),ariaLabel:'Ver a página anterior: '+nomePag(a),onclick:()=>espia(a)},el('b',{textContent:'‹'}),el('span',{textContent:nomePag(a)})):el('span')}
function espia(p){const d=el('dialog',{className:'espia'}),fim=()=>{d.close();d.remove()},anda=n=>{const x=paginas[paginas.indexOf(p)+n];if(x){p=x;mostra()}};
  const mostra=()=>{const i=paginas.indexOf(p),eu=p===pag,vazia=p.especie==='html'?!(p.html||'').trim():!p.formas.length;d.setAttribute('aria-label',nomePag(p));
    poeEm(d,el('div',{className:'mcab'},el('h2',{},nomePag(p),eu?el('small',{textContent:'em edição'}):vazia?el('small',{textContent:'em branco'}):null),eu?null:bt(p.travada?'Abrir página fechada':'Editar esta página',()=>{const id=p.id;fim();vai(`#/hq/${obra.id}/p/${id}`)},'forte'),bt('Fechar',fim)),folha(p,{limpa:true}),
      el('div',{className:'mcab',style:'margin:10px 0 0;justify-content:space-between'},el('button',{textContent:'‹ Anterior',disabled:!i,onclick:()=>anda(-1)}),el('button',{textContent:'Próxima ›',disabled:i>paginas.length-2,onclick:()=>anda(1)})))};
  d.onkeydown=e=>{const n={ArrowLeft:-1,ArrowRight:1}[e.key];if(n){e.preventDefault();anda(n);d.focus()}};d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)fim()}};d.oncancel=e=>{e.preventDefault();fim()};
  d.tabIndex=-1;mostra();document.body.append(d);d.showModal();d.focus()}
// ---- páginas da HQ, em miniatura ----
function minis(){return rola('pags',el('div',{className:'mpags'},paginas.map(p=>el('button',{ariaPressed:String(p===pag),ariaLabel:nomePag(p),title:nomePag(p)+(p.travada?' · fechada':''),onclick:()=>vai(`#/hq/${obra.id}/p/${p.id}`)},p.especie==='html'?el('div',{className:'a5 mhtml',textContent:'Aa'}):folha(p,{mini:1}),el('small',{textContent:(conta(p)?String(contadas().indexOf(p)+1):nomePag(p).slice(0,9))+(p.travada?' ✓':'')}))),
  el('button',{className:'mnova',title:'Nova página',ariaLabel:'Nova página',textContent:'+',onclick:faz(async()=>{await fila;const p=await criaPag(depoisDe(pag));vai(`#/hq/${obra.id}/p/${p.id}`)})})))}
// ---- roteiro: consulta. Clicar num trecho marca ou desmarca como referência desta página ----
function ladoRoteiro(){const cab=(...f)=>el('div',{className:'mcab'},el('h2',{textContent:'Roteiro'}),...f);
  if(!rot)return el('section',{className:'mparte'},cab(),el('p',{className:'nota',textContent:'Insira o roteiro para consultar enquanto monta as páginas.'}),bt('Inserir roteiro',()=>vai(`#/hq/${obra.id}/roteiro`)));
  const us=Roteiro.unidades(rot.blocos),uso=usadosNoRoteiro(),meu=new Set((pag.trecho||[]).map(x=>x.id)),els=us.map(u=>{const d=el('div',{className:`u ${u.tipo}`},el('small'),u.tipo==='fala'&&u.nome?[el('b',{textContent:u.nome+(u.par||'')}),u.tx]:u.tx),marca=()=>{const on=u.ids.some(i=>meu.has(i)),pg=[...new Set(u.ids.flatMap(i=>uso.has(i)?String(uso.get(i)).split(', '):[]))];d.classList.toggle('sel',on);d.classList.toggle('foi',!on&&pg.length>0);d.firstChild.textContent=pg.length?'p. '+pg.join(', '):''};marca();
    d.onclick=()=>{if(String(getSelection()))return;const on=u.ids.some(i=>meu.has(i));u.ids.forEach(i=>on?meu.delete(i):meu.add(i));pag.trecho=[...meu].map(id=>({id}));grava('pagina',pag);const n=usadosNoRoteiro();u.ids.forEach(i=>n.has(i)?uso.set(i,n.get(i)):uso.delete(i));marca()};return d});
  const cx=rola('rot-'+pag.id,el('div',{className:'rot mrola'},els)),ate=e=>{if(e)cx.scrollTop+=e.getBoundingClientRect().top-cx.getBoundingClientRect().top-8};
  // abre no trecho desta página ou logo depois do último usado nas anteriores
  cx.comeca=()=>{let i=us.findIndex(u=>u.ids.some(k=>meu.has(k)));if(i<0){const a=new Set(paginas.slice(0,paginas.indexOf(pag)).flatMap(p=>(p.trecho||[]).map(x=>x.id)));i=us.reduce((m,u,k)=>u.ids.some(x=>a.has(x))?k+1:m,0)}if(i>0)ate(els[Math.min(i,els.length-1)])};
  const cenas=us.map((u,i)=>[u,i]).filter(x=>x[0].tipo==='scene');
  return el('section',{className:'mparte'},cab(cenas.length>1&&el('select',{ariaLabel:'Ir para a cena',onchange:e=>{ate(els[+e.target.value]);ate(els[+e.target.value]);e.target.value=''}},opc('','Ir para a cena…',true),cenas.map(([u,i])=>opc(i,u.tx.slice(0,60))))),cx)}
// ---- banco de imagens da HQ: sobem de uma vez e somem da lista quando entram numa página ----
const chaveBanco=()=>'b-'+obra.id,doBanco=()=>(imgs[chaveBanco()]||=[]);
const usadasDoBanco=()=>{const m=new Map();for(const p of paginas)for(const q of p.quadros||[]){const d=temImagem(q,p)?.de;if(d)m.set(d,[...new Set([...(m.get(d)||[]),nomePag(p)])])}return m};
async function pintaMini(q,id){const k='m:'+id;try{if(!urls.has(k))urls.set(k,api(`img/${id}?mini=1`,{bruto:1}).then(b=>URL.createObjectURL(b)));q.replaceChildren(el('img',{src:await urls.get(k),alt:'',draggable:false}))}catch(e){urls.delete(k)}}
let bancoMostra=()=>{},subindo=0;
const sobeBanco=lista0=>faz(async arqs=>{const l=[...arqs].filter(f=>f.type.startsWith('image/')).sort((a,b)=>a.name.localeCompare(b.name,'pt',{numeric:true})),k=chaveBanco(),lista=doBanco(),erros=[];if(!l.length)return diz('Escolha arquivos de imagem.');let i=0,feitas=0;subindo+=l.length;bancoMostra();
  const um=async()=>{while(i<l.length){const a=l[i++];try{const f=new FormData();f.append('arquivo',a);f.append('quadro',k);f.append('nome',a.name.slice(0,120));const m=await reduz(a,360).catch(()=>null);if(m)f.append('mini',m,'mini.jpg');const j=await api('imagem',{method:'POST',body:f});lista.push({id:j.imagem.id,estado:'pronta',nome:a.name})}catch(e){if(e.status===401){subindo=0;throw e}erros.push(`${a.name}: ${e.message}`)}feitas++;subindo--;diz(`Subindo imagens: ${feitas} de ${l.length}…`,1);bancoMostra()}};
  await Promise.all([um(),um(),um()]);const ok=l.length-erros.length;diz(erros.length?`${ok} de ${l.length} subiram. ${erros.slice(0,3).join(' · ')}`:`${ok} ${ok===1?'imagem no banco':'imagens no banco'}.`,erros.length>0)})(lista0);
// tira do banco as já usadas; nas páginas ficam, porque lá são cópias
const limpaUsadas=ids=>faz(async()=>{await fila;const k=chaveBanco(),n=ids.length,l=[...ids];let falhas=0;const um=async()=>{while(l.length){const id=l.shift();try{await manda('apagar',{id})}catch(e){if(e.status===401)throw e;if(e.status!==404){falhas++;continue}}imgs[k]=(imgs[k]||[]).filter(x=>x.id!==id)}};
  try{await Promise.all([um(),um(),um()])}finally{if(!falhas)mjausadas=false;bancoMostra()}const ok=n-falhas;diz(falhas?`${ok} de ${n} saíram da lista. Tente limpar de novo.`:`${ok} ${ok===1?'imagem saiu':'imagens saíram'} da lista. Nas páginas, nada mudou.`,falhas>0)})();
function ladoImagens(poe){const arq=el('input',{type:'file',accept:'image/*',multiple:true,hidden:true,id:'arqbanco',onchange:()=>{const f=[...arq.files];arq.value='';sobeBanco(f)}}),cx=rola('banco',el('div',{className:'mrola mbanco'})),cab=el('div',{className:'mcab'}),sec=el('section',{className:'mparte'},cab,cx,arq);
  bancoMostra=()=>{if(!sec.isConnected&&sec.dataset.pos)return;const us=usadasDoBanco(),l=[...doBanco()].sort((a,b)=>(a.nome||'').localeCompare(b.nome||'','pt',{numeric:true})),ja=l.filter(x=>us.has(x.id)),nv=l.filter(x=>!us.has(x.id)),v=mjausadas?ja:nv;
    poeEm(cab,el('h2',{textContent:'Imagens'}),el('button',{textContent:mjausadas?`Por usar (${nv.length})`:`Já usadas (${ja.length})`,ariaPressed:String(mjausadas),onclick:()=>{mjausadas=!mjausadas;bancoMostra()}}),mjausadas&&ja.length?el('button',{textContent:'Limpar',title:'Tira as já usadas desta lista. Nas páginas, nada muda.',ariaLabel:'Limpar as já usadas desta lista',onclick:e=>{e.target.disabled=true;limpaUsadas(ja.map(x=>x.id))}}):el('button',{textContent:subindo?`Subindo ${subindo}…`:'+ Subir',onclick:()=>arq.click()}));
    const era=new Map([...cx.querySelectorAll('.bi')].map(e=>[e.dataset.id+mjausadas,e]));
    poeEm(cx,v.length?v.map(x=>{const g=era.get(x.id+mjausadas);if(g){const c=g.querySelector('small');if(c)c.textContent=us.get(x.id).join(', ');return g}const q=el('span',{className:'q'});pintaMini(q,x.id);const b=el('button',{title:(x.nome||'Imagem')+(mjausadas?' · clique para usar de novo':' · clique ou arraste para a página'),ariaLabel:'Usar '+(x.nome||'imagem'),draggable:true,onclick:()=>poe(x.id),ondragstart:e=>{e.dataTransfer.setData('text/x-hq',x.id);e.dataTransfer.effectAllowed='copy'}},q),d=el('div',{className:'bi'},b,mjausadas?el('small',{textContent:us.get(x.id).join(', ')}):duas('×','Apagar?',async()=>{await manda('apagar',{id:x.id});imgs[chaveBanco()]=doBanco().filter(o=>o.id!==x.id);bancoMostra()}));d.dataset.id=x.id;return d})
      :el('p',{className:'nota',textContent:mjausadas?'Nenhuma imagem do banco foi usada ainda.':l.length?'Todas as imagens já estão em páginas.':'Suba várias imagens de uma vez, ou solte os arquivos aqui. Depois é só clicar para pôr na página.'}));sec.dataset.pos=1};
  sec.ondragover=e=>{if([...e.dataTransfer.types].includes('Files')){e.preventDefault();sec.classList.add('alvo')}};sec.ondragleave=e=>{if(!sec.contains(e.relatedTarget))sec.classList.remove('alvo')};sec.ondrop=e=>{e.preventDefault();sec.classList.remove('alvo');if(e.dataTransfer.files.length)sobeBanco(e.dataTransfer.files)};
  bancoMostra();return sec}
const pontosDe=f=>{if(typeof f[0]!=='number')return f;const[x,y,w,h]=f;return[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]};
const dentro=(f,x,y)=>{const P=pontosDe(f);let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
const quadroEm=(x,y)=>[...camadasDe(pag)].reverse().find(i=>dentro(pag.formas[i],x,y));
const temImagem=(q,p=pag)=>(imgs[chaveImg(q,p)]||[])[0];

function telaMesa(){const bal=temLetreiro(pag)?passo==='baloes':pag.estado==='fechada';
  if(bal){passo='baloes';if(!pag.quadros.includes(bq)){bq=pag.quadros.find(q=>q.id===msel)||pag.quadros[0];bsel='';hist=[];ligando=''}return telaBaloes()}
  passo=temLetreiro(pag)?'imagens':'quadros';telaMontar()}

// disposição para a quantidade atual: mantém o tipo quando existe, senão usa a primeira grade
function ajeita(){const n=pag.quadros.length,era=pag.disp;if(!n){pag.formas=[];pag.camadas=[];pag.disp='';return}refaz();if(pag.formas.length)return;const l=banco(n),x=era==='s'?l.at(-1):l[0];pag.disp=x[0];pag.formas=structuredClone(x[2]);pag.camadas=[...Array(n).keys()]}
const fotoMesa=()=>JSON.stringify([pag.quadros,pag.formas,camadasDe(pag),pag.disp]);
function guardaMesa(j=fotoMesa()){const l=mdesfaz.get(pag.id)||[];if(l.at(-1)!==j)l.push(j);mdesfaz.set(pag.id,l.slice(-60))}
// página já começada: quadro novo não mexe nos que existem. Página em branco: entra a grade da quantidade pedida
function maisQuadros(k=1){const solta=pag.quadros.length>0&&pag.formas.length===pag.quadros.length;if(solta){pag.camadas=[...camadasDe(pag)];pag.disp='livre'}
  for(let i=0;i<k&&pag.quadros.length<12;i++){const q=novoQuadro({lugar:pag.quadros.at(-1)?.lugar||null}),n=pag.quadros.length;if(solta){const f=lugarVago(n);pag.camadas.push(n);pag.formas.push(f)}pag.quadros.push(q);msel=q.id}
  if(!solta)ajeita()}
// maior espaço vazio da página (margem de 10 mm, 4 mm entre quadros); sem espaço, um quadro pequeno por cima
function lugarVago(n){const cx=pag.formas.map(caixaDe);for(const[w,h]of[[128,92],[128,60],[62,92],[62,60],[48,36]])for(let y=10;y<=200-h;y+=2)for(let x=10;x<=138-w;x+=2)if(cx.every(c=>x>=c[0]+c[2]+3.9||x+w<=c[0]-3.9||y>=c[1]+c[3]+3.9||y+h<=c[1]-3.9))return[x,y,w,h];
  return[42+(n%5)*4,80+(n%5)*5,48,36]}
function tiraQuadro(i){if(pag.disp==='livre'&&pag.quadros.length>1){pag.camadas=camadasDe(pag).filter(j=>j!==i).map(j=>j>i?j-1:j);pag.formas.splice(i,1);pag.quadros.splice(i,1)}else{pag.quadros.splice(i,1);if(pag.disp==='livre')pag.disp='';ajeita()}msel='';mcorte=false}

// imagens: a primeira vai no quadro apontado, as outras nos vazios; se faltar quadro, cria
async function poeImagens(arqs,q0){const p=pag,l=[...arqs].filter(f=>f.type.startsWith('image/'));if(!l.length)return diz('Escolha arquivos de imagem.');
  const vazios=()=>p.quadros.filter(q=>q!==q0&&!temImagem(q,p)),falta=l.length-(q0?1:0)-vazios().length;if(falta>0&&p.quadros.length<12){guardaMesa();maisQuadros(falta);await grava('pagina',p);telaPagina()}
  const alvos=[...(q0?[q0]:[]),...vazios()].slice(0,l.length),erros=[];
  for(let i=0;i<alvos.length;i++){diz(alvos.length>1?`Enviando imagem ${i+1} de ${alvos.length}…`:'Enviando a imagem…',1);const q=alvos[i],k=chaveImg(q,p),f=new FormData();f.append('arquivo',l[i]);f.append('quadro',k);
    try{const j=await api('imagem',{method:'POST',body:f});await manda('escolher',{id:j.imagem.id});imgs[k]=[{id:j.imagem.id,estado:'escolhida'},...(imgs[k]||[]).map(x=>({...x,estado:'pronta'}))];const v=p.quadros.find(x=>x.id===q.id);if(v)v.foco={x:50,y:50,z:1};if(pag===p&&!alvo&&document.querySelector('.mesa')){msel=q.id;telaPagina()}}catch(e){if(e.status===401)throw e;erros.push(`${l[i].name}: ${e.message}`)}}
  await grava('pagina',p);const sobrou=l.length-alvos.length;diz(erros.join(' · ')||(sobrou>0?`A página chegou a 12 quadros: ${sobrou} ${sobrou===1?'imagem ficou':'imagens ficaram'} de fora.`:alvos.length>1?'Imagens no lugar.':'Imagem no lugar.'),erros.length>0)}

function telaMontar(){
  const salva=()=>grava('pagina',pag);if(pag.quadros.length&&pag.formas.length!==pag.quadros.length){ajeita();salva()}
  const ix=()=>pag.quadros.findIndex(q=>q.id===msel),sel=()=>pag.quadros[ix()];if(ix()<0)msel='';if(!msel||!temImagem(sel()))mcorte=false;
  const centro=el('div',{className:'meio'}),dAc=el('div'),dQ=el('div'),dDisp=el('div',{style:'margin-top:24px'}),dFim=el('div',{className:'mtravar'}),dir=rola('dir-'+pag.id,el('div',{className:'lado'},minis(),dAc,dQ,dDisp,dFim)),palco=el('div',{id:'palco'}),s=svgEl('0 0 148 210'),bts=el('div',{className:'mbts'});
  let base,esc=1,ar=null,guias=[],arqDe=null;const pol=f=>typeof f[0]!=='number',cheio=f=>{const[x,y,w,h]=caixaDe(f);return x<=0&&y<=0&&w>=148&&h>=210},c0=()=>camadasDe(pag);
  const arq=el('input',{type:'file',accept:'image/*',multiple:true,hidden:true,id:'arqmesa',onchange:faz(async()=>{const f=[...arq.files],q=arqDe;arq.value='';await poeImagens(f,q)})}),pedeArq=q=>{arqDe=q;arq.multiple=!q;arq.click()};
  const mede=()=>{const h=altMesa(centro),L=Math.min(centro.clientWidth,h*148/210);palco.style.width=L+'px';palco.style.height=L*210/148+'px';centro.closest('.mesa')?.style.setProperty('--alt',h+'px');return(L-2)/148||1};
  // lugar livre dentro do quadro para o botão de imagem: o ponto mais longe das bordas e do que está por cima
  function folga(i){const f=pag.formas[i],[x,y,w,h]=caixaDe(f),c=c0(),cima=c.slice(c.indexOf(i)+1).map(j=>caixaDe(pag.formas[j]));let m=[-1,x+w/2,y+h/2];for(let a=1;a<20;a++)for(let b=1;b<20;b++){const X=x+w*a/20,Y=y+h*b/20;if(!dentro(f,X,Y))continue;let d=Math.min(X-x,x+w-X,(Y-y)*1.6,(y+h-Y)*1.6);for(const[p,q,r,t]of cima)d=Math.min(d,Math.max(p-X,X-p-r,(q-Y)*1.6,(Y-q-t)*1.6));if(d>m[0]+.01)m=[d,X,Y]}return m}
  function fundo(){base?.remove();base=folha(pag,{});base.querySelectorAll('button').forEach(b=>b.tabIndex=-1);palco.prepend(base);base.style.width='100%';esc=mede();
    poeEm(bts,!pag.quadros.length?el('div',{className:'mvazia'},el('p',{textContent:'Página em branco'}),bt('+ Primeiro quadro',()=>muda(()=>maisQuadros()),'forte')):pag.quadros.map((q,i)=>{if(temImagem(q))return null;const[d,X,Y]=folga(i);return el('button',{className:'mimg'+(d*esc<44?' so':''),style:`left:${X/148*100}%;top:${Y/210*100}%`,ariaLabel:`Pôr imagem no quadro ${i+1}`,title:'Escolher imagem, ou arraste uma até aqui',textContent:d*esc<44?'+':'+ Imagem',onclick:()=>{msel=q.id;tudo();pedeArq(q)}})}))}
  function desenha(){const u=1/esc,i=ix(),v=ar&&ar.mexeu&&!mcorte,pts=f=>pontosDe(f).map(p=>p.join()).join(' ');base.style.visibility=v?'hidden':'';bts.style.visibility=v||mcorte?'hidden':'';if(!pag.formas.length)return s.innerHTML='';
    s.innerHTML=c0().map(j=>{const g=pag.formas[j],[x,y,w,h]=caixaDe(g);return`<polygon class="${j===i?'mv':'mq'}" data-i="${j}" points="${pts(g)}" fill="${v?'#ebe6db':'transparent'}" stroke="${v?'#141414':'none'}" stroke-width=".8"/>${v?`<text x="${x+w/2}" y="${y+h/2}" text-anchor="middle" dominant-baseline="central" font-size="7" font-weight="600" fill="#141414" pointer-events="none">${j+1}</text>`:''}`}).join('')
      +guias.map(([e,k])=>`<path d="${e?`M0 ${k}H148`:`M${k} 0V210`}" stroke="#2459d6" stroke-width="${u}"/>`).join('')
      +(i<0?'':mcorte?`<path fill-rule="evenodd" fill="#fbf8f4" fill-opacity=".72" pointer-events="none" d="M0 0H148V210H0zM${pontosDe(pag.formas[i]).map(p=>p.join(' ')).join('L')}z"/><polygon points="${pts(pag.formas[i])}" fill="none" stroke="#2459d6" stroke-width="${3*u}" pointer-events="none"/>`
      :`<polygon points="${pts(pag.formas[i])}" fill="none" stroke="#2459d6" stroke-width="${2.5*u}" pointer-events="none"/>`+pontosDe(pag.formas[i]).map((p,k)=>`<g class="mv canto" data-c="${k}"><circle cx="${lim(p[0],6*u,148-6*u)}" cy="${lim(p[1],6*u,210-6*u)}" r="${14*u}" fill="transparent"/><circle cx="${lim(p[0],6*u,148-6*u)}" cy="${lim(p[1],6*u,210-6*u)}" r="${6*u}" fill="#fff" stroke="#2459d6" stroke-width="${2.5*u}"/></g>`).join(''))}
  // encaixe nas margens, no centro e nos vizinhos (com a calha de 3 mm)
  function encaixa(e,vs){if(!mima)return 0;const o=e?[0,8,105,202,210]:[0,8,74,140,148],i=ix();pag.formas.forEach((f,j)=>{if(j===i)return;const c=caixaDe(f),a=c[e],b=a+c[e+2];o.push(a,b,a-3,b+3)});let m=null;for(const l of o)for(const v of vs){const d=l-v;if(Math.abs(d)<1.6&&(!m||Math.abs(d)<Math.abs(m[0])))m=[d,l]}if(m)guias.push([e,m[1]]);return m?m[0]:0}
  const pos=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(s.getScreenCTM().inverse());return[p.x,p.y]};
  // imagem do banco: vai para o quadro escolhido, senão para o primeiro vazio, senão cria um; e já aponta o próximo vazio
  const poeBanco=faz(async(id,q)=>{const p=pag;q||=sel()||pag.quadros.find(x=>!temImagem(x));if(!q){if(pag.quadros.length>11)return diz('A página já tem 12 quadros. Escolha um para trocar a imagem.');guardaMesa();maisQuadros();q=pag.quadros.at(-1);salva()}
    const k=chaveImg(q,p),j=await manda('usar',{id,quadro:k});imgs[k]=[{id:j.imagem.id,estado:'escolhida',de:id},...(imgs[k]||[]).filter(x=>x.id!==j.imagem.id).map(x=>({...x,estado:'pronta'}))];const v=p.quadros.find(x=>x.id===q.id);if(v)v.foco={x:50,y:50,z:1};await grava('pagina',p);
    if(pag===p&&!alvo&&palco.isConnected){msel=pag.quadros.find(x=>!temImagem(x))?.id||'';mcorte=false;lateral();fundo();tudo();bancoMostra()}});
  // ---- corte: a imagem se arrasta dentro do quadro, na própria página ----
  const foto=()=>base.querySelectorAll('.p')[c0().indexOf(ix())]?.querySelector('img');
  function sobra(z){const im=foto(),f=pag.formas[ix()],[,,w,h]=caixaDe(f),[a,b,c,d]=Saida.sobra(f),W=w+a+c,H=h+b+d,nw=im?.naturalWidth||1,nh=im?.naturalHeight||1,e=Math.max(W/nw,H/nh)*z;return[nw*e-W,nh*e-H]}
  const anda1=(v,s0,s1,d)=>s1<.2?v:Math.round(lim((v*Math.max(0,s0)/100+(s1-Math.max(0,s0))/2-d)/s1*100,0,100)*100)/100;
  function corteMexe(ini,z,dx,dy){const f=sel().foco,A=sobra(ini.z),B=sobra(z);f.z=z;f.x=anda1(ini.x,A[0],B[0],dx);f.y=anda1(ini.y,A[1],B[1],dy);const im=foto();if(im)corta(im,f);const o=$('mz');if(o){o.value=z;o.previousSibling.textContent=z.toFixed(2).replace('.',',')+'×'}}
  let espera;const aproxima=z=>{const f=sel().foco;if(!espera)guardaMesa();corteMexe({...f},Math.round(lim(z,1,3)*100)/100,0,0);clearTimeout(espera);espera=setTimeout(()=>{espera=0;salva()},400)};
  palco.addEventListener('wheel',e=>{if(!mcorte)return;e.preventDefault();aproxima(sel().foco.z*(e.deltaY<0?1.06:1/1.06))},{passive:false});
  // ---- mover e esticar ----
  s.onpointerdown=e=>{if(e.button)return;const p=pos(e),k=e.target.closest('[data-c]');if(mcorte){if(!dentro(pag.formas[ix()],...p)){mcorte=false;return tudo()}ar={p,foco:{...sel().foco},foto:fotoMesa()};return s.setPointerCapture(e.pointerId)}
    if(!k){const i=quadroEm(...p),q=pag.quadros[i];if(!q){msel='';return tudo()}if(q.id!==msel){msel=q.id;tudo()}}
    ar={p,c:k?+k.dataset.c:-1,f:structuredClone(pag.formas[ix()]),foto:fotoMesa()};s.setPointerCapture(e.pointerId)};
  s.onpointermove=e=>{if(!ar)return;const p=pos(e);let dx=p[0]-ar.p[0],dy=p[1]-ar.p[1];if(!ar.mexeu&&Math.hypot(dx,dy)*esc<4)return;ar.mexeu=1;if(mcorte)return corteMexe(ar.foco,ar.foco.z,dx,dy);
    guias=[];const f=ar.f,[x,y,w,h]=caixaDe(f);let novo;
    if(ar.c<0){const lx=v=>lim(v,-x,148-x-w),ly=v=>lim(v,-y,210-y-h);dx=lx(dx);dy=ly(dy);dx=lx(dx+encaixa(0,[x+dx,x+dx+w,x+dx+w/2]));dy=ly(dy+encaixa(1,[y+dy,y+dy+h,y+dy+h/2]));novo=pol(f)?f.map(([a,b])=>[arr(a+dx),arr(b+dy)]):[arr(x+dx),arr(y+dy),w,h]}
    else{const c=pontosDe(f)[ar.c];let X=lim(c[0]+dx,0,148),Y=lim(c[1]+dy,0,210);X=lim(X+encaixa(0,[X]),0,148);Y=lim(Y+encaixa(1,[Y]),0,210);
      if(pol(f)){novo=f.map((q,i)=>i===ar.c?[arr(X),arr(Y)]:[...q]);const b=caixaDe(novo);if(b[2]<12||b[3]<12)return}
      else{const L=ar.c===0||ar.c===3,T=ar.c<2,x2=x+w,y2=y+h;X=L?Math.min(X,x2-12):Math.max(X,x+12);Y=T?Math.min(Y,y2-12):Math.max(Y,y+12);novo=[L?X:x,T?Y:y,L?x2-X:X-x,T?y2-Y:Y-y].map(arr)}}
    pag.formas[ix()]=novo;desenha()};
  s.onpointerup=s.onpointercancel=()=>{if(!ar)return;const a=ar;ar=null;guias=[];if(!a.mexeu)return;if(mcorte){guardaMesa(a.foto);salva();return painel()}if(JSON.stringify(pag.formas[ix()])!==JSON.stringify(a.f)){guardaMesa(a.foto);livre();salva();fundo();lateral()}tudo()};
  s.ondblclick=e=>{const q=pag.quadros[quadroEm(...pos(e))];if(!q||mcorte)return;msel=q.id;if(temImagem(q)){mcorte=true;tudo()}else pedeArq(q)};
  // arrastar arquivos do computador para cima de um quadro
  let sobre=-1;const marcaSobre=i=>{if(i===sobre)return;sobre=i;s.querySelectorAll('[data-i]').forEach(g=>g.setAttribute('fill',+g.dataset.i===i?'#2459d655':'transparent'))};
  centro.ondragover=e=>{if(![...e.dataTransfer.types].some(t=>t==='Files'||t==='text/x-hq'))return;e.preventDefault();e.dataTransfer.dropEffect='copy';marcaSobre(quadroEm(...pos(e))??-1)};centro.ondragleave=e=>{if(!centro.contains(e.relatedTarget))marcaSobre(-1)};
  centro.ondrop=e=>{e.preventDefault();const q=pag.quadros[quadroEm(...pos(e))],f=[...e.dataTransfer.files],b=e.dataTransfer.getData('text/x-hq');marcaSobre(-1);if(b)poeBanco(b,q);else faz(poeImagens)(f,q)};
  const livre=()=>{pag.camadas=[...c0()];pag.disp='livre'};
  function muda(f){guardaMesa();f();salva();fundo();lateral();tudo();bancoMostra()}
  function volta(){const l=mdesfaz.get(pag.id)||[];let j;do j=l.pop();while(l.length&&j===fotoMesa());if(!j)return;[pag.quadros,pag.formas,pag.camadas,pag.disp]=JSON.parse(j);if(ix()<0){msel='';mcorte=false}salva();fundo();lateral();tudo();bancoMostra()}
  // ---- direita: quadros e disposições ----
  function lateral(){const n=pag.quadros.length;poeEm(dAc,!n?[el('h2',{textContent:'Quantos quadros?'}),el('div',{className:'mnum'},[...Array(12)].map((_,i)=>bt(String(i+1),()=>muda(()=>{maisQuadros(i+1);msel=pag.quadros[0].id})))),el('p',{className:'nota',textContent:'Dá para pôr e tirar quadros depois. Clicar numa imagem do banco também cria um.'})]
      :el('div',{className:'linha',style:'margin:0 0 14px'},el('button',{textContent:'+ Quadro',className:'forte',disabled:n>11,title:'Entra sem mexer nos quadros que já estão na página',onclick:()=>muda(()=>maisQuadros())}),el('button',{textContent:'Desfazer',disabled:!(mdesfaz.get(pag.id)||[]).length,title:'Ctrl + Z',onclick:volta})));
    poeEm(dDisp,n>0&&disposicao(true),el('details',{},el('summary',{textContent:'Esta página'}),rodape(),el('div',{className:'linha'},bt('+ Página especial',faz(()=>criaEspecial(depoisDe(pag)))))));
    poeEm(dFim,n>0&&bt(temLetreiro(pag)?'Pôr balões':'Travar quadros e pôr balões',()=>{pag.estado='fechada';passo='baloes';mcorte=false;bq=sel()||pag.quadros[0];bsel='';hist=[];salva();telaPagina()},'forte'));dFim.hidden=!n}
  // ---- direita: o quadro escolhido ----
  function campo(t,k){const f=caixaDe(pag.formas[ix()]),id='mm'+k;return el('div',{},el('label',{htmlFor:id,textContent:t}),el('input',{type:'number',id,step:.5,min:k<2?0:12,max:k%2?210:148,value:arr(f[k]),onchange:e=>{const v=parseFloat(e.target.value);if(!isFinite(v))return painel();muda(()=>{const g=[...f],o=pag.formas[ix()];g[k]=v;g[2]=lim(g[2],12,148);g[3]=lim(g[3],12,210);g[0]=lim(g[0],0,148-g[2]);g[1]=lim(g[1],0,210-g[3]);pag.formas[ix()]=pol(o)?o.map(([a,b])=>[arr(g[0]+(a-f[0])*g[2]/f[2]),arr(g[1]+(b-f[1])*g[3]/f[3])]):g.map(arr);livre()})}}))}
  function painel(){const i=ix(),q=sel(),n=pag.quadros.length;
    if(!q){poeEm(dQ,n?el('p',{className:'nota mdicas',textContent:'Clique num quadro para mexer nele: arraste para mover, puxe os cantos para esticar. Dois cliques na imagem ajustam o corte.'}):null);return}
    const f=pag.formas[i],c=c0(),z=c.indexOf(i),l=imgs[chaveImg(q)]||[],im=l[0];
    const troca=d=>muda(()=>{const j=i+d;for(const k of[pag.quadros,pag.formas])[k[i],k[j]]=[k[j],k[i]];pag.camadas=c.map(x=>x===i?j:x===j?i:x);pag.disp='livre'});
    poeEm(dQ,el('div',{className:'topo',style:'margin:0 0 6px'},el('h2',{style:'margin:0;flex:1',textContent:`Quadro ${i+1}`}),el('button',{textContent:'‹',ariaLabel:'Quadro anterior',disabled:!i,onclick:()=>{msel=pag.quadros[i-1].id;mcorte=false;tudo()}}),el('button',{textContent:'›',ariaLabel:'Próximo quadro',disabled:i===n-1,onclick:()=>{msel=pag.quadros[i+1].id;mcorte=false;tudo()}})),
      el('div',{className:'linha',style:'margin:0'},bt(im?'Trocar imagem':'Escolher imagem',()=>pedeArq(q),im?'':'forte'),bt('Gerar com IA',()=>gerador({tipo:'quadro',q}))),
      im&&[el('div',{className:'linha'},el('button',{textContent:mcorte?'Pronto':'Ajustar o corte',ariaPressed:String(mcorte),onclick:()=>{mcorte=!mcorte;tudo()}}),(q.foco.x!==50||q.foco.y!==50||q.foco.z!==1)&&bt('Centralizar',()=>muda(()=>q.foco={x:50,y:50,z:1}))),mcorte&&el('p',{className:'nota',textContent:'Arraste a imagem dentro do quadro. A roda do mouse aproxima.'}),
        el('div',{className:'s'},el('label',{htmlFor:'mz',textContent:'Aproximar'}),el('span',{textContent:q.foco.z.toFixed(2).replace('.',',')+'×'}),el('input',{type:'range',id:'mz',min:1,max:3,step:.05,value:q.foco.z,oninput:e=>aproxima(+e.target.value)}))],
      l.length>1&&[el('p',{className:'nota',textContent:'Outras imagens deste quadro'}),el('div',{className:'mtira'},l.map((x,k)=>{const d=el('span',{className:'q'});pinta(d,x.id);return el('button',{ariaLabel:'Usar a imagem '+(k+1),ariaPressed:String(!k),onclick:faz(async()=>{if(!k)return;await manda('escolher',{id:x.id});imgs[chaveImg(q)]=[{...x,estado:'escolhida'},...l.filter(o=>o!==x).map(o=>({...o,estado:'pronta'}))];q.foco={x:50,y:50,z:1};salva();fundo();tudo();bancoMostra()})},d)}))],
      el('h3',{textContent:'Posição'}),el('div',{className:'linha',style:'margin:0'},el('button',{textContent:'Página toda',disabled:cheio(f),onclick:()=>muda(()=>{pag.formas[i]=[...F];pag.camadas=[i,...c.filter(x=>x!==i)];pag.disp='livre'})}),el('button',{textContent:'Para a frente',disabled:z===n-1,onclick:()=>muda(()=>{pag.camadas=[...c.filter(x=>x!==i),i];pag.disp='livre'})}),el('button',{textContent:'Para trás',disabled:!z,onclick:()=>muda(()=>{pag.camadas=[i,...c.filter(x=>x!==i)];pag.disp='livre'})}),bt(pol(f)?'Endireitar':'Inclinar cantos',()=>muda(()=>{const b=caixaDe(f),t=Math.min(8,b[3]/4);pag.formas[i]=pol(f)?b.map(arr):[[b[0],arr(b[1]+t)],[b[0]+b[2],b[1]],[b[0]+b[2],arr(b[1]+b[3]-t)],[b[0],b[1]+b[3]]].map(p=>p.map(arr));livre()}))),
      n>1&&[el('h3',{textContent:'Ordem de leitura'}),el('div',{className:'linha',style:'margin:0'},el('button',{textContent:'← Ler antes',disabled:!i,onclick:()=>troca(-1)}),el('button',{textContent:'Ler depois →',disabled:i===n-1,onclick:()=>troca(1)}))],
      el('details',{open:mmedidas,ontoggle:e=>mmedidas=e.target.open},el('summary',{textContent:'Medidas'}),el('div',{className:'dois'},campo('Largura (mm)',2),campo('Altura (mm)',3),campo('Da esquerda',0),campo('Do alto',1)),el('label',{className:'mod',style:'border:0'},el('input',{type:'checkbox',checked:mima,onchange:e=>mima=e.target.checked}),el('span',{textContent:'Encaixar nas margens e nos vizinhos'}))),
      el('div',{className:'linha'},bt('Apagar quadro',()=>{muda(()=>tiraQuadro(i));diz('Quadro apagado. "Desfazer" traz de volta.')})))}
  const tudo=()=>{desenha();painel()};
  palco.append(s,bts);centro.append(palco,arq);lateral();fundo();tudo();poeMesa(el('div',{className:'mesq'},ladoRoteiro(),ladoImagens(poeBanco)),centro,dir);fundo();desenha();
  mesaMarca=()=>guardaMesa();mesaCola=f=>faz(poeImagens)(f,sel());
  mesaTecla=e=>{const i=ix(),cmd=e.ctrlKey||e.metaKey;if(cmd&&e.key.toLowerCase()==='z'&&!e.shiftKey){e.preventDefault();return volta()}if(cmd||e.altKey)return;if(e.key==='Escape'){if(mcorte)mcorte=false;else msel='';return tudo()}if(i<0)return;
    if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();muda(()=>tiraQuadro(i));return diz('Quadro apagado. "Desfazer" traz de volta.')}
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d||e.target.type==='range')return;e.preventDefault();if(mcorte){guardaMesa();corteMexe({...sel().foco},sel().foco.z,d[0]*2,d[1]*2);return salva()}
    const f=pag.formas[i],[x,yy,w,h]=caixaDe(f),k=e.shiftKey?5:1,dx=lim(d[0]*k,-x,148-x-w),dy=lim(d[1]*k,-yy,210-yy-h);if(dx||dy)muda(()=>{pag.formas[i]=pol(f)?f.map(([a,b])=>[arr(a+dx),arr(b+dy)]):[arr(x+dx),arr(yy+dy),w,h];livre()})};
  const ob=new ResizeObserver(()=>{if(!palco.isConnected)return ob.disconnect();const e=mede();if(Math.abs(e-esc)>1e-4){fundo();desenha()}});ob.observe(centro)}
// ---- balões: roteiro em cima, quadros travados embaixo ----
const nBaloes=q=>{const n=(q.baloes||[]).length;return n?`${n} ${n===1?'balão':'balões'}`:'sem balão'},contaBaloes=()=>document.querySelectorAll('.mlista small').forEach((e,i)=>e.textContent=nBaloes(pag.quadros[i]));
function ladoBaloes(){return el('div',{className:'mesq'},ladoRoteiro(),el('section',{className:'mparte'},el('div',{className:'mcab'},el('h2',{textContent:temLetreiro(pag)?'Balões da capa':'Quadros travados'})),rola('lqd',el('div',{className:'mrola'},
  el('div',{className:'mlista'},pag.quadros.map((q,i)=>el('button',{ariaPressed:String(q===bq),onclick:()=>abreBaloes(q)},el('b',{textContent:'Quadro '+(i+1)}),el('small',{className:'nota',textContent:nBaloes(q)})))),
  el('div',{className:'linha'},bt(temLetreiro(pag)?'← Voltar aos quadros':'← Destravar quadros',()=>{msel=bq?.id||'';if(!temLetreiro(pag)){pag.estado='aberta';grava('pagina',pag)}passo='imagens';bq=null;telaPagina()}),bt('Fechar página',faz(()=>trava(pag,true)),'forte')),el('p',{className:'nota',textContent:'Destravar não apaga os balões. Fechar trava a página inteira até você reabrir.'})))))}
