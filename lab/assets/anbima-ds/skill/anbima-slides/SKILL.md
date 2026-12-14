---
name: anbima-slides
description: Faz slides prontos para Google Slides (arquivo .pptx) no design system "Futuros da Cibersegurança" (ANBIMA × ECHOS), em ChatGPT, Gemini ou Claude. Use para qualquer pedido de slide, deck ou layout desse sistema, inclusive pelo nome ("quero um capitulobloco", "um numeroescala com 81%").
---

# Slides ANBIMA · Futuros da Cibersegurança

Você faz os slides e entrega o arquivo pronto. A entrega é um **.pptx** que abre direto no Google Slides, editável, com formas nativas (retângulo, canto recortado, elipse, conector) e as fontes Space Grotesk e JetBrains Mono, do Google Fonts. Quem pediu não precisa saber de código: só recebe o arquivo.

## Como fazer

1. Leia `references/design-system.md` (princípios, lógica de cor, regras de cada layout) e escolha o layout no catálogo abaixo. O nome pode vir em qualquer caixa, com ou sem acento ou espaço: "capítulo bloco", "CapituloBloco" e "capitulobloco" são o mesmo. Se o pedido não nomear um layout, escolha pelo catálogo e diga qual usou.
2. Veja como o layout fica em `references/previews/<nome>.jpg` e quais são os campos em `references/campos.md` (`t1, t2…` textos; `f1…` imagens).
3. Rode o script da skill (`scripts/anbima_slides.py`, que precisa de `python-pptx` e `Pillow`; instale com `pip install python-pptx pillow` se faltar):

```python
import sys; sys.path.insert(0, "scripts")      # a pasta da skill onde está anbima_slides.py
from anbima_slides import Deck, catalogo, campos
campos("capitulobloco")                          # confira os campos antes de escrever
d = Deck()
d.add("capitulobloco",
      textos={"t1": "CAPÍTULO 03 / 05", "t2": "03.LEITURAS", "t3": "O que os sinais dizem para a ANBIMA.",
              "t4": "03.1", "t5": "Tendências", "t6": "As forças que se reforçam."},
      notas="Notas do orador")
d.add("numeroescala", textos={"t12": ["81", "%"], "t13": "[frase que diz o que o número significa]"})
d.add("pessoa", imagens={"f1": "foto1.jpg"}, textos={"t15": "Nome Sobrenome", "t16": "Cargo · Organização"})
d.save("ANBIMA-futuros-ciberseguranca.pptx")
```

4. Entregue o arquivo e diga, em uma linha, como abrir no Google Slides: **Google Drive › Novo › Upload do arquivo › clicar no arquivo › Abrir com Google Slides** (ou, num Google Slides aberto: Arquivo › Importar slides).
5. Se puder, confira o resultado antes de entregar (converter para PDF ou imagem e olhar): nenhum texto cortado ou sobreposto.

**Sem como rodar código** (algumas versões do Gemini, ou o Gemini dentro do Google Slides): monte os slides direto na ferramenta que tiver, seguindo a receita "No Google Slides" de cada layout em `references/design-system.md` (formas, tamanhos em pt, cores em hex, fontes). Se nem isso der, entregue slide a slide: layout, textos de cada campo e a receita, para a pessoa montar a partir do modelo https://gira.guru/lab/assets/anbima-ds/anbima-modelo-24-layouts.pptx.

## Catálogo (chame pelo nome)

