# arquitetura · site gira.guru

## Peças
```
GitHub maiaoazem/gira.guru (main)
  └─push→ Cloudflare Worker "maia-oazem" (wrangler.jsonc)
            main: _worker.js        (roda antes dos arquivos: run_worker_first)
            assets: "." binding ASSETS   (o repo inteiro, menos .assetsignore)
            d1: binding DB → banco "gira-dados"
            secrets: EDITOR_CHAVE
```
- Domínios: `gira.guru`, `www.gira.guru`, `contexto.gira.guru` (subdomínio → pasta, ver `SUBDOMINIOS` em `_worker.js` e `CLAUDE.md`).
- `.assetsignore`: o que NÃO é servido como arquivo (`.git`, `wrangler.jsonc`, `_worker.js`, `CLAUDE.md`, `scripts`, `docs`, `.dev.vars`, `.wrangler`, arquivos de chave…).
- `.gitignore`: o que nunca entra no git (chaves, `.env*`, `.dev.vars`, `.wrangler`).

## Roteamento (`_worker.js` → `fetch`)
Ordem de avaliação. As rotas de API só valem no domínio principal, nunca num subdomínio de `SUBDOMINIOS`.
| Caminho | Função | Acesso | Faz |
|---|---|---|---|
| `/lab/outlines/` | `outlines` | aberto | troca as metas OG conforme `?filme=` (lê CSV publicado do Google Sheets) |
| `/api/link` | `lerLink` | aberto, CORS gira.guru | lê título/descrição/imagem de uma página externa (editor do blog) |
| `/api/imagem` | `imagemExterna` | só com Referer gira.guru | repassa bytes de imagem externa (para captura em canvas) |
| `/api/slides/*` | `apiSlides` | misto, ver `slides/api.md` | banco do criador de slides |
| subdomínio | — | aberto | serve a pasta mapeada, com cair para a raiz |
| resto | `env.ASSETS.fetch` | aberto | arquivo estático |

## Ferramentas do lab que usam servidor
- `lab/slides/` (criador de slides): D1 via `/api/slides/*`, captura via `/api/imagem`.
- `lab/slides/export/` (exportar .pptx): lê o estado do criador no IndexedDB do navegador (mesma origem). Não chama o banco. Usa `/api/imagem`.
- `blog/editor-futuro/`: `/api/link`.
- `lab/outlines/`: reescrita de metas no servidor.
- As outras ferramentas são estáticas.

## Origem única (importante para segurança)
Todas as páginas de gira.guru compartilham a MESMA origem. Por isso dividem localStorage, IndexedDB e cookies. Um script malicioso em qualquer página do domínio enxergaria os dados do criador. Ver `seguranca.md`.

## Dependências externas em tempo de execução
- CDNs: cdnjs.cloudflare.com (html2canvas 1.4.1, jspdf 2.5.1, jszip 3.10.1), cdn.jsdelivr.net (fontes @fontsource).
- Google Sheets publicado como CSV (outlines e outras ferramentas de sinais).
- Nenhum serviço pago externo; nenhum backend além do Worker.
