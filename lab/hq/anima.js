// Animador de HQ: motor. Desenha um instante t da animação de uma página num canvas, em 16:9 (h) e 9:16 (v).
// Tudo sai da "fonte" (cópia da página fechada), em décimos de mm da página; cada montagem só muda o mapa página → tela.
window.Anima=(()=>{
const FMT={h:[1920,1080],v:[1080,1920]},PT=3.5278;
const MONT=[['um','Um por vez','Cada quadro entra, fala e sai.'],['fileira','Fileira','Os quadros ficam: lado a lado no 16:9, empilhados no 9:16.'],['cheio','Quadro a quadro','Cada quadro toma a tela inteira.'],['viva','Página viva','A página inteira, com a câmera passeando pelos quadros.']];
const CHAO=[['papel','Papel'],['preto','Preto'],['desfoque','Imagem desfocada']];
const FUN=[['deriva','Deriva','Passeio lateral'],['subida','Subida','Passeio vertical'],['mergulho','Mergulho','Aproxima sem parar'],['respiro','Respiro','Vai e volta, bem leve'],['parado','Parado','Sem movimento']];
const ENT=[['surge','Surge','Aparece aos poucos'],['desliza','Desliza','Entra de um lado'],['carimbo','Carimbo','Cai na tela com força'],['abre','Abre','Descobre de um lado'],['corte','Corte','Aparece de uma vez']];
const SAI=[['some','Some','Desaparece aos poucos'],['desliza','Desliza','Sai para um lado'],['recua','Recua','Diminui e some'],['fecha','Fecha','Cobre para um lado'],['corte','Corte','Some de uma vez']];
const MOV=[['aproxima','Aproxima','Chega perto devagar'],['afasta','Afasta','Abre a cena devagar'],['passeia','Passeia','Anda de um lado a outro'],['camadas','Camadas','Destaque e fundo em velocidades diferentes'],['treme','Treme','Câmera na mão'],['parado','Parado','Sem movimento']];
const BAL=[['auto','Pelo tipo','Cada tipo de balão com o seu'],['pipoca','Pipoca','Salta na tela'],['escreve','Escreve','O texto vai aparecendo'],['sussurro','Sussurro','Aparece bem devagar'],['grito','Grito','Entra grande e treme'],['corte','Corte','Aparece de uma vez']];
const TRA=[['corte','Corte','Troca seca'],['dissolve','Dissolve','Um quadro vira o outro'],['empurra','Empurra','O novo empurra o velho'],['vira','Vira a página','O velho dobra e revela o novo'],['tinta','Tinta','Manchas cobrem a tela'],['clarao','Clarão','Um flash branco entre os dois']];
const DIR=[['','Automática'],['esq','Da esquerda'],['dir','Da direita'],['cima','De cima'],['baixo','De baixo']];
const CLIMA=[['calmo','Calmo','Tudo devagar e suave',{fun:{e:'deriva',f:.7},ent:{e:'surge',t:.9},sai:{e:'some',t:.6},mov:{e:'aproxima',f:.6},bal:{e:'sussurro'},tra:{e:'dissolve',t:1}}],['tenso','Tenso','Câmera na mão, cortes secos',{fun:{e:'mergulho',f:1},ent:{e:'corte'},sai:{e:'corte'},mov:{e:'treme',f:.7},bal:{e:'auto'},tra:{e:'tinta',t:.6}}],['acao','Ação','Rápido e forte',{fun:{e:'deriva',f:1.6},ent:{e:'carimbo',t:.3},sai:{e:'desliza',t:.2},mov:{e:'passeia',f:1.3},bal:{e:'pipoca'},tra:{e:'empurra',t:.3}}]];
const PADRAO={montagem:'um',chao:'papel',fun:{e:'deriva'},ent:{e:'surge'},sai:{e:'some'},mov:{e:'aproxima'},bal:{e:'auto'},tra:{e:'dissolve'}};
const TEMPO={ent:.5,sai:.3,tra:.6,bal:.35};
const lim=(v,a,b)=>Math.min(b,Math.max(a,v)),sai3=x=>1-(1-x)**3,vaiv=x=>x<.5?4*x**3:1-(-2*x+2)**3/2,volta=x=>1+2.2*(x-1)**3+1.2*(x-1)**2;
// efeito que vale num passo: o do passo, senão o da página toda, senão o padrão
const ef=(an,p,k)=>{const a=p?.[k]?.e?p[k]:{},b=an[k]?.e?an[k]:{},e=a.e?a:b.e?b:PADRAO[k]||{e:''};return{e:e.e,t:e.t??TEMPO[k]??.5,f:e.f??1,d:e.d||''}};
const mont=an=>an.montagem||PADRAO.montagem;
// ---- leitura da página ----
const caixas=fo=>fo.pagina.formas.map(f=>caixaDe(f).map(n=>n*10));
function fundoDe(fo){const c=caixas(fo),q=fo.pagina.quadros;if(q.length<2)return'';const i=(fo.pagina.camadas?.length?fo.pagina.camadas:q.map((_,i)=>i))[0],b=c[i];return b[2]*b[3]>=1480*2100*.9?q[i].id:''}
function donoDe(fo,d,fundo){const c=caixas(fo);let m=null;fo.pagina.quadros.forEach((q,i)=>{if(q.id===fundo)return;const[x,y,w,h]=c[i],X=Math.max(0,Math.min(x+w,(d.x+d.l)*10)-Math.max(x,d.x*10)),Y=Math.max(0,Math.min(y+h,(d.y+d.a)*10)-Math.max(y,d.y*10));if(!m||X*Y>m[0])m=[X*Y,q.id]});return m&&m[0]>0?m[1]:fundo||m?.[1]}
const novoId=()=>nid();
// passos automáticos: um por quadro, na ordem de leitura; o fundo abre a página sozinho
// quadro onde a fala acontece, pelo lugar do balão na página; o cadastro só decide quando o lugar concorda
function donoFala(fo,b,q,fundo){const cx=caixas(fo),Q=fo.pagina.quadros,cam=fo.pagina.camadas?.length?fo.pagina.camadas:Q.map((_,i)=>i),o=cx[Q.indexOf(q)],em=(x,y)=>{for(let k=cam.length-1;k>=0;k--){const c=cx[cam[k]];if(x>=c[0]&&x<=c[0]+c[2]&&y>=c[1]&&y<=c[1]+c[3])return Q[cam[k]].id}return''},centro=em(o[0]+b.x,o[1]+b.y);
  const pai=b.pai&&q.baloes.find(z=>z.id===b.pai);if(pai){const r=donoFala(fo,pai,q,fundo);return centro&&centro!==fundo&&q.id===fundo?centro:r}
  const ponta=Baloes.tipoRabo(b)==='nenhum'?'':em(o[0]+b.tip[0],o[1]+b.tip[1]);if(q.id!==fundo&&(centro===q.id||ponta===q.id))return q.id;
  return ponta&&ponta!==fundo?ponta:centro&&centro!==fundo?centro:ponta||centro||q.id}
function falasPor(fo,fundo){const cx=caixas(fo),m=new Map(fo.pagina.quadros.map(q=>[q.id,[]])),fora=new Map();fo.pagina.quadros.forEach((q,i)=>(q.baloes||[]).forEach(b=>{const d=donoFala(fo,b,q,fundo);if(d===q.id)m.get(d).push(b.id);else fora.set(d,[...(fora.get(d)||[]),[cx[i][1]+b.y,cx[i][0]+b.x,b.id]])}));
  // as que vêm de outro quadro entram na ordem de leitura: de cima para baixo, da esquerda para a direita
  fora.forEach((l,d)=>m.get(d).push(...l.sort((a,b)=>Math.abs(a[0]-b[0])>60?a[0]-b[0]:a[1]-b[1]).map(x=>x[2])));return m}
function passosDe(fo,fundo){const fp=falasPor(fo,fundo),ds=fo.pagina.destaques||[],q=[...fo.pagina.quadros].sort((a,b)=>(b.id===fundo)-(a.id===fundo));return q.map(q=>({id:novoId(),qs:[q.id],bs:fp.get(q.id),ds:ds.filter(d=>donoDe(fo,d,fundo)===q.id).map(d=>d.id),on:true}))}
// depois de trazer a página de novo: mantém os passos do que ainda existe e acrescenta o que é novo
function casa(an){const fo=an.fonte,qs=new Map(fo.pagina.quadros.map(q=>[q.id,q])),ds=new Set((fo.pagina.destaques||[]).map(d=>d.id)),bs=new Map(fo.pagina.quadros.flatMap(q=>(q.baloes||[]).map(b=>[b.id,q.id])));if(!qs.has(an.fundo))an.fundo=an.passos.length?'':fundoDe(fo);
  if(!an.passos.length){an.passos=passosDe(fo,an.fundo);return an}
  an.passos=an.passos.map(p=>({...p,qs:p.qs.filter(i=>qs.has(i)),bs:p.bs.filter(i=>bs.has(i)),ds:p.ds.filter(i=>ds.has(i))})).filter(p=>p.qs.length);
  const ja=new Set(an.passos.flatMap(p=>p.qs));for(const p of passosDe(fo,an.fundo)){if(!ja.has(p.qs[0])){an.passos.push(p);continue}const dono=an.passos.find(x=>x.qs.includes(p.qs[0])),tem=k=>new Set(an.passos.flatMap(x=>x[k]));for(const k of['bs','ds']){const t=tem(k),n=p[k].filter(i=>!t.has(i));if(n.length){dono[k].push(...n);delete dono.bt}}}
  return an}
const balao=(an,id)=>{for(const q of an.fonte.pagina.quadros){const b=(q.baloes||[]).find(b=>b.id===id);if(b)return[b,q]}return null};
// quadro de uma fala dentro de um passo
function lar(an,p,id){if(p.qs.length===1)return p.qs[0];const a=balao(an,id);if(!a)return p.qs[0];const d=donoFala(an.fonte,a[0],a[1],an.fundo);return p.qs.includes(d)?d:p.qs.includes(a[1].id)?a[1].id:p.qs[0]}
// ---- lista única de falas: a ordem dela manda nos passos ----
const itens=an=>an.passos.flatMap(p=>p.bs.length?p.bs.map(b=>({b,q:lar(an,p,b),p})):[{p}]);
// refaz os passos a partir da lista: falas seguidas do mesmo quadro ficam juntas; quando o quadro muda, muda o passo (e um quadro pode voltar)
function remonta(an,l){const velhos=an.passos,novos=[],usados=new Set();
  for(const it of l){if(!it.b){if(!usados.has(it.p.id)){usados.add(it.p.id);novos.push({...it.p,bs:[]})}continue}
    const multi=it.p.qs.length>1&&it.p.qs.includes(it.q),qs=multi?it.p.qs:[it.q],u=novos.at(-1);if(u&&u.bs.length&&u.qs.join()===qs.join()&&u.on===it.p.on){if(!u.bs.includes(it.b))u.bs.push(it.b);continue}
    const base=[it.p,...velhos].find(p=>p.qs.join()===qs.join()&&!usados.has(p.id))||[it.p,...velhos].find(p=>p.qs.join()===qs.join());
    if(base&&!usados.has(base.id)){usados.add(base.id);novos.push({...base,on:it.p.on,bs:[it.b]})}else{const n={...structuredClone(base||{}),id:novoId(),qs:[...qs],ds:[],bs:[it.b],on:it.p.on};delete n.dur;novos.push(n)}}
  // quadro que ficou sem fala continua na página, no lugar dele
  velhos.forEach((p,i)=>{if(usados.has(p.id)||p.qs.every(q=>novos.some(n=>n.qs.includes(q))))return;novos.splice(Math.min(i,novos.length),0,{...p,bs:[]})});
  const tem=new Set(novos.flatMap(p=>p.ds));velhos.flatMap(p=>p.ds.map(d=>[d,p])).forEach(([d,p])=>{if(tem.has(d))return;tem.add(d);(novos.find(n=>n.qs.some(q=>p.qs.includes(q)))||novos[0])?.ds.push(d)});
  novos.forEach(p=>{delete p.ini;delete p.bt});an.passos=novos}
// sobe ou desce uma fala na lista, passando pela fala vizinha
function moveFala(an,id,dir){const l=itens(an),i=l.findIndex(x=>x.b===id);let j=i+dir;while(l[j]&&!l[j].b)j+=dir;if(i<0||!l[j])return;const[x]=l.splice(i,1);l.splice(j,0,x);remonta(an,l)}
// muda o quadro de uma fala: ela vai para onde esse quadro já aparece; se ele não aparece, entra ali mesmo
function trocaQuadro(an,id,q){const l=itens(an),i=l.findIndex(x=>x.b===id);if(i<0||l[i].q===q)return;const[x]=l.splice(i,1);let j=l.findIndex(y=>y.b&&y.q===q);if(j>=0){while(l[j+1]?.b&&l[j+1].q===q)j++;l.splice(j+1,0,{b:id,q,p:l[j].p})}else{j=l.findIndex(y=>!y.b&&y.p.qs.includes(q));if(j>=0)l.splice(j,1,{b:id,q,p:l[j].p});else l.splice(i,0,{b:id,q,p:{...x.p,qs:[q]}})}remonta(an,l)}
// cada fala no quadro onde o balão está na página; mantém efeitos, tempos e a ordem dos quadros
function distribui(an){const lugar=q=>{const i=an.passos.findIndex(p=>p.qs.includes(q));return i<0?999:i},tira=new Set(itens(an).filter(x=>x.b).map(x=>x.b)),usados=new Set();an.passos=passosDe(an.fonte,an.fundo).sort((a,b)=>lugar(a.qs[0])-lugar(b.qs[0])).map(n=>{const v=an.passos.find(p=>p.qs.length===1&&p.qs[0]===n.qs[0]&&!usados.has(p.id));if(!v)return n;usados.add(v.id);const r={...v,bs:n.bs,ds:n.ds};delete r.ini;delete r.bt;return r});return tira}
const foraDoLugar=an=>{const m=falasPor(an.fonte,an.fundo);return itens(an).filter(x=>x.b&&!m.get(x.q)?.includes(x.b)).length};
const palavras=t=>Baloes.limpo(t||'').split(/\s+/).filter(Boolean).length,leitura=(an,id)=>Math.max(1.2,palavras(balao(an,id)?.[0].tx)/2.5+.4);
// ---- tempo ----
// segue = a próxima página é ligada a esta (termina só com o fundo); ligada = começa sobre o fundo da anterior
function plano(an,{segue=false,ligada=false}={}){const M=mont(an),L=an.passos.filter(p=>p.on&&p.qs.length),avisos=[];
  const P=L.map((p,i)=>{const ent=M==='cheio'?(i||ligada?ef(an,p,'tra'):{e:'corte'}):M==='viva'?{e:'x',t:ef(an,p,'ent').t*1.6}:ef(an,p,'ent'),so=p.qs.length===1&&p.qs[0]===an.fundo&&M!=='cheio'&&M!=='viva',s=ef(an,p,'sai'),le=p.bs.map(b=>leitura(an,b)),som=le.reduce((a,b)=>a+b,0);let eT=so&&ligada&&!i?.8:ent.e==='corte'||so?0:ent.t,sT=M==='um'&&!so&&(i<L.length-1||segue)&&s.e!=='corte'?s.t:M==='fileira'&&segue&&i===L.length-1?.4:0;const mesmo=(a,b)=>a&&b&&a.qs.join()===b.qs.join();if(mesmo(L[i-1],p)||M==='viva'&&mesmo(L[i-1],p))eT=0;if(mesmo(p,L[i+1])&&sT)sT=0;return{p,so,eT,sT,le,som,cont:!!mesmo(L[i-1],p),nat:eT+(le.length?som+.3:so?2.2:1.8)+sT}});
  const modo=an.tempo.modo==='audio'&&!an.audio?'auto':an.tempo.modo;if(modo!==an.tempo.modo)avisos.push('Suba o áudio para a página seguir o tempo dele. Por enquanto vale o automático.');
  const reparte=(l,T)=>{const pr=l.filter(x=>x.p.dur),so=l.filter(x=>!x.p.dur),fp=pr.reduce((s,x)=>s+x.p.dur,0),n=so.reduce((s,x)=>s+x.nat,0),r=T-fp;if(so.length&&r>so.length*.3){pr.forEach(x=>x.D=x.p.dur);so.forEach(x=>x.D=x.nat*r/n)}else{const t=l.reduce((s,x)=>s+(x.p.dur||x.nat),0);l.forEach(x=>x.D=(x.p.dur||x.nat)*T/t);if(pr.length)avisos.push('Os tempos presos não cabem na duração. Todos foram ajustados em proporção.')}};
  if(modo==='auto')P.forEach(x=>x.D=x.p.dur||x.nat);
  else{const T=modo==='audio'?an.audio.dur:an.tempo.total;if(P.length){if(modo==='audio'&&P.some((x,i)=>i&&x.p.ini!=null)){let a=0,t0=0;for(let i=1;i<=P.length;i++){const fim=i===P.length,t=fim?T:P[i].p.ini;if(!fim&&(t==null||t<=t0+.1||t>=T))continue;const l=P.slice(a,i),n=l.reduce((s,x)=>s+x.nat,0);l.forEach(x=>x.D=x.nat*(t-t0)/n);a=i;t0=t}}else reparte(P,T)}}
  let t=0;P.forEach(x=>{x.ini=t;t+=x.D;x.fim=t;const k=Math.min(1,x.D*.6/(x.eT+x.sT||1));x.eT*=k;x.sT*=k;const vago=Math.max(.1,x.D-x.eT-x.sT-(modo==='auto'&&!x.p.dur?.3:0)),b=modo==='audio'&&x.p.bt?.length===x.p.bs.length?x.p.bt:null;let c=0;x.bt=x.p.bs.map((_,j)=>{const r=b?Math.min(b[j],x.D-.05):x.eT+vago*c/x.som;c+=x.le[j];return x.ini+r});x.corre=x.D<x.nat*.62});
  // passos seguidos do mesmo quadro: a imagem não entra de novo e o movimento não recomeça
  for(let i=0;i<P.length;){let j=i;while(P[j+1]?.cont)j++;for(let k=i;k<=j;k++){P[k].bi=P[i].ini;P[k].bD=P[j].fim-P[i].ini}i=j+1}
  if(P.some(x=>x.corre&&x.p.bs.length))avisos.push('Em algum passo não dá tempo de ler tudo. Os passos apertados estão marcados embaixo.');
  return{passos:P,total:t,avisos,modo,segue,ligada}}
// ---- arquivos ----
async function prepara(an,pega){const ids=new Set([...Object.values(an.fonte.im),...(an.fonte.pagina.destaques||[]).map(d=>d.im)]),im=new Map();await Promise.all([...ids].map(async id=>{try{im.set(id,await pega(id))}catch(e){if(e.status===401)throw e}}));await Baloes.prontas;return{im,balao:new Map(),mini:new Map(),tela:{}}}
// ---- geometria ----
function ferramentas(an,A){const fo=an.fonte,cx=caixas(fo),ix=new Map(fo.pagina.quadros.map((q,i)=>[q.id,i])),
  imagem=id=>A.im.get(fo.im[id]),caixa=id=>cx[ix.get(id)],quadro=id=>fo.pagina.quadros[ix.get(id)],forma=id=>fo.pagina.formas[ix.get(id)];
  // onde a imagem inteira fica na página, contando o corte escolhido
  const foto=id=>{const im=imagem(id);if(!im)return null;const b=caixa(id),s=Saida.sobra(forma(id)).map(n=>n*10),f=quadro(id).foco,X=b[0]-s[0],Y=b[1]-s[1],W=b[2]+s[0]+s[2],H=b[3]+s[1]+s[3],e=Math.max(W/im.width,H/im.height)*f.z,w=im.width*e,h=im.height*e;return[X+(W-w)*f.x/100,Y+(H-h)*f.y/100,w,h]};
  return{fo,imagem,caixa,quadro,forma,foto}}
const uniao=l=>{const x=Math.min(...l.map(b=>b[0])),y=Math.min(...l.map(b=>b[1]));return[x,y,Math.max(...l.map(b=>b[0]+b[2]))-x,Math.max(...l.map(b=>b[1]+b[3]))-y]};
// cartões de um passo, lado a lado (h) ou empilhados (v), dentro da área da tela
function cartoes(G,p,F,W,H){const v=F==='v',g=v?26:32,aw=W*(v?.9:.88),ah=H*(v?.74:.88),b=p.qs.map(G.caixa),n=b.length;let r;
  if(v){const s=b.map(c=>c[2]/c[3]),w=Math.min(aw,(ah-g*(n-1))/s.reduce((a,x)=>a+1/x,0));let y=-(s.reduce((a,x)=>a+w/x,0)+g*(n-1))/2;r=s.map(x=>{const h=w/x,o=[-w/2,y,w,h];y+=h+g;return o})}
  else{const s=b.map(c=>c[2]/c[3]),h=Math.min(ah,(aw-g*(n-1))/s.reduce((a,x)=>a+x,0));let x=-(s.reduce((a,q)=>a+h*q,0)+g*(n-1))/2;r=s.map(q=>{const w=h*q,o=[x,-h/2,w,h];x+=w+g;return o})}
  const o=p[F]||{x:0,y:0,z:1},X=W/2+o.x*W,Y=H*(v?.47:.5)+o.y*H;return r.map(c=>c.map((n,i)=>n*o.z+(i===0?X:i===1?Y:0)))}
const mapaCaixa=(b,r)=>({k:r[2]/b[2],x:r[0]-b[0]*r[2]/b[2],y:r[1]-b[1]*r[2]/b[2]});
// tela cheia: o quadro inteiro aparece e a imagem completa o resto; se ela não alcança, corta o mínimo
function mapaCheio(G,p,F,W,H){const b=uniao(p.qs.map(G.caixa)),o=p[F]||{x:0,y:0,z:1},f=p.qs.length===1&&G.foto(p.qs[0]);let k=Math.min(W/b[2],H/b[3]);if(f)k=Math.max(k,W/f[2],H/f[3]);else k*=.92;k*=o.z;let x=W/2-(b[0]+b[2]/2)*k+o.x*W,y=H/2-(b[1]+b[3]/2)*k+o.y*H;if(f&&f[2]*k>=W-1)x=lim(x,W-(f[0]+f[2])*k,-f[0]*k);if(f&&f[3]*k>=H-1)y=lim(y,H-(f[1]+f[3])*k,-f[1]*k);return{k,x,y}}
// a tira da "Fileira": todos os cartões numa linha (h) ou coluna (v), e quanto ela anda em cada passo
function tira(G,an,P,F,W,H){const v=F==='v',g=v?26:32,l=[];P.forEach((x,i)=>{if(x.so)return;x.p.qs.forEach(id=>{if(l.some(q=>q.id===id))return;const b=G.caixa(id),r=b[2]/b[3];let w,h;if(v){w=W*.86;h=w/r;if(h>H*.5){h=H*.5;w=h*r}}else{h=H*.8;w=h*r;if(w>W*.6){w=W*.6;h=w/r}}l.push({id,i,w,h})})});
  let c=0;l.forEach(q=>{q.a=c;c+=(v?q.h:q.w)+g});const area=v?H*.8:W*.92,meio=v?H*.47:W/2,alvo=P.map((x,i)=>{const at=l.filter(q=>q.i<=i);if(!at.length)return meio;const u=at.at(-1),fim=u.a+(v?u.h:u.w);let j=at.length-1;while(j&&fim-at[j-1].a<=area)j--;const f=at.find(q=>x.p.qs.includes(q.id));if(f&&f.a<at[j].a)return meio-f.a-(v?f.h:f.w)/2;return meio-(at[j].a+fim)/2});
  return{l,alvo,onde:(q,d)=>v?[W/2-q.w/2,q.a+d,q.w,q.h]:[q.a+d,H/2-q.h/2,q.w,q.h]}}
// câmera da "Página viva"
function camera(G,p,F,W,H){const b=uniao(p.qs.map(G.caixa)),o=p[F]||{x:0,y:0,z:1},m=F==='v'?.94:.9,k=Math.min(W*m/b[2],H*m/b[3],3)*o.z;return{k,x:W/2-(b[0]+b[2]/2)*k+o.x*W,y:H/2-(b[1]+b[3]/2)*k+o.y*H}}
// ---- balões ----
const MIN={h:33,v:44};
// posição e tamanho dos balões de um passo num formato: aumenta até dar leitura e mantém tudo dentro da área segura
function arruma(an,A,G,x,F,mapaDe){const[W,H]=FMT[F],key=F+x.p.id,sig=JSON.stringify([x.p.bs,x.p[F],an.letra,an.balaoSo,mont(an),x.p.qs.map(mapaDe),x.p.bs.map(b=>an.pos?.[b]?.[F])]),ja=A.balao.get(key);if(ja&&ja.sig===sig)return ja;
  const area=F==='v'?[W*.045,H*.07,W*.91,H*.75]:[W*.03,H*.04,W*.94,H*.92],vis=new Set(x.p.bs),grupos=new Map();
  for(const id of x.p.bs){const a=balao(an,id);if(!a)continue;const[b,q]=a,todos=new Map(q.baloes.map(z=>[z.id,z]));let r=b,n=0;while(r.pai&&todos.has(r.pai)&&vis.has(r.pai)&&n++<300)r=todos.get(r.pai);if(!grupos.has(r.id))grupos.set(r.id,{raiz:r.id,q,ids:[]});grupos.get(r.id).ids.push(id)}
  const L=[...grupos.values()],postos=[];
  L.forEach(g=>{g.casa=lar(an,x.p,g.raiz);const m0=mapaDe(g.casa),T=new Map(g.q.baloes.map(z=>[z.id,z])),b0=[...G.caixa(g.q.id)],hc=G.caixa(g.casa),Rz=T.get(g.raiz);
    // fala que veio de outro lugar da página: fica no mesmo canto relativo do quadro novo
    {const X=b0[0]+Rz.x,Y=b0[1]+Rz.y,fx=hc[2]*.12,fy=hc[3]*.12;if(g.casa!==an.fundo&&(X<hc[0]-fx||X>hc[0]+hc[2]+fx||Y<hc[1]-fy||Y>hc[1]+hc[3]+fy)){const o=G.caixa(donoFala(an.fonte,Rz,g.q,an.fundo))||b0;b0[0]+=hc[0]+lim((X-o[0])/o[2],.1,.9)*hc[2]-X;b0[1]+=hc[1]+lim((Y-o[1])/o[3],.1,.9)*hc[3]-Y;g.muda=1}}
    const pts=g.ids.map(i=>T.get(i).pt),mp=pts.reduce((a,b)=>a+b,0)/pts.length;let m=Math.max(an.letra||1,MIN[F]*(an.letra||1)/(mp*PT*m0.k)),cop,bx;
    const monta=()=>{const R=T.get(g.raiz);cop=g.ids.map(i=>{const b=structuredClone(T.get(i)),raiz=b.id===g.raiz;const px=(b0[0]+R.x)/m+(b.x-R.x),py=(b0[1]+R.y)/m+(b.y-R.y);b.x=px;b.y=py;b.tip=[(b0[0]+b.tip[0])/m,(b0[1]+b.tip[1])/m];if(g.muda)b.tip=[lim(b.tip[0],(hc[0]+hc[2]*.05)/m,(hc[0]+hc[2]*.95)/m),lim(b.tip[1],(hc[1]+hc[3]*.05)/m,(hc[1]+hc[3]*.95)/m)];b.fixo=false;if(b.pai&&(raiz||!g.ids.includes(b.pai))){b.pai='';b.br='sem'}return b});Baloes.usa(cop,vozDe,obra.caixa===false?0:1);const c=cop.map(b=>[b,Baloes.corpo(b)]);const s=c.map(([b,c])=>[b.x-c.a-16,b.y-c.h-16,2*c.a+32,2*c.h+32]);bx=uniao(s);cop.forEach((b,i)=>{b.ca=c[i][1].a;b.ch=c[i][1].h})};
    monta();for(let n=0;n<14&&(bx[2]*m0.k*m>area[2]||bx[3]*m0.k*m>area[3]*.8)&&m>.3;n++){m*=.9;monta()}
    const K=m0.k*m,S=[m0.x+bx[0]*K,m0.y+bx[1]*K,bx[2]*K,bx[3]*K],po=an.pos?.[g.raiz]?.[F];let dx=po?lim(S[0]+po[0]*W,-S[2]*.6,W-S[2]*.4)-S[0]:lim(S[0],area[0],area[0]+area[2]-S[2])-S[0],dy=po?lim(S[1]+po[1]*H,-S[3]*.6,H-S[3]*.4)-S[1]:lim(S[1],area[1],area[1]+area[3]-S[3])-S[1];
    const bate=(y)=>an.balaoSo||po?null:postos.find(p=>S[0]+dx<p[0]+p[2]&&S[0]+dx+S[2]>p[0]&&y<p[1]+p[3]&&y+S[3]>p[1]);let y=S[1]+dy,b=bate(y);if(b){const op=[];for(const p of postos)op.push(p[1]+p[3]+6,p[1]-S[3]-6);const bons=op.filter(o=>o>=area[1]&&o+S[3]<=area[1]+area[3]&&!bate(o)).sort((a,c)=>Math.abs(a-y)-Math.abs(c-y));if(bons.length){dy+=bons[0]-y;y=bons[0]}}
    postos.push([S[0]+dx,y,S[2],S[3]]);cop.forEach(b=>{b.x+=dx/K;b.y+=dy/K});g.cop=cop;g.m=m;g.K=K;g.dx=dx;g.dy=dy;g.des=new Map()});
  const r={sig,L};A.balao.set(key,r);return r}
// ao começar a arrastar: quanto o arranjo automático já tinha tirado o balão do lugar original, em fração da tela
function soltaBalao(an,A,pl,t,F,raiz){for(const x of pl.passos){const g=A.balao.get(F+x.p.id)?.L.find(g=>g.raiz===raiz);if(g)return[g.dx/FMT[F][0],g.dy/FMT[F][1]]}return[0,0]}
const NSV='http://www.w3.org/2000/svg';
// desenho de uma corrente com os balões já visíveis, guardado num canvas
function carimbo(g,ids,esc){const k=ids.join()+'|'+esc;if(g.des.has(k))return g.des.get(k);const l=structuredClone(g.cop.filter(b=>ids.includes(b.id)));l.forEach(b=>{if(b.pai&&!ids.includes(b.pai)){b.pai='';b.br='sem'}});Baloes.usa(l,vozDe,obra.caixa===false?0:1);const svg=document.createElementNS(NSV,'svg'),gr=Baloes.quadro();svg.innerHTML=gr.map(x=>x.svg).join('');
  let b=uniao(l.flatMap(b=>{const c=Baloes.corpo(b),t=Baloes.tipoRabo(b)==='nenhum'||b.pai?[]:[[b.tip[0]-30,b.tip[1]-30,60,60]],e=(b.s>0?90:40)+(TIPOE(b)?90:0);return[[b.x-c.a-e,b.y-c.h-e,2*(c.a+e),2*(c.h+e)],...t,...(b.dob||[]).map(d=>{const D=[b.tip[0]-b.x,b.tip[1]-b.y];return[b.x+D[0]*d[0]-D[1]*d[1]-40,b.y+D[1]*d[0]+D[0]*d[1]-40,80,80]})]}));
  const E=g.K*esc,W=Math.min(4000,Math.ceil(b[2]*E)),H=Math.min(4000,Math.ceil(b[3]*E)),faz=f=>{const c=document.createElement('canvas');c.width=Math.max(1,W);c.height=Math.max(1,H);const x=c.getContext('2d');x.scale(E,E);x.translate(-b[0],-b[1]);f(x);return c};
  const textos=[...svg.querySelectorAll('text')],semTexto=svg.cloneNode(true);semTexto.querySelectorAll('text').forEach(t=>t.remove());
  const r={b,cheio:faz(x=>{for(const n of svg.children)Saida.svg(x,n)}),textos,semTexto,vazio:null,faz,parcial:new Map(),n:textos.length};r.oco=()=>r.vazio||=faz(x=>{for(const n of semTexto.children)Saida.svg(x,n)});
  r.ate=n=>{if(n>=r.n)return r.cheio;if(!r.parcial.has(n)){const c=svg.cloneNode(true);[...c.querySelectorAll('text')].forEach((t,i)=>{if(i>=n)t.remove()});r.parcial.set(n,faz(x=>{for(const k of c.children)Saida.svg(x,k)}))}return r.parcial.get(n)};
  g.des.set(k,r);return r}
const TIPOE=b=>b.t==='especial',porTipo=t=>['grito','impacto','especial'].includes(t)?'grito':['sussurro','medo','pensamento'].includes(t)?'sussurro':['narracao','maquina'].includes(t)?'escreve':'pipoca';
const ruido=(t,s)=>Math.sin(t*17.3+s*5.1)*.5+Math.sin(t*29.7+s*2.3)*.3+Math.sin(t*11.1+s*9.7)*.2;
function baloes(c,an,A,G,x,F,t,mapaDe,fixo,esc,alfa=1){if(!x.p.bs.length||alfa<=0)return;const r=arruma(an,A,G,x,F,fixo||mapaDe),e0=ef(an,x.p,'bal'),quando=id=>x.bt[x.p.bs.indexOf(id)];
  r.L.forEach(g=>{const on=g.ids.filter(i=>quando(i)<=t);if(!on.length)return;const m=mapaDe(g.casa),K=m.k*g.m,u=on.at(-1),b=g.cop.find(b=>b.id===u),e=e0.e==='auto'?porTipo(b.t):e0.e,dt=t-quando(u),ant=on.slice(0,-1);let al=alfa;
    if(an.balaoSo){const prox=x.p.bs.map(quando).filter((q,i)=>q>quando(u)&&!g.ids.includes(x.p.bs[i]));if(prox.length)al*=1-lim((t-Math.min(...prox))/.2,0,1)}if(al<=0)return;
    const d=(s,cv,a,z=1,ox=0,oy=0)=>{c.save();c.globalAlpha*=lim(a,0,1);const X=m.x+b.x*K,Y=m.y+b.y*K;c.translate(X+ox,Y+oy);c.scale(z,z);c.drawImage(cv,(s.b[0]-b.x)*K,(s.b[1]-b.y)*K,s.b[2]*K,s.b[3]*K);c.restore()};
    if(A.vistos)g.cop.forEach(b=>{if(on.includes(b.id))A.vistos.push({raiz:g.raiz,p:x.p.id,cx:[m.x+(b.x-b.ca)*K,m.y+(b.y-b.ch)*K,2*b.ca*K,2*b.ch*K]})});
    const s=carimbo(g,on,esc),dur=e==='sussurro'?Math.max(.7,e0.t*2):e==='grito'?e0.t*1.2:e0.t,p=lim(dt/dur,0,1);
    if(ant.length&&p<1){const a=carimbo(g,ant,esc);d(a,a.cheio,al)}
    if(e==='corte')d(s,s.cheio,al);
    else if(e==='sussurro')d(s,s.cheio,al*p);
    else if(e==='grito'){const z=ant.length?1:1+.5*e0.f*(1-sai3(p)),tr=Math.max(0,1-dt/.5)*9*e0.f;d(s,s.cheio,al*Math.min(1,p*3),z,ruido(t*2,1)*tr,ruido(t*2,2)*tr)}
    else if(e==='escreve'){const novos=b.tx?carimbo(g,on,esc).n-(ant.length?carimbo(g,ant,esc).n:0):0,ja=s.n-novos,q=Math.max(.3,novos*.09/e0.f);d(s,s.ate(ja+Math.floor(novos*lim((dt-.1)/q,0,1))),al*Math.min(1,dt/.15))}
    else d(s,s.cheio,al*Math.min(1,p*2.5),ant.length?1:volta(p))})}
// ---- quadros, destaques e fundo ----
function mexe(an,x,t){const e=ef(an,x.p,'mov'),u=lim((t-x.bi)/x.bD,0,1),a=.14*e.f;let s=1,dx=0,dy=0,sd=1;if(e.e==='aproxima')s=1+a*u;else if(e.e==='afasta')s=1+a*(1-u);else if(e.e==='passeia'){s=1+a*1.4;const v=(u-.5)*a*1.3,d=e.d||'dir';if(d==='dir')dx=-v;if(d==='esq')dx=v;if(d==='baixo')dy=-v;if(d==='cima')dy=v}else if(e.e==='treme'){s=1+.04*e.f;dx=ruido(t,1)*.013*e.f;dy=ruido(t,2)*.013*e.f}else if(e.e==='camadas'){s=1+a*.5*u;sd=1+a*1.5*u}return{s,dx,dy,sd:e.e==='camadas'?sd:1+(s-1)*.4}}
function caminho(c,G,id,m){const f=G.forma(id),P=typeof f[0]==='number'?[[f[0],f[1]],[f[0]+f[2],f[1]],[f[0]+f[2],f[1]+f[3]],[f[0],f[1]+f[3]]]:f;c.beginPath();P.forEach(([a,b],i)=>c[i?'lineTo':'moveTo'](m.x+a*10*m.k,m.y+b*10*m.k));c.closePath()}
function cartao(c,G,id,m,mv,traco=true,larg=0){const b=G.caixa(id),im=G.imagem(id),f=G.foto(id);c.save();caminho(c,G,id,m);c.save();c.clip();c.fillStyle='#fff';c.fill();if(im){const X=m.x+(b[0]+b[2]/2)*m.k,Y=m.y+(b[1]+b[3]/2)*m.k;c.translate(X+mv.dx*b[2]*m.k,Y+mv.dy*b[3]*m.k);c.scale(mv.s,mv.s);c.drawImage(im,m.x+f[0]*m.k-X,m.y+f[1]*m.k-Y,f[2]*m.k,f[3]*m.k)}c.restore();if(traco){c.strokeStyle='#141414';c.lineWidth=larg||Math.max(4,12*m.k*.5);c.lineJoin='miter';c.stroke()}c.restore()}
function destaque(c,A,d,m,z,a=1){const im=A.im.get(d.im);if(!im||a<=0)return;c.save();c.globalAlpha*=a;c.translate(m.x+(d.x+d.l/2)*10*m.k,m.y+(d.y+d.a/2)*10*m.k);c.rotate((d.g||0)*Math.PI/180);c.scale((d.e?-1:1)*z,z);const w=d.l*10*m.k,h=d.a*10*m.k;c.drawImage(im,-w/2,-h/2,w,h);c.restore()}
// fundo: a imagem cobre a tela e anda durante a página toda; devolve o mapa, para as falas dele irem junto
function mapaFundo(an,G,id,W,H,t,T){const f=G.foto(id)||G.caixa(id),e=ef(an,null,'fun'),u=T?lim(t/T,0,1):0,q=.18*e.f;let k=Math.max(W/f[2],H/f[3]);const inv=e.d==='dir'||e.d==='baixo';let ux=.5,uy=.5,s=1;
  if(e.e==='deriva'){if(f[2]*k-W<W*q)k=Math.max(k,W*(1+q)/f[2]);const so=(f[2]*k-W),an=Math.min(1,W*q*2.2/so);ux=.5+(u-.5)*an*(inv?-1:1)}
  else if(e.e==='subida'){if(f[3]*k-H<H*q)k=Math.max(k,H*(1+q)/f[3]);const so=(f[3]*k-H),an=Math.min(1,H*Math.max(q*2.2,.5*e.f)/so);uy=.5+(u-.5)*an*(e.d==='cima'?1:-1)}
  else if(e.e==='mergulho')s=1+.3*e.f*u;else if(e.e==='respiro')s=1.03+.03*e.f*Math.sin(t*2*Math.PI/7);
  const K=k*s;return{k:K,x:W/2-(f[0]+f[2]*ux)*K+(ux-.5)*W,y:H/2-(f[1]+f[3]*uy)*K+(uy-.5)*H}}
function borrada(A,im){if(!A.mini.has(im)){const c=document.createElement('canvas'),e=26/Math.max(im.width,im.height);c.width=Math.max(4,Math.round(im.width*e));c.height=Math.max(4,Math.round(im.height*e));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);const g=document.createElement('canvas');g.width=c.width*12;g.height=c.height*12;const y=g.getContext('2d');y.imageSmoothingQuality='high';y.filter='blur(9px)';y.drawImage(c,0,0,g.width,g.height);A.mini.set(im,g)}return A.mini.get(im)}
function chao(c,an,A,G,P,i,t,W,H){const k=an.chao||PADRAO.chao;c.fillStyle=k==='papel'?'#fbf8f4':'#141414';c.fillRect(0,0,W,H);if(k!=='desfoque')return;const poe=(x,a)=>{const im=x&&G.imagem(x.p.qs[0]);if(!im||a<=0)return;const b=borrada(A,im),e=Math.max(W/b.width,H/b.height)*1.1;c.globalAlpha=a*.75;c.drawImage(b,(W-b.width*e)/2,(H-b.height*e)/2,b.width*e,b.height*e);c.globalAlpha=1};const a=lim((t-P[i].ini)/.5,0,1);if(i&&a<1)poe(P[i-1],1);poe(P[i],i?a:1)}
const lado=(d,F,padrao)=>({esq:[-1,0],dir:[1,0],cima:[0,-1],baixo:[0,1]}[d]||padrao||(F==='v'?[0,1]:[1,0]));
// aplica a entrada ou a saída num pedaço da tela; f desenha; r = retângulo do cartão
function passa(c,e,p,F,r,W,H,saindo,f){if(p>=1&&!saindo||p<=0&&saindo)return f();const q=saindo?1-p:p,a=sai3(q),l=lado(e.d,F,saindo?(F==='v'?[0,-1]:[-1,0]):null),X=r[0]+r[2]/2,Y=r[1]+r[3]/2;c.save();
  if(e.e==='surge'||e.e==='some')c.globalAlpha*=q;
  else if(e.e==='desliza'){const D=saindo?1-vaiv(q):1-a,dx=l[0]>0?W-r[0]:r[0]+r[2],dy=l[1]>0?H-r[1]:r[1]+r[3];c.translate(l[0]*dx*1.05*D,l[1]*dy*1.05*D)}
  else if(e.e==='carimbo'){c.globalAlpha*=Math.min(1,q*2.5);const z=1+.45*e.f*(1-a);c.translate(X,Y);c.scale(z,z);c.rotate(.05*e.f*(1-a));c.translate(-X,-Y)}
  else if(e.e==='recua'){c.globalAlpha*=q;const z=1-.2*e.f*(1-a);c.translate(X,Y);c.scale(z,z);c.translate(-X,-Y)}
  else if(e.e==='abre'||e.e==='fecha'){const m=14,x=r[0]-m,y=r[1]-m,w=r[2]+2*m,h=r[3]+2*m,z=vaiv(q);c.beginPath();if(l[0])c.rect(l[0]<0?x:x+w*(1-z),y,w*z,h);else c.rect(x,l[1]<0?y:y+h*(1-z),w,h*z);c.clip()}
  f();c.restore()}
// ---- transições de tela cheia ----
function transita(c,e,p,F,W,H,A,velho,novo){const q=vaiv(p),l=lado(e.d,F),D=(cv,x=0,y=0)=>c.drawImage(cv,x,y,W,H);
  if(e.e==='dissolve'){D(velho);c.globalAlpha=p;D(novo);c.globalAlpha=1}
  else if(e.e==='empurra'){D(velho,-l[0]*W*q,-l[1]*H*q);D(novo,l[0]*W*(1-q),l[1]*H*(1-q))}
  else if(e.e==='clarao'){D(p<.5?velho:novo);c.fillStyle='#fff';c.globalAlpha=p<.5?(p*2)**2:1-((p-.5)*2)**.7;c.fillRect(0,0,W,H);c.globalAlpha=1}
  else if(e.e==='vira'){D(novo);const w=W*(1-q);c.save();c.fillStyle='#000';c.globalAlpha=.45*(1-q);c.fillRect(w,0,W-w,H);c.globalAlpha=1;c.drawImage(velho,0,0,velho.width,velho.height,0,0,w,H);const g=c.createLinearGradient(Math.max(0,w-W*.22),0,Math.max(1,w),0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.7,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=g;c.fillRect(0,0,w,H);c.restore()}
  else if(e.e==='tinta'){D(velho);c.save();c.beginPath();const R=Math.hypot(W,H);for(let i=0;i<34;i++){const r=(s=>s-Math.floor(s))(Math.sin(i*91.7+3)*4375.5),s=(z=>z-Math.floor(z))(Math.sin(i*47.3+8)*9127.3),a=lim((p-s*.45)/.55,0,1);const z=sai3(a)*R*(.13+r*.16)*(i?1:1.6);if(!z)continue;const x=((i*.618)%1)*W*1.1-W*.05,y=r*H*1.1-H*.05;c.moveTo(x+z,y);for(let j=1;j<=40;j++){const g=j/40*2*Math.PI,m=z*(1+.07*Math.sin(g*5+i)+.05*Math.sin(g*11+i*2));c.lineTo(x+m*Math.cos(g),y+m*Math.sin(g))}}if(p>.93)c.rect(0,0,W,H);c.clip('nonzero');D(novo);c.restore()}
  else D(novo)}
// ---- um instante ----
function desenha(c,F,an,A,pl,t,esc=1){const[W,H]=FMT[F],P=pl.passos,G=ferramentas(an,A),M=mont(an),ds=new Map((an.fonte.pagina.destaques||[]).map(d=>[d.id,d]));c.setTransform(esc,0,0,esc,0,0);c.globalAlpha=1;c.imageSmoothingQuality='high';if(!P.length){c.fillStyle='#fbf8f4';c.fillRect(0,0,W,H);return}
  t=lim(t,0,pl.total-1e-4);let i=P.findIndex(x=>t<x.fim);if(i<0)i=P.length-1;const x=P[i];
  const dsDe=x=>[...new Set([...x.p.ds,...an.passos.filter(p=>p!==x.p&&p.qs.join()===x.p.qs.join()).flatMap(p=>p.ds)])],soltos=(x,m,mv,a=1)=>dsDe(x).forEach(id=>{const d=ds.get(id);if(d)destaque(c,A,d,m,mv.sd,a)});
  const antes=pl.ligada&&!i&&A.antes?.[F],pa=antes?lim((t-x.ini)/Math.max(.6,x.eT),0,1):1;
  if(antes&&pa<1&&(M==='cheio'||M==='viva')){const k='z'+F+esc,v=A.tela[k]||=Object.assign(document.createElement('canvas'),{width:W*esc,height:H*esc}),g=v.getContext('2d'),e=M==='cheio'?ef(an,x.p,'tra'):{e:'dissolve'};desenha(g,F,an,{...A,antes:null},pl,t,esc);c.setTransform(esc,0,0,esc,0,0);return transita(c,e,e.e==='corte'?1:pa,F,W,H,A,antes,v)}
  if(M==='cheio'){
    const cena=(cx,x,t)=>{const m=mapaCheio(G,x.p,F,W,H),mv=mexe(an,x,t),z={k:m.k*mv.s,x:0,y:0};const X=W/2+mv.dx*W,Y=H/2+mv.dy*H;z.x=X+(m.x-W/2)*mv.s;z.y=Y+(m.y-H/2)*mv.s;const volta=c;c=cx;c.fillStyle=(an.chao||PADRAO.chao)==='papel'?'#fbf8f4':'#141414';c.fillRect(0,0,W,H);
      if(x.p.qs.length===1&&G.imagem(x.p.qs[0])){const f=G.foto(x.p.qs[0]);c.drawImage(G.imagem(x.p.qs[0]),z.x+f[0]*z.k,z.y+f[1]*z.k,f[2]*z.k,f[3]*z.k)}else x.p.qs.forEach(q=>cartao(c,G,q,m,mv));
      soltos(x,z,{sd:mv.sd/mv.s});if(x.cont&&t-x.ini<.2){const y=P[P.indexOf(x)-1];baloes(c,an,A,G,y,F,t,()=>mapaCheio(G,y.p,F,W,H),null,esc,1-(t-x.ini)/.2)}baloes(c,an,A,G,x,F,t,()=>m,null,esc);c=volta};
    const dt=t-x.ini;if(i&&x.eT&&dt<x.eT){const te=n=>{const k=F+n+esc;if(!A.tela[k]){const v=document.createElement('canvas');v.width=W*esc;v.height=H*esc;A.tela[k]=v}const g=A.tela[k].getContext('2d');g.setTransform(esc,0,0,esc,0,0);g.globalAlpha=1;g.imageSmoothingQuality='high';return[A.tela[k],g]},[a,ga]=te(0),[b,gb]=te(1);cena(ga,P[i-1],P[i-1].fim-.001);cena(gb,x,t);transita(c,ef(an,x.p,'tra'),dt/x.eT,F,W,H,A,a,b)}else cena(c,x,t);return}
  if(M==='viva'){const at=camera(G,x.p,F,W,H),an0=i?camera(G,P[i-1].p,F,W,H):{k:Math.min(W/1480,H/2100)*.96,x:0,y:0};if(!i){an0.x=W/2-740*an0.k;an0.y=H/2-1050*an0.k}const q=x.eT?vaiv(lim((t-x.ini)/x.eT,0,1)):1;
    // o caminho da câmera interpola o centro e a altura, para não dar solavanco
    const cen=m=>[(W/2-m.x)/m.k,(H/2-m.y)/m.k],a=cen(an0),b=cen(at),k=Math.exp(Math.log(an0.k)+(Math.log(at.k)-Math.log(an0.k))*q),m={k,x:W/2-(a[0]+(b[0]-a[0])*q)*k,y:H/2-(a[1]+(b[1]-a[1])*q)*k};
    chao(c,{...an,chao:(an.chao||'papel')==='papel'?'preto':an.chao},A,G,P,i,t,W,H);c.fillStyle='#fff';c.fillRect(m.x,m.y,1480*m.k,2100*m.k);c.save();c.beginPath();c.rect(m.x,m.y,1480*m.k,2100*m.k);c.clip();
    const pg=an.fonte.pagina,cam=pg.camadas?.length?pg.camadas:pg.quadros.map((_,i)=>i),fora=j=>(pg.destaques||[]).filter(d=>(d.n==null?cam.length:Math.min(d.n,cam.length))===j).forEach(d=>{const y=P.find(y=>y.p.ds.includes(d.id));destaque(c,A,d,m,y&&t>=y.ini?mexe(an,y,t).sd:1)});fora(0);
    cam.forEach((j,o)=>{const id=pg.quadros[j].id,y=P.find(y=>y.p.qs.includes(id));cartao(c,G,id,m,y&&t>=y.ini?mexe(an,y,t):{s:1,dx:0,dy:0},true,12*m.k);fora(o+1)});c.restore();
    P.slice(0,i+1).forEach((y,j)=>{const f=camera(G,y.p,F,W,H);baloes(c,an,A,G,y,F,t,()=>m,()=>f,esc,j===i?1:1-lim((t-x.ini)/.12,0,1))});return}
  // fundo e quadros
  const tem=an.fundo&&G.caixa(an.fundo),mf=tem&&mapaFundo(an,G,an.fundo,W,H,t,pl.total);
  if(antes&&pa<1){c.drawImage(antes,0,0,W,H);c.globalAlpha=pa}
  if(tem&&G.imagem(an.fundo)){const f=G.foto(an.fundo);c.drawImage(G.imagem(an.fundo),mf.x+f[0]*mf.k,mf.y+f[1]*mf.k,f[2]*mf.k,f[3]*mf.k)}else if(antes&&pa<1){const k='y'+F+esc,v=A.tela[k]||=Object.assign(document.createElement('canvas'),{width:W*esc,height:H*esc}),g=v.getContext('2d');g.setTransform(esc,0,0,esc,0,0);chao(g,an,A,G,P,i,t,W,H);c.drawImage(v,0,0,W,H)}else chao(c,an,A,G,P,i,t,W,H);c.globalAlpha=1;
  const fun=y=>{const fix=mapaFundo(an,G,an.fundo,W,H,(y.ini+y.fim)/2,pl.total);soltos(y,mf,{sd:1},y===x?1:1-lim((t-y.fim)/.4,0,1));baloes(c,an,A,G,y,F,t,()=>mf,()=>fix,esc,y===x?1:1-lim((t-y.fim)/.3,0,1))};
  if(M==='fileira'){const T=tira(G,an,P,F,W,H),q=x.eT?vaiv(lim((t-x.ini)/x.eT,0,1)):1,d=T.alvo[i]*q+(i&&!P[i-1].so?T.alvo[i-1]:T.alvo[i])*(1-q),mapas=new Map();if(i&&P[i-1].so)fun(P[i-1]);if(pl.segue&&i===P.length-1&&x.sT)c.globalAlpha=1-lim((t-(x.fim-x.sT))/x.sT,0,1);
    P.slice(0,i+1).forEach((y,j)=>{if(y.so)return;const l=T.l.filter(q=>q.i===j);if(!l.length)return;const mv=mexe(an,y,t),e=ef(an,y.p,'ent'),r=uniao(l.map(q=>T.onde(q,d)));passa(c,e,y.eT?lim((t-y.ini)/y.eT,0,1):1,F,r,W,H,false,()=>{l.forEach(q=>{const m=mapaCaixa(G.caixa(q.id),T.onde(q,d));mapas.set(q.id,m);cartao(c,G,q.id,m,mv)});y.p.ds.forEach(id=>{const o=ds.get(id);if(o)destaque(c,A,o,mapas.get(donoDe(an.fonte,o,an.fundo))||mapas.get(y.p.qs[0]),mv.sd)})})});
    P.slice(0,i+1).forEach((y,j)=>{if(y.so)return;const f=id=>{const q=T.l.find(q=>q.id===id);return mapaCaixa(G.caixa(id),T.onde(q,T.alvo[j]))};baloes(c,an,A,G,y,F,t,id=>mapas.get(id),f,esc,j===i?1:1-lim((t-x.ini)/.3,0,1))});if(x.so)fun(x);return}
  if(i&&P[i-1].so&&t-x.ini<.4)fun(P[i-1]);if(x.so)return fun(x);
  const R=cartoes(G,x.p,F,W,H),r=uniao(R),mv=mexe(an,x,t),mapa=id=>mapaCaixa(G.caixa(id),R[x.p.qs.indexOf(id)]||R[0]),e=ef(an,x.p,'ent'),s=ef(an,x.p,'sai'),pe=x.eT?lim((t-x.ini)/x.eT,0,1):1,ps=x.sT?lim((t-(x.fim-x.sT))/x.sT,0,1):0;
  passa(c,ps?s:e,ps||pe,F,r,W,H,!!ps,()=>{x.p.qs.forEach(q=>cartao(c,G,q,mapa(q),mv));dsDe(x).forEach(id=>{const d=ds.get(id);if(d)destaque(c,A,d,mapa(donoDe(an.fonte,d,an.fundo)),mv.sd)});if(x.cont&&t-x.ini<.2)baloes(c,an,A,G,P[i-1],F,t,mapa,null,esc,1-(t-x.ini)/.2);baloes(c,an,A,G,x,F,t,mapa,null,esc)})}
// como a página termina, para a próxima ligada começar por cima
function fim(F,an,A,ligada){const v=document.createElement('canvas');[v.width,v.height]=FMT[F];const pl=plano(an,{segue:true,ligada});desenha(v.getContext('2d'),F,an,A,pl,pl.total,1);return v}
// ---- vídeo: MP4 montado aqui no navegador, quadro a quadro ----
let muxer;const pegaMuxer=()=>window.Mp4Muxer?Promise.resolve():muxer||=new Promise((ok,erro)=>{const s=document.createElement('script');s.src='/lab/hq/vendor/mp4-muxer.js';s.onload=ok;s.onerror=()=>{muxer=null;erro(new Error('Não consegui carregar o montador de vídeo. Tente de novo.'))};document.head.append(s)});
async function video(F,an,A,som,{passo,parar,pl=plano(an)}){if(!window.VideoEncoder)throw new Error('Este navegador não monta vídeo. Use o Chrome ou o Edge atualizados no PC.');await pegaMuxer();const[W,H]=FMT[F],fps=30,n=Math.max(1,Math.round(pl.total*fps));let cfg=null;
  for(const codec of['avc1.640028','avc1.4d0028','avc1.42002a']){const c={codec,width:W,height:H,bitrate:12e6,framerate:fps};if((await VideoEncoder.isConfigSupported(c)).supported){cfg=c;break}}if(!cfg)throw new Error('Este navegador não grava MP4 em 1080p. Use o Chrome ou o Edge no PC.');
  let ac=null;if(som&&window.AudioEncoder)for(const codec of['mp4a.40.2','opus']){const c={codec,sampleRate:48000,numberOfChannels:2,bitrate:192000};if((await AudioEncoder.isConfigSupported(c)).supported){ac=c;break}}if(som&&!ac)throw new Error('Este navegador não grava o áudio no vídeo. Use o Chrome ou o Edge no PC.');
  let erro=null;const mux=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),fastStart:'in-memory',video:{codec:'avc',width:W,height:H,frameRate:fps},...(ac?{audio:{codec:ac.codec==='opus'?'opus':'aac',sampleRate:48000,numberOfChannels:2}}:{})}),ve=new VideoEncoder({output:(k,m)=>mux.addVideoChunk(k,m),error:e=>erro=e});ve.configure(cfg);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d',{alpha:false});
  try{for(let i=0;i<n;i++){if(erro)throw erro;if(parar())throw new Error('');desenha(c,F,an,A,pl,i/fps,1);const f=new VideoFrame(cv,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});ve.encode(f,{keyFrame:i%60===0});f.close();while(ve.encodeQueueSize>4)await new Promise(r=>setTimeout(r,2));if(i%6===0){passo(i/n);await new Promise(r=>setTimeout(r))}}
    await ve.flush();
    if(ac){const off=new OfflineAudioContext(2,Math.ceil(pl.total*48000),48000),s=off.createBufferSource();s.buffer=som;s.connect(off.destination);s.start();const b=await off.startRendering(),ae=new AudioEncoder({output:(k,m)=>mux.addAudioChunk(k,m),error:e=>erro=e});ae.configure(ac);const L=b.getChannelData(0),R=b.getChannelData(1),Q=4800;for(let i=0;i<b.length;i+=Q){const m=Math.min(Q,b.length-i),d=new Float32Array(m*2);d.set(L.subarray(i,i+m));d.set(R.subarray(i,i+m),m);const a=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:m,numberOfChannels:2,timestamp:Math.round(i/48000*1e6),data:d});ae.encode(a);a.close()}await ae.flush();ae.close()}
    if(erro)throw erro;mux.finalize();return new Blob([mux.target.buffer],{type:'video/mp4'})}finally{if(ve.state!=='closed')ve.close();cv.width=0}}
return{FMT,MONT,CHAO,FUN,ENT,SAI,MOV,BAL,TRA,DIR,CLIMA,PADRAO,TEMPO,ef,mont,fundoDe,passosDe,casa,itens,moveFala,trocaQuadro,distribui,foraDoLugar,soltaBalao,balao,leitura,plano,prepara,desenha,fim,video};
})();
