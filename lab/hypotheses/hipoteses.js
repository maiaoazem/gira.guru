/* =====================================================================
   Módulo de hipóteses (experiments) · Outra Coisa é Possível
   Arquivo único: estilo, comportamento e leitura do CSV.

   Uso em qualquer página da gira.:

     <ocp-hipoteses></ocp-hipoteses>
     <script src="/lab/hypotheses/hipoteses.js?v=1" defer></script>

   Atributos de <ocp-hipoteses>:
     fonte="/lab/h.csv"   de onde vêm as hipóteses (padrão: /lab/h.csv)

   CSV: #,Title,Question,Hypothesis,realm,language,image,link
     realm     → um ou mais, separados por ";" (Futures Design; Creative Strategy;
                 Cultural Research; Narrative Storytelling)
     language  → PT-BR, ENG, ESP, BI (ENG + PT-BR) ou TRI (os três)
     image     → nome do arquivo em /lab/repo/images/ (ou um endereço completo)
     link      → abre em outra aba ao clicar na carta

   As cartas ficam numa roda: dá para puxar (arrastar), rolar, usar as setas
   ou o teclado. A roda é infinita: as cartas se repetem.
   Ao atualizar este arquivo, troque o número de ?v= nas páginas que o chamam.
   ===================================================================== */
(() => {
const FONTES = "/lab/signals-hub/fonts/";
const IMAGENS = "/lab/repo/images/";

if (!document.getElementById("ocp-sinais-fontes") && !document.getElementById("ocp-hip-fontes")) {
  const f = document.createElement("style"); f.id = "ocp-hip-fontes";
  f.textContent = `@font-face{font-family:"Instrument Sans";src:url("${FONTES}InstrumentSans-Variable.woff2") format("woff2");font-weight:400 700;font-stretch:75% 100%;font-style:normal;font-display:block}
@font-face{font-family:"Cormorant Garamond";src:url("${FONTES}CormorantGaramond-Italic-Variable.woff2") format("woff2");font-weight:300 700;font-style:italic;font-display:swap}
@font-face{font-family:"Courier Prime";src:url("${FONTES}CourierPrime-Regular.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}`;
  document.head.appendChild(f);
}

// os quatro realms da gira. (mesmas cores do módulo de projetos)
const REALMS = [
  { re: /futur/i,               nome: "Futures Design",         t: "#ffc4e1", tv: "#ff3d9a", tipo: "#b0105f" },
  { re: /strateg|estrat/i,      nome: "Creative Strategy",      t: "#ffbfb5", tv: "#ff3b2f", tipo: "#b01f14" },
  { re: /research|pesquisa/i,   nome: "Cultural Research",      t: "#c7d0ff", tv: "#2a3cff", tipo: "#1a2ad6" },
  { re: /narrat|story/i,        nome: "Narrative Storytelling", t: "#ffe78f", tv: "#ffc414", tipo: "#7a5800" },
];
const REALM_OUTRO = { t: "#9ff4ef", tv: "#00d2d3", tipo: "#00626a" };
const realmDe = s => { const r = REALMS.find(r => r.re.test(s)); return r ? { ...r } : { ...REALM_OUTRO, nome: s }; };

// a "mana": a língua. Cada língua tem sua cor; BI e TRI juntam as delas.
const LINGUAS = {
  PT:  { cor: "#2fcf5a", sigla: "PT" },
  EN:  { cor: "#a855ff", sigla: "EN" },
  ES:  { cor: "#00d2d3", sigla: "ES" },
};
function linguaDe(s) {
  const v = String(s || "").toUpperCase().replace(/\s/g, "");
  if (v.startsWith("TRI")) return { sigla: "TRI", partes: ["EN", "PT", "ES"], nome: "English · Português · Español" };
  if (v.startsWith("BI"))  return { sigla: "BI",  partes: ["EN", "PT"], nome: "English · Português" };
  if (v.startsWith("PT"))  return { sigla: "PT",  partes: ["PT"], nome: "Português (BR)" };
  if (v.startsWith("ES"))  return { sigla: "ES",  partes: ["ES"], nome: "Español" };
  return { sigla: "EN", partes: ["EN"], nome: "English" };
}

// CSV com aspas
function lerCSV(txt) {
  const linhas = []; let campo = "", linha = [], q = false;
  txt = txt.replace(/^﻿/, "");
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) {
      if (c === '"') { if (txt[i + 1] === '"') { campo += '"'; i++; } else q = false; }
      else campo += c;
    } else if (c === '"') q = true;
    else if (c === ",") { linha.push(campo); campo = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && txt[i + 1] === "\n") i++;
      linha.push(campo); campo = "";
      if (linha.some(x => x.trim())) linhas.push(linha);
      linha = [];
    } else campo += c;
  }
  linha.push(campo); if (linha.some(x => x.trim())) linhas.push(linha);
  if (!linhas.length) return [];
  const cab = linhas.shift().map(h => h.trim().toLowerCase());
  const col = nome => cab.findIndex(h => h === nome || h.startsWith(nome));
  const ix = { cod: cab.indexOf("#") >= 0 ? cab.indexOf("#") : col("code"), titulo: col("title"), pergunta: col("question"),
    hipotese: col("hypothesis"), realm: col("realm"), lingua: col("language"), imagem: col("image"), link: col("link") };
  const v = (l, k) => (ix[k] >= 0 ? (l[ix[k]] || "").trim() : "");
  return linhas.map(l => ({
    cod: v(l, "cod"), titulo: v(l, "titulo"), pergunta: v(l, "pergunta"), hipotese: v(l, "hipotese"),
    realms: v(l, "realm").split(/[;|]/).map(s => s.trim()).filter(Boolean).map(realmDe),
    lingua: linguaDe(v(l, "lingua")),
    imagem: (s => !s ? "" : /^(https?:)?\/\//.test(s) || s.startsWith("/") ? s : IMAGENS + s)(v(l, "imagem")),
    link: v(l, "link"),
  })).filter(h => h.titulo || h.pergunta);
}

