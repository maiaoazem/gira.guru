# docs/ · documentação para IA (Claude e outros LLMs)

Leitor-alvo: um modelo de linguagem que vai mexer neste repositório. Texto denso, factual, sem tutorial para humano.
Idioma: português (o código, os nomes e a dona do projeto usam português).

## Status deste diretório
- PÚBLICO: o repositório `maiaoazem/gira.guru` é público no GitHub. Tudo aqui pode ser lido por qualquer pessoa.
- NÃO É PUBLICADO NO SITE: `docs` está em `.assetsignore`, então gira.guru/docs/... dá 404. Mas continua visível no GitHub.
- Consequência: só escrever aqui o que já é dedutível lendo o código público. Ver `seguranca.md` § "O que nunca escrever nestes docs".

## Fonte da verdade
1. O código (`_worker.js`, `lab/slides/index.html`, `wrangler.jsonc`) vence estes docs.
2. Se doc e código divergirem: confiar no código, corrigir o doc no mesmo commit e avisar a dona.
3. Toda mudança de comportamento, schema, rota ou chave de armazenamento atualiza o doc correspondente NO MESMO COMMIT.

## Mapa (ler conforme a tarefa)
| Tarefa | Ler |
|---|---|
| Qualquer coisa | `regras.md` (invariantes, deploy, aprovação, versão) |
| Entender o site e o Worker | `arquitetura.md` |
| Mexer em banco / criar tabela | `banco.md` + `evoluir.md` |
| Criador de slides: dados | `slides/modelo.md` |
| Criador de slides: código do navegador | `slides/cliente.md` |
| Criador de slides: API HTTP | `slides/api.md` |
| Criador de slides: comportamento validado com a dona (não quebrar) | `slides/produto.md` |
| Editor de roteiro: API, banco e sincronização | `roteiros/api.md` |
| Segurança, rotas novas, chaves | `seguranca.md` |
| Passo a passo de mudanças (campo novo, tabela nova, rota nova, release) | `evoluir.md` |
| Por que as coisas são como são | `decisoes.md` |

## Contexto privado (fora do repositório)
Riscos conhecidos ainda abertos, backlog de endurecimento e notas operacionais ficam FORA do repo, num documento privado do Projeto Claude da dona ("Outra Coisa é Possível", doc `claude/gira-guru-seguranca-interna.md`). Se você tem acesso ao Projeto, leia antes de mexer em segurança. Se não tem, não invente: pergunte.

## Convenções destes docs
- `MUST` / `NEVER` = regra dura. "preferir" = padrão que pode ceder com motivo.
- Caminhos relativos à raiz do repositório.
- Nomes de funções citados existem no código; procurar com grep antes de assumir assinatura.
