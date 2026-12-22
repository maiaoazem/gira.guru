# Outra Coisa é Sistema · design system (para IA)

> Design system para organizar projetos e tarefas. Deriva de Outra Coisa é Possível: mesma família de cores e letras, com função e quantidade próprias para telas usadas de perto, todo dia. Versão 1. Exemplo em uso: https://gira.guru/lab/sistema/. Fontes: SIL OFL 1.1.

## Como usar

Cole este arquivo na conversa e peça a tela. Regras para a IA:

1. Copie o CSS do fim deste arquivo sem mudar. Use só as variáveis dele, nunca cores ou tamanhos soltos.
2. Diga em uma frase que pergunta a tela responde. Se forem duas, faça duas visões.
3. Coloque `class="s"` no `body` e monte a tela com as três zonas: navegação, trabalho, detalhe.
4. Um só botão `.principal` por tela, com verbo e objeto ("Nova ação").
5. Não invente textos, frases de efeito nem dados. O que falta aparece como "A definir".
6. Desenhe também vazio, carregando e erro.
7. Confira em 390px e em 1280px, nos temas claro e escuro.

Não faça: campos inteiros de cor, caixa-alta condensada, serifa fora de tela vazia, sombra em cartão, peso 600 ou mais, cor sem símbolo e palavra, janela sobre a tela para ver detalhe.

Quando for cartaz, slide ou imagem, use Outra Coisa é Possível, e não este.

## Regras de UX

Estrutura
- UX1. Uma hierarquia: Cliente > Projeto > Ação > Atividade. Entregáveis e milestones pertencem ao projeto.
- UX2. Um registro existe uma vez. Mudar em uma visão muda em todas.
- UX3. Cada tela responde uma pergunta.

Navegação
- UX4. Três zonas fixas: navegação à esquerda, trabalho no centro, detalhe à direita.
- UX5. O item atual fica marcado e o caminho aparece no topo.
- UX6. O detalhe abre ao lado, sem perder a lista.
- UX7. No máximo dois níveis de profundidade.

Ação
- UX8. Uma ação principal por tela, no canto superior direito.
- UX9. Situação, prazo e nome mudam onde aparecem.
- UX10. Criar pede só o nome.
- UX11. Arrastar nunca é o único caminho.

Resposta
- UX12. Salvar, falhar e carregar têm resposta visível.
- UX13. Desfazer antes de confirmar. Só confirma o que apaga de vez.
- UX14. O vazio diz o que entra ali e oferece a ação que começa.
- UX15. O erro diz o que houve e o próximo passo.
- UX16. Um nome por conceito em todo o sistema.

## Regras de UI

- UI1. O conteúdo pesa mais que a moldura.
- UI2. Seis tamanhos: 28, 20, 16, 14, 13 e 12px. O maior é o nome do projeto.
- UI3. Espaço agrupa antes da linha: 4, 8, 12, 16, 24, 32, 48.
- UI4. Linhas de 44px, ou 36px em `data-densidade="compacta"`. No toque, sempre 44px.
- UI5. A tela é neutra; cor ocupa pouca área.
- UI6. Ação, situação e dimensão usam famílias de cor diferentes.
- UI7. Cor nunca vem sozinha: tem forma e palavra.
- UI8. Contraste de 4,5:1 em texto e 3:1 em bordas de campo, ícones e foco.
- UI9. Cartão em ordem fixa: situação, nome, dimensão, o que falta, quem e prazo.
- UI10. Até cinco informações no cartão.
- UI11. O que falta aparece junto: "A definir: quem faz e prazo".
- UI12. Número à direita, texto à esquerda.
- UI13. Todo componente tem normal, cursor, foco, selecionado, desativado, carregando e erro.
- UI14. Ícone acompanha palavra. Sozinho, só fechar, buscar e mais, com `aria-label`.
- UI15. Área de toque de 44px; mínimo de 24px em tela densa com mouse.
- UI16. Sombra só no que flutua.
- UI17. Movimento de até 200ms, só para explicar de onde algo veio.

## Cores

