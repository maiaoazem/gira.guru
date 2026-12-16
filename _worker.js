// Roteia subdomínios para pastas do site.
// contexto.gira.guru  ->  /contexto/
// Qualquer outro endereço (gira.guru) segue igual: entrega os arquivos do repositório.
const SUBDOMINIOS = {
  'contexto.gira.guru': '/contexto',
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/lab/outlines/' && !SUBDOMINIOS[url.hostname]) return outlines(request, env, url);
    if (url.pathname === '/api/link' && !SUBDOMINIOS[url.hostname]) return lerLink(request, url);
    if (url.pathname === '/api/imagem' && !SUBDOMINIOS[url.hostname]) return imagemExterna(request, url);
    if (url.pathname.startsWith('/api/slides/') && !SUBDOMINIOS[url.hostname]) return apiSlides(request, env, url);
    if (url.pathname.startsWith('/api/roteiros/') && !SUBDOMINIOS[url.hostname]) return apiRoteiros(request, env, url);
    if (url.pathname.startsWith('/api/os/') && !SUBDOMINIOS[url.hostname]) return apiOS(request, env, url);
    if ((url.pathname === '/OS' || url.pathname === '/OS/' || url.pathname === '/os') && !SUBDOMINIOS[url.hostname]) return Response.redirect(url.origin + '/os/' + url.search, 301);
    const pasta = SUBDOMINIOS[url.hostname];
    if (!pasta) return env.ASSETS.fetch(request);

    if (!url.pathname.startsWith(pasta + '/')) {
      const dentro = new URL(url);
      dentro.pathname = pasta + url.pathname;
      const resp = await env.ASSETS.fetch(new Request(dentro, request));
      if (resp.status !== 404) return resp;
    }
    // arquivos da raiz (favicon etc.) continuam disponíveis no subdomínio
    return env.ASSETS.fetch(request);
  },
};

// Outlines: prévia de link (WhatsApp, LinkedIn etc.) por filme.
// O link de um filme é /lab/outlines/?filme=CODIGO. O servidor lê o índice
// e troca título, descrição e imagem da prévia pelos do filme.
const OUTLINES_INDICE = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vR7xAMwCNcFR8ih2nDzPaJPSjN0h96rzF5_EgGqLT1IeCcfA1CRHpY9iHUf1sl7gxTa6r32bEIOoYp3/pub?gid=1342308574&single=true&output=csv';
const OUTLINES_IMAGENS = 'https://gira.guru/lab/repo/images/';

async function outlines(request, env, url) {
  const resp = await env.ASSETS.fetch(request);
  const codigo = (url.searchParams.get('filme') || '').trim().toLowerCase();
  if (!codigo || !resp.ok || !(resp.headers.get('content-type') || '').includes('text/html')) return resp;
  let filme = null;
  try { filme = acharFilme(await lerTexto(OUTLINES_INDICE), codigo); } catch (e) {}
  if (!filme) {
    try { filme = acharFilme(await (await env.ASSETS.fetch(new Request(new URL('/lab/outlines/filmes.csv', url)))).text(), codigo); } catch (e) {}
  }
  if (!filme || !filme.titulo) return resp;
  const meta = {
    'og:title': filme.titulo,
    'og:description': filme.descricao,
    'og:url': `https://gira.guru/lab/outlines/?filme=${encodeURIComponent(filme.codigo)}`,
    'description': filme.descricao,
  };
  if (filme.imagem) meta['og:image'] = /^https?:\/\//i.test(filme.imagem) ? filme.imagem : OUTLINES_IMAGENS + filme.imagem.replace(/^\/+/, '');
  const troca = el => {
    const k = el.getAttribute('property') || el.getAttribute('name');
    if (k in meta) el.setAttribute('content', meta[k]);
  };
  return new HTMLRewriter()
    .on('title', { element(el) { el.setInnerContent(`${filme.titulo} · Outlines · Maia Oazem`); } })
    .on('meta', { element: troca })
    .transform(resp);
}

async function lerTexto(u) {
  const r = await fetch(u, { cf: { cacheTtl: 300, cacheEverything: true } });
  if (!r.ok) throw new Error(String(r.status));
  return r.text();
}

function acharFilme(txt, codigo) {
  const linhas = lerCSV(txt);
  const cab = (linhas.shift() || []).map(c => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase());
  const col = (...nomes) => nomes.map(n => cab.indexOf(n)).find(i => i >= 0);
  const iC = col('movie-code', 'movie code', 'codigo'), iT = col('filme', 'titulo'), iL = col('logline'), iS = col('sinopse'), iI = col('image', 'imagem');
  if (iC == null) return null;
  const l = linhas.find(r => (r[iC] || '').trim().toLowerCase() === codigo);
  if (!l) return null;
  let descricao = ((iL != null && l[iL]) || (iS != null && l[iS]) || '').trim();
  if (descricao.length > 300) descricao = descricao.slice(0, 297).replace(/\s+\S*$/, '') + '…';
  return { codigo: l[iC].trim(), titulo: ((iT != null && l[iT]) || '').trim(), descricao, imagem: ((iI != null && l[iI]) || '').trim() };
}

