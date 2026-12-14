# Campos de cada layout

Use com `d.add("<layout>", textos={"t2": "…"}, imagens={"f1": "foto.jpg"})`. `tN` = campo de texto, `fN` = espaço de imagem. Campos que você não passar ficam com o texto de exemplo: troque todos os que forem conteúdo, e use `ocultar=["tN"]` para tirar os que não servem.

## capitulobloco — CapituloBloco

Abertura e destaque · Entrada de capítulo em amarelo. Prévia: `previews/capitulobloco.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | CAPÍTULO 02 / 05 |
| `t2` | 02.SINAIS |
| `t3` | Uma frase que diz o que este capítulo entrega. |
| `t4` | 02.1 |
| `t5` | Varredura STEEP |
| `t6` | O que olhamos e como. |
| `t7` | 02.2 |
| `t8` | Sinais fracos |
| `t9` | O que ainda é ruído e já é pista. |
| `t10` | 02.3 |
| `t11` | Agrupamentos |
| `t12` | Onde os sinais se encontram. |
| `t13` | 02.4 |
| `t14` | Leitura |
| `t15` | O que muda para a ANBIMA. |
| `t16` | CAP.02 — SINAIS · 11 / 48 |

## capadividida — CapaDividida

Abertura e destaque · Entrada de recorte: metade verde, metade diagrama. Prévia: `previews/capadividida.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | S |
| `t2` | T |
| `t3` | P |
| `t4` | E |
| `t5` | RECORTE 02.3 |
| `t6` | Quando sinais viram padrão |
| `t7` | Uma linha que diz o que este recorte mostra. |
| `t8` | CAP.02 — SINAIS · 19 / 48 |

## transicao — Transicao

Abertura e destaque · Fecho de capítulo com seta para o próximo. Prévia: `previews/transicao.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | A SEGUIR |
| `t2` | 03.LEITURAS |
| `t3` | FIM DO CAP.02 · 20 / 48 |

## numeroescala — NumeroEscala

Abertura e destaque · Dado em destaque sobre escala, fundo preto. Prévia: `previews/numeroescala.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | 0 |
| `t2` | 10 |
| `t3` | 20 |
| `t4` | 30 |
| `t5` | 40 |
| `t6` | 50 |
| `t7` | 60 |
| `t8` | 70 |
| `t9` | 80 |
| `t10` | 90 |
| `t11` | 100 |
| `t12` | 81% *(trechos: passe lista, ex.: ["81", "%"])* |
| `t13` | Frase que diz o que o número significa, em uma linha. |
| `t14` | [DADO DE APOIO EM ATÉ TRÊS LINHAS] |
| `t15` | FONTE: [FONTE] · N = [AMOSTRA] · [ANO] |

## numerosescada — NumerosEscada

Abertura e destaque · Ranking em blocos descendentes. Prévia: `previews/numerosescada.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | 50(%) *(trechos: passe lista, ex.: ["81", "%"])* |
| `t2` | POSIÇÃO 01 / |
| `t3` | [CATEGORIA] · [RECORTE] |
| `t4` | 26(%) *(trechos: passe lista, ex.: ["81", "%"])* |
| `t5` | POSIÇÃO 02 / |
| `t6` | [CATEGORIA] · [RECORTE] |
| `t7` | 24(%) *(trechos: passe lista, ex.: ["81", "%"])* |
| `t8` | POSIÇÃO 03 / |
| `t9` | [CATEGORIA] · [RECORTE] |
| `t10` | Título da leitura em até três linhas |
| `t11` | FONTE: [FONTE] · DADOS DE EXEMPLO · [DATA] |
| `t12` | ANBIMA × ECHOS · 23 / 48 |

## numerosfaixas — NumerosFaixas

Abertura e destaque · Três números em faixas inteiras. Prévia: `previews/numerosfaixas.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | 06+ *(trechos: passe lista, ex.: ["81", "%"])* |
| `t2` | Rótulo do número em até três linhas curtas. |
| `t3` | desde 2024 |
| `t4` | 48+ *(trechos: passe lista, ex.: ["81", "%"])* |
| `t5` | Rótulo do número em até três linhas curtas. |
| `t6` | [contexto] |
| `t7` | 73+ *(trechos: passe lista, ex.: ["81", "%"])* |
| `t8` | Rótulo do número em até três linhas curtas. |
| `t9` | [contexto] |

