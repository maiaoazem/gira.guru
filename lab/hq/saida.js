// Saída da HQ: desenha cada página num canvas e monta o PDF (A5, com ou sem sangria de 3 mm).
// Não usa captura de tela: quadros, cortes e balões são desenhados com as mesmas medidas da página.
window.Saida=(()=>{
const LARG=148,ALT=210,SANGRIA=3;
const libs={},lib=s=>libs[s]||=new Promise((ok,erro)=>{const e=document.createElement('script');e.src='/lab/hq/vendor/'+s;e.onload=ok;e.onerror=()=>{delete libs[s];erro(new Error('Não consegui carregar o exportador. Tente de novo.'))};document.head.append(e)});
const caixa=f=>{if(typeof f[0]==='number')return f;const x=f.map(p=>p[0]),y=f.map(p=>p[1]),a=Math.min(...x),b=Math.min(...y);return[a,b,Math.max(...x)-a,Math.max(...y)-b]};
const pontos=f=>{if(typeof f[0]!=='number')return f;const[x,y,w,h]=f;return[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]};
// a imagem de um quadro que encosta na borda do papel vai 3 mm além dela: [esquerda, alto, direita, baixo]
const sobra=f=>{const[x,y,w,h]=caixa(f);return[x<=0?SANGRIA:0,y<=0?SANGRIA:0,x+w>=LARG?SANGRIA:0,y+h>=ALT?SANGRIA:0]};
// ---- balões: o SVG do motor, desenhado como vetor no canvas ----
const HERDA=['fill','stroke','stroke-width','stroke-linejoin','stroke-miterlimit','stroke-dasharray','font-family','font-size','font-weight','font-style'];
function svg(c,n,pai={}){
  if(n.nodeType!==1)return;const e={...pai};for(const k of HERDA){const v=n.getAttribute(k);if(v!=null)e[k]=v}
  c.save();for(const[,k,v]of(n.getAttribute('transform')||'').matchAll(/(translate|rotate|scale|skewX)\(([^)]*)\)/g)){const a=v.trim().split(/[\s,]+/).map(Number);if(k==='translate')c.translate(a[0],a[1]||0);else if(k==='rotate')c.rotate(a[0]*Math.PI/180);else if(k==='skewX')c.transform(1,0,Math.tan(a[0]*Math.PI/180),1,0,0);else c.scale(a[0],a[1]??a[0])}
  let p=null;const num=k=>+n.getAttribute(k)||0;
  if(n.tagName==='path')p=new Path2D(n.getAttribute('d'));
  else if(n.tagName==='ellipse'||n.tagName==='circle'){p=new Path2D();p.ellipse(num('cx'),num('cy'),num('rx')||num('r'),num('ry')||num('r'),0,0,Math.PI*2)}
  else if(n.tagName==='rect'){p=new Path2D();p.rect(num('x'),num('y'),num('width'),num('height'))}
  else if(n.tagName==='text'){c.font=`${e['font-style']||'normal'} ${e['font-weight']||400} ${e['font-size']||16}px ${e['font-family']||'sans-serif'}`;c.textBaseline='alphabetic';if(e.stroke&&e.stroke!=='none'){c.strokeStyle=e.stroke;c.lineWidth=+e['stroke-width']||1;c.lineJoin=e['stroke-linejoin']||'miter';c.setLineDash([]);c.strokeText(n.textContent,num('x'),num('y'))}c.fillStyle=e.fill||'#000';c.fillText(n.textContent,num('x'),num('y'))}
  if(p){if((e.fill||'#000')!=='none'){c.fillStyle=e.fill||'#000';c.fill(p)}
    if(e.stroke&&e.stroke!=='none'){c.strokeStyle=e.stroke;c.lineWidth=+e['stroke-width']||1;c.lineJoin=e['stroke-linejoin']||'miter';c.miterLimit=+e['stroke-miterlimit']||4;c.setLineDash((e['stroke-dasharray']||'').split(/[\s,]+/).map(Number).filter(x=>x>0));c.stroke(p)}}
  for(const f of n.children)svg(c,f,e);c.restore()}
// página de quadros. imgs[i] = imagem já aberta (ou null); esc = px por mm; san = sangria em mm
function quadros(p,{destaques=[],imgs,camadas,baloes,letreiro,esc,san}){
  const cv=document.createElement('canvas');cv.width=Math.round((LARG+2*san)*esc);cv.height=Math.round((ALT+2*san)*esc);const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);c.imageSmoothingQuality='high';c.scale(esc,esc);c.translate(san,san);
  const fora=(v,m)=>v<=0?-SANGRIA:v>=m?m+SANGRIA:v;
  const soltas=k=>{for(const[d,n,im]of destaques)if(n===k){c.save();c.translate(d.x+d.l/2,d.y+d.a/2);c.rotate((d.g||0)*Math.PI/180);if(d.e)c.scale(-1,1);c.drawImage(im,-d.l/2,-d.a/2,d.l,d.a);c.restore()}};soltas(0);let ordem=0;
  for(const i of camadas){const f=p.formas[i],b=caixa(f),s=sobra(f),P=pontos(f),im=imgs[i],fo=p.quadros[i].foco;
    c.save();const cam=new Path2D();P.forEach(([x,y],k)=>cam[k?'lineTo':'moveTo'](fora(x,LARG),fora(y,ALT)));cam.closePath();c.clip(cam);c.fillStyle='#fff';c.fill(cam);
    if(im){const X=b[0]-s[0],Y=b[1]-s[1],W=b[2]+s[0]+s[2],H=b[3]+s[1]+s[3],e=Math.max(W/im.width,H/im.height)*fo.z,w=im.width*e,h=im.height*e;c.drawImage(im,X+(W-w)*fo.x/100,Y+(H-h)*fo.y/100,w,h)}
    // o traço some onde o quadro encosta na borda do papel
    c.strokeStyle='#141414';c.lineWidth=1.2;c.lineCap='square';c.beginPath();P.forEach((a,k)=>{const d=P[(k+1)%P.length],borda=(j,m)=>a[j]<=0&&d[j]<=0||a[j]>=m&&d[j]>=m;if(borda(0,LARG)||borda(1,ALT))return;c.moveTo(fora(a[0],LARG),fora(a[1],ALT));c.lineTo(fora(d[0],LARG),fora(d[1],ALT))});c.stroke();c.restore();soltas(++ordem)}
  if(baloes){c.save();c.scale(.1,.1);for(const g of baloes.children)svg(c,g);c.restore()}
  if(letreiro){c.save();c.scale(.1,.1);for(const g of letreiro.children)svg(c,g);c.restore()}
  return cv}
