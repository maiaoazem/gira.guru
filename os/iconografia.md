# gira OS · iconografia

Todos os ícones do OS saem de uma base só, `os/icones.js`. Nenhum ícone é desenhado à mão: cada um é uma **receita** pequena, guardada no banco, que o código transforma em SVG. Para criar um ícone novo, basta escolher outra receita.

## Ícone de app

Um **squircle** no estilo macOS (superelipse n = 5) com **vidro**: brilho em cima, sombra embaixo e um fio claro por dentro. Dentro dele vai um **glifo** feito de formas primárias.

```js
GiraIcones.icone({
  fundo: 'tinta',          // cor do squircle
  cor: 'rosa',             // cor do glifo
  forma: 'quadrado',       // ou combinação: 'quadrado+circulo'
  arranjo: 'empilhado',    // como as formas se distribuem
  estilo: 'solido',        // 'solido' ou 'contorno' (só bordas)
  transparencia: true      // formas translúcidas, que se somam nas sobreposições
})
```

| campo | opções |
|---|---|
| `forma` | `quadrado`, `circulo`, `triangulo`, `losango`, `quadrado+circulo`, `quadrado+triangulo`, `circulo+triangulo`, `losango+circulo` |
| `arranjo` | `unico`, `empilhado` (quadros deitados, como slides), `par`, `trio`, `grade` (2×2), `orbita` (grande + pequena), `centro` (concêntricas) |
| `estilo` | `solido`, `contorno` |
| `transparencia` | `true`, `false` |

No estilo **contorno**, a última interseção entre as formas vem preenchida, que é a assinatura do design system: linhas e uma interseção sólida.

### Apps de hoje

| app | receita |
|---|---|
| Slides | fundo `tinta`, glifo `rosa`, `quadrado` `empilhado`, sólido, com transparência (quadros empilhados) |
| Roteiros | fundo `amarelo`, glifo `tinta`, `quadrado+circulo` `par`, contorno, com transparência (a marca de Escrita) |

## Pasta

```js
GiraIcones.pasta({ cor: 'tinta', folhas: 'verde', cheia: true })
```

- **vazia**: metal cinza, sem folhas.
- **cheia**: a cor da pasta, com três folhas na cor `folhas` aparecendo.

A pasta 2026 é `tinta` com folhas `verde`. Pastas novas nascem `azul-tinta` com folhas `rosa`.

## Arquivo

```js
GiraIcones.arquivo({ cor: 'azul', marca: 'lente' })
```

O arquivo é uma folha de papel com o canto dobrado, uma faixa de cor embaixo e, em cima, a marca de uma editoria: `lente`, `avanco`, `losangos` ou `edicao`.

## Cores

São as do design system **Outra Coisa é Possível**:

| nome | cor | nome | cor |
|---|---|---|---|
| `papel` | #fbf8f4 | `tinta` | #141414 |
| `mesa` | #232323 | `rosa` | #f6b4d0 |
| `roxo` | #cdb8f4 | `verde` | #b5e7c6 |
| `azul` | #bcd0fb | `amarelo` | #f9ea8c |
| `rosa-tinta` | #c81e66 | `roxo-tinta` | #5530c4 |
| `verde-tinta` | #0b5c3b | `azul-tinta` | #2638c9 |
| `amarelo-tinta` | #7a6200 | | |

Ao **sortear**, se o fundo for escuro, o glifo sai claro, e o contrário também vale.

> Exceção consciente: o design system pede cantos retos e cor chapada, sem degradê. No OS, os ícones seguem o estilo Mac (squircle e vidro) a pedido de Maia. As páginas do design system continuam como são.

## Gerador (+ no dock)

Escolha nome, endereço, cor de fundo, cor do glifo, formas, arranjo, traço e transparência. **sortear ↻** gera uma receita nova, e **sugestões nesta cor** oferece oito variações que mantêm as cores. A prévia mostra o ícone em quatro tamanhos.

## Para IA

Para propor um ícone, devolva só a receita em JSON, com os campos acima e os nomes de cor da tabela. Não desenhe SVG: o OS desenha a partir da receita.
