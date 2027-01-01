# Variáveis de ambiente

Todas as variáveis da API são declaradas como `bindings.secret()` em `cloudflare.config.ts` e chegam ao código em `c.env` (tipadas em `src/types.ts`). São **9 variáveis da API**, mais **2 credenciais da Cloudflare** usadas só no deploy.

> Nenhum valor real consta nesta documentação — apenas nomes, finalidade e onde obter cada uma.

## Variáveis da API (9)

| Variável | O que é | Onde obter / como definir |
| --- | --- | --- |
| `TURSO_DATABASE_URL` | URL de conexão HTTP do banco Turso (libSQL) | Ao criar o banco: `turso db show <nome-do-banco> --url` ou painel do Turso |
| `TURSO_AUTH_TOKEN` | Token de acesso ao banco Turso | `turso db tokens create <nome-do-banco>` ou painel do Turso |
| `API_KEY` | Chave secreta aceita no header `X-API-Key` para scripts/automações | Gerada por você; valor aleatório forte |
| `JWT_SECRET` | Segredo que assina o JWT (HS256) do cookie de sessão | Gerado por você; valor aleatório forte |
| `CLOUDINARY_CLOUD_NAME` | Nome da conta (cloud) no Cloudinary | Dashboard da conta criada no Cloudinary |
| `CLOUDINARY_API_KEY` | API key do Cloudinary, enviada nos uploads assinados | Dashboard da conta criada no Cloudinary |
| `CLOUDINARY_API_SECRET` | API secret do Cloudinary, usado só para assinar requisições no servidor | Dashboard da conta criada no Cloudinary |
| `CLOUDINARY_APP_FOLDER` | Pasta raiz da mídia no Cloudinary (`<pasta>/photo`, `<pasta>/docs`); fallback `profile` no código | Escolha um nome para isolar a mídia deste projeto na conta |
| `ALLOWED_CORS` | Origens permitidas no CORS, separadas por vírgula, sem barra no final. Opcional: sem ela, valem as origens locais `5173`–`5175` | Origens reais do portfólio e do painel publicados |

Em `src/types.ts`, `ALLOWED_CORS` é a única opcional (`ALLOWED_CORS?: string`); as demais são obrigatórias.

## Credenciais de deploy (2)

Usadas apenas pelo workflow do GitHub Actions para publicar o Worker; não fazem parte dos bindings da API.

| Variável | O que é | Onde obter |
| --- | --- | --- |
| `CLOUDFLARE_ACCOUNT_ID` | ID da conta Cloudflare | No painel da Cloudflare, abra **Workers & Pages** e copie o Account ID exibido para a conta |
| `CLOUDFLARE_API_TOKEN` | Token de API com permissão de edição em Workers Scripts | No painel da Cloudflare, abra **Meu Perfil → Tokens de API → Criar token**, use o modelo de edição de Cloudflare Workers, confirme a permissão de edição em Workers Scripts e selecione a sua conta; copie o token ao concluir |

## Onde cada uma é definida

### Local

Na raiz do projeto da API, crie o arquivo `.dev.vars` com uma variável por linha, no formato `NOME=valor`, usando os nomes abaixo e os valores obtidos nas contas que você criou:

```text
TURSO_DATABASE_URL=
TURSO_AUTH_TOKEN=
API_KEY=
JWT_SECRET=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_APP_FOLDER=
ALLOWED_CORS=
```

`ALLOWED_CORS` pode ficar vazio no desenvolvimento local; nesse caso valem as origens locais `5173`–`5175`. O `.dev.vars` contém valores reais e **nunca deve ser versionado**.

### Produção

As 9 variáveis da API e as 2 credenciais da Cloudflare são cadastradas como **secrets do repositório** no GitHub, em **Settings → Secrets and variables → Actions → New repository secret**, um secret para cada nome listado nesta página. No deploy, o workflow grava as 9 da API num arquivo temporário `.secrets.env`, publica com `npx cf deploy --secrets-file .secrets.env` e apaga o arquivo ao final, mesmo em caso de erro (`if: always()`). Detalhes em [implantacao.md](implantacao.md).

## Cuidados

- Nunca versione valores reais: nem no repositório, nem em documentação, nem em arquivos de dados.
- `API_KEY` e `JWT_SECRET` devem ser valores aleatórios longos, diferentes entre si e entre ambientes.
- Trocar o `JWT_SECRET` invalida todas as sessões abertas (os cookies deixam de validar).
- Trocar a `API_KEY` exige atualizar os scripts que usam o header `X-API-Key`.
