# Tema ArcelorMittal · criador de slides

Tema `arcelormittal` do criador de slides (gira.guru/lab/slides/). Versão 1.0, 12.12.2026.
Arquivo: `https://gira.guru/lab/slides/temas/arcelormittal.css`. Base: DS ArcelorMittal · Apresentações.

## Para que serve
Vestir de ArcelorMittal os slides feitos no DS Outra Coisa é Possível, sem refazê-los. O tema troca as variáveis de cor e as fontes e mantém a estrutura (momentos, fios, cabeço, pé, área de segurança). Na narrativa, escolha "ArcelorMittal" em **tema da narrativa**: todos os slides passam a usar o tema só ali; o slide original não muda.

## Cor (as variáveis do DS Outra Coisa viram a paleta da marca)
| variável Outra Coisa | pastel | vivo | tipo | origem na marca |
|---|---|---|---|---|
| rosa | #FFDACB | #FF3700 | #C42B00 | laranja primária |
| ouro | #FFE6CC | #FFA453 | #8A4500 | laranja claro do gradiente |
| turquesa | #D9EAF8 | #3D9BE3 | #0070C0 | azul secundária |
| violeta | #FAD5DF | #FA4041 | #C01770 | vermelho e magenta do gradiente |
| cobalto | #EED6EA | #942184 (texto claro) | #47286E | roxo terciária |
- Papel `#F8F6F2`, tinta e mata `#151515`, texto `#2A2A2A`.
- Gradientes da marca disponíveis como `var(--am-grad-quente)` e `var(--am-grad-profundo)` (para slides novos; passagens já escritas em hex no slide não mudam).

## Tipo
- Urbanist (substituta gratuita da Gilroy), servida da pasta `fonts/`.
- Títulos `.g` em 600; a segunda voz (serifa itálica no DS Outra Coisa) vira Urbanist itálica 300; códigos e versal em Urbanist 600.
- A caixa-alta condensada (`.cx`) continua condensada, para não estourar as composições.

## Faixa de marcas
- Todo slide `.s` ganha no pé uma faixa branca de 64px (y 1016–1080, fora da área de segurança): **Foster | WPP à esquerda**, **ArcelorMittal à direita**, alinhados às margens de 96px.
- A assinatura "outra coisa é possível" do pé some; o fio em y=960 e o fólio continuam.
- Logos em `temas/arcelormittal/` (PNG transparente). Trocar por SVG ou PNG em alta quando houver.

## Limites
- Cores escritas em hex direto no slide (passagens, paradas de gradiente) não mudam com o tema.
- Urbanist é um pouco mais larga que a Instrument Sans: títulos que já encostavam na margem podem passar dela.