const ESTILO = `
:host{
  --fundo:#fbf8f4; --papel:#fbf8f4; --tinta:#141414; --texto-suave:#5c5852; --mata:#1b211d;
  --ouro-vivo:#ffc414;
  --grotesca:"Instrument Sans","Helvetica Neue",Arial,sans-serif;
  --serifa:"Cormorant Garamond",Garamond,Georgia,serif;
  --mono:"Courier Prime","Courier New",monospace;
  --tempo-abre:700ms; --tempo-fecha:450ms;
  --curva-portal:cubic-bezier(0.7,0,0.2,1); --curva-pouso:cubic-bezier(0.2,0.7,0.2,1);
  --larg:340px; --alt:600px; --raio:2400px;
  display:block;background:var(--fundo);color:var(--tinta);
  font-family:var(--grotesca);font-size:17px;line-height:1.45;-webkit-font-smoothing:antialiased;
}
*{box-sizing:border-box;margin:0;padding:0;font-family:inherit}

.roda{position:relative;height:calc(var(--alt) + 130px);overflow:hidden;touch-action:pan-y;
  cursor:grab;user-select:none;-webkit-user-select:none;outline:none;padding-top:28px}
.roda.puxando{cursor:grabbing}
.roda:focus-visible{box-shadow:inset 0 0 0 1px var(--tinta)}

/* ---------- carta ---------- */
.carta{position:absolute;left:50%;top:28px;width:var(--larg);height:var(--alt);margin-left:calc(var(--larg) / -2);
  transform-origin:50% var(--raio);will-change:transform;
  display:block;text-decoration:none;color:var(--tinta);-webkit-user-drag:none}
.carta:focus-visible{outline:2px solid var(--tinta);outline-offset:6px}

/* borda: o degradê animado dos realms */
.borda{position:absolute;inset:0;padding:9px;background:linear-gradient(90deg in oklch,var(--g));background-size:300% 300%;
  animation:corre 9s linear infinite;box-shadow:0 18px 40px -18px rgba(20,20,20,.45);
  transition:box-shadow var(--tempo-fecha) var(--curva-pouso)}
.carta:hover .borda{box-shadow:0 26px 50px -16px rgba(20,20,20,.55)}
@keyframes corre{0%{background-position:0% 50%}100%{background-position:150% 50%}}
.miolo{position:relative;height:100%;background:var(--papel);display:flex;flex-direction:column;overflow:hidden;
  box-shadow:inset 0 0 0 1px var(--tinta)}

/* topo: título + mana */
.topo{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:14px 14px 10px 16px}
.titulo{font-size:31px;line-height:.96;font-weight:500;letter-spacing:-.035em;font-stretch:86%;padding-top:4px}
.mana{position:relative;flex:0 0 auto;width:54px;height:54px;border-radius:50%;display:grid;place-items:center;
  background:conic-gradient(from -90deg,var(--m));box-shadow:0 0 0 2px var(--tinta),inset 0 0 0 5px var(--papel),inset 0 0 0 6px var(--tinta)}
.mana span{position:relative;z-index:1;min-width:30px;padding:3px 4px 2px;background:var(--tinta);color:var(--papel);
  font-family:var(--mono);font-size:12px;line-height:1;text-align:center;letter-spacing:.04em}
.mana::after{content:"";position:absolute;inset:5px;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 70%,rgba(255,255,255,.55) 80%,transparent 90%);
  animation:brilho 5s linear infinite;mix-blend-mode:soft-light}
@keyframes brilho{to{transform:rotate(1turn)}}

/* imagem com recorte de pasta de arquivo */
.pasta{position:relative;margin:0 14px;flex:0 0 auto}
.aba{display:inline-flex;align-items:flex-end;height:24px;padding:0 26px 4px 10px;background:var(--tinta);color:var(--papel);
  font-family:var(--mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase;
  clip-path:polygon(0 0,calc(100% - 16px) 0,100% 100%,0 100%)}
.imagem{position:relative;aspect-ratio:16/10;background:var(--c1);overflow:hidden;
  clip-path:polygon(0 0,100% 0,100% calc(100% - 22px),calc(100% - 22px) 100%,0 100%)}
.imagem img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;
  transition:filter var(--tempo-fecha) var(--curva-portal)}
.imagem::after{content:"";position:absolute;inset:0;background:var(--c1tipo);mix-blend-mode:multiply;opacity:0;pointer-events:none;
  transition:opacity var(--tempo-fecha) var(--curva-portal)}
.carta:hover .imagem img,.carta:focus-visible .imagem img{filter:grayscale(1) contrast(1.1) brightness(1.15);transition-duration:var(--tempo-abre)}
.carta:hover .imagem::after,.carta:focus-visible .imagem::after{opacity:1;transition-duration:var(--tempo-abre)}
.imagem .sem{position:absolute;inset:0;display:flex;align-items:flex-end;padding:12px;font-family:var(--mono);font-size:12px}

/* realms: linhas no meio, com o degradê correndo */
.realms{padding:12px 14px 0}
.linhas{display:grid;gap:3px}
.linha{height:6px;background:linear-gradient(90deg in oklch,var(--t),var(--tv),var(--t),var(--tv),var(--t));background-size:200% 100%;
  animation:corre 6s linear infinite;animation-delay:var(--atraso,0s)}
.nomes{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:8px;font-size:11px;line-height:1.2;font-weight:500;letter-spacing:.12em;text-transform:uppercase}
.nomes span{display:inline-flex;align-items:center;gap:6px}
.nomes i{width:9px;height:9px;background:var(--tv)}

/* textos */
.textos{flex:1;display:flex;flex-direction:column;gap:10px;padding:14px 16px 0;min-height:0}
.pergunta{font-size:18px;line-height:1.28;font-weight:500;letter-spacing:-.01em}
.hipotese{font-family:var(--serifa);font-style:italic;font-size:22px;line-height:1.12;font-weight:500}

/* pé: o código */
.pe{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto;padding:9px 16px 10px;
  border-top:1px solid var(--tinta);font-family:var(--mono);font-size:13px}
.pe .abre{display:inline-flex;align-items:center;gap:6px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--texto-suave)}
.carta:hover .pe{background:var(--mata);color:var(--ouro-vivo)}
.carta:hover .pe .abre{color:var(--papel)}
.pe{transition:background 250ms var(--curva-pouso),color 250ms var(--curva-pouso)}

/* ---------- controles ---------- */
.ctrl{display:flex;align-items:center;justify-content:center;gap:18px;padding:0 16px 40px}
.setas{display:flex;border:1px solid var(--tinta)}
.setas button{width:48px;height:34px;border:0;background:none;color:var(--tinta);cursor:pointer;display:grid;place-items:center}
.setas button + button{border-left:1px solid var(--tinta)}
.setas button:hover{background:var(--mata);color:var(--ouro-vivo)}
.setas svg{width:18px;height:10px;stroke:currentColor;fill:none;stroke-width:1.4}
.cont{font-family:var(--mono);font-size:13px;color:var(--texto-suave);min-width:120px;text-align:center}
.vazio{padding:80px 24px;text-align:center;font-family:var(--serifa);font-style:italic;font-size:26px}
@media (prefers-reduced-motion:reduce){.borda,.linha,.mana::after{animation:none}}
`;

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