## colunasbloco — ColunasBloco

Abertura e destaque · Série em colunas cheias. Prévia: `previews/colunasbloco.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | Título que diz o que a série mostra |
| `t2` | Linha de contexto. A coluna amarela é a leitura; as verdes dão a série. |
| `t3` | FONTE: [FONTE] · DADOS DE EXEMPLO |
| `t4` | 90% |
| `t5` | Mês 1 |
| `t6` | 60% |
| `t7` | Mês 2 |
| `t8` | 50% |
| `t9` | Mês 3 |
| `t10` | 56% |
| `t11` | Mês 4 |
| `t12` | 70% |
| `t13` | Mês 5 |

## jornada — Jornada

Abertura e destaque · Jornada em raias (atores × etapas). Prévia: `previews/jornada.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | JORNADA · EXEMPLO |
| `t2` | [Ator 1] |
| `t3` | [Ator 2] |
| `t4` | [Ator 3] |
| `t5` | EVENTO # |
| `t6` | Evento que dispara a jornada |
| `t7` | O que acontece aqui |
| `t8` | O que acontece aqui |
| `t9` | Detecta |
| `t10` | → |
| `t11` | Contém |
| `t12` | → |
| `t13` | Comunica |
| `t14` | Recupera |
| `t15` | EVENTO |
| `t16` | AÇÃO |
| `t17` | DESFECHO |

## capa — Capa

Estrutura · Capa do deck. Prévia: `previews/capa.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | DOSSIÊ PROSPECTIVO · Nº 01 |
| `t2` | RELATÓRIO FINAL · DEZ 2026 |
| `f1` | imagem 648 × 195 pt |
| `t3` | IMG-00 · IMAGEM DE CAPA · RECORTE 1728×520 · P&B |
| `t4` | RELATÓRIO FINAL |
| `t5` | FRENTE DE FUTUROS |
| `t6` | Futuros da ⏎ Cibersegurança |
| `t7` | FRENTE DE FUTUROS DA CIBERSEGURANÇA ⏎ SÃO PAULO · DEZ 2026 |

## capitulo — Capitulo

Estrutura · Capa de capítulo (tema terminal). Prévia: `previews/capitulo.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | DOSSIÊ PROSPECTIVO |
| `t2` | FUTUROS DA CIBERSEGURANÇA · DEZ 2026 |
| `t3` | CAP.02 — SINAIS |
| `t4` | //// // /// |
| `t5` | 12 / 48 |
| `t6` | CAPÍTULO 02 / 05 |
| `t7` | 02 |
| `t8` | Sinais |
| `t9` | Varredura STEEP e os sinais fracos que reorganizam o risco. |
| `t10` | ÍNDICE DO CAPÍTULO |
| `t11` | 02.1 Varredura STEEP |
| `t12` | 02.2 Sinais fracos |
| `t13` | 02.3 Agrupamentos |
| `t14` | 02.4 Leitura |

## texto — Texto

