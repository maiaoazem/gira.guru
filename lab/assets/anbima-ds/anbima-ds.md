# ANBIMA · Futuros da Cibersegurança — design system de slides

> Para Google Slides e PowerPoint. Página: https://gira.guru/lab/assets/anbima-ds/ · Modelo com os 24 layouts: https://gira.guru/lab/assets/anbima-ds/anbima-modelo-24-layouts.pptx · Skill para IA: https://gira.guru/lab/assets/anbima-ds/anbima-slides.zip

**Sem IA:** abra o modelo no Google Slides (Drive › Novo › Upload do arquivo › Abrir com Google Slides), duplique o layout que precisa e troque os textos. Cada layout abaixo traz as regras e a receita para montar à mão.

**Com IA (ChatGPT, Gemini, Claude):** carregue a skill `anbima-slides` e peça pelo nome do layout ("quero um capitulobloco para o capítulo 03 · Leituras"). A IA monta os slides com o script da skill e devolve um .pptx pronto para abrir no Google Slides.

Fontes: Space Grotesk e JetBrains Mono, do Google Fonts (já disponíveis no Google Slides; para o PowerPoint, instale-as de fonts.google.com).


Design system do deck final da Frente de Futuros da Cibersegurança (ANBIMA × ECHOS). A entrega é um **Google Slides editável** (ou PowerPoint): tudo aqui é feito com formas nativas e fontes do Google, sem quebrar o visual. As medidas em px se referem a uma tela de referência de 1920 × 1080; no Google Slides use os valores em pt.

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

| token | claro | escuro | uso |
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

### Tipografia (tela de referência 1920 px → Google Slides: pt = px × 0,375)

| estilo | px | pt | família · peso | uso |
| --- | --- | --- | --- | --- |
| `numero-mega` | 360 | 135 | Space Grotesk 700 | Número-herói e número de capítulo. Slides: 135 pt, Bold. |
| `manchete` | 240 | 90 | Space Grotesk 700 | Manchete dos slides em bloco (capítulo, transição). CAIXA ALTA, número + ponto + palavra. Slides: 90 pt, Bold. |
| `display` | 144 | 54 | Space Grotesk 700 | Título de capa e de capítulo. Slides: 54 pt, Bold, espaçamento 0,9. |
| `numero` | 120 | 45 | Space Grotesk 700 | Números em grade (2 a 4 por slide). Slides: 45 pt, Bold. |
| `titulo` | 88 | 33 | Space Grotesk 600 | Título de slide de conteúdo, até 3 linhas. Slides: 33 pt, SemiBold. |
| `subtitulo` | 56 | 21 | Space Grotesk 500 | Nome de tendência, de pessoa, de cenário; frase-tese. Slides: 21 pt, Medium. |
| `citacao` | 64 | 24 | Space Grotesk 300 | Trecho de entrevista. Slides: 24 pt, Light. |
| `corpo-g` | 36 | 13.5 | Space Grotesk 400 | Texto principal de slide. Slides: 13,5 pt. |
| `corpo` | 28 | 10.5 | Space Grotesk 400 | Apoio, descrições em cartões. Slides: 10,5 pt. Menor que isto não entra. |
| `dado` | 24 | 9 | JetBrains Mono 500 | Valores em gráfico, rótulos de barra, tabelas. Slides: 9 pt, Medium. |
| `rotulo` | 20 | 7.5 | JetBrains Mono 500 | Kicker acima de títulos, nomes de campo. CAIXA ALTA. Slides: 7,5 pt, Medium, espaçamento +8%. |
| `tag` | 18 | 6.75 | JetBrains Mono 600 | Texto de etiqueta (dentro de caixa). CAIXA ALTA. Slides: 7 pt, SemiBold. |
| `meta` | 16 | 6 | JetBrains Mono 400 | Cabeçalho/rodapé do sistema, fonte, crédito, códigos. CAIXA ALTA. Slides: 6 pt. Nunca conteúdo que precise ser lido em voz alta. |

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
| `capitulobloco` (CapituloBloco) | Abertura e destaque | Entrada de capítulo em amarelo |
| `capadividida` (CapaDividida) | Abertura e destaque | Entrada de recorte: metade verde, metade diagrama |
| `transicao` (Transicao) | Abertura e destaque | Fecho de capítulo com seta para o próximo |
| `numeroescala` (NumeroEscala) | Abertura e destaque | Dado em destaque sobre escala, fundo preto |
| `numerosescada` (NumerosEscada) | Abertura e destaque | Ranking em blocos descendentes |
| `numerosfaixas` (NumerosFaixas) | Abertura e destaque | Três números em faixas inteiras |
| `colunasbloco` (ColunasBloco) | Abertura e destaque | Série em colunas cheias |
| `jornada` (Jornada) | Abertura e destaque | Jornada em raias (atores × etapas) |
| `capa` (Capa) | Estrutura | Capa do deck |
| `capitulo` (Capitulo) | Estrutura | Capa de capítulo (tema terminal) |
| `texto` (Texto) | Estrutura | Slide de texto |
| `grade` (Grade) | Estrutura | Grade 12 colunas e margens |
| `sistema` (Sistema) | Estrutura | Etiquetas, códigos e ornamentos |
| `numeroheroi` (NumeroHeroi) | Números | Um número em destaque |
| `gradenumeros` (GradeNumeros) | Números | Dois a quatro números |
| `graficobarras` (GraficoBarras) | Números | Gráfico de barras desenhado com formas |
| `medidor` (Medidor) | Números | Três medidores para atributos |
| `cartaosinal` (CartaoSinal) | Sinais e tendências | Cartão de sinal (até 3 por slide) |
| `clustertendencia` (ClusterTendencia) | Sinais e tendências | Sinais agrupados geram tendência |
| `maparelacoes` (MapaRelacoes) | Sinais e tendências | Mapa de relações entre tendências |
| `cenarios` (Cenarios) | Sinais e tendências | Matriz dos quatro mundos |
| `pessoa` (Pessoa) | Pessoas e imagens | Pessoas com foto recortada |
| `citacao` (Citacao) | Pessoas e imagens | Trecho de entrevista |
| `imagem` (Imagem) | Pessoas e imagens | Imagem com legenda de sistema |