class Hipoteses extends HTMLElement {
  connectedCallback() {
    if (this._ok) return; this._ok = true;
    this.root = this.attachShadow({ mode: "open" });
    this.root.innerHTML = `<style>${ESTILO}</style><div class="vazio">…</div>`;
    const fonte = this.getAttribute("fonte") || "/lab/h.csv";
    fetch(fonte, { cache: "no-cache" }).then(r => r.ok ? r.text() : Promise.reject(r.status))
      .then(t => this.montar(lerCSV(t)))
      .catch(() => { this.root.querySelector(".vazio").textContent = "Hypotheses could not be loaded."; });
  }

  carta(h, i) {
    const cores = h.realms.length ? h.realms : [{ ...REALM_OUTRO, nome: "" }];
    const g = cores.length === 1 ? [cores[0].tv, cores[0].t, cores[0].tv, cores[0].t, cores[0].tv]
      : [...cores.map(r => r.tv), ...cores.map(r => r.tv), cores[0].tv];
    const partes = h.lingua.partes, fatia = 100 / partes.length;
    const m = partes.map((p, k) => `${LINGUAS[p].cor} ${k * fatia}% ${(k + 1) * fatia}%`).join(",");
    const a = document.createElement(h.link ? "a" : "div");
    a.className = "carta";
    if (h.link) { a.href = h.link; a.target = "_blank"; a.rel = "noopener"; a.draggable = false; }
    a.setAttribute("aria-label", `${h.titulo} — ${h.pergunta}`);
    a.style.cssText = `--g:${g.join(",")};--c1:${cores[0].tv};--c1tipo:${cores[0].tipo}`;
    a.innerHTML = `<div class="borda"><div class="miolo">
      <div class="topo"><h3 class="titulo">${esc(h.titulo)}</h3>
        <div class="mana" style="--m:${m}" title="${esc(h.lingua.nome)}"><span>${h.lingua.sigla}</span></div></div>
      <div class="pasta"><div class="aba">experiment</div>
        <div class="imagem">${h.imagem ? `<img src="${esc(h.imagem)}" alt="" loading="lazy" draggable="false">` : `<div class="sem">${esc(h.cod)}</div>`}</div></div>
      <div class="realms"><div class="linhas">${cores.map((r, k) => `<div class="linha" style="--t:${r.t};--tv:${r.tv};--atraso:${-k * 1.3}s"></div>`).join("")}</div>
        <div class="nomes">${cores.filter(r => r.nome).map(r => `<span style="--tv:${r.tv}"><i></i>${esc(r.nome)}</span>`).join("")}</div></div>
      <div class="textos"><p class="pergunta">${esc(h.pergunta)}</p>${h.hipotese ? `<p class="hipotese">${esc(h.hipotese)}</p>` : ""}</div>
      <div class="pe"><span>${esc(h.cod)}</span>${h.link ? `<span class="abre">open ↗</span>` : ""}</div>
    </div></div>`;
    return a;
  }

