# Integração com a API

Toda a comunicação do painel passa por `apiFetch` (`services/http.ts`): URL base de `VITE_API_URL` (ou `http://localhost:8787` sem a variável), `credentials: 'include'` em todas as chamadas, corpo em JSON exceto uploads (`FormData`) e erro lançado como `ApiError` com a mensagem do campo `error` da resposta.

## Endpoints usados

| Área | Chamadas |
| --- | --- |
| Sessão | `GET /api/auth/me`, `POST /api/auth/login`, `POST /api/auth/logout` |
| Home | `GET /api/home`, `PUT /api/home`, `PUT /api/media/photo` (upload da foto) |
| Projetos | `GET /api/projects`, `POST /api/projects`, `PUT /api/projects/:slug`, `DELETE /api/projects/:slug`, `PUT /api/projects/reorder` |
| Competências | `GET /api/skills`, `POST /api/skills`, `PUT /api/skills/:id`, `DELETE /api/skills/:id` |
| Documentos | `GET /api/documents`, `POST /api/documents`, `PUT /api/documents/:slug`, `DELETE /api/documents/:slug`, `PUT /api/media/docs` (upload do arquivo) |
| Contatos | `GET /api/contact`, `POST /api/contact`, `PUT /api/contact/:id`, `DELETE /api/contact/:id` |
| Usuários | `GET /api/users`, `POST /api/users`, `PUT /api/users/:id` |

A função de exclusão de usuário existe em `services/userService.ts` (`DELETE /api/users/:id`), mas nenhuma tela a chama.

## Formatos trocados

Os tipos estão em `types/api.ts`. Em resumo:

- **Home**: `photoUrl`, `title`, `subtitle`, `description`. A leitura pode vir vazia numa instalação nova; o painel trata isso como formulário em branco.
- **Projeto**: `slug`, `title`, `subtitle`, `shortDescription`, `fullDescription`, `technologies` (lista de textos), `githubUrl`, `downloadUrl`, `downloadLabel` e `sortOrder` na leitura. A reordenação envia a lista de slugs na nova ordem.
- **Competências**: categorias com `id`, `category` e `items` (lista de textos); salvar uma categoria envia nome e itens completos.
- **Documento**: `slug`, `title`, `url`, `description` e `sortOrder` na leitura. O upload responde com `filename`, `publicId`, `url` e `size`; o painel guarda a `url` no formulário.
- **Contato**: `id`, `type`, `value` e `sortOrder` na leitura. Tipos conhecidos têm rótulo e tipo de campo próprios; qualquer outro tipo é tratado como customizado.
- **Usuário**: `id`, `email` e `createdAt` opcional. Criar exige e-mail e senha; editar envia e-mail e, se preenchida, a nova senha.
- **Foto**: o upload responde com `publicId`, `url` e `size`; o painel guarda a `url` no formulário da Home.

## Autenticação nas chamadas

O painel não envia chave de API nem token próprio: a autorização é o cookie de sessão obtido no login. Por isso, painel e API precisam estar em origens que o navegador aceite para cookie + CORS: origem do painel liberada no `ALLOWED_CORS` da API e HTTPS em produção.
