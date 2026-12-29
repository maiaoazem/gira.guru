/* =====================================================================
   Mapa de relações · Biblioteca · Outra Coisa é Possível
   "Um mapa vivo de como pensamos." Arquivo único: estilo e comportamento.

   Uso em qualquer página da gira.:

     <ocp-mapa></ocp-mapa>
     <script src="/lab/biblioteca/mapa.js?v=4" defer></script>

   Atributos de <ocp-mapa>:
     csv="/lab/biblioteca/books.csv"   a tabela de livros (padrão: books.csv ao lado deste arquivo)

   Como o mapa se forma (lê só as colunas Tags e Category do books.csv):
     · cada tag é um ponto numa esfera; o tamanho vem de quantos livros a citam;
     · relações: duas tags se ligam quando estão no mesmo livro (fio forte) e também quando
       estão em livros diferentes do mesmo corredor (fio leve);
     · os corredores não aparecem: dão a COR do fio (lista CORREDORES). Uma relação que passa
       por vários corredores ganha um fio de vários tons;
     · os corredores também são forças invisíveis que puxam as tags e derivam devagar,
       por isso o mapa nunca para de se rearranjar.

   Vida: um caminhante começa numa tag ao acaso, acende, escolhe ao acaso uma das conexões
   (as mais fortes têm mais chance) e segue andando para sempre, deixando um rastro.

   Interação: arrastar gira · passar o mouse acende as conexões · clicar fixa uma tag e mostra
   as conexões prioritárias (clicáveis) · Esc ou o × soltam · Tab percorre as tags.
   O módulo é isolado (Shadow DOM). As fontes vêm da pasta fonts/ ao lado deste arquivo.
   Ao atualizar este arquivo, troque o número de ?v= nas páginas que o chamam.
   ===================================================================== */