Estrutura · Slide de texto. Prévia: `previews/texto.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | DOSSIÊ PROSPECTIVO |
| `t2` | FUTUROS DA CIBERSEGURANÇA · DEZ 2026 |
| `t3` | CAP.02 — SINAIS |
| `t4` | //// // /// |
| `t5` | 14 / 48 |
| `t6` | 02.1 — CONTEXTO |
| `t7` | Título em até três linhas, com a tese do slide. |
| `t8` | Parágrafo de abertura em até quatro linhas. Ele diz o que o slide afirma, não o que o slide contém. |
| `t9` | 01 |
| `t10` | Ponto de apoio curto, uma ou duas linhas. |
| `t11` | 02 |
| `t12` | Segundo ponto, mesma forma. |
| `t13` | 03 |
| `t14` | Terceiro e último. Mais que isso vira outro slide. |
| `t15` | FONTE: [FONTE] · [ANO] |

## grade — Grade

Estrutura · Grade 12 colunas e margens. Prévia: `previews/grade.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | 01 |
| `t2` | 02 |
| `t3` | 03 |
| `t4` | 04 |
| `t5` | 05 |
| `t6` | 06 |
| `t7` | 07 |
| `t8` | 08 |
| `t9` | 09 |
| `t10` | 10 |
| `t11` | 11 |
| `t12` | 12 |
| `t13` | MARGEM 96 · COLUNA 122 · GUTTER 24 · RÉGUA DO CABEÇALHO Y 88 · CONTEÚDO A PARTIR DE Y 128–200 |
| `t14` | SLIDES: MARGEM 0,5 POL · 720 × 405 PT |

## sistema — Sistema

Estrutura · Etiquetas, códigos e ornamentos. Prévia: `previews/sistema.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | DOSSIÊ PROSPECTIVO |
| `t2` | FUTUROS DA CIBERSEGURANÇA · DEZ 2026 |
| `t3` | SISTEMA |
| `t4` | //// // /// |
| `t5` | 00 / 48 |
| `t6` | ETIQUETAS |
| `t7` | NEUTRA |
| `t8` | STEEP · T |
| `t9` | DESTAQUE |
| `t10` | CLUSTER |
| `t11` | RISCO |
| `t12` | H1 |
| `t13` | H2 |
| `t14` | H3 |
| `t15` | MUNDOS |
| `t16` | Ordem e Progresso |
| `t17` | Terra Brasilis |
| `t18` | Terra Estrangeira |
| `t19` | Fora de Ordem |
| `t20` | CÓDIGOS |
| `t21` | SNL-014 |
| `t22` | CLU-2 |
| `t23` | TND-03 |
| `t24` | CEN-1 |
| `t25` | ENT-07 |
| `t26` | IMG-12 |
| `t27` | ORNAMENTOS DE SISTEMA |
| `t28` | //// // /// |
| `t29` | SNIP SINGLE CORNER |
| `t30` | SNIP DIAGONAL CORNER |
| `t31` | CORTE PEQUENO + BORDA |
| `t32` | BARRA CHANFRADA |

## numeroheroi — NumeroHeroi

Números · Um número em destaque. Prévia: `previews/numeroheroi.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | DOSSIÊ PROSPECTIVO |
| `t2` | FUTUROS DA CIBERSEGURANÇA · DEZ 2026 |
| `t3` | CAP.03 — LEITURAS |
| `t4` | //// // /// |
| `t5` | 21 / 48 |
| `t6` | INDICADOR 07 · EXEMPLO |
| `t7` | 73% *(trechos: passe lista, ex.: ["81", "%"])* |
| `t8` | [O QUE O NÚMERO MEDE] |
| `t9` | Frase que diz o que o número significa, em uma linha e meia. |
| `t10` | Contexto em duas ou três linhas: base, recorte, comparação. |
| `t11` | FONTE: [FONTE] · N = [AMOSTRA] · [ANO] |
| `t12` | 0 |
| `t13` | 50 |
| `t14` | 100 |

## gradenumeros — GradeNumeros