---

## Layout: CapituloBloco (`capitulobloco`)

Abertura e destaque · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/capitulobloco.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/capitulobloco.pptx

Entrada de capítulo em bloco amarelo cheio: manchete gigante "02.SINAIS" e os subtemas do capítulo em quatro cartões pretos chanfrados.

**Lógica de cor.** Amarelo cheio = capítulo (entrada e saída, ver Transicao). Verde cheio = recorte dentro do capítulo (ver CapaDividida). Preto cheio = dado em destaque (ver NumeroEscala). Não troque: o público aprende a ler a cor como "onde estou".

**Regras.** Manchete em `manchete` (CAIXA ALTA, número + ponto + palavra, sem espaço). 2 a 4 cartões; número do subtema em `sinal` sobre preto. Logos dentro do selo branco (as cores do logo ANBIMA somem no amarelo).

**No Google Slides**
- Fundo: Slide → Mudar plano de fundo → cor `sinal` #F6B400.
- Manchete: Space Grotesk Bold 90 pt, CAIXA ALTA, espaçamento entre linhas 0,86. O Slides não tem controle de espaçamento entre letras: a fonte em Bold já fecha bem; se precisar, use 84 pt.
- Cartões: *Snip Single Corner Rectangle* 155 × 135 pt `bloco`, sem borda. Distribuir horizontalmente.
- Selo: retângulo branco com borda peso 1 `tinta` + os dois PNGs dentro (ANBIMA 16,5 pt de altura, ECHOS 9 pt). Guarde o selo agrupado no mestre.

---

## Layout: CapaDividida (`capadividida`)

Abertura e destaque · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/capadividida.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/capadividida.pptx

Entrada de recorte (subseção dentro de um capítulo): metade esquerda em verde cheio com o título, metade direita branca com um diagrama de linhas (círculos que se cruzam, nós com as letras STEEP, losangos amarelos nas interseções que importam) ou uma imagem.

**Quando usar.** Para abrir um recorte, uma pergunta, um agrupamento de tendências. Verde cheio = recorte, sempre.

