# Implantação

O painel é um site estático publicado no **Cloudflare Pages** pelo workflow `.github/workflows/deploy-cloudflare.yml`, disparado manualmente no GitHub Actions. O build é `npm run build` (`tsc -b && vite build`, conforme o `package.json`) e a saída vai para a pasta `dist/` (ignorada pelo Git no `.gitignore`).

## Pré-requisitos

- devprofile-api publicada, com o primeiro admin criado.
- Conta na Cloudflare (o projeto no Pages é criado pelo próprio workflow no primeiro deploy).
- Os três secrets abaixo cadastrados no repositório do GitHub, em **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | O que é |
| --- | --- |
| `VITE_API_URL` | URL pública da devprofile-api, embutida no build (ver [variáveis de ambiente](variaveis-de-ambiente.md)). Não é segredo de verdade — vai para o navegador de qualquer visitante —, mas o workflow a lê como secret. |
| `CLOUDFLARE_API_TOKEN` | Token de API da Cloudflare com permissão para gerenciar o Cloudflare Pages na conta. Crie em **My Profile → API Tokens** no painel da Cloudflare. |
| `CLOUDFLARE_ACCOUNT_ID` | ID da conta Cloudflare, exibido no painel da Cloudflare (Workers & Pages, barra lateral). |

## Publicando

1. No GitHub, abra a aba **Actions** do repositório.
2. Selecione o workflow **Deploy Cloudflare Pages**.
3. Clique em **Run workflow**, informe uma descrição do deploy (opcional; o padrão é "Deploy manual via GitHub Actions") e confirme.

O workflow executa, nesta ordem:

1. Registra a descrição no resumo da execução.
2. Faz checkout do código e prepara o Node.js 22 (com cache do npm).
3. Instala as dependências com `npm ci`, usando o `package-lock.json`.
4. Gera o build com `npm run build`, com `VITE_API_URL` vindo do secret, e cria `dist/_redirects` com a regra `/* /index.html 200` (fallback de SPA: qualquer caminho devolve o `index.html`).
5. Garante que o projeto `devprofile-admin` existe no Cloudflare Pages, com branch de produção `main` — se já existir, esse passo falha sem interromper o deploy (`continue-on-error`).
6. Publica a pasta `dist/` no projeto `devprofile-admin`, branch `main`, usando a descrição informada como mensagem do deploy.

Depois do primeiro deploy, a Cloudflare exibe a URL do painel (subdomínio `pages.dev` do projeto, ou domínio customizado vinculado no painel da Cloudflare).

## Depois de publicar

1. Adicione a origem publicada (ex.: `https://admin.seudominio.com`, sem barra no final) ao `ALLOWED_CORS` da devprofile-api e republique a API se necessário.
2. Abra o painel publicado e faça login com o admin. Se o login falhar com erro de rede/CORS no navegador, confira primeiro: `VITE_API_URL` embutida no build e origem liberada no `ALLOWED_CORS`.

## Conferência depois de publicar

- A tela de login abre e o login com o admin entra no painel.
- Recarregar a página mantém a sessão (cookie aceito pelo navegador).
- A Home carrega (ou vem vazia, numa instalação nova) sem erro.
- Salvar uma alteração simples e conferir no portfólio público.

## Observações

- O nome do projeto no Cloudflare Pages (`devprofile-admin`) e a branch de produção (`main`) estão fixos no workflow. Quem publicar uma cópia própria e quiser outro nome precisa trocar esses dois pontos no arquivo.
- Trocar a URL da API exige atualizar o secret `VITE_API_URL` e rodar o workflow de novo; trocar o domínio do painel exige atualizar o `ALLOWED_CORS` na API.
- O painel é uma ferramenta administrativa: mesmo com login obrigatório, considere publicá-lo em endereço não divulgado e sempre sob HTTPS, para o cookie de sessão trafegar protegido.
