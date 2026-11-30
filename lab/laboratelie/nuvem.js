/* =====================================================================
   Nuvem de atuação · laborateliê · Outra Coisa é Possível
   Os quatro realms da gira., ligados aos tipos de projeto e às categorias dos reconhecimentos.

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
   Tempos: DUR (pontos) e DUR_PROJ (projetos), em montar().
   Embaixo, um letreiro com as categorias de reconhecimento, imagens e 🏆 {n}X (vitórias por categoria).
   ===================================================================== */
(() => {
const SLOGANS = ["Futures-Oriented Creativity", "Futures-Informed Creativity"];
const PASSO = 2800;   // quanto tempo o caminhante fica em cada ponto (ms)

const ESTILO = `
:host{display:block;--papel:#fbf8f4;--tinta:#141414;--mata:#1b211d;--suave:#5c5852;--fio:#141414;
  --rosa:#ffc4e1;--rosa-vivo:#ff3d9a;--ouro:#ffe78f;--ouro-vivo:#ffc414;--cobalto:#c7d0ff;--cobalto-vivo:#2a3cff;--vermelho:#ffbfb5;--vermelho-vivo:#ff3b2f;--turquesa:#9ff4ef;--turquesa-vivo:#00d2d3;
  --grotesca:"Instrument Sans","Helvetica Neue",Arial,sans-serif;--serifa:"Cormorant Garamond",Garamond,Georgia,serif;--mono:"Courier Prime","Courier New",monospace;
  --curva-portal:cubic-bezier(0.7,0,0.2,1);--curva-pouso:cubic-bezier(0.2,0.7,0.2,1);--tempo-abre:700ms;--tempo-fecha:450ms}
*{box-sizing:border-box;margin:0;padding:0}
.raiz{background:var(--papel);color:var(--tinta);font-family:var(--grotesca);-webkit-font-smoothing:antialiased;overflow:hidden}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
.versal{font-size:12px;line-height:1.3;font-weight:500;letter-spacing:.12em;text-transform:uppercase}

/* topo: o mesmo do mapa da biblioteca */
.topo{display:flex;flex-direction:column;align-items:center;gap:12px;padding:clamp(28px,5vw,56px) 16px 0;text-align:center}
.assinatura{font-size:15px;font-weight:500;letter-spacing:-.01em;line-height:1}
.fagulha{width:34px;height:34px;overflow:visible}
.fagulha path{fill:var(--tinta);transform-box:fill-box;transform-origin:center;animation:corte-a 2400ms step-end infinite}
.fagulha .t2{animation-name:corte-b}
@keyframes corte-a{0%{transform:rotate(0)}12.5%{transform:rotate(40deg)}25%{transform:rotate(-25deg)}37.5%{transform:rotate(90deg)}50%{transform:rotate(15deg)}62.5%{transform:rotate(-60deg)}75%{transform:rotate(120deg)}87.5%{transform:rotate(-15deg)}}
@keyframes corte-b{0%{transform:rotate(0)}12.5%{transform:rotate(-35deg)}25%{transform:rotate(20deg)}37.5%{transform:rotate(-80deg)}50%{transform:rotate(45deg)}62.5%{transform:rotate(10deg)}75%{transform:rotate(-110deg)}87.5%{transform:rotate(30deg)}}
.titulo{font-size:clamp(30px,5vw,64px);line-height:.95;font-weight:500;letter-spacing:-.045em}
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
.cartao{position:absolute;left:0;top:0;z-index:6;display:grid;grid-template-columns:auto;background:var(--papel);box-shadow:inset 0 0 0 1px var(--tinta);padding:6px;will-change:transform,opacity;opacity:0;transition:opacity var(--tempo-abre) var(--curva-pouso);cursor:pointer}
.cartao[data-on]{opacity:1}
.cartao img{display:block;width:auto;height:auto;max-width:min(320px,62vw);max-height:min(46vh,420px)}
.tempo{height:3px;margin-top:6px;background:rgba(20,20,20,.12);overflow:hidden}
.tempo i{display:block;height:100%;width:100%;background:var(--c,var(--tinta));transform-origin:left;transform:scaleX(0)}
.cartao[data-on] .tempo i{animation:corre var(--dur,6s) linear forwards}
@keyframes corre{to{transform:scaleX(1)}}
.letreiro{width:0;min-width:100%;overflow:hidden;margin-top:6px}
.letreiro div{display:flex;width:max-content;align-items:center;gap:14px;animation:passa 9s linear infinite}
.letreiro div > span{display:inline-flex;align-items:center;gap:14px;white-space:nowrap;font-size:13px;font-weight:500}
.letreiro div > span::after{content:"";width:5px;height:5px;background:var(--tinta)}
.letreiro img{height:16px;width:auto;max-width:80px;filter:brightness(0)}
.letreiro .mono{font-family:var(--mono);font-weight:400}
@keyframes passa{to{transform:translateX(-50%)}}
.cartao:hover{box-shadow:inset 0 0 0 2px var(--tinta)}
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
  .cartao img{max-width:58vw;max-height:36vh}
  .chave{display:none}
}
@media (prefers-reduced-motion:reduce){.fagulha path{animation:none}*{transition:none!important}}
`;

const TROFEU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5A3.5 3.5 0 0 1 16.5 11"/><path d="M12 14v4M8 21h8M9 18h6v3H9z"/></svg>';
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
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
  ROOT.innerHTML = `<style>${ESTILO}</style><div class="raiz" lang="en">
  <div class="topo">
    <span class="assinatura">laborateliê</span>
    <svg class="fagulha" viewBox="0 0 100 100" aria-hidden="true"><path class="t1" d="M53 8L91 72H15Z"/><path class="t2" d="M43 94L9 36H77Z"/></svg>
    <p class="titulo">A New Thing <em>is Possible</em></p>
    <p class="sub" id="sub">${SLOGANS[0]}</p>
  </div>
  <div class="palco" id="palco" aria-label="What gira. does: realms, years, organizations, project types, recognition categories and projects">
    <canvas id="fios" aria-hidden="true"></canvas>
    <p class="carregando" id="carregando">[loading]</p>
    <div class="chave" aria-hidden="true"><span><i style="background:#ff3d9a"></i><i style="background:#ff3b2f;margin-left:-4px"></i><i style="background:#6f7dff;margin-left:-4px"></i><i style="background:#ffc414;margin-left:-4px"></i>Realm</span><span><i style="box-shadow:inset 0 0 0 1px #141414"></i>Project type</span><span><i style="background:#141414;transform:rotate(45deg) scale(.8)"></i>Recognition category</span><span><i style="box-shadow:inset 0 0 0 1px #141414;width:22px"></i>Year</span><span><i style="box-shadow:inset 0 0 0 2px #141414;width:14px;height:14px"></i>Project</span></div>
    <p class="estado" id="estado" role="status"></p>
  </div>
  <section class="oque" aria-label="Recognition categories">
    <p class="oque-rot versal">What we do</p>
    <div class="faixa" id="f1"><div class="trilho"></div></div>
    <div class="faixa" id="f2"><div class="trilho"></div></div>
  </section>
  <div class="feixe" aria-hidden="true"><i style="background:var(--rosa)"></i><i style="background:var(--vermelho)"></i><i style="background:var(--cobalto)"></i><i style="background:var(--ouro)"></i><i style="background:var(--rosa-vivo)"></i><i style="background:var(--vermelho-vivo)"></i><i style="background:var(--cobalto-vivo)"></i><i style="background:var(--ouro-vivo)"></i></div>
</div>`;
  const $ = id => ROOT.getElementById(id);
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // slogans alternando, como no mapa da biblioteca
  { let k = 0; const sub = $("sub");
    if (!reduz) setInterval(() => { k = (k + 1) % SLOGANS.length; sub.style.opacity = 0; setTimeout(() => { sub.textContent = SLOGANS[k]; sub.style.opacity = 1; }, 600); }, 5200); }

  const espera = () => new Promise(ok => { const t = () => window.ocpProjetos && window.ocpProjetos.dados ? ok(window.ocpProjetos) : setTimeout(t, 50); t(); });
  espera().then(API => API.dados.then(M => montar(M, API)));

  function montar(M, API) {
    $("carregando").remove();
    const { nos, arestas } = rede(M, API), palco = $("palco"), cv = $("fios"), cx = cv.getContext("2d");
    const porK = new Map(nos.map(n => [n.k, n])), realms = nos.filter(n => n.tipo === "realm");
    const rad = Math.PI / 180;
    let W = 0, H = 0, dpr = 1, R = 100, lon0 = 0, lat0 = 10, voo = null, parado = false, timer = 0;

    // ---- os nós numa esfera: realms afastados, o resto puxado pelos seus vizinhos ----
    const norm = v => { const d = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / d, v[1] / d, v[2] / d]; };
    const TETRA = [[1, 1, .3], [-1, -1, .3], [-1, 1, -.5], [1, -1, -.5]].map(norm);
    nos.forEach((n, i) => { n.v = n.tipo === "realm" ? TETRA[realms.indexOf(n) % 4] : norm([Math.random() - .5, Math.random() - .5, Math.random() - .5]); });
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

    // ---- elementos: rótulos só para o caminho (não aparece tudo ao mesmo tempo) ----
    const rotulos = new Map(); // k → { el, idade }
    function rotulo(n) {
      let r = rotulos.get(n.k);
      if (!r) {
        const el = document.createElement("div"); el.className = "no k-" + n.tipo;
        if (n.tipo === "realm") { el.style.cssText = `--t:${n.realm.t};--tv:${n.realm.tv};--stv:${n.realm.sobreVivo || "var(--tinta)"}`; el.textContent = n.nome; }
        else if (n.tipo === "ano") el.textContent = n.nome;
        else if (n.tipo === "tipo") el.innerHTML = `<span>${esc(n.nome)}</span>`;
        else if (n.tipo === "cat") el.innerHTML = `<span>${esc(n.nome)}</span>${n.vitorias ? `<span class="trofeu">${TROFEU}${n.vitorias}X</span>` : ""}`;
        else el.innerHTML = n.p.imagens[0] ? `<img src="${esc(n.p.imagens[0])}" alt="">` : "";
        palco.appendChild(el); r = { el, n, idade: 0 }; rotulos.set(n.k, r);
      }
      return r;
    }
    realms.forEach(n => rotulo(n).fixo = true); // os quatro realms ficam sempre à vista, pequenos
    const cartao = document.createElement("div"); cartao.className = "cartao"; palco.appendChild(cartao);
    cartao.addEventListener("click", e => { e.stopPropagation(); if (cartao.dataset.p) location.hash = cartao.dataset.p; });
    palco.addEventListener("click", () => {
      parado = !parado;
      $("estado").textContent = parado ? "Paused · click to continue" : "";
      $("estado").toggleAttribute("data-on", parado);
      if (!parado) agenda(400); else clearTimeout(timer);
      cartao.style.setProperty("animation-play-state", parado ? "paused" : "running");
      cartao.querySelectorAll(".tempo i,.letreiro div").forEach(x => x.style.animationPlayState = parado ? "paused" : "running");
    });

    const medir = () => { W = palco.clientWidth; H = palco.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; R = Math.min(W * .46, H * .44); };
    new ResizeObserver(medir).observe(palco); medir();

    // ---- o caminho: realm → (tipo | categoria) → projeto → (ano | tipo | categoria) → projeto … → (tipo | categoria) → outro realm ----
    const vistos = new Set(); // projetos já visitados (recomeça quando todos foram vistos)
    const fios = new Map();   // aresta → cores dos realms que passaram por ela
    let atual = null, antes = null, origem = null, nProj = 0, alvo = 3, voltando = false, rastro = [];
    const viz = (n, f) => [...n.viz].map(k => porK.get(k)).filter(m => m && f(m));
    const novos = n => [...n.projetos].filter(p => !vistos.has(p.cod)).length;
    function escolhe(l) { // um pouco de acaso, mas prefere quem leva a projetos ainda não vistos
      const peso = m => 1 + (m.tipo === "proj" ? (vistos.has(m.p.cod) ? 0 : 6) : novos(m) * 2);
      const t = l.reduce((s, m) => s + peso(m), 0); let r = Math.random() * t;
      for (const m of l) { r -= peso(m); if (r <= 0) return m; } return l[0];
    }
    function proximo() {
      const n = atual;
      if (vistos.size >= M.projetos.length) vistos.clear();
      if (n.tipo === "realm") { voltando = false; nProj = 0; alvo = 2 + Math.floor(Math.random() * 3); origem = n; return escolhe(viz(n, m => m.tipo === "tipo" || m.tipo === "cat")); }
      if (n.tipo === "proj") {
        nProj++;
        const saida = viz(n, m => (m.tipo === "tipo" || m.tipo === "cat") && viz(m, r => r.tipo === "realm" && r !== origem).length);
        const ponte = viz(n, m => m !== antes && m.tipo !== "realm" && viz(m, q => q.tipo === "proj" && q !== n && !vistos.has(q.p.cod)).length);
        if ((nProj >= alvo || !ponte.length) && saida.length) { voltando = true; return escolhe(saida); }
        return escolhe(ponte.length ? ponte : viz(n, m => m !== antes && m.tipo !== "realm"));
      }
      // tipo, categoria ou ano
      if (voltando) { const rs = viz(n, m => m.tipo === "realm" && m !== origem); if (rs.length) return sorteia(rs); }
      const ps = viz(n, m => m.tipo === "proj" && m !== antes);
      const nv = ps.filter(m => !vistos.has(m.p.cod));
      return escolhe(nv.length ? nv : ps.length ? ps : viz(n, m => m.tipo === "realm"));
    }
    function chave(a, b) { return a.k < b.k ? a.k + "|" + b.k : b.k + "|" + a.k; }
    function vaiPara(n) {
      if (atual && n) { // o fio se tinge com a cor do realm desta viagem
        const k = chave(atual, n), cores = fios.get(k) || [], c = (origem || n).realm ? (origem || n).realm.hex : "#141414";
        if (!cores.includes(c)) cores.push(c); fios.set(k, cores.slice(-3));
      }
      antes = atual; atual = n; if (n.tipo === "proj") vistos.add(n.p.cod);
      rastro = [n.k, ...rastro.filter(k => k !== n.k)].slice(0, 7);
      // voa até o ponto
      const d = ((n.lon - lon0 + 540) % 360) - 180;
      voo = { t0: performance.now(), a: [lon0, lat0], b: [lon0 + d, Math.max(-60, Math.min(60, n.lat))], dur: reduz ? 0 : 1100 };
      rotulos.forEach(r => r.el.removeAttribute("data-foco"));
      cartao.removeAttribute("data-on");
      if (n.tipo === "proj") mostraProjeto(n); else { const r = rotulo(n); r.el.setAttribute("data-foco", ""); r.el.innerHTML = rotuloFoco(n); }
      rastro.forEach(k => rotulo(porK.get(k)));
    }
    function rotuloFoco(n) {
      if (n.tipo === "realm") return esc(n.nome);
      const nome = n.tipo === "ano" ? esc(n.nome) : `<span>${esc(n.nome)}</span>`;
      const extra = n.tipo === "cat" && n.vitorias ? `<span class="trofeu">${TROFEU}${n.vitorias}X</span>` : "";
      return nome + extra;
    }
    const DUR_PROJ = 6500, DUR = 2600;
    function mostraProjeto(n) {
      const p = n.p, o = M.orgPor[p.orgs[0]];
      const paises = [...new Set(p.recs.map(x => x.pais).concat(p.lugares.map(l => l.nome)).filter(Boolean))].join(" · ");
      const itens = [o ? (o.logo ? `<img src="${esc(o.logo)}" alt="${esc(o.nome)}">` : esc(o.nome)) : "", esc(p.titulo), `<span class="mono">${esc(p.tipo)}</span>`, paises ? `<span class="mono">${esc(paises)}</span>` : ""].filter(Boolean).map(x => `<span>${x}</span>`).join("");
      cartao.dataset.p = p.cod; cartao.title = p.titulo + " · open the project";
      cartao.style.cssText = `--dur:${DUR_PROJ}ms;--c:${(origem || {}).realm ? origem.realm.hex : "#141414"}`;
      cartao.innerHTML = `${p.imagens[0] ? `<img src="${esc(p.imagens[0])}" alt="${esc(p.titulo)}">` : ""}<div class="tempo"><i></i></div><div class="letreiro"><div>${itens}${itens}</div></div>`;
      requestAnimationFrame(() => cartao.setAttribute("data-on", ""));
    }
    function agenda(t) { clearTimeout(timer); timer = setTimeout(anda, t); }
    function anda() {
      if (parado) return;
      if (document.hidden) return agenda(1500);
      vaiPara(proximo());
      agenda((atual.tipo === "proj" ? DUR_PROJ : DUR) + 1100);
    }

    // ---- desenho ----
    const proj = v => {
      const l = lon0 * rad, q = lat0 * rad, cl = Math.cos(l), sl = Math.sin(l), cp = Math.cos(q), sp = Math.sin(q);
      const x1 = v[0] * cl + v[1] * sl, y1 = -v[0] * sl + v[1] * cl, z = cp * x1 + sp * v[2];
      return [W / 2 + R * y1, H / 2 - R * (cp * v[2] - sp * x1), z];
    };
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    function arco(u, w, cor, larg, alfa) {
      const d = Math.min(1, Math.max(-1, u.v[0] * w.v[0] + u.v[1] * w.v[1] + u.v[2] * w.v[2])), om = Math.acos(d), so = Math.sin(om) || 1;
      cx.strokeStyle = cor; cx.lineWidth = larg; cx.globalAlpha = alfa; cx.beginPath(); let des = false;
      for (let j = 0; j <= 32; j++) {
        const t = j / 32, s1 = Math.sin((1 - t) * om) / so, s2 = Math.sin(t * om) / so, alt = 1 + .12 * Math.sin(Math.PI * t) * Math.min(1, om);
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
      } else if (!parado && !reduz) lon0 += .006; // e o globo segue girando devagar
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      // a esfera: uma poeira de pontos dá a forma do globo
      cx.fillStyle = "#141414";
      POEIRA.forEach(v => { const [x, y, z] = proj(v); if (z < 0) return; cx.globalAlpha = .05 + .12 * z; cx.fillRect(x - .8, y - .8, 1.6, 1.6); });
      // os nós: só pontos (a estrutura sem nomes)
      nos.forEach(n => { if (n.tipo === "realm") return;
        const [x, y, z] = proj(n.v); if (z < 0) return;
        cx.globalAlpha = .15 + .45 * z; cx.fillStyle = n.tipo === "realm" ? n.realm.hex : "#141414";
        const s = n.tipo === "realm" ? 5 : n.tipo === "proj" ? 2.6 : 2; cx.fillRect(x - s, y - s, 2 * s, 2 * s);
      });
      // as possibilidades a partir do ponto atual, bem leves
      if (atual) viz(atual, () => true).forEach(m => arco(atual, m, "#141414", 1, .14));
      // os fios já percorridos, tingidos pelas cores dos realms
      fios.forEach((cores, k) => {
        const [u, w] = arestas.get(k) || []; if (!u) return;
        cores.forEach((c, i) => arco(u, w, c, 2, i === cores.length - 1 ? .95 : .5));
      });
      cx.globalAlpha = 1;
      // rótulos: realms sempre; o caminho recente; o ponto atual em destaque
      rotulos.forEach((r, k) => {
        const [x, y, z] = proj(r.n.v), idx = rastro.indexOf(k), foco = atual && k === atual.k;
        const vis = (r.fixo || idx >= 0) && z > -.02 && !(foco && r.n.tipo === "proj");
        const w = r.el.offsetWidth, h = r.el.offsetHeight;
        r.el.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px)`;
        r.el.style.opacity = !vis ? 0 : foco ? 1 : Math.max(.25, (r.fixo && idx < 0 ? .9 : 1 - idx * .12)) * (.4 + .6 * Math.max(0, z));
        r.el.style.zIndex = foco ? 5 : 2;
      });
      if (atual && atual.tipo === "proj") {
        const [x, y] = proj(atual.v), w = cartao.offsetWidth, h = cartao.offsetHeight;
        cartao.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px)`;
      }
      requestAnimationFrame(quadro);
    })(0);

    // começa sempre num realm
    vaiPara(sorteia(realms.filter(r => r.viz.size)));
    agenda(DUR + 1100);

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
