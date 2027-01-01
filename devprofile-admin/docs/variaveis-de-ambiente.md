# Variáveis de ambiente

O painel usa **uma única variável**, lida em `services/http.ts`:

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `VITE_API_URL` | Em produção, sim | URL base pública da devprofile-api, sem caminho no final (ex.: `https://api.seudominio.com`). Uma barra final, se houver, é removida pelo código. |

Sem `VITE_API_URL`, o painel aponta para a API local em `http://localhost:8787` — útil só em desenvolvimento, com a API rodando na mesma máquina.

## Onde definir

- **Desenvolvimento local**: copie o `.env.example` da raiz do projeto para `.env.local` e ajuste o valor. O exemplo traz `VITE_API_URL=http://localhost:8787` (porta padrão da API local); se a sua API local rodar em outra porta, ajuste no `.env.local`. O `.env.local` é ignorado pelo Git (padrão `*.local` no `.gitignore`) e não deve ser versionado.
- **Produção**: como secret `VITE_API_URL` do repositório no GitHub (Settings → Secrets and variables → Actions), que o workflow de deploy injeta no build — ver [implantação](implantacao.md). Variáveis `VITE_*` são embutidas nos arquivos estáticos no momento do build; trocar a URL da API depois exige atualizar o secret e rodar o workflow de novo. Guardar como secret não torna a URL secreta: ela fica visível no código publicado, como qualquer variável de front-end.

## O que não vai aqui

Nenhum segredo fica no painel: não há chave de API, token ou senha em variável do front-end nos arquivos enviados, e não deve haver — tudo que vai para o navegador é público. A autenticação é o cookie de sessão definido pela API no login, e as credenciais dos serviços (banco, mídia, deploy) vivem só na API e no pipeline dela.

## Ligação com o CORS da API

Para o navegador aceitar as chamadas, a origem onde o painel está publicado precisa estar liberada no `ALLOWED_CORS` da devprofile-api (origem completa, sem barra no final). Em desenvolvimento local, as origens locais padrão da API já cobrem o uso comum; ao publicar o painel em um domínio, adicione esse domínio ao `ALLOWED_CORS` e republique a API se necessário.
