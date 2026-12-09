# Editor futuro · especificação (v1, 09.12.2026)

Editor de texto em **blocos de conexão**. Primeiro se constrói a estrutura do texto (blocos e as linhas entre eles); depois uma IA escreve o texto percorrendo essa estrutura. O editor exporta o mapa em CSV e JSON e importa de volta.

Endereço: `/blog/editor-futuro/`. Visual: design system Outra Coisa é Possível. As referências visuais ainda vão chegar.

## 1. Blocos

- **Há um tipo só de bloco.** Ele tem um **texto** e pode ter um **link**. Quem dá o papel de cada bloco é a ligação, não o bloco.
- **Link:** ao colar um link, o editor pede ao site (`/api/link?url=`) o título, o resumo (short) e a imagem da página, e mostra isso no bloco.
- **Bloco inicial = título.** Todo mapa começa nele, e tudo o que vem depois faz parte dele.
- **Papel** (opcional): proposta, defesa, contra-argumento, exemplo, dado, pergunta, conclusão.
- **Nota para a IA** (opcional): instrução livre.
- **Contexto:** o bloco de fundo, com nome e descrição ("tudo aqui é sobre A"). Os blocos que estão em cima dele pertencem a ele. Um nível só, por enquanto.

## 2. Ligações

| linha | sentido | define o percurso? | exemplos de nome |
|---|---|---|---|
| **Seta** | daqui para lá | sim | sustenta, mas, portanto, porque, aprofunda, responde |
| **Conector** | isso com isso | não | ecoa, contrasta, compara, é o mesmo que |
| **Âncora** | prende um bloco como fonte | não | prova, ilustra, contesta, contextualiza |

- De um bloco podem sair **quantas linhas você quiser**, de qualquer tipo.
- **Para nomear:** clique duas vezes na linha, ou use o botão direito → "Nomear". O nome é livre e o editor sugere os nomes já usados.
- **Toda linha tem ID**, e por isso **um bloco pode apontar para uma linha** e explicar aquela relação.
- **Pode ser circular:** o final pode voltar ao começo. Um bloco ligado a essa linha pode explicar o fechamento.
- Não é hipertexto: o texto final é um só, linear.

## 3. Percurso (ordem do texto)

1. Começa no bloco inicial e segue as **setas**.
2. **Ramos:** quando um bloco aponta para vários, eles entram na ordem da posição no quadro (de cima para baixo, da esquerda para a direita). O campo `numero` da seta força uma ordem.
3. **Retorno:** uma seta que chega num bloco já percorrido vira `retorno = sim`. O bloco não se repete, e a IA retoma a ideia (isso cobre o texto circular).
4. Âncoras, conectores e blocos que explicam linhas não entram na ordem: eles acompanham o bloco ou a linha a que estão presos.

## 4. Blocos desconectados

Eles podem existir enquanto se trabalha. Antes de exportar ou gerar, o editor mostra a lista dos blocos sem nenhuma ligação e pergunta: **ligar agora ou seguir assim?**

## 5. Exportação parcial

É possível exportar só uma parte do mapa: um contexto, ou uma seleção de blocos com tudo o que está preso a eles. O arquivo marca `parcial = sim` e diz de onde partiu.

## 6. IDs, exportar e importar

- Cada mapa tem um código (`M07`). IDs: `M07-C01` (contexto), `M07-B012` (bloco), `M07-L003` (linha). Assim dá para misturar mapas sem colisão.
- **Exporta** CSV e JSON, com o mesmo conteúdo.
- **Importa** CSV e JSON. Um ID que já existe **atualiza** o que está no mapa; um ID novo é **acrescentado**. É assim que se reaproveitam blocos e fontes de outros mapas.
- A posição (`x`, `y`) vai no arquivo, para o mapa voltar com o mesmo desenho.

### Colunas do CSV

| coluna | uso |
|---|---|
| `registro` | `mapa`, `contexto`, `bloco` ou `ligacao` |
| `id` | ID único |
| `ordem` | lugar no percurso (blocos na espinha) |
| `contexto` | ID do contexto do bloco |
| `texto` | o conteúdo do bloco, ou o nome e a descrição do contexto |
| `papel` | proposta, defesa… (opcional) |
| `inicial` | `sim` no bloco inicial |
| `link`, `link_titulo`, `link_short`, `link_imagem`, `link_site` | dados do link |
| `tipo_ligacao` | `seta`, `conector` ou `ancora` |
| `nome_ligacao` | o nome dado à linha |
| `numero` | ordem forçada entre ramos (setas) |
| `de`, `para` | pontas da ligação; `para` aceita bloco **ou linha** |
| `retorno` | `sim` quando a seta volta a um bloco já percorrido |
| `descricao` | descrição do contexto |
| `cor` | cor do contexto |
| `nota_ia` | instrução livre |
| `x`, `y`, `w`, `h` | posição no quadro (e tamanho, nos contextos) |
| `parcial`, `origem` | na linha `mapa`: se é exportação parcial e de onde partiu |

O JSON tem `mapa`, `contextos[]` (com a lista de blocos de cada um), `blocos[]`, `ligacoes[]` (com `para_tipo`: bloco ou ligação) e `percurso[]` (a lista de IDs na ordem).

O papel `fonte` (bloco que ancora outro) e `explica` (bloco que aponta para uma linha) é dado pela ligação, quando o bloco não tem papel escolhido.