function lerCSV(txt) {
  const linhas = []; let linha = [], campo = '', aspas = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (aspas) {
      if (c === '"') { if (txt[i + 1] === '"') { campo += '"'; i++; } else aspas = false; }
      else campo += c;
    } else if (c === '"') aspas = true;
    else if (c === ',') { linha.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && txt[i + 1] === '\n') i++;
      linha.push(campo); linhas.push(linha); linha = []; campo = '';
    } else campo += c;
  }
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  return linhas;
}

// Leitura de link para o editor do blog (/blog/editor-futuro/).
// GET /api/link?url=https://...  ->  { url, titulo, short, imagem, site }
// Só lê a página pública e devolve título, resumo e imagem. Não guarda nada.
const LINK_ORIGENS = ['https://gira.guru', 'https://www.gira.guru'];

async function lerLink(request, url) {
  const origem = request.headers.get('Origin') || '';
  const cors = { 'Access-Control-Allow-Origin': LINK_ORIGENS.includes(origem) ? origem : 'https://gira.guru', 'Vary': 'Origin' };
  const json = (dados, status = 200, extra = {}) => new Response(JSON.stringify(dados), {
    status, headers: { 'content-type': 'application/json; charset=utf-8', ...cors, ...extra },
  });
  if (request.method === 'OPTIONS') return new Response(null, { headers: { ...cors, 'Access-Control-Allow-Methods': 'GET' } });
  if (request.method !== 'GET') return json({ erro: 'só GET' }, 405);
  if (origem && !LINK_ORIGENS.includes(origem)) return json({ erro: 'origem não permitida' }, 403);

  let alvo;
  try { alvo = new URL(url.searchParams.get('url') || ''); } catch (e) { return json({ erro: 'link inválido' }, 400); }
  if (!/^https?:$/.test(alvo.protocol)) return json({ erro: 'só http e https' }, 400);
  const host = alvo.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal') || /^\[?[0-9a-f:.]+\]?$/.test(host)) return json({ erro: 'endereço não permitido' }, 400);

  const cache = caches.default;
  const chave = new Request('https://gira.guru/api/link?url=' + encodeURIComponent(alvo.href));
  const guardado = await cache.match(chave);
  if (guardado) { const r = new Response(guardado.body, guardado); for (const [k, v] of Object.entries(cors)) r.headers.set(k, v); return r; }

  let resp;
  try {
    resp = await fetch(alvo.href, {
      redirect: 'follow',
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; gira.guru link preview)', 'accept': 'text/html,application/xhtml+xml' },
      signal: AbortSignal.timeout(8000),
    });
  } catch (e) { return json({ erro: 'não foi possível abrir o link' }, 502); }
  if (!resp.ok) return json({ erro: 'o link respondeu ' + resp.status }, 502);
  const tipo = resp.headers.get('content-type') || '';
  const final = resp.url || alvo.href;
  if (!tipo.includes('html')) {
    const ext = (final.split('?')[0].split('.').pop() || '').toLowerCase();
    return json({ url: final, titulo: '', short: '', imagem: /^(jpe?g|png|webp|gif|avif)$/.test(ext) ? final : '', site: new URL(final).hostname, tipo });
  }

  const m = {}; let tituloTag = '', noTitulo = false;
  const pega = el => {
    const k = (el.getAttribute('property') || el.getAttribute('name') || '').toLowerCase();
    const v = el.getAttribute('content');
    if (k && v && !(k in m)) m[k] = v.trim();
  };
  const leitura = new HTMLRewriter()
    .on('meta', { element: pega })
    .on('title', { element() { noTitulo = true; }, text(t) { if (noTitulo) tituloTag += t.text; if (t.lastInTextNode) noTitulo = false; } })
    .transform(new Response(resp.body, resp));
  // lê só o começo da página (onde ficam as metas)
  const leitor = leitura.body.getReader(); let lidos = 0;
  while (lidos < 400000) { const { done, value } = await leitor.read(); if (done) break; lidos += value.length; if (m['og:title'] && m['og:image'] && lidos > 60000) break; }
  try { leitor.cancel(); } catch (e) {}

  const ent = s => (s || '').replace(/&(amp|quot|#39|apos|lt|gt);/g, (x, k) => ({ amp: '&', quot: '"', '#39': "'", apos: "'", lt: '<', gt: '>' }[k]));
  const limpa = s => ent(s).replace(/\s+/g, ' ').trim();
  const abs = s => { try { return s ? new URL(ent(s), final).href : ''; } catch (e) { return ''; } };
  let short = limpa(m['og:description'] || m['twitter:description'] || m['description']);
  if (short.length > 300) short = short.slice(0, 297).replace(/\s+\S*$/, '') + '…';
  const dados = {
    url: final,
    titulo: limpa(m['og:title'] || m['twitter:title'] || tituloTag),
    short,
    imagem: abs(m['og:image'] || m['og:image:url'] || m['og:image:secure_url'] || m['twitter:image'] || m['twitter:image:src']),
    site: limpa(m['og:site_name']) || new URL(final).hostname,
  };
  const r = json(dados, 200, { 'Cache-Control': 'public, max-age=86400' });
  try { await cache.put(chave, r.clone()); } catch (e) {}
  return r;
}

// Imagem externa pelo próprio domínio, para a exportação do criador de slides (/lab/slides/).
// GET /api/imagem?url=https://...  ->  os bytes da imagem, servidos de gira.guru.
// O PDF é desenhado num canvas, que só aceita imagens do mesmo domínio: sem isso, imagens
// de outros sites aparecem na tela e somem no PDF. Só serve imagens, só para páginas do
// próprio site (Referer), e não guarda nada além do cache do Cloudflare.
const IMAGEM_MAX = 25 * 1024 * 1024;

async function imagemExterna(request, url) {
  const texto = (msg, status) => new Response(msg, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  if (request.method !== 'GET' && request.method !== 'HEAD') return texto('só GET', 405);
  let deCasa = false;
  try { const h = new URL(request.headers.get('Referer') || '').hostname; deCasa = h === 'gira.guru' || h === 'www.gira.guru'; } catch (e) {}
  if (!deCasa) return texto('origem não permitida', 403);

  let alvo;
  try { alvo = new URL(url.searchParams.get('url') || ''); } catch (e) { return texto('link inválido', 400); }
  if (!/^https?:$/.test(alvo.protocol)) return texto('só http e https', 400);
  const host = alvo.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal') || /^\[?[0-9a-f:.]+\]?$/.test(host) || host === 'gira.guru' || host.endsWith('.gira.guru')) return texto('endereço não permitido', 400);

  const cache = caches.default;
  const chave = new Request('https://gira.guru/api/imagem?url=' + encodeURIComponent(alvo.href));
  const guardado = await cache.match(chave);
  if (guardado) return guardado;

  let resp;
  try {
    resp = await fetch(alvo.href, {
      redirect: 'follow',
      headers: {
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        'accept': 'image/avif,image/webp,image/png,image/gif,image/jpeg,image/*;q=0.8',
        'referer': alvo.origin + '/',
      },
      signal: AbortSignal.timeout(15000),
    });
  } catch (e) { return texto('não foi possível abrir a imagem', 502); }
  if (!resp.ok) return texto('a imagem respondeu ' + resp.status, 502);
  const tipo = (resp.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!tipo.startsWith('image/') || tipo.includes('svg')) return texto('não é uma imagem', 415);
  if (+(resp.headers.get('content-length') || 0) > IMAGEM_MAX) return texto('imagem grande demais', 413);
  const corpo = await resp.arrayBuffer();
  if (corpo.byteLength > IMAGEM_MAX) return texto('imagem grande demais', 413);

  const r = new Response(corpo, { headers: {
    'content-type': tipo,
    'cache-control': 'public, max-age=604800',
    'access-control-allow-origin': '*',
    'x-content-type-options': 'nosniff',
  } });
  try { await cache.put(chave, r.clone()); } catch (e) {}
  return r;
}

// Banco do criador de slides (/lab/slides/) no Cloudflare D1 (binding DB, banco gira-dados).
// Cada coisa é guardada como um documento JSON (coluna dados), igual ao formato gira-slides do criador.
// Ler e gravar pede a chave de edição (segredo EDITOR_CHAVE do Worker, nunca no repositório).
// Abertos a todos: a lista de narrativas publicadas e cada narrativa publicada.
//   GET  /api/slides/ping                    -> confere a chave
//   GET  /api/slides/estado                  -> tudo (biblioteca gira-slides)
//   POST /api/slides/sync     {upsert, remove} -> grava só o que mudou
//   POST /api/slides/publicar {id, slug}     -> publica (slug) ou despublica (slug vazio) uma narrativa
//   GET  /api/slides/publicadas              -> lista das publicadas
//   GET  /api/slides/p/<slug>                -> a narrativa publicada, com seus slides, coleções e temas
const SLIDES_TABELAS = { slides: 'slides_slides', collections: 'slides_colecoes', narratives: 'slides_narrativas', themes: 'slides_temas' };
let slidesSchemaPronto = false;

async function slidesSchema(db) {
  if (slidesSchemaPronto) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS slides_slides (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS slides_colecoes (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS slides_narrativas (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL, slug TEXT UNIQUE)'),
    db.prepare('CREATE TABLE IF NOT EXISTS slides_temas (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
  ]);
  slidesSchemaPronto = true;
}

function slidesJson(dados, status = 200, extra = {}) {
  return new Response(JSON.stringify(dados), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });
}

async function slidesChaveOk(request, env) {
  const esperada = env.EDITOR_CHAVE || '';
  const dada = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!esperada || !dada) return false;
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(esperada)), crypto.subtle.digest('SHA-256', enc.encode(dada))]);
  return crypto.subtle.timingSafeEqual(a, b);
}

