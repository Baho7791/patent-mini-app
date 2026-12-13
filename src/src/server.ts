import Fastify from 'fastify';
import { env } from './config/env.js';
import { healthRoutes } from './routes/health.js';

async function start(): Promise<void> {
  const app = Fastify({ logger: true });

  await app.register(healthRoutes);

  await app.listen({ port: env.port, host: env.host });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
