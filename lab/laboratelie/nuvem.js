/* =====================================================================
   Nuvem de atuação · laborateliê · Outra Coisa é Possível
   Os quatro realms da gira., ligados aos tipos de projeto e às categorias dos reconhecimentos.

   Partes: atributo parte="topo" | "rede" | "fazemos" (ou várias, na ordem). Ver iniciar().
   Uso (depois do módulo de projetos, que lê a planilha):

     <gira-nuvem></gira-nuvem>
     <script src="/lab/projects-hub/projetos.js" defer></script>
     <script src="/lab/laboratelie/nuvem.js" defer></script>

   Dados: os mesmos do módulo de projetos (window.ocpProjetos.dados), lidos uma vez só.
   Como o globo se forma: os nós ficam numa esfera, em camadas de relação:
     realm — (tipo de projeto | categoria de reconhecimento) — projeto — ano.
   O caminho (não aparece tudo ao mesmo tempo): começa sempre num realm; vai a um tipo ou categoria;
   chega a um projeto (imagem inteira, linha de tempo e letreiro com organização, título, tipo e país);
   segue por ano, tipo ou categoria para outros projetos, preferindo os ainda não vistos; e volta por
   um tipo ou categoria até um realm diferente do inicial. Os fios percorridos ficam tingidos com a cor
   do realm de cada viagem. O globo gira de um ponto ao outro.
   Clicar no globo pausa ou continua; clicar no cartão do projeto abre o projeto.
   Tempos (em montar): DUR (pontos), DUR_PROJ (projetos), VOO (entre eles), VIDA (quanto o fio dura).
   O mapa se revela em volta do foco (VISAO) e some longe dele. O próximo realm é sempre o menos visitado.
   Embaixo, um letreiro com as categorias de reconhecimento, imagens e 🏆 {n}X (vitórias por categoria).
   ===================================================================== */
