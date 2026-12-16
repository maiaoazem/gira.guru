# banco · Cloudflare D1 "gira-dados"

## Ligação
- `wrangler.jsonc` → `d1_databases[0]`: binding `DB`, nome `gira-dados`. O `database_id` não é segredo.
- No Worker: `env.DB`. Só o `_worker.js` fala com o banco; o navegador fala com a API.
- Um banco para o site todo. Módulos novos (sinais, projetos, biblioteca…) entram como mais tabelas no mesmo banco.

## Convenções (MUST para tabelas novas)
- Prefixo por módulo: `<modulo>_<coisa>` (ex.: `slides_slides`, futuro `sinais_cartas`). Uma rota de API por módulo: `/api/<modulo>/*`.
- Padrão "documento": `id TEXT PRIMARY KEY, dados TEXT NOT NULL (JSON), atualizado TEXT NOT NULL (ISO 8601)`. Colunas extras só para o que precisa de índice, unicidade ou filtro no SQL (ex.: `slug` UNIQUE).
- O JSON em `dados` tem o mesmo formato que o cliente usa. O servidor não reinterpreta campos, a não ser os que viraram coluna.
- Esquema criado pelo próprio Worker com `CREATE TABLE IF NOT EXISTS` (ver `slidesSchema`), guardado por um flag em memória por instância. Não existe pasta de migrações do wrangler.
- SQL sempre com `prepare(...).bind(...)`. Nome de tabela só vem de constante (ex.: `SLIDES_TABELAS`), NEVER de entrada do usuário.
- `db.batch` em lotes de até 50 operações (padrão de `sync`). `IN (...)` em lotes de até 90 ids (padrão de `slidesPacote`), por causa do limite de parâmetros do D1.

## Esquema atual
```sql
CREATE TABLE slides_slides     (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL);
CREATE TABLE slides_colecoes   (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL);
CREATE TABLE slides_narrativas (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL, slug TEXT UNIQUE);
CREATE TABLE slides_temas      (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL);
CREATE TABLE roteiros_roteiros (id TEXT PRIMARY KEY, dados TEXT NOT NULL, atualizado TEXT NOT NULL);
CREATE TABLE roteiros_versoes  (id TEXT PRIMARY KEY, roteiro TEXT, dados TEXT NOT NULL, atualizado TEXT NOT NULL);
```
- Roteiros (`/api/roteiros/*`, `ROTEIROS_TABELAS = {scripts, versions}`): ver `roteiros/api.md`.
- Mapa tipo do cliente → tabela: `SLIDES_TABELAS = {slides, collections, narratives, themes}`.
- `slides_narrativas.slug`: não nulo = publicada. Também é espelhado em `dados.slug`. As duas cópias MUST andar juntas; a rota `publicar` grava as duas.
- Formato de `dados`: ver `slides/modelo.md`.

## Mudar o esquema
- Coluna nova: `ALTER TABLE ... ADD COLUMN` idempotente. O D1 não tem `ADD COLUMN IF NOT EXISTS`: checar com `PRAGMA table_info(<tabela>)` antes ou capturar o erro "duplicate column". Colocar dentro da função de esquema do módulo.
- Campo novo só no JSON: não precisa mexer no banco. O cliente trata a falta do campo (valor padrão ao ler).
- NEVER: `DROP`, renomear coluna ou reescrever todas as linhas sem pedir à dona e sem backup.
- Ver `evoluir.md` § "Tabela ou coluna nova".

## Backup e recuperação
- O D1 tem Time Travel (restauração para um ponto no tempo dos últimos 30 dias) pelo wrangler/painel. Isso é ação da dona: nunca rodar sozinho.
- Toda cópia de trabalho do criador também existe no IndexedDB dos navegadores conectados e pode ser baixada como `.json` (Ajustes → Baixar .json).
- Antes de mudança arriscada em dados, pedir à dona um `.json` da biblioteca ou um export do D1.

## Testar localmente
`wrangler dev --local` usa um SQLite local em `.wrangler/` (ignorado pelo git). Detalhes em `evoluir.md`.
