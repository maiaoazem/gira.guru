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
