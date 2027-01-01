# DevProfile

DevProfile — plataforma para perfis profissionais: site público em React, painel administrativo para cadastro do conteúdo e API serverless em TypeScript.

O repositório reúne os três projetos da plataforma. Cada um tem seu próprio README e sua documentação detalhada em `docs/`; este arquivo é a porta de entrada: o que é cada peça, como elas se encaixam e por onde começar.

## Estrutura do repositório

```text
devprofile/
├── devprofile-admin/   # Painel administrativo (React + TypeScript)
├── devprofile-api/     # API serverless (Hono + TypeScript)
└── devprofile-site/    # Site público (React + TypeScript)
```

| Projeto | O que é | Documentação |
| --- | --- | --- |
| [devprofile-site](devprofile-site/README.md) | O site público do perfil: início, projetos, competências, documentos e contato, com visual inspirado em editor de código. | [README](devprofile-site/README.md) |
| [devprofile-admin](devprofile-admin/README.md) | O painel onde o conteúdo é cadastrado e mantido: página inicial, projetos, competências, documentos, contatos e usuários. | [README](devprofile-admin/README.md) |
| [devprofile-api](devprofile-api/README.md) | A API que guarda o conteúdo em banco de dados e o entrega ao site (leitura) e ao painel (escrita autenticada). | [README](devprofile-api/README.md) |

## Como as peças se encaixam

O conteúdo do perfil — nome, apresentação, projetos, competências, documentos e contatos — é cadastrado uma vez e exibido pelo site. Quem cadastra é o **painel administrativo**; a API guarda e entrega; o site apenas exibe.

```text
devprofile-admin  ──cadastra──▶  devprofile-api  ──entrega──▶  devprofile-site
   (painel)                        (banco de dados)               (site público)
```

O banco começa vazio. Com a API no ar, o primeiro usuário admin é criado pela rota de setup dela; a partir daí, todo o conteúdo é preenchido pelo painel. Na primeira entrada, as telas vêm em branco e as listas vazias — é o estado esperado, não erro.

## Dois caminhos de uso

### Caminho completo: API + painel + site

Para quem quer editar o conteúdo por uma interface, sem mexer em código:

1. Coloque a **devprofile-api** no ar e crie o primeiro admin pela rota de setup — roteiro em [devprofile-api/README.md](devprofile-api/README.md).
2. Configure e rode o **devprofile-admin** apontando para a API, faça login e cadastre o conteúdo — roteiro em [devprofile-admin/README.md](devprofile-admin/README.md).
3. Configure o **devprofile-site** no modo `api` (`VITE_DATA_SOURCE=api`) apontando para a API — roteiro em [devprofile-site/README.md](devprofile-site/README.md).

Nesse caminho, mudar o conteúdo é só cadastrar pelo painel: o site exibe o que a API devolver, sem novo deploy.

### Caminho simples: só o site, com arquivos JSON

Para quem quer apenas publicar o perfil, sem API nem painel:

1. Configure o **devprofile-site** no modo `json` (é o padrão, `VITE_DATA_SOURCE=json`).
2. Edite os cinco arquivos-modelo de `devprofile-site/content/data/` (`home.json`, `projects.json`, `skills.json`, `documents.json`, `contact.json`), trocando cada valor de exemplo pelo seu.
3. Publique o site.

Nesse caminho, mudar o conteúdo é editar os JSONs e publicar de novo. O guia campo a campo dos arquivos está na documentação do site.

## Rodando os três localmente

Cada projeto roda com `npm install` (na primeira vez) e `npm run dev`, na sua pasta, em terminais separados. As portas locais são fixas:

| Projeto | Porta local |
| --- | --- |
| devprofile-api | 5173 |
| devprofile-admin | 5174 |
| devprofile-site | 5175 |

Para o teste local do caminho completo, configure:

- Na **API**, a variável `ALLOWED_CORS` com as origens que chamam a API — o painel e o site locais: `http://localhost:5174,http://localhost:5175` (separadas por vírgula, sem barra no final).
- No **painel** e no **site**, a variável `VITE_API_URL` apontando para a API local: `http://localhost:5173`. No site, também `VITE_DATA_SOURCE=api`.

Suba na ordem API, painel, site — assim, quando o painel e o site abrirem, a API já está respondendo. O passo a passo de cada projeto, incluindo banco de dados, primeiro admin e cadastro do conteúdo, está no README de cada um.

## Variáveis de ambiente e arquivos de exemplo

Cada projeto tem suas próprias variáveis e seu próprio `.gitignore`:

- Os arquivos de exemplo (`.env.example`, `.dev.vars.example`) são o ponto de partida: copie para o arquivo local (`.env.local`, `.dev.vars`) e preencha os valores.
- Os arquivos locais com valores reais **nunca são versionados** — os `.gitignore` de cada projeto já os excluem. Só os arquivos de exemplo vão para o repositório.
- Em produção, os valores são cadastrados como secrets no GitHub Actions, conforme a documentação de implantação de cada projeto.

## Publicação

Os três projetos vêm preparados para deploy na Cloudflare por workflows manuais do GitHub Actions — é o caminho documentado em cada projeto. Quem preferir publicar em outro lugar adapta a partir dele: o site e o painel são aplicações React com build estático, e a API é um Worker.

## Por onde começar

- Quer só o perfil no ar, rápido? Comece pelo [devprofile-site](devprofile-site/README.md) no modo `json`.
- Quer o conteúdo editável pelo painel? Comece pela [devprofile-api](devprofile-api/README.md), depois o [devprofile-admin](devprofile-admin/README.md) e por último o [devprofile-site](devprofile-site/README.md) no modo `api`.
