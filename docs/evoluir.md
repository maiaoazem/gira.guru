# evoluir · roteiros de mudança

## Antes de qualquer mudança
1. `git pull --ff-only origin main`; trava pre-commit instalada.
2. Ler o doc da área e procurar com grep as funções que você vai tocar.
3. Mudança em algo no ar? Confirmar a aprovação da dona (`regras.md`).

## Campo novo numa entidade (ex.: `Slide.autor`)
1. Ler com valor padrão onde é consumido (`s.autor || ''`). Dado antigo não tem o campo.
2. Criar o campo em `novoSlide` (ou `novaNarrativa`/`novaColecao`) e normalizar em `importarJSON`.
3. Copiar em `copiarSlide` / `duplicarNarrativa` / `duplicarColecao`, se fizer sentido.
4. Banco: nada a fazer (vai dentro de `dados`), a não ser que precise de filtro ou unicidade no SQL. Nesse caso, ver "Tabela ou coluna nova".
5. Exportar .pptx: se o campo afeta a renderização, refletir em `export/index.html` (ele duplica a lógica de `compor`/`idsDoBloco`).
6. Atualizar `slides/modelo.md`.

## Tabela ou coluna nova
1. Tabela de módulo novo: prefixo `<modulo>_`, padrão documento (`banco.md`), função `<modulo>Schema(db)` com `CREATE TABLE IF NOT EXISTS` e flag em memória, rota `/api/<modulo>/*` com a mesma estrutura de `apiSlides` (abertas primeiro, depois a checagem de chave).
2. Coluna nova: `ALTER TABLE ... ADD COLUMN` idempotente (checar `PRAGMA table_info`). Preencher a partir de `dados` se precisar, em lotes.
3. Reaproveitar `slidesChaveOk` (ou extrair uma função comum, sem mudar o comportamento).
4. Atualizar `banco.md` e o doc de API do módulo.

## Rota nova
Seguir o checklist de `seguranca.md`. Documentar no `api.md` do módulo: método, rota, acesso, corpo, resposta, erros.

## Mudança de formato que não é só aditiva
- Escrever a migração no carregamento (padrão `fixarTudo`, migração do tema `outra-coisa`): idempotente, tolerante, sem pedir nada à dona.
- O banco recebe o formato novo naturalmente: o hash muda e `enviarBanco` reenvia.
- Só então considerar `version: 2` no envelope, mantendo `importarJSON` aceitando `version: 1`.
- Registrar em `decisoes.md`.

## Testar localmente
- Front sem servidor: Playwright com rota que mapeia `https://gira.guru/...` para os arquivos do repo, para manter a MESMA origem (fontes e captura dependem disso). Bibliotecas de CDN podem ser servidas de cópias locais em node_modules (html2canvas 1.4.1, jspdf 2.5.1, jszip 3.10.1). Diretório `/` → `index.html`.
- Com banco: cópia do repo, `.dev.vars` com `EDITOR_CHAVE=<valor-falso>`, `wrangler dev --local` (porta 8787). O D1 local fica em `.wrangler/`.
- Conferir no fim: nenhum `pageerror`; o fluxo pedido funciona; dados antigos (semente ou um .json real) abrem sem erro; exportar PDF de um slide funciona.

## Release
1. Subir `VERSAO` (criador) e atualizar os docs tocados.
2. `git add` só dos arquivos certos (nunca `.dev.vars`, `.wrangler`, dumps).
3. Mensagem de commit: `<área> vX.Y: o que mudou`.
4. Push → no ar em 1–2 min. Dizer à dona a versão nova.
