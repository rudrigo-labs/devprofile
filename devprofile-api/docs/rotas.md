# Rotas

Base: todas as rotas ficam sob `/api`. Respostas em JSON; erros no formato `{ error: 'mensagem' }`.

**Pública** = sem autenticação. **Protegida** = exige cookie de sessão `profile_admin_session` ou header `X-API-Key` (middleware `requireAuth`); sem isso, `401`.

## Health — `/api/health`

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| GET | `/api/health` | Pública | Testa a API e o banco (`SELECT 1`). `200 { status: 'ok', service: 'devprofile-api', database: 'ok', timestamp }`; falha no banco: `503` com `status: 'degraded'`, `database: 'error'` |

## Auth — `/api/auth`

Numa instalação nova, o banco começa vazio: crie o primeiro admin com `POST /api/auth/setup` e preencha o conteúdo pelo painel administrativo.

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| POST | `/api/auth/setup` | Pública (uso único) | Cria o primeiro usuário admin. Corpo: `{ email, password }` (senha mínima de 8 caracteres). `201` em caso de sucesso; `403` se já existir usuário; `400` se faltar e-mail/senha válida |
| POST | `/api/auth/login` | Pública | Corpo: `{ email, password }`. Valida a senha (PBKDF2) e grava o cookie de sessão `HttpOnly` com JWT de 7 dias. Responde `{ ok: true, user: { id, email } }`; credencial inválida: `401` |
| POST | `/api/auth/logout` | Pública | Apaga o cookie de sessão. Responde `{ ok: true }` |
| GET | `/api/auth/me` | Protegida | `{ authenticated: true, user: { id, email } }` via cookie; via `X-API-Key`: `{ authenticated: true, via: 'api-key' }` |

## Home — `/api/home`

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| GET | `/api/home` | Pública | Registro único (`id = 1`): `{ photoUrl, title, subtitle, description }`; `404` se não existir |
| PUT | `/api/home` | Protegida | Cria ou atualiza o registro único (upsert). Corpo: `{ photoUrl, title, subtitle, description }` |

## Projects — `/api/projects`

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| GET | `/api/projects` | Pública | Lista de projetos ordenada por `sort_order`, com suas tecnologias |
| GET | `/api/projects/:slug` | Pública | Um projeto pelo slug |
| POST | `/api/projects` | Protegida | Cria projeto. Corpo (`ProjectPayload`): `{ slug?, title, subtitle?, shortDescription?, fullDescription?, githubUrl?, downloadUrl?, downloadLabel?, technologies?, sortOrder? }` |
| PUT | `/api/projects/reorder` | Protegida | Reordena os projetos |
| PUT | `/api/projects/:slug` | Protegida | Atualiza o projeto do slug |
| DELETE | `/api/projects/:slug` | Protegida | Exclui o projeto (tecnologias caem em cascata) |
| PUT | `/api/projects` | Protegida | Atualização em lote |

## Skills — `/api/skills`

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| GET | `/api/skills` | Pública | Categorias ordenadas, cada uma com seus itens |
| POST | `/api/skills` | Protegida | Cria categoria. Corpo (`SkillCategoryPayload`): `{ category, items? }` |
| PUT | `/api/skills/:id` | Protegida | Atualiza a categoria |
| DELETE | `/api/skills/:id` | Protegida | Exclui a categoria (itens caem em cascata) |
| PUT | `/api/skills` | Protegida | Atualização em lote |

## Documents — `/api/documents`

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| GET | `/api/documents` | Pública | Lista ordenada por `sort_order` |
| GET | `/api/documents/:slug` | Pública | Um documento pelo slug |
| POST | `/api/documents` | Protegida | Cria documento. Corpo (`DocumentPayload`): `{ slug?, title, url, description? }` |
| PUT | `/api/documents/:slug` | Protegida | Atualiza o documento do slug |
| DELETE | `/api/documents/:slug` | Protegida | Exclui o documento |
| PUT | `/api/documents` | Protegida | Atualização em lote |

## Contact — `/api/contact`

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| GET | `/api/contact` | Pública | Lista de contatos ordenada por `sort_order` |
| POST | `/api/contact` | Protegida | Cria contato. Corpo (`ContactPayload`): `{ type, value }` |
| PUT | `/api/contact/:id` | Protegida | Atualiza o contato |
| DELETE | `/api/contact/:id` | Protegida | Exclui o contato |
| PUT | `/api/contact` | Protegida | Atualização em lote |

## Media — `/api/media` (todas protegidas)

Uploads em `multipart/form-data`, arquivo no campo `file`, enviados ao Cloudinary com assinatura do servidor.

| Método | Rota | Descrição |
| --- | --- | --- |
| PUT | `/api/media/photo` | Foto de perfil: imagem de até 5 MB, gravada em `<pasta>/photo/profile` com overwrite. Responde `{ ok, publicId, url, size }`. `400` se não for imagem, passar do limite ou faltar o arquivo |
| PUT | `/api/media/docs` | Documento de até 15 MB, PDF/JPG/PNG/WebP, gravado em `<pasta>/docs/<nome-sanitizado>` (PDF como `raw`, imagem como `image`). Responde `{ ok, filename, publicId, url, size }` |
| DELETE | `/api/media/docs/:filename` | Exclui o documento do Cloudinary pelo nome sanitizado. Responde `{ ok, deleted }` |

## Users — `/api/users` (todas protegidas)

O módulo inteiro passa por `requireAuth` (`users.use('*', requireAuth)`).

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/users` | Lista os usuários |
| POST | `/api/users` | Cria usuário |
| PUT | `/api/users/:id` | Atualiza o usuário |

Não há rota de exclusão de usuário nos arquivos enviados.

## Erros gerais

| Situação | Resposta |
| --- | --- |
| Rota inexistente | `404 { error: 'Rota não encontrada' }` |
| Erro não tratado | `500 { error: 'Erro interno do servidor' }` |
| Sem autenticação em rota protegida | `401 { error: 'Não autorizado' }` |
| Sessão inválida ou expirada | `401 { error: 'Sessão inválida ou expirada' }` |

Detalhes de validação e códigos de cada rota de escrita além dos citados acima **não constam** nesta documentação; a fonte é o código em `src/routes/`.
