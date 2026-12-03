/* =====================================================================
   Home · Ficção científica · Outra Coisa é Possível
   Arquivo único: estilo e comportamento. Os dados vêm de um CSV.

   Uso em qualquer página da gira.:

     <ocp-scifi-home></ocp-scifi-home>
     <script src="/lab/scifi/home.js?v=1" defer></script>

   Atributos de <ocp-scifi-home> (todos opcionais):
     fonte="https://…output=csv"   a planilha publicada (padrão: FONTE abaixo;
                                   se falhar, scifi.csv ao lado deste arquivo)

   O que faz:
     Topo: só o selo do laborateliê (fagulha animada e o nome sendo digitado).
     Rodapé de sistema: faixa ciano com os subgêneros, linhas de registro (laborateliê com a
     fagulha animada, since 2016, contador de filmes), "GIRA. SCI-FI ARCHIVE" em letreiro de
     pontos (fonte 5×7 em PONTOS) e faixa ciano com as décadas. Itens das faixas abrem a árvore.
     Rede (antes do rodapé): do filme para baixo, subgêneros dele → subgêneros principais →
     décadas (principais = os da década do filme); para cima, tags → macrotags → roteiristas →
     todos os países. O país ativo (amarelo) passa sozinho a cada REDE.troca ou segue o mouse,
     e muda os roteiristas e as macrotags. Dados andam pelas linhas.
     A ficha e a árvore usam o ciano do DS (#00d2d3) como cor do monitor.
     Tudo com cara de monitor antigo (linhas, vinheta, faixa de luz e flickers de vez em quando,
     ritmo em PISCA) e um botão de tela cheia no computador.
     Mostra um filme sorteado da planilha como uma ficha de créditos de terminal
     (pôster em pixel, pontilhado por ordem de Bayer). Tudo é clicável: o ano leva à década,
     roteiro, direção, país, subgêneros, tags e as macrotags que aparecem na sinopse.
     Cada clique abre uma árvore (tree) que parte do item clicado e desce pelas outras
     categorias até as décadas; as folhas são os filmes, e clicar num filme troca a ficha.
     Endereço: #SF-003 abre aquele filme (coluna Code).

   Colunas lidas (pelo nome): Code · Title · Year · Director · Writer · Running Time ·
   Country of Origin · Synopsis · IMDb Rating · Subgenres · Image · AI-Gen Tags ·
   Script (opcional: link do roteiro; o botão "open script" só aparece quando há link)

   Pôster: as cópias passam sozinhas (SCAN.fase, 2 s cada) — 1-bit pixel → recibo térmico →
   cianotipia (sem borda) → xerox colorido, que é a cópia final (o pôster "foi atualizado"). Os modos e o tempo do scanner ficam em MODOS e SCAN.

   O módulo é isolado (Shadow DOM). As fontes vêm de /lab/projects-hub/fonts/.
   Ao atualizar este arquivo, troque o número de ?v= nas páginas que o chamam.
   ===================================================================== */
