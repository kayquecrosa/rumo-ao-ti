# CLAUDE.md: Plataforma de Estudos (Study Platform)

## Objetivo do projeto

Plataforma de estudos pessoal para eu (Kayque) migrar de carreira para **Design Engineer / UX Design** e **AI Engineer**, com uma trilha de **automação com n8n** e um módulo básico de **Cybersecurity**.

O projeto tem dois objetivos, nesta ordem:

1. **Me fazer estudar todo dia** (meta de 30 minutos), com sequência, pontos e lembretes no estilo Duolingo.
2. **Virar peça de portfólio** de design engineer: código limpo, design system documentado, acessibilidade e um README escrito como estudo de caso.

Por que existe: numa entrevista para UX Design / AI Engineer fiquei em 2º de 6 candidatos. O projeto e a explicação foram bem, mas perdi por não dominar os **termos técnicos**. Vocabulário técnico é a prioridade número 1 do conteúdo.

## Como você (Claude Code) deve trabalhar comigo

- **Eu estou aprendendo.** Não sou desenvolvedor experiente. A cada decisão técnica, explique em 2 ou 3 frases o que é e por que foi escolhida. Use o termo técnico em inglês e explique em português. Exemplo: "server component (componente que roda no servidor, não no navegador)".
- **Passos pequenos.** Uma etapa por vez. No fim de cada etapa: o que foi feito, como eu testo, e qual é o próximo passo.
- **Me faça participar.** Em decisões de design (cores, tipografia, layout), me mostre 2 ou 3 opções e me deixe escolher. Eu preciso conseguir explicar cada decisão numa entrevista.
- **Commits pequenos e descritivos**, em inglês, no padrão Conventional Commits (`feat:`, `fix:`, `docs:`, `style:`, `refactor:`).
- **Nunca coloque senhas, chaves ou tokens no código.** Tudo em variáveis de ambiente (`.env.local` no ignore e as variáveis configuradas no Railway).
- **Não use travessão (em dash, Unicode U+2014)** em nenhum texto da interface, do conteúdo ou da documentação.
- Ao terminar cada etapa, adicione no `docs/learning-log.md` os termos técnicos novos que apareceram, com uma explicação curta. Esse arquivo alimenta o glossário.

## Idioma

- **Interface do site e conteúdo das aulas:** português, para eu entender de verdade. Os **termos técnicos ficam em inglês** (do jeito que são cobrados em entrevista), sempre com a explicação em português ao lado. Exemplo: "design token (uma decisão de design, como uma cor, guardada como variável com nome)".
- **Perguntas dos exercícios, explicações e exemplos: sempre em português.** Só o termo técnico fica em inglês. Errado: "What is the difference between UX and UI?". Certo: "Qual é a diferença entre UX e UI? Dê um exemplo."
- **Código, commits e README:** inglês (é o padrão do mercado e o README é lido por recrutadores).

## Stack

| Camada | Escolha | Motivo |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | O mais pedido em vagas de design engineer |
| Estilo | Tailwind CSS com design tokens próprios | Tokens documentados são peça de portfólio |
| Banco | PostgreSQL no Railway | Já tenho assinatura do Railway |
| ORM | Prisma | Fácil de ler e de explicar |
| Login | Better Auth com email e senha, um único usuário, cadastro desativado | Sucessor recomendado do Auth.js (que está em beta e em manutenção); senha com hash |
| Conteúdo | Missões em YAML no repositório, validadas com Zod | Conteúdo versionado no Git, curto e interativo |
| Hospedagem | Railway (app + Postgres + cron) | Link público para portfólio |
| Correção de exercícios | API da Anthropic (Claude), chave em `ANTHROPIC_API_KEY` | Corrige respostas abertas como um entrevistador |
| Notificações | Web Push (PWA) | O iPhone recebe push de site instalado na tela inicial (iOS 16.4+) |
| Repositório | GitHub, público | Recrutador consegue ver o código |

## Custo (Railway)