(() => {
const SCRIPT = document.currentScript;
const BASE = SCRIPT && SCRIPT.src ? new URL(".", SCRIPT.src).href : "/lab/biblioteca/";

if (!document.getElementById("ocp-mapa-fontes")) {
  const f = document.createElement("style"); f.id = "ocp-mapa-fontes";
  f.textContent = `@font-face{font-family:"Instrument Sans";src:url("${BASE}fonts/InstrumentSans-Variable.woff2") format("woff2");font-weight:400 700;font-stretch:75% 100%;font-style:normal;font-display:block}
@font-face{font-family:"Cormorant Garamond";src:url("${BASE}fonts/CormorantGaramond-Italic-Variable.woff2") format("woff2");font-weight:300 700;font-style:italic;font-display:swap}
@font-face{font-family:"Courier Prime";src:url("${BASE}fonts/CourierPrime-Regular.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}`;
  document.head.appendChild(f);
}

/* ================= CONFIG ================= */
const CONFIG = {
  csv: "/api/biblioteca/books.csv", csvReserva: BASE + "books.csv",
  mono: '"Courier Prime","Courier New",monospace',
  raio: .4,             // raio da esfera, em fração do lado menor da área do globo
  giro: .04,            // rotação automática (rad/s)
  deriva: .05,          // quanto os corredores invisíveis derivam (rad/s)
  repulsao: .012, atracao: .0009, ancora: .03, passo: .5,
  salto: 1.5,           // segundos que o caminhante leva de uma tag a outra
  pausa: .55,           // segundos que ele fica aceso em cada tag
  rastro: 10,           // quantas conexões o rastro guarda
  centro: 2.6,          // força com que o globo gira para trazer o termo aceso ao centro
  mostrar: 7,           // quantas conexões aparecem em "Closest connections"
};
// Cada corredor dá o tom do fio: a mesma passagem (de → para) dos corredores da biblioteca
// (AISLES em biblioteca.js). Mudou lá, mude aqui.
const CORREDORES = {
  "Futures and Other Imaginations": ["#a855ff", "#2a3cff"],
  "Social Transformation and Other Forms of Organization": ["#ffc414", "#2a3cff"],
  "Ancestry and Other Relationships with the Land": ["#ffc414", "#00d2d3"],
  "Other Human Relationships": ["#ff3d9a", "#ffc414"],
  "Identity and Other Subjectivities": ["#a855ff", "#ff3d9a"],
  "Technology and Other Extensions": ["#00d2d3", "#a855ff"],
  "Creation and Other Ways of Seeing": ["#ff3d9a", "#00d2d3"],
};
const SEM_COR = "#141414";
// Assinaturas de texto do DS da marca (lab/marca/arquivos/maia-oazem-regras-ia.md), escritas exatamente assim.
const ASSINATURAS = ["Futures-Oriented Creativity", "Futures-Informed Creativity"];

/* ================= UTILIDADES ================= */
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clean = s => { const t = String(s ?? "").trim(); return /^(?:—|–|-|n\/a|null)$/i.test(t) ? "" : t; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ICON_X = '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>';
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const rotAxis = (ax, t) => { const [x, y, z] = unit(ax), c = Math.cos(t), s = Math.sin(t), k = 1 - c;
  return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k]; };
const mmul = (A, B) => { const C = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]; return C; };
const apply = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
const seeded = str => { let s = 0; for (const c of str) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const fib = (i, n) => { const y = 1 - (i + .5) * 2 / n, r = Math.sqrt(1 - y * y), t = i * Math.PI * (3 - Math.sqrt(5)); return [Math.cos(t) * r, y, Math.sin(t) * r]; };
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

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
  const h = (rows.shift() || []).map(s => s.trim());
  if (!h.includes("Tags") || !h.includes("Category")) throw Error("Missing Tags and Category columns");
  return rows.map(r => Object.fromEntries(h.map((k, i) => [k, r[i] ?? ""])));
}

// Do CSV ao grafo. Uma relação guarda: em quantos livros as duas tags estão juntas (books)
// e por quais corredores elas se encontram (cats → as cores do fio).
function buildGraph(rows) {
  const tags = new Map(), cats = new Map(), books = [];
  for (const r of rows) {
    const cat = clean(r.Category), list = [...new Set(clean(r.Tags).split(/[,;|]/).map(t => t.trim()).filter(Boolean))];
    if (!list.length) continue; books.push({ cat, list });
    if (cat && !cats.has(cat)) cats.set(cat, new Set());
    for (const t of list) {
      if (!tags.has(t)) tags.set(t, { name: t, count: 0, cats: new Map() });
      const n = tags.get(t); n.count++;
      if (cat) { n.cats.set(cat, (n.cats.get(cat) || 0) + 1); cats.get(cat).add(t); }
    }
  }
  const nodes = [...tags.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "en"));
  nodes.forEach((n, i) => { n.i = i; n.links = []; });
  const E = new Map(), edge = (x, y) => { const a = Math.min(x, y), b = Math.max(x, y), k = a + "|" + b;
    if (!E.has(k)) E.set(k, { a, b, books: 0, cats: new Set() }); return E.get(k); };
  for (const [c, set] of cats) { const arr = [...set].map(t => tags.get(t).i);
    for (let x = 0; x < arr.length; x++) for (let y = x + 1; y < arr.length; y++) edge(arr[x], arr[y]).cats.add(c); }
  for (const b of books) { const arr = b.list.map(t => tags.get(t).i);
    for (let x = 0; x < arr.length; x++) for (let y = x + 1; y < arr.length; y++) edge(arr[x], arr[y]).books++; }
  const edges = [...E.values()];
  for (const e of edges) {
    e.s = e.books * 2 + e.cats.size;                                  // força da relação
    e.colors = [...e.cats].flatMap(c => CORREDORES[c] || [SEM_COR]); if (!e.colors.length) e.colors = [SEM_COR];
    nodes[e.a].links.push(e); nodes[e.b].links.push(e);
  }
  for (const n of nodes) n.links.sort((x, y) => y.s - x.s);
  return { nodes, edges, cats: [...cats.keys()], nBooks: books.length };
}