const slidesSlugOk = s => /^[a-z0-9][a-z0-9-]{0,79}$/.test(s);
const slidesIdOk = s => typeof s === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(s);

async function apiSlides(request, env, url) {
  if (!env.DB) return slidesJson({ erro: 'banco não ligado ao Worker' }, 503);
  const rota = url.pathname.slice('/api/slides/'.length).replace(/\/+$/, '');
  try {
    await slidesSchema(env.DB);

    // ---- abertos a todos ----
    if (request.method === 'GET' && rota === 'publicadas') {
      const { results } = await env.DB.prepare('SELECT slug, dados FROM slides_narrativas WHERE slug IS NOT NULL ORDER BY atualizado DESC').all();
      const narratives = results.map(r => { const n = JSON.parse(r.dados); return { title: n.title, slug: r.slug, url: '/api/slides/p/' + r.slug, description: n.description || '' }; });
      return slidesJson({ schema: 'gira-slides-publicadas', version: 1, narratives }, 200, { 'cache-control': 'public, max-age=30' });
    }
    if (request.method === 'GET' && rota.startsWith('p/')) {
      const slug = decodeURIComponent(rota.slice(2));
      if (!slidesSlugOk(slug)) return slidesJson({ erro: 'nome inválido' }, 400);
      const linha = await env.DB.prepare('SELECT dados FROM slides_narrativas WHERE slug = ?').bind(slug).first();
      if (!linha) return slidesJson({ erro: 'não encontrada' }, 404);
      return slidesJson(await slidesPacote(env.DB, JSON.parse(linha.dados)), 200, { 'cache-control': 'public, max-age=30' });
    }

    // ---- só com a chave ----
    if (!env.EDITOR_CHAVE) return slidesJson({ erro: 'chave de edição não configurada no Worker' }, 503);
    if (!(await slidesChaveOk(request, env))) return slidesJson({ erro: 'chave inválida' }, 401);

    if (request.method === 'GET' && rota === 'ping') return slidesJson({ ok: true });

    if (request.method === 'GET' && rota === 'estado') {
      const out = { schema: 'gira-slides', version: 1, kind: 'library', themes: {}, slides: {}, collections: {}, narratives: {} };
      for (const [tipo, tabela] of Object.entries(SLIDES_TABELAS)) {
        const { results } = await env.DB.prepare(`SELECT id, dados FROM ${tabela}`).all();
        for (const r of results) out[tipo][r.id] = JSON.parse(r.dados);
      }
      return slidesJson(out);
    }

    if (request.method === 'POST' && rota === 'sync') {
      const corpo = await request.json();
      const agora = new Date().toISOString();
      const ops = [];
      for (const [tipo, tabela] of Object.entries(SLIDES_TABELAS)) {
        for (const [id, dados] of Object.entries((corpo.upsert || {})[tipo] || {})) {
          if (!slidesIdOk(id) || !dados || typeof dados !== 'object') continue;
          const texto = JSON.stringify({ ...dados, id });
          if (tipo === 'narratives') ops.push(env.DB.prepare('INSERT INTO slides_narrativas (id, dados, atualizado) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET dados = excluded.dados, atualizado = excluded.atualizado').bind(id, texto, agora));
          else ops.push(env.DB.prepare(`INSERT INTO ${tabela} (id, dados, atualizado) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET dados = excluded.dados, atualizado = excluded.atualizado`).bind(id, texto, agora));
        }
        for (const id of (corpo.remove || {})[tipo] || []) if (slidesIdOk(id)) ops.push(env.DB.prepare(`DELETE FROM ${tabela} WHERE id = ?`).bind(id));
      }
      for (let i = 0; i < ops.length; i += 50) await env.DB.batch(ops.slice(i, i + 50));
      return slidesJson({ ok: true, gravados: ops.length, em: agora });
    }

    if (request.method === 'POST' && rota === 'publicar') {
      const { id, slug } = await request.json();
      if (!slidesIdOk(id)) return slidesJson({ erro: 'narrativa inválida' }, 400);
      const linha = await env.DB.prepare('SELECT dados FROM slides_narrativas WHERE id = ?').bind(id).first();
      if (!linha) return slidesJson({ erro: 'narrativa ainda não está no banco' }, 404);
      const n = JSON.parse(linha.dados);
      if (!slug) { n.slug = null; await env.DB.prepare('UPDATE slides_narrativas SET slug = NULL, dados = ? WHERE id = ?').bind(JSON.stringify(n), id).run(); return slidesJson({ ok: true, slug: null }); }
      if (!slidesSlugOk(slug)) return slidesJson({ erro: 'use só letras minúsculas, números e hífens' }, 400);
      const dono = await env.DB.prepare('SELECT id FROM slides_narrativas WHERE slug = ?').bind(slug).first();
      if (dono && dono.id !== id) return slidesJson({ erro: 'esse nome já é de outra narrativa' }, 409);
      n.slug = slug;
      await env.DB.prepare('UPDATE slides_narrativas SET slug = ?, dados = ? WHERE id = ?').bind(slug, JSON.stringify(n), id).run();
      return slidesJson({ ok: true, slug });
    }

    return slidesJson({ erro: 'rota desconhecida' }, 404);
  } catch (e) {
    return slidesJson({ erro: 'falha no banco: ' + (e && e.message || e) }, 500);
  }
}

