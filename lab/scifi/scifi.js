/* =====================================================================
   Mapa de relações · Ficção científica · Outra Coisa é Possível
   Arquivo único: estilo e comportamento. Os dados vêm de um CSV.

   Uso em qualquer página da gira.:

     <ocp-scifi></ocp-scifi>
     <script src="/lab/scifi/scifi.js?v=1" defer></script>

   Atributos de <ocp-scifi> (todos opcionais):
     fonte="https://…output=csv"   a planilha publicada (padrão: FONTE abaixo;
                                   se falhar, scifi.csv ao lado deste arquivo)
     parado                        começa sem a caminhada animada

   Colunas lidas do CSV (pelo nome, maiúsculas não importam):
     Title · Year · Writer · Subgenres · AI-Gen Tags · Image
     Opcionais: Director · Code · Link (para onde vai "abrir o filme";
     sem Link, abre a busca do IMDb pelo título e ano)

   Como funciona:
     Abre com o mapa inteiro (décadas → subgêneros → macrotags → tags que se repetem →
     tags solitárias), fecha anel por anel até sobrarem as décadas e começa a caminhar:
     abre uma década, um subgênero, uma macrotag, as tags até a ponta, e volta por outra tag
     até outro subgênero. Quando a pessoa clica, a caminhada para (e volta depois de RETOMAR).
     Clique na década, no subgênero e na macrotag abre o próximo passo; clique na tag abre a
     lista de filmes. No centro fica o caminho escrito: clicar numa linha volta àquele passo.
   Macrotags: as palavras das AI-Gen Tags ("Body Horror" → body, horror) que aparecem
   em pelo menos MIN_TAGS tags diferentes, menos as PALAVRAS_FORA.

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

// Palavras que NÃO viram macrotag. Acrescente ou tire à vontade (minúsculas).
const PALAVRAS_FORA = [
  "gone", "wrong", "speculative", "mandatory", "life", "mass", "vs", "room",
  "mysterious", "quest", "future", "theme", "deep", "advanced", "derelict", "failed",
];
// Palavras de ligação, sempre fora.
const FUNCIONAIS = ["a", "an", "the", "of", "and", "or", "in", "on", "to", "for", "with", "by", "from", "as", "at", "into", "sci", "fi"];
// Palavras que contam como a mesma macrotag (a da esquerda vira a da direita).
// Plurais simples já se juntam sozinhos (androids → android, se "android" existir).
const APELIDOS = {
  "cybernetics": "cybernetic",
  "dystopia": "dystopian",
  "technological": "technology",
};
const MIN_TAGS = 2;              // uma palavra vira macrotag se estiver em pelo menos N AI-Gen Tags
const VELOCIDADE = 1;            // 1 = normal; 2 = duas vezes mais rápido

const TEXTOS = {
  dec: "decade", sub: "subgenre", mac: "macrotag", rep: "recurring tag", sol: "single tag",
  filmes: (n) => n === 1 ? "1 film" : `${n} films`,
  abrir: "open", fechar: "close", pausar: "pause the walk", seguir: "resume the walk",
  mais: "zoom in", menos: "zoom out", centro: "recenter",
  carregando: "loading films…", erro: "Could not load the spreadsheet.",
  rotulo: (n) => `Relations map of ${n} science fiction films`,
};

// Raios dos anéis (unidades do desenho; o círculo todo tem 1520 de lado).
const LADO = 1520;

/* ================= FONTES ================= */
if (!document.getElementById("ocp-scifi-fontes")) {
  const f = document.createElement("style"); f.id = "ocp-scifi-fontes";
  f.textContent = `@font-face{font-family:"Instrument Sans";src:url("${FONTES}InstrumentSans-Variable.woff2") format("woff2");font-weight:400 700;font-stretch:75% 100%;font-style:normal;font-display:block}
@font-face{font-family:"Cormorant Garamond";src:url("${FONTES}CormorantGaramond-Italic-Variable.woff2") format("woff2");font-weight:300 700;font-style:italic;font-display:swap}
@font-face{font-family:"Courier Prime";src:url("${FONTES}CourierPrime-Regular.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}`;
  document.head.appendChild(f);
}

/* ================= ESTILO ================= */
const GRAO = `url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.6 -.35"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>')}")`;