/* ================= ESTILO ================= */
const STYLE = `
:host{--papel:#fbf8f4;--tinta:#141414;--suave:#5c5852;--sans:"Instrument Sans","Helvetica Neue",Arial,sans-serif;--serif:"Cormorant Garamond",Garamond,Georgia,serif;--mono:"Courier Prime","Courier New",monospace;--gutter:clamp(16px,3vw,48px);
display:block;background:var(--papel);color:var(--tinta);font-family:var(--sans);-webkit-font-smoothing:antialiased}
*{box-sizing:border-box}
.mapa{display:flex;flex-direction:column;align-items:center;padding:clamp(28px,5vw,56px) var(--gutter) clamp(24px,4vw,44px);user-select:none;-webkit-user-select:none}
.topo{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
.assinatura{font-family:var(--sans);font-size:15px;font-weight:500;letter-spacing:-.01em;line-height:1}
.fagulha{width:34px;height:34px;overflow:visible}
.fagulha path{fill:var(--tinta);transform-box:fill-box;transform-origin:center;animation:corte-a 2400ms step-end infinite}
.fagulha .t2{animation-name:corte-b}
@keyframes corte-a{0%{transform:rotate(0)}12.5%{transform:rotate(40deg)}25%{transform:rotate(-25deg)}37.5%{transform:rotate(90deg)}50%{transform:rotate(15deg)}62.5%{transform:rotate(-60deg)}75%{transform:rotate(120deg)}87.5%{transform:rotate(-15deg)}}
@keyframes corte-b{0%{transform:rotate(0)}12.5%{transform:rotate(-35deg)}25%{transform:rotate(20deg)}37.5%{transform:rotate(-80deg)}50%{transform:rotate(45deg)}62.5%{transform:rotate(10deg)}75%{transform:rotate(-110deg)}87.5%{transform:rotate(30deg)}}
.titulo{margin:0;font-size:clamp(30px,5vw,64px);line-height:.95;font-weight:500;letter-spacing:-.045em}
.titulo em{font-family:var(--serif);font-style:italic;font-weight:400;letter-spacing:-.02em}
.globo{position:relative;width:100%;height:clamp(380px,min(92vw,78vh),900px)}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}
canvas.agarrando{cursor:grabbing}canvas.sobre{cursor:pointer}
.sub{transition:opacity .6s;margin:0;font-family:var(--mono);font-size:clamp(11px,1.2vw,13px);letter-spacing:.16em;text-transform:uppercase;text-align:center}
.leitura{width:min(100%,880px);min-height:132px;margin-top:22px;border-top:1px solid var(--tinta);padding-top:14px;transition:opacity .3s}
.leitura.vazia{opacity:0;pointer-events:none}
.leitura-topo{display:flex;justify-content:space-between;align-items:baseline;gap:16px}
.rotulo{font-family:var(--mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--suave)}
.nome{font-size:clamp(22px,2.6vw,34px);font-weight:500;letter-spacing:-.035em;margin:6px 0 12px;line-height:1.05}
.nome em{font-family:var(--serif);font-style:italic;font-weight:400;font-size:.62em;letter-spacing:0;color:var(--suave);margin-left:10px}
.fechar{border:0;background:none;color:inherit;cursor:pointer;padding:4px;display:inline-flex}
.fechar:hover{opacity:.6}
.lista{display:flex;flex-wrap:wrap;gap:6px}
.lista button{font:inherit;font-size:13px;color:var(--tinta);background:var(--papel);border:1px solid var(--tinta);padding:7px 12px 7px 10px;cursor:pointer;display:inline-flex;align-items:center;gap:9px}
.lista button:hover{background:var(--tinta);color:var(--papel)}
.tom{display:inline-block;height:3px;width:26px;flex:none}
.legenda{display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:16px;padding-top:12px;border-top:1px solid rgba(20,20,20,.15);font-size:13px;color:var(--suave)}
.legenda span{display:inline-flex;align-items:center;gap:8px}
.legenda b{font-weight:500;color:var(--tinta)}
.legenda em{font-family:var(--serif);font-style:italic;font-size:1.1em}
.legenda .tom{width:22px;height:8px}
.ico{width:1.1em;height:1.1em;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:square}
.carregando{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--mono);font-size:14px;color:var(--suave)}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
button:focus-visible{outline:2px solid currentColor;outline-offset:3px}
@media(prefers-reduced-motion:reduce){.fagulha path{animation:none}}
`;

