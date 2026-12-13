import type { FastifyInstance } from 'fastify';
import { pool } from '../db/index.js';

export async function healthRoutes(app: FastifyInstance) {
  app.get('/health', async (_req, reply) => {
    try {
      await pool.query('SELECT 1');
      return reply.send({ status: 'ok', db: 'connected' });
    } catch (err) {
      app.log.error(err);
      return reply.code(500).send({ status: 'error', db: 'disconnected' });
    }
  });
}
