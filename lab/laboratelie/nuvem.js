/* =====================================================================
   Nuvem de atuação · laborateliê · Outra Coisa é Possível
   Os quatro realms da gira., ligados aos tipos de projeto e às categorias dos reconhecimentos.

   Uso (depois do módulo de projetos, que lê a planilha):

     <gira-nuvem></gira-nuvem>
     <script src="/lab/projects-hub/projetos.js" defer></script>
     <script src="/lab/laboratelie/nuvem.js" defer></script>

   Dados: os mesmos do módulo de projetos (window.ocpProjetos.dados), lidos uma vez só.
   Como a rede se forma (cobre a tela):
     · nós: os quatro realms (blocos de cor), anos, organizações (logo), tipos de projeto,
       categorias de reconhecimento (com 🏆 {n}X) e os projetos (cartões com imagem);
     · cada projeto liga o seu ano, a sua organização, o seu tipo, os seus realms e as categorias
       em que foi reconhecido; assim anos e organizações se conectam aos tipos e às categorias.
   Vida: a estrutura respira devagar e um caminhante anda de nó em nó (PASSO), acendendo o nó e os
   vizinhos e esmaecendo o resto. Passar o mouse acende um nó. Clicar num nó PARA a estrutura nele;
   clicar de novo num projeto parado abre o projeto; clicar no fundo solta.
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

/* a rede: cobre a tela; o ponto do caminhante e seus vizinhos nítidos, o resto esmaecido */
.palco{position:relative;height:max(640px,100svh);margin-top:8px;overflow:hidden;cursor:default}
#fios{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.no{position:absolute;left:0;top:0;will-change:transform,opacity;transition:opacity var(--tempo-fecha) var(--curva-portal);text-align:left;line-height:1.15}
.no[data-longe]{opacity:.22}
.k-realm[data-longe]{opacity:.7}
.no[data-perto]{opacity:1}
.no:focus-visible{outline:1px solid var(--tinta);outline-offset:3px}
/* realm: bloco de cor (pastel; vivo quando aceso) */
.k-realm{padding:8px 12px 9px;background:var(--t);font-size:clamp(14px,1.3vw,19px);font-weight:500;letter-spacing:-.015em;white-space:nowrap}
.k-realm[data-perto]{background:var(--tv);color:var(--stv,var(--tinta))}
/* ano e organização: fichas com fio */
.k-ano{padding:4px 8px 5px;box-shadow:inset 0 0 0 1px var(--tinta);background:var(--papel);font-family:var(--mono);font-size:13px}
.k-org{display:flex;align-items:center;justify-content:center;height:34px;min-width:44px;padding:5px 9px;box-shadow:inset 0 0 0 1px var(--tinta);background:var(--papel)}
.k-org img{height:20px;width:auto;max-width:96px;object-fit:contain;filter:brightness(0)}
.k-org span{font-size:12px;font-weight:500}
/* tipo e categoria: texto com marca */
.k-tipo,.k-cat{display:flex;align-items:flex-start;gap:6px;max-width:170px;font-size:13px;font-weight:500;letter-spacing:-.005em;background:var(--papel);padding:2px 4px}
.k-tipo::before{content:"";flex:none;width:8px;height:8px;margin-top:4px;box-shadow:inset 0 0 0 1px var(--tinta)}
.k-cat .trofeu{flex:none;font-family:var(--mono);font-size:11px;font-weight:400;margin-left:2px}
.k-cat::before{content:"";flex:none;width:8px;height:8px;margin-top:4px;background:var(--tinta);transform:rotate(45deg) scale(.8)}
/* projeto: cartão com imagem, como numa parede de referências */
.k-proj{width:var(--w,88px);padding:3px 3px 4px;background:var(--papel);box-shadow:inset 0 0 0 1px var(--tinta);cursor:pointer}
.k-proj img{display:block;width:100%;aspect-ratio:var(--ar,1/1);object-fit:cover;background:var(--t)}
.k-proj span{display:block;margin-top:3px;font-family:var(--mono);font-size:10px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.no[data-foco]{z-index:3}
.no[data-foco].k-proj,.no[data-foco].k-ano,.no[data-foco].k-org{box-shadow:inset 0 0 0 2px var(--tinta)}
.no[data-foco].k-tipo,.no[data-foco].k-cat{background:var(--ouro-vivo)}
/* legenda e estado */
.chave{position:absolute;left:clamp(12px,2vw,28px);bottom:clamp(12px,2vw,24px);display:flex;flex-wrap:wrap;gap:6px 14px;max-width:calc(100% - 24px);padding:8px 10px;background:var(--papel);box-shadow:inset 0 0 0 1px var(--tinta);z-index:5}
.chave span{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:500;letter-spacing:.12em;text-transform:uppercase}
.chave i{display:inline-block;width:10px;height:10px}
.estado{position:absolute;right:clamp(12px,2vw,28px);bottom:clamp(12px,2vw,24px);z-index:5;padding:7px 10px;background:var(--mata);color:var(--ouro-vivo);font-size:11px;font-weight:500;letter-spacing:.12em;text-transform:uppercase;opacity:0;transition:opacity var(--tempo-fecha)}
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
  .k-proj{--w:64px !important}
  .k-tipo,.k-cat{font-size:11px;max-width:120px}
  .chave{display:none}
}
@media (prefers-reduced-motion:reduce){.fagulha path{animation:none}*{transition:none!important}}
`;

const TROFEU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5A3.5 3.5 0 0 1 16.5 11"/><path d="M12 14v4M8 21h8M9 18h6v3H9z"/></svg>';
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sorteia = a => a[Math.floor(Math.random() * a.length)];
const embaralha = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ================= A REDE ================= */
// nós: realms, anos, organizações, tipos de projeto, categorias de reconhecimento e os próprios projetos;
// cada projeto liga o seu ano, a sua organização, o seu tipo, os seus realms e as categorias em que foi reconhecido
function rede(M, API) {
  const nos = new Map(), arestas = [];
  const no = (k, tipo, nome, extra) => { if (!nos.has(k)) nos.set(k, Object.assign({ k, tipo, nome, viz: new Set(), projetos: new Set(), vitorias: 0 }, extra)); return nos.get(k); };
  const liga = (a, b) => { if (a === b || a.viz.has(b.k)) return; a.viz.add(b.k); b.viz.add(a.k); arestas.push([a, b]); };
  API.REALMS.forEach(r => no("R:" + r.nome, "realm", r.nome, { realm: r }));
  M.projetos.forEach(p => {
    const P = no("P:" + p.cod, "proj", p.titulo, { p });
    API.realmsDe(p).forEach(r => { const R = no("R:" + r.nome, "realm", r.nome, { realm: r }); R.projetos.add(p); liga(P, R); });
    if (p.tipo) { const T = no("T:" + p.tipo.toLowerCase(), "tipo", p.tipo); T.projetos.add(p); liga(P, T); }
    if (p.ano) { const A = no("A:" + p.ano, "ano", p.ano); A.projetos.add(p); liga(P, A); }
    p.orgs.forEach(c => { const o = M.orgPor[c]; if (!o) return; const O = no("O:" + c, "org", o.nome, { org: o }); O.projetos.add(p); liga(P, O); });
    p.recs.forEach(x => {
      if (!x.categoria) return;
      const C = no("C:" + x.categoria.toLowerCase(), "cat", x.categoria);
      C.projetos.add(p); if (API.ehVitoria(x.reconhecimento)) C.vitorias++;
      liga(P, C);
    });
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
    <div class="chave" aria-hidden="true"><span><i style="background:#ff3d9a"></i><i style="background:#ff3b2f;margin-left:-4px"></i><i style="background:#6f7dff;margin-left:-4px"></i><i style="background:#ffc414;margin-left:-4px"></i>Realm</span><span><i style="box-shadow:inset 0 0 0 1px #141414;width:22px"></i>Year · Organization</span><span><i style="box-shadow:inset 0 0 0 1px #141414"></i>Project type</span><span><i style="background:#141414;transform:rotate(45deg) scale(.8)"></i>Recognition category</span><span><i style="box-shadow:inset 0 0 0 2px #141414;width:14px;height:14px"></i>Project</span></div>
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
    const porK = new Map(nos.map(n => [n.k, n]));
    let W = 0, H = 0, dpr = 1, foco = null, vistos = [], parado = false, sobre = null, timer = 0, alfa = 1;

    // cada nó vira um elemento
    nos.forEach(n => {
      const el = document.createElement(n.tipo === "proj" ? "button" : "button");
      el.type = "button"; el.className = "no k-" + n.tipo; n.el = el;
      if (n.tipo === "realm") { el.style.cssText = `--t:${n.realm.t};--tv:${n.realm.tv};--stv:${n.realm.sobreVivo || "var(--tinta)"}`; el.textContent = n.nome; }
      else if (n.tipo === "ano") el.textContent = n.nome;
      else if (n.tipo === "org") el.innerHTML = n.org.logo ? `<img src="${esc(n.org.logo)}" alt="${esc(n.nome)}">` : `<span>${esc(n.nome)}</span>`;
      else if (n.tipo === "tipo") el.textContent = n.nome;
      else if (n.tipo === "cat") el.innerHTML = `${esc(n.nome)}${n.vitorias ? `<span class="trofeu">${TROFEU}${n.vitorias}X</span>` : ""}`;
      else {
        const p = n.p, w = 70 + Math.max(0, p.rel - 1) * 8;
        el.style.cssText = `--w:${w}px;--ar:${sorteia(["1/1", "4/5", "5/4", "3/4"])};--t:${p.realm.t}`;
        el.innerHTML = `${p.imagens[0] ? `<img src="${esc(p.imagens[0])}" alt="" loading="lazy">` : ""}<span>${esc(p.titulo)}</span>`;
      }
      el.title = n.tipo === "org" ? n.nome : n.tipo === "proj" ? n.p.titulo + " · " + (n.p.ano || "") : n.nome;
      el.addEventListener("click", ev => { ev.stopPropagation(); clicar(n); });
      el.addEventListener("pointerenter", () => { if (!parado) { sobre = n; acende(); } });
      el.addEventListener("pointerleave", () => { if (sobre === n) { sobre = null; acende(); } });
      palco.appendChild(el);
    });
    palco.addEventListener("click", () => { if (parado) { parado = false; $("estado").removeAttribute("data-on"); agenda(PASSO / 2); } });

    // posições iniciais: os realms em quatro regiões, o resto perto do centro
    const REG = [[.15, .2], [.85, .2], [.15, .8], [.85, .8]];
    const medir = () => {
      const w0 = W, h0 = H; W = palco.clientWidth; H = palco.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr;
      if (w0 && h0) nos.forEach(n => { n.x *= W / w0; n.y *= H / h0; });
      nos.forEach(n => { n.w = n.el.offsetWidth; n.h = n.el.offsetHeight; });
    };
    medir();
    let ri = 0;
    nos.forEach(n => {
      if (n.tipo === "realm") { n.ancora = REG[ri++ % 4]; n.x = n.ancora[0] * W; n.y = n.ancora[1] * H; }
      else { n.x = W * (.3 + Math.random() * .4); n.y = H * (.3 + Math.random() * .4); }
      n.vx = 0; n.vy = 0;
    });
    new ResizeObserver(medir).observe(palco);

    // forças: repulsão, molas nas arestas, realms presos às suas regiões, todos dentro da tela, sem se sobrepor
    function passo(a) {
      const N = nos.length;
      for (let i = 0; i < N; i++) {
        const u = nos[i];
        for (let j = i + 1; j < N; j++) {
          const v = nos[j]; let dx = v.x - u.x, dy = v.y - u.y; const d2 = dx * dx + dy * dy + .01, d = Math.sqrt(d2);
          const f = 4200 * a / d2; dx /= d; dy /= d;
          u.vx -= dx * f; u.vy -= dy * f; v.vx += dx * f; v.vy += dy * f;
          // sem sobreposição (caixas)
          const ox = (u.w + v.w) / 2 + 10 - Math.abs(v.x - u.x), oy = (u.h + v.h) / 2 + 8 - Math.abs(v.y - u.y);
          if (ox > 0 && oy > 0) { if (ox < oy) { const s = Math.sign(v.x - u.x || 1) * ox * .25; u.x -= s; v.x += s; } else { const s = Math.sign(v.y - u.y || 1) * oy * .25; u.y -= s; v.y += s; } }
        }
      }
      arestas.forEach(([u, v]) => {
        const dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy) || 1, L = (u.tipo === "proj" || v.tipo === "proj") ? 125 : 170;
        const f = (d - L) * .012 * a, fx = dx / d * f, fy = dy / d * f;
        u.vx += fx; u.vy += fy; v.vx -= fx; v.vy -= fy;
      });
      nos.forEach(n => {
        if (n.ancora) { n.vx += (n.ancora[0] * W - n.x) * .06 * a; n.vy += (n.ancora[1] * H - n.y) * .06 * a; }
        n.vx += (W / 2 - n.x) * .0005 * a; n.vy += (H / 2 - n.y) * .0007 * a;
        n.vx *= .82; n.vy *= .82; n.x += n.vx; n.y += n.vy;
        if (n.ancora) { n.x = n.ancora[0] * W; n.y = n.ancora[1] * H; n.vx = n.vy = 0; } // os realms ficam nas suas regiões
        const mx = n.w / 2 + 12, my = n.h / 2 + 22;
        n.x = Math.max(mx, Math.min(W - mx, n.x)); n.y = Math.max(my, Math.min(H - my - 40, n.y)); // espaço para a legenda embaixo
      });
    }
    for (let i = 0; i < 360; i++) passo(Math.max(.15, 1 - i / 360));

    // aceso: o ponto do caminhante (ou sob o mouse) e os vizinhos
    function acende() {
      const c = sobre || foco, perto = new Set(c ? [c.k, ...c.viz] : []);
      nos.forEach(n => {
        n.el.toggleAttribute("data-foco", n === c);
        n.el.toggleAttribute("data-perto", perto.has(n.k));
        n.el.toggleAttribute("data-longe", !!c && !perto.has(n.k));
      });
    }
    function vaiPara(n) { vistos = [n.k, ...vistos].slice(0, 6); foco = n; acende(); }
    function proximo() {
      const op = [...foco.viz].map(k => porK.get(k)).filter(m => m && !vistos.includes(m.k));
      const outro = op.filter(m => m.tipo !== foco.tipo);
      const l = outro.length ? outro : op.length ? op : nos.filter(n => n.tipo === "realm");
      // nós mais ligados têm mais chance: o caminho passa pelo que é mais rico
      const tot = l.reduce((t, m) => t + Math.sqrt(m.viz.size), 0); let r = Math.random() * tot;
      for (const m of l) { r -= Math.sqrt(m.viz.size); if (r <= 0) return m; }
      return l[0];
    }
    function agenda(t) { clearTimeout(timer); timer = setTimeout(anda, t); }
    function anda() { if (!parado && !document.hidden && !sobre) vaiPara(proximo()); agenda(PASSO); }
    function clicar(n) {
      if (parado && foco === n && n.tipo === "proj") { location.hash = n.p.cod; return; } // segundo clique num projeto: abre
      parado = true; sobre = null; clearTimeout(timer); vaiPara(n);
      $("estado").textContent = n.tipo === "proj" ? "Paused · click again to open the project · click the background to continue" : "Paused · click the background to continue";
      $("estado").setAttribute("data-on", "");
    }

    // desenho: fios em cotovelo com cantos redondos; acesos em preto (ou na cor do realm), os outros bem leves
    function fio(u, v, cor, larg, alfaFio) {
      const x1 = u.x, y1 = u.y, x2 = v.x, y2 = v.y, mx = (x1 + x2) / 2, r = Math.min(12, Math.abs(x2 - x1) / 2, Math.abs(y2 - y1) / 2);
      const sx = Math.sign(x2 - x1) || 1, sy = Math.sign(y2 - y1) || 1;
      cx.globalAlpha = alfaFio; cx.strokeStyle = cor; cx.lineWidth = larg;
      cx.beginPath(); cx.moveTo(x1, y1);
      cx.lineTo(mx - sx * r, y1); cx.quadraticCurveTo(mx, y1, mx, y1 + sy * r);
      cx.lineTo(mx, y2 - sy * r); cx.quadraticCurveTo(mx, y2, mx + sx * r, y2);
      cx.lineTo(x2, y2); cx.stroke();
    }
    (function quadro(t) {
      if (!parado && !reduz) { // vivo: a estrutura respira devagar
        nos.forEach((n, i) => { n.vx += Math.sin(t / 2600 + i * 1.3) * .03; n.vy += Math.cos(t / 3100 + i * .7) * .03; });
        passo(.06);
      }
      nos.forEach(n => { n.el.style.transform = `translate(${(n.x - n.w / 2).toFixed(1)}px,${(n.y - n.h / 2).toFixed(1)}px)`; });
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      const c = sobre || foco;
      arestas.forEach(([u, v]) => {
        const aceso = c && (u === c || v === c);
        if (aceso) return;
        fio(u, v, "#141414", 1, c ? .07 : .16);
      });
      if (c) arestas.forEach(([u, v]) => {
        if (u !== c && v !== c) return;
        const o = u === c ? v : u;
        fio(u, v, o.tipo === "realm" ? o.realm.hex : c.tipo === "realm" ? c.realm.hex : "#141414", o.tipo === "realm" || c.tipo === "realm" ? 2 : 1.2, 1);
      });
      cx.globalAlpha = 1;
      requestAnimationFrame(quadro);
    })(0);

    vaiPara(sorteia(nos.filter(n => n.tipo === "realm" && n.viz.size)));
    agenda(PASSO);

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