Uso pessoal, o custo tem que ser o menor possível.
- O serviço `web` usa **sleepApplication** (serverless): dorme depois de alguns minutos sem visitas e acorda na próxima. Configurado em `.railway/railway.ts`, com teto de 1 vCPU e 1 GB.
- Nada pode acordar o app sem necessidade. Antes de criar cron, polling ou chamada automática, avaliar o impacto no custo e me avisar.
- O cron dos lembretes (etapa 7) deve rodar como serviço de **cron** separado (só cobra enquanto roda), sem manter o app acordado.
- Ferramentas de prática (como o n8n) rodam localmente no computador, não no Railway. A teoria fica na plataforma, acessível pelo celular.

## Escopo da versão 1 (nada além disso)

1. **Login** (só eu)
2. **Trilhas** com módulos e aulas
3. **Página de aula** em MDX, com tempo de estudo contado enquanto a aula está aberta e ativa
4. **Glossário + flashcards** de termos técnicos
5. **Gamificação** (regras abaixo)
6. **Lembretes por push** (regras abaixo)
7. **Endpoint de status** para o widget do iPhone

**Ideias pausadas (só fazer se eu pedir de novo):** narração das aulas para ouvir em vez de ler (áudio gerado por TTS, tocando com a tela bloqueada). Primeiro vou tentar estudar só lendo.

Fora da versão 1: comunidade, comentários, vários usuários, pagamentos, IA gerando aulas automaticamente, app nativo.

## Regras de gamificação

- **Ritmo:** estudo todo dia, mas aula nova só 3 vezes por semana.
- **Check-in da aula = exercício aprovado.** Toda aula termina com um exercício. A aula só fica concluída quando passo nele. Não existe botão "marcar como feito". Esse é o ponto central do projeto: sem prova, não conta.
- **Meta diária (conta para a sequência):** 30 minutos de tempo ativo **e** uma revisão de flashcards concluída com 80% ou mais. A revisão usa repetição espaçada (spaced repetition) com os termos de todas as aulas já feitas. Nos dias de aula nova, a aula entra nesses 30 minutos.
- **Meta semanal:** 3 aulas aprovadas no exercício de entrevista, de segunda a domingo.
  - Cumpriu: +50 XP de bônus.
  - Não cumpriu: −30 XP. A sequência diária não zera por isso.

## Exercícios (check-in de cada aula)

Toda aula tem duas partes no fim, nesta ordem. As duas são corrigidas automaticamente, nunca por mim.

1. **Flashcards da aula** (aquecimento): os termos-chave da aula, múltipla escolha. Precisa de 80% de acerto para liberar a parte 2. Treina reconhecer o termo.
2. **Exercício de entrevista** (o check-in de verdade): uma pergunta aberta como um entrevistador faria. Exemplo: "Explain what a design token is and why a team would use one." Eu respondo por escrito, em inglês ou português, com minhas palavras. Treina lembrar e usar o termo sob pressão, que foi exatamente o que me faltou na entrevista.

Correção do exercício de entrevista:
- Feita pela API da Anthropic no servidor (nunca no navegador), com uma rubrica definida no próprio arquivo MDX da aula:
  - usa os termos técnicos certos (0 a 40)
  - o conceito está correto (0 a 40)
  - clareza, explicaria bem numa entrevista (0 a 20)
- Aprovado com 70 pontos ou mais.
- Sempre mostra: nota por critério, o que faltou, e uma "resposta modelo" de entrevista para eu comparar.
- Se reprovar, posso tentar de novo depois de reler o feedback. Cada tentativa fica salva no banco para eu ver minha evolução.
- Limite de segurança de 10 correções por dia (é um teto contra erro ou loop, não uma meta). Use um modelo pequeno e barato da Anthropic para a correção.
- A resposta do modelo vem em JSON validado (nota por critério + feedback). Se a API falhar, a tentativa não conta e eu tento de novo.

Formato no MDX de cada aula (frontmatter):

