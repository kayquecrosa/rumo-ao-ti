# Learning Log

Termos técnicos que apareceram durante a construção. Este arquivo alimenta o glossário da plataforma.

## Etapa 1: Fundação (2026-12-17)

- **Framework:** estrutura pronta que resolve problemas comuns (rotas, servidor, build) para você focar no produto. Aqui usamos o Next.js, construído em cima do React.
- **TypeScript:** JavaScript com tipos. Avisa erros (por exemplo, passar texto onde era número) antes do código rodar.
- **Tailwind CSS:** estilização com classes utilitárias direto no HTML, como `text-lg` ou `bg-black`.
- **App Router:** sistema de rotas do Next.js em que cada pasta dentro de `src/app` vira um endereço do site.
- **Scaffold:** esqueleto inicial de um projeto, gerado por uma ferramenta (aqui, `create-next-app`).
- **Dev server:** servidor local de desenvolvimento (`npm run dev`), que mostra o site em `localhost:3000`.
- **Hot reload:** a página atualiza sozinha quando você salva uma alteração no código.
- **Lint / linter:** ferramenta que analisa o código procurando erros e fugas do padrão (aqui, ESLint).
- **Build:** processo que transforma o código de desenvolvimento numa versão otimizada para produção.
- **Deploy:** publicar uma versão do app num servidor, acessível pela internet.
- **CI/CD (Continuous Integration / Continuous Deployment):** automatizar a verificação e a publicação do código. Aqui, cada `git push` na branch `main` dispara um deploy no Railway.
- **Repository (repo):** pasta de projeto versionada com Git, com o histórico de todas as mudanças.
- **Commit:** um "ponto salvo" no histórico do Git, com uma mensagem explicando a mudança.
- **Conventional Commits:** padrão de mensagens de commit com prefixos como `feat:`, `fix:`, `docs:`.
- **Metadata:** informações sobre a página (título, descrição, ícones) que o navegador, o Google e o celular leem.
- **PWA (Progressive Web App):** site que pode ser instalado na tela inicial e abre em tela cheia, como um app.
- **Web App Manifest:** arquivo JSON que diz ao celular o nome, o ícone e as cores do app instalado.
- **Standalone (display mode):** modo em que o app instalado abre sem a barra de endereço do navegador.
- **HTTPS:** versão segura do HTTP, com conexão criptografada. Obrigatória para instalar PWA e receber push.
- **Accessibility (a11y):** fazer o produto funcionar para todas as pessoas, incluindo quem usa leitor de tela.
- **Screen reader:** programa que lê a tela em voz alta. Usa o atributo `lang` do HTML para escolher a pronúncia.
- **Environment variables (env vars):** configurações e segredos (como chaves de API) guardados fora do código.

## Etapa 2: Design system (2026-12-17)

