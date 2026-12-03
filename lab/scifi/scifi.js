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

   Anéis, do centro para fora:
     décadas → subgêneros → macrotags → AI-Gen Tags que se repetem → AI-Gen Tags solitárias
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
const RASTRO = 14;               // quantos passos o caminho deixa acesos

const TEXTOS = {
  dec: "década", sub: "subgênero", mac: "macrotag", rep: "tag que se repete", sol: "tag solitária",
  filmes: (n) => n === 1 ? "1 filme" : `${n} filmes`,
  ano: "ano", title: "title", writer: "writer", subgenre: "subgenre",
  abrir: "abrir o filme", fechar: "fechar", pausar: "pausar a caminhada", seguir: "retomar a caminhada",
  mais: "aproximar", menos: "afastar", centro: "recentralizar",
  carregando: "carregando os filmes…", erro: "Não foi possível carregar a planilha.",
  legenda: [["dec", "décadas"], ["sub", "subgêneros"], ["mac", "macrotags"], ["rep", "tags que se repetem"], ["sol", "tags solitárias"]],
};

// Raios dos anéis (unidades do desenho; o círculo todo tem 1520 de lado).
const RAIO = { dec: 92, sub: 205, mac: 318, rep: 432, sol: 562 };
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

/* arestas */
.aresta{fill:none;stroke:var(--papel);stroke-opacity:.085;stroke-width:.7;transition:stroke-opacity .9s,stroke-width .9s}
.aresta.k-dec-sub{stroke-opacity:.16}
.aresta.rastro{stroke-opacity:.42;stroke-width:1}
.aresta.agora{stroke-opacity:.95;stroke-width:1.5;transition:none}
.aresta.temp{stroke-dasharray:2 3}
.foco .aresta{stroke-opacity:.025}
.foco .aresta.on{stroke-opacity:.75;stroke-width:1.1}

/* nós */
.no{cursor:pointer;transition:opacity .5s}
.no circle{fill:var(--papel);transform-box:fill-box;transform-origin:center;transition:transform .6s}
.no text{fill:var(--papel);opacity:.5;transition:opacity .7s}
.no:hover text,.no:focus-visible text{opacity:1}
.no:focus{outline:none}.no:focus-visible circle{transform:scale(2.2)}
.t-sub text{font:500 9.5px "Instrument Sans",sans-serif;font-stretch:88%}
.t-mac text{font:650 8.6px "Instrument Sans",sans-serif;letter-spacing:.16em;text-transform:uppercase;opacity:.62}
.t-rep text{font:600 10px "Instrument Sans",sans-serif;font-stretch:85%}
.t-sol text{font:400 8.4px "Courier Prime",monospace;opacity:.42}
.t-mac circle{transform:scale(1.25)}
.t-rep circle{transform:scale(1.1)}
.t-dec .arco{fill:none;stroke:var(--cinza);stroke-width:5;transition:stroke .6s}
.t-dec text{font:italic 400 27px "Cormorant Garamond",Georgia,serif;opacity:.85}
.t-dec:hover .arco,.t-dec.aceso .arco{stroke:var(--papel)}
.no.rastro text{opacity:.9}
.no.aceso text{opacity:1}
.no.aceso circle{transform:scale(2.6)}
.t-mac.aceso circle{transform:scale(3)}
.foco .no{opacity:.14}
.foco .no.viz,.foco .no.ativo{opacity:1}
.foco .no.viz text,.foco .no.ativo text{opacity:1}
.foco .no.ativo circle{transform:scale(2.8)}
.pulso{fill:var(--papel);pointer-events:none}
.halo{fill:none;stroke:var(--papel);stroke-opacity:.45;pointer-events:none}

/* legenda e controles */
.legenda{position:absolute;left:clamp(12px,2vw,28px);bottom:clamp(12px,2vw,24px);margin:0;padding:0;list-style:none;
  font:400 11px/1.65 "Courier Prime",monospace;color:var(--cinza);pointer-events:none}
