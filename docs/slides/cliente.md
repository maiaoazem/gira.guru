# slides · código do navegador

Arquivos:
- `lab/slides/index.html`: o criador inteiro (~1900 linhas, vanilla JS, sem build).
- `lab/slides/export/index.html`: exportar .pptx, página separada, com `vendor/pptxgen.bundle.js` e `vendor/html-to-image.js`.
- `lab/slides/temas/*.css|.md`: temas e suas regras. `lab/slides/skills/`: skills para baixar.
- `lab/slides/publicadas/`: narrativas publicadas por arquivo.

## Mapa do index.html (procurar pelos comentários `/* ---------- X ---------- */`)
estado · banco · HTML dos slides · miniaturas · consultas · navegação · seleção · vistas (Narrativas, Coleções, Biblioteca, Narrativa, Coleção) · linha de slide · código (organizar/colorir) · inserir/editar · pegar slides · arquivos · JSON · exportar · apresentar · publicadas · ajustes · modais · semente · início.

## Ciclo de estado
- `S` global = Estado (ver `modelo.md`). Toda mutação termina em `mudou()` (salva + redesenha) ou `persist()` (só salva).
- `persist()` → `salvar()` 250 ms depois → IndexedDB. Se o banco estiver ligado, `enviarBanco()` 1,2 s depois.
- `render()` redesenha a vista inteira a partir de `S` (sem framework). Elementos criados com `el(tag, attrs, ...kids)`, botões com `bt()` e `ib()`.

## Armazenamento no navegador (nomes fixos: NEVER renomear sem migração)
| Onde | Nome | Conteúdo |
|---|---|---|
| IndexedDB | `gira-slides-estado` v1, store `e`, chave `estado` | `JSON.stringify(S)` |
| IndexedDB | `gira-slides-estado`, store `e`, chave `sync` | mapa `tipo:id → hash` do que já está no banco |
| IndexedDB | `gira-slides-miniaturas` v1, store `m` | JPEG das miniaturas; chave `m1|id|rev|temaSlide|temaNarr|logo` |
| localStorage | `gira-slides-v1` | LEGADO / reserva quando o IndexedDB falha |
| localStorage | `gira-slides-chave` | chave de edição do banco (ver `seguranca.md`) |
| localStorage | `gira-export-ultimo` | `n:<id>` ou `c:<id>` pré-selecionado na página de exportar |
| localStorage | `gira-export-modos` | modo por slide na página de exportar (`static` / padrão híbrido) |

## Sincronização com o D1 (`banco` no código)
- Só liga em gira.guru, localhost ou 127.0.0.1 (`BANCO_LOCAL`) e com chave salva.
- O navegador é a cópia de trabalho. O banco é o ponto de encontro entre computadores.
- `retrato()` = hash FNV-1a + tamanho de cada item. `enviarBanco()` manda só os itens cujo hash difere de `BANCO.sync`, em lotes ≤ ~1,5 MB, e remoções para chaves que sumiram.
- Ao abrir: `abrirBanco()` → `ping` → envia pendências → `puxarBanco()`: SUBSTITUI os quatro tipos de `S` pelo banco (o servidor vence) e recoloca `TEMAS_SITE`.
- Primeira conexão com banco não vazio: a dona escolhe "Juntar" (sobe só o que não existe no banco) ou "Só usar o banco". A chave só é gravada depois da escolha.
- Limitação conhecida: duas abas ou dois computadores editando o mesmo item ao mesmo tempo → a última gravação vence. Não há merge.

## Renderização dos slides
- `compor(slide, {theme, logo})` monta o documento: meta, CSS base `#gira-base` (1920×1080, sem margem), `<link>`/`<style data-gira-theme>`, conteúdo, e no FIM do body o tema da narrativa (`data-gira-tema-narrativa`) e o logo `#gira-logo`.
- Todo slide é exibido em `<iframe sandbox="allow-same-origin" srcdoc=...>`. Sem `allow-scripts`, então nenhum JS do slide roda, mesmo que algo passe pelo `sanitize`. `allow-same-origin` existe para a página-mãe ler o documento e capturar imagens.
- `sanitize(html)`: remove script/iframe/object/embed/noscript/base/frame(set)/meta http-equiv, atributos `on*`, `javascript:` em href/src/action e `srcdoc`. É aplicado em `novoSlide`, na edição, no import e em `trazerTemporario` (publicadas). Os dados que vêm do banco em `puxarBanco` não passam de novo pelo sanitize: a proteção ali é o sandbox.
- `limparInjetado(html)` desfaz o que `compor` injeta, para que um .html baixado e reimportado volte limpo.

## Miniaturas
- Imagens estáticas: html2canvas em escala 0,3, guardadas como JPEG no IndexedDB. Fila com prioridade para as visíveis (`rodarFilaMini`). Mudar `MINI_V` invalida todas.
- O HTML ao vivo só carrega no editor e na apresentação.

## Captura e exportação
- `capturar(sid, escala, o)`: monta o iframe na mesma origem, copia as fontes (`fontesParaCaptura`), passa imagens externas por `/api/imagem` (`imagensPeloSite`) e desenha com html2canvas.
- Limites do html2canvas (MUST evitar nos slides e temas): `oklch()`, `color-mix()`, gradiente `in oklch`, `calc()` em background-position. Elemento com `display:none` vindo de seletor de atributo tem o display fixado inline antes da captura.
- Exportar: PDF (jsPDF), PNG (.zip), HTML (.zip com apresentador), .json, e PowerPoint pela página `export/`.
- `export/`: lê o IndexedDB `gira-slides-estado` diretamente (mesmo formato). Tem modo híbrido (texto e formas simples viram objetos nativos do PPTX; o resto vira imagem por camada, com as outras camadas em `opacity:0`, nunca removidas, para não mexer no layout) e modo estático (o slide inteiro em JPEG).

## Apresentação
- `apresentar(ids, inicio, opts)`: pré-carrega imagens e CSS de todos os slides, usa dois iframes (o atual e o próximo já carregado). Teclas: setas, N (notas), F (tela cheia), Esc.
- Publicadas: link `https://gira.guru/lab/slides/#p/<slug>` → `abrirPeloLink()` → lista do banco + `publicadas/index.json` → abre direto na apresentação. Os slides publicados entram em `S` como propriedades não enumeráveis (`_pub`), então não são salvos.

## Interface: pontos de extensão
- `ferramentas(ctx)`: barra de inserção. `ctx = {alvo:'narrativa'|'colecao', id, pos:'inicio'|'fim'}`; `colocar(lista, novos, ctx)` respeita `pos`.
- `linhaSlide(sid, ctx)`: linha/cartão de slide; o ▷ "apresentar a partir daqui" fica na coluna do número.
- `modal(titulo, conteudo, botoes, cls)`, `confirmar`, `pedirTexto`, `toast`.
