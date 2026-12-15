# Requisitos — TaskFlow WEB-001

> **TaskFlow WEB-001 · ELTRIVIAN · Versão documental 1.6 · 15/12/2026**  
> **Status:** especificação para implementação; funcionalidades não devem ser consideradas prontas apenas por estarem documentadas.

## 1. Objetivo e público
Demonstração pública do portfólio ELTRIVIAN. O visitante deve poder testar o produto **sem cadastro nem dados pessoais**. A aplicação é efêmera; não promete armazenamento ou recuperação de tarefas.

## 2. Requisitos funcionais
| ID | Requisito | Critério de aceite |
|---|---|---|
| RF-01 | Entrada como visitante | Um clique cria sessão e workspace isolados, sem formulário |
| RF-02 | Credenciais demo | `admin` / `admin` autenticam como usuário comum de demonstração; sem privilégio administrativo |
| RF-03 | Cadastro e login tradicionais | Validam entradas e iniciam experiência temporária; e-mail não precisa ser real para fins de demonstração, mas deve respeitar validação e unicidade no escopo adotado |
| RF-04 | Logout | Revoga sessão e aciona exclusão do workspace da visita |
| RF-05 | Inatividade | Após 600 segundos sem interação humana autenticada, API rejeita sessão e limpeza é executada |
| RF-06 | Tarefas | Criar, listar, detalhar, editar, concluir/reabrir e excluir tarefas do próprio workspace |
| RF-07 | Atribuição | Cada tarefa pode ter um responsável fictício pertencente ao mesmo workspace |
| RF-08 | Notificação | Atribuir tarefa a outro responsável do mesmo workspace gera notificação persistente naquele workspace |
| RF-09 | Leitura | Visualizar notificações, contador, marcar uma/todas como lidas |
| RF-10 | Exclusão segura | Modal mostra nome e exige confirmação antes de DELETE |
| RF-11 | Feedback | Toast sucesso somente após resposta de sucesso; erro em falhas |
| RF-12 | Estatísticas | Cards total, pendentes, concluídas, taxa de conclusão |
| RF-13 | Gráficos | Linhas (criadas/concluídas), rosca (status), barras (concluídas por período) |
| RF-14 | Períodos | Filtros de 7, 30 e 90 dias para gráficos temporais |
| RF-15 | Perfil | Exibir dados disponíveis e alterar senha de conta comum mediante senha atual |
| RF-16 | Proteção da conta demo | Não permitir trocar senha, permissões ou configurações globais de `admin` |
| RF-17 | Comunicação | Avisos claros de demo, exclusão, expiração e dados sensíveis |
| RF-18 | Estados de UI | Vazio, carregamento, falha, responsividade e acessibilidade |

## 3. Regras de negócio
- **RB-01:** `admin` é uma conta-base permanente, **sem papel administrativo**; o nome não representa autorização.
- **RB-02:** cada sessão demo cria um `DemoWorkspace` exclusivo; tarefas e notificações nunca são compartilhadas entre visitantes.
- **RB-03:** participantes/responsáveis de atribuição são **identidades fictícias internas ao workspace**, não usuários externos reais. Atribuição entre visitantes não integra o MVP.
- **RB-04:** uma tarefa tem um responsável por vez, podendo ser o próprio participante padrão.
- **RB-05:** apenas ações autorizadas dentro do workspace podem alterar ou excluir tarefas; nenhuma busca por ID isolado basta sem checagem de workspace.
- **RB-06:** logout/expiração tornam a sessão inválida imediatamente; limpeza transacional e idempotente remove dados temporários vinculados ao workspace.
- **RB-07:** a conta-base `admin` não é excluída; contas criadas para teste são temporárias e precisam de vínculo explícito ao workspace/experiência para limpeza.
- **RB-08:** a taxa de conclusão é `completed / total * 100`, com `0%` quando `total = 0`.
- **RB-09:** gráficos usam `createdAt` e `completedAt`; ao reabrir uma tarefa, `completedAt = null`.
- **RB-10:** polling e requisições automáticas **não renovam** a inatividade; somente atividade humana validada pelo servidor.
- **RB-11:** se houver múltiplas sessões para um mesmo usuário comum, a exclusão deve respeitar o escopo da **experiência** e não destruir dados de outra sessão.

## 4. Interface e rotas
`/`, `/login`, `/register`, `/dashboard`, `/profile`, `/profile/password`. Dashboard: sidebar, cards, 3 gráficos, lista e filtros, modais e notificações. Tela de login destaca **Entrar como visitante**.

## 5. Não funcionais
- Segurança: sessão server-side, cookie HttpOnly, Secure em HTTPS, SameSite, CSRF, rate limiting, hash de senha forte e validação.
- Persistência: SQLite/Prisma no Node; MariaDB/JPA no Java. Volume persistente **para a operação do banco**, embora dados dos visitantes sejam efêmeros.
- Isolamento obrigatório por workspace em **todas** as consultas e mutações.
- Acessibilidade: teclado, foco, labels, modais acessíveis e contraste.
- CI: testes de API, integração, segurança e limpeza; deploy HTTPS.

## 6. Fora do MVP
Atribuição entre usuários reais, equipes, permissões administrativas, e-mail/push, WebSocket obrigatório, recuperação de senha por e-mail (v1.1), anexos, pagamentos, armazenamento permanente.

## 7. Critérios para considerar pronto
- [ ] Visitantes simultâneos isolados.
- [ ] `admin` não pode executar operações administrativas nem alterar a própria senha.
- [ ] Logout e expiração impedem acesso imediato; limpeza ocorre sem afetar outras visitas.
- [ ] Gráficos refletem tarefas reais do workspace.
- [ ] Notificação de atribuição e toast de exclusão funcionam.
- [ ] Aviso demonstrativo aparece no login, cadastro e dashboard.
- [ ] Node e Java passam os mesmos testes de contrato.