**Metade direita, três opções.** (1) Diagrama de interseção, como no exemplo: até 3 círculos, até 5 nós. (2) Imagem P&B sangrando até a borda. (3) Um número grande em `tinta`. Nunca texto corrido.

**No Google Slides**
- Retângulo `verde` #8AB418 de 360 × 405 pt colado à esquerda.
- Círculos: elipses sem preenchimento, borda peso 1 `tinta`, maiores que o slide; o que passa da borda é cortado na apresentação. Para cortar no meio do slide (não invadir o verde), coloque o retângulo verde por cima (Organizar → Trazer para frente).
- Nós: elipse 22,5 pt branca com borda peso 1 + letra JetBrains Mono SemiBold 9 pt. Losangos: quadrado `sinal` 6,75 pt girado 45°.

---

## Layout: Transicao (`transicao`)

Abertura e destaque · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/transicao.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/transicao.pptx

Fecho de capítulo: fundo amarelo, "A SEGUIR" e a manchete do próximo capítulo, com uma seta preta grossa atravessando o slide.

**Regras.** Só entre capítulos (amarelo = capítulo). Um por capítulo, no máximo. A seta sempre aponta para a direita.

**No Google Slides**
- Seta: três retângulos `bloco`: haste 472 × 36 pt; duas pernas 36 × 120 pt giradas +45° e −45°, encostadas na ponta. Agrupe. (A forma "Seta para a direita" do Slides tem proporções diferentes; prefira os retângulos.)
- Manchete como em CapituloBloco.

---

## Layout: NumeroEscala (`numeroescala`)

Abertura e destaque · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/numeroescala.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/numeroescala.pptx

Um dado em destaque, gigante, sobre fundo preto, com uma régua 0–100 na margem esquerda e uma linha tracejada amarela na altura do valor.

**Lógica de cor.** Preto cheio = dado em destaque (o terceiro tipo de slide em bloco, ao lado do amarelo de capítulo e do verde de recorte). A linha amarela marca o valor na régua; é o único amarelo.

**Regras.** Um por capítulo no máximo: é o "momento uau". Número em Space Grotesk Regular. Dado de apoio com fio-guia em mono, à direita.

**No Google Slides**
- Fundo `papel` do tema escuro #0E0F11 (use o layout Capítulo).
- Régua: 11 caixas de texto JetBrains Mono 9 pt, `tinta-2`, distribuídas na vertical.
- Linha: peso 2, traço tracejado, `sinal`, na altura do valor (valor × altura da régua).
- Número: Space Grotesk Regular 195 pt; "%" a 68 pt.

---

## Layout: NumerosEscada (`numerosescada`)

Abertura e destaque · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/numerosescada.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/numerosescada.pptx

Ranking de até três números em blocos que descem em escada, cada um com o canto inferior esquerdo recortado; fios verticais marcam as colunas e o título ocupa o vazio abaixo do primeiro bloco.

**Lógica de cor (ordinal).** Em toda série de blocos coloridos, a ordem é sempre preto → verde → amarelo = 1º → 2º → 3º. O mesmo vale para NumerosFaixas. Não use essa sequência fora de rankings.

**Regras.** Número em Space Grotesk Regular (não Bold): o tamanho já faz o peso. Unidade "(%)" pequena em mono, no alto. A altura do bloco não precisa ser proporcional ao valor: é a posição que desce.

**No Google Slides**
- Blocos: forma *Snip Single Corner Rectangle* girada 270° (o corte vai para baixo à esquerda) 216 × 174 pt; cores `bloco`, `verde`, `sinal`.
- Fios: linhas verticais peso 1 `linha` de cima a baixo do slide.
- Número: Space Grotesk Regular 90 pt.

---

## Layout: NumerosFaixas (`numerosfaixas`)

Abertura e destaque · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/numerosfaixas.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/numerosfaixas.pptx

Três números em faixas que ocupam a largura toda do slide (preto, branco, verde), com um degrau chanfrado na borda direita entre as faixas e os números escalonados para a direita.

**Lógica de cor.** Mesma ordem ordinal de NumerosEscada: preto → (branco) → verde, de cima para baixo, do mais importante ao complementar. O amarelo fica de fora para poder marcar, se precisar, um único destaque (uma etiqueta `sinal`).

