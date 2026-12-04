# BANESC — Banco Escolar Digital

Aplicação educacional fictícia do **IFPI Campus Piripiri** voltada para educação financeira, gamificação coletiva, protagonismo estudantil e governança escolar baseada em dados agregados.

> **Aviso de demonstração:** a moeda **CDU** é exclusivamente simbólica/pedagógica, não representa reais, não pode ser comprada nem convertida em dinheiro. Os dados persistidos no navegador (`localStorage`, chave `banesc-demo-v4`) são fictícios e voltados para demonstração local.

## Funcionalidades implementadas

### Área do Estudante (`#/aluno/*`)
- **Início & Carteira (`inicio`, `carteira`):** consulta de saldo disponível e reservado (com opção de ocultar valores), extrato auditável, criação/resgate de metas (**BANESC Reserva**), confirmação de presença em eventos e conclusão de missões pedagógicas.
- **Loja (`loja`):** catálogo de produtos e serviços escolares com verificação de saldo/estoque e fluxo de aprovação para itens restritos (reserva automática até decisão da equipe).
- **Turmas (`turmas`):** desafios coletivos por turma, Escada de Conquistas e registro de sessões de tutoria entre pares (enviadas para validação docente).
- **Iniciativas (`iniciativas`):** proposição de projetos estudantis, adesão de participantes, feedback qualitativo anônimo, **Extrato de Retorno Social** e selos de competência transversal (privados por padrão).
- **Ranking (`ranking`):** classificação Top 10 por **XP** (com filtros Geral, Cursos, Turmas e Minha Sala) mediante *opt-in*. Saldo, patrimônio e notas nunca são expostos.
- **Configurações (`configuracoes`):** controle de privacidade (*opt-in* no ranking, apelido público, foto pública, exibição pública de selos), URL de foto validada (`https:`) e reset da demonstração.

### Área do Servidor (`#/servidor/*`)
- **Painel (`painel`):** indicadores e atalhos filtrados dinamicamente pelo perfil RBAC autenticado.
- **Turmas (`turmas`):** acompanhamento dos desafios coletivos e validação/recusa de sessões de tutoria entre pares.
- **Estudantes (`estudantes`):** visão de engajamento e carteira dos estudantes (restrita à equipe docente e Direção de Ensino).
- **Emissões (`emissoes`):** emissão direta de CDU (com validação Zod entre 1 e 10.000 CDU inteiros e idempotência por `eventId`) e **Bonificação por Impacto Coletivo** com teto mensal e aprovação da Direção de Ensino quando necessário.
- **Iniciativas (`iniciativas`):** aprovação/conclusão de projetos estudantis e liberação por marcos do Fundo de Patrocínio (exclusivo da Direção de Ensino).
- **Missões (`missoes`) e Pedidos (`pedidos`):** acompanhamento de missões concluídas e fila de aprovação/recusa de pedidos reservados na loja.
- **Acolhimento (`acolhimento`):** painel sigiloso de diagnóstico precoce exclusivo para **Orientação Educacional / Psicologia**, com calibração de pesos/limiar e registro de auditoria a cada acesso.
- **Governança (`governanca`):** painel agregado intercampi (Direção de Ensino e Reitoria) com garantia de anonimato ($N \ge 5$ estudantes por grupo, sem dados nominais) e registro de aportes de excelência e ações de diagnóstico prioritário (Reitoria).
- **Auditoria (`auditoria`):** trilha imutável de ações financeiras, administrativas, tentativas bloqueadas por RBAC e acessos a dados sigilosos.

## Modelo de dados atual

