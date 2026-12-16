# roteiros · API HTTP e banco (`/api/roteiros/*`, função `apiRoteiros` em `_worker.js`)

Editor de roteiro em `lab/roteiros/` (principal) e `lab/roteiros/v2/` (cópia de trabalho da dona; só vira principal depois de validada).
Mesmo banco (`env.DB`, gira-dados) e mesma chave (`EDITOR_CHAVE`, conferida por `slidesChaveOk`) do criador de slides.
Respostas e erros no mesmo formato da API de slides (`slidesJson`, `{erro}` + status). Sem CORS.

## Rotas (todas pedem a chave; não há rota aberta)
| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| GET | `ping` | — | `{ok:true}` |
| GET | `estado` | — | `{schema:"gira-roteiro-banco", version:1, scripts:Record<id,Roteiro>, versions:Record<id,Versao>}` (as duas chaves sempre presentes) |
| POST | `sync` | `{upsert:{scripts?,versions?: Record<id,obj>}, remove:{scripts?,versions?: id[]}}` | `{ok, gravados, em}` |

## Esquema
```sql
CREATE TABLE roteiros_roteiros (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL);
CREATE TABLE roteiros_versoes  (id TEXT PRIMARY KEY, roteiro TEXT, dados TEXT NOT NULL, atualizado TEXT NOT NULL);
```
- Criado por `roteirosSchema` (`CREATE TABLE IF NOT EXISTS` + flag em memória). Mapa: `ROTEIROS_TABELAS = {scripts, versions}`.
- `roteiros_versoes.roteiro` = id do roteiro (`dados.sid`), coluna para apagar as versões junto com o roteiro.

## Semântica de `sync`
- Upsert por id; o servidor força `dados.id = id`. Ignora em silêncio: id inválido (`slidesIdOk`), roteiro sem `blocks` (array), versão sem `sid` válido.
- `remove.scripts` apaga o roteiro E todas as versões dele. `remove.versions` apaga só a versão.
- Última gravação vence, item a item. Lotes do cliente até ~1,5 MB; servidor em `batch` de 50.

## Formato (o mesmo do cliente; o servidor não reinterpreta)
- Roteiro: `{id, title, credit, author, contact, draft, s:{nums,contd,tags,tp}, blocks:[{id, t, x, d?, c?}], created, updated}`. `t` ∈ scene, action, character, paren, dialogue, trans, shot, super, marker, item. `updated` (ms) decide quem vence na junção.
- Versão: `{id, sid, name, kind:"manual"|"auto"|"restore"|"import", at, words, pages, blocks}`.

## Cliente (`lab/roteiros*/index.html`, bloco "banco do site")
- Só liga em gira.guru / localhost e fora do Claude (no artifact do Claude o editor usa o armazenamento do próprio Claude).
- Chave: `localStorage['gira-roteiro-chave']`; se ausente, usa `gira-slides-chave` (conecta sozinho onde os slides já estão conectados). Desconectar grava `'-'` (não volta a usar a chave dos slides).
- Cópia de trabalho: `localStorage[LS]` (`gira-roteiro-v1` na principal, `gira-roteiro-v2` na v2). Hashes do que já foi enviado: `localStorage[LS+'-banco']`.
- `enviarBanco`: manda só o que mudou desde o último envio (hash por item) e remove o que sumiu daqui. Chamado ~1,2 s depois de cada gravação (`saveDoc`).
- `puxarBanco` (ao abrir e em "Trazer do banco"): junta; vence o `updated` mais recente; o que já tinha sido enviado e não está mais no banco é apagado daqui (apagado em outro computador).
- UI: painel Roteiros → "Banco do site" (conectar, enviar agora, trazer do banco, desconectar). Status no topo: "salvo no banco do site".
