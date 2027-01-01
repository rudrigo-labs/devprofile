# Variáveis de ambiente

O site usa duas variáveis, ambas lidas pelo Vite em tempo de build (`import.meta.env`) e **embutidas no JavaScript publicado**. Isso significa:

- Elas não são segredos: qualquer visitante consegue vê-las no navegador. Nunca coloque senha, token ou chave nelas.
- Trocar qualquer uma depois de publicado exige gerar um novo build — localmente, reiniciar o `npm run dev`; em produção, rodar o workflow de deploy de novo.

O arquivo `.env.example`, na raiz do projeto, é o modelo das duas. Para configurar localmente, copie-o para `.env.local` (ignorado pelo Git) e ajuste os valores lá. Em produção, os valores vêm dos secrets do GitHub Actions (ver [implantação](implantacao.md)).

## `VITE_DATA_SOURCE`

Escolhe a fonte do conteúdo (ver [fontes de dados](fontes-de-dados.md)):

| Valor | Efeito |
| --- | --- |
| `json` | O site lê os arquivos de `content/data/`. É o padrão: sem a variável, ou com qualquer valor diferente de `api`, o modo é este. |
| `api` | O site consome a devprofile-api, no endereço de `VITE_API_URL`. |

## `VITE_API_URL`

URL base da devprofile-api, usada somente quando `VITE_DATA_SOURCE=api`. Exemplos de valor: a URL pública da sua API em produção, ou `http://localhost:8787` para a API rodando localmente (porta padrão do Wrangler/Cloudflare Workers).

- Sem a variável, o site usa `http://localhost:8787` como padrão (`src/services/apiProvider.ts`).
- Pode terminar com ou sem barra: barras no final são removidas pelo código.
- No modo `json`, esta variável é ignorada.