**Regras.** Número com "+" ou unidade em tamanho menor, Light. Rótulo em `corpo-g`, até três linhas. Etiqueta de contexto com contorno e cantos recortados em diagonal.

**No Google Slides**
- Faixas: retângulos 720 × 135 pt. Para o degrau, use *Snip Single Corner Rectangle* girada 90° (corte no canto inferior direito) nas duas primeiras faixas, uma sobre a outra.
- Etiqueta: *Snip Diagonal Corner* com borda peso 1 e texto JetBrains Mono 9 pt.
- Número: Space Grotesk Regular 105 pt.

---

## Layout: ColunasBloco (`colunasbloco`)

Abertura e destaque · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/colunasbloco.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/colunasbloco.pptx

Série de 3 a 6 valores em colunas cheias que sangram pela base do slide: trilho claro até o topo (100%), preenchimento sólido até o valor, número grande dentro do preenchimento e rótulo no pé.

**Lógica de cor.** Série em `verde` com trilho `verde-claro`. A coluna que é a leitura em `sinal` com trilho `amarelo-claro`. Uma só.

**Regras.** Escala 0–100 (porcentagens) ou normalizada ao maior valor, dito no texto de contexto. Número em Space Grotesk Regular. Sem eixo, sem grade.

**No Google Slides**
- Para cada coluna, dois retângulos de 124 pt de largura: trilho com 255 pt de altura colado à base, preenchimento com altura = valor × 255 pt, alinhado pela base.
- Número: Space Grotesk Regular 42 pt; rótulo 15 pt Medium.

---

## Layout: Jornada (`jornada`)

Abertura e destaque · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/jornada.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/jornada.pptx

Fluxo em raias: colunas = atores (instituição, fornecedor, regulador…), faixas horizontais cheias = etapas. Serve para jornadas de incidente, cadeias de resposta, como um cenário se desdobra.

**Lógica de cor (com legenda no slide).** Faixa amarela = evento (o que dispara). Faixa verde = ação (o que cada ator faz, com setas →). Bloco preto = desfecho. Linhas das raias e a seta de retorno em `tinta`.

**Regras.** 2 a 4 atores; 1 evento; até 4 ações; 1 desfecho. Texto curto: verbos na faixa verde.

**No Google Slides**
- Raias: linhas verticais peso 1 `tinta`, 285 pt de altura; nome do ator em Space Grotesk Medium 13,5 pt no topo.
- Faixas: retângulos que atravessam as raias (enviar para trás das linhas).
- Retorno: *Conector em cotovelo* com ponta de seta, preso aos pontos das formas.

---

## Layout: Capa (`capa`)

Estrutura · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/capa.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/capa.pptx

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

---

## Layout: Capitulo (`capitulo`)

Estrutura · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/capitulo.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/capitulo.pptx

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

---

## Layout: Texto (`texto`)

Estrutura · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/texto.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/texto.pptx

Slide de leitura: título-tese à esquerda (colunas 1–5), parágrafo e lista numerada à direita (colunas 7–12), coluna 6 vazia como respiro.

**Regras.** Título `titulo` em até 3 linhas; parágrafo `corpo-g` em até 4; lista com no máximo 3 itens numerados em `dado` cor `tinta-2`. Fonte sempre em `meta` no pé. Pelo menos 40% do slide vazio.

**No Google Slides**
- Caixa da esquerda: x 0,5 pol, largura 3,68 pol. Caixa da direita: x 5,06 pol, largura 4,44 pol (colunas 7–12).
- Lista: em vez de marcador, use números escritos em JetBrains Mono (marcadores do Slides puxam a fonte do texto).
- Cruzes "+" de canto: duas linhas peso 1 de 9 pt, agrupadas (Ctrl+Alt+G). Guarde uma no mestre para copiar.

---

## Layout: Grade (`grade`)

Estrutura · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/grade.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/grade.pptx

Grade de 12 colunas no canvas 1920 × 1080: margem 96, coluna 122, gutter 24. Todo layout encaixa aqui.