// junta numa narrativa publicada tudo o que ela usa
async function slidesPacote(db, n) {
  const pegar = async (tabela, ids) => {
    const out = {}; const lista = [...new Set(ids)].filter(slidesIdOk);
    for (let i = 0; i < lista.length; i += 90) {
      const parte = lista.slice(i, i + 90);
      const { results } = await db.prepare(`SELECT id, dados FROM ${tabela} WHERE id IN (${parte.map(() => '?').join(',')})`).bind(...parte).all();
      for (const r of results) out[r.id] = JSON.parse(r.dados);
    }
    return out;
  };
  const blocos = n.blocks || [];
  const collections = await pegar('slides_colecoes', blocos.filter(b => b.type === 'collection').map(b => b.ref));
  const ids = [];
  for (const b of blocos) {
    if (b.type === 'slide') ids.push(b.ref);
    else { const c = collections[b.ref]; if (c) ids.push(...(Array.isArray(b.items) ? c.items.filter(x => b.items.includes(x)) : c.items)); }
  }
  const slides = await pegar('slides_slides', ids);
  const temasUsados = [n.theme, ...Object.values(slides).map(s => s.theme)].filter(Boolean);
  const themes = await pegar('slides_temas', temasUsados);
  return { schema: 'gira-slides', version: 1, kind: 'narrative', themes, slides, collections, narratives: { [n.id]: n } };
}