(() => {
const SCRIPT = document.currentScript;
const BASE = SCRIPT && SCRIPT.src ? new URL(".", SCRIPT.src).href : "/lab/scifi/";
const FONTES = new URL("/lab/projects-hub/fonts/", BASE).href;

/* ================= CONFIG ================= */
const FONTE = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSTJVoLuzVryh6I_Jqkn_H10OX9sDZoZqorLqFRHHFHQeSycwFBNw2J2y-ywLbWMVK6I0H7Gaikyea5/pub?gid=0&single=true&output=csv";
const RESERVA = "scifi.csv"; // ao lado deste arquivo

// Palavras que NÃO viram macrotag (minúsculas). As mesmas do módulo círculo.
const PALAVRAS_FORA = [
  "gone", "wrong", "speculative", "mandatory", "life", "mass", "vs", "room",
  "mysterious", "quest", "future", "theme", "deep", "advanced", "derelict", "failed",
];
const FUNCIONAIS = ["a", "an", "the", "of", "and", "or", "in", "on", "to", "for", "with", "by", "from", "as", "at", "into", "sci", "fi"];
const APELIDOS = { "cybernetics": "cybernetic", "dystopia": "dystopian", "technological": "technology" };
const MIN_TAGS = 2;

// Por onde a árvore desce, conforme o tipo do item clicado. Depois do último nível vêm os filmes.
const NIVEIS = {
  tag:      ["mac", "sub", "writer", "director", "dec"],
  mac:      ["tag", "sub", "writer", "director", "dec"],
  sub:      ["mac", "writer", "director", "dec"],
  writer:   ["sub", "director", "dec"],
  director: ["sub", "writer", "dec"],
  country:  ["sub", "director", "dec"],
  dec:      ["sub", "director"],
};

// Para onde "cd .." sobe, a partir do tipo da raiz da árvore.
const ACIMA = { tag: "mac", mac: "sub", sub: "dec", writer: "sub", director: "sub", country: "sub" };

// Cores do DS usadas aqui (pouco, sem o rosa): ciano para a luz do monitor, amarelo para o contador.
const COR = { ciano: "#00d2d3", amarelo: "#ffc414" }; // turquesa-vivo e ouro-vivo do DS
const LOGO_GIRA = "https://gira.guru/lab/repo/images/logo-gira.png";
const PISCA = { min: 5000, max: 14000 }; // ms entre um flicker e outro

const TEXTOS = {
  dec: "decade", sub: "subgenre", mac: "macrotag", tag: "ai-gen tag", writer: "writer", director: "director", country: "country",
  plural: { dec: "decade", sub: "subgenre", mac: "macrotag", tag: "tag", writer: "writer", director: "director", country: "country" },
  direction: "Direction", by: "By", written: "Written by", subgenres: "Subgenres", tags: "Tags", synopsis: "Synopsis",
  country_: "Country", runtime: "Runtime", imdb: "IMDb", code: "Code", min: "min",
  lab: "laborateliê", desde: "since 2016", arquivo: "sci-fi archive", noArquivo: "films in archive", filmesPl: "films",
  letreiro: "GIRA. SCI-FI ARCHIVE", letreiro2: "GIRA. SCI-FI|ARCHIVE", // | quebra a linha no celular
  canal: "signal established", fonteDados: "source: live spreadsheet", status: "terminal online // random pick",
  cheia: "full screen", sairCheia: "exit full screen",
  outro: "another film", abrir: "open script", fechar: "close", trocar: "change print",
  carregando: "loading films…", erro: "could not load the spreadsheet.",
  rede: { country: "country", writer: "writer", macrotag: "macrotag", tag: "tag", film: "film", subgenre: "subgenre", "main subgenre": "main subgenre", decade: "decade" },
  filmesN: (n) => `${n} ${n === 1 ? "film" : "films"}`,
  rodape: (d, f) => `${d} ${d === 1 ? "directory" : "directories"}, ${f} ${f === 1 ? "film" : "films"}`,
};

/* ================= FONTES ================= */
if (!document.getElementById("ocp-scifi-fontes")) {
  const f = document.createElement("style"); f.id = "ocp-scifi-fontes";
  f.textContent = `@font-face{font-family:"Instrument Sans";src:url("${FONTES}InstrumentSans-Variable.woff2") format("woff2");font-weight:400 700;font-stretch:75% 100%;font-style:normal;font-display:block}
@font-face{font-family:"Cormorant Garamond";src:url("${FONTES}CormorantGaramond-Italic-Variable.woff2") format("woff2");font-weight:300 700;font-style:italic;font-display:swap}
@font-face{font-family:"Courier Prime";src:url("${FONTES}CourierPrime-Regular.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}`;
  document.head.appendChild(f);
}

/* ================= ESTILO ================= */
const CSS = `
:host{--papel:#fbf8f4;--tinta:#141414;--ciano:${COR.ciano};--amarelo:${COR.amarelo};--fg:var(--ciano);--linha:rgba(0,210,211,.3);--no:rgba(0,210,211,.7);--apagado:#5f9c9c;
  display:block;background:var(--tinta);color:var(--papel);
  font:400 14px/1.32 "Courier Prime","Courier New",monospace;-webkit-font-smoothing:antialiased}
*{box-sizing:border-box}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:inherit;text-transform:inherit;letter-spacing:inherit}
.aviso{padding:80px 24px;text-align:center;color:var(--apagado)}
.home{display:flex;justify-content:center;align-items:flex-start;gap:clamp(28px,4vw,72px);
  padding:clamp(24px,4vw,56px) clamp(12px,3vw,40px) clamp(28px,6vw,96px);min-height:min(100vh,1100px)}
.coluna{width:min(780px,100%);flex:none}
.home{color:var(--fg)}

/* monitor antigo */
.crt{position:fixed;inset:0;pointer-events:none;z-index:40}
.crt::before{content:"";position:absolute;inset:0;
  background:repeating-linear-gradient(to bottom,rgba(0,0,0,.24) 0 1px,transparent 1px 3px),
  radial-gradient(ellipse at center,transparent 58%,rgba(0,0,0,.6) 100%)}
.crt::after{content:"";position:absolute;left:0;right:0;top:-30%;height:22%;
  background:linear-gradient(to bottom,transparent,rgba(0,210,211,.05) 45%,rgba(251,248,244,.07) 50%,rgba(0,210,211,.05) 55%,transparent);
  animation:faixa 11s linear infinite}
@keyframes faixa{0%{transform:translateY(0)}38%{transform:translateY(620%)}100%{transform:translateY(620%)}}
.vidro{transition:filter .08s}
.vidro.pisca{animation:pisca-tela .22s steps(2) 1}
@keyframes pisca-tela{0%{filter:brightness(1.35) contrast(1.1);transform:translateX(1px)}50%{filter:brightness(.82);transform:translateX(-1px)}100%{filter:none;transform:none}}
:host{text-shadow:0 0 .6px rgba(251,248,244,.6),0 0 9px rgba(0,210,211,.14)}
:host(:fullscreen){overflow:auto;height:100vh}

/* topo: registro de sistema */
.rodape-sis{display:flex;flex-direction:column;align-items:center;padding:clamp(12px,3vw,40px) clamp(12px,3vw,40px) clamp(28px,5vw,72px)}
/* topo: só o selo do laborateliê, como num monitor antigo */
.topo-lab{display:flex;justify-content:center;padding:clamp(28px,5vw,64px) 12px 0}
.selo{display:flex;align-items:center;gap:8px;color:var(--papel);text-transform:lowercase}
.selo .fagulha{width:clamp(17px,2vw,26px);height:clamp(17px,2vw,26px);filter:drop-shadow(0 0 4px rgba(251,248,244,.5))}
.selo .fagulha .t1{fill:var(--papel)}
.selo .fagulha .t2{fill:var(--ciano);opacity:1;filter:drop-shadow(0 0 5px rgba(0,210,211,.9))}
.selo .nome{font:400 clamp(11px,1.2vw,15px)/1 "Courier Prime",monospace;letter-spacing:.08em;text-shadow:0 0 6px rgba(251,248,244,.55),0 0 16px rgba(251,248,244,.18)}
.selo .nome .letra{opacity:0;animation:acende .02s linear forwards}
.selo .cur{display:inline-block;width:.55em;height:1em;margin-left:3px;vertical-align:-.12em;background:var(--papel);box-shadow:0 0 6px rgba(251,248,244,.6);animation:pisca 1.1s steps(1) infinite}
.vidro.pisca .selo{text-shadow:-2px 0 rgba(255,196,20,.6),2px 0 rgba(0,210,211,.85)}
.painel{width:min(1280px,100%);text-transform:uppercase;letter-spacing:.06em}
.faixa{display:block;height:26px;background:var(--ciano);color:var(--tinta);overflow:hidden;white-space:nowrap;
  box-shadow:0 0 18px rgba(0,210,211,.28);text-shadow:none}
.faixa .trilho{display:inline-block;line-height:26px;animation:passa var(--dur,60s) linear infinite}
.faixa.volta .trilho{animation-direction:reverse}
.faixa:hover .trilho{animation-play-state:paused}
@keyframes passa{to{transform:translateX(-50%)}}
.faixa .tk{border-bottom:0;color:var(--tinta);padding:0 2px}
.faixa .tk:hover,.faixa .tk:focus-visible{background:var(--tinta);color:var(--ciano)}
.faixa .x{opacity:.55;padding:0 .9ch}
.registro{padding:14px 0 10px;color:var(--ciano)}
.registro.baixo{padding:10px 0 14px}
.registro .lin{line-height:1.6}
.registro .lin .pts{color:rgba(0,210,211,.55)}
.registro .lin .pts::before{content:"................................................................................................................................................................................"}
.registro b{font-weight:400;color:var(--papel)}
.registro .num{color:var(--amarelo);text-shadow:0 0 10px rgba(255,196,20,.35)}
.registro .marca{display:inline-flex;align-items:center;gap:8px}
.fagulha{width:15px;height:15px;overflow:visible;flex:none}
.fagulha path{fill:var(--ciano);transform-box:fill-box;transform-origin:center;animation:corte-a 2400ms step-end infinite}
.fagulha .t2{fill:var(--papel);animation-name:corte-b}
@keyframes corte-a{0%{transform:rotate(0)}12.5%{transform:rotate(40deg)}25%{transform:rotate(-25deg)}37.5%{transform:rotate(90deg)}50%{transform:rotate(15deg)}62.5%{transform:rotate(-60deg)}75%{transform:rotate(120deg)}87.5%{transform:rotate(-15deg)}}
@keyframes corte-b{0%{transform:rotate(0)}12.5%{transform:rotate(-35deg)}25%{transform:rotate(20deg)}37.5%{transform:rotate(-80deg)}50%{transform:rotate(45deg)}62.5%{transform:rotate(10deg)}75%{transform:rotate(-110deg)}87.5%{transform:rotate(30deg)}}
.logo-gira{display:inline-block;height:1.05em;vertical-align:-.15em;aspect-ratio:814/350;background:var(--papel);
  -webkit-mask:url("${LOGO_GIRA}") center/contain no-repeat;mask:url("${LOGO_GIRA}") center/contain no-repeat}
.letreiro{margin:6px 0 4px;line-height:0}
.letreiro svg{display:block;width:100%;height:auto;overflow:visible}
.letreiro .duas{display:none}
.letreiro circle,.letreiro rect{fill:var(--ciano);filter:drop-shadow(0 0 .35px rgba(0,210,211,.9))}
.letreiro .acende{opacity:0}
.letreiro.ligado .acende{animation:acende .02s linear forwards}
@keyframes acende{to{opacity:1}}
.tela-cheia{color:var(--papel)}
.tela-cheia:hover,.tela-cheia:focus-visible{background:var(--ciano);color:var(--tinta)}
@media (max-width:760px),(pointer:coarse){.tela-cheia{display:none}}
@media (max-width:760px){
  .letreiro .uma{display:none}.letreiro .duas{display:block}
  .registro .lin{white-space:normal;flex-wrap:wrap}.registro .lin .pts{min-width:2ch}
}

/* rede */
.rede{width:min(1280px,calc(100% - 2 * clamp(12px,3vw,40px)));margin:0 auto clamp(20px,4vw,48px);color:var(--ciano)}
.rede .cmd{margin:0 0 6px;text-transform:lowercase}
.rede .cmd span{color:var(--apagado)}
.rede-tela{overflow-x:auto;scrollbar-width:thin;scrollbar-color:var(--apagado) transparent}
.rede svg{display:block;width:100%;min-width:900px;height:auto}
.rede .rl{fill:var(--apagado);font:400 11px "Courier Prime",monospace;text-transform:uppercase;letter-spacing:.06em}
.rede .ar{fill:none;stroke:var(--papel);stroke-opacity:.08;transition:stroke-opacity .25s}
.rede .ar.quente{stroke:var(--ciano);stroke-opacity:.6}
.rede svg.foco .ar{stroke-opacity:.04}
.rede svg.foco .ar.quente{stroke-opacity:.18}
.rede svg.foco .ar.on{stroke:var(--ciano);stroke-opacity:.95}
.rede .nd{opacity:.28;transition:opacity .25s}
.rede .nd.dele{opacity:1}
.rede .nd[data-t]:hover,.rede .nd[data-t]:focus-visible{opacity:1}
.rede .nd rect{fill:var(--papel)}
.rede .nd text{fill:var(--papel);font:400 10.5px "Courier Prime",monospace}
.rede .nd.dele rect{fill:var(--ciano);filter:drop-shadow(0 0 4px rgba(0,210,211,.7))}
.rede .nd.dele text{fill:var(--ciano)}
.rede .nd[data-t]{cursor:pointer}
.rede .nd[data-t]:hover rect,.rede .nd[data-t]:focus-visible rect{fill:var(--papel);filter:drop-shadow(0 0 6px rgba(251,248,244,.9))}
.rede .nd[data-t]:hover text,.rede .nd[data-t]:focus-visible text{fill:var(--papel);text-shadow:0 0 6px rgba(251,248,244,.8)}
.rede .nd:focus{outline:none}
.rede svg{animation:surge .6s ease-out}
.rede .nd.ativo{opacity:1}
.rede .nd.ativo rect{fill:var(--amarelo);filter:drop-shadow(0 0 6px rgba(255,196,20,.8))}
.rede .nd.ativo text{fill:var(--amarelo)}
.rede .filme-no rect{fill:var(--ciano);filter:drop-shadow(0 0 8px rgba(0,210,211,.9))}
.rede .filme-no text{fill:var(--ciano);font-size:12px;text-transform:uppercase}
.rede .pt{fill:var(--ciano);filter:drop-shadow(0 0 3px rgba(0,210,211,.9))}
.rede .pt.ouro{fill:var(--amarelo);filter:drop-shadow(0 0 3px rgba(255,196,20,.9))}

/* prompt */
.prompt{display:flex;justify-content:space-between;align-items:baseline;gap:16px;margin:0 0 14px;color:var(--apagado);text-transform:lowercase}
.prompt b{font-weight:400;color:var(--fg)}
.cursor{display:inline-block;width:.6em;height:1.05em;margin-left:4px;vertical-align:-2px;background:var(--ciano);animation:pisca 1.1s steps(1) infinite}
@keyframes pisca{50%{opacity:0}}
.tecla{color:var(--fg);text-transform:uppercase}
.tecla:hover,.tecla:focus-visible{background:var(--fg);color:var(--tinta);outline:none}

/* ficha */
.ficha{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));text-transform:uppercase;position:relative}
.c{position:relative;padding:8px 9px;min-height:44px;border-top:1px solid var(--linha);border-left:1px solid var(--linha)}
.c:nth-child(2n){border-right:1px solid var(--linha)}
.c.e{text-align:right}
.c.larga{grid-column:1 / -1;border-right:1px solid var(--linha);text-align:left}
.c::before,.c::after,.fim::before,.fim::after{content:"";position:absolute;width:5px;height:5px;background:var(--no);top:-3px}
.c::before{left:-3px}.c::after{display:none}
.c:nth-child(2n)::after,.c.larga::after{display:block;right:-3px}
.fim{grid-column:1 / -1;position:relative;height:0;border-top:1px solid var(--linha)}
.fim::before{left:-3px}.fim::after{right:-3px}
.fim i{position:absolute;left:50%;top:-3px;width:5px;height:5px;margin-left:-3px;background:var(--no)}
.c p{margin:0}
.rot{color:var(--apagado)}
.tk{border-bottom:1px dotted rgba(0,210,211,.45);transition:background .12s,color .12s}
.tk:hover,.tk:focus-visible{background:var(--fg);color:var(--tinta);border-bottom-color:transparent;outline:none}
.tk.ativo{background:var(--fg);color:var(--tinta);border-bottom-color:transparent}
.titulo{font-size:1em}
.sinopse{margin:0;text-align:left}
.tags{margin:0}
.tags .sep{color:var(--apagado)}
.sinopse .tk{border-bottom:0;outline:1px solid rgba(0,210,211,.5);outline-offset:0}
.sinopse .tk.ativo,.sinopse .tk:hover{outline-color:var(--fg)}

/* pôster */
.c.cartaz{padding:9px}
.c.cartaz.sem-borda{padding:0}
.c.cartaz:focus-visible{outline:1px solid var(--fg);outline-offset:-4px}
.tela{position:relative;aspect-ratio:2/3;width:100%;background:#000;overflow:hidden}
.tela canvas{position:absolute;inset:0;display:block;width:100%;height:100%}
.tela canvas.nitido{image-rendering:pixelated;image-rendering:crisp-edges}
.tela .barra{position:absolute;left:0;right:0;height:2px;margin-top:-1px;background:var(--fg);
  box-shadow:0 0 10px 3px rgba(0,210,211,.7),0 0 40px 10px rgba(0,210,211,.22);z-index:3;pointer-events:none}
.tela .log{position:absolute;left:0;right:0;top:0;margin:0;padding:8px 9px;z-index:2;pointer-events:none;text-align:left;
  font:inherit;font-size:.82em;line-height:1.35;text-transform:lowercase;white-space:pre-wrap;color:var(--fg);
  background:linear-gradient(rgba(0,0,0,.86),rgba(0,0,0,.62) 75%,transparent);transition:opacity .45s}
.tela .log.some{opacity:0}
.tela .meio{position:absolute;inset:0}
.tela .meio .ht{position:absolute;inset:0;background:#fff;filter:contrast(30) grayscale(1);overflow:hidden}
.tela .meio img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) brightness(.62) blur(2px)}
.tela .meio .ht::after{content:"";position:absolute;inset:-60%;background:radial-gradient(circle,#000,#fff) 0 0/7px 7px;transform:rotate(18deg);mix-blend-mode:color-dodge}
.tela .m-pixel{filter:invert(1) sepia(1) hue-rotate(130deg) saturate(4) brightness(.9)}
.tela .m-recibo{filter:sepia(.15)}
.tela .m-recibo .ht::after{background-size:4px 4px}
.tela .m-ciano .ht,.tela .m-xerox .ht{filter:none;background:none}
.tela .m-ciano .ht::after,.tela .m-xerox .ht::after{display:none}
.tela .m-ciano img{filter:grayscale(1) contrast(1.2) sepia(1) hue-rotate(175deg) saturate(3.2) brightness(.92)}
.tela .m-xerox img{filter:contrast(2.4) saturate(1.5) brightness(1.05)}
.tela .vazio{position:absolute;inset:0;display:grid;place-items:center;padding:12px;text-align:center;color:var(--apagado)}

/* recibo */
.recibo{grid-column:1 / -1;padding:10px 9px 6px;border-top:1px solid var(--linha);border-left:1px solid var(--linha);border-right:1px solid var(--linha);position:relative}
.recibo::before{content:"";position:absolute;width:5px;height:5px;background:var(--no);top:-3px;left:-3px}
.recibo::after{content:"";position:absolute;width:5px;height:5px;background:var(--no);top:-3px;right:-3px}
.lin{display:flex;gap:1ch;white-space:nowrap}
.lin .pts{flex:1;overflow:hidden;color:var(--apagado)}
.lin .pts::before{content:". . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . ."}
.lin .val{white-space:normal;text-align:right}
.abrir{display:inline-block;margin-top:2px}

/* árvore */
.arvore{width:min(460px,100%);flex:none;position:sticky;top:20px;max-height:calc(100vh - 40px);overflow:auto;
  text-transform:lowercase;scrollbar-width:thin;scrollbar-color:var(--apagado) transparent}
.arvore[hidden]{display:none}
.arvore .prompt{position:sticky;top:0;background:var(--tinta);padding-bottom:6px;margin:0;z-index:1}
.arvore .cmd{margin:0 0 10px;color:var(--fg)}
.arvore .cmd span{color:var(--apagado)}
.tree{margin:0;padding:0;list-style:none}
.tree li{display:flex}
.tree .pre{color:var(--apagado);flex:none;white-space:pre}
.tree button{white-space:pre-wrap;text-align:left}
.tree .pasta{color:var(--fg)}
.tree .pasta:hover,.tree .pasta:focus-visible,.tree .filme:hover,.tree .filme:focus-visible{background:var(--fg);color:var(--tinta);outline:none}
.tree .n{color:var(--apagado);margin-left:1ch}
.tree .filme{color:var(--fg)}
.tree .filme.atual{background:var(--fg);color:var(--tinta)}
.tree .raiz{color:var(--fg)}
.arvore .rodape{margin:14px 0 0;color:var(--fg)}
.arvore .acima{margin:0 0 8px;display:flex;flex-wrap:wrap;gap:4px 10px}
.arvore .acima{display:block;margin:0 0 10px}
.arvore .acima p{margin:0 0 4px;line-height:1.5}
.arvore .tecla.sobe,.arvore .tecla.volta{text-transform:lowercase}
.tree .pasta.sel{outline:1px solid var(--fg);outline-offset:1px}
.caixa{position:relative;margin:18px 0 8px;padding:8px 10px;border:1px solid var(--linha);max-height:220px;overflow:auto;
  scrollbar-width:thin;scrollbar-color:var(--apagado) transparent}
.caixa .ls{margin:0 0 6px;position:sticky;top:-8px;background:var(--tinta);padding-top:2px}
.todos{margin:0;padding:0 0 8px;list-style:none}
.todos .filme{color:var(--fg)}
.todos .filme:hover,.todos .filme:focus-visible{background:var(--fg);color:var(--tinta);outline:none}
.todos .filme.atual{background:var(--fg);color:var(--tinta)}

@media (max-width:1180px){
  .home{flex-direction:column;align-items:center}
  .arvore{position:static;max-height:none;width:min(780px,100%);overflow-x:auto}
}
@media (max-width:560px){
  :host{font-size:11.5px}
  .c{padding:6px 6px;min-height:34px}
}
@media (prefers-reduced-motion:reduce){.selo .nome .letra{animation:none;opacity:1}.letreiro .acende{opacity:1}.cursor,.selo .cur,.fagulha path,.crt::after{animation:none}.faixa{overflow-x:auto}.faixa .trilho{animation:none}.letreiro .acende{animation:none;opacity:1}}`;

/* ================= DADOS ================= */
function lerCSV(t) {
  const linhas = []; let linha = [], campo = "", aspas = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (aspas) {
      if (c === '"') { if (t[i + 1] === '"') { campo += '"'; i++; } else aspas = false; }
      else campo += c;
    } else if (c === '"') aspas = true;
    else if (c === ",") { linha.push(campo); campo = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && t[i + 1] === "\n") i++;
      linha.push(campo); linhas.push(linha); linha = []; campo = "";
    } else campo += c;
  }
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  return linhas.filter((l) => l.some((x) => x.trim()));
}
async function baixar(url) {
  const r = await fetch(url, { cache: "no-cache" });
  if (!r.ok) throw new Error(r.status);
  const t = await r.text();
  if (!/title/i.test(t.slice(0, 400))) throw new Error("csv sem cabeçalho");
  return t;
}
const lista = (s) => (s || "").split(/[,;]/).map((x) => x.trim()).filter(Boolean);
const chave = (s) => s.toLowerCase().replace(/\s+/g, " ").trim();
const melhor = (a, b) => (b.replace(/[^A-Z]/g, "").length > a.replace(/[^A-Z]/g, "").length ? b : a);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function montar(texto) {
  const [cab, ...linhas] = lerCSV(texto);
  const idx = (...n) => cab.findIndex((h) => n.includes(h.trim().toLowerCase()));
  const C = {
    code: idx("code"), title: idx("title"), year: idx("year"), director: idx("director"), writer: idx("writer", "writers"),
    runtime: idx("running time", "runtime"), country: idx("country of origin", "country"), synopsis: idx("synopsis"),
    imdb: idx("imdb rating", "imdb"), subs: idx("subgenres", "subgenre"), image: idx("image"), tags: idx("ai-gen tags", "tags"),
    link: idx("link", "url"), script: idx("script", "roteiro"),
  };
  const v = (l, i) => (i >= 0 ? (l[i] || "").trim() : "");
  const filmes = linhas.map((l, i) => ({
    id: v(l, C.code) || `f${i}`, title: v(l, C.title), year: parseInt(v(l, C.year), 10),
    directors: lista(v(l, C.director)), writers: lista(v(l, C.writer)), countries: lista(v(l, C.country)),
    runtime: v(l, C.runtime), imdb: v(l, C.imdb), synopsis: v(l, C.synopsis),
    subs: lista(v(l, C.subs)), tags: lista(v(l, C.tags)), image: v(l, C.image), link: v(l, C.link), script: v(l, C.script),
  })).filter((f) => f.title && f.year);
  filmes.sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));
  filmes.forEach((f, i) => { f.i = i; f.dec = Math.floor(f.year / 10) * 10; });

  const idxs = {}; // tipo → Map(k → item)
  const item = (tipo, rot) => {
    const k = chave(rot);
    const m = (idxs[tipo] ||= new Map());
    let it = m.get(k);
    if (!it) { it = { tipo, k, rotulo: rot, filmes: new Set() }; m.set(k, it); }
    else it.rotulo = melhor(it.rotulo, rot);
    return it;
  };
  for (const f of filmes) {
    f.it = {
      dec: [item("dec", `${f.dec}s`)],
      sub: f.subs.map((s) => item("sub", s)), tag: f.tags.map((s) => item("tag", s)),
      writer: f.writers.map((s) => item("writer", s)), director: f.directors.map((s) => item("director", s)),
      country: f.countries.map((s) => item("country", s)),
    };
    for (const t in f.it) { f.it[t] = [...new Set(f.it[t])]; f.it[t].forEach((x) => x.filmes.add(f)); }
  }
  // macrotags
  const tags = [...(idxs.tag || new Map()).values()];
  const fora = new Set([...PALAVRAS_FORA, ...FUNCIONAIS]);
  const palavras = (s) => s.toLowerCase().split(/[^a-z0-9à-öø-ÿ]+/i).filter((p) => p.length > 1);
  const todas = new Set(tags.flatMap((t) => palavras(t.k)));
  const raiz = (p) => {
    if (APELIDOS[p]) return APELIDOS[p];
    if (p.length > 3 && p.endsWith("s") && !p.endsWith("ss") && todas.has(p.slice(0, -1))) return p.slice(0, -1);
    return p;
  };
  const por = new Map();
  for (const t of tags) {
    t.palavras = [...new Set(palavras(t.k).map(raiz))].filter((p) => !fora.has(p));
    t.palavras.forEach((p) => { if (!por.has(p)) por.set(p, new Set()); por.get(p).add(t); });
  }
  idxs.mac = new Map();
  for (const [p, ts] of por) {
    if (ts.size < MIN_TAGS) continue;
    const m = { tipo: "mac", k: p, rotulo: p, filmes: new Set(), tags: [...ts] };
    ts.forEach((t) => { t.filmes.forEach((f) => m.filmes.add(f)); (t.macs ||= []).push(m); });
    idxs.mac.set(p, m);
  }
  tags.forEach((t) => { t.macs ||= []; });
  for (const f of filmes) f.it.mac = [...new Set(f.it.tag.flatMap((t) => t.macs))];
  return { filmes, idxs, raiz };
}