**No Google Slides**
- Exibir → Guias → Editar guias: verticais em 0,5 pol e 9,5 pol; horizontais em 0,5 pol e 5,125 pol. Adicione verticais nas colunas 5/6 e 6/7 (≈ 3,68 e 5,06 pol), que são as divisões mais usadas (texto à esquerda, conteúdo à direita).
- Coloque as guias no mestre para valerem em todos os slides.

---

## Layout: Sistema (`sistema`)

Estrutura · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/sistema.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/sistema.pptx

O "desenho de sistema" que dá a cara técnica ao deck: etiquetas, códigos, cruzes de registro, linha de circuito com nó, barras /// , progresso em segmentos, código de barras e as formas recortadas do Slides.

**Dosagem (o minimalismo).** No máximo 3 ornamentos por slide além do cabeçalho e do rodapé. Ornamento nunca carrega informação nova; ele enquadra. Se o slide já tem um gráfico ou mapa, só cabeçalho e rodapé.

**Cruzamento amarelo × verde.** A assinatura do sistema, tirada do logo ANBIMA: duas faixas, verde por baixo e amarelo por cima, cruzando em X. Aparece na capa, nas capas de capítulo e, como faixa verde|amarelo, no topo dos blocos de tendência. No Slides: dois retângulos longos girados +32° e −32° (Organizar → Girar → ou campo de rotação em Opções de formatação), verde enviado para trás, recortados por um retângulo da cor do fundo se precisar conter.

**Fundos claros.** `amarelo-claro` e `verde-claro` pintam cartões e áreas, sempre com contorno `tinta` (o fundo do slide é branco, então cartão branco sem contorno some).

**Etiquetas.** Contorno = categoria neutra. Sólida (`bloco`) = classificação (STEEP, códigos). `verde` = cluster. `sinal` = destaque, uma por slide. `alerta` = risco. Quando a cor da etiqueta codifica algo (horizonte, perfil), o slide traz a legenda. Texto sempre JetBrains Mono SemiBold CAIXA ALTA.

**Cabeçalho e rodapé (em todo slide de conteúdo).** Régua superior: DOSSIÊ PROSPECTIVO · FUTUROS DA CIBERSEGURANÇA · DEZ 2026 e, à direita, os logos ANBIMA e ECHOS (15 pt de altura) sobre linha `linha`. Rodapé: capítulo à esquerda, "//// // ///" ao centro, página à direita. Coloque os dois no layout-mestre do Slides para não repetir.

**No Google Slides**
- Formas recortadas: Inserir → Forma → Formas → linha das *Snip…* (canto recortado único, mesmo lado, diagonal). O losango amarelo ajusta o tamanho do corte.
- Código de barras e grade de pontos: PNGs transparentes no grupo Ornamentos dos assets (versão tinta para fundo claro, papel para fundo escuro).

---

## Layout: NumeroHeroi (`numeroheroi`)

Números · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/numeroheroi.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/numeroheroi.pptx

Um número que ocupa o slide: `numero-mega` à esquerda, barra amarela dizendo o que ele mede, frase-sentido à direita e um trilho 0–100 no pé.

**Regras.** Um número por slide. A unidade (%, ×, R$) vai a 45% do tamanho do número. O amarelo aparece uma vez em grande (barra-rótulo) e uma em pequeno (marcador do trilho). Fonte obrigatória.

**No Google Slides**
- Número: Space Grotesk Bold 135 pt; selecione só o "%" e mude para 60 pt.
- Barra-rótulo: retângulo `sinal` sem borda + texto JetBrains Mono 7,5 pt CAIXA ALTA cor `on-sinal`.
- Trilho: linha peso 1 `linha` com largura total; por cima retângulo `tinta` de 4,5 pt de altura com largura = valor × 648 pt; quadrado `sinal` 9 × 9 pt na ponta.

---

## Layout: GradeNumeros (`gradenumeros`)

Números · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/gradenumeros.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/gradenumeros.pptx

Grade de 2 a 4 números, cada um sob um traço forte; o que é a notícia ganha o bloco `sinal`.

