# decisões · por que é assim (não desfazer sem conversar)

Formato: data · decisão · motivo · consequência.

- 2026-12-12 · HTML livre por slide em iframe, sem módulos de layout · liberdade total e isolamento de CSS · o design vem dos temas e das skills, não do editor.
- 2026-12-12 · JS bloqueado nos slides (sanitize + sandbox sem allow-scripts) · o slide roda na mesma origem da chave · animação só em CSS.
- 2026-12-12 · Referência (vínculo) como padrão em vez de cópia · editar uma vez vale em todos os decks · "desvincular" e "duplicar" são as saídas explícitas.
- 2026-12-13 · Bloco de coleção guarda snapshot de `items` · inserir uma coleção não pode mudar decks prontos quando a coleção cresce · `visto` reservado para "acompanhar".
- 2026-12-13 · Miniaturas estáticas em cache (IndexedDB) · 100+ iframes ao vivo travavam a página · HTML ao vivo só no editor e na apresentação.
- 2026-12-14 · Estado no IndexedDB em vez de localStorage · ~5 MB estourava com imagens embutidas e a duplicação não salvava · localStorage só como reserva.
- 2026-12-14 · Cloudflare D1, tabelas "documento" (id + JSON) · o mesmo formato do cliente, sem ORM, com esquema que evolui sem migração para campo novo · filtro só por colunas promovidas (`slug`).
- 2026-12-14 · Navegador como cópia de trabalho + banco como encontro; ao abrir, o banco vence · funciona offline, e a dona pediu para manter a cópia local · a última gravação vence; sem merge.
- 2026-12-14 · Chave única de edição (Bearer) em vez de contas · uma pessoa edita · trocar a chave = revogar tudo.
- 2026-12-14 · Publicação por slug no banco, leitura aberta só da narrativa e do que ela referencia · links compartilháveis sem expor a biblioteca.
- 2026-12-15 · Colar um lote grande atribui o valor direto ao textarea · `execCommand('insertText')` levava ~60 s com dezenas de KB.
- 2026-12-15 · Exportar .pptx numa página separada (`export/`) com bibliotecas em `vendor/` · ~500 KB que só quem exporta carrega · ela duplica `compor` e `idsDoBloco`: manter as duas em sincronia.
- 2026-12-15 · Captura por camada com as outras camadas em `opacity:0` (e não removidas) · remover mudava o layout e deslocava a camada.
- 2026-12-16 · Docs para IA em `docs/` (público no GitHub, fora do site) + doc privado no Projeto Claude para riscos abertos · o repo é público.
