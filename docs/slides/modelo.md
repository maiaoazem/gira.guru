# slides · modelo de dados

Um mesmo formato serve para três lugares: o estado no navegador (`S`), as linhas do D1 (`dados`) e os arquivos `.json` exportados.

## Envelope
```ts
type Pacote = {
  schema: "gira-slides"; version: 1;
  kind: "library" | "narrative" | "collection" | "slide" | "selection";
  exported?: string;                       // ISO
  themes: Record<id, Tema>;
  slides: Record<id, Slide>;
  collections: Record<id, Colecao>;
  narratives: Record<id, Narrativa>;
  slide?: Slide;                           // forma antiga de um slide só; importarJSON aceita
};
// estado do navegador = Pacote + settings + ui (settings/ui NÃO vão ao banco)
type Estado = Pacote & {
  settings: { publishedIndex: string; defaultTheme: string };
  ui: { view: "narrativas"|"colecoes"|"biblioteca"|"narrativa"|"colecao"|"publicadas"|"publicada"; id: string|null; layout: "lista"|"mosaico" };
};
```

## Entidades
```ts
type Slide = {
  id: string;            // "s_" + aleatório (uid)
  title: string;         // OBRIGATÓRIO, não vazio
  html: string;          // HTML livre 1920×1080, já passado por sanitize(); fragmento ou documento completo
  notes: string; tags: string[];
  theme: string;         // id de Tema ou "" (sem tema)
  owner: string|null;    // id da Narrativa se o slide é EXCLUSIVO dela; null = biblioteca/coleção
  rev: number;           // sobe a cada edição de html/tema; usado na chave da miniatura
  updated: string;       // ISO
};
type Colecao = { id: string /* "c_" */; title: string; color: Pastel; items: string[] /* ids de Slide, ordem */; updated: string };
type Narrativa = {
  id: string /* "n_" */; title: string; color: Pastel; updated: string;
  blocks: Bloco[];
  logo?: boolean;        // fagulha do laborateliê em todos os slides desta narrativa
  theme?: string;        // tema aplicado a TODOS os slides só nesta narrativa ("" = o de cada slide)
  slug?: string|null;    // publicada no banco quando não nulo (espelho da coluna slug)
  description?: string;
};
type Bloco =
  | { id: string /* "b_" */; type: "slide"; ref: string /* Slide.id */ }
  | { id: string; type: "collection"; ref: string /* Colecao.id */;
      items: string[];   // EXATAMENTE os slides que entraram (snapshot de ids)
      visto: string[];   // c.items no momento da inserção (para o futuro "acompanhar coleção")
      range?: [string,string] /* LEGADO: convertido por fixarBloco ao abrir */ };
type Tema = { id: string; name: string; css: string /* URL de .css OU CSS inline */ };
type Pastel = "rosa"|"ouro"|"turquesa"|"violeta"|"cobalto";
```
IDs aceitos pelo servidor: `/^[A-Za-z0-9_-]{1,80}$/` (`slidesIdOk`). Slugs: `/^[a-z0-9][a-z0-9-]{0,79}$/`.

## Invariantes (MUST)
1. Todo slide tem `title` não vazio.
2. `owner` = id de narrativa ⇒ o slide é exclusivo dela. Ao entrar numa coleção (`promover`, `pegarSlidesParaColecao`, criar coleção), `owner` vira `null`.
3. Vinculado é o padrão: blocos e coleções guardam REFERÊNCIAS (ids), nunca cópias. Editar um slide muda todos os lugares. Só "desvincular" ou "duplicar" criam cópias (`copiarSlide`, com id novo).
4. Bloco de coleção mostra `c.items ∩ b.items`, na ordem de `c.items` (`idsDoBloco`). Slide novo na coleção NÃO entra em narrativas já montadas. Slide removido da coleção some do bloco.
5. Sequência de uma narrativa = `blocks.flatMap(idsDoBloco)` (`slidesDaNarrativa`). O mesmo slide pode aparecer mais de uma vez.
6. Referência quebrada (slide ou coleção apagados) é tolerada: o cliente mostra "apagado", e o servidor e a exportação ignoram.
7. O tema da narrativa e o logo NÃO entram no `html` do slide: são aplicados na composição (`compor`).
8. `settings` e `ui` são locais de cada navegador e nunca vão ao banco.

## Legado tratado ao carregar (não remover)
- Bloco de coleção sem `items` ou com `range` → `fixarBloco` converte (`fixarTudo()` no início e no import).
- Tema `outra-coisa` com CSS embutido antigo → trocado pela URL `/lab/slides/temas/outra-coisa.css`.
- Estado no localStorage `gira-slides-v1` → migrado para o IndexedDB.

## Publicadas por arquivo (sem banco)
- `lab/slides/publicadas/index.json`: `{schema:"gira-slides-publicadas", version:1, narratives:[{title, url (relativa ao index), description}]}`.
- Cada narrativa é um Pacote `kind:"narrative"`. Imagens embutidas são extraídas para `publicadas/<nome>/`.
- `GET /api/slides/publicadas` devolve a mesma forma; `url` aponta para `/api/slides/p/<slug>`.
