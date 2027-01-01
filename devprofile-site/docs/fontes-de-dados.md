# Fontes de dados: `json` ou `api`

O site exibe cinco conjuntos de conteúdo — página inicial, projetos, competências, documentos e contatos — e busca cada um deles em uma de duas fontes. A escolha é feita pela variável `VITE_DATA_SOURCE` (ver [variáveis de ambiente](variaveis-de-ambiente.md)) e vale para o site inteiro: não dá para misturar as duas fontes.

A escolha acontece em `src/services/portfolioService.ts`: se `VITE_DATA_SOURCE` for `api`, o site usa o `apiProvider`; em qualquer outro caso (inclusive sem a variável definida), usa o `jsonProvider`. Os dois implementam a mesma interface (`src/services/portfolioProvider.ts`), por isso as páginas não mudam conforme o modo — só muda de onde o conteúdo vem.

## Modo `json` (padrão)

O conteúdo fica em arquivos JSON dentro do próprio projeto, em `content/data/`:

| Arquivo | Conteúdo | Buscado em |
| --- | --- | --- |
| `home.json` | Foto, nome, título profissional e apresentação | `/data/home.json` |
| `projects.json` | Lista de projetos | `/data/projects.json` |
| `skills.json` | Categorias de competências e itens | `/data/skills.json` |
| `documents.json` | Lista de documentos (título + URL) | `/data/documents.json` |
| `contact.json` | Lista de contatos (tipo + valor) | `/data/contact.json` |

Como funciona:

- **Em desenvolvimento** (`npm run dev`), um plugin no `vite.config.ts` (`serveLocalContent`, ativo só no servidor de dev) serve esses arquivos a partir de `content/data/`. Ele também serve, se as pastas existirem localmente: `content/photo/` em `/data/` (é assim que uma foto local pode ser referenciada como `/data/profile.jpg`), `content/docs/` em `/docs/` e `content/files/` em `/files/`. Só arquivos soltos são servidos — sem subpastas.
- **Em produção**, o workflow de deploy copia `content/data/` para `dist/data/` antes de publicar, então os JSONs vão junto com o site e o modo `json` funciona publicado, sem API. O mesmo vale para `content/photo/`, `content/docs/` e `content/files/` **se** essas pastas existirem no repositório no momento do deploy — mas elas estão no `.gitignore` (guardam arquivos pessoais) e não vêm no repositório. Quem quiser publicar documentos/foto por esse caminho precisa versionar as pastas no próprio repositório (tirando-as do `.gitignore`) ou hospedar os arquivos fora e referenciar a URL completa nos JSONs.

Para preencher o conteúdo neste modo, edite os JSONs seguindo [conteúdo em JSON](conteudo-json.md). Toda alteração de conteúdo exige um novo deploy para aparecer no site publicado.

## Modo `api`

O conteúdo vem da **devprofile-api**, buscado nestes endereços (a partir da URL configurada em `VITE_API_URL`):

| Conteúdo | Endereço |
| --- | --- |
| Página inicial | `GET /api/home` |
| Projetos | `GET /api/projects` |
| Competências | `GET /api/skills` |
| Documentos | `GET /api/documents` |
| Contatos | `GET /api/contact` |

Neste modo:

- Quem cadastra e mantém o conteúdo é o **devprofile-admin** (o painel), que grava na API. O site só lê e exibe — não há edição pelo site.
- Os arquivos de `content/data/` não são usados (o workflow ainda os copia para o build, mas o site não os busca).
- Alterar o conteúdo pelo painel reflete no site sem novo deploy, porque a leitura é feita a cada visita.
- A API precisa estar acessível pelo navegador do visitante e liberar a origem do site no CORS dela, senão o navegador bloqueia as leituras e as páginas mostram erro.
- Sem `VITE_API_URL` definida, o site tenta a API local em `http://localhost:8787` (ver [variáveis de ambiente](variaveis-de-ambiente.md)).

## Qual escolher

- **`json`**: o caminho mais simples — um projeto só, sem API, sem painel, sem banco. Em troca, cada mudança de conteúdo é editar arquivo e republicar.
- **`api`**: o caminho completo do DevProfile — conteúdo mantido pelo painel, sem republicar o site a cada ajuste. Exige publicar também a devprofile-api e o devprofile-admin.
