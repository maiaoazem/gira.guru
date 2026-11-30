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

   As cartas ficam numa roda: dá para puxar (arrastar), rolar ou usar as setas
   do teclado. A roda é infinita: as cartas se repetem. Embaixo da roda, a carta
   do centro mostra as línguas, a hipótese ("Maybe it's time for…") e o botão Open.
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
  overflow-x:clip;
  --fundo:#fbf8f4; --papel:#fbf8f4; --branco:#ffffff; --tinta:#141414; --texto-suave:#5c5852; --mata:#1b211d;
  --ouro-vivo:#ffc414;
  --grotesca:"Instrument Sans","Helvetica Neue",Arial,sans-serif;
  --serifa:"Cormorant Garamond",Garamond,Georgia,serif;
  --mono:"Courier Prime","Courier New",monospace;
  --tempo-abre:700ms; --tempo-fecha:450ms;
  --curva-portal:cubic-bezier(0.7,0,0.2,1); --curva-pouso:cubic-bezier(0.2,0.7,0.2,1);
  --larg:340px; --raio:3200px;
  display:block;background:var(--fundo);color:var(--tinta);
  font-family:var(--grotesca);font-size:17px;line-height:1.45;-webkit-font-smoothing:antialiased;
}
*{box-sizing:border-box;margin:0;padding:0;font-family:inherit}

/* a roda só corta nas laterais: para baixo as cartas passam por cima de tudo */
.roda{position:relative;z-index:5;height:var(--alt-roda,600px);transition:height 300ms var(--curva-pouso);overflow-x:clip;overflow-y:visible;touch-action:pan-y;
  cursor:grab;user-select:none;-webkit-user-select:none;outline:none}
.roda.puxando{cursor:grabbing}
.roda:focus-visible{box-shadow:inset 0 0 0 1px var(--tinta)}

/* ---------- carta (referência: cartões do Google Labs) em formato de pasta ---------- */
.carta{position:absolute;left:50%;top:24px;width:var(--larg);margin-left:calc(var(--larg) / -2);
  transform-origin:50% var(--raio);will-change:transform;
  display:block;text-decoration:none;color:var(--tinta);-webkit-user-drag:none}
.carta:focus-visible{outline:2px solid var(--tinta);outline-offset:6px;border-radius:30px}
/* a roda gira a carta; o corpo encolhe a partir do topo (as de fora ficam menores, sem descer) */
.corpo{transform-origin:50% 0;transition:transform 120ms linear}
/* borda fina: o degradê dos realms, correndo devagar (aba e corpo no mesmo compasso) */
.borda{padding:4px;border-radius:30px;background:linear-gradient(90deg in oklch,var(--g)) 0 0 / calc(var(--larg) * 3) 100% repeat-x;
  animation:corre 14s linear infinite;box-shadow:0 14px 34px -22px rgba(20,20,20,.35)}
@keyframes corre{to{background-position:calc(var(--larg) * -3) 0}}
.miolo{background:var(--branco);border-radius:26px;padding:14px 14px 0;display:flex;flex-direction:column}

.imagem{position:relative;aspect-ratio:4/3;background:var(--fundo);overflow:hidden;border-radius:18px}
.imagem img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}
.imagem .sem{position:absolute;inset:0;display:flex;align-items:flex-end;padding:12px;font-family:var(--mono);font-size:12px}

