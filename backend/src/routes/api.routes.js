/**
 * =============================================================================
 * TaskFlow — Roteador da API REST (/api/v1)
 * =============================================================================
 * Ponto único onde os módulos da API são montados. O contrato completo
 * (endpoints, códigos e formatos) está em docs/API.md.
 *
 * Estado atual: nenhum endpoint de negócio foi implementado ainda. Qualquer
 * chamada a /api/v1/* responde 404 em JSON (via middlewares/notFound.js), o
 * que o frontend já trata como falha. Assim o fetch nunca recebe uma página
 * HTML por engano.
 *
 * Para implementar um módulo (ex.: tasks), siga as camadas descritas em
 * docs/ARCHITECTURE.md (routes → controllers → services → repositories):
 *   1. Crie backend/src/modules/tasks/tasks.routes.js exportando um Router.
 *   2. Importe e monte aqui:  router.use('/tasks', tasksRoutes);
 *   3. Registre o endpoint na tabela de docs/API.md, se ainda não estiver lá.
 *
 * Montagens previstas (docs/API.md):
 *   /auth           → modules/auth           (demo, login, register, logout, me, password, activity)
 *   /tasks          → modules/tasks
 *   /participants   → modules/participants
 *   /notifications  → modules/notifications
 *   /analytics      → modules/analytics
 * =============================================================================
 */
import express, { Router } from 'express';

const router = Router();

// Corpo JSON só é interpretado nas rotas da API (limite contra payloads grandes).
router.use(express.json({ limit: '100kb' }));

// router.use('/auth', authRoutes);
// router.use('/tasks', tasksRoutes);
// router.use('/participants', participantsRoutes);
// router.use('/notifications', notificationsRoutes);
// router.use('/analytics', analyticsRoutes);

export default router;
