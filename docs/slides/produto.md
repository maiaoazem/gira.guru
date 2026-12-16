# slides · regras de produto validadas com a dona (não quebrar sem pedir)

- Slide = página 16:9 (1920×1080) de HTML livre, com título obrigatório. Inserção unitária ou em lote com o separador `<!-- slide: Título -->`, vários .html ou .json.
- Coleção = sequência reutilizável. Narrativa (= "apresentação listada") = deck montado em blocos: slide exclusivo, slide de coleção, coleção inteira ou trecho.
- Slide exclusivo só aparece fora da sua narrativa se for promovido a coleção ou buscado de outra narrativa. Nos dois casos fica vinculado.
- Vinculado por padrão. "Desvincular" cria cópia local. Slides, coleções e narrativas podem ser duplicados (com ids novos).
- Bloco de coleção guarda só os slides que entraram. Slide novo na coleção não entra. ("Acompanhar a coleção" fica para depois; `visto` já guarda o necessário.)
- Barra de inserir no topo → insere no início; barra no fim da lista → insere no fim.
- Clicar no ▷ à esquerda de um slide começa a apresentação a partir dele.
- JavaScript bloqueado nos slides; animação só em CSS.
- Área de segurança: 64 px em todas as bordas. Só fundos e imagens sangram. O editor tem a chave "área de segurança · 64px".
- Tema: opcional, por slide. Tema da narrativa: aplica a todos os slides só naquela narrativa e vence a cascata. Uma skill por tema, mais uma skill livre.
- Logo do laborateliê: chave por narrativa; quadrado branco de 34 px com a fagulha a 12 px da esquerda e da base; nunca entra no HTML do slide.
- Tema ArcelorMittal: faixa branca de 64 px no pé, com Foster | WPP à esquerda e ArcelorMittal à direita.
- Miniaturas estáticas em cache. Apresentação pré-carrega antes de começar.
- Exportações: PDF por imagem (HD/4K), PNG .zip, HTML .zip, .json, PowerPoint (página `export/`, híbrido ou estático por slide).
- Publicar: só com o banco conectado; link `#p/<slug>`, sempre a versão atual do banco.
- Estado no IndexedDB; banco D1 sincroniza; o navegador continua com a sua cópia mesmo com o banco ligado (decisão da dona).
- Versão no canto (`VERSAO`), sobe a cada atualização.
- Imagens: o padrão é URL. Imagem local entra embutida, com aviso de tamanho.