**Regras.** Colunas de largura igual na grade de 12 (4 números = 3 colunas cada). Traço `traco-forte` em `tinta` no topo de cada coluna. No máximo um bloco amarelo. Rótulo do número em `corpo` até 2 linhas.

**No Google Slides**
- Traço: linha peso 4 (ou retângulo de 4 pt de altura) `tinta`.
- Número: Space Grotesk Bold 45 pt. Rótulo: Space Grotesk 10,5 pt `tinta-2`.
- Destaque: retângulo `sinal` atrás da coluna, enviado para trás (Ctrl+Seta para baixo).
- Distribuir: selecione as colunas → Organizar → Distribuir → Horizontalmente.

---

## Layout: GraficoBarras (`graficobarras`)

Números · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/graficobarras.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/graficobarras.pptx

Barras horizontais desenhadas com retângulos: base `dado-base`, uma barra `sinal` com a leitura, uma barra `verde` opcional como referência (o maior valor, a média, o Brasil vs. o mundo), valores em mono na ponta, sem grade nem legenda.

**Por que formas e não gráfico do Sheets.** Formas mantêm a fonte e as cores exatas e são editáveis na hora. Gráfico vinculado ao Sheets só para séries longas (mais de 8 itens) ou linhas no tempo; nesse caso: fonte JetBrains Mono, sem linhas de grade, série principal `tinta`, destaque `sinal`, legenda desligada e rótulos de dados ligados.

**Regras.** Ordene do maior ao menor (exceto escalas ordinais). Rótulo da categoria em `dado` à esquerda do eixo. Eixo = traço `traco-medio` em `tinta`. No máximo uma barra amarela e uma verde.

**No Google Slides**
- Barra: retângulo de 27 pt de altura; largura = valor ÷ maior valor × 270 pt.
- Claude pode gerar as larguras exatas em pt a partir da tabela de números.

---

## Layout: Medidor (`medidor`)

Números · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/medidor.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/medidor.pptx

Três medidores feitos só de retângulos, para atributos de sinais e tendências: A barra chanfrada (porcentagem), B trilho com marcador (posição numa escala), C segmentos (nota 0–10).

**Cor.** Barras e trilhos em preto. O verde aparece só nos segmentos (C), que é onde a contagem precisa saltar aos olhos. Etiqueta STEEP sólida preta.

**Quando usar.** A para 1–3 porcentagens dentro de um cartão; B para 3–6 atributos qualitativos (impacto, proximidade, certeza); C para notas de oficina (votação, priorização).

**No Google Slides**
- A: forma *Snip Same Side Corner Rectangle* girada, ou um retângulo + triângulo retângulo 6 × 18 pt colado na ponta. Preenchimento `bloco`, rótulo `on-bloco`. Largura = valor × largura total.
- B: linha peso 1 `linha` + quadrado `tinta` 9 × 9 pt; para mover o valor, arraste o quadrado (use Organizar → Centralizar verticalmente com a linha).
- C: 10 quadrados 15 × 15 pt distribuídos; pinte os N primeiros de `verde`, o resto de `linha`.
- O cartão em volta: canto recortado, borda peso 1 `tinta`, fundo branco.

---

## Layout: CartaoSinal (`cartaosinal`)

Sinais e tendências · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/cartaosinal.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/cartaosinal.pptx

A unidade básica do método: um sinal num cartão chanfrado com contorno preto, cujo fundo indica o horizonte (H1 amarelo-claro, H2 verde-claro, H3 branco), com código, domínio STEEP, imagem, nome e três atributos em trilho.

**Anatomia (de cima para baixo).** Ano em `meta` + etiqueta STEEP sólida preta (S, T, E, E, P) · imagem 16:9 em P&B com o código do sinal (SNL-000) no canto · nome em até 2 linhas · Intensidade, Impacto, Certeza (trilhos do Medidor B) · Horizonte H1/H2/H3 (o mais próximo leva `sinal`).

**Cor do cartão = horizonte (e só isso).** H1 curto prazo → `amarelo-claro` + etiqueta `sinal`. H2 médio prazo → `verde-claro` + etiqueta `verde`. H3 longo prazo → `painel` branco + etiqueta de contorno. Contorno `traco-fino` em `tinta`, sempre. A legenda "Cor do cartão = horizonte" fica no pé do slide toda vez que houver cartões. O domínio STEEP NÃO tem cor: é a etiqueta sólida preta com a letra (S, T, E, E, P). A imagem fica num quadro branco com contorno.