/* ================= PÔSTER ================= */
// Quatro cópias do mesmo pôster. Elas passam sozinhas, com leitura e scanner, e param no xerox.
const MODOS = [
  { id: "pixel",  nome: "1-bit pixel",     colunas: 112, nitido: true,  borda: true },
  { id: "recibo", nome: "thermal receipt", colunas: 250, nitido: true,  borda: true },
  { id: "ciano",  nome: "cyanotype",       colunas: 440, nitido: false, borda: false },
  { id: "xerox",  nome: "color xerox",     colunas: 440, nitido: false, borda: true },
];
const SCAN = { leitura: 650, varredura: 1100, fase: 2000 }; // ms; fase = quanto cada cópia fica na tela

const BAYER = (() => { // matriz de Bayer 8×8, de 0 a 1
  let m = [[0]];
  for (let n = 1; n < 8; n *= 2) {
    const g = [];
    for (let y = 0; y < n * 2; y++) { g.push([]); for (let x = 0; x < n * 2; x++) {
      const q = m[y % n][x % n] * 4; g[y].push(q + [[0, 2], [3, 1]][Math.floor(y / n)][Math.floor(x / n)]);
    } }
    m = g;
  }
  return m.map((l) => l.map((v) => (v + 0.5) / 64));
})();
const sorte = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const lerp = (a, b, t) => a + (b - a) * t;

