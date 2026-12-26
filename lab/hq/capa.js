// Letreiro das capas: título, nomes, edição, preço, logo e textos sobre a imagem principal.
// Título, nomes, edição e preço vêm dos Ajustes da HQ. Medidas em décimos de milímetro sobre o A5 (1480 x 2100).
window.Capa=(()=>{
const W=1480,H=2100,M=80;
// fontes abertas (OFL ou Apache 2.0), servidas daqui; licenças em fonts/licencas/. [nome, arquivo, grupo, peso, já vem com os balões]
const FONTES=[['Londrina Solid','londrina-solid','Recortada',900],['Slackey','slackey','Recortada',400],['Protest Guerrilla','protest-guerrilla','Recortada',400],
['Protest Revolution','protest-revolution','Pincel',400],['Rock Salt','rock-salt','Pincel',400],['Sedgwick Ave Display','sedgwick-ave-display','Pincel',400],['Knewave','knewave','Pincel',400],['Permanent Marker','permanent-marker','Pincel',400,1],['Covered By Your Grace','covered-by-your-grace','Pincel',400],
['Rubik Wet Paint','rubik-wet-paint','Gasta',400],['Rubik Dirt','rubik-dirt','Gasta',400],['Rubik Distressed','rubik-distressed','Gasta',400],['Rubik Glitch','rubik-glitch','Gasta',400],['Creepster','creepster','Gasta',400,1],
['Bangers','bangers','Clássica',400,1],['Luckiest Guy','luckiest-guy','Clássica',400,1],['Bowlby One','bowlby-one','Clássica',400],['Passion One','passion-one','Clássica',900],['Bungee','bungee','Clássica',400],['Faster One','faster-one','Clássica',400],
['Anton','anton','Firme',400],['Alfa Slab One','alfa-slab-one','Firme',400],['Oswald','oswald','Firme',600],['Special Elite','special-elite','Firme',400,1]];
const css=document.createElement('style');css.textContent=FONTES.filter(f=>!f[4]).map(f=>`@font-face{font-family:"${f[0]}";font-weight:${f[3]};src:url(/lab/hq/fonts/${f[1]}-${f[3]}-normal.woff2) format("woff2")}`).join('');document.head.append(css);
const dados=n=>FONTES.find(f=>f[0]===n)||FONTES[0],peso=n=>n==='Instrument Sans'?600:dados(n)[3];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),r1=n=>Math.round(n*10)/10;
const c2=document.createElement('canvas').getContext('2d');
const mede=(t,f,px)=>{c2.font=`${peso(f)} 200px "${f}"`;const m=c2.measureText(t),k=px/200;return{w:m.width*k,a:m.actualBoundingBoxAscent*k,d:m.actualBoundingBoxDescent*k}};
const NOMES={titulo:'Título',subtitulo:'Subtítulo',creditos:'Nomes',edicao:'Edição',preco:'Preço',logo:'Logo',texto:'Texto'};
const item=(t,o={})=>({id:Math.random().toString(36).slice(2,10).padEnd(8,'a'),t,on:true,canto:1,pos:null,fonte:'Oswald',tam:7,cor:'#ffffff',alto:true,giro:0,incl:0,cont:'',contw:1,somb:'',sombd:2,fundo:'',faixa:false,cargo:false,lado:false,nome:false,tx:'',antes:false,folga:3,linhas:[],...o});
// ---- título: as palavras vêm dos Ajustes; aqui só se guarda onde quebra e como é cada linha ----
const palavras=o=>(o.titulo||'').split(/\s+/).filter(Boolean),LIGA=new Set('e o a os as de da do das dos em no na um uma ao à the of and to in vai'.split(' '));
function quebra(o){const g=[];let n=0;for(const p of palavras(o)){n++;if(!LIGA.has(p.toLowerCase())){g.push(n);n=0}}if(n)g.length?g[g.length-1]+=n:g.push(n);while(g.length>4){let k=0;for(let i=1;i<g.length-1;i++)if(g[i]+g[i+1]<g[k]+g[k+1])k=i;g.splice(k,2,g[k]+g[k+1])}return g}
function linhas(it,o){const p=palavras(o),l=[];let i=0;const L=it.linhas.length?it.linhas:quebra(o).map(n=>({n}));L.forEach((x,k)=>{if(i>=p.length)return;const f=k===L.length-1||i+x.n>p.length?p.length:i+x.n;l.push({n:f-i,cor:x.cor||it.cor,tam:x.tam||0,fonte:x.fonte||'',tx:p.slice(i,f).join(' ')});i=f});return l}
const caixaAlta=(t,it)=>it.alto?t.toLocaleUpperCase('pt-BR'):t;
// tamanho (mm) para a linha encher a largura da página, entre as margens
const enche=(tx,fonte,max=60,larg=W-2*M)=>Math.max(6,Math.min(max,r1(larg/mede(tx,fonte,10).w)));
const equipe=o=>(o.equipe||[]).length?o.equipe:(o.autoria||'').split(/\s*[,;]\s*/).filter(Boolean).map(nome=>({nome,cargo:''}));
// ---- cada item vira uma lista de trechos {tx,x,y,px,fonte,cor} dentro de uma caixa w x h ----
function monta(it,o,larg,canto=it.canto){const col=canto%3,al=(w,L)=>col===0?0:col===1?(L-w)/2:L-w;let T=[],w=0,h=0;
  const pilha=l=>{const m=l.map(x=>({...x,...mede(x.tx,x.fonte,x.px)}));w=Math.max(0,...m.map(x=>x.w));let y=0;m.forEach((x,i)=>{y+=(i?x.folga:0)+x.a;T.push({tx:x.tx,x:al(x.w,w),y,px:x.px,fonte:x.fonte,cor:x.cor});y+=Math.max(0,x.d)});h=y};
  if(it.t==='titulo')pilha(linhas(it,o).map(l=>{const f=l.fonte||it.fonte,tx=caixaAlta(l.tx,it);return{tx,fonte:f,cor:l.cor,px:(l.tam||enche(tx,f,46,larg))*10,folga:it.folga*10}}));
  else if(it.t==='subtitulo'){const px=it.tam*10,ps=(o.subtitulo||'').split(/\s+/).filter(Boolean),corta=m=>{const L=[];for(const p of ps){const j=L.length?L.at(-1)+' '+p:p;if(L.length&&mede(caixaAlta(j,it),it.fonte,px).w<=m)L[L.length-1]=j;else L.push(p)}return L};
    // linhas de tamanho parecido: aperta a largura enquanto couber no mesmo número de linhas
    let m=larg||W-2*M,L=corta(m);for(let k=m-20;k>m*.4;k-=20){const N=corta(k);if(N.length>L.length)break;L=N}
    pilha(L.map(x=>({tx:caixaAlta(x,it),fonte:it.fonte,cor:it.cor,px,folga:px*.28})))}
  else if(it.t==='creditos'){const px=it.tam*10,g=equipe(o);
    if(it.lado){let x=0,alt=0;const cs=g.map(p=>{const n=mede(caixaAlta(p.nome,it),it.fonte,px),c=it.cargo&&p.cargo?mede(caixaAlta(p.cargo,it),it.fonte,px*.5):null;return{p,n,c}}),sc=Math.max(0,...cs.map(k=>k.c?k.c.a+px*.22:0)),sn=Math.max(0,...cs.map(k=>k.n.a));cs.forEach(k=>{if(k.c)T.push({tx:caixaAlta(k.p.cargo,it),x,y:k.c.a,px:px*.5,fonte:it.fonte,cor:it.cor});T.push({tx:caixaAlta(k.p.nome,it),x,y:sc+sn,px,fonte:it.fonte,cor:it.cor});x+=Math.max(k.n.w,k.c?k.c.w:0)+px*.8;alt=Math.max(alt,sc+sn+Math.max(0,k.n.d))});w=Math.max(0,x-px*.8);h=alt}
    else pilha(g.flatMap(p=>[...(it.cargo&&p.cargo?[{tx:caixaAlta(p.cargo,it),fonte:it.fonte,cor:it.cor,px:px*.5,folga:px*.45}]:[]),{tx:caixaAlta(p.nome,it),fonte:it.fonte,cor:it.cor,px,folga:it.cargo&&p.cargo?px*.18:px*.28}]))}
  else if(it.t==='logo'){const s=it.tam*10;w=h=s;if(it.nome){const m=mede('laborateliê','Instrument Sans',s*.34);w=s+s*.14+m.w;T.push({tx:'laborateliê',x:s*1.08,y:s*.5+m.a*.42,px:s*.34,fonte:'Instrument Sans',cor:it.cor})}T.logo=s}
  else{const tx=it.t==='edicao'?(o.edicao?(it.tx||'')+o.edicao:''):it.t==='preco'?o.preco||'':it.tx;pilha(tx.split('\n').filter(x=>x.trim()).map(x=>({tx:caixaAlta(x.trim(),it),fonte:it.fonte,cor:it.cor,px:it.tam*10,folga:it.folga*10})))}
  return{T,w,h}}
const vazio=b=>!b.w||!b.h;
// o título automático deixa livre a coluna do canto ao lado (logo, edição, preço)
function largura(p,o,it){const lin=c=>Math.floor(c/3),lado=[0,0,0];for(const i of p.arte?.itens||[]){if(i===it||!i.on||i.pos||i.t==='subtitulo'||lin(i.canto)!==lin(it.canto)||i.canto===it.canto)continue;const b=monta(i,o);if(vazio(b))continue;const a=Math.abs(i.giro)*Math.PI/180,w=(b.w+(i.fundo&&!i.faixa?44:0))*Math.cos(a)+b.h*Math.sin(a);lado[i.canto%3]=Math.max(lado[i.canto%3],w+45)}
  const c=it.canto%3,t=W-2*M;return Math.max(500,c===1?t-2*Math.max(lado[0],lado[2]):t-lado[2-c])}
// preto ou branco conforme a imagem atrás; lum = brilho médio (0 a 255) do alto, do meio e do pé
function contrasta(arte,lum){arte.itens.forEach(i=>{if(i.fundo||i.cont)return;const c=lum[Math.floor(i.canto/3)]>140?'#141414':'#ffffff',troca=v=>v==='#141414'||v==='#ffffff'?c:v;i.cor=troca(i.cor);i.linhas.forEach(l=>{if(l.cor)l.cor=troca(l.cor)})});return arte}
// posição: no canto escolhido, um embaixo do outro; o que foi arrastado sai da pilha e fica onde está
// o subtítulo anda junto com o título (antes ou depois), com o mesmo giro e alinhamento, até ser arrastado
function posiciona(p,o){const I=p.arte?.itens||[],ti=I.find(i=>i.t==='titulo'&&i.on),rad=g=>g*Math.PI/180,cx=(w,h,g)=>{const a=Math.abs(rad(g));return[w*Math.cos(a)+h*Math.sin(a),w*Math.sin(a)+h*Math.cos(a)]};
  const lt=ti&&!ti.pos?largura(p,o,ti)*(1-.6*Math.abs(Math.sin(rad(ti.giro)))):undefined,junto=i=>i.t==='subtitulo'&&!i.pos&&!!ti;
  let l=I.filter(i=>i.on).map(it=>{const J=junto(it),b=monta(it,o,it.t==='titulo'||J?lt:undefined,J?ti.canto:it.canto),pad=it.fundo&&!it.faixa?22:0,w=b.w+2*pad,h=b.h+2*pad,giro=J?ti.giro:it.giro,[Wx,Hx]=cx(w,h,giro);return{it,b,pad,w,h,giro,W:Wx,H:Hx,J}}).filter(x=>!vazio(x.b));
  const T=l.find(x=>x.it===ti),S=T&&l.find(x=>x.J);let bl=null;
  if(S){const g=S.it.folga*10,w=Math.max(T.w,S.w),h=T.h+g+S.h,[Wx,Hx]=cx(w,h,ti.giro);bl={it:ti,W:Wx,H:Hx,w,h,g}}
  const pilha=l.filter(x=>x!==S||!bl).map(x=>x===T&&bl?bl:x);
  for(let c=0;c<9;c++){const g=pilha.filter(x=>x.it.canto===c&&!x.it.pos),tot=g.reduce((s,x)=>s+x.H,0)+40*Math.max(0,g.length-1);let y=c<3?M:c<6?(H-tot)/2:H-M-tot;g.forEach(x=>{x.cx=c%3===0?M+x.W/2:c%3===1?W/2:W-M-x.W/2;x.cy=y+x.H/2;y+=x.H+40})}
  l.forEach(x=>{if(x.it.pos)[x.cx,x.cy]=x.it.pos});
  if(bl){const a=rad(ti.giro),gira=(x,y)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)],col=ti.canto%3,lado=w=>col===0?-(bl.w-w)/2:col===2?(bl.w-w)/2:0,s=S.it.antes?-1:1;
    if(!ti.pos){const[x,y]=gira(lado(T.w),-s*(S.h+bl.g)/2);T.cx=bl.cx+x;T.cy=bl.cy+y}
    const[x,y]=gira(lado(S.w)-lado(T.w),s*(T.h/2+bl.g+S.h/2));S.cx=T.cx+x;S.cy=T.cy+y}
  return l}