**Regras.** Até 3 cartões por slide; 6 vira duas linhas de 3 em escala 0,5 (cartão de catálogo). Domínio STEEP é letra, não cor. Código único e estável: SNL-000 sinais, CLU-0 clusters, TND-00 tendências, CEN-0 cenários, ENT-00 entrevistas, IMG-00 imagens.

**No Google Slides**
- Forma *Snip Single Corner Rectangle* 210 × 296 pt, borda peso 1 `tinta`, preenchimento conforme o horizonte: H1 #FFF4C7, H2 #EDF5D3, H3 #FFFFFF. Monte um, agrupe e duplique (Ctrl+D); gutter 9 pt.
- Imagem: inserir → Recortar para 16:9; Opções de formatação → Ajustes → saturação mínima, ou receba o PNG tratado.

---

## Layout: ClusterTendencia (`clustertendencia`)

Sinais e tendências · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/clustertendencia.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/clustertendencia.pptx

Mostra a síntese do método: sinais (quadrados) dentro de clusters (caixas tracejadas, fundo branco) convergem por conectores em ângulo para uma tendência (bloco preto chanfrado com a faixa verde + amarelo no topo).

**Leitura visual.** Quadrado pequeno `tinta` = sinal. Caixa tracejada `tinta`, fundo branco, etiqueta `verde` = cluster (o verde fica só na etiqueta). Bloco `bloco` com faixa verde|amarelo e etiqueta `sinal` = tendência (o verde do agrupamento encontra o amarelo da síntese). O ponto amarelo onde os conectores se encontram é a síntese.

**Regras.** Esquerda → direita (do dado para a ideia). Até 3 clusters, até 4 sinais por cluster; acima disso, mostre só os códigos e leve a lista completa para o anexo.

**No Google Slides**
- Cluster: retângulo sem preenchimento (fundo branco), borda peso 1 tracejada (Tipo de traço) cor `tinta`; etiqueta `verde` sobre a borda superior.
- Faixa da tendência: dois retângulos 4,5 pt de altura lado a lado, `verde` e `sinal`, colados no topo do bloco.
- Conectores: Linha → *Conector em cotovelo* (elbow connector). Prenda nos pontos de conexão das formas (os pontos azuis): ao mover a forma, a linha acompanha. Ponta de seta só no destino.
- Nó de síntese: elipse 9 × 9 pt `sinal` com borda `tinta` peso 1.

---

## Layout: MapaRelacoes (`maparelacoes`)

Sinais e tendências · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/maparelacoes.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/maparelacoes.pptx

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

---

## Layout: Cenarios (`cenarios`)

Sinais e tendências · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/cenarios.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/cenarios.pptx

Matriz 2 × 2 com os quatro mundos do Workshop 2 (Ordem e Progresso, Terra Brasilis, Terra Estrangeira, Fora de Ordem), cada um com sua cor `mundo-*`.

**Cores dos mundos (proposta, confirmar).** Tiradas das três cores do logo ANBIMA + `alerta`: Ordem e Progresso `mundo-ordem` (azul), Terra Brasilis `mundo-brasilis` (verde), Terra Estrangeira `mundo-estrangeira` (amarelo), Fora de Ordem `mundo-fora` (alerta). Posição nos quadrantes segue os eixos reais do W2: troque os placeholders dos polos.

**Regras.** A cor do mundo aparece como quadrado-chave (15 × 15 pt), faixa fina ou fundo de capa do mundo, sempre com texto em `tinta`. Na seção de cenários o destaque amarelo dá lugar à tinta, para o amarelo significar só Terra Estrangeira.

**No Google Slides**
- Eixos: linhas peso 2 `tinta`. Rótulos dos polos: JetBrains Mono 6 pt com setas Unicode (← → ↑ ↓).
- Para um slide por mundo, use o layout Capitulo trocando o número por um quadrado grande na cor do mundo.

---

## Layout: Pessoa (`pessoa`)

