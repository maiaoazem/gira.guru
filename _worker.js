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
    if (url.pathname.startsWith('/api/sinais/') && !SUBDOMINIOS[url.hostname]) return apiSinais(request, env, url);
    if (url.pathname.startsWith('/api/hq/') && !SUBDOMINIOS[url.hostname]) return apiHQ(request, env, url);
    if (url.pathname.startsWith('/api/sistema/') && !SUBDOMINIOS[url.hostname]) return apiSistema(request, env, url);
    if (url.pathname.startsWith('/api/biblioteca/') && !SUBDOMINIOS[url.hostname]) return apiBiblioteca(request, env, url);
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

// Banco do sistema de projetos (/lab/sistema/) no mesmo D1 (gira-dados), com a mesma chave de edição.
// Cada registro é um documento JSON (coluna dados) com id "colecao/id"; campos novos não mudam o banco.
// Valores, custos e pagamentos ficam numa tabela só deles. Tudo pede a chave:
//   GET  /api/sistema/ping                    -> confere a chave
//   GET  /api/sistema/estado                  -> { docs: {id: dados}, marcas: {id: atualizado} }
//   POST /api/sistema/sync {upsert, remove}   -> grava só o que mudou
//     upsert: {id: {dados, base}} e remove: {id: base}, onde base = o "atualizado" lido antes (null se é novo).
//     Se o registro mudou nesse meio-tempo, não grava e devolve o atual em conflitos.
const SISTEMA_ID = /^(clientes|projetos|ofertas|acoes|entregaveis|milestones|atividades|financeiro)\/[A-Za-z0-9_-]{1,80}$/;
const SISTEMA_TABELAS = ['sistema_registros', 'sistema_financeiro'];
const sistemaTabela = id => id.startsWith('financeiro/') ? 'sistema_financeiro' : 'sistema_registros';
let sistemaSchemaPronto = false;

async function sistemaSchema(db) {
  if (sistemaSchemaPronto) return;
  await db.batch(SISTEMA_TABELAS.map(t => db.prepare(`CREATE TABLE IF NOT EXISTS ${t} (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL)`)));
  sistemaSchemaPronto = true;
}