```yaml
exercise:
  question: "Explain what a design token is and why a team would use one."
  mustMention: ["design token", "single source of truth", "theme"]
  rubric: "Correct answer explains that tokens store design decisions (color, spacing, type) as named variables shared between design and code, enabling consistency and theming."
```
- **Tempo ativo:** só conta com a aba visível e com interação nos últimos 2 minutos (Page Visibility API + eventos de input).
- **Sequência (streak):** dias seguidos cumprindo a meta.
- **Dia de folga (streak freeze):** 1 por semana, usado automaticamente se eu faltar um dia. Não acumula.
- **Pontos (XP):**
  - +10 por aula concluída
  - +1 por flashcard acertado
  - +5 extra se passar no exercício de entrevista na primeira tentativa
  - +20 por meta diária cumprida
  - Bônus de sequência: +5 por dia a cada 7 dias seguidos
  - −15 por dia de meta perdida (sem folga disponível). Pontos nunca ficam negativos.
- **Fuso horário:** America/Sao_Paulo. O dia vira à meia-noite desse fuso.

## Regras de lembretes (Web Push)

- Só disparam se a meta do dia **ainda não** foi cumprida.
- Três lembretes por dia, no máximo:
  - **20:00:** "30 min today. Your streak is X days."
  - **21:30:** "Still time. X minutes left for today's goal."
  - **23:00:** "Your streak ends in 1 hour."
- Nada de lembrete a cada 10 minutos: isso me faria desligar as notificações.
- Implementação: job agendado (cron) no Railway rodando a cada 30 minutos, que checa o horário e o status do dia.
- A página de configurações tem botão para ativar o push e instruções para instalar o site na tela inicial do iPhone.

## Endpoint para o widget do iPhone

`GET /api/status` retorna JSON público, **somente leitura**, apenas com contagens (nada sensível):

```json
{
  "date": "2026-12-17",
  "goalMinutes": 30,
  "minutesToday": 12,
  "goalMet": false,
  "lessonsThisWeek": 1,
  "weeklyGoal": 3,
  "streak": 9,
  "freezeAvailable": true,
  "xp": 1340,
  "nextLesson": { "title": "Design tokens", "url": "https://<domínio>/lessons/design-tokens" }
}
```

- Sem token nem chave na URL. Só esses campos, nada de dados de login.
- CORS liberado para GET.
- O widget (feito à parte, no app do Claude) fica vermelho quando `goalMet` é false e verde quando é true.

## Trilhas de conteúdo

**Formato do conteúdo: missões, não aulas para ler.** Eu não gosto de ler e aprendo fazendo, em pausas curtas (celular ou PC), com apps do dia a dia, histórias de empresas e jogos. Por isso cada termo-chave vira uma **missão de ~5 minutos**, um arquivo YAML em `/content/tracks/<trilha>/<NN-módulo>/<NN-missão>.yaml`, com 8 telas:
1. **Abertura:** uma pergunta-gancho.
2. **Desafio primeiro:** eu tento antes de qualquer explicação (tocar no problema de uma tela, escolher uma opção ou colocar em ordem). É uma tentativa só: se eu errar, a tela mostra a certa e o porquê, não dá XP, e eu sigo. Nunca pedir para eu clicar na certa depois do erro.
3. **Conceito:** no máximo 220 caracteres, com o desenho e um "Estudar a fundo" recolhido com o conteúdo completo.
4. **Missão no mundo real:** uma tarefa num app do meu celular (banco, iFood, Instagram, WhatsApp, Uber) ou no meu trabalho com vídeo.
5. **Caso real de empresa:** curto, com número e fonte.
6. **Jogo rápido:** 3 perguntas de sim ou não.
7. **Chefão:** a pergunta de entrevista, com resposta modelo.
8. **Fim:** XP e próxima missão.
A validação limita o tamanho de cada texto. Nada de parágrafos.

**Todo termo-chave precisa ter fundamento, nunca só a definição.** No YAML da missão, o termo tem: definição curta, **por que existe**, **quando usar**, **como usar** (passo a passo), um **exemplo** e a **fonte**, mais um desenho (diagrama SVG) quando o conceito é visual. Isso aparece no "Estudar a fundo" e no glossário. A validação exige todos esses campos.

Ritmo e metas: onde este arquivo fala em "aula", vale **missão**. A meta semanal são 3 missões aprovadas ou 1 projeto aprovado. Detalhes nas decisões 023 a 027 de `docs/design-decisions.md`. Os números ficam em `src/lib/game/rules.ts`.