| Família | Variáveis | Uso |
|---|---|---|
| Base | `--fundo --moldura --superficie --realce --tinta --suave --linha --borda` | Tela, menu, cartões, cursor, texto, apoio, separação, contorno de campo |
| Ação | `--acao --sobre-acao --acao-forte --selecao` | Botão principal, foco, item aberto |
| Situação | `--fazer --andamento --revisao --concluido --parado`, cada uma com o par `-t` para o texto | Só na etiqueta `.s-sit` e na barra do tempo |
| Dimensão | `--incremental --horizontal --lateral` | Só na marca de `.s-dim` |

Tema: segue o aparelho. Para fixar, use `data-tema="claro"` ou `data-tema="escuro"`.

## Símbolos

SVG de 16 por 16, traço de 1.6 em `currentColor`, com `aria-hidden="true"`.

| Nome | Conteúdo do SVG |
|---|---|
| A fazer | `<circle cx="8" cy="8" r="5.5"/>` |
| Em andamento | `<circle cx="8" cy="8" r="5.5"/><path fill="currentColor" stroke="none" d="M8 2.5a5.5 5.5 0 0 1 0 11z"/>` |
| Em revisão | `<circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="2.2" fill="currentColor" stroke="none"/>` |
| Concluído | `<path d="M2.5 8.5l3.6 3.6 7.4-8"/>` |
| Parado | `<path stroke-width="2.4" d="M5.5 3v10M10.5 3v10"/>` |
| Incremental | `<path fill="currentColor" stroke="none" d="M8 2l6.5 12h-13z"/>` |
| Horizontal | `<path fill="currentColor" stroke="none" d="M0 5h16v6H0z"/>` |
| Lateral | `<path fill="currentColor" stroke="none" d="M8 0l8 8-8 8-8-8z"/>` |

## Marcação dos componentes

```html
<!-- situação que se muda no lugar -->
<span class="s-sit" data-s="andamento"><svg>…</svg>Em andamento
  <select aria-label="Situação de NOME"><option value="fazer">A fazer</option>…</select></span>

<!-- dimensão -->
<span class="s-dim" data-d="horizontal"><svg>…</svg>Horizontal</span>

<!-- logos no .s-topo, antes do título: cliente, depois projeto. O nome continua escrito ao lado.
     Logo claro: data-fundo="escuro" -->
<div class="s-logos"><img class="s-logo" src="cliente.png" alt=""><img class="s-logo" src="projeto.png" alt="" data-fundo="escuro"></div>

<!-- cartão: o botão do nome abre o detalhe e cobre o cartão inteiro -->
<article class="s-cartao" draggable="true">
  <span class="s-sit" data-s="fazer">…</span>
  <button type="button" class="s-abre">Nome da ação</button>
  <span class="s-dim" data-d="lateral">…</span>
  <span class="s-falta">A definir: prazo</span>
  <div class="pe"><span>Quem faz</span><span>12 mar</span></div>
</article>

<!-- botões -->
<button type="button" class="s-btn principal">Nova ação</button>
<button type="button" class="s-btn">Exportar</button>
<button type="button" class="s-btn quieto">Cancelar</button>
<button type="button" class="s-btn perigo">Apagar de vez</button>
<button type="button" class="s-btn" aria-busy="true">Salvando</button>

<!-- campo com erro -->
<div class="s-campo"><label for="prazo">Prazo</label>
  <input id="prazo" aria-invalid="true" aria-describedby="prazo-erro">
  <span class="erro" id="prazo-erro">O que houve e como corrigir.</span></div>

<!-- aviso com desfazer -->
<div class="s-aviso" role="status">Ação apagada <button type="button">Desfazer</button></div>

<!-- tela: o elemento pai precisa ter altura definida -->
<div class="s-app" data-densidade="confortavel">
  <div class="s-zonas com-painel">
    <nav class="s-nav" aria-label="Projetos"><div><h3>Projetos</h3>
      <button type="button" aria-current="true"><span>Projeto</span><span>6</span></button></div></nav>
    <div class="s-trab">
      <header class="s-topo"><div><div class="onde">Cliente</div><h2>Projeto</h2></div>
        <button type="button" class="s-btn principal">Nova ação</button></header>
      <div class="s-barra"><div class="s-abas" role="group" aria-label="Visão">
        <button type="button" aria-pressed="true"><svg>…</svg>Lista</button>…</div></div>
      <div class="s-vista"><!-- .s-lista, .s-quadro, .s-mapa ou .s-tempo --></div>
    </div>
    <aside class="s-painel" aria-label="Detalhe da ação"><header>…</header><div class="campos">…</div></aside>
  </div>
</div>
```

