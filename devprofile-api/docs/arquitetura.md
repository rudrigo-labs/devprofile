# Arquitetura

## Como as peças se encaixam

```text
Portfólio público ──GET──┐
                         ├──> Cloudflare Worker (Hono) ──HTTP──> Turso (libSQL)
Painel admin ──cookie────┤              │
Scripts ──X-API-Key──────┘              └──HTTPS assinado──> Cloudinary (mídia)
```

- **Cloudflare Workers** executa a API. O Worker se chama `devprofile-api` (`cloudflare.config.ts`, `compatibilityDate: 2026-12-17`) e o entrypoint é `src/index.ts`, importado com `{ type: 'cf-worker' }`.
- **Hono** é o framework: roteamento, middleware de CORS, cookies (`hono/cookie`) e JWT (`hono/jwt`).
- **Turso** guarda todos os dados relacionais. O acesso é feito com `@libsql/client/web` (Fetch API), escolhido para compatibilidade com o runtime do Workers — o cliente é criado por requisição em `src/lib/db.ts` (`getDb(env)`), a partir de `TURSO_DATABASE_URL` e `TURSO_AUTH_TOKEN`.
- **Cloudinary** guarda os arquivos de mídia. Upload e exclusão são assinados no servidor com SHA-1 via Web Crypto (`src/lib/cloudinary.ts`); o API secret nunca sai do Worker.
- **Bindings**: todas as variáveis são declaradas como `bindings.secret()` em `cloudflare.config.ts` e chegam ao código em `c.env`, tipadas por `Bindings` em `src/types.ts`.

## Fluxo de uma requisição

1. `src/index.ts` aplica o middleware de CORS em `/api/*`: lê `ALLOWED_CORS` (origens separadas por vírgula, barra final removida) e, se estiver vazio, usa as origens locais `5173`–`5175`. Métodos liberados: `GET`, `PUT`, `POST`, `DELETE`, `OPTIONS`; headers: `Content-Type` e `X-API-Key`; `credentials: true` (necessário para o cookie de sessão).
2. A rota é despachada para o módulo correspondente em `src/routes/`.
3. Rotas de escrita passam por `requireAuth` (`src/middleware/auth.ts`).
4. O handler lê/grava no Turso via `getDb(c.env)` e, quando envolve arquivo, chama o Cloudinary.
5. Rota inexistente responde `404 { error: 'Rota não encontrada' }`; erro não tratado é logado e responde `500 { error: 'Erro interno do servidor' }`.

No desenvolvimento local, o CORS automático do Vite é desligado em `vite.config.ts` para as requisições (inclusive `OPTIONS`) chegarem ao middleware do Hono.

## Autenticação

Duas formas, aceitas pelo `requireAuth` nesta ordem:

1. **Header `X-API-Key`** igual a `API_KEY` — para scripts e automações. Não popula o usuário da sessão.
2. **Cookie de sessão** `profile_admin_session` com JWT HS256 assinado com `JWT_SECRET`, contendo `sub` (id) e `email`, válido por **7 dias**. O cookie é `HttpOnly`, `path: '/'`; em HTTPS usa `secure` + `SameSite=None`, em HTTP local `SameSite=Lax`.

Sem cookie: `401 { error: 'Não autorizado' }`. Token inválido/expirado: `401 { error: 'Sessão inválida ou expirada' }`.

Senhas são guardadas com **PBKDF2 + SHA-256**, 100.000 iterações, salt aleatório de 16 bytes e chave de 32 bytes, no formato `salt:hash` em hexadecimal (`src/lib/auth.ts`). A verificação usa comparação em tempo constante.

O banco começa vazio. O primeiro usuário admin é criado por `POST /api/auth/setup`, que se bloqueia com `403` assim que existe qualquer usuário na tabela `users`; o conteúdo é preenchido depois pelo painel administrativo. A partir daí, novos usuários só são criados pela rota protegida `POST /api/users`.

## Decisões técnicas

- **Serverless sem servidor próprio**: Worker + banco HTTP (Turso) + mídia externa (Cloudinary) eliminam processo persistente e disco local.
- **Cliente de banco por requisição**: `getDb` cria o cliente a cada chamada; não há pool nem conexão mantida entre requisições.
- **Leitura pública, escrita protegida**: todos os `GET` de conteúdo são públicos; `POST`/`PUT`/`DELETE` exigem autenticação. Exceções públicas de escrita: `setup`, `login` e `logout`.
- **Ordenação explícita**: projetos, tecnologias, categorias, skills, documentos e contatos têm `sort_order`; há rotas `PUT /` de lote e `PUT /projects/reorder` para reordenar.
- **Slugs gerados no servidor**: `slugify` normaliza título/nome de arquivo (minúsculas, remove acentos, troca não-alfanuméricos por hífen).
- **Upload com limites**: foto até 5 MB (só imagem); documento até 15 MB (PDF, JPG, PNG ou WebP). Foto vai para `<pasta>/photo/profile`; documentos para `<pasta>/docs/<nome-sanitizado>`, sempre com `overwrite` e `invalidate`.
- **Pasta raiz do Cloudinary configurável** por `CLOUDINARY_APP_FOLDER`, com fallback `profile` no código.
- **Deploy manual e auditável**: o workflow só roda por `workflow_dispatch`, com type-check antes do deploy (ver [implantacao.md](implantacao.md)).

## O que não consta nos arquivos enviados

- Testes automatizados, lint ou formatação.
- Rate limiting, cache ou logs estruturados além de `console.error`.