// luminância com níveis automáticos (corta 3% de cada ponta)
function luminancia(d, n) {
  const lum = new Float32Array(n);
  for (let i = 0; i < n; i++) lum[i] = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
  const ord = Float32Array.from(lum).sort();
  const lo = ord[Math.floor(n * 0.03)], hi = ord[Math.floor(n * 0.97)] || 1, amp = Math.max(0.05, hi - lo);
  for (let i = 0; i < n; i++) lum[i] = Math.min(1, Math.max(0, (lum[i] - lo) / amp));
  return lum;
}

const PROCESSOS = {
  pixel(src, W, H) {
    const lum = luminancia(src.data, W * H), out = new ImageData(W, H), o = out.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, on = lum[i] > BAYER[y % 8][x % 8]; // pontos acesos na cor do monitor (ciano do DS)
      o[i * 4] = on ? 0 : 0; o[i * 4 + 1] = on ? 210 : 0; o[i * 4 + 2] = on ? 211 : 0; o[i * 4 + 3] = 255;
    }
    return out;
  },
  // impressora térmica: pontos ao acaso, tinta gasta, faixas onde a cabeça falhou
  recibo(src, W, H, semente) {
    const r = sorte(semente), lum = luminancia(src.data, W * H), out = new ImageData(W, H), o = out.data;
    const coluna = new Float32Array(W).fill(1);
    for (let k = 0; k < Math.round(W / 26); k++) { const x = Math.floor(r() * W); coluna[x] = 0.05 + r() * 0.25; if (x + 1 < W && r() > 0.6) coluna[x + 1] = 0.4; }
    for (let y = 0; y < H; y++) {
      const gasto = 0.78 + 0.22 * Math.sin((y / H) * Math.PI); // a tinta falha mais nas pontas da tira
      for (let x = 0; x < W; x++) {
        const i = y * W + x, escuro = Math.pow(1 - lum[i], 1.15) * gasto * coluna[x];
        const tinta = escuro > r();
        o[i * 4] = tinta ? 30 : 246; o[i * 4 + 1] = tinta ? 29 : 243; o[i * 4 + 2] = tinta ? 27 : 236; o[i * 4 + 3] = 255;
      }
    }
    return out;
  },
  // cianotipia: azul da Prússia nas sombras, papel nas luzes
  ciano(src, W, H, semente) {
    const r = sorte(semente), lum = luminancia(src.data, W * H), out = new ImageData(W, H), o = out.data;
    const escuro = [8, 34, 74], meio = [26, 84, 148], claro = [226, 234, 234];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, v = Math.pow(lum[i], 0.95), ruido = (r() - 0.5) * 10;
      const [a, b, t] = v < 0.58 ? [escuro, meio, v / 0.58] : [meio, claro, (v - 0.58) / 0.42];
      for (let c = 0; c < 3; c++) o[i * 4 + c] = Math.max(0, Math.min(255, lerp(a[c], b[c], t) + ruido));
      o[i * 4 + 3] = 255;
    }
    return out;
  },
  // xerox colorido: limiar que esmaga as sombras em preto, cor estourada e ruído por cima
  xerox(src, W, H, semente) {
    const r = sorte(semente), d = src.data, lum = luminancia(d, W * H), out = new ImageData(W, H), o = out.data;
    for (let i = 0; i < W * H; i++) {
      const n = r() - 0.5;
      if (lum[i] < 0.36 + n * 0.22) {
        const p = r() > 0.985 ? 70 : 17;
        o[i * 4] = p; o[i * 4 + 1] = p; o[i * 4 + 2] = p;
      } else {
        const ruido = n * 95;
        for (let c = 0; c < 3; c++) o[i * 4 + c] = Math.max(0, Math.min(255, (d[i * 4 + c] - 128) * 1.45 + 150 + ruido));
      }
      o[i * 4 + 3] = 255;
    }
    return out;
  },
};

class Cartaz {
  constructor(celula, filme, reduzido) {
    this.celula = celula; this.tela = celula.querySelector(".tela");
    this.filme = filme; this.reduzido = reduzido; this.modo = 0; this.ocupado = false;
    this.tela.innerHTML = "";
    if (!filme.image) { this.vazio(); return; }
    const img = new Image();
    img.crossOrigin = "anonymous"; img.referrerPolicy = "no-referrer"; img.decoding = "async";
    img.onload = () => { this.img = img; this.desenhar(0, false); this.rodar(); };
    img.onerror = () => { this.semPixels(); this.rodar(); };
    img.src = filme.image;
  }
  parar() { this.morto = true; }
  // passa pelas fases sozinho: cada cópia fica SCAN.fase na tela, até o xerox
  async rodar() {
    if (this.rodando) return; this.rodando = true;
    while (!this.morto && this.modo < MODOS.length - 1 && (this.img || this.css)) {
      await new Promise((r) => setTimeout(r, SCAN.fase));
      if (this.morto || !this.tela.isConnected) return;
      await this.proximo();
    }
  }
  vazio() { this.tela.innerHTML = `<div class="vazio">${esc(this.filme.title)}</div>`; }