Quando o sistema tem várias telas (visão geral, ações, gestão), ponha os links delas no `.s-nav`, abaixo do projeto aberto, e repita os mesmos links em `<nav class="s-rodape">` no fim do `.s-trab`: no celular ele vira a barra de baixo, e as visões ficam no topo. Números de resumo usam `<dl class="s-nums">`; seções usam `.s-bloco` com `header`.

Comportamento: Esc fecha o painel e devolve o foco ao item. Trocar a situação mantém o foco no mesmo lugar. O aviso com desfazer dura 8 segundos. Abaixo de 1080px de largura do sistema o painel passa por cima; abaixo de 760px ele ocupa a tela, o menu vira seletor e as visões descem para a barra de baixo.

## Lista de conferência

- [ ] A tela responde uma pergunta só.
- [ ] Existe uma ação principal, com verbo e objeto.
- [ ] Cliente e projeto estão à vista.
- [ ] Toda cor tem forma e palavra; em preto e branco continua claro.
- [ ] Funciona só com o teclado, com foco visível.
- [ ] O que se arrasta também muda pelo menu.
- [ ] Vazio, carregando e erro existem.
- [ ] Em 390px nada corta nem rola a página para o lado.

## CSS pronto

As fontes ficam na pasta `fonts/`, ao lado do CSS. No gira.guru também existem em `/lab/slides/temas/fonts/`.

