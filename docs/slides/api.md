# slides · API HTTP (`/api/slides/*`, função `apiSlides` em `_worker.js`)

Respostas JSON com `cache-control: no-store` (as abertas: `public, max-age=30`). Erro: `{erro: string}` + status HTTP.
Não envia cabeçalhos CORS de propósito: só páginas de gira.guru usam a API.

## Autenticação
- `Authorization: Bearer <chave>`. A chave é comparada ao segredo `EDITOR_CHAVE` por SHA-256 + `crypto.subtle.timingSafeEqual` (`slidesChaveOk`).
- Sem `EDITOR_CHAVE` configurado → 503 em todas as rotas fechadas.
- Chave errada ou ausente → 401.
- Existe uma chave única (a da dona). Não há usuários nem papéis.

## Rotas abertas
| Método | Rota | Resposta |
|---|---|---|
| GET | `publicadas` | `{schema:"gira-slides-publicadas", version:1, narratives:[{title, slug, url:"/api/slides/p/<slug>", description}]}` |
| GET | `p/<slug>` | Pacote `kind:"narrative"` com a narrativa e só os slides, coleções e temas que ela usa (`slidesPacote`). Slug inválido → 400; não existe → 404 |

## Rotas com chave
| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| GET | `ping` | — | `{ok:true}` |
| GET | `estado` | — | Pacote `kind:"library"` com tudo |
| POST | `sync` | `{upsert:{slides?,collections?,narratives?,themes?: Record<id,obj>}, remove:{tipo?: id[]}}` | `{ok, gravados, em}` |
| POST | `publicar` | `{id, slug}` (slug `""` despublica) | `{ok, slug}`; 409 se o slug já é de outra narrativa; 404 se a narrativa ainda não está no banco |

## Semântica de `sync`
- Upsert por id (`INSERT ... ON CONFLICT(id) DO UPDATE`). O servidor força `dados.id = id`. Itens com id inválido ou dados que não são objeto são IGNORADOS em silêncio.
- O upsert de narrativa NÃO mexe na coluna `slug` (só `publicar` mexe). `dados.slug` vem do cliente.
- Sem controle de concorrência: a última gravação vence, item a item.
- O cliente manda lotes de até ~1,5 MB e o servidor executa em `batch` de 50.

## Contrato com o cliente (não quebrar)
- O cliente lê `j.erro` para a mensagem e `status === 401` para desligar o banco.
- `estado` MUST devolver as quatro chaves (`themes, slides, collections, narratives`), mesmo vazias.
- Rota nova: mesma forma de erro, entrada validada (ids/slugs com as regex existentes), SQL com `bind`. Ver checklist em `seguranca.md`.