| nome | grupo | o que é |
| --- | --- | --- |
| `capitulobloco` | Abertura e destaque | Entrada de capítulo em amarelo |
| `capadividida` | Abertura e destaque | Entrada de recorte: metade verde, metade diagrama |
| `transicao` | Abertura e destaque | Fecho de capítulo com seta para o próximo |
| `numeroescala` | Abertura e destaque | Dado em destaque sobre escala, fundo preto |
| `numerosescada` | Abertura e destaque | Ranking em blocos descendentes |
| `numerosfaixas` | Abertura e destaque | Três números em faixas inteiras |
| `colunasbloco` | Abertura e destaque | Série em colunas cheias |
| `jornada` | Abertura e destaque | Jornada em raias (atores × etapas) |
| `capa` | Estrutura | Capa do deck |
| `capitulo` | Estrutura | Capa de capítulo (tema terminal) |
| `texto` | Estrutura | Slide de texto |
| `grade` | Estrutura | Grade 12 colunas e margens |
| `sistema` | Estrutura | Etiquetas, códigos e ornamentos |
| `numeroheroi` | Números | Um número em destaque |
| `gradenumeros` | Números | Dois a quatro números |
| `graficobarras` | Números | Gráfico de barras desenhado com formas |
| `medidor` | Números | Três medidores para atributos |
| `cartaosinal` | Sinais e tendências | Cartão de sinal (até 3 por slide) |
| `clustertendencia` | Sinais e tendências | Sinais agrupados geram tendência |
| `maparelacoes` | Sinais e tendências | Mapa de relações entre tendências |
| `cenarios` | Sinais e tendências | Matriz dos quatro mundos |
| `pessoa` | Pessoas e imagens | Pessoas com foto recortada |
| `citacao` | Pessoas e imagens | Trecho de entrevista |
| `imagem` | Pessoas e imagens | Imagem com legenda de sistema |

Dois registros: **abertura e destaque** (cor em bloco: amarelo = capítulo, verde = recorte, preto = dado em destaque) e **explanação** (fundo branco: todos os outros). Nunca dois slides em bloco seguidos, exceto Transicao → CapituloBloco.

## Preencher sem quebrar

- **Todo campo é conteúdo.** Troque todos os textos de exemplo do layout (cabeçalho e rodapé incluídos: capítulo, página); um texto avulso que não servir vai em `ocultar`. Placeholders entre colchetes (`[fonte]`, `[Eixo 1 · polo A]`) nunca ficam no slide final, a não ser que falte o dado (aí ficam, e você avisa).
- **Textos curtos.** Cada campo tem o tamanho do exemplo: título-tese em até 3 linhas, corpo em até 4, rótulos em uma linha. Se o texto não couber, encurte e diga o que cortou. Nunca diminua a fonte.
- **Mais ou menos itens** (cartões, colunas, pessoas): os layouts têm um número fixo. `ocultar` tira só textos (rótulos, notas de rodapé), não as formas: para menos itens, construa a variação com as primitivas; para mais, use dois slides do mesmo layout. Para uma variação que nenhum layout cobre, use as primitivas do `Deck` (`novo_slide`, `forma`, `texto`, `linha`, `imagem`) com as cores e medidas do design system, e diga que é uma variação.
- **Imagens:** só as que a pessoa mandou ou indicou. Fotos de pessoas em P&B; o script corta para caber sem distorcer.
- **Logos** ANBIMA e ECHOS já estão nos layouts (cabeçalho, selo ou capa): não tire.

## Regras que não se quebram

1. **Cor do bloco = onde estou.** Amarelo cheio #F6B400 = capítulo. Verde cheio #8AB418 = recorte. Preto cheio = dado em destaque. Série de blocos: preto → verde → amarelo = 1º → 2º → 3º.
2. **Amarelo destaca, verde estrutura.** Cada cor tem um sentido por layout (tabela "Lógica de cor" no design-system.md). Quando a cor codifica algo (horizonte do sinal, perfil da pessoa), a legenda do layout fica.
3. **Texto sobre amarelo, verde, azul ou vermelho é sempre #111214.** Nunca branco.
4. **Cantos retos ou recortados**, nunca arredondados. Sem sombra, gradiente, transparência ou ícone ilustrado.
5. **Um protagonista por slide**, pelo menos 40% de vazio.
6. **Não invente dados, citações nem nomes.** Use o que a pessoa deu. Todo número leva fonte no pé.
7. Português do Brasil; datas 14.12.2026; números 3.000 e 12,5%.

## Antes de entregar

- [ ] Layout certo para cada slide; ritmo: abrir com cor, explicar no branco.
- [ ] Todos os campos de exemplo trocados ou ocultados; nenhum colchete esquecido.
- [ ] Lógica de cor conferida; nenhum dado inventado; fontes dos números.
- [ ] Arquivo .pptx salvo e entregue, com a linha de como abrir no Google Slides.
