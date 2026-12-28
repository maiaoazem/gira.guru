// Ponte entre o criador e a biblioteca (/lab/hq/): salvar o PDF no site como uma versão nova, pôr para leitura e ver as notas de revisão na página.
// Usa as funções da página principal (mesmo escopo global).
const Estante=(()=>{
let livro=null,notas=[],de='',aberta=false,quadroAnima=0;
const data=t=>new Date(t).toLocaleDateString('pt-BR',{day:'numeric',month:'short',year:'numeric'}).replace(/\./g,'');
// carrega uma vez por HQ; a tela não espera
const carrega=async()=>{const id=obra?.id;if(!id)return;const[l,n]=await Promise.all([api('livros'),api('notas/'+id)]);if(obra?.id!==id)return;de=id;livro=l.livros.find(x=>x.id===id)||null;notas=n.notas.filter(x=>x.tipo==='nota')};
const recarrega=async()=>{await carrega();if(vista==='hq'&&!pag&&document.querySelector('.fichalivro'))troca();desenha()};
const troca=()=>document.querySelector('.fichalivro')?.replaceWith(painel());
const jpeg=(cv,q)=>new Promise((ok,erro)=>cv.toBlob(b=>b?ok(b):erro(new Error('Faltou memória para montar esta página.')),'image/jpeg',q));
// cada página do PDF vira também uma imagem para ler no site e uma pequena para a lista
async function folha(cv,b){const m=el('canvas',{width:420,height:Math.round(420*cv.height/cv.width)}),c=m.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(cv,0,0,m.width,m.height);const p=el('canvas',{width:1,height:1}),k=p.getContext('2d');k.drawImage(m,0,0,1,1);const cor='#'+[...k.getImageData(0,0,1,1).data].slice(0,3).map(n=>n.toString(16).padStart(2,'0')).join('');return{b:new Blob([b],{type:'image/jpeg'}),m:await jpeg(m,.82),cor}}
const texto=p=>p.especie==='html'?new DOMParser().parseFromString(preenche(p.html||''),'text/html').body.textContent.replace(/\s+/g,' ').trim():(p.quadros||[]).flatMap(q=>(q.baloes||[]).map(b=>Baloes.limpo(b.tx||'').replace(/\s+/g,' ').trim())).filter(Boolean).join(' / ');
async function salva(pdf,L,folhas,passo){const id=obra.id;passo('Preparando…');const j=await manda('livro/comecar',{id,cor:(folhas[L.findIndex(p=>!p.vaga)]||folhas[0])?.cor,paginas:L.map(p=>({p:p.vaga?'':p.id,nm:nomePag(p),tx:texto(p),c:!!p.capa}))}),v=j.v;let i=0,feitas=0;
  const poe=async(n,b,m)=>{const f=new FormData();f.append('id',id);f.append('v',v);f.append('n',n);f.append('arquivo',b,'a');if(m)f.append('mini',m,'m');await api('livro/arquivo',{method:'POST',body:f})};
  const um=async()=>{while(i<folhas.length){const n=i++;await poe(n,folhas[n].b,folhas[n].m);passo(`Enviando ${++feitas} de ${folhas.length}…`)}};await Promise.all([um(),um(),um()]);passo('Enviando o PDF…');await poe('pdf',pdf);
  livro=(await manda('livro/pronto',{id,v})).livro;de=id;troca();
  const e=await escolhe('Versão nova salva na biblioteca',[['ver','Ler e revisar','Só você vê esta versão. Dá para amar páginas e deixar notas.'],['ar',livro.ar?'Sobrescrever a que está para leitura':'Pôr para leitura','Quem abrir gira.guru/lab/hq/ passa a ler esta versão, sem senha.']]);
  if(e==='ver')location.href=`/lab/hq/#/ler/${id}/0/${v}`;if(e==='ar'){livro=(await manda('livro/publicar',{id,v})).livro;troca();diz('Está para leitura em gira.guru/lab/hq/.')}}
function painel(){if(!obra)return null;if(de!==obra.id){livro=null;notas=[];carrega().then(()=>{troca();desenha()}).catch(()=>{})}
  const ab=notas.filter(n=>!n.feita),porPag=[...new Set(ab.map(n=>n.pagina))].map(id=>paginas.find(p=>p.id===id)).filter(Boolean),a=livro?.ar,n=livro?.nova;
  return el('div',{className:'fichalivro'},el('p',{textContent:a?`Para leitura na biblioteca desde ${data(a.desde)}. O que você mudar aqui só aparece lá quando você sobrescrever.`:n?'Há uma versão na biblioteca que só você vê.':'Ainda não está na biblioteca.'}),
    n&&a&&el('p',{className:'nota',textContent:`Versão nova de ${data(n.criada)} esperando: leia, revise e sobrescreva quando quiser.`}),
    el('div',{className:'linha'},(a||n)&&el('a',{className:'botao',href:'/lab/hq/#/l/'+obra.id,textContent:'Ver na biblioteca'}),n&&duas(a?'Sobrescrever a que está para leitura':'Pôr para leitura',a?'Trocar pela versão nova?':'Abrir para todo mundo?',async()=>{livro=(await manda('livro/publicar',{id:obra.id,v:n.v})).livro;troca();diz('Está para leitura em gira.guru/lab/hq/.')})),
    porPag.length>0&&[el('p',{style:'margin-top:12px;font-weight:600',textContent:`Para revisar: ${ab.length} ${ab.length===1?'nota':'notas'}`}),el('div',{className:'linha'},porPag.map(p=>bt(`${nomePag(p)} (${ab.filter(x=>x.pagina===p.id).length})`,()=>{aberta=true;vai(`#/hq/${obra.id}/p/${p.id}`)})))])}
const contaNotas=p=>{const n=notas.filter(x=>x.pagina===p.id&&!x.feita).length;return n?` · ${n} ${n===1?'nota':'notas'}`:''};
// ---- notas sobre a página em edição: um botão no canto, a lista e os pontos numerados no lugar ----
let cx=null;
function desenha(){cx?.remove();cx=null;cancelAnimationFrame(quadroAnima);if(!obra||!pag||alvo||de!==obra.id||/\/anima/.test(location.hash))return;const l=notas.filter(n=>n.pagina===pag.id).sort((a,b)=>a.feita-b.feita||(a.criada<b.criada?-1:1));if(!l.length)return;const ab=l.filter(n=>!n.feita);
  cx=el('div',{},el('button',{className:'revbt',textContent:aberta?'Fechar revisão':ab.length?`Revisão (${ab.length})`:'Revisão feita',ariaExpanded:String(aberta),onclick:()=>{aberta=!aberta;desenha()}}));document.body.append(cx);if(!aberta)return;
  cx.append(el('div',{className:'revcx',role:'region',ariaLabel:'Notas de revisão'},l.map(n=>el('div',{className:'nt'+(n.feita?' feita':'')},el('p',{},!n.feita&&n.x!=null&&el('b',{textContent:ab.indexOf(n)+1+'. '}),n.tx),el('div',{className:'linha',style:'margin-top:6px'},bt(n.feita?'Reabrir':'Resolvida',faz(async()=>{Object.assign(n,(await manda('nota',{id:n.id,feita:!n.feita})).nota);desenha()})),duas('Apagar','Apagar nota?',async()=>{await manda('nota/apagar',{id:n.id});notas=notas.filter(x=>x!==n);desenha()}))))));
  const pins=ab.map((n,i)=>n.x==null?null:[n,el('span',{className:'revpin',textContent:i+1})]).filter(Boolean);cx.append(...pins.map(x=>x[1]));const dono=cx;
  (function segue(){if(cx!==dono)return;const f=[...document.querySelectorAll('#app .a5')].sort((a,b)=>b.clientWidth-a.clientWidth)[0],r=f?.getBoundingClientRect();for(const[n,e]of pins){e.hidden=!r||r.width<150;if(r){e.style.left=r.left+r.width*n.x/100+'px';e.style.top=r.top+r.height*n.y/100+'px'}}quadroAnima=requestAnimationFrame(segue)})()}
let vez=0;const tela=()=>{const m=++vez;queueMicrotask(()=>{if(m!==vez)return;if(obra&&pag&&de!==obra.id)carrega().then(desenha).catch(()=>{});else desenha()})};
return{salva,folha,painel,conta:contaNotas,tela,recarrega};
})();
