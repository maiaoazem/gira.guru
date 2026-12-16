# regras · invariantes do repositório

## Fluxo de trabalho
- MUST: `git pull --ff-only origin main` antes de editar.
- MUST: instalar a trava em todo clone novo: `ln -sf ../../scripts/checar-segredos.sh .git/hooks/pre-commit`.
- Deploy: push na `main` → Cloudflare Worker `maia-oazem` publica sozinho em 1–2 min. Não há staging. Todo push vai direto para produção.
- Aprovação: mudanças em algo que já está no ar precisam de aprovação da dona antes do push. Arquivos novos podem subir direto. Um pedido explícito da dona sobre uma ferramenta vale como aprovação para aquela mudança.
- Testar antes de subir: ver `evoluir.md` § "Testar localmente".

## Segredos
- NEVER: chave, token, senha ou valor de segredo em arquivo do repositório, em commit, em doc ou na conversa.
- Segredos do Worker só existem no painel do Cloudflare (tipo Secret). Hoje: `EDITOR_CHAVE`.
- Para teste local, usar `.dev.vars` com um valor falso. O arquivo é ignorado pelo git, pelo site e pela trava.
- IDs de recurso (ex.: `database_id` do D1 em `wrangler.jsonc`) NÃO são segredo e podem ficar no repo.

## Código
- Sem etapa de build. Cada ferramenta é HTML/CSS/JS puro, normalmente num arquivo só (`lab/<nome>/index.html`).
- Bibliotecas: CDN (cdnjs / jsdelivr) carregadas sob demanda, ou cópia local em `vendor/` (ex.: `lab/slides/export/vendor/`).
- Nomes de funções e variáveis em português; manter o estilo existente do arquivo.
- Ferramentas do lab: seguir `CLAUDE.md` § "Lab aberto" (menu superior, cartão, links absolutos).

## Versão do criador de slides
- `const VERSAO` em `lab/slides/index.html` aparece no canto da tela.
- MUST: subir a versão a cada mudança publicada no criador (0.9 → 0.10 → 0.11…) e informar a nova versão à dona na resposta.

## Compatibilidade de dados
- NEVER: quebrar a leitura de dados já salvos (IndexedDB dos navegadores, linhas do D1, JSON exportados, `publicadas/*.json`).
- Mudança de formato = migração tolerante no carregamento (ver `evoluir.md`), nunca exigir limpeza manual.
- `schema: "gira-slides"` + `version: 1` é o contrato dos JSON. Só subir `version` com migração escrita.
