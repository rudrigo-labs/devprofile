# Banco de dados

Banco **SQLite/libSQL** hospedado no **Turso**, acessado por HTTP com `@libsql/client/web`. A estrutura está em `docs/infra/sql/schema.sql`.

## Tabelas

### `home` — registro único

Conteúdo da página inicial. `id` é fixo em `1` (`CHECK (id = 1)`).

| Coluna | Tipo | Observação |
| --- | --- | --- |
| `id` | INTEGER PK | Sempre `1` |
| `photo_url` | TEXT NOT NULL | URL da foto de perfil |
| `title` | TEXT NOT NULL | |
| `subtitle` | TEXT NOT NULL | |
| `description` | TEXT NOT NULL | |
| `updated_at` | TEXT | Default `CURRENT_TIMESTAMP` |

### `projects` e `project_technologies` (1:N)

| `projects` | Tipo | Observação |
| --- | --- | --- |
| `id` | INTEGER PK AUTOINCREMENT | |
| `slug` | TEXT UNIQUE NOT NULL | Identificador nas rotas |
| `title`, `subtitle` | TEXT NOT NULL | |
| `short_description`, `full_description` | TEXT NOT NULL | |
| `github_url`, `download_url`, `download_label` | TEXT | Opcionais |
| `sort_order` | INTEGER NOT NULL DEFAULT 0 | Ordem de exibição |
| `updated_at` | TEXT | Default `CURRENT_TIMESTAMP` |

| `project_technologies` | Tipo | Observação |
| --- | --- | --- |
| `id` | INTEGER PK AUTOINCREMENT | |
| `project_id` | INTEGER NOT NULL | FK → `projects(id)`, `ON DELETE CASCADE` |
| `name` | TEXT NOT NULL | `UNIQUE(project_id, name)` |
| `sort_order` | INTEGER NOT NULL DEFAULT 0 | |

### `skill_categories` e `skills` (1:N)

| `skill_categories` | Tipo | Observação |
| --- | --- | --- |
| `id` | INTEGER PK AUTOINCREMENT | |
| `name` | TEXT UNIQUE NOT NULL | |
| `sort_order` | INTEGER NOT NULL DEFAULT 0 | |

| `skills` | Tipo | Observação |
| --- | --- | --- |
| `id` | INTEGER PK AUTOINCREMENT | |
| `category_id` | INTEGER NOT NULL | FK → `skill_categories(id)`, `ON DELETE CASCADE` |
| `name` | TEXT NOT NULL | `UNIQUE(category_id, name)` |
| `sort_order` | INTEGER NOT NULL DEFAULT 0 | |

### `documents`

| Coluna | Tipo | Observação |
| --- | --- | --- |
| `id` | INTEGER PK AUTOINCREMENT | |
| `slug` | TEXT UNIQUE NOT NULL | Identificador nas rotas |
| `title` | TEXT NOT NULL | |
| `url` | TEXT NOT NULL | URL do arquivo (Cloudinary) |
| `description` | TEXT NOT NULL DEFAULT '' | |
| `sort_order` | INTEGER NOT NULL DEFAULT 0 | |
| `updated_at` | TEXT | Default `CURRENT_TIMESTAMP` |

### `contacts`

| Coluna | Tipo | Observação |
| --- | --- | --- |
| `id` | INTEGER PK AUTOINCREMENT | |
| `type` | TEXT NOT NULL | Ex.: tipo do canal de contato |
| `value` | TEXT NOT NULL | |
| `sort_order` | INTEGER NOT NULL DEFAULT 0 | |

### `users`

Usuários do painel administrativo. Criada com `CREATE TABLE IF NOT EXISTS` e **não** é apagada pelo `DROP` inicial do schema.

| Coluna | Tipo | Observação |
| --- | --- | --- |
| `id` | INTEGER PK AUTOINCREMENT | |
| `email` | TEXT UNIQUE NOT NULL | Gravado em minúsculas |
| `password_hash` | TEXT NOT NULL | PBKDF2, formato `salt:hash` em hex |
| `created_at` | TEXT | Default `CURRENT_TIMESTAMP` |

## Índices

- `idx_projects_order` — `projects(sort_order)`
- `idx_project_tech_project` — `project_technologies(project_id, sort_order)`
- `idx_skills_category` — `skills(category_id, sort_order)`
- `idx_documents_order` — `documents(sort_order)`
- `idx_contacts_order` — `contacts(sort_order)`

## Relacionamentos

```text
projects 1 ─── N project_technologies   (excluir projeto apaga as tecnologias)
skill_categories 1 ─── N skills         (excluir categoria apaga os itens)
home, documents, contacts, users        (sem FK)
```

## Como criar o banco e aplicar o schema

1. Crie uma conta no Turso e instale a Turso CLI, ou use o painel/console SQL do Turso.
2. Com a CLI, faça login, crie o banco e obtenha a URL e o token. A URL vira `TURSO_DATABASE_URL` e o token vira `TURSO_AUTH_TOKEN` (ver [variaveis-de-ambiente.md](variaveis-de-ambiente.md)):

   ```bash
   turso auth login
   turso db create <nome-do-banco>
   turso db show <nome-do-banco> --url
   turso db tokens create <nome-do-banco>
   ```

3. Aplique a estrutura das tabelas:

   ```bash
   turso db shell <nome-do-banco> < docs/infra/sql/schema.sql
   ```

   Sem a CLI, cole o conteúdo de `docs/infra/sql/schema.sql` no console SQL do banco no painel do Turso e execute.

   **Atenção:** o `schema.sql` começa com `DROP TABLE IF EXISTS` das tabelas de conteúdo (todas menos `users`). Reaplicar apaga os dados de home, projetos, skills, documentos e contatos. Não reaplique num banco já preenchido sem backup.

4. Confira se as tabelas foram criadas:

   ```bash
   turso db shell <nome-do-banco> ".tables"
   ```

   Devem aparecer `home`, `projects`, `project_technologies`, `skill_categories`, `skills`, `documents`, `contacts` e `users`.

> O banco começa vazio: com a API no ar, crie o primeiro admin com `POST /api/auth/setup` e preencha o conteúdo pelo painel administrativo. O preenchimento pelo painel é tratado na documentação do admin.
