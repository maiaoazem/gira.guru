# Tema ArcelorMittal · Apresentações · criador de slides

Tema `am-apresentacoes` do criador de slides (gira.guru/lab/slides/). Versão 1.0, 14.12.2026.
Arquivo: `https://gira.guru/lab/slides/temas/am-apresentacoes.css`. Base: DS ArcelorMittal · Apresentações, o mesmo dos slides feitos para Google Slides.

Diferente do tema `arcelormittal`, que veste de ArcelorMittal os slides do DS Outra Coisa, este é para **slides nativos da marca**.

## Formato
- Cada slide: `<!-- slide: Título -->`, `<link rel="stylesheet" href="https://gira.guru/lab/slides/temas/am-apresentacoes.css">` e `<div class="s" data-formula="…">`, com elementos `class="a"` em px.
- Tela 1920×1080, **margem 96px** em todos os lados. Rodapé de marcas em y≈968–1016.

## Cor
| token | hex | uso |
|---|---|---|
| `--am-laranja` | #FF3700 | títulos de destaque, números, fios, marcadores (texto só a partir de 24px) |
| `--am-azul` | #0070C0 | gráficos, links |
| `--am-roxo` | #942184 | segunda série; o que ainda vem |
| `--am-grafite` | #2A2A2A | texto |
| `--am-suave` | #696969 | legendas, apoio |
| `--am-areia` | #F8F6F2 | fundo alternativo, cards |
| `--am-neutro` | #D8D8D8 | fios, bordas |
- Fundos: branco (`.s`), areia (`.s.am-areia`) e gradiente quente (`.s.am-grad`, com a imagem `am-apresentacoes/gradiente.jpg` sangrada). Texto sobre o gradiente é branco e fica na metade de baixo (zona magenta).
- Gradientes em CSS: `var(--am-grad)` e `var(--am-grad-profundo)`.

## Tipo (Urbanist, substituta gratuita da Gilroy)
`.am-display` 120/600 · `.am-titulo` 64/600 · `.am-sub` 40/400 · `.am-numero` 144/600 · `.am-h3` 36/600 · `.am-corpo` 28 · `.am-rotulo` 20/600 caixa-alta laranja · `.am-legenda` 18 suave.

## Peças
- `.am-card` (areia, raio 12), `.am-fio` (barra laranja 6px), `.am-linha` (fio neutro), `.am-tag` (pílula laranja), `.am-selo` (pílula branca para o logo Foster | WPP sobre o gradiente).
- Logos em `am-apresentacoes/`: `logo-cor.png`, `logo-branco.png`, `wpp-foster.png` (1000×412 os da ArcelorMittal; 728×216 o da WPP).
- Rodapé: Foster | WPP à esquerda, ArcelorMittal à direita, mesma altura de letra, nas margens de 96px.

## Movimento
`.am-sobe` + `.am-d1…d6` (entrada), `.am-traca` (fio que se desenha), `.am-respira` (gradiente que respira na capa). O PDF sai sempre no estado final.
