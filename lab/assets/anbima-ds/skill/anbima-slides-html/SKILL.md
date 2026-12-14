---
name: anbima-slides-html
description: Monta slides 1920×1080 no design system "Futuros da Cibersegurança" (ANBIMA × ECHOS), replicáveis no Google Slides. Use quando pedirem slides, um deck ou um layout desse DS pelo nome (ex.: "quero um capitulobloco", "um numeroescala com 81%").
---

# Slides HTML · ANBIMA · Futuros da Cibersegurança

Skill secundária: HTML para o criador de slides do gira e para prévia. A entrega principal (Google Slides editável) é da skill `anbima-google-slides`.

Você monta slides no design system do deck final da Frente de Futuros da Cibersegurança (ANBIMA × ECHOS). A entrega mais importante é um Google Slides editável: tudo aqui usa só o que o Google Slides faz (retângulos, formas de canto recortado *Snip*, elipses, linhas, conectores, Space Grotesk e JetBrains Mono do Google Fonts).

## Antes de escrever

1. Leia `references/design-system.md` (princípios, lógica de cor, tokens, receita no Google Slides de cada layout).
2. Identifique o layout pedido pelo nome e abra o modelo em `references/layouts/<nome>.html`. O nome pode vir em qualquer caixa ou sem acento: "capítulo bloco", "CapituloBloco" e "capitulobloco" são o mesmo. Se o pedido não nomear um layout, escolha pelo catálogo abaixo e diga qual usou.
3. Copie o modelo e troque só o conteúdo (textos, números, nomes). Mantenha posições, tamanhos, cores e classes. Se o texto não couber, encurte o texto (e diga o que cortou) antes de mexer na geometria.

## Catálogo (chame pelo nome)

| nome | grupo | o que é |
| --- | --- | --- |
| `capadividida` | Abertura e destaque | Entrada de recorte: metade verde, metade diagrama |
| `capitulobloco` | Abertura e destaque | Entrada de capítulo em amarelo |
| `colunasbloco` | Abertura e destaque | Série em colunas cheias |
| `jornada` | Abertura e destaque | Jornada em raias (atores × etapas) |
| `numeroescala` | Abertura e destaque | Dado em destaque sobre escala, fundo preto |
| `numerosescada` | Abertura e destaque | Ranking em blocos descendentes |
| `numerosfaixas` | Abertura e destaque | Três números em faixas inteiras |
| `transicao` | Abertura e destaque | Fecho de capítulo com seta para o próximo |
| `capa` | Estrutura | Capa do deck |
| `capitulo` | Estrutura | Capa de capítulo (tema terminal) |
| `grade` | Estrutura | Grade 12 colunas e margens |
| `sistema` | Estrutura | Etiquetas, códigos e ornamentos |
| `texto` | Estrutura | Slide de texto |
| `gradenumeros` | Números | Dois a quatro números |
| `graficobarras` | Números | Gráfico de barras desenhado com formas |
| `medidor` | Números | Três medidores para atributos |
| `numeroheroi` | Números | Um número em destaque |
| `cartaosinal` | Sinais e tendências | Cartão de sinal (até 3 por slide) |
| `cenarios` | Sinais e tendências | Matriz dos quatro mundos |
| `clustertendencia` | Sinais e tendências | Sinais agrupados geram tendência |
| `maparelacoes` | Sinais e tendências | Mapa de relações entre tendências |
| `citacao` | Pessoas e imagens | Trecho de entrevista |
| `imagem` | Pessoas e imagens | Imagem com legenda de sistema |
| `pessoa` | Pessoas e imagens | Pessoas com foto recortada |

## Formato de entrega

Cada slide é um fragmento HTML para colar no criador de slides do gira ("Inserir HTML") ou para servir de modelo exato no Google Slides:

```html
<!-- slide: Título do slide -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="capitulobloco" data-theme="papel" style="position:absolute;inset:0;background:var(--sinal)">
  …elementos com class="a" e left/top/width em px…
</div>
```

- Sempre o comentário `<!-- slide: … -->`, o `<link>` do tema e o `<div class="s">` com `data-layout` e `data-theme` (`papel` claro, `terminal` escuro).
- Sem `<html>`, `<head>`, `<body>`, sem JavaScript. Vários slides: um depois do outro, separados por uma linha em branco, num arquivo `.txt` ou `.html`.
- Logos: `https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png` e `https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png` (sempre os dois juntos; ECHOS com ≈ 55% da altura do ANBIMA; no fundo escuro ou colorido, dentro do selo branco `.selo`).
- Se a IA não tiver acesso à internet, use `references/anbima.css` embutido num `<style>`.
- Quando pedirem Google Slides, entregue também, para cada slide, a receita curta (formas, tamanhos em pt, cores em hex) tirada da seção do layout no design-system.md. Conversão: pt = px × 0,375.

## Regras que não se quebram

1. **Cor do bloco = onde estou.** Amarelo cheio = capítulo (CapituloBloco, Transicao). Verde cheio = recorte (CapaDividida). Preto cheio = dado em destaque (NumeroEscala). Série de blocos coloridos: preto → verde → amarelo = 1º → 2º → 3º.
2. **Amarelo destaca, verde estrutura.** Um amarelo forte e um verde forte por slide, no máximo, fora o cruzamento (assinatura). Cada cor tem um sentido por layout (tabela "Lógica de cor"); se a cor codifica algo (horizonte, perfil), o slide traz a legenda.
3. **Texto sobre amarelo, verde, azul ou vermelho é sempre preto (#111214).** Nunca branco.
4. **Fundo branco nos slides de explanação**; todo cartão tem contorno preto; tons claros só quando codificam (horizonte H1 amarelo-claro, H2 verde-claro, H3 branco).
5. **Cantos retos ou recortados**, nunca arredondados. Sem sombra, sem gradiente, sem transparência como efeito, sem ícones ilustrados.
6. **Um protagonista por slide** e pelo menos 40% de vazio. Nunca dois slides em bloco seguidos (exceto Transicao → CapituloBloco).
7. **Não invente dados, citações ou nomes.** Use o texto recebido; quando faltar, deixe um espaço reservado explícito ("[fonte]", "[dado]", "Nome Sobrenome"). Todo número leva fonte em `meta` no pé.
8. Textos curtos: título-tese em até 3 linhas, corpo em até 4. Sem viúvas (use `&nbsp;` entre as duas últimas palavras).

## Antes de entregar

- [ ] Layout certo, nomeado em `data-layout`; comentário `<!-- slide: -->`; `<link>` do tema.
- [ ] Nada fora da grade: margem 96px, conteúdo entre y 128 e 1000 nos slides com cabeçalho.
- [ ] Lógica de cor conferida com a tabela; legenda presente quando a cor codifica.
- [ ] Logos ANBIMA + ECHOS presentes (cabeçalho, selo ou capa).
- [ ] Sem `oklch`, `color-mix`, `object-fit`. O `clip-path` dos cantos recortados aparece na tela; no PDF do criador gira sai reto e no Google Slides é refeito com a forma *Snip*.
