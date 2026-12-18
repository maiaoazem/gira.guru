# gira OS · sistema

O sistema operacional web da gira, em **gira.guru/os** (gira.guru/OS também leva para lá). Versão **0.1**, em validação.

## Entrar

- Pede a **senha do banco**, a mesma chave de edição de Slides e Roteiros.
- A sessão dura **12 horas** e acaba quando o navegador fecha. Depois disso, o OS pede a senha de novo.
- **sair**, no canto direito da barra, encerra a sessão na hora.

## Barra superior

| peça | o que faz |
|---|---|
| fagulha | abre a documentação: documentos de sistema (privados, por produto, só com a senha) e os `.md` públicos da pasta `os/` |
| OS · v0.1 | nome e versão |
| busca | procura arquivos e pastas por nome, código, categoria, subtítulo ou descrição. ⌘K / Ctrl+K abre a busca; ↑ ↓ e Enter escolhem |
| data e hora | relógio |

## Mesa (área de trabalho)

Clique com o botão direito num espaço vazio da mesa:

- **Nova pasta**
- **Novo link**: um arquivo que abre um endereço (`https://…` ou uma página da gira, como `/lab/marca/`)
- **Fundo por link…**: imagem da internet
- **Subir imagem de fundo…**: a imagem é reduzida para caber no banco
- **Fundo padrão**: degradê com as cores do design system
- **Arrumar ícones**

O fundo fica salvo no banco e é o mesmo em qualquer computador.

## Arquivos e pastas

- Arraste um arquivo para cima de uma pasta, seja na mesa ou numa janela de pasta aberta, para guardá-lo nela. Arraste de uma pasta aberta para a mesa para tirá-lo de lá.
- Duplo clique abre. Uma pasta mostra a lista dos itens em ordem **A–Z** ou **por tipo**. Um arquivo mostra a ficha, com imagem, descrição e o botão **abrir ↗**.
- Botão direito num item: abrir, abrir link, pôr na mesa, renomear, mudar a cor da pasta e apagar.
- Uma pasta só pode ser apagada quando está vazia.

### Pasta 2026

A pasta **2026** é alimentada pelo `lab/itens.csv`, o mesmo CSV do gira.guru/lab. Cada vez que o OS abre, ele relê o CSV:

- linha nova no CSV → arquivo novo dentro da pasta 2026;
- linha alterada → o arquivo atualiza título, descrição, link e imagem, mas continua onde você o colocou.

Os arquivos que vêm do CSV não podem ser renomeados nem apagados pelo OS. Para mudar algum deles, edite o CSV.

O **tipo** de cada arquivo é a coluna `Categoria` do CSV. As cores dos arquivos seguem a categoria: *estudos com humanos* em azul, *ferramentas* em verde e *desenvolvimento* em roxo.

## Dock

- Fica embaixo, em vidro, com as cores do design system. Os apps abrem em outra aba.
- Ao passar o mouse, o ícone cresce e mostra o nome do app.
- **+ adicionar novo app** abre o gerador de ícones. Veja `iconografia.md`.
- Botão direito num app: abrir, editar ícone, remover do dock.

Apps de hoje: **Slides** (`/lab/slides/`) e **Roteiros** (`/lab/roteiros/`).

## Onde as coisas moram

| o quê | onde |
|---|---|
| página | `os/index.html`, `os/os.css`, `os/os.js` |
| ícones | `os/icones.js` |
| servidor | rotas `/api/os/` em `_worker.js` |
| dados | banco D1 `gira-dados`: tabelas `os_itens` (arquivos e pastas), `os_apps` (dock) e `os_config` (fundo). São criadas sozinhas |
| documentação | documentos de sistema por produto (privados, guardados fora do repositório) + os `.md` desta pasta |

Para documentar algo novo do OS em público, crie um `.md` nesta pasta (`os/`). Ele passa a aparecer sozinho na fagulha. Documentos privados sobem pela própria fagulha ("+ produto" ou "subir .md").