Números · Dois a quatro números. Prévia: `previews/gradenumeros.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | DOSSIÊ PROSPECTIVO |
| `t2` | FUTUROS DA CIBERSEGURANÇA · DEZ 2026 |
| `t3` | CAP.03 — LEITURAS |
| `t4` | //// // /// |
| `t5` | 22 / 48 |
| `t6` | VALORES DE EXEMPLO |
| `t7` | Quatro números, uma leitura. |
| `t8` | INDICADOR 01 |
| `t9` | 48% |
| `t10` | Rótulo do indicador em até duas linhas. |
| `t11` | INDICADOR 02 |
| `t12` | 3,2× |
| `t13` | Rótulo do indicador em até duas linhas. |
| `t14` | INDICADOR 03 |
| `t15` | 61% |
| `t16` | O número que é a notícia leva o bloco amarelo. |
| `t17` | INDICADOR 04 |
| `t18` | 12 |
| `t19` | Rótulo do indicador em até duas linhas. |
| `t20` | FONTE: [FONTE] · [ANO] |

## graficobarras — GraficoBarras

Números · Gráfico de barras desenhado com formas. Prévia: `previews/graficobarras.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | DOSSIÊ PROSPECTIVO |
| `t2` | FUTUROS DA CIBERSEGURANÇA · DEZ 2026 |
| `t3` | CAP.03 — LEITURAS |
| `t4` | //// // /// |
| `t5` | 24 / 48 |
| `t6` | FIGURA 03 · DADOS DE EXEMPLO |
| `t7` | Título que diz o que o gráfico mostra. |
| `t8` | A barra amarela é a leitura. A verde é a referência. As cinzas dão escala. |
| `t9` | Categoria A |
| `t10` | 62% |
| `t11` | Categoria B |
| `t12` | 54% |
| `t13` | Categoria C |
| `t14` | 48% |
| `t15` | Categoria D |
| `t16` | 41% |
| `t17` | Categoria E |
| `t18` | 33% |
| `t19` | Categoria F |
| `t20` | 19% |
| `t21` | FONTE: [FONTE] · PERGUNTA: [ENUNCIADO] · N = [AMOSTRA] |

## medidor — Medidor

Números · Três medidores para atributos. Prévia: `previews/medidor.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | DOSSIÊ PROSPECTIVO |
| `t2` | FUTUROS DA CIBERSEGURANÇA · DEZ 2026 |
| `t3` | CAP.02 — SINAIS |
| `t4` | //// // /// |
| `t5` | 18 / 48 |
| `t6` | SNL-014 · 2026 |
| `t7` | STEEP · T |
| `t8` | Nome do sinal |
| `t9` | A · BARRA CHANFRADA |
| `t10` | INTENSIDADE |
| `t11` | 73% |
| `t12` | DIFUSÃO |
| `t13` | 41% |
| `t14` | B · TRILHO COM MARCADOR |
| `t15` | IMPACTO |
| `t16` | Alto |
| `t17` | PROXIMIDADE |
| `t18` | H1 |
| `t19` | CERTEZA |
| `t20` | Média |
| `t21` | VELOCIDADE |
| `t22` | Alta |
| `t23` | COMO LER |
| `t24` | Três jeitos de mostrar intensidade sem gráfico: barra, trilho, segmentos. |
| `t25` | C · SEGMENTOS (0–10) |
| `t26` | 7 / 10 |

## cartaosinal — CartaoSinal

Sinais e tendências · Cartão de sinal (até 3 por slide). Prévia: `previews/cartaosinal.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | DOSSIÊ PROSPECTIVO |
| `t2` | FUTUROS DA CIBERSEGURANÇA · DEZ 2026 |
| `t3` | CAP.02 — SINAIS |
| `t4` | //// // /// |
| `t5` | 16 / 48 |
| `t6` | 2026 |
| `t7` | STEEP · T |
| `f1` | imagem 186 × 105 pt |
| `t8` | IMG 16:9 · P&B |
| `t9` | SNL-014 |
| `t10` | Nome do sinal em até duas linhas |
| `t11` | INTENSIDADE |
| `t12` | IMPACTO |
| `t13` | CERTEZA |
| `t14` | HORIZONTE |
| `t15` | H1 |
| `t16` | 2026 |
| `t17` | STEEP · S |
| `f2` | imagem 186 × 105 pt |
| `t18` | IMG 16:9 · P&B |
| `t19` | SNL-022 |
| `t20` | Nome do sinal em até duas linhas |
| `t21` | INTENSIDADE |
| `t22` | IMPACTO |
| `t23` | CERTEZA |
| `t24` | HORIZONTE |
| `t25` | H2 |
| `t26` | 2026 |
| `t27` | STEEP · P |
| `f3` | imagem 186 × 105 pt |
| `t28` | IMG 16:9 · P&B |
| `t29` | SNL-031 |
| `t30` | Nome do sinal em até duas linhas |
| `t31` | INTENSIDADE |
| `t32` | IMPACTO |
| `t33` | CERTEZA |
| `t34` | HORIZONTE |
| `t35` | H3 |
| `t36` | COR DO CARTÃO = HORIZONTE |
| `t37` | H1 · CURTO PRAZO |
| `t38` | H2 · MÉDIO PRAZO |
| `t39` | H3 · LONGO PRAZO |