const CSS = `
:host{--papel:#fbf8f4;--tinta:#141414;--cinza:#c9c4bb;--grafite:#5c5852;
  display:block;position:relative;background:var(--tinta);color:var(--papel);
  font-family:"Instrument Sans","Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased}
*{box-sizing:border-box}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
.palco{position:relative;width:100%;height:min(100vh,100vw);min-height:560px;max-height:1400px;overflow:hidden}
svg.mapa{display:block;width:100%;height:100%;cursor:default;user-select:none;-webkit-user-select:none}
svg.mapa.arrasta{cursor:grab}svg.mapa.arrasta:active{cursor:grabbing}
.aviso{position:absolute;inset:0;display:grid;place-items:center;font:400 13px/1.4 "Courier Prime",monospace;color:var(--cinza)}

/* arestas (a opacidade vem do script) */
.aresta{fill:none;stroke:var(--papel);stroke-width:.7}
.aresta.caminho{stroke-width:1.6}
.aresta.leque{stroke-width:.9}

/* nós (opacidade e tamanho vêm do script) */
.no{cursor:pointer}
.no circle{fill:var(--papel);transform-box:fill-box;transform-origin:center;transition:transform .5s}
.no text{fill:var(--papel)}
.no:hover text,.no:focus-visible text{opacity:1}
.no:focus{outline:none}.no:focus-visible circle,.no:hover circle{transform:scale(2.2)}
.t-sub text{font-family:"Instrument Sans",sans-serif;font-weight:600;font-stretch:80%}
.t-mac text{font-family:"Instrument Sans",sans-serif;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
.t-rep text{font-family:"Instrument Sans",sans-serif;font-weight:700;font-stretch:80%}
.t-sol text{font-family:"Courier Prime",monospace}
.tudo .t-sub text{font-weight:500;font-stretch:88%}.tudo .t-mac text{font-weight:650;letter-spacing:.16em}
.t-mac circle{transform:scale(1.25)}
.t-dec .arco{fill:none;stroke:var(--cinza);stroke-width:5;transition:stroke .4s}
.t-dec text{font-family:"Instrument Sans",sans-serif;font-weight:700;font-stretch:78%}
.t-dec:hover .arco,.t-dec.aceso .arco,.t-dec.escolhido .arco{stroke:var(--papel)}
.escolhido circle{transform:scale(2.4)}
.t-sub.escolhido text,.t-mac.escolhido text,.aberto .t-dec text{visibility:hidden}
.no.aceso circle{transform:scale(2.8)}
.no.aceso text{text-decoration:underline;text-decoration-thickness:.08em;text-underline-offset:.18em}
.trilha text{fill:var(--papel);cursor:pointer;font-family:"Instrument Sans",sans-serif;font-weight:700;font-stretch:78%;
  text-transform:uppercase;animation:surge .5s ease-out}
.trilha text:hover,.trilha text:focus-visible{text-decoration:line-through;outline:none}
@keyframes surge{from{opacity:0}}
.pulso{fill:var(--papel);pointer-events:none}
.halo{fill:none;stroke:var(--papel);stroke-opacity:.45;pointer-events:none}

/* legenda e controles */
.controles{position:absolute;right:clamp(12px,2vw,28px);bottom:clamp(12px,2vw,24px);display:flex;gap:6px}
.controles button{width:34px;height:34px;border:1px solid rgba(251,248,244,.35);border-radius:50%;display:grid;place-items:center;
  font:400 15px/1 "Courier Prime",monospace;color:var(--papel);transition:background .2s,color .2s}
.controles button:hover,.controles button:focus-visible{background:var(--papel);color:var(--tinta);outline:none}
.dica{position:absolute;pointer-events:none;padding:4px 8px;background:var(--papel);color:var(--tinta);
  font:400 11px/1.3 "Courier Prime",monospace;white-space:nowrap;transform:translate(-50%,calc(-100% - 10px));opacity:0;transition:opacity .15s}
.dica.on{opacity:1}

/* painel da lista */
.palco.coberto .controles{visibility:hidden}
.painel{position:absolute;inset:clamp(10px,3vw,44px);background:var(--papel);color:var(--tinta);display:none;
  grid-template-columns:minmax(180px,30%) 1fr;z-index:3}
.direita{display:grid;grid-template-rows:auto 1fr;min-height:0;min-width:0}
.painel.on{display:grid;animation:entra .35s cubic-bezier(.2,.7,.2,1)}
@keyframes entra{from{opacity:0}}
.cab{display:flex;align-items:center;gap:14px;padding:clamp(14px,2vw,26px) clamp(14px,2vw,26px) 14px;border-bottom:3px solid var(--tinta)}
.cab h2{margin:0;flex:1;min-width:0;overflow-wrap:anywhere;font:700 clamp(22px,3vw,40px)/1 "Instrument Sans",sans-serif;font-stretch:78%;
  letter-spacing:-.01em;text-transform:uppercase}
.cab .x{font:400 28px/1 "Instrument Sans",sans-serif;width:38px;height:38px;flex:none}
.cab .x:hover,.cab .x:focus-visible{background:var(--tinta);color:var(--papel);outline:none}
.lado{padding:clamp(14px,2vw,26px);border-right:3px solid var(--tinta);display:flex;flex-direction:column;gap:14px;min-height:0;overflow:auto}
.cartaz{position:relative;margin:0;aspect-ratio:2/3;background:#2a2a2a;overflow:hidden;flex:none}
.cartaz img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.22) brightness(.96) sepia(.08);
  animation:tremor 3.2s steps(1) infinite}
.cartaz .vazio{position:absolute;inset:0;display:grid;place-items:center;padding:16px;text-align:center;color:var(--cinza);
  font:700 20px/1.05 "Instrument Sans",sans-serif;font-stretch:78%;text-transform:uppercase}
.cartaz::before{content:"";position:absolute;inset:-60%;background-image:${GRAO};background-size:220px;opacity:.55;mix-blend-mode:overlay;
  animation:grao .9s steps(7) infinite;z-index:1;pointer-events:none}
.cartaz::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;
  background:radial-gradient(ellipse at center,transparent 52%,rgba(0,0,0,.55) 100%),
  linear-gradient(90deg,transparent 0 31%,rgba(255,255,255,.16) 31.2%,transparent 31.5% 100%);
  animation:risco 4.7s steps(1) infinite}
@keyframes grao{0%{transform:translate(0,0)}14%{transform:translate(-7%,4%)}28%{transform:translate(5%,-6%)}42%{transform:translate(-3%,9%)}
  57%{transform:translate(8%,2%)}71%{transform:translate(-9%,-3%)}85%{transform:translate(3%,7%)}}
@keyframes tremor{0%{filter:grayscale(1) contrast(1.22) brightness(.96) sepia(.08)}37%{filter:grayscale(1) contrast(1.25) brightness(.9) sepia(.08)}
  41%{filter:grayscale(1) contrast(1.2) brightness(1.02) sepia(.08)}73%{filter:grayscale(1) contrast(1.24) brightness(.93) sepia(.08)}}
@keyframes risco{0%{background-position:0 0,0 0}22%{background-position:0 0,38% 0}47%{background-position:0 0,-21% 0}71%{background-position:0 0,64% 0}}
.abrir{display:flex;justify-content:space-between;align-items:center;width:100%;padding:12px 14px;background:var(--tinta);color:var(--papel);
  font:700 15px "Instrument Sans",sans-serif;font-stretch:78%;letter-spacing:.06em;text-transform:uppercase;text-decoration:none}
.abrir:hover,.abrir:focus-visible{background:#000;outline:2px solid var(--tinta);outline-offset:2px}
.lista{overflow:auto;min-height:0;padding:0 0 24px}
.linha{display:grid;grid-template-columns:4.2em minmax(0,1.5fr) minmax(0,1.3fr) minmax(0,1.3fr);gap:14px;align-items:baseline;
  width:100%;text-align:left;padding:9px clamp(14px,2vw,26px);border-bottom:1px solid var(--tinta)}
.grupo{border-top:3px solid var(--tinta);margin-top:-1px}
.grupo:first-child{border-top:0}
button.linha{font:400 12.5px/1.35 "Courier Prime",monospace;transition:background .15s}
button.linha .tt{font:700 15px/1.2 "Instrument Sans",sans-serif;font-stretch:80%;text-transform:uppercase}
button.linha:hover{background:var(--cinza)}
button.linha:focus-visible{outline:2px solid var(--tinta);outline-offset:-2px}
button.linha.sel{background:var(--tinta);color:var(--papel)}
@media (max-width:760px){
  .palco{height:auto;min-height:0;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;padding:0 0 16px}
  svg.mapa{height:auto;aspect-ratio:1/1;flex:0 0 100%}
  .controles{position:static;margin:0 12px 0 auto}
  .controles button{width:38px;height:38px}
  .painel{position:fixed;inset:0;z-index:50}
  .painel.on{display:block;overflow:auto}
  .direita{display:block}
  .lado{display:grid;grid-template-columns:40% 1fr;align-items:end;border-right:0;border-bottom:3px solid var(--tinta);overflow:visible}
  .lista{overflow:visible}
  .linha{grid-template-columns:3.4em 1fr;gap:2px 10px}
  .linha .wr,.linha .sg{grid-column:2;font-size:11px}
}
@media (prefers-reduced-motion:reduce){
  .cartaz img,.cartaz::before,.cartaz::after{animation:none}
  .painel.on{animation:none}
}`;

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