Pessoas e imagens · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/pessoa.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/pessoa.pptx

Cartão de pessoa: foto 4:5 em P&B com o canto superior direito recortado, etiqueta-código sobreposta na base da foto, nome, cargo e contexto.

**O recorte.** Sempre o mesmo: retrato 4:5, rosto no terço superior, fundo neutro, preto e branco com contraste alto, canto superior direito chanfrado (`r-chanfro`). A etiqueta (ENT-01…) cobre a borda inferior esquerda da foto, metade dentro, metade fora. **Cor da etiqueta = perfil de quem fala (e só isso).** `sinal` = perfil 1, `verde` = perfil 2, `bloco` preto = perfil 3. Proposta de perfis: mercado (instituições associadas), especialistas (academia, consultoria, tecnologia), poder público e reguladores; confirmar com a lista real de entrevistados. Se duas pessoas do mesmo perfil aparecem lado a lado, repetem a cor; a ordem nunca é decorativa. A legenda "Cor da etiqueta = perfil" fica no slide sempre que houver pessoas. Se o deck não precisar distinguir perfis, todas as etiquetas ficam pretas.

**Variações.** 1 pessoa: foto 2× maior à esquerda + citação à direita (ver Citacao). 3 pessoas: este layout. 6 pessoas: grade 2 × 3, foto 105 × 131 pt, sem cargo, só nome + código.

**No Google Slides**
1. Inserir a foto → Recortar (ícone) → seta ao lado → Formas → *Snip Single Corner Rectangle*.
2. Ainda no recorte, arraste as alças pretas até a proporção 4:5 (136,5 × 171 pt no layout de 3).
3. Opções de formatação → Recolorir → escala de cinza (ou Ajustes → saturação). Contraste +20.
4. Etiqueta: retângulo `bloco` ou `sinal` + texto JetBrains Mono SemiBold 7 pt.

**Atalho.** Mande os links ou arquivos das fotos e Claude devolve PNGs já recortados (4:5, P&B, canto cortado com transparência), prontos para soltar no slide sem máscara.

---

## Layout: Citacao (`citacao`)

Pessoas e imagens · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/citacao.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/citacao.pptx

Trecho de entrevista em `citacao` (Light), com a ideia-chave grifada em `sinal`, e a pessoa identificada embaixo com mini-foto chanfrada.

**Regras.** Até 3 linhas (≈ 200 caracteres). Um só grifo. Sem aspas decorativas gigantes: as aspas são do próprio texto. Se a pessoa pediu anonimato, troque nome por papel ("Executivo de segurança, banco médio") e a foto por um bloco `linha` com o código ENT.

**No Google Slides**
- Texto: Space Grotesk Light 24 pt. Grifo: selecione o trecho → *Cor de destaque* (marca-texto) → `sinal` #F6B400. A cor de destaque acompanha o texto quando você edita.
- Mini-foto: 45 × 56 pt, mesma máscara do Pessoa.

---

## Layout: Imagem (`imagem`)

Pessoas e imagens · Prévia: https://gira.guru/lab/assets/anbima-ds/previews/imagem.jpg · Modelo: https://gira.guru/lab/assets/anbima-ds/modelos/imagem.pptx

Imagem grande com canto inferior esquerdo recortado e legenda à direita: código IMG, frase, motivo, crédito.

**Tratamento de imagem.** Uma regra para todas: preto e branco de alto contraste, ou duotom `tinta` + `sinal` quando a imagem for a protagonista do capítulo. Nunca colorida "crua" ao lado de outra P&B. Crédito sempre.

**Como as imagens entram.** Mande os links ou arquivos; Claude trata (P&B ou duotom, recorte na proporção do layout, chanfro em PNG transparente) e coloca no slide. Formatos aceitos pelo Slides: PNG, JPG, GIF (SVG não).

**No Google Slides**
- Recortar → máscara: a forma *Snip Single Corner* recorta o canto superior direito. Para cortar outro canto, use *Snip Diagonal Corner* ou peça o PNG já recortado (girar a imagem gira a foto junto).
- Cruzes de canto "+" (grupo de duas linhas) fora da imagem, em `tinta-2`.
