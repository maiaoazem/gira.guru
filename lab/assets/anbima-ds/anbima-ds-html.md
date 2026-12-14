# ANBIMA · Futuros da Cibersegurança — versão HTML (Laborateliê slides)

> Arquivo único para qualquer IA ou pessoa montar os slides do deck final da Frente de Futuros da Cibersegurança (ANBIMA × ECHOS). Página com prévias: https://gira.guru/lab/assets/anbima-ds/ · Tema CSS: https://gira.guru/lab/assets/anbima-ds/anbima.css · Skill: https://gira.guru/lab/assets/anbima-ds/anbima-slides-html.skill

**Como usar com uma IA.** Anexe este arquivo e peça os slides pelo nome do layout ("quero um CapituloBloco com o capítulo 03 · Leituras"). Cada layout abaixo traz a regra, a receita no Google Slides e o HTML de exemplo (1920×1080) que a IA copia e adapta. Esta é a versão HTML, para o criador de slides do gira (Laborateliê slides). A versão para Google Slides e PowerPoint é a skill `anbima-slides` (https://gira.guru/lab/assets/anbima-ds/anbima-slides.skill).

## Formato do HTML

- Tela fixa 1920×1080. Cada slide é um fragmento: comentário `<!-- slide: Título -->`, o `<link>` do tema e um `<div class="s">` com `data-layout` (nome do layout em minúsculas) e `data-theme` (`papel` claro ou `terminal` escuro).
- Tudo posicionado com `class="a"` e `left/top/width` em px. Sem JavaScript.
- Logos e PNGs: `https://gira.guru/lab/assets/anbima-ds/assets/…`.
- Limitações de exportação: o PDF do criador gira (html2canvas) não respeita `clip-path`; os cantos recortados saem retos no PDF. No Google Slides, refaça o corte com as formas *Snip* (receita em cada layout).


Design system do deck final da Frente de Futuros da Cibersegurança (ANBIMA × ECHOS). A entrega principal é um **Google Slides editável**: tudo aqui foi pensado para ser refeito com formas nativas do Slides e fontes do Google, sem quebrar o visual. O modelo HTML de slides (1920 × 1080, exporta para o Google Slides mantendo as fontes) usa os mesmos tokens.

A linguagem: **brutalismo de sistema com respiro**. Estrutura à mostra (réguas, códigos, cruzes de registro, linhas de circuito, cantos recortados) vinda do imaginário técnico e cyberpunk, mas com muito vazio, um protagonista por slide e uma única cor de destaque. Pense num dossiê técnico bem diagramado, não num painel de ficção científica.

## Princípios

1. **Um protagonista por slide.** Um número, um título, um mapa ou uma imagem. O resto serve a ele.
2. **Pelo menos 40% vazio.** O respiro é o minimalismo; o brutalismo está nas bordas duras e na estrutura exposta, não na densidade.
3. **Amarelo destaca, verde estrutura, os dois juntos assinam.** `sinal` (amarelo) marca o que importa, uma vez por slide: o número, a barra, o grifo, o caminho crítico. `verde` organiza o método: clusters, relações que se reforçam, progresso, referência. Juntos, como no logo ANBIMA, eles formam o cruzamento que assina capa, capítulos e tendências.
4. **O método é a forma.** Sinal = quadrado. Cluster = caixa tracejada. Tendência = bloco preto chanfrado. Cenário = cor de mundo. Quem olha aprende a ler o deck.
5. **Se o Slides não faz, não entra.** Nada de gradiente, sombra, blur, transparência complexa, SVG ou fonte fora do Google Fonts. Cantos são retos ou recortados (formas *Snip* do Slides), nunca arredondados.

## Lógica de cor

Cada cor tem um significado por componente, e quando a cor codifica algo o slide traz a legenda. Se uma cor não está nesta tabela para aquele componente, ela não entra.

| Onde | Amarelo (`sinal` / `amarelo-claro`) | Verde (`verde` / `verde-claro`) | Preto / branco |
| --- | --- | --- | --- |
| Número herói, grade de números | o número que é a notícia | — | todo o resto |
| Gráfico de barras | a barra que é a leitura | a barra de referência (média, total, comparação) | `dado-base` cinza nas demais |
| Cartão de sinal | horizonte H1 (fundo claro + etiqueta) | horizonte H2 | H3 branco; STEEP em etiqueta preta |
| Cluster → tendência | etiqueta da tendência, nó de síntese | etiqueta do cluster | caixas e conectores; fundo branco |
| Mapa de relações | o caminho crítico (um) | relações em foco (1 a 3) | relações comuns em preto; `alerta` tracejado = tensão |
| Medidor | — | segmentos preenchidos | barras e trilhos |
| Pessoas | perfil 1 | perfil 2 | perfil 3 |
| Capítulo (índice terminal) | número e capítulo atual | capítulos já vistos | — |
| Slides em bloco | capítulo (fundo cheio) | recorte (fundo cheio) | preto = dado em destaque |
| Colunas em bloco | a coluna que é a leitura | a série | — |
| Jornada | evento | ação | desfecho |
| Citação | o grifo | — | — |
| Capa, capítulo, tendência | cruzamento amarelo × verde (assinatura, não informação) | | |

Regra geral: no máximo um elemento amarelo forte e um verde forte por slide, fora a assinatura. Os tons claros pintam fundos de cartão só quando codificam algo (horizonte); caso contrário, cartão é branco com contorno.

## Fontes (Google Fonts)

| Família | Pesos | Papel |
| --- | --- | --- |
| **Space Grotesk** | Light 300, Regular 400, Medium 500, SemiBold 600, Bold 700 | Títulos, números, corpo |
| **JetBrains Mono** | Regular 400, Medium 500, SemiBold 600 | Rótulos, códigos, dados, metadados, etiquetas |

No Google Slides: menu de fonte → **Mais fontes** → buscar cada uma → marcar → OK. Os pesos aparecem no submenu da fonte. Como são do Google, abrem iguais em qualquer máquina e no export.

Regra de caixa: tudo em JetBrains Mono vai em CAIXA ALTA com espaçamento aberto (rótulo +8%, tag +10%); Space Grotesk sempre em caixa de frase. Nada abaixo de 6 pt no Slides, e 6 pt só para metadado.

## Conversão canvas → Google Slides

O canvas de referência é 1920 × 1080 px. O Google Slides 16:9 padrão mede 10 × 5,625 pol = **720 × 405 pt**. **pt no Slides = px × 0,375.**

| Estilo | Canvas | Slides | Fonte · peso |
| --- | --- | --- | --- |
| numero-mega | 360 px | 135 pt | Space Grotesk Bold |
| display | 144 px | 54 pt | Space Grotesk Bold |
| numero | 120 px | 45 pt | Space Grotesk Bold |
| titulo | 88 px | 33 pt | Space Grotesk SemiBold |
| citacao | 64 px | 24 pt | Space Grotesk Light |
| subtitulo | 56 px | 21 pt | Space Grotesk Medium |
| corpo-g | 36 px | 13,5 pt | Space Grotesk Regular |
| corpo | 28 px | 10,5 pt | Space Grotesk Regular |
| dado | 24 px | 9 pt | JetBrains Mono Medium |
| rotulo | 20 px | 7,5 pt | JetBrains Mono Medium |
| tag | 18 px | 7 pt | JetBrains Mono SemiBold |
| meta | 16 px | 6 pt | JetBrains Mono Regular |

Espaçamento entre linhas no Slides: Formatar → Espaçamento entre linhas e parágrafos → Personalizado (0,9 para display e números; 1,15 para corpo). Pesos de linha: `traco-fino` = peso 1, `traco-medio` = peso 2, `traco-forte` = peso 4.

## Cores

Dois temas: **Claro** (fundo branco puro, padrão dos slides de conteúdo) e **Terminal** (escuro, capas de capítulo e momentos de respiro). As cores de marca vêm do logotipo ANBIMA (amostradas do arquivo enviado). O token do fundo se chama `papel` por herança, mas é branco.

| Token | Papel | Terminal | Uso |
| --- | --- | --- | --- |
| `papel` | #FFFFFF | #0E0F11 | Fundo |
| `painel` | #FFFFFF | #17181B | Cartão neutro (sempre com contorno) |
| `amarelo-claro` | #FFF4C7 | #2B2510 | Cartão/área em destaque, com contorno |
| `verde-claro` | #EDF5D3 | #1D2710 | Cartões de sinal, clusters, com contorno |
| `verde` | #8AB418 | #8AB418 | Par do amarelo: estrutura do método |
| `bloco` / `on-bloco` | #111214 / #F2F1EC | invertido | Painel sólido e o texto sobre ele |
| `tinta` | #111214 | #F2F1EC | Texto, números, estrutura |
| `tinta-2` | #5C5E63 | #9A9CA1 | Texto secundário, metadado |
| `linha` | #D6D8DB | #33353A | Hairlines (nunca texto) |
| `dado-base` | #B4B7BC | #55575C | Barras de comparação |
| `sinal` | #F6B400 | #F6B400 | O destaque (amarelo ANBIMA) |
| `alerta` | #E8384F | #E8384F | Risco, tensão |
| `anbima-azul` | #0084D2 | #0084D2 | Mundos e logo |

**Cartões no fundo branco.** Como o fundo é branco, nenhum cartão branco existe sem contorno: todo cartão leva `traco-fino` em `tinta`. Para dar cor, pinte o cartão de `verde-claro` (padrão do método) ou `amarelo-claro` (o cartão em destaque). Verde e amarelo cheios ficam para etiquetas, barras, faixas e o cruzamento.

**Contraste.** Sobre qualquer cor de marca (amarelo, verde, azul, alerta) o texto é sempre `tinta` #111214, nunca branco (10:1 no amarelo, 7,7:1 no verde, 4,7:1 no azul, 4,6:1 no alerta). Azul e alerta como cor de texto só a partir de 24 pt no Slides.

**Tema do Google Slides** (Slide → Editar tema → Cores → escolher cor do tema):
Escuro 1 `tinta` #111214 · Claro 1 `papel` #FFFFFF · Escuro 2 `tinta-2` #5C5E63 · Claro 2 `verde-claro` #EDF5D3 · Ênfase 1 `sinal` #F6B400 · Ênfase 2 `verde` #8AB418 · Ênfase 3 `anbima-azul` #0084D2 · Ênfase 4 `alerta` #E8384F · Ênfase 5 `amarelo-claro` #FFF4C7 · Ênfase 6 `dado-base` #B4B7BC · Link #0084D2.
Com isso as cores aparecem na paleta "Tema" de qualquer forma ou texto, e um ajuste no tema muda o deck inteiro.

## Fundos de cor e traço fino

O deck não vive só no branco. Cada slide pode ter um fundo inteiro de cor, marcado com `data-fundo` no `<div class="s">`:

| fundo | quando | texto | fio/desenho | ponto de dado | grifo | logos |
|---|---|---|---|---|---|---|
| `papel` | explanação, leitura longa | tinta | tinta | amarelo | preto/branco | coloridos |
| `verde` | recorte, pilar 01, abertura | tinta | tinta | branco | preto/branco | `-tinta` |
| `amarelo` | capítulo, pilar 02 | tinta | tinta | branco | preto/branco | `-tinta` |
| `azul` | dado e sistema, pilar 03 | branco | branco | amarelo | branco/azul | `-branco` |
| `preto` | rede, dado em destaque, pilar 04 | off-white | off-white | amarelo | amarelo/preto | `-branco` |

Logos: `assets/anbima-logo.png` e `echos-logo.png` (papel); `-tinta.png` (verde, amarelo); `-branco.png` (azul, preto). A capa também leva os logos.

**Traço fino.** Desenhos são linha de 1–1,6px na tela, muitas linhas repetidas em vez de uma grossa: leque de linhas que converge num nó, anéis concêntricos, círculos tangentes ao mesmo piso, malha de curvas cruzadas com pontos de 5px. Um único destaque por desenho: quadrado de 9–14px na cor `--ponto`. Um eixo fino (fio vertical + horizontal) pode atravessar o slide e o desenho sangrar pela borda. Rótulo do nó em mono 18px.

**Caixa.** Títulos e palavras fortes em Title Case: "Pilares de Atuação", "Quatro Pilares", "Futuros da Cibersegurança".

## Grade

12 colunas: margem 96, coluna 122, gutter 24 (Slides: margem 0,5 pol). Cabeçalho do sistema em y 40–88; conteúdo começa entre y 128 e 200; rodapé em y 1000–1040. Divisão mais comum: colunas 1–5 para título/tese, coluna 6 vazia, colunas 7–12 para conteúdo.

## Formas permitidas (todas nativas do Slides)

- Retângulo (painel, barra, bloco, quadrado-sinal).
- **Snip Single Corner Rectangle**, **Snip Same Side Corner**, **Snip Diagonal Corner** (cantos recortados): painéis, cartões, fotos. Corte de ≈ 15 pt em peças grandes, ≈ 6 pt em pequenas; ajuste pelo losango amarelo.
- Elipse: só como nó de circuito (9 × 9 pt) e nó de síntese.
- Linha, conector reto, conector em cotovelo: relações e circuitos, presos aos pontos de conexão.
- Caixa de texto com recuo interno 0.

Fora: retângulo arredondado, sombras, gradientes, transparência como efeito, ícones ilustrados, emoji.

## Dois registros: abertura e explanação

O deck alterna dois registros.

- **Abertura e destaque (cor em bloco).** Slides de impacto, com cor cheia ocupando o slide ou metade dele: CapituloBloco, CapaDividida, Transicao, NumerosEscada, NumerosFaixas, ColunasBloco, Jornada, NumeroEscala. Abrem capítulos e recortes, e mostram os dados que precisam fazer o público parar.
- **Explanação (fundo branco).** Os layouts de leitura (Texto, Medidor, CartaoSinal, ClusterTendencia, MapaRelacoes, Pessoa, Citacao…), usados quando o assunto já foi aberto e está sendo desenvolvido.

**Cor do bloco = onde estou.** Amarelo cheio = capítulo (entrada em CapituloBloco, saída em Transicao). Verde cheio = recorte dentro do capítulo (CapaDividida). Preto cheio = dado em destaque (NumeroEscala). Em séries de blocos coloridos (NumerosEscada, NumerosFaixas), preto → verde → amarelo é ordinal: 1º, 2º, 3º.

**Ritmo sugerido por capítulo.** CapituloBloco (amarelo) → Capitulo terminal como índice, se o capítulo for longo → 3 a 6 slides brancos → CapaDividida (verde) para cada recorte → slides brancos → um slide de dado em bloco → Transicao (amarelo). Nunca dois slides em bloco seguidos, exceto Transicao → CapituloBloco.

**Logos nos slides em bloco.** Dentro de um selo branco com contorno (as cores do logo ANBIMA somem sobre amarelo e verde), no canto inferior direito.

## Layouts do deck

| Layout | Componente | Para quê |
| --- | --- | --- |
| Capa | Capa | Abertura |
| Capítulo em bloco | CapituloBloco | Abre cada capítulo (amarelo cheio) |
| Índice de capítulo | Capitulo | Roteiro do capítulo (tema Terminal) |
| Recorte | CapaDividida | Abre um recorte (verde cheio, metade) |
| Transição | Transicao | Fecha o capítulo (amarelo, seta) |
| Ranking | NumerosEscada | Até 3 números ordenados |
| Faixas | NumerosFaixas | 3 números de impacto |
| Série em colunas | ColunasBloco | 3–6 valores no tempo ou por categoria |
| Jornada | Jornada | Atores × etapas de um fluxo |
| Dado em destaque | NumeroEscala | O número do capítulo (preto cheio) |
| Texto | Texto | Tese + argumento |
| Número herói | NumeroHeroi | Um dado que é a notícia |
| Grade de números | GradeNumeros | 2–4 dados lado a lado |
| Medidores | Medidor | Atributos de sinais e tendências |
| Gráfico | GraficoBarras | Comparação entre categorias |
| Sinais | CartaoSinal | Catálogo de sinais (até 3 por slide) |
| Sinais → tendência | ClusterTendencia | A síntese do método |
| Mapa de relações | MapaRelacoes | Como as tendências se afetam |
| Cenários | Cenarios | Os quatro mundos |
| Pessoas | Pessoa | Quem foi escutado |
| Imagem | Imagem | Imagem como evidência |
| Citação | Citacao | Voz das entrevistas |
| Encerramento | Capa (variação) | Painel preto com a pergunta final + contatos |

Ritmo sugerido: Capítulo (escuro) → 3 a 6 slides claros → Capítulo. Nunca dois slides de número herói seguidos.

## Imagens e fotos

- **Imagens:** P&B de alto contraste por padrão; duotom `tinta` + `sinal` quando a imagem é protagonista. Recorte com canto chanfrado. Código IMG-00 e crédito sempre.
- **Fotos de pessoas:** retrato 4:5, rosto no terço superior, P&B, canto superior direito recortado, etiqueta ENT-00 sobreposta na borda inferior esquerda. Ver Pessoa.
- **Fluxo:** Maia monta uma página de referências ou manda links/arquivos; Claude trata as imagens (cor, recorte, chanfro em PNG transparente) e coloca no slide. O Slides aceita PNG, JPG e GIF; SVG não.

## Voz e conteúdo

- Títulos são teses, não temas: "O risco virou ecossistema", não "Contexto do risco".
- Rótulos e códigos em mono, curtos: CAPÍTULO 02 / 05 · SNL-014 · TND-03 · ENT-07 · FONTE: …
- Todo número tem fonte em `meta` no pé do slide.
- Códigos do método: SNL sinais, CLU clusters, TND tendências, CEN cenários, ENT entrevistas, IMG imagens.

## Assets

- **Logos:** logotipo ANBIMA (baixa resolução; pedir o oficial) e logotipo ECHOS (1086 × 203 px).

## Logos nos slides

- **Capa:** ANBIMA e ECHOS lado a lado, à direita, abaixo do painel, separados por um fio. Para terem o mesmo peso visual: ANBIMA com 36 pt de altura, ECHOS com 19,5 pt (a palavra ECHOS ocupa a altura toda; o ANBIMA tem o símbolo em cima).
- **Cabeçalho de todo slide de conteúdo:** os dois logos pequenos no canto superior direito (ANBIMA 15 pt de altura, ECHOS 8 pt), no lugar do texto. Coloque no layout-mestre.
- **Fundo escuro:** os dois logos vão sobre retângulos brancos, porque o cinza do ANBIMA e o preto do ECHOS somem no fundo escuro. Pedir as versões negativas resolve isso. O rosa da barra do ECHOS é só do logo: não entra na paleta.
- **Encerramento:** os dois logos maiores, centralizados, com os contatos.
- **Ornamentos:** código de barras e grade de pontos em PNG transparente, versões tinta e papel.

## Em aberto

- Cores dos quatro mundos são proposta: confirmar com a equipe.
- Nomes e polos dos dois eixos dos cenários do Workshop 2.
- Logo oficial ANBIMA em alta e versões negativas dos dois logos.
- Perfis dos entrevistados (as três cores das etiquetas de pessoas).
- Número final de capítulos (os exemplos usam 5) e de páginas (48 é placeholder).

## Tokens (valores exatos)

### Cores

| token | claro | terminal | uso |
| --- | --- | --- | --- |
| `papel` | #ffffff | #0e0f11 | Chão de todo slide: branco puro. Slides: tema 'Claro 1' (Light 1) / fundo do slide. |
| `painel` | #ffffff | #17181b | Cartão neutro: no tema claro é branco sobre branco, então SEMPRE com contorno traco-fino em tinta. Slides: 'Claro 2'. |
| `amarelo-claro` | #fff4c7 | #2b2510 | Fundo de cartão/área em destaque (tinta do amarelo ANBIMA). Sempre com contorno em tinta. Tinta por cima: 17:1. |
| `verde-claro` | #edf5d3 | #1d2710 | Fundo de estrutura do método: cartões de sinal, clusters, áreas de agrupamento (tinta do verde ANBIMA). Sempre com contorno em tinta ou tracejado. Tinta por cima: 16:1. |
| `bloco` | #111214 | #f2f1ec | Bloco sólido invertido: painel preto da capa, cartão de tendência, coluna em destaque. Sempre com on-bloco por cima. |
| `on-bloco` | #f2f1ec | #111214 | Texto e linhas sobre bloco (contraste 17:1 nos dois temas). |
| `tinta` | #111214 | #f2f1ec | Texto principal, números, traços de estrutura. Slides: 'Escuro 1'. 17:1 sobre papel. |
| `tinta-2` | #5c5e63 | #9a9ca1 | Texto secundário, metadados, rótulos de eixo. 6,5:1 sobre branco, 5,9:1 sobre verde-claro e amarelo-claro, 6,5:1 sobre painel escuro. Slides: 'Escuro 2'. |
| `linha` | #d6d8db | #33353a | Hairlines: régua do cabeçalho, divisórias, trilho dos medidores. Nunca texto. |
| `grade` | #e2e4e7 | #222428 | Pontos da grade de fundo (textura do sistema). Só decorativo. |
| `dado-base` | #b4b7bc | #55575c | Série de dados de comparação (barras que não são a notícia). Tinta por cima: 9:1. |
| `anbima-cinza` | #4e4e4e | #4e4e4e | Cinza do logotipo ANBIMA (amostrado do arquivo enviado). Só no logo e em créditos institucionais. |
| `anbima-amarelo` | #f6b400 | #f6b400 | Amarelo do logotipo ANBIMA (amostrado). Base do token sinal. |
| `anbima-verde` | #8ab418 | #8ab418 | Verde do logotipo ANBIMA (amostrado). Preenchimento; texto por cima sempre em tinta (7,7:1). |
| `anbima-azul` | #0084d2 | #0084d2 | Azul do logotipo ANBIMA (amostrado). Preenchimento com tinta por cima (4,7:1); como texto só ≥ 24pt no Slides. |
| `alerta` | #e8384f | #e8384f | Risco, ameaça, tensão entre tendências. Preenchimento com tinta por cima (4,6:1); como texto só em tamanho grande. |
| `sinal` | {anbima-amarelo} | {anbima-amarelo} | O destaque. UM por slide: o número que importa, a barra que é a notícia, a marca-texto da citação, o caminho crítico no mapa. Slides: 'Ênfase 1'. |
| `on-sinal` | #111214 | #111214 | Texto sobre sinal e sobre verde (10:1 e 7,7:1). Nunca branco sobre amarelo ou verde. |
| `verde` | {anbima-verde} | {anbima-verde} | O par do amarelo. Estrutura e conexão do método: etiqueta de cluster, relação 'reforça', segmentos de medidor, segunda barra em destaque. Amarelo e verde aparecem juntos (o cruzamento do logo). Slides: 'Ênfase 3'. |
| `mundo-ordem` | {anbima-azul} | {anbima-azul} | Cenário 'Ordem e Progresso' (proposta de cor; confirmar). |
| `mundo-brasilis` | {anbima-verde} | {anbima-verde} | Cenário 'Terra Brasilis' (proposta de cor; confirmar). |
| `mundo-estrangeira` | {anbima-amarelo} | {anbima-amarelo} | Cenário 'Terra Estrangeira' (proposta de cor; confirmar). Na seção de cenários o sinal amarelo dá lugar à tinta para não confundir. |
| `mundo-fora` | {alerta} | {alerta} | Cenário 'Fora de Ordem' (proposta de cor; confirmar). |

### Tipografia (canvas 1920 → Slides ×0,375)

| estilo | px | família · peso | uso |
| --- | --- | --- | --- |
| `numero-mega` | 360px | Space Grotesk 700 | Número-herói e número de capítulo. Slides: 135 pt, Bold. |
| `manchete` | 240px | Space Grotesk 700 | Manchete dos slides em bloco (capítulo, transição). CAIXA ALTA, número + ponto + palavra. Slides: 90 pt, Bold. |
| `display` | 144px | Space Grotesk 700 | Título de capa e de capítulo. Slides: 54 pt, Bold, espaçamento 0,9. |
| `numero` | 120px | Space Grotesk 700 | Números em grade (2 a 4 por slide). Slides: 45 pt, Bold. |
| `titulo` | 88px | Space Grotesk 600 | Título de slide de conteúdo, até 3 linhas. Slides: 33 pt, SemiBold. |
| `subtitulo` | 56px | Space Grotesk 500 | Nome de tendência, de pessoa, de cenário; frase-tese. Slides: 21 pt, Medium. |
| `citacao` | 64px | Space Grotesk 300 | Trecho de entrevista. Slides: 24 pt, Light. |
| `corpo-g` | 36px | Space Grotesk 400 | Texto principal de slide. Slides: 13,5 pt. |
| `corpo` | 28px | Space Grotesk 400 | Apoio, descrições em cartões. Slides: 10,5 pt. Menor que isto não entra. |
| `dado` | 24px | JetBrains Mono 500 | Valores em gráfico, rótulos de barra, tabelas. Slides: 9 pt, Medium. |
| `rotulo` | 20px | JetBrains Mono 500 | Kicker acima de títulos, nomes de campo. CAIXA ALTA. Slides: 7,5 pt, Medium, espaçamento +8%. |
| `tag` | 18px | JetBrains Mono 600 | Texto de etiqueta (dentro de caixa). CAIXA ALTA. Slides: 7 pt, SemiBold. |
| `meta` | 16px | JetBrains Mono 400 | Cabeçalho/rodapé do sistema, fonte, crédito, códigos. CAIXA ALTA. Slides: 6 pt. Nunca conteúdo que precise ser lido em voz alta. |

### spacing

- `s-1` = 8px — Passo-base. Respiro interno de etiquetas. Slides: 3 pt.
- `s-2` = 16px — Entre rótulo e valor; padding de tag. Slides: 6 pt.
- `s-3` = 24px — Gutter da grade; entre cartões. Slides: 9 pt.
- `s-4` = 32px — Padding interno de cartão/painel. Slides: 12 pt.
- `s-6` = 48px — Passo da grade de pontos; entre blocos de texto. Slides: 18 pt.
- `s-8` = 64px — Entre título e conteúdo. Slides: 24 pt.
- `s-12` = 96px — Margem do slide (todas as bordas). Slides: 36 pt = 0,5 pol.
- `s-16` = 128px — Respiro maior: topo do conteúdo abaixo do cabeçalho. Slides: 48 pt.

### grid

- `grid-largura` = 1920px — Canvas do modelo HTML. No Slides: 10 × 5,625 pol (720 × 405 pt).
- `grid-margem` = 96px — Margem externa. Guia do Slides a 0,5 pol de cada borda.
- `grid-coluna` = 122px — Largura de coluna (12 colunas). Slides: ≈ 0,635 pol.
- `grid-gutter` = 24px — Gutter. Slides: 0,125 pol.
- `grid-cabecalho` = 88px — Linha da régua do cabeçalho (y). Conteúdo começa em 128–200px.

### radius

- `r-0` = 0px — Tudo: painéis, tags, barras, fotos.
- `r-chanfro` = 40px — Tamanho do canto recortado em painéis e fotos grandes (≈ 15 pt no Slides; ajuste pelo losango amarelo da forma).
- `r-chanfro-p` = 16px — Canto recortado em barras de medidor e etiquetas grandes (≈ 6 pt).
- `r-no` = 50% — Só os nós de circuito (círculo de 24px no fim de uma linha).

### stroke

- `traco-fino` = 3px — Hairline, conectores, molduras de cartão. Slides: peso 1.
- `traco-medio` = 5px — Eixos de gráfico, régua. Slides: peso 2.
- `traco-forte` = 11px — Topo de coluna de número, caminho crítico no mapa. Slides: peso 4.

## Catálogo de layouts (chame pelo nome)

| nome | grupo | o que é |
| --- | --- | --- |
| `capadividida` (CapaDividida) | Abertura e destaque | Entrada de recorte: metade verde, metade diagrama |
| `capitulobloco` (CapituloBloco) | Abertura e destaque | Entrada de capítulo em amarelo |
| `colunasbloco` (ColunasBloco) | Abertura e destaque | Série em colunas cheias |
| `jornada` (Jornada) | Abertura e destaque | Jornada em raias (atores × etapas) |
| `numeroescala` (NumeroEscala) | Abertura e destaque | Dado em destaque sobre escala, fundo preto |
| `numerosescada` (NumerosEscada) | Abertura e destaque | Ranking em blocos descendentes |
| `numerosfaixas` (NumerosFaixas) | Abertura e destaque | Três números em faixas inteiras |
| `transicao` (Transicao) | Abertura e destaque | Fecho de capítulo com seta para o próximo |
| `capa` (Capa) | Estrutura | Capa do deck |
| `capitulo` (Capitulo) | Estrutura | Capa de capítulo (tema terminal) |
| `grade` (Grade) | Estrutura | Grade 12 colunas e margens |
| `sistema` (Sistema) | Estrutura | Etiquetas, códigos e ornamentos |
| `texto` (Texto) | Estrutura | Slide de texto |
| `gradenumeros` (GradeNumeros) | Números | Dois a quatro números |
| `graficobarras` (GraficoBarras) | Números | Gráfico de barras desenhado com formas |
| `medidor` (Medidor) | Números | Três medidores para atributos |
| `numeroheroi` (NumeroHeroi) | Números | Um número em destaque |
| `cartaosinal` (CartaoSinal) | Sinais e tendências | Cartão de sinal (até 3 por slide) |
| `cenarios` (Cenarios) | Sinais e tendências | Matriz dos quatro mundos |
| `clustertendencia` (ClusterTendencia) | Sinais e tendências | Sinais agrupados geram tendência |
| `maparelacoes` (MapaRelacoes) | Sinais e tendências | Mapa de relações entre tendências |
| `citacao` (Citacao) | Pessoas e imagens | Trecho de entrevista |
| `imagem` (Imagem) | Pessoas e imagens | Imagem com legenda de sistema |
| `pessoa` (Pessoa) | Pessoas e imagens | Pessoas com foto recortada |

---

## Layout: CapaDividida (`capadividida`)

Grupo: Abertura e destaque · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/capadividida.html

Entrada de recorte (subseção dentro de um capítulo): metade esquerda em verde cheio com o título, metade direita branca com um diagrama de linhas (círculos que se cruzam, nós com as letras STEEP, losangos amarelos nas interseções que importam) ou uma imagem.

**Quando usar.** Para abrir um recorte, uma pergunta, um agrupamento de tendências. Verde cheio = recorte, sempre.

**Metade direita, três opções.** (1) Diagrama de interseção, como no exemplo: até 3 círculos, até 5 nós. (2) Imagem P&B sangrando até a borda. (3) Um número grande em `tinta`. Nunca texto corrido.

**No Google Slides**
- Retângulo `verde` #8AB418 de 360 × 405 pt colado à esquerda.
- Círculos: elipses sem preenchimento, borda peso 1 `tinta`, maiores que o slide; o que passa da borda é cortado na apresentação. Para cortar no meio do slide (não invadir o verde), coloque o retângulo verde por cima (Organizar → Trazer para frente).
- Nós: elipse 22,5 pt branca com borda peso 1 + letra JetBrains Mono SemiBold 9 pt. Losangos: quadrado `sinal` 6,75 pt girado 45°.

### HTML de exemplo

```html
<!-- slide: CapaDividida -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="capadividida" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="a" style="left:0;top:0;width:960px;height:1080px;background:var(--verde)"></div>
<div class="a" style="left:960px;top:0;width:960px;height:1080px;overflow:hidden">
 <div style="position:absolute;left:-960px;top:0;width:1920px;height:1080px"><div class="a" style="left:760px;top:120px;width:840px;height:840px;border:3px solid var(--tinta);border-radius:50%"></div><div class="a" style="left:1140px;top:120px;width:840px;height:840px;border:3px solid var(--tinta);border-radius:50%"></div><div class="a" style="left:1170px;top:360px;width:400px;height:400px;border:3px solid var(--tinta);border-radius:50%"></div><div class="a" style="left:1361px;top:543px;width:18px;height:18px;background:var(--sinal);transform:rotate(45deg)"></div><div class="a" style="left:1361px;top:759px;width:18px;height:18px;background:var(--sinal);transform:rotate(45deg)"></div><div class="a" style="left:1340px;top:200px;width:60px;height:60px;border:3px solid var(--tinta);border-radius:50%;background:var(--papel);display:flex;align-items:center;justify-content:center"><span class="dado" style="font-weight:600">S</span></div><div class="a" style="left:1660px;top:440px;width:60px;height:60px;border:3px solid var(--tinta);border-radius:50%;background:var(--papel);display:flex;align-items:center;justify-content:center"><span class="dado" style="font-weight:600">T</span></div><div class="a" style="left:1120px;top:870px;width:60px;height:60px;border:3px solid var(--tinta);border-radius:50%;background:var(--papel);display:flex;align-items:center;justify-content:center"><span class="dado" style="font-weight:600">P</span></div><div class="a" style="left:1340px;top:820px;width:60px;height:60px;border:3px solid var(--tinta);border-radius:50%;background:var(--papel);display:flex;align-items:center;justify-content:center"><span class="dado" style="font-weight:600">E</span></div></div>
</div>
<div class="a lab" style="left:96px;top:96px;color:var(--on-sinal)">Recorte 02.3</div>
<div class="a" style="left:96px;top:160px;width:780px;font-size:112px;line-height:.95;font-weight:700;letter-spacing:-.035em;color:var(--on-sinal)">Quando sinais viram padrão</div>
<div class="a corpo-g" style="left:96px;top:760px;width:720px;color:var(--on-sinal)">Uma linha que diz o que este recorte mostra.</div>
<div class="a meta" style="left:96px;top:960px;color:var(--on-sinal)">Cap.02 — Sinais · 19 / 48</div>
<div class="selo" style="right:96px;bottom:40px"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></div>
</div>
```

---

## Layout: CapituloBloco (`capitulobloco`)

Grupo: Abertura e destaque · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/capitulobloco.html

Entrada de capítulo em bloco amarelo cheio: manchete gigante "02.SINAIS" e os subtemas do capítulo em quatro cartões pretos chanfrados.

**Lógica de cor.** Amarelo cheio = capítulo (entrada e saída, ver Transicao). Verde cheio = recorte dentro do capítulo (ver CapaDividida). Preto cheio = dado em destaque (ver NumeroEscala). Não troque: o público aprende a ler a cor como "onde estou".

**Regras.** Manchete em `manchete` (CAIXA ALTA, número + ponto + palavra, sem espaço). 2 a 4 cartões; número do subtema em `sinal` sobre preto. Logos dentro do selo branco (as cores do logo ANBIMA somem no amarelo).

**No Google Slides**
- Fundo: Slide → Mudar plano de fundo → cor `sinal` #F6B400.
- Manchete: Space Grotesk Bold 90 pt, CAIXA ALTA, espaçamento entre linhas 0,86. O Slides não tem controle de espaçamento entre letras: a fonte em Bold já fecha bem; se precisar, use 84 pt.
- Cartões: *Snip Single Corner Rectangle* 155 × 135 pt `bloco`, sem borda. Distribuir horizontalmente.
- Selo: retângulo branco com borda peso 1 `tinta` + os dois PNGs dentro (ANBIMA 16,5 pt de altura, ECHOS 9 pt). Guarde o selo agrupado no mestre.

### HTML de exemplo

```html
<!-- slide: CapituloBloco -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="capitulobloco" data-theme="papel" style="position:absolute;inset:0;background:var(--sinal)">
<div class="a lab" style="left:96px;top:56px;color:var(--on-sinal)">Capítulo 02 / 05</div>
<div class="a man" style="left:84px;top:110px;color:var(--on-sinal)">02.Sinais</div>
<div class="a corpo-g" style="left:96px;top:400px;width:1100px;color:var(--on-sinal)">Uma frase que diz o que este capítulo entrega.</div>
<div class="a snip" style="left:96px;top:560px;width:414px;height:360px;background:var(--bloco);color:var(--on-bloco);padding:32px;display:flex;flex-direction:column;justify-content:space-between"><div style="font-size:80px;font-weight:700;letter-spacing:-.04em;line-height:1;color:var(--sinal)">02.1</div><div><div style="font-size:40px;font-weight:600;line-height:1.05">Varredura STEEP</div><div class="corpo" style="margin-top:12px;color:var(--on-bloco);opacity:1">O que olhamos e como.</div></div></div><div class="a snip" style="left:534px;top:560px;width:414px;height:360px;background:var(--bloco);color:var(--on-bloco);padding:32px;display:flex;flex-direction:column;justify-content:space-between"><div style="font-size:80px;font-weight:700;letter-spacing:-.04em;line-height:1;color:var(--sinal)">02.2</div><div><div style="font-size:40px;font-weight:600;line-height:1.05">Sinais fracos</div><div class="corpo" style="margin-top:12px;color:var(--on-bloco);opacity:1">O que ainda é ruído e já é pista.</div></div></div><div class="a snip" style="left:972px;top:560px;width:414px;height:360px;background:var(--bloco);color:var(--on-bloco);padding:32px;display:flex;flex-direction:column;justify-content:space-between"><div style="font-size:80px;font-weight:700;letter-spacing:-.04em;line-height:1;color:var(--sinal)">02.3</div><div><div style="font-size:40px;font-weight:600;line-height:1.05">Agrupamentos</div><div class="corpo" style="margin-top:12px;color:var(--on-bloco);opacity:1">Onde os sinais se encontram.</div></div></div><div class="a snip" style="left:1410px;top:560px;width:414px;height:360px;background:var(--bloco);color:var(--on-bloco);padding:32px;display:flex;flex-direction:column;justify-content:space-between"><div style="font-size:80px;font-weight:700;letter-spacing:-.04em;line-height:1;color:var(--sinal)">02.4</div><div><div style="font-size:40px;font-weight:600;line-height:1.05">Leitura</div><div class="corpo" style="margin-top:12px;color:var(--on-bloco);opacity:1">O que muda para a ANBIMA.</div></div></div>
<div class="a meta" style="left:96px;top:960px;color:var(--on-sinal)">Cap.02 — Sinais · 11 / 48</div>
<div class="selo" style="right:96px;bottom:40px"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></div>
</div>
```

---

## Layout: ColunasBloco (`colunasbloco`)

Grupo: Abertura e destaque · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/colunasbloco.html

Série de 3 a 6 valores em colunas cheias que sangram pela base do slide: trilho claro até o topo (100%), preenchimento sólido até o valor, número grande dentro do preenchimento e rótulo no pé.

**Lógica de cor.** Série em `verde` com trilho `verde-claro`. A coluna que é a leitura em `sinal` com trilho `amarelo-claro`. Uma só.

**Regras.** Escala 0–100 (porcentagens) ou normalizada ao maior valor, dito no texto de contexto. Número em Space Grotesk Regular. Sem eixo, sem grade.

**No Google Slides**
- Para cada coluna, dois retângulos de 124 pt de largura: trilho com 255 pt de altura colado à base, preenchimento com altura = valor × 255 pt, alinhado pela base.
- Número: Space Grotesk Regular 42 pt; rótulo 15 pt Medium.

### HTML de exemplo

```html
<!-- slide: ColunasBloco -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="colunasbloco" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="a titulo" style="left:96px;top:96px;width:1100px">Título que diz o que a série mostra</div>
<div class="a corpo t2" style="left:96px;top:300px;width:1100px">Linha de contexto. A coluna amarela é a leitura; as verdes dão a série.</div>
<div class="a meta" style="right:96px;top:120px;text-align:right">Fonte: [fonte] · dados de exemplo</div>
<div class="a" style="left:96px;top:400px;width:330px;height:680px;background:var(--amarelo-claro)"></div><div class="a" style="left:96px;top:467px;width:330px;height:613px;background:var(--sinal);padding:24px 28px"><div style="font-size:112px;font-weight:400;letter-spacing:-.04em;line-height:1">90%</div></div><div class="a" style="left:124px;top:1010px;font-size:40px;font-weight:500">Mês 1</div><div class="a" style="left:450px;top:400px;width:330px;height:680px;background:var(--verde-claro)"></div><div class="a" style="left:450px;top:672px;width:330px;height:408px;background:var(--verde);padding:24px 28px"><div style="font-size:112px;font-weight:400;letter-spacing:-.04em;line-height:1">60%</div></div><div class="a" style="left:478px;top:1010px;font-size:40px;font-weight:500">Mês 2</div><div class="a" style="left:804px;top:400px;width:330px;height:680px;background:var(--verde-claro)"></div><div class="a" style="left:804px;top:740px;width:330px;height:340px;background:var(--verde);padding:24px 28px"><div style="font-size:112px;font-weight:400;letter-spacing:-.04em;line-height:1">50%</div></div><div class="a" style="left:832px;top:1010px;font-size:40px;font-weight:500">Mês 3</div><div class="a" style="left:1158px;top:400px;width:330px;height:680px;background:var(--verde-claro)"></div><div class="a" style="left:1158px;top:699px;width:330px;height:381px;background:var(--verde);padding:24px 28px"><div style="font-size:112px;font-weight:400;letter-spacing:-.04em;line-height:1">56%</div></div><div class="a" style="left:1186px;top:1010px;font-size:40px;font-weight:500">Mês 4</div><div class="a" style="left:1512px;top:400px;width:330px;height:680px;background:var(--verde-claro)"></div><div class="a" style="left:1512px;top:604px;width:330px;height:476px;background:var(--verde);padding:24px 28px"><div style="font-size:112px;font-weight:400;letter-spacing:-.04em;line-height:1">70%</div></div><div class="a" style="left:1540px;top:1010px;font-size:40px;font-weight:500">Mês 5</div>
</div>
```

---

## Layout: Jornada (`jornada`)

Grupo: Abertura e destaque · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/jornada.html

Fluxo em raias: colunas = atores (instituição, fornecedor, regulador…), faixas horizontais cheias = etapas. Serve para jornadas de incidente, cadeias de resposta, como um cenário se desdobra.

**Lógica de cor (com legenda no slide).** Faixa amarela = evento (o que dispara). Faixa verde = ação (o que cada ator faz, com setas →). Bloco preto = desfecho. Linhas das raias e a seta de retorno em `tinta`.

**Regras.** 2 a 4 atores; 1 evento; até 4 ações; 1 desfecho. Texto curto: verbos na faixa verde.

**No Google Slides**
- Raias: linhas verticais peso 1 `tinta`, 285 pt de altura; nome do ator em Space Grotesk Medium 13,5 pt no topo.
- Faixas: retângulos que atravessam as raias (enviar para trás das linhas).
- Retorno: *Conector em cotovelo* com ponta de seta, preso aos pontos das formas.

### HTML de exemplo

```html
<!-- slide: Jornada -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="jornada" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="a lab t2" style="left:96px;top:72px">Jornada · exemplo</div>
<div class="a" style="left:240px;top:180px;width:3px;height:760px;background:var(--tinta)"></div><div class="a" style="left:260px;top:190px;font-size:36px;font-weight:500">[Ator 1]</div><div class="a" style="left:720px;top:180px;width:3px;height:760px;background:var(--tinta)"></div><div class="a" style="left:740px;top:190px;font-size:36px;font-weight:500">[Ator 2]</div><div class="a" style="left:1200px;top:180px;width:3px;height:760px;background:var(--tinta)"></div><div class="a" style="left:1220px;top:190px;font-size:36px;font-weight:500">[Ator 3]</div><div class="a" style="left:1680px;top:180px;width:3px;height:760px;background:var(--tinta)"></div><div class="a" style="left:240px;top:400px;width:1440px;height:260px;background:var(--sinal)"></div><div class="a lab" style="left:260px;top:420px">Evento #</div><div class="a corpo" style="left:260px;top:570px;width:420px">Evento que dispara a jornada</div><div class="a corpo" style="left:740px;top:570px;width:420px">O que acontece aqui</div><div class="a corpo" style="left:1220px;top:570px;width:420px">O que acontece aqui</div><div class="a" style="left:240px;top:660px;width:1440px;height:100px;background:var(--verde)"></div><div class="a" style="left:260px;top:688px;font-size:36px;font-weight:500">Detecta</div><div class="a" style="left:640px;top:690px;font-size:44px">→</div><div class="a" style="left:740px;top:688px;font-size:36px;font-weight:500">Contém</div><div class="a" style="left:1120px;top:690px;font-size:44px">→</div><div class="a" style="left:1220px;top:688px;font-size:36px;font-weight:500">Comunica</div><div class="a" style="left:240px;top:760px;width:480px;height:100px;background:var(--bloco);color:var(--on-bloco)"><div style="padding:28px 20px;font-size:36px;font-weight:500">Recupera</div></div><svg class="a" style="left:0;top:0" width="1920" height="1080"><path d="M1440 710 H1720 V810 H740" fill="none" stroke="var(--tinta)" stroke-width="3"/><path d="M764 796 L738 810 L764 824" fill="none" stroke="var(--tinta)" stroke-width="3"/></svg><div class="a" style="left:240px;top:980px;display:flex;gap:40px"><span style="display:flex;gap:12px;align-items:center"><span style="width:28px;height:28px;background:var(--sinal)"></span><span class="meta">Evento</span></span><span style="display:flex;gap:12px;align-items:center"><span style="width:28px;height:28px;background:var(--verde)"></span><span class="meta">Ação</span></span><span style="display:flex;gap:12px;align-items:center"><span style="width:28px;height:28px;background:var(--bloco)"></span><span class="meta">Desfecho</span></span></div>
</div>
```

---

## Layout: NumeroEscala (`numeroescala`)

Grupo: Abertura e destaque · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/numeroescala.html

Um dado em destaque, gigante, sobre fundo preto, com uma régua 0–100 na margem esquerda e uma linha tracejada amarela na altura do valor.

**Lógica de cor.** Preto cheio = dado em destaque (o terceiro tipo de slide em bloco, ao lado do amarelo de capítulo e do verde de recorte). A linha amarela marca o valor na régua; é o único amarelo.

**Regras.** Um por capítulo no máximo: é o "momento uau". Número em Space Grotesk Regular. Dado de apoio com fio-guia em mono, à direita.

**No Google Slides**
- Fundo `papel` do tema escuro #0E0F11 (use o layout Capítulo).
- Régua: 11 caixas de texto JetBrains Mono 9 pt, `tinta-2`, distribuídas na vertical.
- Linha: peso 2, traço tracejado, `sinal`, na altura do valor (valor × altura da régua).
- Número: Space Grotesk Regular 195 pt; "%" a 68 pt.

### HTML de exemplo

```html
<!-- slide: NumeroEscala -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="numeroescala" data-theme="terminal" style="position:absolute;inset:0;background:var(--papel)">
<div class="a dado t2" style="left:96px;top:940px">0</div><div class="a dado t2" style="left:96px;top:856px">10</div><div class="a dado t2" style="left:96px;top:772px">20</div><div class="a dado t2" style="left:96px;top:688px">30</div><div class="a dado t2" style="left:96px;top:604px">40</div><div class="a dado t2" style="left:96px;top:520px">50</div><div class="a dado t2" style="left:96px;top:436px">60</div><div class="a dado t2" style="left:96px;top:352px">70</div><div class="a dado t2" style="left:96px;top:268px">80</div><div class="a dado t2" style="left:96px;top:184px">90</div><div class="a dado t2" style="left:96px;top:100px">100</div>
<div class="a" style="left:96px;top:274px;width:1728px;border-top:5px dashed var(--sinal)"></div>
<div class="a" style="left:300px;top:260px;font-size:520px;line-height:.85;font-weight:400;letter-spacing:-.06em">81<span style="font-size:180px;letter-spacing:0">%</span></div>
<div class="a subt" style="left:310px;top:780px;width:1100px">Frase que diz o que o número significa, em uma linha.</div>
<div class="a" style="left:1360px;top:640px;width:120px;height:3px;background:var(--tinta)"></div>
<div class="a lab" style="left:1500px;top:620px;width:320px">[Dado de apoio em até três linhas]</div>
<div class="a meta" style="left:310px;top:960px">Fonte: [fonte] · n = [amostra] · [ano]</div>
</div>
```

---

## Layout: NumerosEscada (`numerosescada`)

Grupo: Abertura e destaque · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/numerosescada.html

Ranking de até três números em blocos que descem em escada, cada um com o canto inferior esquerdo recortado; fios verticais marcam as colunas e o título ocupa o vazio abaixo do primeiro bloco.

**Lógica de cor (ordinal).** Em toda série de blocos coloridos, a ordem é sempre preto → verde → amarelo = 1º → 2º → 3º. O mesmo vale para NumerosFaixas. Não use essa sequência fora de rankings.

**Regras.** Número em Space Grotesk Regular (não Bold): o tamanho já faz o peso. Unidade "(%)" pequena em mono, no alto. A altura do bloco não precisa ser proporcional ao valor: é a posição que desce.

**No Google Slides**
- Blocos: forma *Snip Single Corner Rectangle* girada 270° (o corte vai para baixo à esquerda) 216 × 174 pt; cores `bloco`, `verde`, `sinal`.
- Fios: linhas verticais peso 1 `linha` de cima a baixo do slide.
- Número: Space Grotesk Regular 90 pt.

### HTML de exemplo

```html
<!-- slide: NumerosEscada -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="numerosescada" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="vl" style="left:96px;background:var(--linha)"></div><div class="vl" style="left:672px;background:var(--linha)"></div><div class="vl" style="left:1248px;background:var(--linha)"></div><div class="vl" style="left:1824px;background:var(--linha)"></div><div class="bk" style="left:96px;top:96px;width:576px;height:464px;background:var(--bloco);color:var(--on-bloco);padding:56px 64px"><div style="font-size:240px;line-height:.85;font-weight:400;letter-spacing:-.05em">50<span class="dado" style="vertical-align:top;font-size:32px;margin-left:12px;letter-spacing:0">(%)</span></div><div style="display:grid;grid-template-columns:160px 1fr;margin-top:40px"><span class="meta" style="color:var(--on-bloco)">Posição 01 /</span><span class="meta" style="color:var(--on-bloco)">[categoria] · [recorte]</span></div></div><div class="bk" style="left:672px;top:300px;width:576px;height:460px;background:var(--verde);color:var(--on-sinal);padding:56px 64px"><div style="font-size:240px;line-height:.85;font-weight:400;letter-spacing:-.05em">26<span class="dado" style="vertical-align:top;font-size:32px;margin-left:12px;letter-spacing:0">(%)</span></div><div style="display:grid;grid-template-columns:160px 1fr;margin-top:40px"><span class="meta" style="color:var(--on-sinal)">Posição 02 /</span><span class="meta" style="color:var(--on-sinal)">[categoria] · [recorte]</span></div></div><div class="bk" style="left:1248px;top:480px;width:576px;height:420px;background:var(--sinal);color:var(--on-sinal);padding:56px 64px"><div style="font-size:240px;line-height:.85;font-weight:400;letter-spacing:-.05em">24<span class="dado" style="vertical-align:top;font-size:32px;margin-left:12px;letter-spacing:0">(%)</span></div><div style="display:grid;grid-template-columns:160px 1fr;margin-top:40px"><span class="meta" style="color:var(--on-sinal)">Posição 03 /</span><span class="meta" style="color:var(--on-sinal)">[categoria] · [recorte]</span></div></div>
<div class="a" style="left:160px;top:700px;width:460px;font-size:64px;line-height:1.02;font-weight:500;letter-spacing:-.02em">Título da leitura em até três linhas</div>
<div class="a meta" style="left:736px;top:900px;width:420px">Fonte: [fonte] · dados de exemplo · [data]</div>
<div class="a meta" style="right:120px;top:40px">ANBIMA × ECHOS · 23 / 48</div>
</div>
```

---

## Layout: NumerosFaixas (`numerosfaixas`)

Grupo: Abertura e destaque · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/numerosfaixas.html

Três números em faixas que ocupam a largura toda do slide (preto, branco, verde), com um degrau chanfrado na borda direita entre as faixas e os números escalonados para a direita.

**Lógica de cor.** Mesma ordem ordinal de NumerosEscada: preto → (branco) → verde, de cima para baixo, do mais importante ao complementar. O amarelo fica de fora para poder marcar, se precisar, um único destaque (uma etiqueta `sinal`).

**Regras.** Número com "+" ou unidade em tamanho menor, Light. Rótulo em `corpo-g`, até três linhas. Etiqueta de contexto com contorno e cantos recortados em diagonal.

**No Google Slides**
- Faixas: retângulos 720 × 135 pt. Para o degrau, use *Snip Single Corner Rectangle* girada 90° (corte no canto inferior direito) nas duas primeiras faixas, uma sobre a outra.
- Etiqueta: *Snip Diagonal Corner* com borda peso 1 e texto JetBrains Mono 9 pt.
- Número: Space Grotesk Regular 105 pt.

### HTML de exemplo

```html
<!-- slide: NumerosFaixas -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="numerosfaixas" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="a" style="left:0;top:0px;width:1920px;height:424px;background:var(--bloco);color:var(--on-bloco);clip-path:polygon(0 0,100% 0,100% calc(100% - 64px),calc(100% - 64px) 100%,0 100%);z-index:3"></div><div class="a" style="left:160px;top:40px;z-index:5;color:var(--on-bloco);font-size:280px;line-height:.9;font-weight:400;letter-spacing:-.05em">06<span style="font-size:80px;vertical-align:top;font-weight:300">+</span></div><div class="a corpo-g" style="left:700px;top:110px;width:420px;z-index:5;color:var(--on-bloco)">Rótulo do número em até três linhas curtas.</div><div class="a snip-d" style="left:1380px;top:130px;z-index:5;background:var(--on-bloco);padding:3px"><div class="snip-d" style="background:var(--bloco);padding:14px 32px"><span class="dado" style="color:var(--on-bloco)">desde 2024</span></div></div><div class="a" style="left:0;top:360px;width:1920px;height:424px;background:var(--papel);color:var(--tinta);clip-path:polygon(0 0,100% 0,100% calc(100% - 64px),calc(100% - 64px) 100%,0 100%);z-index:2"></div><div class="a" style="left:280px;top:400px;z-index:5;color:var(--tinta);font-size:280px;line-height:.9;font-weight:400;letter-spacing:-.05em">48<span style="font-size:80px;vertical-align:top;font-weight:300">+</span></div><div class="a corpo-g" style="left:820px;top:470px;width:420px;z-index:5;color:var(--tinta)">Rótulo do número em até três linhas curtas.</div><div class="a snip-d" style="left:1420px;top:490px;z-index:5;background:var(--tinta);padding:3px"><div class="snip-d" style="background:var(--papel);padding:14px 32px"><span class="dado" style="color:var(--tinta)">[contexto]</span></div></div><div class="a" style="left:0;top:720px;width:1920px;height:360px;background:var(--verde);color:var(--on-sinal);;z-index:1"></div><div class="a" style="left:400px;top:760px;z-index:5;color:var(--on-sinal);font-size:280px;line-height:.9;font-weight:400;letter-spacing:-.05em">73<span style="font-size:80px;vertical-align:top;font-weight:300">+</span></div><div class="a corpo-g" style="left:940px;top:830px;width:420px;z-index:5;color:var(--on-sinal)">Rótulo do número em até três linhas curtas.</div><div class="a snip-d" style="left:1460px;top:850px;z-index:5;background:var(--on-sinal);padding:3px"><div class="snip-d" style="background:var(--verde);padding:14px 32px"><span class="dado" style="color:var(--on-sinal)">[contexto]</span></div></div>
<div class="selo" style="right:96px;bottom:40px;z-index:6;padding:12px 18px"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA" style="height:36px"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS" style="height:20px"></div>
</div>
```

---

## Layout: Transicao (`transicao`)

Grupo: Abertura e destaque · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/transicao.html

Fecho de capítulo: fundo amarelo, "A SEGUIR" e a manchete do próximo capítulo, com uma seta preta grossa atravessando o slide.

**Regras.** Só entre capítulos (amarelo = capítulo). Um por capítulo, no máximo. A seta sempre aponta para a direita.

**No Google Slides**
- Seta: três retângulos `bloco`: haste 472 × 36 pt; duas pernas 36 × 120 pt giradas +45° e −45°, encostadas na ponta. Agrupe. (A forma "Seta para a direita" do Slides tem proporções diferentes; prefira os retângulos.)
- Manchete como em CapituloBloco.

### HTML de exemplo

```html
<!-- slide: Transicao -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="transicao" data-theme="papel" style="position:absolute;inset:0;background:var(--sinal)">
<div class="a lab" style="left:96px;top:56px;color:var(--on-sinal)">A seguir</div>
<div class="a man" style="left:84px;top:110px;color:var(--on-sinal)">03.Leituras</div>
<div class="a" style="left:96px;top:688px;width:1260px;height:96px;background:var(--bloco)"></div>
<div class="a" style="left:1239px;top:463px;width:96px;height:320px;background:var(--bloco);transform:rotate(-45deg)"></div>
<div class="a" style="left:1239px;top:689px;width:96px;height:320px;background:var(--bloco);transform:rotate(45deg)"></div>
<div class="a meta" style="left:96px;top:960px;color:var(--on-sinal)">Fim do cap.02 · 20 / 48</div>
<div class="selo" style="right:96px;bottom:40px"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></div>
</div>
```

---

## Layout: Capa (`capa`)

Grupo: Estrutura · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/capa.html

Capa do deck: painel preto chanfrado no alto (lugar da imagem) cortado pelo cruzamento amarelo × verde, título display embaixo, logos ANBIMA e ECHOS lado a lado à direita.

**Grade.** Painel: x 96 → 1824, y 96 → 616 (`bloco`, chanfro `r-chanfro` no canto superior direito). Cruzamento no terço direito do painel. Título `display` em y 680, duas linhas. Logos com 96 px de altura (36 pt no Slides), separados por um fio `linha`, alinhados à margem direita.

**Logos.** Os dois sempre juntos e com o mesmo peso visual (ECHOS com ≈ 55% da altura do ANBIMA), ANBIMA primeiro. Sobre fundo branco; nunca dentro do painel preto.

**No Google Slides**
1. Fundo do slide: `papel` (branco #FFFFFF).
2. Inserir → Forma → *Snip Single Corner Rectangle* (retângulo de canto recortado). Preencha `bloco`, sem borda. Puxe o losango amarelo até o corte medir ≈ 15 pt.
3. Para pôr a imagem: insira a foto, Recortar → seta da máscara → mesma forma de canto recortado. Ou receba de Claude o PNG já recortado e tratado.
4. Por cima do painel: o PNG `grade-pontos-papel` (opcional), o cruzamento (ver Sistema) e as etiquetas `sinal` + `verde`.
5. Título: Space Grotesk Bold 54 pt, espaçamento entre linhas 0,9.
6. Logos: inserir os PNGs (ANBIMA 36 pt de altura, ECHOS 19,5 pt), centralizados verticalmente; fio vertical peso 1 `linha` entre eles.

**Não:** imagem fora do painel, mais de duas etiquetas, logos dentro do preto.

### HTML de exemplo

```html
<!-- slide: Capa -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="capa" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="a meta" style="left:96px;top:40px">Dossiê prospectivo · Nº 01</div>
<div class="a meta" style="right:96px;top:40px">Relatório final · dez 2026</div>
<div class="a snip dots-b" style="left:96px;top:96px;width:1728px;height:520px;background-color:var(--bloco)"></div>
<div class="cruz" style="left:1344px;top:96px;width:440px;height:520px;--t:72px"><i class="v"></i><i class="y"></i></div>
<div class="a meta" style="left:144px;top:144px;color:var(--on-bloco)">IMG-00 · imagem de capa · recorte 1728×520 · P&amp;B</div>
<div class="a" style="left:144px;top:520px"><span class="tag sin">Relatório final</span> <span class="tag ver">Frente de futuros</span></div>
<div class="a display" style="left:96px;top:680px">Futuros da<br>Cibersegurança</div>
<div class="a" style="right:96px;top:700px;display:flex;align-items:center;gap:40px">
  <img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA" style="height:96px;display:block">
  <div style="width:3px;height:96px;background:var(--linha)"></div>
  <img src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS" style="height:52px;display:block">
</div>
<div class="a meta" style="right:96px;bottom:96px;text-align:right">Frente de futuros da cibersegurança<br>São Paulo · dez 2026</div>
</div>
```

---

## Layout: Capitulo (`capitulo`)

Grupo: Estrutura · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/capitulo.html

Abre cada capítulo no tema Terminal: número gigante em `sinal`, nome em `display`, índice num painel chanfrado e barra de progresso em segmentos.

**Regras.** Sempre fundo escuro (é o "respiro escuro" que ritma o deck). Um só elemento amarelo grande (o número); o rótulo e o segmento ativo repetem o amarelo em pequeno. Índice com no máximo 5 linhas.

**No Google Slides**
- Crie um layout "Capítulo" no mestre (Slide → Editar tema) com fundo #0E0F11 para não repintar slide a slide.
- Número: Space Grotesk Bold 135 pt, cor `sinal`, espaçamento 0,85. Caixa de texto sem margem interna (Opções de formatação → Ajuste de texto → recuo 0).
- Índice: retângulo de canto recortado `painel` #17181B + caixa de texto JetBrains Mono 9 pt; divisórias = linhas peso 1 cor `linha`.
- Progresso: 5 retângulos 39 × 4,5 pt; capítulos já vistos em `verde`, o atual em `sinal`, os próximos em `linha`.
- Circuito: linha em L peso 1 + elipse com borda `sinal`.
- Cruzamento amarelo × verde pequeno no canto inferior direito (ver Sistema).
- Logos no cabeçalho: no fundo escuro, o logo ANBIMA vai sobre um retângulo branco (o cinza do logo some no preto).

### HTML de exemplo

```html
<!-- slide: Capitulo -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="capitulo" data-theme="terminal" style="position:absolute;inset:0;background:var(--papel)">
<div class="hdr"><span class="meta">Dossiê prospectivo</span><span class="meta">Futuros da cibersegurança · dez 2026</span><span class="logos"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></span></div><div class="ftr"><span class="meta">Cap.02 — Sinais</span><span class="slash">//// // ///</span><span class="meta">12 / 48</span></div>
<div class="a lab" style="left:96px;top:200px;color:var(--sinal)">Capítulo 02 / 05</div>
<div class="a mega" style="left:80px;top:270px;color:var(--sinal)">02</div>
<div class="a display" style="left:96px;top:700px">Sinais</div>
<div class="a corpo-g t2" style="left:96px;top:860px;width:900px">Varredura STEEP e os sinais fracos que reorganizam o risco.</div>
<div class="a snip" style="left:1248px;top:200px;width:576px;height:520px;background:var(--painel);padding:40px">
  <div class="meta" style="margin-bottom:24px">Índice do capítulo</div>
  <div class="dado" style="padding:20px 0;border-top:3px solid var(--linha)">02.1&nbsp;&nbsp;Varredura STEEP</div>
  <div class="dado" style="padding:20px 0;border-top:3px solid var(--linha)">02.2&nbsp;&nbsp;Sinais fracos</div>
  <div class="dado" style="padding:20px 0;border-top:3px solid var(--linha)">02.3&nbsp;&nbsp;Agrupamentos</div>
  <div class="dado" style="padding:20px 0;border-top:3px solid var(--linha);border-bottom:3px solid var(--linha)">02.4&nbsp;&nbsp;Leitura</div>
</div>
<div class="a" style="left:1296px;top:720px;width:3px;height:140px;background:var(--tinta)"></div>
<div class="a" style="left:1296px;top:857px;width:200px;height:3px;background:var(--tinta)"></div>
<div class="no" style="left:1492px;top:846px;border-color:var(--sinal)"></div>
<div class="a" style="left:1248px;top:960px;width:104px;height:12px;background:var(--verde)"></div><div class="a" style="left:1364px;top:960px;width:104px;height:12px;background:var(--sinal)"></div><div class="a" style="left:1480px;top:960px;width:104px;height:12px;background:var(--linha)"></div><div class="a" style="left:1596px;top:960px;width:104px;height:12px;background:var(--linha)"></div><div class="a" style="left:1712px;top:960px;width:104px;height:12px;background:var(--linha)"></div>
<div class="cruz" style="left:1600px;top:760px;width:224px;height:160px;--t:28px"><i class="v"></i><i class="y"></i></div>
</div>
```

---

## Layout: Grade (`grade`)

Grupo: Estrutura · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/grade.html

Grade de 12 colunas no canvas 1920 × 1080: margem 96, coluna 122, gutter 24. Todo layout encaixa aqui.

**No Google Slides**
- Exibir → Guias → Editar guias: verticais em 0,5 pol e 9,5 pol; horizontais em 0,5 pol e 5,125 pol. Adicione verticais nas colunas 5/6 e 6/7 (≈ 3,68 e 5,06 pol), que são as divisões mais usadas (texto à esquerda, conteúdo à direita).
- Coloque as guias no mestre para valerem em todos os slides.

### HTML de exemplo

```html
<!-- slide: Grade -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="grade" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="a" style="left:96px;top:96px;width:122px;height:888px;background:var(--sinal);opacity:.18"></div><div class="a dado t2" style="left:104px;top:104px">01</div><div class="a" style="left:242px;top:96px;width:122px;height:888px;background:var(--sinal);opacity:.18"></div><div class="a dado t2" style="left:250px;top:104px">02</div><div class="a" style="left:388px;top:96px;width:122px;height:888px;background:var(--sinal);opacity:.18"></div><div class="a dado t2" style="left:396px;top:104px">03</div><div class="a" style="left:534px;top:96px;width:122px;height:888px;background:var(--sinal);opacity:.18"></div><div class="a dado t2" style="left:542px;top:104px">04</div><div class="a" style="left:680px;top:96px;width:122px;height:888px;background:var(--sinal);opacity:.18"></div><div class="a dado t2" style="left:688px;top:104px">05</div><div class="a" style="left:826px;top:96px;width:122px;height:888px;background:var(--sinal);opacity:.18"></div><div class="a dado t2" style="left:834px;top:104px">06</div><div class="a" style="left:972px;top:96px;width:122px;height:888px;background:var(--sinal);opacity:.18"></div><div class="a dado t2" style="left:980px;top:104px">07</div><div class="a" style="left:1118px;top:96px;width:122px;height:888px;background:var(--sinal);opacity:.18"></div><div class="a dado t2" style="left:1126px;top:104px">08</div><div class="a" style="left:1264px;top:96px;width:122px;height:888px;background:var(--sinal);opacity:.18"></div><div class="a dado t2" style="left:1272px;top:104px">09</div><div class="a" style="left:1410px;top:96px;width:122px;height:888px;background:var(--sinal);opacity:.18"></div><div class="a dado t2" style="left:1418px;top:104px">10</div><div class="a" style="left:1556px;top:96px;width:122px;height:888px;background:var(--sinal);opacity:.18"></div><div class="a dado t2" style="left:1564px;top:104px">11</div><div class="a" style="left:1702px;top:96px;width:122px;height:888px;background:var(--sinal);opacity:.18"></div><div class="a dado t2" style="left:1710px;top:104px">12</div>
<div class="a" style="left:96px;top:96px;width:1728px;height:888px;border:3px solid var(--tinta)"></div>
<div class="a" style="left:0;top:88px;width:1920px;height:3px;background:var(--alerta);opacity:.6"></div>
<div class="a meta" style="left:104px;top:1000px">Margem 96 · coluna 122 · gutter 24 · régua do cabeçalho y 88 · conteúdo a partir de y 128–200</div>
<div class="a meta" style="right:104px;top:1000px">Slides: margem 0,5 pol · 720 × 405 pt</div>
</div>
```

---

## Layout: Sistema (`sistema`)

Grupo: Estrutura · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/sistema.html

O "desenho de sistema" que dá a cara técnica ao deck: etiquetas, códigos, cruzes de registro, linha de circuito com nó, barras /// , progresso em segmentos, código de barras e as formas recortadas do Slides.

**Dosagem (o minimalismo).** No máximo 3 ornamentos por slide além do cabeçalho e do rodapé. Ornamento nunca carrega informação nova; ele enquadra. Se o slide já tem um gráfico ou mapa, só cabeçalho e rodapé.

**Cruzamento amarelo × verde.** A assinatura do sistema, tirada do logo ANBIMA: duas faixas, verde por baixo e amarelo por cima, cruzando em X. Aparece na capa, nas capas de capítulo e, como faixa verde|amarelo, no topo dos blocos de tendência. No Slides: dois retângulos longos girados +32° e −32° (Organizar → Girar → ou campo de rotação em Opções de formatação), verde enviado para trás, recortados por um retângulo da cor do fundo se precisar conter.

**Fundos claros.** `amarelo-claro` e `verde-claro` pintam cartões e áreas, sempre com contorno `tinta` (o fundo do slide é branco, então cartão branco sem contorno some).

**Etiquetas.** Contorno = categoria neutra. Sólida (`bloco`) = classificação (STEEP, códigos). `verde` = cluster. `sinal` = destaque, uma por slide. `alerta` = risco. Quando a cor da etiqueta codifica algo (horizonte, perfil), o slide traz a legenda. Texto sempre JetBrains Mono SemiBold CAIXA ALTA.

**Cabeçalho e rodapé (em todo slide de conteúdo).** Régua superior: DOSSIÊ PROSPECTIVO · FUTUROS DA CIBERSEGURANÇA · DEZ 2026 e, à direita, os logos ANBIMA e ECHOS (15 pt de altura) sobre linha `linha`. Rodapé: capítulo à esquerda, "//// // ///" ao centro, página à direita. Coloque os dois no layout-mestre do Slides para não repetir.

**No Google Slides**
- Formas recortadas: Inserir → Forma → Formas → linha das *Snip…* (canto recortado único, mesmo lado, diagonal). O losango amarelo ajusta o tamanho do corte.
- Código de barras e grade de pontos: PNGs transparentes no grupo Ornamentos dos assets (versão tinta para fundo claro, papel para fundo escuro).

### HTML de exemplo

```html
<!-- slide: Sistema -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="sistema" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="hdr"><span class="meta">Dossiê prospectivo</span><span class="meta">Futuros da cibersegurança · dez 2026</span><span class="logos"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></span></div><div class="ftr"><span class="meta">Sistema</span><span class="slash">//// // ///</span><span class="meta">00 / 48</span></div>
<div class="a" style="left:96px;top:180px">
  <div class="meta">Etiquetas</div>
  <div style="display:flex;gap:24px;margin-top:20px"><span class="tag">Neutra</span><span class="tag sol">STEEP · T</span><span class="tag sin">Destaque</span><span class="tag ver">Cluster</span><span class="tag ale">Risco</span><span class="tag sin">H1</span><span class="tag ver">H2</span><span class="tag">H3</span></div>
</div>
<div class="a" style="left:96px;top:340px">
  <div class="meta">Mundos</div>
  <div style="display:flex;gap:40px;margin-top:20px;align-items:center">
   <span style="display:flex;gap:12px;align-items:center"><span style="width:32px;height:32px;background:var(--mundo-ordem)"></span><span class="dado">Ordem e Progresso</span></span>
   <span style="display:flex;gap:12px;align-items:center"><span style="width:32px;height:32px;background:var(--mundo-brasilis)"></span><span class="dado">Terra Brasilis</span></span>
   <span style="display:flex;gap:12px;align-items:center"><span style="width:32px;height:32px;background:var(--mundo-estrangeira)"></span><span class="dado">Terra Estrangeira</span></span>
   <span style="display:flex;gap:12px;align-items:center"><span style="width:32px;height:32px;background:var(--mundo-fora)"></span><span class="dado">Fora de Ordem</span></span>
  </div>
</div>
<div class="a" style="left:96px;top:480px">
  <div class="meta">Códigos</div>
  <div class="dado" style="margin-top:20px;display:flex;gap:48px"><span>SNL-014</span><span>CLU-2</span><span>TND-03</span><span>CEN-1</span><span>ENT-07</span><span>IMG-12</span></div>
</div>
<div class="a" style="left:96px;top:620px;width:1728px">
  <div class="meta">Ornamentos de sistema</div>
  <div style="display:flex;gap:40px;margin-top:28px;align-items:center;position:relative;height:120px">
    <div class="cross" style="position:relative"></div>
    <div style="position:relative;width:240px;height:80px"><div style="position:absolute;left:0;top:0;width:3px;height:60px;background:var(--tinta)"></div><div style="position:absolute;left:0;top:57px;width:200px;height:3px;background:var(--tinta)"></div><div class="no" style="left:196px;top:46px"></div></div>
    <span class="slash" style="font-size:24px">//// // ///</span>
    <div style="display:flex;gap:12px"><div style="width:72px;height:12px;background:var(--linha)"></div><div style="width:72px;height:12px;background:var(--linha)"></div><div style="width:72px;height:12px;background:var(--sinal)"></div><div style="width:72px;height:12px;background:var(--linha)"></div><div style="width:72px;height:12px;background:var(--linha)"></div></div>
    <img src="https://gira.guru/lab/assets/anbima-ds/assets/codigo-barras-tinta.png" alt="" style="width:240px;height:40px">
    <div style="position:relative;width:160px;height:120px"><div class="cruz" style="left:0px;top:0px;width:160px;height:120px;--t:28px"><i class="v"></i><i class="y"></i></div></div>
    <div style="display:flex;gap:12px"><div style="width:80px;height:80px;background:var(--amarelo-claro);border:3px solid var(--tinta)"></div><div style="width:80px;height:80px;background:var(--verde-claro);border:3px solid var(--tinta)"></div></div>
  </div>
</div>
<div class="a" style="left:96px;top:820px;display:flex;gap:48px">
  <div><div class="snip" style="width:200px;height:110px;background:var(--bloco)"></div><div class="meta" style="margin-top:12px">Snip single corner</div></div>
  <div><div class="snip-d" style="width:200px;height:110px;background:var(--bloco)"></div><div class="meta" style="margin-top:12px">Snip diagonal corner</div></div>
  <div><div class="snip-p" style="width:200px;height:110px;border:3px solid var(--tinta)"></div><div class="meta" style="margin-top:12px">Corte pequeno + borda</div></div>
  <div><div class="bar-snip" style="width:200px;height:48px;background:var(--bloco);margin-top:31px"></div><div class="meta" style="margin-top:43px">Barra chanfrada</div></div>
</div>
</div>
```

---

## Layout: Texto (`texto`)

Grupo: Estrutura · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/texto.html

Slide de leitura: título-tese à esquerda (colunas 1–5), parágrafo e lista numerada à direita (colunas 7–12), coluna 6 vazia como respiro.

**Regras.** Título `titulo` em até 3 linhas; parágrafo `corpo-g` em até 4; lista com no máximo 3 itens numerados em `dado` cor `tinta-2`. Fonte sempre em `meta` no pé. Pelo menos 40% do slide vazio.

**No Google Slides**
- Caixa da esquerda: x 0,5 pol, largura 3,68 pol. Caixa da direita: x 5,06 pol, largura 4,44 pol (colunas 7–12).
- Lista: em vez de marcador, use números escritos em JetBrains Mono (marcadores do Slides puxam a fonte do texto).
- Cruzes "+" de canto: duas linhas peso 1 de 9 pt, agrupadas (Ctrl+Alt+G). Guarde uma no mestre para copiar.

### HTML de exemplo

```html
<!-- slide: Texto -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="texto" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="hdr"><span class="meta">Dossiê prospectivo</span><span class="meta">Futuros da cibersegurança · dez 2026</span><span class="logos"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></span></div><div class="ftr"><span class="meta">Cap.02 — Sinais</span><span class="slash">//// // ///</span><span class="meta">14 / 48</span></div>
<div class="a" style="left:96px;top:200px;width:706px">
  <div class="lab t2">02.1 — Contexto</div>
  <div class="titulo" style="margin-top:32px">Título em até três linhas, com a tese do slide.</div>
</div>
<div class="a" style="left:972px;top:200px;width:852px">
  <div class="corpo-g">Parágrafo de abertura em até quatro linhas. Ele diz o que o slide afirma, não o que o slide contém.</div>
  <div style="height:3px;background:var(--linha);margin:48px 0"></div>
  <div style="display:grid;grid-template-columns:72px 1fr;row-gap:28px">
    <div class="dado t2">01</div><div class="corpo">Ponto de apoio curto, uma ou duas linhas.</div>
    <div class="dado t2">02</div><div class="corpo">Segundo ponto, mesma forma.</div>
    <div class="dado t2">03</div><div class="corpo">Terceiro e último. Mais que isso vira outro slide.</div>
  </div>
</div>
<div class="cross" style="left:84px;top:120px"></div><div class="cross" style="left:960px;top:120px"></div>
<div class="a meta" style="left:96px;top:920px">Fonte: [fonte] · [ano]</div>
</div>
```

---

## Layout: GradeNumeros (`gradenumeros`)

Grupo: Números · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/gradenumeros.html

Grade de 2 a 4 números, cada um sob um traço forte; o que é a notícia ganha o bloco `sinal`.

**Regras.** Colunas de largura igual na grade de 12 (4 números = 3 colunas cada). Traço `traco-forte` em `tinta` no topo de cada coluna. No máximo um bloco amarelo. Rótulo do número em `corpo` até 2 linhas.

**No Google Slides**
- Traço: linha peso 4 (ou retângulo de 4 pt de altura) `tinta`.
- Número: Space Grotesk Bold 45 pt. Rótulo: Space Grotesk 10,5 pt `tinta-2`.
- Destaque: retângulo `sinal` atrás da coluna, enviado para trás (Ctrl+Seta para baixo).
- Distribuir: selecione as colunas → Organizar → Distribuir → Horizontalmente.

### HTML de exemplo

```html
<!-- slide: GradeNumeros -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="gradenumeros" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="hdr"><span class="meta">Dossiê prospectivo</span><span class="meta">Futuros da cibersegurança · dez 2026</span><span class="logos"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></span></div><div class="ftr"><span class="meta">Cap.03 — Leituras</span><span class="slash">//// // ///</span><span class="meta">22 / 48</span></div>
<div class="a lab t2" style="left:96px;top:200px">Valores de exemplo</div>
<div class="a subt" style="left:96px;top:248px">Quatro números, uma leitura.</div>
<div class="a" style="left:96px;top:380px;width:414px;height:520px;border-top:11px solid var(--tinta);padding:24px 24px 0 0px;"><div class="lab" style="color:var(--tinta-2)">Indicador 01</div><div class="num" style="margin-top:40px">48%</div><div class="corpo" style="margin-top:32px;color:var(--tinta-2)">Rótulo do indicador em até duas linhas.</div></div><div class="a" style="left:534px;top:380px;width:414px;height:520px;border-top:11px solid var(--tinta);padding:24px 24px 0 0px;"><div class="lab" style="color:var(--tinta-2)">Indicador 02</div><div class="num" style="margin-top:40px">3,2×</div><div class="corpo" style="margin-top:32px;color:var(--tinta-2)">Rótulo do indicador em até duas linhas.</div></div><div class="a" style="left:972px;top:380px;width:414px;height:520px;border-top:11px solid var(--tinta);padding:24px 24px 0 24px;background:var(--sinal);color:var(--on-sinal);"><div class="lab" style="color:var(--on-sinal)">Indicador 03</div><div class="num" style="margin-top:40px">61%</div><div class="corpo" style="margin-top:32px;color:var(--on-sinal)">O número que é a notícia leva o bloco amarelo.</div></div><div class="a" style="left:1410px;top:380px;width:414px;height:520px;border-top:11px solid var(--tinta);padding:24px 24px 0 0px;"><div class="lab" style="color:var(--tinta-2)">Indicador 04</div><div class="num" style="margin-top:40px">12</div><div class="corpo" style="margin-top:32px;color:var(--tinta-2)">Rótulo do indicador em até duas linhas.</div></div>
<div class="a meta" style="left:96px;top:940px">Fonte: [fonte] · [ano]</div>
</div>
```

---

## Layout: GraficoBarras (`graficobarras`)

Grupo: Números · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/graficobarras.html

Barras horizontais desenhadas com retângulos: base `dado-base`, uma barra `sinal` com a leitura, uma barra `verde` opcional como referência (o maior valor, a média, o Brasil vs. o mundo), valores em mono na ponta, sem grade nem legenda.

**Por que formas e não gráfico do Sheets.** Formas mantêm a fonte e as cores exatas e são editáveis na hora. Gráfico vinculado ao Sheets só para séries longas (mais de 8 itens) ou linhas no tempo; nesse caso: fonte JetBrains Mono, sem linhas de grade, série principal `tinta`, destaque `sinal`, legenda desligada e rótulos de dados ligados.

**Regras.** Ordene do maior ao menor (exceto escalas ordinais). Rótulo da categoria em `dado` à esquerda do eixo. Eixo = traço `traco-medio` em `tinta`. No máximo uma barra amarela e uma verde.

**No Google Slides**
- Barra: retângulo de 27 pt de altura; largura = valor ÷ maior valor × 270 pt.
- Claude pode gerar as larguras exatas em pt a partir da tabela de números.

### HTML de exemplo

```html
<!-- slide: GraficoBarras -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="graficobarras" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="hdr"><span class="meta">Dossiê prospectivo</span><span class="meta">Futuros da cibersegurança · dez 2026</span><span class="logos"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></span></div><div class="ftr"><span class="meta">Cap.03 — Leituras</span><span class="slash">//// // ///</span><span class="meta">24 / 48</span></div>
<div class="a" style="left:96px;top:200px;width:520px">
  <div class="lab t2">Figura 03 · dados de exemplo</div>
  <div class="subt" style="margin-top:24px">Título que diz o que o gráfico mostra.</div>
  <div class="corpo t2" style="margin-top:32px">A barra amarela é a leitura. A verde é a referência. As cinzas dão escala.</div>
</div>
<div class="a" style="left:997px;top:200px;width:5px;height:690px;background:var(--tinta)"></div>
<div class="a dado" style="left:680px;top:240px;width:300px">Categoria A</div><div class="a" style="left:1000px;top:220px;width:720px;height:72px;background:var(--verde)"></div><div class="a dado" style="left:1736px;top:240px;font-weight:500">62%</div><div class="a dado" style="left:680px;top:352px;width:300px">Categoria B</div><div class="a" style="left:1000px;top:332px;width:627px;height:72px;background:var(--dado-base)"></div><div class="a dado" style="left:1643px;top:352px;font-weight:500">54%</div><div class="a dado" style="left:680px;top:464px;width:300px">Categoria C</div><div class="a" style="left:1000px;top:444px;width:557px;height:72px;background:var(--dado-base)"></div><div class="a dado" style="left:1573px;top:464px;font-weight:500">48%</div><div class="a dado" style="left:680px;top:576px;width:300px">Categoria D</div><div class="a" style="left:1000px;top:556px;width:476px;height:72px;background:var(--dado-base)"></div><div class="a dado" style="left:1492px;top:576px;font-weight:500">41%</div><div class="a dado" style="left:680px;top:688px;width:300px">Categoria E</div><div class="a" style="left:1000px;top:668px;width:383px;height:72px;background:var(--sinal)"></div><div class="a dado" style="left:1399px;top:688px;font-weight:700">33%</div><div class="a dado" style="left:680px;top:800px;width:300px">Categoria F</div><div class="a" style="left:1000px;top:780px;width:220px;height:72px;background:var(--dado-base)"></div><div class="a dado" style="left:1236px;top:800px;font-weight:500">19%</div>
<div class="a meta" style="left:96px;top:920px">Fonte: [fonte] · pergunta: [enunciado] · n = [amostra]</div>
</div>
```

---

## Layout: Medidor (`medidor`)

Grupo: Números · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/medidor.html

Três medidores feitos só de retângulos, para atributos de sinais e tendências: A barra chanfrada (porcentagem), B trilho com marcador (posição numa escala), C segmentos (nota 0–10).

**Cor.** Barras e trilhos em preto. O verde aparece só nos segmentos (C), que é onde a contagem precisa saltar aos olhos. Etiqueta STEEP sólida preta.

**Quando usar.** A para 1–3 porcentagens dentro de um cartão; B para 3–6 atributos qualitativos (impacto, proximidade, certeza); C para notas de oficina (votação, priorização).

**No Google Slides**
- A: forma *Snip Same Side Corner Rectangle* girada, ou um retângulo + triângulo retângulo 6 × 18 pt colado na ponta. Preenchimento `bloco`, rótulo `on-bloco`. Largura = valor × largura total.
- B: linha peso 1 `linha` + quadrado `tinta` 9 × 9 pt; para mover o valor, arraste o quadrado (use Organizar → Centralizar verticalmente com a linha).
- C: 10 quadrados 15 × 15 pt distribuídos; pinte os N primeiros de `verde`, o resto de `linha`.
- O cartão em volta: canto recortado, borda peso 1 `tinta`, fundo branco.

### HTML de exemplo

```html
<!-- slide: Medidor -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="medidor" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="hdr"><span class="meta">Dossiê prospectivo</span><span class="meta">Futuros da cibersegurança · dez 2026</span><span class="logos"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></span></div><div class="ftr"><span class="meta">Cap.02 — Sinais</span><span class="slash">//// // ///</span><span class="meta">18 / 48</span></div>
<div class="a cb" style="left:96px;top:160px;width:900px;height:800px"><div class="in" style="background:var(--painel);padding:37px">
  <div style="display:flex;justify-content:space-between"><span class="meta">SNL-014 · 2026</span><span class="tag sol">STEEP · T</span></div>
  <div class="subt" style="margin-top:24px">Nome do sinal</div>
  <div class="meta" style="margin-top:40px">A · barra chanfrada</div><div style="display:flex;align-items:center;gap:24px;margin-top:20px"><div class="bar-snip" style="width:408px;height:48px;background:var(--bloco);color:var(--on-bloco);display:flex;align-items:center;padding-left:16px"><span class="lab">Intensidade</span></div><span class="dado">73%</span></div><div style="display:flex;align-items:center;gap:24px;margin-top:20px"><div class="bar-snip" style="width:229px;height:48px;background:var(--bloco);color:var(--on-bloco);display:flex;align-items:center;padding-left:16px"><span class="lab">Difusão</span></div><span class="dado">41%</span></div>
  <div class="meta" style="margin-top:48px;margin-bottom:12px">B · trilho com marcador</div><div style="display:grid;grid-template-columns:200px 120px 1fr;align-items:center;height:56px;border-top:3px solid var(--linha)"><span class="meta" style="color:var(--tinta)">Impacto</span><span class="dado">Alto</span><div style="position:relative;height:24px"><div style="position:absolute;left:0;right:0;top:10px;height:3px;background:var(--linha)"></div><div style="position:absolute;left:80%;top:0;width:24px;height:24px;background:var(--tinta);transform:translateX(-12px)"></div></div></div><div style="display:grid;grid-template-columns:200px 120px 1fr;align-items:center;height:56px;border-top:3px solid var(--linha)"><span class="meta" style="color:var(--tinta)">Proximidade</span><span class="dado">H1</span><div style="position:relative;height:24px"><div style="position:absolute;left:0;right:0;top:10px;height:3px;background:var(--linha)"></div><div style="position:absolute;left:25%;top:0;width:24px;height:24px;background:var(--tinta);transform:translateX(-12px)"></div></div></div><div style="display:grid;grid-template-columns:200px 120px 1fr;align-items:center;height:56px;border-top:3px solid var(--linha)"><span class="meta" style="color:var(--tinta)">Certeza</span><span class="dado">Média</span><div style="position:relative;height:24px"><div style="position:absolute;left:0;right:0;top:10px;height:3px;background:var(--linha)"></div><div style="position:absolute;left:50%;top:0;width:24px;height:24px;background:var(--tinta);transform:translateX(-12px)"></div></div></div><div style="display:grid;grid-template-columns:200px 120px 1fr;align-items:center;height:56px;border-top:3px solid var(--linha)"><span class="meta" style="color:var(--tinta)">Velocidade</span><span class="dado">Alta</span><div style="position:relative;height:24px"><div style="position:absolute;left:0;right:0;top:10px;height:3px;background:var(--linha)"></div><div style="position:absolute;left:70%;top:0;width:24px;height:24px;background:var(--tinta);transform:translateX(-12px)"></div></div></div>
</div></div>
<div class="a" style="left:1068px;top:200px;width:756px">
  <div class="lab t2">Como ler</div>
  <div class="corpo-g" style="margin-top:24px">Três jeitos de mostrar intensidade sem gráfico: barra, trilho, segmentos.</div>
  <div class="meta" style="margin-top:64px;margin-bottom:16px">C · segmentos (0–10)</div>
  <div style="display:flex;gap:12px"><div style="width:40px;height:40px;background:var(--verde)"></div><div style="width:40px;height:40px;background:var(--verde)"></div><div style="width:40px;height:40px;background:var(--verde)"></div><div style="width:40px;height:40px;background:var(--verde)"></div><div style="width:40px;height:40px;background:var(--verde)"></div><div style="width:40px;height:40px;background:var(--verde)"></div><div style="width:40px;height:40px;background:var(--verde)"></div><div style="width:40px;height:40px;background:var(--linha)"></div><div style="width:40px;height:40px;background:var(--linha)"></div><div style="width:40px;height:40px;background:var(--linha)"></div></div>
  <div class="dado t2" style="margin-top:16px">7 / 10</div>
</div>
</div>
```

---

## Layout: NumeroHeroi (`numeroheroi`)

Grupo: Números · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/numeroheroi.html

Um número que ocupa o slide: `numero-mega` à esquerda, barra amarela dizendo o que ele mede, frase-sentido à direita e um trilho 0–100 no pé.

**Regras.** Um número por slide. A unidade (%, ×, R$) vai a 45% do tamanho do número. O amarelo aparece uma vez em grande (barra-rótulo) e uma em pequeno (marcador do trilho). Fonte obrigatória.

**No Google Slides**
- Número: Space Grotesk Bold 135 pt; selecione só o "%" e mude para 60 pt.
- Barra-rótulo: retângulo `sinal` sem borda + texto JetBrains Mono 7,5 pt CAIXA ALTA cor `on-sinal`.
- Trilho: linha peso 1 `linha` com largura total; por cima retângulo `tinta` de 4,5 pt de altura com largura = valor × 648 pt; quadrado `sinal` 9 × 9 pt na ponta.

### HTML de exemplo

```html
<!-- slide: NumeroHeroi -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="numeroheroi" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="hdr"><span class="meta">Dossiê prospectivo</span><span class="meta">Futuros da cibersegurança · dez 2026</span><span class="logos"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></span></div><div class="ftr"><span class="meta">Cap.03 — Leituras</span><span class="slash">//// // ///</span><span class="meta">21 / 48</span></div>
<div class="a lab t2" style="left:96px;top:200px">Indicador 07 · exemplo</div>
<div class="a mega" style="left:80px;top:270px">73<span style="font-size:160px;letter-spacing:0">%</span></div>
<div class="a" style="left:96px;top:600px;background:var(--sinal);color:var(--on-sinal);padding:16px 24px" ><span class="lab">[O que o número mede]</span></div>
<div class="a" style="left:972px;top:300px;width:852px">
  <div class="subt">Frase que diz o que o número significa, em uma linha e meia.</div>
  <div class="corpo t2" style="margin-top:32px">Contexto em duas ou três linhas: base, recorte, comparação.</div>
  <div class="meta" style="margin-top:32px">Fonte: [fonte] · n = [amostra] · [ano]</div>
</div>
<div class="a" style="left:96px;top:820px;width:1728px;height:3px;background:var(--linha)"></div>
<div class="a" style="left:96px;top:815px;width:1261px;height:12px;background:var(--tinta)"></div>
<div class="a" style="left:1345px;top:809px;width:24px;height:24px;background:var(--sinal)"></div>
<div class="a dado t2" style="left:96px;top:852px">0</div><div class="a dado t2" style="left:944px;top:852px">50</div><div class="a dado t2" style="left:1776px;top:852px">100</div>
</div>
```

---

## Layout: CartaoSinal (`cartaosinal`)

Grupo: Sinais e tendências · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/cartaosinal.html

A unidade básica do método: um sinal num cartão chanfrado com contorno preto, cujo fundo indica o horizonte (H1 amarelo-claro, H2 verde-claro, H3 branco), com código, domínio STEEP, imagem, nome e três atributos em trilho.

**Anatomia (de cima para baixo).** Ano em `meta` + etiqueta STEEP sólida preta (S, T, E, E, P) · imagem 16:9 em P&B com o código do sinal (SNL-000) no canto · nome em até 2 linhas · Intensidade, Impacto, Certeza (trilhos do Medidor B) · Horizonte H1/H2/H3 (o mais próximo leva `sinal`).

**Cor do cartão = horizonte (e só isso).** H1 curto prazo → `amarelo-claro` + etiqueta `sinal`. H2 médio prazo → `verde-claro` + etiqueta `verde`. H3 longo prazo → `painel` branco + etiqueta de contorno. Contorno `traco-fino` em `tinta`, sempre. A legenda "Cor do cartão = horizonte" fica no pé do slide toda vez que houver cartões. O domínio STEEP NÃO tem cor: é a etiqueta sólida preta com a letra (S, T, E, E, P). A imagem fica num quadro branco com contorno.

**Regras.** Até 3 cartões por slide; 6 vira duas linhas de 3 em escala 0,5 (cartão de catálogo). Domínio STEEP é letra, não cor. Código único e estável: SNL-000 sinais, CLU-0 clusters, TND-00 tendências, CEN-0 cenários, ENT-00 entrevistas, IMG-00 imagens.

**No Google Slides**
- Forma *Snip Single Corner Rectangle* 210 × 296 pt, borda peso 1 `tinta`, preenchimento conforme o horizonte: H1 #FFF4C7, H2 #EDF5D3, H3 #FFFFFF. Monte um, agrupe e duplique (Ctrl+D); gutter 9 pt.
- Imagem: inserir → Recortar para 16:9; Opções de formatação → Ajustes → saturação mínima, ou receba o PNG tratado.

### HTML de exemplo

```html
<!-- slide: CartaoSinal -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="cartaosinal" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="hdr"><span class="meta">Dossiê prospectivo</span><span class="meta">Futuros da cibersegurança · dez 2026</span><span class="logos"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></span></div><div class="ftr"><span class="meta">Cap.02 — Sinais</span><span class="slash">//// // ///</span><span class="meta">16 / 48</span></div><div class="a cb" style="left:96px;top:140px;width:560px;height:790px"><div class="in" style="background:var(--amarelo-claro);padding:29px">
 <div style="display:flex;justify-content:space-between;align-items:center"><span class="meta">2026</span><span class="tag sol">STEEP · T</span></div>
 <div class="dots" style="position:relative;margin-top:24px;height:280px;background-color:var(--papel);border:3px solid var(--tinta)"><span class="meta" style="position:absolute;left:16px;top:16px">IMG 16:9 · P&amp;B</span><span class="dado" style="position:absolute;right:16px;bottom:12px">SNL-014</span></div>
 <div style="font-size:44px;line-height:1.05;font-weight:600;letter-spacing:-.01em;margin-top:28px;height:100px">Nome do sinal em até duas linhas</div>
 <div style="margin-top:28px"><div style="display:grid;grid-template-columns:170px 1fr;align-items:center;height:44px;border-top:3px solid var(--linha)"><span class="meta" style="color:var(--tinta)">Intensidade</span><div style="position:relative;height:20px"><div style="position:absolute;left:0;right:0;top:8px;height:3px;background:var(--linha)"></div><div style="position:absolute;left:70%;top:0;width:20px;height:20px;background:var(--tinta)"></div></div></div><div style="display:grid;grid-template-columns:170px 1fr;align-items:center;height:44px;border-top:3px solid var(--linha)"><span class="meta" style="color:var(--tinta)">Impacto</span><div style="position:relative;height:20px"><div style="position:absolute;left:0;right:0;top:8px;height:3px;background:var(--linha)"></div><div style="position:absolute;left:40%;top:0;width:20px;height:20px;background:var(--tinta)"></div></div></div><div style="display:grid;grid-template-columns:170px 1fr;align-items:center;height:44px;border-top:3px solid var(--linha)"><span class="meta" style="color:var(--tinta)">Certeza</span><div style="position:relative;height:20px"><div style="position:absolute;left:0;right:0;top:8px;height:3px;background:var(--linha)"></div><div style="position:absolute;left:55%;top:0;width:20px;height:20px;background:var(--tinta)"></div></div></div></div>
 <div style="display:flex;justify-content:space-between;margin-top:24px"><span class="meta">Horizonte</span><span class="tag sin">H1</span></div>
</div></div><div class="a cb" style="left:680px;top:140px;width:560px;height:790px"><div class="in" style="background:var(--verde-claro);padding:29px">
 <div style="display:flex;justify-content:space-between;align-items:center"><span class="meta">2026</span><span class="tag sol">STEEP · S</span></div>
 <div class="dots" style="position:relative;margin-top:24px;height:280px;background-color:var(--papel);border:3px solid var(--tinta)"><span class="meta" style="position:absolute;left:16px;top:16px">IMG 16:9 · P&amp;B</span><span class="dado" style="position:absolute;right:16px;bottom:12px">SNL-022</span></div>
 <div style="font-size:44px;line-height:1.05;font-weight:600;letter-spacing:-.01em;margin-top:28px;height:100px">Nome do sinal em até duas linhas</div>
 <div style="margin-top:28px"><div style="display:grid;grid-template-columns:170px 1fr;align-items:center;height:44px;border-top:3px solid var(--linha)"><span class="meta" style="color:var(--tinta)">Intensidade</span><div style="position:relative;height:20px"><div style="position:absolute;left:0;right:0;top:8px;height:3px;background:var(--linha)"></div><div style="position:absolute;left:55%;top:0;width:20px;height:20px;background:var(--tinta)"></div></div></div><div style="display:grid;grid-template-columns:170px 1fr;align-items:center;height:44px;border-top:3px solid var(--linha)"><span class="meta" style="color:var(--tinta)">Impacto</span><div style="position:relative;height:20px"><div style="position:absolute;left:0;right:0;top:8px;height:3px;background:var(--linha)"></div><div style="position:absolute;left:60%;top:0;width:20px;height:20px;background:var(--tinta)"></div></div></div><div style="display:grid;grid-template-columns:170px 1fr;align-items:center;height:44px;border-top:3px solid var(--linha)"><span class="meta" style="color:var(--tinta)">Certeza</span><div style="position:relative;height:20px"><div style="position:absolute;left:0;right:0;top:8px;height:3px;background:var(--linha)"></div><div style="position:absolute;left:55%;top:0;width:20px;height:20px;background:var(--tinta)"></div></div></div></div>
 <div style="display:flex;justify-content:space-between;margin-top:24px"><span class="meta">Horizonte</span><span class="tag ver">H2</span></div>
</div></div><div class="a cb" style="left:1264px;top:140px;width:560px;height:790px"><div class="in" style="background:var(--painel);padding:29px">
 <div style="display:flex;justify-content:space-between;align-items:center"><span class="meta">2026</span><span class="tag sol">STEEP · P</span></div>
 <div class="dots" style="position:relative;margin-top:24px;height:280px;background-color:var(--papel);border:3px solid var(--tinta)"><span class="meta" style="position:absolute;left:16px;top:16px">IMG 16:9 · P&amp;B</span><span class="dado" style="position:absolute;right:16px;bottom:12px">SNL-031</span></div>
 <div style="font-size:44px;line-height:1.05;font-weight:600;letter-spacing:-.01em;margin-top:28px;height:100px">Nome do sinal em até duas linhas</div>
 <div style="margin-top:28px"><div style="display:grid;grid-template-columns:170px 1fr;align-items:center;height:44px;border-top:3px solid var(--linha)"><span class="meta" style="color:var(--tinta)">Intensidade</span><div style="position:relative;height:20px"><div style="position:absolute;left:0;right:0;top:8px;height:3px;background:var(--linha)"></div><div style="position:absolute;left:40%;top:0;width:20px;height:20px;background:var(--tinta)"></div></div></div><div style="display:grid;grid-template-columns:170px 1fr;align-items:center;height:44px;border-top:3px solid var(--linha)"><span class="meta" style="color:var(--tinta)">Impacto</span><div style="position:relative;height:20px"><div style="position:absolute;left:0;right:0;top:8px;height:3px;background:var(--linha)"></div><div style="position:absolute;left:80%;top:0;width:20px;height:20px;background:var(--tinta)"></div></div></div><div style="display:grid;grid-template-columns:170px 1fr;align-items:center;height:44px;border-top:3px solid var(--linha)"><span class="meta" style="color:var(--tinta)">Certeza</span><div style="position:relative;height:20px"><div style="position:absolute;left:0;right:0;top:8px;height:3px;background:var(--linha)"></div><div style="position:absolute;left:55%;top:0;width:20px;height:20px;background:var(--tinta)"></div></div></div></div>
 <div style="display:flex;justify-content:space-between;margin-top:24px"><span class="meta">Horizonte</span><span class="tag ">H3</span></div>
</div></div><div class="a" style="left:96px;top:952px;display:flex;gap:40px;align-items:center"><span class="meta" style="color:var(--tinta)">Cor do cartão = horizonte</span><span style="display:flex;gap:12px;align-items:center"><span style="width:28px;height:28px;background:var(--amarelo-claro);border:3px solid var(--tinta)"></span><span class="meta">H1 · curto prazo</span></span><span style="display:flex;gap:12px;align-items:center"><span style="width:28px;height:28px;background:var(--verde-claro);border:3px solid var(--tinta)"></span><span class="meta">H2 · médio prazo</span></span><span style="display:flex;gap:12px;align-items:center"><span style="width:28px;height:28px;background:var(--painel);border:3px solid var(--tinta)"></span><span class="meta">H3 · longo prazo</span></span></div>
</div>
```

---

## Layout: Cenarios (`cenarios`)

Grupo: Sinais e tendências · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/cenarios.html

Matriz 2 × 2 com os quatro mundos do Workshop 2 (Ordem e Progresso, Terra Brasilis, Terra Estrangeira, Fora de Ordem), cada um com sua cor `mundo-*`.

**Cores dos mundos (proposta, confirmar).** Tiradas das três cores do logo ANBIMA + `alerta`: Ordem e Progresso `mundo-ordem` (azul), Terra Brasilis `mundo-brasilis` (verde), Terra Estrangeira `mundo-estrangeira` (amarelo), Fora de Ordem `mundo-fora` (alerta). Posição nos quadrantes segue os eixos reais do W2: troque os placeholders dos polos.

**Regras.** A cor do mundo aparece como quadrado-chave (15 × 15 pt), faixa fina ou fundo de capa do mundo, sempre com texto em `tinta`. Na seção de cenários o destaque amarelo dá lugar à tinta, para o amarelo significar só Terra Estrangeira.

**No Google Slides**
- Eixos: linhas peso 2 `tinta`. Rótulos dos polos: JetBrains Mono 6 pt com setas Unicode (← → ↑ ↓).
- Para um slide por mundo, use o layout Capitulo trocando o número por um quadrado grande na cor do mundo.

### HTML de exemplo

```html
<!-- slide: Cenarios -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="cenarios" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="hdr"><span class="meta">Dossiê prospectivo</span><span class="meta">Futuros da cibersegurança · dez 2026</span><span class="logos"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></span></div><div class="ftr"><span class="meta">Cap.05 — Cenários</span><span class="slash">//// // ///</span><span class="meta">38 / 48</span></div>
<div class="a" style="left:96px;top:200px;width:500px">
  <div class="lab t2">Workshop 2 · cenários</div>
  <div class="subt" style="margin-top:24px">Quatro mundos possíveis</div>
  <div class="corpo t2" style="margin-top:32px">Cada mundo tem uma cor fixa, usada em todo o deck sempre que ele aparecer.</div>
</div>
<div class="a" style="left:676px;top:580px;width:1148px;height:5px;background:var(--tinta)"></div>
<div class="a" style="left:1250px;top:160px;width:5px;height:840px;background:var(--tinta)"></div>
<div class="a meta" style="left:680px;top:600px;transform:translateY(-48px)">← [Eixo 1 · polo A]</div>
<div class="a meta" style="right:96px;top:552px">[Eixo 1 · polo B] →</div>
<div class="a meta" style="left:1270px;top:160px">↑ [Eixo 2 · polo A]</div>
<div class="a meta" style="left:1270px;top:976px">↓ [Eixo 2 · polo B]</div>
<div class="a" style="left:704px;top:204px;width:500px"><div style="display:flex;gap:16px;align-items:center"><span style="width:40px;height:40px;background:var(--mundo-ordem)"></span><span class="meta">Mundo 01</span></div><div class="subt" style="margin-top:24px">Ordem e Progresso</div><div class="corpo t2" style="margin-top:16px">Frase-síntese do mundo em uma ou duas linhas.</div></div><div class="a" style="left:1300px;top:204px;width:500px"><div style="display:flex;gap:16px;align-items:center"><span style="width:40px;height:40px;background:var(--mundo-brasilis)"></span><span class="meta">Mundo 02</span></div><div class="subt" style="margin-top:24px">Terra Brasilis</div><div class="corpo t2" style="margin-top:16px">Frase-síntese do mundo em uma ou duas linhas.</div></div><div class="a" style="left:704px;top:624px;width:500px"><div style="display:flex;gap:16px;align-items:center"><span style="width:40px;height:40px;background:var(--mundo-estrangeira)"></span><span class="meta">Mundo 03</span></div><div class="subt" style="margin-top:24px">Terra Estrangeira</div><div class="corpo t2" style="margin-top:16px">Frase-síntese do mundo em uma ou duas linhas.</div></div><div class="a" style="left:1300px;top:624px;width:500px"><div style="display:flex;gap:16px;align-items:center"><span style="width:40px;height:40px;background:var(--mundo-fora)"></span><span class="meta">Mundo 04</span></div><div class="subt" style="margin-top:24px">Fora de Ordem</div><div class="corpo t2" style="margin-top:16px">Frase-síntese do mundo em uma ou duas linhas.</div></div>
</div>
```

---

## Layout: ClusterTendencia (`clustertendencia`)

Grupo: Sinais e tendências · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/clustertendencia.html

Mostra a síntese do método: sinais (quadrados) dentro de clusters (caixas tracejadas, fundo branco) convergem por conectores em ângulo para uma tendência (bloco preto chanfrado com a faixa verde + amarelo no topo).

**Leitura visual.** Quadrado pequeno `tinta` = sinal. Caixa tracejada `tinta`, fundo branco, etiqueta `verde` = cluster (o verde fica só na etiqueta). Bloco `bloco` com faixa verde|amarelo e etiqueta `sinal` = tendência (o verde do agrupamento encontra o amarelo da síntese). O ponto amarelo onde os conectores se encontram é a síntese.

**Regras.** Esquerda → direita (do dado para a ideia). Até 3 clusters, até 4 sinais por cluster; acima disso, mostre só os códigos e leve a lista completa para o anexo.

**No Google Slides**
- Cluster: retângulo sem preenchimento (fundo branco), borda peso 1 tracejada (Tipo de traço) cor `tinta`; etiqueta `verde` sobre a borda superior.
- Faixa da tendência: dois retângulos 4,5 pt de altura lado a lado, `verde` e `sinal`, colados no topo do bloco.
- Conectores: Linha → *Conector em cotovelo* (elbow connector). Prenda nos pontos de conexão das formas (os pontos azuis): ao mover a forma, a linha acompanha. Ponta de seta só no destino.
- Nó de síntese: elipse 9 × 9 pt `sinal` com borda `tinta` peso 1.

### HTML de exemplo

```html
<!-- slide: ClusterTendencia -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="clustertendencia" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="hdr"><span class="meta">Dossiê prospectivo</span><span class="meta">Futuros da cibersegurança · dez 2026</span><span class="logos"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></span></div><div class="ftr"><span class="meta">Cap.02 — Sinais</span><span class="slash">//// // ///</span><span class="meta">19 / 48</span></div>
<svg class="a" style="left:0;top:0" width="1920" height="1080" viewBox="0 0 1920 1080">
<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--tinta)"/></marker></defs>
<path d="M752 365 H948 V560 H1150" fill="none" stroke="var(--tinta)" stroke-width="3" marker-end="url(#ar)"/>
<path d="M752 755 H948 V560" fill="none" stroke="var(--tinta)" stroke-width="3"/>
<circle cx="948" cy="560" r="12" fill="var(--sinal)" stroke="var(--tinta)" stroke-width="3"/>
</svg><div class="a" style="left:96px;top:200px;width:656px;height:330px;border:3px dashed var(--tinta);background:var(--papel)"></div><div class="a" style="left:120px;top:178px"><span class="tag ver">Cluster A</span></div><div class="a" style="left:136px;top:280px;width:20px;height:20px;background:var(--tinta)"></div><div class="a" style="left:172px;top:276px"><span class="dado">SNL-001</span> <span class="corpo t2" style="font-size:24px">nome curto do sinal</span></div><div class="a" style="left:136px;top:352px;width:20px;height:20px;background:var(--tinta)"></div><div class="a" style="left:172px;top:348px"><span class="dado">SNL-002</span> <span class="corpo t2" style="font-size:24px">nome curto do sinal</span></div><div class="a" style="left:136px;top:424px;width:20px;height:20px;background:var(--tinta)"></div><div class="a" style="left:172px;top:420px"><span class="dado">SNL-003</span> <span class="corpo t2" style="font-size:24px">nome curto do sinal</span></div><div class="a" style="left:96px;top:590px;width:656px;height:330px;border:3px dashed var(--tinta);background:var(--papel)"></div><div class="a" style="left:120px;top:568px"><span class="tag ver">Cluster B</span></div><div class="a" style="left:136px;top:670px;width:20px;height:20px;background:var(--tinta)"></div><div class="a" style="left:172px;top:666px"><span class="dado">SNL-004</span> <span class="corpo t2" style="font-size:24px">nome curto do sinal</span></div><div class="a" style="left:136px;top:742px;width:20px;height:20px;background:var(--tinta)"></div><div class="a" style="left:172px;top:738px"><span class="dado">SNL-005</span> <span class="corpo t2" style="font-size:24px">nome curto do sinal</span></div><div class="a" style="left:136px;top:814px;width:20px;height:20px;background:var(--tinta)"></div><div class="a" style="left:172px;top:810px"><span class="dado">SNL-006</span> <span class="corpo t2" style="font-size:24px">nome curto do sinal</span></div>
<div class="a lab t2" style="left:1160px;top:200px">Sinais → clusters → tendência</div>
<div class="a" style="left:1160px;top:376px;width:624px;height:24px;display:flex"><div style="flex:1;background:var(--verde)"></div><div style="flex:1;background:var(--sinal)"></div></div>
<div class="a snip" style="left:1160px;top:400px;width:664px;height:340px;background:var(--bloco);color:var(--on-bloco);padding:40px">
  <span class="tag sin">Tendência TND-03</span>
  <div class="subt" style="margin-top:32px">Nome da tendência em até duas linhas</div>
  <div class="meta" style="margin-top:32px;color:var(--on-bloco)">6 sinais · 2 clusters · STEEP S/T</div>
</div>
</div>
```

---

## Layout: MapaRelacoes (`maparelacoes`)

Grupo: Sinais e tendências · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/maparelacoes.html

Rede de tendências: caixas chanfradas ligadas por três tipos de linha (reforça, tensiona, caminho crítico), com uma tendência-eixo em `bloco`.

**Gramática das linhas.**
| Relação | Traço | Cor |
| --- | --- | --- |
| Reforça (padrão) | contínuo, `traco-fino` | `tinta` |
| Relação em foco | contínuo, `traco-medio` | `verde` |
| Tensiona | tracejado, `traco-fino` | `alerta` |
| Caminho crítico | contínuo, `traco-forte` | `sinal` |

**Regras.** Linhas são pretas por padrão; cor só quando a relação é o assunto do slide: `verde` para 1 a 3 relações em foco, `sinal` para um único caminho crítico. Até 8 tendências por slide. A tendência com mais conexões vira `bloco`. Legenda sempre no pé, em `meta`. Sem setas, a não ser que a relação tenha direção causal clara.

**No Google Slides**
- Caixas: *Snip Single Corner Rectangle* 135 × 45 pt, borda peso 1 `tinta`, corte pequeno (≈ 6 pt).
- Linhas: Linha → *Conector reto*, presas nos pontos de conexão; depois Organizar → Ordenar → Enviar para trás, para ficarem sob as caixas.
- Tracejado: Tipo de traço → tracejado longo.

### HTML de exemplo

```html
<!-- slide: MapaRelacoes -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="maparelacoes" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="hdr"><span class="meta">Dossiê prospectivo</span><span class="meta">Futuros da cibersegurança · dez 2026</span><span class="logos"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></span></div><div class="ftr"><span class="meta">Cap.04 — Tendências</span><span class="slash">//// // ///</span><span class="meta">31 / 48</span></div>
<svg class="a" style="left:0;top:0" width="1920" height="1080"><line x1="340" y1="280" x2="940" y2="240" stroke="var(--tinta)" stroke-width="3"/><line x1="940" y1="240" x2="1580" y2="310" stroke="var(--tinta)" stroke-width="3"/><line x1="340" y1="280" x2="1060" y2="620" stroke="var(--sinal)" stroke-width="11"/><line x1="1060" y1="620" x2="1580" y2="310" stroke="var(--sinal)" stroke-width="11"/><line x1="440" y1="700" x2="1060" y2="620" stroke="var(--alerta)" stroke-width="3" stroke-dasharray="14 10"/><line x1="1060" y1="620" x2="1620" y2="760" stroke="var(--verde)" stroke-width="5"/><line x1="440" y1="700" x2="340" y2="280" stroke="var(--alerta)" stroke-width="3" stroke-dasharray="14 10"/><line x1="1580" y1="310" x2="1620" y2="760" stroke="var(--tinta)" stroke-width="3"/></svg>
<div class="a snip-p" style="left:160px;top:220px;width:360px;height:120px;border:3px solid var(--tinta);background:var(--painel);padding:16px 20px"><div class="meta" style="">TND-01</div><div style="font-size:32px;font-weight:600;line-height:1.1;margin-top:8px">Tendência 01</div></div><div class="a snip-p" style="left:760px;top:180px;width:360px;height:120px;border:3px solid var(--tinta);background:var(--painel);padding:16px 20px"><div class="meta" style="">TND-02</div><div style="font-size:32px;font-weight:600;line-height:1.1;margin-top:8px">Tendência 02</div></div><div class="a snip-p" style="left:1400px;top:250px;width:360px;height:120px;border:3px solid var(--tinta);background:var(--painel);padding:16px 20px"><div class="meta" style="">TND-03</div><div style="font-size:32px;font-weight:600;line-height:1.1;margin-top:8px">Tendência 03</div></div><div class="a snip-p" style="left:260px;top:640px;width:360px;height:120px;border:3px solid var(--tinta);background:var(--painel);padding:16px 20px"><div class="meta" style="">TND-04</div><div style="font-size:32px;font-weight:600;line-height:1.1;margin-top:8px">Tendência 04</div></div><div class="a snip-p" style="left:880px;top:560px;width:360px;height:120px;border:3px solid var(--tinta);background:var(--bloco);color:var(--on-bloco);border-color:var(--bloco);padding:16px 20px"><div class="meta" style="color:var(--on-bloco)">TND-05</div><div style="font-size:32px;font-weight:600;line-height:1.1;margin-top:8px">Tendência 05</div></div><div class="a snip-p" style="left:1440px;top:700px;width:360px;height:120px;border:3px solid var(--tinta);background:var(--painel);padding:16px 20px"><div class="meta" style="">TND-06</div><div style="font-size:32px;font-weight:600;line-height:1.1;margin-top:8px">Tendência 06</div></div><div class="a" style="left:96px;top:930px;display:flex;gap:56px;align-items:center"><span style="display:flex;align-items:center;gap:16px"><svg width="80" height="12"><line x1="0" y1="6" x2="80" y2="6" stroke="var(--tinta)" stroke-width="3"/></svg><span class="meta">Reforça</span></span><span style="display:flex;align-items:center;gap:16px"><svg width="80" height="12"><line x1="0" y1="6" x2="80" y2="6" stroke="var(--verde)" stroke-width="5"/></svg><span class="meta">Relação em foco</span></span><span style="display:flex;align-items:center;gap:16px"><svg width="80" height="12"><line x1="0" y1="6" x2="80" y2="6" stroke="var(--alerta)" stroke-width="3" stroke-dasharray="14 10"/></svg><span class="meta">Tensiona</span></span><span style="display:flex;align-items:center;gap:16px"><svg width="80" height="12"><line x1="0" y1="6" x2="80" y2="6" stroke="var(--sinal)" stroke-width="11"/></svg><span class="meta">Caminho crítico</span></span><span style="display:flex;align-items:center;gap:16px"><span style="width:32px;height:20px;background:var(--bloco)"></span><span class="meta">Tendência-eixo</span></span></div>
</div>
```

---

## Layout: Citacao (`citacao`)

Grupo: Pessoas e imagens · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/citacao.html

Trecho de entrevista em `citacao` (Light), com a ideia-chave grifada em `sinal`, e a pessoa identificada embaixo com mini-foto chanfrada.

**Regras.** Até 3 linhas (≈ 200 caracteres). Um só grifo. Sem aspas decorativas gigantes: as aspas são do próprio texto. Se a pessoa pediu anonimato, troque nome por papel ("Executivo de segurança, banco médio") e a foto por um bloco `linha` com o código ENT.

**No Google Slides**
- Texto: Space Grotesk Light 24 pt. Grifo: selecione o trecho → *Cor de destaque* (marca-texto) → `sinal` #F6B400. A cor de destaque acompanha o texto quando você edita.
- Mini-foto: 45 × 56 pt, mesma máscara do Pessoa.

### HTML de exemplo

```html
<!-- slide: Citacao -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="citacao" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="hdr"><span class="meta">Dossiê prospectivo</span><span class="meta">Futuros da cibersegurança · dez 2026</span><span class="logos"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></span></div><div class="ftr"><span class="meta">Cap.01 — Escuta</span><span class="slash">//// // ///</span><span class="meta">08 / 48</span></div>
<div class="a lab t2" style="left:96px;top:200px">ENT-03 · trecho</div>
<div class="a cit" style="left:96px;top:280px;width:1500px">“[Trecho da entrevista em até três linhas, com <mark>a ideia-chave grifada</mark> em amarelo e o resto em leve.]”</div>
<div class="a" style="left:96px;top:700px;width:1728px;height:3px;background:var(--linha)"></div>
<div class="a snip-p dots" style="left:96px;top:760px;width:120px;height:150px;background-color:var(--linha)"></div>
<div class="a" style="left:248px;top:780px"><div style="font-size:44px;font-weight:600;line-height:1.05">Nome Sobrenome</div><div class="corpo t2" style="margin-top:12px">Cargo · Organização</div><div class="meta" style="margin-top:16px">Entrevista · nov 2026</div></div>
</div>
```

---

## Layout: Imagem (`imagem`)

Grupo: Pessoas e imagens · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/imagem.html

Imagem grande com canto inferior esquerdo recortado e legenda à direita: código IMG, frase, motivo, crédito.

**Tratamento de imagem.** Uma regra para todas: preto e branco de alto contraste, ou duotom `tinta` + `sinal` quando a imagem for a protagonista do capítulo. Nunca colorida "crua" ao lado de outra P&B. Crédito sempre.

**Como as imagens entram.** Mande os links ou arquivos; Claude trata (P&B ou duotom, recorte na proporção do layout, chanfro em PNG transparente) e coloca no slide. Formatos aceitos pelo Slides: PNG, JPG, GIF (SVG não).

**No Google Slides**
- Recortar → máscara: a forma *Snip Single Corner* recorta o canto superior direito. Para cortar outro canto, use *Snip Diagonal Corner* ou peça o PNG já recortado (girar a imagem gira a foto junto).
- Cruzes de canto "+" (grupo de duas linhas) fora da imagem, em `tinta-2`.

### HTML de exemplo

```html
<!-- slide: Imagem -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="imagem" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="hdr"><span class="meta">Dossiê prospectivo</span><span class="meta">Futuros da cibersegurança · dez 2026</span><span class="logos"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></span></div><div class="ftr"><span class="meta">Cap.02 — Sinais</span><span class="slash">//// // ///</span><span class="meta">17 / 48</span></div>
<div class="a snip-bl dots-b" style="left:96px;top:128px;width:1152px;height:832px;background-color:var(--bloco)"></div>
<div class="a meta" style="left:136px;top:168px;color:var(--on-bloco)">Frame 07 / 24 · imagem P&amp;B ou duotom</div>
<div class="a" style="left:136px;top:880px;background:var(--sinal);width:24px;height:24px"></div>
<div class="cross" style="left:1236px;top:116px"></div><div class="cross" style="left:84px;top:116px"></div><div class="cross" style="left:1236px;top:948px"></div>
<div class="a" style="left:1320px;top:200px;width:504px">
  <span class="tag">IMG-07</span>
  <div class="subt" style="margin-top:32px">O que a imagem mostra, em uma frase.</div>
  <div class="corpo t2" style="margin-top:24px">Por que ela está aqui: o sinal ou a tendência que ela materializa.</div>
  <div class="meta" style="margin-top:48px">Crédito: [autor / fonte] · [ano]</div>
</div>
</div>
```

---

## Layout: Pessoa (`pessoa`)

Grupo: Pessoas e imagens · Prévia: https://gira.guru/lab/assets/anbima-ds/exemplos/pessoa.html

Cartão de pessoa: foto 4:5 em P&B com o canto superior direito recortado, etiqueta-código sobreposta na base da foto, nome, cargo e contexto.

**O recorte.** Sempre o mesmo: retrato 4:5, rosto no terço superior, fundo neutro, preto e branco com contraste alto, canto superior direito chanfrado (`r-chanfro`). A etiqueta (ENT-01…) cobre a borda inferior esquerda da foto, metade dentro, metade fora. **Cor da etiqueta = perfil de quem fala (e só isso).** `sinal` = perfil 1, `verde` = perfil 2, `bloco` preto = perfil 3. Proposta de perfis: mercado (instituições associadas), especialistas (academia, consultoria, tecnologia), poder público e reguladores; confirmar com a lista real de entrevistados. Se duas pessoas do mesmo perfil aparecem lado a lado, repetem a cor; a ordem nunca é decorativa. A legenda "Cor da etiqueta = perfil" fica no slide sempre que houver pessoas. Se o deck não precisar distinguir perfis, todas as etiquetas ficam pretas.

**Variações.** 1 pessoa: foto 2× maior à esquerda + citação à direita (ver Citacao). 3 pessoas: este layout. 6 pessoas: grade 2 × 3, foto 105 × 131 pt, sem cargo, só nome + código.

**No Google Slides**
1. Inserir a foto → Recortar (ícone) → seta ao lado → Formas → *Snip Single Corner Rectangle*.
2. Ainda no recorte, arraste as alças pretas até a proporção 4:5 (136,5 × 171 pt no layout de 3).
3. Opções de formatação → Recolorir → escala de cinza (ou Ajustes → saturação). Contraste +20.
4. Etiqueta: retângulo `bloco` ou `sinal` + texto JetBrains Mono SemiBold 7 pt.

**Atalho.** Mande os links ou arquivos das fotos e Claude devolve PNGs já recortados (4:5, P&B, canto cortado com transparência), prontos para soltar no slide sem máscara.

### HTML de exemplo

```html
<!-- slide: Pessoa -->
<link rel="stylesheet" href="https://gira.guru/lab/assets/anbima-ds/anbima.css">
<div class="s" data-layout="pessoa" data-theme="papel" style="position:absolute;inset:0;background:var(--papel)">
<div class="hdr"><span class="meta">Dossiê prospectivo</span><span class="meta">Futuros da cibersegurança · dez 2026</span><span class="logos"><img src="https://gira.guru/lab/assets/anbima-ds/assets/anbima-logo.png" alt="ANBIMA"><img class="e" src="https://gira.guru/lab/assets/anbima-ds/assets/echos-logo.png" alt="ECHOS"></span></div><div class="ftr"><span class="meta">Cap.01 — Escuta</span><span class="slash">//// // ///</span><span class="meta">06 / 48</span></div>
<div class="a" style="left:96px;top:200px;width:500px">
  <div class="lab t2">Pessoas</div>
  <div class="subt" style="margin-top:24px">Quem a gente escutou</div>
  <div class="corpo t2" style="margin-top:32px">Até 3 por slide neste formato; 6 em grade 2 × 3 com fotos menores.</div>
  <div style="margin-top:56px;display:grid;row-gap:16px">
   <div class="meta" style="color:var(--tinta)">Cor da etiqueta = perfil</div>
   <div style="display:flex;gap:12px;align-items:center"><span style="width:28px;height:28px;background:var(--sinal)"></span><span class="meta">[Perfil 1] · mercado</span></div>
   <div style="display:flex;gap:12px;align-items:center"><span style="width:28px;height:28px;background:var(--verde)"></span><span class="meta">[Perfil 2] · especialistas</span></div>
   <div style="display:flex;gap:12px;align-items:center"><span style="width:28px;height:28px;background:var(--bloco)"></span><span class="meta">[Perfil 3] · poder público</span></div>
  </div>
</div>
<div class="a snip dots" style="left:680px;top:200px;width:364px;height:455px;background-color:var(--linha)"><span class="meta" style="position:absolute;left:16px;top:16px;color:var(--tinta)">Foto 4:5 · P&amp;B</span></div>
<div class="a" style="left:680px;top:619px"><span class="tag sin">ENT-01</span></div>
<div class="a" style="left:680px;top:690px;width:364px"><div style="font-size:44px;line-height:1.05;font-weight:600">Nome Sobrenome</div><div class="corpo t2" style="margin-top:12px">Cargo · Organização</div><div class="meta" style="margin-top:20px">Entrevista · nov 2026</div></div><div class="a snip dots" style="left:1068px;top:200px;width:364px;height:455px;background-color:var(--linha)"><span class="meta" style="position:absolute;left:16px;top:16px;color:var(--tinta)">Foto 4:5 · P&amp;B</span></div>
<div class="a" style="left:1068px;top:619px"><span class="tag ver">ENT-02</span></div>
<div class="a" style="left:1068px;top:690px;width:364px"><div style="font-size:44px;line-height:1.05;font-weight:600">Nome Sobrenome</div><div class="corpo t2" style="margin-top:12px">Cargo · Organização</div><div class="meta" style="margin-top:20px">Entrevista · nov 2026</div></div><div class="a snip dots" style="left:1456px;top:200px;width:364px;height:455px;background-color:var(--linha)"><span class="meta" style="position:absolute;left:16px;top:16px;color:var(--tinta)">Foto 4:5 · P&amp;B</span></div>
<div class="a" style="left:1456px;top:619px"><span class="tag sol">ENT-03</span></div>
<div class="a" style="left:1456px;top:690px;width:364px"><div style="font-size:44px;line-height:1.05;font-weight:600">Nome Sobrenome</div><div class="corpo t2" style="margin-top:12px">Cargo · Organização</div><div class="meta" style="margin-top:20px">Entrevista · nov 2026</div></div>
</div>
```

---

## CSS do tema (anbima.css)

```css
/* Tema "anbima" · Futuros da Cibersegurança (ANBIMA × ECHOS)
   Design system: https://gira.guru/lab/assets/anbima-ds/  ·  guia: https://gira.guru/lab/assets/anbima-ds/anbima-ds.md
   Tela 1920x1080 · Space Grotesk + JetBrains Mono · tudo replicável no Google Slides */
@font-face{font-family:"Space Grotesk";src:url("fonts/space-grotesk-latin-300-normal.woff2") format("woff2");font-weight:300;font-style:normal;font-display:block}
@font-face{font-family:"Space Grotesk";src:url("fonts/space-grotesk-latin-400-normal.woff2") format("woff2");font-weight:400;font-style:normal;font-display:block}
@font-face{font-family:"Space Grotesk";src:url("fonts/space-grotesk-latin-500-normal.woff2") format("woff2");font-weight:500;font-style:normal;font-display:block}
@font-face{font-family:"Space Grotesk";src:url("fonts/space-grotesk-latin-600-normal.woff2") format("woff2");font-weight:600;font-style:normal;font-display:block}
@font-face{font-family:"Space Grotesk";src:url("fonts/space-grotesk-latin-700-normal.woff2") format("woff2");font-weight:700;font-style:normal;font-display:block}
@font-face{font-family:"JetBrains Mono";src:url("fonts/jetbrains-mono-latin-400-normal.woff2") format("woff2");font-weight:400;font-style:normal;font-display:block}
@font-face{font-family:"JetBrains Mono";src:url("fonts/jetbrains-mono-latin-500-normal.woff2") format("woff2");font-weight:500;font-style:normal;font-display:block}
@font-face{font-family:"JetBrains Mono";src:url("fonts/jetbrains-mono-latin-600-normal.woff2") format("woff2");font-weight:600;font-style:normal;font-display:block}
:root,[data-theme="papel"]{--papel:#ffffff;--painel:#ffffff;--amarelo-claro:#fff4c7;--verde-claro:#edf5d3;--bloco:#111214;--on-bloco:#f2f1ec;--tinta:#111214;--tinta-2:#5c5e63;--linha:#d6d8db;--grade:#e2e4e7;--dado-base:#b4b7bc;--anbima-cinza:#4e4e4e;--anbima-amarelo:#f6b400;--anbima-verde:#8ab418;--anbima-azul:#0084d2;--alerta:#e8384f;--sinal:var(--anbima-amarelo);--on-sinal:#111214;--verde:var(--anbima-verde);--mundo-ordem:var(--anbima-azul);--mundo-brasilis:var(--anbima-verde);--mundo-estrangeira:var(--anbima-amarelo);--mundo-fora:var(--alerta);--font-display:"Space Grotesk",Arial,sans-serif;--font-mono:"JetBrains Mono","Courier New",monospace}
[data-theme="terminal"]{--papel:#0e0f11;--painel:#17181b;--amarelo-claro:#2b2510;--verde-claro:#1d2710;--bloco:#f2f1ec;--on-bloco:#111214;--tinta:#f2f1ec;--tinta-2:#9a9ca1;--linha:#33353a;--grade:#222428;--dado-base:#55575c;--anbima-cinza:#4e4e4e;--anbima-amarelo:#f6b400;--anbima-verde:#8ab418;--anbima-azul:#0084d2;--alerta:#e8384f;--sinal:var(--anbima-amarelo);--on-sinal:#111214;--verde:var(--anbima-verde);--mundo-ordem:var(--anbima-azul);--mundo-brasilis:var(--anbima-verde);--mundo-estrangeira:var(--anbima-amarelo);--mundo-fora:var(--alerta)}

.s{position:absolute;left:0;top:0;width:1920px;height:1080px;background:var(--papel);color:var(--tinta);font-family:var(--font-display);overflow:hidden}
.s *{box-sizing:border-box}
.a{position:absolute}
.m{font-family:var(--font-mono)}
.lab{font-family:var(--font-mono);font-weight:500;font-size:20px;line-height:1.2;letter-spacing:.08em;text-transform:uppercase}
.meta{font-family:var(--font-mono);font-size:16px;line-height:1.25;letter-spacing:.04em;text-transform:uppercase;color:var(--tinta-2)}
.dado{font-family:var(--font-mono);font-weight:500;font-size:24px;line-height:1.2}
.tag{display:inline-block;font-family:var(--font-mono);font-weight:600;font-size:18px;line-height:1;letter-spacing:.1em;text-transform:uppercase;padding:10px 14px;border:3px solid var(--tinta);color:var(--tinta)}
.tag.sol{background:var(--bloco);color:var(--on-bloco);border-color:var(--bloco)}
.tag.sin{background:var(--sinal);color:var(--on-sinal);border-color:var(--sinal)}
.tag.ale{background:var(--alerta);color:var(--on-sinal);border-color:var(--alerta)}
.display{font-size:144px;line-height:.92;font-weight:700;letter-spacing:-.03em}
.titulo{font-size:88px;line-height:.98;font-weight:600;letter-spacing:-.02em}
.subt{font-size:56px;line-height:1.05;font-weight:500;letter-spacing:-.01em}
.corpo-g{font-size:36px;line-height:1.3}
.corpo{font-size:28px;line-height:1.35}
.num{font-size:120px;line-height:.9;font-weight:700;letter-spacing:-.03em}
.mega{font-size:360px;line-height:.85;font-weight:700;letter-spacing:-.04em}
.cit{font-size:64px;line-height:1.1;font-weight:300;letter-spacing:-.01em}
.t2{color:var(--tinta-2)}
.snip{clip-path:polygon(0 0,calc(100% - 40px) 0,100% 40px,100% 100%,0 100%)}
.snip-bl{clip-path:polygon(0 0,100% 0,100% 100%,40px 100%,0 calc(100% - 40px))}
.snip-d{clip-path:polygon(40px 0,100% 0,100% calc(100% - 40px),calc(100% - 40px) 100%,0 100%,0 40px)}
.snip-p{clip-path:polygon(0 0,calc(100% - 16px) 0,100% 16px,100% 100%,0 100%)}
.bar-snip{clip-path:polygon(0 0,100% 0,calc(100% - 16px) 100%,0 100%)}
.dots{background-image:radial-gradient(circle,var(--grade) 3px,transparent 3.5px);background-size:48px 48px;background-position:0 0}
.dots-b{background-image:radial-gradient(circle,var(--tinta-2) 2.5px,transparent 3px);background-size:48px 48px}
.cross{position:absolute;width:24px;height:24px}
.cross:before,.cross:after{content:"";position:absolute;background:var(--tinta-2)}
.cross:before{left:10.5px;top:0;width:3px;height:24px}
.cross:after{top:10.5px;left:0;height:3px;width:24px}
.hdr{position:absolute;left:96px;right:96px;top:40px;display:flex;justify-content:space-between;padding-bottom:16px;border-bottom:3px solid var(--linha)}
.ftr{position:absolute;left:96px;right:96px;bottom:40px;display:flex;justify-content:space-between;align-items:center}
.slash{font-family:var(--font-mono);font-size:16px;letter-spacing:.2em;color:var(--tinta-2)}
.no{position:absolute;width:24px;height:24px;border:3px solid var(--tinta);border-radius:50%;background:var(--papel)}
.ln{position:absolute;background:var(--tinta)}
mark{background:var(--sinal);color:var(--on-sinal);padding:0 6px}
.tag.ver{background:var(--verde);color:var(--on-sinal);border-color:var(--verde)}
.cb{background:var(--tinta);padding:3px;clip-path:polygon(0 0,calc(100% - 40px) 0,100% 40px,100% 100%,0 100%)}
.cb>.in{height:100%;clip-path:polygon(0 0,calc(100% - 39px) 0,100% 39px,100% 100%,0 100%)}
.cruz{position:absolute;overflow:hidden}
.cruz i{position:absolute;left:-30%;width:160%;top:50%;margin-top:calc(var(--t) / -2);height:var(--t)}
.cruz .v{background:var(--verde);transform:rotate(-32deg)}
.cruz .y{background:var(--sinal);transform:rotate(32deg)}
.hdr{align-items:flex-end}
.logos{display:flex;align-items:center;gap:24px}
.logos img{height:40px;display:block}
.logos img.e{height:22px}
[data-theme="terminal"] .logos img{background:#ffffff;padding:8px 12px;box-sizing:content-box;height:28px}
[data-theme="terminal"] .logos img.e{height:16px;padding:14px 12px}
.echos{display:inline-flex;align-items:center;height:40px;padding:0 14px;border:3px dashed var(--tinta-2);font-family:var(--font-mono);font-size:14px;letter-spacing:.08em;color:var(--tinta-2)}


.man{font-size:240px;line-height:.86;font-weight:700;letter-spacing:-.05em;text-transform:uppercase}
.selo{position:absolute;display:flex;align-items:center;gap:28px;background:var(--papel);padding:18px 24px;border:3px solid var(--tinta)}
.selo img{height:44px;display:block}.selo img.e{height:24px}
.bk{position:absolute;clip-path:polygon(0 0,100% 0,100% 100%,40px 100%,0 calc(100% - 40px))}
.vl{position:absolute;top:0;width:3px;height:1080px;background:var(--tinta)}

```
