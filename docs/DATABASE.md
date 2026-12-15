# Banco de dados — TaskFlow WEB-001

> **TaskFlow WEB-001 · ELTRIVIAN · Versão documental 1.6 · 15/12/2026**  
> **Status:** especificação para implementação; funcionalidades não devem ser consideradas prontas apenas por estarem documentadas.

## 1. Princípios
**Node:** Prisma ORM 6.x + SQLite, migrações com Prisma Migrate. **Java:** JPA/Hibernate + MariaDB, migrações com Flyway. Os bancos são independentes. O banco pode usar armazenamento persistente para manter a **conta-base** e a integridade operacional; dados de visita são apagados por política de retenção.

## 2. Entidades
| Entidade | Papel | Retenção |
|---|---|---|
| User | Conta-base `admin` ou cadastro de teste | Base preservada; teste temporário |
| DemoWorkspace | Isolamento de uma visita | Temporário |
| Session | Sessão com inatividade | Temporário |
| DemoParticipant | Responsável fictício do workspace | Temporário |
| Task | Tarefa e conclusão | Temporário |
| Notification | Aviso persistente na visita | Temporário |

## 3. Schema Prisma proposto (Prisma 6)
O schema abaixo é **ponto de partida**, não uma migração já executada. A senha base deve ser inserida via seed com hash, nunca em texto puro no banco.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id           String          @id @default(cuid())
  username     String          @unique
  email        String?         @unique
  name         String
  passwordHash String
  isDemoBase   Boolean         @default(false)
  createdAt    DateTime        @default(now())
  workspaces   DemoWorkspace[]
}

model DemoWorkspace {
  id           String            @id @default(cuid())
  ownerUserId  String?
  ownerUser    User?             @relation(fields: [ownerUserId], references: [id], onDelete: SetNull)
  createdAt    DateTime          @default(now())
  expiresAt    DateTime
  status       String            @default("active")
  sessions     Session[]
  participants DemoParticipant[]
  tasks        Task[]
  notifications Notification[]
  @@index([expiresAt])
}

model Session {
  idHash         String        @id
  workspaceId    String
  workspace      DemoWorkspace @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  lastActivityAt DateTime      @default(now())
  expiresAt      DateTime
  createdAt      DateTime      @default(now())
  @@index([workspaceId])
  @@index([expiresAt])
}

model DemoParticipant {
  id                String        @id @default(cuid())
  workspaceId       String
  workspace         DemoWorkspace @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  displayName       String
  tasksAssigned     Task[]
  notifications     Notification[]
  @@index([workspaceId])
}

model Task {
  id                    String           @id @default(cuid())
  workspaceId           String
  workspace             DemoWorkspace    @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  assignedParticipantId String?
  assignedParticipant   DemoParticipant? @relation(fields: [assignedParticipantId], references: [id], onDelete: SetNull)
  title                 String
  description           String           @default("")
  status                String           @default("pending")
  createdAt             DateTime         @default(now())
  updatedAt             DateTime         @updatedAt
  completedAt           DateTime?
  notifications         Notification[]
  @@index([workspaceId, status])
  @@index([workspaceId, createdAt])
  @@index([workspaceId, completedAt])
}

model Notification {
  id             String           @id @default(cuid())
  workspaceId    String
  workspace      DemoWorkspace    @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  recipientId    String
  recipient      DemoParticipant  @relation(fields: [recipientId], references: [id], onDelete: Cascade)
  taskId         String?
  task           Task?            @relation(fields: [taskId], references: [id], onDelete: SetNull)
  type           String
  title          String
  message        String
  isRead         Boolean          @default(false)
  createdAt      DateTime         @default(now())
  @@index([workspaceId, recipientId, isRead])
}
```

## 4. Regras que o schema sozinho não garante
- Em **toda** consulta, filtrar por `workspaceId` derivado da sessão autenticada.
- Ao atribuir tarefa, validar que `DemoParticipant.workspaceId == Task.workspaceId` **na transação**; FK isolada não garante a igualdade.
- Ao criar notificação, validar que destinatário e tarefa pertencem ao mesmo workspace.
- `status` aceita apenas `pending` ou `completed`; validar na aplicação (ou restringir no DDL).
- Ao concluir, preencher `completedAt`; ao reabrir, zerar `completedAt`.
- A conta `admin` é marcada `isDemoBase=true` e **nunca** entra na exclusão em cascata de workspaces.
- Conta de teste associada a um workspace requer exclusão explícita **após** o workspace e apenas quando não possuir outras referências; considerar mover `ownerUserId` para relação de propriedade temporária mais restrita antes da implementação.
- Não colocar e-mails, senhas ou dados sensíveis nas notificações.

## 5. Operações transacionais
**Atribuição:** validar workspace → atualizar responsável → criar notificação. **Logout/expiração:** invalidar sessão → bloquear workspace → apagar dependentes/workspace → remover usuário de teste, se exclusivo. A operação deve ser idempotente; corrida entre requisições e limpeza não pode reativar workspace encerrado.

## 6. Comandos iniciais
```bash
cd backend/node
npm install @prisma/client@^6
npm install -D prisma@^6
npx prisma init --datasource-provider sqlite
# configurar DATABASE_URL no .env e revisar schema.prisma
npx prisma migrate dev --name init
npx prisma generate
```
Se Prisma já estiver inicializado, não repetir `init`. Nunca versionar `.env` ou o banco de produção.

## 7. Migrações Java
Mapear entidades equivalentes com JPA e índices/FKs em MariaDB; versionar DDL em Flyway. **Não utilizar Prisma na versão Java.**