// Banco do editor de roteiro (/lab/roteiros/) no mesmo D1 (gira-dados), com a mesma chave de edição.
// Cada roteiro e cada versão é guardado como um documento JSON (coluna dados), no formato do editor.
// Tudo pede a chave:
//   GET  /api/roteiros/ping                     -> confere a chave
//   GET  /api/roteiros/estado                   -> { scripts: {id: roteiro}, versions: {id: versão} }
//   POST /api/roteiros/sync  {upsert, remove}   -> grava só o que mudou (scripts, versions)
const ROTEIROS_TABELAS = { scripts: 'roteiros_roteiros', versions: 'roteiros_versoes' };
let roteirosSchemaPronto = false;

async function roteirosSchema(db) {
  if (roteirosSchemaPronto) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS roteiros_roteiros (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS roteiros_versoes (id TEXT PRIMARY KEY, roteiro TEXT, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
  ]);
  roteirosSchemaPronto = true;
}

async function apiRoteiros(request, env, url) {
  if (!env.DB) return slidesJson({ erro: 'banco não ligado ao Worker' }, 503);
  if (!env.EDITOR_CHAVE) return slidesJson({ erro: 'chave de edição não configurada no Worker' }, 503);
  if (!(await slidesChaveOk(request, env))) return slidesJson({ erro: 'chave inválida' }, 401);
  const rota = url.pathname.slice('/api/roteiros/'.length).replace(/\/+$/, '');
  try {
    await roteirosSchema(env.DB);

    if (request.method === 'GET' && rota === 'ping') return slidesJson({ ok: true });

    if (request.method === 'GET' && rota === 'estado') {
      const out = { schema: 'gira-roteiro-banco', version: 1, scripts: {}, versions: {} };
      for (const [tipo, tabela] of Object.entries(ROTEIROS_TABELAS)) {
        const { results } = await env.DB.prepare(`SELECT id, dados FROM ${tabela}`).all();
        for (const r of results) out[tipo][r.id] = JSON.parse(r.dados);
      }
      return slidesJson(out);
    }

    if (request.method === 'POST' && rota === 'sync') {
      const corpo = await request.json();
      const agora = new Date().toISOString();
      const ops = [];
      for (const [id, dados] of Object.entries((corpo.upsert || {}).scripts || {})) {
        if (!slidesIdOk(id) || !dados || typeof dados !== 'object' || !Array.isArray(dados.blocks)) continue;
        ops.push(env.DB.prepare('INSERT INTO roteiros_roteiros (id, dados, atualizado) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET dados = excluded.dados, atualizado = excluded.atualizado').bind(id, JSON.stringify({ ...dados, id }), agora));
      }
      for (const [id, dados] of Object.entries((corpo.upsert || {}).versions || {})) {
        if (!slidesIdOk(id) || !dados || typeof dados !== 'object' || !slidesIdOk(dados.sid || '')) continue;
        ops.push(env.DB.prepare('INSERT INTO roteiros_versoes (id, roteiro, dados, atualizado) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET roteiro = excluded.roteiro, dados = excluded.dados, atualizado = excluded.atualizado').bind(id, dados.sid, JSON.stringify({ ...dados, id }), agora));
      }
      for (const id of (corpo.remove || {}).scripts || []) if (slidesIdOk(id)) {
        ops.push(env.DB.prepare('DELETE FROM roteiros_roteiros WHERE id = ?').bind(id));
        ops.push(env.DB.prepare('DELETE FROM roteiros_versoes WHERE roteiro = ?').bind(id));
      }
      for (const id of (corpo.remove || {}).versions || []) if (slidesIdOk(id)) ops.push(env.DB.prepare('DELETE FROM roteiros_versoes WHERE id = ?').bind(id));
      for (let i = 0; i < ops.length; i += 50) await env.DB.batch(ops.slice(i, i + 50));
      return slidesJson({ ok: true, gravados: ops.length, em: agora });
    }

    return slidesJson({ erro: 'rota desconhecida' }, 404);
  } catch (e) {
    return slidesJson({ erro: 'falha no banco: ' + (e && e.message || e) }, 500);
  }
}