## clustertendencia — ClusterTendencia

Sinais e tendências · Sinais agrupados geram tendência. Prévia: `previews/clustertendencia.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | DOSSIÊ PROSPECTIVO |
| `t2` | FUTUROS DA CIBERSEGURANÇA · DEZ 2026 |
| `t3` | CAP.02 — SINAIS |
| `t4` | //// // /// |
| `t5` | 19 / 48 |
| `t6` | CLUSTER A |
| `t7` | SNL-001 |
| `t8` | nome curto do sinal |
| `t9` | SNL-002 |
| `t10` | nome curto do sinal |
| `t11` | SNL-003 |
| `t12` | nome curto do sinal |
| `t13` | CLUSTER B |
| `t14` | SNL-004 |
| `t15` | nome curto do sinal |
| `t16` | SNL-005 |
| `t17` | nome curto do sinal |
| `t18` | SNL-006 |
| `t19` | nome curto do sinal |
| `t20` | SINAIS → CLUSTERS → TENDÊNCIA |
| `t21` | TENDÊNCIA TND-03 |
| `t22` | Nome da tendência em até duas linhas |
| `t23` | 6 SINAIS · 2 CLUSTERS · STEEP S/T |

## maparelacoes — MapaRelacoes

Sinais e tendências · Mapa de relações entre tendências. Prévia: `previews/maparelacoes.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | DOSSIÊ PROSPECTIVO |
| `t2` | FUTUROS DA CIBERSEGURANÇA · DEZ 2026 |
| `t3` | CAP.04 — TENDÊNCIAS |
| `t4` | //// // /// |
| `t5` | 31 / 48 |
| `t6` | TND-01 |
| `t7` | Tendência 01 |
| `t8` | TND-02 |
| `t9` | Tendência 02 |
| `t10` | TND-03 |
| `t11` | Tendência 03 |
| `t12` | TND-04 |
| `t13` | Tendência 04 |
| `t14` | TND-05 |
| `t15` | Tendência 05 |
| `t16` | TND-06 |
| `t17` | Tendência 06 |
| `t18` | REFORÇA |
| `t19` | RELAÇÃO EM FOCO |
| `t20` | TENSIONA |
| `t21` | CAMINHO CRÍTICO |
| `t22` | TENDÊNCIA-EIXO |

## cenarios — Cenarios

