/* =====================================================================
   Mapa de relações · Biblioteca · Outra Coisa é Possível
   "Um mapa vivo de como pensamos." Arquivo único: estilo e comportamento.

   Uso em qualquer página da gira.:

     <ocp-mapa></ocp-mapa>
     <script src="/lab/biblioteca/mapa.js?v=1" defer></script>

   Atributos de <ocp-mapa>:
     csv="/lab/biblioteca/books.csv"            a tabela de livros (padrão: books.csv ao lado deste arquivo)
     busca="/lab/biblioteca/#search?tags="      para onde vai "see books" (o nome da tag entra no fim)

   Como o mapa se forma (lê só as colunas Tags e Category do books.csv):
     · cada tag é um ponto numa esfera; o tamanho vem de quantos livros a citam;
     · duas tags se ligam quando aparecem no mesmo corredor (Category); quanto mais corredores
       em comum, mais forte o fio. Os corredores não aparecem: são forças invisíveis que puxam
       as tags e derivam devagar, por isso o mapa nunca para de se rearranjar;
     · no centro, a fagulha do laborateliê se remonta em cortes secos.

   Interação: arrastar gira · passar o mouse acende as relações · clicar fixa uma tag
   (e mostra "see books") · Esc solta · teclado: Tab percorre as tags.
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
  csv: BASE + "books.csv", busca: "/lab/biblioteca/#search?tags=",
  papel: "#fbf8f4", tinta: "#141414", suave: "#5c5852",
  acento: "26,42,214",     // cobalto-tipo do DS: os fios acesos e a marca da seleção
  satelite: "#ff3d9a",     // rosa-vivo do DS: os satélites das órbitas
  mono: '"Courier Prime","Courier New",monospace',
  raio: .36,            // raio da esfera, em fração do lado menor
  giro: .045,           // rotação automática (rad/s)
  deriva: .05,          // quanto os corredores invisíveis derivam (rad/s)
  repulsao: .012, atracao: .0011, ancora: .03, passo: .5,
};

/* ================= UTILIDADES ================= */
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clean = s => { const t = String(s ?? "").trim(); return /^(?:—|–|-|n\/a|null)$/i.test(t) ? "" : t; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ICON_OUT = '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>';
// vetores 3D
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
// matriz 3×3 (linhas) e rotação em torno de um eixo
const rotAxis = (ax, t) => { const [x, y, z] = unit(ax), c = Math.cos(t), s = Math.sin(t), k = 1 - c;
  return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k]; };
const mmul = (A, B) => { const C = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]; return C; };
const apply = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
// número pseudoaleatório estável a partir de um texto
const seeded = str => { let s = 0; for (const c of str) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const fib = (i, n) => { const y = 1 - (i + .5) * 2 / n, r = Math.sqrt(1 - y * y), t = i * Math.PI * (3 - Math.sqrt(5)); return [Math.cos(t) * r, y, Math.sin(t) * r]; };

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

// Do CSV ao grafo: tags (com contagem e peso por corredor) e fios (corredores em comum).
function buildGraph(rows) {
  const tags = new Map(), cats = new Map();
  let nBooks = 0;
  for (const r of rows) {
    const cat = clean(r.Category), list = [...new Set(clean(r.Tags).split(/[,;|]/).map(t => t.trim()).filter(Boolean))];
    if (!list.length) continue; nBooks++;
    if (cat && !cats.has(cat)) cats.set(cat, new Set());
    for (const t of list) {
      if (!tags.has(t)) tags.set(t, { name: t, count: 0, cats: new Map() });
      const n = tags.get(t); n.count++;
      if (cat) { n.cats.set(cat, (n.cats.get(cat) || 0) + 1); cats.get(cat).add(t); }
    }
  }
  const nodes = [...tags.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "en"));
  nodes.forEach((n, i) => { n.i = i; n.links = []; });
  const key = (a, b) => a < b ? a + "|" + b : b + "|" + a, w = new Map();
  for (const set of cats.values()) {
    const arr = [...set].map(t => tags.get(t).i);
    for (let x = 0; x < arr.length; x++) for (let y = x + 1; y < arr.length; y++) { const k = key(arr[x], arr[y]); w.set(k, (w.get(k) || 0) + 1); }
  }
  const edges = [...w].map(([k, weight]) => { const [a, b] = k.split("|").map(Number); return { a, b, w: weight }; });
  for (const e of edges) { nodes[e.a].links.push(e); nodes[e.b].links.push(e); }
  return { nodes, edges, cats: [...cats.keys()], nBooks };
}

