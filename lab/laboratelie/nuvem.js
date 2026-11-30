/* =====================================================================
   Nuvem de atuação · laborateliê · Outra Coisa é Possível
   Os quatro realms da gira., ligados aos tipos de projeto e às categorias dos reconhecimentos.

   Uso (depois do módulo de projetos, que lê a planilha):

     <gira-nuvem></gira-nuvem>
     <script src="/lab/projects-hub/projetos.js" defer></script>
     <script src="/lab/laboratelie/nuvem.js" defer></script>

   Dados: os mesmos do módulo de projetos (window.ocpProjetos.dados), lidos uma vez só.
   Como a nuvem se forma:
     · os quatro realms ficam sempre à vista, nos cantos;
     · cada tipo de projeto se liga aos realms dos seus projetos;
     · cada categoria de reconhecimento se liga aos tipos (e realms) dos projetos reconhecidos.
   Vida: um caminhante parte de um realm ao acaso, desce para um tipo de projeto, passa por uma
   categoria de reconhecimento e chega a outro realm, para sempre. No ponto em que está, mostra
   duas ou três imagens de projetos ligados. Clicar num ponto leva o caminhante até ele;
   clicar numa imagem abre o projeto.
   Embaixo, um letreiro com as categorias de reconhecimento, imagens e 🏆 {n}X (vitórias por categoria).
   ===================================================================== */
