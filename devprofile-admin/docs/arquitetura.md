# Arquitetura

O devprofile-admin é uma aplicação de página única (SPA) em React + TypeScript. Não há servidor próprio nem banco local: o navegador carrega os arquivos estáticos e conversa direto com a devprofile-api.

```text
Navegador ── arquivos estáticos ──> hospedagem do painel
    │
    └── fetch com cookie de sessão ──> devprofile-api ──> Turso / Cloudinary
```

## Peças

- **`App.tsx`** — ao abrir, chama `GET /api/auth/me`. Enquanto verifica, mostra "Verificando sessão..."; sem sessão válida, mostra a tela de login; com sessão, mostra o layout do painel com a seção ativa. O logout chama a API e volta para o login mesmo se a chamada falhar.
- **`components/AdminLayout.tsx`** — menu lateral (recolhível no desktop, gaveta no celular), topo com menu do usuário (alterar senha, sair), trilha de navegação com a data e rodapé. As seções são: Home, Usuários, Projetos, Competências, Documentos e Contato.
- **`pages/`** — uma tela por seção. Cada tela carrega seus dados ao abrir, mantém o estado em `useState` e chama os serviços para salvar. Listas usam paginação no cliente (`components/Pagination.tsx`), sem paginação no servidor.
- **`services/`** — uma função por operação da API, todas passando por `apiFetch` (`services/http.ts`).
- **`types/api.ts`** — tipos dos objetos trocados com a API (`User`, `HomeData`, `Project`, `SkillCategory`, `DocumentItem`, `ContactItem` e payloads de salvamento).

## Autenticação e sessão

- O login envia e-mail e senha para `POST /api/auth/login`; a API responde e define o cookie de sessão.
- Todas as chamadas usam `credentials: 'include'`, para o navegador enviar o cookie mesmo com o painel e a API em origens diferentes.
- O painel não guarda token nem senha em `localStorage`/`sessionStorage` — não há esse uso nos arquivos enviados.
- A verificação de sessão acontece só na abertura (`App.tsx`). Se a sessão expirar com o painel aberto, as telas passam a mostrar o erro retornado pela API; recarregar a página volta para a tela de login. Não há redirecionamento automático em erro 401 nos arquivos enviados.

## Erros

`apiFetch` lê a resposta como JSON; em erro, usa o campo `error` do corpo da resposta (ou uma mensagem com o código HTTP) e lança `ApiError` com a mensagem e o status. As telas exibem essa mensagem em faixa vermelha, sem esconder o motivo retornado pela API.

Corpos que não são `FormData` são enviados como JSON (`Content-Type: application/json`); uploads usam `FormData` e o navegador define o tipo multipart.

## Decisões e limites observados

- **Sem biblioteca de rotas**: a seção ativa é estado interno; não há URL por tela nem link direto para uma seção.
- **Sem estado global**: cada tela busca e mantém seus próprios dados; trocar de seção recarrega os dados da tela de destino.
- **Slug gerado na tela**: em projetos e documentos, o slug é derivado do título enquanto digita (minúsculas, sem acento, hífens) e pode ser ajustado manualmente.
- **Upload imediato**: foto da Home e arquivo de documento são enviados assim que o arquivo é escolhido, preenchendo a URL no formulário; o registro só é gravado ao salvar. Cancelar depois do upload deixa o arquivo enviado sem registro apontando para ele.
- **Exclusão sem apagar mídia**: excluir um documento apaga o registro pela API; os arquivos enviados não chamam exclusão de mídia, então o arquivo pode continuar hospedado.
- **Usuários sem exclusão na tela**: existe função de exclusão no serviço, mas a tela de usuários só cria e edita.