| Entidade | Campos principais | Regra principal |
| --- | --- | --- |
| Estudante | `id`, `enrollment`, `name`, `nickname`, `classroom`, `course`, `available`, `reserved`, `xp`, `transactions`, preferências de privacidade | Fonte única de verdade para saldo e extrato; identidades fictícias. |
| Transação | `id`, `title`, `type`, `amount`, `date`, `eventRef`, `staffId` | Valor positivo; saldo disponível nunca fica negativo. |
| Catálogo | `id`, `name`, `category`, `price`, `stock`, `requiresApproval` | Preço positivo; itens com aprovação reservam o valor até decisão. |
| Pedido | `id`, `accountId`, `itemId`, `amount`, `status`, `createdAt`, `decidedBy` | Aprovação converte reserva em débito; recusa devolve ao disponível. |
| Reserva | `id`, `accountId`, `goal`, `amount`, `status`, `createdAt` | Valor reservado não aparece como disponível até resgate. |
| Emissão | `id`, `studentId`, `amount`, `reason`, `eventId`, `staffId`, `date` | Inteiro entre `1` e `10.000` CDU; `eventId` único (idempotência). |
| Missão / Evento | `id`, `title`, `reward`/`bonus`, registros de conclusão/presença | Uma conclusão ou confirmação por estudante. |
| Desafio de Turma & Tutoria | `classroom`, metas, `ladderLevels`, `tutoringSessions` | Tutoria só conta XP/progresso após validação docente. |
| Iniciativa & Patrocínio | `id`, `title`, `leaderId`, `milestones`, `participants`, `feedbacks` | Aportes liberados por marcos apenas pela Direção de Ensino. |
| Alerta de Acolhimento | `id`, `studentId`, `score`, `signals`, `status`, `notes` | Acesso exclusivo de Orientação Educacional / Psicologia, auditado. |
| Governança Intercampi | `campuses`, `grants`, `supportActions` | Somente métricas agregadas anônimas (mínimo de 5 estudantes). |
| Auditoria | `id`, `date`, `actor`, `actorId`, `action`, `targetId`, `detail` | Registro imutável de ações financeiras, administrativas e sigilosas. |
| **Contestação** *(planejado)* | *Não implementado no código atual* | *Previsto para versão futura com backend: correções via transação compensatória auditável, sem apagar histórico.* |

> **Nota sobre produção:** em ambiente real com backend, todas as regras de RBAC, validação e auditoria devem ser aplicadas também no servidor (ex.: autenticação institucional + Row Level Security). O armazenamento local atual é apenas para demonstração.

## Credenciais da demonstração

- **Estudantes (matrícula):** `20260001` a `20260015` (ex.: `20260001` — Ana Luiza)
- **Servidores (SIAPE):**
  - `900001` — Professora
  - `900002` — Direção de Ensino
  - `900003` — Cantina
  - `900004` — Orientação Educacional / Psicologia
  - `900005` — Reitoria

## Arquitetura do projeto

```text
src/
├── components/       # Componentes reutilizáveis (Sidebar, ConfirmDialog, ErrorBoundary, PhotoAvatar, etc.)
├── data/             # Dados iniciais da demonstração divididos por domínio (core, initiatives, governance)
├── features/         # Telas e subcomponentes organizados por feature (wallet, store, orders, ranking, initiatives, counseling, governance, audit, etc.)
├── hooks/            # Hooks de estado persistente, seletores e handlers das áreas
├── pages/            # Shells de página (LoginPage, StudentArea, TeacherArea)
├── store/            # Store Zustand composta por slices (session, audit, wallet, catalog, initiatives, governance, diagnostics)
├── styles/           # CSS modular (tokens, base e folhas por feature) + CSS Modules (*.module.css)
├── test/             # Testes automatizados com Vitest e Testing Library
└── utils/            # Formatação, RBAC (permissions.js), validação Zod (validation.js) e motor diagnóstico
```

## Comandos

1. Instale **Node.js LTS** (recomendado v20+).
2. Na pasta do projeto, instale as dependências:
   ```bash
   npm install
   ```
3. Ambiente de desenvolvimento:
   ```bash
   npm run dev
   ```
4. Testes automatizados (Vitest + Testing Library):
   ```bash
   npm test
   ```
5. Lint e formatação (ESLint + Prettier):
   ```bash
   npm run lint
   npm run format
   ```
6. Build de produção:
   ```bash
   npm run build
   ```
