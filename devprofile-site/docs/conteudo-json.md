# Conteúdo em JSON (modo `json`)

Este guia é para quem roda o site no modo `json` (ver [fontes de dados](fontes-de-dados.md)). O conteúdo fica em cinco arquivos em `content/data/`. Eles já vêm preenchidos com **valores-modelo autoexplicativos**: cada valor diz o que deve ser colocado ali. O trabalho é trocar valor por valor pelos seus dados, mantendo a estrutura — mesmas chaves, mesmos tipos.

Regras gerais:

- JSON não aceita comentários. Não apague vírgulas nem aspas; se um arquivo ficar inválido, a página correspondente mostra erro.
- Listas (projetos, categorias, documentos, contatos) podem ter quantos itens você quiser: duplique um bloco inteiro `{ ... }`, separando os blocos por vírgula, e ajuste os valores. Para remover um item, apague o bloco dele.
- URLs devem ser completas, começando com `https://`, salvo onde este guia indica caminho local.
- Depois de editar, confira o resultado com `npm run dev` antes de publicar.

## `home.json` — página inicial

Objeto único, com quatro campos:

| Campo | O que colocar |
| --- | --- |
| `photoUrl` | Endereço da sua foto. Pode ser uma URL completa (`https://...`) ou, em desenvolvimento, um arquivo local: coloque a foto em `content/photo/` e referencie como `/data/profile.jpg` (ver a observação sobre produção em [fontes de dados](fontes-de-dados.md)). |
| `title` | Seu nome completo — é o título exibido na página inicial. |
| `subtitle` | Seu título profissional (ex.: "Desenvolvedor Full Stack"). |
| `description` | Sua apresentação: quem você é, sua experiência e o que você busca. |

## `projects.json` — projetos

Lista de projetos. O arquivo-modelo traz dois exemplos: o primeiro com todos os campos e o segundo só com os obrigatórios. Cada projeto tem:

| Campo | Obrigatório | O que colocar |
| --- | --- | --- |
| `title` | Sim | Nome do projeto. É dele que sai o endereço da página de detalhes (`/projetos/<slug>`), gerado automaticamente a partir do título. |
| `subtitle` | Sim | Subtítulo curto do projeto. |
| `shortDescription` | Sim | Resumo curto, exibido nos cards da listagem. |
| `fullDescription` | Sim | Descrição completa, exibida na página de detalhes: o que o projeto faz, o problema que resolve e como foi construído. |
| `technologies` | Sim | Lista de tecnologias usadas, uma por item. |
| `githubUrl` | Não | Endereço completo do repositório do projeto. Sem ele, o botão do GitHub não aparece. |
| `githubLabel` | Não | Texto do botão do GitHub. Sem ele, o botão mostra "GitHub". |
| `downloadUrl` | Não | Endereço **completo** do arquivo para download. Hospede o arquivo onde quiser — por exemplo, numa release do GitHub — e cole a URL aqui. O site não hospeda o arquivo; ele só aponta para o endereço. Sem este campo, o botão de download não aparece. |
| `downloadLabel` | Não | Texto do botão de download (ex.: "Baixar instalador"). Sem ele, o botão mostra "Baixar". |

## `skills.json` — competências

Lista de categorias. Cada categoria tem `category` (nome da categoria, ex.: "Linguagens") e `items` (lista de competências daquela categoria, uma por item). Duplique o bloco para cada categoria que quiser exibir.

## `documents.json` — documentos

Lista de documentos, cada um com:

| Campo | O que colocar |
| --- | --- |
| `title` | Nome do documento (ex.: "Currículo", "Certificado"). |
| `url` | Endereço completo do documento (`https://.../seu-documento.pdf`). Hospede o arquivo onde preferir e cole a URL. Em desenvolvimento, também funciona um caminho local: coloque o arquivo em `content/docs/` e referencie como `/docs/seu-documento.pdf` — mas lembre que essa pasta não vai no repositório (ver [fontes de dados](fontes-de-dados.md)). |

Documentos em PDF e imagens abrem no visualizador interno do site; outros tipos são oferecidos como link.

## `contact.json` — contatos

Lista de contatos, cada um com `type` (tipo) e `value` (valor). Os tipos reconhecidos pelo site:

| `type` | `value` | Como aparece |
| --- | --- | --- |
| `email` | Seu e-mail | Link que abre o programa de e-mail do visitante. |
| `whatsapp` | Seu número com DDD, ex.: `(00) 00000-0000` | Link para conversa no WhatsApp (o site monta o endereço a partir dos dígitos). |
| `phone` | Seu número com DDD | Apenas exibido, sem link. |
| `linkedin` | URL completa do seu perfil | Link "LinkedIn". |
| `github` | URL completa do seu perfil | Link "GitHub". |

Um item com outro `type` também é exibido: se o `value` for uma URL (`http://` ou `https://`), vira link; senão, aparece só como texto. Remova os itens que não quiser mostrar.