async function apiSistema(request, env, url) {
  if (!env.DB) return slidesJson({ erro: 'banco não ligado ao Worker' }, 503);
  if (!env.EDITOR_CHAVE) return slidesJson({ erro: 'chave de edição não configurada no Worker' }, 503);
  if (!(await slidesChaveOk(request, env))) return slidesJson({ erro: 'chave inválida' }, 401);
  const rota = url.pathname.slice('/api/sistema/'.length).replace(/\/+$/, '');
  try {
    await sistemaSchema(env.DB);

    if (request.method === 'GET' && rota === 'ping') return slidesJson({ ok: true });

    if (request.method === 'GET' && rota === 'estado') {
      const out = { schema: 'gira-sistema-banco', version: 1, docs: {}, marcas: {} };
      const lidos = await env.DB.batch(SISTEMA_TABELAS.map(t => env.DB.prepare(`SELECT id, dados, atualizado FROM ${t}`)));
      for (const { results } of lidos) for (const l of results) { out.docs[l.id] = JSON.parse(l.dados); out.marcas[l.id] = l.atualizado; }
      return slidesJson(out);
    }

    if (request.method === 'POST' && rota === 'sync') {
      let corpo;
      try { corpo = await request.json(); } catch (e) { return slidesJson({ erro: 'pedido ilegível' }, 400); }
      const upsert = Object.entries(corpo?.upsert || {}), remove = Object.entries(corpo?.remove || {});
      const agora = new Date().toISOString();
      const recusados = [], ops = [];
      const baseOk = b => b == null || typeof b === 'string';
      for (const [id, v] of upsert) {
        const texto = v && v.dados && typeof v.dados === 'object' && !Array.isArray(v.dados) ? JSON.stringify(v.dados) : '';
        if (!SISTEMA_ID.test(id) || !texto || texto.length > 200000 || !baseOk(v.base)) { recusados.push(id); continue; }
        const t = sistemaTabela(id);
        ops.push({ id, tipo: 'gravados', st: v.base == null
          ? env.DB.prepare(`INSERT INTO ${t} (id, dados, atualizado) VALUES (?, ?, ?) ON CONFLICT(id) DO NOTHING`).bind(id, texto, agora)
          : env.DB.prepare(`UPDATE ${t} SET dados = ?, atualizado = ? WHERE id = ? AND atualizado = ?`).bind(texto, agora, id, v.base) });
      }
      for (const [id, base] of remove) {
        if (!SISTEMA_ID.test(id) || typeof base !== 'string') { recusados.push(id); continue; }
        ops.push({ id, tipo: 'apagados', st: env.DB.prepare(`DELETE FROM ${sistemaTabela(id)} WHERE id = ? AND atualizado = ?`).bind(id, base) });
      }
      const out = { ok: true, em: agora, gravados: [], apagados: [], conflitos: {}, recusados };
      const perdidos = [];
      for (let i = 0; i < ops.length; i += 50) {
        const parte = ops.slice(i, i + 50);
        const res = await env.DB.batch(parte.map(o => o.st));
        parte.forEach((o, k) => { if (res[k].meta.changes) out[o.tipo].push(o.id); else perdidos.push(o.id); });
      }
      for (const t of SISTEMA_TABELAS) {
        const ids = perdidos.filter(id => sistemaTabela(id) === t);
        for (let i = 0; i < ids.length; i += 90) {
          const parte = ids.slice(i, i + 90);
          const { results } = await env.DB.prepare(`SELECT id, dados, atualizado FROM ${t} WHERE id IN (${parte.map(() => '?').join(',')})`).bind(...parte).all();
          for (const l of results) out.conflitos[l.id] = { dados: JSON.parse(l.dados), atualizado: l.atualizado };
        }
      }
      for (const id of perdidos) if (!out.conflitos[id]) out.conflitos[id] = null; // já não existe no banco
      return slidesJson(out);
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
const OS_SESSAO_MS = 12 * 60 * 60 * 1000;
const OS_COOKIE = 'gira_os';
const OS_PASTA_CSV = 'pasta-2026';
const OS_CSV_REPO = 'https://raw.githubusercontent.com/maiaoazem/gira.guru/main/lab/itens.csv';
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

    // documentos de sistema no R2 (bucket os-docs): chave <produto>/<arquivo>.md|.json, só com a sessão
    if (rota === 'docs' || rota.startsWith('docs/')) return osDocs(request, env, rota);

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

// ======================================================================
// Acervo-Ateliê (sinais): base de fontes, atos / artefatos, evidências, sinais e tendências.
// Visualização: /lab/sinais/ · edição: /lab/sinais/edit · documentação: gira-docs/sinais.md
//   GET  /api/sinais/publico                        aberto: só o que está público (nunca apontamentos)
//   GET  /api/sinais/img/CODIGO                     aberto se a imagem é usada por bloco público; senão, chave
//   com a chave (Authorization: Bearer EDITOR_CHAVE):
//   GET  ping | tudo | versoes/COD | exportar?codigos=A,B
//   POST bloco {tipo, dados, estado?}               cria (o servidor dá o código)
//   PUT  bloco/COD {dados, base?}                   atualiza (base = 'atualizado' lido; diferente -> 409)
//   POST estado {codigos:[...], estado}             rascunho | salvo | publico | arquivado
//   POST lote {formato:'gira-sinais', versao:1, blocos:[...], simular?, criar_tags?, traduzir?}  (avisa possíveis repetidos)
//   POST apagar {codigos[], simular?}  -> deleta de verdade; tira o código de quem aponta para ele; código volta a ficar livre
//   POST imagem (multipart: arquivo, credito, fonte?, fonte_url?, titulo?, legenda?)
//   PUT  relacao/ID {porque} · PUT listas/ID {itens} · POST traduzir/COD {forcar?} · POST semente
// ======================================================================
const SN_PREFIXO = { fonte: 'FNT', ato_artefato: 'AAT', evidencia: 'EVD', sinal: 'SNL', tendencia: 'TND', ator: 'ATR', responsavel: 'RSP', tag: 'TAG', imagem: 'IMG', apontamento: 'APT' };
const SN_TIPO = Object.fromEntries(Object.entries(SN_PREFIXO).map(([t, p]) => [p, t]));
const SN_TIPOS_PT = { fonte: 'fonte', 'ato/artefato': 'ato_artefato', 'ato / artefato': 'ato_artefato', ato: 'ato_artefato', artefato: 'ato_artefato', evidência: 'evidencia', evidencia: 'evidencia', sinal: 'sinal', tendência: 'tendencia', tendencia: 'tendencia', ator: 'ator', responsável: 'responsavel', responsavel: 'responsavel', tag: 'tag', imagem: 'imagem', apontamento: 'apontamento' };
const SN_ESTADOS = ['rascunho', 'salvo', 'publico', 'arquivado'];
const SN_DIST = ['provavel', 'plausivel', 'possivel', 'especulativo'];
const SN_LOGICA = ['livre', 'destaque', 'crescimento', 'reducao', 'comparacao'];
const SN_AUX = new Set(['ator', 'responsavel', 'tag', 'imagem']);   // visibilidade derivada de quem usa
const SN_MODELO_TRAD = '@cf/meta/m2m100-1.2b';
const SN_IMG_MAX = 8 * 1024 * 1024;
// campos por tipo: texto bilíngue, referências (múltiplas e únicas), texto simples, números, listas, objetos e obrigatórios para "salvo"
const SN_CAMPOS = {
  fonte:        { texto: [], refs: { atores: 'ATR', tags: 'TAG', imagens: 'IMG', responsaveis: 'RSP' }, ref1: { capa: 'IMG' }, str: ['titulo', 'tipo_fonte', 'url', 'consultado_em'], num: ['ano'], arr: [], obj: [], obrig: ['titulo', 'tipo_fonte', 'ano', 'url', 'atores'] },
  ato_artefato: { texto: ['titulo', 'descricao'], refs: { fontes: 'FNT', atores: 'ATR', tags: 'TAG', tags_fora: 'TAG', responsaveis: 'RSP' }, ref1: {}, str: ['natureza'], num: [], arr: ['subtipos'], obj: [], obrig: ['natureza', 'subtipos', 'fontes', 'titulo', 'descricao'] },
  evidencia:    { texto: ['titulo', 'descricao', 'logica', 'comentarios'], refs: { artefatos: 'AAT', tags: 'TAG', tags_fora: 'TAG', responsaveis: 'RSP' }, ref1: {}, str: ['logica_tipo'], num: [], arr: [], obj: ['logica_dados'], obrig: ['artefatos', 'titulo', 'descricao', 'logica'] },
  sinal:        { texto: ['titulo', 'descricao', 'comentarios'], refs: { evidencias: 'EVD', correlacoes: 'SNL', tags: 'TAG', tags_fora: 'TAG', responsaveis: 'RSP' }, ref1: { derivado_de: 'SNL' }, str: ['distancia'], num: [], arr: ['steep'], obj: [], obrig: ['evidencias', 'titulo', 'descricao', 'distancia', 'steep'] },
  tendencia:    { texto: ['titulo', 'descricao', 'comentarios'], refs: { sinais: 'SNL', imagens: 'IMG', tags: 'TAG', tags_fora: 'TAG', evidencias_fora: 'EVD', evidencias_segundo: 'EVD', responsaveis: 'RSP' }, ref1: { banner: 'IMG', capa: 'IMG' }, str: [], num: [], arr: [], obj: [], obrig: ['sinais', 'titulo', 'descricao', '#imagem'] },
  ator:         { texto: [], refs: { responsaveis: 'RSP' }, ref1: {}, str: ['nome', 'tipo_ator'], num: [], arr: [], obj: [], obrig: ['nome', 'tipo_ator'] },
  responsavel:  { texto: ['cargo'], refs: {}, ref1: { imagem: 'IMG' }, str: ['nome', 'imagem_url'], num: [], arr: [], obj: [], obrig: ['nome', 'cargo'] },
  tag:          { texto: ['nome'], refs: {}, ref1: {}, str: [], num: [], arr: [], obj: [], obrig: ['nome'] },
  imagem:       { texto: ['titulo', 'legenda'], refs: { responsaveis: 'RSP' }, ref1: {}, str: ['url', 'chave', 'tipo_mime', 'credito', 'fonte', 'fonte_url'], num: [], arr: [], obj: [], obrig: ['credito', '#arquivo'] },
  apontamento:  { texto: [], refs: {}, ref1: {}, str: ['nota', 'status', 'contexto'], num: [], arr: [], obj: [], obrig: ['nota', 'contexto'] },
};
const SN_TEXTO_MAX = 20000;
let sinaisSchemaPronto = false;

async function sinaisSchema(db) {
  if (sinaisSchemaPronto) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS sinais_blocos (id TEXT PRIMARY KEY, tipo TEXT NOT NULL, estado TEXT NOT NULL, dados TEXT NOT NULL, criado TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS sinais_blocos_tipo ON sinais_blocos(tipo, estado)'),
    db.prepare('CREATE TABLE IF NOT EXISTS sinais_relacoes (id TEXT PRIMARY KEY, de TEXT NOT NULL, para TEXT NOT NULL, tipo TEXT NOT NULL, origem TEXT NOT NULL, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS sinais_relacoes_de ON sinais_relacoes(de)'),
    db.prepare('CREATE INDEX IF NOT EXISTS sinais_relacoes_para ON sinais_relacoes(para)'),
    db.prepare('CREATE INDEX IF NOT EXISTS sinais_relacoes_origem ON sinais_relacoes(origem)'),
    db.prepare('CREATE TABLE IF NOT EXISTS sinais_versoes (id TEXT PRIMARY KEY, codigo TEXT NOT NULL, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS sinais_versoes_codigo ON sinais_versoes(codigo)'),
    db.prepare('CREATE TABLE IF NOT EXISTS sinais_listas (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
  ]);
  // 2026-12-18: tipo de fonte "Projeto" (fontes com imagens). Acrescenta uma vez às listas já gravadas, se faltar.
  const tf = await db.prepare("SELECT dados FROM sinais_listas WHERE id = 'tipo_fonte'").first();
  if (tf) { const it = JSON.parse(tf.dados); if (Array.isArray(it) && !it.some(x => x.valor === 'projeto')) { it.push({ valor: 'projeto', pt: 'Projeto', en: 'Project' }); await db.prepare("UPDATE sinais_listas SET dados = ?, atualizado = ? WHERE id = 'tipo_fonte'").bind(JSON.stringify(it), new Date().toISOString()).run(); } }
  sinaisSchemaPronto = true;
}

const snCodOk = s => typeof s === 'string' && /^[A-Z]{3}-\d{4}$/.test(s);
const snPrefixo = c => String(c).slice(0, 3);
const snLista = v => Array.isArray(v) ? v : v == null || v === '' ? [] : [v];
const snUrlOk = u => { try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:'; } catch { return false; } };
const snVazio = v => v == null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && !String(v.pt || '').trim() && !('valor' in v));

// texto bilíngue: aceita string (vira {pt}) ou {pt, en, en_status, en_modelo}
function snTexto(v) {
  if (v == null) return undefined;
  if (typeof v === 'string') return { pt: v.slice(0, SN_TEXTO_MAX) };
  if (typeof v !== 'object') return undefined;
  const o = { pt: String(v.pt || '').slice(0, SN_TEXTO_MAX) };
  if (typeof v.en === 'string' && v.en) o.en = v.en.slice(0, SN_TEXTO_MAX);
  if (['auto', 'revisado', 'desatualizado', 'pendente'].includes(v.en_status)) o.en_status = v.en_status;
  if (typeof v.en_modelo === 'string') o.en_modelo = v.en_modelo.slice(0, 80);
  return o;
}

// valida e normaliza os dados de um bloco. `existe(cod)` diz se um código existe (no banco ou no lote).
// Devolve { dados, erros, faltando }: erros impedem gravar; faltando só impede "salvo"/"publico".
function snValidar(tipo, entrada, existe) {
  const C = SN_CAMPOS[tipo], d = {}, erros = [], faltando = [];
  if (!C) return { dados: {}, erros: ['tipo desconhecido: ' + tipo], faltando: [] };
  const e = entrada && typeof entrada === 'object' ? entrada : {};
  for (const f of C.texto) { const t = snTexto(e[f]); if (t) d[f] = t; }
  for (const f of C.str) if (e[f] != null && e[f] !== '') d[f] = String(e[f]).slice(0, 2000);
  for (const f of C.num) if (e[f] != null && e[f] !== '') { const n = Number(e[f]); if (Number.isFinite(n)) d[f] = n; else erros.push(`${f}: número inválido`); }
  for (const f of C.arr) d[f] = [...new Set(snLista(e[f]).map(x => String(x).trim()).filter(Boolean))].slice(0, 50);
  for (const [f, pre] of Object.entries(C.refs)) {
    const xs = [...new Set(snLista(e[f]).map(String))];
    d[f] = [];
    for (const x of xs) { if (!snCodOk(x) || snPrefixo(x) !== pre) erros.push(`${f}: "${x}" não é ${pre}-NNNN`); else if (!existe(x)) erros.push(`${f}: ${x} não existe`); else d[f].push(x); }
  }
  for (const [f, pre] of Object.entries(C.ref1)) if (e[f]) {
    const x = String(e[f]);
    if (!snCodOk(x) || snPrefixo(x) !== pre) erros.push(`${f}: "${x}" não é ${pre}-NNNN`); else if (!existe(x)) erros.push(`${f}: ${x} não existe`); else d[f] = x;
  }
  for (const f of C.obj) if (e[f] && typeof e[f] === 'object') d[f] = JSON.parse(JSON.stringify(e[f]));
  // regras por tipo
  if (tipo === 'fonte') {
    if (d.url && !snUrlOk(d.url)) erros.push('url: precisa começar com http(s)://');
    if (d.consultado_em && !/^\d{4}-\d{2}-\d{2}$/.test(d.consultado_em)) erros.push('consultado_em: use AAAA-MM-DD');
  }
  if (tipo === 'ato_artefato' && d.natureza && !['ato', 'artefato'].includes(d.natureza)) erros.push('natureza: ato ou artefato');
  // imagem por endereço: arquivo do próprio site (repo, caminho que começa com /) ou link http(s)
  if (tipo === 'imagem' && d.url && !(/^\/[A-Za-z0-9._\-\/%]+\.(jpe?g|png|webp|gif|avif)$/i.test(d.url) || snUrlOk(d.url))) erros.push('url da imagem: caminho do site (/pasta/arquivo.jpg) ou link http(s)');
  if (tipo === 'sinal') {
    if (d.distancia && !SN_DIST.includes(d.distancia)) erros.push('distancia: ' + SN_DIST.join(' | '));
    d.steep = d.steep.map(s => s.toUpperCase().slice(0, 1)).filter(s => 'STEAP'.includes(s));
    d.steep = [...new Set(d.steep)];
  }
  if (tipo === 'evidencia') {
    if (d.logica_tipo && !SN_LOGICA.includes(d.logica_tipo)) erros.push('logica_tipo: ' + SN_LOGICA.join(' | '));
    const L = d.logica_dados, t = d.logica_tipo || 'livre';
    if (L) {
      const n = v => Number.isFinite(Number(v));
      if ((t === 'crescimento' || t === 'reducao') && !(L.de && L.para && n(L.de.valor) && n(L.para.valor))) erros.push('logica_dados: de.valor e para.valor numéricos');
      if (t === 'comparacao' && !(Array.isArray(L.itens) && L.itens.length >= 2 && L.itens.length <= 4 && L.itens.every(i => n(i.valor)))) erros.push('logica_dados: 2 a 4 itens com valor numérico');
      if (t === 'destaque' && !L.destaque) erros.push('logica_dados: destaque');
      for (const k of ['de', 'para']) if (L[k]?.rotulo) L[k].rotulo = snTexto(L[k].rotulo);
      if (Array.isArray(L.itens)) L.itens.forEach(i => { if (i.rotulo) i.rotulo = snTexto(i.rotulo); i.valor = Number(i.valor); });
      if (L.de) L.de.valor = Number(L.de.valor); if (L.para) L.para.valor = Number(L.para.valor);
      if (L.destaque) L.destaque = snTexto(L.destaque);
      // unidade é só a unidade (%, p.p., ataques/mês): números digitados ali saem
      // se a unidade traz número (ex.: "32%"), ela é o número em destaque: vai para 'destaque' e a unidade fica vazia
      if (L.unidade != null && /\d/.test(String(L.unidade))) { if (!L.destaque) L.destaque = snTexto(String(L.unidade).trim()); L.unidade = ''; }
      if (L.unidade != null) L.unidade = String(L.unidade).trim().slice(0, 40);
    }
  }
  if (tipo === 'imagem' && d.fonte_url && !snUrlOk(d.fonte_url)) erros.push('fonte_url inválida');
  if (tipo === 'apontamento') { if (d.status && !['aberto', 'elaborado'].includes(d.status)) erros.push('status: aberto | elaborado'); if (!d.status) d.status = 'aberto'; }
  if (tipo !== 'responsavel' && tipo !== 'tag' && C.refs.responsaveis && !d.responsaveis?.length && existe('RSP-0001')) d.responsaveis = ['RSP-0001'];
  // completude
  for (const f of C.obrig) {
    if (f === '#imagem') { if (!d.banner && !d.capa && !d.imagens?.length) faltando.push('imagem'); continue; }
    if (f === '#arquivo') { if (!d.url && !d.chave) faltando.push('arquivo'); continue; }
    if (snVazio(d[f])) faltando.push(f);
  }
  if (JSON.stringify(d).length > 400000) erros.push('bloco grande demais');
  return { dados: d, erros, faltando };
}

// relações que nascem dos campos de um bloco (mesma regra da visualização)
function snDerivar(cod, tipo, d) {
  const out = [], add = (de, t, para) => { let a = de, b = para; if (t === 'correlaciona_se_com' && a > b) [a, b] = [b, a]; out.push({ id: `${a}|${t}|${b}`, de: a, para: b, tipo: t }); };
  snLista(d.responsaveis).forEach(r => add(r, 'documenta', cod));
  snLista(d.tags).forEach(t => add(t, 'classifica', cod));
  if (tipo === 'fonte') snLista(d.atores).forEach(a => add(a, 'participa_de', cod));
  if (tipo === 'ato_artefato') { snLista(d.fontes).forEach(f => add(f, 'revela', cod)); snLista(d.atores).forEach(a => add(a, 'participa_de', cod)); }
  if (tipo === 'evidencia') snLista(d.artefatos).forEach(a => add(a, 'carrega', cod));
  if (tipo === 'sinal') { snLista(d.evidencias).forEach(e => add(e, 'sustenta', cod)); snLista(d.correlacoes).forEach(s => add(cod, 'correlaciona_se_com', s)); if (d.derivado_de) add(d.derivado_de, 'deriva', cod); }
  if (tipo === 'tendencia') { snLista(d.sinais).forEach(s => add(s, 'exemplifica', cod)); [d.banner, d.capa, ...snLista(d.imagens)].filter(Boolean).forEach(i => add(i, 'ilustra', cod)); }
  if (tipo === 'responsavel' && d.imagem) add(d.imagem, 'ilustra', cod);
  if (tipo === 'fonte') [d.capa, ...snLista(d.imagens)].filter(Boolean).forEach(i => add(i, 'ilustra', cod));  // fontes de projeto podem ter imagens
  if (tipo === 'apontamento' && d.contexto) add(cod, 'refere_se_a', d.contexto);
  const vistos = new Set(); return out.filter(r => !vistos.has(r.id) && vistos.add(r.id));
}
// regrava as relações de um bloco, preservando o "porquê" das que continuam
async function snRelacoesOps(db, cod, tipo, d, agora) {
  const novas = snDerivar(cod, tipo, d);
  const { results } = await db.prepare('SELECT id FROM sinais_relacoes WHERE origem = ?').bind(cod).all();
  const atuais = new Set(results.map(r => r.id)), novasIds = new Set(novas.map(r => r.id));
  const ops = [];
  for (const id of atuais) if (!novasIds.has(id)) ops.push(db.prepare('DELETE FROM sinais_relacoes WHERE id = ? AND origem = ?').bind(id, cod));
  for (const r of novas) if (!atuais.has(r.id)) ops.push(db.prepare('INSERT INTO sinais_relacoes (id, de, para, tipo, origem, dados, atualizado) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING').bind(r.id, r.de, r.para, r.tipo, cod, '{}', agora));
  return ops;
}

// ---- tradução PT -> EN protegendo as marcações (/p, **…**, __…__) ----
async function snTraduzirTexto(env, s) {
  if (!env.AI || !s) throw new Error('sem IA');
  const pars = s.split(/\s+\/p\s+/);
  const out = [];
  for (const p of pars) {
    const partes = p.split(/(\*\*.+?\*\*|__.+?__)/g);
    const trad = await Promise.all(partes.map(async x => {
      if (!x.trim()) return x;
      const m = /^(\*\*|__)(.+)\1$/.exec(x);
      const miolo = m ? m[2] : x;
      const r = await env.AI.run(SN_MODELO_TRAD, { text: miolo, source_lang: 'portuguese', target_lang: 'english' });
      const t = (r && r.translated_text || '').trim();
      if (!t) throw new Error('tradução vazia');
      const lead = /^\s/.test(miolo) ? ' ' : '', tail = /\s$/.test(miolo) ? ' ' : '';
      return m ? `${m[1]}${t}${m[1]}` : lead + t + tail;
    }));
    out.push(trad.join('').replace(/\s{2,}/g, ' ').trim());
  }
  return out.join(' /p ');
}
// decide, campo a campo, o que traduzir. antigo = dados gravados antes (ou null).
async function snTraduzirBloco(env, tipo, d, antigo, forcar = false, soMarcar = false) {
  const C = SN_CAMPOS[tipo]; if (!C) return;
  const campos = C.texto.map(f => [d, f]);
  if (tipo === 'evidencia' && d.logica_dados) {
    const L = d.logica_dados, LA = antigo?.logica_dados || {};
    if (L.destaque) campos.push([L, 'destaque', LA]);
    for (const k of ['de', 'para']) if (L[k]?.rotulo) campos.push([L[k], 'rotulo', LA[k]]);
    (L.itens || []).forEach((it, i) => { if (it.rotulo) campos.push([it, 'rotulo', (LA.itens || [])[i]]); });
  }
  for (const [obj, f, objAntigo] of campos) {
    const t = obj[f]; if (!t || !t.pt) continue;
    const velho = (objAntigo !== undefined ? objAntigo : antigo)?.[f];
    const ptMudou = !velho || velho.pt !== t.pt;
    if (t.en_status === 'revisado') { if (ptMudou && velho && velho.en === t.en) t.en_status = 'desatualizado'; continue; }
    if (!forcar && !ptMudou && t.en && t.en_status === 'auto') continue;
    if (!forcar && t.en_status === 'desatualizado') continue;
    if (soMarcar) { t.en_status = 'pendente'; continue; }  // lote com traduzir:false: o editor traduz depois, bloco a bloco, com progresso
    try { t.en = await snTraduzirTexto(env, t.pt); t.en_status = 'auto'; t.en_modelo = SN_MODELO_TRAD; }
    catch { if (!t.en) t.en_status = 'pendente'; else if (ptMudou) t.en_status = 'pendente'; }
  }
}

// Próximos códigos livres do prefixo: o menor número que não está em uso (código de bloco deletado volta a ficar livre).
// `reservados` evita dar o mesmo código duas vezes dentro de um lote.
async function snProximosCodigos(db, prefixo, n, reservados = new Set()) {
  const { results } = await db.prepare('SELECT id FROM sinais_blocos WHERE id LIKE ?').bind(prefixo + '-%').all();
  const usados = new Set(results.map(r => r.id));
  const out = []; let k = 0;
  while (out.length < n) { const c = `${prefixo}-${String(++k).padStart(4, '0')}`; if (!usados.has(c) && !reservados.has(c)) { out.push(c); reservados.add(c); } }
  return out;
}
async function snMapaExistentes(db) {
  const { results } = await db.prepare('SELECT id, tipo, estado, dados, criado, atualizado FROM sinais_blocos').all();
  return new Map(results.map(r => [r.id, r]));
}
const SN_PUB_AUTO = new Set(['tag', 'ator']);
function snEstadoFinal(pedido, faltando, tipo) {
  let e = SN_ESTADOS.includes(pedido) ? pedido : 'salvo';
  if (tipo === 'apontamento' && e === 'publico') e = 'salvo';                 // apontamento NUNCA público
  if (faltando.length && (e === 'salvo' || e === 'publico')) e = 'rascunho';  // incompleto não publica
  if (SN_PUB_AUTO.has(tipo) && !faltando.length && e !== 'arquivado') e = 'publico';  // tags e atores são públicos desde a criação
  return e;
}

// tags efetivas: as próprias + as herdadas de quem vem antes na cadeia (fonte → ato/artefato → evidência → sinal → tendência),
// menos as retiradas em 'tags_fora'. Herda também de blocos privados (a tag é pública; o bloco de origem não aparece).
const SN_PAIS = { ato_artefato: 'fontes', evidencia: 'artefatos', sinal: 'evidencias', tendencia: 'sinais' };
function snTagsEfetivas(cod, pega, memo = new Map(), pilha = new Set()) {
  if (memo.has(cod)) return memo.get(cod);
  const b = pega(cod); if (!b || pilha.has(cod) || b.estado === 'arquivado') return [];
  pilha.add(cod);
  const d = b.dados || {}, campo = SN_PAIS[b.tipo], fora = new Set(snLista(d.tags_fora));
  const herd = campo ? snLista(d[campo]).flatMap(p => snTagsEfetivas(p, pega, memo, pilha)) : [];
  const r = [...new Set([...herd.filter(t => !fora.has(t)), ...snLista(d.tags)])];
  pilha.delete(cod); memo.set(cod, r); return r;
}

// pacote público: blocos públicos + auxiliares usados por eles + relações entre visíveis
async function snPublico(db) {
  const mapa = await snMapaExistentes(db);
  const vis = new Set();
  for (const [id, r] of mapa) if (r.estado === 'publico' && !SN_AUX.has(r.tipo) && r.tipo !== 'apontamento') vis.add(id);
  // auxiliares (atores, responsáveis, tags, imagens) entram se algum visível os usa
  const usados = new Set();
  for (const id of vis) { const r = mapa.get(id), d = JSON.parse(r.dados); snDerivar(id, r.tipo, d).forEach(x => { usados.add(x.de); usados.add(x.para); }); }
  // tags herdadas (carregadas pela cadeia) também entram
  const dadosDe = new Map(), memo = new Map();
  const pega = c => { const r = mapa.get(c); if (!r) return null; if (!dadosDe.has(c)) dadosDe.set(c, JSON.parse(r.dados)); return { tipo: r.tipo, estado: r.estado, dados: dadosDe.get(c) }; };
  const herdadas = new Map();
  for (const id of vis) { const r = mapa.get(id); if (!SN_PAIS[r.tipo]) continue; const proprias = new Set(snLista(pega(id).dados.tags)); const h = snTagsEfetivas(id, pega, memo).filter(t => !proprias.has(t) && mapa.has(t)); if (h.length) { herdadas.set(id, h); h.forEach(t => usados.add(t)); } }
  // tags são públicas desde a criação: todas as não arquivadas entram
  for (const [id, r] of mapa) if (r.tipo === 'tag' && r.estado !== 'arquivado') vis.add(id);
  for (const id of usados) { const r = mapa.get(id); if (r && SN_AUX.has(r.tipo) && r.estado !== 'arquivado') vis.add(id); }
  // responsáveis puxam a própria imagem
  for (const id of [...vis]) { const r = mapa.get(id); if (r.tipo === 'responsavel') { const d = JSON.parse(r.dados); if (d.imagem && mapa.has(d.imagem)) vis.add(d.imagem); } }
  const blocos = [...vis].map(id => { const r = mapa.get(id), d = JSON.parse(r.dados); delete d.tags_fora; if (herdadas.has(id)) d.tags_herdadas = herdadas.get(id); return { id, tipo: r.tipo, publico: 1, dados: d, criado: r.criado, atualizado: r.atualizado }; });
  const { results } = await db.prepare('SELECT id, de, para, tipo, dados FROM sinais_relacoes').all();
  const relacoes = results.filter(x => vis.has(x.de) && vis.has(x.para)).map(x => ({ id: x.id, de: x.de, para: x.para, tipo: x.tipo, dados: JSON.parse(x.dados) }));
  const listas = {};
  for (const l of (await db.prepare('SELECT id, dados FROM sinais_listas').all()).results) listas[l.id] = JSON.parse(l.dados);
  return { schema: 'gira-sinais', version: 1, listas, blocos, relacoes };
}

// ===================================================================
// Biblioteca (/lab/biblioteca/add): cadastro de livros por ISBN.
// Etapa 1 (2026-12-29): só a busca. Banco, IA e tradução vêm depois.
//   GET /api/biblioteca/ping          -> confere a chave
//   GET /api/biblioteca/isbn/<isbn>   -> { isbn, duplicado, campos: {campo: {v, fonte}}, fontes, sinopse, assuntos, capa }
// Tudo só com a chave (EDITOR_CHAVE). Os hosts consultados são fixos; o ISBN só passa se for 10 ou 13 dígitos válidos.
// ===================================================================
function bibIsbn13(bruto) {
  const s = String(bruto || '').toUpperCase().replace(/[^0-9X]/g, '');
  if (/^\d{13}$/.test(s)) {
    const soma = [...s.slice(0, 12)].reduce((t, d, i) => t + Number(d) * (i % 2 ? 3 : 1), 0);
    return (10 - soma % 10) % 10 === Number(s[12]) ? s : null;
  }
  if (/^\d{9}[\dX]$/.test(s)) {
    const soma = [...s].reduce((t, d, i) => t + (d === 'X' ? 10 : Number(d)) * (10 - i), 0);
    if (soma % 11) return null;
    const base = '978' + s.slice(0, 9), c = [...base].reduce((t, d, i) => t + Number(d) * (i % 2 ? 3 : 1), 0);
    return base + ((10 - c % 10) % 10);
  }
  return null;
}
async function bibBuscar(u, ms = 7000) {
  try {
    const r = await fetch(u, { signal: AbortSignal.timeout(ms), headers: { 'accept': 'application/json', 'user-agent': 'gira.guru biblioteca' }, cf: { cacheTtl: 86400, cacheEverything: true } });
    if (!r.ok) return { estado: r.status === 404 ? 'não encontrou' : 'erro ' + r.status, dados: null };
    return { estado: 'ok', dados: await r.json() };
  } catch (e) { return { estado: e && e.name === 'TimeoutError' ? 'demorou demais' : 'sem resposta', dados: null }; }
}
const BIB_IDIOMAS = { pt: 'Portuguese', por: 'Portuguese', en: 'English', eng: 'English', es: 'Spanish', spa: 'Spanish', fr: 'French', fre: 'French', fra: 'French', it: 'Italian', ita: 'Italian', de: 'German', ger: 'German', deu: 'German' };
// grupo do ISBN -> idioma mais provável (só sugestão, a Maia confere)
const BIB_GRUPOS = [['97885', 'Portuguese'], ['97865', 'Portuguese'], ['978972', 'Portuguese'], ['978989', 'Portuguese'], ['97884', 'Spanish'], ['978950', 'Spanish'], ['978987', 'Spanish'], ['978956', 'Spanish'], ['978958', 'Spanish'], ['978968', 'Spanish'], ['978970', 'Spanish'], ['978607', 'Spanish'], ['978612', 'Spanish'], ['97888', 'Italian'], ['9782', 'French'], ['9783', 'German'], ['9780', 'English'], ['9781', 'English']];
const bibLimpa = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const bibAno = s => (String(s || '').match(/\b(1[5-9]\d\d|20\d\d)\b/) || [])[1] || '';
const bibNum = s => { const n = parseFloat(String(s || '').replace(',', '.')); return n > 0 && n < 100 ? Math.round(n * 10) / 10 : 0; };
function bibTipo(s) {
  s = String(s || '').toLowerCase();
  if (/hard|capa dura|cartonad|encadern/.test(s)) return 'Hardcover';
  if (/paper|brochura|soft|capa comum|mass market/.test(s)) return 'Paperback';
  if (/magazine|revista|periódic/.test(s)) return 'Magazine';
  return '';
}
// medidas em cm, sempre largura × altura (a menor primeiro)
function bibMedida(a, b, un) {
  let x = bibNum(a), y = bibNum(b); if (!x || !y) return '';
  un = String(un || '').toLowerCase();
  if (/in/.test(un)) { x = Math.round(x * 25.4) / 10; y = Math.round(y * 25.4) / 10; }
  else if (/mm/.test(un)) { x = x / 10; y = y / 10; }
  const [w, h] = x <= y ? [x, y] : [y, x];
  return `${w} × ${h} cm`;
}
// Martins Fontes Paulista: catálogo público da loja (plataforma VTEX), pelo código de barras = ISBN. Sem chave.
const BIB_MINUSCULAS = new Set(['a', 'o', 'as', 'os', 'e', 'de', 'da', 'do', 'das', 'dos', 'em', 'no', 'na', 'nos', 'nas', 'ao', 'aos', 'à', 'às', 'um', 'uma', 'por', 'para', 'com', 'sem', 'sobre', 'entre', 'the', 'of', 'and', 'in', 'on', 'to', 'for', 'y', 'el', 'la', 'los', 'las', 'del']);
function bibCaixa(s) {
  s = bibLimpa(s); if (!s || s !== s.toUpperCase()) return s;
  return s.toLowerCase().split(' ').map((p, i) => (i && BIB_MINUSCULAS.has(p)) ? p : p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
}
const bibPessoa = s => bibLimpa(s).split('|').map(n => { n = bibLimpa(n); const m = n.match(/^([^,]+),\s*(.+)$/); return bibCaixa(m ? m[2] + ' ' + m[1] : n); }).filter(Boolean).join(', ');
async function bibMartinsFontes(isbn) {
  const r = await bibBuscar('https://www.martinsfontespaulista.com.br/api/catalog_system/pub/products/search?fq=alternateIds_Ean:' + isbn);
  const p = Array.isArray(r.dados) ? r.dados[0] : null;
  if (!p) return { estado: r.estado === 'ok' ? 'não encontrou' : r.estado, p: null };
  const um = k => { const v = p[k]; return Array.isArray(v) ? v.join(' | ') : (v || ''); };
  return { estado: 'ok', p, um };
}
async function bibConsultaIsbn(isbn, env) {
  const chaveGB = env && env.GOOGLE_BOOKS_CHAVE ? 'key=' + encodeURIComponent(env.GOOGLE_BOOKS_CHAVE) : '';
  const [ba, gb, ol, oe, mf] = await Promise.all([
    bibBuscar('https://brasilapi.com.br/api/isbn/v1/' + isbn),
    bibBuscar('https://www.googleapis.com/books/v1/volumes?q=isbn:' + isbn + (chaveGB ? '&' + chaveGB : '')),
    bibBuscar('https://openlibrary.org/api/books?bibkeys=ISBN:' + isbn + '&format=json&jscmd=data'),
    bibBuscar('https://openlibrary.org/isbn/' + isbn + '.json'),
    bibMartinsFontes(isbn),
  ]);
  const fontes = [], cand = {};
  const poe = (campo, v, fonte) => { v = bibLimpa(v); if (v) (cand[campo] ||= []).push({ v, fonte }); };
  let sinopse = '', assuntos = [], capa = '';
  const consultas = [
    { base: 'BrasilAPI (CBL, Mercado Editorial)', estado: ba.estado },
    { base: 'Google Books', estado: gb.estado },
    { base: 'Open Library', estado: (ol.dados && ol.dados['ISBN:' + isbn]) || (oe.dados && oe.dados.title) ? 'ok' : (oe.estado === 'ok' || oe.estado === 'não encontrou') && (ol.estado === 'ok' || ol.estado === 'não encontrou') ? 'não encontrou' : (oe.estado !== 'ok' && oe.estado !== 'não encontrou' ? oe.estado : ol.estado) },
    { base: 'Martins Fontes Paulista', estado: mf.estado },
  ];
  const b = ba.dados;
  if (b && b.title) {
    const f = ({ cbl: 'CBL', 'mercado-editorial': 'Mercado Editorial', 'open-library': 'Open Library', 'google-books': 'Google Books' })[b.provider] || 'BrasilAPI';
    fontes.push(f);
    poe('title', b.subtitle ? b.title + ': ' + b.subtitle : b.title, f);
    poe('author', (b.authors || []).join(', '), f);
    poe('publisher', b.publisher, f);
    poe('year', bibAno(b.year), f);
    poe('pages', b.page_count > 0 ? String(b.page_count) : '', f);
    const d = b.dimensions; if (d) poe('medida', bibMedida(d.width, d.height, d.unit === 'INCH' ? 'in' : 'cm'), f);
    poe('tipo', bibTipo(b.format), f);
    sinopse ||= bibLimpa(b.synopsis); if (Array.isArray(b.subjects)) assuntos.push(...b.subjects); capa ||= b.cover_url || '';
  } else if (ba.estado === 'ok') consultas[0].estado = 'não encontrou';
  if (mf.p) {
    const F = 'Martins Fontes', um = mf.um, p = mf.p;
    fontes.push(F);
    poe('year', bibAno(um('Número da edição')) || bibAno(um('Ano')) || bibAno(um('Ano de publicação')), F);
    const pg = parseInt(um('Número de páginas'), 10); poe('pages', pg > 0 ? String(pg) : '', F);
    poe('language', ({ 'português': 'Portuguese', 'inglês': 'English', 'espanhol': 'Spanish', 'francês': 'French', 'italiano': 'Italian', 'alemão': 'German' })[um('Idioma').toLowerCase().trim()] || '', F);
    poe('tipo', bibTipo(um('Acabamento')), F);
    const ns = (um('Dimensões').match(/[\d.,]+/g) || []).map(bibNum).filter(Boolean).sort((x, y) => y - x);
    if (ns.length >= 2) poe('medida', bibMedida(ns[0], ns[1], 'cm'), F);
    poe('translator', bibPessoa(um('Tradutor')), F);
    poe('art', bibPessoa(um('Ilustrador')), F);
    sinopse ||= bibLimpa(String(p.description || um('Sinopse')).replace(/<[^>]+>/g, ' '));
    const img = p.items && p.items[0] && p.items[0].images && p.items[0].images[0]; capa ||= (img && img.imageUrl) || '';
  }
  let g = gb.dados && gb.dados.items && gb.dados.items[0];
  if (g) {
    // o volume completo traz medidas e tipo, que a busca não traz
    if (g.selfLink && /^https:\/\/www\.googleapis\.com\/books\/v1\/volumes\/[\w-]+$/.test(g.selfLink)) {
      const full = await bibBuscar(g.selfLink + (chaveGB ? '?' + chaveGB : ''), 5000);
      if (full.dados && full.dados.volumeInfo) g = full.dados;
    }
    const v = g.volumeInfo || {};
    fontes.push('Google Books');
    poe('title', v.subtitle ? v.title + ': ' + v.subtitle : v.title, 'Google Books');
    poe('author', (v.authors || []).join(', '), 'Google Books');
    poe('publisher', v.publisher, 'Google Books');
    poe('year', bibAno(v.publishedDate), 'Google Books');
    poe('pages', v.printedPageCount > 0 ? String(v.printedPageCount) : (v.pageCount > 0 ? String(v.pageCount) : ''), 'Google Books');
    poe('language', BIB_IDIOMAS[(v.language || '').toLowerCase()] || '', 'Google Books');
    if (v.dimensions) poe('medida', bibMedida(v.dimensions.width, v.dimensions.height, String(v.dimensions.height || '').replace(/[\d.,\s]/g, '')), 'Google Books');
    if (v.printType === 'MAGAZINE') poe('tipo', 'Magazine', 'Google Books');
    sinopse ||= bibLimpa(String(v.description || '').replace(/<[^>]+>/g, ' ')); if (Array.isArray(v.categories)) assuntos.push(...v.categories);
    capa ||= (v.imageLinks && (v.imageLinks.thumbnail || v.imageLinks.smallThumbnail)) || '';
  } else if (gb.estado === 'ok') consultas[1].estado = 'não encontrou';
  const o = ol.dados && ol.dados['ISBN:' + isbn], e = oe.dados;
  if (o || (e && e.title)) {
    fontes.push('Open Library');
    if (o) {
      poe('title', o.subtitle ? o.title + ': ' + o.subtitle : o.title, 'Open Library');
      poe('author', (o.authors || []).map(a => a.name).join(', '), 'Open Library');
      poe('publisher', (o.publishers || []).map(p => p.name).join(', '), 'Open Library');
      poe('year', bibAno(o.publish_date), 'Open Library');
      poe('pages', o.number_of_pages > 0 ? String(o.number_of_pages) : '', 'Open Library');
      if (Array.isArray(o.subjects)) assuntos.push(...o.subjects.map(s => s.name || s));
      capa ||= (o.cover && (o.cover.medium || o.cover.large)) || '';
    }
    if (e && e.title) {
      poe('title', e.subtitle ? e.title + ': ' + e.subtitle : e.title, 'Open Library');
      poe('publisher', (e.publishers || []).join(', '), 'Open Library');
      poe('year', bibAno(e.publish_date), 'Open Library');
      poe('pages', e.number_of_pages > 0 ? String(e.number_of_pages) : '', 'Open Library');
      poe('language', (e.languages || []).map(l => BIB_IDIOMAS[String(l.key || '').split('/').pop()] || '').filter(Boolean).join(', '), 'Open Library');
      poe('tipo', bibTipo(e.physical_format), 'Open Library');
      const m = String(e.physical_dimensions || '').match(/([\d.,]+)\s*x\s*([\d.,]+)(?:\s*x\s*([\d.,]+))?\s*([a-z]+)/i);
      if (m) {
        const ns = [m[1], m[2], m[3]].filter(Boolean).map(bibNum).filter(Boolean).sort((p, q) => q - p);
        if (ns.length >= 2) poe('medida', bibMedida(ns[0], ns[1], m[4]), 'Open Library');
      }
      if (!o && Array.isArray(e.subjects)) assuntos.push(...e.subjects);
    }
  }
  if (mf.p) {
    const F = 'Martins Fontes', um = mf.um, sub = bibCaixa(um('Subtítulo'));
    poe('title', bibCaixa(mf.p.productName) + (sub ? ': ' + sub : ''), F);
    poe('author', bibPessoa(um('Autor') || um('Organizador')), F);
    poe('publisher', bibCaixa(um('Editora') || mf.p.brand), F);
  }
  if (!cand.language) { const gr = BIB_GRUPOS.find(([p]) => isbn.startsWith(p)); if (gr) poe('language', gr[1], 'prefixo do ISBN'); }
  const campos = {};
  for (const [k, lista] of Object.entries(cand)) campos[k] = { v: lista[0].v, fonte: lista[0].fonte, outras: lista.slice(1).filter((x, i, a) => x.v !== lista[0].v && a.findIndex(y => y.v === x.v) === i) };
  assuntos = [...new Set(assuntos.map(bibLimpa).filter(Boolean))].slice(0, 20);
  if (capa) capa = capa.replace(/^http:\/\//, 'https://');
  return { campos, fontes: [...new Set(fontes)], consultas, sinopse: sinopse.slice(0, 4000), assuntos, capa: /^https:\/\//.test(capa) ? capa : '' };
}
// ---------- banco da biblioteca (tabela biblioteca_livros) ----------
// dados = o livro com as MESMAS colunas do books.csv (a estante, o mapa e o oráculo leem esse formato).
// Na primeira leitura com a tabela vazia, os livros do books.csv entram no banco já com as trocas de tags aprovadas (2026-12-29).
const BIB_COLUNAS = ['#', 'ISBN / ISSN', 'Title', 'Author', 'Translator', 'Additional Texts', 'Publisher', 'Year', 'Language', 'Pages', 'Format & Dimensions', 'Cover & Illustrations', 'What and when to read it?', 'Category', 'Tags', 'Main'];
const BIB_CORREDORES = ['Futures and Other Imaginations', 'Social Transformation and Other Forms of Organization', 'Ancestry and Other Relationships with the Land', 'Other Human Relationships', 'Identity and Other Subjectivities', 'Technology and Other Extensions', 'Creation and Other Ways of Seeing'];
// trocas aprovadas pela Maia (ver doc biblioteca-regras); por livro quando a troca vale só para ele
const BIB_TROCAS = { 'Class Struggle': 'Class Divide', 'Governance': 'Social Governance', 'Collective Existence': 'Interdependence', 'Eurocentrism': 'Decolonization', 'Creative Expression': 'Creativity', 'Gender-Based Violence': 'Gender Justice', 'Science Fiction': 'Speculative Fiction' };
const BIB_TROCAS_LIVRO = { 'B-023': { 'Ethics': 'Temporality' }, 'B-011': { 'Technology': 'Political Economy' }, 'B-017': { 'Science': 'Psychology' } };
let bibSchemaPronto = false;
async function bibSchema(env, url) {
  if (bibSchemaPronto) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS biblioteca_livros (id TEXT PRIMARY KEY, isbn TEXT, dados TEXT NOT NULL, criado TEXT NOT NULL, atualizado TEXT NOT NULL)').run();
  // status de leitura: privado da dona, fora de dados (não vai para o books.csv público)
  const { results: cols } = await env.DB.prepare('PRAGMA table_info(biblioteca_livros)').all();
  if (!cols.some(c => c.name === 'leitura')) {
    try {
      await env.DB.prepare('ALTER TABLE biblioteca_livros ADD COLUMN leitura TEXT').run();
      await env.DB.prepare('ALTER TABLE biblioteca_livros ADD COLUMN lido_ano INTEGER').run();
      await env.DB.prepare("UPDATE biblioteca_livros SET leitura = 'nao-lido' WHERE leitura IS NULL").run();
    } catch (e) { if (!/duplicate column/i.test(String(e && e.message))) throw e; }
  }
  // correção da Maia (2026-12-29 15:36): os livros que já estavam na biblioteca são "não lido", não "lido".
  // Roda uma vez (marca em biblioteca_meta); só mexe em "lido" sem ano, para não desfazer o que ela marcou com ano.
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS biblioteca_meta (chave TEXT PRIMARY KEY, valor TEXT)').run();
  const feito = await env.DB.prepare("SELECT valor FROM biblioteca_meta WHERE chave = 'leitura-inicial-nao-lido'").first();
  if (!feito) {
    await env.DB.batch([
      env.DB.prepare("UPDATE biblioteca_livros SET leitura = 'nao-lido' WHERE leitura = 'lido' AND lido_ano IS NULL"),
      env.DB.prepare("INSERT OR IGNORE INTO biblioteca_meta (chave, valor) VALUES ('leitura-inicial-nao-lido', ?)").bind(new Date().toISOString()),
    ]);
  }
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM biblioteca_livros').first();
  if (!n || !n.n) await bibSemear(env, url);
  bibSchemaPronto = true;
}
function bibLerCSV(texto) {
  const t = String(texto).replace(/^\uFEFF/, ''), linhas = []; let linha = [], campo = '', aspas = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (aspas) { if (c === '"' && t[i + 1] === '"') { campo += '"'; i++; } else if (c === '"') aspas = false; else campo += c; }
    else if (c === '"' && campo === '') aspas = true;
    else if (c === ',') { linha.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; linha.push(campo); if (linha.some(x => x.trim())) linhas.push(linha); linha = []; campo = ''; }
    else campo += c;
  }
  if (campo || linha.length) { linha.push(campo); if (linha.some(x => x.trim())) linhas.push(linha); }
  const cab = (linhas.shift() || []).map(s => s.trim());
  return linhas.map(l => Object.fromEntries(cab.map((h, i) => [h, l[i] ?? ''])));
}
const bibCelula = v => { v = String(v ?? ''); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
function bibTrocarTags(id, tags) {
  const porLivro = BIB_TROCAS_LIVRO[id] || {};
  return [...new Set(String(tags || '').split(',').map(t => t.trim()).filter(Boolean).map(t => porLivro[t] || BIB_TROCAS[t] || t))].join(', ');
}
async function bibSemear(env, url) {
  const csv = await (await env.ASSETS.fetch(new Request(new URL('/lab/biblioteca/books.csv', url)))).text();
  const agora = new Date().toISOString(), ops = [];
  for (const r of bibLerCSV(csv)) {
    const id = String(r['#'] || '').trim(); if (!/^B-\d{3,}$/.test(id) || !String(r.Title || '').trim()) continue;
    const dados = Object.fromEntries(BIB_COLUNAS.map(c => [c, String(r[c] ?? '').trim()]));
    dados.Tags = bibTrocarTags(id, dados.Tags);
    ops.push(env.DB.prepare("INSERT OR IGNORE INTO biblioteca_livros (id, isbn, dados, criado, atualizado, leitura) VALUES (?, ?, ?, ?, ?, 'nao-lido')").bind(id, bibIsbn13(dados['ISBN / ISSN']) || '', JSON.stringify(dados), agora, agora));
  }
  for (let i = 0; i < ops.length; i += 50) await env.DB.batch(ops.slice(i, i + 50));
}
async function bibTodos(env) {
  const { results } = await env.DB.prepare('SELECT id, dados FROM biblioteca_livros ORDER BY id').all();
  return results.map(l => { try { return JSON.parse(l.dados); } catch (e) { return null; } }).filter(Boolean);
}
function bibParaCSV(livros) {
  return [BIB_COLUNAS.map(bibCelula).join(','), ...livros.map(l => BIB_COLUNAS.map(c => bibCelula(l[c])).join(','))].join('\n') + '\n';
}
// livro novo vindo do /add: só colunas conhecidas, só texto, tamanhos limitados; o código B-NNN é do servidor
function bibLimpaLivro(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return { erro: 'livro inválido' };
  const out = {};
  for (const c of BIB_COLUNAS) {
    if (c === '#') continue;
    const v = d[c]; if (v != null && typeof v !== 'string' && typeof v !== 'number' && typeof v !== 'boolean') return { erro: 'campo inválido: ' + c };
    out[c] = bibLimpa(v).slice(0, c === 'What and when to read it?' ? 2000 : 400);
  }
  if (!out.Title) return { erro: 'falta o título' };
  if (out.Category && !BIB_CORREDORES.includes(out.Category)) return { erro: 'corredor desconhecido' };
  const tags = out.Tags.split(',').map(t => t.trim()).filter(Boolean);
  if (tags.length > 5) return { erro: 'no máximo 5 tags' };
  out.Tags = tags.join(', ');
  out.Main = /^(true|sim|1|yes)$/i.test(String(d.Main)) ? 'TRUE' : 'FALSE';
  return { livro: out };
}
const BIB_LEITURA = ['nao-lido', 'para-ler', 'em-leitura', 'lido'];
function bibLeituraOk(l) {
  if (l == null) return { status: 'nao-lido', ano: null };
  if (typeof l !== 'object' || !BIB_LEITURA.includes(l.status)) return null;
  if (l.status !== 'lido' || l.ano == null || l.ano === '') return { status: l.status, ano: null };
  const ano = Number(l.ano), hoje = new Date().getUTCFullYear();
  if (!Number.isInteger(ano) || ano < 1900 || ano > hoje + 1) return null;
  return { status: 'lido', ano };
}
async function bibSalvar(env, d, leituraBruta) {
  const leitura = bibLeituraOk(leituraBruta); if (!leitura) return { status: 400, corpo: { erro: 'status de leitura inválido' } };
  const { livro, erro } = bibLimpaLivro(d); if (erro) return { status: 400, corpo: { erro } };
  const isbn = livro['ISBN / ISSN'] ? bibIsbn13(livro['ISBN / ISSN']) || '' : '';
  if (isbn) {
    const ja = await env.DB.prepare('SELECT id FROM biblioteca_livros WHERE isbn = ?').bind(isbn).first();
    if (ja) return { status: 409, corpo: { erro: 'este ISBN já está na biblioteca: ' + ja.id, id: ja.id } };
  }
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    const m = await env.DB.prepare("SELECT MAX(CAST(SUBSTR(id, 3) AS INTEGER)) AS n FROM biblioteca_livros WHERE id LIKE 'B-%'").first();
    const id = 'B-' + String(((m && m.n) || 0) + 1).padStart(3, '0'), agora = new Date().toISOString();
    const dados = { '#': id, ...livro };
    const r = await env.DB.prepare('INSERT OR IGNORE INTO biblioteca_livros (id, isbn, dados, criado, atualizado, leitura, lido_ano) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, isbn, JSON.stringify(dados), agora, agora, leitura.status, leitura.ano).run();
    if (r.meta && r.meta.changes) return { status: 200, corpo: { ok: true, id } };
  }
  return { status: 409, corpo: { erro: 'não consegui reservar o código; tente de novo' } };
}
async function bibDuplicado(env, url, isbn) {
  try {
    await bibSchema(env, url);
    const l = await env.DB.prepare('SELECT id, dados FROM biblioteca_livros WHERE isbn = ?').bind(isbn).first();
    if (l) return { id: l.id, titulo: (JSON.parse(l.dados).Title || '') };
  } catch (e) { console.error('biblioteca duplicado', e); }
  return null;
}
async function apiBiblioteca(request, env, url) {
  const rota = url.pathname.slice('/api/biblioteca/'.length).replace(/\/+$/, '');
  try {
    // aberto: a tabela pública de livros, no formato do books.csv (estante, mapa e oráculo)
    if (request.method === 'GET' && rota === 'books.csv') {
      try {
        await bibSchema(env, url);
        return new Response(bibParaCSV(await bibTodos(env)), { headers: { 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' } });
      } catch (e) {
        console.error('biblioteca csv', e);
        return env.ASSETS.fetch(new Request(new URL('/lab/biblioteca/books.csv', url)));
      }
    }
    if (!env.EDITOR_CHAVE) return slidesJson({ erro: 'chave de edição não configurada no Worker' }, 503);
    if (!(await slidesChaveOk(request, env))) return slidesJson({ erro: 'chave inválida' }, 401);
    if (request.method === 'GET' && rota === 'ping') return slidesJson({ ok: true, ia: !!env.AI, banco: !!env.DB });
    if (request.method === 'GET' && rota.startsWith('isbn/')) {
      const isbn = bibIsbn13(decodeURIComponent(rota.slice(5)));
      if (!isbn) return slidesJson({ erro: 'ISBN inválido (confira os dígitos)' }, 400);
      const [dados, duplicado] = await Promise.all([bibConsultaIsbn(isbn, env), bibDuplicado(env, url, isbn)]);
      return slidesJson({ isbn, duplicado, ...dados });
    }
    // status de leitura (só a dona vê): lido | para-ler | em-leitura | nao-lido, e o ano em que foi lido
    if (request.method === 'GET' && rota === 'leitura') {
      await bibSchema(env, url);
      const { results } = await env.DB.prepare('SELECT id, leitura, lido_ano FROM biblioteca_livros ORDER BY id').all();
      const livros = {}; for (const l of results) livros[l.id] = { status: BIB_LEITURA.includes(l.leitura) ? l.leitura : 'nao-lido', ano: l.lido_ano ?? null };
      return slidesJson({ livros }, 200, { 'cache-control': 'no-store' });
    }
    if (request.method === 'POST' && rota === 'leitura') {
      if (!/application\/json/.test(request.headers.get('content-type') || '')) return slidesJson({ erro: 'envie JSON' }, 415);
      let d; try { d = JSON.parse((await request.text()).slice(0, 2000)); } catch (e) { return slidesJson({ erro: 'JSON inválido' }, 400); }
      const id = String((d && d.id) || ''); if (!/^B-\d{3,6}$/.test(id)) return slidesJson({ erro: 'livro inválido' }, 400);
      const l = bibLeituraOk({ status: d.status, ano: d.ano }); if (!l || d.status == null) return slidesJson({ erro: 'status de leitura inválido' }, 400);
      await bibSchema(env, url);
      const r = await env.DB.prepare('UPDATE biblioteca_livros SET leitura = ?, lido_ano = ? WHERE id = ?').bind(l.status, l.ano, id).run();
      if (!r.meta || !r.meta.changes) return slidesJson({ erro: 'livro não encontrado' }, 404);
      return slidesJson({ ok: true, id, ...l });
    }
    // apagar um livro (definitivo; a confirmação fica na página). O código fica livre: se era o último, o próximo cadastro reusa.
    if (request.method === 'POST' && rota === 'apagar') {
      if (!/application\/json/.test(request.headers.get('content-type') || '')) return slidesJson({ erro: 'envie JSON' }, 415);
      let d; try { d = JSON.parse((await request.text()).slice(0, 500)); } catch (e) { return slidesJson({ erro: 'JSON inválido' }, 400); }
      const id = String((d && d.id) || ''); if (!/^B-\d{3,6}$/.test(id)) return slidesJson({ erro: 'livro inválido' }, 400);
      await bibSchema(env, url);
      const l = await env.DB.prepare('SELECT dados FROM biblioteca_livros WHERE id = ?').bind(id).first();
      if (!l) return slidesJson({ erro: 'livro não encontrado' }, 404);
      console.log('biblioteca apagou', id, l.dados.slice(0, 300));
      await env.DB.prepare('DELETE FROM biblioteca_livros WHERE id = ?').bind(id).run();
      return slidesJson({ ok: true, id });
    }
    if (request.method === 'POST' && rota === 'livro') {
      if (!/application\/json/.test(request.headers.get('content-type') || '')) return slidesJson({ erro: 'envie JSON' }, 415);
      const corpo = await request.text(); if (corpo.length > 20000) return slidesJson({ erro: 'livro grande demais' }, 413);
      let d; try { d = JSON.parse(corpo); } catch (e) { return slidesJson({ erro: 'JSON inválido' }, 400); }
      await bibSchema(env, url);
      const r = await bibSalvar(env, d && d.livro, d && d.leitura);
      return slidesJson(r.corpo, r.status);
    }
    return slidesJson({ erro: 'rota desconhecida' }, 404);
  } catch (e) {
    console.error('biblioteca', e);
    return slidesJson({ erro: 'falha na biblioteca' }, 500);
  }
}

async function apiSinais(request, env, url) {
  if (!env.DB) return slidesJson({ erro: 'banco não ligado ao Worker' }, 503);
  const rota = url.pathname.slice('/api/sinais/'.length).replace(/\/+$/, '');
  const db = env.DB;
  try {
    await sinaisSchema(db);
    // ---- rotas abertas ----
    if (request.method === 'GET' && rota === 'publico') return slidesJson(await snPublico(db), 200, { 'cache-control': 'public, max-age=30' });
    if (request.method === 'GET' && rota.startsWith('img/')) {
      const cod = decodeURIComponent(rota.slice(4));
      if (!snCodOk(cod) || snPrefixo(cod) !== 'IMG') return slidesJson({ erro: 'código inválido' }, 400);
      const r = await db.prepare('SELECT dados, estado FROM sinais_blocos WHERE id = ?').bind(cod).first();
      if (!r) return slidesJson({ erro: 'não encontrada' }, 404);
      const pub = await snPublico(db);
      const visivel = r.estado !== 'arquivado' && pub.blocos.some(b => b.id === cod);
      if (!visivel && !(env.EDITOR_CHAVE && await slidesChaveOk(request, env))) return slidesJson({ erro: 'não encontrada' }, 404);
      const d = JSON.parse(r.dados);
      if (d.chave && env.IMAGENS) {
        const obj = await env.IMAGENS.get(d.chave);
        if (!obj) return slidesJson({ erro: 'arquivo não encontrado' }, 404);
        return new Response(obj.body, { headers: { 'content-type': d.tipo_mime || 'image/jpeg', 'cache-control': visivel ? 'public, max-age=86400' : 'private, no-store', 'x-content-type-options': 'nosniff' } });
      }
      if (d.url && d.url.startsWith('/')) return Response.redirect(url.origin + d.url, 302);
      return slidesJson({ erro: 'sem arquivo' }, 404);
    }
    // ---- daqui em diante, só com a chave ----
    if (!env.EDITOR_CHAVE) return slidesJson({ erro: 'chave de edição não configurada no Worker' }, 503);
    if (!(await slidesChaveOk(request, env))) return slidesJson({ erro: 'chave inválida' }, 401);
    const agora = new Date().toISOString();

    if (request.method === 'GET' && rota === 'ping') return slidesJson({ ok: true, ia: !!env.AI, imagens: !!env.IMAGENS });

    if (request.method === 'GET' && rota === 'tudo') {
      const blocos = (await db.prepare('SELECT id, tipo, estado, dados, criado, atualizado FROM sinais_blocos').all()).results.map(r => ({ ...r, dados: JSON.parse(r.dados) }));
      const relacoes = (await db.prepare('SELECT id, de, para, tipo, origem, dados FROM sinais_relacoes').all()).results.map(r => ({ ...r, dados: JSON.parse(r.dados) }));
      const listas = {}; for (const l of (await db.prepare('SELECT id, dados FROM sinais_listas').all()).results) listas[l.id] = JSON.parse(l.dados);
      return slidesJson({ schema: 'gira-sinais', version: 1, blocos, relacoes, listas, em: agora });
    }

    if (request.method === 'GET' && rota.startsWith('versoes/')) {
      const cod = rota.slice(8); if (!snCodOk(cod)) return slidesJson({ erro: 'código inválido' }, 400);
      const { results } = await db.prepare('SELECT id, dados, atualizado FROM sinais_versoes WHERE codigo = ? ORDER BY atualizado DESC LIMIT 100').bind(cod).all();
      return slidesJson({ versoes: results.map(r => ({ id: r.id, em: r.atualizado, ...JSON.parse(r.dados) })) });
    }

    if (request.method === 'POST' && rota === 'bloco') {
      const corpo = await request.json();
      const tipo = SN_TIPOS_PT[String(corpo.tipo || '').toLowerCase()] || corpo.tipo;
      if (!SN_CAMPOS[tipo]) return slidesJson({ erro: 'tipo desconhecido' }, 400);
      const mapa = await snMapaExistentes(db);
      const v = snValidar(tipo, corpo.dados, c => mapa.has(c));
      if (v.erros.length) return slidesJson({ erro: 'dados inválidos', erros: v.erros }, 400);
      if (tipo === 'apontamento' && !mapa.has(v.dados.contexto)) return slidesJson({ erro: 'apontamento precisa de contexto existente' }, 400);
      const [cod] = await snProximosCodigos(db, SN_PREFIXO[tipo], 1);
      await snTraduzirBloco(env, tipo, v.dados, null);
      const estado = snEstadoFinal(corpo.estado, v.faltando, tipo);
      const ops = [db.prepare('INSERT INTO sinais_blocos (id, tipo, estado, dados, criado, atualizado) VALUES (?, ?, ?, ?, ?, ?)').bind(cod, tipo, estado, JSON.stringify(v.dados), agora, agora), ...(await snRelacoesOps(db, cod, tipo, v.dados, agora))];
      for (let i = 0; i < ops.length; i += 50) await db.batch(ops.slice(i, i + 50));
      return slidesJson({ ok: true, codigo: cod, estado, faltando: v.faltando, dados: v.dados, criado: agora, atualizado: agora });
    }

    if (request.method === 'PUT' && rota.startsWith('bloco/')) {
      const cod = rota.slice(6); if (!snCodOk(cod)) return slidesJson({ erro: 'código inválido' }, 400);
      const corpo = await request.json();
      const atual = await db.prepare('SELECT tipo, estado, dados, atualizado FROM sinais_blocos WHERE id = ?').bind(cod).first();
      if (!atual) return slidesJson({ erro: 'não encontrado' }, 404);
      if (corpo.base && corpo.base !== atual.atualizado) return slidesJson({ erro: 'o bloco mudou desde que você abriu', atualizado: atual.atualizado }, 409);
      const mapa = await snMapaExistentes(db);
      const v = snValidar(atual.tipo, corpo.dados, c => mapa.has(c) && c !== cod);
      if (v.erros.length) return slidesJson({ erro: 'dados inválidos', erros: v.erros }, 400);
      const antigo = JSON.parse(atual.dados);
      if (atual.estado === 'publico') { const novosF = snNovasFaltas(atual.tipo, antigo, v.faltando, c => mapa.has(c)); if (novosF.length) return slidesJson({ erro: 'bloco público não pode ficar incompleto', faltando: novosF }, 400); }
      await snTraduzirBloco(env, atual.tipo, v.dados, antigo);
      let estado = atual.estado;
      if (corpo.estado) estado = snEstadoFinal(corpo.estado, v.faltando, atual.tipo);
      else if (estado === 'rascunho' && !v.faltando.length) estado = 'salvo';
      else if (estado === 'salvo' && v.faltando.length) estado = 'rascunho';
      if (SN_PUB_AUTO.has(atual.tipo) && !v.faltando.length && estado !== 'arquivado') estado = 'publico';
      const ops = [
        db.prepare('INSERT INTO sinais_versoes (id, codigo, dados, atualizado) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO NOTHING').bind(`${cod}@${atual.atualizado}`, cod, JSON.stringify({ estado: atual.estado, dados: antigo }), atual.atualizado),
        db.prepare('UPDATE sinais_blocos SET dados = ?, estado = ?, atualizado = ? WHERE id = ?').bind(JSON.stringify(v.dados), estado, agora, cod),
        ...(await snRelacoesOps(db, cod, atual.tipo, v.dados, agora)),
      ];
      for (let i = 0; i < ops.length; i += 50) await db.batch(ops.slice(i, i + 50));
      return slidesJson({ ok: true, codigo: cod, estado, faltando: v.faltando, dados: v.dados, atualizado: agora });
    }

    if (request.method === 'POST' && rota === 'estado') {
      const corpo = await request.json();
      const alvo = String(corpo.estado || '');
      if (!SN_ESTADOS.includes(alvo)) return slidesJson({ erro: 'estado: ' + SN_ESTADOS.join(' | ') }, 400);
      const mapa = await snMapaExistentes(db);
      const res = [], ops = [];
      for (const cod of [...new Set(snLista(corpo.codigos))].slice(0, 500)) {
        const r = mapa.get(cod); if (!r) { res.push({ codigo: cod, ok: false, erro: 'não existe' }); continue; }
        const d = JSON.parse(r.dados), v = snValidar(r.tipo, d, c => mapa.has(c));
        if (alvo === 'publico' && r.tipo === 'apontamento') { res.push({ codigo: cod, ok: false, erro: 'apontamento nunca é público' }); continue; }
        if ((alvo === 'publico' || alvo === 'salvo') && v.faltando.length) { res.push({ codigo: cod, ok: false, erro: 'incompleto', faltando: v.faltando }); continue; }
        if (r.estado === alvo) { res.push({ codigo: cod, ok: true, estado: alvo }); continue; }
        ops.push(db.prepare('INSERT INTO sinais_versoes (id, codigo, dados, atualizado) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO NOTHING').bind(`${cod}@${r.atualizado}`, cod, JSON.stringify({ estado: r.estado, dados: d }), r.atualizado));
        ops.push(db.prepare('UPDATE sinais_blocos SET estado = ?, atualizado = ? WHERE id = ?').bind(alvo, agora, cod));
        res.push({ codigo: cod, ok: true, estado: alvo });
      }
      for (let i = 0; i < ops.length; i += 50) await db.batch(ops.slice(i, i + 50));
      return slidesJson({ ok: true, resultados: res, atualizado: agora });
    }

    if (request.method === 'POST' && rota === 'lote') return slidesJson(await snLote(db, env, await request.json(), agora));

    // POST apagar {codigos[], simular?} -> deleta de verdade (o código fica livre para um bloco novo).
    // Tira o código dos campos de quem aponta para ele (versionando), refaz as relações, apaga versões e o arquivo no R2.
    // Quem fica incompleto volta a rascunho (sai do público).
    if (request.method === 'POST' && rota === 'apagar') {
      const corpo = await request.json();
      const alvo = new Set(snLista(corpo.codigos).filter(snCodOk).slice(0, 200));
      const mapa = await snMapaExistentes(db);
      const apagar = [...alvo].filter(c => mapa.has(c));
      const afetados = [];
      for (const [id, r] of mapa) {
        if (alvo.has(id)) continue;
        const d = JSON.parse(r.dados), C = SN_CAMPOS[r.tipo]; if (!C) continue;
        const campos = [];
        for (const f of Object.keys(C.refs)) if (snLista(d[f]).some(c => alvo.has(c))) { d[f] = snLista(d[f]).filter(c => !alvo.has(c)); campos.push(f); }
        for (const f of Object.keys(C.ref1)) if (alvo.has(d[f])) { delete d[f]; campos.push(f); }
        if (r.tipo === 'apontamento' && alvo.has(d.contexto)) { afetados.push({ codigo: id, tipo: r.tipo, campos: ['contexto'], apagado_junto: true }); apagar.push(id); continue; }
        if (!campos.length) continue;
        const existeDepois = c => mapa.has(c) && !alvo.has(c);
        const v = snValidar(r.tipo, d, existeDepois);
        // só sai do público/salvo se a deleção criar falta nova (falta antiga, como STEEP da base inicial, não conta)
        const antes = new Set(snValidar(r.tipo, JSON.parse(r.dados), c => mapa.has(c)).faltando);
        const novas = v.faltando.filter(f => !antes.has(f));
        const estado = novas.length && (r.estado === 'publico' || r.estado === 'salvo') ? 'rascunho' : r.estado;
        afetados.push({ codigo: id, tipo: r.tipo, campos, estado_antes: r.estado, estado, faltando: v.faltando, _d: v.dados, _r: r });
      }
      const resumo = afetados.map(({ _d, _r, ...x }) => x);
      if (corpo.simular) return slidesJson({ ok: true, simulado: true, apagar, afetados: resumo });
      const ops = [];
      for (const a of afetados) {
        if (a.apagado_junto) continue;
        ops.push(db.prepare('INSERT INTO sinais_versoes (id, codigo, dados, atualizado) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO NOTHING').bind(`${a.codigo}@${a._r.atualizado}`, a.codigo, JSON.stringify({ estado: a._r.estado, dados: JSON.parse(a._r.dados) }), a._r.atualizado));
        ops.push(db.prepare('UPDATE sinais_blocos SET dados = ?, estado = ?, atualizado = ? WHERE id = ?').bind(JSON.stringify(a._d), a.estado, agora, a.codigo));
      }
      for (const c of apagar) {
        ops.push(db.prepare('DELETE FROM sinais_blocos WHERE id = ?').bind(c));
        ops.push(db.prepare('DELETE FROM sinais_relacoes WHERE de = ? OR para = ? OR origem = ?').bind(c, c, c));
        ops.push(db.prepare('DELETE FROM sinais_versoes WHERE codigo = ?').bind(c));
      }
      for (let i = 0; i < ops.length; i += 50) await db.batch(ops.slice(i, i + 50));
      const rops = [];
      for (const a of afetados) if (!a.apagado_junto) rops.push(...(await snRelacoesOps(db, a.codigo, a.tipo, a._d, agora)));
      for (let i = 0; i < rops.length; i += 50) await db.batch(rops.slice(i, i + 50));
      // arquivo da imagem no R2 (só o que foi subido; imagem por endereço não tem arquivo)
      for (const c of apagar) { const r = mapa.get(c); if (r?.tipo === 'imagem' && env.IMAGENS) { const ch = JSON.parse(r.dados).chave; if (ch && /^sinais\//.test(ch)) await env.IMAGENS.delete(ch); } }
      return slidesJson({ ok: true, apagados: apagar, afetados: resumo, atualizado: agora });
    }

    if (request.method === 'POST' && rota === 'semente') {
      const n = await db.prepare('SELECT COUNT(*) AS n FROM sinais_blocos').first();
      if (n && n.n > 0) return slidesJson({ erro: 'o banco já tem blocos; a semente só entra num banco vazio' }, 409);
      const r = await env.ASSETS.fetch(new Request(url.origin + '/lab/sinais/semente.json'));
      if (!r.ok) return slidesJson({ erro: 'semente não encontrada' }, 404);
      const s = await r.json(), ops = [];
      for (const b of s.blocos || []) {
        if (!snCodOk(b.id) || !SN_CAMPOS[b.tipo]) continue;
        const estado = b.tipo === 'apontamento' ? 'salvo' : b.estado || (b.publico ? 'publico' : 'salvo');
        ops.push(db.prepare('INSERT INTO sinais_blocos (id, tipo, estado, dados, criado, atualizado) VALUES (?, ?, ?, ?, ?, ?)').bind(b.id, b.tipo, estado, JSON.stringify(b.dados || {}), b.criado || agora.slice(0, 10), b.atualizado || agora.slice(0, 10)));
        for (const x of snDerivar(b.id, b.tipo, b.dados || {})) ops.push(db.prepare('INSERT INTO sinais_relacoes (id, de, para, tipo, origem, dados, atualizado) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING').bind(x.id, x.de, x.para, x.tipo, b.id, '{}', agora));
      }
      for (const [id, itens] of Object.entries(s.listas || {})) ops.push(db.prepare('INSERT INTO sinais_listas (id, dados, atualizado) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET dados = excluded.dados, atualizado = excluded.atualizado').bind(id, JSON.stringify(itens), agora));
      for (let i = 0; i < ops.length; i += 50) await db.batch(ops.slice(i, i + 50));
      return slidesJson({ ok: true, gravados: ops.length });
    }

    if (request.method === 'PUT' && rota.startsWith('relacao/')) {
      const id = decodeURIComponent(rota.slice(8)), corpo = await request.json();
      const r = await db.prepare('SELECT id FROM sinais_relacoes WHERE id = ?').bind(id).first();
      if (!r) return slidesJson({ erro: 'relação não existe' }, 404);
      const porque = snTexto(corpo.porque);
      await db.prepare('UPDATE sinais_relacoes SET dados = ?, atualizado = ? WHERE id = ?').bind(JSON.stringify(porque ? { porque } : {}), agora, id).run();
      return slidesJson({ ok: true });
    }

    if (request.method === 'PUT' && rota.startsWith('listas/')) {
      const id = rota.slice(7); if (!['tipo_fonte', 'subtipo_aat', 'tipo_ator'].includes(id)) return slidesJson({ erro: 'lista desconhecida' }, 400);
      const corpo = await request.json();
      const itens = snLista(corpo.itens).filter(i => i && i.valor && i.pt).map(i => ({ valor: String(i.valor).slice(0, 60), pt: String(i.pt).slice(0, 120), en: String(i.en || '').slice(0, 120) })).slice(0, 200);
      await db.prepare('INSERT INTO sinais_listas (id, dados, atualizado) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET dados = excluded.dados, atualizado = excluded.atualizado').bind(id, JSON.stringify(itens), agora).run();
      return slidesJson({ ok: true, itens });
    }

    if (request.method === 'POST' && rota.startsWith('traduzir/')) {
      const cod = rota.slice(9); if (!snCodOk(cod)) return slidesJson({ erro: 'código inválido' }, 400);
      const corpo = await request.json().catch(() => ({}));
      const r = await db.prepare('SELECT tipo, dados FROM sinais_blocos WHERE id = ?').bind(cod).first();
      if (!r) return slidesJson({ erro: 'não encontrado' }, 404);
      const d = JSON.parse(r.dados);
      if (corpo.forcar) for (const f of SN_CAMPOS[r.tipo].texto) if (d[f]) d[f].en_status = 'auto';
      await snTraduzirBloco(env, r.tipo, d, corpo.forcar ? null : d, !!corpo.forcar);
      await db.prepare('UPDATE sinais_blocos SET dados = ?, atualizado = ? WHERE id = ?').bind(JSON.stringify(d), agora, cod).run();
      return slidesJson({ ok: true, dados: d, atualizado: agora });
    }

    if (request.method === 'POST' && rota === 'imagem') {
      if (!env.IMAGENS) return slidesJson({ erro: 'armazenamento de imagens não ligado' }, 503);
      const form = await request.formData();
      const arq = form.get('arquivo');
      if (!arq || typeof arq === 'string') return slidesJson({ erro: 'envie o arquivo' }, 400);
      if (arq.size > SN_IMG_MAX) return slidesJson({ erro: 'imagem acima de 8 MB' }, 413);
      const bytes = new Uint8Array(await arq.arrayBuffer());
      const mime = snMimeImagem(bytes);
      if (!mime) return slidesJson({ erro: 'formato aceito: JPEG, PNG, WebP ou GIF' }, 415);
      const credito = String(form.get('credito') || '').trim();
      if (!credito) return slidesJson({ erro: 'crédito é obrigatório' }, 400);
      const [cod] = await snProximosCodigos(db, 'IMG', 1);
      const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }[mime];
      const chave = `sinais/${cod}.${ext}`;
      await env.IMAGENS.put(chave, bytes, { httpMetadata: { contentType: mime } });
      const mapa = await snMapaExistentes(db);
      const v = snValidar('imagem', { chave, tipo_mime: mime, credito, fonte: form.get('fonte') || '', fonte_url: form.get('fonte_url') || '', titulo: form.get('titulo') || '', legenda: form.get('legenda') || '' }, c => mapa.has(c));
      if (v.erros.length) { await env.IMAGENS.delete(chave); return slidesJson({ erro: 'dados inválidos', erros: v.erros }, 400); }
      await snTraduzirBloco(env, 'imagem', v.dados, null);
      const ops = [db.prepare('INSERT INTO sinais_blocos (id, tipo, estado, dados, criado, atualizado) VALUES (?, ?, ?, ?, ?, ?)').bind(cod, 'imagem', 'salvo', JSON.stringify(v.dados), agora, agora), ...(await snRelacoesOps(db, cod, 'imagem', v.dados, agora))];
      await db.batch(ops);
      return slidesJson({ ok: true, codigo: cod, dados: v.dados, estado: 'salvo', criado: agora, atualizado: agora });
    }

    if (request.method === 'GET' && rota === 'exportar') {
      const pedidos = (url.searchParams.get('codigos') || '').split(',').filter(snCodOk);
      const mapa = await snMapaExistentes(db);
      const cods = pedidos.length ? pedidos : [...mapa.keys()];
      const blocos = cods.filter(c => mapa.has(c)).map(c => { const r = mapa.get(c); return { codigo: c, tipo: r.tipo, estado: r.estado, dados: JSON.parse(r.dados) }; });
      return slidesJson({ formato: 'gira-sinais', versao: 1, exportado_em: agora, blocos });
    }

    return slidesJson({ erro: 'rota desconhecida' }, 404);
  } catch (e) {
    console.error('sinais', e);
    return slidesJson({ erro: 'falha no servidor' }, 500);
  }
}

// um bloco público pode continuar com faltas que já tinha (ex.: base inicial sem STEEP), mas não ganhar faltas novas
function snNovasFaltas(tipo, antigo, faltando, existe) {
  const antes = new Set(snValidar(tipo, antigo, existe).faltando);
  return faltando.filter(f => !antes.has(f));
}

function snMimeImagem(b) {
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return 'image/png';
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return 'image/gif';
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
  return null;
}

// Lote "gira-sinais": cria e atualiza vários blocos de uma vez, ligando-os entre si.
// { formato:'gira-sinais', versao:1, simular?:bool, criar_tags?:bool, blocos:[
//     { ref:'@paper', tipo:'fonte', estado?:'rascunho|salvo|publico', dados:{...} },     -> bloco novo, chamado de @paper no lote
//     { codigo:'SNL-0002', dados:{ evidencias:['+@ev1'] } }                             -> atualiza um existente
// ]}
// Nas referências vale código (FNT-0001), ref do lote (@paper) ou nome (atores e tags, por nome).
// Num bloco existente, campos de lista aceitam '+X' (acrescenta) e '-X' (tira); sem sinal, a lista é trocada.
async function snLote(db, env, corpo, agora) {
  const avisos = [], erros = [];
  if (!corpo || corpo.formato !== 'gira-sinais') return { ok: false, erros: ['formato precisa ser "gira-sinais"'] };
  const itens = snLista(corpo.blocos).slice(0, 500);
  const mapa = await snMapaExistentes(db);
  // nomes de atores e tags já existentes
  const porNome = { ATR: new Map(), TAG: new Map() };
  const norm = s => String(s || '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
  for (const [id, r] of mapa) { const d = JSON.parse(r.dados); if (r.tipo === 'ator') porNome.ATR.set(norm(d.nome), id); if (r.tipo === 'tag') porNome.TAG.set(norm(d.nome?.pt), id); }
  // 1) códigos para os novos (por tipo, em sequência)
  const novos = itens.filter(i => !i.codigo);
  const refs = new Map(), reservados = new Set();
  const porTipo = {};
  for (const i of novos) {
    const tipo = SN_TIPOS_PT[String(i.tipo || '').toLowerCase()] || i.tipo;
    if (!SN_CAMPOS[tipo]) { erros.push(`${i.ref || '(sem ref)'}: tipo desconhecido "${i.tipo}"`); continue; }
    i._tipo = tipo; (porTipo[tipo] ||= []).push(i);
  }
  for (const [tipo, lista] of Object.entries(porTipo)) {
    const cods = await snProximosCodigos(db, SN_PREFIXO[tipo], lista.length, reservados);
    lista.forEach((i, k) => { i._cod = cods[k]; if (i.ref) { if (refs.has(i.ref)) erros.push(`ref repetida: ${i.ref}`); refs.set(i.ref, cods[k]); } });
  }
  // atores e tags pedidos por nome que não existem: atores são criados; tags só com criar_tags
  const extras = [];
  const resolver = (x, pre) => {
    x = String(x).trim();
    if (snCodOk(x)) return x;
    if (x.startsWith('@')) { if (refs.has(x)) return refs.get(x); erros.push(`referência ${x} não definida no lote`); return null; }
    if (pre === 'ATR' || pre === 'TAG') {
      const k = norm(x); if (porNome[pre].has(k)) return porNome[pre].get(k);
      if (pre === 'TAG' && !corpo.criar_tags) { avisos.push(`tag "${x}" não existe (use criar_tags: true para criar)`); return null; }
      const tipo = pre === 'ATR' ? 'ator' : 'tag';
      extras.push({ _tipo: tipo, _nome: x }); porNome[pre].set(k, '?' + extras.length); return '?' + extras.length;
    }
    erros.push(`referência inválida: "${x}"`); return null;
  };
  const campoRef = (tipo, f) => SN_CAMPOS[tipo].refs[f] || SN_CAMPOS[tipo].ref1[f];
  const prepararDados = (tipo, dados, anterior) => {
    const d = { ...(anterior || {}), ...(dados || {}) };
    for (const f of [...Object.keys(SN_CAMPOS[tipo].refs), ...Object.keys(SN_CAMPOS[tipo].ref1)]) {
      if (!(f in (dados || {}))) continue;
      const pre = campoRef(tipo, f), um = f in SN_CAMPOS[tipo].ref1;
      if (um) { d[f] = dados[f] ? resolver(dados[f], pre) : undefined; continue; }
      const vals = snLista(dados[f]).map(String), delta = vals.some(v => /^[+-]/.test(v));
      let base = delta ? snLista(anterior?.[f]) : [];
      for (const v of vals) {
        const sinal = /^[+-]/.test(v) ? v[0] : '+', cod = resolver(v.replace(/^[+-]/, ''), pre);
        if (!cod) continue;
        base = sinal === '-' ? base.filter(c => c !== cod) : [...base, cod];
      }
      d[f] = [...new Set(base)];
    }
    // listas controladas: aceita o rótulo em vez do valor
    return d;
  };
  // códigos para os extras
  const plano = [];
  for (const i of novos) if (i._cod) plano.push({ cod: i._cod, tipo: i._tipo, novo: true, estadoPedido: i.estado, dados: prepararDados(i._tipo, i.dados, null), ref: i.ref });
  for (const i of itens.filter(i => i.codigo)) {
    const r = mapa.get(i.codigo); if (!r) { erros.push(`${i.codigo}: não existe`); continue; }
    plano.push({ cod: i.codigo, tipo: r.tipo, novo: false, estadoPedido: i.estado, antigo: JSON.parse(r.dados), dados: prepararDados(r.tipo, i.dados, JSON.parse(r.dados)), base: r });
  }
  const contaExtra = { ator: 0, tag: 0 };
  for (const [tipo, n] of Object.entries(extras.reduce((a, x) => (a[x._tipo] = (a[x._tipo] || 0) + 1, a), {}))) {
    const cods = await snProximosCodigos(db, SN_PREFIXO[tipo], n, reservados);
    extras.filter(x => x._tipo === tipo).forEach((x, k) => { x._cod = cods[k]; });
  }
  const trocaExtra = v => typeof v === 'string' && v.startsWith('?') ? extras[+v.slice(1) - 1]._cod : v;
  for (const p of plano) for (const [f, val] of Object.entries(p.dados)) p.dados[f] = Array.isArray(val) ? val.map(trocaExtra) : trocaExtra(val);
  for (const x of extras) plano.push({ cod: x._cod, tipo: x._tipo, novo: true, estadoPedido: 'salvo', dados: x._tipo === 'ator' ? { nome: x._nome, tipo_ator: '' } : { nome: { pt: x._nome } }, extra: true });
  // listas controladas por rótulo
  const listas = {}; for (const l of (await db.prepare('SELECT id, dados FROM sinais_listas').all()).results) listas[l.id] = JSON.parse(l.dados);
  const valorLista = (nome, v) => { if (!v) return v; const L = listas[nome] || []; const k = norm(v); const it = L.find(x => norm(x.valor) === k || norm(x.pt) === k || norm(x.en) === k); if (!it) avisos.push(`${nome}: "${v}" não está na lista controlada`); return it ? it.valor : v; };
  for (const p of plano) {
    if (p.tipo === 'fonte' && p.dados.tipo_fonte) p.dados.tipo_fonte = valorLista('tipo_fonte', p.dados.tipo_fonte);
    if (p.tipo === 'ator' && p.dados.tipo_ator) p.dados.tipo_ator = valorLista('tipo_ator', p.dados.tipo_ator);
    if (p.tipo === 'ato_artefato' && p.dados.subtipos) p.dados.subtipos = snLista(p.dados.subtipos).map(s => valorLista('subtipo_aat', s));
    if (p.tipo === 'fonte' && !p.dados.consultado_em && p.novo) p.dados.consultado_em = agora.slice(0, 10);
  }
  // possíveis repetidos: mesmo tipo + mesmo título/nome (sem acento, sem caixa), ou fonte com o mesmo link — contra o banco e dentro do lote
  const chaveRep = (tipo, d) => { const t = norm(d.titulo?.pt ?? d.titulo ?? d.nome?.pt ?? d.nome ?? '').replace(/\s+/g, ' '); return t ? tipo + '|' + t : null; };
  const chaveUrl = u => u ? 'url|' + String(u).toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/[#?].*$/, '').replace(/\/+$/, '') : null;
  const jaVisto = new Map();
  for (const [id, r] of mapa) { if (r.estado === 'arquivado') continue; const d = JSON.parse(r.dados); for (const k of [chaveRep(r.tipo, d), r.tipo === 'fonte' ? chaveUrl(d.url) : null]) if (k && !jaVisto.has(k)) jaVisto.set(k, id); }
  for (const p of plano) {
    if (!p.novo || p.extra) continue;
    const ks = [chaveRep(p.tipo, p.dados), p.tipo === 'fonte' ? chaveUrl(p.dados.url) : null].filter(Boolean);
    const hit = ks.map(k => jaVisto.get(k)).find(Boolean);
    if (hit) { p.repetido = hit; avisos.push(`${p.ref || p.cod}: parece repetido de ${hit} (${ks.some(k => k.startsWith('url|') && jaVisto.get(k) === hit) ? 'mesmo link' : 'mesmo título'})`); }
    ks.forEach(k => { if (!jaVisto.has(k)) jaVisto.set(k, p.ref || p.cod); });
  }
  // 2) validar tudo contra o banco + o próprio lote
  const noLote = new Set(plano.map(p => p.cod));
  const existe = c => mapa.has(c) || noLote.has(c);
  for (const p of plano) {
    const v = snValidar(p.tipo, p.dados, existe);
    p.dados = v.dados; p.faltando = v.faltando;
    v.erros.forEach(e => erros.push(`${p.ref || p.cod}: ${e}`));
    if (!p.novo && p.base.estado === 'publico') { const nf = snNovasFaltas(p.tipo, p.antigo, v.faltando, existe); if (nf.length) erros.push(`${p.cod}: público não pode ficar incompleto (${nf.join(', ')})`); }
    p.estado = p.novo ? snEstadoFinal(p.estadoPedido || 'salvo', v.faltando, p.tipo) : (p.estadoPedido ? snEstadoFinal(p.estadoPedido, v.faltando, p.tipo) : (p.base.estado === 'rascunho' && !v.faltando.length ? 'salvo' : p.base.estado === 'salvo' && v.faltando.length ? 'rascunho' : p.base.estado));
    if (SN_PUB_AUTO.has(p.tipo) && !v.faltando.length && p.estado !== 'arquivado') p.estado = 'publico';
  }
  const resumo = plano.map(p => ({ codigo: p.cod, ref: p.ref, tipo: p.tipo, acao: p.novo ? 'criar' : 'atualizar', estado: p.estado, faltando: p.faltando, titulo: (p.dados.titulo?.pt ?? p.dados.titulo ?? p.dados.nome?.pt ?? p.dados.nome ?? p.dados.nota ?? '').toString().slice(0, 140), automatico: !!p.extra, repetido: p.repetido || null }));
  if (erros.length || corpo.simular) return { ok: !erros.length, simulado: !!corpo.simular, erros, avisos, blocos: resumo };
  // 3) gravar
  const ops = [];
  for (const p of plano) {
    await snTraduzirBloco(env, p.tipo, p.dados, p.antigo || null, false, corpo.traduzir === false);
    if (p.novo) ops.push(db.prepare('INSERT INTO sinais_blocos (id, tipo, estado, dados, criado, atualizado) VALUES (?, ?, ?, ?, ?, ?)').bind(p.cod, p.tipo, p.estado, JSON.stringify(p.dados), agora, agora));
    else {
      ops.push(db.prepare('INSERT INTO sinais_versoes (id, codigo, dados, atualizado) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO NOTHING').bind(`${p.cod}@${p.base.atualizado}`, p.cod, JSON.stringify({ estado: p.base.estado, dados: p.antigo }), p.base.atualizado));
      ops.push(db.prepare('UPDATE sinais_blocos SET dados = ?, estado = ?, atualizado = ? WHERE id = ?').bind(JSON.stringify(p.dados), p.estado, agora, p.cod));
    }
  }
  for (let i = 0; i < ops.length; i += 50) await db.batch(ops.slice(i, i + 50));
  const rops = [];
  for (const p of plano) rops.push(...(await snRelacoesOps(db, p.cod, p.tipo, p.dados, agora)));
  for (let i = 0; i < rops.length; i += 50) await db.batch(rops.slice(i, i + 50));
  // blocos com texto marcado para traduzir (o editor chama traduzir/COD um a um e mostra o progresso)
  const aTraduzir = plano.filter(p => JSON.stringify(p.dados).includes('"en_status":"pendente"')).map(p => p.cod);
  return { ok: true, erros, avisos, blocos: resumo, criados: Object.fromEntries([...refs]), a_traduzir: aTraduzir, em: agora };
}

// ---------- gira OS · documentos de sistema (R2 os-docs) ----------
//   GET  /api/os/docs                       -> { docs: [{produto, nome, tamanho, atualizado}] }
//   GET  /api/os/docs/<produto>/<nome>.md|.json -> o texto (text/markdown ou application/json)
//   POST /api/os/docs          {produto, nome, texto} -> grava (mesmo nome substitui)
//   POST /api/os/docs/apagar   {produto, nome}        -> apaga
const OS_DOC_PRODUTO = /^[a-z0-9][a-z0-9-]{0,40}$/;
const OS_DOC_NOME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,90}\.(md|json)$/;
const osDocTipo = nome => nome.endsWith('.json') ? 'application/json; charset=utf-8' : 'text/markdown; charset=utf-8';
const OS_DOC_MAX = 1000000;

async function osDocs(request, env, rota) {
  if (!env.DOCS) return slidesJson({ erro: 'armazenamento de documentos não ligado' }, 503);
  if (request.method === 'GET' && rota === 'docs') {
    const docs = []; let cursor;
    do {
      const r = await env.DOCS.list({ cursor, limit: 1000 });
      for (const o of r.objects) {
        const i = o.key.indexOf('/'); if (i < 1) continue;
        docs.push({ produto: o.key.slice(0, i), nome: o.key.slice(i + 1), tamanho: o.size, atualizado: o.uploaded });
      }
      cursor = r.truncated ? r.cursor : undefined;
    } while (cursor);
    return slidesJson({ docs });
  }
  if (request.method === 'GET') {
    const partes = rota.slice('docs/'.length).split('/').map(p => { try { return decodeURIComponent(p); } catch (e) { return ''; } });
    if (partes.length !== 2 || !OS_DOC_PRODUTO.test(partes[0]) || !OS_DOC_NOME.test(partes[1])) return slidesJson({ erro: 'documento inválido' }, 400);
    const obj = await env.DOCS.get(partes[0] + '/' + partes[1]);
    if (!obj) return slidesJson({ erro: 'não encontrado' }, 404);
    return new Response(obj.body, { headers: { 'content-type': osDocTipo(partes[1]), 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
  }
  if (request.method === 'POST' && (rota === 'docs' || rota === 'docs/apagar')) {
    const c = await request.json().catch(() => ({}));
    if (!OS_DOC_PRODUTO.test(c.produto || '') || !OS_DOC_NOME.test(c.nome || '')) return slidesJson({ erro: 'use minúsculas, números e hífens no produto, e um nome terminado em .md ou .json' }, 400);
    const chave = c.produto + '/' + c.nome;
    if (rota === 'docs/apagar') { await env.DOCS.delete(chave); return slidesJson({ ok: true }); }
    if (typeof c.texto !== 'string') return slidesJson({ erro: 'envie o texto' }, 400);
    if (c.texto.length > OS_DOC_MAX) return slidesJson({ erro: 'documento grande demais' }, 413);
    if (c.nome.endsWith('.json')) { try { JSON.parse(c.texto); } catch (e) { return slidesJson({ erro: 'JSON inválido' }, 400); } }
    await env.DOCS.put(chave, c.texto, { httpMetadata: { contentType: osDocTipo(c.nome) } });
    return slidesJson({ ok: true, produto: c.produto, nome: c.nome, tamanho: new TextEncoder().encode(c.texto).length });
  }
  return slidesJson({ erro: 'rota desconhecida' }, 404);
}

// Criador de HQ (/lab/hq/): gera e guarda as imagens dos quadros, com seletor de modelos.
// Tudo pede a chave de edição. A única exceção é ref/<senha>: o provedor de imagem precisa baixar a referência,
// então ela ganha um endereço sorteado que só existe durante a geração.
//   GET  /api/hq/livros           -> ABERTA: as HQs para leitura (com a chave, também as versões guardadas)
//   GET  /api/hq/livro/<hq>/<versão>/<n>.jpg | m<n>.jpg | hq.pdf -> ABERTA só para a versão que está para leitura
//   POST /api/hq/livro/comecar | arquivo | pronto | publicar | voltar | retirar | apagar
//   GET  /api/hq/notas[/<hq>] · POST nota | nota/apagar | marca -> revisão e páginas amadas ou marcadas
//   GET  /api/hq/ping             -> confere a chave
//   GET  /api/hq/modelos          -> modelos do seletor e seus limites
//   POST /api/hq/ingles {textos}  -> os mesmos textos em inglês, para o prompt
//   GET  /api/hq/imagens?quadro=  -> imagens de um quadro
//   GET  /api/hq/img/<id>         -> o arquivo
//   POST /api/hq/gerar            -> form: pedido (JSON) + ref (0 a N arquivos) -> gera, guarda e devolve
//   POST /api/hq/imagem           -> form: arquivo + quadro (anexo próprio, inclusive do Midjourney)
//   POST /api/hq/usar {id, quadro} -> põe num quadro uma imagem do banco da HQ (quadro 'b-<hq>')
//   POST /api/hq/obra/duplicar {id, titulo, edicao, tudo, continua} -> cópia inteira ou só capas e informações
//   POST /api/hq/escolher {id}    -> marca a imagem do quadro (a escolha é sempre humana)
//   POST /api/hq/apagar {id}
//   GET  /api/hq/obras            -> as HQs, com número de páginas e capa
//   GET  /api/hq/obra/<id>        -> a HQ, suas páginas e as imagens dos quadros (quadro "q-<hq>-<página>-<quadro>")
//   POST /api/hq/obra             -> cria (já com a primeira página em branco) ou grava uma HQ
//   POST /api/hq/obra/apagar {id}
//   POST /api/hq/pagina           -> cria ou grava uma página: quadros, disposição e estado
//   POST /api/hq/pagina/apagar {id}
//   GET  /api/hq/roteiro/<hq>     -> o roteiro ligado à HQ (ou null)
//   POST /api/hq/roteiro          -> grava o roteiro da HQ {obra, base, titulo, autoria, blocos, saiu}
//   GET  /api/hq/disposicoes      -> disposições guardadas, para reaproveitar em qualquer HQ
//   POST /api/hq/disposicao {formas, camadas} · POST /api/hq/disposicao/apagar {id}
//   GET  /api/hq/elenco           -> fichas de personagens, cenários e artefatos + as imagens de cada uma
//   POST /api/hq/ficha            -> cria (sem id) ou grava uma ficha; base = o "atualizado" lido antes
//   POST /api/hq/ficha/apagar {id}
// As imagens de uma ficha usam a mesma tabela, com quadro "f-<ficha>-base" ou "f-<ficha>-<versão>". A escolhida é a referência.
const HQ_LIMITE_24H = 60;           // gerações por 24 h, para um engano não virar conta
const HQ_IMG_MAX = 30 * 1024 * 1024;
const HQ_ANEXO_MAX = 15 * 1024 * 1024;
const HQ_REF_MAX = 6 * 1024 * 1024;
const HQ_REF_MS = 10 * 60 * 1000;
const HQ_PROP = ['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9', '21:9'];
const hqMult16 = n => Math.max(16, Math.floor(n / 16) * 16);
const hqProxima = (r, lista) => lista.map(p => { const [a, b] = p.split(':'); return [Math.abs(Math.log(r / (a / b))), p]; }).sort((a, b) => a[0] - b[0])[0][1];

// px(w, h): medida de saída a partir do quadro a 300 dpi · corpo(p): o que cada modelo recebe · custo: estimativa em US$ (null = só depois)
const HQ_MODELOS = {
  flux: {
    nome: 'FLUX.2 klein 9B', id: '@cf/black-forest-labs/flux-2-klein-9b', refs: 4, ref_px: 511, direto: true, // direto no Workers AI: o AI Gateway não aceita o multipart em stream
    saida(w, h) {
      const e = Math.min(1, 1920 / Math.max(w, h), Math.sqrt(4e6 / (w * h)));
      const sobe = Math.max(1, 256 / (Math.min(w, h) * e));
      return { largura: Math.min(1920, hqMult16(w * e * sobe + 15)), altura: Math.min(1920, hqMult16(h * e * sobe + 15)) };
    },
    async corpo(p) {
      const f = new FormData();
      f.append('prompt', p.prompt);
      f.append('width', String(p.saida.largura)); f.append('height', String(p.saida.altura));
      p.refs.forEach((r, i) => f.append('input_image_' + i, new Blob([r.bytes], { type: r.mime }), 'ref' + i));
      const r = new Response(f);
      return { multipart: { body: r.body, contentType: r.headers.get('content-type') } };
    },
    custo: (s, n) => 0.015 + 0.002 * Math.max(0, s.largura * s.altura / 1048576 - 1) + 0.0005 * n,
  },
  nano: {
    nome: 'Nano Banana 2 (Gemini)', id: 'google/nano-banana-2', refs: 3, ref_px: 1536, url: true,
    saida(w, h) { const m = Math.max(w, h); return { proporcao: hqProxima(w / h, [...HQ_PROP, '4:5', '5:4']), resolucao: m <= 1100 ? '1K' : m <= 2200 ? '2K' : '4K' }; },
    corpo: p => ({ prompt: p.prompt, aspect_ratio: p.saida.proporcao, resolution: p.saida.resolucao, output_format: 'png', ...(p.urls.length ? { image_input: p.urls } : {}) }),
    custo: s => ({ '1K': 0.067, '2K': 0.101, '4K': 0.151 })[s.resolucao],
  },
  gpt: {
    nome: 'GPT Image 2', id: 'openai/gpt-image-2', refs: 6, ref_px: 1536,
    saida(w, h) {
      const r = Math.min(3, Math.max(1 / 3, w / h)); let H = Math.sqrt(w * h / r), W = H * r;
      const e = Math.min(1, 3840 / Math.max(W, H), Math.sqrt(8.2e6 / (W * H))), s = Math.max(e, Math.sqrt(7e5 / (W * H)));
      let L = hqMult16(W * s), A = hqMult16(H * s);
      if (L / A > 3) L -= 16; if (A / L > 3) A -= 16;
      return { largura: L, altura: A };
    },
    corpo: p => ({ prompt: p.prompt, size: p.saida.largura + 'x' + p.saida.altura, quality: p.qualidade, output_format: 'png', ...(p.refs.length ? { images: p.refs.map(r => `data:${r.mime};base64,${hqBase64(r.bytes)}`) } : {}) }),
    custo: () => null,
  },
  seedream: {
    nome: 'Seedream 4.5', id: 'bytedance/seedream-4.5', refs: 6, ref_px: 1536, url: true,
    saida(w, h) { return { proporcao: hqProxima(w / h, HQ_PROP), resolucao: Math.max(w, h) <= 2200 ? '2K' : '4K' }; },
    corpo: p => ({ prompt: p.prompt, aspect_ratio: p.saida.proporcao, size: p.saida.resolucao, sequential_image_generation: 'disabled', ...(p.urls.length ? { image_input: p.urls } : {}) }),
    custo: () => 0.04,
  },
};
let hqSchemaPronto = false;

// português -> inglês para o prompt, ao pé da letra; se o modelo de texto falhar, usa o tradutor do acervo
const HQ_MODELO_INGLES = '@cf/meta/llama-4-scout-17b-16e-instruct';
async function hqIngles(env, t) {
  try {
    const r = await env.AI.run(HQ_MODELO_INGLES, { temperature: 0, max_tokens: 900, messages: [
      { role: 'system', content: 'Translate the text the user sends into plain English for an image prompt. Translate literally and completely. Add nothing, explain nothing, interpret nothing. Keep proper names. If it is already in English, return it unchanged. Reply with the translation only.' },
      { role: 'user', content: t }] });
    const x = String(r && (r.response || r.choices?.[0]?.message?.content) || '').trim().replace(/^["“]([^"“”]*)["”]$/, '$1');
    if (x && x.length <= t.length * 2 + 60) return x;
  } catch (e) { console.error('hq ingles', e); }
  return snTraduzirTexto(env, t);
}

async function hqSchema(db) {
  if (hqSchemaPronto) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS hq_imagens (id TEXT PRIMARY KEY, quadro TEXT NOT NULL, estado TEXT NOT NULL, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS hq_imagens_quadro ON hq_imagens (quadro)'),
    db.prepare('CREATE TABLE IF NOT EXISTS hq_obras (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS hq_paginas (id TEXT PRIMARY KEY, obra TEXT NOT NULL, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS hq_animacoes (id TEXT PRIMARY KEY, obra TEXT NOT NULL, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS hq_versoes (id TEXT PRIMARY KEY, pagina TEXT NOT NULL, obra TEXT NOT NULL, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS hq_versoes_pagina ON hq_versoes (pagina, atualizado)'),
    db.prepare('CREATE TABLE IF NOT EXISTS hq_livros (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS hq_notas (id TEXT PRIMARY KEY, obra TEXT NOT NULL, pagina TEXT NOT NULL, tipo TEXT NOT NULL, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS hq_roteiros (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS hq_disposicoes (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS hq_paginas_obra ON hq_paginas (obra)'),
    db.prepare('CREATE TABLE IF NOT EXISTS hq_elenco (id TEXT PRIMARY KEY, tipo TEXT NOT NULL, dados TEXT NOT NULL, atualizado TEXT NOT NULL)'),
  ]);
  hqSchemaPronto = true;
}

function hqBase64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

// largura e altura de JPEG ou PNG; null se não der para ler
function hqMedidas(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (b[0] === 0x89 && b.length > 24) return [v.getUint32(16), v.getUint32(20)];
  if (b[0] !== 0xFF || b[1] !== 0xD8) return null;
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xFF) return null;
    const m = b[i + 1];
    if (m === 0xFF) { i++; continue; }
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return [v.getUint16(i + 7), v.getUint16(i + 5)];
    i += 2 + v.getUint16(i + 2);
  }
  return null;
}

// a resposta muda de modelo para modelo: base64, data:, ou um endereço https
async function hqBytes(resp) {
  if (resp instanceof ReadableStream) return new Uint8Array(await new Response(resp).arrayBuffer());
  const r = resp && resp.result || resp || {};
  const img = r.image || (Array.isArray(r.images) ? r.images[0] : null);
  if (typeof img !== 'string' || !img) throw new Error('o modelo não devolveu imagem');
  if (/^https:\/\//i.test(img)) {
    const x = await fetch(img, { signal: AbortSignal.timeout(60000) });
    if (!x.ok) throw new Error('a imagem gerada respondeu ' + x.status);
    if (+(x.headers.get('content-length') || 0) > HQ_IMG_MAX) throw new Error('imagem grande demais');
    return new Uint8Array(await x.arrayBuffer());
  }
  return Uint8Array.from(atob(img.replace(/^data:[^,]*,/, '')), c => c.charCodeAt(0));
}

function hqErroDoModelo(e) {
  const m = String(e && e.message || e);
  if (/credit|balance|billing|payment|\b402\b/i.test(m)) return ['sem créditos no AI Gateway do Cloudflare para este modelo', 402];
  if (/moderat|safety|policy|flagged|prohibited/i.test(m)) return ['o modelo recusou este pedido', 422];
  if (/\b429\b|rate.?limit|capacity/i.test(m)) return ['modelo ocupado agora; tente de novo em instantes', 429];
  return ['o modelo falhou: ' + m.slice(0, 160), 502];
}

async function apiHQ(request, env, url) {
  const rota = url.pathname.slice('/api/hq/'.length).replace(/\/+$/, '');
  if (!env.DB || !env.IMAGENS) return slidesJson({ erro: 'banco ou armazenamento não ligado ao Worker' }, 503);
  const db = env.DB;
  try {
    if (request.method === 'GET' && rota.startsWith('ref/')) {
      const s = rota.slice(4);
      const obj = /^[0-9a-f]{64}$/.test(s) ? await env.IMAGENS.get('hq-ref/' + s) : null;
      if (!obj || Date.now() > +(obj.customMetadata?.ate || 0)) return slidesJson({ erro: 'não encontrada' }, 404);
      return new Response(obj.body, { headers: { 'content-type': obj.httpMetadata?.contentType || 'image/jpeg', 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex' } });
    }

    // ---- biblioteca: aberta, só com as HQs que a dona pôs para leitura. Com a chave, vem também o que ainda não está ----
    if (request.method === 'GET' && rota === 'livros') {
      await hqSchema(db);
      const dona = await slidesChaveOk(request, env);
      const l = (await db.prepare('SELECT * FROM hq_livros ORDER BY atualizado DESC').all()).results.map(x => [x, JSON.parse(x.dados)]).filter(([, d]) => d.ar || dona && (d.nova || (d.antes || []).length));
      return slidesJson({ dona, livros: l.map(([x, d]) => ({ id: x.id, ar: d.ar || null, ...(dona ? { nova: d.nova || null, antes: d.antes || [] } : {}) })) });
    }
    // livro/<hq>/<versão>/<n>.jpg · m<n>.jpg (pequena) · hq.pdf
    if (request.method === 'GET' && rota.startsWith('livro/')) {
      const m = /^livro\/([a-z0-9]{4,20})\/([a-z0-9]{4,20})\/(m?\d{1,3}\.jpg|hq\.pdf)$/.exec(rota);
      if (!m) return slidesJson({ erro: 'não encontrado' }, 404);
      await hqSchema(db);
      const r = await db.prepare('SELECT dados FROM hq_livros WHERE id = ?').bind(m[1]).first(), d = r && JSON.parse(r.dados), aberto = !!d && !!d.ar && d.ar.v === m[2];
      if (!d || !aberto && !(await slidesChaveOk(request, env))) return slidesJson({ erro: 'não encontrado' }, 404);
      const o = await env.IMAGENS.get(`hq/livro/${m[1]}/${m[2]}/${m[3]}`), pdf = m[3] === 'hq.pdf';
      if (!o) return slidesJson({ erro: 'não encontrado' }, 404);
      const v = [d.ar, d.nova, ...(d.antes || [])].find(x => x && x.v === m[2]), nome = ((v ? v.titulo + (v.edicao ? ' ' + v.edicao : '') : 'hq').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'hq') + '.pdf';
      return new Response(o.body, { headers: { 'content-type': pdf ? 'application/pdf' : 'image/jpeg', 'cache-control': aberto ? 'private, max-age=86400' : 'private, no-store', 'x-content-type-options': 'nosniff', ...(pdf ? { 'content-disposition': `inline; filename="${nome}"` } : {}) } });
    }

    // ---- daqui em diante, só com a chave ----
    if (!env.EDITOR_CHAVE) return slidesJson({ erro: 'chave de edição não configurada no Worker' }, 503);
    if (!(await slidesChaveOk(request, env))) return slidesJson({ erro: 'chave inválida' }, 401);
    await hqSchema(db);
    const agora = new Date().toISOString();
    const publica = r => ({ ...JSON.parse(r.dados), id: r.id, quadro: r.quadro, estado: r.estado });

    // ---- biblioteca: guardar uma versão, pôr para leitura, sobrescrever, tirar ----
    if (request.method === 'POST' && /^livro\/(comecar|arquivo|pronto|publicar|voltar|retirar|apagar)$/.test(rota)) {
      const acao = rota.slice(6), f = acao === 'arquivo' ? await request.formData() : null, c = f ? { id: f.get('id'), v: f.get('v') } : await request.json();
      const o = hqIdOk(c.id) && await db.prepare('SELECT * FROM hq_obras WHERE id = ?').bind(c.id).first();
      if (!o) return slidesJson({ erro: 'HQ não encontrada' }, 404);
      const r = await db.prepare('SELECT dados FROM hq_livros WHERE id = ?').bind(c.id).first(), d = r ? JSON.parse(r.dados) : { antes: [] }, sobra = [];
      d.antes ||= [];
      const grava = async (extra = {}) => {
        await db.prepare('INSERT INTO hq_livros (id, dados, atualizado) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET dados = excluded.dados, atualizado = excluded.atualizado').bind(c.id, JSON.stringify(d), agora).run();
        for (const v of sobra) if (v) await hqLimpaLivro(env, c.id, v.v);
        return slidesJson({ ok: true, livro: { id: c.id, ar: d.ar || null, nova: d.nova || null, antes: d.antes }, ...extra });
      };
      const guarda = v => { if (!v) return; d.antes.unshift(v); sobra.push(...d.antes.splice(2)); };
      if (acao === 'comecar') {
        const t = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '', w = JSON.parse(o.dados);
        const pg = (Array.isArray(c.paginas) ? c.paginas : []).map(p => ({ p: hqIdOk(p && p.p) ? p.p : '', nm: t(p && p.nm, 80), tx: t(p && p.tx, 800), ...(p && p.c ? { c: 1 } : {}) }));
        if (!pg.length || pg.length > 300) return slidesJson({ erro: 'a biblioteca aceita de 1 a 300 páginas' }, 400);
        sobra.push(d.subindo);
        d.subindo = { v: hqSorteio(12), titulo: w.titulo, edicao: w.edicao || '', subtitulo: w.subtitulo || '', autoria: w.autoria || '', cor: /^#[0-9a-f]{6}$/.test(c.cor) ? c.cor : '', paginas: pg, criada: agora };
        return grava({ v: d.subindo.v });
      }
      if (acao === 'arquivo') {
        const a = f.get('arquivo'), mi = f.get('mini'), n = String(f.get('n') || ''), s = d.subindo;
        if (!s || s.v !== c.v || !a || typeof a === 'string') return slidesJson({ erro: 'envio inválido. Tente salvar de novo.' }, 400);
        const b = new Uint8Array(await a.arrayBuffer()), pasta = `hq/livro/${c.id}/${s.v}/`;
        if (n === 'pdf') {
          if (b.length > 95e6) return slidesJson({ erro: 'PDF acima de 95 MB' }, 413);
          if (String.fromCharCode(...b.subarray(0, 5)) !== '%PDF-') return slidesJson({ erro: 'PDF inválido' }, 400);
          await env.IMAGENS.put(pasta + 'hq.pdf', b, { httpMetadata: { contentType: 'application/pdf' } });
          return slidesJson({ ok: true });
        }
        const m = mi && typeof mi !== 'string' && new Uint8Array(await mi.arrayBuffer());
        if (!/^\d{1,3}$/.test(n) || +n >= s.paginas.length || b.length > 15e6 || snMimeImagem(b) !== 'image/jpeg' || !m || m.length > 1e6 || snMimeImagem(m) !== 'image/jpeg') return slidesJson({ erro: 'página inválida' }, 400);
        await env.IMAGENS.put(pasta + +n + '.jpg', b, { httpMetadata: { contentType: 'image/jpeg' } });
        await env.IMAGENS.put(pasta + 'm' + +n + '.jpg', m, { httpMetadata: { contentType: 'image/jpeg' } });
        return slidesJson({ ok: true });
      }
      if (acao === 'pronto') {
        const s = d.subindo;
        if (!s || s.v !== c.v) return slidesJson({ erro: 'envio inválido. Tente salvar de novo.' }, 400);
        const tem = await hqArquivosLivro(env, c.id, s.v), pdf = tem.get('hq.pdf');
        if (!pdf || s.paginas.some((_, i) => !tem.has(i + '.jpg') || !tem.has('m' + i + '.jpg'))) return slidesJson({ erro: 'faltou enviar uma parte. Tente salvar de novo.' }, 400);
        sobra.push(d.nova);
        d.nova = { ...s, pdf };
        delete d.subindo;
        return grava();
      }
      if (acao === 'publicar') {
        if (!d.nova || d.nova.v !== c.v) return slidesJson({ erro: 'esta versão não está mais aqui. Recarregue a página.' }, 409);
        guarda(d.ar);
        d.ar = { ...d.nova, desde: agora };
        delete d.nova;
        return grava();
      }
      if (acao === 'voltar') {
        const i = d.antes.findIndex(x => x.v === c.v);
        if (i < 0) return slidesJson({ erro: 'esta versão não está mais aqui. Recarregue a página.' }, 409);
        const [v] = d.antes.splice(i, 1);
        guarda(d.ar);
        d.ar = { ...v, desde: agora };
        return grava();
      }
      if (acao === 'retirar') {
        if (d.ar) { guarda(d.ar); delete d.ar; }
        return grava();
      }
      // apagar: só o que não está para leitura
      if (d.nova && d.nova.v === c.v) { sobra.push(d.nova); delete d.nova; }
      else { const i = d.antes.findIndex(x => x.v === c.v); if (i < 0) return slidesJson({ erro: 'só dá para apagar uma versão que não está para leitura' }, 400); sobra.push(...d.antes.splice(i, 1)); }
      return grava();
    }

    // ---- notas de revisão e páginas amadas ou marcadas, sempre ligadas à página do criador ----
    if (request.method === 'GET' && (rota === 'notas' || rota.startsWith('notas/'))) {
      const id = rota.slice(6);
      if (id && !hqIdOk(id)) return slidesJson({ erro: 'HQ inválida' }, 400);
      const l = (await (id ? db.prepare('SELECT * FROM hq_notas WHERE obra = ? ORDER BY atualizado').bind(id) : db.prepare('SELECT * FROM hq_notas ORDER BY atualizado')).all()).results;
      return slidesJson({ notas: l.map(x => ({ ...JSON.parse(x.dados), id: x.id, obra: x.obra, pagina: x.pagina, tipo: x.tipo, atualizado: x.atualizado })) });
    }
    if (request.method === 'POST' && (rota === 'nota' || rota === 'marca')) {
      const c = await request.json(), era = rota === 'nota' && c.id && slidesIdOk(c.id) && await db.prepare("SELECT * FROM hq_notas WHERE id = ? AND tipo = 'nota'").bind(c.id).first();
      const tx = typeof c.tx === 'string' ? c.tx.trim().slice(0, 1500) : null, pc = n => typeof n === 'number' && n >= 0 && n <= 100 ? Math.round(n * 10) / 10 : null;
      if (rota === 'nota' && c.id) {
        if (!era) return slidesJson({ erro: 'nota não encontrada' }, 404);
        const d = { ...JSON.parse(era.dados), ...(tx ? { tx } : {}), ...(typeof c.feita === 'boolean' ? { feita: c.feita } : {}) };
        await db.prepare('UPDATE hq_notas SET dados = ?, atualizado = ? WHERE id = ?').bind(JSON.stringify(d), agora, c.id).run();
        return slidesJson({ ok: true, nota: { ...d, id: era.id, obra: era.obra, pagina: era.pagina, tipo: 'nota', atualizado: agora } });
      }
      if (!hqIdOk(c.pagina) || !hqIdOk(c.obra) || !(await db.prepare('SELECT id FROM hq_paginas WHERE id = ? AND obra = ?').bind(c.pagina, c.obra).first())) return slidesJson({ erro: 'esta página não existe mais no criador' }, 404);
      if (rota === 'marca') {
        if (c.tipo !== 'am' && c.tipo !== 'mk') return slidesJson({ erro: 'marca inválida' }, 400);
        const id = c.tipo + '-' + c.pagina;
        if (c.sim) await db.prepare('INSERT INTO hq_notas (id, obra, pagina, tipo, dados, atualizado) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING').bind(id, c.obra, c.pagina, c.tipo, '{}', agora).run();
        else await db.prepare('DELETE FROM hq_notas WHERE id = ?').bind(id).run();
        return slidesJson({ ok: true });
      }
      if (!tx) return slidesJson({ erro: 'escreva a nota' }, 400);
      const id = 'n' + hqSorteio(12), x = pc(c.x), y = pc(c.y), d = { tx, ...(x != null && y != null ? { x, y } : {}), feita: false, criada: agora };
      await db.prepare("INSERT INTO hq_notas (id, obra, pagina, tipo, dados, atualizado) VALUES (?, ?, ?, 'nota', ?, ?)").bind(id, c.obra, c.pagina, JSON.stringify(d), agora).run();
      return slidesJson({ ok: true, nota: { ...d, id, obra: c.obra, pagina: c.pagina, tipo: 'nota', atualizado: agora } });
    }
    if (request.method === 'POST' && rota === 'nota/apagar') {
      const { id } = await request.json();
      if (!slidesIdOk(id)) return slidesJson({ erro: 'nota inválida' }, 400);
      await db.prepare("DELETE FROM hq_notas WHERE id = ? AND tipo = 'nota'").bind(id).run();
      return slidesJson({ ok: true });
    }

    if (request.method === 'GET' && rota === 'ping') return slidesJson({ ok: true, ia: !!env.AI });

    if (request.method === 'GET' && rota === 'modelos') {
      const w = +url.searchParams.get('w') || 154, h = +url.searchParams.get('h') || 216;
      if (!hqMm(w) || !hqMm(h)) return slidesJson({ erro: 'medida do quadro inválida' }, 400);
      const px = n => n / 25.4 * 300;
      const modelos = Object.entries(HQ_MODELOS).map(([chave, m]) => { const s = m.saida(px(w), px(h)); return { chave, nome: m.nome, refs: m.refs, ref_px: m.ref_px, saida: s, custo: m.custo(s, 0) }; });
      return slidesJson({ modelos, limite: HQ_LIMITE_24H, usadas: await hqUsadas(db) });
    }

    if (request.method === 'GET' && rota === 'imagens') {
      const q = url.searchParams.get('quadro') || '';
      if (!slidesIdOk(q)) return slidesJson({ erro: 'quadro inválido' }, 400);
      const { results } = await db.prepare("SELECT * FROM hq_imagens WHERE quadro = ? AND estado IN ('pronta', 'escolhida') ORDER BY atualizado DESC LIMIT 100").bind(q).all();
      return slidesJson({ imagens: results.map(publica) });
    }

    if (request.method === 'GET' && rota.startsWith('img/')) {
      const id = rota.slice(4);
      const r = slidesIdOk(id) && await db.prepare('SELECT dados FROM hq_imagens WHERE id = ?').bind(id).first();
      const d = r && JSON.parse(r.dados), pequena = d && d.mini && new URL(request.url).searchParams.has('mini');
      const obj = d && d.chave && await env.IMAGENS.get(pequena ? d.mini : d.chave);
      if (!obj) return slidesJson({ erro: 'não encontrada' }, 404);
      return new Response(obj.body, { headers: { 'content-type': pequena ? 'image/jpeg' : d.mime, 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' } });
    }

    if (request.method === 'POST' && rota === 'ingles') {
      if (!env.AI) return slidesJson({ erro: 'IA não ligada ao Worker' }, 503);
      const l = (await request.json())?.textos;
      if (!Array.isArray(l) || !l.length || l.length > 60 || l.some(t => typeof t !== 'string' || !t.trim() || t.length > 3000)) return slidesJson({ erro: 'textos inválidos' }, 400);
      try { return slidesJson({ textos: await Promise.all(l.map(t => hqIngles(env, t))) }); }
      catch (e) { console.error('hq ingles', e); return slidesJson({ erro: 'a tradução falhou agora.' }, 502); }
    }

    if (request.method === 'POST' && rota === 'gerar') {
      if (!env.AI) return slidesJson({ erro: 'IA não ligada ao Worker' }, 503);
      const form = await request.formData();
      let p; try { p = JSON.parse(form.get('pedido')); } catch (e) { p = null; }
      if (!p || typeof p !== 'object') return slidesJson({ erro: 'pedido inválido' }, 400);
      const m = Object.hasOwn(HQ_MODELOS, String(p.modelo)) ? HQ_MODELOS[p.modelo] : null;
      if (!m) return slidesJson({ erro: 'modelo desconhecido' }, 400);
      const prompt = typeof p.prompt === 'string' ? p.prompt.trim() : '';
      if (!prompt || prompt.length > 6000) return slidesJson({ erro: 'o prompt precisa ter de 1 a 6000 caracteres' }, 400);
      if (!slidesIdOk(p.quadro)) return slidesJson({ erro: 'quadro inválido' }, 400);
      if (await hqTravado(db, p.quadro)) return slidesJson({ erro: HQ_FECHADA }, 423);
      if (!hqMm(p.largura) || !hqMm(p.altura)) return slidesJson({ erro: 'medida do quadro inválida' }, 400);
      const qualidade = ['low', 'medium', 'high'].includes(p.qualidade) ? p.qualidade : 'medium';
      const arqs = form.getAll('ref').filter(a => typeof a !== 'string');
      if (arqs.length > m.refs) return slidesJson({ erro: `${m.nome} aceita até ${m.refs} referências` }, 400);
      const refs = [];
      for (const a of arqs) {
        if (a.size > HQ_REF_MAX) return slidesJson({ erro: 'referência acima de 6 MB' }, 413);
        const bytes = new Uint8Array(await a.arrayBuffer()), mime = snMimeImagem(bytes), med = hqMedidas(bytes);
        if (!['image/jpeg', 'image/png'].includes(mime) || !med) return slidesJson({ erro: 'referência em JPEG ou PNG' }, 415);
        if (Math.max(...med) > m.ref_px) return slidesJson({ erro: `${m.nome} pede referências de até ${m.ref_px} px` }, 400);
        refs.push({ bytes, mime });
      }

      const saida = m.saida(p.largura / 25.4 * 300, p.altura / 25.4 * 300);
      const id = 'hq_' + crypto.randomUUID().replace(/-/g, '');
      const dados = { origem: 'ia', modelo: p.modelo, modelo_id: m.id, prompt, largura_mm: p.largura, altura_mm: p.altura, saida, refs: refs.length, custo_estimado: m.custo(saida, refs.length), custo: null, criada: agora, ...(p.modelo === 'gpt' ? { qualidade } : {}) };
      // a reserva entra antes de gerar e já conta no limite, mesmo com pedidos em paralelo
      const vaga = await db.prepare("INSERT INTO hq_imagens (id, quadro, estado, dados, atualizado) SELECT ?, ?, 'gerando', ?, ? WHERE (SELECT COUNT(*) FROM hq_imagens WHERE id LIKE 'hq\\_%' ESCAPE '\\' AND atualizado > ?) < ?")
        .bind(id, p.quadro, JSON.stringify(dados), agora, hqOntem(), HQ_LIMITE_24H).run();
      if (!vaga.meta.changes) return slidesJson({ erro: `limite de ${HQ_LIMITE_24H} gerações em 24 horas atingido` }, 429);

      const senhas = [];
      let chave = null;
      try {
        const urls = [];
        if (m.url) for (const r of refs) {
          const s = [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('');
          senhas.push('hq-ref/' + s);
          await env.IMAGENS.put('hq-ref/' + s, r.bytes, { httpMetadata: { contentType: r.mime }, customMetadata: { ate: String(Date.now() + HQ_REF_MS) } });
          urls.push(url.origin + '/api/hq/ref/' + s);
        }
        const resp = await env.AI.run(m.id, await m.corpo({ prompt, saida, refs, urls, qualidade }), ...(m.direto ? [] : [{ gateway: { id: 'default', skipCache: true } }]));
        const log = m.direto ? null : env.AI.aiGatewayLogId;
        const bytes = await hqBytes(resp);
        if (bytes.length > HQ_IMG_MAX) throw new Error('imagem grande demais');
        const mime = snMimeImagem(bytes);
        if (!mime) throw new Error('formato de imagem desconhecido');
        const c = `hq/${id}.${{ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }[mime]}`;
        await env.IMAGENS.put(c, bytes, { httpMetadata: { contentType: mime } });
        chave = c;
        const med = hqMedidas(bytes);
        Object.assign(dados, { chave: c, mime, ...(med ? { px: med } : {}) });
        try { const l = log && await env.AI.gateway('default').getLog(log); if (l && typeof l.cost === 'number' && l.cost > 0) dados.custo = l.cost; } catch (e) {}
        await db.prepare("UPDATE hq_imagens SET estado = 'pronta', dados = ? WHERE id = ?").bind(JSON.stringify(dados), id).run();
        return slidesJson({ ok: true, imagem: { ...dados, id, quadro: p.quadro, estado: 'pronta' } });
      } catch (e) {
        console.error('hq gerar', m.id, e);
        if (chave) await env.IMAGENS.delete(chave).catch(() => {});
        const [erro, status] = hqErroDoModelo(e);
        await db.prepare("UPDATE hq_imagens SET estado = 'erro', dados = ? WHERE id = ?").bind(JSON.stringify({ ...dados, chave: undefined, erro }), id).run();
        return slidesJson({ erro }, status);
      } finally {
        if (senhas.length) await env.IMAGENS.delete(senhas).catch(() => {});
      }
    }

    if (request.method === 'POST' && rota === 'imagem') {
      const form = await request.formData(), arq = form.get('arquivo'), q = form.get('quadro');
      if (!arq || typeof arq === 'string') return slidesJson({ erro: 'envie o arquivo' }, 400);
      if (!slidesIdOk(q)) return slidesJson({ erro: 'quadro inválido' }, 400);
      if (await hqTravado(db, q)) return slidesJson({ erro: HQ_FECHADA }, 423);
      if (arq.size > HQ_ANEXO_MAX) return slidesJson({ erro: 'imagem acima de 15 MB' }, 413);
      const bytes = new Uint8Array(await arq.arrayBuffer()), mime = snMimeImagem(bytes);
      if (!mime) return slidesJson({ erro: 'formato aceito: JPEG, PNG, WebP ou GIF' }, 415);
      const id = 'anexo_' + crypto.randomUUID().replace(/-/g, '');
      const chave = `hq/${id}.${{ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }[mime]}`;
      await env.IMAGENS.put(chave, bytes, { httpMetadata: { contentType: mime } });
      // miniatura feita no navegador, para listar muitas imagens de uma vez
      let mini = form.get('mini'), nome = form.get('nome');
      if (mini && typeof mini !== 'string' && mini.size <= 400000) {
        const m = new Uint8Array(await mini.arrayBuffer());
        if (snMimeImagem(m) === 'image/jpeg') { mini = `hq/${id}-m.jpg`; await env.IMAGENS.put(mini, m, { httpMetadata: { contentType: 'image/jpeg' } }); } else mini = null;
      } else mini = null;
      nome = typeof nome === 'string' ? nome.trim().slice(0, 120) : '';
      const med = hqMedidas(bytes), dados = { origem: 'anexo', chave, mime, criada: agora, ...(mini ? { mini } : {}), ...(nome ? { nome } : {}), ...(med ? { px: med } : {}) };
      await db.prepare("INSERT INTO hq_imagens (id, quadro, estado, dados, atualizado) VALUES (?, ?, 'pronta', ?, ?)").bind(id, q, JSON.stringify(dados), agora).run();
      return slidesJson({ ok: true, imagem: { ...dados, id, quadro: q, estado: 'pronta' } });
    }

    // imagem do banco da HQ ("b-<hq>") num quadro: entra como cópia, então apagar uma não afeta a outra
    if (request.method === 'POST' && rota === 'usar') {
      const { id, quadro } = await request.json();
      const r = slidesIdOk(id) && await db.prepare("SELECT * FROM hq_imagens WHERE id = ? AND estado = 'pronta'").bind(id).first();
      const alvo = slidesIdOk(quadro) && /^q-([a-z0-9]+)-[a-z0-9]+-[a-z0-9]+$/.exec(quadro);
      if (!r || !alvo || r.quadro !== `b-${alvo[1]}`) return slidesJson({ erro: 'imagem não encontrada no banco desta HQ' }, 404);
      if (await hqTravado(db, quadro)) return slidesJson({ erro: HQ_FECHADA }, 423);
      const pg = await hqPaginaDe(db, quadro);
      if (pg) await hqVersao(db, pg, 'auto');
      const d = JSON.parse(r.dados), ja = await db.prepare("SELECT id FROM hq_imagens WHERE quadro = ? AND estado IN ('pronta', 'escolhida') AND json_extract(dados, '$.de') = ?").bind(quadro, id).first();
      const novo = ja ? ja.id : 'anexo_' + crypto.randomUUID().replace(/-/g, '');
      if (!ja) {
        const arq = await env.IMAGENS.get(d.chave);
        if (!arq) return slidesJson({ erro: 'o arquivo desta imagem não existe mais' }, 404);
        const chave = `hq/${novo}.${d.chave.split('.').pop()}`;
        await env.IMAGENS.put(chave, await arq.arrayBuffer(), { httpMetadata: { contentType: d.mime } });
        await db.prepare("INSERT INTO hq_imagens (id, quadro, estado, dados, atualizado) VALUES (?, ?, 'pronta', ?, ?)").bind(novo, quadro, JSON.stringify({ ...d, chave, mini: undefined, criada: agora, de: id }), agora).run();
      }
      await db.batch([
        db.prepare("UPDATE hq_imagens SET estado = 'pronta' WHERE quadro = ? AND estado = 'escolhida'").bind(quadro),
        db.prepare("UPDATE hq_imagens SET estado = 'escolhida' WHERE id = ?").bind(novo),
      ]);
      return slidesJson({ ok: true, imagem: { id: novo, quadro, estado: 'escolhida', de: id } });
    }

    if (request.method === 'POST' && (rota === 'escolher' || rota === 'apagar')) {
      const { id } = await request.json();
      const r = slidesIdOk(id) && await db.prepare('SELECT * FROM hq_imagens WHERE id = ?').bind(id).first();
      if (!r) return slidesJson({ erro: 'não encontrada' }, 404);
      if (await hqTravado(db, r.quadro)) return slidesJson({ erro: HQ_FECHADA }, 423);
      const d = JSON.parse(r.dados), pg = await hqPaginaDe(db, r.quadro);
      if (pg) await hqVersao(db, pg, 'auto');
      if (rota === 'escolher') {
        if (!d.chave) return slidesJson({ erro: 'esta imagem não tem arquivo' }, 400);
        await db.batch([
          db.prepare("UPDATE hq_imagens SET estado = 'pronta' WHERE quadro = ? AND estado = 'escolhida'").bind(r.quadro),
          db.prepare("UPDATE hq_imagens SET estado = 'escolhida' WHERE id = ?").bind(id),
        ]);
      } else if (pg && (await hqNasVersoes(db, pg.id)).imagens.has(id)) {
        // uma versão guardada ainda usa esta imagem: some das listas, mas o arquivo fica
        await db.prepare("UPDATE hq_imagens SET estado = 'guardada' WHERE id = ?").bind(id).run();
      } else {
        // a linha fica (sem arquivo) para continuar contando no limite de 24 h
        await db.prepare("UPDATE hq_imagens SET estado = 'apagada', dados = ? WHERE id = ?").bind(JSON.stringify({ ...d, chave: undefined, mini: undefined }), id).run();
        await hqSoltaArquivos(env, d);
      }
      return slidesJson({ ok: true });
    }

    if (request.method === 'GET' && rota === 'obras') {
      const o = (await db.prepare('SELECT * FROM hq_obras ORDER BY atualizado DESC').all()).results;
      const pg = (await db.prepare('SELECT id, obra, dados FROM hq_paginas').all()).results;
      const im = await hqImagensDe(db, 'q-');
      return slidesJson({ obras: o.map(x => {
        const minhas = pg.filter(p => p.obra === x.id).map(p => ({ id: p.id, ...JSON.parse(p.dados) }))
          .sort((a, b) => (b.capa === 'capa') - (a.capa === 'capa') || a.ordem - b.ordem);
        let capa = null;
        for (const p of minhas) for (const q of p.quadros) capa ||= (im[`q-${x.id}-${p.id}-${q.id}`] || [])[0]?.id || null;
        return { ...hqLinha(x), paginas: minhas.filter(p => !p.capa).length, capa };
      }) });
    }

    if (request.method === 'GET' && rota.startsWith('obra/')) {
      const id = rota.slice(5), o = hqIdOk(id) && await db.prepare('SELECT * FROM hq_obras WHERE id = ?').bind(id).first();
      if (!o) return slidesJson({ erro: 'HQ não encontrada' }, 404);
      const pg = (await db.prepare('SELECT * FROM hq_paginas WHERE obra = ?').bind(id).all()).results;
      return slidesJson({ obra: hqLinha(o), paginas: pg.map(hqLinha).sort((a, b) => a.ordem - b.ordem), imagens: { ...await hqImagensDe(db, `q-${id}-`), ...await hqImagensDe(db, `b-${id}`) } });
    }

    if (request.method === 'POST' && rota === 'obra') {
      const c = await request.json(), t = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
      const d = { titulo: t(c.titulo, 120), autoria: t(c.autoria, 160), subtitulo: t(c.subtitulo, 160), edicao: t(c.edicao, 20), preco: t(c.preco, 20), equipe: (Array.isArray(c.equipe) ? c.equipe : []).slice(0, 40).map(x => ({ nome: t(x?.nome, 80), cargo: t(x?.cargo, 60) })).filter(x => x.nome), preto: ['equilibrado', 'claro', 'denso'].includes(c.preto) ? c.preto : 'equilibrado', estilo: 'pb', caixa: c.caixa !== false, blocos: hqBlocos(c.blocos, t), modelos: (Array.isArray(c.modelos) ? c.modelos : ['flux']).filter(m => typeof m === 'string' && Object.hasOwn(HQ_MODELOS, m)).slice(0, 8) };
      if (!d.titulo) return slidesJson({ erro: 'dê um título à HQ' }, 400);
      if (c.id) return hqGrava(db, 'hq_obras', c, d, agora, 'obra');
      const id = hqSorteio(12), pid = hqSorteio(12), pag = hqPagina({ ordem: 1 });
      await db.batch([
        db.prepare('INSERT INTO hq_obras (id, dados, atualizado) VALUES (?, ?, ?)').bind(id, JSON.stringify(d), agora),
        db.prepare('INSERT INTO hq_paginas (id, obra, dados, atualizado) VALUES (?, ?, ?, ?)').bind(pid, id, JSON.stringify(pag), agora),
      ]);
      return slidesJson({ ok: true, obra: { ...d, id, atualizado: agora } });
    }

    // cópia de uma HQ: inteira, ou só capas e informações. Imagens viram linhas novas com o mesmo arquivo; fichas só desta HQ são copiadas; o roteiro vai junto
    if (request.method === 'POST' && rota === 'obra/duplicar') {
      const c = await request.json(), o = hqIdOk(c.id) && await db.prepare('SELECT * FROM hq_obras WHERE id = ?').bind(c.id).first();
      if (!o) return slidesJson({ erro: 'HQ não encontrada' }, 404);
      const t = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '', tudo = c.tudo === true, id = hqSorteio(12), d = JSON.parse(o.dados);
      d.titulo = t(c.titulo, 120) || d.titulo;
      if (typeof c.edicao === 'string') d.edicao = t(c.edicao, 20);
      if (!tudo) d.blocos = [];
      const novas = [], anexo = () => 'anexo_' + crypto.randomUUID().replace(/-/g, '');
      const imagensDe = async pre => (await db.prepare("SELECT * FROM hq_imagens WHERE substr(quadro, 1, ?) = ? AND estado IN ('pronta', 'escolhida', 'guardada')").bind(pre.length, pre).all()).results.map(x => ({ ...x, d: JSON.parse(x.dados) })).filter(x => x.d.chave);
      const poeImagem = (x, novo, quadro, estado) => novas.push(db.prepare('INSERT INTO hq_imagens (id, quadro, estado, dados, atualizado) VALUES (?, ?, ?, ?, ?)').bind(novo, quadro, estado, JSON.stringify(x.d), x.atualizado));
      // fichas
      const fichas = new Map(), elenco = (await db.prepare('SELECT * FROM hq_elenco').all()).results, minhas = elenco.filter(f => JSON.parse(f.dados).hq === o.id);
      if (elenco.length + minhas.length > 400) return slidesJson({ erro: 'limite de 400 fichas' }, 400);
      for (const f of minhas) {
        const nf = hqSorteio(12);
        fichas.set(f.id, nf);
        novas.push(db.prepare('INSERT INTO hq_elenco (id, tipo, dados, atualizado) VALUES (?, ?, ?, ?)').bind(nf, f.tipo, JSON.stringify({ ...JSON.parse(f.dados), hq: id }), agora));
        const pre = `f-${f.id}-`;
        for (const x of await imagensDe(pre)) if (x.estado !== 'guardada') poeImagem(x, anexo(), `f-${nf}-` + x.quadro.slice(pre.length), x.estado);
      }
      // banco de imagens: só na cópia inteira, para "Já usadas" continuar valendo
      const banco = new Map();
      if (tudo) for (const x of await imagensDe(`b-${o.id}`)) if (x.quadro === `b-${o.id}`) { const n = anexo(); banco.set(x.id, n); poeImagem(x, n, `b-${id}`, x.estado); }
      // páginas
      const paginas = (await db.prepare('SELECT * FROM hq_paginas WHERE obra = ?').bind(o.id).all()).results.map(p => ({ id: p.id, d: JSON.parse(p.dados) })).filter(p => tudo || p.d.capa);
      const fic = f => fichas.get(f) || f, par = v => v && { ...v, f: fic(v.f) }, daHQ = await imagensDe(`q-${o.id}-`);
      for (const p of paginas) {
        const np = hqSorteio(12), pre = `q-${o.id}-${p.id}-`, vivos = new Set([...p.d.quadros, ...(p.d.destaques || [])].map(q => q.id)), soltas = new Set((p.d.destaques || []).flatMap(x => [x.im, x.o]).filter(Boolean)), im = new Map();
        for (const x of daHQ) {
          const q = x.quadro.startsWith(pre) ? x.quadro.slice(pre.length) : '';
          if (!vivos.has(q) || (x.estado === 'guardada' && !soltas.has(x.id))) continue;
          if (x.d.de) { if (banco.has(x.d.de)) x.d.de = banco.get(x.d.de); else delete x.d.de; }
          const n = anexo();
          im.set(x.id, n);
          poeImagem(x, n, `q-${id}-${np}-${q}`, x.estado);
        }
        for (const q of p.d.quadros) {
          q.gente = (q.gente || []).map(par); q.artefatos = (q.artefatos || []).map(par); q.lugar = par(q.lugar) || null;
          for (const b of [...(q.baloes || []), ...(q.falas || [])]) if (b.q) b.q = fic(b.q);
          if (q.bocas) q.bocas = Object.fromEntries(Object.entries(q.bocas).map(([k, v]) => [fic(k), v]));
        }
        if (p.d.destaques) p.d.destaques = p.d.destaques.filter(x => im.has(x.im)).map(({ o: orig, fd, ...x }) => ({ ...x, im: im.get(x.im), ...(orig && im.has(orig) ? { o: im.get(orig), fd } : {}) }));
        delete p.d.fora;
        if (!tudo) { p.d.travada = false; p.d.bloco = ''; p.d.trecho = []; }
        novas.push(db.prepare('INSERT INTO hq_paginas (id, obra, dados, atualizado) VALUES (?, ?, ?, ?)').bind(np, id, JSON.stringify(p.d), agora));
        // a animação vai junto; o arquivo de áudio é dividido, como o das imagens
        const an = tudo && p.d.travada && await db.prepare('SELECT dados FROM hq_animacoes WHERE id = ?').bind(p.id).first();
        if (an) {
          const a = JSON.parse(an.dados);
          a.fonte = { pagina: { quadros: p.d.quadros, formas: p.d.formas, camadas: p.d.camadas, ...(p.d.destaques ? { destaques: p.d.destaques } : {}) }, im: Object.fromEntries(Object.entries(a.fonte.im).filter(([, i]) => im.has(i)).map(([q, i]) => [q, im.get(i)])) };
          novas.push(db.prepare('INSERT INTO hq_animacoes (id, obra, dados, atualizado) VALUES (?, ?, ?, ?)').bind(np, id, JSON.stringify(a), agora));
        }
      }
      if (!paginas.some(p => !p.d.capa)) novas.push(db.prepare('INSERT INTO hq_paginas (id, obra, dados, atualizado) VALUES (?, ?, ?, ?)').bind(hqSorteio(12), id, JSON.stringify(hqPagina({ ordem: 1 })), agora));
      const r = await db.prepare('SELECT * FROM hq_roteiros WHERE id = ?').bind(o.id).first();
      if (r) {
        // antes: trechos usados em edições anteriores, [{ e: rótulo, ids }]
        const dr = JSON.parse(r.dados);
        if (!tudo) {
          const ids = [...new Set((await db.prepare('SELECT dados FROM hq_paginas WHERE obra = ?').bind(o.id).all()).results.flatMap(p => (JSON.parse(p.dados).trecho || []).map(x => x.id)))], era = JSON.parse(o.dados).edicao;
          dr.antes = c.continua === true ? [...(dr.antes || []), ...(ids.length ? [{ e: era ? 'ed. ' + era.replace(/,/g, ' ') : 'antes', ids }] : [])].slice(-50) : [];
        }
        novas.push(db.prepare('INSERT INTO hq_roteiros (id, dados, atualizado) VALUES (?, ?, ?)').bind(id, JSON.stringify(dr), agora));
      }
      // a HQ entra por último: se algo falhar no meio, não aparece uma cópia pela metade
      novas.push(db.prepare('INSERT INTO hq_obras (id, dados, atualizado) VALUES (?, ?, ?)').bind(id, JSON.stringify(d), agora));
      for (let i = 0; i < novas.length; i += 50) await db.batch(novas.slice(i, i + 50));
      return slidesJson({ ok: true, obra: { ...d, id, atualizado: agora } });
    }

    if (request.method === 'POST' && rota === 'obra/apagar') {
      const { id } = await request.json();
      if (!hqIdOk(id) || !(await db.prepare('SELECT id FROM hq_obras WHERE id = ?').bind(id).first())) return slidesJson({ erro: 'HQ não encontrada' }, 404);
      const lv = await db.prepare('SELECT dados FROM hq_livros WHERE id = ?').bind(id).first(), dl = lv && JSON.parse(lv.dados);
      if (dl && dl.ar) return slidesJson({ erro: 'Esta HQ está para leitura na biblioteca. Tire da leitura antes de apagar.' }, 409);
      if (dl) { await db.prepare('DELETE FROM hq_livros WHERE id = ?').bind(id).run(); for (const v of [dl.nova, dl.subindo, ...(dl.antes || [])]) if (v) await hqLimpaLivro(env, id, v.v); }
      await db.prepare('DELETE FROM hq_notas WHERE obra = ?').bind(id).run();
      const guardadas = (await db.prepare("SELECT DISTINCT quadro FROM hq_imagens WHERE substr(quadro, 1, ?) = ? AND estado = 'guardada'").bind(`q-${id}-`.length, `q-${id}-`).all()).results.map(x => x.quadro);
      for (const q of [...Object.keys(await hqImagensDe(db, `q-${id}-`)), ...guardadas, `b-${id}`]) await hqLimpaQuadro(env, q);
      // as fichas não se perdem: as que eram só desta HQ passam a valer para todas
      for (const f of (await db.prepare('SELECT id, dados FROM hq_elenco').all()).results) {
        const d = JSON.parse(f.dados);
        if (d.hq === id) await db.prepare('UPDATE hq_elenco SET dados = ?, atualizado = ? WHERE id = ?').bind(JSON.stringify({ ...d, hq: '' }), agora, f.id).run();
      }
      const sons = (await db.prepare("SELECT id, json_extract(dados, '$.audio.chave') AS k FROM hq_animacoes WHERE obra = ?").bind(id).all()).results;
      await db.prepare('DELETE FROM hq_animacoes WHERE obra = ?').bind(id).run();
      for (const s of sons) await hqTiraAudio(env, s.id, s.k);
      await db.batch([db.prepare('DELETE FROM hq_versoes WHERE obra = ?').bind(id), db.prepare('DELETE FROM hq_paginas WHERE obra = ?').bind(id), db.prepare('DELETE FROM hq_roteiros WHERE id = ?').bind(id), db.prepare('DELETE FROM hq_obras WHERE id = ?').bind(id)]);
      return slidesJson({ ok: true });
    }

    if (request.method === 'GET' && rota.startsWith('roteiro/')) {
      const id = rota.slice(8), r = hqIdOk(id) && await db.prepare('SELECT * FROM hq_roteiros WHERE id = ?').bind(id).first();
      return slidesJson({ roteiro: r ? hqLinha(r) : null });
    }

    if (request.method === 'POST' && rota === 'roteiro') {
      const c = await request.json(), t = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
      if (!hqIdOk(c.obra) || !(await db.prepare('SELECT id FROM hq_obras WHERE id = ?').bind(c.obra).first())) return slidesJson({ erro: 'HQ não encontrada' }, 404);
      const ids = new Set(), limpa = l => (Array.isArray(l) ? l : []).filter(b => b && hqIdOk(b.id) && !ids.has(b.id) && ids.add(b.id) && HQ_TRECHOS.includes(b.t) && typeof b.x === 'string' && b.x).map(b => ({ id: b.id, t: b.t, x: b.x.slice(0, 8000) }));
      const d = { titulo: t(c.titulo, 120), autoria: t(c.autoria, 160), blocos: limpa(c.blocos), saiu: limpa(c.saiu) };
      if (!d.blocos.length) return slidesJson({ erro: 'roteiro vazio' }, 400);
      const era = c.base && await db.prepare('SELECT dados FROM hq_roteiros WHERE id = ?').bind(c.obra).first(), usado = era && JSON.parse(era.dados).antes;
      if (usado) d.antes = usado;
      const texto = JSON.stringify(d);
      if (new TextEncoder().encode(texto).length > 1800000) return slidesJson({ erro: 'roteiro grande demais; divida em partes' }, 413);
      if (c.base) return hqGrava(db, 'hq_roteiros', { id: c.obra, base: c.base }, d, agora, 'roteiro');
      const g = await db.prepare('INSERT INTO hq_roteiros (id, dados, atualizado) VALUES (?, ?, ?) ON CONFLICT(id) DO NOTHING').bind(c.obra, texto, agora).run();
      if (!g.meta.changes) return slidesJson({ erro: 'esta HQ já tem roteiro; recarregue a página' }, 409);
      return slidesJson({ ok: true, roteiro: { ...d, id: c.obra, atualizado: agora } });
    }

    if (request.method === 'POST' && rota === 'pagina') {
      const c = await request.json(), d = hqPagina(c);
      if (typeof d === 'string') return slidesJson({ erro: d }, 400);
      if (c.id) {
        const antes = hqIdOk(c.id) && await db.prepare('SELECT * FROM hq_paginas WHERE id = ?').bind(c.id).first();
        // página fechada: só muda de lugar ou é reaberta
        const velha = antes && JSON.parse(antes.dados);
        if (velha && velha.travada && !d.travada) await hqVersao(db, antes, 'fechada');
        if (velha && velha.travada) return hqGrava(db, 'hq_paginas', c, { ...velha, ordem: d.ordem, bloco: d.bloco, travada: d.travada }, agora, 'pagina');
        if (velha) d.capa = velha.capa || '';
        // mudou em outra aba e a dona escolheu ficar com esta: a outra fica nas versões
        let guardada = '';
        if (velha && c.porCima === true) { guardada = await hqVersao(db, antes, 'outra'); c.base = antes.atualizado; }
        else if (velha && String(c.base || '') === antes.atualizado) await hqVersao(db, antes, velha.estado === 'fechada' && d.estado === 'aberta' && !velha.capa ? 'travada' : 'auto');
        // quadro tirado: as imagens ficam 24 horas, para "Desfazer" trazer tudo de volta
        const vencidos = [];
        if (velha) {
          const ids = p => [...p.quadros, ...(p.destaques || [])].map(q => q.id), ficam = new Set(ids(d)), fora = {};
          for (const q of ids(velha)) if (!ficam.has(q)) fora[q] = agora;
          // passadas as 24 horas, só se apaga o que nenhuma versão guardada usa
          const velhos = Object.entries(velha.fora || {}).filter(([q]) => !ficam.has(q)), passou = quando => Date.now() - Date.parse(quando) > 864e5, usa = velhos.some(x => passou(x[1])) ? (await hqNasVersoes(db, c.id)).quadros : null;
          for (const [q, quando] of velhos) if (passou(quando) && !usa.has(q)) vencidos.push(q); else fora[q] = quando;
          if (Object.keys(fora).length) d.fora = fora;
        }
        const resp = await hqGrava(db, 'hq_paginas', c, d, agora, 'pagina');
        if (!resp.ok) return resp;
        if (d.travada || (d.estado === 'fechada' && velha.estado === 'aberta')) await hqVersao(db, { ...antes, dados: JSON.stringify(d) }, d.travada ? 'fechada' : 'travada');
        for (const q of vencidos) await hqLimpaQuadro(env, `q-${antes.obra}-${c.id}-${q}`);
        return guardada ? slidesJson({ ...(await resp.json()), guardada }) : resp;
      }
      if (!hqIdOk(c.obra) || !(await db.prepare('SELECT id FROM hq_obras WHERE id = ?').bind(c.obra).first())) return slidesJson({ erro: 'HQ não encontrada' }, 404);
      const outras = (await db.prepare('SELECT dados FROM hq_paginas WHERE obra = ?').bind(c.obra).all()).results;
      if (outras.length >= 400) return slidesJson({ erro: 'limite de 400 páginas por HQ' }, 400);
      if (d.capa && outras.some(p => JSON.parse(p.dados).capa === d.capa)) return slidesJson({ erro: 'esta capa já existe; recarregue a página' }, 409);
      if (typeof c.ordem !== 'number') d.ordem = 1 + Math.max(0, ...outras.map(p => JSON.parse(p.dados).ordem));
      const id = hqSorteio(12);
      await db.prepare('INSERT INTO hq_paginas (id, obra, dados, atualizado) VALUES (?, ?, ?, ?)').bind(id, c.obra, JSON.stringify(d), agora).run();
      return slidesJson({ ok: true, pagina: { ...d, id, atualizado: agora } });
    }

    if (request.method === 'GET' && rota.startsWith('animacoes/')) {
      const id = rota.slice(10), l = hqIdOk(id) ? (await db.prepare('SELECT * FROM hq_animacoes WHERE obra = ?').bind(id).all()).results : [];
      return slidesJson({ animacoes: l.map(hqAnimaSai) });
    }

    // cria a animação da página fechada, ou traz para ela a página como está agora (os passos quem ajusta é a tela)
    if (request.method === 'POST' && rota === 'animacao/fonte') {
      const c = await request.json(), p = hqIdOk(c.id) && await db.prepare('SELECT * FROM hq_paginas WHERE id = ?').bind(c.id).first(), d = p && JSON.parse(p.dados);
      if (!p || d.especie === 'html') return slidesJson({ erro: 'página não encontrada' }, 404);
      if (!d.travada) return slidesJson({ erro: 'feche a página antes de animar' }, 400);
      const a = await db.prepare('SELECT * FROM hq_animacoes WHERE id = ?').bind(c.id).first(), n = { ...(a ? JSON.parse(a.dados) : hqAnimacao({})), fonte: await hqFonte(db, p) };
      await db.prepare('INSERT INTO hq_animacoes (id, obra, dados, atualizado) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET dados = excluded.dados, atualizado = excluded.atualizado').bind(c.id, p.obra, JSON.stringify(n), agora).run();
      return slidesJson({ ok: true, animacao: hqAnimaSai({ id: c.id, dados: JSON.stringify(n), atualizado: agora }) });
    }

    if (request.method === 'POST' && rota === 'animacao') {
      const c = await request.json(), a = hqIdOk(c.id) && await db.prepare('SELECT * FROM hq_animacoes WHERE id = ?').bind(c.id).first(), n = a && hqAnimacao(c);
      if (!a) return slidesJson({ erro: 'animação não encontrada' }, 404);
      if (!n) return slidesJson({ erro: 'animação inválida' }, 400);
      const era = JSON.parse(a.dados), d = { ...n, fonte: era.fonte, ...(era.audio ? { audio: era.audio } : {}) }, r = await hqGrava(db, 'hq_animacoes', c, d, agora, 'animacao');
      return r.ok ? slidesJson({ ok: true, animacao: { id: c.id, atualizado: agora } }) : r;
    }

    if (request.method === 'POST' && rota === 'animacao/apagar') {
      const { id } = await request.json(), a = hqIdOk(id) && await db.prepare('SELECT * FROM hq_animacoes WHERE id = ?').bind(id).first();
      if (!a) return slidesJson({ erro: 'animação não encontrada' }, 404);
      await db.prepare('DELETE FROM hq_animacoes WHERE id = ?').bind(id).run();
      await hqTiraAudio(env, id, JSON.parse(a.dados).audio?.chave);
      return slidesJson({ ok: true });
    }

    // áudio da página: um por animação. Sem arquivo = tirar
    if (request.method === 'POST' && rota === 'animacao/audio') {
      const f = await request.formData(), id = f.get('id'), arq = f.get('arquivo'), a = hqIdOk(id) && await db.prepare('SELECT * FROM hq_animacoes WHERE id = ?').bind(id).first();
      if (!a) return slidesJson({ erro: 'animação não encontrada' }, 404);
      const d = JSON.parse(a.dados), velho = d.audio?.chave;
      delete d.audio;
      if (arq && typeof arq !== 'string') {
        if (arq.size > 25000000) return slidesJson({ erro: 'áudio acima de 25 MB' }, 413);
        const b = new Uint8Array(await arq.arrayBuffer()), s = (i, n) => String.fromCharCode(...b.subarray(i, i + n));
        const tipo = s(0, 3) === 'ID3' || (b[0] === 255 && (b[1] & 224) === 224 && (b[1] & 6) !== 0) ? ['mp3', 'audio/mpeg'] : s(0, 4) === 'RIFF' && s(8, 4) === 'WAVE' ? ['wav', 'audio/wav'] : s(4, 4) === 'ftyp' ? ['m4a', 'audio/mp4'] : s(0, 4) === 'OggS' ? ['ogg', 'audio/ogg'] : b[0] === 0x1a && b[1] === 0x45 ? ['webm', 'audio/webm'] : b[0] === 255 && (b[1] & 246) === 240 ? ['aac', 'audio/aac'] : null;
        const dur = Number(f.get('dur'));
        if (!tipo || !(dur > 0 && dur <= 600)) return slidesJson({ erro: 'use um áudio MP3, WAV, M4A, OGG ou WebM de até 10 minutos' }, 400);
        const chave = `hq/som_${crypto.randomUUID().replace(/-/g, '')}.${tipo[0]}`;
        await env.IMAGENS.put(chave, b, { httpMetadata: { contentType: tipo[1] } });
        d.audio = { chave, mime: tipo[1], nome: String(f.get('nome') || 'áudio').slice(0, 120), dur: Math.round(dur * 1000) / 1000 };
      }
      await db.prepare('UPDATE hq_animacoes SET dados = ?, atualizado = ? WHERE id = ?').bind(JSON.stringify(d), agora, id).run();
      if (velho) await hqTiraAudio(env, id, velho);
      return slidesJson({ ok: true, animacao: { atualizado: agora, audio: hqAnimaSai({ id, dados: JSON.stringify(d), atualizado: agora }).audio } });
    }

    if (request.method === 'GET' && rota.startsWith('som/')) {
      const id = rota.slice(4), a = hqIdOk(id) && await db.prepare('SELECT dados FROM hq_animacoes WHERE id = ?').bind(id).first(), s = a && JSON.parse(a.dados).audio, o = s && await env.IMAGENS.get(s.chave);
      if (!o) return slidesJson({ erro: 'não encontrado' }, 404);
      return new Response(o.body, { headers: { 'content-type': s.mime, 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' } });
    }

    if (request.method === 'GET' && rota.startsWith('versoes/')) {
      const id = rota.slice(8);
      if (!hqIdOk(id)) return slidesJson({ erro: 'página inválida' }, 400);
      const l = (await db.prepare('SELECT * FROM hq_versoes WHERE pagina = ? ORDER BY atualizado DESC, rowid DESC').bind(id).all()).results;
      return slidesJson({ versoes: l.map(x => ({ id: x.id, quando: x.atualizado, ...JSON.parse(x.dados) })) });
    }

    // a página volta a ser como na versão; o que estava nela agora vira uma versão também
    if (request.method === 'POST' && rota === 'versao/retomar') {
      const c = await request.json(), x = hqIdOk(c.id) && await db.prepare('SELECT * FROM hq_versoes WHERE id = ?').bind(c.id).first();
      const linha = x && await db.prepare('SELECT * FROM hq_paginas WHERE id = ?').bind(x.pagina).first();
      if (!linha) return slidesJson({ erro: 'versão não encontrada' }, 404);
      const era = JSON.parse(linha.dados), v = JSON.parse(x.dados);
      if (era.travada) return slidesJson({ erro: HQ_FECHADA }, 423);
      if (String(c.base || '') !== linha.atualizado) return slidesJson({ erro: 'isto mudou em outra aba; recarregue a página' }, 409);
      await hqVersao(db, linha, 'antes');
      const ids = p => [...p.quadros, ...(p.destaques || [])].map(q => q.id), ficam = new Set(ids(v.pagina)), fora = {};
      for (const q of ids(era)) if (!ficam.has(q)) fora[q] = agora;
      for (const [q, quando] of Object.entries(era.fora || {})) if (!ficam.has(q)) fora[q] = quando;
      const d = { ...v.pagina, ordem: era.ordem, bloco: era.bloco, capa: era.capa, trecho: era.trecho, travada: false, ...(Object.keys(fora).length ? { fora } : {}) }, pre = `q-${linha.obra}-${linha.id}-`;
      const resp = await hqGrava(db, 'hq_paginas', { id: linha.id, base: c.base }, d, agora, 'pagina');
      if (!resp.ok) return resp;
      for (const [q, im] of Object.entries(v.im)) {
        const i = await db.prepare('SELECT * FROM hq_imagens WHERE id = ? AND quadro = ?').bind(im, pre + q).first();
        if (i && JSON.parse(i.dados).chave) await db.batch([db.prepare("UPDATE hq_imagens SET estado = 'pronta' WHERE quadro = ? AND estado = 'escolhida'").bind(pre + q), db.prepare("UPDATE hq_imagens SET estado = 'escolhida' WHERE id = ?").bind(im)]);
      }
      return slidesJson({ ...(await resp.json()), imagens: await hqImagensDe(db, pre) });
    }

    if (request.method === 'POST' && rota === 'pagina/apagar') {
      const { id } = await request.json(), p = hqIdOk(id) && await db.prepare('SELECT * FROM hq_paginas WHERE id = ?').bind(id).first();
      if (!p) return slidesJson({ erro: 'página não encontrada' }, 404);
      const miolo = (await db.prepare('SELECT id, dados FROM hq_paginas WHERE obra = ?').bind(p.obra).all()).results.filter(x => !JSON.parse(x.dados).capa);
      if (JSON.parse(p.dados).travada) return slidesJson({ erro: HQ_FECHADA }, 423);
      if (miolo.length < 2 && miolo.some(x => x.id === id)) return slidesJson({ erro: 'a HQ precisa de pelo menos uma página' }, 400);
      const dp = JSON.parse(p.dados);
      for (const q of [...dp.quadros.map(x => x.id), ...(dp.destaques || []).map(x => x.id), ...Object.keys(dp.fora || {}), ...(await hqNasVersoes(db, id)).quadros]) await hqLimpaQuadro(env, `q-${p.obra}-${id}-${q}`);
      const som = await db.prepare("SELECT json_extract(dados, '$.audio.chave') AS k FROM hq_animacoes WHERE id = ?").bind(id).first();
      if (som) await hqTiraAudio(env, id, som.k);
      await db.batch([db.prepare('DELETE FROM hq_notas WHERE pagina = ?').bind(id), db.prepare('DELETE FROM hq_animacoes WHERE id = ?').bind(id), db.prepare('DELETE FROM hq_versoes WHERE pagina = ?').bind(id), db.prepare('DELETE FROM hq_paginas WHERE id = ?').bind(id)]);
      return slidesJson({ ok: true });
    }

    if (request.method === 'GET' && rota === 'disposicoes') {
      const l = (await db.prepare('SELECT * FROM hq_disposicoes ORDER BY atualizado, id').all()).results;
      return slidesJson({ disposicoes: l.map(x => ({ ...JSON.parse(x.dados), id: x.id })) });
    }

    if (request.method === 'POST' && rota === 'disposicao') {
      const c = await request.json(), formas = c && Array.isArray(c.formas) ? c.formas : [];
      if (!formas.length || formas.length > 12 || !formas.every(hqFormaOk)) return slidesJson({ erro: 'disposição inválida' }, 400);
      if ((await db.prepare('SELECT COUNT(*) AS n FROM hq_disposicoes').first()).n >= 200) return slidesJson({ erro: 'limite de 200 disposições guardadas' }, 400);
      const cam = hqCamadas(c.camadas, formas), d = { formas, camadas: cam.length ? cam : formas.map((_, i) => i) }, id = hqSorteio(12);
      await db.prepare('INSERT INTO hq_disposicoes (id, dados, atualizado) VALUES (?, ?, ?)').bind(id, JSON.stringify(d), agora).run();
      return slidesJson({ ok: true, disposicao: { ...d, id } });
    }

    if (request.method === 'POST' && rota === 'disposicao/apagar') {
      const { id } = await request.json();
      const x = hqIdOk(id) && await db.prepare('DELETE FROM hq_disposicoes WHERE id = ?').bind(id).run();
      return x && x.meta.changes ? slidesJson({ ok: true }) : slidesJson({ erro: 'disposição não encontrada' }, 404);
    }

    if (request.method === 'GET' && rota === 'elenco') {
      const f = (await db.prepare('SELECT * FROM hq_elenco ORDER BY tipo, id').all()).results;
      const imagens = await hqImagensDe(db, 'f-');
      return slidesJson({ fichas: f.map(x => ({ ...JSON.parse(x.dados), id: x.id, tipo: x.tipo, atualizado: x.atualizado })), imagens });
    }

    if (request.method === 'POST' && rota === 'ficha') {
      const c = await request.json(), f = hqFicha(c);
      if (typeof f === 'string') return slidesJson({ erro: f }, 400);
      const { tipo, ...dados } = f;
      if (!c.id) {
        const id = hqSorteio(12);
        const n = await db.prepare('SELECT COUNT(*) AS n FROM hq_elenco').first();
        if (n && n.n >= 400) return slidesJson({ erro: 'limite de 400 fichas' }, 400);
        await db.prepare('INSERT INTO hq_elenco (id, tipo, dados, atualizado) VALUES (?, ?, ?, ?)').bind(id, tipo, JSON.stringify(dados), agora).run();
        return slidesJson({ ok: true, ficha: { ...dados, id, tipo, atualizado: agora } });
      }
      const antes = hqIdOk(c.id) && await db.prepare('SELECT * FROM hq_elenco WHERE id = ?').bind(c.id).first();
      if (!antes) return slidesJson({ erro: 'ficha não encontrada' }, 404);
      const g = await db.prepare('UPDATE hq_elenco SET tipo = ?, dados = ?, atualizado = ? WHERE id = ? AND atualizado = ?').bind(tipo, JSON.stringify(dados), agora, c.id, String(c.base || '')).run();
      if (!g.meta.changes) return slidesJson({ erro: 'esta ficha mudou em outra aba; recarregue a página' }, 409);
      const ficam = new Set(dados.versoes.map(v => v.id));
      for (const v of JSON.parse(antes.dados).versoes || []) if (!ficam.has(v.id)) await hqLimpaQuadro(env, `f-${c.id}-${v.id}`);
      return slidesJson({ ok: true, ficha: { ...dados, id: c.id, tipo, atualizado: agora } });
    }

    if (request.method === 'POST' && rota === 'ficha/apagar') {
      const { id } = await request.json();
      const r = hqIdOk(id) && await db.prepare('SELECT * FROM hq_elenco WHERE id = ?').bind(id).first();
      if (!r) return slidesJson({ erro: 'ficha não encontrada' }, 404);
      for (const v of ['base', ...(JSON.parse(r.dados).versoes || []).map(x => x.id)]) await hqLimpaQuadro(env, `f-${id}-${v}`);
      await db.prepare('DELETE FROM hq_elenco WHERE id = ?').bind(id).run();
      return slidesJson({ ok: true });
    }

    return slidesJson({ erro: 'rota desconhecida' }, 404);
  } catch (e) {
    console.error('hq', e);
    return slidesJson({ erro: 'falha no servidor' }, 500);
  }
}

const hqMm = n => typeof n === 'number' && n >= 10 && n <= 330;
const hqOntem = () => new Date(Date.now() - 864e5).toISOString();
async function hqUsadas(db) {
  const r = await db.prepare("SELECT COUNT(*) AS n FROM hq_imagens WHERE id LIKE 'hq\\_%' ESCAPE '\\' AND atualizado > ?").bind(hqOntem()).first();
  return r ? r.n : 0;
}

const hqIdOk = s => typeof s === 'string' && /^[a-z0-9]{4,20}$/.test(s);
const hqSorteio = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => 'abcdefghijklmnopqrstuvwxyz234567'[b & 31]).join('');

// confere e limpa uma ficha; devolve o texto do erro se não servir
function hqFicha(c) {
  if (!c || typeof c !== 'object') return 'ficha inválida';
  if (!['personagem', 'cenario', 'artefato'].includes(c.tipo)) return 'tipo inválido';
  const t = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
  const nome = t(c.nome, 80);
  if (!nome) return 'dê um nome à ficha';
  if (c.versoes !== undefined && !Array.isArray(c.versoes)) return 'versões inválidas';
  if ((c.versoes || []).length > 40) return 'limite de 40 versões por ficha';
  const usados = new Set(['base']), versoes = [];
  for (const v of c.versoes || []) {
    let id = hqIdOk(v && v.id) ? v.id : hqSorteio(8);
    while (usados.has(id)) id = hqSorteio(8);
    usados.add(id);
    versoes.push({ id, nome: t(v && v.nome, 80) || 'Sem nome', descricao: t(v && v.descricao, 1500) });
  }
  const f = { tipo: c.tipo, nome, descricao: t(c.descricao, 1500), notas: t(c.notas, 1500), hq: hqIdOk(c.hq) ? c.hq : '', versoes };
  if (c.tipo === 'personagem') f.voz = { cor: /^#[0-9a-f]{6}$/i.test(c.voz && c.voz.cor) ? c.voz.cor : '#ffffff', fonte: t(c.voz && c.voz.fonte, 40) || 'Comic Neue' };
  return f;
}

// apaga os arquivos de um quadro; as linhas ficam sem arquivo, para o limite de 24 h continuar certo
async function hqLimpaQuadro(env, quadro) {
  const { results } = await env.DB.prepare('SELECT id, dados FROM hq_imagens WHERE quadro = ?').bind(quadro).all();
  for (const r of results) {
    const d = JSON.parse(r.dados);
    await env.DB.prepare("UPDATE hq_imagens SET estado = 'apagada', dados = ? WHERE id = ?").bind(JSON.stringify({ ...d, chave: undefined, mini: undefined }), r.id).run();
    await hqSoltaArquivos(env, d);
  }
}
// HQs duplicadas dividem o mesmo arquivo: ele só sai quando nenhuma imagem o usa mais (chamar depois de tirar a chave da linha apagada)
async function hqSoltaArquivos(env, d) {
  for (const k of [d.chave, d.mini]) {
    if (!k) continue;
    const uso = await env.DB.prepare("SELECT id FROM hq_imagens WHERE estado != 'apagada' AND (json_extract(dados, '$.chave') = ? OR json_extract(dados, '$.mini') = ?) LIMIT 1").bind(k, k).first();
    if (!uso) await env.IMAGENS.delete(k);
  }
}

// arquivos de uma versão na biblioteca: nome -> tamanho
async function hqArquivosLivro(env, id, v) {
  const pre = `hq/livro/${id}/${v}/`, tem = new Map();
  let cursor;
  do { const l = await env.IMAGENS.list({ prefix: pre, cursor }); l.objects.forEach(o => tem.set(o.key.slice(pre.length), o.size)); cursor = l.truncated ? l.cursor : null; } while (cursor);
  return tem;
}
async function hqLimpaLivro(env, id, v) {
  const l = [...(await hqArquivosLivro(env, id, v)).keys()].map(k => `hq/livro/${id}/${v}/${k}`);
  for (let i = 0; i < l.length; i += 900) await env.IMAGENS.delete(l.slice(i, i + 900));
}
const hqLinha = x => ({ ...JSON.parse(x.dados), id: x.id, atualizado: x.atualizado });

// imagens prontas por quadro, a escolhida primeiro; o prefixo só vem de ids já conferidos
async function hqImagensDe(db, prefixo) {
  const { results } = await db.prepare("SELECT id, quadro, estado, json_extract(dados, '$.de') AS de, json_extract(dados, '$.nome') AS nome FROM hq_imagens WHERE substr(quadro, 1, ?) = ? AND estado IN ('pronta', 'escolhida') ORDER BY estado, atualizado DESC").bind(prefixo.length, prefixo).all();
  const m = {};
  for (const i of results) (m[i.quadro] ||= []).push({ id: i.id, estado: i.estado, ...(i.de ? { de: i.de } : {}), ...(i.nome && i.quadro.startsWith('b-') ? { nome: i.nome } : {}) });
  return m;
}

// grava só se ninguém mudou nesse meio-tempo (base = "atualizado" lido antes)
// blocos de páginas (capítulos) da HQ, na ordem
function hqBlocos(l, t) {
  const v = new Set();
  return (Array.isArray(l) ? l : []).filter(b => b && hqIdOk(b.id) && t(b.nome, 80) && !v.has(b.id) && v.add(b.id)).slice(0, 100).map(b => ({ id: b.id, nome: t(b.nome, 80) }));
}
// letreiro da capa: itens sobre a imagem, medidas em mm (pos em décimos de mm)
function hqArte(a) {
  if (!a || !Array.isArray(a.itens)) return null;
  const n = (v, x, y, p) => typeof v === 'number' && isFinite(v) ? Math.min(y, Math.max(x, v)) : p, s = (v, m) => typeof v === 'string' ? v.slice(0, m) : '';
  const cor = v => /^#[0-9a-f]{6}$/i.test(v) ? v : '', fonte = v => /^[A-Za-z0-9 ]{1,40}$/.test(v) ? v : '', v = new Set();
  return { itens: a.itens.filter(i => i && hqIdOk(i.id) && !v.has(i.id) && v.add(i.id) && ['titulo', 'subtitulo', 'creditos', 'edicao', 'preco', 'logo', 'texto'].includes(i.t)).slice(0, 40).map(i => ({
    id: i.id, t: i.t, on: i.on === true, canto: Math.round(n(i.canto, 0, 8, 1)), pos: Array.isArray(i.pos) && i.pos.length === 2 ? [n(i.pos[0], 0, 1480, 740), n(i.pos[1], 0, 2100, 1050)] : null,
    fonte: fonte(i.fonte) || 'Oswald', tam: n(i.tam, 1, 90, 7), cor: cor(i.cor) || '#ffffff', alto: i.alto !== false, giro: n(i.giro, -180, 180, 0), incl: n(i.incl, -30, 30, 0),
    cont: cor(i.cont), contw: n(i.contw, 0, 10, 1), somb: cor(i.somb), sombd: n(i.sombd, 0, 20, 2), fundo: cor(i.fundo), faixa: i.faixa === true, cargo: i.cargo === true, lado: i.lado === true, nome: i.nome === true,
    tx: s(i.tx, 300), antes: i.antes === true, folga: n(i.folga, -20, 40, 3), linhas: (Array.isArray(i.linhas) ? i.linhas : []).slice(0, 20).map(l => ({ n: Math.round(n(l?.n, 1, 40, 1)), cor: cor(l?.cor), tam: n(l?.tam, 0, 120, 0), fonte: fonte(l?.fonte) })),
  })) };
}
const HQ_CAPAS = ['capa', 'verso-capa', 'verso-contra', 'contra'];
const HQ_FECHADA = 'esta página está fechada; reabra para editar';
// quadro "q-<hq>-<página>-<quadro>" de uma página fechada?
async function hqTravado(db, quadro) {
  const m = /^q-[a-z0-9]+-([a-z0-9]+)-/.exec(quadro), p = m && await db.prepare('SELECT dados FROM hq_paginas WHERE id = ?').bind(m[1]).first();
  return !!p && JSON.parse(p.dados).travada === true;
}
// ---- versões da página: { motivo, pagina, im: { quadro: imagem escolhida } } ----
// 'travada' (quadros travados ou destravados), 'fechada' (página fechada), 'auto' (a cada 10 min de edição), 'antes' (de retomar outra), 'outra' (de outra aba)
const HQ_AUTO = 15, HQ_TRAVADAS = 40, HQ_ESPERA = 6e5;
const hqConteudo = v => JSON.stringify([v.pagina.quadros, v.pagina.formas, v.pagina.camadas, v.pagina.destaques || [], v.pagina.arte || 0, v.pagina.html || '', v.pagina.nome || '', v.im]);
// ---- animações: uma por página (id = id da página). fonte = cópia da página fechada + imagem de cada quadro ----
async function hqFonte(db, linha) {
  const p = JSON.parse(linha.dados), pre = `q-${linha.obra}-${linha.id}-`, l = await hqImagensDe(db, pre), im = {};
  for (const q of p.quadros) if (l[pre + q.id]) im[q.id] = l[pre + q.id][0].id;
  return { pagina: { quadros: p.quadros, formas: p.formas, camadas: p.camadas, ...(p.destaques ? { destaques: p.destaques } : {}) }, im };
}
// só campos conhecidos, números dentro do limite
function hqAnimacao(c) {
  const num = (v, a, z, p) => typeof v === 'number' && isFinite(v) ? Math.min(z, Math.max(a, v)) : p, pal = v => typeof v === 'string' && /^[a-z0-9-]{1,20}$/.test(v) ? v : '';
  const ef = e => ({ e: pal(e?.e), ...(typeof e?.t === 'number' ? { t: num(e.t, 0, 10, 0.5) } : {}), ...(typeof e?.f === 'number' ? { f: num(e.f, 0, 3, 1) } : {}), ...(pal(e?.d) ? { d: pal(e.d) } : {}) });
  const ids = (l, n) => (Array.isArray(l) ? l : []).filter(hqIdOk).slice(0, n), pos = v => ({ x: num(v?.x, -2, 2, 0), y: num(v?.y, -2, 2, 0), z: num(v?.z, 0.2, 4, 1) });
  const vistos = new Set(), passos = [];
  for (const p of (Array.isArray(c.passos) ? c.passos : []).slice(0, 80)) {
    if (!p || !hqIdOk(p.id) || vistos.has(p.id)) return null;
    vistos.add(p.id);
    passos.push({ id: p.id, qs: ids(p.qs, 12), bs: ids(p.bs, 300), ds: ids(p.ds, 12), on: p.on !== false, ...(typeof p.dur === 'number' ? { dur: num(p.dur, 0.2, 120, 2) } : {}), ...(typeof p.ini === 'number' ? { ini: num(p.ini, 0, 3600, 0) } : {}), ...(Array.isArray(p.bt) ? { bt: p.bt.slice(0, 300).map(x => num(x, 0, 3600, 0)) } : {}),
      ...Object.fromEntries(['ent', 'mov', 'sai', 'bal', 'tra'].filter(k => p[k]).map(k => [k, ef(p[k])])), ...(p.h ? { h: pos(p.h) } : {}), ...(p.v ? { v: pos(p.v) } : {}) });
  }
  return { montagem: pal(c.montagem), chao: pal(c.chao), fundo: hqIdOk(c.fundo) ? c.fundo : '', tempo: { modo: ['auto', 'fixo', 'audio'].includes(c.tempo?.modo) ? c.tempo.modo : 'auto', total: num(c.tempo?.total, 1, 600, 15) }, ...Object.fromEntries(['fun', 'ent', 'mov', 'sai', 'bal', 'tra'].map(k => [k, ef(c[k])])), letra: num(c.letra, 0.5, 3, 1), balaoSo: c.balaoSo === true, solta: c.solta === true, clima: pal(c.clima), passos,
    // lugar dos balões arrastados na prévia, por formato, em fração da tela
    pos: Object.fromEntries(Object.entries(c.pos && typeof c.pos === 'object' ? c.pos : {}).filter(([k, v]) => hqIdOk(k) && v).slice(0, 300).map(([k, v]) => [k, Object.fromEntries(['h', 'v'].filter(f => Array.isArray(v[f])).map(f => [f, [num(v[f][0], -2, 2, 0), num(v[f][1], -2, 2, 0)]]))])) };
}
async function hqTiraAudio(env, id, chave) {
  if (!chave) return;
  const uso = await env.DB.prepare("SELECT id FROM hq_animacoes WHERE id != ? AND json_extract(dados, '$.audio.chave') = ? LIMIT 1").bind(id, chave).first();
  if (!uso) await env.IMAGENS.delete(chave);
}
const hqAnimaSai = x => { const d = JSON.parse(x.dados); return { ...d, id: x.id, atualizado: x.atualizado, audio: d.audio ? { nome: d.audio.nome, dur: d.audio.dur, id: d.audio.chave.split('/').pop() } : null }; };

async function hqVersao(db, linha, motivo) {
  const p = JSON.parse(linha.dados);
  if (!p.quadros.length && !(p.html || '').trim()) return '';
  const { results: todas } = await db.prepare('SELECT * FROM hq_versoes WHERE pagina = ? ORDER BY atualizado DESC, rowid DESC').bind(linha.id).all(), u = todas[0];
  if (motivo === 'auto' && u && Date.now() - Date.parse(u.atualizado) < HQ_ESPERA) return '';
  const im = {}, pre = `q-${linha.obra}-${linha.id}-`;
  const l = await hqImagensDe(db, pre);
  for (const q of p.quadros) if (l[pre + q.id]) im[q.id] = l[pre + q.id][0].id;
  const v = { motivo, pagina: { ...p, fora: undefined }, im }, agora = new Date().toISOString();
  if (u) {
    const du = JSON.parse(u.dados);
    // nada mudou desde a última: não repete, só passa a valer como travada
    if (hqConteudo(du) === hqConteudo(v)) {
      if (motivo === 'travada' || motivo === 'fechada') await db.prepare('UPDATE hq_versoes SET dados = ?, atualizado = ? WHERE id = ?').bind(JSON.stringify(v), agora, u.id).run();
      return u.id;
    }
  }
  const id = hqSorteio(12);
  await db.prepare('INSERT INTO hq_versoes (id, pagina, obra, dados, atualizado) VALUES (?, ?, ?, ?, ?)').bind(id, linha.id, linha.obra, JSON.stringify(v), agora).run();
  const auto = x => !['travada', 'fechada'].includes(JSON.parse(x.dados).motivo), eAuto = !['travada', 'fechada'].includes(motivo);
  for (const x of todas.filter(x => auto(x) === eAuto).slice((eAuto ? HQ_AUTO : HQ_TRAVADAS) - 1)) await db.prepare('DELETE FROM hq_versoes WHERE id = ?').bind(x.id).run();
  return id;
}
// página de um quadro "q-<hq>-<página>-<quadro>"
async function hqPaginaDe(db, quadro) {
  const m = /^q-[a-z0-9]+-([a-z0-9]+)-/.exec(quadro);
  return m ? db.prepare('SELECT * FROM hq_paginas WHERE id = ?').bind(m[1]).first() : null;
}
// o que as versões guardadas ainda usam: quadros, destaques e imagens
async function hqNasVersoes(db, pagina) {
  const quadros = new Set(), imagens = new Set();
  const anima = await db.prepare("SELECT json_extract(dados, '$.fonte') AS dados FROM hq_animacoes WHERE id = ?").bind(pagina).first();
  for (const x of [...(await db.prepare('SELECT dados FROM hq_versoes WHERE pagina = ?').bind(pagina).all()).results, ...(anima ? [anima] : [])]) {
    const v = JSON.parse(x.dados);
    for (const q of v.pagina.quadros) quadros.add(q.id);
    for (const d of v.pagina.destaques || []) { quadros.add(d.id); imagens.add(d.im); if (d.o) imagens.add(d.o); }
    for (const i of Object.values(v.im)) imagens.add(i);
  }
  return { quadros, imagens };
}
async function hqGrava(db, tabela, c, dados, agora, nome) {
  const g = hqIdOk(c.id) && await db.prepare(`UPDATE ${tabela} SET dados = ?, atualizado = ? WHERE id = ? AND atualizado = ?`).bind(JSON.stringify(dados), agora, c.id, String(c.base || '')).run();
  if (!g || !g.meta.changes) return slidesJson({ erro: 'isto mudou em outra aba ou foi apagado; recarregue a página' }, 409);
  return slidesJson({ ok: true, [nome]: { ...dados, id: c.id, atualizado: agora } });
}

// confere e limpa uma página; medidas em mm sobre o A5 (148 x 210)
// forma de um quadro em mm sobre o A5: [x, y, largura, altura] ou lista de pontos [x, y]
function hqFormaOk(f) {
  const n = v => typeof v === 'number' && v >= -10 && v <= 230;
  return Array.isArray(f) && (f.length === 4 && f.every(n) || f.length >= 3 && f.length <= 12 && f.every(p => Array.isArray(p) && p.length === 2 && p.every(n)));
}
const hqCamadas = (l, formas) => Array.isArray(l) && l.length === formas.length && formas.every((_, i) => l.includes(i)) ? l : [];

function hqPagina(c) {
  if (!c || typeof c !== 'object') return 'página inválida';
  const t = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '', num = (v, a, z, p) => typeof v === 'number' && isFinite(v) ? Math.min(z, Math.max(a, v)) : p;
  // página especial (índice, abertura de capítulo): HTML livre, mostrado sempre num iframe sandbox sem scripts
  if (c.especie === 'html') {
    if (typeof c.html === 'string' && c.html.length > 600000) return 'HTML acima de 600 mil caracteres; use imagens por endereço';
    return { especie: 'html', ordem: num(c.ordem, -1e6, 1e6, 1), capa: HQ_CAPAS.includes(c.capa) ? c.capa : '', bloco: hqIdOk(c.bloco) ? c.bloco : '', travada: c.travada === true, nome: t(c.nome, 80), html: typeof c.html === 'string' ? c.html : '', quadros: [], formas: [], disp: '', estado: 'aberta' };
  }
  const qs = Array.isArray(c.quadros) ? c.quadros : [];
  if (qs.length > 12) return 'limite de 12 quadros por página';
  const par = v => v && hqIdOk(v.f) ? { f: v.f, v: hqIdOk(v.v) ? v.v : '' } : null, usados = new Set(), quadros = [];
  for (const q of qs) {
    if (!q || !hqIdOk(q.id) || usados.has(q.id)) return 'quadro inválido';
    usados.add(q.id);
    const lista = l => (Array.isArray(l) ? l : []).map(par).filter(Boolean).slice(0, 12);
    quadros.push({ id: q.id, cena: t(q.cena, 1500), detalhes: t(q.detalhes, 800), gente: lista(q.gente), lugar: par(q.lugar), artefatos: lista(q.artefatos), tamanho: ['p', 'm', 'g', 't'].includes(q.tamanho) ? q.tamanho : '', falas: hqFalas(q.falas, t), plano: t(q.plano, 60), livre: t(q.livre, 60), foco: { x: num(q.foco?.x, 0, 100, 50), y: num(q.foco?.y, 0, 100, 50), z: num(q.foco?.z, 1, 3, 1) }, ...hqBaloes(q, t, num) });
  }
  // destaques: imagens soltas na página, em mm; as imagens ficam em hq_imagens como as de um quadro (q-<hq>-<página>-<destaque>)
  const destaques = [];
  for (const d of (Array.isArray(c.destaques) ? c.destaques : []).slice(0, 12)) {
    if (!d || !hqIdOk(d.id) || usados.has(d.id) || !slidesIdOk(d.im)) return 'destaque inválido';
    usados.add(d.id);
    destaques.push({ id: d.id, im: d.im, x: num(d.x, -400, 400, 0), y: num(d.y, -400, 400, 0), l: num(d.l, 4, 400, 60), a: num(d.a, 1, 1600, 60), ...(num(d.g, -180, 180, 0) ? { g: num(d.g, -180, 180, 0) } : {}), ...(d.e === true ? { e: true } : {}), ...(typeof d.n === 'number' ? { n: Math.round(num(d.n, 0, 12, 0)) } : {}), ...(slidesIdOk(d.o) ? { o: d.o, fd: Math.round(num(d.fd, 1, 3, 1)) } : {}) });
  }
  let formas = Array.isArray(c.formas) ? c.formas : [];
  if (formas.length !== quadros.length || !formas.every(hqFormaOk)) formas = [];
  // camadas: ordem de desenho, do fundo para a frente (vazio = ordem de leitura)
  const camadas = hqCamadas(c.camadas, formas);
  const vistos = new Set(), trecho = (Array.isArray(c.trecho) ? c.trecho : []).filter(x => x && hqIdOk(x.id) && !vistos.has(x.id) && vistos.add(x.id)).slice(0, 600).map(x => ({ id: x.id }));
  return { especie: 'quadros', ordem: num(c.ordem, -1e6, 1e6, 1), capa: HQ_CAPAS.includes(c.capa) ? c.capa : '', bloco: hqIdOk(c.bloco) ? c.bloco : '', travada: c.travada === true, ...(HQ_CAPAS.includes(c.capa) ? { arte: hqArte(c.arte) } : {}), trecho, quadros, ...(destaques.length ? { destaques } : {}), formas, camadas, disp: formas.length ? t(c.disp, 8) : '', estado: c.estado === 'fechada' && formas.length ? 'fechada' : 'aberta' };
}

const HQ_TRECHOS = ['scene', 'action', 'character', 'paren', 'dialogue', 'trans', 'shot', 'super', 'marker', 'item'];
function hqFalas(l, t) {
  const v = new Set();
  return (Array.isArray(l) ? l : []).filter(f => f && hqIdOk(f.id) && !v.has(f.id) && v.add(f.id)).slice(0, 60).map(f => ({ id: f.id, q: hqIdOk(f.q) ? f.q : '', t: HQ_BALOES.includes(f.t) ? f.t : 'fala', tx: t(f.tx, 1000) }));
}

// balões de um quadro: posição em décimos de mm, relativa ao quadro; base = medida do quadro quando foram postos
const HQ_BALOES = ['fala', 'sussurro', 'grito', 'impacto', 'pensamento', 'maquina', 'medo', 'canto', 'especial', 'narracao'];
function hqBaloes(q, t, num) {
  const P = v => num(v, -3000, 4000, 0), ids = new Set(), l = [];
  for (const b of (Array.isArray(q.baloes) ? q.baloes : []).slice(0, 300)) {
    if (!b || !hqIdOk(b.id) || ids.has(b.id)) continue;
    ids.add(b.id);
    l.push({ id: b.id, t: HQ_BALOES.includes(b.t) ? b.t : 'fala', q: hqIdOk(b.q) ? b.q : '', tx: t(b.tx, 1000), x: P(b.x), y: P(b.y), l: num(b.l, 40, 1300, 230), s: num(b.s, -100, 100, 0), w: num(b.w, 6, 160, 40), p: num(b.p, 0, 100, 85), k: [num(b.k?.[0], -2, 2, 0.5), num(b.k?.[1], -2, 2, 0)], pt: num(b.pt, 4, 48, 8.5), tip: [P(b.tip?.[0]), P(b.tip?.[1])], z: num(b.z, -1e6, 1e6, 0), f: t(b.f, 40), bl: hqIdOk(b.bl) ? b.bl : '', pai: hqIdOk(b.pai) ? b.pai : '', fixo: b.fixo === true,
      // braço livre (com ou sem, dobras, quina, de onde sai) e letra do balão todo; só quando mudados
      ...(['sem', 'com'].includes(b.br) ? { br: b.br } : {}), ...(Array.isArray(b.dob) ? { dob: b.dob.slice(0, 6).map(p => [num(p?.[0], -6, 6, 0.5), num(p?.[1], -6, 6, 0)]) } : {}),
      ...(b.quina === true ? { quina: true } : {}), ...(typeof b.sai === 'number' ? { sai: num(b.sai, -180, 180, 0) } : {}), ...(b.ng === true ? { ng: true } : {}), ...(b.it === true ? { it: true } : {}) });
  }
  const por = new Map(l.map(b => [b.id, b]));
  for (const b of l) { let p = b, n = 0; while (p && p.pai && n++ < 301) p = por.get(p.pai); if (!p || n > 300) b.pai = ''; }
  const bocas = {};
  for (const [k, v] of Object.entries(q.bocas && typeof q.bocas === 'object' ? q.bocas : {}).slice(0, 20)) if (hqIdOk(k) && Array.isArray(v)) bocas[k] = [P(v[0]), P(v[1])];
  return { baloes: l, bocas, base: Array.isArray(q.base) ? [num(q.base[0], 50, 2200, 0), num(q.base[1], 50, 2200, 0)] : [0, 0] };
}