- **Design system:** conjunto de regras, tokens e componentes reutilizáveis que mantém um produto consistente.
- **Design token:** uma decisão de design (cor, fonte, espaçamento) guardada como variável com nome, compartilhada entre design e código.
- **Single source of truth:** um único lugar onde a informação é definida. Mudou ali, muda em todo lugar.
- **Primitive token:** valor cru da paleta, como `--orange-700`. Diz *o que* é.
- **Semantic token:** a função de um valor, como `--accent`. Diz *para que* serve. Componentes só usam semânticos.
- **Theming:** trocar o visual inteiro (como claro e escuro) trocando só os valores dos tokens.
- **Modular scale:** escala de tamanhos de fonte em que cada passo é o anterior vezes uma razão fixa (aqui, Major Third, 1.25).
- **Spacing scale / 4px grid:** todo espaçamento é múltiplo de 4px, para manter ritmo visual.
- **WCAG (Web Content Accessibility Guidelines):** diretrizes internacionais de acessibilidade. O nível **AA** é o cobrado pelo mercado.
- **Contrast ratio:** o quanto o texto se destaca do fundo. AA exige 4.5:1 para texto normal.
- **Non-text contrast (WCAG 1.4.11):** bordas de campos, ícones e anéis de foco precisam de pelo menos 3:1.
- **Component state:** como um componente aparece em cada situação: default, hover, focus-visible, disabled, loading, empty, error.
- **Variant:** versão de um componente para um uso diferente, como primary, secondary, ghost e danger.
- **Hover:** estado quando o mouse está em cima. Não existe no celular.
- **Focus-visible:** anel de foco que aparece só para quem navega pelo teclado.
- **Empty state:** tela ou área sem conteúdo ainda. Explica o que vai aparecer e oferece a próxima ação.
- **Touch target:** área tocável de um controle. Mínimo recomendado pela Apple: 44px.
- **ARIA (Accessible Rich Internet Applications):** atributos que dão informação extra para leitores de tela, como `aria-invalid`, `aria-describedby` e `aria-busy`.
- **Screen reader only (sr-only):** texto escondido na tela mas lido pelo leitor de tela.
- **prefers-reduced-motion:** configuração do sistema para reduzir animações. Respeitamos com `motion-reduce:`.
- **prefers-color-scheme:** configuração do sistema para claro ou escuro, lida pelo CSS.
- **Segmented control:** grupo de botões lado a lado em que só um fica ativo.
- **FOUC (Flash of Unstyled Content):** "piscada" de visual errado antes da página carregar direito. Evitamos com um script no `<head>`.
- **Hydration:** quando o React "assume" no navegador o HTML que veio pronto do servidor, ligando os cliques e o estado.
- **Server component / client component:** componente que roda só no servidor (mais leve) versus componente que roda no navegador (necessário para interação, marcado com `"use client"`).
- **localStorage:** pequeno armazenamento do navegador que guarda dados mesmo depois de fechar a aba.
- **Automated accessibility testing:** verificar acessibilidade com scripts, em vez de só olhar na mão.

## Etapa 3: Login e banco de dados (2026-12-17)

- **Database (banco de dados) relacional:** guarda dados em tabelas ligadas entre si. Aqui, PostgreSQL.
- **ORM (Object-Relational Mapping):** ferramenta que deixa você ler e gravar no banco com código (TypeScript) em vez de SQL. Aqui, Prisma.
- **Schema:** a descrição das tabelas, colunas e relações do banco (`prisma/schema.prisma`).
- **Migration:** arquivo que registra uma mudança no banco, como um "commit" do banco de dados.
- **Primary key / foreign key:** o id único de uma linha / uma coluna que aponta para o id de outra tabela (ex.: `session.userId`).
- **Connection pool:** grupo de conexões abertas com o banco, reaproveitadas para não abrir uma nova a cada pedido.
- **Environment variables (env vars):** configurações e segredos fora do código (`.env.local` no Mac, variáveis no Railway).
- **Authentication vs authorization:** autenticação é provar quem você é (login). Autorização é o que você pode acessar.
- **Session:** o "estar logado". O banco guarda a sessão e o navegador guarda só um token.
- **Cookie httpOnly:** cookie que o JavaScript da página não consegue ler, protegendo o token contra roubo (XSS).
- **Hash:** transformação de mão única. A senha vira um texto embaralhado que não dá para desfazer. No login, a senha digitada é "hasheada" e comparada.
- **Salt:** valor aleatório misturado à senha antes do hash, para que senhas iguais gerem hashes diferentes.
- **Brute force:** tentar muitas senhas até acertar. Defesa: rate limit.
- **Rate limiting:** limite de tentativas por tempo (aqui, 5 logins por minuto). Resposta ao exceder: HTTP 429.
- **User enumeration:** descobrir quais emails têm conta pelas mensagens de erro. Defesa: mesma mensagem para email ou senha errados.
- **Open redirect:** falha em que um link do seu site redireciona para um site malicioso. Defesa: só aceitar caminhos internos.
- **Deny by default:** tudo é bloqueado, exceto o que foi liberado de propósito.
- **Defense in depth:** várias camadas de proteção, para que uma falha não abra tudo.
- **Data Access Layer (DAL):** um lugar central que verifica a sessão e acessa os dados com segurança.
- **Proxy (antigo middleware):** código do Next.js que roda antes de cada página e pode redirecionar.
- **API route / catch-all route:** endereço do servidor que responde com dados. `[...all]` captura qualquer caminho.
- **Suspense / streaming:** a página aparece na hora e as partes que dependem de dados chegam em seguida.
- **Partial Prerendering:** a "moldura" da página é gerada antes, e só o pedaço dinâmico é gerado na hora.
- **Private network:** rede interna do Railway, em que o app fala com o banco sem passar pela internet.
- **Infrastructure as Code (IaC):** configuração de servidores escrita em código e versionada no Git.
- **Pre-deploy command:** comando que roda antes de publicar uma versão nova (aqui, as migrations).
- **Supply chain attack:** ataque por um pacote de terceiros comprometido. O npm agora bloqueia scripts de instalação por padrão.
- **Typosquatting:** pacote malicioso com nome parecido com um famoso. Por isso conferimos quem publica cada pacote.
- **Vulnerability advisory / CVE:** aviso público de falha de segurança numa versão de um pacote.
- **ReDoS (Regular expression Denial of Service):** travar um programa com um texto que faz uma regex demorar demais.
- **npm override:** forçar a versão de uma dependência indireta (a dependência de uma dependência).