(() => {
const SLOGANS = ["Futures-Oriented Creativity", "Futures-Informed Creativity"];
const PASSO = 3600;   // quanto tempo o caminhante fica em cada ponto (ms)
const PAUSA = 9000;   // depois de um clique, quanto tempo o caminhante espera antes de voltar a andar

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

/* o palco da nuvem */
.palco{position:relative;height:clamp(560px,78vh,820px);margin:8px 0 0}
#fios{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.no{position:absolute;left:0;top:0;will-change:transform,opacity;text-align:left}
.no:focus-visible{outline:1px solid var(--tinta);outline-offset:4px}
/* realms: quatro cantos, no pastel; ligados ao ponto atual, no vivo */
.realm{display:flex;align-items:center;gap:10px;padding:10px 14px 11px;background:var(--t);font-size:clamp(17px,1.6vw,24px);font-weight:500;letter-spacing:-.02em;transition:background var(--tempo-fecha) var(--curva-portal),color var(--tempo-fecha) var(--curva-portal)}
.realm[data-on]{background:var(--tv);color:var(--stv,var(--tinta));transition-duration:var(--tempo-abre)}
.realm small{font-family:var(--mono);font-size:12px;font-weight:400;letter-spacing:0}
/* vizinhos: caixinhas com fio, como no mapa mental */
.viz{display:flex;flex-direction:column;gap:2px;max-width:200px;padding:7px 10px 8px;background:var(--papel);box-shadow:inset 0 0 0 1px var(--tinta);font-size:14px;line-height:1.15;font-weight:500;letter-spacing:-.005em}
.viz small{font-family:var(--mono);font-size:11px;font-weight:400;color:var(--suave)}
.viz:hover,.viz:focus-visible{background:var(--ouro-vivo)}
/* o ponto onde o caminhante está */
.foco{display:flex;flex-direction:column;gap:6px;max-width:min(420px,70vw);padding:10px 14px 12px;background:var(--papel);pointer-events:none}
.foco .versal{color:var(--suave)}
.foco strong{font-size:clamp(30px,3.6vw,56px);line-height:.95;font-weight:500;letter-spacing:-.04em;text-wrap:balance}
.foco .meta{display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-family:var(--mono);font-size:13px}
.foco .rq{display:inline-flex;gap:2px}.foco .rq i{width:10px;height:10px;background:var(--c)}
.trofeu{display:inline-flex;align-items:center;gap:4px}
.trofeu svg{width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linejoin:round}
/* imagens dos projetos ligados */
.foto{position:absolute;left:0;top:0;width:var(--w,120px);will-change:transform,opacity;cursor:pointer}
.foto img{display:block;width:100%;aspect-ratio:var(--ar,4/5);object-fit:cover;background:var(--t,#e8e4dd)}
.foto span{display:block;margin-top:4px;font-family:var(--mono);font-size:11px;line-height:1.2;color:var(--suave);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.foto:hover span,.foto:focus-visible span{color:var(--tinta)}
.foto:focus-visible{outline:1px solid var(--tinta);outline-offset:3px}
.carregando{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--mono);font-size:14px;color:var(--suave)}

/* letreiro: o que fazemos, em categorias */
.oque{padding:clamp(20px,3vw,40px) 0 clamp(28px,4vw,56px);border-top:1px solid var(--fio)}
.oque-rot{padding:0 clamp(16px,2vw,28px) 14px}
.faixa{overflow:hidden;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.faixa[data-arrastando]{cursor:grabbing}
.faixa + .faixa{margin-top:clamp(6px,1vw,14px)}
.trilho{display:flex;align-items:center;width:max-content;will-change:transform}
.cat{display:inline-flex;align-items:center;gap:clamp(10px,1.2vw,18px);padding-right:clamp(18px,2vw,32px);white-space:nowrap}
.cat .nome{font-size:clamp(40px,6.2vw,92px);line-height:1;font-weight:400;letter-spacing:-.03em}
.cat .par{font-size:clamp(40px,6.2vw,92px);line-height:1;font-weight:300;color:var(--suave)}
.cat .trofeu{align-self:flex-start;margin-top:.6em;font-family:var(--mono);font-size:clamp(13px,1.2vw,16px);color:var(--tinta)}
.cat img{display:block;height:var(--h,72px);width:auto;max-width:180px;object-fit:cover}
/* feixe: as linhas dos quatro realms, do papel para a mata do módulo de projetos */
.feixe{display:flex;flex-direction:column}.feixe i{display:block;height:8px}
@media (max-width:760px){
  .palco{height:92svh;min-height:560px}
  .realm{padding:6px 8px 7px;font-size:14px;gap:6px}
  .realm small{font-size:10px}
  .viz{max-width:150px;font-size:13px}
}
@media (prefers-reduced-motion:reduce){.fagulha path{animation:none}*{transition:none!important}}
`;

const TROFEU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5A3.5 3.5 0 0 1 16.5 11"/><path d="M12 14v4M8 21h8M9 18h6v3H9z"/></svg>';
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sorteia = a => a[Math.floor(Math.random() * a.length)];
const embaralha = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ================= O GRAFO ================= */
function grafo(M, API) {
  const nos = new Map();
  const no = (k, tipo, nome) => nos.get(k) || (nos.set(k, { k, tipo, nome, projetos: new Set(), lig: new Map(), vitorias: 0, recs: 0 }), nos.get(k));
  const liga = (a, b) => { a.lig.set(b.k, (a.lig.get(b.k) || 0) + 1); b.lig.set(a.k, (b.lig.get(a.k) || 0) + 1); };
  API.REALMS.forEach(r => no("R:" + r.nome, "realm", r.nome));
  M.projetos.forEach(p => {
    const rs = API.realmsDe(p).map(r => no("R:" + r.nome, "realm", r.nome));
    const t = p.tipo ? no("T:" + p.tipo.toLowerCase(), "tipo", p.tipo) : null;
    rs.forEach(r => r.projetos.add(p));
    if (t) { t.projetos.add(p); rs.forEach(r => liga(r, t)); }
    p.recs.forEach(x => {
      if (!x.categoria) return;
      const c = no("C:" + x.categoria.toLowerCase(), "categoria", x.categoria);
      c.projetos.add(p); c.recs++; if (API.ehVitoria(x.reconhecimento)) c.vitorias++;
      if (t) liga(t, c);
      rs.forEach(r => liga(r, c)); // a categoria também volta aos realms (o caminho segue para outro realm)
    });
  });
  // cor de cada ponto: o realm mais presente nos seus projetos
  nos.forEach(n => {
    if (n.tipo === "realm") { n.realm = API.realmDe(n.nome); return; }
    const conta = new Map(); n.projetos.forEach(p => { const r = p.realm; conta.set(r.nome, [r, ((conta.get(r.nome) || [])[1] || 0) + 1]); });
    n.realm = ([...conta.values()].sort((a, b) => b[1] - a[1])[0] || [API.realmDe("")])[0];
    n.realms = [...new Map([...n.projetos].flatMap(p => API.realmsDe(p)).map(r => [r.nome, r])).values()];
  });
  return nos;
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
  <div class="palco" id="palco" aria-label="What gira. does: realms, project types and recognition categories">
    <svg id="fios" aria-hidden="true"></svg>
    <p class="carregando" id="carregando">[loading]</p>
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
    const NOS = grafo(M, API), palco = $("palco"), fios = $("fios");
    const realms = [...NOS.values()].filter(n => n.tipo === "realm" && n.projetos.size);
    const els = new Map(); // k → { el, x, y, a, tx, ty, ta }
    let W = 0, H = 0, atual = null, anterior = [], fotos = [], pausaAte = 0, timer = 0;

    const medir = () => { W = palco.clientWidth; H = palco.clientHeight; };
    new ResizeObserver(() => { medir(); if (atual) dispor(atual, false); }).observe(palco); medir();

    // cantos dos realms (sempre à vista)
    const CANTOS = [[.04, .06], [.96, .06], [.04, .94], [.96, .94]];
    realms.forEach((n, i) => {
      const r = n.realm, el = document.createElement("button");
      el.type = "button"; el.className = "no realm";
      el.style.cssText = `--t:${r.t};--tv:${r.tv};--stv:${r.sobreVivo || "var(--tinta)"}`;
      el.innerHTML = `${esc(n.nome)}<small>${String(n.projetos.size).padStart(2, "0")}</small>`;
      el.addEventListener("click", () => vaiPara(n, true));
      palco.appendChild(el);
      n.canto = CANTOS[i % 4];
      els.set(n.k, { el, x: 0, y: 0, a: 0, tx: 0, ty: 0, ta: 1, n });
    });

    function elemento(n, foco) {
      let e = els.get(n.k);
      if (!e) {
        const el = document.createElement(foco ? "div" : "button");
        if (!foco) el.type = "button";
        palco.appendChild(el);
        e = { el, x: W / 2, y: H / 2, a: 0, tx: W / 2, ty: H / 2, ta: 1, n };
        els.set(n.k, e);
        if (!foco) el.addEventListener("click", () => vaiPara(n, true));
      }
      return e;
    }
    const rotulo = n => n.tipo === "realm" ? "Realm" : n.tipo === "tipo" ? "Project type" : "Recognition category";
    const qtd = n => `${n.projetos.size} ${n.projetos.size === 1 ? "project" : "projects"}`;

    // posiciona o ponto atual no meio, os vizinhos em volta, as imagens ao lado
    function dispor(n, novo) {
      const cx = W * .5, cy = H * .5, raio = Math.min(W * .34, H * .36), estreito = W < 760;
      const viz = [...n.lig.entries()].map(([k, s]) => ({ m: NOS.get(k), s })).filter(v => v.m.tipo !== "realm")
        .sort((a, b) => b.s - a.s).slice(0, estreito ? 5 : 8).map(v => v.m);
      const visiveis = new Set(realms.map(r => r.k).concat(viz.map(v => v.k)));
      // realms: nos cantos; o atual, se for realm, vai ao centro
      realms.forEach(r => {
        const e = els.get(r.k), ligado = r === n || n.lig.has(r.k);
        e.el.toggleAttribute("data-on", ligado);
        if (r === n) { e.tx = cx; e.ty = cy - 40; }
        else { const rc = e.el.getBoundingClientRect(); e.tx = r.canto[0] * W + (r.canto[0] > .5 ? -rc.width : 0); e.ty = r.canto[1] * H + (r.canto[1] > .5 ? -rc.height : 0); e.canto = true; }
        e.centro = r === n;
      });
      // o rótulo do ponto atual
      const f = elemento({ k: "@foco" }, true);
      f.el.className = "no foco";
      const meta = [qtd(n)];
      if (n.vitorias) meta.push(`<span class="trofeu">${TROFEU}${n.vitorias}X</span>`);
      const rq = (n.realms || [n.realm]).slice(0, 4).map(r => `<i style="--c:${r.hex}"></i>`).join("");
      f.el.innerHTML = `<span class="versal">${rotulo(n)}</span><strong>${esc(n.nome)}</strong><span class="meta"><span class="rq">${rq}</span>${meta.join(" · ")}</span>`;
      f.tx = cx; f.ty = cy; f.ta = 1; f.centro = true;
      if (n.tipo === "realm") f.ta = 0; // o próprio chip do realm já está no centro
      // vizinhos em roda
      const ang0 = Math.random() * Math.PI * 2;
      viz.forEach((m, i) => {
        const e = elemento(m, false);
        e.el.className = "no viz"; e.el.innerHTML = `${esc(m.nome)}<small>${m.tipo === "tipo" ? "type" : "category"} · ${m.projetos.size}${m.vitorias ? ` · ${m.vitorias}X wins` : ""}</small>`;
        const a = ang0 + i / viz.length * Math.PI * 2, rr = raio * (.82 + .18 * ((i % 2) ? 1 : .7));
        e.tx = cx + Math.cos(a) * rr * (estreito ? .95 : 1.25); e.ty = cy + Math.sin(a) * rr;
        e.ta = 1; e.centro = false;
        if (novo && e.a === 0) { e.x = cx; e.y = cy; }
      });
      // quem sai, some
      els.forEach((e, k) => { if (k !== "@foco" && !visiveis.has(k) && !realms.some(r => r.k === k)) e.ta = 0; });
      // imagens: duas ou três de projetos ligados, ao lado do ponto atual
      if (novo) {
        fotos.forEach(ft => { ft.ta = 0; ft.morre = true; });
        // duas ou três imagens, cada uma presa por fora de um vizinho (como no mapa mental)
        const usados = new Set(), pares = [];
        embaralha(viz).forEach(m => {
          if (pares.length >= (estreito ? 2 : 3)) return;
          const p = embaralha([...m.projetos].filter(q => n.projetos.has(q) && q.imagens[0] && !usados.has(q)))[0];
          if (p) { usados.add(p); pares.push([m, p]); }
        });
        embaralha([...n.projetos].filter(q => q.imagens[0] && !usados.has(q))).slice(0, estreito ? 0 : Math.max(0, 2 - pares.length)).forEach(p => pares.push([null, p]));
        pares.forEach(([m, p], i) => {
          const el = document.createElement("button"); el.type = "button"; el.className = "foto";
          const w = estreito ? 84 : 100 + Math.round(Math.random() * 36);
          el.style.cssText = `--w:${w}px;--ar:${sorteia(["4/5", "1/1", "3/4", "5/4"])};--t:${p.realm.t}`;
          el.innerHTML = `<img src="${esc(p.imagens[0])}" alt="" loading="lazy"><span>${esc(p.titulo)}</span>`;
          el.title = p.titulo;
          el.addEventListener("click", () => { location.hash = p.cod; });
          palco.appendChild(el);
          fotos.push({ el, x: cx, y: cy, a: 0, tx: cx, ty: cy, ta: 1, ancora: m ? elemento(m, false) : null, w, lado: i % 2 ? 1 : -1 });
        });
      }
    }

    // um passo do caminhante: realm → tipo → categoria → outro realm
    function proximo(n) {
      const viz = k => [...n.lig.entries()].map(([kk, s]) => ({ m: NOS.get(kk), s })).filter(v => v.m.tipo === k && !anterior.includes(v.m.k));
      const pesado = l => { const t = l.reduce((a, v) => a + v.s, 0); let r = Math.random() * t; for (const v of l) { r -= v.s; if (r <= 0) return v.m; } return l[0] && l[0].m; };
      let op = [];
      if (n.tipo === "realm") op = viz("tipo");
      else if (n.tipo === "tipo") { op = viz("categoria"); if (!op.length || Math.random() < .25) op = op.concat(viz("realm")); }
      else op = viz("realm");
      if (!op.length) op = [...n.lig.entries()].map(([kk, s]) => ({ m: NOS.get(kk), s }));
      return pesado(op) || sorteia(realms);
    }
    function vaiPara(n, clique) {
      if (clique) pausaAte = performance.now() + PAUSA;
      anterior = [atual && atual.k, ...anterior].filter(Boolean).slice(0, 4);
      atual = n; dispor(n, true);
      clearTimeout(timer); timer = setTimeout(anda, clique ? PAUSA : PASSO);
    }
    function anda() {
      if (document.hidden || performance.now() < pausaAte) { timer = setTimeout(anda, 1200); return; }
      vaiPara(proximo(atual), false);
    }

    // movimento: tudo desliza até o lugar, com um respiro leve (o mapa nunca fica parado)
    let t0 = performance.now();
    (function quadro(t) {
      const k = reduz ? 1 : .085, vivo = reduz ? 0 : 1;
      fotos.forEach(ft => {
        const w = ft.el.offsetWidth || ft.w, h = ft.el.offsetHeight || ft.w * 1.3;
        let ax, ay, dx, dy;
        if (ft.ancora && ft.ancora.px != null) {
          ax = ft.ancora.px; ay = ft.ancora.py; dx = ax - W / 2; dy = ay - H / 2;
          const d = Math.hypot(dx, dy) || 1, aw = ft.ancora.el.offsetWidth, ah = ft.ancora.el.offsetHeight;
          dx /= d; dy /= d;
          const dist = Math.abs(dx) * (aw / 2 + w / 2 + 14) + Math.abs(dy) * (ah / 2 + h / 2 + 14);
          ft.tx = ax + dx * dist - w / 2; ft.ty = ay + dy * dist - h / 2;
          // sem espaço em cima ou embaixo: vai para o lado do vizinho
          if (ft.ty < 64 || ft.ty > H - h - 72) { const lado = dx >= 0 ? 1 : -1; ft.tx = ax + lado * (aw / 2 + 14) - (lado < 0 ? w : 0); ft.ty = ay - h / 2; }
        } else { // sem vizinho: embaixo do ponto atual
          const f = els.get("@foco"); ax = f ? f.px : W / 2; ay = f ? f.py : H / 2;
          ft.tx = ax + ft.lado * (w * .6 + 8) - w / 2; ft.ty = ay + (f ? f.el.offsetHeight / 2 : 60) + 18;
        }
        ft.tx = Math.max(8, Math.min(W - w - 8, ft.tx)); ft.ty = Math.max(64, Math.min(H - h - 72, ft.ty)); // longe dos cantos dos realms
      });
      const tudo = [...els.values(), ...fotos];
      tudo.forEach((e, i) => {
        e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; e.a += (e.ta - e.a) * (reduz ? 1 : .12);
        const ox = e.centro || e.canto ? 0 : Math.sin(t / 1900 + i * 1.7) * 4 * vivo, oy = e.centro || e.canto ? 0 : Math.cos(t / 2300 + i) * 4 * vivo;
        const w = e.el.offsetWidth, h = e.el.offsetHeight;
        // o rótulo central e os chips centrados ficam centrados no ponto
        const dx = e.centro ? -w / 2 : (e.el.classList.contains("viz") ? -w / 2 : 0), dy = e.centro ? -h / 2 : (e.el.classList.contains("viz") ? -h / 2 : 0);
        e.el.style.transform = `translate(${(e.x + ox + dx).toFixed(1)}px,${(e.y + oy + dy).toFixed(1)}px)`;
        e.el.style.opacity = e.a.toFixed(3);
        e.el.style.pointerEvents = e.ta > .5 ? "" : "none";
        e.px = e.x + ox; e.py = e.y + oy;
      });
      fotos = fotos.filter(f => !(f.morre && f.a < .02 && (f.el.remove(), true)));
      // fios: do ponto atual para os vizinhos (cinza) e para os realms ligados (na cor do realm)
      if (atual) {
        const f = els.get("@foco"), c = atual.tipo === "realm" ? els.get(atual.k) : f;
        const cx0 = c ? c.px : W / 2, cy0 = c ? c.py : H / 2;
        let d = "";
        els.forEach((e, k) => {
          if (k === "@foco" || e.a < .05 || !e.el.classList.contains("viz")) return;
          const mx = (cx0 + e.px) / 2 + (e.py - cy0) * .18, my = (cy0 + e.py) / 2 - (e.px - cx0) * .18;
          d += `<path d="M${cx0.toFixed(1)},${cy0.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${e.px.toFixed(1)},${e.py.toFixed(1)}" stroke="#141414" stroke-opacity="${(.32 * e.a).toFixed(2)}" stroke-width="1" fill="none"/>`;
        });
        realms.forEach(r => {
          const e = els.get(r.k); if (r === atual || !atual.lig.has(r.k)) return;
          const w = e.el.offsetWidth, h = e.el.offsetHeight, ex = e.px + w / 2, ey = e.py + (r.canto[1] > .5 ? 0 : h);
          const mx = (cx0 + ex) / 2 + (ey - cy0) * .12, my = (cy0 + ey) / 2 - (ex - cx0) * .12;
          d += `<path d="M${cx0.toFixed(1)},${cy0.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}" stroke="${r.realm.hex}" stroke-width="2" fill="none"/>`;
        });
        fios.innerHTML = d;
      }
      requestAnimationFrame(quadro);
    })(t0);

    vaiPara(sorteia(realms), false);

    // ----- letreiro das categorias: o que fazemos, com imagens e vitórias -----
    const cats = embaralha([...NOS.values()].filter(n => n.tipo === "categoria"));
    const imgsDe = c => embaralha([...new Set(M.projetos.flatMap(p => p.recs.filter(x => (x.categoria || "").toLowerCase() === c.nome.toLowerCase() && x.imagem).map(x => x.imagem)).concat([...c.projetos].map(p => p.imagens[0]).filter(Boolean)))]).slice(0, 3);
    const item = c => `<span class="cat"><span class="par">(</span><span class="nome">${esc(c.nome)}</span>${c.vitorias ? `<span class="trofeu" title="${c.vitorias} ${c.vitorias === 1 ? "win" : "wins"}">${TROFEU}${c.vitorias}X</span>` : ""}<span class="par">)</span>${imgsDe(c).map(s => `<img src="${esc(s)}" alt="" loading="lazy" style="--h:${sorteia([56, 64, 72, 84, 96])}px">`).join("")}</span>`;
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
