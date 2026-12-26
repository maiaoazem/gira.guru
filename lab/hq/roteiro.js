// Roteiro da HQ: lê o JSON gira-roteiro (ou Fountain), junta versões e sugere quadros.
// Nada aqui muda o texto do roteiro: tudo entra na HQ do jeito que foi escrito.
window.Roteiro=(()=>{
const RXsceneA=/^(int|ext|est|int\.?\/ext|ext\.?\/int|i\/e)\.\s?/i, RXsceneB=/^(INT|EXT|EST|INT\/EXT|EXT\/INT|I\/E) /;
const isScene=s=>RXsceneA.test(s)||RXsceneB.test(s);
const RXsuper=/^(super|title card|letreiro|cartela)\s*:/i;
const RXmarker=/^(INTERCUT|MONTAGE|MONTAGEM|SERIES OF SHOTS|SÉRIE DE PLANOS|BEGIN FLASHBACK|END FLASHBACK|INÍCIO DO FLASHBACK|FIM DO FLASHBACK|BEGIN DREAM SEQUENCE|END DREAM SEQUENCE|BACK TO SCENE|END MONTAGE|FIM DA MONTAGEM|END INTERCUT)(?![A-ZÀ-Ý])/;
const RXmont=/^(MONTAGE|MONTAGEM|SERIES OF SHOTS|SÉRIE DE PLANOS)/;
const up=s=>String(s).toLocaleUpperCase('pt-BR');
const uid=()=>{const a='abcdefghijklmnopqrstuvwxyz234567';return[...crypto.getRandomValues(new Uint8Array(8))].map(b=>a[b&31]).join('')};
// iguais aos do editor de roteiros (lab/roteiros/index.html)
const TMAP={cena:'scene',cabecalho:'scene',acao:'action','ação':'action',personagem:'character',parentetico:'paren','parentético':'paren',dialogo:'dialogue','diálogo':'dialogue',fala:'dialogue',transicao:'trans','transição':'trans',plano:'shot',letreiro:'super',super:'super',marcador:'marker',item:'item',scene:'scene',action:'action',character:'character',paren:'paren',parenthetical:'paren',dialogue:'dialogue',trans:'trans',transition:'trans',shot:'shot',marker:'marker'};
function parseFountain(src){const lines=src.replace(/\r\n?/g,'\n').split('\n');const meta={};let i=0;
  while(i<lines.length&&!lines[i].trim())i++;
  if(/^(title|credit|author|authors|source|draft date|contact)\s*:/i.test(lines[i]||'')){let key=null;for(;i<lines.length;i++){const l=lines[i];if(!l.trim()){i++;break}
    const m=l.match(/^([A-Za-z ]+):\s*(.*)$/);if(m&&!/^\s/.test(l)){key=m[1].toLowerCase();meta[key]=m[2].trim()}else if(key)meta[key]=(meta[key]?meta[key]+'\n':'')+l.trim()}}
  const out=[];let inDia=false,prevBlank=true,inMont=false;const add=(t,x,ex)=>out.push(Object.assign({id:uid(),t,x:x.trim()},ex||{}));
  for(;i<lines.length;i++){const s=lines[i].trim();if(!s){prevBlank=true;inDia=false;continue}const nextBlank=!(lines[i+1]||'').trim();
    if(inDia){if(/^\(.*\)$/.test(s))add('paren',s);else add('dialogue',s);prevBlank=false;continue}
    if(/^\.[^.]/.test(s)){add('scene',s.slice(1).replace(/\s*#[^#]*#\s*$/,''));inMont=false}
    else if(isScene(s)){add('scene',s.replace(/\s*#[^#]*#\s*$/,''));inMont=false}
    else if(/^>.*<$/.test(s))add('action',s.slice(1,-1));
    else if(s.startsWith('>'))add('trans',s.slice(1));
    else if(s===up(s)&&/(TO|PARA):$|^FADE OUT|^FADE TO BLACK/.test(s)&&prevBlank&&nextBlank)add('trans',s);
    else if(RXsuper.test(s.replace(/^!/,'')))add('super',s.replace(/^!/,''));
    else if(RXmarker.test(s.replace(/^!/,''))){const x=s.replace(/^!/,'');add('marker',x);inMont=RXmont.test(x)}
    else if(inMont&&/^[A-Z]\)\s+/.test(s.replace(/^!/,'')))add('item',s.replace(/^!?[A-Z]\)\s+/,''));
    else if(s.startsWith('@')||(prevBlank&&!nextBlank&&s===up(s)&&/\p{L}/u.test(s)&&s.length<50&&!/[.!?:]$/.test(s.replace(/\(.*\)\s*\^?$/,'').trim()))){
      let nm=s.replace(/^@/,'');let d=0;if(/\^$/.test(nm)){nm=nm.replace(/\s*\^$/,'');d=1}add('character',nm,d?{d:1}:null);inDia=true}
    else if(s.startsWith('!'))add('action',s.slice(1));
    else if(/^(=|#)/.test(s)||/^\[\[.*\]\]$/.test(s)){}
    else add('action',s);
    prevBlank=false}
  return{meta,blocks:out.length?out:[{id:uid(),t:'scene',x:''}]}}

const TIPOS=['scene','action','character','paren','dialogue','trans','shot','super','marker','item'];
function ler(txt,arquivo){let t=txt.replace(/^\uFEFF/,'').trim();const m=t.match(/^```(?:json)?\s*([\s\S]*?)```$/);if(m)t=m[1].trim();let r;
  if(/^[\[{]/.test(t)){let j;try{j=JSON.parse(t)}catch(e){throw new Error('Este arquivo não é um JSON válido.')}r=deJSON(j)}
  else{const p=parseFountain(t);r={titulo:p.meta.title||'',autoria:p.meta.author||p.meta.authors||'',blocos:p.blocks}}
  return arruma(r,arquivo)}
function deJSON(j){if(Array.isArray(j))j={elementos:j};if(j.doc&&Array.isArray(j.doc.blocks))return{titulo:j.doc.title||'',autoria:j.doc.author||'',blocos:j.doc.blocks};
  const l=j.elementos||j.blocks||j.elements;if(!Array.isArray(l))throw new Error('Este JSON não está no formato do roteiro (gira-roteiro).');const out=[];
  l.forEach(e=>{if(typeof e==='string'){out.push(...parseFountain(e).blocks);return}if(!e||typeof e!=='object')return;const t=TMAP[String(e.tipo||e.t||e.type||'').toLowerCase().trim()]||'action';let x=String(e.texto??e.x??e.text??'').replace(/\s*\n\s*/g,' ').trim();
    if(t==='paren'&&x&&!x.startsWith('('))x='('+x.replace(/\)$/,'')+')';if(t==='item')x=x.replace(/^[A-Z]\)\s+/,'');out.push({id:e.id,t,x})});
  const c=j.capa||{};return{titulo:c.titulo||j.titulo||j.title||'',autoria:c.autoria||j.author||'',blocos:out}}
const okId=s=>typeof s==='string'&&/^[a-z0-9]{4,20}$/.test(s);
function arruma(r,arquivo){const v=new Set(),blocos=[];r.blocos.forEach(b=>{const x=String(b.x||'').replace(/\s*\n\s*/g,' ').trim();if(!x)return;const id=okId(b.id)&&!v.has(b.id)?b.id:uid();v.add(id);blocos.push({id,t:TIPOS.includes(b.t)?b.t:'action',x})});
  if(!blocos.length)throw new Error('Não achei nenhum texto de roteiro neste arquivo.');return{titulo:String(r.titulo||(arquivo||'').replace(/\.[^.]+$/,'')).slice(0,120),autoria:String(r.autoria||'').replace(/\s*\n\s*/g,' ').slice(0,160),blocos}}
const marca=x=>{let h=5381;for(let i=0;i<x.length;i++)h=(h*33^x.charCodeAt(i))>>>0;return h.toString(36)};
const chato=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const parecido=(a,b)=>{const A=new Set(chato(a).split(' ')),B=new Set(chato(b).split(' '));let n=0;A.forEach(w=>B.has(w)&&n++);return n/Math.max(A.size,B.size,1)};
// casa os trechos da versão nova com os da antiga, para páginas prontas continuarem ligadas ao roteiro
function casa(V,N){const par=new Map(),ids=new Map(V.map((b,i)=>[b.id,i]));let porId=0;N.forEach(b=>ids.has(b.id)&&porId++);
  if(porId>Math.min(V.length,N.length)*.5){N.forEach((b,j)=>{if(ids.has(b.id))par.set(j,ids.get(b.id))});return par}
  const ig=(a,b)=>a.t===b.t&&a.x===b.x;let a=0,z=0;while(a<V.length&&a<N.length&&ig(V[a],N[a])){par.set(a,a);a++}while(z<V.length-a&&z<N.length-a&&ig(V[V.length-1-z],N[N.length-1-z])){par.set(N.length-1-z,V.length-1-z);z++}
  const n=V.length-a-z,m=N.length-a-z,vaos=[];
  if(n*m<=36e6&&n&&m){const L=m+1,M=new Uint16Array((n+1)*L);for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)M[i*L+j]=ig(V[a+i],N[a+j])?M[(i+1)*L+j+1]+1:Math.max(M[(i+1)*L+j],M[i*L+j+1]);
    let i=0,j=0,gi=0,gj=0;while(i<n&&j<m){if(ig(V[a+i],N[a+j])){vaos.push([gi,i,gj,j]);par.set(a+j,a+i);i++;j++;gi=i;gj=j}else if(M[(i+1)*L+j]>=M[i*L+j+1])i++;else j++}vaos.push([gi,n,gj,m])}
  else if(n&&m){const mapa=new Map();for(let i=0;i<n;i++){const k=V[a+i].t+V[a+i].x;(mapa.get(k)||mapa.set(k,[]).get(k)).push(a+i)}let ult=-1;for(let j=0;j<m;j++){const l=mapa.get(N[a+j].t+N[a+j].x),k=l&&l.find(i=>i>ult);if(k!==undefined){par.set(a+j,k);ult=k}}}
  // entre dois trechos iguais, um texto parecido do mesmo tipo é o mesmo trecho reescrito
  vaos.forEach(([i0,i1,j0,j1])=>{let i=i0;for(let j=j0;j<j1;j++)for(let k=i;k<i1;k++)if(V[a+k].t===N[a+j].t&&parecido(V[a+k].x,N[a+j].x)>=.4){par.set(a+j,a+k);i=k+1;break}});return par}
// inteiro: o arquivo é o roteiro todo · senão: são páginas novas, no fim
function junta(velho,novo,inteiro,usados){const V=velho.blocos,N=novo.blocos;
  if(!inteiro){let k=0;for(let n=Math.min(V.length,N.length);n>0;n--){let ok=true;for(let i=0;i<n&&ok;i++){const a=V[V.length-n+i],b=N[i];ok=a.t===b.t&&a.x===b.x}if(ok){k=n;break}}
    const ids=new Set(V.map(b=>b.id)),mais=N.slice(k).map(b=>{const id=ids.has(b.id)?uid():b.id;ids.add(id);return{...b,id}});return{roteiro:{...velho,blocos:[...V,...mais]},novos:mais.length,mudaram:0,sairam:0,iguais:V.length}}
  const par=casa(V,N),ficou=new Set(),ids=new Set();let mudaram=0,iguais=0;par.forEach(i=>ids.add(V[i].id));
  const blocos=N.map((b,j)=>{if(par.has(j)){const v=V[par.get(j)];ficou.add(v.id);if(v.x===b.x&&v.t===b.t)iguais++;else mudaram++;return{...b,id:v.id}}let id=b.id;if(ids.has(id)||V.some(v=>v.id===id))id=uid();ids.add(id);return{...b,id}});
  const saem=V.filter(b=>!ficou.has(b.id)),saiu=[...(velho.saiu||[]),...saem].filter(b=>usados.has(b.id)&&!ficou.has(b.id));
  return{roteiro:{titulo:novo.titulo||velho.titulo,autoria:novo.autoria||velho.autoria,blocos,saiu},novos:blocos.length-par.size,mudaram,iguais,sairam:saem.length}}
// uma fala = personagem + parentéticos + diálogo
function unidades(blocos){const u=[];for(let i=0;i<blocos.length;i++){const b=blocos[i];
  if(b.t==='character'){const f={tipo:'fala',ids:[b.id],nome:b.x,par:'',tx:''},ext=(b.x.match(/\(([^)]*)\)/g)||[]).join(' ');f.quem=b.x.replace(/\s*\([^)]*\)/g,'').replace(/\s*\^$/,'').trim();f.vo=/V\.?\s?O|VOICE|NARRA|OFF/i.test(ext)&&!/O\.\s?S/i.test(ext);f.fora=/O\.?\s?[SC]\.?/.test(ext)&&!f.vo;
    while(blocos[i+1]&&(blocos[i+1].t==='dialogue'||blocos[i+1].t==='paren')){i++;f.ids.push(blocos[i].id);if(blocos[i].t==='paren')f.par+=' '+blocos[i].x;else{f.chave||=blocos[i].id;f.tx+=(f.tx?' ':'')+blocos[i].x}}
    f.chave||=b.id;u.push(f)}
  else u.push({tipo:b.t==='dialogue'?'fala':b.t,ids:[b.id],chave:b.id,tx:b.x,...(b.t==='dialogue'?{quem:'',nome:'',par:''}:{})})}return u}
const palavras=t=>t.split(/\s+/).filter(Boolean).length;
function parte(t,max){if(palavras(t)<=max)return[t];const fr=t.match(/[^.!?…]+[.!?…]+["”’)]*\s*|[^.!?…]+$/g)||[t],o=[];fr.forEach(f=>{const u=o[o.length-1];if(u&&palavras(u+f)<=max)o[o.length-1]=u+f;else o.push(f)});return o.map(x=>x.trim()).filter(Boolean)}
const jeito=f=>{const p=chato(f.par||'');return f.vo?'narracao':/sussur|cochich|whisper|baixinho|murmur/.test(p)?'sussurro':/grit|berr|shout|yell|scream/.test(p)?'grito':/pens|thinking|to (him|her)self/.test(p)?'pensamento':/cant|sing/.test(p)?'canto':/trem|medo|afraid|scared|nervos/.test(p)?'medo':'fala'};
// acha fichas citadas: por nome inteiro ou pelo começo da palavra (Aerocar ~ Aerocarro)
const VAZIAS=new Set(['de','da','do','das','dos','the','of','e','o','a','no','na','em','um','uma','sala','casa','livro','predio','topo','lugares','familia']);
function cita(nome,txt){const T=' '+chato(txt)+' ',n=chato(nome);if(!n)return false;if(T.includes(' '+n+' '))return true;const p=n.split(' ').filter(w=>w.length>4&&!VAZIAS.has(w))[0];return!!p&&n.split(' ').length===1&&T.split(' ').some(w=>w.length>4&&(w===p||w.length>6&&p.length>6&&w.slice(0,7)===p.slice(0,7)))}
const lugarDe=x=>x.replace(/^\s*(INT\.?\s*\/\s*EXT|EXT\.?\s*\/\s*INT|I\/E|INT|EXT)\.?\s*/i,'').split(/\s+[-–—]\s+/)[0].replace(/\s*#[^#]*#\s*$/,'').trim();
function achaLugar(x,fichas){const l=lugarDe(x),C=fichas.filter(f=>f.tipo==='cenario');return C.find(f=>chato(f.nome)===chato(l))||C.find(f=>cita(f.nome,l))||C.map(f=>[parecido(f.nome,l),f]).filter(p=>p[0]>=.5).sort((a,b)=>b[0]-a[0])[0]?.[1]||null}
const achaQuem=(n,fichas)=>{const k=chato(n);return k&&(fichas.find(f=>f.tipo==='personagem'&&chato(f.nome)===k)||fichas.find(f=>f.tipo==='personagem'&&(' '+k+' ').includes(' '+chato(f.nome)+' '))||fichas.find(f=>f.tipo==='personagem'&&k.length>3&&(' '+chato(f.nome)+' ').includes(' '+k+' ')))||null};
// sugestão por regras, sem IA: a decisão fica com quem edita
function sugere(us,fichas,novoQ,antes){let lugar=null;const Q=[];if(antes){const l=achaLugar(antes,fichas);if(l)lugar={f:l.id,v:''}}
  let q=null,falas=0,cab=null;const abre=(cena,ids,ex={})=>{q=novoQ({cena:cena.slice(0,1500),blocos:[...(cab||[]),...ids],lugar:lugar&&{...lugar},...ex});cab=null;falas=0;Q.push(q);fichas.forEach(f=>{if(f.tipo==='personagem'&&cita(f.nome,cena))poe(q.gente,f.id);if(f.tipo==='artefato'&&cita(f.nome,cena))poe(q.artefatos,f.id)})},poe=(l,f)=>{if(!l.some(x=>x.f===f))l.push({f,v:''})};
  let geral=false;us.forEach(u=>{if(u.tipo==='scene'){const l=achaLugar(u.tx,fichas);lugar=l?{f:l.id,v:''}:null;cab=[...(cab||[]),...u.ids];geral=true;q=null;return}
    if(u.tipo==='fala'){const f=achaQuem(u.quem,fichas);if(!q||falas>=2)abre('',[],{plano:'primeiro plano'});q.blocos.push(...u.ids);falas++;if(f&&!u.vo&&!u.fora)poe(q.gente,f.id);return}
    if(u.tipo==='trans'||u.tipo==='marker'){if(q)q.blocos.push(...u.ids);else cab=[...(cab||[]),...u.ids];return}
    if(u.tipo==='super'){if(q)q.blocos.push(...u.ids);else cab=[...(cab||[]),...u.ids];return}
    parte(u.tx,38).forEach((t,i)=>{abre(t,u.ids,geral?{plano:'plano geral, cenário dominante'}:u.tipo==='item'?{plano:'detalhe de objeto ou gesto'}:{});geral=false})});
  if(cab){if(q)q.blocos.push(...cab);else abre('',[],{plano:'plano geral, cenário dominante'})}return Q}
// o trecho inteiro num quadro só
function umSo(us,fichas,novoQ,antes){const Q=sugere(us,fichas,novoQ,antes);if(Q.length<2)return Q;const q=Q[0],soma=k=>{Q.slice(1).forEach(z=>z[k].forEach(x=>{if(!q[k].some(y=>(y.f||y)===(x.f||x)))q[k].push(x)}))};soma('blocos');soma('gente');soma('artefatos');q.lugar=Q.map(z=>z.lugar).find(Boolean)||null;q.cena=us.filter(u=>['action','item','shot'].includes(u.tipo)).map(u=>u.tx).join(' ').slice(0,1500);return[q]}
// reparte os quadros em páginas parecidas, de até 5
function paginas(Q){const n=Math.ceil(Q.length/5),o=[];let i=0;for(let k=0;k<n;k++){const t=Math.ceil((Q.length-i)/(n-k));o.push(Q.slice(i,i+t));i+=t}return o}
return{umSo,paginas,ler,junta,unidades,sugere,marca,parte,jeito,lugarDe,achaLugar,achaQuem,chato,palavras};
})();