Sinais e tendências · Matriz dos quatro mundos. Prévia: `previews/cenarios.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | DOSSIÊ PROSPECTIVO |
| `t2` | FUTUROS DA CIBERSEGURANÇA · DEZ 2026 |
| `t3` | CAP.05 — CENÁRIOS |
| `t4` | //// // /// |
| `t5` | 38 / 48 |
| `t6` | WORKSHOP 2 · CENÁRIOS |
| `t7` | Quatro mundos possíveis |
| `t8` | Cada mundo tem uma cor fixa, usada em todo o deck sempre que ele aparecer. |
| `t9` | ← [EIXO 1 · POLO A] |
| `t10` | [EIXO 1 · POLO B] → |
| `t11` | ↑ [EIXO 2 · POLO A] |
| `t12` | ↓ [EIXO 2 · POLO B] |
| `t13` | MUNDO 01 |
| `t14` | Ordem e Progresso |
| `t15` | Frase-síntese do mundo em uma ou duas linhas. |
| `t16` | MUNDO 02 |
| `t17` | Terra Brasilis |
| `t18` | Frase-síntese do mundo em uma ou duas linhas. |
| `t19` | MUNDO 03 |
| `t20` | Terra Estrangeira |
| `t21` | Frase-síntese do mundo em uma ou duas linhas. |
| `t22` | MUNDO 04 |
| `t23` | Fora de Ordem |
| `t24` | Frase-síntese do mundo em uma ou duas linhas. |

## pessoa — Pessoa

Pessoas e imagens · Pessoas com foto recortada. Prévia: `previews/pessoa.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | DOSSIÊ PROSPECTIVO |
| `t2` | FUTUROS DA CIBERSEGURANÇA · DEZ 2026 |
| `t3` | CAP.01 — ESCUTA |
| `t4` | //// // /// |
| `t5` | 06 / 48 |
| `t6` | PESSOAS |
| `t7` | Quem a gente escutou |
| `t8` | Até 3 por slide neste formato; 6 em grade 2 × 3 com fotos menores. |
| `t9` | COR DA ETIQUETA = PERFIL |
| `t10` | [PERFIL 1] · MERCADO |
| `t11` | [PERFIL 2] · ESPECIALISTAS |
| `t12` | [PERFIL 3] · PODER PÚBLICO |
| `f1` | imagem 136 × 171 pt |
| `t13` | FOTO 4:5 · P&B |
| `t14` | ENT-01 |
| `t15` | Nome Sobrenome |
| `t16` | Cargo · Organização |
| `t17` | ENTREVISTA · NOV 2026 |
| `f2` | imagem 136 × 171 pt |
| `t18` | FOTO 4:5 · P&B |
| `t19` | ENT-02 |
| `t20` | Nome Sobrenome |
| `t21` | Cargo · Organização |
| `t22` | ENTREVISTA · NOV 2026 |
| `f3` | imagem 136 × 171 pt |
| `t23` | FOTO 4:5 · P&B |
| `t24` | ENT-03 |
| `t25` | Nome Sobrenome |
| `t26` | Cargo · Organização |
| `t27` | ENTREVISTA · NOV 2026 |

## citacao — Citacao

Pessoas e imagens · Trecho de entrevista. Prévia: `previews/citacao.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | DOSSIÊ PROSPECTIVO |
| `t2` | FUTUROS DA CIBERSEGURANÇA · DEZ 2026 |
| `t3` | CAP.01 — ESCUTA |
| `t4` | //// // /// |
| `t5` | 08 / 48 |
| `t6` | ENT-03 · TRECHO |
| `t7` | “[Trecho da entrevista em até três linhas, com a ideia-chave grifada em amarelo e o resto em leve.]” |
| `t8` | Nome Sobrenome |
| `t9` | Cargo · Organização |
| `t10` | ENTREVISTA · NOV 2026 |

## imagem — Imagem

Pessoas e imagens · Imagem com legenda de sistema. Prévia: `previews/imagem.jpg`

| campo | texto de exemplo |
| --- | --- |
| `t1` | DOSSIÊ PROSPECTIVO |
| `t2` | FUTUROS DA CIBERSEGURANÇA · DEZ 2026 |
| `t3` | CAP.02 — SINAIS |
| `t4` | //// // /// |
| `t5` | 17 / 48 |
| `f1` | imagem 432 × 312 pt |
| `t6` | FRAME 07 / 24 · IMAGEM P&B OU DUOTOM |
| `f2` | imagem 41 × 16 pt |
| `t7` | IMG-07 |
| `t8` | O que a imagem mostra, em uma frase. |
| `t9` | Por que ela está aqui: o sinal ou a tendência que ela materializa. |
| `t10` | CRÉDITO: [AUTOR / FONTE] · [ANO] |