/* ================= COMPONENTE ================= */
function mount(host) {
  const root = host.shadowRoot || host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>${STYLE}</style>
<div class="mapa">
  <div class="topo">
    <span class="assinatura">laborateliê</span>
    <svg class="fagulha" viewBox="0 0 100 100" aria-hidden="true"><path class="t1" d="M53 8L91 72H15Z"/><path class="t2" d="M43 94L9 36H77Z"/></svg>
    <p class="titulo">A New Thing <em>is Possible</em></p>
  </div>
  <div class="globo" id="globo">
    <canvas id="tela" aria-hidden="true"></canvas>
    <div class="carregando" id="carregando">[loading]</div>
  </div>
  <p class="sub" id="sub" aria-live="off">Futures-Oriented Creativity</p>
  <div class="leitura vazia" id="leitura" aria-live="polite"></div>
  <div class="sr-only" id="teclas" role="group" aria-label="Tags of the library"></div>
</div>`;
  const $ = id => root.getElementById(id);
  const box = $("globo"), canvas = $("tela"), ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  let G = null, W = 0, H = 0, dpr = 1, R = 0, cx = 0, cy = 0, maxCount = 1, small = 1;
  let M = mmul(rotAxis([1, 0, 0], -.32), rotAxis([0, 1, 0], .4));
  let pos = [], anchors = [], anchorAxes = [];
  let trocaSub = 0, holdUntil = 0, hover = -1, fixed = -1, drag = null, spin = [0, 0], visible = true, raf = 0, last = 0;
  let proj = [];
  // o caminhante
  const walk = { at: -1, prev: -1, edge: null, to: -1, t: 0, dwell: 0, trail: [] };

  function resize() {
    const r = box.getBoundingClientRect(); W = r.width; H = r.height;
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    small = W < 600 ? .8 : 1;
    R = Math.min(W, H) * (W < 600 ? .37 : CONFIG.raio); cx = W / 2; cy = H / 2;
  }

  /* ---------- layout na esfera ---------- */
  function anchorOf(n) { let v = [0, 0, 0]; for (const [c, k] of n.cats) v = add(v, mul(anchors[G.cats.indexOf(c)], k)); return unit(v); }
  function relax(steps, step) {
    const N = pos.length;
    for (let s = 0; s < steps; s++) {
      const f = pos.map(() => [0, 0, 0]);
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const d = sub(pos[i], pos[j]), k = CONFIG.repulsao / (dot(d, d) + .004);
        f[i] = add(f[i], mul(d, k)); f[j] = sub(f[j], mul(d, k));
      }
      for (const e of G.edges) { const d = sub(pos[e.b], pos[e.a]), k = CONFIG.atracao * e.s; f[e.a] = add(f[e.a], mul(d, k)); f[e.b] = sub(f[e.b], mul(d, k)); }
      for (let i = 0; i < N; i++) { f[i] = add(f[i], mul(sub(anchorOf(G.nodes[i]), pos[i]), CONFIG.ancora)); pos[i] = unit(add(pos[i], mul(f[i], step))); }
    }
  }
  function layout() {
    anchors = G.cats.map((c, i) => fib(i, G.cats.length));
    anchorAxes = G.cats.map(c => { const r = seeded(c); return unit([r() - .5, r() - .5, r() - .5]); });
    pos = G.nodes.map(n => { const r = seeded(n.name); return unit(add(anchorOf(n), [(r() - .5) * .6, (r() - .5) * .6, (r() - .5) * .6])); });
    relax(260, CONFIG.passo);
  }

  /* ---------- projeção ---------- */
  const F = 3.2;
  function project(v, rad = R) { const p = apply(M, v), s = F / (F - p[2]); return { x: cx + p[0] * rad * s, y: cy - p[1] * rad * s, z: p[2], s }; }
  function arc(a, b, seg = 10) { const pts = []; for (let k = 0; k <= seg; k++) { const t = k / seg; pts.push(project(unit(add(mul(a, 1 - t), mul(b, t))))); } return pts; }
  function circle(n, rad, seg = 96) {
    n = unit(n); const u = unit(cross(n, Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), v = cross(n, u), pts = [];
    for (let k = 0; k <= seg; k++) { const t = k / seg * Math.PI * 2; pts.push(project(add(mul(u, Math.cos(t)), mul(v, Math.sin(t))), rad)); }
    return pts;
  }
  function strokeFaded(pts, alpha, width = 1, fade = true) {
    ctx.lineWidth = width;
    for (let k = 1; k < pts.length; k++) {
      const z = (pts[k].z + pts[k - 1].z) / 2; ctx.strokeStyle = `rgba(20,20,20,${fade && z < 0 ? alpha * .28 : alpha})`;
      ctx.beginPath(); ctx.moveTo(pts[k - 1].x, pts[k - 1].y); ctx.lineTo(pts[k].x, pts[k].y); ctx.stroke();
    }
  }
  // fio com o tom dos corredores: uma cor, ou um gradiente quando a relação passa por vários
  function paintEdge(e, pts, alpha, width, upTo = 1) {
    if (e.colors.length === 1) ctx.strokeStyle = e.colors[0];
    else { const g = ctx.createLinearGradient(pts[0].x, pts[0].y, pts[pts.length - 1].x, pts[pts.length - 1].y);
      e.colors.forEach((c, k) => g.addColorStop(k / (e.colors.length - 1), c)); ctx.strokeStyle = g; }
    ctx.globalAlpha = alpha; ctx.lineWidth = width; ctx.lineCap = "round";
    const f = (pts.length - 1) * upTo, n = Math.floor(f);
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let k = 1; k <= n; k++) ctx.lineTo(pts[k].x, pts[k].y);
    if (n < pts.length - 1 && f > n) { const a = pts[n], b = pts[n + 1], u = f - n; ctx.lineTo(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u); }
    ctx.stroke(); ctx.globalAlpha = 1; ctx.lineCap = "butt";
  }

  /* ---------- caminhante ---------- */
  function chooseNext(i, avoid) {
    const L = G.nodes[i].links.filter(e => (e.a === i ? e.b : e.a) !== avoid);
    const pool = L.length ? L : G.nodes[i].links; if (!pool.length) return null;
    let r = Math.random() * pool.reduce((n, e) => n + e.s * e.s, 0);
    for (const e of pool) { r -= e.s * e.s; if (r <= 0) return e; } return pool[pool.length - 1];
  }
  const other = (e, i) => e.a === i ? e.b : e.a;
  function startWalk(i) {
    walk.at = i; walk.prev = -1; walk.dwell = CONFIG.pausa; walk.t = 0;
    walk.edge = chooseNext(i, -1); walk.to = walk.edge ? other(walk.edge, i) : -1;
  }
  function stepWalk(dt) {
    if (walk.at < 0 || !walk.edge) return;
    if (walk.dwell > 0) { walk.dwell -= dt; return; }
    walk.t += reduced.matches ? 1 : dt / CONFIG.salto;
    if (walk.t >= 1) {
      walk.trail.unshift({ e: walk.edge, from: walk.at }); walk.trail.length = Math.min(walk.trail.length, CONFIG.rastro);
      walk.prev = walk.at; walk.at = walk.to; walk.t = 0; walk.dwell = reduced.matches ? 2.4 : CONFIG.pausa;
      walk.edge = chooseNext(walk.at, walk.prev); walk.to = walk.edge ? other(walk.edge, walk.at) : -1;
    }
  }

  /* ---------- desenho ---------- */
  const radius = n => 1.6 + 6.4 * Math.sqrt(n.count / maxCount);
  const fontSize = n => (8.5 + 7 * Math.sqrt(n.count / maxCount)) * small;
  function draw(time) {
    ctx.clearRect(0, 0, W, H);
    const lit = fixed >= 0 ? fixed : hover, near = new Set();
    if (lit >= 0) for (const e of G.nodes[lit].links) near.add(other(e, lit));
    const walking = lit < 0 && walk.at >= 0, trailNodes = new Map();
    if (walking) { trailNodes.set(walk.at, 1); walk.trail.forEach((s, k) => { if (!trailNodes.has(s.from)) trailNodes.set(s.from, 1 - (k + 1) / (CONFIG.rastro + 1)); }); }

    // silhueta, marcas e mira pontilhada
    const Rs = R * F / Math.sqrt(F * F - 1);
    ctx.strokeStyle = "rgba(20,20,20,.85)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, Rs, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2;
    [[cx, cy - Rs, 0, 1], [cx, cy + Rs, 0, 1], [cx - Rs, cy, 1, 0], [cx + Rs, cy, 1, 0]].forEach(([x, y, h, v]) => { ctx.beginPath(); ctx.moveTo(x - 9 * h, y - 9 * v); ctx.lineTo(x + 9 * h, y + 9 * v); ctx.stroke(); });
    ctx.lineWidth = 1; ctx.setLineDash([1.5, 4]); ctx.strokeStyle = "rgba(20,20,20,.4)";
    ctx.beginPath(); ctx.moveTo(cx - Rs, cy); ctx.lineTo(cx + Rs, cy); ctx.moveTo(cx, cy - Rs); ctx.lineTo(cx, cy + Rs); ctx.stroke(); ctx.setLineDash([]);
    for (let k = 0; k < 6; k++) { const t = k / 6 * Math.PI; strokeFaded(circle([Math.cos(t), 0, Math.sin(t)], R), .06); }
    [[.35, 1, .28], [-.55, .8, -.3]].forEach(n => strokeFaded(circle(n, R * 1.04), .55));
    for (const rr of [.16, .34]) { const pts = circle([0, 1, 0], R * rr, 72); strokeFaded(pts, .6, 1, false);
      for (const q of [0, 36]) { ctx.fillStyle = "#141414"; ctx.beginPath(); ctx.arc(pts[q].x, pts[q].y, 2.4, 0, Math.PI * 2); ctx.fill(); } }
    ctx.fillStyle = "#fbf8f4"; ctx.strokeStyle = "#141414"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    proj = pos.map((p, i) => ({ ...project(p, R * (1 + .06 * Math.sqrt(G.nodes[i].count / maxCount))), i }));

    // fios de fundo: no mesmo livro (mais fortes) e só no mesmo corredor (leves)
    const trailEdges = new Set(walking ? walk.trail.map(s => s.e) : []);
    for (const e of G.edges) {
      if ((lit >= 0 && (e.a === lit || e.b === lit)) || trailEdges.has(e) || (walking && e === walk.edge)) continue;
      const z = (proj[e.a].z + proj[e.b].z) / 2;
      let a = e.books ? .1 + .08 * e.books : .035;
      if (lit >= 0) a *= .45; if (z < 0) a *= .35;
      paintEdge(e, arc(pos[e.a], pos[e.b]), a, e.books ? .7 + .45 * e.books : .6);
    }
    // conexões da tag acesa
    if (lit >= 0) for (const e of G.nodes[lit].links) {
      const pts = arc(pos[e.a], pos[e.b]);
      paintEdge(e, e.a === lit ? pts : pts.reverse(), e.books ? .95 : .5, e.books ? 1.2 + .6 * e.books : 1);
    }
    // rastro e passo atual do caminhante
    if (walking) {
      walk.trail.forEach((s, k) => paintEdge(s.e, arc(pos[s.e.a], pos[s.e.b]), .9 * (1 - (k + 1) / (CONFIG.rastro + 1)), 1.4 + (s.e.books ? .5 : 0)));
      if (walk.edge && walk.dwell <= 0) {
        const pts = arc(pos[walk.edge.a], pos[walk.edge.b]), from = walk.edge.a === walk.at ? pts : pts.reverse(), t = ease(walk.t);
        paintEdge(walk.edge, from, 1, 2.2, Math.max(.02, t));
        const f = (from.length - 1) * t, k = Math.min(from.length - 2, Math.floor(f)), a = from[k], b = from[k + 1], u = f - k;
        ctx.fillStyle = "#141414"; ctx.beginPath(); ctx.arc(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, 3.4, 0, Math.PI * 2); ctx.fill();
      }
    }

    // pontos e nomes
    const order = proj.slice().sort((a, b) => a.z - b.z), labels = [];
    for (const p of order) {
      const n = G.nodes[p.i], isLit = p.i === lit, isNear = near.has(p.i), trail = trailNodes.get(p.i), isHere = walking && p.i === walk.at;
      const dim = lit >= 0 && !isLit && !isNear, depth = clamp((p.z + 1) / 2, 0, 1), alpha = dim ? .14 : .22 + .78 * depth;
      const r = radius(n) * p.s;
      ctx.fillStyle = `rgba(20,20,20,${trail ? Math.max(alpha, .6 + .4 * trail) : alpha})`; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      if (isLit || isHere) {
        const pulse = isHere && !reduced.matches ? 1 + .25 * Math.sin(time / 180) : 1;
        ctx.strokeStyle = "#141414"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, (r + 6) * pulse, 0, Math.PI * 2); ctx.stroke();
      }
      if (!(isLit || isNear || trail || (!dim && (n.count > 1 ? p.z > -.35 : p.z > .45)))) continue;
      labels.push({ p, n, r, fs: fontSize(n) * (isLit || isHere ? 1.15 : 1) * clamp(p.s, .85, 1.15), strong: isLit || isHere,
        a: isLit || isNear ? 1 : trail ? Math.max(alpha, .55 + .45 * trail) : alpha,
        prio: (isLit || isHere ? 1e4 : 0) + (isNear ? 1e3 : 0) + (trail ? 500 * trail : 0) + n.count * 10 + p.z });
    }
    const placed = []; labels.sort((x, y) => y.prio - x.prio); ctx.textBaseline = "middle";
    for (const L of labels) {
      ctx.font = `400 ${L.fs}px ${CONFIG.mono}`;
      const lines = splitLabel(L.n.name.toUpperCase()), w = Math.max(...lines.map(l => ctx.measureText(l).width)), h = lines.length * L.fs * 1.05;
      let right = L.p.x >= cx;
      if (right && L.p.x + L.r + 8 + w > W - 4) right = false; else if (!right && L.p.x - L.r - 8 - w < 4) right = true;
      const tx = L.p.x + (right ? 1 : -1) * (L.r + 7), bx = { x: right ? tx - 3 : tx - w - 3, y: L.p.y - h / 2 - 2, w: w + 6, h: h + 4 };
      if (!L.strong && placed.some(b => bx.x < b.x + b.w && bx.x + bx.w > b.x && bx.y < b.y + b.h && bx.y + bx.h > b.y)) continue;
      placed.push(bx); ctx.textAlign = right ? "left" : "right";
      if (L.strong) { ctx.fillStyle = "#141414"; ctx.fillRect(bx.x, bx.y, bx.w, bx.h); ctx.fillStyle = "#fbf8f4"; }
      else ctx.fillStyle = `rgba(20,20,20,${L.a})`;
      lines.forEach((l, k) => ctx.fillText(l, tx, L.p.y + (k - (lines.length - 1) / 2) * L.fs * 1.05));
    }
  }
  const splitCache = new Map();
  function splitLabel(s) {
    if (splitCache.has(s)) return splitCache.get(s);
    let out = [s];
    if (s.length > 14 && s.includes(" ")) { const mid = s.length / 2; let best = -1;
      for (let i = 0; i < s.length; i++) if (s[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
      out = [s.slice(0, best), s.slice(best + 1)]; }
    splitCache.set(s, out); return out;
  }

  /* ---------- tempo ---------- */
  function frame(time) {
    raf = requestAnimationFrame(frame);
    if (!visible || !G) return;
    const dt = Math.min(.05, (time - (last || time)) / 1000); last = time;
    // gira o globo para trazer ao centro o termo em destaque (o fixado, ou onde o caminhante está)
    // (o caminhante é seguido ponto a ponto: a cabeça dele fica no centro e o globo gira por baixo)
    let alvo = null;
    if (fixed >= 0) alvo = pos[fixed];
    else if (hover < 0 && walk.at >= 0) alvo = walk.dwell > 0 || walk.to < 0 ? pos[walk.at] : unit(add(mul(pos[walk.at], 1 - ease(walk.t)), mul(pos[walk.to], ease(walk.t))));
    const centering = !!alvo && !drag && time > holdUntil;
    if (centering) {
      const p = apply(M, alvo), ax = cross(p, [0, 0, 1]), s = Math.hypot(ax[0], ax[1], ax[2]);
      if (s > 1e-5) M = mmul(rotAxis(ax, Math.atan2(s, p[2]) * Math.min(1, CONFIG.centro * dt * (reduced.matches ? 50 : 1))), M);
    }
    if (!reduced.matches && !drag) {
      M = mmul(rotAxis([0, 1, 0], ((!centering && fixed < 0 && hover < 0 ? CONFIG.giro : 0) + spin[0]) * dt), M);
      if (spin[1]) M = mmul(rotAxis([1, 0, 0], spin[1] * dt), M);
      spin = spin.map(v => v * Math.pow(.08, dt));
    }
    if (!reduced.matches) {
      anchors = anchors.map((a, k) => apply(rotAxis(anchorAxes[k], CONFIG.deriva * dt * (k % 2 ? 1 : -1)), a));
      relax(1, .18);
    }
    if (fixed < 0 && hover < 0) stepWalk(dt);
    draw(time);
  }

  /* ---------- interação ---------- */
  function pick(x, y) {
    let best = -1, bd = Infinity;
    for (const p of proj) { const r = Math.max(10, radius(G.nodes[p.i]) * p.s + 6), d = Math.hypot(p.x - x, p.y - y);
      if (d < r && d - p.z * 6 < bd) { bd = d - p.z * 6; best = p.i; } }
    return best;
  }
  const local = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener("pointerdown", e => {
    if (!G || e.button !== 0) return; const [x, y] = local(e);
    drag = { id: e.pointerId, x, y, sx: x, sy: y, t: performance.now(), moved: false }; spin = [0, 0];
    canvas.setPointerCapture(e.pointerId); canvas.classList.add("agarrando");
  });
  canvas.addEventListener("pointermove", e => {
    if (!G) return; const [x, y] = local(e);
    if (drag && drag.id === e.pointerId) {
      const dx = x - drag.x, dy = y - drag.y, now = performance.now(), dtt = Math.max(8, now - drag.t) / 1000;
      if (Math.hypot(x - drag.sx, y - drag.sy) > 4) drag.moved = true;
      M = mmul(rotAxis([0, 1, 0], dx * .006), M); M = mmul(rotAxis([1, 0, 0], dy * .006), M);
      spin = [clamp(dx * .006 / dtt, -3, 3), clamp(dy * .006 / dtt, -3, 3)]; drag.x = x; drag.y = y; drag.t = now;
      return;
    }
    if (e.pointerType === "touch") return;
    const h = pick(x, y); if (h !== hover) { hover = h; canvas.classList.toggle("sobre", h >= 0); }
  });
  const end = e => {
    if (!drag || drag.id !== e.pointerId) return;
    const moved = drag.moved; drag = null; canvas.classList.remove("agarrando"); if (moved) holdUntil = performance.now() + 2500;
    if (!moved) { const [x, y] = local(e); const i = pick(x, y); if (i >= 0 || fixed >= 0) select(i); }
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", () => { drag = null; canvas.classList.remove("agarrando"); });
  canvas.addEventListener("pointerleave", () => { if (!drag) { hover = -1; canvas.classList.remove("sobre"); } });
  const onKey = e => { if (e.key === "Escape" && fixed >= 0) select(-1); };
  addEventListener("keydown", onKey);

  // fixar uma tag (ou soltar com -1). Ao soltar, o caminhante recomeça dali.
  function select(i) {
    const prev = fixed; fixed = i >= 0 && i === fixed ? -1 : i;
    if (fixed < 0 && prev >= 0) { walk.trail = []; startWalk(prev); }
    readout();
  }
  const grad = cols => cols.length === 1 ? cols[0] : `linear-gradient(90deg,${cols.join(",")})`;
  function aisleName(c) { const k = c.indexOf(" and Other "); return k < 0 ? `<b>${esc(c)}</b>` : `<b>${esc(c.slice(0, k))}</b> <em>${esc(c.slice(k + 1).toLowerCase())}</em>`; }
  function readout() {
    const el = $("leitura");
    if (fixed < 0) { el.classList.add("vazia"); el.innerHTML = ""; return; }
    const n = G.nodes[fixed], top = n.links.slice(0, CONFIG.mostrar);
    const used = [...new Set(top.flatMap(e => [...e.cats]))].sort((a, b) => G.cats.indexOf(a) - G.cats.indexOf(b));
    el.classList.remove("vazia");
    el.innerHTML = `<div class="leitura-topo"><span class="rotulo">Closest connections</span><button class="fechar" data-fechar aria-label="Close">${ICON_X}</button></div>
<p class="nome">${esc(n.name)}<em>${n.links.length} connections</em></p>
<div class="lista">${top.map(e => { const j = other(e, fixed); return `<button type="button" data-i="${j}"><span class="tom" aria-hidden="true" style="background:${grad(e.colors)}"></span>${esc(G.nodes[j].name)}</button>`; }).join("")}</div>
<div class="legenda">${used.map(c => `<span><i class="tom" style="background:${grad(CORREDORES[c] || [SEM_COR])}"></i>${aisleName(c)}</span>`).join("")}</div>`;
  }
  $("leitura").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-fechar")) select(-1); else select(Number(b.dataset.i));
  });
  function keys() {
    const k = $("teclas");
    k.innerHTML = G.nodes.map(n => `<button type="button" data-i="${n.i}">${esc(n.name)}, ${n.count} books, ${n.links.length} connections</button>`).join("");
    k.addEventListener("focusin", e => { const b = e.target.closest("button"); if (b) hover = Number(b.dataset.i); });
    k.addEventListener("focusout", () => { hover = -1; });
    k.addEventListener("click", e => { const b = e.target.closest("button"); if (b) select(Number(b.dataset.i)); });
  }

  /* ---------- início ---------- */
  const ro = new ResizeObserver(() => { resize(); if (G) draw(performance.now()); });
  const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; });
  async function init() {
    resize(); ro.observe(box); io.observe(box);
    try {
      // a tabela vem do banco; se ele falhar, usa o books.csv ao lado deste arquivo
      const ler = async u => { const r = await fetch(u, { cache: "no-cache" }); if (!r.ok) throw Error("HTTP " + r.status); return r.text(); };
      const url = host.getAttribute("csv") || CONFIG.csv;
      const texto = await ler(url).catch(e => { if (url === CONFIG.csvReserva) throw e; console.warn("mapa: banco indisponível, usando books.csv", e); return ler(CONFIG.csvReserva); });
      G = buildGraph(parseCSV(texto)); if (!G.nodes.length) throw Error("No tags");
    } catch (err) { console.warn("mapa:", err); $("carregando").textContent = "[ the map could not be loaded ]"; return; }
    maxCount = G.nodes[0].count;
    await document.fonts?.load(`400 12px ${CONFIG.mono}`).catch(() => {});
    layout(); keys(); $("carregando").remove();
    startWalk(Math.floor(Math.random() * G.nodes.length));
    // as duas assinaturas se revezam embaixo do globo (grafia do DS da marca)
    let k = 0; const sub = $("sub");
    trocaSub = setInterval(() => { k = (k + 1) % ASSINATURAS.length;
      if (reduced.matches) { sub.textContent = ASSINATURAS[k]; return; }
      sub.style.opacity = 0; setTimeout(() => { sub.textContent = ASSINATURAS[k]; sub.style.opacity = 1; }, 600); }, 4200);
    raf = requestAnimationFrame(frame);
  }
  init();
  return () => { clearInterval(trocaSub); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener("keydown", onKey); };
}

class OcpMapa extends HTMLElement {
  connectedCallback() { if (!this._destroy) this._destroy = mount(this); }
  disconnectedCallback() { if (this._destroy) { this._destroy(); this._destroy = null; } }
}
if (!customElements.get("ocp-mapa")) customElements.define("ocp-mapa", OcpMapa);
})();
