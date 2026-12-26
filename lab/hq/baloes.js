// Balões da HQ: desenho em SVG. Medidas em décimos de milímetro, relativas ao quadro.
// O TIPO define a forma; a PERSONAGEM define cor e fonte. Balão emendado aponta para o anterior em "pai".
window.Baloes=(()=>{
const PT=3.528;
const FONTES=[
['Comic Neue','comic-neue','Fala',700,[[700,'normal'],[700,'italic']]],
['Comic Relief','comic-relief','Fala',400,[[400,'normal'],[700,'normal']]],
['Shantell Sans','shantell-sans','Fala à mão',500,[[500,'normal'],[800,'normal']]],
['Patrick Hand','patrick-hand','Fala delicada',400,[[400,'normal']]],
['Kalam','kalam','Carta, diário',400,[[400,'normal'],[700,'normal']]],
['Walter Turncoat','walter-turncoat','Fala irregular',400,[[400,'normal']]],
['Bangers','bangers','Grito',400,[[400,'normal']]],
['Luckiest Guy','luckiest-guy','Grito, impacto',400,[[400,'normal']]],
['Permanent Marker','permanent-marker','Raiva, pincel',400,[[400,'normal']]],
['Creepster','creepster','Terror',400,[[400,'normal']]],
['Share Tech Mono','share-tech-mono','Máquina, rádio',400,[[400,'normal']]],
['Special Elite','special-elite','Narração datilografada',400,[[400,'normal']]]];
const peso=f=>(FONTES.find(x=>x[0]===f)||[0,0,0,400])[3];
const css=document.createElement('style');
css.textContent=FONTES.map(f=>f[4].map(([w,s])=>`@font-face{font-family:"${f[0]}";font-weight:${w};font-style:${s};src:url(/lab/hq/fonts/${f[1]}-${w}-${s}.woff2) format("woff2")}`).join('')).join('');
document.head.append(css);
const TIPOS={
fala:{n:'Fala',ex:'Aa',s:0,tw:3},
sussurro:{n:'Sussurro',ex:'psst',s:0,dash:'11 9',tw:2.5,pt:7,baixa:1},
grito:{n:'Grito',ex:'EI!',s:55,tw:5,pt:13,f:'Bangers'},
impacto:{n:'Impacto',ex:'NÃO!',s:100,tw:3,pt:16,f:'Luckiest Guy',inv:1,rabo:'nenhum'},
pensamento:{n:'Pensamento',ex:'hm…',s:0,onda:'nuvem',tw:3,rabo:'bolhas'},
maquina:{n:'Máquina',ex:'01',s:0,base:'corte',tw:3,rabo:'raio',f:'Share Tech Mono'},
medo:{n:'Medo',ex:'q-quê',s:0,onda:'tremido',tw:2.5,pt:8},
canto:{n:'Canto',ex:'lá lá',s:-70,tw:3,notas:1},
especial:{n:'Revelação',ex:'ah.',s:0,onda:'raios',tw:0,pt:11,rabo:'nenhum'},
narracao:{n:'Narração',ex:'Antes',s:0,base:'caixa',tw:2.5,rabo:'nenhum'}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rnd=(z,i)=>{const v=Math.sin(z*127.1+i*311.7)*43758.5453;return v-Math.floor(v)};
const escuro=h=>{const n=parseInt(h.slice(1),16);return (n>>16)*.299+(n>>8&255)*.587+(n&255)*.114<120};
// lista de balões do quadro, voz de cada personagem e caixa-alta: trocados a cada desenho
let S={b:[],cx:1,voz:()=>({cor:'#ffffff',f:'Comic Neue'})};
const voz=q=>{const v=S.voz(q)||{};return{cor:/^#[0-9a-f]{6}$/i.test(v.cor)?v.cor:'#ffffff',f:FONTES.some(x=>x[0]===v.f)?v.f:'Comic Neue'}};
const raizDe=b=>{while(b.pai){const p=S.b.find(x=>x.id===b.pai);if(!p)break;b=p}return b};
const corrente=b=>{const M=[raizDe(b)];for(let i=0;i<M.length;i++)S.b.forEach(x=>{if(x.pai===M[i].id)M.push(x)});return M};
const cv=document.createElement('canvas').getContext('2d');

function linhas(b,T,fam,cx){
  const pt=b.pt*PT,med=(w,e)=>{cv.font=`${e?'italic 700':peso(fam)} ${pt}px "${fam}"`;return cv.measureText(w).width};
  const esp=med('n n',0)-med('nn',0),L=[];
  (b.tx||' ').split('\n').forEach(par=>{
    let e=0,cur=[],w=0;const pal=par.split(/\s+/).filter(Boolean).map(p=>{const ini=p.startsWith('*');if(ini)e=1;const c=p.replace(/\*/g,'');const o={t:cx?c.toUpperCase():c,e};if(p.lastIndexOf('*')>0||(ini&&p.length>1&&p.slice(1).includes('*')))e=0;o.w=med(o.t,o.e);return o});
    const ls=[];pal.forEach(o=>{if(cur.length&&w+esp+o.w>b.l){ls.push(cur);cur=[];w=0}w+=(cur.length?esp:0)+o.w;cur.push(o)});
    ls.push(cur);
    const u=ls[ls.length-1],a=ls[ls.length-2];if(a&&u.length===1&&a.length>2)u.unshift(a.pop());
    ls.forEach(l=>L.push({l,w:l.reduce((s,o)=>s+o.w,0)+esp*Math.max(0,l.length-1)}));
  });
  return{L,pt,lh:pt*1.08,esp};
}
function corpo(b){
  const T=TIPOS[b.t],v=voz(b.q),fam=FONTES.some(x=>x[0]===b.f)?b.f:T.f||v.f,cx=S.cx&&!T.baixa,t=linhas(b,T,fam,cx);
  const tw=Math.max(30,...t.L.map(l=>l.w)),th=t.L.length*t.lh,ret=T.base==='caixa'||T.base==='corte',N=2.5;
  let a,h;
  if(ret){a=tw/2+t.pt*.55;h=th/2+t.pt*.4}
  else{let k=0;t.L.forEach((l,i)=>{const y=Math.max(Math.abs(i*t.lh-th/2),Math.abs((i+1)*t.lh-th/2));k=Math.max(k,((l.w/tw)**N+(y/(th/2))**N)**(1/N))});a=tw/2*k+t.pt*.5;h=th/2*k+t.pt*.4}
  let P=[];
  if(ret){const c=T.base==='corte'?Math.min(20,h*.5):0,V=[[-a+c,-h],[a-c,-h],[a,-h+c],[a,h-c],[a-c,h],[-a+c,h],[-a,h-c],[-a,-h+c]];
    V.forEach((p,i)=>{const q=V[(i+1)%8],d=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/6));for(let j=0;j<d;j++)P.push([p[0]+(q[0]-p[0])*j/d,p[1]+(q[1]-p[1])*j/d])})}
  else for(let i=0;i<400;i++){const r=i/400*2*Math.PI,c=Math.cos(r),s=Math.sin(r);P.push([a*Math.sign(c)*Math.abs(c)**(2/N),h*Math.sign(s)*Math.abs(s)**(2/N)])}
  const D=[0];P.forEach((p,i)=>{const q=P[(i+1)%P.length];D.push(D[i]+Math.hypot(q[0]-p[0],q[1]-p[1]))});
  const per=D[D.length-1];
  const em=(u,d)=>{u=((u%1)+1)%1*per;let i=0,j=D.length-1;while(j-i>1){const m=i+j>>1;D[m]<=u?i=m:j=m}
    const p=P[i],q=P[(i+1)%P.length],f=(u-D[i])/(D[i+1]-D[i]||1),x=p[0]+(q[0]-p[0])*f,y=p[1]+(q[1]-p[1])*f;
    let nx=ret?q[1]-p[1]:x/a/a,ny=ret?p[0]-q[0]:y/h/h;const m=Math.hypot(nx,ny)||1;return[x+nx/m*d,y+ny/m*d]};
  const s=b.s/100,O=[];
  if(s>.02){const M=Math.max(9,Math.round(per/(T.inv?46:58)));for(let i=0;i<M;i++){O.push(em(i/M,2));O.push(em((i+.5+(rnd(b.z,i)-.5)*.45)/M,2+s*(22+rnd(b.z,i+50)*(T.inv?74:46))))}}
  else{const K=Math.max(6,Math.round(per/72)),W=Math.max(5,Math.round(per/115)),n=T.onda==='tremido'?Math.round(per/11):300;
    for(let i=0;i<n;i++){const u=i/n;let d=0;if(T.onda==='nuvem')d=Math.abs(Math.sin(Math.PI*K*u))**.75*20;if(T.onda==='tremido')d=rnd(b.z,i)*7;
      if(s<0)d+=-s*(10+10*Math.sin(2*Math.PI*W*u+b.z)+7*Math.sin(2*Math.PI*(W-2)*u));O.push(em(u,d))}}
  let raios='';
  if(T.onda==='raios'){const M=Math.round(per/7);for(let i=0;i<M;i++){const p=em(i/M,8+rnd(b.z,i)*10),q=em(i/M,34+rnd(b.z,i+99)*46);raios+=`M${p.map(r1)}L${q.map(r1)}`}}
  return{O,raios,t,th,a,h,fam,cx,em,T,v};
}
const r1=n=>Math.round(n*10)/10;
const cam=O=>'M'+O.map(p=>p.map(r1).join()).join('L')+'Z';
const pontaDe=b=>b.tip;
function braco(b,c){
  const C=[b.x,b.y];let T=b.pai?null:pontaDe(b);const pai=b.pai&&S.b.find(x=>x.id===b.pai);if(pai)T=[pai.x,pai.y];
  const d=[T[0]-C[0],T[1]-C[1]],K=[C[0]+d[0]*b.k[0]-d[1]*b.k[1],C[1]+d[1]*b.k[0]+d[0]*b.k[1]];
  const g=Math.hypot((K[0]-C[0])/c.a,(K[1]-C[1])/c.h)||1,f=Math.min(1,.72/g),I=[C[0]+(K[0]-C[0])*f,C[1]+(K[1]-C[1])*f];
  const Q=t=>[0,1].map(i=>(1-t)**2*I[i]+2*t*(1-t)*K[i]+t*t*T[i]);
  return{I,K,T,Q,pai};
}
function rabo(b,c){
  const tipo=b.pai?'liga':c.T.rabo||'braco';if(tipo==='nenhum')return{els:[]};
  const g=braco(b,c),N=36,A=[],B=[];
  if(tipo==='bolhas'){const fora=t=>{const p=g.Q(t);return Math.hypot((p[0]-b.x)/(c.a+26),(p[1]-b.y)/(c.h+26))>1};let t0=0;while(t0<.8&&!fora(t0))t0+=.02;
    return{g,els:[.08,.48,.88].map((u,i)=>{const p=g.Q(t0+(1-t0)*u),r=b.w*[.42,.28,.16][i];return`<ellipse cx="${r1(p[0])}" cy="${r1(p[1])}" rx="${r1(r*1.2)}" ry="${r1(r)}"/>`})}}
  const fim=tipo==='liga'?1:(1-b.p/100)*.55;
  for(let i=0;i<=N;i++){const t=i/N,p=g.Q(t),q=g.Q(Math.min(1,t+.01)),o=g.Q(Math.max(0,t-.01));let nx=-(q[1]-o[1]),ny=q[0]-o[0];const m=Math.hypot(nx,ny)||1;nx/=m;ny/=m;
    let w=b.w/2*(tipo==='liga'?.7:(1-t)**.85*(1-fim)+fim),z=0;if(tipo==='raio')z=t<.45?t/.45:t<.62?1-(t-.45)/.17*2:-1+(t-.62)/.38;z*=b.w*.55;
    A.push([p[0]+nx*(w+z),p[1]+ny*(w+z)]);B.unshift([p[0]+nx*(z-w),p[1]+ny*(z-w)]);
    if(i===N&&fim>.02&&tipo!=='liga'){const an=Math.atan2(-ny,-nx),r=w;for(let j=1;j<10;j++){const h=Math.PI*j/10,dx=q[0]-o[0],dy=q[1]-o[1],M=Math.hypot(dx,dy)||1;A.push([p[0]+nx*r*Math.cos(h)+dx/M*r*Math.sin(h),p[1]+ny*r*Math.cos(h)+dy/M*r*Math.sin(h)])}}}
  return{g,els:[`<path d="${cam(A.concat(B))}"/>`]};
}
function grupo(raiz){
  const M=corrente(raiz);
  const R=M.map(b=>{const c=corpo(b);return{b,c,r:rabo(b,c)}});let a='',f='',t='';
  R.forEach(({b,c,r})=>{const T=c.T,cor=T.inv?'#171614':c.v.cor,ink=escuro(cor)?'#ffffff':'#171614',tr=escuro(cor)&&!T.inv?'#ffffff':'#171614';
    const id=` data-balao="${b.id}" data-ordem="${S.b.indexOf(b)+1}"${b.pai?` data-emenda="${b.pai}"`:''}`;
    const corpoP=`<path transform="translate(${r1(b.x)} ${r1(b.y)})" d="${cam(c.O)}"/>`;
    if(T.tw)a+=`<g${id} fill="none" stroke="${tr}" stroke-width="${T.tw*2}" stroke-linejoin="${b.s>2?'miter':'round'}" stroke-miterlimit="6"${T.dash?` stroke-dasharray="${T.dash}"`:''}>${corpoP}${r.els.join('')}</g>`;
    if(c.raios)a+=`<g${id}><path transform="translate(${r1(b.x)} ${r1(b.y)})" d="${c.raios}" stroke="#171614" stroke-width="2" fill="none"/></g>`;
    f+=`<g${id}><g class="mv" data-m="${b.id}" fill="${cor}">${corpoP}${r.els.join('')}</g></g>`;
    const y0=b.y-c.th/2+c.t.lh*.5+c.t.pt*(c.cx?.36:.3);
    t+=`<g${id} pointer-events="none" fill="${ink}" font-family="'${c.fam}'" font-weight="${peso(c.fam)}" font-size="${r1(c.t.pt)}">`+c.t.L.map((l,i)=>{let x=b.x-l.w/2;return l.l.map(o=>{const s=`<text x="${r1(x)}" y="${r1(y0+i*c.t.lh)}"${o.e?' font-style="italic" font-weight="700"':''}>${esc(o.t)}</text>`;x+=o.w+c.t.esp;return s}).join('')}).join('')+'</g>';
    if(T.notas)t+=[[-1,-.9,-14],[1,-.75,12]].map(([i,j,g],n)=>{const x=b.x+i*(c.a+22),y=b.y+j*c.h;return`<g transform="translate(${r1(x)} ${r1(y)}) rotate(${g})" fill="#171614" stroke="#171614" stroke-width="4" pointer-events="none"><ellipse cx="0" cy="0" rx="9" ry="7"/><path d="M8 0V-34L${n?24:20} -26" fill="none"/></g>`}).join('')});
  return{svg:`<g data-tipo="balao" data-fala="${esc(raiz.t)}" data-personagem="${esc(raiz.q)}">${a}${f}${t}</g>`,R};
}

const usa=(b,v,cx)=>{S={b,cx,voz:v}};
const quadro=()=>S.b.filter(b=>!b.pai).sort((a,b)=>(a.z||0)-(b.z||0)).map(b=>grupo(b));
const prontas=Promise.all(FONTES.flatMap(f=>f[4].map(([w,s])=>document.fonts.load(`${s} ${w} 20px "${f[0]}"`,'aã')))).catch(()=>{});
return{TIPOS,FONTES,usa,quadro,corpo,corrente,raizDe,prontas};
})();