.textos{padding:20px 8px 26px}
.titulo{font-size:36px;line-height:1;font-weight:500;letter-spacing:-.035em}
.pergunta{margin-top:12px;font-size:19px;line-height:1.36;color:var(--texto-suave)}
.pergunta mark{background:transparent;color:inherit;transition:background var(--tempo-fecha) var(--curva-pouso),color var(--tempo-fecha) var(--curva-pouso);padding:0 .12em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
/* o destaque só aparece na carta do centro */
.carta[data-centro] .pergunta mark{background:var(--t);color:var(--tinta);transition-duration:var(--tempo-abre)}

/* ---------- embaixo: a carta do centro ---------- */
.info{position:relative;z-index:1;display:grid;justify-items:center;gap:14px;max-width:620px;margin:0 auto;padding:4px 24px 48px;text-align:center;
  transition:opacity 260ms var(--curva-pouso),transform 260ms var(--curva-pouso)}
.info.troca{opacity:0;transform:translateY(6px)}
.linguas{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 6px;list-style:none}
.linguas li{display:flex;align-items:center;height:28px;padding:0 26px 1px 12px;background:var(--t);color:var(--tinta);
  clip-path:polygon(0 0,100% 0,calc(100% - 16px) 100%,0 100%);font-size:12px;font-weight:500;letter-spacing:.12em;text-transform:uppercase}
.hipotese{font-family:var(--serifa);font-style:italic;font-size:clamp(24px,3vw,32px);line-height:1.1;font-weight:500;min-height:2.2em}
.abrir{display:inline-flex;align-items:center;gap:10px;height:40px;padding:0 20px;border:1px solid var(--tinta);border-radius:999px;
  color:var(--tinta);text-decoration:none;font-size:14px;font-weight:500;letter-spacing:.02em;
  transition:background 250ms var(--curva-pouso),color 250ms var(--curva-pouso)}
.abrir svg{width:18px;height:10px;stroke:currentColor;fill:none;stroke-width:1.4;transition:transform 250ms var(--curva-pouso)}
.abrir:hover{background:var(--mata);color:var(--ouro-vivo)}
.abrir:hover svg{transform:translateX(3px)}
.abrir[hidden]{display:none}
.vazio{padding:80px 24px;text-align:center;font-family:var(--serifa);font-style:italic;font-size:26px}
@media (prefers-reduced-motion:reduce){.borda{animation:none}}
`;

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const NOME_LINGUA = { PT: "PT-BR", EN: "ENG", ES: "ESP" };
const COR_LINGUA = { PT: "#c3f5a6", EN: "#e0c9ff", ES: "#9ff4ef" };

// [trecho] na pergunta vira destaque (um "[" sem par destaca até o fim)
const destacar = q => esc(q).replace(/\[\s*([^\[\]]+?)\s*(\]|\[|$)/g, "<mark>$1</mark>");
// a "/" da hipótese quebra a linha
const quebrar = t => esc(t).split(/\s*\/\s*/).join("<br>");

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

  carta(h) {
    const cores = h.realms.length ? h.realms : [{ ...REALM_OUTRO, nome: "" }];
    const g = cores.length === 1 ? [cores[0].tv, cores[0].t, cores[0].tv, cores[0].t, cores[0].tv]
      : [...cores.map(r => r.tv), ...cores.map(r => r.tv), cores[0].tv];
    const a = document.createElement(h.link ? "a" : "div");
    a.className = "carta";
    if (h.link) { a.href = h.link; a.target = "_blank"; a.rel = "noopener"; a.draggable = false; }
    a.setAttribute("aria-label", `${h.titulo} — ${h.pergunta}`);
    a.style.setProperty("--g", g.join(","));
    a.innerHTML = `<div class="corpo"><div class="borda"><div class="miolo">
      <div class="imagem">${h.imagem ? `<img src="${esc(h.imagem)}" alt="" loading="lazy" draggable="false">` : `<div class="sem">${esc(h.cod)}</div>`}</div>
      <div class="textos"><h3 class="titulo">${esc(h.titulo)}</h3><p class="pergunta" style="--t:${cores[0].t}">${destacar(h.pergunta)}</p></div>
    </div></div></div>`;
    a._h = h;
    return a;
  }

  montar(lista) {
    if (!lista.length) { this.root.querySelector(".vazio").textContent = "No hypotheses yet."; return; }
    this.lista = lista;
    this.root.innerHTML = `<style>${ESTILO}</style>
      <div class="roda" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Hypotheses — drag, scroll or use the arrow keys"></div>
      <div class="info" aria-live="polite">
        <a class="abrir" target="_blank" rel="noopener">Open <svg viewBox="0 0 18 10"><path d="M1 5h16M13 1l4 4-4 4"/></svg></a>
        <ul class="linguas" aria-label="Languages"></ul>
        <p class="hipotese"></p>
      </div>`;
    this.roda = this.root.querySelector(".roda");
    this.info = this.root.querySelector(".info");
    this.vivas = new Map();
    this.pos = 0; this.alvo = 0; this.vel = 0; this.atual = -1;
    this.eventos();
    this.medir();
    new ResizeObserver(() => { const l = this.larg; this.medir(); if (l !== this.larg) { this.vivas.forEach(el => el.remove()); this.vivas.clear(); } this.desenhar(); }).observe(this);
    this.desenhar();
  }

  medir() {
    const estreito = innerWidth <= 640;
    this.larg = estreito ? Math.min(300, Math.round(innerWidth * .8)) : 340;
    this.raio = estreito ? 2000 : 3200;
    this.style.setProperty("--larg", this.larg + "px");
    this.style.setProperty("--raio", this.raio + "px");
    this.passo = (this.larg + 30) / this.raio;
    this.alcance = Math.ceil((this.roda.clientWidth / 2) / (this.larg + 30)) + 2;
  }

  // a roda acompanha a altura da carta do centro: os botões ficam logo abaixo dela
  ajustarAltura() {
    const c = this.vivas.get(Math.round(this.pos));
    if (c && c.offsetHeight) this.roda.style.setProperty("--alt-roda", (c.offsetHeight + 24 + 28) + "px");
  }

  mostrar(h) {
    const trocar = () => {
      this.info.querySelector(".linguas").innerHTML = h.lingua.partes.map(p => `<li style="--t:${COR_LINGUA[p]}">${NOME_LINGUA[p]}</li>`).join("");
      this.info.querySelector(".hipotese").innerHTML = quebrar(h.hipotese);
      const a = this.info.querySelector(".abrir");
      a.hidden = !h.link; if (h.link) { a.href = h.link; a.setAttribute("aria-label", "Open " + h.titulo); }
      this.info.classList.remove("troca");
    };
    if (this.atual === -1) return trocar();
    this.info.classList.add("troca");
    clearTimeout(this._troca); this._troca = setTimeout(trocar, 200);
  }

  desenhar() {
    const n = this.lista.length, base = Math.floor(this.pos), precisa = new Set();
    let nova = false;
    for (let j = -this.alcance; j <= this.alcance; j++) {
      const k = base + j; precisa.add(k);
      let el = this.vivas.get(k);
      if (!el) { el = this.carta(this.lista[((k % n) + n) % n]); this.vivas.set(k, el); this.roda.appendChild(el); nova = true; }
      const d = k - this.pos, ang = d * this.passo * 180 / Math.PI, perto = Math.min(1, Math.abs(d));
      el.style.transform = `rotate(${ang}deg)`;
      el.firstElementChild.style.transform = `scale(${1 - .16 * perto})`;
      el.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
      el.tabIndex = Math.abs(d) < .5 ? 0 : -1;
      el.toggleAttribute("data-centro", Math.abs(d) < .5);
      el._k = k;
    }
    for (const [k, el] of this.vivas) if (!precisa.has(k)) { el.remove(); this.vivas.delete(k); }
    const atual = ((Math.round(this.pos) % n) + n) % n;
    if (atual !== this.atual) { this.mostrar(this.lista[atual]); this.atual = atual; }
    if (nova || Math.round(this.pos) !== this._altK) { this._altK = Math.round(this.pos); this.ajustarAltura(); }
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
    const r = this.roda, L = () => this.larg + 30; let ultX = 0, ultT = 0, andou = 0, id = null;
    r.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      id = e.pointerId; ultX = e.clientX; ultT = performance.now(); andou = 0;
      this.puxando = true; this.vel = 0; this.animar();
    });
    r.addEventListener("pointermove", e => {
      if (!this.puxando || e.pointerId !== id) return;
      const dx = e.clientX - ultX, t = performance.now();
      andou += Math.abs(dx);
      if (andou > 6 && !r.classList.contains("puxando")) { r.classList.add("puxando"); try { r.setPointerCapture(id); } catch (_) {} }
      this.pos -= dx / L();
      this.vel = -dx / L() / Math.max(1, (t - ultT) / 16);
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
    // o primeiro clique traz a carta para o centro; na carta do centro, o clique abre o link
    r.addEventListener("click", e => {
      if (this._arrastou) { e.preventDefault(); e.stopPropagation(); this._arrastou = false; return; }
      const c = e.composedPath().find(n => n.classList && n.classList.contains("carta"));
      if (c && !c.hasAttribute("data-centro")) { e.preventDefault(); this.vel = 0; this.alvo = c._k; this.animar(); }
    }, true);
    r.addEventListener("dragstart", e => e.preventDefault());
    let espera;
    r.addEventListener("wheel", e => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!d) return;
      e.preventDefault(); this.vel = 0;
      this.pos += d / L(); this.alvo = this.pos;
      clearTimeout(espera); espera = setTimeout(() => { this.alvo = Math.round(this.pos); this.animar(); }, 120);
      this.animar();
    }, { passive: false });
    r.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") { e.preventDefault(); this.ir(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); this.ir(-1); }
    });
  }
}

if (!customElements.get("ocp-hipoteses")) customElements.define("ocp-hipoteses", Hipoteses);
})();