### 1. UX Design (prioridade)
- Glossário essencial de UX para entrevista: user research, persona, user journey map, information architecture, wireframe, prototype, usability testing, heuristic evaluation (heurísticas de Nielsen), affordance, mental model, design thinking, double diamond, MVP, A/B test
- Processo de UX de ponta a ponta
- Como apresentar um projeto numa entrevista usando os termos certos

### 2. Design Engineering
- HTML semântico e acessibilidade (WCAG, contraste, ARIA, navegação por teclado)
- CSS moderno: flexbox, grid, responsive design, container queries
- Design tokens e design systems
- Componentes, estados (hover, focus, disabled, loading, empty, error) e variantes
- React básico: props, state, componentes
- Handoff design para desenvolvimento, Figma Dev Mode
- Motion e microinterações

### 3. AI Engineering
- O que é LLM, token, context window, prompt, system prompt
- Agentes de IA, tool use, RAG, embeddings
- Avaliação de resultados (evals) e alucinação
- UX de produtos com IA

### 4. Automação com n8n
Muito pedido em vagas de AI Engineer e de operações. Vem depois de AI Engineering porque os agentes no n8n usam os mesmos conceitos (LLM, tools, RAG).
- O que é automação de workflows e por que empresas usam: no-code, low-code, iPaaS (comparar com Zapier e Make)
- Conceitos base: workflow, node, trigger, action, execution, credentials
- APIs e webhooks: HTTP Request node, JSON, métodos HTTP, autenticação (API key, OAuth)
- Dados entre nodes: expressions, mapeamento de campos, Code node
- Lógica e confiabilidade: IF, Switch, Merge, Loop, tratamento de erros, retries, idempotência
- Agentes de IA no n8n: AI Agent node, chat model, memory, tools, RAG com vector store
- Hospedagem e segurança: n8n Cloud vs self-hosted, onde ficam as credenciais
- Teoria no celular, prática no computador: as aulas (explicação, flashcards, exercício de entrevista) ficam no Rumo ao TI e funcionam no celular. Montar workflows exige tela grande, então a prática é no computador, rodando o n8n localmente (`npx n8n`), sem custo.
- Se o projeto da trilha precisar ficar ligado 24h (por exemplo, respondendo clientes), avaliar na hora: n8n Cloud ou Railway, sempre com o custo apresentado antes.

### 5. Cybersecurity básico
- Tríade CIA, autenticação vs autorização, MFA
- Phishing e engenharia social
- Senhas, hashing e criptografia (conceitos)
- OWASP Top 10 em linguagem simples
- Segurança na nuvem: IAM, princípio do menor privilégio

## Projetos de módulo

Cada módulo tem cerca de 6 aulas (2 semanas no ritmo de 3 aulas por semana) e termina com um **projeto**. O módulo só fica concluído quando o projeto é aprovado.

Regras dos projetos:
- **Problema real, não tutorial.** Cada projeto resolve algo de verdade, de preferência com uma pessoa real usando ou testando. Projeto copiado de tutorial não conta como portfólio.
- **Tamanho:** cabe em 1 semana. Na semana de projeto, a meta semanal deixa de ser "3 aulas" e passa a ser "projeto entregue".
- **Entrega:** link (repositório ou site no ar) + um estudo de caso curto em MDX dentro da plataforma, com problema, processo, decisões, resultado e o que eu faria diferente.
- **Correção:** o estudo de caso é corrigido pela API da Anthropic com a rubrica do projeto (mesmo formato dos exercícios), com aprovação a partir de 70. Também confere se cada item do checklist de entrega foi atendido.
- **XP:** +100 por projeto aprovado.
- Os estudos de caso aprovados aparecem numa página pública `/projects`, que funciona como portfólio.

**Projetos grandes vs pequenos.** Recrutador prefere 2 ou 3 projetos profundos a 10 projetos rasos. Por isso:
- Projeto de módulo = laboratório pequeno, para treinar.
- A cada 3 módulos, um **projeto principal (capstone)** que junta o que veio antes. Só os capstones e esta plataforma vão para o currículo e o portfólio principal.

