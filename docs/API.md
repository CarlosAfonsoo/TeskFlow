# Contrato REST — TaskFlow WEB-001

> **TaskFlow WEB-001 · ELTRIVIAN · Versão documental 1.6 · 15/12/2026**  
> **Status:** especificação para implementação; funcionalidades não devem ser consideradas prontas apenas por estarem documentadas.

## 1. Convenções
Prefixo `/api/v1`; JSON; cookie de sessão HttpOnly; operações protegidas requerem sessão ativa e workspace válido. Todos os IDs são verificados **dentro do workspace da sessão**. Contrato **proposto**, ainda não implementado.

## 2. Endpoints
| Método | Rota | Acesso | Resultado |
|---|---|---|---|
| POST | `/api/v1/auth/demo` | Público | Cria sessão/workspace de visitante |
| POST | `/api/v1/auth/register` | Público | Cadastro temporário e sessão |
| POST | `/api/v1/auth/login` | Público | Login (inclusive `admin` sem privilégios) |
| POST | `/api/v1/auth/logout` | Sessão | Revoga sessão e limpa workspace |
| GET | `/api/v1/auth/me` | Sessão | Identidade e contexto da visita |
| PATCH | `/api/v1/auth/password` | Conta comum | Troca senha; proibido para demo base |
| GET | `/api/v1/tasks` | Sessão | Lista tarefas da visita |
| POST | `/api/v1/tasks` | Sessão | Cria tarefa |
| GET | `/api/v1/tasks/:id` | Sessão | Detalha tarefa da visita |
| PATCH | `/api/v1/tasks/:id` | Sessão | Edita/status/atribuição |
| DELETE | `/api/v1/tasks/:id` | Sessão | Exclui tarefa da visita |
| GET | `/api/v1/participants` | Sessão | Lista responsáveis fictícios locais |
| GET | `/api/v1/notifications` | Sessão | Notificações da visita |
| GET | `/api/v1/notifications/unread-count` | Sessão | Contador |
| PATCH | `/api/v1/notifications/:id/read` | Sessão | Marca lida |
| PATCH | `/api/v1/notifications/read-all` | Sessão | Marca todas lidas |
| GET | `/api/v1/analytics/summary` | Sessão | Totais e taxa |
| GET | `/api/v1/analytics/timeline?period=7d` | Sessão | Séries para gráficos |
| POST | `/api/v1/auth/activity` | Sessão | Renova atividade somente quando validada |
| GET | `/health` | Público | Saúde mínima, sem dados sensíveis |

## 3. Exemplos de contrato
### Entrada como visitante
`POST /api/v1/auth/demo` sem dados pessoais → `201` e cookie de sessão.
```json
{"user":{"displayName":"Visitante","demo":true},"workspace":{"id":"ws_exemplo"},"idleTimeoutSeconds":600}
```
O ID ilustrativo não substitui autorização no backend.

### Criar tarefa
```json
{"title":"Preparar apresentação","description":"Revisar slides","assignedParticipantId":"participante_local"}
```
O servidor verifica se o participante pertence ao workspace da sessão.

### Resumo
```json
{"total":12,"pending":5,"completed":7,"completionRate":58.33}
```
### Linha do tempo
```json
{"period":"7d","points":[{"date":"2026-12-15","created":3,"completed":2}]}
```
Dados são apenas **exemplos de formato**, não métricas reais.

## 4. Códigos e erros
`200` leitura/edição, `201` criação, `204` exclusão/logout, `400/422` validação, `401` não autenticado ou expirado, `403` ação proibida (ex.: alterar senha da conta demo), `404` recurso inexistente **ou de outro workspace**, `409` conflito, `429` limite, `500` erro interno. Não revelar IDs ou dados de outro workspace em mensagens.

## 5. Semântica de sessão
A API valida expiração em cada chamada. Polling de notificações e analytics **não** prolonga a sessão. `POST /auth/activity` só deve renovar mediante critérios seguros de atividade humana; **não** ser keepalive automático. Ao `401`, parar polling e mostrar login. Logout limpa a experiência sem apagar a conta-base.

## 6. Exclusão de tarefa
O frontend exibe modal antes de chamar `DELETE`. Toast de sucesso somente após `204`. Excluir tarefa não é o mesmo que encerrar workspace. Atribuições/notificações vinculadas devem seguir as regras de integridade do banco.

## 7. Compatibilidade
Node e Java devem respeitar os mesmos endpoints, regras de autorização, códigos e formatos. Formalizar OpenAPI antes de iniciar integração definitiva.
