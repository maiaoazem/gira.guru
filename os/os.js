/* gira OS · v0.1
   A página é pública, mas tudo o que ela mostra vem de /api/os/, que só responde
   com a sessão aberta pela senha do banco (cookie HttpOnly: a senha nunca fica aqui). */
(function () {
  'use strict';
  const I = window.GiraIcones;
  const $ = s => document.querySelector(s);
  const API = '/api/os/';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const novoId = p => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const coll = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });

  const E = { itens: {}, apps: {}, fundo: { tipo: 'padrao' }, expira: 0, z: 30, sel: null };

  // ---------- servidor ----------
  async function api(rota, corpo) {
    const r = await fetch(API + rota, corpo === undefined
      ? { cache: 'no-store', credentials: 'same-origin' }
      : { method: 'POST', cache: 'no-store', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401 && rota !== 'entrar') { pedirSenha(E.aberto ? 'A sessão expirou. Entre de novo.' : ''); throw new Error('sessão expirada'); }
    if (!r.ok) throw new Error(d.erro || ('erro ' + r.status));
    return d;
  }

  let fila = { itens: new Map(), apps: new Map(), remItens: new Set(), remApps: new Set() }, filaT = null;
  function salvar(tipo, obj) { fila[tipo].set(obj.id, obj); agendar(); }
  function apagar(tipo, id) { fila[tipo === 'itens' ? 'remItens' : 'remApps'].add(id); fila[tipo].delete(id); agendar(); }
  function agendar() { clearTimeout(filaT); filaT = setTimeout(enviar, 350); }
  async function enviar() {
    const f = fila; fila = { itens: new Map(), apps: new Map(), remItens: new Set(), remApps: new Set() };
    try {
      if (f.itens.size || f.remItens.size) await api('itens', { upsert: [...f.itens.values()], remove: [...f.remItens] });
      if (f.apps.size || f.remApps.size) await api('apps', { upsert: [...f.apps.values()], remove: [...f.remApps] });
    } catch (e) { if (e.message !== 'sessão expirada') aviso('Não foi possível salvar: ' + e.message); }
  }

  // ---------- entrada ----------
  function pedirSenha(msg) {
    $('#os').hidden = true; $('#entrar').hidden = false;
    $('#entrar-msg').textContent = msg || '';
    $('#senha').value = ''; setTimeout(() => $('#senha').focus(), 30);
  }
  $('#form-entrar').addEventListener('submit', async ev => {
    ev.preventDefault();
    const b = ev.target.querySelector('button'); b.disabled = true; $('#entrar-msg').textContent = '';
    try { await api('entrar', { senha: $('#senha').value }); $('#senha').value = ''; await abrir(); }
    catch (e) { $('#entrar-msg').textContent = e.message === 'senha incorreta' ? 'Senha incorreta.' : e.message; }
    finally { b.disabled = false; }
  });
  $('#sair').addEventListener('click', async () => { try { await api('sair', {}); } catch (e) {} fecharTudo(); pedirSenha('Sessão encerrada.'); });

  async function abrir() {
    const d = await api('estado');
    E.itens = {}; E.apps = {};
    d.itens.forEach(i => E.itens[i.id] = i);
    d.apps.forEach(a => E.apps[a.id] = a);
    E.fundo = d.fundo || { tipo: 'padrao' }; E.expira = d.expira;
    $('#entrar').hidden = true; $('#os').hidden = false; E.aberto = true;
    aplicarFundo(); desenharMesa(); desenharDock(); relogio();
  }

  // ---------- relógio e sessão ----------
  const hora = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  function relogio() {
    const agora = Date.now();
    $('#relogio').textContent = new Date().toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }) + ' ' + hora(agora);
    if (E.expira && agora > E.expira && !$('#os').hidden) { fecharTudo(); pedirSenha('A sessão expirou. Entre de novo.'); }
  }
  setInterval(relogio, 20000);

  // ---------- fundo ----------
  function aplicarFundo() {
    const os = $('#os');
    if (E.fundo.tipo !== 'padrao' && E.fundo.url) os.style.setProperty('--fundo-img', `url(${JSON.stringify(E.fundo.url)})`);
    else os.style.removeProperty('--fundo-img');
    os.classList.toggle('fundo-claro', !(E.fundo.tipo !== 'padrao' && E.fundo.url));
  }
  async function trocarFundo(corpo) {
    try { const d = await api('fundo', corpo); E.fundo = d.fundo; aplicarFundo(); aviso('Fundo trocado.'); }
    catch (e) { if (e.message !== 'sessão expirada') aviso('Não foi possível trocar o fundo: ' + e.message); }
  }
  function fundoPorLink() {
    formulario('Fundo por link', [{ nome: 'url', rotulo: 'link da imagem (https://…)', tipo: 'url', valor: E.fundo.tipo === 'url' ? E.fundo.url : '' }], 'usar', v => {
      if (!/^https?:\/\/\S+$/i.test(v.url)) { aviso('Use um link que comece com https://'); return false; }
      const teste = new Image();
      teste.onload = () => trocarFundo({ tipo: 'url', url: v.url });
      teste.onerror = () => aviso('Essa imagem não abriu. Confira o link.');
      teste.src = v.url;
    });
  }
  $('#subir-fundo').addEventListener('change', async ev => {
    const f = ev.target.files[0]; ev.target.value = '';
    if (!f) return;
    aviso('Preparando a imagem…');
    try { await trocarFundo({ tipo: 'upload', imagem: await comprimir(f) }); }
    catch (e) { aviso('Não foi possível ler essa imagem.'); }
  });
  // reduz a imagem para caber numa linha do banco (até ~1,8 MB)
  async function comprimir(arquivo) {
    const bmp = await createImageBitmap(arquivo);
    let lado = 2560, q = 0.86, url = '';
    for (let i = 0; i < 8; i++) {
      const k = Math.min(1, lado / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      url = c.toDataURL('image/jpeg', q);
      if (url.length < 1800000) return url;
      if (q > 0.6) q -= 0.1; else lado = Math.round(lado * 0.8);
    }
    return url;
  }

  // ---------- itens ----------
  const visiveis = () => Object.values(E.itens).filter(i => !i.oculto);
  const filhos = id => visiveis().filter(i => (i.pai || null) === id);
  const CAT = { 'estudos com humanos': ['azul', 'lente'], 'ferramentas': ['verde', 'losangos'], 'desenvolvimento': ['roxo', 'avanco'] };
  function tipoDe(i) { return i.tipo === 'pasta' ? 'pasta' : (i.categoria || (i.ext ? 'link' : 'arquivo')); }
  function desenhoDe(i) {
    if (i.tipo === 'pasta') return I.pasta({ cor: i.cor, folhas: i.folhas, cheia: filhos(i.id).length > 0 });
    const cat = (i.categoria || '').toLowerCase();
    let [cor, marca] = CAT[cat] || ['amarelo', 'edicao'];
    if (!CAT[cat] && cat) { const h = [...cat].reduce((a, c) => a + c.charCodeAt(0), 0); cor = ['rosa', 'roxo', 'verde', 'azul', 'amarelo'][h % 5]; marca = Object.keys(I.MARCAS)[h % 4]; }
    return I.arquivo({ cor: i.cor || cor, marca });
  }
  function caminho(i) {
    const partes = []; let p = i.pai, n = 0;
    while (p && E.itens[p] && n++ < 20) { partes.unshift(E.itens[p].nome); p = E.itens[p].pai; }
    return partes.length ? partes.join(' / ') : 'mesa';
  }
  function ehDescendente(id, de) { let p = E.itens[id] && E.itens[id].pai, n = 0; while (p && n++ < 50) { if (p === de) return true; p = E.itens[p] && E.itens[p].pai; } return false; }

  // posições na mesa: frações da área (x, y entre 0 e 1); quem não tem posição ganha uma vaga
  function vagaLivre() {
    const m = $('#mesa').getBoundingClientRect(), cw = 100 / m.width, ch = 104 / m.height;
    const ocupadas = filhos(null).filter(i => i.x != null).map(i => [i.x, i.y]);
    for (let col = 0; col < 30; col++) for (let lin = 0; lin < 30; lin++) {
      const x = 0.02 + col * cw, y = 0.03 + lin * ch;
      if (y > 0.78) break;
      if (!ocupadas.some(([a, b]) => Math.abs(a - x) < cw * 0.8 && Math.abs(b - y) < ch * 0.8)) return [x, y];
    }
    return [0.4 + Math.random() * 0.2, 0.3 + Math.random() * 0.2];
  }
  function desenharMesa() {
    const mesa = $('#mesa'); mesa.innerHTML = '';
    const m = mesa.getBoundingClientRect();
    for (const i of filhos(null)) {
      if (i.x == null || i.y == null) { [i.x, i.y] = vagaLivre(); salvar('itens', i); }
      const el = document.createElement('div');
      el.className = 'item' + (E.sel === i.id ? ' sel' : ''); el.dataset.id = i.id; el.tabIndex = 0;
      if (i.tipo === 'pasta') el.dataset.pasta = i.id;
      el.style.left = Math.min(i.x * m.width, m.width - 92) + 'px';
      el.style.top = Math.min(i.y * m.height, m.height - 110) + 'px';
      el.innerHTML = desenhoDe(i) + `<span class="nome">${esc(i.nome)}</span>`;
      el.title = i.tipo === 'pasta' ? `${i.nome} · ${filhos(i.id).length} itens` : `${i.nome} · ${tipoDe(i)}`;
      mesa.appendChild(el);
    }
    document.querySelectorAll('.janela[data-pasta]').forEach(j => desenharPasta(j));
  }
  window.addEventListener('resize', () => { if (!$('#os').hidden) desenharMesa(); });

  function selecionar(id) {
    E.sel = id;
    document.querySelectorAll('.item.sel,.linha.sel').forEach(e => e.classList.remove('sel'));
    if (id) document.querySelectorAll(`[data-id="${CSS.escape(id)}"]`).forEach(e => e.classList.add('sel'));
  }
  function abrirItem(id) {
    const i = E.itens[id]; if (!i) return;
    if (i.tipo === 'pasta') janelaPasta(i); else janelaArquivo(i);
  }

  // ---------- arrastar (mesa e listas) ----------
  let arr = null;
  document.addEventListener('pointerdown', ev => {
    if (ev.button !== 0) return;
    const el = ev.target.closest('.item,.linha');
    if (!el || !el.dataset.id) return;
    selecionar(el.dataset.id);
    arr = { id: el.dataset.id, el, x0: ev.clientX, y0: ev.clientY, ativo: false, tipo: ev.pointerType, linha: el.classList.contains('linha') };
  });
  document.addEventListener('pointermove', ev => {
    if (!arr) return;
    if (!arr.ativo) {
      if (Math.hypot(ev.clientX - arr.x0, ev.clientY - arr.y0) < 5) return;
      arr.ativo = true;
      const i = E.itens[arr.id];
      const f = document.createElement('div');
      f.className = 'item fantasma' + (arr.linha ? ' linha' : '');
      f.innerHTML = desenhoDe(i) + `<span class="nome">${esc(i.nome)}</span>`;
      document.body.appendChild(f); arr.f = f;
      if (!arr.linha) arr.el.style.opacity = '.35';
    }
    arr.f.style.left = ev.clientX + 'px'; arr.f.style.top = ev.clientY + 'px';
    const alvo = alvoEm(ev.clientX, ev.clientY);
    document.querySelectorAll('.alvo').forEach(e => e.classList.remove('alvo'));
    if (alvo && alvo.el) alvo.el.classList.add('alvo');
  });
  document.addEventListener('pointerup', ev => {
    if (!arr) return;
    const a = arr; arr = null;
    document.querySelectorAll('.alvo').forEach(e => e.classList.remove('alvo'));
    if (!a.ativo) { if (a.tipo !== 'mouse') abrirItem(a.id); return; }
    a.f.remove(); a.el.style.opacity = '';
    soltar(a.id, alvoEm(ev.clientX, ev.clientY), ev.clientX, ev.clientY);
  });
  document.addEventListener('dblclick', ev => { const el = ev.target.closest('.item,.linha'); if (el && el.dataset.id) abrirItem(el.dataset.id); });

  function alvoEm(x, y) {
    const pilha = document.elementsFromPoint(x, y).filter(e => !e.classList.contains('fantasma'));
    for (const e of pilha) {
      const pastaItem = e.closest('[data-pasta]');
      if (pastaItem && pastaItem.dataset.id !== arr?.id && !(arr && pastaItem.dataset.pasta === arr.id)) return { pasta: pastaItem.dataset.pasta, el: pastaItem };
      if (e.closest('.janela')) return null;
      if (e.id === 'mesa') return { mesa: true };
      if (e.closest('.dock,.barra')) return null;
    }
    return null;
  }
  function soltar(id, alvo, x, y) {
    const i = E.itens[id]; if (!alvo || !i) return;
    if (alvo.pasta) {
      if (alvo.pasta === id || ehDescendente(alvo.pasta, id)) { aviso('Uma pasta não cabe dentro dela mesma.'); return; }
      if (i.pai === alvo.pasta) return;
      i.pai = alvo.pasta; delete i.x; delete i.y;
      aviso(`“${i.nome}” foi para ${E.itens[alvo.pasta].nome}.`);
    } else if (alvo.mesa) {
      const m = $('#mesa').getBoundingClientRect();
      i.pai = null;
      i.x = Math.max(0, Math.min(1, (x - m.left - 46) / m.width));
      i.y = Math.max(0, Math.min(1, (y - m.top - 40) / m.height));
    }
    salvar('itens', i); desenharMesa();
  }

  // ---------- janelas ----------
  function janela({ titulo, chave, largura = 560, altura = 420, classe = '' }) {
    if (chave) { const j = document.querySelector(`.janela[data-chave="${CSS.escape(chave)}"]`); if (j) { frente(j); return { j, existia: true }; } }
    const n = document.querySelectorAll('.janela').length;
    const j = document.createElement('section');
    j.className = 'janela ' + classe; if (chave) j.dataset.chave = chave;
    j.style.width = Math.min(largura, innerWidth - 16) + 'px'; j.style.height = Math.min(altura, innerHeight - 140) + 'px';
    j.style.left = Math.max(8, Math.min(innerWidth - largura - 8, innerWidth / 2 - largura / 2 + n * 26)) + 'px';
    j.style.top = Math.max(42, Math.min(innerHeight - altura - 90, 70 + n * 26)) + 'px';
    j.innerHTML = `<header class="jan-topo"><button class="jan-fechar" type="button" aria-label="Fechar"></button><span class="jan-titulo">${esc(titulo)}</span></header><div class="jan-corpo"></div>`;
    j.querySelector('.jan-fechar').onclick = () => j.remove();
    j.addEventListener('pointerdown', () => frente(j));
    moverJanela(j);
    $('#janelas').appendChild(j); frente(j);
    return { j, corpo: j.querySelector('.jan-corpo') };
  }
  function frente(j) { j.style.zIndex = ++E.z; }
  function moverJanela(j) {
    const topo = j.querySelector('.jan-topo');
    topo.addEventListener('pointerdown', ev => {
      if (ev.target.closest('button')) return;
      const x0 = ev.clientX - j.offsetLeft, y0 = ev.clientY - j.offsetTop;
      const mv = e => { j.style.left = Math.max(-j.offsetWidth + 80, Math.min(innerWidth - 80, e.clientX - x0)) + 'px'; j.style.top = Math.max(32, Math.min(innerHeight - 40, e.clientY - y0)) + 'px'; };
      const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up);
    });
  }
  function fecharTudo() { $('#janelas').innerHTML = ''; fecharMenu(); $('#busca-res').hidden = true; }

  // pasta aberta: lista por ordem alfabética ou por tipo
  function janelaPasta(p) {
    const { j, existia } = janela({ titulo: p.nome, chave: 'pasta:' + p.id, largura: 640, altura: 440 });
    if (existia) return;
    j.dataset.pasta = p.id; j.dataset.ordem = 'nome';
    desenharPasta(j);
  }
  function desenharPasta(j) {
    const p = E.itens[j.dataset.pasta];
    if (!p || p.oculto) { j.remove(); return; }
    j.querySelector('.jan-titulo').textContent = p.nome;
    const ordem = j.dataset.ordem;
    const lista = filhos(p.id).sort((a, b) => ordem === 'tipo'
      ? coll.compare(a.tipo === 'pasta' ? '' : tipoDe(a), b.tipo === 'pasta' ? '' : tipoDe(b)) || coll.compare(a.nome, b.nome)
      : coll.compare(a.nome, b.nome));
    let linhas = '', grupo = null;
    for (const i of lista) {
      if (ordem === 'tipo' && tipoDe(i) !== grupo) { grupo = tipoDe(i); linhas += `<tr class="grupo"><td colspan="4">${esc(grupo)}</td></tr>`; }
      linhas += `<tr class="linha${E.sel === i.id ? ' sel' : ''}" data-id="${esc(i.id)}"${i.tipo === 'pasta' ? ` data-pasta="${esc(i.id)}"` : ''}>
        <td class="ic">${desenhoDe(i)}</td><td>${esc(i.nome)}</td><td>${esc(tipoDe(i))}</td><td class="cod">${esc(i.codigo || '')}</td></tr>`;
    }
    const corpo = j.querySelector('.jan-corpo');
    corpo.innerHTML = `<div class="jan-barra"><span class="versal">ordem</span><span class="seg">
      <button type="button" data-o="nome" aria-pressed="${ordem === 'nome'}">A–Z</button><button type="button" data-o="tipo" aria-pressed="${ordem === 'tipo'}">tipo</button></span>
      <span class="conta">${lista.length} ${lista.length === 1 ? 'item' : 'itens'}</span></div>` +
      (lista.length ? `<table class="lista"><thead><tr><th class="ic"></th><th>nome</th><th>tipo</th><th>código</th></tr></thead><tbody>${linhas}</tbody></table>`
        : `<p class="lista-vazia">Pasta vazia. Arraste arquivos para cá.</p>`);
    corpo.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { j.dataset.ordem = b.dataset.o; desenharPasta(j); });
  }

  // ficha de um arquivo
  function janelaArquivo(i) {
    const { j, existia, corpo } = janela({ titulo: i.nome, chave: 'arq:' + i.id, largura: 460, altura: 520 });
    if (existia) return;
    const meta = [i.codigo, i.categoria, i.fase && 'fase ' + i.fase, caminho(i)].filter(Boolean).map(esc).join('</span><span>');
    corpo.innerHTML = `<article class="ficha">
      ${i.imagem ? `<img src="${esc(i.imagem)}" alt="" loading="lazy" onerror="this.remove()">` : ''}
      <h2>${esc(i.nome)}</h2>${i.subtitulo ? `<p class="sub">${esc(i.subtitulo)}</p>` : ''}
      <div class="meta"><span>${meta}</span></div>
      ${i.descricao ? `<p>${esc(i.descricao)}</p>` : ''}
      ${i.reconhecimentos ? `<p class="rec">${esc(i.reconhecimentos)}</p>` : ''}
      ${i.link ? `<a class="botao" href="${esc(i.link)}" target="_blank" rel="noopener">abrir ↗</a>` : ''}
    </article>`;
  }

  // formulário pequeno numa janela
  function formulario(titulo, campos, botao, aoEnviar) {
    const { corpo, j } = janela({ titulo, largura: 380, altura: 120 + campos.length * 70 });
    corpo.innerHTML = `<form class="form">${campos.map(c => `<label>${esc(c.rotulo)}<input type="${c.tipo || 'text'}" name="${c.nome}" value="${esc(c.valor || '')}" ${c.obrigatorio === false ? '' : 'required'}></label>`).join('')}
      <div class="acoes"><button type="button" class="botao claro" data-x>cancelar</button><button class="botao" type="submit">${esc(botao)}</button></div></form>`;
    const f = corpo.querySelector('form');
    f.querySelector('[data-x]').onclick = () => j.remove();
    f.onsubmit = ev => { ev.preventDefault(); const v = Object.fromEntries(new FormData(f)); for (const k in v) v[k] = v[k].trim(); if (aoEnviar(v) !== false) j.remove(); };
    setTimeout(() => { const x = f.querySelector('input'); x.focus(); x.select(); }, 20);
  }

  // ---------- dock ----------
  function desenharDock() {
    const d = $('#dock');
    const apps = Object.values(E.apps).sort((a, b) => (a.ordem || 99) - (b.ordem || 99) || coll.compare(a.nome, b.nome));
    d.innerHTML = apps.map(a => `<a class="app" href="${esc(a.url)}" target="_blank" rel="noopener" data-app="${esc(a.id)}" aria-label="${esc(a.nome)}">${I.icone(a.icone)}<span class="rotulo">${esc(a.nome)}</span></a>`).join('') +
      `<span class="dock-sep" aria-hidden="true"></span><button class="app app-novo" type="button" id="app-novo" aria-label="Adicionar novo app">+<span class="rotulo">adicionar novo app</span></button>`;
    $('#app-novo').onclick = () => gerador();
  }

  // ---------- gerador de ícones ----------
  const NOMES_FORMA = { quadrado: 'quadrado', circulo: 'círculo', triangulo: 'triângulo', losango: 'losango', 'quadrado+circulo': 'quad. + círc.', 'quadrado+triangulo': 'quad. + triâng.', 'circulo+triangulo': 'círc. + triâng.', 'losango+circulo': 'los. + círc.' };
  const NOMES_ARRANJO = { unico: 'único', empilhado: 'empilhado', par: 'par', trio: 'trio', grade: 'grade', orbita: 'órbita', centro: 'centro' };
  function gerador(app) {
    const novo = !app;
    const a = app ? JSON.parse(JSON.stringify(app)) : { id: novoId('app'), nome: '', url: '', ordem: Object.keys(E.apps).length + 1, icone: I.sortear() };
    const { j, existia, corpo } = janela({ titulo: novo ? 'Adicionar novo app' : 'Editar ' + a.nome, chave: 'gerador:' + a.id, largura: 780, altura: 700 });
    if (existia) return;
    const ic = a.icone;
    const cores = campo => `<div class="cores">${I.PALETA.map(c => `<button type="button" class="cor" data-campo="${campo}" data-v="${c}" title="${c}" style="background:${I.CORES[c]}" aria-pressed="${ic[campo] === c}"></button>`).join('')}</div>`;
    const botoes = (campo, lista, nomes, mini) => lista.map(v => `<button type="button" class="opcao" data-campo="${campo}" data-v="${v}" aria-pressed="${ic[campo] === v}">${mini(v)}${esc(nomes[v] || v)}</button>`).join('');
    const opcoes = (...x) => `<div class="opcoes">${botoes(...x)}</div>`;
    const mini = sobre => v => I.icone({ ...ic, [sobre]: v, fundo: 'papel', cor: 'tinta' });
    function pintar() {
      corpo.innerHTML = `<div class="gerador">
        <div class="ger-previa"><div class="grande">${I.icone(ic)}</div>
          <div class="ger-tamanhos"><span style="width:58px;height:58px">${I.icone(ic)}</span><span style="width:32px;height:32px">${I.icone(ic)}</span><span style="width:18px;height:18px">${I.icone(ic)}</span></div>
          <div class="ger-nome">${esc(a.nome || 'novo app')}</div>
          <button type="button" class="botao claro" data-acao="sortear">sortear ↻</button></div>
        <div class="ger-controles">
          <div class="ger-campos"><label>nome<input type="text" data-c="nome" value="${esc(a.nome)}" placeholder="Slides"></label><label>endereço<input type="text" data-c="url" value="${esc(a.url)}" placeholder="/lab/slides/ ou https://…"></label></div>
          <div class="ger-grupo"><span>cor de fundo</span>${cores('fundo')}</div>
          <div class="ger-grupo"><span>cor do glifo</span>${cores('cor')}</div>
          <div class="ger-grupo"><span>formas</span>${opcoes('forma', I.FORMAS, NOMES_FORMA, mini('forma'))}</div>
          <div class="ger-grupo"><span>arranjo</span>${opcoes('arranjo', I.ARRANJOS, NOMES_ARRANJO, mini('arranjo'))}</div>
          <div class="ger-grupo"><span>traço</span><div class="opcoes">
            ${botoes('estilo', ['solido', 'contorno'], { solido: 'sólido', contorno: 'só bordas' }, mini('estilo'))}
            ${botoes('transparencia', [true, false], { true: 'com transparência', false: 'opaco' }, mini('transparencia'))}</div></div>
          <div class="ger-grupo"><span>sugestões nesta cor</span><div class="sugestoes" data-sug></div></div>
          <div class="acoes" style="display:flex;gap:8px;justify-content:flex-end">${novo ? '' : '<button type="button" class="botao claro" data-acao="remover">remover do dock</button>'}<button type="button" class="botao" data-acao="salvar">${novo ? 'pôr no dock' : 'salvar'}</button></div>
        </div></div>`;
      const sug = corpo.querySelector('[data-sug]');
      for (let k = 0; k < 8; k++) {
        const s = { ...I.sortear(), fundo: ic.fundo, cor: ic.cor };
        const b = document.createElement('button'); b.type = 'button'; b.innerHTML = I.icone(s); b.title = 'usar esta';
        b.onclick = () => { Object.assign(ic, s); pintar(); };
        sug.appendChild(b);
      }
    }
    corpo.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.campo) { const v = b.dataset.v; ic[b.dataset.campo] = v === 'true' ? true : v === 'false' ? false : v; pintar(); return; }
      if (b.dataset.acao === 'sortear') { Object.assign(ic, I.sortear()); pintar(); }
      if (b.dataset.acao === 'salvar') {
        a.nome = a.nome.trim(); a.url = a.url.trim();
        if (!a.nome) { aviso('Dê um nome ao app.'); return; }
        if (!/^(https?:\/\/[^\s"'<>]+|\/(?!\/)[^\s"'<>]*)$/i.test(a.url)) { aviso('O endereço começa com / (página da gira) ou https://'); return; }
        E.apps[a.id] = a; salvar('apps', a); desenharDock(); j.remove(); aviso(novo ? `${a.nome} está no dock.` : 'Ícone salvo.');
      }
      if (b.dataset.acao === 'remover') { delete E.apps[a.id]; apagar('apps', a.id); desenharDock(); j.remove(); }
    });
    corpo.addEventListener('input', ev => {
      const c = ev.target.dataset.c; if (!c) return;
      a[c] = ev.target.value;
      if (c === 'nome') corpo.querySelector('.ger-nome').textContent = a.nome || 'novo app';
    });
    pintar();
  }

  // ---------- fagulha: documentação ----------
  // Duas partes: sistema (privado, R2 os-docs via /api/os/docs) e a pasta os/ do repositório (pública,
  // lida direto do GitHub: um .md novo em os/ aparece sozinho).
  const REPO = 'maiaoazem/gira.guru', PASTA_DOCS = 'os/';
  async function listarDocs() {
    const guardado = JSON.parse(sessionStorage.getItem('gira-os-docs2') || 'null');
    if (guardado && Date.now() - guardado.em < 5 * 60 * 1000) return guardado.docs;
    const r = await fetch(`https://api.github.com/repos/${REPO}/contents/${PASTA_DOCS}?ref=main`, { headers: { accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error('GitHub respondeu ' + r.status);
    const docs = (await r.json()).filter(t => t.type === 'file' && /\.md$/i.test(t.name)).map(t => ({ caminho: t.path, tamanho: t.size }));
    sessionStorage.setItem('gira-os-docs2', JSON.stringify({ em: Date.now(), docs }));
    return docs;
  }
  const tamanhoTxt = n => n > 1024 ? Math.round(n / 1024) + ' KB' : n + ' B';
  // documentos de sistema: R2 privado (os-docs), por produto; só com a sessão
  const ordemProd = (a, b) => (a === 'os' ? -1 : b === 'os' ? 1 : coll.compare(a, b));
  const nomeDoc = n => String(n).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-').replace(/[^A-Za-z0-9._-]/g, '').replace(/^[^A-Za-z0-9]+/, '');
  let subirPara = null, janDocs = null;
  async function janelaDocs() {
    const r = janela({ titulo: 'gira OS · documentação', chave: 'docs', largura: 640, altura: 520 });
    janDocs = r.corpo || r.j.querySelector('.jan-corpo');
    if (r.existia) return;
    desenharDocs();
  }
  async function desenharDocs() {
    const corpo = janDocs; if (!corpo || !corpo.isConnected) return;
    corpo.innerHTML = '<p class="lista-vazia">Lendo a documentação…</p>';
    let priv = [], erroPriv = '', pub = [], erroPub = '';
    try { priv = (await api('docs')).docs || []; } catch (e) { erroPriv = e.message; }
    try { pub = await listarDocs(); } catch (e) { erroPub = e.message; }
    const porProd = {};
    priv.forEach(d => (porProd[d.produto] ||= []).push(d));
    const linhaDoc = (attrs, nome, tam) => `<tr class="doc" ${attrs}><td class="ic">${I.arquivo({ cor: 'amarelo', marca: 'edicao' })}</td><td>${esc(nome)}</td><td class="cod">${tamanhoTxt(tam || 0)}</td></tr>`;
    let h = `<div class="jan-barra"><span class="versal">sistema · privado</span><span class="conta">${priv.length} ${priv.length === 1 ? 'documento' : 'documentos'}</span><button class="botao claro" type="button" data-novo>+ produto</button></div>`;
    if (erroPriv) h += `<p class="lista-vazia">Não foi possível ler: ${esc(erroPriv)}</p>`;
    else if (!priv.length) h += '<p class="lista-vazia">Nenhum documento de sistema ainda. Use “+ produto”.</p>';
    for (const p of Object.keys(porProd).sort(ordemProd)) {
      h += `<div class="docs-prod"><span class="pasta-mini">${I.pasta({ cor: p === 'os' ? 'tinta' : 'azul-tinta', folhas: 'rosa', cheia: true })}</span><strong>${esc(p)}</strong><button class="botao claro" type="button" data-subir="${esc(p)}">subir .md / .json</button></div>`;
      h += `<table class="lista"><tbody>${porProd[p].sort((a, b) => coll.compare(a.nome, b.nome)).map(d => linhaDoc(`data-p="${esc(d.produto)}" data-n="${esc(d.nome)}"`, d.nome, d.tamanho)).join('')}</tbody></table>`;
    }
    h += `<div class="jan-barra"><span class="versal">pasta os/ · pública</span><span class="conta">${pub.length} ${pub.length === 1 ? 'arquivo .md' : 'arquivos .md'}</span></div>`;
    pub.sort((a, b) => (a.caminho.endsWith('sistema.md') ? -1 : 0) - (b.caminho.endsWith('sistema.md') ? -1 : 0) || coll.compare(a.caminho, b.caminho));
    h += erroPub ? `<p class="lista-vazia">Não foi possível ler a lista: ${esc(erroPub)}</p>` : `<table class="lista"><tbody>${pub.map(d => linhaDoc(`data-caminho="${esc(d.caminho)}"`, d.caminho.split('/').pop(), d.tamanho)).join('')}</tbody></table>`;
    corpo.innerHTML = h;
    corpo.onclick = ev => {
      const sb = ev.target.closest('[data-subir]'); if (sb) { subirDoc(sb.dataset.subir); return; }
      if (ev.target.closest('[data-novo]')) {
        formulario('Novo produto', [{ nome: 'produto', rotulo: 'nome da pasta (minúsculas, sem acento)' }], 'escolher arquivos', v => {
          const p = nomeDoc(v.produto).toLowerCase().replace(/[._]/g, '-');
          if (!/^[a-z0-9][a-z0-9-]{0,40}$/.test(p)) { aviso('Use minúsculas, números e hífens.'); return false; }
          subirDoc(p);
        });
        return;
      }
      const tr = ev.target.closest('tr.doc'); if (!tr) return;
      if (tr.dataset.caminho) lerDoc(tr.dataset.caminho); else lerDocSistema(tr.dataset.p, tr.dataset.n);
    };
  }
  function subirDoc(produto, substituir) {
    subirPara = { produto, substituir: substituir || null };
    const f = $('#subir-doc'); f.multiple = !substituir; f.value = ''; f.click();
  }
  $('#subir-doc').addEventListener('change', async ev => {
    const alvo = subirPara; subirPara = null;
    const arqs = [...ev.target.files]; if (!alvo || !arqs.length) return;
    let ok = 0; const falhas = [];
    for (const f of arqs) {
      let nome = alvo.substituir || nomeDoc(f.name);
      if (/\.json$/i.test(nome)) nome = nome.replace(/\.json$/i, '.json');
      else if (!/\.md$/i.test(nome)) nome = nome.replace(/\.[^.]*$/, '') + '.md';
      const texto = await f.text();
      if (nome.endsWith('.json')) { try { JSON.parse(texto); } catch (e) { falhas.push(f.name + ' (JSON inválido)'); continue; } }
      try { await api('docs', { produto: alvo.produto, nome, texto }); ok++; }
      catch (e) { if (e.message === 'sessão expirada') return; falhas.push(f.name + ' (' + e.message + ')'); }
    }
    if (ok) aviso(`${ok} ${ok === 1 ? 'documento guardado' : 'documentos guardados'} em ${alvo.produto}.`);
    if (falhas.length) setTimeout(() => aviso('Não subiu: ' + falhas.join(', ')), ok ? 3300 : 0);
    if (alvo.substituir) { document.querySelectorAll(`.janela[data-doc="${CSS.escape(alvo.produto + '/' + alvo.substituir)}"]`).forEach(j => j.remove()); lerDocSistema(alvo.produto, alvo.substituir); }
    desenharDocs();
  });
  async function lerDocSistema(produto, nome) {
    const chaveDoc = produto + '/' + nome, ehJson = /\.json$/.test(nome);
    const { j, existia, corpo } = janela({ titulo: nome, chave: 'doc:' + chaveDoc, largura: 760, altura: 620 });
    if (existia) return;
    j.dataset.doc = chaveDoc;
    corpo.innerHTML = `<div class="md-barra"><span class="caminho">sistema / ${esc(chaveDoc)}</span>
      <button class="botao claro" type="button" data-apagar>apagar</button><button class="botao claro" type="button" data-trocar>substituir…</button><button class="botao" type="button" data-baixar>baixar ${ehJson ? '.json' : '.md'}</button></div>
      <article class="md"><p class="lista-vazia">Abrindo…</p></article>`;
    let texto = '';
    try {
      const r = await fetch(API + 'docs/' + encodeURIComponent(produto) + '/' + encodeURIComponent(nome), { cache: 'no-store', credentials: 'same-origin' });
      if (r.status === 401) { pedirSenha('A sessão expirou. Entre de novo.'); return; }
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).erro || 'erro ' + r.status);
      texto = await r.text();
      if (ehJson) { let bonito = texto; try { bonito = JSON.stringify(JSON.parse(texto), null, 2); } catch (e) {} corpo.querySelector('.md').innerHTML = `<pre class="json"><code>${esc(bonito)}</code></pre>`; }
      else corpo.querySelector('.md').innerHTML = markdown(texto);
    } catch (e) { corpo.querySelector('.md').innerHTML = `<p class="lista-vazia">Não foi possível abrir: ${esc(e.message)}</p>`; }
    corpo.querySelector('[data-baixar]').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([texto], { type: ehJson ? 'application/json' : 'text/markdown' })); a.download = nome;
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    corpo.querySelector('[data-trocar]').onclick = () => subirDoc(produto, nome);
    const ap = corpo.querySelector('[data-apagar]');
    ap.onclick = async () => {
      if (!ap.dataset.armado) { ap.dataset.armado = 1; ap.textContent = 'confirmar apagar'; return; }
      try { await api('docs/apagar', { produto, nome }); j.remove(); aviso(`“${nome}” apagado.`); desenharDocs(); } catch (e) { if (e.message !== 'sessão expirada') aviso('Não apagou: ' + e.message); }
    };
  }
  async function lerDoc(caminho) {
    const { existia, corpo } = janela({ titulo: caminho.split('/').pop(), chave: 'md:' + caminho, largura: 760, altura: 620 });
    if (existia) return;
    const enc = caminho.split('/').map(encodeURIComponent).join('/');
    const cru = `https://raw.githubusercontent.com/${REPO}/main/${enc}`, github = `https://github.com/${REPO}/blob/main/${enc}`;
    corpo.innerHTML = `<div class="md-barra"><span class="caminho">${esc(caminho)}</span>
      <a class="botao claro" href="${esc(github)}" target="_blank" rel="noopener">GitHub ↗</a><button class="botao" type="button" data-baixar>baixar ${ehJson ? '.json' : '.md'}</button></div>
      <article class="md"><p class="lista-vazia">Abrindo…</p></article>`;
    let texto = '';
    try {
      const r = await fetch(cru, { cache: 'no-store', credentials: 'omit' });
      if (!r.ok) throw new Error('erro ' + r.status);
      texto = await r.text();
      if (ehJson) { let bonito = texto; try { bonito = JSON.stringify(JSON.parse(texto), null, 2); } catch (e) {} corpo.querySelector('.md').innerHTML = `<pre class="json"><code>${esc(bonito)}</code></pre>`; }
      else corpo.querySelector('.md').innerHTML = markdown(texto);
    } catch (e) { corpo.querySelector('.md').innerHTML = `<p class="lista-vazia">Não foi possível abrir: ${esc(e.message)}</p>`; }
    corpo.querySelector('[data-baixar]').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([texto], { type: ehJson ? 'application/json' : 'text/markdown' })); a.download = caminho.split('/').pop();
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
  }
  // markdown simples e seguro: tudo é escapado antes de virar HTML
  function markdown(src) {
    const linhaMd = t => esc(t)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, u) => /^(https?:\/\/|\/|#)/.test(u.replace(/&amp;/g, '&')) ? `<a href="${u}" target="_blank" rel="noopener">${txt}</a>` : txt);
    const linhas = src.replace(/\r/g, '').split('\n');
    let out = '', i = 0;
    if (linhas[0] === '---') { const fim = linhas.indexOf('---', 1); if (fim > 0) { out += `<div class="frontmatter">${esc(linhas.slice(1, fim).join('\n'))}</div>`; i = fim + 1; } }
    while (i < linhas.length) {
      const l = linhas[i];
      if (/^```/.test(l)) { const bloco = []; i++; while (i < linhas.length && !/^```/.test(linhas[i])) bloco.push(linhas[i++]); i++; out += `<pre><code>${esc(bloco.join('\n'))}</code></pre>`; continue; }
      const h = l.match(/^(#{1,6})\s+(.*)/);
      if (h) { const n = Math.min(h[1].length, 4); out += `<h${n}>${linhaMd(h[2])}</h${n}>`; i++; continue; }
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) { out += '<hr>'; i++; continue; }
      if (/^\|/.test(l) && /^\|?\s*:?-{2,}/.test(linhas[i + 1] || '')) {
        const cel = x => x.replace(/^\||\|$/g, '').split('|').map(c => c.trim());
        out += '<table><thead><tr>' + cel(l).map(c => `<th>${linhaMd(c)}</th>`).join('') + '</tr></thead><tbody>'; i += 2;
        while (i < linhas.length && /^\|/.test(linhas[i])) out += '<tr>' + cel(linhas[i++]).map(c => `<td>${linhaMd(c)}</td>`).join('') + '</tr>';
        out += '</tbody></table>'; continue;
      }
      if (/^\s*([-*+]|\d+\.)\s+/.test(l)) {
        const ord = /^\s*\d+\./.test(l); out += ord ? '<ol>' : '<ul>';
        while (i < linhas.length && /^\s*([-*+]|\d+\.)\s+/.test(linhas[i])) out += `<li>${linhaMd(linhas[i++].replace(/^\s*([-*+]|\d+\.)\s+/, ''))}</li>`;
        out += ord ? '</ol>' : '</ul>'; continue;
      }
      if (/^>\s?/.test(l)) { const q = []; while (i < linhas.length && /^>\s?/.test(linhas[i])) q.push(linhas[i++].replace(/^>\s?/, '')); out += `<blockquote>${linhaMd(q.join(' '))}</blockquote>`; continue; }
      if (!l.trim()) { i++; continue; }
      const p = []; while (i < linhas.length && linhas[i].trim() && !/^(#{1,6}\s|```|\||>|\s*([-*+]|\d+\.)\s)/.test(linhas[i])) p.push(linhas[i++]);
      if (!p.length) p.push(linhas[i++]);
      out += `<p>${linhaMd(p.join(' '))}</p>`;
    }
    return out;
  }
  $('#fagulha').addEventListener('click', janelaDocs);

  // ---------- menu de contexto ----------
  function menu(x, y, itens) {
    const m = $('#menu');
    m.innerHTML = '';
    for (const it of itens) {
      const li = document.createElement('li');
      if (it === '-') { li.className = 'sep'; m.appendChild(li); continue; }
      if (it.cores) {
        li.className = 'cores-menu';
        I.PALETA.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.style.background = I.CORES[c]; b.title = c; b.onclick = () => { it.cores(c); fecharMenu(); }; li.appendChild(b); });
      } else { li.textContent = it.t; li.tabIndex = -1; li.setAttribute('role', 'menuitem'); li.onclick = () => { fecharMenu(); it.f(); }; }
      m.appendChild(li);
    }
    m.hidden = false;
    const r = m.getBoundingClientRect();
    m.style.left = Math.min(x, innerWidth - r.width - 6) + 'px';
    m.style.top = Math.min(y, innerHeight - r.height - 6) + 'px';
  }
  function fecharMenu() { $('#menu').hidden = true; }
  document.addEventListener('pointerdown', ev => { if (!ev.target.closest('#menu')) fecharMenu(); if (!ev.target.closest('.busca')) $('#busca-res').hidden = true; });

  document.addEventListener('contextmenu', ev => {
    if ($('#os').hidden || ev.target.closest('input,textarea')) return;
    const app = ev.target.closest('[data-app]');
    const it = ev.target.closest('.item,.linha');
    const naMesa = ev.target.id === 'mesa';
    if (!app && !it && !naMesa) return;
    ev.preventDefault();
    if (app) {
      const a = E.apps[app.dataset.app];
      return menu(ev.clientX, ev.clientY, [
        { t: 'Abrir', f: () => window.open(a.url, '_blank', 'noopener') },
        { t: 'Editar ícone…', f: () => gerador(a) },
        '-', { t: 'Remover do dock', f: () => { delete E.apps[a.id]; apagar('apps', a.id); desenharDock(); } },
      ]);
    }
    if (it) {
      const i = E.itens[it.dataset.id]; selecionar(i.id);
      const doCSV = i.origem === 'csv';
      const ops = [{ t: 'Abrir', f: () => abrirItem(i.id) }];
      if (i.tipo !== 'pasta' && i.link) ops.push({ t: 'Abrir link ↗', f: () => window.open(i.link, '_blank', 'noopener') });
      if (i.pai) ops.push({ t: 'Pôr na mesa', f: () => { i.pai = null; delete i.x; delete i.y; salvar('itens', i); desenharMesa(); } });
      if (!doCSV) ops.push({ t: 'Renomear…', f: () => formulario('Renomear', [{ nome: 'nome', rotulo: 'nome', valor: i.nome }], 'salvar', v => { if (!v.nome) return false; i.nome = v.nome; salvar('itens', i); desenharMesa(); }) });
      if (i.tipo === 'pasta') ops.push('-', { cores: c => { i.cor = c; salvar('itens', i); desenharMesa(); } });
      if (!doCSV) ops.push('-', { t: 'Apagar', f: () => {
        if (i.tipo === 'pasta' && filhos(i.id).length) { aviso('Esvazie a pasta antes de apagar.'); return; }
        delete E.itens[i.id]; apagar('itens', i.id); desenharMesa();
      } });
      return menu(ev.clientX, ev.clientY, ops);
    }
    const m = $('#mesa').getBoundingClientRect();
    const px = (ev.clientX - m.left - 46) / m.width, py = (ev.clientY - m.top - 40) / m.height;
    menu(ev.clientX, ev.clientY, [
      { t: 'Nova pasta', f: () => formulario('Nova pasta', [{ nome: 'nome', rotulo: 'nome da pasta', valor: 'nova pasta' }], 'criar', v => {
        if (!v.nome) return false;
        const p = { id: novoId('pasta'), tipo: 'pasta', nome: v.nome, pai: null, x: px, y: py, cor: 'azul-tinta', folhas: 'rosa' };
        E.itens[p.id] = p; salvar('itens', p); desenharMesa();
      }) },
      { t: 'Novo link…', f: () => formulario('Novo link', [{ nome: 'nome', rotulo: 'nome' }, { nome: 'link', rotulo: 'endereço (https://… ou /pagina/)' }], 'criar', v => {
        if (!/^(https?:\/\/[^\s"'<>]+|\/(?!\/)[^\s"'<>]*)$/i.test(v.link)) { aviso('O endereço começa com / ou https://'); return false; }
        const a = { id: novoId('arq'), tipo: 'arquivo', ext: 'link', nome: v.nome, link: v.link, pai: null, x: px, y: py };
        E.itens[a.id] = a; salvar('itens', a); desenharMesa();
      }) },
      '-',
      { t: 'Fundo por link…', f: fundoPorLink },
      { t: 'Subir imagem de fundo…', f: () => $('#subir-fundo').click() },
      { t: 'Fundo padrão', f: () => trocarFundo({ tipo: 'padrao' }) },
      '-',
      { t: 'Arrumar ícones', f: () => { filhos(null).forEach(i => { delete i.x; delete i.y; }); desenharMesa(); } },
    ]);
  });

  // ---------- busca ----------
  const sem = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  let achados = [], cursor = 0;
  function buscar() {
    const q = sem($('#busca').value.trim()), res = $('#busca-res');
    if (!q) { res.hidden = true; return; }
    achados = visiveis().filter(i => [i.nome, i.codigo, i.categoria, i.subtitulo, i.descricao].some(c => sem(c).includes(q)))
      .sort((a, b) => (sem(a.nome).startsWith(q) ? 0 : 1) - (sem(b.nome).startsWith(q) ? 0 : 1) || coll.compare(a.nome, b.nome)).slice(0, 30);
    cursor = 0;
    res.innerHTML = achados.length ? achados.map((i, k) => `<li data-k="${k}" aria-selected="${k === 0}">${desenhoDe(i)}<span>${esc(i.nome)}<small>${esc(tipoDe(i))} · ${esc(caminho(i))}</small></span></li>`).join('')
      : '<li class="vazio">Nada encontrado.</li>';
    res.hidden = false;
  }
  function escolher(k) {
    const i = achados[k]; if (!i) return;
    $('#busca-res').hidden = true; $('#busca').blur();
    if (i.pai && E.itens[i.pai]) janelaPasta(E.itens[i.pai]);
    selecionar(i.id); abrirItem(i.id);
  }
  $('#busca').addEventListener('input', buscar);
  $('#busca').addEventListener('focus', buscar);
  $('#busca').addEventListener('keydown', ev => {
    const lis = [...$('#busca-res').querySelectorAll('li[data-k]')];
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault(); if (!lis.length) return;
      cursor = (cursor + (ev.key === 'ArrowDown' ? 1 : -1) + lis.length) % lis.length;
      lis.forEach((l, k) => l.setAttribute('aria-selected', k === cursor)); lis[cursor].scrollIntoView({ block: 'nearest' });
    } else if (ev.key === 'Enter') { ev.preventDefault(); escolher(cursor); }
    else if (ev.key === 'Escape') { $('#busca').value = ''; $('#busca-res').hidden = true; }
  });
  $('#busca-res').addEventListener('click', ev => { const li = ev.target.closest('li[data-k]'); if (li) escolher(+li.dataset.k); });

  // ---------- teclado ----------
  document.addEventListener('keydown', ev => {
    if ($('#os').hidden) return;
    if (ev.key === 'Escape') { if (!$('#menu').hidden) return fecharMenu(); const js = [...document.querySelectorAll('.janela')].sort((a, b) => b.style.zIndex - a.style.zIndex); if (js[0] && !ev.target.closest('input')) js[0].remove(); }
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); $('#busca').focus(); }
    if (ev.key === 'Enter' && E.sel && !ev.target.closest('input,button,a,textarea')) abrirItem(E.sel);
  });

  // ---------- aviso ----------
  let avisoT;
  function aviso(t) { const a = $('#aviso'); a.textContent = t; a.hidden = false; clearTimeout(avisoT); avisoT = setTimeout(() => a.hidden = true, 3200); }

  // ---------- início: tenta a sessão que já existe ----------
  (async () => {
    try { await abrir(); } catch (e) { if (e.message !== 'sessão expirada') pedirSenha(e.message === 'Failed to fetch' ? 'Sem conexão com o servidor.' : ''); }
  })();
})();