  // se o site da imagem não deixa ler os pixels: meio-tom em CSS, e os modos viram filtros
  semPixels() {
    this.css = true;
    this.tela.innerHTML = `<div class="meio m-pixel"><div class="ht"><img alt="${esc(this.filme.title)} poster" referrerpolicy="no-referrer" src="${esc(this.filme.image)}"></div></div>`;
    this.tela.querySelector("img").onerror = () => this.vazio();
  }

  amostra(W) {
    const H = Math.round(W * 1.5), cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const cx = cv.getContext("2d", { willReadFrequently: true });
    const im = this.img, s = Math.max(W / im.width, H / im.height), w = im.width * s, h = im.height * s;
    cx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
    return { cv, cx, W, H, src: cx.getImageData(0, 0, W, H) };
  }

  desenhar(m, comScan) {
    const modo = MODOS[m];
    let a;
    try { a = this.amostra(modo.colunas); } catch (e) { this.semPixels(); return; }
    a.cx.putImageData(PROCESSOS[modo.id](a.src, a.W, a.H, this.filme.i * 7919 + m), 0, 0);
    a.cv.className = modo.nitido ? "nitido" : "";
    a.cv.setAttribute("role", "img"); a.cv.setAttribute("aria-label", `${this.filme.title} poster, ${modo.nome}`);
    this.celula.classList.toggle("sem-borda", !modo.borda);
    const antigo = this.tela.querySelector("canvas");
    this.tela.appendChild(a.cv);
    if (!comScan || this.reduzido) { if (antigo) antigo.remove(); return Promise.resolve(); }
    a.cv.style.clipPath = "inset(0 0 100% 0)";
    return this.varrer((u) => { a.cv.style.clipPath = `inset(0 0 ${(100 - u * 100).toFixed(2)}% 0)`; }).then(() => {
      a.cv.style.clipPath = ""; if (antigo) antigo.remove();
    });
  }

  // a barra do scanner desce; chama passo(u) de 0 a 1
  varrer(passo) {
    const barra = document.createElement("div"); barra.className = "barra"; this.tela.appendChild(barra);
    return new Promise((res) => {
      const t0 = performance.now();
      const f = (t) => {
        const u = Math.min(1, (t - t0) / SCAN.varredura), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        barra.style.top = `${(e * 100).toFixed(2)}%`; passo(e);
        if (u < 1) requestAnimationFrame(f); else { barra.remove(); res(); }
      };
      requestAnimationFrame(f);
    });
  }

  // a leitura de dados falsa, linha a linha
  ler(m) {
    const modo = MODOS[m], f = this.filme;
    const log = document.createElement("pre"); log.className = "log"; this.tela.appendChild(log);
    const W = modo.colunas, H = Math.round(W * 1.5);
    const linhas = [
      `> scan ${f.id.toLowerCase()}.img`,
      `> source ${this.img ? `${this.img.naturalWidth}×${this.img.naturalHeight}` : "remote"}`,
      `> mode ${modo.nome}`,
      `> out ${W}×${H} px`,
    ];
    return new Promise((res) => {
      if (this.reduzido) { log.remove(); res(); return; }
      const t0 = performance.now();
      const f2 = (t) => {
        const u = Math.min(1, (t - t0) / SCAN.leitura);
        const n = Math.ceil(u * linhas.length), cheio = Math.round(u * 12);
        log.textContent = `${linhas.slice(0, n).join("\n")}\n> read ${"█".repeat(cheio)}${"░".repeat(12 - cheio)} ${Math.round(u * 100)}%`;
        if (u < 1) requestAnimationFrame(f2); else res(log);
      };
      requestAnimationFrame(f2);
    });
  }

  async proximo() {
    if (this.ocupado || (!this.img && !this.css) || this.modo >= MODOS.length - 1) return; // o xerox é a cópia final
    this.ocupado = true;
    const m = this.modo + 1;
    const log = await this.ler(m);
    if (this.css) {
      const meio = this.tela.querySelector(".meio");
      this.celula.classList.toggle("sem-borda", !MODOS[m].borda);
      if (meio && !this.reduzido) await this.varrer(() => {});
      if (meio) meio.className = `meio m-${MODOS[m].id}`;
    } else await this.desenhar(m, true);
    if (log) { log.classList.add("some"); setTimeout(() => log.remove(), 500); }
    this.modo = m; this.ocupado = false;
  }
}

/* ================= REDE ================= */
// Quantos itens entram em cada linha da rede, a altura de cada linha e quantos dados andam nela.
const REDE = { principais: 8, macs: 10, escritores: 14, particulas: 48, linha: 88, troca: 7000 }; // troca: ms entre um país e outro

/* ================= LETREIRO DE PONTOS ================= */
// Fonte 5×7: cada linha é um número de 5 bits. Pontos seguidos na mesma linha viram uma barra.
const PONTOS = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  ".": ["00000", "00000", "00000", "00000", "00000", "00000", "00100"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  " ": ["000", "000", "000", "000", "000", "000", "000"],
};
function letreiro(texto, classe) {
  const linhas = texto.split("|");
  const largura = (l) => [...l].reduce((w, c) => w + (PONTOS[c] || PONTOS[" "])[0].length + 1, -1);
  const W = Math.max(...linhas.map(largura)), H = linhas.length * 9 - 2;
  const el = [];
  linhas.forEach((l, li) => {
    let x0 = 0;
    for (const c of l) {
      const g = PONTOS[c] || PONTOS[" "];
      g.forEach((row, y) => {
        let x = 0;
        while (x < row.length) {
          if (row[x] !== "1") { x++; continue; }
          let fim = x; while (fim + 1 < row.length && row[fim + 1] === "1") fim++;
          const cx = x0 + x, cy = li * 9 + y, atraso = ((cx / W) * 900 + Math.random() * 260).toFixed(0);
          el.push(fim === x
            ? `<circle class="acende" style="animation-delay:${atraso}ms" cx="${cx + 0.5}" cy="${cy + 0.5}" r=".36"/>`
            : `<rect class="acende" style="animation-delay:${atraso}ms" x="${cx + 0.14}" y="${cy + 0.14}" width="${fim - x + 0.72}" height=".72" rx=".36"/>`);
          x = fim + 1;
        }
      });
      x0 += g[0].length + 1;
    }
  });
  return `<svg class="${classe}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${el.join("")}</svg>`;
}

/* ================= COMPONENTE ================= */
class OcpScifiHome extends HTMLElement {
  connectedCallback() {
    if (this._ok) return; this._ok = true;
    this.raiz = this.attachShadow({ mode: "open" });
    this.raiz.innerHTML = `<style>${CSS}</style><div class="aviso">${TEXTOS.carregando}</div>`;
    this.reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.carregar();
  }

