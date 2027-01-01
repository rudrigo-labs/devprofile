# devprofile (site)

Site público do DevProfile: um portfólio profissional em **React** + **TypeScript**, com visual inspirado em editor de código (tema VS Code), estilizado com **Tailwind CSS**. As páginas são: início, projetos (com página de detalhes por projeto), competências, documentos (com visualizador) e contato.

O conteúdo exibido — nome, apresentação, projetos, competências, documentos e contatos — vem de uma de duas fontes, escolhida pela variável `VITE_DATA_SOURCE`:

- **`json`** (padrão): o site lê os arquivos de `content/data/` (`home.json`, `projects.json`, `skills.json`, `documents.json`, `contact.json`). Não precisa de API nem de painel: você edita os JSONs e publica o site.
- **`api`**: o site consome a **devprofile-api**, e o conteúdo é cadastrado pelo **devprofile-admin** (o painel). Nesse modo, os JSONs de `content/data/` não são usados.

Os dois modos são explicados em detalhe em [docs/fontes-de-dados.md](docs/fontes-de-dados.md). Escolha um deles antes de começar: ele define como você vai preencher o conteúdo e quais variáveis configurar.

## Tecnologias

| Peça | Uso |
| --- | --- |
| React 18.3 + TypeScript 5.6 | Interface e tipagem |
| Vite 6.4 (`@vitejs/plugin-react` 4.3) | Servidor de desenvolvimento e build |
| React Router 7.13 | Rotas das páginas |
| Tailwind CSS 3.4 (+ PostCSS/Autoprefixer) | Estilos; cores do tema em `tailwind.config.js` |
| framer-motion 12.29 | Animações |
| lucide-react 0.563 | Ícones |
| clsx + tailwind-merge | Composição de classes |
| sass 1.97 | Suporte a SCSS |

Versões conforme o `package.json` (nome do pacote: `devprofile`, privado). Scripts disponíveis: `dev` (Vite), `build` (`tsc -b && vite build`) e `preview`. Não há script de lint neste projeto. O servidor de desenvolvimento usa a porta fixa **5175** (`vite.config.ts`, com `strictPort`).

## Estrutura de pastas

```text
index.html                    # Página de entrada: título, metas, Open Graph/Twitter
vite.config.ts                # Plugin React + servidor de conteúdo local (só em dev); porta 5175
tailwind.config.js            # Tema (cores "vscode-*", fontes Inter e Fira Code)
postcss.config.js             # Tailwind + Autoprefixer
tsconfig.json                 # TypeScript do src/ (referencia tsconfig.node.json)
.env.example                  # Modelo das variáveis VITE_DATA_SOURCE e VITE_API_URL
public/
├── robots.txt                # Para buscadores — troque o domínio placeholder
└── sitemap.xml               # Páginas do site — troque o domínio placeholder
content/
└── data/                     # JSONs-modelo do modo json (valores autoexplicativos)
    ├── home.json
    ├── projects.json
    ├── skills.json
    ├── documents.json
    └── contact.json
src/
├── main.tsx                  # Entrada: rotas (/, /projetos, /competencias, /documentos, /contato)
├── index.css                 # Tailwind + fundo/tema global
├── layout/Layout.tsx         # Moldura do editor (barras, abas, área de conteúdo)
├── components/               # ActivityBar, Sidebar, StatusBar, Tooltip
├── pages/                    # Home, Projects, ProjectDetails, Skills, Documents,
│                             #   DocumentViewer, Contact
├── hooks/                    # useHome, useProjects, useSkills, useDocuments, useContact
├── services/
│   ├── portfolioProvider.ts  # Interface comum das duas fontes de dados
│   ├── jsonProvider.ts       # Modo json: busca /data/*.json
│   ├── apiProvider.ts        # Modo api: busca /api/* na devprofile-api
│   └── portfolioService.ts   # Escolhe o provider conforme VITE_DATA_SOURCE
├── types/portfolio.ts        # Tipos do conteúdo (HomeData, Project, etc.)
└── utils/                    # Abas do editor e slug dos projetos/documentos
```

As pastas `content/docs/`, `content/files/` e `content/photo/` **não** fazem parte do repositório: estão no `.gitignore` porque guardam arquivos pessoais (documentos, downloads e foto). Se você as criar localmente, o servidor de desenvolvimento as serve (ver [docs/fontes-de-dados.md](docs/fontes-de-dados.md)); em produção, o workflow de deploy as copia para o build apenas se existirem no repositório — o que, com o `.gitignore` atual, não acontece.

## Pré-requisitos

- **Node.js e npm** para instalar as dependências e rodar os scripts do `package.json`. (O workflow de deploy usa Node 22.)
- No modo `api`: a **devprofile-api publicada e acessível** pelo navegador do visitante, com o conteúdo já cadastrado pelo devprofile-admin, e a origem do site liberada no CORS da API.
- No modo `json`: nenhum serviço externo — só os arquivos de `content/data/`.

## Do zero ao ar

Siga nesta ordem:

1. **Escolha a fonte de dados** e configure as variáveis — ver [docs/variaveis-de-ambiente.md](docs/variaveis-de-ambiente.md). Para testar localmente, copie `.env.example` para `.env.local` e ajuste. Sem nenhuma variável, o site roda no modo `json`.
2. **Preencha o conteúdo** conforme o modo escolhido:
   - `json`: edite os cinco arquivos de `content/data/`, trocando cada valor-modelo pelo seu — o guia campo a campo está em [docs/conteudo-json.md](docs/conteudo-json.md).
   - `api`: cadastre o conteúdo pelo devprofile-admin; o site apenas exibe o que a API devolver.
3. **Personalize a identidade do site** (vale para os dois modos):
   - `index.html`: troque "Seu Nome", as descrições e `seu-dominio.com.br` pelos seus dados.
   - `public/og-image.jpg`: coloque a sua imagem de compartilhamento (1200×630). O `index.html` já referencia `/og-image.jpg`, mas o arquivo não vem no repositório — sem ele, o compartilhamento em redes sociais fica sem imagem.
   - `public/robots.txt` e `public/sitemap.xml`: troque `seu-dominio.com.br` pelo seu domínio.
4. **Instale e rode localmente:**

   ```bash
   npm install
   npm run dev
   ```

   O site sobe em `http://localhost:5175` (porta fixa no `vite.config.ts`). Confira todas as páginas: início, projetos e o detalhe de um projeto, competências, documentos e contato.
5. **Publique** pelo workflow **Deploy Cloudflare Pages** do GitHub Actions, disparado manualmente — o roteiro completo, com os secrets necessários, está em [docs/implantacao.md](docs/implantacao.md).

> As variáveis `VITE_*` são embutidas no build: trocar a fonte de dados ou a URL da API depois de publicado exige gerar um novo build (rodar o workflow de novo).

## Documentação

- [Arquitetura](docs/arquitetura.md)
- [Fontes de dados: json ou api](docs/fontes-de-dados.md)
- [Conteúdo em JSON (modo json)](docs/conteudo-json.md)
- [Variáveis de ambiente](docs/variaveis-de-ambiente.md)
- [Implantação](docs/implantacao.md)
