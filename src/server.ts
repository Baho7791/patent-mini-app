import Fastify from 'fastify';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { env } from './config/env.js';
import { healthRoutes } from './routes/health.js';
import userRoutes from './routes/user.js';
import paymentRoutes from './routes/payments.js';
import telegramRoutes from './routes/telegram.js';

async function start(): Promise<void> {
  const app = Fastify({ logger: true });

  app.get('/', async (_req, reply) => {
    const htmlPath = resolve(process.cwd(), 'index.html');
    const html = await readFile(htmlPath, 'utf8');
    return reply.type('text/html; charset=utf-8').send(html);
  });

  await app.register(healthRoutes);
  await app.register(userRoutes);
  await app.register(paymentRoutes);
  await app.register(telegramRoutes);

  await app.listen({ port: env.port, host: env.host });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