.legenda b{display:inline-block;min-width:2.6em;color:var(--papel);font-weight:400}
.controles{position:absolute;right:clamp(12px,2vw,28px);bottom:clamp(12px,2vw,24px);display:flex;gap:6px}
.controles button{width:34px;height:34px;border:1px solid rgba(251,248,244,.35);border-radius:50%;display:grid;place-items:center;
  font:400 15px/1 "Courier Prime",monospace;color:var(--papel);transition:background .2s,color .2s}
.controles button:hover,.controles button:focus-visible{background:var(--papel);color:var(--tinta);outline:none}
.dica{position:absolute;pointer-events:none;padding:4px 8px;background:var(--papel);color:var(--tinta);
  font:400 11px/1.3 "Courier Prime",monospace;white-space:nowrap;transform:translate(-50%,calc(-100% - 10px));opacity:0;transition:opacity .15s}
.dica.on{opacity:1}

/* painel da lista */
.palco.coberto .legenda,.palco.coberto .controles{visibility:hidden}
.painel{position:absolute;inset:clamp(10px,3vw,44px);background:var(--papel);color:var(--tinta);display:none;
  grid-template-rows:auto 1fr;box-shadow:0 30px 80px rgba(0,0,0,.55);z-index:3}
.painel.on{display:grid;animation:entra .35s cubic-bezier(.2,.7,.2,1)}
@keyframes entra{from{opacity:0;transform:translateY(14px)}}
.cab{display:flex;align-items:baseline;gap:14px;padding:16px clamp(16px,2.4vw,32px) 12px;border-bottom:1px solid var(--tinta)}
.cab .tipo{font:400 11px "Courier Prime",monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--grafite)}
.cab h2{margin:0;font:italic 400 clamp(26px,3.4vw,44px)/1 "Cormorant Garamond",Georgia,serif;flex:1;min-width:0;overflow-wrap:anywhere}
.cab .n{font:400 12px "Courier Prime",monospace}
.cab .x{font:400 26px/1 "Instrument Sans",sans-serif;width:34px;height:34px;flex:none}
.cab .x:hover,.cab .x:focus-visible{background:var(--tinta);color:var(--papel);outline:none}
.corpo{display:grid;grid-template-columns:minmax(180px,30%) 1fr;min-height:0}
.lado{padding:clamp(14px,2vw,26px);border-right:1px solid var(--tinta);display:flex;flex-direction:column;gap:14px;min-height:0;overflow:auto}
.cartaz{position:relative;margin:0;aspect-ratio:2/3;background:#2a2a2a;overflow:hidden;flex:none}
.cartaz img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.22) brightness(.96) sepia(.08);
  animation:tremor 3.2s steps(1) infinite}
.cartaz .vazio{position:absolute;inset:0;display:grid;place-items:center;padding:16px;text-align:center;color:var(--cinza);
  font:italic 400 22px/1.1 "Cormorant Garamond",Georgia,serif}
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
.ficha h3{margin:0 0 4px;font:italic 500 24px/1.05 "Cormorant Garamond",Georgia,serif}
.ficha p{margin:0;font:400 11.5px/1.45 "Courier Prime",monospace;color:var(--grafite)}
.abrir{display:flex;justify-content:space-between;align-items:center;width:100%;padding:12px 14px;background:var(--tinta);color:var(--papel);
  font:600 12px "Instrument Sans",sans-serif;letter-spacing:.12em;text-transform:uppercase;text-decoration:none;transition:background .2s}
.abrir:hover,.abrir:focus-visible{background:#000;outline:2px solid var(--tinta);outline-offset:2px}
.lista{overflow:auto;min-height:0;padding:0 0 24px}
.linha{display:grid;grid-template-columns:4.2em minmax(0,1.5fr) minmax(0,1.3fr) minmax(0,1.3fr);gap:14px;align-items:baseline;
  width:100%;text-align:left;padding:9px clamp(14px,2vw,26px);border-bottom:1px solid rgba(20,20,20,.14)}
.linha.th{position:sticky;top:0;background:var(--papel);z-index:1;border-bottom:1px solid var(--tinta);
  font:400 10.5px "Courier Prime",monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--grafite)}