function desenho(x){const{it,b,pad,w,h}=x,sk=it.incl?` skewX(${-it.incl})`:'',tr=`translate(${r1(x.cx)} ${r1(x.cy)}) rotate(${x.giro})${sk} translate(${r1(-w/2+pad)} ${r1(-h/2+pad)})`;
  const trecho=(t,cor,ct,cw)=>`<text x="${r1(t.x)}" y="${r1(t.y)}" font-family="'${t.fonte}'" font-weight="${peso(t.fonte)}" font-size="${r1(t.px)}" fill="${cor||t.cor}"${ct?` stroke="${ct}" stroke-width="${r1(cw)}" stroke-linejoin="round" paint-order="stroke"`:''}>${esc(t.tx)}</text>`;
  const fagulha=(cor,ct,cw)=>b.T.logo?`<g transform="scale(${b.T.logo/100})"><path d="M53 8L91 72H15Z" fill="${cor||it.cor}"${ct?` stroke="${ct}" stroke-width="${cw/(b.T.logo/100)}" stroke-linejoin="round" paint-order="stroke"`:''}/><path d="M43 94L9 36H77Z" fill="${cor||it.cor}"/></g>`:'';
  const cw=it.cont?it.contw*20:0;let s='';
  if(it.fundo&&!it.faixa)s+=`<rect x="${-pad}" y="${-pad}" width="${r1(w)}" height="${r1(h)}" fill="${it.fundo}"/>`;
  // sombra em bloco: cópias seguidas até a distância escolhida, como letra em relevo
  if(it.somb){const d=it.sombd*10,n=Math.max(1,Math.ceil(d/4));for(let i=n;i>0;i--)s+=`<g transform="translate(${r1(d*i/n)} ${r1(d*i/n)})">${b.T.map(t=>trecho(t,it.somb,cw?it.somb:'',cw)).join('')}${fagulha(it.somb,cw?it.somb:'',cw)}</g>`}
  if(cw)s+=b.T.map(t=>trecho(t,it.cont,it.cont,cw)).join('')+fagulha(it.cont,it.cont,cw);
  s+=b.T.map(t=>trecho(t)).join('')+fagulha();
  return`<g data-item="${it.id}" transform="${tr}">${s}</g>`}
