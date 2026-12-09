# Blog · como publicar uma matéria

O blog não usa gerador de site. Cada matéria é um HTML limpo, e o visual vem de arquivos compartilhados: mudou um deles, mudam todas as páginas.

| arquivo | o que faz |
|---|---|
| `blog.css` | todo o layout (cores, tipografia, grade, blocos) |
| `blog.js` | topo, tempo de leitura, players, compartilhar, anterior/posterior, relacionadas, home |
| `rodape.html` / `rodape-en.html` | o rodapé de todas as páginas (newsletter etc.) |
| `posts.csv` | o índice: alimenta a home, os filtros, anterior/posterior e relacionadas |
| `autoria/index.html` | uma seção por pessoa que escreve (`#id`) |

## Jeito mais fácil: o editor

Abra **gira.guru/blog/editor/**, monte a matéria e clique em **Exportar matéria**. O editor baixa o `index.html` pronto, dá a linha do `posts.csv` e lista os próximos passos (pasta, imagens em `blog/images/`, publicar). O rascunho fica salvo no navegador e pode ser baixado como `.json` para editar depois.

As imagens das matérias ficam em `blog/images/`.

## Passo a passo à mão

1. **Copie a pasta `modelo/`** e dê a ela o endereço da matéria, sem acento e com hífens (ex.: `blog/nome-da-materia/`; em inglês, dentro de `blog/en/`). O modelo traz todos os blocos marcados com `[OPCIONAL]`: **cada matéria escolhe o que usa e apaga o resto.** Nada aparece sozinho. Os exemplos (`exemplo-texto/`, `exemplo-audio/`, `exemplo-video/`) mostram como fica preenchido.
2. **Troque o topo do `index.html`** (o bloco "SEO e prévia de link"): título, `description` (o short), endereços, imagem de prévia (1200×630), data e o JSON-LD. **Apague a linha `noindex`.**
3. **Escolha a cor:** `<body class="post" data-cor="...">` com `rosa`, `ouro`, `turquesa`, `violeta` ou `cobalto`.
4. **Escreva o texto** usando os blocos do exemplo: parágrafo, `h2`, `h3`, capítulo, citação, destaque, imagens (coluna, `larga`, `cheia`, `par`), módulo do lab, notas e referências.
5. **Ponha as imagens** numa pasta da matéria e preencha `alt`, `width` e `height` em todas.
6. **Acrescente uma linha no `posts.csv`.**
7. **Versão PT/EN:** nas duas páginas, os dois `<link rel="alternate" hreflang>` e o botão "Leia em" apontam uma para a outra.

## O que é escolha de cada matéria

Tudo isto entra só se estiver no HTML da matéria:

- linha fina e ficha (data, formato, leitura, autoria; linha por linha);
- destaque: imagem, áudio em arquivo, Spotify, YouTube, vídeo em arquivo, Drive ou nenhum;
- intertítulos, capítulos, citações, destaques, imagens (coluna, larga, cheia, par), módulos do lab;
- minutagem e transcrição;
- notas e referências;
- lateral (autoria, compartilhar, tags, "Leia em"), seção por seção;
- versão em outra língua: os dois `hreflang` no topo **e** o "Leia em". Sem eles, o botão PT/EN do menu não aparece;
- anterior/posterior e relacionadas (o bloco `fim`).

O rodapé é o único bloco igual em todas as páginas.

## Colunas do `posts.csv`

`id, idioma (pt|en), url, titulo, short, data (AAAA-MM-DD), cor, formato (texto|audio|video), imagem, tags (separadas por ;), autoria, destaque (sim), publicado (sim|não)`

Textos com vírgula vão entre aspas.

## Áudio e vídeo

- **Arquivo direto (melhor):** áudio com `<div class="player" data-src="...mp3">`; vídeo com `data-formato="video"`.
- **YouTube:** `data-formato="youtube" data-src="link do vídeo"`.
- **Spotify:** `data-formato="spotify" data-src="link do episódio"`.
- **Drive (último recurso):** `data-formato="drive" data-src="link do arquivo"`.
- O player só carrega no clique. A minutagem usa `<a href="#" data-tempo="12:40">` e funciona com arquivo direto e YouTube.
- **Sempre** uma transcrição ou um texto de apoio: é o que o Google lê.

## Quando o blog for ao ar de verdade

- Tirar o `noindex` da home (`blog/index.html` e `blog/en/index.html`) e de `autoria/`.
- Tirar os exemplos do `posts.csv` (`publicado` = `não`) ou apagar as linhas deles.
- Criar `blog/sitemap.xml` com as matérias e enviá-lo no Google Search Console.
