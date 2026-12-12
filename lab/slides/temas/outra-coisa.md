# DS de slides · Outra Coisa é Possível

Regras do tema `outra-coisa` do criador de slides (gira.guru/lab/slides/). Versão 1.1, 12.12.2026.
Tema: `https://gira.guru/lab/slides/temas/outra-coisa.css` (variáveis, fontes e as classes abaixo).

Base: o DS Outra Coisa é Possível (momentos de cor chapada, passagens, pares, feixe) com as marcações do DS Maia Oazem (fios de ponta a ponta, cabeço corrido, metadados em colunas, fólio, versal).

## Formato de entrega
- Lote para "Inserir HTML": cada slide começa com `<!-- slide: Título do slide -->`.
- Cada slide é um fragmento HTML para uma tela fixa de 1920×1080. Começa com `<link rel="stylesheet" href="https://gira.guru/lab/slides/temas/outra-coisa.css">` (o slide carrega o tema sozinho, mesmo se o tema do criador estiver desatualizado) e segue com `<div class="s" data-formula="…" style="position:absolute;inset:0;background:…">…</div>`.
- Todo slide tem título. Um título grande por slide.
- Sem JavaScript; animação só em CSS.
- Sem `oklch()`, `color-mix()` ou `in oklch` (quebram o PDF): gradientes comuns com paradas intermediárias em hex.
- Imagens só por URL https, pedidas no tamanho exato da célula.
- SVG (gráficos, desenhos em fio) sempre dentro de um `<div class="a">` posicionado, com o `<svg>` sem posição própria: SVG solto com `position:absolute` some na exportação para PDF. Dê `fill`/`stroke` também como atributo em hex, além do `style` com variável.
- Nenhuma viúva: a última linha de um bloco de texto tem pelo menos duas palavras (`&nbsp;` entre as duas últimas).

## Área de segurança
- 64px em todas as bordas: todo texto, título, código e informação fica dentro do retângulo de 1792×952 que começa em (64, 64).
- Só campos de cor, imagens, passagens e feixes sangram até a borda.
- O logo do laborateliê é aplicado pela narrativa, dentro da margem (canto inferior esquerdo). Não entra no HTML do slide.

## O que guia o desenho
1. **Corte vertical seco**: imagem de um lado, campo do outro, sem moldura.
2. **A tela inteira é cor**: campo chapado, texto preto sobre cor.
3. **Escala com contraste extremo**: uma coisa gigante (frase, número, nome, código) e o resto em versal pequena.
4. **Metadados presos a cantos e fios**.
5. **Tipo que atravessa o corte** ou é coberto pelo momento seguinte.
6. **Faixa de cor sob a imagem** carregando título ou colunas.
7. **Dado como geometria fina**: círculos, régua, barra, arco tracejado.
8. **Duas vozes**: grotesca (linha atual, inclusive caixa-alta condensada) e serifa itálica (linha alternativa), cada uma no seu espaço.

## Gramática combinatória
Todo slide guarda a fórmula em `data-formula`: `CÓDIGO · divisão · campos · âncora · junção · marcações`. Um modelo novo nasce trocando um eixo de cada vez.

| eixo | opções |
|---|---|
| divisão | inteiro · metades (960/960) · terços (1280/640 ou 640/1280) · 58/42 (1120/800) · 54/46 (1040/880) · pilha de momentos |
| campo | pastel · vivo · par · mata (tema Portal) · imagem natural · imagem tingida |
| âncora | display grotesca 200–270 · caixa-alta condensada 96–270 · serifa itálica 200 · número 240–440 · código 400 |
| junção | corte reto · passagem · tipo cruzando o corte · fio vertical |
| marcações | cabeço · pé · meta de canto · régua · marca de cor · etiqueta |
| dado | círculos · coluna proporcional + régua · arco cheio/tracejado |

Modelos de referência: CAP-01 capa · IND-01 índice · SEC-01 abertura de seção · IDE-01 ideia única · CIT-01 citação · TXI-01 a 05 texto e imagem · LIS-01 lista · DAD-01 contagem · DAD-02 total e partes · DAD-03 porcentagem · SIN-01 card de sinal · PER-01 pergunta · PES-01 pessoa · FIM-01 encerramento.

## Medidas
- Margem de conteúdo 96px em toda célula (também a partir do corte interno).
- Cabeço: fios em y=72 e y=124, versal 18px em até 3 colunas entre eles.
- Pé: fio em y=960; "outra coisa é *possível*" em serifa 30px à esquerda e fólio em mono à direita, até y≈1006.
- Escala: âncora 200–440 · título 104–120 · subtítulo 64–96 · rótulo 34 · abertura 32–34 · corpo 22–26 · versal 15–18 · código 20.
- Grotesca 500 em títulos (tracking −0,045em), 400 no texto; serifa sempre itálica 300; peso 600 só no primeiro bloco do texto de um sinal.

## Cor
- Variáveis: `--rosa --ouro --turquesa --violeta --cobalto` (pastéis), as versões `-vivo` e `-tipo`, `--papel --tinta --mata`; cores de dado `--vermelho --verde --destroy` e os aliases `--steep-*`, `--verge-*`.
- Texto dentro de campo é `--tinta`; sobre `--cobalto-vivo` e `--mata`, `--papel` ou neon (pastéis e vivos).
- Tipo em cor (`-tipo`) só a partir de 64px, sobre pastel de outro matiz ou `--ouro-vivo`.
- Pares (fundo + fonte que andam juntos): noite (mata + ouro-vivo), orquídea (rosa + violeta-tipo), céu (cobalto-vivo + ouro), coroa (violeta-tipo + ouro-vivo), pluma (turquesa + rosa-tipo), face (ouro-vivo + cobalto-tipo), lagoa (mata + turquesa-vivo), brasa (rosa-tipo + ouro).
- Rosa em toda apresentação; `--cobalto-vivo` no momento de salto (seção, pergunta, fecho).
- Passagem: só vertical, entre dois momentos, sem texto. Paradas prontas: ouro-vivo→cobalto-vivo `#ff9514 #ff685e #fa4799 #cc39cf #8c36f6`; cobalto-vivo→mata `#243bc4 #20368b #1e2c56`.

## Imagem
- Natural por padrão (`.img`).
- Tingida opcional (`.img.tingida` + `?grayscale` na URL): P&B multiplicado sobre o fundo da célula. Use quando houver texto sobre a foto (o fundo do par tinge a foto e a fonte do par vai no texto) ou quando a peça pedir monotom.
- No PDF (html2canvas) a tingida sai em P&B, sem a cor.

## Classes do tema (dentro de `.s`)
| classe | o que faz |
|---|---|
| `.a` | posição absoluta |
| `.g` | grotesca 500, tracking fechado, entrelinha .88 |
| `.cx` | caixa-alta condensada (largura 75) |
| `.alt` | serifa itálica 300 |
| `.codigo` | mono 20px |
| `.v` | versal 18px |
| `.abre` / `.corpo` | texto de abertura 34px / corpo 26px |
| `.fio` `.fio2` `.fiov` | fio horizontal 1px / 3px / vertical (cor = `color`) |
| `.img` `.img.tingida` | célula de imagem natural / tingida |
| `.meta` | linha de metadados em colunas iguais |
| `.marca` | marca de cor 48×8 |
| `.tag` | etiqueta com fio |
| `.rv` `.ab` `.d1`–`.d4` | animação: sobe / abre de cima / atrasos (desligadas com reduced-motion) |
