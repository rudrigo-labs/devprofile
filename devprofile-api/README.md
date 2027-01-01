# devprofile-api

API REST serverless do DevProfile, construída com **Hono** + **TypeScript** para rodar no **Cloudflare Workers**, com **Turso (SQLite/libSQL)** como banco de dados e **Cloudinary** para mídia (foto de perfil e documentos).

Serve de backend para o portfólio público (leitura) e para o painel administrativo (escrita autenticada).

## Tecnologias

| Peça | Uso |
| --- | --- |
| Cloudflare Workers (`cf` CLI + `@cloudflare/vite-plugin`) | Runtime e hospedagem |
| Hono 5 (TypeScript) | Framework web, rotas, CORS, JWT e cookies |
| Turso via `@libsql/client/web` | Banco SQLite/libSQL acessado por HTTP (Fetch API) |
| Cloudinary | Upload/exclusão de mídia com assinatura SHA-1 (Web Crypto) |
| PBKDF2 + SHA-256 (Web Crypto) | Hash de senha dos usuários |
| JWT HS256 em cookie `HttpOnly` | Sessão do painel administrativo |
| Vite 8 | Build e servidor de desenvolvimento |
| TypeScript 7 | Tipagem e type-check |

## Estrutura de pastas

```text
.
├── .github/workflows/deploy-worker.yml  # Deploy manual via GitHub Actions
├── cloudflare.config.ts                 # Nome do Worker, entrypoint e bindings (segredos)
├── vite.config.ts                       # Plugin Cloudflare; CORS do Vite desligado
├── tsconfig.json
├── package.json                         # Scripts: dev, build, deploy, typecheck
├── docs/infra/sql/schema.sql            # Estrutura das tabelas
└── src/
    ├── index.ts                         # Entrada: CORS dinâmico, montagem das rotas, 404/500
    ├── types.ts                         # Bindings, Variables, payloads e nome do cookie
    ├── lib/
    │   ├── auth.ts                      # Hash e verificação de senha (PBKDF2)
    │   ├── cloudinary.ts                # Assinatura, upload e exclusão no Cloudinary
    │   ├── db.ts                        # Cliente Turso (getDb)
    │   └── slug.ts                      # slugify (minúsculas, sem acento, hífens)
    ├── middleware/
    │   └── auth.ts                      # requireAuth: X-API-Key ou cookie de sessão
    └── routes/
        ├── auth.ts                      # /api/auth
        ├── health.ts                    # /api/health
        ├── home.ts                      # /api/home
        ├── projects.ts                  # /api/projects
        ├── skills.ts                    # /api/skills
        ├── documents.ts                 # /api/documents
        ├── contact.ts                   # /api/contact
        ├── media.ts                     # /api/media
        └── users.ts                     # /api/users
```

## Pré-requisitos

- **Node.js 22** e `npm` (versão usada no workflow de deploy).
- Conta no **Turso** para criar o banco.
- Conta no **Cloudinary** para obter cloud name, API key e API secret.
- Conta na **Cloudflare** para publicar o Worker.
- Repositório no **GitHub** com acesso a **Actions** e **Secrets**, se for usar o deploy recomendado.

## Do zero ao ar

Siga nesta ordem:

1. Crie o banco no Turso e aplique `docs/infra/sql/schema.sql` — passo a passo em [docs/banco-de-dados.md](docs/banco-de-dados.md).
2. Crie a conta no Cloudinary e anote cloud name, API key e API secret.
3. Preencha as variáveis locais seguindo [docs/variaveis-de-ambiente.md](docs/variaveis-de-ambiente.md).
4. Rode a API localmente e confira `GET /api/health`, como mostrado abaixo.
5. Cadastre os secrets no GitHub e publique pelo workflow manual — passo a passo em [docs/implantacao.md](docs/implantacao.md).
6. Com a API publicada, crie o primeiro usuário admin pela rota de setup.

> O banco começa vazio: com a API no ar, crie o primeiro admin com `POST /api/auth/setup` e preencha o conteúdo pelo painel administrativo. O preenchimento pelo painel é tratado na documentação do admin.

## Como rodar localmente

Na raiz do projeto da API, depois de criar o banco e preencher o arquivo local de variáveis:

```bash
npm install
npm run dev        # cf dev
```

Use a URL local exibida no terminal e valide a API e a conexão com o banco:

```bash
curl <URL-LOCAL>/api/health
```

A resposta esperada é `200`, com `status: "ok"` e `database: "ok"`. Se vier `503` com `status: "degraded"`, confira primeiro `TURSO_DATABASE_URL` e `TURSO_AUTH_TOKEN` e se o schema foi aplicado no banco certo.

Outros scripts do `package.json`:

```bash
npm run build      # cf build
npm run deploy     # cf deploy
npm run typecheck  # cf workers types && tsc
```

Os bindings são declarados em `cloudflare.config.ts`; `npm run typecheck` gera o tipo `Env` a partir dele.

Sem `ALLOWED_CORS` definido, o CORS libera as origens locais `http://localhost:5173`, `5174` e `5175`. Para o portfólio e o painel publicados chamarem a API pelo navegador, defina `ALLOWED_CORS` com as origens reais dos dois, separadas por vírgula e sem barra no final.

## Documentação

- [Arquitetura](docs/arquitetura.md)
- [Banco de dados](docs/banco-de-dados.md)
- [Variáveis de ambiente](docs/variaveis-de-ambiente.md)
- [Implantação](docs/implantacao.md)
- [Rotas](docs/rotas.md)