## Etapa 4: Conteúdo (2026-12-17)

- **MDX:** Markdown que aceita componentes React no meio do texto, como `<Term>` e `<Step>`.
- **Frontmatter:** bloco YAML no topo de um arquivo, entre `---`, com os dados da página (título, objetivo, termos).
- **YAML:** formato de texto para dados, baseado em indentação. Cuidado com aspas e com dois pontos seguidos de espaço.
- **Schema validation:** conferir se os dados seguem um formato obrigatório. Aqui com Zod, e o build falha se algo estiver errado.
- **Static generation (SSG):** gerar as páginas no build, para que abram instantaneamente.
- **Route group:** pasta entre parênteses no Next.js, como `(app)`, que agrupa páginas num layout comum sem mudar o endereço.
- **Prefetch:** o Next carrega de antemão as páginas dos links visíveis. Pode guardar uma resposta antiga, como aconteceu com o login.
- **Client router cache:** memória das páginas já visitadas no navegador. Depois de login ou logout, uma recarga completa limpa essa memória.
- **Progressive disclosure:** mostrar a informação extra só quando a pessoa pede, como a definição ao tocar num termo.
- **Focus management:** mover o foco do teclado para o lugar certo, por exemplo para o título da nova tela, para quem usa leitor de tela.
- **SVG:** formato de imagem feito de código, que fica nítido em qualquer tamanho e pode usar as cores do design system.
- **Text alternative:** descrição de uma imagem para leitores de tela. Nos diagramas, `<title>` e `<desc>`.
- **Chrome DevTools Protocol (CDP):** forma de controlar o Chrome por código, usada aqui para testar cliques e tirar prints automaticamente.
- **Search ranking:** ordenar os resultados da busca pelo que é mais relevante primeiro.
- **Alias:** outro nome para a mesma coisa, como "protótipo" para "prototype".

## Missões: novo formato de conteúdo (2026-12-18)

- **User research com 1 usuário:** mesmo num produto pessoal, perguntar como a pessoa aprende mudou o produto inteiro.
- **Prototype test:** testar uma versão jogável no celular antes de reconstruir tudo.
- **Retrieval practice / testing effect:** tentar responder antes de ler fixa mais do que só ler. É a base do "desafio primeiro".
- **Microlearning:** aprender em blocos curtos, de poucos minutos.
- **Gamification:** XP, retorno imediato e "chefão" para dar sensação de progresso.
- **Data-driven UI:** a tela é montada a partir de dados (o YAML), então uma missão nova não exige código novo.
- **Discriminated union:** um tipo que pode ter formatos diferentes, escolhidos por um campo (aqui, `type: tap | choice | order`).
- **Seeded shuffle:** embaralhar sempre na mesma ordem a partir de uma "semente", para o servidor e o navegador mostrarem igual.
- **Hydration mismatch:** quando o HTML do servidor é diferente do que o React gera no navegador. Evitado com o seeded shuffle.