/* ================= ESTILO ================= */
const STYLE = `
:host{--papel:#fbf8f4;--tinta:#141414;--suave:#5c5852;--sans:"Instrument Sans","Helvetica Neue",Arial,sans-serif;--serif:"Cormorant Garamond",Garamond,Georgia,serif;--mono:"Courier Prime","Courier New",monospace;--gutter:clamp(16px,3vw,48px);
display:block;background:var(--papel);color:var(--tinta);font-family:var(--sans);-webkit-font-smoothing:antialiased}
*{box-sizing:border-box}
.mapa{position:relative;height:clamp(480px,min(100vw,94vh),980px);overflow:hidden;user-select:none;-webkit-user-select:none}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}
canvas.agarrando{cursor:grabbing}canvas.sobre{cursor:pointer}
.hud{position:absolute;font-family:var(--mono);font-size:11px;line-height:1.35;letter-spacing:.04em;text-transform:uppercase;color:var(--tinta);pointer-events:none}
.hud.tl{top:var(--gutter);left:var(--gutter)}.hud.tr{top:var(--gutter);right:var(--gutter);text-align:right}
.hud.bl{bottom:var(--gutter);left:var(--gutter)}.hud.br{bottom:var(--gutter);right:var(--gutter);text-align:right}
.barras{display:flex;gap:4px;align-items:flex-end;margin-top:8px}.barras i{display:block;height:5px;background:var(--tinta)}.barras i.fio{height:1px}
.leitura{pointer-events:auto;max-width:min(320px,60vw)}
.leitura[hidden]{display:none}
.leitura .nome{display:block;font-size:13px;margin:4px 0 2px}
.leitura a{display:inline-flex;align-items:center;gap:6px;margin-top:8px;color:var(--tinta);text-decoration:none;border-bottom:1px solid currentColor;padding-bottom:2px}
.leitura a:hover{opacity:.6}
.ico{width:1.1em;height:1.1em;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:square}
.centro{position:absolute;left:50%;top:50%;transform:translate(-50%,-26px);display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;pointer-events:none;padding:22px 34px;
background:radial-gradient(closest-side,rgba(251,248,244,.96) 62%,rgba(251,248,244,0))}
.fagulha{width:46px;height:46px;overflow:visible}
.fagulha path{fill:var(--tinta);transform-box:fill-box;transform-origin:center;animation:corte-a 2400ms step-end infinite}
.fagulha .t2{animation-name:corte-b}
@keyframes corte-a{0%{transform:rotate(0)}12.5%{transform:rotate(40deg)}25%{transform:rotate(-25deg)}37.5%{transform:rotate(90deg)}50%{transform:rotate(15deg)}62.5%{transform:rotate(-60deg)}75%{transform:rotate(120deg)}87.5%{transform:rotate(-15deg)}}
@keyframes corte-b{0%{transform:rotate(0)}12.5%{transform:rotate(-35deg)}25%{transform:rotate(20deg)}37.5%{transform:rotate(-80deg)}50%{transform:rotate(45deg)}62.5%{transform:rotate(10deg)}75%{transform:rotate(-110deg)}87.5%{transform:rotate(30deg)}}
.titulo{margin:4px 0 0;font-size:clamp(19px,2.3vw,30px);line-height:1;font-weight:500;letter-spacing:-.04em;white-space:nowrap}
.titulo em{font-family:var(--serif);font-style:italic;font-weight:400;letter-spacing:-.02em}
.sub{margin:0;font-family:var(--mono);font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--suave)}
.carregando{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--mono);font-size:14px;color:var(--suave)}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(max-width:600px){.hud{font-size:9.5px}.hud.tr .barras{display:none}.centro{padding:16px 20px}.fagulha{width:36px;height:36px}}
@media(prefers-reduced-motion:reduce){.fagulha path{animation:none}}
`;

