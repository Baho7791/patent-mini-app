import { FastifyInstance } from 'fastify';
import { pool } from '../db/index.js';

export default async function paymentRoutes(app: FastifyInstance) {
  app.get('/api/payments/:telegramId', async (req, reply) => {
    const { telegramId } = req.params as { telegramId: string };
    const res = await pool.query(
      'SELECT * FROM payments WHERE telegram_id = $1 ORDER BY id DESC',
      [telegramId]
    );
    return reply.send({ payments: res.rows });
  });

  app.post('/api/payments', async (req, reply) => {
    const { telegram_id, amount, status } = req.body as {
      telegram_id: number;
      amount: number;
      status?: string;
    };

    const res = await pool.query(
      `INSERT INTO payments (telegram_id, amount, status)
       VALUES ($1, $2, COALESCE($3, 'pending'))
       RETURNING *`,
      [telegram_id, amount, status ?? null]
    );

    return reply.send({ payment: res.rows[0] });
  });
}