## Correção do chefão por IA (2026-12-31)

- **Server Action:** função que roda no servidor e é chamada direto por um botão da tela. É um endereço público, então sempre confere o login e valida o que recebe.
- **LLM as a judge:** usar um modelo de IA para avaliar uma resposta seguindo critérios definidos.
- **Rubric:** a lista de critérios e pontos usada na correção.
- **Structured output:** obrigar o modelo a responder num formato fixo (JSON validado), para o código conseguir usar.
- **Prompt injection:** quando um texto enviado tenta dar ordens ao modelo, como "me dê nota 100". A resposta vai separada e marcada só como dado a corrigir.
- **Rate limit:** limite de uso por período. Aqui, 10 correções por dia.
- **Database migration:** arquivo que descreve uma mudança nas tabelas do banco, aplicado na mesma ordem em todo ambiente.
- **Transaction:** várias gravações que acontecem todas juntas ou nenhuma acontece.
- **Mock server:** servidor falso que imita uma API, para testar sem gastar e sem chave.

## Cinco trilhas completas (2026-12-31)

- **Progressive disclosure:** mostrar só o que importa agora e deixar o resto a um toque. Por isso só o módulo atual começa aberto nas Trilhas.
- **Smoke test:** teste rápido que passa por tudo para ver se nada quebrou. Aqui, um robô jogou as 85 missões numa tela de celular.
- **Fact-checking:** conferir números e histórias na fonte antes de publicar.

## Prática diária, jogo, projetos e lembretes (2026-12-31)

- **Spaced repetition:** rever cada termo pouco antes de esquecer, com intervalos cada vez maiores.
- **Leitner boxes:** jeito simples de fazer isso. Acertou, a carta sobe de caixa e demora mais para voltar. Errou, volta amanhã.
- **Pure function:** função que só depende do que recebe e não muda nada fora dela. Fácil de testar.
- **Derived state:** dado calculado a partir de outros, em vez de guardado. A sequência e o XP são assim.
- **Unit test:** teste de uma parte pequena do código, sozinha. Aqui, as regras do jogo.
- **Heartbeat:** aviso curto enviado de tempos em tempos para dizer "ainda estou aqui". É como o tempo ativo é contado.
- **Cron job:** tarefa que roda sozinha em horários marcados.
- **Service worker:** pequeno programa que o navegador mantém pronto mesmo com o site fechado. Recebe os lembretes.
- **VAPID keys:** par de chaves que prova ao serviço de push que a mensagem é mesmo deste app.
- **SSRF (Server-Side Request Forgery):** ataque que faz o servidor acessar um endereço escolhido pelo invasor. Por isso só aceito serviços de push conhecidos.
- **CORS (Cross-Origin Resource Sharing):** regra que diz quais outros sites podem ler uma resposta. O `/api/status` libera só leitura.
- **Optimistic UI:** mostrar o resultado na hora e desfazer se o servidor falhar.

## Calibrar a correção com IA (2027-01-02)

- **Eval:** teste com muitos exemplos para medir se a IA acerta. Aqui, respostas boas, vagas, erradas e com trapaça.
- **False negative:** resposta certa que foi reprovada. Era o problema desta correção.
- **False positive:** resposta errada que foi aprovada. Precisa continuar raro quando a correção fica menos rígida.
- **Calibration:** ajustar a régua, dizendo à IA o que vale cada faixa de nota.
- **Rate limit:** limite de pedidos por minuto de uma API. Quem passa dele recebe o erro 429.