.grupo{display:flex;justify-content:space-between;padding:20px clamp(14px,2vw,26px) 6px;border-bottom:1px solid var(--tinta);
  font:italic 400 22px/1 "Cormorant Garamond",Georgia,serif}
.grupo span{font:400 11px "Courier Prime",monospace;font-style:normal;align-self:end}
button.linha{font:400 12.5px/1.35 "Courier Prime",monospace;transition:background .15s}
button.linha .tt{font:600 14px/1.25 "Instrument Sans",sans-serif}
button.linha:hover{background:rgba(20,20,20,.07)}
button.linha:focus-visible{outline:2px solid var(--tinta);outline-offset:-2px}
button.linha.sel{background:var(--tinta);color:var(--papel)}
@media (max-width:760px){
  .palco{height:auto;min-height:0;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;padding:0 0 16px}
  svg.mapa{height:auto;aspect-ratio:1/1;flex:0 0 100%}
  .legenda,.controles{position:static;margin:0 12px}
  .legenda{font-size:10px;line-height:1.5}
  .controles button{width:38px;height:38px}
  .painel{position:fixed;inset:0;z-index:50}
  .corpo{grid-template-columns:1fr;overflow:auto}
  .lado{display:grid;grid-template-columns:40% 1fr;align-items:start;border-right:0;border-bottom:1px solid var(--tinta);overflow:visible}
  .lado .cartaz{grid-row:span 2}
  .lista{overflow:visible}
  .linha{grid-template-columns:3.4em 1fr;gap:2px 10px}
  .linha .wr,.linha .sg{grid-column:2;font-size:11px}
  .linha.th .wr,.linha.th .sg{display:none}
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
    d.ang = (d.a0 + d.a1) / 2; d.r = RAIO.dec;
    [d.x, d.y] = polar(d.r, d.ang);
  }
  // demais anéis: ordem pela média angular dos filmes, espaçamento uniforme
  for (const tipo of ["sub", "mac", "rep", "sol"]) {
    const anel = [...nos.values()].filter((x) => x.tipo === tipo);
    anel.forEach((x) => { x.m = media(x); });
    anel.sort((a, b) => a.m - b.m || a.rotulo.localeCompare(b.rotulo));
    anel.forEach((x, i) => {
      x.ang = INICIO + (2 * Math.PI * (i + 0.5)) / anel.length; x.r = RAIO[tipo];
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
class OcpScifi extends HTMLElement {
  connectedCallback() {
    if (this._ok) return; this._ok = true;
    const raiz = this.attachShadow({ mode: "open" });
    raiz.innerHTML = `<style>${CSS}</style>
      <div class="palco">
        <div class="aviso">${TEXTOS.carregando}</div>
      </div>
      <section class="painel" role="dialog" aria-modal="false" aria-labelledby="pt"></section>`;
    this.$palco = raiz.querySelector(".palco");
    this.$painel = raiz.querySelector(".painel");
    this.carregar();
  }
  disconnectedCallback() { this.parar(); this._io && this._io.disconnect(); }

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
    this.pausadoPeloUsuario = this.hasAttribute("parado") || this.reduzido;
    this.$play.textContent = this.pausadoPeloUsuario ? "▸" : "॥";
    this.$play.setAttribute("aria-label", this.pausadoPeloUsuario ? TEXTOS.seguir : TEXTOS.pausar);
    this._io = new IntersectionObserver(([e]) => { this.visivel = e.isIntersecting; this.decidir(); }, { threshold: 0.15 });
    this._io.observe(this.$palco);
  }

  /* ---------- desenho ---------- */
  desenhar() {
    const { nos, arestas, filmes } = this.dados;
    const h = LADO / 2;
    this.$palco.innerHTML = "";
    const svg = el("svg", { class: "mapa", viewBox: `${-h} ${-h} ${LADO} ${LADO}`, role: "img",
      "aria-label": `Mapa de relações de ${filmes.length} filmes de ficção científica` }, this.$palco);
    this.$svg = svg;
    this.$cena = el("g", {}, svg);
    const gA = el("g", { class: "arestas" }, this.$cena);
    this.$temp = el("g", {}, this.$cena);
    const gN = el("g", { class: "nos" }, this.$cena);
    this.$pulso = el("g", { style: "display:none" }, this.$cena);
    el("circle", { class: "halo", r: 9 }, this.$pulso);
    el("circle", { class: "pulso", r: 3.4 }, this.$pulso);

    for (const ar of arestas.values()) {
      ar.el = el("path", { class: `aresta ${ar.kind}`, d: curva(ar.a, ar.b) }, gA);
    }
    let dIdx = 0;
    for (const n of nos.values()) {
      const g = el("g", { class: `no t-${n.tipo}`, "data-id": n.id, role: "button",
        "aria-label": `${TEXTOS[n.tipo]}: ${n.rotulo}, ${TEXTOS.filmes(n.filmes.size)}` }, gN);
      if (["dec", "sub", "mac"].includes(n.tipo)) g.setAttribute("tabindex", "0");
      n.el = g;
      if (n.tipo === "dec") {
        el("path", { class: "arco", d: arco(n.r, n.a0, n.a1) }, g);
        const baixo = Math.sin(n.ang) > 0.15;
        const pid = `dec${dIdx++}`;
        el("path", { id: pid, d: arco(baixo ? n.r - 12 : n.r - 20, n.a0, n.a1, baixo), fill: "none" }, g);
        const t = el("text", {}, g);
        const tp = el("textPath", { href: `#${pid}`, startOffset: "50%", "text-anchor": "middle" }, t);
        tp.textContent = n.rotulo;
        el("circle", { cx: n.x.toFixed(1), cy: n.y.toFixed(1), r: 3.2 }, g);
        continue;
      }
      el("circle", { cx: n.x.toFixed(1), cy: n.y.toFixed(1), r: 2.1 }, g);
      const graus = (n.ang * 180) / Math.PI;
      const esquerda = Math.cos(n.ang) < 0;
      const off = n.r + 6;
      const t = el("text", {
        x: esquerda ? -off : off, y: 0, "dominant-baseline": "central",
        "text-anchor": esquerda ? "end" : "start",
        transform: `rotate(${(esquerda ? graus + 180 : graus).toFixed(2)})`,
      }, g);
      t.textContent = n.rotulo;
    }

    // legenda e controles
    const conta = (tp) => [...nos.values()].filter((n) => n.tipo === tp).length;
    const leg = document.createElement("ul"); leg.className = "legenda";
    leg.innerHTML = TEXTOS.legenda.map(([tp, nome]) => `<li><b>${conta(tp)}</b>${nome}</li>`).join("")
      + `<li><b>${filmes.length}</b>filmes</li>`;
    this.$palco.appendChild(leg);
    const ctr = document.createElement("div"); ctr.className = "controles";
    ctr.innerHTML = `<button data-z="-1" aria-label="${TEXTOS.menos}">−</button><button data-z="0" aria-label="${TEXTOS.centro}">○</button><button data-z="1" aria-label="${TEXTOS.mais}">+</button><button class="play"></button>`;
    this.$palco.appendChild(ctr);
    this.$play = ctr.querySelector(".play");
    this.$dica = document.createElement("div"); this.$dica.className = "dica"; this.$palco.appendChild(this.$dica);

    this.zoom = { k: 1, x: 0, y: 0 };
    ctr.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b === this.$play) { this.pausadoPeloUsuario = !this.pausadoPeloUsuario;
        b.textContent = this.pausadoPeloUsuario ? "▸" : "॥";
        b.setAttribute("aria-label", this.pausadoPeloUsuario ? TEXTOS.seguir : TEXTOS.pausar);
        this.decidir(); return; }
      const z = +b.dataset.z;
      if (z === 0) this.zoom = { k: 1, x: 0, y: 0 };
      else this.zoom.k = Math.min(4, Math.max(1, this.zoom.k * (z > 0 ? 1.45 : 1 / 1.45)));
      if (this.zoom.k === 1) { this.zoom.x = 0; this.zoom.y = 0; }
      this.aplicarZoom();
    });
    this.eventos();
  }

  aplicarZoom() {
    const { k, x, y } = this.zoom;
    this.$cena.setAttribute("transform", `translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${k})`);
    this.$svg.classList.toggle("arrasta", k > 1);
  }

  eventos() {
    const svg = this.$svg;
    const noDe = (e) => { const g = e.target.closest && e.target.closest(".no"); return g ? this.dados.nos.get(g.dataset.id) : null; };
    svg.addEventListener("pointerover", (e) => { const n = noDe(e); if (n) this.focar(n, e); });
    svg.addEventListener("pointerout", (e) => { const n = noDe(e); if (n && !(e.relatedTarget && n.el.contains(e.relatedTarget))) this.desfocar(); });
    svg.addEventListener("focusin", (e) => { const n = noDe(e); if (n) this.focar(n); });
    svg.addEventListener("focusout", () => this.desfocar());
    svg.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const n = noDe(e); if (n) { e.preventDefault(); this.abrir(n); }
    });
    // arrastar quando aproximado; clique abre a lista
    let arr = null;
    svg.addEventListener("pointerdown", (e) => {
      arr = { x0: e.clientX, y0: e.clientY, zx: this.zoom.x, zy: this.zoom.y, mexeu: false };
    });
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
      const n = noDe(e); if (n) this.abrir(n);
    });
    this.$painel.addEventListener("keydown", (e) => { if (e.key === "Escape") this.fechar(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && this.$painel.classList.contains("on")) this.fechar(); });
  }

  focar(n, ev) {
    this.hover = true; this.decidir();
    this.limparFoco();
    this.$svg.classList.add("foco");
    n.el.classList.add("ativo");
    n.viz.forEach((v) => v.el.classList.add("viz"));
    for (const ar of this.dados.arestas.values()) if (ar.a === n || ar.b === n) ar.el.classList.add("on");
    this.focado = n;
    // dica
    const r = n.el.querySelector("circle").getBoundingClientRect(), p = this.$palco.getBoundingClientRect();
    this.$dica.textContent = `${TEXTOS[n.tipo]} · ${TEXTOS.filmes(n.filmes.size)}`;
    this.$dica.style.left = `${r.left + r.width / 2 - p.left}px`;
    this.$dica.style.top = `${r.top - p.top}px`;
    this.$dica.classList.add("on");
  }
  limparFoco() {
    if (!this.focado) return;
    const n = this.focado;
    n.el.classList.remove("ativo");
    n.viz.forEach((v) => v.el.classList.remove("viz"));
    for (const ar of this.dados.arestas.values()) ar.el.classList.remove("on");
    this.focado = null;
  }
  desfocar() {
    this.limparFoco();
    this.$svg.classList.remove("foco");
    this.$dica.classList.remove("on");
    this.hover = false;
    clearTimeout(this._volta);
    this._volta = setTimeout(() => this.decidir(), 900);
  }

  /* ---------- lista ---------- */
  abrir(n) {
    this.desfocar();
    this.$svg.classList.remove("foco");
    const fs = [...n.filmes].sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));
    const porDec = new Map();
    fs.forEach((f) => { if (!porDec.has(f.dec)) porDec.set(f.dec, []); porDec.get(f.dec).push(f); });
    const linhas = [...porDec].map(([d, lst]) =>
      `<div class="grupo">${d}s<span>${TEXTOS.filmes(lst.length)}</span></div>` +
      lst.map((f) => `<button class="linha" data-f="${f.i}" aria-pressed="false">
        <span>${f.year}</span><span class="tt">${esc(f.title)}</span>
        <span class="wr">${esc(f.writer)}</span><span class="sg">${esc(f.subs.join(" · "))}</span></button>`).join("")).join("");
    this.$painel.innerHTML = `
      <header class="cab">
        <span class="tipo">${TEXTOS[n.tipo]}</span>
        <h2 id="pt">${esc(n.rotulo)}</h2>
        <span class="n">${TEXTOS.filmes(fs.length)}</span>
        <button class="x" aria-label="${TEXTOS.fechar}">×</button>
      </header>
      <div class="corpo">
        <aside class="lado">
          <figure class="cartaz"></figure>
          <div class="ficha"></div>
          <a class="abrir" target="_blank" rel="noopener"><span>${TEXTOS.abrir}</span><span aria-hidden="true">↗</span></a>
        </aside>
        <div class="lista">
          <div class="linha th" aria-hidden="true"><span>${TEXTOS.ano}</span><span>${TEXTOS.title}</span><span class="wr">${TEXTOS.writer}</span><span class="sg">${TEXTOS.subgenre}</span></div>
          ${linhas}
        </div>
      </div>`;
    this.$painel.classList.add("on");
    this.$palco.classList.add("coberto");
    this.painelAberto = true; this.decidir();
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
      ? `<img src="${esc(f.image)}" alt="Pôster de ${esc(f.title)}" referrerpolicy="no-referrer">`
      : `<div class="vazio">${esc(f.title)}</div>`;
    const img = fig.querySelector("img");
    if (img) img.addEventListener("error", () => { fig.innerHTML = `<div class="vazio">${esc(f.title)}</div>`; });
    this.$painel.querySelector(".ficha").innerHTML =
      `<h3>${esc(f.title)}</h3><p>${f.year}${f.director ? ` · ${esc(f.director)}` : ""}</p>`;
    const a = this.$painel.querySelector(".abrir");
    a.href = f.link || `https://www.imdb.com/find/?q=${encodeURIComponent(`${f.title} ${f.year}`)}`;
    a.setAttribute("aria-label", `${TEXTOS.abrir}: ${f.title}`);
  }

  fechar() {
    this.$painel.classList.remove("on");
    this.$palco.classList.remove("coberto");
    this.$painel.innerHTML = "";
    this.painelAberto = false;
    this.decidir();
  }

  /* ---------- caminhada ---------- */
  decidir() {
    const anda = this.dados && this.visivel && !this.pausadoPeloUsuario && !this.hover && !this.painelAberto;
    if (anda) this.andar(); else this.parar();
  }
  parar() {
    this.andando = false; cancelAnimationFrame(this._raf); clearTimeout(this._t);
    if (this._emCurso) { // devolve o passo interrompido para a fila
      const { ar, para } = this._emCurso; this._emCurso = null;
      ar.el.classList.remove("agora"); if (ar.temp) ar.el.remove();
      this.fila.unshift(para);
    }
    if (this.$pulso) this.$pulso.style.display = "none";
  }

  andar() {
    if (this.andando) return;
    this.andando = true;
    this.visitas ||= new Map();
    this.fila ||= [];
    this.trilha ||= [];
    if (!this.atual) this.atual = this.escolher([...this.dados.nos.values()].filter((n) => n.tipo === "dec"));
    this.passo();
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

  // monta uma volta: década → subgênero → macrotag → tags até a ponta → outra tag → macrotag → subgênero → década
  volta(d) {
    const viz = (n, ...tipos) => [...n.viz].filter((x) => tipos.includes(x.tipo));
    const s = this.escolher(viz(d, "sub")); if (!s) return [];
    const m = this.escolher(viz(s, "mac")); if (!m) return [s];
    const caminho = [s, m];
    let t = this.escolher(viz(m, "rep")) || this.escolher(viz(m, "sol"));
    if (!t) return caminho;
    caminho.push(t);
    if (t.tipo === "rep") { // segue até a ponta: uma tag solitária do mesmo filme
      const ponta = this.escolher([...t.irmas].filter((x) => x.tipo === "sol"));
      if (ponta) { caminho.push(ponta); t = ponta; }
    }
    // volta por outra tag
    const usados = new Set(caminho);
    let t2 = this.escolher([...t.irmas].filter((x) => x.macs.length && !usados.has(x)));
    if (t2) caminho.push(t2); else t2 = t;
    const m2 = this.escolher(t2.macs.filter((x) => x !== m), usados) || (t2.macs.length ? this.escolher(t2.macs) : null);
    if (!m2) return caminho;
    if (m2 !== caminho[caminho.length - 1]) caminho.push(m2);
    const s2 = this.escolher(viz(m2, "sub"), new Set([s]));
    if (!s2) return caminho;
    caminho.push(s2);
    const d2 = this.escolher(viz(s2, "dec"), new Set([d]));
    if (d2) caminho.push(d2);
    return caminho;
  }

  arestaEntre(a, b) {
    const id = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
    let ar = this.dados.arestas.get(id);
    if (ar) return { el: ar.el, inv: ar.a !== a, temp: false };
    const p = el("path", { class: "aresta temp", d: curva(a, b) }, this.$temp);
    return { el: p, inv: false, temp: true };
  }

  acender(n) {
    this.visitas.set(n, (this.visitas.get(n) || 0) + 1);
    n.el.classList.add("aceso");
  }

  passo() {
    if (!this.andando) return;
    if (!this.fila.length) {
      this.fila = this.volta(this.atual);
      if (!this.fila.length) { // década sem saída: pula para outra
        this.atual = this.escolher([...this.dados.nos.values()].filter((n) => n.tipo === "dec"), new Set([this.atual]));
        this.fila = this.volta(this.atual);
        if (!this.fila.length) return;
      }
      this.acender(this.atual);
    }
    const de = this.atual, para = this.fila.shift();
    const ar = this.arestaEntre(de, para);
    ar.el.classList.add("agora");
    this._emCurso = { ar, para };
    const L = ar.el.getTotalLength();
    const dur = Math.min(1500, Math.max(520, L * 2.4)) / VELOCIDADE;
    const t0 = performance.now();
    this.$pulso.style.display = "";
    const quadro = (agora) => {
      if (!this.andando) { this.$pulso.style.display = "none"; return; }
      let u = Math.min(1, (agora - t0) / dur);
      const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      const pt = ar.el.getPointAtLength((ar.inv ? 1 - e : e) * L);
      this.$pulso.setAttribute("transform", `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`);
      if (u < 1) { this._raf = requestAnimationFrame(quadro); return; }
      this._emCurso = null;
      ar.el.classList.remove("agora"); ar.el.classList.add("rastro");
      de.el.classList.remove("aceso"); de.el.classList.add("rastro");
      this.acender(para);
      this.trilha.push({ ar, no: de });
      while (this.trilha.length > RASTRO) {
        const v = this.trilha.shift();
        v.ar.el.classList.remove("rastro");
        if (v.ar.temp) setTimeout(() => v.ar.el.remove(), 1000);
        if (!this.trilha.some((x) => x.no === v.no) && v.no !== para) v.no.el.classList.remove("rastro");
      }
      this.atual = para;
      this._t = setTimeout(() => this.passo(), (para.tipo === "dec" ? 900 : 360) / VELOCIDADE);
    };
    this._raf = requestAnimationFrame(quadro);
  }
}

if (!customElements.get("ocp-scifi")) customElements.define("ocp-scifi", OcpScifi);
})();