  montar(lista) {
    if (!lista.length) { this.root.querySelector(".vazio").textContent = "No hypotheses yet."; return; }
    this.lista = lista;
    this.root.innerHTML = `<style>${ESTILO}</style>
      <div class="roda" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Hypotheses — drag, scroll or use the arrow keys"></div>
      <div class="ctrl">
        <div class="setas"><button type="button" data-d="-1" aria-label="Previous"><svg viewBox="0 0 18 10"><path d="M17 5H1M5 1L1 5l4 4"/></svg></button><button type="button" data-d="1" aria-label="Next"><svg viewBox="0 0 18 10"><path d="M1 5h16M13 1l4 4-4 4"/></svg></button></div>
        <span class="cont"></span>
      </div>`;
    this.roda = this.root.querySelector(".roda");
    this.contador = this.root.querySelector(".cont");
    this.vivas = new Map();     // índice na roda → elemento
    this.pos = 0; this.alvo = 0; this.vel = 0;
    this.eventos();
    this.medir();
    new ResizeObserver(() => { this.medir(); this.desenhar(); }).observe(this);
    this.desenhar();
  }

  medir() {
    const estreito = innerWidth <= 640;
    this.larg = estreito ? Math.min(300, Math.round(innerWidth * .8)) : 340;
    this.raio = estreito ? 1900 : 2900;
    this.style.setProperty("--larg", this.larg + "px");
    this.style.setProperty("--alt", (estreito ? 560 : 600) + "px");
    this.style.setProperty("--raio", this.raio + "px");
    this.passo = (this.larg + 34) / this.raio;                       // radianos entre cartas
    this.alcance = Math.ceil((this.roda.clientWidth / 2) / (this.larg + 34)) + 2;
  }