Ideias de projeto por trilha (usar coisas reais que eu já tenho sempre que possível):
- **UX:** teste de usabilidade com um usuário real num app meu (por exemplo o Reformo), relatório de problemas e redesign do fluxo.
- **Design Engineering:** biblioteca de componentes acessíveis com tokens, documentada; ou recriar uma tela real com qualidade de produção (responsiva, estados, AA).
- **AI Engineering:** uma feature com IA dentro desta plataforma, como um tutor que responde dúvidas usando o conteúdo das aulas (RAG).
- **n8n:** um workflow que resolve um problema real do meu trabalho com vídeo (por exemplo, organizar contatos de clientes ou responder mensagens com um agente de IA), com tratamento de erros e documentação.
- **Cybersecurity:** auditoria de segurança desta plataforma usando o OWASP Top 10: achar problemas, corrigir e documentar.

### Página de certificações (checklist)
- [ ] Bootcamp AWS Cibersegurança (DIO), gratuito, inscrição até 31/12/2026
- [ ] Google UX Design Certificate (Coursera, versão em português), pedir auxílio financeiro
- [ ] AWS Certified AI Practitioner (US$100, não exige programação)

## Design system

- Tokens em `src/styles/tokens.css` (cores, tipografia, espaçamento, raio, sombra), consumidos pelo Tailwind.
- Escala tipográfica e de espaçamento consistentes.
- Modo claro e escuro desde o início.
- Contraste mínimo WCAG AA em tudo.
- Todo componente com estados: default, hover, focus-visible, disabled, loading, empty, error.
- Página `/design-system` mostrando tokens e componentes (vitrine para o portfólio).
- Cada decisão registrada em `docs/design-decisions.md`: o que foi decidido, alternativas e motivo.

## Ordem de construção

Cada etapa só termina com: funcionando, commit feito e deploy no Railway atualizado.

1. **Fundação:** criar o projeto Next.js + TypeScript + Tailwind, subir no GitHub, publicar um "hello world" no Railway e já deixar o site **instalável no celular** (web app manifest + ícone). Pronto quando: link público no ar e o app aparece na tela inicial do iPhone.
2. **Design system:** tokens, tipografia, componentes base (Button, Card, Input, ProgressBar, Badge) e a página `/design-system`. Pronto quando: claro/escuro funcionando e contraste AA conferido.
3. **Login + banco:** Postgres no Railway, Prisma, Better Auth com um usuário. Pronto quando: só eu acesso as páginas internas.
4. **Conteúdo:** trilhas, módulos e missões em YAML. Começar pelo **glossário de UX**. Pronto quando: consigo jogar uma missão e ver os termos no glossário.
5. **Exercícios + progresso:** flashcards por aula, revisão diária com repetição espaçada, exercício de entrevista corrigido pela API da Anthropic, tempo ativo, conclusão de aula. Pronto quando: ser aprovado no exercício registra a aula como concluída no banco, e reprovar mostra o feedback.
6. **Gamificação + projetos:** meta diária, meta semanal de 3 aulas, sequência, folga, XP, entrega e correção de projeto de módulo, página `/projects`. Pronto quando: o painel mostra o status do dia corretamente.
7. **PWA + push:** manifest, service worker, inscrição em push, cron dos 3 lembretes. Pronto quando: recebo o lembrete no iPhone.
8. **Endpoint `/api/status`** para o widget.
9. **README como estudo de caso:** problema, usuário, decisões de design, stack, desafios, o que eu aprendi, prints. É o que o recrutador lê.

## Regra para isso não virar só mais um projeto paralelo

A partir da etapa 4, **cada hora construindo vale uma hora estudando** o conteúdo que acabou de entrar na plataforma. Se eu pedir uma feature nova antes de cumprir a meta de estudo da semana, me lembre desta regra.

## Estrutura de pastas sugerida

```
/content/tracks/<track>/<NN-module>/<NN-mission>.yaml
/docs/design-decisions.md
/docs/learning-log.md
/prisma/schema.prisma
/src/app/...
/src/components/...
/src/lib/...
/src/styles/tokens.css
```

## Primeira tarefa

Comece pela **Etapa 1 (Fundação)**. Antes de escrever código, me explique em poucas linhas o que vamos criar, quais comandos vão rodar e o que eu preciso ter instalado (Node, Git, conta no GitHub, Railway CLI).

## Next.js agent rules

@AGENTS.md
