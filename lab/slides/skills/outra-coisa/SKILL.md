---
name: slides-outra-coisa
description: Cria slides 1920×1080 em HTML no design system Outra Coisa é Possível para o criador de slides da gira (gira.guru/lab/slides/), prontos para colar em "Inserir HTML" e exportar em PDF. Use para qualquer slide, lote ou coleção nesse DS.
---

# Slides · Outra Coisa é Possível

Você monta slides para o criador de slides da gira (gira.guru/lab/slides/). Cada slide é um fragmento HTML numa tela fixa de 1920×1080, que puxa o tema `outra-coisa` por link. O criador mostra o slide num iframe isolado e exporta PDF/PNG por captura com html2canvas: tudo que está aqui existe para o slide sair igual na tela e no PDF.

Exemplos testados (33 slides, tela e PDF): `references/exemplos.html` (também em https://gira.guru/lab/slides/skills/outra-coisa/exemplos.html). Leia os que se parecem com o pedido antes de escrever.

## 1. Formato de entrega

Um bloco de texto para colar em "Inserir HTML". Cada slide:

```html
<!-- slide: Título do slide -->
<link rel="stylesheet" href="https://gira.guru/lab/slides/temas/outra-coisa.css">
<div class="s" data-formula="CÓDIGO · divisão · campos · âncora · junção · marcações" style="position:absolute;inset:0;background:var(--rosa)">
  …elementos com class="a" e left/top/width em px…
</div>
```

- Todo slide começa com o comentário exatamente assim: `<!-- slide: Título do slide -->`. Sem a palavra `slide:` o criador não separa os slides nem lê o título (`<!-- Por que pós-IA? -->` está errado).
- O `<link>` vai em todo slide: ele traz fontes, cores e classes, mesmo que o tema salvo no criador esteja velho.
- Sem `<html>`, `<head>`, `<body>`, sem JavaScript.
- Entregue como arquivo `.txt`, um slide depois do outro, separados por uma linha em branco.
- Se pedirem JSON: envelope `{"schema":"gira-slides","version":1,"kind":"collection","themes":{},"slides":{id:{id,title,html,notes,tags,theme:"outra-coisa",owner:null,rev:1}},"collections":{id:{id,title,color,items:[ids]}}}`.

## 2. Tela, área de segurança e grade

- 1920×1080. **Área de segurança de 64px em todas as bordas**: todo texto, código, logo e informação fica dentro do retângulo de 1792×952 que começa em (64, 64). Só campos de cor, imagens, passagens e feixes sangram até a borda.
- O logo do laborateliê é aplicado pela narrativa no canto inferior esquerdo, dentro da margem. Nunca ponha a fagulha no slide.
- Margem de conteúdo: 96px de cada lado de toda célula (também a partir de um corte interno). Fios, cabeço e pé começam em x=96, não em 64: 64 é só o limite de segurança.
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

## 5. Capa, abertura e hierarquia

Erros que já aconteceram: âncora pequena demais, metade da tela vazia sem função, assunto escondido como rótulo, duas frases competindo.

- **Âncora de ponta a ponta.** Em capa e abertura, a âncora ocupa pelo menos 80% da largura útil (≥ 1400px dos 1728px) e tem 200px ou mais. Em caixa-alta condensada, 220–250px. Meça: a linha mais longa deve chegar perto de x=1800.
- **Uma frase manda.** Quando o pedido traz mais de uma frase, decida antes de desenhar:
  - **âncora**: a frase mais forte, a que provoca (vai grande);
  - **assunto**: do que trata a apresentação (vai em 56–72px no campo seguinte, ou no cabeço);
  - **apoio**: a pergunta ou explicação que abre o assunto (vai em 26–34px, embaixo do assunto).
  Nunca deixe duas frases do mesmo tamanho disputando. Nunca reduza o assunto a um rótulo de 18px se ele é o tema da apresentação.
- **Cabeço sempre** em capa e abertura (fios em 72/124, ou em 96/148 quando há feixe no topo), com marca, assunto curto e Nº.
- **Use o corte.** A linha em serifa pode descer até o próximo campo, que corta só as hastes de baixo (q, p, g). Posicione para a linha de base ficar 10–20px acima do corte: a letra continua legível e o corte aparece. Nunca corte o corpo das letras.
- **Acentos e cedilhas em caixa-alta.** Com duas linhas de caixa-alta, use entrelinha ≥ 1 quando houver Ç, É, Ã, Ê: com entrelinha menor, a cedilha da linha de cima encosta no acento da de baixo.
- **Respiro em todo slide.** Maia quer slides com respiro: menos elementos, espaços largos entre os blocos, nada empilhado só para caber. Antes de acrescentar um bloco, pergunte se ele é necessário; um slide de destaque leva no máximo a âncora, uma virada em serifa, uma imagem e dois ou três dados. Não repita num slide o que outro da sequência já mostrou (uma régua ou corrente que já apareceu não volta inteira). Deixe pelo menos 96px entre um bloco de texto e um corte de imagem.
- **A forma pode dizer a ideia.** Quando o texto fala de um gesto (corte, ruptura, passagem, convergência, volta), desenhe esse gesto com os recursos do DS em vez de só escrever. Ex.: "Porque tem um corte." partido entre dois momentos, com a metade de baixo deslocada (dois blocos com `overflow:hidden` e a mesma frase, a de baixo 28px para a direita e na cor do campo de baixo). Corte a frase perto da linha de base, para ela continuar legível.
- **Notícia ou matéria como prova.** Quando o slide se apoia numa notícia, traga a imagem da notícia (print ou foto hospedada em gira.guru) grande e sangrada, sem tingir: ela dá peso de evidência. O texto do slide comenta; a imagem prova.
- **Vazio com função.** Um terço vazio é desejado, mas ele precisa ser respiro de uma âncora grande. Se a âncora ocupa só metade da largura, aumente-a ou mude a divisão.

Referência: `CAP-02` em `references/exemplos.html` (feixe, cabeço em 96/148, âncora condensada 236px de ponta a ponta com entrelinha 1, serifa 196px cortada pela mata só nas hastes, assunto 72px em ouro-vivo e apoio 28px em rosa na mata, pé em ouro-vivo).

## 6. Gramática combinatória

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
| CAP-02 | capa de pergunta | feixe + cabeço; âncora condensada de ponta a ponta; serifa cortada pela mata; assunto e apoio na mata |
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
| PRC-01…05 | processo (do sinal fraco à ação) | série com cabeço comum e régua de 5 etapas (círculos crescentes, o atual cheio); uma cor por etapa pelo sentido no DS; termo display + definição curta + exemplo do signals-hub |
| SIS-02 | prova de mercado | tema Portal: âncora em 2 linhas + virada em serifa com respiro à esquerda; print da notícia sangrado no alto à direita; 2 fatos abaixo |
| COR-01 | corte | momento turquesa (antes) e cobalto-vivo (depois); âncora condensada; frase em serifa partida e deslocada no corte; duas falas em duas vozes no depois |
| — | Linha do tempo | régua de 100 anos com marcos na posição real ligados por linhas a 4 colunas: rótulo numerado, desenho em fio, ano em cobalto-tipo, autor em serifa, subtítulo curto, texto de 2–3 linhas |

## 7. Medidas de tipo

âncora 104–440 · título de coluna/subtítulo 28–44 · rótulo 34 · abertura 32–34 · corpo 19–26 (mínimo 16) · versal 14–18 · código 14–20. Grotesca 500 em títulos, 400 no texto; serifa sempre itálica 300. Sem peso 600+ (exceção: primeiro bloco do texto de um sinal).

Textos de slide são curtos: uma ideia por bloco, 2–3 linhas. Se o texto recebido é longo, proponha um subtítulo-síntese (grotesca 32) e um texto curto, e diga o que cortou.

## 8. Cor

- Texto dentro de campo: `--tinta`. Sobre `--cobalto-vivo` e `--mata`: `--papel` ou neon (pastéis e vivos).
- Tipo em cor (`-tipo`) só a partir de 64px, sobre pastel de outro matiz ou `--ouro-vivo` (ex.: anos em `--cobalto-tipo` sobre `--ouro-vivo`).
- Pares (fundo + fonte juntos): noite (mata + ouro-vivo), orquídea (rosa + violeta-tipo), céu (cobalto-vivo + ouro), coroa (violeta-tipo + ouro-vivo), pluma (turquesa + rosa-tipo), face (ouro-vivo + cobalto-tipo), lagoa (mata + turquesa-vivo), brasa (rosa-tipo + ouro).
- Rosa em toda apresentação; `--cobalto-vivo` no momento de salto (seção, pergunta, fecho).
- Vizinhos sempre mudam de matiz. Quatro a oito cores por apresentação.
- Passagem: só vertical, entre dois momentos, sem texto, com paradas em hex. Prontas: ouro-vivo→cobalto-vivo `#ff9514 #ff685e #fa4799 #cc39cf #8c36f6`; cobalto-vivo→mata `#243bc4 #20368b #1e2c56`.

## 9. Imagens, gifs e logos

- Só URL https, de preferência hospedada em gira.guru (mesmo domínio = captura sem bloqueio).
- **Peça a imagem no tamanho exato da célula** (`width`/`height` no `<img>`). Para cortar, use um `<img>` maior com `position:absolute` e `top` negativo dentro de `.img`: o html2canvas não respeita `object-fit`.
- Natural por padrão. Tingida (`.img.tingida`) é opcional: use quando houver texto sobre a foto (aí vale o par: fundo do par na célula, fonte do par no texto) ou quando a peça pedir monotom. No PDF, a tingida sai em P&B.
- **GIF**: o PDF captura o primeiro quadro. Para o PDF mostrar o quadro final, o gif precisa ter uma cópia do último quadro no começo (gifsicle: `--colors=255`, `--unoptimize`, extrair `#N-1`, juntar `ultimo.gif original.gif`, `-O3 --lossy=40`).
- **Logos numa linha**: recortar a área vazia de cada um, passar para tinta com fundo transparente, igualar a altura do topo das letras à linha de base (logo com arco ou ornamento: medir pelas letras e deixar o ornamento passar), alinhar todas as linhas de base na mesma y, distribuir na largura da coluna com vão igual, logo acima do fio do pé.

## 10. Armadilhas da exportação (html2canvas) — conferir sempre

- Nada de `oklch()`, `color-mix()` ou `in oklch` em gradiente.
- Nada de `font-stretch` ou `font-variation-settings` para condensar: use `.cx` (família condensada própria).
- O slide final é o exportado: a exportação desliga animações. Não dependa de estado animado.
- SVG sempre dentro de um `<div class="a">` posicionado, com o `<svg>` em `display:block` e sem posição própria; dê `fill`/`stroke` também como atributo em hex além do `style` com variável; nunca repita um atributo na mesma tag.
- Sem `object-fit`, sem `mix-blend-mode` como informação essencial, sem `filter` essencial.

## 11. Texto e voz

- Não invente frases, dados ou citações em nome de Maia Oazem ou de outras pessoas. Use o texto recebido; quando faltar, deixe um espaço reservado explícito que descreve o próprio modelo ("Título em duas linhas", "[dado]").
- Ao resumir, avise o que mudou.
- Não acrescente textos que ninguém pediu: nem frases de apoio inventadas, nem rótulos de cabeço com nomes de método ou área que não vieram no pedido. O cabeço usa palavras do próprio conteúdo. Se faltar algo, use menos, não invente.
- Erro de digitação evidente no texto recebido ("com construção" por "em construção"): corrija e avise.
- Maia Oazem: sempre no feminino (artista temporal, consultora, criadora). Mateus Oazem: como o texto vier.
- **Nenhuma viúva**: a última linha de todo bloco com duas palavras ou mais tem pelo menos duas palavras. Use `&nbsp;` entre as duas últimas palavras; em títulos com quebra manual, a última linha também precisa de duas palavras.
- Datas e números brasileiros: 3.000, £300 mi, 01.02.2024.

## 12. Antes de entregar

- [ ] Todo slide com `<!-- slide: … -->` (com a palavra slide:), `<link>` do tema, `<div class="s">` e `data-formula`.
- [ ] Todo texto dentro de (64, 64)–(1856, 1016); pé com fio em 960.
- [ ] Um título grande por slide, de ponta a ponta em capa e abertura; assunto e apoio com tamanhos bem diferentes da âncora; duas vozes em linhas separadas.
- [ ] Nenhum acento ou cedilha encostando na linha de cima ou de baixo.
- [ ] Sem viúvas; nada encostando em fio ou em outro bloco.
- [ ] Respiro: dá para tirar algum bloco sem perder a ideia? Então tire.
- [ ] Imagens https no tamanho da célula; gif com o último quadro no começo.
- [ ] Checklist do item 10.
- [ ] Se puder renderizar, capture com html2canvas e olhe o resultado antes de entregar.
