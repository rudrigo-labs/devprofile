# devprofile-admin

Painel administrativo do DevProfile, construído com **React** + **TypeScript** e estilizado com **Tailwind CSS**. É por ele que o conteúdo do portfólio é preenchido e mantido: página inicial, projetos, competências, documentos, contatos e os usuários com acesso ao painel.

O painel não tem banco próprio: toda leitura e escrita passa pela **devprofile-api**, com sessão autenticada por cookie. Sem a API no ar e sem um primeiro usuário criado nela, o painel não passa da tela de login.

## Tecnologias

| Peça | Uso |
| --- | --- |
| React 19.3 + TypeScript 7.1 | Interface e tipagem |
| Vite 8.4 (`@vitejs/plugin-react` 6.3) | Servidor de desenvolvimento e build |
| Tailwind CSS 4.3 (`@tailwindcss/vite`) | Estilos (tema escuro, via `@import "tailwindcss"` em `src/index.css`) |
| lucide-react 1.96 | Ícones |
| Oxlint 1.98 | Lint (`npm run lint`), regras em `.oxlintrc.json` |
| Fetch API (`services/http.ts`) | Chamadas à devprofile-api, sempre com `credentials: 'include'` |

Versões conforme o `package.json` (nome do pacote: `profile-admin`, privado). Scripts disponíveis: `dev` (Vite), `build` (`tsc -b && vite build`), `lint` (Oxlint) e `preview`. O servidor de desenvolvimento usa a porta fixa **5174** (`vite.config.ts`), para coincidir com as origens locais liberadas no CORS da API.

## Estrutura de pastas

```text
index.html                    # Página de entrada (título "DevProfile Admin", #root)
vite.config.ts                # Plugins React + Tailwind; porta de dev fixa 5174
tsconfig.json                 # Referências: tsconfig.app.json (src) e tsconfig.node.json (vite.config.ts)
.oxlintrc.json                # Regras de lint (hooks do React, exportações)
.env.example                  # Modelo da única variável: VITE_API_URL
src/
├── main.tsx                  # Entrada: monta o App em #root (StrictMode)
├── App.tsx                   # Verifica a sessão e alterna login/painel por seção
├── index.css                 # Tailwind + fundo escuro global
├── components/
│   ├── AdminLayout.tsx       # Menu lateral, topo, menu do usuário, rodapé
│   ├── ChangePasswordModal.tsx
│   ├── PageHeader.tsx        # Cabeçalho padrão das telas
│   └── Pagination.tsx        # Paginação no cliente
├── pages/
│   ├── LoginPage.tsx
│   ├── HomePage.tsx          # Foto, título, subtítulo e descrição
│   ├── ProjectsPage.tsx      # CRUD + reordenação de projetos
│   ├── SkillsPage.tsx        # Categorias de competências e itens
│   ├── DocumentsPage.tsx     # CRUD + upload de documentos
│   ├── ContactsPage.tsx      # E-mail, redes sociais e outros contatos
│   └── UsersPage.tsx         # Usuários com acesso ao painel
├── services/
│   ├── http.ts               # apiFetch: URL base, JSON, cookie, erros
│   ├── authService.ts        # me, login, logout
│   ├── homeService.ts        # home + upload da foto
│   ├── projectService.ts
│   ├── skillService.ts
│   ├── documentService.ts    # documentos + upload de arquivo
│   ├── contactService.ts
│   └── userService.ts
└── types/
    └── api.ts                # Tipos dos payloads trocados com a API
```

A navegação é por estado interno (`activeSection` em `App.tsx`), sem rotas/URLs próprias por seção: recarregar a página volta para a seção Home.

## Pré-requisitos

- **devprofile-api publicada e acessível** pelo navegador de quem vai usar o painel, com banco criado e schema aplicado (ver a documentação da API).
- **Primeiro usuário admin já criado na API** pela rota de setup dela — o painel não tem tela de cadastro nem de criação do primeiro acesso.
- **Node.js e npm** para instalar as dependências (`npm install`) e rodar os scripts do `package.json`.
- Origem do painel liberada no CORS da API (`ALLOWED_CORS`), senão o navegador bloqueia as chamadas e o login falha.

## Do zero ao ar

Siga nesta ordem:

1. Coloque a **devprofile-api** no ar e crie o primeiro admin pela rota de setup dela.
2. Configure a variável `VITE_API_URL` apontando para a URL pública da API — ver [docs/variaveis-de-ambiente.md](docs/variaveis-de-ambiente.md). Sem ela, o painel tenta a API local em `http://localhost:8787`.
3. Instale as dependências e rode o painel localmente:

   ```bash
   npm install
   npm run dev
   ```

   O painel sobe em `http://localhost:5174` (porta fixa no `vite.config.ts`).
4. Faça login com o admin criado no passo 1 e preencha o conteúdo seguindo o [manual de uso](docs/manual-de-uso.md): Home, projetos, competências, documentos e contatos.
5. Para publicar, cadastre os secrets no GitHub e dispare manualmente o workflow **Deploy Cloudflare Pages** na aba Actions — o roteiro completo está em [docs/implantacao.md](docs/implantacao.md) — e inclua a origem publicada no `ALLOWED_CORS` da API.

> O banco da API começa vazio: é este painel que preenche o portfólio. Na primeira entrada, a Home vem em branco e as listas vêm vazias — isso é o estado esperado, não erro.

## Documentação

- [Arquitetura](docs/arquitetura.md)
- [Manual de uso](docs/manual-de-uso.md)
- [Variáveis de ambiente](docs/variaveis-de-ambiente.md)
- [Implantação](docs/implantacao.md)
- [Integração com a API](docs/integracao-com-api.md)