```css
/* Outra Coisa é Sistema · v1 · deriva de Outra Coisa é Possível
   Para sistemas de organização: listas, quadros, mapas, painéis. */
@font-face{font-family:"Instrument Sans";src:url("fonts/InstrumentSans-Variable.woff2") format("woff2");font-weight:400 700;font-display:swap}
@font-face{font-family:"Cormorant Garamond";src:url("fonts/CormorantGaramond-Italic-Variable.woff2") format("woff2");font-weight:300 700;font-style:italic;font-display:swap}
@font-face{font-family:"Courier Prime";src:url("fonts/CourierPrime-Regular.woff2") format("woff2");font-weight:400;font-display:swap}

:root{
  color-scheme:light dark;
  /* base */
  --fundo:light-dark(#fbf8f4,#1b211d);
  --moldura:light-dark(#f5f1eb,#161b18);
  --superficie:light-dark(#ffffff,#232a25);
  --realce:light-dark(#ebe6de,#323a34);
  --tinta:light-dark(#141414,#f5f1ea);
  --suave:light-dark(#5c5852,#b5b9b1);
  --linha:light-dark(#e4ded5,#39423b);
  --borda:light-dark(#8c867d,#7d867f);
  /* ação */
  --acao:light-dark(#2a3cff,#aab6ff);
  --sobre-acao:light-dark(#ffffff,#141414);
  --acao-forte:light-dark(#1a2ad6,#c7d0ff);
  --selecao:light-dark(#eef0ff,#2c3454);
  /* situação: fundo e texto sempre juntos */
  --fazer:light-dark(#ebe6de,#3b443d);      --fazer-t:light-dark(#4a4640,#dcd8d0);
  --andamento:light-dark(#ffe78f,#4a3c0c);  --andamento-t:light-dark(#6b4c00,#ffdd6b);
  --revisao:light-dark(#dbe0ff,#2b3570);    --revisao-t:light-dark(#1a2ad6,#c7d0ff);
  --concluido:light-dark(#c3f5a6,#1f4a2a);  --concluido-t:light-dark(#17592a,#b6f096);
  --parado:light-dark(#ffd3cc,#5c231d);     --parado-t:light-dark(#96180e,#ffbfb5);
  /* dimensão: só em marcas pequenas */
  --incremental:light-dark(#00a3a6,#00d2d3);
  --horizontal:light-dark(#a855ff,#b97aff);
  --lateral:light-dark(#ff3d9a,#ff5fac);
  /* letras */
  --grotesca:"Instrument Sans","Helvetica Neue",Arial,sans-serif;
  --serifa:"Cormorant Garamond",Georgia,serif;
  --mono:"Courier Prime","Courier New",monospace;
  --t1:500 28px/34px var(--grotesca);
  --t2:500 20px/26px var(--grotesca);
  --t3:500 16px/22px var(--grotesca);
  --corpo:400 14px/20px var(--grotesca);
  --rotulo:500 13px/18px var(--grotesca);
  --nota:400 12px/16px var(--grotesca);
  /* medidas */
  --altura:44px;
  --canto-p:6px; --canto:10px;
  --sombra:0 8px 28px rgb(20 20 20 / .18);
}
[data-tema=claro]{color-scheme:light}
[data-tema=escuro]{color-scheme:dark}
[data-densidade=compacta]{--altura:36px}
@media(pointer:coarse){[data-densidade]{--altura:44px}}

.s,.s *{box-sizing:border-box;min-width:0}
.s{font:var(--corpo);color:var(--tinta);background:var(--fundo)}
.s :where(h1,h2,h3,h4,p,ul,ol,dl,dd,figure){margin:0;padding:0}
.s :where(ul,ol){list-style:none}
.s :where(p){text-wrap:pretty}
.s :is(button,input,select,textarea){font:inherit;color:inherit}
.s :focus-visible{outline:2px solid var(--acao);outline-offset:2px}
.s svg{flex:none;display:block}

/* botões */
.s-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:var(--altura);padding:0 14px;border:1px solid var(--borda);border-radius:var(--canto-p);background:var(--superficie);font:var(--rotulo);white-space:nowrap;cursor:pointer}
.s-btn:hover{background:var(--realce)}
.s-btn.principal{background:var(--acao);border-color:var(--acao);color:var(--sobre-acao)}
.s-btn.principal:hover{background:var(--acao-forte);border-color:var(--acao-forte)}
.s-btn.quieto{border-color:transparent;background:none}
.s-btn.quieto:hover{background:var(--realce)}
.s-btn.perigo{color:var(--parado-t);border-color:currentColor}
.s-btn.perigo:hover{background:var(--parado)}
.s-btn:disabled{background:var(--realce);border-color:transparent;color:var(--suave);cursor:not-allowed}
.s-btn.icone{width:var(--altura);padding:0}
.s-btn[aria-busy=true]::before{content:"";width:14px;height:14px;border:2px solid;border-right-color:transparent;border-radius:50%;animation:s-gira .8s linear infinite}
@keyframes s-gira{to{rotate:1turn}}

/* campos */
.s-campo{display:grid;gap:6px;align-content:start}
.s-campo>span,.s-campo>label{font:var(--rotulo);color:var(--suave)}
.s-campo :is(input,select,textarea),.s-busca{width:100%;min-height:var(--altura);padding:0 12px;border:1px solid var(--borda);border-radius:var(--canto-p);background:var(--superficie)}
.s-campo textarea{padding:10px 12px;min-height:88px;resize:vertical}
.s-campo [aria-invalid=true]{border-color:var(--parado-t);box-shadow:inset 0 0 0 1px var(--parado-t)}
.s-campo .erro{font:var(--nota);color:var(--parado-t)}
.s-campo .ajuda{font:var(--nota);color:var(--suave)}
.s fieldset.s-campo{border:0;margin:0;padding:0}
.s-campo legend{padding:0;margin-bottom:6px;font:var(--rotulo);color:var(--suave)}
.s-campo input[type=checkbox],.s-marca input{width:20px;min-height:20px;height:20px;margin:0;flex:none;accent-color:var(--acao)}
.s-marca{display:flex;align-items:center;gap:10px;min-height:var(--altura)}
@media(pointer:coarse){.s :is(input,select,textarea){font-size:16px}}

/* situação: cor + símbolo + palavra */
.s-sit{display:inline-flex;align-items:center;gap:6px;min-height:28px;padding:0 10px 0 8px;border-radius:14px;font:var(--rotulo);white-space:nowrap;position:relative;background:var(--fazer);color:var(--fazer-t)}
.s-sit[data-s=andamento]{background:var(--andamento);color:var(--andamento-t)}
.s-sit[data-s=revisao]{background:var(--revisao);color:var(--revisao-t)}
.s-sit[data-s=concluido]{background:var(--concluido);color:var(--concluido-t)}
.s-sit[data-s=parado]{background:var(--parado);color:var(--parado-t)}
.s-sit select{position:absolute;inset:-8px 0;width:100%;opacity:0;cursor:pointer}
.s-sit:has(select:focus-visible){outline:2px solid var(--acao);outline-offset:2px}
.s-sit:has(select):hover{box-shadow:inset 0 0 0 1px currentColor}

/* dimensão: marca pequena + nome */
.s-dim{display:inline-flex;align-items:center;gap:6px;font:var(--rotulo);white-space:nowrap}
.s-dim svg{color:var(--borda)}
.s-dim[data-d=incremental] svg{color:var(--incremental)}
.s-dim[data-d=horizontal] svg{color:var(--horizontal)}
.s-dim[data-d=lateral] svg{color:var(--lateral)}

/* logo: sempre numa placa, que protege a marca nos dois temas */
.s-logos{display:flex;flex-wrap:wrap;gap:8px}
.s-logo{display:block;box-sizing:border-box;height:48px;max-width:160px;padding:7px 10px;object-fit:contain;border:1px solid var(--linha);border-radius:var(--canto-p);background:#fff}
.s-logo[data-fundo=escuro]{background:#141414}

.s-cod{font:400 13px/18px var(--mono);color:var(--suave)}
.s-atraso{color:var(--parado-t);font-weight:500}
.s-falta{font:var(--nota);color:var(--suave)}

/* cartão */
.s-cartao{position:relative;display:grid;gap:8px;justify-items:start;padding:12px;border:1px solid var(--linha);border-radius:var(--canto);background:var(--superficie)}
.s-cartao:hover{border-color:var(--borda)}
.s-cartao[aria-current=true]{border-color:var(--acao);background:var(--selecao)}
.s-cartao .pe{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;width:100%;font:var(--nota);color:var(--suave)}
.s-abre{padding:0;border:0;background:none;text-align:left;font:500 14px/20px var(--grotesca);cursor:pointer;overflow-wrap:anywhere}
.s-abre::after{content:"";position:absolute;inset:0}
.s-abre:focus-visible{outline:none}
.s-abre:focus-visible::after{outline:2px solid var(--acao);outline-offset:-2px;border-radius:var(--canto)}
.s-cartao .s-sit,.s-lista .s-sit{z-index:1}

/* abas */
.s-abas{display:flex;gap:4px}
.s-abas :is(button,a){text-decoration:none;display:inline-flex;align-items:center;gap:8px;min-height:var(--altura);padding:0 12px;border:0;border-bottom:2px solid transparent;background:none;font:var(--rotulo);color:var(--suave);cursor:pointer;white-space:nowrap}
.s-abas :is(button,a):hover{color:var(--tinta)}
.s-abas :is([aria-pressed=true],[aria-current=page]){color:var(--tinta);border-color:var(--acao)}

/* lista */
.s-lista{width:100%;border-collapse:collapse}
.s-lista th{padding:0 12px 8px;text-align:left;font:var(--nota);color:var(--suave)}
.s-lista td{height:calc(var(--altura) + 4px);padding:4px 12px;border-top:1px solid var(--linha)}
.s-lista tbody tr{position:relative}
.s-lista tbody tr:hover{background:var(--realce)}
.s-lista tr[aria-current=true]{background:var(--selecao)}
.s-lista .nome{min-width:200px}
.com-painel .larga{display:none}
.s-lista .num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}

/* bloco com título, números e tabela que vira pilha no celular */
.s-bloco{display:grid;gap:12px;align-content:start}
.s-bloco+.s-bloco{margin-top:32px}
.s-bloco>header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 16px}
.s-bloco>header :is(h2,h3){font:var(--t3)}
.s-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:16px 24px}
.s-nums>div{padding-top:8px;border-top:1px solid var(--linha)}
.s-nums dt,.s-nums small{display:block;font:var(--nota);color:var(--suave)}
.s-nums dd{font:var(--t2);font-variant-numeric:tabular-nums}
.s-nums dd.nd{font:var(--corpo);color:var(--suave)}

/* vazio, carregando, aviso */
.s-vazio{display:grid;gap:12px;justify-items:center;padding:48px 24px;text-align:center}
.s-vazio .v{font:italic 300 28px/32px var(--serifa)}
.s-vazio p{color:var(--suave);max-width:44ch}
.s-espera{display:grid;gap:10px}
.s-espera i{height:14px;border-radius:4px;background:var(--realce)}
.s-aviso{display:flex;align-items:center;gap:12px;padding:4px 4px 4px 16px;min-height:44px;border-radius:var(--canto);background:var(--tinta);color:var(--fundo);box-shadow:var(--sombra)}
.s-aviso button{min-height:44px;padding:0 12px;border:0;background:none;font:var(--rotulo);text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.s-aviso :focus-visible{outline-color:currentColor;outline-offset:-4px}

/* três zonas: navegação, trabalho, detalhe. Adapta à largura do próprio sistema. */
.s-app{container-type:inline-size;position:relative;height:100%;overflow:hidden;background:var(--fundo)}
.s-zonas{display:grid;grid-template-columns:216px minmax(0,1fr);height:100%}
.s-zonas.com-painel{grid-template-columns:216px minmax(0,1fr) 340px}
.s-nav{display:flex;flex-direction:column;gap:20px;padding:16px 12px;background:var(--moldura);border-right:1px solid var(--linha);overflow:auto}
.s-nav h3{padding:0 8px 6px;font:var(--nota);color:var(--suave)}
.s-nav :is(button,a){text-decoration:none;display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:var(--altura);padding:6px 8px;border:0;border-radius:var(--canto-p);background:none;font:var(--corpo);color:var(--suave);text-align:left;cursor:pointer}
.s-nav :is(button,a):hover{background:var(--realce);color:var(--tinta)}
.s-nav :is([aria-current=true],[aria-current=page]){background:var(--realce);color:var(--tinta);font-weight:500}
.s-trab{display:flex;flex-direction:column;min-height:0}
.s-topo{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:12px 24px;padding:20px 24px 8px}
.s-topo .onde{font:var(--rotulo);color:var(--suave)}
.s-topo h2{font:var(--t1);letter-spacing:-.02em}
.s-barra{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 16px;padding:0 24px 0 12px;border-bottom:1px solid var(--linha)}
.s-barra .filtro{display:flex;gap:8px;padding:6px 0 6px 12px}
.s-vista{flex:1;overflow:auto;padding:16px 24px 72px}
.s-painel{display:flex;flex-direction:column;background:var(--superficie);border-left:1px solid var(--linha);overflow:auto}
.s-painel header{display:flex;align-items:center;justify-content:space-between;padding:12px 12px 0 20px}
.s-painel .campos{display:grid;gap:16px;padding:12px 20px 24px}
.s-app>.s-aviso{position:absolute;z-index:5;left:50%;bottom:16px;translate:-50% 0;width:max-content;max-width:calc(100% - 32px)}
.s-app>.s-aviso[hidden]{display:none}
.s-so-estreito,.s-rodape{display:none}
.s-painel[hidden]{display:none}

/* quadro */
.s-quadro{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(172px,1fr);gap:12px;align-items:start}
.s-col{display:grid;gap:8px;align-content:start;min-height:200px;border-radius:var(--canto)}
.s-col>header{display:flex;align-items:center;justify-content:space-between;min-height:32px;font:var(--nota);color:var(--suave)}
.s-col>header span:first-child{display:flex;align-items:center;gap:6px;font:var(--rotulo);color:var(--tinta)}
.s-col.alvo{outline:2px dashed var(--acao);outline-offset:4px}
.s-cartao[draggable=true]{cursor:grab}

/* mapa */
.s-mapa{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
.s-raia{display:grid;gap:8px;align-content:start}
.s-raia>header{display:grid;gap:4px;padding-bottom:8px;border-bottom:1px solid var(--linha);margin-bottom:4px;min-height:92px;align-content:start}
.s-raia>header .s-dim{font:var(--t3)}
.s-raia>header p{color:var(--suave)}
.s-mapa .base{grid-column:1/-1}
.s-mapa .base>header{min-height:0}

/* linha do tempo */
.s-tempo{display:grid}
.s-tempo .t{position:relative;display:grid;grid-template-columns:200px minmax(0,1fr);align-items:center;gap:16px;min-height:calc(var(--altura) + 4px);border-top:1px solid var(--linha)}
.s-tempo .t.cab{border:0;min-height:28px;font:var(--nota);color:var(--suave)}
.s-tempo .t:not(.cab):hover{background:var(--realce)}
.s-tempo .t[aria-current=true]{background:var(--selecao)}
.s-pista{position:relative;height:24px}
.s-pista>span{position:absolute;white-space:nowrap}
.s-pista .hoje{top:-12px;bottom:-12px;width:1px;background:var(--acao)}
.s-pista .barra{top:0;height:24px;min-width:26px;padding:0 6px;border-radius:var(--canto-p);display:flex;align-items:center;overflow:hidden;background:var(--fazer);color:var(--fazer-t)}
.s-pista .barra[data-s=andamento]{background:var(--andamento);color:var(--andamento-t)}
.s-pista .barra[data-s=revisao]{background:var(--revisao);color:var(--revisao-t)}
.s-pista .barra[data-s=concluido]{background:var(--concluido);color:var(--concluido-t)}
.s-pista .barra[data-s=parado]{background:var(--parado);color:var(--parado-t)}

/* médio: o detalhe passa por cima do trabalho */
@container (max-width:1080px){
  .s-zonas.com-painel{grid-template-columns:216px minmax(0,1fr)}
  .s-painel{position:absolute;z-index:4;inset:0 0 0 auto;width:360px;box-shadow:var(--sombra)}
}
/* estreito: uma zona por vez, visões na barra de baixo */
@container (max-width:980px){.s-lista .larga{display:none}}
@container (max-width:760px){
  .s-zonas,.s-zonas.com-painel{grid-template-columns:minmax(0,1fr)}
  .s-nav{display:none}
  .s-so-estreito{display:block}
  .s-painel{width:100%;border:0;box-shadow:none}
  .s-topo{padding:12px 16px 8px}
  .s-topo h2{font:var(--t2)}
  .s-trab:not(:has(.s-rodape)) .s-barra{order:3;padding:0;border:0;border-top:1px solid var(--linha);background:var(--moldura)}
  .s-barra{padding:0}
  .s-trab:not(:has(.s-rodape)) .filtro{order:-1}
  .s-barra .filtro{width:100%;padding:8px 16px}
  .s-rodape{display:flex;border-top:1px solid var(--linha);background:var(--moldura)}
  .s-rodape a{flex:1;display:grid;justify-items:center;align-content:center;gap:2px;min-height:52px;border-top:2px solid transparent;font:var(--nota);color:var(--suave);text-decoration:none}
  .s-rodape [aria-current=page]{color:var(--tinta);border-color:var(--acao)}
  .s-abas{width:100%;gap:0}
  .s-abas :is(button,a){flex:1;flex-direction:column;justify-content:center;gap:2px;min-height:52px;padding:0 2px;font:var(--nota);border:0;border-top:2px solid transparent}
  .s-vista{padding:12px 16px 72px}
  .s-app>.s-aviso{bottom:124px}
  .s-lista thead{display:none}
  .s-lista tr{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding:10px 0;border-top:1px solid var(--linha)}
  .s-lista td{height:auto;padding:0;border:0}
  .s-lista td.nome{width:100%}
  .s-lista .num{margin-left:auto}
  .s-lista .larga{display:none}
  .s-quadro{grid-auto-columns:82%;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -16px;padding:4px 16px}
  .s-col{scroll-snap-align:center}
  .s-mapa{grid-template-columns:minmax(0,1fr)}
  .s-raia>header{min-height:0}
  .s-tempo .t{grid-template-columns:minmax(0,1fr);gap:4px;padding:8px 0}
  .s-tempo .t.cab span:first-child{display:none}
  .s-pista .hoje{top:0;bottom:0}
}
@media(prefers-reduced-motion:no-preference){
  .s-painel{animation:s-entra .18s ease-out}
  @keyframes s-entra{from{opacity:0;translate:16px 0}}
}
@media(prefers-reduced-motion:reduce){.s-btn[aria-busy=true]::before{animation-duration:3s}}
```
