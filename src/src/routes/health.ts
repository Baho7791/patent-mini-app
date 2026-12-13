import { FastifyInstance } from 'fastify';
import { checkDbConnection } from '../db/index.js';

export async function healthRoutes(app: FastifyInstance): Promise<void> {
  app.get('/health', async (_request, reply) => {
    try {
      const dbOk = await checkDbConnection();
      return reply.code(200).send({
        status: 'ok',
        db: dbOk ? 'connected' : 'error',
      });
    } catch {
      return reply.code(503).send({
        status: 'error',
        db: 'disconnected',
      });
    }
  });
}