  async carregar() {
    let texto;
    try { texto = await baixar(this.getAttribute("fonte") || FONTE); }
    catch (e) {
      try { texto = await baixar(new URL(RESERVA, BASE).href); }
      catch (e2) { this.raiz.querySelector(".aviso").textContent = TEXTOS.erro; return; }
    }
    this.dados = montar(texto);
    const { idxs, filmes } = this.dados;
    const faixa = (tipo, volta) => {
      const its = [...idxs[tipo].values()].sort(tipo === "dec" ? (a, b) => a.k.localeCompare(b.k) : (a, b) => b.filmes.size - a.filmes.size || a.rotulo.localeCompare(b.rotulo));
      const um = its.map((x) => this.tk(x)).join(`<span class="x" aria-hidden="true">×</span>`) + `<span class="x" aria-hidden="true">×</span>`;
      const rep = Math.max(2, Math.ceil(30 / its.length) * 2); // repete o bastante para a faixa não ter buraco
      return `<div class="faixa${volta ? " volta" : ""}" style="--dur:${Math.max(30, its.length * 3)}s"><div class="trilho">${Array(rep).fill(um).join("")}</div></div>`;
    };
    const lin = (a, b) => `<div class="lin"><span>${a}</span><span class="pts" aria-hidden="true"></span><span>${b}</span></div>`;
    this.raiz.innerHTML = `<style>${CSS}</style>
      <div class="crt" aria-hidden="true"></div>
      <div class="vidro">
      <header class="topo-lab">
        <div class="selo" role="img" aria-label="${TEXTOS.lab}">
          <svg class="fagulha" viewBox="0 0 100 100" aria-hidden="true"><path class="t1" d="M53 8L91 72H15Z"/><path class="t2" d="M43 94L9 36H77Z"/></svg>
          <span class="nome" aria-hidden="true">${[...TEXTOS.lab].map((c, i) => `<span class="letra" style="animation-delay:${300 + i * 90}ms">${c}</span>`).join("")}<span class="cur"></span></span>
        </div>
      </header>
      <div class="home">
        <div class="coluna">
          <div class="prompt"><span>gira:scifi % <b class="cmd-f"></b><span class="cursor" aria-hidden="true"></span></span>
            <button class="tecla outro" aria-keyshortcuts="r">[r] ${TEXTOS.outro}</button></div>
          <article class="ficha" aria-live="polite"></article>
        </div>
        <aside class="arvore" hidden aria-label="tree"></aside>
      </div>
      <section class="rede" aria-label="graph"></section>
      <footer class="rodape-sis">
        <div class="painel">
          ${faixa("sub", false)}
          <div class="registro">
            ${lin(`<span class="marca"><svg class="fagulha" viewBox="0 0 100 100" aria-hidden="true"><path class="t1" d="M53 8L91 72H15Z"/><path class="t2" d="M43 94L9 36H77Z"/></svg><b>${TEXTOS.lab}</b></span> // <span class="logo-gira" role="img" aria-label="gira."></span> ${TEXTOS.arquivo}`, `${TEXTOS.desde}`)}
            ${lin(TEXTOS.canal, `${TEXTOS.fonteDados}`)}
          </div>
          <h1 class="letreiro" aria-label="gira. ${TEXTOS.arquivo}">${letreiro(TEXTOS.letreiro, "uma")}${letreiro(TEXTOS.letreiro2, "duas")}</h1>
          <div class="registro baixo">
            ${lin(TEXTOS.noArquivo, `<span class="num">000</span> ${TEXTOS.filmesPl}`)}
            ${lin(TEXTOS.status, `<button class="tecla tela-cheia">[ ${TEXTOS.cheia} ]</button>`)}
          </div>
          ${faixa("dec", true)}
        </div>
      </footer>
      </div>`;
    this.topo(filmes.length);
    this.$ficha = this.raiz.querySelector(".ficha");
    this.$arv = this.raiz.querySelector(".arvore");
    this.$cmd = this.raiz.querySelector(".cmd-f");
    this.raiz.querySelector(".outro").addEventListener("click", () => this.sortear());
    this.$ficha.addEventListener("click", (e) => {
      const b = e.target.closest(".tk"); if (b) this.abrirArvore(b.dataset.t, b.dataset.k);
    });
    this.$arv.addEventListener("click", (e) => this.cliqueArvore(e));
    const rede = this.raiz.querySelector(".rede");
    rede.addEventListener("click", (e) => { const n = e.target.closest(".nd[data-t]"); if (n) this.abrirArvore(n.dataset.t, n.dataset.k); });
    rede.addEventListener("keydown", (e) => { const n = e.target.closest(".nd[data-t]"); if (n && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); this.abrirArvore(n.dataset.t, n.dataset.k); } });
    rede.addEventListener("pointerover", (e) => {
      const n = e.target.closest(".nd"); if (!n) return;
      const idx = [...rede.querySelectorAll(".nd")].indexOf(n);
      const no = this.redeNos && this.redeNos[idx];
      rede.querySelector("svg").classList.add("foco");
      this.redePaths.forEach((p, i) => { const a = this.redeArestas[i]; p.classList.toggle("on", !!no && (a.a === no || a.b === no)); });
    });
    rede.addEventListener("pointerout", (e) => { if (e.target.closest(".nd")) { const s2 = rede.querySelector("svg"); if (s2) s2.classList.remove("foco"); } });
    new IntersectionObserver(([e]) => { this.redeVisivel = e.isIntersecting; }).observe(rede);
    // passar o mouse num país troca o país ativo; sem mouse, os países vão passando sozinhos
    rede.addEventListener("pointerover", (e) => {
      const n = e.target.closest('.nd[data-t="country"]'); this.redeMouse = !!e.target.closest(".nd");
      if (!n || !this.redeFilme) return;
      const it = this.dados.idxs.country.get(n.dataset.k);
      clearTimeout(this._redeHover);
      if (it && it !== this.redePais) this._redeHover = setTimeout(() => this.rede(this.redeFilme, it), 220);
    });
    rede.addEventListener("pointerleave", () => { this.redeMouse = false; clearTimeout(this._redeHover); });
    if (!this.reduzido) setInterval(() => {
      if (!this.redeFilme || this.redeVisivel === false || this.redeMouse || document.hidden) return;
      const ps = [...this.dados.idxs.country.values()].sort((a, b) => b.filmes.size - a.filmes.size || a.rotulo.localeCompare(b.rotulo));
      const i = ps.indexOf(this.redePais);
      this.rede(this.redeFilme, ps[(i + 1) % ps.length]);
    }, REDE.troca);
    this.raiz.querySelector(".rodape-sis").addEventListener("click", (e) => {
      const b = e.target.closest(".tk"); if (b) this.abrirArvore(b.dataset.t, b.dataset.k);
    });
    document.addEventListener("keydown", (e) => {
      if (e.target !== document.body && !this.contains(e.target) && e.target !== this) return;
      if (e.key === "r" && !e.metaKey && !e.ctrlKey && !e.altKey) this.sortear();
      if (e.key === "Escape") this.fecharArvore();
    });
    window.addEventListener("hashchange", () => this.doEndereco());
    if (!this.doEndereco()) this.sortear();
  }

  // contador, tela cheia e os flickers do monitor
  topo(total) {
    const num = this.raiz.querySelector(".registro .num");
    const fim = () => { num.textContent = String(total).padStart(3, "0"); };
    if (this.reduzido) fim();
    else {
      const t0 = performance.now();
      const f = (t) => { const u = Math.min(1, (t - t0) / 1400); num.textContent = String(Math.round(total * u * u)).padStart(3, "0"); if (u < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }
    const bt = this.raiz.querySelector(".tela-cheia");
    if (!this.requestFullscreen) bt.remove();
    else {
      bt.addEventListener("click", () => (document.fullscreenElement ? document.exitFullscreen() : this.requestFullscreen()).catch(() => {}));
      document.addEventListener("fullscreenchange", () => { bt.textContent = `[ ${document.fullscreenElement === this ? TEXTOS.sairCheia : TEXTOS.cheia} ]`; });
    }
    // o letreiro do rodapé acende quando aparece na tela
    const letr = this.raiz.querySelector(".letreiro");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { letr.classList.add("ligado"); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(letr);
    if (this.reduzido) return;
    const vidro = this.raiz.querySelector(".vidro");
    const piscar = () => {
      vidro.classList.remove("pisca"); void vidro.offsetWidth; vidro.classList.add("pisca");
      if (Math.random() < 0.35) setTimeout(() => { vidro.classList.remove("pisca"); void vidro.offsetWidth; vidro.classList.add("pisca"); }, 160);
      setTimeout(piscar, PISCA.min + Math.random() * (PISCA.max - PISCA.min));
    };
    setTimeout(piscar, 2500);
  }

  doEndereco() {
    const h = decodeURIComponent(location.hash.slice(1)).toLowerCase();
    const f = h && this.dados.filmes.find((x) => x.id.toLowerCase() === h);
    if (f && f !== this.filme) { this.mostrar(f); return true; }
    return !!f;
  }

  sortear() {
    const fs = this.dados.filmes.filter((f) => f !== this.filme);
    this.mostrar(fs[Math.floor(Math.random() * fs.length)] || this.dados.filmes[0], true);
  }

  /* ---------- ficha ---------- */
  tk(it, texto) {
    const ativo = this.arvRaiz && this.arvRaiz === it ? " ativo" : "";
    return `<button class="tk${ativo}" data-t="${it.tipo}" data-k="${esc(it.k)}" aria-label="${TEXTOS[it.tipo]}: ${esc(it.rotulo)}">${esc(texto || it.rotulo)}</button>`;
  }

  // sinopse com as macrotags clicáveis
  sinopse(f) {
    const { idxs, raiz } = this.dados;
    return f.synopsis.split(/([A-Za-zÀ-ÖØ-öø-ÿ0-9]+)/).map((p, i) => {
      if (i % 2 === 0) return esc(p);
      const m = idxs.mac.get(raiz(p.toLowerCase()));
      return m ? this.tk(m, p) : esc(p);
    }).join("");
  }

  mostrar(f, novo) {
    this.filme = f;
    if (novo && location.hash.slice(1) !== f.id) history.replaceState(null, "", `#${encodeURIComponent(f.id)}`);
    this.$cmd.textContent = `cat ${f.id.toLowerCase()}`;
    const it = f.it, linhas = (arr) => arr.map((x) => `<p>${this.tk(x)}</p>`).join("");
    const recibo = [
      [TEXTOS.country_, it.country.map((x) => this.tk(x)).join(", ") || "—"],
      [TEXTOS.runtime, f.runtime ? `${esc(f.runtime)} ${TEXTOS.min}` : "—"],
      [TEXTOS.imdb, esc(f.imdb || "—")],
      [TEXTOS.code, esc(f.id)],
    ].map(([a, b]) => `<div class="lin"><span>${a}</span><span class="pts" aria-hidden="true"></span><span class="val">${b}</span></div>`).join("");
    // o botão só existe quando a coluna Script tem o link do roteiro
    const roteiro = f.script ? `<div class="lin"><span>&nbsp;</span><span class="pts" aria-hidden="true"></span>
        <a class="tecla abrir" href="${esc(f.script)}" target="_blank" rel="noopener">[ ${TEXTOS.abrir} ↗ ]</a></div>` : "";
    const tags = it.tag.map((x) => this.tk(x)).join(`<span class="sep" aria-hidden="true"> / </span>`);
    this.$ficha.innerHTML = `
      <div class="c e"></div>
      <div class="c"><p>${this.tk(it.dec[0], String(f.year))}</p><p class="titulo">${esc(f.title)}</p></div>
      <div class="c e"><p class="rot">${TEXTOS.written}</p>${linhas(it.writer)}</div>
      <div class="c"></div>
      <div class="c e cartaz"><div class="tela"></div></div>
      <div class="c"><p class="rot">${TEXTOS.synopsis}</p><p class="sinopse">${this.sinopse(f)}</p></div>
      <div class="c e"><p class="rot">${TEXTOS.subgenres}</p>${linhas(it.sub)}</div>
      <div class="c"></div>
      <div class="c e"><p class="rot">${TEXTOS.direction}</p><p>${TEXTOS.by} ${it.director.map((x) => this.tk(x)).join(", ")}</p></div>
      <div class="c"></div>
      <div class="c larga"><p class="rot">${TEXTOS.tags}</p><p class="tags">${tags}</p></div>
      <div class="recibo">${recibo}${roteiro}</div>
      <div class="fim"><i></i></div>`;
    if (this.cartaz) this.cartaz.parar();
    this.cartaz = new Cartaz(this.$ficha.querySelector(".cartaz"), f, this.reduzido);
    this.rede(f);
    if (this.arvRaiz) this.desenharArvore();
  }

