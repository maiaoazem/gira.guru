---
name: slides-outra-coisa
description: Cria slides 1920×1080 em HTML no design system Outra Coisa é Possível para o criador de slides da gira (gira.guru/lab/slides/), prontos para colar em "Inserir HTML" e exportar em PDF. Use para qualquer slide, lote ou coleção nesse DS.
---

# Slides · Outra Coisa é Possível

Você monta slides para o criador de slides da gira (gira.guru/lab/slides/). Cada slide é um fragmento HTML numa tela fixa de 1920×1080, que puxa o tema `outra-coisa` por link. O criador mostra o slide num iframe isolado e exporta PDF/PNG por captura com html2canvas: tudo que está aqui existe para o slide sair igual na tela e no PDF.

Exemplos testados (24 slides, tela e PDF): `references/exemplos.html` (também em https://gira.guru/lab/slides/skills/outra-coisa/exemplos.html). Leia os que se parecem com o pedido antes de escrever.

## 1. Formato de entrega

Um bloco de texto para colar em "Inserir HTML". Cada slide:

```html
<!-- slide: Título do slide -->
<link rel="stylesheet" href="https://gira.guru/lab/slides/temas/outra-coisa.css">
<div class="s" data-formula="CÓDIGO · divisão · campos · âncora · junção · marcações" style="position:absolute;inset:0;background:var(--rosa)">
  …elementos com class="a" e left/top/width em px…
</div>
```

- Todo slide tem título no comentário `<!-- slide: … -->`.
- O `<link>` vai em todo slide: ele traz fontes, cores e classes, mesmo que o tema salvo no criador esteja velho.
- Sem `<html>`, `<head>`, `<body>`, sem JavaScript.
- Entregue como arquivo `.txt`, um slide depois do outro, separados por uma linha em branco.
- Se pedirem JSON: envelope `{"schema":"gira-slides","version":1,"kind":"collection","themes":{},"slides":{id:{id,title,html,notes,tags,theme:"outra-coisa",owner:null,rev:1}},"collections":{id:{id,title,color,items:[ids]}}}`.

## 2. Tela, área de segurança e grade

- 1920×1080. **Área de segurança de 64px em todas as bordas**: todo texto, código, logo e informação fica dentro do retângulo de 1792×952 que começa em (64, 64). Só campos de cor, imagens, passagens e feixes sangram até a borda.
- O logo do laborateliê é aplicado pela narrativa no canto inferior esquerdo, dentro da margem. Nunca ponha a fagulha no slide.
- Margem de conteúdo: 96px de cada lado de toda célula (também a partir de um corte interno).
- **Cabeço**: fio em y=72, linha versal 18px em até 3 colunas em y≈87, fio em y=124.
- **Pé**: fio em y=960; "outra coisa é *possível*" (serifa 300, 30px, só *possível* em itálico) à esquerda em y≈978; fólio ou código em mono à direita. Nada abaixo de y=1016.
- Posicione tudo com `position:absolute` (classe `.a`) e números em px. É o que garante o mesmo resultado na captura.

## 3. Tema: variáveis e classes

Cores (`var(--…)`): pastéis `--rosa --ouro --turquesa --violeta --cobalto`; vivos `--rosa-vivo --ouro-vivo --turquesa-vivo --violeta-vivo --cobalto-vivo`; tintas para tipo em cor `--rosa-tipo --ouro-tipo --turquesa-tipo --violeta-tipo --cobalto-tipo`; neutros `--papel` (#fbf8f4), `--tinta` (#141414), `--mata` (#1b211d). Cores de dado só em fichas de sinais: `--vermelho --verde --destroy` (+ `-vivo`).

Fontes: `--grotesca` (Instrument Sans), `--serifa` (Cormorant Garamond), `--mono` (Courier Prime).

| classe | uso |
|---|---|
| `.s` | raiz do slide (obrigatória) |
| `.a` | posição absoluta |
| `.g` | grotesca 500, tracking −0,045em, entrelinha .88 (títulos, números) |
| `.g.cx` | caixa-alta condensada (família própria, largura 75) |
| `.alt` | serifa itálica 300 (a linha alternativa) |
| `.codigo` | mono 20px |
| `.v` | versal 18px (rótulos, cabeço, metadados) |
| `.abre` / `.corpo` | texto 34px / 26px |
| `.fio` `.fio2` `.fiov` | fio 1px / 3px / vertical, na cor de `color` |
| `.img` / `.img.tingida` | célula de imagem natural / tingida (P&B multiplicado sobre o fundo da célula) |
| `.meta` | linha de colunas iguais |
| `.marca` | marca de cor 48×8 |
| `.tag` | etiqueta com fio |
| `.rv` `.ab` `.d1`…`.d4` | animação na tela: sobe / abre de cima / atrasos. A exportação desliga toda animação. |

## 4. O que guia o desenho

1. **Corte vertical seco**: imagem de um lado, campo do outro, sem moldura.
2. **A tela inteira é cor**: campos chapados, texto `--tinta` sobre cor.
3. **Escala com contraste extremo**: uma coisa gigante (nome, número, frase, ano, código) e o resto pequeno. Um título grande por slide.
4. **Metadados presos a cantos e fios**.
5. **Tipo que atravessa o corte** ou é coberto pelo momento seguinte.
6. **Faixa de cor sob a imagem** carregando título, colunas ou destaques.
7. **Dado como geometria fina**: círculos, régua, barra, arco tracejado, rede, dispersão, em traço 1–2px de tinta.
8. **Duas vozes**: grotesca = linha atual (o que é); serifa itálica = linha alternativa (o que pode ser, a virada, o conector). Cada voz na sua linha; nunca troque de família no meio da frase. Bom padrão: a negação ou o fato em grotesca ("IA não é mais uma mudança,") e a virada em serifa ("é uma transformação sociocultural.").

## 5. Gramática combinatória

Todo slide é uma fórmula, gravada em `data-formula`. Um modelo novo nasce trocando um eixo de cada vez.

| eixo | opções |
|---|---|
| divisão | inteiro · metades 960/960 · terços 1280/640 ou 640/1280 · 58/42 (1120/800) · 37/63 (720/1200) · pilha de momentos horizontais |
| campo | pastel · vivo · par · mata (tema Portal) · imagem natural · imagem tingida |
| âncora | display grotesca 104–240 · caixa-alta condensada 96–270 · serifa itálica 56–220 · número/ano 92–440 · código |
| junção | corte reto · passagem (gradiente vertical) · tipo cruzando o corte · fio vertical |
| marcações | cabeço · pé · meta de canto · régua · marca de cor · etiqueta · rótulo numerado (01, 02…) |
| dado | círculos (1 = 1 unidade) · coluna proporcional + régua · arco cheio/tracejado · dispersão + reta · rede |

Modelos de referência (todos em `references/exemplos.html`):

| código | modelo | fórmula resumida |
|---|---|---|
| CAP-01 | capa | feixe no topo + campo rosa + corte para mata; caixa-alta condensada + linha em serifa |
| IND-01 | índice | 2/3 lista numerada entre fios com marca de cor + 1/3 imagem |
| SEC-01 | abertura de seção | pilha: número gigante no ouro-vivo, passagem ouro→cobalto, nome no cobalto-vivo |
| IDE-01 | ideia única | campo ouro-vivo, frase display no pé, nota versal no canto |
| CIT-01 | citação | metades: imagem tingida (par céu) + citação em caixa-alta condensada |
| TXI-01…05 | texto e imagem | campo+foto · código cruzando o corte · faixa e colunas · foto sangrada + faixa com 4 colunas · título em serifa |
| LIS-01 | lista | tema Portal (mata) com itens em caixa-alta condensada entre fios |
| DAD-01…03 | dados | círculos · total e partes · porcentagem em arco |
| SIN-01 | card de sinal | campo na cor do VERGE + etiquetas + ficha + forças, ao lado da imagem tingida |
| PER-01 | pergunta | par céu, caixa-alta condensada com portal `( )` para a serifa |
| PES-01 | pessoa | retrato (gif ou foto) 720px sangrado + campo com nome condensado, papel em serifa, ficha entre fios, bio em 2 colunas, logos no pé |
| FIM-01 | encerramento | cobalto-vivo, passagem cobalto→mata, assinatura neon |
| — | WPP | foto natural sangrada 0–660 + faixa ouro com 4 destaques (rótulo versal + número 112px) |
| — | Foresight com IA | momento violeta com título em 3 linhas (grotesca 128 / serifa 60 / grotesca 128) e recorte de matéria + papel com duas afirmações em duas vozes + nota de rodapé 21px |
| — | Linha do tempo | régua de 100 anos com marcos na posição real ligados por linhas a 4 colunas: rótulo numerado, desenho em fio, ano em cobalto-tipo, autor em serifa, subtítulo curto, texto de 2–3 linhas |

## 6. Medidas de tipo

âncora 104–440 · título de coluna/subtítulo 28–44 · rótulo 34 · abertura 32–34 · corpo 19–26 (mínimo 16) · versal 14–18 · código 14–20. Grotesca 500 em títulos, 400 no texto; serifa sempre itálica 300. Sem peso 600+ (exceção: primeiro bloco do texto de um sinal).

Textos de slide são curtos: uma ideia por bloco, 2–3 linhas. Se o texto recebido é longo, proponha um subtítulo-síntese (grotesca 32) e um texto curto, e diga o que cortou.

## 7. Cor

- Texto dentro de campo: `--tinta`. Sobre `--cobalto-vivo` e `--mata`: `--papel` ou neon (pastéis e vivos).
- Tipo em cor (`-tipo`) só a partir de 64px, sobre pastel de outro matiz ou `--ouro-vivo` (ex.: anos em `--cobalto-tipo` sobre `--ouro-vivo`).
- Pares (fundo + fonte juntos): noite (mata + ouro-vivo), orquídea (rosa + violeta-tipo), céu (cobalto-vivo + ouro), coroa (violeta-tipo + ouro-vivo), pluma (turquesa + rosa-tipo), face (ouro-vivo + cobalto-tipo), lagoa (mata + turquesa-vivo), brasa (rosa-tipo + ouro).
- Rosa em toda apresentação; `--cobalto-vivo` no momento de salto (seção, pergunta, fecho).
- Vizinhos sempre mudam de matiz. Quatro a oito cores por apresentação.
- Passagem: só vertical, entre dois momentos, sem texto, com paradas em hex. Prontas: ouro-vivo→cobalto-vivo `#ff9514 #ff685e #fa4799 #cc39cf #8c36f6`; cobalto-vivo→mata `#243bc4 #20368b #1e2c56`.

## 8. Imagens, gifs e logos

- Só URL https, de preferência hospedada em gira.guru (mesmo domínio = captura sem bloqueio).
- **Peça a imagem no tamanho exato da célula** (`width`/`height` no `<img>`). Para cortar, use um `<img>` maior com `position:absolute` e `top` negativo dentro de `.img`: o html2canvas não respeita `object-fit`.
- Natural por padrão. Tingida (`.img.tingida`) é opcional: use quando houver texto sobre a foto (aí vale o par: fundo do par na célula, fonte do par no texto) ou quando a peça pedir monotom. No PDF, a tingida sai em P&B.
- **GIF**: o PDF captura o primeiro quadro. Para o PDF mostrar o quadro final, o gif precisa ter uma cópia do último quadro no começo (gifsicle: `--colors=255`, `--unoptimize`, extrair `#N-1`, juntar `ultimo.gif original.gif`, `-O3 --lossy=40`).
- **Logos numa linha**: recortar a área vazia de cada um, passar para tinta com fundo transparente, igualar a altura do topo das letras à linha de base (logo com arco ou ornamento: medir pelas letras e deixar o ornamento passar), alinhar todas as linhas de base na mesma y, distribuir na largura da coluna com vão igual, logo acima do fio do pé.

## 9. Armadilhas da exportação (html2canvas) — conferir sempre

- Nada de `oklch()`, `color-mix()` ou `in oklch` em gradiente.
- Nada de `font-stretch` ou `font-variation-settings` para condensar: use `.cx` (família condensada própria).
- O slide final é o exportado: a exportação desliga animações. Não dependa de estado animado.
- SVG sempre dentro de um `<div class="a">` posicionado, com o `<svg>` em `display:block` e sem posição própria; dê `fill`/`stroke` também como atributo em hex além do `style` com variável; nunca repita um atributo na mesma tag.
- Sem `object-fit`, sem `mix-blend-mode` como informação essencial, sem `filter` essencial.

## 10. Texto e voz

- Não invente frases, dados ou citações em nome de Maia Oazem ou de outras pessoas. Use o texto recebido; quando faltar, deixe um espaço reservado explícito que descreve o próprio modelo ("Título em duas linhas", "[dado]").
- Ao resumir, avise o que mudou.
- Maia Oazem: sempre no feminino (artista temporal, consultora, criadora). Mateus Oazem: como o texto vier.
- **Nenhuma viúva**: a última linha de todo bloco com duas palavras ou mais tem pelo menos duas palavras. Use `&nbsp;` entre as duas últimas palavras; em títulos com quebra manual, a última linha também precisa de duas palavras.
- Datas e números brasileiros: 3.000, £300 mi, 01.02.2024.

## 11. Antes de entregar

- [ ] Todo slide com `<!-- slide: … -->`, `<link>` do tema, `<div class="s">` e `data-formula`.
- [ ] Todo texto dentro de (64, 64)–(1856, 1016); pé com fio em 960.
- [ ] Um título grande por slide; duas vozes em linhas separadas.
- [ ] Sem viúvas; nada encostando em fio ou em outro bloco.
- [ ] Imagens https no tamanho da célula; gif com o último quadro no começo.
- [ ] Checklist do item 9.
- [ ] Se puder renderizar, capture com html2canvas e olhe o resultado antes de entregar.