/* ================= COMPONENTE ================= */
function mount(host) {
  const root = host.shadowRoot || host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>${STYLE}</style>
<div class="mapa" id="mapa">
  <canvas id="tela" aria-hidden="true"></canvas>
  <div class="hud tl">A living map<br>of how we think</div>
  <div class="hud tr" id="contagem">·</div>
  <div class="hud bl"><div class="leitura" id="leitura" hidden></div><div class="barras" aria-hidden="true"><i style="width:30px"></i><i style="width:22px"></i><i class="fio" style="width:18px"></i><i style="width:30px"></i><i class="fio" style="width:26px"></i></div></div>
  <div class="hud br" id="codigo">OCP · LIB · MAP</div>
  <div class="centro">
    <svg class="fagulha" viewBox="0 0 100 100" aria-hidden="true"><path class="t1" d="M53 8L91 72H15Z"/><path class="t2" d="M43 94L9 36H77Z"/></svg>
    <p class="titulo">A New Thing <em>is Possible</em></p>
    <p class="sub">Futures Oriented Creativity</p>
  </div>
  <div class="carregando" id="carregando">[loading]</div>
  <div class="sr-only" id="teclas" role="group" aria-label="Tags of the library"></div>
  <div class="sr-only" id="aviso" aria-live="polite"></div>
</div>`;
  const $ = id => root.getElementById(id);
  const box = $("mapa"), canvas = $("tela"), ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  let G = null, W = 0, H = 0, dpr = 1, R = 0, cx = 0, cy = 0, maxCount = 1;
  let M = mmul(rotAxis([1, 0, 0], -.32), rotAxis([0, 1, 0], .4));   // inclinação inicial
  let pos = [], anchors = [], anchorAxes = [], drift = 0;
  let hover = -1, fixed = -1, drag = null, spin = [0, 0], visible = true, raf = 0, last = 0, t0 = performance.now();
  let proj = [], centerBox = null, small = 1;

  /* ---------- tamanho ---------- */
  function resize() {
    const r = box.getBoundingClientRect(); W = r.width; H = r.height;
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = Math.min(W, H) * CONFIG.raio * (W < 600 ? .86 : 1); cx = W / 2; cy = H / 2;
    small = W < 600 ? .8 : 1;
    const c = root.querySelector(".centro").getBoundingClientRect();
    centerBox = { x: c.left - r.left + 18, y: c.top - r.top + 14, w: c.width - 36, h: c.height - 28 };
  }

  /* ---------- layout na esfera ---------- */
  function anchorOf(n) {
    let v = [0, 0, 0];
    for (const [c, k] of n.cats) v = add(v, mul(anchors[G.cats.indexOf(c)], k));
    return unit(v);
  }
  function relax(steps, step) {
    const N = pos.length;
    for (let s = 0; s < steps; s++) {
      const f = pos.map(() => [0, 0, 0]);
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const d = sub(pos[i], pos[j]), l2 = dot(d, d) + .004, k = CONFIG.repulsao / l2;
        f[i] = add(f[i], mul(d, k)); f[j] = sub(f[j], mul(d, k));
      }
      for (const e of G.edges) {
        const d = sub(pos[e.b], pos[e.a]), k = CONFIG.atracao * e.w;
        f[e.a] = add(f[e.a], mul(d, k)); f[e.b] = sub(f[e.b], mul(d, k));
      }
      for (let i = 0; i < N; i++) {
        f[i] = add(f[i], mul(sub(anchorOf(G.nodes[i]), pos[i]), CONFIG.ancora));
        pos[i] = unit(add(pos[i], mul(f[i], step)));
      }
    }
  }
  function layout() {
    anchors = G.cats.map((c, i) => fib(i, G.cats.length));
    anchorAxes = G.cats.map(c => { const r = seeded(c); return unit([r() - .5, r() - .5, r() - .5]); });
    pos = G.nodes.map(n => { const r = seeded(n.name); return unit(add(anchorOf(n), [(r() - .5) * .6, (r() - .5) * .6, (r() - .5) * .6])); });
    relax(260, CONFIG.passo);
  }

  /* ---------- projeção ---------- */
  const F = 3.2;   // distância da câmera, em raios
  function project(v, rad = R) {
    const p = apply(M, v), s = F / (F - p[2]);
    return { x: cx + p[0] * rad * s, y: cy - p[1] * rad * s, z: p[2], s };
  }
  // fio ao longo da superfície (arco de grande círculo, por nlerp)
  function arc(a, b, seg, rad) {
    const pts = [];
    for (let k = 0; k <= seg; k++) { const t = k / seg; pts.push(project(unit(add(mul(a, 1 - t), mul(b, t))), rad)); }
    return pts;
  }
  function circle(n, rad, seg = 96) {
    n = unit(n); const u = unit(cross(n, Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), v = cross(n, u), pts = [];
    for (let k = 0; k <= seg; k++) { const t = k / seg * Math.PI * 2; pts.push(project(add(mul(u, Math.cos(t)), mul(v, Math.sin(t))), rad)); }
    return pts;
  }
  function stroke(pts, alpha, width = 1, dash = null, depthFade = true) {
    // desenha em pedaços, mais fraco atrás da esfera
    ctx.lineWidth = width; ctx.setLineDash(dash || []);
    for (let k = 1; k < pts.length; k++) {
      const z = (pts[k].z + pts[k - 1].z) / 2, a = depthFade ? alpha * (z < 0 ? .28 : 1) : alpha;
      ctx.strokeStyle = `rgba(20,20,20,${a})`;
      ctx.beginPath(); ctx.moveTo(pts[k - 1].x, pts[k - 1].y); ctx.lineTo(pts[k].x, pts[k].y); ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  /* ---------- desenho ---------- */
  const radius = n => 1.6 + 6.4 * Math.sqrt(n.count / maxCount);
  const fontSize = n => 8.5 + 7 * Math.sqrt(n.count / maxCount);
  function draw(time) {
    ctx.clearRect(0, 0, W, H);
    const lit = fixed >= 0 ? fixed : hover, near = new Set();
    if (lit >= 0) for (const e of G.nodes[lit].links) near.add(e.a === lit ? e.b : e.a);

    // moldura: silhueta, marcas nos quatro lados e mira pontilhada
    ctx.strokeStyle = "rgba(20,20,20,.85)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, R * F / Math.sqrt(F * F - 1), 0, Math.PI * 2); ctx.stroke();
    const Rs = R * F / Math.sqrt(F * F - 1), tick = 9;
    ctx.lineWidth = 2;
    [[cx, cy - Rs, 0, 1], [cx, cy + Rs, 0, 1], [cx - Rs, cy, 1, 0], [cx + Rs, cy, 1, 0]].forEach(([x, y, h, v]) => { ctx.beginPath(); ctx.moveTo(x - tick * h, y - tick * v); ctx.lineTo(x + tick * h, y + tick * v); ctx.stroke(); });
    ctx.lineWidth = 1; ctx.setLineDash([1.5, 4]); ctx.strokeStyle = "rgba(20,20,20,.45)";
    ctx.beginPath(); ctx.moveTo(cx - Rs, cy); ctx.lineTo(cx + Rs, cy); ctx.moveTo(cx, cy - Rs); ctx.lineTo(cx, cy + Rs); ctx.stroke(); ctx.setLineDash([]);

    // grade da esfera (meridianos e paralelos), bem leve
    for (let k = 0; k < 6; k++) { const t = k / 6 * Math.PI; stroke(circle([Math.cos(t), 0, Math.sin(t)], R), .07, 1, null); }
    for (const lat of [-.5, .5]) {
      const pts = []; const r = Math.sqrt(1 - lat * lat);
      for (let k = 0; k <= 96; k++) { const t = k / 96 * Math.PI * 2; pts.push(project([Math.cos(t) * r, lat, Math.sin(t) * r])); }
      stroke(pts, .07);
    }
    // órbitas: dois grandes círculos inclinados, com um satélite cada
    const orbits = [[.35, 1, .28], [-.55, .8, -.3]];
    orbits.forEach((n, k) => {
      const pts = circle(n, R * 1.04); stroke(pts, .7, 1);
      if (!reduced.matches) { const p = pts[Math.floor(((time / 1000) * (k ? -.05 : .04) % 1 + 1) % 1 * (pts.length - 1))];
        ctx.globalAlpha = p.z < 0 ? .35 : 1; ctx.fillStyle = CONFIG.satelite; ctx.beginPath(); ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
    });
    // anéis internos em volta da fagulha
    for (const rr of [.2, .42]) { const pts = circle([0, 1, 0], R * rr, 72); stroke(pts, .75, 1, null, false);
      for (const q of [0, 36]) { ctx.fillStyle = "#141414"; ctx.beginPath(); ctx.arc(pts[q].x, pts[q].y, 2.6, 0, Math.PI * 2); ctx.fill(); } }

    // projeção das tags
    proj = pos.map((p, i) => ({ ...project(p, R * (1 + .06 * Math.sqrt(G.nodes[i].count / maxCount))), i }));

    // raios pontilhados do centro às tags mais citadas
    ctx.setLineDash([1.5, 4]); ctx.lineWidth = 1;
    for (let i = 0; i < Math.min(6, proj.length); i++) { const p = proj[i]; ctx.strokeStyle = `rgba(20,20,20,${p.z < 0 ? .15 : .5})`; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(p.x, p.y); ctx.stroke(); }
    ctx.setLineDash([]);

    // fios (relações pelos corredores)
    for (const e of G.edges) {
      const on = lit >= 0 && (e.a === lit || e.b === lit);
      if (lit >= 0 && !on) { if (e.w < 2) continue; }
      const z = (proj[e.a].z + proj[e.b].z) / 2;
      let a = on ? .9 : lit >= 0 ? .04 : .03 + .09 * (e.w - 1);
      if (z < 0 && !on) a *= .35;
      const pts = arc(pos[e.a], pos[e.b], 8, R);
      ctx.strokeStyle = on ? `rgba(${CONFIG.acento},${a})` : `rgba(20,20,20,${a})`; ctx.lineWidth = on ? .9 + .35 * e.w : .7 + .3 * (e.w - 1);
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k].x, pts[k].y); ctx.stroke();
      if (on) { // seta pequena no meio do fio, como nas órbitas
        const from = e.a === lit ? pts : pts.slice().reverse(), p = from[5], q = from[4], ang = Math.atan2(p.y - q.y, p.x - q.x);
        ctx.fillStyle = `rgb(${CONFIG.acento})`; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-3.5, -3); ctx.lineTo(-3.5, 3); ctx.closePath(); ctx.fill(); ctx.restore();
      }
    }

    // pontos e nomes, de trás para a frente
    const order = proj.slice().sort((a, b) => a.z - b.z), labels = [];
    ctx.textBaseline = "middle";
    for (const p of order) {
      const n = G.nodes[p.i], isLit = p.i === lit, isNear = near.has(p.i), dim = lit >= 0 && !isLit && !isNear;
      const depth = clamp((p.z + 1) / 2, 0, 1), alpha = dim ? .14 : .22 + .78 * depth;
      const r = radius(n) * p.s;
      ctx.fillStyle = `rgba(20,20,20,${alpha})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      if (isLit) { ctx.strokeStyle = `rgb(${CONFIG.acento})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(p.x, p.y, r + 5, 0, Math.PI * 2); ctx.stroke(); }
      const showLabel = isLit || isNear || (!dim && (n.count > 1 ? p.z > -.35 : p.z > .45));
      if (!showLabel) continue;
      const fs = fontSize(n) * small * (isLit ? 1.15 : 1) * clamp(p.s, .85, 1.15);
      labels.push({ p, n, r, fs, isLit, a: isLit || isNear ? 1 : alpha, prio: (isLit ? 1e4 : 0) + (isNear ? 1e3 : 0) + n.count * 10 + p.z });
    }
    // nomes sem sobreposição: os mais importantes primeiro; os que batem em outro ficam de fora
    const placed = centerBox ? [centerBox] : [];
    labels.sort((x, y) => y.prio - x.prio);
    for (const L of labels) {
      ctx.font = `400 ${L.fs}px ${CONFIG.mono}`;
      const lines = splitLabel(L.n.name.toUpperCase());
      const w = Math.max(...lines.map(l => ctx.measureText(l).width)), h = lines.length * L.fs * 1.05;
      let right = L.p.x >= cx;   // o nome vai para fora da esfera, mas nunca para fora da tela
      if (right && L.p.x + L.r + 8 + w > W - 6) right = false; else if (!right && L.p.x - L.r - 8 - w < 6) right = true;
      const tx = L.p.x + (right ? 1 : -1) * (L.r + 6), box = { x: right ? tx - 2 : tx - w - 2, y: L.p.y - h / 2 - 2, w: w + 4, h: h + 4 };
      if (!L.isLit && placed.some(b => box.x < b.x + b.w && box.x + box.w > b.x && box.y < b.y + b.h && box.y + box.h > b.y)) continue;
      placed.push(box);
      ctx.textAlign = right ? "left" : "right";
      if (L.isLit) { ctx.fillStyle = "rgba(251,248,244,.92)"; ctx.fillRect(box.x, box.y, box.w, box.h); }
      ctx.fillStyle = `rgba(20,20,20,${L.a})`;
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
    if (!reduced.matches) {
      if (!drag) {
        const auto = fixed < 0 && hover < 0 ? CONFIG.giro : 0;
        M = mmul(rotAxis([0, 1, 0], (auto + spin[0]) * dt), M);
        if (spin[1]) M = mmul(rotAxis([1, 0, 0], spin[1] * dt), M);
        spin = spin.map(v => v * Math.pow(.08, dt));
      }
      // os corredores invisíveis derivam devagar; as tags acompanham
      drift = CONFIG.deriva * dt;
      anchors = anchors.map((a, k) => apply(rotAxis(anchorAxes[k], drift * (k % 2 ? 1 : -1)), a));
      relax(1, .18);
    }
    draw(time - t0);
  }

  /* ---------- interação ---------- */
  function pick(x, y) {
    let best = -1, bd = Infinity;
    for (const p of proj) {
      const n = G.nodes[p.i], r = Math.max(10, radius(n) * p.s + 6), d = Math.hypot(p.x - x, p.y - y);
      if (d < r && d - p.z * 6 < bd) { bd = d - p.z * 6; best = p.i; }
    }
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
      spin = [clamp(dx * .006 / dtt, -3, 3), clamp(dy * .006 / dtt, -3, 3)];
      drag.x = x; drag.y = y; drag.t = now;
      if (reduced.matches) draw(0);
      return;
    }
    const h = pick(x, y);
    if (h !== hover) { hover = h; canvas.classList.toggle("sobre", h >= 0); if (fixed < 0) readout(h); if (reduced.matches) draw(0); }
  });
  const end = e => {
    if (!drag || drag.id !== e.pointerId) return;
    const moved = drag.moved; drag = null; canvas.classList.remove("agarrando");
    if (!moved) { const [x, y] = local(e); select(pick(x, y)); }
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", e => { drag = null; canvas.classList.remove("agarrando"); });
  canvas.addEventListener("pointerleave", () => { if (!drag && hover >= 0) { hover = -1; canvas.classList.remove("sobre"); if (fixed < 0) readout(-1); } });
  const onKey = e => { if (e.key === "Escape" && fixed >= 0) select(-1); };
  addEventListener("keydown", onKey);

  function select(i) {
    fixed = i === fixed ? -1 : i; readout(fixed >= 0 ? fixed : hover);
    if (fixed >= 0) { const n = G.nodes[fixed]; $("aviso").textContent = `${n.name}: ${n.count} books, ${n.links.length} relations`; }
    if (reduced.matches) draw(0);
  }
  function readout(i) {
    const el = $("leitura");
    if (i < 0) { el.hidden = true; el.innerHTML = ""; return; }
    const n = G.nodes[i], url = (host.getAttribute("busca") || CONFIG.busca) + encodeURIComponent(n.name);
    el.hidden = false;
    el.innerHTML = `${fixed === i ? "Selected" : "Tag"}<span class="nome">${esc(n.name)}</span>${n.count} book${n.count > 1 ? "s" : ""} · ${n.links.length} relations${fixed === i ? `<br><a href="${esc(url)}">See books ${ICON_OUT}</a>` : ""}`;
  }
  function keys() {
    const box = $("teclas");
    box.innerHTML = G.nodes.map(n => `<button type="button" data-i="${n.i}">${esc(n.name)}, ${n.count} books</button>`).join("");
    box.addEventListener("focusin", e => { const b = e.target.closest("button"); if (b) { hover = Number(b.dataset.i); readout(hover); } });
    box.addEventListener("focusout", () => { hover = -1; if (fixed < 0) readout(-1); });
    box.addEventListener("click", e => { const b = e.target.closest("button"); if (b) select(Number(b.dataset.i)); });
  }

  /* ---------- início ---------- */
  const ro = new ResizeObserver(() => { resize(); if (G) draw(performance.now() - t0); });
  const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; });
  async function init() {
    resize(); ro.observe(box); io.observe(box);
    try {
      const url = host.getAttribute("csv") || CONFIG.csv;
      const r = await fetch(url, { cache: "no-cache" }); if (!r.ok) throw Error("HTTP " + r.status);
      G = buildGraph(parseCSV(await r.text()));
      if (!G.nodes.length) throw Error("No tags");
    } catch (err) {
      console.warn("mapa:", err); $("carregando").textContent = "[ the map could not be loaded ]"; return;
    }
    maxCount = G.nodes[0].count;
    await document.fonts?.load(`400 12px ${CONFIG.mono}`).catch(() => {});
    layout(); keys();
    $("contagem").innerHTML = `${G.nodes.length} tags · ${G.edges.length} relations<br>${G.nBooks} books`;
    $("carregando").remove();
    raf = requestAnimationFrame(frame);
  }
  init();
  return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener("keydown", onKey); };
}

class OcpMapa extends HTMLElement {
  connectedCallback() { if (!this._destroy) this._destroy = mount(this); }
  disconnectedCallback() { if (this._destroy) { this._destroy(); this._destroy = null; } }
}
if (!customElements.get("ocp-mapa")) customElements.define("ocp-mapa", OcpMapa);
})();
