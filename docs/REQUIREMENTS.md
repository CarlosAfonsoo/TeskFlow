# 🚀 TaskFlow — Especificação de Requisitos

**Projeto:** WEB-001 | **Versão:** 1.0 (MVP) | **Status:** Proposta para validação | **Licença planejada:** MIT

## 🎯 1. Visão geral

O TaskFlow é um gerenciador de tarefas pessoais com autenticação, sessões e API REST. Terá duas implementações independentes, com requisitos e contratos de API equivalentes:

| Implementação | Stack | Destino |
|---|---|---|
| Node.js | Fastify + TypeScript + SQLite | ELTRIVIAN e portfólio pessoal |
| Java | Spring Boot + MariaDB | Portfólio pessoal |

**Diretriz:** priorizar ferramentas abertas e hospedagem gratuita ou de baixo custo, sem comprometer segurança e persistência.

## 👥 2. Público-alvo

Estudantes, profissionais e usuários que precisam organizar tarefas individuais. Colaboração entre usuários não integra o MVP.

## ✅ 3. Requisitos funcionais

| ID | Requisito | Critério de aceitação |
|---|---|---|
| RF-001 | Cadastro | Nome, e-mail válido e senha; e-mail único; hash seguro da senha |
| RF-002 | Login | Credenciais válidas iniciam sessão; erro genérico para credenciais inválidas |
| RF-003 | Logout | Invalida a sessão no servidor |
| RF-004 | Sessões | Rotas privadas exigem sessão válida; sessão expirada é rejeitada |
| RF-005 | Perfil | Exibe nome, e-mail e data de cadastro, sem dados sensíveis |
| RF-006 | Criar tarefa | Título obrigatório, descrição opcional, status inicial pendente |
| RF-007 | Listar tarefas | Exibe somente tarefas do usuário, mais recentes primeiro |
| RF-008 | Consultar tarefa | Apenas proprietário pode acessar |
| RF-009 | Editar tarefa | Proprietário altera título e descrição; atualiza data |
| RF-010 | Alterar status | Alterna entre pendente e concluída |
| RF-011 | Excluir tarefa | Exclusão permanente autorizada, com confirmação na interface |
| RF-012 | Dashboard | Total, pendentes e concluídas do usuário autenticado |

## 📌 4. Regras de negócio

- **RN-001:** cada tarefa pertence a um único usuário.
- **RN-002:** usuários não acessam nem modificam tarefas de terceiros.
- **RN-003:** toda tarefa começa pendente.
- **RN-004:** gerenciamento de tarefas exige autenticação.
- **RN-005:** e-mail é único por conta.
- **RN-006:** exclusão é permanente no MVP.
- **RN-007:** indicadores consideram somente tarefas do usuário.
- **RN-008:** sessões expiradas ou invalidadas não podem ser reutilizadas.

## 🌐 5. API REST inicial

| Método | Rota | Função |
|---|---|---|
| POST | `/api/v1/auth/register` | Cadastro |
| POST | `/api/v1/auth/login` | Login |
| POST | `/api/v1/auth/logout` | Logout |
| GET | `/api/v1/auth/me` | Perfil |
| GET | `/api/v1/tasks` | Listagem |
| POST | `/api/v1/tasks` | Criação |
| GET | `/api/v1/tasks/:id` | Consulta |
| PATCH | `/api/v1/tasks/:id` | Atualização |
| DELETE | `/api/v1/tasks/:id` | Exclusão |
| GET | `/health` | Saúde da aplicação |

O contrato completo será formalizado em **OpenAPI**.

## 🔐 6. Requisitos não funcionais

**Segurança:** hash Argon2id (ou alternativa adequada), sessões no servidor, cookies `HttpOnly` e `SameSite`, `Secure` em HTTPS, proteção CSRF adequada, validação de entradas, consultas parametrizadas, limitação de tentativas de login, autorização por proprietário e segredos em variáveis de ambiente.

**Persistência:** dados preservados após reinicialização e deploy; migrações versionadas, integridade referencial, backups e restauração testada.

**Qualidade:** interface responsiva e acessível, código modular, testes automatizados de autenticação, sessões, CRUD e isolamento de usuários.

**Operação:** Docker, CI/CD, HTTPS, logs sem dados sensíveis, endpoint de saúde e documentação de implantação. Demonstração pública somente com dados fictícios.

**Custos:** orçamento inicial ideal de R$ 0; avaliar serviços pagos apenas quando necessários.

## 🖥️ 7. Interfaces do MVP

1. **Autenticação:** login e cadastro.
2. **Dashboard:** indicadores e listagem.
3. **Criar/editar tarefa:** formulário ou modal no dashboard.

Frontend inicial: HTML, CSS e JavaScript.

## 🗃️ 8. Entidades iniciais

- **users:** id, name, email, password_hash, created_at.
- **tasks:** id, user_id, title, description, status, created_at, updated_at.
- **sessions:** identificador seguro (preferencialmente hash), user_id, expires_at, created_at.

Tipos, índices e restrições serão especificados em `DATABASE.md`.

## 🚫 9. Fora do escopo do MVP

Equipes, tarefas compartilhadas, notificações, calendários, aplicativo mobile nativo, IA, pagamentos, anexos, recuperação de senha, categorias e prioridades avançadas.

## 📚 10. Documentação prevista

`README.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `DATABASE.md`, `SECURITY.md`, `DEPLOYMENT.md`, `TESTING.md` e `openapi.yaml`.

## 🏁 11. Critérios de conclusão

- [ ] Cadastro, login, logout e sessões funcionando.
- [ ] CRUD completo e isolamento de tarefas por usuário.
- [ ] Dashboard correto e interface responsiva.
- [ ] Testes essenciais aprovados e API documentada.
- [ ] Banco persistente, migrações e backups validados.
- [ ] Implantação com HTTPS, logs e monitoramento básico.
- [ ] Código aberto e documentação publicados.

## 🛠️ 12. Próximas etapas

1. Validar requisitos.
2. Elaborar arquitetura e modelagem do banco.
3. Desenvolver, testar e hospedar a versão Node.js.
4. Desenvolver, testar e hospedar a versão Java.
5. Comparar implementações e publicar os portfólios.

---
**TaskFlow WEB-001 · Requisitos v1.0 · Documento inicial sujeito à validação**
