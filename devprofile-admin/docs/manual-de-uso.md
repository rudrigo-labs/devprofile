# Manual de uso

Este manual é para quem vai preencher e manter o portfólio pelo painel. Pressupõe a devprofile-api no ar e um usuário admin já criado nela.

## Entrar e sair

1. Abra o painel e informe e-mail e senha do admin. Não há cadastro nem recuperação de senha na tela de login: o primeiro acesso é criado na API, e senhas esquecidas precisam ser tratadas por outro admin ou direto na API/banco.
2. Para sair, use **Sair do painel** no menu lateral ou **Sair** no menu do usuário (círculo com a inicial do e-mail, no topo).
3. Para trocar a própria senha: menu do usuário → **Alterar senha**. A nova senha precisa ter no mínimo 8 caracteres e ser confirmada. Não é pedida a senha atual.

## Preenchendo o portfólio pela primeira vez

Com o banco vazio, preencha nesta ordem:

### 1. Home

- **Foto de perfil**: escolha uma imagem; o upload acontece na hora e a URL é preenchida. Também é possível colar uma URL de imagem manualmente.
- **Título** (nome), **subtítulo** (cargo/especialidade) e **descrição** (apresentação breve) são obrigatórios.
- Clique em **Salvar**. Trocar a foto depois segue o mesmo caminho: escolher a nova imagem e salvar de novo.

### 2. Projetos

- **Novo projeto**: título, subtítulo, descrição curta (cards), descrição completa (detalhes), tecnologias (digite e pressione Enter para adicionar cada uma), URL do GitHub e, se houver, URL e rótulo de download — todos opcionais, exceto o título.
- O **slug** é gerado a partir do título e pode ser editado; ele identifica o projeto na API e nas URLs do portfólio, então evite mudá-lo depois de publicado.
- Na lista, use as setas para **subir/descer** a ordem de exibição; a nova ordem é gravada na hora.
- Editar e excluir ficam em cada item; excluir pede confirmação e não tem desfazer.

### 3. Competências

- Organize por **categorias** (ex.: uma categoria por área) e adicione os itens de cada uma digitando e pressionando Enter.
- Excluir uma categoria apaga também todos os itens dela, com confirmação.

### 4. Documentos

- **Novo documento**: título, descrição opcional e o arquivo — PDF ou imagem (JPEG, PNG, WebP). Ao escolher o arquivo, o upload acontece na hora e a URL é preenchida; também é possível colar uma URL já hospedada.
- O slug é gerado do título e pode ser ajustado.
- Excluir pede confirmação e apaga o registro; o arquivo hospedado pode continuar existindo no serviço de mídia.

### 5. Contato

- Adicione e-mail, WhatsApp, celular e redes sociais (LinkedIn, GitHub, GitLab, Instagram, Facebook, Twitter/X, YouTube, Twitch, Dribbble) ou um tipo customizado.
- O valor é o que será exibido/linkado no portfólio: para redes, cole a URL completa do perfil; para WhatsApp/celular, o número com DDD.

### 6. Usuários

- **Novo usuário**: e-mail e senha (mínimo de 8 caracteres) de quem também vai administrar o portfólio.
- **Editar** permite trocar o e-mail e, preenchendo o campo de senha, definir uma nova senha para aquela pessoa; deixando a senha em branco, ela é mantida.
- Não há exclusão de usuário pela tela. Todo usuário do painel tem acesso total a todas as seções — não há papéis/permissões diferentes nos arquivos enviados.

## Comportamentos que vale conhecer

- **Paginação**: listas mostram 10 itens por página (competências, 6), com opção de mudar a quantidade. É só exibição; todos os registros são carregados de uma vez.
- **Erros**: quando a API recusa uma operação, a mensagem dela aparece em faixa vermelha na tela — leia antes de tentar de novo.
- **Sessão expirada**: se as telas começarem a mostrar erro de autenticação, recarregue a página e faça login de novo.
- **Upload antes de salvar**: foto e documento sobem assim que o arquivo é escolhido; só viram parte do portfólio depois de salvar o formulário.
- **Sem rascunho**: sair da tela sem salvar perde o que foi digitado.
