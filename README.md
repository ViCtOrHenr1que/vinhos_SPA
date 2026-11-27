# Taça & Terroir

SPA de um bar de vinhos fictício, desenvolvida como projeto final da disciplina de Integração Contínua.

> **Status:** etapa 1 (aplicação) concluída. As seções de branches, pipeline CI/CD, testes, qualidade, segurança, build, deploy e monitoramento serão adicionadas nas próximas etapas.

## 1. Sobre o projeto

A aplicação é o produto usado para demonstrar o processo de CI/CD. O foco da disciplina é o processo, não a complexidade do sistema. Não há backend: os dados ficam em módulos TypeScript em `src/data/`, e o estado do usuário (favoritos e reservas) é salvo no `localStorage` do navegador.

## 2. Serviço proposto

Site de um bar de vinhos em que o cliente consulta a carta, descobre harmonizações com os petiscos da casa, acompanha a agenda de eventos e reserva mesa.

**Monetização prevista (não implementada):**

- espaços publicitários marcados como "Publicidade" (`<AdSlot>`), prontos para uma rede de anúncios ou para patrocinadores diretos;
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

## 4. Tecnologias utilizadas

- **React 19** + **TypeScript** (modo `strict`)
- **Vite 8** para desenvolvimento e build
- **React Router 7** com `HashRouter`
- **Fontsource**: fontes embutidas no artefato, sem requisições a CDNs externas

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
└── styles/      # CSS global com tokens de design
```

**Decisões de arquitetura:**

- **Lógica isolada em `src/lib/`**: as regras de negócio são funções puras que recebem a data atual como parâmetro (`now`), o que as torna determinísticas e fáceis de testar.
- **`HashRouter` + `base: './'`**: as rotas ficam após o `#`, então o artefato funciona em qualquer hospedagem estática (inclusive em subcaminhos do GitHub Pages) sem precisar de regras de reescrita no servidor.
- **`localStorage` protegido** (`src/lib/storage.ts`): leituras e escritas ficam em `try/catch` e passam por validação, para que a aplicação continue funcionando em modo privado ou com dados corrompidos.

## Como executar

Requisitos: Node.js 20.19+ ou 22.12+.

```bash
npm install       # instala as dependências
npm run dev       # servidor de desenvolvimento em http://localhost:5173
npm run build     # verificação de tipos + build de produção em dist/
npm run preview   # serve o build de produção localmente
```