  /* ---------- rede ---------- */
  // Do filme para baixo: subgêneros dele que ainda não se repetem tanto → subgêneros principais → décadas.
  // Do filme para cima: tags → macrotags principais ligadas a elas → roteiristas → países.
  // A rede é viva: o país ativo (começa pelo do filme e vai passando pelos outros, ou segue o mouse)
  // muda os roteiristas e as macrotags; embaixo, os subgêneros principais são os da década do filme.
  rede(f, ativo) {
    const { idxs } = this.dados;
    const porTam = (a, b) => b.filmes.size - a.filmes.size || a.rotulo.localeCompare(b.rotulo);
    if (f !== this.redeFilme) { this.redeFilme = f; this.redeVolta = 0; }
    const paises = [...idxs.country.values()].sort(porTam);
    const pais = ativo || f.it.country[0] || paises[0];
    this.redePais = pais;
    // embaixo: os subgêneros que mais se repetem na década do filme
    const dec = f.it.dec[0];
    const contaSub = new Map();
    dec.filmes.forEach((x) => x.it.sub.forEach((s2) => contaSub.set(s2, (contaSub.get(s2) || 0) + 1)));
    const principais = [...contaSub.keys()].sort((a, b) => contaSub.get(b) - contaSub.get(a) || a.rotulo.localeCompare(b.rotulo)).slice(0, REDE.principais);
    const raros = f.it.sub.filter((x) => !principais.includes(x));
    // em cima: roteiristas dos filmes do país ativo (os do filme primeiro, se forem dele)
    const doPais = [...pais.filmes];
    const contaW = new Map();
    doPais.forEach((x) => x.it.writer.forEach((w) => contaW.set(w, (contaW.get(w) || 0) + 1)));
    const escritores = [...new Set([...f.it.writer.filter((w) => contaW.has(w)), ...[...contaW.keys()].sort((a, b) => contaW.get(b) - contaW.get(a) || a.rotulo.localeCompare(b.rotulo))])].slice(0, REDE.escritores);
    // macrotags: as do filme que também aparecem no país, depois as mais fortes do país
    const contaM = new Map();
    doPais.forEach((x) => x.it.mac.forEach((m) => contaM.set(m, (contaM.get(m) || 0) + 1)));
    const macs = [...new Set([...[...f.it.mac].filter((m) => contaM.has(m)).sort(porTam), ...[...contaM.keys()].sort((a, b) => contaM.get(b) - contaM.get(a) || a.rotulo.localeCompare(b.rotulo))])].slice(0, REDE.macs);
    const filme = { tipo: "film", k: f.id, rotulo: f.title, filmes: new Set([f]) };
    const linhas = [
      ["country", paises], ["writer", escritores], ["macrotag", macs], ["tag", f.it.tag], ["film", [filme]],
      ["subgenre", raros], ["main subgenre", principais], ["decade", [...idxs.dec.values()].sort((a, b) => a.k.localeCompare(b.k))],
    ].filter(([, nos]) => nos.length);
    const meio = linhas.findIndex(([n]) => n === "film");

    // ligações entre linhas vizinhas: o quanto os dois compartilham de filmes
    const peso = (a, b) => {
      if (a.tipo === "tag" && b.tipo === "mac") return a.macs.includes(b) ? a.filmes.size : 0;
      if (a.tipo === "mac" && b.tipo === "tag") return b.macs.includes(a) ? b.filmes.size : 0;
      let n = 0; a.filmes.forEach((x) => { if (b.filmes.has(x)) n++; }); return n;
    };
    const arestas = [];
    for (let i = 0; i < linhas.length - 1; i++) for (const a of linhas[i][1]) for (const b of linhas[i + 1][1]) {
      const w = peso(a, b); if (w) arestas.push({ a, b, w, quente: a.filmes.has(f) && b.filmes.has(f) });
    }
    // ordem dentro de cada linha: média da posição dos vizinhos (menos cruzamentos)
    const ordem = linhas.map(([, nos]) => [...nos]);
    const pos = new Map();
    const marcar = () => ordem.forEach((nos) => nos.forEach((n, j) => pos.set(n, (j + 0.5) / nos.length)));
    marcar();
    for (let volta = 0; volta < 4; volta++) {
      ordem.forEach((nos, i) => {
        if (i === meio) return;
        const viz = (n) => { const ps = arestas.filter((e) => e.a === n || e.b === n).map((e) => pos.get(e.a === n ? e.b : e.a)); return ps.length ? ps.reduce((s, v) => s + v, 0) / ps.length : pos.get(n); };
        nos.sort((a, b) => viz(a) - viz(b)); marcar();
      });
    }
    // desenho
    const W = 1280, X0 = 150, LARG = W - X0 - 16, ALT = REDE.linha, H = linhas.length * ALT + 30, BAR = 7;
    const coords = new Map();
    ordem.forEach((nos, i) => {
      const slot = LARG / nos.length, y = 20 + i * ALT + ALT / 2;
      nos.forEach((n, j) => {
        const w = n.tipo === "film" ? Math.min(160, slot * 0.8) : Math.min(slot * 0.82, 6 + n.filmes.size * 5);
        coords.set(n, { x: X0 + slot * (j + 0.5), y, w, slot, cima: i < meio });
      });
    });
    const curva = (e) => {
      const p = coords.get(e.a), q = coords.get(e.b), y1 = p.y + BAR / 2, y2 = q.y - BAR / 2, m = (y1 + y2) / 2;
      return `M${p.x.toFixed(1)},${y1}C${p.x.toFixed(1)},${m} ${q.x.toFixed(1)},${m} ${q.x.toFixed(1)},${y2}`;
    };
    const corta = (t, slot) => { const max = Math.max(3, Math.floor((slot - 4) / 6.4)); return t.length > max ? `${t.slice(0, max - 1)}…` : t; };
    const svg = [];
    linhas.forEach(([nome], i) => svg.push(`<text class="rl" x="0" y="${20 + i * ALT + ALT / 2}" dominant-baseline="central">${esc(TEXTOS.rede[nome] || nome)}</text>`));
    arestas.forEach((e, i) => svg.push(`<path class="ar${e.quente ? " quente" : ""}" data-i="${i}" d="${curva(e)}" stroke-width="${Math.min(6, 0.6 + e.w * 0.8).toFixed(2)}"/>`));
    this.redeNos = ordem.flat();
    ordem.forEach((nos) => nos.forEach((n) => {
      const c = coords.get(n), ty = c.cima ? c.y - BAR / 2 - 7 : c.y + BAR / 2 + 12;
      const dele = (n.filmes.has(f) ? " dele" : "") + (n === pais ? " ativo" : ""); // os do filme acesos; os outros apagadinhos
      const attrs = n.tipo === "film" ? `class="nd filme-no dele"` : `class="nd${dele}" data-t="${n.tipo}" data-k="${esc(n.k)}" role="button" tabindex="0"`;
      svg.push(`<g ${attrs}><title>${esc(n.rotulo)} · ${TEXTOS.filmesN(n.filmes.size)}</title>
        <rect x="${(c.x - c.w / 2).toFixed(1)}" y="${c.y - BAR / 2}" width="${c.w.toFixed(1)}" height="${BAR}"/>
        <text x="${c.x.toFixed(1)}" y="${ty}" text-anchor="middle">${esc(corta(n.rotulo.toLowerCase(), c.slot))}</text></g>`);
    }));
    const caixa = this.raiz.querySelector(".rede");
    caixa.innerHTML = `<p class="cmd">% graph "${esc(f.title.toLowerCase())}" <span>--from decade --to country</span> --country "${esc(pais.rotulo.toLowerCase())}"</p>
      <div class="rede-tela"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(f.title)}">${svg.join("")}<g class="dados"></g></svg></div>`;
    this.redeArestas = arestas;
    this.redePaths = [...caixa.querySelectorAll("path.ar")];
    this.particulas();
  }

  // dados navegando pelas linhas
  particulas() {
    cancelAnimationFrame(this._pRaf);
    if (this.reduzido || !this.redePaths.length) return;
    const g = this.raiz.querySelector(".rede .dados"), paths = this.redePaths, arestas = this.redeArestas;
    const quentes = paths.filter((p) => p.classList.contains("quente"));
    const nova = () => {
      const p = Math.random() < 0.8 && quentes.length ? quentes[Math.floor(Math.random() * quentes.length)] : paths[Math.floor(Math.random() * paths.length)];
      const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      c.setAttribute("r", (1.4 + Math.random() * 1.4).toFixed(1));
      c.setAttribute("class", Math.random() < 0.12 ? "pt ouro" : "pt");
      g.appendChild(c);
      return { p, c, L: p.getTotalLength(), t: Math.random(), v: (0.08 + Math.random() * 0.18) * (Math.random() < 0.5 ? 1 : -1) };
    };
    const ps = Array.from({ length: REDE.particulas }, nova);
    let t0 = performance.now();
    const f = (t) => {
      const dt = Math.min(0.05, (t - t0) / 1000); t0 = t;
      if (this.redeVisivel !== false) for (let i = 0; i < ps.length; i++) {
        const q = ps[i]; q.t += q.v * dt;
        if (q.t > 1 || q.t < 0) { q.c.remove(); ps[i] = nova(); ps[i].t = ps[i].v > 0 ? 0 : 1; continue; }
        const pt = q.p.getPointAtLength(q.t * q.L);
        q.c.setAttribute("cx", pt.x.toFixed(1)); q.c.setAttribute("cy", pt.y.toFixed(1));
      }
      this._pRaf = requestAnimationFrame(f);
    };
    this._pRaf = requestAnimationFrame(f);
  }

