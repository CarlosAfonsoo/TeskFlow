# Histórico de decisões — TaskFlow WEB-001

> **TaskFlow WEB-001 · ELTRIVIAN · Versão documental 1.6 · 15/12/2026**  
> **Status:** especificação para implementação; funcionalidades não devem ser consideradas prontas apenas por estarem documentadas.

## v1.6 — 15/12/2026
**Revisão integral e consolidação**, substituindo trechos contraditórios de versões anteriores.
- Conta-base **`admin` / `admin` permanente**, **sem privilégios administrativos**.
- Botão **Entrar como visitante** como acesso principal, sem cadastro obrigatório.
- `DemoWorkspace` isolado **por visita**, evitando vazamento entre usuários da conta compartilhada.
- Participantes **fictícios internos ao workspace** para demonstrar atribuição e notificações.
- Logout ou 10 min de inatividade humana: revogação e exclusão de dados temporários da visita; conta-base preservada.
- Cadastro de teste tratado como temporário; política de eliminação e proteção da conta demo formalizadas.
- Contrato proposto `POST /api/v1/auth/demo` e módulo de participantes locais.
- Documentação revisada: README, REQUIREMENTS, ARCHITECTURE, DATABASE, SECURITY, API, DEPLOYMENT e TESTING.

## v1.5 — Demonstração efêmera
Dados de visitas passam a ser temporários, com limpeza em logout/inatividade.

## v1.4 — Sessões
Expiração por 10 minutos de inatividade no backend e job de limpeza.

## v1.3 — ORM e documentação
Prisma ORM + SQLite no Node; JPA/Hibernate + MariaDB no Java. Pacote documental ampliado.

## v1.2 — Analytics
Chart.js, indicadores e gráficos de produtividade.

## v1.1 — Arquitetura
Express + JavaScript, frontend sem framework, APIs e organização modular.

## Decisões a validar na implementação
Versão exata do Prisma e do Node, fluxo detalhado de cadastro de teste, definição da atividade humana confiável, hospedagem e política de retenção de backups/logs.
