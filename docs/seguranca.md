# segurança

## Premissas
- Repositório público. Quem ataca lê o mesmo código que você. A segurança NÃO pode depender de segredo do código, só de segredos fora dele (`EDITOR_CHAVE`) e de validação no servidor.
- Uma pessoa edita (a dona). Visitantes só leem o que foi publicado.
- Ativos: (1) a chave de edição; (2) o conteúdo do D1, incluindo rascunhos de clientes não publicados; (3) a reputação do domínio (não virar proxy aberto nem hospedar conteúdo malicioso); (4) a conta Cloudflare/GitHub, fora do escopo do código.

## O que nunca escrever nestes docs, em commits ou em issues (o repo é público)
- Valores de segredo, mesmo parciais, nem "começa com…".
- Onde a dona guarda senhas e chaves, e quem mais tem acesso às contas.
- Vulnerabilidades conhecidas ainda NÃO corrigidas, ou como explorá-las. Essas vão para o doc privado do Projeto (ver `README.md`). Depois de corrigidas, podem virar uma linha genérica em `decisoes.md`.
- Conteúdo de clientes (nomes de projetos não publicados, dados de narrativas privadas).
- E-mails, telefones e dados pessoais que já não estejam publicados no site.

## Controles que existem (manter)
| Camada | Controle | Onde |
|---|---|---|
| Segredo | `EDITOR_CHAVE` só no painel do Cloudflare; comparação com hash e tempo constante | `slidesChaveOk` |
| Repo | trava pre-commit contra padrões de chave e arquivos de chave; `.gitignore` e `.assetsignore` | `scripts/checar-segredos.sh` |
| SQL | só `prepare().bind()`; nomes de tabela só vindos de constantes | `apiSlides`, `slidesPacote` |
| Entrada | regex para id e slug; corpo precisa ser objeto; item inválido é ignorado | `slidesIdOk`, `slidesSlugOk` |
| API | sem CORS: outro site não lê respostas nem manda `Authorization` (o preflight falha) | `slidesJson` |
| Proxy | `/api/imagem` e `/api/link`: só http(s), bloqueia localhost, `.local`, `.internal`, IP literal e o próprio domínio; tempo e tamanho máximos; `/api/imagem` só aceita `image/*` e recusa SVG | `imagemExterna`, `lerLink` |
| HTML dos slides | `sanitize()` + iframe `sandbox="allow-same-origin"` sem `allow-scripts` (as duas camadas juntas) | `lab/slides/index.html` |
| Publicação | só via `publicar` com chave; o visitante recebe apenas a narrativa e o que ela referencia | `slidesPacote` |

## Regras para mudanças (checklist MUST)
Rota nova no Worker:
- [ ] Decidir: aberta ou com chave? Por padrão, com chave. Aberta só para dados que já são públicos por decisão da dona.
- [ ] Validar cada parâmetro (tipo, regex, tamanho). Nada de usuário vira nome de tabela, coluna ou SQL.
- [ ] Erro como `{erro}`, sem stack nem detalhe interno em rota aberta.
- [ ] Não adicionar `Access-Control-Allow-Origin: *` em rota que lê dados privados.
- [ ] Se a rota busca URL externa: reaproveitar os bloqueios de host de `imagemExterna`, com timeout e limite de tamanho.

HTML, CSS e iframes:
- [ ] NEVER adicionar `allow-scripts` aos iframes de slide (combinado com `allow-same-origin`, o slide leria a chave e o estado).
- [ ] NEVER usar `innerHTML` com conteúdo do usuário fora de iframe sandbox; usar `el()`/`textContent` e `esc()`.
- [ ] Ao criar um caminho novo de entrada de HTML, passar por `sanitize()`.

Origem compartilhada:
- [ ] Toda página nova em gira.guru roda na mesma origem do criador e enxerga o localStorage com a chave. Página nova MUST NOT carregar script de origem não confiável, nem executar HTML ou JS de terceiros fora de sandbox. Ferramenta que precisa rodar código de terceiro vai para um subdomínio próprio ou para um iframe sandbox SEM `allow-same-origin`.
- [ ] CDN novo: preferir cdnjs/jsdelivr com versão fixa ou uma cópia em `vendor/`.

Segredos novos:
- [ ] Criar como Secret no painel (a dona faz). No código, só `env.NOME`. Documentar aqui só o NOME e para que serve.
- [ ] Teste local com `.dev.vars` (valor falso).

## Segredos existentes (só nomes)
| Nome | Onde | Uso |
|---|---|---|
| `EDITOR_CHAVE` | Worker `maia-oazem` → Settings → Variables and Secrets | escrita e leitura privada de `/api/slides/*` |

## Se suspeitar de vazamento
Avisar a dona na hora. A ação é dela: trocar `EDITOR_CHAVE` no painel (todo navegador conectado vai pedir a chave nova) e, se preciso, restaurar o D1 com Time Travel. Nunca colar a chave nova na conversa.
