# Taça & Terroir

[![CI/CD](https://github.com/ViCtOrHenr1que/vinhos_SPA/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/ViCtOrHenr1que/vinhos_SPA/actions/workflows/ci-cd.yml)
[![Monitoramento](https://github.com/ViCtOrHenr1que/vinhos_SPA/actions/workflows/monitoramento.yml/badge.svg)](https://github.com/ViCtOrHenr1que/vinhos_SPA/actions/workflows/monitoramento.yml)
[![Release](https://img.shields.io/github/v/release/ViCtOrHenr1que/vinhos_SPA?label=release)](https://github.com/ViCtOrHenr1que/vinhos_SPA/releases)
[![Site](https://img.shields.io/badge/site-GitHub%20Pages-722f37)](https://victorhenr1que.github.io/vinhos_SPA/)

SPA de um bar de vinhos fictício, desenvolvida como projeto final da disciplina de Integração Contínua. Cada mudança
passa por um pipeline automatizado de testes, qualidade, segurança e build antes de ser publicada, e a versão no ar é
monitorada continuamente.

- **Aplicação publicada:** <https://victorhenr1que.github.io/vinhos_SPA/>
- **Imagem Docker:** `ghcr.io/victorhenr1que/vinhos_spa`
- **Execuções do pipeline:** aba [Actions](https://github.com/ViCtOrHenr1que/vinhos_SPA/actions)

## Sumário

1. [Sobre o projeto](#1-sobre-o-projeto)
2. [Serviço proposto](#2-serviço-proposto)
3. [Funcionalidades](#3-funcionalidades)
4. [Tecnologias utilizadas](#4-tecnologias-utilizadas)
5. [Arquitetura da aplicação](#5-arquitetura-da-aplicação)
6. [Estratégia de branches e versionamento](#6-estratégia-de-branches-e-versionamento)
7. [Pipeline CI/CD](#7-pipeline-cicd)
8. [Testes automatizados](#8-testes-automatizados)
9. [Qualidade de código](#9-qualidade-de-código)
10. [Segurança](#10-segurança)
11. [Build e artefatos](#11-build-e-artefatos)
12. [Deploy](#12-deploy)
13. [Monitoramento e observabilidade](#13-monitoramento-e-observabilidade)
14. [Docker](#14-docker)
15. [Evidências](#15-evidências)

Apêndices: [como executar localmente](#como-executar-localmente),
[configuração do repositório no GitHub](#configuração-do-repositório-no-github) e
[estrutura do repositório](#estrutura-do-repositório).

## 1. Sobre o projeto

A aplicação é o produto usado para demonstrar o processo de CI/CD. O foco da disciplina é o processo, não a
complexidade do sistema. Não há backend: os dados ficam em módulos TypeScript em `src/data/`, e o estado do usuário
(favoritos e reservas) é salvo no `localStorage` do navegador.

Todo o processo roda em serviços gratuitos do GitHub: Actions (pipeline e monitoramento), Pages (hospedagem), Container
Registry (imagem Docker), Releases (versões) e Advanced Security (alertas de segurança).

## 2. Serviço proposto

Site de um bar de vinhos em que o cliente consulta a carta, descobre harmonizações com os petiscos da casa, acompanha a
agenda de eventos e reserva mesa.

**Monetização prevista (não implementada):**

- espaços publicitários marcados como "Publicidade" (`<AdSlot>`), prontos para uma rede de anúncios ou para
  patrocinadores diretos;
- rótulos patrocinados por importadoras, com o selo "Patrocinado" na carta.

## 3. Funcionalidades

| Rota | Funcionalidade |
|---|---|
| `#/` | Início: status "aberto/fechado" em tempo real, vinho da semana (muda a cada 7 dias), próximos eventos e horários |
| `#/carta` | Carta com busca (ignora acentos), filtros por estilo, país, preço e "servido em taça", e ordenação. Os filtros ficam na URL e podem ser compartilhados |
| `#/vinhos/:id` | Detalhe do rótulo: ficha técnica, notas de degustação, harmonizações e vinhos semelhantes |
| `#/harmonizacao` | Recomendação de vinhos por tipo de prato, com pontuação de compatibilidade, justificativas e cardápio de petiscos |
| `#/eventos` | Agenda dos próximos 60 dias (eventos semanais e especiais), com filtro por tipo |
| `#/reservas` | Reserva de mesa com validação (horário de funcionamento, antecedência, tamanho do grupo), código de confirmação e cancelamento |
| `#/favoritos` | Rótulos salvos pelo usuário |

O rodapé de todas as páginas mostra a **versão e o commit** que estão no ar (por exemplo, `Versão 1.0.0 · 3f9c2a1`).

## 4. Tecnologias utilizadas

**Aplicação**

- **React 19** + **TypeScript 7** (modo `strict`)
- **Vite 8** para desenvolvimento e build
- **React Router 7** com `HashRouter`
- **Fontsource**: fontes embutidas no artefato, sem requisições a CDNs externas

**Processo de CI/CD**

| Finalidade | Ferramenta |
|---|---|
| Versionamento e revisão | Git, GitHub (pull requests, rulesets, tags, releases) |
| Pipeline, deploy e monitoramento | GitHub Actions |
| Testes e cobertura | Vitest, Testing Library, happy-dom, V8 coverage |
| Qualidade | TypeScript (`tsc`), oxlint, Prettier |
| Segurança | `npm audit`, Dependency Review, Gitleaks, CodeQL, Grype, Dependabot |
| Hospedagem | GitHub Pages |
| Container | Docker (Buildx), nginx, GitHub Container Registry |

## 5. Arquitetura da aplicação

```
src/
├── data/        # Dados estáticos: vinhos, petiscos, eventos, horários, anúncios
├── lib/         # Regras de negócio em funções puras (filtros, harmonização,
│                # agenda, horários, validação de reservas, formatação)
├── context/     # Estado global de favoritos (React Context + localStorage)
├── hooks/       # useReservations, useNow, useDocumentTitle
├── components/  # Componentes visuais reutilizáveis
├── pages/       # Uma página por rota
├── styles/      # CSS global com tokens de design
└── test/        # Configuração e utilitários compartilhados dos testes
```

**Decisões de arquitetura:**

- **Lógica isolada em `src/lib/`**: as regras de negócio são funções puras que recebem a data atual como parâmetro
  (`now`), o que as torna determinísticas e fáceis de testar.
- **`HashRouter` + `base: './'`**: as rotas ficam após o `#`, então o artefato funciona em qualquer hospedagem estática
  (inclusive em subcaminhos do GitHub Pages) sem precisar de regras de reescrita no servidor.
- **`localStorage` protegido** (`src/lib/storage.ts`): leituras e escritas ficam em `try/catch` e passam por validação,
  para que a aplicação continue funcionando em modo privado ou com dados corrompidos.
- **Versão rastreável**: o build grava a versão do `package.json` e o commit no rodapé e em `version.json`, o que
  permite ao pipeline e ao monitoramento saberem exatamente qual versão está publicada.

## 6. Estratégia de branches e versionamento

### Fluxo: GitHub Flow

O projeto segue o **GitHub Flow**: a `main` está sempre pronta para produção, e toda mudança nasce em uma branch curta,
chega à `main` por pull request e é publicada automaticamente após o merge.

```mermaid
flowchart LR
    A["Branch curta<br/>tipo/descricao"] --> B["Pull request<br/>para a main"]
    B --> C{"Pipeline<br/>verde?"}
    C -- não --> A
    C -- sim --> D["Merge na main"]
    D --> E["Deploy automático<br/>(GitHub Pages)"]
    D -. quando há nova versão .-> F["Tag vX.Y.Z<br/>→ GitHub Release"]
```

1. A partir da `main` atualizada, cria-se uma branch com o nome `<tipo>/<descrição>` (por exemplo,
   `ci/monitoramento`). O tipo é o mesmo dos commits.
2. Os commits seguem o [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/): `feat`, `fix`,
   `test`, `ci`, `build`, `docs`, `chore`, `refactor` e `style`.
3. O pull request para a `main` executa o pipeline completo (exceto a publicação) e usa um
   [template](.github/pull_request_template.md) com o tipo de mudança e um checklist.
4. A `main` é protegida por um ruleset: não aceita push direto nem force push, e o merge só é liberado com todos os
   jobs do pipeline aprovados.
5. O merge é feito com **merge commit**, preservando no histórico os commits de cada etapa e o PR que os trouxe.
6. O push na `main` gerado pelo merge dispara o deploy.

**Por que GitHub Flow, e não Git Flow?** Há uma única versão em produção e ela é publicada continuamente. Branches de
longa duração (`develop`, `release/*`, `hotfix/*`) só atrasariam a integração e aumentariam o risco de conflitos. As
versões são marcadas com tags, sem branches de release.

### Versionamento

- **[Versionamento Semântico](https://semver.org/lang/pt-BR/)** (`MAJOR.MINOR.PATCH`), com a versão no
  `package.json`. A versão aparece no rodapé da aplicação e no `version.json` publicado.
- **Tags `vX.Y.Z`** na `main` marcam as versões. Cada tag dispara o pipeline, que cria a
  [GitHub Release](https://github.com/ViCtOrHenr1que/vinhos_SPA/releases) e publica a imagem Docker com a versão
  (veja a [seção 11](#11-build-e-artefatos)).
- **[CHANGELOG.md](CHANGELOG.md)** no formato Keep a Changelog. A seção da versão vira as notas da release.

Para lançar uma versão:

```bash
# 1. Em uma branch: atualizar o CHANGELOG.md e a versão (sem criar tag ainda)
npm version 1.1.0 --no-git-tag-version
# 2. Abrir o PR, aguardar o pipeline e fazer o merge
# 3. Na main atualizada, criar e enviar a tag
git checkout main && git pull
git tag -a v1.1.0 -m "Versão 1.1.0"
git push origin v1.1.0
```

O pipeline confere se a tag corresponde à versão do `package.json` e falha se forem diferentes.

### Branches deste projeto

A partir da aplicação pronta (commit inicial), o processo foi construído em oito branches, cada uma integrada por pull
request:

| # | Branch | Entrega | Requisito |
|---|---|---|---|
| 1 | `test/testes-automatizados` | Vitest, testes unitários, de dados e de interface, cobertura mínima | 6 |
| 2 | `chore/qualidade-de-codigo` | oxlint, Prettier, padronização de fins de linha e `npm run check` | 6 |
| 3 | `ci/pipeline-ci-cd` | Pipeline de CI (dependências, qualidade, testes, build) e template de PR | 5, 8 |
| 4 | `ci/seguranca` | `npm audit`, Gitleaks, CodeQL com bloqueio, Dependabot, `SECURITY.md` | 7 |
| 5 | `ci/deploy-github-pages` | Versão no rodapé, health check, deploy no Pages e smoke test | 9 |
| 6 | `ci/monitoramento` | Monitoramento agendado e issue automática de indisponibilidade | 10 |
| 7 | `feat/docker` | Dockerfile, nginx, job de imagem com Grype e publicação no GHCR | 11 |
| 8 | `docs/readme-e-release` | README, CHANGELOG, versão 1.0.0 e release automática por tag | 4, 12 |

## 7. Pipeline CI/CD

O pipeline fica em [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) e roda no GitHub Actions.

### Gatilhos

| Evento | O que acontece |
|---|---|
| Pull request para a `main` | Valida tudo: qualidade, testes, segurança, build e imagem Docker. Não publica nada |
| Push na `main` (merge de PR) | Valida tudo, publica o site no GitHub Pages, faz o smoke test e publica a imagem `latest` no GHCR |
| Tag `vX.Y.Z` | Valida tudo, publica a imagem com a versão e cria a GitHub Release |
| Manual (`workflow_dispatch`) | Executa o pipeline sob demanda |

### Etapas

```mermaid
flowchart LR
    ev(["Commit / PR / Tag"]) --> dep["Dependências<br/>npm ci + cache"]
    dep --> qual["Qualidade<br/>tsc · oxlint · Prettier"]
    dep --> test["Testes<br/>Vitest + cobertura"]
    dep --> aud["Segurança · Dependências<br/>npm audit · assinaturas · Dependency Review"]
    ev --> sec["Segurança · Segredos<br/>Gitleaks"]
    ev --> sast["Segurança · SAST<br/>CodeQL"]
    qual & test & aud & sec & sast --> build["Build<br/>artefato dist/"]
    qual & test & aud & sec & sast --> docker["Docker<br/>imagem · container · Grype"]
    build -- push na main --> deploy["Deploy<br/>GitHub Pages"]
    deploy --> smoke["Smoke test<br/>produção"]
    docker -- push --> ghcr[("GHCR")]
    build & docker --> release["GitHub Release<br/>somente tags vX.Y.Z"]
```

| Job | O que faz | Falha quando |
|---|---|---|
| **Dependências** | `npm ci` (instalação exata do `package-lock.json`) e cache do `node_modules` | O lockfile está dessincronizado ou a instalação falha |
| **Qualidade** | Checagem de tipos, lint/análise estática e formatação | Erro de tipo, qualquer apontamento do linter ou arquivo fora do padrão |
| **Testes** | 318 testes com medição de cobertura | Um teste falha ou a cobertura fica abaixo do mínimo |
| **Segurança · Dependências** | `npm audit`, assinaturas e proveniência dos pacotes, Dependency Review (em PRs) | Vulnerabilidade acima do limite ou pacote adulterado |
| **Segurança · Segredos** | Gitleaks em todo o histórico do Git | Uma credencial é encontrada |
| **Segurança · SAST** | CodeQL no código TypeScript/JavaScript e nos workflows | Alerta de severidade alta ou crítica |
| **Build** | `tsc` + `vite build`; publica o artefato | O build falha |
| **Docker (imagem)** | Constrói, executa e testa a imagem, analisa com Grype e publica no GHCR (fora de PRs) | Container não sobe, health check falha ou há vulnerabilidade grave |
| **Deploy (GitHub Pages)** | Publica o artefato do job Build (somente na `main`) | A publicação falha |
| **Smoke test (produção)** | Confere se o site no ar responde e se é a versão deste commit | O site não responde ou a versão no ar é outra |
| **Release (GitHub)** | Cria a release com o artefato, SBOM e checksums (somente em tags) | Tag diferente da versão do `package.json` |

### Como uma falha interrompe o pipeline

Os jobs são ligados por `needs`: **Build** e **Docker** dependem de todos os jobs de qualidade, testes e segurança;
**Deploy** depende do Build; **Smoke test** depende do Deploy. Se qualquer verificação falhar, os jobs seguintes são
pulados: nada é construído nem publicado. Em um PR, o ruleset da `main` impede o merge enquanto houver job vermelho.

Exemplo: um teste quebrado deixa o job **Testes** vermelho, e **Build**, **Docker**, **Deploy** e **Smoke test**
aparecem como _skipped_. Veja como reproduzir na [seção 15](#demonstração-de-falha-no-pipeline).

### Decisões de projeto

- **Mesmas dependências em todos os jobs:** o job Dependências instala uma vez e salva o `node_modules` em cache, com
  chave derivada do `.nvmrc`, do `package.json` e do lockfile. Os demais jobs usam a action composta
  [`preparar-ambiente`](.github/actions/preparar-ambiente/action.yml), que restaura esse cache e falha se ele não
  existir.
- **Paralelismo:** qualidade, testes e os três jobs de segurança rodam ao mesmo tempo.
- **Construir uma vez, publicar o mesmo artefato:** o Deploy e a Release usam o artefato gerado e validado no job Build,
  sem novo build. A imagem Docker publicada é a mesma que foi executada e testada no job.
- **Menor privilégio:** o `GITHUB_TOKEN` só tem leitura por padrão; cada job declara as permissões extras de que precisa
  (veja a [seção 10](#10-segurança)).
- **Actions fixadas por SHA de commit**, com a versão em comentário, e atualizadas pelo Dependabot.
- **Concorrência:** em PRs, um novo push cancela a execução anterior; na `main`, as execuções terminam em ordem para não
  interromper um deploy.
- **Resumos na execução:** cobertura, conteúdo do artefato, relatório do smoke test e imagem publicada aparecem no
  resumo de cada execução; apontamentos do linter e testes falhos viram anotações no código do PR.

## 8. Testes automatizados

Os testes usam **Vitest** com **Testing Library** e **happy-dom** (DOM leve, bem mais rápido que o jsdom). São dois
projetos do Vitest: `app` (aplicação, em ambiente de navegador simulado) e `scripts` (scripts do pipeline, em Node).

| Camada | Arquivos | Testes | O que garante |
|---|---|---:|---|
| Regras de negócio | `src/lib/*.test.ts` | 178 | Filtros e busca da carta, harmonização, agenda, horário de funcionamento, validação de reservas, formatação, `localStorage` |
| Integridade dos dados | `src/data/data.test.ts` | 42 | IDs únicos, petiscos ligados a categorias existentes e com preço, horário de funcionamento dos 7 dias, exceções da agenda no dia certo |
| Interface | `src/App.test.tsx`, `src/pages/*.test.tsx` | 42 | Navegação, menu mobile, acessibilidade (link "pular para o conteúdo"), filtros, favoritos, reservas, página 404 |
| Scripts do pipeline | `scripts/**/*.test.mjs` | 56 | Health check, portão do SAST e gestão da issue de indisponibilidade |
| **Total** | 19 arquivos | **318** | |

**Testes determinísticos:** a data atual é congelada nos testes que dependem dela (`freezeTime` em
`src/test/fixtures.ts`), o fuso é fixado em `America/Sao_Paulo` e o `localStorage` é limpo após cada teste.

**Cobertura mínima obrigatória** (`vitest.config.ts`): se qualquer métrica ficar abaixo do limite, o comando falha e o
pipeline para.

| Métrica | Mínimo | Atual |
|---|---:|---:|
| Linhas | 95% | 99,61% |
| Instruções | 95% | 99,33% |
| Funções | 95% | 98,73% |
| Branches | 90% | 96,86% |

No pipeline, o job Testes publica uma tabela de cobertura no resumo da execução e guarda o relatório HTML como
artefato (`relatorio-cobertura`).

```bash
npm test                # executa os testes
npm run test:watch      # modo observação
npm run test:coverage   # testes + cobertura (relatório em coverage/index.html)
```

## 9. Qualidade de código

| Verificação | Ferramenta | Critério que bloqueia o pipeline |
|---|---|---|
| Tipos | TypeScript `strict` (`tsc`), incluindo os scripts `.mjs` via `checkJs` | Qualquer erro de tipo |
| Lint e análise estática | [oxlint](https://oxc.rs/docs/guide/usage/linter.html) | Qualquer erro **ou aviso** (`--deny-warnings`) |
| Formatação | Prettier | Qualquer arquivo fora do padrão |
| Testes e cobertura | Vitest | Teste falho ou cobertura abaixo do mínimo |

**Por que oxlint, e não ESLint?** O projeto usa o TypeScript 7 (compilador nativo), e o `typescript-eslint` ainda não o
suporta. O oxlint não depende do compilador do TypeScript, executa em milissegundos e traz as regras dos plugins usados
no ecossistema React: `typescript`, `react` (incluindo regras de hooks), `jsx-a11y` (acessibilidade), `import`,
`unicorn` e `vitest`.

A configuração em [`.oxlintrc.json`](.oxlintrc.json) trata como erro a categoria _correctness_ (código certamente
errado) e como aviso as categorias _suspicious_ e _perf_. Como o pipeline usa `--deny-warnings`, avisos também
bloqueiam. As poucas regras desligadas têm a justificativa registrada no próprio arquivo. No pipeline, os apontamentos
aparecem como anotações nas linhas do PR.

Para rodar localmente tudo o que o pipeline verifica (exceto segurança e build):

```bash
npm run check   # typecheck + lint + format:check + test:coverage
```

## 10. Segurança

### Verificações automatizadas

| Risco | Ferramenta | Quando | Bloqueia quando | Por que esta ferramenta |
|---|---|---|---|---|
| Vulnerabilidades em dependências de produção | `npm audit --omit=dev` | Todo push e PR | Severidade alta ou crítica | Nativa do npm, usa a base de alertas do GitHub e não exige conta externa. Dependências de produção chegam ao navegador do usuário, por isso o limite é mais rígido |
| Vulnerabilidades em dependências de desenvolvimento | `npm audit` | Todo push e PR | Severidade crítica | Ferramentas de build e teste não vão para produção, mas rodam no pipeline |
| Pacote adulterado | `npm audit signatures` | Todo push e PR | Assinatura ou atestação inválida | Confere as assinaturas do registro npm e a proveniência dos pacotes (cadeia de suprimentos) |
| Dependência vulnerável introduzida por um PR | Dependency Review | Pull requests | Severidade alta ou crítica | Mostra no PR apenas o que a mudança adiciona ou atualiza |
| Credenciais no código | Gitleaks | Todo push e PR | Qualquer segredo encontrado | Analisa todo o histórico do Git, não só a versão atual: um segredo apagado em um commit posterior continua exposto |
| Falhas de segurança no código (SAST) | CodeQL (`security-extended`) | Todo push e PR | Alerta de severidade ≥ 7,0 (alta ou crítica) | Ferramenta do próprio GitHub, gratuita para repositórios públicos; analisa o TypeScript **e os workflows** (injeção de comandos, permissões excessivas) |
| Vulnerabilidades nos pacotes da imagem Docker | Grype | Todo push e PR | Severidade alta ou crítica com correção disponível | Gratuito, roda localmente no runner e cobre os pacotes do sistema (Alpine, nginx) |
| Dependências desatualizadas | Dependabot | Semanal | — | Abre PRs para npm, GitHub Actions e imagens base do Docker; cada PR passa pelo pipeline completo |

**Portão do SAST:** o CodeQL envia os alertas para a aba _Security → Code scanning_, mas não reprova a execução sozinho.
O script [`scripts/ci/sarif-gate.mjs`](scripts/ci/sarif-gate.mjs) lê os resultados (formato SARIF) e falha o job se
houver alerta com severidade de segurança ≥ 7,0, listando os achados no resumo da execução.

Além do pipeline, o repositório usa os recursos gratuitos do GitHub para repositórios públicos: alertas e correções
automáticas do Dependabot, _secret scanning_ com _push protection_ (bloqueia o push de um token reconhecido) e reporte
privado de vulnerabilidades (veja a [configuração](#configuração-do-repositório-no-github)).

### Segredos e variáveis

- **Nenhuma credencial no código.** A aplicação não tem backend nem chaves de API, e o pipeline não usa nenhum segredo
  criado manualmente.
- **Somente o `GITHUB_TOKEN` automático**, gerado pelo GitHub a cada execução e expirado ao final dela, com o menor
  privilégio possível:

| Job | Permissões além de `contents: read` | Para quê |
|---|---|---|
| Segurança · SAST | `security-events: write` | Enviar os resultados do CodeQL |
| Docker (imagem) | `packages: write` | Publicar a imagem no GHCR |
| Deploy | `pages: write`, `id-token: write` | Publicar no Pages, autenticando via OIDC (sem chave de deploy) |
| Release | `contents: write`, `id-token: write`, `attestations: write` | Criar a release e assinar a atestação de proveniência |
| Monitoramento | `issues: write` | Abrir e fechar a issue de indisponibilidade |

- **Variáveis não sensíveis** ficam em _Settings → Secrets and variables → Actions → Variables_. A única prevista é a
  opcional `APP_URL` (URL monitorada). Se um segredo fosse necessário (por exemplo, um token de notificação), ele iria
  em _Secrets_ e seria lido como `${{ secrets.NOME }}`, nunca escrito no código.
- **Proteções nos workflows:** `persist-credentials: false` no checkout (o token não fica gravado no disco do runner);
  dados externos chegam aos scripts por variáveis de ambiente, e não por interpolação direta de `${{ }}` no shell,
  evitando injeção de comandos; actions fixadas por SHA de commit.

**Na aplicação e no container:** os dados do usuário ficam só no navegador; a imagem Docker roda o nginx sem root e
envia cabeçalhos de segurança como `Content-Security-Policy` e `X-Frame-Options`.

A política de segurança e o canal de reporte estão no [SECURITY.md](SECURITY.md).

## 11. Build e artefatos

### Como o build é gerado

O job **Build** só roda depois que qualidade, testes e segurança passam. Ele executa `npm run build`, que:

1. roda a checagem de tipos (`tsc`);
2. executa o `vite build`, que empacota a aplicação (Rolldown), minifica JavaScript e CSS e adiciona um hash ao nome de
   cada arquivo (`index-D5Dwm3HW.js`), o que permite cache longo no navegador;
3. gera o `version.json` com a versão do `package.json` e o commit do pipeline (variável `GITHUB_SHA`), por meio de um
   plugin em [`vite.config.ts`](vite.config.ts).

### O que o artefato contém

O artefato é a pasta `dist/`, com cerca de 760 kB em 18 arquivos:

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Página única da SPA |
| `assets/index-[hash].js` | Toda a aplicação (React, rotas, dados e regras), cerca de 327 kB (103 kB com gzip) |
| `assets/index-[hash].css` | Estilos, cerca de 30 kB |
| `assets/*.woff2`, `assets/*.woff` | Fontes Inter e Cormorant Garamond, embutidas (sem CDN externa) |
| `favicon.svg` | Ícone do site |
| `version.json` | Versão, commit e data/hora do build |

Exemplo de `version.json`:

```json
{
  "name": "taca-e-terroir",
  "version": "1.0.0",
  "commit": "3f9c2a1e8b7d6c5f4a3b2c1d0e9f8a7b6c5d4e3f",
  "builtAt": "2026-12-08T15:00:24.317Z"
}
```

### Artefatos gerados pelo pipeline

| Artefato | Job | Quando | Retenção | Uso |
|---|---|---|---|---|
| `taca-e-terroir-<commit>` | Build | Sempre | 30 dias | Download para inspeção; base da GitHub Release |
| `github-pages` | Build | Push na `main` | 30 dias | Publicado pelo job Deploy, sem novo build |
| `relatorio-cobertura` | Testes | Sempre | 14 dias | Relatório HTML de cobertura |
| Imagem `ghcr.io/victorhenr1que/vinhos_spa` | Docker | Push na `main` e tags | Permanente | Executar a aplicação em qualquer máquina com Docker |
| Arquivos da GitHub Release | Release | Tags `vX.Y.Z` | Permanente | Versão empacotada para download |

Os artefatos ficam na página de cada execução, na aba Actions, e o resumo da execução lista os arquivos do build e o
`version.json`.

**GitHub Release:** ao criar uma tag, o job Release anexa à release:

- `taca-e-terroir-vX.Y.Z.zip`: o mesmo `dist/` do job Build, pronto para qualquer hospedagem estática;
- `sbom.cdx.json`: SBOM no formato CycloneDX, com todas as dependências (as de desenvolvimento marcadas como
  `optional`);
- `SHA256SUMS.txt`: checksums para conferir a integridade dos arquivos;
- uma **atestação de proveniência** que prova que o `.zip` foi gerado por este workflow, a partir do commit da tag.
  Para conferir: `gh attestation verify taca-e-terroir-v1.0.0.zip --repo ViCtOrHenr1que/vinhos_SPA`.

## 12. Deploy

A aplicação é publicada no **GitHub Pages**: <https://victorhenr1que.github.io/vinhos_SPA/>

```mermaid
flowchart LR
    A["Código"] --> B["Testes"] --> C["Qualidade"] --> D["Segurança"] --> E["Build"] --> F["Deploy"] --> G["Aplicação"]
    G --> H["Smoke test"]
```

O deploy é **totalmente automatizado**:

1. O merge de um PR gera um push na `main`, que dispara o pipeline.
2. Se todas as verificações passarem, o job Build empacota o `dist/` no formato do Pages.
3. O job **Deploy** publica esse artefato com a action oficial `deploy-pages`, no environment `github-pages`. O
   histórico de publicações fica em _Deployments_ na página do repositório.
4. O job **Smoke test** acessa o site publicado e confere se o `version.json` no ar traz o commit que acabou de ser
   construído. Ele faz até 6 tentativas, com 15 s de intervalo, para cobrir a propagação na CDN do GitHub. Assim, o
   pipeline só fica verde se a versão nova estiver de fato no ar.

Pull requests nunca publicam: o deploy só acontece a partir da `main`.

**Por que funciona no Pages sem configuração extra:** o site fica em um subcaminho (`/vinhos_SPA/`), e o Pages não
reescreve rotas. Com `base: './'`, os arquivos são referenciados por caminhos relativos e, com o `HashRouter`, as rotas
ficam após o `#`, sem gerar requisições ao servidor.

**Rollback:** o artefato do Pages de cada execução fica guardado por 30 dias. Para voltar a uma versão anterior, basta
reexecutar o job Deploy daquela execução (_Re-run jobs_). A alternativa definitiva é um `git revert` por PR, que passa
pelo pipeline como qualquer outra mudança.

## 13. Monitoramento e observabilidade

O workflow [`monitoramento.yml`](.github/workflows/monitoramento.yml) verifica periodicamente se a versão publicada
continua disponível.

```mermaid
flowchart LR
    A["GitHub Actions<br/>agendado"] --> B["Aplicação<br/>publicada"] --> C["Health check"]
    C -- disponível --> D["Execução verde<br/>fecha a issue, se houver"]
    C -- indisponível --> E["Execução vermelha<br/>abre ou atualiza a issue"]
```

**Quando roda:** a cada 30 minutos (minutos 7 e 37 de cada hora, em UTC) e sob demanda, pela aba Actions. O pipeline
CI/CD verifica uma versão nova no momento do deploy; o monitoramento verifica, continuamente, a versão que já está no ar.

### O que é verificado

O script [`scripts/health-check.mjs`](scripts/health-check.mjs) executa cinco verificações:

| Verificação | Considera disponível quando |
|---|---|
| Página inicial | A URL responde com HTTP 200 e conteúdo HTML dentro do tempo limite (15 s) |
| Conteúdo esperado | O HTML contém o `<div id="root">` e o título "Taça & Terroir". Uma página de erro com status 200 não passa |
| Script principal | O JavaScript referenciado pelo HTML responde com HTTP 200, tipo JavaScript e conteúdo não vazio |
| Folha de estilos | O CSS referenciado pelo HTML responde com HTTP 200, tipo CSS e conteúdo não vazio |
| Versão publicada | O `version.json` responde com a versão e o commit no ar (no smoke test, o commit precisa ser o do pipeline) |

### Como a disponibilidade é decidida

- **Disponível:** todas as verificações passam. A execução fica verde.
- **Indisponível:** alguma verificação falha em **3 tentativas seguidas, com 20 s de intervalo**. As tentativas evitam
  alarmes falsos por instabilidades momentâneas de rede. O script termina com erro, a execução fica vermelha e a falha
  é classificada no relatório (tempo esgotado, DNS, conexão recusada, erro de TLS, status HTTP ou conteúdo ausente).

### Onde os resultados ficam registrados

- **Histórico do GitHub Actions:** cada verificação é uma execução do workflow Monitoramento, verde ou vermelha, e o
  badge no topo deste README mostra a situação mais recente.
- **Resumo da execução:** uma tabela com cada verificação, o resultado, o tempo de resposta e a versão/commit no ar.
- **Issue automática:** na primeira falha, o workflow abre uma issue com o rótulo `indisponibilidade`, o relatório e o
  link da execução. Falhas seguintes viram comentários na mesma issue, e, quando a aplicação volta, o workflow comenta e
  fecha a issue. O histórico de issues funciona como registro de incidentes.
- **Notificação:** a nova issue gera notificação do GitHub (e-mail e aplicativo) para quem acompanha o repositório, e
  a falha de um workflow agendado é notificada a quem fez a última alteração no agendamento.

### Como demonstrar

1. _Actions → Monitoramento → Run workflow_ com o campo URL vazio: verifica a produção e a execução fica verde.
2. Para simular uma falha, execute de novo informando uma URL inexistente, como
   `https://victorhenr1que.github.io/vinhos_SPA/nao-existe/`: as três tentativas falham, a execução fica vermelha e a
   issue de indisponibilidade é aberta.
3. Execute mais uma vez com a URL vazia: a produção responde, a issue recebe um comentário e é fechada.

O mesmo script pode ser executado localmente:

```bash
node scripts/health-check.mjs https://victorhenr1que.github.io/vinhos_SPA/
```

**Limitações conhecidas:** o GitHub pode atrasar execuções agendadas em horários de muita demanda, e desativa workflows
agendados após 60 dias sem atividade no repositório (basta reativá-los na aba Actions). A verificação parte da rede do
GitHub, o que não substitui um monitoramento a partir de várias regiões.

## 14. Docker

A aplicação também é distribuída como imagem Docker, publicada no GitHub Container Registry. O site de produção
continua no GitHub Pages; a imagem permite executar a mesma versão em qualquer máquina ou serviço com Docker.

### Imagem

O [`Dockerfile`](Dockerfile) tem dois estágios:

1. **build** (`node:22-alpine`): instala as dependências com `npm ci` e executa `npm run build`, gravando o commit
   recebido em `APP_COMMIT` no `version.json`;
2. **execução** (`nginx:1.30-alpine-slim`, imagem oficial do nginx): recebe apenas o `dist/` e a configuração do
   nginx. Não há Node, código-fonte nem `node_modules` na imagem final.

Decisões de segurança e operação:

- imagens base **fixadas por digest** e atualizadas pelo Dependabot;
- variante **slim** do nginx, sem módulos extras (XML, imagens, JavaScript) nem as bibliotecas que eles trazem: são
  cerca de 20 pacotes, contra 70 na variante completa, e portanto menos vulnerabilidades possíveis;
- **`apk upgrade`** no build, que aplica as correções de segurança do Alpine publicadas depois da imagem base;
- nginx executado **sem root** (usuário `nginx`, uid 101), na porta 8080, com a configuração principal ajustada em
  [`docker/nginx-sem-root.conf`](docker/nginx-sem-root.conf) (PID e arquivos temporários em `/tmp`);
- [`docker/nginx.conf`](docker/nginx.conf) com cabeçalhos de segurança (CSP, `X-Frame-Options`,
  `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), versão do nginx oculta, gzip, cache longo só para
  arquivos com hash e 404 para arquivos inexistentes;
- **`HEALTHCHECK`** consultando `/healthz`, para o Docker saber se o container está saudável;
- [`.dockerignore`](.dockerignore) para não enviar `node_modules`, `.git` e arquivos de ambiente ao build.

### No pipeline

O job **Docker (imagem)** roda em paralelo ao Build, depois das verificações de qualidade, testes e segurança:

1. **Build** da imagem com Docker Buildx, com cache de camadas no GitHub Actions;
2. **Execução** do container e espera até o `HEALTHCHECK` marcá-lo como saudável;
3. **Teste** com o mesmo health check da produção, conferindo também o commit no `version.json`;
4. **Conferência do nginx:** cabeçalhos de segurança, cache e resposta 404;
5. **Análise de vulnerabilidades** com Grype;
6. **Publicação** no GHCR, apenas em push na `main` ou em tags, e somente se tudo acima passar. É publicada exatamente
   a imagem testada.

| Evento | Tags publicadas |
|---|---|
| Push na `main` | `latest`, `sha-<commit>` |
| Tag `v1.0.0` | `1.0.0`, `sha-<commit>` |
| Pull request | Nenhuma: a imagem é construída e testada, mas não publicada |

A autenticação no registry usa o `GITHUB_TOKEN` da execução: não há senha nem token pessoal.

### Como executar

Imagem publicada:

```bash
docker run --rm -p 8080:8080 ghcr.io/victorhenr1que/vinhos_spa:latest
# Acesse http://localhost:8080
```

Build local:

```bash
npm run docker:build   # docker build -t taca-e-terroir .
npm run docker:run     # docker run --rm -p 8080:8080 taca-e-terroir
```

## 15. Evidências

O histórico do repositório e as execuções do GitHub Actions registram cada etapa do processo:

| Requisito | Evidência | Onde |
|---|---|---|
| 4. Versionamento | Branches, PRs com o pipeline e merge commits; tags | [Pull requests](https://github.com/ViCtOrHenr1que/vinhos_SPA/pulls?q=is%3Apr), [histórico](https://github.com/ViCtOrHenr1que/vinhos_SPA/commits/main), [tags](https://github.com/ViCtOrHenr1que/vinhos_SPA/tags) |
| 5. Pipeline | Execuções do workflow CI/CD com todos os jobs | [Actions → CI/CD](https://github.com/ViCtOrHenr1que/vinhos_SPA/actions/workflows/ci-cd.yml) |
| 6. Testes e qualidade | Jobs Qualidade e Testes, resumo de cobertura, artefato `relatorio-cobertura` | Página de cada execução do CI/CD |
| 7. Segurança | Jobs de segurança, alertas do CodeQL, PRs do Dependabot | [Code scanning](https://github.com/ViCtOrHenr1que/vinhos_SPA/security/code-scanning), [Dependabot](https://github.com/ViCtOrHenr1que/vinhos_SPA/security/dependabot) |
| 8. Build e artefatos | Artefatos da execução e resumo do job Build | Página de cada execução do CI/CD |
| 9. Deploy | Environment `github-pages` e smoke test | [Deployments](https://github.com/ViCtOrHenr1que/vinhos_SPA/deployments), [aplicação](https://victorhenr1que.github.io/vinhos_SPA/) |
| 10. Monitoramento | Execuções agendadas e issues de indisponibilidade | [Actions → Monitoramento](https://github.com/ViCtOrHenr1que/vinhos_SPA/actions/workflows/monitoramento.yml), [issues](https://github.com/ViCtOrHenr1que/vinhos_SPA/issues?q=label%3Aindisponibilidade) |
| 11. Docker | Job Docker (imagem) e pacote no GHCR | [Pacotes](https://github.com/ViCtOrHenr1que?tab=packages&repo_name=vinhos_SPA) |
| 12. Documentação | Este README, [CHANGELOG](CHANGELOG.md) e [SECURITY](SECURITY.md) | Repositório |
| Versões | GitHub Release com artefato, SBOM e atestação | [Releases](https://github.com/ViCtOrHenr1que/vinhos_SPA/releases) |

### Demonstração de falha no pipeline

Para mostrar que uma falha relevante interrompe o pipeline:

1. Crie uma branch (`git checkout -b test/demonstra-falha`) e altere uma expectativa de teste, por exemplo em
   `src/lib/format.test.ts`.
2. Envie a branch e abra um PR para a `main`.
3. O job **Testes** fica vermelho, com a falha anotada no arquivo; **Build**, **Docker**, **Deploy** e **Smoke test**
   aparecem como _skipped_, e o botão de merge fica bloqueado.
4. Feche o PR sem merge e apague a branch.

O mesmo vale para um erro de lint (por exemplo, uma variável não usada) ou para um arquivo fora da formatação.

## Como executar localmente

Requisitos: Node.js 22.12+ (a versão usada no pipeline está no `.nvmrc`).

| Comando | O que faz |
|---|---|
| `npm ci` | Instala exatamente as versões do `package-lock.json` |
| `npm run dev` | Servidor de desenvolvimento em <http://localhost:5173> |
| `npm run check` | Tipos, lint, formatação e testes com cobertura (o mesmo critério do pipeline) |
| `npm test` | Apenas os testes |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm run format` | Corrige a formatação |
| `npm run docker:build` / `docker:run` | Constrói e executa a imagem Docker |

## Configuração do repositório no GitHub

Ajustes feitos uma vez, nas configurações do repositório (_Settings_):

| Onde | Configuração | Por quê |
|---|---|---|
| _Pages → Build and deployment_ | _Source_: **GitHub Actions** | Permite o deploy pelo pipeline |
| _Rules → Rulesets_ | Ruleset para a `main`: exigir pull request (sem aprovações obrigatórias, por ser um projeto individual), exigir os status checks do pipeline (Dependências, Qualidade, Testes, Segurança · Dependências, Segurança · Segredos, os dois jobs de Segurança · SAST, Build e Docker), bloquear force push e exclusão | Nada chega à `main` sem PR e pipeline verde |
| _Advanced Security_ | Ativar _Dependabot alerts_, _Dependabot security updates_, _Secret Protection_ com _push protection_ e _Private vulnerability reporting_ | Alertas e correções automáticas, bloqueio de tokens no push e canal privado de reporte |
| _Advanced Security → Code scanning_ | Manter o CodeQL _default setup_ **desativado** | O CodeQL roda pelo próprio pipeline (_advanced setup_); os dois modos não podem coexistir |
| _Packages_ (página do pacote) | _Change visibility_ → **Public**, se o pacote for criado como privado | Permite `docker pull` sem login |
| _Secrets and variables → Actions → Variables_ | `APP_URL` (opcional) | Muda a URL monitorada sem alterar o workflow |

## Estrutura do repositório

```
.github/
├── workflows/
│   ├── ci-cd.yml             # Pipeline: qualidade, testes, segurança, build, deploy, Docker e release
│   └── monitoramento.yml     # Health check agendado da produção
├── actions/preparar-ambiente/ # Action composta: Node + node_modules do cache
├── dependabot.yml            # Atualizações semanais (npm, actions, imagens Docker)
└── pull_request_template.md
docker/
├── nginx.conf                # Site servido pela imagem Docker (cabeçalhos, cache, rotas)
└── nginx-sem-root.conf       # Configuração principal do nginx para rodar sem root
scripts/
├── health-check.mjs          # Verificação da aplicação publicada (smoke test e monitoramento)
└── ci/
    ├── sarif-gate.mjs        # Portão do SAST: falha com alertas graves do CodeQL
    └── incident-issue.mjs    # Abre, comenta e fecha a issue de indisponibilidade
src/                          # Aplicação (seção 5)
Dockerfile, .dockerignore     # Imagem Docker (seção 14)
CHANGELOG.md, SECURITY.md     # Histórico de versões e política de segurança
```