  /* ---------- árvore ---------- */
  // origem: "ficha" (clique na ficha, recomeça o histórico), "sobe" (cd ..) ou "volta" (cd -)
  abrirArvore(tipo, k, origem = "ficha") {
    const it = this.dados.idxs[tipo] && this.dados.idxs[tipo].get(k);
    if (!it) return;
    if (origem === "ficha" && this.arvRaiz === it) { this.fecharArvore(); return; }
    if (origem === "ficha") this.historico = [];
    else if (origem === "sobe" && this.arvRaiz) this.historico.push(this.arvRaiz);
    this.arvRaiz = it;
    this.abertos = new Set(["0"]);
    this.selId = "0";
    this.$ficha.querySelectorAll(".tk").forEach((b) => b.classList.toggle("ativo", b.dataset.t === tipo && b.dataset.k === k));
    this.$arv.hidden = false;
    this.desenharArvore();
    if (matchMedia("(max-width:1180px)").matches) this.$arv.scrollIntoView({ behavior: this.reduzido ? "auto" : "smooth", block: "start" });
  }
  marcarFicha() {
    const r = this.arvRaiz;
    this.$ficha.querySelectorAll(".tk").forEach((b) => b.classList.toggle("ativo", !!r && b.dataset.t === r.tipo && b.dataset.k === r.k));
  }
  fecharArvore() {
    if (!this.arvRaiz) return;
    this.arvRaiz = null; this.historico = []; this.$arv.hidden = true; this.$arv.innerHTML = "";
    this.$ficha.querySelectorAll(".tk.ativo").forEach((b) => b.classList.remove("ativo"));
  }

  // os grupos de um nível, dentro de um conjunto de filmes
  grupos(filmes, tipo, ancestrais) {
    const tagAcima = ancestrais.find((a) => a.tipo === "tag"), macAcima = ancestrais.find((a) => a.tipo === "mac");
    const m = new Map();
    for (const f of filmes) {
      let vs = f.it[tipo] || [];
      if (tipo === "mac" && tagAcima) vs = tagAcima.macs;
      if (tipo === "tag" && macAcima) vs = vs.filter((t) => t.macs.includes(macAcima));
      for (const v of vs) { if (ancestrais.includes(v)) continue; if (!m.has(v)) m.set(v, []); m.get(v).push(f); }
    }
    const lst = [...m].map(([it, fs]) => ({ it, filmes: fs }));
    if (tipo === "dec") lst.sort((a, b) => a.it.k.localeCompare(b.it.k));
    else lst.sort((a, b) => b.filmes.length - a.filmes.length || a.it.rotulo.localeCompare(b.it.rotulo));
    return lst;
  }

  // monta a árvore inteira (é pequena) e desenha só o que está aberto
  desenharArvore() {
    const raiz = this.arvRaiz, niveis = NIVEIS[raiz.tipo];
    const filmesRaiz = [...raiz.filmes].sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));
    let pastas = 0;
    const porId = new Map([["0", { filmes: filmesRaiz, caminho: [raiz] }]]);
    const montarNo = (filmes, nivel, ancestrais, id) => {
      if (nivel >= niveis.length) return filmes.map((f) => ({ filme: f }));
      const gs = this.grupos(filmes, niveis[nivel], ancestrais);
      if (!gs.length) return montarNo(filmes, nivel + 1, ancestrais, id); // nível vazio: pula
      return gs.map((g, i) => {
        pastas++;
        const fid = `${id}.${i}`;
        const no = { it: g.it, n: g.filmes.length, id: fid, filmes: g.filmes, caminho: [...ancestrais, g.it], filhos: null };
        porId.set(fid, no);
        no.filhos = montarNo(g.filmes, nivel + 1, [...ancestrais, g.it], fid);
        return no;
      });
    };
    const arvore = montarNo(filmesRaiz, 0, [raiz], "0");
    const linhas = [];
    const andar = (nos, prefixo) => nos.forEach((no, i) => {
      const ultimo = i === nos.length - 1;
      const pre = prefixo + (ultimo ? "└── " : "├── ");
      if (no.filme) {
        const f = no.filme, atual = f === this.filme ? " atual" : "";
        linhas.push(`<li><span class="pre" aria-hidden="true">${pre}</span><button class="filme${atual}" data-f="${f.i}">${f.year} ${esc(f.title.toLowerCase())}</button></li>`);
        return;
      }
      const aberto = this.abertos.has(no.id);
      linhas.push(`<li><span class="pre" aria-hidden="true">${pre}</span><button class="pasta${no.id === this.selId ? " sel" : ""}" data-id="${no.id}" aria-expanded="${aberto}">${esc(no.it.rotulo.toLowerCase())}/</button><span class="n"> ${no.n}</span></li>`);
      if (aberto) andar(no.filhos, prefixo + (ultimo ? "    " : "│   "));
    });
    if (this.abertos.has("0")) andar(arvore, "");
    const por = niveis.map((t) => TEXTOS.plural[t]).join(",");
    // subir um nível (cd ..) e voltar à árvore anterior (cd -)
    const tipoAcima = ACIMA[raiz.tipo];
    let pais = [];
    if (tipoAcima === "mac") pais = raiz.macs.map((m) => ({ it: m, n: m.filmes.size }));
    else if (tipoAcima) pais = this.grupos(filmesRaiz, tipoAcima, [raiz]).map((g) => ({ it: g.it, n: g.filmes.length }));
    const anterior = this.historico && this.historico[this.historico.length - 1];
    const acima = pais.length || anterior ? `<div class="acima">
        ${anterior ? `<p><button class="tecla volta">[ cd - ]</button> <span class="n">${esc(anterior.rotulo.toLowerCase())}/</span></p>` : ""}
        ${pais.length ? `<p><span class="n">cd ../</span>${pais.map((x) => `<button class="tecla sobe" data-t="${x.it.tipo}" data-k="${esc(x.it.k)}">${esc(x.it.rotulo.toLowerCase())}</button>`).join(`<span class="n"> · </span>`)}</p>` : ""}
      </div>` : "";
    // a lista acompanha a última pasta clicada
    const sel = porId.get(this.selId) || porId.get("0");
    const lista = [...sel.filmes].sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));
    const onde = sel.caminho.map((x) => x.rotulo.toLowerCase()).join("/");
    this.$arv.innerHTML = `
      <div class="prompt"><span>gira:scifi</span><button class="tecla fecha" aria-label="${TEXTOS.fechar}">[esc] ${TEXTOS.fechar}</button></div>
      ${acima}
      <p class="cmd">% tree "${esc(raiz.rotulo.toLowerCase())}" <span>--by ${por}</span></p>
      <ul class="tree">
        <li><button class="pasta raiz${this.selId === "0" ? " sel" : ""}" data-id="0" aria-expanded="${this.abertos.has("0")}">${esc(raiz.rotulo.toLowerCase())}/</button><span class="n"> ${TEXTOS[raiz.tipo]}</span></li>
        ${linhas.join("")}
      </ul>
      <p class="rodape">${TEXTOS.rodape(pastas, filmesRaiz.length)}</p>
      <div class="caixa">
        <p class="cmd ls">% ls "${esc(onde)}" <span>${TEXTOS.filmesN(lista.length)}</span></p>
        <ul class="todos">${lista.map((f) => `<li><button class="filme${f === this.filme ? " atual" : ""}" data-f="${f.i}">${f.year} ${esc(f.title.toLowerCase())}</button></li>`).join("")}</ul>
      </div>`;
  }

  cliqueArvore(e) {
    if (e.target.closest(".fecha")) { this.fecharArvore(); return; }
    const sobe = e.target.closest(".sobe");
    if (sobe) { this.abrirArvore(sobe.dataset.t, sobe.dataset.k, "sobe"); this.marcarFicha(); return; }
    if (e.target.closest(".volta")) {
      const ant = this.historico.pop();
      if (ant) { this.abrirArvore(ant.tipo, ant.k, "volta"); this.marcarFicha(); }
      return;
    }
    const p = e.target.closest(".pasta");
    if (p) {
      const id = p.dataset.id;
      this.selId = id;
      if (this.abertos.has(id) && id !== "0") [...this.abertos].forEach((x) => { if (x === id || x.startsWith(`${id}.`)) this.abertos.delete(x); });
      else this.abertos.add(id);
      this.desenharArvore();
      const b = this.$arv.querySelector(`.pasta[data-id="${id}"]`); if (b) b.focus({ preventScroll: true });
      return;
    }
    const f = e.target.closest(".filme");
    if (f) {
      this.mostrar(this.dados.filmes[+f.dataset.f], true);
      const b = this.$arv.querySelector(`.filme[data-f="${f.dataset.f}"]`); if (b) b.focus({ preventScroll: true });
      if (matchMedia("(max-width:1180px)").matches) this.$ficha.scrollIntoView({ behavior: this.reduzido ? "auto" : "smooth" });
    }
  }
}

if (!customElements.get("ocp-scifi-home")) customElements.define("ocp-scifi-home", OcpScifiHome);
})();