  desenhar() {
    const n = this.lista.length, base = Math.floor(this.pos), precisa = new Set();
    for (let j = -this.alcance; j <= this.alcance; j++) {
      const k = base + j; precisa.add(k);
      let el = this.vivas.get(k);
      if (!el) { el = this.carta(this.lista[((k % n) + n) % n], k); this.vivas.set(k, el); this.roda.appendChild(el); }
      const d = k - this.pos, ang = d * this.passo * 180 / Math.PI, perto = Math.max(0, 1 - Math.abs(d) * .12);
      el.style.transform = `rotate(${ang}deg) scale(${.9 + .1 * perto})`;
      el.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
      el.style.opacity = String(Math.max(.25, perto + .2));
      el.tabIndex = Math.abs(d) < .5 ? 0 : -1;
    }
    for (const [k, el] of this.vivas) if (!precisa.has(k)) { el.remove(); this.vivas.delete(k); }
    const atual = ((Math.round(this.pos) % n) + n) % n;
    this.contador.textContent = `${String(atual + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")} hypotheses`;
  }

  animar() {
    if (this._raf) return;
    const passo = () => {
      if (!this.puxando) {
        if (Math.abs(this.vel) > .002) { this.pos += this.vel; this.vel *= .93; this.alvo = Math.round(this.pos + this.vel * 8); }
        else { this.vel = 0; this.pos += (this.alvo - this.pos) * .14; }
      }
      this.desenhar();
      if (this.puxando || this.vel || Math.abs(this.alvo - this.pos) > .001) this._raf = requestAnimationFrame(passo);
      else { this.pos = this.alvo; this.desenhar(); this._raf = 0; }
    };
    this._raf = requestAnimationFrame(passo);
  }

  ir(d) { this.vel = 0; this.alvo = Math.round(this.alvo) + d; this.animar(); }

  eventos() {
    const r = this.roda; let x0 = 0, ultX = 0, ultT = 0, andou = 0, id = null;
    r.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      id = e.pointerId; x0 = ultX = e.clientX; ultT = performance.now(); andou = 0;
      this.puxando = true; this.vel = 0; this.animar();
    });
    r.addEventListener("pointermove", e => {
      if (!this.puxando || e.pointerId !== id) return;
      const dx = e.clientX - ultX, t = performance.now();
      andou += Math.abs(dx);
      if (andou > 6 && !r.classList.contains("puxando")) { r.classList.add("puxando"); try { r.setPointerCapture(id); } catch (_) {} }
      this.pos -= dx / (this.larg + 34);
      this.vel = -dx / (this.larg + 34) / Math.max(1, (t - ultT) / 16);
      ultX = e.clientX; ultT = t;
    });
    const solta = e => {
      if (!this.puxando || (e && e.pointerId !== id)) return;
      this.puxando = false; r.classList.remove("puxando");
      if (performance.now() - ultT > 80) this.vel = 0;
      this.vel = Math.max(-.6, Math.min(.6, this.vel));
      this.alvo = Math.round(this.pos + this.vel * 8);
      this._arrastou = andou > 6;
      this.animar();
    };
    r.addEventListener("pointerup", solta); r.addEventListener("pointercancel", solta); r.addEventListener("lostpointercapture", solta);
    // um arrasto não abre o link
    r.addEventListener("click", e => { if (this._arrastou) { e.preventDefault(); e.stopPropagation(); this._arrastou = false; } }, true);
    r.addEventListener("dragstart", e => e.preventDefault());
    // rolar (trackpad / roda do mouse)
    let acum = 0, espera;
    r.addEventListener("wheel", e => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!d) return;
      e.preventDefault(); this.vel = 0;
      this.pos += d / (this.larg + 34); acum += d;
      clearTimeout(espera); espera = setTimeout(() => { this.alvo = Math.round(this.pos); acum = 0; this.animar(); }, 120);
      this.alvo = this.pos; this.animar();
    }, { passive: false });
    r.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") { e.preventDefault(); this.ir(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); this.ir(-1); }
    });
    this.root.querySelectorAll(".setas button").forEach(b => b.addEventListener("click", () => this.ir(+b.dataset.d)));
  }
}

if (!customElements.get("ocp-hipoteses")) customElements.define("ocp-hipoteses", Hipoteses);
})();