function lista(s) { return (s || "").split(/[,;]/).map((x) => x.trim()).filter(Boolean); }
const chave = (s) => s.toLowerCase().replace(/\s+/g, " ").trim();
// entre duas grafias, fica a que tem mais maiúsculas ("Techno-Horror" vence "Techno-horror")
const melhor = (a, b) => (b.replace(/[^A-Z]/g, "").length > a.replace(/[^A-Z]/g, "").length ? b : a);

function montar(texto) {
  const [cab, ...linhas] = lerCSV(texto);
  const idx = (...nomes) => cab.findIndex((h) => nomes.includes(h.trim().toLowerCase()));
  const C = {
    code: idx("code"), title: idx("title", "título", "titulo"), year: idx("year", "ano"),
    director: idx("director", "diretor", "direção"), writer: idx("writer", "writers", "roteirista", "roteiristas"),
    subs: idx("subgenres", "subgenre", "subgêneros"), tags: idx("ai-gen tags", "ai gen tags", "tags"),
    image: idx("image", "imagem", "poster", "pôster"), link: idx("link", "url", "imdb"),
  };
  const v = (l, i) => (i >= 0 ? (l[i] || "").trim() : "");

  const filmes = linhas.map((l, i) => ({
    id: v(l, C.code) || `f${i}`, title: v(l, C.title), year: parseInt(v(l, C.year), 10),
    director: v(l, C.director), writer: v(l, C.writer), subs: lista(v(l, C.subs)),
    tags: lista(v(l, C.tags)), image: v(l, C.image), link: v(l, C.link),
  })).filter((f) => f.title && f.year);
  filmes.sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));
  filmes.forEach((f, i) => { f.i = i; f.dec = Math.floor(f.year / 10) * 10; });

  const nos = new Map();
  const no = (tipo, k, rotulo) => {
    const id = `${tipo}:${k}`;
    let n = nos.get(id);
    if (!n) { n = { id, tipo, k, rotulo, filmes: new Set(), viz: new Set() }; nos.set(id, n); }
    else n.rotulo = melhor(n.rotulo, rotulo);
    return n;
  };

  // décadas, subgêneros e tags
  for (const f of filmes) {
    f.nDec = no("dec", String(f.dec), `${f.dec}s`); f.nDec.filmes.add(f);
    f.nSubs = [...new Map(f.subs.map((s) => [chave(s), s])).entries()].map(([k, s]) => { const n = no("sub", k, s); n.filmes.add(f); return n; });
    f.nTags = [...new Map(f.tags.map((s) => [chave(s), s])).entries()].map(([k, s]) => { const n = no("tag", k, s); n.filmes.add(f); return n; });
    f.subs = f.nSubs.map((n) => n.rotulo);
  }
  const tags = [...nos.values()].filter((n) => n.tipo === "tag");
  tags.forEach((t) => { t.tipo = t.filmes.size > 1 ? "rep" : "sol"; });

  // macrotags: palavras das tags
  const fora = new Set([...PALAVRAS_FORA, ...FUNCIONAIS].map((p) => p.toLowerCase()));
  const palavrasDe = (t) => t.k.split(/[^a-z0-9à-öø-ÿ]+/i).filter((p) => p.length > 1);
  const todas = new Set(tags.flatMap(palavrasDe));
  const raiz = (p) => {
    if (APELIDOS[p]) return APELIDOS[p];
    if (p.length > 3 && p.endsWith("s") && !p.endsWith("ss") && todas.has(p.slice(0, -1))) return p.slice(0, -1);
    return p;
  };
  const porPalavra = new Map();
  for (const t of tags) {
    t.palavras = [...new Set(palavrasDe(t).map(raiz))].filter((p) => !fora.has(p));
    t.palavras.forEach((p) => { if (!porPalavra.has(p)) porPalavra.set(p, new Set()); porPalavra.get(p).add(t); });
  }
  const arestas = new Map();
  const liga = (a, b, kind) => {
    if (a === b) return;
    const id = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
    if (!arestas.has(id)) arestas.set(id, { id, a, b, kind });
    a.viz.add(b); b.viz.add(a);
  };
  for (const [p, ts] of porPalavra) {
    if (ts.size < MIN_TAGS) continue;
    const m = no("mac", p, p);
    for (const t of ts) { t.filmes.forEach((f) => m.filmes.add(f)); liga(m, t, "k-mac-tag"); (t.macs ||= []).push(m); }
  }
  for (const t of tags) t.macs ||= [];

  // décadas ↔ subgêneros ↔ macrotags
  for (const f of filmes) {
    f.nSubs.forEach((s) => liga(f.nDec, s, "k-dec-sub"));
    const macs = new Set(f.nTags.flatMap((t) => t.macs));
    f.nSubs.forEach((s) => macs.forEach((m) => liga(s, m, "k-sub-mac")));
  }
  // tags sem macrotag: ligam-se às tags do mesmo filme (de preferência às que se repetem), senão aos subgêneros
  for (const t of tags) {
    if (t.macs.length) continue;
    const irmas = [...t.filmes].flatMap((f) => f.nTags).filter((x) => x !== t && x.macs.length);
    const alvo = irmas.filter((x) => x.tipo === "rep");
    if (alvo.length) alvo.forEach((x) => liga(t, x, "k-tag-tag"));
    else if (irmas.length) liga(t, irmas[0], "k-tag-tag");
    else [...t.filmes].forEach((f) => f.nSubs.forEach((s) => liga(t, s, "k-sub-tag")));
  }
  // vizinhança por filme entre tags (para a caminhada ir "até a ponta"; não desenhada)
  for (const t of tags) {
    t.irmas = new Set();
    t.filmes.forEach((f) => f.nTags.forEach((x) => { if (x !== t) t.irmas.add(x); }));
  }
  posicionar(filmes, nos);
  return { filmes, nos, arestas };
}

/* ================= GEOMETRIA ================= */
const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
const INICIO = -Math.PI / 2;