(() => {
// perguntas de cada projeto (coluna "question" da aba de projetos); lidas da planilha, com esta cópia de reserva
const PLANILHA_PROJETOS = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRHS_E6qH44g4yZ6OEt8Vvqh5S4KGSmCEq4H5tQt6bVwQU1jBu6C3qrdowUGY_1WplSl_SDvGLihpQd/pub?gid=0&single=true&output=csv";
const PERGUNTAS_RESERVA = {"P-202601": "What changes in society [when dreams become data]?", "P-201903": "How does society change [when anyone is searchable by their likeness]?", "P-2026111": "How do [financial products and services change in a post-AI era]?", "P-202401": "What changes in society [when digital contact lenses become the primary interface]?", "P-201801": "How might we fast-prototype [the futures of businesses shaped by emerging technologies]?", "P-202402": "How might we [reshape a technology consultancy for the post-AI era]?", "P-202501": "Which [signals and drivers are shaping a post-AI world]?", "P-202001": "How might we fast-prototype [the futures of industries shaped by emerging technologies]?", "P-202301": "How might we showcase [new value streams and possibilities for businesses in a post-AI era]?", "P-202101": "How do we design a narrative framework that [uncover transformation opportunities and maps a desirable path to a future vision]?", "P-202002": "How can we design [a tactile way for participants to collide signals and trends]?", "P-202502": "How might foresight processes [begin with intuition and imagination rather than data]?", "P-202302": "How do we evaluate [AI's capacity to read signals, extrapolate trends, and build future scenarios]?", "P-201701": "How might we [redesign how hiring systems interpret motherhood on a resume]?", "P-202503": "How might companies [redesign work around human-AI augmentation rather than headcount reduction]?", "P-201501": "How can we make remote [micro-volunteering accessible and high-impact for local communities]?", "P-202003": "What systems do we need so [the lessons of the last pandemic aren't lost before the next]?", "P-201702": "How can we replace flat ticket pricing with [fairness-based models in culture and education]?", "P-201703": "How can we design tools that help [families and educators discuss gender diversity for young children]?", "P-201704": "How might we help writers [overcome creative block to advance existing stories or start new ones]?", "P-201901": "How might we intertwine [fiction and interviews to explore youth mental health]?", "P-201904": "What happens to society when [omniscience and behavioral steering become automated infrastructure]?", "P-202004": "When a wealthy young woman loses her fortune, [how might her reaction to poverty reshape a nation]?", "P-202102": "What do uniquely [Brazilian dystopias look like]?", "P-201905": "How do UX and UI design paradigms shift [when conversation becomes the primary interface]?"};
// "A New ___ is Possible": a palavra troca, nesta ordem (edite aqui)
// a faixa fixa de números do topo; n é um número fixo ou uma contagem da planilha:
//   "lab" (anos desde ANO_DO_LAB) · "projetos" · "vitorias" (Winner) · "internacionais" (fora do Brasil) · "paises"
const ANO_DO_LAB = 2016;
const NUMEROS_FIXOS = [
  { texto: "{n} years of lab", n: "lab" },
  { texto: "+{n} projects", n: "projetos" },
  { texto: "{n} awards", n: "vitorias" },
  { texto: "{n} international accolades", n: "internacionais" },
  { texto: "+{n} years in futures design", n: 7 },
  { texto: "reaching more than {n} countries", n: "paises" },
];
const PALAVRAS = ["Way", "Product", "Service", "Process", "Structure", "Experience", "Metric", "System", "Outcome", "Vision", "Future", "Design", "Brand", "Idea", "Media"];
const PALAVRA_TEMPO = 2200; // ms entre trocas
const SLOGANS = ["Futures-Oriented Creativity", "Futures-Informed Creativity"];
const PASSO = 2800;   // quanto tempo o caminhante fica em cada ponto (ms)

const ESTILO = `
:host{display:block;--papel:#fbf8f4;--tinta:#141414;--mata:#1b211d;--suave:#5c5852;--fio:#141414;
  --rosa:#ffc4e1;--rosa-vivo:#ff3d9a;--ouro:#ffe78f;--ouro-vivo:#ffc414;--cobalto:#c7d0ff;--cobalto-vivo:#2a3cff;--vermelho:#ffbfb5;--vermelho-vivo:#ff3b2f;--turquesa:#9ff4ef;--turquesa-vivo:#00d2d3;--verde:#c3f5a6;--verde-vivo:#2fcf5a;--violeta:#e0c9ff;--violeta-vivo:#a855ff;
  --grotesca:"Instrument Sans","Helvetica Neue",Arial,sans-serif;--serifa:"Cormorant Garamond",Garamond,Georgia,serif;--mono:"Courier Prime","Courier New",monospace;
  --curva-portal:cubic-bezier(0.7,0,0.2,1);--curva-pouso:cubic-bezier(0.2,0.7,0.2,1);--tempo-abre:700ms;--tempo-fecha:450ms}
*{box-sizing:border-box;margin:0;padding:0}
.raiz{background:var(--papel);color:var(--tinta);font-family:var(--grotesca);-webkit-font-smoothing:antialiased;overflow:hidden}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
.versal{font-size:12px;line-height:1.3;font-weight:500;letter-spacing:.12em;text-transform:uppercase}

/* topo: o mesmo do mapa da biblioteca */
.topo{display:flex;flex-direction:column;align-items:center;gap:10px;padding:clamp(10px,1.4vw,18px) 16px 0;text-align:center}
/* a abertura: "gira. presents" e, por cima, o laborateliê, que fica */
.marca{display:grid;place-items:center;min-height:clamp(56px,5vw,72px)}
.marca > div{grid-area:1/1;display:flex;align-items:center;justify-content:center;gap:12px}
.m-lab{flex-direction:column;gap:10px!important;background:var(--mata);clip-path:inset(100% 0 0 0);padding:4px 24px}
.marca[data-lab] .m-lab{clip-path:inset(0 0 0 0);transition:clip-path var(--tempo-abre) var(--curva-portal)}
.marca[data-lab] .m-gira{opacity:0;transform:translateY(-12px);transition:opacity var(--tempo-fecha) var(--curva-portal) .25s,transform var(--tempo-fecha) var(--curva-portal) .25s}
.m-gira{animation:sobe-g var(--tempo-abre) var(--curva-pouso) both}
@keyframes sobe-g{from{opacity:0;transform:translateY(14px)}}
.logo-gira{display:block;height:clamp(46px,4.6vw,66px);aspect-ratio:814/350;background:var(--vermelho-vivo);-webkit-mask:url(https://gira.guru/lab/repo/images/logo-gira.png) center/contain no-repeat;mask:url(https://gira.guru/lab/repo/images/logo-gira.png) center/contain no-repeat}
.m-gira em{font-family:var(--serifa);font-style:italic;font-weight:400;font-size:clamp(22px,2vw,30px);color:var(--papel)}
.assinatura{font-size:15px;font-weight:500;letter-spacing:-.01em;line-height:1}
.fagulha{width:34px;height:34px;overflow:visible}
.fagulha path{fill:var(--tinta);transform-box:fill-box;transform-origin:center;animation:corte-a 2400ms step-end infinite}
.fagulha .t2{animation-name:corte-b}
@keyframes corte-a{0%{transform:rotate(0)}12.5%{transform:rotate(40deg)}25%{transform:rotate(-25deg)}37.5%{transform:rotate(90deg)}50%{transform:rotate(15deg)}62.5%{transform:rotate(-60deg)}75%{transform:rotate(120deg)}87.5%{transform:rotate(-15deg)}}
@keyframes corte-b{0%{transform:rotate(0)}12.5%{transform:rotate(-35deg)}25%{transform:rotate(20deg)}37.5%{transform:rotate(-80deg)}50%{transform:rotate(45deg)}62.5%{transform:rotate(10deg)}75%{transform:rotate(-110deg)}87.5%{transform:rotate(30deg)}}
.titulo{font-size:clamp(30px,5vw,64px);line-height:.95;font-weight:500;letter-spacing:-.045em}
.palavra{position:relative;display:inline-flex;overflow:hidden;vertical-align:bottom;padding:0 0 .08em .02em;margin-bottom:-.08em;transition:width var(--tempo-abre) var(--curva-portal)}
.palavra span{display:inline-block;white-space:nowrap}
.palavra span.entra{animation:p-entra var(--tempo-abre) var(--curva-pouso) both}
.palavra span.sai{animation:p-sai var(--tempo-fecha) var(--curva-portal) both}
@keyframes p-entra{from{transform:translateY(100%);opacity:0}to{transform:none;opacity:1}}
@keyframes p-sai{to{transform:translateY(-100%);opacity:0}}
.numeros-fixos{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));background:var(--mata);color:var(--papel);border-bottom:1px solid var(--papel)}
.nf{display:flex;flex-direction:column;justify-content:flex-end;gap:4px;padding:18px clamp(12px,1.6vw,24px) 16px;border-left:1px solid var(--papel)}
.nf:first-child{border-left:0}
.nf b{font-size:clamp(34px,4vw,60px);line-height:.9;font-weight:500;letter-spacing:-.045em;color:var(--rosa)}
.nf span{font-size:14px;line-height:1.25}
.raiz:has(.topo){background:var(--mata);color:var(--papel)}
/* no topo, uma faixa só: o degradê das cores dos realms, correndo pelos pares */
.degrade{height:6px;background:linear-gradient(90deg in oklch,var(--rosa-vivo),var(--vermelho-vivo),var(--cobalto-vivo),var(--ouro-vivo),var(--rosa-vivo),var(--vermelho-vivo));background-size:300% 100%;animation:degrade 14s linear infinite}
@keyframes degrade{to{background-position:-150% 0}}
.topo{padding-bottom:22px}
.topo .fagulha path{fill:var(--papel)}
.topo .sub{color:var(--papel)}
.realms-topo{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:4px 6px;padding:0 16px;list-style:none}
.realms-topo li{display:flex;align-items:center;height:28px;padding:0 28px 1px 12px;background:var(--t);color:var(--tinta);clip-path:polygon(0 0,100% 0,calc(100% - 16px) 100%,0 100%);font-size:13px;font-weight:500;letter-spacing:-.01em;transition:background var(--tempo-fecha) var(--curva-portal),color var(--tempo-fecha) var(--curva-portal)}
.realms-topo li[data-on]{height:34px;background:var(--tv);color:var(--stv,var(--tinta));transition-duration:var(--tempo-abre)}
.titulo em{font-family:var(--serifa);font-style:italic;font-weight:400;letter-spacing:-.02em}
.sub{margin-top:6px;font-family:var(--mono);font-size:clamp(11px,1.2vw,13px);letter-spacing:.16em;text-transform:uppercase;text-align:center;transition:opacity .6s}

/* o globo de relações: gira de um ponto a outro; só o caminho aparece */
.palco{position:relative;height:max(640px,100svh);margin-top:8px;overflow:hidden;cursor:pointer}
#fios{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.no{position:absolute;left:0;top:0;will-change:transform,opacity;text-align:left;line-height:1.15;pointer-events:none;transition:opacity var(--tempo-fecha) var(--curva-portal)}
/* realm: bloco de cor (pastel; vivo quando é o ponto atual) */
.k-realm{padding:6px 10px 7px;background:var(--t);font-size:13px;font-weight:500;letter-spacing:-.01em;white-space:nowrap}
.k-realm[data-foco]{padding:10px 14px 11px;background:var(--tv);color:var(--stv,var(--tinta));font-size:clamp(20px,2.2vw,30px);letter-spacing:-.025em}
/* tipo, categoria, ano */
.k-tipo,.k-cat{display:flex;align-items:flex-start;gap:6px;max-width:220px;padding:3px 6px;background:var(--papel);font-size:13px;font-weight:500}
.k-tipo::before{content:"";flex:none;width:8px;height:8px;margin-top:4px;box-shadow:inset 0 0 0 1px var(--tinta)}
.k-cat::before{content:"";flex:none;width:8px;height:8px;margin-top:4px;background:var(--tinta);transform:rotate(45deg) scale(.8)}
.k-cat .trofeu{flex:none;font-family:var(--mono);font-size:11px;font-weight:400}
.k-ano{padding:3px 7px 4px;box-shadow:inset 0 0 0 1px var(--tinta);background:var(--papel);font-family:var(--mono);font-size:13px}
.no[data-foco].k-tipo,.no[data-foco].k-cat{max-width:min(420px,80vw);padding:8px 12px 9px;font-size:clamp(20px,2.2vw,30px);letter-spacing:-.025em;box-shadow:inset 0 0 0 1px var(--tinta)}
.no[data-foco].k-tipo::before,.no[data-foco].k-cat::before{width:12px;height:12px;margin-top:.45em}
.no[data-foco].k-ano{padding:8px 12px 9px;font-size:clamp(20px,2.2vw,30px)}
.k-rot{display:block;font-family:var(--grotesca);font-size:11px;font-weight:500;letter-spacing:.12em;text-transform:uppercase;color:var(--suave);margin-bottom:4px}
/* rastro: projetos já visitados viram miniaturas */
.k-proj{width:44px;padding:2px;background:var(--papel);box-shadow:inset 0 0 0 1px var(--tinta)}
.k-proj img{display:block;width:100%;height:auto}
/* o projeto atual: imagem inteira, linha de tempo e letreiro */
.cartao{position:absolute;left:0;top:0;z-index:6;display:flex;flex-direction:column;align-items:flex-start;will-change:transform,opacity;opacity:0;transition:opacity var(--tempo-abre) var(--curva-pouso);cursor:pointer}
.cartao[data-on]{opacity:1}
.aba-ano{display:inline-flex;align-items:flex-end;height:26px;padding:0 26px 4px 10px;background:var(--mata);color:var(--ouro-vivo);font-family:var(--mono);font-size:14px;clip-path:polygon(0 0,calc(100% - 14px) 0,100% 100%,0 100%)}
.miolo{display:grid;grid-template-columns:auto;background:var(--papel);box-shadow:inset 0 0 0 1px var(--tinta);padding:6px}
.cartao img{display:block;width:auto;height:auto;max-width:min(320px,62vw);max-height:min(46vh,420px)}
.tempo{height:3px;margin-top:6px;background:rgba(20,20,20,.12);overflow:hidden}
.tempo i{display:block;height:100%;width:100%;background:var(--c,var(--tinta));transform-origin:left;transform:scaleX(0)}
.cartao[data-on] .tempo i{animation:corre var(--dur,6s) linear forwards}
@keyframes corre{to{transform:scaleX(1)}}
.letreiro{width:0;min-width:100%;overflow:hidden;margin-top:6px}
.letreiro div{display:flex;width:max-content;align-items:center;gap:14px;animation:passa 5.2s linear infinite}
.letreiro div > span{display:inline-flex;align-items:center;gap:14px;white-space:nowrap;font-size:13px;font-weight:500}
.letreiro div > span::after{content:"";width:5px;height:5px;background:var(--tinta)}
.letreiro img{height:16px;width:auto;max-width:80px;filter:brightness(0)}
.letreiro .mono{font-family:var(--mono);font-weight:400}
@keyframes passa{to{transform:translateX(-50%)}}
.cartao:hover .miolo{box-shadow:inset 0 0 0 2px var(--tinta)}
/* ao lado do projeto: a pergunta (esquerda) e os laureis (direita) */
.lado{position:absolute;top:50%;z-index:8;width:min(30vw,440px);padding:14px 16px 16px;background:var(--papel);opacity:0;pointer-events:none;transition:opacity var(--tempo-abre) var(--curva-pouso),transform var(--tempo-abre) var(--curva-pouso)}
.lado[data-on]{opacity:1}
.pergunta{left:clamp(16px,3vw,48px);transform:translate(-14px,-50%)}
.pergunta[data-on]{transform:translate(0,-50%)}
.pergunta p{font-size:clamp(26px,2.9vw,46px);line-height:1.04;font-weight:500;letter-spacing:-.035em;text-wrap:balance}
.pergunta mark{background:var(--t,var(--rosa));color:inherit;padding:0 .12em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.pergunta .versal{display:block;margin-bottom:12px;color:var(--suave)}
/* laureis colados no projeto: 1 à direita · 2 em cima · 3 embaixo · 4 em cima · o resto à direita */
.lr-grupo{position:absolute;left:0;top:0;z-index:8;display:flex;gap:10px 18px;opacity:0;pointer-events:none;transition:opacity var(--tempo-abre) var(--curva-pouso)}
.lr-grupo[data-on]{opacity:1}
.lr-dir{flex-direction:column;align-items:flex-start}
.lr-cima,.lr-baixo{flex-direction:row;align-items:center}
.laurel{display:flex;align-items:center;gap:6px;padding:4px 6px;background:var(--papel);color:var(--tinta);text-align:center}
.laurel .ramo{width:32px;height:80px;flex:none}
.laurel .ramo.dir{transform:scaleX(-1)}
.laurel-txt{display:flex;flex-direction:column;align-items:center;width:max-content;max-width:240px;line-height:1.1}
.lr-res{font-size:11px;font-weight:500;letter-spacing:.12em;text-transform:uppercase;padding:2px 6px;background:var(--c)}
.lr-tit{font-size:18px;font-weight:500;letter-spacing:-.015em;margin-top:5px;text-wrap:balance}
.lr-cat{font-family:var(--serifa);font-style:italic;font-size:16px;margin-top:1px}
.lr-loc{font-family:var(--mono);font-size:11px;margin-top:3px}
.lr-mais{font-family:var(--mono);font-size:12px;color:var(--suave);background:var(--papel);padding:2px 6px}
/* legenda e estado */
.chave{position:absolute;left:clamp(12px,2vw,28px);bottom:clamp(12px,2vw,24px);display:flex;flex-wrap:wrap;gap:6px 14px;max-width:calc(100% - 24px);padding:8px 10px;background:var(--papel);box-shadow:inset 0 0 0 1px var(--tinta);z-index:7}
.chave span{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:500;letter-spacing:.12em;text-transform:uppercase}
.chave i{display:inline-block;width:10px;height:10px}
.estado{position:absolute;right:clamp(12px,2vw,28px);bottom:clamp(12px,2vw,24px);z-index:7;padding:7px 10px;background:var(--mata);color:var(--ouro-vivo);font-size:11px;font-weight:500;letter-spacing:.12em;text-transform:uppercase;opacity:0;transition:opacity var(--tempo-fecha)}
.estado[data-on]{opacity:1}
.carregando{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--mono);font-size:14px;color:var(--suave)}

/* letreiro: o que fazemos, em categorias */
.oque{padding:clamp(20px,3vw,40px) 0 clamp(28px,4vw,56px);border-top:1px solid var(--fio)}
.oque-rot{padding:0 clamp(16px,2vw,28px) 14px}
.faixa{overflow:hidden;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.faixa[data-arrastando]{cursor:grabbing}
.faixa + .faixa{margin-top:clamp(6px,1vw,14px)}
.trilho{display:flex;align-items:center;width:max-content;will-change:transform}
.cat{display:inline-flex;align-items:center;gap:clamp(10px,1.2vw,18px);padding-right:clamp(18px,2vw,32px);white-space:nowrap}
.cat .nome{font-size:clamp(24px,3.2vw,46px);line-height:1;font-weight:400;letter-spacing:-.03em}
.cat .par{font-size:clamp(24px,3.2vw,46px);line-height:1;font-weight:300;color:var(--suave)}
.cat .trofeu{align-self:flex-start;margin-top:.3em;font-family:var(--mono);font-size:clamp(13px,1.2vw,16px);color:var(--tinta)}
.cat img{display:block;height:var(--h,48px);width:auto;max-width:120px;object-fit:cover}
/* feixe: as linhas dos quatro realms, do papel para a mata do módulo de projetos */
.feixe{display:flex;flex-direction:column}.feixe i{display:block;height:8px}
@media (max-width:760px){
  .numeros-fixos{grid-template-columns:repeat(2,minmax(0,1fr))}
  .nf{border-left:0;border-top:1px solid var(--papel)}
  .nf:nth-child(-n+2){border-top:0}
  .nf:nth-child(even){border-left:1px solid var(--papel)}
  .pergunta{top:clamp(12px,3vw,24px);left:12px;right:12px;width:auto;transform:none!important}
  .pergunta p{font-size:22px}
  .lr-grupo{display:none}
  .cartao img{max-width:58vw;max-height:36vh}
  .chave{display:none}
}
@media (prefers-reduced-motion:reduce){.fagulha path{animation:none}*{transition:none!important}}
`;

const RAMO = (() => {
  const cx = 46, cy = 50, r = 38, f = [];
  for (let i = 0; i < 9; i++) {
    const th = (112 + i * 16) * Math.PI / 180, x = cx + r * Math.cos(th), y = cy + r * Math.sin(th), tg = Math.atan2(Math.cos(th), -Math.sin(th)) * 180 / Math.PI;
    [40, -40].forEach(d => f.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="7.5" ry="3" transform="rotate(${(tg + d).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)}) translate(-5 0)"/>`));
  }
  const a0 = 104 * Math.PI / 180, a1 = 248 * Math.PI / 180;
  return `<svg class="ramo" viewBox="0 0 48 100" aria-hidden="true"><path d="M${(cx + r * Math.cos(a0)).toFixed(1)},${(cy + r * Math.sin(a0)).toFixed(1)} A${r},${r} 0 0 1 ${(cx + r * Math.cos(a1)).toFixed(1)},${(cy + r * Math.sin(a1)).toFixed(1)}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><g fill="currentColor">${f.join("")}</g></svg>`;
})();
const TROFEU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5A3.5 3.5 0 0 1 16.5 11"/><path d="M12 14v4M8 21h8M9 18h6v3H9z"/></svg>';
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function csvLinhas(t) {
  const L = []; let l = [], f = "", q = false; t = String(t || "").replace(/^\uFEFF/, "");
  for (let i = 0; i < t.length; i++) { const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ",") { l.push(f); f = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && t[i + 1] === "\n") i++; l.push(f); f = ""; L.push(l); l = []; } else f += c; }
  l.push(f); L.push(l); return L.filter(x => x.some(v => v.trim()));
}
const sorteia = a => a[Math.floor(Math.random() * a.length)];
const embaralha = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ================= A REDE ================= */
// camadas: realm — (tipo de projeto | categoria de reconhecimento) — projeto — ano
function rede(M, API) {
  const nos = new Map(), arestas = new Map();
  const no = (k, tipo, nome, extra) => { if (!nos.has(k)) nos.set(k, Object.assign({ k, tipo, nome, viz: new Set(), projetos: new Set(), vitorias: 0 }, extra)); return nos.get(k); };
  const liga = (a, b) => { if (a === b || a.viz.has(b.k)) return; a.viz.add(b.k); b.viz.add(a.k); arestas.set(a.k < b.k ? a.k + "|" + b.k : b.k + "|" + a.k, [a, b]); };
  API.REALMS.forEach(r => no("R:" + r.nome, "realm", r.nome, { realm: r }));
  M.projetos.forEach(p => {
    const P = no("P:" + p.cod, "proj", p.titulo, { p });
    const rs = API.realmsDe(p).map(r => no("R:" + r.nome, "realm", r.nome, { realm: r }));
    const meio = [];
    if (p.tipo) meio.push(no("T:" + p.tipo.toLowerCase(), "tipo", p.tipo));
    p.recs.forEach(x => { if (!x.categoria) return; const C = no("C:" + x.categoria.toLowerCase(), "cat", x.categoria); if (API.ehVitoria(x.reconhecimento)) C.vitorias++; meio.push(C); });
    meio.forEach(m => { m.projetos.add(p); liga(m, P); rs.forEach(r => liga(r, m)); });
    if (p.ano) { const A = no("A:" + p.ano, "ano", p.ano); A.projetos.add(p); liga(A, P); }
    rs.forEach(r => r.projetos.add(p));
  });
  return { nos: [...nos.values()].filter(n => n.viz.size), arestas };
}

/* ================= COMPONENTE ================= */
function iniciar(HOST) {
  const ROOT = HOST.attachShadow({ mode: "open" });
  // partes: este arquivo dá três módulos, escolhidos pelo atributo parte (padrão: os três, nesta ordem)
  //   topo    → logo, "A New ___ is Possible", slogans, realms e a faixa fixa de números
  //   rede    → o globo de relações (realms, tipos, categorias, projetos, anos)
  //   fazemos → "What have we done": a lista dupla de categorias
  const PARTES = (HOST.getAttribute("parte") || "topo rede fazemos").toLowerCase().split(/[\s,;]+/).filter(Boolean);
  const HTML = {
    topo: `  <div class="degrade" aria-hidden="true"></div>
  <div class="topo">
    <div class="marca" id="marca">
      <div class="m-gira" aria-hidden="true"><span class="logo-gira" role="img" aria-label="gira."></span><em>presents</em></div>
      <div class="m-lab"><span class="assinatura">laborateliê</span><svg class="fagulha" viewBox="0 0 100 100" aria-hidden="true"><path class="t1" d="M53 8L91 72H15Z"/><path class="t2" d="M43 94L9 36H77Z"/></svg></div>
    </div>
    <p class="titulo">A New <span class="palavra" id="palavra"><span>${PALAVRAS[0]}</span></span> <em>is Possible</em></p>
    <p class="sub" id="sub">${SLOGANS[0]}</p>
  </div>
`,
    rede: `  <div class="palco" id="palco" aria-label="What gira. does: realms, years, organizations, project types, recognition categories and projects">
    <canvas id="fios" aria-hidden="true"></canvas>
    <p class="carregando" id="carregando">[loading]</p>
    <div class="chave" aria-hidden="true"><span><i style="background:#ff3d9a"></i><i style="background:#ff3b2f;margin-left:-4px"></i><i style="background:#6f7dff;margin-left:-4px"></i><i style="background:#ffc414;margin-left:-4px"></i>Realm</span><span><i style="box-shadow:inset 0 0 0 1px #141414"></i>Project type</span><span><i style="background:#141414;transform:rotate(45deg) scale(.8)"></i>Recognition category</span><span><i style="box-shadow:inset 0 0 0 1px #141414;width:22px"></i>Year</span><span><i style="box-shadow:inset 0 0 0 2px #141414;width:14px;height:14px"></i>Project</span></div>
    <p class="estado" id="estado" role="status"></p>
  </div>
  <div class="feixe" aria-hidden="true"><i style="background:var(--rosa)"></i><i style="background:var(--vermelho)"></i><i style="background:var(--cobalto)"></i><i style="background:var(--ouro)"></i><i style="background:var(--rosa-vivo)"></i><i style="background:var(--vermelho-vivo)"></i><i style="background:var(--cobalto-vivo)"></i><i style="background:var(--ouro-vivo)"></i></div>
`,
    fazemos: `  <div class="feixe" aria-hidden="true"><i style="background:var(--rosa)"></i><i style="background:var(--vermelho)"></i><i style="background:var(--cobalto)"></i><i style="background:var(--ouro)"></i><i style="background:var(--rosa-vivo)"></i><i style="background:var(--vermelho-vivo)"></i><i style="background:var(--cobalto-vivo)"></i><i style="background:var(--ouro-vivo)"></i></div>
  <section class="oque" aria-label="Recognition categories">
    <p class="oque-rot versal">What have we done</p>
    <div class="faixa" id="f1"><div class="trilho"></div></div>
    <div class="faixa" id="f2"><div class="trilho"></div></div>
  </section>
`,
  };
  ROOT.innerHTML = `<style>${ESTILO}</style><div class="raiz" lang="en">${PARTES.map(k => HTML[k] || "").join("")}</div>`;
  const $ = id => ROOT.getElementById(id);
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // a palavra do título troca de baixo para cima (o movimento da marca é vertical)
  // a troca contada: primeiro "gira. presents", depois o laborateliê cobre e fica
  if ($("marca")) { const m = $("marca"); if (reduz) m.setAttribute("data-lab", ""); else setTimeout(() => m.setAttribute("data-lab", ""), 2200); }
  if ($("palavra")) { let k = 0; const caixa = $("palavra");
    const mede = el => { const t = el.cloneNode(true); t.className = ""; t.style.cssText = "position:absolute;visibility:hidden"; caixa.appendChild(t); const w = t.offsetWidth; t.remove(); return w; };
    caixa.style.width = mede(caixa.firstElementChild) + 6 + "px"; // folga para a última letra não ser cortada
    if (!reduz && PALAVRAS.length > 1) setInterval(() => {
      if (document.hidden) return;
      k = (k + 1) % PALAVRAS.length;
      const velha = caixa.firstElementChild, nova = document.createElement("span");
      nova.textContent = PALAVRAS[k];
      caixa.style.width = mede(nova) + 6 + "px";
      velha.className = "sai"; velha.style.position = "absolute";
      nova.className = "entra"; caixa.appendChild(nova);
      setTimeout(() => velha.remove(), 500);
    }, PALAVRA_TEMPO); }
  // slogans alternando, como no mapa da biblioteca
  if ($("sub")) { let k = 0; const sub = $("sub");
    if (!reduz) setInterval(() => { k = (k + 1) % SLOGANS.length; sub.style.opacity = 0; setTimeout(() => { sub.textContent = SLOGANS[k]; sub.style.opacity = 1; }, 600); }, 5200); }

  if ($("realms-topo")) document.addEventListener("gira:realm", e => ROOT.querySelectorAll("#realms-topo li").forEach(li => li.toggleAttribute("data-on", li.dataset.r === e.detail)));
  const espera = () => new Promise(ok => { const t = () => window.ocpProjetos && window.ocpProjetos.dados ? ok(window.ocpProjetos) : setTimeout(t, 50); t(); });
  espera().then(API => API.dados.then(M => montar(M, API)));

  function montar(M, API) {
    if ($("numeros-fixos")) numerosFixos(M, API);
    const { nos } = rede(M, API);
    if ($("palco")) montarRede(M, API);
    if ($("f1")) montarFazemos(M, API, nos);
  }

  // a faixa fixa de números (edite NUMEROS_FIXOS no começo do arquivo)
  function numerosFixos(M, API) {
    const recs = [...new Map(M.projetos.flatMap(p => p.recs).map(r => [r.cod, r])).values()];
    const paises = new Set([...recs.map(r => r.lugar), ...M.projetos.flatMap(p => p.lugares)].filter(l => l && !String(l.chave).startsWith("R:")).map(l => l.chave));
    const conta = {
      lab: new Date().getFullYear() - ANO_DO_LAB,
      projetos: M.projetos.length,
      vitorias: recs.filter(r => API.ehVitoria(r.reconhecimento)).length,
      internacionais: recs.filter(r => r.lugar ? r.lugar.chave !== "BR" : !/^(brazil|brasil)$/i.test(r.pais)).length,
      paises: paises.size,
    };
    $("numeros-fixos").innerHTML = NUMEROS_FIXOS.map(l => {
      const n = typeof l.n === "number" ? l.n : conta[l.n] || 0; if (!n) return "";
      const t = (n === 1 && l.um) || l.texto, m = t.match(/^(.*?)(\S*\{n\}\S*)(.*)$/);
      if (!m) return `<p class="nf"><span>${esc(t)}</span></p>`;
      return `<p class="nf">${m[1].trim() ? `<span>${esc(m[1].trim())}</span>` : ""}<b>${esc(m[2].replace("{n}", n))}</b>${m[3].trim() ? `<span>${esc(m[3].trim())}</span>` : ""}</p>`;
    }).join("");
  }

  function montarRede(M, API) {
    $("carregando").remove();
    const { nos, arestas } = rede(M, API), palco = $("palco"), cv = $("fios"), cx = cv.getContext("2d");
    const porK = new Map(nos.map(n => [n.k, n])), realms = nos.filter(n => n.tipo === "realm" && n.viz.size);
    const rad = Math.PI / 180;
    // tempos (já 1,75× mais rápidos): parada nos pontos, nos projetos, voo entre eles, vida dos fios
    const DUR = 1500, DUR_PROJ = 5200, VOO = 650, VIDA = 9000, GIRO = .0105;
    const VISAO = Math.cos(34 * rad); // até onde o mapa se revela em volta do foco
    let W = 0, H = 0, dpr = 1, R = 100, lon0 = 0, lat0 = 10, voo = null, parado = false, timer = 0;

    // ---- os nós numa esfera: realms afastados, o resto puxado pelos seus vizinhos ----
    const norm = v => { const d = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / d, v[1] / d, v[2] / d]; };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const TETRA = [[1, 1, .3], [-1, -1, .3], [-1, 1, -.5], [1, -1, -.5]].map(norm);
    nos.forEach(n => { n.v = n.tipo === "realm" ? TETRA[Math.max(0, realms.indexOf(n)) % 4] : norm([Math.random() - .5, Math.random() - .5, Math.random() - .5]); });
    const lista = [...arestas.values()];
    const POEIRA = []; { const N = 700, g = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < N; i++) { const z = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - z * z); POEIRA.push([Math.cos(g * i) * r, Math.sin(g * i) * r, z]); } }
    for (let it = 0; it < 420; it++) {
      const a = 1 - it / 420, F = nos.map(() => [0, 0, 0]);
      for (let i = 0; i < nos.length; i++) for (let j = i + 1; j < nos.length; j++) {
        const u = nos[i].v, w = nos[j].v, d = [u[0] - w[0], u[1] - w[1], u[2] - w[2]], d2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + 1e-3, f = .0022 / d2;
        for (let k = 0; k < 3; k++) { F[i][k] += d[k] * f; F[j][k] -= d[k] * f; }
      }
      lista.forEach(([u, w]) => { const iu = nos.indexOf(u), iw = nos.indexOf(w); for (let k = 0; k < 3; k++) { const d = (w.v[k] - u.v[k]) * .018; F[iu][k] += d; F[iw][k] -= d; } });
      nos.forEach((n, i) => { if (n.tipo === "realm") return; n.v = norm([n.v[0] + F[i][0] * a, n.v[1] + F[i][1] * a, n.v[2] + F[i][2] * a]); });
    }
    nos.forEach(n => { n.lat = Math.asin(n.v[2]) / rad; n.lon = Math.atan2(n.v[1], n.v[0]) / rad; });

    // ---- rótulos: aparecem e somem conforme o foco anda (como um mapa que se revela) ----
    const rotulos = new Map();
    function rotulo(n) {
      let r = rotulos.get(n.k);
      if (!r) {
        const el = document.createElement("div"); el.className = "no k-" + n.tipo;
        if (n.tipo === "realm") { el.style.cssText = `--t:${n.realm.t};--tv:${n.realm.tv};--stv:${n.realm.sobreVivo || "var(--tinta)"}`; el.textContent = n.nome; }
        else if (n.tipo === "ano") el.textContent = n.nome;
        else if (n.tipo === "tipo") el.innerHTML = `<span>${esc(n.nome)}</span>`;
        else if (n.tipo === "cat") el.innerHTML = `<span>${esc(n.nome)}</span>${n.vitorias ? `<span class="trofeu">${TROFEU}${n.vitorias}X</span>` : ""}`;
        else el.innerHTML = n.p.imagens[0] ? `<img src="${esc(n.p.imagens[0])}" alt="" loading="lazy">` : `<span>${esc(n.nome)}</span>`;
        el.style.opacity = 0;
        palco.appendChild(el); r = { el, n, a: 0 }; rotulos.set(n.k, r);
      }
      return r;
    }
    nos.forEach(rotulo);
    const cartao = document.createElement("div"); cartao.className = "cartao"; palco.appendChild(cartao);
    const ladoP = document.createElement("div"); ladoP.className = "lado pergunta"; ladoP.setAttribute("aria-live", "polite"); palco.appendChild(ladoP);
    const LG = { dir: null, cima: null, baixo: null };
    Object.keys(LG).forEach(k => { const g = document.createElement("div"); g.className = "lr-grupo lr-" + k; palco.appendChild(g); LG[k] = g; });
    const ladoL = { removeAttribute: () => Object.values(LG).forEach(g => g.removeAttribute("data-on")) };
    let PERGUNTAS = Object.assign({}, PERGUNTAS_RESERVA);
    fetch(PLANILHA_PROJETOS + "&t=" + Date.now(), { cache: "no-store" }).then(r => r.ok ? r.text() : "").then(t => {
      const linhas = csvLinhas(t); if (!linhas.length) return;
      const cab = linhas[0].map(h => h.trim().toLowerCase()), ic = cab.indexOf("#"), iq = cab.indexOf("question");
      if (ic < 0 || iq < 0) return;
      linhas.slice(1).forEach(l => { if (l[ic] && l[iq]) PERGUNTAS[l[ic].trim()] = l[iq].trim(); });
    }).catch(() => {});
    cartao.addEventListener("click", e => { e.stopPropagation(); if (cartao.dataset.p) location.hash = cartao.dataset.p; });
    palco.addEventListener("click", () => {
      parado = !parado;
      $("estado").textContent = parado ? "Paused · click to continue" : "";
      $("estado").toggleAttribute("data-on", parado);
      cartao.querySelectorAll(".tempo i,.letreiro div").forEach(x => x.style.animationPlayState = parado ? "paused" : "running");
      if (!parado) agenda(300); else clearTimeout(timer);
    });
    const medir = () => { W = palco.clientWidth; H = palco.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; R = Math.min(W * .46, H * .44); };
    new ResizeObserver(medir).observe(palco); medir();

    // ---- o caminho ----
    const vistos = new Set(), visitasRealm = new Map(realms.map(r => [r.k, 0]));
    const fios = new Map(); // aresta → { cor, t } : os fios percorridos, que somem com o tempo
    let atual = null, antes = null, origem = null, destino = null, nProj = 0, alvo = 3, voltando = false, rastro = [], passando = null;
    const viz = (n, f) => [...n.viz].map(k => porK.get(k)).filter(m => m && f(m));
    const novos = n => [...n.projetos].filter(p => !vistos.has(p.cod)).length;
    function escolhe(l) {
      const peso = m => 1 + (m.tipo === "proj" ? (vistos.has(m.p.cod) ? 0 : 6) : novos(m) * 2);
      const t = l.reduce((s, m) => s + peso(m), 0); let r = Math.random() * t;
      for (const m of l) { r -= peso(m); if (r <= 0) return m; } return l[0];
    }
    // o próximo realm é sempre o menos visitado (força ver todos)
    const menosVisitado = ex => realms.filter(r => r !== ex).sort((a, b) => visitasRealm.get(a.k) - visitasRealm.get(b.k) || Math.random() - .5)[0];
    function proximo() {
      const n = atual;
      if (vistos.size >= M.projetos.length) vistos.clear();
      if (n.tipo === "realm") {
        voltando = false; nProj = 0; alvo = 2 + Math.floor(Math.random() * 3); origem = n; destino = menosVisitado(n);
        return escolhe(viz(n, m => m.tipo === "tipo" || m.tipo === "cat"));
      }
      if (n.tipo === "proj") {
        nProj++;
        const ligaA = r => m => (m.tipo === "tipo" || m.tipo === "cat") && m.viz.has(r.k);
        let saida = viz(n, ligaA(destino));
        if (!saida.length && nProj >= alvo + 3) saida = viz(n, m => (m.tipo === "tipo" || m.tipo === "cat") && viz(m, r => r.tipo === "realm" && r !== origem).length);
        const ponte = viz(n, m => m !== antes && m.tipo !== "realm" && viz(m, q => q.tipo === "proj" && q !== n && !vistos.has(q.p.cod)).length);
        if ((nProj >= alvo || !ponte.length) && saida.length) { voltando = true; return escolhe(saida); }
        return escolhe(ponte.length ? ponte : viz(n, m => m !== antes && m.tipo !== "realm"));
      }
      if (voltando) {
        if (n.viz.has(destino.k)) return destino;
        const rs = viz(n, m => m.tipo === "realm" && m !== origem); if (rs.length) return menosVisitadoDe(rs);
      }
      const ps = viz(n, m => m.tipo === "proj" && m !== antes), nv = ps.filter(m => !vistos.has(m.p.cod));
      return escolhe(nv.length ? nv : ps.length ? ps : viz(n, m => m.tipo === "realm"));
    }
    const menosVisitadoDe = rs => rs.sort((a, b) => visitasRealm.get(a.k) - visitasRealm.get(b.k))[0];
    const chave = (a, b) => a.k < b.k ? a.k + "|" + b.k : b.k + "|" + a.k;
    function vaiPara(n) {
      const de = atual;
      antes = atual; atual = n;
      const rt = (n.tipo === "realm" ? n : origem); if (rt) document.dispatchEvent(new CustomEvent("gira:realm", { detail: rt.nome }));
      if (n.tipo === "proj") vistos.add(n.p.cod);
      if (n.tipo === "realm") visitasRealm.set(n.k, (visitasRealm.get(n.k) || 0) + 1);
      rastro = [n.k, ...rastro.filter(k => k !== n.k)].slice(0, 4);
      const cor = (origem || n).realm ? (origem || n).realm.hex : "#141414";
      // o globo gira até o ponto; o fio é desenhado enquanto gira (o movimento de uma coisa para outra)
      const d = ((n.lon - lon0 + 540) % 360) - 180;
      voo = { t0: performance.now(), a: [lon0, lat0], b: [lon0 + d, Math.max(-60, Math.min(60, n.lat))], dur: reduz ? 0 : VOO };
      passando = de ? { u: de, w: n, cor, t0: performance.now() } : null;
      rotulos.forEach(r => r.el.removeAttribute("data-foco"));
      cartao.removeAttribute("data-on"); ladoP.removeAttribute("data-on"); ladoL.removeAttribute("data-on");
      setTimeout(() => { // ao chegar
        if (atual !== n) return;
        if (de) fios.set(chave(de, n), { cor, t: performance.now(), u: de, w: n });
        passando = null;
        if (n.tipo === "proj") mostraProjeto(n);
        else { const r = rotulo(n); r.el.setAttribute("data-foco", ""); }
      }, reduz ? 0 : VOO);
    }
    function mostraProjeto(n) {
      const p = n.p, o = M.orgPor[p.orgs[0]];
      const paises = [...new Set(p.recs.map(x => x.pais).concat(p.lugares.map(l => l.nome)).filter(Boolean))].join(" · ");
      const itens = [o ? (o.logo ? `<img src="${esc(o.logo)}" alt="${esc(o.nome)}">` : esc(o.nome)) : "", esc(p.titulo), `<span class="mono">${esc(p.tipo)}</span>`, paises ? `<span class="mono">${esc(paises)}</span>` : ""].filter(Boolean).map(x => `<span>${x}</span>`).join("");
      cartao.dataset.p = p.cod; cartao.title = p.titulo + " · open the project";
      cartao.style.cssText = `--dur:${DUR_PROJ}ms;--c:${(origem || {}).realm ? origem.realm.hex : "#141414"}`;
      cartao.innerHTML = `${p.ano ? `<span class="aba-ano">${esc(p.ano)}</span>` : ""}<div class="miolo">${p.imagens[0] ? `<img src="${esc(p.imagens[0])}" alt="${esc(p.titulo)}">` : ""}<div class="tempo"><i></i></div><div class="letreiro"><div>${itens}${itens}</div></div></div>`;
      // a pergunta: a parte entre [colchetes] em destaque, na cor do realm da viagem
      const q = PERGUNTAS[p.cod] || "";
      ladoP.style.setProperty("--t", (origem || {}).realm ? origem.realm.t : "var(--rosa)");
      ladoP.innerHTML = q ? `<span class="versal">The question</span><p>${esc(q).replace(/\[\s*([^\]]+?)\s*\]/g, "<mark>$1</mark>")}</p>` : "";
      // os laureis: vitórias primeiro, até quatro
      const recs = p.recs.slice().sort((a, b) => API.ehVitoria(b.reconhecimento) - API.ehVitoria(a.reconhecimento) || (b.ano || 0) - (a.ano || 0));
      const VIVA = { "var(--ouro-vivo)": "var(--ouro-vivo)", "var(--verde-vivo)": "var(--verde)", "var(--cobalto-vivo)": "var(--cobalto)", "var(--violeta-vivo)": "var(--violeta)", "var(--rosa-vivo)": "var(--rosa)", "var(--turquesa-vivo)": "var(--turquesa)", "var(--vermelho-vivo)": "var(--vermelho)" };
      const LUGAR = ["dir", "cima", "baixo", "cima"], por = { dir: [], cima: [], baixo: [] };
      const laurel = x => `<span class="laurel">${RAMO}<span class="laurel-txt"><span class="lr-res" style="--c:${VIVA[API.resultadoDe(x.reconhecimento).tv] || "var(--papel)"}">${esc(x.reconhecimento)}</span><span class="lr-tit">${esc(x.titulo)}</span>${x.categoria ? `<span class="lr-cat">${esc(x.categoria)}</span>` : ""}<span class="lr-loc">${[x.pais, x.ano].filter(Boolean).map(esc).join(" · ")}</span></span>${RAMO.replace('class="ramo"', 'class="ramo dir"')}</span>`;
      recs.slice(0, 6).forEach((x, i) => por[LUGAR[i] || "dir"].push(laurel(x)));
      if (recs.length > 6) por.dir.push(`<span class="lr-mais">+${recs.length - 6} more</span>`);
      Object.keys(LG).forEach(k => { LG[k].innerHTML = por[k].join(""); });
      requestAnimationFrame(() => { cartao.setAttribute("data-on", ""); if (q) ladoP.setAttribute("data-on", ""); Object.keys(LG).forEach(k => LG[k].toggleAttribute("data-on", !!por[k].length)); });
    }
    function agenda(t) { clearTimeout(timer); timer = setTimeout(anda, t); }
    function anda() {
      if (parado) return;
      if (document.hidden) return agenda(1500);
      // um beco sem saída (ex.: um ano com um só projeto) nunca para o caminho: volta, ou salta para um realm
      let n = null;
      try { n = proximo(); } catch (e) { n = null; }
      if (!n || n === atual) n = (antes && antes !== atual ? antes : null) || viz(atual, () => true).find(m => m !== atual) || menosVisitado(origem || atual);
      vaiPara(n);
      agenda((atual.tipo === "proj" ? DUR_PROJ : DUR) + VOO);
    }

    // ---- desenho ----
    const proj = v => {
      const l = lon0 * rad, q = lat0 * rad, cl = Math.cos(l), sl = Math.sin(l), cp = Math.cos(q), sp = Math.sin(q);
      const x1 = v[0] * cl + v[1] * sl, y1 = -v[0] * sl + v[1] * cl, z = cp * x1 + sp * v[2];
      return [W / 2 + R * y1, H / 2 - R * (cp * v[2] - sp * x1), z];
    };
    const centro = () => { const a = lat0 * rad, b = lon0 * rad; return [Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b), Math.sin(a)]; };
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    function arco(u, w, cor, larg, alfa, ate) { // ate: quanto do arco desenhar (0–1)
      const d = Math.min(1, Math.max(-1, dot(u.v, w.v))), om = Math.acos(d), so = Math.sin(om) || 1, fim = ate == null ? 1 : ate;
      cx.strokeStyle = cor; cx.lineWidth = larg; cx.globalAlpha = alfa; cx.beginPath(); let des = false;
      const passos = Math.max(2, Math.round(32 * fim));
      for (let j = 0; j <= passos; j++) {
        const t = j / passos * fim, s1 = Math.sin((1 - t) * om) / so, s2 = Math.sin(t * om) / so, alt = 1 + .12 * Math.sin(Math.PI * t) * Math.min(1, om);
        const v = [(u.v[0] * s1 + w.v[0] * s2) * alt, (u.v[1] * s1 + w.v[1] * s2) * alt, (u.v[2] * s1 + w.v[2] * s2) * alt];
        const [x, y, z] = proj(v);
        if (z < -.05 && Math.hypot(x - W / 2, y - H / 2) < R) { des = false; continue; }
        if (des) cx.lineTo(x, y); else { cx.moveTo(x, y); des = true; }
      }
      cx.stroke();
    }
    (function quadro(t) {
      if (voo) {
        const k = voo.dur ? Math.min(1, (t - voo.t0) / voo.dur) : 1, e = ease(k);
        lon0 = voo.a[0] + (voo.b[0] - voo.a[0]) * e; lat0 = voo.a[1] + (voo.b[1] - voo.a[1]) * e;
        if (k >= 1) voo = null;
      } else if (!parado && !reduz) lon0 += GIRO;
      const C = centro();
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      cx.fillStyle = "#141414";
      POEIRA.forEach(v => { const [x, y, z] = proj(v); if (z < 0) return; cx.globalAlpha = .05 + .12 * z; cx.fillRect(x - .8, y - .8, 1.6, 1.6); });
      // os nós: pontos que acendem perto do foco
      nos.forEach(n => {
        if (n.tipo === "realm") return;
        const [x, y, z] = proj(n.v); if (z < 0) return;
        const perto = Math.max(0, (dot(n.v, C) - .55) / .45);
        cx.globalAlpha = .1 + .5 * perto; const s = n.tipo === "proj" ? 2.6 : 2; cx.fillRect(x - s, y - s, 2 * s, 2 * s);
      });
      // as conexões em volta do foco, leves; somem quando o foco sai dali
      if (atual && !passando) viz(atual, () => true).forEach(m => arco(atual, m, "#141414", 1, .16));
      // os fios percorridos, tingidos com a cor do realm da viagem, somem com o tempo
      const agora = performance.now();
      fios.forEach((f, k) => {
        const vida = 1 - (agora - f.t) / VIDA;
        if (vida <= 0) { fios.delete(k); return; }
        arco(f.u, f.w, f.cor, 2, .95 * vida);
      });
      // o fio que está sendo percorrido agora
      if (passando) arco(passando.u, passando.w, passando.cor, 2.5, 1, ease(Math.min(1, (agora - passando.t0) / VOO)));
      cx.globalAlpha = 1;
      // rótulos: os realms sempre (pequenos); em volta do foco, o que está perto se revela; o resto some
      rotulos.forEach((r, k) => {
        const n = r.n, [x, y, z] = proj(n.v), foco = atual && k === atual.k;
        const vizinho = atual && atual.viz.has(k), noRastro = rastro.includes(k);
        const perto = dot(n.v, C);
        let alvoA = 0;
        if (z > -.02) {
          if (foco) alvoA = n.tipo === "proj" ? 0 : 1;
          else if (n.tipo === "realm") alvoA = .55 + .45 * Math.max(0, z);
          else if (perto > VISAO) alvoA = (vizinho || noRastro ? .95 : .55) * Math.min(1, (perto - VISAO) / (1 - VISAO) * 2.2);
          else if (vizinho && z > .2) alvoA = .35;
        }
        r.a += (alvoA - r.a) * (reduz ? 1 : .14);
        if (r.a < .01) { if (r.el.style.opacity !== "0") r.el.style.opacity = 0; return; }
        const w = r.el.offsetWidth, h = r.el.offsetHeight;
        r.el.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px)`;
        r.el.style.opacity = r.a.toFixed(3);
        r.el.style.zIndex = foco ? 5 : Math.round(2 + z * 2);
      });
      if (atual && atual.tipo === "proj") {
        const [x, y] = proj(atual.v), w = cartao.offsetWidth, h = cartao.offsetHeight;
        cartao.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px)`;
        const L = x - w / 2, T = y - h / 2, cl = (v, a, b) => Math.max(a, Math.min(b, v));
        const d = LG.dir, c = LG.cima, b = LG.baixo, G = 12;
        d.style.transform = `translate(${cl(L + w + G, 8, W - d.offsetWidth - 8).toFixed(1)}px,${cl(y - d.offsetHeight / 2, 8, H - d.offsetHeight - 8).toFixed(1)}px)`;
        c.style.transform = `translate(${cl(x - c.offsetWidth / 2, 8, W - c.offsetWidth - 8).toFixed(1)}px,${Math.max(8, T - c.offsetHeight - 4).toFixed(1)}px)`;
        b.style.transform = `translate(${cl(x - b.offsetWidth / 2, 8, W - b.offsetWidth - 8).toFixed(1)}px,${Math.min(H - b.offsetHeight - 8, T + h + G).toFixed(1)}px)`;
      }
      requestAnimationFrame(quadro);
    })(0);

    // começa sempre num realm
    vaiPara(sorteia(realms));
    agenda(DUR + VOO);

  }

  function montarFazemos(M, API, nos) {
    // ----- letreiro das categorias: o que fazemos, com imagens e vitórias -----
    const cats = embaralha(nos.filter(n => n.tipo === "cat"));
    const imgsDe = c => embaralha([...new Set(M.projetos.flatMap(p => p.recs.filter(x => (x.categoria || "").toLowerCase() === c.nome.toLowerCase() && x.imagem).map(x => x.imagem)).concat([...c.projetos].map(p => p.imagens[0]).filter(Boolean)))]).slice(0, 3);
    const item = c => `<span class="cat"><span class="par">(</span><span class="nome">${esc(c.nome)}</span>${c.vitorias ? `<span class="trofeu" title="${c.vitorias} ${c.vitorias === 1 ? "win" : "wins"}">${TROFEU}${c.vitorias}X</span>` : ""}<span class="par">)</span>${imgsDe(c).map(s => `<img src="${esc(s)}" alt="" loading="lazy" style="--h:${sorteia([36, 42, 48, 56, 64])}px">`).join("")}</span>`;
    const metade = Math.ceil(cats.length / 2);
    [[$("f1"), cats.slice(0, metade), -34], [$("f2"), cats.slice(metade), 28]].forEach(([faixa, lista, vel]) => {
      const tr = faixa.querySelector(".trilho");
      if (!lista.length) { faixa.hidden = true; return; }
      let um = lista.map(item).join(""); tr.innerHTML = um;
      while (tr.scrollWidth < innerWidth * 1.3) { um += lista.map(item).join(""); tr.innerHTML = um; if (um.length > 400000) break; }
      tr.innerHTML = um + um;
      correr(faixa, tr, reduz ? 0 : vel);
    });
  }

  function correr(pista, tr, VEL) {
    let x = VEL > 0 ? -tr.scrollWidth / 2 : 0, vel = 0, arr = null, antes = 0;
    const m = () => tr.scrollWidth / 2;
    (function q(t) {
      const dt = antes ? Math.min(.05, (t - antes) / 1000) : 0; antes = t;
      if (!arr && !document.hidden) { if (Math.abs(vel) > 1) { x += vel * dt; vel *= Math.pow(.04, dt); } else x += VEL * dt; }
      const h = m(); if (h) { while (x <= -h) x += h; while (x > 0) x -= h; }
      tr.style.transform = `translate3d(${x}px,0,0)`;
      requestAnimationFrame(q);
    })(0);
    pista.addEventListener("pointerdown", e => { arr = { x0: e.clientX, x, t: performance.now(), u: e.clientX }; vel = 0; pista.setPointerCapture(e.pointerId); pista.setAttribute("data-arrastando", ""); });
    pista.addEventListener("pointermove", e => { if (!arr) return; const n = performance.now(); vel = (e.clientX - arr.u) / Math.max(1, n - arr.t) * 1000; arr.t = n; arr.u = e.clientX; x = arr.x + e.clientX - arr.x0; });
    const solta = () => { arr = null; pista.removeAttribute("data-arrastando"); };
    pista.addEventListener("pointerup", solta); pista.addEventListener("pointercancel", solta);
  }
}

class GiraNuvem extends HTMLElement { connectedCallback() { if (!this.shadowRoot) iniciar(this); } }
if (!customElements.get("gira-nuvem")) customElements.define("gira-nuvem", GiraNuvem);
})();
