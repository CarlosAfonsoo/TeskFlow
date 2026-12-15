# TaskFlow — Projeto demonstrativo WEB-001

> **TaskFlow WEB-001 · ELTRIVIAN · Versão documental 1.6 · 15/12/2026**  
> **Status:** especificação para implementação; funcionalidades não devem ser consideradas prontas apenas por estarem documentadas.

## Sobre
TaskFlow é uma **demonstração pública de portfólio da ELTRIVIAN** para apresentar desenvolvimento full-stack: tarefas, gráficos, atribuição, notificações, autenticação e UX. **Não é um serviço para guardar dados importantes.** Os dados de cada visita são efêmeros.

## Acesso simplificado
- Botão **Entrar como visitante**, sem fornecer dados pessoais.
- Credenciais ilustrativas opcionais: **usuário `admin` / senha `admin`**. Essa conta **não tem poderes administrativos** e não pode alterar sua senha ou configurações globais.
- Cada visitante usa uma **sessão e um DemoWorkspace separados**, mesmo usando a mesma conta compartilhada.
- **Logout ou 10 minutos de inatividade humana:** revogação da sessão e exclusão dos dados do workspace; a conta base de demonstração é preservada.
- Cadastro/login tradicionais continuam disponíveis para demonstrar formulários e autenticação, mas as contas criadas na experiência demo também são temporárias conforme a política definida em `SECURITY.md`.

## Tecnologias
| Camada | Implementação principal | Implementação alternativa |
|---|---|---|
| Frontend | HTML5, CSS3, JavaScript, Chart.js | Mesma experiência visual |
| Backend | Node.js LTS, Express 5, CommonJS | Java LTS, Spring Boot, Spring Security |
| ORM | Prisma ORM 6.x | JPA/Hibernate |
| Banco | SQLite | MariaDB |
| Migrações | Prisma Migrate | Flyway |

A versão Java é uma implementação **independente**, sem Prisma. As duas devem respeitar as mesmas regras de negócio e contrato da API.

## Funcionalidades
Cadastro e login, entrada rápida, perfil, alteração de senha (contas comuns), CRUD de tarefas, responsável por tarefa, notificações de atribuição, confirmação de exclusão, toast de resultado, cards de totais e três gráficos (linhas, rosca e barras), filtros 7/30/90 dias, aviso de expiração e limpeza automática.

## Aviso obrigatório na interface
> **Ambiente demonstrativo:** seus dados de teste serão apagados ao sair ou após 10 minutos de inatividade. Não informe dados pessoais sensíveis ou informações importantes.

## Documentos
- `REQUIREMENTS.md`: escopo, critérios de aceite e regras.
- `ARCHITECTURE.md`: módulos, isolamento e fluxo.
- `DATABASE.md`: modelo de dados e schema Prisma proposto.
- `SECURITY.md`: sessões, proteção e retenção.
- `API.md`: contrato REST.
- `DEPLOYMENT.md`: ambiente, dependências e operação.
- `TESTING.md`: testes e critérios de publicação.
- `CHANGELOG.md`: decisões e histórico.

## Próximos passos
1. Validar o modelo de isolamento e os fluxos de cadastro versus visitante.
2. Instalar Prisma e criar migrações no repositório Node.
3. Implementar backend e testes; integrar as telas geradas no Google Stitch.
4. Construir a implementação Java equivalente.
