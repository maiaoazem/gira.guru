/* =========================================================
   gira.guru · blog
   Comportamento compartilhado de todas as páginas do blog:
   topo, rodapé, tempo de leitura, players, compartilhar,
   anterior/posterior, relacionadas e a home.
   O índice de matérias é /blog/posts.csv.
   ========================================================= */
(() => {
  const EN = (document.documentElement.lang || "").toLowerCase().startsWith("en");
  const T = EN ? {
    blog: "blog", leitura: m => `${m} min read`, copiar: "Copy link", copiado: "link copied",
    anterior: "Previous", posterior: "Next", relacionadas: "Related", todas: "All", destaques: "Featured",
    ultimas: "Latest", vazio: "No posts with this tag yet.", ouvir: "Listen", assistir: "Watch",
    formato: { texto: "Text", audio: "Audio", video: "Video" }, outra: "PT", outraNome: "Português"
  } : {
    blog: "blog", leitura: m => `${m} min de leitura`, copiar: "Copiar link", copiado: "link copiado",
    anterior: "Anterior", posterior: "Posterior", relacionadas: "Relacionadas", todas: "Todas", destaques: "Destaques",
    ultimas: "Últimas", vazio: "Ainda não há matérias com esta tag.", ouvir: "Ouvir", assistir: "Assistir",
    formato: { texto: "Texto", audio: "Áudio", video: "Vídeo" }, outra: "EN", outraNome: "English"
  };
  const HOME = EN ? "/blog/en/" : "/blog/";
  const SETA = '<svg class="seta" viewBox="0 0 18 10" aria-hidden="true"><path d="M0 5h17M12 1l5 4-5 4"/></svg>';
  const SETA_V = '<svg class="seta" viewBox="0 0 18 10" aria-hidden="true"><path d="M18 5H1M6 1L1 5l5 4"/></svg>';
  const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.5v13L14 8z"/></svg>';
  const PAUSA = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.5h3.5v13H3zM9.5 1.5H13v13H9.5z"/></svg>';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const caminho = u => { try { return new URL(u, location.origin).pathname.replace(/index\.html$/, ""); } catch (e) { return u; } };

  /* ---------- topo ---------- */
  if (!document.body.hasAttribute("data-sem-topo")) {
    // o botão de língua aponta para a versão na OUTRA língua (nunca para a própria página)
    const outra = $$('link[rel="alternate"][hreflang]').find(l => {
      const h = l.hreflang.toLowerCase();
      return h !== "x-default" && (EN ? h.startsWith("pt") : h.startsWith("en"));
    });
    const cores = ["rosa-vivo", "ouro", "turquesa-vivo", "violeta", "cobalto-vivo", "rosa", "ouro-vivo"];
    const topo = document.createElement("div");
    topo.innerHTML = `<div class="feixe" aria-hidden="true">${cores.map(c => `<i style="background:var(--${c})"></i>`).join("")}</div>
<nav class="blog-nav" aria-label="${EN ? "Navigation" : "Navegação"}">
  <span class="trilha">
    <a href="/"><svg width="14" height="14" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="M53 8L91 72H15Z"/><path fill="currentColor" d="M43 94L9 36H77Z"/></svg>Maia Oazem</a>
    <span class="sep" aria-hidden="true">/</span>
    <a href="${HOME}">${T.blog}</a>
  </span>
  ${outra ? `<a href="${esc(caminho(outra.href))}" hreflang="${esc(outra.hreflang)}" lang="${esc(outra.hreflang)}" title="${T.outraNome}">${T.outra}</a>` : ""}
</nav>`;
    document.body.prepend(...topo.children);
  }

  /* ---------- rodapé: vem de /blog/rodape.html (ou rodape-en.html) ---------- */
  const rodape = $("#rodape");
  if (rodape) {
    fetch(EN ? "/blog/rodape-en.html" : "/blog/rodape.html", { cache: "no-cache" })
      .then(r => r.ok ? r.text() : "").then(h => { if (h) rodape.innerHTML = h; }).catch(() => {});
  }

  /* ---------- tempo de leitura (calculado) ---------- */
  const texto = $(".texto");
  $$("[data-leitura]").forEach(el => {
    if (!texto) return;
    const copia = texto.cloneNode(true);
    $$("figcaption,.notas,.transcricao,.modulo,.minutagem", copia).forEach(n => n.remove());
    const palavras = (copia.textContent.match(/\S+/g) || []).length;
    el.textContent = T.leitura(Math.max(1, Math.round(palavras / 220)));
  });

  /* ---------- copiar link ---------- */
  function copiar(url, botao) {
    const ok = () => {
      if (!botao) return;
      const antes = botao.innerHTML;
      botao.textContent = T.copiado;
      setTimeout(() => { botao.innerHTML = antes; }, 1800);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, ok); else ok();
  }
  $$(".capitulo").forEach(c => {
    const b = $(".num", c);
    if (b && c.id) b.addEventListener("click", () => {
      history.replaceState(null, "", "#" + c.id);
      copiar(location.href, b);
    });
  });

  /* ---------- compartilhar ---------- */
  const urlLimpa = () => location.origin + location.pathname;
  const titulo = () => ($("h1")?.textContent || document.title).trim();
  $$("[data-compartilhar]").forEach(b => {
    const tipo = b.dataset.compartilhar;
    if (tipo === "nativo" && !navigator.share) { b.remove(); return; }
    b.addEventListener("click", e => {
      const u = urlLimpa(), t = titulo();
      if (tipo === "copiar") { e.preventDefault(); copiar(u, b); }
      else if (tipo === "nativo") { e.preventDefault(); navigator.share({ title: t, url: u }).catch(() => {}); }
      else if (tipo === "whatsapp") { e.preventDefault(); window.open("https://wa.me/?text=" + encodeURIComponent(t + " " + u), "_blank", "noopener"); }
      else if (tipo === "linkedin") { e.preventDefault(); window.open("https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(u), "_blank", "noopener"); }
    });
  });

  /* ---------- fontes: título + domínio + seta ---------- */
  $$(".fontes a").forEach(a => {
    if (a.querySelector(".titulo")) return;
    let dom = ""; try { dom = new URL(a.href).hostname; } catch (e) {}
    a.innerHTML = `<span class="titulo">${a.innerHTML}</span><span class="dominio">${esc(dom)}</span>${SETA}`;
    a.target = "_blank"; a.rel = "noopener";
  });

  /* ---------- mídia: só carrega no clique ---------- */
  const segundos = t => String(t).split(":").reduce((s, n) => s * 60 + Number(n), 0);
  const relogio = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0"); };

  function idYoutube(s) {
    const m = String(s).match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);
    return m ? m[1] : String(s).trim();
  }
  function idDrive(s) {
    const m = String(s).match(/\/d\/([\w-]+)/) || String(s).match(/[?&]id=([\w-]+)/);
    return m ? m[1] : String(s).trim();
  }
  function srcEmbed(formato, src, inicio = 0) {
    if (formato === "youtube") return `https://www.youtube-nocookie.com/embed/${idYoutube(src)}?autoplay=1&rel=0${inicio ? "&start=" + inicio : ""}`;
    if (formato === "spotify") return String(src).replace("open.spotify.com/", "open.spotify.com/embed/").replace(/\?.*$/, "") + "?utm_source=generator";
    if (formato === "drive") return `https://drive.google.com/file/d/${idDrive(src)}/preview`;
    return src;
  }

  let midiaPrincipal = null; // { tipo, el, ir(segundos) }

  $$(".midia[data-formato]").forEach(m => {
    const formato = m.dataset.formato, src = m.dataset.src, caixa = $(".destaque-img", m), botao = $(".play", m);
    if (!caixa || !src) return;
    if (botao && !botao.innerHTML.trim()) botao.innerHTML = PLAY + (formato === "spotify" ? T.ouvir : T.assistir);
    const abrir = (inicio = 0) => {
      $$("iframe,video", caixa).forEach(n => n.remove());
      let el;
      if (formato === "video") {
        el = document.createElement("video");
        el.src = src; el.controls = true; el.playsInline = true;
        el.addEventListener("loadedmetadata", () => { if (inicio) el.currentTime = inicio; el.play().catch(() => {}); }, { once: true });
      } else {
        el = document.createElement("iframe");
        el.src = srcEmbed(formato, src, inicio);
        el.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write";
        el.allowFullscreen = true; el.loading = "lazy";
        el.title = m.dataset.titulo || titulo();
      }
      caixa.appendChild(el);
      m.classList.add("aberta");
      return el;
    };
    botao?.addEventListener("click", () => abrir());
    midiaPrincipal = midiaPrincipal || {
      ir(s) {
        const v = $("video", caixa);
        if (v) { v.currentTime = s; v.play().catch(() => {}); }
        else if (formato === "youtube" || formato === "video") abrir(s);
        else abrir();
        m.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };
  });

  /* player de arquivo de áudio */
  $$(".player[data-src]").forEach(p => {
    const audio = new Audio(); audio.preload = "none"; audio.src = p.dataset.src;
    p.innerHTML = `<button type="button" aria-label="${T.ouvir}">${PLAY}</button>
<div class="trilho" role="slider" tabindex="0" aria-label="${EN ? "Position" : "Posição"}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span><b></b></span></div>
<span class="tempo">0:00 / ${esc(p.dataset.duracao || "–")}</span>`;
    const btn = $("button", p), trilho = $(".trilho", p), tempo = $(".tempo", p);
    const pinta = () => {
      const d = audio.duration || 0, pc = d ? audio.currentTime / d * 100 : 0;
      p.style.setProperty("--p", pc + "%");
      trilho.setAttribute("aria-valuenow", Math.round(pc));
      tempo.textContent = `${relogio(audio.currentTime)} / ${d ? relogio(d) : (p.dataset.duracao || "–")}`;
    };
    btn.addEventListener("click", () => audio.paused ? audio.play() : audio.pause());
    audio.addEventListener("play", () => { btn.innerHTML = PAUSA; });
    audio.addEventListener("pause", () => { btn.innerHTML = PLAY; });
    ["timeupdate", "loadedmetadata"].forEach(ev => audio.addEventListener(ev, pinta));
    const busca = e => {
      const r = trilho.getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const ir = () => { audio.currentTime = x * audio.duration; pinta(); };
      if (audio.duration) ir(); else { audio.addEventListener("loadedmetadata", ir, { once: true }); audio.load(); }
    };
    trilho.addEventListener("pointerdown", e => { busca(e); trilho.setPointerCapture(e.pointerId); });
    trilho.addEventListener("pointermove", e => { if (trilho.hasPointerCapture(e.pointerId)) busca(e); });
    trilho.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") audio.currentTime += 10;
      if (e.key === "ArrowLeft") audio.currentTime -= 10;
    });
    midiaPrincipal = midiaPrincipal || { ir(s) { const ir = () => { audio.currentTime = s; audio.play(); }; if (audio.readyState) ir(); else { audio.addEventListener("loadedmetadata", ir, { once: true }); audio.load(); } p.scrollIntoView({ behavior: "smooth", block: "center" }); } };
  });

  /* minutagem clicável: <a data-tempo="12:40"> */
  $$("[data-tempo]").forEach(a => a.addEventListener("click", e => {
    e.preventDefault();
    midiaPrincipal?.ir(segundos(a.dataset.tempo));
  }));

  /* ---------- índice de matérias ---------- */
  function lerCSV(txt) {
    const linhas = []; let campo = "", linha = [], aspas = false;
    for (let i = 0; i < txt.length; i++) {
      const c = txt[i];
      if (aspas) {
        if (c === '"' && txt[i + 1] === '"') { campo += '"'; i++; }
        else if (c === '"') aspas = false;
        else campo += c;
      } else if (c === '"') aspas = true;
      else if (c === ",") { linha.push(campo); campo = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && txt[i + 1] === "\n") i++;
        linha.push(campo); campo = "";
        if (linha.some(x => x.trim())) linhas.push(linha);
        linha = [];
      } else campo += c;
    }
    linha.push(campo); if (linha.some(x => x.trim())) linhas.push(linha);
    const [cab, ...resto] = linhas;
    const k = cab.map(h => h.trim().toLowerCase());
    return resto.map(l => Object.fromEntries(k.map((h, i) => [h, (l[i] || "").trim()])));
  }
  const dataCurta = d => { const [a, m, dd] = String(d).split("-"); return dd ? `${dd}.${m}.${a}` : d; };
  const tagsDe = p => p.tags ? p.tags.split(/\s*;\s*/).filter(Boolean) : [];
  const corDe = p => ["rosa", "ouro", "turquesa", "violeta", "cobalto"].includes(p.cor) ? p.cor : "rosa";
  const linkTag = t => `${HOME}?tag=${encodeURIComponent(t)}`;

  const precisaIndice = $(".navega") || $(".relacionadas") || $("#destaques") || $("#ultimas");
  if (!precisaIndice) return;

  fetch("/blog/posts.csv", { cache: "no-cache" }).then(r => r.text()).then(txt => {
    const todos = lerCSV(txt)
      .filter(p => p.url && p.titulo && (p.publicado || "sim").toLowerCase() !== "não" && (p.publicado || "").toLowerCase() !== "nao")
      .sort((a, b) => b.data.localeCompare(a.data));
    const meus = todos.filter(p => (p.idioma || "pt").toLowerCase().startsWith(EN ? "en" : "pt"));
    const aqui = caminho(location.pathname);
    const i = meus.findIndex(p => caminho(p.url) === aqui);

    /* anterior / posterior */
    const nav = $(".navega");
    if (nav && i > -1) {
      const ant = meus[i + 1], pos = meus[i - 1];
      const faixa = (p, tipo) => p ? `<a class="${tipo}" href="${esc(p.url)}" style="--t:var(--${corDe(p)});--tv:var(--${corDe(p)}-vivo)">
  <span class="rot versal">${tipo === "anterior" ? SETA_V + " " + T.anterior : T.posterior + " " + SETA}</span>
  <span class="data codigo">${esc(dataCurta(p.data))}</span>
  <span class="tit">${esc(p.titulo)}</span></a>` : "";
      nav.innerHTML = faixa(ant, "anterior") + faixa(pos, "posterior");
    }

    /* relacionadas: mais tags em comum, depois as mais recentes */
    const rel = $(".relacionadas");
    if (rel && i > -1) {
      const minhas = new Set(tagsDe(meus[i]));
      const lista = meus.filter((_, j) => j !== i)
        .map(p => ({ p, n: tagsDe(p).filter(t => minhas.has(t)).length }))
        .filter(x => x.n > 0)
        .sort((a, b) => b.n - a.n || b.p.data.localeCompare(a.p.data))
        .slice(0, 3).map(x => x.p);
      if (!lista.length) rel.remove();
      else rel.innerHTML = `<header><h2>${T.relacionadas}</h2><a class="botao" href="${HOME}">${T.todas}</a></header>
<ol>${lista.map(p => `<li><a href="${esc(p.url)}" style="--t:var(--${corDe(p)})">
  <div class="img">${p.imagem ? `<img src="${esc(p.imagem)}" alt="" loading="lazy">` : ""}</div>
  <span class="codigo">${esc(dataCurta(p.data))} · ${esc(T.formato[p.formato] || T.formato.texto)}</span>
  <h3>${esc(p.titulo)}</h3>${p.short ? `<p>${esc(p.short)}</p>` : ""}</a></li>`).join("")}</ol>`;
    }

    /* home */
    const dest = $("#destaques"), ult = $("#ultimas"), filtro = $("#filtro");
    if (!dest && !ult) return;
    const linha = p => `<li><a class="linha" href="${esc(p.url)}" style="--t:var(--${corDe(p)});--tv:var(--${corDe(p)}-vivo)">
  <div class="img">${p.imagem ? `<img src="${esc(p.imagem)}" alt="" loading="lazy">` : ""}</div>
  <div class="txt">
    <h3>${esc(p.titulo)}</h3>
    ${p.short ? `<p>${esc(p.short)}</p>` : ""}
    <div class="pe"><span class="codigo">${esc(dataCurta(p.data))}</span><span class="versal">${esc(T.formato[p.formato] || T.formato.texto)}</span>${tagsDe(p).map(t => `<span class="versal tag">${esc(t)}</span>`).join("")}</div>
  </div>
  ${SETA}</a></li>`;
    const pinta = tag => {
      const lista = tag ? meus.filter(p => tagsDe(p).includes(tag)) : meus;
      const ds = tag ? [] : lista.filter(p => /^(sim|yes|1|x)$/i.test(p.destaque)).slice(0, 3);
      if (dest) { dest.hidden = !ds.length; $("ol", dest).innerHTML = ds.map(linha).join(""); }
      const resto = lista.filter(p => !ds.includes(p));
      if (ult) $("ol", ult).innerHTML = resto.length ? resto.map(linha).join("") : `<li class="vazio">${T.vazio}</li>`;
      if (filtro) $$("a", filtro).forEach(a => a.setAttribute("aria-current", (a.dataset.tag || "") === (tag || "") ? "true" : "false"));
    };
    if (filtro) {
      const tags = [...new Set(meus.flatMap(tagsDe))].sort((a, b) => a.localeCompare(b));
      const conta = t => meus.filter(p => tagsDe(p).includes(t)).length;
      filtro.innerHTML = `<a class="etiqueta" href="${HOME}" data-tag="">${T.todas} <span class="codigo">${meus.length}</span></a>` +
        tags.map(t => `<a class="etiqueta" href="${linkTag(t)}" data-tag="${esc(t)}">${esc(t)} <span class="codigo">${conta(t)}</span></a>`).join("");
      filtro.addEventListener("click", e => {
        const a = e.target.closest("a[data-tag]"); if (!a) return;
        e.preventDefault();
        const t = a.dataset.tag;
        history.replaceState(null, "", t ? linkTag(t) : HOME);
        pinta(t);
      });
    }
    pinta(new URLSearchParams(location.search).get("tag") || "");
  }).catch(() => {});
})();
