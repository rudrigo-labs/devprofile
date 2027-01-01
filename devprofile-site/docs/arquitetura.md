# Arquitetura

O site é uma SPA (aplicação de página única) em React + TypeScript, com visual de editor de código: barra de atividades, barra lateral, abas e barra de status em volta da área de conteúdo, nas cores do tema VS Code definidas em `tailwind.config.js` (cores `vscode-*`, fontes Inter e Fira Code).

## Rotas e páginas

As rotas são definidas em `src/main.tsx` (React Router), todas dentro do `Layout` (`src/layout/Layout.tsx`), que monta a moldura do editor:

| Rota | Página | Conteúdo |
| --- | --- | --- |
| `/` | `Home` | Foto, nome, título profissional e apresentação |
| `/projetos` | `Projects` | Cards dos projetos |
| `/projetos/:slug` | `ProjectDetails` | Detalhe de um projeto; o `slug` é gerado do título (`src/utils/projectSlug.ts`) |
| `/competencias` | `Skills` | Categorias de competências e itens |
| `/documentos` | `Documents` | Lista de documentos |
| `/documentos/:slug` | `DocumentViewer` | Visualizador de documento (PDF e imagens) |
| `/contato` | `Contact` | Contatos e redes sociais |

As abas fixas do editor (início, projetos, competências, documentos, contato) e a aba dinâmica de projeto/documento aberto são resolvidas em `src/utils/editorTabs.ts`.

## Fluxo de dados

Cada página busca seu conteúdo por um hook próprio (`src/hooks/`): `useHome`, `useProjects`, `useSkills`, `useDocuments` e `useContact`. Todos devolvem `{ data, loading, error }` e chamam o `portfolioService` (`src/services/portfolioService.ts`).

O `portfolioService` é um dos dois providers, escolhido uma única vez, na carga do site, conforme `VITE_DATA_SOURCE` (ver [fontes de dados](fontes-de-dados.md)):

- `jsonProvider` — busca `/data/home.json`, `/data/projects.json`, `/data/skills.json`, `/data/documents.json` e `/data/contact.json`.
- `apiProvider` — busca `/api/home`, `/api/projects`, `/api/skills`, `/api/documents` e `/api/contact` na URL de `VITE_API_URL` (padrão `http://localhost:8787`).

Os dois implementam a interface `PortfolioProvider` (`src/services/portfolioProvider.ts`) e devolvem os tipos de `src/types/portfolio.ts` (`HomeData`, `Project`, `SkillsData`, `DocumentItem`, `ContactData`). É esse contrato comum que permite trocar a fonte sem tocar nas páginas — e é também o formato que os JSONs de `content/data/` e as respostas da API precisam seguir.

Não há autenticação nem escrita no site: ele só lê e exibe. O cadastro do conteúdo, no modo `api`, é feito pelo devprofile-admin.

## Conteúdo local em desenvolvimento

Em `npm run dev`, o plugin `serveLocalContent` do `vite.config.ts` serve arquivos da pasta `content/`:

| Endereço | Pasta servida |
| --- | --- |
| `/data/<arquivo>` | `content/data/`, depois `content/photo/` |
| `/docs/<arquivo>` | `content/docs/` |
| `/files/<arquivo>` | `content/files/` |

O plugin só existe no servidor de desenvolvimento (`apply: 'serve'`) e só serve arquivos soltos, sem subpastas. Em produção, quem coloca esse conteúdo no ar é o workflow de deploy, copiando as pastas para dentro de `dist/` (ver [implantação](implantacao.md)). As pastas `content/photo/`, `content/docs/` e `content/files/` estão no `.gitignore` e não fazem parte do repositório.

## Build

`npm run build` roda `tsc -b && vite build`: confere os tipos e gera o site estático em `dist/`. As variáveis `VITE_DATA_SOURCE` e `VITE_API_URL` são embutidas nesse momento (ver [variáveis de ambiente](variaveis-de-ambiente.md)). O `npm run preview` serve o build localmente para conferência.
