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
