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