// gira OS (/os/, também /OS): área de trabalho da gira no mesmo D1 (gira-dados).
// Entrar pede a chave de edição (segredo EDITOR_CHAVE, a "senha do banco"). O servidor confere a chave
// e devolve só um cookie de sessão assinado (HttpOnly, Secure, SameSite=Strict, caminho /api/os):
// a chave nunca fica no navegador. A sessão vale 12 horas e some ao fechar o navegador.
// Trocar a EDITOR_CHAVE derruba todas as sessões abertas.
//   POST /api/os/entrar  {senha}            -> abre a sessão (cookie)
//   POST /api/os/sair                       -> fecha a sessão
//   GET  /api/os/sessao                     -> { ok, expira }
//   GET  /api/os/estado                     -> { itens, apps, fundo } (puxa o lab/itens.csv para a pasta 2026)
//   POST /api/os/itens  {upsert:[…], remove:[ids]}   -> arquivos e pastas
//   POST /api/os/apps   {upsert:[…], remove:[ids]}   -> apps do dock e seus ícones
//   POST /api/os/fundo  {tipo:'url', url} | {tipo:'upload', imagem:dataURL} | {tipo:'padrao'}
//   GET  /api/os/fundo/imagem               -> a imagem subida
//   GET  /api/os/docs/privados, /api/os/docs/privado?caminho=  -> .md do gira-docs (se houver GIRA_DOCS_TOKEN)
const OS_SESSAO_MS = 12 * 60 * 60 * 1000;
const OS_COOKIE = 'gira_os';
const OS_PASTA_CSV = 'pasta-2026';
const OS_CSV_REPO = 'https://raw.githubusercontent.com/maiaoazem/gira.guru/main/lab/itens.csv';
const OS_DOCS_PRIVADOS = 'maiaoazem/gira-docs';
const OS_FUNDO_MAX = 1900000; // limite de linha do D1 é 2 MB
let osSchemaPronto = false;

async function osSchema(db) {
  if (osSchemaPronto) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS os_itens (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS os_apps (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS os_config (chave TEXT PRIMARY KEY, valor TEXT NOT NULL, atualizado TEXT NOT NULL)'),
  ]);
  osSchemaPronto = true;
}

const osB64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const osDeB64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

async function osChaveSessao(env) {
  const raw = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('gira-os-sessao:' + env.EDITOR_CHAVE));
  return crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

async function osNovaSessao(env) {
  const expira = Date.now() + OS_SESSAO_MS;
  const nonce = osB64(crypto.getRandomValues(new Uint8Array(12)));
  const corpo = `${expira}.${nonce}`;
  const sig = await crypto.subtle.sign('HMAC', await osChaveSessao(env), new TextEncoder().encode(corpo));
  return { token: `${corpo}.${osB64(sig)}`, expira };
}

async function osSessao(request, env) {
  const cookie = request.headers.get('Cookie') || '';
  const m = cookie.match(new RegExp('(?:^|;\\s*)' + OS_COOKIE + '=([^;]+)'));
  if (!m) return null;
  const partes = m[1].split('.');
  if (partes.length !== 3) return null;
  const expira = Number(partes[0]);
  if (!Number.isFinite(expira) || expira < Date.now() || expira > Date.now() + OS_SESSAO_MS + 60000) return null;
  try {
    const ok = await crypto.subtle.verify('HMAC', await osChaveSessao(env), osDeB64(partes[2]), new TextEncoder().encode(`${partes[0]}.${partes[1]}`));
    return ok ? { expira } : null;
  } catch (e) { return null; }
}

const osCookie = (valor, apagar) => `${OS_COOKIE}=${valor}; Path=/api/os; HttpOnly; Secure; SameSite=Strict` + (apagar ? '; Max-Age=0' : '');

async function osSenhaOk(dada, env) {
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(env.EDITOR_CHAVE)), crypto.subtle.digest('SHA-256', enc.encode(dada))]);
  return crypto.subtle.timingSafeEqual(a, b);
}

