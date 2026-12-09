/* Editor futuro · blocos de conexão
   Monta a estrutura de um texto em blocos e linhas (setas, conectores, âncoras),
   com contextos ao fundo. Calcula o percurso, avisa o que está solto e exporta
   o mapa em CSV e JSON (inteiro ou só uma parte). Importa de volta pelos IDs.
   Especificação: /blog/editor-futuro/ESPEC.md */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const CHAVE = "gira-editor-futuro";
  const LARG = 240, PORTA_Y = 44;
  const CIRC = '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M10 24C6 8 90 2 95 18c4 16-74 22-88 8C2 20 18 9 42 7"/></svg>';

  const PAPEIS = [["", "sem papel"], ["proposta", "proposta"], ["defesa", "defesa"], ["contra", "contra-argumento"], ["exemplo", "exemplo"], ["dado", "dado"], ["pergunta", "pergunta"], ["conclusao", "conclusão"]];
  const COR_PAPEL = { proposta: "rosa", defesa: "ouro", contra: "violeta", exemplo: "turquesa", dado: "cobalto", pergunta: "ouro-vivo", conclusao: "rosa-vivo", fonte: "turquesa", explica: "violeta" };
  const NOME_PAPEL = { ...Object.fromEntries(PAPEIS), fonte: "fonte", explica: "explica" };
  const TIPOS = { seta: "Seta", conector: "Conector", ancora: "Âncora" };
  const SUGESTOES = {
    seta: ["sustenta", "mas", "portanto", "porque", "aprofunda", "responde", "exemplifica", "retoma"],
    conector: ["ecoa", "contrasta", "compara", "é o mesmo que", "tensiona"],
    ancora: ["prova", "ilustra", "contesta", "contextualiza", "explica"]
  };
  const CORES_CTX = ["ouro", "rosa", "turquesa", "violeta", "cobalto"];

  /* ---------- estado ---------- */
  const novo = () => ({ mapa: "M01", seq: { C: 0, B: 0, L: 0 }, contextos: [], blocos: [], ligacoes: [] });
  let S = novo();
  try { const s = JSON.parse(localStorage.getItem(CHAVE)); if (s && s.blocos) S = Object.assign(novo(), s); } catch (e) {}
  let V = { x: 60, y: 40, z: 1 };
  try { const v = JSON.parse(localStorage.getItem(CHAVE + "-vista")); if (v && v.z) V = v; } catch (e) {}
  let sel = { tipo: null, ids: new Set() };
  let tipoLinha = "seta";
  const alturas = {};
  let calc = { ordem: {}, percurso: [], retorno: new Set(), ctxDe: {}, soltos: [], fora: [] };

  const pad = (n, k) => String(n).padStart(k, "0");
  const novoId = t => { S.seq[t] = (S.seq[t] || 0) + 1; return `${S.mapa}-${t}${pad(S.seq[t], t === "C" ? 2 : 3)}`; };
  const curto = id => String(id).replace(/^[^-]+-/, "");
  const bloco = id => S.blocos.find(b => b.id === id);
  const ligacao = id => S.ligacoes.find(l => l.id === id);
  const contexto = id => S.contextos.find(c => c.id === id);
  const altura = b => alturas[b.id] || 90;

  /* ---------- histórico (desfazer/refazer) ---------- */
  let hist = [], futuro = [], textoEspera = null;
  function antes() { hist.push(JSON.stringify(S)); if (hist.length > 120) hist.shift(); futuro = []; botoesHist(); }
  function antesTexto() { if (!textoEspera) antes(); clearTimeout(textoEspera); textoEspera = setTimeout(() => { textoEspera = null; }, 900); }
  function desfazer() { if (!hist.length) return; futuro.push(JSON.stringify(S)); S = JSON.parse(hist.pop()); limpaSel(); tudo(); }
  function refazer() { if (!futuro.length) return; hist.push(JSON.stringify(S)); S = JSON.parse(futuro.pop()); limpaSel(); tudo(); }
  function botoesHist() { $("#desfazer").disabled = !hist.length; $("#refazer").disabled = !futuro.length; }

  /* ---------- salvar ---------- */
  let salvaEspera;
  function salva() {
    clearTimeout(salvaEspera);
    salvaEspera = setTimeout(() => {
      try { localStorage.setItem(CHAVE, JSON.stringify(S)); localStorage.setItem(CHAVE + "-vista", JSON.stringify(V)); $("#salvo").textContent = "salvo neste navegador"; }
      catch (e) { $("#salvo").textContent = "não deu para salvar aqui: exporte o mapa"; }
    }, 400);
  }

  /* ---------- cálculos: contextos, percurso, retornos, soltos ---------- */
  function calcular() {
    const ctxDe = {};
    S.blocos.forEach(b => {
      const cx = b.x + LARG / 2, cy = b.y + altura(b) / 2;
      let melhor = null, area = Infinity;
      S.contextos.forEach(c => { if (cx >= c.x && cx <= c.x + c.w && cy >= c.y && cy <= c.y + c.h && c.w * c.h < area) { melhor = c.id; area = c.w * c.h; } });
      ctxDe[b.id] = melhor;
    });
    const inicial = S.blocos.find(b => b.inicial) || null;
    const ordem = {}, percurso = [], retorno = new Set();
    const setasDe = id => S.ligacoes.filter(l => l.tipo === "seta" && l.de === id && bloco(l.para))
      .sort((a, b) => (+a.numero || 1e9) - (+b.numero || 1e9) || bloco(a.para).y - bloco(b.para).y || bloco(a.para).x - bloco(b.para).x);
    const visita = id => {
      percurso.push(id); ordem[id] = percurso.length;
      setasDe(id).forEach(l => { if (ordem[l.para]) retorno.add(l.id); else visita(l.para); });
    };
    if (inicial) visita(inicial.id);
    const ligados = new Set(); S.ligacoes.forEach(l => { ligados.add(l.de); ligados.add(l.para); });
    const presos = new Set(S.ligacoes.filter(l => l.tipo !== "seta" || ligacao(l.para)).map(l => l.de));
    S.ligacoes.filter(l => l.tipo === "conector").forEach(l => presos.add(l.para));
    const soltos = S.blocos.filter(b => !ligados.has(b.id) && !(b.inicial && S.blocos.length === 1)).map(b => b.id);
    const fora = S.blocos.filter(b => ligados.has(b.id) && !ordem[b.id] && !presos.has(b.id)).map(b => b.id);
    calc = { ordem, percurso, retorno, ctxDe, soltos, fora, inicial: inicial?.id };
  }
  const papelDe = b => b.papel || (S.ligacoes.some(l => l.de === b.id && ligacao(l.para)) ? "explica" : S.ligacoes.some(l => l.de === b.id && l.tipo === "ancora") ? "fonte" : "");

  /* ---------- vista ---------- */
  const palco = $("#palco"), mundo = $("#mundo");
  function aplicaVista() {
    mundo.style.transform = `translate(${V.x}px,${V.y}px) scale(${V.z})`;
    palco.style.setProperty("--grade", 24 * V.z + "px");
    palco.style.setProperty("--gx", V.x + "px"); palco.style.setProperty("--gy", V.y + "px");
    $("#zoom").textContent = Math.round(V.z * 100) + "%";
    salva();
  }
  const paraMundo = (cx, cy) => { const r = palco.getBoundingClientRect(); return { x: (cx - r.left - V.x) / V.z, y: (cy - r.top - V.y) / V.z }; };
  function zoomEm(f, cx, cy) {
    const r = palco.getBoundingClientRect();
    if (cx == null) { cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
    const z = Math.min(2.2, Math.max(0.25, V.z * f)), p = paraMundo(cx, cy);
    V.z = z; V.x = cx - r.left - p.x * z; V.y = cy - r.top - p.y * z; aplicaVista();
  }
  function enquadrar() {
    const caixas = [...S.blocos.map(b => [b.x, b.y, b.x + LARG, b.y + altura(b)]), ...S.contextos.map(c => [c.x, c.y, c.x + c.w, c.y + c.h])];
    if (!caixas.length) { V = { x: 60, y: 40, z: 1 }; aplicaVista(); return; }
    const x0 = Math.min(...caixas.map(c => c[0])), y0 = Math.min(...caixas.map(c => c[1])), x1 = Math.max(...caixas.map(c => c[2])), y1 = Math.max(...caixas.map(c => c[3]));
    const r = palco.getBoundingClientRect(), m = 70;
    V.z = Math.min(1.4, Math.max(0.25, Math.min((r.width - 2 * m) / (x1 - x0 || 1), (r.height - 2 * m - 60) / (y1 - y0 || 1))));
    V.x = (r.width - (x1 - x0) * V.z) / 2 - x0 * V.z; V.y = (r.height - 60 - (y1 - y0) * V.z) / 2 - y0 * V.z;
    aplicaVista();
  }
  function centrarEm(x, y) { const r = palco.getBoundingClientRect(); V.x = r.width / 2 - x * V.z; V.y = r.height / 2 - y * V.z; aplicaVista(); }

  /* ---------- desenhar ---------- */
  function desenhaContextos() {
    $("#camada-contextos").innerHTML = S.contextos.map(c => `<div class="ef-ctx${sel.tipo === "contexto" && sel.ids.has(c.id) ? " ativo" : ""}" data-ctx="${c.id}"
  style="left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px;--t:var(--${c.cor || "ouro"})">
  <div class="ef-ctx-barra" data-arrasta-ctx><span class="codigo">${esc(curto(c.id))}</span><span class="ef-ctx-nome">${esc(c.nome || "Contexto sem nome")}</span></div>
  ${c.desc ? `<p class="ef-ctx-desc">${esc(c.desc)}</p>` : ""}
  <span class="ef-ctx-alca" data-alca></span></div>`).join("");
  }
  function desenhaBlocos() {
    const cam = $("#camada-blocos");
    cam.innerHTML = S.blocos.map(b => {
      const p = papelDe(b), o = calc.ordem[b.id];
      const solto = calc.soltos.includes(b.id) || calc.fora.includes(b.id);
      const temImg = b.linkImagem;
      return `<div class="ef-bloco${b.inicial ? " inicial" : ""}${sel.tipo === "bloco" && sel.ids.has(b.id) ? " ativo" : ""}${solto ? " solto" : ""}" data-bloco="${b.id}" style="left:${b.x}px;top:${b.y}px;--a:var(--${COR_PAPEL[p] || "papel"})">
  <div class="ef-aba" data-arrasta><span>${esc(curto(b.id))}</span>${b.inicial ? '<span class="papel">início</span>' : p ? `<span class="papel">${esc(NOME_PAPEL[p])}</span>` : ""}</div>
  ${o ? `<span class="ef-ordem" title="Lugar no percurso">${pad(o, 2)}</span>` : ""}
  <div class="ef-corpo" data-arrasta>
    <p class="ef-texto${b.texto ? "" : " vazio"}">${b.texto ? esc(b.texto) : b.inicial ? "Título do texto" : "Escreva no painel"}</p>
    ${b.link ? `<div class="ef-link${temImg ? "" : " sem-img"}">${temImg ? `<img src="${esc(b.linkImagem)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}<div><b>${esc(b.linkTitulo || b.link)}</b><span>${esc(b.linkSite || hostDe(b.link))}</span></div></div>` : ""}
  </div>
  <span class="ef-porta entra" aria-hidden="true"></span>
  <span class="ef-porta sai" data-porta title="Arraste para ligar"></span>
</div>`;
    }).join("");
    $$(".ef-bloco", cam).forEach(el => { alturas[el.dataset.bloco] = el.offsetHeight; });
  }
  const hostDe = u => { try { return new URL(u).hostname; } catch (e) { return ""; } };

  function geometria() {
    const g = {};
    const sai = b => ({ x: b.x + LARG + 1, y: b.y + PORTA_Y });
    const entra = b => ({ x: b.x - 1, y: b.y + PORTA_Y });
    const curva = (a, z) => {
      const dx = Math.max(60, Math.abs(z.x - a.x) / 2);
      const p1 = { x: a.x + dx, y: a.y }, p2 = { x: z.x - dx, y: z.y };
      const mid = { x: (a.x + 3 * p1.x + 3 * p2.x + z.x) / 8, y: (a.y + 3 * p1.y + 3 * p2.y + z.y) / 8 };
      return { d: `M${a.x} ${a.y}C${p1.x} ${p1.y} ${p2.x} ${p2.y} ${z.x} ${z.y}`, mid };
    };
    S.ligacoes.forEach(l => { const a = bloco(l.de), z = bloco(l.para); if (a && z) g[l.id] = curva(sai(a), entra(z)); });
    S.ligacoes.forEach(l => {
      const a = bloco(l.de), z = ligacao(l.para);
      if (a && z && g[z.id]) {
        const m = g[z.id].mid, o = sai(a), dx = m.x - o.x, dy = m.y - o.y;
        const d = `M${o.x} ${o.y}C${o.x + Math.max(50, Math.abs(dx) / 2)} ${o.y} ${m.x} ${m.y - Math.sign(dy || 1) * 60} ${m.x} ${m.y - Math.sign(dy || 1) * 8}`;
        g[l.id] = { d, mid: { x: (o.x + m.x) / 2 + 20, y: (o.y + m.y) / 2 }, paraLinha: true };
      }
    });
    return g;
  }
  function desenhaLinhas() {
    const g = geometria();
    $("#g-linhas").innerHTML = S.ligacoes.filter(l => g[l.id]).map(l => {
      const cls = `ef-linha ${l.tipo}${calc.retorno.has(l.id) ? " retorno" : ""}${sel.tipo === "ligacao" && sel.ids.has(l.id) ? " ativo" : ""}`;
      const marca = l.tipo === "seta" ? ' marker-end="url(#ponta)"' : l.tipo === "ancora" ? ' marker-end="url(#ancora)"' : "";
      return `<path class="${cls}" d="${g[l.id].d}"${marca}/><path class="ef-toque" data-linha="${l.id}" d="${g[l.id].d}"/>`;
    }).join("");
    $("#camada-rotulos").innerHTML = S.ligacoes.filter(l => g[l.id]).map(l => {
      const m = g[l.id].mid, r = calc.retorno.has(l.id);
      return `<div class="ef-rot ${l.tipo}${r ? " retorno" : ""}${l.nome || r ? "" : " sem-nome"}${sel.tipo === "ligacao" && sel.ids.has(l.id) ? " ativo" : ""}" data-rot="${l.id}" style="left:${m.x}px;top:${m.y}px" title="${esc(TIPOS[l.tipo])} ${esc(curto(l.id))}: clique duas vezes para nomear">
  <span class="ef-ponto"></span><span class="ef-nome">${esc(l.nome || (r ? "retorno" : ""))}${l.numero && l.tipo === "seta" ? ` · ${esc(l.numero)}` : ""}</span></div>`;
    }).join("");
  }
  function tudo(semInspetor) {
    calcular(); desenhaContextos(); desenhaBlocos(); calcular(); desenhaBlocos(); desenhaLinhas();
    if (!semInspetor) inspetor();
    $("#vazio").hidden = S.blocos.length > 0;
    $("#mapa-codigo").value = S.mapa;
    botoesHist(); botaoParte(); salva();
  }
  function soMover() { calcular(); desenhaLinhas(); $$(".ef-bloco").forEach(el => { const b = bloco(el.dataset.bloco); el.style.left = b.x + "px"; el.style.top = b.y + "px"; }); }

  /* ---------- seleção ---------- */
  function seleciona(tipo, id, somar) {
    if (somar && sel.tipo === tipo && tipo === "bloco") { sel.ids.has(id) ? sel.ids.delete(id) : sel.ids.add(id); if (!sel.ids.size) sel.tipo = null; }
    else sel = { tipo, ids: new Set([id]) };
    tudo();
  }
  function limpaSel() { sel = { tipo: null, ids: new Set() }; }
  function botaoParte() { $("#exportar-parte").disabled = !((sel.tipo === "bloco" && sel.ids.size) || sel.tipo === "contexto"); }

  /* ---------- criar e apagar ---------- */
  function criaBloco(x, y, extra = {}) {
    antes();
    const b = { id: novoId("B"), texto: "", papel: "", inicial: !S.blocos.length, link: "", nota: "", x: Math.round(x), y: Math.round(y), ...extra };
    S.blocos.push(b); sel = { tipo: "bloco", ids: new Set([b.id]) }; tudo();
    setTimeout(() => $("#i-texto")?.focus(), 30);
    return b;
  }
  function criaContexto(x, y) {
    antes();
    const usadas = S.contextos.map(c => c.cor);
    const c = { id: novoId("C"), nome: "", desc: "", cor: CORES_CTX.find(k => !usadas.includes(k)) || CORES_CTX[S.contextos.length % 5], nota: "", x: Math.round(x), y: Math.round(y), w: 560, h: 380 };
    S.contextos.push(c); sel = { tipo: "contexto", ids: new Set([c.id]) }; tudo();
    setTimeout(() => $("#i-nome")?.focus(), 30);
  }
  function liga(de, para, tipo = tipoLinha) {
    if (!de || !para || de === para) return;
    const l0 = ligacao(para);
    if (l0 && (l0.de === de)) return;
    if (S.ligacoes.some(l => l.de === de && l.para === para && l.tipo === tipo)) return;
    antes();
    const l = { id: novoId("L"), tipo, nome: "", de, para, numero: "", nota: "" };
    S.ligacoes.push(l); sel = { tipo: "ligacao", ids: new Set([l.id]) }; tudo();
  }
  function apaga() {
    if (!sel.tipo || !sel.ids.size) return;
    antes();
    if (sel.tipo === "bloco") {
      S.blocos = S.blocos.filter(b => !sel.ids.has(b.id));
      let saiu = true;
      while (saiu) { const n = S.ligacoes.length; S.ligacoes = S.ligacoes.filter(l => bloco(l.de) && (bloco(l.para) || ligacao(l.para))); saiu = S.ligacoes.length !== n; }
    } else if (sel.tipo === "ligacao") {
      S.ligacoes = S.ligacoes.filter(l => !sel.ids.has(l.id));
      S.ligacoes = S.ligacoes.filter(l => bloco(l.para) || ligacao(l.para));
    } else if (sel.tipo === "contexto") S.contextos = S.contextos.filter(c => !sel.ids.has(c.id));
    limpaSel(); tudo();
  }
  function tornaInicial(id) { antes(); S.blocos.forEach(b => { b.inicial = b.id === id; }); tudo(); }

  /* ---------- inspetor ---------- */
  const insp = $("#inspetor");
  function pintaSel(el, v) {
    $$("button", el).forEach(b => {
      const on = b.dataset.v === String(v); b.setAttribute("aria-pressed", on);
      const s = $("svg", b); if (on && !s && el.classList.contains("sel")) b.insertAdjacentHTML("beforeend", CIRC); if (!on && s) s.remove();
    });
  }
  const resumo = (t, n = 60) => { t = String(t || "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1) + "…" : t; };
  const rotBloco = id => { const b = bloco(id); if (b) return `${curto(id)} · ${resumo(b.texto || (b.inicial ? "título" : "sem texto"), 34)}`; const l = ligacao(id); return l ? `linha ${curto(id)}${l.nome ? " · " + l.nome : ""}` : id; };
  const itemLista = (id, tipo, txt, dir) => `<li><button type="button" data-ir="${id}" data-ir-tipo="${tipo}"><span class="codigo">${esc(curto(id))}</span><span>${esc(txt)}</span>${dir ? `<span class="tipo">${esc(dir)}</span>` : ""}</button></li>`;

  function inspetor() {
    if (sel.tipo === "bloco" && sel.ids.size === 1) return inspBloco(bloco([...sel.ids][0]));
    if (sel.tipo === "bloco" && sel.ids.size > 1) return inspVarios();
    if (sel.tipo === "ligacao") return inspLinha(ligacao([...sel.ids][0]));
    if (sel.tipo === "contexto") return inspContexto(contexto([...sel.ids][0]));
    inspMapa();
  }
  function inspMapa() {
    const nS = calc.soltos.length, nF = calc.fora.length;
    insp.innerHTML = `<div class="ef-insp-capa" style="--t:var(--rosa)"><div class="dados"><span class="versal">Mapa</span><span class="codigo">${esc(S.mapa)}</span></div>
<h2>${S.blocos.length} blocos <em>· ${S.ligacoes.length} linhas</em></h2></div>
<div class="ef-insp-corpo">
${!calc.inicial && S.blocos.length ? `<p class="ef-aviso">Nenhum bloco inicial. Clique com o direito num bloco → "Tornar bloco inicial".</p>` : ""}
${nS ? `<p class="ef-aviso">${nS} ${nS > 1 ? "blocos soltos" : "bloco solto"}, sem nenhuma linha.</p>` : ""}
${nF ? `<p class="ef-aviso">${nF} ${nF > 1 ? "blocos têm" : "bloco tem"} linhas, mas fica fora do percurso a partir do início.</p>` : ""}
<div class="ef-campo"><span class="versal">Percurso <small>a ordem do texto</small></span>
<ol class="ef-lista">${calc.percurso.map(id => itemLista(id, "bloco", resumo(bloco(id).texto || (bloco(id).inicial ? "título" : "sem texto"), 46), pad(calc.ordem[id], 2))).join("") || '<li class="ef-dica" style="padding:8px 0">O percurso começa no bloco inicial e segue as setas.</li>'}</ol></div>
${S.contextos.length ? `<div class="ef-campo"><span class="versal">Contextos</span><ol class="ef-lista">${S.contextos.map(c => itemLista(c.id, "contexto", c.nome || "sem nome", S.blocos.filter(b => calc.ctxDe[b.id] === c.id).length + " blocos")).join("")}</ol></div>` : ""}
${[...calc.soltos, ...calc.fora].length ? `<div class="ef-campo"><span class="versal">Soltos e fora do percurso</span><ol class="ef-lista">${[...calc.soltos, ...calc.fora].map(id => itemLista(id, "bloco", resumo(bloco(id).texto || "sem texto", 46), calc.soltos.includes(id) ? "solto" : "fora")).join("")}</ol></div>` : ""}
<div class="ef-campo"><span class="versal">Como usar</span>
<p class="ef-dica">Clique duas vezes no quadro para criar um bloco. Arraste a bolinha da direita de um bloco até outro bloco para ligar, ou até o losango no meio de uma linha para explicar aquela relação. O tipo da linha nova é o escolhido embaixo. Clique duas vezes numa linha (ou use o botão direito) para dar nome. Shift + clique seleciona vários blocos. Arrastar o fundo move o quadro; Ctrl + roda do mouse aproxima.</p></div>
<div class="ef-linha-botoes"><button class="botao ef-apagar" type="button" id="novo-mapa">Começar outro mapa</button></div>
</div>`;
    $("#novo-mapa").addEventListener("click", e => {
      const b = e.currentTarget;
      if (!b.classList.contains("confirma")) { b.classList.add("confirma"); b.textContent = "Apagar este mapa? (exporte antes)"; setTimeout(() => { b.classList.remove("confirma"); b.textContent = "Começar outro mapa"; }, 3500); return; }
      antes(); const m = S.mapa.replace(/\d+$/, n => pad(+n + 1, n.length)); S = novo(); S.mapa = m === S.mapa ? "M02" : m; limpaSel(); V = { x: 60, y: 40, z: 1 }; aplicaVista(); tudo();
    });
  }
  function inspBloco(b) {
    if (!b) return inspMapa();
    const p = papelDe(b), entram = S.ligacoes.filter(l => l.para === b.id), saem = S.ligacoes.filter(l => l.de === b.id);
    const ctx = contexto(calc.ctxDe[b.id]);
    insp.innerHTML = `<div class="ef-insp-capa" style="--t:var(--${b.inicial ? "ouro-vivo" : COR_PAPEL[p] || "papel"})"><div class="dados"><span class="versal">${b.inicial ? "Bloco inicial" : "Bloco"}${(p === "fonte" || p === "explica") && !b.papel ? " · " + p : ""}</span><span class="codigo">${esc(b.id)}</span></div>
<h2>${calc.ordem[b.id] ? `${pad(calc.ordem[b.id], 2)} <em>no percurso</em>` : calc.soltos.includes(b.id) ? "Solto" : calc.fora.includes(b.id) ? "Fora do percurso" : "Preso <em>a outro bloco</em>"}</h2></div>
<div class="ef-insp-corpo">
<label class="ef-campo"><span class="versal">${b.inicial ? "Título" : "Texto"}</span><textarea id="i-texto" rows="${b.inicial ? 2 : 5}" data-k="texto" placeholder="${b.inicial ? "O título do texto" : "A ideia deste bloco"}">${esc(b.texto)}</textarea></label>
<div class="ef-duas">
  <label class="ef-campo"><span class="versal">Papel</span><select data-k="papel">${PAPEIS.map(([v, n]) => `<option value="${v}"${b.papel === v ? " selected" : ""}>${n}</option>`).join("")}</select></label>
  <label class="ef-check" style="align-self:end;padding-bottom:8px"><input type="checkbox" id="i-inicial"${b.inicial ? " checked" : ""}><span>Bloco inicial</span></label>
</div>
<div class="ef-campo"><span class="versal">Link <small>puxa título, resumo e imagem</small></span>
  <div style="display:flex;gap:6px"><input data-k="link" type="url" placeholder="https://" value="${esc(b.link)}"><button class="botao" type="button" id="i-puxar">Puxar</button></div>
  <span class="ef-dica" id="i-link-msg"></span></div>
${b.link ? `<label class="ef-campo"><span class="versal">Título do link</span><input data-k="linkTitulo" value="${esc(b.linkTitulo)}"></label>
<label class="ef-campo"><span class="versal">Resumo do link</span><textarea data-k="linkShort" rows="2">${esc(b.linkShort)}</textarea></label>
<label class="ef-campo"><span class="versal">Imagem do link</span><input data-k="linkImagem" value="${esc(b.linkImagem)}"></label>` : ""}
<label class="ef-campo"><span class="versal">Nota para a IA</span><textarea data-k="nota" rows="2" placeholder="Como usar este bloco no texto">${esc(b.nota)}</textarea></label>
<dl class="ef-ficha"><div><dt class="versal">Contexto</dt><dd>${ctx ? esc(curto(ctx.id) + " · " + (ctx.nome || "sem nome")) : "nenhum"}</dd></div>
<div><dt class="versal">Ordem</dt><dd>${calc.ordem[b.id] ? pad(calc.ordem[b.id], 2) : "–"}</dd></div></dl>
${entram.length || saem.length ? `<div class="ef-campo"><span class="versal">Linhas</span><ol class="ef-lista">${[...saem.map(l => itemLista(l.id, "ligacao", `→ ${rotBloco(l.para)}`, (l.nome || TIPOS[l.tipo]))), ...entram.map(l => itemLista(l.id, "ligacao", `← ${rotBloco(l.de)}`, (l.nome || TIPOS[l.tipo])))].join("")}</ol></div>` : `<p class="ef-dica">Arraste a bolinha da direita deste bloco até outro bloco para ligar.</p>`}
<div class="ef-linha-botoes"><button class="botao" type="button" id="i-duplicar">Duplicar</button><button class="botao ef-apagar" type="button" id="i-apagar">Apagar bloco</button></div>
</div>`;
    ligaCampos(b);
    $("#i-inicial").addEventListener("change", e => { if (e.target.checked) tornaInicial(b.id); else { antes(); b.inicial = false; tudo(); } });
    $("#i-puxar").addEventListener("click", () => puxaLink(b));
    $("#i-duplicar").addEventListener("click", () => { const c = JSON.parse(JSON.stringify(b)); delete c.id; c.inicial = false; criaBloco(b.x + 30, b.y + altura(b) + 30, c); });
    botaoApagar($("#i-apagar"));
  }
  function inspVarios() {
    const ids = [...sel.ids];
    insp.innerHTML = `<div class="ef-insp-capa" style="--t:var(--cobalto)"><div class="dados"><span class="versal">Seleção</span><span class="codigo">${ids.length} blocos</span></div><h2>${ids.length} blocos <em>selecionados</em></h2></div>
<div class="ef-insp-corpo"><ol class="ef-lista">${ids.map(id => itemLista(id, "bloco", resumo(bloco(id)?.texto || "sem texto", 46))).join("")}</ol>
<p class="ef-dica">"Exportar seleção" exporta estes blocos, as fontes presas a eles e as linhas entre eles.</p>
<div class="ef-linha-botoes"><button class="botao orquidea" type="button" id="i-parte">Exportar seleção</button><button class="botao ef-apagar" type="button" id="i-apagar">Apagar ${ids.length} blocos</button></div></div>`;
    $("#i-parte").addEventListener("click", () => exportar(true));
    botaoApagar($("#i-apagar"));
  }
  function inspLinha(l) {
    if (!l) return inspMapa();
    const explicam = S.ligacoes.filter(x => x.para === l.id), r = calc.retorno.has(l.id);
    const usados = [...new Set([...SUGESTOES[l.tipo], ...S.ligacoes.filter(x => x.tipo === l.tipo && x.nome).map(x => x.nome)])];
    const cor = { seta: "papel", conector: "violeta", ancora: "turquesa" }[l.tipo];
    insp.innerHTML = `<div class="ef-insp-capa" style="--t:var(--${r ? "rosa" : cor})"><div class="dados"><span class="versal">${TIPOS[l.tipo]}${r ? " · retorno" : ""}</span><span class="codigo">${esc(l.id)}</span></div>
<h2>${esc(l.nome || "sem nome")}</h2></div>
<div class="ef-insp-corpo">
<div class="ef-campo"><span class="versal">Tipo</span><div class="sel" id="i-tipo"><button type="button" data-v="seta">Seta</button><button type="button" data-v="conector">Conector</button><button type="button" data-v="ancora">Âncora</button></div></div>
<label class="ef-campo"><span class="versal">Nome <small>o tipo de conexão</small></span><input id="i-nome" data-k="nome" list="i-nomes" value="${esc(l.nome)}" placeholder="${esc(SUGESTOES[l.tipo][0])}"><datalist id="i-nomes">${usados.map(n => `<option value="${esc(n)}">`).join("")}</datalist></label>
<div class="ef-linha-botoes">${usados.slice(0, 8).map(n => `<button class="botao orquidea" type="button" data-nome="${esc(n)}">${esc(n)}</button>`).join("")}</div>
${l.tipo === "seta" ? `<label class="ef-campo"><span class="versal">Número <small>força a ordem entre ramos</small></span><input data-k="numero" type="number" min="1" value="${esc(l.numero)}"></label>` : ""}
<label class="ef-campo"><span class="versal">Nota para a IA</span><textarea data-k="nota" rows="2" placeholder="Como fazer esta passagem no texto">${esc(l.nota)}</textarea></label>
<dl class="ef-ficha"><div><dt class="versal">De</dt><dd>${esc(rotBloco(l.de))}</dd></div><div><dt class="versal">Para</dt><dd>${esc(rotBloco(l.para))}</dd></div>
${r ? `<div><dt class="versal">Retorno</dt><dd>volta a um bloco já percorrido</dd></div>` : ""}</dl>
${explicam.length ? `<div class="ef-campo"><span class="versal">Blocos que explicam esta linha</span><ol class="ef-lista">${explicam.map(x => itemLista(x.de, "bloco", rotBloco(x.de), x.nome || TIPOS[x.tipo])).join("")}</ol></div>` : `<p class="ef-dica">Para explicar esta relação, arraste a bolinha de um bloco até o losango no meio desta linha.</p>`}
<div class="ef-linha-botoes">${bloco(l.para) ? '<button class="botao" type="button" id="i-inverter">Inverter sentido</button>' : ""}<button class="botao ef-apagar" type="button" id="i-apagar">Apagar linha</button></div>
</div>`;
    const ts = $("#i-tipo"); pintaSel(ts, l.tipo);
    ts.addEventListener("click", e => { const x = e.target.closest("button"); if (!x || x.dataset.v === l.tipo) return; antes(); l.tipo = x.dataset.v; if (l.tipo !== "seta") l.numero = ""; tudo(); });
    $$("[data-nome]").forEach(x => x.addEventListener("click", () => { antes(); l.nome = x.dataset.nome; tudo(); }));
    $("#i-inverter")?.addEventListener("click", () => { antes(); [l.de, l.para] = [l.para, l.de]; tudo(); });
    ligaCampos(l, k => k === "nome" || k === "numero");
    botaoApagar($("#i-apagar"));
  }
  function inspContexto(c) {
    if (!c) return inspMapa();
    const dentro = S.blocos.filter(b => calc.ctxDe[b.id] === c.id);
    insp.innerHTML = `<div class="ef-insp-capa" style="--t:var(--${c.cor || "ouro"})"><div class="dados"><span class="versal">Contexto</span><span class="codigo">${esc(c.id)}</span></div>
<h2><em>${esc(c.nome || "sem nome")}</em></h2></div>
<div class="ef-insp-corpo">
<label class="ef-campo"><span class="versal">Nome</span><input id="i-nome" data-k="nome" value="${esc(c.nome)}" placeholder="Parte A"></label>
<label class="ef-campo"><span class="versal">Descrição <small>tudo aqui é sobre…</small></span><textarea data-k="desc" rows="3">${esc(c.desc)}</textarea></label>
<div class="ef-campo"><span class="versal">Cor</span><div class="ef-cores" id="i-cor">${CORES_CTX.map(k => `<button type="button" data-v="${k}" style="--t:var(--${k})" title="${k}"></button>`).join("")}</div></div>
<label class="ef-campo"><span class="versal">Nota para a IA</span><textarea data-k="nota" rows="2">${esc(c.nota)}</textarea></label>
<div class="ef-campo"><span class="versal">Blocos neste contexto</span><ol class="ef-lista">${dentro.map(b => itemLista(b.id, "bloco", resumo(b.texto || "sem texto", 46), calc.ordem[b.id] ? pad(calc.ordem[b.id], 2) : "")).join("") || '<li class="ef-dica" style="padding:8px 0">Arraste blocos para cima deste contexto.</li>'}</ol></div>
<div class="ef-linha-botoes"><button class="botao orquidea" type="button" id="i-parte">Exportar este contexto</button><button class="botao ef-apagar" type="button" id="i-apagar">Apagar contexto</button></div>
<p class="ef-dica">Apagar o contexto não apaga os blocos.</p>
</div>`;
    const cs = $("#i-cor"); pintaSel(cs, c.cor);
    cs.addEventListener("click", e => { const x = e.target.closest("button"); if (!x) return; antes(); c.cor = x.dataset.v; tudo(); });
    $("#i-parte").addEventListener("click", () => exportar(true));
    ligaCampos(c, k => k === "nome" || k === "desc");
    botaoApagar($("#i-apagar"));
  }
  function ligaCampos(obj, redesenhaInspetor = () => false) {
    $$("[data-k]", insp).forEach(el => el.addEventListener("input", () => {
      antesTexto(); obj[el.dataset.k] = el.value;
      if (el.dataset.k === "link" && !el.value) { obj.linkTitulo = obj.linkShort = obj.linkImagem = obj.linkSite = ""; }
      calcular(); desenhaBlocos(); desenhaLinhas(); salva();
      if (redesenhaInspetor(el.dataset.k)) { const h = $(".ef-insp-capa h2", insp); if (h && obj.nome !== undefined) h.innerHTML = obj.id.includes("-C") ? `<em>${esc(obj.nome || "sem nome")}</em>` : esc(obj.nome || "sem nome"); }
      if (el.tagName === "SELECT") tudo();
    }));
    $$("[data-k='link']", insp).forEach(el => el.addEventListener("change", () => { if (obj.link && !obj.linkTitulo) puxaLink(obj); else tudo(); }));
  }
  function botaoApagar(b) {
    b?.addEventListener("click", () => {
      if (!b.classList.contains("confirma")) { const t = b.textContent; b.classList.add("confirma"); b.textContent = "Confirmar"; setTimeout(() => { b.classList.remove("confirma"); b.textContent = t; }, 2500); return; }
      apaga();
    });
  }
  insp.addEventListener("click", e => {
    const x = e.target.closest("[data-ir]"); if (!x) return;
    const id = x.dataset.ir, t = x.dataset.irTipo;
    sel = { tipo: t, ids: new Set([id]) }; tudo();
    if (t === "bloco") { const b = bloco(id); centrarEm(b.x + LARG / 2, b.y + altura(b) / 2); }
    if (t === "contexto") { const c = contexto(id); centrarEm(c.x + c.w / 2, c.y + c.h / 2); }
  });

  /* ---------- puxar link ---------- */
  async function puxaLink(b) {
    const msg = $("#i-link-msg");
    if (!b.link) return;
    try { new URL(b.link); } catch (e) { if (msg) msg.textContent = "Esse link não parece completo (comece com https://)."; return; }
    if (msg) msg.textContent = "Lendo o link…";
    try {
      const r = await fetch("/api/link?url=" + encodeURIComponent(b.link));
      const d = await r.json();
      if (!r.ok || d.erro) throw new Error(d.erro || r.status);
      antes();
      b.linkTitulo = d.titulo || ""; b.linkShort = d.short || ""; b.linkImagem = d.imagem || ""; b.linkSite = d.site || "";
      tudo();
      const m2 = $("#i-link-msg"); if (m2) m2.textContent = d.titulo ? "Pronto." : "O link abriu, mas não traz título.";
    } catch (e) {
      const m2 = $("#i-link-msg"); if (m2) m2.textContent = "Não deu para ler este link. Preencha à mão, se quiser.";
      b.linkSite = hostDe(b.link); tudo(); const m3 = $("#i-link-msg"); if (m3) m3.textContent = "Não deu para ler este link. Preencha à mão, se quiser.";
    }
  }

  /* ---------- interação no quadro ---------- */
  let gesto = null, ultimo = { id: null, t: 0 };
  const duplo = id => { const t = Date.now(), d = ultimo.id === id && t - ultimo.t < 420; ultimo = d ? { id: null, t: 0 } : { id, t }; return d; };
  palco.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    fechaMenu();
    const porta = e.target.closest("[data-porta]");
    const blocoEl = e.target.closest("[data-bloco]");
    const alca = e.target.closest("[data-alca]");
    const ctxBarra = e.target.closest("[data-arrasta-ctx]");
    const rot = e.target.closest("[data-rot]");
    const toque = e.target.closest("[data-linha]");
    const p = paraMundo(e.clientX, e.clientY);
    if (porta) {
      gesto = { tipo: "ligar", de: porta.closest("[data-bloco]").dataset.bloco };
    } else if (blocoEl) {
      const id = blocoEl.dataset.bloco;
      if (duplo(id) && !e.shiftKey) { setTimeout(() => $("#i-texto")?.focus(), 0); gesto = null; return; }
      if (!(sel.tipo === "bloco" && sel.ids.has(id)) || e.shiftKey) { seleciona("bloco", id, e.shiftKey); }
      gesto = { tipo: "mover", ini: p, orig: [...sel.ids].map(i => { const b = bloco(i); return { b, x: b.x, y: b.y }; }), moveu: false };
    } else if (rot || toque) {
      const id = (rot || toque).dataset.rot || (rot || toque).dataset.linha;
      if (e.target.closest("input")) return;
      gesto = null;
      if (duplo(id)) { e.preventDefault(); nomearInline(id); return; }
      if (!(sel.tipo === "ligacao" && sel.ids.has(id))) seleciona("ligacao", id);
      return;
    } else if (alca) {
      const c = contexto(alca.closest("[data-ctx]").dataset.ctx);
      if (!(sel.tipo === "contexto" && sel.ids.has(c.id))) seleciona("contexto", c.id);
      gesto = { tipo: "redim", c, ini: p, w: c.w, h: c.h, moveu: false };
    } else if (ctxBarra) {
      const c = contexto(ctxBarra.closest("[data-ctx]").dataset.ctx);
      if (!(sel.tipo === "contexto" && sel.ids.has(c.id))) seleciona("contexto", c.id);
      const dentro = S.blocos.filter(b => calc.ctxDe[b.id] === c.id).map(b => ({ b, x: b.x, y: b.y }));
      gesto = { tipo: "moverCtx", c, ini: p, x: c.x, y: c.y, dentro, moveu: false };
    } else {
      const ctxEl = e.target.closest("[data-ctx]");
      gesto = { tipo: "pan", sx: e.clientX, sy: e.clientY, vx: V.x, vy: V.y, moveu: false, ctx: ctxEl?.dataset.ctx };
      palco.classList.add("arrastando");
    }
    palco.setPointerCapture(e.pointerId);
  });
  palco.addEventListener("pointermove", e => {
    if (!gesto) return;
    const p = paraMundo(e.clientX, e.clientY);
    if (gesto.tipo === "pan") {
      const dx = e.clientX - gesto.sx, dy = e.clientY - gesto.sy;
      if (Math.abs(dx) + Math.abs(dy) > 3) gesto.moveu = true;
      V.x = gesto.vx + dx; V.y = gesto.vy + dy; aplicaVista();
    } else if (gesto.tipo === "mover") {
      const dx = p.x - gesto.ini.x, dy = p.y - gesto.ini.y;
      if (!gesto.moveu && Math.abs(dx) + Math.abs(dy) < 3 / V.z) return;
      if (!gesto.moveu) { antes(); gesto.moveu = true; }
      gesto.orig.forEach(o => { o.b.x = Math.round(o.x + dx); o.b.y = Math.round(o.y + dy); }); soMover();
    } else if (gesto.tipo === "moverCtx") {
      const dx = p.x - gesto.ini.x, dy = p.y - gesto.ini.y;
      if (!gesto.moveu && Math.abs(dx) + Math.abs(dy) < 3 / V.z) return;
      if (!gesto.moveu) { antes(); gesto.moveu = true; }
      gesto.c.x = Math.round(gesto.x + dx); gesto.c.y = Math.round(gesto.y + dy);
      gesto.dentro.forEach(o => { o.b.x = Math.round(o.x + dx); o.b.y = Math.round(o.y + dy); });
      const el = $(`[data-ctx="${gesto.c.id}"]`); el.style.left = gesto.c.x + "px"; el.style.top = gesto.c.y + "px"; soMover();
    } else if (gesto.tipo === "redim") {
      if (!gesto.moveu) { antes(); gesto.moveu = true; }
      gesto.c.w = Math.max(200, Math.round(gesto.w + p.x - gesto.ini.x)); gesto.c.h = Math.max(140, Math.round(gesto.h + p.y - gesto.ini.y));
      const el = $(`[data-ctx="${gesto.c.id}"]`); el.style.width = gesto.c.w + "px"; el.style.height = gesto.c.h + "px";
    } else if (gesto.tipo === "ligar") {
      const a = bloco(gesto.de), o = { x: a.x + LARG + 1, y: a.y + PORTA_Y };
      $("#linha-temp").setAttribute("d", `M${o.x} ${o.y}C${o.x + 80} ${o.y} ${p.x - 80} ${p.y} ${p.x} ${p.y}`);
      $$(".alvo").forEach(x => x.classList.remove("alvo"));
      const sob = document.elementFromPoint(e.clientX, e.clientY);
      const alvo = sob?.closest("[data-rot]") || sob?.closest("[data-bloco]");
      if (alvo && alvo.dataset.bloco !== gesto.de) alvo.classList.add("alvo");
    }
  });
  palco.addEventListener("pointerup", e => {
    palco.classList.remove("arrastando");
    if (!gesto) return;
    const g = gesto; gesto = null;
    if (g.tipo === "ligar") {
      $("#linha-temp").setAttribute("d", "");
      $$(".alvo").forEach(x => x.classList.remove("alvo"));
      const sob = document.elementFromPoint(e.clientX, e.clientY);
      const r = sob?.closest("[data-rot]"), b = sob?.closest("[data-bloco]");
      if (r) liga(g.de, r.dataset.rot, tipoLinha === "seta" ? "ancora" : tipoLinha);
      else if (b) liga(g.de, b.dataset.bloco);
    } else if (g.tipo === "pan" && !g.moveu) {
      if (g.ctx) seleciona("contexto", g.ctx); else { limpaSel(); tudo(); }
    } else if (g.moveu) tudo();
  });
  palco.addEventListener("dblclick", e => {
    if (e.target.closest("[data-rot]") || e.target.closest("[data-linha]") || e.target.closest("[data-bloco]")) return;
    if (e.target.closest("[data-arrasta-ctx]")) { $("#i-nome")?.focus(); return; }
    const p = paraMundo(e.clientX, e.clientY);
    criaBloco(p.x - LARG / 2, p.y - 30);
  });
  palco.addEventListener("wheel", e => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) zoomEm(Math.exp(-e.deltaY * 0.0022), e.clientX, e.clientY);
    else { V.x -= e.deltaX; V.y -= e.deltaY; aplicaVista(); }
  }, { passive: false });

  /* nomear direto na linha */
  function nomearInline(id) {
    const l = ligacao(id); if (!l) return;
    if (!(sel.tipo === "ligacao" && sel.ids.has(id))) seleciona("ligacao", id);
    const r = $(`[data-rot="${id}"]`); if (!r) return;
    r.classList.remove("sem-nome");
    const usados = [...new Set([...SUGESTOES[l.tipo], ...S.ligacoes.filter(x => x.tipo === l.tipo && x.nome).map(x => x.nome)])];
    r.querySelector(".ef-nome").outerHTML = `<input value="${esc(l.nome)}" list="nomes-inline" placeholder="${esc(SUGESTOES[l.tipo][0])}"><datalist id="nomes-inline">${usados.map(n => `<option value="${esc(n)}">`).join("")}</datalist>`;
    const inp = $("input", r); inp.focus(); inp.select();
    let feito = false;
    const fim = ok => { if (feito) return; feito = true; if (ok && inp.value.trim() !== l.nome) { antes(); l.nome = inp.value.trim(); } tudo(); };
    inp.addEventListener("keydown", e => { if (e.key === "Enter") fim(true); if (e.key === "Escape") fim(false); e.stopPropagation(); });
    inp.addEventListener("blur", () => fim(true));
    inp.addEventListener("pointerdown", e => e.stopPropagation());
  }

  /* ---------- menu do botão direito ---------- */
  const menu = $("#menu");
  function fechaMenu() { menu.hidden = true; }
  function abreMenu(x, y, itens) {
    menu.innerHTML = itens.map(i => i.t ? `<div class="ef-menu-t">${esc(i.t)}</div>` : `<button type="button" role="menuitem">${esc(i.n)}${i.k ? `<span class="codigo">${esc(i.k)}</span>` : ""}</button>`).join("");
    const bs = $$("button", menu); let j = 0;
    itens.forEach(i => { if (!i.t) { const f = i.f; bs[j++].addEventListener("click", () => { fechaMenu(); f(); }); } });
    menu.hidden = false;
    const r = menu.getBoundingClientRect();
    menu.style.left = Math.min(x, innerWidth - r.width - 8) + "px"; menu.style.top = Math.min(y, innerHeight - r.height - 8) + "px";
    bs[0]?.focus();
  }
  palco.addEventListener("contextmenu", e => {
    e.preventDefault();
    const r = e.target.closest("[data-rot]") || e.target.closest("[data-linha]");
    const b = e.target.closest("[data-bloco]");
    const c = e.target.closest("[data-ctx]");
    const p = paraMundo(e.clientX, e.clientY);
    if (r) {
      const id = r.dataset.rot || r.dataset.linha, l = ligacao(id); seleciona("ligacao", id);
      abreMenu(e.clientX, e.clientY, [{ t: `${TIPOS[l.tipo]} ${curto(id)}` }, { n: "Nomear", k: "duplo clique", f: () => nomearInline(id) },
        ...Object.keys(TIPOS).filter(k => k !== l.tipo).map(k => ({ n: "Virar " + TIPOS[k].toLowerCase(), f: () => { antes(); l.tipo = k; if (k !== "seta") l.numero = ""; tudo(); } })),
        ...(bloco(l.para) ? [{ n: "Inverter sentido", f: () => { antes(); [l.de, l.para] = [l.para, l.de]; tudo(); } }] : []),
        { n: "Apagar linha", k: "Del", f: () => { sel = { tipo: "ligacao", ids: new Set([id]) }; apaga(); } }]);
    } else if (b) {
      const id = b.dataset.bloco; if (!(sel.tipo === "bloco" && sel.ids.has(id))) seleciona("bloco", id);
      const n = sel.ids.size;
      abreMenu(e.clientX, e.clientY, [{ t: n > 1 ? `${n} blocos` : `Bloco ${curto(id)}` },
        ...(n === 1 && !bloco(id).inicial ? [{ n: "Tornar bloco inicial", f: () => tornaInicial(id) }] : []),
        ...(n === 1 ? [{ n: "Duplicar", f: () => { const o = bloco(id), x = JSON.parse(JSON.stringify(o)); delete x.id; x.inicial = false; criaBloco(o.x + 30, o.y + altura(o) + 30, x); } }] : []),
        { n: "Exportar seleção", f: () => exportar(true) },
        { n: n > 1 ? `Apagar ${n} blocos` : "Apagar bloco", k: "Del", f: apaga }]);
    } else if (c) {
      const id = c.dataset.ctx; seleciona("contexto", id);
      abreMenu(e.clientX, e.clientY, [{ t: `Contexto ${curto(id)}` }, { n: "Novo bloco aqui", f: () => criaBloco(p.x - LARG / 2, p.y - 30) }, { n: "Exportar este contexto", f: () => exportar(true) }, { n: "Apagar contexto", f: apaga }]);
    } else {
      abreMenu(e.clientX, e.clientY, [{ n: "Novo bloco aqui", k: "duplo clique", f: () => criaBloco(p.x - LARG / 2, p.y - 30) }, { n: "Novo contexto aqui", f: () => criaContexto(p.x - 40, p.y - 40) }, { n: "Enquadrar tudo", f: enquadrar }]);
    }
  });
  document.addEventListener("pointerdown", e => { if (!e.target.closest("#menu")) fechaMenu(); });

  /* ---------- teclado ---------- */
  document.addEventListener("keydown", e => {
    const digitando = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
    if (e.key === "Escape") { fechaMenu(); fechaModal(); if (!digitando) { limpaSel(); tudo(); } }
    if (digitando) return;
    if ((e.key === "Delete" || e.key === "Backspace") && sel.tipo) { e.preventDefault(); apaga(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? refazer() : desfazer(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); refazer(); }
  });

  /* ---------- ferramentas ---------- */
  const tl = $("#tipo-linha"); pintaSel(tl, tipoLinha);
  tl.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; tipoLinha = b.dataset.v; pintaSel(tl, tipoLinha); });
  const meio = () => { const r = palco.getBoundingClientRect(); return paraMundo(r.left + r.width / 2, r.top + r.height / 2); };
  $("#novo-bloco").addEventListener("click", () => { const m = meio(); criaBloco(m.x - LARG / 2 + (Math.random() * 40 - 20), m.y - 40 + (Math.random() * 40 - 20)); });
  $("#novo-contexto").addEventListener("click", () => { const m = meio(); criaContexto(m.x - 280, m.y - 190); });
  $("#desfazer").addEventListener("click", desfazer);
  $("#refazer").addEventListener("click", refazer);
  $("#mais").addEventListener("click", () => zoomEm(1.2));
  $("#menos").addEventListener("click", () => zoomEm(1 / 1.2));
  $("#enquadrar").addEventListener("click", enquadrar);
  $("#mapa-codigo").addEventListener("change", e => {
    const v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6) || "M01";
    if (v === S.mapa) { e.target.value = v; return; }
    antes(); S.mapa = v; S.seq = { C: 0, B: 0, L: 0 }; tudo();
  });

  /* ---------- modal ---------- */
  const modal = $("#modal");
  function abreModal(cod, titulo, html) { $("#modal-cod").textContent = cod; $("#modal-t").textContent = titulo; $("#modal-corpo").innerHTML = html; modal.hidden = false; $("#modal-fechar").focus(); }
  function fechaModal() { modal.hidden = true; }
  $("#modal-fechar").addEventListener("click", fechaModal);
  modal.addEventListener("click", e => { if (e.target === modal) fechaModal(); });

  /* ---------- exportar ---------- */
  function recorte(parcial) {
    if (!parcial) return { blocos: S.blocos, ligacoes: S.ligacoes, contextos: S.contextos, origem: "" };
    let base = new Set();
    let origem = "";
    if (sel.tipo === "contexto") { const c = [...sel.ids][0]; S.blocos.filter(b => calc.ctxDe[b.id] === c).forEach(b => base.add(b.id)); origem = c; }
    else { base = new Set(sel.ids); origem = [...sel.ids].join(" "); }
    const ids = new Set(base);
    let mudou = true;
    while (mudou) {
      mudou = false;
      S.ligacoes.forEach(l => {
        const alvoDentro = ids.has(l.para) || (ligacao(l.para) && ids.has(ligacao(l.para).de) && ids.has(ligacao(l.para).para));
        if (l.tipo !== "seta" && alvoDentro && !ids.has(l.de) && bloco(l.de)) { ids.add(l.de); mudou = true; }
      });
    }
    const blocos = S.blocos.filter(b => ids.has(b.id));
    let lig = S.ligacoes.filter(l => ids.has(l.de) && ids.has(l.para));
    let n = -1; while (n !== lig.length) { n = lig.length; lig = [...lig, ...S.ligacoes.filter(l => ids.has(l.de) && lig.some(x => x.id === l.para) && !lig.includes(l))]; }
    const ctxIds = new Set(blocos.map(b => calc.ctxDe[b.id]).filter(Boolean));
    return { blocos, ligacoes: lig, contextos: S.contextos.filter(c => ctxIds.has(c.id)), origem };
  }
  function percursoDe(r) {
    const ids = new Set(r.blocos.map(b => b.id));
    const ord = calc.percurso.filter(id => ids.has(id));
    return ord;
  }
  function gerarArquivos(parcial) {
    const r = recorte(parcial), perc = percursoDe(r), ordem = {}; perc.forEach((id, i) => { ordem[id] = i + 1; });
    const agora = new Date().toISOString();
    const lig = r.ligacoes.map(l => ({ id: l.id, tipo: l.tipo, nome: l.nome || "", de: l.de, para: l.para, para_tipo: bloco(l.para) ? "bloco" : "ligacao", numero: l.numero || "", retorno: calc.retorno.has(l.id), nota_ia: l.nota || "" }));
    const json = {
      mapa: { codigo: S.mapa, exportado: agora, parcial: !!parcial, origem: r.origem, inicial: calc.inicial && r.blocos.some(b => b.id === calc.inicial) ? calc.inicial : "" },
      contextos: r.contextos.map(c => ({ id: c.id, nome: c.nome || "", descricao: c.desc || "", cor: c.cor, nota_ia: c.nota || "", blocos: r.blocos.filter(b => calc.ctxDe[b.id] === c.id).map(b => b.id), x: c.x, y: c.y, w: c.w, h: c.h })),
      blocos: r.blocos.map(b => ({ id: b.id, ordem: ordem[b.id] || null, inicial: !!b.inicial, contexto: calc.ctxDe[b.id] || "", texto: b.texto || "", papel: papelDe(b),
        link: b.link ? { url: b.link, titulo: b.linkTitulo || "", short: b.linkShort || "", imagem: b.linkImagem || "", site: b.linkSite || "" } : null,
        nota_ia: b.nota || "", x: b.x, y: b.y })),
      ligacoes: lig,
      percurso: perc
    };
    const COLS = ["registro", "id", "ordem", "contexto", "texto", "descricao", "papel", "inicial", "link", "link_titulo", "link_short", "link_imagem", "link_site", "tipo_ligacao", "nome_ligacao", "numero", "de", "para", "retorno", "nota_ia", "cor", "x", "y", "w", "h", "parcial", "origem"];
    const q = v => { v = v == null ? "" : String(v); return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
    const linha = o => COLS.map(k => q(o[k])).join(",");
    const rows = [COLS.join(",")];
    rows.push(linha({ registro: "mapa", id: S.mapa, texto: (bloco(json.mapa.inicial)?.texto) || "", parcial: parcial ? "sim" : "nao", origem: r.origem }));
    json.contextos.forEach(c => rows.push(linha({ registro: "contexto", id: c.id, texto: c.nome, descricao: c.descricao, nota_ia: c.nota_ia, cor: c.cor, x: c.x, y: c.y, w: c.w, h: c.h })));
    json.blocos.slice().sort((a, b) => (a.ordem || 1e9) - (b.ordem || 1e9)).forEach(b => rows.push(linha({ registro: "bloco", id: b.id, ordem: b.ordem || "", contexto: b.contexto, texto: b.texto, papel: b.papel, inicial: b.inicial ? "sim" : "",
      link: b.link?.url, link_titulo: b.link?.titulo, link_short: b.link?.short, link_imagem: b.link?.imagem, link_site: b.link?.site, nota_ia: b.nota_ia, x: b.x, y: b.y })));
    json.ligacoes.forEach(l => rows.push(linha({ registro: "ligacao", id: l.id, tipo_ligacao: l.tipo, nome_ligacao: l.nome, numero: l.numero, de: l.de, para: l.para, retorno: l.retorno ? "sim" : "", nota_ia: l.nota_ia })));
    return { csv: "﻿" + rows.join("\r\n") + "\r\n", json: JSON.stringify(json, null, 2), r };
  }
  function baixar(nome, conteudo, tipo) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([conteudo], { type: tipo })); a.download = nome;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function exportar(parcial) {
    calcular();
    const r = recorte(parcial);
    if (!r.blocos.length) { abreModal("exportar", "Nada para exportar.", `<p class="grande">Selecione blocos ou um contexto com blocos.</p>`); return; }
    const ids = new Set(r.blocos.map(b => b.id));
    const soltos = calc.soltos.filter(id => ids.has(id)), fora = calc.fora.filter(id => ids.has(id));
    const fazer = () => {
      const f = gerarArquivos(parcial), nome = `${S.mapa}${parcial ? "-parte" : ""}`;
      baixar(nome + ".csv", f.csv, "text/csv;charset=utf-8"); setTimeout(() => baixar(nome + ".json", f.json, "application/json"), 250);
      abreModal(S.mapa, parcial ? "A parte foi exportada." : "O mapa foi exportado.", `<p class="grande">${f.r.blocos.length} blocos, ${f.r.ligacoes.length} linhas e ${f.r.contextos.length} contextos.</p>
<p>Baixamos <code>${esc(nome)}.csv</code> e <code>${esc(nome)}.json</code>. Os dois têm o mesmo conteúdo: o CSV para planilhas, o JSON para a IA. Para continuar depois, importe qualquer um deles aqui.</p>
<div class="ef-linha-botoes"><button class="botao" type="button" id="m-csv">Baixar CSV de novo</button><button class="botao" type="button" id="m-json">Baixar JSON de novo</button></div>`);
      $("#m-csv").addEventListener("click", () => baixar(nome + ".csv", f.csv, "text/csv;charset=utf-8"));
      $("#m-json").addEventListener("click", () => baixar(nome + ".json", f.json, "application/json"));
    };
    const sem = !calc.inicial || !ids.has(calc.inicial);
    if (soltos.length || fora.length || (!parcial && sem)) {
      abreModal("antes de exportar", "Ainda há blocos desconectados.", `
${!parcial && sem ? `<p class="ef-aviso">O mapa não tem bloco inicial: o percurso fica vazio.</p>` : ""}
${soltos.length ? `<div class="ef-campo"><span class="versal">Soltos · sem nenhuma linha</span><ol class="ef-lista">${soltos.map(id => itemLista(id, "bloco", resumo(bloco(id).texto || "sem texto", 50), "solto")).join("")}</ol></div>` : ""}
${fora.length ? `<div class="ef-campo"><span class="versal">Fora do percurso · têm linhas, mas não chegam ao início</span><ol class="ef-lista">${fora.map(id => itemLista(id, "bloco", resumo(bloco(id).texto || "sem texto", 50), "fora")).join("")}</ol></div>` : ""}
<p class="grande">Quer ligar agora ou exportar assim mesmo?</p>
<div class="ef-linha-botoes"><button class="botao" type="button" id="m-ligar">Ligar agora</button><button class="botao orquidea" type="button" id="m-seguir">Exportar assim mesmo</button></div>`);
      $("#m-ligar").addEventListener("click", () => { fechaModal(); const id = soltos[0] || fora[0]; if (id) { sel = { tipo: "bloco", ids: new Set([id]) }; tudo(); const b = bloco(id); centrarEm(b.x + LARG / 2, b.y + altura(b) / 2); } });
      $("#m-seguir").addEventListener("click", fazer);
      $("#modal-corpo").addEventListener("click", e => { const x = e.target.closest("[data-ir]"); if (!x) return; fechaModal(); sel = { tipo: "bloco", ids: new Set([x.dataset.ir]) }; tudo(); const b = bloco(x.dataset.ir); centrarEm(b.x + LARG / 2, b.y + altura(b) / 2); });
      return;
    }
    fazer();
  }
  $("#exportar").addEventListener("click", () => exportar(false));
  $("#exportar-parte").addEventListener("click", () => exportar(true));

  /* ---------- importar ---------- */
  function lerCSV(txt) {
    txt = txt.replace(/^﻿/, "");
    const linhas = []; let campo = "", linha = [], aspas = false;
    for (let i = 0; i < txt.length; i++) {
      const c = txt[i];
      if (aspas) { if (c === '"' && txt[i + 1] === '"') { campo += '"'; i++; } else if (c === '"') aspas = false; else campo += c; }
      else if (c === '"') aspas = true;
      else if (c === ",") { linha.push(campo); campo = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && txt[i + 1] === "\n") i++; linha.push(campo); campo = ""; if (linha.some(x => x !== "")) linhas.push(linha); linha = []; }
      else campo += c;
    }
    linha.push(campo); if (linha.some(x => x !== "")) linhas.push(linha);
    const [cab, ...resto] = linhas; const k = cab.map(h => h.trim().toLowerCase());
    return resto.map(l => Object.fromEntries(k.map((h, i) => [h, l[i] ?? ""])));
  }
  const num = (v, d) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
  function normalizar(txt) {
    const t = txt.trim();
    if (t.startsWith("{")) {
      const j = JSON.parse(t);
      return {
        mapa: j.mapa?.codigo,
        contextos: (j.contextos || []).map(c => ({ id: c.id, nome: c.nome || "", desc: c.descricao || "", cor: c.cor || "ouro", nota: c.nota_ia || "", x: num(c.x, 0), y: num(c.y, 0), w: num(c.w, 560), h: num(c.h, 380) })),
        blocos: (j.blocos || []).map(b => ({ id: b.id, texto: b.texto || "", papel: /^(fonte|explica)$/.test(b.papel) ? "" : (b.papel || ""), inicial: !!b.inicial, link: b.link?.url || "", linkTitulo: b.link?.titulo || "", linkShort: b.link?.short || "", linkImagem: b.link?.imagem || "", linkSite: b.link?.site || "", nota: b.nota_ia || "", x: num(b.x, 0), y: num(b.y, 0) })),
        ligacoes: (j.ligacoes || []).map(l => ({ id: l.id, tipo: l.tipo || "seta", nome: l.nome || "", de: l.de, para: l.para, numero: l.numero || "", nota: l.nota_ia || "" }))
      };
    }
    const rows = lerCSV(t), o = { mapa: "", contextos: [], blocos: [], ligacoes: [] };
    rows.forEach(r => {
      const reg = (r.registro || "").toLowerCase();
      if (reg === "mapa") o.mapa = r.id;
      if (reg === "contexto") o.contextos.push({ id: r.id, nome: r.texto || "", desc: r.descricao || "", cor: r.cor || "ouro", nota: r.nota_ia || "", x: num(r.x, 0), y: num(r.y, 0), w: num(r.w, 560), h: num(r.h, 380) });
      if (reg === "bloco") o.blocos.push({ id: r.id, texto: r.texto || "", papel: /^(fonte|explica)$/.test(r.papel) ? "" : (r.papel || ""), inicial: /^(sim|true|1)$/i.test(r.inicial), link: r.link || "", linkTitulo: r.link_titulo || "", linkShort: r.link_short || "", linkImagem: r.link_imagem || "", linkSite: r.link_site || "", nota: r.nota_ia || "", x: num(r.x, 0), y: num(r.y, 0) });
      if (reg === "ligacao") o.ligacoes.push({ id: r.id, tipo: r.tipo_ligacao || "seta", nome: r.nome_ligacao || "", de: r.de, para: r.para, numero: r.numero || "", nota: r.nota_ia || "" });
    });
    return o;
  }
  $("#importar").addEventListener("change", async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    let o;
    try { o = normalizar(await f.text()); } catch (err) { abreModal("importar", "Não deu para ler o arquivo.", `<p class="grande">Use um CSV ou JSON exportado por este editor.</p>`); return; }
    if (!o.blocos.length && !o.contextos.length) { abreModal("importar", "O arquivo está vazio.", `<p class="grande">Nenhum bloco ou contexto encontrado.</p>`); return; }
    antes();
    const vazio = !S.blocos.length && !S.contextos.length;
    if (vazio && o.mapa) S.mapa = o.mapa;
    const temInicial = S.blocos.some(b => b.inicial);
    const cont = { novos: 0, atualizados: 0 };
    const junta = (lista, chegam) => chegam.forEach(x => {
      if (!x.id) return;
      const i = lista.findIndex(y => y.id === x.id);
      if (i >= 0) { Object.assign(lista[i], x); cont.atualizados++; } else { lista.push(x); cont.novos++; }
    });
    junta(S.contextos, o.contextos);
    if (temInicial) o.blocos.forEach(b => { if (b.inicial && !S.blocos.some(x => x.id === b.id && x.inicial)) b.inicial = false; });
    junta(S.blocos, o.blocos); junta(S.ligacoes, o.ligacoes.filter(l => l.de && l.para));
    S.ligacoes = S.ligacoes.filter(l => bloco(l.de) && (bloco(l.para) || S.ligacoes.some(x => x.id === l.para)));
    [...S.contextos, ...S.blocos, ...S.ligacoes].forEach(x => {
      const m = String(x.id).match(/^(.+)-([CBL])(\d+)$/);
      if (m && m[1] === S.mapa) S.seq[m[2]] = Math.max(S.seq[m[2]] || 0, +m[3]);
    });
    limpaSel(); tudo(); setTimeout(enquadrar, 50);
    abreModal("importar", "Importado.", `<p class="grande">${cont.novos} itens novos e ${cont.atualizados} atualizados pelo ID.</p><p>Itens com um ID que já existia no mapa foram atualizados; os outros foram acrescentados.</p>`);
  });

  /* ---------- começar ---------- */
  aplicaVista(); tudo();
  if (!localStorage.getItem(CHAVE + "-vista") && S.blocos.length) enquadrar();
})();
