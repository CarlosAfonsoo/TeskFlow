# Implantação e dependências — TaskFlow WEB-001

> **TaskFlow WEB-001 · ELTRIVIAN · Versão documental 1.6 · 15/12/2026**  
> **Status:** especificação para implementação; funcionalidades não devem ser consideradas prontas apenas por estarem documentadas.

## 1. Ambientes
Local: Node/Express + Prisma + SQLite; Java/Spring Boot + MariaDB em execução separada. Produção: HTTPS, banco protegido, volume persistente para a conta-base, limpeza agendada e monitoramento. A **persistência técnica do banco** não contradiz a **retenção efêmera dos dados de visita**.

## 2. Node: dependências e instalação
```bash
cd backend/node
npm install express @prisma/client@^6
npm install -D prisma@^6 nodemon
npx prisma init --datasource-provider sqlite
# configurar DATABASE_URL e schema.prisma
npx prisma migrate dev --name init
npx prisma generate
```
O Chart.js é biblioteca do frontend: `npm install chart.js` no projeto que empacota o frontend, ou usar distribuição local servida estaticamente. **Instalar npm não disponibiliza automaticamente a biblioteca no navegador.** Fixar versões no lockfile. Outras dependências de segurança, validação e testes serão adicionadas quando escolhidas.

## 3. Variáveis de ambiente (exemplo)
```dotenv
NODE_ENV=development
PORT=3000
DATABASE_URL="file:./dev.db"
SESSION_IDLE_SECONDS=600
DEMO_CLEANUP_INTERVAL_SECONDS=60
```
O caminho SQLite é relativo à configuração do datasource Prisma. Não versionar `.env`, banco, backups ou segredos. Não colocar credenciais de administrador de infraestrutura no seed de demonstração.

## 4. Seed demonstrativo
Criar `admin` com senha `admin` **somente como usuário comum de demo**, hash seguro e flag `isDemoBase=true`. Endpoint `POST /auth/demo` é preferencial para visitante sem digitar credenciais. Seed deve ser idempotente e nunca sobrescrever segredos de contas reais.

## 5. Limpeza operacional
- Rejeitar sessão expirada **imediatamente** no middleware, independentemente do job.
- Job a cada ~60 s é sugestão operacional; limpar workspaces vencidos com transação e repetição idempotente.
- Monitorar falhas, volume de workspaces ativos e recursos usados.
- Restringir limites por IP/sessão e evitar criação ilimitada de workspaces.
- Testar limpeza de sessões simultâneas e isolamento de visitantes.
- Definir política de retenção de logs/backups; não prometer eliminação instantânea de cópias.

## 6. Publicação
Usar `npm ci`, `npx prisma migrate deploy`, iniciar processo Node, testar `/health`, HTTPS e fluxo demo. SQLite exige volume adequado e escrita persistente; não hospedar em filesystem efêmero. Para Java, pipeline separado com JPA/MariaDB/Flyway. Provedor e orçamento final ainda não foram escolhidos.

## 7. Aviso visível
> Ambiente demonstrativo: os dados desta visita serão apagados ao sair ou após 10 minutos sem atividade. Não use informações sensíveis.