// ---- página especial: HTML livre, sem scripts, capturado num iframe isolado ----
function limpa(html){const d=new DOMParser().parseFromString(html,'text/html');d.querySelectorAll('script,iframe,object,embed,noscript,base,frame,frameset,meta[http-equiv]').forEach(n=>n.remove());
  d.querySelectorAll('*').forEach(n=>[...n.attributes].forEach(a=>{const k=a.name.toLowerCase();if(k.startsWith('on')||k==='srcdoc'||/^(href|src|xlink:href|action|formaction)$/.test(k)&&/^\s*javascript:/i.test(a.value))n.removeAttribute(a.name)}));
  d.querySelectorAll('img[src]').forEach(n=>{try{const u=new URL(n.getAttribute('src'),location.href);if(/^https?:$/.test(u.protocol)&&u.origin!==location.origin){n.removeAttribute('srcset');n.setAttribute('src',location.origin+'/api/imagem?url='+encodeURIComponent(u.href))}}catch(e){}});
  return'<!DOCTYPE html>\n'+d.documentElement.outerHTML}
async function fontes(d){const r=[];const ve=s=>{let l;try{l=s.cssRules}catch(e){return}for(const x of l){if(x.type===CSSRule.IMPORT_RULE&&x.styleSheet)ve(x.styleSheet);else if(x.type===CSSRule.FONT_FACE_RULE)r.push([x.style,s.href||d.baseURI])}};[...d.styleSheets].forEach(ve);
  await Promise.all(r.map(async([s,base])=>{try{const src=s.getPropertyValue('src').replace(/url\((["']?)([^"')]+)\1\)/g,(m,q,u)=>`url("${new URL(u,base).href}")`),f=new FontFace(s.getPropertyValue('font-family').replace(/^["'\s]+|["'\s]+$/g,''),src,{weight:s.getPropertyValue('font-weight')||'normal',style:s.getPropertyValue('font-style')||'normal'});await f.load();document.fonts.add(f)}catch(e){}}))}
async function especial(html,{esc,san}){if(!html.trim()){const v=document.createElement('canvas');v.width=Math.round((LARG+2*san)*esc);v.height=Math.round((ALT+2*san)*esc);const c=v.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,v.width,v.height);return v}await lib('html2canvas.min.js');const f=document.createElement('iframe');f.setAttribute('sandbox','allow-same-origin');f.style.cssText='position:fixed;left:-30000px;top:0;width:1480px;height:2100px;border:0';
  try{await new Promise(ok=>{f.onload=ok;f.srcdoc=limpa(html);document.body.append(f)});const d=f.contentDocument;d.head.insertAdjacentHTML('beforeend','<style>*,*::before,*::after{animation:none!important;transition:none!important}</style>');
    const prazo=ms=>new Promise(r=>setTimeout(r,ms));await Promise.race([d.fonts.ready,prazo(4000)]);await Promise.all([...d.images].map(i=>i.complete?0:Promise.race([new Promise(r=>i.onload=i.onerror=r),prazo(12000)])));await fontes(d);
    const e=esc/10,q=await html2canvas(d.documentElement,{width:1480,height:2100,windowWidth:1480,windowHeight:2100,scale:e,useCORS:true,backgroundColor:'#ffffff',logging:false});if(!san)return q;
    // sangria: a própria página, um pouco maior, por baixo, continua as cores até a borda de corte
    const cv=document.createElement('canvas');cv.width=Math.round((LARG+2*san)*esc);cv.height=Math.round((ALT+2*san)*esc);const c=cv.getContext('2d');c.drawImage(q,0,0,cv.width,cv.height);c.drawImage(q,san*esc,san*esc,LARG*esc,ALT*esc);return cv
  }finally{f.remove()}}
const jpeg=cv=>new Promise((ok,erro)=>cv.toBlob(async b=>b?ok(new Uint8Array(await b.arrayBuffer())):erro(new Error('Faltou memória para montar esta página.')),'image/jpeg',.93));
// paginas = funções que devolvem o canvas de cada página, uma por vez, para não encher a memória
async function pdf(paginas,{san,titulo,autoria,passo,guarda}){await lib('jspdf.umd.min.js');const W=LARG+2*san,H=ALT+2*san,K=72/25.4,doc=new window.jspdf.jsPDF({unit:'mm',format:[W,H],orientation:'portrait'});doc.setProperties({title:titulo,author:autoria||'',creator:'Criador de HQ · gira.guru'});
  for(let i=0;i<paginas.length;i++){passo(i);await new Promise(r=>setTimeout(r));if(i)doc.addPage([W,H],'portrait');const cv=await paginas[i](),b=await jpeg(cv);if(guarda)await guarda(i,cv,b.slice());cv.width=cv.height=0;doc.addImage(b,'JPEG',0,0,W,H,'p'+i,'NONE');
    if(san)doc.getPageInfo(i+1).pageContext.trimBox={bottomLeftX:san*K,bottomLeftY:san*K,topRightX:(W-san)*K,topRightY:(H-san)*K}}
  return doc.output('blob')}
return{svg,SANGRIA,sobra,quadros,especial,pdf};
})();
