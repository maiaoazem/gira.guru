---
name: anbima-google-slides
description: Faz slides em Google Slides editável no design system "Futuros da Cibersegurança" (ANBIMA × ECHOS), em qualquer IA. Use para qualquer pedido de slide, deck ou layout desse DS, inclusive pelo nome ("quero um capitulobloco", "um numeroescala com 81%").
---

# Google Slides · ANBIMA · Futuros da Cibersegurança

Esta é a skill principal do design system. A entrega é um **Google Slides editável**, com formas nativas (retângulo, canto recortado, elipse, linha, conector), as fontes Space Grotesk e JetBrains Mono (do Google Fonts, já disponíveis no Slides) e as cores exatas do sistema. Funciona em qualquer IA: você escreve uma especificação em JSON por slide, e o script `references/construir-deck.gs` (Google Apps Script) monta o deck no Drive de quem pediu.

Skill secundária, para HTML no criador de slides do gira: `anbima-slides-html` (https://gira.guru/lab/assets/anbima-ds/anbima-slides-html.skill).

## Antes de escrever

1. Leia `references/design-system.md`: princípios, lógica de cor, tokens, regras e a receita manual no Google Slides de cada layout.
2. Ache o layout pedido no catálogo abaixo. O nome pode vir em qualquer caixa, com ou sem acento ou espaço: "capítulo bloco", "CapituloBloco" e "capitulobloco" são o mesmo. Se o pedido não nomear um layout, escolha pelo catálogo e diga qual usou.
3. Abra o exemplo em `references/layouts/<nome>.json` (a especificação pronta) e olhe `references/previews/<nome>.jpg` (como ele fica).
4. Copie o JSON do exemplo e troque só o conteúdo: o texto (`t`) dentro de `runs`, números, nomes, URLs de imagem. Mantenha posições, tamanhos, cores, fontes e tipos de forma.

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

Dois registros: **Abertura e destaque** (cor em bloco: amarelo = capítulo, verde = recorte, preto = dado em destaque) e **explanação** (fundo branco: todos os outros). Nunca dois slides em bloco seguidos, exceto Transicao → CapituloBloco.

## Formato da especificação

Um slide é um objeto; um deck é uma lista deles. Unidades em pontos (pt); slide 16:9 = 720 × 405 pt; origem no canto superior esquerdo. Cores em hex.

```json
{"layout": "capitulobloco", "fundo": "#f6b400", "notas": "texto opcional das notas do orador",
 "elementos": [
  {"k": "shape", "type": "SNIP_1_RECTANGLE", "x": 36, "y": 210, "w": 155.3, "h": 135, "rot": 0, "fill": "#111214"},
  {"k": "shape", "type": "RECTANGLE", "x": 36, "y": 75, "w": 246, "h": 123.8, "fill": "#ffffff", "stroke": "#111214", "wt": 1, "dash": true},
  {"k": "line", "x1": 36, "y1": 33, "x2": 684, "y2": 33, "color": "#d6d8db", "wt": 1, "dash": false, "arrow": false},
  {"k": "img", "src": "https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png", "x": 600, "y": 360, "w": 33, "h": 16.5},
  {"k": "text", "x": 36, "y": 41, "w": 400, "h": 77, "lh": 0.86, "align": "START", "linha": true,
   "runs": [{"t": "02.SINAIS", "font": "Space Grotesk", "w": 700, "size": 90, "color": "#111214"}]}
 ]}
```

- `shape.type`: `RECTANGLE`, `SNIP_1_RECTANGLE` (canto superior direito recortado; com `rot: 180` o corte vai para o inferior esquerdo), `SNIP_2_DIAGONAL_RECTANGLE`, `ELLIPSE`. `fill: null` = sem preenchimento; `stroke` + `wt` (1, 2 ou 4) = contorno; `dash` = tracejado.
- `text`: `x, y, w, h` é a área do texto em si (o script desconta a margem interna do Slides). `runs` são trechos com estilo próprio (`font`, `w` peso, `size` em pt, `color`, `hl` marca-texto, `sup` sobrescrito); `\n` quebra a linha. `lh` = entrelinha relativa ao tamanho; `linha: true` = texto de uma linha só (o script dá folga para não quebrar). Texto em CAIXA ALTA já vem escrito em caixa alta.
- Ordem da lista = ordem de empilhamento (o primeiro fica atrás).

## Entrega

1. A lista de slides em JSON (um bloco de código, pronto para colar).
2. As instruções para montar, sempre estas:
   - abrir https://script.google.com → Novo projeto → colar `construir-deck.gs` (também em https://gira.guru/lab/assets/anbima-ds/google-slides/construir-deck.gs);
   - colar a lista no lugar de `[]` em `const DECK = [];`;
   - escolher `montarMeuDeck` e clicar em Executar (na primeira vez, autorizar o Google Slides);
   - o link do deck aparece no Registro de execução.
3. Se a pessoa preferir montar à mão (ou a IA não puder gerar JSON), entregue a receita manual de cada slide tirada do design-system.md: formas, tamanhos em pt, cores em hex, fonte, peso e tamanho.

## Adaptar sem quebrar

- **Textos mais longos:** encurte antes de mexer na geometria, e diga o que cortou. Se for preciso, aumente `h` da caixa, nunca diminua o tamanho da fonte abaixo do que o exemplo usa.
- **Mais ou menos itens** (cartões, colunas, pessoas, nós): duplique ou apague o grupo inteiro de elementos do item e redistribua no mesmo passo horizontal do exemplo (a diferença de `x` entre dois itens vizinhos). Respeite os limites de cada layout no design-system.md.
- **Logos:** ANBIMA e ECHOS sempre juntos (https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png e https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png); ECHOS com ≈ 55% da altura do ANBIMA. Em fundo de cor ou escuro, dentro do selo branco com contorno (como nos exemplos).
- **Imagens:** só URL https pública (o script baixa a imagem). Tratamento P&B ou duotom tinta + amarelo; peça a imagem já recortada na proporção da caixa.

## Regras que não se quebram

1. **Cor do bloco = onde estou.** Amarelo cheio #F6B400 = capítulo. Verde cheio #8AB418 = recorte. Preto cheio = dado em destaque. Série de blocos: preto → verde → amarelo = 1º → 2º → 3º.
2. **Amarelo destaca, verde estrutura.** No máximo um amarelo forte e um verde forte por slide, fora o cruzamento amarelo × verde (assinatura). Cada cor tem um sentido por layout (tabela "Lógica de cor"); quando a cor codifica algo (horizonte, perfil), o slide traz a legenda.
3. **Texto sobre amarelo, verde, azul ou vermelho é sempre #111214.** Nunca branco.
4. **Fundo branco nos slides de explanação**; todo cartão com contorno preto; tons claros só quando codificam (horizonte H1 #FFF4C7, H2 #EDF5D3, H3 branco).
5. **Cantos retos ou recortados**, nunca arredondados. Sem sombra, gradiente, transparência ou ícone ilustrado.
6. **Um protagonista por slide**, pelo menos 40% de vazio, margem de 36 pt (0,5 pol) em volta.
7. **Não invente dados, citações nem nomes.** Use o texto recebido; quando faltar, deixe o espaço reservado explícito ("[fonte]", "[dado]", "Nome Sobrenome"). Todo número leva fonte no pé, em JetBrains Mono 6 pt.
8. Textos curtos: título-tese em até 3 linhas, corpo em até 4. Sem viúvas.

## Limites conhecidos do Google Slides (avise quando importarem)

- O tamanho do corte das formas *Snip* não pode ser definido pelo script: sai no padrão do Slides (≈ 1/6 do lado menor). Para igualar ao sistema (≈ 15 pt nas peças grandes), arraste o losango amarelo da forma.
- O degrau chanfrado entre as faixas de NumerosFaixas e a barra chanfrada do Medidor saem retos.
- A textura de pontos dos painéis fica de fora (opcional: PNG em https://gira.guru/lab/assets/anbima-ds/assets/grade-pontos-tinta.png).
- O Slides não controla espaçamento entre letras; a entrelinha é aproximada.

## Antes de entregar

- [ ] Layout certo e nomeado em `layout`; nada fora da área 36–684 × 36–369 pt, exceto blocos de cor que sangram.
- [ ] Lógica de cor conferida; legenda presente quando a cor codifica.
- [ ] Logos ANBIMA + ECHOS presentes.
- [ ] Todo número com fonte; nenhum dado inventado.
- [ ] JSON válido (aspas duplas, sem vírgula sobrando), uma lista mesmo para um slide só.
