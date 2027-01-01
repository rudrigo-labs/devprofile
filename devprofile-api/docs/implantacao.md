# Implantação

O Worker `devprofile-api` é publicado no **Cloudflare Workers** com a CLI `cf`. Há dois caminhos: GitHub Actions (recomendado, é o que está no repositório) e manual, da máquina local.

## Pré-requisitos

- Banco Turso criado, com `docs/infra/sql/schema.sql` aplicado (ver [banco-de-dados.md](banco-de-dados.md)).
- Conta Cloudinary criada, com cloud name, API key e API secret anotados.
- Conta Cloudflare criada, com Account ID e token de API obtidos (ver [variaveis-de-ambiente.md](variaveis-de-ambiente.md)).
- Repositório no GitHub com acesso a **Actions** e **Secrets**.
- Os 11 secrets cadastrados no repositório, só pelos nomes listados abaixo e em [variaveis-de-ambiente.md](variaveis-de-ambiente.md).

## Deploy via GitHub Actions

Workflow: `.github/workflows/deploy-worker.yml` ("Deploy Cloudflare Worker").

- **Disparo manual** (`workflow_dispatch`), com campo opcional `description` para descrever o deploy; o nome da execução mostra essa descrição.
- **Secrets necessários** — cadastre um por um em **Settings → Secrets and variables → Actions → New repository secret**, só pelos nomes:
  - Cloudflare: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
  - API: `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `API_KEY`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_APP_FOLDER`, `ALLOWED_CORS`
- **Passos do pipeline** (`ubuntu-latest`):
  1. Checkout (`actions/checkout@v4`).
  2. Node.js 22 com cache de npm (`actions/setup-node@v4`).
  3. `npm ci`.
  4. Type-check e build: `npx tsc --noEmit` e `npm run build`. Se o type-check falhar, o deploy não acontece.
  5. Gera `.secrets.env` temporário com as 9 variáveis da API e publica com `npx cf deploy --secrets-file .secrets.env`, usando `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` do ambiente.
  6. Apaga o `.secrets.env` ao final, sempre (`if: always()`).

Para publicar: abra a aba **Actions** do repositório, selecione **Deploy Cloudflare Worker**, clique em **Run workflow**, escolha a branch que contém o código e confirme. O campo de descrição é opcional. Ao final, use a URL do Worker exibida pela Cloudflare para fazer a checagem pós-deploy abaixo.

## Deploy manual

Da máquina local, com as variáveis disponíveis para a CLI `cf`:

```bash
npm install
npm run build
npm run deploy     # cf deploy
```

O caminho completo e recomendado para seguir sozinho é o GitHub Actions acima. O README original do projeto indica apenas `npm run deploy`; como fornecer as variáveis/segredos no deploy manual (arquivo de segredos, login na CLI etc.) **não consta nos arquivos enviados** além do que o workflow faz com `--secrets-file`.

## Pós-deploy

1. Acesse `GET /api/health` na URL do Worker: esperado `200` com `status: "ok"` e `database: "ok"`. Se o banco não responder, retorna `503` com `status: "degraded"` — confira os secrets do Turso e se o schema foi aplicado no banco certo.
2. Se for a primeira implantação, crie o primeiro usuário admin. O banco começa vazio; envie um `POST` para `/api/auth/setup` com e-mail e senha de no mínimo 8 caracteres. Exemplo com `curl` (troque a URL e as credenciais pelos seus valores, sem versionar a senha):

   ```bash
   curl -X POST <URL-DA-API>/api/auth/setup \
     -H "Content-Type: application/json" \
     -d '{"email":"voce@exemplo.com","password":"<senha-forte>"}'
   ```

   A resposta esperada é `201`. A rota se bloqueia com `403` assim que o primeiro usuário existe. Depois disso, preencha o conteúdo pelo painel administrativo; esse preenchimento é tratado na documentação do admin.
3. Confira se o secret `ALLOWED_CORS` contém as origens reais do portfólio e do painel, separadas por vírgula e sem barra no final; sem isso, só as origens locais são liberadas e o painel publicado não consegue chamar a API pelo navegador. Se alterar o secret, rode o workflow novamente.

Domínio customizado para o Worker **não consta nos arquivos enviados**.
