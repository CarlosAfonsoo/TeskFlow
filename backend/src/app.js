import express from 'express';
import { env } from './config/env.js';

const app = express();

app.use(express.json());

// Frontend estático (HTML, CSS, JS)
app.use(express.static(env.frontendDir));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Rotas da API (/api/v1) serão registradas aqui: auth, users, tasks

export default app;
