# Estratégia de testes — TaskFlow WEB-001

> **TaskFlow WEB-001 · ELTRIVIAN · Versão documental 1.6 · 15/12/2026**  
> **Status:** especificação para implementação; funcionalidades não devem ser consideradas prontas apenas por estarem documentadas.

## 1. Objetivo
Demonstrar segurança, consistência e qualidade do produto público efêmero. Aplicar cenários equivalentes nas implementações Node/Prisma/SQLite e Java/JPA/MariaDB.

## 2. Tipos de teste
- Unitários: regras de tarefas, métricas, expiração e limpeza.
- Integração: API + ORM + banco de teste isolado, migrações e transações.
- E2E: login demo, dashboard, CRUD, atribuição, sino, modal e toast.
- Segurança: isolamento entre visitantes, IDOR, CSRF, XSS, brute force, sessão e conta-base.
- Operação: job de limpeza, concorrência, reinício do serviço e falhas transitórias.

## 3. Casos de aceite
| ID | Cenário | Resultado esperado |
|---|---|---|
| T01 | Entrar como visitante | Sessão e workspace únicos, sem dados pessoais |
| T02 | Dois visitantes com `admin` | Workspaces separados; tarefas A invisíveis para B |
| T03 | `admin` tenta alterar senha | `403`, senha base preservada |
| T04 | Criar e concluir tarefa | `completedAt` definido; cards e gráficos atualizados |
| T05 | Reabrir tarefa | `completedAt=null`, indicadores atualizados |
| T06 | Atribuir participante do mesmo workspace | Notificação criada para destinatário local |
| T07 | Atribuir participante de outro workspace | Operação rejeitada sem vazamento |
| T08 | Ler notificação de outro workspace | `404` ou acesso negado |
| T09 | Cancelar modal de exclusão | Nenhuma requisição DELETE |
| T10 | Confirmar exclusão | DELETE autorizado, toast após sucesso |
| T11 | Erro no DELETE | Tarefa permanece, toast de erro |
| T12 | Inatividade de 599 s | Sessão ainda válida, salvo outras restrições |
| T13 | Inatividade de 600 s | `401`, sessão inválida |
| T14 | Polling durante inatividade | Não prolonga sessão |
| T15 | Logout A | Dados de A apagados; dados de B preservados |
| T16 | Expiração sem novas requisições | Job remove workspace expirado |
| T17 | Limpeza executada duas vezes | Idempotente, sem erro ou dano cruzado |
| T18 | Falha/concorrência durante limpeza | Workspace não reativado; job recuperável |
| T19 | Cadastro temporário | Conta teste removida ao fim da experiência |
| T20 | Filtro 7/30/90 dias | Séries corretas, cards gerais inalterados |
| T21 | Banco recém-criado | Migrações e seed aplicados corretamente |
| T22 | Interface mobile | Sem rolagem horizontal, modais acessíveis |
| T23 | Cookies/CSRF | Proteções ativas e sessão inacessível por JS |
| T24 | Contrato Node vs Java | Mesmos códigos e formatos para cenários equivalentes |

## 4. Ferramentas sugeridas
Node: `node:test` ou Vitest, Supertest, banco SQLite temporário e relógio controlado. Java: JUnit, Spring Test, banco MariaDB de teste. Frontend: Playwright para fluxos completos, quando incluído.

## 5. CI e critérios de publicação
- [ ] Lint e testes passam.
- [ ] Migrations aplicam em banco limpo.
- [ ] Não há segredos, bancos ou `.env` no Git.
- [ ] Isolamento de workspace verificado com visitantes concorrentes.
- [ ] Job de limpeza testado com tempo simulado.
- [ ] HTTPS, cookie seguro, CSRF e rate limit verificados.
- [ ] Aviso de dados temporários visível.