function svg(p,o){const l=posiciona(p,o);
  // faixas primeiro, para nada ficar atrás delas; no alto e no pé vão até a borda do papel (e à sangria)
  return l.filter(x=>x.it.faixa&&x.it.fundo).map(x=>{const a=x.cy-x.H/2-45,b=x.cy+x.H/2+45,L=x.it.canto<3?-30:a,B=x.it.canto>5?H+30:b;return`<rect x="-30" y="${r1(L)}" width="${W+60}" height="${r1(B-L)}" fill="${x.it.fundo}"/>`}).join('')+l.map(desenho).join('')}
const prontas=p=>{const f=new Set(['Instrument Sans']);(p.arte?.itens||[]).forEach(i=>{f.add(i.fonte);i.linhas.forEach(l=>l.fonte&&f.add(l.fonte))});return Promise.all([...f].map(n=>document.fonts.load(`${peso(n)} 40px "${n}"`,'Aãç3'))).catch(()=>{})};
// ---- pontos de partida: composições prontas, tudo editável depois ----
const J=(t,o)=>[t,o];
const MODELOS={
recorte:['Recorte',[J('titulo',{canto:2,fonte:'Londrina Solid',cor:'#141414',folga:2.5}),J('subtitulo',{fonte:'Oswald',tam:6.5,cor:'#141414'}),J('edicao',{canto:0,fonte:'Anton',tam:8,fundo:'#e4452b'}),J('creditos',{canto:6,fonte:'Oswald',tam:7,lado:true}),J('preco',{canto:0,tam:5}),J('logo',{canto:8,tam:9})]],
classico:['Clássico',[J('logo',{canto:0,tam:13}),J('edicao',{canto:0,fonte:'Anton',tam:8,tx:'Nº '}),J('preco',{canto:0,fonte:'Anton',tam:5.5}),J('titulo',{canto:2,fonte:'Passion One',cor:'#ffd91f',cont:'#141414',contw:.8,somb:'#d9261c',sombd:2.6,incl:8,folga:3.5}),J('subtitulo',{fonte:'Bangers',tam:9,incl:4,folga:5}),J('creditos',{canto:8,fonte:'Bangers',tam:7})]],
pincel:['Pincel',[J('titulo',{canto:2,fonte:'Protest Revolution',cor:'#141414',folga:1.5}),J('subtitulo',{fonte:'Covered By Your Grace',tam:9,cor:'#141414'}),J('logo',{canto:0,tam:12}),J('edicao',{canto:0,tam:7}),J('preco',{canto:0,tam:4.5}),J('creditos',{canto:6,fonte:'Oswald',tam:6})]],
vertical:['Vertical',[J('titulo',{canto:1,fonte:'Rubik Dirt',cor:'#ffffff',folga:2.5}),J('subtitulo',{fonte:'Permanent Marker',tam:7}),J('creditos',{canto:6,fonte:'Permanent Marker',tam:7.5,giro:90,lado:true}),J('edicao',{canto:8,tam:7,tx:'#'}),J('preco',{canto:8,tam:4.5}),J('logo',{canto:8,tam:11})]],
escorrido:['Escorrido',[J('creditos',{canto:1,fonte:'Rubik Distressed',tam:5,cor:'#ff2f86',lado:true}),J('titulo',{canto:1,fonte:'Rubik Wet Paint',cor:'#ffffff',folga:2}),J('subtitulo',{fonte:'Rubik Distressed',tam:6}),J('logo',{canto:8,tam:11}),J('edicao',{canto:6,tam:6,tx:'Edição '}),J('preco',{canto:6,tam:5})]]};
function aplica(k,velha){const li=velha?.itens.find(i=>i.t==='titulo')?.linhas||[],novos=MODELOS[k][1].map(([t,o])=>item(t,{...o,...(t==='titulo'?{linhas:li.map(l=>({n:l.n}))}:{})}));return{itens:[...novos,...(velha?.itens.filter(i=>i.t==='texto')||[])]}}
// o que cada capa traz ligado ao ser criada
function padrao(k){const a=aplica('recorte');if(k==='capa')return a;a.itens.forEach(i=>i.on=k==='contra'&&(i.t==='logo'||i.t==='preco'));if(k==='contra')a.itens.forEach(i=>{if(i.t==='logo')i.canto=6;if(i.t==='preco')i.canto=8});return a}
return{FONTES,NOMES,MODELOS,item,linhas,palavras,quebra,enche,caixaAlta,equipe,posiciona,largura,contrasta,svg,prontas,aplica,padrao};
})();