function posicionar(filmes, nos) {
  const n = filmes.length || 1;
  const passo = (2 * Math.PI) / n;
  filmes.forEach((f) => { f.ang = INICIO + passo * (f.i + 0.5); });
  const media = (nd) => {
    let s = 0, c = 0;
    nd.filmes.forEach((f) => { s += Math.sin(f.ang); c += Math.cos(f.ang); });
    const a = Math.atan2(s, c);
    return ((a - INICIO) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
  };
  // décadas: arcos proporcionais aos filmes
  const decs = [...nos.values()].filter((x) => x.tipo === "dec").sort((a, b) => +a.k - +b.k);
  const folga = decs.length > 1 ? 0.05 : 0;
  for (const d of decs) {
    const fs = [...d.filmes].sort((a, b) => a.i - b.i);
    d.a0 = INICIO + passo * fs[0].i + folga / 2;
    d.a1 = INICIO + passo * (fs[fs.length - 1].i + 1) - folga / 2;
    if (decs.length === 1) d.a1 = d.a0 + 2 * Math.PI - 0.001;
    d.ang = (d.a0 + d.a1) / 2; d.r = 0;
    [d.x, d.y] = polar(d.r, d.ang);
  }
  // demais anéis: ordem pela média angular dos filmes, espaçamento uniforme
  for (const tipo of ["sub", "mac", "rep", "sol"]) {
    const anel = [...nos.values()].filter((x) => x.tipo === tipo);
    anel.forEach((x) => { x.m = media(x); });
    anel.sort((a, b) => a.m - b.m || a.rotulo.localeCompare(b.rotulo));
    anel.forEach((x, i) => {
      x.ang = INICIO + (2 * Math.PI * (i + 0.5)) / anel.length; x.r = 0;
      [x.x, x.y] = polar(x.r, x.ang);
    });
  }
}

// ponto de saída de um nó; nas décadas, o ponto do arco mais próximo do outro nó
function ponta(n, outro) {
  if (n.tipo !== "dec") return n;
  let a = outro.ang;
  while (a < n.a0 - Math.PI) a += 2 * Math.PI;
  while (a > n.a0 + Math.PI) a -= 2 * Math.PI;
  a = Math.max(n.a0 + 0.02, Math.min(n.a1 - 0.02, a));
  const [x, y] = polar(n.r, a);
  return { x, y, r: n.r, ang: a };
}

function curva(a0, b0) {
  const a = ponta(a0, b0), b = ponta(b0, a0);
  const rm = a.r === b.r ? a.r * 0.78 : (a.r + b.r) / 2;
  const [c1x, c1y] = polar(rm, a.ang), [c2x, c2y] = polar(rm, b.ang);
  const f = (v) => v.toFixed(1);
  return `M${f(a.x)},${f(a.y)}C${f(c1x)},${f(c1y)} ${f(c2x)},${f(c2y)} ${f(b.x)},${f(b.y)}`;
}

function arco(r, a0, a1, inverso) {
  const [x0, y0] = polar(r, a0), [x1, y1] = polar(r, a1);
  const grande = a1 - a0 > Math.PI ? 1 : 0;
  return inverso
    ? `M${x1.toFixed(1)},${y1.toFixed(1)}A${r},${r} 0 ${grande} 0 ${x0.toFixed(1)},${y0.toFixed(1)}`
    : `M${x0.toFixed(1)},${y0.toFixed(1)}A${r},${r} 0 ${grande} 1 ${x1.toFixed(1)},${y1.toFixed(1)}`;
}

const NS = "http://www.w3.org/2000/svg";
const el = (tag, at = {}, pai) => {
  const e = document.createElementNS(NS, tag);
  for (const k in at) e.setAttribute(k, at[k]);
  if (pai) pai.appendChild(e);
  return e;
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ================= COMPONENTE ================= */
// Raios: "tudo" é o mapa inteiro da abertura; "caminho" é a navegação aberta por passos.
const RAIO_TUDO = { dec: 92, sub: 205, mac: 318, rep: 432, sol: 562 };
const FS_TUDO = { dec: 27, sub: 9.5, mac: 8.6, rep: 10, sol: 8.4 };
const LOP_TUDO = { dec: 0.85, sub: 0.5, mac: 0.62, rep: 0.6, sol: 0.42 };
const CAMINHO = { decAberto: 270, dec: 118, sub: 205, mac: 285, frente: [0, 300, 370, 400] };
const FS_MAX = { sub: 30, mac: 22, rep: 25, sol: 21 };
const LARGURA = { sub: 0.5, mac: 0.78, rep: 0.5, sol: 0.6 }; // largura média de um caractere, em ems
const LIMITE = 748;                                          // até onde os rótulos podem ir
const ABERTURA = { mostra: 2600, anel: 750 };                // ms: mapa inteiro parado; intervalo entre anéis que fecham
const RETOMAR = 45000;                                       // ms parado até a caminhada voltar sozinha (0 = nunca)

const angDif = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };

class OcpScifi extends HTMLElement {
  connectedCallback() {
    if (this._ok) return; this._ok = true;
    const raiz = this.attachShadow({ mode: "open" });
    raiz.innerHTML = `<style>${CSS}</style>
      <div class="palco"><div class="aviso">${TEXTOS.carregando}</div></div>
      <section class="painel" role="dialog" aria-modal="false" aria-labelledby="pt"></section>`;
    this.$palco = raiz.querySelector(".palco");
    this.$painel = raiz.querySelector(".painel");
    this.caminho = []; this.modo = "tudo"; this.tk = 0; this.visitas = new Map();
    this.carregar();
  }
  disconnectedCallback() { this.tk++; cancelAnimationFrame(this._raf); this._raf = 0; this._io && this._io.disconnect(); }

  async carregar() {
    let texto;
    try { texto = await baixar(this.getAttribute("fonte") || FONTE); }
    catch (e) {
      try { texto = await baixar(new URL(RESERVA, BASE).href); }
      catch (e2) { this.$palco.querySelector(".aviso").textContent = TEXTOS.erro; return; }
    }
    this.dados = montar(texto);
    this.desenhar();
    this.reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.pausado = this.hasAttribute("parado") || this.reduzido;
    this.marcarPlay();
    this._io = new IntersectionObserver(([e]) => { this.visivel = e.isIntersecting; }, { threshold: 0.15 });
    this._io.observe(this.$palco);
    this.layoutTudo(true);
    if (this.pausado) this.ir([]);
    else this.auto(true);
  }

  /* ---------- desenho ---------- */
  desenhar() {
    const { nos, filmes } = this.dados;
    const h = LADO / 2;
    this.$palco.innerHTML = "";
    const svg = el("svg", { class: "mapa", viewBox: `${-h} ${-h} ${LADO} ${LADO}`, role: "img", "aria-label": TEXTOS.rotulo(filmes.length) }, this.$palco);
    this.$svg = svg;
    this.$cena = el("g", {}, svg);
    this.$gA = el("g", { class: "arestas" }, this.$cena);
    const gN = el("g", { class: "nos" }, this.$cena);
    this.$trilha = el("g", { class: "trilha" }, this.$cena);
    this.$pulso = el("g", { style: "display:none" }, this.$cena);
    el("circle", { class: "halo", r: 10 }, this.$pulso);
    el("circle", { class: "pulso", r: 4 }, this.$pulso);
    this.$guia = el("path", { d: "M0,0", fill: "none", stroke: "none" }, this.$cena);

    let dIdx = 0;
    for (const n of nos.values()) {
      n.cur = { r: 0, a: n.ang, op: 0, lop: 0, fs: 10 };
      n.alvo = { ...n.cur };
      const g = el("g", { class: `no t-${n.tipo}`, "data-id": n.id, role: "button", tabindex: "-1",
        "aria-label": `${TEXTOS[n.tipo]}: ${n.rotulo}` }, gN);
      n.el = g;
      if (n.tipo === "dec") {
        n.$arco = el("path", { class: "arco" }, g);
        n.$base = el("path", { id: `dc${dIdx}`, fill: "none" }, g);
        n.$txt = el("text", {}, g);
        const tp = el("textPath", { href: `#dc${dIdx++}`, startOffset: "50%", "text-anchor": "middle" }, n.$txt);
        tp.textContent = n.rotulo;
        n.$dot = el("circle", { r: 3.4 }, g);
      } else {
        n.$dot = el("circle", { cy: 0, r: 2.2 }, g);
        n.$txt = el("text", { y: 0, "dominant-baseline": "central" }, g);
        n.$txt.textContent = n.rotulo;
      }
    }
    this.arestas = new Map(); // chave → {el, a, b, base, alvo, op, classe}

    const ctr = document.createElement("div"); ctr.className = "controles";
    ctr.innerHTML = `<button data-z="-1" aria-label="${TEXTOS.menos}">−</button><button data-z="0" aria-label="${TEXTOS.centro}">○</button><button data-z="1" aria-label="${TEXTOS.mais}">+</button><button class="play"></button>`;
    this.$palco.appendChild(ctr);
    this.$play = ctr.querySelector(".play");
    this.$dica = document.createElement("div"); this.$dica.className = "dica"; this.$palco.appendChild(this.$dica);

    this.zoom = { k: 1, x: 0, y: 0 };
    ctr.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b === this.$play) {
        this.pausado = !this.pausado; this.marcarPlay();
        if (this.pausado) this.usuarioAgiu(true); else this.auto(false);
        return;
      }
      const z = +b.dataset.z;
      if (z === 0) this.zoom = { k: 1, x: 0, y: 0 };
      else this.zoom.k = Math.min(4, Math.max(1, this.zoom.k * (z > 0 ? 1.45 : 1 / 1.45)));
      if (this.zoom.k === 1) { this.zoom.x = 0; this.zoom.y = 0; }
      this.aplicarZoom();
    });
    this.eventos();
  }

  marcarPlay() {
    this.$play.textContent = this.pausado ? "▸" : "॥";
    this.$play.setAttribute("aria-label", this.pausado ? TEXTOS.seguir : TEXTOS.pausar);
  }

  aplicarZoom() {
    const { k, x, y } = this.zoom;
    this.$cena.setAttribute("transform", `translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${k})`);
    this.$svg.classList.toggle("arrasta", k > 1);
  }

  /* ---------- estados ---------- */
  aresta(a, b, classe, base) {
    const k = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
    let e = this.arestas.get(k);
    if (!e) { e = { el: el("path", { class: "aresta" }, this.$gA), a, b, op: 0 }; this.arestas.set(k, e); }
    e.alvo = 1; e.base = base; e.el.setAttribute("class", `aresta ${classe}`);
    return e;
  }
  zerarArestas() { this.arestas.forEach((e) => { e.alvo = 0; }); }

  layoutTudo(agora) {
    this.modo = "tudo"; this.caminho = [];
    for (const n of this.dados.nos.values()) {
      n.alvo = { r: RAIO_TUDO[n.tipo], a: n.ang, op: 1, lop: LOP_TUDO[n.tipo], fs: FS_TUDO[n.tipo] };
      if (agora) n.cur = { ...n.alvo, op: 0, lop: 0 };
    }
    this.zerarArestas();
    for (const ar of this.dados.arestas.values()) this.aresta(ar.a, ar.b, ar.kind, ar.kind === "k-dec-sub" ? 0.16 : 0.085);
    this.$svg.classList.add("tudo");
    this.desenharTrilha();
    this.mexer();
  }

  fecharAnel(tipo) {
    for (const n of this.dados.nos.values()) if (n.tipo === tipo) { n.alvo.op = 0; n.alvo.lop = 0; n.alvo.r *= 0.92; }
    this.mexer();
  }

  // abre o mapa no caminho P = [década, subgênero, macrotag]
  ir(P) {
    this.modo = "caminho"; this.caminho = P; this.$svg.classList.remove("tudo");
    this.$svg.classList.toggle("aberto", P.length > 0);
    const nivel = P.length;
    const { nos, filmes } = this.dados;
    let F = new Set(filmes);
    P.forEach((p) => { F = new Set([...F].filter((f) => p.filmes.has(f))); });

    let frente = [];
    if (nivel === 1) frente = [...new Set([...F].flatMap((f) => f.nSubs))];
    if (nivel === 2) frente = [...new Set([...F].flatMap((f) => f.nTags.flatMap((t) => t.macs)))];
    if (nivel === 3) frente = [...new Set([...F].flatMap((f) => f.nTags))];
    frente.sort((a, b) => a.m - b.m || a.rotulo.localeCompare(b.rotulo));
    const naFrente = new Set(frente);
    const pai = P[nivel - 1];

    for (const n of nos.values()) {
      const a = n.alvo;
      if (n.tipo === "dec") {
        a.r = nivel ? CAMINHO.dec : CAMINHO.decAberto; a.fs = 58;
        a.op = !nivel || n === P[0] ? 1 : 0.3; a.lop = nivel ? 0 : 1;
        continue;
      }
      const i = P.indexOf(n);
      if (i > 0) { a.op = 1; a.lop = 0; a.r = CAMINHO[n.tipo]; a.a = (P[0].a0 + P[0].a1) / 2; continue; } // o caminho escolhido vira um caule
      if (naFrente.has(n)) continue;
      a.op = 0; a.lop = 0;
      if (pai && n.cur.op > 0.05) { a.r = pai.cur.r; }
    }
    // a frente ocupa o círculo inteiro, com o tamanho de letra que cabe
    if (frente.length) {
      const r = CAMINHO.frente[nivel];
      const porEspaco = (0.62 * 2 * Math.PI * r) / frente.length;
      const porTamanho = Math.min(...frente.map((n) => (LIMITE - r - 14) / (n.rotulo.length * LARGURA[n.tipo])));
      const fs = Math.max(9, Math.min(porEspaco, porTamanho));
      const macAtual = P[2];
      frente.forEach((n, k) => {
        const ang = INICIO + (2 * Math.PI * (k + 0.5)) / frente.length;
        if (n.cur.op < 0.05) { n.cur.a = pai.cur.a !== undefined ? pai.cur.a : ang; n.cur.r = pai.cur.r; n.cur.fs = fs * 0.6; }
        n.alvo = { r, a: ang, op: 1, fs: Math.min(fs, FS_MAX[n.tipo]),
          lop: nivel === 3 && !n.macs.includes(macAtual) ? 0.72 : 1 };
      });
    }
    // arestas: o caminho escolhido e o leque até a frente
    this.zerarArestas();
    for (let i = 1; i < nivel; i++) this.aresta(P[i - 1], P[i], "caminho", 0.85);
    frente.forEach((n) => this.aresta(pai, n, "leque", 0.3));

    for (const n of nos.values()) {
      const ativo = n.alvo.op > 0.05 && !(n.tipo !== "dec" && P.indexOf(n) > 0 && false);
      n.el.style.pointerEvents = ativo ? "" : "none";
      n.el.setAttribute("tabindex", ativo && n.tipo !== "dec" ? "0" : n.tipo === "dec" ? "0" : "-1");
      n.el.classList.toggle("escolhido", P.includes(n));
    }
    this.desenharTrilha();
    this.mexer();
  }

  // no centro: o caminho escrito (cada linha volta àquele passo)
  desenharTrilha() {
    const g = this.$trilha; g.innerHTML = "";
    const P = this.modo === "caminho" ? this.caminho : [];
    const tam = [40, 21, 21], passo = [38, 26, 26];
    let y = -P.slice(1).reduce((s, _, i) => s + passo[i], 0) / 2;
    P.forEach((n, i) => {
      const t = el("text", { class: `linha-${i}`, x: 0, y: y.toFixed(1), "text-anchor": "middle", "dominant-baseline": "central",
        "data-nivel": i, role: "button", tabindex: "0", "font-size": tam[i] }, g);
      t.textContent = n.rotulo;
      y += passo[i];
    });
  }

  /* ---------- animação ---------- */
  mexer() {
    if (this._raf) return;
    this._t0 = performance.now();
    this._raf = requestAnimationFrame((t) => this.quadro(t));
  }

  pos(n) {
    if (n.tipo === "dec") {
      const ang = (n.a0 + n.a1) / 2;
      const [x, y] = polar(n.cur.r, ang);
      return { x, y, r: n.cur.r, ang, tipo: "dec", a0: n.a0, a1: n.a1 };
    }
    const [x, y] = polar(n.cur.r, n.cur.a);
    return { x, y, r: n.cur.r, ang: n.cur.a, tipo: n.tipo };
  }

  quadro(t) {
    const dt = Math.min(64, t - this._t0); this._t0 = t;
    const k = 1 - Math.exp(-dt / 170);
    let mexendo = false;
    for (const n of this.dados.nos.values()) {
      const c = n.cur, a = n.alvo;
      const da = angDif(c.a, a.a), dr = a.r - c.r, dop = a.op - c.op, dl = a.lop - c.lop, df = a.fs - c.fs;
      const muda = Math.abs(da) > 1e-3 || Math.abs(dr) > 0.1 || Math.abs(dop) > 0.004 || Math.abs(dl) > 0.004 || Math.abs(df) > 0.05;
      if (!muda && n._pintado) continue;
      if (muda) mexendo = true;
      c.a += da * k; c.r += dr * k; c.op += dop * k; c.lop += dl * k; c.fs += df * k;
      if (!muda) { Object.assign(c, a); }
      this.pintar(n); n._pintado = true; n._mudou = true;
    }
    for (const e of this.arestas.values()) {
      const alvo = e.alvo * e.base * Math.min(e.a.cur.op, e.b.cur.op);
      const d = alvo - e.op;
      if (Math.abs(d) > 0.002) { e.op += d * k; mexendo = true; } else e.op = alvo;
      if (e.op < 0.003) { if (e._vis) { e.el.style.display = "none"; e._vis = false; } continue; }
      if (!e._vis) { e.el.style.display = ""; e._vis = true; }
      if (e.a._mudou || e.b._mudou || !e._d) { e.el.setAttribute("d", curva(this.pos(e.a), this.pos(e.b))); e._d = true; }
      e.el.setAttribute("stroke-opacity", e.op.toFixed(3));
    }
    for (const n of this.dados.nos.values()) n._mudou = false;
    if (this._pulso) { this.andarPulso(t); mexendo = true; }
    this._raf = mexendo ? requestAnimationFrame((tt) => this.quadro(tt)) : 0;
  }

  pintar(n) {
    const c = n.cur;
    n.el.setAttribute("opacity", c.op.toFixed(3));
    n.el.style.display = c.op < 0.004 ? "none" : "";
    if (n.tipo === "dec") {
      const baixo = Math.sin((n.a0 + n.a1) / 2) > 0.15;
      n.$arco.setAttribute("d", arco(c.r, n.a0, n.a1));
      n.$base.setAttribute("d", arco(baixo ? c.r + 10 + c.fs * 0.7 : c.r + 12, n.a0, n.a1, baixo));
      n.$txt.setAttribute("font-size", c.fs.toFixed(1));
      n.$txt.setAttribute("opacity", c.lop.toFixed(3));
      const p = this.pos(n);
      n.$dot.setAttribute("cx", p.x.toFixed(1)); n.$dot.setAttribute("cy", p.y.toFixed(1));
      return;
    }
    const graus = (c.a * 180) / Math.PI, esq = Math.cos(c.a) < 0, x = c.r + 5 + c.fs * 0.25;
    n.el.setAttribute("transform", `rotate(${graus.toFixed(2)})`);
    n.$dot.setAttribute("cx", c.r.toFixed(1));
    n.$txt.setAttribute("x", x.toFixed(1));
    n.$txt.setAttribute("text-anchor", esq ? "end" : "start");
    n.$txt.setAttribute("transform", esq ? `rotate(180 ${x.toFixed(1)} 0)` : "");
    n.$txt.setAttribute("font-size", c.fs.toFixed(2));
    n.$txt.setAttribute("opacity", c.lop.toFixed(3));
  }

  // um ponto de luz que anda de um nó a outro
  pulso(a, b, tk) {
    return new Promise((res, rej) => {
      if (tk !== this.tk) return rej("parou");
      this.$guia.setAttribute("d", curva(this.pos(a), this.pos(b)));
      const L = this.$guia.getTotalLength();
      this._pulso = { L, dur: Math.min(1500, Math.max(600, L * 2.2)) / VELOCIDADE, t0: performance.now(), res, rej, tk };
      this.$pulso.style.display = "";
      this.mexer();
    });
  }
  andarPulso(t) {
    const p = this._pulso;
    if (p.tk !== this.tk) { this._pulso = null; this.$pulso.style.display = "none"; p.rej("parou"); return; }
    if (!this.ativo()) { p.t0 += 16; return; }
    const u = Math.min(1, (t - p.t0) / p.dur), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    const pt = this.$guia.getPointAtLength(e * p.L);
    this.$pulso.setAttribute("transform", `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`);
    if (u >= 1) { this._pulso = null; this.$pulso.style.display = "none"; p.res(); }
  }

  /* ---------- caminhada automática ---------- */
  ativo() { return this.visivel !== false && !this.painelAberto && !this.hover; }

  espera(ms, tk) {
    return new Promise((res, rej) => {
      let falta = ms / VELOCIDADE;
      const id = setInterval(() => {
        if (tk !== this.tk) { clearInterval(id); rej("parou"); return; }
        if (this.ativo()) falta -= 100;
        if (falta <= 0) { clearInterval(id); res(); }
      }, 100);
    });
  }

  escolher(lst, evitar = new Set()) {
    let c = lst.filter((x) => !evitar.has(x));
    if (!c.length) c = lst;
    if (!c.length) return null;
    const vis = (x) => this.visitas.get(x) || 0;
    const min = Math.min(...c.map(vis));
    const melhores = c.filter((x) => vis(x) === min);
    return melhores[Math.floor(Math.random() * melhores.length)];
  }
  acender(n) {
    this.visitas.set(n, (this.visitas.get(n) || 0) + 1);
    n.el.classList.add("aceso");
  }
  apagar() { this.dados.nos.forEach((n) => n.el.classList.remove("aceso")); }
  frente() { return [...this.dados.nos.values()].filter((n) => n.alvo.op > 0.5 && n.alvo.lop > 0.05 && !this.caminho.includes(n) && n.tipo !== "dec"); }

  async auto(abertura) {
    const tk = ++this.tk;
    clearTimeout(this._retoma);
    this.rodando = true;
    try {
      if (abertura) {
        this.layoutTudo(false);
        await this.espera(ABERTURA.mostra, tk);
        for (const tipo of ["sol", "rep", "mac", "sub"]) { this.fecharAnel(tipo); await this.espera(ABERTURA.anel, tk); }
        this.zerarArestas();
      }
      this.apagar(); this.ir([]);
      await this.espera(1400, tk);
      const decs = [...this.dados.nos.values()].filter((n) => n.tipo === "dec");
      for (;;) {
        const d = this.escolher(decs);
        this.apagar(); this.acender(d); this.ir([d]);
        await this.espera(1500, tk);
        // primeiro ramo
        const s = this.escolher(this.frente().filter((n) => n.tipo === "sub"));
        const ponta = await this.ramo(d, s, tk);
        // volta por outra tag até outro subgênero da mesma década
        const subs = this.frente().filter((n) => n.tipo === "rep" || n.tipo === "sol");
        const outra = ponta && this.escolher(subs.filter((x) => x !== ponta && [...x.filmes].some((f) => ponta.filmes.has(f))), new Set([ponta]));
        if (outra) { await this.pulso(ponta, outra, tk); this.acender(outra); await this.espera(900, tk); }
        const base = outra || ponta;
        const sub2 = base && this.escolher([...base.filmes].filter((f) => f.nDec === d).flatMap((f) => f.nSubs), new Set([s]));
        this.apagar(); this.acender(d); this.ir([d]);
        await this.espera(1300, tk);
        if (sub2 && sub2 !== s) await this.ramo(d, sub2, tk);
        this.apagar(); this.ir([]);
        await this.espera(1600, tk);
      }
    } catch (e) { if (e !== "parou") throw e; }
    finally { if (tk === this.tk) this.rodando = false; }
  }

  // década → subgênero → macrotag → tag que se repete → tag solitária (a ponta)
  async ramo(d, s, tk) {
    if (!s) return null;
    await this.pulso(d, s, tk); this.acender(s);
    await this.espera(500, tk);
    this.ir([d, s]); await this.espera(1500, tk);
    const m = this.escolher(this.frente().filter((n) => n.tipo === "mac"));
    if (!m) return null;
    await this.pulso(s, m, tk); this.acender(m);
    await this.espera(500, tk);
    this.ir([d, s, m]); await this.espera(1500, tk);
    const tags = this.frente().filter((n) => n.macs && n.macs.includes(m));
    const t = this.escolher(tags.filter((n) => n.tipo === "rep")) || this.escolher(tags);
    if (!t) return null;
    await this.pulso(m, t, tk); this.acender(t);
    await this.espera(1000, tk);
    const pontas = this.frente().filter((n) => n.tipo === "sol" && n !== t && [...n.filmes].some((f) => t.filmes.has(f)));
    const p = this.escolher(pontas);
    if (!p) return t;
    await this.pulso(t, p, tk); this.acender(p);
    await this.espera(1500, tk);
    return p;
  }

  // a pessoa começou a navegar: a caminhada para (e volta depois de um tempo parado)
  usuarioAgiu(semRetomar) {
    this.tk++; this.rodando = false;
    this._pulso = null; this.$pulso.style.display = "none";
    this.apagar();
    if (this.modo === "tudo") this.ir([]);
    clearTimeout(this._retoma);
    if (!semRetomar && RETOMAR && !this.pausado) this._retoma = setTimeout(() => this.retomar(), RETOMAR);
  }
  retomar() {
    if (this.painelAberto || this.pausado) { this._retoma = setTimeout(() => this.retomar(), RETOMAR); return; }
    this.auto(false);
  }

  /* ---------- eventos ---------- */
  eventos() {
    const svg = this.$svg;
    const noDe = (e) => { const g = e.target.closest && e.target.closest(".no"); return g ? this.dados.nos.get(g.dataset.id) : null; };
    svg.addEventListener("pointerover", (e) => { const n = noDe(e); if (n) this.dica(n); });
    svg.addEventListener("pointerout", (e) => { const n = noDe(e); if (n && !(e.relatedTarget && n.el.contains(e.relatedTarget))) this.semDica(); });
    svg.addEventListener("focusin", (e) => { const n = noDe(e); if (n) this.dica(n); });
    svg.addEventListener("focusout", () => this.semDica());
    svg.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const nv = e.target.closest && e.target.closest("[data-nivel]");
      if (nv) { e.preventDefault(); this.usuarioAgiu(); this.voltar(+nv.dataset.nivel); return; }
      const n = noDe(e); if (n) { e.preventDefault(); this.clicar(n); }
    });
    let arr = null;
    svg.addEventListener("pointerdown", (e) => { arr = { x0: e.clientX, y0: e.clientY, zx: this.zoom.x, zy: this.zoom.y, mexeu: false }; });
    svg.addEventListener("pointermove", (e) => {
      if (!arr || this.zoom.k === 1 || !(e.buttons & 1)) return;
      const dx = e.clientX - arr.x0, dy = e.clientY - arr.y0;
      if (!arr.mexeu && Math.hypot(dx, dy) < 4) return;
      if (!arr.mexeu) { arr.mexeu = true; svg.setPointerCapture(e.pointerId); }
      const esc = LADO / svg.getBoundingClientRect().height;
      const lim = (LADO / 2) * (this.zoom.k - 1);
      this.zoom.x = Math.max(-lim, Math.min(lim, arr.zx + dx * esc));
      this.zoom.y = Math.max(-lim, Math.min(lim, arr.zy + dy * esc));
      this.aplicarZoom();
    });
    svg.addEventListener("pointerup", (e) => {
      const mexeu = arr && arr.mexeu; arr = null;
      if (mexeu) return;
      const nv = e.target.closest && e.target.closest("[data-nivel]");
      if (nv) { this.usuarioAgiu(); this.voltar(+nv.dataset.nivel); return; }
      const n = noDe(e); if (n) this.clicar(n);
    });
    this.$painel.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); this.fechar(); } });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (this.painelAberto) this.fechar();
      else if (this.caminho.length && this.matches(":hover, :focus-within")) { this.usuarioAgiu(); this.voltar(this.caminho.length - 2); }
    });
  }

  voltar(i) { // i = índice do passo que fica (−1 = só as décadas)
    const P = this.caminho;
    if (i === P.length - 1) i -= 1; // clicar no último passo fecha esse passo
    this.ir(P.slice(0, Math.max(0, i + 1)));
  }

  clicar(n) {
    const eraTudo = this.modo === "tudo";
    const fecha = !this.rodando; // durante a caminhada, clicar num passo aberto não o fecha
    this.usuarioAgiu();
    const P = this.caminho;
    if (n.tipo === "rep" || n.tipo === "sol") { n.el.classList.add("aceso"); this.abrir(n); return; }
    if (eraTudo && n.tipo !== "dec") { this.abrir(n); return; }
    if (n.tipo === "dec") { this.ir(fecha && P[0] === n && P.length === 1 ? [] : [n]); return; }
    if (n.tipo === "sub") { this.ir(fecha && P[1] === n && P.length === 2 ? [P[0]] : [P[0], n]); return; }
    if (n.tipo === "mac") { this.ir(fecha && P[2] === n && P.length === 3 ? [P[0], P[1]] : [P[0], P[1], n]); }
  }

  dica(n) {
    this.hover = true;
    const r = n.$dot.getBoundingClientRect(), p = this.$palco.getBoundingClientRect();
    this.$dica.textContent = `${n.rotulo} · ${TEXTOS.filmes(n.filmes.size)}`;
    this.$dica.style.left = `${r.left + r.width / 2 - p.left}px`;
    this.$dica.style.top = `${r.top - p.top}px`;
    this.$dica.classList.add("on");
  }
  semDica() { this.hover = false; this.$dica.classList.remove("on"); }

  /* ---------- lista ---------- */
  abrir(n) {
    this.semDica();
    const fs = [...n.filmes].sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));
    const porDec = new Map();
    fs.forEach((f) => { if (!porDec.has(f.dec)) porDec.set(f.dec, []); porDec.get(f.dec).push(f); });
    const linhas = [...porDec].map(([d, lst]) =>
      `<div class="grupo" aria-label="${d}s"></div>` +
      lst.map((f) => `<button class="linha" data-f="${f.i}" aria-pressed="false">
        <span>${f.year}</span><span class="tt">${esc(f.title)}</span>
        <span class="wr">${esc(f.writer)}</span><span class="sg">${esc(f.subs.join(" · "))}</span></button>`).join("")).join("");
    this.$painel.innerHTML = `
      <aside class="lado">
        <figure class="cartaz"></figure>
        <a class="abrir" target="_blank" rel="noopener"><span>${TEXTOS.abrir}</span><span aria-hidden="true">↗</span></a>
      </aside>
      <div class="direita">
        <header class="cab">
          <h2 id="pt">${esc(n.rotulo)}</h2>
          <button class="x" aria-label="${TEXTOS.fechar}">×</button>
        </header>
        <div class="lista">${linhas}</div>
      </div>`;
    this.$painel.classList.add("on");
    this.$palco.classList.add("coberto");
    this.painelAberto = true;
    this.$painel.querySelector(".x").addEventListener("click", () => this.fechar());
    this.$painel.querySelector(".lista").addEventListener("click", (e) => {
      const b = e.target.closest("button.linha"); if (b) this.selecionar(+b.dataset.f);
    });
    this.selecionar(fs[0].i);
    this.$painel.querySelector(".x").focus({ preventScroll: true });
  }

  selecionar(i) {
    const f = this.dados.filmes[i];
    this.$painel.querySelectorAll("button.linha").forEach((b) => {
      const s = +b.dataset.f === i; b.classList.toggle("sel", s); b.setAttribute("aria-pressed", s);
    });
    const fig = this.$painel.querySelector(".cartaz");
    fig.innerHTML = f.image
      ? `<img src="${esc(f.image)}" alt="${esc(f.title)} poster" referrerpolicy="no-referrer">`
      : `<div class="vazio">${esc(f.title)}</div>`;
    const img = fig.querySelector("img");
    if (img) img.addEventListener("error", () => { fig.innerHTML = `<div class="vazio">${esc(f.title)}</div>`; });
    const a = this.$painel.querySelector(".abrir");
    a.href = f.link || `https://www.imdb.com/find/?q=${encodeURIComponent(`${f.title} ${f.year}`)}`;
    a.setAttribute("aria-label", `${TEXTOS.abrir}: ${f.title}`);
  }

  fechar() {
    this.$painel.classList.remove("on");
    this.$palco.classList.remove("coberto");
    this.$painel.innerHTML = "";
    this.painelAberto = false;
    this.dados.nos.forEach((n) => { if (n.tipo === "rep" || n.tipo === "sol") n.el.classList.remove("aceso"); });
  }
}

if (!customElements.get("ocp-scifi")) customElements.define("ocp-scifi", OcpScifi);
})();
