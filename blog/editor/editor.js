/* Editor de matérias do blog
   Monta a matéria num formulário, mostra a prévia ao vivo com o blog.css
   e exporta o index.html + a linha do posts.csv + os próximos passos.
   Nada sai deste navegador: o rascunho fica salvo aqui (localStorage)
   e pode ser baixado como .json. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const CHAVE = "gira-blog-editor";
  const SITE = "https://gira.guru";
  const CIRC = '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M10 24C6 8 90 2 95 18c4 16-74 22-88 8C2 20 18 9 42 7"/></svg>';
  const hoje = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  let uid = 0; const novoId = () => "b" + Date.now().toString(36) + (uid++);

  const padrao = () => ({
    idioma: "pt", titulo: "", short: "", slug: "", slugManual: false, data: hoje(), cor: "rosa", tags: "", destaqueHome: false,
    midia: "imagem", destaque: {}, previa: {}, midiaSrc: "", duracao: "", midiaLink: "",
    blocos: [{ id: novoId(), tipo: "texto", texto: "" }],
    usaMinutagem: false, minutagem: "", usaTranscricao: false, transcricao: "", notas: "", referencias: "",
    fichaData: true, fichaFormato: true, fichaLeitura: true, fichaAutoria: true,
    latAutoria: true, latCompartilhar: true, latTags: true, fimNavega: true, fimRelacionadas: true,
    autorNome: "Maia Oazem", autorId: "maia-oazem", autorBio: "Artista do tempo, escritora e designer. Fundadora da gira.",
    temPar: false, parUrl: ""
  });
  let st = padrao();
  try { const s = JSON.parse(localStorage.getItem(CHAVE)); if (s && s.blocos) st = Object.assign(padrao(), s); } catch (e) {}
  const blobs = {}; // nome do arquivo -> endereço local, só para a prévia

  /* ---------- textos fixos por língua ---------- */
  const L = {
    pt: { lang: "pt-BR", loc: "pt_BR", home: "/blog/", blog: "Blog", data: "Data", formato: "Formato", leitura: "Leitura", autoria: "Autoria",
      compartilhar: "Compartilhar", copiar: "Copiar link", mais: "Mais", tags: "Tags", leiaEm: "Leia em", outraNome: "English", outraLang: "en",
      minutagem: "Minutagem", transcricao: "Transcrição", notas: "Notas", referencias: "Referências", voltar: "Voltar ao texto",
      copiarCap: "Copiar link deste capítulo", abrirModulo: "Abrir em tela cheia", outras: "Outras matérias", relacionadas: "Relacionadas",
      f: { texto: "Texto", audio: "Áudio", video: "Vídeo" } },
    en: { lang: "en", loc: "en_US", home: "/blog/en/", blog: "Blog", data: "Date", formato: "Format", leitura: "Reading", autoria: "Author",
      compartilhar: "Share", copiar: "Copy link", mais: "More", tags: "Tags", leiaEm: "Read in", outraNome: "Português", outraLang: "pt-BR",
      minutagem: "Timestamps", transcricao: "Transcript", notas: "Notes", referencias: "References", voltar: "Back to text",
      copiarCap: "Copy link to this chapter", abrirModulo: "Open full screen", outras: "Other posts", relacionadas: "Related",
      f: { texto: "Text", audio: "Audio", video: "Video" } }
  };
  const formatoDe = m => ({ audio: "audio", spotify: "audio", youtube: "video", video: "video", drive: "video" }[m] || "texto");
  const slugify = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70).replace(/-+$/, "");
  const nomeArquivo = s => { const m = String(s).match(/^(.*?)(\.[a-z0-9]+)?$/i); return slugify(m[1]) + (m[2] || "").toLowerCase(); };
  const caminhoMat = () => (st.idioma === "en" ? "/blog/en/" : "/blog/") + (st.slug || "sem-endereco") + "/";
  const caminhoArq = a => !a ? "" : /^(https?:)?\/\//.test(a) || a.startsWith("/") ? a : "/blog/images/" + nomeArquivo(a);
  const tagsLista = () => st.tags.split(",").map(t => t.trim().toLowerCase()).filter(Boolean);

  /* ---------- texto corrido ---------- */
  function inline(s) {
    let h = esc(s);
    h = h.replace(/\[\^(\d+)\]/g, (m, n) => `<sup><a href="#nota-${n}" id="ref-${n}">${n}</a></sup>`);
    h = h.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => `<a href="${u}">${t}</a>`);
    h = h.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    h = h.replace(/(^|[^*\w])\*([^*\n]+?)\*(?!\*)/g, "$1<em>$2</em>");
    return h;
  }
  function paragrafos(txt, ind) {
    return String(txt || "").split(/\n\s*\n/).map(b => b.trim()).filter(Boolean).map(b => {
      const linhas = b.split("\n").map(l => l.trim());
      if (linhas.every(l => /^[-•]\s+/.test(l)))
        return `${ind}<ul>\n${linhas.map(l => `${ind}  <li>${inline(l.replace(/^[-•]\s+/, ""))}</li>`).join("\n")}\n${ind}</ul>`;
      return `${ind}<p>${inline(linhas.join(" "))}</p>`;
    }).join("\n");
  }

  /* ---------- gerar o HTML da matéria ---------- */
  function figura(img, cls, ind, previa, carregar = "lazy") {
    const src = previa && blobs[img.arquivo] ? blobs[img.arquivo] : caminhoArq(img.arquivo);
    const dim = img.w && img.h ? ` width="${img.w}" height="${img.h}"` : "";
    const cap = legenda(img, ind);
    return `${ind}<figure${cls ? ` class="${cls}"` : ""}>
${ind}  <img src="${esc(src)}" alt="${esc(img.alt)}"${dim} loading="${carregar}">${cap ? "\n" + cap : ""}
${ind}</figure>`;
  }
  function legenda(o, ind) {
    if (!o.legenda && !o.credito) return "";
    return `${ind}  <figcaption>${o.legenda ? `<span>${esc(o.legenda)}</span>` : ""}${o.credito ? `<span class="credito">${esc(o.credito)}</span>` : ""}</figcaption>`;
  }
  const imgSrc = (img, previa) => previa && blobs[img.arquivo] ? blobs[img.arquivo] : caminhoArq(img.arquivo);

  function gerar(previa = false) {
    const t = L[st.idioma], url = caminhoMat(), urlAbs = SITE + url, formato = formatoDe(st.midia);
    const tags = tagsLista();
    const imgPrevia = st.previa.arquivo ? st.previa : st.destaque;
    const og = imgPrevia.arquivo ? (/^https?:/.test(imgPrevia.arquivo) ? imgPrevia.arquivo : SITE + caminhoArq(imgPrevia.arquivo)) : "";
    const parAbs = st.temPar && st.parUrl ? (st.parUrl.startsWith("http") ? st.parUrl : SITE + (st.parUrl.startsWith("/") ? "" : "/") + st.parUrl) : "";
    const dataBR = st.data ? st.data.split("-").reverse().join(".") : "";
    const midiaArq = st.midiaSrc ? (/^https?:/.test(st.midiaSrc) ? st.midiaSrc : caminhoArq(st.midiaSrc)) : "";

    /* dados estruturados */
    const ld = { "@context": "https://schema.org", "@type": "BlogPosting", headline: st.titulo, description: st.short };
    if (og) ld.image = og;
    if (st.data) ld.datePublished = st.data;
    ld.inLanguage = t.lang; ld.mainEntityOfPage = urlAbs;
    ld.author = { "@type": "Person", name: st.autorNome, url: `${SITE}/blog/autoria/#${st.autorId}` };
    if (tags.length) ld.keywords = tags;
    if (st.midia === "audio" && midiaArq) ld.audio = { "@type": "AudioObject", name: st.titulo, contentUrl: midiaArq.startsWith("/") ? SITE + midiaArq : midiaArq, encodingFormat: "audio/mpeg" };
    if (["youtube", "video", "drive"].includes(st.midia)) {
      ld.video = { "@type": "VideoObject", name: st.titulo, description: st.short, uploadDate: st.data };
      if (og) ld.video.thumbnailUrl = og;
      if (st.midia === "video" && midiaArq) ld.video.contentUrl = midiaArq.startsWith("/") ? SITE + midiaArq : midiaArq;
      if (st.midia === "youtube" && st.midiaLink) { const id = (st.midiaLink.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/) || [])[1]; if (id) ld.video.embedUrl = "https://www.youtube.com/embed/" + id; }
    }
    const json = JSON.stringify(ld, null, 2).replace(/<\//g, "<\\/");

    const H = [];
    H.push(`<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">

<!-- ===== SEO e prévia de link ===== -->
<title>${esc(st.titulo)} · Maia Oazem</title>
<meta name="description" content="${esc(st.short)}">
<link rel="canonical" href="${urlAbs}">`);
    if (parAbs) H.push(`<link rel="alternate" hreflang="${t.lang}" href="${urlAbs}">
<link rel="alternate" hreflang="${t.outraLang}" href="${esc(parAbs)}">`);
    H.push(`<meta property="og:type" content="article">
<meta property="og:site_name" content="Maia Oazem">
<meta property="og:locale" content="${t.loc}">
<meta property="og:title" content="${esc(st.titulo)}">
<meta property="og:description" content="${esc(st.short)}">
<meta property="og:url" content="${urlAbs}">`);
    if (og) H.push(`<meta property="og:image" content="${esc(og)}">`);
    if (og && imgPrevia.w && imgPrevia.h) H.push(`<meta property="og:image:width" content="${imgPrevia.w}">
<meta property="og:image:height" content="${imgPrevia.h}">`);
    if (st.data) H.push(`<meta property="article:published_time" content="${st.data}">`);
    H.push(`<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">
${json}
</script>
<!-- ===== fim do SEO ===== -->

<link rel="preload" href="/lab/signals-hub/fonts/InstrumentSans-Variable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/blog/blog.css">
<link rel="icon" href="/favicon.svg">
</head>
<body class="post" data-cor="${st.cor}">

<main>
<article>

  <header class="capa">
    <a class="voltar versal" href="${t.home}"><svg class="seta" viewBox="0 0 18 10" aria-hidden="true"><path d="M18 5H1M6 1L1 5l5 4"/></svg> ${t.blog}</a>
    <div class="capa-texto">
      <h1>${esc(st.titulo)}</h1>${st.short ? `\n      <p class="linha-fina">${esc(st.short)}</p>` : ""}
    </div>`);
    const ficha = [];
    if (st.fichaData && st.data) ficha.push(`      <div><dt class="versal">${t.data}</dt><dd><time datetime="${st.data}">${dataBR}</time></dd></div>`);
    if (st.fichaFormato) ficha.push(`      <div><dt class="versal">${t.formato}</dt><dd>${t.f[formato]}</dd></div>`);
    if (st.fichaLeitura) ficha.push(`      <div><dt class="versal">${t.leitura}</dt><dd data-leitura>–</dd></div>`);
    if (st.fichaAutoria) ficha.push(`      <div><dt class="versal">${t.autoria}</dt><dd><a href="/blog/autoria/#${esc(st.autorId)}" rel="author">${esc(st.autorNome)}</a></dd></div>`);
    if (ficha.length) H.push(`    <dl class="ficha capa-ficha">\n${ficha.join("\n")}\n    </dl>`);
    H.push(`  </header>\n`);

    /* destaque */
    if (st.midia !== "nenhum") {
      const d = st.destaque, dim = d.w && d.h ? ` width="${d.w}" height="${d.h}"` : "";
      const img = d.arquivo ? `<img src="${esc(imgSrc(d, previa))}" alt="${esc(d.alt)}"${dim} fetchpriority="high">` : "";
      const cap = legenda(d, "  ");
      if (st.midia === "imagem") {
        H.push(`  <figure class="destaque">
    <div class="destaque-img">
      ${img}
    </div>${cap ? "\n" + cap : ""}
  </figure>\n`);
      } else if (st.midia === "audio") {
        const src = previa && blobs[st.midiaSrc] ? blobs[st.midiaSrc] : midiaArq;
        H.push(`  <figure class="destaque">
    <div class="destaque-img">
      ${img}
    </div>
    <div class="player" data-src="${esc(src)}"${st.duracao ? ` data-duracao="${esc(st.duracao)}"` : ""}></div>${cap ? "\n" + cap : ""}
  </figure>\n`);
      } else {
        const src = st.midia === "video" ? (previa && blobs[st.midiaSrc] ? blobs[st.midiaSrc] : midiaArq) : st.midiaLink;
        H.push(`  <figure class="destaque midia" data-formato="${st.midia}" data-src="${esc(src)}">
    <div class="destaque-img">
      ${img}
      <button class="play" type="button"></button>
    </div>${cap ? "\n" + cap : ""}
  </figure>\n`);
      }
    }

    /* texto */
    const lateral = st.latAutoria || st.latCompartilhar || (st.latTags && tags.length) || parAbs;
    H.push(`  <div class="corpo">\n    <div class="texto">\n`);
    let cap = 0;
    const ind = "      ";
    st.blocos.forEach(b => {
      if (b.tipo === "texto") { const p = paragrafos(b.texto, ind); if (p) H.push(p + "\n"); }
      else if (b.tipo === "h2" && b.texto) H.push(`${ind}<h2>${inline(b.texto)}</h2>\n`);
      else if (b.tipo === "h3" && b.texto) H.push(`${ind}<h3>${inline(b.texto)}</h3>\n`);
      else if (b.tipo === "capitulo") {
        const n = String(++cap).padStart(2, "0");
        H.push(`${ind}<section class="capitulo" id="${n}">
${ind}  <button class="num" type="button" title="${t.copiarCap}">${n}</button>
${ind}  <h2>${inline(b.nome || "")}</h2>
${ind}</section>\n`);
      }
      else if (b.tipo === "citacao" && b.texto) H.push(`${ind}<blockquote class="citacao">
${ind}  <p>${inline(b.texto)}</p>${b.autoria ? `\n${ind}  <footer class="versal">— <cite>${esc(b.autoria)}</cite></footer>` : ""}
${ind}</blockquote>\n`);
      else if (b.tipo === "realce" && b.texto) H.push(`${ind}<aside class="realce"${b.par && b.par !== "noite" ? ` data-par="${b.par}"` : ""}>
${ind}  <p>${inline(b.texto)}</p>
${ind}</aside>\n`);
      else if (b.tipo === "imagem" && b.img?.arquivo) H.push(figura(b.img, b.tamanho && b.tamanho !== "coluna" ? b.tamanho : "", ind, previa) + "\n");
      else if (b.tipo === "par" && (b.img1?.arquivo || b.img2?.arquivo)) {
        const um = i => i?.arquivo ? `${ind}  <img src="${esc(imgSrc(i, previa))}" alt="${esc(i.alt)}"${i.w && i.h ? ` width="${i.w}" height="${i.h}"` : ""} loading="lazy">` : "";
        const c = legenda(b, ind);
        H.push(`${ind}<figure class="par">\n${[um(b.img1), um(b.img2)].filter(Boolean).join("\n")}${c ? "\n" + c : ""}\n${ind}</figure>\n`);
      }
      else if (b.tipo === "modulo" && b.url) {
        const c = `${ind}  <figcaption>${b.titulo ? `<span>${esc(b.titulo)}</span>` : ""}<a class="credito" href="${esc(b.url)}">${t.abrirModulo}</a></figcaption>`;
        H.push(`${ind}<figure class="modulo" style="--altura:${parseInt(b.altura) || 620}px">
${ind}  <iframe src="${esc(b.url)}" title="${esc(b.titulo || "Módulo")}" loading="lazy"></iframe>
${c}
${ind}</figure>\n`);
      }
    });

    if (st.usaMinutagem && st.minutagem.trim()) {
      const it = st.minutagem.split("\n").map(l => l.trim()).filter(Boolean).map(l => {
        const m = l.match(/^(\d{1,2}(?::\d{2}){1,2})\s*[-–—·]?\s*(.*)$/);
        return m ? `${ind}  <li><a href="#" data-tempo="${m[1]}"><span>${m[1]}</span>${inline(m[2])}</a></li>` : "";
      }).filter(Boolean);
      if (it.length) H.push(`${ind}<h2>${t.minutagem}</h2>\n${ind}<ol class="minutagem">\n${it.join("\n")}\n${ind}</ol>\n`);
    }
    if (st.usaTranscricao && st.transcricao.trim()) H.push(`${ind}<details class="transcricao">
${ind}  <summary>${t.transcricao} <i aria-hidden="true"></i></summary>
${paragrafos(st.transcricao, ind + "  ")}
${ind}</details>\n`);
    const notas = st.notas.split("\n").map(l => l.trim()).filter(Boolean);
    if (notas.length) H.push(`${ind}<section class="notas">
${ind}  <h2>${t.notas}</h2>
${ind}  <ol>
${notas.map((n, i) => `${ind}    <li id="nota-${i + 1}"><span>${inline(n)} <a href="#ref-${i + 1}">${t.voltar} ↑</a></span></li>`).join("\n")}
${ind}  </ol>
${ind}</section>\n`);
    const refs = st.referencias.split("\n").map(l => l.trim()).filter(Boolean).map(l => {
      const [tit, u] = l.includes("|") ? l.split("|").map(x => x.trim()) : [l, l];
      return `${ind}    <li><a href="${esc(u)}">${esc(tit)}</a></li>`;
    });
    if (refs.length) H.push(`${ind}<section class="notas">
${ind}  <h2>${t.referencias}</h2>
${ind}  <ol class="fontes">
${refs.join("\n")}
${ind}  </ol>
${ind}</section>\n`);
    H.push(`    </div>\n`);

    /* lateral */
    if (lateral) {
      const s = [];
      if (st.latAutoria) s.push(`        <section class="autoria">
          <h2 class="versal">${t.autoria}</h2>
          <a href="/blog/autoria/#${esc(st.autorId)}" rel="author">${esc(st.autorNome)}</a>${st.autorBio ? `\n          <p>${esc(st.autorBio)}</p>` : ""}
        </section>`);
      if (st.latCompartilhar) s.push(`        <section>
          <h2 class="versal">${t.compartilhar}</h2>
          <div class="botoes">
            <button class="botao" type="button" data-compartilhar="copiar">${t.copiar}</button>
            <a class="botao" href="#" data-compartilhar="whatsapp">WhatsApp</a>
            <a class="botao" href="#" data-compartilhar="linkedin">LinkedIn</a>
            <button class="botao" type="button" data-compartilhar="nativo">${t.mais}</button>
          </div>
        </section>`);
      if (st.latTags && tags.length) s.push(`        <section>
          <h2 class="versal">${t.tags}</h2>
          <div class="etiquetas">
${tags.map(g => `            <a class="etiqueta" href="${t.home}?tag=${encodeURIComponent(g)}" rel="tag">${esc(g)}</a>`).join("\n")}
          </div>
        </section>`);
      if (parAbs) s.push(`        <section>
          <h2 class="versal">${t.leiaEm}</h2>
          <a class="botao orquidea" href="${esc(st.parUrl.startsWith("http") ? st.parUrl : parAbs.replace(SITE, ""))}" hreflang="${t.outraLang}" lang="${t.outraLang}">${t.outraNome}</a>
        </section>`);
      H.push(`\n    <aside class="lateral">\n      <div class="lateral-fixa">\n${s.join("\n")}\n      </div>\n    </aside>`);
    }
    H.push(`  </div>\n`);

    if (st.fimNavega || st.fimRelacionadas) H.push(`  <div class="fim">${st.fimNavega ? `\n    <nav class="navega" aria-label="${t.outras}"></nav>` : ""}${st.fimRelacionadas ? `\n    <section class="relacionadas" aria-label="${t.relacionadas}"></section>` : ""}
  </div>\n`);

    H.push(`</article>
</main>

<footer id="rodape"></footer>
<script src="/blog/blog.js" defer></script>
</body>
</html>
`);
    return H.join("\n");
  }

  const linhaCSV = () => {
    const q = v => /[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
    const img = st.destaque.arquivo ? caminhoArq(st.destaque.arquivo) : (st.previa.arquivo ? caminhoArq(st.previa.arquivo) : "");
    return [st.slug, st.idioma, caminhoMat(), st.titulo, st.short, st.data, st.cor, formatoDe(st.midia), img,
      tagsLista().join(";"), st.autorId, st.destaqueHome ? "sim" : "", "sim"].map(q).join(",");
  };

  /* ---------- prévia ---------- */
  const iframe = $("#previa");
  let espera;
  function previa() {
    clearTimeout(espera);
    espera = setTimeout(() => {
      let y = 0; try { y = iframe.contentWindow.scrollY; } catch (e) {}
      iframe.onload = () => { try { iframe.contentWindow.scrollTo(0, y); } catch (e) {} };
      iframe.srcdoc = gerar(true);
    }, 350);
  }
  $("#largura").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    pintaSel($("#largura"), b.dataset.v); iframe.style.width = b.dataset.v;
  });

  /* ---------- salvar rascunho ---------- */
  let salvaEspera;
  function mudou(redesenha) {
    document.body.dataset.cor = st.cor;
    if (redesenha) desenhaBlocos();
    condicoes(); extras(); previa();
    clearTimeout(salvaEspera);
    salvaEspera = setTimeout(() => {
      try { localStorage.setItem(CHAVE, JSON.stringify(st)); $("#salvo").textContent = "rascunho salvo neste navegador"; }
      catch (e) { $("#salvo").textContent = "não deu para salvar aqui: baixe o rascunho"; }
    }, 500);
  }

  /* ---------- seleção com círculo ---------- */
  function pintaSel(sel, v) {
    $$("button", sel).forEach(b => {
      const on = b.dataset.v === String(v);
      b.setAttribute("aria-pressed", on);
      const svg = $("svg", b);
      if (on && !svg && sel.classList.contains("sel")) b.insertAdjacentHTML("beforeend", CIRC);
      if (!on && svg) svg.remove();
    });
  }

  /* ---------- campos fixos ---------- */
  function ligaCampos() {
    $$("[data-campo]", $("#form")).forEach(el => {
      const k = el.dataset.campo;
      if (el.classList.contains("sel") || el.classList.contains("ed-cores")) {
        pintaSel(el, st[k]);
        el.addEventListener("click", e => {
          const b = e.target.closest("button"); if (!b) return;
          st[k] = b.dataset.v; pintaSel(el, st[k]); mudou();
        });
      } else if (el.type === "checkbox") {
        el.checked = !!st[k];
        el.addEventListener("change", () => { st[k] = el.checked; mudou(); });
      } else {
        el.value = st[k] ?? "";
        el.addEventListener("input", () => {
          st[k] = el.value;
          if (k === "titulo" && !st.slugManual) { st.slug = slugify(el.value); $('[data-campo="slug"]').value = st.slug; }
          if (k === "slug") { st.slugManual = !!el.value; st.slug = slugify(el.value); }
          mudou();
        });
        if (k === "slug") el.addEventListener("blur", () => { el.value = st.slug; });
      }
    });
  }
  function condicoes() {
    $$("[data-se]").forEach(el => {
      const c = el.dataset.se; let ok;
      if (c.includes("!=")) { const [k, v] = c.split("!="); ok = st[k] !== v; }
      else if (c.includes("=")) { const [k, v] = c.split("="); ok = v.split(",").includes(st[k]); }
      else ok = !!st[c];
      el.classList.toggle("oculto", !ok);
    });
  }
  function extras() {
    $("#url-final").textContent = "gira.guru" + caminhoMat();
    const n = st.short.length, c = $('[data-conta="short"]');
    c.textContent = n + " / 160"; c.classList.toggle("passou", n > 160);
  }

  /* ---------- componente de imagem ---------- */
  function imagem(alvo, obj, rotulo, { semAlt = false, semLegenda = false } = {}) {
    const no = $("#tpl-imagem").content.firstElementChild.cloneNode(true);
    $("[data-rot]", no).textContent = rotulo;
    if (semAlt) $("[data-sem-alt]", no).remove();
    if (semLegenda) $("[data-sem-legenda]", no).remove();
    const mini = $(".ed-img-mini img", no), tam = $("[data-tam]", no);
    const pinta = () => {
      const src = blobs[obj.arquivo] || (obj.arquivo ? caminhoArq(obj.arquivo) : "");
      if (src) mini.src = src; else mini.removeAttribute("src");
      mini.onerror = () => mini.removeAttribute("src");
      tam.textContent = obj.w ? `${obj.w}×${obj.h}px` : (obj.arquivo ? "tamanho desconhecido: escolha o arquivo para medir" : "");
      tam.classList.toggle("alerta", !!obj.arquivo && !obj.w);
    };
    $$("[data-k]", no).forEach(i => {
      i.value = obj[i.dataset.k] || "";
      i.addEventListener("input", () => { obj[i.dataset.k] = i.value; if (i.dataset.k === "arquivo") { delete obj.w; delete obj.h; pinta(); } mudou(); });
    });
    $("[data-arquivo]", no).addEventListener("change", e => {
      const f = e.target.files[0]; if (!f) return;
      const u = URL.createObjectURL(f), im = new Image();
      im.onload = () => {
        obj.arquivo = f.name; obj.original = f.name; obj.w = im.naturalWidth; obj.h = im.naturalHeight;
        blobs[f.name] = u;
        $('[data-k="arquivo"]', no).value = f.name;
        pinta(); mudou();
      };
      im.src = u;
    });
    pinta();
    alvo.replaceChildren(no);
  }

  /* arquivo de áudio/vídeo local, só para a prévia */
  function ligaMidiaLocal() {
    const campo = $('[data-campo="midiaSrc"]');
    const lab = document.createElement("label"); lab.className = "botao";
    lab.innerHTML = '<input type="file" accept="audio/*,video/*" hidden>Escolher arquivo';
    campo.after(lab);
    $("input", lab).addEventListener("change", e => {
      const f = e.target.files[0]; if (!f) return;
      blobs[f.name] = URL.createObjectURL(f); st.midiaSrc = f.name; campo.value = f.name;
      if (f.type.startsWith("audio")) {
        const a = new Audio(blobs[f.name]);
        a.addEventListener("loadedmetadata", () => {
          const s = Math.round(a.duration), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
          st.duracao = (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0");
          $('[data-campo="duracao"]').value = st.duracao; mudou();
        });
      }
      mudou();
    });
  }

  /* ---------- blocos ---------- */
  const NOMES = { texto: "Texto", h2: "Intertítulo", h3: "Intertítulo menor", capitulo: "Capítulo", citacao: "Citação", realce: "Destaque", imagem: "Imagem", par: "Par de imagens", modulo: "Módulo do lab" };
  function desenhaBlocos() {
    const ol = $("#blocos");
    ol.innerHTML = "";
    if (!st.blocos.length) { ol.innerHTML = '<li class="ed-vazio">Nenhum bloco ainda. Acrescente abaixo.</li>'; return; }
    let cap = 0;
    st.blocos.forEach((b, i) => {
      const li = document.createElement("li"); li.className = "ed-bloco";
      const extra = b.tipo === "capitulo" ? " " + String(++cap).padStart(2, "0") : "";
      li.innerHTML = `<div class="ed-bloco-topo"><span class="codigo">B-${String(i + 1).padStart(2, "0")}</span><span class="versal">${NOMES[b.tipo]}${extra}</span>
<button type="button" data-ac="sobe" aria-label="Subir" ${i ? "" : "disabled"}>↑</button><button type="button" data-ac="desce" aria-label="Descer" ${i < st.blocos.length - 1 ? "" : "disabled"}>↓</button><button type="button" class="apagar" data-ac="apaga" aria-label="Apagar">×</button></div>
<div class="ed-corpo-b"></div>`;
      const c = $(".ed-corpo-b", li);
      const campo = (k, rot, tipo = "input", ph = "") => {
        const l = document.createElement("label"); l.className = "ed-campo";
        l.innerHTML = `${rot ? `<span class="versal">${rot}</span>` : ""}${tipo === "textarea" ? `<textarea rows="3"></textarea>` : `<input${tipo === "number" ? ' type="number"' : ""}>`}`;
        const i = $("input,textarea", l); i.placeholder = ph; i.value = b[k] ?? ""; i.dataset.k = k;
        i.addEventListener("input", () => { b[k] = i.value; mudou(); });
        c.appendChild(l); return i;
      };
      const sel = (k, rot, ops) => {
        const w = document.createElement("div"); w.className = "ed-campo";
        w.innerHTML = `<span class="versal">${rot}</span><div class="sel sel-quebra">${ops.map(([v, n]) => `<button type="button" data-v="${v}">${n}</button>`).join("")}</div>`;
        const s = $(".sel", w); pintaSel(s, b[k]);
        s.addEventListener("click", e => { const x = e.target.closest("button"); if (!x) return; b[k] = x.dataset.v; pintaSel(s, b[k]); mudou(); });
        c.appendChild(w);
      };
      if (b.tipo === "texto") campo("texto", "", "textarea", "Escreva aqui. Linha em branco separa parágrafos.");
      if (b.tipo === "h2" || b.tipo === "h3") campo("texto", "", "input", "O intertítulo");
      if (b.tipo === "capitulo") campo("nome", "Nome do capítulo", "input", "Aparece em itálico");
      if (b.tipo === "citacao") { campo("texto", "Fala", "textarea"); campo("autoria", "Quem disse, fonte"); }
      if (b.tipo === "realce") { campo("texto", "Frase", "textarea"); sel("par", "Par de cor", [["noite", "preto + amarelo"], ["orquidea", "rosa + roxo"], ["face", "amarelo + azul"], ["coroa", "roxo + amarelo"], ["ceu", "azul + amarelo"], ["brasa", "magenta + amarelo"]]); }
      if (b.tipo === "imagem") {
        const a = document.createElement("div"); c.appendChild(a); imagem(a, b.img, "Imagem");
        sel("tamanho", "Tamanho", [["coluna", "Coluna"], ["larga", "Larga"], ["cheia", "Cheia"]]);
      }
      if (b.tipo === "par") {
        const a = document.createElement("div"), d = document.createElement("div"); c.append(a, d);
        imagem(a, b.img1, "Imagem 1", { semLegenda: true }); imagem(d, b.img2, "Imagem 2", { semLegenda: true });
        campo("legenda", "Legenda"); campo("credito", "Crédito");
      }
      if (b.tipo === "modulo") { campo("url", "Endereço da página do lab", "input", "/lab/hypotheses/"); campo("titulo", "Legenda"); campo("altura", "Altura (px)", "number"); }
      $(".ed-bloco-topo", li).addEventListener("click", e => {
        const x = e.target.closest("button"); if (!x) return;
        const ac = x.dataset.ac;
        if (ac === "sobe" && i > 0) [st.blocos[i - 1], st.blocos[i]] = [st.blocos[i], st.blocos[i - 1]];
        else if (ac === "desce" && i < st.blocos.length - 1) [st.blocos[i + 1], st.blocos[i]] = [st.blocos[i], st.blocos[i + 1]];
        else if (ac === "apaga") {
          if (!x.classList.contains("confirma")) { x.classList.add("confirma"); x.textContent = "apagar?"; setTimeout(() => { x.classList.remove("confirma"); x.textContent = "×"; }, 2500); return; }
          st.blocos.splice(i, 1);
        } else return;
        mudou(true);
      });
      ol.appendChild(li);
    });
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("#mais [data-novo]"); if (!b) return;
    const tipo = b.dataset.novo, novo = { id: novoId(), tipo };
    if (tipo === "imagem") { novo.img = {}; novo.tamanho = "coluna"; }
    if (tipo === "par") { novo.img1 = {}; novo.img2 = {}; }
    if (tipo === "realce") novo.par = "noite";
    if (tipo === "modulo") { novo.url = "/lab/hypotheses/"; novo.altura = 620; }
    st.blocos.push(novo); mudou(true);
    const ult = $("#blocos").lastElementChild; ult?.scrollIntoView({ behavior: "smooth", block: "center" });
    $("textarea,input:not([type=file])", ult)?.focus({ preventScroll: true });
  });

  /* ---------- rascunho: baixar, abrir, começar outra ---------- */
  function baixar(nome, conteudo, tipo) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
    a.download = nome; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  const salvarJSON = () => baixar(`rascunho-${st.slug || "materia"}.json`, JSON.stringify(st, null, 2), "application/json");
  document.addEventListener("click", e => { if (e.target.closest("#salvar-json")) salvarJSON(); });
  document.addEventListener("change", e => {
    if (e.target.id !== "abrir-json") return;
    const f = e.target.files[0]; if (!f) return;
    f.text().then(t => { try { st = Object.assign(padrao(), JSON.parse(t)); recomeca(); } catch (err) { $("#salvo").textContent = "esse arquivo não é um rascunho do editor"; } });
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("#limpar"); if (!b) return;
    if (!b.classList.contains("confirma")) { b.classList.add("confirma"); b.textContent = "Apagar este rascunho?"; setTimeout(() => { b.classList.remove("confirma"); b.textContent = "Começar outra"; }, 3000); return; }
    b.classList.remove("confirma"); b.textContent = "Começar outra";
    st = padrao(); recomeca(); window.scrollTo(0, 0);
  });
  function recomeca() {
    $("#form").replaceWith(FORM.cloneNode(true));
    montar();
  }

  /* ---------- exportar ---------- */
  const fechar = () => { $("#export").hidden = true; };
  $("#fechar").addEventListener("click", fechar);
  $("#export").addEventListener("click", e => { if (e.target.id === "export") fechar(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") fechar(); });

  function imagensUsadas() {
    const l = [];
    const add = (o, onde) => { if (o?.arquivo && !/^(https?:)?\/\//.test(o.arquivo) && !o.arquivo.startsWith("/")) l.push({ orig: o.arquivo, nome: nomeArquivo(o.arquivo), onde, o }); };
    if (st.midia !== "nenhum") add(st.destaque, "destaque");
    add(st.previa, "prévia do link");
    st.blocos.forEach((b, i) => { if (b.tipo === "imagem") add(b.img, "B-" + String(i + 1).padStart(2, "0")); if (b.tipo === "par") { add(b.img1, "B-" + String(i + 1).padStart(2, "0")); add(b.img2, "B-" + String(i + 1).padStart(2, "0")); } });
    if (["audio", "video"].includes(st.midia) && st.midiaSrc && !/^https?:/.test(st.midiaSrc) && !st.midiaSrc.startsWith("/")) l.push({ orig: st.midiaSrc, nome: nomeArquivo(st.midiaSrc), onde: st.midia === "audio" ? "áudio" : "vídeo", o: {} });
    return l;
  }
  function avisos() {
    const a = [];
    if (!st.titulo.trim()) a.push("Falta o título.");
    if (!st.short.trim()) a.push("Falta a linha fina: ela é o texto que aparece no Google e na prévia do link.");
    if (st.short.length > 160) a.push("A linha fina passou de 160 caracteres: o Google e as redes vão cortar.");
    if (!st.slug) a.push("Falta o endereço.");
    if (st.midia !== "nenhum" && !st.destaque.arquivo) a.push("Falta a imagem de destaque.");
    if (!st.previa.arquivo && !st.destaque.arquivo) a.push("Sem imagem de prévia: o link vai aparecer sem imagem no WhatsApp e no LinkedIn.");
    const og = (st.previa.arquivo || st.destaque.arquivo || "").toLowerCase();
    if (/\.(webp|avif|gif)$/.test(og)) a.push("A prévia do link está em " + og.split(".").pop().toUpperCase() + ": WhatsApp e LinkedIn nem sempre mostram. Ponha uma imagem de prévia em JPG ou PNG (1200×630).");
    if (["spotify", "youtube", "drive"].includes(st.midia) && !st.midiaLink) a.push("Falta o link do " + st.midia + ".");
    if (["audio", "video"].includes(st.midia) && !st.midiaSrc) a.push("Falta o arquivo de " + (st.midia === "audio" ? "áudio." : "vídeo."));
    if (["audio", "spotify", "youtube", "video", "drive"].includes(st.midia) && !(st.usaTranscricao && st.transcricao.trim())) a.push("Matéria de áudio ou vídeo sem transcrição: o Google não ouve, só lê.");
    const semAlt = imagensUsadas().filter(x => x.onde !== "prévia do link" && x.onde !== "áudio" && x.onde !== "vídeo" && !x.o.alt);
    if (semAlt.length) a.push("Imagem sem descrição (alt): " + semAlt.map(x => x.orig).join(", ") + ".");
    const semTam = imagensUsadas().filter(x => x.onde !== "áudio" && x.onde !== "vídeo" && !x.o.w);
    if (semTam.length) a.push("Imagem sem tamanho medido (escolha o arquivo para medir): " + semTam.map(x => x.orig).join(", ") + ".");
    const chamadas = [...st.blocos.map(b => (b.texto || "") + (b.nome || "")).join(" ").matchAll(/\[\^(\d+)\]/g)].map(m => +m[1]);
    const nNotas = st.notas.split("\n").filter(l => l.trim()).length;
    if (chamadas.some(n => n > nNotas)) a.push("O texto chama uma nota que não existe na lista de notas.");
    if (st.temPar && !st.parUrl) a.push("Marcou versão na outra língua, mas falta o endereço dela.");
    return a;
  }
  $("#exportar").addEventListener("click", () => {
    const html = gerar(false);
    const pasta = "blog" + caminhoMat().replace(/^\/blog/, "");
    baixar("index.html", html, "text/html");
    const csv = linhaCSV();
    const imgs = imagensUsadas();
    const outra = st.idioma === "en" ? "português" : "inglês";
    $("#export-sub").textContent = `O index.html foi baixado. Ele vai para ${pasta}index.html`;
    $("#avisos").innerHTML = avisos().map(x => `<p>${esc(x)}</p>`).join("");
    const passos = [];
    passos.push(`<li><div><h3>Ponha o index.html na pasta da matéria</h3>
<p>Crie a pasta e coloque nela o arquivo que acabou de baixar:</p><pre>${esc(pasta)}index.html</pre>
<div class="botoes"><button class="botao" type="button" data-ac="html">Baixar de novo</button></div></div></li>`);
    if (imgs.length) passos.push(`<li><div><h3>Copie as imagens para blog/images/</h3>
<p>Com estes nomes${imgs.some(x => x.orig !== x.nome) ? " (alguns mudaram: sem espaço, sem acento e em minúsculas)" : ""}:</p>
<ul>${imgs.map(x => `<li>${x.orig !== x.nome ? esc(x.orig) + " → " : ""}blog/images/${esc(x.nome)} <span style="opacity:.6">· ${esc(x.onde)}</span></li>`).join("")}</ul></div></li>`);
    passos.push(`<li><div><h3>Acrescente a matéria no posts.csv</h3>
<p>Cole esta linha no fim de <code>blog/posts.csv</code>. É ela que põe a matéria na home, nas tags e no anterior/posterior.</p>
<pre id="csv-linha">${esc(csv)}</pre>
<div class="botoes"><button class="botao" type="button" data-ac="csv">Copiar linha</button></div></div></li>`);
    if (st.temPar && st.parUrl) passos.push(`<li><div><h3>Ligue a versão em ${outra}</h3>
<p>Na matéria <code>${esc(st.parUrl)}</code>, marque "Tem versão na outra língua" com o endereço <code>${esc(caminhoMat())}</code> e exporte de novo. Assim as duas apontam uma para a outra.</p></div></li>`);
    passos.push(`<li><div><h3>Publique</h3>
<p>Mande os arquivos para o Claude e peça: <em>"publica a matéria ${esc(st.slug)}"</em>. Ou suba você mesma no GitHub (maiaoazem/gira.guru → Add file → Upload files), nas pastas acima. O site atualiza em 1 a 2 minutos.</p></div></li>`);
    passos.push(`<li><div><h3>Guarde o rascunho</h3>
<p>Para editar esta matéria depois, baixe o rascunho e abra de novo aqui no editor.</p>
<div class="botoes"><button class="botao" type="button" data-ac="json">Baixar rascunho</button></div></div></li>`);
    $("#passos").innerHTML = passos.join("");
    $("#export").hidden = false;
    $("#fechar").focus();
  });
  $("#passos").addEventListener("click", e => {
    const b = e.target.closest("[data-ac]"); if (!b) return;
    if (b.dataset.ac === "html") baixar("index.html", gerar(false), "text/html");
    if (b.dataset.ac === "json") salvarJSON();
    if (b.dataset.ac === "csv") {
      const ok = () => { const t = b.textContent; b.textContent = "linha copiada"; setTimeout(() => { b.textContent = t; }, 1800); };
      navigator.clipboard ? navigator.clipboard.writeText(linhaCSV()).then(ok, ok) : ok();
    }
  });

  /* ---------- montar ---------- */
  function montar() {
    ligaCampos();
    imagem($('[data-img="destaque"]'), st.destaque, "Imagem de destaque");
    imagem($('[data-img="previa"]'), st.previa, "Imagem de prévia do link · 1200×630 · se ficar vazia, usa a de destaque", { semAlt: true, semLegenda: true });
    ligaMidiaLocal();
    mudou(true);
  }
  const FORM = $("#form").cloneNode(true); // cópia limpa, para "começar outra"
  montar();
})();
