# Segurança e retenção — TaskFlow WEB-001

> **TaskFlow WEB-001 · ELTRIVIAN · Versão documental 1.6 · 15/12/2026**  
> **Status:** especificação para implementação; funcionalidades não devem ser consideradas prontas apenas por estarem documentadas.

## 1. Contexto
Aplicação **demonstrativa pública**. Não deve receber dados importantes ou sensíveis. A conta compartilhada `admin` / `admin` existe para facilitar testes, **não é uma conta administrativa real**. O botão **Entrar como visitante** deve ser o acesso preferencial.

## 2. Isolamento obrigatório
- Criar `DemoWorkspace` exclusivo para cada sessão de visitante.
- Nunca autorizar pelo nome `admin`; usar sessão válida + `workspaceId`.
- Tarefas, participantes e notificações são limitados ao workspace.
- IDs enviados pelo cliente são não confiáveis; validar pertencimento em toda leitura e mutação.
- Participantes de atribuição são fictícios e locais ao workspace.
- Bloquear alteração de senha, e-mail, papel e configuração global da conta demo.

## 3. Sessões
- Cookie `HttpOnly`, `Secure` em HTTPS, `SameSite=Lax` ou `Strict`, `Path=/` e identificador aleatório forte; guardar somente hash do identificador no banco.
- Expiração por **600 segundos de inatividade humana**, validada pelo backend em todas as rotas protegidas.
- Ações automáticas (polling de notificações, analytics, keepalive) **não renovam** `lastActivityAt`.
- Para renovar, usar ação humana verificável no servidor; não confiar cegamente em evento enviado pelo navegador para prolongar sessões indefinidamente.
- Logout revoga sessão imediatamente e invalida cookie; após expiração, responder `401` mesmo antes da limpeza física.
- Avisar na UI sobre expiração iminente; mostrar retorno ao login quando expirar.

## 4. Exclusão e retenção
- **Ao logout ou expiração:** apagar dados temporários do workspace (tarefas, notificações, participantes, sessão) e contas de teste exclusivas daquela experiência.
- **Preservar:** conta-base demonstrativa, estrutura do banco, configuração da aplicação.
- **Não afetar:** workspaces de outros visitantes, mesmo que tenham usado `admin`.
- Usar transações e operações idempotentes. Rotina agendada deve remover workspaces vencidos mesmo sem nova requisição.
- Definir e divulgar política para backups, logs e retenção residual; exclusão lógica/física do banco não garante remoção imediata de todas as cópias.
- Falhas de limpeza geram alerta operacional e repetição segura; bloquear acesso a workspaces expirados independentemente do job.

## 5. Proteções de aplicação
- Hash de senha forte (Argon2id recomendado), inclusive para `admin`; nunca armazenar senha em claro.
- Rate limit no login e na entrada demo; limitar número de workspaces simultâneos, tarefas e notificações para impedir abuso.
- CSRF para ações autenticadas por cookie; validar origem quando apropriado.
- Validação de payloads, escaping contra XSS, headers seguros, CORS restritivo e HTTPS.
- Prisma Client com parâmetros; evitar SQL bruto inseguro. Java: queries parametrizadas/JPA.
- Não registrar tokens, cookies ou senhas; não armazenar credenciais no `localStorage`.
- Restringir acesso ao arquivo SQLite e backups; nunca expô-los em diretório estático.
- Não incluir dados pessoais reais no seed demo ou nos mocks.

## 6. Matriz de autorização
| Ação | Visitante autenticado | Conta-base demo | Outro workspace |
|---|---|---|---|
| Ler/editar tarefas da visita | Sim | Via sessão isolada | Nunca |
| Ler notificações da visita | Sim | Via sessão isolada | Nunca |
| Atribuir participante local | Sim | Via sessão isolada | Nunca |
| Alterar senha da conta demo | Não | Não | Não |
| Administrar outros usuários | Não | Não | Não |
| Logout/limpeza da própria visita | Sim | Sim | Nunca |

## 7. Atenção ao desenho do produto
A senha `admin` é **intencionalmente pública**; portanto, essa conta não pode possuir acesso privilegiado nem ser usada para administração, manutenção, deploy ou configuração. Em produção, o acesso de visitante por endpoint dedicado é preferível a depender de senha compartilhada.

## 8. Testes mínimos
Isolamento A/B, IDOR, CSRF, brute force, expiração com relógio simulado, logout, concorrência limpeza/CRUD, proteção da conta demo, ausência de vazamento em logs, verificação de backups e equivalência Node/Java.
