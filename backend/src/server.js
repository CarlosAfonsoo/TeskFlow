import app from './app.js';
import { env } from './config/env.js';

app.listen(env.port, () => {
  console.log(`🚀 TaskFlow rodando em http://localhost:${env.port}`);
});