function osUrlOk(u, aceitaCaminho) {
  if (typeof u !== 'string' || !u || u.length > 2000 || /[\s"'\\<>]/.test(u)) return false;
  if (aceitaCaminho && /^\/(?!\/)/.test(u)) return true;
  try { return /^https?:$/.test(new URL(u).protocol); } catch (e) { return false; }
}

// apps que já existem na gira: entram no dock na primeira vez
const OS_APPS_INICIAIS = [
  { id: 'app-slides', nome: 'Slides', url: '/lab/slides/', ordem: 1,
    icone: { fundo: 'tinta', cor: 'rosa', forma: 'quadrado', arranjo: 'empilhado', estilo: 'solido', transparencia: true } },
  { id: 'app-roteiros', nome: 'Roteiros', url: '/lab/roteiros/', ordem: 2,
    icone: { fundo: 'amarelo', cor: 'tinta', forma: 'quadrado+circulo', arranjo: 'par', estilo: 'contorno', transparencia: true } },
];

// lab/itens.csv -> arquivos da pasta 2026
async function osLerCSV(env, url) {
  let txt = '';
  try {
    const r = await env.ASSETS.fetch(new Request(new URL('/lab/itens.csv', url)));
    if (r.ok && !(r.headers.get('content-type') || '').includes('html')) txt = await r.text();
  } catch (e) {}
  if (!txt) { try { txt = await lerTexto(OS_CSV_REPO); } catch (e) { return null; } }
  if (txt.charCodeAt(0) === 0xfeff) txt = txt.slice(1);
  const sep = (txt.split('\n')[0].match(/;/g) || []).length > (txt.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  const linhas = lerCSV(sep === ',' ? txt : txt.replace(/;/g, ',')).filter(l => l.some(c => c.trim()));
  const cab = (linhas.shift() || []).map(c => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase());
  const col = n => cab.indexOf(n);
  const v = (l, n) => { const i = col(n); const x = i >= 0 ? (l[i] || '').trim() : ''; return x === '-' ? '' : x; };
  return linhas.filter(l => v(l, '#')).map(l => ({
    id: 'csv-' + v(l, '#').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').slice(0, 70),
    codigo: v(l, '#'), nome: v(l, 'titulo') || v(l, '#'), categoria: v(l, 'categoria'), fase: v(l, 'fase'),
    descricao: v(l, 'descricao'), subtitulo: v(l, 'subtitulo'), reconhecimentos: v(l, 'reconhecimentos'),
    link: osUrlOk(v(l, 'link'), true) ? v(l, 'link') : '',
    imagem: v(l, 'imagem') ? (/^https?:\/\//i.test(v(l, 'imagem')) ? v(l, 'imagem') : '/lab/images/' + v(l, 'imagem').replace(/^\/+/, '')) : '',
  }));
}

async function osSincronizarCSV(env, url, itens, agora) {
  const ops = [];
  if (!itens[OS_PASTA_CSV]) {
    itens[OS_PASTA_CSV] = { id: OS_PASTA_CSV, tipo: 'pasta', nome: '2026', pai: null, x: 0.06, y: 0.12, cor: 'tinta', folhas: 'verde', origem: 'csv' };
    ops.push(['os_itens', itens[OS_PASTA_CSV]]);
  }
  const linhas = await osLerCSV(env, url);
  if (!linhas) return ops;
  for (const l of linhas) {
    const antigo = itens[l.id];
    const meta = { tipo: 'arquivo', ext: 'link', origem: 'csv', ...l };
    if (!antigo) { itens[l.id] = { ...meta, pai: OS_PASTA_CSV }; ops.push(['os_itens', itens[l.id]]); continue; }
    const mudou = Object.keys(meta).some(k => (antigo[k] || '') !== (meta[k] || ''));
    if (mudou) { itens[l.id] = { ...antigo, ...meta }; ops.push(['os_itens', itens[l.id]]); }
  }
  return ops;
}

async function apiOS(request, env, url) {
  if (!env.DB) return slidesJson({ erro: 'banco não ligado ao Worker' }, 503);
  if (!env.EDITOR_CHAVE) return slidesJson({ erro: 'chave de edição não configurada no Worker' }, 503);
  const rota = url.pathname.slice('/api/os/'.length).replace(/\/+$/, '');
  // escrita só do próprio site (o cookie já é SameSite=Strict; isto é uma segunda trava)
  if (request.method === 'POST') {
    const origem = request.headers.get('Origin');
    if (origem && origem !== url.origin) return slidesJson({ erro: 'origem não permitida' }, 403);
    if (!(request.headers.get('content-type') || '').includes('application/json')) return slidesJson({ erro: 'envie JSON' }, 415);
  }
  try {
    if (request.method === 'POST' && rota === 'entrar') {
      const { senha } = await request.json().catch(() => ({}));
      if (typeof senha !== 'string' || !senha || senha.length > 500 || !(await osSenhaOk(senha, env))) {
        await new Promise(r => setTimeout(r, 900)); // freia tentativas em série
        return slidesJson({ erro: 'senha incorreta' }, 401);
      }
      const { token, expira } = await osNovaSessao(env);
      return slidesJson({ ok: true, expira }, 200, { 'set-cookie': osCookie(token) });
    }
    if (request.method === 'POST' && rota === 'sair') return slidesJson({ ok: true }, 200, { 'set-cookie': osCookie('', true) });

    const sessao = await osSessao(request, env);
    if (!sessao) return slidesJson({ erro: 'sessão expirada' }, 401, { 'set-cookie': osCookie('', true) });
    if (request.method === 'GET' && rota === 'sessao') return slidesJson({ ok: true, expira: sessao.expira });

    await osSchema(env.DB);
    const agora = new Date().toISOString();
    const gravar = ops => {
      const stmts = ops.map(([tabela, d]) => env.DB.prepare(`INSERT INTO ${tabela} (id, dados, atualizado) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET dados = excluded.dados, atualizado = excluded.atualizado`).bind(d.id, JSON.stringify(d), agora));
      return (async () => { for (let i = 0; i < stmts.length; i += 50) await env.DB.batch(stmts.slice(i, i + 50)); })();
    };

    if (request.method === 'GET' && rota === 'estado') {
      const itens = {}, apps = {};
      for (const r of (await env.DB.prepare('SELECT dados FROM os_itens').all()).results) { const d = JSON.parse(r.dados); itens[d.id] = d; }
      for (const r of (await env.DB.prepare('SELECT dados FROM os_apps').all()).results) { const d = JSON.parse(r.dados); apps[d.id] = d; }
      const ops = await osSincronizarCSV(env, url, itens, agora);
      const iniciados = await env.DB.prepare("SELECT valor FROM os_config WHERE chave = 'apps_iniciais'").first();
      if (!iniciados) {
        for (const a of OS_APPS_INICIAIS) if (!apps[a.id]) { apps[a.id] = a; ops.push(['os_apps', a]); }
        await env.DB.prepare("INSERT OR REPLACE INTO os_config (chave, valor, atualizado) VALUES ('apps_iniciais', '1', ?)").bind(agora).run();
      }
      if (ops.length) await gravar(ops);
      const f = await env.DB.prepare("SELECT valor FROM os_config WHERE chave = 'fundo'").first();
      return slidesJson({ schema: 'gira-os', version: 1, expira: sessao.expira, itens: Object.values(itens), apps: Object.values(apps), fundo: f ? JSON.parse(f.valor) : { tipo: 'padrao' } });
    }

    if (request.method === 'POST' && (rota === 'itens' || rota === 'apps')) {
      const tabela = rota === 'itens' ? 'os_itens' : 'os_apps';
      const corpo = await request.json();
      const ops = [];
      for (const d of Array.isArray(corpo.upsert) ? corpo.upsert : []) {
        if (!d || typeof d !== 'object' || !slidesIdOk(d.id) || JSON.stringify(d).length > 20000) continue;
        if (tabela === 'os_apps' && !osUrlOk(d.url, true)) continue;
        if (tabela === 'os_itens' && !['pasta', 'arquivo'].includes(d.tipo)) continue;
        if (tabela === 'os_itens' && d.link && !osUrlOk(d.link, true)) d.link = '';
        ops.push([tabela, d]);
      }
      await gravar(ops);
      const remove = (Array.isArray(corpo.remove) ? corpo.remove : []).filter(slidesIdOk);
      if (remove.length) await env.DB.batch(remove.map(id => env.DB.prepare(`DELETE FROM ${tabela} WHERE id = ?`).bind(id)));
      return slidesJson({ ok: true, gravados: ops.length, removidos: remove.length, em: agora });
    }

    if (request.method === 'POST' && rota === 'fundo') {
      const corpo = await request.json();
      let fundo;
      if (corpo.tipo === 'url') {
        if (!osUrlOk(corpo.url)) return slidesJson({ erro: 'link de imagem inválido' }, 400);
        fundo = { tipo: 'url', url: corpo.url };
      } else if (corpo.tipo === 'upload') {
        const img = corpo.imagem;
        if (typeof img !== 'string' || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(img)) return slidesJson({ erro: 'imagem inválida' }, 400);
        if (img.length > OS_FUNDO_MAX) return slidesJson({ erro: 'imagem grande demais' }, 413);
        await env.DB.prepare("INSERT OR REPLACE INTO os_config (chave, valor, atualizado) VALUES ('fundo_imagem', ?, ?)").bind(img, agora).run();
        fundo = { tipo: 'upload', url: '/api/os/fundo/imagem?v=' + Date.now() };
      } else fundo = { tipo: 'padrao' };
      await env.DB.prepare("INSERT OR REPLACE INTO os_config (chave, valor, atualizado) VALUES ('fundo', ?, ?)").bind(JSON.stringify(fundo), agora).run();
      return slidesJson({ ok: true, fundo });
    }

    // documentação privada (repo maiaoazem/gira-docs): só aparece se o Worker tiver o segredo GIRA_DOCS_TOKEN
    // (token do GitHub só de leitura, só desse repositório). Os .md públicos o navegador lê direto do GitHub.
    if (request.method === 'GET' && (rota === 'docs/privados' || rota === 'docs/privado')) {
      if (!env.GIRA_DOCS_TOKEN) return slidesJson({ disponivel: false });
      const gh = (caminho, aceita) => fetch('https://api.github.com/repos/' + OS_DOCS_PRIVADOS + caminho, { headers: {
        'user-agent': 'gira-os', 'accept': aceita || 'application/vnd.github+json', 'authorization': 'Bearer ' + env.GIRA_DOCS_TOKEN, 'x-github-api-version': '2022-11-28',
      } });
      if (rota === 'docs/privados') {
        const r = await gh('/git/trees/HEAD?recursive=1');
        if (!r.ok) return slidesJson({ disponivel: false, erro: 'GitHub respondeu ' + r.status });
        const arvore = await r.json();
        const arquivos = (arvore.tree || []).filter(t => t.type === 'blob' && /\.md$/i.test(t.path)).map(t => ({ caminho: t.path, tamanho: t.size }));
        return slidesJson({ disponivel: true, repo: OS_DOCS_PRIVADOS, arquivos });
      }
      const caminho = url.searchParams.get('caminho') || '';
      if (!/^[\w\-. /]+\.md$/i.test(caminho) || caminho.includes('..')) return slidesJson({ erro: 'caminho inválido' }, 400);
      const r = await gh('/contents/' + caminho.split('/').map(encodeURIComponent).join('/'), 'application/vnd.github.raw');
      if (!r.ok) return slidesJson({ erro: 'GitHub respondeu ' + r.status }, 502);
      return new Response(await r.text(), { headers: { 'content-type': 'text/markdown; charset=utf-8', 'cache-control': 'no-store' } });
    }

    if (request.method === 'GET' && rota === 'fundo/imagem') {
      const linha = await env.DB.prepare("SELECT valor FROM os_config WHERE chave = 'fundo_imagem'").first();
      if (!linha) return new Response('sem imagem', { status: 404 });
      const m = linha.valor.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
      if (!m) return new Response('sem imagem', { status: 404 });
      return new Response(Uint8Array.from(atob(m[2]), c => c.charCodeAt(0)), { headers: { 'content-type': m[1], 'cache-control': 'private, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
    }

    return slidesJson({ erro: 'rota desconhecida' }, 404);
  } catch (e) {
    return slidesJson({ erro: 'falha no banco: ' + (e && e.message || e) }, 500);
  }
}
