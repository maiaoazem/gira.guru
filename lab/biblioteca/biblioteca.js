/* =====================================================================
   Módulo de livros · Biblioteca · Outra Coisa é Possível
   Arquivo único: estilo e comportamento. Os dados vêm do banco (/api/biblioteca/books.csv); books.csv é a reserva.

   Uso em qualquer página da gira.:

     <ocp-livros></ocp-livros>
     <script src="/lab/biblioteca/biblioteca.js?v=9" defer></script>

   Atributos de <ocp-livros>:
     csv="/lab/biblioteca/books.csv"   a tabela de livros (padrão: books.csv ao lado deste arquivo)

   Colunas do CSV (cabeçalho em inglês, uma linha por livro):
     # (B-001…) · ISBN / ISSN · Title · Author · Translator · Additional Texts · Publisher · Year
     Language · Pages · Format & Dimensions ("Paperback, 14 × 21 cm") · Cover & Illustrations
     What and when to read it? (o trecho a partir de "Read it when" vira a pasta "read it when")
     Category (um dos 7 corredores abaixo) · Tags (separadas por vírgula) · Main (TRUE = Maia's Pick)
     "—" ou vazio = sem dado: a linha some da ficha.

   Corredores: a lista AISLES abaixo, fixa (7 categorias, cada uma com seu par de cores do DS).

   Vistas:
     estante  · física com matter.js (matter.min.js ao lado deste arquivo; sem ele, estante parada)
     livro    · capa, pastas "the book" / "read it when", tags e ficha
     busca    · caixa única (título, autor ou tag; se nada aparece, palavras inteiras da descrição)
                + Maia's Pick (sempre visível) + só as tags que ainda fazem par

   Endereços: #B-004 (um livro) · #aisles=… (corredores) · #search?q=…&tags=…&pick=1 · #oracle (oráculo)
   Oráculo: duas rodas de tags → cartas viradas → uma carta por dia (guardada no navegador, chave "ocp-oraculo")
   O módulo é isolado (Shadow DOM). As fontes vêm da pasta fonts/ ao lado deste arquivo.
   Ao atualizar este arquivo, troque o número de ?v= nas páginas que o chamam.
   ===================================================================== */
(() => {
const SCRIPT = document.currentScript;
const BASE = SCRIPT && SCRIPT.src ? new URL(".", SCRIPT.src).href : "/lab/biblioteca/";

if (!document.getElementById("ocp-livros-fontes")) {
  const f = document.createElement("style"); f.id = "ocp-livros-fontes";
  f.textContent = `@font-face{font-family:"Instrument Sans";src:url("${BASE}fonts/InstrumentSans-Variable.woff2") format("woff2");font-weight:400 700;font-stretch:75% 100%;font-style:normal;font-display:block}
@font-face{font-family:"Cormorant Garamond";src:url("${BASE}fonts/CormorantGaramond-Italic-Variable.woff2") format("woff2");font-weight:300 700;font-style:italic;font-display:swap}
@font-face{font-family:"Courier Prime";src:url("${BASE}fonts/CourierPrime-Regular.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}`;
  document.head.appendChild(f);
}

/* ================= CONFIG ================= */
const CONFIG = {
  csv: "/api/biblioteca/books.csv", csvReserva: BASE + "books.csv", matter: BASE + "matter.min.js", fetchTimeout: 9000,
  defaultDimensionsCm: { width: 14, height: 21 }, defaultPages: 192,
  minSpineWidth: 24, maxSpineWidth: 96, pageWidthFactor: .145, spineBase: 20,
  desktopPxPerCm: 15.5, mobilePxPerCm: 11.8, maxShelfFill: .8, desktopShelfMax: 9, mobileShelfMax: 6,
  initialLeanMin: 2.5, initialLeanMax: 5.5,
  bookDensity: .0045, bookFriction: .85, bookStaticFriction: 1.1, bookAirFriction: .055,
  dragStiffness: .065, dragDamping: .28, marqueeSpeed: 12,
};
const SANS = '"Instrument Sans","Helvetica Neue",Arial,sans-serif';
// Os 7 corredores. pastel: fundo; from/to: a passagem (gradiente sem texto); ink: texto sobre a cor final.
const AISLES = [
  { name: "Futures and Other Imaginations", code: "01", pastel: "#e0c9ff", from: "#a855ff", to: "#2a3cff", ink: "#fbf8f4" },
  { name: "Social Transformation and Other Forms of Organization", code: "02", pastel: "#ffe78f", from: "#ffc414", to: "#2a3cff", ink: "#fbf8f4" },
  { name: "Ancestry and Other Relationships with the Land", code: "03", pastel: "#9ff4ef", from: "#ffc414", to: "#00d2d3", ink: "#141414" },
  { name: "Other Human Relationships", code: "04", pastel: "#ffc4e1", from: "#ff3d9a", to: "#ffc414", ink: "#141414" },
  { name: "Identity and Other Subjectivities", code: "05", pastel: "#e0c9ff", from: "#a855ff", to: "#ff3d9a", ink: "#141414" },
  { name: "Technology and Other Extensions", code: "06", pastel: "#c7d0ff", from: "#00d2d3", to: "#a855ff", ink: "#141414" },
  { name: "Creation and Other Ways of Seeing", code: "07", pastel: "#ffc4e1", from: "#ff3d9a", to: "#00d2d3", ink: "#141414" },
];
const UNKNOWN = { name: "Unclassified", code: "00", pastel: "#fbf8f4", from: "#ffc4e1", to: "#fbf8f4", ink: "#141414" };
// Marcas à mão de cada corredor (aparecem quando o corredor está selecionado).
const AISLE_MARKS = [
  "M158 12 C100 -5 18 4 8 23 S7 56 79 56 S176 42 169 18 C164 8 143 5 119 6",
  "M5 48 Q60 45 112 48 T175 45 M12 55 Q90 51 165 54",
  "M8 7 L3 53 L27 55 M152 6 L175 4 L177 54 L156 55",
  "M3 52 L17 45 L30 53 L44 44 L57 51 L71 43 L85 51 L99 44 L113 52 L127 45 L141 52 L156 44 L175 50",
  "M8 11 Q90 -5 171 11 L166 52 Q90 63 9 50 Z",
  "M8 48 Q45 43 88 49 T172 45 M156 37 L173 45 L159 56",
  "M8 12 Q-4 30 12 49 M8 53 Q90 42 168 52 M168 49 Q181 32 170 10",
];

/* ================= UTILIDADES ================= */
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clean = s => { const t = String(s ?? "").trim(); return /^(?:—|–|-|n\/a|null)$/i.test(t) ? "" : t; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const fold = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const aisleOf = b => AISLES.find(a => a.name === b.category) || UNKNOWN;
const byAisleTitle = (x, y) => Number(aisleOf(x).code) - Number(aisleOf(y).code) || x.title.localeCompare(y.title, "en", { sensitivity: "base" });
const OKLCH = typeof CSS !== "undefined" && CSS.supports("background", "linear-gradient(180deg in oklch, red, blue)");
const colorStyle = a => `--pastel:${a.pastel};--end:${a.to};--end-ink:${a.ink};--passagem:linear-gradient(180deg${OKLCH ? " in oklch" : ""},${a.from},${a.to})`;
const pen = () => '<svg class="pen" viewBox="0 0 180 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M 163,9 C 113,-3 23,-1 8,18 C -9,42 15,58 75,57 C 133,63 176,44 174,28 C 174,13 151,4 124,3"/></svg>';
const aislePen = code => `<svg class="pen" viewBox="0 0 180 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="${AISLE_MARKS[Number(code) - 1]}"/></svg>`;
// Ícones de seta em SVG (nunca caracteres: alguns sistemas trocam por emoji).
const ICON = {
  left: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M14 8H2.5M7 3.5 2.5 8 7 12.5"/></svg>',
  right: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11.5M9 3.5 13.5 8 9 12.5"/></svg>',
  card: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><rect x="4" y="1.5" width="8" height="13" rx=".5"/><path d="M8 5.2 9.6 8 8 10.8 6.4 8Z"/></svg>',
  again: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.6-3.7M13 2.5v3h-3"/></svg>',
  out: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>',
};
// O selo Maia's Pick (DS): disco rosa, texto em versal correndo no anel, fio interno e um M em serifa itálica.
const sealInner = id => `<circle cx="60" cy="60" r="59.5" fill="#ffc4e1"/>
<circle cx="60" cy="60" r="34" fill="none" stroke="#141414" stroke-width="1.3"/>
<path id="${id}" d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" fill="none"/>
<text fill="#141414" font-family='"Instrument Sans",Arial,sans-serif' font-size="12.5" font-weight="500"><textPath href="#${id}" textLength="268" lengthAdjust="spacing">MAIA’S PICK · MAIA’S PICK · </textPath></text>
<text x="60" y="60" dy=".34em" text-anchor="middle" fill="#141414" font-family='"Cormorant Garamond",Georgia,serif' font-style="italic" font-weight="400" font-size="46">M</text>`;
const pickSeal = id => `<svg class="seal" viewBox="0 0 120 120" aria-hidden="true">${sealInner(id)}</svg>`;
// O selo colado no canto da estante, com a borda de cima descolando (o verso do adesivo aparece dobrado).
const CAP = "M17.9,18 A59.5,59.5 0 0,1 102.1,18 Z";
const peeledSeal = id => `<svg class="seal peeled" viewBox="0 -4 120 124" aria-hidden="true" overflow="visible">
<defs><clipPath id="${id}-cut"><rect x="-2" y="18" width="124" height="104"/></clipPath>
<filter id="${id}-blur" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>
<linearGradient id="${id}-back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf3f6"/><stop offset="1" stop-color="#e9d3dd"/></linearGradient></defs>
<g clip-path="url(#${id}-cut)">${sealInner(id)}</g>
<g class="flap"><path class="flap-shadow" d="${CAP}" fill="#141414" opacity=".38" filter="url(#${id}-blur)" transform="translate(0 3)"/><path d="${CAP}" fill="url(#${id}-back)"/></g>
</svg>`;

function parseCSV(input) {
  const text = input.replace(/^﻿/, ""); const rows = []; let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { field += '"'; i++; } else if (c === '"') quoted = false; else field += c; }
    else if (c === '"' && field === "") quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(field); if (row.some(x => x.trim())) rows.push(row); row = []; field = ""; }
    else field += c;
  }
  if (field || row.length) { row.push(field); if (row.some(x => x.trim())) rows.push(row); }
  const headers = (rows.shift() || []).map(s => s.trim());
  if (!headers.includes("Title") || !headers.includes("Category")) throw Error("Missing Title and Category columns");
  return rows.map(r => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? ""]))).filter(r => clean(r.Title));
}

function normalize(r, i) {
  const title = clean(r.Title), at = title.indexOf(":"), format = clean(r["Format & Dimensions"]);
  const d = format.match(/(\d+(?:[.,]\d+)?)\s*[×xX]\s*(\d+(?:[.,]\d+)?)\s*(cm|mm|in)?/i);
  let dim = CONFIG.defaultDimensionsCm;
  if (d) {
    const k = { mm: .1, in: 2.54 }[(d[3] || "").toLowerCase()] || 1;
    const w = Number(d[1].replace(",", ".")) * k, h = Number(d[2].replace(",", ".")) * k;
    if (w && h) dim = { width: w, height: h };
  }
  const p = Number(clean(r.Pages)), full = clean(r["What and when to read it?"]);
  const m = /\bread\s+it\s+when\b\s*[:—–-]?\s*/i.exec(full);
  const b = {
    id: clean(r["#"]) || `B-${String(i + 1).padStart(3, "0")}`, title,
    short: at < 0 ? title : title.slice(0, at).trim(), subtitle: at < 0 ? "" : title.slice(at + 1).trim(),
    author: clean(r.Author), translator: clean(r.Translator), extra: clean(r["Additional Texts"]),
    publisher: clean(r.Publisher), year: clean(r.Year), language: clean(r.Language),
    pages: p > 0 ? p : CONFIG.defaultPages, hasPages: p > 0, dimensions: dim, format,
    art: clean(r["Cover & Illustrations"]), isbn: clean(r["ISBN / ISSN"]), category: clean(r.Category),
    tags: [...new Set(clean(r.Tags).split(/[,;|]/).map(x => x.trim()).filter(Boolean))],
    main: /^(true|yes|1|sim|x)$/i.test(clean(r.Main)),
    what: m ? full.slice(0, m.index).trim() : full, when: m ? full.slice(m.index + m[0].length).trim() : "",
  };
  b.haystack = fold([b.title, b.author, b.tags.join(" ")].join(" "));
  b.words = new Set(fold(full).split(/[^a-z0-9]+/).filter(Boolean));   // palavras inteiras da descrição
  return b;
}

