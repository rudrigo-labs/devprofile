# Implantação

O site é um site estático publicado no **Cloudflare Pages** pelo workflow `.github/workflows/deploy-cloudflare.yml`, disparado manualmente no GitHub Actions. O build é `npm run build` (`tsc -b && vite build`, conforme o `package.json`) e a saída vai para a pasta `dist/` (ignorada pelo Git no `.gitignore`).

## Pré-requisitos

- Conta na Cloudflare (o projeto no Pages é criado pelo próprio workflow no primeiro deploy).
- Conteúdo preenchido e identidade personalizada, conforme o roteiro do [README](../README.md) — incluindo `public/og-image.jpg` e a troca de `seu-dominio.com.br` em `index.html`, `public/robots.txt` e `public/sitemap.xml`.
- No modo `api`: devprofile-api publicada, com o conteúdo cadastrado pelo devprofile-admin.
- Os quatro secrets abaixo cadastrados no repositório do GitHub, em **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | O que é |
| --- | --- |
| `VITE_DATA_SOURCE` | Fonte do conteúdo no build publicado: `json` ou `api` (ver [variáveis de ambiente](variaveis-de-ambiente.md)). Não é segredo de verdade — vai embutido no site —, mas o workflow o lê como secret. |
| `VITE_API_URL` | URL pública da devprofile-api, embutida no build. Só é usada se `VITE_DATA_SOURCE` for `api`, mas o workflow a lê de qualquer forma. Também não é segredo de verdade. |
| `CLOUDFLARE_API_TOKEN` | Token de API da Cloudflare com permissão para gerenciar o Cloudflare Pages na conta. Crie em **My Profile → API Tokens** no painel da Cloudflare. |
| `CLOUDFLARE_ACCOUNT_ID` | ID da conta Cloudflare, exibido no painel da Cloudflare (Workers & Pages, barra lateral). |

## Publicando

1. No GitHub, abra a aba **Actions** do repositório.
2. Selecione o workflow **Deploy Cloudflare Pages**.
3. Clique em **Run workflow** e confirme. (O workflow não pede nenhuma entrada: é só disparar.)

O workflow executa, nesta ordem:

1. Faz checkout do código e prepara o Node.js 22 (com cache do npm).
2. Instala as dependências com `npm ci`, usando o `package-lock.json`.
3. Gera o build com `npm run build`, com `VITE_DATA_SOURCE` e `VITE_API_URL` vindos dos secrets.
4. Copia o conteúdo para dentro do build: `content/data/` para `dist/data/` (é o que faz o modo `json` funcionar em produção) e, se existirem no repositório, `content/photo/` para `dist/data/`, `content/docs/` para `dist/docs/` e `content/files/` para `dist/files/`. Pastas ausentes são ignoradas sem erro — no repositório como ele vem, `photo/`, `docs/` e `files/` estão no `.gitignore` e não existem no checkout, então só `data/` é copiada.
5. Cria `dist/_redirects` com a regra `/* /index.html 200` (fallback de SPA: qualquer caminho devolve o `index.html`, para as rotas do site funcionarem ao recarregar a página).
6. Garante que o projeto `devprofile` existe no Cloudflare Pages, com branch de produção `main` — se já existir, esse passo falha sem interromper o deploy (`continue-on-error`).
7. Publica a pasta `dist/` no projeto `devprofile`, branch `main`.

Depois do primeiro deploy, a Cloudflare exibe a URL do site (subdomínio `pages.dev` do projeto, ou domínio customizado vinculado no painel da Cloudflare).

## Depois de publicar

- No modo `api`: adicione a origem publicada do site (ex.: `https://seu-dominio.com.br`, sem barra no final) ao CORS da devprofile-api e republique a API se necessário. Sem isso, o navegador bloqueia as leituras e as páginas mostram erro.
- Confira se o domínio real foi trocado em `index.html`, `public/robots.txt` e `public/sitemap.xml` — enquanto estiver `seu-dominio.com.br`, buscadores e compartilhamentos apontam para o endereço errado.

## Conferência depois de publicar

- A página inicial abre com o seu nome, foto e apresentação.
- Projetos lista os seus projetos e o detalhe de um projeto abre (inclusive recarregando a página já no detalhe).
- Competências, documentos e contato mostram o conteúdo esperado; um documento em PDF abre no visualizador.
- Compartilhar o endereço do site mostra título, descrição e a imagem `og-image.jpg`.

## Observações

- O nome do projeto no Cloudflare Pages (`devprofile`) e a branch de produção (`main`) estão fixos no workflow. Quem publicar uma cópia própria e quiser outro nome precisa trocar esses dois pontos no arquivo.
- Trocar a fonte de dados ou a URL da API exige atualizar os secrets `VITE_DATA_SOURCE`/`VITE_API_URL` e rodar o workflow de novo — os valores são embutidos no build.
- No modo `json`, alterar qualquer arquivo de `content/data/` também exige rodar o workflow de novo para o site publicado refletir a mudança.