// a tabela vem do banco (/api/biblioteca/books.csv); se o banco falhar, usa o books.csv ao lado deste arquivo
function lerTabela(url) {
  const ler = u => fetch(u, { cache: "no-cache", signal: AbortSignal.timeout ? AbortSignal.timeout(CONFIG.fetchTimeout) : undefined }).then(r => { if (!r.ok) throw Error("HTTP " + r.status); return r.text(); }).then(t => { if (!/^\uFEFF?#,/.test(t) && !/Title/.test(t.split("\n")[0])) throw Error("not a CSV"); return t; });
  return ler(url).catch(err => { if (url === CONFIG.csvReserva) throw err; console.warn("biblioteca: banco indisponível, usando books.csv", err); return ler(CONFIG.csvReserva); });
}

let matterLoading = null;
function loadMatter() {
  if (window.Matter) return Promise.resolve(window.Matter);
  return matterLoading ||= new Promise(res => {
    const s = document.createElement("script"); s.src = CONFIG.matter;
    s.onload = () => res(window.Matter || null);
    s.onerror = () => { console.warn("matter.js indisponível: estante parada."); res(null); };
    document.head.appendChild(s);
  });
}

/* ================= ESTILO ================= */
const STYLE = `
:host{--papel:#fbf8f4;--tinta:#141414;--mata:#1b211d;--rosa:#ffc4e1;--ouro:#ffe78f;--ouro-vivo:#ffc414;--cobalto-tipo:#1a2ad6;
--sans:${SANS};--serif:"Cormorant Garamond",Garamond,Georgia,serif;--mono:"Courier Prime","Courier New",monospace;
--curva-portal:cubic-bezier(.7,0,.2,1);--tempo-abre:700ms;--gutter:clamp(16px,3vw,48px);
display:block;background:var(--tinta);color:var(--tinta);font-family:var(--sans);font-weight:400;-webkit-font-smoothing:antialiased}
*{box-sizing:border-box}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;border-radius:0;-webkit-tap-highlight-color:transparent}
button:focus-visible,input:focus-visible,[tabindex]:focus-visible{outline:2px solid currentColor;outline-offset:3px}
button:disabled{cursor:default;opacity:.45}
h2,h3,p{margin:0}h2,h3{font-weight:500;letter-spacing:-.045em}
[hidden]{display:none!important}
.mono{font-family:var(--mono);font-size:12px}
.versal{font-size:11px;letter-spacing:.11em;text-transform:uppercase;font-weight:500}
.ico{width:1.05em;height:1.05em;flex:none;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:square;vertical-align:-.15em}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.action{border:1px solid currentColor;padding:10px 13px;font-size:13px;display:inline-flex;gap:12px;align-items:center;white-space:nowrap;transition:background .2s,color .2s}
.action:hover{background:var(--tinta);color:var(--papel)}
.section-label{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid currentColor;padding-bottom:10px}
.swatch{width:26px;height:10px;background:var(--passagem);display:inline-block;flex:none}

/* marcas à mão: desenham quando o botão está pressionado */
.pen{position:absolute;inset:2px;width:calc(100% - 4px);height:calc(100% - 4px);pointer-events:none;z-index:1;overflow:visible}
.pen path{fill:none;stroke:var(--cobalto-tipo);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke;stroke-dasharray:100;stroke-dashoffset:100;opacity:0;transition:stroke-dashoffset var(--tempo-abre) var(--curva-portal)}
[aria-pressed=true]>.pen path{stroke-dashoffset:0;opacity:1}

/* carregando / erro */
.loading{min-height:260px;display:grid;place-items:center;gap:14px;align-content:center;color:var(--papel);font-family:var(--mono);text-align:center;padding:24px}
.loading .action:hover{background:var(--papel);color:var(--tinta)}

/* estante */
.shelf-zone{--badge:clamp(92px,10vw,140px);position:relative;background:var(--tinta);color:var(--papel);padding:calc(12px + var(--badge) * .8) 0 0;overflow:hidden}
/* Maia's Pick colado no canto de cima, à esquerda: ~80% fora da estante, ~20% sobre ela. Leva à lista dos picks. */
.corner-pick{position:absolute;top:12px;left:var(--gutter);width:var(--badge);aspect-ratio:120/124;z-index:3;transform:rotate(-14deg);transition:transform .45s var(--curva-portal);border-radius:50%}
.corner-pick:hover{transform:rotate(-8deg) scale(1.04)}
@media(min-width:651px){
  .shelf-zone{--badge:clamp(110px,12vw,168px)}
  .corner-pick{left:max(var(--gutter),calc(var(--pick-x,0px) - var(--badge) * .72));top:max(10px,calc(var(--pick-y,0px) - var(--badge) * .55))}
}
.corner-pick .seal{width:100%;height:auto;overflow:visible}
.peeled .flap{transform-box:view-box;transform-origin:60px 18px;transform:scaleY(-.5);transition:transform .5s var(--curva-portal)}
.corner-pick:hover .flap{transform:scaleY(-.82)}
/* "the library" atrás dos livros: entra no rosa de Maia Oazem e escorre para o roxo-tinta do DS da marca (#5530c4, ~2,3:1 sobre o preto)
   toda vez que a estante aparece. */
.shelf-title{position:absolute;left:0;right:0;top:4%;margin:0;display:flex;flex-direction:column;align-items:center;pointer-events:none;user-select:none;z-index:0;line-height:.78;white-space:nowrap}
.shelf-title span{color:transparent;-webkit-background-clip:text;background-clip:text;background-image:linear-gradient(100deg,#f6b4d0 0%,#f6b4d0 38%,#5530c4 62%,#5530c4 100%);background-size:300% 100%;background-position:100% 0}
.shelf-title.entra span{animation:escorre 3.2s cubic-bezier(.6,0,.3,1) .5s both}
@keyframes escorre{from{background-position:0 0}to{background-position:100% 0}}
.shelf-title span:first-child{font-family:var(--serif);font-style:italic;font-weight:400;font-size:clamp(30px,5.5vw,84px);letter-spacing:-.01em;line-height:1}
.shelf-title span:last-child{font-family:var(--sans);font-weight:500;font-size:clamp(110px,29vw,400px);letter-spacing:-.065em;margin-left:-.06em}
.shelf-count{position:absolute;top:14px;right:var(--gutter);margin:0;z-index:2;color:var(--papel);opacity:.75;text-align:right;letter-spacing:.02em}
.shelf-scroll{position:relative;z-index:1}
.shelf-scroll{padding:0 var(--gutter)}
.stage{position:relative;isolation:isolate}
.stage:after{content:"";position:absolute;bottom:0;left:0;right:0;height:1px;background:var(--papel);opacity:.55;pointer-events:none}
.shelf-canvas{display:block;touch-action:none}
.shelf-empty{position:absolute;inset:0;display:grid;place-items:center;font-size:24px;font-family:var(--serif);font-style:italic;color:var(--papel)}
.aisles{background:var(--tinta);color:var(--papel);padding:18px var(--gutter) 28px;display:flex;flex-wrap:wrap;gap:14px 28px;align-items:baseline;justify-content:space-between}
.aisle-grid{display:flex;flex-wrap:wrap;gap:4px 22px;align-items:baseline;flex:1 1 100%}
.front-actions{display:flex;justify-content:space-between;align-items:center;gap:16px;width:100%;flex-wrap:wrap}
.aisle-choice{position:relative;isolation:isolate;padding:6px 2px;color:#9c978f;font-size:14px;line-height:1.2;text-align:left;transition:color .2s}
.aisle-choice b{font-weight:500}
.aisle-choice em{font-family:var(--serif);font-style:italic;font-size:1.12em;letter-spacing:-.01em}
.aisle-choice:hover,.aisle-choice[aria-pressed=true]{color:var(--papel)}
.aisle-choice .pen{inset:-4px -8px;width:calc(100% + 16px);height:calc(100% + 8px)}
.aisle-choice .pen path{stroke:var(--pastel)}
.front-search{font-size:13px;display:inline-flex;align-items:center;gap:8px;color:var(--ouro-vivo);padding:6px 0;border-bottom:1px solid currentColor}
.front-search:hover{color:var(--papel)}

/* livro */
.view-light{background:var(--papel);color:var(--tinta);overflow-x:clip}
.detail-nav{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:16px var(--gutter);border-bottom:1px solid}
.detail-nav .pair{display:flex;gap:6px}
.detail-layout{display:grid;grid-template-columns:minmax(0,.92fr) minmax(0,1.08fr);align-items:stretch}
.detail-layout.slide-next{animation:slide-next .32s var(--curva-portal) both}
.detail-layout.slide-prev{animation:slide-prev .32s var(--curva-portal) both}
@keyframes slide-next{from{transform:translateX(6vw)}}
@keyframes slide-prev{from{transform:translateX(-6vw)}}
.cover-side{min-width:0;background:var(--pastel);padding:clamp(18px,4vw,56px) var(--gutter);display:flex;flex-direction:column;align-items:center;gap:20px;overflow:hidden}
.cover,.cover-edge{width:min(100%,430px)}
.cover{position:relative;aspect-ratio:var(--ratio,.67);background:var(--papel);display:flex;flex-direction:column;overflow:hidden;border:1px solid #e0d8d0;border-left:4px solid #fffdfa;container-type:inline-size}
.cover-head{padding:6% 7%;display:flex;flex-direction:column;flex:1 0 auto;gap:10px;min-height:40%;justify-content:space-between}
.cover-meta{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;font-family:var(--mono);font-size:clamp(9px,3.1cqw,13px);line-height:1.15}
.cover-meta span:last-child{text-align:right;max-width:65%}
.cover-title{font-size:clamp(17px,10.5cqw,56px);line-height:.94;letter-spacing:-.052em;overflow-wrap:anywhere}
.cover-title.long{font-size:8.2cqw}
.cover-author{font-family:var(--serif);font-style:italic;font-size:clamp(13px,5.7cqw,26px);line-height:1.02;letter-spacing:-.025em;margin-top:10px}
.cover-sub{font-size:clamp(10px,3.5cqw,16px);line-height:1.16;overflow-wrap:anywhere;margin-top:7px}
.cover-gradient{flex:1 1 42%;min-height:36%;background:var(--passagem)}
.cover-end{padding:4% 7%;display:flex;gap:5px;flex-direction:column;background:var(--end);color:var(--end-ink);font-size:clamp(9px,3.2cqw,13px);line-height:1.2;overflow-wrap:anywhere}
.pick{position:absolute;left:-12%;top:46%;width:clamp(84px,34cqw,150px);aspect-ratio:1;border-radius:50%;transform:rotate(-9deg);transition:transform .45s var(--curva-portal);z-index:3}
.pick:hover{transform:rotate(-24deg) scale(1.04)}
.pick:focus-visible{outline-offset:4px}
.seal{display:block;width:100%;height:auto}
.cover-edge{display:flex;flex-direction:column;gap:7px}
.aisle-tag{background:var(--pastel);border:1px solid var(--tinta);display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left;padding:13px;font-weight:500;font-size:12px;line-height:1.15;text-transform:uppercase;letter-spacing:.04em}
.aisle-tag:hover{background:var(--mata);color:var(--ouro-vivo)}
.reading{min-width:0;background:var(--mata);color:var(--papel);padding:28px var(--gutter);display:flex;flex-direction:column;gap:22px}
.folder{color:var(--tinta)}
.folder-tab{display:inline-flex;align-items:center;min-height:34px;padding:8px 30px 8px 13px;background:var(--tab);clip-path:polygon(0 0,calc(100% - 15px) 0,100% 100%,0 100%);font-family:var(--mono);font-size:12px}
.folder-body{background:var(--tab);padding:21px 22px 26px}
.folder-body h2{font-size:clamp(27px,3.5vw,48px);line-height:1.02;margin-bottom:16px;border-bottom:1px solid;padding-bottom:12px}
.folder-body p{font-size:clamp(15px,1.6vw,19px);line-height:1.43;white-space:pre-line}
.folder-body strong{font-weight:600}
.marquee{position:relative;height:40px;overflow:hidden;border-block:1px solid currentColor;margin-top:10px;touch-action:pan-y;cursor:grab}
.marquee-track{display:flex;align-items:center;width:max-content;height:100%;will-change:transform}
.marquee-group{display:flex;align-items:center;gap:8px;padding-right:8px;flex:none}
.marquee-group:after{content:"";width:6px;height:6px;background:var(--rosa);margin:0 6px}
.tag-btn{padding:6px 10px;background:var(--papel);color:var(--tinta);font-size:12px;white-space:nowrap;border:1px solid var(--tinta)}
.tag-btn:hover,.tag-btn:focus-visible{background:var(--ouro-vivo);color:var(--mata)}
.facts{display:grid}
.leitura{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;padding:12px 0;border-bottom:1px dashed #777e73;font-size:13px}
.leitura-btn{display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border:1px solid currentColor;background:transparent;color:inherit;font-size:13px}
.leitura-btn:hover,.leitura-btn:focus-visible{background:var(--papel);color:var(--tinta)}
.leitura-btn.st-lido{background:var(--turquesa,#9ff4ef);color:#141414;border-color:#141414}
.leitura-btn.st-em-leitura{background:var(--ouro,#ffe78f);color:#141414;border-color:#141414}
.leitura-btn.st-para-ler{background:var(--rosa,#ffc4e1);color:#141414;border-color:#141414}
.leitura-en{opacity:.65}
.leitura-so{opacity:.6;margin-left:6px}
.apagar-btn{margin-left:auto;opacity:.6}
.apagar-btn:hover{opacity:1}
.leitura-apagar{flex-basis:100%;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 10px;background:var(--rosa);color:#141414}
.leitura-apagar button{padding:5px 10px;border:1px solid #141414;background:var(--papel);color:#141414;font-size:12px}
.leitura-apagar button:hover{background:#141414;color:var(--papel)}
.leitura-menu{display:flex;flex-wrap:wrap;gap:6px;flex-basis:100%}
.leitura-op{display:inline-flex;align-items:center;gap:7px;padding:6px 10px;border:1px solid currentColor;background:transparent;color:inherit;font-size:12px}
.leitura-op:hover,.leitura-op:focus-visible{background:var(--papel);color:var(--tinta)}
.leitura-op.atual{outline:2px solid currentColor;outline-offset:2px}
.leitura-ano{flex-basis:100%;display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px}
.leitura-ano input{width:76px;padding:6px 8px;font:inherit;border:1px solid currentColor;background:var(--papel);color:var(--tinta)}
.leitura-ano button{padding:6px 10px;border:1px solid currentColor;background:transparent;color:inherit;font-size:12px}
.leitura-ano button:hover{background:var(--papel);color:var(--tinta)}
.fact{display:grid;grid-template-columns:132px 1fr;gap:10px;align-items:baseline;border-top:1px solid #777e73;padding:8px 0;font-size:13px;overflow-wrap:anywhere}
.fact:last-child{border-bottom:1px solid #777e73}

/* busca */
.search-head{background:var(--ouro);padding:28px var(--gutter)}
.search-head h2{font-size:clamp(50px,9vw,112px);line-height:.95;margin:14px 0 22px}
.search-head h2 em{font-family:var(--serif);font-style:italic;font-weight:300}
.search-box{display:flex;flex-direction:column;gap:8px;max-width:720px}
.search-input{width:100%;background:var(--papel);border:1px solid var(--tinta);font:inherit;font-size:clamp(17px,2vw,22px);padding:12px 14px;border-radius:0;color:var(--tinta)}
.search-input::placeholder{color:#8a847c}
.filters{padding:22px var(--gutter);background:var(--papel);border-bottom:1px solid}
.match-control{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.match-control button{border:1px solid;padding:6px 10px;font-size:12px}
.match-control button[aria-pressed=true]{background:var(--tinta);color:var(--papel)}
.tag-options{display:grid;grid-template-rows:repeat(2,max-content);grid-auto-flow:column;grid-auto-columns:max-content;gap:6px;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;padding:3px 3px 10px;margin-top:13px;scrollbar-width:auto;scrollbar-color:var(--tinta) var(--papel)}
.tag-choice{position:relative;isolation:isolate;display:flex;justify-content:space-between;align-items:center;gap:8px;white-space:nowrap;min-height:36px;padding:8px 14px;font-size:13px;border:1px solid;text-align:left}
.tag-choice:hover{text-decoration:underline;text-underline-offset:3px}
.tag-choice.hit{background:var(--ouro)}
.pick-choice{grid-row:span 2;position:relative;isolation:isolate;display:flex;align-items:center;gap:12px;padding:6px 16px 6px 6px;border:0;background:var(--rosa);font-size:13px;font-weight:500;text-align:left}
.pick-choice .seal{width:66px;flex:none;transition:transform .45s var(--curva-portal)}
.pick-choice:hover .seal,.pick-choice[aria-pressed=true] .seal{transform:rotate(-18deg)}
.pick-choice .label{display:flex;flex-direction:column;gap:3px;text-transform:uppercase;letter-spacing:.06em;font-size:12px}
.results{padding:0 var(--gutter) 30px}
.results>.section-label{padding-top:18px}
.results.from-desc{background:#e9e5de}
.results.from-desc .result-row:hover{background:var(--papel)}
.result-group{margin-top:20px}
.result-aisle{display:flex;align-items:center;flex-wrap:wrap;gap:9px;padding:13px 0;font-size:15px;letter-spacing:0;border-bottom:1px solid var(--tinta)}
.result-row{width:100%;display:grid;grid-template-columns:65px minmax(0,1fr) minmax(100px,25%) 60px 20px;gap:18px;align-items:center;text-align:left;padding:12px 0;border-bottom:1px solid}
.result-row:hover{background:var(--rosa)}
.result-title{font-size:clamp(18px,2.6vw,35px);line-height:1.02;letter-spacing:-.035em;font-weight:500;overflow-wrap:anywhere}
.result-title .dot{display:inline-block;width:.42em;height:.42em;border-radius:50%;background:var(--rosa);margin-left:.3em;vertical-align:.18em}
.result-author{font-family:var(--serif);font-style:italic;font-size:clamp(16px,2.1vw,23px);line-height:1.1}
.mini{width:60px;height:83px;display:flex;flex-direction:column;border:1px solid #e1d9d2;border-left:2px solid #fff;background:var(--papel);overflow:hidden}
.mini-title{font-size:7px;line-height:1;padding:4px 3px;font-weight:500;min-height:33%;overflow:hidden;overflow-wrap:anywhere}
.mini-gradient{flex:1;background:var(--passagem)}
.mini-end{height:7px;background:var(--end)}
.result-empty{font-family:var(--serif);font-style:italic;font-size:30px;padding:30px 0}

@media(max-width:800px){
  .detail-layout{grid-template-columns:minmax(0,1fr)}
  .cover-side{padding:26px var(--gutter)}
  .cover,.cover-edge{width:min(82%,370px)}
  .reading{padding:24px var(--gutter)}
  .result-row{grid-template-columns:52px 1fr 42px 15px;gap:10px}
  .result-row .mini{grid-row:span 2;width:48px;height:68px}
  .result-title{grid-column:2;align-self:end}
  .result-author{grid-column:2;grid-row:2;align-self:start}
  .result-year{grid-column:3;grid-row:1/span 2}
  .result-arrow{grid-column:4;grid-row:1/span 2}
}
/* trilha: círculos tangentes (zona de conforto → crescimento) montados com as tags */
.trilha{background:var(--tinta);color:var(--papel);padding:8px var(--gutter) 56px;border-top:1px solid rgba(251,248,244,.18)}
.trilha-topo{display:flex;align-items:baseline;justify-content:space-between;gap:16px;padding:22px 0 6px}
.trilha-nome{margin:0;font-size:clamp(20px,2.4vw,30px);font-weight:500;letter-spacing:-.03em}
.trilha-nome .mono{font-size:.8em;letter-spacing:0;margin-left:.35em;color:#f6b4d0}
.trilha-nova{display:inline-flex;align-items:center;gap:8px;font-size:12px;color:#9c978f;padding:6px 0}
.trilha-nova:hover{color:var(--papel)}
.trilha-figura{position:relative}
.trilha-explica{margin:0 0 18px;max-width:62ch;font-size:13px;line-height:1.5;color:#b9b4ac}
.sk-rolagem{overflow-x:auto;padding-bottom:6px}
.sk-figura{position:relative}
.sk-figura svg{display:block;overflow:visible}
.sk-figura .fluxo{transition:fill .2s}
.sk-figura .fluxo:hover{fill:rgba(255,196,20,.55)}
.sk-rot{position:absolute;transform:translateY(-50%);display:flex;flex-direction:column;gap:1px;max-width:170px;padding:1px 4px;background:none;border:0;color:var(--papel);text-align:left;font-size:12px;font-weight:500;line-height:1.15;text-shadow:0 0 3px var(--tinta),0 0 6px var(--tinta),0 0 10px var(--tinta)}
.sk-rot .mono{font-size:10px;font-weight:400;color:#9c978f}
button.sk-rot:hover{color:var(--ouro-vivo)}
.sk-c1{text-transform:uppercase;letter-spacing:.05em;font-size:11px;color:#f6b4d0}
.sk-c3{text-transform:uppercase;letter-spacing:.05em;font-size:11px}
.sk-self{font-size:14px;max-width:150px}
.trilha-figura svg{display:block;width:100%;overflow:visible}
.trilha-tag{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:3px;color:var(--papel);text-align:center;font-size:12px;font-weight:500;letter-spacing:.05em;text-transform:uppercase;line-height:1.15;padding:2px 4px;text-shadow:0 0 3px var(--tinta),0 0 6px var(--tinta),0 0 10px var(--tinta)}
.trilha-tag.abaixo{transform:translate(-50%,0);flex-direction:column-reverse}
.trilha-tag .mono{font-size:10px;letter-spacing:.04em;color:#9c978f;font-weight:400}
.trilha-tag:hover{color:var(--ouro-vivo)}
.trilha-tag.vertical{transform:translate(-50%,-50%)}
.trilha-figura .seg,.trilha-figura .roda{stroke-dasharray:100;stroke-dashoffset:100}
.trilha-figura .tg,.trilha-figura .pt{opacity:0}
.trilha-figura.ativa .seg,.trilha-figura.ativa .roda{animation:traca var(--d,.9s) var(--curva-portal) var(--t) both}
.trilha-figura.ativa .tg,.trilha-figura.ativa .pt{animation:surge .45s ease var(--t) both}
.trilha-figura.pronta .seg,.trilha-figura.pronta .roda{stroke-dashoffset:0}
.trilha-figura.pronta .tg,.trilha-figura.pronta .pt{opacity:1}
@keyframes traca{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
@keyframes surge{from{opacity:0;filter:blur(3px)}to{opacity:1;filter:none}}
@media(prefers-reduced-motion:reduce){.trilha-figura .seg,.trilha-figura .roda{stroke-dashoffset:0}.trilha-figura .tg,.trilha-figura .pt{opacity:1}}
/* ===== oráculo ===== */
.oraculo-view{background:var(--tinta);color:var(--papel);overflow:hidden}
.oraculo{position:relative;height:clamp(640px,94vh,940px);touch-action:pan-y}
.oraculo-volta{position:absolute;top:18px;left:var(--gutter);z-index:5}
.oraculo-volta.action:hover,.or-leitura .action:hover{background:var(--papel);color:var(--tinta)}
.roda-tags{position:absolute;inset:0;pointer-events:none}
.w-item{position:absolute;left:0;top:0;padding:0;display:block;pointer-events:auto;border-radius:50%;transition:transform .45s var(--curva-portal),opacity .3s}
.roda-tags.arrastando .w-item{transition:opacity .3s}
.w-dot{display:block;width:100%;height:100%;border-radius:50%;background:var(--passagem)}
.w-item[aria-pressed=true] .w-dot{outline:2px solid var(--papel);outline-offset:3px}
.w-lab{position:absolute;top:50%;white-space:nowrap;font-family:var(--mono);font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:#9c978f;transform:translateY(-50%);pointer-events:none}
.roda-tags.esq .w-lab{left:calc(100% + 10px)}
.roda-tags.dir .w-lab{right:calc(100% + 10px)}
.w-item:hover .w-lab,.w-item:focus-visible .w-lab{color:var(--papel)}
.w-item[aria-pressed=true] .w-lab{color:var(--papel);font-size:12px}
.w-item.longe{opacity:0;pointer-events:none}
.w-cap{position:absolute;left:0;right:0;margin:0;text-align:center;font-family:var(--mono);font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:var(--papel);pointer-events:none}
.volta-mesa{margin-bottom:6px}.volta-mesa:hover{background:var(--papel);color:var(--tinta)}
.roda-tags.cima .w-lab,.roda-tags.baixo .w-lab{display:none}
.mesa{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(46vw,560px);display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center}
.mesa h2{font-size:clamp(30px,4vw,54px);line-height:.95;margin:0}
.mesa h2 em{font-family:var(--serif);font-style:italic;font-weight:300}
.par{display:flex;align-items:center;gap:18px;margin-top:6px}
.par-slot{display:flex;flex-direction:column;align-items:center;gap:8px;width:120px}
.par-slot i{display:block;width:64px;height:64px;border-radius:50%;background:var(--passagem);transition:transform .4s var(--curva-portal)}
.par-slot.vazio i{background:none;border:1px dashed #6b6660}
.par-slot span{font-family:var(--mono);font-size:11px;letter-spacing:.04em;text-transform:uppercase;min-height:2.4em}
.par-x{font-family:var(--serif);font-style:italic;font-size:28px;color:#9c978f;margin-bottom:24px}
.or-dica{font-family:var(--mono);font-size:12px;color:#9c978f;margin:0;min-height:1.3em}
.cartas{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 8px;min-height:150px;align-items:center;perspective:1200px}
.carta{width:74px;aspect-ratio:.58;position:relative;transform:rotate(var(--r)) translateY(var(--y,0));transition:transform .4s var(--curva-portal),opacity .3s;animation:distribui .5s var(--curva-portal) var(--t) both}
@keyframes distribui{from{opacity:0;transform:rotate(0) translateY(40px)}}
.carta-dentro{position:absolute;inset:0;transform-style:preserve-3d;transition:transform 1s var(--curva-portal)}
.carta.vira .carta-dentro{transform:rotateY(180deg)}
.carta-verso,.carta-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:4px;overflow:hidden}
.carta-verso{background:var(--mata);border:1px solid #f6b4d0;display:grid;place-items:center}
.carta-verso:before{content:"";position:absolute;inset:5px;border:1px solid rgba(246,180,208,.45);border-radius:2px}
.carta-verso svg{width:34%;fill:#f6b4d0}
.carta .carta-face{transform:rotateY(180deg)}
.cartas.escolhida .carta{opacity:.35}
.cartas.escolhida .carta[aria-pressed=true]{opacity:1;--y:-14px}
.carta[aria-pressed=true] .carta-verso{outline:2px solid var(--ouro-vivo);outline-offset:3px}
.carta:hover{--y:-6px}
.revelar{font-size:14px;padding:12px 26px;border:1px solid var(--ouro-vivo);color:var(--ouro-vivo);letter-spacing:.06em;text-transform:uppercase}
.revelar:not(:disabled):hover{background:var(--ouro-vivo);color:var(--tinta)}
.revelar:disabled{opacity:.3}
/* a carta (frente) */
.carta-face{background:var(--papel);color:var(--tinta);display:flex;flex-direction:column;justify-content:space-between;padding:7% 7% 8%;border:1px solid #e0d8d0;container-type:inline-size}
.cf-topo,.cf-base{display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center}
.cf-num{font-family:var(--mono);font-size:max(7px,5.5cqw)}
.cf-tag{font-size:max(8px,7.5cqw);font-weight:500;letter-spacing:.06em;text-transform:uppercase;line-height:1.1}
.cf-base .cf-tag{font-family:var(--serif);font-style:italic;font-weight:400;letter-spacing:-.01em;text-transform:none;font-size:max(11px,12cqw);line-height:1}
.cf-rede{width:100%;flex:1;margin:6% 0;border-top:1px solid #e0d8d0;border-bottom:1px solid #e0d8d0}
.cf-sub{font-family:var(--mono);font-size:max(6px,4.5cqw);color:#5c5852}
/* leitura */
.or-leitura{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:clamp(28px,5vw,80px);padding:clamp(70px,9vw,110px) var(--gutter) 64px;align-items:start;max-width:1280px;margin:0 auto}
.or-carta{width:min(100%,360px);aspect-ratio:.58;justify-self:center;position:sticky;top:24px;animation:chega .9s var(--curva-portal) both}
.or-carta .carta-face{position:relative;height:100%;border-radius:8px}
@keyframes chega{from{opacity:0;transform:translateY(24px) rotate(-3deg)}}
.or-texto{display:flex;flex-direction:column;gap:22px}
.or-dia{font-family:var(--mono);font-size:12px;color:#9c978f;margin:0}
.or-texto h2{font-size:clamp(34px,4.6vw,64px);line-height:.95;margin:0}
.or-texto h2 em{font-family:var(--serif);font-style:italic;font-weight:300}
.or-msg{font-size:clamp(19px,2vw,26px);line-height:1.4;margin:0;letter-spacing:-.01em}
.brilho{background:linear-gradient(90deg,var(--de),var(--para),var(--de));background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:brilha 5s linear infinite;filter:drop-shadow(0 0 14px color-mix(in srgb,var(--de) 45%,transparent))}
@keyframes brilha{to{background-position:-200% 0}}
.or-dados{display:grid;margin:8px 0 0}
.or-dados div{display:grid;grid-template-columns:150px 1fr;gap:12px;border-top:1px solid #3a3a3a;padding:9px 0;font-size:14px}
.or-dados div:last-child{border-bottom:1px solid #3a3a3a}
.or-dados dt{font-family:var(--mono);font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#9c978f}
.or-dados dd{margin:0}
.or-acoes{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.or-acoes .mono{color:#9c978f}
@media(max-width:760px){
  .oraculo{height:max(700px,100svh)}

  .mesa{width:calc(100% - 2 * var(--gutter))}
  .par-slot{width:96px}.par-slot i{width:52px;height:52px}
  .carta{width:54px}
  .or-leitura{grid-template-columns:minmax(0,1fr)}
  .or-carta{position:relative;top:0;width:min(78%,320px)}
  .or-dados div{grid-template-columns:110px 1fr}
}
@media(prefers-reduced-motion:reduce){.brilho{animation:none}}
@media(max-width:650px){
  .shelf-count{font-size:10px;top:12px}
  .corner-pick{top:calc(12px + var(--badge) * .1)}
  .shelf-title{top:40px}
  .aisle-grid{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 calc(-1 * var(--gutter));padding:4px var(--gutter);gap:4px 20px}
  .aisle-grid::-webkit-scrollbar{display:none}
  .aisle-choice{font-size:13px;white-space:nowrap;flex:none}
  .tag-choice{font-size:12px;padding:7px}
  .pick-choice .seal{width:54px}
}
@media(max-width:480px){.cover,.cover-edge{width:92%}}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}
`;

/* ================= COMPONENTE ================= */
function mount(host) {
  const root = host.shadowRoot || host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>${STYLE}</style>
<div id="library" aria-label="Library">
  <div id="loading" class="loading"><p>[ loading ]</p></div>
  <section id="shelf-view" hidden aria-label="Bookshelf">
    <div class="shelf-zone"><button class="corner-pick" data-pick-open aria-label="Maia’s Pick: see the books">${peeledSeal("seal-corner")}</button><p class="shelf-count mono" id="shelf-count"></p><p class="shelf-title" id="shelf-title" aria-hidden="true"><span>the</span><span>library</span></p><div class="shelf-scroll" id="shelf-scroll"><div class="stage" id="stage"></div></div></div>
    <div class="aisles">
      <div class="aisle-grid" id="aisle-grid" role="group" aria-label="Filter by aisle"></div>
      <div class="front-actions">
        <button class="front-search front-oracle" data-open-oracle>${ICON.card} Oracular book reading</button>
        <button class="front-search" data-open-search>Search the library ${ICON.out}</button>
      </div>
    </div>
    <div class="trilha" id="trilha" aria-label="A connection between tags"></div>
  </section>
  <section id="detail-view" class="view-light" hidden aria-label="Book"></section>
  <section id="search-view" class="view-light" hidden aria-label="Search"></section>
  <section id="oracle-view" class="oraculo-view" hidden aria-label="Oracular book reading"></section>
  <div id="announce" class="sr-only" aria-live="polite"></div>
</div>`;
  const $ = id => root.getElementById(id);
  const stage = $("stage"), scroller = $("shelf-scroll");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  let books = [], selectedAisles = new Set(), currentView = "shelf", currentBook = null, previousView = "shelf";
  const search = { q: "", tags: new Set(), pick: false };
  let items = [], sample = [], physics = null, raf = 0, marqueeCleanup = null, lastWidth = 0;
  let canvas = null, ctx = null, shelfW = 0, shelfH = 0, focusedBook = null, Matter = null;

  const filteredBooks = () => books.filter(b => !selectedAisles.size || selectedAisles.has(b.category));
  const announce = s => { $("announce").textContent = s; };
  const updateHash = h => { try { history.replaceState(null, "", location.pathname + location.search + (h ? "#" + h : "")); } catch {} };

  function show(view, scroll = true) {
    currentView = view;
    $("shelf-view").hidden = view !== "shelf"; $("detail-view").hidden = view !== "detail"; $("search-view").hidden = view !== "search"; $("oracle-view").hidden = view !== "oracle";
    if (view !== "detail" && marqueeCleanup) { marqueeCleanup(); marqueeCleanup = null; }
    if (view !== "shelf") stopPhysics();
    if (scroll && host.getBoundingClientRect().top < 0) host.scrollIntoView({ block: "start", behavior: reduced.matches ? "auto" : "smooth" });
  }

  /* ---------- estante ---------- */
  function renderAisles() {
    $("aisle-grid").innerHTML = AISLES.map(a =>
      { const k = a.name.indexOf(" and Other "), head = k < 0 ? a.name : a.name.slice(0, k), tail = k < 0 ? "" : a.name.slice(k + 1).toLowerCase();
        return `<button class="aisle-choice" data-aisle="${esc(a.name)}" aria-pressed="${selectedAisles.has(a.name)}" style="${colorStyle(a)}">${aislePen(a.code)}<b>${esc(head)}</b> ${tail ? `<em>${esc(tail)}</em>` : ""}</button>`; }).join("");
  }
  function measure(b) {
    const mobile = innerWidth <= 800, px = mobile ? CONFIG.mobilePxPerCm : CONFIG.desktopPxPerCm;
    return { w: clamp(CONFIG.spineBase + b.pages * CONFIG.pageWidthFactor, CONFIG.minSpineWidth, CONFIG.maxSpineWidth) * (mobile ? .84 : 1), h: clamp(b.dimensions.height, 10, 28) * px };
  }
  const shelfAvailable = () => { const cs = getComputedStyle(scroller); return Math.max(1, scroller.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)); };
  function chooseSample() {
    const pool = filteredBooks(), main = pool.filter(b => b.main), rest = shuffle(pool.filter(b => !b.main));
    const W = shelfAvailable(), budget = W * CONFIG.maxShelfFill, cap = W < 650 ? CONFIG.mobileShelfMax : CONFIG.desktopShelfMax;
    const chosen = main.slice(0, cap); let used = chosen.reduce((n, b) => n + measure(b).w, 0);
    for (const b of rest) {
      if (chosen.length >= cap) break;
      const w = measure(b).w;
      if (used + w <= budget || chosen.length < Math.min(3, cap)) { chosen.push(b); used += w; }
    }
    return shuffle(chosen);
  }
  function stopPhysics() {
    if (physics) {
      const M = Matter; M.Runner.stop(physics.runner); M.Events.off(physics.engine); M.Events.off(physics.constraint);
      M.Mouse.clearSourceEvents(physics.mouse); M.Composite.clear(physics.engine.world, false, true); M.Engine.clear(physics.engine); physics = null;
    }
    cancelAnimationFrame(raf); raf = 0;
  }
  // resample=false mantém os mesmos livros (redimensionar não sorteia de novo).
  function makeShelf(resample = true) {
    if (currentView !== "shelf") return;
    stopPhysics();
    if (resample || !sample.length) sample = chooseSample();
    stage.innerHTML = ""; items = []; focusedBook = null; canvas = ctx = null;
    const W = shelfAvailable(); shelfW = W; stage.style.width = W + "px"; lastWidth = scroller.clientWidth;
    if (!sample.length) { stage.style.height = "220px"; stage.innerHTML = '<p class="shelf-empty">No books in this aisle.</p>'; return; }
    const raw = sample.map(measure), sum = raw.reduce((n, d) => n + d.w, 0);
    const scale = Math.min(sample.length >= 5 ? 1.65 : 1.18, W * CONFIG.maxShelfFill / sum), hs = W < 450 ? .82 : 1;
    const H = Math.ceil(Math.max(...raw.map(d => d.h * hs)) + (W < 650 ? 28 : 58)); shelfH = H; stage.style.height = H + "px";

    canvas = document.createElement("canvas"); canvas.className = "shelf-canvas"; canvas.setAttribute("aria-hidden", "true");
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    const dpr = Math.min(Math.max(1, Math.round(devicePixelRatio || 1)), 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); stage.append(canvas);
    ctx = canvas.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const M = Matter;
    const engine = M ? M.Engine.create({ enableSleeping: true, positionIterations: 14, velocityIterations: 10 }) : null;
    const occupied = sum * scale, gap = Math.min(10, (W - occupied) / Math.max(1, sample.length + 1));
    let x = (W - occupied - gap * (sample.length - 1)) / 2;
    // no computador, o selo do canto se aproxima da primeira lombada (posição passada ao CSS)
    { const zone = scroller.parentElement, cs = getComputedStyle(scroller), pz = parseFloat(getComputedStyle(zone).paddingTop);
      zone.style.setProperty("--pick-x", (parseFloat(cs.paddingLeft) + x) + "px");
      zone.style.setProperty("--pick-y", (pz + H - raw[0].h * hs) + "px"); }
    if (engine) {
      const o = { isStatic: true, friction: .85, frictionStatic: 1.1, restitution: 0 };
      M.Composite.add(engine.world, [M.Bodies.rectangle(W / 2, H + 25, W + 100, 50, o), M.Bodies.rectangle(-25, H / 2, 50, H * 3, o), M.Bodies.rectangle(W + 25, H / 2, 50, H * 3, o), M.Bodies.rectangle(W / 2, -25, W + 100, 50, o)]);
    }
    const keys = document.createElement("div"); keys.className = "sr-only"; keys.setAttribute("role", "group"); keys.setAttribute("aria-label", "Books on the shelf"); stage.append(keys);
    const lean = Math.random() < .5 ? -1 : 1;
    sample.forEach((b, i) => {
      const w = raw[i].w * scale, h = raw[i].h * hs, a = aisleOf(b);
      const angle = lean * (CONFIG.initialLeanMin + Math.random() * (CONFIG.initialLeanMax - CONFIG.initialLeanMin)) * Math.PI / 180;
      const half = (h * Math.cos(angle) + w * Math.abs(Math.sin(angle))) / 2, position = { x: x + w / 2, y: H - half - .5 };
      const body = engine ? M.Bodies.rectangle(position.x, position.y, w, h, { label: b.id, angle, density: CONFIG.bookDensity, friction: CONFIG.bookFriction, frictionStatic: CONFIG.bookStaticFriction, frictionAir: CONFIG.bookAirFriction, restitution: 0, slop: .025 }) : { position, angle };
      items.push({ b, a, w, h, body }); if (engine) M.Composite.add(engine.world, body); x += w + gap;
      const k = document.createElement("button"); k.type = "button"; k.textContent = `${b.short} — ${b.author}`;
      k.addEventListener("focus", () => { focusedBook = b.id; drawShelf(); });
      k.addEventListener("blur", () => { focusedBook = null; drawShelf(); });
      k.addEventListener("click", () => openBook(b)); keys.append(k);
    });

    const hit = p => {
      if (engine) { const hits = M.Query.point(items.map(it => it.body), p); return items.find(it => it.body === hits[hits.length - 1]); }
      return [...items].reverse().find(it => { const dx = p.x - it.body.position.x, dy = p.y - it.body.position.y, a = it.body.angle || 0; return Math.abs(dx * Math.cos(a) + dy * Math.sin(a)) <= it.w / 2 && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) <= it.h / 2; });
    };
    const pt = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
    let down = null;
    canvas.addEventListener("pointerdown", e => { if (e.button !== 0) return; const p = pt(e), it = hit(p); down = it ? { id: e.pointerId, it, p, moved: false } : null; if (it) canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", e => { const p = pt(e); if (down && down.id === e.pointerId && Math.hypot(p.x - down.p.x, p.y - down.p.y) > 6) down.moved = true; canvas.style.cursor = down ? "grabbing" : hit(p) ? "grab" : "default"; });
    canvas.addEventListener("pointerup", e => { if (!down || down.id !== e.pointerId) return; const d = down; down = null; canvas.style.cursor = "grab"; if (!d.moved && hit(pt(e)) === d.it) setTimeout(() => { if (currentView === "shelf") openBook(d.it.b); }, 0); });
    canvas.addEventListener("pointercancel", () => { down = null; });

    if (engine) {
      const mouse = M.Mouse.create(canvas); M.Mouse.setScale(mouse, { x: W / canvas.clientWidth, y: H / canvas.clientHeight });
      const constraint = M.MouseConstraint.create(engine, { mouse, constraint: { stiffness: CONFIG.dragStiffness, damping: CONFIG.dragDamping, render: { visible: false } } });
      M.Composite.add(engine.world, constraint);
      ["wheel", "mousewheel", "DOMMouseScroll"].forEach(ev => canvas.removeEventListener(ev, mouse.mousewheel));
      const runner = M.Runner.create(); physics = { engine, runner, constraint, mouse }; M.Runner.run(runner, engine);
      const loop = () => { if (currentView !== "shelf" || !physics) return; drawShelf(); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    drawShelf();
  }
  function drawShelf() {
    if (!ctx) return;
    ctx.clearRect(0, 0, shelfW, shelfH);
    for (const { b, a, w, h, body } of items) {
      ctx.save(); ctx.translate(body.position.x, body.position.y); ctx.rotate(body.angle || 0);
      ctx.fillStyle = "#fbf8f4"; ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.strokeStyle = "#e4ded4"; ctx.lineWidth = 1; ctx.strokeRect(-w / 2 + .5, -h / 2 + .5, w - 1, h - 1);
      ctx.fillStyle = "#fffdf9"; ctx.fillRect(-w / 2 + 1, -h / 2 + 1, Math.min(2, w / 12), h - 2);
      const band = Math.max(16, h * .12), g = ctx.createLinearGradient(0, h / 2 - band, 0, h / 2);
      g.addColorStop(0, a.from); g.addColorStop(1, a.to); ctx.fillStyle = g; ctx.fillRect(-w / 2 + 1, h / 2 - band, w - 2, band - 1);
      ctx.fillStyle = "#141414"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      let yf = Math.min(12, w * .36); ctx.font = `400 ${yf}px ${SANS}`;
      const yl = ctx.measureText(b.year).width; if (yl > w - 5) { yf = Math.max(7, yf * (w - 5) / yl); ctx.font = `400 ${yf}px ${SANS}`; }
      ctx.fillText(b.year, 0, -h / 2 + 12);
      const start = -h / 2 + 24, end = h / 2 - band - 7, len = end - start;
      ctx.translate(0, (start + end) / 2); ctx.rotate(-Math.PI / 2);
      let fs = Math.min(44, w * .76); ctx.font = `500 ${fs}px ${SANS}`;
      const tw = ctx.measureText(b.short).width; if (tw > len) { fs *= len / tw; ctx.font = `500 ${Math.max(6, fs)}px ${SANS}`; }
      ctx.fillText(b.short, 0, 0, Math.max(1, len)); ctx.restore();
      if (b.main) drawSticker(b, w, h, band, body);
      if (focusedBook === b.id) { ctx.save(); ctx.translate(body.position.x, body.position.y); ctx.rotate(body.angle || 0); ctx.strokeStyle = "#ffc414"; ctx.lineWidth = 2; ctx.strokeRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4); ctx.restore(); }
    }
  }
  // Selo colado na quina entre a lombada e a capa: maior, cortado pela borda da lombada.
  function drawSticker(b, w, h, band, body) {
    let seed = 0; for (const c of b.id) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
    const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const side = rnd() < .5 ? -1 : 1, r = clamp(w * .62, 18, 40);
    const cx = side * (w / 2 + r * (.05 - rnd() * .55)), top = -h / 2 + r + 26, bottom = h / 2 - band - r * .4;
    const cy = top + (bottom - top) * (.25 + rnd() * .6), rot = (rnd() - .5) * .9;
    ctx.save(); ctx.translate(body.position.x, body.position.y); ctx.rotate(body.angle || 0);
    ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
    ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.fillStyle = "#ffc4e1"; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#141414"; ctx.lineWidth = Math.max(.7, r * .02); ctx.beginPath(); ctx.arc(0, 0, r * .57, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#141414"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const ring = "MAIA’S PICK · MAIA’S PICK · ", fs = r * .2, rr = r * .76;
    ctx.font = `500 ${fs}px ${SANS}`;
    [...ring].forEach((ch, i) => { const a = i / ring.length * Math.PI * 2; ctx.save(); ctx.rotate(a); ctx.fillText(ch, 0, -rr); ctx.restore(); });
    ctx.font = `italic 400 ${r * .78}px "Cormorant Garamond",Georgia,serif`; ctx.fillText("M", 0, r * .04);
    ctx.restore();
  }
  /* ---------- trilha de conexões ----------
     Força entre duas tags: para cada par de livros (um com cada tag), +1 se os livros são do mesmo
     corredor, +2 se são de corredores diferentes. Das 10 tags mais fortes, uma começa; cada passo
     escolhe, ao acaso entre as 5 mais fortes possíveis, uma conexão sempre mais fraca que a anterior,
     até 5 camadas. O nome (#7542) são as forças das linhas, de 1 a 9. */
  let pairScore = null, top10 = [], maxPair = 1;
  // duas trilhas: a da estante (sorteada entre as 10 tags mais fortes) e a do livro aberto (começa na tag
  // mais própria do livro: a que menos livros têm, mas que liga a pelo menos outro livro)
  const TRILHAS = {
    home: { box: "trilha", fig: "trilha-figura", view: "shelf", t: null, played: false },
    book: { box: "trilha-livro", fig: "trilha-livro-figura", view: "detail", t: null, played: false },
  };
  function buildTrailGraph() {
    const tags = allTags(), byTag = new Map(tags.map(t => [t, books.filter(b => b.tags.includes(t))]));
    pairScore = new Map(); const power = new Map(tags.map(t => [t, 0]));
    for (let i = 0; i < tags.length; i++) for (let j = i + 1; j < tags.length; j++) {
      let sc = 0; for (const a of byTag.get(tags[i])) for (const b of byTag.get(tags[j])) sc += a.category === b.category ? 1 : 2;
      pairScore.set(tags[i] + "|" + tags[j], sc); pairScore.set(tags[j] + "|" + tags[i], sc);
      power.set(tags[i], power.get(tags[i]) + sc); power.set(tags[j], power.get(tags[j]) + sc); maxPair = Math.max(maxPair, sc);
    }
    top10 = tags.sort((a, b) => power.get(b) - power.get(a)).slice(0, 10);
  }
  function makeTrail(start) {
    if (!pairScore) buildTrailGraph();
    const tags = allTags();
    for (let tries = 0; tries < 30; tries++) {
      const path = [start || top10[Math.floor(Math.random() * top10.length)]], lines = []; let prev = Infinity;
      while (path.length < 5) {
        const cur = path[path.length - 1];
        const cand = tags.filter(t => !path.includes(t)).map(t => [t, pairScore.get(cur + "|" + t)]).filter(([, v]) => v > 0 && v < prev).sort((a, b) => b[1] - a[1]).slice(0, 5);
        if (!cand.length) break;
        const [t, v] = cand[Math.floor(Math.random() * cand.length)]; path.push(t); lines.push(v); prev = v;
      }
      if (path.length >= 3 || tries === 29) return { path, lines, name: "#" + lines.map(v => Math.max(1, Math.ceil(9 * v / maxPair))).join("") };
    }
  }
  function newTrail(k = "home", start) { const T = TRILHAS[k]; T.t = makeTrail(start); T.played = false; }
  function bookStartTag(b) {
    const n = t => books.filter(x => x.tags.includes(t)).length;
    const ok = b.tags.filter(t => n(t) >= 2);
    return (ok.length ? ok : b.tags).slice().sort((x, y) => n(x) - n(y))[0];
  }
  function drawTrail(k = "home") {
    const TR = TRILHAS[k], trail = TR.t, box = $(TR.box); if (!trail || !box) return;
    const vertical = innerWidth <= 650, W = box.clientWidth - parseFloat(getComputedStyle(box).paddingLeft) * 2, n = trail.path.length;
    const Rmax = vertical ? W / 2 - 4 : Math.min(clamp(W * .25, 200, 340), (W - 100) / 2);
    const radii = trail.path.map((_, i) => Rmax * (.24 + .76 * (n > 1 ? i / (n - 1) : 1)));
    const ext = 70, len = 2 * Rmax + ext;                             // eixo: do conforto ao crescimento
    const Wd = vertical ? W : W, Hd = vertical ? len + 10 : 2 * Rmax + 8;
    const o = vertical ? { x: W / 2, y: 4 } : { x: Math.max(4, (W - len) / 2), y: Hd / 2 };
    const at = d => vertical ? [o.x, o.y + d] : [o.x + d, o.y];        // ponto no eixo, a d do ponto de tangência
    // Animação em sequência, camada por camada: tag → linha → círculo (cada um com seu atraso --t).
    const T = k => (k * 1.25).toFixed(2) + "s", TL = k => (k * 1.25 + .3).toFixed(2) + "s", TC = k => (k * 1.25 + .65).toFixed(2) + "s";
    let svg = `<svg viewBox="0 0 ${Wd} ${Hd}" height="${Hd}" aria-hidden="true">`;
    radii.slice().reverse().forEach((r, k) => { const i = n - 1 - k, [x, y] = at(r), a = .3 + .7 * (n > 1 ? i / (n - 1) : 1);
      // o traço começa no ponto onde a linha chega ao círculo
      svg += `<circle class="roda" pathLength="100" style="--t:${TC(i)}" transform="rotate(${vertical ? 90 : 0} ${x} ${y})" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="rgba(251,248,244,${a})" stroke-width="1.2"/>`; });
    radii.forEach((r, i) => { const [x1, y1] = at(i ? 2 * radii[i - 1] : radii[0]), [x2, y2] = at(2 * r);
      svg += `<line class="seg" pathLength="100" style="--t:${TL(i)};--d:.4s" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fbf8f4" stroke-width="1.2"/>`; });
    const [ex, ey] = at(2 * radii[n - 1]), [bx, by] = at(len), tf = TL(n);
    svg += `<line class="seg" pathLength="100" style="--t:${tf};--d:.4s" x1="${ex}" y1="${ey}" x2="${bx}" y2="${by}" stroke="#fbf8f4" stroke-width="1.2"/>`;
    svg += `<path class="pt" style="--t:${(n * 1.25 + .65).toFixed(2)}s" d="${vertical ? `M${bx - 5} ${by - 9}L${bx} ${by}L${bx + 5} ${by - 9}` : `M${bx - 9} ${by - 5}L${bx} ${by}L${bx - 9} ${by + 5}`}" fill="none" stroke="#fbf8f4" stroke-width="1.2"/>`;
    trail.lines.forEach((v, i) => { const [x, y] = at(2 * radii[i]), d = Math.max(1, Math.ceil(9 * v / maxPair));
      svg += `<g class="pt" style="--t:${T(i + 1)}"><circle cx="${x}" cy="${y}" r="2.6" fill="#f6b4d0"/><text x="${x + (vertical ? 10 : 5)}" y="${y + (vertical ? 4 : i % 2 ? -7 : 15)}" fill="#f6b4d0" font-family='"Courier Prime",monospace' font-size="11">${d}</text></g>`; });
    svg += "</svg>";
    const labels = trail.path.map((t, i) => { const d = i ? radii[i - 1] + radii[i] : radii[0], [x, y] = at(d);
      const band = i ? (radii[i] - radii[i - 1]) * 2 : radii[0] * 2;
      // no computador os nomes alternam acima e abaixo da seta, para caberem; no celular ficam sobre ela
      const pos = vertical ? "vertical" : i % 2 ? "abaixo" : "acima", top = vertical ? y : i % 2 ? y + 12 : y - 12;
      return `<button class="trilha-tag ${pos} tg" data-trail-tag="${esc(t)}" style="--t:${T(i)};left:${x}px;top:${top}px;max-width:${Math.max(110, band * (vertical ? 3.2 : 1.9))}px"><span class="mono">0${i + 1}</span>${esc(t)}</button>`; }).join("");
    box.innerHTML = `<div class="trilha-topo"><p class="trilha-nome">Connection<span class="mono">${trail.name}</span></p><button class="trilha-nova" data-trail-new="${k}">${ICON.again} Another connection</button></div>
<p class="trilha-explica">A tree path through the library: it starts at one tag and moves, circle by circle, to tags it meets in other books. Each pink number is the strength of that link (how many books carry both tags, counting double across different aisles); the path always moves toward weaker, less obvious links.</p><div class="trilha-figura${TR.played ? " pronta" : ""}" id="${TR.fig}">${svg}${labels}</div>`;
    if (!TR.played) playTrailIfVisible();
  }
  // toca a animação só quando a trilha entra na tela (uma vez por trilha sorteada)
  function playTrailIfVisible() {
    for (const TR of Object.values(TRILHAS)) {
      const f = $(TR.fig); if (!f || TR.played || currentView !== TR.view) continue;
      const r = f.getBoundingClientRect();
      const seen = (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / Math.max(1, Math.min(r.height, innerHeight));
      if (seen > .45) { TR.played = true; f.classList.add("ativa"); }
    }
  }
  const trailIO = new IntersectionObserver(() => playTrailIfVisible(), { threshold: [0, .2, .4, .5, .6, .8, 1] });
  /* ---------- fluxo do livro (Sankey) ----------
     Embaixo de cada livro: livro → as tags dele → os outros livros que dividem essas tags → as tags novas
     que esses livros abrem. Espessura = quantidade (cada tag em comum com um livro vale 1). Até 12 livros
     e 10 tags novas; o resto vira "+N". */
  function drawSankey(b) {
    const box = $("trilha-livro"); if (!box) return;
    const outros = books.filter(x => x !== b);
    const meus = b.tags;
    // livros ligados: quantas tags em comum
    let ligados = outros.map(x => ({ x, comuns: meus.filter(t => x.tags.includes(t)) })).filter(o => o.comuns.length)
      .sort((p, q) => q.comuns.length - p.comuns.length || p.x.title.localeCompare(q.x.title));
    const MAXL = 12, resto = ligados.slice(MAXL); ligados = ligados.slice(0, MAXL);
    // tags novas que os livros mostrados abrem
    const novas = new Map(); for (const o of ligados) for (const t of o.x.tags) if (!meus.includes(t)) novas.set(t, (novas.get(t) || 0) + 1);
    let colNovas = [...novas].sort((p, q) => q[1] - p[1] || p[0].localeCompare(q[0]));
    const MAXN = 10, restoN = colNovas.slice(MAXN); colNovas = colNovas.slice(0, MAXN);
    // nós e fluxos
    const N = [], L = [];
    const no = (col, id, label, kind, ref) => { const n = { col, id, label, kind, ref, inV: 0, outV: 0 }; N.push(n); return n; };
    const liga = (a, c, v) => { if (v > 0) { L.push({ a, c, v }); a.outV += v; c.inV += v; } };
    const nLivro = no(0, "livro", b.short, "self", b);
    const nTags = new Map(meus.map(t => [t, no(1, "t:" + t, t, "tag", t)]));
    const nLig = ligados.map(o => no(2, "b:" + o.x.id, o.x.short, "book", o.x));
    const nResto = resto.length ? no(2, "b:+", `+${resto.length} books`, "more") : null;
    for (const [i, o] of ligados.entries()) for (const t of o.comuns) liga(nTags.get(t), nLig[i], 1);
    if (nResto) for (const o of resto) for (const t of o.comuns) liga(nTags.get(t), nResto, 1);
    for (const t of meus) { const n = nTags.get(t); liga(nLivro, n, Math.max(n.outV, .6)); if (!n.outV) n.so = true; }
    const nNovas = new Map(colNovas.map(([t]) => [t, no(3, "n:" + t, t, "tag", t)]));
    const nRestoN = restoN.length ? no(3, "n:+", `+${restoN.length} tags`, "more") : null;
    for (const [i, o] of ligados.entries()) for (const t of o.x.tags) if (!meus.includes(t)) liga(nLig[i], nNovas.get(t) || nRestoN, 1);
    // layout
    const W = Math.max(720, box.clientWidth - parseFloat(getComputedStyle(box).paddingLeft) * 2);
    const cols = [0, 1, 2, 3].map(c => N.filter(n => n.col === c));
    const valor = n => Math.max(n.inV, n.outV, .6);
    // altura mínima por nó, para os nomes não se sobreporem; o fluxo ocupa só a parte proporcional do nó
    const GAP = 10, MINH = 26, maxV = Math.max(...cols.filter(c => c.length).map(c => c.reduce((s, n) => s + valor(n), 0)));
    const unit = clamp(520 / maxV, 6, 26), alt = n => Math.max(MINH, valor(n) * unit);
    const H = Math.max(...cols.map(c => c.reduce((s, n) => s + alt(n), 0) + GAP * Math.max(0, c.length - 1)));
    const BAR = 10, X = [0, .27, .55, .82].map(f => Math.round(f * (W - 190)));
    for (const [c, lista] of cols.entries()) {
      const tot = lista.reduce((s, n) => s + alt(n), 0) + GAP * Math.max(0, lista.length - 1);
      let y = (H - tot) / 2;
      for (const n of lista) { n.x = X[c]; n.y = y; n.h = alt(n); const f = valor(n) * unit; n.oy = y + (n.h - Math.min(f, n.h)) / 2; n.iy = n.oy; y += n.h + GAP; }
    }
    const cor = n => n.kind === "self" || n.kind === "tag" && n.col === 1 ? "#f6b4d0" : "#fbf8f4";
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Flow from ${esc(b.short)} through its tags to other books and new tags">`;
    // fluxos (ordem estável: de cima para baixo)
    L.sort((p, q) => p.a.y - q.a.y || p.c.y - q.c.y);
    for (const l of L) {
      const h = l.v * unit, x1 = l.a.x + BAR, x2 = l.c.x, y1 = l.a.oy, y2 = l.c.iy; l.a.oy += h; l.c.iy += h;
      const mx = (x1 + x2) / 2;
      const ids = `${l.a.id}|${l.c.id}`;
      svg += `<path class="fluxo" data-de="${esc(l.a.id)}" data-para="${esc(l.c.id)}" d="M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}L${x2} ${y2 + h}C${mx} ${y2 + h} ${mx} ${y1 + h} ${x1} ${y1 + h}Z" fill="${l.a.col === 0 ? "rgba(246,180,208,.35)" : "rgba(251,248,244,.16)"}"><title>${esc(l.a.label)} → ${esc(l.c.label)}</title></path>`;
    }
    for (const n of N) { const f = Math.max(3, Math.min(valor(n) * unit, n.h)), y = n.y + (n.h - f) / 2;
      svg += `<rect x="${n.x}" y="${y}" width="${BAR}" height="${f}" fill="${n.so ? "transparent" : cor(n)}" stroke="${cor(n)}" stroke-width="${n.so ? 1 : 0}"/>`; }
    svg += "</svg>";
    const labels = N.map(n => {
      const attrs = n.kind === "tag" ? `data-trail-tag="${esc(n.ref)}"` : n.kind === "book" ? `data-sk-book="${esc(n.ref.id)}"` : "";
      const tag = n.kind === "tag" || n.kind === "book" ? "button" : "span";
      const extra = n.so ? `<span class="mono">only here</span>` : n.kind === "tag" && n.col === 1 ? `<span class="mono">${n.outV} book${n.outV === 1 ? "" : "s"}</span>` : n.kind === "book" ? `<span class="mono">${esc(n.ref.author.split(",")[0])}</span>` : n.col === 3 && n.kind === "tag" ? `<span class="mono">${n.inV}</span>` : "";
      return `<${tag} class="sk-rot sk-c${n.col}${n.kind === "self" ? " sk-self" : ""}" ${attrs} style="left:${n.x + BAR + 8}px;top:${n.y + n.h / 2}px">${esc(n.label)}${extra}</${tag}>`;
    }).join("");
    box.innerHTML = `<div class="trilha-topo"><p class="trilha-nome">Connections<span class="mono">${esc(b.id)}</span></p></div>
<p class="trilha-explica">How this book branches out: from its own tags (pink) to the other books that share them, and on to the new tags those books open. The thicker the flow, the more books in common. Click a tag to search it, or a book to open it.</p>
<div class="sk-rolagem"><div class="sk-figura" style="width:${W}px;height:${H}px">${svg}${labels}</div></div>`;
  }

  /* ---------- oráculo: um livro por dia, como carta de tarô ----------
     Duas rodas de tags (cada tag na passagem do corredor onde mais aparece). Escolher uma tag deixa
     na outra roda só as que fazem par (estão juntas em algum livro). Com as duas escolhidas, os livros
     possíveis viram cartas na mesa; escolhe-se uma e revela. Uma leitura por dia (guardada no navegador). */
  const ORACLE_KEY = "ocp-oraculo";
  const oracle = { a: null, b: null, cards: [], picked: -1, off: { a: 0, b: 0 } };
  const today = () => new Date().toLocaleDateString("en-CA");
  const todaysDraw = () => { try { const d = JSON.parse(localStorage.getItem(ORACLE_KEY) || "null"); return d && d.date === today() ? books.find(b => b.id === d.id) || null : null; } catch { return null; } };
  const saveDraw = b => { try { localStorage.setItem(ORACLE_KEY, JSON.stringify({ date: today(), id: b.id })); } catch {} };
  const tagCount = t => books.filter(b => b.tags.includes(t)).length;
  function tagAisle(t) {
    const c = new Map(); for (const b of books) if (b.tags.includes(t)) c.set(b.category, (c.get(b.category) || 0) + 1);
    let best = null, n = -1; for (const a of AISLES) if ((c.get(a.name) || 0) > n) { n = c.get(a.name) || 0; best = a; }
    return n > 0 ? best : UNKNOWN;
  }
  const pairsOf = t => [...new Set(books.filter(b => b.tags.includes(t)).flatMap(b => b.tags))].filter(x => x !== t).sort((x, y) => x.localeCompare(y, "en"));
  function openOracle({ scroll = true } = {}) {
    show("oracle", scroll); updateHash("oracle");
    const done = todaysDraw();
    if (done) renderReading(done, false); else renderSelector();
  }
  function renderSelector() {
    $("oracle-view").innerHTML = `<div class="oraculo" id="oraculo">
<div class="roda-tags" id="roda-a"></div><div class="roda-tags" id="roda-b"></div>
<p class="w-cap" id="cap-a" aria-hidden="true"></p><p class="w-cap" id="cap-b" aria-hidden="true"></p>
<div class="mesa"><button class="action volta-mesa" data-back-shelf>${ICON.left} Bookshelf</button><span class="versal">Oracular book reading</span><h2>Choose <em>two threads.</em></h2>
<div class="par" id="par"></div><p class="or-dica" id="or-dica"></p>
<div class="cartas" id="cartas" role="group" aria-label="Cards on the table"></div>
<button class="revelar" id="revelar" data-reveal disabled>Reveal</button></div></div>`;
    oracle.cards = []; oracle.picked = -1;
    drawWheels(true); drawPair(); dealCards();
    wireWheel("a"); wireWheel("b");
  }
  // geometria das rodas: no computador, à esquerda e à direita; no celular, em cima e embaixo
  function wheelGeo(side) {
    const box = $("oraculo"), W = box.clientWidth, H = box.clientHeight, mobile = W <= 760;
    if (!mobile) { const R = Math.min(H * .62, W * .42), cy = H / 2;
      return side === "a" ? { cx: -R * .56, cy, R, dir: 0, sgn: 1, step: 7.2, win: 52, cls: "esq", mobile } : { cx: W + R * .56, cy, R, dir: 180, sgn: -1, step: 7.2, win: 52, cls: "dir", mobile }; }
    const R = W * .9;
    return side === "a" ? { cx: W / 2, cy: -R * .74, R, dir: 90, sgn: -1, step: 8.5, win: 44, cls: "cima", mobile } : { cx: W / 2, cy: H + R * .74, R, dir: -90, sgn: 1, step: 8.5, win: 44, cls: "baixo", mobile };
  }
  const wheelList = side => side === "a" ? (oracle.b ? pairsOf(oracle.b) : allTags()) : (oracle.a ? pairsOf(oracle.a) : allTags());
  function drawWheels(reset = false) {
    for (const side of ["a", "b"]) {
      const el = $("roda-" + side), list = wheelList(side), g = wheelGeo(side), sel = oracle[side], max = Math.max(...allTags().map(tagCount));
      if (reset || !el.childElementCount || el.dataset.key !== list.join("|")) {
        el.dataset.key = list.join("|"); el.className = "roda-tags " + g.cls;
        el.innerHTML = list.map((t, i) => { const a = tagAisle(t), sz = Math.round((g.mobile ? 22 : 16) + 22 * Math.sqrt(tagCount(t) / max));
          return `<button class="w-item" data-wheel="${side}" data-i="${i}" data-wtag="${esc(t)}" aria-pressed="${t === sel}" style="${colorStyle(a)};width:${sz}px;height:${sz}px"><i class="w-dot"></i><span class="w-lab">${esc(t)}</span></button>`; }).join("");
        const k = sel ? list.indexOf(sel) : -1; oracle.off[side] = k >= 0 ? k : (list.length - 1) / 2;
      } else { el.querySelectorAll(".w-item").forEach(b => b.setAttribute("aria-pressed", b.dataset.wtag === sel)); const k = sel ? list.indexOf(sel) : -1; if (k >= 0) oracle.off[side] = k; }
      placeWheel(side);
    }
  }
  function placeWheel(side) {
    const el = $("roda-" + side); if (!el) return; const g = wheelGeo(side), off = oracle.off[side];
    el.querySelectorAll(".w-item").forEach(b => {
      const k = Number(b.dataset.i) - off, ang = (g.dir + g.sgn * k * g.step) * Math.PI / 180, sz = b.offsetWidth;
      const x = g.cx + g.R * Math.cos(ang) - sz / 2, y = g.cy + g.R * Math.sin(ang) - sz / 2;
      b.style.transform = `translate(${x}px,${y}px)`; b.classList.toggle("longe", Math.abs(k * g.step) > g.win);
      b.style.opacity = Math.abs(k * g.step) > g.win * .7 ? Math.max(.15, 1 - (Math.abs(k * g.step) - g.win * .7) / (g.win * .3)) : "";
      b.tabIndex = Math.abs(k * g.step) > g.win ? -1 : 0;
    });
    // no celular os nomes não cabem no arco: mostra o nome da tag do centro (ou da escolhida)
    const cap = $("cap-" + side); if (!cap) return;
    if (!g.mobile) { cap.textContent = ""; return; }
    const list = [...el.querySelectorAll(".w-item")], mid = list[Math.round(clamp(off, 0, list.length - 1))];
    cap.textContent = oracle[side] || mid?.dataset.wtag || "";
    cap.style.top = side === "a" ? (g.cy + g.R + 34) + "px" : ""; cap.style.bottom = side === "b" ? (el.parentElement.clientHeight - (g.cy - g.R) + 34) + "px" : "";
  }
  function wireWheel(side) {
    const el = $("roda-" + side), zone = $("oraculo");
    const n = () => el.childElementCount, clampOff = v => clamp(v, 0, Math.max(0, n() - 1));
    // rolar (roda do mouse) sobre a metade da tela daquela roda
    zone.addEventListener("wheel", e => {
      const g = wheelGeo(side), r = zone.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const mine = g.mobile ? (side === "a" ? y < r.height * .3 : y > r.height * .7) : (side === "a" ? x < r.width * .3 : x > r.width * .7);
      if (!mine) return; e.preventDefault(); oracle.off[side] = clampOff(oracle.off[side] + (e.deltaY + e.deltaX) / 70); placeWheel(side);
      clearTimeout(settle[side]); settle[side] = setTimeout(() => selectCentered(side), 320);
    }, { passive: false });
    let drag = null;
    el.addEventListener("pointerdown", e => { const g = wheelGeo(side); drag = { x: e.clientX, y: e.clientY, off: oracle.off[side], g, moved: false, id: e.pointerId }; });
    addEventListener("pointermove", e => {
      if (!drag || e.pointerId !== drag.id) return; const d = drag.g.mobile ? e.clientX - drag.x : e.clientY - drag.y;   // deslocamento no sentido em que a lista cresce
      if (Math.abs(d) > 5 && !drag.moved) { drag.moved = true; el.classList.add("arrastando"); }
      if (drag.moved) { oracle.off[side] = clampOff(drag.off - d / (drag.g.R * drag.g.step * Math.PI / 180)); placeWheel(side); }
    });
    addEventListener("pointerup", () => { if (drag?.moved) { el.classList.remove("arrastando"); oracle.off[side] = Math.round(oracle.off[side]); placeWheel(side); blockClick = Date.now() + 250; selectCentered(side); } drag = null; });
    el.addEventListener("keydown", e => {
      const b = e.target.closest(".w-item"); if (!b) return; const i = Number(b.dataset.i), g = wheelGeo(side);
      const fwd = g.mobile ? ["ArrowRight"] : ["ArrowDown"], back = g.mobile ? ["ArrowLeft"] : ["ArrowUp"];
      const j = fwd.includes(e.key) ? i + 1 : back.includes(e.key) ? i - 1 : null; if (j === null || j < 0 || j >= n()) return;
      e.preventDefault(); oracle.off[side] = j; placeWheel(side); selectCentered(side); $("roda-" + side).querySelector(`[data-wtag="${CSS.escape(G_list(side)[j] || "")}"]`)?.focus({ preventScroll: true });
    });
  }
  let blockClick = 0;
  // A escolhida fica sempre no meio da roda: girar a roda escolhe a tag que para no meio;
  // clicar numa tag a traz para o meio; clicar de novo na escolhida desfaz.
  const settle = { a: 0, b: 0 };
  const G_list = side => [...$("roda-" + side).querySelectorAll(".w-item")].map(b => b.dataset.wtag);
  function selectCentered(side) {
    const list = G_list(side); if (!list.length) return;
    const i = clamp(Math.round(oracle.off[side]), 0, list.length - 1), t = list[i];
    oracle.off[side] = i; if (oracle[side] === t) { placeWheel(side); return; }
    oracle[side] = t; drawWheels(); drawPair(); dealCards();
  }
  function pickTag(side, t) {
    if (Date.now() < blockClick) return;
    if (oracle[side] === t) { oracle[side] = null; drawWheels(); drawPair(); dealCards(); return; }
    oracle.off[side] = G_list(side).indexOf(t); oracle[side] = t;
    drawWheels(); drawPair(); dealCards();
  }
  function drawPair() {
    const slot = t => t ? `<div class="par-slot" style="${colorStyle(tagAisle(t))}"><i></i><span>${esc(t)}</span></div>` : `<div class="par-slot vazio"><i></i><span>·</span></div>`;
    $("par").innerHTML = slot(oracle.a) + '<span class="par-x" aria-hidden="true">×</span>' + slot(oracle.b);
  }
  function dealCards() {
    const box = $("cartas"), dica = $("or-dica"); oracle.picked = -1; $("revelar").disabled = true; box.classList.remove("escolhida");
    if (!oracle.a || !oracle.b) { box.innerHTML = ""; oracle.cards = [];
      dica.textContent = !oracle.a && !oracle.b ? "Pick a tag on each side." : "Now pick its pair on the other side."; return; }
    oracle.cards = shuffle(books.filter(b => b.tags.includes(oracle.a) && b.tags.includes(oracle.b)));
    dica.textContent = `${oracle.cards.length} card${oracle.cards.length === 1 ? "" : "s"} on the table. Choose one.`;
    const back = '<span class="carta-verso"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M53 8L91 72H15Z"/><path d="M43 94L9 36H77Z"/></svg></span>';
    box.innerHTML = oracle.cards.map((b, i) => `<button class="carta" data-card="${i}" aria-pressed="false" aria-label="Card ${i + 1}" style="--r:${((Math.random() - .5) * 14).toFixed(1)}deg;--t:${(i * .07).toFixed(2)}s"><span class="carta-dentro">${back}</span></button>`).join("");
  }
  function pickCard(i) {
    oracle.picked = i; const box = $("cartas"); box.classList.add("escolhida");
    box.querySelectorAll(".carta").forEach(c => c.setAttribute("aria-pressed", Number(c.dataset.card) === i));
    $("revelar").disabled = false;
  }
  function reveal() {
    const b = oracle.cards[oracle.picked]; if (!b) return;
    saveDraw(b);
    const c = $("cartas").querySelector(`[data-card="${oracle.picked}"]`), inner = c.querySelector(".carta-dentro");
    inner.insertAdjacentHTML("beforeend", cardFace(b)); $("revelar").disabled = true;
    requestAnimationFrame(() => c.classList.add("vira"));
    setTimeout(() => renderReading(b, true), reduced.matches ? 50 : 1300);
  }
  // a tag mais específica (a que menos aparece em outros livros), sem repetir a primeira
  function specificTag(b) { const pool = b.tags.length > 1 ? b.tags.slice(1) : b.tags; return pool.slice().sort((x, y) => tagCount(x) - tagCount(y))[0]; }
  function cardFace(b) {
    const a = aisleOf(b), sp = specificTag(b);
    return `<span class="carta-face" style="${colorStyle(a)}"><span class="cf-topo"><span class="cf-tag">${esc(b.tags[0] || "")}</span></span>${netSVG(sp, a)}<span class="cf-base"><span class="cf-tag">${esc(sp)}</span></span></span>`;
  }
  // a rede da tag: ela no centro; as que dividem livro com ela num anel próximo; as do mesmo corredor mais longe. Só pontos.
  function netSVG(t, a) {
    const near = pairsOf(t), cats = new Set(books.filter(b => b.tags.includes(t)).map(b => b.category));
    const far = [...new Set(books.filter(b => cats.has(b.category)).flatMap(b => b.tags))].filter(x => x !== t && !near.includes(x));
    const max = Math.max(...allTags().map(tagCount)), rnd = (() => { let s = 0; for (const c of t) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; })();
    const g = `g${Math.abs([...t].reduce((h, c) => h * 31 + c.charCodeAt(0) | 0, 7))}`;
    let dots = `<circle cx="50" cy="50" r="${(3 + 4 * Math.sqrt(tagCount(t) / max)).toFixed(2)}" fill="${a.from}"/>`;
    const ring = (list, r0, r1) => list.forEach((x, i) => { const ang = (i / list.length) * Math.PI * 2 + rnd() * .5, r = r0 + rnd() * (r1 - r0);
      const px = 50 + r * Math.cos(ang), py = 50 + r * Math.sin(ang) * 1.18, rr = (1 + 2.6 * Math.sqrt(tagCount(x) / max)).toFixed(2);
      dots += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="${rr}" fill="url(#${g})" opacity="${(r0 < 20 ? .95 : .55).toFixed(2)}"/>`; });
    ring(near, 13, 24); ring(far, 30, 44);
    return `<svg class="cf-rede" viewBox="0 -8 100 116" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><radialGradient id="${g}" cx="50" cy="50" r="52" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${a.from}"/><stop offset="1" stop-color="${a.to}"/></radialGradient></defs>${dots}</svg>`;
  }
  function renderReading(b, fresh) {
    const a = aisleOf(b), raw = b.when || b.what, when = raw.charAt(0).toUpperCase() + raw.slice(1), m = /[.!?](?=\s|$)/.exec(when);
    const first = m ? when.slice(0, m.index + 1) : when, rest = m ? when.slice(m.index + 1) : "";
    const facts = [["Title", b.title], ["Author", b.author], ["Year", b.year], ["Publisher", b.publisher]].filter(([, v]) => v);
    $("oracle-view").innerHTML = `<div class="or-leitura" style="--de:${a.from};--para:${a.to}">
<button class="action oraculo-volta" data-back-shelf>${ICON.left} Bookshelf</button>
<div class="or-carta">${cardFace(b)}</div>
<div class="or-texto"><p class="or-dia">${fresh ? "Your card for today" : "Your card for today. Come back tomorrow for a new reading."}</p>
<h2>A book <em>for you</em></h2>
<p class="or-msg"><span class="brilho">${esc(first)}</span>${esc(rest)}</p>
<dl class="or-dados">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
<div class="or-acoes"><button class="action" data-share>Share the oracle</button><button class="action" data-oracle-book="${esc(b.id)}">Open in the library</button><span class="mono" id="or-aviso" aria-live="polite">One card a day.</span></div></div></div>`;
  }
  async function shareOracle() {
    const url = location.origin + location.pathname + "#oracle", data = { title: "Oracular book reading", text: "Draw your book of the day.", url };
    try { if (navigator.share) { await navigator.share(data); return; } await navigator.clipboard.writeText(url); $("or-aviso").textContent = "Link copied."; }
    catch { $("or-aviso").textContent = url; }
  }

  function goShelf({ resample = true, scroll = true } = {}) {
    const wasShelf = currentView === "shelf" && !$("shelf-view").hidden;
    show("shelf", scroll);
    if (!wasShelf) { const t = $("shelf-title"); t.classList.remove("entra"); void t.offsetWidth; t.classList.add("entra"); }
    renderAisles(); makeShelf(resample);
    if (!wasShelf) { newTrail(); drawTrail(); }   // depois da estante montada, para saber se a trilha já está na tela
    updateHash(selectedAisles.size ? "aisles=" + [...selectedAisles].map(encodeURIComponent).join(",") : "");
  }
  function setAisle(name, exclusive = false) {
    if (exclusive) selectedAisles = new Set([name]);
    else if (selectedAisles.has(name)) selectedAisles.delete(name); else selectedAisles.add(name);
    goShelf({ scroll: exclusive });
  }

  /* ---------- livro ---------- */
  function coverHTML(b) {
    const a = aisleOf(b), ratio = clamp(b.dimensions.width / b.dimensions.height, .5, .9);
    return `<div class="cover" style="${colorStyle(a)};--ratio:${ratio}">
<div class="cover-head"><div class="cover-meta"><span>${esc(b.year)}</span><span>${esc(b.publisher)}</span></div>
<div><h2 class="cover-title${b.short.length > 38 ? " long" : ""}">${esc(b.short)}</h2>${b.author ? `<p class="cover-author">${esc(b.author)}</p>` : ""}${b.subtitle ? `<p class="cover-sub">${esc(b.subtitle)}</p>` : ""}</div></div>
<div class="cover-gradient" aria-hidden="true"></div>
<div class="cover-end">${b.language ? `<span>${esc(b.language)}</span>` : ""}${b.translator ? `<span>Translator / ${esc(b.translator)}</span>` : ""}</div>
${b.main ? `<button class="pick" data-pick-open aria-label="Maia’s Pick: see all picks">${pickSeal("seal-cover")}</button>` : ""}</div>`;
  }
  const firstSentence = s => { const m = /[.!?](?=\s|$)/.exec(s); return m ? `<strong>${esc(s.slice(0, m.index + 1))}</strong>${esc(s.slice(m.index + 1))}` : esc(s); };
  function openBook(b, { scroll = true, from = currentView } = {}) {
    if (!b) return;
    const old = currentBook; if (from !== "detail") previousView = from; currentBook = b;
    const a = aisleOf(b);
    const list = previousView === "search" ? searchResults() : filteredBooks().slice().sort(byAisleTitle);
    const i = list.indexOf(b), oi = list.indexOf(old);
    const slide = from === "detail" && oi >= 0 && i !== oi ? (i > oi ? "slide-next" : "slide-prev") : "";
    const facts = [["Additional texts", b.extra], ["Cover & illustrations", b.art], ["Pages", b.hasPages ? b.pages : ""], ["ISBN / ISSN", b.isbn]].filter(([, v]) => v);
    $("detail-view").innerHTML = `<div class="detail-nav"><button class="action" data-back>${ICON.left} ${previousView === "search" ? "Search" : "Bookshelf"}</button>
<div class="pair"><button class="action" data-neighbor="${esc(list[i - 1]?.id || "")}" ${i <= 0 ? "disabled" : ""} aria-label="Previous book">${ICON.left}</button><button class="action" data-neighbor="${esc(list[i + 1]?.id || "")}" ${i < 0 || i === list.length - 1 ? "disabled" : ""} aria-label="Next book">${ICON.right}</button></div></div>
<div class="detail-layout ${slide}">
<div class="cover-side" style="${colorStyle(a)}">${coverHTML(b)}
<div class="cover-edge"><span class="versal">Library aisle</span><button class="aisle-tag" data-book-aisle="${esc(b.category)}"><span>${esc(b.category || "Unclassified")}</span>${ICON.out}</button></div></div>
<div class="reading">
<article class="folder" style="--tab:var(--ouro)"><div class="folder-tab">01 / THE BOOK</div><div class="folder-body"><h2>the book</h2><p lang="en">${firstSentence(b.what || "—")}</p></div></article>
${b.when ? `<article class="folder" style="--tab:var(--rosa)"><div class="folder-tab">02 / READ IT WHEN</div><div class="folder-body"><h2>read it when</h2><p lang="en">${esc(b.when)}</p></div></article>` : ""}
<div><div class="section-label"><span class="versal">03 / Tags</span></div><div class="marquee" tabindex="0" aria-label="Book tags; drag to browse"><div class="marquee-track"></div></div></div>
<div class="facts">${facts.map(([k, v]) => `<div class="fact"><span class="versal">${esc(k)}</span><span>${esc(v)}</span></div>`).join("")}</div>
<div class="leitura" id="leitura" hidden></div>
</div></div>
<div class="trilha trilha-livro" id="trilha-livro" aria-label="Connections from this book's tags"></div>`;
    show("detail", scroll); initMarquee($("detail-view").querySelector(".marquee"), b.tags); drawLeitura(b);
    if (b.tags.length) drawSankey(b);
    updateHash(encodeURIComponent(b.id)); announce(`${b.title}, ${b.author}`);
  }
  function initMarquee(el, tags) {
    const track = el.querySelector(".marquee-track");
    if (!tags.length) { track.textContent = "—"; return; }
    track.innerHTML = `<div class="marquee-group">${tags.map(t => `<button class="tag-btn" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div>`;
    const group = track.firstElementChild; let base = group.getBoundingClientRect().width;
    const copies = Math.max(2, Math.ceil(el.clientWidth / Math.max(1, base)) + 2);
    for (let i = 1; i < copies; i++) { const c = group.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.querySelectorAll("button").forEach(x => x.tabIndex = -1); track.append(c); }
    let pos = 0, v = 0, frame = 0, prev = 0, p = null, visible = true, hover = false, focus = false, blocked = 0;
    const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; }); io.observe(el);
    const render = () => { base = group.getBoundingClientRect().width || base; if (base) pos = ((pos % base) + base) % base; track.style.transform = `translateX(${-pos}px)`; };
    const run = t => {
      const dt = prev ? Math.min(.05, (t - prev) / 1000) : 0; prev = t;
      if (!p && visible && !focus) { if (!reduced.matches && !hover) pos += CONFIG.marqueeSpeed * dt; if (Math.abs(v) > 1) { pos += v * dt; v *= Math.pow(.12, dt); } }
      render(); frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    const handlers = {
      pointerdown: e => { if (e.button !== 0) return; p = { id: e.pointerId, start: e.clientX, last: e.clientX, t: performance.now(), moved: false }; v = 0; },
      pointermove: e => {
        if (!p || p.id !== e.pointerId) return; const t = performance.now(), dx = e.clientX - p.last;
        if (!p.moved && Math.abs(e.clientX - p.start) > 5) { p.moved = true; el.setPointerCapture(e.pointerId); }
        if (p.moved) { pos -= dx; v = clamp(-dx / Math.max(8, t - p.t) * 1000, -1200, 1200); render(); e.preventDefault(); }
        p.last = e.clientX; p.t = t;
      },
      pointerup: () => { if (p?.moved) blocked = Date.now() + 300; p = null; },
      pointercancel: () => { p = null; v = 0; },
      click: e => { const btn = e.target.closest("[data-tag]"); if (btn && Date.now() < blocked) e.stopPropagation(); },
      wheel: e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); pos += e.deltaX; render(); } },
      keydown: e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); pos += e.key === "ArrowLeft" ? -65 : 65; render(); } },
      mouseenter: () => { hover = true; }, mouseleave: () => { hover = false; },
      focusin: e => { focus = true; const btn = e.target.closest("button"); if (btn) { const r = btn.getBoundingClientRect(), a = el.getBoundingClientRect(); if (r.left < a.left || r.right > a.right) { pos += r.left - a.left - 8; render(); } } },
      focusout: e => { if (!el.contains(e.relatedTarget)) focus = false; },
    };
    for (const [ev, fn] of Object.entries(handlers)) el.addEventListener(ev, fn, { passive: ev !== "wheel" && ev !== "pointermove", capture: ev === "click" });
    marqueeCleanup = () => { cancelAnimationFrame(frame); io.disconnect(); for (const [ev, fn] of Object.entries(handlers)) el.removeEventListener(ev, fn, { capture: ev === "click" }); };
  }

  /* ---------- busca ---------- */
  const allTags = () => [...new Set(books.flatMap(b => b.tags))].sort((a, b) => a.localeCompare(b, "en"));
  // Filtros da busca: texto (título, autor, tag), Maia's Pick e tags (sempre todas as escolhidas).
  // Se o texto não encontra nenhum livro, procura palavras inteiras na descrição.
  const queryWords = () => fold(search.q.trim()).split(/\s+/).filter(Boolean);
  const passFilters = b => (!search.pick || b.main) && [...search.tags].every(t => b.tags.includes(t));
  function searchState() {
    const w = queryWords();
    const main = books.filter(b => passFilters(b) && w.every(x => b.haystack.includes(x)));
    if (main.length || !w.length) return { list: main.sort(byAisleTitle), inDescription: false };
    const desc = books.filter(b => passFilters(b) && w.every(x => b.words.has(x)));
    return { list: desc.sort(byAisleTitle), inDescription: desc.length > 0 };
  }
  const searchResults = () => searchState().list;
  function searchHash() {
    const p = new URLSearchParams();
    if (search.q.trim()) p.set("q", search.q.trim());
    if (search.tags.size) p.set("tags", [...search.tags].join(","));
    if (search.pick) p.set("pick", "1");
    const s = p.toString(); return "search" + (s ? "?" + s : "");
  }
  function openSearch({ tag = null, pick = false, keep = false, scroll = true } = {}) {
    if (!keep) { search.q = ""; search.tags = new Set(tag ? [tag] : []); search.pick = pick; }
    show("search", scroll);
    $("search-view").innerHTML = `<div class="search-head"><button class="action" data-back-shelf>${ICON.left} Bookshelf</button>
<h2>Search <em>the library.</em></h2>
<label class="search-box"><span class="versal">Title, author or tag (or a word from the description)</span><input class="search-input" id="q" type="search" placeholder="Le Guin, hope, Krenak…" autocomplete="off" spellcheck="false"></label></div>
<div class="filters"><div class="section-label"><span class="versal">Selections and tags</span>
<span class="match-control"><button data-clear>Clear</button></span></div>
<div class="tag-options" id="tag-options" role="group" aria-label="Selections and tags" tabindex="0"></div></div>
<div class="results" id="results"><div class="section-label"><span class="versal" id="found-label">Books found</span><span class="mono" id="count"></span></div><div id="result-list"></div></div>`;
    const input = $("q"); input.value = search.q;
    input.addEventListener("input", () => { search.q = input.value; refreshSearch(); });
    $("tag-options").addEventListener("keydown", e => { if (e.target === e.currentTarget && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); e.currentTarget.scrollBy({ left: (e.key === "ArrowLeft" ? -1 : 1) * 240, behavior: reduced.matches ? "auto" : "smooth" }); } });
    refreshSearch();
  }
  function refreshSearch() { const st = searchState(); renderOptions(st); renderResults(st); }
  // Só aparecem as tags que ainda fazem par com o que está escolhido (tags dos livros encontrados),
  // ordenadas por quantos livros sobrariam. O Maia's Pick nunca some.
  function renderOptions(state = searchState()) {
    const q = fold(search.q.trim()), hit = t => !!q && fold(t).includes(q);
    const filtering = search.tags.size || search.pick || q;
    const pool = filtering ? state.list : books;
    const count = t => pool.filter(b => b.tags.includes(t)).length;
    const tags = allTags().filter(t => search.tags.has(t) || count(t) > 0)
      .sort((a, b) => Number(search.tags.has(b)) - Number(search.tags.has(a)) || Number(hit(b)) - Number(hit(a)) || count(b) - count(a) || a.localeCompare(b, "en"));
    const picks = pool.filter(b => b.main).length;
    $("tag-options").innerHTML = `<button class="pick-choice" data-pick aria-pressed="${search.pick}">${pen()}${pickSeal("seal-chip")}<span class="label">Maia’s Pick<span class="mono">${picks} book${picks === 1 ? "" : "s"}</span></span></button>`
      + tags.map(t => `<button class="tag-choice${hit(t) ? " hit" : ""}" data-search-tag="${esc(t)}" aria-pressed="${search.tags.has(t)}">${pen()}<span>${esc(t)}</span><span class="mono">${count(t)}</span></button>`).join("");
  }
  function renderResults(state = searchState()) {
    const result = state.list;
    const row = b => `<button class="result-row" data-result="${esc(b.id)}"><span class="mini" aria-hidden="true" style="${colorStyle(aisleOf(b))}"><span class="mini-title">${esc(b.short)}</span><span class="mini-gradient"></span><span class="mini-end"></span></span><span class="result-title">${esc(b.title)}${b.main ? '<span class="dot" title="Maia’s Pick"></span><span class="sr-only"> (Maia’s Pick)</span>' : ""}</span><span class="result-author">${esc(b.author)}</span><span class="result-year mono">${esc(b.year)}</span><span class="result-arrow">${ICON.out}</span></button>`;
    $("result-list").innerHTML = result.length ? [...AISLES, UNKNOWN].map(a => {
      const group = result.filter(b => aisleOf(b) === a);
      return group.length ? `<section class="result-group" style="${colorStyle(a)}"><h3 class="result-aisle"><i class="swatch"></i>${esc(a.name)}</h3>${group.map(row).join("")}</section>` : "";
    }).join("") : '<p class="result-empty">No books match this search.</p>';
    // resultado vindo da descrição: o rótulo muda e o fundo fica mais cinza
    $("results").classList.toggle("from-desc", state.inDescription);
    $("found-label").textContent = state.inDescription ? "Found in the description" : "Books found";
    $("count").textContent = `${result.length} / ${books.length}`;
    announce(`${result.length} books found`);
    updateHash(searchHash());
  }

  /* ---------- status de leitura (privado: só aparece com a chave de edição neste navegador) ---------- */
  const LEITURA = {
    "nao-lido": { label: "não lido", en: "unread", icon: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/></svg>' },
    "para-ler": { label: "para ler", en: "to read", icon: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2h7v12L8 11l-3.5 3Z"/></svg>' },
    "em-leitura": { label: "em leitura", en: "reading", icon: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 4.5C6.5 3.3 4.2 3 2 3.3v9c2.2-.3 4.5 0 6 1.2 1.5-1.2 3.8-1.5 6-1.2v-9c-2.2-.3-4.5 0-6 1.2Zm0 0v9"/></svg>' },
    "lido": { label: "lido", en: "read", icon: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path d="m5.6 8.2 1.7 1.7 3.2-3.5"/></svg>' },
  };
  const ORDEM_LEITURA = ["nao-lido", "para-ler", "em-leitura", "lido"];   // ordem das opções no menu
  let leituras = null, chaveLeitura = "";
  try { chaveLeitura = localStorage.getItem("gira-biblioteca-chave") || localStorage.getItem("gira-slides-chave") || ""; } catch {}
  if (chaveLeitura && chaveLeitura !== "-") {
    fetch("/api/biblioteca/leitura", { headers: { Authorization: "Bearer " + chaveLeitura }, cache: "no-store" })
      .then(r => r.ok ? r.json() : null).then(d => { if (d && d.livros) { leituras = d.livros; if (currentView === "detail" && currentBook) drawLeitura(currentBook); } }).catch(() => {});
  }
  // modo: "" (só o status) | "menu" (as 4 opções) | "ano" (pede o ano do lido)
  function drawLeitura(b, modo = "") {
    const box = $("leitura"); if (!box) return;
    if (!leituras) { box.hidden = true; return; }
    const l = leituras[b.id] || { status: "nao-lido", ano: null }, info = LEITURA[l.status] || LEITURA["nao-lido"];
    const rot = (st, ano) => `${esc(LEITURA[st].label)}${st === "lido" && ano ? " em " + esc(ano) : ""} <span class="leitura-en" lang="en">· ${esc(LEITURA[st].en)}${st === "lido" && ano ? " in " + esc(ano) : ""}</span>`;
    const hoje = new Date().getFullYear();
    box.hidden = false;
    box.innerHTML = `<span class="versal">Leitura · Reading <span class="leitura-so">só você vê · only you</span></span>
<button class="leitura-btn st-${l.status}" data-leitura-abrir aria-expanded="${modo ? "true" : "false"}" title="Trocar · Change">${info.icon}<span>${rot(l.status, l.ano)}</span></button>
${modo === "menu" ? `<span class="leitura-menu" role="group" aria-label="Status de leitura · Reading status">${ORDEM_LEITURA.map(st => `<button class="leitura-op st-${st}${st === l.status ? " atual" : ""}" data-leitura-escolha="${st}">${LEITURA[st].icon}<span>${rot(st)}</span></button>`).join("")}<button class="leitura-op" data-leitura-cancelar>Cancelar · Cancel</button></span>` : ""}
${modo === "ano" ? `<span class="leitura-ano"><label>Lido em · Read in <input type="number" id="leitura-ano" min="1900" max="${hoje + 1}" value="${l.status === "lido" && l.ano ? l.ano : hoje}"></label><button data-leitura-ano>Salvar · Save</button><button data-leitura-sem-ano>Sem ano · No year</button><button data-leitura-abrir>Voltar · Back</button></span>` : ""}`;
    if (modo === "apagar") box.insertAdjacentHTML("beforeend", `<span class="leitura-apagar">Apagar <b>${esc(b.id)} · ${esc(b.short)}</b> da biblioteca? Não dá para desfazer. · Delete this book? This cannot be undone. <button data-livro-apagar-sim>Apagar · Delete</button><button data-leitura-cancelar>Cancelar · Cancel</button></span>`);
    else if (!modo) box.insertAdjacentHTML("beforeend", `<button class="leitura-op apagar-btn" data-livro-apagar>Apagar livro · Delete book</button>`);
    if (modo === "ano") { const i = $("leitura-ano"); i.focus(); i.select(); i.addEventListener("keydown", e => { if (e.key === "Enter") box.querySelector("[data-leitura-ano]").click(); if (e.key === "Escape") drawLeitura(b); }); }
    if (modo === "menu") box.querySelector(".leitura-op.atual")?.focus();
  }
  async function salvarLeitura(b, status, ano = null) {
    const antes = leituras[b.id]; leituras[b.id] = { status, ano }; drawLeitura(b);
    try {
      const r = await fetch("/api/biblioteca/leitura", { method: "POST", headers: { Authorization: "Bearer " + chaveLeitura, "content-type": "application/json" }, body: JSON.stringify({ id: b.id, status, ano }) });
      if (!r.ok) throw Error((await r.json().catch(() => ({}))).erro || "HTTP " + r.status);
    } catch (err) { console.warn("leitura:", err); leituras[b.id] = antes; drawLeitura(b); announce("Could not save the reading status"); }
  }

  /* ---------- cliques ---------- */
  root.addEventListener("click", e => {
    const el = e.target.closest("button"); if (!el) return; const d = el.dataset;
    if (el.hasAttribute("data-leitura-abrir") && currentBook && leituras) { drawLeitura(currentBook, el.getAttribute("aria-expanded") === "true" ? "" : "menu"); return; }
    if (d.leituraEscolha && currentBook && leituras) { if (d.leituraEscolha === "lido") drawLeitura(currentBook, "ano"); else salvarLeitura(currentBook, d.leituraEscolha); return; }
    if (el.hasAttribute("data-livro-apagar") && currentBook) { drawLeitura(currentBook, "apagar"); return; }
    if (el.hasAttribute("data-livro-apagar-sim") && currentBook) {
      const b = currentBook; el.disabled = true;
      fetch("/api/biblioteca/apagar", { method: "POST", headers: { Authorization: "Bearer " + chaveLeitura, "content-type": "application/json" }, body: JSON.stringify({ id: b.id }) })
        .then(async r => { if (!r.ok) throw Error((await r.json().catch(() => ({}))).erro || "HTTP " + r.status); location.hash = ""; location.reload(); })
        .catch(err => { console.warn("apagar:", err); el.disabled = false; announce("Could not delete the book"); const box = $("leitura"); box.insertAdjacentHTML("beforeend", `<span class="leitura-apagar">Não consegui apagar: ${esc(err.message)}</span>`); });
      return;
    }
    if (el.hasAttribute("data-leitura-ano")) { const v = parseInt($("leitura-ano").value, 10); if (v >= 1900 && v <= new Date().getFullYear() + 1) salvarLeitura(currentBook, "lido", v); return; }
    if (el.hasAttribute("data-leitura-sem-ano")) { salvarLeitura(currentBook, "lido", null); return; }
    if (el.hasAttribute("data-leitura-cancelar")) { drawLeitura(currentBook); return; }
    if (el.hasAttribute("data-open-search")) openSearch();
    else if (d.aisle) { setAisle(d.aisle); $("aisle-grid").querySelector(`[data-aisle="${CSS.escape(d.aisle)}"]`)?.focus({ preventScroll: true }); }
    else if (d.bookAisle !== undefined) setAisle(d.bookAisle, true);
    else if (el.hasAttribute("data-back")) previousView === "search" ? openSearch({ keep: true }) : goShelf({ resample: false });
    else if (el.hasAttribute("data-back-shelf")) goShelf({ resample: false });
    else if (d.skBook) openBook(books.find(b => b.id === d.skBook), { from: "detail" });
    else if (d.neighbor) openBook(books.find(b => b.id === d.neighbor), { from: "detail", scroll: false });
    else if (d.result) openBook(books.find(b => b.id === d.result), { from: "search" });
    else if (d.tag) openSearch({ tag: d.tag });
    else if (el.hasAttribute("data-pick-open")) openSearch({ pick: true });
    else if (el.hasAttribute("data-pick")) { search.pick = !search.pick; refreshSearch(); }
    else if (d.searchTag) { const t = d.searchTag; search.tags.has(t) ? search.tags.delete(t) : search.tags.add(t); refreshSearch(); $("tag-options").scrollTo({ left: 0 }); }
    else if (el.hasAttribute("data-clear")) { search.q = ""; search.tags.clear(); search.pick = false; $("q").value = ""; refreshSearch(); }
    else if (d.trailTag) openSearch({ tag: d.trailTag });
    else if (el.hasAttribute("data-trail-new")) { const k = el.dataset.trailNew || "home"; newTrail(k, k === "book" && currentBook ? bookStartTag(currentBook) : undefined); drawTrail(k); }
    else if (el.hasAttribute("data-open-oracle")) openOracle();
    else if (d.wtag !== undefined && d.wheel) pickTag(d.wheel, d.wtag);
    else if (d.card !== undefined) pickCard(Number(d.card));
    else if (el.hasAttribute("data-reveal")) reveal();
    else if (el.hasAttribute("data-share")) shareOracle();
    else if (d.oracleBook) openBook(books.find(b => b.id === d.oracleBook), { from: "shelf" });
    else if (el.hasAttribute("data-retry")) init();
  });

  /* ---------- endereço, tamanho, início ---------- */
  function readHash() {
    const h = location.hash.slice(1);
    if (h === "oracle") { openOracle({ scroll: false }); return; }
    if (h.startsWith("search")) {
      const p = new URLSearchParams(h.slice(7)), tags = allTags();
      search.q = p.get("q") || ""; search.tags = new Set((p.get("tags") || "").split(",").filter(t => tags.includes(t)));
      search.pick = p.get("pick") === "1";
      openSearch({ keep: true, scroll: false });
    } else if (h.startsWith("aisles=")) {
      selectedAisles = new Set(h.slice(7).split(",").map(decodeURIComponent).filter(x => AISLES.some(a => a.name === x)));
      goShelf({ scroll: false });
    } else {
      const b = books.find(x => x.id === decodeURIComponent(h));
      goShelf({ scroll: false });
      if (b) openBook(b, { scroll: false, from: "shelf" });
    }
  }
  const onHash = () => { if (books.length) readHash(); };
  const ro = new ResizeObserver(() => {
    if (currentView === "shelf" && books.length && Math.abs(scroller.clientWidth - lastWidth) > 25) { makeShelf(false); drawTrail(); }
    if (currentView === "detail" && currentBook) drawSankey(currentBook);
    if (currentView === "oracle" && $("oraculo")) { const c = $("oraculo").className; $("roda-a").className = "roda-tags " + wheelGeo("a").cls; $("roda-b").className = "roda-tags " + wheelGeo("b").cls; placeWheel("a"); placeWheel("b"); }
  });

  async function init() {
    $("loading").hidden = false; $("loading").innerHTML = "<p>[ loading ]</p>";
    const url = host.getAttribute("csv") || CONFIG.csv;
    try {
      const [text, M] = await Promise.all([
        lerTabela(url),
        loadMatter(),
      ]);
      Matter = M;
      books = parseCSV(text).map(normalize);
      if (!books.length) throw Error("Empty CSV");
    } catch (err) {
      console.warn("biblioteca:", err);
      $("loading").innerHTML = '<p>[ the library could not be loaded ]</p><button class="action" data-retry>Try again</button>';
      return;
    }
    await document.fonts?.load(`500 20px ${SANS}`).catch(() => {});
    $("loading").hidden = true;
    $("shelf-count").textContent = `+100 books / ${books.length} registered`;
    readHash(); ro.observe(host); trailIO.observe($("trilha"));
  }
  addEventListener("hashchange", onHash);
  init();
  return () => { removeEventListener("hashchange", onHash); ro.disconnect(); trailIO.disconnect(); stopPhysics(); if (marqueeCleanup) marqueeCleanup(); };
}

class OcpLivros extends HTMLElement {
  connectedCallback() { if (!this._destroy) this._destroy = mount(this); }
  disconnectedCallback() { if (this._destroy) { this._destroy(); this._destroy = null; } }
}
if (!customElements.get("ocp-livros")) customElements.define("ocp-livros", OcpLivros);
})();
